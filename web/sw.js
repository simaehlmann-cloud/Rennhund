// Offline-Cache für die Browser-Version (PWA). In der nativen App wird er nicht registriert.
const CACHE = "rennhund-v2";
const FILES = ["./", "index.html", "en.html", "native.js", "datenschutz.html", "impressum.html", "lizenzen.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "fonts/fonts.css",
  "fonts/vt323-latin-400-normal.woff2", "fonts/vt323-latin-ext-400-normal.woff2",
  "fonts/silkscreen-latin-400-normal.woff2", "fonts/silkscreen-latin-700-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// Netz zuerst, damit neue Versionen sofort ankommen; offline aus dem Cache.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
