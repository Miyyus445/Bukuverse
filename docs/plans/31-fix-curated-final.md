# Plan: Fix Curated Final (Nambah Limit & Filter Cerdas)

## 🎯 Tujuan
Memperbaiki filter yang terlalu ketat (buang 28 buku) dan nambah jumlah data yang diambil dari Google Books (dari 5 jadi 20) biar dapet 12 buku.

## 🛠️ Langkah Eksekusi
1. Buka `apps/api/src/books/google-books.service.ts`.
   - Di method `searchByAuthor`, ubah `maxResults` dari `5` menjadi `20`.
   - Tetap pakai logika fallback (coba `inauthor` dulu, kalau kosong baru `q=`).
2. Buka `apps/api/src/books/books.controller.ts` di method `getCurated()`.
   - Ubah logika filter penulis. Jangan cek semua kata dari nama penulis. Cukup cek **kata pertama** dari nama penulis (misal "Pramoedya" atau "Tere" atau "Andrea"). 
   - Jika `authorsText` mengandung kata pertama tersebut (case-insensitive), maka buku LOLOS.
3. Jalankan `bun run build` di `apps/api`.