# Plan: Perbaiki Logika getCurated (Hindari Hasil Kosong)

## 🎯 Tujuan
Memperbaiki endpoint `/books/curated` yang hanya mengembalikan 1 buku karena filter `langRestrict=id` terlalu ketat dan Promise.all rawan gagal.

## 🛠️ Langkah Eksekusi
1. **Hapus `langRestrict=id`:** Buka `apps/api/src/books/google-books.service.ts` (atau controller). Hapus parameter `langRestrict=id` dari method `searchByAuthor`. Biarin Google ngasih hasil apa aja, kita filter manual nanti.
2. **Ganti `Promise.all` jadi `Promise.allSettled`:** Di `books.controller.ts`, ubah `Promise.all` jadi `Promise.allSettled`. Ini biar kalau 1 penulis gagal, 5 penulis lain tetep ngasih hasil.
3. **Longgarkan Filter Penulis:** Ubah logika filter penulis. Jika `book.authors` tidak ada, biarkan bukunya lolos (jangan dibuang). Jika ada tapi ga persis sama, cek apakah minimal 1 kata dari nama penulis ada di `book.authors` (case-insensitive).
4. **Log Jumlah Buku:** Tambahkan `console.log` buat nampilin berapa buku yang dapet per penulis *sebelum* difilter.