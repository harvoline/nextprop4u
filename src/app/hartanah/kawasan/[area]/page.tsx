import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StudioNavbar } from "../../../../components/StudioNavbar";
import { MastFooter } from "../../../../components/MastFooter";
import { RevealObserver } from "../../../../components/RevealObserver";
import { PropertyCard } from "../../../../components/listings/PropertyCard";
import {
  KLANG_VALLEY_CORRIDORS,
  findCorridorBySlug,
} from "../../../../lib/listings/corridors";
import {
  getPublishedListings,
  getLiveListingsCountForArea,
} from "../../../../lib/listings/repository";
import { SITE_CONFIG, buildDirectWhatsAppUrl, isStagingEnvironment } from "../../../../lib/config";
import { MapPin, Train, Building2, TrendingUp, ArrowRight } from "lucide-react";

export const revalidate = 300;

export async function generateStaticParams() {
  return KLANG_VALLEY_CORRIDORS.map((c) => ({ area: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ area: string }>;
}): Promise<Metadata> {
  const { area } = await params;
  const corridor = findCorridorBySlug(area);
  if (!corridor) {
    return { title: "Kawasan Tidak Ditemui | NextProp4U", robots: { index: false } };
  }

  const liveCount = await getLiveListingsCountForArea(corridor.name);

  return {
    title: `${corridor.headline} (Jual & Sewa 2026) | NextProp4U`,
    description: `${corridor.summary} Julat harga pasaran ${corridor.medianPsfRange}, anggaran pulangan sewa ${corridor.typicalYield}.`,
    alternates: {
      canonical: `${SITE_CONFIG.url}/hartanah/kawasan/${corridor.slug}`,
    },
    // Anti-thin-content guard: only index programmatic corridor pages once live verified inventory >= 3 (always index core Setapak/Wangsa Maju guides)
    robots: isStagingEnvironment()
      ? { index: false, follow: false }
      : liveCount >= 3 || corridor.slug === "setapak" || corridor.slug === "wangsa-maju"
        ? { index: true, follow: true }
        : { index: false, follow: true },
  };
}

export default async function CorridorAreaPage({
  params,
}: {
  params: Promise<{ area: string }>;
}) {
  const { area } = await params;
  const corridor = findCorridorBySlug(area);
  if (!corridor) {
    notFound();
  }

  const { listings } = await getPublishedListings(
    { area: corridor.name },
    { allowSampleFallback: true }
  );

  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    `Hai Pasukan NextProp4U, saya berminat mencari hartanah (beli / sewa) di kawasan ${corridor.name}, ${corridor.state}.`
  );

  return (
    <div id="top">
      <RevealObserver />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12">
          <nav className="flex items-center gap-2 text-xs text-[var(--color-muted)] mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[var(--color-ink)] transition-colors">
              Laman Utama
            </Link>
            <span>/</span>
            <Link href="/hartanah" className="hover:text-[var(--color-ink)] transition-colors">
              Hartanah
            </Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">{corridor.name}</span>
          </nav>

          {/* Corridor Hero */}
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <MapPin className="w-3.5 h-3.5" />
              Panduan &amp; Senarai Koridor · {corridor.state}
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-display-s)",
                lineHeight: 1.05,
                letterSpacing: "var(--tracking-display)",
                color: "var(--color-ink)",
                fontWeight: 400,
                maxWidth: "none",
              }}
              className="mb-3"
            >
              {corridor.headline}
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg m-0">
              {corridor.summary}
            </p>
          </div>

          {/* Local Market Snapshot Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            <div
              className="rounded-xl p-5 text-white shadow-md"
              style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
            >
              <div className="text-[11px] uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-1">
                <Building2 className="w-3.5 h-3.5 text-teal-400" />
                Julat Harga Pasaran (PSF)
              </div>
              <div className="font-display text-2xl text-white">{corridor.medianPsfRange}</div>
            </div>
            <div
              className="rounded-xl p-5 text-white shadow-md"
              style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
            >
              <div className="text-[11px] uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
                Purata Pulangan Sewa (Yield)
              </div>
              <div className="font-display text-2xl text-teal-300">{corridor.typicalYield}</div>
            </div>
            <div className="sheet p-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
              <div className="text-[11px] uppercase tracking-wider text-[var(--color-muted)] flex items-center gap-1.5 mb-2 font-semibold">
                <Train className="w-3.5 h-3.5 text-teal-700" />
                Akses Transit &amp; Lebuhraya
              </div>
              <div className="flex flex-wrap gap-1.5">
                {corridor.transitHighlights.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded bg-[var(--color-paper-2)] text-[11px] text-[var(--color-ink)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Area Listings */}
          <div className="mb-14">
            <div className="flex items-end justify-between mb-5">
              <h2 className="font-display text-2xl text-[var(--color-ink)] m-0 font-normal">
                Senarai Hartanah di {corridor.name} ({listings.length})
              </h2>
              <Link
                href="/hartanah"
                className="text-xs font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
              >
                Lihat Semua Kawasan
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {listings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((item) => (
                  <PropertyCard key={item.id} listing={item} />
                ))}
              </div>
            ) : (
              <div className="sheet p-8 text-center border border-[var(--color-rule)] bg-[var(--color-paper-hi)] space-y-3">
                <p className="text-sm text-[var(--color-ink-2)] m-0">
                  Belum ada unit aktif yang dipaparkan secara terbuka di {corridor.name} hari ini. Hubungi kami untuk senarai unit subsale &amp; sewaan *off-market* di {corridor.name}.
                </p>
                <a
                  href={generalWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary text-xs px-5 py-2.5 inline-block"
                >
                  Tanya Unit di {corridor.name} via WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
