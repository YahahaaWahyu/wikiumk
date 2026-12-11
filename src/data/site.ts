export const site = {
  name: "PojokUMK",
  shortTitle: "Pusat Pengetahuan Universitas Muria Kudus",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  description:
    "Pusat informasi akademik, pengumuman resmi, dan panduan kegiatan mahasiswa Universitas Muria Kudus yang cepat dicari dan nyaman dibaca.",
  institution: "Universitas Muria Kudus",
  hero: {
    eyebrow: "Arsip Kampus UMK",
    title: "Semua panduan dan kabar kampus dalam satu jendela.",
    subtitle:
      "Cari jadwal akademik, beasiswa, panduan tugas akhir, hingga agenda organisasi mahasiswa tanpa tersesat di tumpukan tautan.",
    primaryCta: "Jelajahi arsip",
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
