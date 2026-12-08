import { ImageResponse } from "next/og";
import { findArticle } from "@/lib/articles";
import { emblemSrc, ogFonts, ogSize, photoSrc } from "@/lib/og";
import { titleFontSize } from "@/lib/og-title";
import { site } from "@/data/site";

export const alt = site.name;
export const size = ogSize;
export const contentType = "image/png";

// Susunan kartu arsip yang sama dengan berkas di src/app/opengraph-image.tsx.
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
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          backgroundColor: "#f7f7f5",
          fontFamily: "Switzer",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 760,
            height: "100%",
            padding: 56,
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* <img> bukan next/image karena ImageResponse merender lewat satori. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={emblemSrc} width={85} height={68} alt="" />
            <div
              style={{
                fontFamily: "Azeret Mono",
                fontWeight: 500,
                fontSize: 20,
                letterSpacing: "0.14em",
                color: "#111318",
                backgroundColor: "#ffffff",
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: "#111318",
                padding: "9px 14px",
              }}
            >
              {article.category.name.toUpperCase()}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <div
              style={{
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 3,
                textOverflow: "ellipsis",
                overflow: "hidden",
                maxWidth: 648,
                fontFamily: "Zodiak",
                fontSize: titleFontSize(article.title),
                lineHeight: 1.1,
                letterSpacing: "-0.01em",
                color: "#111318",
              }}
            >
              {article.title}
            </div>
            {article.summary ? (
              <div
                style={{
                  display: "-webkit-box",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: 2,
                  textOverflow: "ellipsis",
                  overflow: "hidden",
                  maxWidth: 648,
                  fontSize: 30,
                  lineHeight: 1.5,
                  color: "#565b66",
                }}
              >
                {article.summary}
              </div>
            ) : null}
          </div>

          {/* Pengisi tinggi agar kelompok judul tetap di tengah kolom. */}
          <div style={{ height: 68 }} />
        </div>

        <div style={{ display: "flex", width: 440, height: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoSrc} width={440} height={630} alt="" />
        </div>
        {/* Garis rambut pemisah kolom teks dan foto. */}
        <div
          style={{
            position: "absolute",
            left: 760,
            top: 0,
            width: 1,
            height: 630,
            backgroundColor: "#111318",
          }}
        />
      </div>
    ),
    { ...size, fonts: ogFonts },
  );
}
