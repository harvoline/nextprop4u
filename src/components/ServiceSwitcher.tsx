"use client";

import { useRef, useState } from "react";
import Link from "next/link";

type ServiceId = "jual" | "beli" | "sewa";

const SERVICE_KEYS: ServiceId[] = ["jual", "beli", "sewa"];

const SERVICES: Record<
  ServiceId,
  {
    label: string;
    title: string;
    summary: string;
    checklist: string[];
    image: string;
    width: number;
    height: number;
    alt: string;
    ctaLabel: string;
    ctaHref: string;
  }
> = {
  jual: {
    label: "Pemilik & Jualan",
    title: "Senaraikan hartanah anda terus kepada pembeli yang sudah menyemak kelayakan bank",
    summary:
      "Semak julat nilai pasaran koridor, terbitkan unit secara percuma, atau lonjakkan capaian melalui Pas Spotlight & ruang tajaan NextProp4U.",
    checklist: [
      "Semak anggaran julat nilai pasaran JPPH & sewaan koridor secara percuma",
      "Terbitkan penyenaraian secara terus melalui wizard /publish dan urus dari /akaun",
      "Unit dipadankan secara automatik kepada pembeli yang menggunakan kalkulator DSR",
      "Pilihan pengurusan penuh bersama rangkaian Perunding Hartanah Berdaftar",
    ],
    image: "/images/mandate-keys-floorplan.jpg",
    width: 1600,
    height: 1194,
    alt: "Pelan lantai kediaman bersama kunci rumah dan dokumen urusan",
    ctaLabel: "Semak Nilai & Senaraikan Unit",
    ctaHref: "/semak-nilai-rumah",
  },
  beli: {
    label: "Pembeli Rumah",
    title: "Bandingkan hartanah keluarga, kondominium & projek baharu lengkap kiraan kos",
    summary:
      "Setiap unit di NextProp4U dilengkapi simulasi ansuran bulanan, gaji minimum DSR 60%, duti setem MOT dan kos guaman SRO 2023.",
    checklist: [
      "Kira had kelayakan pinjaman (DSR) serta pengecualian 100% MOT rumah pertama ≤ RM500k",
      "Akses pilihan unit subsale disahkan dan pelancaran projek baharu di KL & Selangor",
      "Bandingkan MRTA/MRTT vs MLTA/MLTT serta pilihan Zero Moving Cost secara telus",
      "Hubungi penyenarai unit atau pasukan konsultasi terus melalui WhatsApp",
    ],
    image: "/images/klang-courtyard-living.jpg",
    width: 1600,
    height: 1194,
    alt: "Ruang tamu kediaman moden bertanah di kawasan Lembah Klang",
    ctaLabel: "Terokai Senarai Hartanah",
    ctaHref: "/hartanah",
  },
  sewa: {
    label: "Penyewa & Pelabur",
    title: "Cari rumah sewa berhampiran transit & kira kos masuk 2+1+0.5 dengan tepat",
    summary:
      "Direktori sewaan koridor LRT/MRT lengkap dengan kalkulator deposit sewa, duti setem LHDN Tenancy Agreement dan kiraan Rental Yield pelaburan.",
    checklist: [
      "Semak pecahan tepat deposit sekuriti, sewa pendahuluan, utiliti & stamping LHDN",
      "Bandingkan Gross & Net Rental Yield serta aliran tunai bulanan unit pelaburan",
      "Terokai unit sewaan terpilih mengikut koridor Setapak, Wangsa Maju, Ampang & Cheras",
      "Urus penyenaraian unit sewa anda sendiri terus melalui papan pemuka /akaun",
    ],
    image: "/images/shah-alam-condo-interior.jpg",
    width: 1600,
    height: 1194,
    alt: "Ruang tamu dan balkoni kondominium moden di Kuala Lumpur dan Selangor",
    ctaLabel: "Lihat Unit Sewa Tersedia",
    ctaHref: "/sewa",
  },
};

export function ServiceSwitcher() {
  const [active, setActive] = useState<ServiceId>("beli");
  const tabRefs = useRef<Partial<Record<ServiceId, HTMLButtonElement | null>>>({});
  const current = SERVICES[active];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % SERVICE_KEYS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + SERVICE_KEYS.length) % SERVICE_KEYS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = SERVICE_KEYS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextKey = SERVICE_KEYS[nextIdx];
      setActive(nextKey);
      tabRefs.current[nextKey]?.focus();
    }
  };

  return (
    <section
      id="servis"
      className="studio-section section-rule-top"
      aria-labelledby="heading-khidmat"
    >
      <div className="container">
        <div className="section-head-split" data-reveal>
          <h2 id="heading-khidmat">Satu Platform Untuk Setiap Peringkat Hartanah</h2>
          <p className="lead">
            Sama ada anda keluarga muda mencari rumah pertama, eksekutif korporat, pemilik rumah atau pelabur — semua alat &amp; penyenaraian tersedia di satu tempat.
          </p>
        </div>

        <div data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          <div className="seg-bar" role="tablist" aria-label="Pilih skop platform hartanah">
            {SERVICE_KEYS.map((id, idx) => (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                id={`service-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={active === id}
                aria-controls="service-tabpanel"
                tabIndex={active === id ? 0 : -1}
                className="seg-btn"
                onClick={() => setActive(id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                {SERVICES[id].label}
              </button>
            ))}
          </div>

          <div
            id="service-tabpanel"
            role="tabpanel"
            aria-labelledby={`service-tab-${active}`}
            className="sheet dossier-panel"
          >
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="font-display text-[var(--text-2xl)] text-[var(--color-ink)] leading-[1.12] max-w-none">
                  {current.title}
                </h3>
                <p className="mt-3 text-base text-[var(--color-ink-2)] max-w-[54ch]">
                  {current.summary}
                </p>

                <ul className="dossier-list">
                  {current.checklist.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <Link href={current.ctaHref} className="btn btn--primary w-full sm:w-auto">
                  {current.ctaLabel}
                </Link>
              </div>
            </div>

            <div className="dossier-plate-wrap">
              <figure
                className="dossier-plate"
                data-slot="service"
                data-alt={current.alt}
              >
                <img
                  src={current.image}
                  width={current.width}
                  height={current.height}
                  alt={current.alt}
                />
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
