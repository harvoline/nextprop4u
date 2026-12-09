import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { CoBrokeRequestForm } from "../../components/cobroke/CoBrokeRequestForm";
import { buildDirectWhatsAppUrl } from "../../lib/config";
import { Handshake } from "lucide-react";

export const metadata: Metadata = {
  title: "Rangkaian Co-Broke REN Berdaftar KL & Selangor | NextProp4U",
  description:
    "Bekerjasama dengan rangkaian Perunding Hartanah Berdaftar (REN/PEA/REA) di NextProp4U untuk padanan pembeli dan unit subsale Lembah Klang dengan pematuhan penuh LPPEH.",
  alternates: {
    canonical: "https://nextprop4u.com/cobroke",
  },
  openGraph: {
    title: "Rangkaian Co-Broke REN Berdaftar KL & Selangor | NextProp4U",
    description:
      "Kolaborasi co-broke eksklusif REN/PEA/REA berdaftar bagi hartanah subsale di KL & Selangor.",
    url: "https://nextprop4u.com/cobroke",
    type: "website",
    locale: "ms_MY",
    siteName: "NextProp4U",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Rangkaian Co-Broke NextProp4U" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rangkaian Co-Broke REN Berdaftar | NextProp4U",
    description: "Daftar kerjasama co-broke dengan pematuhan penuh Akta 242 LPPEH.",
    images: ["/images/og-image.jpg"],
  },
};

export default function CoBrokePage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Salam Pasukan NextProp4U, saya REN berdaftar dan ingin membincangkan kerjasama co-broke di KL / Selangor."
  );

  return (
    <div id="top">
      <RevealObserver />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12 pb-16 max-w-3xl">
          <nav className="flex items-center gap-2 text-xs text-[var(--color-muted)] mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[var(--color-ink)]">Laman Utama</Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">Rangkaian Co-Broke</span>
          </nav>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <Handshake className="w-3.5 h-3.5" />
              Kolaborasi Profesional · Pematuhan Akta 242 LPPEH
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
              Rangkaian Co-Broke Perunding Hartanah
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg m-0">
              Terbuka kepada semua REN, PEA dan REA aktif dari semua firma agensi hartanah berdaftar di Malaysia yang mempunyai pembeli sedia ada atau unit sah di KL &amp; Selangor.
            </p>
          </div>

          <CoBrokeRequestForm />
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
