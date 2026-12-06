import { NextResponse } from "next/server";
import { createServiceSupabaseClient } from "../../../../lib/supabase/server";
import { getPaidPackage } from "../../../../lib/payments/packages";
import { verifyBillplzSignature } from "../../../../lib/payments/billplz";

/**
 * Server-to-Server Payment Webhook (Idempotent, Atomic DB Transaction & Cryptographically Verified).
 * Credits and Featured boosts are ONLY granted here — never on client redirect URLs.
 */
export async function POST(request: Request) {
  const xSignatureKey = process.env.BILLPLZ_X_SIGNATURE_KEY;
  if (!xSignatureKey) {
    return NextResponse.json(
      { error: "Webhook signing key is not configured." },
      { status: 503 }
    );
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database service unavailable." },
      { status: 503 }
    );
  }

  try {
    const rawText = await request.text();
    const params = new URLSearchParams(rawText);
    const fields: Record<string, string> = Object.create(null) as Record<string, string>;
    params.forEach((value, key) => {
      fields[key] = value;
    });

    if (!verifyBillplzSignature(fields, xSignatureKey)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const expectedCollection = process.env.BILLPLZ_COLLECTION_ID;
    if (expectedCollection && fields.collection_id !== expectedCollection) {
      return NextResponse.json(
        { error: "Collection ID mismatch." },
        { status: 403 }
      );
    }

    const billId = fields.id;
    const isPaid = fields.paid === "true" && fields.state === "paid";

    if (!billId) {
      return NextResponse.json({ error: "Missing bill ID." }, { status: 400 });
    }

    const { data: order, error: lookupErr } = await supabase
      .from("orders")
      .select("*")
      .eq("gateway_tx_id", billId)
      .maybeSingle();

    if (lookupErr || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status === "paid") {
      return NextResponse.json({ received: true, duplicate: true });
    }

    if (!isPaid) {
      await supabase
        .from("orders")
        .update({
          status: "failed",
          webhook_payload: fields,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id)
        .eq("status", "pending");

      return NextResponse.json({ received: true, paid: false });
    }

    // Strict paid_amount validation (no fallback to billed `amount`, rejects NaN / underpayment)
    const expectedSen = Math.round(Number(order.amount_myr) * 100);
    const paidSen = Number(fields.paid_amount);
    if (!Number.isFinite(paidSen) || expectedSen <= 0 || paidSen < expectedSen) {
      return NextResponse.json(
        { error: "Paid amount verification failed." },
        { status: 400 }
      );
    }

    const pkg = getPaidPackage(order.package_code);
    if (!pkg) {
      return NextResponse.json(
        { error: "Unknown package code on order." },
        { status: 400 }
      );
    }

    // Execute atomic fulfillment (allows pending OR failed -> paid, inserts credit_ledger & updates Spotlight in 1 TX)
    const { data: rpcResult, error: rpcErr } = await supabase.rpc("fulfill_paid_order", {
      p_order_id: order.id,
      p_credits: pkg.credits,
      p_reason: `FPX Paid: ${pkg.name} (${billId})`,
      p_featured_days: pkg.featuredDays,
      p_webhook_payload: fields,
    });

    if (rpcErr) {
      console.error("[api/payments/webhook] Atomic fulfillment failed:", rpcErr);
      return NextResponse.json(
        { error: "Fulfillment transaction failed." },
        { status: 500 }
      );
    }

    const row = Array.isArray(rpcResult) ? rpcResult[0] : rpcResult;
    if (row?.already_paid) {
      return NextResponse.json({ received: true, duplicate: true });
    }
    if (!row?.fulfilled) {
      return NextResponse.json(
        { error: "Order could not be transitioned to paid." },
        { status: 409 }
      );
    }

    return NextResponse.json({ received: true, credited: true });
  } catch (err) {
    console.error("[api/payments/webhook] Error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
