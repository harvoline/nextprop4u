import { StudioNavbar } from "../components/StudioNavbar";
import { HeroSpecimen } from "../components/HeroSpecimen";
import { LoanWorkbench } from "../components/LoanWorkbench";
import { CorridorBento } from "../components/CorridorBento";
import { ServiceSwitcher } from "../components/ServiceSwitcher";
import { AdvisoryBand } from "../components/AdvisoryBand";
import { FaqIndex } from "../components/FaqIndex";
import { MastFooter } from "../components/MastFooter";
import { RevealObserver } from "../components/RevealObserver";

export default function LandingPage() {
  const whatsappNumber = "601158683907";
  const generalWhatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hai Afif, saya lihat website anda. Saya berminat untuk dapatkan konsultasi hartanah di Kuala Lumpur / Selangor."
  )}`;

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
        {/* 1. Hero Section */}
        <HeroSpecimen generalWhatsappUrl={generalWhatsappUrl} />
        {/* 2. Calculator moved immediately below Hero per layout specification */}
        <LoanWorkbench />
        {/* 3. Coverage Corridors */}
        <CorridorBento whatsappUrl={generalWhatsappUrl} />
        {/* 4. Real Estate Services */}
        <ServiceSwitcher />
        {/* 5. Professional Advisory Band */}
        <AdvisoryBand />
        {/* 6. FAQ */}
        <FaqIndex whatsappUrl={generalWhatsappUrl} />
      </main>
      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
