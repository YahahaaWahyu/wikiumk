import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { apiError, originOk, requireUser } from "@/lib/api";
import { voteForumPost } from "@/lib/forum";
import { parseVoteInput } from "@/lib/forum-input";

// POST suara postingan. Nilai 0 membatalkan suara yang sudah diberikan.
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

  const parsed = parseVoteInput(body);
  if (!parsed.ok) return apiError(parsed.message, 400);

  try {
    const result = await voteForumPost(id, guard.userId, parsed.value);
    if (!result) return apiError("Postingan tidak ditemukan", 404);
    revalidateTag(`forum-post-${id}`, { expire: 0 });
    revalidateTag("forum-posts", "max");
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
