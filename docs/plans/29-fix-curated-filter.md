# Plan: Fix Curated Filter (Berdasarkan Saran Copilot)

## 🎯 Tujuan
Memperbaiki filter penulis di `getCurated()` yang terlalu ketat. Google Books sering mengembalikan nama penulis yang tidak persis (misal "Tere" bukan "Tere Liye"), atau kosong. Filter baru harus toleran agar data tidak kosong melompong.

## 🛠️ Langkah Eksekusi
1. Buka `apps/api/src/books/books.controller.ts`.
2. Cari method `getCurated()`.
3. Ganti logika filter penulis (yang tadinya menggunakan perbandingan ketat atau `.includes` biasa) dengan logika dari Copilot:
   - Jika `book.authors` kosong/undefined, loloskan (return true).
   - Jika ada, pecah nama penulis kurasi jadi array kata (split by spasi).
   - Cek apakah minimal ada 1 kata dari nama penulis kurasi yang muncul di string gabungan `book.authors` (case-insensitive).
4. Jalankan `bun run build`.