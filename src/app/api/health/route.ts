import { NextResponse } from "next/server";

// Kontraknya ada di public/openapi.yaml (HealthResponse) dan dicoba langsung
// lewat tombol Coba di DocsViewer, jadi isinya cukup tanda hidup.
export async function GET() {
  return NextResponse.json({ success: true, data: "ok" });
}
