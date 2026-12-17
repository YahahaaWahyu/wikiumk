import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Asal pengujian lewat domain dev, sebelumnya ditambahkan next dev sebagai
  // blok module.exports terpisah yang menimpa seluruh konfigurasi.
  allowedDevOrigins: ["dxnz.my.id", "*.dxnz.my.id"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
