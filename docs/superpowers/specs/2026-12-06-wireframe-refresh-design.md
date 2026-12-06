# Desain: Rombak wireframe FigCraft menyusul redesain frontend

Tanggal: 2026-12-06 · Status: menunggu persetujuan pengguna

## Intent
Berkas `docs/wireframe/wikiumk-wireframe.figcraft` ketinggalan PR #17 yang merombak
seluruh frontend. Kerangka tiap bingkai harus sama dengan halaman yang dirender
sekarang, supaya dokumen wireframe tetap bisa dipercaya sebagai acuan sprint.

## Goal
- 38 bingkai di 3 halaman figcraft memakai susunan blok yang sama dengan hasil render.
- Navbar dan Footer tetap komponen, sehingga satu perbaikan menyebar ke semua bingkai
  yang memakainya.
- Palet abu-abu wireframe dipertahankan, tanpa warna brand.
- `docs/wireframe-halaman.md` bagian "Isi berkas wireframe" cocok lagi dengan isi berkas
  (sekarang tertulis 36 bingkai, faktanya 38).

## Non-goal
- Mengubah satu baris kode aplikasi.
- Menyalin warna, tipografi, dan ilustrasi brand ke wireframe (itu pendekatan B).
- Menambah bingkai untuk state yang belum digambar, tetapi daftarnya tetap tercatat.

## Approaches
1. **A. Wireframe struktural abu-abu (Dipilih pengguna)** — susunan blok, tinggi, jumlah
   elemen, dan urutannya mengikuti hasil render, warna tetap netral.
2. B. Redraw penuh sesuai design system — warna brand, serif display, ilustrasi kampus.
   Ditolak karena paling lama dan rawan meleset pada jarak nyata.
3. C. Hibrida — struktur mengikuti kode, warna hanya di elemen kunci. Ditolak karena
   wireframe setengah berwarna membingungkan pembacanya.

## Keputusan
- Kode menang tanpa keberatan, sesuai jawaban pengguna.
- Cakupan seluruh 38 bingkai, termasuk state kosong, memuat, 401, 403, 422, 500, 404,
  dialog hapus, dialog simpan, dan 12 bingkai komponen.
- Bingkai setinggi halaman penuh, bukan dipadatkan seperti sekarang. Bingkai lama
  memadatkan seluruh halaman ke 1120 px sehingga tidak bisa dibandingkan dengan render.
- Geometri diambil dari dump DOM hasil render, bukan ditebak. Setiap lapisan punya
  koordinat nyata.
- Urutan kerja komponen dulu lalu halaman. `01 Publik` sudah memakai INSTANCE untuk
  `Navbar / desktop` dan `Footer`, jadi memperbaiki dua komponen itu menyebar ke belasan
  bingkai sekaligus.

## Metode
1. Jalankan `npm start` di port 3000 dan pastikan `prisma/seed.mjs` sudah jalan.
2. Per rute, buka halaman dengan `viewport` selebar bingkai target, tunggu preloader dan
   intro selesai, lalu simpan PNG penuh halaman ke `.capture/`.
3. Dump geometri DOM dari halaman yang sama ke `.capture/outline-<nama>.json` berisi
   tag, kotak batas, teks terpotong, dan kedalaman.
4. Bangun ulang isi bingkai memakai `batch` figcraft, satu panggilan per bingkai.
5. Screenshot bingkai lalu lihat berdampingan dengan PNG penuh halaman.
6. Ulangi pada bingkai state yang butuh persiapan khusus.

## Persiapan khusus per kategori state
| Kategori | Bingkai | Persiapan |
|---|---|---|
| Langsung | `/`, `/artikel/[slug]`, `/login`, `/register`, `/docs`, `404 halaman`, 3 bingkai HP | rute biasa |
| Kueri kosong | `/ (kosong: filter tidak cocok)` | ketik kata kunci yang tidak ada |
| DB kosong | `/ (kosong: belum ada artikel)`, `/admin (kosong)` | jalankan pemeriksaan dengan DB kosong atau pakai filter yang mengosongkan hasil |
| Memuat | `/ (memuat)`, `/admin (memuat)` | throttle CDP lalu tangkap sebelum animasi selesai |
| Galat | `/ (gagal 500)`, `/login (401)`, `/register (422)`, `/admin (403)`, `Sesi berakhir (401)`, `/admin/artikel/baru (400)` | isi form dengan data yang memicu galat |
| Dialog | `/admin (dialog hapus)`, `/admin/artikel/baru (dialog simpan)` | klik tombol aksi |
| Sesi | `Sesi berakhir (401)` | hapus cookie sesi |

Masuk sebagai `admin@dev.com` / `admin123` mengikuti `prisma/seed.mjs:14-17`, memakai
pola `masuk()` yang sudah ada di `scripts/auth-gate.test.mjs:62`.

## Risiko
- **Animasi menghalangi tangkapan.** Preloader dan intro jalan saat halaman dibuka.
  Solusinya menunggu `is-booted` muncul sebelum memotret, sama seperti
  `scripts/capture-wireframe.mjs` sekarang.
- **State DB kosong merusak data.** Mengosongkan tabel untuk satu bingkai bisa
  menghapus artikel seed yang dipakai bingkai lain. Solusinya memakai kueri filter yang
  mengosongkan hasil, bukan menghapus data.
- **`compare_design` tidak cocok untuk pendekatan A.** Alat itu mengukur piksel, jadi
  selisih warna abu-abu terhadap halaman berwarna akan menenggelamkan selisih posisi.
  Verifikasi pakai screenshot dan pengukuran kotak batas.
- **Jumlah operasi besar.** 38 bingkai dengan sekitar 25 lapisan masing-masing mendekati
  950 operasi. Dikerjakan satu `batch` per bingkai supaya bisa dibatalkan per bingkai.
- **Bingkai HP perlu dua lebar.** Bingkai HP memakai lebar 390 px, jadi tangkapan juga
  harus 390 px, bukan 1440 px.

## Verifikasi
- Tiap bingkai punya pasangan PNG penuh halaman di `.capture/`, berdampingan saat dicek.
- Jumlah blok tiap bingkai sama dengan jumlah blok nyata, dihitung dari outline DOM.
- `npm run lint`, `tsc --noEmit`, dan `npm test` tetap hijau karena tidak ada kode yang
  diubah, hanya berkas figcraft dan satu berkas dokumentasi.
- `.capture/` masuk `.gitignore` supaya ratusan PNG penuh halaman tidak ikut ter-commit.

## Open questions
- Bingkai mana yang tetap dipertahankan walau halaman hidupnya sudah tidak punya
  bentuk itu, misalnya paginasi di beranda dan chip kategori. Kode menang, jadi paginasi
  dihapus kalau memang tidak ada. Ditandai dulu di daftar kerja sebelum dibuang.
