// Gazetejim servis çalışanı (03.12.2026): ana ekrana kurulabilir, çevrimdışı son veriyi gösterir.
// Kapsam yalnız /gazetejim-test/ (sitenin kök sw.js'inden önce gelir; veri.json?v=… kopyaları birikmez).
const KAP = "gj-v18";
const KABUK = ["./", "stil.css?v=18", "kumele.js?v=18", "uygulama.js?v=18", "simge.svg", "manifest.webmanifest", "Newsreader-latin.woff2", "Newsreader-latin-ext.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(KAP).then(c => c.addAll(KABUK)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith("gj-") && k !== KAP).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;           // haber görselleri, döviz/hava API: dokunma
  if (u.pathname.endsWith("/veri.json")) {                                   // önce ağ; yoksa son veri (tek kopya, sorgusuz anahtar)
    const anahtar = new Request(u.origin + u.pathname);
    e.respondWith(fetch(r).then(y => { if (y.ok) { const k = y.clone(); caches.open(KAP).then(c => c.put(anahtar, k)); } return y; })
      .catch(() => caches.match(anahtar).then(y => y ? y.blob().then(b => new Response(b, { headers: { "content-type": "application/json", "x-gj-onbellek": "1" } })) : Response.error())));
    return;
  }
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(y => { const k = y.clone(); caches.open(KAP).then(c => c.put("./", k)); return y; }).catch(() => caches.match("./")));
    return;
  }
  // kabuk, logolar, fontlar: önbellekten hemen, arkada tazele
  e.respondWith(caches.match(r).then(eski => {
    const taze = fetch(r).then(y => { if (y.ok) { const k = y.clone(); caches.open(KAP).then(c => c.put(r, k)); } return y; }).catch(() => eski);
    return eski || taze;
  }));
});
