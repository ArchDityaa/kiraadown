/* KiraaDown service worker — offline shell (v1.9.3)
   Nama cache statis memakai versi sendiri: menaikkan CACHE saja tidak
   cukup, chunk lama harus dibuang agar tidak bertabrakan dengan build baru. */
const CACHE = "kiraadown-v4";
const STATIC_CACHE = "kiraadown-static-v2";
const SHELL = ["/", "/perkembangan", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE && k !== STATIC_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  /* Navigasi: network-first, fallback ke shell cache (offline) */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match("/");
        }),
    );
    return;
  }

  /* Chunk hasil build: network-first, fallback cache. Nama chunk berubah
     tiap build di dev, cache-first tanpa revalidasi membuat HTML baru
     memuat modul lama yang factory-nya sudah tidak ada. */
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request, { cacheName: STATIC_CACHE });
          if (cached) return cached;
          throw new Error("chunk tidak tersedia offline");
        }),
    );
    return;
  }

  /* Ikon dan favicon: cache-first (file stabil antar build) */
  if (url.pathname.startsWith("/icons/") || url.pathname === "/favicon.ico") {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            return res;
          }),
      ),
    );
  }
});
