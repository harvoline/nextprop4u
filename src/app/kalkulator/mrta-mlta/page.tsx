import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../../components/StudioNavbar";
import { MastFooter } from "../../../components/MastFooter";
import { RevealObserver } from "../../../components/RevealObserver";
import { MrtaMltaCalculator } from "../../../components/calculators/MrtaMltaCalculator";
import { CalculatorNavCards } from "../../../components/CalculatorNavCards";
import { CalculatorSponsorSlot } from "../../../components/ads/CalculatorSponsorSlot";
import { Shield, ShieldCheck, CheckCircle2, HelpCircle } from "lucide-react";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Kalkulator & Perbandingan MRTA/MRTT vs MLTA/MLTT 2026 | NextProp4U",
  description:
    "Kira anggaran kos insurans & takaful pinjaman rumah (MRTA, MRTT, MLTA, MLTT) serta bandingkan perlindungan menurun vs tetap, nilai tunai, dan manfaat waris di Malaysia.",
  alternates: {
    canonical: "https://nextprop4u.com/kalkulator/mrta-mlta",
  },
  keywords: [
    "kalkulator mrta mlta",
    "kalkulator mrtt mltt",
    "perbezaan mrta dan mlta",
    "perbezaan mrtt dan mltt",
    "insurans pinjaman perumahan malaysia",
    "kos mrtt masuk loan",
  ],
  openGraph: {
    title: "Kalkulator & Perbandingan MRTA/MRTT vs MLTA/MLTT 2026 | NextProp4U",
    description:
      "Bandingkan kos dan manfaat antara MRTA/MRTT dan MLTA/MLTT untuk pinjaman perumahan anda di Malaysia.",
    url: "https://nextprop4u.com/kalkulator/mrta-mlta",
    type: "website",
  },
};

export default function MrtaMltaPage() {
  const whatsappNumber = "601158683907";
  const generalWhatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hai Pasukan NextProp4U, saya nak semak pilihan perlindungan pinjaman rumah (MRTA/MRTT vs MLTA/MLTT) di KL / Selangor."
  )}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Laman Utama", item: "https://nextprop4u.com" },
          { "@type": "ListItem", position: 2, name: "Kalkulator", item: "https://nextprop4u.com/kalkulator" },
          { "@type": "ListItem", position: 3, name: "MRTA / MRTT vs MLTA / MLTT", item: "https://nextprop4u.com/kalkulator/mrta-mlta" },
        ],
      },
      {
        "@type": "WebApplication",
        name: "Kalkulator & Perbandingan MRTA/MRTT vs MLTA/MLTT Malaysia",
        url: "https://nextprop4u.com/kalkulator/mrta-mlta",
        applicationCategory: "FinanceApplication",
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript. Requires HTML5.",
        offers: { "@type": "Offer", price: "0", priceCurrency: "MYR" },
        description:
          "Kira anggaran kos MRTA/MRTT dan MLTA/MLTT serta bandingkan perbezaan perlindungan menurun, nilai tunai, dan manfaat waris.",
        author: { "@type": "Organization", name: "NextProp4U", url: "https://nextprop4u.com" },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Apakah perbezaan utama antara MRTA/MRTT dan MLTA/MLTT?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "MRTA/MRTT mempunyai perlindungan yang menurun mengikut baki hutang bank, dibayar sekali gus (atau masuk loan), dan tiada nilai tunai. MLTA/MLTT pula menawarkan perlindungan tetap penuh sepanjang tempoh, dibayar secara bulanan/tahunan, mempunyai nilai tunai simpanan, dan memberi lebihan pampasan kepada waris.",
            },
          },
          {
            "@type": "Question",
            name: "Adakah wajib mengambil MRTA atau MLTA untuk pinjaman perumahan?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Dari segi undang-undang ia tidak wajib, namun hampir semua bank di Malaysia mensyaratkan perlindungan pinjaman (sama ada MRTA/MRTT atau MLTA/MLTT) sebagai syarat untuk meluluskan atau menawarkan kadar faedah pinjaman yang lebih rendah.",
            },
          },
        ],
      },
    ],
  };

  return (
    <div id="top">
      <RevealObserver />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-[var(--color-muted)] mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[var(--color-ink)] transition-colors">
              Laman Utama
            </Link>
            <span>/</span>
            <Link href="/kalkulator" className="hover:text-[var(--color-ink)] transition-colors">
              Kalkulator
            </Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">MRTA / MRTT vs MLTA / MLTT</span>
          </nav>

          {/* Quick Jump Links */}
          <div className="flex flex-wrap gap-2 mb-8 text-xs" aria-label="Navigasi Halaman">
            <a href="#kalkulator" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-teal-600 text-[var(--color-ink)] transition-colors">
              Alat Kiraan &amp; Perbandingan ↓
            </a>
            <a href="#panduan-pilih" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-teal-600 text-[var(--color-ink)] transition-colors">
              Panduan Memilih ↓
            </a>
            <a href="#soalan-lazim" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-teal-600 text-[var(--color-ink)] transition-colors">
              Soalan Lazim (FAQ) ↓
            </a>
          </div>

          {/* Header */}
          <div className="max-w-3xl mb-10" data-reveal>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-700 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <Shield className="w-3.5 h-3.5" />
              Perlindungan Pinjaman Perumahan Malaysia
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-display-s)",
                lineHeight: 1.05,
                letterSpacing: "var(--tracking-display)",
                color: "var(--color-ink)",
                fontWeight: 400,
              }}
              className="mb-4"
            >
              Kalkulator &amp; Perbandingan MRTA/MRTT vs MLTA/MLTT
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg max-w-2xl">
              Kira anggaran kos perlindungan pinjaman rumah dan bandingkan perbezaan antara pelan perlindungan menurun (MRTA/MRTT) dengan pelan perlindungan tetap &amp; simpanan waris (MLTA/MLTT).
            </p>
          </div>

          {/* Interactive Calculator */}
          <section id="kalkulator" className="mb-16 scroll-mt-24" data-reveal>
            <MrtaMltaCalculator />
          <CalculatorSponsorSlot calculator="mrta-mlta" purpose="sale" />
          </section>

          {/* Educational Guide */}
          <section id="panduan-pilih" className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16 scroll-mt-24" data-reveal>
            <div className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70">
              <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-700" />
                Bila Patut Pilih MRTA / MRTT?
              </h2>
              <ul className="space-y-3 text-xs sm:text-sm text-[var(--color-ink-2)] m-0 pl-0 list-none">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Anda mahu kos bulanan paling rendah dan boleh masukkan premium terus ke dalam pinjaman bank.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Anda sudah mempunyai polisi takaful/insurans hayat peribadi yang mencukupi untuk keluarga.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>Anda merancang untuk menjual atau *refinance* rumah dalam tempoh beberapa tahun akan datang.</span>
                </li>
              </ul>
            </div>

            <div className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70">
              <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                Bila Patut Pilih MLTA / MLTT?
              </h2>
              <ul className="space-y-3 text-xs sm:text-sm text-[var(--color-ink-2)] m-0 pl-0 list-none">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Anda ketua keluarga yang mahu meninggalkan rumah bebas hutang <strong>berserta tunai tambahan</strong> kepada pasangan dan anak-anak.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Anda mahukan polisi fleksibel yang boleh dipindahkan sekiranya anda membeli rumah baharu atau *refinance*.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Anda mahu sebahagian caruman terkumpul sebagai nilai tunai simpanan apabila tempoh pinjaman tamat.</span>
                </li>
              </ul>
            </div>
          </section>

          {/* FAQ Section */}
          <section id="soalan-lazim" className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 mb-16 scroll-mt-24" data-reveal>
            <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-teal-700" />
              Soalan Lazim MRTA/MRTT &amp; MLTA/MLTT (FAQ)
            </h2>
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Apakah perbezaan utama antara MRTA/MRTT dan MLTA/MLTT?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  MRTA/MRTT mempunyai perlindungan yang menurun mengikut baki hutang bank, dibayar sekali gus (atau masuk loan), dan tiada nilai tunai. MLTA/MLTT pula menawarkan perlindungan tetap penuh sepanjang tempoh, dibayar secara bulanan/tahunan, mempunyai nilai tunai simpanan, dan memberi lebihan pampasan kepada waris.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Adakah wajib mengambil MRTA atau MLTA untuk pinjaman perumahan?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Dari segi undang-undang ia tidak wajib, namun hampir semua bank di Malaysia mensyaratkan perlindungan pinjaman (sama ada MRTA/MRTT atau MLTA/MLTT) sebagai syarat untuk meluluskan atau menawarkan kadar faedah pinjaman yang lebih rendah.
                </p>
              </div>
            </div>
          </section>

          {/* Interlinked Related Calculators */}
          <div data-reveal>
            <CalculatorNavCards currentSlug="/kalkulator/mrta-mlta" />
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
