import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { StudioNavbar } from "../../../components/StudioNavbar";
import { MastFooter } from "../../../components/MastFooter";
import { RevealObserver } from "../../../components/RevealObserver";
import { ListingInquiryPanel } from "../../../components/listings/ListingInquiryPanel";
import { PropertyCard } from "../../../components/listings/PropertyCard";
import {
  getListingBySlug,
  getSimilarListings,
} from "../../../lib/listings/repository";
import { findCorridorBySlug } from "../../../lib/listings/corridors";
import {
  PROPERTY_TYPE_LABELS,
  formatPriceMyr,
  formatPsf,
} from "../../../lib/listings/types";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../../lib/config";
import {
  BedDouble,
  Bath,
  Car,
  Maximize2,
  MapPin,
  CheckCircle2,
  Building2,
  AlertTriangle,
  Sofa,
  Landmark,
} from "lucide-react";

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);

  if (!listing) {
    return {
      title: "Unit Tidak Ditemui | NextProp4U",
      robots: { index: false, follow: false },
    };
  }

  const priceStr = formatPriceMyr(listing.price_myr, listing.purpose);
  const title = `${listing.title} (${priceStr}) | NextProp4U`;
  const description = `${listing.bedrooms} Bilik, ${listing.bathrooms} Bilik Air${
    listing.sqft ? `, ${listing.sqft} kps` : ""
  } di ${listing.area}, ${listing.state}. ${listing.description.slice(0, 120)}`;
  const canonicalUrl = `${SITE_CONFIG.url}/hartanah/${listing.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      images: [
        {
          url: listing.cover_image_url,
          width: 1200,
          height: 800,
          alt: listing.title,
        },
      ],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);

  if (!listing) {
    notFound();
  }

  const isClosed = listing.status === "sold" || listing.status === "rented";
  const matchedCorridor = findCorridorBySlug(listing.area);
  const areaHref = matchedCorridor
    ? listing.purpose === "rent"
      ? `/sewa/kawasan/${matchedCorridor.slug}`
      : `/hartanah/kawasan/${matchedCorridor.slug}`
    : listing.purpose === "rent"
    ? "/sewa"
    : `/hartanah?area=${encodeURIComponent(listing.area)}`;

  // SEO Lifecycle Rule: keep sold/rented listing URLs live (200 OK) for 90 days to capture spillover leads,
  // then permanently redirect (308/301) to the corridor landing page to preserve link equity.
  if (isClosed && !listing.is_sample) {
    const updatedMs = Date.parse(listing.updated_at);
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
    if (Number.isFinite(updatedMs) && Date.now() - updatedMs > ninetyDaysMs) {
      permanentRedirect(areaHref);
    }
  }

  const similarListings = await getSimilarListings(listing, isClosed ? 6 : 3);
  const psf = listing.purpose === "sale" ? formatPsf(listing.price_myr, listing.sqft) : null;

  const galleryExtras = listing.media
    .filter((img) => img.public_url !== listing.cover_image_url)
    .slice(0, 4);

  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    `Hai Afif, saya berminat dengan unit "${listing.title}" (${formatPriceMyr(
      listing.price_myr,
      listing.purpose
    )}) di ${listing.area}.`
  );

  // Full Google RealEstateListing + Offer + Residence + BreadcrumbList JSON-LD
  const absoluteCover = listing.cover_image_url.startsWith("http")
    ? listing.cover_image_url
    : `${SITE_CONFIG.url}${listing.cover_image_url}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Laman Utama", item: SITE_CONFIG.url },
          {
            "@type": "ListItem",
            position: 2,
            name: listing.purpose === "rent" ? "Rumah Sewa" : "Hartanah",
            item: `${SITE_CONFIG.url}${listing.purpose === "rent" ? "/sewa" : "/hartanah"}`,
          },
          ...(matchedCorridor
            ? [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: matchedCorridor.name,
                  item: `${SITE_CONFIG.url}${areaHref}`,
                },
                {
                  "@type": "ListItem",
                  position: 4,
                  name: listing.title,
                  item: `${SITE_CONFIG.url}/hartanah/${listing.slug}`,
                },
              ]
            : [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: listing.title,
                  item: `${SITE_CONFIG.url}/hartanah/${listing.slug}`,
                },
              ]),
        ],
      },
      {
        "@type": "RealEstateListing",
        name: listing.title,
        description: listing.description,
        url: `${SITE_CONFIG.url}/hartanah/${listing.slug}`,
        datePosted: listing.created_at,
        image: absoluteCover,
        offers: {
          "@type": "Offer",
          price: Math.round(listing.price_myr),
          priceCurrency: "MYR",
          availability: isClosed
            ? "https://schema.org/SoldOut"
            : "https://schema.org/InStock",
          seller: {
            "@type": "RealEstateAgent",
            name: `${listing.agent_name} (${listing.agency_name})`,
            telephone: `+${listing.contact_whatsapp.replace(/[^\d]/g, "")}`,
          },
        },
        about: {
          "@type":
            listing.property_type === "condo" || listing.property_type === "apartment"
              ? "Apartment"
              : "SingleFamilyResidence",
          numberOfBedrooms: listing.bedrooms,
          numberOfBathroomsTotal: listing.bathrooms,
          ...(listing.sqft
            ? {
                floorSize: {
                  "@type": "QuantitativeValue",
                  value: listing.sqft,
                  unitCode: "FTK",
                },
              }
            : {}),
          address: {
            "@type": "PostalAddress",
            streetAddress: listing.address_line || listing.area,
            addressLocality: listing.city,
            addressRegion: listing.state,
            postalCode: listing.postcode || undefined,
            addressCountry: "MY",
          },
        },
      },
    ],
  };

  return (
    <div id="top">
      <RevealObserver />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted)] mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[var(--color-ink)] transition-colors">
              Laman Utama
            </Link>
            <span>/</span>
            <Link
              href={listing.purpose === "rent" ? "/sewa" : "/hartanah"}
              className="hover:text-[var(--color-ink)] transition-colors"
            >
              {listing.purpose === "rent" ? "Rumah Sewa" : "Hartanah"}
            </Link>
            <span>/</span>
            <Link
              href={areaHref}
              className="hover:text-[var(--color-ink)] transition-colors"
            >
              {listing.area}
            </Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium line-clamp-1">
              {listing.title}
            </span>
          </nav>

          {/* Sold/Rented Retention Banner (Preserves SEO equity instead of 404) */}
          {isClosed && (
            <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 flex items-start gap-3 text-xs sm:text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>
                  Unit Ini Telah {listing.status === "sold" ? "Dijual" : "Disewakan"}!
                </strong>{" "}
                {similarListings.length > 0
                  ? `Lihat ${similarListings.length} unit serupa yang masih tersedia di koridor ${listing.area} di bahagian bawah atau hubungi kami untuk senarai terkini.`
                  : `Hubungi kami melalui WhatsApp untuk menerima cadangan unit serupa yang masih tersedia di koridor ${listing.area}.`}
              </div>
            </div>
          )}

          {/* Sample Notice */}
          {listing.is_sample && (
            <div className="mb-6 p-3.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-800 text-xs">
              <strong>Profil Indikatif Koridor {listing.area}:</strong> Paparan ini menunjukkan penanda aras harga &amp; spesifikasi lazim di kawasan ini. Klik WhatsApp untuk menerima foto dan butiran unit sebenar yang aktif hari ini.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
            {/* Left Content Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Primary Image Gallery */}
              <div className="space-y-3">
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-900 shadow-md">
                  <Image
                    src={listing.cover_image_url}
                    alt={listing.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider bg-slate-900/90 text-white">
                      {listing.purpose === "rent" ? "Untuk Disewa" : "Untuk Dijual"}
                    </span>
                    <span className="px-3 py-1 rounded text-xs font-semibold bg-white/95 text-slate-900">
                      {listing.tenure}
                    </span>
                    {listing.bumi_lot && (
                      <span className="px-3 py-1 rounded text-xs font-semibold bg-emerald-700 text-white">
                        Bumi Lot
                      </span>
                    )}
                  </div>
                </div>

                {galleryExtras.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {galleryExtras.map((img) => (
                      <div
                        key={img.id}
                        className="relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 border border-[var(--color-rule)]"
                      >
                        <Image
                          src={img.public_url}
                          alt={img.alt_text || listing.title}
                          fill
                          sizes="25vw"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Title & Location */}
              <div className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-5">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-muted)] mb-2">
                    <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
                      <MapPin className="w-3.5 h-3.5" />
                      {listing.address_line || `${listing.area}, ${listing.city}`}, {listing.state}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {PROPERTY_TYPE_LABELS[listing.property_type]}
                    </span>
                  </div>
                  <h1
                    style={{ maxWidth: "none" }}
                    className="font-display text-2xl sm:text-3xl text-[var(--color-ink)] m-0 leading-tight font-normal max-w-none"
                  >
                    {listing.title}
                  </h1>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-[var(--color-rule)]/70">
                  <div className="p-3 rounded-lg bg-[var(--color-paper-2)] flex items-center gap-3">
                    <BedDouble className="w-5 h-5 text-slate-700 shrink-0" />
                    <div>
                      <div className="text-[11px] text-[var(--color-muted)]">Bilik Tidur</div>
                      <div className="text-sm font-semibold text-[var(--color-ink)]">{listing.bedrooms} Bilik</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--color-paper-2)] flex items-center gap-3">
                    <Bath className="w-5 h-5 text-slate-700 shrink-0" />
                    <div>
                      <div className="text-[11px] text-[var(--color-muted)]">Bilik Air</div>
                      <div className="text-sm font-semibold text-[var(--color-ink)]">{listing.bathrooms} Bilik Air</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--color-paper-2)] flex items-center gap-3">
                    <Car className="w-5 h-5 text-slate-700 shrink-0" />
                    <div>
                      <div className="text-[11px] text-[var(--color-muted)]">Parkir</div>
                      <div className="text-sm font-semibold text-[var(--color-ink)]">{listing.parking} Petak</div>
                    </div>
                  </div>
                  {listing.sqft && (
                    <div className="p-3 rounded-lg bg-[var(--color-paper-2)] flex items-center gap-3">
                      <Maximize2 className="w-5 h-5 text-slate-700 shrink-0" />
                      <div>
                        <div className="text-[11px] text-[var(--color-muted)]">Keluasan Binaan</div>
                        <div className="text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                          {listing.sqft.toLocaleString("en-MY")} kps {psf ? `(${psf})` : ""}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="p-3 rounded-lg bg-[var(--color-paper-2)] flex items-center gap-3">
                    <Sofa className="w-5 h-5 text-slate-700 shrink-0" />
                    <div>
                      <div className="text-[11px] text-[var(--color-muted)]">Perabot</div>
                      <div className="text-sm font-semibold text-[var(--color-ink)]">{listing.furnishing}</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--color-paper-2)] flex items-center gap-3">
                    <Landmark className="w-5 h-5 text-slate-700 shrink-0" />
                    <div>
                      <div className="text-[11px] text-[var(--color-muted)]">Pegangan</div>
                      <div className="text-sm font-semibold text-[var(--color-ink)]">
                        {listing.tenure} {listing.bumi_lot ? "(Bumi)" : "(Non-Bumi)"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="pt-4 border-t border-[var(--color-rule)]/70 space-y-3">
                  <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
                    Keterangan Hartanah
                  </h2>
                  <p className="text-sm text-[var(--color-ink-2)] leading-relaxed whitespace-pre-line m-0">
                    {listing.description}
                  </p>
                </div>

                {/* Highlights */}
                {listing.highlights.length > 0 && (
                  <div className="pt-4 border-t border-[var(--color-rule)]/70 space-y-3">
                    <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
                      Tarikan &amp; Kelebihan Utama
                    </h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 m-0 pl-0 list-none text-xs sm:text-sm text-[var(--color-ink-2)]">
                      {listing.highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 p-3 rounded-lg bg-[var(--color-paper-2)]/70 border border-[var(--color-rule)]/60"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sticky Conversion & Financial Snapshot Column */}
            <div className="lg:col-span-4">
              <ListingInquiryPanel listing={listing} />
            </div>
          </div>

          {/* Similar Units */}
          {similarListings.length > 0 && (
            <section className="pt-10 border-t border-[var(--color-rule)] mb-16">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-800 block mb-1">
                    Cadangan Serupa
                  </span>
                  <h2 className="font-display text-2xl text-[var(--color-ink)] m-0 font-normal max-w-none">
                    {isClosed
                      ? `Unit Ini Telah ${listing.status === "sold" ? "Dijual" : "Disewakan"} — Lihat ${similarListings.length} Unit Serupa di ${listing.area}`
                      : `Hartanah Lain di Sekitar ${listing.area} & Lembah Klang`}
                  </h2>
                </div>
                <Link
                  href={listing.purpose === "rent" ? "/sewa" : "/hartanah"}
                  className="text-xs font-semibold text-teal-800 hover:underline whitespace-nowrap"
                >
                  Lihat Semua →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {similarListings.map((sim) => (
                  <PropertyCard key={sim.id} listing={sim} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
