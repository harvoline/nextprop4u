import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  createServiceSupabaseClient,
} from "../../../../lib/supabase/server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function GET() {
  const userClient = await createServerSupabaseClient();
  if (!userClient) {
    return NextResponse.json(
      { authenticated: false, error: "Perkhidmatan akaun belum dikonfigurasi." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const { data: authData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const uid = authData.user.id;

  const [profileRes, listingsRes, adsRes, ordersRes, creditsRes] = await Promise.all([
    userClient
      .from("profiles")
      .select(
        "id, full_name, email, whatsapp_e164, ren_number, designation, agency_name, agency_reg_no, verification_status"
      )
      .eq("id", uid)
      .maybeSingle(),
    userClient
      .from("listings")
      .select(
        "id, slug, purpose, status, title, description, area, city, state, price_myr, bedrooms, bathrooms, sqft, is_featured, featured_until, expires_at, views_count, whatsapp_clicks, cover_image_url, created_at"
      )
      .eq("publisher_id", uid)
      .order("created_at", { ascending: false })
      .limit(100),
    userClient
      .from("platform_ads")
      .select(
        "id, slot_key, status, tier, sponsor_name, badge_text, title, subtitle, image_url, cta_label, target_url, target_areas, target_purpose, target_calculators, starts_at, ends_at, impressions_count, clicks_count, rejection_reason, created_at"
      )
      .eq("advertiser_id", uid)
      .order("created_at", { ascending: false })
      .limit(50),
    userClient
      .from("orders")
      .select("id, package_code, amount_myr, status, paid_at, created_at")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(50),
    userClient.from("credit_ledger").select("delta_credits").eq("user_id", uid),
  ]);

  if (profileRes.error) console.error("[api/user/account] profile query:", profileRes.error.message);
  if (listingsRes.error) console.error("[api/user/account] listings query:", listingsRes.error.message);
  if (ordersRes.error) console.error("[api/user/account] orders query:", ordersRes.error.message);
  if (creditsRes.error) console.error("[api/user/account] credits query:", creditsRes.error.message);

  const adsMigrationPending = Boolean(
    adsRes.error &&
      (adsRes.error.code === "42P01" ||
        adsRes.error.code === "PGRST205" ||
        adsRes.error.message.includes("platform_ads"))
  );
  if (adsRes.error && !adsMigrationPending) {
    console.error("[api/user/account] ads query:", adsRes.error.message);
  }

  const creditsBalance = (creditsRes.data || []).reduce(
    (sum: number, row: { delta_credits?: number }) => sum + (Number(row.delta_credits) || 0),
    0
  );

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        id: uid,
        email: authData.user.email || null,
      },
      profile: profileRes.data || null,
      listings: listingsRes.data || [],
      ads: adsRes.error ? [] : adsRes.data || [],
      adsMigrationPending,
      orders: ordersRes.data || [],
      creditsBalance,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function PATCH(request: Request) {
  const userClient = await createServerSupabaseClient();
  if (!userClient) {
    return NextResponse.json(
      { error: "Perkhidmatan akaun belum dikonfigurasi." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const { data: authData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  try {
    const rawBody = await request.json();
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return NextResponse.json(
        { error: "Permintaan tidak sah." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const body = rawBody as Record<string, unknown>;
    const fullName = typeof body.full_name === "string" ? body.full_name.trim().slice(0, 120) : "";
    const whatsapp =
      typeof body.whatsapp_e164 === "string"
        ? body.whatsapp_e164.replace(/[^\d]/g, "").slice(0, 16)
        : "";

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Sila masukkan nama penuh sekurang-kurangnya 2 aksara." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (whatsapp && whatsapp.length < 9) {
      return NextResponse.json(
        { error: "Nombor WhatsApp tidak sah. Masukkan sekurang-kurangnya 9 digit (cth: 60123456789)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const nowIso = new Date().toISOString();
    const serviceClient = createServiceSupabaseClient();

    if (serviceClient) {
      // Safely upsert ONLY non-privileged profile fields so brand-new users without an existing profile row succeed
      const { error } = await serviceClient.from("profiles").upsert(
        {
          id: authData.user.id,
          email: authData.user.email || null,
          full_name: fullName,
          whatsapp_e164: whatsapp || null,
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );

      if (error) {
        console.error("[api/user/account] Profile upsert error:", error.message);
        return NextResponse.json(
          { error: "Gagal mengemas kini profil." },
          { status: 500, headers: NO_STORE_HEADERS }
        );
      }
    } else {
      const { data, error } = await userClient
        .from("profiles")
        .update({
          full_name: fullName,
          whatsapp_e164: whatsapp || null,
          updated_at: nowIso,
        })
        .eq("id", authData.user.id)
        .select("id")
        .maybeSingle();

      if (error || !data) {
        console.error("[api/user/account] Profile update error:", error?.message || "row missing");
        return NextResponse.json(
          { error: "Gagal mengemas kini profil." },
          { status: 500, headers: NO_STORE_HEADERS }
        );
      }
    }

    return NextResponse.json(
      { success: true, profile: { full_name: fullName, whatsapp_e164: whatsapp || null } },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak sah." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}
