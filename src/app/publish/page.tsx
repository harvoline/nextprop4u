import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { PublishListingWizard } from "../../components/listings/PublishListingWizard";
import { buildDirectWhatsAppUrl } from "../../lib/config";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Senaraikan Hartanah Anda (Pemilik & REN) | NextProp4U",
  description:
    "Muat naik iklan rumah untuk dijual atau disewakan di portal hartanah NextProp4U secara percuma dengan semakan pematuhan LPPEH Akta 242 dan pautan terus ke kalkulator DSR.",
  alternates: {
    canonical: "https://nextprop4u.com/publish",
  },
};

export default function PublishPage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya ingin bertanyakan tentang penyenaraian hartanah di portal NextProp4U."
  );

  return (
    <div id="top">
      <RevealObserver />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12 pb-16">
          <nav className="flex items-center gap-2 text-xs text-[var(--color-muted)] mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[var(--color-ink)] transition-colors">
              Laman Utama
            </Link>
            <span>/</span>
            <Link href="/hartanah" className="hover:text-[var(--color-ink)] transition-colors">
              Hartanah
            </Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">Senaraikan Unit</span>
          </nav>

          <div className="max-w-3xl mx-auto text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              Penyenaraian Percuma · Disemak Mengikut Akta 242 LPPEH
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-display-s)",
                lineHeight: 1.08,
                letterSpacing: "var(--tracking-display)",
                color: "var(--color-ink)",
                fontWeight: 400,
                maxWidth: "none",
              }}
              className="mb-3 max-w-none"
            >
              Senaraikan Hartanah Anda di NextProp4U
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-ink-2)] max-w-2xl mx-auto m-0">
              Terbuka kepada pemilik rumah langsung dan Perunding Hartanah Berdaftar (REN/PEA/REA). Setiap unit yang diluluskan dipadankan terus dengan pengguna kalkulator DSR &amp; deposit kami.
            </p>
          </div>

          <PublishListingWizard />
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
