import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createServiceSupabaseClient,
  getAuthenticatedAdmin,
} from "../../../../../lib/supabase/server";
import { isAllowedListingImageUrl } from "../../../../../lib/listings/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  const allowedFields = [
    "status",
    "is_featured",
    "price_myr",
    "title",
    "description",
    "area",
    "cover_image_url",
    "expires_at",
  ];

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      if (field === "cover_image_url" && !isAllowedListingImageUrl(body[field])) {
        return NextResponse.json(
          { error: "URL gambar tidak dibenarkan (gunakan Cloudflare R2 atau /images/)." },
          { status: 400 }
        );
      }
      updates[field] = body[field];
    }
  }

  const { data, error } = await supabase
    .from("listings")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Write LPPEH moderation audit trail when status or featured state changes
  const modAction =
    body.status === "published"
      ? "approved"
      : body.status === "rejected"
      ? "rejected"
      : body.status === "expired"
      ? "expired"
      : body.is_featured === true
      ? "featured"
      : body.is_featured === false
      ? "unfeatured"
      : null;

  if (modAction) {
    await supabase.from("moderation_logs").insert({
      listing_id: id,
      action: modAction,
      reason:
        typeof body.moderation_reason === "string"
          ? body.moderation_reason.slice(0, 300)
          : `Updated by ${admin.email}`,
    });
  }

  revalidatePath("/");
  revalidatePath("/hartanah");
  revalidatePath("/sewa");
  if (data?.slug) {
    revalidatePath(`/hartanah/${data.slug}`);
  }
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ success: true, listing: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const { error } = await supabase.from("listings").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  revalidatePath("/hartanah");
  revalidatePath("/sewa");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ success: true });
}
