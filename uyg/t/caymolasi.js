/* Çay Molası: tepsideki canlı bardak. "Başlat" bir odağı birkaç saniyede akıtır: çay yükselir ve koyulaşır, sayaç iner,
   bitince buhar tüter ve tabağa bir kesme şeker düşer. Dinlenirken, betik yoksa ya da hareket azsa bardak dolu ve koyu demli durur. */
(function () {
  var t = document.querySelector(".cm-tepsi");
  if (!t || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var bul = function (s) { return t.querySelector(s); };
  var cay = bul(".cm-cay"), yuzey = bul(".cm-yuzey"), sure = bul(".cm-sure"), evre = bul(".cm-evre");
  var basla = bul(".cm-basla"), sifirla = bul(".cm-sifirla"), kupler = t.querySelectorAll(".cm-kup");
  var v = t.dataset, dk = +v.dk, toplam = +v.sn * 1000;
  var gecen = 0, son = 0, akiyor = false, seker = 0;
  var ACIK = [240, 158, 48], KOYU = [158, 28, 16];

  function ciz() {
    var p = Math.min(1, gecen / toplam);
    var dem = gecen === 0 && !akiyor ? 1 : p;   /* dinlenirken bardak dolu ve koyu */
    var y = 592 - 396 * (0.4 + 0.56 * dem);
    cay.setAttribute("y", y);
    yuzey.setAttribute("y", y);
    cay.setAttribute("fill", "rgb(" + ACIK.map(function (a, i) { return Math.round(a + (KOYU[i] - a) * dem); }).join(",") + ")");
    var sn = Math.ceil(dk * 60 * (1 - p));
    sure.textContent = ("0" + Math.floor(sn / 60)).slice(-2) + ":" + ("0" + (sn % 60)).slice(-2);
  }
  function yaz() {
    var bitti = gecen >= toplam;
    basla.textContent = akiyor ? v.duraklat : gecen > 0 && !bitti ? v.devam : v.baslat;
    var ad = bitti ? v.mola : v.odak;
    if (evre.textContent !== ad) evre.textContent = ad;
    t.classList.toggle("cm-bitti", bitti);
    kupler.forEach(function (k, i) { k.classList.toggle("cm-var", i < seker); });
  }
  function adim(an) {
    if (!akiyor) return;
    gecen += Math.min(100, an - son);
    son = an;
    if (gecen >= toplam) { gecen = toplam; akiyor = false; seker++; }
    ciz();
    if (akiyor) requestAnimationFrame(adim); else yaz();
  }
  basla.addEventListener("click", function () {
    if (gecen >= toplam) { gecen = 0; if (seker >= kupler.length) seker = 0; }
    akiyor = !akiyor;
    yaz();
    if (akiyor) { son = performance.now(); requestAnimationFrame(adim); }
  });
  sifirla.addEventListener("click", function () { akiyor = false; gecen = 0; seker = 0; ciz(); yaz(); });
  t.querySelectorAll("[hidden]").forEach(function (x) { x.hidden = false; });
  ciz();
  yaz();
})();
