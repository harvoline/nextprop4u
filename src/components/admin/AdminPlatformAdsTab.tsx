"use client";

import { useCallback, useEffect, useState } from "react";
import { Megaphone, RefreshCw, CheckCircle2, XCircle, Pause, Play, AlertCircle } from "lucide-react";

interface AdminPlatformAdRow {
  id: string;
  slot_key: string;
  status: string;
  tier: string;
  sponsor_name: string;
  title: string;
  target_url: string;
  target_areas: string[];
  target_purpose: string;
  impressions_count: number;
  clicks_count: number;
  ends_at: string;
  created_at: string;
}

export function AdminPlatformAdsTab() {
  const [ads, setAds] = useState<AdminPlatformAdRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAds = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/ads", { cache: "no-store" });
      const json = (await res.json().catch(() => ({}))) as {
        ads?: AdminPlatformAdRow[];
        migrationRequired?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(json.error || `Gagal memuatkan senarai kempen iklan (HTTP ${res.status}).`);
        return;
      }
      setAds(json.ads || []);
      setMigrationRequired(Boolean(json.migrationRequired));
    } catch {
      setErrorMsg("Ralat rangkaian semasa memuatkan kempen iklan platform.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAds();
  }, [loadAds]);

  const updateAd = async (id: string, payload: Record<string, unknown>, feedback: string) => {
    if (updatingId) return;
    setMsg(null);
    setErrorMsg(null);
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/ads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal mengemas kini status kempen.");
        return;
      }
      setMsg(feedback);
      await loadAds();
    } catch {
      setErrorMsg("Ralat rangkaian semasa menyimpan perubahan kempen.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="sheet p-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-amber-700" />
            Moderasi &amp; Pengurusan Iklan Berbayar Platform ({ads.length})
          </h2>
          <p className="text-[var(--color-muted)] m-0 mt-0.5">
            Luluskan kempen banner daripada pengiklan di <code>/akaun</code>, tetapkan tier (Standard / Premium 3× / Takeover 100% SOV) dan pantau prestasi klik.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAds()}
          disabled={loading}
          className="px-3 py-1.5 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Segar Semula
        </button>
      </div>

      {migrationRequired && (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950">
          Jadual <code>public.platform_ads</code> belum diaktifkan di Supabase. Jalankan{" "}
          <code>supabase/migrations/20261209_platform_ads_v2.sql</code> di Supabase SQL Editor.
        </div>
      )}

      {msg && (
        <div role="status" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
          {msg}
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!errorMsg && ads.length === 0 ? (
        <div className="py-10 text-center text-[var(--color-muted)]">
          Belum ada kempen iklan berbayar dihantar melalui <code>/akaun</code>.
        </div>
      ) : ads.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                <th className="py-2 pr-3">Kempen, Destinasi &amp; Tempoh</th>
                <th className="py-2 px-3">Tier / Berat</th>
                <th className="py-2 px-3">Paparan / Klik</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 pl-3 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]/60">
              {ads.map((ad) => {
                const isBusy = updatingId === ad.id;
                const endLabel = ad.ends_at
                  ? new Date(ad.ends_at).toLocaleDateString("ms-MY")
                  : "—";
                return (
                  <tr key={ad.id}>
                    <td className="py-3 pr-3 max-w-sm">
                      <div className="font-semibold text-[var(--color-ink)]">{ad.title}</div>
                      <div className="text-[11px] text-[var(--color-muted)]">
                        {ad.sponsor_name} · <code>{ad.slot_key}</code>{" "}
                        {ad.target_areas?.length > 0 ? `· ${ad.target_areas.join(", ")}` : "· Seluruh KL/Selangor"}
                      </div>
                      <div className="text-[11px] text-teal-800 truncate" title={ad.target_url}>
                        URL: <code>{ad.target_url}</code> · Tamat: {endLabel}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        aria-label={`Pilih tier untuk ${ad.title}`}
                        disabled={isBusy}
                        value={ad.tier}
                        onChange={(e) =>
                          void updateAd(ad.id, { tier: e.target.value }, `Tier dikemas kini kepada ${e.target.value}.`)
                        }
                        className="px-2 py-1 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] text-xs disabled:opacity-60"
                      >
                        <option value="standard">Standard (1×)</option>
                        <option value="premium">Premium (3×)</option>
                        <option value="takeover">Takeover (100% SOV)</option>
                      </select>
                    </td>
                    <td className="py-3 px-3 tabular-nums">
                      {ad.impressions_count} / <strong>{ad.clicks_count}</strong>
                    </td>
                    <td className="py-3 px-3 uppercase font-semibold">{ad.status}</td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                      {ad.status !== "active" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void updateAd(ad.id, { status: "active" }, "Kempen iklan diluluskan & disiarkan LIVE!")
                          }
                          className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold border-0 cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Lulus
                        </button>
                      )}
                      {ad.status === "active" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void updateAd(ad.id, { status: "paused" }, "Kempen dijeda.")}
                          className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
                        >
                          <Pause className="w-3 h-3" /> Jeda
                        </button>
                      )}
                      {ad.status === "paused" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void updateAd(ad.id, { status: "active" }, "Kempen disambung semula.")}
                          className="px-2.5 py-1 rounded bg-teal-700 text-white border-0 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
                        >
                          <Play className="w-3 h-3" /> Aktif
                        </button>
                      )}
                      {ad.status !== "rejected" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void updateAd(
                              ad.id,
                              { status: "rejected", rejection_reason: "Kreatif atau pautan tidak memenuhi garis panduan." },
                              "Kempen ditolak."
                            )
                          }
                          className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
                        >
                          <XCircle className="w-3 h-3" /> Tolak
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
