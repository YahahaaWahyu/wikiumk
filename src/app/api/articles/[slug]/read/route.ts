import { NextResponse, type NextRequest } from "next/server";
import { apiError, incrementReadCount } from "@/lib/articles";

// Dipanggil halaman detail setelah artikel tampil, terpisah dari GET supaya
// GET tetap bisa di-cache.
export async function POST(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const readCount = await incrementReadCount(slug);
    if (readCount === null) return apiError("Artikel tidak ditemukan", 404);
    return NextResponse.json({ success: true, data: { readCount } });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
