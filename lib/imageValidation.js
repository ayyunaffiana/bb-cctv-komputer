export const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export const ALLOWED_ACCEPT = Object.keys(ALLOWED_IMAGE_TYPES).join(",");
export const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4 MB (aman untuk batas body Vercel 4.5 MB)
export const MIN_DIMENSION = 50;
export const MAX_DIMENSION = 6000;
export const MAX_TITLE_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 300;

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFileMeta(file) {
  if (!file || typeof file === "string") {
    return "File gambar tidak ditemukan.";
  }
  if (!ALLOWED_IMAGE_TYPES[file.type]) {
    return "Format tidak didukung. Gunakan JPG, PNG, WEBP, GIF, atau SVG.";
  }
  if (file.size <= 0) {
    return "File gambar kosong atau rusak.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return `Ukuran gambar terlalu besar (${formatBytes(file.size)}). Maksimal ${formatBytes(MAX_FILE_SIZE)}.`;
  }
  return null;
}

export function validateTitleAndDescription(title, description) {
  const cleanTitle = typeof title === "string" ? title.trim() : "";
  const cleanDescription = typeof description === "string" ? description.trim() : "";

  if (cleanTitle.length > MAX_TITLE_LENGTH) {
    return { error: `Title maksimal ${MAX_TITLE_LENGTH} karakter.` };
  }
  if (cleanDescription.length > MAX_DESCRIPTION_LENGTH) {
    return { error: `Description maksimal ${MAX_DESCRIPTION_LENGTH} karakter.` };
  }
  return { title: cleanTitle, description: cleanDescription, error: null };
}
