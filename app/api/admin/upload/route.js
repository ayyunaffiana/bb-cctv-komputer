import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/auth";
import { setImage, UPLOAD_DIR } from "@/lib/images";
import { DEFAULT_IMAGES } from "@/lib/imageSlots";
import { hasCloudinary, uploadImageToCloudinary } from "@/lib/cloudinary";

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/svg+xml": "svg" };
const MAX = 5 * 1024 * 1024;

export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  const form = await req.formData();
  const key = String(form.get("key") || "");
  const file = form.get("file");
  if (!(key in DEFAULT_IMAGES)) return NextResponse.json({ error: "Slot gambar tidak dikenal" }, { status: 400 });
  if (!file || typeof file === "string") return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Format harus JPG, PNG, WEBP, GIF, atau SVG" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Ukuran maksimal 5MB" }, { status: 400 });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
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

    const images = await setImage(key, imageUrl);
    revalidatePath("/");
    return NextResponse.json(images);
  } catch (err) {
    console.error("Upload gambar gagal:", err);
    return NextResponse.json({ error: err?.message || "Gagal mengunggah gambar" }, { status: 500 });
  }
}
