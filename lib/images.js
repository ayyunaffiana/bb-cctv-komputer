import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { revalidateTag, unstable_cache } from "next/cache";
import { DEFAULT_IMAGES } from "./imageSlots";
import {
  deleteCloudinaryImageByUrl,
  hasCloudinary,
  readCloudinaryOverrides,
  writeCloudinaryOverrides,
} from "./cloudinary";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "images.json");
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

const getCachedCloudinaryOverrides = unstable_cache(
  () => readCloudinaryOverrides(),
  ["site-images-overrides"],
  { tags: ["site-images"], revalidate: 3600 }
);

async function readLocalOverrides() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

export async function getImages() {
  const overrides = hasCloudinary()
    ? await getCachedCloudinaryOverrides().catch(() => ({}))
    : await readLocalOverrides();
  return { ...DEFAULT_IMAGES, ...overrides };
}

export async function setImage(key, url) {
  if (!(key in DEFAULT_IMAGES)) throw new Error("Slot gambar tidak dikenal");

  if (hasCloudinary()) {
    const data = await readCloudinaryOverrides();
    const old = data[key];
    if (url === null) delete data[key];
    else data[key] = url;

    await writeCloudinaryOverrides(data);
    revalidateTag("site-images");

    if (old && old !== url) {
      await deleteCloudinaryImageByUrl(old).catch((err) => {
        console.error("Gagal menghapus gambar lama di Cloudinary:", err);
      });
    }
    return { ...DEFAULT_IMAGES, ...data };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Konfigurasi Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) belum diisi"
    );
  }

  const data = await readLocalOverrides();
  const old = data[key];
  if (url === null) delete data[key];
  else data[key] = url;

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
  if (old && old.startsWith("/uploads/") && old !== url) {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(old))).catch(() => {});
  }
  return { ...DEFAULT_IMAGES, ...data };
}
