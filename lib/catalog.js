import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DEFAULT_CCTV_CALC, PRODUCT_CATS, PRODUCTS, PROJECTS, TESTI, TIERS } from "./data";
import { hasCloudinary, readCloudinaryJson, writeCloudinaryJson } from "./cloudinary";
import { setImage } from "./images";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "catalog.json");
const CLOUDINARY_CATALOG_ID = "bb-cctv-komputer/catalog.json";

async function readLocalCatalog() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

const VALID_PRODUCT_CATS = PRODUCT_CATS.map(([k]) => k);

function buildCatalog(overrides = {}) {
  const prodOverrides = overrides?.products || {};
  const tierOverrides = overrides?.tiers || {};

  const products = Array.isArray(overrides?.productList)
    ? overrides.productList
        .filter((p) => p && typeof p.id === "string" && p.id)
        .map((p) => ({
          id: p.id,
          cat: VALID_PRODUCT_CATS.includes(p.cat) ? p.cat : "cctv",
          name: typeof p.name === "string" && p.name.trim() ? p.name.trim() : "Produk",
          desc: typeof p.desc === "string" ? p.desc.trim() : "",
          price: Number.isFinite(Number(p.price)) && Number(p.price) >= 0 ? Math.round(Number(p.price)) : 0,
          ...(typeof p.badge === "string" && p.badge.trim() ? { badge: p.badge.trim() } : {}),
        }))
    : PRODUCTS.map((p) => {
        const ov = prodOverrides[p.id];
        if (!ov || typeof ov !== "object") return p;
        return {
          ...p,
          name: typeof ov.name === "string" && ov.name.trim() ? ov.name.trim() : p.name,
          desc: typeof ov.desc === "string" && ov.desc.trim() ? ov.desc.trim() : p.desc,
          price: Number.isFinite(ov.price) && ov.price >= 0 ? Math.round(ov.price) : p.price,
        };
      });

  const tiers = {};
  for (const [cat, list] of Object.entries(TIERS)) {
    const catOv = tierOverrides[cat] || {};
    tiers[cat] = list.map((tier, idx) => {
      const ovParts = catOv[String(idx)];
      const parts = Array.isArray(ovParts) && ovParts.length === tier.parts.length
        ? ovParts.map((part, pIdx) => {
            const def = tier.parts[pIdx];
            if (!Array.isArray(part) || part.length < 3) return def;
            const title = typeof part[0] === "string" && part[0].trim() ? part[0].trim() : def[0];
            const desc = typeof part[1] === "string" && part[1].trim() ? part[1].trim() : def[1];
            const price = Number.isFinite(Number(part[2])) && Number(part[2]) >= 0 ? Math.round(Number(part[2])) : def[2];
            return [title, desc, price];
          })
        : tier.parts.map((part) => [...part]);
      return { max: Number.isFinite(tier.max) ? tier.max : null, parts };
    });
  }

  const testimonials = Array.isArray(overrides?.testimonials)
    ? overrides.testimonials.map((t, idx) => ({
        id: typeof t?.id === "string" && t.id ? t.id : `t-${idx}`,
        n: typeof t?.n === "string" ? t.n : "",
        r: typeof t?.r === "string" ? t.r : "",
        q: typeof t?.q === "string" ? t.q : "",
        c: typeof t?.c === "string" && /^#[0-9a-f]{3,8}$/i.test(t.c) ? t.c : "#0ea5e9",
      }))
    : TESTI.map((t, idx) => ({ id: `def-${idx}`, ...t }));

  const cctvOv = overrides?.cctvCalc || {};
  const camPrice = {};
  for (const type of ["analog", "ip", "wifi"]) {
    camPrice[type] = {};
    for (const res of [2, 4, 8]) {
      const val = Number(cctvOv?.camPrice?.[type]?.[res]);
      camPrice[type][res] = Number.isFinite(val) && val >= 0 ? Math.round(val) : DEFAULT_CCTV_CALC.camPrice[type][res];
    }
  }
  const recorder = {};
  for (const ch of [4, 8, 16, 32]) {
    const val = Number(cctvOv?.recorder?.[ch]);
    recorder[ch] = Number.isFinite(val) && val >= 0 ? Math.round(val) : DEFAULT_CCTV_CALC.recorder[ch];
  }
  const numOr = (v, def, round = true) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? (round ? Math.round(n) : n) : def;
  };
  const brands = DEFAULT_CCTV_CALC.brands.map((b) => {
    const ovB = Array.isArray(cctvOv?.brands) ? cctvOv.brands.find((x) => x?.key === b.key) : null;
    const f = Number(ovB?.factor);
    return {
      key: b.key,
      label: b.label,
      factor: Number.isFinite(f) && f > 0 && f <= 5 ? Number(f.toFixed(2)) : b.factor,
    };
  });

  const cctvCalc = {
    camPrice,
    recorder,
    ipRecorderMultiplier: numOr(cctvOv?.ipRecorderMultiplier, DEFAULT_CCTV_CALC.ipRecorderMultiplier, false),
    hddPerTB: numOr(cctvOv?.hddPerTB, DEFAULT_CCTV_CALC.hddPerTB),
    microSdPerCam: numOr(cctvOv?.microSdPerCam, DEFAULT_CCTV_CALC.microSdPerCam),
    cablePerCam: numOr(cctvOv?.cablePerCam, DEFAULT_CCTV_CALC.cablePerCam),
    cableWifiPerCam: numOr(cctvOv?.cableWifiPerCam, DEFAULT_CCTV_CALC.cableWifiPerCam),
    installPerCam: numOr(cctvOv?.installPerCam, DEFAULT_CCTV_CALC.installPerCam),
    setupFee: numOr(cctvOv?.setupFee, DEFAULT_CCTV_CALC.setupFee),
    monitorPrice: numOr(cctvOv?.monitorPrice, DEFAULT_CCTV_CALC.monitorPrice),
    upsPrice: numOr(cctvOv?.upsPrice, DEFAULT_CCTV_CALC.upsPrice),
    brands,
  };

  const projects = Array.isArray(overrides?.projectList)
    ? overrides.projectList
        .filter((p) => p && typeof p.id === "string" && p.id)
        .map((p) => ({
          id: p.id,
          title: typeof p.title === "string" && p.title.trim() ? p.title.trim() : "Proyek",
          place: typeof p.place === "string" ? p.place.trim() : "",
          tag: typeof p.tag === "string" && p.tag.trim() ? p.tag.trim() : "Proyek",
        }))
    : PROJECTS.map((p, idx) => ({ id: String(idx + 1), ...p }));

  return { products, projects, tiers, testimonials, cctvCalc };
}

export async function getCatalog() {
  const overrides = hasCloudinary()
    ? await readCloudinaryJson(CLOUDINARY_CATALOG_ID).catch(() => ({}))
    : await readLocalCatalog();
  return buildCatalog(overrides);
}

async function readOverridesDirect() {
  if (hasCloudinary()) return readCloudinaryJson(CLOUDINARY_CATALOG_ID);
  if (process.env.VERCEL) {
    throw new Error(
      "Konfigurasi Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) belum diisi"
    );
  }
  return readLocalCatalog();
}

async function writeOverridesDirect(data) {
  if (hasCloudinary()) {
    await writeCloudinaryJson(data, CLOUDINARY_CATALOG_ID);
  } else {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(data, null, 2));
  }
}

function validateProductInput(payload, fallbackCat = "cctv") {
  const name = typeof payload?.name === "string" ? payload.name.trim() : "";
  const desc = typeof payload?.desc === "string" ? payload.desc.trim() : "";
  const price = Number(payload?.price);
  const cat = VALID_PRODUCT_CATS.includes(payload?.cat) ? payload.cat : fallbackCat;
  const badge = typeof payload?.badge === "string" ? payload.badge.trim() : "";

  if (!name) throw new Error("Title produk wajib diisi");
  if (name.length > 100) throw new Error("Title produk maksimal 100 karakter");
  if (!desc) throw new Error("Deskripsi produk wajib diisi");
  if (desc.length > 300) throw new Error("Deskripsi produk maksimal 300 karakter");
  if (!Number.isFinite(price) || price < 0 || price > 1000000000) {
    throw new Error("Harga produk harus berupa angka 0 s/d 1.000.000.000");
  }
  if (badge.length > 24) throw new Error("Badge maksimal 24 karakter");

  return {
    cat,
    name,
    desc,
    price: Math.round(price),
    ...(badge ? { badge } : {}),
  };
}

export async function addProductCatalog(payload) {
  const clean = validateProductInput(payload);
  const data = await readOverridesDirect();
  const list = buildCatalog(data).products;
  list.unshift({ id: `prod-${Date.now()}`, ...clean });
  data.productList = list;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function updateProductCatalog(id, payload) {
  const data = await readOverridesDirect();
  const list = buildCatalog(data).products;
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("Produk tidak ditemukan");

  if (payload === null) {
    const def = PRODUCTS.find((p) => p.id === id);
    if (!def) throw new Error("Produk custom tidak memiliki data default");
    list[idx] = { ...def };
  } else {
    const clean = validateProductInput(payload, list[idx].cat);
    list[idx] = { id, ...clean };
  }

  data.productList = list;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function deleteProductCatalog(id) {
  const data = await readOverridesDirect();
  const list = buildCatalog(data).products;
  const next = list.filter((p) => p.id !== id);
  if (next.length === list.length) throw new Error("Produk tidak ditemukan");
  data.productList = next;
  if (data.products) delete data.products[id];
  await writeOverridesDirect(data);
  await setImage(`product.${id}`, null).catch(() => {});
  return buildCatalog(data);
}

export async function resetProductsCatalog() {
  const data = await readOverridesDirect();
  delete data.productList;
  delete data.products;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

function validateProjectInput(payload) {
  const title = typeof payload?.title === "string" ? payload.title.trim() : "";
  const place = typeof payload?.place === "string" ? payload.place.trim() : "";
  const tag = typeof payload?.tag === "string" ? payload.tag.trim() : "";

  if (!title) throw new Error("Judul proyek wajib diisi");
  if (title.length > 100) throw new Error("Judul proyek maksimal 100 karakter");
  if (!place) throw new Error("Lokasi / deskripsi proyek wajib diisi");
  if (place.length > 200) throw new Error("Lokasi / deskripsi proyek maksimal 200 karakter");
  if (tag.length > 30) throw new Error("Tag proyek maksimal 30 karakter");

  return {
    title,
    place,
    tag: tag || "Proyek",
  };
}

export async function addProjectCatalog(payload) {
  const clean = validateProjectInput(payload);
  const data = await readOverridesDirect();
  const list = buildCatalog(data).projects;
  list.unshift({ id: `proj-${Date.now()}`, ...clean });
  data.projectList = list;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function updateProjectCatalog(id, payload) {
  const data = await readOverridesDirect();
  const list = buildCatalog(data).projects;
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("Proyek tidak ditemukan");

  if (payload === null) {
    const defIdx = Number(id) - 1;
    const def = Number.isInteger(defIdx) && PROJECTS[defIdx] ? PROJECTS[defIdx] : null;
    if (!def) throw new Error("Proyek custom tidak memiliki data default");
    list[idx] = { id, ...def };
  } else {
    const clean = validateProjectInput(payload);
    list[idx] = { id, ...clean };
  }

  data.projectList = list;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function deleteProjectCatalog(id) {
  const data = await readOverridesDirect();
  const list = buildCatalog(data).projects;
  const next = list.filter((p) => p.id !== id);
  if (next.length === list.length) throw new Error("Proyek tidak ditemukan");
  data.projectList = next;
  await writeOverridesDirect(data);
  await setImage(`project.${id}`, null).catch(() => {});
  return buildCatalog(data);
}

export async function resetProjectsCatalog() {
  const data = await readOverridesDirect();
  delete data.projectList;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

function validateTestimonialInput(payload) {
  const n = typeof payload?.n === "string" ? payload.n.trim() : "";
  const r = typeof payload?.r === "string" ? payload.r.trim() : "";
  const q = typeof payload?.q === "string" ? payload.q.trim() : "";
  const c = typeof payload?.c === "string" && /^#[0-9a-f]{3,8}$/i.test(payload.c.trim())
    ? payload.c.trim()
    : "#0ea5e9";

  if (!n) throw new Error("Nama pelanggan wajib diisi");
  if (n.length > 60) throw new Error("Nama pelanggan maksimal 60 karakter");
  if (!r) throw new Error("Peran / keterangan wajib diisi");
  if (r.length > 60) throw new Error("Peran / keterangan maksimal 60 karakter");
  if (!q) throw new Error("Isi testimoni wajib diisi");
  if (q.length > 300) throw new Error("Isi testimoni maksimal 300 karakter");

  return { n, r, q, c };
}

function getCurrentTestimonials(data) {
  return Array.isArray(data.testimonials)
    ? data.testimonials.map((t, idx) => ({ id: t.id || `t-${idx}`, ...t }))
    : TESTI.map((t, idx) => ({ id: `def-${idx}`, ...t }));
}

export async function addTestimonialCatalog(payload) {
  const clean = validateTestimonialInput(payload);
  const data = await readOverridesDirect();
  const list = getCurrentTestimonials(data);
  list.unshift({ id: `t-${Date.now()}`, ...clean });
  data.testimonials = list;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function updateTestimonialCatalog(id, payload) {
  const clean = validateTestimonialInput(payload);
  const data = await readOverridesDirect();
  const list = getCurrentTestimonials(data);
  const idx = list.findIndex((t) => t.id === id);
  if (idx === -1) throw new Error("Testimoni tidak ditemukan");
  list[idx] = { id, ...clean };
  data.testimonials = list;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function deleteTestimonialCatalog(id) {
  const data = await readOverridesDirect();
  const list = getCurrentTestimonials(data);
  const next = list.filter((t) => t.id !== id);
  if (next.length === list.length) throw new Error("Testimoni tidak ditemukan");
  data.testimonials = next;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function resetTestimonialsCatalog() {
  const data = await readOverridesDirect();
  delete data.testimonials;
  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function updateCctvCalcCatalog(payload) {
  const data = await readOverridesDirect();
  if (payload === null) {
    delete data.cctvCalc;
  } else {
    const checkInt = (val, label) => {
      const n = Number(val);
      if (!Number.isFinite(n) || n < 0 || n > 1000000000) {
        throw new Error(`${label} harus berupa angka 0 s/d 1.000.000.000`);
      }
      return Math.round(n);
    };
    const checkFactor = (val, label) => {
      const n = Number(val);
      if (!Number.isFinite(n) || n <= 0 || n > 5) {
        throw new Error(`${label} harus berupa angka > 0 dan <= 5`);
      }
      return Number(n.toFixed(2));
    };

    const camPrice = {};
    for (const type of ["analog", "ip", "wifi"]) {
      camPrice[type] = {};
      for (const res of [2, 4, 8]) {
        camPrice[type][res] = checkInt(payload?.camPrice?.[type]?.[res], `Harga kamera ${type.toUpperCase()} ${res}MP`);
      }
    }
    const recorder = {};
    for (const ch of [4, 8, 16, 32]) {
      recorder[ch] = checkInt(payload?.recorder?.[ch], `Harga DVR/NVR ${ch}CH`);
    }
    const brands = DEFAULT_CCTV_CALC.brands.map((b) => {
      const item = Array.isArray(payload?.brands) ? payload.brands.find((x) => x?.key === b.key) : null;
      return {
        key: b.key,
        label: b.label,
        factor: checkFactor(item?.factor ?? b.factor, `Faktor merk ${b.label}`),
      };
    });

    data.cctvCalc = {
      camPrice,
      recorder,
      ipRecorderMultiplier: checkFactor(payload?.ipRecorderMultiplier, "Pengali NVR IP"),
      hddPerTB: checkInt(payload?.hddPerTB, "Harga HDD per TB"),
      microSdPerCam: checkInt(payload?.microSdPerCam, "Harga MicroSD per kamera"),
      cablePerCam: checkInt(payload?.cablePerCam, "Biaya kabel per kamera (Analog/IP)"),
      cableWifiPerCam: checkInt(payload?.cableWifiPerCam, "Biaya kabel/adaptor WiFi per kamera"),
      installPerCam: checkInt(payload?.installPerCam, "Jasa pasang per kamera"),
      setupFee: checkInt(payload?.setupFee, "Biaya setting dasar"),
      monitorPrice: checkInt(payload?.monitorPrice, "Harga Monitor 22\""),
      upsPrice: checkInt(payload?.upsPrice, "Harga UPS"),
      brands,
    };
  }

  await writeOverridesDirect(data);
  return buildCatalog(data);
}

export async function updateTierCatalog(category, tierIndex, parts) {
  const catList = TIERS[category];
  if (!catList) throw new Error("Kategori rakitan tidak dikenal");
  const idx = Number(tierIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= catList.length) {
    throw new Error("Tier rakitan tidak ditemukan");
  }

  const data = await readOverridesDirect();
  if (!data.tiers || typeof data.tiers !== "object") data.tiers = {};
  if (!data.tiers[category] || typeof data.tiers[category] !== "object") data.tiers[category] = {};

  if (parts === null) {
    delete data.tiers[category][String(idx)];
  } else {
    const defParts = catList[idx].parts;
    if (!Array.isArray(parts) || parts.length !== defParts.length) {
      throw new Error("Daftar komponen rakitan tidak lengkap");
    }

    const cleanParts = parts.map((item, i) => {
      const title = typeof item?.[0] === "string" ? item[0].trim() : "";
      const desc = typeof item?.[1] === "string" ? item[1].trim() : "";
      const price = Number(item?.[2]);
      if (!title) throw new Error(`Title komponen ke-${i + 1} wajib diisi`);
      if (title.length > 80) throw new Error(`Title komponen ke-${i + 1} maksimal 80 karakter`);
      if (!desc) throw new Error(`Deskripsi komponen ke-${i + 1} wajib diisi`);
      if (desc.length > 200) throw new Error(`Deskripsi komponen ke-${i + 1} maksimal 200 karakter`);
      if (!Number.isFinite(price) || price < 0 || price > 1000000000) {
        throw new Error(`Harga komponen ke-${i + 1} tidak valid`);
      }
      return [title, desc, Math.round(price)];
    });

    data.tiers[category][String(idx)] = cleanParts;
  }

  await writeOverridesDirect(data);
  return buildCatalog(data);
}
