# Redesain Onboarding dan Transisi Halaman

Status, sudah diimplementasikan. Rencana eksekusinya ada di
`docs/superpowers/plans/2026-12-06-motion-redesign.md`, sedangkan berkas ini
menyimpan keputusan desain yang melandasi.

## Gambaran umum

Dua animasi diganti.

Yang pertama adalah onboarding yang jalan pada setiap pemuatan dokumen penuh.
Isinya mozaik ubin yang menyingsing acak, diganti layar dua panel datar penuh.
Panel aksen di belakang dan panel utama di depan, keduanya mengangkat ke atas
sekaligus membawa marka di tengahnya. Mozaik ubin dibuang.

Marka itu sendiri hanya berisi angka `00`. Angka penghitung tidak dibuang tetapi
dijadikan cadangan tersembunyi lewat `display: none`, dan cuma dibuka oleh timer
setelah pemuatan lewat 1 detik. Pada pemuatan normal ia tidak pernah terlihat.
Wordmark dan logo yang semula direncanakan tidak ikut dipasang karena marka
sudah dipakai oleh angka cadangan itu.

Yang kedua adalah transisi antar rute. Grid ubin acak diganti wipe dua panel
memakai clipPath inset, yPercent, stagger 0.075, dan ease expo.inOut.
Penghitung progres yang muncul ketika pemuatan tertunda tetap dipertahankan.

Keputusan yang sudah disepakati, pendekatan dua yang dipakai, artinya onboarding
dibuat terpisah dari transisi.

## Arsitektur dan stack

GSAP sudah terpasang dan dipakai lewat `gsap.timeline()`, jadi tidak ada dependency baru. Warna mengambil variabel CSS `--curtain` dan `--brand` yang sudah punya cabang tema terang dan gelap, sehingga tidak ada percabangan warna di JavaScript. Inline script di `<head>` `src/app/layout.tsx:27` tetap satu-satunya tempat penambahan class `is-preloading`.

## Model data

Tidak ada. Perubahan ini murni presentasi, tidak menyentuh skema, query, maupun tipe data.

## Kontrak

Bagian ini paling penting karena menyentuh pemanggil di luar file yang diubah.

1. Markup `#curtain` di `src/app/layout.tsx:54-58` berisi dua `.curtain__panel`, panel aksen di belakang dan panel utama di depan, lalu `.curtain__progress`.
2. Markup `#preloader` di `src/app/layout.tsx:59-65` berisi dua `.preloader__panel` yang sama lalu `.preloader__mark` berisi `.preloader__count`. Blok `.preloader__inner`, `.preloader__top`, `.preloader__title`, `.preloader__bottom`, dan `.preloader__label` dihapus.
3. `setupMotion()` tetap bertanda `Promise<void> | void` dan tetap mengembalikan `preloaderPromise`. Panggilan `resolve()` dipindahkan ke titik panel mulai mengangkat supaya intro hero tetap tersinkron dengan mulainya pencerahan.
4. `setTransition` dan tipe `Transition` di `src/engine/transition.ts:4-7` tidak berubah.
5. `src/engine/transition.ts` mengganti target dari `querySelector` tunggal jadi seluruh `.curtain__panel`. Kalau tidak, transisi cadangan hanya mengangkat panel pertama sehingga panel kedua menutup halaman untuk selamanya.
6. Mekanisme `reduced motion` lewat `pick()` di `src/engine/transition.ts` tidak berubah sama sekali.

## Durasi dan warna

Onboarding, kedua panel dan marka naik bersama dengan `clipPath inset(0% 0% 75% 0)` menuju `inset(0)`, `yPercent -25`, `duration 0.7`, stagger 0.075 dari akhir, ease `expo.inOut`. Total 0.775 detik. Intro hero mulai 0.25 detik sebelumnya lewat `INTRO_LEAD` supaya terasa menyambung.

Penghitung cadangan dibuka setelah `PROGRESS_DELAY` 1000 milidetik, muncul dengan `clipPath inset(100% 0 0 0)` menuju `inset(0)` selama 0.5 detik ease `expo.out`, lalu berjalan dari `00` ke `100` selama 0.72 detik ease `power2.out`.

Transisi, fase tutup `yPercent 25` menuju `0` dengan `clipPath inset(75% 0 0 0)` menuju `inset(0)`, `duration 0.6`, stagger 0.075, ease `expo.inOut`. Fase buka memakai tween yang sama tetapi arahnya dari akhir, lalu `autoAlpha 0`. Total sekitar 1.35 detik.

Warna, panel aksen di belakang memakai `var(--brand)`, panel utama di depan memakai `var(--curtain)`. Keduanya sudah punya nilai terang dan gelap. Angka penghitung memakai `#ffffff` karena `--curtain` selalu gelap di kedua tema.

## Penanganan kegagalan

1. Bundle gagal dimuat sehingga `setup.ts` tidak pernah jalan. Inline script `src/app/layout.tsx:27` menitik setiap detik, berhenti begitu aplikasi menandai diri `is-booted`, dan setelah 15 detik tanpa boot ia melepas `is-preloading` sekaligus `motion` supaya HTML statis benar-benar terpakai. Penjaga `is-booted` itu yang mencegah timer mencabut penutup sebelum boot di jaringan lambat.
2. Timeline GSAP tidak pernah selesai. Safety timer 3500 milidetik yang sudah ada di `src/motion/setup.ts` tetap dipertahankan lalu memanggil `finish()`.
3. `prefers-reduced-motion` aktif. Inline script tidak menambahkan `is-preloading` lalu tidak menjadwalkan pengaman sama sekali, dan `src/motion/setup.ts` mengecek ulang. Tidak berubah.
4. Elemen markup hilang. Guard yang sudah ada berupa `if (!panels.length) return gsap.timeline()` tetap dipertahankan.
5. Transisi terputus di tengah jalan. `activeTransitionTl?.kill()` tetap dipertahankan.

## Pengujian

1. `tests/preloader-flag.test.mjs` menjalankan inline script di lingkungan tiruan dan memeriksa tiga hal, preloader menyala pada pemuatan penuh, reduce motion tidak menjadwalkan pengaman, dan pengaman menyerah setelah 15 titikan namun berhenti begitu `is-booted` muncul.
2. Verifikasi visual dengan Chrome lewat `playwright-core` mengikuti pola `scripts/check-motion.mjs`. Dijalankan manual karena butuh server hidup, bukan bagian dari `npm test`. Yang diperiksa, `.preloader__count` tersembunyi di tema terang, tema gelap, dan reduced motion.
3. `scripts/check-network-motion.mjs` mengukur gerak pada tiga kecepatan jaringan memakai throttle CDP dan menandai isi yang sempat tampil lalu pudar kembali. Juga manual karena butuh server hidup.

## Fase implementasi

Fase 1, onboarding. Markup preloader disusun ulang, CSS ditulis ulang, blok preloader di `setup.ts` ditulis ulang, dan uji diperluas.

Fase 2, transisi. Panel kedua ditambahkan di markup curtain, `leave` dan `enter` ditulis ulang, default transition di `src/engine/transition.ts` diperbaiki, dan CSS curtain dirapikan.

Fase 3, pembuangan. `shuffleIndices`, `computeTransitionGrid`, dan `batchTiles` dihapus dari `src/motion/setup.ts`. Konstanta `COVER_TILE`, `REVEAL_TILE`, kelas `.curtain__tile`, dan `.preloader__grid` sudah ikut hilang pada fase sebelumnya.

Fase 4, verifikasi. Lint, tipe, seluruh uji, lalu cek visual di Chrome untuk tema terang, tema gelap, dan reduced motion.

## Masa depan dan yang ditolak

Ditolak, memakai satu mekanisme panel untuk onboarding dan transisi sekaligus. Itu pendekatan satu yang tidak dipilih.

Ditolak, animasi logo yang mengendap ke posisi header ala Casa Momo. Indah tetapi menambah keadaan posisi yang harus diselaraskan dengan header sungguhan, dan marka sudah dipakai oleh angka cadangan.

Ditolak, angka penghitung dipindahkan ke transisi. Penghitung progres yang sudah ada justru lebih berguna karena hanya muncul setelah 1 detik ketika pemuatan benar-benar tertunda.

## Keputusan

1. Durasi transisi 0.6 detik per fase, total sekitar 1.35 detik. Kode referensi memakai 1 detik per fase sehingga total 2.15 detik karena kode itu memang sebuah loop loader, dan nilainya terlalu lambat untuk navigasi antar artikel.
2. `DESIGN.md:64` diubah isinya. Larangan splash loader diganti jadi batas bahwa onboarding selesai dalam 2 detik dan tidak menghalangi interaksi setelah selesai.
3. `DESIGN.md:46` disamakan dengan implementasi, yaitu `#0f172a` untuk terang dan `#28344a` untuk gelap. Warna itu sudah diganti disengaja di commit `74ce024`.
4. Warna panel aksen memakai `var(--brand)`. `var(--fill)` ditolak karena terlalu dekat dengan warna latar dan gelintir aksen saat stagger jadi tidak terbaca.
5. Angka penghitung tetap ada sebagai cadangan tersembunyi dengan ambang `PROGRESS_DELAY` 1000 milidetik, bukan dibuang. Pada pemuatan normal preloader selesai sebelum ambang itu.
