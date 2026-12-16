import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/auth";
import { setImage, UPLOAD_DIR } from "@/lib/images";
import { DEFAULT_IMAGES } from "@/lib/imageSlots";
import { hasCloudinary, uploadImageToCloudinary } from "@/lib/cloudinary";
import {
  ALLOWED_IMAGE_TYPES,
  validateImageFileMeta,
  validateTitleAndDescription,
} from "@/lib/imageValidation";

function hasValidMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 4) return false;
  switch (mimeType) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/gif":
      return buffer.subarray(0, 3).toString("ascii") === "GIF";
    case "image/webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "image/svg+xml": {
      const head = buffer.subarray(0, 512).toString("utf8").trimStart().toLowerCase();
      return head.startsWith("<svg") || head.startsWith("<?xml");
    }
    default:
      return false;
  }
}

export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  const form = await req.formData();
  const key = String(form.get("key") || "");
  const file = form.get("file");
  if (!(key in DEFAULT_IMAGES)) return NextResponse.json({ error: "Slot gambar tidak dikenal" }, { status: 400 });

  const fileError = validateImageFileMeta(file);
  if (fileError) return NextResponse.json({ error: fileError }, { status: 400 });

  const hasTitleField = form.has("title");
  const hasDescField = form.has("description");
  const metaCheck = validateTitleAndDescription(
    hasTitleField ? String(form.get("title") || "") : "",
    hasDescField ? String(form.get("description") || "") : ""
  );
  if (metaCheck.error) return NextResponse.json({ error: metaCheck.error }, { status: 400 });

  const ext = ALLOWED_IMAGE_TYPES[file.type];

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!hasValidMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "Isi file tidak sesuai dengan format gambar yang dipilih." },
        { status: 400 }
      );
    }

    let imageUrl;
    if (hasCloudinary()) {
      imageUrl = await uploadImageToCloudinary(buffer, { key, ext, mimeType: file.type });
    } else {
      if (process.env.VERCEL) {
        return NextResponse.json(
          { error: "Konfigurasi Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) belum diisi" },
          { status: 500 }
        );
      }
      const name = `${key.replace(/[^a-z0-9-]/gi, "-")}-${Date.now()}.${ext}`;
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
      imageUrl = `/uploads/${name}`;
    }

    const meta = {};
    if (hasTitleField) meta.title = metaCheck.title;
    if (hasDescField) meta.description = metaCheck.description;

    const entries = await setImage(key, imageUrl, meta);
    revalidatePath("/");
    return NextResponse.json(entries);
  } catch (err) {
    console.error("Upload gambar gagal:", err);
    return NextResponse.json({ error: err?.message || "Gagal mengunggah gambar" }, { status: 500 });
  }
}
