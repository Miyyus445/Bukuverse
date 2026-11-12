# Plan: Selaraskan Filter Bahasa (SCRUM-17)

## 🎯 Tujuan
Menyesuaikan pilihan filter bahasa di frontend sesuai dengan PRD dan DESIGN_SPEC (hanya 3 opsi: Semua, Indonesia, English). Menghapus opsi bahasa daerah (jv, su, ms) yang belum didukung di MVP, dan memvalidasi input di backend.

## 🛠️ Langkah Eksekusi
1. Buka `apps/web/app/search/page.tsx`.
2. Cari konstanta `LANGUAGES`.
3. Hapus baris untuk `jv` (Jawa), `su` (Sunda), dan `ms` (Melayu).
4. Pastikan sisa opsinya dan teks labelnya persis sesuai DESIGN_SPEC bagian 4: 
   - `{ code: '', label: 'Semua' }`
   - `{ code: 'id', label: 'Indonesia' }`
   - `{ code: 'en', label: 'English' }`
5. Buka `apps/api/src/books/dto/search-books.dto.ts`.
6. Tambahkan validasi `@IsIn(['id', 'en'], { message: 'Bahasa harus id atau en' })` pada properti `lang` (pastikan import `IsIn` dari `class-validator` jika belum ada).
7. Build web dan api untuk memastikan tidak ada error.