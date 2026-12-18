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
