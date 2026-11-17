# Plan: Fix UI Bugs (SCRUM-28 Lanjutan)

## 🎯 Tujuan
Memperbaiki 5 bug visual yang ditemukan saat QA manual agar sesuai dengan DESIGN_SPEC.md.

## 🛠️ Langkah Eksekusi
1. **HTML Entity di Search Page:**
   - Buka `apps/web/app/search/page.tsx`.
   - Perbaiki judul `<h1>` yang menampilkan `&ldquo;` dan `&rdquo;`. Cukup gunakan tag literal `"` atau string biasa (misal: `Hasil untuk "{q}"`).
2. **BookCard Desktop Layout:**
   - Buka `apps/web/components/BookCard.tsx`.
   - Pastikan class Tailwind-nya: `flex flex-col` (default/mobile horizontal, DESKTOP vertikal). Gunakan `sm:flex-row` untuk mobile dan `sm:flex-col` untuk desktop (atau sesuaikan breakpoint dengan `sm:` dan `md:` sesuai spec).
   - Pastikan ukuran cover di HP tetap kecil (80px).
3. **SearchBar Double "X":**
   - Buka `apps/web/app/globals.css`. Tambahkan CSS untuk menyembunyikan tombol hapus bawaan browser:
     ```css
     input[type="search"]::-webkit-search-cancel-button {
       -webkit-appearance: none;
       appearance: none;
     }