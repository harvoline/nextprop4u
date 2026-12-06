import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createServiceSupabaseClient,
  timingSafeCompare,
} from "../../../../lib/supabase/server";

/**
 * Daily Vercel Cron:
 * 1. Auto-expires `published` listings past `expires_at` (prevents ghost listings).
 * 2. Demotes `is_featured` on listings past `featured_until`.
 * Strictly secured with CRON_SECRET via timing-safe comparison (fails closed 503 if unset).
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json(
      { error: "Cron service is not configured." },
      { status: 503 }
    );
  }

  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  if (!timingSafeCompare(token, cronSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database service is not configured." },
      { status: 503 }
    );
  }

  const nowIso = new Date().toISOString();

  // 1. Expire stale published listings
  const { data: expiredRows, error: expireErr } = await supabase
    .from("listings")
    .update({ status: "expired", is_featured: false, updated_at: nowIso })
    .eq("status", "published")
    .lt("expires_at", nowIso)
    .select("id, slug");

  if (expireErr) {
    console.error("[cron/expire-listings] Expire error:", expireErr);
    return NextResponse.json(
      { error: "Failed to expire stale listings." },
      { status: 500 }
    );
  }

  // 2. Demote expired featured boosts
  const { data: unfeaturedRows, error: unfeatErr } = await supabase
    .from("listings")
    .update({ is_featured: false, updated_at: nowIso })
    .eq("is_featured", true)
    .not("featured_until", "is", null)
    .lt("featured_until", nowIso)
    .select("id, slug");

  if (unfeatErr) {
    console.error("[cron/expire-listings] Unfeature error:", unfeatErr);
  }

  const auditLogs: Array<{ listing_id: string; action: string; reason: string }> = [];
  const affectedSlugs = new Set<string>();

  for (const row of expiredRows || []) {
    auditLogs.push({
      listing_id: row.id,
      action: "expired",
      reason: "Auto-expired by 60-day freshness cron",
    });
    if (row.slug) affectedSlugs.add(row.slug);
  }
  for (const row of unfeaturedRows || []) {
    auditLogs.push({
      listing_id: row.id,
      action: "unfeatured",
      reason: "Spotlight boost period ended",
    });
    if (row.slug) affectedSlugs.add(row.slug);
  }

  if (auditLogs.length > 0) {
    const { error: logErr } = await supabase.from("moderation_logs").insert(auditLogs);
    if (logErr) {
      console.error("[cron/expire-listings] Moderation log insert error:", logErr);
    }

    revalidatePath("/");
    revalidatePath("/hartanah");
    revalidatePath("/sewa");
    revalidatePath("/sitemap.xml");
    for (const slug of affectedSlugs) {
      revalidatePath(`/hartanah/${slug}`);
    }
  }

  if (unfeatErr) {
    return NextResponse.json(
      {
        success: false,
        checked_at: nowIso,
        expired_count: expiredRows?.length || 0,
        error: "Failed to demote expired featured listings.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    checked_at: nowIso,
    expired_count: expiredRows?.length || 0,
    unfeatured_count: unfeaturedRows?.length || 0,
  });
}
