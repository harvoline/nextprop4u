export type AdSlotKey =
  | "home_showcase"
  | "directory_infeed"
  | "calculator_partner"
  | "listing_sidebar";

export type AdTier = "standard" | "premium" | "takeover";

export interface PlatformAdCampaign {
  id: string;
  slot_key: AdSlotKey;
  status: "draft" | "pending_review" | "active" | "paused" | "rejected" | "ended";
  tier: AdTier;
  priority_weight: number;
  sponsor_name: string;
  badge_text: string;
  title: string;
  subtitle: string;
  image_url: string;
  cta_label: string;
  target_url: string;
  target_areas: string[];
  target_purpose: "all" | "sale" | "rent";
  target_calculators: string[];
  starts_at: string;
  ends_at: string;
  impressions_count: number;
  clicks_count: number;
  is_house_preview?: boolean;
}

export interface AdSelectionContext {
  slot: AdSlotKey;
  area?: string;
  purpose?: "all" | "sale" | "rent";
  calculator?: string;
  limit?: number;
}

export const AD_SLOT_CATALOG: Record<
  AdSlotKey,
  {
    label: string;
    shortDesc: string;
    price14dMyr: number;
    price30dMyr: number;
    recommendedSize: string;
  }
> = {
  home_showcase: {
    label: "Halaman Utama — Ruangan Tajaan & Projek Pilihan",
    shortDesc:
      "Paparan visual premium betul-betul di bawah Hero halaman utama (impak jenama & projek baharu tertinggi).",
    price14dMyr: 290,
    price30dMyr: 490,
    recommendedSize: "1200 × 675 px (16:9)",
  },
  directory_infeed: {
    label: "Direktori Carian — Kad Ditaja In-Feed (/hartanah & /sewa)",
    shortDesc:
      "Diselitkan kemas selepas penyenaraian #3 dengan sasaran mengikut koridor lokasi & beli/sewa.",
    price14dMyr: 190,
    price30dMyr: 320,
    recommendedSize: "1200 × 675 px (16:9)",
  },
  calculator_partner: {
    label: "Rakan Kalkulator Kewangan (Niat Tertinggi)",
    shortDesc:
      "Dipaparkan terus pada kalkulator DSR, MOT Guaman, MRTA/MLTA & Deposit Sewa mengikut kategori.",
    price14dMyr: 220,
    price30dMyr: 380,
    recommendedSize: "960 × 540 px (16:9)",
  },
  listing_sidebar: {
    label: "Halaman Unit — Kad Tajaan Sisi (/hartanah/[slug])",
    shortDesc:
      "Kad tajaan padat di bahagian sisi halaman butiran unit, dipadankan mengikut kawasan & tujuan.",
    price14dMyr: 150,
    price30dMyr: 260,
    recommendedSize: "800 × 500 px (16:10)",
  },
};

const BLOCKED_INTERNAL_PREFIXES = ["/api/", "/auth/", "/dashboard"];

function isBlockedExternalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host.startsWith("127.") ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    host.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    /^f[cd][0-9a-f]{2}:/i.test(host) ||
    /^fe80:/i.test(host)
  ) {
    return true;
  }
  return !host.includes(".");
}

export function isSafeAdTargetUrl(raw: unknown): boolean {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/[\u0000-\u001F\u007F]/.test(trimmed) || trimmed.includes("\\")) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    const lower = trimmed.toLowerCase();
    if (BLOCKED_INTERNAL_PREFIXES.some((p) => lower === p.slice(0, -1) || lower.startsWith(p))) {
      return false;
    }
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return false;
    return !isBlockedExternalHost(parsed.hostname);
  } catch {
    return false;
  }
}
