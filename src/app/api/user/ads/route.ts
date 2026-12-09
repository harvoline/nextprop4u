import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createServerSupabaseClient,
  createServiceSupabaseClient,
} from "../../../../lib/supabase/server";
import { isSafeAdTargetUrl, type AdSlotKey } from "../../../../lib/ads/catalog";
import { DEFAULT_LISTING_IMAGE, isAllowedListingImageUrl } from "../../../../lib/listings/types";

const ALLOWED_SLOTS = new Set<AdSlotKey>([
  "home_showcase",
  "directory_infeed",
  "calculator_partner",
  "listing_sidebar",
]);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

const MAX_PENDING_ADS_PER_USER = 5;
const adUserBuckets = new Map<string, number[]>();

function isAdUserRateLimited(userId: string, maxReq: number): boolean {
  const now = Date.now();
  if (adUserBuckets.size >= 500 && !adUserBuckets.has(userId)) {
    const oldest = adUserBuckets.keys().next().value;
    if (oldest) adUserBuckets.delete(oldest);
  }
  const recent = (adUserBuckets.get(userId) || []).filter((ts) => now - ts < 60_000);
  if (recent.length >= maxReq) {
    adUserBuckets.set(userId, recent);
    return true;
  }
  recent.push(now);
  adUserBuckets.set(userId, recent);
  return false;
}

export async function POST(request: Request) {
  const userClient = await createServerSupabaseClient();
  const serviceClient = createServiceSupabaseClient();
  if (!userClient || !serviceClient) {
    return NextResponse.json(
      { error: "Perkhidmatan pengiklanan belum dikonfigurasi di pelayan." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const { data: authData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !authData.user?.email) {
    return NextResponse.json({ error: "Sila log masuk terlebih dahulu." }, { status: 401, headers: NO_STORE_HEADERS });
  }

  if (isAdUserRateLimited(`post:${authData.user.id}`, 8)) {
    return NextResponse.json(
      { error: "Terlalu banyak penghantaran kempen. Sila cuba sebentar lagi." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const rawBody = await request.json();
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return NextResponse.json({ error: "Permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
    }
    const body = rawBody as Record<string, unknown>;

    const slotKey = typeof body.slot_key === "string" ? (body.slot_key.trim() as AdSlotKey) : null;
    if (!slotKey || !ALLOWED_SLOTS.has(slotKey)) {
      return NextResponse.json({ error: "Zon paparan iklan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const sponsorName = typeof body.sponsor_name === "string" ? body.sponsor_name.trim().slice(0, 80) : "";
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
    const subtitle = typeof body.subtitle === "string" ? body.subtitle.trim().slice(0, 260) : "";
    const ctaLabel = typeof body.cta_label === "string" && body.cta_label.trim()
      ? body.cta_label.trim().slice(0, 40)
      : "Lihat Tawaran";
    const targetUrl = typeof body.target_url === "string" ? body.target_url.trim() : "";
    const rawImage = typeof body.image_url === "string" ? body.image_url.trim() : "";

    if (!sponsorName || sponsorName.length < 2) {
      return NextResponse.json({ error: "Sila masukkan nama jenama / pemaju / syarikat." }, { status: 400, headers: NO_STORE_HEADERS });
    }
    if (!title || title.length < 8) {
      return NextResponse.json({ error: "Tajuk kempen mestilah sekurang-kurangnya 8 aksara." }, { status: 400, headers: NO_STORE_HEADERS });
    }
    if (!isSafeAdTargetUrl(targetUrl)) {
      return NextResponse.json(
        { error: "URL destinasi tidak sah. Gunakan pautan https:// awam atau laluan dalaman /..." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (rawImage && !isAllowedListingImageUrl(rawImage)) {
      return NextResponse.json(
        { error: "URL gambar banner tidak dibenarkan." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Prevent admin moderation queue flooding DoS
    const { count: pendingCount } = await serviceClient
      .from("platform_ads")
      .select("id", { count: "exact", head: true })
      .eq("advertiser_id", authData.user.id)
      .in("status", ["pending_review", "draft"]);

    if ((pendingCount || 0) >= MAX_PENDING_ADS_PER_USER) {
      return NextResponse.json(
        {
          error: `Anda telah mencapai had maksimum ${MAX_PENDING_ADS_PER_USER} kempen menunggu semakan serentak. Sila tunggu kelulusan admin.`,
        },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const targetAreas = Array.isArray(body.target_areas)
      ? body.target_areas
          .filter((a): a is string => typeof a === "string" && a.trim().length > 0)
          .map((a) => a.trim().slice(0, 60))
          .slice(0, 12)
      : [];

    const targetCalculators = Array.isArray(body.target_calculators)
      ? body.target_calculators
          .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
          .map((c) => c.trim().slice(0, 60))
          .slice(0, 7)
      : [];

    const targetPurpose =
      body.target_purpose === "sale" || body.target_purpose === "rent"
        ? body.target_purpose
        : "all";

    const durationDays = body.duration_days === 14 ? 14 : 30;
    const now = new Date();
    const endsAt = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

    // Ensure profile row exists for advertiser_id FK
    await serviceClient.from("profiles").upsert(
      {
        id: authData.user.id,
        full_name: sponsorName,
        email: authData.user.email,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );

    const { data: created, error: insertErr } = await serviceClient
      .from("platform_ads")
      .insert({
        advertiser_id: authData.user.id,
        slot_key: slotKey,
        status: "pending_review", // Always requires admin moderation + payment confirmation
        tier: "standard",
        priority_weight: 1,
        sponsor_name: sponsorName,
        badge_text: "Ruangan Tajaan",
        title,
        subtitle,
        image_url: rawImage || DEFAULT_LISTING_IMAGE,
        cta_label: ctaLabel,
        target_url: targetUrl,
        target_areas: targetAreas,
        target_purpose: targetPurpose,
        target_calculators: targetCalculators,
        starts_at: now.toISOString(),
        ends_at: endsAt.toISOString(),
      })
      .select("*")
      .single();

    if (insertErr || !created) {
      console.error("[api/user/ads] Insert error:", insertErr?.message);
      return NextResponse.json(
        { error: "Gagal menyimpan kempen iklan. Pastikan migrasi SQL `platform_ads` telah dijalankan." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ success: true, ad: created }, { status: 201, headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json({ error: "Permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
  }
}

export async function PATCH(request: Request) {
  const userClient = await createServerSupabaseClient();
  const serviceClient = createServiceSupabaseClient();
  if (!userClient || !serviceClient) {
    return NextResponse.json({ error: "Perkhidmatan tidak tersedia." }, { status: 503, headers: NO_STORE_HEADERS });
  }

  const { data: authData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  if (isAdUserRateLimited(`patch:${authData.user.id}`, 15)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Sila cuba sebentar lagi." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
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

    const { data: existing } = await serviceClient
      .from("platform_ads")
      .select("id, advertiser_id, status, ends_at")
      .eq("id", id)
      .maybeSingle();

    if (!existing || existing.advertiser_id !== authData.user.id) {
      return NextResponse.json({ error: "Kempen tidak ditemui." }, { status: 404, headers: NO_STORE_HEADERS });
    }

    const nextStatus = body.status;
    if (
      !(
        (existing.status === "active" && nextStatus === "paused") ||
        (existing.status === "paused" && nextStatus === "active")
      )
    ) {
      return NextResponse.json(
        { error: "Anda hanya boleh menjeda (pause) atau menyambung semula kempen yang telah diluluskan." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const nowIso = new Date().toISOString();
    if (nextStatus === "active" && existing.ends_at && existing.ends_at < nowIso) {
      return NextResponse.json(
        { error: "Tempoh kempen ini telah tamat dan tidak boleh disambung semula." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Optimistic concurrency guard on existing.status prevents racing past admin rejection/ending
    let query = serviceClient
      .from("platform_ads")
      .update({ status: nextStatus, updated_at: nowIso })
      .eq("id", id)
      .eq("advertiser_id", authData.user.id)
      .eq("status", existing.status);

    if (nextStatus === "active") {
      query = query.gte("ends_at", nowIso);
    }

    const { data: updated, error } = await query.select("*").maybeSingle();

    if (error) {
      return NextResponse.json({ error: "Gagal mengemas kini kempen." }, { status: 500, headers: NO_STORE_HEADERS });
    }
    if (!updated) {
      return NextResponse.json(
        { error: "Status kempen telah berubah atau tempoh telah tamat. Sila segar semula." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    revalidatePath("/");
    revalidatePath("/hartanah");
    revalidatePath("/sewa");
    revalidatePath("/kalkulator", "layout");
    revalidatePath("/hartanah/[slug]", "page");

    return NextResponse.json({ success: true, ad: updated }, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json({ error: "Permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
  }
}
