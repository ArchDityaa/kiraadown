# Build log

- S01 `DESKTOP+Mobile home` — done — splash/header/hero/preview/download grid/riwayat/batas/kontak/FAQ/footer; riwayat dibaca post-mount; cache sesi url+id.
- S02 `/perkembangan` — done — changelog v1.0.0–v1.9.0 + rencana berikutnya.
- Backend — done — resolve chain tikwm→worker→oembed, proxy HEAD/413, health; rate limit 10/menit (copy landing asli menyebut 12 — inkonsistensi asli dipertahankan di teks, logika mengikuti API 10).
- Test: contract test lokal PASS (video/foto/HD/oembed/429/proxy HEAD+GET); B1 fixed (HEAD fallback Range).
- Diff: feature parity 100/100 (must 15/15), layout desktop 63.8 partly (offset spasi vertikal), hierarki identik.
- UI deep-match (CDP measured): token asli diterapkan (teks #eef2e4/#101210, kartu #141714 radius16 border #262b24, terang putih/#e2ded2), h1 60px ls-3px, semua H2 24px, input/tombol 53px, grid hero 626/462, riwayat 598/490, format+kontak 493/603, padding section terukur (kontak pb-48, FAQ pt-0). Layout diff: desktop 1280 = 86.8 CLOSE, full-page 81.9, mobile 390 = 74.8 (posisi elemen selisih 2-6px; sisa beda glyph ikon kontak).
- Transisi tema: circular reveal via View Transitions dari tombol (700ms), fallback theme-fade 550ms, ikon sun/moon spring overshoot 500ms, ring pulse lime, hover/active scale; reduced-motion = instan. Teruji Puppeteer: gelap->terang->reload persist->gelap, 0 console error.
- Pratinjau didesain ulang mengikuti pola asli terukur: panel "Siap diunduh" di antara hero & format, video 471x520 + tombol Putar/Jeda pratinjau + label resolusi, baris unduh horizontal (ikon, judul, deskripsi asli, pill Unduh), footnote proxy; foto: grid kiri 2x4 + note, header "N foto slideshow" + ZIP, grid unduhan 3 kolom, baris Klip slideshow + MP3; kartu ringkasan SUMBER di hero menggantikan Cara Pakai; riwayat baris tunggal + Hapus semua, tercatat saat resolve; animasi masuk panel/baris stagger (reduced-motion aman).
