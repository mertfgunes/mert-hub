// Offline support for the installed app. Saved copy first, so the app opens instantly even on a
// weak connection; a fresh copy is fetched in the background and used from the next launch.
const CACHE = "mert-hub-v5";
const FILES = ["./", "index.html", "games/lantern-night.html", "games/calm-blocks.html", "games/bazaar-scales.html", "games/number-slide.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  // cache: "reload" skips the browser's own short-term cache, so a fresh install never saves a stale copy.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Our own files are re-checked with the server (not the browser's short-term cache) on every refresh.
  const ours = new URL(e.request.url).origin === self.location.origin;
  const update = caches.open(CACHE).then(c => (ours ? fetch(e.request.url, { cache: "no-cache" }) : fetch(e.request)).then(res => {
    if (res.ok || res.type === "opaque") c.put(e.request, res.clone());
    return res;
  }));
  e.waitUntil(update.catch(() => {}));
  // ignoreSearch only for our own files: Google Fonts addresses differ only after the "?".
  e.respondWith(caches.match(e.request, { ignoreSearch: ours }).then(saved => saved || update));
});
