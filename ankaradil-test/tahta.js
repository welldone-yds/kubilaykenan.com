/* TAHTA — örnek sorunun adım adım çözümü. Bağımlılık yok.
   .iz[data-iz] öğelerini ölçer, içine svg.kalem çizer (alt = alt çizgi, daire, kes = eğik çizgi, kutu, dik = bölme çizgisi).
   data-adim: işaretin hangi adımda çizileceği. Adım makinesi 0–4; bir kez kendiliğinden oynar, sonra düğmelerle gezilir. */
(function () {
  "use strict";
  var kok = document.getElementById("tahta");
  if (!kok) return;
  document.documentElement.classList.add("js");

  var NS = "http://www.w3.org/2000/svg";
  var RENK = { mor: "var(--kalem-mor)", yesil: "var(--kalem-yesil)", kirmizi: "var(--kalem-kirmizi)" };
  var SON = 4, ARA = 2400;
  var izler = [].slice.call(kok.querySelectorAll(".iz[data-iz]"));
  var dugmeler = [].slice.call(kok.querySelectorAll("[data-git]"));
  var adim = 0, sayac = null, oynadi = false;
  var azalt = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function s(n) { return Math.round(n * 10) / 10; }

  /* el titremesi: rastgele değil, sıraya bağlı küçük sapma (yeniden çizimde aynı kalır) */
  function sap(i, k) { return Math.sin((i + 1) * 12.9898 + k * 78.233) * 1.3; }

  function yol(tip, w, by, fs, i) {
    var x0, x1, y, y0, y1;
    if (tip === "alt") {
      y = by + Math.max(3, fs * 0.15);
      return "M-1," + s(y + sap(i, 1) * 0.5) + " C" + s(w * 0.3) + "," + s(y - 1.6) + " " + s(w * 0.64) + "," + s(y + 1.8) + " " + s(w + 1.5) + "," + s(y - 0.4);
    }
    if (tip === "kes") {
      y0 = by - fs * 0.06; y1 = by - fs * 0.6;
      return "M-2.5," + s(y0) + " Q" + s(w * 0.5) + "," + s((y0 + y1) / 2 - 1.6 + sap(i, 2)) + " " + s(w + 2.5) + "," + s(y1);
    }
    if (tip === "daire") {
      var cx = w / 2, cy = by - fs * 0.3, rx = w / 2 + fs * 0.24, ry = fs * 0.66;
      return "M" + s(cx - rx) + "," + s(cy + 1) +
        " C" + s(cx - rx) + "," + s(cy - ry * 1.1) + " " + s(cx - rx * 0.45) + "," + s(cy - ry - 1) + " " + s(cx + 1) + "," + s(cy - ry) +
        " C" + s(cx + rx * 0.6) + "," + s(cy - ry + 1) + " " + s(cx + rx + 1) + "," + s(cy - ry * 0.5) + " " + s(cx + rx) + "," + s(cy + 0.5) +
        " C" + s(cx + rx - 1) + "," + s(cy + ry * 0.62) + " " + s(cx + rx * 0.5) + "," + s(cy + ry + 1) + " " + s(cx - 1) + "," + s(cy + ry) +
        " C" + s(cx - rx * 0.62) + "," + s(cy + ry - 1) + " " + s(cx - rx - 2) + "," + s(cy + ry * 0.4) + " " + s(cx - rx + 2.5) + "," + s(cy - ry * 0.42);
    }
    if (tip === "kutu") {
      x0 = -fs * 0.5; x1 = w + fs * 0.5; y0 = by - fs * 1.04; y1 = by + fs * 0.44;
      return "M" + s(x0 + 1) + "," + s(y0 + 1.5) + " L" + s(x1 - 0.5) + "," + s(y0) + " L" + s(x1) + "," + s(y1 - 1) +
        " L" + s(x0 - 0.5) + "," + s(y1) + " L" + s(x0 + 0.8) + "," + s(y0 - 2);
    }
    /* dik: bölme çizgisi; kutu kendi yüksekliğinde (1,05em), biraz taşar */
    return "M1," + s(-fs * 0.06) + " L" + s(1.4 + sap(i, 3) * 0.4) + "," + s(fs * 1.12);
  }

  function ciz() {
    izler.forEach(function (iz, i) {
      var eski = iz.querySelector("svg.kalem");
      if (eski) eski.parentNode.removeChild(eski);
      var tip = iz.getAttribute("data-iz");
      var fs = parseFloat(getComputedStyle(iz).fontSize) || 16;
      var r = iz.getBoundingClientRect(), w = r.width, h = r.height, by = h * 0.8;
      if (tip !== "dik") {                                   /* taban çizgisini sıfır boyutlu bir sondayla ölç */
        var sonda = document.createElement("span");
        sonda.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
        iz.appendChild(sonda);
        by = sonda.getBoundingClientRect().top - iz.getBoundingClientRect().top;
        iz.removeChild(sonda);
      }
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "kalem");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      svg.style.width = Math.max(2, Math.ceil(w)) + "px";
      svg.style.height = Math.max(2, Math.ceil(h)) + "px";
      var renk = RENK[iz.getAttribute("data-renk")];
      if (renk) svg.style.setProperty("--k", renk);
      var p = document.createElementNS(NS, "path");
      p.setAttribute("class", "ciz");
      p.setAttribute("d", yol(tip, w, by, fs, i));
      svg.appendChild(p);
      iz.appendChild(svg);
      var boy = 400;
      try { boy = Math.ceil(p.getTotalLength()) + 2; } catch (e) {}
      p.style.setProperty("--boy", boy);
    });
  }

  function git(n, anlik) {
    adim = Math.max(0, Math.min(SON, n));
    kok.setAttribute("data-adim", adim);
    var sira = 0;
    izler.forEach(function (iz) {
      var a = +iz.getAttribute("data-adim"), acik = a <= adim;
      var p = iz.querySelector("svg.kalem path");
      if (p) p.style.transitionDelay = (acik && a === adim && !anlik ? (sira++) * 280 : 0) + "ms";
      iz.classList.toggle("cizildi", acik);
    });
    [].forEach.call(kok.querySelectorAll("[data-gider]"), function (li) { li.classList.toggle("gitti", +li.getAttribute("data-gider") <= adim); });
    [].forEach.call(kok.querySelectorAll("[data-kalan]"), function (li) { li.classList.toggle("kalan", +li.getAttribute("data-kalan") <= adim); });
    [].forEach.call(kok.querySelectorAll(".tahta-notlar li"), function (li) { li.classList.toggle("acik", +li.getAttribute("data-adim") <= adim); });
    [].forEach.call(kok.querySelectorAll(".tahta-gerekce p"), function (p) { p.classList.toggle("acik", +p.getAttribute("data-adim") === adim); });
    dugmeler.forEach(function (d) {
      var g = +d.getAttribute("data-git");
      if (g === 0) return;
      d.classList.toggle("gecti", g < adim);
      if (g === adim) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
    });
  }

  function dur() { if (sayac) { clearTimeout(sayac); sayac = null; } }
  function oynat() {
    dur();
    git(0, true);
    (function sonraki() {
      sayac = setTimeout(function () {
        git(adim + 1);
        if (adim < SON) sonraki(); else sayac = null;
      }, adim === 0 ? 700 : ARA);
    })();
  }

  dugmeler.forEach(function (d) {
    d.addEventListener("click", function () {
      var g = +d.getAttribute("data-git");
      if (g === 0) { if (azalt) { dur(); git(0, true); } else oynat(); }
      else { dur(); git(g); }
    });
  });

  /* yeniden boyutlanınca işaretleri hareketsiz yeniden çiz */
  var bekle = null, sonGen = 0;
  function yenile() {
    var g = kok.clientWidth;
    if (g === sonGen) return;
    sonGen = g;
    kok.classList.add("anlik");
    ciz();
    git(adim, true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { kok.classList.remove("anlik"); }); });
  }
  function basla() {
    yenile();
    if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(bekle); bekle = setTimeout(yenile, 120); }).observe(kok);
    else window.addEventListener("resize", function () { clearTimeout(bekle); bekle = setTimeout(yenile, 120); });
    if (azalt || !window.IntersectionObserver) { git(SON, true); return; }
    new IntersectionObserver(function (kayit, goz) {
      if (kayit[0].isIntersecting && !oynadi) { oynadi = true; goz.disconnect(); oynat(); }
    }, { threshold: 0.45 }).observe(kok);
  }
  var hazir = false;
  function birKez() { if (!hazir) { hazir = true; basla(); } }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(birKez); setTimeout(birKez, 1800); }
  else window.addEventListener("load", birKez);

  /* dışarıdan denetim/sınama için */
  window.adaTahta = { git: function (n) { dur(); git(n, true); }, oynat: oynat, yenile: function () { sonGen = 0; yenile(); } };
})();
