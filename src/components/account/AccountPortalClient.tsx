"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  Megaphone,
  CreditCard,
  User,
  Plus,
  Edit3,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Pause,
  Play,
  LogOut,
  Loader2,
  Sparkles,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "../../lib/supabase/client";
import { formatPriceMyr } from "../../lib/listings/types";
import { AD_SLOT_CATALOG, type AdSlotKey } from "../../lib/ads/catalog";
import { SITE_CONFIG } from "../../lib/config";

interface UserListing {
  id: string;
  slug: string;
  purpose: "sale" | "rent";
  status: string;
  title: string;
  description: string;
  area: string;
  price_myr: number;
  is_featured: boolean;
  expires_at: string | null;
  views_count: number;
  whatsapp_clicks: number;
  created_at: string;
}

interface UserAd {
  id: string;
  slot_key: AdSlotKey;
  status: string;
  tier: string;
  sponsor_name: string;
  title: string;
  subtitle: string;
  cta_label: string;
  target_url: string;
  target_areas: string[];
  target_purpose: string;
  starts_at: string;
  ends_at: string;
  impressions_count: number;
  clicks_count: number;
  rejection_reason: string | null;
}

interface UserOrder {
  id: string;
  package_code: string;
  amount_myr: number;
  status: string;
  paid_at: string | null;
  created_at: string;
}

const CALCULATOR_OPTIONS = [
  { slug: "pinjaman-perumahan", label: "Pinjaman & DSR" },
  { slug: "kos-beli-rumah", label: "Kos Beli Rumah" },
  { slug: "duti-setem-legal-fee", label: "Duti Setem & Guaman" },
  { slug: "mrta-mlta", label: "MRTA/MRTT vs MLTA/MLTT" },
  { slug: "deposit-sewa-rumah", label: "Deposit Sewa 2+1+0.5" },
  { slug: "rental-yield", label: "Rental Yield" },
  { slug: "tenancy-agreement", label: "Tenancy Stamping LHDN" },
];

export function AccountPortalClient() {
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "ads"
      ? "ads"
      : searchParams.get("tab") === "billing"
      ? "billing"
      : searchParams.get("tab") === "profile"
      ? "profile"
      : "listings";
  const initialSlot = (searchParams.get("slot") as AdSlotKey) || "home_showcase";

  const [tab, setTab] = useState<"listings" | "ads" | "billing" | "profile">(initialTab);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [listings, setListings] = useState<UserListing[]>([]);
  const [ads, setAds] = useState<UserAd[]>([]);
  const [adsMigrationPending, setAdsMigrationPending] = useState(false);
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [creditsBalance, setCreditsBalance] = useState(0);
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  // Inline listing edit state
  const [editingListing, setEditingListing] = useState<UserListing | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // New platform display ad form state
  const [adSlot, setAdSlot] = useState<AdSlotKey>(
    Object.hasOwn(AD_SLOT_CATALOG, initialSlot) ? initialSlot : "home_showcase"
  );
  const [adSponsor, setAdSponsor] = useState("");
  const [adTitle, setAdTitle] = useState("");
  const [adSubtitle, setAdSubtitle] = useState("");
  const [adCta, setAdCta] = useState("Lihat Tawaran");
  const [adTargetUrl, setAdTargetUrl] = useState("");
  const [adPurpose, setAdPurpose] = useState<"all" | "sale" | "rent">("all");
  const [adDuration, setAdDuration] = useState<14 | 30>(30);
  const [adAreas, setAdAreas] = useState<string[]>([]);
  const [adCalcs, setAdCalcs] = useState<string[]>([]);
  const [creatingAd, setCreatingAd] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAccount = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/user/account", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        setErrorMsg("Gagal memuatkan maklumat akaun buat masa ini.");
        return;
      }
      const json = (await res.json()) as {
        authenticated?: boolean;
        user?: { email?: string | null };
        profile?: { full_name?: string; whatsapp_e164?: string | null } | null;
        listings?: UserListing[];
        ads?: UserAd[];
        adsMigrationPending?: boolean;
        orders?: UserOrder[];
        creditsBalance?: number;
      };
      setAuthenticated(Boolean(json.authenticated));
      setUserEmail(json.user?.email || null);
      setListings(json.listings || []);
      setAds(json.ads || []);
      setAdsMigrationPending(Boolean(json.adsMigrationPending));
      setOrders(json.orders || []);
      setCreditsBalance(json.creditsBalance || 0);
      setFullName(json.profile?.full_name || "");
      setWhatsapp(json.profile?.whatsapp_e164 || "");
    } catch {
      setErrorMsg("Ralat sambungan semasa memuatkan akaun.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccount();
  }, [loadAccount]);

  const openEditListing = (row: UserListing) => {
    setEditingListing(row);
    setEditTitle(row.title);
    setEditPrice(String(Math.round(row.price_myr)));
    setEditDesc(row.description || "");
    setErrorMsg(null);
  };

  const handleSaveListingEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing) return;
    setSavingEdit(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/user/listings/${editingListing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim(),
          price_myr: Number(editPrice),
          description: editDesc.trim(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        requiresReReview?: boolean;
      };
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal menyimpan perubahan unit.");
        return;
      }
      setEditingListing(null);
      setNotice(
        json.requiresReReview
          ? "Perubahan disimpan dan unit dihantar semula untuk semakan pantas moderasi!"
          : "Maklumat unit berjaya dikemas kini!"
      );
      await loadAccount();
    } catch {
      setErrorMsg("Ralat sambungan semasa mengemas kini unit.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleListingQuickAction = async (
    id: string,
    payload: Record<string, unknown>,
    successText: string
  ) => {
    if (pendingId) return;
    setPendingId(id);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/user/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal mengemas kini status unit.");
        return;
      }
      setNotice(successText);
      await loadAccount();
    } catch {
      setErrorMsg("Ralat sambungan.");
    } finally {
      setPendingId(null);
    }
  };

  const handleCreateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingAd(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch("/api/user/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slot_key: adSlot,
          sponsor_name: adSponsor,
          title: adTitle,
          subtitle: adSubtitle,
          cta_label: adCta,
          target_url: adTargetUrl,
          target_purpose: adPurpose,
          target_areas: adAreas,
          target_calculators: adSlot === "calculator_partner" ? adCalcs : [],
          duration_days: adDuration,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal menghantar kempen iklan.");
        return;
      }
      setNotice(
        "Kempen iklan dihantar untuk semakan moderasi! Selepas pengesahan bayaran & kelulusan, iklan anda akan disiarkan secara automatik pada zon dipilih."
      );
      setAdTitle("");
      setAdSubtitle("");
      setAdTargetUrl("");
      setAdAreas([]);
      setAdCalcs([]);
      await loadAccount();
    } catch {
      setErrorMsg("Ralat sambungan semasa menghantar kempen.");
    } finally {
      setCreatingAd(false);
    }
  };

  const handleToggleAdPause = async (ad: UserAd) => {
    if (pendingId) return;
    const nextStatus = ad.status === "active" ? "paused" : "active";
    setPendingId(ad.id);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch("/api/user/ads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ad.id, status: nextStatus }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal mengemas kini status kempen.");
        return;
      }
      setNotice(nextStatus === "paused" ? "Kempen dijeda sementara." : "Kempen disambung semula.");
      await loadAccount();
    } catch {
      setErrorMsg("Ralat sambungan.");
    } finally {
      setPendingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch("/api/user/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName.trim(), whatsapp_e164: whatsapp.trim() }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        profile?: { full_name?: string; whatsapp_e164?: string | null };
      };
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal mengemas kini profil.");
        return;
      }
      if (json.profile) {
        setFullName(json.profile.full_name || fullName.trim());
        setWhatsapp(json.profile.whatsapp_e164 || "");
      }
      setNotice("Profil akaun berjaya disimpan.");
    } catch {
      setErrorMsg("Ralat sambungan.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore client signout edge errors
    }
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="sheet p-12 text-center text-sm text-[var(--color-muted)] flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        Memuatkan portal pengurusan iklan anda...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="max-w-2xl mx-auto sheet p-8 sm:p-10 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] text-center space-y-5">
        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex flex-wrap items-center justify-between gap-2 text-left"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => void loadAccount()}
              className="px-2.5 py-1 rounded bg-rose-700 text-white font-semibold border-0 cursor-pointer"
            >
              Cuba Semula
            </button>
          </div>
        )}
        <div className="w-12 h-12 rounded-xl bg-slate-900 text-white mx-auto flex items-center justify-center">
          <ShieldCheck className="w-6 h-6 text-teal-400" />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl text-[var(--color-ink)] m-0 font-normal max-w-none">
          Urus Hartanah &amp; Kempen Iklan Anda di Satu Tempat
        </h2>
        <p className="text-sm text-[var(--color-ink-2)] max-w-lg mx-auto m-0 leading-relaxed">
          Log masuk akaun NextProp4U percuma untuk menyunting harga &amp; maklumat unit, menanda unit telah dijual/disewakan, melanjutkan tempoh aktif +60 hari, mencipta iklan banner tajaan dan menyemak statistik paparan, klik WhatsApp serta CTR secara langsung.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs pt-2">
          <div className="p-3.5 rounded-lg bg-[var(--color-paper)] border border-[var(--color-rule)]">
            <strong className="block text-[var(--color-ink)] mb-1">1. Urus Unit Hartanah</strong>
            <span className="text-[var(--color-muted)]">Sunting harga, tandakan Sold/Rented, perbaharui +60 hari &amp; boost Spotlight.</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[var(--color-paper)] border border-[var(--color-rule)]">
            <strong className="block text-[var(--color-ink)] mb-1">2. Kempen Iklan Berbayar</strong>
            <span className="text-[var(--color-muted)]">Pilih 4 zon paparan tajaan mengikut koridor &amp; kalkulator + pantau CTR%.</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[var(--color-paper)] border border-[var(--color-rule)]">
            <strong className="block text-[var(--color-ink)] mb-1">3. Kredit &amp; Resit FPX</strong>
            <span className="text-[var(--color-muted)]">Baki kredit prabayar telus &amp; sejarah pembayaran FPX / DuitNow QR.</span>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/login?redirectTo=/akaun"
            className="px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
          >
            Log Masuk / Daftar via Emel
          </Link>
          <Link
            href="/publish"
            className="px-5 py-3 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] hover:border-slate-900 text-[var(--color-ink)] text-xs font-semibold"
          >
            Senaraikan Unit Baru
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Summary Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--color-rule)]">
        <div>
          <span className="text-xs text-[var(--color-muted)] block">{userEmail}</span>
          <h2 className="font-display text-2xl text-[var(--color-ink)] m-0 font-normal max-w-none">
            Papan Pemuka Pengiklan &amp; Pemilik
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/publish"
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Senaraikan Unit
          </Link>
          <button
            type="button"
            onClick={() => void loadAccount()}
            className="px-3 py-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-hi)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Segar Semula
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Keluar
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="sheet p-4 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
          <div className="text-[var(--color-muted)]">Unit Hartanah Saya</div>
          <div className="font-display text-2xl text-[var(--color-ink)] mt-1 tabular-nums">
            {listings.length}
          </div>
        </div>
        <div className="sheet p-4 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
          <div className="text-[var(--color-muted)]">Jumlah Klik WhatsApp</div>
          <div className="font-display text-2xl text-teal-800 mt-1 tabular-nums">
            {listings.reduce((s, l) => s + (l.whatsapp_clicks || 0), 0)}
          </div>
        </div>
        <div className="sheet p-4 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
          <div className="text-[var(--color-muted)]">Kempen Iklan Berbayar</div>
          <div className="font-display text-2xl text-[var(--color-ink)] mt-1 tabular-nums">
            {ads.length}
          </div>
        </div>
        <div className="sheet p-4 bg-[var(--color-paper-hi)] border border-[var(--color-rule)]">
          <div className="text-[var(--color-muted)]">Baki Kredit Prabayar</div>
          <div className="font-display text-2xl text-emerald-700 mt-1 tabular-nums">
            {creditsBalance} Kredit
          </div>
        </div>
      </div>

      {notice && (
        <div role="status" className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {notice}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div role="tablist" aria-label="Bahagian portal akaun" className="flex flex-wrap gap-2">
        {[
          { id: "listings", label: `Hartanah Saya (${listings.length})`, icon: Building2 },
          { id: "ads", label: `Kempen Iklan Berbayar (${ads.length})`, icon: Megaphone },
          { id: "billing", label: `Kredit & Bil (${orders.length})`, icon: CreditCard },
          { id: "profile", label: "Profil Akaun", icon: User },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
              tab === item.id
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-[var(--color-paper-hi)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:border-slate-500"
            }`}
          >
            <item.icon className="w-3.5 h-3.5" />
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MY LISTINGS */}
      {tab === "listings" && (
        <div className="space-y-4">
          {editingListing && (
            <form
              onSubmit={handleSaveListingEdit}
              className="sheet p-5 bg-[var(--color-paper-hi)] border-2 border-teal-600 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <strong className="text-sm text-[var(--color-ink)]">
                  Sunting Unit: {editingListing.title}
                </strong>
                <button
                  type="button"
                  onClick={() => setEditingListing(null)}
                  className="text-xs underline bg-transparent border-0 cursor-pointer"
                >
                  Batal
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="edit-unit-title" className="block font-semibold mb-1">
                    Tajuk Unit
                  </label>
                  <input
                    id="edit-unit-title"
                    type="text"
                    required
                    minLength={6}
                    maxLength={160}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label htmlFor="edit-unit-price" className="block font-semibold mb-1">
                    Harga (RM)
                  </label>
                  <input
                    id="edit-unit-price"
                    type="number"
                    required
                    min={300}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="edit-unit-desc" className="block font-semibold mb-1">
                  Keterangan
                </label>
                <textarea
                  id="edit-unit-desc"
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-4 py-2 rounded bg-teal-700 hover:bg-teal-800 text-white font-semibold border-0 cursor-pointer inline-flex items-center gap-1.5"
              >
                {savingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Simpan Perubahan
              </button>
            </form>
          )}

          {listings.length === 0 ? (
            <div className="sheet p-10 text-center bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-3 text-xs">
              <p className="text-sm text-[var(--color-muted)] m-0">
                Anda belum menyenaraikan mana-mana unit hartanah di bawah akaun ini.
              </p>
              <Link
                href="/publish"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Senaraikan Unit Pertama (Percuma)
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {listings.map((item) => (
                <div
                  key={item.id}
                  className="sheet p-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[var(--color-paper-2)] font-semibold uppercase text-[10px]">
                        {item.status}
                      </span>
                      {item.is_featured && (
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold text-[10px] inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          Spotlight Aktif
                        </span>
                      )}
                      <span className="text-[var(--color-muted)]">{item.area}</span>
                    </div>
                    <div className="font-semibold text-sm text-[var(--color-ink)]">
                      {item.title}
                    </div>
                    <div className="text-[var(--color-muted)] tabular-nums">
                      <strong className="text-[var(--color-ink)]">
                        {formatPriceMyr(item.price_myr, item.purpose)}
                      </strong>{" "}
                      · {item.views_count} paparan · {item.whatsapp_clicks} klik WhatsApp
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditListing(item)}
                      className="px-2.5 py-1.5 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      Sunting
                    </button>
                    {item.status !== "rejected" && (
                      <button
                        type="button"
                        disabled={pendingId === item.id}
                        onClick={() =>
                          void handleListingQuickAction(
                            item.id,
                            { renew_60_days: true },
                            "Tempoh aktif unit dilanjutkan +60 hari!"
                          )
                        }
                        className="px-2.5 py-1.5 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] font-medium cursor-pointer disabled:opacity-60"
                      >
                        +60 Hari
                      </button>
                    )}
                    {item.status === "published" && (
                      <button
                        type="button"
                        disabled={pendingId === item.id}
                        onClick={() =>
                          void handleListingQuickAction(
                            item.id,
                            { status: item.purpose === "rent" ? "rented" : "sold" },
                            `Unit ditanda sebagai ${item.purpose === "rent" ? "Disewakan" : "Dijual"}.`
                          )
                        }
                        className="px-2.5 py-1.5 rounded border border-amber-300 bg-amber-50 text-amber-950 font-medium cursor-pointer disabled:opacity-60"
                      >
                        Tanda {item.purpose === "rent" ? "Disewakan" : "Dijual"}
                      </button>
                    )}
                    {!item.is_featured && (item.status === "published" || item.status === "pending_review") && (
                      <Link
                        href="/iklan"
                        className="px-2.5 py-1.5 rounded bg-teal-700 hover:bg-teal-800 text-white font-semibold"
                      >
                        Spotlight RM29
                      </Link>
                    )}
                    <Link
                      href={`/hartanah/${item.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Buka halaman awam ${item.title}`}
                      className="p-1.5 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY PAID DISPLAY ADS */}
      {tab === "ads" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
          {/* Submit New Display Ad Campaign */}
          <form
            onSubmit={handleCreateAd}
            className="lg:col-span-6 sheet p-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4"
          >
            <div>
              <h3 className="font-display text-lg text-[var(--color-ink)] m-0 font-normal max-w-none">
                Cipta Kempen Iklan Berbayar Baharu
              </h3>
              <p className="text-[11px] text-[var(--color-muted)] mt-1 m-0">
                Pilih zon paparan, sasaran lokasi/kalkulator dan tempoh prabayar penuh (14 atau 30 hari).
              </p>
            </div>

            <div>
              <label htmlFor="ad-slot" className="block font-semibold mb-1">
                Zon Paparan Iklan *
              </label>
              <select
                id="ad-slot"
                value={adSlot}
                onChange={(e) => setAdSlot(e.target.value as AdSlotKey)}
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              >
                {(Object.keys(AD_SLOT_CATALOG) as AdSlotKey[]).map((k) => (
                  <option key={k} value={k}>
                    {AD_SLOT_CATALOG[k].label} (RM {AD_SLOT_CATALOG[k].price14dMyr}/14h · RM{" "}
                    {AD_SLOT_CATALOG[k].price30dMyr}/30h)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ad-sponsor" className="block font-semibold mb-1">
                  Nama Syarikat / Pemaju / Jenama *
                </label>
                <input
                  id="ad-sponsor"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={adSponsor}
                  onChange={(e) => setAdSponsor(e.target.value)}
                  placeholder="cth: Residensi Setapak / Firma Guaman XYZ"
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>
              <div>
                <label htmlFor="ad-duration" className="block font-semibold mb-1">
                  Tempoh Pas Prabayar Penuh
                </label>
                <select
                  id="ad-duration"
                  value={adDuration}
                  onChange={(e) => setAdDuration(Number(e.target.value) as 14 | 30)}
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  <option value={14}>
                    14 Hari — RM {AD_SLOT_CATALOG[adSlot].price14dMyr}
                  </option>
                  <option value={30}>
                    30 Hari — RM {AD_SLOT_CATALOG[adSlot].price30dMyr}
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ad-title" className="block font-semibold mb-1">
                Tajuk Utama Iklan *
              </label>
              <input
                id="ad-title"
                type="text"
                required
                minLength={8}
                maxLength={120}
                value={adTitle}
                onChange={(e) => setAdTitle(e.target.value)}
                placeholder="cth: Kondominium Baru Setapak Dari RM398k · Percuma Guaman SPA"
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              />
            </div>

            <div>
              <label htmlFor="ad-subtitle" className="block font-semibold mb-1">
                Penerangan Ringkas
              </label>
              <textarea
                id="ad-subtitle"
                rows={2}
                maxLength={260}
                value={adSubtitle}
                onChange={(e) => setAdSubtitle(e.target.value)}
                placeholder="Terangkan tawaran utama anda (cth: Free MOT, kelulusan pantas 48 jam, rebat deposit)..."
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ad-cta" className="block font-semibold mb-1">
                  Teks Butang CTA
                </label>
                <input
                  id="ad-cta"
                  type="text"
                  maxLength={40}
                  value={adCta}
                  onChange={(e) => setAdCta(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>
              <div>
                <label htmlFor="ad-purpose" className="block font-semibold mb-1">
                  Sasaran Tujuan Pelawat
                </label>
                <select
                  id="ad-purpose"
                  value={adPurpose}
                  onChange={(e) => setAdPurpose(e.target.value as "all" | "sale" | "rent")}
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  <option value="all">Semua Pelawat</option>
                  <option value="sale">Pembeli Rumah Sahaja</option>
                  <option value="rent">Penyewa Sahaja</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ad-url" className="block font-semibold mb-1">
                Pautan Destinasi (URL `https://...` atau WhatsApp `https://wa.me/...`) *
              </label>
              <input
                id="ad-url"
                type="text"
                required
                maxLength={500}
                value={adTargetUrl}
                onChange={(e) => setAdTargetUrl(e.target.value)}
                placeholder="https://wa.me/60123456789 atau https://lamananda.com"
                className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              />
            </div>

            <div>
              <span className="block font-semibold mb-1.5">
                Sasaran Koridor (Biarkan kosong untuk paparan seluruh Lembah Klang):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SITE_CONFIG.primaryCorridors.map((areaName) => {
                  const selected = adAreas.includes(areaName);
                  return (
                    <button
                      key={areaName}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setAdAreas((prev) =>
                          selected ? prev.filter((a) => a !== areaName) : [...prev, areaName]
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer ${
                        selected
                          ? "bg-teal-700 text-white border-teal-700"
                          : "bg-[var(--color-paper)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
                      }`}
                    >
                      {areaName}
                    </button>
                  );
                })}
              </div>
            </div>

            {adSlot === "calculator_partner" && (
              <div>
                <span className="block font-semibold mb-1.5">
                  Pilih Kalkulator Sasaran:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CALCULATOR_OPTIONS.map((c) => {
                    const selected = adCalcs.includes(c.slug);
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setAdCalcs((prev) =>
                            selected ? prev.filter((x) => x !== c.slug) : [...prev, c.slug]
                          )
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer ${
                          selected
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-[var(--color-paper)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={creatingAd}
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold border-0 cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {creatingAd && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Hantar Kempen Untuk Semakan &amp; Pengaktifan
            </button>
          </form>

          {/* Existing Ad Campaigns & Live Performance */}
          <div className="lg:col-span-6 space-y-3">
            <h3 className="font-display text-lg text-[var(--color-ink)] m-0 font-normal flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-700" />
              Senarai Kempen &amp; Prestasi Langsung
            </h3>

            {adsMigrationPending && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-xs">
                Sistem jadual iklan berbayar platform sedang diaktifkan oleh pentadbir. Tempahan akan aktif sepenuhnya selepas migrasi pangkalan data selesai.
              </div>
            )}

            {ads.length === 0 ? (
              <div className="sheet p-8 text-center bg-[var(--color-paper-hi)] border border-[var(--color-rule)] text-[var(--color-muted)]">
                Belum ada kempen iklan berbayar dihantar. Gunakan borang di sebelah untuk menempah mana-mana 4 zon paparan tajaan.
              </div>
            ) : (
              ads.map((ad) => {
                const ctr =
                  ad.impressions_count > 0
                    ? ((ad.clicks_count / ad.impressions_count) * 100).toFixed(2)
                    : "0.00";
                const endsLabel = ad.ends_at
                  ? new Date(ad.ends_at).toLocaleDateString("ms-MY")
                  : "—";
                return (
                  <div
                    key={ad.id}
                    className="sheet p-4 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-[var(--color-paper-2)] font-mono text-[10px] uppercase mr-1.5">
                          {ad.slot_key}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-900 font-semibold text-[10px] uppercase mr-1.5">
                          {ad.tier}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            ad.status === "active"
                              ? "bg-emerald-100 text-emerald-900"
                              : ad.status === "paused"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-slate-200 text-slate-800"
                          }`}
                        >
                          {ad.status}
                        </span>
                        <div className="font-semibold text-sm text-[var(--color-ink)] mt-1">
                          {ad.title}
                        </div>
                        <div className="text-[11px] text-[var(--color-muted)] mt-0.5">
                          Tamat: {endsLabel}
                          {ad.target_areas && ad.target_areas.length > 0
                            ? ` · Koridor: ${ad.target_areas.join(", ")}`
                            : " · Seluruh KL & Selangor"}
                        </div>
                      </div>
                      {(ad.status === "active" || ad.status === "paused") && (
                        <button
                          type="button"
                          disabled={pendingId === ad.id}
                          onClick={() => void handleToggleAdPause(ad)}
                          className="px-2.5 py-1 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-60"
                        >
                          {ad.status === "active" ? (
                            <>
                              <Pause className="w-3 h-3" /> Jeda
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3" /> Sambung
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--color-rule)]/60 text-center tabular-nums">
                      <div className="p-2 rounded bg-[var(--color-paper)]">
                        <div className="text-[10px] text-[var(--color-muted)]">Paparan</div>
                        <strong>{ad.impressions_count}</strong>
                      </div>
                      <div className="p-2 rounded bg-[var(--color-paper)]">
                        <div className="text-[10px] text-[var(--color-muted)]">Klik</div>
                        <strong>{ad.clicks_count}</strong>
                      </div>
                      <div className="p-2 rounded bg-[var(--color-paper)]">
                        <div className="text-[10px] text-[var(--color-muted)]">CTR</div>
                        <strong className="text-teal-800">{ctr}%</strong>
                      </div>
                    </div>

                    {ad.rejection_reason && (
                      <div className="p-2 rounded bg-rose-50 text-rose-800 text-[11px]">
                        Nota Moderasi: {ad.rejection_reason}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BILLING & CREDITS */}
      {tab === "billing" && (
        <div className="sheet p-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg text-[var(--color-ink)] m-0 font-normal">
                Sejarah Pesanan &amp; Kredit Prabayar
              </h3>
              <p className="text-[var(--color-muted)] m-0">
                Baki semasa: <strong className="text-emerald-700">{creditsBalance} kredit</strong>
              </p>
            </div>
            <Link
              href="/iklan"
              className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold"
            >
              Tambah Pas Prabayar →
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="text-[var(--color-muted)] py-6 text-center m-0">
              Belum ada transaksi pembayaran FPX direkodkan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                    <th className="py-2 pr-3">Tarikh</th>
                    <th className="py-2 px-3">Pakej</th>
                    <th className="py-2 px-3">Jumlah</th>
                    <th className="py-2 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)]/60">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3">
                        {new Date(o.created_at).toLocaleDateString("ms-MY")}
                      </td>
                      <td className="py-2.5 px-3 font-mono">{o.package_code}</td>
                      <td className="py-2.5 px-3 font-semibold tabular-nums">
                        RM {Number(o.amount_myr).toLocaleString("en-MY")}
                      </td>
                      <td className="py-2.5 pl-3 uppercase font-semibold">{o.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PROFILE */}
      {tab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg sheet p-6 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4 text-xs"
        >
          <h3 className="font-display text-lg text-[var(--color-ink)] m-0 font-normal">
            Tetapan Profil Akaun
          </h3>
          <div>
            <label htmlFor="prof-name" className="block font-semibold mb-1">
              Nama Penuh / Syarikat *
            </label>
            <input
              id="prof-name"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
            />
          </div>
          <div>
            <label htmlFor="prof-wa" className="block font-semibold mb-1">
              Nombor WhatsApp (cth: 60123456789)
            </label>
            <input
              id="prof-wa"
              type="tel"
              maxLength={16}
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold border-0 cursor-pointer inline-flex items-center gap-1.5"
          >
            {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan Profil
          </button>
        </form>
      )}
    </div>
  );
}
