import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { findArticle } from "@/lib/articles";
import { site } from "@/data/site";

// Berkas akar memakai logo berink terang; lihat catatan di src/app/opengraph-image.tsx.
const logoSrc = `data:image/svg+xml;base64,${readFileSync(
  join(process.cwd(), "public/logo/logo-dark.svg"),
).toString("base64")}`;

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Judul panjang dikecilkan bertahap lalu dibatasi tiga baris supaya tidak pernah
// keluar kanvas. Batasnya sudah diuji pada judul 140 dan 452 karakter.
function titleFontSize(title: string): number {
  if (title.length <= 60) return 64;
  if (title.length <= 110) return 52;
  return 44;
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await findArticle(slug);
  if (!article) return new Response("Tidak ditemukan", { status: 404 });

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "70px 80px",
          backgroundColor: "#0f172a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* <img> bukan next/image karena ImageResponse merender lewat satori. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={96} height={96} alt="" />
          <div style={{ fontSize: 40, color: "#f8fafc" }}>{site.name}</div>
        </div>
        <div
          style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 3,
            textOverflow: "ellipsis",
            overflow: "hidden",
            maxWidth: 1000,
            marginTop: 72,
            fontSize: titleFontSize(article.title),
            lineHeight: 1.1,
            color: "#ffffff",
          }}
        >
          {article.title}
        </div>
        <div
          style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 2,
            textOverflow: "ellipsis",
            overflow: "hidden",
            maxWidth: 1000,
            marginTop: 32,
            fontSize: 32,
            lineHeight: 1.4,
            color: "#cbd5e1",
          }}
        >
          {article.summary}
        </div>
      </div>
    ),
    size,
  );
}
