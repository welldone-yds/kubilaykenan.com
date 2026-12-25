(function () {
  "use strict";
  var V = window.VERI;
  var kok = document.documentElement;
  var icerik = document.getElementById("icerik");
  var katman = document.getElementById("katman");
  var telefon = window.matchMedia("(max-width: 820px)");

  /* ---------- küçük yardımcılar ---------- */
  function q(s, k) { return (k || document).querySelector(s); }
  function qa(s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function depo(a, v) {
    try {
      if (v === undefined) { var x = localStorage.getItem("ada-demo-" + a); return x === null ? null : JSON.parse(x); }
      localStorage.setItem("ada-demo-" + a, JSON.stringify(v));
    } catch (e) { return null; }
  }
  /* tema ve boyut head betiğinde düz metin olarak okunur */
  function duzOku(a, varsayilan) { try { return localStorage.getItem("ada-demo-" + a) || varsayilan; } catch (e) { return varsayilan; } }
  function duzYaz(a, v) { try { localStorage.setItem("ada-demo-" + a, v); } catch (e) {} }

  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var GUNK = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  function iki(n) { return (n < 10 ? "0" : "") + n; }
  function tarih(d) { return iki(d.getDate()) + "." + iki(d.getMonth() + 1) + "." + d.getFullYear(); }
  function uzunTarih(d) { return d.getDate() + " " + AY[d.getMonth()] + " " + d.getFullYear() + ", " + GUN[d.getDay()]; }
  function kisaTarih(d) { return d.getDate() + " " + AY[d.getMonth()] + " " + GUN[d.getDay()]; }
  function gunBasi(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function gunFarki(a, b) { return Math.round((gunBasi(a) - gunBasi(b)) / 864e5); }
  function saatYazi(sn) {
    sn = Math.max(0, Math.floor(sn));
    var s = Math.floor(sn / 3600), d = Math.floor(sn % 3600 / 60), n = sn % 60;
    return (s ? s + "." + iki(d) : d) + "." + iki(n);
  }
  function sureYazi(dk) {
    dk = Math.round(dk);
    var s = Math.floor(dk / 60), d = dk % 60;
    if (!s) return d + " dk";
    return s + " sa" + (d ? " " + d + " dk" : "");
  }

  /* ---------- simgeler (24 px ızgara, 1,75 çizgi) ---------- */
  var S = {
    bugun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    ders: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20v-3"/>',
    canli: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10.5 5-3v9l-5-3"/>',
    sinav: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3h6v3H9zM9 12l2 2 4-4M9 17h6"/>',
    indir: '<path d="M12 4v11m-4.5-4L12 15.5 16.5 11M5 20h14"/>',
    diger: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    yardim: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.6c-.8.4-1.2 1-1.2 1.9M12 17h.01"/>',
    ayar: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    ara: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    zil: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7M10 20.5h4"/>',
    ay: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500"/>',
    gunes: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.500v2M2.5 12h2M19.500 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5"/>',
    ok: '<path d="M5 12h14m-5.5-6 6 6-6 6"/>',
    geri: '<path d="M19 12H5m5.500-6-6 6 6 6"/>',
    oynat: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
    duraklat: '<path d="M8 5h3v14H8zM14 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    ileri10: '<path d="M19 5v4.5h-4.5"/><path d="M19 9.5A8 8 0 1 0 20 13"/><text x="12" y="16" font-size="7.500" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none">10</text>',
    geri10: '<path d="M5 5v4.5h4.500"/><path d="M5 9.500A8 8 0 1 1 4 13"/><text x="12" y="16" font-size="7.500" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none">10</text>',
    tam: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    pdf: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    liste: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    izgara: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    suz: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    kapat: '<path d="M6 6l12 12M18 6 6 18"/>',
    telefon: '<path d="M6.5 3.5 9 4l1.500 4.500-2 1.500a13 13 0 0 0 5.500 5.500l1.500-2 4.500 1.500.5 2.500c0 2-1.500 3-3 3C10 20 4 14 3.500 6.500c0-1.500 1-3 3-3"/>',
    posta: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/>',
    uyari: '<path d="M12 4 2.500 20h19zM12 10v4.500M12 17.500h.01"/>',
    asagi: '<path d="m6 9 6 6 6-6"/>',
    sil: '<path d="M4 7h16M10 3.500h4M6.500 7l1 13h9l1-13"/>',
    saat: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    bayrak: '<path d="M6 21V4h11l-2.500 4 2.500 4H6"/>'
  };
  function ik(ad, sinif) { return '<svg class="ik ' + (sinif || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + S[ad] + "</svg>"; }
  var TIK = '<svg class="tik" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="100" d="M3.500 13.200c2 1.600 3.600 3.600 5 5.600C12 12.500 15.800 8.200 21 4.500"/></svg>';

  /* ---------- kurs yardımcıları ---------- */
  var tamam = depo("tamam") || {};
  var bolumOnbellek = {};
  function kurs(id) { return V.kurslar.filter(function (k) { return k.id === id; })[0]; }
  function bolumler(k) { return bolumOnbellek[k.id] || (bolumOnbellek[k.id] = V.bolumlerKur(k)); }
  function dersler(k) { return bolumler(k).reduce(function (a, b) { return a.concat(b.dersler); }, []); }
  function bitti(k, no) { var a = k.id + "/" + no; return a in tamam ? tamam[a] : no <= k.biten; }
  function durum(k) {
    var d = dersler(k), n = 0, kalanSn = 0;
    d.forEach(function (x) { if (bitti(k, x.no)) n++; else kalanSn += x.sure; });
    var yuzde = n === d.length ? 100 : Math.floor(n / d.length * 100);
    return { n: n, t: d.length, yuzde: yuzde, kalan: kalanSn / 60 };
  }
  function ilerlemeYazi(k) {
    var x = durum(k);
    if (!x.n) return "Başlanmadı · " + sureYazi(x.kalan);
    if (x.n === x.t) return "Tamamlandı";
    return "%" + x.yuzde + " · " + sureYazi(x.kalan) + " kaldı";
  }
  function cubuk(y, ad) { return '<span class="cubuk" role="img" aria-label="' + (ad || "İlerleme") + " yüzde " + y + '"><i style="width:' + y + '%"></i></span>'; }
  function hocaYazi(k) { return k.hocalar.map(function (h) { return V.hocalar[h]; }).join(" · "); }
  function portreler(k) { return k.hocalar.map(function (h) { return '<img src="gorsel/hoca-' + h + '.webp" alt="" width="40" height="40">'; }).join(""); }
  function seviyeCip(k) { return k.seviye ? '<span class="cip ' + k.seviye + '">' + V.seviyeler[k.seviye] + "</span>" : ""; }
  function siradakiDersNo(k) {
    if (k.id === V.sonIzlenen.kurs && !bitti(k, V.sonIzlenen.ders)) return V.sonIzlenen.ders;
    var d = dersler(k).filter(function (x) { return !bitti(k, x.no); })[0];
    return d ? d.no : 1;
  }

  /* ---------- canlı ders takvimi ---------- */
  function oturumlar(bas, son) {
    var liste = [], g = gunBasi(bas);
    while (g <= son) {
      V.program.forEach(function (p) {
        if (p.gunler.indexOf(g.getDay()) >= 0) {
          var t = new Date(g); t.setHours(p.saat[0], p.saat[1], 0, 0);
          liste.push({ p: p, k: kurs(p.kurs), t: t, bitis: new Date(+t + p.dk * 6e4) });
        }
      });
      g.setDate(g.getDate() + 1);
    }
    return liste.sort(function (a, b) { return a.t - b.t; });
  }
  function siradaki() {
    var s = new Date();
    return oturumlar(s, V.gunSonra(15)).filter(function (o) { return o.bitis > s; })[0];
  }
  function sureMetni(dk) { return dk === 210 ? "yaklaşık 3,5 saat" : "yaklaşık " + dk / 60 + " saat"; }
  function goreliGun(t) {
    var f = gunFarki(t, new Date());
    if (f === 0) return "Bugün";
    if (f === 1) return "Yarın";
    if (f === -1) return "Dün";
    return GUN[t.getDay()];
  }
  var dene = "gercek";
  function canliDurum(o) {
    var s = new Date(), kalan = o.t - s;
    if (dene === "once") kalan = 2 * 36e5 + 7 * 6e4;
    if (dene === "acik") kalan = 9 * 6e4 + 40e3;
    if (dene === "surer") kalan = -18 * 6e4;
    var acilis = new Date(+o.t - 15 * 6e4);
    var ac = iki(acilis.getHours()) + "." + iki(acilis.getMinutes());
    if (kalan > 15 * 6e4) return { tur: "once", kalan: kalan, not: "Düğme o saatte etkinleşir", dugme: "Sınıf " + ac + "'te açılır" };
    if (kalan > 0) return { tur: "acik", kalan: kalan, not: "Sınıf açık, ders birazdan başlıyor", dugme: "Derse katıl" };
    return { tur: "surer", kalan: kalan, not: "Ders sürüyor", dugme: "Ders sürüyor · katıl" };
  }
  function geriSayim(ms) {
    var sn = Math.floor(Math.abs(ms) / 1000), g = Math.floor(sn / 86400), s = Math.floor(sn % 86400 / 3600), d = Math.floor(sn % 3600 / 60), n = sn % 60;
    if (g) return g + " gün " + s + " sa";
    return (s ? s + " sa " : "") + iki(d) + " dk " + iki(n) + " sn";
  }

  /* ---------- kalem işaretleri ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function yol(tip, w, by, fs) {
    if (tip === "alt") { var y = by + Math.max(3, fs * 0.17); return "M-1," + (y + 0.6) + " C" + w * 0.3 + "," + (y - 1.6) + " " + w * 0.64 + "," + (y + 1.8) + " " + (w + 1.5) + "," + (y - 0.4); }
    if (tip === "daire") {
      var cx = w / 2, cy = by, rx = Math.max(w / 2 + 3, fs * 0.95), ry = fs * 0.74;
      return "M" + (cx - rx) + "," + (cy + 1) + " C" + (cx - rx) + "," + (cy - ry * 1.1) + " " + (cx - rx * 0.45) + "," + (cy - ry - 1) + " " + (cx + 1) + "," + (cy - ry) +
        " C" + (cx + rx * 0.6) + "," + (cy - ry + 1) + " " + (cx + rx + 1) + "," + (cy - ry * 0.5) + " " + (cx + rx) + "," + (cy + 0.5) +
        " C" + (cx + rx - 1) + "," + (cy + ry * 0.62) + " " + (cx + rx * 0.5) + "," + (cy + ry + 1) + " " + (cx - 1) + "," + (cy + ry) +
        " C" + (cx - rx * 0.62) + "," + (cy + ry - 1) + " " + (cx - rx - 2) + "," + (cy + ry * 0.4) + " " + (cx - rx + 2.5) + "," + (cy - ry * 0.5);
    }
    return "M2,3 L" + (w - 1) + ",1 L" + (w + 1) + "," + (by - 2) + " L0," + by + " L2,0";
  }
  function kalemler(hemen) {
    qa(".iz", icerik).forEach(function (iz) {
      var eski = q("svg.kalem", iz); if (eski) eski.remove();
      var tip = iz.dataset.iz, r = iz.getBoundingClientRect(), w = r.width, h = r.height;
      if (!w) return;
      var fs = parseFloat(getComputedStyle(iz).fontSize), by = h / 2;
      if (tip === "alt") {
        var sonda = document.createElement("span");
        sonda.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
        iz.appendChild(sonda);
        by = sonda.getBoundingClientRect().top - iz.getBoundingClientRect().top;
        sonda.remove();
      }
      if (tip === "kutu") by = h;
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "kalem " + (iz.dataset.renk || ""));
      svg.setAttribute("aria-hidden", "true");
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", yol(tip, w, by, fs));
      svg.appendChild(p); iz.appendChild(svg);
      if (hemen) return;
      p.style.setProperty("--boy", Math.ceil(p.getTotalLength()) + 2);
      p.setAttribute("class", "ciz");
      setTimeout(function () { svg.classList.add("cizildi"); }, 60);
      /* animasyon saati ilerlemese de işaret görünür kalsın */
      setTimeout(function () { p.removeAttribute("class"); }, 900);
    });
  }
  function fontSonrasi(f) { (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(f); }

  /* ---------- bildirim ---------- */
  var bildirimSayac;
  function bildir(m) {
    var b = document.getElementById("bildirim");
    b.textContent = m; b.classList.add("acik");
    clearTimeout(bildirimSayac);
    bildirimSayac = setTimeout(function () { b.classList.remove("acik"); }, 3600);
  }

  /* ---------- katman: alt sayfa, çekmece, arama, onay ---------- */
  var oncekiOdak = null;
  function katmanAc(tur, baslik, govde, kur) {
    katmanKapat(true);
    oncekiOdak = document.activeElement;
    katman.innerHTML = '<div class="ortu" data-kapat></div><section class="pencere ' + tur + '" role="dialog" aria-modal="true" aria-label="' + esc(baslik) + '">' +
      (tur === "alt-sayfa" ? '<div class="tutamac" aria-hidden="true"><i></i></div>' : "") +
      '<div class="pencere-bas"><h2>' + esc(baslik) + '</h2><button class="sim-dugme" data-kapat aria-label="Kapat">' + ik("kapat") + "</button></div>" +
      '<div class="pencere-govde">' + govde + "</div></section>";
    document.body.classList.add("kilit");
    qa(".kabuk,.sekme-cubugu,.deneme-bandi").forEach(function (e) { e.inert = true; });
    var p = q(".pencere", katman);
    setTimeout(function () { katman.classList.add("acik"); }, 20);
    if (tur === "alt-sayfa") p.tabIndex = -1;
    var ilk = q("input", p) || (tur === "alt-sayfa" ? p : q("[data-kapat].sim-dugme", p));
    ilk.focus({ preventScroll: true });
    var t = q(".tutamac", p);
    if (t) {
      var y0 = null, fark = 0;
      [t, q(".pencere-bas", p)].forEach(function (el) {
        el.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; y0 = e.clientY; fark = 0; el.setPointerCapture(e.pointerId); p.style.transition = "none"; });
        el.addEventListener("pointermove", function (e) { if (y0 === null) return; fark = Math.max(0, e.clientY - y0); p.style.transform = "translateY(" + fark + "px)"; });
        el.addEventListener("pointerup", function () { if (y0 === null) return; y0 = null; p.style.transition = ""; p.style.transform = ""; if (fark > 80) katmanKapat(); });
      });
    }
    if (kur) kur(p);
  }
  function katmanKapat(hemen) {
    if (!katman.firstChild) return;
    katman.classList.remove("acik");
    document.body.classList.remove("kilit");
    qa(".kabuk,.sekme-cubugu,.deneme-bandi").forEach(function (e) { e.inert = false; });
    var bos = function () { if (!katman.classList.contains("acik")) katman.innerHTML = ""; };
    if (hemen === true) katman.innerHTML = ""; else { setTimeout(bos, 310); if (oncekiOdak && oncekiOdak.isConnected) oncekiOdak.focus({ preventScroll: true }); }
  }

  var DUYURU = [
    [-0, "12. Ders ödev dosyası yüklendi", "Temel Seviye dersinin materyallerinde.", "#/kurs/temel-2027/12?s=materyal"],
    [-2, "20. e-YÖKDİL Sağlık Denemesi açıldı", "Sınavlar sayfasından başlayabilirsin.", "#/sinavlar"],
    [-5, "Canlı sınıf 15 dakika önce açılır", "Ders saatinden önce katıl düğmesi etkinleşir.", "#/canli"]
  ];
  function duyuruListe(n) {
    return '<ul class="duz-liste">' + DUYURU.slice(0, n).map(function (d) {
      return '<li><a class="satir" href="' + d[3] + '"><span class="satir-ana"><b>' + d[1] + "</b><small>" + tarih(V.gunSonra(d[0])) + " · " + d[2] + "</small></span></a></li>";
    }).join("") + "</ul>";
  }
  function duyurularAc() { katmanAc("cekmece", "Duyurular", duyuruListe(3)); duzYaz("okundu", "1"); var n = q(".zil-nokta"); if (n) n.remove(); }

  function aramaDizini() {
    var x = [];
    V.kurslar.forEach(function (k) { x.push(["Kurs", k.ad, hocaYazi(k), "#/kurs/" + k.id]); });
    ["temel-2027", "word-up"].forEach(function (id) {
      var k = kurs(id);
      dersler(k).forEach(function (d) { x.push(["Ders", d.ad, k.ad, "#/kurs/" + id + "/" + d.no]); });
    });
    Object.keys(V.materyaller).forEach(function (a) {
      var p = a.split("/");
      V.materyaller[a].forEach(function (m, i) { x.push(["PDF", m[0], kurs(p[0]).ad, "#/kurs/" + a + "?s=materyal&pdf=" + i]); });
    });
    return x;
  }
  function kucult(s) { return s.toLocaleLowerCase("tr"); }
  function aramaAc() {
    var dizin = aramaDizini();
    katmanAc("arama", "Ara", '<label class="ara-kutu">' + ik("ara") + '<span class="gorunmez">Kurs, ders ya da materyal adı</span><input type="search" id="ara-giris" placeholder="Kurs, ders ya da materyal adı" autocomplete="off"></label><div id="ara-sonuc" aria-live="polite"></div>', function (p) {
      var g = q("#ara-giris", p), s = q("#ara-sonuc", p);
      function yaz() {
        var kel = kucult(g.value.trim()).split(/\s+/).filter(Boolean);
        var bul = !kel.length ? [dizin[0], dizin[6], dizin.filter(function (x) { return x[0] === "PDF"; })[0]] :
          dizin.filter(function (x) { var m = kucult(x[1]); return kel.every(function (k) { return m.indexOf(k) >= 0; }); }).slice(0, 12);
        s.innerHTML = bul.length ? '<p class="ara-ust">' + (kel.length ? bul.length + " sonuç" : "Sık açılanlar") + '</p><ul class="duz-liste">' + bul.map(function (x) {
          return '<li><a class="satir" href="' + x[3] + '"><span class="tur">' + x[0] + '</span><span class="satir-ana"><b>' + esc(x[1]) + "</b><small>" + esc(x[2]) + "</small></span></a></li>";
        }).join("") + "</ul>" : bosDurum("ara", "Sonuç yok", "Yalnız kurs, ders ve materyal başlıklarında aranır. Daha kısa bir sözcük dene.", '<a class="dugme ikincil kucuk" href="#/dersler">Tüm derslerime bak</a>');
      }
      g.addEventListener("input", yaz);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = q("a.satir", s); if (a) location.hash = a.getAttribute("href"); } });
      yaz();
    });
  }

  function bosDurum(simge, baslik, metin, eylem, h) {
    h = h || "h3";
    return '<div class="bos">' + ik(simge) + "<" + h + ">" + baslik + "</" + h + "><p>" + metin + "</p>" + (eylem ? '<div class="bos-eylem">' + eylem + "</div>" : "") + "</div>";
  }

  /* ---------- kabuk ---------- */
  var MENU = [["#/", "bugun", "Bugün"], ["#/dersler", "ders", "Derslerim"], ["#/canli", "canli", "Canlı dersler"], ["#/sinavlar", "sinav", "Sınavlar"], ["#/indirilenler", "indir", "İndirilenler"]];
  function logo() { return '<a class="logo" href="#/" aria-label="Bugün sayfasına git"><img class="l-acik" src="gorsel/logo-yatay.png" alt="Ankara Dil Akademisi" width="176" height="35"><img class="l-koyu" src="gorsel/logo-yatay-beyaz.png" alt="Ankara Dil Akademisi" width="176" height="35"></a>'; }
  function temaDugmesi() {
    var koyu = kok.getAttribute("data-tema") === "koyu";
    return '<button class="sim-dugme" data-eylem="tema" aria-label="' + (koyu ? "Açık temaya geç" : "Kara tahta temasına geç") + '">' + ik(koyu ? "gunes" : "ay") + "</button>";
  }
  function kabukKur() {
    document.getElementById("kenar").innerHTML = logo() + "<nav><ul>" + MENU.map(function (m) {
      return '<li><a href="' + m[0] + '" data-nav="' + m[1] + '">' + ik(m[1]) + "<span>" + m[2] + "</span></a></li>";
    }).join("") + '</ul></nav><ul class="alt-menu"><li><a href="#/yardim" data-nav="yardim">' + ik("yardim") + '<span>Yardım</span></a></li><li><a href="#/ayarlar" data-nav="ayar">' + ik("ayar") + "<span>Ayarlar</span></a></li></ul>" +
      '<div class="kimlik"><span class="avatar" aria-hidden="true">D</span><span><b>Demo Öğrenci</b><small>Örnek hesap</small></span><span id="tema-yuva">' + temaDugmesi() + "</span></div>";
    document.getElementById("ust").innerHTML = logo() +
      '<button class="ara-ac" data-eylem="ara" aria-label="Ara">' + ik("ara") + "<span>Kurs, ders ya da materyal ara</span><kbd>" + (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K") + "</kbd></button>" +
      '<button class="sim-dugme zil" data-eylem="duyuru" aria-label="Duyurular">' + ik("zil") + (duzOku("okundu", "") ? "" : '<i class="zil-nokta"></i>') + "</button>";
    document.getElementById("sekmeler").innerHTML = [["#/", "bugun", "Bugün"], ["#/dersler", "ders", "Derslerim"], ["#/canli", "canli", "Canlı"], ["#/sinavlar", "sinav", "Sınavlar"]].map(function (m) {
      return '<a href="' + m[0] + '" data-nav="' + m[1] + '">' + ik(m[1]) + "<span>" + m[2] + "</span></a>";
    }).join("") + '<button data-eylem="diger" data-nav="diger">' + ik("diger") + "<span>Diğer</span></button>";
  }
  function navIsaretle(ad) {
    qa("[data-nav]").forEach(function (a) {
      var v = a.dataset.nav;
      var akt = v === ad || (v === "diger" && ["indir", "yardim", "ayar"].indexOf(ad) >= 0);
      a.classList.toggle("etkin", akt);
      if (akt && a.tagName === "A") a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  /* ---------- ortak parçalar ---------- */
  function hafta() {
    var s = gunBasi(new Date()), pzt = new Date(s);
    pzt.setDate(s.getDate() - (s.getDay() + 6) % 7);
    return [0, 1, 2, 3, 4, 5, 6].map(function (i) { var d = new Date(pzt); d.setDate(pzt.getDate() + i); return d; });
  }
  function gunOgeleri(d) {
    var bas = gunBasi(d), son = new Date(bas); son.setHours(23, 59);
    var x = oturumlar(bas, son).map(function (o) {
      return { tur: "canli", ust: iki(o.t.getHours()) + "." + iki(o.t.getMinutes()) + " · " + sureMetni(o.p.dk), ad: o.p.ad + " · " + o.k.ad, git: "#/canli" };
    });
    var f = gunFarki(d, new Date());
    if (f === 0) x.push({ tur: "pdf", ust: "Ödev dosyası", ad: "12. Ders ödevi · Örnek cümle çevirileri", git: "#/kurs/temel-2027/12?s=materyal&pdf=2" });
    /* bekleyen deneme: haftanın cumartesisi, o gün geçtiyse bugün */
    var h = hafta(), cmt = h[5] < gunBasi(new Date()) ? gunBasi(new Date()) : h[5];
    if (+gunBasi(d) === +cmt) x.push({ tur: "deneme", ust: "Bekleyen deneme", ad: "20. e-YÖKDİL Sağlık Denemesi", git: "#/sinavlar" });
    return x;
  }
  var seciliGun = null;
  function haftaSeridi(ozet) {
    var bugun = gunBasi(new Date());
    if (seciliGun === null) seciliGun = +bugun;
    var sec = new Date(seciliGun), og = gunOgeleri(sec);
    return '<div class="hafta" role="group" aria-label="Bu haftanın günleri">' + hafta().map(function (d) {
      var x = gunOgeleri(d), bug = +d === +bugun;
      return '<button data-gun="' + +d + '" aria-pressed="' + (+d === seciliGun) + '" aria-label="' + kisaTarih(d) + (bug ? " (bugün)" : "") + ", " + x.length + ' kayıt"><span class="gk">' + GUNK[d.getDay()] + '</span><span class="gn sayi">' +
        (bug ? '<span class="iz" data-iz="daire" data-renk="yesil">' + d.getDate() + "</span>" : d.getDate()) + '</span><span class="noktalar">' + x.map(function (o) { return '<i class="n-' + o.tur + '"></i>'; }).join("") + "</span></button>";
    }).join("") + "</div>" +
      '<p class="aciklama-nokta"><span><i class="n-canli"></i>Canlı ders</span><span><i class="n-deneme"></i>Deneme</span><span><i class="n-pdf"></i>PDF</span></p>' +
      '<div class="gun-listesi" aria-live="polite"><h3>' + kisaTarih(sec) + "</h3>" + (og.length ? '<ul class="duz-liste">' + og.map(function (o) {
        return '<li><a class="satir" href="' + o.git + '"><i class="nokta n-' + o.tur + '"></i><span class="satir-ana"><b>' + esc(o.ad) + "</b><small>" + o.ust + "</small></span>" + ik("ok") + "</a></li>";
      }).join("") + "</ul>" : '<p class="soluk">Bu gün için planlı bir şey yok. Kaldığın dersten devam edebilirsin.</p>') + "</div>";
  }
  function kartBas(baslik, ek) { return '<div class="kart-bas"><h2>' + baslik + "</h2>" + (ek || "") + "</div>"; }

  /* ---------- Bugün ---------- */
  function canliKart() {
    var o = siradaki(), c = canliDurum(o);
    var dugme = c.tur === "once" ?
      '<button class="dugme kapali" aria-disabled="true" data-eylem="erken" aria-describedby="canli-not">' + ik("saat") + c.dugme + "</button>" :
      '<button class="dugme yesil" data-eylem="katil">' + ik("canli") + c.dugme + "</button>";
    return '<section class="canli-kart kareli" aria-labelledby="canli-baslik">' +
      '<p class="etiket">Sıradaki canlı ders</p>' +
      '<div class="ck-govde"><div class="ck-metin">' +
      '<p class="ck-zaman sayi"><span class="iz" data-iz="alt">' + goreliGun(o.t) + " " + iki(o.t.getHours()) + "." + iki(o.t.getMinutes()) + "</span> <small>" + sureMetni(o.p.dk) + "</small></p>" +
      '<h2 id="canli-baslik">' + (o.p.ad === "Cuma Okuma" ? "Cuma Okuma · " : "") + o.k.ad + "</h2>" +
      (o.k.hocalar.length ? '<p class="ck-hoca">' + portreler(o.k) + "<span>" + hocaYazi(o.k) + "</span></p>" : "") +
      '</div><img class="ck-gorsel" src="' + o.k.gorsel + '" alt="" width="720" height="427"></div>' +
      '<div class="ck-alt">' + dugme + '<p id="canli-not" class="ck-sayac"><span id="canli-durum">' + c.not + "</span> " +
      '<b class="sayi" id="geri-sayim">' + (c.tur === "surer" ? geriSayim(c.kalan) + " önce başladı" : geriSayim(c.kalan) + " kaldı") + "</b></p></div>" +
      '<label class="dene">durumu dene <select id="dene">' +
      [["gercek", "gerçek saat"], ["once", "15 dk'dan önce"], ["acik", "sınıf açık"], ["surer", "ders sürüyor"]].map(function (x) { return '<option value="' + x[0] + '"' + (dene === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></label></section>";
  }
  function devamKart() {
    var k = kurs(V.sonIzlenen.kurs), no = siradakiDersNo(k), d = dersler(k)[no - 1];
    var sn = konum(k, d), y = Math.round(sn / d.sure * 100);
    return '<section class="kart devam" aria-labelledby="devam-baslik"><img src="' + k.gorsel + '" alt="" width="720" height="427"><div class="devam-metin"><p class="ust-yazi" id="devam-baslik">Kaldığın yerden</p><h2>' + d.ad + '</h2><p class="soluk">' + k.ad + "</p>" +
      '<div class="devam-cubuk">' + cubuk(y, "Ders") + '<span class="sayi">' + saatYazi(sn) + " / " + saatYazi(d.sure) + '</span></div></div><a class="dugme yesil kucuk" href="#/kurs/' + k.id + "/" + no + '?oynat=1">' + ik("oynat") + "Devam et</a></section>";
  }
  function bugun() {
    var s = new Date(), h = s.getHours();
    var selam = h < 5 ? "İyi geceler" : h < 12 ? "Günaydın" : h < 18 ? "İyi günler" : "İyi akşamlar";
    var temel = kurs("temel-2027"), sonDers = dersler(temel)[siradakiDersNo(temel) - 1];
    var yap = [
      ["ders", sonDers.ad, konum(temel, sonDers) ? "Yarım kalan ders · " + sureYazi((sonDers.sure - konum(temel, sonDers)) / 60) + " kaldı" : "İzlenmemiş ders · " + sureYazi(sonDers.sure / 60), "#/kurs/temel-2027/" + sonDers.no],
      ["pdf", "12. Ders ödevi · Örnek cümle çevirileri", "Yeni PDF · 3 sayfa", "#/kurs/temel-2027/12?s=materyal&pdf=2"],
      ["sinav", "20. e-YÖKDİL Sağlık Denemesi", depo("sinav20") && depo("sinav20").bitti ? "Çözüldü · sonucu gör" : "Çözülmemiş deneme", depo("sinav20") && depo("sinav20").bitti ? "#/sonuc/20" : "#/sinavlar"],
      ["pdf", "Simple Past Tense · Ders notu", "PDF · 6 sayfa", "#/kurs/temel-2027/12?s=materyal&pdf=0"]
    ];
    var aktif = V.kurslar.filter(function (k) { var x = durum(k); return k.kredi && x.n && x.n < x.t && k.erisim; });
    function sira(k) { return gunFarki(k.erisim, s) <= 14 ? 0 : k.kredi <= 3000 ? 1 : k.id === "temel-2027" ? 2 : 3; }
    aktif.sort(function (a, b) { return sira(a) - sira(b); });
    var erisimSatir = aktif.slice(0, 3).map(function (k, i) {
      var f = gunFarki(k.erisim, s), uy = f <= 14;
      return '<li class="' + (uy ? "uyarili" : "") + '"><a href="#/kurs/' + k.id + '"><b>' + k.ad + "</b></a>" +
        '<p><span class="eb">Erişim</span><span class="sayi">' + (i === 0 ? '<span class="iz" data-iz="alt">' + tarih(k.erisim) + "</span>" : tarih(k.erisim)) + "'" + yonelme(k.erisim) + " kadar" + (uy ? ' <span class="cip uyari">' + f + " gün kaldı</span>" : "") + "</span></p>" +
        '<p><span class="eb">İzleme kredisi</span><span class="sayi">' + sureYazi(k.kredi) + (k.kredi <= 600 ? ' <span class="cip uyari">azaldı</span>' : "") + "</span></p></li>";
    }).join("");
    return '<div class="sayfa bugun"><header class="sayfa-bas"><p class="tarih sayi">' + uzunTarih(s) + "</p><h1>" + selam + ", Demo</h1></header>" +
      '<div class="iki-sutun"><div class="ana-sutun">' + '<div id="canli-yuva">' + canliKart() + "</div>" + devamKart() +
      '<section class="kart ic">' + kartBas("Bu hafta", '<a class="kart-link" href="#/canli">Canlı dersler</a>') + '<div id="hafta-yuva">' + haftaSeridi() + "</div></section></div>" +
      '<div class="yan-sutun"><section class="kart ic">' + kartBas("Yapılacaklar") + '<ul class="duz-liste">' + yap.map(function (y) {
        return '<li><a class="satir" href="' + y[3] + '"><span class="simge-kutu">' + ik(y[0]) + '</span><span class="satir-ana"><b>' + y[1] + "</b><small>" + y[2] + "</small></span>" + ik("ok") + "</a></li>";
      }).join("") + "</ul></section>" +
      '<section class="kart ic erisim">' + kartBas("Erişim ve kredi", '<a class="kart-link" href="#/yardim">Fark ne?</a>') + "<ul>" + erisimSatir + '</ul><p class="dipnot">Kredi yalnız video izledikçe azalır, takvimle ilgisi yoktur. Erişim tarihi ise o gün dolar.</p></section>' +
      '<section class="kart ic">' + kartBas("Duyurular", '<button class="kart-link" data-eylem="duyuru">Tümü</button>') + duyuruListe(2) + "</section>" +
      '<a class="yardim-kisa" href="tel:+903129118900">' + ik("telefon") + '<span><small>Yardım için büro hattı</small><b class="sayi">0312 911 89 00</b></span></a></div></div></div>';
  }
  /* tarihin okunuşuna göre yönelme eki (yılın son sözcüğü belirler) */
  function yonelme(d) {
    var y = d.getFullYear(), bir = y % 10, on = y % 100;
    var B = ["", "e", "ye", "e", "e", "e", "ya", "ye", "e", "a"];
    var O = { 0: "e", 10: "a", 20: "ye", 30: "a", 40: "a", 50: "ye", 60: "a", 70: "e", 80: "e", 90: "a" };
    return bir ? B[bir] : O[on];
  }

  /* ---------- Derslerim ---------- */
  var suz = "hepsi", aramaMetni = "";
  var SUZ = [["hepsi", "Hepsi"], ["devam", "Devam edenler"], ["canli", "Canlı dersi olanlar"], ["bitti", "Tamamlananlar"]];
  function gorunum() { return depo("gorunum") || (telefon.matches ? "liste" : "izgara"); }
  function suzulen() {
    return V.kurslar.filter(function (k) {
      var x = durum(k);
      if (aramaMetni && kucult(k.ad).indexOf(kucult(aramaMetni)) < 0) return false;
      if (suz === "devam") return x.n > 0 && x.n < x.t;
      if (suz === "canli") return k.canli;
      if (suz === "bitti") return x.n === x.t;
      return true;
    });
  }
  function kursKart(k, liste) {
    var x = durum(k), meta = k.bolumSayisi + "\u00a0bölüm · " + k.dersSayisi + "\u00a0ders";
    var canli = k.canli ? '<span class="cip canli">Canlı ders</span>' : "";
    var er = k.erisim ? '<span class="erisim-yazi sayi">Erişim: ' + tarih(k.erisim) + "</span>" : "";
    var sinif = "kurs " + (k.raf === "donem" && k.seviye ? "seritli s-" + k.seviye : "");
    if (liste) {
      return '<li><a class="' + sinif + ' kurs-satir" href="#/kurs/' + k.id + '"><img src="' + k.gorsel + '" alt="" width="720" height="427" loading="lazy"><span class="kurs-ad"><h3>' + k.ad + '</h3><span class="kurs-meta">' + [hocaYazi(k), meta].filter(Boolean).join(" · ") + "</span></span>" +
        '<span class="kurs-il">' + cubuk(x.yuzde) + '<span class="sayi">' + ilerlemeYazi(k) + '</span></span><span class="kurs-son">' + seviyeCip(k) + canli + er + "</span></a></li>";
    }
    return '<li><a class="' + sinif + ' kurs-kart" href="#/kurs/' + k.id + '"><img src="' + k.gorsel + '" alt="" width="720" height="427" loading="lazy"><span class="kurs-govde"><span class="cipler">' + seviyeCip(k) + canli + "</span><h3>" + k.ad + "</h3>" +
      '<span class="kurs-meta">' + [hocaYazi(k), meta].filter(Boolean).join(" · ") + "</span>" +
      '<span class="kurs-alt">' + cubuk(x.yuzde) + '<span class="kurs-sayim sayi"><b>' + x.n + " / " + x.t + " ders</b><span>" + ilerlemeYazi(k) + "</span></span>" + er + "</span></span></a></li>";
  }
  function raflar() {
    var liste = gorunum() === "liste", sec = suzulen();
    if (!sec.length) return bosDurum("ara", "Bu süzgeçte kurs yok", "Aramayı kısalt ya da süzgeci kaldır.", '<button class="dugme ikincil kucuk" data-eylem="suz-temizle">Süzgeci temizle</button>');
    return V.raflar.map(function (r) {
      var x = sec.filter(function (k) { return k.raf === r[0]; });
      if (!x.length) return "";
      return '<section class="raf"><h2>' + r[1] + ' <span class="adet sayi">' + x.length + '</span></h2><ul class="' + (liste ? "kurs-liste" : "kurs-izgara") + '">' + x.map(function (k) { return kursKart(k, liste); }).join("") + "</ul></section>";
    }).join("");
  }
  function suzCipleri() {
    return SUZ.map(function (s) { return '<button class="suz-cip" data-suz="' + s[0] + '" aria-pressed="' + (suz === s[0]) + '"><span>' + s[1] + "</span></button>"; }).join("");
  }
  function derslerim() {
    var g = gorunum();
    return '<div class="sayfa"><header class="sayfa-bas"><h1>Derslerim</h1><p class="soluk">' + V.kurslar.length + " kurs, beş rafta</p></header>" +
      '<div class="arac-cubugu"><div class="suz-grup" role="group" aria-label="Süzgeç">' + suzCipleri() + "</div>" +
      '<button class="suz-ac" data-eylem="suz">' + ik("suz") + '<span id="suz-ad">' + (suz === "hepsi" ? "Süz" : SUZ.filter(function (s) { return s[0] === suz; })[0][1]) + "</span></button>" +
      '<label class="ara-kutu kucuk-kutu">' + ik("ara") + '<span class="gorunmez">Kurs adıyla ara</span><input type="search" id="kurs-ara" placeholder="Kurs adıyla ara" value="' + esc(aramaMetni) + '" autocomplete="off"></label>' +
      '<div class="gorunum" role="group" aria-label="Görünüm"><button data-gorunum="izgara" aria-pressed="' + (g === "izgara") + '" aria-label="Izgara görünümü">' + ik("izgara") + '</button><button data-gorunum="liste" aria-pressed="' + (g === "liste") + '" aria-label="Liste görünümü">' + ik("liste") + "</button></div></div>" +
      '<div id="raflar">' + raflar() + "</div></div>";
  }
  function raflariTazele() {
    q("#raflar").innerHTML = raflar();
    qa("[data-suz]", icerik).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.suz === suz); });
    qa("[data-gorunum]", icerik).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.gorunum === gorunum()); });
    q("#suz-ad").textContent = suz === "hepsi" ? "Süz" : SUZ.filter(function (s) { return s[0] === suz; })[0][1];
  }

  /* ---------- Kurs ve oynatıcı ---------- */
  var P = null; /* açık oynatıcı durumu */
  var konumlar = depo("konum") || {};
  function konum(k, d) {
    var a = k.id + "/" + d.no;
    if (a in konumlar) return konumlar[a];
    return k.id === V.sonIzlenen.kurs && d.no === V.sonIzlenen.ders ? V.sonIzlenen.saniye : 0;
  }
  var indirmeler = depo("indirmeler") || [{ kurs: "temel-2027", ders: 11, son: +V.gunSonra(5) }];
  function indirildi(k, no) { return indirmeler.some(function (i) { return i.kurs === k.id && i.ders === no; }); }

  function dersListesi(k, no) {
    return bolumler(k).map(function (b) {
      var acik = b.dersler.some(function (d) { return d.no === no; });
      var bit = b.dersler.filter(function (d) { return bitti(k, d.no); }).length;
      var sure = b.dersler.reduce(function (a, d) { return a + d.sure; }, 0) / 60;
      return "<details" + (acik ? " open" : "") + "><summary><span><b>" + b.ad + '</b><small class="sayi">' + bit + " / " + b.dersler.length + " ders · " + sureYazi(sure) + "</small></span>" + ik("asagi") + "</summary><ol>" +
        b.dersler.map(function (d) {
          return '<li><a class="ders-satir' + (d.no === no ? " etkin" : "") + '" href="#/kurs/' + k.id + "/" + d.no + '"' + (d.no === no ? ' aria-current="true"' : "") + ' data-ders="' + d.no + '"><span class="ders-no sayi">' + d.no + '</span><span class="satir-ana"><b>' + d.ad + '</b><small class="sayi">' + sureYazi(d.sure / 60) + (d.materyal ? " · +" + d.materyal + " materyal" : "") + '</small></span><span class="tik-yeri">' + (bitti(k, d.no) ? TIK + '<span class="gorunmez">izlendi</span>' : "") + "</span></a></li>";
        }).join("") + "</ol></details>";
    }).join("");
  }
  var SEKME = [["analiz", "Ders analizi"], ["materyal", "Materyaller"], ["not", "Notlarım"], ["sohbet", "Sohbet kaydı"]];
  function kursSayfa(id, no, par) {
    var k = kurs(id);
    if (!k) return yok();
    var liste = dersler(k);
    no = +no || siradakiDersNo(k);
    var d = liste[no - 1];
    if (!d) return yok();
    var onceki = P && P.k.id === id && P.d.no === no ? P : null;
    durdur();
    P = onceki || { k: k, d: d, sn: konum(k, d), hiz: 1, alt: "kapali", oynar: false, alternatif: false, hata: false };
    if (P.sn >= d.sure) P.sn = 0;
    P.sekme = SEKME.some(function (x) { return x[0] === par.s; }) ? par.s : "analiz"; P.pdf = par.pdf !== undefined ? +par.pdf : null; P.at = "ozet";
    if (P.sekme === "sohbet" && !d.canliKayit) P.sekme = "analiz";
    P.hata = par.hata === "1";
    var x = durum(k);
    return '<div class="sayfa kurs-sayfa"><nav class="kirinti" aria-label="Konum"><a href="#/dersler">' + ik("geri") + "Derslerim</a></nav>" +
      '<header class="kurs-bas"><h1>' + k.ad + '</h1><p class="soluk sayi">' + [hocaYazi(k), x.n + " / " + x.t + " ders", ilerlemeYazi(k)].filter(Boolean).join(" · ") + "</p></header>" +
      '<div class="kurs-duzen"><div class="oynatici-sutun"><div class="oynatici" id="oynatici" tabindex="0" role="group" aria-label="Video oynatıcı (örnek)">' + oynaticiIc() + "</div>" +
      '<div class="ders-bas"><div><h2>' + d.ad + '</h2><p class="soluk">' + [hocaYazi(k), sureYazi(d.sure / 60)].filter(Boolean).join(" · ") + ' <span class="cip kaynak" id="kaynak">' + kaynakAdi() + "</span></p></div></div>" +
      '<div id="eylemler">' + eylemler() + "</div>" +
      '<p class="kisayol">Kısayollar: <kbd>Boşluk</kbd> oynat, <kbd>←</kbd> <kbd>→</kbd> 10 sn, <kbd>N</kbd> sonraki ders</p>' +
      '<div class="sekmeler" role="tablist" aria-label="Ders içeriği">' + SEKME.filter(function (s) { return s[0] !== "sohbet" || d.canliKayit; }).map(function (s) {
        return '<button role="tab" id="t-' + s[0] + '" aria-controls="panel" aria-selected="' + (P.sekme === s[0]) + '" tabindex="' + (P.sekme === s[0] ? 0 : -1) + '" data-sekme="' + s[0] + '">' + s[1] + "</button>";
      }).join("") + '</div><div id="panel" class="panel" role="tabpanel" aria-labelledby="t-' + P.sekme + '">' + panelIc() + "</div></div>" +
      '<aside class="ders-listesi kart" aria-label="Ders listesi"><div class="liste-bas"><h2>Dersler</h2><span class="sayi" id="liste-sayim">' + x.n + " / " + x.t + '</span></div><div class="liste-kaydir" id="liste-kaydir">' + dersListesi(k, no) + "</div></aside></div>" +
      '<div class="sira-cubugu"><button class="dugme ikincil kucuk" data-eylem="dersler">' + ik("liste") + 'Dersler <span class="sayi">' + no + "/" + x.t + "</span></button>" +
      (no < x.t ? '<a class="dugme kucuk" href="#/kurs/' + k.id + "/" + (no + 1) + '">Sıradaki ders' + ik("ok") + "</a>" : '<a class="dugme kucuk" href="#/dersler">Derslerime dön</a>') + "</div></div>";
  }
  function kaynakAdi() { return "Kaynak: " + (P.alternatif ? "Alternatif" : "Standart"); }
  function oynaticiIc() {
    if (P.hata) {
      return '<div class="hata">' + ik("uyari") + "<h3>Video açılamadı</h3><p>Standart video kaynağına ulaşılamadı. Kaldığın dakika saklandı.</p><div><button class=\"dugme yesil kucuk\" data-eylem=\"alternatif\">Alternatif kaynağı dene</button><button class=\"dugme ikincil kucuk\" data-eylem=\"yeniden\">Yeniden dene</button></div></div>";
    }
    return '<img src="' + P.k.gorsel + '" alt="" width="720" height="427"><div class="perde-renk"></div><span class="ornek-rozet">Örnek oynatıcı · gerçek video yok</span>' +
      '<p class="altyazi" id="altyazi"' + (P.alt === "kapali" ? " hidden" : "") + ">" + altyaziMetni() + "</p>" +
      '<button class="buyuk-oynat" data-eylem="oynat" aria-label="Oynat"' + (P.oynar ? " hidden" : "") + ">" + ik("oynat") + "</button>" +
      '<div class="kumanda"><div class="zaman-satiri"><span class="sayi" id="z-simdi">' + saatYazi(P.sn) + '</span><input type="range" id="zaman" min="0" max="' + P.d.sure + '" value="' + Math.floor(P.sn) + '" aria-label="Video konumu" style="--y:' + P.sn / P.d.sure * 100 + '%"><span class="sayi">' + saatYazi(P.d.sure) + "</span></div>" +
      '<div class="dugmeler"><button data-eylem="oynat" id="d-oynat" aria-label="' + (P.oynar ? "Duraklat" : "Oynat") + '">' + ik(P.oynar ? "duraklat" : "oynat") + "</button>" +
      '<button data-atla="-10" aria-label="10 saniye geri">' + ik("geri10") + '</button><button data-atla="10" aria-label="10 saniye ileri">' + ik("ileri10") + '</button><span class="bosluk"></span>' +
      '<button class="metinli sayi" data-eylem="hiz" id="d-hiz" aria-label="Oynatma hızı ' + hizYazi() + '">' + hizYazi() + "</button>" +
      '<button class="metinli" data-eylem="altyazi" id="d-alt" aria-label="Altyazı: ' + altAdi() + '" aria-pressed="' + (P.alt !== "kapali") + '">' + altAdi() + "</button>" +
      '<button data-eylem="tam" aria-label="Tam ekran">' + ik("tam") + "</button></div></div>";
  }
  function hizYazi() { return String(P.hiz).replace(".", ",") + "×"; }
  function altAdi() { return P.alt === "kapali" ? "Aa" : P.alt.toUpperCase(); }
  function altyaziMetni() {
    var a = V.altyazi[P.k.id] || [["Bu kurs için örnek altyazı.", "Sample subtitle for this course."]];
    return a[Math.floor(P.sn / 6) % a.length][P.alt === "en" ? 1 : 0];
  }
  function oynaticiCiz() { var o = q("#oynatici"); if (o) o.innerHTML = oynaticiIc(); }
  function zamanTazele() {
    var z = q("#zaman"); if (!z) return;
    z.value = Math.floor(P.sn); z.style.setProperty("--y", P.sn / P.d.sure * 100 + "%");
    q("#z-simdi").textContent = saatYazi(P.sn);
    var a = q("#altyazi"); if (a) a.textContent = altyaziMetni();
  }
  function konumYaz() { if (P) { konumlar[P.k.id + "/" + P.d.no] = Math.floor(P.sn); depo("konum", konumlar); } }
  function durdur() { if (P && P.saat) { clearInterval(P.saat); P.saat = null; } if (P && P.oynar) { P.oynar = false; konumYaz(); } }
  function oynatDurdur() {
    if (!P || P.hata) return;
    var odak = document.activeElement && document.activeElement.dataset.eylem === "oynat";
    if (P.oynar) durdur();
    else {
      P.oynar = true;
      P.saat = setInterval(function () {
        P.sn = Math.min(P.d.sure, P.sn + P.hiz * 0.5); zamanTazele();
        if (P.sn >= P.d.sure) { durdur(); oynaticiCiz(); }
      }, 500);
    }
    oynaticiCiz();
    if (odak) q("#d-oynat").focus({ preventScroll: true });
  }
  function atla(n) { if (!P || P.hata) return; P.sn = Math.max(0, Math.min(P.d.sure, P.sn + n)); zamanTazele(); konumYaz(); }
  function eylemler() {
    var k = P.k, no = P.d.no, b = bitti(k, no), son = dersler(k).length, ind = indirildi(k, no);
    return '<div class="eylem-satiri"><button class="dugme kucuk ' + (b ? "ikincil isaretli" : "") + '" data-eylem="tamamla" aria-pressed="' + b + '">' + (b ? TIK + "Tamamlandı" : "Tamamlandı olarak işaretle") + "</button>" +
      '<button class="dugme ikincil kucuk" data-eylem="indir">' + ik("indir") + (ind ? "İndirildi" : 'İndir <span class="hak sayi">' + Math.max(0, 4 - indirmeler.length) + " hak</span>") + "</button>" +
      '<span class="onceki-sonraki">' + (no > 1 ? '<a class="dugme ikincil kucuk" href="#/kurs/' + k.id + "/" + (no - 1) + '">' + ik("geri") + "Önceki</a>" : "") +
      (no < son ? '<a class="dugme ikincil kucuk" href="#/kurs/' + k.id + "/" + (no + 1) + '">Sonraki' + ik("ok") + "</a>" : "") + "</span></div>" +
      '<button class="sorun-link" data-eylem="alternatif">' + (P.alternatif ? "Standart kaynağa dön" : "Video açılmıyor mu? <u>Alternatif kaynağı dene</u>") + "</button>";
  }
  function analizVeri() { return V.analiz[P.k.id + "/" + P.d.no]; }
  var quiz = {};
  function panelIc() {
    var k = P.k, d = P.d, a = analizVeri(), anahtar = k.id + "/" + d.no;
    if (P.sekme === "analiz") {
      if (!a) return bosDurum("ders", "Bu derste örnek analiz yok", "Tasarım denemesinde ders analizi iki derste dolduruldu.", '<a class="dugme ikincil kucuk" href="#/kurs/temel-2027/12">Temel · 12. Ders</a><a class="dugme ikincil kucuk" href="#/kurs/word-up/1">Word Up · Adjective Test 1</a>');
      var AT = [["ozet", "Özet"], ["kelime", "Kelimeler"], ["konu", "Konular"], ["gramer", "Dilbilgisi"], ["ornek", "Örnekler"]];
      var g = "";
      if (P.at === "ozet") g = '<p class="okuma">' + a.ozet + "</p>" + (a.kurallar.length ? '<h3>Tahtadaki sloganlar</h3><ol class="sloganlar">' + a.kurallar.map(function (r) { return "<li><b>" + r[0] + "</b><span" + (/^(The|Until) /.test(r[1]) ? ' lang="en"' : "") + ">" + r[1] + "</span></li>"; }).join("") + "</ol>" : "");
      if (P.at === "kelime") g = '<p class="soluk">Kartı çevirmek için dokun.</p><div class="kelime-kartlari">' + a.kelimeler.map(function (w) {
        return '<button class="kelime" aria-pressed="false" data-kelime><span class="on" lang="en">' + w[0] + '</span><span class="arka"><b>' + w[1] + '</b><small>eş anlamlı: <span lang="en">' + w[2] + "</span></small></span></button>";
      }).join("") + "</div>";
      if (P.at === "konu") g = '<ol class="konular">' + a.konular.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>";
      if (P.at === "gramer") g = '<dl class="gramer">' + a.dilbilgisi.map(function (x) { return "<div><dt>" + x[0] + "<small>" + x[1] + '</small></dt><dd lang="en">' + x[2] + "</dd></div>"; }).join("") + "</dl>";
      if (P.at === "ornek") g = '<ul class="ornekler">' + a.ornekler.map(function (x) { return '<li><p lang="en">' + x[0] + "</p><p>" + x[1] + "</p></li>"; }).join("") + "</ul>";
      return '<div class="alt-sekmeler" role="group" aria-label="Analiz bölümleri">' + AT.map(function (x) { return '<button class="suz-cip" data-at="' + x[0] + '" aria-pressed="' + (P.at === x[0]) + '"><span>' + x[1] + "</span></button>"; }).join("") + '</div><div class="analiz-govde">' + g + '</div><div id="quiz">' + quizIc() + "</div>";
    }
    if (P.sekme === "materyal") {
      var m = V.materyaller[anahtar] || (d.materyal ? Array.apply(null, Array(d.materyal)).map(function (_, i) { return [d.ad + " · Materyal " + (i + 1), 2 + i]; }) : []);
      if (!m.length) return bosDurum("pdf", "Bu derste materyal yok", "Materyali olan dersler listede “+ materyal” yazısıyla görünür.", '<button class="dugme ikincil kucuk" data-eylem="dersler">Ders listesini aç</button>');
      if (P.pdf !== null && m[P.pdf]) return pdfOnizleme(m[P.pdf]);
      return '<ul class="duz-liste pdf-liste">' + m.map(function (x, i) {
        return '<li><button class="satir" data-pdf="' + i + '"><span class="simge-kutu">' + ik("pdf") + '</span><span class="satir-ana"><b>' + x[0] + '</b><small class="sayi">PDF · ' + x[1] + ' sayfa</small></span><span class="ac">Aç</span></button><button class="sim-dugme" data-eylem="pdf-indir" aria-label="İndir: ' + esc(x[0]) + '">' + ik("indir") + "</button></li>";
      }).join("") + "</ul>";
    }
    if (P.sekme === "not") {
      var notlar = (depo("notlar") || {})[anahtar] || [];
      return '<form class="not-form" id="not-form"><label for="not-giris">Bu dakikaya not</label><textarea id="not-giris" rows="2" maxlength="600" placeholder="Örnek: since yapısını tekrar et"></textarea><div><button class="dugme kucuk" type="submit">Notu ekle</button><small class="soluk">Notlar yalnız bu tarayıcıda saklanır.</small></div></form>' +
        (notlar.length ? '<ul class="notlar">' + notlar.map(function (n, i) { return '<li><button class="damga sayi" data-git-sn="' + n[0] + '" aria-label="Videoda ' + saatYazi(n[0]) + ' anına git">' + saatYazi(n[0]) + "</button><p>" + esc(n[1]) + '</p><button class="sim-dugme" data-not-sil="' + i + '" aria-label="Notu sil">' + ik("sil") + "</button></li>"; }).join("") + "</ul>" : '<p class="soluk not-bos">Henüz not yok. Videoyu durdurup yazdığın not, o dakikayla birlikte saklanır.</p>');
    }
    return '<p class="soluk">Canlı dersin sohbet kaydı (örnek). Zamana dokununca video o ana gider.</p><ul class="notlar sohbet">' + V.sohbet.map(function (s) {
      var p = s[0].split("."), sn = +p[0] * 60 + +p[1];
      return '<li class="' + (s[1] === "Hoca" ? "hoca" : "") + '"><button class="damga sayi" data-git-sn="' + sn + '" aria-label="Videoda ' + s[0] + ' anına git">' + s[0] + "</button><p><b>" + s[1] + "</b> " + s[2] + "</p></li>";
    }).join("") + "</ul>";
  }
  function quizIc() {
    var a = analizVeri(), anahtar = P.k.id + "/" + P.d.no, z = quiz[anahtar];
    if (!z) return '<div class="quiz-davet"><div><h3>Bilgini test et</h3><p class="soluk">3 soru, süre yok.</p></div><button class="dugme kucuk" data-eylem="quiz">Teste başla</button></div>';
    if (z.i >= a.quiz.length) return '<div class="quiz-davet"><div><h3 class="sayi">' + z.dogru + " / " + a.quiz.length + ' doğru</h3><p class="soluk">Kaçırdığın kuralı özetteki sloganlardan tekrar edebilirsin.</p></div><button class="dugme ikincil kucuk" data-eylem="quiz">Yeniden çöz</button></div>';
    var s = a.quiz[z.i], c = z.secim !== null;
    return '<div class="quiz"><p class="soluk sayi">Soru ' + (z.i + 1) + " / " + a.quiz.length + '</p><p class="soru" lang="en">' + s.s + '</p><div class="secenekler">' + s.o.map(function (o, i) {
      var sinif = c ? (i === s.d ? "dogru" : i === z.secim ? "yanlis" : "") : "";
      return '<button class="secenek ' + sinif + '" data-quiz="' + i + '"' + (c ? " disabled" : "") + "><b>" + "ABCDE"[i] + '</b><span lang="en">' + o + "</span>" + (c && i === s.d ? "<em>Doğru cevap</em>" : c && i === z.secim ? "<em>Senin cevabın</em>" : "") + "</button>";
    }).join("") + "</div>" + (c ? '<div class="gerekce" role="status"><p><b>' + (z.secim === s.d ? "Doğru." : "Olmadı.") + "</b> " + s.g + '</p><button class="dugme kucuk" data-eylem="quiz-ileri">' + (z.i + 1 < a.quiz.length ? "Sonraki soru" : "Sonucu gör") + "</button></div>" : "") + "</div>";
  }
  function pdfOnizleme(x) {
    var a = analizVeri(), govde;
    if (a && P.pdf === 1 && P.k.id === "temel-2027") govde = '<h4>Düzensiz fiiller</h4><table><tr><th>V1</th><th>V2</th><th>Anlamı</th></tr><tr><td>begin</td><td>began</td><td>başlamak</td></tr><tr><td>find</td><td>found</td><td>bulmak</td></tr><tr><td>rise</td><td>rose</td><td>yükselmek</td></tr><tr><td>take</td><td>took</td><td>almak</td></tr><tr><td>write</td><td>wrote</td><td>yazmak</td></tr></table>';
    else if (a) govde = "<h4>" + x[0] + '</h4><ol>' + a.ornekler.map(function (o) { return '<li><p lang="en">' + o[0] + "</p><p>" + o[1] + "</p></li>"; }).join("") + "</ol>";
    else govde = "<h4>" + x[0] + '</h4><div class="cizgiler"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
    return '<div class="pdf-onizleme"><div class="pdf-bas"><button class="dugme ikincil kucuk" data-eylem="derse-don">' + ik("geri") + 'Derse dön</button><button class="dugme kucuk" data-eylem="pdf-indir">' + ik("indir") + "İndir</button></div>" +
      '<div class="pdf-zemin"><article class="pdf-sayfa"><span class="filigran" aria-hidden="true">Demo Öğrenci</span>' + govde + '<footer class="sayi">1 / ' + x[1] + "</footer></article></div></div>";
  }
  function panelTazele() {
    var p = q("#panel"); if (!p) return;
    p.innerHTML = panelIc(); p.setAttribute("aria-labelledby", "t-" + P.sekme);
    qa("[data-sekme]").forEach(function (b) { var s = b.dataset.sekme === P.sekme; b.setAttribute("aria-selected", s); b.tabIndex = s ? 0 : -1; });
  }
  function sekmeAc(s, pdf) {
    P.sekme = s; P.pdf = pdf === undefined ? null : pdf;
    history.replaceState(null, "", "#/kurs/" + P.k.id + "/" + P.d.no + (s === "analiz" ? "" : "?s=" + s + (P.pdf !== null ? "&pdf=" + P.pdf : "")));
    panelTazele();
  }
  function tamamla() {
    var a = P.k.id + "/" + P.d.no, yeni = !bitti(P.k, P.d.no);
    tamam[a] = yeni; depo("tamam", tamam);
    q("#eylemler").innerHTML = eylemler();
    var satir = q('#liste-kaydir [data-ders="' + P.d.no + '"] .tik-yeri');
    var x = durum(P.k);
    if (satir) satir.innerHTML = yeni ? TIK.replace('class="tik"', 'class="tik yeni"') + '<span class="gorunmez">izlendi</span>' : "";
    q("#liste-sayim").textContent = x.n + " / " + x.t;
    q(".kurs-bas p").textContent = [hocaYazi(P.k), x.n + " / " + x.t + " ders", ilerlemeYazi(P.k)].filter(Boolean).join(" · ");
    q('[data-eylem="tamamla"]').focus({ preventScroll: true });
    bildir(yeni ? "Ders tamamlandı olarak işaretlendi." : "İşaret kaldırıldı.");
  }

  /* ---------- Canlı dersler ---------- */
  function canliSayfa() {
    var s = new Date(), h = hafta(), haftaSonu = new Date(h[6]); haftaSonu.setHours(23, 59);
    var tum = oturumlar(V.gunSonra(-9), V.gunSonra(16));
    var gecmis = tum.filter(function (o) { return o.bitis <= s; }).reverse();
    var gelecek = tum.filter(function (o) { return o.bitis > s; });
    var sira = siradaki();
    /* geçmiş kayıtlar: programın son ders numarasından geriye */
    var sayac = {};
    function satir(o, eski) {
      var no = null;
      if (eski) { var i = sayac[o.p.kurs] || 0; sayac[o.p.kurs] = i + 1; no = Math.max(1, o.p.ilkDers - i); }
      var c = !eski && +o.t === +sira.t ? canliDurum(o) : null;
      var sag = eski ? '<a class="dugme ikincil kucuk" href="#/kurs/' + o.k.id + "/" + no + '">' + ik("oynat") + "Kaydı izle</a>" :
        c && c.tur !== "once" ? '<button class="dugme yesil kucuk" data-eylem="katil">Derse katıl</button>' :
        '<span class="durum-hap">' + (c ? "Sıradaki · " : "") + "15 dk kala açılır</span>";
      return '<li class="oturum kart duz ' + (o.k.seviye ? "seritli s-" + o.k.seviye : "") + '"><div class="ot-tarih"><b class="sayi">' + o.t.getDate() + "</b><small>" + AY[o.t.getMonth()] + "<br>" + GUN[o.t.getDay()] + '</small></div><div class="ot-ana"><h3>' + (o.p.ad === "Cuma Okuma" ? "Cuma Okuma · " : "") + o.k.ad + (no ? " · " + no + ". Ders" : "") + '</h3><p class="sayi"><span class="ot-saat">' + iki(o.t.getHours()) + "." + iki(o.t.getMinutes()) + "</span> · " + sureMetni(o.p.dk) + (hocaYazi(o.k) ? " · " + hocaYazi(o.k) : "") + "</p></div>" + sag + "</li>";
    }
    function grup(ad, l, eski) {
      if (!l.length) return ad === "Bugün" ? '<section class="grup"><h2>Bugün</h2><p class="soluk">Bugün canlı ders yok.</p></section>' : "";
      return '<section class="grup"><h2>' + ad + '</h2><ul class="oturumlar">' + l.map(function (o) { return satir(o, eski); }).join("") + "</ul></section>";
    }
    var bug = gelecek.filter(function (o) { return gunFarki(o.t, s) === 0; });
    var buHafta = gelecek.filter(function (o) { return gunFarki(o.t, s) > 0 && o.t <= haftaSonu; });
    var sonra = gelecek.filter(function (o) { return o.t > haftaSonu; }).slice(0, 4);
    return '<div class="sayfa dar"><header class="sayfa-bas"><h1>Canlı dersler</h1><p class="soluk">Sınıf, ders saatinden 15 dakika önce açılır.</p></header>' +
      '<section class="kart ic" id="hafta-yuva">' + haftaSeridi() + "</section>" + grup("Bugün", bug) + grup("Bu hafta", buHafta) + grup("Gelecek", sonra) + grup("Geçmiş dersler", gecmis.slice(0, 4), true) + "</div>";
  }

  /* ---------- Sınavlar ---------- */
  function sinavDurum() { return depo("sinav20") || { cevap: [null, null, null, null, null], isaret: [], i: 0, kalan: 10 * 60, bitti: false }; }
  function sinavlar() {
    var z = sinavDurum(), basladi = z.cevap.some(function (c) { return c !== null; }) || z.kalan < 600;
    var bekleyen = z.bitti ? '<p class="soluk">Bekleyen denemen yok. 20. denemenin sonucu aşağıda.</p>' :
      '<div class="kart bekleyen"><div><p class="ust-yazi">Açık</p><h3>20. e-YÖKDİL Sağlık Denemesi</h3><p class="soluk">Bu denemede 5 soruluk özgün bir örnek çözülür · 10 dakika</p></div><a class="dugme" href="#/sinav/20">' + (basladi ? "Sınava devam et" : "Sınava başla") + ik("ok", "ok") + "</a></div>";
    var liste = (z.bitti ? ["20"] : []).concat(["19", "18", "17"]).map(function (n) {
      var r = n === "20" ? miniSonuc(z) : V.sonuclar[n];
      return '<li><a class="satir" href="#/sonuc/' + n + '"><span class="simge-kutu">' + ik("sinav") + '</span><span class="satir-ana"><b>' + n + '. e-YÖKDİL Sağlık Denemesi</b><small class="sayi">' + tarih(V.gunSonra(r.gun)) + " · " + r.d + " doğru, " + r.y + " yanlış, " + r.b + ' boş</small></span><span class="net-kisa sayi">' + r.d + "<small>net</small></span>" + ik("ok") + "</a></li>";
    }).join("");
    return '<div class="sayfa dar"><header class="sayfa-bas"><h1>Sınavlar</h1></header><section class="grup"><h2>Bekleyenler</h2>' + bekleyen + "</section>" +
      '<section class="grup"><h2>Sonuçlar <span class="cip ornek">örnek veri</span></h2><div class="kart ic"><ul class="duz-liste">' + liste + "</ul></div></section></div>";
  }
  var sinavSaat = null;
  function sinavSayfa(id) {
    if (id !== "20") return id in V.sonuclar ? sonucSayfa(id) : yok();
    var z = sinavDurum();
    if (z.bitti) return sonucSayfa("20");
    return '<div class="sayfa sinav"><div class="sinav-ust"><a class="sim-dugme" href="#/sinavlar" aria-label="Sınavdan çık, cevaplar saklanır">' + ik("kapat") + '</a><h1>20. e-YÖKDİL Sağlık Denemesi <small>5 soruluk örnek</small></h1><p class="sure sayi" role="timer" aria-label="Kalan süre">' + ik("saat") + '<span id="sure">' + saatYazi(z.kalan) + '</span></p></div><div class="sinav-duzen"><div id="soru-alani">' + soruIc(z) + '</div><aside class="kart ic gezgin-kart" id="gezgin">' + gezgin(z) + "</aside></div></div>";
  }
  function soruIc(z) {
    var s = V.miniSinav[z.i];
    return '<article class="kart soru-kart"><p class="ust-yazi">Soru ' + (z.i + 1) + " · " + s.tip + '</p><p class="soru" lang="' + (s.tip === "Çeviri" ? "tr" : "en") + '">' + s.s + '</p><div class="secenekler" role="group" aria-label="Seçenekler">' + s.o.map(function (o, i) {
      return '<button class="secenek" data-cevap="' + i + '" aria-pressed="' + (z.cevap[z.i] === i) + '"><b>' + "ABCDE"[i] + '</b><span lang="en">' + o + "</span></button>";
    }).join("") + '</div></article><div class="sinav-cubuk"><button class="dugme ikincil kucuk" data-eylem="isaretle" aria-pressed="' + (z.isaret.indexOf(z.i) >= 0) + '">' + ik("bayrak") + '<span>İşaretle</span></button><button class="dugme ikincil kucuk sayac-dugme sayi" data-eylem="gezgin" aria-label="Soru gezginini aç">' + (z.i + 1) + ' / 5</button><button class="dugme ikincil kucuk" data-eylem="bos">Boş geç</button>' +
      (z.i < 4 ? '<button class="dugme kucuk" data-eylem="soru-ileri">Sonraki</button>' : '<button class="dugme kucuk" data-eylem="bitir">Bitir</button>') + "</div>";
  }
  function gezgin(z) {
    return '<h2>Sorular</h2><div class="kare-izgara">' + z.cevap.map(function (c, i) {
      var is = z.isaret.indexOf(i) >= 0;
      return '<button class="kare ' + (c !== null ? "cevapli " : "") + (is ? "isaretli" : "") + '" data-soru="' + i + '"' + (i === z.i ? ' aria-current="step"' : "") + ' aria-label="Soru ' + (i + 1) + ", " + (c !== null ? "cevaplı" : "boş") + (is ? ", işaretli" : "") + '">' + (i + 1) + "</button>";
    }).join("") + '</div><p class="kare-aciklama"><span><i class="kare"></i>Boş</span><span><i class="kare cevapli"></i>Cevaplı</span><span><i class="kare isaretli"></i>İşaretli</span></p><button class="dugme ikincil kucuk tam-en" data-eylem="bitir">Sınavı bitir</button>';
  }
  function sinavTazele(z) {
    depo("sinav20", z);
    q("#soru-alani").innerHTML = soruIc(z); q("#gezgin").innerHTML = gezgin(z);
  }
  function sinavSayacBasla() {
    clearInterval(sinavSaat);
    sinavSaat = setInterval(function () {
      var e = q("#sure"); if (!e) { clearInterval(sinavSaat); return; }
      var z = sinavDurum(); z.kalan = Math.max(0, z.kalan - 1); depo("sinav20", z); e.textContent = saatYazi(z.kalan);
      if (!z.kalan) sinavBitir();
    }, 1000);
  }
  function sinavBitir() {
    var z = sinavDurum(); z.bitti = true; depo("sinav20", z); clearInterval(sinavSaat); katmanKapat(true);
    location.hash = "#/sonuc/20";
  }
  function bitirSor() {
    var z = sinavDurum(), bos = z.cevap.filter(function (c) { return c === null; }).length;
    katmanAc("onay", "Sınavı bitir", "<p>" + (bos ? bos + " soru boş. " : "Tüm sorular cevaplı. ") + (z.isaret.length ? z.isaret.length + " soru işaretli. " : "") + 'Bitirdikten sonra cevaplar değiştirilemez.</p><div class="onay-dugmeler"><button class="dugme ikincil kucuk" data-kapat>Sınava dön</button><button class="dugme kucuk" data-eylem="bitir-onay">Bitir ve sonucu gör</button></div>');
  }
  function miniSonuc(z) {
    var d = 0, y = 0, b = 0;
    V.miniSinav.forEach(function (s, i) { if (z.cevap[i] === null) b++; else if (z.cevap[i] === s.d) d++; else y++; });
    return { gun: 0, d: d, y: y, b: b };
  }
  function sonucSayfa(n) {
    var mini = n === "20", z = sinavDurum();
    if (mini && !z.bitti) return '<div class="sayfa dar">' + bosDurum("sinav", "Bu denemeyi henüz bitirmedin", "Sonuç özeti sınavı bitirdiğinde burada görünür.", '<a class="dugme" href="#/sinav/20">Sınava git</a>') + "</div>";
    var r = mini ? miniSonuc(z) : V.sonuclar[n];
    if (!r) return yok();
    var toplam = r.d + r.y + r.b;
    var tipler = mini ? V.miniSinav.map(function (s, i) { return [s.tip, z.cevap[i] === s.d ? 1 : 0, 1]; }) : V.tipler.map(function (t, i) { return [t[0], r.tip[i], t[1]]; });
    var yanlis;
    if (mini) {
      yanlis = V.miniSinav.map(function (s, i) {
        if (z.cevap[i] === s.d) return "";
        return '<li><details><summary><span class="kare ' + (z.cevap[i] === null ? "" : "yanlis") + '">' + (i + 1) + '</span><span class="satir-ana"><b>' + s.tip + "</b><small>" + (z.cevap[i] === null ? "Boş" : "Cevabın " + "ABCDE"[z.cevap[i]]) + " · Doğrusu " + "ABCDE"[s.d] + "</small></span>" + ik("asagi") + '</summary><div class="cozum"><p lang="' + (s.tip === "Çeviri" ? "tr" : "en") + '">' + s.s + '</p><p lang="en"><b>' + "ABCDE"[s.d] + ")</b> " + s.o[s.d] + "</p><p>" + s.g + "</p></div></details></li>";
      }).join("");
      if (!yanlis) yanlis = '<li><p class="soluk">Yanlışın ve boşun yok.</p></li>';
    } else {
      yanlis = r.yanlis.map(function (y) {
        return '<li><button class="satir" data-eylem="video-cozum"><span class="kare yanlis">' + y[0] + '</span><span class="satir-ana"><b>' + y[1] + '</b><small class="sayi">Video çözüm · ' + y[2] + "</small></span>" + ik("oynat") + "</button></li>";
      }).join("");
    }
    return '<div class="sayfa dar"><nav class="kirinti" aria-label="Konum"><a href="#/sinavlar">' + ik("geri") + 'Sınavlar</a></nav><header class="sayfa-bas"><p class="tarih sayi">' + tarih(V.gunSonra(r.gun)) + "</p><h1>" + n + ". e-YÖKDİL Sağlık Denemesi</h1><p><span class=\"cip ornek\">örnek veri</span></p></header>" +
      '<section class="kart sonuc-ust"><div class="net"><span class="net-sayi sayi"><span class="iz" data-iz="kutu" data-renk="kirmizi">' + r.d + '</span></span><span>net / ' + toplam + ' soru</span></div><dl class="dyb sayi"><div><dt>Doğru</dt><dd>' + r.d + "</dd></div><div><dt>Yanlış</dt><dd>" + r.y + "</dd></div><div><dt>Boş</dt><dd>" + r.b + '</dd></div></dl><p class="soluk">YÖKDİL\'de yanlış doğruyu götürmez: net, doğru sayısıdır.' + (mini ? " Bu, 5 soruluk örnek sınavın sonucu." : "") + "</p></section>" +
      '<section class="kart ic">' + kartBas("Soru tiplerine göre doğru") + '<ul class="dagilim">' + tipler.map(function (t) {
        return "<li><span>" + t[0] + "</span>" + cubuk(Math.round(t[1] / t[2] * 100), t[0]) + '<b class="sayi">' + t[1] + " / " + t[2] + "</b></li>";
      }).join("") + "</ul></section>" +
      '<section class="kart ic">' + kartBas(mini ? "Yanlış ve boşlarının çözümü" : "Yanlışlarının video çözümü") + '<ul class="duz-liste yanlislar">' + yanlis + "</ul>" + (mini ? '<button class="dugme ikincil kucuk" data-eylem="sinav-sifirla">Denemeyi sıfırla</button>' : "") + "</section></div>";
  }

  /* ---------- İndirilenler ---------- */
  var silinen = null;
  function indirilenler() {
    var kullanilan = indirmeler.length;
    var bas = '<div class="sayfa dar"><header class="sayfa-bas"><h1>İndirilenler</h1><p class="soluk">Çevrimdışı izlemek için indirilen videolar.</p></header>' +
      '<div class="kart ic hak-kart"><p><b class="sayi">4 haktan ' + kullanilan + (kullanilan === 1 || kullanilan === 2 ? "'" + (kullanilan === 1 ? "i" : "si") : kullanilan === 3 ? "'ü" : kullanilan === 4 ? "'ü" : "'ı") + ' kullanıldı</b></p><span class="hak-kutular" aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return "<i" + (i < kullanilan ? ' class="dolu"' : "") + "></i>"; }).join("") + "</span></div>";
    if (!kullanilan) {
      return bas + '<div class="kart">' + bosDurum("indir", "İndirilen video yok", "Bir dersin altındaki İndir düğmesiyle videoyu 5 gün boyunca internetsiz izleyebilirsin.", '<a class="dugme" href="#/kurs/temel-2027/12">Kaldığın derse git</a>' + (silinen ? '<button class="dugme ikincil" data-eylem="geri-al">Silineni geri al</button>' : "")) + "</div></div>";
    }
    return bas + '<ul class="indirme-liste">' + indirmeler.map(function (i, x) {
      var k = kurs(i.kurs), d = dersler(k)[i.ders - 1], son = new Date(i.son), f = gunFarki(son, new Date());
      return '<li class="kart indirme"><img src="' + k.gorsel + '" alt="" width="720" height="427"><div class="satir-ana"><h3>' + d.ad + "</h3><small>" + k.ad + '</small><p class="sayi"><b>Son kullanım ' + tarih(son) + "</b> (" + (f > 0 ? f + " gün" : "süresi doldu") + ')</p></div><div class="ind-eylem"><a class="dugme kucuk" href="#/kurs/' + k.id + "/" + d.no + '?oynat=1">' + ik("oynat") + 'İzle</a><button class="sim-dugme" data-indirme-sil="' + x + '" aria-label="İndirmeyi sil: ' + esc(d.ad) + '">' + ik("sil") + "</button></div></li>";
    }).join("") + '</ul><p class="not-kutu">Bu tarih yalnız indirilen videonun süresidir; kurs erişiminiz değişmez.</p></div>';
  }

  /* ---------- Yardım, Ayarlar, 404 ---------- */
  function yardim() {
    var o = siradaki(), temel = kurs("temel-2027");
    var dort = [
      ["canli", "Canlı derse nereden girerim?", "Bugün ekranındaki en büyük karttan ya da Canlı dersler sayfasından. Düğme ders saatinden 15 dakika önce etkinleşir.", "#/canli", "Canlı derslere git"],
      ["pdf", "PDF nerede?", "Her dersin altındaki Materyaller sekmesinde. Yeni yüklenen dosyalar Bugün ekranındaki Yapılacaklar listesinde de görünür.", "#/kurs/temel-2027/12?s=materyal", "Örnek dersin PDF'leri"],
      ["saat", "Erişimim ne zamana kadar?", "Erişim tarihi her kursun kartında ve Bugün ekranında yazar. Örnek: Temel Seviye dersi " + tarih(temel.erisim) + " tarihine kadar açık.", "#/dersler", "Derslerime bak"],
      ["oynat", "İzleme kredim bitiyor mu?", "Kredi yalnız video izledikçe azalır, gün geçtikçe azalmaz. Kalan kredi Bugün ekranında, erişim tarihinden ayrı satırda yazar.", "#/", "Kredimi gör"]
    ];
    return '<div class="sayfa"><header class="sayfa-bas"><h1>Yardım</h1><p class="soluk">Sık sorulan dört şey</p></header><div class="yardim-izgara">' + dort.map(function (x) {
      return '<section class="kart ic yardim-kart"><span class="simge-kutu">' + ik(x[0]) + "</span><h2>" + x[1] + "</h2><p>" + x[2] + '</p><a class="dugme ikincil kucuk" href="' + x[3] + '">' + x[4] + ik("ok", "ok") + "</a></section>";
    }).join("") + '</div><div class="yardim-alt"><section class="kart ic"><h2>Video açılmıyorsa, sırayla</h2><ol class="adimlar"><li><b>Alternatif kaynağı dene</b><span>Oynatıcının altındaki bağlantı. <a class="baglanti" href="#/kurs/temel-2027/12?hata=1">Hata ekranını gör</a></span></li><li><b>Uygulamayı sıfırla</b><span>Önbelleği temizler. <a class="baglanti" href="#/ayarlar">Ayarlar</a></span></li><li><b>Başka cihazdaki oturumu kapat</b><span>Hesap aynı anda tek cihazda açık kalsın.</span></li><li><b>Destek ile görüş</b><span>Aşağıdaki telefon ya da e-posta.</span></li></ol></section>' +
      '<section class="kart ic iletisim"><h2>Bize ulaş</h2><a class="iletisim-satir" href="tel:+903129118900">' + ik("telefon") + '<span><b class="sayi">0312 911 89 00</b><small class="sayi">Hafta içi 09.00–18.45 · Hafta sonu 09.00–18.30</small></span></a><a class="iletisim-satir" href="mailto:destek@ankaradil.com">' + ik("posta") + "<span><b>destek@ankaradil.com</b><small>Teknik destek</small></span></a></section></div></div>";
  }
  function temaUygula() {
    var t = duzOku("tema", "sistem");
    var koyu = t === "koyu" || (t === "sistem" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    kok.setAttribute("data-tema", koyu ? "koyu" : "acik");
    var y = document.getElementById("tema-yuva"); if (y) y.innerHTML = temaDugmesi();
  }
  function ayarlar() {
    var t = duzOku("tema", "sistem"), b = duzOku("boyut", "normal"), n = indirmeler.length;
    function secim(ad, liste, deger) {
      return '<div class="bolmeli" role="group" aria-label="' + ad + '">' + liste.map(function (x) { return '<button data-' + ad + '="' + x[0] + '" aria-pressed="' + (deger === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>";
    }
    return '<div class="sayfa dar"><header class="sayfa-bas"><h1>Ayarlar</h1></header><section class="kart ic ayar-kart"><div class="ayar"><div><h2>Tema</h2><p>Kara tahta, akşam çalışması için koyu görünüm.</p></div>' + secim("tema", [["acik", "Açık"], ["koyu", "Kara tahta"], ["sistem", "Sistem"]], t) + "</div>" +
      '<div class="ayar"><div><h2>Yazı boyutu</h2><p>Tüm panelde geçerli.</p></div>' + secim("boyut", [["normal", "Normal"], ["buyuk", "Büyük"]], b) + "</div>" +
      '<div class="ayar"><div><h2>Güncellemeler</h2><p>Yeni sürüm olup olmadığına bakar.</p></div><button class="dugme ikincil kucuk" data-eylem="guncelle">Güncellemeleri denetle</button></div>' +
      '<div class="ayar"><div><h2>Uygulamayı sıfırla</h2><p>Önbellek temizlenir; sorun yaşıyorsan dene.</p></div><button class="dugme ikincil kucuk" data-eylem="sifirla">Sıfırla</button></div>' +
      '<div class="ayar dikey"><div><h2>Çevrimdışı alan</h2><p class="sayi">' + n + " video, yaklaşık " + (n * 420) + " MB · yaklaşık 10 GB alan · " + Math.max(0, 4 - n) + " indirme hakkı kaldı</p></div>" + cubuk(Math.round(n * 4.2), "Kullanılan alan") + '</div></section><p class="surum">Sürüm: Tasarım denemesi</p></div>';
  }
  function yok() { return '<div class="sayfa dar">' + bosDurum("uyari", "Bu sayfa bulunamadı", "Adres eski ya da eksik olabilir.", '<a class="dugme" href="#/">Bugün sayfasına dön</a>', "h1") + "</div>"; }

  /* ---------- yönlendirici ---------- */
  function adres() {
    var h = location.hash.replace(/^#\/?/, ""), p = h.split("?"), par = {};
    (p[1] || "").split("&").forEach(function (x) { var a = x.split("="); if (a[0]) par[a[0]] = a[1]; });
    return { y: p[0].split("/").filter(Boolean), par: par };
  }
  var ilk = true;
  function ciz(odakla) {
    var a = adres(), y = a.y, html, nav, ad;
    katmanKapat(true);
    clearInterval(sinavSaat);
    if (y[0] !== "kurs") { durdur(); P = null; }
    if (!y.length) { html = bugun(); nav = "bugun"; ad = "Bugün"; }
    else if (y[0] === "dersler") { html = derslerim(); nav = "ders"; ad = "Derslerim"; }
    else if (y[0] === "kurs") { html = kursSayfa(y[1], y[2], a.par); nav = "ders"; ad = kurs(y[1]) ? kurs(y[1]).ad : "Bulunamadı"; }
    else if (y[0] === "canli") { html = canliSayfa(); nav = "canli"; ad = "Canlı dersler"; }
    else if (y[0] === "sinavlar") { html = sinavlar(); nav = "sinav"; ad = "Sınavlar"; }
    else if (y[0] === "sinav") { html = sinavSayfa(y[1]); nav = "sinav"; ad = "Sınav"; }
    else if (y[0] === "sonuc") { html = sonucSayfa(y[1]); nav = "sinav"; ad = "Sınav özeti"; }
    else if (y[0] === "indirilenler") { html = indirilenler(); nav = "indir"; ad = "İndirilenler"; }
    else if (y[0] === "yardim") { html = yardim(); nav = "yardim"; ad = "Yardım"; }
    else if (y[0] === "ayarlar") { html = ayarlar(); nav = "ayar"; ad = "Ayarlar"; }
    else { html = yok(); nav = ""; ad = "Bulunamadı"; }
    icerik.innerHTML = html;
    document.body.dataset.sayfa = y[0] || "bugun";
    document.body.classList.toggle("sinavda", !!q(".sayfa.sinav"));
    document.title = ad + " · Öğrenci paneli (tasarım denemesi)";
    navIsaretle(nav);
    if (q(".sayfa.sinav")) sinavSayacBasla();
    if (y[0] === "kurs" && P) {
      var kay = q("#liste-kaydir"), et = q(".ders-satir.etkin", kay || icerik);
      if (kay && et) kay.scrollTop = et.getBoundingClientRect().top - kay.getBoundingClientRect().top - 120;
      if (a.par.oynat === "1" && !P.oynar) oynatDurdur();
    }
    fontSonrasi(function () { kalemler(); });
    if (odakla) { window.scrollTo({ top: 0, behavior: "instant" }); icerik.focus({ preventScroll: true }); }
  }
  function iskelet() {
    icerik.innerHTML = '<div class="sayfa iskelet" aria-busy="true"><p class="gorunmez" role="status">Yükleniyor</p><i class="b1"></i><i class="b2"></i><div class="iki-sutun"><div class="ana-sutun"><i class="k1"></i><i class="k2"></i></div><div class="yan-sutun"><i class="k3"></i><i class="k4"></i></div></div></div>';
  }

  /* ---------- olaylar ---------- */
  var EYLEM = {
    ara: aramaAc,
    duyuru: duyurularAc,
    tema: function () { duzYaz("tema", kok.getAttribute("data-tema") === "koyu" ? "acik" : "koyu"); temaUygula(); if (adres().y[0] === "ayarlar") ciz(); var b = qa('[data-eylem="tema"]').filter(function (e) { return e.offsetParent; })[0]; if (b) b.focus(); },
    diger: function () {
      katmanAc("alt-sayfa", "Diğer", '<ul class="duz-liste">' + [["#/indirilenler", "indir", "İndirilenler"], ["#/yardim", "yardim", "Yardım"], ["#/ayarlar", "ayar", "Ayarlar"]].map(function (m) {
        return '<li><a class="satir" href="' + m[0] + '"><span class="simge-kutu">' + ik(m[1]) + '</span><span class="satir-ana"><b>' + m[2] + "</b></span>" + ik("ok") + "</a></li>";
      }).join("") + '</ul><p class="sayfa-kimlik"><b>Demo Öğrenci</b> · örnek hesap</p>');
    },
    erken: function () { bildir("Sınıf ders saatinden 15 dakika önce açılır."); },
    katil: function () { bildir("Tasarım denemesi: burada canlı ders sınıfı açılır."); },
    oynat: oynatDurdur,
    hiz: function () { var h = [1, 1.25, 1.5, 2]; P.hiz = h[(h.indexOf(P.hiz) + 1) % 4]; var b = q("#d-hiz"); b.textContent = hizYazi(); b.setAttribute("aria-label", "Oynatma hızı " + hizYazi()); },
    altyazi: function () { P.alt = { kapali: "tr", tr: "en", en: "kapali" }[P.alt]; var b = q("#d-alt"), a = q("#altyazi"); b.textContent = altAdi(); b.setAttribute("aria-label", "Altyazı: " + altAdi()); b.setAttribute("aria-pressed", P.alt !== "kapali"); a.hidden = P.alt === "kapali"; a.textContent = altyaziMetni(); },
    tam: function () { var o = q("#oynatici"); if (document.fullscreenElement) document.exitFullscreen(); else if (o.requestFullscreen) o.requestFullscreen().catch(function () { bildir("Bu cihazda tam ekran açılamadı."); }); else bildir("Bu cihazda tam ekran açılamadı."); },
    alternatif: function () { P.alternatif = P.hata ? true : !P.alternatif; P.hata = false; oynaticiCiz(); q("#kaynak").textContent = kaynakAdi(); q("#eylemler").innerHTML = eylemler(); bildir(P.alternatif ? "Alternatif video kaynağına geçildi. Kaldığın dakika korundu." : "Standart video kaynağına dönüldü."); },
    yeniden: function () { bildir("Yeniden denendi, video hâlâ açılmıyor. Alternatif kaynağı dene."); },
    tamamla: tamamla,
    indir: function () {
      if (indirildi(P.k, P.d.no)) { location.hash = "#/indirilenler"; return; }
      if (indirmeler.length >= 4) { bildir("4 indirme hakkının tamamı kullanıldı. İndirilenler sayfasından yer aç."); return; }
      indirmeler.push({ kurs: P.k.id, ders: P.d.no, son: +V.gunSonra(5) }); depo("indirmeler", indirmeler);
      q("#eylemler").innerHTML = eylemler(); bildir("İndirildi (örnek). 5 gün çevrimdışı izlenebilir.");
    },
    dersler: function () {
      katmanAc("alt-sayfa", "Dersler (" + dersler(P.k).length + ")", '<div class="ders-listesi">' + dersListesi(P.k, P.d.no) + "</div>", function (p) {
        var g = q(".pencere-govde", p), e = q(".ders-satir.etkin", p);
        if (e) g.scrollTop = e.getBoundingClientRect().top - g.getBoundingClientRect().top - 90;
        p.addEventListener("click", function (ev) { if (ev.target.closest(".ders-satir.etkin")) katmanKapat(); });
      });
    },
    quiz: function () { quiz[P.k.id + "/" + P.d.no] = { i: 0, dogru: 0, secim: null }; q("#quiz").innerHTML = quizIc(); q("#quiz .secenek").focus({ preventScroll: true }); },
    "quiz-ileri": function () { var z = quiz[P.k.id + "/" + P.d.no]; z.i++; z.secim = null; q("#quiz").innerHTML = quizIc(); var b = q("#quiz button"); if (b) b.focus({ preventScroll: true }); },
    "derse-don": function () { sekmeAc("materyal"); },
    "pdf-indir": function () { bildir("Tasarım denemesi: burada PDF cihaza iner."); },
    "suz-temizle": function () { suz = "hepsi"; aramaMetni = ""; q("#kurs-ara").value = ""; raflariTazele(); },
    suz: function () { katmanAc("alt-sayfa", "Süz", '<div class="suz-secenek">' + SUZ.map(function (s) { return '<button class="satir" data-suz="' + s[0] + '" aria-pressed="' + (suz === s[0]) + '"><span class="satir-ana"><b>' + s[1] + "</b></span></button>"; }).join("") + "</div>"); },
    isaretle: function () { var z = sinavDurum(), i = z.isaret.indexOf(z.i); if (i >= 0) z.isaret.splice(i, 1); else z.isaret.push(z.i); sinavTazele(z); q('[data-eylem="isaretle"]').focus({ preventScroll: true }); },
    bos: function () { var z = sinavDurum(); z.cevap[z.i] = null; if (z.i < 4) z.i++; sinavTazele(z); },
    "soru-ileri": function () { var z = sinavDurum(); if (z.i < 4) z.i++; sinavTazele(z); },
    gezgin: function () { katmanAc("alt-sayfa", "Soru gezgini", '<div class="gezgin-kart">' + gezgin(sinavDurum()) + "</div>"); },
    bitir: bitirSor,
    "bitir-onay": sinavBitir,
    "sinav-sifirla": function () { try { localStorage.removeItem("ada-demo-sinav20"); } catch (e) {} location.hash = "#/sinavlar"; },
    "video-cozum": function () { bildir("Tasarım denemesi: burada sorunun video çözümü açılır."); },
    "geri-al": function () { if (silinen) { indirmeler.push(silinen); silinen = null; depo("indirmeler", indirmeler); ciz(); } },
    guncelle: function () { bildir("Denetlendi: tasarım denemesinin güncel sürümü açık."); },
    sifirla: function () { katmanAc("onay", "Uygulama sıfırlansın mı?", '<p>Bu tarayıcıdaki demo verisi (ilerleme, notlar, sınav cevapları, tema) ilk hâline döner.</p><div class="onay-dugmeler"><button class="dugme ikincil kucuk" data-kapat>Vazgeç</button><button class="dugme kucuk" data-eylem="sifirla-onay">Sıfırla</button></div>'); },
    "sifirla-onay": function () { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("ada-demo-") === 0) localStorage.removeItem(k); }); } catch (e) {} location.hash = "#/"; location.reload(); }
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, a");
    if (e.target.closest("[data-kapat]")) { katmanKapat(); return; }
    if (!t) return;
    if (t.id === "atla") { e.preventDefault(); icerik.focus(); return; }
    var d = t.dataset;
    if (t.tagName === "A") {
      if (t.closest("#katman") && t.getAttribute("href") === location.hash) katmanKapat();
      return;
    }
    if (d.eylem && EYLEM[d.eylem]) EYLEM[d.eylem]();
    else if (d.atla) atla(+d.atla);
    else if (d.sekme) sekmeAc(d.sekme);
    else if (d.at) { P.at = d.at; panelTazele(); q('[data-at="' + d.at + '"]').focus({ preventScroll: true }); }
    else if (d.kelime !== undefined) t.setAttribute("aria-pressed", t.getAttribute("aria-pressed") !== "true");
    else if (d.quiz !== undefined) { var z = quiz[P.k.id + "/" + P.d.no]; z.secim = +d.quiz; if (z.secim === analizVeri().quiz[z.i].d) z.dogru++; q("#quiz").innerHTML = quizIc(); q("#quiz .gerekce button").focus({ preventScroll: true }); }
    else if (d.pdf !== undefined) sekmeAc("materyal", +d.pdf);
    else if (d.gitSn !== undefined) { P.sn = Math.min(P.d.sure, +d.gitSn); zamanTazele(); konumYaz(); bildir("Video " + saatYazi(P.sn) + " anına alındı."); }
    else if (d.notSil !== undefined) { var n = depo("notlar") || {}; n[P.k.id + "/" + P.d.no].splice(+d.notSil, 1); depo("notlar", n); panelTazele(); }
    else if (d.gun) { seciliGun = +d.gun; q("#hafta-yuva").innerHTML = haftaSeridi(); var g = q('[data-gun="' + d.gun + '"]'); g.focus({ preventScroll: true }); kalemler(true); }
    else if (d.suz) { suz = d.suz; katmanKapat(); raflariTazele(); }
    else if (d.gorunum) { depo("gorunum", d.gorunum); raflariTazele(); }
    else if (d.cevap !== undefined) { var s = sinavDurum(); s.cevap[s.i] = s.cevap[s.i] === +d.cevap ? null : +d.cevap; sinavTazele(s); q('[data-cevap="' + d.cevap + '"]').focus({ preventScroll: true }); }
    else if (d.soru !== undefined) { var w = sinavDurum(); w.i = +d.soru; katmanKapat(); sinavTazele(w); }
    else if (d.indirmeSil !== undefined) { silinen = indirmeler.splice(+d.indirmeSil, 1)[0]; depo("indirmeler", indirmeler); ciz(); bildir("İndirme silindi."); }
    else if (d.tema) { duzYaz("tema", d.tema); temaUygula(); ciz(); q('#icerik [data-tema="' + d.tema + '"]').focus(); }
    else if (d.boyut) { duzYaz("boyut", d.boyut); kok.setAttribute("data-boyut", d.boyut); ciz(); q('#icerik [data-boyut="' + d.boyut + '"]').focus(); }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "kurs-ara") { aramaMetni = e.target.value; raflariTazele(); }
    if (e.target.id === "zaman") { P.sn = +e.target.value; zamanTazele(); konumYaz(); }
  });
  document.addEventListener("change", function (e) {
    if (e.target.id === "dene") { dene = e.target.value; q("#canli-yuva").innerHTML = canliKart(); q("#dene").focus(); kalemler(true); }
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id !== "not-form") return;
    var g = q("#not-giris"), m = g.value.trim();
    if (!m) { bildir("Önce notunu yaz."); g.focus(); return; }
    var n = depo("notlar") || {}, a = P.k.id + "/" + P.d.no;
    (n[a] = n[a] || []).push([Math.floor(P.sn), m]);
    n[a].sort(function (x, y) { return x[0] - y[0]; });
    depo("notlar", n); panelTazele(); bildir("Not eklendi.");
  });
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); aramaAc(); return; }
    if (e.key === "Escape") { katmanKapat(); return; }
    if (katman.firstChild && katman.classList.contains("acik")) return;
    var t = e.target;
    if (t.dataset && t.dataset.sekme && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      var l = qa("[data-sekme]"), i = (l.indexOf(t) + (e.key === "ArrowRight" ? 1 : -1) + l.length) % l.length;
      e.preventDefault(); sekmeAc(l[i].dataset.sekme); l[i].focus(); return;
    }
    if (!P || /INPUT|TEXTAREA|SELECT/.test(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === " " && !/BUTTON|A|SUMMARY/.test(t.tagName)) { e.preventDefault(); oynatDurdur(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); atla(10); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); atla(-10); }
    else if (e.key.toLowerCase() === "n" && P.d.no < dersler(P.k).length) location.hash = "#/kurs/" + P.k.id + "/" + (P.d.no + 1);
  });
  window.addEventListener("hashchange", function () { if (location.hash === "#icerik") return; ciz(true); });
  var boyutSayac;
  window.addEventListener("resize", function () { clearTimeout(boyutSayac); boyutSayac = setTimeout(function () { kalemler(true); }, 150); });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", temaUygula);

  /* geri sayım: yalnız Bugün ekranında */
  setInterval(function () {
    var g = q("#geri-sayim"); if (!g) return;
    var o = siradaki(), c = canliDurum(o);
    if (dene === "gercek" && q("#canli-durum").textContent !== c.not) { q("#canli-yuva").innerHTML = canliKart(); kalemler(true); return; }
    if (dene === "gercek") g.textContent = geriSayim(c.kalan) + (c.tur === "surer" ? " önce başladı" : " kaldı");
  }, 1000);

  kabukKur();
  iskelet();
  setTimeout(function () { ciz(false); ilk = false; }, 400);
})();
