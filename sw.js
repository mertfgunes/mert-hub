// Offline support for the installed app. Network first, so a new version arrives whenever
// the tablet is online; the saved copy is used when it is offline (fonts included).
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
  e.respondWith(
    fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
