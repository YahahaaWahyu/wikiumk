// Self-check editor-actions: node scripts/editor-actions.test.mjs
import assert from "node:assert/strict";
import {
  wrapPlan,
  insertPlan,
  toggleBlockPlan,
  footnotePlan,
} from "../src/lib/editor-actions.ts";

// wrapPlan: seleksi ada → dibungkus, seleksi dijaga di dalam
let p = wrapPlan("teks", 0, 4, "**", "**", "teks");
assert.equal(p.insert, "**teks**");
assert.deepEqual([p.selStart, p.selEnd], [2, 6]);

// wrapPlan: tanpa seleksi → placeholder diseleksi
p = wrapPlan("", 0, 0, "*", "*", "teks");
assert.equal(p.insert, "*teks*");
assert.deepEqual([p.selStart, p.selEnd], [1, 5]);

// insertPlan: caret default di akhir
p = insertPlan(2, 2, "ab");
assert.equal(p.selStart, 4);

const specUl = {
  matches: (l) => /^[-*+]\s(?!\[[ xX]\]\s)/.test(l),
  strip: (l) => l.replace(/^\s*(?:[-*+]|\d+\.)\s+(?:\[[ xX]\]\s+)?/, ""),
  prefix: () => "- ",
};
const specOl = { ...specUl, matches: (l) => /^\d+\.\s/.test(l), prefix: (i) => `${i + 1}. ` };
const specTask = { ...specUl, matches: (l) => /^- \[[ xX]\]\s/.test(l), prefix: () => "- [ ] " };
const specQuote = {
  matches: (l) => /^>\s?/.test(l),
  strip: (l) => l.replace(/^\s*>\s?/, ""),
  prefix: () => "> ",
};
const specH2 = {
  matches: (l) => l.startsWith("## "),
  strip: (l) => l.replace(/^#{1,6}\s+/, ""),
  prefix: () => "## ",
};

// toggle: tambah lalu lepas kembali (seleksi utuh → toggle round-trip)
p = toggleBlockPlan("a\nb", 0, 3, specUl);
assert.equal(p.insert, "- a\n- b");
assert.deepEqual([p.selStart, p.selEnd], [0, 7]);
p = toggleBlockPlan("- a\n- b", 0, 7, specUl);
assert.equal(p.insert, "a\nb");

// nomor berurutan antar baris
p = toggleBlockPlan("x\ny\nz", 0, 5, specOl);
assert.equal(p.insert, "1. x\n2. y\n3. z");

// tanpa seleksi → satu baris kursor
p = toggleBlockPlan("hello", 2, 2, specQuote);
assert.equal(p.from, 0);
assert.equal(p.insert, "> hello");

// konversi antar jenis list
p = toggleBlockPlan("- [ ] a", 0, 7, specUl);
assert.equal(p.insert, "- a");
p = toggleBlockPlan("- a", 0, 3, specTask);
assert.equal(p.insert, "- [ ] a");

// heading ganti level: strip level lama dulu
p = toggleBlockPlan("# Judul", 0, 7, specH2);
assert.equal(p.insert, "## Judul");

// baris kosong → penandum saja, caret di belakangnya
p = toggleBlockPlan("", 0, 0, specUl);
assert.equal(p.insert, "- ");
assert.equal(p.selStart, 2);

// footnote: nomor lanjutan + offset langkah kedua dikompensasi
const [m1, m2] = footnotePlan("sudah ada [^1] di sini", 18, 18);
assert.equal(m1.insert, "[^2]");
assert.equal(m2.from, 22 + 4); // panjang teks lama + delta marker
assert.equal(m2.insert, "\n\n[^2]: Catatan.");
assert.equal(m2.selStart, m1.selStart);

console.log("editor-actions: semua asersi lulus ✓");
