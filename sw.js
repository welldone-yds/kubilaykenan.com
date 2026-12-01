// kubilaykenan.com servis çalışanı (21.10.2026): siteyi telefona "uygulama gibi" kurulabilir ve çevrimdışı kullanılabilir yapar.
// Üretici sürümü ve ön bellek listesini aşağıya yazar; sürüm, ön belleğe alınan dosyaların içerik özetidir (içerik değişince yenilenir).
// Sayfalar: önce ağ, olmazsa önbellek (güncel içerik önce). Veri/stil/görsel: önbellekten hemen, arkada tazele.
const SURUM = "419f553a6f";
const KAP = "kk-" + SURUM;
const ON_BELLEK = ["/", "/en/", "/sozluk/", "/sozluk/calis/", "/haftanin-10-kelimesi/", "/deneme/", "/plan/", "/calisma-plani/", "/deneme/veri.json", "/duello/", "/seviye-testi/", "/puan-hesaplama/", "/cevrimdisi/", "/defter/", "/sayac/", "/ada-tokenler.css?v=5bfc76b9", "/ada-bilesenler.css?v=5bfc76b9", "/site.css?v=e25bef70", "/fontlar/fontlar.css?v=6d4771df", "/fontlar/Inter-latin.woff2", "/fontlar/Inter-tr.woff2", "/fontlar/Jost-latin.woff2", "/fontlar/Jost-tr.woff2", "/fontlar/CormorantGaramond-Bold.woff2", "/fontlar/DancingScript-Bold.woff2", "/sozluk/veri.json?v=45db7baa", "/duello/veri.json?v=2c237a45", "/duello/celdirici.json?v=41c93dcc", "/seviye-testi/veri.json?v=4841a6b1", "/simge.png", "/favicon.svg", "/simge-192.png", "/apple-touch-180.png", "/manifest.webmanifest", "/pdf/"];
const CEVRIMDISI = "/cevrimdisi/";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(KAP).then(c => c.addAll(ON_BELLEK)).then(() => self.skipWaiting()));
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
