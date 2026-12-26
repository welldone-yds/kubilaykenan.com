// HaritaKafa giriş haritası: işarete dokununca ya da üstüne gelince o işaretin kartı açılır (betiksiz üçü de açık)
(function () {
  var sahne = document.querySelector('.hk-sahne');
  if (!sahne) return;
  var igneler = sahne.querySelectorAll('.hk-igne'), kartlar = sahne.querySelectorAll('.hk-kartlar li');
  function ac(i) {
    igneler.forEach(function (d) { var a = d.dataset.i === i; d.classList.toggle('acik', a); d.setAttribute('aria-expanded', a); });
    kartlar.forEach(function (k) { k.classList.toggle('acik', k.dataset.i === i); });
  }
  igneler.forEach(function (d) {
    ['click', 'mouseenter', 'focus'].forEach(function (o) { d.addEventListener(o, function () { ac(d.dataset.i); }); });
  });
  kartlar.forEach(function (k) {
    ['click', 'mouseenter'].forEach(function (o) { k.addEventListener(o, function () { ac(k.dataset.i); }); });
  });
  sahne.classList.add('hk-js');
  ac('0');
})();
