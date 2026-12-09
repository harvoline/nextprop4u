import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { ListingDirectoryClient } from "../../components/listings/ListingDirectoryClient";
import { getPublishedListings } from "../../lib/listings/repository";
import { getActiveAdsForSlot } from "../../lib/ads/engine";
import { KLANG_VALLEY_CORRIDORS } from "../../lib/listings/corridors";
import { SITE_CONFIG, buildDirectWhatsAppUrl, isStagingEnvironment } from "../../lib/config";
import { KeyRound, MapPin } from "lucide-react";

export const revalidate = 120;

const FILTER_QUERY_KEYS = ["area", "q", "max_price", "property_type", "min_beds", "sort"];

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFilterParams = FILTER_QUERY_KEYS.some((key) => {
    const val = params[key];
    return typeof val === "string" ? val.trim().length > 0 : Array.isArray(val) && val.length > 0;
  });

  return {
    title: "Rumah & Kondominium Untuk Disewa KL & Selangor | NextProp4U",
    description:
      "Cari rumah dan kondominium sewa berhampiran LRT/MRT di Setapak, Wangsa Maju, Ampang & Lembah Klang lengkap dengan kiraan deposit 2+1+0.5 dan perjanjian sewa rasmi LHDN.",
    alternates: {
      canonical: `${SITE_CONFIG.url}/sewa`,
    },
    robots: isStagingEnvironment()
      ? { index: false, follow: false }
      : hasFilterParams
        ? { index: false, follow: true }
        : { index: true, follow: true },
    openGraph: {
      title: "Rumah & Kondominium Untuk Disewa KL & Selangor | NextProp4U",
      description:
        "Unit sewaan terpilih di koridor LRT/MRT KL & Selangor lengkap dengan kiraan deposit 2+1+0.5 dan stamping LHDN.",
      url: `${SITE_CONFIG.url}/sewa`,
      type: "website",
      locale: "ms_MY",
      siteName: "NextProp4U",
    },
  };
}

export default async function SewaDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const areaParam = typeof params.area === "string" ? params.area : "all";
  const queryParam = typeof params.q === "string" ? params.q : "";
  const maxPriceParam =
    typeof params.max_price === "string" ? Number(params.max_price) || 0 : 0;

  const [{ listings, isLiveSource }, infeedAds] = await Promise.all([
    getPublishedListings({}, { allowSampleFallback: true }),
    getActiveAdsForSlot(
      {
        slot: "directory_infeed",
        area: areaParam !== "all" ? areaParam : undefined,
        purpose: "rent",
        limit: 1,
      },
      { allowHouseFallback: true }
    ),
  ]);

  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya sedang mencari rumah / kondominium sewa di Setapak / KL / Selangor."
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
            <span className="text-[var(--color-ink)] font-medium">Rumah Sewa</span>
          </nav>

          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <KeyRound className="w-3.5 h-3.5" />
              Unit Sewaan Disahkan · Stamping Rasmi LHDN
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
              Rumah &amp; Kondominium Untuk Disewa
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg max-w-2xl m-0">
              Semak unit sewaan terpilih di sekitar Setapak, Wangsa Maju, Ampang dan KL lengkap dengan anggaran kos masuk rumah (2+1+0.5) serta perjanjian sewa sah LHDN.
            </p>
          </div>

          {/* Quick Rental Corridor Pills */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <span className="text-xs font-semibold text-[var(--color-muted)] inline-flex items-center gap-1 mr-1">
              <MapPin className="w-3.5 h-3.5" />
              Koridor Sewa Popular:
            </span>
            {KLANG_VALLEY_CORRIDORS.map((c) => (
              <Link
                key={c.slug}
                href={`/sewa/kawasan/${c.slug}`}
                className="px-3 py-1 rounded-full text-xs bg-[var(--color-paper-hi)] border border-[var(--color-rule)] hover:border-slate-900 text-[var(--color-ink)] transition-colors"
              >
                Sewa {c.name}
              </Link>
            ))}
          </div>

          <div className="mb-16">
            <ListingDirectoryClient
              key={`rent|${areaParam}|${queryParam}|${maxPriceParam}`}
              initialListings={listings}
              defaultPurpose="rent"
              defaultArea={areaParam}
              defaultQuery={queryParam}
              defaultMaxPrice={maxPriceParam}
              isLiveSource={isLiveSource}
              infeedAd={infeedAds.ads[0] || null}
            />
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
