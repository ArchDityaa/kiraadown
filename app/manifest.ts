import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KiraaDown - Unduh Video, Foto, dan MP3 TikTok Gratis",
    short_name: "KiraaDown",
    description:
      "Tempel link TikTok, pratinjau, lalu unduh video tanpa watermark, slideshow foto, dan audio MP3. Gratis, tanpa daftar.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0d0f0c",
    theme_color: "#0d0f0c",
    lang: "id",
    categories: ["utilities", "entertainment"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
