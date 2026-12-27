/* Gazetejim yeniden tasarım denemesi (GEÇİCİ TEST) — 3. tur 02.12.2026 · veri: veri.json (sunucuda RSS'ten üretilir)
   3. tur: olay kümeleme ("N kaynak yazdı"), gündem bentosu, gündem kelimeleri, 24 saat çizelgesi, son dakika şeridi,
   kaynak/olay çekmecesi, kalıcı okundu, adreste durum (#kat=…&q=…&g=akis), 5 dk'da bir tazeleme, klavye kısayolları. */
(() => {
  "use strict";
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const el = (etiket, ozellik = {}, ...cocuk) => {
    const e = document.createElement(etiket);
    for (const [a, d] of Object.entries(ozellik)) {
      if (a === "class") e.className = d;
      else if (a.startsWith("on")) e.addEventListener(a.slice(2), d);
      else if (a.startsWith("aria-") && typeof d === "boolean") e.setAttribute(a, String(d));   // aria-pressed="true" (boş değil)
      else if (d !== false && d != null) e.setAttribute(a, d === true ? "" : d);
    }
    for (const c of cocuk.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
  };
  /* Simgeler: Lucide (https://lucide.dev) — ISC Lisansı. Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022
     as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022. Permission to use, copy,
     modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above
     copyright notice and this permission notice appear in all copies. (02.12.2026: design yer işaretlerinden seçim) */
  const IKON = {"gundem":"<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\" />","akis":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />","kaynaklar":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" />","ara":"<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />","kapat":"<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />","paylas":"<circle cx=\"18\" cy=\"5\" r=\"3\" /> <circle cx=\"6\" cy=\"12\" r=\"3\" /> <circle cx=\"18\" cy=\"19\" r=\"3\" /> <line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\" /> <line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\" />","yildiz":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" />","konum":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />","degistir":"<path d=\"M8 3 4 7l4 4\" /> <path d=\"M4 7h16\" /> <path d=\"m16 21 4-4-4-4\" /> <path d=\"M20 17H4\" />","menu":"<path d=\"M4 5h16\" /> <path d=\"M4 12h16\" /> <path d=\"M4 19h16\" />","dis-baglanti":"<path d=\"M15 3h6v6\" /> <path d=\"M10 14 21 3\" /> <path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\" />","gazeteler":"<path d=\"M15 18h-5\" /> <path d=\"M18 14h-8\" /> <path d=\"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2\" /> <rect width=\"8\" height=\"4\" x=\"10\" y=\"6\" rx=\"1\" />","internet":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\" /> <line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\" /> <line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\" />","tv-radyo":"<path d=\"m17 2-5 5-5-5\" /> <rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\" />","dergiler":"<path d=\"M12 5v16\" /> <path d=\"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z\" />","dunya":"<path d=\"M21.54 15H17a2 2 0 0 0-2 2v4.54\" /> <path d=\"M7 3.34V5a3 3 0 0 0 3 3 2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17\" /> <path d=\"M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />","yerel":"<path d=\"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 01-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0112 0\" /> <path d=\"M4.474 15h-.197a1 1 0 00-.969.753l-1.097 4.35a1.5 1.5 0 001.444 1.898L20.344 22a1.5 1.5 0 001.446-1.897l-1.098-4.35a1 1 0 00-.969-.753h-.197\" /> <circle cx=\"12\" cy=\"8\" r=\"2\" />","ekonomi":"<path d=\"M12 16v5\" /> <path d=\"M16 14.639V21\" /> <path d=\"M20 10.656V21\" /> <path d=\"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15\" /> <path d=\"M4 18.463V21\" /> <path d=\"M8 14.656V21\" />","resmi":"<path d=\"M10 18v-7\" /> <path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /> <path d=\"M14 18v-7\" /> <path d=\"M18 18v-7\" /> <path d=\"M3 22h18\" /> <path d=\"M6 18v-7\" />","spor":"<path d=\"M11 7a16 16 20 0 1 10.98 4.362\" /> <path d=\"M12 12a13 13 0 0 1-8.66 5\" /> <path d=\"M16.83 13.634a16 16 0 0 1-9.267 7.328\" /> <path d=\"M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10\" /> <path d=\"M8.17 15.366a16 16 0 0 1-1.713-11.69\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />","gunes":"<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />","ay":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />","parcali":"<path d=\"M12 2v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"M20 12h2\" /> <path d=\"m19.07 4.93-1.41 1.41\" /> <path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\" /> <path d=\"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6\" />","bulut":"<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9\" />","sis":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"M16 17H7\" /> <path d=\"M17 21H9\" />","yagmur":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"M16 14v6\" /> <path d=\"M8 14v6\" /> <path d=\"M12 16v6\" />","kar":"<path d=\"m10 20-1.25-2.5L6 18\" /> <path d=\"M10 4 8.75 6.5 6 6\" /> <path d=\"m14 20 1.25-2.5L18 18\" /> <path d=\"m14 4 1.25 2.5L18 6\" /> <path d=\"m17 21-3-6h-4\" /> <path d=\"m17 3-3 6 1.5 3\" /> <path d=\"M2 12h6.5L10 9\" /> <path d=\"m20 10-1.5 2 1.5 2\" /> <path d=\"M22 12h-6.5L14 15\" /> <path d=\"m4 10 1.5 2L4 14\" /> <path d=\"m7 21 3-6-1.5-3\" /> <path d=\"m7 3 3 6h4\" />","firtina":"<path d=\"M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973\" /> <path d=\"m13 12-3 5h4l-3 5\" />","ruzgar":"<path d=\"M12.8 19.6A2 2 0 1 0 14 16H2\" /> <path d=\"M17.5 8a2.5 2.5 0 1 1 2 4H2\" /> <path d=\"M9.8 4.4A2 2 0 1 1 11 8H2\" />","nem":"<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7\" />","gun-dogumu":"<path d=\"M12 3v6\" /> <path d=\"M16 17a4 4 0 00-8 0\" /> <path d=\"m19.07 9.93-1.41 1.41\" /> <path d=\"M2 17h2\" /> <path d=\"M20 17h2\" /> <path d=\"M22 21H2\" /> <path d=\"m4.93 9.93 1.41 1.41\" /> <path d=\"m9 6 3-3 3 3\" />","gun-batimi":"<path d=\"M12 9V3\" /> <path d=\"m15 6-3 3-3-3\" /> <path d=\"M16 17a4 4 0 00-8 0\" /> <path d=\"m19.07 9.93-1.41 1.41\" /> <path d=\"M2 17h2\" /> <path d=\"M20 17h2\" /> <path d=\"M22 21H2\" /> <path d=\"m4.93 9.93 1.41 1.41\" />","termometre":"<path d=\"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0\" />","doviz":"<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M6 12h.01M18 12h.01\" />","altin":"<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\" /> <path d=\"M15 6h1v4\" /> <path d=\"m6.134 14.768.866-.5 2 3.464\" /> <circle cx=\"16\" cy=\"8\" r=\"6\" />","borsa":"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"m19 9-5 5-4-4-3 3\" />","artis":"<path d=\"M16 7h6v6\" /> <path d=\"m22 7-8.5 8.5-5-5L2 17\" />","azalis":"<path d=\"M16 17h6v-6\" /> <path d=\"m22 17-8.5-8.5-5 5L2 7\" />","kaydet":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />","deprem":"<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\" />","geri":"<path d=\"m12 19-7-7 7-7\" /><path d=\"M19 12H5\" />"};
  const ikon = (ad, sinif = "ik") => { const t = document.createElement("template");
    t.innerHTML = '<svg class="' + sinif + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (IKON[ad] || "") + "</svg>";
    return t.content.firstChild; };
  const KAT_IKON = { one: "gundem", gazeteler: "gazeteler", internet: "internet", "tv-radyo": "tv-radyo", dergiler: "dergiler", dunya: "dunya",
    yerel: "yerel", ekonomi: "ekonomi", resmi: "resmi", spor: "spor" };
  const sakla = (a, d) => { try { localStorage.setItem("gj-" + a, JSON.stringify(d)); } catch (_) {} };
  const oku = (a, v) => { try { const d = localStorage.getItem("gj-" + a); return d ? JSON.parse(d) : v; } catch (_) { return v; } };

  const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const iki = n => String(n).padStart(2, "0");
  const saat = d => iki(d.getHours()) + "." + iki(d.getMinutes());
  const gunAdi = d => d.toDateString() === new Date().toDateString() ? "Bugün"
    : d.toDateString() === new Date(Date.now() - 864e5).toDateString() ? "Dün" : d.getDate() + " " + AY[d.getMonth()];
  const once = t => {
    if (!t) return "";
    const fark = Math.max(0, Date.now() / 1000 - t);
    if (fark < 60) return "şimdi";
    if (fark < 3600) return Math.floor(fark / 60) + " dk önce";
    const d = new Date(t * 1000), g = gunAdi(d);
    return g === "Bugün" ? saat(d) : g === "Dün" ? "Dün " + saat(d) : g;
  };
  const zaman = t => el("time", { datetime: new Date(t * 1000).toISOString(), class: Date.now() / 1000 - t < 3600 ? "taze" : null }, once(t));
  const YENI = 45 * 60;
  const yeniMi45 = t => t && Date.now() / 1000 - t < YENI;
  const alanAdi = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (_) { return ""; } };
  const { kucuk, BOLGELER, ilBolge } = GJ;
  const katRenk = kat => "--kat: var(--k-" + kat + ")";
  const dis = { target: "_blank", rel: "noopener" };

  let ilkSayac = false;
  let V = null, K = [], kumeOf = new Map(), kaynakOf = new Map();
  const ONCEKI = oku("son-ziyaret", 0);
  const okunmadiMi = t => ONCEKI && t && t > ONCEKI;
  const okunan = new Set(oku("okunan", []));
  const durum = { kat: "one", gorunum: "kart",   // adressiz açılış hep Öne çıkanlar (Kenan 03.12.2026)
    takip: new Set(oku("takip", [])), ara: "", akisSinir: 120,
    il: oku("il", ""), bolge: "",
    kars: oku("kars", null) };

  /* 81 il → coğrafi bölge (Yerel Basın süzgeci) */
  const trSira = (a, b) => a.localeCompare(b, "tr");

  /* ---------- saat ---------- */
  const saatYaz = () => {
    const d = new Date();
    $("#saat").textContent = iki(d.getHours()) + ":" + iki(d.getMinutes());
    $("#tarih").textContent = d.getDate() + " " + AY[d.getMonth()] + " " + d.getFullYear() + " " + GUN[d.getDay()];
  };
  saatYaz();
  for (const [sec, ad] of [['#alt-sekme [data-git="one"]', "gundem"], ['#alt-sekme [data-git="akis"]', "akis"], ['#alt-sekme [data-git="kaynak"]', "kaynaklar"],
    ['#alt-sekme [data-git="ara"]', "ara"], ["#cekmece-kapat", "kapat"], ["#cekmece-geri", "geri"], ['#alt-sekme [data-git="kayitli"]', "kaydet"], ["#kayit-cip", "kaydet"], [".ara", "ara"]]) {
    const b = $(sec); if (!b) continue;
    const eski = b.querySelector("svg"); if (eski) eski.replaceWith(ikon(ad));
  }
  // yapışkan gün başlıkları üst bölümün hemen altında dursun
  if ("ResizeObserver" in window) new ResizeObserver(() => document.documentElement.style.setProperty("--ust-yukseklik", $(".kunye").offsetHeight + "px")).observe($(".kunye"));

  let sonY = 0;
  addEventListener("scroll", () => { const y = scrollY; document.body.classList.toggle("kucuk-ust", y > 140 && y > sonY - 4); sonY = y; }, { passive: true });

  /* ---------- duyuru (toast) ---------- */
  let duyuruZam;
  const duyur = (metin, dugme, is) => {
    const k = $("#duyuru");
    k.textContent = "";
    k.append(...[el("span", {}, metin), dugme && el("button", { type: "button", onclick: () => { k.hidden = true; is(); } }, dugme)].filter(Boolean));
    k.hidden = false;
    clearTimeout(duyuruZam);
    if (!dugme) duyuruZam = setTimeout(() => { k.hidden = true; }, 2600);
  };

  /* ---------- görseller ---------- */
  const harf = k => (k.ad || "?").replace(/^(the|der|le|el)\s+/i, "").charAt(0).toLocaleUpperCase("tr");
  const logo = (k, sinif = "logo") => {
    if (k.logo) {
      const kutu = el("span", { class: sinif, "aria-hidden": "true", style: katRenk(k.kat) });
      const img = el("img", { src: k.logo, alt: "", loading: "lazy", width: 96, height: 96 });
      img.addEventListener("error", () => { kutu.className = sinif + " harf"; kutu.textContent = harf(k); });
      kutu.append(img);
      return kutu;
    }
    return el("span", { class: sinif + " harf", "aria-hidden": "true", style: katRenk(k.kat) }, harf(k));
  };
  // yedek: görsel yüklenemezse yerine konacak öğe (olay kartında kaynak logosu)
  const resim = (src, sinif, yedek) => {
    const img = el("img", { src, alt: "", class: sinif, loading: sinif === "arka" ? "eager" : "lazy", decoding: "async", referrerpolicy: "no-referrer" });
    img.addEventListener("error", function hata(n = 0) {
      if (!img.parentElement) { if (n < 20) requestAnimationFrame(() => hata(n + 1)); return; }   // karta henüz eklenmediyse bekle
      const ust = img.parentElement, k = img.closest(".kart-resim");
      if (k) { k.remove(); return; }
      if (sinif === "arka" && ust) { ust.classList.add("resimsiz"); if (yedek) img.replaceWith(yedek); else img.remove(); return; }
      img.remove();
    });
    return img;
  };
  const logoYigini = (kaynakListe, n = 5) => el("span", { class: "yigin", "aria-hidden": "true" },
    kaynakListe.slice(0, n).map(k => logo(k, "logo mini")),
    kaynakListe.length > n ? el("span", { class: "logo mini arti" }, "+" + (kaynakListe.length - n)) : null);

  /* ---------- yardımcılar ---------- */
  const kaynaklar = () => V.kategoriler.flatMap(k => k.kaynaklar.map(s => ({ ...s, kat: k.id, katAd: k.ad })));
  const manset = id => (V.haber[id] || []);
  /* akışı bir haftadır yenilenmeyen kaynak: kartında yazar, listede güncel olanların arkasına geçer */
  const bayatMi = id => { const l = manset(id), t = Math.max(0, ...l.map(h => h.t || 0)); return !!t && Date.now() / 1000 - t > 7 * 86400; };
  const tumManset = () => kaynaklar().flatMap(k => manset(k.id).map(h => ({ ...h, k })));

  /* bağlantı: okundu kalıcı (son 1500 adres) */
  const okuduIsaretle = u => {
    if (okunan.has(u)) return;
    okunan.add(u);
    const l = [...okunan]; sakla("okunan", l.slice(-1500));
    for (const a of $$('a[href="' + CSS.escape(u) + '"]')) a.classList.add("okundu"), a.classList.remove("okunmadi");
  };
  const baglanti = (h, sinif, ...icerik) => el("a", {
    class: [sinif, okunan.has(h.u) ? "okundu" : okunmadiMi(h.t) ? "okunmadi" : ""].filter(Boolean).join(" "),
    href: h.u, ...dis, "data-gez": "", onclick: () => okuduIsaretle(h.u), onauxclick: () => okuduIsaretle(h.u) }, ...icerik);

  const takipDegis = (id, dugme) => {
    if (durum.takip.has(id)) durum.takip.delete(id); else durum.takip.add(id);
    sakla("takip", [...durum.takip]);
    for (const d of $$('.yildiz[data-id="' + id + '"]')) { const on = durum.takip.has(id); d.setAttribute("aria-pressed", on); d.title = on ? "Takipten çıkar" : "Takip et"; }
    if (dugme && dugme.closest("#cekmece")) return;
    if (durum.kat === "one") ciz(); else ozetYaz();
  };
  const yildizDugme = k => {
    const on = durum.takip.has(k.id);
    const b = el("button", { class: "yildiz", type: "button", "data-id": k.id, "aria-pressed": on, title: on ? "Takipten çıkar" : "Takip et",
      "aria-label": k.ad + " takip", onclick: e => takipDegis(k.id, e.currentTarget) });
    b.append(ikon("yildiz"));
    return b;
  };

  /* sonra oku: yalnız bu cihazda (localStorage) durur, en çok 200 haber */
  let kayitli = oku("kayitli", []);
  const kayitliMi = u => kayitli.some(x => x.u === u);
  const kayitSayisi = () => {
    const n = kayitli.length;
    for (const b of $$("[data-kayit-say]")) { b.textContent = n ? String(n) : ""; b.hidden = !n; }
    $("#kayit-cip").hidden = !n;
    $("#kayit-cip").setAttribute("aria-label", "Sonra oku listesi, " + n + " haber");
  };
  const kaydetDegis = h => {
    const vardi = kayitliMi(h.u);
    kayitli = vardi ? kayitli.filter(x => x.u !== h.u)
      : [{ u: h.u, b: h.b, g: h.g, t: h.t, kid: h.k.id, z: Math.floor(Date.now() / 1000) }, ...kayitli].slice(0, 200);
    sakla("kayitli", kayitli);
    for (const b of $$(".kaydet")) if (b.dataset.u === h.u) kaydetYaz(b, !vardi);
    kayitSayisi();
    if (!vardi) duyur("Sonra oku listesine eklendi");
  };
  const kaydetYaz = (b, on) => { b.setAttribute("aria-pressed", on); b.title = on ? "Listeden çıkar" : "Sonra oku"; };
  const kaydetDugme = h => {
    const b = el("button", { type: "button", class: "paylas kaydet", "data-u": h.u, "aria-label": "Sonra oku: " + h.b, onclick: () => kaydetDegis(h) }, ikon("kaydet"));
    kaydetYaz(b, kayitliMi(h.u));
    return b;
  };

  const vurgula = metin => {
    if (!durum.ara) return metin;
    const i = kucuk(metin).indexOf(kucuk(durum.ara));
    if (i < 0) return metin;
    const f = document.createDocumentFragment();
    f.append(metin.slice(0, i), el("mark", {}, metin.slice(i, i + durum.ara.length)), metin.slice(i + durum.ara.length));
    return f;
  };

  /* ---------- olaylar ---------- (kümeleme kuralları: kumele.js)
     Veri derlenirken Mac son 24 saatin tamamını kümeler ve V.olay'a yazar; o yoksa (derlemede node bulunamadıysa) burada hesaplanır. */
  const kumele = () => {
    const l = GJ.duzListe(V);
    K = GJ.kur(l, V.olay || GJ.grupla(l, V.guncel), Date.now() / 1000);
    kumeOf = new Map();
    K.forEach((k, i) => { k.id = i; for (const h of k.l) kumeOf.set(h.u, k); });
  };
  /* gündem kelimeleri: son 24 saatte en çok farklı kaynağın kullandığı sözcükler (veriyle gelir, yoksa burada sayılır) */
  const gundemKelimeleri = () => V.kelime ? V.kelime.map(([ad, n]) => ({ ad, n })) : GJ.gundemKelimeleri(GJ.duzListe(V), V.guncel);
  /* son 24 saatin saat başına manşet sayısı → [{ bas, n }]. Akışta kaynak başına son 5–8 manşet durduğu için sayfadaki manşetlerden
     sayılırsa sabah saatleri boş görünür; doğrusu veriyle gelir (V.saatlik). Veri saatinden sonraki saatler 0'dır. */
  const saatler = () => {
    const son = Math.floor(Date.now() / 3600000) * 3600, dilim = Array.from({ length: 24 }, (_, i) => ({ bas: son - (23 - i) * 3600, n: 0 }));
    if (V.saatlik) { const [bas, ...say] = V.saatlik; for (const d of dilim) d.n = say[(d.bas - bas) / 3600] || 0; }
    else for (const h of tumManset()) { const d = h.t && dilim[(Math.floor(h.t / 3600) * 3600 - dilim[0].bas) / 3600]; if (d) d.n++; }
    return dilim;
  };

  /* ---------- 24 saat çizelgesi ---------- */
  const cizelge = () => {
    const dilim = saatler(), toplam = dilim.reduce((t, d) => t + d.n, 0);
    const tepe = Math.max(1, ...dilim.map(x => x.n));
    return el("div", { class: "cizelge kutu" },
      el("div", { class: "kutu-ust" }, el("h2", {}, ikon("akis", "ik h2-ik"), "Son 24 saat"), el("span", { class: "kutu-not" }, toplam.toLocaleString("tr-TR") + " manşet")),
      el("div", { class: "cubuklar", role: "img", "aria-label": "Son 24 saatte saat başına manşet sayısı" },
        dilim.map((x, i) => el("button", { type: "button", class: "cubuk" + (i === 23 ? " simdi" : ""), style: "--y:" + (x.n / tepe).toFixed(3),
          title: iki(new Date(x.bas * 1000).getHours()) + ".00 · " + x.n + " manşet",
          onclick: () => saatAc(x.bas) }))),
      el("div", { class: "cubuk-etiket", "aria-hidden": "true" },
        [0, 6, 12, 18, 23].map(i => el("span", { style: "--x:" + (i / 23) }, i === 23 ? "şimdi" : iki(new Date(dilim[i].bas * 1000).getHours()) + ".00"))));
  };
  /* bir saatin dökümü: o saat en çok yazılan olaylar + manşetlerde duran tekil haberler */
  const saatAc = bas => {
    const d = saatler().find(x => x.bas === bas), ad = iki(new Date(bas * 1000).getHours());
    if (!d) return;
    const icinde = h => h.t >= bas && h.t < bas + 3600;
    const olay = K.map(k => ({ k, n: k.l.filter(icinde).length, dogdu: icinde(k.ilk) })).filter(x => x.n).sort((a, b) => b.n - a.n || b.k.n - a.k.n);
    const tek = tumManset().filter(h => icinde(h) && !kumeOf.has(h.u)).sort((a, b) => b.t - a.t);
    cekmeceAc("Son 24 saat", ["saat", ad],
      el("div", { class: "c-bilgi-ust" }, el("h2", {}, gunAdi(new Date(bas * 1000)) + " " + ad + ".00 – " + ad + ".59"),
        el("p", {}, d.n.toLocaleString("tr-TR") + " manşet toplandı" + (olay.length ? " · " + olay.length + " olay yazıldı" : ""))),
      olay.length ? el("div", { class: "sa-bolum" }, el("h3", {}, "Bu saatte en çok yazılanlar"),
        el("ol", { class: "sa-olaylar" }, olay.slice(0, 12).map(({ k, n, dogdu }) => el("li", {}, el("button", { type: "button", onclick: () => kumeAc(k) },
          el("b", {}, k.temsil.b),
          el("span", {}, logoYigini(k.kaynak, 4), n + " manşet bu saatte · toplam " + k.n + " kaynak", dogdu ? el("em", {}, "İlk bu saatte") : null)))))) : null,
      tek.length ? el("div", { class: "sa-bolum" }, el("h3", {}, "Tek kaynağın yazdıkları"),
        el("ul", { class: "c-liste" }, tek.slice(0, 30).map(h => el("li", {}, el("div", {}, baglanti(h, "c-baslik", h.b),
          el("div", { class: "c-satir-alt" }, logo(h.k, "logo mini"), el("b", {}, h.k.ad), zaman(h.t), el("span", { class: "c-isler" }, kaydetDugme(h)))))))) : null,
      !olay.length && !tek.length ? el("p", { class: "c-bos" }, "Bu saatten manşetlerde duran haber yok.") : null);
  };

  /* ---------- son dakika şeridi ---------- */
  const seritCiz = () => {
    const l = tumManset().filter(h => h.t && ["gazeteler", "internet", "tv-radyo", "ekonomi", "spor"].includes(h.k.kat))
      .sort((a, b) => b.t - a.t);
    const gor = new Set(), sec = [];
    for (const h of l) { const kume = kumeOf.get(h.u); const a = kume ? "k" + kume.id : h.u; if (gor.has(a)) continue; gor.add(a); sec.push(h); if (sec.length === 14) break; }
    const oge = h => el("a", { href: h.u, ...dis, tabindex: "-1", onclick: () => okuduIsaretle(h.u) },
      el("time", {}, saat(new Date(h.t * 1000))), el("b", {}, h.k.ad), h.b);
    const ic = $("#serit-ic");
    ic.textContent = "";
    ic.append(el("div", { class: "serit-kayan" }, sec.map(oge), sec.map(oge)));
    ic.style.setProperty("--sure", (sec.length * 6) + "s");
    $("#son-dakika").hidden = !sec.length;
  };

  const kaynakAdlari = (l, n) => l.slice(0, n).map(k => k.ad).join(", ") + (l.length > n ? " ve " + (l.length - n) + " kaynak daha" : "");

  /* ---------- 4. tur 21.12.2026: kapsam çubuğu, yayılma eğrisi, bugünün nabzı ----------
     Kapsam: olayı hangi basın kesimi yazdı (Data Viz Project: yığılmış çubuk). Kategori renkleri sekmelerle aynı. */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const kapsamSay = k => {
    const m = new Map(), adlar = new Map(V.kategoriler.map(c => [c.id, c.ad]));
    for (const s of k.kaynak) m.set(s.kat, (m.get(s.kat) || 0) + 1);
    return [...m].map(([kat, n]) => ({ kat, n, ad: adlar.get(kat) || kat })).sort((a, b) => b.n - a.n);
  };
  const kapsamCubuk = (k, sinif) => {
    const d = kapsamSay(k), ozet = d.map(x => x.ad + " " + x.n).join(" · ");
    return el("span", { class: "kapsam" + (sinif ? " " + sinif : ""), role: "img", "aria-label": "Kimler yazdı: " + ozet, title: ozet },
      d.map((x, i) => el("i", { style: katRenk(x.kat) + "; flex-grow: " + x.n + "; --i: " + i })));
  };
  const kapsamCumle = k => {
    const d = kapsamSay(k);
    if (k.n >= 4 && d[0].n / k.n >= 0.6) return "Çoğunlukla " + d[0].ad + " yazdı (" + d[0].n + "/" + k.n + ")";
    return d.length >= 2 ? "Basının " + d.length + " ayrı kesiminde yer aldı" : "Yalnız " + d[0].ad + " yazdı";
  };
  const zamanEtiket = t => { const d = new Date(t * 1000), g = gunAdi(d); return (g === "Bugün" ? "" : g + " ") + saat(d); };
  /* Yayılma eğrisi: her nokta bir manşet; yatay zaman, dikey kaçıncı manşet olduğu. Eğri ne kadar dikse olay o kadar hızlı yayılmış. */
  const yayilma = k => {
    const l = k.l, t0 = l[0].t, t1 = l[l.length - 1].t;
    if (l.length < 4 || t1 - t0 < 300) return null;
    const W = 560, H = 156, sol = 10, sag = 10, ust = 12, alt = 10, gw = W - sol - sag, gh = H - ust - alt;
    // Uzun sessizlik (toplam sürenin %40'ından fazlası) ekseni ezmesin: o aralık sabit dar bir "kırık" olarak çizilir.
    const bosluk = l.slice(1).map((h, i) => h.t - l[i].t), kirik = bosluk.map(b => b > (t1 - t0) * 0.4);
    const kn = kirik.filter(Boolean).length, kw = gw * 0.07, etkin = Math.max(1, bosluk.reduce((t, b, i) => t + (kirik[i] ? 0 : b), 0));
    const xs = [sol]; bosluk.forEach((b, i) => xs.push(xs[i] + (kirik[i] ? kw : b / etkin * (gw - kw * kn))));
    const y = i => ust + gh - (i + 1) / l.length * gh;
    let yol = "M" + sol + " " + (ust + gh), isaret = "", sessiz = null;
    l.forEach((h, i) => { yol += " H" + xs[i].toFixed(1) + " V" + y(i).toFixed(1); });
    kirik.forEach((v, i) => {
      if (!v) return;
      const mx = (xs[i] + xs[i + 1]) / 2, my = y(i);
      isaret += '<path class="yy-bosluk" d="M' + (mx - 6).toFixed(1) + " " + my.toFixed(1) + 'h12"/><path class="yy-kirik" d="M' + (mx - 6).toFixed(1) + " " + (my + 6).toFixed(1) + "l4 -12M" + (mx + 2).toFixed(1) + " " + (my + 6).toFixed(1) + 'l4 -12"/>';
      if (!sessiz || bosluk[i] > sessiz.s) sessiz = { s: bosluk[i], a: l[i].t, b: l[i + 1].t };
    });
    const yari = l[Math.ceil(l.length / 2) - 1].t - t0;
    const kutu = el("div", { class: "yayilma" },
      el("div", { class: "yy-ust" }, el("span", {}, "Yayılma eğrisi"), el("em", {}, "her nokta bir manşet")));
    const cizim = el("div", { class: "yy-cizim" });
    cizim.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(l.length + " manşetin zamana göre yayılışı") + '">' +
      [0.25, 0.5, 0.75].map(o => '<line class="yy-izgara" x1="' + sol + '" x2="' + (W - sag) + '" y1="' + (ust + gh * o).toFixed(1) + '" y2="' + (ust + gh * o).toFixed(1) + '"/>').join("") +
      '<path class="yy-alan" d="' + yol + " V" + (ust + gh) + ' Z"/><path class="yy-cizgi" pathLength="1" d="' + yol + '"/>' + isaret +
      l.map((h, i) => '<circle class="yy-n' + (i === 0 ? " ilk" : "") + '" data-i="' + i + '" cx="' + xs[i].toFixed(1) + '" cy="' + y(i).toFixed(1) +
        '" r="5" style="--kat: var(--k-' + esc(h.k.kat) + "); --i: " + i + '"><title>' + esc(h.k.ad + " · " + (h.saatsiz ? "saati belirsiz" : zamanEtiket(h.t))) + "</title></circle>").join("") + "</svg>";
    cizim.addEventListener("click", e => {
      const n = e.target.closest("circle"); if (!n) return;
      const li = $$(".c-zaman li")[+n.dataset.i]; if (!li) return;
      li.scrollIntoView({ block: "center", behavior: "smooth" });
      li.classList.remove("parla-li"); void li.offsetWidth; li.classList.add("parla-li");
    });
    kutu.append(cizim,
      el("div", { class: "yy-eksen", "aria-hidden": "true" }, el("span", {}, zamanEtiket(t0)), el("span", {}, l.length + " manşet · " + sureYaz(t1 - t0)), el("span", {}, zamanEtiket(t1))),
      sessiz ? el("p", { class: "yy-not" }, zamanEtiket(sessiz.a) + " ile " + zamanEtiket(sessiz.b) + " arasında ", el("b", {}, sureYaz(sessiz.s)), " yeni manşet yok; eksen o aralıkta kısaltıldı.")
        : el("p", { class: "yy-not" }, "Manşetlerin yarısı ilk ", el("b", {}, sureYaz(yari)), " içinde çıktı."));
    return kutu;
  };
  /* Bugünün nabzı (landdding: tek kutuda etiketli sayı hücreleri; sent.dm: köşe artıları) */
  const nabizKutu = () => {
    const hepsi = tumManset().filter(h => h.t), simdi = Date.now() / 1000;
    const gece = new Date(); gece.setHours(0, 0, 0, 0);
    const dilim = saatler(), bugun = dilim.reduce((t, d) => t + (d.bas >= gece.getTime() / 1000 ? d.n : 0), 0);
    const sonSaat = hepsi.filter(h => simdi - h.t < 3600 && h.t <= simdi + 300).length;
    const enCok = [...dilim].sort((a, b) => b.n - a.n)[0], tepe = enCok.n ? [enCok.bas, enCok.n] : null;
    let hiz = null;
    for (const k of K) {
      if (k.n < 5 || simdi - k.son > 86400) continue;
      const g = new Set();
      for (const h of k.l) { g.add(h.k.id); if (g.size === 5) { const s = h.t - k.ilk.t; if (s >= 60 && (!hiz || s < hiz.s)) hiz = { s, k }; break; } }
    }
    const hucre = (deger, etiket, altYazi, is, say) => el(is ? "button" : "div", { class: "nb-hucre", type: is ? "button" : null, onclick: is || null },
      el("span", { class: "nb-etiket" }, etiket),
      el("b", { class: "nb-say", "data-say": say ? "" : null }, deger),
      el("span", { class: "nb-alt" }, altYazi, is ? el("span", { class: "nb-ok", "aria-hidden": "true" }, " →") : null));
    return el("div", { class: "nabiz-kutu", "aria-label": "Bugünün nabzı" },
      hucre(bugun.toLocaleString("tr-TR"), "Bugün", "manşet toplandı", null, true),
      hucre(String(sonSaat), "Son 1 saat", "yeni manşet", () => gorunumSec("akis"), true),
      hucre(String(K.filter(k => k.n >= 3).length), "Ortak olay", "en az 3 kaynak yazdı", null, true),
      hiz ? hucre(sureYaz(hiz.s), "En hızlı yayılan", "sürede 5 kaynağa ulaştı", () => kumeAc(hiz.k)) : null,
      tepe ? hucre(iki(new Date(tepe[0] * 1000).getHours()) + ".00", "En hareketli saat", tepe[1] + " manşet", () => saatAc(tepe[0])) : null,
      ["sol-ust", "sag-ust", "sol-alt", "sag-alt"].map(c => el("i", { class: "nb-arti " + c, "aria-hidden": "true" })));
  };

  /* ---------- gündem bentosu ---------- */
  const kumeKarti = (k, buyuk) => el("button", { type: "button", class: "olay" + (buyuk ? " buyuk" : "") + (k.g ? "" : " resimsiz"),
      style: katRenk(k.temsil.k.kat), onclick: () => kumeAc(k), "data-gez": "" },
    k.g ? resim(k.g, "arka", logo(k.temsil.k, "logo olay-logo")) : logo(k.temsil.k, "logo olay-logo"),
    el("span", { class: "olay-sayi" }, el("b", {}, String(k.n)), " kaynak yazdı"),
    el("span", { class: "olay-alt" },
      el("h3", {}, k.temsil.b),
      el("span", { class: "olay-meta" }, logoYigini(k.kaynak, buyuk ? 6 : 4),
        el("span", {}, "İlk ", el("b", {}, k.ilk.k.ad), " · " + once(k.ilk.t))),
      kapsamCubuk(k)));

  /* AA'nın "EN SON" sütunu gibi: en yeni 14 manşet (dar ekranda 9), noktalı zaman çizgisi; aynı olay bir kez */
  const enSon = () => {
    const gor = new Set(), l = [], kez = new Map();
    for (const h of tumManset().filter(h => h.t && h.k.kat !== "resmi").sort((a, b) => b.t - a.t)) {
      const k = kumeOf.get(h.u), a = k ? "k" + k.id : h.u, n = kez.get(h.k.id) || 0;
      if (gor.has(a) || n === 2) continue;                       // bir kaynak sütunu doldurmasın (NTV Spor aynı dakikada 9 haber geçiyor)
      gor.add(a); kez.set(h.k.id, n + 1); l.push(h); if (l.length === 14) break;
    }
    return el("div", { class: "kutu en-son" },
      el("div", { class: "kutu-ust" }, el("h2", {}, el("span", { class: "nabiz-nokta", "aria-hidden": "true" }), "En son"),
        el("button", { type: "button", class: "kutu-bag", onclick: () => gorunumSec("akis") }, "Tüm akış →")),
      el("ol", {}, l.map(h => el("li", { style: katRenk(h.k.kat) },
        el("span", { class: "es-ust" }, el("b", {}, h.k.ad), zaman(h.t)),
        baglanti(h, "es-baslik", h.b)))));
  };
  const gorunumSec = g => { durum.gorunum = g; sakla("gorunum", g); durum.ara = ""; $("#ara").value = ""; durum.akisSinir = 120; adresYaz(true); ciz(); window.scrollTo({ top: 0 }); };

  const sayacBaslat = kok => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const b of kok.querySelectorAll(".olay-sayi b, .nb-say[data-say]")) {
      const hedef = +b.textContent.replace(/\./g, ""), bas = performance.now(), sure = 650;
      const adim = t => { const x = Math.min(1, (t - bas) / sure), e = 1 - Math.pow(1 - x, 4); b.textContent = Math.round(hedef * e).toLocaleString("tr-TR"); if (x < 1) requestAnimationFrame(adim); };
      b.textContent = "0"; requestAnimationFrame(adim);
    }
  };
  const gundem = () => {
    if (K.length < 3) return null;
    const ilk = K.slice(0, 5);
    const kelimeler = gundemKelimeleri();
    return el("section", { class: "gundem", "aria-labelledby": "gundem-b" },
      el("div", { class: "bolum-kucuk" }, el("h2", { id: "gundem-b" }, el("span", { class: "nabiz-nokta", "aria-hidden": "true" }), "Gündem"),
        el("span", {}, K.filter(k => k.n >= 3).length + " olay birden çok kaynakta")),
      el("div", { class: "bento" }, ilk.map((k, i) => { const o = kumeKarti(k, i === 0); o.style.setProperty("--i", i); return o; })),
      nabizKutu(),
      el("div", { class: "gundem-alt" },
        el("div", { class: "kutu olay-listesi" },
          el("div", { class: "kutu-ust" }, el("h2", {}, ikon("gazeteler", "ik h2-ik"), "Gündemde daha fazla"), el("span", { class: "kutu-not" }, "kaynak sayısına göre")),
          el("ol", {}, K.slice(5, 13).map((k, i) => el("li", {},
            el("button", { type: "button", onclick: () => kumeAc(k), "data-gez": "" },
              el("span", { class: "sira" }, String(i + 6)),
              el("span", { class: "ol-metin" }, el("b", {}, k.temsil.b), el("span", {}, logoYigini(k.kaynak, 4), k.n + " kaynak · " + once(k.son)),
                kapsamCubuk(k, "ince"),
                el("span", { class: "diger-adlar" }, kaynakAdlari(k.kaynak, 4)))))))),
        enSon(),
        el("div", { class: "yan" },
          kelimeler.length ? el("div", { class: "kutu kelimeler" },
            el("div", { class: "kutu-ust" }, el("h2", {}, ikon("gundem", "ik h2-ik"), "Gündem kelimeleri"), el("span", { class: "kutu-not" }, "24 saat")),
            el("div", { class: "cipler" }, kelimeler.map(x => el("button", { type: "button", class: "kelime", style: "--g:" + Math.min(1, x.n / kelimeler[0].n).toFixed(2),
              onclick: () => aramaYap(x.ad) }, x.ad, el("span", {}, String(x.n)))))) : null,
          cizelge(),
          el("div", { class: "kutu deprem-kutu", id: "kutu-deprem" }, el("p", { class: "c-bos" }, "Depremler yükleniyor…")))),
      el("div", { class: "gundem-bilgi" },
        el("div", { class: "kutu", id: "kutu-piyasa" }, el("p", { class: "c-bos" }, "Piyasalar yükleniyor…")),
        el("div", { class: "kutu", id: "kutu-hava" }, el("p", { class: "c-bos" }, "Hava durumu yükleniyor…"))));
  };

  /* ---------- kaynak şeridi ---------- */
  const kaynakSeridi = liste => el("section", { class: "kaynak-serit-alan" },
    el("div", { class: "bolum-kucuk" }, el("h2", {}, "Kaynaklar"), el("span", {}, "renkli halka: son 45 dakikada yeni manşet")),
    el("div", { class: "serit" }, liste.map(k => el("button", { type: "button", style: katRenk(k.kat), title: k.ad, onclick: () => kaynakAc(k) },
      el("span", { class: "halka" + (yeniMi45((manset(k.id)[0] || {}).t) ? " yeni" : "") },
        k.logo ? el("img", { src: k.logo, alt: "" }) : el("span", { class: "harf" }, harf(k))),
      el("span", { class: "s-isim" }, k.ad)))));

  /* ---------- kart ---------- */
  const kumeRozeti = h => {
    const k = kumeOf.get(h.u);
    return k && k.n >= 3 ? el("button", { type: "button", class: "kume-rozet", title: "Bu olayı yazan " + k.n + " kaynak", onclick: e => { e.preventDefault(); kumeAc(k); } },
      logoYigini(k.kaynak.filter(x => x.id !== h.k?.id), 3), "+" + (k.n - 1) + " kaynak") : null;
  };
  const kart = (k, sira) => {
    let m = manset(k.id).map(h => ({ ...h, k }));
    if (durum.ara) { const a = kucuk(durum.ara); m = [...m.filter(h => kucuk(h.b).includes(a)), ...m.filter(h => !kucuk(h.b).includes(a))]; }
    const takipte = durum.takip.has(k.id);
    const ust = el("header", { class: "kart-ust" },
      el("button", { type: "button", class: "logo-dugme", onclick: () => kaynakAc(k), "aria-label": k.ad + " manşetleri" }, logo(k)),
      el("div", { class: "kart-kimlik" },
        el("button", { type: "button", class: "kart-isim", onclick: () => kaynakAc(k) }, vurgula(k.ad)),
        el("div", { class: "kart-alt" },
          k.il ? el("span", { class: "cip il" }, k.il) : el("span", { class: "cip" }, k.katAd),
          m.length && m[0].t ? zaman(m[0].t) : null,
          bayatMi(k.id) ? el("span", { class: "cip eski-cip", title: "Bu kaynağın akışında bir haftadır yeni haber yok" }, "Yeni haber yok") : null)),
      yildizDugme(k));

    let govde, resimKutu = null;
    if (!m.length) {
      govde = el("div", { class: "kart-bos" },
        el("p", {}, k.rss ? "Şu an manşet alınamadı." : "Bu kaynak manşet yayımlamıyor; haberleri kendi sitesinde."),
        el("a", { class: "git", href: k.site, ...dis }, alanAdi(k.site) + " ↗"));
    } else {
      const [ilk, ...kalan] = m;
      if (ilk.g) resimKutu = el("a", { class: "kart-resim", href: ilk.u, ...dis, tabindex: "-1", "aria-hidden": "true", onclick: () => okuduIsaretle(ilk.u) }, resim(ilk.g, ""));
      govde = el("div", { class: "kart-govde" },
        el("div", { class: "manset-satir" }, baglanti(ilk, "manset", yeniMi45(ilk.t) ? el("span", { class: "rozet" }, "Yeni") : null, vurgula(ilk.b)), kaydetDugme(ilk)),
        kumeRozeti(ilk),
        el("ul", { class: "diger" }, kalan.slice(0, 3).map(h => el("li", {},
          h.g ? resim(h.g, "kucuk-resim") : null,
          el("div", { class: "metin" }, baglanti(h, "", vurgula(h.b)), h.t ? zaman(h.t) : null)))),
        el("div", { class: "kart-dip" },
          el("a", { class: "git", href: k.site, ...dis }, alanAdi(k.site) + " ↗"),
          m.length > 4 ? el("button", { type: "button", class: "tumu", onclick: () => kaynakAc(k) }, "Tüm manşetler (" + m.length + ")") : null));
    }
    return el("article", { class: "kart" + (takipte ? " takipte" : ""), id: "k-" + k.id, style: "--i:" + Math.min(sira, 14) + ";" + katRenk(k.kat) },
      ust, resimKutu, govde);
  };

  /* ---------- akış satırı ---------- */
  const satir = (h, ek) => el("li", { class: "akis-satir", style: katRenk(h.k.kat), "data-t": h.t },
    el("time", { class: "akis-saat" }, saat(new Date(h.t * 1000))),
    el("div", { class: "akis-govde" },
      baglanti(h, "akis-baslik", yeniMi45(h.t) ? el("span", { class: "rozet" }, "Yeni") : null, vurgula(h.b)),
      el("span", { class: "akis-kaynak" }, logo(h.k), el("b", {}, h.k.ad), el("span", { class: "cip" }, h.k.il || h.k.katAd), once(h.t),
        ek ? el("button", { type: "button", class: "kume-rozet", onclick: () => kumeAc(ek) }, logoYigini(ek.kaynak.filter(x => x.id !== h.k.id), 3), "+" + (ek.n - 1) + " kaynak") : null, kaydetDugme(h))),
    h.g ? el("a", { href: h.u, ...dis, tabindex: "-1", "aria-hidden": "true", class: "akis-resim-a" }, resim(h.g, "akis-resim")) : el("span"));

  /* ---------- çekmece (olay / kaynak / piyasa / hava / deprem / sonra oku) ----------
     5. tur 27.12.2026: her çekmecenin adresi var (#olay=…, #kaynak=…, #pencere=…). Açmak geçmişe bir adım ekler;
     geri tuşu çekmeceyi kapatır (iç içe açıldıysa öncekine döner), adres paylaşılınca aynı pencere açılır.
     history.state.cekmece = bu adıma kadar kaç çekmece üst üste açıldı; Kapat hepsini birden geri alır. */
  let oncekiOdak = null, cekmeceZam, pencere = null, adresten = false, bekleyen = null;
  const arkaPlan = kapali => { for (const x of document.body.children) if (!["cekmece", "duyuru"].includes(x.id) && x.tagName !== "SCRIPT") x.inert = kapali; };
  const cekmeceAc = (baslik, adres, ...icerik) => {
    const c = $("#cekmece"), ic = $("#cekmece-ic"), acikti = document.body.classList.contains("cekmece-acik");
    const ayni = acikti && pencere && pencere.join("=") === adres.join("=");
    clearTimeout(cekmeceZam);
    if (!acikti) oncekiOdak = document.activeElement;
    ic.textContent = "";
    ic.append(...icerik.filter(Boolean));
    $("#cekmece-baslik").textContent = baslik;
    pencere = adres; bekleyen = null;
    if (!adresten && !ayni) adresYaz(true, { cekmece: (history.state?.cekmece || 0) + 1 });
    $("#cekmece-geri").hidden = !(history.state?.cekmece > 1);
    c.hidden = false;
    document.body.classList.add("cekmece-acik");
    arkaPlan(true);
    requestAnimationFrame(() => { c.classList.add("acik"); if (!ayni) $("#cekmece-kapat").focus({ preventScroll: true }); });
    if (!ayni) ic.scrollTop = 0;
  };
  const cekmeceGizle = () => {   // yalnız ekrandan kaldırır, adrese dokunmaz
    pencere = null;
    if (!document.body.classList.contains("cekmece-acik")) return;
    const c = $("#cekmece");
    c.classList.remove("acik");
    document.body.classList.remove("cekmece-acik");
    arkaPlan(false);
    clearTimeout(cekmeceZam);
    cekmeceZam = setTimeout(() => { c.hidden = true; }, 280);
    if (oncekiOdak?.isConnected) oncekiOdak.focus({ preventScroll: true });
  };
  const cekmeceKapat = () => {
    if (!pencere) return;
    const adim = history.state?.cekmece;
    cekmeceGizle();
    if (adim) history.go(-adim); else adresYaz(false);
  };
  const PENCERELER = { piyasa: () => kur ? kurAc() : (bekleyen = "piyasa"), hava: () => hava ? havaAc() : (bekleyen = "hava"),
    deprem: () => depremAc(), kayitli: () => kayitliAc() };
  const pencereAc = () => {      // adres çubuğundaki pencereyi açar; yoksa açık olanı kaldırır
    const p = new URLSearchParams(location.hash.slice(1)), tur = ["olay", "kaynak", "pencere", "saat"].find(t => p.has(t));
    if (!tur) { bekleyen = null; return cekmeceGizle(); }
    const d = p.get(tur);
    const is = tur === "saat" ? (x => x && (() => saatAc(x.bas)))(saatler().find(x => new Date(x.bas * 1000).getHours() === +d)) : tur === "pencere" ? PENCERELER[d] : tur === "olay" ? (k => k && (() => kumeAc(k)))(olayBul(d)) : (k => k && (() => kaynakAc(k)))(kaynaklar().find(k => k.id === d));
    if (is) { adresten = true; try { is(); } finally { adresten = false; } return; }
    if (tur === "olay") duyur("Bu olay artık manşetlerde değil");
    pencere = [tur, d]; cekmeceKapat();
  };

  /* olayın paylaşılabilir anahtarı: küme numarası her saat değişir, haber adresi değişmez. En uzun kalacak iki haberin özeti yazılır
     (veri 24 saatlikse en yeniler, değilse RSS'te en geç düşecekler); ikisinden biri duruyorsa bağlantı olayı bulur. */
  const ozet = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
  const kalanOmur = h => {
    if (V.olay) return h.t;
    const l = manset(h.k.id), sira = l.findIndex(x => x.u === h.u), bas = l[0]?.t || 0, son = l[l.length - 1]?.t || 0;
    return (l.length - sira) * (bas - son) / l.length;
  };
  const olayAnahtar = k => {
    const l = [...k.l].sort((a, b) => kalanOmur(b) - kalanOmur(a));
    return [l[0], l.find(h => h.k.id !== l[0].k.id)].filter(Boolean).map(h => ozet(h.u)).join(".");
  };
  const olayBul = anahtar => {
    for (const a of anahtar.split(".")) { const k = K.find(k => k.l.some(h => ozet(h.u) === a)); if (k) return k; }
    return null;
  };

  const paylasVeri = async veri => {
    try {
      if (navigator.share) await navigator.share(veri);
      else { await navigator.clipboard.writeText(veri.text + "\n" + veri.url); duyur("Bağlantı kopyalandı"); }
    } catch (_) {}
  };
  const paylas = h => paylasVeri({ title: h.b, text: h.b + " (" + h.k.ad + ")", url: h.u });
  const olayPaylas = k => paylasVeri({ title: k.temsil.b, text: k.temsil.b + " · " + k.n + " kaynak yazdı",
    url: location.origin + location.pathname + "#olay=" + olayAnahtar(k) });
  const paylasDugme = h => { const b = el("button", { type: "button", class: "paylas", "aria-label": "Paylaş", title: "Paylaş", onclick: () => paylas(h) }); b.append(ikon("paylas")); return b; };

  const kumeAc = k => {
    const ilkSaat = k.ilk.t, sonSaat = k.l[k.l.length - 1].t;
    cekmeceAc("Olay", ["olay", olayAnahtar(k)],
      el("div", { class: "c-olay-ust", style: katRenk(k.temsil.k.kat) },
        k.g ? el("div", { class: "c-gorsel" }, resim(k.g, "")) : null,
        el("div", { class: "c-olay-satir" }, el("p", { class: "c-sayi" }, el("b", {}, k.n + " kaynak"), " bu olayı yazdı"),
          el("button", { type: "button", class: "hap c-olay-paylas", onclick: () => olayPaylas(k) }, ikon("paylas"), "Olayı paylaş")),
        el("h2", {}, k.temsil.b),
        el("div", { class: "c-ozet" },
          el("div", {}, el("span", {}, "İlk yazan"), el("b", {}, k.ilk.k.ad), el("em", {}, saat(new Date(ilkSaat * 1000)))),
          el("div", {}, el("span", {}, "Son"), el("b", {}, k.l[k.l.length - 1].k.ad), el("em", {}, saat(new Date(sonSaat * 1000)))),
          el("div", {}, el("span", {}, "Yayılma"), el("b", {}, sureYaz(sonSaat - ilkSaat)), el("em", {}, k.l.length + " manşet"))),
        el("div", { class: "c-kapsam" },
          el("div", { class: "yy-ust" }, el("span", {}, "Kimler yazdı"), el("em", {}, kapsamCumle(k))),
          kapsamCubuk(k, "kalin"),
          el("ul", {}, kapsamSay(k).map(x => el("li", { style: katRenk(x.kat) }, el("span", { class: "kat-nokta" }), x.ad, el("b", {}, String(x.n))))))),
      yayilma(k),
      el("h3", { class: "c-ara-baslik" }, "Kim, ne zaman, nasıl yazdı"),
      el("ol", { class: "c-zaman" }, k.l.map((h, i) => el("li", { style: katRenk(h.k.kat) },
        el("span", { class: "c-nokta" + (i === 0 ? " ilk" : "") }),
        el("div", { class: "c-satir-ust" }, logo(h.k, "logo mini"), el("b", {}, h.k.ad), el("time", {}, h.saatsiz ? "saati belirsiz" : gunAdi(new Date(h.t * 1000)) === "Bugün" ? saat(new Date(h.t * 1000)) : once(h.t)),
          i === 0 ? el("span", { class: "rozet ilk-rozet" }, "İlk") : null, el("span", { class: "c-isler" }, kaydetDugme(h), paylasDugme(h))),
        baglanti(h, "c-baslik", h.b)))));
  };
  const sureYaz = s => s < 3600 ? Math.max(1, Math.round(s / 60)) + " dk" : s < 86400 ? (s / 3600).toFixed(s < 36000 ? 1 : 0).replace(".", ",") + " sa" : Math.round(s / 86400) + " gün";

  const kaynakAc = k => {
    const m = manset(k.id).map(h => ({ ...h, k }));
    cekmeceAc(k.katAd, ["kaynak", k.id],
      el("div", { class: "c-kaynak-ust", style: katRenk(k.kat) },
        logo(k, "logo buyuk-logo"),
        el("div", {}, el("h2", {}, k.ad), el("p", {}, k.il ? k.il + " · " : "", k.katAd, m[0]?.t ? " · son manşet " + once(m[0].t) : "")),
        yildizDugme(k)),
      el("div", { class: "c-dugmeler" },
        el("a", { class: "git c-git", href: k.site, ...dis, style: katRenk(k.kat) }, alanAdi(k.site) + " sitesine git", ikon("dis-baglanti", "ik git-ik")),
        el("button", { type: "button", class: "hap c-kars", onclick: () => {
          const l = (durum.kars && durum.kars.length ? durum.kars : karsListe().map(x => x.id)).filter(id => id !== k.id);
          durum.kars = [k.id, ...l].slice(0, 4); durum.gorunum = "karsilastir"; sakla("kars", durum.kars); cekmeceGizle(); adresYaz(true); ciz(); window.scrollTo({ top: 0 }); } },
          ikon("degistir", "ik"), "Karşılaştır")),
      m.length ? el("ul", { class: "c-liste" }, m.map(h => el("li", {},
        h.g ? el("a", { href: h.u, ...dis, tabindex: "-1", "aria-hidden": "true" }, resim(h.g, "c-kucuk")) : null,
        el("div", {}, baglanti(h, "c-baslik", h.b),
          el("div", { class: "c-satir-alt" }, h.t ? zaman(h.t) : null, kumeRozeti(h), el("span", { class: "c-isler" }, kaydetDugme(h), paylasDugme(h)))))))
        : el("p", { class: "c-bos" }, k.rss ? "Şu an manşet alınamadı." : "Bu kaynak manşet yayımlamıyor; haberleri kendi sitesinde."));
  };
  /* sonra oku listesi */
  const kayitliAc = () => {
    const kay = new Map(kaynaklar().map(k => [k.id, k]));
    const l = kayitli.map(h => ({ ...h, k: kay.get(h.kid) || { id: h.kid, ad: alanAdi(h.u), kat: "gazeteler", site: h.u } }));
    const okunmus = kayitli.filter(h => okunan.has(h.u)).length;
    cekmeceAc("Sonra oku", ["pencere", "kayitli"],
      el("div", { class: "c-bilgi-ust" }, el("h2", {}, "Sonra oku"),
        el("p", {}, l.length ? l.length + " haber · liste yalnız bu cihazda durur" : "Liste yalnız bu cihazda durur")),
      l.length ? el("ul", { class: "c-liste c-kayitli" }, l.map(h => el("li", {},
        h.g ? el("a", { href: h.u, ...dis, tabindex: "-1", "aria-hidden": "true", onclick: () => okuduIsaretle(h.u) }, resim(h.g, "c-kucuk")) : null,
        el("div", {}, baglanti(h, "c-baslik", h.b),
          el("div", { class: "c-satir-alt" }, logo(h.k, "logo mini"), el("b", {}, h.k.ad), h.t ? zaman(h.t) : null, el("span", { class: "c-isler" }, kaydetDugme(h), paylasDugme(h)))))))
        : el("p", { class: "c-bos c-kayit-bos" }, "Henüz kaydettiğin haber yok. Başlıkların yanındaki ", ikon("kaydet", "ik satir-ik"), " işaretine dokun, haber buraya gelsin."),
      okunmus ? el("button", { type: "button", class: "hap", onclick: () => { kayitli = kayitli.filter(h => !okunan.has(h.u)); sakla("kayitli", kayitli); kayitSayisi();
        for (const b of $$(".kaydet")) kaydetYaz(b, kayitliMi(b.dataset.u)); kayitliAc(); } }, "Okuduklarımı çıkar (" + okunmus + ")") : null);
  };
  $("#kayit-cip").addEventListener("click", kayitliAc);
  $("#cekmece-geri").addEventListener("click", () => history.back());
  $("#cekmece-kapat").addEventListener("click", cekmeceKapat);
  $("#cekmece-perde").addEventListener("click", cekmeceKapat);

  /* ---------- sekmeler ---------- */
  const sekmeler = () => {
    const nav = $("#kategoriler");
    nav.textContent = "";
    for (const k of [{ id: "one", ad: "Öne çıkanlar" }, ...V.kategoriler]) {
      nav.append(el("button", { type: "button", role: "tab", "aria-selected": durum.kat === k.id, "data-kat": k.id, tabindex: durum.kat === k.id ? 0 : -1,
        style: k.id === "one" ? "--kat: var(--kirmizi)" : katRenk(k.id),
        onclick: () => katSec(k.id) },
        el("span", { class: "kat-ik", "aria-hidden": "true" }, ikon(KAT_IKON[k.id] || "gazeteler")), k.ad,
        k.kaynaklar ? el("span", { class: "sayi" }, String(k.kaynaklar.length)) : null));
    }
    nav.append(el("span", { class: "sekme-cizgi", "aria-hidden": "true" }));
    sekmeSec();
  };
  const katSec = id => {
    durum.kat = id; sakla("kat", id); durum.ara = ""; $("#ara").value = ""; durum.akisSinir = 120;
    adresYaz(true); sekmeSec(); ciz(); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const sekmeSec = () => {
    const nav = $("#kategoriler"), cizgi = nav.querySelector(".sekme-cizgi");
    for (const b of nav.querySelectorAll("button")) {
      const on = b.dataset.kat === durum.kat;
      b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
      if (on) {
        nav.scrollTo({ left: b === nav.firstElementChild ? 0 : b.offsetLeft - nav.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
        // 60fps/BeUI: tek gösterge seçilen sekmeye kayar (iOS eğrisi)
        if (cizgi) { cizgi.style.transform = "translateX(" + (b.offsetLeft + 10) + "px)"; cizgi.style.width = Math.max(0, b.offsetWidth - 20) + "px"; }
      }
    }
  };
  addEventListener("resize", () => { if (V) sekmeSec(); });
  $("#kategoriler").addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const l = [...$("#kategoriler").querySelectorAll("button")], i = l.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const j = e.key === "Home" ? 0 : e.key === "End" ? l.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + l.length) % l.length;
    l[j].focus(); l[j].click();
  });

  for (const b of $$("[data-gorunum]")) {
    b.addEventListener("click", () => { durum.gorunum = b.dataset.gorunum; sakla("gorunum", durum.gorunum); durum.akisSinir = 120; adresYaz(true); ciz(); });
  }

  /* ---------- adres (#kat=spor&q=…&g=akis) ---------- */
  const temelAdres = () => {     // çekmece dışındaki durum
    const p = new URLSearchParams();
    if (durum.kat !== "one") p.set("kat", durum.kat);
    if (durum.ara) p.set("q", durum.ara);
    if (durum.gorunum === "akis") p.set("g", "akis");
    if (durum.gorunum === "karsilastir") { p.set("g", "karsilastir"); p.set("k", ((durum.kars && durum.kars.length) ? durum.kars : karsListe().map(x => x.id)).join(",")); }
    if (durum.kat === "yerel" && durum.il) p.set("il", durum.il);
    return p;
  };
  const adresYaz = (itme, bilgi = null) => {
    const p = temelAdres();
    if (pencere) p.set(...pencere);
    const yeni = p.toString() ? "#" + p.toString() : location.pathname + location.search;
    if (("#" + p.toString()) === location.hash || (!p.toString() && !location.hash)) return;
    history[itme ? "pushState" : "replaceState"](bilgi, "", yeni);
  };
  const adresOku = () => {
    const p = new URLSearchParams(location.hash.slice(1));
    // adreste olmayan değer varsayılana döner (geri tuşu boş adrese dönünce Öne çıkanlar · Gazeteler)
    durum.kat = p.has("kat") && V.kategoriler.some(k => k.id === p.get("kat")) ? p.get("kat") : "one";
    durum.gorunum = ["akis", "karsilastir"].includes(p.get("g")) ? p.get("g") : "kart";
    if (p.get("k")) durum.kars = p.get("k").split(",").filter(id => V.haber[id] || kaynaklar().some(k => k.id === id)).slice(0, 4);
    durum.ara = p.get("q") || ""; $("#ara").value = durum.ara;
    durum.il = p.get("il") || (durum.kat === "yerel" ? oku("il", "") : durum.il);
    durum.akisSinir = 120;
  };
  window.addEventListener("popstate", () => {
    if (!V) return;
    const onceki = temelAdres().toString(), sinir = durum.akisSinir;
    adresOku();
    if (temelAdres().toString() === onceki) durum.akisSinir = sinir;   // yalnız çekmece değişti: sayfayı yeniden çizme, yeri kaybolmasın
    else { sakla("kat", durum.kat); sakla("gorunum", durum.gorunum); sekmeSec(); ciz(); }
    pencereAc();
  });

  /* logo: her zaman Öne çıkanlar · Gazeteler (Kenan 03.12.2026) */
  $(".marka").addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // yeni sekmede açma serbest
    e.preventDefault();
    if (!V) return;
    cekmeceGizle();
    durum.gorunum = "kart"; sakla("gorunum", "kart");
    katSec("one");
  });

  /* ---------- arama ---------- */
  let zam;
  const aramaYap = s => { $("#ara").value = s; durum.ara = s; adresYaz(true); ciz(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  $("#ara").addEventListener("input", e => { clearTimeout(zam); zam = setTimeout(() => { durum.ara = e.target.value.trim(); adresYaz(false); ciz(); }, 140); });

  /* ---------- klavye ---------- */
  const yazmada = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  const gez = yon => {
    const l = $$("[data-gez]").filter(a => a.offsetParent && !a.closest("[hidden]") && (!document.body.classList.contains("cekmece-acik") || a.closest("#cekmece")));
    if (!l.length) return;
    const i = l.indexOf(document.activeElement);
    const h = l[i < 0 ? 0 : Math.max(0, Math.min(l.length - 1, i + yon))];
    h.focus({ preventScroll: true }); h.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  document.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") {
      if (!$("#yardim").hidden) { $("#yardim").hidden = true; return; }
      if (!$("#cekmece").hidden) { cekmeceKapat(); return; }
      if (document.activeElement === $("#ara")) { $("#ara").value = ""; durum.ara = ""; adresYaz(false); ciz(); $("#ara").blur(); }
      return;
    }
    if (yazmada()) return;
    if (pencere && e.key !== "j" && e.key !== "k") return;   // çekmece açıkken arkadaki sayfa kısayollara kapalı
    if (e.key === "/") { e.preventDefault(); $("#ara").focus(); }
    else if (e.key === "j") { e.preventDefault(); gez(1); }
    else if (e.key === "k") { e.preventDefault(); gez(-1); }
    else if (e.key === "g") { $('[data-gorunum="' + (durum.gorunum === "akis" ? "kart" : "akis") + '"]').click(); }
    else if (e.key === "c") { $('[data-gorunum="karsilastir"]').click(); }
    else if (e.key === "?") { $("#yardim").hidden = !$("#yardim").hidden; }
    else if (/^[0-9]$/.test(e.key) && V) { const l = ["one", ...V.kategoriler.map(k => k.id)]; const id = l[+e.key]; if (id) katSec(id); }
  });
  $("#yardim-ac")?.addEventListener("click", () => { $("#yardim").hidden = false; });
  $("#yardim").addEventListener("click", e => { if (e.target === e.currentTarget || e.target.closest(".kapat")) $("#yardim").hidden = true; });

  // Hedefin üstündeki kutular (piyasa, hava, deprem) kayma sürerken dolarsa yer değişir: en çok 4 sn hedefe yeniden gidilir,
  // okur sayfaya dokunduğu anda bırakılır.
  const kayGit = bul => {
    const git = () => bul()?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    kayGit.birak?.();
    git();
    if (!("ResizeObserver" in window)) return;
    const son = new AbortController();
    let ilk = true;
    const g = new ResizeObserver(() => { if (ilk) ilk = false; else git(); });
    g.observe($("#ana"));
    const z = setTimeout(() => son.abort(), 4000);
    son.signal.addEventListener("abort", () => { g.disconnect(); clearTimeout(z); });
    for (const t of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(t, () => son.abort(), { passive: true, signal: son.signal });
    kayGit.birak = () => son.abort();
  };

  /* ---------- telefonda alt sekme çubuğu (Habertürk düzeni) ---------- */
  const altSekme = () => {
    for (const b of $$("#alt-sekme [data-git]")) {
      const g = b.dataset.git;
      const on = (g === "one" && durum.gorunum === "kart" && !durum.ara) || (g === "akis" && durum.gorunum === "akis" && !durum.ara) || (g === "ara" && !!durum.ara);
      b.setAttribute("aria-current", on ? "page" : "false");
    }
  };
  for (const b of $$("#alt-sekme [data-git]")) b.addEventListener("click", () => {
    const g = b.dataset.git;
    if (g === "one") { if (durum.gorunum !== "kart") gorunumSec("kart"); else katSec("one"); }
    else if (g === "akis") gorunumSec("akis");
    else if (g === "kaynak") {
      if (durum.gorunum !== "kart" || durum.ara) gorunumSec("kart");
      kayGit(() => $(".kaynak-serit-alan") || $("#icerik"));
    }
    else if (g === "kayitli") kayitliAc();
    else if (g === "ara") { window.scrollTo({ top: 0 }); $("#ara").focus(); }
  });

  /* ---------- seçim ---------- */
  const secilenKaynaklar = () => {
    const hepsi = kaynaklar();
    if (durum.ara) return hepsi;
    if (durum.kat === "one") {
      // takip edilenler + en taze manşeti olan ilk 12 kaynak (kategori başına en çok 2)
      const takip = hepsi.filter(k => durum.takip.has(k.id));
      const gor = new Set(takip.map(k => k.id)), katSay = {};
      const taze = hepsi.filter(k => manset(k.id).length && !gor.has(k.id) && k.kat !== "resmi")
        .sort((a, b) => (manset(b.id)[0].t || 0) - (manset(a.id)[0].t || 0))
        .filter(k => (katSay[k.kat] = (katSay[k.kat] || 0) + 1) <= 2).slice(0, 12);
      return [...takip, ...taze];
    }
    const l = hepsi.filter(k => k.kat === durum.kat);
    if (durum.kat === "yerel") {
      // seçilen il önce; süzgeç: il > bölge > hepsi (ilin kendi kaynakları başta, sonra il adına göre)
      const f = durum.il ? l.filter(k => k.il === durum.il) : durum.bolge ? l.filter(k => ilBolge[k.il] === durum.bolge) : l;
      const benim = oku("il", "") || "Erzincan";   // il seçilmediyse Erzincan başta (Kenan 15.11.2026)
      return [...f].sort((a, b) => ((b.il === benim) - (a.il === benim)) || trSira(a.il || "", b.il || ""));
    }
    return l;
  };

  /* ---------- il seçici (Yerel Basın) ---------- */
  const pinSvg = () => ikon("konum");
  const ilSecici = () => {
    const yerel = kaynaklar().filter(k => k.kat === "yerel");
    const ilSay = {};
    for (const k of yerel) if (k.il) ilSay[k.il] = (ilSay[k.il] || 0) + 1;
    const iller = Object.keys(ilSay).sort(trSira);
    const bolgeSay = {};
    for (const il of iller) bolgeSay[ilBolge[il]] = (bolgeSay[ilBolge[il]] || 0) + 1;
    const sec = el("select", { id: "il-sec", "aria-label": "İl seç", onchange: e => { durum.il = e.target.value; durum.bolge = ""; sakla("il", durum.il); adresYaz(false); ciz(); } },
      el("option", { value: "" }, "Tüm iller (" + iller.length + ")"),
      iller.map(il => el("option", { value: il, selected: durum.il === il }, il + " · " + ilSay[il])));
    return el("section", { class: "il-secici kutu" },
      el("div", { class: "il-ust" },
        el("div", {}, el("h2", {}, "İlini seç"), el("p", {}, iller.length + " ilden " + yerel.length + " yerel gazete ve haber sitesi. Seçtiğin il hatırlanır ve hep başta gelir.")),
        el("label", { class: "il-sec-kutu" },
          pinSvg(),
          sec)),
      el("div", { class: "bolgeler", role: "group", "aria-label": "Bölge" },
        el("button", { type: "button", "aria-pressed": !durum.il && !durum.bolge, onclick: () => { durum.il = ""; durum.bolge = ""; sakla("il", ""); adresYaz(false); ciz(); } }, "Tümü"),
        Object.keys(BOLGELER).filter(b => bolgeSay[b]).map(b => el("button", { type: "button", "aria-pressed": !durum.il && durum.bolge === b,
          onclick: () => { durum.bolge = b; durum.il = ""; adresYaz(false); ciz(); } }, b, el("span", {}, String(bolgeSay[b]))))));
  };

  const ozetYaz = () => {
    const n = durum.takip.size, o = $("#takip-ozet");
    o.textContent = n ? n + " kaynak takipte" : "Yıldızla, takip ettiklerin başa gelsin";
    if (ONCEKI && V) {
      const yeni = Object.values(V.haber).flat().filter(h => okunmadiMi(h.t) && !okunan.has(h.u)).length;
      if (yeni) o.append(" · ", el("span", { class: "okunmadi-ozet" }, yeni + " yeni manşet"));
    }
  };

  /* ---------- kaynak karşılaştırma (Ground News "Blindspot"un siyasi etiketsiz hâli) ----------
     Seçilen 2–4 kaynak yan yana; satırlar: son 36 saatte en az 3 kaynağın yazdığı olaylar. Hücre: o kaynağın başlığı ya da "yazmadı". */
  const VARSAYILAN_KARS = ["hurriyet", "sozcu", "sabah", "bbc-turkce"];
  const karsListe = () => {
    const tum = new Map(kaynaklar().map(k => [k.id, k]));
    let l = (durum.kars || []).filter(id => tum.has(id));
    if (!l.length) l = [...durum.takip].filter(id => tum.has(id)).slice(0, 4);
    if (l.length < 2) l = [...new Set([...l, ...VARSAYILAN_KARS.filter(id => tum.has(id))])].slice(0, 4);
    durum.kars = l;
    return l.map(id => tum.get(id));
  };
  const karsKaydet = () => { sakla("kars", durum.kars); adresYaz(false); ciz(); };
  const karsilastir = alan => {
    const sec = karsListe();
    const olaylar = K.filter(k => k.n >= 3).slice(0, 30);
    const yazdi = (k, kay) => k.l.filter(h => h.k.id === kay.id).sort((a, b) => a.t - b.t)[0];
    const kapsama = sec.map(kay => olaylar.filter(k => yazdi(k, kay)).length);
    $("#alt-baslik").textContent = olaylar.length + " ortak olay · en az 3 kaynağın yazdığı, son 36 saat";
    const ekle = el("select", { class: "kars-ekle", "aria-label": "Karşılaştırmaya kaynak ekle", disabled: sec.length >= 4,
      onchange: e => { if (e.target.value) { durum.kars = [...durum.kars, e.target.value].slice(0, 4); karsKaydet(); } } },
      el("option", { value: "" }, sec.length >= 4 ? "En çok 4 kaynak" : "+ Kaynak ekle"),
      V.kategoriler.map(kat => el("optgroup", { label: kat.ad },
        kat.kaynaklar.filter(k => V.haber[k.id] && !durum.kars.includes(k.id)).map(k => el("option", { value: k.id }, k.ad + (k.il ? " (" + k.il + ")" : ""))))));
    alan.append(
      el("div", { class: "kars-ust kutu" },
        el("div", { class: "kars-secili" }, sec.map((kay, i) => el("span", { class: "kars-cip", style: katRenk(kay.kat) },
          logo(kay, "logo mini"), el("b", {}, kay.ad),
          el("span", { class: "kars-oran" }, kapsama[i] + "/" + olaylar.length),
          sec.length > 2 ? el("button", { type: "button", class: "kars-cikar", "aria-label": kay.ad + " karşılaştırmadan çıkar",
            onclick: () => { durum.kars = durum.kars.filter(id => id !== kay.id); karsKaydet(); } }, ikon("kapat")) : null)),
          ekle),
        el("p", { class: "kars-not" }, "Her satır, en az üç kaynağın yazdığı bir olay. Boş hücre: o kaynak bu olayı (henüz) yazmadı. Sayı: seçilen kaynağın kaç olayı yazdığı.")),
      olaylar.length ? el("div", { class: "kars-tablo", style: "--sutun:" + sec.length, role: "table", "aria-label": "Kaynak karşılaştırma" },
        el("div", { class: "kars-satir kars-baslik", role: "row" },
          el("span", { role: "columnheader" }, "Olay"),
          sec.map(kay => el("span", { role: "columnheader", style: katRenk(kay.kat) }, logo(kay, "logo mini"), kay.ad))),
        olaylar.map(k => el("div", { class: "kars-satir", role: "row" },
          el("button", { type: "button", class: "kars-olay", role: "rowheader", onclick: () => kumeAc(k) },
            el("b", {}, k.temsil.b), el("span", {}, k.n + " kaynak · " + once(k.son))),
          sec.map(kay => { const h = yazdi(k, kay);
            return h ? el("div", { class: "kars-hucre", role: "cell" }, baglanti(h, "kars-baslik-a", h.b), el("time", {}, saat(new Date(h.t * 1000)) + (h === k.ilk ? " · ilk" : "")))
                     : el("div", { class: "kars-hucre yok", role: "cell" }, el("span", {}, "yazmadı")); }))))
        : el("div", { class: "bos" }, el("p", {}, "Şu an üç ve daha çok kaynağın yazdığı olay yok.")));
  };

  /* ---------- çiz ---------- */
  const ciz = () => {
    for (const b of $$("[data-gorunum]")) b.setAttribute("aria-pressed", b.dataset.gorunum === durum.gorunum);
    altSekme();
    const alan = $("#icerik"), ustAlan = $("#ust-alan");
    alan.textContent = ""; ustAlan.textContent = "";
    alan.className = durum.gorunum === "akis" ? "akis-alani" : durum.gorunum === "karsilastir" ? "kars-alani" : "izgara-alani";
    if (durum.gorunum === "karsilastir") {
      $("#baslik").textContent = "Kaynak karşılaştırma"; $("#baslik").parentElement.style.cssText = "";
      ozetYaz(); karsilastir(alan); return;
    }
    const sec = secilenKaynaklar();
    const kat = V.kategoriler.find(k => k.id === durum.kat);
    const h1 = $("#baslik");
    const katAd = kat ? (kat.id === "yerel" && (durum.il || durum.bolge) ? kat.ad + " · " + (durum.il || durum.bolge) : kat.ad) : null;
    h1.textContent = durum.ara ? "“" + durum.ara + "” araması" : durum.gorunum === "akis" ? (katAd ? katAd + " · akış" : "Tüm akış") : (katAd || "Öne çıkanlar");
    h1.parentElement.style.cssText = kat && !durum.ara ? katRenk(kat.id) : "";
    ozetYaz();

    if (!durum.ara && durum.gorunum === "kart") {
      if (durum.kat === "one") { const g = gundem(); if (g) { ustAlan.append(g); kutuPiyasa(); kutuHava(); kutuDeprem(); if (!ilkSayac) { ilkSayac = true; sayacBaslat(g); } } }
      if (durum.kat === "yerel") ustAlan.append(ilSecici());
      ustAlan.append(kaynakSeridi(durum.kat === "one" ? kaynaklar().filter(k => k.kat === "gazeteler" || durum.takip.has(k.id)) : sec));
    }
    if (!durum.ara && durum.gorunum === "akis" && durum.kat === "yerel") ustAlan.append(ilSecici());
    if (durum.ara) {
      const a = kucuk(durum.ara);
      const kumeler = K.filter(k => k.l.some(h => kucuk(h.b).includes(a))).slice(0, 4);
      if (kumeler.length) ustAlan.append(el("section", { class: "arama-olaylar" },
        el("div", { class: "bolum-kucuk" }, el("h2", {}, "İlgili olaylar")),
        el("div", { class: "olay-satir" }, kumeler.map(k => kumeKarti(k, false)))));
    }

    if (durum.gorunum === "akis") {
      let satirlar = sec.flatMap(k => [...manset(k.id), ...(V.eski?.[k.id] || [])].filter(h => h.t).map(h => ({ ...h, k })));
      if (durum.ara) { const a = kucuk(durum.ara); satirlar = satirlar.filter(h => kucuk(h.b).includes(a) || kucuk(h.k.ad).includes(a)); }
      satirlar.sort((x, y) => y.t - x.t);
      // aynı olay tek satır: en yeni haber gösterilir, diğer kaynaklar "+N kaynak" rozetinde
      const gor = new Set(), tekil = [];
      for (const h of satirlar) {
        const k = kumeOf.get(h.u);
        if (k && k.n >= 2 && !durum.ara) { if (gor.has(k.id)) continue; gor.add(k.id); tekil.push([h, k]); }
        else tekil.push([h, null]);
      }
      const gosterilen = tekil.slice(0, durum.akisSinir);
      $("#alt-baslik").textContent = satirlar.length + " manşet" + (tekil.length < satirlar.length ? ", aynı olaylar birleştirildi: " + tekil.length + " satır" : "") + " · en yeni üstte";
      if (!gosterilen.length) return alan.append(bos());
      let grup = null, ul = null;
      for (const [h, k] of gosterilen) {
        const g = gunAdi(new Date(h.t * 1000));
        if (g !== grup) { grup = g; alan.append(el("h3", { class: "akis-gun" }, g)); ul = el("ol", { class: "akis" }); alan.append(ul); }
        ul.append(satir(h, k));
      }
      if (tekil.length > gosterilen.length) alan.append(el("button", { type: "button", class: "hap daha", onclick: () => { durum.akisSinir += 120; const y = scrollY; ciz(); scrollTo(0, y); } },
        "Daha fazla göster (" + (tekil.length - gosterilen.length) + ")"));
      return;
    }

    let liste = sec;
    if (durum.ara) {
      const a = kucuk(durum.ara);
      liste = sec.filter(k => kucuk(k.ad).includes(a) || manset(k.id).some(h => kucuk(h.b).includes(a)));
    } else if (durum.kat !== "one") {   // takip edilenler başa; manşeti olmayanlar sona; dosyadaki (yerelde il) sıra korunur
      liste = [...sec].sort((x, y) => (durum.takip.has(y.id) - durum.takip.has(x.id)) || (!!manset(y.id).length - !!manset(x.id).length) || (bayatMi(x.id) - bayatMi(y.id)));
    }
    const dolu = liste.filter(k => manset(k.id).length && !bayatMi(k.id)).length;
    $("#alt-baslik").textContent = durum.kat === "one" && !durum.ara ? "Takip ettiklerin ve en son manşet atan kaynaklar"
      : liste.length + " kaynak" + (dolu < liste.length ? ", " + dolu + " tanesinde güncel manşet" : "");
    if (!liste.length) return alan.append(bos());
    alan.append(el("div", { class: "izgara" }, liste.map((k, i) => kart(k, i))));
  };

  const bos = () => el("div", { class: "bos" }, el("p", {}, "Eşleşen bir şey bulamadım."),
    el("button", { type: "button", class: "hap", onclick: () => { $("#ara").value = ""; durum.ara = ""; adresYaz(false); ciz(); } }, "Aramayı temizle"));

  /* ---------- alt bilgi istatistikleri ---------- */
  const altBilgi = () => {
    const hepsi = kaynaklar(), dolu = hepsi.filter(k => manset(k.id).length && !bayatMi(k.id)).length;
    const toplam = Object.values(V.haber).reduce((t, l) => t + l.length, 0);
    $("#ab-sayilar").textContent = "";
    $("#ab-sayilar").append(...[[hepsi.length, "kaynak"], [dolu, "kaynakta güncel manşet"], [toplam, "manşet"], [K.filter(k => k.n >= 3).length, "ortak olay"]]
      .map(([n, a]) => el("div", {}, el("b", {}, String(n)), el("span", {}, a))));
    $("#ab-kategoriler").textContent = "";
    $("#ab-kategoriler").append(...V.kategoriler.map(k => el("li", {}, el("a", { href: "#kat=" + k.id, style: katRenk(k.id),
      onclick: e => { e.preventDefault(); katSec(k.id); } }, el("span", { class: "kat-nokta" }), k.ad))));
  };

  /* ---------- piyasalar (döviz, altın, borsa) — kapsamlı ----------
     Kaynak: Truncgil Finans v4 (CORS açık, anahtarsız, dakikalık; 60+ döviz, 12 altın türü, BIST 100, emtia).
     Olmazsa open.er-api (günlük, yalnız döviz). 5 dk'da bir tazelenir. Çekmecede: Döviz / Altın / Borsa sekmeleri + çevirici. */
  const PARA_AD = (() => { try { const d = new Intl.DisplayNames(["tr"], { type: "currency" }); return k => { const a = d.of(k); return a && a !== k ? a.charAt(0).toLocaleUpperCase("tr") + a.slice(1) : k; }; } catch (_) { return k => k; } })();
  const ONCELIKLI = ["USD", "EUR", "GBP", "CHF", "JPY", "SAR", "AED", "RUB", "CNY", "CAD", "AUD", "SEK", "NOK", "DKK", "KWD", "QAR", "AZN", "GEL", "BGN", "RON", "PLN"];
  const ALTIN_AD = { GRA: "Gram altın", HAS: "Has altın", CEYREKALTIN: "Çeyrek altın", YARIMALTIN: "Yarım altın", TAMALTIN: "Tam altın",
    CUMHURIYETALTINI: "Cumhuriyet altını", ATAALTIN: "Ata altın", "14AYARALTIN": "14 ayar altın (gr)", "18AYARALTIN": "18 ayar altın (gr)",
    YIA: "22 ayar bilezik (gr)", ONS: "Ons altın ($)", GUMUS: "Gümüş (gr)" };
  const BORSA_AD = { XU100: "BIST 100", BRENT: "Brent petrol ($)", DBITCOIN: "Bitcoin" };
  const UST_SIRA = [["USD", "USD"], ["EUR", "EUR"], ["GRA", "ALTIN"], ["XU100", "BIST"]];
  let kur = oku("kur2", null);
  const sayi = (n, h) => n.toLocaleString("tr-TR", { minimumFractionDigits: h, maximumFractionDigits: h });
  const basamak = n => n >= 1000 ? 0 : n >= 10 ? 2 : 4;
  const kurGetir = async () => {
    try {
      // Truncgil zaman zaman 200 + boş gövde döndürüyor (02.12.2026): bir kez daha dene
      const cek = async () => { const y = await fetch("https://finans.truncgil.com/v4/today.json", { cache: "no-store" }); const t = await y.text(); if (t.length < 500) throw new Error("boş"); return JSON.parse(t); };
      let d;
      try { d = await cek(); } catch (_) { await new Promise(r => setTimeout(r, 4000)); d = await cek(); }
      const oge = (k, ad, tur) => ({ k, ad, tur, alis: d[k].Buying || null, satis: d[k].Selling || d[k].Buying, deg: d[k].Change == null ? null : +d[k].Change });
      const doviz = Object.keys(d).filter(k => d[k] && d[k].Type === "Currency" && (d[k].Selling || d[k].Buying))
        .sort((a, b) => ((ONCELIKLI.indexOf(a) + 1 || 99) - (ONCELIKLI.indexOf(b) + 1 || 99)) || trSira(PARA_AD(a), PARA_AD(b)))
        .map(k => oge(k, PARA_AD(k), "doviz"));
      const altin = Object.keys(ALTIN_AD).filter(k => d[k] && (d[k].Selling || d[k].Buying)).map(k => oge(k, ALTIN_AD[k], "altin"));
      const borsa = Object.keys(BORSA_AD).filter(k => d[k] && (d[k].Selling || d[k].Buying)).map(k => oge(k, BORSA_AD[k], "borsa"));
      if (doviz.length < 3) throw new Error("eksik");
      // çapraz denetim: kaynakta birimi kaymış döviz olabiliyor (02.12.2026: JPY 100 kat küçük). Günlük ExchangeRate-API ile %20+ sapanı düzelt.
      const ref = await capraz();
      if (ref) for (const x of doviz) {
        const r = ref[x.k] ? 1 / ref[x.k] : null;
        if (r && Math.abs(x.satis / r - 1) > 0.2) { x.satis = r; x.alis = null; x.deg = null; x.kaynak = "ExchangeRate-API"; }
      }
      kur = { zaman: Date.parse(d.Update_Date.replace(" ", "T") + "+03:00") / 1000 || Date.now() / 1000, kaynak: "Truncgil Finans", doviz, altin, borsa };
    } catch (_) {
      // son 6 saatteki eksiksiz veri varsa onu (kendi saatiyle) göster; yoksa yalnız döviz yedeği
      if (kur && kur.altin && kur.altin.length && Date.now() / 1000 - kur.zaman < 6 * 3600) { kurCiz(); return; }
      try {
        const d = await (await fetch("https://open.er-api.com/v6/latest/TRY")).json();
        const doviz = ONCELIKLI.filter(k => d.rates[k]).map(k => ({ k, ad: PARA_AD(k), tur: "doviz", alis: null, satis: 1 / d.rates[k], deg: null }));
        kur = { zaman: d.time_last_update_unix, kaynak: "ExchangeRate-API (günlük, yalnız döviz)", doviz, altin: [], borsa: [] };
      } catch (_) { return; }
    }
    sakla("kur2", kur);
    kurCiz();
  };
  const capraz = async () => {
    const o = oku("erapi", null);
    if (o && Date.now() / 1000 - o.t < 12 * 3600) return o.r;
    try { const d = await (await fetch("https://open.er-api.com/v6/latest/TRY")).json(); if (d.rates) { sakla("erapi", { t: Date.now() / 1000, r: d.rates }); return d.rates; } } catch (_) {}
    return o ? o.r : null;
  };
  const kurBul = k => kur && [...kur.doviz, ...kur.altin, ...kur.borsa].find(x => x.k === k);
  const ok = d => d == null ? "" : d > 0 ? "▲" : d < 0 ? "▼" : "•";
  const degisimCip = x => x.deg == null ? el("span", { class: "degisim bos-deg" }, "")
    : el("span", { class: "degisim " + (x.deg > 0 ? "art" : x.deg < 0 ? "az" : "") }, ok(x.deg) + " %" + sayi(Math.abs(x.deg), 2));
  const kurCiz = () => {
    const k = $("#piyasa");
    if (!kur || !kur.doviz) { k.hidden = true; return; }
    k.textContent = "";
    k.append(...UST_SIRA.map(([kod, etiket]) => kurBul(kod) && [kurBul(kod), etiket]).filter(Boolean).map(([x, etiket]) =>
      el("button", { type: "button", class: "p-oge" + (x.deg > 0 ? " art" : x.deg < 0 ? " az" : ""), onclick: () => kurAc(x.tur),
        title: x.ad + ": " + sayi(x.satis, basamak(x.satis)) + (x.deg != null ? " (" + (x.deg > 0 ? "+" : "") + sayi(x.deg, 2) + "%)" : "") },
        el("span", { class: "p-isim" }, etiket, el("i", { "aria-hidden": "true" }, ok(x.deg))),
        el("b", {}, sayi(x.satis, basamak(x.satis))))));
    k.hidden = false;
    piyasaSigdir();
    kutuPiyasa();
    if (bekleyen === "piyasa" && V) pencereAc();
  };
  // barda yer yoksa sondan başlayarak gizle (dolar hep kalır); telefonda satır kaydırılır, gizleme yok
  const piyasaSigdir = () => {
    const k = $("#piyasa"), l = [...k.querySelectorAll(".p-oge")];
    for (const b of l) b.hidden = false;
    if (matchMedia("(max-width: 900px)").matches) return;
    for (let i = l.length - 1; i > 0 && k.scrollWidth > k.clientWidth + 1; i--) l[i].hidden = true;
  };
  addEventListener("resize", () => { clearTimeout(piyasaSigdir.z); piyasaSigdir.z = setTimeout(piyasaSigdir, 120); });
  // hava çipi, saat ya da yazı tipi sonradan gelince yan sütun büyür: yeniden sığdır (yalnız komşuları izler, döngüye girmez)
  if ("ResizeObserver" in window) { const g = new ResizeObserver(() => piyasaSigdir()); g.observe($(".bar-sag")); g.observe($(".marka-blok")); }
  let kurSekme = "doviz";
  const kurAc = (sekme = kurSekme) => {
    if (!kur) return;
    kurSekme = sekme;
    const liste = el("div", { class: "kur-liste" });
    const ara = el("input", { type: "search", class: "kur-ara", placeholder: "Döviz ara (ör. riyal, yen)", "aria-label": "Döviz ara" });
    const tabloYaz = () => {
      const a = kucuk(ara.value.trim());
      const l = (kur[kurSekme] || []).filter(x => !a || kucuk(x.ad).includes(a) || kucuk(x.k).includes(a));
      liste.textContent = "";
      liste.append(l.length ? el("table", { class: "kur-tablo" },
        el("thead", {}, el("tr", {}, el("th", {}, ""), el("th", {}, "Alış"), el("th", {}, "Satış"), el("th", {}, "Değişim"))),
        el("tbody", {}, l.map(x => el("tr", {},
          el("th", {}, el("span", { class: "kur-isim" }, el("b", {}, x.ad), x.tur === "doviz" ? el("em", {}, x.k) : null)),
          el("td", {}, x.alis ? sayi(x.alis, basamak(x.alis)) : "—"),
          el("td", {}, el("b", {}, sayi(x.satis, basamak(x.satis)))),
          el("td", {}, degisimCip(x)))))) : el("p", { class: "c-bos" }, "Eşleşen yok."));
    };
    ara.addEventListener("input", tabloYaz);
    const sekmeler = [["doviz", "Döviz", kur.doviz.length], ["altin", "Altın", kur.altin.length], ["borsa", "Borsa & emtia", kur.borsa.length]].filter(x => x[2]);
    const sekmeKutu = el("div", { class: "segment c-segment", role: "group", "aria-label": "Piyasa türü" },
      sekmeler.map(([id, ad, n]) => el("button", { type: "button", "aria-pressed": kurSekme === id, onclick: e => {
        kurSekme = id; for (const b of sekmeKutu.children) b.setAttribute("aria-pressed", b === e.currentTarget);
        ara.hidden = id !== "doviz"; ara.value = ""; tabloYaz(); } }, ad, el("span", {}, " " + n))));
    ara.hidden = kurSekme !== "doviz";
    tabloYaz();
    cekmeceAc("Piyasalar", ["pencere", "piyasa"],
      el("div", { class: "c-bilgi-ust" }, el("h2", {}, "Döviz, altın ve borsa"),
        el("p", {}, kur.kaynak + " · " + saat(new Date(kur.zaman * 1000)) + " itibarıyla · 5 dakikada bir yenilenir")),
      ozetSerit(), cevirici(), sekmeKutu, ara, liste,
      el("p", { class: "c-not" }, "Bilgi amaçlıdır, yatırım tavsiyesi değildir. Değerler TL karşılığıdır (ons ve Brent dolar); piyasa verisi birkaç dakika gecikmeli olabilir."));
  };
  const ozetSerit = () => el("div", { class: "kur-ozet" }, ["USD", "EUR", "GRA", "XU100"].map(kurBul).filter(Boolean).map(x =>
    el("div", { class: x.deg > 0 ? "art" : x.deg < 0 ? "az" : "" }, el("span", {}, x.ad), el("b", {}, sayi(x.satis, basamak(x.satis))), degisimCip(x))));
  /* çevirici: TL ↔ döviz/altın, satış kuruyla */
  const cevirici = () => {
    const birimler = [{ k: "TRY", ad: "Türk lirası", satis: 1 }, ...kur.doviz, ...kur.altin.filter(x => !["ONS"].includes(x.k))];
    const secim = (v, ad) => el("select", { "aria-label": ad }, birimler.map(b => el("option", { value: b.k, selected: b.k === v }, b.k === "TRY" ? "TL · Türk lirası" : (b.tur === "altin" ? b.ad : b.k + " · " + b.ad))));
    const miktar = el("input", { type: "number", inputmode: "decimal", min: "0", step: "any", value: oku("cev-m", "100"), "aria-label": "Miktar" });
    const kaynak = secim(oku("cev-k", "USD"), "Çevrilecek birim"), hedef = secim(oku("cev-h", "TRY"), "Hedef birim");
    const sonuc = el("output", { class: "cev-sonuc" });
    const hesapla = () => {
      const a = birimler.find(b => b.k === kaynak.value), b = birimler.find(b => b.k === hedef.value), m = parseFloat(String(miktar.value).replace(",", ".")) || 0;
      const v = m * a.satis / b.satis;
      sonuc.textContent = sayi(m, m % 1 ? 2 : 0) + " " + (a.k === "TRY" ? "TL" : a.tur === "altin" ? a.ad.toLocaleLowerCase("tr") : a.k) + " = " + sayi(v, basamak(v)) + " " + (b.k === "TRY" ? "TL" : b.tur === "altin" ? b.ad.toLocaleLowerCase("tr") : b.k);
      sakla("cev-m", miktar.value); sakla("cev-k", kaynak.value); sakla("cev-h", hedef.value);
    };
    const cevir = el("button", { type: "button", class: "cev-dondur", "aria-label": "Birimleri yer değiştir", title: "Yer değiştir", onclick: () => { const t = kaynak.value; kaynak.value = hedef.value; hedef.value = t; hesapla(); } });
    cevir.append(ikon("degistir"));
    for (const x of [miktar, kaynak, hedef]) x.addEventListener("input", hesapla);
    hesapla();
    return el("div", { class: "cevirici" }, el("h3", {}, "Çevirici"), el("div", { class: "cev-satir" }, miktar, kaynak, cevir, hedef), sonuc);
  };

  /* ---------- hava durumu (Open-Meteo, anahtarsız) — kapsamlı ----------
     Seçili il: anlık + 24 saat eğrisi + 7 gün + gün doğumu/batımı; "Türkiye geneli": 81 il tek istekte (30 dk önbellek). */
  const IL_KOORD = {"Adana":[36.99,35.33],"Adıyaman":[37.76,38.28],"Afyonkarahisar":[38.76,30.54],"Ağrı":[39.71,43.04],"Amasya":[40.65,35.83],"Ankara":[39.92,32.85],"Antalya":[36.91,30.7],"Artvin":[41.18,41.82],"Aydın":[37.85,27.84],"Balıkesir":[39.65,27.89],"Bilecik":[40.14,29.98],"Bingöl":[38.88,40.49],"Bitlis":[38.4,42.11],"Bolu":[40.74,31.61],"Burdur":[37.72,30.29],"Bursa":[40.2,29.06],"Çanakkale":[40.16,26.41],"Çankırı":[40.6,33.62],"Çorum":[40.55,34.95],"Denizli":[37.77,29.09],"Diyarbakır":[37.91,40.22],"Edirne":[41.68,26.56],"Elazığ":[38.67,39.22],"Erzincan":[39.74,39.49],"Erzurum":[39.91,41.28],"Eskişehir":[39.78,30.52],"Gaziantep":[37.06,37.38],"Giresun":[40.92,38.39],"Gümüşhane":[40.46,39.47],"Hakkari":[37.57,43.74],"Hatay":[36.21,36.16],"Isparta":[37.76,30.55],"Mersin":[36.81,34.64],"İstanbul":[41.01,28.95],"İzmir":[38.41,27.14],"Kars":[40.6,43.09],"Kastamonu":[41.38,33.78],"Kayseri":[38.73,35.49],"Kırklareli":[41.74,27.23],"Kırşehir":[39.15,34.16],"Kocaeli":[40.76,29.93],"Konya":[37.87,32.48],"Kütahya":[39.42,29.98],"Malatya":[38.35,38.32],"Manisa":[38.61,27.43],"Kahramanmaraş":[37.58,36.93],"Mardin":[37.31,40.74],"Muğla":[37.22,28.37],"Muş":[38.73,41.48],"Nevşehir":[38.62,34.71],"Niğde":[37.97,34.68],"Ordu":[40.98,37.89],"Rize":[41.02,40.52],"Sakarya":[40.78,30.4],"Samsun":[41.28,36.34],"Siirt":[37.93,41.94],"Sinop":[42.03,35.16],"Sivas":[39.75,37.02],"Tekirdağ":[40.98,27.51],"Tokat":[40.31,36.55],"Trabzon":[41.01,39.73],"Tunceli":[39.1,39.54],"Şanlıurfa":[37.17,38.79],"Uşak":[38.67,29.41],"Van":[38.49,43.38],"Yozgat":[39.82,34.8],"Zonguldak":[41.45,31.79],"Aksaray":[38.37,34.03],"Bayburt":[40.26,40.22],"Karaman":[37.18,33.22],"Kırıkkale":[39.85,33.51],"Batman":[37.89,41.13],"Şırnak":[37.51,42.45],"Bartın":[41.64,32.34],"Ardahan":[41.11,42.7],"Iğdır":[39.92,44.05],"Yalova":[40.66,29.28],"Karabük":[41.2,32.63],"Kilis":[36.72,37.12],"Osmaniye":[37.07,36.25],"Düzce":[40.84,31.16]};
  const IL_LISTE = Object.keys(IL_KOORD).sort(trSira);
  const havaIli = () => { const il = oku("hava-il", "") || oku("il", "") || "Ankara"; return IL_KOORD[il] ? il : "Ankara"; };
  const WMO = c => c === 0 ? ["Açık", "gunes"] : c === 1 ? ["Az bulutlu", "parcali"] : c === 2 ? ["Parçalı bulutlu", "parcali"] : c === 3 ? ["Kapalı", "bulut"]
    : c <= 48 ? ["Sisli", "sis"] : c <= 57 ? ["Çisenti", "yagmur"] : c <= 67 ? ["Yağmurlu", "yagmur"] : c <= 77 ? ["Karlı", "kar"]
    : c <= 82 ? ["Sağanak", "yagmur"] : c <= 86 ? ["Kar sağanağı", "kar"] : ["Gök gürültülü", "firtina"];
  const havaIkon = (tur, sinif = "h-ikon") => ikon(tur, sinif + " h-" + tur);
  const turGece = (tur, gunduz) => tur === "gunes" && !gunduz ? "ay" : tur;
  let hava = null, turkiye = oku("turkiye-hava", null);
  const havaGetir = async () => {
    const il = havaIli(), [en, boy] = IL_KOORD[il];
    try {
      const d = await (await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + en + "&longitude=" + boy +
        "&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m,precipitation" +
        "&hourly=temperature_2m,weather_code,precipitation_probability,is_day&forecast_hours=25" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=Europe%2FIstanbul&forecast_days=7")).json();
      if (!d.current) throw new Error("boş");
      hava = { il, c: d.current, h: d.hourly, g: d.daily, zaman: Date.now() / 1000 };
      havaCiz();
      if (!$("#cekmece").hidden && pencere?.[1] === "hava") havaAc();
      if (bekleyen === "hava") pencereAc();
    } catch (_) {}
  };
  const turkiyeGetir = async () => {
    if (turkiye && Date.now() / 1000 - turkiye.zaman < 1800) return turkiye;
    const iller = Object.keys(IL_KOORD);
    const d = await (await fetch("https://api.open-meteo.com/v1/forecast?timezone=Europe%2FIstanbul&current=temperature_2m,weather_code,is_day" +
      "&latitude=" + iller.map(i => IL_KOORD[i][0]).join(",") + "&longitude=" + iller.map(i => IL_KOORD[i][1]).join(","))).json();
    turkiye = { zaman: Date.now() / 1000, l: iller.map((il, i) => ({ il, t: d[i].current.temperature_2m, c: d[i].current.weather_code, gunduz: d[i].current.is_day })) };
    sakla("turkiye-hava", turkiye);
    return turkiye;
  };
  const havaCiz = () => {
    const b = $("#hava-cip");
    if (!hava) { b.hidden = true; return; }
    const [ad, tur] = WMO(hava.c.weather_code);
    b.textContent = "";
    b.append(havaIkon(turGece(tur, hava.c.is_day)), el("span", {}, el("b", {}, Math.round(hava.c.temperature_2m) + "°"), el("em", {}, hava.il)));
    b.title = hava.il + ": " + ad + ", " + Math.round(hava.c.temperature_2m) + "°C";
    b.setAttribute("aria-label", "Hava durumu, " + b.title);
    b.hidden = false;
    kutuHava();
  };
  $("#hava-cip").addEventListener("click", () => havaAc());
  const ilSec = il => { sakla("hava-il", il); havaGetir(); };
  /* 24 saatlik sıcaklık eğrisi (SVG) */
  const saatlikEgri = () => {
    const n = Math.min(25, hava.h.time.length), T = hava.h.temperature_2m.slice(0, n);
    const mn = Math.min(...T), mx = Math.max(...T), ar = Math.max(1, mx - mn);
    const G = 480, Y = 120, ust = 26, alt = 30, x = i => 14 + i * (G - 28) / (n - 1), y = v => ust + (1 - (v - mn) / ar) * (Y - ust - alt);
    const yol = T.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
    const alan = yol + " L" + x(n - 1).toFixed(1) + " " + (Y - alt + 8) + " L" + x(0).toFixed(1) + " " + (Y - alt + 8) + " Z";
    let ic = '<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5A300" stop-opacity=".35"/><stop offset="1" stop-color="#F5A300" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + alan + '" fill="url(#hg)" stroke="none"/><path d="' + yol + '" fill="none" stroke="#F08A00" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
    for (let i = 0; i < n; i += 3) {
      const s = new Date(hava.h.time[i]).getHours(), yag = hava.h.precipitation_probability?.[i];
      ic += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(T[i]).toFixed(1) + '" r="3" fill="#fff" stroke="#F08A00" stroke-width="2"/>' +
        '<text x="' + x(i).toFixed(1) + '" y="' + (y(T[i]) - 9).toFixed(1) + '" text-anchor="middle" class="eg-sic">' + Math.round(T[i]) + '°</text>' +
        '<text x="' + x(i).toFixed(1) + '" y="' + (Y - 12) + '" text-anchor="middle" class="eg-saat">' + (i === 0 ? "Şimdi" : iki(s) + ".00") + '</text>' +
        (yag >= 30 ? '<text x="' + x(i).toFixed(1) + '" y="' + (Y - 1) + '" text-anchor="middle" class="eg-yag">%' + yag + '</text>' : "");
    }
    const t = document.createElement("template");
    t.innerHTML = '<svg class="egri" viewBox="0 0 ' + G + " " + Y + '" role="img" aria-label="Önümüzdeki 24 saatin sıcaklık eğrisi">' + ic + "</svg>";
    return t.content.firstChild;
  };
  const sicRenk = t => t <= -5 ? "#4B6CF5" : t <= 0 ? "#5BA4F5" : t <= 8 ? "#4FB7C9" : t <= 16 ? "#7AC27A" : t <= 24 ? "#F2B33D" : t <= 32 ? "#F08A3C" : "#E0483E";
  const havaAc = () => {
    if (!hava) return;
    const [ad, tur] = WMO(hava.c.weather_code);
    const tumMin = Math.min(...hava.g.temperature_2m_min), tumMax = Math.max(...hava.g.temperature_2m_max), aralik = Math.max(1, tumMax - tumMin);
    const saatYazi = s => s ? s.slice(11, 16).replace(":", ".") : "";
    const turkiyeKutu = el("div", { class: "turkiye-hava" }, el("p", { class: "c-bos" }, "81 il yükleniyor…"));
    cekmeceAc("Hava durumu", ["pencere", "hava"],
      el("label", { class: "il-sec-kutu hava-il" }, pinSvg(),
        el("select", { "aria-label": "Hava durumu için il", onchange: e => ilSec(e.target.value) },
          IL_LISTE.map(il => el("option", { value: il, selected: il === hava.il }, il)))),
      el("div", { class: "hava-simdi" },
        havaIkon(turGece(tur, hava.c.is_day), "h-buyuk"),
        el("div", {}, el("b", {}, Math.round(hava.c.temperature_2m) + "°"), el("span", {}, ad),
          el("small", {}, "En yüksek " + Math.round(hava.g.temperature_2m_max[0]) + "° · en düşük " + Math.round(hava.g.temperature_2m_min[0]) + "°")),
        el("dl", {},
          el("dt", {}, ikon("termometre", "ik dt-ik"), "Hissedilen"), el("dd", {}, Math.round(hava.c.apparent_temperature) + "°"),
          el("dt", {}, ikon("nem", "ik dt-ik"), "Nem"), el("dd", {}, "%" + Math.round(hava.c.relative_humidity_2m)),
          el("dt", {}, ikon("ruzgar", "ik dt-ik"), "Rüzgâr"), el("dd", {}, Math.round(hava.c.wind_speed_10m) + " km/sa"),
          el("dt", {}, ikon("gun-dogumu", "ik dt-ik"), "Gün doğumu"), el("dd", {}, saatYazi(hava.g.sunrise?.[0])),
          el("dt", {}, ikon("gun-batimi", "ik dt-ik"), "Gün batımı"), el("dd", {}, saatYazi(hava.g.sunset?.[0])))),
      el("h3", { class: "c-ara-baslik" }, "Önümüzdeki 24 saat"),
      el("div", { class: "egri-kutu" }, saatlikEgri()),
      el("h3", { class: "c-ara-baslik" }, "7 günlük tahmin"),
      el("ol", { class: "hava-gunler" }, hava.g.time.map((t, i) => {
        const g = new Date(t + "T12:00:00"), [gad, gtur] = WMO(hava.g.weather_code[i]);
        const mn = hava.g.temperature_2m_min[i], mx = hava.g.temperature_2m_max[i], yag = hava.g.precipitation_probability_max?.[i];
        return el("li", {},
          el("span", { class: "hg-gun" }, i === 0 ? "Bugün" : i === 1 ? "Yarın" : GUN[g.getDay()]),
          havaIkon(gtur), el("span", { class: "hg-isim" }, gad, yag >= 30 ? el("em", {}, " · %" + yag) : null),
          el("span", { class: "hg-min" }, Math.round(mn) + "°"),
          el("span", { class: "hg-bar" }, el("i", { style: "--a:" + ((mn - tumMin) / aralik).toFixed(3) + ";--b:" + ((mx - tumMin) / aralik).toFixed(3) })),
          el("span", { class: "hg-max" }, Math.round(mx) + "°"));
      })),
      el("h3", { class: "c-ara-baslik" }, "Türkiye geneli · 81 il"),
      turkiyeKutu,
      el("p", { class: "c-not" }, "Veri: Open-Meteo · 30 dakikada bir yenilenir. Bir ile tıklayınca ayrıntısı açılır."));
    turkiyeGetir().then(tk => {
      turkiyeKutu.textContent = "";
      const sirali = [...tk.l].sort((a, b) => b.t - a.t);
      turkiyeKutu.append(
        el("div", { class: "tk-uclar" },
          el("div", {}, el("span", {}, "En sıcak"), el("b", {}, sirali[0].il + " " + Math.round(sirali[0].t) + "°")),
          el("div", {}, el("span", {}, "En soğuk"), el("b", {}, sirali.at(-1).il + " " + Math.round(sirali.at(-1).t) + "°")),
          el("div", {}, el("span", {}, "Yağışlı il"), el("b", {}, String(tk.l.filter(x => x.c >= 51).length)))),
        ...Object.entries(BOLGELER).map(([b, l]) => el("div", { class: "tk-bolge" }, el("h4", {}, b),
          el("div", { class: "tk-iller" }, l.split(" ").sort(trSira).map(il => {
            const x = tk.l.find(y => y.il === il); if (!x) return null;
            const [xad, xtur] = WMO(x.c);
            return el("button", { type: "button", class: "tk-il" + (il === hava.il ? " secili" : ""), title: il + ": " + xad, onclick: () => { ilSec(il); $("#cekmece-ic").scrollTop = 0; } },
              havaIkon(turGece(xtur, x.gunduz)), el("span", {}, il), el("b", { style: "color:" + sicRenk(x.t) }, Math.round(x.t) + "°"));
          })))));
    }).catch(() => { turkiyeKutu.textContent = "Türkiye geneli şu an alınamadı."; });
  };

  /* ---------- ana sayfa kutuları: piyasalar + hava ---------- */
  const kutuPiyasa = () => {
    const k = $("#kutu-piyasa"); if (!k || !kur) return;
    const l = ["USD", "EUR", "GBP", "GRA", "CEYREKALTIN", "XU100"].map(kurBul).filter(Boolean);
    k.textContent = "";
    k.append(el("div", { class: "kutu-ust" }, el("h2", {}, ikon("borsa", "ik h2-ik"), "Piyasalar"), el("button", { type: "button", class: "kutu-bag", onclick: () => kurAc("doviz") }, "Tümü ve çevirici →")),
      el("ul", { class: "mini-kur" }, l.map(x => el("li", {}, el("button", { type: "button", class: x.deg > 0 ? "art" : x.deg < 0 ? "az" : "", onclick: () => kurAc(x.tur) },
        el("span", { class: "mk-isim" }, x.ad), el("b", {}, sayi(x.satis, basamak(x.satis))),
        x.deg == null ? null : el("span", { class: "mk-deg" }, ikon(x.deg >= 0 ? "artis" : "azalis", "ik mk-ik"), "%" + sayi(Math.abs(x.deg), 2)))))),
      el("p", { class: "kutu-dip" }, kur.kaynak + " · " + saat(new Date(kur.zaman * 1000))));
  };
  const kutuHava = () => {
    const k = $("#kutu-hava"); if (!k || !hava) return;
    const [ad, tur] = WMO(hava.c.weather_code);
    k.textContent = "";
    k.append(el("div", { class: "kutu-ust" }, el("h2", {}, ikon("parcali", "ik h2-ik"), "Hava · " + hava.il), el("button", { type: "button", class: "kutu-bag", onclick: () => havaAc() }, "81 il ve 7 gün →")),
      el("button", { type: "button", class: "mini-hava hv-" + (tur === "gunes" && !hava.c.is_day ? "gece" : tur) + (hava.c.is_day ? "" : " gece"), onclick: () => havaAc() },
        havaIkon(turGece(tur, hava.c.is_day), "h-orta"),
        el("span", { class: "mh-sic" }, el("small", {}, hava.il), el("b", {}, Math.round(hava.c.temperature_2m) + "°"), el("span", {}, ad + " · " + Math.round(hava.g.temperature_2m_max[0]) + "° / " + Math.round(hava.g.temperature_2m_min[0]) + "°")),
        el("span", { class: "mh-gunler" }, [1, 2, 3].map(i => { const [, gt] = WMO(hava.g.weather_code[i]);
          return el("span", {}, el("em", {}, i === 1 ? "Yarın" : ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"][new Date(hava.g.time[i] + "T12:00:00").getDay()]), havaIkon(gt), el("b", {}, Math.round(hava.g.temperature_2m_max[i]) + "°"), el("i", {}, Math.round(hava.g.temperature_2m_min[i]) + "°")); }))));
  };

  /* ---------- son depremler (5. tur 27.12.2026) ----------
     Kaynak: EMSC (seismicportal.eu, FDSN servisi, anahtarsız); yanıt vermezse Kandilli listesi (orhanaydogdu.com.tr arayüzü).
     Yer adı servisten alınmaz (İngilizce ya da Türkçe harfsiz geliyor), koordinatın düştüğü il sınırından bulunur: turkiye.json. */
  const DEPREM_BOLGE = { "CRETE, GREECE": "Girit", "DODECANESE ISLANDS, GREECE": "On İki Ada", "AEGEAN SEA": "Ege Denizi", "EASTERN MEDITERRANEAN SEA": "Doğu Akdeniz",
    "CYPRUS REGION": "Kıbrıs", "BLACK SEA": "Karadeniz", "GREECE": "Yunanistan", "SOUTHERN GREECE": "Yunanistan", "BULGARIA": "Bulgaristan", "ARMENIA": "Ermenistan",
    "AZERBAIJAN": "Azerbaycan", "GEORGIA (SAK'ART'VELO)": "Gürcistan", "CAUCASUS REGION, RUSSIA": "Kafkasya", "IRAQ": "Irak", "IRAN-IRAQ BORDER REGION": "İran–Irak sınırı",
    "NORTHWESTERN IRAN": "Kuzeybatı İran", "WESTERN IRAN": "Batı İran", "SYRIA": "Suriye", "TURKEY-IRAN BORDER REGION": "İran sınırı", "TURKEY-IRAQ BORDER REGION": "Irak sınırı",
    "TURKEY-SYRIA BORDER REGION": "Suriye sınırı", "LEBANON - SYRIA REGION": "Lübnan–Suriye" };
  const YON = ["kuzeyi", "kuzeydoğusu", "doğusu", "güneydoğusu", "güneyi", "güneybatısı", "batısı", "kuzeybatısı"];
  let deprem = null, TR = null, depremHata = false;
  const haritaGetir = async () => {
    if (TR) return TR;
    const v = await (await fetch("turkiye.json?v=18")).json();
    v.iller = v.iller.map(([ad, halkalar]) => ({ ad, halka: halkalar.map(h => {
      const l = [[h[0], h[1]]];
      for (let i = 2; i < h.length; i += 2) l.push([l[l.length - 1][0] + h[i], l[l.length - 1][1] + h[i + 1]]);
      return l.map(([x, y]) => [x / v.kat, y / v.kat]);
    }) }));
    for (const il of v.iller) il.yol = il.halka.map(l => "M" + l.map(n => n.join(" ")).join("L") + "Z").join("");
    return TR = v;
  };
  const nokta = d => [(d.boy - TR.b0) * TR.kx, (TR.e1 - d.en) * TR.ky];
  const icinde = ([x, y], l) => {
    let ic = false;
    for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > y) !== (l[j][1] > y) && x < (l[j][0] - l[i][0]) * (y - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) ic = !ic;
    return ic;
  };
  const RAD = Math.PI / 180;
  const uzaklikYon = ([en, boy], d) => {       // il merkezinden depreme km ve yön
    const x = (d.boy - boy) * Math.cos((en + d.en) / 2 * RAD), y = d.en - en;
    return [Math.hypot(x, y) * 111.2, YON[Math.round(((Math.atan2(x, y) / RAD) + 360) % 360 / 45) % 8]];
  };
  const depremYeri = d => {
    const n = nokta(d), il = TR.iller.find(i => i.halka.some(l => icinde(n, l)))?.ad;
    const yazi = (ad, on) => { const [km, yon] = uzaklikYon(IL_KOORD[ad], d); return km < 8 ? "il merkezi" : on + Math.round(km) + " km " + yon; };
    if (il) return { yer: il, alt: yazi(il, "merkezin "), tr: true };
    const yakin = IL_LISTE.reduce((a, b) => uzaklikYon(IL_KOORD[a], d)[0] < uzaklikYon(IL_KOORD[b], d)[0] ? a : b), km = uzaklikYon(IL_KOORD[yakin], d)[0];
    const alt = yazi(yakin, yakin + " merkezin ");
    if (DEPREM_BOLGE[d.bolge]) return { yer: DEPREM_BOLGE[d.bolge], alt, tr: /TURKEY/.test(d.bolge) };
    return km < 160 ? { yer: yakin + " açıkları", alt, tr: true } : { yer: "Türkiye dışı", alt, tr: false };
  };
  const depremCek = async (gun, enAz) => {
    await haritaGetir();
    const bas = Date.now() / 1000 - gun * 86400;
    let l, kaynak;
    try {
      const y = await fetch("https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=1000&minlat=35&maxlat=42.6&minlon=25&maxlon=45.4&minmag=" + enAz +
        "&starttime=" + new Date(bas * 1000).toISOString().slice(0, 19));
      l = y.status === 204 ? [] : (await y.json()).features.map(f => f.properties).filter(o => /e$/.test(o.evtype || "ke"))
        .map(o => ({ m: o.mag, der: Math.abs(o.depth), en: o.lat, boy: o.lon, t: Date.parse(o.time) / 1000, bolge: o.flynn_region, id: o.source_id }));
      kaynak = "EMSC";
    } catch (_) {
      l = (await (await fetch("https://api.orhanaydogdu.com.tr/deprem/kandilli/live?limit=500")).json()).result
        .map(o => ({ m: o.mag, der: o.depth, en: o.geojson.coordinates[1], boy: o.geojson.coordinates[0], t: Date.parse(o.date_time.replace(" ", "T") + "+03:00") / 1000 }))
        .filter(o => o.m >= enAz && o.t >= bas);
      kaynak = "Kandilli Rasathanesi";
    }
    return { l: l.filter(o => o.m && o.t).map(o => ({ ...o, ...depremYeri(o) })).sort((a, b) => b.t - a.t), kaynak, zaman: Date.now() / 1000, gun };
  };
  const depremGetir = async () => {
    try { deprem = await depremCek(1, 2); depremHata = false; } catch (_) { depremHata = true; }
    kutuDeprem();
  };
  const buyukluk = m => sayi(m, 1);
  const sinif = m => m >= 5 ? "d5" : m >= 4 ? "d4" : m >= 3 ? "d3" : "d2";
  const enBuyuk = l => l.reduce((a, b) => b.m > a.m ? b : a);
  const depremHarita = (l, secince) => {
    const yaricap = m => 5 + Math.pow(Math.max(0, m - 2), 1.5) * 7;
    const t = document.createElement("template");
    t.innerHTML = '<svg class="dp-harita" viewBox="0 0 ' + TR.w + " " + TR.h + '" role="img" aria-label="Depremlerin haritadaki yerleri, daire büyüdükçe deprem büyür">' +
      '<g class="dp-iller">' + TR.iller.map(i => '<path d="' + i.yol + '"><title>' + esc(i.ad) + "</title></path>").join("") + "</g><g>" +
      [...l].sort((a, b) => b.m - a.m).map(d => { const [x, y] = nokta(d);
        return '<circle class="' + sinif(d.m) + (d === l[0] ? " son" : "") + '" data-t="' + d.t + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + yaricap(d.m).toFixed(1) + '"><title>' +
          esc(buyukluk(d.m) + " · " + d.yer + " · " + zamanEtiket(d.t)) + "</title></circle>"; }).join("") + "</g></svg>";
    const svg = t.content.firstChild;
    if (secince) for (const c of svg.querySelectorAll("circle")) c.addEventListener("click", () => secince(c.dataset.t));
    return svg;
  };
  const depremSatir = d => [el("span", { class: "dp-buyukluk " + sinif(d.m) }, buyukluk(d.m)),
    el("span", { class: "dp-yer" }, el("b", {}, d.yer), el("em", {}, el("span", {}, d.alt), " · ", el("span", {}, Math.round(d.der) + " km derinde"))), el("time", { datetime: new Date(d.t * 1000).toISOString() }, once(d.t))];
  const kutuDeprem = () => {
    const k = $("#kutu-deprem"); if (!k || (!deprem && !depremHata)) return;
    k.textContent = "";
    k.append(el("div", { class: "kutu-ust" }, el("h2", {}, ikon("deprem", "ik h2-ik"), "Son depremler"), deprem ? el("button", { type: "button", class: "kutu-bag", onclick: () => depremAc() }, "Tümü ve harita →") : null));
    if (!deprem) return k.append(el("p", { class: "c-bos" }, "Deprem verisi şu an alınamadı."));
    const tr = deprem.l.filter(d => d.tr);
    if (!tr.length) return k.append(el("p", { class: "c-bos" }, "Son 24 saatte Türkiye'de 2 ve üzeri deprem kaydı yok."));
    const b = enBuyuk(tr), son = tr.filter(d => d !== b).slice(0, 3);
    k.append(el("button", { type: "button", class: "dp-mini", "aria-label": "Deprem haritasını aç", onclick: () => depremAc() }, depremHarita(tr)),
      el("ul", { class: "dp-liste" }, el("li", { class: "dp-en" }, depremSatir(b)), son.map(d => el("li", {}, depremSatir(d)))),
      el("p", { class: "kutu-dip" }, "İlk satır Türkiye'de günün en büyüğü · " + deprem.kaynak + " · " + saat(new Date(deprem.zaman * 1000))));
  };
  let depremHafta = null;
  const depremAc = () => {
    const kap = el("div", { class: "dp-kap" }, el("p", { class: "c-bos" }, "Depremler yükleniyor…"));
    let gun = 1, enAz = 2, sinir = 40;
    const haber = tumManset().filter(h => /\bdeprem/.test(kucuk(h.b))).length;
    const sec = t => {
      for (const x of kap.querySelectorAll("[data-t]")) x.classList.toggle("secili", x.dataset.t === String(t));
      const li = kap.querySelector("li.secili"), svg = kap.querySelector(".dp-harita");
      return [li, svg];
    };
    const segment = (etiket, l, deger, is) => el("div", { class: "segment c-segment", role: "group", "aria-label": etiket },
      l.map(([d, ad]) => el("button", { type: "button", "aria-pressed": d === deger, onclick: () => is(d) }, ad)));
    const yaz = () => {
      const v = gun === 1 ? deprem : depremHafta;
      kap.textContent = "";
      if (!v) return kap.append(el("p", { class: "c-bos" }, depremHata ? "Deprem verisi şu an alınamadı. Biraz sonra yeniden dene." : "Depremler yükleniyor…"));
      const l = v.l.filter(d => d.m >= enAz), b = l.length ? enBuyuk(l) : null, sayac = n => v.l.filter(d => d.m >= n).length;
      kap.append(
        el("p", { class: "dp-ozet" }, l.length ? ["Türkiye ve çevresinde son " + (gun === 1 ? "24 saatte" : "7 günde") + " ", el("b", {}, l.length + " deprem"), ", en büyüğü ", el("b", {}, buyukluk(b.m)), " (" + b.yer + ")."] : "Bu aralıkta deprem kaydı yok."),
        depremHarita(l, t => sec(t)[0]?.scrollIntoView({ block: "center", behavior: "smooth" })),
        el("div", { class: "dp-secim" },
          segment("Süre", [[1, "24 saat"], [7, "7 gün"]], gun, async d => {
            gun = d; sinir = 40; yaz();
            if (d === 7 && (!depremHafta || Date.now() / 1000 - depremHafta.zaman > 600)) { try { depremHafta = await depremCek(7, 2); depremHata = false; } catch (_) { depremHata = true; } if (kap.isConnected && gun === 7) yaz(); }
          }),
          segment("En az büyüklük", [2, 3, 4].map(n => [n, n + "+ (" + sayac(n) + ")"]), enAz, d => { enAz = d; sinir = 40; yaz(); })),
        el("ol", { class: "dp-liste dp-tam" }, l.slice(0, sinir).map(d => el("li", { "data-t": d.t },
          el("button", { type: "button", onclick: () => sec(d.t)[1].scrollIntoView({ block: "nearest", behavior: "smooth" }) }, depremSatir(d)),
          d.id ? el("a", { class: "dp-kayit", href: "https://www.emsc-csem.org/Earthquake_information/earthquake.php?id=" + d.id, ...dis, title: "EMSC kaydı", "aria-label": d.yer + ", " + buyukluk(d.m) + ": EMSC kaydı" }, ikon("dis-baglanti")) : null))));
      if (l.length > sinir) kap.append(el("button", { type: "button", class: "hap daha", onclick: () => { sinir += 60; yaz(); } }, "Daha fazla göster (" + (l.length - sinir) + ")"));
      kap.append(el("p", { class: "c-not" }, "Veri: " + v.kaynak + " · " + saat(new Date(v.zaman * 1000)) + " itibarıyla. İlk çözümlerdir, büyüklük ve yer sonradan düzeltilebilir. Resmî liste: ",
        el("a", { href: "https://deprem.afad.gov.tr/last-earthquakes.html", ...dis }, "AFAD"), " ve ", el("a", { href: "http://www.koeri.boun.edu.tr/scripts/lst0.asp", ...dis }, "Kandilli Rasathanesi"), "."));
    };
    cekmeceAc("Son depremler", ["pencere", "deprem"],
      el("div", { class: "c-bilgi-ust" }, el("h2", {}, "Son depremler")),
      kap,
      haber ? el("button", { type: "button", class: "hap", onclick: () => { cekmeceGizle(); if (durum.gorunum === "karsilastir") durum.gorunum = "kart"; durum.kat = "one"; sekmeSec(); aramaYap("deprem"); } }, "Depremle ilgili " + haber + " manşeti göster") : null);
    if (deprem) yaz(); else depremGetir().then(() => { if (kap.isConnected) yaz(); });
  };

  kurCiz(); kurGetir(); havaGetir(); depremGetir();
  setInterval(() => { if (document.visibilityState === "visible") depremGetir(); }, 5 * 60 * 1000);
  setInterval(() => { if (document.visibilityState === "visible") kurGetir(); }, 5 * 60 * 1000);
  setInterval(() => { if (document.visibilityState === "visible") havaGetir(); }, 30 * 60 * 1000);

  /* ---------- veri ---------- */
  const veriKur = yeni => {
    V = yeni;
    kumele();
    $("#guncel").textContent = "Güncellendi " + saat(new Date(V.guncel * 1000));
    $("#guncel").title = "Manşetlerin toplandığı saat: " + new Date(V.guncel * 1000).toLocaleString("tr-TR");
    const toplamKaynak = V.kategoriler.reduce((t, k) => t + k.kaynaklar.length, 0);
    $("#kunye-satir").textContent = toplamKaynak + " gazete, kanal ve site · " + K.filter(k => k.n >= 3).length + " ortak olay";
    seritCiz();
    altBilgi();
    cevrimdisiYaz();
  };
  let cevrimdisi = false;
  const getir = async () => {
    const y = await fetch("veri.json?v=" + Math.floor(Date.now() / 300000), { cache: "no-cache" });
    if (!y.ok) throw new Error(y.status);
    cevrimdisi = y.headers.get("x-gj-onbellek") === "1";   // servis çalışanı ağ yokken önbellekten verdi
    return y.json();
  };
  const cevrimdisiYaz = () => {
    document.body.classList.toggle("cevrimdisi", cevrimdisi || !navigator.onLine);
    if (V && (cevrimdisi || !navigator.onLine)) $("#kunye-satir").textContent = "Çevrimdışı · " + gunAdi(new Date(V.guncel * 1000)).toLocaleLowerCase("tr") + " " + saat(new Date(V.guncel * 1000)) + " verisi";
  };
  addEventListener("offline", cevrimdisiYaz);
  addEventListener("online", () => { cevrimdisi = false; document.body.classList.remove("cevrimdisi"); if (V) veriKur(V); });
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(() => {}));
  // ziyaret saati sayfa kapanırken yazılır: yenileyince "yeni" işaretleri kaybolmaz
  const ziyaretYaz = () => { if (V) sakla("son-ziyaret", Math.max(V.guncel, Math.floor(Date.now() / 1000) - 60)); };
  addEventListener("pagehide", ziyaretYaz);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") ziyaretYaz(); });

  /* ---------- tazeleme ---------- */
  setInterval(() => {
    saatYaz();
    for (const t of $$("time[datetime]")) { const s = Date.parse(t.getAttribute("datetime")) / 1000; if (s) t.textContent = once(s); }
  }, 30000);
  setInterval(async () => {
    if (document.visibilityState !== "visible" || !V) return;
    try {
      const yeni = await getir();
      if (yeni.guncel <= V.guncel) return;
      const eski = new Set(Object.values(V.haber).flat().map(h => h.u));
      const n = Object.values(yeni.haber).flat().filter(h => !eski.has(h.u)).length;
      if (!n) { V.guncel = yeni.guncel; return; }
      duyur(n + " yeni manşet geldi", "Göster", () => { veriKur(yeni); ciz(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    } catch (_) {}
  }, 5 * 60 * 1000);

  /* ---------- yükle ---------- */
  (async () => {
    try {
      veriKur(await getir());
      if (!V.kategoriler.some(k => k.id === durum.kat)) durum.kat = "one";
      if (location.hash) adresOku(); else adresYaz(false);   // bellekten gelen durum adrese de yazılsın (geri tuşu tutarlı kalsın)
      document.body.classList.remove("yukleniyor");
      sekmeler();
      kayitSayisi();
      ciz();
      // adreste pencere varsa: önce altına çekmecesiz sayfa, üstüne pencere (Kapat ve geri tuşu siteden çıkarmasın)
      if (/[#&](olay|kaynak|pencere)=/.test(location.hash) && !history.state?.cekmece) {
        const derin = location.href, p = temelAdres().toString();
        history.replaceState(null, "", p ? "#" + p : location.pathname + location.search);
        history.pushState({ cekmece: 1 }, "", derin);
      }
      pencereAc();
    } catch (e) {
      console.error(e);
      $("#icerik").textContent = "";
      $("#icerik").append(el("div", { class: "bos" }, el("p", {}, "Manşetler yüklenemedi. Biraz sonra yeniden dene."),
        el("button", { type: "button", class: "hap", onclick: () => location.reload() }, "Yenile")));
    }
  })();
})();
