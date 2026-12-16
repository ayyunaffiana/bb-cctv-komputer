"use client";
import { useEffect, useRef, useState } from "react";

const B = "M62 18h18a11 11 0 0 1 0 22a11 11 0 0 1 0 22H62zM68 25v9h11a4.5 4.5 0 0 0 0-9zM68 46v9h12a4.5 4.5 0 0 0 0-9z";

export function LogoMark() {
  return (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <rect x="3.5" y="5.5" width="113" height="69" rx="30" fill="none" stroke="currentColor" strokeWidth="5" />
      <rect x="10.5" y="11.5" width="99" height="57" rx="24" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d={B} fill="currentColor" fillRule="evenodd" />
      <path d={B} fill="currentColor" fillRule="evenodd" transform="translate(120 0) scale(-1 1)" />
    </svg>
  );
}

export function Logo({ url }) {
  return (
    <a href="#beranda" className="logo">
      {url ? <img src={url} alt="BEBE COMPUTER & CCTV" className="logo-img" /> : (
        <>
          <span className="logo-mark"><LogoMark /></span>
          <span className="logo-text"><b>BEBE <em>COMPUTER</em></b><small>&amp; CCTV</small></span>
        </>
      )}
    </a>
  );
}

export function HeroCamera() {
  const svgRef = useRef(null), headRef = useRef(null);
  useEffect(() => {
    let sweep = 0;
    let idle = setInterval(() => { sweep += 0.04; if (headRef.current) headRef.current.style.transform = `rotate(${Math.sin(sweep) * 18 + 4}deg)`; }, 50);
    const onMove = e => {
      clearInterval(idle);
      const r = svgRef.current.getBoundingClientRect();
      const px = r.left + r.width * (310 / 420), py = r.top + r.height * (131 / 260);
      const ang = (Math.atan2(e.clientY - py, e.clientX - px) * 180) / Math.PI;
      const rot = Math.max(-28, Math.min(32, ang > 0 ? ang - 180 : ang + 180));
      headRef.current.style.transform = `rotate(${rot}deg)`;
    };
    addEventListener("mousemove", onMove);
    return () => { clearInterval(idle); removeEventListener("mousemove", onMove); };
  }, []);
  return (
    <div className="cam-wrap">
      <svg className="cam" viewBox="0 0 420 260" ref={svgRef}>
        <defs>
          <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".55" stopColor="#e9edf2" /><stop offset="1" stopColor="#b9c1cc" /></linearGradient>
          <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbfcfd" /><stop offset="1" stopColor="#cfd5dd" /></linearGradient>
          <radialGradient id="lens" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#3b82f6" /><stop offset=".35" stopColor="#1e293b" /><stop offset="1" stopColor="#020617" /></radialGradient>
        </defs>
        <rect x="350" y="70" width="60" height="120" rx="14" fill="url(#hood)" stroke="#aab3bf" />
        <circle cx="380" cy="95" r="4" fill="#9aa3ae" /><circle cx="380" cy="165" r="4" fill="#9aa3ae" />
        <rect x="300" y="118" width="60" height="26" rx="10" fill="#dfe4ea" stroke="#aab3bf" />
        <g id="camHead" ref={headRef} style={{ transformOrigin: "310px 131px" }}>
          <rect x="60" y="78" width="250" height="100" rx="40" fill="url(#body)" stroke="#a7b0bc" />
          <path d="M40 70 h250 a30 30 0 0 1 30 30 v4 H40 z" fill="url(#hood)" stroke="#a7b0bc" />
          <rect x="34" y="96" width="70" height="70" rx="22" fill="#111827" />
          <circle cx="69" cy="131" r="30" fill="#0b1220" stroke="#334155" strokeWidth="3" />
          <circle cx="69" cy="131" r="21" fill="url(#lens)" />
          <circle cx="62" cy="123" r="6" fill="#fff" opacity=".55" />
          <g className="ir"><circle cx="45" cy="108" r="2.5" /><circle cx="93" cy="108" r="2.5" /><circle cx="45" cy="154" r="2.5" /><circle cx="93" cy="154" r="2.5" /></g>
          <text x="172" y="128" fontFamily="Poppins" fontWeight="800" fontSize="18" fill="#1f2937" letterSpacing="1" transform="rotate(-3 172 128)">BEBE CCTV</text>
          <circle cx="290" cy="160" r="4" className="rec-dot" />
        </g>
      </svg>
      <p className="cam-hint">Gerakkan kursor — kamera mengikuti Anda</p>
    </div>
  );
}

export function LiveModal({ index, feeds, now, onChange, onClose }) {
  const [motion, setMotion] = useState(null);
  const open = index !== null;
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setMotion(Math.random() > 0.4 ? { left: 10 + Math.random() * 65, top: 15 + Math.random() * 55 } : null), 1800);
    return () => clearInterval(t);
  }, [open]);
  const f = feeds[index ?? 0];
  return (
    <div className={`modal ${open ? "show" : ""}`} aria-hidden={!open} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" aria-label="Tutup" onClick={onClose}>✕</button>
        <div className="modal-screen" style={f.url ? { backgroundImage: `url("${f.url}")` } : undefined}>
          <div className="scan" />
          <div className="hud tl"><span className="live"><i />REC</span> <b>{f.name}</b></div>
          <div className="hud tr" suppressHydrationWarning>{now && `${now.toLocaleDateString("id-ID")} ${now.toLocaleTimeString("id-ID", { hour12: false })}`}</div>
          <div className="hud bl">CAM-0{(index ?? 0) + 1} · 4MP · 25fps</div>
          <div className={`hud br ${motion ? "alert" : ""}`} id="motion">{motion ? "! Gerakan terdeteksi" : "Tidak ada gerakan"}</div>
          <div className={`focus-box ${motion ? "show" : ""}`} style={motion ? { left: `${motion.left}%`, top: `${motion.top}%` } : undefined} />
        </div>
        <div className="modal-thumbs">
          {feeds.map((x, i) => <button key={i} className={i === index ? "active" : ""} style={x.url ? { backgroundImage: `url("${x.url}")` } : undefined} onClick={() => onChange(i)}><span>{x.name}</span></button>)}
        </div>
      </div>
    </div>
  );
}
