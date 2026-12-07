import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/data/site";

// Latar gambar gelap memakai logo berink terang. logo-light berink #111318 dan
// nyaris tak terlihat di atas #0f172a.
const logoSrc = `data:image/svg+xml;base64,${readFileSync(
  join(process.cwd(), "public/logo/logo-dark.svg"),
).toString("base64")}`;

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 80,
          width: "100%",
          height: "100%",
          padding: "90px 80px",
          backgroundColor: "#0f172a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          {/* <img> bukan next/image karena ImageResponse merender lewat satori. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={160} height={160} alt="" />
          <div style={{ fontSize: 56, color: "#f8fafc", letterSpacing: "-0.02em" }}>
            {site.name}
          </div>
        </div>
        <p
          style={{
            margin: 0,
            maxWidth: 1000,
            fontSize: 44,
            lineHeight: 1.3,
            color: "#e2e8f0",
          }}
        >
          {site.description}
        </p>
      </div>
    ),
    size,
  );
}
