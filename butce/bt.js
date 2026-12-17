/* Bütçe Defteri sayfası (16.11.2026): kaydırınca beliren bölümler, akan tutarlar, telefon ekran gösterisi, yazma örneği.
   Yalnız transform/opacity; ekran dışındaki her şey durur (IntersectionObserver), sekme arka plandayken gösteri durur.
   prefers-reduced-motion: hareket yok, son durum hemen görünür, sekmeler elle çalışır. Dış kitaplık yok. */
(function () {
  "use strict";
  var az = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var IO = "IntersectionObserver" in window;
  var tl = new Intl.NumberFormat("tr-TR");

  /* 1) Gerçek ekran görüntüleri (body data-ekran="gercek" olunca; bkz. index.html başı) */
  if (document.body.dataset.ekran === "gercek") {
    document.querySelectorAll("[data-ekran-dosya]").forEach(function (el) {
      var img = new Image();
      img.src = "/butce/ekran/" + el.dataset.ekranDosya + "?v=2";
      img.alt = el.dataset.alt || "";
      img.loading = el.classList.contains("ekr") ? "eager" : "lazy";
      img.decoding = "async";
      el.textContent = "";
      el.appendChild(img);
      el.classList.add("gercek");
    });
  }

  /* 2) Akan tutarlar: "₺9.120", "%62". Metin baştan son değerdir (betiksiz ve arama motoru için). */
  function say(el) {
    var son = +el.dataset.say, on = el.dataset.on || "";
    if (az || !son) { el.textContent = on + tl.format(son); return; }
    var bas = performance.now(), sure = 1100;
    (function adim(t) {
      var p = Math.min(1, (t - bas) / sure), e = 1 - Math.pow(1 - p, 3);
      el.textContent = on + tl.format(Math.round(son * e));
      if (p < 1) requestAnimationFrame(adim);
    })(bas);
  }

  /* 3) Kaydırınca beliren bölümler (bir kez); içlerindeki halka/çubuk CSS geçişiyle çizilir */
  var belirler = document.querySelectorAll(".belir");
  function goster(el) {
    el.classList.add("gorundu");
    el.querySelectorAll("[data-say]").forEach(function (s) { if (!s.closest(".ekr")) say(s); });
  }
  if (!IO || az) {
    belirler.forEach(goster);
  } else {
    var gozcu = new IntersectionObserver(function (girdiler) {
      girdiler.forEach(function (g) {
        if (g.isIntersecting) { goster(g.target); gozcu.unobserve(g.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    belirler.forEach(function (el) { gozcu.observe(el); });
  }

  /* 4) Telefon: dört sekme arasında kendiliğinden geçiş (görünürken), sekmeye dokununca elle */
  var tel = document.querySelector(".tel");
  if (tel) {
    var ekranlar = tel.querySelectorAll(".ekr");
    var dugmeler = tel.querySelectorAll(".sekmeler button");
    var imlec = tel.querySelector(".imlec");
    var yuzer = document.querySelectorAll(".yuzer");
    var sira = 0, zaman = null, gorunur = false, ARA = 3800;

    var sec = function (i, odak) {
      var once = sira;
      sira = (i + ekranlar.length) % ekranlar.length;
      ekranlar.forEach(function (e, j) {
        e.classList.toggle("aktif", j === sira);
        e.classList.toggle("sol", j === once && j !== sira);
      });
      dugmeler.forEach(function (d, j) {
        d.setAttribute("aria-selected", j === sira ? "true" : "false");
        d.tabIndex = j === sira ? 0 : -1;
      });
      if (imlec) imlec.style.transform = "translateX(" + sira * 100 + "%)";
      var e = ekranlar[sira];
      if (!e.classList.contains("gercek")) {
        // halka ve çubuklar yeniden çizilsin: sınıfı bir kare kaldırıp geri ver
        if (!az && once !== sira) {
          e.classList.remove("aktif"); void e.offsetWidth; e.classList.add("aktif");
        }
        e.querySelectorAll("[data-say]").forEach(say);
      }
      if (odak) dugmeler[sira].focus();
    };
    var dur = function () { clearInterval(zaman); zaman = null; };
    var basla = function () {
      dur();
      if (az || !gorunur || document.hidden) return;
      zaman = setInterval(function () { sec(sira + 1); }, ARA);
    };
    dugmeler.forEach(function (d, j) {
      d.addEventListener("click", function () { sec(j); basla(); });
      d.addEventListener("keydown", function (ev) {
        if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
          ev.preventDefault(); sec(sira + (ev.key === "ArrowRight" ? 1 : -1), true); basla();
        }
      });
    });
    tel.addEventListener("pointerenter", dur);
    tel.addEventListener("pointerleave", basla);
    document.addEventListener("visibilitychange", basla);
    if (IO) {
      new IntersectionObserver(function (g) {
        gorunur = g[0].isIntersecting;
        if (gorunur) yuzer.forEach(function (y, k) { setTimeout(function () { y.classList.add("g"); }, az ? 0 : 500 + k * 450); });
        basla();
      }, { threshold: 0.35 }).observe(tel);
    } else {
      gorunur = true; yuzer.forEach(function (y) { y.classList.add("g"); });
    }
    sec(0);
  }

  /* 5) Yazma örneği: "market 450" yazılır → Market önerisi → Kaydet → listeye iner. Yalnız görünürken döner. */
  var demo = document.getElementById("demo");
  if (demo) {
    var yaz = demo.querySelector(".yaz"), yer = demo.querySelector(".yer"), on = demo.querySelector(".d-on");
    var cip = demo.querySelector('[data-c="market"]'), kaydet = demo.querySelector(".d-kaydet"), liste = demo.querySelector(".d-liste");
    var METIN = "market 450", tur = 0;
    var bekle = function (ms, t) {
      return new Promise(function (ok, hayir) { setTimeout(function () { t === tur ? ok() : hayir(); }, ms); });
    };
    var sifirla = function () {
      yaz.textContent = ""; yer.style.display = ""; on.classList.remove("g"); cip.classList.remove("s");
    };
    var sonDurum = function () {
      yaz.textContent = METIN; yer.style.display = "none"; on.classList.add("g"); cip.classList.add("s");
      demo.classList.add("durgun");
    };
    var dongu = function () {
      var t = ++tur;
      sifirla();
      var p = bekle(700, t);
      METIN.split("").forEach(function (h, i) {
        p = p.then(function () { if (i === 0) yer.style.display = "none"; yaz.textContent += h; return bekle(h === " " ? 160 : 95, t); });
      });
      p.then(function () { on.classList.add("g"); cip.classList.add("s"); return bekle(900, t); })
        .then(function () { kaydet.classList.add("bas-t"); return bekle(180, t); })
        .then(function () {
          kaydet.classList.remove("bas-t");
          var s = document.createElement("div");
          s.className = "d-sat";
          s.innerHTML = '<span class="s" style="background:#30B0C7">M</span><span><b>Market</b><small>Market · şimdi</small></span><em>−₺450</em>';
          liste.insertBefore(s, liste.firstChild);
          while (liste.children.length > 3) liste.removeChild(liste.lastChild);
          return bekle(2200, t);
        })
        .then(dongu, function () { /* görünmez oldu: durdu */ });
    };
    if (az || !IO) {
      sonDurum();
    } else {
      new IntersectionObserver(function (g) {
        if (g[0].isIntersecting) dongu();
        else { tur++; kaydet.classList.remove("bas-t"); }
      }, { threshold: 0.3 }).observe(demo);
    }
  }

  /* 6) Araçlar ekranı (17.12.2026): uygulamadaki gibi gruplu liste + sabitlenen; aramaya "nöbet", sonra "kart" yazılır,
     liste başlıkla ve gizli anahtar sözcüklerle süzülür (uygulamadaki Arac.eslesir ile aynı mantık). Yalnız görünürken döner. */
  var ad = document.getElementById("arac-demo");
  if (ad) {
    var S = {
      liste: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
      ok: '<path d="M7 7l10 10M17 9v8H9"/>',
      tak: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
      yil: '<path d="M12 3l2.2 5.6L20 9.3l-4.5 3.8 1.4 5.9L12 16l-4.9 3 1.4-5.9L4 9.3l5.8-.7z"/>',
      arti: '<path d="M12 5v14M5 12h14"/>',
      para: '<rect x="3" y="7" width="18" height="11" rx="2"/><circle cx="12" cy="12.5" r="2.5"/>',
      cubuk: '<path d="M5 20V11M10 20V5M15 20v-7M20 20V8"/>',
      akis: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
      kopya: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
      kalkan: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
      bayrak: '<path d="M5 21V4h11l-2 4 2 4H5"/>'
    };
    var A = [
      ["Ödeme sırası planlayıcı", "Geliri faizi en aza indirecek sırayla dağıt", "#007AFF", "liste", "borç kredi kartı faiz asgari", 1],
      ["Kapatma stratejisi", "Çığ mı kartopu mu: kaç ay, ne kadar faiz", "#5856D6", "ok", "borç kredi kartı faiz asgari", 1],
      ["Bakiye takvimi", "30 gün: hesap hangi gün eksiye düşer?", "#FF9500", "tak", "", 1],
      ["Kart puanları", "Puanları süresi dolmadan kullan", "#FF2D55", "yil", "", 0],
      ["Ek gelir etkisi", "Ek ders, ek iş, mesai: borç kaç ay önce biter?", "#34C759", "arti", "mesai ders nöbet seans gelir", 2],
      ["Maaş günü planı", "Önce asgariler, kalanı günlük harcama", "#30B0C7", "para", "", 0],
      ["Yıl özeti", new Date().getFullYear() + " hikâyen", "#AF52DE", "yil", "yıl rapor istatistik", 3],
      ["Para akışı", "Gelen para nereden geldi, nereye gitti", "#5AC8FA", "akis", "", 3],
      [new Date().toLocaleDateString("tr-TR", { month: "long" }).replace(/^./, function (c) { return c.toLocaleUpperCase("tr"); }) + " kapanış kartı", "Ayın özeti, paylaşılabilir", "#FF9500", "bayrak", "", 0],
      ["Bir yılım", "Son 13 ay: dönemler, faiz, acil fon", "#007AFF", "cubuk", "yıl rapor istatistik", 0],
      ["Çift kayıtlar", "İki kez yazılmış harcamaları birleştir", "#8E8E93", "kopya", "", 0],
      ["İade ve garanti", "Süreler ve saklanan fişler", "#34C759", "kalkan", "fiş iade", 0]
    ];
    var kucuk = function (t) { return t.toLocaleLowerCase("tr"); };
    var kacis = function (t) { return t.replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
    var satir = function (a, q) {
      var bas = kacis(a[0]);
      if (q) { var i = kucuk(a[0]).indexOf(kucuk(q)); if (i >= 0) bas = kacis(a[0].slice(0, i)) + "<mark>" + kacis(a[0].slice(i, i + q.length)) + "</mark>" + kacis(a[0].slice(i + q.length)); }
      return '<div class="a-sat"><span class="s" style="background:' + a[2] + '"><svg viewBox="0 0 24 24">' + S[a[3]] +
        '</svg></span><span><b>' + bas + '</b><small>' + kacis(a[1]) + '</small></span><i></i></div>';
    };
    var grup = function (baslik, ogeler, q) {
      return '<div class="a-grup"><h4>' + baslik + '</h4><div class="a-kart">' + ogeler.map(function (a) { return satir(a, q); }).join("") + "</div></div>";
    };
    var aListe = ad.querySelector(".a-liste"), aYaz = ad.querySelector(".a-yaz"), aYer = ad.querySelector(".a-yer"), aAra = ad.querySelector(".a-ara");
    var olagan = function () {
      aListe.innerHTML = grup("Sabitlenenler", A.filter(function (a) { return a[5] === 2; })) +
        grup("Borç ve ödeme", A.filter(function (a) { return a[5] === 1; })) +
        grup("Özetler", A.filter(function (a) { return a[5] === 3; })) +
        '<p class="a-ipucu">Bir araca basılı tutarak en üste sabitleyebilirsin.</p>';
      /* Kart boyu aramada küçülmesin: aşağıdaki içerik zıplamaz. Ölçü her açılış hâlinde (ekran döndüyse de) yenilenir. */
      aListe.style.minHeight = ""; aListe.style.minHeight = aListe.offsetHeight + "px";
    };
    var suz = function (q) {
      var k = kucuk(q), bul = A.filter(function (a) { return kucuk(a[0] + " " + a[1] + " " + a[4]).indexOf(k) >= 0; });
      aListe.innerHTML = bul.length ? grup("Sonuçlar", bul.slice(0, 5), q) : '<p class="a-bos">“' + kacis(q) + '” ile eşleşen araç yok.</p>';
    };
    var aTur = 0;
    var aBekle = function (ms, t) { return new Promise(function (ok, hayir) { setTimeout(function () { t === aTur ? ok() : hayir(); }, ms); }); };
    var yazdir = function (p, q, t) {
      p = p.then(function () { aYer.style.display = "none"; aAra.classList.add("yaziyor"); });
      q.split("").forEach(function (h) { p = p.then(function () { aYaz.textContent += h; suz(aYaz.textContent); return aBekle(170, t); }); });
      return p.then(function () { return aBekle(2600, t); })
        .then(function () { aYaz.textContent = ""; aYer.style.display = ""; aAra.classList.remove("yaziyor"); olagan(); return aBekle(1800, t); });
    };
    var aDongu = function () {
      var t = ++aTur;
      aYaz.textContent = ""; aYer.style.display = ""; aAra.classList.remove("yaziyor"); olagan();
      var p = aBekle(2200, t);
      p = yazdir(p, "nöbet", t);
      p = yazdir(p, "kart", t);
      p.then(aDongu, function () {});
    };
    olagan();
    if (!az && IO) {
      new IntersectionObserver(function (g) {
        if (g[0].isIntersecting) aDongu(); else { aTur++; }
      }, { threshold: 0.3 }).observe(ad);
    }
  }
})();
