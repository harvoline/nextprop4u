import { NextResponse } from "next/server";
import { createServiceSupabaseClient } from "../../../../../lib/supabase/server";
import { isSafeAdTargetUrl } from "../../../../../lib/ads/catalog";
import { SITE_CONFIG } from "../../../../../lib/config";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

const clickBuckets = new Map<string, number[]>();
const CLICK_WINDOW_MS = 60 * 1000;
const CLICK_MAX_REQ = 30;
const CLICK_MAX_IPS = 1000;

function isClickRateLimited(ip: string): boolean {
  const now = Date.now();
  if (clickBuckets.size >= CLICK_MAX_IPS && !clickBuckets.has(ip)) {
    const oldest = clickBuckets.keys().next().value;
    if (oldest) clickBuckets.delete(oldest);
  }
  const recent = (clickBuckets.get(ip) || []).filter((ts) => now - ts < CLICK_WINDOW_MS);
  if (recent.length >= CLICK_MAX_REQ) {
    clickBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  clickBuckets.set(ip, recent);
  return false;
}

function getCanonicalOrigin(request: Request): string {
  try {
    const configured = new URL(SITE_CONFIG.url);
    const reqUrl = new URL(request.url);
    const reqHost = reqUrl.hostname.toLowerCase();
    if (
      reqHost === configured.hostname.toLowerCase() ||
      reqHost === "localhost" ||
      reqHost === "127.0.0.1" ||
      reqHost.endsWith(".vercel.app")
    ) {
      return reqUrl.origin;
    }
    return configured.origin;
  } catch {
    return "https://nextprop4u.com";
  }
}

function isPrefetchRequest(request: Request): boolean {
  const purpose = (request.headers.get("purpose") || "").toLowerCase();
  const secPurpose = (request.headers.get("sec-purpose") || "").toLowerCase();
  const nextPrefetch = request.headers.get("next-router-prefetch");
  return (
    purpose.includes("prefetch") ||
    secPurpose.includes("prefetch") ||
    Boolean(nextPrefetch)
  );
}

function buildRedirect(url: string): NextResponse {
  const res = NextResponse.redirect(url, 302);
  res.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
  return res;
}

/**
 * Explicit HEAD handler returns 204 without recording clicks so link-preview/crawler HEAD probes never inflate counters.
 */
export async function HEAD() {
  return new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
}

/**
 * Safe tracked redirect for platform display ads:
 * 1. Derives canonical origin strictly from configured site/localhost/vercel.app (prevents Host-header open redirect).
 * 2. Validates ad UUID, active status, and active schedule window [starts_at, ends_at].
 * 3. Ignores prefetch/rate-limited clicks when incrementing `clicks_count`.
 * 4. Redirects strictly to validated https:// or internal / destination.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const origin = getCanonicalOrigin(request);
  const fallbackUrl = `${origin}/iklan#ruang-tajaan`;

  if (!UUID_REGEX.test(id)) {
    return buildRedirect(fallbackUrl);
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return buildRedirect(fallbackUrl);
  }

  const nowIso = new Date().toISOString();
  const { data: ad } = await supabase
    .from("platform_ads")
    .select("id, target_url, status, starts_at, ends_at")
    .eq("id", id)
    .eq("status", "active")
    .lte("starts_at", nowIso)
    .gte("ends_at", nowIso)
    .maybeSingle();

  const trimmedTarget = typeof ad?.target_url === "string" ? ad.target_url.trim() : "";
  if (!ad || !isSafeAdTargetUrl(trimmedTarget)) {
    return buildRedirect(fallbackUrl);
  }

  const ip =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (!isPrefetchRequest(request) && !isClickRateLimited(ip)) {
    try {
      await supabase.rpc("increment_ad_clicks", { p_ad_id: ad.id });
    } catch {
      // Never block visitor redirect on analytics failure
    }
  }

  const dest = trimmedTarget.startsWith("/") ? `${origin}${trimmedTarget}` : trimmedTarget;
  return buildRedirect(dest);
}
