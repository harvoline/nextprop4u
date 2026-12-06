import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  createServiceSupabaseClient,
  getAuthenticatedAdmin,
} from "../../../../../lib/supabase/server";
import { SITE_CONFIG } from "../../../../../lib/config";

const VALID_STAGES = [
  "new",
  "contacted",
  "viewing_booked",
  "booking_paid",
  "closed_won",
  "lost",
] as const;

function sha256Lower(val: string | null | undefined): string | undefined {
  if (!val || !val.trim()) return undefined;
  return crypto.createHash("sha256").update(val.trim().toLowerCase()).digest("hex");
}

async function dispatchMetaOfflineConversion(lead: Record<string, unknown>, stage: string) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixelId || !accessToken) return false;

  if (stage !== "viewing_booked" && stage !== "closed_won") return false;

  const eventName = stage === "closed_won" ? "Purchase" : "Schedule";
  const dealVal = Number(lead.deal_value_myr || lead.budget_myr || 0);
  const phoneDigits =
    typeof lead.phone === "string" ? lead.phone.replace(/[^\d]/g, "") : "";
  const email = typeof lead.email === "string" ? lead.email : "";

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: [
            {
              event_name: eventName,
              event_time: Math.floor(Date.now() / 1000),
              event_id: `np_offline_${String(lead.id)}_${stage}`,
              action_source: "system_generated",
              event_source_url: `${SITE_CONFIG.url}${String(lead.source_page || "/")}`,
              user_data: {
                ph: phoneDigits ? [sha256Lower(phoneDigits)] : undefined,
                em: email ? [sha256Lower(email)] : undefined,
                fbp: typeof lead.fbp === "string" ? lead.fbp : undefined,
                fbc: typeof lead.fbc === "string" ? lead.fbc : undefined,
              },
              custom_data: {
                currency: "MYR",
                value: stage === "closed_won" ? dealVal : 250,
                content_type: "home_listing",
                content_ids: lead.listing_id ? [String(lead.listing_id)] : undefined,
              },
            },
          ],
        }),
      }
    );
    return res.ok;
  } catch (err) {
    console.warn("[admin/leads] Meta offline CAPI failed:", err);
    return false;
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (typeof body.stage === "string") {
    if (!(VALID_STAGES as readonly string[]).includes(body.stage)) {
      return NextResponse.json({ error: "Peringkat lead tidak sah." }, { status: 400 });
    }
    updates.stage = body.stage;
  }

  if (body.deal_value_myr !== undefined) {
    const val = Number(body.deal_value_myr);
    if (!Number.isFinite(val) || val < 0) {
      return NextResponse.json({ error: "Nilai transaksi tidak sah." }, { status: 400 });
    }
    updates.deal_value_myr = val;
  }

  const { data: updatedLead, error } = await supabase
    .from("leads")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updatedLead) {
    return NextResponse.json(
      { error: error?.message || "Lead tidak ditemui." },
      { status: 500 }
    );
  }

  let capiSent = false;
  if (typeof updates.stage === "string") {
    capiSent = await dispatchMetaOfflineConversion(
      updatedLead as Record<string, unknown>,
      updates.stage
    );
    if (capiSent) {
      await supabase
        .from("leads")
        .update({ conversion_uploaded_at: new Date().toISOString() })
        .eq("id", id);
    }
  }

  return NextResponse.json({
    success: true,
    lead: updatedLead,
    meta_capi_dispatched: capiSent,
  });
}
