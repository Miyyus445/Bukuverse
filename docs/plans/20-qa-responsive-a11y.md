# Plan: QA Responsif dan Aksesibilitas (SCRUM-27)

## 🎯 Tujuan
Memastikan seluruh halaman responsif (tidak ada scroll horizontal di 360px) dan memenuhi standar aksesibilitas dasar (target sentuh, kontras, ARIA, skip link, satu h1 per halaman).

## 🛠️ Langkah Eksekusi
1. **Cek Target Sentuh**: Pastikan semua tombol/link/input memiliki tinggi/lebar minimal 44x44px (terutama di mobile).
2. **Cek Overflow**: Pastikan tidak ada elemen yang menyebabkan scroll horizontal pada layar 360px (misal `max-w` atau `overflow-hidden`).
3. **Aksesibilitas**:
   - Pastikan hanya ada satu `<h1>` per halaman (Home, Search, Detail).
   - Cek atribut `alt` pada semua gambar cover (sudah di-handle `BookCover`).
   - Pastikan pagination punya `aria-current="page"`.
   - Pastikan status loading/error diumumkan lewat `aria-live="polite"`.
4. Build frontend.