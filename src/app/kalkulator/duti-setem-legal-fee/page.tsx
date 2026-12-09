import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../../components/StudioNavbar";
import { MastFooter } from "../../../components/MastFooter";
import { RevealObserver } from "../../../components/RevealObserver";
import { StampDutyLegalCalculator } from "../../../components/calculators/StampDutyLegalCalculator";
import { CalculatorNavCards } from "../../../components/CalculatorNavCards";
import { CalculatorSponsorSlot } from "../../../components/ads/CalculatorSponsorSlot";
import { ShieldCheck, FileCheck, CheckCircle2 } from "lucide-react";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Kalkulator Duti Setem (MOT) & Kos Guaman SPA 2026 | NextProp4U",
  description:
    "Kira kos guaman beli rumah, duti setem MOT pindah milik (LHDN), kos peguam SPA mengikut SRO 2023, duti setem loan, serta pengecualian pembeli rumah pertama di Malaysia.",
  alternates: {
    canonical: "https://nextprop4u.com/kalkulator/duti-setem-legal-fee",
  },
  keywords: [
    "kalkulator duti setem",
    "kalkulator mot",
    "kos guaman beli rumah",
    "kalkulator legal fee malaysia",
    "duti setem rumah pertama",
    "spa legal fees sro 2023",
    "duti setem pinjaman perumahan",
  ],
  openGraph: {
    title: "Kalkulator Duti Setem (MOT) & Kos Guaman SPA 2026 | NextProp4U",
    description:
      "Kira anggaran duti setem pemilikan rumah dan fi peguam SPA secara tepat mengikut skala rasmi SRO 2023.",
    url: "https://nextprop4u.com/kalkulator/duti-setem-legal-fee",
    type: "website",
  },
};

export default function StampDutyLegalPage() {
  const whatsappNumber = "601158683907";
  const generalWhatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hai Pasukan NextProp4U, saya ingin bertanyakan tentang anggaran kos guaman dan duti setem pembelian hartanah di KL / Selangor."
  )}`;

  return (
    <div id="top">
      <RevealObserver />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Laman Utama",
          "item": "https://nextprop4u.com"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Kalkulator",
          "item": "https://nextprop4u.com/kalkulator"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Duti Setem & Kos Guaman SPA",
          "item": "https://nextprop4u.com/kalkulator/duti-setem-legal-fee"
        }
      ]
    },
    {
      "@type": "WebApplication",
      "name": "Kalkulator Duti Setem (MOT) & Kos Guaman SPA SRO 2023",
      "url": "https://nextprop4u.com/kalkulator/duti-setem-legal-fee",
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "All",
      "browserRequirements": "Requires JavaScript. Requires HTML5.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "MYR"
      },
      "description": "Kira anggaran duti setem pindah milik (MOT), kos peguam SPA & pinjaman (SRO 2023), serta semak syarat pengecualian rumah pertama.",
      "author": {
        "@type": "Person",
        "name": "NextProp4U",
        "url": "https://nextprop4u.com"
      }
    }
  ,
    {
    "@type": "FAQPage",
    "mainEntity": [
        {
            "@type": "Question",
            "name": "Bagaimanakah jadual kadar bertingkat duti setem MOT dikira?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Duti setem MOT dikira bertingkat: 1% bagi RM100,000 pertama, 2% bagi RM100,001 hingga RM500,000, 3% bagi RM500,001 hingga RM1,000,000, dan 4% bagi jumlah yang melebihi RM1,000,000."
            }
        },
        {
            "@type": "Question",
            "name": "Berapakah fi guaman SPA di bawah skala Solicitors' Remuneration Order (SRO 2023)?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Mengikut SRO 2023, kadar peguam untuk RM500,000 pertama adalah 1.25% (minima RM500), RM500,000 berikutnya (sehingga RM1 juta) adalah 1.00%, dan RM2 juta berikutnya adalah 0.75%, tertakluk kepada cukai perkhidmatan SST 8%."
            }
        },
        {
            "@type": "Question",
            "name": "Adakah pembeli rumah pertama dikecualikan daripada duti setem MOT dan pinjaman?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Ya, pembeli rumah pertama warga Malaysia menikmati pengecualian penuh 100% duti setem MOT dan perjanjian pinjaman bagi pembelian rumah kediaman bernilai RM500,000 ke bawah."
            }
        }
    ]
}
  ]
}),
        }}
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
            <span className="text-[var(--color-ink)] font-medium">Duti Setem &amp; Kos Guaman</span>
          </nav>


          {/* Quick Jump In-Page Sitelinks */}
          <div className="flex flex-wrap gap-2 mb-8 text-xs" aria-label="Navigasi Halaman">
            <a href="#kalkulator" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-blue-600 text-[var(--color-ink)] transition-colors">
              Alat Kiraan MOT &amp; SPA ↓
            </a>
            <a href="#skala-mot" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-blue-600 text-[var(--color-ink)] transition-colors">
              Skala Bertingkat MOT ↓
            </a>
            <a href="#skala-sro" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-blue-600 text-[var(--color-ink)] transition-colors">
              Skala Guaman SRO 2023 ↓
            </a>
            <a href="#soalan-lazim" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-blue-600 text-[var(--color-ink)] transition-colors">
              Soalan Lazim (FAQ) ↓
            </a>
          </div>

          {/* Header */}
          <div className="max-w-3xl mb-10" data-reveal>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-blue-700 bg-blue-50 px-3 py-1 rounded-full mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              Skala Rasmi Solicitors&apos; Remuneration Order (SRO 2023) &amp; Akta Setem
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
              Kalkulator Duti Setem (MOT) &amp; Kos Guaman SPA
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg max-w-2xl">
              Kira anggaran duti setem pemilikan (Memorandum of Transfer), kos guaman perjanjian jual beli (SPA), duti setem pinjaman perumahan, dan semak kelayakan pengecualian rumah pertama.
            </p>
          </div>

          {/* Interactive Calculator */}
          <div className="mb-16" data-reveal>
            <StampDutyLegalCalculator />
          <CalculatorSponsorSlot calculator="duti-setem-legal-fee" purpose="sale" />
          </div>

          {/* Legal Guide & Schedules */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16" data-reveal>
            <div className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70">
              <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-4">
                Jadual Kadar Bertingkat Duti Setem MOT (LHDN)
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-2)] leading-relaxed mb-4">
                Duti setem bagi Surat Cara Pindah Milik (MOT / Deed of Assignment) dikira secara bertingkat mengikut harga belian hartanah dalam SPA:
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                      <th className="py-2 font-medium">Peringkat Nilai Hartanah</th>
                      <th className="py-2 font-medium text-right">Kadar Duti</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-rule)]/50 text-[var(--color-ink-2)]">
                    <tr>
                      <td className="py-2">RM100,000 Pertama</td>
                      <td className="py-2 text-right font-medium">1.0% (Maks RM1,000)</td>
                    </tr>
                    <tr>
                      <td className="py-2">RM100,001 hingga RM500,000</td>
                      <td className="py-2 text-right font-medium">2.0% (Maks RM8,000)</td>
                    </tr>
                    <tr>
                      <td className="py-2">RM500,001 hingga RM1,000,000</td>
                      <td className="py-2 text-right font-medium">3.0% (Maks RM15,000)</td>
                    </tr>
                    <tr>
                      <td className="py-2">Melebihi RM1,000,000</td>
                      <td className="py-2 text-right font-medium">4.0%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-[var(--color-muted)] mt-3 leading-relaxed m-0">
                * Pembeli rumah pertama berhak menikmati pengecualian 100% duti setem untuk hartanah berharga RM500,000 ke bawah.
              </p>
            </div>

            <div className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70">
              <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-4">
                Skala Fi Peguam Hartanah (SRO 2023)
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-2)] leading-relaxed mb-4">
                Fi guaman bagi penyediaan Perjanjian Jual Beli (SPA) dan Perjanjian Pinjaman dikawal selia di bawah <em>Solicitors&apos; Remuneration Order (SRO 2023)</em>:
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                      <th className="py-2 font-medium">Peringkat Nilai SPA / Pinjaman</th>
                      <th className="py-2 font-medium text-right">Skala Fi Rasmi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-rule)]/50 text-[var(--color-ink-2)]">
                    <tr>
                      <td className="py-2">RM500,000 Pertama</td>
                      <td className="py-2 text-right font-medium">1.25% (Min RM500)</td>
                    </tr>
                    <tr>
                      <td className="py-2">RM500,001 hingga RM1,000,000</td>
                      <td className="py-2 text-right font-medium">1.00%</td>
                    </tr>
                    <tr>
                      <td className="py-2">RM1,000,001 hingga RM3,000,000</td>
                      <td className="py-2 text-right font-medium">0.75%</td>
                    </tr>
                    <tr>
                      <td className="py-2">RM3,000,001 hingga RM5,000,000</td>
                      <td className="py-2 text-right font-medium">0.60%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-[var(--color-muted)] mt-3 leading-relaxed m-0">
                * Tertakluk kepada Cukai Perkhidmatan (SST 8%) ke atas fi guaman dan kos disbursement pejabat tanah.
              </p>
            </div>
          </div>


          {/* FAQ Accordion Section for Rich Snippets */}
          <section id="soalan-lazim" className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 mb-16 scroll-mt-24" data-reveal>
            <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-blue-700" />
              Soalan Lazim Duti Setem MOT &amp; Fi Guaman SPA (FAQ)
            </h2>
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Bagaimanakah jadual kadar bertingkat duti setem MOT dikira?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Duti setem MOT dikira bertingkat: <strong>1%</strong> bagi RM100,000 pertama, <strong>2%</strong> bagi RM100,001 hingga RM500,000, <strong>3%</strong> bagi RM500,001 hingga RM1,000,000, dan <strong>4%</strong> bagi jumlah yang melebihi RM1,000,000.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Berapakah fi guaman SPA di bawah skala Solicitors&apos; Remuneration Order (SRO 2023)?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Mengikut SRO 2023, kadar peguam untuk RM500,000 pertama adalah <strong>1.25%</strong> (minima RM500), RM500,000 berikutnya (sehingga RM1 juta) adalah <strong>1.00%</strong>, dan RM2 juta berikutnya adalah <strong>0.75%</strong>, tertakluk kepada cukai perkhidmatan SST 8%.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Adakah pembeli rumah pertama dikecualikan daripada duti setem MOT dan pinjaman?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Ya, pembeli rumah pertama warga Malaysia menikmati <strong>pengecualian penuh 100%</strong> duti setem MOT dan perjanjian pinjaman bagi pembelian rumah kediaman bernilai RM500,000 ke bawah.
                </p>
              </div>
            </div>
          </section>

          {/* Interlinked Related Calculators */}
          <div data-reveal>
            <CalculatorNavCards currentSlug="/kalkulator/duti-setem-legal-fee" />
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
