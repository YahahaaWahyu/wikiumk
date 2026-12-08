// Judul panjang dikecilkan bertahap lalu dibatasi tiga baris supaya tidak
// pernah keluar kanvas. Kolom teks 648px di samping panel foto selebar 440px,
// jadi ukurannya lebih kecil daripada desain penuh lebar. Diuji pada batas
// 60 dan 110 karakter lewat tests/og-title.test.mjs.
export function titleFontSize(title: string): number {
  if (title.length <= 60) return 56;
  if (title.length <= 110) return 40;
  return 32;
}
