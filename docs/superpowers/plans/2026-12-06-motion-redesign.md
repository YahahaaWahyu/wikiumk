# Motion Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti preloader hitung 00 sampai 100 dan transisi grid ubin acak dengan onboarding ala pda.archi serta wipe dua panel mengikuti kode referensi.

**Architecture:** GSAP tetap menjadi satu-satunya mesin animasi. Onboarding dan transisi memakai markup panel terpisah di `layout.tsx`, CSS yang mengambil variabel tema `--curtain` dan `--brand`, serta satu blok timeline di `src/motion/setup.ts`. Tidak ada dependency baru dan tidak ada perubahan kontrak `setTransition`.

**Tech Stack:** Next.js 16 App Router, React 19, GSAP 3, Tailwind CSS 4, Playwright core untuk pemeriksaan visual, node test runner.

**Spec:** `docs/motion-redesign.md`

## Global Constraints

- Bahasa Indonesia untuk UI, dokumen, komentar, dan commit body. Inggris untuk nama berkas, identifier, dan token.
- Jangan pakai em dash atau titik dua di komentar, commit body, dan dokumen.
- Jangan jalankan `pnpm` karena menaikkan `packageManager` dan menulis ulang `pnpm-lock.yaml`. Pakai `npm run lint`, `npm test`, atau binary langsung seperti `.\node_modules\.bin\prisma.cmd`.
- Working tree sudah berisi perubahan belum di-commit dari sesi sebelumnya di `src/app/globals.css`, `src/app/layout.tsx`, `src/motion/setup.ts`, dan `tests/preloader-flag.test.mjs`. Setiap langkah commit memakai daftar path eksplisit, jangan `git add -A`.
- Durasi fase transisi 0.6 detik, total sekitar 1.35 detik.
- Onboarding selesai dalam 2 detik.
- Stagger 0.075. Ease `expo.out` untuk wordmark, `expo.inOut` untuk pengangkatan dan transisi.
- Panel aksen di belakang memakai `var(--brand)`, panel utama di depan memakai `var(--curtain)`.
- Pemeriksaan visual membutuhkan server yang sudah berjalan dan env `CHROMIUM_PATH` menunjuk ke `C:\Program Files\Google\Chrome\Application\chrome.exe`.

## Review Focus

1. Bundle gagal dimuat sehingga `setup.ts` tidak pernah jalan dan `is-preloading` mengunci seluruh halaman. Dites di Task 1 lewat `tests/preloader-flag.test.mjs`.
2. `prefers-reduced-motion` aktif sehingga onboarding seharusnya tidak pernah muncul. Dites di Task 2 lewat `scripts/check-motion.mjs` dengan `reducedMotion: "reduce"`.
3. Transisi cadangan di `src/engine/transition.ts` dipakai sebelum `setTransition` berjalan, hanya satu dari dua panel yang bergerak dan panel kedua menutup halaman permanen. Dites di Task 3 lewat `tests/curtain-panels.test.mjs`.
4. Tema gelap membuat wordmark atau penghitung progres kehilangan kontras di atas `--curtain`. Dites di Task 2 dan Task 3 lewat `scripts/check-motion.mjs` dengan `colorScheme: "dark"`.
5. Navigasi terputus di tengah sehingga `autoAlpha` tertinggal dan halaman tetap tertutup. Dites di Task 3 lewat `scripts/check-motion.mjs` dengan rangkaian klik tautan.

---

### Task 1: Pengaman inline script preloader

**Files:**
- Modify: `src/app/layout.tsx:27`
- Test: `tests/preloader-flag.test.mjs`

**Interfaces:**
- Consumes: string `initFlags` yang diekstrak dari `src/app/layout.tsx` oleh helper `flagsOf`.
- Produces: class `is-preloading` yang dihapus oleh timer di dalam script sendiri setelah 3000 milidetik, tanpa bergantung pada bundle. Helper `flagsOf` berubah menambahkan stub `setTimeout` dan mengembalikan `{ classes, timeouts }`.

- [ ] **Step 1: Tulis uji yang gagal**

Ubah `flagsOf` agar `window` stub memuat `setTimeout` yang merekam pemanggilan ke array `timeouts`, lalu kembalikan `{ classes, timeouts }`. Sesuaikan tiga uji yang sudah ada menjadi `const { classes } = flagsOf(...)`.

Tambahkan uji baru ini.

```js
test("bundle gagal tetap melepas is-preloading lewat timer sendiri", () => {
  const { classes, timeouts } = flagsOf({ preloaded: false, reduceMotion: false });
  assert.ok(classes.has("is-preloading"));
  const safety = timeouts.find((t) => t.ms === 3000);
  assert.ok(safety, "inline script tidak menjadwalkan timer pengaman 3000 milidetik");
  safety.fn();
  assert.ok(!classes.has("is-preloading"));
});
```

- [ ] **Step 2: Jalankan uji dan pastikan gagal**

Run: `node --test tests/preloader-flag.test.mjs`
Expected: FAIL dengan pesan `inline script tidak menjadwalkan timer pengaman 3000 milidetik`

- [ ] **Step 3: Tambahkan timer ke `initFlags`**

Ganti seluruh isi `src/app/layout.tsx:27` dengan string ini. Posisi pemanggilan ada tepat setelah blok `if(!rm)` supaya seluruh baris di dalam `try` tetap berjalan ketika `window.setTimeout` tidak ada.

```js
const initFlags = `(function(){try{var d=document.documentElement;d.classList.add('js');var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm){d.classList.add('motion','is-preloading');}window.setTimeout(function(){d.classList.remove('is-preloading');},3000);var t=localStorage.getItem('theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;if(t==='dark'||(t===null&&m))d.classList.add('dark');}catch(e){}})();`;
```

- [ ] **Step 4: Jalankan uji dan pastikan lulus**

Run: `node --test tests/preloader-flag.test.mjs`
Expected: PASS, 4 uji lulus

- [ ] **Step 5: Commit**

```bash
git add src/app/layout.tsx tests/preloader-flag.test.mjs
git commit -m "fix: preloader punya timer pengaman sendiri di inline script"
```

---

### Task 2: Onboarding baru

**Files:**
- Modify: `src/app/layout.tsx:59-83`
- Modify: `src/app/globals.css:207-314`
- Modify: `src/motion/setup.ts:36-132`
- Create: `scripts/check-motion.mjs`

**Interfaces:**
- Consumes: `is-preloading` dari Task 1, `prefersReducedMotion()` dan `ease` dari `@/engine`.
- Produces: markup `#preloader` berisi dua `.preloader__panel` lalu `.preloader__mark` dengan dua `.preloader__word`. Blok preloader di `setup.ts` memanggil `resolve()` tepat saat panel mulai mengangkat, dan `finish()` tetap di `onComplete`.

- [ ] **Step 1: Ganti markup `#preloader`**

Hapus `.preloader__bg`, `.preloader__grid`, dan `.preloader__inner` beserta seluruh isinya. `layout.tsx:59-83` jadi begini. Logo tetap `/logo/logo-dark.svg` karena selalu di atas latar `--curtain` yang gelap, sesuai pemakaian di `src/components/BrandMark.tsx:16`.

```jsx
<div id="preloader" aria-hidden="true">
  <div className="preloader__panel preloader__panel--accent" />
  <div className="preloader__panel preloader__panel--main" />
  <div className="preloader__mark">
    <Image
      src="/logo/logo-dark.svg"
      alt=""
      width={94}
      height={36}
      unoptimized
      priority
      className="preloader__logo"
    />
    <span className="preloader__word">Wiki</span>
    <span className="preloader__word">UMK</span>
  </div>
</div>
```

Logo berada di dalam `.preloader__mark` sehingga ikut terangkat bersama wordmark tanpa animasi terpisah.

- [ ] **Step 2: Ganti CSS preloader**

Hapus `src/app/globals.css:223-314` sepenuhnya, yaitu `.preloader__bg`, `.preloader__grid`, `.preloader__tile`, `.preloader__inner`, `.preloader__top`, `.preloader__logo` lama, `.preloader__tag`, `.preloader__title`, `.preloader__bottom`, `.preloader__label`, dan `.preloader__count`. Tulis blok penggantinya di lokasi yang sama.

Kelas yang harus ada. `#preloader` tetap `position fixed inset 0` dengan `z-index 120`, `display none` lalu `display flex` saat `html.is-preloading`. `.preloader__panel` sama seperti panel curtain yaitu `position absolute inset 0`, `.preloader__panel--accent` memakai `var(--brand)`, `.preloader__panel--main` memakai `var(--curtain)`. `.preloader__mark` dipusatkan dengan `position absolute` di tengah viewport, `z-index 3`, `display flex` berjajar dengan `gap`. `.preloader__word` diberi `display inline-block` supaya `yPercent` GSAP bekerja.

- [ ] **Step 3: Tulis ulang blok preloader di `setup.ts`**

Ganti isi `src/motion/setup.ts:36-132`. Guard `if (!grid || !inner || !countEl)` diganti jadi guard atas `panels` dan `mark` yang diambil dari `#preloader`, tetap memanggil `finish()` dan `return` bila kosong. Safety timer 3500 milidetik dan `settled` tetap dipertahankan persis seperti sekarang.

Urutan timeline, tanpa penghitung angka.

1. `document.fonts.ready` menunggu selesai bersamaan dengan reveal, seperti pola `Promise.all` yang sekarang ada.
2. Reveal wordmark, `fromTo` pada `.preloader__word` dari `clipPath "inset(100% 0% 0% 0%)"` dan `yPercent 60` menuju `clipPath "inset(0% 0% 0% 0%)"` dan `yPercent 0`, `duration 0.5`, `stagger 0.06`, `ease "expo.out"`.
3. Jeda 0.25 detik.
4. Panggil `resolve()` di titik ini supaya intro hero mulai bersamaan dengan pencerahan.
5. Angkat `[...panels, mark]` dari `clipPath "inset(0% 0% 0% 0%)"` dan `yPercent 0` menuju `clipPath "inset(0% 0% 75% 0%)"` dan `yPercent -25`, `duration 0.7`, `stagger { from: "end", each: 0.075 }`, `ease "expo.inOut"`, `onComplete` memanggil `finish()`.
6. `finish()` tetap hanya menghapus `is-preloading` lalu `resolve()`, tanpa baris `sessionStorage`.

- [ ] **Step 4: Buat `scripts/check-motion.mjs`**

Ikuti pola `scripts/check-overflow.mjs` yaitu ambil `BASE_URL` dan `CHROMIUM_PATH` dari env lalu `chromium.launch({ executablePath, headless: true })`. Bedanya, skrip ini membuat tiga halaman sekaligus dengan opsi `colorScheme` dan `reducedMotion` berbeda.

| Halaman | Opsi | Yang dicek |
|---|---|---|
| terang | `colorScheme: "light"` | `#preloader` hilang dalam 4000 milidetik, `.preloader__count` dan `.preloader__grid` tidak ada di DOM, `.preloader__panel` berjumlah 2 |
| gelap | `colorScheme: "dark"` | sama, plus warna `.preloader__panel--main` sesuai `--curtain` tema gelap |
| reduce | `reducedMotion: "reduce"` | `#preloader` tidak pernah terlihat, `is-preloading` tidak ada di `<html>` |

Ambil warna dengan `getComputedStyle`. Keluarkan `process.exit(1)` bila ada pemeriksaan gagal, dan simpan screenshot ke `process.env.OUT_DIR`.

- [ ] **Step 5: Jalankan pemeriksaan visual**

Jalankan `npm run dev` di latar belakang lalu tunggu sampai `Ready` muncul sebelum melanjutkan.

```bash
CHROMIUM_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" node scripts/check-motion.mjs
```

Expected: ketiga halaman lulus, keluaran `Ringkasan: 0 dari 3 bermasalah`

- [ ] **Step 6: Jalankan seluruh uji dan lint**

Run: `npm run lint` lalu `npm test`
Expected: exit 0

- [ ] **Step 7: Commit**

```bash
git add src/app/layout.tsx src/app/globals.css src/motion/setup.ts scripts/check-motion.mjs
git commit -m "feat: onboarding wordmark ala pda.archi tanpa penghitung"
```

---

### Task 3: Transisi dua panel

**Files:**
- Modify: `src/app/layout.tsx:55-58`
- Modify: `src/app/globals.css:160-205`
- Modify: `src/motion/setup.ts:134-247`
- Modify: `src/engine/transition.ts:9-28`
- Create: `tests/curtain-panels.test.mjs`
- Modify: `scripts/check-motion.mjs`

**Interfaces:**
- Consumes: `setTransition`, `startProgress`, `stopProgress`, dan `activeTransitionTl` yang sudah ada.
- Produces: markup `#curtain` dengan tepat dua `.curtain__panel`, urutan `.curtain__panel--accent` lalu `.curtain__panel--main`. `leave` dan `enter` mengembalikan `gsap.core.Timeline` seperti sekarang.

- [ ] **Step 1: Tulis uji yang gagal**

`tests/curtain-panels.test.mjs` membaca dua berkas lalu memeriksa keduanya. Komentari bahwa pemeriksaan berkas adalah satu-satunya jalan karena jalur runtime transisi cadangan tidak pernah tercapai ketika `setTransition` sudah berjalan.

```js
import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const read = (p) => readFile(new URL(p, import.meta.url), "utf8");

test("markup curtain berisi tepat dua panel", async () => {
  const src = await read("../src/app/layout.tsx");
  const curtain = src.match(/id="curtain"[\s\S]*?<\/div>/)[0];
  assert.equal((curtain.match(/curtain__panel/g) || []).length, 2);
});

test("transisi cadangan tidak menarget satu panel", async () => {
  const src = await read("../src/engine/transition.ts");
  assert.ok(
    !/querySelector\(\s*["']\.curtain__panel["']\s*\)/.test(src),
    "querySelector tunggal akan menyisakan panel kedua menutup halaman",
  );
});
```

- [ ] **Step 2: Jalankan uji dan pastikan keduanya gagal**

Run: `node --test tests/curtain-panels.test.mjs`
Expected: FAIL, uji pertama menemukan 1 kecocokan dan uji kedua menemukan `querySelector` tunggal

- [ ] **Step 3: Ganti markup `#curtain`**

`layout.tsx:55-58` jadi begini. Aksen di depan di DOM berarti tertinggal paling belakang saat penutupan, sesuai perilaku kode referensi.

```jsx
<div id="curtain" aria-hidden="true">
  <div className="curtain__panel curtain__panel--accent" />
  <div className="curtain__panel curtain__panel--main" />
  <div className="curtain__progress" />
</div>
```

- [ ] **Step 4: Perbaiki transisi cadangan di `src/engine/transition.ts`**

Ganti `c.querySelector(".curtain__panel")` pada baris 15 dan 22 dengan `c.querySelectorAll(".curtain__panel")`. Nilai `yPercent` dari `100` menuju `0` di `leave` dan dari `0` menuju `-100` di `enter` tetap dipakai karena keduanya bergerak serentak.

- [ ] **Step 5: Jalankan uji dan pastikan lulus**

Run: `node --test tests/curtain-panels.test.mjs`
Expected: PASS, 2 uji lulus

- [ ] **Step 6: Ganti CSS curtain**

Hapus `src/app/globals.css:170-188` yaitu `.curtain__panel` lama, `.curtain__panel:empty`, dan `.curtain__tile`. `#curtain` dan `.curtain__progress` tetap.

Tulis ulang `.curtain__panel` sebagai `position absolute inset 0` tanpa `display grid`, lalu `.curtain__panel--accent` memakai `var(--brand)` dan `.curtain__panel--main` memakai `var(--curtain)`. Keduanya mulai dengan `transform` yang diatur GSAP, jadi CSS tidak perlu `will-change`.

- [ ] **Step 7: Tulis ulang `leave` dan `enter` di `setup.ts`**

Ambil `const panels = Array.from(c.querySelectorAll<HTMLElement>(".curtain__panel"))`. Guard `if (!panels.length) return gsap.timeline().set(c, { autoAlpha: 1 })` untuk `leave` dan `.set(c, { autoAlpha: 0 })` untuk `enter`.

`leave` membangun timeline yang `.set(c, { autoAlpha: 1 })` lalu `fromTo` pada `panels` dari `yPercent 25` dan `clipPath "inset(75% 0% 0% 0%)"` menuju `yPercent 0` dan `clipPath "inset(0% 0% 0% 0%)"`, `duration 0.6`, `stagger 0.075`, `ease "expo.inOut"`. `onComplete` tetap memanggil `startProgress(c, gen)`.

`enter` membangun timeline `to` pada `panels` dari `yPercent 0` dan `clipPath "inset(0% 0% 0% 0%)"` menuju `yPercent -25` dan `clipPath "inset(0% 0% 75% 0%)"`, `duration 0.6`, `stagger { from: "end", each: 0.075 }`, `ease "expo.inOut"`, lalu `.set(c, { autoAlpha: 0 })`. `stopProgress(c)` tetap dipanggil pertama.

Pertahankan pemanggilan `activeTransitionTl?.kill()` di awal kedua fungsi persis seperti sekarang. Tanpa itu, klik tautan kedua sebelum animasi pertama selesai akan menyisakan `autoAlpha: 1` yang menutup halaman.

Buang `shuffleIndices`, `computeTransitionGrid`, `batchTiles` dari pembuatan ubin di sini, dan buang konstanta `COVER_TILE` serta `REVEAL_TILE`. `COVER_TOTAL` dan `REVEAL_TOTAL` tidak ada lagi karena durasi sudah menempel langsung pada tween, jadi hapus juga.

- [ ] **Step 8: Perluas `scripts/check-motion.mjs`**

Tambahkan pemeriksaan pada halaman terang, navigasi ke `/docs` lalu kembali ke `/`, bahwa `#curtain .curtain__panel` berjumlah 2, `#curtain` kembali `visibility: hidden` dalam 3000 milidetik setelah klik, dan `.curtain__progress` berada di `display: none` setelah navigasi selesai. Ulangi rangkaian klik tiga kali berturut-turut untuk menangkap `autoAlpha` yang tertinggal.

- [ ] **Step 9: Jalankan pemeriksaan visual**

Pastikan `npm run dev` masih berjalan di latar belakang.

```bash
CHROMIUM_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" node scripts/check-motion.mjs
Expected: seluruh pemeriksaan lulus, keluaran `Ringkasan: 0 dari ... bermasalah`
```

- [ ] **Step 10: Jalankan seluruh uji dan lint**

Run: `npm run lint` lalu `npm test`
Expected: exit 0

- [ ] **Step 11: Commit**

```bash
git add src/app/layout.tsx src/app/globals.css src/motion/setup.ts src/engine/transition.ts tests/curtain-panels.test.mjs scripts/check-motion.mjs
git commit -m "feat: transisi antar rute memakai wipe dua panel"
```

---

### Task 4: Rapikan kode mati dan dokumentasi

**Files:**
- Modify: `DESIGN.md:46`
- Modify: `DESIGN.md:64`

**Interfaces:**
- Consumes: hasil Task 2 dan Task 3 yang sudah membuang pemakaian helper ubin.
- Produces: tidak ada, murni dokumen.

- [ ] **Step 1: Verifikasi tidak ada lagi pemakai helper ubin**

Run:
```powershell
Get-ChildItem -Recurse -Path src -Include *.ts,*.tsx | Select-String -Pattern "shuffleIndices|computeTransitionGrid|batchTiles|COVER_TILE|REVEAL_TILE|curtain__tile|preloader__tile|preloader__grid"
```
Expected: tidak ada kecocokan. Bila masih ada, kembali ke Task 3 dan hapus sisanya sebelum melangkah.

- [ ] **Step 2: Perbarui `DESIGN.md:46`**

Ganti warna curtain yang tertulis `#090b10` menjadi `#0f172a` untuk tema terang dan `#28344a` untuk tema gelap, mengikuti `src/app/globals.css:39` dan `src/app/globals.css:63`.

- [ ] **Step 3: Perbarui `DESIGN.md:64`**

Ganti larangan splash loader menjadi batas berikut, onboarding boleh tampil sebagai layar penuh tetapi selesai dalam 2 detik dan tidak menghalangi interaksi setelah selesai.

- [ ] **Step 4: Commit**

```bash
git add DESIGN.md docs/motion-redesign.md
git commit -m "docs: samakan aturan curtain dan onboarding dengan implementasi"
```

---

### Task 5: Verifikasi akhir

**Files:**
- Tidak ada perubahan kode.

**Interfaces:**
- Consumes: seluruh hasil Task 1 sampai Task 4.

- [ ] **Step 1: Jalankan lint, tipe, dan seluruh uji**

```bash
npm run lint
.\node_modules\.bin\tsc --noEmit
npm test
Expected: ketiganya exit 0
```

- [ ] **Step 2: Jalankan pemeriksaan visual penuh**

Jalankan `npm run dev` di latar belakang bila belum berjalan.

```bash
CHROMIUM_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" node scripts/check-motion.mjs
Expected: Ringkasan 0 bermasalah pada seluruh halaman
```

- [ ] **Step 3: Periksa `next build`**

```bash
.\node_modules\.bin\next.cmd build
Expected: sukses
```

Bila gagal dengan `Another next build process is already running`, hentikan `next start` yang memegang lock `.next` lebih dulu.

- [ ] **Step 4: Periksa seluruh diff**

Run: `git diff a9fc965 --stat` lalu `git diff` pada empat file yang diubah
Expected: tidak ada sisa `.curtain__tile`, `.preloader__count`, `shuffleIndices`, maupun konstanta tile

- [ ] **Step 5: Commit bila ada sisa, lalu dorong**

```bash
git status --short
git push
```
