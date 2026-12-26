/* Suflör "Vizör": prompter akışı seçilen kelime/dk değerinden satır satır hesaplanır (yalnız transform canlanır); ayna düğmesi; süre hesabı. */
(function () {
  "use strict";

  /* süre hesabı */
  var f = document.querySelector("[data-sure]");
  if (f) {
    var parca = function (sayi, birim) { return "<span><b>" + sayi + "</b> <small>" + birim + "</small></span>"; };
    var hesapla = function () {
      var k = Math.max(0, Math.min(20000, parseInt(f.k.value, 10) || 0)), h = +f.h.value, sn = Math.round(k / h * 60);
      f.ho.value = h;
      f.s.innerHTML = (sn >= 60 ? parca(Math.floor(sn / 60), f.dataset.dk) + " " : "") + parca(sn % 60, f.dataset.sn);
      f.h.style.setProperty("--dolu", (h - f.h.min) / (f.h.max - f.h.min) * 100 + "%");
    };
    f.addEventListener("input", hesapla);
    f.addEventListener("submit", function (o) { o.preventDefault(); });
    hesapla();
  }

  /* ayna modu */
  var ayna = document.querySelector("[data-ayna]"), aynaMetin = document.querySelector("[data-ayna-metin]");
  if (ayna) ayna.addEventListener("click", function () {
    var a = ayna.getAttribute("aria-pressed") !== "true";
    ayna.setAttribute("aria-pressed", a);
    aynaMetin.classList.toggle("sf-ters", a);
  });

  /* prompter */
  var p = document.querySelector("[data-prompter]");
  if (!p || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var bul = function (s) { return p.querySelector(s); };
  var serit = bul("[data-serit]"), akis = bul("[data-akis]"), oyn = bul("[data-oyn]"), gecen = bul("[data-gecen]"),
      geri = bul("[data-geri]"), hizYazi = bul("[data-hizyazi] b"), ibre = bul("[data-ibre]");
  var kelimeler = [].slice.call(akis.querySelectorAll(".sf-k")), satirlar = [], N = kelimeler.length;
  var enAz = +p.dataset.enaz, enCok = +p.dataset.encok, hiz = +p.dataset.hiz;
  var w = 0 /* okunan kelime (kesirli) */, sure = 0 /* akan süre, sn: hız değişse de geri atlamaz */, istek = true, gorunur = true,
      kare = 0, onceki = 0, sayac = 0, aktif = -1;

  function olc() {
    satirlar = [];
    var son = null, hedef = serit.clientHeight * .5;
    kelimeler.forEach(function (k, i) {
      var y = k.offsetTop + k.offsetHeight / 2;
      if (!son || Math.abs(y - son.m) > k.offsetHeight / 2) { son = { m: y, y: hedef - y, bas: i, n: 0, k: [] }; satirlar.push(son); }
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
  function iki(n) { return ("0" + n).slice(-2); }
  function ciz() {
    if (!satirlar.length) return;
    akis.style.transform = "translate3d(0," + konum().toFixed(2) + "px,0)";
    var i = satirlar.length - 1;
    while (i > 0 && satirlar[i].bas > w) i--;
    if (i !== aktif) {
      kelimeler.forEach(function (k) { k.classList.remove("sf-okunan"); });
      satirlar[i].k.forEach(function (k) { k.classList.add("sf-okunan"); });
      aktif = i;
    }
    var sn = Math.floor(sure), yazi = iki(Math.floor(sn / 60)) + ":" + iki(sn % 60);
    if (gecen.textContent !== yazi) gecen.textContent = yazi;
  }
  function adim(t) {
    if (onceki) { var d = Math.min(t - onceki, 100) / 1000; sure += d; w = Math.min(N, w + d / 60 * hiz); }
    onceki = t;
    ciz();
    if (w >= N) { istek = false; durum(); return; }
    kare = requestAnimationFrame(adim);
  }
  /* akış yalnız kullanıcı istiyor, şerit görünür ve sekme açıkken döner */
  function durum() {
    cancelAnimationFrame(kare); onceki = 0;
    if (istek && gorunur && !document.hidden && !sayac) kare = requestAnimationFrame(adim);
    p.classList.toggle("sf-caliyor", istek);
    oyn.setAttribute("aria-label", istek ? p.dataset.durdur : p.dataset.oynat);
  }
  function sayimBitir() { clearInterval(sayac); sayac = 0; geri.textContent = ""; }
  function degistir() {
    if (istek) { istek = false; sayimBitir(); }
    else { if (w >= N) { w = 0; sure = 0; } istek = true; ciz(); }
    durum();
  }
  oyn.addEventListener("click", degistir);
  serit.addEventListener("click", degistir);
  [].forEach.call(p.querySelectorAll("[data-hizla]"), function (d) {
    d.addEventListener("click", function () {
      hiz = Math.max(enAz, Math.min(enCok, hiz + +d.dataset.hizla));
      hizYazi.textContent = hiz;
      ibre.style.left = (hiz - enAz) / (enCok - enAz) * 100 + "%";
    });
  });
  document.addEventListener("visibilitychange", durum);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (g) { gorunur = g[g.length - 1].isIntersecting; durum(); }, { threshold: .25 }).observe(serit);
  }

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    p.classList.add("sf-hazir");
    olc();
    new ResizeObserver(olc).observe(serit);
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
