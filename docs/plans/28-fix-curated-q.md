# Plan: Fix Curated dengan q= dan Logging

## 🎯 Tujuan
Memperbaiki hasil curated yang hanya 1 buku dengan mengubah query `inauthor` menjadi `q=authorName` (bebas) dan menambahkan error logging pada `Promise.allSettled`.

## 🛠️ Langkah Eksekusi
1. **Update `searchByAuthor`:** Buka `apps/api/src/books/google-books.service.ts`. Ubah query dari `inauthor:"${authorName}"` menjadi `q=${encodeURIComponent(authorName)}` (tanpa tanda kutip).
2. **Tambah Error Logging:** Buka `apps/api/src/books/books.controller.ts` di method `getCurated()`. Di dalam `Promise.allSettled`, kalau ada yang `rejected`, tambahkan `console.error("Gagal fetch penulis:", ...)`.
3. **Ketatkan Filter:** Pastikan logika filter buang buku yang `authors`-nya tidak memuat nama penulis (case-insensitive). Karena query pake `q=`, hasilnya bakal banyak buku nyasar (kayak lagu Hindi), jadi filter ini wajib jalan.
4. Build backend.