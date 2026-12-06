export interface AdPackageSpec {
  code: "spotlight_14d" | "agent_pro_30d";
  name: string;
  amountMyr: number;
  credits: number;
  featuredDays: number;
  description: string;
}

/**
 * Authoritative server-side pricing table (full upfront prepaid pass via FPX / DuitNow QR).
 * Never accept package prices from client request bodies.
 */
export const PAID_AD_PACKAGES: Record<AdPackageSpec["code"], AdPackageSpec> = {
  spotlight_14d: {
    code: "spotlight_14d",
    name: "Pas Spotlight / Featured (14 Hari)",
    amountMyr: 29,
    credits: 1,
    featuredDays: 14,
    description:
      "Lonjakkan 1 unit ke barisan teratas Halaman Utama & /hartanah selama 14 hari termasuk kemasukan Feed Retargeting.",
  },
  agent_pro_30d: {
    code: "agent_pro_30d",
    name: "Pas Prabayar Ejen Pro (30 Hari)",
    amountMyr: 99,
    credits: 15,
    featuredDays: 30,
    description:
      "15 slot penyenaraian aktif selama 30 hari, lencana Verified REN (Akta 242), dan statistik klik WhatsApp.",
  },
};

export function getPaidPackage(code: unknown): AdPackageSpec | null {
  if (typeof code !== "string") return null;
  if (code === "spotlight_14d" || code === "agent_pro_30d") {
    return PAID_AD_PACKAGES[code];
  }
  return null;
}
