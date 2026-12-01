/* Uygulama sayfaları ortak betiği (16.11.2026): belirme, üst şerit gölgesi, galeri düğmeleri, Suflör süre hesabı. Ölçüm yok. */
(() => {
  const ust = document.querySelector(".uy-ust");
  const golge = () => ust && ust.classList.toggle("golge", scrollY > 8);
  addEventListener("scroll", golge, { passive: true }); golge();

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

  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // özellikler: sabit telefon, metin kaydıkça ekran değişir (01.12.2026; CSS yalnız geniş ekranda gösterir)
  const anl = document.querySelector(".anlati");
  if (anl) {
    const adimlar = [...anl.querySelectorAll(".satir")], resim = [...anl.querySelectorAll(".anlati-tel img")], nokta = [...anl.querySelectorAll(".anlati-nokta i")];
    const sec = (i) => [adimlar, resim, nokta].forEach((L) => L.forEach((x, j) => x.classList.toggle("aktif", j === i)));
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
      hap.style.width = a.offsetWidth + "px"; hap.style.transform = "translateX(" + a.offsetLeft + "px)"; hap.classList.add("var");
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
