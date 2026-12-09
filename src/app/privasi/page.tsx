import type { Metadata } from "next";
import Link from "next/link";
import { StudioNavbar } from "../../components/StudioNavbar";
import { MastFooter } from "../../components/MastFooter";
import { RevealObserver } from "../../components/RevealObserver";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../lib/config";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Dasar Privasi & Notis PDPA 2024 | NextProp4U",
  description:
    "Notis Perlindungan Data Peribadi (PDPA 2010 & Akta Pindaan 2024) dwibahasa bagi portal hartanah dan kalkulator kewangan NextProp4U.",
  alternates: {
    canonical: "https://nextprop4u.com/privasi",
  },
};

export default function PrivacyPage() {
  const generalWhatsappUrl = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya mempunyai pertanyaan mengenai Dasar Privasi / PDPA NextProp4U."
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
            <span className="text-[var(--color-ink)] font-medium">Dasar Privasi &amp; PDPA</span>
          </nav>

          <div className="mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              Akta Perlindungan Data Peribadi 2010 (Pindaan 2024)
            </div>
            <h1 style={{ maxWidth: "none" }} className="font-display text-3xl sm:text-4xl text-[var(--color-ink)] mb-3 max-w-none">
              Dasar Privasi &amp; Notis PDPA / Privacy Policy
            </h1>
            <p className="text-sm text-[var(--color-muted)]">
              Kemaskini Terakhir: Disember 2026 · Pengawal Data (Data Controller): {SITE_CONFIG.name} ({SITE_CONFIG.defaultAgentName})
            </p>
          </div>

          <div className="space-y-6 mb-16">
            <section className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 space-y-4 text-sm text-[var(--color-ink-2)] leading-relaxed">
              <h2 className="font-display text-xl text-[var(--color-ink)] m-0">
                1. Pengawal Data &amp; Skop (Data Controller)
              </h2>
              <p className="m-0">
                Notis ini dikeluarkan selaras dengan <strong>Akta Perlindungan Data Peribadi 2010 (Akta 709)</strong> termasuk <strong>Akta Perlindungan Data Peribadi (Pindaan) 2024</strong>. {SITE_CONFIG.name} bertindak sebagai <strong>Pengawal Data (Data Controller)</strong> ke atas data peribadi yang anda serahkan secara sukarela melalui borang pertanyaan hartanah, pautan WhatsApp, kalkulator kewangan, atau permohonan penyenaraian unit.
              </p>
              <p className="m-0 text-xs text-[var(--color-muted)]">
                <em>English Summary:</em> This notice is issued pursuant to Malaysia&apos;s Personal Data Protection Act 2010 (as amended in 2024). NextProp4U acts as the Data Controller for personal data voluntarily submitted via inquiry forms, WhatsApp attribution links, calculators, or property listing submissions.
              </p>
            </section>

            <section className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 space-y-4 text-sm text-[var(--color-ink-2)] leading-relaxed">
              <h2 className="font-display text-xl text-[var(--color-ink)] m-0">
                2. Data Yang Dikumpul &amp; Tujuan Pemprosesan
              </h2>
              <ul className="list-disc pl-5 space-y-2 m-0">
                <li><strong>Maklumat Hubungan:</strong> Nama, nombor telefon/WhatsApp, alamat e-mel, dan julat bajet atau kriteria carian hartanah.</li>
                <li><strong>Data Teknikal &amp; Atribusi:</strong> Parameter kempen iklan (UTM, GCLID, FBCLID), halaman unit yang dilihat, dan rekod persetujuan masa nyata (timestamp) untuk pengukuran prestasi portal.</li>
                <li><strong>Tujuan:</strong> Menghubungi anda bagi temujanji lawatan tapak (<em>viewing</em>), semakan kelayakan pinjaman indikatif, pengesahan identiti pemilik/ejen (REN), serta menambah baik kualiti perkhidmatan portal.</li>
                <li><strong>Tiada Jualan Data:</strong> NextProp4U <strong>tidak pernah menjual atau menyewakan</strong> data peribadi anda kepada mana-mana pihak ketiga.</li>
              </ul>
            </section>

            <section className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 space-y-4 text-sm text-[var(--color-ink-2)] leading-relaxed">
              <h2 className="font-display text-xl text-[var(--color-ink)] m-0">
                3. Pemproses Data, Keselamatan &amp; Tempoh Simpanan
              </h2>
              <p className="m-0">
                Data disimpan menggunakan infrastruktur awan yang disulitkan (Supabase PostgreSQL dengan Kawalan Akses Peringkat Baris / RLS dan Cloudflare). Kami hanya menyimpan data pertanyaan selama <strong>maksimum 24 bulan</strong> atau sehingga anda memohon pemadaman. Sekiranya berlaku insiden pelanggaran data yang berisiko menyebabkan kemudaratan ketara, kami mematuhi protokol pemberitahuan <strong>72 jam kepada Pesuruhjaya Perlindungan Data Peribadi (JPDP)</strong> dan makluman kepada individu terkesan.
              </p>
            </section>

            <section className="sheet p-6 sm:p-8 border border-[var(--color-rule)]/70 space-y-4 text-sm text-[var(--color-ink-2)] leading-relaxed">
              <h2 className="font-display text-xl text-[var(--color-ink)] m-0">
                4. Hak Anda (Akses, Pembetulan, Kemudahalihan &amp; Tarik Balik Persetujuan)
              </h2>
              <p className="m-0">
                Di bawah PDPA 2024, anda berhak pada bila-bila masa untuk: (a) meminta akses atau pembetulan data peribadi anda, (b) meminta pemindahan data (<em>data portability</em>), atau (c) membantah pemprosesan bagi tujuan pemasaran langsung.
              </p>
              <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70 text-xs space-y-1">
                <div><strong>Pegawai Privasi / Pengawal Data:</strong> {SITE_CONFIG.defaultAgentName} ({SITE_CONFIG.name})</div>
                <div><strong>E-mel Rasmi:</strong> {SITE_CONFIG.contactEmail}</div>
                <div><strong>Telefon / WhatsApp:</strong> {SITE_CONFIG.phoneDisplay}</div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <MastFooter whatsappUrl={generalWhatsappUrl} />
    </div>
  );
}
