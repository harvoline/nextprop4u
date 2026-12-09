"use client";

import { useState, useMemo } from "react";
import { MatchingListingsStrip } from "../listings/MatchingListingsStrip";
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Info,
  Wallet,
  Receipt,
  Sparkles,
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

// MOT Stamp Duty Scale
function calcMotStampDuty(price: number, isFirstHome: boolean): number {
  if (price <= 0) return 0;
  if (isFirstHome && price <= 500000) return 0; // 100% exemption for first home <= RM500k

  let duty = 0;
  let rem = price;

  // First 100k @ 1%
  const t1 = Math.min(rem, 100000);
  duty += t1 * 0.01;
  rem -= t1;

  // Next 400k (100k-500k) @ 2%
  if (rem > 0) {
    const t2 = Math.min(rem, 400000);
    duty += t2 * 0.02;
    rem -= t2;
  }

  // Next 500k (500k-1M) @ 3%
  if (rem > 0) {
    const t3 = Math.min(rem, 500000);
    duty += t3 * 0.03;
    rem -= t3;
  }

  // Exceeding 1M @ 4%
  if (rem > 0) {
    duty += rem * 0.04;
  }

  return duty;
}

// Solicitors' Remuneration Order (SRO 2023) Legal Fees
function calcLegalFeeSRO2023(amount: number): number {
  if (amount <= 0) return 0;
  let fee = 0;
  let rem = amount;

  // First RM500k @ 1.25% (min RM500)
  const t1 = Math.min(rem, 500000);
  fee += Math.max(500, t1 * 0.0125);
  rem -= t1;

  // Next RM500k (up to RM1M) @ 1.00%
  if (rem > 0) {
    const t2 = Math.min(rem, 500000);
    fee += t2 * 0.01;
    rem -= t2;
  }

  // Next RM2M (up to RM3M) @ 0.75%
  if (rem > 0) {
    const t3 = Math.min(rem, 2000000);
    fee += t3 * 0.0075;
    rem -= t3;
  }

  // Next RM2M (up to RM5M) @ 0.60%
  if (rem > 0) {
    const t4 = Math.min(rem, 2000000);
    fee += t4 * 0.006;
    rem -= t4;
  }

  // Exceeding RM5M @ 0.50%
  if (rem > 0) {
    fee += rem * 0.005;
  }

  return fee;
}

// Valuation Fee Scale (Seventh Schedule LPPEH)
function calcValuationFee(price: number): number {
  if (price <= 0) return 0;
  let fee = 0;
  let rem = price;

  // First RM100k @ 0.25% (min RM300)
  const t1 = Math.min(rem, 100000);
  fee += Math.max(300, t1 * 0.0025);
  rem -= t1;

  // Next RM1.9M (up to RM2M) @ 0.20%
  if (rem > 0) {
    const t2 = Math.min(rem, 1900000);
    fee += t2 * 0.0020;
    rem -= t2;
  }

  // Next RM2M (up to RM4M) @ 0.167%
  if (rem > 0) {
    const t3 = Math.min(rem, 2000000);
    fee += t3 * 0.00167;
    rem -= t3;
  }

  // Exceeding RM4M @ 0.125%
  if (rem > 0) {
    fee += rem * 0.00125;
  }

  return fee;
}

export function HomeBuyingCostCalculator() {
  const [priceInput, setPriceInput] = useState<string>("500000");
  const [propertyType, setPropertyType] = useState<"subsale" | "undercon">("subsale");
  const [isFirstHome, setIsFirstHome] = useState<boolean>(true);
  const [loanPct, setLoanPct] = useState<number>(90);
  const [freeSpaLegal, setFreeSpaLegal] = useState<boolean>(true);
  const [freeLoanLegal, setFreeLoanLegal] = useState<boolean>(true);
  const [zeroDownpaymentPromo, setZeroDownpaymentPromo] = useState<boolean>(false);
  const [freeMot, setFreeMot] = useState<boolean>(false);
  const [financeLoanCosts, setFinanceLoanCosts] = useState<boolean>(false);
  const [mrttMode, setMrttMode] = useState<"none" | "financed" | "cash">("financed");

  const price = useMemo(() => parseNum(priceInput), [priceInput]);

  const calc = useMemo(() => {
    const p = Math.max(0, price);
    const effectiveLoanPct = zeroDownpaymentPromo ? 100 : loanPct;
    const loanAmount = (p * effectiveLoanPct) / 100;
    const rawDeposit = p - loanAmount;
    const depositAmount = zeroDownpaymentPromo ? 0 : rawDeposit;

    // Booking fee / Earnest deposit estimate
    const bookingFee = propertyType === "subsale" ? p * 0.0318 : Math.min(1000, p * 0.01);
    const balanceDeposit = Math.max(0, depositAmount - bookingFee);

    // 1. MOT Stamp Duty
    const rawMotDuty = calcMotStampDuty(p, isFirstHome);
    const standardMotDuty = calcMotStampDuty(p, false);
    const isMotWaived = propertyType === "undercon" && freeMot;
    const motDuty = isMotWaived ? 0 : rawMotDuty;
    const motSaved = standardMotDuty - motDuty;

    // 2. Loan Stamp Duty (0.5% flat)
    const rawLoanDuty = loanAmount * 0.005;
    let loanDuty = rawLoanDuty;
    let loanDutySaved = 0;
    if (isFirstHome && p <= 500000) {
      loanDuty = 0;
      loanDutySaved = rawLoanDuty;
    }

    // 3. SPA Legal Fee + SST (8%)
    const rawSpaLegalFee = calcLegalFeeSRO2023(p);
    const rawSpaSst = rawSpaLegalFee * 0.08;
    const isSpaWaived = propertyType === "undercon" && freeSpaLegal;
    const spaLegalFee = isSpaWaived ? 0 : rawSpaLegalFee;
    const spaSst = isSpaWaived ? 0 : rawSpaSst;
    const spaLegalSaved = isSpaWaived ? rawSpaLegalFee + rawSpaSst : 0;

    // 4. Loan Agreement Legal Fee + SST (8%)
    const rawLoanLegalFee = calcLegalFeeSRO2023(loanAmount);
    const rawLoanSst = rawLoanLegalFee * 0.08;
    const isLoanWaived = propertyType === "undercon" && freeLoanLegal;
    const loanLegalFee = isLoanWaived ? 0 : rawLoanLegalFee;
    const loanSst = isLoanWaived ? 0 : rawLoanSst;
    const loanLegalSaved = isLoanWaived ? rawLoanLegalFee + rawLoanSst : 0;

    // 5. Valuation Fee (LPPEH scale + 8% SST) - subsale only
    let valuationFeeNet = 0;
    let valuationSst = 0;
    if (propertyType === "subsale" && p > 0) {
      valuationFeeNet = calcValuationFee(p);
      valuationSst = valuationFeeNet * 0.08;
    }
    const totalValuation = valuationFeeNet + valuationSst;

    // 6. Disbursements (Carian tanah, carian muflis, pendaftaran gadaian, e-stamping)
    const spaDisbursement = p > 0 ? (propertyType === "undercon" ? 800 : 1500) : 0;
    const loanDisbursement = loanAmount > 0 ? 1500 : 0;
    const totalDisbursements = spaDisbursement + loanDisbursement;

    // 7. MRTT / MRTA Insurance (~3.2% of loan amount)
    const estimatedMrtt = loanAmount * 0.032;
    const mrttCashCost = mrttMode === "cash" ? estimatedMrtt : 0;
    const mrttFinancedCost = mrttMode === "financed" ? estimatedMrtt : 0;

    // 8. Financed Loan Costs (Zero Moving Cost: Loan Legal + Loan Stamp Duty)
    const loanDocsTotal = loanLegalFee + loanSst + loanDuty;
    const financedLoanDocs = financeLoanCosts ? loanDocsTotal : 0;

    const totalFinancedIntoLoan = mrttFinancedCost + financedLoanDocs;
    const totalLoanWithExtras = loanAmount + totalFinancedIntoLoan;

    // Subtotals (Cash Upfront)
    const totalStampDuties = motDuty + (financeLoanCosts ? 0 : loanDuty);
    const totalLegalFees = spaLegalFee + spaSst + (financeLoanCosts ? 0 : loanLegalFee + loanSst);
    const totalClosingCosts =
      totalStampDuties + totalLegalFees + totalValuation + totalDisbursements + mrttCashCost;

    // Grand Total Cash Needed Upfront
    const totalCashRequired = depositAmount + totalClosingCosts;

    // Total Savings (First home exemption + developer absorption)
    const totalSavings = motSaved + loanDutySaved + spaLegalSaved + loanLegalSaved + (zeroDownpaymentPromo ? rawDeposit : 0);

    // Percentage of price required as entry cost
    const closingCostPct = p > 0 ? (totalClosingCosts / p) * 100 : 0;
    const totalCashPct = p > 0 ? (totalCashRequired / p) * 100 : 0;

    return {
      price: p,
      loanPct: effectiveLoanPct,
      loanAmount,
      depositAmount,
      bookingFee,
      balanceDeposit,
      motDuty,
      standardMotDuty,
      motSaved,
      loanDuty,
      rawLoanDuty,
      loanDutySaved,
      spaLegalFee,
      spaSst,
      spaDisbursement,
      spaLegalSaved,
      loanLegalFee,
      loanSst,
      loanDisbursement,
      loanLegalSaved,
      valuationFeeNet,
      valuationSst,
      totalValuation,
      totalStampDuties,
      totalLegalFees,
      totalDisbursements,
      totalClosingCosts,
      totalCashRequired,
      totalSavings,
      estimatedMrtt,
      mrttCashCost,
      mrttFinancedCost,
      financedLoanDocs,
      totalFinancedIntoLoan,
      totalLoanWithExtras,
      closingCostPct,
      totalCashPct,
    };
  }, [
    price,
    propertyType,
    isFirstHome,
    loanPct,
    freeSpaLegal,
    freeLoanLegal,
    zeroDownpaymentPromo,
    freeMot,
    financeLoanCosts,
    mrttMode,
  ]);

  const whatsappMessage = encodeURIComponent(
    `Hai Pasukan NextProp4U, saya nak semak anggaran kos beli rumah:\n` +
      `- Harga Rumah: ${formatRm(calc.price)}\n` +
      `- Jenis Hartanah: ${propertyType === "subsale" ? "Subsale (Secondhand)" : "Projek Baru (Undercon)"}\n` +
      `- Kategori Pembeli: ${isFirstHome ? "Rumah Pertama (Pengecualian Duti Setem)" : "Rumah Kedua/Seterusnya"}\n` +
      `- Margin Pinjaman: ${calc.loanPct}%\n` +
      `- Anggaran Downpayment: ${formatRm(calc.depositAmount)}\n` +
      `- Anggaran Closing Costs: ${formatRm(calc.totalClosingCosts)}\n` +
      `- Jumlah Modal Tunai Diperlukan: ${formatRm(calc.totalCashRequired)}\n\n` +
      `Boleh semak kelayakan pinjaman bank & cadangkan hartanah yang sesuai?`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Input Parameters Panel */}
      <div className="lg:col-span-5 sheet p-6 sm:p-8 space-y-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-700 mb-1">
            <Building2 className="w-4 h-4" />
            Parameter Pembelian Rumah
          </div>
          <h3 className="font-display text-xl font-medium text-[var(--color-ink)] m-0">
            Maklumat Hartanah &amp; Pinjaman
          </h3>
          <p className="text-xs text-[var(--color-muted)] mt-1">
            Kira jumlah tunai sebenar (Downpayment + Kos Guaman + Duti Setem + Penilaian) sebelum meletakkan booking.
          </p>
        </div>

        {/* Property Price Input */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-ink)] mb-2">
            Harga Pembelian Rumah (RM)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[var(--color-muted)]">
              RM
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 text-base font-semibold text-[var(--color-ink)] bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-md focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 tabular-nums"
              placeholder="500000"
            />
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {[300000, 400000, 500000, 650000, 800000, 1000000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setPriceInput(val.toString())}
                className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                  calc.price === val
                    ? "bg-purple-100 border-purple-400 text-purple-900 font-medium"
                    : "bg-[var(--color-paper-2)] border-[var(--color-rule)]/80 text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)]"
                }`}
              >
                RM {(val / 1000).toLocaleString("en-MY")}k
              </button>
            ))}
          </div>
        </div>

        {/* Property Type Choice */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-ink)] mb-2">
            Kategori Hartanah
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setPropertyType("subsale");
                setZeroDownpaymentPromo(false);
              }}
              className={`p-3 text-left rounded-md border text-xs transition-all ${
                propertyType === "subsale"
                  ? "bg-purple-50 border-purple-600 text-purple-950 font-medium ring-1 ring-purple-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">Subsale (Secondhand)</strong>
              <span className="text-[10px] text-[var(--color-muted)] leading-tight block mt-0.5">
                Tanggung sendiri kos guaman, MOT &amp; laporan penilaian bank.
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPropertyType("undercon")}
              className={`p-3 text-left rounded-md border text-xs transition-all ${
                propertyType === "undercon"
                  ? "bg-purple-50 border-purple-600 text-purple-950 font-medium ring-1 ring-purple-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">Projek Baru Pemaju</strong>
              <span className="text-[10px] text-[var(--color-muted)] leading-tight block mt-0.5">
                Pakej Free SPA/Loan Legal &amp; rebat wang pendahuluan.
              </span>
            </button>
          </div>
        </div>

        {/* First Home Status */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-ink)] mb-2">
            Status Pembeli Hartanah
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsFirstHome(true)}
              className={`p-3 text-left rounded-md border text-xs transition-all ${
                isFirstHome
                  ? "bg-purple-50 border-purple-600 text-purple-950 font-medium ring-1 ring-purple-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">Rumah Pertama</strong>
              <span className="text-[10px] text-[var(--color-muted)] leading-tight block mt-0.5">
                100% Pengecualian Duti Setem MOT &amp; Pinjaman (≤ RM500k)
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIsFirstHome(false)}
              className={`p-3 text-left rounded-md border text-xs transition-all ${
                !isFirstHome
                  ? "bg-purple-50 border-purple-600 text-purple-950 font-medium ring-1 ring-purple-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">Rumah Ke-2 / Seterusnya</strong>
              <span className="text-[10px] text-[var(--color-muted)] leading-tight block mt-0.5">
                Duti setem standard (1% - 4% MOT &amp; 0.5% Pinjaman)
              </span>
            </button>
          </div>
        </div>

        {/* Margin of Financing (Loan %) */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold text-[var(--color-ink)]">
              Margin Pinjaman Bank (Margin of Financing)
            </label>
            <span className="text-xs font-bold text-purple-700 tabular-nums">
              {calc.loanPct}% ({formatRm(calc.loanAmount)})
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-2.5">
            {[
              { label: "100% Loan", val: 100 },
              { label: "90% (Standard)", val: 90 },
              { label: "85%", val: 85 },
              { label: "80% (Rumah 3)", val: 80 },
            ].map((item) => (
              <button
                key={item.val}
                type="button"
                onClick={() => {
                  setLoanPct(item.val);
                  setZeroDownpaymentPromo(item.val === 100);
                }}
                className={`py-1.5 px-2 text-center rounded border text-xs transition-colors ${
                  calc.loanPct === item.val
                    ? "bg-purple-100 border-purple-400 text-purple-900 font-semibold"
                    : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="sheet p-3 bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-md flex justify-between items-center text-xs">
            <span className="text-[var(--color-muted)]">Wang Pendahuluan (Downpayment):</span>
            <span className="font-bold text-[var(--color-ink)] tabular-nums">
              {formatRm(calc.depositAmount)} ({100 - calc.loanPct}%)
            </span>
          </div>
        </div>

        {/* Undercon Developer Promo Perks */}
        {propertyType === "undercon" && (
          <div className="p-4 rounded-md bg-purple-50/60 border border-purple-200/80 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900">
              <Sparkles className="w-3.5 h-3.5 text-purple-700" />
              Pakej Promosi Pemaju (Developer Package)
            </div>
            <label className="flex items-center gap-2.5 text-xs text-[var(--color-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={freeSpaLegal}
                onChange={(e) => setFreeSpaLegal(e.target.checked)}
                className="w-4 h-4 rounded border-purple-300 text-purple-700 focus:ring-purple-600"
              />
              <span>Percuma Kos Guaman SPA (Free SPA Legal Fees)</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-[var(--color-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={freeLoanLegal}
                onChange={(e) => setFreeLoanLegal(e.target.checked)}
                className="w-4 h-4 rounded border-purple-300 text-purple-700 focus:ring-purple-600"
              />
              <span>Percuma Kos Guaman Pinjaman (Free Loan Legal Fees)</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-[var(--color-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={freeMot}
                onChange={(e) => setFreeMot(e.target.checked)}
                className="w-4 h-4 rounded border-purple-300 text-purple-700 focus:ring-purple-600"
              />
              <span>Percuma Duti Setem MOT (Free MOT)</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-[var(--color-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={zeroDownpaymentPromo}
                onChange={(e) => setZeroDownpaymentPromo(e.target.checked)}
                className="w-4 h-4 rounded border-purple-300 text-purple-700 focus:ring-purple-600"
              />
              <span>Rebat Deposit 10% / Skim Zero Downpayment</span>
            </label>
          </div>
        )}

        {/* Financed Into Loan Options (MRTT/MRTA & Zero Moving Cost) */}
        <div className="p-4 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] space-y-3">
          <div className="text-xs font-bold text-[var(--color-ink)]">
            Kos Tambahan Dalam Pinjaman (Financed into Loan)
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[var(--color-ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={financeLoanCosts}
              onChange={(e) => setFinanceLoanCosts(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-purple-300 text-purple-700 focus:ring-purple-600"
            />
            <span>
              <strong className="block">Masukkan Kos Guaman &amp; Setem Pinjaman ke Dalam Loan</strong>
              <span className="text-[10px] text-[var(--color-muted)]">
                Pakej Zero Moving Cost bank (tak perlu bayar tunai di muka).
              </span>
            </span>
          </label>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-ink-2)] mb-1.5">
              Perlindungan Pinjaman (MRTT / MRTA ~3.2%):
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "financed", label: "Masuk Loan" },
                { id: "cash", label: "Bayar Tunai" },
                { id: "none", label: "Tiada / MLTT" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMrttMode(opt.id as "none" | "financed" | "cash")}
                  className={`py-1.5 px-2 text-center rounded border text-[11px] transition-colors ${
                    mrttMode === opt.id
                      ? "bg-purple-100 border-purple-400 text-purple-900 font-semibold"
                      : "bg-[var(--color-paper-2)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Informative Note */}
        <div className="p-3.5 rounded-md bg-neutral-50 border border-[var(--color-rule)] text-xs text-[var(--color-muted)] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
          <div>
            <strong>Peringatan Pakar Hartanah:</strong>
            <p className="mt-0.5 text-[11px] leading-relaxed">
              Ramai pembeli hanya menyediakan 10% deposit dan terkejut apabila peguam meminta tambahan 3%–5% untuk kos pindah milik dan pinjaman. Kalkulator ini memaparkan modal tunai bersih yang wajib sedia ada.
            </p>
          </div>
        </div>
      </div>

      {/* Output & Breakdown Panel */}
      <div className="lg:col-span-7 space-y-6">
        {/* Hero Result Card */}
        <div
          className="rounded-xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between text-xs font-medium text-purple-200 uppercase tracking-wider mb-2">
              <span>Anggaran Jumlah Modal Tunai Diperlukan</span>
              <span className="bg-white/10 px-2.5 py-0.5 rounded-full text-[11px] text-purple-100 font-mono">
                {calc.totalCashPct.toFixed(1)}% dari harga rumah
              </span>
            </div>

            <div className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white my-2 tabular-nums">
              {formatRm(calc.totalCashRequired)}
            </div>

            <p className="text-xs text-purple-200/90 max-w-xl leading-relaxed m-0">
              Jumlah wang saku tunai yang wajib ada untuk membayar wang pendahuluan (deposit) serta semua kos guaman, duti setem, valuation dan perbelanjaan teknikal peguam.
            </p>

            {/* Split breakdown: Downpayment vs Closing Costs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-5 border-t border-white/15">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-purple-200">
                  <Wallet className="w-3.5 h-3.5 text-purple-300" />
                  <span>Wang Pendahuluan (Deposit)</span>
                </div>
                <div className="text-xl font-bold text-white mt-1 tabular-nums">
                  {formatRm(calc.depositAmount)}
                </div>
                <div className="text-[11px] text-purple-200/80 mt-0.5">
                  Booking (~{formatRm(calc.bookingFee)}) + Baki SPA (~{formatRm(calc.balanceDeposit)})
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-purple-200">
                  <Receipt className="w-3.5 h-3.5 text-purple-300" />
                  <span>Kos Guaman &amp; Duti Setem (Closing)</span>
                </div>
                <div className="text-xl font-bold text-white mt-1 tabular-nums">
                  {formatRm(calc.totalClosingCosts)}
                </div>
                <div className="text-[11px] text-purple-200/80 mt-0.5">
                  ~{calc.closingCostPct.toFixed(1)}% dari harga ({propertyType === "subsale" ? "Subsale Standard" : "Projek Pemaju"})
                </div>
              </div>
            </div>

            {/* Financed into Loan Info */}
            {calc.totalFinancedIntoLoan > 0 && (
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2.5 rounded bg-white/10 border border-white/15 text-purple-100 text-xs">
                <span>
                  <strong>Dimasukkan ke Dalam Loan</strong> (MRTT + Kos Pinjaman):
                </span>
                <span className="font-bold tabular-nums">
                  +{formatRm(calc.totalFinancedIntoLoan)} (Jumlah Loan: {formatRm(calc.totalLoanWithExtras)})
                </span>
              </div>
            )}

            {/* Savings Badge */}
            {calc.totalSavings > 0 && (
              <div className="mt-4 flex items-center gap-2 p-2.5 rounded bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Jimat Tunai:</strong> Anda menjimatkan kira-kira <strong>{formatRm(calc.totalSavings)}</strong> melalui {isFirstHome && calc.price <= 500000 ? "Pengecualian Duti Setem Rumah Pertama" : "Pakej Rebat / Promosi Pemaju"}!
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Cost Breakdown Table */}
        <div className="sheet p-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
            <h4 className="font-display text-base font-semibold text-[var(--color-ink)] m-0 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-purple-700" />
              Pecahan Terperinci Kos Beli Rumah (Itemised Breakdown)
            </h4>
            <span className="text-xs text-[var(--color-muted)] font-mono">
              Harga: {formatRm(calc.price)}
            </span>
          </div>

          <div className="space-y-4 text-xs">
            {/* 1. Downpayment Group */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-purple-900 bg-purple-50/80 px-3 py-1.5 rounded mb-2 flex justify-between">
                <span>1. Wang Pendahuluan Hartanah (Downpayment)</span>
                <span>{formatRm(calc.depositAmount)}</span>
              </div>
              <div className="divide-y divide-[var(--color-rule)]/60 pl-2">
                <div className="py-1.5 flex justify-between items-center">
                  <span className="text-[var(--color-ink-2)]">
                    Earnest Deposit / Wang Booking (~3.18% Subsale / RM1,000 Projek)
                  </span>
                  <span className="font-medium text-[var(--color-ink)] tabular-nums">
                    {formatRm(calc.bookingFee)}
                  </span>
                </div>
                <div className="py-1.5 flex justify-between items-center">
                  <span className="text-[var(--color-ink-2)]">
                    Baki Wang Pendahuluan Semasa Tandatangan SPA ({100 - calc.loanPct}%)
                  </span>
                  <span className="font-medium text-[var(--color-ink)] tabular-nums">
                    {formatRm(calc.balanceDeposit)}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Stamp Duties Group */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-purple-900 bg-purple-50/80 px-3 py-1.5 rounded mb-2 flex justify-between">
                <span>2. Duti Setem Kerajaan (LHDN Stamp Duties)</span>
                <span>{formatRm(calc.totalStampDuties)}</span>
              </div>
              <div className="divide-y divide-[var(--color-rule)]/60 pl-2">
                <div className="py-1.5 flex justify-between items-center">
                  <div>
                    <span className="text-[var(--color-ink-2)] block">
                      Duti Setem Pindah Milik (MOT / Deed of Assignment)
                    </span>
                    <span className="text-[10px] text-[var(--color-muted)]">
                      Skala bertingkat 1% (100k pertama), 2% (400k seterusnya), 3% (500k-1M)
                    </span>
                  </div>
                  <div className="text-right">
                    {calc.motSaved > 0 ? (
                      <div>
                        <span className="line-through text-neutral-400 text-[11px] mr-1.5">
                          {formatRm(calc.standardMotDuty)}
                        </span>
                        <span className="font-bold text-emerald-700 tabular-nums">
                          {formatRm(calc.motDuty)}
                        </span>
                        <span className="block text-[10px] text-emerald-600 font-semibold">
                          Percuma (Rumah Pertama)
                        </span>
                      </div>
                    ) : (
                      <span className="font-medium text-[var(--color-ink)] tabular-nums">
                        {formatRm(calc.motDuty)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="py-1.5 flex justify-between items-center">
                  <div>
                    <span className="text-[var(--color-ink-2)] block">
                      Duti Setem Perjanjian Pinjaman Bank (0.5% dari {formatRm(calc.loanAmount)})
                    </span>
                    <span className="text-[10px] text-[var(--color-muted)]">
                      Kadar rata 0.5% ke atas jumlah fasiliti pembiayaan
                    </span>
                  </div>
                  <div className="text-right">
                    {calc.loanDutySaved > 0 ? (
                      <div>
                        <span className="line-through text-neutral-400 text-[11px] mr-1.5">
                          {formatRm(calc.rawLoanDuty)}
                        </span>
                        <span className="font-bold text-emerald-700 tabular-nums">
                          {formatRm(calc.loanDuty)}
                        </span>
                        <span className="block text-[10px] text-emerald-600 font-semibold">
                          Percuma (Rumah Pertama)
                        </span>
                      </div>
                    ) : (
                      <span className="font-medium text-[var(--color-ink)] tabular-nums">
                        {formatRm(calc.loanDuty)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Legal Fees Group */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-purple-900 bg-purple-50/80 px-3 py-1.5 rounded mb-2 flex justify-between">
                <span>3. Kos Guaman Profesional (SRO 2023 Scale + SST 8%)</span>
                <span>{formatRm(calc.totalLegalFees)}</span>
              </div>
              <div className="divide-y divide-[var(--color-rule)]/60 pl-2">
                <div className="py-1.5 flex justify-between items-center">
                  <div>
                    <span className="text-[var(--color-ink-2)] block">
                      Yuran Guaman SPA (Perjanjian Jual Beli)
                    </span>
                    <span className="text-[10px] text-[var(--color-muted)]">
                      1.25% (RM500k pertama) + 8% SST
                    </span>
                  </div>
                  <div className="text-right">
                    {calc.spaLegalSaved > 0 ? (
                      <div>
                        <span className="line-through text-neutral-400 text-[11px] mr-1.5">
                          {formatRm(calc.spaLegalSaved)}
                        </span>
                        <span className="font-bold text-emerald-700">RM 0</span>
                        <span className="block text-[10px] text-emerald-600 font-semibold">
                          Diserap Pemaju
                        </span>
                      </div>
                    ) : (
                      <span className="font-medium text-[var(--color-ink)] tabular-nums">
                        {formatRm(calc.spaLegalFee + calc.spaSst)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="py-1.5 flex justify-between items-center">
                  <div>
                    <span className="text-[var(--color-ink-2)] block">
                      Yuran Guaman Pinjaman (Loan Agreement)
                    </span>
                    <span className="text-[10px] text-[var(--color-muted)]">
                      Skala peguam dokumentasi bank + 8% SST
                    </span>
                  </div>
                  <div className="text-right">
                    {calc.loanLegalSaved > 0 ? (
                      <div>
                        <span className="line-through text-neutral-400 text-[11px] mr-1.5">
                          {formatRm(calc.loanLegalSaved)}
                        </span>
                        <span className="font-bold text-emerald-700">RM 0</span>
                        <span className="block text-[10px] text-emerald-600 font-semibold">
                          Diserap Pemaju
                        </span>
                      </div>
                    ) : (
                      <span className="font-medium text-[var(--color-ink)] tabular-nums">
                        {formatRm(calc.loanLegalFee + calc.loanSst)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Valuation & Disbursements */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-purple-900 bg-purple-50/80 px-3 py-1.5 rounded mb-2 flex justify-between">
                <span>4. Yuran Penilaian &amp; Perbelanjaan Peguam (Disbursements)</span>
                <span>{formatRm(calc.totalValuation + calc.totalDisbursements)}</span>
              </div>
              <div className="divide-y divide-[var(--color-rule)]/60 pl-2">
                {propertyType === "subsale" && (
                  <div className="py-1.5 flex justify-between items-center">
                    <div>
                      <span className="text-[var(--color-ink-2)] block">
                        Laporan Penilaian Bank (Valuation Fee LPPEH + 8% SST)
                      </span>
                      <span className="text-[10px] text-[var(--color-muted)]">
                        Kadar rasmi Lembaga Penilai untuk laporan nilai pasaran rumah subsale
                      </span>
                    </div>
                    <span className="font-medium text-[var(--color-ink)] tabular-nums">
                      {formatRm(calc.totalValuation)}
                    </span>
                  </div>
                )}

                <div className="py-1.5 flex justify-between items-center">
                  <div>
                    <span className="text-[var(--color-ink-2)] block">
                      Disbursements Peguam (Carian Hakmilik, Muflis &amp; Pendaftaran Gadaian)
                    </span>
                    <span className="text-[10px] text-[var(--color-muted)]">
                      Bayaran teknikal ke Pejabat Tanah, Mahkamah &amp; pendaftaran e-stamping
                    </span>
                  </div>
                  <span className="font-medium text-[var(--color-ink)] tabular-nums">
                    {formatRm(calc.totalDisbursements)}
                  </span>
                </div>
              </div>
            </div>

            {/* Total Summary Row */}
            <div className="pt-3 border-t-2 border-[var(--color-rule)] flex justify-between items-center font-bold text-sm text-[var(--color-ink)]">
              <span>Jumlah Keseluruhan Modal Tunai (Grand Total)</span>
              <span className="text-base text-purple-900 tabular-nums">
                {formatRm(calc.totalCashRequired)}
              </span>
            </div>
          </div>
        </div>

        {/* Lead Action Card */}
        <div className="sheet p-6 bg-purple-50/60 border border-purple-200 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="text-xs font-semibold text-purple-900 uppercase tracking-wide">
              Perlukan Bantuan Perancangan Beli Rumah?
            </div>
            <div className="text-sm text-[var(--color-ink)] font-medium">
              Dapatkan semakan kelayakan pinjaman &amp; nasihat kos pindah milik percuma daripada Pasukan Perundingan NextProp4U.
            </div>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary bg-purple-700 hover:bg-purple-800 text-white text-xs px-5 py-3 rounded-md inline-flex items-center justify-center gap-2 whitespace-normal text-center leading-snug shadow-sm hover:shadow transition-all w-full sm:w-auto sm:shrink-0 font-medium"
          >
            <span>Semak Kelayakan via WhatsApp</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>

      <div className="lg:col-span-12">
        <MatchingListingsStrip purpose="sale" budgetMyr={calc.price} />
      </div>
    </div>
  );
}
