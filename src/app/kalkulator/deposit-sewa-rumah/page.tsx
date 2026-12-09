import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../../components/StudioNavbar";
import { MastFooter } from "../../../components/MastFooter";
import { RevealObserver } from "../../../components/RevealObserver";
import { RentalDepositCalculator } from "../../../components/calculators/RentalDepositCalculator";
import { CalculatorNavCards } from "../../../components/CalculatorNavCards";
import { CalculatorSponsorSlot } from "../../../components/ads/CalculatorSponsorSlot";
import { KeyRound, ShieldCheck, CheckCircle2, HelpCircle } from "lucide-react";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Kalkulator Deposit Sewa Rumah Malaysia 2026 | NextProp4U",
  description:
    "Kira anggaran jumlah deposit sewa rumah (Formula 2+1+0.5, deposit utiliti, kad akses, duti setem LHDN) dan pecahan kos boleh dituntut semula secara percuma.",
  alternates: {
    canonical: "https://nextprop4u.com/kalkulator/deposit-sewa-rumah",
  },
  keywords: [
    "kalkulator deposit sewa rumah",
    "deposit sewa rumah malaysia",
    "formula 2 1 0.5 sewa rumah",
    "kos masuk rumah sewa",
    "deposit api air rumah sewa",
    "kira deposit sewa kondo setapak",
    "move in cost rental calculator malaysia",
  ],
  openGraph: {
    title: "Kalkulator Deposit Sewa Rumah Malaysia 2026 | NextProp4U",
    description:
      "Kira jumlah modal tunai masuk rumah sewa mengikut kadar sewa bulanan dan formula deposit 2+1+0.5 standard Malaysia.",
    url: "https://nextprop4u.com/kalkulator/deposit-sewa-rumah",
    type: "website",
  },
};

export default function RentalDepositPage() {
  const whatsappNumber = "601158683907";
  const generalWhatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hai Pasukan NextProp4U, saya nak semak anggaran deposit dan unit sewa rumah di kawasan Setapak / KL / Selangor."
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
          "name": "Deposit Sewa Rumah",
          "item": "https://nextprop4u.com/kalkulator/deposit-sewa-rumah"
        }
      ]
    },
    {
      "@type": "WebApplication",
      "name": "Kalkulator Deposit Sewa Rumah Malaysia (Formula 2+1+0.5)",
      "url": "https://nextprop4u.com/kalkulator/deposit-sewa-rumah",
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "All",
      "browserRequirements": "Requires JavaScript. Requires HTML5.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "MYR"
      },
      "description": "Kira anggaran jumlah deposit sewa rumah (Formula 2+1+0.5, deposit utiliti, kad akses, duti setem LHDN) dan pecahan kos boleh dituntut semula secara percuma.",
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
            "name": "Apakah maksud formula deposit sewa rumah 2+1+0.5 di Malaysia?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Formula 2+1+0.5 bermaksud 2 bulan cagaran keselamatan (security deposit), 1 bulan sewa pendahuluan bulan pertama (advance rental), dan 0.5 bulan deposit utiliti api/air."
            }
        },
        {
            "@type": "Question",
            "name": "Bolehkah deposit sekuriti dan deposit utiliti dituntut semula sepenuhnya?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Ya, deposit keselamatan (2 bulan) dan deposit utiliti (0.5 bulan) serta deposit kad akses adalah refundable sepenuhnya apabila tempoh sewa tamat, tertakluk kepada tiada kerosakan harta benda dan semua bil tertunggak telah dijelaskan."
            }
        },
        {
            "@type": "Question",
            "name": "Berapakah bayaran duti setem LHDN untuk perjanjian sewa rumah?",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "Duti setem dikira berdasarkan formula rasmi LHDN: (Jumlah sewa setahun tolak RM2,400) dibahagi RM250 dan didarab dengan kadar RM1 (1 tahun), RM2 (2 tahun), atau RM4 (melebihi 3 tahun), ditambah RM10 untuk setiap salinan pendua."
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
            <span className="text-[var(--color-ink)] font-medium">Deposit Sewa Rumah</span>
          </nav>


          {/* Quick Jump In-Page Sitelinks */}
          <div className="flex flex-wrap gap-2 mb-8 text-xs" aria-label="Navigasi Halaman">
            <a href="#kalkulator" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-purple-600 text-[var(--color-ink)] transition-colors">
              Alat Kiraan ↓
            </a>
            <a href="#formula-deposit" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-purple-600 text-[var(--color-ink)] transition-colors">
              Formula 2+1+0.5 ↓
            </a>
            <a href="#tips-refund" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-purple-600 text-[var(--color-ink)] transition-colors">
              Tips Tuntut Deposit ↓
            </a>
            <a href="#soalan-lazim" className="px-3 py-1.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] hover:border-purple-600 text-[var(--color-ink)] transition-colors">
              Soalan Lazim (FAQ) ↓
            </a>
          </div>

          {/* Header */}
          <div className="max-w-3xl mb-10" data-reveal>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-purple-700 bg-purple-50 px-3 py-1 rounded-full mb-3">
              <KeyRound className="w-3.5 h-3.5" />
              Formula Standard Pasaran Sewaan Kediaman Malaysia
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
              Kalkulator Deposit Sewa Rumah
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg max-w-2xl">
              Kira jumlah modal tunai permulaan (Move-in Cost) yang wajib disediakan sebelum berpindah masuk—termasuk deposit sekuriti, deposit utiliti api/air, sewa pendahuluan, kad akses, dan bayaran duti setem perjanjian sewa LHDN.
            </p>
          </div>

          {/* Interactive Calculator */}
          <div className="mb-16" data-reveal>
            <RentalDepositCalculator />
          <CalculatorSponsorSlot calculator="deposit-sewa-rumah" purpose="rent" />
          </div>

          {/* Educational Formula Guide */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16" data-reveal>
            <div className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70">
              <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-4 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-purple-700" />
                Maksud Formula Deposit 2 + 1 + 0.5 di Malaysia
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-ink-2)] leading-relaxed mb-4">
                Di pasaran hartanah Malaysia (khususnya Lembah Klang), formula <strong>2 + 1 + 0.5</strong> adalah piawaian standard yang digunapakai oleh kebanyakan pemilik rumah:
              </p>
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                  <strong className="text-[var(--color-ink)] block mb-1">
                    2 Bulan: Security Deposit (Wang Jaminan Sekuriti)
                  </strong>
                  <span className="text-[var(--color-ink-2)] leading-relaxed block">
                    Sebagai cagaran sekiranya berlaku kerosakan pada perabot, struktur rumah, atau tunggakan sewa bila tamat kontrak. <strong>Boleh dituntut semula (Refundable)</strong> sepenuhnya jika rumah diserahkan dalam keadaan baik.
                  </span>
                </div>
                <div className="p-3 rounded bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                  <strong className="text-[var(--color-ink)] block mb-1">
                    1 Bulan: Advance Rental (Sewa Pendahuluan Bulan Pertama)
                  </strong>
                  <span className="text-[var(--color-ink-2)] leading-relaxed block">
                    Bayaran sewa bulan pertama yang membolehkan anda mendiami rumah tersebut sebaik kunci diserahkan. <strong>Bukan deposit</strong>, jadi ia tidak dipulangkan kerana dikira sebagai bayaran sewa bulan berkenaan.
                  </span>
                </div>
                <div className="p-3 rounded bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                  <strong className="text-[var(--color-ink)] block mb-1">
                    0.5 Bulan: Utility Deposit (Cagaran Bil Elektrik &amp; Air)
                  </strong>
                  <span className="text-[var(--color-ink-2)] leading-relaxed block">
                    Cagaran untuk menjelaskan bil TNB, Air Selangor, Indah Water, atau bil utiliti lain yang belum sempat dibilkan semasa penyewa keluar. <strong>Boleh dituntut semula</strong> selepas semua bil disahkan selesai dibayar.
                  </span>
                </div>
              </div>
            </div>

            <div className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70">
              <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                Tips Pastikan Deposit Sewa Dapat Dipulangkan 100%
              </h2>
              <ul className="space-y-3 text-xs sm:text-sm text-[var(--color-ink-2)] m-0 pl-0 list-none">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[var(--color-ink)]">Ambil Gambar &amp; Video Semasa Masuk:</strong> Rakam keadaan setiap bilik, tombol pintu, suis lampu, jubin, dan perabot pada hari pertama menerima kunci untuk mengelakkan tuduhan kerosakan sedia ada.
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[var(--color-ink)]">Beri Notis Tamat Sewa Mengikut Kontrak:</strong> Kebanyakan perjanjian memerlukan notis bertulis 1 atau 2 bulan sebelum berpindah keluar. Gagal mematuhi syarat notis boleh menyebabkan deposit sekuriti hangus.
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[var(--color-ink)]">Pastikan Perjanjian Dimatikan Setem LHDN:</strong> Perjanjian sewa yang sah distemkan melindungi hak kedua-dua belah pihak di bawah undang-undang Malaysia sekiranya timbul pertikaian pemulangan deposit.
                  </div>
                </li>
              </ul>
            </div>
          </div>


          {/* FAQ Accordion Section for Rich Snippets */}
          <section id="soalan-lazim" className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 mb-16 scroll-mt-24" data-reveal>
            <h2 className="font-display text-xl font-medium text-[var(--color-ink)] mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-purple-700" />
              Soalan Lazim Mengenai Deposit Sewa Rumah (FAQ)
            </h2>
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Apakah maksud formula deposit sewa rumah 2+1+0.5 di Malaysia?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Formula 2+1+0.5 bermaksud <strong>2 bulan cagaran keselamatan</strong> (security deposit), <strong>1 bulan sewa pendahuluan</strong> bulan pertama (advance rental), dan <strong>0.5 bulan deposit utiliti</strong> api/air.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Bolehkah deposit sekuriti dan deposit utiliti dituntut semula sepenuhnya?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Ya, deposit keselamatan (2 bulan) dan deposit utiliti (0.5 bulan) serta deposit kad akses adalah <strong>refundable sepenuhnya</strong> apabila tempoh sewa tamat, tertakluk kepada tiada kerosakan harta benda dan semua bil tertunggak telah dijelaskan.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70">
                <strong className="text-[var(--color-ink)] text-sm block mb-1">
                  Berapakah bayaran duti setem LHDN untuk perjanjian sewa rumah?
                </strong>
                <p className="text-[var(--color-ink-2)] m-0 leading-relaxed">
                  Duti setem dikira berdasarkan formula rasmi LHDN: (Jumlah sewa setahun tolak RM2,400) dibahagi RM250 dan didarab dengan kadar RM1 (1 tahun), RM2 (2 tahun), atau RM4 (melebihi 3 tahun), ditambah RM10 untuk setiap salinan pendua.
                </p>
              </div>
            </div>
          </section>

          {/* Interlinked Related Calculators */}
          <div data-reveal>
            <CalculatorNavCards currentSlug="/kalkulator/deposit-sewa-rumah" />
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
