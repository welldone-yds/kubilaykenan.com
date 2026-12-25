/* Suflör prompter'ı: akış, seçilen kelime/dk değerinden satır satır hesaplanır. Yalnız transform canlanır. */
(function () {
  "use strict";

  /* süre hesabı */
  var f = document.querySelector("[data-sure]");
  if (f) {
    var hesapla = function () {
      var k = Math.max(0, Math.min(20000, parseInt(f.k.value, 10) || 0)), h = +f.h.value, sn = Math.round(k / h * 60);
      f.ho.value = h;
      f.s.value = (sn >= 60 ? Math.floor(sn / 60) + " " + f.dataset.dk + " " : "") + (sn % 60) + " " + f.dataset.sn;
    };
    f.addEventListener("input", hesapla);
    f.addEventListener("submit", function (o) { o.preventDefault(); });
    hesapla();
  }

  var p = document.querySelector("[data-prompter]");
  if (!p) return;
  var ekran = p.querySelector(".ekran"), akis = p.querySelector(".akis"), ayna = p.querySelector("[data-ayna]");
  ayna.addEventListener("click", function () {
    var a = ayna.getAttribute("aria-pressed") !== "true";
    ayna.setAttribute("aria-pressed", a);
    p.classList.toggle("aynali", a);
  });
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (azHareket.matches) return;

  var oyn = p.querySelector("[data-oyn]"), gecen = p.querySelector("[data-gecen]"), toplam = p.querySelector("[data-toplam]"),
      geri = p.querySelector("[data-geri]"), hizYazi = p.querySelector("[data-hizyazi] b"), hizDug = p.querySelectorAll("[data-hizla]");
  var kelimeler = [].slice.call(akis.querySelectorAll(".k")), satirlar = [], N = kelimeler.length;
  var hiz = +p.dataset.hiz, w = 0 /* okunan kelime (kesirli) */, istek = true /* kullanıcı akmasını istiyor */,
      gorunur = true, kare = 0, onceki = 0, sayac = 0, aktif = -1;

  function olc() {
    satirlar = [];
    var son = null, hedef = ekran.clientHeight * parseFloat(getComputedStyle(p).getPropertyValue("--cizgi")) / 100;
    akis.style.transform = "none";
    var tepe = akis.parentNode.getBoundingClientRect().top;
    kelimeler.forEach(function (k, i) {
      var r = k.getBoundingClientRect(), y = r.top + r.height / 2 - tepe;
      if (!son || Math.abs(y - son.m) > r.height / 2) { son = { m: y, y: hedef - y, bas: i, n: 0, k: [] }; satirlar.push(son); }
      son.n++; son.k.push(k);
    });
    aktif = -1;
    ciz();
  }
  function konum() {
    var onX = 0, onY = satirlar[0].y;
    for (var i = 0; i < satirlar.length; i++) {
      var s = satirlar[i], x = s.bas + s.n / 2;
      if (w < x) return onY + (s.y - onY) * (w - onX) / (x - onX);
      onX = x; onY = s.y;
    }
    return onY;
  }
  function yaz(sn) { sn = Math.round(sn); return Math.floor(sn / 60) + ":" + ("0" + sn % 60).slice(-2); }
  function ciz() {
    if (!satirlar.length) return;
    akis.style.transform = "translate3d(0," + konum().toFixed(2) + "px,0)";
    var i = satirlar.length - 1;
    while (i > 0 && satirlar[i].bas > w) i--;
    if (i !== aktif) {
      kelimeler.forEach(function (k) { k.classList.remove("okunan"); });
      satirlar[i].k.forEach(function (k) { k.classList.add("okunan"); });
      aktif = i;
    }
    gecen.textContent = yaz(w / hiz * 60);
    toplam.textContent = yaz(N / hiz * 60);
  }
  function adim(t) {
    if (onceki) w = Math.min(N, w + Math.min(t - onceki, 100) / 60000 * hiz);
    onceki = t;
    ciz();
    if (w >= N) { istek = false; durum(); return; }
    kare = requestAnimationFrame(adim);
  }
  /* akış yalnız kullanıcı istiyor, sahne görünür ve sekme açıkken döner */
  function durum() {
    var aksin = istek && gorunur && !document.hidden && !sayac;
    cancelAnimationFrame(kare); onceki = 0;
    if (aksin) kare = requestAnimationFrame(adim);
    p.classList.toggle("caliyor", istek);
    oyn.setAttribute("aria-label", istek ? p.dataset.durdur : p.dataset.oynat);
  }
  function sayimBitir() { clearInterval(sayac); sayac = 0; geri.textContent = ""; }
  function degistir() {
    if (istek) { istek = false; sayimBitir(); }
    else { if (w >= N) w = 0; istek = true; ciz(); }
    durum();
  }
  oyn.addEventListener("click", degistir);
  ekran.addEventListener("click", function () { if (!String(window.getSelection())) degistir(); });
  [].forEach.call(hizDug, function (d) {
    d.addEventListener("click", function () {
      hiz = Math.max(60, Math.min(260, hiz + +d.dataset.hizla));
      hizYazi.textContent = hiz;
      ciz();
    });
  });
  document.addEventListener("visibilitychange", durum);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (g) { gorunur = g[g.length - 1].intersectionRatio > .25; durum(); }, { threshold: [0, .25, .5] }).observe(ekran);
  }
  var en = 0, boy = 0;
  new ResizeObserver(function () {
    if (ekran.clientWidth === en && ekran.clientHeight === boy) return;
    en = ekran.clientWidth; boy = ekran.clientHeight; olc();
  }).observe(ekran);

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    p.classList.add("hazir");
    olc();
    /* uygulamadaki gibi kısa bir geri sayım */
    var n = 3;
    geri.textContent = n;
    sayac = setInterval(function () {
      if (document.hidden) return;
      if (--n > 0) geri.textContent = n;
      else { sayimBitir(); durum(); }
    }, 800);
    durum();
  });
})();
