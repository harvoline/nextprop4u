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
import { KeyRound, Train, Calculator, TrendingUp, ArrowRight } from "lucide-react";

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
    return { title: "Kawasan Sewa Tidak Ditemui | NextProp4U", robots: { index: false } };
  }

  const liveRentCount = await getLiveListingsCountForArea(corridor.name, "rent");
  const title = `Rumah & Kondominium Sewa di ${corridor.name}, ${corridor.state} (2026) | NextProp4U`;
  const description = `Senarai rumah & kondominium untuk disewa di ${corridor.name} berhampiran ${corridor.transitHighlights.slice(0, 2).join(" & ")}. Kira deposit 2+1+0.5 & duti setem perjanjian sewa LHDN serta-merta.`;
  const canonicalUrl = `${SITE_CONFIG.url}/sewa/kawasan/${corridor.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    robots: isStagingEnvironment()
      ? { index: false, follow: false }
      : liveRentCount >= 3
        ? { index: true, follow: true }
        : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      locale: "ms_MY",
      siteName: "NextProp4U",
      images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/og-image.jpg"],
    },
  };
}

export default async function RentalCorridorAreaPage({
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
    { area: corridor.name, purpose: "rent" },
    { allowSampleFallback: true }
  );

  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    `Hai Pasukan NextProp4U, saya sedang mencari rumah / kondominium sewa di kawasan ${corridor.name}, ${corridor.state}.`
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
            <Link href="/sewa" className="hover:text-[var(--color-ink)] transition-colors">
              Rumah Sewa
            </Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">{corridor.name}</span>
          </nav>

          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
              <KeyRound className="w-3.5 h-3.5" />
              Direktori Sewaan Koridor · {corridor.state}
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
              className="mb-3 max-w-none"
            >
              Rumah &amp; Kondominium Sewa di {corridor.name}
            </h1>
            <p className="lead text-[var(--color-ink-2)] text-base sm:text-lg m-0">
              {corridor.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            <div
              className="rounded-xl p-5 text-white shadow-md"
              style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
            >
              <div className="text-[11px] uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
                Purata Pulangan Sewa Koridor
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
            <div className="sheet p-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] flex flex-col justify-between gap-2">
              <div className="text-[11px] uppercase tracking-wider text-[var(--color-muted)] flex items-center gap-1.5 font-semibold">
                <Calculator className="w-3.5 h-3.5 text-teal-700" />
                Kira Deposit Masuk (2+1+0.5)
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <Link
                  href="/kalkulator/deposit-sewa-rumah"
                  className="font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
                >
                  Kalkulator Deposit Sewa
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <span className="text-[var(--color-muted)]">·</span>
                <Link
                  href="/kalkulator/tenancy-agreement"
                  className="font-semibold text-teal-800 hover:underline"
                >
                  Stamping LHDN
                </Link>
              </div>
            </div>
          </div>

          <div className="mb-14">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <h2 className="font-display text-2xl text-[var(--color-ink)] m-0 font-normal max-w-none">
                Unit Sewa Tersedia di {corridor.name} ({listings.length})
              </h2>
              <div className="flex items-center gap-4 text-xs">
                <Link
                  href={`/hartanah/kawasan/${corridor.slug}`}
                  className="text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                >
                  Lihat Unit Jual di {corridor.name}
                </Link>
                <Link
                  href="/sewa"
                  className="font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
                >
                  Semua Rumah Sewa
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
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
                  Belum ada unit sewaan aktif yang dipaparkan secara terbuka di {corridor.name} hari ini. Hubungi kami untuk senarai unit sewa <em>ready-to-move-in</em> terkini di {corridor.name}.
                </p>
                <a
                  href={generalWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary text-xs px-5 py-2.5 inline-block"
                >
                  Tanya Unit Sewa di {corridor.name} via WhatsApp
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
