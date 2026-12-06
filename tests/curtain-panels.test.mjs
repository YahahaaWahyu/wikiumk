import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

// Pemeriksaan berkas karena jalur runtime transisi cadangan tidak pernah
// tercapai begitu setTransition sudah berjalan, jadi tidak bisa dipancing
// lewat peramban tanpa membongkar engine navigasi.
const read = (p) => readFile(new URL(p, import.meta.url), "utf8");

test("markup curtain berisi tepat dua panel", async () => {
  const src = await read("../src/app/layout.tsx");
  const curtain = src.match(/id="curtain"[\s\S]*?<\/div>/)[0];
  // Hitung atribut className, bukan substring curtain__panel, karena tiap div
  // membawa dua kelas dan sekali menghitung substring satu panel jadi dua.
  assert.equal((curtain.match(/className="curtain__panel(?:\s|")/g) || []).length, 2);
});

test("transisi cadangan tidak menarget satu panel", async () => {
  const src = await read("../src/engine/transition.ts");
  assert.ok(
    !/querySelector\(\s*["']\.curtain__panel["']\s*\)/.test(src),
    "querySelector tunggal akan menyisakan panel kedua menutup halaman",
  );
});
