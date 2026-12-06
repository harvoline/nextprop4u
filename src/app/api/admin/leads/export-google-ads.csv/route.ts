import { NextResponse } from "next/server";
import {
  createServiceSupabaseClient,
  getAuthenticatedAdmin,
} from "../../../../../lib/supabase/server";
import { buildCsvDocument } from "../../../../../lib/feeds/csv";

/**
 * Generates Google Ads Offline Click Conversions CSV ready for direct upload in:
 * Google Ads -> Goals -> Conversions -> Uploads.
 * Includes only leads with a valid `gclid` that reached viewing_booked / booking_paid / closed_won.
 */
export async function GET() {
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

  const { data, error } = await supabase
    .from("leads")
    .select("id, gclid, stage, deal_value_myr, budget_myr, updated_at, created_at")
    .not("gclid", "is", null)
    .in("stage", ["viewing_booked", "booking_paid", "closed_won"])
    .order("updated_at", { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const headers = [
    "Google Click ID",
    "Conversion Name",
    "Conversion Time",
    "Conversion Value",
    "Conversion Currency",
  ];

  const rows = (data || []).map((lead) => {
    const convName =
      lead.stage === "closed_won"
        ? "NextProp4U_Closed_Deal"
        : lead.stage === "booking_paid"
        ? "NextProp4U_Booking_Paid"
        : "NextProp4U_Viewing_Booked";

    const convValue =
      lead.stage === "closed_won"
        ? Number(lead.deal_value_myr || 10000)
        : lead.stage === "booking_paid"
        ? Number(lead.deal_value_myr || 3000)
        : 250;

    // Format ISO timestamp as Google Ads UTC+08:00 format: YYYY-MM-DD HH:mm:ss+08:00
    const ts = new Date(lead.updated_at || lead.created_at);
    const myDate = new Date(ts.getTime() + 8 * 60 * 60 * 1000);
    const formattedTime = `${myDate.toISOString().slice(0, 19).replace("T", " ")}+08:00`;

    return [lead.gclid, convName, formattedTime, convValue, "MYR"];
  });

  const csvBody = `Parameters:TimeZone=+0800\r\n${buildCsvDocument(headers, rows)}`;

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nextprop4u-google-ads-offline-conversions.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
