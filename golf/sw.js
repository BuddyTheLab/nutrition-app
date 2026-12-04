// Golf: keeps the app working at the dome without signal. When online, it checks GitHub for the newest version.
const CACHE = "golf-practice-v2026-12-03c";
const IMGS = ["balance3d_1.jpg", "balance3d_2.jpg", "chip3d_1.jpg", "driverfin3d_1.jpg", "driverfin3d_2.jpg", "hinge3d_1.jpg", "hinge3d_2.jpg", "impact3d_1.jpg", "impact3d_2.jpg", "land3d_1.jpg", "land3d_2.jpg", "load3d_1.jpg", "load3d_2.jpg", "load3d_3.jpg", "onehand3d_1.jpg", "onehand3d_2.jpg", "onehand3d_3.jpg", "onehand3d_4.jpg", "release3d_1.jpg", "rope3d_1.jpg", "rope3d_2.jpg", "setup3d_1.jpg", "setup3d_2.jpg", "towel3d_1.jpg", "towel3d_2.jpg", "10ball.png", "carpet.png", "dots.png", "p_kenyon.png", "par18_top.png", "toptracer.png", "ladder_carpet.png", "eyes_target.png", "lies.png"].map(n => "./img/" + n);
const CORE = ["./", "./index.html", "./manifest.json", "./icon-180.png", "./icon-512.png", ...IMGS, "./fonts/barlow-condensed-latin-600-normal.woff2","./fonts/barlow-condensed-latin-700-normal.woff2","./fonts/source-sans-3-latin-400-normal.woff2","./fonts/source-sans-3-latin-400-italic.woff2","./fonts/source-sans-3-latin-600-normal.woff2","./fonts/source-sans-3-latin-700-normal.woff2","./fonts/source-sans-3-latin-800-normal.woff2","./fonts/ibm-plex-mono-latin-400-normal.woff2","./fonts/ibm-plex-mono-latin-600-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("golf-practice-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, {cache: "no-cache"}).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); } return res; })
      .catch(() => caches.match("./index.html").then(hit => hit || new Response("Offline", {status: 503}))));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })));
});
