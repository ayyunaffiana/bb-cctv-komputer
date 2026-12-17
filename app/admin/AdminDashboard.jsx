"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { fmt, PRODUCT_CATS, PRODUCTS, PROJECTS } from "@/lib/data";
import { IMAGE_SLOT_MAP } from "@/lib/imageSlots";
import {
  ALLOWED_ACCEPT,
  MAX_DESCRIPTION_LENGTH,
  MAX_DIMENSION,
  MAX_FILE_SIZE,
  MAX_TITLE_LENGTH,
  MIN_DIMENSION,
  formatBytes,
  validateImageFileMeta,
  validateTitleAndDescription,
} from "@/lib/imageValidation";

const RAKITAN_TAB = "Rekomendasi Rakitan";
const TESTI_TAB = "Testimoni";
const CALC_TAB = "Kalkulator CCTV";
const AVATAR_COLORS = [
  ["#f97316", "Oranye"],
  ["#0ea5e9", "Biru"],
  ["#22c55e", "Hijau"],
  ["#a855f7", "Ungu"],
  ["#ef4444", "Merah"],
  ["#eab308", "Kuning"],
];
const TIER_CATS = [
  { key: "office", label: "Kantor" },
  { key: "desain", label: "Desain" },
  { key: "gaming", label: "Gaming" },
];

function checkImageDimensions(file) {
  if (file.type === "image/svg+xml") return Promise.resolve(null);
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      URL.revokeObjectURL(objectUrl);
      if (w < MIN_DIMENSION || h < MIN_DIMENSION) {
        resolve(`Resolusi gambar terlalu kecil (${w}×${h} px). Minimal ${MIN_DIMENSION}×${MIN_DIMENSION} px.`);
      } else if (w > MAX_DIMENSION || h > MAX_DIMENSION) {
        resolve(`Resolusi gambar terlalu besar (${w}×${h} px). Maksimal ${MAX_DIMENSION}×${MAX_DIMENSION} px.`);
      } else {
        resolve(null);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve("File gambar rusak atau tidak dapat dibaca.");
    };
    img.src = objectUrl;
  });
}

function Slot({ slot, entry, product, project, onSaved, onCatalogSaved, toast }) {
  const isProduct = slot.key.startsWith("product.") && product;
  const isProject = slot.key.startsWith("project.") && project;
  const isCatalogItem = isProduct || isProject;
  const defaultProduct = isProduct ? PRODUCTS.find((p) => p.id === product.id) : null;
  const defaultProject = isProject && Number.isInteger(Number(project.id) - 1) ? PROJECTS[Number(project.id) - 1] : null;

  const url = entry?.url ?? slot.url;
  const defaultTitle = slot.title ?? "";
  const defaultDescription = slot.description ?? "";
  const savedTitle = entry?.title ?? defaultTitle;
  const savedDescription = entry?.description ?? defaultDescription;

  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [drag, setDrag] = useState(false);

  const [title, setTitle] = useState(isProduct ? product.name : isProject ? project.title : savedTitle);
  const [description, setDescription] = useState(isProduct ? product.desc : isProject ? project.place : savedDescription);
  const [price, setPrice] = useState(isProduct ? String(product.price) : "");
  const [cat, setCat] = useState(isProduct ? product.cat : "cctv");
  const [badge, setBadge] = useState(isProduct ? product.badge || "" : isProject ? project.tag || "" : "");

  const [errorMsg, setErrorMsg] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    if (isProduct) {
      setTitle(product.name);
      setDescription(product.desc);
      setPrice(String(product.price));
      setCat(product.cat || "cctv");
      setBadge(product.badge || "");
    } else if (isProject) {
      setTitle(project.title);
      setDescription(project.place);
      setBadge(project.tag || "");
    } else {
      setTitle(savedTitle);
      setDescription(savedDescription);
    }
  }, [
    isProduct,
    isProject,
    product?.name,
    product?.desc,
    product?.price,
    product?.cat,
    product?.badge,
    project?.title,
    project?.place,
    project?.tag,
    savedTitle,
    savedDescription,
  ]);

  const imgChanged = url !== slot.url || (!isCatalogItem && (savedTitle !== defaultTitle || savedDescription !== defaultDescription));
  const productChanged =
    isProduct &&
    defaultProduct &&
    (product.name !== defaultProduct.name ||
      product.desc !== defaultProduct.desc ||
      product.price !== defaultProduct.price ||
      product.cat !== defaultProduct.cat ||
      (product.badge || "") !== (defaultProduct.badge || ""));

  const projectChanged =
    isProject &&
    defaultProject &&
    (project.title !== defaultProject.title ||
      project.place !== defaultProject.place ||
      (project.tag || "") !== (defaultProject.tag || ""));

  const metaDirty = isProduct
    ? title.trim() !== product.name ||
      description.trim() !== product.desc ||
      Number(price) !== product.price ||
      cat !== product.cat ||
      badge.trim() !== (product.badge || "")
    : isProject
      ? title.trim() !== project.title ||
        description.trim() !== project.place ||
        badge.trim() !== (project.tag || "")
      : title.trim() !== savedTitle || description.trim() !== savedDescription;

  const displayLabel = isProduct
    ? product.name
    : isProject
      ? project.title
      : savedTitle
        ? slot.label.includes(" — ")
          ? `${slot.label.split(" — ")[0]} — ${savedTitle}`
          : savedTitle
        : slot.label;

  const fail = (message) => {
    setErrorMsg(message);
    toast(message, true);
  };

  const handle = async (r, successText) => {
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return fail(data.error || "Gagal menyimpan");
    setErrorMsg("");
    onSaved(data);
    toast(successText || `${slot.label} diperbarui`);
  };

  const upload = async (file) => {
    if (!file) return;
    setErrorMsg("");

    const metaErr = validateImageFileMeta(file);
    if (metaErr) return fail(metaErr);

    if (!isCatalogItem) {
      const textCheck = validateTitleAndDescription(title, description);
      if (textCheck.error) return fail(textCheck.error);
    }

    setBusy(true);
    const dimErr = await checkImageDimensions(file);
    if (dimErr) {
      setBusy(false);
      return fail(dimErr);
    }

    const fd = new FormData();
    fd.append("key", slot.key);
    fd.append("file", file);
    if (!isCatalogItem) {
      fd.append("title", title.trim());
      fd.append("description", description.trim());
    }
    handle(await fetch("/api/admin/upload", { method: "POST", body: fd }));
  };

  const put = async (u, includeMeta = true) => {
    setErrorMsg("");
    const payload = { key: slot.key, url: u };
    if (includeMeta && u !== null && !isCatalogItem) {
      const textCheck = validateTitleAndDescription(title, description);
      if (textCheck.error) return fail(textCheck.error);
      payload.title = textCheck.title;
      payload.description = textCheck.description;
    }
    setBusy(true);
    handle(
      await fetch("/api/admin/images", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
      u === null ? `${slot.label} dikembalikan ke default` : `${slot.label} diperbarui`
    );
  };

  const saveProductInfo = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const cleanName = title.trim();
    const cleanDesc = description.trim();
    const numPrice = Number(price);

    if (!cleanName) return fail("Title produk wajib diisi.");
    if (cleanName.length > MAX_TITLE_LENGTH) return fail(`Title maksimal ${MAX_TITLE_LENGTH} karakter.`);
    if (!cleanDesc) return fail("Deskripsi produk wajib diisi.");
    if (cleanDesc.length > MAX_DESCRIPTION_LENGTH) return fail(`Deskripsi maksimal ${MAX_DESCRIPTION_LENGTH} karakter.`);
    if (!Number.isFinite(numPrice) || numPrice < 0) return fail("Harga produk harus berupa angka >= 0.");

    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "product",
        id: product.id,
        name: cleanName,
        desc: cleanDesc,
        price: Math.round(numPrice),
        cat,
        badge: badge.trim(),
      }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return fail(data.error || "Gagal menyimpan produk");
    onCatalogSaved(data);
    toast(`Info produk ${cleanName} diperbarui`);
  };

  const deleteProduct = async () => {
    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "product_delete", id: product.id }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return fail(data.error || "Gagal menghapus produk");
    onCatalogSaved(data);
    toast(`Produk ${product.name} dihapus`);
  };

  const resetProductInfo = async () => {
    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "product", id: product.id, reset: true }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return fail(data.error || "Gagal mereset produk");
    onCatalogSaved(data);
    toast(`Info produk ${slot.label} dikembalikan ke default`);
  };

  const saveProjectInfo = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const cleanTitle = title.trim();
    const cleanPlace = description.trim();
    const cleanTag = badge.trim();

    if (!cleanTitle) return fail("Judul proyek wajib diisi.");
    if (cleanTitle.length > MAX_TITLE_LENGTH) return fail(`Judul maksimal ${MAX_TITLE_LENGTH} karakter.`);
    if (!cleanPlace) return fail("Lokasi / deskripsi proyek wajib diisi.");
    if (cleanPlace.length > 200) return fail("Lokasi / deskripsi maksimal 200 karakter.");
    if (cleanTag.length > 30) return fail("Tag proyek maksimal 30 karakter.");

    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "project",
        id: project.id,
        title: cleanTitle,
        place: cleanPlace,
        tag: cleanTag,
      }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return fail(data.error || "Gagal menyimpan proyek");
    onCatalogSaved(data);
    toast(`Proyek ${cleanTitle} diperbarui`);
  };

  const deleteProject = async () => {
    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "project_delete", id: project.id }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return fail(data.error || "Gagal menghapus proyek");
    onCatalogSaved(data);
    toast(`Proyek ${project.title} dihapus`);
  };

  const resetProjectInfo = async () => {
    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "project", id: project.id, reset: true }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return fail(data.error || "Gagal mereset proyek");
    onCatalogSaved(data);
    toast(`Proyek ${slot.label} dikembalikan ke default`);
  };

  const saveMetaOnly = async (e) => {
    e.preventDefault();
    if (isProduct) return saveProductInfo(e);
    if (isProject) return saveProjectInfo(e);
    await put(undefined, true);
  };

  return (
    <div
      className={`adm-slot ${drag ? "drag" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        upload(e.dataTransfer.files[0]);
      }}
    >
      <div
        className="adm-thumb"
        onClick={() => fileRef.current.click()}
        title="Klik atau seret gambar ke sini"
      >
        {url ? <img src={url} alt={title || slot.label} /> : <span className="adm-empty">Ilustrasi bawaan</span>}
        {busy && (
          <div className="adm-busy">
            <i />
          </div>
        )}
        <div className="adm-hover">
          <Icon name="upload" /> Ganti gambar
        </div>
      </div>

      <div className="adm-meta">
        <b>{displayLabel}</b>
        <span className={`adm-badge ${imgChanged || productChanged || projectChanged ? "on" : ""}`}>
          {imgChanged || productChanged || projectChanged ? "Diubah" : "Default"}
        </span>
      </div>

      <form className="adm-fields" onSubmit={saveMetaOnly}>
        <label className="adm-field">
          <span>{isProduct ? "Title Produk" : isProject ? "Judul Proyek" : "Title"}</span>
          <input
            type="text"
            placeholder={isProduct ? "Nama produk" : isProject ? "Contoh: Rumah Tinggal" : "Judul gambar (opsional)"}
            maxLength={MAX_TITLE_LENGTH}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={busy}
          />
        </label>
        <label className="adm-field">
          <span>{isProduct ? "Deskripsi Produk" : isProject ? "Lokasi / Deskripsi" : "Description"}</span>
          <textarea
            rows={2}
            placeholder={isProduct ? "Deskripsi singkat produk" : isProject ? "Contoh: Perumahan Citra Garden" : "Deskripsi gambar (opsional)"}
            maxLength={MAX_DESCRIPTION_LENGTH}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={busy}
          />
        </label>
        {isProject && (
          <label className="adm-field">
            <span>Tag (opsional)</span>
            <input
              type="text"
              maxLength={30}
              placeholder="Contoh: 8 CCTV"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              disabled={busy}
            />
          </label>
        )}
        {isProduct && (
          <>
            <div className="adm-prod-row">
              <label className="adm-field">
                <span>Harga (Rp)</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  placeholder="Contoh: 285000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  disabled={busy}
                />
              </label>
              <label className="adm-field">
                <span>Badge (opsional)</span>
                <input
                  type="text"
                  maxLength={24}
                  placeholder="Terlaris / Baru"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  disabled={busy}
                />
              </label>
            </div>
            <label className="adm-field">
              <span>Kategori</span>
              <select value={cat} onChange={(e) => setCat(e.target.value)} disabled={busy}>
                {PRODUCT_CATS.map(([val, lbl]) => (
                  <option key={val} value={val}>{lbl}</option>
                ))}
              </select>
            </label>
          </>
        )}
        {(metaDirty || productChanged || projectChanged || isCatalogItem) && (
          <div className="adm-info-actions">
            {metaDirty && (
              <button type="submit" className="adm-save-info" disabled={busy}>
                {isProduct ? "Simpan Produk" : isProject ? "Simpan Proyek" : "Simpan Title & Description"}
              </button>
            )}
            {(productChanged || projectChanged) && (
              <button
                type="button"
                className="adm-reset-info"
                onClick={isProduct ? resetProductInfo : resetProjectInfo}
                disabled={busy}
              >
                Reset Info
              </button>
            )}
            {isCatalogItem && (
              <button
                type="button"
                className="adm-del-btn"
                onClick={isProduct ? deleteProduct : deleteProject}
                disabled={busy}
              >
                Hapus
              </button>
            )}
          </div>
        )}
      </form>

      {errorMsg && <p className="adm-slot-err">{errorMsg}</p>}

      <div className="adm-actions">
        <button type="button" onClick={() => fileRef.current.click()} disabled={busy}>
          <Icon name="upload" /> Upload
        </button>
        <button type="button" onClick={() => setShowLink((s) => !s)} disabled={busy}>
          <Icon name="link" /> URL
        </button>
        <button
          type="button"
          onClick={() => put(null, false)}
          disabled={busy || !imgChanged}
          title="Kembalikan gambar ke default"
        >
          <Icon name="reset" /> Reset
        </button>
      </div>

      {showLink && (
        <form
          className="adm-link"
          onSubmit={(e) => {
            e.preventDefault();
            if (link.trim()) {
              put(link.trim(), true);
              setLink("");
              setShowLink(false);
            }
          }}
        >
          <input
            placeholder="https://..."
            value={link}
            onChange={(e) => setLink(e.target.value)}
            autoFocus
          />
          <button>Simpan</button>
        </form>
      )}

      <input
        ref={fileRef}
        type="file"
        accept={ALLOWED_ACCEPT}
        hidden
        onChange={(e) => {
          upload(e.target.files[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function TierCard({ category, tierIndex, tier, prevMax, onCatalogSaved, toast }) {
  const [parts, setParts] = useState(tier.parts);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    setParts(tier.parts);
  }, [tier.parts]);

  const total = parts.reduce((sum, p) => sum + (Number(p[2]) || 0), 0);
  const dirty = JSON.stringify(parts) !== JSON.stringify(tier.parts);

  const label = tier.max
    ? `Tier ${tierIndex + 1} (Budget ≤ ${fmt(tier.max)})`
    : `Tier ${tierIndex + 1} (Budget > ${fmt(prevMax || 0)})`;

  const updatePart = (idx, col, val) => {
    setParts((prev) =>
      prev.map((row, i) => (i === idx ? row.map((cell, c) => (c === col ? (col === 2 ? Number(val) : val) : cell)) : row))
    );
  };

  const saveTier = async (e) => {
    e.preventDefault();
    setErr("");
    for (let i = 0; i < parts.length; i++) {
      const [t, d, p] = parts[i];
      if (!String(t || "").trim()) return setErr(`Title komponen ke-${i + 1} wajib diisi.`);
      if (!String(d || "").trim()) return setErr(`Deskripsi komponen ke-${i + 1} wajib diisi.`);
      if (!Number.isFinite(Number(p)) || Number(p) < 0) return setErr(`Harga komponen ke-${i + 1} harus >= 0.`);
    }

    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "tier", category, tierIndex, parts }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      setErr(data.error || "Gagal menyimpan rakitan");
      return toast(data.error || "Gagal menyimpan rakitan", true);
    }
    onCatalogSaved(data);
    toast(`${label} diperbarui`);
  };

  const resetTier = async () => {
    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "tier", category, tierIndex, reset: true }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return toast(data.error || "Gagal mereset rakitan", true);
    setErr("");
    onCatalogSaved(data);
    toast(`${label} dikembalikan ke default`);
  };

  return (
    <form className="adm-tier" onSubmit={saveTier}>
      <div className="adm-tier-head">
        <b>{label}</b>
        <span>Total: <b>{fmt(total)}</b></span>
      </div>
      <div className="adm-tier-list">
        {parts.map((part, i) => (
          <div className="adm-tier-row" key={i}>
            <input
              type="text"
              placeholder="Komponen (Title)"
              maxLength={80}
              value={part[0]}
              onChange={(e) => updatePart(i, 0, e.target.value)}
              disabled={busy}
            />
            <input
              type="text"
              placeholder="Spesifikasi (Description)"
              maxLength={200}
              value={part[1]}
              onChange={(e) => updatePart(i, 1, e.target.value)}
              disabled={busy}
            />
            <input
              type="number"
              min={0}
              step={10000}
              placeholder="Harga (Rp)"
              value={part[2]}
              onChange={(e) => updatePart(i, 2, e.target.value)}
              disabled={busy}
            />
          </div>
        ))}
      </div>
      {err && <p className="adm-slot-err">{err}</p>}
      <div className="adm-tier-actions">
        <button type="submit" className="adm-save-info" disabled={busy || !dirty}>
          Simpan Rakitan
        </button>
        <button type="button" className="adm-reset-info" onClick={resetTier} disabled={busy}>
          Reset Default
        </button>
      </div>
    </form>
  );
}

function TestimonialItem({ item, onCatalogSaved, toast }) {
  const [n, setN] = useState(item.n);
  const [r, setR] = useState(item.r);
  const [q, setQ] = useState(item.q);
  const [c, setC] = useState(item.c || "#0ea5e9");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    setN(item.n);
    setR(item.r);
    setQ(item.q);
    setC(item.c || "#0ea5e9");
  }, [item.n, item.r, item.q, item.c]);

  const dirty = n.trim() !== item.n || r.trim() !== item.r || q.trim() !== item.q || c !== item.c;

  const save = async (e) => {
    e.preventDefault();
    setErr("");
    if (!n.trim()) return setErr("Nama pelanggan wajib diisi.");
    if (!r.trim()) return setErr("Peran / keterangan wajib diisi.");
    if (!q.trim()) return setErr("Isi testimoni wajib diisi.");

    setBusy(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "testimonial_update", id: item.id, n: n.trim(), r: r.trim(), q: q.trim(), c }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErr(data.error || "Gagal menyimpan testimoni");
      return toast(data.error || "Gagal menyimpan testimoni", true);
    }
    onCatalogSaved(data);
    toast(`Testimoni ${n.trim()} diperbarui`);
  };

  const remove = async () => {
    setBusy(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "testimonial_delete", id: item.id }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return toast(data.error || "Gagal menghapus testimoni", true);
    onCatalogSaved(data);
    toast(`Testimoni ${item.n} dihapus`);
  };

  return (
    <form className="adm-testi-card" onSubmit={save}>
      <div className="adm-testi-top">
        <span className="adm-avatar" style={{ background: c }}>
          {(n || "?").trim().split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
        </span>
        <div className="adm-testi-inputs">
          <input type="text" placeholder="Nama pelanggan" maxLength={60} value={n} onChange={(e) => setN(e.target.value)} disabled={busy} />
          <input type="text" placeholder="Peran / keterangan (mis. Pemilik Rumah)" maxLength={60} value={r} onChange={(e) => setR(e.target.value)} disabled={busy} />
        </div>
        <select className="adm-color-select" value={c} onChange={(e) => setC(e.target.value)} disabled={busy} title="Warna avatar">
          {AVATAR_COLORS.map(([hex, label]) => (
            <option key={hex} value={hex}>{label}</option>
          ))}
        </select>
      </div>
      <textarea rows={3} placeholder="Isi testimoni pelanggan" maxLength={300} value={q} onChange={(e) => setQ(e.target.value)} disabled={busy} />
      {err && <p className="adm-slot-err">{err}</p>}
      <div className="adm-tier-actions">
        <button type="submit" className="adm-save-info" disabled={busy || !dirty}>Simpan</button>
        <button type="button" className="adm-del-btn" onClick={remove} disabled={busy}>Hapus</button>
      </div>
    </form>
  );
}

function TestimonialManager({ testimonials, onCatalogSaved, toast }) {
  const [n, setN] = useState("");
  const [r, setR] = useState("");
  const [q, setQ] = useState("");
  const [c, setC] = useState("#f97316");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const add = async (e) => {
    e.preventDefault();
    setErr("");
    if (!n.trim()) return setErr("Nama pelanggan wajib diisi.");
    if (!r.trim()) return setErr("Peran / keterangan wajib diisi.");
    if (!q.trim()) return setErr("Isi testimoni wajib diisi.");

    setBusy(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "testimonial_add", n: n.trim(), r: r.trim(), q: q.trim(), c }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErr(data.error || "Gagal menambah testimoni");
      return toast(data.error || "Gagal menambah testimoni", true);
    }
    setN("");
    setR("");
    setQ("");
    onCatalogSaved(data);
    toast("Testimoni baru ditambahkan");
  };

  const resetAll = async () => {
    setBusy(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "testimonial_reset" }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return toast(data.error || "Gagal mereset testimoni", true);
    onCatalogSaved(data);
    toast("Testimoni dikembalikan ke default");
  };

  return (
    <div className="adm-testi-wrap">
      <form className="adm-testi-card adm-testi-new" onSubmit={add}>
        <div className="adm-tier-head">
          <b>Tambah Testimoni Baru</b>
          <button type="button" className="adm-reset-info" onClick={resetAll} disabled={busy}>
            Reset Default
          </button>
        </div>
        <div className="adm-testi-top">
          <div className="adm-testi-inputs">
            <input type="text" placeholder="Nama pelanggan (maks 60 karakter)" maxLength={60} value={n} onChange={(e) => setN(e.target.value)} disabled={busy} />
            <input type="text" placeholder="Peran / keterangan (mis. Pemilik Toko)" maxLength={60} value={r} onChange={(e) => setR(e.target.value)} disabled={busy} />
          </div>
          <select className="adm-color-select" value={c} onChange={(e) => setC(e.target.value)} disabled={busy} title="Warna avatar">
            {AVATAR_COLORS.map(([hex, label]) => (
              <option key={hex} value={hex}>{label}</option>
            ))}
          </select>
        </div>
        <textarea rows={2} placeholder="Isi testimoni pelanggan (maks 300 karakter)" maxLength={300} value={q} onChange={(e) => setQ(e.target.value)} disabled={busy} />
        {err && <p className="adm-slot-err">{err}</p>}
        <div className="adm-tier-actions">
          <button type="submit" className="adm-save-info" disabled={busy}>+ Tambah Testimoni</button>
        </div>
      </form>

      <div className="adm-testi-grid">
        {testimonials.map((item) => (
          <TestimonialItem key={item.id} item={item} onCatalogSaved={onCatalogSaved} toast={toast} />
        ))}
      </div>
    </div>
  );
}

function CctvCalcManager({ cctvCalc, onCatalogSaved, toast }) {
  const [form, setForm] = useState(cctvCalc);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    setForm(cctvCalc);
  }, [cctvCalc]);

  const dirty = JSON.stringify(form) !== JSON.stringify(cctvCalc);

  const setCamPrice = (type, res, val) => {
    setForm((prev) => ({
      ...prev,
      camPrice: {
        ...prev.camPrice,
        [type]: { ...prev.camPrice[type], [res]: Number(val) },
      },
    }));
  };

  const setRecorder = (ch, val) => {
    setForm((prev) => ({
      ...prev,
      recorder: { ...prev.recorder, [ch]: Number(val) },
    }));
  };

  const setBrandFactor = (key, val) => {
    setForm((prev) => ({
      ...prev,
      brands: prev.brands.map((b) => (b.key === key ? { ...b, factor: Number(val) } : b)),
    }));
  };

  const save = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "cctv_calc", cctvCalc: form }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErr(data.error || "Gagal menyimpan harga kalkulator");
      return toast(data.error || "Gagal menyimpan harga kalkulator", true);
    }
    onCatalogSaved(data);
    toast("Harga kalkulator CCTV diperbarui");
  };

  const resetAll = async () => {
    setBusy(true);
    const res = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "cctv_calc", reset: true }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return toast(data.error || "Gagal mereset harga kalkulator", true);
    setErr("");
    onCatalogSaved(data);
    toast("Harga kalkulator CCTV dikembalikan ke default");
  };

  return (
    <form className="adm-calc-wrap" onSubmit={save}>
      <div className="adm-tier">
        <div className="adm-tier-head">
          <b>Harga Kamera per Unit (Rp)</b>
          <button type="button" className="adm-reset-info" onClick={resetAll} disabled={busy}>
            Reset Default
          </button>
        </div>
        <div className="adm-calc-grid">
          {[
            ["analog", "Analog"],
            ["ip", "IP Cam"],
            ["wifi", "WiFi"],
          ].map(([type, label]) => (
            <div className="adm-calc-box" key={type}>
              <b>{label}</b>
              {[2, 4, 8].map((res) => (
                <label className="adm-field" key={res}>
                  <span>{res}MP</span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={form.camPrice[type][res]}
                    onChange={(e) => setCamPrice(type, res, e.target.value)}
                    disabled={busy}
                  />
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="adm-calc-cols">
        <div className="adm-tier">
          <b>Harga DVR / NVR (Rp)</b>
          <div className="adm-calc-fields">
            {[4, 8, 16, 32].map((ch) => (
              <label className="adm-field" key={ch}>
                <span>{ch} Channel</span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={form.recorder[ch]}
                  onChange={(e) => setRecorder(ch, e.target.value)}
                  disabled={busy}
                />
              </label>
            ))}
            <label className="adm-field">
              <span>Pengali NVR IP (mis. 1.3 = +30%)</span>
              <input
                type="number"
                min={0.1}
                max={5}
                step={0.05}
                value={form.ipRecorderMultiplier}
                onChange={(e) => setForm((p) => ({ ...p, ipRecorderMultiplier: Number(e.target.value) }))}
                disabled={busy}
              />
            </label>
          </div>
        </div>

        <div className="adm-tier">
          <b>Penyimpanan, Kabel, Jasa &amp; Tambahan (Rp)</b>
          <div className="adm-calc-fields">
            {[
              ["hddPerTB", "HDD per TB (Analog/IP)"],
              ["microSdPerCam", "MicroSD per Kamera (WiFi)"],
              ["cablePerCam", "Kabel per Kamera (Analog/IP)"],
              ["cableWifiPerCam", "Kabel/Adaptor per Kamera (WiFi)"],
              ["installPerCam", "Jasa Pasang per Kamera"],
              ["setupFee", "Biaya Setting Dasar"],
              ["monitorPrice", 'Tambah Monitor 22"'],
              ["upsPrice", "Tambah UPS"],
            ].map(([field, label]) => (
              <label className="adm-field" key={field}>
                <span>{label}</span>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={form[field]}
                  onChange={(e) => setForm((p) => ({ ...p, [field]: Number(e.target.value) }))}
                  disabled={busy}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="adm-tier">
          <b>Faktor Harga Merk (1 = standar, 1.08 = +8%, 0.95 = -5%)</b>
          <div className="adm-calc-fields">
            {form.brands.map((b) => (
              <label className="adm-field" key={b.key}>
                <span>{b.label}</span>
                <input
                  type="number"
                  min={0.1}
                  max={5}
                  step={0.01}
                  value={b.factor}
                  onChange={(e) => setBrandFactor(b.key, e.target.value)}
                  disabled={busy}
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {err && <p className="adm-slot-err">{err}</p>}
      <div className="adm-tier-actions">
        <button type="submit" className="adm-save-info" disabled={busy || !dirty}>
          Simpan Harga Kalkulator
        </button>
      </div>
    </form>
  );
}

function AddProductCard({ onCatalogSaved, onImagesSaved, toast }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [cat, setCat] = useState("cctv");
  const [badge, setBadge] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pickFile = async (picked) => {
    if (!picked) return;
    setErr("");
    const metaErr = validateImageFileMeta(picked);
    if (metaErr) {
      setErr(metaErr);
      return toast(metaErr, true);
    }
    const dimErr = await checkImageDimensions(picked);
    if (dimErr) {
      setErr(dimErr);
      return toast(dimErr, true);
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
    setImageUrl("");
  };

  const clearImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
    setImageUrl("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const add = async (e) => {
    e.preventDefault();
    setErr("");
    const cleanName = name.trim();
    const cleanDesc = desc.trim();
    const numPrice = Number(price);
    const cleanUrl = imageUrl.trim();

    if (!cleanName) return setErr("Title produk wajib diisi.");
    if (!cleanDesc) return setErr("Deskripsi produk wajib diisi.");
    if (price === "" || !Number.isFinite(numPrice) || numPrice < 0) return setErr("Harga produk wajib berupa angka >= 0.");
    if (!file && cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      return setErr("URL gambar harus diawali http:// atau https://");
    }

    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "product_add",
        name: cleanName,
        desc: cleanDesc,
        price: Math.round(numPrice),
        cat,
        badge: badge.trim(),
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      setBusy(false);
      setErr(data.error || "Gagal menambah produk");
      return toast(data.error || "Gagal menambah produk", true);
    }

    const newProduct = data?.products?.[0];
    if (newProduct && file) {
      const fd = new FormData();
      fd.append("key", `product.${newProduct.id}`);
      fd.append("file", file);
      const upRes = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const upData = await upRes.json().catch(() => ({}));
      if (upRes.ok) onImagesSaved(upData);
      else toast(upData.error || "Produk ditambah, tetapi upload gambar gagal", true);
    } else if (newProduct && cleanUrl) {
      const imgRes = await fetch("/api/admin/images", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: `product.${newProduct.id}`, url: cleanUrl }),
      });
      const imgData = await imgRes.json().catch(() => ({}));
      if (imgRes.ok) onImagesSaved(imgData);
      else toast(imgData.error || "Produk ditambah, tetapi simpan URL gambar gagal", true);
    }

    setBusy(false);
    setName("");
    setDesc("");
    setPrice("");
    setBadge("");
    clearImage();
    onCatalogSaved(data);
    toast(`Produk ${cleanName} ditambahkan`);
  };

  const resetProducts = async () => {
    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "product_reset" }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return toast(data.error || "Gagal mereset produk", true);
    onCatalogSaved(data);
    toast("Daftar produk dikembalikan ke default");
  };

  return (
    <form className="adm-testi-card adm-prod-new" onSubmit={add}>
      <div className="adm-tier-head">
        <b>Tambah Produk Baru</b>
        <button type="button" className="adm-reset-info" onClick={resetProducts} disabled={busy}>
          Reset Produk Default
        </button>
      </div>
      <div className="adm-prod-new-grid">
        <input type="text" placeholder="Title produk (maks 100 karakter)" maxLength={MAX_TITLE_LENGTH} value={name} onChange={(e) => setName(e.target.value)} disabled={busy} />
        <select value={cat} onChange={(e) => setCat(e.target.value)} disabled={busy}>
          {PRODUCT_CATS.map(([val, lbl]) => (
            <option key={val} value={val}>{lbl}</option>
          ))}
        </select>
        <input type="number" min={0} step={1000} placeholder="Harga (Rp)" value={price} onChange={(e) => setPrice(e.target.value)} disabled={busy} />
        <input type="text" placeholder="Badge (opsional)" maxLength={24} value={badge} onChange={(e) => setBadge(e.target.value)} disabled={busy} />
      </div>
      <textarea rows={2} placeholder="Deskripsi produk (maks 300 karakter)" maxLength={MAX_DESCRIPTION_LENGTH} value={desc} onChange={(e) => setDesc(e.target.value)} disabled={busy} />
      <div className="adm-prod-img-row">
        {(preview || imageUrl.trim()) && (
          <img
            src={preview || imageUrl.trim()}
            alt="Preview produk"
            className="adm-prod-preview"
          />
        )}
        <button type="button" className="adm-reset-info" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Icon name="upload" /> {file ? "Ganti File Gambar" : "Upload Gambar"}
        </button>
        <input
          type="url"
          placeholder="Atau tempel URL gambar (https://...)"
          value={imageUrl}
          onChange={(e) => {
            if (file) clearImage();
            setImageUrl(e.target.value);
          }}
          disabled={busy}
        />
        {(file || imageUrl) && (
          <button type="button" className="adm-del-btn" onClick={clearImage} disabled={busy}>
            Hapus Gambar
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept={ALLOWED_ACCEPT}
          hidden
          onChange={(e) => {
            pickFile(e.target.files[0]);
            e.target.value = "";
          }}
        />
      </div>
      {err && <p className="adm-slot-err">{err}</p>}
      <div className="adm-tier-actions">
        <button type="submit" className="adm-save-info" disabled={busy}>+ Tambah Produk</button>
      </div>
    </form>
  );
}

function AddProjectCard({ onCatalogSaved, onImagesSaved, toast }) {
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [tag, setTag] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pickFile = async (picked) => {
    if (!picked) return;
    setErr("");
    const metaErr = validateImageFileMeta(picked);
    if (metaErr) {
      setErr(metaErr);
      return toast(metaErr, true);
    }
    const dimErr = await checkImageDimensions(picked);
    if (dimErr) {
      setErr(dimErr);
      return toast(dimErr, true);
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
    setImageUrl("");
  };

  const clearImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
    setImageUrl("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const add = async (e) => {
    e.preventDefault();
    setErr("");
    const cleanTitle = title.trim();
    const cleanPlace = place.trim();
    const cleanTag = tag.trim();
    const cleanUrl = imageUrl.trim();

    if (!cleanTitle) return setErr("Judul proyek wajib diisi.");
    if (!cleanPlace) return setErr("Lokasi / deskripsi proyek wajib diisi.");
    if (!file && cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      return setErr("URL gambar harus diawali http:// atau https://");
    }

    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "project_add",
        title: cleanTitle,
        place: cleanPlace,
        tag: cleanTag,
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      setBusy(false);
      setErr(data.error || "Gagal menambah proyek");
      return toast(data.error || "Gagal menambah proyek", true);
    }

    const newProject = data?.projects?.[0];
    if (newProject && file) {
      const fd = new FormData();
      fd.append("key", `project.${newProject.id}`);
      fd.append("file", file);
      const upRes = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const upData = await upRes.json().catch(() => ({}));
      if (upRes.ok) onImagesSaved(upData);
      else toast(upData.error || "Proyek ditambah, tetapi upload gambar gagal", true);
    } else if (newProject && cleanUrl) {
      const imgRes = await fetch("/api/admin/images", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: `project.${newProject.id}`, url: cleanUrl }),
      });
      const imgData = await imgRes.json().catch(() => ({}));
      if (imgRes.ok) onImagesSaved(imgData);
      else toast(imgData.error || "Proyek ditambah, tetapi simpan URL gambar gagal", true);
    }

    setBusy(false);
    setTitle("");
    setPlace("");
    setTag("");
    clearImage();
    onCatalogSaved(data);
    toast(`Proyek ${cleanTitle} ditambahkan`);
  };

  const resetProjects = async () => {
    setBusy(true);
    const r = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "project_reset" }),
    });
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return toast(data.error || "Gagal mereset proyek", true);
    onCatalogSaved(data);
    toast("Daftar proyek dikembalikan ke default");
  };

  return (
    <form className="adm-testi-card adm-prod-new" onSubmit={add}>
      <div className="adm-tier-head">
        <b>Tambah Proyek Baru</b>
        <button type="button" className="adm-reset-info" onClick={resetProjects} disabled={busy}>
          Reset Proyek Default
        </button>
      </div>
      <div className="adm-testi-inputs">
        <input type="text" placeholder="Judul proyek (mis. Toko Elektronik)" maxLength={MAX_TITLE_LENGTH} value={title} onChange={(e) => setTitle(e.target.value)} disabled={busy} />
        <input type="text" placeholder="Tag (mis. 8 CCTV / Lab 20 PC)" maxLength={30} value={tag} onChange={(e) => setTag(e.target.value)} disabled={busy} />
      </div>
      <textarea rows={2} placeholder="Lokasi / deskripsi proyek (maks 200 karakter)" maxLength={200} value={place} onChange={(e) => setPlace(e.target.value)} disabled={busy} />
      <div className="adm-prod-img-row">
        {(preview || imageUrl.trim()) && (
          <img
            src={preview || imageUrl.trim()}
            alt="Preview proyek"
            className="adm-prod-preview"
          />
        )}
        <button type="button" className="adm-reset-info" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Icon name="upload" /> {file ? "Ganti File Gambar" : "Upload Gambar"}
        </button>
        <input
          type="url"
          placeholder="Atau tempel URL gambar (https://...)"
          value={imageUrl}
          onChange={(e) => {
            if (file) clearImage();
            setImageUrl(e.target.value);
          }}
          disabled={busy}
        />
        {(file || imageUrl) && (
          <button type="button" className="adm-del-btn" onClick={clearImage} disabled={busy}>
            Hapus Gambar
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept={ALLOWED_ACCEPT}
          hidden
          onChange={(e) => {
            pickFile(e.target.files[0]);
            e.target.value = "";
          }}
        />
      </div>
      {err && <p className="adm-slot-err">{err}</p>}
      <div className="adm-tier-actions">
        <button type="submit" className="adm-save-info" disabled={busy}>+ Tambah Proyek</button>
      </div>
    </form>
  );
}

export default function AdminDashboard({ slots, initial, initialCatalog, defaultPw }) {
  const [entries, setEntries] = useState(initial);
  const [catalog, setCatalog] = useState(initialCatalog);
  const [group, setGroup] = useState("Semua");
  const [tierCat, setTierCat] = useState("office");
  const [msg, setMsg] = useState(null);
  const router = useRouter();

  const groups = useMemo(() => ["Semua", ...new Set(slots.map((s) => s.group)), RAKITAN_TAB, TESTI_TAB, CALC_TAB], [slots]);
  const productMap = useMemo(
    () => Object.fromEntries((catalog?.products || []).map((p) => [`product.${p.id}`, p])),
    [catalog?.products]
  );
  const projectItemMap = useMemo(
    () => Object.fromEntries((catalog?.projects || []).map((p) => [`project.${p.id}`, p])),
    [catalog?.projects]
  );

  const toast = (text, error) => {
    setMsg({ text, error });
    setTimeout(() => setMsg(null), 3200);
  };

  const changedCount = slots.filter((s) => {
    const e = entries[s.key];
    return (e?.url ?? s.url) !== s.url || Boolean(e?.title) || Boolean(e?.description);
  }).length;

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-brand">
          <span>BB</span> Admin Panel
        </div>
        <div className="adm-top-actions">
          <a href="/" target="_blank" className="btn btn-ghost btn-sm">
            Lihat Website ↗
          </a>
          <button className="btn btn-primary btn-sm" onClick={logout}>
            Keluar
          </button>
        </div>
      </header>
      <main className="adm-main">
        <div className="adm-head">
          <div>
            <h1>Kelola Gambar, Produk &amp; Rakitan</h1>
            <p>
              Ubah gambar, title, description, dan harga produk maupun komponen rekomendasi rakitan PC.
            </p>
            <p className="adm-rules">
              Batas upload gambar: <b>JPG, PNG, WEBP, GIF, SVG</b> • Maksimal <b>{formatBytes(MAX_FILE_SIZE)}</b> •
              Resolusi <b>{MIN_DIMENSION}×{MIN_DIMENSION} px</b> s/d <b>{MAX_DIMENSION}×{MAX_DIMENSION} px</b>.
            </p>
          </div>
          <div className="adm-stat">
            <b>{changedCount}</b>
            <span>dari {slots.length} gambar diubah</span>
          </div>
        </div>
        {defaultPw && (
          <div className="adm-warn">
            Anda masih memakai password default <b>admin123</b>. Set env <code>ADMIN_PASSWORD</code> sebelum online.
          </div>
        )}
        <div className="adm-tabs adm-tabs-sticky">
          {groups.map((g) => (
            <button key={g} className={g === group ? "active" : ""} onClick={() => setGroup(g)}>
              {g}
            </button>
          ))}
        </div>

        {groups
          .filter((g) => g !== "Semua" && g !== RAKITAN_TAB && g !== TESTI_TAB && g !== CALC_TAB && (group === "Semua" || group === g))
          .map((g) => {
            const list =
              g === "Produk"
                ? (catalog?.products || []).map((p) => {
                    const key = `product.${p.id}`;
                    return IMAGE_SLOT_MAP[key] || { key, group: "Produk", label: p.name, url: "" };
                  })
                : g === "Proyek"
                  ? (catalog?.projects || []).map((p) => {
                      const key = `project.${p.id}`;
                      return IMAGE_SLOT_MAP[key] || { key, group: "Proyek", label: p.title, url: "" };
                    })
                  : slots.filter((s) => s.group === g);

            return (
              <section key={g} className="adm-group">
                <h2>{g}</h2>
                {g === "Produk" && <AddProductCard onCatalogSaved={setCatalog} onImagesSaved={setEntries} toast={toast} />}
                {g === "Proyek" && <AddProjectCard onCatalogSaved={setCatalog} onImagesSaved={setEntries} toast={toast} />}
                <div className="adm-grid">
                  {list.map((s) => (
                    <Slot
                      key={s.key}
                      slot={s}
                      entry={entries[s.key]}
                      product={productMap[s.key]}
                      project={projectItemMap[s.key]}
                      onSaved={setEntries}
                      onCatalogSaved={setCatalog}
                      toast={toast}
                    />
                  ))}
                </div>
              </section>
            );
          })}

        {(group === "Semua" || group === RAKITAN_TAB) && (
          <section className="adm-group">
            <h2>Rekomendasi Rakit PC</h2>
            <div className="adm-tabs">
              {TIER_CATS.map((c) => (
                <button key={c.key} className={c.key === tierCat ? "active" : ""} onClick={() => setTierCat(c.key)}>
                  {c.label}
                </button>
              ))}
            </div>
            <div className="adm-tiers">
              {(catalog?.tiers?.[tierCat] || []).map((tier, idx, arr) => (
                <TierCard
                  key={`${tierCat}-${idx}`}
                  category={tierCat}
                  tierIndex={idx}
                  tier={tier}
                  prevMax={idx > 0 ? arr[idx - 1]?.max : 0}
                  onCatalogSaved={setCatalog}
                  toast={toast}
                />
              ))}
            </div>
          </section>
        )}
        {(group === "Semua" || group === TESTI_TAB) && (
          <section className="adm-group">
            <h2>Testimoni Pelanggan</h2>
            <TestimonialManager
              testimonials={catalog?.testimonials || []}
              onCatalogSaved={setCatalog}
              toast={toast}
            />
          </section>
        )}

        {(group === "Semua" || group === CALC_TAB) && catalog?.cctvCalc && (
          <section className="adm-group">
            <h2>Setting Harga Kalkulator CCTV</h2>
            <CctvCalcManager
              cctvCalc={catalog.cctvCalc}
              onCatalogSaved={setCatalog}
              toast={toast}
            />
          </section>
        )}
      </main>
      <div className={`toast ${msg ? "show" : ""}`} style={msg?.error ? { background: "#b91c1c" } : undefined}>
        {msg?.text}
      </div>
    </div>
  );
}
