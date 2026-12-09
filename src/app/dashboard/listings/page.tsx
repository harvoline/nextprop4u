"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Building2,
  Plus,
  Upload,
  CheckCircle2,
  ExternalLink,
  Trash2,
  Star,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
  Users,
  Rss,
  Copy,
  Check,
  Loader2,
  AlertTriangle,
  Megaphone,
  Edit3,
} from "lucide-react";
import { AdminPlatformAdsTab } from "../../../components/admin/AdminPlatformAdsTab";
import {
  type PropertyCategory,
  PROPERTY_TYPE_LABELS,
  formatPriceMyr,
} from "../../../lib/listings/types";
import { SITE_CONFIG } from "../../../lib/config";

interface AdminListingRow {
  id: string;
  slug: string;
  purpose: "sale" | "rent";
  status: string;
  title: string;
  area: string;
  city: string;
  state: string;
  price_myr: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number | null;
  is_featured: boolean;
  views_count: number;
  whatsapp_clicks: number;
  cover_image_url: string | null;
  agent_name?: string | null;
  agent_ren_no?: string | null;
  agency_name?: string | null;
  expires_at?: string | null;
  created_at: string;
}

interface AdminLeadRow {
  id: string;
  ref_code: string;
  listing_slug: string | null;
  source_page: string;
  channel: string;
  name: string | null;
  phone: string | null;
  message: string | null;
  utm_source: string | null;
  utm_campaign: string | null;
  gclid: string | null;
  fbclid: string | null;
  stage: string;
  created_at: string;
}

/** Client-side WebP compression (<250KB, max 1600px) with optional subtle NextProp4U watermark */
async function compressImageToWebP(file: File, addWatermark: boolean): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 1600;
  let width = bitmap.width;
  let height = bitmap.height;

  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.drawImage(bitmap, 0, 0, width, height);

  if (addWatermark) {
    ctx.save();
    ctx.font = `600 ${Math.max(16, Math.round(width * 0.022))}px sans-serif`;
    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("NextProp4U.com", width - 20, height - 16);
    ctx.restore();
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("WebP conversion failed"));
      },
      "image/webp",
      0.82
    );
  });
}

export default function AdminListingsPage() {
  const [tab, setTab] = useState<"listings" | "create" | "ads" | "leads" | "feeds">("listings");
  const [editingRow, setEditingRow] = useState<AdminListingRow | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editArea, setEditArea] = useState("");
  const [savingRowEdit, setSavingRowEdit] = useState(false);
  const [listings, setListings] = useState<AdminListingRow[]>([]);
  const [leads, setLeads] = useState<AdminLeadRow[]>([]);
  const [reports, setReports] = useState<
    Array<{ id: string; listing_id: string; reason: string | null; created_at: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [migrationWarning, setMigrationWarning] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedFeed, setCopiedFeed] = useState<string | null>(null);

  // Create Form State
  const [title, setTitle] = useState("");
  const [purpose, setPurpose] = useState<"sale" | "rent">("sale");
  const [propertyType, setPropertyType] = useState<PropertyCategory>("condo");
  const [priceMyr, setPriceMyr] = useState("450000");
  const [area, setArea] = useState("Setapak");
  const [city, setCity] = useState("Kuala Lumpur");
  const [stateName, setStateName] = useState("Kuala Lumpur");
  const [postcode, setPostcode] = useState("53300");
  const [addressLine, setAddressLine] = useState("");
  const [sqft, setSqft] = useState("1150");
  const [bedrooms, setBedrooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("2");
  const [parking, setParking] = useState("2");
  const [tenure, setTenure] = useState<"Freehold" | "Leasehold">("Leasehold");
  const [furnishing, setFurnishing] = useState("Partially Furnished");
  const [bumiLot, setBumiLot] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [description, setDescription] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("/images/shah-alam-condo-interior.jpg");
  const [uploadedMedia, setUploadedMedia] = useState<
    Array<{ public_url: string; r2_key: string; sha256_hash: string }>
  >([]);
  const [addWatermark, setAddWatermark] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [ownerConsent, setOwnerConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/listings", { cache: "no-store" });
      if (res.status === 401) {
        setMigrationWarning("Sesi admin tamat tempoh atau tiada akses. Sila log masuk semula di /login.");
        return;
      }
      const json = (await res.json()) as {
        configured?: boolean;
        migrationRequired?: boolean;
        error?: string;
        listings?: AdminListingRow[];
        leads?: AdminLeadRow[];
        reports?: Array<{ id: string; listing_id: string; reason: string | null; created_at: string }>;
      };

      if (!json.configured || json.migrationRequired) {
        setMigrationWarning(
          json.error ||
            "Jadual Supabase `public.listings` belum wujud atau SUPABASE_SERVICE_ROLE_KEY belum ditetapkan. Jalankan `supabase/migrations/20261205_marketplace_v2.sql` dalam Supabase SQL Editor."
        );
      } else {
        setMigrationWarning(null);
      }

      setListings(json.listings || []);
      setLeads(json.leads || []);
      setReports(json.reports || []);
    } catch {
      setMigrationWarning("Gagal menyambung ke /api/admin/listings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setFormError(null);

    try {
      const webpBlob = await compressImageToWebP(file, addWatermark);
      const formData = new FormData();
      formData.append(
        "file",
        new File([webpBlob], `listing-${Date.now()}.webp`, { type: "image/webp" })
      );

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        success?: boolean;
        public_url?: string;
        r2_key?: string;
        sha256_hash?: string;
        duplicate_warning?: { exists: boolean; existing_listing_id?: string };
        error?: string;
      };

      if (!res.ok || !json.public_url) {
        setFormError(json.error || "Muat naik Cloudflare R2 gagal.");
        return;
      }

      const wasEmpty = uploadedMedia.length === 0;
      setUploadedMedia((prev) => [
        ...prev,
        {
          public_url: json.public_url!,
          r2_key: json.r2_key || "",
          sha256_hash: json.sha256_hash || "",
        },
      ]);
      if (wasEmpty) {
        setCoverImageUrl(json.public_url!);
      }
      if (json.duplicate_warning?.exists) {
        setFormError(
          `Amaran Duplikat (SHA-256): Gambar yang sama telah wujud pada unit lain (ID: ${json.duplicate_warning.existing_listing_id?.slice(0, 8)}). Sila pastikan gambar ini sah digunakan.`
        );
        setStatusMsg(null);
      } else {
        setStatusMsg("Gambar WebP berjaya dimampatkan dan dimuat naik ke Cloudflare R2!");
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal memproses gambar.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setStatusMsg(null);

    if (!ownerConsent) {
      setFormError("Sila sahkan kebenaran bertulis pemilik / co-broke (Pematuhan Akta 242 LPPEH).");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          purpose,
          property_type: propertyType,
          price_myr: Number(priceMyr),
          area,
          city,
          state: stateName,
          postcode,
          address_line: addressLine,
          sqft: sqft ? Number(sqft) : null,
          bedrooms: Number(bedrooms),
          bathrooms: Number(bathrooms),
          parking: Number(parking),
          tenure,
          furnishing,
          bumi_lot: bumiLot,
          is_featured: isFeatured,
          description,
          highlights_text: highlightsText,
          cover_image_url: coverImageUrl,
          media: uploadedMedia,
          owner_consent_confirmed: ownerConsent,
          status: "published",
        }),
      });

      const json = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !json.success) {
        setFormError(json.error || "Gagal menerbitkan hartanah.");
        return;
      }

      setStatusMsg("Hartanah berjaya diterbitkan secara LIVE di /hartanah & feed iklan!");
      setTitle("");
      setAddressLine("");
      setDescription("");
      setHighlightsText("");
      setBumiLot(false);
      setIsFeatured(false);
      setCoverImageUrl("/images/shah-alam-condo-interior.jpg");
      setUploadedMedia([]);
      setOwnerConsent(false);
      await loadData();
      setTab("listings");
    } catch {
      setFormError("Ralat sambungan semasa menyimpan hartanah.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRowEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;
    setSavingRowEdit(true);
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/listings/${editingRow.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          price_myr: Number(editPrice),
          area: editArea,
        }),
      });
      if (!res.ok) {
        setFormError("Gagal menyimpan perubahan hartanah.");
        return;
      }
      setEditingRow(null);
      setStatusMsg("Butiran hartanah berjaya dikemas kini!");
      await loadData();
    } catch {
      setFormError("Ralat sambungan semasa menyimpan perubahan.");
    } finally {
      setSavingRowEdit(false);
    }
  };

  const toggleFeatured = async (row: AdminListingRow) => {
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/listings/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_featured: !row.is_featured }),
      });
      if (!res.ok) {
        setFormError("Gagal mengemas kini status Pilihan Utama.");
        return;
      }
      await loadData();
    } catch {
      setFormError("Ralat sambungan semasa mengemas kini Pilihan Utama.");
    }
  };

  const updateStatus = async (id: string, status: string, reason?: string) => {
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, ...(reason ? { moderation_reason: reason } : {}) }),
      });
      if (!res.ok) {
        setFormError("Gagal mengemas kini status hartanah.");
        return;
      }
      await loadData();
    } catch {
      setFormError("Ralat sambungan semasa mengemas kini status.");
    }
  };

  const renewListing60Days = async (id: string) => {
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ renew_60_days: true }),
      });
      if (!res.ok) {
        setFormError("Gagal melanjutkan tempoh aktif unit.");
        return;
      }
      setStatusMsg("Tempoh aktif unit dilanjutkan +60 hari (status: Published)!");
      await loadData();
    } catch {
      setFormError("Ralat sambungan semasa melanjutkan tempoh aktif.");
    }
  };

  const pendingListings = listings.filter((l) => l.status === "pending_review");

  const updateLeadStage = async (id: string, stage: string) => {
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage }),
      });
      if (!res.ok) {
        setFormError("Gagal mengemas kini peringkat lead.");
        return;
      }
      const json = (await res.json()) as { meta_capi_dispatched?: boolean };
      if (json.meta_capi_dispatched) {
        setStatusMsg("Peringkat lead dikemas kini & event Offline Conversion dihantar ke Meta CAPI!");
      }
      await loadData();
    } catch {
      setFormError("Ralat sambungan semasa mengemas kini lead.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Padam senarai hartanah ini secara kekal?")) return;
    setFormError(null);
    try {
      const res = await fetch(`/api/admin/listings/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setFormError("Gagal memadam senarai hartanah.");
        return;
      }
      await loadData();
    } catch {
      setFormError("Ralat sambungan semasa memadam hartanah.");
    }
  };

  const copyFeedUrl = (url: string) => {
    void navigator.clipboard.writeText(url);
    setCopiedFeed(url);
    setTimeout(() => setCopiedFeed(null), 2000);
  };

  const feedUrls = [
    {
      name: "Google Ads Real Estate Dynamic Remarketing Feed",
      url: `${SITE_CONFIG.url}/api/feeds/google-real-estate.csv`,
      desc: "Muat naik ke Google Ads -> Tools -> Business Data -> Real Estate Feed.",
    },
    {
      name: "Google Ads Page Feed (DSA / Performance Max)",
      url: `${SITE_CONFIG.url}/api/feeds/google-page-feed.csv`,
      desc: "Muat naik ke Google Ads -> Business Data -> Page Feeds (termasuk 7 kalkulator + semua unit aktif).",
    },
    {
      name: "Meta Home Listing Catalog (FB / IG Advantage+)",
      url: `${SITE_CONFIG.url}/api/feeds/meta-home-listings.csv`,
      desc: "Muat naik ke Meta Commerce Manager -> Real Estate Catalog (sepadan dengan Pixel ViewContent).",
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--color-rule)]">
          <div>
            <Link
              href="/dashboard"
              className="text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] inline-flex items-center gap-1 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke CRM Dashboard
            </Link>
            <h1
              style={{ maxWidth: "none" }}
              className="font-display text-2xl sm:text-3xl text-[var(--color-ink)] m-0 font-normal max-w-none"
            >
              Pengurus Portal Hartanah &amp; Atribusi Leads
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadData()}
              className="px-3 py-2 rounded-md border border-[var(--color-rule)] bg-[var(--color-paper-hi)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Segar Semula
            </button>
            <button
              type="button"
              onClick={() => setTab("create")}
              className="px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer border-0"
            >
              <Plus className="w-4 h-4" />
              Tambah Unit Baharu
            </button>
          </div>
        </div>

        {/* Migration / Setup Notice */}
        {migrationWarning && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong>Tindakan Persediaan Supabase Diperlukan:</strong>
              <p className="m-0">{migrationWarning}</p>
              <p className="m-0 text-[11px] opacity-80">
                Fail migrasi tersedia di <code>supabase/migrations/20261205_marketplace_v2.sql</code>.
              </p>
            </div>
          </div>
        )}

        {statusMsg && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {statusMsg}
          </div>
        )}

        {pendingListings.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-2.5">
            <div className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              Barisan Moderasi LPPEH: {pendingListings.length} Unit Menunggu Semakan (/publish)
            </div>
            <div className="space-y-2">
              {pendingListings.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-lg bg-white/90 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-[var(--color-ink)]">{item.title}</div>
                    <div className="text-[11px] text-[var(--color-muted)]">
                      {item.area} · {formatPriceMyr(item.price_myr, item.purpose)} ·{" "}
                      {item.agent_name || "Pemilik"} {item.agent_ren_no ? `(${item.agent_ren_no})` : ""}
                      {item.agency_name ? ` · ${item.agency_name}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void updateStatus(item.id, "published", "LPPEH & photo verified by admin")}
                      className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold border-0 cursor-pointer"
                    >
                      Luluskan &amp; Siar
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateStatus(item.id, "rejected", "Incomplete LPPEH details or invalid listing")}
                      className="px-2.5 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-semibold border border-rose-200 cursor-pointer"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {reports.length > 0 && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 text-xs space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-700" />
              {reports.length} Laporan Pengguna Aktif (Unit Sudah Dijual / Ketidaktepatan)
            </div>
            <ul className="m-0 pl-5 space-y-1 list-disc">
              {reports.slice(0, 5).map((r) => {
                const matched = listings.find((l) => l.id === r.listing_id);
                return (
                  <li key={r.id}>
                    {matched ? (
                      <Link
                        href={`/hartanah/${matched.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline text-rose-950 hover:text-rose-700"
                      >
                        {matched.title}
                      </Link>
                    ) : (
                      <code className="text-[11px]">{r.listing_id.slice(0, 8)}</code>
                    )}
                    : {r.reason} ({new Date(r.created_at).toLocaleDateString("ms-MY")})
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "listings", label: `Senarai Hartanah (${listings.length})`, icon: Building2 },
            { id: "create", label: "Terbit Unit Baharu", icon: Plus },
            { id: "ads", label: "Iklan Berbayar Platform", icon: Megaphone },
            { id: "leads", label: `Leads & Atribusi Iklan (${leads.length})`, icon: Users },
            { id: "feeds", label: "Feed Google Ads & Meta", icon: Rss },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer border transition-colors ${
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

        {/* TAB 1: LISTINGS TABLE */}
        {tab === "listings" && (
          <div className="space-y-4">
          {editingRow && (
            <form
              onSubmit={handleSaveRowEdit}
              className="sheet p-5 bg-[var(--color-paper-hi)] border-2 border-teal-600 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <strong className="text-sm">Sunting Unit: {editingRow.title}</strong>
                <button
                  type="button"
                  onClick={() => setEditingRow(null)}
                  className="underline bg-transparent border-0 cursor-pointer text-xs"
                >
                  Batal
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="admin-edit-title" className="block font-semibold mb-1">Tajuk</label>
                  <input
                    id="admin-edit-title"
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label htmlFor="admin-edit-price" className="block font-semibold mb-1">Harga (RM)</label>
                  <input
                    id="admin-edit-price"
                    type="number"
                    required
                    min={100}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label htmlFor="admin-edit-area" className="block font-semibold mb-1">Kawasan</label>
                  <input
                    id="admin-edit-area"
                    type="text"
                    required
                    value={editArea}
                    onChange={(e) => setEditArea(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingRowEdit}
                className="px-4 py-2 rounded bg-teal-700 hover:bg-teal-800 text-white font-semibold border-0 cursor-pointer"
              >
                {savingRowEdit ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </form>
          )}
          <div className="sheet p-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] overflow-x-auto">
            {listings.length === 0 ? (
              <div className="py-12 text-center text-sm text-[var(--color-muted)] space-y-3">
                <p className="m-0">Belum ada unit live dalam jadual `public.listings` Supabase.</p>
                <button
                  type="button"
                  onClick={() => setTab("create")}
                  className="px-4 py-2 rounded-md bg-slate-900 text-white text-xs font-semibold border-0 cursor-pointer"
                >
                  + Terbit Unit Sah Pertama
                </button>
              </div>
            ) : (
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                    <th className="py-2.5 pr-3">Unit Hartanah</th>
                    <th className="py-2.5 px-3">Harga</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Klik WA</th>
                    <th className="py-2.5 pl-3 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)]/60">
                  {listings.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-[var(--color-ink)]">{row.title}</div>
                        <div className="text-[11px] text-[var(--color-muted)]">
                          {row.area}, {row.state} · {row.bedrooms}R {row.bathrooms}B
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold tabular-nums whitespace-nowrap">
                        {formatPriceMyr(row.price_myr, row.purpose)}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={row.status}
                          onChange={(e) => void updateStatus(row.id, e.target.value)}
                          className="px-2 py-1 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] text-xs"
                        >
                          <option value="pending_review">Menunggu Semakan</option>
                          <option value="published">Published (Live)</option>
                          <option value="draft">Draft</option>
                          <option value="sold">Sold (90d SEO)</option>
                          <option value="rented">Rented (90d SEO)</option>
                          <option value="rejected">Rejected</option>
                          <option value="expired">Expired</option>
                        </select>
                      </td>
                      <td className="py-3 px-3 tabular-nums">{row.whatsapp_clicks}</td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRow(row);
                            setEditTitle(row.title);
                            setEditPrice(String(Math.round(row.price_myr)));
                            setEditArea(row.area);
                          }}
                          title="Sunting unit"
                          aria-label={`Sunting ${row.title}`}
                          className="p-1.5 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void renewListing60Days(row.id)}
                          title="Lanjutkan tempoh aktif +60 hari"
                          className={`px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                            row.status === "expired"
                              ? "bg-emerald-700 border-emerald-700 text-white"
                              : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-ink-2)] hover:border-slate-900"
                          }`}
                        >
                          +60h
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleFeatured(row)}
                          title="Toggle Pilihan Utama"
                          aria-label={`Toggle Pilihan Utama untuk ${row.title}`}
                          className={`p-1.5 rounded border cursor-pointer ${
                            row.is_featured
                              ? "bg-amber-100 border-amber-400 text-amber-800"
                              : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-muted)]"
                          }`}
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          href={`/hartanah/${row.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Lihat halaman awam"
                          aria-label={`Lihat halaman awam ${row.title}`}
                          className="inline-flex p-1.5 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDelete(row.id)}
                          title="Padam hartanah"
                          aria-label={`Padam ${row.title}`}
                          className="p-1.5 rounded border border-rose-200 bg-rose-50 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          </div>
        )}

        {/* TAB 2: CREATE LISTING FORM */}
        {tab === "create" && (
          <form
            onSubmit={handleCreateListing}
            className="sheet p-6 sm:p-8 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-5 text-xs"
          >
            <h2 className="font-display text-xl text-[var(--color-ink)] m-0 font-normal">
              Terbit Unit Hartanah Sah Baharu
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">Tajuk Iklan Hartanah *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="cth: PV12 Platinum Lake Condo Setapak 3 Bilik 1,200 kps Dekat Setapak Central"
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Tujuan</label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as "sale" | "rent")}
                  className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                >
                  <option value="sale">Untuk Dijual (Sale)</option>
                  <option value="rent">Untuk Disewa (Rent)</option>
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

              <div>
                <label className="block font-semibold mb-1">
                  Harga {purpose === "rent" ? "Sewa Bulanan" : "Jualan"} (RM) *
                </label>
                <input
                  type="number"
                  required
                  value={priceMyr}
                  onChange={(e) => setPriceMyr(e.target.value)}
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
                  placeholder="Setapak / Wangsa Maju / Gombak"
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
                    placeholder="Kuala Lumpur"
                    className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Kuala Lumpur / Selangor"
                    className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Poskod &amp; Alamat Ringkas</label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="53300"
                    className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                  <input
                    type="text"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="Jalan Genting Kelang"
                    className="col-span-2 w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 md:col-span-2">
                <div>
                  <label className="block font-semibold mb-1">Saiz (kps)</label>
                  <input
                    type="number"
                    value={sqft}
                    onChange={(e) => setSqft(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Bilik</label>
                  <input
                    type="number"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Bilik Air</label>
                  <input
                    type="number"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Parkir</label>
                  <input
                    type="number"
                    value={parking}
                    onChange={(e) => setParking(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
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
                  <option value="Freehold">Freehold (Pegangan Bebas)</option>
                  <option value="Leasehold">Leasehold (Pajakan)</option>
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

            {/* Cloudflare R2 Photo Upload */}
            <div className="p-4 rounded-lg bg-[var(--color-paper)] border border-[var(--color-rule)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[var(--color-ink)] inline-flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-teal-700" />
                  Muat Naik Gambar Hartanah (Auto-WebP → Cloudflare R2)
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addWatermark}
                    onChange={(e) => setAddWatermark(e.target.checked)}
                  />
                  Tera Air Halus &quot;NextProp4U.com&quot;
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="text-xs"
                />
                <input
                  type="text"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="Atau masukkan URL gambar (cth: https://img.nextprop4u.com/...)"
                  className="w-full px-3 py-2 rounded-md bg-[var(--color-paper-hi)] border border-[var(--color-rule)]"
                />
              </div>
              {uploadingPhoto && (
                <div className="text-xs text-teal-800 inline-flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Memampatkan ke WebP &amp; memuat naik ke Cloudflare R2...
                </div>
              )}
              {uploadedMedia.length > 0 && (
                <div className="text-[11px] text-emerald-700">
                  {uploadedMedia.length} gambar R2 sedia dilampirkan.
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold mb-1">Keterangan Penuh Hartanah</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Terangkan kelebihan unit, renovasi, jarak ke LRT/MRT, sekolah, hospital dan keadaan unit..."
                className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">
                Tarikan Utama (Satu baris setiap poin)
              </label>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={"5 minit ke LRT Wangsa Maju\nFully renovated kitchen cabinet\nLayak pengecualian 100% MOT"}
                className="w-full px-3 py-2.5 rounded-md bg-[var(--color-paper)] border border-[var(--color-rule)]"
              />
            </div>

            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bumiLot}
                  onChange={(e) => setBumiLot(e.target.checked)}
                />
                <span>Bumi Lot</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Tandakan Sebagai Pilihan Utama (Featured)</span>
              </label>
            </div>

            {/* Mandatory LPPEH Consent Gate */}
            <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-emerald-950 cursor-pointer">
              <input
                type="checkbox"
                checked={ownerConsent}
                onChange={(e) => setOwnerConsent(e.target.checked)}
                className="w-4 h-4 mt-0.5"
              />
              <span>
                <strong className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Pengesahan Pematuhan Akta 242 LPPEH:
                </strong>{" "}
                Saya mengesahkan bahawa iklan ini mempunyai kebenaran pemilik / persetujuan co-broke yang sah, maklumat harga adalah tepat, dan bukan iklan palsu.
              </span>
            </label>

            {formError && (
              <div className="p-3 rounded bg-rose-50 border border-rose-200 text-rose-800">
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center gap-2 cursor-pointer border-0"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Terbitkan Unit Secara Live
            </button>
          </form>
        )}

        {/* TAB 3: LEADS & PAID ADS ATTRIBUTION */}
        {tab === "leads" && (
          <div className="sheet p-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] space-y-4 overflow-x-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--color-rule)]/70">
              <div className="text-xs text-[var(--color-muted)]">
                Tukar peringkat kepada <strong>Viewing Booked</strong> atau <strong>Closed Won</strong> untuk mencetuskan Meta CAPI secara automatik &amp; eksport CSV ke Google Ads Offline Conversions.
              </div>
              <a
                href="/api/admin/leads/export-google-ads.csv"
                className="px-3.5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Eksport CSV Google Ads Offline
              </a>
            </div>
            {leads.length === 0 ? (
              <p className="text-sm text-[var(--color-muted)] text-center py-10 m-0">
                Belum ada rekod lead berdaftar dalam jadual `public.leads`. Setiap klik WhatsApp dan borang viewing pada halaman hartanah akan direkod automatik bersama kod `[Ref: NP-XXXX]`, UTM, GCLID dan FBCLID.
              </p>
            ) : (
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-rule)] text-[var(--color-muted)]">
                    <th className="py-2 pr-3">Kod Ref</th>
                    <th className="py-2 px-3">Saluran &amp; Sumber</th>
                    <th className="py-2 px-3">Prospek / Halaman</th>
                    <th className="py-2 px-3">Atribusi Iklan</th>
                    <th className="py-2 px-3">Peringkat (Offline Conv.)</th>
                    <th className="py-2 pl-3">Tarikh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)]/60">
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="py-2.5 pr-3 font-mono font-semibold text-teal-800">
                        {lead.ref_code}
                      </td>
                      <td className="py-2.5 px-3 uppercase text-[11px]">{lead.channel}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-[var(--color-ink)]">
                          {lead.name || "Klik WhatsApp"} {lead.phone ? `(${lead.phone})` : ""}
                        </div>
                        <div className="text-[11px] text-[var(--color-muted)]">{lead.source_page}</div>
                      </td>
                      <td className="py-2.5 px-3 text-[11px]">
                        {lead.utm_source || lead.gclid || lead.fbclid ? (
                          <span>
                            {lead.utm_source || (lead.gclid ? "google_ads" : "meta_ads")}
                            {lead.utm_campaign ? ` / ${lead.utm_campaign}` : ""}
                          </span>
                        ) : (
                          <span className="text-[var(--color-muted)]">Organik / Terus</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={lead.stage || "new"}
                          onChange={(e) => void updateLeadStage(lead.id, e.target.value)}
                          className="px-2 py-1 rounded border border-[var(--color-rule)] bg-[var(--color-paper)] text-xs"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="viewing_booked">Viewing Booked</option>
                          <option value="booking_paid">Booking Paid</option>
                          <option value="closed_won">Closed Won</option>
                          <option value="lost">Lost</option>
                        </select>
                      </td>
                      <td className="py-2.5 pl-3 text-[11px] text-[var(--color-muted)] whitespace-nowrap">
                        {new Date(lead.created_at).toLocaleString("ms-MY")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 3B: PLATFORM PAID ADS MANAGER */}
        {tab === "ads" && <AdminPlatformAdsTab />}

        {/* TAB 4: LIVE PAID AD FEEDS */}
        {tab === "feeds" && (
          <div className="space-y-4">
            {feedUrls.map((f) => (
              <div
                key={f.url}
                className="sheet p-5 bg-[var(--color-paper-hi)] border border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="font-semibold text-sm text-[var(--color-ink)]">{f.name}</div>
                  <div className="text-xs text-[var(--color-muted)]">{f.desc}</div>
                  <code className="text-[11px] text-teal-800 block pt-1 break-all">{f.url}</code>
                </div>
                <button
                  type="button"
                  onClick={() => copyFeedUrl(f.url)}
                  className="px-3.5 py-2 rounded-md border border-[var(--color-rule)] bg-[var(--color-paper)] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copiedFeed === f.url ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Disalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Salin URL Feed
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
