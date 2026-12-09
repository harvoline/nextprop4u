"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

interface GalleryImage {
  id: string;
  url: string;
  alt: string;
}

interface UnitPhotoGalleryProps {
  images: GalleryImage[];
  purposeLabel: string;
  tenure: string;
  bumiLot: boolean;
}

export function UnitPhotoGallery({
  images,
  purposeLabel,
  tenure,
  bumiLot,
}: UnitPhotoGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const safeImages = images.length > 0 ? images : [];
  const safeIdx = safeImages.length > 0 ? Math.min(activeIdx, safeImages.length - 1) : 0;
  const current = safeImages[safeIdx] || safeImages[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIdx((i) => (i + 1) % safeImages.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIdx((i) => (i - 1 + safeImages.length) % safeImages.length);
      } else if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [lightboxOpen, safeImages.length]);

  if (!current) return null;

  return (
    <div className="space-y-3">
      {/* Main Hero Photo */}
      <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-900 shadow-md group">
        <Image
          src={current.url}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
          <span className="px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider bg-slate-900/90 text-white">
            {purposeLabel}
          </span>
          <span className="px-3 py-1 rounded text-xs font-semibold bg-white/95 text-slate-900">
            {tenure}
          </span>
          {bumiLot && (
            <span className="px-3 py-1 rounded text-xs font-semibold bg-emerald-700 text-white">
              Bumi Lot
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Besarkan galeri foto"
          className="absolute bottom-4 right-4 px-3 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-950 text-white text-xs font-medium inline-flex items-center gap-1.5 border border-white/20 cursor-pointer transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>
            Foto {safeIdx + 1} / {safeImages.length}
          </span>
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto sebelumnya"
              onClick={() => setActiveIdx((i) => (i - 1 + safeImages.length) % safeImages.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/65 hover:bg-slate-950/90 text-white border-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Foto seterusnya"
              onClick={() => setActiveIdx((i) => (i + 1) % safeImages.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/65 hover:bg-slate-950/90 text-white border-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Clickable Thumbnails */}
      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Pilih foto ${idx + 1}`}
              aria-current={idx === safeIdx ? "true" : undefined}
              className={`relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 border-2 p-0 cursor-pointer transition-all ${
                idx === safeIdx
                  ? "border-teal-600 ring-2 ring-teal-500/30"
                  : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="18vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Full-Screen Lightbox */}
      {lightboxOpen && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Galeri Foto Skrin Penuh"
          className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Tutup galeri"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="relative w-full max-w-5xl aspect-[16/10] rounded-xl overflow-hidden bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={current.url}
              alt={current.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          <div
            className="mt-4 flex items-center gap-4 text-white text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIdx((i) => (i - 1 + safeImages.length) % safeImages.length)
                }
                className="px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-white border-0 cursor-pointer inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelum
              </button>
            )}
            <span className="tabular-nums">
              {safeIdx + 1} / {safeImages.length}
            </span>
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={() => setActiveIdx((i) => (i + 1) % safeImages.length)}
                className="px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-white border-0 cursor-pointer inline-flex items-center gap-1"
              >
                Seterusnya
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
