# Tugas Fitur Profil, Pembagian Tim FE dan BE

Dokumen ini memotong rencana implementasi yang sudah ada menjadi dua jalur kerja, satu untuk tim frontend dan satu untuk tim backend, supaya tidak ada yang mengerjakan task orang lain atau berhenti di tengah karena tidak tahu bergantung pada siapa.

Rencana lengkap ada di [rencana implementasi profil](2026-12-06-profil-pengguna.md) dan rancangannya ada di [spesifikasi profil](../specs/2026-12-06-profil-pengguna-design.md).

## Baca dulu sebelum buka kode

Dua berkas ini acuan, tidak ada yang berdiri sendiri di luar keduanya.

- `docs/superpowers/specs/2026-12-06-profil-pengguna-design.md` berisi apa yang masuk, apa yang keluar, kontrak endpoint, diagram alur, dan risiko
- `docs/superpowers/plans/2026-12-06-profil-pengguna.md` berisi tujuh task langkah demi langkah, berkas yang dibuat, perintah uji, dan pesan commit

Aturan main repo ada di `CONTRIBUTING.md` dan `AGENTS.md`. Empat yang paling sering menjebak, jangan jalankan `pnpm` sebab menaikkan `packageManager` dan menulis ulang `pnpm-lock.yaml`, pakai `npm run lint` dan `npm test`, commit memakai daftar path eksplisit bukan `git add -A`, dan tulisan dalam repo memakai bahasa Indonesia tanpa em dash maupun titik dua.

Acuan visual untuk tim FE ada di `docs/wireframe/profil.png`, berisi dua bingkai jadi yaitu desktop 1440 x 1975 dan ponsel 390 x 2508. Kalau PNG kurang detail, `docs/wireframe/wikiumk-wireframe.figcraft` memuat ukuran dan posisi tiap elemen, dan `docs/wireframe-halaman.md` memuat inventarisnya.

## Peta ketergantungan

```mermaid
flowchart LR
    t1["Task 1 Validasi input"] --> t3["Task 3 Endpoint ubah nama"]
    t2["Task 2 Avatar"] --> t4["Task 4 Halaman profil"]
    t3 --> t4
    t1 --> t4
    t4 --> t5["Task 5 Sesi aktif"]
    t4 --> t6["Task 6 Kata sandi"]
    t5 --> t7["Task 7 Spesifikasi dan dokumentasi"]
    t6 --> t7
```

## Pembagian

| Tim | Task | Keluaran | Uji kelulusan |
|---|---|---|---|
| BE | 1 Validasi input | `src/lib/profile-input.ts` | `node --test tests/profile-input.test.mjs`, 3 uji |
| BE | 3 Endpoint ubah nama | `src/app/api/profile/route.ts` | pemeriksaan 1 sampai 3 `scripts/profile-gate.test.mjs` |
| BE | 7 bagian kontrak | `public/openapi.yaml` naik ke `0.5.0`, `docs/autentikasi.md` | YAML valid, lint lulus |
| FE | 2 Avatar | `public/images/avatar-default.svg`, `src/components/Avatar.tsx` | `npm test` lulus |
| FE | 4 Halaman profil | `src/app/profil/page.tsx`, empat titik di `src/components/Navbar.tsx` | pemeriksaan 4 dan 5 gate test |
| FE | 5 Sesi aktif | bagian Sesi di halaman yang sama | pemeriksaan 6 sampai 8 |
| FE | 6 Kata sandi | bagian Kata sandi | pemeriksaan 9 dan 10 |
| FE | 7 bagian dokumen | `docs/use-case.md`, `docs/flowchart.md`, `docs/wireframe-halaman.md` | `npm test` tetap lulus |

Urutan kerja tim BE, Task 1 lalu Task 3 lalu bagian kontrak di Task 7.

Urutan kerja tim FE, Task 2 lalu Task 4 lalu Task 5 lalu Task 6 lalu bagian dokumen di Task 7.

## Titik temu antar tim

`scripts/profile-gate.test.mjs` dipakai berdua dan bertambah tiap task. Tim BE menulis pemeriksaan 1 sampai 3 pada Task 3, tim FE menulis pemeriksaan 4 sampai 10 pada Task 4 sampai 6. Jangan menyentuh milik tim lain, sebab dua orang yang mengubah satu berkas yang sama dari cabang berbeda pasti kena konflik.

Kontrak yang dipegang tim FE terhadap tim BE, `POST /api/profile` menerima `{ name }` dengan header `Origin`, membalas amplop `{ success, data }` pada sukses dan `{ code, message }` pada galat, serta mengirim ulang cookie sesi sehingga nama baru langsung tampil di Navbar. Kalau `src/app/api/profile/route.ts` belum ada saat tim FE mulai Task 4, kerjakan Task 2 dulu dan minta Task 3 diselesaikan lebih dulu.

Cabang disarankan berurutan, tim BE merge lebih dulu supaya endpoint sudah ada saat tim FE menguji halaman.

Endpoint Better Auth tidak memakai amplop aplikasi, sesuai catatan di `public/openapi.yaml`, jadi jangan membungkus ulang `list-sessions`, `revoke-session`, maupun `revoke-other-sessions` saat membaca responsnya.

## Definition of Done

**Tim BE selesai kalau** `npm test` lulus semua, pemeriksaan 1 sampai 3 gate test lulus, `{"name": 123}` dibalas 400 bukan 500, `public/openapi.yaml` valid pada versi `0.5.0`, dan `docs/autentikasi.md` memuat bagian profil.

**Tim FE selesai kalau** `npm run lint` dan `npm test` lulus, gate test sampai pemeriksaan 10 lulus, halaman dicek di lebar 375 dan 1280 piksel, `authClient.useSession()` yang masih `pending` menampilkan kerangka bukan kedipan tombol `Masuk`, seluruh tombol sesi bisa dijalankan papan ketik dengan `aria-label`, dan `User.image` tetap `null`.

**Dikerjakan berdua** bagian dokumentasi di Task 7, sebab `docs/DOCUMENTING.md` mewajibkan pembaruan dokumen pada pull request yang sama dengan perubahan kode.

Uji gerbang membutuhkan server yang sudah berjalan dan akun seed `student@dev.com` dengan sandi `student123`.

## Jangan lakukan

- Jangan jalankan `pnpm`, cukup `npm run lint`, `npm test`, atau `node --test`
- Jangan ubah `scripts/auth-gate.test.mjs`, hasilnya wajib tetap sama
- Jangan menyetel `User.image`, biarkan `null` untuk semua pengguna
- Jangan buat endpoint selain `/api/profile`, sandi dan sesi sudah disediakan Better Auth
- Jangan tambah migrasi database, kolom `User.name` dan `User.image` sudah ada di `prisma/schema.prisma`
- Jangan mengubah berkas milik tim lain saat bekerja di berkas bersama
- Jangan mengubah `src/lib/profile-input.ts` agar memuat Prisma, auth, maupun `next/server`, supaya ujinya tetap bisa jalan tanpa ketiganya

## Titik paling sering salah

Lima catatan dari bagian Review Focus di rencana implementasi. Ini yang paling mudah lolos dari perhatian.

1. Nama bertipe apa pun diteruskan ke Prisma sehingga berakhir sebagai galat 500 kalau `parseProfileInput({ name: 123 })` tidak diuji. Dites di Task 1.
2. Pengunjung tanpa cookie harus dialihkan ke `/login`, bukan melihat halaman profil kosong. Dites di Task 4.
3. Baris sesi yang sedang berjalan tidak boleh mempunyai tombol akhiri, kalau ada pengguna justru keluar dari akunnya sendiri. Diperiksa manual di Task 5.
4. Nama baru harus tampil di Navbar tanpa memuat ulang halaman, artinya `set-cookie` ikut dikirim pada respons 200. Dites di Task 3 pemeriksaan 3 dan Task 4.
5. Tautan profil harus muncul di lebar mobile juga, bukan hanya desktop. Diperiksa manual di Task 4 pada 375 dan 1280 piksel.

## Setelah selesai

Kembali ke `docs/superpowers/plans/2026-12-06-profil-pengguna.md` dan centang seluruh checkbox task yang sudah lulus. Daftar yang belum digambar di wireframe, yaitu kerangka sesi `pending`, galat 400 nama kosong, galat 400 sandi salah, dan tautan `Profil` di komponen Navbar, tetap tercatat di `docs/wireframe-halaman.md` dan bukan bagian dari Definition of Done.
