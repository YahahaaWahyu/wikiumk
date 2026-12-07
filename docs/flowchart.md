# Flowchart Alur Wiki UMK

Berkas ini merangkum alur API Wiki UMK berdasarkan [public/openapi.yaml](../public/openapi.yaml) versi 0.4.0. Semua path di bawah relatif terhadap `http://localhost:3000/api` sesuai blok `servers`, jadi `GET /articles` berarti `http://localhost:3000/api/articles`. Empat bagian alur di bawah masing-masing memuat dua sampai empat kalimat pengantar, satu diagram flowchart, lalu daftar endpoint terkait beserta operationId. Bagian catatan cakupan dan berkas terkait menyusul tanpa diagram. Pemetaan cerita Jira ke use case dibahas di [use-case.md](use-case.md).

## Alur pendaftaran dan login

Pengguna memilih mendaftar atau masuk, lalu Better Auth menyetel cookie sesi HttpOnly setelah berhasil. Cek sesi memakai getMe yang membalas null tanpa status 401 bila cookie tidak ada. Logout menghapus sesi di server lalu mengatur cookie kedaluwarsa. Kegagalan membalas 400 untuk data tidak valid, 401 untuk email atau kata sandi salah, dan 422 untuk email yang sudah terdaftar.

```mermaid
flowchart TD
    mulai(["Pengguna membuka halaman akses"])
    mulai --> punya{"Sudah punya akun?"}
    punya -->|Belum| formDaftar["Isi nama, email, dan kata sandi"]
    punya -->|Sudah| formLogin["Isi email dan kata sandi"]
    formDaftar --> kirimDaftar["Kirim pendaftaran ke register"]
    kirimDaftar --> daftarOk["Akun dibuat dan cookie sesi disetel"]
    kirimDaftar -->|400| galatData["Data pendaftaran tidak valid"]
    kirimDaftar -->|422| galatEmail["Email sudah terdaftar"]
    formLogin --> kirimLogin["Kirim kredensial ke login"]
    kirimLogin --> loginOk["Cookie sesi disetel"]
    kirimLogin -->|400| galatData
    kirimLogin -->|401| galatSandi["Email atau kata sandi salah"]
    daftarOk --> cek{"Cookie sesi ada?"}
    loginOk --> cek
    cek -->|Ya| sesi["Ambil sesi aktif lewat getMe"]
    cek -->|Tidak| tamu["Lanjut sebagai pengunjung"]
    sesi --> keluar["Akhiri sesi lewat logout"]
    keluar --> keluarOk["Cookie sesi dihapus"]
```

Berikut daftar endpoint terkait.

- `POST /api/auth/sign-up/email` dengan operationId `register`
- `POST /api/auth/sign-in/email` dengan operationId `login`
- `GET /api/auth/get-session` dengan operationId `getMe`
- `POST /api/auth/sign-out` dengan operationId `logout`

## Alur menelusuri artikel

Daftar artikel menerima parameter category untuk filter kategori, q untuk pencarian pada judul dan ringkasan, serta page dan perPage untuk paginasi. Pencarian q dibatasi 100 karakter dan perPage maksimal 50. Respons daftar memakai amplop success dan data bersama objek pagination. Daftar kategori diambil lebih dulu supaya pengguna bisa memilih filter.

```mermaid
flowchart TD
    mulai(["Pengguna membuka halaman artikel"])
    mulai --> kategori["Ambil daftar kategori lewat getCategories"]
    kategori --> filter{"Mau menyaring?"}
    filter -->|Filter kategori| pakaiFilter["Kirim parameter category"]
    filter -->|Pencarian| pakaiCari["Kirim parameter q"]
    filter -->|Tanpa filter| tanpaFilter["Kirim tanpa parameter tambahan"]
    pakaiFilter --> daftar["Ambil daftar artikel lewat getArticles"]
    pakaiCari --> daftar
    tanpaFilter --> daftar
    daftar -->|400| galat["Parameter tidak valid"]
    daftar --> halaman["Terima data bersama pagination"]
    halaman --> lagi{"Masih ada halaman berikutnya?"}
    lagi -->|Ya| naik["Naikkan page lalu ambil lagi"]
    naik --> daftar
    lagi -->|Tidak| selesai["Tampilkan daftar artikel"]
```

Berikut daftar endpoint terkait.

- `GET /categories` dengan operationId `getCategories`
- `GET /articles` dengan operationId `getArticles`

## Alur membaca artikel

Detail artikel diambil berdasarkan slug dan tidak menaikkan jumlah baca supaya responsnya bisa di-cache. Halaman detail kemudian mengirim satu kali baca lewat recordArticleRead untuk menaikkan readCount. Isi artikel disimpan sebagai markdown apa adanya, tanpa langkah pembersihan di server. Slug yang tidak ada membalas 404.

```mermaid
flowchart TD
    mulai(["Halaman detail artikel dibuka"])
    mulai --> ambil["Ambil artikel lewat getArticleBySlug"]
    ambil --> ada{"Artikel ditemukan?"}
    ada -->|Tidak| hilang["Balas 404 artikel tidak ditemukan"]
    ada -->|Ya| tampil["Tampilkan isi markdown"]
    tampil --> catat["Kirim satu kali baca lewat recordArticleRead"]
    catat --> hitung["Terima readCount terbaru"]
    catat -->|404| hilang
```

Berikut daftar endpoint terkait.

- `GET /articles/{slug}` dengan operationId `getArticleBySlug`
- `POST /articles/{slug}/read` dengan operationId `recordArticleRead`

## Alur pengelolaan artikel admin

Pengelolaan artikel dijaga cookie sesi dan peran admin. Tanpa sesi membalas 401 dan dengan sesi non admin membalas 403. Data yang gagal validasi membalas 400 pada saat membuat atau mengubah. Artikel yang slug-nya tidak ada membalas 404 pada saat mengubah atau menghapus.

```mermaid
flowchart TD
    mulai(["Admin membuka halaman kelola artikel"])
    mulai --> sesi{"Cookie sesi valid?"}
    sesi -->|Tidak| g401["Balas 401 belum login"]
    sesi -->|Ya| peran{"Peran admin?"}
    peran -->|Bukan admin| g403["Balas 403 bukan admin"]
    peran -->|Admin| aksi{"Aksi dipilih?"}
    aksi -->|Buat| formBuat["Isi judul, kategori, dan isi"]
    aksi -->|Ubah| formUbah["Pilih artikel lalu isi ulang"]
    aksi -->|Hapus| formHapus["Konfirmasi penghapusan"]
    formBuat --> validBuat{"Data valid?"}
    validBuat -->|Tidak| g400["Balas 400 data tidak valid"]
    validBuat -->|Ya| kirimBuat["Kirim ke createArticle"]
    formUbah --> validUbah{"Data valid?"}
    validUbah -->|Tidak| g400
    validUbah -->|Ya| kirimUbah["Kirim ke updateArticle"]
    formHapus --> kirimHapus["Kirim ke deleteArticle"]
    kirimBuat --> sukses["Artikel baru tersimpan"]
    kirimUbah --> sukses
    kirimHapus --> suksesHapus["Artikel terhapus permanen"]
    kirimUbah -->|404| g404["Balas 404 artikel tidak ditemukan"]
    kirimHapus -->|404| g404
```

Berikut daftar endpoint terkait.

- `POST /articles` dengan operationId `createArticle`
- `PUT /articles/{slug}` dengan operationId `updateArticle`
- `DELETE /articles/{slug}` dengan operationId `deleteArticle`

## Catatan cakupan

Kelola kategori pada SCRUM-15 belum mempunyai endpoint di openapi.yaml sehingga belum digambar. Seluruh forum pada SCRUM-17 sampai SCRUM-29 serta SCRUM-33 sampai SCRUM-35 juga belum mempunyai endpoint di openapi.yaml sehingga belum digambar. Operasi `GET /health` dengan operationId `getHealth` berdiri sendiri untuk memeriksa apakah API hidup dan tidak masuk keempat alur di atas. Semua endpoint di luar auth bisa membalas 500 bila server gagal atau koneksi database putus.

## Berkas terkait

- [use-case.md](use-case.md) diagram use case dan penelusuran cerita Jira
- [DOCUMENTING.md](DOCUMENTING.md) aturan menulis dokumentasi
- [../public/openapi.yaml](../public/openapi.yaml) spesifikasi API versi 0.4.0
