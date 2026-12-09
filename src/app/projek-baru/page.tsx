import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { DEVELOPER_PROJECTS } from "../../lib/projects/catalog";
import { estimateMonthlyMortgage } from "../../lib/listings/types";
import { buildDirectWhatsAppUrl } from "../../lib/config";
import {
  Sparkles,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Building2,
  MessageCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Projek Perumahan Baharu (Undercon) KL & Selangor 2026 | NextProp4U",
  description:
    "Senarai projek perumahan baharu (undercon) terpilih di Setapak, Wangsa Maju, Gombak & Lembah Klang lengkap dengan pakej Free SPA Legal, rebat deposit dan semakan ansuran DSR.",
  alternates: {
    canonical: "https://nextprop4u.com/projek-baru",
  },
  openGraph: {
    title: "Projek Perumahan Baharu (Undercon) KL & Selangor 2026 | NextProp4U",
    description:
      "Terokai projek baharu terpilih dengan pakej Free SPA Legal, rebat deposit dan anggaran ansuran bulanan DSR.",
    url: "https://nextprop4u.com/projek-baru",
    type: "website",
    locale: "ms_MY",
    siteName: "NextProp4U",
    images: [{ url: "/images/shah-alam-condo-interior.jpg", alt: "Projek Perumahan Baharu NextProp4U" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projek Perumahan Baharu KL & Selangor | NextProp4U",
    description: "Senarai projek baharu (undercon) dengan pakej pemaju & anggaran ansuran DSR.",
    images: ["/images/shah-alam-condo-interior.jpg"],
  },
};

export default function NewProjectsPage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya berminat untuk mendapatkan senarai & e-brochure projek perumahan baharu (undercon) di KL / Selangor."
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
            <span className="text-[var(--color-ink)] font-medium">Projek Baharu</span>
          </nav>

          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Pakej Pemaju · Free SPA Legal &amp; Rebat Deposit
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
              Projek Perumahan Baharu KL &amp; Selangor
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg m-0">
              Terokai projek baharu terpilih dengan modal tunai permulaan minimum. Klik mana-mana projek untuk semak pelan lantai, anggaran ansuran bulanan dan jadual lawatan galeri jualan.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-14">
            {DEVELOPER_PROJECTS.map((project) => {
              const estMonthly = estimateMonthlyMortgage(project.priceFromMyr, 90, 35, 4.15);
              return (
                <article
                  key={project.slug}
                  className="group sheet overflow-hidden border border-[var(--color-rule)]/80 hover:border-slate-500 transition-all bg-[var(--color-paper-hi)] flex flex-col justify-between"
                >
                  <div>
                    <Link
                      href={`/projek-baru/${project.slug}`}
                      className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-900"
                    >
                      <Image
                        src={project.coverImage}
                        alt={project.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider bg-teal-700 text-white">
                          Projek Baharu · {project.completionYear}
                        </span>
                        <span className="px-2 py-1 rounded text-[10px] font-medium bg-white/95 text-slate-900">
                          {project.tenure}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <div className="text-[10px] uppercase tracking-wider text-slate-300">
                          Harga Bermula Dari
                        </div>
                        <div className="font-display text-2xl font-medium tabular-nums">
                          RM {project.priceFromMyr.toLocaleString("en-MY")}
                        </div>
                      </div>
                    </Link>

                    <div className="p-5 space-y-3">
                      <div className="text-[11px] font-semibold text-teal-800 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {project.area}, {project.state}
                      </div>
                      <Link href={`/projek-baru/${project.slug}`} className="block">
                        <h2 className="font-display text-lg font-medium text-[var(--color-ink)] group-hover:text-teal-800 transition-colors m-0 leading-snug max-w-none">
                          {project.name}
                        </h2>
                      </Link>
                      <div className="text-xs text-[var(--color-muted)]">
                        {project.bedroomRange} · {project.sqftRange}
                      </div>

                      <ul className="space-y-1.5 pt-2 border-t border-[var(--color-rule)]/60 text-xs text-[var(--color-ink-2)] m-0 pl-0 list-none">
                        {project.perks.map((perk) => (
                          <li key={perk} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="p-2.5 rounded-md bg-[var(--color-paper-2)] text-[11px] flex justify-between items-center">
                        <span className="text-[var(--color-muted)]">Anggaran Ansuran (90%):</span>
                        <strong className="text-[var(--color-ink)] tabular-nums">
                          ~RM {Math.round(estMonthly).toLocaleString("en-MY")}/bln
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-[var(--color-rule)]/60 bg-[var(--color-paper)]/60 flex items-center justify-between text-xs">
                    <Link
                      href="/kalkulator/kos-beli-rumah"
                      className="text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    >
                      Kira Kos Undercon
                    </Link>
                    <Link
                      href={`/projek-baru/${project.slug}`}
                      className="font-semibold text-teal-800 hover:text-teal-950 inline-flex items-center gap-1"
                    >
                      Lihat Pakej
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Developer B2B Partner CTA */}
          <div
            className="rounded-xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
                <Building2 className="w-4 h-4" />
                Untuk Pemaju &amp; Agensi Projek (B2B)
              </div>
              <h3 className="font-display text-2xl text-white m-0 font-normal max-w-none">
                Paparkan Pelancaran Projek Baharu Anda di NextProp4U
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 m-0 leading-relaxed">
                Dapatkan halaman mikro khusus, penjejakan lead Google Ads &amp; Meta CAPI, serta padanan terus kepada pembeli rumah pertama dari kalkulator DSR kami.
              </p>
            </div>
            <a
              href={buildDirectWhatsAppUrl(
                "Hai Pasukan NextProp4U, kami ingin membincangkan kerjasama paparan projek pemaju baharu di halaman /projek-baru NextProp4U."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold whitespace-nowrap inline-flex items-center gap-2 shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              Hubungi Untuk Pakej Pemaju
            </a>
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
