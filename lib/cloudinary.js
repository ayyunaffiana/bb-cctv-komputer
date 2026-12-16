import "server-only";
import crypto from "crypto";

const PREFIX = "bb-cctv-komputer";
const OVERRIDES_PUBLIC_ID = `${PREFIX}/images.json`;

function cleanEnv(val) {
  return val?.trim().replace(/^['"]|['"]$/g, "") || "";
}

function getConfig() {
  const cloudName = cleanEnv(process.env.CLOUDINARY_CLOUD_NAME);
  const apiKey = cleanEnv(process.env.CLOUDINARY_API_KEY);
  const apiSecret = cleanEnv(process.env.CLOUDINARY_API_SECRET);
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export const hasCloudinary = () => Boolean(getConfig());

function signParams(params, apiSecret) {
  const toSign = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(`${toSign}${apiSecret}`).digest("hex");
}

async function postCloudinary(cloudName, resourceType, action, form) {
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/${action}`, {
    method: "POST",
    body: form,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `Cloudinary ${action} failed (${res.status})`);
  }
  return data;
}

export async function uploadImageToCloudinary(buffer, { key, ext, mimeType }) {
  const cfg = getConfig();
  if (!cfg) throw new Error("Konfigurasi Cloudinary belum lengkap");

  const timestamp = Math.floor(Date.now() / 1000);
  const safeKey = key.replace(/[^a-z0-9-]/gi, "-");
  const publicId = `${PREFIX}/${safeKey}-${Date.now()}`;
  const params = { public_id: publicId, timestamp: String(timestamp) };

  const form = new FormData();
  form.append("file", new Blob([buffer], { type: mimeType }), `${safeKey}.${ext}`);
  form.append("api_key", cfg.apiKey);
  form.append("timestamp", params.timestamp);
  form.append("public_id", publicId);
  form.append("signature", signParams(params, cfg.apiSecret));

  const data = await postCloudinary(cfg.cloudName, "image", "upload", form);
  return data.secure_url;
}

export function extractCloudinaryPublicId(url) {
  const cfg = getConfig();
  if (!cfg || !url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;
    const marker = `/${cfg.cloudName}/image/upload/`;
    if (!parsed.pathname.startsWith(marker)) return null;
    let rest = parsed.pathname.slice(marker.length);
    rest = rest.replace(/^v\d+\//, "");
    return rest.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

export async function deleteCloudinaryImageByUrl(url) {
  const cfg = getConfig();
  const publicId = extractCloudinaryPublicId(url);
  if (!cfg || !publicId) return;

  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = { invalidate: "true", public_id: publicId, timestamp };

  const form = new FormData();
  form.append("public_id", publicId);
  form.append("invalidate", "true");
  form.append("timestamp", timestamp);
  form.append("api_key", cfg.apiKey);
  form.append("signature", signParams(params, cfg.apiSecret));

  await postCloudinary(cfg.cloudName, "image", "destroy", form);
}

const latestJsonCache = globalThis.__bbCloudinaryJsonCache || (globalThis.__bbCloudinaryJsonCache = new Map());

export async function readCloudinaryJson(publicId = OVERRIDES_PUBLIC_ID) {
  const cfg = getConfig();
  if (!cfg) return {};

  const mem = latestJsonCache.get(publicId);
  if (mem && Date.now() - mem.at < 60000) {
    return JSON.parse(JSON.stringify(mem.data));
  }

  const auth = Buffer.from(`${cfg.apiKey}:${cfg.apiSecret}`).toString("base64");
  const metaRes = await fetch(
    `https://api.cloudinary.com/v1_1/${cfg.cloudName}/resources/raw/upload/${publicId}`,
    { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" }
  ).catch(() => null);

  if (metaRes?.status === 404) return {};
  if (metaRes?.ok) {
    const meta = await metaRes.json().catch(() => null);
    if (meta?.secure_url) {
      const jsonRes = await fetch(meta.secure_url, { cache: "no-store" });
      if (jsonRes.ok) return jsonRes.json().catch(() => ({}));
    }
  }

  const cdnUrl = `https://res.cloudinary.com/${cfg.cloudName}/raw/upload/${publicId}?_=${Date.now()}`;
  const res = await fetch(cdnUrl, { cache: "no-store" });
  if (res.status === 404) return {};
  if (!res.ok) {
    throw new Error(`Gagal membaca data dari Cloudinary (${res.status})`);
  }
  return res.json().catch(() => ({}));
}

export async function writeCloudinaryJson(data, publicId = OVERRIDES_PUBLIC_ID) {
  const cfg = getConfig();
  if (!cfg) throw new Error("Konfigurasi Cloudinary belum lengkap");

  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = {
    invalidate: "true",
    overwrite: "true",
    public_id: publicId,
    timestamp,
  };

  const form = new FormData();
  form.append("file", new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), "data.json");
  form.append("api_key", cfg.apiKey);
  form.append("timestamp", timestamp);
  form.append("public_id", publicId);
  form.append("overwrite", "true");
  form.append("invalidate", "true");
  form.append("signature", signParams(params, cfg.apiSecret));

  const res = await postCloudinary(cfg.cloudName, "raw", "upload", form);
  latestJsonCache.set(publicId, { data: JSON.parse(JSON.stringify(data)), secureUrl: res.secure_url, at: Date.now() });
}

export const readCloudinaryOverrides = () => readCloudinaryJson(OVERRIDES_PUBLIC_ID);
export const writeCloudinaryOverrides = (data) => writeCloudinaryJson(data, OVERRIDES_PUBLIC_ID);
