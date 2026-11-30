# Plan: Fix Google Books Search (Berdasarkan Saran Copilot)

## 🎯 Tujuan
Memperbaiki method `searchByAuthor` agar punya sistem fallback (inauthor -> q) dan menampilkan error asli jika Google Books API membalas dengan error (sebelumnya error ditelen dan dianggap array kosong).

## 🛠️ Langkah Eksekusi
1. Buka `apps/api/src/books/google-books.service.ts`.
2. Di dalam method `searchByAuthor`:
   - **Hapus** parameter `projection=lite` dari query URL.
   - **Tambah Logging Lengkap:** Setelah dapet response, log `response.ok`, `response.status`, dan isi `data.totalItems`.
   - **Logic Fallback (Percobaan 1):** Lakukan request dengan `q=inauthor:"{authorName}"`. Jika response gagal (!response.ok), log error-nya (status & text).
   - **Logic Fallback (Percobaan 2):** Jika hasil `items` kosong atau response gagal, Lakukan request kedua dengan `q={authorName}`. Log hasilnya.
   - **Return:** Kembalikan `data.items` dari percobaan yang berhasil (atau array kosong jika dua-duanya gagal).