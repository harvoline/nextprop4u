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

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        configured: false,
        error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi.",
        listings: [],
        leads: [],
      },
      { status: 200 }
    );
  }

  const [listingsRes, leadsRes] = await Promise.all([
    supabase
      .from("listings")
      .select("*, listing_media(*)")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (listingsRes.error) {
    return NextResponse.json(
      {
        configured: true,
        migrationRequired: true,
        error: listingsRes.error.message,
        listings: [],
        leads: [],
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    configured: true,
    migrationRequired: false,
    listings: listingsRes.data || [],
    leads: leadsRes.data || [],
  });
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const area = typeof body.area === "string" ? body.area.trim() : "Setapak";
    const priceMyr = Number(body.price_myr);

    if (!title || title.length < 6) {
      return NextResponse.json(
        { error: "Tajuk hartanah mestilah sekurang-kurangnya 6 aksara." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(priceMyr) || priceMyr <= 0) {
      return NextResponse.json(
        { error: "Sila masukkan harga hartanah yang sah (RM)." },
        { status: 400 }
      );
    }

    if (body.owner_consent_confirmed !== true) {
      return NextResponse.json(
        {
          error:
            "Pematuhan Akta 242 LPPEH: Sila sahkan bahawa anda mempunyai kebenaran pemilik / co-broke sebelum menerbitkan iklan.",
        },
        { status: 400 }
      );
    }

    const purpose = body.purpose === "rent" ? "rent" : "sale";
    const allowedStatus = ["draft", "published", "sold", "rented"];
    const status =
      typeof body.status === "string" && allowedStatus.includes(body.status)
        ? body.status
        : "published";

    const rawSlug =
      typeof body.slug === "string" && body.slug.trim()
        ? slugifyListing(body.slug)
        : `${slugifyListing(title, area)}-${Date.now().toString(36).slice(-4)}`;

    const highlights = Array.isArray(body.highlights)
      ? body.highlights.map((h) => String(h).trim()).filter(Boolean).slice(0, 8)
      : typeof body.highlights_text === "string"
      ? body.highlights_text
          .split("\n")
          .map((s) => s.trim())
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
        { status: 400 }
      );
    }
    const coverImageUrl = rawCoverUrl || DEFAULT_LISTING_IMAGE;

    const { data: created, error } = await supabase
      .from("listings")
      .insert({
        slug: rawSlug,
        purpose,
        status,
        title,
        description:
          typeof body.description === "string" ? body.description.trim() : "",
        property_type:
          typeof body.property_type === "string" ? body.property_type : "condo",
        price_myr: priceMyr,
        sqft: body.sqft ? Number(body.sqft) : null,
        land_sqft: body.land_sqft ? Number(body.land_sqft) : null,
        bedrooms: Number(body.bedrooms ?? 3),
        bathrooms: Number(body.bathrooms ?? 2),
        parking: Number(body.parking ?? 1),
        furnishing:
          typeof body.furnishing === "string"
            ? body.furnishing
            : "Partially Furnished",
        tenure: body.tenure === "Freehold" ? "Freehold" : "Leasehold",
        bumi_lot: Boolean(body.bumi_lot),
        state:
          typeof body.state === "string" && body.state.trim()
            ? body.state.trim()
            : "Kuala Lumpur",
        city:
          typeof body.city === "string" && body.city.trim()
            ? body.city.trim()
            : "Kuala Lumpur",
        area,
        postcode:
          typeof body.postcode === "string" && body.postcode.trim()
            ? body.postcode.trim()
            : null,
        address_line:
          typeof body.address_line === "string" && body.address_line.trim()
            ? body.address_line.trim()
            : null,
        highlights,
        cover_image_url: coverImageUrl,
        agent_name:
          typeof body.agent_name === "string" && body.agent_name.trim()
            ? body.agent_name.trim()
            : SITE_CONFIG.defaultAgentName,
        agent_ren_no:
          typeof body.agent_ren_no === "string" && body.agent_ren_no.trim()
            ? body.agent_ren_no.trim()
            : SITE_CONFIG.defaultRenNo || null,
        agent_designation:
          typeof body.agent_designation === "string" && body.agent_designation.trim()
            ? body.agent_designation.trim()
            : "Perunding Hartanah Berdaftar",
        agency_name:
          typeof body.agency_name === "string" && body.agency_name.trim()
            ? body.agency_name.trim()
            : SITE_CONFIG.agencyName,
        agency_reg_no:
          typeof body.agency_reg_no === "string" && body.agency_reg_no.trim()
            ? body.agency_reg_no.trim()
            : SITE_CONFIG.agencyRegNo || null,
        contact_whatsapp:
          typeof body.contact_whatsapp === "string" && body.contact_whatsapp.trim()
            ? body.contact_whatsapp.replace(/[^\d]/g, "")
            : SITE_CONFIG.whatsappNumber,
        owner_consent_confirmed: true,
        is_featured: Boolean(body.is_featured),
      })
      .select("*")
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message || "Gagal menyimpan hartanah ke Supabase." },
        { status: 500 }
      );
    }

    // Insert uploaded media rows if provided
    if (Array.isArray(body.media) && body.media.length > 0) {
      const mediaRows = body.media.map(
        (m: Record<string, unknown>, idx: number) => ({
          listing_id: created.id,
          r2_key: String(m.r2_key || `manual-${idx}`),
          public_url: String(m.public_url || coverImageUrl),
          alt_text: String(m.alt_text || title),
          sort_order: idx,
          is_cover: idx === 0,
          sha256_hash: typeof m.sha256_hash === "string" ? m.sha256_hash : null,
        })
      );
      await supabase.from("listing_media").insert(mediaRows);
    }

    revalidatePath("/");
    revalidatePath("/hartanah");
    revalidatePath("/sewa");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, listing: created }, { status: 201 });
  } catch (err) {
    console.error("[api/admin/listings] POST error:", err);
    return NextResponse.json(
      { error: "Permintaan tidak sah." },
      { status: 400 }
    );
  }
}
