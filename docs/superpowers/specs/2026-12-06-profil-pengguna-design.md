# Rancangan Fitur Profil Pengguna

Rancangan ini diserahkan ke tim dev sebagai acuan pengerjaan. Rencana langkah demi langkah ada di [rencana implementasi](../plans/2026-12-06-profil-pengguna.md).

## Keputusan

| No | Keputusan | Akibat ke rancangan |
|---|---|---|
| K-1 | Profil publik penulis ditunda ke sprint forum | Tidak ada `/profil/[id]`, tidak ada `Author.id`, tidak ada query `author`, `src/proxy.ts` tidak diubah |
| K-2 | Foto memakai avatar bawaan, preset avatar menyusul | Tidak ada input URL, tidak ada validasi URL, `User.image` dibiarkan `null` sampai preset datang |
| K-3 | Ganti email dan hapus akun ditunda | Tidak ada dependensi pengirim email, `change-email` dan `delete-user` tetap mati |

## Cakupan

### Masuk

1. Halaman `/profil` untuk akun sendiri.
2. Mengubah nama.
3. Menampilkan avatar bawaan di profil, Navbar, dan byline.
4. Mengubah kata sandi.
5. Melihat daftar sesi aktif.
6. Mengakhiri satu sesi atau semua sesi kecuali yang berjalan.
7. Menautkan nama pengguna ke `/profil` di empat titik Navbar.

### Keluar

| Dibuang | Alasan |
|---|---|
| Halaman profil publik penulis | K-1 |
| Input dan validasi URL foto | K-2 |
| Unggah berkas avatar | Tidak ada dependensi penyimpanan |
| Ganti email | K-3, `change-email.enabled` mati di `node_modules\better-auth\dist\api\routes\update-user.mjs:435` |
| Hapus akun | K-3, `deleteUser.enabled` mati di `node_modules\better-auth\dist\api\routes\update-user.mjs:306` dan `:385` |
| Verifikasi email | Tidak ada pengirim email |

## Isi fitur

### Rute halaman

Satu halaman baru `src/app/profil/page.tsx` dengan empat bagian.

| Bagian | Isi |
|---|---|
| Ringkasan | avatar, nama, email, peran, tanggal mendaftar, status email |
| Ubah nama | input nama, tombol simpan, pesan galat per field |
| Kata sandi | sandi sekarang, sandi baru, ulangi sandi baru, centang putus sesi lain |
| Sesi | perangkat, alamat IP, waktu masuk, penanda sesi berjalan, tombol akhiri per baris, tombol akhiri semua kecuali ini |

### Avatar bawaan

Satu komponen baru `src/components/Avatar.tsx`. Kalau `src` terisi, render `<img>`. Kalau kosong, render berkas `public/images/avatar-default.svg`. Karena kolom `User.image` selalu `null` hari ini, semua pengguna otomatis memakai avatar bawaan.

Tiga aturan yang harus dipegang supaya preset avatar nanti jadi murah.

- Jangan simpan inisial nama ke database.
- Jangan menyetel `image` saat pendaftaran.
- Biarkan `image` `null`, preset nanti hanya perlu menulis path berkas ke kolom yang sama.

Alternatif yang juga sah adalah inisial nama di atas warna latar, karena tidak butuh berkas sama sekali. Pilih salah satu sebelum mulai, jangan dua-duanya.

### Navbar

| Titik | Sekarang | Jadi |
|---|---|---|
| `src/components/Navbar.tsx:266-269` | `<span>` nama, non-admin desktop | `<Link href="/profil">` |
| `src/components/Navbar.tsx:396-408` | `<span>` nama, semua pengguna mobile | `<Link href="/profil">` |
| `src/components/Navbar.tsx:257-264` | nama admin menaut ke `/admin` | pertahankan `/admin`, tambah tautan profil |
| `src/components/Navbar.tsx:382-392` | tautan `Kelola Artikel` admin mobile | tambah tautan `Profil` |

### Endpoint

Tidak ada endpoint aplikasi baru untuk sandi dan sesi, semuanya sudah terpasang di Better Auth 1.7.28.

| Kebutuhan | Endpoint | Metode | operationId |
|---|---|---|---|
| Baca sesi | `/api/auth/get-session` | GET | `getSession` |
| Ubah nama | `/api/profile` | POST | `updateProfile`, baru |
| Ganti sandi | `/api/auth/change-password` | POST | `changePassword` |
| Daftar sesi | `/api/auth/list-sessions` | GET | `listUserSessions` |
| Akhiri satu sesi | `/api/auth/revoke-session` | POST | tim dev menamai |
| Akhiri semua sesi lain | `/api/auth/revoke-other-sessions` | POST | tim dev menamai |
| Keluar | `/api/auth/sign-out` | POST | sudah dipakai Navbar |

`/api/profile` perlu ada karena `update-user` tidak memvalidasi apa pun. Rutenya memakai `z.record(z.string(), z.any())` di `node_modules\better-auth\dist\api\routes\update-user.mjs:14`, jadi `{"name": 123}` diteruskan apa adanya ke Prisma.

Endpoint aplikasi memakai amplop `{ success, data }` dan membalas galat dengan `{ code, message }`. Endpoint Better Auth tidak memakai amplop itu, sesuai catatan di `public/openapi.yaml`. `/api/profile` berada di sisi aplikasi, jadi wajib memakai amplop aplikasi.

Pemanggilan server ke Better Auth memakai pola yang sudah ada di `src/lib/articles.ts:231`. Untuk endpoint yang menyetel cookie, pemanggilannya harus membawa `returnHeaders` dan `returnStatus`, lalu header hasilnya diteruskan ke respons route.

### Database

Nol migrasi. Kolom `User.name` dan `User.image` sudah ada di `prisma/schema.prisma:17` dan `:20`.

### Validasi dan keamanan

| Aturan | Nilai | Sumber |
|---|---|---|
| Nama wajib, 1 sampai 100 karakter | sejajar `ArticleInput.title` | `src/lib/article-input.ts` |
| Sandi baru minimal 8 karakter | bawaan Better Auth | `node_modules\better-auth\dist\create-context.mjs:186` |
| Sandi sekarang wajib | bawaan | `node_modules\better-auth\dist\api\routes\update-user.mjs:87-90` |
| Header `Origin` wajib | tanpa ini 403 | `docs/autentikasi.md:60` |
| `email` tidak bisa diubah lewat `update-user` | ditolak 400 | `node_modules\better-auth\dist\api\routes\update-user.mjs:64` |
| `token` sesi tidak ditampilkan | itu nilai cookie | `public/openapi.yaml:688-691` |

### Tampilan dan gerak

Ikuti `DESIGN.md`. Kelas `glass-chrome` untuk panel, `btn-fill` untuk tombol utama, warna `ink`, `muted`, `fill`, `line`, `brand`, ikon dari `lucide-react`. Saat `authClient.useSession()` masih `pending`, tampilkan kerangka seperti `src/components/Navbar.tsx:249-253` supaya tidak ada kedipan tombol `Masuk` lalu berubah jadi nama. Hormati `prefersReducedMotion` mengikuti `src/engine`.

### Aksesibilitas

`aria-current="page"` pada tab aktif, `aria-label` pada tiap tombol sesi, fokus terlihat, pesan galat lewat `role="alert"` mengikuti `src/components/Navbar.tsx:423-430`, dan seluruh aksi bisa dijalankan lewat papan ketik.

### Dokumen yang wajib disentuh

| Berkas | Perubahan |
|---|---|
| `public/openapi.yaml` | tambah endpoint profil, naikkan versi `0.4.0` ke `0.5.0` |
| `docs/autentikasi.md` | tambah bagian profil di `## Alur pengguna` |
| `docs/use-case.md` | tambah domain baru dan baris tabel penelusuran |
| `docs/flowchart.md` | tambah tiga bagian alur |
| `docs/wireframe-halaman.md` | tambah halaman profil, perbarui tabel bingkai yang masih tertulis 36 padahal berkas sudah 38 |
| `docs/wireframe/wikiumk-wireframe.figcraft` | gambar bingkai profil desktop dan HP |
| Papan Jira | buat cerita baru, papan belum punya satu pun soal profil |

## Diagram use case

Mengikuti konvensi `docs/use-case.md`, maksimal sepuluh use case per diagram.

### Akun saya

```mermaid
flowchart TB
    subgraph batasAkun [Batas Sistem Wiki UMK Bagian Akun Saya]
        direction TB
        ucMasuk(["Masuk"])
        ucLihat(["Melihat profil sendiri"])
        ucNama(["Mengubah nama profil"])
        ucSandi(["Mengubah kata sandi"])
        ucSesi(["Melihat daftar sesi aktif"])
        ucAkhiriSatu(["Mengakhiri sesi tertentu"])
        ucAkhiriSemua(["Mengakhiri semua sesi lain"])
    end

    mahasiswa["Mahasiswa"] --> ucLihat
    mahasiswa --> ucNama
    mahasiswa --> ucSandi
    mahasiswa --> ucSesi
    mahasiswa --> ucAkhiriSatu
    mahasiswa --> ucAkhiriSemua

    ucLihat -. include .-> ucMasuk
    ucNama -. include .-> ucMasuk
    ucSandi -. include .-> ucMasuk
    ucSesi -. include .-> ucMasuk
    ucAkhiriSatu -. include .-> ucSesi
    ucAkhiriSemua -. include .-> ucSesi
    ucSandi -. extend .-> ucAkhiriSemua
```

Panah `ucSandi` ke `ucAkhiriSemua` menandai pilihan opsional `revokeOtherSessions` yang sudah disediakan `change-password`.

### Profil penulis, disimpan untuk sprint forum

Diagram ini tidak dikerjakan sekarang, tetapi bentuknya sudah dikunci supaya sprint forum tidak mulai dari nol.

```mermaid
flowchart TB
    subgraph batasPublik [Batas Sistem Wiki UMK Bagian Profil Penulis]
        direction TB
        ucHalaman(["Melihat halaman profil penulis"])
        ucArtikel(["Melihat artikel karya penulis"])
    end

    tamu["Tamu"] --> ucHalaman
    mahasiswa["Mahasiswa"] --> ucHalaman
    ucHalaman -. include .-> ucArtikel
```

## Flowchart

### Melihat dan mengubah nama

Pengguna membuka halaman profil, lalu sesi diambil lewat `get-session` yang membalas objek atau `null` tanpa status 401. Nama disimpan lewat `/api/profile`, yang meneruskan ke `update-user` sehingga cookie sesi ikut disegar dan nama baru langsung tampil di Navbar tanpa memuat ulang halaman.

```mermaid
flowchart TD
    mulai(["Pengguna membuka /profil"])
    mulai --> punya{"Cookie sesi ada?"}
    punya -->|Belum| keLogin["Dialih ke /login dengan parameter next"]
    punya -->|Ada| muat["Ambil sesi lewat get-session"]
    muat -->|null| keLogin
    muat -->|objek sesi| tampil["Tampilkan avatar bawaan, nama, email, peran, tanggal daftar"]
    tampil --> isi["Isi nama baru"]
    isi --> kirim["Kirim ke POST /api/profile"]
    kirim -->|200| sukses["Nama tersimpan, sesi diperbarui, toast tampil"]
    kirim -->|400| tolak["Nama kosong atau lebih dari 100 karakter"]
    kirim -->|401| keLogin
    tolak --> isi
    sukses --> tampil
```

### Mengubah kata sandi

`change-password` menerima `currentPassword`, `newPassword`, dan `revokeOtherSessions` sebagai satu permintaan, jadi pilihan memutus sesi lain harus sudah dicentang sebelum dikirim.

```mermaid
flowchart TD
    mulai(["Pengguna membuka tab kata sandi"])
    mulai --> isi["Isi sandi sekarang dan sandi baru"]
    isi --> centang{"Putuskan sesi lain juga?"}
    centang -->|Ya| kirimA["Kirim ke change-password sambil revokeOtherSessions"]
    centang -->|Tidak| kirimB["Kirim ke change-password saja"]
    kirimA --> sukses["Sandi baru tersimpan dan sesi ini tetap aktif"]
    kirimB --> sukses
    kirimA -->|400| tolak["Sekarang salah atau sandi baru kurang 8 karakter"]
    kirimB -->|400| tolak
    kirimA -->|401| keLogin["Sesi berakhir, dialih ke /login"]
    kirimB -->|401| keLogin
    tolak --> isi
```

### Sesi aktif

`list-sessions` membalas larik mentah tanpa amplop `success`, berbeda dari endpoint aplikasi. `revoke-session` minta `token` milik sesi target dan membalas `{ status }`. Mencabut sesi yang sedang berjalan membersihkan cookie, jadi baris sesi berjalan diberi penanda dan tombolnya disembunyikan.

```mermaid
flowchart TD
    mulai(["Pengguna membuka tab sesi"])
    mulai --> ambil["Ambil daftar lewat list-sessions"]
    ambil --> daftar["Tampilkan perangkat, alamat IP, waktu masuk, penanda sesi ini"]
    daftar --> pilih{"Pilih aksi"}
    pilih -->|Akhiri satu| kirimSatu["Kirim revoke-session dengan token sesi itu"]
    pilih -->|Akhiri semua kecuali ini| kirimSemua["Kirim revoke-other-sessions"]
    pilih -->|Batal| selesai(["Selesai"])
    kirimSatu --> muatUlang["Muat ulang daftar sesi"]
    kirimSemua --> muatUlang
    muatUlang --> daftar
```

## Risiko

`update-user` menerima bidang apa pun lewat `z.record(z.string(), z.any())` di `node_modules\better-auth\dist\api\routes\update-user.mjs:14`. Tanpa pembungkus `/api/profile`, nilai bertipe apa pun diteruskan ke Prisma.

Pemanggilan `auth.api.*` dari dalam route handler wajib meneruskan `headers`, kalau tidak resolusi baseURL dinamis gagal seperti terlihat di `node_modules\better-auth\dist\api\to-auth-endpoints.mjs:20`.

`src/proxy.ts:15-17` hanya menjaga `/admin/:path*`, jadi `/profil` harus menangani tamu sendiri. Menambah matcher sekarang akan menghalangi profil publik di sprint forum, jadi tangani di halaman.

Tidak ada pengendali laju di endpoint auth. Form ganti sandi bisa dipanggil berulang, dan itu sudah begitu sebelum fitur ini.

## Yang belum diperiksa

Subagen tiga kali ditolak kuota gratis, jadi seluruh verifikasi dikerjakan sendiri dan tidak ada pemeriksaan silang dari pihak kedua. Klaim bahwa `{"name": 123}` berakhir sebagai galat server disusun dari ketiadaan validasi di rute, bukan dari pengamatan langsung ke server berjalan.
