import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createServiceSupabaseClient,
  getAuthenticatedAdmin,
} from "../../../../lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_AD_STATUSES = new Set([
  "draft",
  "pending_review",
  "active",
  "paused",
  "rejected",
  "ended",
]);

const ALLOWED_TIERS = new Set(["standard", "premium", "takeover"]);

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ads: [], configured: false }, { headers: NO_STORE_HEADERS });
  }

  const { data, error } = await supabase
    .from("platform_ads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    const isMissingTable =
      error.code === "42P01" ||
      error.code === "PGRST205" ||
      error.message.includes("platform_ads");
    if (isMissingTable) {
      return NextResponse.json(
        { ads: [], configured: true, migrationRequired: true },
        { headers: NO_STORE_HEADERS }
      );
    }
    console.error("[api/admin/ads] GET query error:", error.message);
    return NextResponse.json(
      { error: "Gagal memuatkan senarai kempen iklan." },
      { status: 502, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json({ ads: data || [], configured: true }, { headers: NO_STORE_HEADERS });
}

export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503, headers: NO_STORE_HEADERS });
  }

  try {
    const rawBody = await request.json();
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return NextResponse.json({ error: "Permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
    }
    const body = rawBody as Record<string, unknown>;
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: "ID kempen tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (body.status !== undefined) {
      if (typeof body.status !== "string" || !ALLOWED_AD_STATUSES.has(body.status)) {
        return NextResponse.json({ error: "Status kempen tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.status = body.status;
      if (body.status === "active") {
        updates.rejection_reason = null;
      }
    }

    if (body.tier !== undefined) {
      if (typeof body.tier !== "string" || !ALLOWED_TIERS.has(body.tier)) {
        return NextResponse.json({ error: "Tier kempen tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.tier = body.tier;
      updates.priority_weight =
        body.tier === "takeover" ? 10 : body.tier === "premium" ? 3 : 1;
    }

    if (typeof body.rejection_reason === "string") {
      updates.rejection_reason = body.rejection_reason.trim().slice(0, 300) || null;
    } else if (body.rejection_reason === null) {
      updates.rejection_reason = null;
    }

    if (Object.keys(updates).length <= 1) {
      return NextResponse.json({ error: "Tiada perubahan sah dihantar." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const { data, error } = await supabase
      .from("platform_ads")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("[api/admin/ads] PATCH error:", error.message);
      return NextResponse.json({ error: "Gagal mengemas kini kempen." }, { status: 500, headers: NO_STORE_HEADERS });
    }
    if (!data) {
      return NextResponse.json({ error: "Kempen iklan tidak ditemui." }, { status: 404, headers: NO_STORE_HEADERS });
    }

    console.info("[api/admin/ads] Moderated campaign", {
      adId: id,
      adminId: admin.id,
      status: updates.status,
      tier: updates.tier,
    });

    revalidatePath("/");
    revalidatePath("/hartanah");
    revalidatePath("/sewa");
    revalidatePath("/kalkulator", "layout");
    revalidatePath("/hartanah/[slug]", "page");

    return NextResponse.json({ success: true, ad: data }, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json({ error: "Permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
  }
}
