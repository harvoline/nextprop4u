import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createServiceSupabaseClient,
  getAuthenticatedAdmin,
} from "../../../../../lib/supabase/server";
import { isAllowedListingImageUrl } from "../../../../../lib/listings/types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_STATUSES = new Set([
  "draft",
  "pending_review",
  "published",
  "sold",
  "rented",
  "expired",
  "rejected",
]);

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "ID hartanah tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
  }

  try {
    const rawBody = await request.json();
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return NextResponse.json({ error: "Format permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
    }
    const body = rawBody as Record<string, unknown>;
    const nowIso = new Date().toISOString();

    const updates: Record<string, unknown> = {
      updated_at: nowIso,
    };

    if (body.renew_60_days === true) {
      updates.expires_at = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
      if (body.status === undefined) {
        updates.status = "published";
      }
    }

    if (body.status !== undefined) {
      if (typeof body.status !== "string" || !ALLOWED_STATUSES.has(body.status)) {
        return NextResponse.json({ error: "Status hartanah tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.status = body.status;
    }

    if (body.is_featured !== undefined) {
      if (typeof body.is_featured !== "boolean") {
        return NextResponse.json({ error: "Nilai is_featured tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.is_featured = body.is_featured;
      if (!body.is_featured) {
        updates.featured_until = null;
      }
    }

    if (body.price_myr !== undefined) {
      const price = Number(body.price_myr);
      if (!Number.isFinite(price) || price <= 0 || price > 1_000_000_000) {
        return NextResponse.json({ error: "Harga hartanah tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.price_myr = Math.round(price);
    }

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || body.title.trim().length < 6) {
        return NextResponse.json({ error: "Tajuk hartanah mestilah sekurang-kurangnya 6 aksara." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.title = body.title.trim().slice(0, 160);
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return NextResponse.json({ error: "Keterangan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.description = body.description.trim().slice(0, 4000);
    }

    if (body.area !== undefined) {
      if (typeof body.area !== "string" || !body.area.trim()) {
        return NextResponse.json({ error: "Kawasan hartanah tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.area = body.area.trim().slice(0, 80);
    }

    if (body.cover_image_url !== undefined) {
      if (typeof body.cover_image_url !== "string" || !isAllowedListingImageUrl(body.cover_image_url)) {
        return NextResponse.json(
          { error: "URL gambar tidak dibenarkan (gunakan Cloudflare R2 atau /images/)." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      updates.cover_image_url = body.cover_image_url.trim();
    }

    if (body.expires_at !== undefined && body.renew_60_days !== true) {
      if (typeof body.expires_at !== "string" || !Number.isFinite(Date.parse(body.expires_at))) {
        return NextResponse.json({ error: "Tarikh luput tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.expires_at = new Date(body.expires_at).toISOString();
    }

    if (Object.keys(updates).length <= 1) {
      return NextResponse.json({ error: "Tiada medan sah untuk dikemas kini." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const { data, error } = await supabase
      .from("listings")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("[api/admin/listings/[id]] PATCH error:", error.message);
      return NextResponse.json(
        { error: "Gagal mengemas kini rekod hartanah." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Unit hartanah tidak ditemui." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const modAction =
      updates.status === "published"
        ? "approved"
        : updates.status === "rejected"
        ? "rejected"
        : updates.status === "expired"
        ? "expired"
        : body.is_featured === true
        ? "featured"
        : body.is_featured === false
        ? "unfeatured"
        : null;

    if (modAction) {
      const baseReason =
        typeof body.moderation_reason === "string" && body.moderation_reason.trim()
          ? body.moderation_reason.trim().slice(0, 220)
          : body.renew_60_days === true
          ? "Renewed +60 days"
          : "Updated listing status";
      const { error: modErr } = await supabase.from("moderation_logs").insert({
        listing_id: id,
        admin_id: admin.id,
        action: modAction,
        reason: `${baseReason} (by ${admin.email})`.slice(0, 300),
      });
      if (modErr) {
        console.error("[api/admin/listings/[id]] moderation_logs insert error:", modErr.message);
      }
    }

    revalidatePath("/");
    revalidatePath("/hartanah");
    revalidatePath("/sewa");
    if (data?.slug) {
      revalidatePath(`/hartanah/${data.slug}`);
    }
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, listing: data }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[api/admin/listings/[id]] PATCH exception:", err);
    return NextResponse.json({ error: "Permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "ID hartanah tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const { data: deleted, error } = await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .select("slug")
    .maybeSingle();

  if (error) {
    console.error("[api/admin/listings/[id]] DELETE error:", error.message);
    return NextResponse.json(
      { error: "Gagal memadam rekod hartanah." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  if (!deleted) {
    return NextResponse.json(
      { error: "Unit hartanah tidak ditemui." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  revalidatePath("/");
  revalidatePath("/hartanah");
  revalidatePath("/sewa");
  if (deleted.slug) {
    revalidatePath(`/hartanah/${deleted.slug}`);
  }
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
}
