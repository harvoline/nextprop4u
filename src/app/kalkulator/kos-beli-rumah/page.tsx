import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../../components/StudioNavbar";
import { MastFooter } from "../../../components/MastFooter";
import { RevealObserver } from "../../../components/RevealObserver";
import { HomeBuyingCostCalculator } from "../../../components/calculators/HomeBuyingCostCalculator";
import { CalculatorNavCards } from "../../../components/CalculatorNavCards";
import { CalculatorSponsorSlot } from "../../../components/ads/CalculatorSponsorSlot";
import { Building2, ShieldCheck, CheckCircle2, HelpCircle, Wallet } from "lucide-react";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Kalkulator Kos Beli Rumah Malaysia 2026 (Total Entry Costs) | NextProp4U",
  description:
    "Kira anggaran jumlah modal tunai sebenar untuk membeli rumah di Malaysia: wang pendahuluan (deposit), duti setem MOT, kos guaman SPA (SRO 2023), fi peguam pinjaman, valuation fee dan disbursement.",
  alternates: {
    canonical: "https://nextprop4u.com/kalkulator/kos-beli-rumah",
  },
  keywords: [
    "kalkulator kos beli rumah",
    "anggaran kos beli rumah malaysia",
    "modal tunai beli rumah subsale",
    "closing costs beli rumah malaysia",
    "kos peguam dan duti setem",
    "berapa modal beli rumah 500k",
    "kos tersembunyi beli rumah",
  ],
  openGraph: {
    title: "Kalkulator Kos Beli Rumah Malaysia 2026 | NextProp4U",
    description:
      "Kira jumlah modal tunai di tangan (Deposit + Duti Setem + Kos Guaman + Valuation) sebelum membuat keputusan membeli hartanah.",
    url: "https://nextprop4u.com/kalkulator/kos-beli-rumah",
    type: "website",
  },
};

export default function HomeBuyingCostPage() {
  const whatsappNumber = "601158683907";
  const generalWhatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hai Pasukan NextProp4U, saya nak semak anggaran kos keseluruhan pembelian rumah dan kelayakan pinjaman bank di KL / Selangor."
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
          "name": "Kos Beli Rumah (Closing Costs)",
          "item": "https://nextprop4u.com/kalkulator/kos-beli-rumah"
        }
      ]
    },
    {
      "@type": "WebApplication",
      "name": "Kalkulator Anggaran Jumlah Kos Beli Rumah Malaysia",
      "url": "https://nextprop4u.com/kalkulator/kos-beli-rumah",
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "All",
      "browserRequirements": "Requires JavaScript. Requires HTML5.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "MYR"
      },
      "description": "Kira modal tunai bersih yang wajib anda sediakan di tangan sebelum membeli rumah—merangkumi wang pendahuluan (deposit), duti setem pindah milik (MOT), yuran guaman SPA & pinjaman (SRO 2023), penilaian bank, dan fi pendaftaran.",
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
            "name": "Berapa peratus wang tunai yang perlu disediakan untuk beli rumah subsale?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Untuk rumah subsale (secondhand), pembeli lazimnya perlu menyediakan sekitar 13% hingga 15% tunai daripada harga rumah: 10% untuk wang pendahuluan (deposit) dan 3% hingga 5% untuk kos closing (duti setem MOT, fi peguam SPA & pinjaman SRO 2023, yuran penilai bank, dan disbursement)."
            }
        },
        {
            "@type": "Question",
            "name": "Adakah pembeli rumah pertama mendapat pengecualian duti setem 100%?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Ya, di bawah inisiatif kerajaan Malaysia, pembeli rumah pertama menikmati pengecualian 100% duti setem pindah milik (MOT) dan perjanjian pinjaman bagi hartanah kediaman berharga RM500,000 ke bawah."
            }
        },
        {
            "@type": "Question",
            "name": "Apakah beza kos tunai membeli rumah subsale berbanding projek baru (undercon)?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Membeli projek baru pemaju lazimnya memerlukan modal tunai permulaan jauh lebih rendah (serendah RM1,000 - RM5,000) kerana pemaju sering menyerap kos guaman SPA & pinjaman (Free Legal Fees) serta menawarkan rebat deposit. Bagi subsale, pembeli wajib menanggung sendiri 10% deposit tunai, kos guaman, dan valuation fee."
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
            <span className="text-[var(--color-ink)] font-medium">Kos Beli Rumah (Closing Costs)</span>
          </nav>


          {/* Quick Jump In-Page Sitelinks */}
          <div className="flex flex-wrap gap-2 mb-8 text-xs" aria-label="Navigasi Halaman">
            <a href="#kalkulator" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-purple-600 text-[var(--color-ink)] transition-colors">
              Alat Kiraan ↓
            </a>
            <a href="#komponen-kos" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-purple-600 text-[var(--color-ink)] transition-colors">
              5 Komponen Kos ↓
            </a>
            <a href="#subsale-vs-projek" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-purple-600 text-[var(--color-ink)] transition-colors">
              Subsale vs Undercon ↓
            </a>
            <a href="#soalan-lazim" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-purple-600 text-[var(--color-ink)] transition-colors">
              Soalan Lazim (FAQ) ↓
            </a>
          </div>

          {/* Header */}
          <div className="max-w-3xl mb-10" data-reveal>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-purple-700 bg-purple-50 px-3 py-1 rounded-full mb-3">
              <Building2 className="w-3.5 h-3.5" />
              Panduan Bajet Modal Tunai Pembelian Hartanah Malaysia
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
              Kalkulator Anggaran Jumlah Kos Beli Rumah
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg max-w-2xl">
              Kira modal tunai bersih yang wajib anda sediakan di tangan sebelum membeli rumah—merangkumi wang pendahuluan (deposit), duti setem pindah milik (MOT), yuran guaman SPA &amp; pinjaman (SRO 2023), penilaian bank, dan fi pendaftaran.
            </p>
          </div>

          {/* Interactive Calculator */}
          <div className="mb-16" data-reveal>
            <HomeBuyingCostCalculator />
          <CalculatorSponsorSlot calculator="kos-beli-rumah" purpose="sale" />
          </div>

          {/* Educational Formula Guide */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16" data-reveal>
            <div className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70">
              <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-4 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-purple-700" />
                5 Komponen Kos Tersembunyi (Closing Costs)
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-2)] leading-relaxed mb-4">
                Selain deposit 10%, pembeli rumah subsale wajib menyediakan tambahan <strong>3% hingga 5%</strong> daripada nilai hartanah untuk melunaskan kos-kos berikut:
              </p>
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                  <strong className="text-[var(--color-ink)] block mb-1">
                    1. Duti Setem Pindah Milik (MOT / DOA)
                  </strong>
                  <span className="text-[var(--color-ink-2)] leading-relaxed block">
                    Cukai setem kerajaan mengikut skala 1% (RM100k pertama), 2% (RM100k-RM500k), dan 3% (RM500k-RM1M). <em>Pembeli rumah pertama bernilai ≤ RM500k menikmati pengecualian 100%.</em>
                  </span>
                </div>
                <div className="p-3 rounded bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                  <strong className="text-[var(--color-ink)] block mb-1">
                    2. Yuran Guaman Perjanjian Jual Beli (SPA Legal Fees)
                  </strong>
                  <span className="text-[var(--color-ink-2)] leading-relaxed block">
                    Kadar fi berkanun peguam di bawah Solicitors&apos; Remuneration Order (SRO 2023): 1.25% bagi RM500,000 pertama, ditambah 8% SST.
                  </span>
                </div>
                <div className="p-3 rounded bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                  <strong className="text-[var(--color-ink)] block mb-1">
                    3. Yuran Guaman &amp; Duti Setem Pinjaman Bank
                  </strong>
                  <span className="text-[var(--color-ink-2)] leading-relaxed block">
                    Peguam dokumentasi pinjaman bank (skala SRO 2023) serta duti setem fasiliti pinjaman sebanyak 0.5% ke atas jumlah pinjaman.
                  </span>
                </div>
                <div className="p-3 rounded bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                  <strong className="text-[var(--color-ink)] block mb-1">
                    4. Yuran Laporan Penilaian Bank (Valuation Fee)
                  </strong>
                  <span className="text-[var(--color-ink-2)] leading-relaxed block">
                    Caj jurunilai bertauliah (LPPEH) untuk mengesahkan nilai pasaran sebenar hartanah bagi meluluskan pinjaman (kira-kira 0.25% - 0.20% + SST).
                  </span>
                </div>
              </div>
            </div>

            <div className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70">
              <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-4 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-700" />
                Subsale vs Projek Baru: Mana Lebih Rendah Tunai?
              </h2>
              <ul className="space-y-3 text-xs sm:text-sm text-[var(--color-ink-2)] m-0 pl-0 list-none">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[var(--color-ink)]">Hartanah Subsale (Secondhand):</strong> Memerlukan tunai di tangan paling tinggi (~13% - 15% dari harga) kerana pembeli perlu membayar 10% deposit tunai, valuation fee, dan kos guaman sendiri.
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[var(--color-ink)]">Projek Baru Pemaju (Undercon):</strong> Sering menawarkan pakej &quot;Free SPA &amp; Free Loan Legal Fees&quot; serta skim rebat/zero downpayment. Tunai masuk rumah boleh serendah RM1,000 - RM5,000 sahaja.
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[var(--color-ink)]">Skim Rumah Pertamaku / LPPSA:</strong> Pembeli rumah pertama atau penjawat awam boleh memohon pinjaman sehingga 100%, menghapuskan keperluan membayar deposit tunai 10%.
                  </div>
                </li>
              </ul>
            </div>
          </div>


          {/* FAQ Accordion Section for Rich Snippets */}
          <section id="soalan-lazim" className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 mb-16 scroll-mt-24" data-reveal>
            <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-purple-700" />
              Soalan Lazim Mengenai Kos Beli Rumah (FAQ)
            </h2>
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Berapa peratus wang tunai yang perlu disediakan untuk beli rumah subsale?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Untuk rumah subsale (secondhand), pembeli lazimnya perlu menyediakan sekitar <strong>13% hingga 15% tunai</strong> daripada harga rumah: 10% untuk wang pendahuluan (deposit) dan 3% hingga 5% untuk kos closing (duti setem MOT, fi peguam SPA &amp; pinjaman SRO 2023, yuran penilai bank, dan disbursement).
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Adakah pembeli rumah pertama mendapat pengecualian duti setem 100%?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Ya, di bawah inisiatif kerajaan Malaysia, pembeli rumah pertama menikmati <strong>pengecualian 100% duti setem</strong> pindah milik (MOT) dan perjanjian pinjaman bagi hartanah kediaman berharga RM500,000 ke bawah.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Apakah beza kos tunai membeli rumah subsale berbanding projek baru (undercon)?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Membeli projek baru pemaju lazimnya memerlukan modal tunai permulaan jauh lebih rendah (serendah RM1,000 - RM5,000) kerana pemaju sering menyerap kos guaman SPA &amp; pinjaman (Free Legal Fees) serta menawarkan rebat deposit. Bagi subsale, pembeli wajib menanggung sendiri 10% deposit tunai, kos guaman, dan valuation fee.
                </p>
              </div>
            </div>
          </section>

          {/* Interlinked Related Calculators */}
          <div data-reveal>
            <CalculatorNavCards currentSlug="/kalkulator/kos-beli-rumah" />
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
