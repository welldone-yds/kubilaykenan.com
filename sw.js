// kubilaykenan.com servis çalışanı (21.10.2026): siteyi telefona "uygulama gibi" kurulabilir ve çevrimdışı kullanılabilir yapar.
// Üretici sürümü ve ön bellek listesini aşağıya yazar; sürüm, ön belleğe alınan dosyaların içerik özetidir (içerik değişince yenilenir).
// Sayfalar: önce ağ, olmazsa önbellek (güncel içerik önce). Veri/stil/görsel: önbellekten hemen, arkada tazele.
const SURUM = "ada5cb84ee";
const KAP = "kk-" + SURUM;
const ON_BELLEK = ["/cevrimdisi/", "/css/059ec82960.css", "/fontlar/Inter-latin.woff2", "/fontlar/Inter-tr.woff2", "/fontlar/Jost-latin.woff2", "/fontlar/Jost-tr.woff2", "/favicon.svg", "/simge-192.png", "/manifest.webmanifest"];   // her ziyaretçi: çevrimdışı sayfası, stiller, fontlar
const TAM_BELLEK = ["/", "/en/", "/sozluk/", "/sozluk/calis/", "/haftanin-10-kelimesi/", "/deneme/", "/plan/", "/calisma-plani/", "/deneme/veri.json", "/duello/", "/seviye-testi/", "/puan-hesaplama/", "/defter/", "/sayac/", "/fontlar/CormorantGaramond-Bold.woff2", "/fontlar/DancingScript-Bold.woff2", "/sozluk/ara.json", "/sozluk/veri.json?v=387e28cd", "/duello/veri.json?v=2c237a45", "/duello/celdirici.json?v=d614ff72", "/seviye-testi/veri.json?v=7a29056d", "/simge.png", "/apple-touch-180.png", "/css/04d519f9bc.css", "/css/08c8c688da.css", "/css/0bdce6cacc.css", "/css/205091f010.css", "/css/26e4a18a37.css", "/css/363bdf5a52.css", "/css/3751cb1831.css", "/css/38f1e7c01a.css", "/css/5490c00d5b.css", "/css/5842f3ea3c.css", "/css/826c058fe6.css", "/css/90a76406b4.css", "/css/9dae4fa063.css", "/css/b3a3d9af93.css", "/css/c4d2ca0ce7.css", "/css/d33648ff5e.css", "/css/ddf9dd175d.css", "/css/ec6eff076a.css", "/pdf/"]; // yalnız ana ekrana kurulmuş sitede (sayfa "tam" mesajı gönderir; 01.12.2026)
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
