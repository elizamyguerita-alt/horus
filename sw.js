/* sw.js — Modo sin internet de HORUS (Programador full-stack).
 * La primera vez que se abre con internet guarda la app en el teléfono.
 * En la huerta (sin señal) todo abre desde esa copia.
 * La página se pide primero a internet (así llegan las actualizaciones) y, si no hay señal,
 * se usa la copia guardada. El clima lo maneja la app con su último pronóstico guardado. */
const CACHE = "horus-v5";
const ARCHIVOS = ["./", "./index.html", "./manifest.json", "./icono-192.png", "./icono-512.png", "./icono-maskable-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.pathname.includes("/api/") || url.hostname === "api.open-meteo.com") return;
  if (req.mode === "navigate") {                         // la app: red primero, copia si no hay señal
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put("./index.html", c)); return r; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req).then((resp) => {   // íconos, letra: copia primero
    if (resp.ok || resp.type === "opaque") { const c = resp.clone(); caches.open(CACHE).then((k) => k.put(req, c)); }
    return resp;
  }).catch(() => caches.match("./index.html"))));
});
