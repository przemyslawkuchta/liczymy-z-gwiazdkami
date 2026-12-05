/* util.js – drobne funkcje pomocnicze używane w całej aplikacji. */
(function () {
  'use strict';

  var Util = {};

  // Źródło losowości – w testach można podmienić na generator z ziarnem.
  Util.random = Math.random;

  Util.losujInt = function (min, max) {
    return min + Math.floor(Util.random() * (max - min + 1));
  };

  Util.tasuj = function (tab) {
    var a = tab.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Util.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  // Generator liczb pseudolosowych z ziarnem (mulberry32) – do testów.
  Util.zZiarnem = function (ziarno) {
    var s = ziarno >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Czas w formacie gg:mm:ss
  Util.formatCzas = function (ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var g = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sek = s % 60;
    function d(n) { return (n < 10 ? '0' : '') + n; }
    return d(g) + ':' + d(m) + ':' + d(sek);
  };

  // Normalizacja imienia: bez spacji na brzegach, pierwsza litera wielka,
  // reszta małe, wielka litera także po myślniku (i po spacji).
  Util.normalizujImie = function (tekst) {
    var s = String(tekst || '').trim().replace(/\s+/g, ' ').replace(/\s*-\s*/g, '-');
    s = s.toLocaleLowerCase('pl-PL');
    var wynik = '';
    var nowe = true;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      wynik += nowe ? c.toLocaleUpperCase('pl-PL') : c;
      nowe = (c === '-' || c === ' ');
    }
    return wynik;
  };

  // Czy imię (po normalizacji) jest poprawne: litery (także polskie), myślnik, spacja.
  Util.poprawneImie = function (imie) {
    if (!imie || imie.length > 20) return false;
    return /^[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźżÀ-ÖØ-öø-ÿ]+([ -][A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźżÀ-ÖØ-öø-ÿ]+)*$/.test(imie);
  };

  Util.formatData = function (iso) {
    var d = new Date(iso);
    function z(n) { return (n < 10 ? '0' : '') + n; }
    return z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes());
  };

  Util.id = function () {
    return Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
  };

  Util.kopia = function (o) { return JSON.parse(JSON.stringify(o)); };

  Util.el = function (tag, atrybuty, dzieci) {
    var e = document.createElement(tag);
    if (atrybuty) {
      for (var k in atrybuty) {
        if (k === 'class') e.className = atrybuty[k];
        else if (k === 'text') e.textContent = atrybuty[k];
        else if (k === 'html') e.innerHTML = atrybuty[k];
        else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), atrybuty[k]);
        else e.setAttribute(k, atrybuty[k]);
      }
    }
    (dzieci || []).forEach(function (d) {
      if (d == null) return;
      e.appendChild(typeof d === 'string' ? document.createTextNode(d) : d);
    });
    return e;
  };

  window.Util = Util;
})();
