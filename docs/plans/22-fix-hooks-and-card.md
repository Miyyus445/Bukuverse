# Plan: Fix React Hooks Violation & BookCard Layout

## 🎯 Tujuan
Memperbaiki error fatal "Rendered more hooks than during the previous render" di halaman detail, dan memperbaiki layout BookCard yang kehilangan teks di desktop.

## 🛠️ Langkah Eksekusi
1. **Fix Hooks Order di `apps/web/app/books/[id]/page.tsx`:**
   - Pindahkan `useEffect` yang menyimpan `sessionStorage` (baris ~95) ke **PALING ATAS** komponen, sebelum ada `if (loading)`, `if (error)`, atau `if (!book)`.
   - Pastikan tidak ada `useEffect` atau `useState` lain yang diletakkan setelah *early return*.
2. **Fix BookCard Layout di `apps/web/components/BookCard.tsx`:**
   - Pastikan mobile (<640px) menggunakan `flex-row` (horizontal), dan desktop (≥640px) menggunakan `sm:flex-col` (vertikal).
   - Pastikan kontainer teks memiliki `p-3` atau `p-4` dan tidak terpotong.
   - Pastikan tinggi cover di mobile pas (contoh: `w-20 h-30`), dan di desktop cover mengikuti proporsi `aspect-[2/3]` dengan lebar penuh.
3. Build frontend (`bun run build`) untuk memastikan bebas error TypeScript.