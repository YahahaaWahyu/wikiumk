import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

// initFlags ada di layout.tsx yang mengimpor next/image dan font, jadi tidak bisa
// diimpor langsung oleh node. Isinya diekstrak dari sumber lalu dijalankan di
// lingkungan tiruan agar penjaga sesinya bisa diuji tanpa peramban.
const source = await readFile(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
const match = source.match(/const initFlags = `([\s\S]*?)`;/);
assert.ok(match, "initFlags tidak ditemukan di src/app/layout.tsx");
const initFlags = match[1];

function flagsOf({ preloaded, reduceMotion }) {
  const classes = new Set();
  const documentElement = {
    classList: {
      add: (...names) => names.forEach((name) => classes.add(name)),
      contains: (name) => classes.has(name),
    },
  };
  const matchMedia = (query) => ({
    matches: query.includes("prefers-reduced-motion") ? reduceMotion : false,
  });
  const run = new Function("window", "document", "sessionStorage", "localStorage", initFlags);
  run(
    { matchMedia },
    { documentElement },
    { getItem: () => (preloaded ? "1" : null) },
    { getItem: () => null },
  );
  return classes;
}

test("kunjungan pertama pada sesi baru menyalakan preloader", () => {
  const classes = flagsOf({ preloaded: false, reduceMotion: false });
  assert.ok(classes.has("is-preloading"));
});

test("reload pada sesi yang sudah dimuat tetap menyalakan preloader", () => {
  const classes = flagsOf({ preloaded: true, reduceMotion: false });
  assert.ok(classes.has("is-preloading"));
});

test("reduce motion tetap mematikan preloader", () => {
  const classes = flagsOf({ preloaded: false, reduceMotion: true });
  assert.ok(!classes.has("is-preloading"));
  assert.ok(!classes.has("motion"));
});
