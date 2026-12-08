// Uji batas ukuran judul OG artikel (titleFontSize) tanpa memuat Prisma,
// auth, maupun next/server. Jalankan dengan `npm test`.
import test from "node:test";
import assert from "node:assert/strict";
import { titleFontSize } from "../src/lib/og-title.ts";

test("judul 60 karakter memakai ukuran terbesar", () => {
  assert.equal(titleFontSize("x".repeat(60)), 56);
});

test("judul 61 karakter turun ke ukuran tengah", () => {
  assert.equal(titleFontSize("x".repeat(61)), 40);
});

test("judul 110 karakter masih ukuran tengah", () => {
  assert.equal(titleFontSize("x".repeat(110)), 40);
});

test("judul 111 karakter turun ke ukuran terkecil", () => {
  assert.equal(titleFontSize("x".repeat(111)), 32);
});

test("judul 200 karakter (batas validasi) tetap ukuran terkecil", () => {
  assert.equal(titleFontSize("x".repeat(200)), 32);
});
