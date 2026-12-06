export interface CorridorInfo {
  slug: string;
  name: string;
  state: string;
  headline: string;
  summary: string;
  medianPsfRange: string;
  typicalYield: string;
  transitHighlights: string[];
  nearbyLandmarks: string[];
}

export const KLANG_VALLEY_CORRIDORS: CorridorInfo[] = [
  {
    slug: "setapak",
    name: "Setapak",
    state: "Kuala Lumpur",
    headline: "Hartanah & Kondominium di Setapak, Kuala Lumpur",
    summary:
      "Koridor kediaman paling aktif di utara Kuala Lumpur dengan permintaan sewaan kukuh daripada pelajar TAR UMT dan pekerja pusat bandar KL. Akses pantas ke DUKE, MRR2, dan stesen LRT Laluan Kelana Jaya.",
    medianPsfRange: "RM380 – RM540 / kps",
    typicalYield: "5.2% – 6.4%",
    transitHighlights: ["LRT Wangsa Maju", "LRT Taman Melati", "Lebuhraya DUKE & SPE"],
    nearbyLandmarks: ["Setapak Central Mall", "TAR UMT", "Hospital Columbia Asia Setapak"],
  },
  {
    slug: "wangsa-maju",
    name: "Wangsa Maju",
    state: "Kuala Lumpur",
    headline: "Hartanah & Rumah di Wangsa Maju, Kuala Lumpur",
    summary:
      "Bandar satelit matang berhampiran KLCC (15–20 minit melalui LRT Sri Rampai & Wangsa Maju). Pilihan utama keluarga muda bagi kondominium moden, rumah teres Seksyen 1–10, dan unit pelaburan sewa.",
    medianPsfRange: "RM430 – RM620 / kps",
    typicalYield: "4.8% – 5.8%",
    transitHighlights: ["LRT Sri Rampai", "LRT Wangsa Maju", "Lebuhraya AKLEH & DUKE"],
    nearbyLandmarks: ["Wangsa Walk Mall", "AEON Big Wangsa Maju", "SK & SMK Wangsa Maju"],
  },
  {
    slug: "gombak",
    name: "Gombak",
    state: "Selangor",
    headline: "Hartanah & Rumah Subsale di Gombak, Selangor",
    summary:
      "Pintu masuk strategik ke utara KL dan Pantai Timur melalui Terminal Bersepadu Gombak & stesen LRT Gombak serta laluan ECRL akan datang. Menawarkan rumah bertanah (teres & semi-D) pada harga lebih berpatutan berbanding pusat bandar.",
    medianPsfRange: "RM340 – RM480 / kps",
    typicalYield: "4.6% – 5.5%",
    transitHighlights: ["LRT Gombak (Terminal)", "MRR2", "Lebuhraya Karak"],
    nearbyLandmarks: ["UIAM (IIUM) Gombak", "KL East Mall", "Batu Caves"],
  },
  {
    slug: "taman-melawati",
    name: "Taman Melawati",
    state: "Selangor",
    headline: "Rumah Bertanah & Residensi di Taman Melawati",
    summary:
      "Kawasan kediaman berprestij di kaki Bukit Tabur dengan suasana hijau, kejiranan matang, dan nilai kenaikan modal jangka panjang yang stabil untuk rumah teres, semi-D dan banglo.",
    medianPsfRange: "RM480 – RM680 / kps",
    typicalYield: "4.2% – 5.0%",
    transitHighlights: ["MRR2", "Lebuhraya SUKE & AKLEH", "10 min ke LRT Wangsa Maju"],
    nearbyLandmarks: ["Melawati Mall", "Zoo Negara", "International School of Kuala Lumpur (ISKL)"],
  },
  {
    slug: "ampang",
    name: "Ampang",
    state: "Selangor",
    headline: "Hartanah Jual & Sewa di Ampang, KL & Selangor",
    summary:
      "Hanya beberapa kilometer dari KLCC dengan sambungan langsung Lebuhraya AKLEH, SUKE, dan LRT Laluan Ampang. Sesuai untuk pembeli rumah pertama mahupun pelabur ekspatriat.",
    medianPsfRange: "RM420 – RM650 / kps",
    typicalYield: "4.7% – 5.8%",
    transitHighlights: ["LRT Ampang", "LRT Cahaya & Cempaka", "Lebuhraya AKLEH & SUKE"],
    nearbyLandmarks: ["Ampang Point", "Hospital KPJ Ampang Puteri", "Gleneagles KL"],
  },
  {
    slug: "cheras",
    name: "Cheras",
    state: "Kuala Lumpur",
    headline: "Hartanah & Kondominium MRT di Cheras",
    summary:
      "Koridor berorientasikan transit (TOD) paling pesat membangun di sepanjang MRT Laluan Kajang dengan pusat komersial matang seperti Sunway Velocity, EkoCheras dan MyTOWN.",
    medianPsfRange: "RM450 – RM680 / kps",
    typicalYield: "5.0% – 6.2%",
    transitHighlights: ["MRT Taman Mutiara", "MRT Maluri & Cochrane", "Lebuhraya Cheras-Kajang"],
    nearbyLandmarks: ["Sunway Velocity", "EkoCheras Mall", "IKEA Cheras & MyTOWN"],
  },
];

export function findCorridorBySlug(slug: string): CorridorInfo | undefined {
  const normalized = slug.trim().toLowerCase();
  return KLANG_VALLEY_CORRIDORS.find(
    (c) => c.slug === normalized || c.name.toLowerCase() === normalized
  );
}

export function areaToCorridorSlug(area: string): string {
  return area.trim().toLowerCase().replace(/\s+/g, "-");
}

/** Shared corridor predicate used consistently by repository counts and sitemap generation. */
export function matchesCorridor(
  listing: { area: string; city?: string; state?: string },
  corridorName: string
): boolean {
  const needle = corridorName.trim().toLowerCase();
  if (!needle) return false;
  return (
    listing.area.toLowerCase().includes(needle) ||
    (listing.city ? listing.city.toLowerCase().includes(needle) : false) ||
    (listing.state ? listing.state.toLowerCase().includes(needle) : false)
  );
}
