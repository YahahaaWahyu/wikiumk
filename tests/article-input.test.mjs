// Uji validasi input artikel (parseArticleInput) tanpa memuat Prisma, auth,
// maupun next/server. Jalankan dengan `pnpm test`.
import test from "node:test";
import assert from "node:assert/strict";
import { parseArticleInput } from "../src/lib/article-input.ts";

const valid = {
  title: "  Judul Uji  ",
  category: "akademik",
  summary: "Ringkasan",
  content: "  Isi artikel  ",
};

test("input valid diterima, judul dan isi dirapikan", () => {
  const result = parseArticleInput(valid);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, {
    title: "Judul Uji",
    category: "akademik",
    summary: "Ringkasan",
    content: "Isi artikel",
  });
});

test("bukan objek JSON ditolak", () => {
  for (const body of [null, "teks", 42, true]) {
    assert.deepEqual(parseArticleInput(body), {
      ok: false,
      message: "Body harus objek JSON",
    });
  }
});

test("judul wajib dan maksimal 200 karakter", () => {
  assert.equal(parseArticleInput({ ...valid, title: "   " }).message, "Judul artikel wajib diisi");
  assert.equal(parseArticleInput({ ...valid, title: 123 }).message, "Judul artikel wajib diisi");
  const panjang = parseArticleInput({ ...valid, title: "x".repeat(201) });
  assert.equal(panjang.message, "Judul artikel maksimal 200 karakter");
  assert.equal(parseArticleInput({ ...valid, title: "x".repeat(200) }).ok, true);
});

test("kategori wajib dipilih", () => {
  assert.equal(parseArticleInput({ ...valid, category: "" }).message, "Kategori wajib dipilih");
  assert.equal(parseArticleInput({ ...valid, category: "  " }).message, "Kategori wajib dipilih");
});

test("ringkasan maksimal 300 karakter", () => {
  const panjang = parseArticleInput({ ...valid, summary: "y".repeat(301) });
  assert.equal(panjang.message, "Ringkasan maksimal 300 karakter");
  assert.equal(parseArticleInput({ ...valid, summary: "y".repeat(300) }).ok, true);
});

test("isi artikel wajib diisi", () => {
  assert.equal(parseArticleInput({ ...valid, content: "   " }).message, "Isi artikel wajib diisi");
  assert.equal(parseArticleInput({ ...valid, content: undefined }).message, "Isi artikel wajib diisi");
});
