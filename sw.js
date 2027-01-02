// Bump when index.html changes so clients pick up the new shell instead of
// serving a stale cache forever.
const CACHE_NAME = "grubblasters-v41";
const SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./js/qrcode.js",
  "./js/core.js",
  "./js/audio.js",
  "./js/world.js",
  "./js/replay.js",
  "./js/worms.js",
  "./js/weapons.js",
  "./js/control.js",
  "./js/render.js",
  "./js/input.js",
  "./js/boot.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith("grubblasters-") && k !== CACHE_NAME).map((k) => caches.delete(k)))
      ),
    ])
  );
});

// Stale-while-revalidate for navigations: serve the cached game instantly,
// refresh in the background. Other same-origin GETs fall back to cache when
// the network is unreachable. This is what makes re-launching instant — and
// plays offline for free.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    const fresh = fetch(request).then((response) => {
      if (!response.ok) return response;
      const clone = response.clone();
      const write = caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
      return write.then(() => response, () => response);
    });
    // Wait synchronously so the update survives when a cached page is served.
    event.waitUntil(fresh.catch(() => {}));
    event.respondWith(
      caches.match(request).then((cached) => cached || fresh)
    );
    return;
  }
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((c) => c.put(request, clone)));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
