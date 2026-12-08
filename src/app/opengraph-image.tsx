import { ImageResponse } from "next/og";
import { emblemSrc, ogFonts, ogSize, photoSrc } from "@/lib/og";
import { site } from "@/data/site";

export const alt = site.name;
export const size = ogSize;
export const contentType = "image/png";

// Susunan kartu arsip yang sama dengan berkas artikel di
// src/app/artikel/[slug]/opengraph-image.tsx, yaitu kolom teks kiri dan panel
// foto rektorat setinggi kanvas di kanan.
export default function Image() {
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
          {/* <img> bukan next/image karena ImageResponse merender lewat satori. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={emblemSrc} width={149} height={120} alt="" />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 22,
            }}
          >
            <div
              style={{
                fontFamily: "Zodiak",
                fontSize: 112,
                lineHeight: 1.05,
                letterSpacing: "-0.015em",
                color: "#111318",
              }}
            >
              {site.name}
            </div>
            <div
              style={{ width: 640, height: 1, backgroundColor: "#111318" }}
            />
            <p
              style={{
                margin: 0,
                maxWidth: 640,
                fontSize: 34,
                lineHeight: 1.5,
                color: "#565b66",
              }}
            >
              {site.description}
            </p>
          </div>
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
