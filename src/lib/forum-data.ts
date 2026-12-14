// shortcut: data contoh statis sementara hingga src/lib/forum.ts dan tabel forum Prisma tersedia, ganti pemanggil ke kueri basis data saat backend siap.

export type ForumSort = "latest" | "top" | "discussed";

export type ForumCategory = {
  slug: string;
  name: string;
  postCount: number;
};

export type ForumCommunity = {
  slug: string;
  name: string;
  description: string;
  rules: string[];
  memberCount: number;
  postCount: number;
  joined: boolean;
};

export type ForumPost = {
  id: string;
  title: string;
  content: string;
  categorySlug: string | null;
  categoryName: string | null;
  communitySlug: string;
  communityName: string;
  score: number;
  userVote: 1 | -1 | 0;
  commentCount: number;
  createdAt: string;
};

export type ForumComment = {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
};

export const FORUM_RULES = [
  "Tulis pendapat dan tanggapan dengan bahasa yang sopan serta saling menghormati.",
  "Pilih komunitas f/ dan kategori topik yang sesuai dengan isi diskusi.",
  "Dilarang menyebarkan data pribadi mahasiswa, dosen, atau staf kampus tanpa izin.",
  "Pastikan panjang judul maksimal 200 karakter, isi 10000 karakter, dan komentar 2000 karakter.",
  "Patuhi arahan pengelola forum demi menjaga ruang diskusi kampus tetap sehat.",
];

export const FORUM_CATEGORIES: ForumCategory[] = [
  { slug: "diskusi", name: "Diskusi", postCount: 2 },
  { slug: "tanya-jawab", name: "Tanya Jawab", postCount: 2 },
  { slug: "berbagi", name: "Berbagi", postCount: 1 },
  { slug: "aspirasi", name: "Aspirasi", postCount: 1 },
];

export const FORUM_COMMUNITIES: ForumCommunity[] = [
  {
    slug: "informatika",
    name: "Teknik Informatika",
    description: "Ruang mahasiswa Teknik Informatika untuk diskusi praktikum, pemrograman, KRS, dan proyek akhir.",
    rules: [
      "Sertakan konteks semester atau mata kuliah saat bertanya.",
      "Dilarang meminta atau membagikan bocoran soal ujian.",
    ],
    memberCount: 342,
    postCount: 2,
    joined: true,
  },
  {
    slug: "beasiswa",
    name: "Beasiswa",
    description: "Berbagi info beasiswa internal, KIP Kuliah, LPDP, serta tips lolos berkas dan wawancara.",
    rules: [
      "Cantumkan sumber resmi atau tenggat pendaftaran bila membagikan info.",
      "Hindari tautan afiliasi atau promosi di luar konteks beasiswa.",
    ],
    memberCount: 218,
    postCount: 2,
    joined: false,
  },
  {
    slug: "organisasi",
    name: "Organisasi",
    description: "Ruang koordinasi UKM, BEM, HMP, kepanitiaan acara kampus, dan rekrutmen relawan.",
    rules: [
      "Sebutkan nama kegiatan dan periode pelaksanaan secara jelas.",
      "Gunakan bahasa yang membangun saat memberi masukan acara.",
    ],
    memberCount: 164,
    postCount: 1,
    joined: true,
  },
  {
    slug: "kampus",
    name: "Kampus",
    description: "Obrolan seputar fasilitas kampus, parkir, kantin, perpustakaan, dan kehidupan mahasiswa Kudus.",
    rules: [
      "Sampaikan kritik fasilitas secara objektif dan beradab.",
      "Jangan menyebut nama petugas atau individu secara personal.",
    ],
    memberCount: 410,
    postCount: 1,
    joined: false,
  },
];

export const FORUM_POSTS: ForumPost[] = [
  {
    id: "post-krs-semester-genap",
    title: "Tips menyusun jadwal KRS supaya tidak bentrok dengan praktikum lab",
    content:
      "Buat teman-teman semester 3 ke atas, sebaiknya cek jadwal blok praktikum laboratorium dulu sebelum mengunci mata kuliah pilihan. Semester lalu banyak yang harus revisi KRS di minggu kedua karena slot praktikum sore beririsan dengan kelas teori.\n\nKalau ada yang punya daftar jam kosong lab terbaru, boleh bagikan di komentar supaya angkatan bawah juga terbantu.",
    categorySlug: "berbagi",
    categoryName: "Berbagi",
    communitySlug: "informatika",
    communityName: "Teknik Informatika",
    score: 28,
    userVote: 0,
    commentCount: 4,
    createdAt: "2026-12-14T08:30:00.000Z",
  },
  {
    id: "post-beasiswa-ukt-2026",
    title: "Apakah pengajuan keringanan UKT semester depan perlu surat pengantar prodi?",
    content:
      "Saya sedang menyiapkan berkas bantuan UKT periode genap. Di panduan tertulis melampirkan surat keterangan penghasilan dan kartu keluarga, tetapi ada teman yang bilang perlu pengantar dari kaprodi juga. Ada yang sudah pernah mengajukan di semester sebelumnya?",
    categorySlug: "tanya-jawab",
    categoryName: "Tanya Jawab",
    communitySlug: "beasiswa",
    communityName: "Beasiswa",
    score: 19,
    userVote: 1,
    commentCount: 2,
    createdAt: "2026-12-13T14:15:00.000Z",
  },
  {
    id: "post-jam-buka-perpus",
    title: "Usulan perpanjangan jam layanan perpustakaan saat pekan UAS",
    content:
      "Menjelang pekan UAS, ruang baca lantai dua sering penuh sejak siang dan tutup pukul 16.00 terasa terlalu cepat bagi mahasiswa yang baru selesai kelas sore. Akan sangat membantu jika selama dua minggu ujian perpustakaan bisa buka hingga pukul 20.00.",
    categorySlug: "aspirasi",
    categoryName: "Aspirasi",
    communitySlug: "kampus",
    communityName: "Kampus",
    score: 42,
    userVote: 0,
    commentCount: 1,
    createdAt: "2026-12-12T10:00:00.000Z",
  },
  {
    id: "post-skripsi-judul",
    title: "Cara menentukan topik skripsi yang realistis dikerjakan dalam satu semester",
    content:
      "Banyak mahasiswa terjebak memilih judul yang terlalu luas di awal sehingga revisi berulang kali saat seminar proposal. Fokus pada satu masalah spesifik dengan data yang mudah diakses jauh lebih aman dan tetap bernilai akademik tinggi.",
    categorySlug: "diskusi",
    categoryName: "Diskusi",
    communitySlug: "informatika",
    communityName: "Teknik Informatika",
    score: 15,
    userVote: 0,
    commentCount: 1,
    createdAt: "2026-12-11T09:20:00.000Z",
  },
  {
    id: "post-open-recruitment-ukm",
    title: "Diskusi jadwal open recruitment UKM agar tidak menumpuk di satu minggu",
    content:
      "Setiap awal semester ganjil hampir semua UKM membuka stand di pekan yang sama. Bagaimana kalau kalender pengenalan UKM dibagi dua gelombang supaya mahasiswa baru bisa mengenal tiap unit dengan lebih tenang?",
    categorySlug: "diskusi",
    categoryName: "Diskusi",
    communitySlug: "organisasi",
    communityName: "Organisasi",
    score: 11,
    userVote: 0,
    commentCount: 0,
    createdAt: "2026-12-10T16:40:00.000Z",
  },
  {
    id: "post-wawancara-beasiswa",
    title: "Pertanyaan yang paling sering muncul saat wawancara beasiswa daerah",
    content:
      "Untuk yang baru pertama kali ikut seleksi wawancara beasiswa pemerintah daerah, pertanyaan apa yang biasanya ditanyakan selain rencana studi dan kontribusi setelah lulus?",
    categorySlug: "tanya-jawab",
    categoryName: "Tanya Jawab",
    communitySlug: "beasiswa",
    communityName: "Beasiswa",
    score: 9,
    userVote: 0,
    commentCount: 0,
    createdAt: "2026-12-09T11:05:00.000Z",
  },
];

export const FORUM_COMMENTS: ForumComment[] = [
  {
    id: "cmt-1",
    postId: "post-krs-semester-genap",
    parentId: null,
    content: "Setuju banget, kemarin kelas sore sempat bentrok sama praktikum jaringan karena langsung klik simpan di hari pertama.",
    createdAt: "2026-12-14T09:10:00.000Z",
  },
  {
    id: "cmt-1-1",
    postId: "post-krs-semester-genap",
    parentId: "cmt-1",
    content: "Biasanya di papan pengumuman lab lantai 1 ditempel jadwal blok praktikum dua hari sebelum KRS dibuka.",
    createdAt: "2026-12-14T09:25:00.000Z",
  },
  {
    id: "cmt-1-1-1",
    postId: "post-krs-semester-genap",
    parentId: "cmt-1-1",
    content: "Terima kasih infonya, nanti saya coba cek ke gedung lab sebelum isi KRS.",
    createdAt: "2026-12-14T09:40:00.000Z",
  },
  {
    id: "cmt-2",
    postId: "post-krs-semester-genap",
    parentId: null,
    content: "Kalau sudah terlanjur bentrok, ajukan surat pindah shift ke koordinator asisten lab di minggu pertama kuliah.",
    createdAt: "2026-12-14T08:55:00.000Z",
  },
  {
    id: "cmt-3",
    postId: "post-beasiswa-ukt-2026",
    parentId: null,
    content: "Semester kemarin cukup minta tanda tangan dosen wali di formulir pengajuan, baru diteruskan ke bagian kemahasiswaan.",
    createdAt: "2026-12-13T15:00:00.000Z",
  },
  {
    id: "cmt-3-1",
    postId: "post-beasiswa-ukt-2026",
    parentId: "cmt-3",
    content: "Pastikan berkas penghasilan orang tua dilegalisasi kelurahan agar tidak dikembalikan saat verifikasi.",
    createdAt: "2026-12-13T15:30:00.000Z",
  },
  {
    id: "cmt-4",
    postId: "post-jam-buka-perpus",
    parentId: null,
    content: "Dukung penuh usulan ini, apalagi mahasiswa yang kos sangat terbantu kalau ruang baca buka sampai malam.",
    createdAt: "2026-12-12T11:20:00.000Z",
  },
  {
    id: "cmt-5",
    postId: "post-skripsi-judul",
    parentId: null,
    content: "Mulai dari membaca 5 sampai 10 jurnal terbaru dua tahun terakhir sangat membantu menemukan celah penelitian yang pas.",
    createdAt: "2026-12-11T10:15:00.000Z",
  },
];

export function forumCategoryTextClass(slug?: string | null) {
  if (slug === "diskusi" || slug === "tanya-jawab") return "text-brand-ink";
  if (slug === "aspirasi" || slug === "berbagi") return "text-warm";
  return "text-muted";
}

export function listForumCategories() {
  return FORUM_CATEGORIES;
}

export function listForumCommunities() {
  return FORUM_COMMUNITIES;
}

export function getForumCommunity(slug: string) {
  return FORUM_COMMUNITIES.find((c) => c.slug === slug) ?? null;
}

export function listForumPosts({
  category = "",
  community = "",
  sort = "latest",
  page = 1,
  perPage = 10,
}: {
  category?: string;
  community?: string;
  sort?: ForumSort;
  page?: number;
  perPage?: number;
} = {}) {
  let rows = [...FORUM_POSTS];
  if (category) rows = rows.filter((p) => p.categorySlug === category);
  if (community) rows = rows.filter((p) => p.communitySlug === community);

  if (sort === "top") {
    rows.sort((a, b) => b.score - a.score);
  } else if (sort === "discussed") {
    rows.sort((a, b) => b.commentCount - a.commentCount);
  } else {
    rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;

  return {
    data: rows.slice(start, start + perPage),
    pagination: { page: safePage, perPage, total, totalPages },
  };
}

export function getForumPost(id: string) {
  return FORUM_POSTS.find((p) => p.id === id) ?? null;
}

export function listForumComments(postId: string) {
  return FORUM_COMMENTS.filter((c) => c.postId === postId).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}
