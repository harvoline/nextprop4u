import Link from "next/link";
import { SITE_CONFIG } from "../lib/config";

interface PhotoCredit {
  label: string;
  license: string;
}

export function MastFooter({
  whatsappUrl,
  credits = [],
}: {
  whatsappUrl: string;
  credits?: PhotoCredit[];
}) {
  return (
    <footer className="mast-footer studio-proof" aria-label="Maklumat penutup portal">
      <div className="container">
        <div className="mast-wordmark" data-reveal>
          NextProp4U
        </div>

        <div className="mast-meta-grid">
          <div className="space-y-1">
            <p className="font-display text-xl text-[var(--color-ink)]">
              {SITE_CONFIG.name} — {SITE_CONFIG.tagline}
            </p>
            <p className="text-sm text-[var(--color-ink-2)]">
              Platform carian hartanah subsale, sewaan, projek baharu &amp; rangkaian pengiklanan hartanah Malaysia.
            </p>
            <p className="text-sm text-[var(--color-muted)]">
              Liputan Utama: Setapak, Wangsa Maju, Gombak, Taman Melawati, Ampang, Cheras &amp; seluruh Lembah Klang.
            </p>
          </div>

          <nav className="mast-links" aria-label="Pautan pantas penutup">
            <Link href="/hartanah">Senarai Hartanah</Link>
            <Link href="/sewa">Rumah Sewa</Link>
            <Link href="/projek-baru">Projek Baharu</Link>
            <Link href="/semak-nilai-rumah">Semak Nilai Rumah (JPPH)</Link>
            <Link href="/publish">Senaraikan Unit (Percuma)</Link>
            <Link href="/akaun">Akaun &amp; Urus Iklan</Link>
            <Link href="/iklan">Pakej Iklan &amp; Tajaan</Link>
            <Link href="/cobroke">Rangkaian Co-Broke</Link>
            <Link href="/hartanah/kawasan/setapak">Hartanah Setapak</Link>
            <Link href="/hartanah/kawasan/wangsa-maju">Hartanah Wangsa Maju</Link>
            <Link href="/kalkulator">Koleksi 7 Kalkulator</Link>
            <Link href="/kalkulator/pinjaman-perumahan">Kalkulator Pinjaman &amp; DSR</Link>
            <Link href="/kalkulator/kos-beli-rumah">Kos Beli Rumah</Link>
            <Link href="/kalkulator/mrta-mlta">MRTA/MRTT vs MLTA/MLTT</Link>
            <Link href="/privasi">Dasar Privasi (PDPA 2024)</Link>
            <Link href="/terma">Terma &amp; Polisi LPPEH</Link>
            <a href={`tel:+${SITE_CONFIG.whatsappNumber}`}>{SITE_CONFIG.phoneDisplay}</a>
            <a href={whatsappUrl}>Sokongan WhatsApp</a>
          </nav>
        </div>

        <div className="mast-legal">
          <p>
            NextProp4U beroperasi sebagai platform penyenaraian hartanah dan alat kalkulator kewangan. Setiap penyenaraian perunding hartanah memaparkan nombor pendaftaran REN/PEA/REA dan firma masing-masing selaras dengan Akta 242 (LPPEH).
          </p>
          <p className="text-xs text-[var(--color-muted)]">
            Hak Cipta © 2026 {SITE_CONFIG.name}. Semua hak terpelihara.
          </p>
          {credits.length > 0 && (
            <p className="mast-credits" data-credits="true">
              Kredit Foto:{" "}
              {credits.map((c, i) => (
                <span key={c.label}>
                  {i > 0 ? ", " : ""}
                  {c.label} ({c.license})
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
