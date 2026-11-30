// Format tanggal murni tanpa dependensi, aman dipakai komponen klien.
// Dipisah dari data.ts karena berkas itu memuat Prisma yang tidak boleh
// masuk bundel browser.
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
