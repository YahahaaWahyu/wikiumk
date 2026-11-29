# Pasang Logo Wiki UMK (SCRUM-41) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Logo SVG tampil di navbar, footer, dan halaman 404; jalur AC `public/logo.svg` terpenuhi; tak menutupi navigasi di HP.

**Architecture:** Satu berkas gambar kanonik (`public/logo.svg` = salinan `logo-wikiumk-fix.svg`) dirender `<img>` di dua komponen yang sudah dipakai semua halaman (`Navbar`, `Footer`); halaman 404 ikut karena sudah merender keduanya.

**Tech Stack:** Next.js 16 (App Router), Tailwind, `<img>` biasa (pola yang dipakai `mdx/index.tsx`).

**Spec:** `docs/superpowers/specs/2026-11-29-logo-wikiumk-design.md`

## Global Constraints
- Tinggi logo: navbar `h-14`, footer `h-10`, selalu `shrink-0` (kunci AC "tak menutupi teks navigasi").
- `alt="Logo Wiki UMK"` pada setiap `<img>`.
- Cabang kerja `feat/logo-wikiumk` dari `main` (tiket: push ke branch baru, bukan main).
- Nama commit/conventional, bahasa Indonesia.

## Review Focus
- HP ~390px: logo di bar `h-16` tidak boleh menindih tombol hamburger → uji screenshot lebar 390 pada Task 2.
- Halaman `/404` menampilkan logo → uji screenshot `/404` pada Task 4.
- Navbar varian `admin` memakai komponen yang sama → satu edit Task 2 mencakupnya; verifikasi visual `/admin` pada Task 4.
- `GET /logo.svg` harus 200 (jalur literal AC) → curl pada Task 1.
- Wordmark terbaca (bukan terlalu kecil): bbox konten = 47% tinggi kanvas → kalau hasil screenshot terlalu kecil, naikkan ke `h-16` navbar dan uji ulang.

---

### Task 1: Cabang + berkas kanonik

**Files:**
- Create: `public/logo.svg` (salinan `public/logo/logo-wikiumk-fix.svg`)

- [ ] **Step 1:** `git checkout main && git checkout -b feat/logo-wikiumk`
- [ ] **Step 2:** `cp public/logo/logo-wikiumk-fix.svg public/logo.svg`
- [ ] **Step 3:** verifikasi jalur AC — `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/logo.svg` → `200`

### Task 2: Navbar

**Files:**
- Modify: `src/components/Navbar.tsx` — `<Link href="/" ...>` brand, baris ±35-37

- [ ] **Step 1:** Ganti dua anak `<span>` (kotak `bg-dark` + teks "Wiki UMK") di dalam Link brand dengan:
  ```tsx
  <img src="/logo.svg" alt="Logo Wiki UMK" className="h-14 w-auto shrink-0" />
  ```
  (Gap `gap-3` pada Link ikut tidak berpengaruh karena satu anak saja; jangan sentuh nav lain.)
- [ ] **Step 2:** Screenshot desktop 1280px dan HP 390px halaman beranda — logo tampil, hamburger/teks navigasi tidak tertutup, wordmark terbaca.

### Task 3: Footer

**Files:**
- Modify: `src/components/Footer.tsx` — `<p className="text-[15px] font-bold">Wiki UMK</p>`

- [ ] **Step 1:** Ganti `<p>` judul tersebut dengan:
  ```tsx
  <img src="/logo.svg" alt="Logo Wiki UMK" className="h-10 w-auto" />
  ```

### Task 4: Verifikasi, commit, PR, Jira

- [ ] **Step 1:** `pnpm exec tsc --noEmit` → bersih; `pnpm lint` → 0 error; `node scripts/auth-gate.test.mjs` → 4/4 (server dev hidup).
- [ ] **Step 2:** Screenshot `/`, `/404`, `/admin` (desktop + 390px) — logo tampil di navbar & footer, `/404` menampilkan logo via Navbar+Footer.
- [ ] **Step 3:** Commit: `feat: pasang logo Wiki UMK di navbar, footer, dan 404 (SCRUM-41)` — sertakan dokumen desain + rencana ini.
- [ ] **Step 4:** Push cabang, `gh pr create` (base `main`).
- [ ] **Step 5:** Komentar PR di SCRUM-41 via Atlassian (status tiket sudah "In Review" — tidak diubah).
