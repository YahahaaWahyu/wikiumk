// Uji validasi input profil (parseProfileInput) tanpa memuat Prisma, auth,
// maupun next/server. Jalankan dengan `pnpm test`.
import test from "node:test";
import assert from "node:assert/strict";
import { parseProfileInput } from "../src/lib/profile-input.ts";

test("nama valid diterima dan dirapikan", () => {
  const result = parseProfileInput({ name: "  Budi Santoso  " });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, { name: "Budi Santoso" });
});

test("nama bertipe apa pun selain teks ditolak dengan 400, bukan 500", () => {
  for (const body of [{ name: 123 }, { name: null }, { name: { first: "Budi" } }, [{ name: "Budi" }]]) {
    const result = parseProfileInput(body);
    assert.equal(result.ok, false, JSON.stringify(body));
  }
  assert.equal(parseProfileInput("bukan objek").ok, false);
  assert.equal(parseProfileInput(null).ok, false);
});

test("nama wajib dan maksimal 100 karakter", () => {
  assert.equal(parseProfileInput({ name: "" }).message, "Nama wajib diisi");
  assert.equal(parseProfileInput({ name: "   " }).message, "Nama wajib diisi");
  assert.equal(parseProfileInput({ name: "x".repeat(101) }).message, "Nama maksimal 100 karakter");
  assert.equal(parseProfileInput({ name: "x".repeat(100) }).ok, true);
});
