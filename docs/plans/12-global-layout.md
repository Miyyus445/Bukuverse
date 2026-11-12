# Plan: Kerangka Global - Header, Footer, Layout (SCRUM-19)

## 🎯 Tujuan
Membangun kerangka layout global (Header, Footer) sesuai DESIGN_SPEC.md bagian 5, serta menerapkannya di `layout.tsx` agar konsisten di semua halaman.

## 🛠️ Langkah Eksekusi
1. **Komponen Header (`apps/web/components/Header.tsx`):**
   - Sticky di atas.
   - Kiri: Ikon buku terbuka (SVG, warna `accent`) + Teks "Bukuverse" (font Playfair).
   - Kanan: Ikon cari (ukuran minimal 44x44px) yang merupakan tautan ke `/#cari`.
   - Tanpa ikon akun, menu, atau tombol kembali.
2. **Komponen Footer (`apps/web/components/Footer.tsx`):**
   - Satu baris teks baku: "Data dari Google Books • © 2026 Bukuverse" (teks `text-secondary`).
   - Latar `surface`, posisi tengah.
3. **Update Layout (`apps/web/app/layout.tsx`):**
   - Import dan pasang `<Header />` dan `<Footer />` mengapit `{children}`.
   - Tambahkan *skip link* ("Lewati ke konten") di atas Header untuk aksesibilitas (bisa pakai class `sr-only focus:not-sr-only`).
4. Build frontend untuk memastikan tidak ada error.