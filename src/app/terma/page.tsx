import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../lib/config";
import { Scale } from "lucide-react";

export const metadata: Metadata = {
  title: "Terma Penggunaan & Polisi Pengiklanan LPPEH | NextProp4U",
  description:
    "Terma penggunaan portal hartanah NextProp4U, garis panduan pematuhan Akta 242 LPPEH/BOVAEA, dan penafian kalkulator kewangan.",
  alternates: {
    canonical: "https://nextprop4u.com/terma",
  },
};

export default function TermsPage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya ingin bertanyakan mengenai Terma Penggunaan & Polisi Pengiklanan NextProp4U."
  );

  return (
    <div id="top">
      <RevealObserver />
      <StudioNavbar whatsappUrl={generalWhatsappUrl} />

      <main id="main" className="studio-section--paper studio-section min-h-screen">
        <div className="container pt-8 md:pt-12 max-w-4xl">
          <nav className="flex items-center gap-2 text-xs text-[var(--color-muted)] mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-[var(--color-ink)] transition-colors">
              Laman Utama
            </Link>
            <span>/</span>
            <span className="text-[var(--color-ink)] font-medium">Terma &amp; Polisi Pengiklanan</span>
          </nav>

          <div className="mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-slate-700 bg-slate-100 px-3 py-1 rounded-full mb-3">
              <Scale className="w-3.5 h-3.5" />
              Pematuhan Akta 242 (LPPEH / BOVAEA)
            </div>
            <h1 style={{ maxWidth: "none" }} className="font-display text-3xl sm:text-4xl text-[var(--color-ink)] mb-3 max-w-none">
              Terma Penggunaan &amp; Polisi Pengiklanan Hartanah
            </h1>
            <p className="text-sm text-[var(--color-muted)]">
              Kemaskini Terakhir: Disember 2026 · Portal {SITE_CONFIG.name}
            </p>
          </div>

          <div className="space-y-6 mb-16">
            <section className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 space-y-4 text-sm text-[var(--color-ink-2)] leading-relaxed">
              <h2 className="font-display text-xl text-[var(--color-ink)] m-0">
                1. Piawaian Pengiklanan Hartanah Malaysia (Akta 242)
              </h2>
              <p className="m-0">
                Setiap penyenaraian hartanah di {SITE_CONFIG.name} tertakluk kepada garis panduan <strong>Lembaga Penilai, Pentaksir, Ejen Harta Tanah dan Pengurus Harta (LPPEH / BOVAEA)</strong> di bawah <em>Akta Penilai, Pentaksir, Ejen Harta Tanah dan Pengurus Harta 1981 (Akta 242)</em>:
              </p>
              <ul className="list-disc pl-5 space-y-2 m-0">
                <li><strong>Perunding Berdaftar (REN / PEA / REA):</strong> Wajib memaparkan nama penuh, nombor pendaftaran REN/REA yang aktif, serta nama dan nombor pendaftaran firma agensi hartanah berdaftar.</li>
                <li><strong>Kebenaran Bertulis Pemilik:</strong> Semua unit yang diiklankan mestilah mendapat kebenaran pemilik atau persetujuan <em>co-broke</em> yang sah. Iklan palsu (<em>ghost listings</em>) atau harga umpan (<em>bait-and-switch</em>) adalah dilarang sama sekali.</li>
                <li><strong>Ketepatan Maklumat:</strong> Harga, keluasan lantai (sqft), pegangan (<em>Freehold/Leasehold</em>), dan status unit mesti tepat dan dikemas kini segera apabila terjual atau disewakan.</li>
              </ul>
            </section>

            <section className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 space-y-4 text-sm text-[var(--color-ink-2)] leading-relaxed">
              <h2 className="font-display text-xl text-[var(--color-ink)] m-0">
                2. Penafian Kalkulator Kewangan Hartanah
              </h2>
              <p className="m-0">
                Semua keputusan daripada kalkulator di {SITE_CONFIG.name} (Pinjaman &amp; DSR, Kos Beli Rumah, Duti Setem MOT &amp; SRO 2023, Deposit Sewa, Rental Yield, Tenancy Agreement LHDN, dan MRTA/MLTA) adalah <strong>anggaran indikatif bagi tujuan pendidikan dan perancangan awal sahaja</strong>. Kelulusan pinjaman muktamad, kadar faedah sebenar, penilaian pasaran, dan yuran guaman rasmi tertakluk kepada surat tawaran bank, peguam bertauliah, dan ketetapan semasa LHDN.
              </p>
            </section>

            <section className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 space-y-4 text-sm text-[var(--color-ink-2)] leading-relaxed">
              <h2 className="font-display text-xl text-[var(--color-ink)] m-0">
                3. Keselamatan Transaksi &amp; Deposit
              </h2>
              <p className="m-0">
                Pembeli dan penyewa dinasihatkan supaya <strong>tidak membuat sebarang bayaran wang tempahan (booking / earnest deposit) ke akaun peribadi individu yang tidak disahkan</strong>. Semua bayaran tempahan transaksi hartanah hendaklah disalurkan ke Akaun Klien (<em>Client Account</em>) firma agensi hartanah berdaftar (cth: {SITE_CONFIG.agencyName}) atau firma guaman yang dilantik secara rasmi, dengan pengesahan status REN melalui portal rasmi <code>lpeph.gov.my</code>.
              </p>
            </section>
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
