// Hüseyin Işıklı İnşaat Mühendisliği — sayfa davranışları. Bağımlılık yok.
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  // ---- Ruhsat rehberi: işaret kutuları (bu cihazda saklanır) ----
  var ANAHTAR = "ruhsat-rehberi-v1";
  var kayit = {};
  try { kayit = JSON.parse(localStorage.getItem(ANAHTAR) || "{}") || {}; } catch (e) { kayit = {}; }
  function sakla() { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) {} }

  $$(".asama").forEach(function (asama) {
    var no = asama.dataset.asama;
    $$(".belgeler li", asama).forEach(function (li, i) {
      var kimlik = no + "-" + i;
      var metin = li.textContent.trim();
      li.textContent = "";
      var etiket = document.createElement("label");
      var kutu = document.createElement("input");
      kutu.type = "checkbox"; kutu.dataset.kimlik = kimlik; kutu.checked = !!kayit[kimlik];
      var yazi = document.createElement("span"); yazi.textContent = metin;
      etiket.appendChild(kutu); etiket.appendChild(yazi); li.appendChild(etiket);
      kutu.addEventListener("change", function () {
        if (kutu.checked) kayit[kimlik] = 1; else delete kayit[kimlik];
        sakla(); say();
      });
    });
  });

  function say() {
    $$(".asama").forEach(function (asama) {
      var no = asama.dataset.asama;
      var kutular = $$("input[type=checkbox]", asama);
      var hazir = kutular.filter(function (k) { return k.checked; }).length;
      var sayac = $('[data-sayac="' + no + '"]');
      if (sayac) sayac.textContent = hazir + " / " + kutular.length + " belge hazır";
      var sekme = $("#sekme-" + no);
      if (sekme) sekme.classList.toggle("tamam", hazir === kutular.length && kutular.length > 0);
    });
  }
  say();

  // ---- Sekmeler (ok tuşlarıyla da gezilir) ----
  var sekmeler = $$(".durak");
  function sec(sekme, odak) {
    sekmeler.forEach(function (s) {
      var secili = s === sekme;
      s.setAttribute("aria-selected", secili ? "true" : "false");
      s.tabIndex = secili ? 0 : -1;
      var pano = document.getElementById(s.getAttribute("aria-controls"));
      if (pano) pano.hidden = !secili;
    });
    if (odak) sekme.focus();
  }
  sekmeler.forEach(function (s, i) {
    s.addEventListener("click", function () { sec(s, false); });
    s.addEventListener("keydown", function (e) {
      var yon = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(s, false); return; }
      if (e.key === "Home") { e.preventDefault(); sec(sekmeler[0], true); return; }
      if (e.key === "End") { e.preventDefault(); sec(sekmeler[sekmeler.length - 1], true); return; }
      if (!yon) return;
      e.preventDefault();
      sec(sekmeler[(i + yon + sekmeler.length) % sekmeler.length], true);
    });
  });

  var yazdir = $("#yazdir");
  if (yazdir) yazdir.addEventListener("click", function () { window.print(); });
  var sifirla = $("#sifirla");
  if (sifirla) sifirla.addEventListener("click", function () {
    kayit = {}; sakla();
    $$(".belgeler input").forEach(function (k) { k.checked = false; });
    say();
  });

  // ---- Çalışma saatleri: şu an açık mı? (Türkiye saatiyle) ----
  // Saatler sayfadaki tabloyla aynı olmalı: Pzt–Cum 08:30–18:00, Cmt 09:30–14:00, Pazar kapalı.
  var SAAT = { 1: [510, 1080], 2: [510, 1080], 3: [510, 1080], 4: [510, 1080], 5: [510, 1080], 6: [570, 840] };
  try {
    var p = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var gun = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 }[p.weekday];
    var dk = (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10);
    var aralik = SAAT[gun];
    var acik = !!aralik && dk >= aralik[0] && dk < aralik[1];
    var durum = $("#durum");
    if (durum) { durum.textContent = acik ? "Şu an açık" : "Şu an kapalı"; durum.classList.toggle("acik", acik); durum.hidden = false; }
    var satirlar = $$(".saatler div");
    var satir = gun === 0 ? satirlar[2] : gun === 6 ? satirlar[1] : satirlar[0];
    if (satir) satir.classList.add("bugun");
  } catch (e) {}

  // ---- Menüde bulunduğun bölüm + kaydırınca beliren bloklar ----
  var baglar = $$(".gezinti a");
  if ("IntersectionObserver" in window) {
    var bolumGoz = new IntersectionObserver(function (kayitlar) {
      kayitlar.forEach(function (k) {
        if (!k.isIntersecting) return;
        baglar.forEach(function (a) { a.classList.toggle("etkin", a.getAttribute("href") === "#" + k.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (b) { bolumGoz.observe(b); });

    var bloklar = $$(".bolum-bas, .hizmetler, .statik-metin, .statik-gorsel, .rota, .mevzuat, .adimlar, .hakkimda-gorsel, .hakkimda-metin, .iletisim, .kunye");
    bloklar.forEach(function (b) { b.classList.add("belir-b"); });
    var blokGoz = new IntersectionObserver(function (kayitlar) {
      kayitlar.forEach(function (k) { if (k.isIntersecting) { k.target.classList.add("gorundu"); blokGoz.unobserve(k.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    bloklar.forEach(function (b) { blokGoz.observe(b); });
  }

  var yil = $("#yil");
  if (yil) yil.textContent = new Date().getFullYear();
})();

// ===================== 2. TUR (18.12.2026): sıvı cam + görselleştirmeler =====================
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var AZ_HAREKET = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(ad, oz) { var e = document.createElementNS(SVGNS, ad); for (var k in oz) e.setAttribute(k, oz[k]); return e; }

  // ---- Üst menüde kayan mercek: bulunduğun bölümün altına esneyerek gelir ----
  var gezinti = $(".gezinti"), mercek = $(".mercek");
  function mercekKoy(a) {
    if (!mercek || !gezinti) return;
    if (!a) { mercek.style.opacity = "0"; return; }
    mercek.style.left = a.offsetLeft + "px"; mercek.style.width = a.offsetWidth + "px"; mercek.style.opacity = "1";
  }
  if (gezinti && "MutationObserver" in window) {
    var izle = function () { mercekKoy($(".gezinti a.etkin")); };
    $$(".gezinti a").forEach(function (a) {
      new MutationObserver(izle).observe(a, { attributes: true, attributeFilter: ["class"] });
      a.addEventListener("mouseenter", function () { mercekKoy(a); });
    });
    gezinti.addEventListener("mouseleave", izle);
    window.addEventListener("resize", izle);
  }

  // ---- Cam yüzeylerde imleci izleyen ışık + yüzen etiketlerde hafif kayma ----
  if (!AZ_HAREKET && window.matchMedia("(pointer: fine)").matches) {
    var camlar = $$(".cam, .cam-koyu");
    var yuzenler = $$(".yuzen");
    var bekliyor = false, sonX = 0, sonY = 0;
    window.addEventListener("pointermove", function (e) {
      sonX = e.clientX; sonY = e.clientY;
      if (bekliyor) return; bekliyor = true;
      requestAnimationFrame(function () {
        bekliyor = false;
        camlar.forEach(function (c) {
          var r = c.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          c.style.setProperty("--mx", (sonX - r.left) + "px"); c.style.setProperty("--my", (sonY - r.top) + "px");
        });
        var dx = (sonX / innerWidth - .5), dy = (sonY / innerHeight - .5);
        yuzenler.forEach(function (y, i) { var k = i ? -14 : 18; y.style.setProperty("--px", (dx * k).toFixed(1)); y.style.setProperty("--py", (dy * k).toFixed(1)); });
      });
    }, { passive: true });
  }

  // ---- Deprem görselleştirmesi: güçlü kolon – zayıf kiriş / zayıf kolon ----
  (function () {
    var kutu = $("#deprem"); if (!kutu) return;
    var gC = $("#d-cerceve"), gG = $("#d-golge"), gM = $("#d-mafsal"), ok = $("#d-ok"), aciklama = $("#deprem-aciklama"), secici = $(".secici", kutu);
    var X = [100, 210, 320], Y = [262, 192, 122, 52];          // kolon aksları, kat kotları (zemin → çatı)
    var KIP = {
      guclu: { d: [0, 10, 20, 30], metin: "<b>Güçlü kolon – zayıf kiriş.</b> Deprem enerjisi kiriş uçlarındaki kontrollü hasarla sönümlenir. Kolonlar ayakta kalır, yer değiştirme katlara dengeli dağılır; bina hasar alsa da göçmez." },
      zayif: { d: [0, 34, 38, 41], metin: "<b>Zayıf kolon.</b> Hasar tek bir katın kolonlarında toplanır. O kat yana yatar (yumuşak kat) ve üstündeki katlar bütün hâlinde üzerine çöker. Yönetmeliğin önlemek istediği davranış budur." }
    };
    var kip = "guclu", kolonlar = [], kirisler = [], mafsallar = [];
    // gölge: yüksüz hâl
    X.forEach(function (x) { gG.appendChild(svg("line", { x1: x, y1: Y[0], x2: x, y2: Y[3] })); });
    for (var k = 1; k < 4; k++) gG.appendChild(svg("line", { x1: X[0], y1: Y[k], x2: X[2], y2: Y[k] }));
    for (var kat = 0; kat < 3; kat++) X.forEach(function (x) { var l = svg("line", {}); gC.appendChild(l); kolonlar.push({ l: l, x: x, kat: kat }); });
    for (k = 1; k < 4; k++) { var l = svg("line", { "class": "kiris" }); gC.appendChild(l); kirisler.push({ l: l, kat: k }); }

    function mafsalKur() {
      while (gM.firstChild) gM.removeChild(gM.firstChild); mafsallar = [];
      function ekle(x, kat, dx, dy, renk) { var c = svg("circle", { r: 6.5, fill: renk, stroke: "#12161D", "stroke-width": 1.5 }); gM.appendChild(c); mafsallar.push({ c: c, x: x, kat: kat, dx: dx, dy: dy }); }
      if (kip === "guclu") {
        for (var k = 1; k < 4; k++) { ekle(X[0], k, 17, 0, "#E3B84C"); ekle(X[1], k, -17, 0, "#E3B84C"); ekle(X[1], k, 17, 0, "#E3B84C"); ekle(X[2], k, -17, 0, "#E3B84C"); }
      } else {
        X.forEach(function (x) { ekle(x, 0, 0, -14, "#E0563F"); ekle(x, 1, 0, 14, "#E0563F"); });
      }
    }
    function ciz(a) {                       // a: -1 … 1 (salınım)
      a = a * (window.__siddet || 1);
      var d = KIP[kip].d;
      kolonlar.forEach(function (o) { o.l.setAttribute("x1", o.x + d[o.kat] * a); o.l.setAttribute("y1", Y[o.kat]); o.l.setAttribute("x2", o.x + d[o.kat + 1] * a); o.l.setAttribute("y2", Y[o.kat + 1]); });
      kirisler.forEach(function (o) { o.l.setAttribute("x1", X[0] + d[o.kat] * a); o.l.setAttribute("x2", X[2] + d[o.kat] * a); o.l.setAttribute("y1", Y[o.kat]); o.l.setAttribute("y2", Y[o.kat]); });
      var siddet = Math.abs(a);
      mafsallar.forEach(function (m) {
        // zayıf kolonda mafsal kolonun üstünde: kolon ekseni boyunca yerleşir
        var x = m.x + d[m.kat] * a + m.dx + (m.dy ? (d[m.kat + (m.dy < 0 ? 1 : -1)] - d[m.kat]) * a * (Math.abs(m.dy) / 70) : 0);
        m.c.setAttribute("cx", x); m.c.setAttribute("cy", Y[m.kat] + m.dy); m.c.setAttribute("opacity", (.25 + .75 * siddet).toFixed(2)); m.c.setAttribute("r", (5 + 2.5 * siddet).toFixed(1));
      });
      if (ok) { ok.setAttribute("transform", a < 0 ? "translate(420 0) scale(-1 1)" : ""); ok.setAttribute("opacity", (.3 + .7 * siddet).toFixed(2)); }
    }
    function sec(yeni) {
      kip = yeni; secici.dataset.kip = yeni;
      $$("button", secici).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.kip === yeni ? "true" : "false"); });
      aciklama.innerHTML = KIP[yeni].metin; mafsalKur(); if (AZ_HAREKET || !oynuyor) ciz(1);
    }
    $$("button", secici).forEach(function (b) { b.addEventListener("click", function () { sec(b.dataset.kip); }); });
    var oynuyor = false, t0 = 0;
    function kare(t) { if (!oynuyor) return; if (!t0) t0 = t; ciz(Math.sin((t - t0) / 620)); requestAnimationFrame(kare); }
    sec("guclu"); ciz(1);
    if (!AZ_HAREKET && "IntersectionObserver" in window) {
      new IntersectionObserver(function (k) { var g = k[0].isIntersecting; if (g && !oynuyor) { oynuyor = true; requestAnimationFrame(kare); } else if (!g) { oynuyor = false; } }, { threshold: .15 }).observe(kutu);
    }
  })();

  // ---- TAKS / KAKS: kaydırmalı örnek, izometrik şema ----
  (function () {
    var gP = $("#g-parsel"), gT = $("#g-taks"), gK = $("#g-kaks"), cizim = $("#h-cizim"); if (!gP || !cizim) return;
    var sayi = function (n, o) { return n.toLocaleString("tr-TR", { minimumFractionDigits: o || 0, maximumFractionDigits: o || 0 }); };
    var S = 150, CX = 210, CY = 150;
    function iz(x, y, z) { return [(CX + (x - y) * .866 * S).toFixed(1), (CY + (x + y) * .5 * S - z * S).toFixed(1)]; }
    function yuz(noktalar, renk, saydam) { var p = svg("polygon", { points: noktalar.map(function (n) { return n.join(","); }).join(" "), fill: renk }); if (saydam) p.setAttribute("fill-opacity", saydam); cizim.appendChild(p); return p; }
    function kutuCiz(a, b, z0, z1, saydam) {
      yuz([iz(a, b, z0), iz(b, b, z0), iz(b, b, z1), iz(a, b, z1)], "#A8842B", saydam);   // sol yüz
      yuz([iz(b, a, z0), iz(b, b, z0), iz(b, b, z1), iz(b, a, z1)], "#C9A03C", saydam);   // sağ yüz
      yuz([iz(a, a, z1), iz(b, a, z1), iz(b, b, z1), iz(a, b, z1)], "#F1D58A", saydam);   // üst
    }
    function guncelle() {
      var parsel = +gP.value, taks = +gT.value, kaks = +gK.value;
      [gP, gT, gK].forEach(function (g) { g.style.setProperty("--dol", ((g.value - g.min) / (g.max - g.min) * 100) + "%"); });
      $("#o-parsel").textContent = sayi(parsel) + " m²"; $("#o-taks").textContent = sayi(taks, 2); $("#o-kaks").textContent = sayi(kaks, 2);
      var kat = kaks / taks;
      var tu = document.getElementById("taks-uyari"); if (tu) tu.hidden = taks <= 0.4;
      $("#s-taban").textContent = sayi(parsel * taks) + " m²"; $("#s-toplam").textContent = sayi(parsel * kaks) + " m²";
      $("#s-kat").textContent = kat < 1 ? "1 kattan az" : "≈ " + sayi(kat, 1) + " kat";
      while (cizim.firstChild) cizim.removeChild(cizim.firstChild);
      yuz([iz(0, 1, 0), iz(1, 1, 0), iz(1, 1, -.04), iz(0, 1, -.04)], "#CFCABD"); yuz([iz(1, 0, 0), iz(1, 1, 0), iz(1, 1, -.04), iz(1, 0, -.04)], "#DCD8CD");
      yuz([iz(0, 0, 0), iz(1, 0, 0), iz(1, 1, 0), iz(0, 1, 0)], "#EFECE4");                                     // parsel
      var kenar = Math.sqrt(taks), a = (1 - kenar) / 2, b = a + kenar;
      var iz0 = yuz([iz(a, a, 0), iz(b, a, 0), iz(b, b, 0), iz(a, b, 0)], "#E3B84C", .25); iz0.setAttribute("stroke-dasharray", "4 3");   // taban izi
      var tam = Math.floor(kat + 1e-9), artik = kat - tam, adet = tam + (artik > .05 ? 1 : 0);
      var h = Math.min(.15, .88 / Math.max(adet, 1));
      for (var i = 0; i < tam; i++) kutuCiz(a, b, i * h, (i + 1) * h);
      if (artik > .05) kutuCiz(a, b, tam * h, tam * h + h * artik, .45);
    }
    [gP, gT, gK].forEach(function (g) { g.addEventListener("input", guncelle); });
    guncelle();
  })();
})();

// ===================== 3. TUR (18.12.2026): çizim, ilerleme, derinlik =====================
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var AZ = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var kok = document.documentElement;

  // hizmet çizimleri: görünce çizilir
  var cizimler = $$(".hizmet-cizim");
  if ("IntersectionObserver" in window && !AZ) {
    var g = new IntersectionObserver(function (k) { k.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("cizildi"); g.unobserve(e.target); } }); }, { threshold: .35 });
    cizimler.forEach(function (c, i) { c.style.transitionDelay = (i * .15) + "s"; g.observe(c); });
  } else cizimler.forEach(function (c) { c.classList.add("cizildi"); });

  // sayfa ilerleme çizgisi + adım çizgisi
  var adimlar = $(".adimlar"), adim = $$(".adim"), bekle = false;
  function kaydi() {
    bekle = false;
    var boy = kok.scrollHeight - innerHeight;
    kok.style.setProperty("--kaydi", boy > 0 ? Math.min(1, scrollY / boy).toFixed(4) : 0);
    if (adimlar) {
      var r = adimlar.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (innerHeight * .82 - r.top) / (innerHeight * .5)));
      adimlar.style.setProperty("--adim", p.toFixed(3));
      adim.forEach(function (a, i) { a.classList.toggle("gecti", p > i / adim.length + .02); });
    }
  }
  window.addEventListener("scroll", function () { if (!bekle) { bekle = true; requestAnimationFrame(kaydi); } }, { passive: true });
  window.addEventListener("resize", kaydi); kaydi();

  // ruhsat: genel ilerleme halkası
  var hDol = $("#h-dol"), gSayi = $("#g-sayi"), cubuk = $$(".g-cubuklar i");
  function genel() {
    var top = 0, haz = 0;
    $$(".asama").forEach(function (a, i) {
      var t = $$("input[type=checkbox]", a), h = t.filter(function (x) { return x.checked; }).length;
      top += t.length; haz += h;
      if (cubuk[i]) cubuk[i].style.setProperty("--oran", (t.length ? h / t.length * 100 : 0) + "%");
    });
    if (!top) return;
    hDol.style.strokeDashoffset = 100 - haz / top * 100; hDol.style.opacity = haz ? 1 : 0; gSayi.textContent = haz + " / " + top;
  }
  if (hDol) {
    document.addEventListener("change", function (e) { if (e.target && e.target.type === "checkbox") genel(); });
    var sf = $("#sifirla"); if (sf) sf.addEventListener("click", function () { setTimeout(genel, 0); });
    setTimeout(genel, 0);
  }

  // imleç: kart ışığı + pafta eğimi
  if (!AZ && matchMedia("(pointer: fine)").matches) {
    var kartlar = $$(".hizmet, .neden"), pafta = $(".pafta"), giris = $(".giris");
    kartlar.forEach(function (k) {
      k.addEventListener("pointermove", function (e) { var r = k.getBoundingClientRect(); k.style.setProperty("--mx", (e.clientX - r.left) + "px"); k.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });
    if (pafta && giris) {
      giris.addEventListener("pointermove", function (e) {
        var r = pafta.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
        pafta.style.setProperty("--ey", (dx * 9).toFixed(2)); pafta.style.setProperty("--ex", (-dy * 9).toFixed(2));
      });
      giris.addEventListener("pointerleave", function () { pafta.style.setProperty("--ey", 0); pafta.style.setProperty("--ex", 0); });
    }
  }
})();

// ===================== 4. TUR (18.12.2026): fotoğraf büyütme =====================
(function () {
  "use strict";
  var d = document.getElementById("buyut"); if (!d || !d.showModal) return;
  var img = d.querySelector("img");
  Array.prototype.forEach.call(document.querySelectorAll(".kare"), function (k) {
    k.addEventListener("click", function (e) { e.preventDefault(); img.src = k.getAttribute("href"); img.alt = k.querySelector("img").alt; d.showModal(); });
  });
  d.addEventListener("click", function (e) { if (e.target !== img) d.close(); });
})();

// Amblem ve isme basınca sayfanın en üstüne çık (adres çubuğundaki çapayı da temizle)
(function () {
  var m = document.querySelector(".ust .marka"); if (!m) return;
  m.addEventListener("click", function (e) {
    e.preventDefault();
    var az = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: az ? "auto" : "smooth" });
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
  });
})();

// ===================== 5. TUR (18.12.2026): projeni anlat, deprem etkisi, yüzen düğme =====================
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  // deprem etkisi kaydırıcısı
  var sd = $("#d-siddet"), so = $("#o-siddet");
  if (sd) {
    var sdGuncelle = function () {
      var v = +sd.value; window.__siddet = v;
      sd.style.setProperty("--dol", ((v - sd.min) / (sd.max - sd.min) * 100) + "%");
      so.textContent = v < .65 ? "hafif" : v < 1.15 ? "orta" : "şiddetli";
    };
    sd.addEventListener("input", sdGuncelle); sdGuncelle();
  }

  // projeni anlat → WhatsApp mesajı (hiçbir yere gönderilmez; yalnız bağlantı hazırlanır)
  var f = $("#anlat");
  if (f) {
    var balon = $("#anlat-mesaj"), wa = $("#anlat-wa"), kopya = $("#anlat-kopya"), son = "";
    var metin = function () {
      var tur = (f.querySelector("[name=tur]:checked") || {}).value;
      var konu = $$("[name=konu]:checked", f).map(function (x) { return x.value.toLocaleLowerCase("tr"); });
      var ilce = f.elements.ilce.value, parsel = f.elements.parsel.value, kat = f.elements.kat.value, not = f.elements.not.value.trim();
      var bas = "Merhaba Hüseyin Bey, ";
      var yapi = tur && tur !== "Diğer" ? tur.toLocaleLowerCase("tr") + " projem" : "projem";
      bas += konu.length ? yapi + " için " + konu.join(", ") + (konu.length > 1 ? " konularında" : " konusunda") + " bilgi almak istiyorum." : yapi + " hakkında bilgi almak istiyorum.";
      var s = [bas], ek = [];
      if (ilce) ek.push("İlçe: " + ilce);
      if (parsel) ek.push("Parsel alanı: " + Number(parsel).toLocaleString("tr-TR") + " m²");
      if (kat) ek.push("Kat sayısı: " + kat);
      if (ek.length) s.push(ek.join("\n"));
      if (not) s.push(not);
      return s.join("\n\n");
    };
    var guncelle = function () {
      var m = metin(); if (m === son) return; son = m;
      balon.textContent = m; wa.href = "https://wa.me/905376637941?text=" + encodeURIComponent(m);
      balon.classList.remove("yeni"); void balon.offsetWidth; balon.classList.add("yeni");
    };
    f.addEventListener("input", guncelle); f.addEventListener("change", guncelle);
    f.addEventListener("submit", function (e) { e.preventDefault(); });
    kopya.addEventListener("click", function () {
      var bitti = function () { kopya.textContent = "Kopyalandı"; setTimeout(function () { kopya.textContent = "Kopyala"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(son).then(bitti, function () {});
    });
    guncelle();
  }

  // masaüstünde yüzen WhatsApp düğmesi: biraz kaydırınca belirir, iletişim bölümünde çekilir
  var yw = $(".yuzen-wa"), il = $("#iletisim");
  if (yw) {
    var bak = function () { var r = il ? il.getBoundingClientRect() : { top: 1e9 }; yw.classList.toggle("acik", scrollY > 700 && r.top > innerHeight * .6); };
    window.addEventListener("scroll", bak, { passive: true }); bak();
  }
})();

// ===================== 7. TUR (19.12.2026): sismogram, kırık yayılımı, ölçekli eksen, iki zemin =====================
(function () {
  "use strict";
  var svg = document.getElementById("ova-svg"), iz = document.getElementById("ova-iz"), eksen = document.getElementById("ova-eksen"), pen = document.getElementById("ova-iz-pen"); if (!svg || !iz || !eksen || !pen) return;
  var NS = "http://www.w3.org/2000/svg", SURE = 5.2, kirik = null, eX = 5, b1 = document.getElementById("zb-1"), b2 = document.getElementById("zb-2"), nokta = {};
  ["1045", "1482", "1584", "1784", "1890", "1939", "1992"].forEach(function (y) { var u = document.createElement("u"); u.style.left = ((+y - 1000) / 1026 * 100) + "%"; eksen.appendChild(u); nokta[y] = u; });
  function zarf(t, son) { return t < .3 ? 0 : Math.min(1, (t - .3) * 6) * Math.exp(-(t - .3) * son); }
  function egik(g, a) { if (g) g.setAttribute("transform", "translate(100 120) skewX(" + a.toFixed(2) + ") translate(-100 -120)"); }
  window.__ovaSec = function (y, d, e, az) {
    for (var k in nokta) nokta[k].className = k === y ? "secili" : (+k < +y ? "gecti" : "");
    var g = 24 * (.3 + .7 * d), yol = "M0 28";
    for (var x = 2; x <= 640; x += 2) { var t = x / 640 * SURE; yol += "L" + x + " " + (28 + zarf(t, 1.1) * g * (Math.sin(t * 38) * .55 + Math.sin(t * 61 + 1) * .3 + Math.sin(t * 17 + 2) * .15)).toFixed(1); }
    iz.setAttribute("d", yol); pen.setAttribute("width", az ? 640 : 0);
    eX = e[0];
    if (!kirik) { var grup = svg.querySelector("g[clip-path]"); if (grup) { kirik = document.createElementNS(NS, "line"); kirik.setAttribute("stroke", "#FFE1D9"); kirik.setAttribute("stroke-width", 5); kirik.setAttribute("stroke-linecap", "round"); kirik.setAttribute("y1", 2.3); kirik.setAttribute("y2", 2.3); kirik.setAttribute("opacity", 0); grup.appendChild(kirik); } }
    egik(b1, 0); egik(b2, 0);
  };
  window.__ovaKare = function (p, d) {
    pen.setAttribute("width", (640 * Math.max(0, Math.min(1, p / SURE))).toFixed(1));
    var g = .3 + .7 * d;
    egik(b1, Math.sin(p * 15) * zarf(p, 1.7) * 2.6 * g);          // anakaya: küçük, hızlı söner
    egik(b2, Math.sin(p * 8.5) * zarf(p, .62) * 7.5 * g);         // alüvyon: büyük, yavaş, uzun
    if (kirik) {
      var L = (p - .25) * 4.2 * (.4 + .6 * d);
      if (L > 0 && p < 2.6) { kirik.setAttribute("x1", (eX - L).toFixed(2)); kirik.setAttribute("x2", (eX + L).toFixed(2)); kirik.setAttribute("opacity", Math.max(0, 1 - p / 2.6).toFixed(2)); }
      else kirik.setAttribute("opacity", 0);
    }
  };
})();

// ===================== 6. TUR (18.12.2026): Erzincan Ovası, üç boyutlu canlı kesit =====================
// Dünya koordinatı: x doğu (0..10), y güney (0..6), z yukarı. Fay y = F boyunca, doğu-batı. Şematik.
(function () {
  "use strict";
  var svg = document.getElementById("ova-svg"); if (!svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var AZ = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function el(ad, oz, ust) { var e = document.createElementNS(NS, ad); for (var k in oz) e.setAttribute(k, oz[k]); (ust || svg).appendChild(e); return e; }
  var OX = 182, OY = 96, S = 42, T = .5, ZK = 30, F = 2.3, DER = 2.4, RAD = Math.PI / 180;
  var u = [0, 0], v = [0, 0];
  function P(x, y, z) { return [OX + x * u[0] + y * v[0], OY + x * u[1] + y * v[1] - z * ZK]; }
  function nok(a) { return a.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }

  var defs = el("defs", {});
  var kirp = el("clipPath", { id: "ova-kirp" }, defs); el("rect", { x: 0, y: 0, width: 10, height: 6 }, kirp);
  var gr = el("linearGradient", { id: "ova-dolgu", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el("stop", { offset: 0, "stop-color": "#E3B84C", "stop-opacity": .95 }, gr); el("stop", { offset: 1, "stop-color": "#8A6410", "stop-opacity": .75 }, gr);

  // ---- kuzey blok (Esence yakası) ----
  var bN = el("g", {}), fayN = el("g", { "class": "m" }, bN), doguN = el("g", { "class": "m" }, bN), ustN = el("g", { "class": "m" }, bN), tepeN = el("g", {}, bN);
  el("rect", { x: 0, y: 0, width: 10, height: DER, fill: "#5A2A24" }, fayN);
  el("rect", { x: 0, y: 0, width: F, height: DER, fill: "#161B23", stroke: "#3A4350", "stroke-width": 1 }, doguN);
  el("path", { d: "M0 .7C.8 .5 1.6 .9 2.3 .7M0 1.5C.9 1.3 1.5 1.7 2.3 1.5", fill: "none", stroke: "#2C3541", "stroke-width": 1 }, doguN);
  el("rect", { x: 0, y: 0, width: 10, height: F, fill: "#2C3642", stroke: "#4A5565", "stroke-width": 1 }, ustN);
  el("path", { d: "M.3 1.7C2 1.3 3.2 1.9 5 1.5S8.2 1.2 9.7 1.7M.4 1.15C2.2 .8 3.6 1.3 5.2 1S8 .7 9.6 1.1", fill: "none", stroke: "#3D4856", "stroke-width": 1 }, ustN);
  el("path", { d: "M3.4 .5V2.3", fill: "none", stroke: "#E4E7EB", "stroke-width": 2, "stroke-dasharray": "5 4" }, ustN);
  el("path", { d: "M6.5 1.95h1.7m-.4-.22l.4.22", fill: "none", stroke: "#FF8A75", "stroke-width": 2.2, "stroke-linecap": "round" }, ustN);

  // ---- güney blok (ova ve Munzur yakası) ----
  var bS = el("g", {}), guneyS = el("g", { "class": "m" }, bS), doguS = el("g", { "class": "m" }, bS), ustS = el("g", { "class": "m" }, bS), tepeS = el("g", {}, bS);
  el("rect", { x: 0, y: 0, width: 10, height: DER, fill: "#1A2029", stroke: "#3A4350", "stroke-width": 1 }, guneyS);
  el("path", { d: "M0 .8C3 .55 6 1.1 10 .8M0 1.6C3.5 1.3 6.5 1.9 10 1.55", fill: "none", stroke: "#2C3541", "stroke-width": 1 }, guneyS);
  el("rect", { x: F, y: 0, width: 6 - F, height: DER, fill: "#161B23", stroke: "#3A4350", "stroke-width": 1 }, doguS);
  el("path", { d: "M2.3 2.05C3.4 1.9 5 2.1 6 1.95", fill: "none", stroke: "#2C3541", "stroke-width": 1 }, doguS);
  var dolgu = el("path", { d: "M2.3 0H4.75C4.45 1.05 3.5 1.65 2.3 1.8Z", fill: "url(#ova-dolgu)", stroke: "#F2CF74", "stroke-width": 1 }, doguS);
  el("path", { d: "M2.5 .35H4.4M2.5 .75H4.05M2.5 1.15H3.5", fill: "none", stroke: "#12161D", "stroke-width": 1, "stroke-dasharray": "2 4", opacity: .55 }, doguS);
  el("path", { d: "M2.3 0V2.4", fill: "none", stroke: "#FF6B55", "stroke-width": 2.4 }, doguS);
  el("rect", { x: 0, y: F, width: 10, height: 6 - F, fill: "#2C3642", stroke: "#4A5565", "stroke-width": 1 }, ustS);
  el("path", { d: "M1.2 2.3H10V4.75C8 5.1 3.4 5 2.2 4.5C1 4 .8 3 1.2 2.3Z", fill: "#E3B84C", "fill-opacity": .3, stroke: "#E3B84C", "stroke-width": 1.2 }, ustS);
  el("path", { d: "M1.9 3.1H9.6M1.7 3.7H9.8M2.4 4.3H9.7M4.4 2.5V4.8M7 2.5V4.85", fill: "none", stroke: "#E3B84C", "stroke-width": .6, opacity: .35 }, ustS);
  el("path", { d: "M0 3.95C1.6 3.3 3.2 4.45 4.9 3.85S7.9 3.3 10 4.25", fill: "none", stroke: "#7FB2E5", "stroke-width": 2.4, "stroke-linecap": "round" }, ustS);
  el("path", { d: "M3.4 2.3V3.5", fill: "none", stroke: "#E4E7EB", "stroke-width": 2, "stroke-dasharray": "5 4" }, ustS);
  el("path", { d: "M0 2.3H10", fill: "none", stroke: "#FF6B55", "stroke-width": 3 }, ustS);
  el("path", { d: "M8.2 2.68h-1.7m.4.22l-.4-.22", fill: "none", stroke: "#FF8A75", "stroke-width": 2.2, "stroke-linecap": "round" }, ustS);

  // ---- dalgalar (bloklarla kaymaz) ----
  var dalga = el("g", { "class": "m", "clip-path": "url(#ova-kirp)" }), halka = [0, 1, 2].map(function () { return el("circle", { r: 0, fill: "none", stroke: "#FF6B55", "stroke-width": 2.2, opacity: 0 }, dalga); });
  var merkez = el("circle", { r: .13, fill: "#FF6B55", opacity: 0 }, dalga);

  // ---- tepeler ve şehir (her karede yeniden izdüşürülür) ----
  var TEPE = [[1.4, .85, 1.05, tepeN], [3.5, .6, 1.35, tepeN], [5.9, .9, 1.0, tepeN], [8.2, .7, 1.25, tepeN], [1.1, 5.5, .8, tepeS, .46], [3.4, 5.5, 1.0, tepeS, .46], [5.9, 5.5, .9, tepeS, .46], [8.3, 5.5, .75, tepeS, .46]]
    .map(function (t) { return { x: t[0], y: t[1], h: t[2], r: t[4] || .72, a: el("polygon", { fill: "#55616F", stroke: "#12161D", "stroke-width": .6, "stroke-linejoin": "round" }, t[3]), b: el("polygon", { fill: "#3A4450", stroke: "#12161D", "stroke-width": .6, "stroke-linejoin": "round" }, t[3]), k: el("polygon", { fill: "#E9EDF2", opacity: .85 }, t[3]) }; });
  var BINA = [[4.9, 2.75, .22, .2, .3], [5.25, 2.7, .2, .22, .5], [5.6, 2.8, .22, .2, .36], [4.75, 3.1, .2, .2, .26], [5.1, 3.1, .24, .22, .62], [5.5, 3.15, .2, .2, .4], [5.85, 3.1, .18, .2, .24]]
    .map(function (b) { return { x: b[0], y: b[1], w: b[2], d: b[3], h: b[4], g: el("polygon", { fill: "#B58E2E" }, tepeS), e: el("polygon", { fill: "#8A6410" }, tepeS), t: el("polygon", { fill: "#F6E2A6" }, tepeS) }; });

  // ---- etiketler ----
  var etk = el("g", {});
  var ETIKET = [
    { t: "Esence Dağları", p: [2.6, .3, 1.75], b: 1 }, { t: "Munzur Dağları", p: [2.2, 6, -.45], b: -1 },
    { t: "Kuzey Anadolu Fayı", p: [9.9, 2.3, .28], b: 0, s: "e-fay", a: "end" }, { t: "Erzincan", p: [5.3, 2.9, .95], b: -1, s: "e-sehir" },
    { t: "Erzincan Ovası", p: [7.9, 3.95, 0], b: -1, s: "e-ova" }, { t: "Karasu (Fırat)", p: [2.6, 4.45, 0], b: -1, s: "e-su" },
    { t: "alüvyon dolgu", p: [10, 3.3, -.62], b: -1, s: "e-kesit", a: "start", dx: 9 }, { t: "anakaya", p: [10, 4.6, -1.75], b: -1, s: "e-kesit", a: "start", dx: 9 }
  ].map(function (e) { e.el = el("text", { "class": e.s || "", "text-anchor": e.a || "middle" }, etk); e.el.textContent = e.t; return e; });

  function mat(g, a, b, c, d, e, f) { g.setAttribute("transform", "matrix(" + a.toFixed(3) + " " + b.toFixed(3) + " " + c.toFixed(3) + " " + d.toFixed(3) + " " + e.toFixed(2) + " " + f.toFixed(2) + ")"); }
  function ciz(aci, kay, sars) {
    var c = Math.cos(aci * RAD), s = Math.sin(aci * RAD);
    u = [S * c, S * s * T]; v = [-S * s, S * c * T];
    var nx = kay * u[0], ny = kay * u[1];                         // kuzey yaka doğuya, güney yaka batıya: sağ yanal
    bN.setAttribute("transform", "translate(" + nx.toFixed(2) + " " + (ny + sars).toFixed(2) + ")");
    bS.setAttribute("transform", "translate(" + (-nx).toFixed(2) + " " + (-ny - sars).toFixed(2) + ")");
    [ustN, ustS, dalga].forEach(function (g) { mat(g, u[0], u[1], v[0], v[1], OX, OY); });
    [doguN, doguS].forEach(function (g) { mat(g, v[0], v[1], 0, ZK, OX + 10 * u[0], OY + 10 * u[1]); });
    mat(guneyS, u[0], u[1], 0, ZK, OX + 6 * v[0], OY + 6 * v[1]); mat(fayN, u[0], u[1], 0, ZK, OX + F * v[0], OY + F * v[1]);
    TEPE.forEach(function (t) {
      var r = t.r, A = P(t.x, t.y, t.h), SW = P(t.x - r, t.y + r, 0), SE = P(t.x + r, t.y + r, 0), NE = P(t.x + r, t.y - r, 0);
      t.a.setAttribute("points", nok([SW, SE, A])); t.b.setAttribute("points", nok([SE, NE, A]));
      var q = .3, f = function (p) { return [A[0] + (p[0] - A[0]) * q, A[1] + (p[1] - A[1]) * q]; };
      t.k.setAttribute("points", nok([f(SW), f(SE), f(NE), A]));
    });
    BINA.forEach(function (b, i) {
      var z = b.h, dz = sars ? Math.sin(sars * 3 + i) * .02 : 0, x0 = b.x + dz, x1 = b.x + b.w + dz, y0 = b.y, y1 = b.y + b.d;
      b.g.setAttribute("points", nok([P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, z), P(x0, y1, z)]));
      b.e.setAttribute("points", nok([P(x1, y1, 0), P(x1, y0, 0), P(x1, y0, z), P(x1, y1, z)]));
      b.t.setAttribute("points", nok([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]));
    });
    ETIKET.forEach(function (e) {
      var p = P(e.p[0], e.p[1], e.p[2]); e.el.setAttribute("x", (p[0] + (e.dx || 0) + e.b * nx).toFixed(1)); e.el.setAttribute("y", (p[1] + 3.5 + e.b * ny).toFixed(1));
    });
  }

  // ---- olaylar ----
  var OLAY = {
    "1045": { oz: "Kayıtlardaki ilk büyük yıkım", m: "Bilinen en eski yıkıcı Erzincan depremi. Kaynaklar şehrin harap olduğunu yazar.", d: .5, e: [4.7, F] },
    "1482": { oz: "Tarihsel dönem", m: "Yıkıcı depremler dizisinin kayıtlara geçen halkalarından biri.", d: .4, e: [5.9, F] },
    "1584": { oz: "Yaklaşık 15.000 can kaybı", m: "Kaynaklar bu depremde yaklaşık 15.000 kişinin öldüğünü bildirir.", d: .6, e: [5.2, F] },
    "1784": { oz: "En az 5.000 can kaybı", m: "18 Temmuz. Evlerin yüzde 90’ından fazlası yıkıldı. Tahmini büyüklük 7,6.", d: .65, e: [6.3, F] },
    "1890": { oz: "Tarihsel dönem", m: "Kayıtlardaki yıkıcı depremlerden biri; 1939’dan yarım yüzyıl önce.", d: .35, e: [4.4, F] },
    "1939": { oz: "7,8–7,9 · yaklaşık 33.000 can kaybı", m: "27 Aralık, gece 01.57. Yaklaşık 330 km’lik yüzey kırığı oluştu; Refahiye kesiminde 10,5 metreye varan yanal atım ölçüldü.", d: 1, e: [5.5, F] },
    "1992": { oz: "6,8 · 653 can kaybı", m: "13 Mart, 19.08. 8.057 bina hasar gördü ya da yıkıldı.", d: .2, e: [6.5, 3.0] }
  };
  var YILLAR = Object.keys(OLAY), dugme = Array.prototype.slice.call(document.querySelectorAll(".ova-yillar button"));
  var bilgi = document.querySelector(".ova-bilgi"), eYil = document.getElementById("ova-yil"), eOz = document.getElementById("ova-ozet"), eM = document.getElementById("ova-metin"), dolu = document.getElementById("ova-dolu");
  var secili = "1939", t0 = -1e9, ekAci = 0, oto = true, gorunur = false, sonOto = 0;
  function sec(y, elle) {
    secili = y; var o = OLAY[y]; if (elle) oto = false;
    dugme.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.yil === y ? "true" : "false"); });
    eYil.textContent = y; eOz.textContent = o.oz; eM.textContent = o.m;
    dolu.style.setProperty("--dolu", ((+y - 1000) / 1026 * 100) + "%");
    if (window.__ovaSec) window.__ovaSec(y, o.d, o.e, AZ);
    bilgi.classList.remove("degisti"); void bilgi.offsetWidth; bilgi.classList.add("degisti");
    merkez.setAttribute("cx", o.e[0]); merkez.setAttribute("cy", o.e[1]); halka.forEach(function (h) { h.setAttribute("cx", o.e[0]); h.setAttribute("cy", o.e[1]); });
    t0 = performance.now(); sonOto = t0;
    if (AZ) { ciz(26, o.d * .32, 0); merkez.setAttribute("opacity", 1); }
  }
  dugme.forEach(function (b) { b.addEventListener("click", function () { sec(b.dataset.yil, true); }); });
  function yum(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function kare(t) {
    if (!gorunur) return;
    var o = OLAY[secili], p = (t - t0) / 1000;
    var kay = o.d * .32 * (p < 4.4 ? yum((p - .3) / .8) : 1 - yum((p - 4.4) / 1.2));
    var sars = p > .1 && p < 3.2 ? Math.sin(p * 42) * 4.5 * Math.min(1, o.d + .35) * Math.exp(-p * 1.25) : 0;
    ciz(26 + ekAci + 6 * Math.sin(t / 4300), kay, sars);
    halka.forEach(function (h, i) { var r = (p - .35 - i * .42) * 2.7; if (r > 0 && r < 8.5) { h.setAttribute("r", r.toFixed(2)); h.setAttribute("opacity", (1 - r / 8.5).toFixed(2)); } else h.setAttribute("opacity", 0); });
    merkez.setAttribute("opacity", p > .2 && p < 5 ? (.6 + .4 * Math.sin(p * 9)).toFixed(2) : 0);
    dolgu.setAttribute("fill-opacity", p < 3.5 ? (.75 + .25 * Math.abs(Math.sin(p * 7)) * Math.exp(-p * .5)).toFixed(2) : .75);
    if (window.__ovaKare) window.__ovaKare(p, o.d);
    if (oto && t - sonOto > 6400) sec(YILLAR[(YILLAR.indexOf(secili) + 1) % YILLAR.length], false);
    requestAnimationFrame(kare);
  }
  // sürükleyerek çevirme
  var sur = null;
  svg.addEventListener("pointerdown", function (e) { sur = { x: e.clientX, a: ekAci }; try { svg.setPointerCapture(e.pointerId); } catch (h) {} });
  svg.addEventListener("pointermove", function (e) { if (!sur) return; ekAci = Math.max(-12, Math.min(10, sur.a + (e.clientX - sur.x) * .09)); if (AZ) ciz(26 + ekAci, OLAY[secili].d * .32, 0); });
  ["pointerup", "pointercancel"].forEach(function (n) { svg.addEventListener(n, function () { sur = null; }); });

  sec("1939", false); ciz(26, 0, 0);
  if (AZ) return;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (k) { var g = k[0].isIntersecting; if (g && !gorunur) { gorunur = true; t0 = performance.now(); sonOto = t0; requestAnimationFrame(kare); } else if (!g) gorunur = false; }, { threshold: .2 }).observe(svg);
  } else { gorunur = true; requestAnimationFrame(kare); }
})();
