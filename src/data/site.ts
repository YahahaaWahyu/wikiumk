export const site = {
  name: "PojokUMK",
  shortTitle: "Pusat Pengetahuan Universitas Muria Kudus",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  description:
    "Pusat panduan akademik, pengumuman resmi, dan forum diskusi anonim mahasiswa Universitas Muria Kudus dalam satu tempat.",
  institution: "Universitas Muria Kudus",
  hero: {
    eyebrow: "Panduan dan Forum UMK",
    title: "Semua urusan kampus, dari KRS hingga diskusi mahasiswa",
    subtitle:
      "Cari pengumuman resmi, panduan tugas akhir, dan jadwal akademik, atau ikut berdiskusi anonim bersama mahasiswa di forum kampus.",
    primaryCta: "Jelajahi panduan",
    secondaryCta: "Tentang PojokUMK",
  },
  canvases: [
    {
      id: "pagi",
      label: "Paviliun Pagi",
      caption: "Ilustrasi arsitektur perpustakaan kampus saat pagi",
      src: "/images/campus-morning.jpg",
      theme: "light" as const,
      alt: "Ilustrasi editorial paviliun perpustakaan Universitas Muria Kudus bermandikan cahaya pagi yang tenang",
    },
    {
      id: "senja",
      label: "Ruang Baca Senja",
      caption: "Ilustrasi ruang baca kampus pada senja hari",
      src: "/images/campus-twilight.jpg",
      theme: "dark" as const,
      alt: "Ilustrasi editorial ruang baca Universitas Muria Kudus dengan cahaya hangat jendela di langit senja",
    },
  ],
  scopes: [
    {
      slug: "akademik",
      title: "Akademik",
      summary:
        "Kalender akademik, jadwal ujian akhir, informasi beasiswa, pendaftaran KKN, serta panduan penulisan tugas akhir.",
    },
    {
      slug: "organisasi",
      title: "Organisasi",
      summary:
        "Agenda kegiatan UKM, lomba karya tulis, seminar nasional, pelatihan kepemimpinan, dan pemilihan mahasiswa.",
    },
    {
      slug: "lainnya",
      title: "Lainnya",
      summary:
        "Layanan perpustakaan digital, kegiatan pengabdian desa binaan, pameran seni, dan dokumentasi kampus.",
    },
  ],
} as const;
