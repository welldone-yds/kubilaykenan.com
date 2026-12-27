/* Gazetejim olay kümeleme (5. tur 27.12.2026: baştan yazıldı, ayrı dosyaya alındı)
   Hem sayfa hem Mac'teki veri derlemesi (gazetejim-araclar/olay_yaz.js) hem de denetim (gazetejim-araclar/kume_testi.js) bu dosyayı kullanır.
   Başlık → kelime kökleri (ilk 5 harf, Türkçe karakter düz). Kökün ağırlığı ne kadar seyrek geçtiğidir (IDF); haber kalıpları
   ("hayatını kaybetti", "operasyon", "tutuklandı", "maçı canlı") az, sayılar yarım tartılır.
   Bir haber kümenin tek üyesine değil ORTALAMASINA benzemeli (merkez bağlantılı); en benzer çiftten başlanır.
   Farklı illeri anan başlıklar birleşmez. Son 36 saat; ≥2 farklı kaynak = küme. Puan: kaynak sayısı × tazelik. */
(kok => {
  const kucuk = s => s.toLocaleLowerCase("tr").replace(/[ıİ]/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u")
    .replace(/ö/g, "o").replace(/ç/g, "c").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const BOLGELER = {
    "Marmara": "Balıkesir Bilecik Bursa Çanakkale Edirne İstanbul Kırklareli Kocaeli Sakarya Tekirdağ Yalova",
    "Ege": "Afyonkarahisar Aydın Denizli İzmir Kütahya Manisa Muğla Uşak",
    "Akdeniz": "Adana Antalya Burdur Hatay Isparta Kahramanmaraş Mersin Osmaniye",
    "İç Anadolu": "Aksaray Ankara Çankırı Eskişehir Karaman Kayseri Kırıkkale Kırşehir Konya Nevşehir Niğde Sivas Yozgat",
    "Karadeniz": "Amasya Artvin Bartın Bayburt Bolu Çorum Düzce Giresun Gümüşhane Karabük Kastamonu Ordu Rize Samsun Sinop Tokat Trabzon Zonguldak",
    "Doğu Anadolu": "Ağrı Ardahan Bingöl Bitlis Elazığ Erzincan Erzurum Hakkari Iğdır Kars Malatya Muş Tunceli Van",
    "Güneydoğu": "Adıyaman Batman Diyarbakır Gaziantep Kilis Mardin Siirt Şanlıurfa Şırnak"
  };
  const ilBolge = {};
  for (const [b, l] of Object.entries(BOLGELER)) for (const il of l.split(" ")) ilBolge[il] = b;

  /* kaynağı üzerinde düz haber listesi: her kaynakta önce şu anki manşetler, sonra gün içinde akıştan düşenler (V.eski).
     V.olay bu listedeki sıra numaralarını tutar; sıralama değişirse olay_yaz.js yeniden koşmalı. */
  const duzListe = V => V.kategoriler.flatMap(kat => kat.kaynaklar.flatMap(s => {
    const k = { ...s, kat: kat.id, katAd: kat.ad };
    return [...(V.haber[s.id] || []), ...(V.eski?.[s.id] || [])].map(h => ({ ...h, k }));
  }));

  const DUR = new Set(("ve ile icin bir bu da de mi mu ne gibi daha cok en son dakika olan oldu olarak sonra once kadar gore yeni ilk iki " +
    "uc var yok her tum hem ama ise bile diye neden nasil kim hangi ya veya onu ona bunu buna sey aciklama acikladi etti eden yapti geldi gelen " +
    "haber haberi video foto galeri izle iste turkiye bugun yarin dun " +
    "the and for with from that this have has will what your after over into about says said are was were its his her their they you who how why " +
    "when where than then more most best first last new not but all one two out off can could would should may just been being also amid under " +
    "now so many our les des une pour dans sur est").split(" "));
  const KALIP = new Set(("hayat kaybe yaral tutuk gozal yakal opera suphe kesin elekt planl polis ekipl ekibi kaza kazas kazad trafi yangi cinay oldur " +
    "oldu olay olayi bicak silah kavga kurta mahsu iddia mesaj aciki belli basla basva karar kisi kisil kisin adet yil yilin yasin yasla genc genci " +
    "kadin erkek cocuk ilced ilces ilcel merke bakan baska beled milyo milya dolar euro lira fiyat maci macin macta canli kanal saat saati saatl yayin izlen " +
    "super ligi puan durum gun gunu gunde gunun hafta tarih ocak subat mart nisan mayis hazir temmu agust eylul ekim kasim arali pazar pazart sali " +
    "carsa persem cuma cumart korku korkun feci dehse flas sok soke skand tepki payla ozel genel buyuk uyari yanit cevap soz sozle sozler ziyar " +
    "odul oduls sahip buldu bulus bulun duzen etkin progr topla goste cekti ortay cikti detay gelis husus acili acild karsi konus istan ankar turk turki " +
    "olu evind yalni otomo kamyo carpi cansi beden cesed kayip arani nobet eczan tekni direk gollu galib sites uyust kacak narko yasa bahis kutla kutlu " +
    "yapay zeka resmi gazet saldi siber bekle geliy projs proje gece yaris sabah").split(" "));
  const kokler = s => kucuk(s).replace(/[^a-z0-9 ]+/g, " ").split(/\s+/)
    .filter(w => /^\d+$/.test(w) ? w.length >= 2 && !/^20[23]\d$/.test(w) : w.length >= 3 && !DUR.has(w)).map(w => /^\d+$/.test(w) ? w : w.slice(0, 5));
  /* başlıkta anılan iller: "Konya'da", "Siirt’te", "Vandaki" → il; özel ad olsun diye büyük harfle başlamalı */
  const IL_DUZ = new Map(Object.keys(ilBolge).map(il => [kucuk(il), il]));
  const IL_KOK = new Set([...[...IL_DUZ.keys()].map(w => w.slice(0, 5)), "abd"]);   // yer adı tek başına olay ayırt etmez; her gün onlarca haberde geçen ABD de öyle
  const IL_EK = /^(d[ae](ki|n)?|t[ae](ki|n)?|n?[iu]n|y?[aeiu]|l[iu]|merkez)$/;
  const anilanIller = s => {
    const c = new Set();
    for (const w of s.split(/[^\p{L}\p{N}'’`´]+/u)) {
      if (!/^\p{Lu}/u.test(w)) continue;
      const [govde, ek] = w.split(/['’`´]/);
      const g = kucuk(govde);
      if (IL_DUZ.has(g)) c.add(IL_DUZ.get(g));
      else if (ek === undefined) for (let n = g.length - 1; n >= 4; n--) if (IL_DUZ.has(g.slice(0, n)) && IL_EK.test(g.slice(n))) { c.add(IL_DUZ.get(g.slice(0, n))); break; }
    }
    return c;
  };
  const ESIK = 0.42, ESIK_CEKIRDEK = 0.30, ESIK_AYIR = 0.36;                      // merkezler arası en az benzerlik (kosinüs); çekirdeği ortak olanlarda daha düşük
  /* → [[temsilci sırası, üye sıraları…], …] (sıra: verilen listedeki yer) */
  const grupla = (liste, guncel) => {
    const sinir = guncel - 36 * 3600, gor = new Set(), H = [];
    liste.forEach((h, sira) => {
      if (!h.t || h.t < sinir) return;
      const anahtar = h.k.id + "|" + kucuk(h.b);
      if (gor.has(anahtar) || gor.has(h.u)) return;
      gor.add(anahtar); gor.add(h.u);
      H.push({ ...h, sira, s: new Set(kokler(h.b)), iller: anilanIller(h.b) });
    });
    const df = new Map();
    for (const h of H) for (const w of h.s) df.set(w, (df.get(w) || 0) + 1);
    const agirlik = w => Math.log(1 + H.length / df.get(w)) * (KALIP.has(w) ? 0.3 : /^\d+$/.test(w) || IL_KOK.has(w) ? 0.5 : 1);
    // her küme: birim vektörlerin toplamı (merkez), boyu, anılan iller, üyeler
    const kume = H.map((h, i) => {
      const v = new Map(); let b = 0;
      for (const w of h.s) { const a = agirlik(w); v.set(w, a); b += a * a; }
      b = Math.sqrt(b) || 1;
      for (const [w, a] of v) v.set(w, a / b);
      return { v, boy: 1, iller: new Set(h.iller), uye: [i] };
    });
    const dizin = new Map();
    H.forEach((h, i) => { for (const w of h.s) if (df.get(w) >= 2 && (!KALIP.has(w) || IL_KOK.has(w))) (dizin.get(w) || dizin.set(w, []).get(w)).push(i); });
    // aday çift: en az iki ortak kök ve bunlardan biri ayırt edici; ayırt edici yoksa (aynı il + haber kalıbı) en az üç ortak kök
    const ayirt = w => !KALIP.has(w) && !IL_KOK.has(w) && !/^\d+$/.test(w);
    const adayMi = (a, b) => { let n = 0, f = false; for (const w of a.s) if (b.s.has(w)) { n++; f = f || ayirt(w); } return n >= (f ? 2 : 3) || (n === 1 && f && Math.min(a.s.size, b.s.size) <= 2); };
    const carp = (a, b) => { if (a.v.size > b.v.size) [a, b] = [b, a]; let t = 0; for (const [w, x] of a.v) { const y = b.v.get(w); if (y) t += x * y; } return t / (a.boy * b.boy); };
    const cift = [];
    for (let i = 0; i < H.length; i++) {
      const aday = new Set();
      for (const w of H[i].s) for (const j of dizin.get(w) || []) if (j > i && H[j].k.id !== H[i].k.id) aday.add(j);
      for (const j of aday) { if (!adayMi(H[i], H[j])) continue; const b = carp(kume[i], kume[j]); if (b >= 0.12) cift.push([b, i, j]); }
    }
    cift.sort((a, b) => b[0] - a[0]);
    const ust = H.map((_, i) => i);
    const bul = i => ust[i] === i ? i : (ust[i] = bul(ust[i]));
    const ilCatisir = (a, b) => a.iller.size && b.iller.size && ![...a.iller].some(x => b.iller.has(x));
    // çekirdek: üyelerin en az yarısında geçen, kalıp ve sayı olmayan kökler (il adı da sayılır ama tek başına yetmez)
    const cekirdek = g => {
      if (g.cek && g.cekBoy === g.uye.length) return g.cek;
      const say = new Map(); for (const i of g.uye) for (const w of H[i].s) if (ayirt(w) || IL_KOK.has(w)) say.set(w, (say.get(w) || 0) + 1);
      g.cekBoy = g.uye.length; return g.cek = new Set([...say].filter(([, n]) => n * 2 >= g.uye.length).map(([w]) => w));
    };
    // 1–2. tur: merkezler benziyorsa. 3–4. tur: en az 3 haberlik bir kümeyle iki çekirdek kök ortaksa, daha düşük benzerlik yeter (büyük olay parçalanmasın).
    for (let tur = 0; tur < 4; tur++) for (const [, i, j] of cift) {
      const x = bul(i), y = bul(j);
      if (x === y) continue;
      const [A, B] = kume[x].uye.length >= kume[y].uye.length ? [x, y] : [y, x], a = kume[A], b = kume[B];
      if (ilCatisir(a, b)) continue;
      const benzer = carp(a, b);
      if (benzer < ESIK) {
        if (tur < 2 || a.uye.length < 3 || benzer < ESIK_CEKIRDEK) continue;
        const cb = cekirdek(b), ortak = [...cekirdek(a)].filter(w => cb.has(w)); if (ortak.length < 2 || !ortak.some(ayirt)) continue;
      }
      for (const [w, d] of b.v) a.v.set(w, (a.v.get(w) || 0) + d);
      a.boy = Math.sqrt([...a.v.values()].reduce((t, d) => t + d * d, 0));
      for (const il of b.iller) a.iller.add(il);
      a.uye.push(...b.uye); ust[B] = A;
    }
    // Ayırma: iki olay tek bir yaygın sözcükle ("ABD") yapışmışsa çöz. Çekirdekteki bir kökü hiç anmayan üyeler, anan üyelere benzemiyorsa ayrı kümedir.
    const topla = uye => {
      const v = new Map(); for (const i of uye) { const n = Math.sqrt([...H[i].s].reduce((q, w) => q + agirlik(w) ** 2, 0)) || 1; for (const w of H[i].s) v.set(w, (v.get(w) || 0) + agirlik(w) / n); }
      return { v, uye, boy: Math.sqrt([...v.values()].reduce((t, x) => t + x * x, 0)) || 1, iller: new Set() };
    };
    const ayir = g => {
      if (g.uye.length < 6) return [g];
      let en = null;
      for (const w of cekirdek(g)) {
        const yok = g.uye.filter(i => !H[i].s.has(w)); if (yok.length < 2 || !ayirt(w)) continue;
        const a = topla(g.uye.filter(i => H[i].s.has(w))), b = topla(yok), c = carp(a, b);
        if (c < ESIK_AYIR && (!en || c < en.c)) en = { a, b, c };
      }
      return en ? [...ayir(en.a), ...ayir(en.b)] : [g];
    };
    // Aykırı üye: çekirdekten hiçbir kök taşımayan, yan sözcükle ("soyunma odası") bağlanmış haber. En eskisi buysa "ilk yazan" yanlış çıkardı.
    const ele = g => {
      if (g.uye.length < 4) return g;
      const c = cekirdek(g); if (!c.size) return g;
      const kal = g.uye.filter(i => [...H[i].s].some(w => c.has(w)) || carp(topla([i]), g) >= 0.5);
      return kal.length === g.uye.length || kal.length < 2 ? g : topla(kal);
    };
    return kume.filter((_, i) => ust[i] === i).flatMap(ayir).map(ele).filter(g => new Set(g.uye.map(i => H[i].k.id)).size > 1).map(g => {
      // temsilci başlık: kümenin merkezine en yakın, görselli, bağırmayan ve ne çok kısa ne çok uzun olan
      const uyum = h => { let t = 0; for (const w of h.s) t += (g.v.get(w) || 0) * agirlik(w); return t / Math.sqrt([...h.s].reduce((q, w) => q + agirlik(w) ** 2, 0) || 1) / g.boy; };
      const not = h => uyum(h) + (h.g ? 0.06 : 0) - (h.b === h.b.toLocaleUpperCase("tr") ? 0.4 : 0) - (/canl[ıi]|son dakika|flaş/i.test(h.b) ? 0.3 : 0) - Math.max(0, 32 - h.b.length) / 80 - Math.max(0, h.b.length - 95) / 200;
      const l = g.uye.map(i => H[i]).sort((a, b) => a.t - b.t);
      return [l.map(h => [not(h), h.sira]).sort((a, b) => b[0] - a[0])[0][1], ...l.map(h => h.sira)];
    });
  };

  /* gruplar → sayfanın kullandığı olaylar, puana göre sıralı */
  const kur = (liste, gruplar, simdi) => gruplar.map(([t, ...uye]) => {
    let l = uye.map(i => liste[i]);
    // Yalnız tarih veren akışlar (saat tam 00.00 UTC: Haber61, Nature) "ilk yazan" görünmesin: saati kümenin ortancasına çekilir.
    const kesin = l.filter(h => h.t % 86400 !== 0).map(h => h.t).sort((a, b) => a - b);
    if (kesin.length && kesin.length < l.length) l = l.map(h => h.t % 86400 === 0 ? { ...h, t: kesin[kesin.length >> 1], saatsiz: true } : h);
    l.sort((a, b) => a.t - b.t || (a.saatsiz ? 1 : 0) - (b.saatsiz ? 1 : 0));
    const kaynak = [...new Map(l.map(h => [h.k.id, h.k])).values()], temsil = liste[t], son = l[l.length - 1].t;
    return { l, kaynak, n: kaynak.length, temsil, ilk: l[0], son, g: (temsil.g ? temsil : l.find(h => h.g) || {}).g,
      puan: kaynak.length * Math.pow(0.5, (simdi - son) / (10 * 3600)) };
  }).sort((a, b) => b.puan - a.puan || b.n - a.n);

  /* ---------- gündem kelimeleri ---------- (son 24 saatte en çok farklı kaynağın kullandığı sözcükler) */
  const KELIME_DISI = new Set(("icin olan oldu sonra once kadar gore yeni ilk daha cok son dakika acikladi aciklama geldi gelen etti eden " +
    "yapti nasil neden hangi bugun yarin ocak subat mart nisan mayis haziran temmuz agustos eylul ekim kasim aralik pazartesi sali carsamba " +
    "persembe cuma cumartesi pazar milyon milyar lira dolar euro yuzde turkiye turk buyuk kucuk ortaya cikti belli olu oldugu olacak " +
    "olarak tarihi saat saati karar korkunc flas iste izle video galeri biri birlikte uzerine ettigi edilen yapildi yapilan icinde " +
    "karsi sadece dikkat cekici uyari mesaji tepki tepkisi kritik ozel genel hakkinda yeniden boyle seyi sizin bizim kendi there with from " +
    "that this have will what your after over into about says said yillik basladi hayatini kaybetti olay olayi sonucu son dakika artik " +
    "neler edildi verdi aldi gun gunu yasindaki kisi kisinin genc dondu baskan baskani bakan bakani yarali yaralandi destek parti yilin yilinda gore tatil " +
    "duyurdu konustu etkili devam ediyor ilce ilcesinde vurdu buldu yandi ilan verildi basladi toplam sahip merkezi araci kaza kazasi eski kadin erkek cocuk otomobil yolda ayni ikinci ucuncu fazla").split(" "));
  const FIIL = /(di|du|ti|tu|yor|acak|ecek|mis|mus)$/;                 // "girdi", "kaldı", "sürüyor": gündem sözcüğü değil
  const gundemKelimeleri = (liste, guncel) => {
    const sinir = guncel - 24 * 3600, say = new Map(), yazim = new Map(), ikili = new Map();
    const ekle = (m, a, id) => (m.get(a) || m.set(a, new Set()).get(a)).add(id);
    for (const h of liste) {
      if (!h.t || h.t < sinir) continue;
      let onceki = null;
      for (const w of h.b.split(/[^\p{L}\p{N}'’]+/u)) {
        const temiz = w.replace(/['’].*$/, ""), a = kucuk(temiz);
        if (a.length < 4 || KELIME_DISI.has(a) || DUR.has(a) || FIIL.test(a) || /^\d+$/.test(a)) { onceki = null; continue; }
        ekle(say, a, h.k.id);
        if (onceki) ekle(ikili, onceki + " " + a, h.k.id);
        onceki = temiz === w ? a : null;                          // "Fenerbahçe'de Mert": ek alan sözcükten sonra ad sürmez
        const bicim = temiz === temiz.toLocaleUpperCase("tr") ? temiz.charAt(0) + temiz.slice(1).toLocaleLowerCase("tr") : temiz;   // "ÜCRET" → "Ücret"
        if (!yazim.has(a) || (/^\p{Lu}/u.test(bicim) && !/^\p{Lu}/u.test(yazim.get(a)))) yazim.set(a, bicim.charAt(0).toLocaleUpperCase("tr") + bicim.slice(1));
      }
    }
    // Hep yan yana geçen iki sözcük tek öğedir ("Mehmet Akif"); aynı kaynakların kullandığı üçüncü sözcük ("Ersoy") ayrıca yazılmaz.
    const ortak = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.min(a.size, b.size); };
    const ikililer = [...ikili].sort((x, y) => y[1].size - x[1].size), sec = [];
    for (const [a, s] of [...say].filter(([, s]) => s.size >= 4).sort((x, y) => y[1].size - x[1].size)) {
      if (sec.length === 16) break;
      if (sec.some(x => x.soz.includes(a) || (x.soz.length > 1 && ortak(x.s, s) >= 0.7))) continue;
      const cift = ikililer.find(([c, cs]) => c.split(" ").includes(a) && cs.size >= s.size * 0.6 && !c.split(" ").some(w => sec.some(x => x.soz.includes(w))));
      const soz = cift ? cift[0].split(" ") : [a];
      sec.push({ soz, s: cift ? cift[1] : s, ad: soz.map(w => yazim.get(w)).join(" ") });
    }
    return sec.map(x => ({ ad: x.ad, n: x.s.size })).sort((x, y) => y.n - x.n);
  };

  kok.GJ = { kucuk, BOLGELER, ilBolge, duzListe, grupla, kur, gundemKelimeleri };
  if (typeof module !== "undefined") module.exports = kok.GJ;
})(globalThis);
