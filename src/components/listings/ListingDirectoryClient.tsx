"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  X,
  MessageCircle,
  Building2,
} from "lucide-react";
import {
  type MarketplaceListing,
  type ListingPurpose,
  type PropertyCategory,
  PROPERTY_TYPE_LABELS,
} from "../../lib/listings/types";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../lib/config";
import type { PlatformAdCampaign } from "../../lib/ads/catalog";
import { PlatformAdSlot } from "../ads/PlatformAdSlot";
import { PropertyCard } from "./PropertyCard";

interface ListingDirectoryClientProps {
  initialListings: MarketplaceListing[];
  defaultPurpose?: ListingPurpose | "all";
  defaultArea?: string;
  defaultQuery?: string;
  defaultMaxPrice?: number;
  isLiveSource: boolean;
  infeedAd?: PlatformAdCampaign | null;
}

export function ListingDirectoryClient({
  initialListings,
  defaultPurpose = "all",
  defaultArea = "all",
  defaultQuery = "",
  defaultMaxPrice = 0,
  isLiveSource,
  infeedAd = null,
}: ListingDirectoryClientProps) {
  const [purpose, setPurpose] = useState<ListingPurpose | "all">(defaultPurpose);
  const [area, setArea] = useState<string>(defaultArea);
  const [propertyType, setPropertyType] = useState<PropertyCategory | "all">("all");
  const [maxPrice, setMaxPrice] = useState<number>(defaultMaxPrice);
  const infeedAds = useMemo(() => (infeedAd ? [infeedAd] : []), [infeedAd]);
  const [minBeds, setMinBeds] = useState<number>(0);
  const [query, setQuery] = useState<string>(defaultQuery);
  const [sort, setSort] = useState<"featured" | "newest" | "price_asc" | "price_desc">("featured");

  const availableAreas = useMemo(() => {
    const set = new Set<string>(SITE_CONFIG.primaryCorridors);
    initialListings.forEach((l) => set.add(l.area));
    return Array.from(set);
  }, [initialListings]);

  const filtered = useMemo(() => {
    let list = [...initialListings];

    if (purpose !== "all") {
      list = list.filter((i) => i.purpose === purpose);
    }
    if (area !== "all") {
      const a = area.toLowerCase();
      list = list.filter(
        (i) =>
          i.area.toLowerCase().includes(a) ||
          i.city.toLowerCase().includes(a) ||
          i.state.toLowerCase().includes(a)
      );
    }
    if (propertyType !== "all") {
      list = list.filter((i) => i.property_type === propertyType);
    }
    if (maxPrice > 0) {
      list = list.filter((i) => i.price_myr <= maxPrice);
    }
    if (minBeds > 0) {
      list = list.filter((i) => i.bedrooms >= minBeds);
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.area.toLowerCase().includes(q) ||
          i.city.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case "price_asc":
        list.sort((a, b) => a.price_myr - b.price_myr);
        break;
      case "price_desc":
        list.sort((a, b) => b.price_myr - a.price_myr);
        break;
      case "newest":
        list.sort((a, b) => b.created_at.localeCompare(a.created_at));
        break;
      case "featured":
      default:
        list.sort((a, b) => {
          if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
          return b.created_at.localeCompare(a.created_at);
        });
        break;
    }

    return list;
  }, [initialListings, purpose, area, propertyType, maxPrice, minBeds, query, sort]);

  const hasFilters =
    purpose !== defaultPurpose ||
    area !== "all" ||
    propertyType !== "all" ||
    maxPrice > 0 ||
    minBeds > 0 ||
    query.trim().length > 0;

  const resetFilters = () => {
    setPurpose(defaultPurpose);
    setArea("all");
    setPropertyType("all");
    setMaxPrice(0);
    setMinBeds(0);
    setQuery("");
    setSort("featured");
  };

  const customRequestWhatsapp = buildDirectWhatsAppUrl(
    `Hai Pasukan NextProp4U, saya sedang mencari hartanah di NextProp4U:\n- Jenis: ${
      purpose === "rent" ? "Sewa" : purpose === "sale" ? "Beli" : "Beli / Sewa"
    }\n- Kawasan: ${area === "all" ? "KL / Selangor" : area}\n- Bajet Maksimum: ${
      maxPrice > 0 ? `RM ${maxPrice.toLocaleString("en-MY")}` : "Fleksibel"
    }\nBoleh cadangkan unit terkini yang disahkan pemilik?`
  );

  return (
    <div className="space-y-8">
      {/* Sample Mode Transparency Banner (Only shown if live Supabase listings table is empty) */}
      {!isLiveSource && (
        <div className="p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <strong>Paparan Profil Koridor Indikatif:</strong> Unit di bawah ialah contoh profil pasaran di koridor utama Lembah Klang. Hubungi kami untuk senarai unit subsale &amp; sewaan terkini yang baru disahkan pemilik minggu ini.
          </div>
          <a
            href={customRequestWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-amber-950 underline whitespace-nowrap"
          >
            Dapatkan Senarai Terkini →
          </a>
        </div>
      )}

      {/* Filter Workbench */}
      <div className="sheet p-5 sm:p-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4">
        {/* Purpose Switch + Search Input */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 grid grid-cols-3 gap-1.5 bg-[var(--color-paper-2)] p-1 rounded-lg border border-[var(--color-rule)]/70">
            {[
              { id: "all", label: "Semua" },
              { id: "sale", label: "Beli" },
              { id: "rent", label: "Sewa" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setPurpose(tab.id as ListingPurpose | "all");
                  setMaxPrice(0);
                }}
                className={`py-2 px-3 rounded-md text-xs font-semibold transition-all ${
                  purpose === tab.id
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 relative">
            <Search className="w-4 h-4 text-[var(--color-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama kondominium, taman, stesen LRT (cth: Setapak, Wangsa Maju, Freehold)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-lg text-[var(--color-ink)] focus:outline-none focus:border-slate-900"
            />
          </div>
        </div>

        {/* Faceted Dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-muted)] mb-1">
              Kawasan / Koridor
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)]"
            >
              <option value="all">Semua Kawasan KL &amp; Selangor</option>
              {availableAreas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-muted)] mb-1">
              Jenis Hartanah
            </label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyCategory | "all")}
              className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)]"
            >
              <option value="all">Semua Jenis</option>
              {(Object.keys(PROPERTY_TYPE_LABELS) as PropertyCategory[]).map((key) => (
                <option key={key} value={key}>
                  {PROPERTY_TYPE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-muted)] mb-1">
              Bajet Maksimum
            </label>
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)]"
            >
              <option value={0}>Tiada Had</option>
              {maxPrice > 0 &&
                !(purpose === "rent"
                  ? [1500, 2000, 3000, 5000]
                  : [400000, 500000, 700000, 1000000]
                ).includes(maxPrice) && (
                  <option value={maxPrice}>
                    ≤ RM {maxPrice.toLocaleString("en-MY")} (Bajet Kalkulator)
                  </option>
                )}
              {purpose === "rent" ? (
                <>
                  <option value={1500}>≤ RM 1,500 / bln</option>
                  <option value={2000}>≤ RM 2,000 / bln</option>
                  <option value={3000}>≤ RM 3,000 / bln</option>
                  <option value={5000}>≤ RM 5,000 / bln</option>
                </>
              ) : (
                <>
                  <option value={400000}>≤ RM 400,000</option>
                  <option value={500000}>≤ RM 500,000 (MOT Percuma)</option>
                  <option value={700000}>≤ RM 700,000</option>
                  <option value={1000000}>≤ RM 1,000,000</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-muted)] mb-1">
              Bilik Tidur
            </label>
            <select
              value={minBeds}
              onChange={(e) => setMinBeds(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)]"
            >
              <option value={0}>Semua</option>
              <option value={2}>2+ Bilik</option>
              <option value={3}>3+ Bilik</option>
              <option value={4}>4+ Bilik</option>
            </select>
          </div>

          <div className="col-span-2 sm:col-span-4 lg:col-span-1">
            <label className="block text-[11px] font-semibold text-[var(--color-muted)] mb-1">
              Susunan
            </label>
            <select
              value={sort}
              onChange={(e) =>
                setSort(
                  e.target.value as "featured" | "newest" | "price_asc" | "price_desc"
                )
              }
              className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)]"
            >
              <option value="featured">Pilihan Utama</option>
              <option value="newest">Terkini</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Filter Status Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--color-rule)]/60 text-xs text-[var(--color-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Memaparkan <strong className="text-[var(--color-ink)]">{filtered.length}</strong> unit hartanah
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline bg-transparent border-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Set Semula Penapis
            </button>
          )}
        </div>
      </div>

      {/* Results Grid (with Dedicated In-Feed Sponsored Ad injected cleanly after Listing #3) */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.slice(0, 3).map((listing) => (
            <PropertyCard key={listing.id} listing={listing} />
          ))}
          {infeedAd && infeedAds.length > 0 && (
            <PlatformAdSlot
              slot="directory_infeed"
              ads={infeedAds}
              isLivePaid={!infeedAd.is_house_preview}
            />
          )}
          {filtered.slice(3).map((listing) => (
            <PropertyCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="sheet p-10 text-center border border-[var(--color-rule)] bg-[var(--color-paper-hi)] space-y-4">
          <Building2 className="w-10 h-10 text-[var(--color-muted)] mx-auto" />
          <h3 className="font-display text-xl text-[var(--color-ink)] m-0">
            Tiada unit yang sepadan dengan penapis ini buat masa ini
          </h3>
          <p className="text-sm text-[var(--color-ink-2)] max-w-lg mx-auto m-0">
            Banyak unit subsale &amp; sewaan baharu di Setapak, Wangsa Maju dan KL belum sempat dimuat naik ke portal. Beritahu bajet anda dan kami carikan unit luar pasaran (*off-market*) secara percuma.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetFilters}
              className="btn btn--quiet text-xs px-5 py-2.5"
            >
              Lihat Semua Unit
            </button>
            <a
              href={customRequestWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary inline-flex items-center gap-2 text-xs px-5 py-2.5"
            >
              <MessageCircle className="w-4 h-4" />
              Minta Carian Unit via WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* Owner CTA Band */}
      <div
        className="rounded-xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
      >
        <div className="space-y-1.5 max-w-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300 block">
            Pemilik Rumah atau Perunding Hartanah Berdaftar (REN)?
          </span>
          <h3 className="font-display text-xl sm:text-2xl text-white m-0 font-normal">
            Ingin Menyenaraikan Hartanah Anda di Portal NextProp4U?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 m-0 leading-relaxed">
            Hantar butiran unit untuk semakan nilai pasaran JPPH percuma, fotografi profesional, dan pemasaran terus kepada pembeli yang telah melepasi semakan kelayakan DSR.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/kalkulator/pinjaman-perumahan"
            className="px-4 py-2.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-colors"
          >
            Kalkulator DSR
          </Link>
          <Link
            href="/publish"
            className="px-5 py-2.5 rounded-md bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2"
          >
            <Building2 className="w-4 h-4" />
            Senaraikan Unit (Percuma)
          </Link>
        </div>
      </div>
    </div>
  );
}
