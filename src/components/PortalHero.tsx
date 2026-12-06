"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  MapPin,
  Calculator,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { KLANG_VALLEY_CORRIDORS } from "../lib/listings/corridors";

export function PortalHero({
  generalWhatsappUrl,
  totalListings,
}: {
  generalWhatsappUrl: string;
  totalListings: number;
}) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<"sale" | "rent">("sale");
  const [area, setArea] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState<string>("0");
  const [q, setQ] = useState<string>("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("purpose", purpose);
    if (area !== "all") params.set("area", area);
    if (maxPrice !== "0") params.set("max_price", maxPrice);
    if (q.trim()) params.set("q", q.trim());
    router.push(`/hartanah?${params.toString()}`);
  };

  return (
    <section className="studio-section--paper pt-10 pb-12 md:pt-14 md:pb-16 border-b border-[var(--color-rule)]/70">
      <div className="container">
        <div
          className="rounded-2xl p-6 sm:p-10 lg:p-12 text-white shadow-xl relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 52%, #020617 100%)",
          }}
        >
          {/* Subtle architectural accent */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-20 blur-3xl"
            style={{ background: "radial-gradient(circle, #14b8a6 0%, transparent 70%)" }}
          />

          <div className="relative z-10 max-w-4xl space-y-6">
            {/* Top Trust Pill */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
                Portal Hartanah Lembah Klang · Patuh LPPEH
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200">
                {totalListings}+ Profil Hartanah &amp; 7 Kalkulator Kewangan Percuma
              </span>
            </div>

            {/* Headline */}
            <div className="space-y-3">
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "var(--text-display-s)",
                  lineHeight: 1.06,
                  letterSpacing: "var(--tracking-display)",
                  fontWeight: 400,
                  maxWidth: "none",
                }}
                className="text-white m-0 max-w-none"
              >
                Cari Hartanah Disahkan di KL &amp; Selangor — Kira Kelayakan Loan Serta-Merta
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed m-0">
                Terokai kondominium, rumah teres subsale dan unit sewaan di Setapak, Wangsa Maju, Gombak, Melawati, Ampang &amp; seluruh Lembah Klang lengkap dengan anggaran ansuran DSR, duti setem MOT dan deposit sewa 2+1+0.5.
              </p>
            </div>

            {/* Property Search Bar Workbench */}
            <form
              onSubmit={handleSearch}
              className="p-3 sm:p-4 rounded-xl bg-white text-[var(--color-ink)] shadow-2xl space-y-3"
            >
              {/* Buy / Rent Tabs */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPurpose("sale");
                      setMaxPrice("0");
                    }}
                    className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer border-0 ${
                      purpose === "sale"
                        ? "bg-slate-900 text-white"
                        : "bg-transparent text-slate-700 hover:text-slate-950"
                    }`}
                  >
                    Beli Hartanah
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPurpose("rent");
                      setMaxPrice("0");
                    }}
                    className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer border-0 ${
                      purpose === "rent"
                        ? "bg-teal-700 text-white"
                        : "bg-transparent text-slate-700 hover:text-slate-950"
                    }`}
                  >
                    Sewa Rumah
                  </button>
                </div>

                <Link
                  href="/kalkulator/pinjaman-perumahan"
                  className="text-xs font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  Belum pasti bajet? Semak DSR dahulu →
                </Link>
              </div>

              {/* Search Inputs Row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Nama residensi, taman, LRT, Freehold..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    aria-label="Pilih Kawasan"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-slate-50 text-slate-900"
                  >
                    <option value="all">Semua Kawasan KL &amp; Selangor</option>
                    {KLANG_VALLEY_CORRIDORS.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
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

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full h-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border-0"
                  >
                    <span>Cari</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </form>

            {/* Quick Corridor Links + Direct WhatsApp Preserved */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-400 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  Koridor Utama:
                </span>
                {KLANG_VALLEY_CORRIDORS.slice(0, 5).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/hartanah/kawasan/${c.slug}`}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>

              <a
                href={generalWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Konsultasi Terus WhatsApp (+6011-5868 3907)
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
