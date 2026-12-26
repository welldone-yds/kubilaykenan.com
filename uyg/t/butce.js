/* Bütçe Defteri: hızlı giriş gösterimi, araç araması, galeri okları. Betiksiz sayfa son hâliyle eksiksizdir. */
(() => {
  const dil = document.documentElement.lang || "tr";
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- hızlı giriş: "market 450" yaz, döküme işlensin ----------
  const g = document.querySelector("[data-giris]");
  if (g && !azHareket) {
    const yazi = g.querySelector("[data-yazi]"), toplam = g.querySelector("[data-toplam]"),
      tam = toplam.querySelector(".bt-tam"), kurus = toplam.querySelector(".bt-kurus span"),
      satir = g.querySelector("[data-yeni]"), tekrar = g.querySelector("[data-tekrar]"), komut = yazi.dataset.yazi;
    const oku = (s) => parseFloat(s.replace(/[^\d,]/g, "").replace(",", "."));
    const once = oku(toplam.dataset.once), son = oku(toplam.dataset.son);
    const yaz = (n) => {
      const [a, b] = n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(",");
      tam.textContent = "₺" + a; kurus.textContent = b;
    };
    const bekle = (ms) => new Promise((ok) => setTimeout(ok, ms));
    tekrar.hidden = false;   // yeri baştan ayrılsın, widget boyu oynamasın
    const oynat = async () => {
      tekrar.style.visibility = "hidden";
      yazi.textContent = ""; yaz(once); satir.classList.add("gizli"); satir.classList.remove("isik"); g.classList.add("bos");
      await bekle(900);
      g.classList.add("yaziliyor");
      for (const h of komut) { yazi.textContent += h; g.classList.remove("bos"); await bekle(h === " " ? 260 : 120); }
      await bekle(450);
      g.classList.add("bastı"); await bekle(150); g.classList.remove("bastı", "yaziliyor");
      satir.classList.remove("gizli"); satir.classList.add("isik");
      g.classList.add("sayiyor");
      await new Promise((ok) => {
        let ilk;
        const kare = (t) => {
          ilk ??= t;
          const o = Math.min((t - ilk) / 700, 1);
          yaz(once + (son - once) * (1 - Math.pow(1 - o, 3)));
          if (o < 1) requestAnimationFrame(kare); else ok();
        };
        requestAnimationFrame(kare);
      });
      g.classList.remove("sayiyor");
      await bekle(600);
      satir.classList.remove("isik");
      tekrar.style.visibility = "";
    };
    tekrar.addEventListener("click", oynat);
    oynat();
  }

  // ---------- araçlar: yaz, süzülsün ----------
  const d = document.querySelector("[data-demo]");
  if (d) {
    const girdi = d.querySelector("input"), bos = d.querySelector(".bt-bos"), ipucu = d.querySelector(".bt-ipucu"),
      kumeler = [...d.querySelectorAll(".bt-kume")], cipler = [...d.querySelectorAll("[data-sorgu]")];
    // yıl ve ay adlı araçlar ziyaret tarihine göre
    const simdi = new Date(), ay = simdi.toLocaleDateString(dil, { month: "long" });
    d.querySelectorAll("[data-sablon]").forEach((b) => {
      b.textContent = b.dataset.sablon === "{yil}" ? d.dataset.yil.replace("{y}", simdi.getFullYear())
        : d.dataset.ay.replace("{a}", ay.charAt(0).toLocaleUpperCase(dil) + ay.slice(1));
    });
    const k = (t) => t.toLocaleLowerCase(dil);
    const suz = () => {
      const q = k(girdi.value.trim());
      let toplamBulunan = 0;
      kumeler.forEach((c) => {
        let sayi = 0;
        c.querySelectorAll("li").forEach((li) => {
          const uyar = !q || k(li.textContent + " " + li.dataset.ara).includes(q);
          li.hidden = !uyar; if (uyar) sayi++;
        });
        const gizli = c.dataset.grup === "0";   // yalnız aramada görünen araçlar
        c.hidden = !sayi || (gizli && !q);
        if (!c.hidden) toplamBulunan += sayi;
      });
      bos.textContent = q && !toplamBulunan ? d.dataset.bos.replace("{q}", girdi.value.trim()) : "";
      ipucu.hidden = !!q;
      d.classList.toggle("arama", !!q);
      cipler.forEach((c) => c.setAttribute("aria-pressed", String(k(c.dataset.sorgu) === q)));
    };
    girdi.addEventListener("input", suz);
    cipler.forEach((c) => c.addEventListener("click", () => {
      girdi.value = c.getAttribute("aria-pressed") === "true" ? "" : c.dataset.sorgu; suz();
    }));
  }

  // ---------- galeri okları ----------
  const serit = document.querySelector(".bt-galeri");
  document.querySelectorAll("[data-kay]").forEach((b) => b.addEventListener("click", () => {
    const adim = serit.children[1].offsetLeft - serit.children[0].offsetLeft;
    serit.scrollBy({ left: +b.dataset.kay * adim * Math.max(1, Math.floor(serit.clientWidth / adim) - 1), behavior: azHareket ? "auto" : "smooth" });
  }));
})();
