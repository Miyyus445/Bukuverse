# Plan: Design Tokens, Font, dan Dark Mode (SCRUM-18)

## 🎯 Tujuan
Menerapkan token warna, font, dan dark mode sesuai DESIGN_SPEC.md bagian 1-3. Ini adalah fondasi visual sebelum merombak komponen.

## 🛠️ Langkah Eksekusi
1. **Globals CSS (Tailwind v4):** Buka `apps/web/app/globals.css`. Ganti seluruh isinya dengan CSS variables (`:root` dan `@media (prefers-color-scheme: dark)`) dan blok `@theme inline` persis seperti di DESIGN_SPEC.md bagian 1.
2. **Layout & Font:** Buka `apps/web/app/layout.tsx`. Import `Playfair_Display` dan `Plus_Jakarta_Sans` dari `next/font/google`. Daftarkan sebagai variable `--font-serif` dan `--font-sans`.
3. **Atur Body:** Di layout, pastikan tag `<body>` menggunakan class background (`bg-bg`), text color (`text-text`), dan font sans.
4. Build frontend untuk memastikan tidak ada error CSS.