import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { ListingDirectoryClient } from "../../components/listings/ListingDirectoryClient";
import { getPublishedListings } from "../../lib/listings/repository";
import { getActiveAdsForSlot } from "../../lib/ads/engine";
import { KLANG_VALLEY_CORRIDORS } from "../../lib/listings/corridors";
import { buildDirectWhatsAppUrl, isStagingEnvironment } from "../../lib/config";
import { Building2, MapPin } from "lucide-react";

export const revalidate = 120;

const FILTER_QUERY_KEYS = ["area", "q", "max_price", "property_type", "min_beds", "sort", "purpose"];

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
    title: "Senarai Hartanah Untuk Dijual & Disewa KL & Selangor | NextProp4U",
    description:
      "Terokai kondominium, rumah teres subsale dan unit sewaan terpilih di Setapak, Wangsa Maju, Gombak, Taman Melawati, Ampang & KL lengkap dengan anggaran ansuran DSR & kos beli rumah.",
    alternates: {
      canonical: "https://nextprop4u.com/hartanah",
    },
    // Prevent Google index bloat on parameterized filter URLs while keeping canonical directory indexed
    robots: isStagingEnvironment()
      ? { index: false, follow: false }
      : hasFilterParams
        ? { index: false, follow: true }
        : { index: true, follow: true },
    openGraph: {
      title: "Portal Hartanah KL & Selangor | NextProp4U",
      description:
        "Cari hartanah disahkan di Setapak, Wangsa Maju, Gombak & Lembah Klang lengkap dengan semakan ansuran bank & kos tunai permulaan.",
      url: "https://nextprop4u.com/hartanah",
      type: "website",
    },
  };
}

export default async function HartanahDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const purposeParam =
    params.purpose === "sale" || params.purpose === "rent"
      ? params.purpose
      : "all";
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
        purpose: purposeParam,
        limit: 1,
      },
      { allowHouseFallback: true }
    ),
  ]);

  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya sedang melayari direktori hartanah di NextProp4U dan ingin bertanya tentang unit terkini di KL / Selangor."
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://nextprop4u.com/hartanah/#webpage",
        url: "https://nextprop4u.com/hartanah",
        name: "Senarai Hartanah KL & Selangor | NextProp4U",
        description:
          "Direktori hartanah jual & sewa di Setapak, Wangsa Maju, Gombak, Ampang dan seluruh Lembah Klang.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Laman Utama", item: "https://nextprop4u.com" },
          { "@type": "ListItem", position: 2, name: "Hartanah", item: "https://nextprop4u.com/hartanah" },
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
            <span className="text-[var(--color-ink)] font-medium">Senarai Hartanah</span>
          </nav>

          {/* Header */}
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <Building2 className="w-3.5 h-3.5" />
              Portal Hartanah Lembah Klang · Disemak LPPEH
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
              Senarai Hartanah KL &amp; Selangor
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg max-w-2xl m-0">
              Setiap unit dipaparkan bersama anggaran ansuran bulanan bank, gaji minimum DSR, atau kos masuk sewa 2+1+0.5 supaya anda boleh menilai kemampuan dengan telus.
            </p>
          </div>

          {/* Quick Corridor Pills */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <span className="text-xs font-semibold text-[var(--color-muted)] inline-flex items-center gap-1 mr-1">
              <MapPin className="w-3.5 h-3.5" />
              Koridor Popular:
            </span>
            {KLANG_VALLEY_CORRIDORS.map((c) => (
              <Link
                key={c.slug}
                href={`/hartanah/kawasan/${c.slug}`}
                className="px-3 py-1 rounded-full text-xs bg-[var(--color-paper-hi)] border border-[var(--color-rule)] hover:border-slate-900 text-[var(--color-ink)] transition-colors"
              >
                {c.name}
              </Link>
            ))}
          </div>

          {/* Interactive Directory */}
          <div className="mb-16">
            <ListingDirectoryClient
              key={`${purposeParam}|${areaParam}|${queryParam}|${maxPriceParam}`}
              initialListings={listings}
              defaultPurpose={purposeParam}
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
