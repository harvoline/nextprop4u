import { NextResponse } from "next/server";
import { SITE_CONFIG } from "../../../../lib/config";
import { getPublishedListings } from "../../../../lib/listings/repository";
import {
  GOOGLE_PROPERTY_TYPE_MAP,
  formatPriceMyr,
} from "../../../../lib/listings/types";
import { buildCsvDocument } from "../../../../lib/feeds/csv";

export const revalidate = 300;

/**
 * Official Google Ads Real Estate Dynamic Remarketing Feed
 * Upload URL to Google Ads -> Tools -> Business Data -> Data Feeds -> Real Estate Feed.
 * Strictly emits ONLY live verified Supabase listings (never sample templates).
 */
export async function GET() {
  const { listings } = await getPublishedListings(
    {},
    { allowSampleFallback: false }
  );

  const headers = [
    "Listing ID",
    "Listing name",
    "Final URL",
    "Image URL",
    "City name",
    "Description",
    "Price",
    "Formatted price",
    "Property type",
    "Listing type",
    "Address",
    "Contextual keywords",
  ];

  const rows = listings.map((item) => {
    const finalUrl = `${SITE_CONFIG.url}/hartanah/${item.slug}`;
    const imageUrl = item.cover_image_url.startsWith("http")
      ? item.cover_image_url
      : `${SITE_CONFIG.url}${item.cover_image_url}`;
    const keywords = [
      item.area,
      item.city,
      item.purpose === "rent" ? "rumah sewa" : "rumah untuk dijual",
      item.tenure,
      `${item.bedrooms} bilik`,
    ].join(";");

    return [
      item.id,
      item.title.slice(0, 100),
      finalUrl,
      imageUrl,
      `${item.area}, ${item.city}`,
      (item.description || item.title).slice(0, 200),
      `${Math.round(item.price_myr)} MYR`,
      formatPriceMyr(item.price_myr, item.purpose),
      GOOGLE_PROPERTY_TYPE_MAP[item.property_type] || "Condo",
      item.purpose === "rent" ? "For rent" : "For sale",
      item.address_line || `${item.area}, ${item.city}, ${item.state}, Malaysia`,
      keywords,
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
