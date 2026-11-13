# Plan: Implementasi Homepage (SCRUM-22)

## 🎯 Tujuan
Merombak halaman utama (`apps/web/app/page.tsx`) sesuai DESIGN_SPEC bagian 6, menggunakan komponen yang sudah dibuat (SearchBar, BookCard, Skeleton, StatusMessage).

## 🛠️ Langkah Eksekusi
1. **Hero Section**:
   - Judul "Bukuverse" (Playfair, font-serif).
   - Tagline: "Eksplorasi mahakarya sastra dan khazanah literatur Indonesia pilihan dengan kurasi mendalam."
   - `<SearchBar id="cari" />` (komponen yang sudah dibuat).
   - Chips "Populer:" dengan tautan ke `/search?q=Pramoedya`, `/search?q=Andrea+Hirata`, `/search?q=Tere+Liye`. Gunakan `<Button variant="secondary" />` atau link biasa dengan styling pill.
2. **Section "Karya Indonesia Ternama"**:
   - Judul seksi (Playfair).
   - Subjudul: "Koleksi kanonik yang membentuk pilar kesusastraan nusantara lintas masa."
   - Fetch data dari `GET /books/curated` (maks 8 buku).
   - Tampilkan dalam grid `<BookCard />`.
3. **Handling State**:
   - Loading: Tampilkan `<Skeleton count={8} />`.
   - Error: Tampilkan `<StatusMessage type="error" onRetry={...} />`.
   - Kosong: Sembunyikan seksi (jangan tampilkan apa-apa).
4. Build frontend.