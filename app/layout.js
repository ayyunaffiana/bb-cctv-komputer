import "./globals.css";
import "./admin/admin.css";

export const metadata = {
  title: "BB CCTV & Komputer — Solusi Keamanan & IT Terpercaya",
  description: "BB CCTV dan Komputer: jual & pasang CCTV, servis komputer & laptop, rakit PC, jaringan LAN/WiFi. Survei gratis, teknisi profesional, garansi resmi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=Playfair+Display:wght@600;700;800&family=Caveat:wght@600&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
