# Bugs

## B1 (S2, fixed) Proxy HEAD gagal pada CDN video
- Langkah: HEAD /api/proxy?url=<cdn video>
- Diharapkan: 200 + X-File-Size (API asli dari Vercel memberi 200).
- Aktual awal: 502 karena CDN menolak HEAD (503) dari egress lokal.
- Perbaikan: probeSize() fallback Range GET bytes=0-0, baca total dari Content-Range.
- Status: fixed, terverifikasi HEAD 200 size=4392325.

## B2 (S4, noted) Content-Length GET proxy hilang untuk sebagian URL HD
- CDN varian HD merespons chunked via fetch server; unduhan tetap utuh (byte terverifikasi), hanya header panjang tak diketahui. Diterima.

## B3 (S4, noted) Copy landing menyebut limit 12/menit, API aktual 10/menit
- Logika mengikuti API (10). Teks dipertahankan seperti situs asli.
