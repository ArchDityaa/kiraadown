import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Perkembangan KiraaDown - Changelog",
  description: "Catatan pembaruan KiraaDown: fitur baru, perbaikan bug, dan rencana berikutnya.",
};

type Release = { version: string; date: string; title: string; items: string[] };

const RELEASES: Release[] = [
  {
    version: "v1.9.0",
    date: "22 Sep 2026",
    title: "Bisa dipasang + ramah mesin pencari",
    items: [
      "PWA installable: manifest, ikon PNG 192/512/maskable, dan service worker sehingga KiraaDown bisa dipasang ke layar utama HP dan desktop.",
      "Mode offline shell: halaman utama dan changelog tetap terbuka tanpa internet; asset build di-cache agar buka ulang instan.",
      "SEO: sitemap.xml dan robots.txt otomatis, JSON-LD FAQPage dan WebApplication di HTML awal, plus meta Apple web app.",
    ],
  },
  {
    version: "v1.8.0",
    date: "6 Sep 2026",
    title: "Salin info dan backup riwayat",
    items: [
      "Tombol Salin info di panel hasil: judul, kreator (@username), dan link disalin 0 req, siap tempel untuk repost.",
      "Ekspor riwayat ke JSON: backup 30 entri plus status pin, nama file bertanggal otomatis.",
      "Impor riwayat dari JSON: validasi, dedup by link, pin lama dihormati, pesan jumlah diimpor/dilewati.",
    ],
  },
  {
    version: "v1.7.0",
    date: "6 Sep 2026",
    title: "Riwayat pintar hemat quota",
    items: [
      "Search box riwayat: filter lokal 0 req by judul, kreator, username, dan link plus counter hasil.",
      "Pin favorit: tombol pin per entri, pin tersimpan di localStorage dan selalu di atas.",
      "Tombol unduh langsung (Lightning): pakai cache ResolveData di sessionStorage tanpa re-resolve; slideshow multi-foto dibuka dari cache agar tombol ZIP tetap bisa dipakai.",
      "Buka hemat quota: cache-first by url+id, throttle klien 1,1 detik, tombol disabled saat loading, dan pesan retryAfter saat 429.",
      "Perbaikan build: hapus setCacheTick tak terdefinisi yang menggagalkan TypeScript.",
      "Header /perkembangan responsif: aksi kanan dikelompokkan, logo anti-meluber di HP.",
    ],
  },
  {
    version: "v1.6.0",
    date: "6 Sep 2026",
    title: "Toggle tema manual",
    items: [
      "Tombol tema terang dan gelap di header, dengan tema gelap sebagai default aplikasi.",
      "Pilihan tersimpan di browser dan diterapkan sebelum paint agar tidak berkedip.",
      "Ikon matahari dan bulan bertransisi crossfade mengikuti gaya menu mobile.",
    ],
  },
  {
    version: "v1.5.0",
    date: "6 Sep 2026",
    title: "Pratinjau tautan yang keren",
    items: [
      "Gambar Open Graph 1200x630 bergaya merek untuk WhatsApp, Telegram, X, dan lainnya.",
      "Metadata Twitter summary large image, theme color terang dan gelap, plus metadataBase lewat env.",
    ],
  },
  {
    version: "v1.4.0",
    date: "6 Sep 2026",
    title: "Halaman perkembangan",
    items: [
      "Halaman changelog ini agar pengguna bisa melihat apa yang berubah di tiap pembaruan.",
      "Tautan Update ditambahkan ke navigasi desktop dan menu mobile.",
    ],
  },
  {
    version: "v1.3.0",
    date: "26 Sep 2026",
    title: "Animasi menu mobile",
    items: [
      "Panel menu meluncur turun dengan fade plus efek stagger per link.",
      "Ikon hamburger bertransisi menjadi X secara crossfade.",
      "Panel tertutup tidak bisa difokuskan keyboard dan animasi nonaktif saat prefers-reduced-motion.",
    ],
  },
  {
    version: "v1.3.1",
    date: "6 Sep 2026",
    title: "Transparansi kualitas",
    items: [
      "Label resolusi terkirim di bawah pratinjau video, dibaca dari metadata yang benar-benar diterima browser.",
      "FAQ baru yang jujur soal batas kualitas dari penyedia gratis.",
      "Catatan kualitas di README: tanpa encode ulang, tapi varian tertinggi ditentukan penyedia.",
    ],
  },
  {
    version: "v1.3.0",
    date: "6 Sep 2026",
    title: "Unduhan file besar",
    items: [
      "Endpoint proxy mendapat method HEAD untuk preflight ukuran file.",
      "Video raksasa seperti 4K 120fps di atas 120 MB otomatis dibuka langsung dari CDN di tab baru plus pesan penjelasan.",
      "Respons 413 diperkaya info ukuran agar bisa ditangani klien.",
    ],
  },
  {
    version: "v1.2.1",
    date: "6 Sep 2026",
    title: "Perbaikan hydration React #418",
    items: [
      "Riwayat localStorage dibaca setelah mount agar HTML server dan klien identik.",
      "Error minified React di console production hilang.",
    ],
  },
  {
    version: "v1.2.0",
    date: "6 Sep 2026",
    title: "Kontak developer",
    items: [
      "Bagian kontak: GitHub, WhatsApp dengan pesan terisi otomatis, Instagram, dan TikTok.",
      "Tautan Kontak di navigasi dan catatan kontak di README.",
    ],
  },
  {
    version: "v1.1.1",
    date: "6 Sep 2026",
    title: "Perbaikan overflow mobile",
    items: [
      "Kartu riwayat tidak lagi meluber di layar HP berkat min-w-0 di anak grid dan overflow hidden.",
      "Jaring pengaman overflow-x clip di level halaman.",
    ],
  },
  {
    version: "v1.1.0",
    date: "6 Sep 2026",
    title: "Identitas dan header",
    items: [
      "Splash loading saat aplikasi dibuka dengan progress bar dan dukungan reduced motion.",
      "Scrollbar visual disembunyikan tanpa mematikan fungsi scroll.",
      "Header sticky dengan blur, badge status API live, nav pil tersegmentasi, tombol Mulai, dan menu hamburger di mobile.",
    ],
  },
  {
    version: "v1.0.0",
    date: "6 Sep 2026",
    title: "Rilis awal",
    items: [
      "Unduh video tanpa watermark, watermark, HD, slideshow foto satuan dan ZIP, serta audio MP3.",
      "Pratinjau media, metadata kreator, validasi URL, paste otomatis clipboard, dan riwayat localStorage.",
      "Rantai resolve TikWM, worker cadangan, dan oEmbed resmi. Rate limit, proxy aman, dan siap deploy Vercel Hobby Rp0.",
    ],
  },
];

export default function PerkembanganPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="sticky top-0 z-50 border-b border-black/10 bg-[#f2f0e8]/85 backdrop-blur-md dark:border-white/10 dark:bg-[#0d0f0c]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="KiraaDown ke beranda">
            <span className="grid h-9 w-9 shrink-0 -rotate-3 place-items-center rounded-[12px] bg-lime-500 font-mono text-lg font-bold text-lime-950">
              K
            </span>
            <span className="truncate font-bold tracking-tight">KiraaDown</span>
          </Link>
          <nav aria-label="Navigasi halaman" className="flex shrink-0 items-center gap-3 text-sm">
            <Link href="/" className="font-medium opacity-75 transition hover:opacity-100">
              Beranda
            </Link>
            <span className="rounded-full border border-black/10 bg-white/60 px-3.5 py-1.5 font-medium dark:border-white/15 dark:bg-white/5">
              Changelog
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400">
          Changelog
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Perkembangan aplikasi.</h1>
        <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
          Semua yang berubah di KiraaDown tercatat di sini, dari fitur besar sampai perbaikan
          kecil. Prinsipnya tetap: gratis total, tanpa kartu kredit.
        </p>

        <div className="mt-10 space-y-8">
          {RELEASES.map((r, idx) => (
            <article
              key={`${r.version}-${r.title}-${idx}`}
              className="rounded-3xl border border-black/10 bg-white/50 p-5 dark:border-white/10 dark:bg-white/5 md:p-6"
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="rounded-full bg-lime-500 px-2.5 py-0.5 font-mono text-xs font-bold text-lime-950">
                  {r.version}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {r.date}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold tracking-tight">{r.title}</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-600 marker:text-lime-600 dark:text-neutral-300 dark:marker:text-lime-400">
                {r.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <section className="mt-10 rounded-3xl border border-dashed border-black/20 p-5 dark:border-white/20 md:p-6">
          <h2 className="text-lg font-bold tracking-tight">Rencana berikutnya</h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Arah pengembangan, tanpa janji tanggal. Urutan bisa berubah mengikuti laporan bug.
          </p>
          <ol className="mt-3 space-y-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            <li className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-black/5 font-mono text-xs font-bold dark:bg-white/10">
                1
              </span>
              Provider cadangan tambahan agar ketahanan resolve makin tinggi.
            </li>
            <li className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-black/5 font-mono text-xs font-bold dark:bg-white/10">
                2
              </span>
              Ekspor dan impor riwayat sebagai file JSON.
            </li>
          </ol>
        </section>

        <p className="mt-10">
          <Link
            href="/"
            className="btn-pill inline-flex items-center gap-1.5 bg-lime-500 px-5 py-2.5 font-bold text-lime-950 transition hover:bg-lime-400"
          >
            Kembali ke beranda
          </Link>
        </p>
      </main>

      <footer className="border-t border-black/10 dark:border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-8 font-bold tracking-tight">
          <span className="grid h-6 w-6 -rotate-3 place-items-center rounded-lg bg-lime-500 font-mono text-xs text-lime-950">
            K
          </span>
          KiraaDown
          <span className="font-mono text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
            Rp0 / $0 · Vercel Hobby
          </span>
        </div>
      </footer>
    </div>
  );
}
