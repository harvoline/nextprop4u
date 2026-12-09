import { createPublicSupabaseClient } from "../supabase/server";
import { sanitizeListingImageUrl } from "../listings/types";
import {
  AD_SLOT_CATALOG,
  isSafeAdTargetUrl,
  type AdSelectionContext,
  type AdSlotKey,
  type AdTier,
  type PlatformAdCampaign,
} from "./catalog";

export {
  AD_SLOT_CATALOG,
  isSafeAdTargetUrl,
  type AdSelectionContext,
  type AdSlotKey,
  type AdTier,
  type PlatformAdCampaign,
};

/**
 * Clean house-preview showcase cards shown ONLY when 0 paid campaigns exist in Supabase yet,
 * so visitors and prospective advertisers can see exactly how each dedicated ad zone works.
 */
const HOUSE_PREVIEW_ADS: PlatformAdCampaign[] = [
  {
    id: "preview-home-launch",
    slot_key: "home_showcase",
    status: "active",
    tier: "premium",
    priority_weight: 3,
    sponsor_name: "Ruangan Pemaju & Projek Baharu",
    badge_text: "Slot Tajaan Utama · Tersedia",
    title: "Paparkan Pelancaran Projek Baharu Anda Kepada Pembeli Yang Sudah Lulus Semakan DSR",
    subtitle:
      "Sasarkan bakal pembeli rumah di Setapak, Wangsa Maju, Gombak, Ampang & Cheras lengkap dengan penjejakan klik, paparan dan laporan CTR masa nyata di papan pemuka /akaun.",
    image_url: "/images/hero-corporate-kl.jpg",
    cta_label: "Tempah Ruang Tajaan",
    target_url: "/iklan#ruang-tajaan",
    target_areas: [],
    target_purpose: "all",
    target_calculators: [],
    starts_at: "2026-01-01T00:00:00.000Z",
    ends_at: "2030-01-01T00:00:00.000Z",
    impressions_count: 0,
    clicks_count: 0,
    is_house_preview: true,
  },
  {
    id: "preview-home-banker",
    slot_key: "home_showcase",
    status: "active",
    tier: "standard",
    priority_weight: 1,
    sponsor_name: "Rakan Perbankan & Pembiayaan",
    badge_text: "Slot Rakan Bank · Tersedia",
    title: "Tawarkan Pakej Pinjaman Rumah & MRTT/MLTT Terbaik",
    subtitle:
      "Capai ribuan pengguna kalkulator DSR & kos beli rumah yang sedang aktif membandingkan kadar faedah bank.",
    image_url: "/images/hero-malay-family.jpg",
    cta_label: "Sertai Rakan Iklan",
    target_url: "/iklan#ruang-tajaan",
    target_areas: [],
    target_purpose: "sale",
    target_calculators: [],
    starts_at: "2026-01-01T00:00:00.000Z",
    ends_at: "2030-01-01T00:00:00.000Z",
    impressions_count: 0,
    clicks_count: 0,
    is_house_preview: true,
  },
  {
    id: "preview-home-legal",
    slot_key: "home_showcase",
    status: "active",
    tier: "standard",
    priority_weight: 1,
    sponsor_name: "Rakan Guaman & Renovasi",
    badge_text: "Slot Rakan Ekosistem · Tersedia",
    title: "Khidmat Guaman SPA, Reka Bentuk Dalaman & Pindah Rumah",
    subtitle:
      "Tampil tepat ketika pemilik & pembeli merancang pindah milik hakmilik (MOT) atau masuk rumah baharu.",
    image_url: "/images/hero-family-landed.jpg",
    cta_label: "Lihat Kadar Slot",
    target_url: "/iklan#ruang-tajaan",
    target_areas: [],
    target_purpose: "all",
    target_calculators: [],
    starts_at: "2026-01-01T00:00:00.000Z",
    ends_at: "2030-01-01T00:00:00.000Z",
    impressions_count: 0,
    clicks_count: 0,
    is_house_preview: true,
  },
  {
    id: "preview-directory-infeed",
    slot_key: "directory_infeed",
    status: "active",
    tier: "standard",
    priority_weight: 1,
    sponsor_name: "NextProp4U Ads",
    badge_text: "Slot In-Feed · Tersedia",
    title: "Iklankan Projek Pemaju, Agensi atau Servis Hartanah Anda di Carian Koridor Ini",
    subtitle:
      "Dipadankan secara pintar mengikut lokasi & kategori carian pelawat dengan penggiliran adil dan statistik klik di /akaun.",
    image_url: "/images/hero-first-home.jpg",
    cta_label: "Tempah Slot Ini",
    target_url: "/iklan#ruang-tajaan",
    target_areas: [],
    target_purpose: "all",
    target_calculators: [],
    starts_at: "2026-01-01T00:00:00.000Z",
    ends_at: "2030-01-01T00:00:00.000Z",
    impressions_count: 0,
    clicks_count: 0,
    is_house_preview: true,
  },
  {
    id: "preview-calc-bank",
    slot_key: "calculator_partner",
    status: "active",
    tier: "standard",
    priority_weight: 1,
    sponsor_name: "Ruangan Rakan Pembiayaan & Takaful",
    badge_text: "Rakan Kalkulator · Tersedia",
    title: "Pegawai Bank / Perunding Takaful? Tampil Terus di Kalkulator DSR & MRTA/MLTA Ini",
    subtitle:
      "Slot kontekstual berniat tinggi — hanya dipaparkan kepada pelawat yang baru sahaja mengira kelayakan pinjaman mereka.",
    image_url: "/images/hero-corporate-kl.jpg",
    cta_label: "Tempah Slot Kalkulator",
    target_url: "/iklan#ruang-tajaan",
    target_areas: [],
    target_purpose: "sale",
    target_calculators: ["pinjaman-perumahan", "mrta-mlta", "rental-yield"],
    starts_at: "2026-01-01T00:00:00.000Z",
    ends_at: "2030-01-01T00:00:00.000Z",
    impressions_count: 0,
    clicks_count: 0,
    is_house_preview: true,
  },
  {
    id: "preview-calc-legal",
    slot_key: "calculator_partner",
    status: "active",
    tier: "standard",
    priority_weight: 1,
    sponsor_name: "Ruangan Rakan Peguam Hartanah (Conveyancing)",
    badge_text: "Rakan Kalkulator · Tersedia",
    title: "Firma Guaman Hartanah? Capai Pembeli Yang Sedang Mengira Duti Setem MOT & SRO 2023",
    subtitle:
      "Paparkan jenama firma guaman anda dan terima permintaan sebut harga rasmi SPA/MOT terus daripada pembeli rumah.",
    image_url: "/images/mandate-keys-floorplan.jpg",
    cta_label: "Tempah Slot Guaman",
    target_url: "/iklan#ruang-tajaan",
    target_areas: [],
    target_purpose: "sale",
    target_calculators: ["duti-setem-legal-fee", "kos-beli-rumah"],
    starts_at: "2026-01-01T00:00:00.000Z",
    ends_at: "2030-01-01T00:00:00.000Z",
    impressions_count: 0,
    clicks_count: 0,
    is_house_preview: true,
  },
  {
    id: "preview-calc-rent",
    slot_key: "calculator_partner",
    status: "active",
    tier: "standard",
    priority_weight: 1,
    sponsor_name: "Ruangan Rakan Pindah Rumah, Internet & Perabot",
    badge_text: "Rakan Kalkulator · Tersedia",
    title: "Syarikat Movers, Fibre Internet atau Perabot? Tampil Kepada Penyewa Yang Sedia Masuk Rumah",
    subtitle:
      "Pelawat kalkulator deposit sewa 2+1+0.5 dan stamping LHDN lazimnya berpindah masuk dalam masa 14–30 hari.",
    image_url: "/images/hero-first-home.jpg",
    cta_label: "Tempah Slot Sewaan",
    target_url: "/iklan#ruang-tajaan",
    target_areas: [],
    target_purpose: "rent",
    target_calculators: ["deposit-sewa-rumah", "tenancy-agreement"],
    starts_at: "2026-01-01T00:00:00.000Z",
    ends_at: "2030-01-01T00:00:00.000Z",
    impressions_count: 0,
    clicks_count: 0,
    is_house_preview: true,
  },
  {
    id: "preview-listing-sidebar",
    slot_key: "listing_sidebar",
    status: "active",
    tier: "standard",
    priority_weight: 1,
    sponsor_name: "Rakan Ekosistem Unit",
    badge_text: "Slot Sisi Unit · Tersedia",
    title: "Tawarkan Servis Guaman SPA, Pemeriksaan Kecacatan (Defect Check) atau Pinjaman Bank",
    subtitle:
      "Tampil tepat di sebelah borang pertanyaan unit bagi kawasan ini untuk mencapai pembeli serius.",
    image_url: "/images/hero-family-landed.jpg",
    cta_label: "Tempah Slot Sisi",
    target_url: "/iklan#ruang-tajaan",
    target_areas: [],
    target_purpose: "all",
    target_calculators: [],
    starts_at: "2026-01-01T00:00:00.000Z",
    ends_at: "2030-01-01T00:00:00.000Z",
    impressions_count: 0,
    clicks_count: 0,
    is_house_preview: true,
  },
];

/**
 * Pure, deterministic Ad Selection & Fair-Rotation Engine:
 * 1. Filters strictly to active ads within [starts_at, ends_at] matching slot_key.
 * 2. Excludes ads whose explicit targeting (area / calculator / purpose) conflicts with visitor context.
 * 3. Scores contextual relevance (+100 exact corridor, +75 exact calculator, +40 exact purpose, +10 general).
 * 4. Honors `takeover` tier exclusively (100% Share of Voice) when active in the matched pool.
 * 5. Rotates fairly among competing advertisers by lowest `impressions_count / priority_weight`.
 */
export function selectAdsForContext(
  candidates: PlatformAdCampaign[],
  ctx: AdSelectionContext,
  nowMs = Date.now()
): PlatformAdCampaign[] {
  const limit = ctx.limit ?? (ctx.slot === "home_showcase" ? 3 : 1);
  const areaNorm = ctx.area?.trim().toLowerCase() || "";
  const calcNorm = ctx.calculator?.trim().toLowerCase() || "";
  const purposeNorm = ctx.purpose || "all";

  const scored: Array<{ ad: PlatformAdCampaign; score: number; deficit: number }> = [];

  for (const ad of candidates) {
    if (ad.slot_key !== ctx.slot) continue;
    if (ad.status !== "active") continue;

    const startMs = Date.parse(ad.starts_at);
    const endMs = Date.parse(ad.ends_at);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;
    if (nowMs < startMs || nowMs > endMs) continue;

    // Explicit purpose conflict check
    if (
      purposeNorm !== "all" &&
      ad.target_purpose !== "all" &&
      ad.target_purpose !== purposeNorm
    ) {
      continue;
    }

    // Explicit area conflict check
    const adAreas = (ad.target_areas || []).map((a) => a.trim().toLowerCase()).filter(Boolean);
    let areaMatched = false;
    if (adAreas.length > 0) {
      if (!areaNorm || !adAreas.some((a) => areaNorm.includes(a) || a.includes(areaNorm))) {
        continue;
      }
      areaMatched = true;
    }

    // Explicit calculator conflict check
    const adCalcs = (ad.target_calculators || []).map((c) => c.trim().toLowerCase()).filter(Boolean);
    let calcMatched = false;
    if (adCalcs.length > 0) {
      if (!calcNorm || !adCalcs.includes(calcNorm)) {
        continue;
      }
      calcMatched = true;
    }

    let score = 10;
    if (areaMatched) score += 100;
    if (calcMatched) score += 75;
    if (purposeNorm !== "all" && ad.target_purpose === purposeNorm) score += 40;

    const weight = Math.max(1, Math.min(10, Number(ad.priority_weight) || 1));
    const tierBoost = ad.tier === "takeover" ? 10 : ad.tier === "premium" ? 3 : 1;
    const effectiveWeight = weight * tierBoost;
    const deficit = (Number(ad.impressions_count) || 0) / effectiveWeight;

    scored.push({ ad, score, deficit });
  }

  if (scored.length === 0) return [];

  // Exclusive Takeover wins 100% Share of Voice if active in the matched pool
  const takeovers = scored
    .filter((s) => s.ad.tier === "takeover")
    .sort((a, b) => b.score - a.score || a.deficit - b.deficit);
  if (takeovers.length > 0) {
    return [takeovers[0].ad];
  }

  // Sort by highest contextual relevance first, then lowest weighted impression ratio (fair rotation)
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.deficit - b.deficit;
  });

  return scored.slice(0, limit).map((s) => s.ad);
}

function normalizeAdRow(row: Record<string, unknown>): PlatformAdCampaign {
  return {
    id: String(row.id),
    slot_key: (row.slot_key as AdSlotKey) || "home_showcase",
    status: (row.status as PlatformAdCampaign["status"]) || "active",
    tier: (row.tier as AdTier) || "standard",
    priority_weight: Number(row.priority_weight || 1),
    sponsor_name: String(row.sponsor_name || "Rakan Tajaan"),
    badge_text: String(row.badge_text || "Ruangan Tajaan"),
    title: String(row.title || "Promosi Hartanah"),
    subtitle: String(row.subtitle || ""),
    image_url: sanitizeListingImageUrl(row.image_url),
    cta_label: String(row.cta_label || "Lihat Tawaran"),
    target_url: isSafeAdTargetUrl(row.target_url) ? String(row.target_url) : "/iklan",
    target_areas: Array.isArray(row.target_areas) ? row.target_areas.map(String) : [],
    target_purpose:
      row.target_purpose === "sale" || row.target_purpose === "rent"
        ? row.target_purpose
        : "all",
    target_calculators: Array.isArray(row.target_calculators)
      ? row.target_calculators.map(String)
      : [],
    starts_at: String(row.starts_at || new Date().toISOString()),
    ends_at: String(row.ends_at || new Date().toISOString()),
    impressions_count: Number(row.impressions_count || 0),
    clicks_count: Number(row.clicks_count || 0),
    is_house_preview: false,
  };
}

/**
 * Loads eligible live paid ads from Supabase and selects the winning campaign(s) for a slot.
 * Falls back cleanly to house preview cards ONLY when `allowHouseFallback` is true and 0 live ads exist.
 */
export async function getActiveAdsForSlot(
  ctx: AdSelectionContext,
  options: { allowHouseFallback?: boolean } = { allowHouseFallback: true }
): Promise<{ ads: PlatformAdCampaign[]; isLivePaid: boolean }> {
  const supabase = createPublicSupabaseClient();
  const nowIso = new Date().toISOString();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("platform_ads")
        .select("*")
        .eq("slot_key", ctx.slot)
        .eq("status", "active")
        .lte("starts_at", nowIso)
        .gte("ends_at", nowIso)
        .limit(40);

      if (!error && Array.isArray(data) && data.length > 0) {
        const normalized = data.map((r) => normalizeAdRow(r as Record<string, unknown>));
        const selected = selectAdsForContext(normalized, ctx);
        if (selected.length > 0) {
          return { ads: selected, isLivePaid: true };
        }
      }
    } catch {
      // Table may not be migrated yet — gracefully fall back below
    }
  }

  if (!options.allowHouseFallback) {
    return { ads: [], isLivePaid: false };
  }

  return {
    ads: selectAdsForContext(HOUSE_PREVIEW_ADS, ctx),
    isLivePaid: false,
  };
}
