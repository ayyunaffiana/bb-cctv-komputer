/* ====== KONFIGURASI USAHA (ganti sesuai data asli) ====== */
const WA_NUMBER = "6281234567890"; // format internasional tanpa "+"
const fmt = n => "Rp " + Math.round(n).toLocaleString("id-ID");
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const waLink = msg => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
const unsplash = (id, w = 500) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;

/* ====== ILUSTRASI PRODUK CCTV (SVG) ====== */
const SVG = {
  dome: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="140" rx="70" ry="8" fill="#000" opacity=".08"/><path d="M30 60h140v8a70 70 0 01-140 0z" fill="#f3f4f6" stroke="#d1d5db"/><rect x="24" y="44" width="152" height="20" rx="10" fill="#fff" stroke="#d1d5db"/><circle cx="100" cy="88" r="34" fill="#111827"/><circle cx="100" cy="88" r="20" fill="#1e293b" stroke="#475569" stroke-width="3"/><circle cx="100" cy="88" r="10" fill="#2563eb"/><circle cx="94" cy="82" r="4" fill="#fff" opacity=".7"/><text x="100" y="58" text-anchor="middle" font-size="9" font-weight="700" fill="#9ca3af" font-family="Poppins">BB CCTV</text></svg>`,
  bullet: `<svg viewBox="0 0 200 160"><rect x="150" y="40" width="30" height="70" rx="8" fill="#e5e7eb" stroke="#cbd5e1"/><rect x="128" y="68" width="30" height="14" rx="6" fill="#d1d5db"/><rect x="30" y="52" width="110" height="46" rx="20" fill="#fff" stroke="#cbd5e1"/><path d="M22 46h110a14 14 0 0114 14v2H22z" fill="#f3f4f6" stroke="#cbd5e1"/><rect x="18" y="58" width="34" height="34" rx="10" fill="#111827"/><circle cx="35" cy="75" r="11" fill="#2563eb" stroke="#1e293b" stroke-width="4"/><circle cx="32" cy="72" r="3" fill="#fff" opacity=".7"/></svg>`,
  dvr: `<svg viewBox="0 0 200 160"><path d="M20 70l20-18h140l-10 18z" fill="#374151"/><rect x="20" y="70" width="150" height="40" rx="4" fill="#111827"/><path d="M170 70l10-18v40l-10 18z" fill="#1f2937"/><circle cx="40" cy="90" r="4" fill="#22c55e"/><circle cx="54" cy="90" r="4" fill="#3b82f6"/><rect x="100" y="84" width="54" height="10" rx="3" fill="#1f2937" stroke="#4b5563"/><text x="72" y="93" font-size="8" fill="#9ca3af" font-family="Poppins" font-weight="700">BB</text></svg>`,
  ptz: `<svg viewBox="0 0 200 160"><rect x="120" y="10" width="50" height="16" rx="4" fill="#e5e7eb" stroke="#cbd5e1"/><path d="M140 26v20a20 20 0 01-20 20h-10" stroke="#d1d5db" stroke-width="10" fill="none"/><rect x="80" y="56" width="44" height="22" rx="6" fill="#f3f4f6" stroke="#cbd5e1"/><path d="M62 78h80v20a40 40 0 01-80 0z" fill="#fff" stroke="#cbd5e1"/><circle cx="102" cy="110" r="22" fill="#111827"/><circle cx="102" cy="110" r="11" fill="#2563eb" stroke="#334155" stroke-width="4"/><circle cx="98" cy="106" r="3" fill="#fff" opacity=".7"/></svg>`,
  door: `<svg viewBox="0 0 200 160"><rect x="20" y="30" width="110" height="80" rx="8" fill="#e5e7eb" stroke="#cbd5e1"/><rect x="28" y="38" width="94" height="58" rx="4" fill="#fed7aa"/><circle cx="62" cy="62" r="11" fill="#fb923c"/><path d="M44 96a18 18 0 0136 0z" fill="#ea580c"/><circle cx="96" cy="64" r="10" fill="#fdba74"/><path d="M82 96a14 14 0 0128 0z" fill="#f97316"/><rect x="145" y="30" width="34" height="90" rx="8" fill="#9ca3af" stroke="#6b7280"/><circle cx="162" cy="52" r="8" fill="#111827"/><circle cx="162" cy="52" r="3.5" fill="#2563eb"/><rect x="154" y="90" width="16" height="16" rx="4" fill="#e5e7eb"/></svg>`,
  access: `<svg viewBox="0 0 200 160"><rect x="40" y="20" width="60" height="120" rx="10" fill="#1f2937"/><rect x="48" y="30" width="44" height="24" rx="4" fill="#0f172a" stroke="#334155"/>${[0,1,2].map(r=>[0,1,2].map(c=>`<circle cx="${58+c*12}" cy="${70+r*14}" r="4" fill="#4b5563"/>`).join("")).join("")}<rect x="112" y="40" width="50" height="96" rx="8" fill="#111827"/><path d="M137 72a12 12 0 0112 12v6m-24 0v-6a12 12 0 018-11m4 5a6 6 0 016 6v10m-12 0v-10" stroke="#22c55e" stroke-width="3" fill="none"/></svg>`,
  alarm: `<svg viewBox="0 0 200 160"><rect x="30" y="40" width="54" height="80" rx="12" fill="#fff" stroke="#d1d5db"/><circle cx="57" cy="66" r="10" fill="#f3f4f6" stroke="#d1d5db"/><rect x="92" y="30" width="54" height="100" rx="14" fill="#f9fafb" stroke="#d1d5db"/><circle cx="119" cy="58" r="8" fill="#ef4444"/><rect x="152" y="54" width="24" height="70" rx="6" fill="#111827"/><circle cx="164" cy="68" r="4" fill="#9ca3af"/></svg>`
};

/* ====== DATA PRODUK ====== */
const PRODUCTS = [
  { id: "dome", cat: "cctv", name: "Kamera Dome", desc: "Indoor 2MP–5MP, night vision 20m", price: 285000, svg: SVG.dome, badge: "Terlaris" },
  { id: "bullet", cat: "cctv", name: "Kamera Bullet", desc: "Outdoor anti air IP67, 4MP ColorVu", price: 345000, svg: SVG.bullet },
  { id: "dvr", cat: "cctv", name: "DVR & NVR", desc: "4–32 channel, rekam 24 jam", price: 750000, svg: SVG.dvr },
  { id: "ptz", cat: "cctv", name: "Kamera PTZ", desc: "Putar 360°, zoom optik 25x", price: 2450000, svg: SVG.ptz },
  { id: "door", cat: "cctv", name: "Video Door Phone", desc: "Lihat & bicara dengan tamu", price: 1350000, svg: SVG.door },
  { id: "access", cat: "cctv", name: "Akses Kontrol", desc: "Fingerprint, kartu RFID & PIN", price: 890000, svg: SVG.access },
  { id: "alarm", cat: "cctv", name: "Sistem Alarm", desc: "Sensor gerak & notifikasi HP", price: 1150000, svg: SVG.alarm },
  { id: "wifi-cam", cat: "cctv", name: "Kamera WiFi", desc: "EZVIZ / IMOU, pantau via HP", price: 325000, img: "1558002038-1055907df827", badge: "Baru" },
  { id: "laptop", cat: "komputer", name: "Laptop", desc: "ASUS, Lenovo, HP, Acer — semua seri", price: 4799000, img: "1496181133206-80ce9b88a853" },
  { id: "pc-gaming", cat: "komputer", name: "PC Gaming Rakitan", desc: "Ryzen / Intel + RTX, RGB", price: 8900000, img: "1587202372775-e229f172b9d7", badge: "Custom" },
  { id: "pc-office", cat: "komputer", name: "PC Kantor Lengkap", desc: "CPU + monitor 22\" + keyboard mouse", price: 4250000, img: "1587831990711-23ca6441447b" },
  { id: "aio", cat: "komputer", name: "PC All-in-One", desc: "Hemat tempat, cocok kasir & admin", price: 6500000, img: "1527443224154-c4a3942d3acf" },
  { id: "printer", cat: "komputer", name: "Printer", desc: "Inkjet, laser & infus — Epson, HP", price: 1650000, img: "1612815154858-60aa4c59eaa6" },
  { id: "parts", cat: "komputer", name: "Sparepart & Upgrade", desc: "SSD, RAM, prosesor, VGA, PSU", price: 299000, img: "1591799264318-7e6ef8ddb7ea" },
  { id: "router", cat: "jaringan", name: "Router & Access Point", desc: "WiFi 6, mesh, mikrotik", price: 450000, img: "1606904825846-647eb07f5be2" },
  { id: "lan", cat: "jaringan", name: "Instalasi Kabel LAN", desc: "Per titik, termasuk kabel & konektor", price: 175000, img: "1544197150-b99a580bb7a8" },
];

/* ====== RENDER PRODUK ====== */
let currentFilter = "all", currentQuery = "";
const grid = $("#productGrid");
const media = p => p.svg ? p.svg : `<img src="${unsplash(p.img)}" alt="${p.name}" loading="lazy">`;

function renderProducts() {
  const q = currentQuery.toLowerCase().trim();
  const list = PRODUCTS.filter(p =>
    (currentFilter === "all" || p.cat === currentFilter) &&
    (!q || (p.name + " " + p.desc + " " + p.cat).toLowerCase().includes(q))
  );
  grid.innerHTML = list.length ? list.map((p, i) => `
    <article class="card" style="animation-delay:${i * 40}ms">
      ${p.badge ? `<span class="badge ${p.badge === "Custom" ? "dark" : ""}">${p.badge}</span>` : ""}
      <div class="card-img">${media(p)}</div>
      <h4>${p.name}</h4>
      <p>${p.desc}</p>
      <div class="card-foot">
        <div class="price"><small>mulai dari</small>${fmt(p.price)}</div>
        <button class="add" data-add="${p.id}" aria-label="Tambah ${p.name}">+</button>
      </div>
    </article>`).join("") : `<div class="empty">Produk "<b>${currentQuery}</b>" tidak ditemukan. Coba kata kunci lain atau <a href="#penawaran" style="color:var(--orange)">tanya kami</a>.</div>`;
  $("#searchInfo").innerHTML = q ? `Hasil pencarian "<b>${currentQuery}</b>": ${list.length} produk <button id="clearSearch">Hapus</button>` : "";
}
renderProducts();

$("#productTabs").addEventListener("click", e => {
  const b = e.target.closest(".tab"); if (!b) return;
  setFilter(b.dataset.filter);
});
function setFilter(f) {
  currentFilter = f;
  $$("#productTabs .tab").forEach(t => t.classList.toggle("active", t.dataset.filter === f));
  renderProducts();
}
$$("[data-jump]").forEach(a => a.addEventListener("click", () => setFilter(a.dataset.jump)));

$("#searchForm").addEventListener("submit", e => {
  e.preventDefault();
  currentQuery = $("#searchInput").value; setFilter("all");
  $("#produk").scrollIntoView({ behavior: "smooth" });
});
$("#searchInput").addEventListener("input", e => { currentQuery = e.target.value; renderProducts(); });
document.addEventListener("click", e => {
  if (e.target.id === "clearSearch") { currentQuery = ""; $("#searchInput").value = ""; renderProducts(); }
});

/* ====== KERANJANG ====== */
const cart = JSON.parse(localStorage.getItem("bb-cart") || "{}");
function saveCart() { localStorage.setItem("bb-cart", JSON.stringify(cart)); renderCart(); }
function renderCart() {
  const ids = Object.keys(cart);
  const count = ids.reduce((s, id) => s + cart[id], 0);
  const cc = $("#cartCount"); cc.textContent = count;
  cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump");
  let total = 0;
  $("#cartItems").innerHTML = ids.length ? ids.map(id => {
    const p = PRODUCTS.find(x => x.id === id); if (!p) return "";
    total += p.price * cart[id];
    return `<div class="cart-item">
      <div class="thumb">${media(p)}</div>
      <div class="info"><h5>${p.name}</h5><small>${fmt(p.price)}</small></div>
      <div class="qty"><button data-dec="${id}">−</button><b>${cart[id]}</b><button data-inc="${id}">+</button></div>
    </div>`;
  }).join("") : `<div class="cart-empty"><span><svg viewBox="0 0 24 24" style="width:54px;height:54px"><path d="M3 4h2l2.4 11.2a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6"/><circle cx="10" cy="20.5" r="1.3"/><circle cx="17" cy="20.5" r="1.3"/></svg></span>Keranjang masih kosong.<br>Yuk pilih produk!</div>`;
  $("#cartTotal").textContent = fmt(total);
}
renderCart();

document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    const id = add.dataset.add; cart[id] = (cart[id] || 0) + 1; saveCart();
    add.classList.add("added"); add.textContent = "✓";
    setTimeout(() => { add.classList.remove("added"); add.textContent = "+"; }, 1200);
    toast(`${PRODUCTS.find(p => p.id === id).name} ditambahkan ke keranjang`);
  }
  const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
  if (inc) { cart[inc.dataset.inc]++; saveCart(); }
  if (dec) { const id = dec.dataset.dec; cart[id]--; if (cart[id] <= 0) delete cart[id]; saveCart(); }
});

const drawer = $("#drawer"), overlay = $("#overlay");
const openCart = () => { drawer.classList.add("open"); overlay.classList.add("show"); };
const closeCart = () => { drawer.classList.remove("open"); overlay.classList.remove("show"); };
$("#cartBtn").onclick = openCart; $("#closeCart").onclick = closeCart; overlay.onclick = closeCart;
$("#checkout").onclick = () => {
  const ids = Object.keys(cart);
  if (!ids.length) return toast("Keranjang masih kosong");
  let total = 0;
  const lines = ids.map(id => { const p = PRODUCTS.find(x => x.id === id); total += p.price * cart[id]; return `- ${p.name} x${cart[id]} (${fmt(p.price * cart[id])})`; });
  window.open(waLink(`Halo BB CCTV dan Komputer, saya mau pesan:\n${lines.join("\n")}\n\nTotal estimasi: ${fmt(total)}`), "_blank");
};

/* ====== NAVBAR, MENU, SCROLL ====== */
const navbar = $("#navbar"), toTop = $("#toTop");
const sections = $$("main section[id], footer[id]");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", scrollY > 10);
  toTop.classList.toggle("show", scrollY > 600);
  let cur = "beranda";
  sections.forEach(s => { if (scrollY + 120 >= s.offsetTop) cur = s.id; });
  if (cur === "penawaran" || cur === "faq") cur = "kontak";
  $$(".nav-links a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
}, { passive: true });
toTop.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
$("#burger").onclick = () => { $("#burger").classList.toggle("open"); $("#navLinks").classList.toggle("open"); };
$$("#navLinks a").forEach(a => a.addEventListener("click", () => { $("#burger").classList.remove("open"); $("#navLinks").classList.remove("open"); }));

/* ====== REVEAL & COUNTER ====== */
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add("in");
  en.target.querySelectorAll?.("[data-count]").forEach(countUp);
  io.unobserve(en.target);
}), { threshold: .15 });
$$(".reveal").forEach(el => io.observe(el));
function countUp(el) {
  const end = +el.dataset.count, dur = 1600, t0 = performance.now();
  const step = t => { const k = Math.min((t - t0) / dur, 1); el.textContent = Math.floor(end * (1 - Math.pow(1 - k, 3))).toLocaleString("id-ID"); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ====== TYPING HEADLINE ====== */
const words = ["CCTV & Keamanan", "Servis Komputer", "Laptop & PC Rakitan", "Jaringan & WiFi"];
let wi = 0, ci = words[0].length, deleting = true;
const typeEl = $("#typeTarget");
setTimeout(function type() {
  const w = words[wi];
  typeEl.textContent = w.slice(0, ci);
  if (deleting) { ci--; if (ci < 0) { deleting = false; wi = (wi + 1) % words.length; ci = 0; } }
  else { ci++; if (ci > words[wi].length) { deleting = true; return setTimeout(type, 2200); } }
  setTimeout(type, deleting ? 40 : 80);
}, 2500);

/* ====== KAMERA MENGIKUTI KURSOR ====== */
const camHead = $("#camHead"), heroCam = $("#heroCam");
let idle;
function aimAt(x, y) {
  const r = heroCam.getBoundingClientRect();
  const px = r.left + r.width * (310 / 420), py = r.top + r.height * (131 / 260);
  let ang = Math.atan2(y - py, x - px) * 180 / Math.PI; // 180 = lurus ke kiri
  let rot = ang > 0 ? ang - 180 : ang + 180;
  rot = Math.max(-28, Math.min(32, rot));
  camHead.style.transform = `rotate(${rot}deg)`;
}
window.addEventListener("mousemove", e => {
  clearInterval(idle); aimAt(e.clientX, e.clientY);
});
let sweep = 0;
idle = setInterval(() => { sweep += .04; camHead.style.transform = `rotate(${Math.sin(sweep) * 18 + 4}deg)`; }, 50);

/* ====== LIVE VIEW (jam, deteksi gerak, modal) ====== */
const feeds = $$(".feed");
function tick() {
  const now = new Date();
  const s = now.toLocaleDateString("id-ID") + " " + now.toLocaleTimeString("id-ID", { hour12: false });
  feeds.forEach(f => f.querySelector("time").textContent = now.toLocaleTimeString("id-ID", { hour12: false }));
  $("#modalTime").textContent = s;
}
setInterval(tick, 1000); tick();
setInterval(() => {
  feeds.forEach(f => f.classList.remove("motion"));
  feeds[Math.floor(Math.random() * feeds.length)].classList.add("motion");
}, 3000);

const modal = $("#modal"), screen = $("#modalScreen");
$("#modalThumbs").innerHTML = feeds.map((f, i) => `<button data-i="${i}" style="background-image:${getComputedStyle(f).getPropertyValue("--img")}"><span>${f.dataset.name}</span></button>`).join("");
function showFeed(i) {
  const f = feeds[i];
  screen.style.backgroundImage = getComputedStyle(f).getPropertyValue("--img").replace("w=500", "w=1400");
  $("#modalName").textContent = f.dataset.name;
  $(".hud.bl").textContent = `CAM-0${i + 1} · 4MP · 25fps`;
  $$("#modalThumbs button").forEach((b, j) => b.classList.toggle("active", i === j));
}
function openModal(i = 0) { showFeed(i); modal.classList.add("show"); }
$("#openDemo").onclick = () => openModal(0);
feeds.forEach((f, i) => f.onclick = () => openModal(i));
$("#modalThumbs").onclick = e => { const b = e.target.closest("button"); if (b) showFeed(+b.dataset.i); };
$("#modalClose").onclick = () => modal.classList.remove("show");
modal.onclick = e => { if (e.target === modal) modal.classList.remove("show"); };
document.addEventListener("keydown", e => { if (e.key === "Escape") { modal.classList.remove("show"); closeCart(); } });
setInterval(() => {
  if (!modal.classList.contains("show")) return;
  const fb = $("#focusBox"), m = $("#motion");
  if (Math.random() > .4) {
    fb.style.left = (10 + Math.random() * 65) + "%"; fb.style.top = (15 + Math.random() * 55) + "%";
    fb.classList.add("show"); m.textContent = "! Gerakan terdeteksi"; m.classList.add("alert");
  } else { fb.classList.remove("show"); m.textContent = "Tidak ada gerakan"; m.classList.remove("alert"); }
}, 1800);

/* ====== SOLUSI PER TEMPAT ====== */
const SPACES = [
  { key: "rumah", icon: '<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6"/></svg>', label: "Rumah", img: "1600585154340-be6161a56a0c", desc: "Jaga keluarga tetap aman dengan CCTV yang bisa dipantau dari HP, kapan saja dan di mana saja.", pack: ["4 Kamera 2MP", "DVR 4CH + HDD 1TB", "Akses HP", "Video Door Phone"] },
  { key: "kantor", icon: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/></svg>', label: "Kantor", img: "1497366216548-37526070297c", desc: "Keamanan sekaligus infrastruktur IT kantor: CCTV, akses kontrol, PC karyawan, dan jaringan LAN/WiFi.", pack: ["8 IP Camera 4MP", "Fingerprint Absensi", "PC Kantor", "Jaringan LAN + WiFi"] },
  { key: "toko", icon: '<svg viewBox="0 0 24 24"><path d="M3 9l1.5-5h15L21 9M3 9v1a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0V9M3 9h18M5 13v8h14v-8M10 21v-5h4v5"/></svg>', label: "Toko", img: "1441986300917-64674bd600d8", desc: "Awasi kasir dan area display, cegah kehilangan barang, plus PC kasir dan printer struk.", pack: ["6 Kamera 4MP", "Kamera Kasir Audio", "PC Kasir AIO", "Printer Thermal"] },
  { key: "gudang", icon: '<svg viewBox="0 0 24 24"><path d="M2 21V8l10-5 10 5v13M6 21v-9h12v9M6 15h12M6 18h12"/></svg>', label: "Gudang", img: "1586528116311-ad8dd3c8310d", desc: "Pantau area luas dengan PTZ dan kamera ColorVu, tetap jelas meski malam hari.", pack: ["16–32 IP Camera", "Kamera PTZ 25x", "NVR + HDD 8TB", "Alarm Perimeter"] },
  { key: "sekolah", icon: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6"/></svg>', label: "Sekolah", img: "1509062522246-3755977927d7", desc: "Lingkungan belajar aman dan lab komputer modern dengan jaringan yang stabil.", pack: ["CCTV Koridor & Gerbang", "Lab Komputer 20–40 PC", "WiFi Kampus", "Maintenance Rutin"] },
  { key: "warnet", icon: '<svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18" cy="13.5" r=".8"/></svg>', label: "Warnet / Studio", img: "1542751371-adc38448a05e", desc: "Rakit PC gaming performa tinggi, jaringan low-latency, dan CCTV untuk keamanan ruangan.", pack: ["PC Gaming RTX", "Switch Gigabit", "Billing System", "4 Kamera Indoor"] }
];
const spaceTabs = $("#spaceTabs");
spaceTabs.innerHTML = SPACES.map((s, i) => `<button class="space-tab ${i ? "" : "active"}" data-i="${i}"><span>${s.icon}</span>${s.label}</button>`).join("");
SPACES.forEach(s => { const im = new Image(); im.src = unsplash(s.img, 1400); });
function setSpace(i) {
  const s = SPACES[i];
  $$(".space-tab").forEach((b, j) => b.classList.toggle("active", i === j));
  $("#spaceBg").style.backgroundImage = `url('${unsplash(s.img, 1400)}')`;
  const d = $("#spaceDesc"); d.textContent = s.desc; d.style.animation = "none"; void d.offsetWidth; d.style.animation = "";
  $("#spacePack").innerHTML = s.pack.map((p, k) => `<li style="animation-delay:${k * 70}ms">✓ ${p}</li>`).join("");
  $("#spaceCta").innerHTML = `Paket ${s.label} <span>→</span>`;
  $("#spaceCta").onclick = () => prefill("Pasang CCTV Baru", `Saya tertarik paket ${s.label}: ${s.pack.join(", ")}.`);
}
spaceTabs.onclick = e => { const b = e.target.closest(".space-tab"); if (b) { setSpace(+b.dataset.i); clearInterval(spaceAuto); } };
setSpace(0);
let si = 0; const spaceAuto = setInterval(() => { si = (si + 1) % SPACES.length; setSpace(si); }, 6000);

/* ====== RANGE FILL ====== */
function fill(r) { r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%"); }

/* ====== REKOMENDASI RAKIT PC ====== */
const TIERS = {
  office: [
    { max: 6000000, parts: [["Prosesor", "Intel Core i3-12100", 1650000], ["RAM", "8GB DDR4 3200", 300000], ["Penyimpanan", "SSD NVMe 256GB", 350000], ["Motherboard", "H610M", 1150000], ["Casing + PSU", "Casing mATX + PSU 450W", 550000], ["Monitor", "LED 22\" FHD", 1250000]] },
    { max: 9000000, parts: [["Prosesor", "Intel Core i5-12400", 2350000], ["RAM", "16GB DDR4 3200", 600000], ["Penyimpanan", "SSD NVMe 512GB", 650000], ["Motherboard", "B660M", 1650000], ["Casing + PSU", "Casing + PSU 500W 80+", 750000], ["Monitor", "IPS 24\" FHD", 1700000]] },
    { max: Infinity, parts: [["Prosesor", "Intel Core i7-13700", 5600000], ["RAM", "32GB DDR4 3200", 1200000], ["Penyimpanan", "SSD NVMe 1TB", 1100000], ["Motherboard", "B760M", 2100000], ["Casing + PSU", "Casing + PSU 650W 80+ Bronze", 1050000], ["Monitor", "Dual IPS 24\" FHD", 3400000]] }
  ],
  desain: [
    { max: 10000000, parts: [["Prosesor", "AMD Ryzen 5 5600", 1750000], ["VGA", "RTX 3050 6GB", 3100000], ["RAM", "16GB DDR4 3200", 600000], ["Penyimpanan", "SSD NVMe 512GB", 650000], ["Motherboard", "B550M", 1650000], ["Casing + PSU", "Casing + PSU 550W 80+", 850000]] },
    { max: 16000000, parts: [["Prosesor", "AMD Ryzen 7 5700X", 2900000], ["VGA", "RTX 4060 8GB", 5100000], ["RAM", "32GB DDR4 3600", 1250000], ["Penyimpanan", "SSD NVMe 1TB", 1100000], ["Motherboard", "B550M WiFi", 2000000], ["Monitor", "IPS 27\" 2K 99% sRGB", 3300000]] },
    { max: Infinity, parts: [["Prosesor", "Intel Core i7-14700K", 7100000], ["VGA", "RTX 4070 Super 12GB", 10800000], ["RAM", "64GB DDR5 5600", 3200000], ["Penyimpanan", "SSD NVMe Gen4 2TB", 2300000], ["Motherboard", "Z790", 4200000], ["Monitor", "IPS 27\" 4K", 5800000]] }
  ],
  gaming: [
    { max: 11000000, parts: [["Prosesor", "AMD Ryzen 5 5600", 1750000], ["VGA", "RTX 4060 8GB", 5100000], ["RAM", "16GB DDR4 3200 RGB", 750000], ["Penyimpanan", "SSD NVMe 512GB", 650000], ["Motherboard", "B550M", 1650000], ["Casing + PSU", "Casing RGB + PSU 600W", 1050000]] },
    { max: 18000000, parts: [["Prosesor", "AMD Ryzen 5 7600", 3200000], ["VGA", "RTX 4060 Ti 8GB", 6900000], ["RAM", "32GB DDR5 6000 RGB", 1900000], ["Penyimpanan", "SSD NVMe Gen4 1TB", 1250000], ["Motherboard", "B650M WiFi", 2900000], ["Casing + PSU", "Casing Airflow + PSU 750W Gold", 1850000]] },
    { max: Infinity, parts: [["Prosesor", "AMD Ryzen 7 7800X3D", 6900000], ["VGA", "RTX 4070 Ti Super 16GB", 13900000], ["RAM", "32GB DDR5 6000 RGB", 1900000], ["Penyimpanan", "SSD NVMe Gen4 2TB", 2300000], ["Motherboard", "B650 WiFi", 3600000], ["Casing + PSU", "Casing Premium + AIO + 850W Gold", 3900000]] }
  ]
};
let use = "office";
const budget = $("#budget");
let currentSpec = [];
function renderBuilder() {
  fill(budget);
  const b = +budget.value;
  $("#budgetVal").textContent = fmt(b);
  const tiers = TIERS[use];
  const tier = tiers.find(t => b <= t.max) || tiers[tiers.length - 1];
  currentSpec = tier.parts;
  const total = currentSpec.reduce((s, p) => s + p[2], 0);
  $("#specList").innerHTML = currentSpec.map((p, i) => `<li style="animation-delay:${i * 50}ms"><div><small>${p[0]}</small>${p[1]}</div><em>${fmt(p[2])}</em></li>`).join("");
  $("#specTotal").textContent = fmt(total);
}
$("#useSeg").onclick = e => {
  const btn = e.target.closest("button"); if (!btn) return;
  use = btn.dataset.use; $$("#useSeg button").forEach(x => x.classList.toggle("active", x === btn));
  if (use !== "office" && +budget.value < 9000000) budget.value = use === "gaming" ? 11000000 : 10000000;
  renderBuilder();
};
budget.oninput = renderBuilder;
renderBuilder();
$("#specOrder").onclick = () => prefill("Rakit PC Custom", `Saya ingin rakit PC (${$("#useSeg .active").textContent.trim()}):\n${currentSpec.map(p => `- ${p[0]}: ${p[1]}`).join("\n")}\nEstimasi: ${$("#specTotal").textContent}`);

/* ====== KALKULATOR CCTV ====== */
const camNum = $("#camNum"), days = $("#days");
let res = 2, type = "analog";
const CAM_PRICE = { analog: { 2: 285000, 4: 395000, 8: 690000 }, ip: { 2: 480000, 4: 650000, 8: 1150000 }, wifi: { 2: 325000, 4: 450000, 8: 750000 } };
function calc() {
  [camNum, days].forEach(fill);
  const n = +camNum.value, d = +days.value;
  $("#camNumVal").textContent = n; $("#daysVal").textContent = d + " hari";
  const cams = CAM_PRICE[type][res] * n;
  const ch = n <= 4 ? 4 : n <= 8 ? 8 : n <= 16 ? 16 : 32;
  const recorder = type === "wifi" ? 0 : ({ 4: 750000, 8: 1150000, 16: 2100000, 32: 3900000 })[ch] * (type === "ip" ? 1.3 : 1);
  const gbPerDay = { 2: 20, 4: 35, 8: 65 }[res];
  const needTB = Math.max(1, Math.ceil(n * gbPerDay * d / 1000));
  const hdd = type === "wifi" ? n * 95000 : needTB * 650000;
  const cable = type === "wifi" ? n * 50000 : n * 150000;
  const install = n * 150000 + 200000;
  const extra = ($("#optMonitor").checked ? 1250000 : 0) + ($("#optUps").checked ? 850000 : 0);
  const total = cams + recorder + hdd + cable + install + extra;
  $("#calcTotal").textContent = fmt(total);
  $("#calcHdd").textContent = type === "wifi" ? `Termasuk MicroSD 128GB per kamera` : `Termasuk ${ch === 4 ? "DVR/NVR 4CH" : ch + "CH recorder"} + HDD ${needTB}TB`;
  return { n, d, total, needTB };
}
[camNum, days].forEach(r => r.oninput = calc);
["#optMonitor", "#optUps"].forEach(s => $(s).onchange = calc);
$("#resSeg").onclick = e => { const b = e.target.closest("button"); if (!b) return; res = +b.dataset.res; $$("#resSeg button").forEach(x => x.classList.toggle("active", x === b)); calc(); };
$("#typeSeg").onclick = e => { const b = e.target.closest("button"); if (!b) return; type = b.dataset.type; $$("#typeSeg button").forEach(x => x.classList.toggle("active", x === b)); calc(); };
calc();
$("#calcOrder").onclick = () => {
  const r = calc();
  prefill("Pasang CCTV Baru", `Paket CCTV: ${r.n} kamera ${res}MP (${type.toUpperCase()}), simpan ${r.d} hari, HDD ${r.needTB}TB.${$("#optMonitor").checked ? " + Monitor" : ""}${$("#optUps").checked ? " + UPS" : ""}\nEstimasi kalkulator: ${fmt(r.total)}`);
};

/* ====== PREFILL FORM ====== */
function prefill(layanan, pesan) {
  $("#layananSelect").value = layanan; $("#pesanInput").value = pesan;
  $("#penawaran").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => $("#quoteForm [name=nama]").focus({ preventScroll: true }), 700);
  toast("Detail sudah diisi di form penawaran");
}

/* ====== TESTIMONI ====== */
const TESTI = [
  { q: "Pemasangan rapi dan cepat, gambar CCTV jernih banget bahkan malam hari. Teknisinya sabar ngajarin pakai aplikasi di HP.", n: "Rudi Hartono", r: "Pemilik Rumah", c: "#f97316" },
  { q: "Laptop kantor kami yang mati total bisa hidup lagi dalam 2 hari. Harga jujur dan ada garansi servis.", n: "Siti Rahma", r: "Admin Kantor", c: "#0ea5e9" },
  { q: "Pasang 12 CCTV di toko dan gudang, sekarang bisa pantau dari mana saja. Pelayanan purna jualnya juga responsif.", n: "Budi Santoso", r: "Pemilik Toko", c: "#22c55e" },
  { q: "Rakit PC editing sesuai budget, performanya mantap untuk render video. Dikasih saran part yang pas, tidak asal mahal.", n: "Dimas Pratama", r: "Content Creator", c: "#a855f7" },
  { q: "Lab komputer sekolah kami dirombak total plus jaringan WiFi. Prosesnya profesional dan tepat waktu.", n: "Ibu Wulandari", r: "Kepala Sekolah", c: "#ef4444" }
];
const track = $("#testiTrack");
track.innerHTML = TESTI.map(t => `<div class="t-card"><q>${t.q}</q><div class="t-who"><span class="avatar" style="background:${t.c}">${t.n.split(" ").map(w => w[0]).slice(0, 2).join("")}</span><div><b>${t.n}</b><small>${t.r}</small></div><span class="stars">★★★★★</span></div></div>`).join("");
let ti = 0;
const perView = () => innerWidth <= 640 ? 1 : innerWidth <= 960 ? 2 : 3;
const maxT = () => TESTI.length - perView();
function goT(i) {
  ti = (i + maxT() + 1) % (maxT() + 1);
  const card = track.children[0];
  track.style.transform = `translateX(-${ti * (card.offsetWidth + 18)}px)`;
  $("#testiDots").innerHTML = Array.from({ length: maxT() + 1 }, (_, k) => `<button class="${k === ti ? "active" : ""}" data-k="${k}" aria-label="Slide ${k + 1}"></button>`).join("");
}
$("#tNext").onclick = () => goT(ti + 1);
$("#tPrev").onclick = () => goT(ti - 1);
$("#testiDots").onclick = e => { const b = e.target.closest("button"); if (b) goT(+b.dataset.k); };
let tAuto = setInterval(() => goT(ti + 1), 5000);
$(".testi-viewport").addEventListener("mouseenter", () => clearInterval(tAuto));
$(".testi-viewport").addEventListener("mouseleave", () => tAuto = setInterval(() => goT(ti + 1), 5000));
addEventListener("resize", () => goT(Math.min(ti, maxT())));
goT(0);

/* ====== FORM -> WHATSAPP ====== */
$("#quoteForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const msg = `Halo BB CCTV dan Komputer, saya ingin minta penawaran.\n\nNama: ${f.nama}\nNo. WA: ${f.wa}\nKebutuhan: ${f.layanan}\nLokasi: ${f.lokasi || "-"}\nPesan: ${f.pesan || "-"}`;
  window.open(waLink(msg), "_blank");
  toast("Membuka WhatsApp...");
});
$$("[data-wa]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); window.open(waLink(a.dataset.wa), "_blank"); }));

/* ====== TOAST & MISC ====== */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400); }
$("#year").textContent = new Date().getFullYear();
