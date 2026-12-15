import DownApp from "@/components/DownApp";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kiraa-down.vercel.app";

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Apakah benar gratis total?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ya. Hosting Vercel Hobby, framework Next.js, API TikWM gratis, oEmbed resmi, dan localStorage. Tidak ada database, storage, domain, atau API berbayar.",
      },
    },
    {
      "@type": "Question",
      name: "Apakah perlu API key atau kartu kredit?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Tidak. Semua provider yang dipakai tidak meminta kunci maupun kartu. Bila suatu saat TikWM meminta kunci, app tetap menampilkan metadata oEmbed.",
      },
    },
    {
      "@type": "Question",
      name: "Bagaimana dengan Live Photo?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Live Photo TikTok adalah foto plus klip gerak. Bila penyedia mengembalikan keduanya, KiraaDown menampilkan tombol unduh untuk tiap bagiannya.",
      },
    },
    {
      "@type": "Question",
      name: "Apakah file saya disimpan?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Tidak. Proxy hanya meneruskan byte dari CDN ke browser kamu lalu dilupakan. Riwayat hanya ada di browser kamu.",
      },
    },
    {
      "@type": "Question",
      name: "Apakah video dikompres atau diturunkan kualitasnya?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Tidak oleh KiraaDown. Proxy meneruskan byte persis dari CDN tanpa encode ulang, dan resolusi yang benar-benar terkirim ditampilkan di bawah pratinjau. Batasnya: varian tertinggi tetap ditentukan TikTok dan penyedia gratis, jadi HD berarti varian terbaik yang tersedia, bukan jaminan piksel identik dengan file asli kreator.",
      },
    },
    {
      "@type": "Question",
      name: "Bolehkah mengunduh konten orang lain?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Unduh untuk arsip pribadi atau konten milikmu sendiri. Hormati hak cipta dan ketentuan TikTok sebelum membagikan ulang.",
      },
    },
  ],
};

const appLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "KiraaDown",
  url: siteUrl,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  inLanguage: "id",
  description:
    "KiraaDown: tempel link TikTok, pratinjau, lalu unduh video tanpa watermark, slideshow foto, dan audio MP3. Gratis, tanpa daftar.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }}
      />
      <DownApp />
    </>
  );
}
