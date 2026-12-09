"use client";

import { useState, useMemo } from "react";
import { MatchingListingsStrip } from "../listings/MatchingListingsStrip";
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Info,
  Wallet,
  Receipt,
  HelpCircle,
} from "lucide-react";

const WHATSAPP_NUMBER = "601158683907";

function formatRm(val: number) {
  return `RM ${Math.round(val).toLocaleString("en-MY")}`;
}

function parseNum(raw: string): number {
  const cleaned = raw.replace(/[^\d.]/g, "");
  const p = parseFloat(cleaned);
  return Number.isFinite(p) ? p : 0;
}

export function RentalDepositCalculator() {
  const [rentInput, setRentInput] = useState<string>("1500");
  const [depositScheme, setDepositScheme] = useState<"standard" | "budget" | "custom">("standard");
  const [customSecurityMonths, setCustomSecurityMonths] = useState<number>(2);
  const [customUtilityRatio, setCustomUtilityRatio] = useState<number>(0.5);
  const [accessCardCount, setAccessCardCount] = useState<number>(2);
  const [accessCardRate, setAccessCardRate] = useState<number>(50);
  const [includeAgreementFee, setIncludeAgreementFee] = useState<boolean>(true);
  const [tenancyDurationYears, setTenancyDurationYears] = useState<number>(1);

  const monthlyRent = useMemo(() => parseNum(rentInput), [rentInput]);

  const calc = useMemo(() => {
    const rent = Math.max(0, monthlyRent);

    // Security Deposit months
    let securityMonths = 2;
    let utilityMonths = 0.5;

    if (depositScheme === "budget") {
      securityMonths = 1;
      utilityMonths = 0.5;
    } else if (depositScheme === "custom") {
      securityMonths = customSecurityMonths;
      utilityMonths = customUtilityRatio;
    }

    // 1. Advance Rental (1 month)
    const advanceRental = rent;

    // 2. Security Deposit
    const securityDeposit = rent * securityMonths;

    // 3. Utility Deposit
    const utilityDeposit = rent * utilityMonths;

    // 4. Access Card & Key Deposit
    const keyDeposit = accessCardCount * accessCardRate;

    // 5. Tenancy Agreement & LHDN Stamping
    let tenancyStamping = 0;
    let agreementAdminFee = 0;

    if (includeAgreementFee && rent > 0) {
      const annualRent = rent * 12;
      const taxable = Math.max(0, annualRent - 2400);
      const units = Math.ceil(taxable / 250);
      let ratePerUnit = 1;
      if (tenancyDurationYears === 2 || tenancyDurationYears === 3) ratePerUnit = 2;
      if (tenancyDurationYears > 3) ratePerUnit = 4;

      const baseStamp = units * ratePerUnit;
      const duplicateStamp = 10; // 1 duplicate copy
      tenancyStamping = baseStamp + duplicateStamp;
      agreementAdminFee = rent <= 1000 ? 150 : rent <= 2500 ? 250 : 350;
    }

    const totalAgreementCost = tenancyStamping + agreementAdminFee;

    // Grand Total
    const totalMoveInCost = advanceRental + securityDeposit + utilityDeposit + keyDeposit + totalAgreementCost;

    // Refundable vs Non-refundable
    const totalRefundable = securityDeposit + utilityDeposit + keyDeposit;
    const totalNonRefundable = advanceRental + totalAgreementCost;

    return {
      monthlyRent: rent,
      advanceRental,
      securityDeposit,
      securityMonths,
      utilityDeposit,
      utilityMonths,
      keyDeposit,
      tenancyStamping,
      agreementAdminFee,
      totalAgreementCost,
      totalMoveInCost,
      totalRefundable,
      totalNonRefundable,
    };
  }, [
    monthlyRent,
    depositScheme,
    customSecurityMonths,
    customUtilityRatio,
    accessCardCount,
    accessCardRate,
    includeAgreementFee,
    tenancyDurationYears,
  ]);

  const whatsappMessage = encodeURIComponent(
    `Hai Pasukan NextProp4U, saya nak semak anggaran kos sewa rumah:\n` +
      `- Sewa Bulanan: ${formatRm(calc.monthlyRent)}\n` +
      `- Skim Deposit: ${depositScheme === "standard" ? "2+1+0.5 (Standard)" : depositScheme === "budget" ? "1+1+0.5 (Bajet)" : "Kustom"}\n` +
      `- Anggaran Jumlah Masuk Rumah: ${formatRm(calc.totalMoveInCost)}\n` +
      `- Boleh Tuntut Semula (Refundable): ${formatRm(calc.totalRefundable)}\n\n` +
      `Boleh bantu cadangkan unit sewa berbaloi di kawasan Setapak / KL / Selangor?`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Input Parameters Panel */}
      <div className="lg:col-span-5 sheet p-6 sm:p-8 space-y-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-700 mb-1">
            <KeyRound className="w-4 h-4" />
            Parameter Sewaan Rumah
          </div>
          <h3 className="font-display text-xl font-medium text-[var(--color-ink)] m-0">
            Maklumat Kadar Sewa &amp; Deposit
          </h3>
          <p className="text-xs text-[var(--color-muted)] mt-1">
            Kira bajet tunai sebenar yang perlu disediakan sebelum mengambil kunci rumah sewa.
          </p>
        </div>

        {/* Monthly Rent Input */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-ink)] mb-2">
            Kadar Sewa Bulanan (RM)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[var(--color-muted)]">
              RM
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={rentInput}
              onChange={(e) => setRentInput(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 text-base font-semibold text-[var(--color-ink)] bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-md focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 tabular-nums"
              placeholder="1500"
            />
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {[1000, 1300, 1500, 1800, 2200, 3000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setRentInput(val.toString())}
                className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                  calc.monthlyRent === val
                    ? "bg-purple-100 border-purple-400 text-purple-900 font-medium"
                    : "bg-[var(--color-paper-2)] border-[var(--color-rule)]/80 text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)]"
                }`}
              >
                RM {val.toLocaleString("en-MY")}
              </button>
            ))}
          </div>
        </div>

        {/* Deposit Scheme Choice */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-ink)] mb-2">
            Pakej Formula Deposit
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDepositScheme("standard")}
              className={`p-2.5 text-left rounded-md border text-xs transition-all ${
                depositScheme === "standard"
                  ? "bg-purple-50 border-purple-600 text-purple-950 font-medium ring-1 ring-purple-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">2 + 1 + 0.5</strong>
              <span className="text-[10px] text-[var(--color-muted)] leading-tight block mt-0.5">
                Standard Pasaran KL
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDepositScheme("budget")}
              className={`p-2.5 text-left rounded-md border text-xs transition-all ${
                depositScheme === "budget"
                  ? "bg-purple-50 border-purple-600 text-purple-950 font-medium ring-1 ring-purple-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">1 + 1 + 0.5</strong>
              <span className="text-[10px] text-[var(--color-muted)] leading-tight block mt-0.5">
                Skim Ringan / Promo
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDepositScheme("custom")}
              className={`p-2.5 text-left rounded-md border text-xs transition-all ${
                depositScheme === "custom"
                  ? "bg-purple-50 border-purple-600 text-purple-950 font-medium ring-1 ring-purple-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">Kustom</strong>
              <span className="text-[10px] text-[var(--color-muted)] leading-tight block mt-0.5">
                Tetapkan Sendiri
              </span>
            </button>
          </div>
        </div>

        {/* Custom Sliders (only if custom chosen) */}
        {depositScheme === "custom" && (
          <div className="p-3.5 rounded-md bg-[var(--color-paper-2)] border border-[var(--color-rule)] space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[var(--color-ink)] font-medium">Deposit Keselamatan (Security):</span>
                <span className="font-semibold text-purple-700">{customSecurityMonths} Bulan</span>
              </div>
              <input
                type="range"
                min="1"
                max="3"
                step="0.5"
                value={customSecurityMonths}
                onChange={(e) => setCustomSecurityMonths(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[var(--color-ink)] font-medium">Deposit Utiliti (Api/Air):</span>
                <span className="font-semibold text-purple-700">{customUtilityRatio} Bulan</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.25"
                value={customUtilityRatio}
                onChange={(e) => setCustomUtilityRatio(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          </div>
        )}

        {/* Access Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
              Kad Akses / Kunci
            </label>
            <select
              value={accessCardCount}
              onChange={(e) => setAccessCardCount(parseInt(e.target.value, 10))}
              className="w-full px-3 py-2 text-xs font-medium bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-md focus:outline-none focus:border-purple-600"
            >
              <option value={0}>Tiada (RM 0)</option>
              <option value={1}>1 Keping</option>
              <option value={2}>2 Keping (Standard)</option>
              <option value={3}>3 Keping</option>
              <option value={4}>4 Keping</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
              Kadar / Sekeping (RM)
            </label>
            <input
              type="number"
              min="0"
              step="10"
              value={accessCardRate}
              onChange={(e) => setAccessCardRate(Math.max(0, parseInt(e.target.value || "0", 10)))}
              className="w-full px-3 py-2 text-xs font-medium bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-md focus:outline-none focus:border-purple-600 tabular-nums"
              placeholder="50"
            />
          </div>
        </div>

        {/* Agreement & Stamping Toggle */}
        <div className="pt-2 border-t border-[var(--color-rule)]/60">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAgreementFee}
              onChange={(e) => setIncludeAgreementFee(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
            />
            <div>
              <strong className="text-xs font-semibold text-[var(--color-ink)] block">
                Sertakan Tenancy Agreement &amp; Duti Setem LHDN
              </strong>
              <span className="text-[11px] text-[var(--color-muted)] block mt-0.5 leading-snug">
                Anggaran caj draf perjanjian profesional dan duti setem sah LHDN.
              </span>
            </div>
          </label>

          {includeAgreementFee && (
            <div className="mt-3 pl-7">
              <label className="block text-[11px] font-medium text-[var(--color-ink-2)] mb-1">
                Tempoh Kontrak Sewa:
              </label>
              <select
                value={tenancyDurationYears}
                onChange={(e) => setTenancyDurationYears(parseInt(e.target.value, 10))}
                className="w-full px-2.5 py-1.5 text-xs bg-[var(--color-paper)] border border-[var(--color-rule)] rounded focus:outline-none focus:border-purple-600"
              >
                <option value={1}>1 Tahun (Kadar Duti Setem RM1/unit)</option>
                <option value={2}>2 Tahun (Kadar Duti Setem RM2/unit)</option>
                <option value={3}>3 Tahun (Kadar Duti Setem RM2/unit)</option>
                <option value={4}>Lebih 3 Tahun (Kadar Duti Setem RM4/unit)</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Breakdown Readout Panel */}
      <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
        <div className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
          <div
            className="rounded-xl p-6 text-white shadow-lg mb-6"
            style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block mb-1">
              Anggaran Jumlah Tunai Masuk Rumah (Move-In Cost)
            </span>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-3xl sm:text-4xl font-display font-medium text-white tabular-nums">
                {formatRm(calc.totalMoveInCost)}
              </span>
              <span className="text-xs text-slate-300 font-medium">
                (untuk sewa {formatRm(calc.monthlyRent)}/bln)
              </span>
            </div>
          </div>

          {/* Refundable vs Non-refundable Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-1.5 text-emerald-800 text-[11px] font-semibold uppercase tracking-wider mb-1">
                <Wallet className="w-3.5 h-3.5" />
                Boleh Dituntut Semula (Refundable)
              </div>
              <div className="text-xl font-display font-medium text-emerald-950 tabular-nums">
                {formatRm(calc.totalRefundable)}
              </div>
              <p className="text-[11px] text-emerald-800/90 mt-1 m-0 leading-tight">
                Dipulangkan selepas tamat tempoh sewaan jika tiada tunggakan atau kerosakan.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200">
              <div className="flex items-center gap-1.5 text-amber-800 text-[11px] font-semibold uppercase tracking-wider mb-1">
                <Receipt className="w-3.5 h-3.5" />
                Bayaran Semasa (Non-refundable)
              </div>
              <div className="text-xl font-display font-medium text-amber-950 tabular-nums">
                {formatRm(calc.totalNonRefundable)}
              </div>
              <p className="text-[11px] text-amber-800/90 mt-1 m-0 leading-tight">
                Sewa bulan pertama ({formatRm(calc.advanceRental)}) &amp; kos perjanjian sah LHDN.
              </p>
            </div>
          </div>

          {/* Itemized Table Breakdown */}
          <div className="space-y-3 pt-1 text-xs">
            <div className="bg-[var(--color-paper-2)]/60 p-3.5 rounded-md space-y-2">
              <div className="flex justify-between font-semibold text-[var(--color-ink)] pb-1 border-b border-[var(--color-rule)]/60">
                <span>Pecahan Komponen Bayaran</span>
                <span>Jumlah (RM)</span>
              </div>

              <div className="flex justify-between py-1 border-b border-[var(--color-rule)]/40 text-[var(--color-ink-2)]">
                <div>
                  <strong className="text-[var(--color-ink)] block">1. Sewa Bulan Pertama (Advance Rental)</strong>
                  <span className="text-[11px] text-[var(--color-muted)]">Bayaran penggunaan sewa untuk bulan pertama</span>
                </div>
                <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                  {formatRm(calc.advanceRental)}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-[var(--color-rule)]/40 text-[var(--color-ink-2)]">
                <div>
                  <strong className="text-[var(--color-ink)] block">
                    2. Deposit Keselamatan ({calc.securityMonths} Bulan)
                  </strong>
                  <span className="text-[11px] text-emerald-700 font-medium">Boleh dituntut semula (Refundable)</span>
                </div>
                <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                  {formatRm(calc.securityDeposit)}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-[var(--color-rule)]/40 text-[var(--color-ink-2)]">
                <div>
                  <strong className="text-[var(--color-ink)] block">
                    3. Deposit Utiliti ({calc.utilityMonths} Bulan)
                  </strong>
                  <span className="text-[11px] text-emerald-700 font-medium">Boleh dituntut semula (Refundable)</span>
                </div>
                <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                  {formatRm(calc.utilityDeposit)}
                </span>
              </div>

              {calc.keyDeposit > 0 && (
                <div className="flex justify-between py-1 border-b border-[var(--color-rule)]/40 text-[var(--color-ink-2)]">
                  <div>
                    <strong className="text-[var(--color-ink)] block">
                      4. Deposit Kad Akses &amp; Kunci ({accessCardCount} unit)
                    </strong>
                    <span className="text-[11px] text-emerald-700 font-medium">Dipulangkan bila serah kunci/kad</span>
                  </div>
                  <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                    {formatRm(calc.keyDeposit)}
                  </span>
                </div>
              )}

              {includeAgreementFee && (
                <div className="flex justify-between py-1 text-[var(--color-ink-2)]">
                  <div>
                    <strong className="text-[var(--color-ink)] block">
                      5. Perjanjian Sewa &amp; Duti Setem LHDN ({tenancyDurationYears} Tahun)
                    </strong>
                    <span className="text-[11px] text-[var(--color-muted)]">
                      Duti setem rasmi ({formatRm(calc.tenancyStamping)}) + fi draf ({formatRm(calc.agreementAdminFee)})
                    </span>
                  </div>
                  <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                    {formatRm(calc.totalAgreementCost)}
                  </span>
                </div>
              )}
            </div>

            {/* Total Highlight Bar */}
            <div className="p-4 rounded-md bg-[var(--color-paper-2)] border border-[var(--color-rule)] flex justify-between items-center mt-4">
              <div>
                <strong className="text-sm text-[var(--color-ink)] block">Jumlah Tunai Perlu Disediakan</strong>
                <span className="text-[11px] text-[var(--color-muted)]">
                  Dibayar sebelum atau semasa tarikh serahan kunci (*handover*)
                </span>
              </div>
              <span className="text-xl sm:text-2xl font-display font-semibold text-purple-700 tabular-nums">
                {formatRm(calc.totalMoveInCost)}
              </span>
            </div>
          </div>

          {/* Legal / Tenant Security Badge */}
          <div className="p-3.5 rounded-md mt-6 bg-purple-50 border border-purple-200 text-purple-950 flex items-start gap-2.5 text-xs">
            <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
            <div>
              <strong>Tip Sewaan NextProp4U:</strong>
              <p className="m-0 mt-0.5 opacity-90 leading-relaxed">
                Pastikan resit rasmi dikeluarkan bagi setiap bayaran deposit dan pastikan klausa pemulangan deposit dalam tempoh 14–30 hari selepas tamat kontrak dinyatakan dengan jelas dalam Tenancy Agreement anda.
              </p>
            </div>
          </div>

          {/* WhatsApp Direct Inquiry Button */}
          <div className="mt-6 pt-5 border-t border-[var(--color-rule)]/60">
            <a
              href={whatsappUrl}
              className="btn btn--primary w-full text-center inline-flex items-center justify-center gap-2 text-xs py-3 whitespace-normal leading-snug"
            >
              <span>Dapatkan Bantuan Cari Rumah Sewa di KL &amp; Selangor</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>
      </div>

      <div className="lg:col-span-12">
        <MatchingListingsStrip purpose="rent" budgetMyr={calc.monthlyRent} />
      </div>
    </div>
  );
}
