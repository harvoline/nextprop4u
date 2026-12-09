import { NextResponse } from "next/server";
import { createServiceSupabaseClient } from "../../../../lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

const impBuckets = new Map<string, number[]>();
const WINDOW_MS = 60 * 1000;
const MAX_REQ = 30;
const MAX_IPS = 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (impBuckets.size >= MAX_IPS && !impBuckets.has(ip)) {
    const oldest = impBuckets.keys().next().value;
    if (oldest) impBuckets.delete(oldest);
  }
  const recent = (impBuckets.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_REQ) {
    impBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  impBuckets.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json({ ok: false }, { status: 429, headers: NO_STORE_HEADERS });
  }

  try {
    const body = (await request.json()) as { ad_ids?: unknown };
    const rawIds = Array.isArray(body.ad_ids) ? body.ad_ids : [];
    const validIds = Array.from(
      new Set(
        rawIds.filter((id): id is string => typeof id === "string" && UUID_REGEX.test(id))
      )
    ).slice(0, 5);

    if (validIds.length > 0) {
      const supabase = createServiceSupabaseClient();
      if (supabase) {
        await Promise.all(
          validIds.map((id) => supabase.rpc("increment_ad_impressions", { p_ad_id: id }))
        );
      }
    }

    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400, headers: NO_STORE_HEADERS });
  }
}
