// Offline support for the installed app. Saved copy first, so the app opens instantly even on a
// weak connection; a fresh copy is fetched in the background and used from the next launch.
const CACHE = "mert-hub-v3";
const FILES = ["./", "index.html", "games/lantern-night.html", "games/calm-blocks.html", "games/bazaar-scales.html", "games/kilim-weaver.html", "games/ferry-captain.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const update = caches.open(CACHE).then(c => fetch(e.request).then(res => {
    if (res.ok || res.type === "opaque") c.put(e.request, res.clone());
    return res;
  }));
  e.waitUntil(update.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(saved => saved || update));
});
