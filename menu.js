// Ortak açılır menü (ek/ust_menu.py). Bilgisayarda üzerine gelince, dokunmatikte dokununca açılır; Esc ve dışarı tıklama kapatır.
// Dar ekranda (<900 px) ☰ tam ekran listeyi açar, başlıklar katlanır.
(() => {
  const ust = document.querySelector(".mega-ust");
  if (!ust) return;
  const dar = matchMedia("(max-width: 899px)");
  const fare = matchMedia("(hover: hover) and (pointer: fine)");
  const ogeler = [...ust.querySelectorAll(".mega-oge:not(.mega-duz)")];
  const ac = ust.querySelector(".mega-ac");
  let bekle;
  let uzerineAcildi = 0;   // fareyle açılan panoya hemen tıklanırsa kapanmasın

  const kapat = (haric) => ogeler.forEach((o) => {
    if (o === haric) return;
    o.classList.remove("acik");
    o.querySelector(".mega-dug").setAttribute("aria-expanded", "false");
  });
  const goster = (o, durum) => {
    kapat(durum ? o : null);
    o.classList.toggle("acik", durum);
    o.querySelector(".mega-dug").setAttribute("aria-expanded", String(durum));
  };

  ogeler.forEach((o) => {
    const dug = o.querySelector(".mega-dug");
    dug.addEventListener("click", () => {
      const acik = o.classList.contains("acik");
      if (acik && performance.now() - uzerineAcildi < 500) return;
      goster(o, !acik);
    });
    o.addEventListener("pointerenter", () => {
      if (dar.matches || !fare.matches) return;
      clearTimeout(bekle);
      bekle = setTimeout(() => { goster(o, true); uzerineAcildi = performance.now(); }, 70);
    });
    o.addEventListener("focusout", (e) => { if (!dar.matches && e.relatedTarget && !o.contains(e.relatedTarget)) goster(o, false); });
    o.addEventListener("pointerleave", () => {
      if (dar.matches || !fare.matches) return;
      clearTimeout(bekle);
      bekle = setTimeout(() => goster(o, false), 160);
    });
  });

  // Şeridin atalarındaki bulanık zemin (backdrop-filter), transform ya da filter tam ekran listeyi şeride hapseder;
  // liste açıkken geçici olarak kaldırılır, kapanınca geri konur.
  const hapsedenler = [];
  const serbestBirak = (durum) => {
    if (!durum) { hapsedenler.splice(0).forEach(([el, eski]) => el.setAttribute("style", eski)); return; }
    for (let el = ust.parentElement; el && el !== document.documentElement; el = el.parentElement) {
      const s = getComputedStyle(el);
      if ([s.backdropFilter, s.webkitBackdropFilter, s.transform, s.filter].some((v) => v && v !== "none")
          || /paint|layout|strict|content/.test(s.contain)) {
        hapsedenler.push([el, el.getAttribute("style") || ""]);
        el.style.setProperty("backdrop-filter", "none");
        el.style.setProperty("-webkit-backdrop-filter", "none");
        el.style.setProperty("transform", "none");
        el.style.setProperty("filter", "none");
        el.style.setProperty("contain", "none");
      }
    }
  };
  // Dar ekranda menü açıkken arkadaki sayfa inert olur (şeridin kardeşleri; menünün kendisi, arama penceresi ve betikler hariç).
  const inertler = [];
  const arkayiKilitle = (durum) => {
    if (!durum) { inertler.splice(0).forEach((e) => { e.inert = false; }); return; }
    for (let yol = ust; yol && yol !== document.body; yol = yol.parentElement) {
      [...yol.parentElement.children].forEach((k) => {
        if (k === yol || k.matches("dialog, script, style, svg, link")) return;
        k.inert = true; inertler.push(k);
      });
    }
  };
  const cekmece = (durum, geri) => {
    if (dar.matches || !durum) serbestBirak(durum);
    document.documentElement.classList.toggle("mega-acik", durum);
    ac?.setAttribute("aria-expanded", String(durum));
    arkayiKilitle(durum && dar.matches);
    if (durum && dar.matches) ust.querySelector(".mega-dug")?.focus();
    if (!durum) { kapat(); if (geri) ac?.focus(); }
  };
  ac?.addEventListener("click", () => cekmece(!document.documentElement.classList.contains("mega-acik")));
  ust.querySelectorAll(".mega a").forEach((a) => a.addEventListener("click", () => cekmece(false)));
  dar.addEventListener("change", () => cekmece(false));

  // Ok tuşları (11.12.2026). Tab eskisi gibi çalışır; oklar kısa yoldur.
  // Bilgisayarda: ← → başlıklar arasında, ↓ panoyu açıp ilk bağlantıya; panoda ↑ ↓ bağlantılar arasında (ilkinden ↑ başlığa döner),
  // ← → komşu başlığa, Home/End ilk/son. Dar ekranda (tam ekran liste): ↑ ↓ görünen bütün satırlar arasında.
  const baslar = [...ust.querySelectorAll(".mega-dug")];
  const gorunen = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  ust.querySelector(".mega")?.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const k = e.key, hedef = e.target.closest("a, button"), oge = hedef?.closest(".mega-oge");
    if (!oge || !["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(k)) return;
    let git = null;
    if (dar.matches) {
      if (k === "ArrowLeft" || k === "ArrowRight") return;
      const sira = [...ust.querySelectorAll(".mega-dug, .mega-pano a")].filter(gorunen), i = sira.indexOf(hedef);
      git = k === "Home" ? sira[0] : k === "End" ? sira[sira.length - 1] : sira[i + (k === "ArrowDown" ? 1 : -1)];
    } else if (hedef.classList.contains("mega-dug")) {
      const i = baslar.indexOf(hedef), n = baslar.length;
      if (k === "ArrowRight") git = baslar[(i + 1) % n];
      else if (k === "ArrowLeft") git = baslar[(i - 1 + n) % n];
      else if (k === "Home") git = baslar[0];
      else if (k === "End") git = baslar[n - 1];
      else if (k === "ArrowDown" && ogeler.includes(oge)) { goster(oge, true); git = [...oge.querySelectorAll(".mega-pano a")].find(gorunen); }
    } else {
      const sira = [...oge.querySelectorAll(".mega-pano a")].filter(gorunen), i = sira.indexOf(hedef), dug = oge.querySelector(".mega-dug");
      if (k === "ArrowDown") git = sira[i + 1] || sira[0];
      else if (k === "ArrowUp") git = i > 0 ? sira[i - 1] : dug;
      else if (k === "Home") git = sira[0];
      else if (k === "End") git = sira[sira.length - 1];
      else { const b = baslar.indexOf(dug), n = baslar.length; git = baslar[(b + (k === "ArrowRight" ? 1 : -1) + n) % n]; }
    }
    if (!git) return;
    e.preventDefault(); git.focus();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const acik = ogeler.find((o) => o.classList.contains("acik"));
    const cekmeceAcikti = document.documentElement.classList.contains("mega-acik");
    cekmece(false, dar.matches && cekmeceAcikti);
    if (!dar.matches) acik?.querySelector(".mega-dug").focus();
  });
  document.addEventListener("click", (e) => { if (!ust.contains(e.target)) kapat(); });
})();

// Telefonda alt sekme çubuğu (01.12.2026, Kenan: "telefonda alt sekme çubuğu"): uygulama gibi beş hızlı erişim, ≤720 px'te görünür.
// Well-Done, uygulama tanıtım sayfaları, gömülü görünüm (?embed=1) ve taslaklar kendi düzenini korur.
(() => {
  const yol = location.pathname;
  if (/^\/(?:en\/|de\/)?(?:welldone|linkup|suflor|haritakafa|inancim|fitdefter|butce|caymolasi|uygulamalar|apps|gazetejim-test|taslak)(?:\/|$)/.test(yol)) return;
  if (new URLSearchParams(location.search).has("embed") || document.querySelector(".alt-sekme")) return;
  const dil = document.documentElement.lang, tr = dil === "tr", de = dil === "de";
  const kok = tr ? "/" : de ? "/de/" : "/en/";
  const IK = {
    ev: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    soz: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 4h-4a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H20z"/>',
    puan: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"/>',
    takvim: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    uyg: '<rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="4" width="7" height="7" rx="2.2"/><rect x="4" y="13" width="7" height="7" rx="2.2"/><rect x="13" y="13" width="7" height="7" rx="2.2"/>',
  };
  const ogeler = [
    [kok, "ev", tr ? "Ana sayfa" : de ? "Start" : "Home"],
    ["/sozluk/", "soz", tr ? "Sözlük" : de ? "Wörter" : "Dictionary"],
    ["/puan-hesaplama/", "puan", tr ? "Puan" : de ? "Punkte" : "Score"],
    [kok + "#sinav", "takvim", tr ? "Sınavlar" : de ? "Termine" : "Exams"],
    [tr ? "/uygulamalar/" : de ? "/de/apps/" : "/en/apps/", "uyg", tr ? "Uygulama" : "Apps"],   // 15.12.2026: eskiden "Ara"; arama üst çubukta duruyor
  ];
  const nav = document.createElement("nav");
  nav.className = "alt-sekme";
  nav.setAttribute("aria-label", tr ? "Hızlı erişim" : de ? "Schnellzugriff" : "Quick access");
  nav.innerHTML = '<i class="as-cam" aria-hidden="true"></i><i class="as-mercek" aria-hidden="true"></i>' + ogeler.map(([u, ik, ad]) => {
    const svg = `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[ik]}</svg>`;
    const su = u === kok ? yol === kok : !u.includes("#") && yol.startsWith(u);
    return `<a href="${u}"${su ? ' aria-current="page"' : ""}>${svg}<span>${ad}</span></a>`;
  }).join("");
  document.body.appendChild(nav);
  document.documentElement.classList.add("alt-sekmeli");

  // Kayan mercek (09.12.2026): seçili sekmenin altında durur; dokunulan sekmeye esneyerek kayar, sonra bulunulan sayfaya döner.
  const sekmeler = [...nav.querySelectorAll("a")];
  const etkin = sekmeler.findIndex((s) => s.getAttribute("aria-current") === "page");
  const pen = document.getElementById("ara-pen");
  let yer = -1, geri;
  const git = (i, esne) => {
    if (i < 0) { nav.classList.remove("secili"); yer = -1; return; }
    const kaydi = i !== yer;
    yer = i;
    nav.style.setProperty("--i", i);
    nav.classList.add("secili");
    if (esne && kaydi) { nav.classList.remove("kayiyor"); void nav.offsetWidth; nav.classList.add("kayiyor"); }
  };
  const don = () => { clearTimeout(geri); geri = setTimeout(() => { if (!pen?.open) git(etkin, true); }, 1200); };
  git(etkin);
  sekmeler.forEach((s, i) => {
    s.addEventListener("pointerdown", () => { clearTimeout(geri); git(i, true); });
    s.addEventListener("pointerup", don);
    s.addEventListener("pointercancel", don);
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { git(i, true); don(); } });
  });
  pen?.addEventListener("close", () => git(etkin, true));
  const altb = document.querySelector(".altbilgi");
  if (altb && typeof IntersectionObserver === "function") {
    new IntersectionObserver(([g]) => nav.classList.toggle("koyuda", g.isIntersecting), { rootMargin: "0px 0px -56px 0px" }).observe(altb);
  }
  addEventListener("pageshow", (e) => { if (e.persisted) git(etkin); });
})();

// Sıvı cam (09.12.2026, Kenan: "liquid olanı sitenin birkaç yerine uygulayalım"; ilham: posts.design'daki liquid glass
// gönderileri + Liquid Glass UI). Üç iş: (1) ana sayfada kayınca şerit yüzen cam hapa döner (.ust-cam, stil vitrin.css),
// (2) Chromium'da camın kenarı arkasındaki içeriği büker (SVG yer değiştirme haritası), (3) alt bilgide dev imzanın
// üstünde gezen mercek (.ab-mercek, stil alt_bilgi.css). Betik çalışmazsa şerit bugünkü buzlu hâliyle, imza merceksiz kalır.
(() => {
  const html = document.documentElement;
  const ortam = (s) => matchMedia(s).matches;
  const azHareket = ortam("(prefers-reduced-motion: reduce)");
  const azSaydam = ortam("(prefers-reduced-transparency: reduce)") || ortam("(prefers-contrast: more)");

  // Kenar kırılması: backdrop-filter içinde url() süzgecini yalnız Chromium uyguluyor (Safari ve Firefox yok sayıp camı
  // tümden bulanıksız bırakıyor), o yüzden userAgentData ile seçilir; fareli cihaz + hareket azaltma kapalıyken.
  const kirabilir = !!navigator.userAgentData && !azHareket && ortam("(hover: hover) and (pointer: fine)")
    && typeof ResizeObserver === "function" && CSS.supports?.("backdrop-filter", "url(#a)");
  let sira = 0;
  const kirilma = (el, { kenar = 11, yumusak = 7, guc = 38, renk = 7 } = {}) => {
    if (!kirabilir) return;
    const id = "kk-kir-" + (++sira);
    const kanal = (k) => ["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"][k];
    const kat = (k) => `<feDisplacementMap in="SourceGraphic" in2="h" scale="${guc + renk * (2 - k)}" xChannelSelector="R" yChannelSelector="G" result="d${k}"/>`
      + `<feColorMatrix in="d${k}" type="matrix" values="${kanal(k)}" result="k${k}"/>`;
    document.body.insertAdjacentHTML("beforeend",
      `<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">`
      + `<feImage x="0" y="0" width="1" height="1" result="h" preserveAspectRatio="none"/>${kat(0)}${kat(1)}${kat(2)}`
      + `<feBlend in="k0" in2="k1" mode="screen" result="k01"/><feBlend in="k01" in2="k2" mode="screen"/></filter></svg>`);
    const img = document.getElementById(id).querySelector("feImage");
    let son = "";
    const ciz = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h || son === w + "x" + h) return;
      son = w + "x" + h;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2);
      // Harita: kırmızı yatay, yeşil dikey kaymayı taşır (kenarda içe doğru); ortadaki bulanık gri (0,5) kaymayı sıfırlar.
      const harita = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>`
        + `<linearGradient id="x" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>`
        + `<linearGradient id="y" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient></defs>`
        + `<rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/>`
        + `<rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:screen"/>`
        + `<rect x="${kenar}" y="${kenar}" width="${w - 2 * kenar}" height="${h - 2 * kenar}" rx="${Math.max(r - kenar, 0)}" fill="rgb(128,128,128)" style="filter:blur(${yumusak}px)"/></svg>`;
      img.setAttribute("href", "data:image/svg+xml," + encodeURIComponent(harita));
      img.setAttribute("width", w); img.setAttribute("height", h);
      el.style.setProperty("--kirilma", `url(#${id})`);
      el.classList.add("kirik");
    };
    new ResizeObserver(ciz).observe(el);
  };

  // (1) Ana sayfa: yüzen cam üst çubuk. "kaydi" sınıfını vitrin.js verir; cam ayrı öğe olduğu için telefondaki tam ekran
  // menüyü (position: fixed) hapsetmez.
  const sar = document.querySelector(".ust-sar");
  if (sar && !azSaydam && CSS.supports?.("(backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))")) {
    const cam = document.createElement("i");
    cam.className = "ust-cam";
    cam.setAttribute("aria-hidden", "true");
    sar.prepend(cam);
    html.classList.add("sivi");
    kirilma(cam);
  }

  // (2) Alt bilgi: dev imzanın üstünde gezen mercek. Merceğin içinde imzanın büyütülmüş bir kopyası durur (backdrop-filter yok,
  // her tarayıcıda aynı). Fare imzanın üstündeyken onu izler, değilken kendi kendine süzülür; yalnız görünürken çalışır.
  const dev = document.querySelector(".altbilgi .ab-dev");
  if (dev && typeof IntersectionObserver === "function") {
    const alt = dev.closest(".altbilgi");
    const m = document.createElement("i");
    m.className = "ab-mercek";
    m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<b>${dev.innerHTML}</b>`;
    alt.append(m);
    let w = 1, h = 1, hx = .82, hy = .3, x = hx, y = hy, fare = false, gorunur = false, kare = 0;
    const olc = () => {
      w = dev.offsetWidth; h = dev.offsetHeight;
      m.style.setProperty("--w", w + "px"); m.style.setProperty("--h", h + "px");
      m.style.setProperty("--l", dev.offsetLeft + "px"); m.style.setProperty("--t", dev.offsetTop + "px");
    };
    const yaz = () => { m.style.setProperty("--x", (x * w).toFixed(1) + "px"); m.style.setProperty("--y", (y * h).toFixed(1) + "px"); };
    const ciz = (simdi) => {
      kare = 0;
      if (!fare && !azHareket) { const t = simdi / 1000; hx = .5 + .37 * Math.sin(t * .38); hy = .3 + .05 * Math.sin(t * .83); }
      const dx = hx - x, dy = hy - y;
      x += dx * .1; y += dy * .1;
      m.style.setProperty("--v", Math.min(Math.abs(dx) * w / 420, .16).toFixed(3));   // hızlandıkça damla gibi yayılır
      yaz();
      if (gorunur && (!azHareket || Math.abs(dx) + Math.abs(dy) > .002)) kare = requestAnimationFrame(ciz);
    };
    const baslat = () => { if (!kare && gorunur) kare = requestAnimationFrame(ciz); };
    olc(); yaz();
    if (typeof ResizeObserver === "function") new ResizeObserver(() => { olc(); yaz(); }).observe(dev);
    new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; if (gorunur) baslat(); }, { rootMargin: "80px" }).observe(dev);
    alt.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = dev.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      fare = py > -.5 && py < 1.5;
      if (fare) { hx = Math.min(Math.max(px, .03), .97); hy = Math.min(Math.max(py, .1), .5); }
      baslat();
    });
    alt.addEventListener("pointerleave", () => { fare = false; baslat(); });
  }
})();

// 23.12.2026: görünür kaydırma çubuğunun genişliği → alt bilginin tam genişlik hesabı (alt_bilgi.css --cubuk)
(() => {
  const k = document.documentElement;
  const yaz = () => k.style.setProperty("--cubuk", Math.max(0, innerWidth - k.clientWidth) + "px");
  yaz(); addEventListener("resize", yaz, { passive: true }); addEventListener("load", yaz);
})();
