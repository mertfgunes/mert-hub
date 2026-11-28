// Offline support for the installed app. Saved copy first, so the app opens instantly even on a
// weak connection; a fresh copy is fetched in the background and used from the next launch.
const CACHE = "mert-hub-v8";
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
  // Our own files are saved under their plain address (no "?…"), so there is only ever one copy of each,
  // and are re-checked with the server (not the browser's short-term cache) on every refresh.
  // Others (Google Fonts) keep their full address: their files differ only after the "?".
  const ours = new URL(e.request.url).origin === self.location.origin;
  const key = ours ? e.request.url.split(/[?#]/)[0] : e.request;
  const update = caches.open(CACHE).then(c => (ours ? fetch(key, { cache: "no-cache" }) : fetch(e.request)).then(res => {
    if (res.ok || res.type === "opaque") c.put(key, res.clone());
    return res;
  }));
  e.waitUntil(update.catch(() => {}));
  e.respondWith(caches.match(key).then(saved => saved || update));
});
