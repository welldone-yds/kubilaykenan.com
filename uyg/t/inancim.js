// İnancım "Gün yayı". Yalnız cihaz saati kullanılır: konum istenmez, sunucuya hiçbir şey gitmez.
(function () {
  var sakin = window.matchMedia("(prefers-reduced-motion: reduce)");

  // 1) güneş (gece ay) yayın üstünde; giriş zemini o evrenin rengini alır
  var giris = document.querySelector(".ik-giris"), gunes = document.querySelector(".ik-gunes"), okuma = document.querySelector(".ik-okuma");
  function vakit() {
    var d = new Date(), s = d.getHours() + d.getMinutes() / 60;
    var evre = s >= 5 && s < 8 ? "safak" : s >= 8 && s < 17 ? "gunduz" : s >= 17 && s < 20 ? "batim" : "gece";
    var t = evre === "gece" ? ((s - 20 + 24) % 24) / 9 : (s - 5) / 15;   // yay üzerindeki yer, 0 doğu ufku, 1 batı ufku
    var a = Math.PI * (.04 + .92 * Math.min(1, Math.max(0, t)));
    giris.setAttribute("data-evre", evre);
    gunes.style.left = (50 - 50 * Math.cos(a)).toFixed(2) + "%";
    gunes.style.top = (100 - 100 * Math.sin(a)).toFixed(2) + "%";
    if (okuma) {   // "Kutsal metinler" duvarındaki pencere ışığı: güneş doğudayken sola, batıdayken sağa düşer
      okuma.setAttribute("data-evre", evre);
      okuma.style.setProperty("--yer", (-Math.cos(a)).toFixed(3));
    }
  }
  if (giris && gunes) { vakit(); setInterval(vakit, 60000); }

  // 2) sayaç: karta dokundukça sayı artar, boncuk halkası dolar
  var kart = document.querySelector(".ik-sayac");
  if (kart) {
    var say = kart.querySelector(".ik-say"), cikti = kart.querySelector("output");
    var boncuk = kart.querySelectorAll("circle"), n = 0;
    var ciz = function () {
      var dolu = n ? (n - 1) % boncuk.length + 1 : 0;
      cikti.textContent = n;
      for (var i = 0; i < boncuk.length; i++) boncuk[i].classList.toggle("dolu", i < dolu);
    };
    say.addEventListener("click", function () {
      n++; ciz();
      if (navigator.vibrate) navigator.vibrate(12);
    });
    kart.querySelector(".ik-sifirla").addEventListener("click", function () { n = 0; ciz(); });
    kart.hidden = false;
  }

  // 3) ekran şeridi düğmeleri
  var galeri = document.querySelector(".ik-galeri"), oklar = document.querySelector(".ik-oklar");
  if (galeri && oklar) {
    oklar.hidden = false;
    [].forEach.call(oklar.querySelectorAll("[data-kay]"), function (d) {
      d.addEventListener("click", function () {
        var f = galeri.querySelector("figure");
        galeri.scrollBy({ left: Number(d.getAttribute("data-kay")) * (f.offsetWidth + 28) * (innerWidth < 700 ? 1 : 2), behavior: sakin.matches ? "auto" : "smooth" });
      });
    });
  }
})();
