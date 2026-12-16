"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { HeroCamera, LiveModal, Logo } from "./Hero";
import { fmt, waLink, PRODUCT_CATS, PRODUCTS, SERVICES, SVG, FEEDS, SPACES, PROJECTS, TIERS, DEFAULT_CCTV_CALC, TESTI, FAQ, BRANDS } from "@/lib/data";

const bg = url => (url ? { backgroundImage: `url("${url}")` } : undefined);
const pct = (v, min, max) => ({ "--p": ((v - min) / (max - min)) * 100 + "%" });
const WORDS = ["Rumah & Toko", "Kantor & Gudang", "Sekolah & Masjid", "Pantau dari HP"];

const CAT_ICON = { komputer: "pc", jaringan: "wifi", printer: "printer", runningtext: "ledtext", "jam-masjid": "masjid" };

function ProductMedia({ p, images }) {
  const url = images[`product.${p.id}`];
  if (url) return <img src={url} alt={p.name} loading="lazy" />;
  if (SVG[p.id]) return <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: SVG[p.id] }} />;
  return <Icon name={CAT_ICON[p.cat] || "cctv"} />;
}

function Counter({ end }) {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = t => { const k = Math.min((t - t0) / 1600, 1); setV(Math.floor(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [end]);
  return <b ref={ref}>{v.toLocaleString("id-ID")}</b>;
}

export default function Landing({ images, imageEntries, catalog }) {
  const products = catalog?.products || PRODUCTS;
  const tiersMap = catalog?.tiers || TIERS;
  const testimonials = catalog?.testimonials || TESTI;
  const cctvCalc = catalog?.cctvCalc || DEFAULT_CCTV_CALC;
  const spaces = useMemo(
    () =>
      SPACES.map((s) => ({
        ...s,
        label: imageEntries?.[`space.${s.key}`]?.title || s.label,
        desc: imageEntries?.[`space.${s.key}`]?.description || s.desc,
      })),
    [imageEntries]
  );
  const projects = useMemo(
    () =>
      (catalog?.projects || PROJECTS.map((p, i) => ({ id: String(i + 1), ...p }))).map((p) => ({
        ...p,
        title: p.title || imageEntries?.[`project.${p.id}`]?.title || "",
        place: p.place || imageEntries?.[`project.${p.id}`]?.description || "",
      })),
    [catalog?.projects, imageEntries]
  );
  /* ---------- global UI state ---------- */
  const [toastMsg, setToastMsg] = useState(""); const toastT = useRef();
  const toast = useCallback(m => { setToastMsg(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToastMsg(""), 2400); }, []);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("beranda");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [form, setForm] = useState({ nama: "", wa: "", layanan: "Pasang CCTV Baru", lokasi: "", pesan: "" });
  const namaRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(scrollY > 10);
      let cur = "beranda";
      document.querySelectorAll("main section[id], footer[id]").forEach(s => { if (scrollY + 120 >= s.offsetTop) cur = s.id; });
      setActive(cur === "penawaran" ? "kontak" : cur);
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
    const onKey = e => { if (e.key === "Escape") { setModal(null); setCartOpen(false); setSearchOpen(false); } };
    addEventListener("keydown", onKey);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("keydown", onKey); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 40);
  }, [searchOpen]);

  const prefill = (layanan, pesan) => {
    setForm(f => ({ ...f, layanan, pesan }));
    document.getElementById("penawaran").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => namaRef.current?.focus({ preventScroll: true }), 700);
    toast("Detail sudah diisi di form penawaran");
  };
  const openWa = msg => window.open(waLink(msg), "_blank");

  /* ---------- typing headline ---------- */
  const [typed, setTyped] = useState(WORDS[0]);
  useEffect(() => {
    let wi = 0, ci = WORDS[0].length, del = true, t;
    const type = () => {
      setTyped(WORDS[wi].slice(0, Math.max(ci, 0)));
      if (del) { ci--; if (ci < 0) { del = false; wi = (wi + 1) % WORDS.length; ci = 0; } }
      else { ci++; if (ci > WORDS[wi].length) { del = true; t = setTimeout(type, 2200); return; } }
      t = setTimeout(type, del ? 40 : 80);
    };
    t = setTimeout(type, 2500);
    return () => clearTimeout(t);
  }, []);

  /* ---------- live feeds ---------- */
  const [now, setNow] = useState(null);
  const [motionFeed, setMotionFeed] = useState(0);
  useEffect(() => {
    setNow(new Date());
    const a = setInterval(() => setNow(new Date()), 1000);
    const b = setInterval(() => setMotionFeed(Math.floor(Math.random() * 4)), 3000);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);
  const feeds = FEEDS.map((name, i) => ({
    name: imageEntries?.[`feed.${i + 1}`]?.title || name,
    url: images[`feed.${i + 1}`],
  }));

  /* ---------- products & search ---------- */
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const list = useMemo(() => {
    const q = query.toLowerCase().trim();
    return products.filter(p => (filter === "all" || p.cat === filter) && (!q || `${p.name} ${p.desc} ${p.cat}`.toLowerCase().includes(q)));
  }, [filter, query, products]);

  /* ---------- cart ---------- */
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [added, setAdded] = useState(null);
  useEffect(() => { try { setCart(JSON.parse(localStorage.getItem("bb-cart") || "{}")); } catch {} }, []);
  const updateCart = fn => setCart(c => { const n = fn({ ...c }); localStorage.setItem("bb-cart", JSON.stringify(n)); return n; });
  const addToCart = p => {
    updateCart(c => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }));
    setBump(b => b + 1); setAdded(p.id); setTimeout(() => setAdded(null), 1200);
    toast(`${p.name} ditambahkan ke keranjang`);
  };
  const changeQty = (id, d) => updateCart(c => { c[id] = (c[id] || 0) + d; if (c[id] <= 0) delete c[id]; return c; });
  const cartItems = Object.entries(cart).map(([id, q]) => ({ p: products.find(x => x.id === id), q })).filter(x => x.p);
  const cartCount = cartItems.reduce((s, x) => s + x.q, 0);
  const cartTotal = cartItems.reduce((s, x) => s + x.q * x.p.price, 0);
  const checkout = () => {
    if (!cartItems.length) return toast("Keranjang masih kosong");
    openWa(`Halo BB CCTV dan Komputer, saya mau pesan:\n${cartItems.map(x => `- ${x.p.name} x${x.q} (${fmt(x.p.price * x.q)})`).join("\n")}\n\nTotal estimasi: ${fmt(cartTotal)}`);
  };

  /* ---------- spaces ---------- */
  const [space, setSpace] = useState(0);
  const [spaceAuto, setSpaceAuto] = useState(true);
  useEffect(() => { if (!spaceAuto) return; const t = setInterval(() => setSpace(s => (s + 1) % spaces.length), 6000); return () => clearInterval(t); }, [spaceAuto, spaces.length]);
  useEffect(() => { spaces.forEach(s => { const url = images[`space.${s.key}`]; if (url) { const im = new Image(); im.src = url; } }); }, [images, spaces]);
  const sp = spaces[space] || spaces[0];

  /* ---------- PC builder ---------- */
  const [use, setUse] = useState("office");
  const [budget, setBudget] = useState(6000000);
  const tiers = tiersMap[use];
  const spec = (tiers.find(t => t.max == null || budget <= t.max) || tiers[tiers.length - 1]).parts;
  const specTotal = spec.reduce((s, p) => s + p[2], 0);
  const USE_LABEL = { office: "Kantor", desain: "Desain", gaming: "Gaming" };

  /* ---------- CCTV calculator ---------- */
  const [cam, setCam] = useState({ n: 4, res: 2, type: "analog", brand: "auto", days: 14, monitor: false, ups: false });
  const calc = useMemo(() => {
    const { n, res, type, brand, days } = cam;
    const brandInfo = cctvCalc.brands.find((b) => b.key === brand) || cctvCalc.brands[0];
    const ch = n <= 4 ? 4 : n <= 8 ? 8 : n <= 16 ? 16 : 32;
    const recorder = type === "wifi" ? 0 : cctvCalc.recorder[ch] * (type === "ip" ? cctvCalc.ipRecorderMultiplier : 1);
    const needTB = Math.max(1, Math.ceil((n * { 2: 20, 4: 35, 8: 65 }[res] * days) / 1000));
    const hdd = type === "wifi" ? n * cctvCalc.microSdPerCam : needTB * cctvCalc.hddPerTB;
    const hardware = Math.round((cctvCalc.camPrice[type][res] * n + recorder) * brandInfo.factor);
    const cableCost = n * (type === "wifi" ? cctvCalc.cableWifiPerCam : cctvCalc.cablePerCam);
    const total =
      hardware +
      hdd +
      cableCost +
      n * cctvCalc.installPerCam +
      cctvCalc.setupFee +
      (cam.monitor ? cctvCalc.monitorPrice : 0) +
      (cam.ups ? cctvCalc.upsPrice : 0);
    const brandLabel = brand === "auto" ? "Rekomendasi Teknisi" : brandInfo.label;
    const note = `Merk ${brandLabel} • ` + (type === "wifi" ? "Termasuk MicroSD 128GB per kamera" : `Termasuk ${ch}CH recorder + HDD ${needTB}TB`);
    return { total, needTB, note, brandLabel };
  }, [cam, cctvCalc]);

  /* ---------- testimonials ---------- */
  const [ti, setTi] = useState(0);
  const [perView, setPerView] = useState(3);
  const [cardW, setCardW] = useState(0);
  const [tPaused, setTPaused] = useState(false);
  const trackRef = useRef(null);
  useEffect(() => {
    const r = () => { setPerView(innerWidth <= 640 ? 1 : innerWidth <= 960 ? 2 : 3); setCardW(trackRef.current?.children[0]?.offsetWidth || 0); };
    r(); addEventListener("resize", r); return () => removeEventListener("resize", r);
  }, []);
  const maxT = Math.max(0, testimonials.length - perView);
  const goT = useCallback(i => setTi(((i % (maxT + 1)) + maxT + 1) % (maxT + 1)), [maxT]);
  useEffect(() => { if (tPaused) return; const t = setInterval(() => setTi(x => (x + 1) % (maxT + 1)), 5000); return () => clearInterval(t); }, [tPaused, maxT]);

  const submitQuote = e => {
    e.preventDefault();
    openWa(`Halo BB CCTV dan Komputer, saya ingin minta penawaran.\n\nNama: ${form.nama}\nNo. WA: ${form.wa}\nKebutuhan: ${form.layanan}\nLokasi: ${form.lokasi || "-"}\nPesan: ${form.pesan || "-"}`);
    toast("Membuka WhatsApp...");
  };

  const navItems = [["beranda", "Beranda"], ["layanan", "Layanan"], ["produk", "Produk"], ["solusi", "Solusi"], ["komputer", "Komputer"], ["kalkulator", "Kalkulator"], ["kontak", "Kontak"]];

  return (
    <>
      {/* TOP BAR */}
      <div className="topbar">
        <div className="container topbar-inner">
          <span className="hide-sm" />
          <p className="topbar-promo"><Icon name="star" /> Promo Desember: <b>Gratis survei lokasi</b> &amp; diskon pasang CCTV s/d 15% <a href="#penawaran" className="pill">Klaim Promo →</a></p>
          <div className="topbar-links hide-sm"><a href="#kontak"><Icon name="pin" /> Area Layanan</a><a href="#faq">Bantuan</a></div>
        </div>
      </div>

      {/* NAVBAR */}
      <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
        <div className="container nav-inner">
          <Logo url={images.logo} />
          <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
            {navItems.map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? "active" : ""} onClick={() => setMenuOpen(false)}>{label}</a>)}
          </nav>
          <div className="nav-actions">
            <button type="button" className="icon-btn" aria-label="Cari produk" title="Cari produk" onClick={() => setSearchOpen(true)}>
              <Icon name="search" />
            </button>
            <button className="cart-btn" aria-label="Keranjang" onClick={() => setCartOpen(true)}>
              <Icon name="cart" /><span key={bump} className={`cart-count ${bump ? "bump" : ""}`}>{cartCount}</span>
            </button>
            <a href="#penawaran" className="btn btn-primary btn-sm hide-sm hide-md">Minta Penawaran <span>→</span></a>
            <button className={`burger ${menuOpen ? "open" : ""}`} aria-label="Menu" onClick={() => setMenuOpen(o => !o)}><span /><span /><span /></button>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="hero" id="beranda">
          <div className="hero-bg" style={{ "--hero-img": images["hero.bg"] ? `url("${images["hero.bg"]}")` : "none" }} />
          <div className="container hero-inner">
            <div className="hero-copy reveal">
              <p className="eyebrow">SPESIALIS CCTV &amp; KEAMANAN — CILACAP</p>
              <h1>Jual &amp; Pasang CCTV<br />untuk <span className="accent">{typed}</span></h1>
              <p className="lead">Pantau rumah dan usaha dari HP, siang maupun malam. Kami tangani survei, pemasangan, setting, hingga servis CCTV, dengan garansi resmi.</p>
              <div className="hero-also">
                <small>Juga melayani:</small>
                {SERVICES.filter(x => !x.main).map(x => <a key={x.name} href="#layanan"><Icon name={x.icon} />{x.name}</a>)}
              </div>
              <div className="hero-cta">
                <a href="#penawaran" className="btn btn-primary">Survei Lokasi Gratis <span>→</span></a>
                <button className="btn btn-ghost" onClick={() => setModal(0)}><span className="play">▶</span> Lihat Demo Live View</button>
              </div>
              <div className="hero-badges">
                {[["shield", "Produk", "Original"], ["gear", "Teknisi", "Profesional"], ["headset", "Support", "24/7"], ["warranty", "Garansi", "1–3 Tahun"]].map(([i, a, b]) => <div key={i}><Icon name={i} /><span>{a}<br />{b}</span></div>)}
              </div>
            </div>
            <div className="hero-visual reveal delay-1">
              <p className="script">Aman Hari Ini,<br />Tenang Esok Hari</p>
              <HeroCamera />
              <div className="phone">
                <div className="phone-notch" />
                <div className="phone-head"><span>BB View</span><span className="live"><i />LIVE</span></div>
                <div className="feeds">
                  {feeds.map((f, i) => (
                    <button key={i} className={`feed ${motionFeed === i ? "motion" : ""}`} style={{ "--img": f.url ? `url("${f.url}")` : "none" }} onClick={() => setModal(i)}>
                      <span>{f.name}</span><time suppressHydrationWarning>{now?.toLocaleTimeString("id-ID", { hour12: false })}</time>
                    </button>
                  ))}
                </div>
                <div className="phone-foot"><span>4 Kamera Online</span><span className="ok">● Aman</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* BRANDS */}
        <section className="brands">
          <div className="container brands-inner">
            <div className="brands-track-wrap">
              <p className="eyebrow small">DEALER &amp; MITRA RESMI BRAND TERNAMA</p>
              <div className="marquee"><div className="marquee-track">
                {[...BRANDS, ...BRANDS].map(([c, n], i) => <span key={i} className={`b ${c}`}>{n}</span>)}
              </div></div>
            </div>
            <div className="brand-perks">
              <div><Icon name="shield" />Produk<br />Asli</div>
              <div><Icon name="tag" />Harga<br />Terbaik</div>
              <div><Icon name="headset" />Support<br />Ahli</div>
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section className="section services" id="layanan">
          <div className="container">
            <div className="section-head reveal">
              <div><p className="eyebrow small">LAYANAN LENGKAP KAMI</p><h2 className="serif">CCTV, Komputer &amp; Perangkat Elektronik</h2></div>
              <p className="muted">Satu tempat untuk kebutuhan keamanan, IT, dan perangkat digital rumah, usaha, sekolah, hingga masjid.</p>
            </div>
            <div className="svc-grid">
              {SERVICES.map(x => (
                <div key={x.name} className={`svc reveal ${x.main ? "main" : ""}`}>
                  <span className="svc-ic"><Icon name={x.icon} /></span>
                  <h3>{x.name}</h3>
                  <p>{x.desc}</p>
                  <button className="svc-link" onClick={() => prefill(x.form, `Halo, saya ingin tanya layanan ${x.name}.`)}>Tanya layanan ini →</button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRODUCTS */}
        <section className="section products" id="produk">
          <div className="container">
            <div className="section-head reveal">
              <div><p className="eyebrow small">PRODUK KAMI</p><h2 className="serif">Jelajahi Produk Keamanan &amp; Komputer</h2></div>
              <div className="tabs">
                {[["all", "Semua"], ...PRODUCT_CATS].map(([f, l]) =>
                  <button key={f} className={`tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{l}</button>)}
              </div>
            </div>
            {query.trim() && <p className="search-info">Hasil pencarian &quot;<b>{query}</b>&quot;: {list.length} produk <button onClick={() => setQuery("")}>Hapus</button></p>}
            <div className="product-grid" key={filter + query}>
              {list.length ? list.map((p, i) => (
                <article className="card" key={p.id} style={{ animationDelay: `${i * 40}ms` }}>
                  {p.badge && <span className={`badge ${p.badge === "Custom" ? "dark" : ""}`}>{p.badge}</span>}
                  <div className="card-img"><ProductMedia p={p} images={images} /></div>
                  <h4>{p.name}</h4>
                  <p>{p.desc}</p>
                  <div className="card-foot">
                    <div className="price"><small>mulai dari</small>{fmt(p.price)}</div>
                    <button className={`add ${added === p.id ? "added" : ""}`} aria-label={`Tambah ${p.name}`} onClick={() => addToCart(p)}>{added === p.id ? "✓" : "+"}</button>
                  </div>
                </article>
              )) : <div className="empty">Produk &quot;<b>{query}</b>&quot; tidak ditemukan. Coba kata kunci lain atau <a href="#penawaran" style={{ color: "var(--primary)" }}>tanya kami</a>.</div>}
            </div>
          </div>
        </section>

        {/* SPACES */}
        <section className="spaces" id="solusi">
          <div className="spaces-main" style={bg(images[`space.${sp.key}`])}>
            <div className="spaces-overlay" />
            <div className="spaces-content">
              <h2 className="caps">SOLUSI KEAMANAN &amp; IT<br />UNTUK SETIAP TEMPAT</h2>
              <div className="space-tabs">
                {spaces.map((s, i) => <button key={s.key} className={`space-tab ${i === space ? "active" : ""}`} onClick={() => { setSpace(i); setSpaceAuto(false); }}><span><Icon name={s.key} /></span>{s.label}</button>)}
              </div>
              <p className="space-desc" key={sp.key}>{sp.desc}</p>
              <ul className="space-pack" key={sp.key + "p"}>{sp.pack.map((p, k) => <li key={p} style={{ animationDelay: `${k * 70}ms` }}>✓ {p}</li>)}</ul>
              <button className="btn btn-primary btn-sm" onClick={() => prefill("Pasang CCTV Baru", `Saya tertarik paket ${sp.label}: ${sp.pack.join(", ")}.`)}>Paket {sp.label} <span>→</span></button>
            </div>
          </div>
          <aside className="spaces-side">
            {[["#penawaran", "pin", "Survei Lokasi &", "Konsultasi Gratis"], ["#kalkulator", "wrench", "Solusi Custom", "Sesuai Kebutuhan"], ["#komputer", "pc", "Instalasi oleh", "Teknisi Bersertifikat"], ["#kontak", "clock", "Layanan Purna Jual", "24/7"]].map(([h, i, a, b]) =>
              <a key={h} href={h} className="side-item"><Icon name={i} /><span>{a}<br />{b}</span><i>›</i></a>)}
          </aside>
        </section>

        {/* FEATURES */}
        <section className="features">
          <div className="container features-inner">
            <div className="feat"><b className="hd">4K</b><div><h4>Kualitas Ultra HD</h4><p>Gambar tajam hingga 8MP</p></div></div>
            {[["moon", "Night Vision", "Jelas siang & malam"], ["mobile", "Pantau dari HP", "Lihat di mana saja"], ["cloud", "Cloud & Lokal", "Rekaman tersimpan aman"], ["bell", "Deteksi Gerak", "Notifikasi instan"], ["pc", "Servis Komputer", "Cepat & bergaransi"]].map(([i, h, p]) =>
              <div className="feat" key={h}><Icon name={i} /><div><h4>{h}</h4><p>{p}</p></div></div>)}
          </div>
        </section>

        {/* COMPUTER */}
        <section className="section computer" id="komputer">
          <div className="container comp-grid">
            <div className="comp-left reveal">
              <p className="eyebrow small">LAYANAN KOMPUTER &amp; IT</p>
              <h2 className="serif">Komputer Bermasalah?<br />Serahkan ke Ahlinya.</h2>
              <p className="muted">Dari servis laptop mati total sampai rakit PC gaming impian — kami tangani dengan teknisi berpengalaman, spare part original, dan garansi servis.</p>
              <div className="service-list">
                {[["wrench", "Servis Laptop & PC", "Mati total, lemot, layar rusak, keyboard, engsel."], ["pc", "Rakit PC Custom", "Office, desain, editing, hingga gaming."], ["bolt", "Upgrade SSD & RAM", "Laptop lama jadi ngebut kembali."], ["disc", "Instal Ulang & Software", "Windows, Office, antivirus, driver."], ["wifi", "Jaringan LAN & WiFi", "Setting router, mikrotik, kabel LAN."], ["building", "Maintenance Kantor", "Kontrak perawatan IT bulanan."]].map(([i, h, p]) =>
                  <div className="service" key={h}><span><Icon name={i} /></span><div><h4>{h}</h4><p>{p}</p></div></div>)}
              </div>
            </div>
            <div className="builder reveal delay-1">
              <div className="builder-head"><h3><Icon name="chip" /> Rekomendasi Rakit PC</h3><p>Pilih kebutuhan &amp; budget, kami sarankan spesifikasinya.</p></div>
              <div className="seg">
                {[["office", "brief"], ["desain", "pen"], ["gaming", "game"]].map(([u, i]) =>
                  <button key={u} className={use === u ? "active" : ""} onClick={() => { setUse(u); if (u !== "office" && budget < 9000000) setBudget(u === "gaming" ? 11000000 : 10000000); }}><Icon name={i} /> {USE_LABEL[u]}</button>)}
              </div>
              <label className="range-label">Budget: <b>{fmt(budget)}</b></label>
              <input type="range" min={4000000} max={25000000} step={500000} value={budget} style={pct(budget, 4000000, 25000000)} onChange={e => setBudget(+e.target.value)} />
              <ul className="spec" key={use + spec[0][1]}>
                {spec.map((p, i) => <li key={p[0]} style={{ animationDelay: `${i * 50}ms` }}><div><small>{p[0]}</small>{p[1]}</div><em>{fmt(p[2])}</em></li>)}
              </ul>
              <div className="builder-foot">
                <div><small>Estimasi total</small><b>{fmt(specTotal)}</b></div>
                <button className="btn btn-primary btn-sm" onClick={() => prefill("Rakit PC Custom", `Saya ingin rakit PC (${USE_LABEL[use]}):\n${spec.map(p => `- ${p[0]}: ${p[1]}`).join("\n")}\nEstimasi: ${fmt(specTotal)}`)}>Pesan Rakitan Ini →</button>
              </div>
            </div>
          </div>
        </section>

        {/* CALCULATOR */}
        <section className="section calc" id="kalkulator" style={{ "--calc-img": images["calc.bg"] ? `url("${images["calc.bg"]}")` : "none" }}>
          <div className="container calc-grid">
            <div className="calc-copy reveal">
              <p className="eyebrow small light">KALKULATOR PAKET CCTV</p>
              <h2 className="serif light">Hitung Estimasi Biaya<br />Pasang CCTV Anda</h2>
              <p>Atur jumlah kamera, resolusi, dan lama penyimpanan. Harga sudah termasuk DVR/NVR, HDD, kabel, dan jasa instalasi standar.</p>
              <div className="stats">
                {[[1250, "Titik CCTV Terpasang"], [870, "PC & Laptop Diservis"], [520, "Pelanggan Puas"], [8, "Tahun Pengalaman"]].map(([n, l]) => <div key={l}><Counter end={n} /><span>{l}</span></div>)}
              </div>
            </div>
            <div className="calc-card reveal delay-1">
              <div className="calc-row"><label>Jumlah Kamera <b>{cam.n}</b></label>
                <input type="range" min={1} max={32} value={cam.n} style={pct(cam.n, 1, 32)} onChange={e => setCam(c => ({ ...c, n: +e.target.value }))} /></div>
              <div className="calc-row"><label>Resolusi</label>
                <div className="seg small">{[[2, "2MP HD"], [4, "4MP 2K"], [8, "8MP 4K"]].map(([r, l]) => <button key={r} className={cam.res === r ? "active" : ""} onClick={() => setCam(c => ({ ...c, res: r }))}>{l}</button>)}</div></div>
              <div className="calc-row"><label>Tipe Kamera</label>
                <div className="seg small">{[["analog", "Analog"], ["ip", "IP Cam"], ["wifi", "WiFi"]].map(([t, l]) => <button key={t} className={cam.type === t ? "active" : ""} onClick={() => setCam(c => ({ ...c, type: t }))}>{l}</button>)}</div></div>
              <div className="calc-row"><label>Merk CCTV</label>
                <div className="seg small brands">{cctvCalc.brands.map((b) => <button key={b.key} className={cam.brand === b.key ? "active" : ""} onClick={() => setCam(c => ({ ...c, brand: b.key }))}>{b.label}</button>)}</div></div>
              <div className="calc-row"><label>Penyimpanan Rekaman <b>{cam.days} hari</b></label>
                <input type="range" min={7} max={60} value={cam.days} style={pct(cam.days, 7, 60)} onChange={e => setCam(c => ({ ...c, days: +e.target.value }))} /></div>
              <div className="calc-row toggles">
                <label className="check"><input type="checkbox" checked={cam.monitor} onChange={e => setCam(c => ({ ...c, monitor: e.target.checked }))} /> <span>Tambah Monitor 22&quot;</span></label>
                <label className="check"><input type="checkbox" checked={cam.ups} onChange={e => setCam(c => ({ ...c, ups: e.target.checked }))} /> <span>Tambah UPS</span></label>
              </div>
              <div className="calc-result">
                <div><small>Estimasi Biaya</small><b>{fmt(calc.total)}</b><span className="muted-sm">{calc.note}</span></div>
                <button className="btn btn-primary" onClick={() => prefill("Pasang CCTV Baru", `Paket CCTV: ${cam.n} kamera ${cam.res}MP (${cam.type.toUpperCase()}), merk ${calc.brandLabel}, simpan ${cam.days} hari, HDD ${calc.needTB}TB.${cam.monitor ? " + Monitor" : ""}${cam.ups ? " + UPS" : ""}\nEstimasi kalkulator: ${fmt(calc.total)}`)}>Ajukan Penawaran →</button>
              </div>
            </div>
          </div>
        </section>

        {/* PROJECTS */}
        <section className="section projects" id="proyek">
          <div className="container proj-grid">
            <div className="proj-copy reveal">
              <p className="eyebrow small">PROYEK TERPASANG</p>
              <h2 className="serif">Dipercaya Rumah,<br />Toko &amp; Perusahaan</h2>
              <p className="muted">Dari rumah tinggal hingga gudang besar dan lab komputer sekolah — kami hadir dengan solusi yang andal.</p>
              <a href="#kontak" className="btn btn-primary btn-sm">Lihat Studi Kasus →</a>
            </div>
            <div className="proj-cards">
              {projects.map((p, i) => (
                <article key={p.id || p.title + i} className={`proj reveal ${i ? `delay-${i % 4}` : ""}`}>
                  <div className="proj-img" style={bg(images[`project.${p.id}`])}><span className="tag">{p.tag}</span></div>
                  <div className="proj-body"><div><h4>{p.title}</h4><p>{p.place}</p></div><i>→</i></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="section testi">
          <div className="container testi-grid">
            <div className="reveal">
              <p className="eyebrow small orange">APA KATA PELANGGAN</p>
              <h2 className="serif">Pelanggan Nyata.<br />Rasa Aman Nyata.</h2>
              <div className="testi-nav"><button aria-label="Sebelumnya" onClick={() => goT(ti - 1)}>←</button><button aria-label="Berikutnya" onClick={() => goT(ti + 1)}>→</button></div>
            </div>
            <div className="testi-viewport" onMouseEnter={() => setTPaused(true)} onMouseLeave={() => setTPaused(false)}>
              <div className="testi-track" ref={trackRef} style={{ transform: `translateX(-${ti * (cardW + 18)}px)` }}>
                {testimonials.map(t => (
                  <div className="t-card" key={t.id || t.n}><q>{t.q}</q>
                    <div className="t-who"><span className="avatar" style={{ background: t.c }}>{t.n.split(" ").map(w => w[0]).slice(0, 2).join("")}</span><div><b>{t.n}</b><small>{t.r}</small></div><span className="stars">★★★★★</span></div>
                  </div>
                ))}
              </div>
              <div className="dots">{Array.from({ length: maxT + 1 }, (_, k) => <button key={k} className={k === ti ? "active" : ""} aria-label={`Slide ${k + 1}`} onClick={() => goT(k)} />)}</div>
            </div>
          </div>
        </section>

        {/* FAQ + FORM */}
        <section className="section quote" id="penawaran">
          <div className="container quote-grid">
            <div className="faq reveal" id="faq">
              <p className="eyebrow small">PERTANYAAN UMUM</p>
              <h2 className="serif">FAQ</h2>
              {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
            </div>
            <form className="quote-form reveal delay-1" onSubmit={submitQuote}>
              <h3>Minta Penawaran Gratis</h3>
              <p className="muted">Isi form, kami balas via WhatsApp dalam hitungan menit.</p>
              <div className="field-row">
                <label>Nama<input ref={namaRef} required placeholder="Nama lengkap" value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} /></label>
                <label>No. WhatsApp<input required placeholder="08xxxxxxxxxx" inputMode="tel" value={form.wa} onChange={e => setForm({ ...form, wa: e.target.value })} /></label>
              </div>
              <label>Kebutuhan
                <select value={form.layanan} onChange={e => setForm({ ...form, layanan: e.target.value })}>
                  {["Pasang CCTV Baru", "Servis / Perbaikan CCTV", "Servis Laptop / PC", "Rakit PC Custom", "Printer", "Proyektor", "Running Text", "Jam Digital Masjid", "GPS Tracker", "Jaringan LAN / WiFi", "Beli Produk"].map(o => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label>Alamat / Lokasi<input placeholder="Kota / kecamatan" value={form.lokasi} onChange={e => setForm({ ...form, lokasi: e.target.value })} /></label>
              <label>Pesan<textarea rows={3} placeholder="Ceritakan kebutuhan Anda..." value={form.pesan} onChange={e => setForm({ ...form, pesan: e.target.value })} /></label>
              <button className="btn btn-primary full" type="submit">Kirim via WhatsApp →</button>
            </form>
          </div>
        </section>

        {/* CTA */}
        <section className="cta-band">
          <div className="container cta-inner">
            {images["cta.image"] && <img src={images["cta.image"]} alt="" className="cta-img" />}
            <div className="cta-text"><h3>Mari Wujudkan Rasa Aman Bersama</h3><p>Konsultasi gratis &amp; solusi keamanan serta IT yang disesuaikan untuk rumah dan bisnis Anda.</p></div>
            <div className="cta-actions">
              <a href="#penawaran" className="btn btn-primary">Minta Penawaran →</a>
              <button className="btn btn-outline" onClick={() => openWa("Halo BB CCTV dan Komputer, saya ingin konsultasi.")}><Icon name="phone" /> Hubungi Kami</button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer" id="kontak">
        <div className="container footer-grid">
          <div>
            <Logo url={images.logo} />
            <p className="muted">Keamanan Anda, Prioritas Kami.</p>
            <div className="socials"><a href="#" aria-label="Instagram">IG</a><a href="#" aria-label="Facebook">f</a><a href="#" aria-label="YouTube">▶</a><a href="#" aria-label="TikTok">♪</a></div>
          </div>
          <div><h5>Menu</h5>{navItems.slice(0, 6).map(([id, l]) => <a key={id} href={`#${id}`}>{l === "Komputer" ? "Layanan Komputer" : l}</a>)}</div>
          <div><h5>Produk</h5>{[["cctv", "Kamera CCTV"], ["cctv", "DVR & NVR"], ["komputer", "Laptop & PC"], ["komputer", "Printer"], ["jaringan", "Jaringan"]].map(([f, l]) => <a key={l} href="#produk" onClick={() => setFilter(f)}>{l}</a>)}</div>
          <div><h5>Bantuan</h5><a href="#faq">FAQ</a><a href="#faq">Garansi</a><a href="#penawaran">Jadwal Survei</a><a href="#penawaran">Request Servis</a></div>
          <div className="contact">
            <h5>Kontak</h5>
            <p><Icon name="pin" /> Jl. Tentara Pelajar, Tritih Kulon, Kec. Cilacap Utara, Kabupaten Cilacap, Jawa Tengah, Indonesia</p>
            <p><Icon name="phone" /> +62 857-4221-4801</p>
            <p><Icon name="mail" /> info@bbcctvkomputer.id</p>
            <p><Icon name="clock" /> Senin – Sabtu: 08.00 – 20.00</p>
          </div>
          <p className="script footer-script">Aman Rumahnya,<br />Lancar Usahanya</p>
        </div>
        <div className="container footer-bottom">
          <span suppressHydrationWarning>© {new Date().getFullYear()} BB CCTV &amp; Komputer. Semua hak dilindungi.</span>
          <span><a href="#">Kebijakan Privasi</a> · <a href="#">Syarat Layanan</a></span>
        </div>
      </footer>

      {/* CART DRAWER */}
      <div className={`overlay ${cartOpen ? "show" : ""}`} onClick={() => setCartOpen(false)} />
      <aside className={`drawer ${cartOpen ? "open" : ""}`} aria-hidden={!cartOpen}>
        <div className="drawer-head"><h3>Keranjang</h3><button aria-label="Tutup" onClick={() => setCartOpen(false)}>✕</button></div>
        <div className="drawer-body">
          {cartItems.length ? cartItems.map(({ p, q }) => (
            <div className="cart-item" key={p.id}>
              <div className="thumb"><ProductMedia p={p} images={images} /></div>
              <div className="info"><h5>{p.name}</h5><small>{fmt(p.price)}</small></div>
              <div className="qty"><button onClick={() => changeQty(p.id, -1)}>−</button><b>{q}</b><button onClick={() => changeQty(p.id, 1)}>+</button></div>
            </div>
          )) : <div className="cart-empty"><span><Icon name="cart" style={{ width: 54, height: 54 }} /></span>Keranjang masih kosong.<br />Yuk pilih produk!</div>}
        </div>
        <div className="drawer-foot">
          <div className="total"><span>Total</span><b>{fmt(cartTotal)}</b></div>
          <button className="btn btn-primary full" onClick={checkout}>Pesan via WhatsApp →</button>
        </div>
      </aside>

      <LiveModal index={modal} feeds={feeds} now={now} onChange={setModal} onClose={() => setModal(null)} />

      {searchOpen && (
        <div className="search-modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="search-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Cari produk">
            <form className="search-modal-form" onSubmit={e => {
              e.preventDefault();
              setFilter("all");
              setSearchOpen(false);
              document.getElementById("produk")?.scrollIntoView({ behavior: "smooth" });
            }}>
              <Icon name="search" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Cari CCTV, laptop, DVR, printer..."
              />
              {query && <button type="button" className="search-clear" onClick={() => setQuery("")}>Reset</button>}
              <button type="button" className="search-close" aria-label="Tutup" onClick={() => setSearchOpen(false)}>✕</button>
            </form>
            <div className="search-modal-results">
              {products
                .filter(p => !query.trim() || `${p.name} ${p.desc} ${p.cat}`.toLowerCase().includes(query.toLowerCase().trim()))
                .slice(0, 6)
                .map(p => (
                  <button
                    key={p.id}
                    type="button"
                    className="search-item"
                    onClick={() => {
                      setQuery(p.name);
                      setFilter("all");
                      setSearchOpen(false);
                      document.getElementById("produk")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <div>
                      <b>{p.name}</b>
                      <small>{p.desc}</small>
                    </div>
                    <span>{fmt(p.price)}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      <button className="wa-float" aria-label="WhatsApp" onClick={() => openWa("Halo BB CCTV dan Komputer, saya mau tanya-tanya.")}>
        <svg viewBox="0 0 32 32"><path fill="#fff" d="M16 3a13 13 0 00-11.2 19.6L3 29l6.6-1.7A13 13 0 1016 3zm0 23.6a10.6 10.6 0 01-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1116 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 01-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 00-.9.4 3.6 3.6 0 00-1.1 2.7 6.3 6.3 0 001.3 3.3 14.4 14.4 0 005.5 4.9c2 .9 2.8.9 3.9.8a3.3 3.3 0 002.1-1.5 2.7 2.7 0 00.2-1.5c-.1-.2-.3-.3-.6-.4z" /></svg>
      </button>
      <button className={`to-top ${scrolled && active !== "beranda" ? "show" : ""}`} aria-label="Kembali ke atas" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>↑</button>
      <div className={`toast ${toastMsg ? "show" : ""}`}>{toastMsg}</div>
    </>
  );
}
