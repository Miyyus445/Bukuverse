# Plan: Implementasi Halaman Hasil Pencarian (SCRUM-23)

## 🎯 Tujuan
Merombak halaman pencarian (`apps/web/app/search/page.tsx`) sesuai DESIGN_SPEC bagian 6, menggunakan komponen reusable yang sudah dibuat.

## 🛠️ Langkah Eksekusi
1. **Header Pencarian**:
   - Gunakan `<SearchBar id="cari" />` yang terisi nilai `q` dari URL.
   - Gunakan `<FilterBahasa />` (chips 3 opsi).
   - Tampilkan teks "Hasil untuk "{kata kunci}"" (Playfair).
2. **Grid Hasil**:
   - Tampilkan `<BookCard />` dalam grid responsive (1/2/3/4 kolom).
   - Tampilkan total hasil (misal: "Ditemukan 355 buku").
3. **Pagination**:
   - Gunakan komponen `<Pagination />` di bawah grid.
4. **Handling State**:
   - Loading: `<Skeleton count={12} />`.
   - Error: `<StatusMessage type="error" />`.
   - Kosong: `<StatusMessage type="empty" />`.
   - Sibuk (429): `<StatusMessage type="busy" />`.
5. **Sinkronisasi URL**: Pastikan setiap perubahan filter atau halaman langsung memicu fetch ulang tanpa reload (seperti yang sudah kita perbaiki di task sebelumnya).