"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm({ defaultPw, disabled }) {
  const [pw, setPw] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const router = useRouter();
  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    setBusy(false);
    if (r.ok) router.refresh(); else setErr((await r.json()).error || "Gagal masuk");
  };
  return (
    <div className="adm-login">
      <form onSubmit={submit} className="adm-card">
        <div className="adm-brand"><span>BB</span> Admin Panel</div>
        <h1>Masuk</h1>
        <p>Kelola gambar landing page BB CCTV &amp; Komputer.</p>
        <input type="password" placeholder="Password admin" value={pw} onChange={e => setPw(e.target.value)} autoFocus required />
        {err && <div className="adm-err">{err}</div>}
        <button className="btn btn-primary full" disabled={busy}>{busy ? "Memeriksa..." : "Masuk →"}</button>
        {disabled && <div className="adm-err">Admin nonaktif: set env <code>ADMIN_PASSWORD</code> di server lalu restart.</div>}
        {defaultPw && !disabled && <small className="adm-note">Password default: <b>admin123</b>. Ganti lewat env <code>ADMIN_PASSWORD</code>.</small>}
        <a href="/" className="adm-back">← Kembali ke website</a>
      </form>
    </div>
  );
}
