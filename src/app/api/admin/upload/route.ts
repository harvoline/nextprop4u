import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  createServiceSupabaseClient,
  getAuthenticatedAdmin,
} from "../../../../lib/supabase/server";
import { isR2Configured, uploadBufferToR2 } from "../../../../lib/r2";

const ALLOWED_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB server hard cap (client pre-compresses to WebP <300KB)
const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
};

function matchesImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === "image/webp") {
    if (buf.length < 16) return false;
    const chunk = buf.subarray(12, 16).toString("ascii");
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP" &&
      (chunk === "VP8 " || chunk === "VP8L" || chunk === "VP8X")
    );
  }
  if (mimeType === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === "image/png") {
    const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return pngSig.every((byte, idx) => buf[idx] === byte);
  }
  return false;
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      { error: "Storan media Cloudflare R2 belum dikonfigurasi pada pelayan." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BYTES + 128 * 1024) {
    return NextResponse.json(
      { error: "Saiz permintaan melebihi had maksimum 5MB." },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Fail gambar tidak ditemui." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const extension = Object.hasOwn(ALLOWED_TYPES, file.type)
      ? ALLOWED_TYPES[file.type]
      : undefined;
    if (!extension) {
      return NextResponse.json(
        { error: "Format tidak disokong. Sila muat naik WebP, JPG atau PNG sahaja." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Saiz gambar tidak sah atau melebihi had 5MB." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length <= 0 || buffer.length > MAX_BYTES) {
      return NextResponse.json(
        { error: "Saiz gambar tidak sah atau melebihi had 5MB." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!matchesImageMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "Kandungan fail tidak sepadan dengan format gambar yang sah." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Anti-Fraud / Anti-Spam: Check SHA-256 duplicates BEFORE writing to R2
    const sha256Hash = crypto.createHash("sha256").update(buffer).digest("hex");
    let duplicateWarning: { exists: boolean; existing_listing_id?: string; check_failed?: boolean } = {
      exists: false,
    };
    const supabase = createServiceSupabaseClient();
    if (supabase) {
      const { data: existingMedia, error: dupErr } = await supabase
        .from("listing_media")
        .select("listing_id")
        .eq("sha256_hash", sha256Hash)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (dupErr) {
        console.error("[api/admin/upload] Duplicate hash lookup failed:", dupErr.message);
        duplicateWarning = { exists: false, check_failed: true };
      } else if (existingMedia?.listing_id) {
        duplicateWarning = {
          exists: true,
          existing_listing_id: existingMedia.listing_id,
        };
      }
    }

    const uploaded = await uploadBufferToR2({
      buffer,
      contentType: file.type,
      keyPrefix: "listings",
      extension,
    });

    return NextResponse.json(
      {
        success: true,
        r2_key: uploaded.r2Key,
        public_url: uploaded.publicUrl,
        sha256_hash: uploaded.sha256Hash,
        duplicate_warning: duplicateWarning,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("[api/admin/upload] Upload failed:", err);
    return NextResponse.json(
      { error: "Muat naik gambar gagal. Sila cuba semula." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
