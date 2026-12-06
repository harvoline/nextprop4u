import { createPublicSupabaseClient } from "../supabase/server";
import { SITE_CONFIG } from "../config";
import { SHOWCASE_SAMPLE_LISTINGS } from "./showcase-seed";
import {
  DEFAULT_LISTING_IMAGE,
  sanitizeListingImageUrl,
  type ListingFilterParams,
  type ListingMediaItem,
  type MarketplaceListing,
  type PropertyCategory,
} from "./types";

const DEFAULT_FALLBACK_IMAGE = DEFAULT_LISTING_IMAGE;

function normalizeRow(row: Record<string, unknown>): MarketplaceListing {
  const rawMedia = Array.isArray(row.listing_media) ? row.listing_media : [];
  const media: ListingMediaItem[] = rawMedia
    .map((m: Record<string, unknown>, idx: number) => ({
      id: String(m.id || `media-${idx}`),
      public_url: sanitizeListingImageUrl(m.public_url),
      r2_key: typeof m.r2_key === "string" ? m.r2_key : undefined,
      alt_text: typeof m.alt_text === "string" ? m.alt_text : null,
      sort_order: Number(m.sort_order ?? idx),
      is_cover: Boolean(m.is_cover),
    }))
    .sort((a, b) => a.sort_order - b.sort_order);

  const coverUrl = sanitizeListingImageUrl(
    (typeof row.cover_image_url === "string" && row.cover_image_url.trim()) ||
      media.find((m) => m.is_cover)?.public_url ||
      media[0]?.public_url ||
      DEFAULT_FALLBACK_IMAGE
  );

  const highlights = Array.isArray(row.highlights)
    ? row.highlights.map((h) => String(h)).filter(Boolean)
    : [];

  return {
    id: String(row.id),
    slug: String(row.slug),
    purpose: row.purpose === "rent" ? "rent" : "sale",
    status: (row.status as MarketplaceListing["status"]) || "published",
    title: String(row.title || "Hartanah"),
    description: String(row.description || ""),
    property_type: (row.property_type as PropertyCategory) || "condo",
    price_myr: Number(row.price_myr || 0),
    sqft: row.sqft !== null && row.sqft !== undefined ? Number(row.sqft) : null,
    land_sqft:
      row.land_sqft !== null && row.land_sqft !== undefined
        ? Number(row.land_sqft)
        : null,
    bedrooms: Number(row.bedrooms ?? 3),
    bathrooms: Number(row.bathrooms ?? 2),
    parking: Number(row.parking ?? 1),
    furnishing:
      (row.furnishing as MarketplaceListing["furnishing"]) || "Partially Furnished",
    tenure: row.tenure === "Freehold" ? "Freehold" : "Leasehold",
    bumi_lot: Boolean(row.bumi_lot),
    state: String(row.state || "Kuala Lumpur"),
    city: String(row.city || "Kuala Lumpur"),
    area: String(row.area || "Setapak"),
    postcode: typeof row.postcode === "string" ? row.postcode : null,
    address_line: typeof row.address_line === "string" ? row.address_line : null,
    lat: row.lat !== null && row.lat !== undefined ? Number(row.lat) : null,
    lng: row.lng !== null && row.lng !== undefined ? Number(row.lng) : null,
    highlights,
    cover_image_url: coverUrl,
    media:
      media.length > 0
        ? media
        : [
            {
              id: "cover-default",
              public_url: coverUrl,
              alt_text: String(row.title || "Hartanah"),
              sort_order: 0,
              is_cover: true,
            },
          ],
    agent_name: String(row.agent_name || SITE_CONFIG.defaultAgentName),
    agent_ren_no:
      typeof row.agent_ren_no === "string" && row.agent_ren_no.trim()
        ? row.agent_ren_no
        : SITE_CONFIG.defaultRenNo || null,
    agent_designation: String(
      row.agent_designation || "Perunding Hartanah Berdaftar"
    ),
    agency_name: String(row.agency_name || SITE_CONFIG.agencyName),
    agency_reg_no:
      typeof row.agency_reg_no === "string" && row.agency_reg_no.trim()
        ? row.agency_reg_no
        : SITE_CONFIG.agencyRegNo || null,
    contact_whatsapp: String(row.contact_whatsapp || SITE_CONFIG.whatsappNumber),
    owner_consent_confirmed: Boolean(row.owner_consent_confirmed),
    is_featured: Boolean(row.is_featured),
    featured_until:
      typeof row.featured_until === "string" ? row.featured_until : null,
    expires_at: String(row.expires_at || new Date().toISOString()),
    views_count: Number(row.views_count || 0),
    whatsapp_clicks: Number(row.whatsapp_clicks || 0),
    created_at: String(row.created_at || new Date().toISOString()),
    updated_at: String(row.updated_at || new Date().toISOString()),
    is_sample: false,
  };
}

function applyInMemoryFilters(
  items: MarketplaceListing[],
  filters: ListingFilterParams
): MarketplaceListing[] {
  let result = [...items];

  if (filters.purpose) {
    result = result.filter((i) => i.purpose === filters.purpose);
  }
  if (filters.area && filters.area !== "all") {
    const areaLower = filters.area.trim().toLowerCase();
    result = result.filter(
      (i) =>
        i.area.toLowerCase().includes(areaLower) ||
        i.city.toLowerCase().includes(areaLower) ||
        i.state.toLowerCase().includes(areaLower)
    );
  }
  if (filters.property_type) {
    result = result.filter((i) => i.property_type === filters.property_type);
  }
  if (filters.min_price !== undefined && filters.min_price > 0) {
    result = result.filter((i) => i.price_myr >= filters.min_price!);
  }
  if (filters.max_price !== undefined && filters.max_price > 0) {
    result = result.filter((i) => i.price_myr <= filters.max_price!);
  }
  if (filters.min_beds !== undefined && filters.min_beds > 0) {
    result = result.filter((i) => i.bedrooms >= filters.min_beds!);
  }
  if (filters.tenure) {
    result = result.filter((i) => i.tenure === filters.tenure);
  }
  if (filters.q && filters.q.trim()) {
    const needle = filters.q.trim().toLowerCase();
    result = result.filter(
      (i) =>
        i.title.toLowerCase().includes(needle) ||
        i.area.toLowerCase().includes(needle) ||
        i.city.toLowerCase().includes(needle) ||
        i.description.toLowerCase().includes(needle)
    );
  }

  switch (filters.sort) {
    case "price_asc":
      result.sort((a, b) => a.price_myr - b.price_myr);
      break;
    case "price_desc":
      result.sort((a, b) => b.price_myr - a.price_myr);
      break;
    case "newest":
      result.sort((a, b) => b.created_at.localeCompare(a.created_at));
      break;
    case "featured":
    default:
      result.sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return b.created_at.localeCompare(a.created_at);
      });
      break;
  }

  if (filters.limit && filters.limit > 0) {
    result = result.slice(0, filters.limit);
  }

  return result;
}

/**
 * Fetches live verified published listings from Supabase.
 * If `allowSampleFallback` is true (public UI) and DB isn't migrated or has 0 live listings,
 * gracefully serves clearly labeled corridor showcase templates.
 * Paid ad feeds MUST pass `allowSampleFallback = false` so ads never spend on sample entries.
 */
export async function getPublishedListings(
  filters: ListingFilterParams = {},
  options: { allowSampleFallback?: boolean } = { allowSampleFallback: true }
): Promise<{ listings: MarketplaceListing[]; isLiveSource: boolean }> {
  const supabase = createPublicSupabaseClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("listings")
        .select("*, listing_media(*)")
        .eq("status", "published")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(200);

      if (!error && Array.isArray(data) && data.length > 0) {
        const normalized = data.map((row) =>
          normalizeRow(row as Record<string, unknown>)
        );
        return {
          listings: applyInMemoryFilters(normalized, filters),
          isLiveSource: true,
        };
      }
    } catch (err) {
      console.warn("[listings/repository] Live query failed:", err);
    }
  }

  if (!options.allowSampleFallback) {
    return { listings: [], isLiveSource: false };
  }

  return {
    listings: applyInMemoryFilters(SHOWCASE_SAMPLE_LISTINGS, filters),
    isLiveSource: false,
  };
}

export async function getListingBySlug(
  slug: string
): Promise<MarketplaceListing | null> {
  const supabase = createPublicSupabaseClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("listings")
        .select("*, listing_media(*)")
        .eq("slug", slug)
        .in("status", ["published", "sold", "rented"])
        .maybeSingle();

      if (!error && data) {
        return normalizeRow(data as Record<string, unknown>);
      }
    } catch (err) {
      console.warn("[listings/repository] getListingBySlug failed:", err);
    }
  }

  const sample = SHOWCASE_SAMPLE_LISTINGS.find((item) => item.slug === slug);
  return sample || null;
}

export async function getSimilarListings(
  listing: MarketplaceListing,
  limit = 3
): Promise<MarketplaceListing[]> {
  const { listings } = await getPublishedListings(
    { purpose: listing.purpose },
    { allowSampleFallback: true }
  );

  const others = listings.filter((l) => l.slug !== listing.slug);
  const sameArea = others.filter(
    (l) => l.area.toLowerCase() === listing.area.toLowerCase()
  );
  const otherAreas = others.filter(
    (l) => l.area.toLowerCase() !== listing.area.toLowerCase()
  );

  return [...sameArea, ...otherAreas].slice(0, limit);
}

export async function getLiveListingsCountForArea(
  areaName: string,
  purpose?: "sale" | "rent"
): Promise<number> {
  const { listings, isLiveSource } = await getPublishedListings(
    { area: areaName, ...(purpose ? { purpose } : {}) },
    { allowSampleFallback: false }
  );
  return isLiveSource ? listings.length : 0;
}
