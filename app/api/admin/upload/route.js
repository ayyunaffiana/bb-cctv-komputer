import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/auth";
import { setImage, UPLOAD_DIR } from "@/lib/images";
import { DEFAULT_IMAGES } from "@/lib/imageSlots";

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

  const name = `${key.replace(/[^a-z0-9-]/gi, "-")}-${Date.now()}.${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  const images = await setImage(key, `/uploads/${name}`);
  revalidatePath("/");
  return NextResponse.json(images);
}
