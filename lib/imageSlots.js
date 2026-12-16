import { FEEDS, PROJECTS, SPACES } from "./data";

const u = (id, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;

// Semua gambar yang bisa diganti dari halaman /admin.
// url kosong ("") = pakai ilustrasi bawaan (logo & produk CCTV).
export const IMAGE_SLOTS = [
  { key: "logo", group: "Umum", label: "Logo usaha (kosong = logo BB bawaan)", url: "" },
  { key: "hero.bg", group: "Hero", label: "Background hero", url: u("1600585154340-be6161a56a0c", 1600) },
  { key: "feed.1", group: "Hero", label: "Live view 1 — Gerbang Depan", url: u("1600585154340-be6161a56a0c", 900), title: FEEDS[0] },
  { key: "feed.2", group: "Hero", label: "Live view 2 — Ruang Tamu", url: u("1613545325278-f24b0cae1224", 900), title: FEEDS[1] },
  { key: "feed.3", group: "Hero", label: "Live view 3 — Kantor", url: u("1497366216548-37526070297c", 900), title: FEEDS[2] },
  { key: "feed.4", group: "Hero", label: "Live view 4 — Gudang", url: u("1586528116311-ad8dd3c8310d", 900), title: FEEDS[3] },

  { key: "product.paket-hilook-14", group: "Produk", label: "Paket 14 Kamera HiLook 2MP ColorVu", url: "/catalog/paket-14-hilook.jpg" },
  { key: "product.dome", group: "Produk", label: "Kamera Dome", url: "" },
  { key: "product.bullet", group: "Produk", label: "Kamera Bullet", url: "" },
  { key: "product.dvr", group: "Produk", label: "DVR & NVR", url: "" },
  { key: "product.ptz", group: "Produk", label: "Kamera PTZ", url: "" },
  { key: "product.door", group: "Produk", label: "Video Door Phone", url: "" },
  { key: "product.access", group: "Produk", label: "Akses Kontrol", url: "" },
  { key: "product.alarm", group: "Produk", label: "Sistem Alarm", url: "" },
  { key: "product.wifi-cam", group: "Produk", label: "Kamera WiFi", url: u("1558002038-1055907df827", 500) },
  { key: "product.laptop", group: "Produk", label: "Laptop", url: u("1496181133206-80ce9b88a853", 500) },
  { key: "product.pc-gaming", group: "Produk", label: "PC Gaming Rakitan", url: u("1587202372775-e229f172b9d7", 500) },
  { key: "product.pc-office", group: "Produk", label: "PC Kantor Lengkap", url: u("1587831990711-23ca6441447b", 500) },
  { key: "product.aio", group: "Produk", label: "PC All-in-One", url: u("1527443224154-c4a3942d3acf", 500) },
  { key: "product.printer", group: "Produk", label: "Printer", url: u("1612815154858-60aa4c59eaa6", 500) },
  { key: "product.parts", group: "Produk", label: "Sparepart & Upgrade", url: u("1591799264318-7e6ef8ddb7ea", 500) },
  { key: "product.router", group: "Produk", label: "Router & Access Point", url: u("1606904825846-647eb07f5be2", 500) },
  { key: "product.lan", group: "Produk", label: "Instalasi Kabel LAN", url: u("1544197150-b99a580bb7a8", 500) },

  { key: "space.rumah", group: "Solusi per Tempat", label: "Rumah", url: u("1600585154340-be6161a56a0c", 1400), title: SPACES[0].label, description: SPACES[0].desc },
  { key: "space.kantor", group: "Solusi per Tempat", label: "Kantor", url: u("1497366216548-37526070297c", 1400), title: SPACES[1].label, description: SPACES[1].desc },
  { key: "space.toko", group: "Solusi per Tempat", label: "Toko", url: u("1441986300917-64674bd600d8", 1400), title: SPACES[2].label, description: SPACES[2].desc },
  { key: "space.gudang", group: "Solusi per Tempat", label: "Gudang", url: u("1586528116311-ad8dd3c8310d", 1400), title: SPACES[3].label, description: SPACES[3].desc },
  { key: "space.sekolah", group: "Solusi per Tempat", label: "Sekolah", url: u("1509062522246-3755977927d7", 1400), title: SPACES[4].label, description: SPACES[4].desc },
  { key: "space.warnet", group: "Solusi per Tempat", label: "Warnet / Studio", url: u("1542751371-adc38448a05e", 1400), title: SPACES[5].label, description: SPACES[5].desc },

  { key: "project.1", group: "Proyek", label: "Proyek 1 — Rumah Tinggal", url: u("1580587771525-78b9dba3b914", 600), title: PROJECTS[0].title, description: PROJECTS[0].place },
  { key: "project.2", group: "Proyek", label: "Proyek 2 — Toko Retail", url: u("1441986300917-64674bd600d8", 600), title: PROJECTS[1].title, description: PROJECTS[1].place },
  { key: "project.3", group: "Proyek", label: "Proyek 3 — Sekolah", url: u("1509062522246-3755977927d7", 600), title: PROJECTS[2].title, description: PROJECTS[2].place },
  { key: "project.4", group: "Proyek", label: "Proyek 4 — Gudang", url: u("1586528116311-ad8dd3c8310d", 600), title: PROJECTS[3].title, description: PROJECTS[3].place },

  { key: "calc.bg", group: "Lainnya", label: "Background kalkulator CCTV", url: u("1557597774-9d273605dfa9", 1400) },
  { key: "cta.image", group: "Lainnya", label: "Gambar banner CTA", url: u("1557597774-9d273605dfa9", 500) },
];

export const IMAGE_SLOT_MAP = Object.fromEntries(IMAGE_SLOTS.map(s => [s.key, s]));
export const DEFAULT_IMAGES = Object.fromEntries(IMAGE_SLOTS.map(s => [s.key, s.url]));
export const isValidImageKey = key => typeof key === "string" && (key in DEFAULT_IMAGES || /^(product|project)\.[a-z0-9-]+$/i.test(key));
