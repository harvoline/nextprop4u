import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { AdPackageCheckoutClient } from "../../components/payments/AdPackageCheckoutClient";
import { AD_SLOT_CATALOG, type AdSlotKey } from "../../lib/ads/engine";
import { buildDirectWhatsAppUrl } from "../../lib/config";
import {
  Building2,
  ShieldCheck,
  MessageCircle,
  TrendingUp,
  Megaphone,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Pakej Pengiklanan Hartanah & Projek Baharu | NextProp4U",
  description:
    "Senaraikan hartanah anda secara percuma atau pilih pas prabayar Spotlight, Ejen Pro dan Pakej Pemaju di portal hartanah NextProp4U dengan sambungan terus ke kalkulator DSR.",
  alternates: {
    canonical: "https://nextprop4u.com/iklan",
  },
  openGraph: {
    title: "Pakej Pengiklanan Hartanah & Projek Baharu | NextProp4U",
    description:
      "Pas prabayar penuh FPX/DuitNow QR untuk pemilik rumah, REN berdaftar dan pemaju projek baharu di KL & Selangor.",
    url: "https://nextprop4u.com/iklan",
    type: "website",
    locale: "ms_MY",
    siteName: "NextProp4U",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Pakej Pengiklanan NextProp4U" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pakej Pengiklanan Hartanah | NextProp4U",
    description: "Senaraikan percuma atau aktifkan Pas Spotlight RM29 / Ejen Pro RM99 via FPX.",
    images: ["/images/og-image.jpg"],
  },
};

export default function AdvertisingPackagesPage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya berminat dengan pakej pengiklanan / Spotlight / projek pemaju di portal NextProp4U."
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
            <span className="text-[var(--color-ink)] font-medium">Pakej Pengiklanan</span>
          </nav>

          {/* Header */}
          <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <TrendingUp className="w-3.5 h-3.5" />
              Jangkau Pembeli Yang Sudah Menyemak Kelayakan DSR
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
              Iklankan Hartanah &amp; Projek Anda di NextProp4U
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-ink-2)] max-w-2xl mx-auto m-0">
              Berbeza daripada portal iklan umum, pelawat NextProp4U hadir untuk mengira kelayakan pinjaman bank (DSR), kos tunai MOT dan deposit sewa — prospek berniat tinggi yang bersedia bertindak.
            </p>
          </div>

          {/* Interactive 3-Tier Prepaid Pricing + Billplz FPX Checkout */}
          <Suspense
            fallback={
              <div className="mb-14 p-10 text-center text-xs text-[var(--color-muted)]">
                Memuatkan pakej pengiklanan...
              </div>
            }
          >
            <AdPackageCheckoutClient />
          </Suspense>

          {/* Dedicated Platform Display Ads Section (#ruang-tajaan) */}
          <section id="ruang-tajaan" className="mb-14 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 bg-amber-100/80 border border-amber-300/70 px-3 py-1 rounded-full mb-2">
                  <Megaphone className="w-3.5 h-3.5" />
                  Bahagian Berasingan · Ruang Iklan Berbayar Platform
                </div>
                <h2 className="font-display text-2xl sm:text-3xl text-[var(--color-ink)] m-0 font-normal max-w-none">
                  4 Zon Paparan Iklan Berbayar Untuk Pemaju, Bank &amp; Rakan Ekosistem
                </h2>
                <p className="text-sm text-[var(--color-ink-2)] mt-1.5 m-0">
                  Berasingan sepenuhnya daripada penyenaraian unit organik — setiap iklan ditanda jelas &ldquo;Ruangan Tajaan&rdquo; dan dipadankan mengikut lokasi koridor, tujuan beli/sewa serta kalkulator yang sedang dibuka pelawat.
                </p>
              </div>
              <Link
                href="/akaun?tab=ads"
                className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Cipta &amp; Urus Kempen di /akaun</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(Object.keys(AD_SLOT_CATALOG) as AdSlotKey[]).map((key) => {
                const spec = AD_SLOT_CATALOG[key];
                return (
                  <div
                    key={key}
                    className="sheet p-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <span className="inline-block px-2 py-0.5 rounded bg-[var(--color-paper-2)] text-[10px] font-mono text-[var(--color-muted)]">
                        slot: {key} · {spec.recommendedSize}
                      </span>
                      <h3 className="font-display text-lg text-[var(--color-ink)] m-0 font-normal max-w-none">
                        {spec.label}
                      </h3>
                      <p className="text-xs text-[var(--color-ink-2)] m-0 leading-relaxed">
                        {spec.shortDesc}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[var(--color-rule)]/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="space-x-3 tabular-nums">
                        <strong className="text-[var(--color-ink)]">RM {spec.price14dMyr}</strong>
                        <span className="text-[var(--color-muted)]">(14 Hari)</span>
                        <span className="text-[var(--color-rule)]">·</span>
                        <strong className="text-teal-800">RM {spec.price30dMyr}</strong>
                        <span className="text-[var(--color-muted)]">(30 Hari · Bayaran Penuh)</span>
                      </div>
                      <Link
                        href={`/akaun?tab=ads&slot=${key}`}
                        className="font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
                      >
                        Tempah Slot
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-xs text-[var(--color-ink-2)] flex items-start gap-3">
              <SlidersHorizontal className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="text-[var(--color-ink)] block">
                  Bagaimana Sistem Memilih Iklan Yang Dipaparkan Kepada Pelawat?
                </strong>
                <p className="m-0 leading-relaxed">
                  1) <strong>Padanan Konteks Diutamakan:</strong> Iklan yang menyasarkan koridor atau kalkulator tepat (cth. Setapak atau Kalkulator DSR) sentiasa mendahului iklan umum seluruh negara.{" "}
                  2) <strong>Eksklusif Takeover (100% SOV):</strong> Pengiklan yang memilih pas Takeover memegang 100% paparan slot sepanjang tempoh kempen.{" "}
                  3) <strong>Penggiliran Adil (Impressions-Balanced):</strong> Apabila beberapa pengiklan berkongsi slot yang sama, sistem mengimbangi paparan mengikut nisbah <em>paparan ÷ berat pakej</em> dan merekodkan statistik <strong>Paparan, Klik &amp; CTR%</strong> secara masa nyata di <Link href="/akaun" className="underline font-semibold text-[var(--color-ink)]">/akaun</Link>.
                </p>
              </div>
            </div>
          </section>

          {/* B2B Developer & Financial Partner Showcase Banner */}
          <div className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-800">
                <Building2 className="w-4 h-4" />
                Pakej Korporat Pemaju (Undercon) &amp; Rakan Perbankan
              </div>
              <h3 className="font-display text-2xl text-[var(--color-ink)] m-0 font-normal max-w-none">
                Lancarkan Projek Perumahan Baharu di KL &amp; Selangor?
              </h3>
              <p className="text-sm text-[var(--color-ink-2)] m-0 leading-relaxed">
                Dapatkan halaman pelancaran khusus, integrasi simulasi <em>Zero Downpayment / Free MOT</em> terus dalam kalkulator kami, serta kempen iklan terukur (Google Search + Meta Home Catalog + TikTok).
              </p>
              <div className="text-xs text-[var(--color-muted)] inline-flex items-center gap-1.5 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Bayaran penuh prabayar melalui FPX / DuitNow QR · Pematuhan LPPEH Akta 242 &amp; PDPA 2024
              </div>
            </div>
            <a
              href={buildDirectWhatsAppUrl(
                "Hai Pasukan NextProp4U, kami daripada pihak Pemaju / Agensi dan berminat membincangkan Pakej Projek Baharu di NextProp4U."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Minta Kertas Cadangan Pemaju
            </a>
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
