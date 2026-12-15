# Recon Map — KiraaDown (clone clean-room dari pengamatan publik)

Sumber: halaman publik https://kiraa-down.vercel.app/ , /perkembangan, dan respons
API publiknya (`/api/health`, `/api/resolve`, `/api/proxy`) yang dipanggil sebagai
pengguna biasa. Tidak ada source code asli yang dibaca/digunakan.

## Screens
- S01 `/` satu halaman: splash, header sticky, hero form (#unduh), cara pakai 3 langkah,
  grid format, pratinjau hasil, riwayat (#riwayat), batas gratis (#batas), kontak (#kontak), FAQ (#faq), footer
- S02 `/perkembangan` changelog v1.0.0–v1.9.0 + rencana berikutnya
- S03 `/opengraph-image` gambar OG 1200x630 | `/manifest.webmanifest` PWA | `/robots.txt` `/sitemap.xml`

## Flows
- F01 Tempel link -> Ambil -> pratinjau -> pilih format unduh (nowm/wm/HD/foto/ZIP/MP3)
- F02 Paste otomatis dari clipboard (izin clipboard) + tombol Tempel manual
- F03 Slideshow: foto satuan + ZIP dibuat di browser
- F04 Live Photo: foto + klip gerak ditampilkan keduanya bila penyedia mengembalikan
- F05 Riwayat: tercatat otomatis tiap unduhan sukses, maks 30, search, pin, ekspor/impor JSON, unduh langsung dari cache sessionStorage
- F06 Fallback: TikWM -> Worker tdownv4 -> oEmbed (metadata + warning + coba lagi)
- F07 File >120MB: HEAD preflight -> 413/buka CDN tab baru
- F08 Tema terang/gelap (default gelap, tersimpan, sebelum paint)

## Data model (ResolveData, terbukti dari respons publik)
id, type("video"|"images"), title, author, username, avatar, cover, duration,
likes, comments, shares, createdAt(ISO|""),
video{noWatermark, watermark, hd}, audio, images[], source("tikwm"|"worker"|"oembed"), hdRequested

## Kontrak API (teramati)
- GET /api/health -> {ok,app,time,providers{tikwm,worker,oembed}}
- GET /api/resolve -> {ok,usage:"POST { url, hd? }",limits{perIpPerMinute:10,upstream,chain}}
- POST /api/resolve -> {data} | {data,warning} (oembed) | 400 URL tidak valid |
  429 Terlalu banyak + retryAfterSec + header Retry-After | 502 upstream <status>
- GET /api/proxy?url=&filename= -> attachment kiraadown-<ts> default, Cache-Control private max-age=300,
  400 parameter invalid | 403 host tidak diizinkan | 413 >125829120 byte
- HEAD /api/proxy -> X-Content-Type, X-File-Size, X-Max-Bytes:125829120

## Batas yang diketahui bertentangan
Copy landing: rate limit app 12/menit. GET /api/resolve + perilaku 429 aktual: 10/menit. Dipakai: 10.

## Tidak di-clone
Kode/aset asli, akun & data pengguna asli. Brand sama hanya untuk staging —
sebelum publik wajib izin pemilik atau rebrand (skill replica-brand).
Ukuran: S/M (satu halaman + 3 endpoint).
