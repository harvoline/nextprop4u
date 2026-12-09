import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { MarketValueEstimator } from "../../components/valuation/MarketValueEstimator";
import { buildDirectWhatsAppUrl } from "../../lib/config";
import { TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "Semak Nilai Pasaran Rumah (JPPH & Bank) KL & Selangor 2026 | NextProp4U",
  description:
    "Kira anggaran nilai pasaran semasa rumah anda di Setapak, Wangsa Maju, Gombak, PJ, Shah Alam & KL serta dapatkan laporan semakan rasmi JPPH dan penilai bank secara percuma.",
  alternates: {
    canonical: "https://nextprop4u.com/semak-nilai-rumah",
  },
  openGraph: {
    title: "Semak Nilai Pasaran Rumah (JPPH & Bank) KL & Selangor 2026 | NextProp4U",
    description:
      "Anggaran julat nilai pasaran koridor Lembah Klang serta permohonan semakan rasmi JPPH & panel bank secara percuma.",
    url: "https://nextprop4u.com/semak-nilai-rumah",
    type: "website",
    locale: "ms_MY",
    siteName: "NextProp4U",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Semak Nilai Pasaran Rumah NextProp4U" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Semak Nilai Pasaran Rumah KL & Selangor | NextProp4U",
    description: "Kira julat nilai pasaran rumah & minta semakan rasmi JPPH secara percuma.",
    images: ["/images/og-image.jpg"],
  },
};

export default function MarketValuePage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya ingin menyemak nilai pasaran semasa JPPH & panel bank untuk hartanah saya di KL / Selangor."
  );

  return (
    <div id="top">
      <RevealObserver />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12 pb-16">
          <nav className="flex items-center gap-2 text-xs text-[var(--color-muted)] mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[var(--color-ink)]">Laman Utama</Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">Semak Nilai Rumah</span>
          </nav>

          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <TrendingUp className="w-3.5 h-3.5" />
              Alat Pemilik Hartanah · Rujukan JPPH &amp; Panel Bank
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-display-s)",
                lineHeight: 1.06,
                letterSpacing: "var(--tracking-display)",
                color: "var(--color-ink)",
                fontWeight: 400,
                maxWidth: "none",
              }}
              className="mb-3 max-w-none"
            >
              Semak Nilai Pasaran Semasa Hartanah Anda
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg m-0">
              Ketahui anggaran julat harga jualan dan kadar sewaan pasaran rumah anda di Lembah Klang sebelum membuat keputusan menjual, menyewakan, atau <em>refinance</em>.
            </p>
          </div>

          <MarketValueEstimator />
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
