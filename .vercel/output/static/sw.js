const BUILD_ID = "sq-20261225-a11y";
const CACHE = "sidequest-" + BUILD_ID;
const PRECACHE = [
  "/",
  "/manifest.webmanifest",
  "/icon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  "/plans/how-engines-work.v1.sq.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("sidequest-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/@") || url.pathname.includes("vite") || url.pathname.startsWith("/__grok")) return;
  if (url.pathname.startsWith("/src/") || url.pathname.startsWith("/node_modules/") || url.pathname.startsWith("/@id/")) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        const type = String(res.headers.get("content-type") || "");
        const dest = req.destination;
        const typeOk =
          dest === "style" ? type.includes("text/css") :
          dest === "script" ? type.includes("javascript") :
          dest === "document" ? type.includes("text/html") :
          true;
        if (res && res.ok && typeOk && (res.type === "basic" || res.type === "default")) cache.put(req, res.clone());
        return res;
      } catch (err) {
        if (req.mode === "navigate") {
          const home = await cache.match("/");
          if (home) return home;
        }
        throw err;
      }
    }),
  );
});
