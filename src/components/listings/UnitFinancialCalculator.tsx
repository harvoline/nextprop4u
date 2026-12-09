"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import type { MarketplaceListing } from "../../lib/listings/types";

function formatRm(val: number): string {
  return `RM ${Math.round(val).toLocaleString("en-MY")}`;
}

function calcMotStampDuty(price: number, isFirstHome: boolean): number {
  if (price <= 0) return 0;
  if (isFirstHome && price <= 500000) return 0;
  let duty = 0;
  let rem = price;
  const t1 = Math.min(rem, 100000);
  duty += t1 * 0.01;
  rem -= t1;
  if (rem > 0) {
    const t2 = Math.min(rem, 400000);
    duty += t2 * 0.02;
    rem -= t2;
  }
  if (rem > 0) {
    const t3 = Math.min(rem, 500000);
    duty += t3 * 0.03;
    rem -= t3;
  }
  if (rem > 0) duty += rem * 0.04;
  return duty;
}

function calcSro2023Fee(amount: number): number {
  if (amount <= 0) return 0;
  let fee = 0;
  let rem = amount;
  const t1 = Math.min(rem, 500000);
  fee += Math.max(500, t1 * 0.0125);
  rem -= t1;
  if (rem > 0) {
    const t2 = Math.min(rem, 500000);
    fee += t2 * 0.01;
    rem -= t2;
  }
  if (rem > 0) {
    const t3 = Math.min(rem, 2000000);
    fee += t3 * 0.0075;
    rem -= t3;
  }
  if (rem > 0) fee += rem * 0.006;
  return fee;
}

export function UnitFinancialCalculator({ listing }: { listing: MarketplaceListing }) {
  const isRent = listing.purpose === "rent";
  const [saleTab, setSaleTab] = useState<"dsr" | "entry">("dsr");

  // Sale inputs pre-filled with this unit's price
  const [loanMargin, setLoanMargin] = useState(90);
  const [tenureYears, setTenureYears] = useState(35);
  const [interestRate, setInterestRate] = useState(4.15);
  const [netSalaryInput, setNetSalaryInput] = useState("6500");
  const [commitInput, setCommitInput] = useState("1000");
  const [isFirstHome, setIsFirstHome] = useState(true);
  const [zeroMovingCost, setZeroMovingCost] = useState(false);

  // Rent inputs pre-filled with this unit's monthly rent
  const [tenancyYears, setTenancyYears] = useState(1);
  const [utilityMonths, setUtilityMonths] = useState(0.5);
  const [keysDeposit, setKeysDeposit] = useState(100);

  const saleCalc = useMemo(() => {
    const price = Math.max(0, Number(listing.price_myr) || 0);
    const loanAmount = price * (loanMargin / 100);
    const deposit = price - loanAmount;
    const r = interestRate / 100 / 12;
    const n = tenureYears * 12;
    const factor = Math.pow(1 + r, n);
    const monthly = loanAmount > 0 && n > 0 ? (loanAmount * r * factor) / (factor - 1) : 0;

    const netSalary = Math.max(0, Number(netSalaryInput.replace(/[^\d]/g, "")) || 0);
    const commit = Math.max(0, Number(commitInput.replace(/[^\d]/g, "")) || 0);
    const dsrPct = netSalary > 0 ? ((commit + monthly) / netSalary) * 100 : 0;
    const dsrVerdict: "missing_income" | "pass" | "borderline" | "high" =
      netSalary <= 0
        ? "missing_income"
        : dsrPct <= 60
        ? "pass"
        : dsrPct <= 70
        ? "borderline"
        : "high";

    const motDuty = calcMotStampDuty(price, isFirstHome);
    const loanDuty = isFirstHome && price <= 500000 ? 0 : loanAmount * 0.005;
    const spaLegal = price > 0 ? calcSro2023Fee(price) * 1.08 : 0;
    const loanLegal = zeroMovingCost || loanAmount <= 0 ? 0 : calcSro2023Fee(loanAmount) * 1.08;
    const valuation =
      zeroMovingCost || price <= 0 ? 0 : Math.min(2500, Math.max(1000, price * 0.0025));
    const totalUpfrontCash = deposit + motDuty + loanDuty + spaLegal + loanLegal + valuation;

    return {
      price,
      loanAmount,
      deposit,
      monthly,
      netSalary,
      commit,
      dsrPct,
      dsrVerdict,
      motDuty,
      loanDuty,
      spaLegal,
      loanLegal,
      valuation,
      totalUpfrontCash,
    };
  }, [
    listing.price_myr,
    loanMargin,
    tenureYears,
    interestRate,
    netSalaryInput,
    commitInput,
    isFirstHome,
    zeroMovingCost,
  ]);

  const rentCalc = useMemo(() => {
    const rent = Math.max(0, Number(listing.price_myr) || 0);
    if (rent <= 0) {
      return {
        rent: 0,
        security: 0,
        advance: 0,
        utility: 0,
        stamping: 0,
        adminFee: 0,
        totalMoveIn: 0,
        refundable: 0,
      };
    }
    const security = rent * 2;
    const advance = rent;
    const utility = rent * utilityMonths;
    const annualRent = rent * 12;
    const taxable = Math.max(0, annualRent - 2400);
    const ratePer250 = tenancyYears <= 1 ? 1 : tenancyYears <= 3 ? 2 : 4;
    const stamping = Math.ceil(taxable / 250) * ratePer250 + 10;
    const adminFee = rent <= 1000 ? 150 : rent <= 2500 ? 250 : 350;
    const totalMoveIn = security + advance + utility + keysDeposit + stamping + adminFee;
    const refundable = security + utility + keysDeposit;

    return {
      rent,
      security,
      advance,
      utility,
      stamping,
      adminFee,
      totalMoveIn,
      refundable,
    };
  }, [listing.price_myr, tenancyYears, utilityMonths, keysDeposit]);

  return (
    <section
      id="kalkulator-unit"
      className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 mb-1">
            <Calculator className="w-3.5 h-3.5" />
            Kalkulator Interaktif Unit Ini (Diisi Automatik: {formatRm(listing.price_myr)})
          </div>
          <h2 className="font-display text-xl sm:text-2xl text-[var(--color-ink)] m-0 font-normal max-w-none">
            {isRent
              ? "Kira Deposit Masuk (2+1+0.5) & Stamping LHDN Unit Ini"
              : "Semak Ansuran, Kelayakan DSR & Kos Tunai Masuk Unit Ini"}
          </h2>
        </div>

        {!isRent && (
          <div
            role="tablist"
            aria-label="Mod kalkulator unit"
            className="inline-flex rounded-lg bg-[var(--color-paper-2)] p-1 border border-[var(--color-rule)] shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={saleTab === "dsr"}
              onClick={() => setSaleTab("dsr")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer border-0 ${
                saleTab === "dsr"
                  ? "bg-slate-900 text-white"
                  : "bg-transparent text-[var(--color-ink-2)]"
              }`}
            >
              Ansuran &amp; DSR
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={saleTab === "entry"}
              onClick={() => setSaleTab("entry")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer border-0 ${
                saleTab === "entry"
                  ? "bg-slate-900 text-white"
                  : "bg-transparent text-[var(--color-ink-2)]"
              }`}
            >
              Kos Tunai Masuk
            </button>
          </div>
        )}
      </div>

      {isRent ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start text-xs">
          <div className="md:col-span-5 space-y-3">
            <div>
              <label htmlFor="unit-rent-years" className="block font-semibold mb-1">
                Tempoh Perjanjian Sewa
              </label>
              <select
                id="unit-rent-years"
                value={tenancyYears}
                onChange={(e) => setTenancyYears(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              >
                <option value={1}>1 Tahun (Kadar LHDN RM1/RM250)</option>
                <option value={2}>2 Tahun (Kadar LHDN RM2/RM250)</option>
                <option value={3}>3 Tahun (Kadar LHDN RM2/RM250)</option>
              </select>
            </div>
            <div>
              <label htmlFor="unit-rent-util" className="block font-semibold mb-1">
                Deposit Utiliti (Air / Elektrik)
              </label>
              <select
                id="unit-rent-util"
                value={utilityMonths}
                onChange={(e) => setUtilityMonths(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              >
                <option value={0.5}>0.5 Bulan Sewa (Standard)</option>
                <option value={1}>1.0 Bulan Sewa</option>
              </select>
            </div>
            <div>
              <label htmlFor="unit-rent-keys" className="block font-semibold mb-1">
                Deposit Kad Akses &amp; Kunci
              </label>
              <select
                id="unit-rent-keys"
                value={keysDeposit}
                onChange={(e) => setKeysDeposit(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              >
                <option value={100}>RM 100</option>
                <option value={200}>RM 200</option>
                <option value={300}>RM 300</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-7 space-y-3">
            <div
              className="rounded-xl p-5 text-white shadow-lg"
              style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
            >
              <div className="text-[11px] uppercase tracking-wider text-teal-300 font-semibold">
                Jumlah Tunai Diperlukan Untuk Masuk Rumah
              </div>
              <div className="font-display text-3xl text-white tabular-nums mt-1">
                {formatRm(rentCalc.totalMoveIn)}
              </div>
              <div className="text-[11px] text-slate-300 mt-1">
                Daripada jumlah ini, <strong className="text-teal-300">{formatRm(rentCalc.refundable)}</strong> boleh dituntut semula apabila tamat sewaan.
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[var(--color-paper-2)]/70 border border-[var(--color-rule)]/70 space-y-1.5">
              <div className="flex justify-between">
                <span>Sewa Bulan Pertama (1 Bulan):</span>
                <strong className="tabular-nums">{formatRm(rentCalc.advance)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Deposit Sekuriti (2 Bulan · Refundable):</span>
                <strong className="tabular-nums">{formatRm(rentCalc.security)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Deposit Utiliti + Kunci (Refundable):</span>
                <strong className="tabular-nums">
                  {formatRm(rentCalc.utility + keysDeposit)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Duti Setem LHDN ({tenancyYears} thn) + Penyediaan Perjanjian:</span>
                <strong className="tabular-nums">
                  {formatRm(rentCalc.stamping + rentCalc.adminFee)}
                </strong>
              </div>
            </div>
          </div>
        </div>
      ) : saleTab === "dsr" ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start text-xs">
          <div className="md:col-span-5 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="unit-margin" className="block font-semibold mb-1">
                  Margin Pinjaman
                </label>
                <select
                  id="unit-margin"
                  value={loanMargin}
                  onChange={(e) => setLoanMargin(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  <option value={90}>90% (Standard)</option>
                  <option value={100}>100% (SJKP / Rumah 1)</option>
                  <option value={80}>80% (Deposit 20%)</option>
                </select>
              </div>
              <div>
                <label htmlFor="unit-tenure" className="block font-semibold mb-1">
                  Tempoh (Tahun)
                </label>
                <select
                  id="unit-tenure"
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  <option value={35}>35 Tahun</option>
                  <option value={30}>30 Tahun</option>
                  <option value={25}>25 Tahun</option>
                  <option value={20}>20 Tahun</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="unit-rate" className="block font-semibold mb-1">
                Kadar Faedah Bank ({interestRate.toFixed(2)}% setahun)
              </label>
              <input
                id="unit-rate"
                type="range"
                min={3.6}
                max={5.0}
                step={0.05}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="unit-salary" className="block font-semibold mb-1">
                  Gaji Bersih Bulanan (RM)
                </label>
                <input
                  id="unit-salary"
                  type="text"
                  inputMode="numeric"
                  value={netSalaryInput}
                  onChange={(e) => setNetSalaryInput(e.target.value.replace(/[^\d]/g, ""))}
                  className="w-full px-2.5 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="unit-commit" className="block font-semibold mb-1">
                  Komitmen Sedia Ada (RM)
                </label>
                <input
                  id="unit-commit"
                  type="text"
                  inputMode="numeric"
                  value={commitInput}
                  onChange={(e) => setCommitInput(e.target.value.replace(/[^\d]/g, ""))}
                  className="w-full px-2.5 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="md:col-span-7 space-y-3">
            <div
              className="rounded-xl p-5 text-white shadow-lg space-y-3"
              style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-teal-300 font-semibold">
                    Anggaran Ansuran Bulanan ({loanMargin}% · {tenureYears} thn)
                  </div>
                  <div className="font-display text-3xl text-white tabular-nums mt-0.5">
                    {formatRm(saleCalc.monthly)}{" "}
                    <span className="text-sm font-sans text-slate-300">/ bulan</span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${
                    saleCalc.dsrVerdict === "missing_income"
                      ? "bg-slate-700/80 text-slate-200 border border-slate-500/50"
                      : saleCalc.dsrVerdict === "pass"
                      ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                      : saleCalc.dsrVerdict === "borderline"
                      ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                      : "bg-rose-500/20 text-rose-200 border border-rose-400/40"
                  }`}
                >
                  {saleCalc.dsrVerdict === "pass" ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  )}
                  {saleCalc.dsrVerdict === "missing_income"
                    ? "Isi Gaji Bersih"
                    : `DSR ${saleCalc.dsrPct.toFixed(1)}%`}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/15">
                <div className="p-2.5 rounded-lg bg-white/10">
                  <div className="text-[10px] text-slate-300">Jumlah Pinjaman Bank</div>
                  <strong className="text-sm text-white tabular-nums">
                    {formatRm(saleCalc.loanAmount)}
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-white/10">
                  <div className="text-[10px] text-slate-300">Status Kelayakan DSR</div>
                  <strong className="text-sm text-teal-300">
                    {saleCalc.dsrVerdict === "missing_income"
                      ? "Masukkan gaji bersih bulanan"
                      : saleCalc.dsrVerdict === "pass"
                      ? "Layak (Zon Selamat ≤60%)"
                      : saleCalc.dsrVerdict === "borderline"
                      ? "Hampir Had (60%–70%)"
                      : "Melebihi Had (>70%)"}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start text-xs">
          <div className="md:col-span-5 space-y-3">
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--color-paper)] border border-[var(--color-rule)] cursor-pointer">
              <input
                type="checkbox"
                checked={isFirstHome}
                onChange={(e) => setIsFirstHome(e.target.checked)}
                className="w-4 h-4 mt-0.5"
              />
              <span>
                <strong className="block">Pembeli Rumah Pertama</strong>
                <span className="text-[11px] text-[var(--color-muted)]">
                  Pengecualian 100% Duti Setem MOT &amp; Pinjaman bagi hartanah ≤ RM500,000.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--color-paper)] border border-[var(--color-rule)] cursor-pointer">
              <input
                type="checkbox"
                checked={zeroMovingCost}
                onChange={(e) => setZeroMovingCost(e.target.checked)}
                className="w-4 h-4 mt-0.5"
              />
              <span>
                <strong className="block">Pakej Zero Moving Cost (ZMC)</strong>
                <span className="text-[11px] text-[var(--color-muted)]">
                  Kos guaman pinjaman &amp; yuran penilaian diserap dalam pakej bank.
                </span>
              </span>
            </label>
          </div>

          <div className="md:col-span-7 space-y-3">
            <div
              className="rounded-xl p-5 text-white shadow-lg"
              style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
            >
              <div className="text-[11px] uppercase tracking-wider text-teal-300 font-semibold">
                Anggaran Keseluruhan Modal Tunai Masuk
              </div>
              <div className="font-display text-3xl text-white tabular-nums mt-1">
                {formatRm(saleCalc.totalUpfrontCash)}
              </div>
              <div className="text-[11px] text-slate-300 mt-1">
                Termasuk deposit {100 - loanMargin}% ({formatRm(saleCalc.deposit)}), duti setem MOT &amp; fi guaman SRO 2023 (+8% SST).
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[var(--color-paper-2)]/70 border border-[var(--color-rule)]/70 space-y-1.5">
              <div className="flex justify-between">
                <span>Deposit ({100 - loanMargin}%):</span>
                <strong className="tabular-nums">{formatRm(saleCalc.deposit)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Duti Setem Pindah Milik (MOT):</span>
                <strong className="tabular-nums text-emerald-800">
                  {saleCalc.motDuty === 0 ? "RM 0 (Pengecualian)" : formatRm(saleCalc.motDuty)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Duti Setem Perjanjian Pinjaman (0.5%):</span>
                <strong className="tabular-nums">{formatRm(saleCalc.loanDuty)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Fi Guaman SPA &amp; Pinjaman (SRO 2023 + 8% SST):</span>
                <strong className="tabular-nums">
                  {formatRm(saleCalc.spaLegal + saleCalc.loanLegal)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Anggaran Yuran Penilaian Bank:</span>
                <strong className="tabular-nums">{formatRm(saleCalc.valuation)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-[var(--color-rule)]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[var(--color-muted)]">
          Ingin kiraan penuh termasuk MRTT/MLTT atau Rental Yield pelaburan?
        </span>
        <Link
          href={isRent ? "/kalkulator/deposit-sewa-rumah" : "/kalkulator/kos-beli-rumah"}
          className="font-semibold text-teal-800 hover:underline inline-flex items-center gap-1"
        >
          Buka Kalkulator Penuh
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
