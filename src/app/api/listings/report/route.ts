import { NextResponse } from "next/server";
import { createServiceSupabaseClient } from "../../../../lib/supabase/server";
import { verifyTurnstileToken } from "../../../../lib/turnstile";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const reportBuckets = new Map<string, number[]>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REPORTS = 5;
const MAX_IPS = 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (reportBuckets.size >= MAX_IPS && !reportBuckets.has(ip)) {
    const first = reportBuckets.keys().next().value;
    if (first) reportBuckets.delete(first);
  }
  const recent = (reportBuckets.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_REPORTS) {
    reportBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  reportBuckets.set(ip, recent);
  return false;
}

const ALLOWED_REASONS: Record<string, string> = {
  already_sold: "Unit sudah dijual / disewakan",
  wrong_price: "Harga atau maklumat tidak tepat",
  duplicate: "Iklan berulang / gambar tidak sah",
  unreachable: "Nombor tidak dapat dihubungi",
};

/**
 * Allows visitors to flag ghost/sold/inaccurate listings into `moderation_logs`
 * for fast admin review — keeps marketplace inventory trustworthy & LPPEH compliant.
 */
export async function POST(request: Request) {
  const ip =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak laporan dalam masa singkat. Sila cuba sebentar lagi." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const listingId = typeof body.listing_id === "string" ? body.listing_id.trim() : "";
    const reasonKey = typeof body.reason_key === "string" ? body.reason_key.trim() : "";
    const note =
      typeof body.note === "string" ? body.note.trim().slice(0, 200) : "";
    const turnstileToken =
      typeof body.turnstile_token === "string" ? body.turnstile_token.trim().slice(0, 2048) : null;

    if (!Object.hasOwn(ALLOWED_REASONS, reasonKey)) {
      return NextResponse.json(
        { error: "Sila pilih sebab laporan yang sah." },
        { status: 400 }
      );
    }
    const reasonLabel = ALLOWED_REASONS[reasonKey];

    const turnstileCheck = await verifyTurnstileToken(turnstileToken, ip);
    if (!turnstileCheck.passed) {
      return NextResponse.json(
        { error: turnstileCheck.error || "Pengesahan keselamatan gagal." },
        { status: 403 }
      );
    }

    const fullReason = note ? `${reasonLabel} — ${note}` : reasonLabel;

    // Only write FK row when listing_id is a real Supabase UUID (gracefully ACK for sample previews)
    if (UUID_REGEX.test(listingId)) {
      const supabase = createServiceSupabaseClient();
      if (supabase) {
        const { data: exists, error: lookupErr } = await supabase
          .from("listings")
          .select("id")
          .eq("id", listingId)
          .in("status", ["published", "sold", "rented"])
          .maybeSingle();

        if (lookupErr) {
          console.error("[listings/report] Listing lookup failed:", lookupErr);
          return NextResponse.json(
            { error: "Gagal memproses laporan buat masa ini. Sila cuba semula." },
            { status: 500 }
          );
        }

        if (exists) {
          // Deduplicate / bound reports per listing within the last 10 minutes to prevent log flooding
          const tenMinAgoIso = new Date(Date.now() - 10 * 60 * 1000).toISOString();
          const { count: recentCount } = await supabase
            .from("moderation_logs")
            .select("id", { count: "exact", head: true })
            .eq("listing_id", listingId)
            .eq("action", "reported")
            .gte("created_at", tenMinAgoIso);

          if ((recentCount ?? 0) < 3) {
            const { error: insertErr } = await supabase.from("moderation_logs").insert({
              listing_id: listingId,
              action: "reported",
              reason: fullReason,
            });
            if (insertErr) {
              console.error("[listings/report] Insert failed:", insertErr);
              return NextResponse.json(
                { error: "Gagal merekodkan laporan. Sila cuba semula." },
                { status: 500 }
              );
            }
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Terima kasih! Laporan anda telah direkodkan untuk semakan pasukan moderasi kami.",
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses laporan." },
      { status: 400 }
    );
  }
}
