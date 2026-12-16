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

function normalizeEntry(raw, defaultUrl) {
  if (typeof raw === "string") {
    return { url: raw, title: "", description: "" };
  }
  if (raw && typeof raw === "object") {
    return {
      url: typeof raw.url === "string" ? raw.url : defaultUrl,
      title: typeof raw.title === "string" ? raw.title : "",
      description: typeof raw.description === "string" ? raw.description : "",
    };
  }
  return { url: defaultUrl, title: "", description: "" };
}

function buildEntries(overrides = {}) {
  const result = {};
  for (const [key, defaultUrl] of Object.entries(DEFAULT_IMAGES)) {
    result[key] = normalizeEntry(overrides[key], defaultUrl);
  }
  return result;
}

export async function getImageEntries() {
  const overrides = hasCloudinary()
    ? await getCachedCloudinaryOverrides().catch(() => ({}))
    : await readLocalOverrides();
  return buildEntries(overrides);
}

export async function getImages() {
  const entries = await getImageEntries();
  return Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, v.url]));
}

export async function setImage(key, url, meta = {}) {
  if (!(key in DEFAULT_IMAGES)) throw new Error("Slot gambar tidak dikenal");

  const useCloud = hasCloudinary();
  if (!useCloud && process.env.VERCEL) {
    throw new Error(
      "Konfigurasi Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) belum diisi"
    );
  }

  const data = useCloud ? await readCloudinaryOverrides() : await readLocalOverrides();
  const prev = normalizeEntry(data[key], DEFAULT_IMAGES[key]);
  const oldUrl = typeof data[key] === "string" ? data[key] : data[key]?.url;

  if (url === null) {
    delete data[key];
  } else {
    const nextUrl = url === undefined ? prev.url : url;
    const nextTitle = meta.title !== undefined ? meta.title : prev.title;
    const nextDescription = meta.description !== undefined ? meta.description : prev.description;
    const nextEntry = { url: nextUrl, title: nextTitle, description: nextDescription };

    if (nextUrl === DEFAULT_IMAGES[key] && !nextTitle && !nextDescription) {
      delete data[key];
    } else {
      data[key] = nextEntry;
    }
  }

  if (useCloud) {
    await writeCloudinaryOverrides(data);
    revalidateTag("site-images");

    const currentUrl = typeof data[key] === "string" ? data[key] : data[key]?.url;
    if (oldUrl && oldUrl !== currentUrl) {
      await deleteCloudinaryImageByUrl(oldUrl).catch((err) => {
        console.error("Gagal menghapus gambar lama di Cloudinary:", err);
      });
    }
  } else {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(data, null, 2));
    const currentUrl = typeof data[key] === "string" ? data[key] : data[key]?.url;
    if (oldUrl && oldUrl.startsWith("/uploads/") && oldUrl !== currentUrl) {
      await fs.unlink(path.join(UPLOAD_DIR, path.basename(oldUrl))).catch(() => {});
    }
  }

  return buildEntries(data);
}
