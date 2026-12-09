"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Sparkles,
  MessageCircle,
  ArrowRight,
  CreditCard,
  Loader2,
  Clock,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { buildDirectWhatsAppUrl } from "../../lib/config";

interface UserListingOption {
  id: string;
  title: string;
  area: string;
  status: string;
  is_featured: boolean;
}

interface OrderStatusSnapshot {
  id: string;
  package_code: string;
  amount_myr: number;
  status: "pending" | "paid" | "failed" | "refunded";
  paid_at: string | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isSafeBillplzCheckoutUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === "https:" &&
      !parsed.username &&
      !parsed.password &&
      !parsed.port &&
      parsed.pathname.startsWith("/bills/") &&
      (parsed.hostname === "www.billplz.com" ||
        parsed.hostname === "billplz.com" ||
        parsed.hostname === "www.billplz-sandbox.com" ||
        parsed.hostname === "billplz-sandbox.com")
    );
  } catch {
    return false;
  }
}

export function AdPackageCheckoutClient() {
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("order")?.trim() || "";
  const hasValidOrderParam = UUID_REGEX.test(orderIdParam);

  const [authenticated, setAuthenticated] = useState(false);
  const [gatewayEnabled, setGatewayEnabled] = useState(false);
  const [myListings, setMyListings] = useState<UserListingOption[]>([]);
  const [selectedListingId, setSelectedListingId] = useState("");
  const [orderStatus, setOrderStatus] = useState<OrderStatusSnapshot | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [checkingOutPkg, setCheckingOutPkg] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    setStatusError(null);
    try {
      const qs = hasValidOrderParam ? `?order=${encodeURIComponent(orderIdParam)}` : "";
      const res = await fetch(`/api/payments/my-status${qs}`, { cache: "no-store" });
      if (!res.ok) {
        setStatusError("Gagal menyemak status pesanan daripada pelayan.");
        return;
      }
      const json = (await res.json()) as {
        authenticated?: boolean;
        gatewayEnabled?: boolean;
        listings?: UserListingOption[];
        order?: OrderStatusSnapshot | null;
      };
      setAuthenticated(Boolean(json.authenticated));
      setGatewayEnabled(Boolean(json.gatewayEnabled));
      const rows = json.listings || [];
      setMyListings(rows);
      setSelectedListingId((prev) =>
        rows.some((r) => r.id === prev) ? prev : rows[0]?.id || ""
      );
      setOrderStatus(json.order || null);
    } catch {
      setStatusError("Ralat sambungan semasa menyemak status akaun.");
    } finally {
      setStatusLoading(false);
    }
  }, [orderIdParam, hasValidOrderParam]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleFpxCheckout = async (packageCode: "spotlight_14d" | "agent_pro_30d") => {
    setCheckoutError(null);
    if (packageCode === "spotlight_14d" && !selectedListingId) {
      setCheckoutError(
        "Sila senaraikan unit anda di /publish terlebih dahulu sebelum mengaktifkan Pas Spotlight RM 29."
      );
      return;
    }
    setCheckingOutPkg(packageCode);
    let navigating = false;
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          package_code: packageCode,
          listing_id: packageCode === "spotlight_14d" ? selectedListingId : undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        checkout_url?: string;
        error?: string;
      };
      if (!res.ok || !json.success || !json.checkout_url) {
        setCheckoutError(
          json.error || "Gagal memulakan pembayaran FPX. Sila hubungi kami melalui WhatsApp."
        );
        return;
      }
      if (!isSafeBillplzCheckoutUrl(json.checkout_url)) {
        setCheckoutError("Pautan gerbang pembayaran tidak sah. Sila hubungi admin.");
        return;
      }
      navigating = true;
      window.location.href = json.checkout_url;
    } catch {
      setCheckoutError("Ralat sambungan ke gerbang pembayaran. Sila cuba semula.");
    } finally {
      if (!navigating) {
        setCheckingOutPkg(null);
      }
    }
  };

  const spotlightWaHref = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya ingin aktifkan Pas Spotlight (RM29 · bayaran penuh · 14 hari) untuk unit hartanah saya di NextProp4U."
  );
  const agentProWaHref = buildDirectWhatsAppUrl(
    "Hai Pasukan NextProp4U, saya REN berdaftar dan berminat dengan Pas Prabayar Ejen Pro (RM99 · bayaran penuh · 30 hari) di NextProp4U."
  );

  const renderOrderBanner = () => {
    if (!orderIdParam || statusLoading) return null;

    if (!hasValidOrderParam) {
      return (
        <div className="p-4 rounded-xl border bg-rose-50 border-rose-200 text-rose-950 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong>Rujukan pesanan tidak sah.</strong> Sila semak pautan resit atau hubungi kami melalui WhatsApp.
          </div>
        </div>
      );
    }

    if (statusError) {
      return (
        <div className="p-4 rounded-xl border bg-rose-50 border-rose-200 text-rose-950 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>{statusError}</div>
          </div>
          <button
            type="button"
            onClick={() => void loadStatus()}
            className="px-3 py-1.5 rounded-md bg-white border border-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Cuba Semula
          </button>
        </div>
      );
    }

    if (!authenticated) {
      return (
        <div className="p-4 rounded-xl border bg-amber-50 border-amber-300 text-amber-950 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>Log masuk diperlukan untuk menyemak status pesanan anda.</strong>{" "}
              Sila log masuk dengan emel yang sama digunakan semasa pembayaran FPX.
            </div>
          </div>
          <Link
            href={`/login?redirectTo=${encodeURIComponent(`/iklan?order=${orderIdParam}`)}`}
            className="px-3.5 py-1.5 rounded-md bg-slate-900 text-white text-xs font-semibold shrink-0"
          >
            Log Masuk
          </Link>
        </div>
      );
    }

    if (!orderStatus) {
      return (
        <div className="p-4 rounded-xl border bg-amber-50 border-amber-300 text-amber-950 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong>Rekod pesanan tidak ditemui</strong> di bawah akaun anda. Jika wang telah ditolak, sila hubungi WhatsApp kami bersama resit FPX.
          </div>
        </div>
      );
    }

    const isPaid = orderStatus.status === "paid";
    const isFailedOrRefunded = orderStatus.status === "failed" || orderStatus.status === "refunded";

    return (
      <div
        className={`p-4 sm:p-5 rounded-xl border text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isPaid
            ? "bg-emerald-50 border-emerald-300 text-emerald-950"
            : isFailedOrRefunded
            ? "bg-rose-50 border-rose-300 text-rose-950"
            : "bg-amber-50 border-amber-300 text-amber-950"
        }`}
      >
        <div className="flex items-start gap-2.5">
          {isPaid ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : isFailedOrRefunded ? (
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          ) : (
            <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          )}
          <div>
            {isPaid ? (
              <>
                <strong>Pembayaran FPX Disahkan (RM {orderStatus.amount_myr})!</strong>{" "}
                {orderStatus.package_code === "spotlight_14d"
                  ? "Lonjakan Spotlight 14 hari pada unit pilihan anda telah diaktifkan secara automatik."
                  : "Kredit Pas Prabayar Ejen Pro anda telah dikreditkan secara automatik."}
              </>
            ) : orderStatus.status === "refunded" ? (
              <>
                <strong>Pesanan Dipulangkan (Refunded):</strong> Transaksi ini telah dibatalkan dan dipulangkan.
              </>
            ) : orderStatus.status === "failed" ? (
              <>
                <strong>Pembayaran Tidak Berjaya:</strong> Tiada caj ditolak. Anda boleh cuba semula melalui FPX atau hubungi WhatsApp kami.
              </>
            ) : (
              <>
                <strong>Menunggu Pengesahan Webhook Billplz:</strong> Status pembayaran disahkan terus oleh pelayan (lazimnya 5–15 saat selepas FPX berjaya).
              </>
            )}
          </div>
        </div>
        {orderStatus.status === "pending" && (
          <button
            type="button"
            onClick={() => void loadStatus()}
            className="px-3 py-1.5 rounded-md bg-white border border-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Semak Semula Status
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 mb-14">
      {renderOrderBanner()}

      {checkoutError && (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {checkoutError}
        </div>
      )}

      {/* 3-Column Pricing Grid (Strictly Full Upfront Prepaid Passes — Zero Installments) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Tier 1: Free Basic */}
        <div className="sheet rounded-xl p-6 sm:p-7 flex flex-col justify-between border bg-[var(--color-paper-hi)] border-[var(--color-rule)]">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[var(--color-paper-2)] text-[var(--color-ink-2)]">
                Permulaan
              </span>
            </div>
            <div>
              <h2 className="font-display text-xl m-0 font-normal text-[var(--color-ink)]">
                Penyenaraian Asas
              </h2>
              <div className="mt-2 font-display text-4xl font-medium tabular-nums text-[var(--color-ink)]">
                RM 0
              </div>
              <div className="text-xs mt-1 text-[var(--color-muted)]">
                Percuma · 60 Hari Aktif (Auto-Semak)
              </div>
            </div>
            <ul className="space-y-2.5 pt-4 border-t border-[var(--color-rule)]/70 text-xs m-0 pl-0 list-none">
              {[
                "Terbuka kepada Pemilik Rumah & REN Berdaftar",
                "Semakan pematuhan LPPEH Akta 242 sebelum siaran",
                "Padanan automatik pada halaman kalkulator bajet",
                "Pautan WhatsApp terus dengan kod rujukan lead",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span className="text-[var(--color-ink-2)]">{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pt-6 mt-6 border-t border-[var(--color-rule)]/70">
            <Link
              href="/publish"
              className="w-full py-3 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              Senaraikan Percuma Sekarang
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Tier 2: RM 29 Spotlight 14-Day Full Prepaid Pass */}
        <div
          className="rounded-xl p-6 sm:p-7 flex flex-col justify-between border text-white border-slate-900 shadow-2xl"
          style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-teal-500/20 text-teal-200 border border-teal-400/30">
                Paling Laris
              </span>
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-xl m-0 font-normal text-white">
                Pas Spotlight (Featured)
              </h2>
              <div className="mt-2 font-display text-4xl font-medium tabular-nums text-white">
                RM 29
              </div>
              <div className="text-xs mt-1 text-slate-300">
                Bayaran Penuh Prabayar · 14 Hari
              </div>
            </div>
            <ul className="space-y-2.5 pt-4 border-t border-white/15 text-xs m-0 pl-0 list-none">
              {[
                "Disematkan di puncak Halaman Utama & /hartanah",
                "Lencana Pilihan Utama pada kad hartanah",
                "Kemasukan automatik dalam Feed Google Ads & Meta Catalog",
                "Laporan ringkas jumlah paparan & klik WhatsApp",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-400" />
                  <span className="text-slate-200">{f}</span>
                </li>
              ))}
            </ul>

            {gatewayEnabled && authenticated && myListings.length > 0 && (
              <div className="pt-2">
                <label
                  htmlFor="spotlight-listing-select"
                  className="block text-[11px] text-slate-300 mb-1 font-medium"
                >
                  Pilih Unit Anda Untuk Spotlight:
                </label>
                <select
                  id="spotlight-listing-select"
                  value={selectedListingId}
                  onChange={(e) => setSelectedListingId(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-md bg-slate-900/90 border border-white/20 text-white text-xs"
                >
                  {myListings.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title.slice(0, 48)} ({l.area})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {gatewayEnabled && authenticated && myListings.length === 0 && (
              <div className="p-2.5 rounded-lg bg-white/10 border border-white/15 text-[11px] text-slate-200">
                Tiada unit berdaftar di bawah akaun ini lagi. Hantar unit anda di{" "}
                <Link href="/publish" className="underline text-teal-300 font-semibold">
                  /publish
                </Link>{" "}
                terlebih dahulu untuk mengaktifkan Spotlight RM 29.
              </div>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-white/15 space-y-2">
            {gatewayEnabled ? (
              authenticated ? (
                myListings.length > 0 ? (
                  <button
                    type="button"
                    disabled={checkingOutPkg !== null || !selectedListingId}
                    onClick={() => void handleFpxCheckout("spotlight_14d")}
                    className="w-full py-3 px-4 rounded-lg bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors border-0 cursor-pointer"
                  >
                    {checkingOutPkg === "spotlight_14d" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CreditCard className="w-4 h-4" />
                    )}
                    Bayar RM 29 via FPX / DuitNow QR
                  </button>
                ) : (
                  <Link
                    href="/publish"
                    className="w-full py-3 px-4 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    Senaraikan Unit Dahulu (/publish)
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )
              ) : (
                <Link
                  href="/login?redirectTo=/iklan"
                  className="w-full py-3 px-4 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <CreditCard className="w-4 h-4" />
                  Log Masuk &amp; Bayar FPX (RM 29)
                </Link>
              )
            ) : null}

            <a
              href={spotlightWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                gatewayEnabled
                  ? "bg-white/10 hover:bg-white/15 text-white border border-white/20"
                  : "bg-teal-600 hover:bg-teal-500 text-white"
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              {gatewayEnabled ? "Atau Aktifkan via WhatsApp" : "Aktifkan Spotlight via WhatsApp / FPX"}
            </a>
          </div>
        </div>

        {/* Tier 3: RM 99 Agent Pro 30-Day Full Prepaid Pass */}
        <div className="sheet rounded-xl p-6 sm:p-7 flex flex-col justify-between border bg-[var(--color-paper-hi)] border-[var(--color-rule)]">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[var(--color-paper-2)] text-[var(--color-ink-2)]">
                Untuk REN Aktif
              </span>
            </div>
            <div>
              <h2 className="font-display text-xl m-0 font-normal text-[var(--color-ink)]">
                Pas Prabayar Ejen Pro
              </h2>
              <div className="mt-2 font-display text-4xl font-medium tabular-nums text-[var(--color-ink)]">
                RM 99
              </div>
              <div className="text-xs mt-1 text-[var(--color-muted)]">
                Bayaran Penuh Prabayar · 30 Hari
              </div>
            </div>
            <ul className="space-y-2.5 pt-4 border-t border-[var(--color-rule)]/70 text-xs m-0 pl-0 list-none">
              {[
                "15 kredit penyenaraian aktif sepanjang tempoh pas 30 hari",
                "Lencana Verified REN + nama firma agensi LPPEH",
                "Statistik paparan halaman & klik WhatsApp setiap unit",
                "Keutamaan semakan moderasi bawah 6 jam",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span className="text-[var(--color-ink-2)]">{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pt-6 mt-6 border-t border-[var(--color-rule)]/70 space-y-2">
            {gatewayEnabled ? (
              authenticated ? (
                <button
                  type="button"
                  disabled={checkingOutPkg !== null}
                  onClick={() => void handleFpxCheckout("agent_pro_30d")}
                  className="w-full py-3 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors border-0 cursor-pointer"
                >
                  {checkingOutPkg === "agent_pro_30d" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CreditCard className="w-4 h-4" />
                  )}
                  Bayar RM 99 via FPX / DuitNow QR
                </button>
              ) : (
                <Link
                  href="/login?redirectTo=/iklan"
                  className="w-full py-3 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <CreditCard className="w-4 h-4" />
                  Log Masuk &amp; Bayar FPX (RM 99)
                </Link>
              )
            ) : null}

            <a
              href={agentProWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                gatewayEnabled
                  ? "bg-[var(--color-paper)] hover:bg-[var(--color-paper-2)] text-[var(--color-ink)] border border-[var(--color-rule)]"
                  : "bg-slate-900 hover:bg-slate-800 text-white"
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              {gatewayEnabled ? "Atau Daftar via WhatsApp" : "Daftar Ejen Pro via WhatsApp"}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
