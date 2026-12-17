// Uji validasi input kategori (parseCategoryInput) dan slug murni tanpa
// memuat Prisma, auth, maupun next/server. Jalankan dengan `pnpm test`.
import test from "node:test";
import assert from "node:assert/strict";
import { categorySlug, parseCategoryInput } from "../src/lib/category-input.ts";

test("nama valid diterima dan dirapikan", () => {
  const result = parseCategoryInput({ name: "  Teknik   Informatika  " });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, { name: "Teknik Informatika" });
});

test("bukan objek JSON ditolak", () => {
  for (const body of [null, "teks", 42, true]) {
    assert.deepEqual(parseCategoryInput(body), {
      ok: false,
      message: "Body harus objek JSON",
    });
  }
});

test("nama bertipe selain teks ditolak", () => {
  const result = parseCategoryInput({ name: 123 });
  assert.equal(result.ok, false);
  assert.ok(result.message, "respons tanpa pesan galat");
});

test("nama kosong dan nama hanya spasi ditolak", () => {
  for (const name of ["", "   ", "\n\t"]) {
    const result = parseCategoryInput({ name });
    assert.equal(result.ok, false, `nama ${JSON.stringify(name)} diterima`);
    assert.ok(result.message, "respons tanpa pesan galat");
  }
});

test("nama tanpa bidang name ditolak", () => {
  const result = parseCategoryInput({ slug: "teknik" });
  assert.equal(result.ok, false);
});

test("nama lebih dari 50 karakter ditolak", () => {
  const result = parseCategoryInput({ name: "a".repeat(51) });
  assert.equal(result.ok, false);
  assert.ok(result.message.includes("50"), `pesan tidak menyebut batas: ${result.message}`);
});

test("slug dibuat dari nama", () => {
  assert.equal(categorySlug("Teknik Informatika"), "teknik-informatika");
  assert.equal(categorySlug("  KRS & SKS  "), "krs-sks");
  assert.equal(categorySlug("!!!"), "kategori");
  assert.equal(categorySlug(""), "kategori");
});
