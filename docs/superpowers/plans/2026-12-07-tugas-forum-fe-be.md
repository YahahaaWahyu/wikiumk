# Tugas Fitur Forum, Panduan Tim BE Berdasarkan Frontend

Dokumen ini menjadi panduan kerja tim backend berdasarkan komponen frontend forum (`/forum` dan `/f`) yang sudah dibangun, sekaligus mencatat batas hal yang sudah selesai dan yang masih perlu disambungkan agar tidak terjadi asumsi keliru antar tim.

Rencana lengkap ada di [rencana implementasi forum](2026-12-07-forum.md). Panduan fitur profil ada di [tugas profil FE dan BE](2026-12-07-tugas-profil-fe-be.md).

## Status Saat Ini Secara Apa Adanya

1. **Yang sudah selesai di sisi FE**
   - Seluruh halaman dan komponen UI forum sudah dibuat, yaitu `/forum`, `/forum/[id]`, `/forum/baru`, `/forum/aturan`, `/f`, `/f/[slug]`, dan `/f/baru`.
   - Komponen klien (`ForumPostCard`, `ForumVoteControl`, `ForumShareButton`, `ForumLeftRail`, `ForumRightRail`, `JoinButton`, `CommentTree`, `CommentForm`, `PostForm`, dan `CommunityForm`) sudah memanggil kontrak endpoint `/api/forum/...` beserta header `Origin`.
   - Seluruh rute tersebut sudah lolos `npm test`, `npm run lint`, `npm run build`, dan `npx tsc --noEmit`.

2. **Yang belum ada dan masih memakai data contoh**
   - Tabel Prisma forum, `src/lib/forum.ts`, dan seluruh route handler di `src/app/api/forum/...` belum dibuat.
   - Lima halaman server (`/forum`, `/forum/[id]`, `/forum/baru`, `/f`, dan `/f/[slug]`) saat ini masih membaca data contoh statis dari `src/lib/forum-data.ts`.
   - Tombol suara dan tombol gabung di UI saat ini masih jatuh ke fallback pembaruan state lokal sementara ketika server membalas `404`, sedangkan `PostForm` dan `CommunityForm` menampilkan pesan bahwa endpoint belum tersedia saat membalas `404`.
   - Pengujian integrasi endpoint forum (`scripts/forum-gate.test.mjs`) dan uji visual seluruh halaman forum di peramban belum dijalankan.

## Tugas Tim BE

### 1. Skema Prisma dan Seed (`prisma/schema.prisma`, `prisma/seed-data.mjs`, `prisma/seed.mjs`)
- Tambahkan enam model baru yaitu `ForumCategory`, `ForumCommunity`, `ForumCommunityMember`, `ForumPost`, `ForumPostVote`, dan `ForumComment`.
- `ForumCommunity` perlu menyimpan `slug` (unik), `name`, `description`, dan `rules` (larik string atau JSON) agar sesuai dengan tampilan `Tentang Komunitas` dan form `/f/baru`.
- `ForumPost.categoryId` harus opsional (`nullable`) karena pemilihan flair topik di `/forum/baru` bersifat opsional (`Tanpa flair`).
- `ForumPostVote` memakai kunci unik gabungan `[postId, userId]` dengan nilai `1` atau `-1`.
- `ForumCommunityMember` memakai kunci unik gabungan `[communityId, userId]`.
- `ForumComment` memakai `parentId` opsional yang merujuk ke komentar pada postingan yang sama.
- Seed awal mengisi empat flair (`diskusi`, `tanya-jawab`, `berbagi`, `aspirasi`) dan empat komunitas contoh (`informatika`, `beasiswa`, `organisasi`, `kampus`).

### 2. Validasi Input (`src/lib/forum-input.ts`)
- Terapkan fungsi murni tanpa ketergantungan Prisma, auth, maupun `next/server` agar bisa diuji lewat `node --test`.
- Validasi postingan yaitu `title` (1 sampai 200 karakter), `content` (1 sampai 10000 karakter), `community` (wajib string slug), dan `category` (opsional string slug atau kosong).
- Validasi komentar yaitu `content` (1 sampai 2000 karakter) dan `parentId` opsional.
- Validasi suara (`vote`) yaitu `value` hanya menerima `1`, `-1`, atau `0`.
- Validasi komunitas baru (`/f/baru`) yaitu `name` (2 sampai 50 karakter), `slug` (2 sampai 32 karakter huruf kecil, angka, dan tanda hubung sesuai pola `^[a-z0-9][a-z0-9-]{1,31}$`), `description` (10 sampai 300 karakter), dan `rules` opsional maksimal 8 butir.

### 3. Lapisan Kueri dan Mutasi (`src/lib/forum.ts`)
Bentuk data keluaran wajib selaras dengan tipe di `src/lib/forum-data.ts` agar pergantian sumber data di halaman server berjalan mulus.

- `listForumCategories()` mengembalikan `{ slug, name, postCount }[]`.
- `listForumCommunities(userId?)` mengembalikan `{ slug, name, description, rules, memberCount, postCount, joined }[]`.
- `getForumCommunity(slug, userId?)` mengembalikan satu objek komunitas atau `null`.
- `listForumPosts({ category, community, sort, page, perPage, userId })` mendukung `sort` bernilai `latest`, `top` (skor suara tertinggi), atau `discussed` (komentar terbanyak), serta mengembalikan `{ data, pagination }` dengan tiap item memuat `id`, `title`, `content`, `categorySlug` (`string | null`), `categoryName` (`string | null`), `communitySlug`, `communityName`, `score`, `userVote` (`1 | -1 | 0`), `commentCount`, dan `createdAt`.
- `getForumPost(id, userId?)` mengembalikan satu objek postingan lengkap atau `null`.
- `listForumComments(postId)` mengembalikan larik datar `{ id, postId, parentId, content, createdAt }[]`.
- Jangan pernah menyertakan `authorId`, nama, atau surel penulis di respons `listForumPosts`, `getForumPost`, maupun `listForumComments`.

### 4. Kontrak Endpoint API yang Dipanggil Frontend

Semua endpoint `POST` wajib memeriksa sesi (`requireUser`, balas `401` jika belum masuk) dan memeriksa kecocokan header `Origin` dengan `request.nextUrl.origin` (balas `403` jika tidak cocok). Semua endpoint `GET` terbuka untuk tamu (`200`). Amplop sukses memakai `{ success: true, data }` (ditambah `pagination` pada daftar postingan) dan galat memakai `{ success: false, message }`.

| Metode dan Path | Auth | Payload atau Parameter | Respons yang Diharapkan FE |
|---|---|---|---|
| `GET /api/forum/posts` | Tidak | Query `category`, `community`, `sort`, `page`, `perPage` | `200` `{ success: true, data, pagination }` |
| `GET /api/forum/posts/[id]` | Tidak | Parameter URL `id` | `200` `{ success: true, data }` atau `404` |
| `GET /api/forum/posts/[id]/comments` | Tidak | Parameter URL `id` | `200` `{ success: true, data }` larik datar komentar |
| `GET /api/forum/categories` | Tidak | Tidak ada | `200` `{ success: true, data }` daftar flair |
| `GET /api/forum/communities` | Tidak | Opsional sesi untuk `joined` | `200` `{ success: true, data }` daftar komunitas |
| `POST /api/forum/communities` | Login dan Origin | `{ name, slug, description, rules? }` | `201` `{ success: true, data: { slug, ... } }`, `409` jika slug sudah terpakai |
| `POST /api/forum/communities/[slug]/join` | Login dan Origin | Tidak ada | `200` `{ success: true, data: { joined, memberCount } }`, `404` jika komunitas tidak ada |
| `POST /api/forum/posts` | Login dan Origin | `{ title, content, community, category? }` | `201` `{ success: true, data: { id, ... } }`, `400` jika input atau slug tidak valid |
| `POST /api/forum/posts/[id]/vote` | Login dan Origin | `{ value }` (`1`, `-1`, atau `0`) | `200` `{ success: true, data: { score, userVote } }`, `404` jika postingan tidak ada |
| `POST /api/forum/posts/[id]/comments` | Login dan Origin | `{ content, parentId? }` | `201` `{ success: true, data: { id, postId, parentId, content, createdAt } }`, `404` jika `id` atau `parentId` lintas postingan |

## Langkah Penyambungan Setelah BE Selesai

1. Pastikan halaman server berikut beralih membaca dari `src/lib/forum.ts` alih-alih `src/lib/forum-data.ts` (tetap pertahankan `forumCategoryTextClass` dan `FORUM_RULES` sebagai utilitas tampilan).
   - `src/app/forum/page.tsx`
   - `src/app/forum/[id]/page.tsx`
   - `src/app/forum/baru/page.tsx`
   - `src/app/f/page.tsx`
   - `src/app/f/[slug]/page.tsx`
2. Catat pembaruan kontrak endpoint forum pada `public/openapi.yaml` serta skema tabel forum di `docs/rancangan-database.md`.
3. Tambahkan `tests/forum-input.test.mjs` dan `scripts/forum-gate.test.mjs` untuk memverifikasi seluruh aturan keamanan (`401`, `403`, `404`, `409`, validasi `400`, serta anonimitas respons) pada server yang berjalan.

## Aturan Teknis Repo

- Gunakan `npm run lint`, `npm test`, dan `.\node_modules\.bin\prisma.cmd` (jangan jalankan `pnpm`).
- Jangan pakai em dash maupun titik dua di teks antarmuka, komentar kode, commit body, dan dokumen.
- Commit dengan daftar path eksplisit tanpa `git add -A`.
