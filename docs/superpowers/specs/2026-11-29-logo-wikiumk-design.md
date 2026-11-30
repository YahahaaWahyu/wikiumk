# Desain: Pasang logo Wiki UMK (SCRUM-41)

Tanggal: 2026-11-29 · Status: disetujui pengguna ("ya")

## Intent
Identitas visual konsisten: logo SVG tampil di navbar, footer, dan halaman 404
sesuai Acceptance Criteria SCRUM-41.

## Goal
- Logo terpasang di navbar dan footer; halaman 404 ikut (sudah memakai Navbar+Footer).
- Jalur literal AC `public/logo.svg` terpenuhi.
- Di HP logo tidak menutupi teks navigasi (tinggi tetap, `shrink-0`).
- Versi terang/gelap tetap tersedia di `public/logo/` (AC versi).

## Non-goal
- Mode gelap (situs bertema terang).
- SCRUM-42 (gambar pratinjau/OG) dan pembenahan isi folder `public/logo/`.

## Approaches
1. **`logo-wikiumk-fix.svg` sebagai logo utama** — warna penuh navy+kuning,
   komposisi lanskap; salin ke `public/logo.svg`; ganti kotak placeholder navbar
   dan teks footer. **(Dipilih)**
2. Mono hitam `logo-light.svg` — lebih tenang, identitas warna hilang.
3. Emblem `umk-academic-orbit-emblem.svg` + teks "Wiki UMK" manual — dua
   elemen yang harus dirawat bersama.

## Keputusan (sebagaimana disetujui)
- `public/logo.svg` = salinan `logo-wikiumk-fix.svg` (jalur literal AC); varian
  lain tetap di `public/logo/`.
- Navbar: `<img src="/logo.svg" alt="Logo Wiki UMK">` setinggi `h-14`, `shrink-0`,
  menggantikan `<span class="bg-dark">` + teks "Wiki UMK"; area brand tetap
  `lg:w-[300px]`, tinggi baris tetap `h-16`. (`h-14` mengalahkan `h-8` awal:
  bbox konten hanya 47% tinggi kanvas, per hitungan di rencana.)
- Footer: logo setinggi `h-10` menggantikan `<p class="font-bold">Wiki UMK</p>`.
- Halaman 404: tanpa kode tambahan — `NotFoundPage` sudah merender Navbar+Footer.
- Alur tiket: cabang baru `feat/logo-wikiumk` → PR → tunggu review PO →
  komentar PR di SCRUM-41 (status tiket sudah "In Review").

## Verifikasi
- `tsc`, `lint`, `scripts/auth-gate.test.mjs` tetap 4/4.
- Screenshot navbar/footer/404: desktop dan lebar HP (~390px), logo tak
  menutupi teks navigasi.
