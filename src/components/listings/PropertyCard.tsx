import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  Bath,
  Car,
  Maximize2,
  MapPin,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import {
  type MarketplaceListing,
  PROPERTY_TYPE_LABELS,
  formatPriceMyr,
  formatPsf,
  estimateMonthlyMortgage,
  estimateMoveInDeposit,
} from "../../lib/listings/types";

export function PropertyCard({ listing }: { listing: MarketplaceListing }) {
  const isRent = listing.purpose === "rent";
  const psf = !isRent ? formatPsf(listing.price_myr, listing.sqft) : null;
  const estMonthly = !isRent ? estimateMonthlyMortgage(listing.price_myr) : 0;
  const estDeposit = isRent ? estimateMoveInDeposit(listing.price_myr) : null;

  return (
    <article className="group sheet overflow-hidden border border-[var(--color-rule)]/80 hover:border-slate-400 transition-all duration-200 flex flex-col justify-between bg-[var(--color-paper-hi)]">
      <div>
        {/* Image Header */}
        <Link
          href={`/hartanah/${listing.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-900"
        >
          <Image
            src={listing.cover_image_url}
            alt={listing.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider shadow-sm ${
                  isRent
                    ? "bg-teal-700 text-white"
                    : "bg-slate-900/90 text-white"
                }`}
              >
                {isRent ? "Untuk Disewa" : "Untuk Dijual"}
              </span>
              {listing.is_featured && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm">
                  <Sparkles className="w-3 h-3" />
                  Pilihan
                </span>
              )}
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/90 text-slate-900 backdrop-blur-sm">
              {listing.tenure}
            </span>
          </div>

          {/* Bottom Price Overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
            <div>
              <div className="font-display text-xl sm:text-2xl font-medium leading-none tabular-nums">
                {formatPriceMyr(listing.price_myr, listing.purpose)}
              </div>
              {psf && (
                <div className="text-[11px] text-slate-200 mt-1 tabular-nums">
                  {psf}
                </div>
              )}
            </div>
            {listing.is_sample && (
              <span className="px-2 py-0.5 rounded bg-white/20 backdrop-blur-sm text-[10px] text-white border border-white/25">
                Profil Koridor
              </span>
            )}
          </div>
        </Link>

        {/* Card Body */}
        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-1 font-medium text-[var(--color-ink-2)]">
              <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              {listing.area}, {listing.state}
            </span>
            <span className="truncate">
              {PROPERTY_TYPE_LABELS[listing.property_type]}
            </span>
          </div>

          <Link href={`/hartanah/${listing.slug}`} className="block">
            <h3 className="font-display text-base sm:text-lg font-medium text-[var(--color-ink)] group-hover:text-teal-800 transition-colors leading-snug line-clamp-2 m-0">
              {listing.title}
            </h3>
          </Link>

          {/* Specs Bar */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--color-ink-2)] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-[var(--color-muted)]" />
              {listing.bedrooms} Bilik
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bath className="w-3.5 h-3.5 text-[var(--color-muted)]" />
              {listing.bathrooms} Bilik Air
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-[var(--color-muted)]" />
              {listing.parking} Parkir
            </span>
            {listing.sqft && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Maximize2 className="w-3.5 h-3.5 text-[var(--color-muted)]" />
                {listing.sqft.toLocaleString("en-MY")} kps
              </span>
            )}
          </div>

          {/* Embedded Financial Readiness Strip (NextProp4U Moat) */}
          <div className="p-2.5 rounded-md bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70 text-[11px] text-[var(--color-ink-2)] flex items-center justify-between gap-2">
            {isRent && estDeposit ? (
              <>
                <span>Anggaran Masuk (2+1+0.5):</span>
                <strong className="text-[var(--color-ink)] tabular-nums">
                  ~RM {Math.round(estDeposit.totalMoveIn).toLocaleString("en-MY")}
                </strong>
              </>
            ) : (
              <>
                <span>Anggaran Ansuran (90%, 35 thn):</span>
                <strong className="text-[var(--color-ink)] tabular-nums">
                  ~RM {Math.round(estMonthly).toLocaleString("en-MY")}/bln
                </strong>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer: LPPEH Attribution & CTA */}
      <div className="px-5 py-3.5 border-t border-[var(--color-rule)]/60 bg-[var(--color-paper)]/60 flex items-center justify-between gap-2 text-xs">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-ink)] truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{listing.agency_name}</span>
          </div>
          {listing.agent_ren_no && (
            <div className="text-[10px] text-[var(--color-muted)] truncate">
              {listing.agent_name} · {listing.agent_ren_no}
            </div>
          )}
        </div>
        <Link
          href={`/hartanah/${listing.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0"
        >
          Lihat Unit
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
}
