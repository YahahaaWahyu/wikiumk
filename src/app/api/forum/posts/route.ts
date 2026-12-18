import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { apiError, optionalUserId, originOk, requireUser } from "@/lib/api";
import { createForumPost, listForumPosts } from "@/lib/forum";
import { parseForumPostInput } from "@/lib/forum-input";
import type { ForumSort } from "@/lib/forum-data";

// GET daftar postingan (terbuka untuk tamu) dan POST postingan baru (login).
export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const category = sp.get("category") ?? undefined;
    const community = sp.get("community") ?? undefined;
    const sort = sp.get("sort") ?? "latest";
    const page = Number(sp.get("page") ?? 1);
    const perPage = Number(sp.get("perPage") ?? 10);

    if (sort !== "latest" && sort !== "top" && sort !== "discussed") {
      return apiError("Sort tidak valid", 400);
    }
    if (!Number.isInteger(page) || page < 1) return apiError("Halaman tidak valid", 400);
    if (!Number.isInteger(perPage) || perPage < 1 || perPage > 50) {
      return apiError("perPage harus antara 1 dan 50", 400);
    }

    // Sesi hanya dipakai untuk menandai suara pengguna, tamu tetap dilayani.
    const result = await listForumPosts({
      category,
      community,
      sort: sort as ForumSort,
      page,
      perPage,
      userId: await optionalUserId(request.headers),
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}

export async function POST(request: NextRequest) {
  const guard = await requireUser(request.headers);
  if (!guard.ok) return apiError(guard.message, guard.status);
  if (!originOk(request)) return apiError("Origin tidak cocok", 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Body harus objek JSON", 400);
  }

  const parsed = parseForumPostInput(body);
  if (!parsed.ok) return apiError(parsed.message, 400);

  try {
    const created = await createForumPost(parsed.value, guard.userId);
    if (!created.ok) {
      return apiError(
        created.reason === "community" ? "Komunitas tidak ditemukan" : "Kategori tidak ditemukan",
        400,
      );
    }
    revalidateTag("forum-posts", { expire: 0 });
    revalidateTag("forum-categories", { expire: 0 });
    revalidateTag("forum-communities", { expire: 0 });
    return NextResponse.json({ success: true, data: created.post }, { status: 201 });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
