"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  TrendingUp,
  CheckCircle2,
  MessageCircle,
  Loader2,
  ShieldCheck,
  Info,
} from "lucide-react";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../lib/config";
import { getStoredAttribution, fireClientAdEvent } from "../../lib/attribution";
import { TurnstileWidget } from "../TurnstileWidget";

const CORRIDOR_BASE_PSF: Record<string, { min: number; max: number; yieldPct: number }> = {
  Setapak: { min: 380, max: 520, yieldPct: 5.5 },
  "Wangsa Maju": { min: 430, max: 600, yieldPct: 5.1 },
  Gombak: { min: 340, max: 470, yieldPct: 4.9 },
  "Taman Melawati": { min: 470, max: 660, yieldPct: 4.5 },
  Ampang: { min: 420, max: 640, yieldPct: 5.0 },
  Cheras: { min: 440, max: 660, yieldPct: 5.3 },
  "Petaling Jaya": { min: 550, max: 820, yieldPct: 4.6 },
  "Subang Jaya": { min: 500, max: 740, yieldPct: 4.8 },
  "Shah Alam": { min: 380, max: 540, yieldPct: 4.7 },
  Rawang: { min: 270, max: 390, yieldPct: 4.8 },
};

const TYPE_MULTIPLIER: Record<string, number> = {
  condo: 1.0,
  apartment: 0.82,
  terrace: 1.12,
  townhouse: 1.04,
  semi_d: 1.24,
};

const RENO_MULTIPLIER: Record<string, number> = {
  basic: 0.94,
  partial: 1.0,
  full: 1.1,
};

function formatRm(val: number): string {
  return `RM ${Math.round(val / 1000) * 1000 > 0 ? (Math.round(val / 1000) * 1000).toLocaleString("en-MY") : "0"}`;
}

export function MarketValueEstimator() {
  const [area, setArea] = useState("Setapak");
  const [propType, setPropType] = useState("condo");
  const [sqftInput, setSqftInput] = useState("1150");
  const [tenure, setTenure] = useState<"Freehold" | "Leasehold">("Leasehold");
  const [reno, setReno] = useState("partial");

  // Seller Lead Form
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [unitAddress, setUnitAddress] = useState("");
  const [pdpaConsent, setPdpaConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const turnstileEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const calc = useMemo(() => {
    const sqft = Math.max(300, Math.min(20000, Number(sqftInput.replace(/[^\d]/g, "")) || 1000));
    const base = CORRIDOR_BASE_PSF[area] || CORRIDOR_BASE_PSF.Setapak;
    const typeMult = TYPE_MULTIPLIER[propType] || 1;
    const renoMult = RENO_MULTIPLIER[reno] || 1;
    const tenureMult = tenure === "Freehold" ? 1.06 : 1.0;

    const psfLow = base.min * typeMult * renoMult * tenureMult;
    const psfHigh = base.max * typeMult * renoMult * tenureMult;
    const valLow = sqft * psfLow;
    const valHigh = sqft * psfHigh;
    const valMid = (valLow + valHigh) / 2;
    const estMonthlyRent = (valMid * (base.yieldPct / 100)) / 12;

    return {
      sqft,
      psfLow: Math.round(psfLow),
      psfHigh: Math.round(psfHigh),
      valLow,
      valHigh,
      valMid,
      estMonthlyRent: Math.round(estMonthlyRent / 50) * 50,
    };
  }, [area, propType, sqftInput, tenure, reno]);

  const handleRequestOfficialCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!ownerName.trim() || !ownerPhone.trim()) {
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
          source_page: "/semak-nilai-rumah",
          channel: "form",
          name: ownerName.trim(),
          phone: ownerPhone.trim(),
          budget_myr: Math.round(calc.valMid),
          message: `[SEMAKAN NILAI JPPH] ${area} · ${propType} · ${calc.sqft} kps · ${tenure} · Alamat: ${
            unitAddress.trim() || "-"
          } · Indikatif: ${formatRm(calc.valLow)} - ${formatRm(calc.valHigh)}`,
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
        setFormError(json.error || "Gagal menghantar permintaan. Sila cuba WhatsApp terus.");
        setTurnstileToken("");
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      fireClientAdEvent("lead_form_submit", {
        listingTitle: `Semakan Nilai ${area}`,
        priceMyr: Math.round(calc.valMid),
        eventId: json.event_id,
        refCode: json.ref_code,
      });

      setSubmittedRef(json.ref_code || "NP-VAL");
      setOwnerName("");
      setOwnerPhone("");
      setUnitAddress("");
      setPdpaConsent(false);
    } catch {
      setFormError("Ralat sambungan. Sila cuba semula.");
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const waDirectUrl = buildDirectWhatsAppUrl(
    `Hai Pasukan NextProp4U, saya pemilik rumah di ${area} (${calc.sqft} kps, ${tenure}). Anggaran indikatif di NextProp4U ialah ${formatRm(
      calc.valLow
    )} – ${formatRm(calc.valHigh)}. Boleh bantu semak nilai pasaran rasmi JPPH & penilai bank secara percuma?`
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Estimator Inputs */}
      <div className="lg:col-span-5 sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-5 text-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 mb-1">
            <TrendingUp className="w-4 h-4" />
            Parameter Hartanah Anda
          </div>
          <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
            Semak Anggaran Harga Pasaran
          </h2>
        </div>

        <div>
          <label htmlFor="val-area" className="block font-semibold text-[var(--color-ink)] mb-1.5">
            Kawasan / Koridor
          </label>
          <select
            id="val-area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-sm"
          >
            {Object.keys(CORRIDOR_BASE_PSF).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="val-type" className="block font-semibold text-[var(--color-ink)] mb-1.5">
              Jenis Hartanah
            </label>
            <select
              id="val-type"
              value={propType}
              onChange={(e) => setPropType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
            >
              <option value="condo">Kondominium / Residensi</option>
              <option value="apartment">Apartmen / Pangsapuri</option>
              <option value="terrace">Rumah Teres</option>
              <option value="townhouse">Townhouse</option>
              <option value="semi_d">Semi-D / Berkembar</option>
            </select>
          </div>
          <div>
            <label htmlFor="val-sqft" className="block font-semibold text-[var(--color-ink)] mb-1.5">
              Keluasan Binaan (kps)
            </label>
            <input
              id="val-sqft"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={sqftInput}
              onChange={(e) => setSqftInput(e.target.value.replace(/[^\d]/g, ""))}
              className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] tabular-nums"
              placeholder="1150"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="val-tenure" className="block font-semibold text-[var(--color-ink)] mb-1.5">
              Pegangan (Tenure)
            </label>
            <select
              id="val-tenure"
              value={tenure}
              onChange={(e) => setTenure(e.target.value as "Freehold" | "Leasehold")}
              className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
            >
              <option value="Leasehold">Leasehold</option>
              <option value="Freehold">Freehold</option>
            </select>
          </div>
          <div>
            <label htmlFor="val-reno" className="block font-semibold text-[var(--color-ink)] mb-1.5">
              Tahap Renovasi
            </label>
            <select
              id="val-reno"
              value={reno}
              onChange={(e) => setReno(e.target.value)}
              className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
            >
              <option value="basic">Unit Asal (Basic)</option>
              <option value="partial">Separa Renovasi</option>
              <option value="full">Renovasi Penuh / Extended</option>
            </select>
          </div>
        </div>

        <div className="p-3 rounded-md bg-[var(--color-paper-2)] border border-[var(--color-rule)]/70 text-[11px] text-[var(--color-muted)] flex items-start gap-2">
          <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <span>
            Julat ini adalah penanda aras indikatif berdasarkan data transaksi koridor. Nilai sebenar bergantung pada blok, tingkat, pemandangan, dan laporan penilai panel bank.
          </span>
        </div>
      </div>

      {/* Right Result + Official JPPH Check Lead Capture */}
      <div className="lg:col-span-7 space-y-6">
        <div
          className="rounded-xl p-6 sm:p-8 text-white shadow-xl space-y-4"
          style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300 block">
            Julat Nilai Pasaran Indikatif ({area} · {calc.sqft.toLocaleString("en-MY")} kps)
          </span>
          <div className="font-display text-3xl sm:text-4xl font-medium text-white tabular-nums">
            {formatRm(calc.valLow)} – {formatRm(calc.valHigh)}
          </div>
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/15 text-xs">
            <div className="p-3 rounded-lg bg-white/10">
              <div className="text-slate-300 text-[11px]">Penanda Aras PSF</div>
              <strong className="text-base text-white tabular-nums">
                RM {calc.psfLow} – RM {calc.psfHigh} / kps
              </strong>
            </div>
            <div className="p-3 rounded-lg bg-white/10">
              <div className="text-slate-300 text-[11px]">Anggaran Kadar Sewa Pasaran</div>
              <strong className="text-base text-teal-300 tabular-nums">
                ~RM {calc.estMonthlyRent.toLocaleString("en-MY")} / bln
              </strong>
            </div>
          </div>
        </div>

        {/* Official Free JPPH & Bank Valuation Lead Form */}
        <div className="sheet p-6 sm:p-7 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal max-w-none">
                Minta Semakan Nilai Pasaran Rasmi JPPH &amp; Panel Bank (Percuma)
              </h3>
              <p className="text-xs text-[var(--color-muted)] mt-1 m-0">
                Sesuai untuk pemilik yang merancang menjual, menyewakan, atau membuat <em>refinance</em> hartanah.
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          </div>

          {submittedRef ? (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2">
              <div className="font-semibold text-sm flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Permintaan Semakan Diterima (Rujukan: {submittedRef})
              </div>
              <p className="m-0">
                Kami akan menyemak rekod transaksi JPPH terkini &amp; penilai bank bagi bangunan/taman anda dan menghantar laporan melalui WhatsApp dalam masa 24 jam.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setTurnstileToken("");
                  setTurnstileResetKey((k) => k + 1);
                }}
                className="mt-1 px-3 py-1.5 rounded-md bg-white border border-emerald-300 text-emerald-900 font-semibold text-[11px] cursor-pointer hover:bg-emerald-100"
              >
                Semak Unit Lain
              </button>
            </div>
          ) : (
            <form onSubmit={handleRequestOfficialCheck} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="val-owner-name" className="block font-semibold mb-1">Nama Pemilik *</label>
                  <input
                    id="val-owner-name"
                    type="text"
                    required
                    maxLength={120}
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="cth: Mohd Hafiz"
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label htmlFor="val-owner-phone" className="block font-semibold mb-1">Nombor WhatsApp *</label>
                  <input
                    id="val-owner-phone"
                    type="tel"
                    required
                    maxLength={32}
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder="cth: 012-345 6789"
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="val-unit-address" className="block font-semibold mb-1">
                  Nama Kondominium / Taman &amp; Blok (Untuk Semakan Tepat JPPH)
                </label>
                <input
                  id="val-unit-address"
                  type="text"
                  maxLength={200}
                  value={unitAddress}
                  onChange={(e) => setUnitAddress(e.target.value)}
                  placeholder="cth: PV12 Platinum Lake, Blok B, Setapak"
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>

              <label className="flex items-start gap-2 text-[11px] text-[var(--color-ink-2)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pdpaConsent}
                  onChange={(e) => setPdpaConsent(e.target.checked)}
                  className="w-4 h-4 mt-0.5"
                />
                <span>
                  Saya bersetuju data ini diproses oleh {SITE_CONFIG.name} bagi semakan nilai hartanah selaras dengan{" "}
                  <Link href="/privasi" className="underline font-medium text-[var(--color-ink)]">
                    Notis Privasi PDPA 2024
                  </Link>
                  .
                </span>
              </label>

              <TurnstileWidget onToken={setTurnstileToken} resetKey={turnstileResetKey} />

              {formError && (
                <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-800">
                  {formError}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center gap-2 cursor-pointer border-0"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Hantar Permohonan Laporan Percuma
                </button>
                <a
                  href={waDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  Terus via WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
