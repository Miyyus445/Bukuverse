# Plan: Optimasi Endpoint Curated (Fix Timeout)

## 🎯 Tujuan
Memperbaiki error timeout di frontend saat memanggil `/books/curated` karena backend mengambil data secara berurutan (sequential). Kita akan mengubahnya menjadi paralel menggunakan `Promise.all`.

## 🛠️ Langkah Eksekusi
1. Buka `apps/api/src/books/books.controller.ts`.
2. Cari method `getCurated()`.
3. Ubah proses `for (const author of authors)` yang melakukan `await this.googleBooks.searchByAuthor(...)` secara berurutan menjadi menggunakan `Promise.all`.
   - Contoh logika:
     ```typescript
     const allBooksNested = await Promise.all(
       authors.map(author => this.googleBooks.searchByAuthor(author.name, 2))
     );
     const allBooks = allBooksNested.flat();
     // lanjutkan ke proses deduplikasi