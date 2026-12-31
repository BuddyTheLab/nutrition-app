const CACHE = "golf-practice-v2026-12-31", PAGE = "./index.html";
const CORE = ["./index.html", "./manifest.json", "./icon-180.png", "./icon-512.png", "./fonts/barlow-condensed-latin-600-normal.woff2", "./fonts/barlow-condensed-latin-700-normal.woff2", "./fonts/source-sans-3-latin-400-normal.woff2", "./fonts/source-sans-3-latin-400-italic.woff2", "./fonts/source-sans-3-latin-500-normal.woff2","./fonts/source-sans-3-latin-600-normal.woff2", "./fonts/source-sans-3-latin-700-normal.woff2", "./fonts/source-sans-3-latin-800-normal.woff2", "./fonts/ibm-plex-mono-latin-400-normal.woff2", "./fonts/ibm-plex-mono-latin-600-normal.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("golf-practice-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === "navigate") { // newest page first; a weak signal waits 4 seconds, then the saved page opens
    const net = fetch(req, {cache: "no-cache"}).then(async r => { if (r.ok) await (await caches.open(CACHE)).put(PAGE, r.clone()); return r; });
    e.waitUntil(net.catch(() => {}));
    e.respondWith((async () => { const hit = await caches.match(PAGE);
      if (!hit) return net.catch(() => new Response("Offline", {status: 503}));
      return Promise.race([net.then(r => r.ok ? r : hit, () => hit), new Promise(go => setTimeout(go, 4000, hit))]); })());
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => new Response("", {status: 503}))));
});
