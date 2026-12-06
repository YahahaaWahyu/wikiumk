import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

// initFlags ada di layout.tsx yang mengimpor next/image dan font, jadi tidak bisa
// diimpor langsung oleh node. Isinya diekstrak dari sumber lalu dijalankan di
// lingkungan tiruan sehingga penjaga reduced motion dan timer pengaman preloader
// bisa diuji tanpa peramban.
const source = await readFile(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
const match = source.match(/const initFlags = `([\s\S]*?)`;/);
assert.ok(match, "initFlags tidak ditemukan di src/app/layout.tsx");
const initFlags = match[1];

function flagsOf({ reduceMotion }) {
  const classes = new Set();
  const timeouts = [];
  const documentElement = {
    classList: {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
      contains: (name) => classes.has(name),
    },
  };
  const matchMedia = (query) => ({
    matches: query.includes("prefers-reduced-motion") ? reduceMotion : false,
  });
  const run = new Function("window", "document", "localStorage", initFlags);
  run(
    {
      matchMedia,
      setTimeout: (fn, ms) => {
        timeouts.push({ fn, ms });
        return timeouts.length;
      },
    },
    { documentElement },
    { getItem: () => null },
  );
  return { classes, timeouts };
}

test("preloader menyala pada setiap pemuatan dokumen penuh", () => {
  const { classes } = flagsOf({ reduceMotion: false });
  assert.ok(classes.has("is-preloading"));
  assert.ok(classes.has("motion"));
});

test("reduce motion tetap mematikan preloader", () => {
  const { classes } = flagsOf({ reduceMotion: true });
  assert.ok(!classes.has("is-preloading"));
  assert.ok(!classes.has("motion"));
});

test("bundle gagal tetap melepas is-preloading lewat timer sendiri", () => {
  const { classes, timeouts } = flagsOf({ reduceMotion: false });
  assert.ok(classes.has("is-preloading"));
  const safety = timeouts.find((t) => t.ms === 3000);
  assert.ok(safety, "inline script tidak menjadwalkan timer pengaman 3000 milidetik");
  safety.fn();
  assert.ok(!classes.has("is-preloading"));
});
