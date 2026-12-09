"use client";

import { useState, useMemo } from "react";
import {
  Shield,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Info,
  Scale,
  Users,
  Landmark,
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

export function MrtaMltaCalculator() {
  const [loanInput, setLoanInput] = useState<string>("450000");
  const [tenureYears, setTenureYears] = useState<number>(30);
  const [age, setAge] = useState<number>(30);
  const [planType, setPlanType] = useState<"takaful" | "conventional">("takaful");
  const [financeMrta, setFinanceMrta] = useState<boolean>(true);
  const [interestRate, setInterestRate] = useState<number>(4.15);

  const loanAmount = useMemo(() => parseNum(loanInput), [loanInput]);

  const calc = useMemo(() => {
    const loan = Math.max(0, loanAmount);

    // Indicative MRTA/MRTT single premium rate based on age & tenure
    // Typical Malaysia market: ~2.4% (young, short tenure) to ~5.2% (older, 35 yrs)
    const ageFactor = Math.max(0, (age - 25) * 0.0008);
    const tenureFactor = Math.max(0, (tenureYears - 15) * 0.0005);
    const mrtaRate = Math.min(0.065, 0.024 + ageFactor + tenureFactor);
    const mrtaSinglePremium = loan * mrtaRate;

    // If MRTA/MRTT financed into loan, extra monthly installment & total interest
    const monthlyRate = interestRate / 100 / 12;
    const totalMonths = tenureYears * 12;
    let mrtaMonthlyExtra = 0;
    let mrtaTotalPaidFinanced = mrtaSinglePremium;
    if (mrtaSinglePremium > 0 && totalMonths > 0 && monthlyRate > 0) {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      mrtaMonthlyExtra = (mrtaSinglePremium * monthlyRate * factor) / (factor - 1);
      mrtaTotalPaidFinanced = mrtaMonthlyExtra * totalMonths;
    }

    // Indicative MLTA/MLTT monthly premium (Level Term + Savings/Cash Value)
    // Typical Malaysia market: ~RM0.55 - RM1.10 per RM1,000 coverage per year
    const mltaAnnualRatePer1k = 6.0 + Math.max(0, (age - 25) * 0.22);
    const mltaAnnualPremium = (loan / 1000) * mltaAnnualRatePer1k;
    const mltaMonthlyPremium = mltaAnnualPremium / 12;
    const mltaTotalPaid = mltaMonthlyPremium * totalMonths;

    // Estimated Cash Value / Maturity Savings for MLTA/MLTT (~35% of total premiums paid)
    const mltaEstimatedCashValue = mltaTotalPaid * 0.35;
    const mltaNetCost = mltaTotalPaid - mltaEstimatedCashValue;

    const mrtaName = planType === "takaful" ? "MRTT" : "MRTA";
    const mltaName = planType === "takaful" ? "MLTT" : "MLTA";

    return {
      loan,
      mrtaName,
      mltaName,
      mrtaRatePct: mrtaRate * 100,
      mrtaSinglePremium,
      mrtaMonthlyExtra,
      mrtaTotalPaidFinanced,
      mltaMonthlyPremium,
      mltaAnnualPremium,
      mltaTotalPaid,
      mltaEstimatedCashValue,
      mltaNetCost,
    };
  }, [loanAmount, tenureYears, age, planType, interestRate]);

  const whatsappMessage = encodeURIComponent(
    `Hai Pasukan NextProp4U, saya membuat perbandingan ${calc.mrtaName} vs ${calc.mltaName} di NextProp4U:\n` +
      `- Jumlah Pinjaman: ${formatRm(calc.loan)} (${tenureYears} thn, Umur ${age} thn)\n` +
      `- Anggaran ${calc.mrtaName}: ${formatRm(calc.mrtaSinglePremium)} (Sekali bayar / masuk loan)\n` +
      `- Anggaran ${calc.mltaName}: ${formatRm(calc.mltaMonthlyPremium)} / bln\n` +
      `Boleh bantu nasihatkan pilihan perlindungan terbaik untuk pinjaman rumah saya?`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Input Parameters Panel */}
      <div className="lg:col-span-5 sheet p-6 sm:p-8 space-y-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700 mb-1">
            <Shield className="w-4 h-4" />
            Parameter Perlindungan Pinjaman
          </div>
          <h3 className="font-display text-xl font-medium text-[var(--color-ink)] m-0">
            Bandingkan {calc.mrtaName} vs {calc.mltaName}
          </h3>
          <p className="text-xs text-[var(--color-muted)] mt-1">
            Anggaran indikatif kos perlindungan rumah untuk membantu anda memilih pelan paling berbaloi.
          </p>
        </div>

        {/* Plan Type: Takaful vs Conventional */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-ink)] mb-2">
            Jenis Pelan Perlindungan
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPlanType("takaful")}
              className={`p-2.5 text-left rounded-md border text-xs transition-all ${
                planType === "takaful"
                  ? "bg-teal-50 border-teal-600 text-teal-950 font-medium ring-1 ring-teal-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">Takaful (Patuh Syariah)</strong>
              <span className="text-[10px] text-[var(--color-muted)]">MRTT vs MLTT</span>
            </button>
            <button
              type="button"
              onClick={() => setPlanType("conventional")}
              className={`p-2.5 text-left rounded-md border text-xs transition-all ${
                planType === "conventional"
                  ? "bg-teal-50 border-teal-600 text-teal-950 font-medium ring-1 ring-teal-600"
                  : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              }`}
            >
              <strong className="block text-xs text-[var(--color-ink)]">Konvensional</strong>
              <span className="text-[10px] text-[var(--color-muted)]">MRTA vs MLTA</span>
            </button>
          </div>
        </div>

        {/* Loan Amount */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-ink)] mb-2">
            Jumlah Pinjaman Rumah (RM)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[var(--color-muted)]">
              RM
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={loanInput}
              onChange={(e) => setLoanInput(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 text-base font-semibold text-[var(--color-ink)] bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-md focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600 tabular-nums"
              placeholder="450000"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {[300000, 450000, 600000, 800000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setLoanInput(val.toString())}
                className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                  calc.loan === val
                    ? "bg-teal-100 border-teal-400 text-teal-900 font-medium"
                    : "bg-[var(--color-paper-2)] border-[var(--color-rule)]/80 text-[var(--color-ink-2)]"
                }`}
              >
                RM {(val / 1000).toLocaleString("en-MY")}k
              </button>
            ))}
          </div>
        </div>

        {/* Age & Tenure */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-[var(--color-ink)] mb-1.5">
              <span>Umur Peminjam</span>
              <span className="text-teal-700">{age} Thn</span>
            </div>
            <input
              type="range"
              min={20}
              max={55}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold text-[var(--color-ink)] mb-1.5">
              <span>Tempoh Loan</span>
              <span className="text-teal-700">{tenureYears} Thn</span>
            </div>
            <input
              type="range"
              min={10}
              max={35}
              step={5}
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>
        </div>

        {/* Finance MRTA option */}
        <label className="flex items-start gap-2.5 p-3 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={financeMrta}
            onChange={(e) => setFinanceMrta(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-teal-600 text-teal-600 focus:ring-teal-600"
          />
          <span>
            <strong className="block text-[var(--color-ink)]">
              Masukkan {calc.mrtaName} ke Dalam Pinjaman Bank
            </strong>
            <span className="text-[10px] text-[var(--color-muted)]">
              Kira tambahan ansuran bulanan &amp; faedah bank ({interestRate}% setahun) jika {calc.mrtaName} tidak dibayar tunai.
            </span>
          </span>
        </label>

        <div className="p-3 rounded-md bg-neutral-50 border border-[var(--color-rule)] text-[11px] text-[var(--color-muted)] flex items-start gap-2">
          <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
          <span>
            Kiraan ini adalah anggaran indikatif pasaran Malaysia (faktor umur &amp; tempoh). Sebut harga sebenar bergantung pada tahap kesihatan, status merokok, dan polisi bank/takaful.
          </span>
        </div>
      </div>

      {/* Comparison Output Panel */}
      <div className="lg:col-span-7 space-y-6">
        {/* Side-by-Side Hero Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* MRTA / MRTT Card */}
          <div
            className="rounded-xl p-6 text-white shadow-lg"
            style={{ background: "linear-gradient(135deg, #1e293b 0%, #020617 100%)" }}
          >
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-300 mb-2">
              <span className="flex items-center gap-1.5 font-semibold">
                <Landmark className="w-3.5 h-3.5 text-teal-400" />
                {calc.mrtaName} (Perlindungan Bank)
              </span>
              <span className="bg-white/10 px-2 py-0.5 rounded text-[10px]">
                ~{calc.mrtaRatePct.toFixed(1)}%
              </span>
            </div>
            <div className="font-display text-3xl font-semibold text-white tabular-nums my-1">
              {formatRm(calc.mrtaSinglePremium)}
            </div>
            <div className="text-xs text-slate-300 mb-4">
              Bayaran sekali gus (atau masuk loan)
            </div>
            <div className="pt-3 border-t border-white/15 space-y-1.5 text-xs text-slate-200">
              {financeMrta ? (
                <>
                  <div className="flex justify-between">
                    <span>Tambahan Ansuran:</span>
                    <strong className="tabular-nums">+{formatRm(calc.mrtaMonthlyExtra)}/bln</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Jumlah Dibayar (+Faedah):</span>
                    <span className="tabular-nums">{formatRm(calc.mrtaTotalPaidFinanced)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between">
                  <span>Bayaran Tunai Di Muka:</span>
                  <strong className="tabular-nums">{formatRm(calc.mrtaSinglePremium)}</strong>
                </div>
              )}
              <div className="flex justify-between text-amber-300">
                <span>Nilai Tunai Akhir Tempoh:</span>
                <strong>RM 0 (Hangus)</strong>
              </div>
            </div>
          </div>

          {/* MLTA / MLTT Card */}
          <div
            className="rounded-xl p-6 text-white shadow-lg"
            style={{ background: "linear-gradient(135deg, #115e59 0%, #022c22 100%)" }}
          >
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-teal-200 mb-2">
              <span className="flex items-center gap-1.5 font-semibold">
                <Users className="w-3.5 h-3.5 text-emerald-300" />
                {calc.mltaName} (Perlindungan Keluarga)
              </span>
              <span className="bg-white/10 px-2 py-0.5 rounded text-[10px]">
                Level Term
              </span>
            </div>
            <div className="font-display text-3xl font-semibold text-white tabular-nums my-1">
              {formatRm(calc.mltaMonthlyPremium)}
              <span className="text-sm font-normal text-teal-200"> /bln</span>
            </div>
            <div className="text-xs text-teal-200 mb-4">
              Anggaran {formatRm(calc.mltaAnnualPremium)} / tahun
            </div>
            <div className="pt-3 border-t border-white/15 space-y-1.5 text-xs text-teal-100">
              <div className="flex justify-between">
                <span>Jumlah Caruman ({tenureYears} thn):</span>
                <span className="tabular-nums">{formatRm(calc.mltaTotalPaid)}</span>
              </div>
              <div className="flex justify-between text-emerald-300">
                <span>Anggaran Nilai Tunai (~35%):</span>
                <strong className="tabular-nums">+{formatRm(calc.mltaEstimatedCashValue)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Kos Bersih Sebenar:</span>
                <strong className="tabular-nums">{formatRm(calc.mltaNetCost)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="sheet p-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
          <h4 className="font-display text-base font-semibold text-[var(--color-ink)] mb-4 flex items-center gap-2 m-0">
            <Scale className="w-4 h-4 text-teal-700" />
            Jadual Perbandingan: {calc.mrtaName} vs {calc.mltaName}
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                  <th className="py-2 pr-3 font-semibold">Ciri-Ciri</th>
                  <th className="py-2 px-3 font-semibold text-[var(--color-ink)]">{calc.mrtaName}</th>
                  <th className="py-2 pl-3 font-semibold text-teal-800">{calc.mltaName}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]/60 text-[var(--color-ink-2)]">
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--color-ink)]">Jumlah Perlindungan</td>
                  <td className="py-2.5 px-3">Menurun setiap tahun ikut baki hutang bank</td>
                  <td className="py-2.5 pl-3">Kekal penuh ({formatRm(calc.loan)}) sepanjang tempoh</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--color-ink)]">Penerima Manfaat</td>
                  <td className="py-2.5 px-3">Bank (untuk melangsaikan baki hutang)</td>
                  <td className="py-2.5 pl-3">Waris / Keluarga (baki lebihan menjadi tunai waris)</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--color-ink)]">Nilai Tunai / Simpanan</td>
                  <td className="py-2.5 px-3">Tiada (0% pulangan di akhir tempoh)</td>
                  <td className="py-2.5 pl-3">Ada (anggaran 30%–40% nilai tunai matang)</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--color-ink)]">Boleh Pindah Rumah?</td>
                  <td className="py-2.5 px-3">Tidak (terikat pada 1 rumah &amp; 1 bank)</td>
                  <td className="py-2.5 pl-3">Ya (polisi peribadi, kekal walau jual/refinance)</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-[var(--color-ink)]">Sesuai Untuk Siapa?</td>
                  <td className="py-2.5 px-3">Pembeli bajet terhad atau pelabur jangka pendek</td>
                  <td className="py-2.5 pl-3">Ketua keluarga &amp; pemilik rumah jangka panjang</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Lead Action Card */}
        <div className="sheet p-6 bg-teal-50/60 border border-teal-200 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="text-xs font-semibold text-teal-900 uppercase tracking-wide">
              Perlukan Nasihat Pinjaman &amp; Perlindungan?
            </div>
            <div className="text-sm text-[var(--color-ink)] font-medium">
              Semak kelayakan pinjaman bank &amp; pilihan {calc.mrtaName}/{calc.mltaName} terbaik bersama Pasukan NextProp4U.
            </div>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary bg-teal-700 hover:bg-teal-800 text-white text-xs px-5 py-2.5 rounded-md flex items-center gap-2 whitespace-nowrap shadow-sm transition-all shrink-0 font-medium"
          >
            <span>Tanya Pasukan NextProp4U via WhatsApp</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
