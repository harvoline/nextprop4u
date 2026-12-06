export const SITE_CONFIG = {
  name: "NextProp4U",
  tagline: "Portal Hartanah & Kalkulator Kewangan Malaysia",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://nextprop4u.com",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "601158683907",
  phoneDisplay: "+6011-5868 3907",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "afif@nextprop4u.com",
  agencyName: process.env.NEXT_PUBLIC_AGENCY_NAME || "Maxxan Realty Sdn Bhd",
  agencyRegNo: process.env.NEXT_PUBLIC_AGENCY_REG_NO || "",
  defaultAgentName: process.env.NEXT_PUBLIC_DEFAULT_AGENT_NAME || "Muhammad Norafif",
  defaultRenNo: process.env.NEXT_PUBLIC_DEFAULT_REN_NO || "",
  r2PublicUrl: (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "https://img.nextprop4u.com").replace(/\/$/, ""),
  primaryCorridors: [
    "Setapak",
    "Wangsa Maju",
    "Gombak",
    "Taman Melawati",
    "Ampang",
    "Cheras",
    "Petaling Jaya",
    "Subang Jaya",
    "Shah Alam",
    "Rawang",
  ],
} as const;

export function getAdminEmails(): string[] {
  const fromEnv = [
    ...(process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(",") : []),
    ...(process.env.NEXT_PUBLIC_ADMIN_EMAIL ? [process.env.NEXT_PUBLIC_ADMIN_EMAIL] : []),
  ]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return Array.from(new Set(["mohd.norafif@gmail.com", ...fromEnv]));
}

export function formatAgencyCredential(opts?: {
  agentName?: string | null;
  renNo?: string | null;
  designation?: string | null;
  agencyName?: string | null;
  agencyRegNo?: string | null;
}): string {
  const name = opts?.agentName || SITE_CONFIG.defaultAgentName;
  const ren = opts?.renNo || SITE_CONFIG.defaultRenNo;
  const designation = opts?.designation || "Perunding Hartanah Berdaftar";
  const agency = opts?.agencyName || SITE_CONFIG.agencyName;
  const agencyReg = opts?.agencyRegNo || SITE_CONFIG.agencyRegNo;

  const parts = [name];
  if (ren) {
    parts.push(`(${ren})`);
  } else if (designation) {
    parts.push(`• ${designation}`);
  }
  if (agency) {
    parts.push(agencyReg ? `${agency} [${agencyReg}]` : agency);
  }
  return parts.join(" · ");
}

export function buildDirectWhatsAppUrl(message: string, phoneNumber?: string): string {
  const num = (phoneNumber || SITE_CONFIG.whatsappNumber).replace(/[^\d]/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}
