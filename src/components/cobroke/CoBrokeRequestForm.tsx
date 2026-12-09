"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Handshake,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../lib/config";
import { TurnstileWidget } from "../TurnstileWidget";

export function CoBrokeRequestForm() {
  const [agentName, setAgentName] = useState("");
  const [renNo, setRenNo] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [phone, setPhone] = useState("");
  const [requestType, setRequestType] = useState<"have_buyer" | "have_listing">("have_buyer");
  const [details, setDetails] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [pdpaConsent, setPdpaConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const turnstileEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState<{ refCode: string; waUrl: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!agentName.trim() || !renNo.trim() || !agencyName.trim() || !phone.trim() || !details.trim()) {
      setErrorMsg("Sila lengkapkan Nama, No. REN/PEA/REA, Nama Firma Agensi, No. WhatsApp dan Butiran.");
      return;
    }
    if (!/^(REN|PEA|REA|PV)\s*[-]?\s*\d{3,6}$/i.test(renNo.trim())) {
      setErrorMsg("Sila masukkan nombor REN / PEA / REA yang sah (contoh: REN 45120).");
      return;
    }
    if (phone.replace(/[^\d]/g, "").length < 8) {
      setErrorMsg("Sila masukkan nombor WhatsApp Malaysia yang sah.");
      return;
    }
    if (!agreeTerms || !pdpaConsent) {
      setErrorMsg("Sila sahkan terma standard co-broke LPPEH dan Notis Privasi PDPA 2024.");
      return;
    }
    if (turnstileEnabled && !turnstileToken) {
      setErrorMsg("Sila lengkapkan pengesahan keselamatan anti-bot terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_page: "/cobroke",
          channel: "form",
          name: agentName.trim(),
          phone: phone.trim(),
          message: `[CO-BROKE ${requestType === "have_buyer" ? "ADA PEMBELI" : "ADA LISTING"}] ${renNo.trim()} · ${agencyName.trim()} | ${details.trim()}`,
          pdpa_consent: true,
          turnstile_token: turnstileToken || undefined,
        }),
      });

      const json = (await res.json()) as {
        success?: boolean;
        ref_code?: string;
        error?: string;
      };

      if (!res.ok || !json.success) {
        setErrorMsg(json.error || "Gagal menghantar rekod co-broke.");
        setTurnstileToken("");
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      const refCode = json.ref_code || "NP-CB";
      const waUrl = buildDirectWhatsAppUrl(
        `Salam Co-Broke NextProp4U, saya ${agentName.trim()} (${renNo.trim()} · ${agencyName.trim()}).\n- Jenis: ${
          requestType === "have_buyer" ? "Saya Ada Pembeli / Penyewa" : "Saya Ada Listing Untuk Co-Broke"
        }\n- Butiran: ${details.trim()}\n\n[Ref: ${refCode}]`
      );
      setDone({ refCode, waUrl });
    } catch {
      setErrorMsg("Ralat rangkaian. Sila cuba semula.");
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="sheet p-8 bg-[var(--color-paper-hi)] border border-emerald-300 text-center space-y-4">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h2 className="font-display text-2xl text-[var(--color-ink)] m-0 font-normal">
          Rekod Co-Broke Didaftarkan ({done.refCode})
        </h2>
        <p className="text-sm text-[var(--color-ink-2)] m-0">
          Klik butang di bawah untuk menyelaraskan jadual <em>viewing</em> atau perkongsian maklumat unit terus melalui WhatsApp.
        </p>
        <a
          href={done.waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          Teruskan Perbincangan Co-Broke via WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-5 text-xs"
    >
      <div className="flex items-center gap-2 text-teal-800 font-semibold uppercase tracking-wider text-[11px]">
        <Handshake className="w-4 h-4" />
        Borang Kerjasama Co-Broke (Eksklusif REN / PEA / REA Berdaftar)
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cb-agent-name" className="block font-semibold mb-1">Nama Penuh Perunding *</label>
          <input
            id="cb-agent-name"
            type="text"
            required
            maxLength={100}
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="cth: Faizul Azman"
            className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
          />
        </div>
        <div>
          <label htmlFor="cb-ren-no" className="block font-semibold mb-1">Nombor REN / PEA / REA *</label>
          <input
            id="cb-ren-no"
            type="text"
            required
            maxLength={32}
            value={renNo}
            onChange={(e) => setRenNo(e.target.value)}
            placeholder="cth: REN 45120"
            className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
          />
        </div>
        <div>
          <label htmlFor="cb-agency" className="block font-semibold mb-1">Nama Firma Agensi *</label>
          <input
            id="cb-agency"
            type="text"
            required
            maxLength={100}
            value={agencyName}
            onChange={(e) => setAgencyName(e.target.value)}
            placeholder="cth: Nama Firma Agensi Hartanah Berdaftar"
            className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
          />
        </div>
        <div>
          <label htmlFor="cb-phone" className="block font-semibold mb-1">Nombor WhatsApp *</label>
          <input
            id="cb-phone"
            type="tel"
            required
            maxLength={32}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="cth: 019-234 5678"
            className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={requestType === "have_buyer"}
          onClick={() => setRequestType("have_buyer")}
          className={`p-3 rounded-lg border text-xs font-semibold cursor-pointer ${
            requestType === "have_buyer"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-[var(--color-paper)] text-[var(--color-ink)] border-[var(--color-rule)]"
          }`}
        >
          Saya Ada Pembeli / Penyewa
        </button>
        <button
          type="button"
          aria-pressed={requestType === "have_listing"}
          onClick={() => setRequestType("have_listing")}
          className={`p-3 rounded-lg border text-xs font-semibold cursor-pointer ${
            requestType === "have_listing"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-[var(--color-paper)] text-[var(--color-ink)] border-[var(--color-rule)]"
          }`}
        >
          Saya Ada Unit Untuk Co-Broke
        </button>
      </div>

      <div>
        <label htmlFor="cb-details" className="block font-semibold mb-1">
          Butiran Unit / Kriteria Pembeli &amp; Bajet *
        </label>
        <textarea
          id="cb-details"
          rows={3}
          required
          maxLength={700}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Nyatakan nama unit NextProp4U yang diminati atau bajet, kawasan dan profil pembeli anda..."
          className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
        />
      </div>

      <label className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-emerald-950 cursor-pointer">
        <input
          type="checkbox"
          checked={agreeTerms}
          onChange={(e) => setAgreeTerms(e.target.checked)}
          className="w-4 h-4 mt-0.5"
        />
        <span>
          <strong className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            Etika Co-Broke LPPEH:
          </strong>{" "}
          Saya mengesahkan status REN aktif saya di bawah firma berdaftar dan bersetuju mematuhi pembahagian komisen co-broke standard 50:50 serta tidak menghubungi pemilik secara terus tanpa kebenaran ejen penyenarai.
        </span>
      </label>

      <label className="flex items-start gap-2 text-[11px] text-[var(--color-ink-2)] cursor-pointer">
        <input
          type="checkbox"
          checked={pdpaConsent}
          onChange={(e) => setPdpaConsent(e.target.checked)}
          className="w-4 h-4 mt-0.5"
        />
        <span>
          Saya bersetuju dengan{" "}
          <Link href="/privasi" className="underline font-medium text-[var(--color-ink)]">
            Notis Privasi PDPA 2024
          </Link>{" "}
          {SITE_CONFIG.name}.
        </span>
      </label>

      <TurnstileWidget onToken={setTurnstileToken} resetKey={turnstileResetKey} />

      {errorMsg && (
        <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-800">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center gap-2 cursor-pointer border-0"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        Daftar Permintaan Co-Broke
      </button>
    </form>
  );
}
