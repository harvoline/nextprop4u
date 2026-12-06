export interface DeveloperProject {
  slug: string;
  name: string;
  area: string;
  state: string;
  tenure: "Freehold" | "Leasehold";
  priceFromMyr: number;
  sqftRange: string;
  bedroomRange: string;
  completionYear: string;
  coverImage: string;
  perks: string[];
  summary: string;
  highlights: string[];
  transitAccess: string[];
}

/**
 * Curated Klang Valley New-Launch (Undercon) Showcase Profiles.
 * Replace or extend with active B2B developer partner launches as campaigns onboard.
 */
export const DEVELOPER_PROJECTS: DeveloperProject[] = [
  {
    slug: "residensi-transit-setapak-kl",
    name: "Residensi Transit Setapak (Berhampiran LRT Wangsa Maju)",
    area: "Setapak",
    state: "Kuala Lumpur",
    tenure: "Leasehold",
    priceFromMyr: 398000,
    sqftRange: "850 – 1,150 kps",
    bedroomRange: "3 – 4 Bilik Tidur",
    completionYear: "2028",
    coverImage: "/images/shah-alam-condo-interior.jpg",
    perks: [
      "Pakej Percuma Guaman SPA & Pinjaman",
      "Rebat Wang Pendahuluan (Zero Downpayment)*",
      "Layak Pengecualian 100% MOT Rumah Pertama (≤ RM500k)",
    ],
    summary:
      "Pembangunan berorientasikan transit di koridor Setapak yang direka khusus untuk pembeli rumah pertama dan keluarga muda bekerja di pusat bandar KL. Harga permulaan bawah RM400k dengan susun atur praktikal 3 bilik tidur.",
    highlights: [
      "Jarak pendek ke Setapak Central Mall, TAR UMT & Columbia Asia",
      "2 petak parkir berbumbung untuk kebanyakan pelan lantai",
      "Kemudahan moden: kolam renang infiniti, gimnasium, taman langit & keselamatan 3 lapis",
      "Semakan kelayakan pinjaman bank 90%–100% & LPPSA disediakan secara percuma",
    ],
    transitAccess: ["LRT Wangsa Maju", "LRT Taman Melati", "Lebuhraya DUKE & SPE"],
  },
  {
    slug: "kediaman-keluarga-wangsa-maju-kl",
    name: "Kediaman Keluarga Moden @ Wangsa Maju KL",
    area: "Wangsa Maju",
    state: "Kuala Lumpur",
    tenure: "Freehold",
    priceFromMyr: 545000,
    sqftRange: "1,080 – 1,420 kps",
    bedroomRange: "3 – 4 Bilik Tidur (Dual-Key Tersedia)",
    completionYear: "2028",
    coverImage: "/images/klang-courtyard-living.jpg",
    perks: [
      "Pegangan Bebas (Freehold)",
      "Percuma Fi Guaman SPA & Pinjaman Bank",
      "Pilihan Unit Dual-Key Untuk Pulangan Sewa Optimum",
    ],
    summary:
      "Kondominium kepadatan rendah berstatus Freehold di Wangsa Maju dengan sambungan pantas ke KLCC melalui LRT Sri Rampai & AKLEH. Ideal untuk didiami sendiri atau pelaburan jangka panjang.",
    highlights: [
      "Pilihan pelan lantai keluarga luas sehingga 1,420 kps",
      "Berhampiran Wangsa Walk Mall, AEON Big & sekolah antarabangsa",
      "Kepadatan rendah dengan privasi lift lobby terkawal",
      "Anggaran pulangan sewa koridor 4.8% – 5.8% setahun",
    ],
    transitAccess: ["LRT Sri Rampai", "Lebuhraya AKLEH", "Lebuhraya DUKE"],
  },
  {
    slug: "teres-moden-gombak-utara-selangor",
    name: "Taman Teres 2 Tingkat Moden @ Koridor Gombak Utara",
    area: "Gombak",
    state: "Selangor",
    tenure: "Freehold",
    priceFromMyr: 620000,
    sqftRange: "1,850 – 2,180 kps",
    bedroomRange: "4 Bilik Tidur · 3 Bilik Air",
    completionYear: "2027",
    coverImage: "/images/bukit-raja-terrace-row.jpg",
    perks: [
      "Rumah Bertanah Pegangan Bebas (Freehold)",
      "Komuniti Berpagar & Berpengawal 24 Jam",
      "Percuma Kos Guaman SPA & Duti Setem Pinjaman*",
    ],
    summary:
      "Rumah teres 2 tingkat berkonsep moden kontemporari di koridor Gombak dengan akses pantas ke KL East Mall, MRR2, dan stesen terminal LRT Gombak serta laluan ECRL.",
    highlights: [
      "Saiz tanah praktikal 20' x 70' dengan anjung kereta muat 2 buah kenderaan",
      "Ruang keluarga terbuka dengan pencahayaan semula jadi maksimum",
      "Taman rekreasi penduduk, trek joging & surau komuniti",
      "Akses 15–20 minit ke Setapak, Wangsa Maju & Batu Caves",
    ],
    transitAccess: ["LRT Gombak (Terminal)", "MRR2", "Lebuhraya Karak"],
  },
];

export function findProjectBySlug(slug: string): DeveloperProject | undefined {
  return DEVELOPER_PROJECTS.find((p) => p.slug === slug);
}
