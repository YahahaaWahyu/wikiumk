import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

// Penghitung di preloader cuma fallback untuk koneksi lambat, jadi diperiksa dari
// sumber karena membuka animasinya butuh peramban dan jeda waktu yang dikendalikan.
const css = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
const setup = await readFile(new URL("../src/motion/setup.ts", import.meta.url), "utf8");

test("penghitung preloader tersembunyi sebagai bawaan", () => {
  const block = css.match(/\.preloader__count \{[^}]*\}/);
  assert.ok(block, "aturan .preloader__count tidak ada di globals.css");
  assert.match(block[0], /display:\s*none/, "penghitung harus display none");
});

test("penghitung dibuka lewat timer ambang, bukan langsung", () => {
  const timer = setup.match(/const fallbackTimer[\s\S]*?\}, PROGRESS_DELAY\);/);
  assert.ok(timer, "timer fallback penghitung tidak ditemukan");
  assert.match(timer[0], /countEl\.style\.display = "flex"/, "timer tidak membuka penghitung");
  assert.match(timer[0], /clipPath/, "penghitung harus dibuka lewat mask");
  assert.doesNotMatch(timer[0], /yPercent/, "penghitung tidak boleh digeser, cukup di mask");
});

test("transisi menunggu penghitung bila sempat muncul", () => {
  assert.match(
    setup,
    /countTask \?\? Promise\.resolve\(\)/,
    "pengangkatan harus menunggu penghitung yang sedang jalan",
  );
  assert.match(setup, /window\.clearTimeout\(fallbackTimer\)/, "timer dibersihkan setelah siap");
});
