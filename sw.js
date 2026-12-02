/* Cache para uso sin señal. Subí el número de versión al actualizar la rutina. */
const V = "rutina-v10";
const FILES = ["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png",
  "fonts/barlow-600.woff2","fonts/barlow-700.woff2","fonts/figtree-400.woff2","fonts/figtree-500.woff2","fonts/figtree-600.woff2","fonts/figtree-700.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return; /* planilla y otros sitios: directo a internet */
  const page = e.request.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith(".html") || u.pathname.endsWith(".webmanifest");
  if (page) {
    /* Página: primero internet (siempre la versión nueva); sin señal, la guardada. */
    e.respondWith(fetch(e.request, {cache: "no-store"}).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(V).then(ca => ca.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request, {ignoreSearch: true}).then(h => h || caches.match("index.html"))));
    return;
  }
  /* Fuentes e íconos: primero lo guardado. */
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(V).then(ca => ca.put(e.request, c)); } return r; })));
});
