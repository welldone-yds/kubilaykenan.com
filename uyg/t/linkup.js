/* LINK UP: iplik kaydırdıkça çizilir (yalnız masaüstü, hareket azaltılmamışsa). Betiksiz sayfada iplik baştan çizilidir. */
(function () {
  var genis = window.matchMedia("(min-width: 900px)");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var parca = [].slice.call(document.querySelectorAll("[data-iplik]"));
  var enAlt = 0, bekliyor = false;

  function ciz() {
    bekliyor = false;
    if (!genis.matches) {
      parca.forEach(function (p) { p.style.clipPath = ""; });
      return;
    }
    /* ipliğin ucu ekranın %82'sinde; bir kez çizilen geri sarılmaz */
    enAlt = Math.max(enAlt, window.scrollY + window.innerHeight * 0.82);
    var sonda = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    parca.forEach(function (p) {
      var k = p.getBoundingClientRect();
      var kalan = k.top + window.scrollY + k.height - enAlt;
      p.style.clipPath = sonda || kalan <= 0 ? "" : "inset(-6px -12px " + Math.min(kalan, k.height + 6) + "px -12px)";
    });
  }
  function iste() {
    if (!bekliyor) { bekliyor = true; requestAnimationFrame(ciz); }
  }
  addEventListener("scroll", iste, { passive: true });
  addEventListener("resize", iste);
  ciz();
})();
