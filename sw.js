const CACHE_NAME = "pruebas-psi-peru-v3-khipupsi-v72-piloto";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=54",
  "./data.js?v=61",
  "./peru-map-data.js?v=1",
  "./pilot-tests.js?v=2",
  "./pilot-tests-pack2.js?v=1",
  "./pilot-tests-pack3.js?v=2",
  "./pilot-tests-pack4.js?v=2",
  "./pilot-tests-pack5.js?v=1",
  "./pilot-tests-pack6.js?v=1",
  "./pilot-tests-pack7.js?v=1",
  "./pilot-tests-pack8.js?v=1",
  "./pilot-tests-pack9.js?v=1",
  "./app.js?v=57",
  "./favicon.svg",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so GitHub Pages updates arrive immediately when online,
  // with full offline fallback from cache during fieldwork.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => {
          if (cached) return cached;
          if (req.mode === "navigate") {
            return caches.match("./index.html") || caches.match("./");
          }
          return undefined;
        })
      )
  );
});
