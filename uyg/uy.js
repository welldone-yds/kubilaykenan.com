/* Uygulama sayfaları ortak betiği (16.11.2026): belirme, üst şerit gölgesi, galeri düğmeleri, Suflör süre hesabı. Ölçüm yok. */
(() => {
  const ust = document.querySelector(".uy-ust");
  const golge = () => ust && ust.classList.toggle("golge", scrollY > 8);
  addEventListener("scroll", golge, { passive: true }); golge();
  const ortam = (s) => matchMedia(s).matches;
  const azHareket = ortam("(prefers-reduced-motion: reduce)");
  const fareli = ortam("(hover: hover) and (pointer: fine)");

  // 10.12.2026 sıvı cam: üst şerit kayınca yüzen cam hapa döner (stil uy.css). Cam ayrı öğe; şerit süzgeçsiz kalır.
  // Kenar kırılması yalnız Chromium'da (backdrop-filter içinde url() süzgecini Safari ve Firefox yok sayıp camı bulanıksız bırakıyor).
  const azSaydam = ortam("(prefers-reduced-transparency: reduce)") || ortam("(prefers-contrast: more)");
  const kirilma = (el, kenar = 11, yumusak = 7, guc = 38, renk = 7) => {
    if (!navigator.userAgentData || azHareket || !fareli || typeof ResizeObserver !== "function" || !CSS.supports("backdrop-filter", "url(#a)")) return;
    const kanal = ["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"];
    const kat = (k) => `<feDisplacementMap in="SourceGraphic" in2="h" scale="${guc + renk * (2 - k)}" xChannelSelector="R" yChannelSelector="G" result="d${k}"/>`
      + `<feColorMatrix in="d${k}" type="matrix" values="${kanal[k]}" result="k${k}"/>`;
    document.body.insertAdjacentHTML("beforeend",
      `<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="uy-kir" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">`
      + `<feImage x="0" y="0" width="1" height="1" result="h" preserveAspectRatio="none"/>${kat(0)}${kat(1)}${kat(2)}`
      + `<feBlend in="k0" in2="k1" mode="screen" result="k01"/><feBlend in="k01" in2="k2" mode="screen"/></filter></svg>`);
    const img = document.querySelector("#uy-kir feImage");
    let son = "";
    new ResizeObserver(() => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h || son === w + "x" + h) return;
      son = w + "x" + h;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2);
      // harita: kırmızı yatay, yeşil dikey kaymayı taşır (kenarda içe doğru); ortadaki bulanık gri kaymayı sıfırlar
      const harita = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>`
        + `<linearGradient id="x" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>`
        + `<linearGradient id="y" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient></defs>`
        + `<rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/>`
        + `<rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:screen"/>`
        + `<rect x="${kenar}" y="${kenar}" width="${w - 2 * kenar}" height="${h - 2 * kenar}" rx="${Math.max(r - kenar, 0)}" fill="rgb(128,128,128)" style="filter:blur(${yumusak}px)"/></svg>`;
      img.setAttribute("href", "data:image/svg+xml," + encodeURIComponent(harita));
      img.setAttribute("width", w); img.setAttribute("height", h);
      el.style.setProperty("--kirilma", "url(#uy-kir)"); el.classList.add("kirik");
    }).observe(el);
  };
  if (ust && !azSaydam && window.CSS && CSS.supports("(backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))")) {
    const cam = document.createElement("i"); cam.className = "uy-cam"; cam.setAttribute("aria-hidden", "true");
    ust.prepend(cam); document.documentElement.classList.add("sivi"); kirilma(cam);
  }

  const ogeler = document.querySelectorAll("[data-gor]");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((kayit) => {
      kayit.forEach((k) => { if (k.isIntersecting) { k.target.classList.add("gor"); io.unobserve(k.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    ogeler.forEach((o, i) => { o.style.transitionDelay = (o.classList.contains("hk") ? [...o.parentElement.children].indexOf(o) % 4 * 90 : o.parentElement.children.length > 2 ? (i % 4) * 70 : 0) + "ms"; io.observe(o); });
  } else ogeler.forEach((o) => o.classList.add("gor"));

  document.querySelectorAll(".galeri-sar").forEach((sar) => {
    const g = sar.querySelector(".galeri"), sol = sar.querySelector(".gal-dug.sol"), sag = sar.querySelector(".gal-dug.sag");
    if (!g) return;
    const adim = () => (g.querySelector("figure")?.getBoundingClientRect().width || 250) + 28;
    const durum = () => { if (sol) sol.disabled = g.scrollLeft < 8; if (sag) sag.disabled = g.scrollLeft + g.clientWidth > g.scrollWidth - 8; };
    sar.querySelectorAll("[data-gal]").forEach((d) => d.addEventListener("click", () => g.scrollBy({ left: adim() * 2 * +d.dataset.gal, behavior: "smooth" })));
    g.addEventListener("scroll", durum, { passive: true }); addEventListener("resize", durum); durum();

    // tur 3: ekran görüntüsünü yerel <dialog> içinde büyüt (ok tuşları, Esc, dışarı tıklama; kapanınca odak düğmeye döner)
    const dugs = [...sar.querySelectorAll("[data-gal-ac]")];
    if (!dugs.length || typeof HTMLDialogElement !== "function") return;
    let dlg, im, cap, onc, snr, idx = 0;
    const kapatEt = sar.dataset.kapat || "Close";
    const ok = (sol) => sar.querySelector(sol ? ".gal-dug.sol" : ".gal-dug.sag").innerHTML;
    const goster = (i) => {
      idx = Math.max(0, Math.min(dugs.length - 1, i));
      const d = dugs[idx], a = d.querySelector("img"), t = d.getAttribute("aria-label");
      im.src = a.src; im.alt = t; cap.textContent = t;
      onc.disabled = idx === 0; snr.disabled = idx === dugs.length - 1;
    };
    const kapat = () => {
      if (!dlg.open || dlg.classList.contains("kapaniyor")) return;
      if (azHareket) { dlg.close(); return; }
      dlg.classList.add("kapaniyor"); setTimeout(() => dlg.close(), 180);
    };
    const kur = () => {
      dlg = document.createElement("dialog"); dlg.className = "buyut"; dlg.setAttribute("aria-label", g.getAttribute("aria-label") || "");
      dlg.innerHTML = `<div class="buyut-ic"><button type="button" class="buyut-dug buyut-kapat" aria-label="${kapatEt}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`
        + `<div class="buyut-tel"><span class="tel"><img alt="" width="720" height="1564" decoding="async"></span></div>`
        + `<div class="buyut-alt"><button type="button" class="buyut-dug buyut-onc" aria-label="${sar.querySelector(".gal-dug.sol").getAttribute("aria-label")}">${ok(true)}</button>`
        + `<p class="buyut-cap" aria-live="polite"></p><button type="button" class="buyut-dug buyut-snr" aria-label="${sar.querySelector(".gal-dug.sag").getAttribute("aria-label")}">${ok(false)}</button></div></div>`;
      document.body.appendChild(dlg);
      im = dlg.querySelector("img"); cap = dlg.querySelector(".buyut-cap"); onc = dlg.querySelector(".buyut-onc"); snr = dlg.querySelector(".buyut-snr");
      dlg.querySelector(".buyut-kapat").addEventListener("click", kapat);
      onc.addEventListener("click", () => goster(idx - 1)); snr.addEventListener("click", () => goster(idx + 1));
      dlg.addEventListener("click", (ev) => { if (!ev.target.closest(".buyut-tel, .buyut-dug, .buyut-cap")) kapat(); });
      dlg.addEventListener("keydown", (ev) => { if (ev.key === "ArrowLeft") { goster(idx - 1); ev.preventDefault(); } else if (ev.key === "ArrowRight") { goster(idx + 1); ev.preventDefault(); } });
      dlg.addEventListener("cancel", (ev) => { ev.preventDefault(); kapat(); });
      dlg.addEventListener("close", () => { dlg.classList.remove("kapaniyor"); dugs[idx].scrollIntoView({ inline: "center", block: "nearest" }); dugs[idx].focus(); });
    };
    dugs.forEach((d, i) => d.addEventListener("click", () => { if (!dlg) kur(); goster(i); dlg.showModal(); }));
  });

  // özellikler: sabit telefon, metin kaydıkça ekran değişir (01.12.2026; CSS yalnız geniş ekranda gösterir)
  const anl = document.querySelector(".anlati");
  if (anl) {
    const adimlar = [...anl.querySelectorAll(".satir")], resim = [...anl.querySelectorAll(".anlati-tel img")], nokta = [];
    const sayac = anl.querySelector(".anlati-sayac b"), ray = anl.querySelector(".anlati-ray b");
    const etiket = anl.querySelector(".anlati-etiket"), etB = etiket && etiket.querySelector("b");
    const sec = (i) => {
      [adimlar, resim, nokta].forEach((L) => L.forEach((x, j) => x.classList.toggle("aktif", j === i)));
      if (sayac) sayac.textContent = String(i + 1).padStart(2, "0");
      if (ray) ray.style.transform = "scaleX(" + ((i + 1) / adimlar.length).toFixed(4) + ")";
      const ad = resim[i] && resim[i].dataset.et;   // cam etiket: bulunulan özelliğin adı
      if (etB && ad && etB.textContent !== ad) { etB.textContent = ad; etiket.classList.remove("degis"); void etiket.offsetWidth; etiket.classList.add("degis"); }
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((k) => k.forEach((x) => { if (x.isIntersecting) sec(adimlar.indexOf(x.target)); }), { rootMargin: "-45% 0px -45% 0px" });
      adimlar.forEach((a) => io.observe(a));
    }
    sec(0);
  }

  // üst menü: bulunulan bölümün hapı (01.12.2026)
  const nav = document.querySelector(".uy-nav");
  if (nav && "IntersectionObserver" in window) {
    const hap = document.createElement("span"); hap.className = "hap"; hap.setAttribute("aria-hidden", "true"); nav.prepend(hap);
    const baglar = [...nav.querySelectorAll('a[href^="#"]')], hedef = baglar.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
    const koy = (a) => {
      baglar.forEach((b) => (b === a ? b.setAttribute("aria-current", "location") : b.removeAttribute("aria-current")));
      if (!a) { hap.classList.remove("var"); return; }
      const yer = "translateX(" + a.offsetLeft + "px)";
      if (hap.classList.contains("var") && hap.style.transform !== yer) {   // mercek yer değiştirirken esner
        hap.classList.remove("kayiyor"); void hap.offsetWidth; hap.classList.add("kayiyor");
      }
      hap.style.width = a.offsetWidth + "px"; hap.style.transform = yer; hap.classList.add("var");
    };
    const gorunen = new Set();
    const io = new IntersectionObserver((k) => {
      k.forEach((x) => (x.isIntersecting ? gorunen.add(x.target) : gorunen.delete(x.target)));
      const i = hedef.findIndex((h) => gorunen.has(h)); koy(i < 0 ? null : baglar[i]);
    }, { rootMargin: "-30% 0px -65% 0px" });
    hedef.forEach((h) => h && io.observe(h));
    addEventListener("resize", () => { const a = nav.querySelector("[aria-current]"); if (a) koy(a); });
  }

  // sayı çarkı (tur 3): sayı bandı ilk görününce her hane 0-9 sütununda dönüp yerine oturur. HTML'de gerçek değer düz metin kalır;
  // aralıklara ("60–260") dokunulmaz, harf içeren parçalar düz metin kalır, binlik ayracı korunur. aria-label gerçek değeri taşır.
  const dtler = [...document.querySelectorAll(".sayilar dt")];
  if (dtler.length && "IntersectionObserver" in window && !azHareket) {
    const kur = (dt) => {
      const asil = dt.textContent.trim();
      if (/\d\s*[–-]\s*\d/.test(asil)) return;
      let sira = 0;
      const html = asil.split(/(\d+)/).map((p) => !/^\d+$/.test(p) ? p.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])) :
        [...p].map((d) => `<span class="dh" aria-hidden="true" style="--d:${10 + +d};--h:${sira++}"><span>${Array.from({ length: 20 }, (_, i) => `<i>${i % 10}</i>`).join("")}</span></span>`).join("")).join("");
      dt.setAttribute("aria-label", asil); dt.innerHTML = html;
      requestAnimationFrame(() => requestAnimationFrame(() => dt.querySelectorAll(".dh").forEach((x) => x.classList.add("don"))));
    };
    const io = new IntersectionObserver((k) => k.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); kur(x.target); } }), { threshold: 0.6 });
    dtler.forEach((dt) => io.observe(dt));
  }

  // bento ızgara: imleci izleyen ışık (yalnız fareli ortamda)
  if (fareli) document.querySelectorAll(".izgara, .hk-liste").forEach((g) => g.addEventListener("pointermove", (ev) => {
    const c = ev.target.closest && ev.target.closest(".iz, .hk"); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", (ev.clientX - r.left) + "px"); c.style.setProperty("--my", (ev.clientY - r.top) + "px");
  }, { passive: true }));

  // telefonda yatay kaydırmalı kartların nokta göstergesi (CSS yalnız ≤640 px'te gösterir)
  document.querySelectorAll("[data-kay]").forEach((kap) => {
    const cocuk = [...kap.children]; if (cocuk.length < 2) return;
    const nk = document.createElement("div"); nk.className = "kay-nokta"; nk.setAttribute("aria-hidden", "true");
    nk.innerHTML = cocuk.map((_, i) => "<i" + (i ? "" : ' class="aktif"') + "></i>").join(""); kap.after(nk);
    const noktalar = [...nk.children];
    let bekle = 0;
    const guncelle = () => {
      bekle = 0;
      const adim = cocuk[1].offsetLeft - cocuk[0].offsetLeft || 1;
      let i = Math.round(kap.scrollLeft / adim);
      if (kap.scrollLeft + kap.clientWidth >= kap.scrollWidth - 4) i = cocuk.length - 1;
      i = Math.max(0, Math.min(cocuk.length - 1, i));
      noktalar.forEach((n, j) => n.classList.toggle("aktif", j === i));
    };
    kap.addEventListener("scroll", () => { if (!bekle) bekle = requestAnimationFrame(guncelle); }, { passive: true });
  });

  // giriş sahnesi: cam kartlar fareye göre hafifçe kayar (uy.css yuz animasyonu --px/--py okur)
  const sahne = document.querySelector(".sahne");
  if (sahne && !azHareket && fareli) {
    let hx = 0, hy = 0, x = 0, y = 0, kare = 0;
    const adim = () => {
      x += (hx - x) * 0.08; y += (hy - y) * 0.08;
      sahne.style.setProperty("--px", x.toFixed(3)); sahne.style.setProperty("--py", y.toFixed(3));
      kare = Math.abs(hx - x) + Math.abs(hy - y) > 0.002 ? requestAnimationFrame(adim) : 0;
    };
    const git = (a, b) => { hx = a; hy = b; if (!kare) kare = requestAnimationFrame(adim); };
    sahne.addEventListener("pointermove", (e) => { const r = sahne.getBoundingClientRect(); git((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
    sahne.addEventListener("pointerleave", () => git(0, 0));
  }

  // telefonda yüzen cam indirme çubuğu: giriş düğmesi yukarıda kalınca gelir; son çağrı ya da alt bilgi görünürken çekilir
  const dok = document.querySelector(".uy-dok");
  if (dok && "IntersectionObserver" in window) {
    const bas = document.querySelector(".giris .dugmeler"), gor = new Set();
    let gecti = false;
    const ayar = () => { const ac = gecti && !gor.size; dok.classList.toggle("acik", ac); dok.inert = !ac; };
    if (bas) new IntersectionObserver((k) => { const x = k[k.length - 1]; gecti = !x.isIntersecting && x.boundingClientRect.top < 0; ayar(); }).observe(bas);
    const io = new IntersectionObserver((k) => { k.forEach((x) => (x.isIntersecting ? gor.add(x.target) : gor.delete(x.target))); ayar(); });
    document.querySelectorAll(".son, .uy-alt").forEach((g) => io.observe(g));
  }

  const f = document.querySelector("[data-sure]");
  if (f) {
    const k = f.elements.k, h = f.elements.h, ho = f.elements.ho, s = f.querySelector("[data-sonuc]");
    const hesap = () => {
      const kel = Math.max(0, +k.value || 0), hiz = +h.value || 130;
      ho.value = hiz;
      const sn = Math.round(kel / hiz * 60), dk = Math.floor(sn / 60), kalan = sn % 60;
      s.textContent = (dk ? dk + " " + f.dataset.dk + " " : "") + kalan + " " + f.dataset.sn;
    };
    f.addEventListener("input", hesap); hesap();
  }
})();
