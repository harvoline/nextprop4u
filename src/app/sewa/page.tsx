import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { ListingDirectoryClient } from "../../components/listings/ListingDirectoryClient";
import { getPublishedListings } from "../../lib/listings/repository";
import { buildDirectWhatsAppUrl } from "../../lib/config";
import { KeyRound } from "lucide-react";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Rumah & Kondominium Untuk Disewa KL & Selangor | NextProp4U",
  description:
    "Cari rumah dan kondominium sewa berhampiran LRT/MRT di Setapak, Wangsa Maju, Ampang & Lembah Klang lengkap dengan kiraan deposit 2+1+0.5 dan perjanjian sewa rasmi LHDN.",
  alternates: {
    canonical: "https://nextprop4u.com/sewa",
  },
};

export default async function SewaDirectoryPage() {
  const { listings, isLiveSource } = await getPublishedListings(
    {},
    { allowSampleFallback: true }
  );

  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Afif, saya sedang mencari rumah / kondominium sewa di Setapak / KL / Selangor."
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

          <div className="mb-16">
            <ListingDirectoryClient
              initialListings={listings}
              defaultPurpose="rent"
              isLiveSource={isLiveSource}
            />
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
