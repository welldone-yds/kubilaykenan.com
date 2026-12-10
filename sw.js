// kubilaykenan.com servis çalışanı (21.10.2026): siteyi telefona "uygulama gibi" kurulabilir ve çevrimdışı kullanılabilir yapar.
// Üretici sürümü ve ön bellek listesini aşağıya yazar; sürüm, ön belleğe alınan dosyaların içerik özetidir (içerik değişince yenilenir).
// Sayfalar: önce ağ, olmazsa önbellek (güncel içerik önce). Veri/stil/görsel: önbellekten hemen, arkada tazele.
const SURUM = "af6515f64a";
const KAP = "kk-" + SURUM;
const ON_BELLEK = ["/cevrimdisi/", "/css/4b593907df.css", "/fontlar/Inter-latin.woff2", "/fontlar/Inter-tr.woff2", "/fontlar/Jost-latin.woff2", "/fontlar/Jost-tr.woff2", "/favicon.svg", "/simge-192.png", "/manifest.webmanifest"];   // her ziyaretçi: çevrimdışı sayfası, stiller, fontlar
const TAM_BELLEK = ["/", "/en/", "/sozluk/", "/sozluk/calis/", "/haftanin-10-kelimesi/", "/deneme/", "/plan/", "/calisma-plani/", "/deneme/veri.json", "/duello/", "/seviye-testi/", "/puan-hesaplama/", "/defter/", "/sayac/", "/fontlar/CormorantGaramond-Bold.woff2", "/fontlar/DancingScript-Bold.woff2", "/sozluk/ara.json", "/sozluk/veri.json?v=45db7baa", "/duello/veri.json?v=2c237a45", "/duello/celdirici.json?v=41c93dcc", "/seviye-testi/veri.json?v=4841a6b1", "/simge.png", "/apple-touch-180.png", "/css/1e52052e83.css", "/css/56d4ffd4a1.css", "/css/72d301c7e9.css", "/css/79e7b87822.css", "/css/7c6e574b18.css", "/css/89a413226a.css", "/css/9ba51f18bb.css", "/css/a72befba05.css", "/css/a952035845.css", "/css/bee4035f12.css", "/css/cae37cc480.css", "/css/d6a98a97fd.css", "/css/da03f05fcd.css", "/css/df6a2b3514.css", "/css/e4b5146b87.css", "/css/f86aa88705.css", "/pdf/"]; // yalnız ana ekrana kurulmuş sitede (sayfa "tam" mesajı gönderir; 01.12.2026)
const CEVRIMDISI = "/cevrimdisi/";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(KAP).then(c => c.addAll(ON_BELLEK)).then(() => self.skipWaiting()));
});

self.addEventListener("message", e => {
  if (e.data !== "tam") return;
  // yalnız eksikleri indir: sürüm değişmedikçe her açılışta yeniden inmez
  e.waitUntil(caches.open(KAP).then(c => Promise.all(TAM_BELLEK.map(u => c.match(u).then(v => v || c.add(u).catch(() => {}))))));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("kk-") && k !== KAP).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;          // YouTube kapakları, ölçüm, Apple rozeti: dokunma
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(y => { const k = y.clone(); caches.open(KAP).then(c => c.put(r, k)); return y; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(y => y || caches.match(CEVRIMDISI))));
    return;
  }
  // Soru işaretsiz istek (ör. ara.js'in /sozluk/veri.json'u) ön bellekteki ?v='li kayıtla eşleşir: aynı veri iki kez inmez (29.11.2026)
  e.respondWith(caches.match(r, { ignoreSearch: !u.search }).then(eski => {
    const taze = fetch(r).then(y => { if (y.ok) { const k = y.clone(); caches.open(KAP).then(c => c.put(r, k)); } return y; }).catch(() => eski);
    return eski || taze;
  }));
});
