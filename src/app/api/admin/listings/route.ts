import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createServiceSupabaseClient,
  getAuthenticatedAdmin,
} from "../../../../lib/supabase/server";
import { SITE_CONFIG } from "../../../../lib/config";
import {
  DEFAULT_LISTING_IMAGE,
  isAllowedListingImageUrl,
  slugifyListing,
} from "../../../../lib/listings/types";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

const ALLOWED_PROPERTY_TYPES = new Set([
  "condo",
  "apartment",
  "terrace",
  "semi_d",
  "bungalow",
  "townhouse",
  "commercial",
  "land",
]);

const ALLOWED_FURNISHING = new Set([
  "Unfurnished",
  "Partially Furnished",
  "Fully Furnished",
]);

function boundInt(val: unknown, fallback: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function optionalPositiveInt(val: unknown, max = 500_000): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(max, Math.round(n));
}

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        configured: false,
        error: "Perkhidmatan pangkalan data pelayan belum dikonfigurasi.",
        listings: [],
        leads: [],
        reports: [],
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const [listingsRes, leadsRes, reportsRes] = await Promise.all([
    supabase
      .from("listings")
      .select("*, listing_media(*)")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("leads")
      .select(
        "id, ref_code, listing_slug, source_page, channel, name, phone, message, budget_myr, utm_source, utm_campaign, gclid, fbclid, stage, deal_value_myr, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("moderation_logs")
      .select("id, listing_id, action, reason, created_at")
      .eq("action", "reported")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  if (listingsRes.error) {
    console.error("[api/admin/listings] Listings query error:", listingsRes.error.message);
    return NextResponse.json(
      {
        configured: true,
        migrationRequired: true,
        error: "Skema pangkalan data marketplace belum diaktifkan. Sila jalankan fail migrasi SQL.",
        listings: [],
        leads: [],
        reports: [],
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  if (leadsRes.error) {
    console.error("[api/admin/listings] Leads query error:", leadsRes.error.message);
  }
  if (reportsRes.error) {
    console.error("[api/admin/listings] Reports query error:", reportsRes.error.message);
  }

  const listings = listingsRes.data || [];
  // Only surface user reports for listings that are still active/under review (auto-clears once sold/rented/expired/rejected)
  const activeListingIds = new Set(
    listings
      .filter((l: { status?: string }) => l.status === "published" || l.status === "pending_review")
      .map((l: { id: string }) => l.id)
  );
  const activeReports = (reportsRes.data || []).filter((r: { listing_id: string }) =>
    activeListingIds.has(r.listing_id)
  );

  return NextResponse.json(
    {
      configured: true,
      migrationRequired: false,
      listings,
      leads: leadsRes.data || [],
      reports: activeReports,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Perkhidmatan pangkalan data pelayan belum dikonfigurasi." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : "";
    const area = typeof body.area === "string" && body.area.trim() ? body.area.trim().slice(0, 80) : "Setapak";
    const priceMyr = Number(body.price_myr);

    if (!title || title.length < 6) {
      return NextResponse.json(
        { error: "Tajuk hartanah mestilah sekurang-kurangnya 6 aksara." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!Number.isFinite(priceMyr) || priceMyr <= 0 || priceMyr > 1_000_000_000) {
      return NextResponse.json(
        { error: "Sila masukkan harga hartanah yang sah (RM)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (body.owner_consent_confirmed !== true) {
      return NextResponse.json(
        {
          error:
            "Pematuhan Akta 242 LPPEH: Sila sahkan bahawa anda mempunyai kebenaran pemilik / co-broke sebelum menerbitkan iklan.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const purpose = body.purpose === "rent" ? "rent" : "sale";
    const allowedStatus = ["draft", "published", "sold", "rented"];
    const status =
      typeof body.status === "string" && allowedStatus.includes(body.status)
        ? body.status
        : "published";

    const propertyType =
      typeof body.property_type === "string" && ALLOWED_PROPERTY_TYPES.has(body.property_type)
        ? body.property_type
        : "condo";

    const furnishing =
      typeof body.furnishing === "string" && ALLOWED_FURNISHING.has(body.furnishing)
        ? body.furnishing
        : "Partially Furnished";

    const rawSlug =
      typeof body.slug === "string" && body.slug.trim()
        ? slugifyListing(body.slug)
        : `${slugifyListing(title, area)}-${Date.now().toString(36).slice(-4)}`;

    const highlights = Array.isArray(body.highlights)
      ? body.highlights.map((h) => String(h).trim().slice(0, 160)).filter(Boolean).slice(0, 8)
      : typeof body.highlights_text === "string"
      ? body.highlights_text
          .split("\n")
          .map((s) => s.trim().slice(0, 160))
          .filter(Boolean)
          .slice(0, 8)
      : [];

    const rawCoverUrl =
      typeof body.cover_image_url === "string" ? body.cover_image_url.trim() : "";
    if (rawCoverUrl && !isAllowedListingImageUrl(rawCoverUrl)) {
      return NextResponse.json(
        {
          error:
            "URL gambar tidak dibenarkan. Sila muat naik ke Cloudflare R2 (img.nextprop4u.com) atau gunakan gambar tempatan /images/.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const coverImageUrl = rawCoverUrl || DEFAULT_LISTING_IMAGE;

    const cleanedWhatsapp =
      typeof body.contact_whatsapp === "string"
        ? body.contact_whatsapp.replace(/[^\d]/g, "")
        : "";
    const contactWhatsapp =
      cleanedWhatsapp.length >= 8 && cleanedWhatsapp.length <= 16
        ? cleanedWhatsapp
        : SITE_CONFIG.whatsappNumber;

    const { data: created, error } = await supabase
      .from("listings")
      .insert({
        slug: rawSlug,
        purpose,
        status,
        title,
        description:
          typeof body.description === "string" ? body.description.trim().slice(0, 4000) : "",
        property_type: propertyType,
        price_myr: Math.round(priceMyr),
        sqft: optionalPositiveInt(body.sqft),
        land_sqft: optionalPositiveInt(body.land_sqft),
        bedrooms: boundInt(body.bedrooms, 3, 0, 20),
        bathrooms: boundInt(body.bathrooms, 2, 0, 20),
        parking: boundInt(body.parking, 1, 0, 20),
        furnishing,
        tenure: body.tenure === "Freehold" ? "Freehold" : "Leasehold",
        bumi_lot: Boolean(body.bumi_lot),
        state:
          typeof body.state === "string" && body.state.trim()
            ? body.state.trim().slice(0, 60)
            : "Kuala Lumpur",
        city:
          typeof body.city === "string" && body.city.trim()
            ? body.city.trim().slice(0, 80)
            : "Kuala Lumpur",
        area,
        postcode:
          typeof body.postcode === "string" && body.postcode.trim()
            ? body.postcode.trim().slice(0, 12)
            : null,
        address_line:
          typeof body.address_line === "string" && body.address_line.trim()
            ? body.address_line.trim().slice(0, 240)
            : null,
        highlights,
        cover_image_url: coverImageUrl,
        agent_name:
          typeof body.agent_name === "string" && body.agent_name.trim()
            ? body.agent_name.trim().slice(0, 100)
            : SITE_CONFIG.defaultAgentName,
        agent_ren_no:
          typeof body.agent_ren_no === "string" && body.agent_ren_no.trim()
            ? body.agent_ren_no.trim().slice(0, 40)
            : SITE_CONFIG.defaultRenNo || null,
        agent_designation:
          typeof body.agent_designation === "string" && body.agent_designation.trim()
            ? body.agent_designation.trim().slice(0, 80)
            : "Perunding Hartanah Berdaftar",
        agency_name:
          typeof body.agency_name === "string" && body.agency_name.trim()
            ? body.agency_name.trim().slice(0, 120)
            : SITE_CONFIG.agencyName,
        agency_reg_no:
          typeof body.agency_reg_no === "string" && body.agency_reg_no.trim()
            ? body.agency_reg_no.trim().slice(0, 40)
            : SITE_CONFIG.agencyRegNo || null,
        contact_whatsapp: contactWhatsapp,
        owner_consent_confirmed: true,
        is_featured: Boolean(body.is_featured),
      })
      .select("*")
      .single();

    if (error || !created) {
      console.error("[api/admin/listings] Insert error:", error?.message);
      return NextResponse.json(
        { error: "Gagal menyimpan hartanah ke pangkalan data." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    // Insert validated uploaded media rows if provided (strict URL allowlist + cap at 20)
    if (Array.isArray(body.media) && body.media.length > 0) {
      const mediaRows = body.media
        .slice(0, 20)
        .filter((m): m is Record<string, unknown> => typeof m === "object" && m !== null)
        .map((m, idx) => {
          const url = typeof m.public_url === "string" ? m.public_url.trim() : "";
          if (!url || !isAllowedListingImageUrl(url)) return null;
          return {
            listing_id: created.id,
            r2_key: typeof m.r2_key === "string" ? m.r2_key.slice(0, 300) : `manual-${idx}`,
            public_url: url,
            alt_text: typeof m.alt_text === "string" ? m.alt_text.slice(0, 160) : title,
            sort_order: idx,
            is_cover: idx === 0,
            sha256_hash: typeof m.sha256_hash === "string" ? m.sha256_hash.slice(0, 128) : null,
          };
        })
        .filter((row): row is NonNullable<typeof row> => row !== null);

      if (mediaRows.length > 0) {
        const { error: mediaErr } = await supabase.from("listing_media").insert(mediaRows);
        if (mediaErr) {
          console.error("[api/admin/listings] listing_media insert error:", mediaErr.message);
        }
      }
    }

    if (status === "published") {
      const { error: modErr } = await supabase.from("moderation_logs").insert({
        listing_id: created.id,
        action: "approved",
        reason: `Published directly by admin (${admin.email})`,
      });
      if (modErr) {
        console.error("[api/admin/listings] moderation_logs insert error:", modErr.message);
      }
    }

    revalidatePath("/");
    revalidatePath("/hartanah");
    revalidatePath("/sewa");
    revalidatePath("/sitemap.xml");

    return NextResponse.json(
      { success: true, listing: created },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("[api/admin/listings] POST error:", err);
    return NextResponse.json(
      { error: "Permintaan tidak sah." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}
