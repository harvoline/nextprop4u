"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Building2,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  MessageCircle,
  Loader2,
} from "lucide-react";
import {
  type PropertyCategory,
  PROPERTY_TYPE_LABELS,
} from "../../lib/listings/types";
import { SITE_CONFIG } from "../../lib/config";
import { TurnstileWidget } from "../TurnstileWidget";

export function PublishListingWizard() {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Role & LPPEH Credentials
  const [submitterType, setSubmitterType] = useState<"owner" | "agent">("owner");
  const [contactName, setContactName] = useState("");
  const [contactWhatsapp, setContactWhatsapp] = useState("");
  const [renNo, setRenNo] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [agencyRegNo, setAgencyRegNo] = useState("");

  // Step 2: Property Details
  const [purpose, setPurpose] = useState<"sale" | "rent">("sale");
  const [propertyType, setPropertyType] = useState<PropertyCategory>("condo");
  const [title, setTitle] = useState("");
  const [priceMyr, setPriceMyr] = useState("");
  const [area, setArea] = useState("Setapak");
  const [city, setCity] = useState("Kuala Lumpur");
  const [stateName, setStateName] = useState("Kuala Lumpur");
  const [postcode, setPostcode] = useState("");
  const [sqft, setSqft] = useState("");
  const [bedrooms, setBedrooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("2");
  const [parking, setParking] = useState("1");
  const [tenure, setTenure] = useState<"Freehold" | "Leasehold">("Leasehold");
  const [furnishing, setFurnishing] = useState("Partially Furnished");
  const [bumiLot, setBumiLot] = useState(false);
  const [description, setDescription] = useState("");
  const [highlightsText, setHighlightsText] = useState("");

  // Step 3: Compliance & Submission
  const [ownerConsent, setOwnerConsent] = useState(false);
  const [pdpaConsent, setPdpaConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{
    refCode: string;
    whatsappConfirmUrl: string;
  } | null>(null);

  const validateStep1 = (): boolean => {
    setErrorMsg(null);
    if (!contactName.trim() || contactWhatsapp.replace(/[^\d]/g, "").length < 9) {
      setErrorMsg("Sila masukkan nama penuh dan nombor WhatsApp yang sah.");
      return false;
    }
    if (submitterType === "agent") {
      if (!renNo.trim() || !agencyName.trim()) {
        setErrorMsg(
          "Perunding hartanah wajib mengisi Nombor REN/PEA/REA dan Nama Firma Agensi (Akta 242 LPPEH)."
        );
        return false;
      }
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    setErrorMsg(null);
    if (title.trim().length < 8) {
      setErrorMsg("Sila masukkan tajuk hartanah yang jelas (minimum 8 aksara).");
      return false;
    }
    if (!Number(priceMyr) || Number(priceMyr) < 300) {
      setErrorMsg("Sila masukkan harga tawaran atau kadar sewa yang sah.");
      return false;
    }
    if (!area.trim()) {
      setErrorMsg("Sila nyatakan kawasan / koridor hartanah.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!ownerConsent || !pdpaConsent) {
      setErrorMsg(
        "Sila tanda kedua-dua pengesahan LPPEH (kebenaran pemilik) dan Notis Privasi PDPA 2024."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/listings/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submitter_type: submitterType,
          contact_name: contactName,
          contact_whatsapp: contactWhatsapp,
          agent_ren_no: renNo,
          agency_name: agencyName,
          agency_reg_no: agencyRegNo,
          purpose,
          property_type: propertyType,
          title,
          price_myr: Number(priceMyr),
          area,
          city,
          state: stateName,
          postcode,
          sqft: sqft ? Number(sqft) : null,
          bedrooms: Number(bedrooms),
          bathrooms: Number(bathrooms),
          parking: Number(parking),
          tenure,
          furnishing,
          bumi_lot: bumiLot,
          description,
          highlights_text: highlightsText,
          owner_consent_confirmed: ownerConsent,
          pdpa_consent: pdpaConsent,
          turnstile_token: turnstileToken || undefined,
        }),
      });

      const json = (await res.json()) as {
        success?: boolean;
        ref_code?: string;
        whatsapp_confirm_url?: string;
        error?: string;
      };

      if (!res.ok || !json.success) {
        setErrorMsg(json.error || "Gagal menghantar permohonan. Sila cuba semula.");
        setTurnstileToken("");
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      setResult({
        refCode: json.ref_code || "NP-NEW",
        whatsappConfirmUrl: json.whatsapp_confirm_url || "",
      });
    } catch {
      setErrorMsg("Ralat rangkaian. Sila cuba sebentar lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="sheet p-8 bg-[var(--color-paper-hi)] border border-emerald-300 space-y-5 text-center max-w-2xl mx-auto">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-mono font-semibold">
            Kod Rujukan: {result.refCode}
          </span>
          <h2 className="font-display text-2xl text-[var(--color-ink)] m-0 font-normal">
            Permohonan Penyenaraian Diterima Untuk Semakan!
          </h2>
          <p className="text-sm text-[var(--color-ink-2)] m-0 leading-relaxed">
            Pasukan moderasi {SITE_CONFIG.name} akan menyemak pematuhan LPPEH &amp; kesahihan unit anda dalam tempoh <strong>24 jam</strong>. Sila hantar 4–8 foto asal unit melalui WhatsApp sekarang untuk kelulusan pantas.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href={result.whatsappConfirmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Hantar Foto Unit via WhatsApp Sekarang
          </a>
          <Link
            href="/iklan"
            className="px-5 py-3 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] text-sm font-medium"
          >
            Lihat Pakej Spotlight / Featured
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Progress Indicator */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        {[
          { num: 1, label: "1. Identiti & LPPEH" },
          { num: 2, label: "2. Butiran Hartanah" },
          { num: 3, label: "3. Pengesahan & Hantar" },
        ].map((item) => (
          <div
            key={item.num}
            className={`p-3 rounded-lg border text-center font-semibold transition-colors ${
              step === item.num
                ? "bg-slate-900 text-white border-slate-900"
                : step > item.num
                ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                : "bg-[var(--color-paper-hi)] text-[var(--color-muted)] border-[var(--color-rule)]"
            }`}
          >
            {item.label}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-6 text-xs"
      >
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
                Pilih Kategori Penghantar
              </h2>
              <p className="text-xs text-[var(--color-muted)] mt-1 m-0">
                Semua iklan disaring mengikut garis panduan Akta 242 LPPEH untuk melindungi pembeli &amp; penyewa daripada iklan palsu.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSubmitterType("owner")}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  submitterType === "owner"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-[var(--color-paper)] text-[var(--color-ink)] border-[var(--color-rule)]"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm mb-1">
                  <UserCheck className="w-4 h-4 text-teal-400" />
                  Pemilik Rumah (Direct Owner)
                </div>
                <p className={`text-[11px] m-0 ${submitterType === "owner" ? "text-slate-300" : "text-[var(--color-muted)]"}`}>
                  Pemilik berdaftar yang ingin menjual atau menyewakan unit sendiri di Lembah Klang.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSubmitterType("agent")}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  submitterType === "agent"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-[var(--color-paper)] text-[var(--color-ink)] border-[var(--color-rule)]"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm mb-1">
                  <Building2 className="w-4 h-4 text-teal-400" />
                  Perunding Berdaftar (REN / PEA / REA)
                </div>
                <p className={`text-[11px] m-0 ${submitterType === "agent" ? "text-slate-300" : "text-[var(--color-muted)]"}`}>
                  Wajib menyertakan Nombor REN aktif dan nama firma agensi berdaftar LPPEH.
                </p>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[var(--color-ink)] mb-1">
                  Nama Penuh *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="cth: Nurul Hidayah"
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[var(--color-ink)] mb-1">
                  Nombor WhatsApp Aktif *
                </label>
                <input
                  type="tel"
                  required
                  value={contactWhatsapp}
                  onChange={(e) => setContactWhatsapp(e.target.value)}
                  placeholder="cth: 60123456789"
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>
            </div>

            {submitterType === "agent" && (
              <div className="p-4 rounded-lg bg-teal-50/60 border border-teal-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-teal-950 mb-1">
                    No. REN / PEA / REA *
                  </label>
                  <input
                    type="text"
                    required
                    value={renNo}
                    onChange={(e) => setRenNo(e.target.value)}
                    placeholder="cth: REN 54321"
                    className="w-full px-3 py-2 rounded-md bg-white border border-teal-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-teal-950 mb-1">
                    Nama Firma Agensi *
                  </label>
                  <input
                    type="text"
                    required
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    placeholder="cth: Nama Firma Agensi Hartanah Sdn Bhd"
                    className="w-full px-3 py-2 rounded-md bg-white border border-teal-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-teal-950 mb-1">
                    No. Pendaftaran Firma
                  </label>
                  <input
                    type="text"
                    value={agencyRegNo}
                    onChange={(e) => setAgencyRegNo(e.target.value)}
                    placeholder="cth: E(1)1766"
                    className="w-full px-3 py-2 rounded-md bg-white border border-teal-300"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800">
                {errorMsg}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
                className="px-6 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center gap-2 cursor-pointer border-0"
              >
                Seterusnya: Butiran Unit
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
              Butiran &amp; Spesifikasi Hartanah
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Tujuan Penyenaraian</label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as "sale" | "rent")}
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  <option value="sale">Untuk Dijual (Subsale / Baru)</option>
                  <option value="rent">Untuk Disewa (Bulanan)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Jenis Hartanah</label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as PropertyCategory)}
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  {(Object.keys(PROPERTY_TYPE_LABELS) as PropertyCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {PROPERTY_TYPE_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Tajuk Iklan *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="cth: Kondominium 3 Bilik Setapak Central View 1,180 kps Renovated"
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Harga {purpose === "rent" ? "Sewa / Bulan" : "Jualan"} (RM) *
                </label>
                <input
                  type="number"
                  required
                  value={priceMyr}
                  onChange={(e) => setPriceMyr(e.target.value)}
                  placeholder={purpose === "rent" ? "1800" : "450000"}
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)] tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Kawasan / Koridor *</label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Setapak / Wangsa Maju / Gombak / PJ"
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Bandar &amp; Negeri</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Poskod &amp; Keluasan (kps)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="53300"
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                  <input
                    type="number"
                    value={sqft}
                    onChange={(e) => setSqft(e.target.value)}
                    placeholder="1150"
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="block font-semibold mb-1">Bilik Tidur</label>
                  <input
                    type="number"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Bilik Air</label>
                  <input
                    type="number"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Parkir</label>
                  <input
                    type="number"
                    value={parking}
                    onChange={(e) => setParking(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Pegangan (Tenure)</label>
                <select
                  value={tenure}
                  onChange={(e) => setTenure(e.target.value as "Freehold" | "Leasehold")}
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  <option value="Freehold">Freehold</option>
                  <option value="Leasehold">Leasehold</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Tahap Perabot</label>
                <select
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  <option value="Unfurnished">Unfurnished</option>
                  <option value="Partially Furnished">Partially Furnished</option>
                  <option value="Fully Furnished">Fully Furnished</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={bumiLot}
                onChange={(e) => setBumiLot(e.target.checked)}
              />
              <span>Unit Bumi Lot</span>
            </label>

            <div>
              <label className="block font-semibold mb-1">Keterangan Hartanah</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nyatakan kelebihan unit, renovasi, jarak ke LRT/MRT & kemudahan berdekatan..."
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">
                Tarikan Utama (1 poin setiap baris)
              </label>
              <textarea
                rows={2}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={"5 min ke LRT Wangsa Maju\nFully renovated kitchen cabinet"}
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="px-6 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center gap-2 cursor-pointer border-0"
              >
                Seterusnya: Pengesahan
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
              Semakan Ringkas &amp; Pengesahan Pematuhan
            </h2>

            <div className="p-4 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)] space-y-1.5 text-xs">
              <div><strong>Penghantar:</strong> {contactName} ({submitterType === "agent" ? `${renNo} · ${agencyName}` : "Pemilik Langsung"})</div>
              <div><strong>Unit:</strong> {title}</div>
              <div><strong>Lokasi:</strong> {area}, {city}, {stateName}</div>
              <div><strong>Harga:</strong> RM {Number(priceMyr || 0).toLocaleString("en-MY")} ({purpose === "rent" ? "Sewa/bln" : "Jualan"})</div>
              <div><strong>Spesifikasi:</strong> {bedrooms} Bilik, {bathrooms} Bilik Air, {parking} Parkir · {tenure}</div>
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-emerald-50/80 border border-emerald-200 text-emerald-950 cursor-pointer leading-relaxed">
              <input
                type="checkbox"
                checked={ownerConsent}
                onChange={(e) => setOwnerConsent(e.target.checked)}
                className="w-4 h-4 mt-0.5"
              />
              <span>
                <strong className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Akuan Akta 242 LPPEH:
                </strong>{" "}
                Saya mengesahkan bahawa saya ialah pemilik sah atau perunding berdaftar dengan kebenaran bertulis pemilik, serta semua butiran &amp; harga adalah benar.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-[var(--color-ink-2)] cursor-pointer leading-relaxed">
              <input
                type="checkbox"
                checked={pdpaConsent}
                onChange={(e) => setPdpaConsent(e.target.checked)}
                className="w-4 h-4 mt-0.5"
              />
              <span>
                Saya bersetuju data ini diproses oleh {SITE_CONFIG.name} bagi tujuan pengesahan dan penyenaraian hartanah selaras dengan{" "}
                <Link href="/privasi" className="underline font-medium text-[var(--color-ink)]">
                  Notis Privasi PDPA 2024
                </Link>{" "}
                dan{" "}
                <Link href="/terma" className="underline font-medium text-[var(--color-ink)]">
                  Terma Pengiklanan
                </Link>
                .
              </span>
            </label>

            <TurnstileWidget
              onToken={setTurnstileToken}
              resetKey={turnstileResetKey}
            />

            {errorMsg && (
              <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold inline-flex items-center gap-2 cursor-pointer border-0"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Hantar Untuk Semakan &amp; Siaran (Percuma)
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
