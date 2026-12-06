import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { buildDirectWhatsAppUrl } from "../../lib/config";
import {
  CheckCircle2,
  Sparkles,
  Building2,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Pakej Pengiklanan Hartanah & Projek Baharu | NextProp4U",
  description:
    "Senaraikan hartanah anda secara percuma atau pilih pas prabayar Spotlight, Ejen Pro dan Pakej Pemaju di portal hartanah NextProp4U dengan sambungan terus ke kalkulator DSR.",
  alternates: {
    canonical: "https://nextprop4u.com/iklan",
  },
};

export default function AdvertisingPackagesPage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Afif, saya berminat dengan pakej pengiklanan / Spotlight / projek pemaju di portal NextProp4U."
  );

  const packages = [
    {
      name: "Penyenaraian Asas",
      price: "RM 0",
      period: "Percuma · 30 Hari Aktif",
      badge: "Permulaan",
      highlighted: false,
      features: [
        "Terbuka kepada Pemilik Rumah & REN Berdaftar",
        "Semakan pematuhan LPPEH Akta 242 sebelum siaran",
        "Padanan automatik pada halaman kalkulator bajet",
        "Pautan WhatsApp terus dengan kod rujukan lead",
      ],
      ctaLabel: "Senaraikan Percuma Sekarang",
      ctaHref: "/publish",
      external: false,
    },
    {
      name: "Pas Spotlight (Featured)",
      price: "RM 29",
      period: "Bayaran Penuh · 14 Hari",
      badge: "Paling Laris",
      highlighted: true,
      features: [
        "Disematkan di puncak Halaman Utama & /hartanah",
        "Lencana Pilihan Utama pada kad hartanah",
        "Kemasukan automatik dalam Feed Google Ads & Meta Catalog",
        "Laporan ringkas jumlah paparan & klik WhatsApp",
      ],
      ctaLabel: "Aktifkan Spotlight via WhatsApp / FPX",
      ctaHref: buildDirectWhatsAppUrl(
        "Hai Afif, saya ingin aktifkan Pas Spotlight (RM29 / 14 hari) untuk unit hartanah saya di NextProp4U."
      ),
      external: true,
    },
    {
      name: "Pas Prabayar Ejen Pro",
      price: "RM 99",
      period: "Bayaran Penuh · 30 Hari",
      badge: "Untuk REN Aktif",
      highlighted: false,
      features: [
        "Sehingga 15 slot penyenaraian aktif serentak",
        "Lencana Verified REN + nama firma agensi LPPEH",
        "2 kredit Spotlight percuma sepanjang tempoh pas",
        "Keutamaan semakan moderasi bawah 6 jam",
      ],
      ctaLabel: "Daftar Ejen Pro via WhatsApp",
      ctaHref: buildDirectWhatsAppUrl(
        "Hai Afif, saya REN berdaftar dan berminat dengan Pas Prabayar Ejen Pro (RM99 / 30 hari) di NextProp4U."
      ),
      external: true,
    },
  ];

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

          {/* 3-Column Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
            {packages.map((pkg) => (
              <div
                key={pkg.name}
                className={`rounded-xl p-6 sm:p-7 flex flex-col justify-between border ${
                  pkg.highlighted
                    ? "text-white border-slate-900 shadow-2xl"
                    : "sheet bg-[var(--color-paper-hi)] border-[var(--color-rule)]"
                }`}
                style={
                  pkg.highlighted
                    ? { background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }
                    : undefined
                }
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                        pkg.highlighted
                          ? "bg-teal-500/20 text-teal-200 border border-teal-400/30"
                          : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)]"
                      }`}
                    >
                      {pkg.badge}
                    </span>
                    {pkg.highlighted && <Sparkles className="w-4 h-4 text-amber-300" />}
                  </div>

                  <div>
                    <h2
                      className={`font-display text-xl m-0 font-normal ${
                        pkg.highlighted ? "text-white" : "text-[var(--color-ink)]"
                      }`}
                    >
                      {pkg.name}
                    </h2>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span
                        className={`font-display text-4xl font-medium tabular-nums ${
                          pkg.highlighted ? "text-white" : "text-[var(--color-ink)]"
                        }`}
                      >
                        {pkg.price}
                      </span>
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        pkg.highlighted ? "text-slate-300" : "text-[var(--color-muted)]"
                      }`}
                    >
                      {pkg.period}
                    </div>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-current/15 text-xs m-0 pl-0 list-none">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            pkg.highlighted ? "text-teal-400" : "text-emerald-600"
                          }`}
                        />
                        <span className={pkg.highlighted ? "text-slate-200" : "text-[var(--color-ink-2)]"}>
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 mt-6 border-t border-current/15">
                  {pkg.external ? (
                    <a
                      href={pkg.ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-3 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                        pkg.highlighted
                          ? "bg-teal-600 hover:bg-teal-500 text-white"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      {pkg.ctaLabel}
                    </a>
                  ) : (
                    <Link
                      href={pkg.ctaHref}
                      className="w-full py-3 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      {pkg.ctaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* B2B Developer & Financial Partner Showcase Banner */}
          <div className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-800">
                <Building2 className="w-4 h-4" />
                Pakej Korporat Pemaju (Undercon) &amp; Rakan Perbankan
              </div>
              <h3 className="font-display text-2xl text-[var(--color-ink)] m-0 font-normal">
                Lancarkan Projek Perumahan Baharu di KL &amp; Selangor?
              </h3>
              <p className="text-sm text-[var(--color-ink-2)] m-0 leading-relaxed">
                Dapatkan halaman pelancaran khusus, integrasi simulasi <em>Zero Downpayment / Free MOT</em> terus dalam kalkulator kami, serta kempen iklan terukur (Google Search + Meta Home Catalog + TikTok).
              </p>
              <div className="text-xs text-[var(--color-muted)] inline-flex items-center gap-1.5 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Bayaran penuh melalui FPX / DuitNow QR · Pematuhan LPPEH Akta 242 &amp; PDPA 2024
              </div>
            </div>
            <a
              href={buildDirectWhatsAppUrl(
                "Hai Afif, kami daripada pihak Pemaju / Agensi dan berminat membincangkan Pakej Projek Baharu di NextProp4U."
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
