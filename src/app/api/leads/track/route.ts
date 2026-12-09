import { NextResponse } from "next/server";
import crypto from "crypto";
import { createServiceSupabaseClient } from "../../../../lib/supabase/server";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../../../lib/config";
import { verifyTurnstileToken } from "../../../../lib/turnstile";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateSecureLeadRefCode(): string {
  const bytes = crypto.randomBytes(6);
  let out = "NP-";
  for (let i = 0; i < 6; i += 1) {
    out += REF_ALPHABET[bytes[i] % REF_ALPHABET.length];
  }
  return out;
}

// Lightweight bounded per-IP sliding window limiter (20 lead events / 5 min per instance)
const ipBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const MAX_IPS = 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipBuckets.size >= MAX_IPS && !ipBuckets.has(ip)) {
    const oldest = ipBuckets.keys().next().value;
    if (oldest) ipBuckets.delete(oldest);
  }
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
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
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

    // Enforce PDPA & Turnstile isolation: PII fields are ONLY accepted on channel === "form"
    let name: string | null = null;
    let phone: string | null = null;
    let email: string | null = null;
    let message: string | null = null;

    if (channel === "form") {
      name = cleanStr(body.name, 120);
      phone = cleanStr(body.phone, 32);
      email = cleanStr(body.email, 160);
      message = cleanStr(body.message, 1000);

      if (!name || !phone) {
        return NextResponse.json(
          { error: "Sila isi nama dan nombor WhatsApp / telefon anda." },
          { status: 400 }
        );
      }

      const phoneDigits = phone.replace(/[^\d]/g, "");
      if (phoneDigits.length < 8 || phoneDigits.length > 16) {
        return NextResponse.json(
          { error: "Sila masukkan nombor telefon / WhatsApp Malaysia yang sah." },
          { status: 400 }
        );
      }

      if (email && !EMAIL_REGEX.test(email)) {
        return NextResponse.json(
          { error: "Format alamat emel tidak sah." },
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

    const budgetMyr =
      typeof body.budget_myr === "number" &&
      Number.isFinite(body.budget_myr) &&
      body.budget_myr >= 0 &&
      body.budget_myr <= 1_000_000_000
        ? Math.round(body.budget_myr)
        : null;

    // For form submissions, always generate ref_code server-side to prevent collision spoofing
    const clientRef = cleanStr(body.ref_code, 16);
    let refCode =
      channel !== "form" && clientRef && /^NP-[A-Z0-9]{4,8}$/.test(clientRef)
        ? clientRef
        : generateSecureLeadRefCode();

    const clientEventId = cleanStr(body.event_id, 64);
    const eventId =
      clientEventId && /^np_[a-zA-Z0-9_-]{8,50}$/.test(clientEventId)
        ? clientEventId
        : `np_${crypto.randomUUID()}`;

    const whatsappPromptBase = listingTitle
      ? `Hai, saya berminat dengan hartanah "${listingTitle}" di NextProp4U (${SITE_CONFIG.url}/hartanah/${listingSlug || ""}). Boleh kongsikan maklumat lanjut & jadual viewing?`
      : "Hai Pasukan NextProp4U, saya lihat portal NextProp4U dan ingin mendapatkan konsultasi hartanah di KL / Selangor.";

    const attributedWhatsappMessage = `${whatsappPromptBase}\n\n[Ref: ${refCode}]`;
    const whatsappUrl = buildDirectWhatsAppUrl(
      attributedWhatsappMessage,
      SITE_CONFIG.whatsappNumber
    );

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
      const insertLeadRow = async (code: string) =>
        supabase.from("leads").insert({
          ref_code: code,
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
          pdpa_consent_at:
            channel === "form" && body.pdpa_consent === true
              ? new Date().toISOString()
              : null,
        });

      let { error: insertError } = await insertLeadRow(refCode);

      // Retry once with a fresh code if a unique collision occurs
      if (insertError?.code === "23505") {
        refCode = generateSecureLeadRefCode();
        const retry = await insertLeadRow(refCode);
        insertError = retry.error;
      }

      if (!insertError) {
        stored = true;
      } else {
        console.error("[leads/track] Supabase insert error:", insertError.message);
        if (channel === "form") {
          return NextResponse.json(
            {
              success: false,
              error: "Gagal menyimpan permohonan anda buat masa ini. Sila hubungi kami terus melalui WhatsApp.",
            },
            { status: 500 }
          );
        }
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

    // Dispatch server-side Meta CAPI if configured (skip CAPI on B2B co-broke submissions to keep buyer ads clean)
    if (sourcePage !== "/cobroke") {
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
    }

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
