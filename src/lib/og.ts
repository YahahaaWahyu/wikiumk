import { readFileSync } from "node:fs";
import { join } from "node:path";

// Aset OG dibaca sekali di module scope lalu dikirim sebagai data URI karena
// ImageResponse merender lewat satori, bukan browser. Font memakai berkas ttf
// terpisah dari woff2 milik next/font karena satori tidak menerima woff2.
// Prefiks folder harus literal agar tracing turbopack hanya folder ini.
const readFont = (file: string) =>
  readFileSync(join(process.cwd(), "src/fonts", file));

// Angka weight harus literal 400 atau 500, bukan string, sesuai tipe Font.
const font = (name: string, file: string, weight: 400 | 500) => ({
  name,
  data: readFont(file),
  weight,
  style: "normal" as const,
});

export const ogSize = { width: 1200, height: 630 };

export const ogFonts = [
  font("Zodiak", "zodiak-400-normal.ttf", 400),
  font("Switzer", "switzer-400-normal.ttf", 400),
  font("Azeret Mono", "azeret-mono-500-normal.ttf", 500),
];

// Emblem berwarna dari logo-wikiumk-dinamis, dipotong tanpa wordmark karena
// judul "Wiki UMK" sudah ditulis sendiri pada gambar akar.
export const emblemSrc = `data:image/svg+xml;base64,${readFileSync(
  join(process.cwd(), "public/logo/emblem-light.svg"),
).toString("base64")}`;

// Potongan 440x630 dari foto menara rektorat, sisi panel foto pada kanvas.
export const photoSrc = `data:image/jpeg;base64,${readFileSync(
  join(process.cwd(), "public/images/og-menara.jpg"),
).toString("base64")}`;
