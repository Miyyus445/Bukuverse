# Plan: Komponen BookCover dan BookCard (SCRUM-21)

## 🎯 Tujuan
Membuat komponen visual untuk menampilkan buku (cover & card) sesuai DESIGN_SPEC bagian 5, termasuk penanganan gambar rusak/kosong.

## 🛠️ Langkah Eksekusi
1. **`BookCover.tsx`**:
   - Gunakan `next/image`. Pastikan konfigurasi `remotePatterns` di `next.config.ts` mengizinkan domain Google Books (`books.google.com`).
   - Jika `thumbnail` kosong/gagal muat, tampilkan placeholder tipografi. Latar belakang dipilih secara deterministik dari 6 warna gelap (sesuai spec) berdasarkan hash judul. Isi placeholder: monogram inisial judul (maks 3 huruf), judul (Playfair, maks 4 baris), penulis, tahun. Teks berwarna putih.
   - Ubah `http://` menjadi `https://` pada URL gambar.
2. **`BookCard.tsx`**:
   - Layout Mobile (<640px): Horizontal (cover kiri 80px, info kanan).
   - Layout Desktop (≥640px): Vertikal.
   - Isi info: judul (maks 2 baris), penulis (1 baris), "{penerbit} • {tahun}", dan `<Badge />` bahasa.
   - Seluruh area kartu dibungkus `<Link href="/books/[id]">`.
3. Build frontend untuk memastikan tidak ada error.