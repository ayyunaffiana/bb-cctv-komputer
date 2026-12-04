# BB CCTV & Komputer — Landing Page (Next.js)

Landing page interaktif + halaman admin untuk mengganti gambar.

## Menjalankan

```bash
npm install
cp .env.example .env.local   # isi ADMIN_PASSWORD & NEXT_PUBLIC_WA_NUMBER
npm run dev                  # http://localhost:3000
```

Produksi: `npm run build && npm start`. Di mode produksi `/admin` **wajib** memakai env `ADMIN_PASSWORD`
(tanpa itu admin dinonaktifkan). Di mode dev, password default `admin123`.

## Halaman admin — `/admin`

- Login dengan `ADMIN_PASSWORD`.
- Setiap gambar (logo, hero, live view, produk, solusi, proyek, dll.) bisa diganti dengan **upload file**
  (klik / drag & drop, maks 5MB: JPG, PNG, WEBP, GIF, SVG), **tempel URL**, atau **reset** ke default.
- Daftar slot gambar: `lib/imageSlots.js`.
- Data tersimpan di `data/images.json`, file upload di `uploads/`.

> Penyimpanan memakai filesystem server, jadi cocok untuk VPS / hosting Node biasa.
> Untuk hosting serverless (mis. Vercel) filesystem tidak permanen — perlu diganti ke storage
> seperti Vercel Blob / S3.

## Yang perlu disesuaikan

- Nomor WhatsApp: `NEXT_PUBLIC_WA_NUMBER` (perlu build ulang).
- Alamat, telepon, email footer: `components/Landing.jsx`.
- Produk, harga, paket, testimoni, FAQ: `lib/data.js`.

Versi statis lama ada di `legacy/`.
