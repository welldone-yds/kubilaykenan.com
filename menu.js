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
  const cekmece = (durum) => {
    if (dar.matches || !durum) serbestBirak(durum);
    document.documentElement.classList.toggle("mega-acik", durum);
    ac?.setAttribute("aria-expanded", String(durum));
    if (!durum) kapat();
  };
  ac?.addEventListener("click", () => cekmece(!document.documentElement.classList.contains("mega-acik")));
  ust.querySelectorAll(".mega a").forEach((a) => a.addEventListener("click", () => cekmece(false)));
  dar.addEventListener("change", () => cekmece(false));

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const acik = ogeler.find((o) => o.classList.contains("acik"));
    cekmece(false);
    acik?.querySelector(".mega-dug").focus();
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
    ara: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  };
  const ogeler = [
    [kok, "ev", tr ? "Ana sayfa" : de ? "Start" : "Home"],
    ["/sozluk/", "soz", tr ? "Sözlük" : de ? "Wörterbuch" : "Dictionary"],
    ["/puan-hesaplama/", "puan", tr ? "Puan" : de ? "Punkte" : "Score"],
    [kok + "#sinav", "takvim", tr ? "Sınavlar" : de ? "Prüfungen" : "Exams"],
    [null, "ara", tr ? "Ara" : de ? "Suche" : "Search"],
  ];
  const nav = document.createElement("nav");
  nav.className = "alt-sekme";
  nav.setAttribute("aria-label", tr ? "Hızlı erişim" : de ? "Schnellzugriff" : "Quick access");
  nav.innerHTML = ogeler.map(([u, ik, ad]) => {
    const svg = `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[ik]}</svg>`;
    if (!u) return `<button type="button" data-ara>${svg}<span>${ad}</span></button>`;
    const su = u === kok ? yol === kok : !u.includes("#") && yol.startsWith(u);
    return `<a href="${u}"${su ? ' aria-current="page"' : ""}>${svg}<span>${ad}</span></a>`;
  }).join("");
  document.body.appendChild(nav);
  document.documentElement.classList.add("alt-sekmeli");
  nav.querySelector("[data-ara]").addEventListener("click", () => {
    const d = document.querySelector(".ara-dug");
    if (d && !d.hidden && document.getElementById("ara-pen")) d.click(); else location.href = "/sozluk/";
  });
})();
