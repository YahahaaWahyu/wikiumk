import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { apiError, originOk, requireUser } from "@/lib/api";
import { createForumComment, listForumComments } from "@/lib/forum";
import { parseForumCommentInput } from "@/lib/forum-input";

// GET daftar komentar satu postingan (terbuka) dan POST komentar atau balasan.
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const data = await listForumComments(id);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guard = await requireUser(request.headers);
  if (!guard.ok) return apiError(guard.message, guard.status);
  if (!originOk(request)) return apiError("Origin tidak cocok", 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Body harus objek JSON", 400);
  }

  const parsed = parseForumCommentInput(body);
  if (!parsed.ok) return apiError(parsed.message, 400);

  try {
    const comment = await createForumComment(
      id,
      parsed.value.parentId ?? null,
      parsed.value.content,
      guard.userId,
      parsed.value.isAnonymous,
    );
    if (!comment) return apiError("Postingan atau komentar induk tidak ditemukan", 404);
    revalidateTag(`forum-comments-${id}`, { expire: 0 });
    revalidateTag(`forum-post-${id}`, { expire: 0 });
    revalidateTag("forum-posts", "max");
    return NextResponse.json({ success: true, data: comment }, { status: 201 });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
