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
  dok.querySelector("b").textContent = marka.textContent.trim(); dok.querySelector("small").textContent = alt ? alt.textContent.trim() : "";
  dok.append(kopya); document.body.append(dok);
  const gor = new Set(); let gecti = false;
  const ayar = () => { const ac = gecti && !gor.size; dok.classList.toggle("acik", ac); dok.inert = !ac; };
  new IntersectionObserver((k) => { const x = k[k.length - 1]; gecti = !x.isIntersecting && x.boundingClientRect.top < 0; ayar(); }).observe(bas);
  const io = new IntersectionObserver((k) => { k.forEach((x) => (x.isIntersecting ? gor.add(x.target) : gor.delete(x.target))); ayar(); });
  document.querySelectorAll(".son, footer").forEach((g) => io.observe(g));
})();
