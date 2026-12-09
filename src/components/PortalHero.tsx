"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  MapPin,
  Calculator,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Building2,
} from "lucide-react";
import { KLANG_VALLEY_CORRIDORS } from "../lib/listings/corridors";

const HERO_MOSAIC_CARDS = [
  {
    src: "/images/hero-malay-family.jpg",
    alt: "Keluarga muda Malaysia di ruang tamu kondominium moden bercahaya semula jadi",
    tag: "Keluarga Muda",
    caption: "Kondominium & Kediaman Selesa",
  },
  {
    src: "/images/hero-corporate-kl.jpg",
    alt: "Profesional korporat Malaysia meninjau hartanah menghadap latar langit Kuala Lumpur",
    tag: "Korporat & Pelabur",
    caption: "Pelaburan & Hartanah Bandar KL",
  },
  {
    src: "/images/hero-family-landed.jpg",
    alt: "Keluarga pelbagai generasi Malaysia bersantai di rumah teres moden dua tingkat",
    tag: "Pelbagai Generasi",
    caption: "Rumah Teres & Bertanah Luas",
  },
  {
    src: "/images/hero-first-home.jpg",
    alt: "Pasangan pembeli rumah pertama Malaysia memegang kunci di balkoni kediaman baharu",
    tag: "Rumah Pertama",
    caption: "Semak DSR & Pengecualian MOT",
  },
];

export function PortalHero({ totalListings }: { totalListings: number }) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<"sale" | "rent" | "new_launch">("sale");
  const [area, setArea] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState<string>("0");
  const [q, setQ] = useState<string>("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (purpose === "new_launch") {
      router.push("/projek-baru");
      return;
    }
    const params = new URLSearchParams();
    params.set("purpose", purpose);
    if (area !== "all") params.set("area", area);
    if (maxPrice !== "0") params.set("max_price", maxPrice);
    if (q.trim()) params.set("q", q.trim());
    router.push(purpose === "rent" ? `/sewa?${params.toString()}` : `/hartanah?${params.toString()}`);
  };

  return (
    <section className="studio-section--paper pt-8 pb-10 md:pt-12 md:pb-14 border-b border-[var(--color-rule)]/70">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Editorial Headline + Floating Search Workbench */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-900 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                Portal Hartanah Malaysia · Patuh LPPEH
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[var(--color-ink-2)] font-medium">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                {totalListings}+ Unit Aktif &amp; 7 Kalkulator Percuma
              </span>
            </div>

            <div className="space-y-3">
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
                className="m-0 max-w-none"
              >
                Rumah Impian Untuk Setiap Keluarga &amp; Profesional Malaysia
              </h1>
              <p className="text-sm sm:text-base text-[var(--color-ink-2)] max-w-2xl leading-relaxed m-0">
                Daripada kondominium pertama pasangan muda dan kediaman korporat di pusat bandar hingga rumah bertanah keluarga — cari unit disahkan serta kira kelayakan pinjaman DSR, kos MOT dan deposit sewa terus di satu platform.
              </p>
            </div>

            {/* Elevated Search Workbench */}
            <form
              onSubmit={handleSearch}
              className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--color-rule)] shadow-xl space-y-3.5"
            >
              {/* Tabs */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  {[
                    { id: "sale", label: "Beli", activeCls: "bg-slate-900 text-white" },
                    { id: "rent", label: "Sewa", activeCls: "bg-teal-700 text-white" },
                    { id: "new_launch", label: "Projek Baru", activeCls: "bg-amber-600 text-white" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={purpose === tab.id}
                      onClick={() => {
                        setPurpose(tab.id as "sale" | "rent" | "new_launch");
                        setMaxPrice("0");
                      }}
                      className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer border-0 ${
                        purpose === tab.id
                          ? tab.activeCls
                          : "bg-transparent text-slate-700 hover:text-slate-950"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <Link
                  href="/kalkulator/pinjaman-perumahan"
                  className="text-xs font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  Semak bajet DSR dahulu →
                </Link>
              </div>

              {/* Search Fields */}
              {purpose === "new_launch" ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80">
                  <p className="text-xs sm:text-sm text-amber-950 m-0 leading-relaxed">
                    Terokai senarai projek perumahan baharu terus daripada pemaju dengan pakej rebat, SPA percuma dan semakan kelayakan DSR.
                  </p>
                  <button
                    type="submit"
                    className="py-2.5 px-5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer border-0 shrink-0"
                  >
                    <span>Lihat Projek Baru</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5 relative">
                    <Search
                      aria-hidden="true"
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                    <input
                      type="text"
                      aria-label="Carian hartanah"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Nama condo, taman, LRT, Freehold..."
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      aria-label="Pilih Kawasan"
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-slate-50 text-slate-900"
                    >
                      <option value="all">Semua Kawasan</option>
                      {KLANG_VALLEY_CORRIDORS.map((c) => (
                        <option key={c.slug} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <select
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      aria-label="Bajet Maksimum"
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-slate-50 text-slate-900"
                    >
                      <option value="0">Semua Harga</option>
                      {purpose === "rent" ? (
                        <>
                          <option value="1500">≤ RM 1,500</option>
                          <option value="2000">≤ RM 2,000</option>
                          <option value="3000">≤ RM 3,000</option>
                        </>
                      ) : (
                        <>
                          <option value="400000">≤ RM 400k</option>
                          <option value="500000">≤ RM 500k</option>
                          <option value="700000">≤ RM 700k</option>
                          <option value="1000000">≤ RM 1M</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full h-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border-0"
                    >
                      <span>Cari</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </form>

            {/* Quick Corridors + Owner/Advertiser Action Links */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[var(--color-muted)] inline-flex items-center gap-1 mr-1">
                  <MapPin className="w-3.5 h-3.5 text-teal-700" />
                  Koridor Popular:
                </span>
                {KLANG_VALLEY_CORRIDORS.slice(0, 5).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/hartanah/kawasan/${c.slug}`}
                    className="px-2.5 py-1 rounded-full bg-[var(--color-paper-hi)] border border-[var(--color-rule)] hover:border-slate-900 text-[var(--color-ink)] transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs">
                <Link
                  href="/publish"
                  className="font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  Senaraikan Unit Percuma
                </Link>
                <span className="text-[var(--color-rule)]">|</span>
                <Link
                  href="/akaun"
                  className="font-semibold text-[var(--color-ink)] hover:underline"
                >
                  Urus Iklan Saya
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Multicultural Malaysian Family & Corporate Lifestyle Mosaic */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {HERO_MOSAIC_CARDS.map((card, idx) => (
                <figure
                  key={card.src}
                  className={`relative rounded-2xl overflow-hidden shadow-lg border border-[var(--color-rule)]/70 bg-slate-900 m-0 group ${
                    idx === 1 || idx === 2 ? "aspect-[4/4.3]" : "aspect-[4/3.6]"
                  } ${idx === 1 ? "sm:translate-y-3" : ""} ${idx === 2 ? "sm:-translate-y-3" : ""}`}
                >
                  <Image
                    src={card.src}
                    alt={card.alt}
                    fill
                    priority={idx < 2}
                    sizes="(max-width: 1024px) 48vw, 22vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                  <figcaption className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider bg-white/20 backdrop-blur-sm text-white border border-white/20 mb-1">
                      {card.tag}
                    </span>
                    <div className="text-[11px] sm:text-xs font-medium leading-tight text-slate-100">
                      {card.caption}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
