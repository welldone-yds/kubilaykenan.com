/* Satış sitesi taslağı — davranış. Bağımlılık yok. Tahta bileşeni tahta.js'te. */
(function () {
  "use strict";
  var kok = document.documentElement;
  kok.classList.add("js");
  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return [].slice.call((k || document).querySelectorAll(s)); }
  var azalt = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var GUN = 864e5;
  function zaman(t) { return new Date(t + "T00:00:00+03:00").getTime(); }
  var bugun = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());

  /* süresi geçen bloklar kalkar (bitiş günü dahil gösterilir) */
  $$("[data-bitis]").forEach(function (e) { if (e.getAttribute("data-bitis") < bugun) e.remove(); });

  /* ---------- kalem (tahta dışındaki işaretler) ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function s(n) { return Math.round(n * 10) / 10; }
  function sil(el) { var e = el.querySelector(":scope > svg.kalem"); if (e) e.remove(); }
  function ciz(el, tip, renk) {
    sil(el);
    var r = el.getBoundingClientRect(), w = r.width, h = r.height, d;
    if (!w) return;
    var fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    if (tip === "kutu") {
      var k = 7;
      d = "M" + (k + 1) + "," + (k + 2) + " L" + s(w - k) + "," + k + " L" + s(w - k + 1) + "," + s(h - k - 1) + " L" + (k - 1) + "," + s(h - k) + " L" + (k + 1) + "," + (k - 4);
    } else {
      var sonda = document.createElement("span");
      sonda.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      el.appendChild(sonda);
      var by = sonda.getBoundingClientRect().top - el.getBoundingClientRect().top;
      sonda.remove();
      if (tip === "alt") {
        var y = by + Math.max(3, fs * .18);
        d = "M-1," + s(y) + " C" + s(w * .3) + "," + s(y - 1.6) + " " + s(w * .64) + "," + s(y + 1.8) + " " + s(w + 1.5) + "," + s(y - .4);
      } else {
        d = "M-3," + s(by - fs * .06) + " Q" + s(w * .5) + "," + s(by - fs * .4) + " " + s(w + 3) + "," + s(by - fs * .62);
      }
    }
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "kalem " + (renk || ""));
    svg.setAttribute("aria-hidden", "true");
    svg.style.width = Math.ceil(w) + "px";
    svg.style.height = Math.ceil(h) + "px";
    var p = document.createElementNS(NS, "path");
    p.setAttribute("class", "ciz");
    p.setAttribute("d", d);
    svg.appendChild(p);
    el.appendChild(svg);
    p.style.setProperty("--boy", Math.ceil(p.getTotalLength()) + 2);
    p.getBoundingClientRect();
    svg.classList.add("cizildi");
  }

  /* ---------- menü ---------- */
  var menu = $("#menu");
  function kay() { menu.classList.toggle("kaydi", menu.getBoundingClientRect().top <= 0 && window.scrollY > 10); }
  window.addEventListener("scroll", kay, { passive: true }); kay();
  var li = $(".mega-li"), ac = $(".mega-ac");
  function mega(v) { li.classList.toggle("acik", v); ac.setAttribute("aria-expanded", v); }
  li.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") mega(true); });
  li.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") mega(false); });
  ac.addEventListener("click", function (e) { mega(e.pointerType === "mouse" ? true : !li.classList.contains("acik")); });
  li.addEventListener("focusout", function (e) { if (!li.contains(e.relatedTarget)) mega(false); });
  var cekmece = $("#cekmece"), ham = $(".hamburger");
  var disari = $$("body > :not(.cekmece):not(script)");
  function cek(v) {
    cekmece.hidden = !v; ham.setAttribute("aria-expanded", v);
    document.body.style.overflow = v ? "hidden" : "";
    disari.forEach(function (e) { e.inert = v; });
    if (v) $(".kapat", cekmece).focus(); else ham.focus();
  }
  ham.addEventListener("click", function () { cek(true); });
  $(".kapat", cekmece).addEventListener("click", function () { cek(false); });
  $$("a", cekmece).forEach(function (a) { a.addEventListener("click", function () { cek(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!cekmece.hidden) cek(false);
    else if (li.classList.contains("acik")) { mega(false); ac.focus(); mega(false); }
  });

  /* ---------- belirme ---------- */
  if (window.IntersectionObserver) {
    var goz = new IntersectionObserver(function (k) {
      k.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("gorundu"); goz.unobserve(x.target); } });
    }, { threshold: .1 });
    $$(".belir").forEach(function (e) { goz.observe(e); });
  } else $$(".belir").forEach(function (e) { e.classList.add("gorundu"); });

  /* ---------- gündem vitrini ---------- */
  var sekmeler = $$(".vitrin-kucuk [role=tab]");
  function slayt(i, odak) {
    sekmeler.forEach(function (t, j) {
      t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1;
      var p = document.getElementById(t.getAttribute("aria-controls"));
      p.classList.toggle("secili", i === j);
    });
    if (odak) sekmeler[i].focus();
  }
  sekmeler.forEach(function (t, i) {
    t.addEventListener("click", function () { slayt(i); });
    t.addEventListener("keydown", function (e) {
      var n = sekmeler.length, h = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
      if (h > -1) { e.preventDefault(); slayt(h, true); }
    });
  });
  if (sekmeler.length) slayt(0);

  /* ---------- şerit okları ---------- */
  var seritler = [];
  $$(".oklar").forEach(function (o) {
    var el = document.getElementById(o.getAttribute("data-serit")), b = $$("button", o);
    function durum() {
      b[0].disabled = el.scrollLeft < 8;
      b[1].disabled = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    }
    b.forEach(function (d) {
      d.addEventListener("click", function () {
        var k = el.firstElementChild;
        el.scrollBy({ left: +d.getAttribute("data-yon") * ((k ? k.offsetWidth : 280) + 20), behavior: azalt ? "auto" : "smooth" });
      });
    });
    el.addEventListener("scroll", durum, { passive: true });
    seritler.push(durum); durum();
  });

  /* ---------- sıradaki sınav + takvim ---------- */
  var sinavlar = $$(".sinav");
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  function tr(t) { var p = t.split("-"); return +p[2] + " " + AY[+p[1] - 1] + " " + p[0]; }
  function kalanGun(t) { return Math.round((zaman(t) - zaman(bugun)) / GUN); }
  var gelen = sinavlar.filter(function (b) {
    var gecti = b.getAttribute("data-tarih") < bugun;
    b.classList.toggle("gecmis", gecti);
    if (gecti) b.setAttribute("aria-label", b.textContent + " (yapıldı)");
    return !gecti;
  });
  var satir = $("#siradaki");
  if (gelen.length) {
    var g = gelen[0], gt = g.getAttribute("data-tarih"), kg = kalanGun(gt);
    satir.innerHTML = 'Sıradaki sınav: <b></b> · <span class="iz" data-iz="alt"></span> · <b class="sayi dar"></b>';
    var b = $$("b", satir);
    b[0].textContent = g.getAttribute("data-ad");
    $(".iz", satir).textContent = tr(gt);
    b[1].textContent = kg === 0 ? "bugün" : kg + " gün";
  } else satir.hidden = true;

  var kutu = $("#sinav-ayrinti"), secili = null, sayac = null;
  function basvuru(b) {
    var bas = b.getAttribute("data-bas"), son = b.getAttribute("data-son"), gec = b.getAttribute("data-gec");
    if (!bas) return "Başvuru tarihini ÖSYM duyurusundan kontrol edin.";
    var aralik = tr(bas) + " – " + tr(son);
    var d = bugun < bas ? "Başvuru: " : bugun <= son ? "Başvuru açık: " : "Başvuru kapandı: ";
    return d + aralik + (gec ? " · geç başvuru " + tr(gec) : "");
  }
  function yaz() {
    if (!secili) return;
    var fark = zaman(secili.getAttribute("data-tarih")) - Date.now();
    if (fark <= 0) { $("#sa-sayac").textContent = ""; return; }
    var dk = Math.floor(fark / 6e4);
    $("#sa-sayac").textContent = "Sınav gününe " + Math.floor(dk / 1440) + " gün · " + Math.floor(dk / 60) % 24 + " saat · " + dk % 60 + " dakika";
  }
  function dugme(ad, sinif, is, href) {
    var e = document.createElement("a");
    e.className = "dugme kucuk " + sinif; e.textContent = ad; e.href = href;
    if (/^http/.test(href)) { e.target = "_blank"; e.rel = "noopener"; }
    if (is) e.addEventListener("click", is);
    $("#sa-dersler").appendChild(e);
  }
  function sinavSec(btn) {
    secili = btn;
    sinavlar.forEach(function (x) { x.setAttribute("aria-pressed", x === btn); sil($(".iz", x)); });
    ciz($(".iz", btn), "alt");
    kutu.hidden = false;
    var t = btn.getAttribute("data-tarih"), tur = btn.getAttribute("data-tur"), gun = kalanGun(t);
    $("#sa-ad").textContent = btn.getAttribute("data-ad") + " · " + tr(t);
    $("#sa-kalan").textContent = gun < 0 ? "yapıldı" : gun < 7 ? gun + " gün kaldı" : Math.floor(gun / 7) + " hafta kaldı";
    /* hafta kareleri: sınavdan önceki son 16 hafta (yansız çerçeve; dönem başı gibi bir varsayıma dayanmaz) */
    var top = 16, kalanH = gun <= 0 ? 0 : Math.max(1, Math.floor(gun / 7)), dolu = top - Math.min(top, kalanH);
    var h = "";
    for (var i = 0; i < top; i++) h += i < dolu ? '<i class="dolu"></i>' : "<i></i>";
    $("#sa-haftalar").innerHTML = h;
    $("#sa-aciklama").textContent = "Her kare bir hafta: sınavdan önceki son 16 hafta. Dolu kareler geride kaldı." + (kalanH > top ? " Bu sınava 16 haftadan fazla var." : "");
    $("#sa-basvuru").textContent = basvuru(btn);
    $("#sa-dersler").textContent = "";
    var W = "https://www.ankaradil.com";
    if (tur === "yds" || tur === "eyds" || tur === "yokdil" || tur === "ags") dugme("Bu sınava hazırlayan dersler", "", function () { sec("sinav", tur, true); }, "#bul");
    if (tur === "eyds") dugme("e-YDS online denemeler", "ikincil", null, W + "/60-eydsorg");
    if (tur === "etep") dugme("e-TEP dersleri", "", null, W + "/169-online-etep-dersi");
    if (tur === "eyokdil") { dugme("e-YÖKDİL online denemeler", "", null, W + "/108-e-yokdil-simulasyonlari"); dugme("YÖKDİL dersleri", "ikincil", null, W + "/155-yokdil-canli-ve-kayittan-dersleri"); }
    yaz();
  }
  sinavlar.forEach(function (x) { x.addEventListener("click", function () { sinavSec(x); }); });
  sayac = setInterval(yaz, 3e4);

  /* ---------- dersini eleyerek bul ---------- */
  var secim = { sinav: null, seviye: null, bicim: null };
  var programlar = $$(".program");
  /* yalnız kaynaktaki bilgilere dayanan eleme kuralları */
  function neden(p) {
    if (secim.sinav === "ielts") return "IELTS / TOEFL → YDS programları gitti";
    if (p === "saglik") return null;
    if (secim.seviye === "yeni" && p !== "temel") return p === "ileri" ? "40–60'tan başlar → İleri gitti" : "60 altı → Pro gitti";
    if (secim.seviye === "orta" && p === "temel") return "Başlangıç düzeyi → Temel gitti";
    if (secim.seviye === "orta" && p === "pro") return "60 altı → Pro gitti";
    if (secim.seviye === "ust" && p === "temel") return "Başlangıç düzeyi → Temel gitti";
    if (secim.seviye === "ust" && p === "ileri") return "60 ve üstü → Pro Grup'a bak, İleri gitti";
    if (secim.bicim === "canli" && p === "temel") return "Bu dönem canlı Temel grubu yok, kayıttan izlenir";
    return null;
  }
  function isaretle() {
    var herhangi = secim.sinav || secim.seviye || secim.bicim, kalan = [];
    programlar.forEach(function (kart) {
      var p = kart.getAttribute("data-program"), ad = $(".program-ad", kart), not = $(".program-neden", kart);
      kart.hidden = p === "saglik" && secim.sinav !== "yokdil";
      sil(ad); sil(kart); kart.classList.remove("elendi", "secilen");
      var n = neden(p), bilgi = null;
      if (!n && p === "saglik" && secim.seviye === "yeni") bilgi = "En az 35 puan önerilir: önce seviyeni ölç.";
      if (!n && p !== "saglik" && secim.sinav === "yokdil") bilgi = "Bu programın adında da YÖKDİL var.";
      not.textContent = n || bilgi || ""; not.hidden = !(n || bilgi);
      $$(".fiyat", kart).forEach(function (f) { f.hidden = !!secim.bicim && f.getAttribute("data-mod") !== secim.bicim && !(p === "temel"); });
      if (n) kart.classList.add("elendi"); else if (!kart.hidden) kalan.push(kart);
    });
    /* YÖKDİL Sağlık seçildiyse öne çıkan o kart; aksi halde tek kalan */
    var one = null;
    if (secim.sinav === "yokdil") one = $("#p-saglik");
    else if (herhangi && kalan.length === 1) one = kalan[0];
    programlar.forEach(function (kart) { if (kart.classList.contains("elendi") && !kart.hidden) ciz($(".program-ad", kart), "kes", "kirmizi"); });
    if (one) { one.classList.add("secilen"); ciz(one, "kutu", "kirmizi"); }
    $$("[data-goster]").forEach(function (e) { e.hidden = e.getAttribute("data-goster") !== secim.sinav; });
    var oz = "Seçim yapmadan da üç programı karşılaştırabilirsin.";
    if (herhangi) {
      if (one) oz = "Kalan: " + $(".program-ad", one).textContent + ".";
      else if (secim.sinav === "ielts") oz = "IELTS / TOEFL için ayrı derslere bak.";
      else if (!kalan.length) oz = secim.seviye === "yeni" && secim.bicim === "canli" ? "Üçü de gitti: Temel bu dönem yalnız kayıttan. \"Kayıttan\"ı seç." : "Üçü de gitti. Bir cevabı değiştir ya da 0312 911 89 00'ı ara.";
      else oz = kalan.length + " program kaldı: " + kalan.map(function (k) { return $(".program-ad", k).textContent; }).join(", ") + (secim.seviye === "bilmiyorum" ? ". Seviyeni ücretsiz testle ölçebilirsin." : ".");
    }
    $("#bul-ozet").textContent = oz;
    $("#bul-sifirla").hidden = !herhangi;
    if (one && window.matchMedia("(max-width:759px)").matches) {
      var serit = $("#programlar");
      serit.scrollTo({ left: one.offsetLeft - serit.offsetLeft, behavior: azalt ? "auto" : "smooth" });
    }
    seritler.forEach(function (f) { f(); });
  }
  function sec(soru, deger, zorla) {
    secim[soru] = !zorla && secim[soru] === deger ? null : deger;
    $$('[data-soru="' + soru + '"] button').forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-deger") === secim[soru]); });
    isaretle();
  }
  $$(".soru").forEach(function (f) {
    $$("button", f).forEach(function (b) { b.addEventListener("click", function () { sec(f.getAttribute("data-soru"), b.getAttribute("data-deger")); }); });
  });
  $("#bul-sifirla").addEventListener("click", function () {
    secim = { sinav: null, seviye: null, bicim: null };
    $$(".soru button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    isaretle();
    $(".soru button").focus();
  });
  $$("[data-sec]").forEach(function (a) { a.addEventListener("click", function () { sec("sinav", a.getAttribute("data-sec"), true); }); });
  $$(".wu").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("aria-checked") !== "true";
      b.setAttribute("aria-checked", v);
      b.closest(".program").classList.toggle("wu-acik", v);
      if (b.closest(".program").classList.contains("secilen")) ciz(b.closest(".program"), "kutu", "kirmizi");
    });
  });

  /* ---------- başlat + yeniden ölç ---------- */
  function yenile() {
    var iz = $("#siradaki .iz"); if (iz) ciz(iz, "alt");
    if (secili) ciz($(".iz", secili), "alt");
    isaretle();
  }
  var hazir = false;
  function basla() {
    if (hazir) return; hazir = true;
    if (gelen.length) sinavSec(gelen[0]);
    yenile();
    var gen = window.innerWidth, t = null;
    window.addEventListener("resize", function () {
      if (window.innerWidth === gen) return;
      gen = window.innerWidth; clearTimeout(t); t = setTimeout(yenile, 140);
    });
  }
  programlar.forEach(function (k) { if (k.getAttribute("data-program") === "saglik") k.hidden = true; });
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(basla); setTimeout(basla, 1800); } else basla();
})();
