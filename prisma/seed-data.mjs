// Data seed kategori dan artikel pengembangan Wiki UMK.
// Salinan dari src/lib/data.ts agar pnpm seed tetap berjalan mandiri
// di Node 20+ meski data dummy di src/lib/data.ts nanti dihapus.

export const CATEGORIES = [
  { slug: "akademik", name: "Akademik", description: null },
  { slug: "organisasi", name: "Organisasi", description: null },
  { slug: "lainnya", name: "Lainnya", description: null },
];

const sampleContent = `## Latar belakang

Pengumuman ini berlaku untuk seluruh mahasiswa Universitas Muria Kudus pada semester berjalan. Mahasiswa diminta membaca ketentuan di bawah ini sebelum mengirimkan berkas.

## Ketentuan

- Berkas dikumpulkan melalui fakultas masing-masing paling lambat batas waktu yang ditentukan.
- Format berkas mengikuti pedoman penulisan universitas.
- Pertanyaan dapat disampaikan kepada panitia melalui kontak resmi.

Mahasiswa yang tidak memenuhi ketentuan akan diproses pada periode berikutnya.`;

const ujiContent = `Halaman ini menguji semua yang bisa muncul di blog. Kalau ada bagian yang tampak aneh, itu bahan perbaikan pipeline, bukan salah tulis.

## Teks Inline

Paragraf biasa dengan **bold**, *italic*, ***bold dan italic***, ~~strikethrough~~, dan \`inline code\`.

Inline code berisi karakter aneh: \`\` \`backtick\` \`\`, \`$HOME\`, \`{kurung kurawal}\`, \`<tag>\`, dan \`a | b\`.

Link [internal](/about) dan [eksternal](https://example.com). Link dengan judul: [contoh](https://example.com "Judul link").

Autolink telanjang: https://example.com dan email halo@example.com.

Baris pertama dengan hard break\\
baris kedua setelah hard break.

HTML entity: &amp; &copy; &nbsp;selesai.

Emoji dan unicode: 🚀 café naïve 日本語.

Escape: \\*bukan italic\\*, \\_bukan italic\\_, \\[bukan link\\]. Referensi catatan kaki pertama.[^1]

## Heading

# Heading Satu di Body

## Heading Dua

### Heading Tiga

#### Heading Empat

##### Heading Lima

###### Heading Enam

## Heading dengan \`Inline Code\`

## Heading dengan [Link](/about) dan *Emphasis*

## Heading dengan tanda tanya? Dan koma, titik.

## Emoji 🚀 dan unicode café

## Heading dengan math $a^2 + b^2 = c^2$

## Heading yang sengaja dibuat sangat panjang sekali supaya terlihat bagaimana teks membungkus di dalam kolom artikel yang lebarnya tujuh ratus piksel ini

## Duplicate Heading

## Duplicate Heading

### Heading setelah duplicate tanpa paragraf

## List

- Item pertama
- Item kedua dengan \`inline code\`
- Item ketiga dengan [link](/blog)

1. Langkah satu
2. Langkah dua
3. Langkah tiga

- Level satu
  - Level dua
    - Level tiga
      - Level empat

1. Ordered satu
   1. Ordered dua
      1. Ordered tiga

1. Campuran
   - anak unordered
     1. cucu ordered
2. Item kedua

- Item longgar pertama

- Item longgar kedua

- Item longgar ketiga

- Item dengan kode:

  \`\`\`ts
  const x = 1;
  \`\`\`

- Item dengan dua paragraf.

  Paragraf kedua di dalam item yang sama.

- [x] Tugas selesai
- [ ] Tugas belum
  - [x] Anak tugas selesai
  - [ ] Anak tugas belum

## Blok

> Kutipan biasa.

> > Kutipan bersarang.

> Kutipan dengan list:
>
> - satu
> - dua

---

<div className="border border-border-hairline p-4 my-6">
  Blok JSX dengan elemen div.
</div>

<details>

<summary>Detail yang bisa dibuka</summary>

Isi di dalam details.

</details>

*Fig 1. Pola caption memakai paragraf italic.*

## Tabel

| Kolom A | Kolom B |
|---|---|
| Isi A | Isi B |

| Kiri | Tengah | Kanan |
|:---|:---:|---:|
| satu | dua | tiga |
| \`kode\` | [link](/about) | |

| Satu | Dua | Tiga | Empat | Lima | Enam | Tujuh |
|---|---|---|---|---|---|---|
| sel panjang sekali yang harusnya membuat tabel ini butuh scroll horizontal di layar kecil | b | c | d | e | f | g |

| Hanya Header | Kolom Kedua |
|---|---|

| Math A | Math B |
|---|---|
| $x^2$ | $y^2$ |

## Kode

\`\`\`php
<?php
echo "halo";
\`\`\`

\`\`\`ts
const harga = "$5";
const total = 10;
\`\`\`

\`\`\`bash
echo "$HOME"
\`\`\`

\`\`\`json
{ "a": 1, "b": [2, 3] }
\`\`\`

\`\`\`
Fence tanpa bahasa.
\`\`\`

\`\`\`ts title="contoh.ts"
const berjudul = true;
\`\`\`

\`\`\`ts {1,3}
const satu = 1;
const dua = 2;
const tiga = 3;
\`\`\`

\`\`\`ts
const barisPanjang = "ini baris yang sengaja dibuat sangat panjang sekali supaya kita bisa melihat apakah blok kode melakukan scroll di dalam kotaknya sendiri tanpa membuat seluruh halaman ikut melebar ke samping";
\`\`\`

\`\`\`
\`\`\`

Kode dengan karakter khusus: \`<div>\`, \`a & b\`, \`x > y\`.

## Math

Inline math $E = mc^2$ dan $O(n \\log n)$.

$$
T(n) = 2T\\left(\\frac{n}{2}\\right) + O(n)
$$

$$
\\begin{aligned}
(a + b)^2 &= a^2 + 2ab + b^2 \\\\
(a - b)^2 &= a^2 - 2ab + b^2
\\end{aligned}
$$

Math dengan perbandingan $x < y$ dan $a \\& b$.

Harga $5 dan $10 tidak boleh menjadi math. Math di catatan kaki juga diuji.[^math]

$$
\\sum_{i=1}^{n} \\frac{x_i^2}{\\sigma_i^2} + \\prod_{j=1}^{m} \\left(1 + \\frac{y_j}{\\tau_j}\\right) + \\int_{0}^{\\infty} e^{-t^2}\\,dt = \\frac{\\sqrt{\\pi}}{2} + \\cdots
$$

## Gambar

![Gambar markdown](https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop)

<BlogImage
  src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop"
  alt="BlogImage dengan dimensi"
  width="1200"
  height="800"
/>

<BlogImage
  src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop"
  alt="BlogImage dengan prop ekspresi"
  width={1200}
  height={800}
/>

<BlogImage
  src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop"
  width="1200"
  height="800"
/>

<a href="https://example.com">
  <BlogImage
    src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop"
    alt="Gambar di dalam link"
    width="1200"
    height="800"
  />
</a>

![Gambar rusak](https://example.com/tidak-ada.jpg)

## Mermaid

\`\`\`mermaid
flowchart LR
    A[Markdown] --> B[remark]
    B --> C[rehype]
    C --> D[HTML]
\`\`\`

\`\`\`mermaid
sequenceDiagram
    participant U as User
    participant S as Server
    U->>S: Request
    S-->>U: Response
\`\`\`

\`\`\`mermaid
flowchart LR
    A[Label yang sangat panjang sekali untuk menguji pembungkusan teks di dalam kotak diagram] --> B[Label lain yang juga panjang]
\`\`\`

\`\`\`mermaid
flowchart LR
    A[Start] -->
\`\`\`

## MDX dan JSX

Inline JSX: <span className="font-mono text-primary">teks span</span>.

JSX dengan prop string sudah diuji di bagian gambar. Prop ekspresi \`width={1200}\` juga sudah.

{/* komentar jsx */}

Komentar HTML \`<!-- komentar -->\` tidak didukung MDX. Menulisnya sebagai teks biasa akan menggagalkan build, jadi di sini hanya dicatat.

## Stress dan Edge

Kata tanpa spasi: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.

Paragraf panjang: ini paragraf yang sengaja dipanjangkan untuk melihat ritme baris, jarak antar paragraf, dan perilaku pembungkusan teks pada kolom sempit. Kalimatnya diulang beberapa kali dengan variasi supaya tidak persis sama. Membaca paragraf panjang di layar kecil menguji lebar baris, tinggi baris, dan margin bawah. Kalau salah satu nilai itu meleset, mata akan cepat lelah. Panjang yang nyaman biasanya enam puluh sampai delapan puluh karakter per baris. Di layar lebar, kolom artikel tujuh ratus piksel sudah mendekati batas itu. Di layar ponsel, teks harus tetap terbaca tanpa scroll horizontal. Paragraf ini juga menguji apakah ada kata yang terpotong aneh atau spasi yang hilang. Kalimat demi kalimat ditambahkan sampai beberapa baris penuh. Tidak ada maksud lain selain mengisi ruang. Kalau semuanya benar, paragraf ini terlihat seperti tulisan biasa. Kalau ada yang salah, akan terlihat sebagai jarak yang janggal atau baris yang terlalu rapat. Itu tandanya token tipografi perlu dicek.




Tiga baris kosong di atas paragraf ini.

Baris dengan trailing spaces di belakang.  
Baris kedua setelah dua spasi.

## Elemen Tier 3

Format lanjutan: <u>teks bawah</u>, <mark>sorot</mark>, pangkat x<sup>2</sup>, indeks x<sub>2</sub>, <font color="#d32f2f">teks merah</font>, dan <font color="#1565c0">teks biru</font>.

<div align="center">Paragraf rata tengah.</div>

<div align="right">Paragraf rata kanan.</div>

Emoji sebagai teks biasa: 🎓 📚 ✅ ⭐.

## Penutup

Halaman ini selesai. Semua fitur di atas harus tampil tanpa error di console.

[^1]: Footnote pertama.

[^math]: Rumus di catatan kaki: $e^{i\pi} + 1 = 0$.
`;

const expandSummary = (title, summary) =>
  `${summary}\n\nPengumuman resmi ini dapat ditanyakan kepada fakultas masing-masing. Detail jadwal dan persyaratan lengkap mengikuti ketentuan ${title.toLowerCase()} yang berlaku saat ini.`;

export const ARTICLES = [
  {
    slug: "beasiswa-ppm-2026",
    title: "Beasiswa PPM 2026 Dibuka",
    summary: "Pendaftaran beasiswa PPM tahun 2026 dibuka mulai Januari.",
    categorySlug: "akademik",
    createdAt: "2026-01-12T00:00:00.000Z",
    content: sampleContent,
    readCount: 121,
    updatedAt: "2026-01-14T00:00:00.000Z",
  },
  {
    slug: "jadwal-uas-semester-ganjil",
    title: "Jadwal UAS Semester Ganjil",
    summary: "Jadwal ujian akhir semester ganjil sudah dapat diunduh.",
    categorySlug: "akademik",
    createdAt: "2026-01-10T00:00:00.000Z",
    content: expandSummary(
      "Jadwal UAS Semester Ganjil",
      "Jadwal ujian akhir semester ganjil sudah dapat diunduh melalui portal akademik.",
    ),
    readCount: 98,
    updatedAt: "2026-01-10T00:00:00.000Z",
  },
  {
    slug: "pendaftaran-kkn-gelombang-2",
    title: "Pendaftaran KKN Gelombang 2",
    summary: "Pendaftaran kuliah kerja nyata gelombang kedua dibuka.",
    categorySlug: "akademik",
    createdAt: "2026-01-08T00:00:00.000Z",
    content: expandSummary(
      "Pendaftaran KKN Gelombang 2",
      "Pendaftaran kuliah kerja nyata gelombang kedua dibuka bagi mahasiswa yang belum mengikuti gelombang pertama.",
    ),
    readCount: 76,
    updatedAt: "2026-01-08T00:00:00.000Z",
  },
  {
    slug: "seminar-nasional-teknologi",
    title: "Seminar Nasional Teknologi",
    summary: "Seminar nasional bertema teknologi terbuka untuk umum.",
    categorySlug: "organisasi",
    createdAt: "2026-01-05T00:00:00.000Z",
    content: expandSummary(
      "Seminar Nasional Teknologi",
      "Seminar nasional bertema teknologi terbuka untuk mahasiswa dan dosen.",
    ),
    readCount: 64,
    updatedAt: "2026-01-05T00:00:00.000Z",
  },
  {
    slug: "pengumuman-libur-akhir-tahun",
    title: "Pengumuman Libur Akhir Tahun",
    summary: "Kegiatan akademik diliburkan selama akhir tahun.",
    categorySlug: "akademik",
    createdAt: "2026-01-02T00:00:00.000Z",
    content: expandSummary(
      "Pengumuman Libur Akhir Tahun",
      "Kegiatan akademik diliburkan selama akhir tahun dan berjalan normal kembali pada awal semester.",
    ),
    readCount: 52,
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    slug: "lomba-karya-tulis-mahasiswa",
    title: "Lomba Karya Tulis Mahasiswa",
    summary: "Lomba karya tulis mahasiswa tingkat universitas dibuka.",
    categorySlug: "organisasi",
    createdAt: "2025-12-28T00:00:00.000Z",
    content: expandSummary(
      "Lomba Karya Tulis Mahasiswa",
      "Lomba karya tulis mahasiswa tingkat universitas dibuka dengan tiga bidang karya.",
    ),
    readCount: 31,
    updatedAt: "2025-12-28T00:00:00.000Z",
  },
  {
    slug: "perubahan-kurikulum-semester-genap",
    title: "Perubahan Kurikulum Semester Genap",
    summary: "Beberapa mata kuliah mengalami perubahan bobot sks.",
    categorySlug: "akademik",
    createdAt: "2025-12-22T00:00:00.000Z",
    content: expandSummary(
      "Perubahan Kurikulum Semester Genap",
      "Beberapa mata kuliah mengalami perubahan bobot sks pada semester genap.",
    ),
    readCount: 47,
    updatedAt: "2025-12-22T00:00:00.000Z",
  },
  {
    slug: "bimbingan-skripsi-angkatan-2023",
    title: "Bimbingan Skripsi Angkatan 2023",
    summary: "Jadwal bimbingan skripsi angkatan 2023 diumumkan.",
    categorySlug: "akademik",
    createdAt: "2025-12-18T00:00:00.000Z",
    content: expandSummary(
      "Bimbingan Skripsi Angkatan 2023",
      "Jadwal bimbingan skripsi angkatan 2023 diumumkan untuk seluruh program studi.",
    ),
    readCount: 88,
    updatedAt: "2025-12-18T00:00:00.000Z",
  },
  {
    slug: "pemilihan-presiden-mahasiswa",
    title: "Pemilihan Presiden Mahasiswa",
    summary: "Pendaftaran pasangan calon presiden mahasiswa dibuka.",
    categorySlug: "organisasi",
    createdAt: "2025-12-15T00:00:00.000Z",
    content: expandSummary(
      "Pemilihan Presiden Mahasiswa",
      "Pendaftaran pasangan calon presiden mahasiswa dibuka selama satu minggu.",
    ),
    readCount: 112,
    updatedAt: "2025-12-15T00:00:00.000Z",
  },
  {
    slug: "workshop-penulisan-jurnal",
    title: "Workshop Penulisan Jurnal",
    summary: "Workshop penulisan jurnal ilmiah untuk mahasiswa tingkat akhir.",
    categorySlug: "akademik",
    createdAt: "2025-12-11T00:00:00.000Z",
    content: expandSummary(
      "Workshop Penulisan Jurnal",
      "Workshop penulisan jurnal ilmiah untuk mahasiswa tingkat akhir diselenggarakan dua hari.",
    ),
    readCount: 43,
    updatedAt: "2025-12-11T00:00:00.000Z",
  },
  {
    slug: "beasiswa-bantuan-ukt",
    title: "Beasiswa Bantuan UKT",
    summary: "Pendaftaran bantuan biaya kuliah tahap dua dibuka.",
    categorySlug: "akademik",
    createdAt: "2025-12-08T00:00:00.000Z",
    content: expandSummary(
      "Beasiswa Bantuan UKT",
      "Pendaftaran bantuan biaya kuliah tahap dua dibuka bagi mahasiswa terdampak.",
    ),
    readCount: 134,
    updatedAt: "2025-12-08T00:00:00.000Z",
  },
  {
    slug: "agenda-wisuda-periode-1",
    title: "Agenda Wisuda Periode I",
    summary: "Pelaksanaan wisuda periode pertama dijadwalkan Maret.",
    categorySlug: "akademik",
    createdAt: "2025-12-04T00:00:00.000Z",
    content: expandSummary(
      "Agenda Wisuda Periode I",
      "Pelaksanaan wisuda periode pertama dijadwalkan pada Maret mendatang.",
    ),
    readCount: 96,
    updatedAt: "2025-12-04T00:00:00.000Z",
  },
  {
    slug: "turnamen-futsal-antar-fakultas",
    title: "Turnamen Futsal Antar Fakultas",
    summary: "Turnamen futsal antar fakultas memasuki babak penyisihan.",
    categorySlug: "organisasi",
    createdAt: "2025-11-30T00:00:00.000Z",
    content: expandSummary(
      "Turnamen Futsal Antar Fakultas",
      "Turnamen futsal antar fakultas memasuki babak penyisihan grup.",
    ),
    readCount: 57,
    updatedAt: "2025-11-30T00:00:00.000Z",
  },
  {
    slug: "pelatihan-kepemimpinan-mahasiswa",
    title: "Pelatihan Kepemimpinan Mahasiswa",
    summary: "Pelatihan kepemimpinan untuk pengurus organisasi mahasiswa.",
    categorySlug: "organisasi",
    createdAt: "2025-11-26T00:00:00.000Z",
    content: expandSummary(
      "Pelatihan Kepemimpinan Mahasiswa",
      "Pelatihan kepemimpinan untuk pengurus organisasi mahasiswa berlangsung tiga hari.",
    ),
    readCount: 39,
    updatedAt: "2025-11-26T00:00:00.000Z",
  },
  {
    slug: "pengumuman-pendaftaran-laboratorium",
    title: "Pengumuman Pendaftaran Laboratorium",
    summary: "Pendaftaran asisten laboratorium semester genap dibuka.",
    categorySlug: "akademik",
    createdAt: "2025-11-21T00:00:00.000Z",
    content: expandSummary(
      "Pengumuman Pendaftaran Laboratorium",
      "Pendaftaran asisten laboratorium semester genap dibuka bagi mahasiswa tingkat akhir.",
    ),
    readCount: 44,
    updatedAt: "2025-11-21T00:00:00.000Z",
  },
  {
    slug: "kegiatan-bakti-sosial-desa",
    title: "Kegiatan Bakti Sosial Desa",
    summary: "Bakti sosial mahasiswa dilaksanakan di desa binaan.",
    categorySlug: "lainnya",
    createdAt: "2025-11-17T00:00:00.000Z",
    content: expandSummary(
      "Kegiatan Bakti Sosial Desa",
      "Bakti sosial mahasiswa dilaksanakan di desa binaan Universitas Muria Kudus.",
    ),
    readCount: 28,
    updatedAt: "2025-11-17T00:00:00.000Z",
  },
  {
    slug: "jadwal-praktikum-semester-genap",
    title: "Jadwal Praktikum Semester Genap",
    summary: "Jadwal praktikum tiap program studi sudah dirilis.",
    categorySlug: "akademik",
    createdAt: "2025-11-13T00:00:00.000Z",
    content: expandSummary(
      "Jadwal Praktikum Semester Genap",
      "Jadwal praktikum tiap program studi sudah dirilis dan dapat dilihat di portal.",
    ),
    readCount: 61,
    updatedAt: "2025-11-13T00:00:00.000Z",
  },
  {
    slug: "kompetisi-debat-bahasa-indonesia",
    title: "Kompetisi Debat Bahasa Indonesia",
    summary: "Kompetisi debat antar fakultas memasuki tahap final.",
    categorySlug: "organisasi",
    createdAt: "2025-11-09T00:00:00.000Z",
    content: expandSummary(
      "Kompetisi Debat Bahasa Indonesia",
      "Kompetisi debat antar fakultas memasuki tahap final pekan depan.",
    ),
    readCount: 35,
    updatedAt: "2025-11-09T00:00:00.000Z",
  },
  {
    slug: "panduan-penulisan-proposal-tugas-akhir",
    title: "Panduan Penulisan Proposal Tugas Akhir",
    summary: "Panduan terbaru penulisan proposal tugas akhir diterbitkan.",
    categorySlug: "akademik",
    createdAt: "2025-11-05T00:00:00.000Z",
    content: expandSummary(
      "Panduan Penulisan Proposal Tugas Akhir",
      "Panduan terbaru penulisan proposal tugas akhir diterbitkan oleh direktorat kemahasiswaan.",
    ),
    readCount: 72,
    updatedAt: "2025-11-05T00:00:00.000Z",
  },
  {
    slug: "pameran-karya-seni-mahasiswa",
    title: "Pameran Karya Seni Mahasiswa",
    summary: "Pameran karya seni mahasiswa digelar selama satu pekan.",
    categorySlug: "lainnya",
    createdAt: "2025-10-31T00:00:00.000Z",
    content: expandSummary(
      "Pameran Karya Seni Mahasiswa",
      "Pameran karya seni mahasiswa digelar selama satu pekan di gedung serbaguna.",
    ),
    readCount: 26,
    updatedAt: "2025-10-31T00:00:00.000Z",
  },
  {
    slug: "pengumuman-perpustakaan-digital",
    title: "Pengumuman Perpustakaan Digital",
    summary: "Akses perpustakaan digital kini dapat digunakan dari rumah.",
    categorySlug: "lainnya",
    createdAt: "2025-10-27T00:00:00.000Z",
    content: expandSummary(
      "Pengumuman Perpustakaan Digital",
      "Akses perpustakaan digital kini dapat digunakan dari rumah menggunakan akun kampus.",
    ),
    readCount: 54,
    updatedAt: "2025-10-27T00:00:00.000Z",
  },
  {
    slug: "kalender-akademik-2026",
    title: "Kalender Akademik 2026",
    summary: "Kalender akademik tahun 2026 resmi diterbitkan.",
    categorySlug: "akademik",
    createdAt: "2025-10-22T00:00:00.000Z",
    content: expandSummary(
      "Kalender Akademik 2026",
      "Kalender akademik tahun 2026 resmi diterbitkan memuat libur dan jadwal perkuliahan.",
    ),
    readCount: 143,
    updatedAt: "2025-10-22T00:00:00.000Z",
  },
  {
    slug: "uji-markdown",
    title: "Uji Markdown",
    summary: "Uji menyeluruh pipeline markdown, dari teks inline hingga tabel dan diagram.",
    categorySlug: "lainnya",
    createdAt: "2025-10-15T00:00:00.000Z",
    content: ujiContent,
    readCount: 42,
    updatedAt: "2025-10-15T00:00:00.000Z",
  },
];

// Data seed forum. Disalin dari data contoh yang dulu ada di
// src/lib/forum-data.ts agar pnpm seed tetap berjalan mandiri.

export const FORUM_CATEGORIES = [
  { slug: "diskusi", name: "Diskusi" },
  { slug: "tanya-jawab", name: "Tanya Jawab" },
  { slug: "berbagi", name: "Berbagi" },
  { slug: "aspirasi", name: "Aspirasi" },
];

export const FORUM_COMMUNITIES = [
  {
    slug: "informatika",
    name: "Teknik Informatika",
    description: "Ruang mahasiswa Teknik Informatika untuk diskusi praktikum, pemrograman, KRS, dan proyek akhir.",
    rules: [
      "Sertakan konteks semester atau mata kuliah saat bertanya.",
      "Dilarang meminta atau membagikan bocoran soal ujian.",
    ],
  },
  {
    slug: "beasiswa",
    name: "Beasiswa",
    description: "Berbagi info beasiswa internal, KIP Kuliah, LPDP, serta tips lolos berkas dan wawancara.",
    rules: [
      "Cantumkan sumber resmi atau tenggat pendaftaran bila membagikan info.",
      "Hindari tautan afiliasi atau promosi di luar konteks beasiswa.",
    ],
  },
  {
    slug: "organisasi",
    name: "Organisasi",
    description: "Ruang koordinasi UKM, BEM, HMP, kepanitiaan acara kampus, dan rekrutmen relawan.",
    rules: [
      "Sebutkan nama kegiatan dan periode pelaksanaan secara jelas.",
      "Gunakan bahasa yang membangun saat memberi masukan acara.",
    ],
  },
  {
    slug: "kampus",
    name: "Kampus",
    description: "Obrolan seputar fasilitas kampus, parkir, kantin, perpustakaan, dan kehidupan mahasiswa Kudus.",
    rules: [
      "Sampaikan kritik fasilitas secara objektif dan beradab.",
      "Jangan menyebut nama petugas atau individu secara personal.",
    ],
  },
];

export const FORUM_POSTS = [
  {
    id: "post-krs-semester-genap",
    title: "Tips menyusun jadwal KRS supaya tidak bentrok dengan praktikum lab",
    content:
      "Buat teman-teman semester 3 ke atas, sebaiknya cek jadwal blok praktikum laboratorium dulu sebelum mengunci mata kuliah pilihan. Semester lalu banyak yang harus revisi KRS di minggu kedua karena slot praktikum sore beririsan dengan kelas teori.\n\nKalau ada yang punya daftar jam kosong lab terbaru, boleh bagikan di komentar supaya angkatan bawah juga terbantu.",
    categorySlug: "berbagi",
    communitySlug: "informatika",
    score: 28,
    createdAt: "2026-12-14T08:30:00.000Z",
  },
  {
    id: "post-beasiswa-ukt-2026",
    title: "Apakah pengajuan keringanan UKT semester depan perlu surat pengantar prodi?",
    content:
      "Saya sedang menyiapkan berkas bantuan UKT periode genap. Di panduan tertulis melampirkan surat keterangan penghasilan dan kartu keluarga, tetapi ada teman yang bilang perlu pengantar dari kaprodi juga. Ada yang sudah pernah mengajukan di semester sebelumnya?",
    categorySlug: "tanya-jawab",
    communitySlug: "beasiswa",
    score: 19,
    createdAt: "2026-12-13T14:15:00.000Z",
  },
  {
    id: "post-jam-buka-perpus",
    title: "Usulan perpanjangan jam layanan perpustakaan saat pekan UAS",
    content:
      "Menjelang pekan UAS, ruang baca lantai dua sering penuh sejak siang dan tutup pukul 16.00 terasa terlalu cepat bagi mahasiswa yang baru selesai kelas sore. Akan sangat membantu jika selama dua minggu ujian perpustakaan bisa buka hingga pukul 20.00.",
    categorySlug: "aspirasi",
    communitySlug: "kampus",
    score: 42,
    createdAt: "2026-12-12T10:00:00.000Z",
  },
  {
    id: "post-skripsi-judul",
    title: "Cara menentukan topik skripsi yang realistis dikerjakan dalam satu semester",
    content:
      "Banyak mahasiswa terjebak memilih judul yang terlalu luas di awal sehingga revisi berulang kali saat seminar proposal. Fokus pada satu masalah spesifik dengan data yang mudah diakses jauh lebih aman dan tetap bernilai akademik tinggi.",
    categorySlug: "diskusi",
    communitySlug: "informatika",
    score: 15,
    createdAt: "2026-12-11T09:20:00.000Z",
  },
  {
    id: "post-open-recruitment-ukm",
    title: "Diskusi jadwal open recruitment UKM agar tidak menumpuk di satu minggu",
    content:
      "Setiap awal semester ganjil hampir semua UKM membuka stand di pekan yang sama. Bagaimana kalau kalender pengenalan UKM dibagi dua gelombang supaya mahasiswa baru bisa mengenal tiap unit dengan lebih tenang?",
    categorySlug: "diskusi",
    communitySlug: "organisasi",
    score: 11,
    createdAt: "2026-12-10T16:40:00.000Z",
  },
  {
    id: "post-wawancara-beasiswa",
    title: "Pertanyaan yang paling sering muncul saat wawancara beasiswa daerah",
    content:
      "Untuk yang baru pertama kali ikut seleksi wawancara beasiswa pemerintah daerah, pertanyaan apa yang biasanya ditanyai selain rencana studi dan kontribusi setelah lulus?",
    categorySlug: "tanya-jawab",
    communitySlug: "beasiswa",
    score: 9,
    createdAt: "2026-12-09T11:05:00.000Z",
  },
];

export const FORUM_COMMENTS = [
  {
    id: "cmt-1",
    postId: "post-krs-semester-genap",
    parentId: null,
    content: "Setuju banget, kemarin kelas sore sempat bentrok sama praktikum jaringan karena langsung klik simpan di hari pertama.",
    createdAt: "2026-12-14T09:10:00.000Z",
  },
  {
    id: "cmt-1-1",
    postId: "post-krs-semester-genap",
    parentId: "cmt-1",
    content: "Biasanya di papan pengumuman lab lantai 1 ditempel jadwal blok praktikum dua hari sebelum KRS dibuka.",
    createdAt: "2026-12-14T09:25:00.000Z",
  },
  {
    id: "cmt-1-1-1",
    postId: "post-krs-semester-genap",
    parentId: "cmt-1-1",
    content: "Terima kasih infonya, nanti saya coba cek ke gedung lab sebelum isi KRS.",
    createdAt: "2026-12-14T09:40:00.000Z",
  },
  {
    id: "cmt-2",
    postId: "post-krs-semester-genap",
    parentId: null,
    content: "Kalau sudah terlanjur bentrok, ajukan surat pindah shift ke koordinator asisten lab di minggu pertama kuliah.",
    createdAt: "2026-12-14T08:55:00.000Z",
  },
  {
    id: "cmt-3",
    postId: "post-beasiswa-ukt-2026",
    parentId: null,
    content: "Semester kemarin cukup minta tanda tangan dosen wali di formulir pengajuan, baru diteruskan ke bagian kemahasiswaan.",
    createdAt: "2026-12-13T15:00:00.000Z",
  },
  {
    id: "cmt-3-1",
    postId: "post-beasiswa-ukt-2026",
    parentId: "cmt-3",
    content: "Pastikan berkas penghasilan orang tua dilegalisasi kelurahan agar tidak dikembalikan saat verifikasi.",
    createdAt: "2026-12-13T15:30:00.000Z",
  },
  {
    id: "cmt-4",
    postId: "post-jam-buka-perpus",
    parentId: null,
    content: "Dukung penuh usulan ini, apalagi mahasiswa yang kos sangat terbantu kalau ruang baca buka sampai malam.",
    createdAt: "2026-12-12T11:20:00.000Z",
  },
  {
    id: "cmt-5",
    postId: "post-skripsi-judul",
    parentId: null,
    content: "Mulai dari membaca 5 sampai 10 jurnal terbaru dua tahun terakhir sangat membantu menemukan celah penelitian yang pas.",
    createdAt: "2026-12-11T10:15:00.000Z",
  },
];

// Mahasiswa sudah bergabung di dua komunitas supaya tautan "Keluar" langsung
// teruji pada akun seed student@dev.com.
export const FORUM_MEMBERSHIPS = [
  { communitySlug: "informatika", user: "student@dev.com" },
  { communitySlug: "organisasi", user: "student@dev.com" },
];
