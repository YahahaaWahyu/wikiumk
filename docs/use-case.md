# Diagram Use Case Wiki UMK

Diagram use case Wiki UMK disusun dari cerita di papan Jira dengan kunci SCRUM. Setiap use case pada diagram dipetakan ke cerita aslinya lewat tabel penelusuran di bagian paling bawah. Alur teknis tiap endpoint dibahas terpisah di [flowchart.md](flowchart.md).

## Legenda

| Simbol | Arti |
|---|---|
| Kotak di luar subgraph | Aktor yang memakai sistem |
| Subgraph | Batas sistem yang mengelilingi use case |
| Oval | Satu use case, yaitu perilaku yang bisa diminta pengguna |
| Akhiran (rencana) | Penanda use case yang menunggu endpoint yang belum ada di [openapi.yaml](../public/openapi.yaml) |
| Panah putus-putus berlabel include | Use case wajib memakai use case lain agar tujuannya tercapai |
| Panah putus-putus berlabel extend | Use case lain menambah perilaku secara opsional |

## Diagram per domain

Diagram dipecah per domain supaya tetap terbaca. Tiap diagram memuat paling banyak sepuluh use case.

### Artikel untuk pembaca

Bagian ini mencakup penelusuran artikel, pembacaan, dan pintu masuk akun. Satu use case di dalamnya masih berstatus rencana.

```mermaid
flowchart TB
    pembaca["Mahasiswa"]

    subgraph batasArtikel [Batas Sistem Wiki UMK Bagian Artikel]
        direction TB
        ucDaftar(["Melihat daftar artikel"])
        ucCari(["Mencari artikel"])
        ucKategori(["Menelusuri artikel per kategori"])
        ucDaftarKategori(["Melihat daftar kategori"])
        ucBaca(["Membaca isi artikel"])
        ucCatat(["Mencatat satu kali baca"])
        ucBookmark(["Menyimpan artikel ke bookmark (rencana)"])
        ucDaftarAkun(["Mendaftar akun"])
        ucLogin(["Login"])
    end

    pembaca --> ucDaftar
    pembaca --> ucBaca
    pembaca --> ucDaftarAkun
    pembaca --> ucLogin

    ucCari -. include .-> ucDaftar
    ucKategori -. include .-> ucDaftar
    ucKategori -. include .-> ucDaftarKategori
    ucBaca -. include .-> ucCatat
    ucBookmark -. extend .-> ucBaca
    ucDaftarAkun -. include .-> ucLogin
```

### Forum yang masih rencana

Seluruh use case pada bagian ini berstatus rencana karena openapi.yaml belum memuat endpoint forum. Aktor tetap mahasiswa karena forum ditujukan untuk mereka.

```mermaid
flowchart TB
    penggunaForum["Mahasiswa"]

    subgraph batasForum [Batas Sistem Forum Versi Rencana]
        direction TB
        ucPosting(["Membuat postingan anonim (rencana)"])
        ucLihatPosting(["Melihat daftar dan detail postingan (rencana)"])
        ucAturan(["Melihat aturan komunitas (rencana)"])
        ucTopik(["Memilih kategori topik (rencana)"])
        ucKomentar(["Berkomentar (rencana)"])
        ucBalas(["Membalas komentar tertentu (rencana)"])
        ucLabel(["Melihat label belum terverifikasi (rencana)"])
        ucLapor(["Melaporkan postingan atau komentar (rencana)"])
        ucUpvote(["Memberi upvote pada jawaban (rencana)"])
        ucNotif(["Menerima notifikasi saat postingan dibalas (rencana)"])
    end

    penggunaForum --> ucPosting
    penggunaForum --> ucLihatPosting

    ucAturan -. include .-> ucPosting
    ucTopik -. include .-> ucPosting
    ucKomentar -. include .-> ucLihatPosting
    ucLabel -. extend .-> ucLihatPosting
    ucLapor -. extend .-> ucLihatPosting
    ucBalas -. extend .-> ucKomentar
    ucUpvote -. extend .-> ucKomentar
    ucNotif -. extend .-> ucBalas
```

### Admin dan moderasi

Bagian ini mencakup pengelolaan artikel dan moderasi forum. Enam use case di antaranya masih berstatus rencana.

```mermaid
flowchart TB
    pengelola["Admin"]

    subgraph batasAdmin [Batas Sistem Admin dan Moderasi]
        direction TB
        ucLoginAdmin(["Login sebagai admin"])
        ucBuat(["Membuat artikel"])
        ucUbah(["Mengubah artikel"])
        ucHapus(["Menghapus artikel"])
        ucKelolaKategori(["Mengelola kategori (rencana)"])
        ucHapusKonten(["Menghapus postingan atau komentar (rencana)"])
        ucIdentitas(["Melihat identitas penulis dilaporkan (rencana)"])
        ucBlokir(["Memblokir akun pelanggar (rencana)"])
        ucSaring(["Menyaring kata kasar otomatis (rencana)"])
        ucBatas(["Menerapkan batas frekuensi posting (rencana)"])
    end

    pengelola --> ucLoginAdmin
    pengelola --> ucSaring
    pengelola --> ucBatas

    ucBuat -. include .-> ucLoginAdmin
    ucUbah -. include .-> ucLoginAdmin
    ucHapus -. include .-> ucLoginAdmin
    ucKelolaKategori -. include .-> ucLoginAdmin
    ucHapusKonten -. include .-> ucLoginAdmin
    ucIdentitas -. extend .-> ucHapusKonten
    ucBlokir -. include .-> ucIdentitas
```

### Aksesibilitas

Bagian ini memuat dua use case yang berasal dari cerita aksesibilitas. Keduanya berstatus To Do tetapi tanpa penanda rencana karena pengerjaannya di sisi antarmuka dan tidak menunggu endpoint di openapi.yaml. Cerita nonfungsional lain tercatat sebagai catatan pada tabel penelusuran.

```mermaid
flowchart TB
    pembacaAkse["Mahasiswa"]
    adminAkse["Admin"]

    subgraph batasAkse [Batas Sistem Aksesibilitas]
        direction TB
        ucInklusif(["Menjelajahi halaman publik dan admin secara inklusif"])
        ucPanel(["Mengatur panel baca"])
    end

    pembacaAkse --> ucInklusif
    adminAkse --> ucInklusif
    pembacaAkse --> ucPanel

    ucPanel -. extend .-> ucInklusif
```

## Tabel penelusuran cerita Jira

Seluruh 37 cerita pada papan Jira tercatat di tabel ini. Kolom use case menunjukkan padanan pada diagram di atas, dan kolom catatan menjelaskan bila cerita itu bukan use case.

| Kunci | Ringkasan cerita | Use case terkait | Status di papan | Catatan |
|---|---|---|---|---|
| SCRUM-7 | Mahasiswa mendaftar dan login supaya bisa memakai forum | Mendaftar akun, Login | Done | Masuk pada diagram artikel untuk pembaca |
| SCRUM-8 | Admin login dengan peran admin untuk mengelola wiki | Login sebagai admin | Done | Penjaga peran admin juga muncul pada alur admin di flowchart.md |
| SCRUM-9 | Melihat daftar artikel wiki | Melihat daftar artikel | Done | Sudah berjalan sesuai openapi.yaml |
| SCRUM-10 | Membaca isi artikel | Membaca isi artikel, Mencatat satu kali baca | Done | Pencatatan baca memakai endpoint terpisah supaya detail bisa di-cache |
| SCRUM-11 | Menelusuri artikel per kategori | Menelusuri artikel per kategori, Melihat daftar kategori | Done | Memakai parameter category pada daftar artikel, daftar kategorinya diambil lebih dulu |
| SCRUM-12 | Mencari artikel lewat kolom pencarian | Mencari artikel | Done | Memakai parameter q pada daftar artikel |
| SCRUM-13 | Membuat artikel baru | Membuat artikel | Done | Khusus admin |
| SCRUM-14 | Mengedit dan menghapus artikel | Mengubah artikel, Menghapus artikel | Done | Khusus admin, hapus bersifat permanen |
| SCRUM-15 | Mengelola kategori | Mengelola kategori | To Do | Rencana karena openapi.yaml belum memuat endpoint tulis kategori |
| SCRUM-16 | Mengisi wiki dengan artikel awal | Tidak ada use case terpisah | Done | Pengisian data lewat seed, bukan perilaku pengguna |
| SCRUM-17 | Membuat postingan secara anonim | Membuat postingan anonim | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-18 | Melihat daftar dan detail postingan | Melihat daftar dan detail postingan | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-19 | Berkomentar di postingan | Berkomentar | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-20 | Membalas komentar tertentu | Membalas komentar tertentu | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-21 | Melihat aturan komunitas sebelum posting | Melihat aturan komunitas | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-22 | Memilih kategori topik di forum | Memilih kategori topik | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-23 | Melihat label belum terverifikasi | Melihat label belum terverifikasi | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-24 | Menghapus postingan dan komentar | Menghapus postingan atau komentar | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-25 | Melaporkan postingan atau komentar | Melaporkan postingan atau komentar | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-26 | Melihat identitas penulis konten dilaporkan | Melihat identitas penulis dilaporkan | To Do | Rencana karena openapi.yaml belum memuat endpoint moderasi |
| SCRUM-27 | Memblokir akun pelanggar | Memblokir akun pelanggar | To Do | Rencana karena openapi.yaml belum memuat endpoint moderasi |
| SCRUM-28 | Menyaring kata kasar otomatis | Menyaring kata kasar otomatis | To Do | Rencana karena openapi.yaml belum memuat endpoint moderasi |
| SCRUM-29 | Memakai batas frekuensi posting | Menerapkan batas frekuensi posting | To Do | Rencana karena openapi.yaml belum memuat endpoint moderasi |
| SCRUM-30 | Website nyaman dibuka di HP dan laptop | Tidak ada use case | To Do | Sifat nonfungsional responsif, diukur lewat pengujian bukan use case |
| SCRUM-31 | Akun pengguna aman | Tidak ada use case | To Do | Sifat nonfungsional keamanan, diukur lewat audit bukan use case |
| SCRUM-32 | Halaman cepat dimuat | Tidak ada use case | To Do | Sifat nonfungsional performa, diukur lewat metrik muat bukan use case |
| SCRUM-33 | Menyimpan artikel ke bookmark | Menyimpan artikel ke bookmark | To Do | Rencana karena openapi.yaml belum memuat endpoint bookmark |
| SCRUM-34 | Memberi upvote pada jawaban | Memberi upvote pada jawaban | To Do | Rencana karena openapi.yaml belum memuat endpoint forum |
| SCRUM-35 | Menerima notifikasi saat postingan dibalas | Menerima notifikasi saat postingan dibalas | To Do | Rencana karena openapi.yaml belum memuat endpoint notifikasi |
| SCRUM-37 | Repository dan kerangka proyek siap | Tidak ada use case | Done | Pekerjaan tim membangun fondasi kode, bukan perilaku pengguna |
| SCRUM-38 | Database dan koneksinya siap | Tidak ada use case | Done | Pekerjaan tim menyiapkan penyimpanan data, bukan perilaku pengguna |
| SCRUM-39 | Hosting atau environment demo siap | Tidak ada use case | To Do | Pekerjaan tim menyiapkan pemasangan, bukan perilaku pengguna |
| SCRUM-40 | Pola dasar tampilan siap | Tidak ada use case | Done | Pekerjaan tim menyusun layout dan navigasi, bukan perilaku pengguna |
| SCRUM-41 | Logo Wiki UMK siap | Tidak ada use case | Done | Pekerjaan tim menyiapkan identitas visual, bukan perilaku pengguna |
| SCRUM-42 | Gambar pratinjau saat link dibagikan | Tidak ada use case | In Progress | Pekerjaan tim menyiapkan meta gambar, bukan perilaku pengguna |
| SCRUM-43 | Fondasi aksesibilitas halaman publik dan admin | Menjelajahi halaman publik dan admin secara inklusif | To Do | Tanpa penanda rencana karena pengerjaannya di sisi antarmuka, masuk pada diagram aksesibilitas |
| SCRUM-44 | Panel baca yang bisa diatur pengguna | Mengatur panel baca | To Do | Tanpa penanda rencana karena pengerjaannya di sisi antarmuka, masuk pada diagram aksesibilitas |

## Berkas terkait

- [flowchart.md](flowchart.md) alur teknis tiap endpoint Wiki UMK
- [DOCUMENTING.md](DOCUMENTING.md) aturan menulis dokumentasi
- [../public/openapi.yaml](../public/openapi.yaml) spesifikasi API versi 0.4.0
