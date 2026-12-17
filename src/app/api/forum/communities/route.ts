import { NextResponse, type NextRequest } from "next/server";
import { apiError, originOk, requireUser } from "@/lib/api";
import { auth } from "@/lib/auth";
import { createForumCommunity, listForumCommunities } from "@/lib/forum";
import { parseForumCommunityInput } from "@/lib/forum-input";

// GET daftar komunitas (terbuka, sesi hanya untuk menandai yang sudah diikuti)
// dan POST komunitas baru (login).
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
    const data = await listForumCommunities(session?.user.id);
    return NextResponse.json({ success: true, data });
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

  const parsed = parseForumCommunityInput(body);
  if (!parsed.ok) return apiError(parsed.message, 400);

  try {
    const created = await createForumCommunity(parsed.value, guard.userId);
    if (!created.ok) return apiError("Slug komunitas sudah dipakai", 409);
    return NextResponse.json({ success: true, data: created.community }, { status: 201 });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
