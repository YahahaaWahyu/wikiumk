// Perencana operasi teks untuk toolbar editor markdown. Semua fungsi murni:
// menerima teks + rentang seleksi, mengembalikan rencana penggantian tanpa
// menyentuh DOM — supaya logika bisa diuji tanpa browser (lihat
// scripts/editor-actions.test.mjs).

export interface EditPlan {
  /** Rentang pada teks lama yang digantikan. */
  from: number;
  to: number;
  /** Teks pengganti. */
  insert: string;
  /** Seleksi baru, posisi absolut pada teks sesudah penggantian. */
  selStart: number;
  selEnd: number;
}

/** Bungkus seleksi; seleksi kosong memakai placeholder lalu menyeleksinya. */
export function wrapPlan(
  text: string,
  from: number,
  to: number,
  before: string,
  after: string,
  placeholder: string,
): EditPlan {
  const inner = text.slice(from, to) || placeholder;
  const insert = before + inner + after;
  const selStart = from + before.length;
  return { from, to, insert, selStart, selEnd: selStart + inner.length };
}

/** Sisipkan template; selRange opsional (default caret di akhir sisipan). */
export function insertPlan(
  from: number,
  to: number,
  insert: string,
  selStart?: number,
  selEnd?: number,
): EditPlan {
  const caret = from + insert.length;
  return {
    from,
    to,
    insert,
    selStart: selStart ?? caret,
    selEnd: selEnd ?? caret,
  };
}

export interface BlockSpec {
  /** Apakah baris sudah memakai blok ini (untuk memutuskan toggle off). */
  matches: (line: string) => boolean;
  /** Buang penanda lama apa pun dari baris. */
  strip: (line: string) => string;
  /** Penanda baru untuk baris ke-n (hanya baris berisi, n mulai dari 0). */
  prefix: (index: number) => string;
}

/**
 * Tambah/hapus penanda blok (list, kutipan, heading) per baris. Tanpa
 * seleksi, berlaku untuk satu baris kursor. Seleksi dijaga utuh setelah
 * operasi agar klik kedua langsung men-toggle kembali.
 */
export function toggleBlockPlan(
  text: string,
  from: number,
  to: number,
  spec: BlockSpec,
): EditPlan {
  if (from === to) {
    from = text.lastIndexOf("\n", from - 1) + 1;
    const nl = text.indexOf("\n", to);
    to = nl === -1 ? text.length : nl;
  }
  const seg = text.slice(from, to);
  if (seg.trim() === "") {
    // Baris kosong: sisipkan penanda saja supaya bisa langsung mengetik.
    const prefix = spec.prefix(0);
    return {
      from,
      to,
      insert: prefix,
      selStart: from + prefix.length,
      selEnd: from + prefix.length,
    };
  }
  const lines = seg.split("\n");
  const terisi = lines.filter((l) => l.trim() !== "");
  const semuaSudah = terisi.every((l) => spec.matches(l));
  let n = 0;
  const hasil = lines.map((l) => {
    if (l.trim() === "") return l;
    const bersih = spec.strip(l);
    if (semuaSudah) return bersih;
    n += 1;
    return spec.prefix(n - 1) + bersih;
  });
  const insert = hasil.join("\n");
  return { from, to, insert, selStart: from, selEnd: from + insert.length };
}

/**
 * Catatan kaki dua langkah: penanda di kursor lalu definisi di akhir dokumen.
 * Offset langkah kedua sudah dikompensasi agar berlaku pada teks hasil
 * langkah pertama. Pilihan akhir kembali ke penanda.
 */
export function footnotePlan(
  text: string,
  from: number,
  to: number,
): [EditPlan, EditPlan] {
  const angka = [...text.matchAll(/\[\^(\d+)\]/g)].map((m) => Number(m[1]));
  const n = (angka.length ? Math.max(...angka) : 0) + 1;
  const marker = `[^${n}]`;
  const pertama: EditPlan = {
    from,
    to,
    insert: marker,
    selStart: from + marker.length,
    selEnd: from + marker.length,
  };
  const delta = marker.length - (to - from);
  const defFrom = text.length + delta;
  const kedua: EditPlan = {
    from: defFrom,
    to: defFrom,
    insert: `\n\n${marker}: Catatan.`,
    selStart: pertama.selStart,
    selEnd: pertama.selEnd,
  };
  return [pertama, kedua];
}
