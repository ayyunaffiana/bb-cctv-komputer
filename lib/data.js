export const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER || "6285742214801";
export const fmt = n => "Rp " + Math.round(n).toLocaleString("id-ID");
export const waLink = msg => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

export const SVG = {
  dome: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="140" rx="70" ry="8" fill="#000" opacity=".08"/><path d="M30 60h140v8a70 70 0 01-140 0z" fill="#f3f4f6" stroke="#d1d5db"/><rect x="24" y="44" width="152" height="20" rx="10" fill="#fff" stroke="#d1d5db"/><circle cx="100" cy="88" r="34" fill="#111827"/><circle cx="100" cy="88" r="20" fill="#1e293b" stroke="#475569" stroke-width="3"/><circle cx="100" cy="88" r="10" fill="#2563eb"/><circle cx="94" cy="82" r="4" fill="#fff" opacity=".7"/><text x="100" y="58" text-anchor="middle" font-size="9" font-weight="700" fill="#9ca3af" font-family="Poppins">BB CCTV</text></svg>`,
  bullet: `<svg viewBox="0 0 200 160"><rect x="150" y="40" width="30" height="70" rx="8" fill="#e5e7eb" stroke="#cbd5e1"/><rect x="128" y="68" width="30" height="14" rx="6" fill="#d1d5db"/><rect x="30" y="52" width="110" height="46" rx="20" fill="#fff" stroke="#cbd5e1"/><path d="M22 46h110a14 14 0 0114 14v2H22z" fill="#f3f4f6" stroke="#cbd5e1"/><rect x="18" y="58" width="34" height="34" rx="10" fill="#111827"/><circle cx="35" cy="75" r="11" fill="#2563eb" stroke="#1e293b" stroke-width="4"/><circle cx="32" cy="72" r="3" fill="#fff" opacity=".7"/></svg>`,
  dvr: `<svg viewBox="0 0 200 160"><path d="M20 70l20-18h140l-10 18z" fill="#374151"/><rect x="20" y="70" width="150" height="40" rx="4" fill="#111827"/><path d="M170 70l10-18v40l-10 18z" fill="#1f2937"/><circle cx="40" cy="90" r="4" fill="#22c55e"/><circle cx="54" cy="90" r="4" fill="#3b82f6"/><rect x="100" y="84" width="54" height="10" rx="3" fill="#1f2937" stroke="#4b5563"/><text x="72" y="93" font-size="8" fill="#9ca3af" font-family="Poppins" font-weight="700">BB</text></svg>`,
  ptz: `<svg viewBox="0 0 200 160"><rect x="120" y="10" width="50" height="16" rx="4" fill="#e5e7eb" stroke="#cbd5e1"/><path d="M140 26v20a20 20 0 01-20 20h-10" stroke="#d1d5db" stroke-width="10" fill="none"/><rect x="80" y="56" width="44" height="22" rx="6" fill="#f3f4f6" stroke="#cbd5e1"/><path d="M62 78h80v20a40 40 0 01-80 0z" fill="#fff" stroke="#cbd5e1"/><circle cx="102" cy="110" r="22" fill="#111827"/><circle cx="102" cy="110" r="11" fill="#2563eb" stroke="#334155" stroke-width="4"/><circle cx="98" cy="106" r="3" fill="#fff" opacity=".7"/></svg>`,
  door: `<svg viewBox="0 0 200 160"><rect x="20" y="30" width="110" height="80" rx="8" fill="#e5e7eb" stroke="#cbd5e1"/><rect x="28" y="38" width="94" height="58" rx="4" fill="#fed7aa"/><circle cx="62" cy="62" r="11" fill="#fb923c"/><path d="M44 96a18 18 0 0136 0z" fill="#ea580c"/><circle cx="96" cy="64" r="10" fill="#fdba74"/><path d="M82 96a14 14 0 0128 0z" fill="#f97316"/><rect x="145" y="30" width="34" height="90" rx="8" fill="#9ca3af" stroke="#6b7280"/><circle cx="162" cy="52" r="8" fill="#111827"/><circle cx="162" cy="52" r="3.5" fill="#2563eb"/><rect x="154" y="90" width="16" height="16" rx="4" fill="#e5e7eb"/></svg>`,
  access: `<svg viewBox="0 0 200 160"><rect x="40" y="20" width="60" height="120" rx="10" fill="#1f2937"/><rect x="48" y="30" width="44" height="24" rx="4" fill="#0f172a" stroke="#334155"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<circle cx="${58 + c * 12}" cy="${70 + r * 14}" r="4" fill="#4b5563"/>`).join("")).join("")}<rect x="112" y="40" width="50" height="96" rx="8" fill="#111827"/><path d="M137 72a12 12 0 0112 12v6m-24 0v-6a12 12 0 018-11m4 5a6 6 0 016 6v10m-12 0v-10" stroke="#22c55e" stroke-width="3" fill="none"/></svg>`,
  alarm: `<svg viewBox="0 0 200 160"><rect x="30" y="40" width="54" height="80" rx="12" fill="#fff" stroke="#d1d5db"/><circle cx="57" cy="66" r="10" fill="#f3f4f6" stroke="#d1d5db"/><rect x="92" y="30" width="54" height="100" rx="14" fill="#f9fafb" stroke="#d1d5db"/><circle cx="119" cy="58" r="8" fill="#ef4444"/><rect x="152" y="54" width="24" height="70" rx="6" fill="#111827"/><circle cx="164" cy="68" r="4" fill="#9ca3af"/></svg>`,
};

export const PRODUCT_CATS = [
  ["cctv", "CCTV & Keamanan"],
  ["komputer", "Komputer & Laptop"],
  ["printer", "Printer"],
  ["runningtext", "Running Text"],
  ["jam-masjid", "Jam Digital Masjid"],
  ["jaringan", "Jaringan & Aksesoris"],
];

export const PRODUCTS = [
  { id: "paket-hilook-14", cat: "cctv", name: "Paket 14 Kamera HiLook 2MP ColorVu", desc: "9 indoor + 5 outdoor, DVR 16CH, HDD 2TB, kabel & aksesori — sudah termasuk pasang & setting", price: 13300000, badge: "Paket" },
  { id: "dome", cat: "cctv", name: "Kamera Dome", desc: "Indoor 2MP–5MP, night vision 20m", price: 285000, badge: "Terlaris" },
  { id: "bullet", cat: "cctv", name: "Kamera Bullet", desc: "Outdoor anti air IP67, 4MP ColorVu", price: 345000 },
  { id: "dvr", cat: "cctv", name: "DVR & NVR", desc: "4–32 channel, rekam 24 jam", price: 750000 },
  { id: "ptz", cat: "cctv", name: "Kamera PTZ", desc: "Putar 360°, zoom optik 25x", price: 2450000 },
  { id: "door", cat: "cctv", name: "Video Door Phone", desc: "Lihat & bicara dengan tamu", price: 1350000 },
  { id: "access", cat: "cctv", name: "Akses Kontrol", desc: "Fingerprint, kartu RFID & PIN", price: 890000 },
  { id: "alarm", cat: "cctv", name: "Sistem Alarm", desc: "Sensor gerak & notifikasi HP", price: 1150000 },
  { id: "wifi-cam", cat: "cctv", name: "Kamera WiFi", desc: "EZVIZ / IMOU, pantau via HP", price: 325000, badge: "Baru" },
  { id: "laptop", cat: "komputer", name: "Laptop", desc: "ASUS, Lenovo, HP, Acer — semua seri", price: 4799000 },
  { id: "pc-gaming", cat: "komputer", name: "PC Gaming Rakitan", desc: "Ryzen / Intel + RTX, RGB", price: 8900000, badge: "Custom" },
  { id: "pc-office", cat: "komputer", name: "PC Kantor Lengkap", desc: 'CPU + monitor 22" + keyboard mouse', price: 4250000 },
  { id: "aio", cat: "komputer", name: "PC All-in-One", desc: "Hemat tempat, cocok kasir & admin", price: 6500000 },
  { id: "printer", cat: "printer", name: "Printer", desc: "Inkjet, laser & infus — Epson, HP", price: 1650000 },
  { id: "parts", cat: "komputer", name: "Sparepart & Upgrade", desc: "SSD, RAM, prosesor, VGA, PSU", price: 299000 },
  { id: "router", cat: "jaringan", name: "Router & Access Point", desc: "WiFi 6, mesh, mikrotik", price: 450000 },
  { id: "lan", cat: "jaringan", name: "Instalasi Kabel LAN", desc: "Per titik, termasuk kabel & konektor", price: 175000 },
];

export const SERVICES = [
  { icon: "cctv", name: "CCTV", desc: "Jual, pasang & servis CCTV analog, IP camera, dan WiFi. Bisa dipantau dari HP.", form: "Pasang CCTV Baru", main: true },
  { icon: "pc", name: "Komputer & Laptop", desc: "Servis, rakit PC, upgrade SSD/RAM, dan instal ulang.", form: "Servis Laptop / PC" },
  { icon: "printer", name: "Printer", desc: "Jual & servis printer, isi ulang tinta, pasang infus.", form: "Printer" },
  { icon: "projector", name: "Proyektor", desc: "Jual, pasang & servis proyektor untuk kantor, sekolah, dan masjid.", form: "Proyektor" },
  { icon: "ledtext", name: "Running Text", desc: "Papan LED running text untuk toko, kantor, dan masjid. Bisa custom ukuran.", form: "Running Text" },
  { icon: "masjid", name: "Jam Digital Masjid", desc: "Jadwal sholat otomatis, countdown iqomah, dan tampilan custom.", form: "Jam Digital Masjid" },
  { icon: "gps", name: "GPS Tracker", desc: "Lacak kendaraan real-time dari HP. Ada fitur matikan mesin jarak jauh.", form: "GPS Tracker" },
];

export const FEEDS = ["Gerbang Depan", "Ruang Tamu", "Kantor", "Gudang"];

export const SPACES = [
  { key: "rumah", label: "Rumah", desc: "Jaga keluarga tetap aman dengan CCTV yang bisa dipantau dari HP, kapan saja dan di mana saja.", pack: ["4 Kamera 2MP", "DVR 4CH + HDD 1TB", "Akses HP", "Video Door Phone"] },
  { key: "kantor", label: "Kantor", desc: "Keamanan sekaligus infrastruktur IT kantor: CCTV, akses kontrol, PC karyawan, dan jaringan LAN/WiFi.", pack: ["8 IP Camera 4MP", "Fingerprint Absensi", "PC Kantor", "Jaringan LAN + WiFi"] },
  { key: "toko", label: "Toko", desc: "Awasi kasir dan area display, cegah kehilangan barang, plus PC kasir dan printer struk.", pack: ["6 Kamera 4MP", "Kamera Kasir Audio", "PC Kasir AIO", "Printer Thermal"] },
  { key: "gudang", label: "Gudang", desc: "Pantau area luas dengan PTZ dan kamera ColorVu, tetap jelas meski malam hari.", pack: ["16–32 IP Camera", "Kamera PTZ 25x", "NVR + HDD 8TB", "Alarm Perimeter"] },
  { key: "sekolah", label: "Sekolah", desc: "Lingkungan belajar aman dan lab komputer modern dengan jaringan yang stabil.", pack: ["CCTV Koridor & Gerbang", "Lab Komputer 20–40 PC", "WiFi Sekolah", "Maintenance Rutin"] },
  { key: "warnet", label: "Warnet / Studio", desc: "Rakit PC gaming performa tinggi, jaringan low-latency, dan CCTV untuk keamanan ruangan.", pack: ["PC Gaming RTX", "Switch Gigabit", "Billing System", "4 Kamera Indoor"] },
];

export const PROJECTS = [
  { title: "Rumah Tinggal", place: "Perumahan Citra Garden", tag: "8 CCTV" },
  { title: "Toko Retail", place: "Pusat Kota", tag: "6 CCTV + POS PC" },
  { title: "Sekolah", place: "Lab Komputer & CCTV", tag: "Lab 30 PC" },
  { title: "Gudang", place: "Kawasan Industri", tag: "24 IP Cam" },
];

export const TIERS = {
  office: [
    { max: 6000000, parts: [["Prosesor", "Intel Core i3-12100", 1650000], ["RAM", "8GB DDR4 3200", 300000], ["Penyimpanan", "SSD NVMe 256GB", 350000], ["Motherboard", "H610M", 1150000], ["Casing + PSU", "Casing mATX + PSU 450W", 550000], ["Monitor", 'LED 22" FHD', 1250000]] },
    { max: 9000000, parts: [["Prosesor", "Intel Core i5-12400", 2350000], ["RAM", "16GB DDR4 3200", 600000], ["Penyimpanan", "SSD NVMe 512GB", 650000], ["Motherboard", "B660M", 1650000], ["Casing + PSU", "Casing + PSU 500W 80+", 750000], ["Monitor", 'IPS 24" FHD', 1700000]] },
    { max: Infinity, parts: [["Prosesor", "Intel Core i7-13700", 5600000], ["RAM", "32GB DDR4 3200", 1200000], ["Penyimpanan", "SSD NVMe 1TB", 1100000], ["Motherboard", "B760M", 2100000], ["Casing + PSU", "Casing + PSU 650W 80+ Bronze", 1050000], ["Monitor", 'Dual IPS 24" FHD', 3400000]] },
  ],
  desain: [
    { max: 10000000, parts: [["Prosesor", "AMD Ryzen 5 5600", 1750000], ["VGA", "RTX 3050 6GB", 3100000], ["RAM", "16GB DDR4 3200", 600000], ["Penyimpanan", "SSD NVMe 512GB", 650000], ["Motherboard", "B550M", 1650000], ["Casing + PSU", "Casing + PSU 550W 80+", 850000]] },
    { max: 16000000, parts: [["Prosesor", "AMD Ryzen 7 5700X", 2900000], ["VGA", "RTX 4060 8GB", 5100000], ["RAM", "32GB DDR4 3600", 1250000], ["Penyimpanan", "SSD NVMe 1TB", 1100000], ["Motherboard", "B550M WiFi", 2000000], ["Monitor", 'IPS 27" 2K 99% sRGB', 3300000]] },
    { max: Infinity, parts: [["Prosesor", "Intel Core i7-14700K", 7100000], ["VGA", "RTX 4070 Super 12GB", 10800000], ["RAM", "64GB DDR5 5600", 3200000], ["Penyimpanan", "SSD NVMe Gen4 2TB", 2300000], ["Motherboard", "Z790", 4200000], ["Monitor", 'IPS 27" 4K', 5800000]] },
  ],
  gaming: [
    { max: 11000000, parts: [["Prosesor", "AMD Ryzen 5 5600", 1750000], ["VGA", "RTX 4060 8GB", 5100000], ["RAM", "16GB DDR4 3200 RGB", 750000], ["Penyimpanan", "SSD NVMe 512GB", 650000], ["Motherboard", "B550M", 1650000], ["Casing + PSU", "Casing RGB + PSU 600W", 1050000]] },
    { max: 18000000, parts: [["Prosesor", "AMD Ryzen 5 7600", 3200000], ["VGA", "RTX 4060 Ti 8GB", 6900000], ["RAM", "32GB DDR5 6000 RGB", 1900000], ["Penyimpanan", "SSD NVMe Gen4 1TB", 1250000], ["Motherboard", "B650M WiFi", 2900000], ["Casing + PSU", "Casing Airflow + PSU 750W Gold", 1850000]] },
    { max: Infinity, parts: [["Prosesor", "AMD Ryzen 7 7800X3D", 6900000], ["VGA", "RTX 4070 Ti Super 16GB", 13900000], ["RAM", "32GB DDR5 6000 RGB", 1900000], ["Penyimpanan", "SSD NVMe Gen4 2TB", 2300000], ["Motherboard", "B650 WiFi", 3600000], ["Casing + PSU", "Casing Premium + AIO + 850W Gold", 3900000]] },
  ],
};

export const CAM_PRICE = { analog: { 2: 285000, 4: 395000, 8: 690000 }, ip: { 2: 480000, 4: 650000, 8: 1150000 }, wifi: { 2: 325000, 4: 450000, 8: 750000 } };

export const DEFAULT_CCTV_CALC = {
  camPrice: CAM_PRICE,
  recorder: { 4: 750000, 8: 1150000, 16: 2100000, 32: 3900000 },
  ipRecorderMultiplier: 1.3,
  hddPerTB: 650000,
  microSdPerCam: 95000,
  cablePerCam: 150000,
  cableWifiPerCam: 50000,
  installPerCam: 150000,
  setupFee: 200000,
  monitorPrice: 1250000,
  upsPrice: 850000,
  brands: [
    { key: "auto", label: "Rekomendasi", factor: 1 },
    { key: "hikvision", label: "Hikvision", factor: 1.08 },
    { key: "hilook", label: "HiLook", factor: 0.95 },
    { key: "dahua", label: "Dahua", factor: 1 },
    { key: "ezviz", label: "EZVIZ", factor: 1 },
    { key: "imou", label: "IMOU", factor: 0.98 },
  ],
};

export const TESTI = [
  { q: "Pemasangan rapi dan cepat, gambar CCTV jernih banget bahkan malam hari. Teknisinya sabar ngajarin pakai aplikasi di HP.", n: "Rudi Hartono", r: "Pemilik Rumah", c: "#f97316" },
  { q: "Laptop kantor kami yang mati total bisa hidup lagi dalam 2 hari. Harga jujur dan ada garansi servis.", n: "Siti Rahma", r: "Admin Kantor", c: "#0ea5e9" },
  { q: "Pasang 12 CCTV di toko dan gudang, sekarang bisa pantau dari mana saja. Pelayanan purna jualnya juga responsif.", n: "Budi Santoso", r: "Pemilik Toko", c: "#22c55e" },
  { q: "Rakit PC editing sesuai budget, performanya mantap untuk render video. Dikasih saran part yang pas, tidak asal mahal.", n: "Dimas Pratama", r: "Content Creator", c: "#a855f7" },
  { q: "Lab komputer sekolah kami dirombak total plus jaringan WiFi. Prosesnya profesional dan tepat waktu.", n: "Ibu Wulandari", r: "Kepala Sekolah", c: "#ef4444" },
];

export const FAQ = [
  ["Apakah survei lokasi benar-benar gratis?", "Ya. Teknisi kami datang ke lokasi, menentukan titik kamera terbaik, dan memberikan penawaran tanpa biaya dan tanpa kewajiban membeli."],
  ["Berapa lama proses pemasangan CCTV?", "Paket 4–8 kamera umumnya selesai dalam 1 hari kerja. Proyek besar dijadwalkan sesuai kebutuhan."],
  ["Apakah bisa dipantau dari HP?", "Bisa. Kami setting aplikasi (Hik-Connect, DMSS, EZVIZ, dll) di HP Anda sampai berfungsi."],
  ["Servis laptop berapa lama?", "Instal ulang & upgrade bisa ditunggu (1–3 jam). Kerusakan hardware 1–5 hari tergantung ketersediaan part."],
  ["Garansinya bagaimana?", "Garansi resmi produk 1–3 tahun, garansi instalasi 6 bulan, dan garansi servis 30 hari."],
];

export const BRANDS = [["hik", "HIKVISION"], ["dahua", "alhua"], ["cp", "✕CP PLUS"], ["ez", "ezviz"], ["imou", "imou"], ["tp", "tp-link"], ["asus", "ASUS"], ["lenovo", "Lenovo"], ["hp", "hp"], ["acer", "acer"], ["epson", "EPSON"]];
