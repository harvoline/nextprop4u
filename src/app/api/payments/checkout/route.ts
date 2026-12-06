import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  createServiceSupabaseClient,
} from "../../../../lib/supabase/server";
import { SITE_CONFIG } from "../../../../lib/config";
import { getPaidPackage } from "../../../../lib/payments/packages";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Server-side FPX / DuitNow QR Checkout Creator (Billplz Primary Gateway for MYR flat-fee FPX).
 * Fails closed (503) until BILLPLZ_API_KEY and BILLPLZ_COLLECTION_ID are configured.
 */
export async function POST(request: Request) {
  const billplzApiKey = process.env.BILLPLZ_API_KEY;
  const billplzCollectionId = process.env.BILLPLZ_COLLECTION_ID;
  const billplzApiBase =
    process.env.BILLPLZ_API_BASE || "https://www.billplz.com/api/v3";

  if (!billplzApiKey || !billplzCollectionId) {
    return NextResponse.json(
      {
        error:
          "Gerbang pembayaran FPX (Billplz) belum diaktifkan di pelayan. Sila hubungi admin melalui WhatsApp untuk pengaktifan pakej.",
      },
      { status: 503 }
    );
  }

  const userClient = await createServerSupabaseClient();
  const serviceClient = createServiceSupabaseClient();
  if (!userClient || !serviceClient) {
    return NextResponse.json(
      { error: "Perkhidmatan pengesahan tidak tersedia." },
      { status: 503 }
    );
  }

  const { data: authData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !authData.user?.email) {
    return NextResponse.json(
      { error: "Sila log masuk akaun NextProp4U terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const pkg = getPaidPackage(body.package_code);
    if (!pkg) {
      return NextResponse.json(
        { error: "Kod pakej iklan tidak sah." },
        { status: 400 }
      );
    }

    // Validate listing_id UUID & strict ownership before persisting on orders
    let verifiedListingId: string | null = null;
    if (body.listing_id !== undefined && body.listing_id !== null && body.listing_id !== "") {
      if (typeof body.listing_id !== "string" || !UUID_REGEX.test(body.listing_id)) {
        return NextResponse.json(
          { error: "ID hartanah tidak sah." },
          { status: 400 }
        );
      }
      const { data: ownedListing, error: listingErr } = await serviceClient
        .from("listings")
        .select("id, publisher_id")
        .eq("id", body.listing_id)
        .maybeSingle();

      if (listingErr || !ownedListing) {
        return NextResponse.json(
          { error: "Unit hartanah tidak ditemui." },
          { status: 404 }
        );
      }
      if (ownedListing.publisher_id !== authData.user.id) {
        return NextResponse.json(
          { error: "Anda tidak dibenarkan mengaktifkan pakej untuk unit pengguna lain." },
          { status: 403 }
        );
      }
      verifiedListingId = ownedListing.id;
    }

    if (pkg.code === "spotlight_14d" && !verifiedListingId) {
      return NextResponse.json(
        {
          error:
            "Pas Spotlight RM 29 memerlukan pilihan unit hartanah milik anda. Sila senaraikan unit di /publish terlebih dahulu.",
        },
        { status: 400 }
      );
    }

    // Ensure a matching public.profiles row exists to satisfy orders.user_id FK
    await serviceClient.from("profiles").upsert(
      {
        id: authData.user.id,
        full_name:
          typeof body.payer_name === "string" && body.payer_name.trim()
            ? body.payer_name.trim().slice(0, 120)
            : authData.user.email.split("@")[0] || "Pengguna NextProp4U",
        email: authData.user.email,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );

    const { data: order, error: orderErr } = await serviceClient
      .from("orders")
      .insert({
        user_id: authData.user.id,
        listing_id: verifiedListingId,
        package_code: pkg.code,
        amount_myr: pkg.amountMyr,
        sst_myr: 0,
        gateway: "billplz",
        status: "pending",
      })
      .select("id")
      .single();

    if (orderErr || !order) {
      return NextResponse.json(
        { error: "Gagal mencipta rekod pesanan." },
        { status: 500 }
      );
    }

    const basicAuth = Buffer.from(`${billplzApiKey}:`).toString("base64");
    const params = new URLSearchParams({
      collection_id: billplzCollectionId,
      email: authData.user.email,
      name:
        typeof body.payer_name === "string" && body.payer_name.trim()
          ? body.payer_name.trim().slice(0, 120)
          : authData.user.email,
      amount: String(Math.round(pkg.amountMyr * 100)),
      callback_url: `${SITE_CONFIG.url}/api/payments/webhook`,
      redirect_url: `${SITE_CONFIG.url}/iklan?order=${order.id}`,
      description: `${pkg.name} - NextProp4U`,
      reference_1_label: "Order ID",
      reference_1: order.id,
      reference_2_label: "Listing ID",
      reference_2: verifiedListingId || "",
    });

    const gwRes = await fetch(`${billplzApiBase}/bills`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const gwJson = (await gwRes.json()) as { id?: string; url?: string };
    let validBillplzUrl = false;
    if (gwJson.url) {
      try {
        const u = new URL(gwJson.url);
        validBillplzUrl =
          u.protocol === "https:" &&
          !u.username &&
          !u.password &&
          !u.port &&
          (u.hostname === "www.billplz.com" ||
            u.hostname === "billplz.com" ||
            u.hostname === "www.billplz-sandbox.com" ||
            u.hostname === "billplz-sandbox.com");
      } catch {
        validBillplzUrl = false;
      }
    }

    if (!gwRes.ok || !gwJson.id || !gwJson.url || !validBillplzUrl) {
      await serviceClient
        .from("orders")
        .update({ status: "failed", updated_at: new Date().toISOString() })
        .eq("id", order.id);
      return NextResponse.json(
        { error: "Gagal menjana bil FPX di gerbang pembayaran." },
        { status: 502 }
      );
    }

    const { error: txSaveErr } = await serviceClient
      .from("orders")
      .update({
        gateway_tx_id: gwJson.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    if (txSaveErr) {
      console.error("[api/payments/checkout] Failed saving gateway_tx_id:", txSaveErr);
      return NextResponse.json(
        { error: "Gagal memautkan rujukan bil FPX. Sila cuba semula." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      order_id: order.id,
      checkout_url: gwJson.url,
    });
  } catch (err) {
    console.error("[api/payments/checkout] Error:", err);
    return NextResponse.json(
      { error: "Permintaan checkout tidak sah." },
      { status: 400 }
    );
  }
}
