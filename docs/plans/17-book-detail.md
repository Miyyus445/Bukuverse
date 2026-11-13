# Plan: Implementasi Halaman Detail Buku (SCRUM-24)

## 🎯 Tujuan
Merombak halaman detail (`apps/web/app/books/[id]/page.tsx`) sesuai DESIGN_SPEC bagian 6, dengan layout responsif (HP vs Desktop), fitur lipat sinopsis, dan navigasi kontekstual.

## 🛠️ Langkah Eksekusi
1. **Layout HP**: Cover di tengah atas → Judul → Penulis (chips) → Kartu Info (Penerbit, Tahun, Bahasa) → Tombol "Baca di Google Books" (lebar penuh, sembunyi jika link kosong) → Sinopsis.
2. **Layout Desktop**: Cover di kiri, Tombol di bawah cover. Di kanan: Breadcrumb, Judul, Penulis, Info, Sinopsis.
3. **Fitur Lipat Sinopsis**: Batasi tinggi maksimal ±6 baris. Tampilkan tombol "Baca selengkapnya" / "Tutup" (sesuai teks baku).
4. **Navigasi Kembali**: Simpan URL pencarian terakhir di `sessionStorage`. Tombol "Kembali ke hasil pencarian" dan breadcrumb "Hasil pencarian" hanya muncul jika ada riwayat pencarian.
5. **Handling Data Kosong**: Nilai kosong tampil sebagai "Tidak tersedia".
6. **Not Found**: Buat `apps/web/app/books/[id]/not-found.tsx` dengan `<StatusMessage type="not-found" />`.
7. Build frontend.