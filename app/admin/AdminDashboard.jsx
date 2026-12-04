"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";

function Slot({ slot, url, onSaved, toast }) {
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const changed = url !== slot.url;

  const handle = async r => {
    const data = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return toast(data.error || "Gagal menyimpan", true);
    onSaved(data); toast(`${slot.label} diperbarui`);
  };
  const upload = async file => {
    if (!file) return;
    setBusy(true);
    const fd = new FormData(); fd.append("key", slot.key); fd.append("file", file);
    handle(await fetch("/api/admin/upload", { method: "POST", body: fd }));
  };
  const put = async u => {
    setBusy(true);
    handle(await fetch("/api/admin/images", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: slot.key, url: u }) }));
  };

  return (
    <div className={`adm-slot ${drag ? "drag" : ""}`}
      onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]); }}>
      <div className="adm-thumb" onClick={() => fileRef.current.click()} title="Klik atau seret gambar ke sini">
        {url ? <img src={url} alt={slot.label} /> : <span className="adm-empty">Ilustrasi bawaan</span>}
        {busy && <div className="adm-busy"><i /></div>}
        <div className="adm-hover"><Icon name="upload" /> Ganti gambar</div>
      </div>
      <div className="adm-meta">
        <b>{slot.label}</b>
        <span className={`adm-badge ${changed ? "on" : ""}`}>{changed ? (url?.startsWith("/uploads/") ? "Diupload" : "Diubah") : "Default"}</span>
      </div>
      <div className="adm-actions">
        <button onClick={() => fileRef.current.click()} disabled={busy}><Icon name="upload" /> Upload</button>
        <button onClick={() => setShowLink(s => !s)} disabled={busy}><Icon name="link" /> URL</button>
        <button onClick={() => put(null)} disabled={busy || !changed} title="Kembalikan ke gambar default"><Icon name="reset" /> Reset</button>
      </div>
      {showLink && (
        <form className="adm-link" onSubmit={e => { e.preventDefault(); if (link.trim()) { put(link.trim()); setLink(""); setShowLink(false); } }}>
          <input placeholder="https://..." value={link} onChange={e => setLink(e.target.value)} autoFocus />
          <button>Simpan</button>
        </form>
      )}
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" hidden onChange={e => { upload(e.target.files[0]); e.target.value = ""; }} />
    </div>
  );
}

export default function AdminDashboard({ slots, initial, defaultPw }) {
  const [images, setImages] = useState(initial);
  const [group, setGroup] = useState("Semua");
  const [msg, setMsg] = useState(null);
  const router = useRouter();
  const groups = useMemo(() => ["Semua", ...new Set(slots.map(s => s.group))], [slots]);
  const toast = (text, error) => { setMsg({ text, error }); setTimeout(() => setMsg(null), 2600); };
  const changedCount = slots.filter(s => images[s.key] !== s.url).length;
  const logout = async () => { await fetch("/api/admin/logout", { method: "POST" }); router.refresh(); };

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-brand"><span>BB</span> Admin Panel</div>
        <div className="adm-top-actions">
          <a href="/" target="_blank" className="btn btn-ghost btn-sm">Lihat Website ↗</a>
          <button className="btn btn-primary btn-sm" onClick={logout}>Keluar</button>
        </div>
      </header>
      <main className="adm-main">
        <div className="adm-head">
          <div>
            <h1>Kelola Gambar</h1>
            <p>Klik gambar, seret file ke kartu, atau tempel URL. Perubahan langsung tampil di website. Maks 5MB (JPG, PNG, WEBP, GIF, SVG).</p>
          </div>
          <div className="adm-stat"><b>{changedCount}</b><span>dari {slots.length} gambar diubah</span></div>
        </div>
        {defaultPw && <div className="adm-warn">Anda masih memakai password default <b>admin123</b>. Set env <code>ADMIN_PASSWORD</code> sebelum online.</div>}
        <div className="adm-tabs">
          {groups.map(g => <button key={g} className={g === group ? "active" : ""} onClick={() => setGroup(g)}>{g}</button>)}
        </div>
        {groups.filter(g => g !== "Semua" && (group === "Semua" || group === g)).map(g => (
          <section key={g} className="adm-group">
            <h2>{g}</h2>
            <div className="adm-grid">
              {slots.filter(s => s.group === g).map(s => <Slot key={s.key} slot={s} url={images[s.key]} onSaved={setImages} toast={toast} />)}
            </div>
          </section>
        ))}
      </main>
      <div className={`toast ${msg ? "show" : ""}`} style={msg?.error ? { background: "#b91c1c" } : undefined}>{msg?.text}</div>
    </div>
  );
}
