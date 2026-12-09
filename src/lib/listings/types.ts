export type ListingPurpose = "sale" | "rent";

export type ListingStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "sold"
  | "rented"
  | "expired"
  | "rejected";

export type PropertyCategory =
  | "condo"
  | "apartment"
  | "terrace"
  | "semi_d"
  | "bungalow"
  | "townhouse"
  | "commercial"
  | "land";

export interface ListingMediaItem {
  id: string;
  public_url: string;
  r2_key?: string;
  alt_text?: string | null;
  sort_order: number;
  is_cover: boolean;
}

export interface MarketplaceListing {
  id: string;
  slug: string;
  purpose: ListingPurpose;
  status: ListingStatus;
  title: string;
  description: string;
  property_type: PropertyCategory;
  price_myr: number;
  sqft: number | null;
  land_sqft: number | null;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  furnishing: "Unfurnished" | "Partially Furnished" | "Fully Furnished";
  tenure: "Freehold" | "Leasehold";
  bumi_lot: boolean;
  state: string;
  city: string;
  area: string;
  postcode: string | null;
  address_line: string | null;
  lat: number | null;
  lng: number | null;
  highlights: string[];
  cover_image_url: string;
  media: ListingMediaItem[];
  agent_name: string;
  agent_ren_no: string | null;
  agent_designation: string;
  agency_name: string;
  agency_reg_no: string | null;
  contact_whatsapp: string;
  owner_consent_confirmed: boolean;
  is_featured: boolean;
  featured_until: string | null;
  expires_at: string;
  views_count: number;
  whatsapp_clicks: number;
  created_at: string;
  updated_at: string;
  /** True only when falling back to indicative corridor templates before live DB rows exist */
  is_sample?: boolean;
}

export interface ListingFilterParams {
  purpose?: ListingPurpose;
  area?: string;
  property_type?: PropertyCategory;
  min_price?: number;
  max_price?: number;
  min_beds?: number;
  tenure?: "Freehold" | "Leasehold";
  q?: string;
  sort?: "featured" | "newest" | "price_asc" | "price_desc";
  limit?: number;
}

export const PROPERTY_TYPE_LABELS: Record<PropertyCategory, string> = {
  condo: "Kondominium / Residensi",
  apartment: "Apartmen / Pangsapuri",
  terrace: "Rumah Teres",
  semi_d: "Semi-D / Berkembar",
  bungalow: "Banglo",
  townhouse: "Townhouse",
  commercial: "Komersial / Pejabat",
  land: "Tanah Lot",
};

export const GOOGLE_PROPERTY_TYPE_MAP: Record<PropertyCategory, string> = {
  condo: "Condo",
  apartment: "Apartment",
  terrace: "House",
  semi_d: "House",
  bungalow: "House",
  townhouse: "Townhouse",
  commercial: "Commercial",
  land: "Land",
};

export const META_PROPERTY_TYPE_MAP: Record<PropertyCategory, string> = {
  condo: "condo",
  apartment: "apartment",
  terrace: "house",
  semi_d: "house",
  bungalow: "house",
  townhouse: "townhouse",
  commercial: "other",
  land: "land",
};

export function formatPriceMyr(price: number, purpose: ListingPurpose = "sale"): string {
  const formatted = `RM ${Math.round(price).toLocaleString("en-MY")}`;
  return purpose === "rent" ? `${formatted} / bln` : formatted;
}

export function formatPsf(price: number, sqft: number | null): string | null {
  if (!sqft || sqft <= 0 || price <= 0) return null;
  return `RM ${Math.round(price / sqft).toLocaleString("en-MY")} / kps`;
}

/** Standard Malaysian mortgage installment estimate (90% MOF, 35 yrs, 4.15% default) */
export function estimateMonthlyMortgage(
  priceMyr: number,
  loanPct = 90,
  tenureYears = 35,
  annualRatePct = 4.15
): number {
  const loanAmount = Math.max(0, priceMyr * (loanPct / 100));
  const monthlyRate = annualRatePct / 100 / 12;
  const totalMonths = tenureYears * 12;
  if (loanAmount <= 0 || totalMonths <= 0) return 0;
  if (monthlyRate <= 0) return loanAmount / totalMonths;
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (loanAmount * monthlyRate * factor) / (factor - 1);
}

/** Indicative minimum net salary assuming 60% DSR ceiling with zero other commitments */
export function estimateMinSalaryDsr60(monthlyInstallment: number): number {
  if (monthlyInstallment <= 0) return 0;
  return monthlyInstallment / 0.6;
}

/** Standard Malaysia rental move-in cost (2+1+0.5 formula + estimated RM100 key + RM150 stamping/admin) */
export function estimateMoveInDeposit(monthlyRent: number): {
  totalMoveIn: number;
  refundable: number;
} {
  if (monthlyRent <= 0) return { totalMoveIn: 0, refundable: 0 };
  const security = monthlyRent * 2;
  const advance = monthlyRent;
  const utility = monthlyRent * 0.5;
  const keys = 100;
  const annualRent = monthlyRent * 12;
  const taxable = Math.max(0, annualRent - 2400);
  const stamp = Math.ceil(taxable / 250) * 1 + 10;
  const admin = monthlyRent <= 1000 ? 150 : monthlyRent <= 2500 ? 250 : 350;
  return {
    totalMoveIn: security + advance + utility + keys + stamp + admin,
    refundable: security + utility + keys,
  };
}

export function slugifyListing(title: string, area?: string): string {
  const base = `${title} ${area || ""}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72);
  return base || `hartanah-${Date.now()}`;
}

export function generateLeadRefCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `NP-${suffix}`;
}

export const DEFAULT_LISTING_IMAGE = "/images/shah-alam-condo-interior.jpg";

/**
 * Validates that an image URL is safe for `next/image` (matches `next.config.ts` remotePatterns
 * or local `/images/` assets) so SSR can never throw an unconfigured-host 500 error.
 */
export function isAllowedListingImageUrl(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed) || trimmed.includes("\\")) return false;

  if (trimmed.startsWith("/images/") && !trimmed.includes("..")) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();

    const allowedHosts = new Set<string>(["img.nextprop4u.com"]);
    const r2Url = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
    if (r2Url) {
      try {
        allowedHosts.add(new URL(r2Url).hostname.toLowerCase());
      } catch {
        // ignore invalid env
      }
    }
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (sbUrl) {
      try {
        allowedHosts.add(new URL(sbUrl).hostname.toLowerCase());
      } catch {
        // ignore invalid env
      }
    }

    return allowedHosts.has(host);
  } catch {
    return false;
  }
}

export function sanitizeListingImageUrl(raw: unknown): string {
  return isAllowedListingImageUrl(raw) ? String(raw).trim() : DEFAULT_LISTING_IMAGE;
}
