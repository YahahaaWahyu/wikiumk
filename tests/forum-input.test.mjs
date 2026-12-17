// Uji validasi input forum (parseForumPostInput, parseForumCommentInput,
// parseVoteInput, parseForumCommunityInput) tanpa memuat Prisma, auth, maupun
// next/server. Jalankan dengan `pnpm test`.
import test from "node:test";
import assert from "node:assert/strict";
import {
  parseForumPostInput,
  parseForumCommentInput,
  parseVoteInput,
  parseForumCommunityInput,
} from "../src/lib/forum-input.ts";

const post = {
  title: "  Judul Diskusi  ",
  content: "  Isi diskusi  ",
  community: "informatika",
  category: "diskusi",
};

test("postingan valid diterima, judul dan isi dirapikan", () => {
  const result = parseForumPostInput(post);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, {
    title: "Judul Diskusi",
    content: "Isi diskusi",
    community: "informatika",
    isAnonymous: false,
    category: "diskusi",
  });
});

test("flair kosong dihilangkan, kategori bertipe aneh ditolak", () => {
  const tanpaFlair = parseForumPostInput({ ...post, category: "" });
  assert.equal(tanpaFlair.ok, true);
  assert.equal("category" in tanpaFlair.value, false);
  assert.equal(parseForumPostInput({ ...post, category: 123 }).ok, false);
});

test("batas panjang postingan dijaga", () => {
  assert.equal(parseForumPostInput({ ...post, title: "" }).message, "Judul postingan wajib diisi");
  assert.equal(
    parseForumPostInput({ ...post, title: "x".repeat(201) }).message,
    "Judul postingan maksimal 200 karakter",
  );
  assert.equal(parseForumPostInput({ ...post, content: "" }).message, "Isi postingan wajib diisi");
  assert.equal(
    parseForumPostInput({ ...post, content: "x".repeat(10001) }).message,
    "Isi postingan maksimal 10000 karakter",
  );
  assert.equal(parseForumPostInput({ ...post, community: "" }).message, "Komunitas wajib dipilih");
  assert.equal(parseForumPostInput(null).message, "Body harus objek JSON");
});

test("komentar valid diterima dengan parentId opsional", () => {
  const bareng = parseForumCommentInput({ content: "  Balasan  ", parentId: "cmt-1" });
  assert.equal(bareng.ok, true);
  assert.deepEqual(bareng.value, { content: "Balasan", isAnonymous: false, parentId: "cmt-1" });

  const sendiri = parseForumCommentInput({ content: "Komentar" });
  assert.equal(sendiri.ok, true);
  assert.deepEqual(sendiri.value, { content: "Komentar", isAnonymous: false });
});

test("pilihan anonim default false dan hanya menerima boolean", () => {
  const postingan = parseForumPostInput({ ...post, isAnonymous: true });
  assert.equal(postingan.ok, true);
  assert.equal(postingan.value.isAnonymous, true);
  assert.equal(parseForumPostInput({ ...post, isAnonymous: "ya" }).ok, false);

  const komentar = parseForumCommentInput({ content: "ok", isAnonymous: true });
  assert.equal(komentar.ok, true);
  assert.equal(komentar.value.isAnonymous, true);
  assert.equal(parseForumCommentInput({ content: "ok", isAnonymous: "ya" }).ok, false);
});

test("batas panjang komentar dijaga", () => {
  assert.equal(parseForumCommentInput({ content: "" }).message, "Komentar wajib diisi");
  assert.equal(
    parseForumCommentInput({ content: "x".repeat(2001) }).message,
    "Komentar maksimal 2000 karakter",
  );
  assert.equal(parseForumCommentInput({ content: "ok", parentId: 42 }).ok, false);
});

test("vote hanya menerima 1, -1, atau 0", () => {
  assert.deepEqual(parseVoteInput({ value: 1 }), { ok: true, value: 1 });
  assert.deepEqual(parseVoteInput({ value: -1 }), { ok: true, value: -1 });
  assert.deepEqual(parseVoteInput({ value: 0 }), { ok: true, value: 0 });
  for (const value of [2, "1", 0.5, null, undefined]) {
    const result = parseVoteInput({ value });
    assert.equal(result.ok, false, String(value));
  }
  assert.equal(parseVoteInput("bukan objek").ok, false);
});

const community = {
  name: "  Data Science  ",
  slug: "data-science",
  description: "Ruang diskusi data science dan machine learning mahasiswa.",
  rules: ["Gunakan bahasa yang santun.", "", "  Sertakan contoh kode.  "],
};

test("komunitas valid diterima, aturan dirapikan dan dibatasi 8 butir", () => {
  const result = parseForumCommunityInput(community);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, {
    name: "Data Science",
    slug: "data-science",
    description: "Ruang diskusi data science dan machine learning mahasiswa.",
    rules: ["Gunakan bahasa yang santun.", "Sertakan contoh kode."],
  });

  const delapan = parseForumCommunityInput({ ...community, rules: Array(8).fill("Aturan") });
  assert.equal(delapan.ok, true);
  assert.equal(delapan.value.rules.length, 8);
  assert.equal(parseForumCommunityInput({ ...community, rules: Array(9).fill("Aturan") }).message,
    "Aturan komunitas maksimal 8 butir");
});

test("slug dan deskripsi komunitas mengikuti pola form FE", () => {
  assert.equal(parseForumCommunityInput({ ...community, slug: "Data Science" }).ok, false);
  assert.equal(parseForumCommunityInput({ ...community, slug: "-awal" }).ok, false);
  assert.equal(parseForumCommunityInput({ ...community, slug: "ab" }).ok, true);
  assert.equal(
    parseForumCommunityInput({ ...community, description: "pendek" }).message,
    "Deskripsi harus antara 10 hingga 300 karakter",
  );
  assert.equal(
    parseForumCommunityInput({ ...community, name: "x" }).message,
    "Nama komunitas harus antara 2 hingga 50 karakter",
  );
  assert.equal(parseForumCommunityInput({ ...community, rules: "bukan daftar" }).ok, false);
  assert.equal(parseForumCommunityInput({ ...community, rules: [1, 2] }).ok, false);
});
