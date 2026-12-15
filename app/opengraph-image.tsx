import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "KiraaDown: unduh video tanpa watermark, foto, dan MP3 TikTok gratis";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d0f0c",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: 28,
            background: "#84cc16",
            color: "#1a2e05",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 76,
            fontWeight: 800,
            transform: "rotate(-3deg)",
          }}
        >
          K
        </div>
        <div style={{ fontSize: 72, fontWeight: 800, marginTop: 36, letterSpacing: -2 }}>
          KiraaDown
        </div>
        <div style={{ fontSize: 30, color: "#a3a3a3", marginTop: 14 }}>
          Unduh video, foto, dan MP3 TikTok — gratis, tanpa daftar
        </div>
        <div style={{ fontSize: 22, color: "#84cc16", marginTop: 28, fontWeight: 700 }}>
          Rp0 · Tempel link · Pratinjau · Unduh
        </div>
      </div>
    ),
    { ...size },
  );
}
