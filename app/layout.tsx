import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kiraa-down.vercel.app";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f0e8" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f0c" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "KiraaDown - Unduh Video, Foto, dan MP3 TikTok Gratis",
  description:
    "KiraaDown: tempel link TikTok, pratinjau, lalu unduh video tanpa watermark, slideshow foto, dan audio MP3. Gratis, tanpa daftar, riwayat tersimpan di perangkat.",
  keywords: [
    "tiktok downloader",
    "unduh video tiktok",
    "tiktok mp3",
    "tiktok slideshow",
    "kiraadown",
  ],
  robots: { index: true, follow: true },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "KiraaDown",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "KiraaDown - Downloader TikTok Gratis",
    description:
      "Video tanpa watermark, foto slideshow, dan MP3. Tempel link lalu unduh. Rp0, tanpa daftar.",
    url: siteUrl,
    siteName: "KiraaDown",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "KiraaDown: unduh video tanpa watermark, foto, dan MP3 TikTok gratis" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "KiraaDown - Downloader TikTok Gratis",
    description:
      "Video tanpa watermark, foto slideshow, dan MP3. Tempel link lalu unduh. Rp0, tanpa daftar.",
    images: ["/opengraph-image"],
  },
};

const themeInit = `(function(){try{var t=localStorage.getItem("kiraadown-theme");document.documentElement.classList.toggle("dark",t?t==="dark":true);}catch(e){document.documentElement.classList.add("dark");}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#f2f0e8] text-neutral-900 dark:bg-[#0d0f0c] dark:text-neutral-50 font-sans">
        <Script id="kiraadown-theme-init" strategy="beforeInteractive">
          {themeInit}
        </Script>
        {children}
      </body>
    </html>
  );
}
