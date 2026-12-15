# KiraaDown (clone clean-room)

Tempel link TikTok, pratinjau, lalu unduh video tanpa watermark, slideshow foto, dan audio MP3.
Gratis, tanpa daftar, riwayat tersimpan di perangkat (localStorage).

Dibangun ulang dari pengamatan publik terhadap https://kiraa-down.vercel.app/
(rencana & recon di `replica/`). Kode ditulis fresh; bukan salinan source asli.

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local   # sesuaikan NEXT_PUBLIC_SITE_URL bila perlu
npm run dev                  # http://localhost:3000
```

## Deploy Vercel (Hobby, Rp0)

1. Push repo ini ke GitHub.
2. Import ke Vercel (preset Next.js), set env `NEXT_PUBLIC_SITE_URL=https://<project>.vercel.app`.
3. Deploy. Tanpa env secret lain: tidak ada API key, database, atau storage.
4. Verifikasi `GET /api/health` dan coba satu resolve + satu unduhan.

## Arsitektur

- `app/api/resolve` — `POST {url, hd?}` rantai TikWM → worker publik `tdownv4` → oEmbed,
  rate limit 10/menit/IP (429 + `retryAfterSec`), normalisasi ke `ResolveData`.
- `app/api/proxy` — stream CDN tanpa encode ulang, maks 120 MB; `HEAD` preflight
  (`X-File-Size`, `X-Max-Bytes`); file besar dibuka langsung dari CDN.
- `app/api/health` — status + daftar provider.
- Riwayat & tema di localStorage; cache resolve per sesi di sessionStorage (unduh langsung 0 req).
- PWA: `app/manifest.ts` + `public/sw.js` (offline shell).

## Catatan kualitas

Proxy meneruskan byte persis dari CDN tanpa encode ulang. Varian tertinggi
(HD) tetap ditentukan TikTok dan penyedia gratis, jadi "HD" berarti varian
terbaik yang tersedia — bukan jaminan piksel identik dengan file asli kreator.
Fitur tanpa watermark bergantung pada penyedia gratis dan tidak dijamin selalu tersedia.

## Kontak developer

GitHub @kiraadityaa · WhatsApp +62 815-5336-2795 · Instagram @aaaditz_ · TikTok @kiraadityaa
