import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "../../../../lib/supabase/server";
import { isR2Configured, uploadBufferToR2 } from "../../../../lib/r2";

const ALLOWED_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB server hard cap (client pre-compresses to WebP <300KB)

function matchesImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  return false;
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      {
        error:
          "Cloudflare R2 belum dikonfigurasi. Sila tambah R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY dan R2_BUCKET_NAME dalam Vercel / .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Fail gambar tidak ditemui." }, { status: 400 });
    }

    const extension = ALLOWED_TYPES[file.type];
    if (!extension) {
      return NextResponse.json(
        { error: "Format tidak disokong. Sila muat naik WebP, JPG atau PNG sahaja." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Saiz gambar tidak sah atau melebihi had 5MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!matchesImageMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "Kandungan fail tidak sepadan dengan format gambar yang sah." },
        { status: 400 }
      );
    }

    const uploaded = await uploadBufferToR2({
      buffer,
      contentType: file.type,
      keyPrefix: "listings",
      extension,
    });

    return NextResponse.json({
      success: true,
      r2_key: uploaded.r2Key,
      public_url: uploaded.publicUrl,
      sha256_hash: uploaded.sha256Hash,
    });
  } catch (err) {
    console.error("[api/admin/upload] Upload failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Muat naik gambar gagal." },
      { status: 500 }
    );
  }
}
