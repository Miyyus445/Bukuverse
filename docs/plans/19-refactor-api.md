# Plan: Refactor Pengambilan Data dan Tipe (SCRUM-26)

## 🎯 Tujuan
Menghapus duplikasi tipe data dengan menggunakan `@bukuverse/shared`, membuat class `ApiError` untuk standarisasi error, dan membersihkan URL placeholder eksternal. (Catatan: Fetch tetap di client component karena kita butuh sinkronisasi URL real-time tanpa reload).

## 🛠️ Langkah Eksekusi
1. **Update `packages/shared/src/index.ts`** (jika perlu): Pastikan interface `Book` dan `SearchBooksResponse` sudah lengkap dan di-export.
2. **Refactor `apps/web/lib/api.ts`**:
   - Hapus definisi interface `Book` dan `SearchBooksResponse` lokal.
   - Import dari `@bukuverse/shared`.
   - Buat class `ApiError extends Error` dengan properti `statusCode`.
   - Ubah `fetchWithTimeout` agar melempar `ApiError` berdasarkan response status (400, 404, 429, 502).
   - Hapus fungsi `getPlaceholderCover` dan URL `via.placeholder.com` (karena `BookCover` sudah punya placeholder sendiri).
3. **Update `package.json` di web**: Pastikan `@bukuverse/shared` ada di dependencies.
4. Build frontend dan pastikan tidak ada error TypeScript.