import { NextResponse } from "next/server";
import { getPublishedListings } from "../../../../lib/listings/repository";
import type { ListingPurpose } from "../../../../lib/listings/types";

export const revalidate = 120;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const purposeParam = searchParams.get("purpose");
  const purpose: ListingPurpose = purposeParam === "rent" ? "rent" : "sale";

  const rawMax = Number(searchParams.get("max_price") || "0");
  const maxPrice = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : 0;

  const rawLimit = Number(searchParams.get("limit") || "3");
  const limit = Number.isFinite(rawLimit) ? Math.min(6, Math.max(1, Math.round(rawLimit))) : 3;

  const { listings: exactMatches, isLiveSource } = await getPublishedListings(
    {
      purpose,
      max_price: maxPrice > 0 ? maxPrice : undefined,
      sort: "featured",
      limit,
    },
    { allowSampleFallback: true }
  );

  if (exactMatches.length > 0 || maxPrice <= 0) {
    return NextResponse.json(
      {
        listings: exactMatches,
        isLiveSource,
        buffered: false,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
        },
      }
    );
  }

  // Fallback within +15% budget tolerance so users still see realistic nearby options
  const { listings: nearMatches } = await getPublishedListings(
    {
      purpose,
      max_price: Math.round(maxPrice * 1.15),
      sort: "price_asc",
      limit,
    },
    { allowSampleFallback: true }
  );

  return NextResponse.json(
    {
      listings: nearMatches,
      isLiveSource,
      buffered: true,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    }
  );
}
