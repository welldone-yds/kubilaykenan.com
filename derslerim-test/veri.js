/* Demo verisi. Kurs adları, bölüm/ders sayıları ve görseller gerçek katalogdan; ilerleme, tarih,
   sınav sonucu ve ders başlıkları KURGUDUR. Kişi verisi yoktur. */
(function () {
  "use strict";

  function gunSonra(n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; }

  /* [id, ad, raf, bölüm, ders, tamamlanan, kredi (dk; 0 = yok), erişim (bugünden gün; null = tarih yok), seviye, hocalar, görsel, canlı] */
  var K = [
    ["temel-2027", "2027 İlkbahar Temel Seviye YDS & YÖKDİL Dersi", "donem", 3, 71, 11, 20000, 168, "temel", ["tijen", "dilsad"], "TEMELSEVYE2.png_df1b31869dcb4486a79aa06be99e3782", true],
    ["saglik-2027", "2027 İlkbahar YÖKDİL Sağlık Dersi", "donem", 2, 24, 9, 10000, 168, "", ["kubilay"], "yokdil2027_6b9e6ba9e7264cfa8e05ded39e3e926d", false],
    ["temel-2026", "2026 Sonbahar Temel Seviye YDS & YÖKDİL Dersi", "donem", 3, 115, 96, 10000, 96, "temel", ["tijen", "dilsad"], "2026SonbaharTemelSeviyeCanlYDSYKDLDersi_4858a77b23914dcfb635c7760a19ac6f", false],
    ["ileri-2026", "2026 Sonbahar İleri Seviye YDS & YÖKDİL Dersi", "donem", 2, 88, 31, 9660, 96, "ileri", ["umit"], "2026SonbaharleriSeviyeCanlYDSYKDLDersi_7bd0c2c0c97247f892eba0038abe1e5f", false],
    ["pro-2026", "2026 Sonbahar Pro Grup YDS & YÖKDİL Dersi", "donem", 4, 103, 12, 10000, 103, "pro", ["umit", "tijen"], "2026SonbaharProGrupCanlYDSYKDLDersi_abd80bf286544be4a01ae2c2cd8170ca", false],
    ["etep-2", "2026 Sonbahar e-TEP 2. Seviye", "donem", 1, 30, 0, 9000, 75, "", [], "yataykart_ce3295fb62b94171b232723e4e56f44c", false],

    ["word-up", "Word Up Kelime Dersi", "okuma", 22, 195, 34, 9300, 142, "", [], "kitap15001_deda14bd1dca44a0935374c5e771f9bd.jpg", false],
    ["kelime", "Kelime Dersi", "okuma", 13, 145, 0, 10000, null, "", [], "kelimeW1_9c1673801d444ea0ab8746d8a3ed1d0d.jpg", false],
    ["readings", "İleri Seviye Readings", "okuma", 3, 30, 5, 10000, 168, "ileri", ["umit", "kubilay"], "ileriseviyereadingskart_bba28b8de11741579682b576050b6546", true],
    ["okuma-sinifi", "Okuma Sınıfı", "okuma", 8, 432, 57, 10000, null, "", [], "okuma_213f9786f2be4e259b8f2f6581265f6b.jpg", false],
    ["strateji", "Kayıttan Okuma Stratejileri, Çeviri ve Kelime Dersi", "okuma", 5, 82, 0, 10000, 168, "", [], "mtr6020_1eb066c44cce4c609a5bfce53c98d0d7.jpg", false],

    ["kamp-sonbahar", "10 Günlük Soru Çözüm Kampı 2026 Sonbahar", "kamp", 4, 56, 20, 10000, 41, "kamp", [], "kampkart15065_8626eb3b8fec4270bf5e81f4188cfac1", false],
    ["kamp-ilkbahar", "10 Günlük Kayıttan Soru Çözüm Kampı 2026 İlkbahar", "kamp", 4, 52, 0, 10000, null, "kamp", [], "kampkart15053_be3f30a17b0447deb785411c501b7e89", false],
    ["kamp-7", "Kayıttan Soru Çözüm Kampı 7", "kamp", 5, 50, 0, 10000, null, "kamp", [], "kampkart15049_b8f3f87b1b584754b43cfff58c164a55", false],
    ["kamp-6", "Kayıttan Soru Çözüm Kampı 6", "kamp", 20, 49, 0, 10000, null, "kamp", [], "kampkart15045_1807123164cb4338b676e49cc9f31e5c", false],
    ["kamp-5", "Kayıttan Soru Çözüm Kampı 5", "kamp", 16, 45, 18, 10000, 12, "kamp", [], "kampkart15047_f4f9c0c38da840a3b300213f4b634c0a", false],

    ["yds-deneme", "YDS Deneme Sınavları (Kayıtlı Öğrencilere Özel)", "deneme", 45, 91, 14, 3000, 168, "", [], "ydsdeneme_ead7f74fe6224208b52e6c8e6decf030.jpg", false],
    ["yokdil-deneme", "YÖKDİL Deneme Sınavları", "deneme", 23, 214, 0, 10000, null, "", [], "yokdildeneme_139d2cdb3d0d4e58b846175083333f0a.jpg", false],
    ["video-10", "Video Çözümlü 10 YDS Deneme Sınavı 4", "deneme", 10, 10, 3, 10000, null, "", [], "kitap15040_c44618bbfbc543a983a54f44239b21fe.jpg", false],

    ["grammar", "Grammar Sınıfı", "sinif", 4, 43, 8, 0, null, "", [], "GrammarSinifi.jpg_774ae921d461426caa79dd95688978e0", false],
    ["cloze", "Cloze Test Sınıfı", "sinif", 1, 15, 15, 0, null, "", [], "ClozeTestSinifi.jpg_6e0247a9be1c4450a4b5429c9a904de2", false],
    ["ilk-36", "İlk 36 Sınıfı", "sinif", 1, 13, 13, 0, null, "", [], "Ilk36Sinifi.jpg_ebbeafa98c954fc2a6b8bbe21bc1acbd", false],
    ["extra-test", "Extra Test Sınıfı", "sinif", 3, 4, 4, 0, null, "", [], "ExtraTestSinifi.jpg_5e9fa6d38bf8427fb35709a733893243", false],
    ["cikmis-yds", "Çıkmış YDS'ler Sınıfı", "sinif", 1, 40, 0, 0, null, "", [], "CikmisYDSlerSinifi.jpg_1cfc6ec588914e809c11cd92685736ac", false],
    ["cikmis-yokdil", "Çıkmış YÖKDİL Sınavları Sınıfı", "sinif", 1, 92, 0, 0, null, "", [], "CikmisYOKDILSinifi.jpg_05fd228ba8474268856c0de4699b3697", false]
  ];

  var kurslar = K.map(function (a) {
    return {
      id: a[0], ad: a[1], raf: a[2], bolumSayisi: a[3], dersSayisi: a[4], biten: a[5], kredi: a[6],
      erisim: a[7] === null ? null : gunSonra(a[7]), seviye: a[8], hocalar: a[9],
      gorsel: "gorsel/" + a[10] + ".webp", canli: a[11]
    };
  });

  /* ---------- ders listeleri ---------- */
  function tekrar(t, n) { var x = Math.sin(t * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); }

  var TEMEL_KONU = ["Tanışma ve sınav yapısı", "Cümlenin ögeleri", "İsim ve isim öbekleri", "Sıfatlar ve zarflar", "Zamirler",
    "Edatlar", "To be fiili", "Simple Present Tense", "Present Continuous", "Present Perfect", "Present Perfect Continuous",
    "Simple Past Tense", "Past Continuous", "Past Perfect", "Future Tense", "Future Perfect", "Modals 1", "Modals 2",
    "Passive Voice 1", "Passive Voice 2", "Gerund ve Infinitive", "Relative Clauses 1", "Relative Clauses 2",
    "Noun Clauses", "Zaman bağlaçları", "Zıtlık bağlaçları", "Sebep ve sonuç bağlaçları", "Amaç bağlaçları",
    "If Clauses 1", "If Clauses 2", "Wish Clauses", "Inversion", "Comparatives", "Quantifiers", "Phrasal Verbs",
    "Kelime soruları", "Dilbilgisi soruları", "Cloze test", "Cümle tamamlama", "İngilizceden Türkçeye çeviri",
    "Türkçeden İngilizceye çeviri", "Paragraf soruları", "Diyalog tamamlama", "Restatement", "Paragraf tamamlama",
    "Anlam bütünlüğünü bozan cümle", "Genel tekrar 1", "Genel tekrar 2"];

  function bolumlerKur(k) {
    var tanim = [];
    if (k.id === "temel-2027") {
      tanim = [["Kayıtlı Dersler", 48], ["Ödev Çözümleri", 15], ["Ekstra Videolar", 8]];
    } else if (k.id === "word-up") {
      tanim = [["Start Up · Adjective", 30], ["Start Up · Noun", 25], ["Start Up · Verb", 25], ["Start Up · Adverb", 10]];
      for (var a = 1; a <= 8; a++) tanim.push(["Keep Up · Ünite " + a, 8]);
      for (var b = 1; b <= 10; b++) tanim.push(["Round Up · Test grubu " + b, b === 10 ? 5 : 4]);
    } else {
      var kalan = k.dersSayisi;
      for (var i = 0; i < k.bolumSayisi; i++) {
        var n = Math.ceil(kalan / (k.bolumSayisi - i));
        tanim.push([k.bolumSayisi === 1 ? "Kayıtlı Dersler" : "Bölüm " + (i + 1), n]);
        kalan -= n;
      }
    }
    var no = 0, tohum = k.dersSayisi + k.id.length;
    return tanim.map(function (t, bi) {
      var dersler = [];
      for (var j = 0; j < t[1]; j++) {
        no++;
        var ad, sure = Math.round((24 + tekrar(tohum, no) * 34) * 60), mat = 0;
        if (k.id === "temel-2027") {
          if (bi === 0) { ad = (j + 1) + ". Ders · " + TEMEL_KONU[j]; mat = no === 12 ? 3 : (j % 3 === 1 ? 2 : 1); }
          else if (bi === 1) { ad = TEMEL_KONU[j + 7] + " · Ödev çözümü"; mat = 1; sure = Math.round(sure * 0.55); }
          else { ad = TEMEL_KONU[35 + j] + " · Ek video"; sure = Math.round(sure * 0.7); }
          if (no === 12) sure = 52 * 60 + 10;
        } else if (k.id === "word-up") {
          ad = (bi < 4 ? t[0].split(" · ")[1] + " Test " : "Test ") + (j + 1);
          mat = j % 5 === 0 ? 1 : 0;
          sure = Math.round(sure * 0.45);
        } else {
          ad = no + ". Ders";
          mat = j % 4 === 0 ? 1 : 0;
        }
        dersler.push({ no: no, ad: ad, sure: sure, materyal: mat, canliKayit: k.id === "temel-2027" && bi === 0 });
      }
      return { ad: t[0], dersler: dersler };
    });
  }

  /* ---------- ders analizi (yalnız iki örnek derste) ---------- */
  var analiz = {
    "temel-2027/12": {
      ozet: "Bu derste Simple Past Tense, yani geçmişte belirli bir zamanda olup biten eylemlerin anlatımı işlendi. Soru çözerken ilk iş cümledeki zaman ifadesini bulmaktır: yesterday, in 1990, two years ago gibi ifadeler V2'ye götürür. Olumlu cümlede fiilin ikinci hâli, olumsuz ve soru cümlesinde ise did ile yalın fiil kullanılır. Son bölümde since ve until recently yapılarında hangi tarafın past olacağı gösterildi.",
      kurallar: [
        ["Past ifade varsa V2", "yesterday, last week, in 1969, two years ago gibi bir ifade gördüğünde past aranır."],
        ["since'i takip eden cümle past, diğer cümle present perfect", "The company has grown rapidly since it opened its first factory."],
        ["until recently → V2", "Until recently, the island had no airport."],
        ["Herhangi bir past ifade yoksa past şıklar gider", "Önce zaman ifadesini ara; bulamazsan past seçenekleri ele."]
      ],
      kelimeler: [
        ["discover", "keşfetmek", "find out"], ["establish", "kurmak", "found"], ["emerge", "ortaya çıkmak", "appear"],
        ["decline", "azalmak, düşmek", "decrease"], ["conduct", "(araştırma) yürütmek", "carry out"],
        ["obtain", "elde etmek", "acquire"], ["significant", "önemli, kayda değer", "considerable"], ["rapidly", "hızla", "quickly"]
      ],
      konular: ["Past zaman ifadeleri ve cümledeki yerleri", "Olumlu, olumsuz ve soru cümlesi", "Düzensiz fiillerin ikinci hâli",
        "since ile iki tarafın zaman uyumu", "Zaman ifadesine bakarak şık eleme"],
      dilbilgisi: [
        ["Olumlu", "Özne + V2", "The team published its findings in 2019."],
        ["Olumsuz", "Özne + did not + V1", "The team did not publish its findings in 2019."],
        ["Soru", "Did + özne + V1 ?", "Did the team publish its findings in 2019?"],
        ["Düzensiz fiil", "V1 → V2", "begin → began, find → found, rise → rose, take → took, write → wrote"]
      ],
      ornekler: [
        ["Researchers conducted the first study on this disease in 1998.", "Araştırmacılar bu hastalık üzerine ilk çalışmayı 1998'de yürüttü."],
        ["The city's population declined rapidly after the main factory closed.", "Ana fabrika kapandıktan sonra şehrin nüfusu hızla azaldı."],
        ["Until recently, many scientists believed that adult brains could not produce new neurons.", "Yakın zamana kadar birçok bilim insanı, yetişkin beyninin yeni nöron üretemeyeceğine inanıyordu."]
      ],
      quiz: [
        { s: "The researchers ---- their findings two years ago.", o: ["publish", "have published", "published", "will publish", "are publishing"], d: 2,
          g: "two years ago bir past ifadedir; V2 aranır. Present ve future şıklar gider." },
        { s: "Until recently, most people ---- that the disease was incurable.", o: ["believe", "will believe", "believed", "are believing", "are going to believe"], d: 2,
          g: "until recently → V2. Present ve future şıklar gider." },
        { s: "She has not visited her hometown since she ---- to Ankara.", o: ["moves", "moved", "will move", "would move", "is moving"], d: 1,
          g: "since'i takip eden cümle past, diğer cümle present perfect (has not visited)." }
      ]
    },
    "word-up/1": {
      ozet: "Bu testte akademik metinlerde sık karşılaşılan sekiz sıfat çalışıldı. Her sıfatı tek bir Türkçe karşılıkla değil, eş anlamlısıyla birlikte öğrenmek soruda şıkları daha hızlı elemeni sağlar. Kelime kartlarını çevirerek kendini dene, ardından üç soruluk testi çöz.",
      kurallar: [],
      kelimeler: [
        ["abundant", "bol", "plentiful"], ["accurate", "doğru, hatasız", "precise"], ["adequate", "yeterli", "sufficient"],
        ["apparent", "açık, belli", "evident"], ["crucial", "çok önemli", "vital"], ["feasible", "uygulanabilir", "practicable"],
        ["reluctant", "isteksiz", "unwilling"], ["vulnerable", "savunmasız, hassas", "susceptible"]
      ],
      konular: ["Bolluk ve yeterlilik bildiren sıfatlar", "Doğruluk ve açıklık bildiren sıfatlar", "Tutum ve durum bildiren sıfatlar"],
      dilbilgisi: [
        ["İsimden önce", "sıfat + isim", "accurate results"],
        ["be fiilinden sonra", "be + sıfat", "The results are accurate."],
        ["Edatla", "vulnerable to + isim", "Coastal cities are vulnerable to flooding."],
        ["Fiille", "reluctant to + V1", "He was reluctant to leave."]
      ],
      ornekler: [
        ["The country has abundant natural resources.", "Ülkenin bol doğal kaynakları var."],
        ["It is crucial to obtain accurate data.", "Doğru veri elde etmek çok önemlidir."],
        ["The plan is not economically feasible.", "Plan ekonomik açıdan uygulanabilir değil."]
      ],
      quiz: [
        { s: "The region has ---- water resources, so farmers there rarely face drought.", o: ["abundant", "reluctant", "vulnerable", "apparent", "feasible"], d: 0,
          g: "so'dan sonrası sonuç: kuraklık nadir, demek ki su bol." },
        { s: "He was ---- to accept the offer because the salary was very low.", o: ["abundant", "reluctant", "accurate", "adequate", "feasible"], d: 1,
          g: "reluctant to + V1: bir şeyi yapmaya isteksiz olmak." },
        { s: "Young children are particularly ---- to infections.", o: ["accurate", "abundant", "vulnerable", "feasible", "apparent"], d: 2,
          g: "vulnerable to + isim: bir şeye karşı savunmasız." }
      ]
    }
  };

  var materyaller = {
    "temel-2027/12": [["Simple Past Tense · Ders notu", 6], ["Düzensiz fiiller listesi", 4], ["12. Ders ödevi · Örnek cümle çevirileri", 3]],
    "word-up/1": [["Adjective Test 1 · Kelime föyü", 2]]
  };

  var altyazi = {
    "temel-2027": [["Cümlede önce zaman ifadesini arıyoruz.", "First we look for the time expression in the sentence."],
      ["two years ago gördüysen V2 şıklarına bak.", "If you see two years ago, look at the V2 options."],
      ["Olumsuz cümlede did not ile yalın fiil gelir.", "In a negative sentence, did not takes the base verb."]],
    "word-up": [["Kelimeyi eş anlamlısıyla birlikte söyle.", "Say the word together with its synonym."],
      ["abundant: bol, plentiful.", "abundant: plentiful."]]
  };

  var sohbet = [
    ["02.10", "Öğrenci 1", "Ses ve ekran net geliyor."],
    ["08.45", "Öğrenci 2", "since olunca iki tarafa da mı bakıyoruz?"],
    ["09.05", "Hoca", "Evet: since'i takip eden cümle past, diğer cümle present perfect."],
    ["21.30", "Öğrenci 3", "until recently gördüm, V2 aradım. Doğru mu?"],
    ["21.52", "Hoca", "Doğru."],
    ["47.18", "Öğrenci 1", "Ödev dosyası nerede olacak?"],
    ["47.40", "Hoca", "Dersin altındaki Materyaller sekmesinde."]
  ];

  /* ---------- sınavlar ---------- */
  var miniSinav = [
    { tip: "Kelime", s: "Regular physical activity can significantly ---- the risk of heart disease.", o: ["reduce", "acquire", "obtain", "attend", "inhabit"], d: 0,
      g: "the risk (risk) nesnesiyle anlamlı olan fiil reduce: riski azaltmak." },
    { tip: "Dilbilgisi", s: "Penicillin ---- by Alexander Fleming in 1928.", o: ["discovers", "was discovered", "has discovered", "is discovering", "will be discovered"], d: 1,
      g: "in 1928 past ifadedir; özne keşfedilen şey olduğu için edilgen: was discovered." },
    { tip: "Bağlaç", s: "---- antibiotics are effective against bacteria, they do not work against viruses.", o: ["Because", "Although", "Unless", "Since", "So that"], d: 1,
      g: "Virgülün iki yanı zıt: etkili / etkisiz. Zıtlık bağlacı Although." },
    { tip: "Cümle tamamlama", s: "Although vaccines have greatly reduced many infectious diseases, ----.",
      o: ["some of these diseases still pose a threat in areas with low vaccination rates", "they had no effect on public health",
        "this is why nobody needs to be vaccinated", "doctors stopped treating patients in hospitals", "because they were developed by scientists"], d: 0,
      g: "Although ile başlayan cümle büyük azalmayı söylüyor; ana cümle buna karşın süren tehdidi vermeli." },
    { tip: "Çeviri", s: "Araştırmacılar, uyku eksikliğinin hafızayı olumsuz etkileyebileceğini bulmuştur.",
      o: ["Researchers have found that a lack of sleep can negatively affect memory.", "Researchers found a way to improve memory by sleeping less.",
        "Researchers claim that memory problems always cause a lack of sleep.", "Researchers have found that a lack of sleep must destroy memory.",
        "Researchers are trying to find out whether sleep can affect memory negatively."], d: 0,
      g: "Ana fiil bulmuştur: have found. Yan cümlede -ebileceğini: can affect." }
  ];

  var TIPLER = [["Kelime", 6], ["Dilbilgisi", 14], ["Cloze", 10], ["Cümle tamamlama", 11], ["Çeviri", 12], ["Paragraf tamamlama", 6], ["Anlam bütünlüğü", 6], ["Okuma parçası", 15]];
  var sonuclar = {
    "19": { gun: -6, d: 61, y: 16, b: 3, tip: [5, 11, 7, 9, 10, 4, 4, 11], yanlis: [[4, "Kelime", "3 dk 10 sn"], [19, "Dilbilgisi", "4 dk 25 sn"], [33, "Cümle tamamlama", "5 dk 02 sn"], [58, "Paragraf tamamlama", "6 dk 14 sn"]] },
    "18": { gun: -20, d: 57, y: 19, b: 4, tip: [4, 10, 7, 8, 10, 4, 3, 11], yanlis: [[2, "Kelime", "2 dk 40 sn"], [15, "Dilbilgisi", "3 dk 55 sn"], [27, "Cloze", "4 dk 08 sn"], [70, "Okuma parçası", "7 dk 30 sn"]] },
    "17": { gun: -34, d: 52, y: 22, b: 6, tip: [4, 9, 6, 7, 9, 3, 3, 11], yanlis: [[6, "Kelime", "2 dk 58 sn"], [22, "Cloze", "4 dk 41 sn"], [41, "Çeviri", "3 dk 36 sn"], [63, "Anlam bütünlüğü", "5 dk 12 sn"]] }
  };

  window.VERI = {
    gunSonra: gunSonra,
    kurslar: kurslar,
    bolumlerKur: bolumlerKur,
    raflar: [["donem", "Dönem dersleri"], ["okuma", "Okuma ve Kelime"], ["kamp", "Kamplar"], ["deneme", "Denemeler"], ["sinif", "Sınıflar"]],
    hocalar: { umit: "Ümit Hoca", tijen: "Tijen Hoca", dilsad: "Dilşad Hoca", kubilay: "Kubilay Kenan Hoca" },
    seviyeler: { temel: "Temel", ileri: "İleri", pro: "Pro", kamp: "Kamp" },
    /* gün: 0 Pazar ... 6 Cumartesi; süre dakika */
    program: [
      { kurs: "temel-2027", gunler: [1, 3], saat: [19, 30], dk: 210, ad: "Canlı ders", ilkDers: 12 },
      { kurs: "readings", gunler: [5], saat: [19, 30], dk: 120, ad: "Cuma Okuma", ilkDers: 5 }
    ],
    sonIzlenen: { kurs: "temel-2027", ders: 12, saniye: 14 * 60 + 20 },
    analiz: analiz, materyaller: materyaller, altyazi: altyazi, sohbet: sohbet,
    miniSinav: miniSinav, tipler: TIPLER, sonuclar: sonuclar
  };
})();
