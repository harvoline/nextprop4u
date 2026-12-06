import { NextResponse } from "next/server";
import { SITE_CONFIG } from "../../../../lib/config";
import { getPublishedListings } from "../../../../lib/listings/repository";
import { META_PROPERTY_TYPE_MAP } from "../../../../lib/listings/types";
import { buildCsvDocument } from "../../../../lib/feeds/csv";

export const revalidate = 300;

/**
 * Official Meta Commerce Manager Home Listing Catalog Feed (Advantage+ Real Estate Dynamic Ads).
 * Strictly emits ONLY live verified Supabase listings (never sample templates).
 */
export async function GET() {
  const { listings } = await getPublishedListings(
    {},
    { allowSampleFallback: false }
  );

  const headers = [
    "home_listing_id",
    "name",
    "availability",
    "description",
    "address.addr1",
    "address.city",
    "address.region",
    "address.country",
    "address.postal_code",
    "price",
    "url",
    "image[0].url",
    "property_type",
    "listing_type",
    "num_beds",
    "num_baths",
    "area_size",
    "area_unit",
  ];

  const rows = listings.map((item) => {
    const finalUrl = `${SITE_CONFIG.url}/hartanah/${item.slug}`;
    const imageUrl = item.cover_image_url.startsWith("http")
      ? item.cover_image_url
      : `${SITE_CONFIG.url}${item.cover_image_url}`;

    return [
      item.id,
      item.title.slice(0, 150),
      item.purpose === "rent" ? "for_rent" : "for_sale",
      (item.description || item.title).slice(0, 500),
      item.address_line || item.area,
      item.city,
      item.state,
      "MY",
      item.postcode || "53300",
      `${Math.round(item.price_myr)} MYR`,
      finalUrl,
      imageUrl,
      META_PROPERTY_TYPE_MAP[item.property_type] || "condo",
      item.purpose === "rent" ? "for_rent_by_agent" : "for_sale_by_agent",
      item.bedrooms,
      item.bathrooms,
      item.sqft || "",
      item.sqft ? "sq_ft" : "",
    ];
  });

  const csv = buildCsvDocument(headers, rows);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
