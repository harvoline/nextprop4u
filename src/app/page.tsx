import Link from "next/link";
import { StudioNavbar } from "../components/StudioNavbar";
import { PortalHero } from "../components/PortalHero";
import { PlatformAdSlot } from "../components/ads/PlatformAdSlot";
import { PropertyCard } from "../components/listings/PropertyCard";
import { CalculatorNavCards } from "../components/CalculatorNavCards";
import { LoanWorkbench } from "../components/LoanWorkbench";
import { CorridorBento } from "../components/CorridorBento";
import { ServiceSwitcher } from "../components/ServiceSwitcher";
import { AdvisoryBand } from "../components/AdvisoryBand";
import { FaqIndex } from "../components/FaqIndex";
import { MastFooter } from "../components/MastFooter";
import { RevealObserver } from "../components/RevealObserver";
import { getPublishedListings } from "../lib/listings/repository";
import { getActiveAdsForSlot } from "../lib/ads/engine";
import { buildDirectWhatsAppUrl } from "../lib/config";
import { ArrowRight, Building2, KeyRound } from "lucide-react";

export const revalidate = 120;

export default async function LandingPage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya lihat portal NextProp4U dan ingin mendapatkan maklumat lanjut hartanah di KL / Selangor."
  );

  const [{ listings, isLiveSource }, homeAds] = await Promise.all([
    getPublishedListings({ limit: 6 }, { allowSampleFallback: true }),
    getActiveAdsForSlot({ slot: "home_showcase", limit: 3 }, { allowHouseFallback: true }),
  ]);

  return (
    <div id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": "https://nextprop4u.com/#faq",
            mainEntity: [
              {
                "@type": "Question",
                name: "Adakah pembeli rumah sub-sale perlu membayar fee ejen?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Percuma untuk pembeli sub-sale. Semakan kelayakan DSR, viewing unit dan rundingan Perjanjian Jual Beli (S&P / SPA) tidak dikenakan caj kerana fee agensi dibayar oleh penjual.",
                },
              },
              {
                "@type": "Question",
                name: "Berapakah fee bagi urusan menjual atau menyewakan unit?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Tiada bayaran pendahuluan sebelum transaksi selesai. Fee standard ialah 3.24% (termasuk SST) bagi jualan berjaya, atau satu bulan sewa bagi perjanjian setahun.",
                },
              },
              {
                "@type": "Question",
                name: "Apakah dokumen asas untuk permohonan pinjaman atau sewaan?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Sediakan salinan kad pengenalan, slip gaji 3 bulan, penyata bank 3 bulan dan KWSP untuk pinjaman. Sewaan turut melalui saringan penyewa dan stamping rasmi LHDN.",
                },
              },
              {
                "@type": "Question",
                name: "Bagaimana penilaian harga pasaran JPPH dan garis masa berjalan?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Harga disemak menerusi rekod transaksi JPPH dan penilai bank KL serta Selangor. Kelulusan pinjaman bank lazimnya 2 hingga 4 minggu; urusan pindah milik S&P / SPA selesai dalam 3 hingga 5 bulan.",
                },
              },
            ],
          }),
        }}
      />
      <RevealObserver />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main">
        {/* 1. Property-First Portal Hero & Diverse Malaysian Lifestyle Mosaic */}
        <PortalHero totalListings={listings.length} />

        {/* 1B. Dedicated Platform Paid Ads & Developer Showcase Section (Separate From Organic Listings) */}
        <PlatformAdSlot
          slot="home_showcase"
          ads={homeAds.ads}
          isLivePaid={homeAds.isLivePaid}
        />

        {/* 2. Featured Property Listings Grid */}
        <section className="studio-section--paper py-12 md:py-16 border-b border-[var(--color-rule)]/70">
          <div className="container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-800 mb-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  {isLiveSource ? "Hartanah Disahkan Terkini" : "Pilihan Koridor Utama KL & Selangor"}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl text-[var(--color-ink)] m-0 font-normal">
                  Hartanah Pilihan Untuk Dijual &amp; Disewa
                </h2>
                <p className="text-sm text-[var(--color-ink-2)] mt-1.5 m-0">
                  Klik mana-mana unit untuk semak anggaran ansuran bulanan, gaji minimum DSR, dan tempah lawatan tapak terus melalui WhatsApp.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  href="/sewa"
                  className="px-3.5 py-2 rounded-md border border-[var(--color-rule)] bg-[var(--color-paper-hi)] hover:border-slate-900 text-xs font-semibold text-[var(--color-ink)] inline-flex items-center gap-1.5"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Unit Sewa
                </Link>
                <Link
                  href="/hartanah"
                  className="px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  Lihat Semua Hartanah
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>

        {/* 3. Interactive Loan & DSR Quick Workbench */}
        <LoanWorkbench />

        {/* 4. Full 7-Calculator Financial Suite */}
        <section className="studio-section--paper py-6 pb-14">
          <div className="container">
            <CalculatorNavCards
              title="7 Kalkulator Kewangan Hartanah Malaysia"
              subtitle="Kira kelayakan pinjaman DSR, jumlah tunai beli rumah, duti setem MOT, deposit sewa 2+1+0.5, rental yield dan perbandingan MRTA/MRTT vs MLTA/MLTT."
            />
          </div>
        </section>

        {/* 5. Coverage Corridors */}
        <CorridorBento whatsappUrl={generalWhatsappUrl} />

        {/* 6. Real Estate Services */}
        <ServiceSwitcher />

        {/* 7. Professional Advisory Band */}
        <AdvisoryBand />

        {/* 8. FAQ */}
        <FaqIndex whatsappUrl={generalWhatsappUrl} />
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
