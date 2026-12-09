"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Calculator,
  Calendar,
  Loader2,
  ArrowRight,
} from "lucide-react";
import {
  type MarketplaceListing,
  formatPriceMyr,
  formatPsf,
  estimateMonthlyMortgage,
  estimateMinSalaryDsr60,
  estimateMoveInDeposit,
  generateLeadRefCode,
} from "../../lib/listings/types";
import {
  SITE_CONFIG,
  buildDirectWhatsAppUrl,
  formatAgencyCredential,
} from "../../lib/config";
import {
  getStoredAttribution,
  fireClientAdEvent,
} from "../../lib/attribution";
import { TurnstileWidget } from "../TurnstileWidget";

export function ListingInquiryPanel({
  listing,
  sticky = true,
}: {
  listing: MarketplaceListing;
  sticky?: boolean;
}) {
  const isRent = listing.purpose === "rent";
  const psf = !isRent ? formatPsf(listing.price_myr, listing.sqft) : null;
  const estMonthly = !isRent ? estimateMonthlyMortgage(listing.price_myr) : 0;
  const estMinSalary = !isRent ? estimateMinSalaryDsr60(estMonthly) : 0;
  const estDeposit = isRent ? estimateMoveInDeposit(listing.price_myr) : null;

  const [waLoading, setWaLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [pdpaConsent, setPdpaConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("already_sold");
  const [reportNote, setReportNote] = useState("");
  const [reportDone, setReportDone] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportTurnstileToken, setReportTurnstileToken] = useState("");
  const [reportTurnstileResetKey, setReportTurnstileResetKey] = useState(0);
  const turnstileEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

  // Fire Real Estate ViewContent / view_item on mount (syncs with Google Real Estate Feed & Meta Home Catalog)
  useEffect(() => {
    fireClientAdEvent("view_listing", {
      listingId: listing.id,
      listingTitle: listing.title,
      priceMyr: listing.price_myr,
    });
  }, [listing.id, listing.title, listing.price_myr]);

  const handleAttributedWhatsApp = () => {
    setWaLoading(true);
    const attribution = getStoredAttribution();
    const refCode = generateLeadRefCode();
    const eventId = `np_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

    const baseMessage = `Hai ${listing.agent_name}, saya berminat dengan hartanah "${listing.title}" (${formatPriceMyr(
      listing.price_myr,
      listing.purpose
    )}) di ${listing.area} melalui NextProp4U (${SITE_CONFIG.url}/hartanah/${listing.slug}). Boleh kongsikan butiran lanjut & jadual viewing?`;

    const attributedMessage = `${baseMessage}\n\n[Ref: ${refCode}]`;
    const targetUrl = buildDirectWhatsAppUrl(attributedMessage, listing.contact_whatsapp);

    // 1. Fire client ad events + non-blocking keepalive tracking BEFORE navigation
    fireClientAdEvent("whatsapp_click", {
      listingId: listing.id,
      listingTitle: listing.title,
      priceMyr: listing.price_myr,
      eventId,
      refCode,
    });

    const payload = JSON.stringify({
      ref_code: refCode,
      event_id: eventId,
      listing_id: listing.id,
      listing_slug: listing.slug,
      listing_title: listing.title,
      source_page: `/hartanah/${listing.slug}`,
      channel: "whatsapp",
      budget_myr: listing.price_myr,
      contact_whatsapp: listing.contact_whatsapp,
      whatsapp_message: baseMessage,
      ...attribution,
    });

    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          "/api/leads/track",
          new Blob([payload], { type: "application/json" })
        );
      } else {
        void fetch("/api/leads/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Never block WhatsApp redirect on tracking failure
    }

    // 2. Open WhatsApp SYNCHRONOUSLY inside user gesture (prevents iOS Safari / IG / TikTok popup block)
    const opened = window.open(targetUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.href = targetUrl;
    }
    setTimeout(() => setWaLoading(false), 300);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !phone.trim()) {
      setFormError("Sila masukkan nama dan nombor WhatsApp anda.");
      return;
    }
    if (!pdpaConsent) {
      setFormError("Sila tanda persetujuan Notis Privasi PDPA 2024.");
      return;
    }
    if (turnstileEnabled && !turnstileToken) {
      setFormError("Sila lengkapkan pengesahan keselamatan anti-bot terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const attribution = getStoredAttribution();
      const res = await fetch("/api/leads/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_id: listing.id,
          listing_slug: listing.slug,
          listing_title: listing.title,
          source_page: `/hartanah/${listing.slug}`,
          channel: "form",
          name: name.trim(),
          phone: phone.trim(),
          message:
            message.trim() ||
            `Permohonan lawatan tapak (viewing) untuk ${listing.title}`,
          budget_myr: listing.price_myr,
          pdpa_consent: true,
          turnstile_token: turnstileToken || undefined,
          ...attribution,
        }),
      });

      const json = (await res.json()) as {
        success?: boolean;
        ref_code?: string;
        event_id?: string;
        error?: string;
      };

      if (!res.ok || !json.success) {
        setFormError(json.error || "Gagal menghantar borang. Sila cuba WhatsApp terus.");
        setTurnstileToken("");
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      fireClientAdEvent("lead_form_submit", {
        listingId: listing.id,
        listingTitle: listing.title,
        priceMyr: listing.price_myr,
        eventId: json.event_id,
        refCode: json.ref_code,
      });

      setSubmittedRef(json.ref_code || "NP-OK");
      setName("");
      setPhone("");
      setMessage("");
      setPdpaConsent(false);
    } catch {
      setFormError("Ralat sambungan. Sila klik butang WhatsApp untuk respon pantas.");
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className={`space-y-5 ${sticky ? "lg:sticky lg:top-24" : ""}`}>
      {/* Dark Slate Gradient Hero Price & Financial Snapshot Card */}
      <div
        className="rounded-xl p-6 text-white shadow-xl space-y-4"
        style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
      >
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300 block mb-1">
            {isRent ? "Kadar Sewa Bulanan" : "Harga Tawaran (Asking Price)"}
          </span>
          <div className="font-display text-3xl sm:text-4xl font-medium text-white tabular-nums">
            {formatPriceMyr(listing.price_myr, listing.purpose)}
          </div>
          {psf && (
            <div className="text-xs text-slate-300 mt-1 tabular-nums">
              Anggaran {psf} · {listing.tenure}
            </div>
          )}
        </div>

        {/* Instant Financial Readiness Summary */}
        <div className="p-3.5 rounded-lg bg-white/10 border border-white/15 space-y-2 text-xs">
          {isRent && estDeposit ? (
            <>
              <div className="flex justify-between">
                <span className="text-slate-300">Anggaran Masuk (2+1+0.5):</span>
                <strong className="text-white tabular-nums">
                  ~RM {Math.round(estDeposit.totalMoveIn).toLocaleString("en-MY")}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Deposit Boleh Tuntut Semula:</span>
                <strong className="text-teal-300 tabular-nums">
                  ~RM {Math.round(estDeposit.refundable).toLocaleString("en-MY")}
                </strong>
              </div>
              <Link
                href="/kalkulator/deposit-sewa-rumah"
                className="pt-2 border-t border-white/15 flex items-center justify-between text-[11px] text-teal-200 hover:text-white font-medium"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  Kira Pecahan Deposit &amp; Stamping LHDN
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          ) : (
            <>
              <div className="flex justify-between">
                <span className="text-slate-300">Ansuran (90%, 35 thn, 4.15%):</span>
                <strong className="text-white tabular-nums">
                  ~RM {Math.round(estMonthly).toLocaleString("en-MY")} / bln
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Gaji Bersih Min. (DSR 60%):</span>
                <strong className="text-teal-300 tabular-nums">
                  ~RM {Math.round(estMinSalary).toLocaleString("en-MY")} / bln
                </strong>
              </div>
              <div className="pt-2 border-t border-white/15 flex flex-wrap gap-3 text-[11px]">
                <Link
                  href="/kalkulator/pinjaman-perumahan"
                  className="text-teal-200 hover:text-white inline-flex items-center gap-1 font-medium"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  Semak DSR
                </Link>
                <Link
                  href="/kalkulator/kos-beli-rumah"
                  className="text-slate-200 hover:text-white inline-flex items-center gap-1 font-medium"
                >
                  Kira Kos Tunai &amp; MOT →
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Primary Conversion CTAs */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={handleAttributedWhatsApp}
            disabled={waLoading}
            className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer border-0"
          >
            {waLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MessageCircle className="w-4 h-4" />
            )}
            <span>WhatsApp Untuk Viewing &amp; Butiran</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={`tel:+${listing.contact_whatsapp.replace(/[^\d]/g, "")}`}
              className="py-2.5 px-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              Hubungi Terus
            </a>
            <button
              type="button"
              onClick={() => setFormOpen((v) => !v)}
              className="py-2.5 px-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              {formOpen ? "Tutup Borang" : "Tempah Viewing"}
            </button>
          </div>
        </div>
      </div>

      {/* Schedule Viewing Form (PDPA 2024 Compliant) */}
      {formOpen && (
        <div className="sheet p-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4">
          <h3 className="font-display text-lg text-[var(--color-ink)] m-0">
            Tempah Temujanji Lawatan Tapak
          </h3>
          {submittedRef ? (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Permohonan Diterima (Rujukan: {submittedRef})
              </div>
              <p className="m-0">
                Perunding kami akan menghubungi anda melalui WhatsApp dalam masa terdekat untuk pengesahan masa viewing.
              </p>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div>
                <label htmlFor="inquiry-name" className="block font-semibold text-[var(--color-ink)] mb-1">
                  Nama Penuh *
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="cth: Ahmad Faizal"
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)]"
                />
              </div>
              <div>
                <label htmlFor="inquiry-phone" className="block font-semibold text-[var(--color-ink)] mb-1">
                  Nombor WhatsApp / Telefon *
                </label>
                <input
                  id="inquiry-phone"
                  type="tel"
                  required
                  maxLength={32}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="cth: 012-345 6789"
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)]"
                />
              </div>
              <div>
                <label htmlFor="inquiry-message" className="block font-semibold text-[var(--color-ink)] mb-1">
                  Tarikh Cadangan / Nota (Pilihan)
                </label>
                <textarea
                  id="inquiry-message"
                  rows={2}
                  maxLength={1000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="cth: Berminat viewing hujung minggu ini, ingin semak kelayakan loan sekali."
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-[var(--color-ink)]"
                />
              </div>

              {/* Mandatory Unchecked PDPA 2024 Consent Checkbox */}
              <label className="flex items-start gap-2 text-[11px] text-[var(--color-ink-2)] cursor-pointer leading-snug">
                <input
                  type="checkbox"
                  checked={pdpaConsent}
                  onChange={(e) => setPdpaConsent(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[var(--color-rule)] text-teal-700"
                />
                <span>
                  Saya bersetuju data ini diproses oleh {SITE_CONFIG.name} bagi tujuan pertanyaan hartanah selaras dengan{" "}
                  <Link href="/privasi" className="underline font-medium text-[var(--color-ink)]">
                    Notis Privasi PDPA 2024
                  </Link>
                  .
                </span>
              </label>

              <TurnstileWidget
                onToken={setTurnstileToken}
                resetKey={turnstileResetKey}
              />

              {formError && (
                <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-800 text-[11px]">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer border-0"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Hantar Permohonan Viewing
              </button>
            </form>
          )}
        </div>
      )}

      {/* LPPEH / BOVAEA Act 242 Mandatory Credential Card */}
      <div className="sheet p-4 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] text-xs space-y-2">
        <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          Pematuhan Pengiklanan LPPEH (Akta 242)
        </div>
        <p className="text-[var(--color-ink)] font-medium m-0">
          {formatAgencyCredential({
            agentName: listing.agent_name,
            renNo: listing.agent_ren_no,
            designation: listing.agent_designation,
            agencyName: listing.agency_name,
            agencyRegNo: listing.agency_reg_no,
          })}
        </p>
        <p className="text-[11px] text-[var(--color-muted)] m-0 leading-relaxed">
          Semua bayaran tempahan (<em>earnest deposit</em>) hanya disalurkan ke Akaun Klien rasmi firma agensi berdaftar atau firma guaman.{" "}
          <Link href="/terma" className="underline text-[var(--color-ink-2)]">
            Polisi Keselamatan
          </Link>
        </p>

        {/* Anti-Ghost-Listing Report Trigger */}
        <div className="pt-2 border-t border-[var(--color-rule)]/60">
          {reportDone ? (
            <div className="text-[11px] text-emerald-700 font-medium">
              Laporan diterima. Terima kasih kerana membantu memastikan iklan kekal tepat.
            </div>
          ) : !reportOpen ? (
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="text-[11px] text-[var(--color-muted)] hover:text-rose-700 underline bg-transparent border-0 p-0 cursor-pointer"
            >
              Unit sudah dijual / laporkan ketidaktepatan iklan
            </button>
          ) : (
            <div className="space-y-2 pt-1">
              <select
                aria-label="Sebab laporan iklan"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[var(--color-paper)] border border-[var(--color-rule)] text-[11px]"
              >
                <option value="already_sold">Unit sudah dijual / disewakan</option>
                <option value="wrong_price">Harga atau maklumat tidak tepat</option>
                <option value="duplicate">Iklan berulang / gambar tidak sah</option>
                <option value="unreachable">Nombor tidak dapat dihubungi</option>
              </select>
              <input
                type="text"
                aria-label="Nota ringkas laporan (pilihan)"
                maxLength={200}
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                placeholder="Nota ringkas (pilihan)"
                className="w-full px-2.5 py-1.5 rounded bg-[var(--color-paper)] border border-[var(--color-rule)] text-[11px]"
              />
              <TurnstileWidget
                onToken={setReportTurnstileToken}
                resetKey={reportTurnstileResetKey}
              />
              {reportError && (
                <div className="p-2 rounded bg-rose-50 border border-rose-200 text-rose-800 text-[11px]">
                  {reportError}
                </div>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={reporting}
                  onClick={async () => {
                    setReportError(null);
                    if (turnstileEnabled && !reportTurnstileToken) {
                      setReportError("Sila lengkapkan pengesahan anti-bot terlebih dahulu.");
                      return;
                    }
                    setReporting(true);
                    try {
                      const res = await fetch("/api/listings/report", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          listing_id: listing.id,
                          reason_key: reportReason,
                          note: reportNote,
                          turnstile_token: reportTurnstileToken || undefined,
                        }),
                      });
                      const json = (await res.json().catch(() => ({}))) as {
                        success?: boolean;
                        error?: string;
                      };
                      if (!res.ok || !json.success) {
                        setReportError(
                          json.error || "Gagal menghantar laporan. Sila cuba semula."
                        );
                        setReportTurnstileToken("");
                        setReportTurnstileResetKey((k) => k + 1);
                        return;
                      }
                      setReportDone(true);
                    } catch {
                      setReportError("Ralat sambungan. Sila cuba semula sebentar lagi.");
                      setReportTurnstileToken("");
                      setReportTurnstileResetKey((k) => k + 1);
                    } finally {
                      setReporting(false);
                    }
                  }}
                  className="px-3 py-1 rounded bg-rose-700 hover:bg-rose-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-[11px] font-semibold border-0 cursor-pointer"
                >
                  {reporting ? "Menghantar..." : "Hantar Laporan"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReportOpen(false);
                    setReportError(null);
                  }}
                  className="px-2.5 py-1 rounded border border-[var(--color-rule)] bg-transparent text-[11px] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
