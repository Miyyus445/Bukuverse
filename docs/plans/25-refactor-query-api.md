# Plan: Refactor Query API Google Books

## 🎯 Tujuan
Memperbaiki hasil pencarian (by=author, ISBN, inauthor:) dan membatasi output curated (maks 5 per penulis, diselang-seling, total 12).

## 🛠️ Langkah Eksekusi
1. **Kontrak API (Backend)**: Tambahkan parameter opsional `by`. Jika `by` selain "author" (dan tidak kosong) -> error 400.
2. **Logika Pencarian (GoogleBooksService)**:
   - Normalisasi `q` (trim, rapikan spasi, maks 100 karakter).
   - Jika q angka 10/13 digit -> `isbn:{q}`.
   - Jika `by=author` -> `inauthor:"{q}"` (escape quotes).
   - Selalu pakai `printType=books` dan `orderBy=relevance`.
   - Terjemahkan `lang` jadi `langRestrict`. Jika kosong, jangan kirim.
   - **Cache Key** harus memuat `by` (selain q, lang, page).
3. **Curated Endpoint**:
   - Ambil maksimal 5 buku per penulis (pakai `inauthor:"{nama}"` + `langRestrict=id`).
   - Buang buku yang array `authors`-nya tidak memuat nama penulis.
   - Buang judul duplikat, susun bergantian antar penulis, lalu potong total jadi 12.
   - Jika hasil < 12, tampilkan yang ada. Laporkan jumlah per penulis di console.
4. **Dokumen**: Update kontrak API di `Architecture.md` dan `PRD_FINAL.md` bagian 9 (tambah parameter `by`).
5. **Unit Test**: Buat test untuk fungsi pembuat query (kata biasa, ISBN, by=author, escape quotes).