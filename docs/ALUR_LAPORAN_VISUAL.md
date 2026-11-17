# ALUR LAPORAN BUG VISUAL: Bukuverse

Tambahan untuk `AI_AGENT.md` dan `BLUEPRINT.md`. Tempel bagian 6 ke `AI_AGENT.md`, bagian 2 ke tabel peran di `BLUEPRINT.md`.

## 1. Alur
1. Pemilik proyek merekam video web (HP/desktop) saat bug muncul.
2. **Gemini** menonton video dan menulis **Laporan Bug** (format bagian 3).
3. Laporan teks itu (bukan video) diberikan ke **DeepSeek** (perbaikan kode) dan **Claude** (cek responsivitas/UI).
4. DeepSeek memperbaiki lewat OpenCode, pemilik proyek merekam ulang, Gemini memverifikasi.

Video hanya bisa dibaca Gemini. AI lain bekerja dari laporan teks, jadi laporan harus lengkap.

## 2. Peran
| AI | Tugas |
|---|---|
| Gemini | Menganalisis video: temuan visual, token yang menyimpang, art direction |
| DeepSeek | Pusat project, menerjemahkan laporan jadi prompt OpenCode, perbaikan kode |
| Claude | Cek responsivitas/UI, review perbaikan, mencari akar masalah yang buntu |
| OpenCode | Eksekusi perubahan kode |

## 3. Format Laporan Bug (diisi Gemini, satu bug satu blok)
```
ID: B-001
Waktu di video: 00:12-00:18
Perangkat/lebar layar: (mis. HP 360px / desktop 1280px), mode terang/gelap
Halaman: (Beranda / Hasil / Detail / 404 / Error)
Yang terlihat (fakta): (apa yang tampak, tanpa menebak penyebab)
Yang seharusnya: (rujuk DESIGN_SPEC bagian/komponen/token)
Selisih terhadap spec: (token/teks baku/komponen mana yang menyimpang)
Tingkat: Kritis (merusak fungsi/terpotong/tak terbaca) / Penting / Kecil
Dugaan file: (jika bisa, tandai sebagai DUGAAN)
Bukti tambahan yang dibutuhkan: (mis. URL request dari tab Network, console error)
```
Aturan: pisahkan **fakta** dari **dugaan**; jangan mengusulkan fitur baru; jangan mengubah token tanpa merujuk `DESIGN_SPEC.md`.

## 4. Prompt untuk Gemini (analisis video)
```
Tonton video web Bukuverse terlampir. Acuan desain: DESIGN_SPEC.md (terlampir). Tugasmu: temukan bug visual dan penyimpangan dari spec (glitch/teks terpotong, overflow, kontras, ukuran sentuh, font salah, warna di luar token, komponen tidak konsisten, teks tidak sesuai teks baku).
Tulis laporan memakai format Laporan Bug (ID, Waktu di video, Perangkat, Halaman, Yang terlihat, Yang seharusnya, Selisih terhadap spec, Tingkat, Dugaan file, Bukti tambahan). Satu bug satu blok, urut dari paling parah.
Aturan: jangan menebak penyebab sebagai fakta; jangan menambah fitur atau elemen baru; jika menurutmu spec perlu diubah, tulis terpisah di bagian "USUL PERUBAHAN SPEC" (jangan dicampur dengan bug). Untuk soal data atau query API, tulis bukti apa yang perlu diambil, jangan menyimpulkan dari video.
```

## 5. Prompt untuk DeepSeek (eksekusi perbaikan)
```
Berikut Laporan Bug dari Gemini: [tempel laporan]. Acuan berurutan: DESIGN_SPEC.md (visual), BLUEPRINT.md (teknis), PRD_FINAL.md (kebutuhan). Laporan Gemini adalah temuan, bukan aturan baru.
1) Verifikasi tiap bug terhadap kode saat ini sebelum memperbaiki; kalau tidak terbukti di kode, tandai "perlu bukti".
2) Jika saran bug bertentangan dengan DESIGN_SPEC, JANGAN diterapkan; laporkan konfliknya ke saya.
3) Buat prompt OpenCode per kelompok bug (satu sesi, file terbatas), minta baca ulang file sebelum edit, jalankan lint dan tsc --noEmit, jangan commit.
```

## 6. Tambahan untuk AI_AGENT.md
```
## Laporan Bug Visual
- Bug visual datang dari Laporan Bug (format di ALUR_LAPORAN_VISUAL.md), dibuat Gemini dari video.
- Verifikasi di kode sebelum memperbaiki. Laporan adalah temuan, bukan aturan baru.
- Urutan acuan: DESIGN_SPEC.md (visual) > BLUEPRINT.md (teknis) > PRD_FINAL.md (kebutuhan). Jika laporan bertentangan dengan spec, berhenti dan tanyakan pemilik proyek.
- Perbaiki hanya bug yang disebut di laporan. Jangan menambah fitur atau mengubah token.
- Setelah perbaikan, laporkan: ID bug, file diubah, cara memverifikasi di layar (lebar layar dan mode).
```

## 7. Bug yang butuh bukti selain video
- **Query Google Books tidak tepat**: ambil URL request dari tab Network (DevTools) atau log backend, dan hasil `totalItems`. Video tidak cukup.
- **Glitch teks**: sebutkan lebar layar, mode terang/gelap, dan font yang tampil (cek tab Elements > Computed).
- **Kontras**: ambil nilai warna dari DevTools, jangan dari tebakan visual.
