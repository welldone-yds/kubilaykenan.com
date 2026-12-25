// İnancım "Gökyüzü": güneş kaydırmayla ufuk yayında doğudan batıya gider; gece bölümünde batar, yerini yıldızlara bırakır.
// Gökyüzünün kendisi düz CSS geçişidir; burada yalnız güneşin yeri (transform) ve şeridin vakti değişir.
(function () {
  var serit = document.querySelector(".gk-serit");
  if (!serit) return;
  var yay = serit.querySelector(".gk-yay"), gunes = serit.querySelector(".gk-gunes");
  var vakitler = [].slice.call(document.querySelectorAll("main .gk-vakit"));
  var gece = document.querySelector("main .gk-gece");
  var alt = document.querySelector(".gk-alt");
  var sakin = window.matchMedia("(prefers-reduced-motion: reduce)");
  var bekliyor = false, simdiki = "";

  function ciz() {
    bekliyor = false;
    var h = serit.offsetHeight, y = window.scrollY;
    // şeridin hemen altındaki bölüm, günün vakti
    var vakit = "safak";
    vakitler.forEach(function (v) { if (v.getBoundingClientRect().top <= h + 40) vakit = v.getAttribute("data-vakit"); });
    if (alt && alt.getBoundingClientRect().top <= h + 40) vakit = "gece";
    if (vakit !== simdiki) { simdiki = vakit; serit.setAttribute("data-vakit", vakit); }
    if (sakin.matches) { gunes.style.transform = ""; serit.classList.remove("gk-gider"); return; }
    serit.classList.add("gk-gider");
    var batis = gece.getBoundingClientRect().top + y - window.innerHeight * .4;
    var p = Math.min(1, Math.max(0, y / Math.max(1, batis)));
    var t = .06 + p * .9;
    // yay: iki kübik Bézier (SVG yolu ile aynı noktalar)
    var u = t < .5 ? t * 2 : (t - .5) * 2, k = 1 - u, x, yy;
    if (t < .5) {
      x = 3 * k * u * u * 224 + u * u * u * 500;
      yy = k * k * k * 100 + 3 * k * k * u * 45;
    } else {
      x = k * k * k * 500 + 3 * k * k * u * 776 + 3 * k * u * u * 1000 + u * u * u * 1000;
      yy = 3 * k * u * u * 45 + u * u * u * 100;
    }
    gunes.style.transform = "translate3d(" + (x / 1000 * yay.offsetWidth).toFixed(1) + "px," + (yy / 100 * yay.offsetHeight).toFixed(1) + "px,0)";
  }
  function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(ciz); } }
  addEventListener("scroll", iste, { passive: true });
  addEventListener("resize", iste);
  if (sakin.addEventListener) sakin.addEventListener("change", iste);
  ciz();

  // ekran şeridi düğmeleri
  var galeri = document.querySelector(".gk-galeri");
  [].forEach.call(document.querySelectorAll("[data-kay]"), function (d) {
    d.addEventListener("click", function () {
      var f = galeri.querySelector("figure");
      galeri.scrollBy({ left: Number(d.getAttribute("data-kay")) * (f.offsetWidth + 28) * 2, behavior: sakin.matches ? "auto" : "smooth" });
    });
  });
})();
