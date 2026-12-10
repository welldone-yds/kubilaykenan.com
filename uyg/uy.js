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
    ogeler.forEach((o, i) => { o.style.transitionDelay = (o.parentElement.children.length > 2 ? (i % 4) * 70 : 0) + "ms"; io.observe(o); });
  } else ogeler.forEach((o) => o.classList.add("gor"));

  document.querySelectorAll(".galeri-sar").forEach((sar) => {
    const g = sar.querySelector(".galeri"), sol = sar.querySelector(".gal-dug.sol"), sag = sar.querySelector(".gal-dug.sag");
    if (!g) return;
    const adim = () => (g.querySelector("figure")?.getBoundingClientRect().width || 250) + 28;
    const durum = () => { if (sol) sol.disabled = g.scrollLeft < 8; if (sag) sag.disabled = g.scrollLeft + g.clientWidth > g.scrollWidth - 8; };
    sar.querySelectorAll("[data-gal]").forEach((d) => d.addEventListener("click", () => g.scrollBy({ left: adim() * 2 * +d.dataset.gal, behavior: "smooth" })));
    g.addEventListener("scroll", durum, { passive: true }); addEventListener("resize", durum); durum();
  });

  // özellikler: sabit telefon, metin kaydıkça ekran değişir (01.12.2026; CSS yalnız geniş ekranda gösterir)
  const anl = document.querySelector(".anlati");
  if (anl) {
    const adimlar = [...anl.querySelectorAll(".satir")], resim = [...anl.querySelectorAll(".anlati-tel img")], nokta = [...anl.querySelectorAll(".anlati-nokta i")];
    const etiket = anl.querySelector(".anlati-etiket"), etB = etiket && etiket.querySelector("b");
    const sec = (i) => {
      [adimlar, resim, nokta].forEach((L) => L.forEach((x, j) => x.classList.toggle("aktif", j === i)));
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

  // sayılar görününce sıfırdan sayar (01.12.2026; 60fps › Ticker). Aralık ("60–260") ve küçük sayılara dokunmaz.
  // Yalnız ziyaretçi kaydırınca ve o an ekranın altında kalan sayılar için kurulur: kaydırmayan (arama motoru dahil) hep gerçek değeri görür.
  const dtler = [...document.querySelectorAll(".sayilar dt")];
  if (dtler.length && "IntersectionObserver" in window && !azHareket) {
    addEventListener("scroll", () => {
      const io = new IntersectionObserver((k) => k.forEach((x) => {
        if (!x.isIntersecting) return; io.unobserve(x.target);
        const dt = x.target, { asil, m, ayr, son } = dt._sayac;
        const bicim = (n) => (ayr ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ayr) : String(n));
        const t0 = performance.now();
        const kare = (t) => { const p = Math.min(1, Math.max(0, t - t0) / 1100), e = 1 - Math.pow(1 - p, 3);
          dt.textContent = m[1] + bicim(Math.round(son * e)) + m[3]; if (p < 1) requestAnimationFrame(kare); else dt.textContent = asil; };
        requestAnimationFrame(kare);
      }), { threshold: 0.6 });
      dtler.forEach((dt) => {
        if (dt.getBoundingClientRect().top < innerHeight) return;
        const asil = dt.textContent, m = asil.match(/^(\D*)(\d{1,3}(?:[.,]\d{3})+|\d+)(\D*)$/);
        if (!m || +m[2].replace(/[.,]/g, "") < 2) return;
        dt._sayac = { asil, m, ayr: (m[2].match(/[.,]/) || [""])[0], son: +m[2].replace(/[.,]/g, "") };
        dt.textContent = m[1] + "0" + m[3]; io.observe(dt);
      });
    }, { once: true, passive: true });
  }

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
