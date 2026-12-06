import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  createServiceSupabaseClient,
} from "../../../../lib/supabase/server";
import { SITE_CONFIG, buildDirectWhatsAppUrl } from "../../../../lib/config";
import {
  DEFAULT_LISTING_IMAGE,
  generateLeadRefCode,
  slugifyListing,
} from "../../../../lib/listings/types";
import { verifyTurnstileToken } from "../../../../lib/turnstile";

const ipSubmissionBuckets = new Map<string, number[]>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 5;
const MAX_TRACKED_IPS = 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipSubmissionBuckets.size >= MAX_TRACKED_IPS && !ipSubmissionBuckets.has(ip)) {
    const oldestKey = ipSubmissionBuckets.keys().next().value;
    if (oldestKey) ipSubmissionBuckets.delete(oldestKey);
  }
  const recent = (ipSubmissionBuckets.get(ip) || []).filter(
    (ts) => now - ts < WINDOW_MS
  );
  if (recent.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    ipSubmissionBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipSubmissionBuckets.set(ip, recent);
  return false;
}

function cleanStr(val: unknown, maxLen = 200): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

const VALID_PROPERTY_TYPES = [
  "condo",
  "apartment",
  "terrace",
  "semi_d",
  "bungalow",
  "townhouse",
  "commercial",
  "land",
];

const VALID_FURNISHINGS = [
  "Unfurnished",
  "Partially Furnished",
  "Fully Furnished",
];

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak penghantaran. Sila cuba semula selepas 15 minit." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    const turnstile = await verifyTurnstileToken(
      typeof body.turnstile_token === "string" ? body.turnstile_token : undefined,
      ip
    );
    if (!turnstile.passed) {
      return NextResponse.json(
        { error: turnstile.error || "Pengesahan keselamatan gagal." },
        { status: 403 }
      );
    }

    const submitterType = body.submitter_type === "agent" ? "agent" : "owner";
    const contactName = cleanStr(body.contact_name, 120);
    const contactPhone = cleanStr(body.contact_whatsapp, 24).replace(/[^\d]/g, "");
    const renNo = cleanStr(body.agent_ren_no, 32);
    const agencyName = cleanStr(body.agency_name, 120);
    const agencyRegNo = cleanStr(body.agency_reg_no, 40);

    const title = cleanStr(body.title, 160);
    const area = cleanStr(body.area, 80);
    const city = cleanStr(body.city, 80) || "Kuala Lumpur";
    const state = cleanStr(body.state, 80) || "Kuala Lumpur";
    const postcode = cleanStr(body.postcode, 12);
    const addressLine = cleanStr(body.address_line, 160);
    const description = cleanStr(body.description, 2500);
    const priceMyr = Number(body.price_myr);

    if (!contactName || contactPhone.length < 9) {
      return NextResponse.json(
        { error: "Sila masukkan nama penuh dan nombor WhatsApp yang sah." },
        { status: 400 }
      );
    }

    if (submitterType === "agent") {
      if (!renNo || !/^(REN|REA|PEA)\s*[A-Z0-9-]{3,12}$/i.test(renNo)) {
        return NextResponse.json(
          {
            error:
              "Pematuhan Akta 242 LPPEH: Perunding hartanah wajib memasukkan Nombor REN/PEA/REA yang sah (cth: REN 12345).",
          },
          { status: 400 }
        );
      }
      if (!agencyName) {
        return NextResponse.json(
          {
            error:
              "Pematuhan Akta 242 LPPEH: Sila nyatakan nama firma agensi hartanah berdaftar anda.",
          },
          { status: 400 }
        );
      }
    }

    if (title.length < 8 || !area) {
      return NextResponse.json(
        { error: "Sila masukkan tajuk hartanah (min. 8 aksara) dan kawasan." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(priceMyr) || priceMyr < 300 || priceMyr > 100000000) {
      return NextResponse.json(
        { error: "Sila masukkan harga hartanah yang sah dalam RM." },
        { status: 400 }
      );
    }

    if (body.owner_consent_confirmed !== true) {
      return NextResponse.json(
        {
          error:
            "Sila sahkan pemilikan / kebenaran bertulis pemilik di bawah garis panduan LPPEH.",
        },
        { status: 400 }
      );
    }

    if (body.pdpa_consent !== true) {
      return NextResponse.json(
        { error: "Sila tanda persetujuan Notis Privasi PDPA 2024." },
        { status: 400 }
      );
    }

    const purpose = body.purpose === "rent" ? "rent" : "sale";
    const propertyType =
      typeof body.property_type === "string" &&
      VALID_PROPERTY_TYPES.includes(body.property_type)
        ? body.property_type
        : "condo";
    const furnishing =
      typeof body.furnishing === "string" &&
      VALID_FURNISHINGS.includes(body.furnishing)
        ? body.furnishing
        : "Partially Furnished";
    const tenure = body.tenure === "Freehold" ? "Freehold" : "Leasehold";

    const sqftVal = body.sqft ? Math.max(100, Math.min(200000, Math.round(Number(body.sqft)))) : null;
    const bedrooms = Math.max(0, Math.min(20, Math.round(Number(body.bedrooms ?? 3))));
    const bathrooms = Math.max(0, Math.min(20, Math.round(Number(body.bathrooms ?? 2))));
    const parking = Math.max(0, Math.min(20, Math.round(Number(body.parking ?? 1))));

    const highlights =
      typeof body.highlights_text === "string"
        ? body.highlights_text
            .split("\n")
            .map((s) => s.trim().slice(0, 140))
            .filter(Boolean)
            .slice(0, 8)
        : [];

    const refCode = generateLeadRefCode();
    const slug = `${slugifyListing(title, area)}-${Date.now().toString(36).slice(-5)}`;

    const supabase = createServiceSupabaseClient();
    let listingId: string | null = null;
    let publisherId: string | null = null;

    // Attach authenticated publisher_id if the submitter is signed in (enables self-serve RM 29 Spotlight checkout)
    const userClient = await createServerSupabaseClient();
    if (userClient && supabase) {
      const { data: authData } = await userClient.auth.getUser();
      if (authData.user?.id) {
        publisherId = authData.user.id;
        await supabase.from("profiles").upsert(
          {
            id: authData.user.id,
            full_name: contactName,
            email: authData.user.email || null,
            whatsapp_e164: contactPhone,
          },
          { onConflict: "id", ignoreDuplicates: true }
        );
      }
    }

    if (supabase) {
      // Strictly force pending_review and is_featured=false server-side (admin moderation required)
      const { data: inserted, error: insertError } = await supabase
        .from("listings")
        .insert({
          slug,
          publisher_id: publisherId,
          purpose,
          status: "pending_review",
          title,
          description: description || `${title} di ${area}, ${state}.`,
          property_type: propertyType,
          price_myr: priceMyr,
          sqft: Number.isFinite(sqftVal) ? sqftVal : null,
          bedrooms,
          bathrooms,
          parking,
          furnishing,
          tenure,
          bumi_lot: Boolean(body.bumi_lot),
          state,
          city,
          area,
          postcode: postcode || null,
          address_line: addressLine || null,
          highlights,
          cover_image_url: DEFAULT_LISTING_IMAGE,
          agent_name: contactName,
          agent_ren_no: submitterType === "agent" ? renNo.toUpperCase() : null,
          agent_designation:
            submitterType === "agent"
              ? "Perunding Hartanah Berdaftar"
              : "Pemilik Hartanah (Direct Owner)",
          agency_name:
            submitterType === "agent" ? agencyName : "Pemilik Langsung (Disahkan)",
          agency_reg_no: submitterType === "agent" ? agencyRegNo || null : null,
          contact_whatsapp: contactPhone,
          owner_consent_confirmed: true,
          is_featured: false,
        })
        .select("id")
        .single();

      if (insertError) {
        console.error("[api/listings/submit] DB insert error:", insertError);
        return NextResponse.json(
          { error: "Gagal menyimpan permohonan iklan. Sila cuba semula atau hubungi WhatsApp." },
          { status: 500 }
        );
      }

      listingId = inserted?.id || null;

      // Record submission notification in leads table for fast admin follow-up
      await supabase.from("leads").insert({
        ref_code: refCode,
        listing_id: listingId,
        listing_slug: slug,
        source_page: "/publish",
        channel: "form",
        name: contactName,
        phone: contactPhone,
        budget_myr: priceMyr,
        message: `[PERMOHONAN TERBIT IKLAN - ${submitterType.toUpperCase()}] ${title} (${area})`,
        stage: "new",
        pdpa_consent_at: new Date().toISOString(),
      });
    }

    const whatsappConfirmUrl = buildDirectWhatsAppUrl(
      `Hai Admin NextProp4U, saya baru menghantar permohonan penyenaraian hartanah:\n- Kod Rujukan: ${refCode}\n- Jenis: ${
        submitterType === "agent" ? `REN (${renNo} · ${agencyName})` : "Pemilik Rumah"
      }\n- Unit: ${title} (${area})\n- Harga: RM ${Math.round(priceMyr).toLocaleString(
        "en-MY"
      )}\n\nSaya lampirkan foto asal hartanah untuk semakan & kelulusan siaran.`
    );

    return NextResponse.json(
      {
        success: true,
        ref_code: refCode,
        listing_id: listingId,
        whatsapp_confirm_url: whatsappConfirmUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/listings/submit] Unexpected error:", err);
    return NextResponse.json(
      { error: "Permintaan tidak sah. Sila semak semua medan wajib." },
      { status: 400 }
    );
  }
}
