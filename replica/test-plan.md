# Test plan (dijalankan terhadap clone lokal :3100)

Kasus yang dijalankan (contract test Python + screenshot Chromium):
- F01-H1 Resolve video publik -> data lengkap, urutan field sama dengan API asli. PASS
- F01-H2 Resolve slideshow foto -> type images, 7 foto, audio terisi. PASS
- F01-H3 hd=true -> video.hd terisi, hdRequested true. PASS
- F05-* Proxy HEAD (fallback Range saat CDN menolak HEAD) -> X-File-Size/X-Max-Bytes/X-Content-Type benar. PASS (bug awal B1 diperbaiki)
- F05-* Proxy GET -> 200, attachment filename= sesuai param, byte utuh. PASS
- F06-N1 URL non-TikTok -> 400 pesan persis. PASS
- F06-N2 Proxy tanpa url -> 400; host jahat -> 403. PASS
- F06-E1 Fallback oEmbed (profil) -> source oembed + warning persis. PASS
- F06-E2 Rate limit: request ke-11 dalam 1 menit -> 429 + retryAfterSec + Retry-After. PASS
- Halaman /, /perkembangan, manifest, robots, sitemap, sw.js, opengraph-image -> 200. PASS
- Build produksi (next build) -> sukses. PASS
- Kontras token (replica-design) -> 9 pairs, 0 gagal AA. PASS
- Klik clipboard/unduh ZIP/impor di browser: belum otomatis (butuh Playwright penuh) — logika teruji via API; unduhan proxy teruji byte-level.

Bukan pengujian terhadap server asli secara massal; API asli hanya dipanggil wajar sebagai pengguna untuk recon.
