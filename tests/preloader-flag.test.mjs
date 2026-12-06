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

// Jumlah titikan sampai pengaman menyerah, harus sama dengan batas di layout.tsx.
const SAFETY_TICKS = 15;

function flagsOf({ reduceMotion }) {
  const classes = new Set();
  const intervals = [];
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
      setInterval: (fn, ms) => {
        intervals.push({ fn, ms, cleared: false });
        return intervals.length;
      },
      clearInterval: (id) => {
        if (intervals[id - 1]) intervals[id - 1].cleared = true;
      },
    },
    { documentElement },
    { getItem: () => null },
  );
  return { classes, intervals };
}

test("preloader menyala pada setiap pemuatan dokumen penuh", () => {
  const { classes } = flagsOf({ reduceMotion: false });
  assert.ok(classes.has("is-preloading"));
  assert.ok(classes.has("motion"));
});

test("reduce motion tetap mematikan preloader", () => {
  const { classes, intervals } = flagsOf({ reduceMotion: true });
  assert.ok(!classes.has("is-preloading"));
  assert.ok(!classes.has("motion"));
  assert.equal(intervals.length, 0, "reduce motion tidak boleh menjadwalkan pengaman");
});

test("bundle gagal tetap melepas is-preloading lewat timer sendiri", () => {
  const { classes, intervals } = flagsOf({ reduceMotion: false });
  assert.ok(classes.has("is-preloading"));
  const tick = intervals[0];
  assert.ok(tick, "inline script tidak menitik pengaman sama sekali");
  assert.equal(tick.ms, 1000, "pengaman harus menitik tiap detik");
  for (let i = 0; i < SAFETY_TICKS; i++) tick.fn();
  assert.ok(!classes.has("is-preloading"));
  assert.ok(!classes.has("motion"), "motion harus ikut dilepas supaya HTML statis terpakai");
  assert.ok(tick.cleared, "pengaman harus berhenti setelah menyerah");
});

test("penutup tidak dicabut selama aplikasi belum sempat boot", () => {
  const { classes, intervals } = flagsOf({ reduceMotion: false });
  const tick = intervals[0];
  classes.add("is-booted");
  for (let i = 0; i < SAFETY_TICKS * 3; i++) tick.fn();
  assert.ok(classes.has("is-preloading"), "boot yang lambat tidak boleh kehilangan penutup");
  assert.ok(classes.has("motion"));
  assert.ok(tick.cleared, "pengaman berhenti begitu aplikasi menandai diri boot");
});
