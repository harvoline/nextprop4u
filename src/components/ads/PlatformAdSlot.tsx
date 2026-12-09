"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Megaphone, Sparkles, ExternalLink } from "lucide-react";
import type { AdSlotKey, PlatformAdCampaign } from "../../lib/ads/catalog";

interface PlatformAdSlotProps {
  slot: AdSlotKey;
  ads: PlatformAdCampaign[];
  isLivePaid?: boolean;
}

function getAdHref(ad: PlatformAdCampaign): {
  href: string;
  external: boolean;
  useNativeAnchor: boolean;
} {
  const trimmedTarget = (ad.target_url || "").trim();
  const isExternal = !trimmedTarget.startsWith("/");
  if (ad.is_house_preview) {
    return {
      href: trimmedTarget || "/iklan#ruang-tajaan",
      external: isExternal,
      useNativeAnchor: isExternal,
    };
  }
  // Always use a native <a> for tracked click redirects so Next.js <Link> prefetch never inflates click counts
  return {
    href: `/api/ads/click/${ad.id}`,
    external: isExternal,
    useNativeAnchor: true,
  };
}

function AdActionLink({
  ad,
  className,
  iconSize = "w-3.5 h-3.5",
}: {
  ad: PlatformAdCampaign;
  className: string;
  iconSize?: string;
}) {
  const link = getAdHref(ad);
  const Icon = link.external ? ExternalLink : ArrowRight;

  if (link.useNativeAnchor) {
    return (
      <a
        href={link.href}
        target={link.external ? "_blank" : undefined}
        rel={link.external ? "noopener noreferrer sponsored" : "sponsored"}
        className={className}
      >
        <span>{ad.cta_label}</span>
        <Icon className={iconSize} />
      </a>
    );
  }

  return (
    <Link href={link.href} className={className}>
      <span>{ad.cta_label}</span>
      <Icon className={iconSize} />
    </Link>
  );
}

export function PlatformAdSlot({ slot, ads, isLivePaid = false }: PlatformAdSlotProps) {
  const sentIdsRef = useRef<Set<string>>(new Set());

  const visibleAds = slot === "home_showcase" ? ads.slice(0, 3) : ads.slice(0, 1);
  const visibleLiveKey = visibleAds
    .filter((a) => !a.is_house_preview)
    .map((a) => a.id)
    .join(",");

  useEffect(() => {
    if (!visibleLiveKey) return;
    const unsent = visibleLiveKey
      .split(",")
      .filter((id) => id && !sentIdsRef.current.has(id));
    if (unsent.length === 0) return;

    unsent.forEach((id) => sentIdsRef.current.add(id));
    const payload = JSON.stringify({ ad_ids: unsent });

    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          "/api/ads/impression",
          new Blob([payload], { type: "application/json" })
        );
      } else {
        void fetch("/api/ads/impression", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Non-blocking analytics
    }
  }, [visibleLiveKey]);

  if (visibleAds.length === 0) return null;

  // ZONE 1: Homepage Dedicated Paid Ads & Developer Showcase Section
  if (slot === "home_showcase") {
    const primary = visibleAds[0];
    const companions = visibleAds.slice(1, 3);

    return (
      <section
        aria-label="Ruangan Tajaan & Projek Pilihan"
        className="studio-section--paper2 py-10 md:py-14 border-b border-[var(--color-rule)]/70"
      >
        <div className="container space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-800 bg-amber-100/80 border border-amber-300/70 px-2.5 py-0.5 rounded-full mb-2">
                <Megaphone className="w-3 h-3" />
                {isLivePaid ? "Ruangan Tajaan Rasmi" : "Ruangan Iklan Berbayar & Rakan Ekosistem"}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-[var(--color-ink)] m-0 font-normal max-w-none">
                Projek &amp; Promosi Tajaan Pilihan
              </h2>
            </div>
            <Link
              href="/iklan#ruang-tajaan"
              className="text-xs font-semibold text-teal-800 hover:text-teal-950 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Tempah Ruang Tajaan Ini</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Flagship Featured Sponsor Banner */}
            <div className={companions.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}>
              <div
                className="h-full rounded-2xl overflow-hidden text-white shadow-xl grid grid-cols-1 sm:grid-cols-12 border border-slate-800"
                style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
              >
                <div className="sm:col-span-5 relative min-h-[210px] bg-slate-900">
                  <Image
                    src={primary.image_url}
                    alt={primary.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 35vw"
                    className="object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-400 text-slate-950 shadow">
                    {primary.badge_text}
                  </span>
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      {primary.sponsor_name}
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl text-white m-0 font-normal leading-snug max-w-none">
                      {primary.title}
                    </h3>
                    {primary.subtitle && (
                      <p className="text-xs sm:text-sm text-slate-300 m-0 leading-relaxed">
                        {primary.subtitle}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/15">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">
                      Ditaja · Penggiliran Adil
                    </span>
                    <AdActionLink
                      ad={primary}
                      className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Companion Partner Cards */}
            {companions.length > 0 && (
              <div className="lg:col-span-5 grid grid-cols-1 gap-4">
                {companions.map((ad) => (
                  <div
                    key={ad.id}
                    className="sheet rounded-xl overflow-hidden bg-[var(--color-paper-hi)] border border-[var(--color-rule)] grid grid-cols-12 items-stretch hover:border-slate-500 transition-colors"
                  >
                    <div className="col-span-4 relative min-h-[120px] bg-slate-900">
                      <Image
                        src={ad.image_url}
                        alt={ad.title}
                        fill
                        sizes="(max-width: 1024px) 35vw, 18vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="col-span-8 p-4 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-800 truncate">
                            {ad.sponsor_name}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-semibold uppercase shrink-0">
                            Ditaja
                          </span>
                        </div>
                        <h3 className="font-display text-base text-[var(--color-ink)] m-0 font-normal leading-snug max-w-none">
                          {ad.title}
                        </h3>
                        {ad.subtitle && (
                          <p className="text-[11px] text-[var(--color-muted)] mt-1 mb-0 line-clamp-2">
                            {ad.subtitle}
                          </p>
                        )}
                      </div>
                      <div>
                        <AdActionLink
                          ad={ad}
                          className="text-xs font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
                          iconSize="w-3 h-3"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // ZONE 2: Directory In-Feed Sponsored Card (spans full grid row cleanly after Listing #3)
  const ad = visibleAds[0];

  if (slot === "directory_infeed") {
    return (
      <div className="md:col-span-2 lg:col-span-3 rounded-xl overflow-hidden border border-amber-300/80 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 text-white shadow-lg grid grid-cols-1 md:grid-cols-12 items-center">
        <div className="md:col-span-4 relative min-h-[170px] h-full bg-slate-950">
          <Image
            src={ad.image_url}
            alt={ad.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
          />
          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-400 text-slate-950">
            {ad.badge_text}
          </span>
        </div>
        <div className="md:col-span-8 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
              {ad.sponsor_name} · Ruangan Ditaja
            </div>
            <h3 className="font-display text-lg sm:text-xl text-white m-0 font-normal leading-snug max-w-none">
              {ad.title}
            </h3>
            {ad.subtitle && (
              <p className="text-xs text-slate-300 m-0 leading-relaxed max-w-2xl">
                {ad.subtitle}
              </p>
            )}
          </div>
          <AdActionLink
            ad={ad}
            className="px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 shrink-0"
          />
        </div>
      </div>
    );
  }

  // ZONE 3: Contextual Calculator Partner Banner
  if (slot === "calculator_partner") {
    return (
      <div className="mt-6 rounded-xl overflow-hidden border border-teal-200 bg-[var(--color-paper-hi)] shadow-sm grid grid-cols-1 md:grid-cols-12 items-center">
        <div className="md:col-span-3 relative min-h-[130px] h-full bg-slate-900">
          <Image
            src={ad.image_url}
            alt={ad.title}
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="object-cover"
          />
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-semibold uppercase">
            Ditaja
          </span>
        </div>
        <div className="md:col-span-9 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-800">
              {ad.sponsor_name}
            </div>
            <h3 className="font-display text-base sm:text-lg text-[var(--color-ink)] m-0 font-normal max-w-none">
              {ad.title}
            </h3>
            {ad.subtitle && (
              <p className="text-xs text-[var(--color-muted)] m-0">{ad.subtitle}</p>
            )}
          </div>
          <AdActionLink
            ad={ad}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 shrink-0"
          />
        </div>
      </div>
    );
  }

  // ZONE 4: Listing Detail Sidebar Compact Sponsor Card
  return (
    <div className="sheet overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-hi)] text-xs">
      <div className="relative aspect-[16/9] w-full bg-slate-900">
        <Image
          src={ad.image_url}
          alt={ad.title}
          fill
          sizes="(max-width: 1024px) 100vw, 30vw"
          className="object-cover"
        />
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-semibold uppercase">
          {ad.badge_text}
        </span>
      </div>
      <div className="p-4 space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-teal-800">
          {ad.sponsor_name}
        </div>
        <h3 className="font-display text-base text-[var(--color-ink)] m-0 font-normal leading-snug max-w-none">
          {ad.title}
        </h3>
        {ad.subtitle && (
          <p className="text-[11px] text-[var(--color-muted)] m-0 leading-relaxed">
            {ad.subtitle}
          </p>
        )}
        <div className="pt-1">
          <AdActionLink
            ad={ad}
            className="w-full py-2 px-3 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center justify-center gap-1.5"
          />
        </div>
      </div>
    </div>
  );
}
