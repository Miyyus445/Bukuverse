# Plan: Refactor Query Frontend (Sesi B)

## 🎯 Tujuan
Menyambungkan parameter `by=author` dari Backend ke Frontend, mengubah jumlah kartu di Homepage jadi 12, dan update `DESIGN_SPEC.md`.

## 🛠️ Langkah Eksekusi
1. **Homepage (`apps/web/app/page.tsx`)**:
   - Ubah link chips Populer jadi `/search?q=...&by=author`.
   - Ubah jumlah kartu curated yang di-fetch dari `.slice(0, 8)` jadi `.slice(0, 12)`.
   - Ubah jumlah skeleton loading dari 8 jadi 12.
2. **Search Page (`apps/web/app/search/page.tsx`)**:
   - Pastikan saat pindah halaman atau ganti filter, parameter `by` dari URL tetap terbawa.
   - Pastikan saat user ngetik di `<SearchBar />` dan submit, parameter `by` dihapus dari URL (karena user melakukan pencarian bebas, bukan by author).
3. **Dokumentasi (`docs/DESIGN_SPEC.md`)**:
   - Ubah bagian 6 (Beranda) dari "8 kartu" dan "skeleton 8 kartu" menjadi **12 kartu**.