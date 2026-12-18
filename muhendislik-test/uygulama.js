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
