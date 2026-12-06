import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "../../../../lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

/**
 * Returns non-sensitive checkout readiness for `/iklan`:
 * - Whether Billplz FPX gateway is configured on the server
 * - Authenticated user's own listings via user-scoped RLS client
 * - Server-verified status of a specific `?order=<uuid>` belonging to the signed-in user
 */
export async function GET(request: Request) {
  const gatewayEnabled = Boolean(
    process.env.BILLPLZ_API_KEY && process.env.BILLPLZ_COLLECTION_ID
  );

  const userClient = await createServerSupabaseClient();
  if (!userClient) {
    return NextResponse.json(
      { authenticated: false, gatewayEnabled, listings: [], order: null },
      { headers: NO_STORE_HEADERS }
    );
  }

  const { data: authData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json(
      { authenticated: false, gatewayEnabled, listings: [], order: null },
      { headers: NO_STORE_HEADERS }
    );
  }

  const url = new URL(request.url);
  const orderId = url.searchParams.get("order")?.trim() || "";

  // Use authenticated userClient directly so Postgres RLS enforces row isolation alongside explicit .eq()
  const [listingsRes, orderRes] = await Promise.all([
    userClient
      .from("listings")
      .select("id, title, area, status, is_featured")
      .eq("publisher_id", authData.user.id)
      .in("status", ["published", "pending_review", "draft"])
      .order("created_at", { ascending: false })
      .limit(30),
    orderId && UUID_REGEX.test(orderId)
      ? userClient
          .from("orders")
          .select("id, package_code, amount_myr, status, paid_at, created_at")
          .eq("id", orderId)
          .eq("user_id", authData.user.id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (listingsRes.error || orderRes.error) {
    console.error(
      "[api/payments/my-status] DB query error:",
      listingsRes.error?.message || orderRes.error?.message
    );
    return NextResponse.json(
      { error: "Gagal menyemak status akaun dan pesanan buat masa ini." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      gatewayEnabled,
      listings: listingsRes.data || [],
      order: orderRes.data || null,
    },
    { headers: NO_STORE_HEADERS }
  );
}
