import { NextResponse } from "next/server";
import crypto from "crypto";
import { createServiceSupabaseClient } from "../../../../lib/supabase/server";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../../../lib/config";
import { generateLeadRefCode } from "../../../../lib/listings/types";
import { verifyTurnstileToken } from "../../../../lib/turnstile";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Lightweight per-IP sliding window limiter (20 lead submissions / 5 min per instance)
const ipBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  return false;
}

function cleanStr(val: unknown, maxLen = 200): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : null;
}

function sha256Lower(val: string | null): string | undefined {
  if (!val) return undefined;
  return crypto.createHash("sha256").update(val.trim().toLowerCase()).digest("hex");
}

async function sendMetaCapiEvent(payload: {
  eventName: "Contact" | "Lead";
  eventId: string;
  sourceUrl: string;
  listingId?: string | null;
  phone?: string | null;
  email?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  clientIp?: string;
  userAgent?: string;
}) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixelId || !accessToken) return;

  try {
    await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: [
            {
              event_name: payload.eventName,
              event_time: Math.floor(Date.now() / 1000),
              event_id: payload.eventId,
              action_source: "website",
              event_source_url: payload.sourceUrl,
              user_data: {
                ph: payload.phone ? [sha256Lower(payload.phone.replace(/[^\d]/g, ""))] : undefined,
                em: payload.email ? [sha256Lower(payload.email)] : undefined,
                fbp: payload.fbp || undefined,
                fbc: payload.fbc || undefined,
                client_ip_address: payload.clientIp || undefined,
                client_user_agent: payload.userAgent || undefined,
              },
              custom_data: {
                content_type: "home_listing",
                content_ids: payload.listingId ? [payload.listingId] : undefined,
                currency: "MYR",
              },
            },
          ],
        }),
      }
    );
  } catch (err) {
    console.warn("[leads/track] Meta CAPI dispatch failed:", err);
  }
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Sila cuba semula sebentar lagi." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    const channelRaw = cleanStr(body.channel, 32) || "whatsapp";
    const channel = ["whatsapp", "form", "calculator_cta", "phone"].includes(channelRaw)
      ? channelRaw
      : "whatsapp";

    const sourcePage = cleanStr(body.source_page, 300) || "/";
    const rawListingId = cleanStr(body.listing_id, 64);
    const validUuidListingId =
      rawListingId && UUID_REGEX.test(rawListingId) ? rawListingId : null;
    const listingSlug = cleanStr(body.listing_slug, 150);
    const listingTitle = cleanStr(body.listing_title, 200);

    const name = cleanStr(body.name, 120);
    const phone = cleanStr(body.phone, 32);
    const email = cleanStr(body.email, 160);
    const message = cleanStr(body.message, 1000);
    const budgetMyr =
      typeof body.budget_myr === "number" && Number.isFinite(body.budget_myr)
        ? Math.max(0, body.budget_myr)
        : null;

    if (channel === "form") {
      if (!name || !phone) {
        return NextResponse.json(
          { error: "Sila isi nama dan nombor WhatsApp / telefon anda." },
          { status: 400 }
        );
      }
      if (body.pdpa_consent !== true) {
        return NextResponse.json(
          { error: "Sila tanda persetujuan Notis Privasi PDPA sebelum menghantar." },
          { status: 400 }
        );
      }
      const turnstileCheck = await verifyTurnstileToken(
        cleanStr(body.turnstile_token, 2048),
        ip
      );
      if (!turnstileCheck.passed) {
        return NextResponse.json(
          { error: turnstileCheck.error || "Pengesahan keselamatan gagal." },
          { status: 403 }
        );
      }
    }

    const clientRef = cleanStr(body.ref_code, 16);
    const refCode =
      clientRef && /^NP-[A-Z0-9]{4,8}$/.test(clientRef)
        ? clientRef
        : generateLeadRefCode();
    const clientEventId = cleanStr(body.event_id, 64);
    const eventId =
      clientEventId && /^np_[a-zA-Z0-9_-]{8,50}$/.test(clientEventId)
        ? clientEventId
        : `np_${crypto.randomUUID()}`;
    const contactNumber = cleanStr(body.contact_whatsapp, 24) || SITE_CONFIG.whatsappNumber;

    const whatsappPromptBase =
      cleanStr(body.whatsapp_message, 800) ||
      (listingTitle
        ? `Hai, saya berminat dengan hartanah "${listingTitle}" di NextProp4U (${SITE_CONFIG.url}/hartanah/${listingSlug || ""}). Boleh kongsikan maklumat lanjut & jadual viewing?`
        : "Hai Afif, saya lihat portal NextProp4U dan ingin mendapatkan konsultasi hartanah di KL / Selangor.");

    const attributedWhatsappMessage = `${whatsappPromptBase}\n\n[Ref: ${refCode}]`;
    const whatsappUrl = buildDirectWhatsAppUrl(attributedWhatsappMessage, contactNumber);

    const utm_source = cleanStr(body.utm_source, 120);
    const utm_medium = cleanStr(body.utm_medium, 120);
    const utm_campaign = cleanStr(body.utm_campaign, 120);
    const utm_term = cleanStr(body.utm_term, 120);
    const utm_content = cleanStr(body.utm_content, 120);
    const gclid = cleanStr(body.gclid, 150);
    const fbclid = cleanStr(body.fbclid, 150);
    const ttclid = cleanStr(body.ttclid, 150);
    const fbp = cleanStr(body.fbp, 150);
    const fbc = cleanStr(body.fbc, 150);

    const supabase = createServiceSupabaseClient();
    let stored = false;

    if (supabase) {
      const { error: insertError } = await supabase.from("leads").insert({
        ref_code: refCode,
        listing_id: validUuidListingId,
        listing_slug: listingSlug,
        source_page: sourcePage,
        channel,
        name,
        phone,
        email,
        message,
        budget_myr: budgetMyr,
        utm_source,
        utm_medium,
        utm_campaign,
        utm_term,
        utm_content,
        gclid,
        fbclid,
        ttclid,
        fbp,
        fbc,
        event_id: eventId,
        stage: "new",
        pdpa_consent_at: body.pdpa_consent === true ? new Date().toISOString() : null,
      });

      if (!insertError) {
        stored = true;
      } else {
        console.warn("[leads/track] Supabase insert warning:", insertError.message);
      }

      if (validUuidListingId && channel === "whatsapp") {
        try {
          await supabase.rpc("increment_listing_whatsapp", {
            p_listing_id: validUuidListingId,
          });
        } catch {
          // Non-blocking counter update
        }
      }
    }

    // Dispatch server-side Meta CAPI if configured (non-blocking)
    void sendMetaCapiEvent({
      eventName: channel === "form" ? "Lead" : "Contact",
      eventId,
      sourceUrl: `${SITE_CONFIG.url}${sourcePage.startsWith("/") ? sourcePage : "/"}`,
      listingId: validUuidListingId || listingSlug,
      phone,
      email,
      fbp,
      fbc,
      clientIp: ip !== "unknown" ? ip : undefined,
      userAgent: request.headers.get("user-agent") || undefined,
    });

    return NextResponse.json({
      success: true,
      stored,
      ref_code: refCode,
      event_id: eventId,
      whatsapp_url: whatsappUrl,
    });
  } catch (err) {
    console.error("[leads/track] Error:", err);
    return NextResponse.json(
      { error: "Gagal memproses permintaan. Sila cuba semula." },
      { status: 400 }
    );
  }
}
