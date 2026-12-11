/* Ortak canlılık (10.12.2026, 3. tur): giriş koreografisi, sayı çarkı, dokunma, dev ad. Sıvı cam betiğinden bağımsız çalışır
   (saydamlığı azalt açık olsa da); azaltılmış harekette hiçbiri hareket etmez. */
(() => {
  const html = document.documentElement, azalt = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("touchstart", () => {}, { passive: true });   // iOS Safari :active için dokunma dinleyicisi ister

  // giriş koreografisi: simge/çip → başlık (kelime kelime) → metin → düğmeler → telefonlar. Toplam ≤ 1,4 sn, yalnız opacity + translate.
  const kok = document.querySelector(".giris, .kahraman"), h1 = kok && kok.querySelector("h1");
  if (html.classList.contains("kor-bekle")) {
    if (!kok || !h1 || azalt) html.classList.remove("kor-bekle");
    else {
      const ilk = h1.innerHTML, etiketti = h1.hasAttribute("aria-label");
      h1.setAttribute("aria-label", h1.textContent.trim().replace(/\s+/g, " "));
      const sozler = [];
      const bol = (d) => [...d.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach((s) => {
            if (!s) return;
            if (/^\s+$/.test(s)) { f.append(s); return; }
            const k = document.createElement("span"); k.className = "kw"; k.setAttribute("aria-hidden", "true"); k.textContent = s; sozler.push(k); f.append(k);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1) bol(c);
      });
      bol(h1);
      const gec = (e, ms) => e.style.setProperty("--kd", ms + "ms"), hepsi = (s) => [...kok.querySelectorAll(s)];
      const adim = Math.min(45, 420 / Math.max(sozler.length, 1));
      hepsi(".cip, .rozet").forEach((e) => gec(e, 0));
      sozler.forEach((k, i) => gec(k, 120 + i * adim));
      hepsi(".alt").forEach((e) => gec(e, 380));
      hepsi(".dugmeler").forEach((e) => gec(e, 500));
      hepsi(".kucuk").forEach((e) => gec(e, 540));
      const tel = hepsi(".telefonlar > img").sort((a, b) => b.classList.contains("orta") - a.classList.contains("orta"));
      tel.forEach((e, i) => gec(e, 580 + i * 65));
      hepsi(".telefon").forEach((e) => gec(e, 580));
      hepsi(".yuzen").forEach((e, i) => gec(e, 650 + i * 40));
      h1.classList.add("kor-hazir");
      requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add("kor-basla")));
      // Giriş metni (.alt) çoğu ekranda sayfanın en büyük öğesi (LCP). Opaklık geçişi bileşimleyicide yürüdüğü için tarayıcı onu ancak
      // bir sonraki gerçek boyamada "göründü" sayıyor; geçişi biter bitmez (380 + 600 ms) kalıcı hâline alınırsa bu an 1700 ms'yi beklemez.
      setTimeout(() => hepsi(".alt").forEach((e) => e.classList.add("kor-tamam")), 1040);
      setTimeout(() => {   // bitti: başlığı özgün hâline döndür, geçici sınıfları kaldır
        h1.innerHTML = ilk; h1.classList.remove("kor-hazir"); if (!etiketti) h1.removeAttribute("aria-label");
        html.classList.remove("kor-bekle", "kor-basla"); hepsi(".kor-tamam").forEach((e) => e.classList.remove("kor-tamam"));
      }, 1700);
    }
  }

  // sayı çarkı: .sayilar b içindeki her hane 0-9 sütununda döner (≈900 ms, hane başına 40 ms), görününce bir kez.
  // Yalnız ilk kaydırmada ve o an ekranın altında kalan sayılar için kurulur: kaydırmayan (arama motoru dahil) düz metni görür.
  if (!azalt && "IntersectionObserver" in window) addEventListener("scroll", () => {
    document.querySelectorAll(".sayilar b").forEach((b) => {
      if (b.getBoundingClientRect().top < innerHeight) return;
      const asil = b.textContent.trim();
      if (!/\d/.test(asil)) return;
      const cark = document.createElement("i"); cark.className = "oc"; cark.setAttribute("aria-hidden", "true");
      const listeler = [], bitis = []; let k = 0, tampon = "";
      const metin = () => { if (tampon) { const t = document.createElement("i"); t.className = "oc-m"; t.textContent = tampon; cark.append(t); tampon = ""; } };
      for (const ch of asil) {
        if (ch < "0" || ch > "9") { tampon += ch; continue; }
        metin();
        const d = +ch, bas = (d + 3 + 2 * k) % 10, kol = document.createElement("i"), lst = document.createElement("i");
        kol.className = "oc-k"; lst.className = "oc-l"; lst.style.setProperty("--od", k * 40 + "ms");
        lst.innerHTML = "01234567890123456789".split("").map((x) => `<i>${x}</i>`).join("");
        lst.style.transform = `translateY(${-bas * 5}%)`;
        kol.append(lst); cark.append(kol); listeler.push(lst); bitis.push(`translateY(${-(10 + d) * 5}%)`); k++;
      }
      metin();
      b.setAttribute("role", "img"); b.setAttribute("aria-label", asil); b.textContent = ""; b.append(cark);
      const io = new IntersectionObserver((g) => {
        if (!g[0].isIntersecting) return; io.disconnect();
        requestAnimationFrame(() => listeler.forEach((l, i) => { l.style.transform = bitis[i]; }));
      }, { threshold: 0.6 });
      io.observe(b);
    });
  }, { once: true, passive: true });

  // akış şeridi: bir kopya ekrandan darsa (çok geniş ekran) çipleri çoğalt; döngü -%50 kaydığı için iki liste hep eşit kalır
  if (!azalt) document.querySelectorAll(".uy-akis").forEach((a) => {
    const ic = a.firstElementChild, u0 = ic && ic.children[0], u1 = ic && ic.children[1];
    if (!u0 || !u1) return;
    const ilk = [...u0.children]; let n = 0;
    while (u0.getBoundingClientRect().width < a.clientWidth && n++ < 4) ilk.forEach((li) => {
      const k = li.cloneNode(true); k.setAttribute("aria-hidden", "true"); u0.append(k); u1.append(li.cloneNode(true));
    });
  });

  // dev ad: sayfa genişliğine oturur
  const dev = document.querySelector(".dev-ad"), ic = dev && dev.firstElementChild;
  if (dev && ic) {
    const sigdir = () => {
      dev.style.fontSize = "100px";
      const w = ic.getBoundingClientRect().width, kab = dev.clientWidth;
      if (w && kab) dev.style.fontSize = (100 * kab / w) * 0.99 + "px";
    };
    sigdir(); addEventListener("resize", sigdir);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sigdir);
  }
})();

/* Ortak sıvı cam betiği (10.12.2026): FitDefter, TarihKafa, Well-Done. Üst şeridi kayınca yüzen cam hapa çevirir (stil cam.css),
   telefonda giriş düğmesinden yüzen bir indirme çubuğu kurar. Saydamlığı azalt açıksa ya da backdrop-filter yoksa hiçbir şey yapmaz. */
(() => {
  const ust = document.querySelector(".ust"), html = document.documentElement;
  const ortam = (s) => matchMedia(s).matches;
  if (!ust || !window.CSS || !CSS.supports("(backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))")
    || ortam("(prefers-reduced-transparency: reduce)") || ortam("(prefers-contrast: more)")) return;

  const cam = document.createElement("i"); cam.className = "uy-cam"; cam.setAttribute("aria-hidden", "true");
  if (getComputedStyle(ust).position !== "sticky") {   // şerit yapışkan değil: sabitle, yerini aynı yükseklikte boşlukla tut
    const bosluk = document.createElement("div"); bosluk.className = "ust-bosluk"; bosluk.style.setProperty("--ust-y", ust.offsetHeight + "px");
    ust.after(bosluk); html.classList.add("sivi-sabit");
  }
  ust.prepend(cam); html.classList.add("sivi");
  const kay = () => ust.classList.toggle("kaydi", scrollY > 8);
  addEventListener("scroll", kay, { passive: true }); kay();

  // kenar kırılması: yalnız Chromium masaüstü (Safari ve Firefox backdrop-filter içindeki url() süzgecini yok sayıp camı bulanıksız bırakıyor)
  if (navigator.userAgentData && !ortam("(prefers-reduced-motion: reduce)") && ortam("(hover: hover) and (pointer: fine)")
    && typeof ResizeObserver === "function" && CSS.supports("backdrop-filter", "url(#a)")) {
    const kanal = ["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"];
    const kat = (k) => `<feDisplacementMap in="SourceGraphic" in2="h" scale="${38 + 7 * (2 - k)}" xChannelSelector="R" yChannelSelector="G" result="d${k}"/>`
      + `<feColorMatrix in="d${k}" type="matrix" values="${kanal[k]}" result="k${k}"/>`;
    document.body.insertAdjacentHTML("beforeend",
      `<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="uy-kir" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">`
      + `<feImage x="0" y="0" width="1" height="1" result="h" preserveAspectRatio="none"/>${kat(0)}${kat(1)}${kat(2)}`
      + `<feBlend in="k0" in2="k1" mode="screen" result="k01"/><feBlend in="k01" in2="k2" mode="screen"/></filter></svg>`);
    const img = document.querySelector("#uy-kir feImage");
    let son = "";
    new ResizeObserver(() => {
      const w = Math.round(cam.offsetWidth), h = Math.round(cam.offsetHeight);
      if (!w || !h || son === w + "x" + h) return;
      son = w + "x" + h;
      const r = Math.min(parseFloat(getComputedStyle(cam).borderTopLeftRadius) || 0, h / 2);
      const harita = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>`
        + `<linearGradient id="x" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>`
        + `<linearGradient id="y" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient></defs>`
        + `<rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/>`
        + `<rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:screen"/>`
        + `<rect x="11" y="11" width="${w - 22}" height="${h - 22}" rx="${Math.max(r - 11, 0)}" fill="rgb(128,128,128)" style="filter:blur(7px)"/></svg>`;
      img.setAttribute("href", "data:image/svg+xml," + encodeURIComponent(harita));
      img.setAttribute("width", w); img.setAttribute("height", h);
      cam.style.setProperty("--kirilma", "url(#uy-kir)"); cam.classList.add("kirik");
    }).observe(cam);
  }

  // telefonda indirme çubuğu: giriş düğmesi yukarıda kalınca gelir; kapanış ya da alt bilgi görünürken çekilir.
  // Üst şeritte zaten mağaza düğmesi varsa (Well-Done) kurulmaz.
  const bas = document.querySelector(".giris .dugmeler"), dug = bas && bas.firstElementChild, marka = ust.querySelector(".marka");
  if (!dug || !marka || ust.querySelector(".dug, .dugme") || !("IntersectionObserver" in window)) return;
  const dok = document.createElement("aside"); dok.className = "uy-dok"; dok.inert = true; dok.setAttribute("aria-label", marka.textContent.trim());
  const resim = marka.querySelector("img"), alt = document.querySelector(".giris .cip"), kopya = dug.cloneNode(true);
  if (kopya.href) kopya.href = kopya.href.replace(/ct=[\w-]+/, "ct=site-dok");
  dok.innerHTML = '<i class="uy-dok-cam" aria-hidden="true"></i>' + (resim ? `<img src="${resim.getAttribute("src")}" alt="" width="44" height="44">` : "")
    + '<span class="uy-dok-ad"><b></b><small></small></span>';
  dok.querySelector("b").textContent = marka.textContent.trim(); dok.querySelector("small").textContent = alt ? (alt.dataset.dok || alt.textContent.trim()) : "";
  dok.append(kopya); document.body.append(dok);
  const gor = new Set(); let gecti = false;
  const ayar = () => { const ac = gecti && !gor.size; dok.classList.toggle("acik", ac); dok.inert = !ac; };
  new IntersectionObserver((k) => { const x = k[k.length - 1]; gecti = !x.isIntersecting && x.boundingClientRect.top < 0; ayar(); }).observe(bas);
  const io = new IntersectionObserver((k) => { k.forEach((x) => (x.isIntersecting ? gor.add(x.target) : gor.delete(x.target))); ayar(); });
  document.querySelectorAll(".son, footer").forEach((g) => io.observe(g));
})();
