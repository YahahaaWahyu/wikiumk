# Tugas Fitur Profil, Pembagian Tim FE dan BE

Dokumen ini membagi rencana implementasi menjadi dua jalur kerja. Jalur pertama untuk tim frontend. Jalur kedua untuk tim backend. Pembagian ini mencegah dua orang mengerjakan task yang sama. Pembagian ini juga mencegah pekerjaan berhenti karena tidak tahu bergantung pada siapa.

Rencana lengkap ada di [rencana implementasi profil](2026-12-06-profil-pengguna.md). Rancangannya ada di [spesifikasi profil](../specs/2026-12-06-profil-pengguna-design.md).

## Hasil yang diharapkan

Bagian ini menyebut keadaan situs setelah seluruh tujuh task selesai. Pakai bagian ini sebagai patokan saat menilai pekerjaan.

- Pengunjung tanpa cookie membuka `/profil` dan dialihkan ke `/login?next=%2Fprofil`. Pengunjung itu tidak melihat halaman kosong.
- Pengguna yang login membuka `/profil` dan melihat empat bagian, yaitu ringkasan, ubah nama, kata sandi, dan sesi.
- Di desktop lebar 1280 piksel, bulatan avatar tampil di kanan Navbar dan membuka dropdown menu berisi identitas akun, tautan `Profil`, tautan `Kelola Artikel` untuk admin, pengalih tema, dan tombol `Keluar`. Di mobile lebar 375 piksel, tautan `Profil` tampil di dalam drawer menu.
- Nama berubah lewat `POST /api/profile` dengan panjang 1 sampai 100 karakter. FE memanggil `refetch()` dan `router.refresh()` setelah sukses, sehingga nama baru diharapkan langsung tampil di Navbar tanpa memuat ulang halaman.
- Avatar bawaan tampil di halaman profil dan di Navbar. `User.image` tetap `null` untuk semua pengguna. Saat `src` kosong, `Avatar.tsx` menampilkan ikon siluet inline adaptif tema (`bg-chrome` dan `text-muted`), sementara berkas statis `public/images/avatar-default.svg` tetap tersedia.
- Sandi baru berlaku kalau panjangnya minimal 8 karakter. Pesan galat muncul di halaman saat sandi terlalu pendek.
- Centang `Putuskan sesi lain juga?` memutus sesi lain pada permintaan yang sama. Sesi yang sedang berjalan tetap bertahan.
- Bagian sesi menampilkan `userAgent`, `ipAddress`, dan `createdAt` tiap sesi. Token sesi tidak pernah tampil.
- Sesi yang sedang berjalan ditandai `Sesi ini`. Baris itu tidak mempunyai tombol akhiri.
- `public/openapi.yaml` naik ke versi `0.5.0` dan memuat operasi `updateProfile` serta `listUserSessions`.
- `docs/autentikasi.md`, `docs/use-case.md`, `docs/flowchart.md`, dan `docs/wireframe-halaman.md` memuat isi profil.
- `npm run lint`, `npm test`, dan gate test dengan 10 pemeriksaan lulus semua.

Desain halaman profil ikut gaya bahasa desain yang sudah ada. Acuan lengkapnya ada di `DESIGN.md`.

- Warna datang dari token yang sudah dipakai halaman lain, yaitu `--paper`, `--surface`, `--ink`, `--muted`, `--line`, dan `--brand`.
- Jarak mengikuti kisi 4 piksel seperti halaman lain.
- Huruf memakai Zodiak, Switzer, dan Azeret Mono yang sudah terpasang. Tidak ada huruf baru.
- Kontrol utama seperti tombol dan isian mempunyai tinggi minimal 44 piksel.
- Halaman terbaca dalam mode terang dan mode gelap.

## Baca dulu sebelum buka kode

Dua berkas berikut adalah acuan utama. Baca keduanya sebelum menulis kode. Tidak ada yang berdiri sendiri di luar keduanya.

- `docs/superpowers/specs/2026-12-06-profil-pengguna-design.md` memuat cakupan fitur, kontrak endpoint, diagram alur, dan risiko.
- `docs/superpowers/plans/2026-12-06-profil-pengguna.md` memuat tujuh task langkah demi langkah. Isinya juga daftar berkas yang dibuat, perintah uji, dan pesan commit.

Aturan repo ada di `CONTRIBUTING.md` dan `AGENTS.md`. Empat aturan berikut paling sering dilanggar.

- Jangan jalankan `pnpm`. Perintah itu menaikkan `packageManager` dan menulis ulang `pnpm-lock.yaml`.
- Pakai `npm run lint` dan `npm test` untuk menjalankan pemeriksaan.
- Commit memakai daftar path eksplisit. Jangan pakai `git add -A`.
- Tulisan dalam repo memakai bahasa Indonesia. Jangan pakai em dash maupun titik dua.

Acuan visual untuk tim FE ada di `docs/wireframe/profil.png`. Berkas itu memuat dua bingkai jadi, yaitu desktop 1440 x 1975 piksel dan ponsel 390 x 2508 piksel. Kalau PNG kurang detail, buka `docs/wireframe/wikiumk-wireframe.figcraft`. Berkas itu memuat ukuran dan posisi tiap elemen. Inventarisnya ada di `docs/wireframe-halaman.md`.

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

Urutan kerja tim BE berjalan berurutan. Kerjakan Task 1, lalu Task 3, lalu bagian kontrak di Task 7.

Urutan kerja tim FE berjalan berurutan. Kerjakan Task 2, lalu Task 4, lalu Task 5. Kerjakan Task 6, lalu bagian dokumen di Task 7.

## Titik temu antar tim

`scripts/profile-gate.test.mjs` dipakai kedua tim. Berkas ini bertambah setiap kali satu task selesai. Tim BE menulis pemeriksaan 1 sampai 3 pada Task 3. Tim FE menulis pemeriksaan 4 sampai 10 pada Task 4 sampai 6. Jangan menyentuh bagian milik tim lain. Dua orang yang mengubah satu berkas yang sama dari cabang berbeda pasti kena konflik.

Tim FE memakai kontrak ini dari tim BE.

- `POST /api/profile` menerima `{ name }` dengan header `Origin`.
- Respons sukses memakai amplop `{ success, data }`.
- Respons galat yang dibaca FE saat ini memakai `body?.message` dengan kode status HTTP sesuai konteks (`400`, `401`, `403`, `404`, `500`), sehingga sertakan field `message` yang jelas pada amplop galat.
- Respons mengirim ulang cookie sesi bila diperlukan agar `refetch()` dan `router.refresh()` langsung memperbarui nama di Navbar dan dropdown akun.
- Saat `POST /api/profile` belum ada (`404`), `ProfileClient.tsx` menampilkan pesan bahwa endpoint ubah nama belum tersedia di server.
- Kalau `src/app/api/profile/route.ts` belum ada saat tim FE mulai Task 4, kerjakan Task 2 dulu. Minta tim BE menyelesaikan Task 3 lebih dulu.

Cabang sebaiknya digabung berurutan. Tim BE merge lebih dulu. Endpoint sudah ada saat tim FE menguji halaman.

Endpoint Better Auth tidak memakai amplop aplikasi. Hal ini tercatat di `public/openapi.yaml`. Jadi jangan membungkus ulang `list-sessions`, `revoke-session`, maupun `revoke-other-sessions` saat membaca responsnya.

## Definition of Done

Tim BE selesai kalau semua butir berikut terpenuhi.

- `npm test` lulus semua.
- Pemeriksaan 1 sampai 3 gate test lulus.
- Server membalas `{"name": 123}` dengan kode 400, bukan 500.
- `public/openapi.yaml` valid pada versi `0.5.0`.
- `docs/autentikasi.md` memuat bagian profil.

Tim FE selesai kalau semua butir berikut terpenuhi.

- `npm run lint` dan `npm test` lulus.
- Gate test lulus sampai pemeriksaan 10.
- Halaman dicek pada lebar 375 dan 1280 piksel.
- `authClient.useSession()` yang masih `pending` menampilkan kerangka. Tombol `Masuk` tidak berkedip.
- Seluruh tombol sesi bisa dijalankan papan ketik dan mempunyai `aria-label`.
- `User.image` tetap `null`.

Bagian dokumentasi di Task 7 dikerjakan bersama. `docs/DOCUMENTING.md` mewajibkan pembaruan dokumen pada pull request yang sama dengan perubahan kode.

Gate test membutuhkan server yang sudah berjalan. Gate test juga membutuhkan akun seed `student@dev.com` dengan sandi `student123`.

## Jangan lakukan

- Jangan jalankan `pnpm`. Cukup `npm run lint`, `npm test`, atau `node --test`.
- Jangan ubah `scripts/auth-gate.test.mjs`. Hasilnya wajib tetap sama.
- Jangan menyetel `User.image`. Biarkan `null` untuk semua pengguna.
- Jangan buat endpoint selain `/api/profile`. Sandi dan sesi sudah disediakan Better Auth.
- Jangan tambah migrasi database. Kolom `User.name` dan `User.image` sudah ada di `prisma/schema.prisma`.
- Jangan mengubah berkas milik tim lain saat bekerja di berkas bersama.
- Jangan memuat Prisma, auth, maupun `next/server` di `src/lib/profile-input.ts`. Uji berkas itu harus tetap jalan tanpa ketiganya.

## Titik paling sering salah

Lima catatan berikut diambil dari bagian Review Focus di rencana implementasi. Lima hal ini paling mudah lolos dari perhatian.

1. Nama bertipe apa pun diteruskan ke Prisma. Akibatnya server membalas galat 500 kalau `parseProfileInput({ name: 123 })` tidak diuji. Uji hal ini di Task 1.
2. Pengunjung tanpa cookie harus dialihkan ke `/login`. Pengunjung itu tidak boleh melihat halaman profil kosong. Uji hal ini di Task 4.
3. Baris sesi yang sedang berjalan tidak boleh mempunyai tombol akhiri. Kalau ada, pengguna justru keluar dari akunnya sendiri. Periksa hal ini secara manual di Task 5.
4. Nama baru harus tampil di Navbar tanpa memuat ulang halaman. Artinya `set-cookie` ikut dikirim pada respons 200. Uji hal ini di Task 3 pemeriksaan 3 dan di Task 4.
5. Tautan profil harus muncul pada lebar mobile. Tautan itu tidak boleh hanya muncul di desktop. Periksa hal ini secara manual di Task 4 pada 375 dan 1280 piksel.

## Status terkini

Bagian frontend fitur profil (`src/app/profil/page.tsx`, `src/components/ProfileClient.tsx`, `src/components/Avatar.tsx`, `public/images/avatar-default.svg`, `src/proxy.ts`, serta dropdown akun di `src/components/Navbar.tsx`) sudah selesai dibuat dan lolos `npm test`, `npm run lint`, `npm run build`, serta `npx tsc --noEmit`. Pengalihan `GET /profil` tanpa cookie (`307` ke `/login?next=%2Fprofil`), `GET /images/avatar-default.svg` (`200`), serta `GET /profil` dan `GET /api/auth/list-sessions` dengan sesi `student@dev.com` (`200`) sudah diuji lewat permintaan HTTP.

Beberapa penyesuaian UI terbaru di sisi FE juga sudah diterapkan, yaitu badge `Admin` tenang tanpa titik biru di kiri bulatan profil desktop, penyatuan tombol `Kelola Artikel` dan `Keluar` di dropdown akun maupun kartu ringkasan `/profil`, warna merah semantik pada semua tombol `Keluar`, pemotongan alamat IPv6 panjang dengan `Tooltip` kustom pada tabel sesi, serta perbaikan aturan `:focus` agar input hanya memiliki satu garis border aktif.

Yang belum dikerjakan atau belum diuji adalah Task 1 (`src/lib/profile-input.ts` beserta unit test), Task 3 (`src/app/api/profile/route.ts`), pembaruan Task 7 (`public/openapi.yaml` versi `0.5.0`, `docs/autentikasi.md`, `docs/use-case.md`, `docs/flowchart.md`, dan `docs/wireframe-halaman.md`), `scripts/profile-gate.test.mjs`, serta tangkapan layar visual peramban penuh pada lebar `375` dan `1280` piksel.

## Setelah selesai

Kembali ke `docs/superpowers/plans/2026-12-06-profil-pengguna.md`. Centang seluruh checkbox task yang sudah lulus. Daftar yang belum digambar di wireframe tetap tercatat di `docs/wireframe-halaman.md`. Daftar itu memuat kerangka sesi `pending`, galat 400 nama kosong, galat 400 sandi salah, dan tautan `Profil` di komponen Navbar. Daftar itu bukan bagian dari Definition of Done.
