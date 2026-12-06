"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  MapPin,
  BedDouble,
  Maximize2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  type ListingPurpose,
  type MarketplaceListing,
  formatPriceMyr,
} from "../../lib/listings/types";

interface MatchingListingsStripProps {
  purpose: ListingPurpose;
  budgetMyr: number;
  title?: string;
}

export function MatchingListingsStrip({
  purpose,
  budgetMyr,
  title,
}: MatchingListingsStripProps) {
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [buffered, setBuffered] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const safeBudget = Number.isFinite(budgetMyr) && budgetMyr > 0 ? Math.round(budgetMyr) : 0;

  useEffect(() => {
    if (safeBudget <= 0) {
      setListings([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/listings/match?purpose=${purpose}&max_price=${safeBudget}&limit=3`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const json = (await res.json()) as {
          listings?: MarketplaceListing[];
          buffered?: boolean;
        };
        setListings(json.listings || []);
        setBuffered(Boolean(json.buffered));
        setLoaded(true);
      } catch {
        // Ignore abort / transient network errors
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [purpose, safeBudget]);

  if (!loaded || listings.length === 0) return null;

  const effectiveMaxPrice = buffered ? Math.round(safeBudget * 1.15) : safeBudget;
  const browseHref = `/hartanah?purpose=${purpose}&max_price=${effectiveMaxPrice}`;
  const heading =
    title ||
    (purpose === "rent"
      ? `Unit Sewa Padanan Sekitar RM ${safeBudget.toLocaleString("en-MY")}/bln`
      : `Hartanah Padanan Dalam Bajet RM ${safeBudget.toLocaleString("en-MY")}`);

  return (
    <div className="mt-10 pt-8 border-t border-[var(--color-rule)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-teal-700" />
            Padanan Automatik Mengikut Kiraan Anda
          </div>
          <h3 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
            {heading}
          </h3>
          {buffered && (
            <p className="text-xs text-[var(--color-muted)] mt-1 m-0">
              Memaparkan unit hampir dengan bajet kiraan anda (±15%).
            </p>
          )}
        </div>
        <Link
          href={browseHref}
          className="text-xs font-semibold text-teal-800 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
        >
          Lihat Semua Unit Sepadan
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {listings.map((item) => (
          <Link
            key={item.id}
            href={`/hartanah/${item.slug}`}
            className="group sheet overflow-hidden border border-[var(--color-rule)]/80 hover:border-slate-500 transition-all bg-[var(--color-paper-hi)] flex flex-col justify-between block"
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                <Image
                  src={item.cover_image_url}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                  <span className="font-display text-lg font-medium tabular-nums">
                    {formatPriceMyr(item.price_myr, item.purpose)}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/20 backdrop-blur-sm">
                    {item.tenure}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <div className="text-[11px] text-teal-800 font-medium inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {item.area}, {item.state}
                </div>
                <h4 className="font-display text-sm font-medium text-[var(--color-ink)] group-hover:text-teal-800 transition-colors line-clamp-2 m-0 leading-snug">
                  {item.title}
                </h4>
                <div className="flex items-center gap-3 text-[11px] text-[var(--color-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="w-3 h-3" />
                    {item.bedrooms} Bilik
                  </span>
                  {item.sqft && (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Maximize2 className="w-3 h-3" />
                      {item.sqft.toLocaleString("en-MY")} kps
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="px-4 py-2.5 border-t border-[var(--color-rule)]/60 flex items-center justify-between text-[11px] text-[var(--color-ink-2)] bg-[var(--color-paper)]/50">
              <span className="inline-flex items-center gap-1 truncate">
                <Building2 className="w-3 h-3 text-teal-700 shrink-0" />
                {item.agency_name}
              </span>
              <span className="font-semibold text-teal-800 whitespace-nowrap">
                Semak Unit →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
