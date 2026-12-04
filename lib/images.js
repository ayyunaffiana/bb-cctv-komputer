import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DEFAULT_IMAGES } from "./imageSlots";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "images.json");
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

async function readOverrides() {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return {}; }
}

export async function getImages() {
  return { ...DEFAULT_IMAGES, ...(await readOverrides()) };
}

export async function setImage(key, url) {
  if (!(key in DEFAULT_IMAGES)) throw new Error("Slot gambar tidak dikenal");
  const data = await readOverrides();
  const old = data[key];
  if (url === null) delete data[key]; else data[key] = url;
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
  if (old && old.startsWith("/uploads/") && old !== url) {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(old))).catch(() => {});
  }
  return getImages();
}
