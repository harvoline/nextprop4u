import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createServerSupabaseClient,
  createServiceSupabaseClient,
} from "../../../../../lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

const USER_ALLOWED_STATUSES = new Set(["draft", "pending_review", "sold", "rented"]);

const userPatchBuckets = new Map<string, number[]>();
function isUserRateLimited(userId: string): boolean {
  const now = Date.now();
  if (userPatchBuckets.size >= 500 && !userPatchBuckets.has(userId)) {
    const oldest = userPatchBuckets.keys().next().value;
    if (oldest) userPatchBuckets.delete(oldest);
  }
  const recent = (userPatchBuckets.get(userId) || []).filter((ts) => now - ts < 60_000);
  if (recent.length >= 20) {
    userPatchBuckets.set(userId, recent);
    return true;
  }
  recent.push(now);
  userPatchBuckets.set(userId, recent);
  return false;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const userClient = await createServerSupabaseClient();
  if (!userClient) {
    return NextResponse.json(
      { error: "Perkhidmatan akaun belum dikonfigurasi." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const { data: authData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  if (isUserRateLimited(authData.user.id)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan kemas kini. Sila cuba sebentar lagi." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "ID unit tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const serviceClient = createServiceSupabaseClient();
  if (!serviceClient) {
    return NextResponse.json(
      { error: "Perkhidmatan pelayan belum dikonfigurasi." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const rawBody = await request.json();
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return NextResponse.json({ error: "Permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
    }
    const body = rawBody as Record<string, unknown>;

    // Verify ownership strictly before any modification
    const { data: existing, error: fetchErr } = await serviceClient
      .from("listings")
      .select("id, slug, publisher_id, status")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: "Unit hartanah tidak ditemui." }, { status: 404, headers: NO_STORE_HEADERS });
    }
    if (existing.publisher_id !== authData.user.id) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403, headers: NO_STORE_HEADERS });
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    let contentEdited = false;

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || body.title.trim().length < 6) {
        return NextResponse.json(
          { error: "Tajuk unit mestilah sekurang-kurangnya 6 aksara." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      updates.title = body.title.trim().slice(0, 160);
      contentEdited = true;
    }

    if (body.price_myr !== undefined) {
      const price = Number(body.price_myr);
      if (!Number.isFinite(price) || price < 300 || price > 1_000_000_000) {
        return NextResponse.json({ error: "Harga tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.price_myr = Math.round(price);
      contentEdited = true;
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return NextResponse.json({ error: "Keterangan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
      }
      updates.description = body.description.trim().slice(0, 3000);
      contentEdited = true;
    }

    if (body.status !== undefined) {
      if (typeof body.status !== "string" || !USER_ALLOWED_STATUSES.has(body.status)) {
        return NextResponse.json(
          { error: "Anda hanya boleh menandakan unit sebagai Dijual, Disewakan, Draf atau Semakan Semula." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      // Prevent publishing unmoderated/rejected units via sold/rented status
      if ((body.status === "sold" || body.status === "rented") && existing.status !== "published") {
        return NextResponse.json(
          { error: "Hanya unit yang sedang diterbitkan (Published) boleh ditandakan sebagai Dijual atau Disewakan." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      updates.status = body.status;
    }

    if (body.renew_60_days === true) {
      if (existing.status === "rejected") {
        return NextResponse.json(
          { error: "Unit yang ditolak tidak boleh diperbaharui terus. Sila kemas kini butiran dan hantar untuk semakan semula." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      updates.expires_at = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
      if (existing.status === "expired") {
        updates.status = "pending_review";
      }
    }

    // Prevent live bait-and-switch: substantive edits to a published unit return to moderation queue
    let requiresReReview = false;
    if (contentEdited && existing.status === "published" && updates.status === undefined) {
      updates.status = "pending_review";
      requiresReReview = true;
    }

    if (Object.keys(updates).length <= 1) {
      return NextResponse.json({ error: "Tiada perubahan sah dihantar." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    // Optimistic concurrency guard on existing.status prevents overwriting concurrent admin moderation
    const { data: updated, error: updateErr } = await serviceClient
      .from("listings")
      .update(updates)
      .eq("id", id)
      .eq("publisher_id", authData.user.id)
      .eq("status", existing.status)
      .select("*")
      .maybeSingle();

    if (updateErr) {
      console.error("[api/user/listings/[id]] Update error:", updateErr.message);
      return NextResponse.json(
        { error: "Gagal mengemas kini unit." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }
    if (!updated) {
      return NextResponse.json(
        { error: "Status unit telah berubah. Sila segar semula halaman." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    if (existing.status === "published" || updated.status === "sold" || updated.status === "rented") {
      revalidatePath("/");
      revalidatePath("/hartanah");
      revalidatePath("/sewa");
      if (existing.slug) revalidatePath(`/hartanah/${existing.slug}`);
    }

    return NextResponse.json(
      { success: true, listing: updated, requiresReReview },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json({ error: "Permintaan tidak sah." }, { status: 400, headers: NO_STORE_HEADERS });
  }
}
