# Wireframe Halaman Sprint 1

Daftar halaman dan state yang perlu digambar desainer sebelum FE mulai. Sumbernya `public/openapi.yaml` versi 0.4.0 dan isi Sprint 1 (SCRUM-7 sampai 14, 31, 37 sampai 42). Halaman yang API-nya belum ada tidak masuk dokumen ini.

Total: 12 halaman, 1 dialog, 12 komponen bersama.

Status 7 Desember 2026: `docs/wireframe/wikiumk-wireframe.figcraft` berisi 49 bingkai di 3 halaman. Semua bingkai hitam-putih low fidelity, sudut siku (radius 0), diukur dari halaman hidup lewat pengukuran elemen. Bingkai yang sudah ada didaftar di [Isi berkas wireframe](#isi-berkas-wireframe). State yang disebut di bawah tetapi tidak ada di daftar itu belum digambar.

## Peta endpoint ke halaman

| Endpoint | Dipakai di |
|---|---|
| `GET /auth/me` | Navbar, semua halaman |
| `POST /auth/login` | `/login` |
| `POST /auth/register` | `/register` |
| `POST /auth/logout` | Navbar |
| `GET /categories` | `/`, `/admin/artikel/baru`, `/admin/artikel/[slug]/ubah` |
| `GET /articles` | `/` dan `/admin` |
| `GET /articles/{slug}` | `/artikel/[slug]`, `/admin/artikel/[slug]/ubah` |
| `POST /articles` | `/admin/artikel/baru` |
| `PUT /articles/{slug}` | `/admin/artikel/[slug]/ubah` |
| `DELETE /articles/{slug}` | `/admin`, dialog konfirmasi hapus |
| `POST /articles/{slug}/read` | `/artikel/[slug]` |
| `POST /api/profile` | `/profil`, bagian ubah nama |
| `POST /api/auth/change-password` | `/profil`, bagian kata sandi |
| `GET /api/auth/list-sessions` | `/profil`, bagian sesi |
| `GET /api/forum/posts` | `/forum`, `/forum/komunitas/[slug]` |
| `GET /api/forum/posts/{id}` | `/forum/[id]` |
| `GET /api/forum/posts/{id}/comments` | `/forum/[id]` |
| `GET /api/forum/categories` | `/forum`, `/forum/baru` |
| `GET /api/forum/communities` | `/forum/komunitas`, `/forum/komunitas/[slug]` |
| `POST /api/forum/communities/{slug}/join` | `/forum/komunitas`, `/forum/komunitas/[slug]` |
| `POST /api/forum/posts` | `/forum/baru` |
| `POST /api/forum/posts/{id}/comments` | `/forum/[id]` |
| `GET /health` | tidak dipakai UI |

## Halaman publik

### 1. Beranda `/`

Endpoint: `GET /categories` dan `GET /articles`.

Isi:

| Bagian | Data yang tampil |
|---|---|
| Kolom cari | kata kunci, dikirim sebagai `q`, maks 100 karakter |
| Chip kategori | `name` dan `articleCount` dari `/categories`, ditambah chip "Semua" |
| Kartu artikel | `title`, `summary`, `category.name`, `author.name`, `createdAt` |
| Paginasi | `page`, `totalPages`, `total` |

State yang perlu digambar:

1. **Memuat.** Skeleton berbentuk kartu, bukan layar kosong. Chip kategori punya skeleton sendiri karena `/categories` dimuat terpisah.
2. **Ada hasil.** Daftar kartu terisi, paginasi tampil hanya bila `totalPages > 1`.
3. **Kosong karena belum ada artikel.** `total = 0` dan tidak ada filter aktif. Pesan "Belum ada artikel", tombol "Buat artikel" hanya muncul untuk admin.
4. **Kosong karena filter tidak cocok.** `total = 0` tetapi `q` atau `category` aktif. Pesan "Tidak ada hasil", tombol "Hapus filter" atau "Hapus pencarian".
5. **Sedang mencari.** Kolom cari terisi, daftar menampilkan "Mencari…" dengan debounce, bukan memuat ulang tiap ketikan.
6. **`/articles` gagal (500).** Banner "Gagal memuat artikel" dan tombol "Coba lagi". Navbar dan footer tetap tampil.
7. **`/categories` gagal (500).** Chip kategori disembunyikan, daftar artikel tetap jalan. Jangan sampai satu endpoint gagal mematikan seluruh halaman.
8. **Parameter tidak valid (400).** Terjadi kalau `page` di bawah 1 atau `perPage` di atas 50. Tampilkan pesan singkat dan kembalikan ke halaman 1.

Catatan: `q`, `category`, dan `page` disimpan di query string supaya tautan bisa dibagikan dan tombol back berfungsi. Di HP, chip kategori digeser mendatar karena tidak muat dalam satu layar.

### 2. Detail artikel `/artikel/[slug]`

Endpoint: `GET /articles/{slug}`, lalu `POST /articles/{slug}/read` setelah isi tampil.

Isi: breadcrumb, judul, kategori, nama penulis, `createdAt`, `readCount`, isi markdown, dan `updatedAt` bila berbeda dari `createdAt`.

State yang perlu digambar:

1. **Memuat.** Skeleton judul dan paragraf.
2. **Tampil.** Isi artikel sudah dirender dari markdown.
3. **Angka baca naik.** `readCount` tampil 120 dari GET, lalu berubah jadi 121 setelah POST selesai. Gambar sebagai perubahan halus, bukan angka yang melompat tanpa sebab.
4. **Artikel tidak ditemukan (404).** Halaman "Artikel tidak ditemukan" dengan tombol ke beranda.
5. **Server gagal (500).** Tombol "Coba lagi".
6. **Admin melihat tombol tambahan.** Tombol "Ubah" dan "Hapus" hanya untuk `role: ADMIN`. Keputusan K-2 menaruh tombol ini di `/admin` saja, jadi state ini baru dipakai kalau keputusan itu diubah.

Catatan: `POST /read` dipanggil sekali per kunjungan, bukan per render ulang, supaya angka tidak naik berkali-kali saat halaman di-refresh React.

### 3. Login `/login`

Endpoint: `POST /auth/login`.

Isi: email, password, tombol "Masuk", tautan "Belum punya akun? Daftar".

State: normal, sedang mengirim (tombol nonaktif bertuliskan "Memproses…"), 401 "Email atau password salah", 400 validasi format email, 500 "Terjadi kesalahan pada server".

Catatan: skema login tidak memasang panjang minimum pada password, jadi validasi di FE cukup format email dan kolom terisi. Pengguna yang sudah login langsung dialihkan, form tidak ditampilkan.

### 4. Daftar akun `/register`

Endpoint: `POST /auth/register`.

Isi: nama (1 sampai 100 karakter), email (maks 254), password (8 sampai 72 karakter, ada petunjuk panjangnya), konfirmasi password (hanya divalidasi di FE, tidak dikirim).

State: normal, sedang mengirim, 400 dengan error per field, **409 "Email sudah terdaftar"** disertai tautan ke `/login`, 500.

Catatan: respons 201 mengembalikan data pengguna tetapi tidak menyetel cookie sesi. Pemakai belum login setelah mendaftar. Keputusan K-1 mengarahkan ke `/login`.

### 5. Halaman tidak ditemukan

Route apa pun yang tidak dikenali.

Isi: ilustrasi atau ikon, kalimat "Halaman tidak ditemukan", tombol ke beranda.

Catatan: 404 untuk route asing dan 404 untuk artikel yang tidak ada sebaiknya memakai komponen yang sama dengan dua kalimat berbeda.

## Halaman admin

Semua halaman di bagian ini punya tiga varian wajib: **401** (sesi habis, dialog ke `/login`), **403** (akun bukan admin, halaman penolakan dengan tombol ke beranda), dan **500**.

### 6. Daftar artikel `/admin`

Endpoint: `GET /articles` (endpoint yang sama dengan beranda), `DELETE /articles/{slug}`.

Isi tabel: judul, kategori, penulis, tanggal dibuat, kolom aksi berisi "Ubah" dan "Hapus". Tombol "Artikel baru" di atas tabel. Paginasi sama dengan beranda.

State:

1. Memuat, isi, kosong ("Belum ada artikel" dan tombol "Buat artikel pertama"), gagal 500.
2. **Dialog konfirmasi hapus.** Menyebut judul artikel, tombol "Batal" dan "Hapus". Lihat butir 9.
3. **Hasil hapus.** Sukses (baris hilang, toast "Artikel dihapus"), 404 (artikel sudah dihapus orang lain, beri tahu lalu muat ulang daftar), 403, 401, 500.

Catatan: `GET /articles` mengembalikan `ArticleSummary` yang tidak memuat `readCount` maupun `updatedAt`. Menampilkan dua kolom itu butuh satu permintaan detail per baris. Keputusan K-7 membuang kedua kolom. Judul di tabel adalah tautan ke halaman detail, sedangkan tombol "Ubah" dan "Hapus" muncul di setiap baris.

### 7. Buat artikel `/admin/artikel/baru`

Endpoint: `POST /articles`, dibantu `GET /categories` untuk pilihan kategori.

Isi form:

| Field | Aturan |
|---|---|
| Judul | wajib, maks 200 karakter, tampilkan penghitung |
| Kategori | wajib, pilihan dari `/categories` (dikirim sebagai slug) |
| Ringkasan | opsional, maks 300 karakter, penghitung |
| Isi | wajib, markdown, minimal 1 karakter |

State: normal, sedang menyimpan, 400 dengan error per field di bawah masing-masing kolom plus ringkasan di atas form, 401, 403, 500. Tombol "Batal" meminta konfirmasi bila sudah ada ketikan.

Catatan: `ArticleInput` tidak punya field `slug`. Slug dibuat server dari judul, jadi form tidak perlu kolom slug. Kolom isi berbentuk editor: bar tab `Tulis` dan `Pratinjau`, toolbar tombol format dan urungkan-ulangi, area tulis, baris bawah `Markdown didukung`. Tab `Pratinjau` masih sebatas gambar. Dependensi render markdown kini sudah tersedia dan dipakai halaman artikel, tetapi hal itu tidak mengubah gambar wireframe. Menghidupkan tab pratinjau tetap di luar lingkup. Lampiran, sebutan, dan baris unggah tidak digambar karena `openapi.yaml` belum punya endpoint unggah.

### 8. Ubah artikel `/admin/artikel/[slug]/ubah`

Endpoint: `GET /articles/{slug}` untuk mengisi form, lalu `PUT /articles/{slug}`.

Bentuk sama dengan halaman buat, dengan tambahan label "Mengubah artikel lama" dan info `updatedAt`.

State tambahan: **404 saat memuat** (artikel sudah dihapus, beda dari 404 saat menyimpan), dan konfirmasi bila ada perubahan yang belum disimpan.

Catatan: slug tidak bisa diubah lewat API. Tampilkan slug sebagai teks statis supaya admin tahu URL artikel tidak ikut berubah saat judul diganti.

### 9. Dialog konfirmasi hapus

Satu komponen, dipakai di `/admin` dan di detail artikel bila K-2 diubah.

Isi: kalimat "Hapus artikel ini?", judul artikel, tombol "Batal" dan "Hapus". State: menunggu, sedang menghapus, gagal dengan tombol "Coba lagi".

### 10. Profil `/profil`

Halaman ini belum ada di kode, jadi bingkainya disusun dari `docs/superpowers/specs/2026-12-06-profil-pengguna.md` dan bukan dari halaman hidup.

Endpoint: `POST /api/profile`, `POST /api/auth/change-password`, `GET /api/auth/list-sessions`.

Isi:

| Bagian | Data yang tampil |
|---|---|
| Ringkasan | avatar bawaan, `name`, `email`, peran, tanggal mendaftar, status email |
| Ubah nama | input nama, pesan galat per field, tombol simpan |
| Kata sandi | sandi sekarang, sandi baru, ulangi sandi baru, centang putus sesi lain |
| Sesi | perangkat, alamat IP, waktu masuk, penanda sesi berjalan, tombol akhiri per baris, tombol akhiri semua kecuali ini |

Bingkai yang digambar:

| Bingkai | Ukuran |
|---|---|
| `/profil (desktop)` | 1440 x 1975 |
| `/profil (ponsel)` | 390 x 2508 |

Belum digambar: kerangka saat `authClient.useSession()` masih `pending`, galat 400 untuk nama kosong, galat 400 untuk sandi salah, dan tautan `Profil` di komponen Navbar.

## Halaman forum

Bagian ini ditambahkan dari `docs/superpowers/plans/2026-12-07-forum.md`, terpisah dari Sprint 1. Forum memakai model diskusi berantai seperti Reddit dan Threads. Penulis tidak menampilkan nama, jadi UI hanya menampilkan label `Anonim`.

### 11. Daftar forum `/forum`

Endpoint: `GET /api/forum/posts` dan `GET /api/forum/categories`.

Isi: breadcrumb, judul halaman, chip kategori (empat kategori plus "Semua"), tautan "Komunitas", tombol "Buat Postingan", kartu postingan (chip kategori, judul, ringkasan, nama komunitas, label `Anonim`, tanggal, jumlah komentar), dan paginasi.

Bingkai yang digambar:

| Bingkai | Ukuran |
|---|---|
| `/forum (desktop)` | 1440 x 1700 |
| `/forum (ponsel)` | 390 x 2060 |

Belum digambar: state memuat, kosong, gagal 500, dan halaman aturan `/forum/aturan`.

### 12. Detail forum `/forum/[id]`

Endpoint: `GET /api/forum/posts/{id}`, `GET /api/forum/posts/{id}/comments`, dan `POST /api/forum/posts/{id}/comments`.

Isi: breadcrumb (Forum, komunitas, kategori), judul, label `Anonim`, nama komunitas, kategori, waktu, isi postingan, jumlah komentar, form komentar (area tulis, penghitung `0 / 2000`, tombol "Kirim"), dan pohon komentar tanpa batas berundak dengan tombol "Balas" di tiap komentar.

Bingkai yang digambar:

| Bingkai | Ukuran |
|---|---|
| `/forum/[id] (desktop)` | 1440 x 1720 |
| `/forum/[id] (ponsel)` | 390 x 2240 |

Catatan: pohon disusun di klien dari larik datar. Indentasi 16 piksel di desktop dan 8 piksel di ponsel. Komentar dan postingan terbaru tampil lebih dulu.

Belum digambar: state memuat, kosong, gagal 500, dan galat 404 postingan.

### 13. Buat postingan `/forum/baru`

Endpoint: `GET /api/forum/categories` dan `POST /api/forum/posts`.

Isi form:

| Field | Aturan |
|---|---|
| Komunitas | wajib, pilih dari daftar komunitas, tampil paling atas |
| Judul | wajib, maks 200 karakter, tampilkan penghitung |
| Kategori | wajib, pilih dari daftar kategori forum |
| Isi | wajib, maks 10000 karakter, tampilkan penghitung |

Bingkai yang digambar:

| Bingkai | Ukuran |
|---|---|
| `/forum/baru (desktop)` | 1440 x 1478 |
| `/forum/baru (ponsel)` | 390 x 1854 |

Catatan: halaman ini butuh login. `POST` menolak permintaan yang header `Origin`-nya tidak cocok.

Belum digambar: state sedang mengirim, galat 400 per field, 401 sesi habis, dan 500.

Catatan nilai `@apple-hig` yang dipakai:

- Label tetap di atas isian dan penghitung karakter di bawah isian.
- Semua tombol dan isian setinggi 44 piksel agar mudah ditekan.
- Tombol "Balas" bergarisbawah agar terlihat sebagai tautan.
- Indentasi pohon komentar menandai tingkat balasan.
- Label tombol memakai kata tindakan, misalnya "Terbitkan" dan "Kirim".
- Penghitung diletakkan dekat isian yang diatur.
- Pemilih komunitas berdiri paling atas karena postingan wajib memuat komunitas.

### 14. Daftar komunitas `/forum/komunitas`

Endpoint: `GET /api/forum/communities`.

Isi: breadcrumb, judul halaman, empat kartu komunitas (nama, jumlah anggota, jumlah postingan, tombol "Gabung"), dan Footer.

Bingkai yang digambar:

| Bingkai | Ukuran |
|---|---|
| `/forum/komunitas (desktop)` | 1440 x 1150 |
| `/forum/komunitas (ponsel)` | 390 x 1680 |

Catatan: gabung bukan syarat menulis postingan. Setelah bergabung tombol "Gabung" berubah jadi "Keluar" dan jumlah anggota ikut berubah.

Belum digambar: state tamu menekan "Gabung", tombol "Keluar", memuat, kosong, dan gagal 500.

### 15. Detail komunitas `/forum/komunitas/[slug]`

Endpoint: `GET /api/forum/communities`, `GET /api/forum/posts` (parameter `community`), dan `POST /api/forum/communities/{slug}/join`.

Isi: breadcrumb, nama komunitas, jumlah anggota dan postingan, tombol "Gabung", baris tulis "Tulis tentang ..." yang menautkan ke `/forum/baru`, dan feed postingan komunitas.

Bingkai yang digambar:

| Bingkai | Ukuran |
|---|---|
| `/forum/komunitas/[slug] (desktop)` | 1440 x 1460 |
| `/forum/komunitas/[slug] (ponsel)` | 390 x 1960 |

Catatan: slug yang tidak ada menampilkan halaman 404. Jumlah anggota berubah tanpa memuat ulang halaman.

Belum digambar: state tamu, tombol "Keluar", komunitas kosong, gagal 500, dan galat 404.

## Komponen bersama

Cukup satu wireframe per komponen, dipakai di semua halaman.

| Komponen | Berkas | Catatan |
|---|---|---|
| Navbar | `Navbar / desktop`, `Navbar / admin`, `Navbar / HP` | tiga varian sesi: belum login, `STUDENT`, `ADMIN` (tambah tautan "Kelola artikel") |
| Footer | `Footer` | statis, tanpa API. Versi HP masih salinan, bukan instance |
| Kartu artikel | `Kartu artikel` | judul, ringkasan, kategori, penulis, tanggal |
| Chip kategori | `Chip kategori` | nama dan jumlah artikel |
| Paginasi | `Paginasi` | nomor halaman, tombol sebelumnya dan berikutnya nonaktif di ujung |
| Skeleton | `Kartu skeleton` | bentuk mengikuti isi yang ditunggu |
| Banner error | `Banner gagal` | pesan dan tombol "Coba lagi" |
| Pesan error per field | di dalam `/admin/artikel/baru (400: error per field)` | di bawah kolom, singkat |
| Dialog sesi berakhir | `Sesi berakhir (401)` | muncul saat 401 di halaman admin, tombol ke `/login` |
| Tombol memproses | **belum** | nonaktif dan berputar saat menunggu |
| Toast | `Toast` | baru "Artikel dihapus", belum "Artikel dibuat" dan "Berhasil keluar" |
| Dialog konfirmasi hapus | `Dialog konfirmasi hapus` | dipakai sebagai instance di `/admin (dialog hapus)` |

Navbar, Footer, dan Dialog konfirmasi hapus adalah komponen FigCraft. Ubah di halaman `03 Komponen`, semua instance ikut berubah.

Navbar perlu satu state lagi: `GET /auth/me` sedang dimuat. Jangan tampilkan tombol "Masuk" lalu berubah jadi nama pengguna, karena itu terlihat seperti kedipan.

## Isi berkas wireframe

Per 7 Desember 2026, `docs/wireframe/wikiumk-wireframe.figcraft` berisi 49 bingkai di 3 halaman.

| Halaman | Jumlah | Bingkai |
|---|---|---|
| `01 Publik` | 32 | Desktop 14, yaitu `/ (desktop)`, `/beranda (desktop)`, `/artikel/[slug] (desktop)`, `login`, `register`, `docs`, `tentang`, `notfound`, `/profil (desktop)`, `/forum (desktop)`, `/forum/[id] (desktop)`, `/forum/baru (desktop)`, `/forum/komunitas (desktop)`, `/forum/komunitas/[slug] (desktop)`. Tablet 2, yaitu `/ (tablet)` dan `/beranda (tablet)`. Ponsel 14, yaitu `/ (ponsel)`, `/beranda (ponsel)`, `artikel`, `loginm`, `registerm`, `docs (ponsel)`, `tentang (ponsel)`, `notfoundm`, `/profil (ponsel)`, `/forum (ponsel)`, `/forum/[id] (ponsel)`, `/forum/baru (ponsel)`, `/forum/komunitas (ponsel)`, `/forum/komunitas/[slug] (ponsel)`. Popup 2, yaitu `popup-menu-ponsel` dan `popup-saring-ponsel` |
| `02 Admin` | 5 | `/admin (desktop)`, `/admin/artikel/baru (desktop)`, `/admin/artikel/[slug]/ubah (desktop)`, `/admin (dialog hapus)`, `/admin/artikel/baru (dialog terbit)` |
| `03 Komponen` | 12 | `Navbar/desktop`, `Navbar/ponsel`, `Navbar/admin`, `Footer/desktop`, `Footer/tablet`, `Footer/ponsel`, `Kartu artikel`, `Kartu skeleton`, `Chip kategori`, `Tombol`, `Field`, `Dialog konfirmasi` |

Navbar dan footer tiap lebar dibuat sebagai komponen lalu dipakai sebagai instance, jadi perbaikan di `03 Komponen` ikut menyebar ke semua bingkai.

Ekspor PNG dari berkas yang sama, dipakai sebagai lampiran di dokumen rencana.

| Berkas | Isi |
|---|---|
| `docs/wireframe/01-publik.png` | Seluruh bingkai `01 Publik`, disusun per perangkat |
| `docs/wireframe/02-admin.png` | Lima bingkai `02 Admin` |
| `docs/wireframe/03-komponen.png` | Dua belas komponen bersama |
| `docs/wireframe/profil.png` | Dua bingkai `/profil`, desktop dan ponsel |
| `docs/wireframe/forum.png` | Sepuluh bingkai forum, lima halaman desktop dan lima halaman ponsel |

State yang tercantum di bagian halaman tetapi tidak muncul di tabel ini belum digambar. Daftar itu tetap jadi daftar kerja.

## Keputusan yang sudah diambil

| No | Keputusan | Alasan |
|---|---|---|
| K-1 | Setelah daftar akun, arahkan ke `/login` | Respons 201 tidak menyetel cookie, jadi pengguna memang belum login |
| K-2 | Tombol "Ubah" dan "Hapus" hanya di `/admin` | Satu tempat untuk aksi berbahaya, halaman publik tetap bersih |
| K-3 | Admin memakai pencarian dan filter yang sama dengan beranda | Endpoint sama, tidak perlu komponen baru |
| K-4 | Jumlah artikel per halaman tetap 10 | `perPage` bisa diubah lewat URL, tapi kontrol tambahan tidak diminta siapa pun |
| K-5 | Editor isi tetap textarea markdown, dibungkus bar tab dan toolbar | Markdown mentah sesuai isi API yang menerima markdown; pratinjau bukan kebutuhan editor karena render ditangani pipeline MDX di halaman artikel |
| K-6 | Setelah simpan, kembali ke `/admin` dengan toast | Admin biasanya menyunting beberapa artikel berturut-turut |
| K-7 | Tabel admin tanpa kolom jumlah baca dan tanggal diperbarui | `ArticleSummary` tidak memuatnya, butuh N+1 permintaan |
| K-8 | Slug ditampilkan statis di form ubah | `ArticleInput` tidak punya field slug, URL tidak ikut berubah |

## Di luar cakupan

Laporan konten, moderasi, dan pengelolaan kategori belum punya endpoint di Sprint 1. Jangan digambar dulu karena bentuknya akan berubah setelah alurnya jelas.

`GET /health` tidak perlu wireframe.

## Urutan pengerjaan

1. Navbar, footer, kartu artikel, chip kategori, paginasi. Semua halaman bergantung pada ini.
2. Beranda dan detail artikel, termasuk state kosong dan gagal.
3. Login dan daftar akun.
4. Daftar admin, buat, ubah, dialog hapus.

Versi HP wajib untuk beranda, detail artikel, dan login. Halaman admin cukup desktop karena jarang dibuka dari HP.
