import { NextResponse } from "next/server";
import { SITE_CONFIG } from "../../../../lib/config";
import { getPublishedListings } from "../../../../lib/listings/repository";
import { areaToCorridorSlug } from "../../../../lib/listings/corridors";
import { buildCsvDocument } from "../../../../lib/feeds/csv";

export const revalidate = 300;

/**
 * Official Google Ads Page Feed for Dynamic Search Ads (DSA) & Performance Max.
 * Upload URL to Google Ads -> Tools -> Business Data -> Page Feeds.
 */
export async function GET() {
  const { listings } = await getPublishedListings(
    {},
    { allowSampleFallback: false }
  );

  const headers = ["Page URL", "Custom label"];

  const rows: Array<[string, string]> = [
    [`${SITE_CONFIG.url}/kalkulator/pinjaman-perumahan`, "calculator;dsr;mortgage"],
    [`${SITE_CONFIG.url}/kalkulator/kos-beli-rumah`, "calculator;closing-cost;buyer"],
    [`${SITE_CONFIG.url}/kalkulator/duti-setem-legal-fee`, "calculator;mot;stamp-duty"],
    [`${SITE_CONFIG.url}/kalkulator/deposit-sewa-rumah`, "calculator;rental-deposit;tenant"],
    [`${SITE_CONFIG.url}/kalkulator/mrta-mlta`, "calculator;mrtt;mltt;insurance"],
    [`${SITE_CONFIG.url}/kalkulator/rental-yield`, "calculator;investor;yield"],
    [`${SITE_CONFIG.url}/kalkulator/tenancy-agreement`, "calculator;lhdn;tenancy"],
  ];

  for (const item of listings) {
    const priceTier =
      item.purpose === "rent"
        ? item.price_myr <= 1800
          ? "rent-budget"
          : "rent-mid-high"
        : item.price_myr <= 500000
        ? "under-500k"
        : item.price_myr <= 800000
        ? "500k-800k"
        : "above-800k";

    const label = [
      areaToCorridorSlug(item.area),
      item.purpose,
      item.property_type,
      priceTier,
    ].join(";");

    rows.push([`${SITE_CONFIG.url}/hartanah/${item.slug}`, label]);
  }

  const csv = buildCsvDocument(headers, rows);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
