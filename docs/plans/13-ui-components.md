# Plan: Komponen UI Dasar (SCRUM-20)

## 🎯 Tujuan
Membuat komponen-komponen UI dasar yang reusable sesuai DESIGN_SPEC bagian 5.

## 🛠️ Langkah Eksekusi
1. **`Button.tsx`**: Varian utama (primary) dan sekunder (surface + border), minimal 44px.
2. **`Badge.tsx`**: Pill kecil, teks ID/EN (di kartu) dan Indonesia/English (di detail).
3. **`SearchBar.tsx`**: Input + ikon kaca pembesar + tombol "Cari". Ada tombol hapus (x) saat terisi. Input kosong tidak memicu request.
4. **`FilterBahasa.tsx`**: Chips/segmented control 3 pilihan (Semua, Indonesia, English). Pilihan aktif berlatar primary.
5. **`Pagination.tsx`**: Desktop (Prev, Nomor, Next) dan HP (Prev | "Hal. n dari total" | Next).
6. **`Skeleton.tsx`**: Wrapper `animate-pulse`, warna `border`/`surface`.
7. **`StatusMessage.tsx`**: Untuk state kosong/error/sibuk/404/offline. Ada ikon SVG, judul (Playfair), teks (`text-secondary`), dan tombol aksi.

## ✅ Kriteria Selesai
- [ ] Ketujuh komponen dibuat di folder `apps/web/components/`.
- [ ] Menggunakan token warna Tailwind v4 (misal `bg-primary`, `text-text-secondary`).
- [ ] Teks baku (copy deck) sesuai DESIGN_SPEC bagian 4.