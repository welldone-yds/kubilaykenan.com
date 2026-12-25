/* Çay Molası: kaydırma konumu = bir odağın ilerleyişi. Bardak demlenir, süre 25:00'dan 00:00'a iner,
   sonda buhar tüter ve şekerler dizilir. Betik yoksa ya da hareket azsa bardak dolu ve demli kalır. */
(function () {
  var kok = document.documentElement;
  var ocak = document.querySelector(".ocak"), zaman = document.querySelector(".zaman");
  if (!ocak || !zaman || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var govde = document.body, tezgah = ocak.querySelector(".tezgah"), gosterge = document.querySelector(".gosterge");
  var demli = document.querySelector(".demli");
  var caylar = document.querySelectorAll(".tezgah .cay, .gosterge .cay"), yuzeyler = document.querySelectorAll(".tezgah .yuzey, .gosterge .yuzey");
  var dk = +zaman.dataset.dk || 25, etiket = zaman.querySelector("span"), sayi = zaman.querySelector("b");
  var kucukSayi = gosterge.querySelector("b"), bekliyor = false;
  kok.classList.add("akar");

  function karistir(a, b, t) {
    return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(",") + ")";
  }
  function ciz() {
    bekliyor = false;
    /* 0: sayfanın başı; 1: bardak sütununun sonu ekranın altına geldiğinde */
    var yol = Math.max(1, ocak.getBoundingClientRect().bottom + scrollY - innerHeight);
    var p = Math.min(1, Math.max(0, scrollY / yol));
    var bitti = p > 0.985;
    /* seviye: iç taban 592, dolu çizgi 206 */
    var y = 520 - (520 - 206) * p;
    var d = Math.pow(p, 0.8);
    var renk = karistir([240, 166, 52], [154, 29, 16], d);
    var ust = karistir([250, 200, 98], [194, 69, 42], d);
    caylar.forEach(function (c) { c.setAttribute("y", y); c.setAttribute("fill", renk); });
    yuzeyler.forEach(function (c) { c.setAttribute("y", y); c.setAttribute("fill", ust); });
    var sn = Math.round(dk * 60 * (1 - p));
    if (bitti) sn = 0;
    var yazi = ("0" + Math.floor(sn / 60)).slice(-2) + ":" + ("0" + (sn % 60)).slice(-2);
    sayi.textContent = kucukSayi.textContent = yazi;
    etiket.textContent = bitti ? zaman.dataset.mola : zaman.dataset.odak;
    govde.classList.toggle("demlendi", bitti);
    /* küçük gösterge: yalnız büyük bardak ekran dışındayken (telefon) */
    gosterge.classList.toggle("acik", tezgah.getBoundingClientRect().bottom < 120 && demli.getBoundingClientRect().top > innerHeight);
  }
  function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(ciz); } }
  addEventListener("scroll", iste, { passive: true });
  addEventListener("resize", iste);
  ciz();
})();
