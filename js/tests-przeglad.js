/* tests-przeglad.js – testy błędów znalezionych w przeglądzie kodu z 29.12.2026 (Astra, własny przegląd i sprawdzian tekstów). */
window.TestyPrzegladu = function (h) {
  'use strict';
  var grupa = h.grupa, test = h.test, ok = h.ok, rowne = h.rowne;
  function sesja(id, poziom, rodzaje) {
    var d = Tematy.def(id);
    return Session.nowa('T', Tematy.ustawieniaSesji({ id: id, poziom: poziom, liczba: Tematy.liczby(d).slice(-1)[0],
      rodzaje: rodzaje || Object.keys(d.rodzaje).filter(function (r) { return !d.rodzaje[r].ukryty; }) }, false));
  }
  function teksty(p) { return p.kroki.map(function (k) { return k.tekst; }).join(' '); }
  function wartosc(d) { return Function('return ' + d.replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/'))(); }

  grupa('Przegląd kodu 29.12.2026: teksty');

  // rzeczownik przy liczbie: [1, 2–4, 5+, 1 w bierniku]; pomijamy dopełniacz („rozdzielenie 24 jabłek”, „do 2 rzędów”)
  var RZECZ = [['kostka', 'kostki', 'kostek'], ['jabłko', 'jabłka', 'jabłek'], ['setka', 'setki', 'setek'], ['dziesiątka', 'dziesiątki', 'dziesiątek'],
    ['tysiąc', 'tysiące', 'tysięcy'], ['minuta', 'minuty', 'minut'], ['stopień', 'stopnie', 'stopni'], ['łódka', 'łódki', 'łódek'], ['zeszyt', 'zeszyty', 'zeszytów'],
    ['lizak', 'lizaki', 'lizaków'], ['balon', 'balony', 'balonów'], ['kredka', 'kredki', 'kredek'], ['klocek', 'klocki', 'klocków'], ['kreska', 'kreski', 'kresek'],
    ['moneta', 'monety', 'monet'], ['cukierek', 'cukierki', 'cukierków'], ['raz', 'razy', 'razy']], FORMY = {};
  RZECZ.forEach(function (f) { f.forEach(function (x) { FORMY[x] = FORMY[x] || f; }); FORMY[f[0].replace(/a$/, 'ę')] = f; });
  var DOPELNIACZ = /^(do|od|z|ze|bez|rozdzielenie|zamiast|po|o|na|przy|poniżej|powyżej|około|się|wież[aąęyi])$/i;
  function zleFormy(t) {
    var re = /(?:^|[\s„(])([a-ząćęłńóśźż]*)\s?(?:^|\s|„)(\d+) ([a-ząćęłńóśźż]+)/gi, m, zle = [];
    t = String(t || '');
    while ((m = re.exec(t))) {
      re.lastIndex = m.index + 1;
      var f = FORMY[m[3]], n = +m[2];
      if (!f || DOPELNIACZ.test(m[1])) continue;
      if (m[3] !== Odmiana.odm(n, f[0], f[1], f[2]) && !(n === 1 && m[3] === f[0].replace(/a$/, 'ę'))) zle.push(m[0].trim());
    }
    if (/undefined|NaN|\[object/.test(t)) zle.push(t.slice(0, 80));
    return zle;
  }
  test('sprawdzian form łapie błąd, a poprawne zdania przepuszcza', function () {
    rowne([zleFormy('masz 24 jabłek i').length, zleFormy('dodajemy 1 setek.').length, zleFormy('Kupujesz 5 balony po').length], [1, 1, 1], 'błędne');
    rowne(zleFormy('masz 24 jabłka, dodajemy 1 setkę, do 4 jabłek, kupujesz 5 balonów, to 1 raz po 5'), [], 'poprawne');
  });

  test('podpowiedzi i polecenia działów: liczba i rzeczownik się zgadzają', function () {
    var zle = {};
    Tematy.lista.forEach(function (id) {
      Object.keys(Tematy.def(id).poziomy).forEach(function (p) {
        var s = sesja(id, +p);
        s.zadania.forEach(function (t, i) {
          zleFormy(t.polecenie).concat(zleFormy(teksty(Podpowiedzi.dlaZadania(s, i)))).forEach(function (x) { zle[id + ': ' + x] = 1; });
        });
      });
    });
    rowne(Object.keys(zle), [], 'błędne formy');
  });

  test('lekcje: kroki i zadania „Teraz Ty” – formy poprawne, wynik zgodny z działaniem', function () {
    var zle = {};
    Lekcje.LISTA.forEach(function (l) {
      l.kroki().forEach(function (k) { zleFormy(k.tekst).forEach(function (x) { zle[l.id + ': ' + x] = 1; }); });
      for (var i = 0; l.proba && i < 25; i++) {
        var p = l.proba(Math.random);
        zleFormy(p.zad).forEach(function (x) { zle[l.id + ': ' + x] = 1; });
        if (p.dzialanie && wartosc(p.dzialanie) !== p.odp) zle[l.id + ': ' + p.zad + ' → ' + p.odp] = 1;
      }
    });
    rowne(Object.keys(zle), [], 'błędy');
  });

  test('metody liczenia: „masz 24 jabłka”; klocki tylko z dwiema liczbami większymi od zera', function () {
    var m = Podpowiedzi.METODY.filter(function (x) { return x.id === 'dz-grupy'; })[0], k = Podpowiedzi.METODY.filter(function (x) { return x.id === 'dod-klocki'; })[0];
    if (m) rowne(zleFormy(m.kroki(24, 4).map(function (x) { return x.tekst; }).join(' ')), [], 'dz-grupy');
    ok(k.pasuje(12, 5) && !k.pasuje(0, 15) && !k.pasuje(15, 0), 'dod-klocki bez zera');
  });

  grupa('Przegląd kodu 29.12.2026: zadania i podpowiedzi');

  test('ciąg z rosnącymi skokami ma własną podpowiedź (nie „zawsze o tyle samo”)', function () {
    for (var q = 0, ile = 0; q < 40 && ile < 5; q++) {
      var s = sesja('liczby', 3);
      s.zadania.forEach(function (t, i) {
        if (!t.d0) return;
        ile++;
        ok(!/za każdym razem o tyle samo|zawsze o tyle samo/i.test(teksty(Podpowiedzi.dlaZadania(s, i))), t.klucz);
      });
    }
    ok(ile > 0, 'są ciągi rosnące');
  });

  test('porządkowanie: podpowiedź mówi o tym, co jest na obrazku (paski, liczby, wielkość)', function () {
    var byly = {};
    for (var q = 0; q < 30 && Object.keys(byly).length < 3; q++) [1, 2, 3].forEach(function (p) {
      var s = sesja('wzory', p);
      s.zadania.forEach(function (t, i) {
        if (t.rodzaj !== 'wz-porzadek') return;
        var co = t.el[0].liczba != null ? 'liczba' : t.el[0].pasek != null ? 'pasek' : 'wielkosc', x = teksty(Podpowiedzi.dlaZadania(s, i));
        byly[co] = 1;
        rowne([/dziesiątki/.test(x), /[Pp]aski/.test(x)], [co === 'liczba', co === 'pasek'], co);
      });
    });
    ok(byly.liczba && byly.pasek, 'były liczby i paski');
  });

  test('„Co najpierw?”: tylko jedno działanie może być pierwsze', function () {
    for (var q = 0; q < 25; q++) sesja('kolejnosc', 1 + q % 3, ['k-najpierw']).zadania.forEach(function (t) {
      var w = t.klucz.slice(t.klucz.indexOf(':') + 1), nawiasy = (w.match(/\(/g) || []).length;
      ok(nawiasy === 1 || nawiasy === 0 && !/[×:].*[+−].*[×:]/.test(w), w);
    });
  });

  test('nierówny podział: zamalowany kawałek nigdy nie jest dokładnie połową, ⅓ ani ¼', function () {
    for (var q = 0, ile = 0; q < 30; q++) sesja('ulamki', 3, ['u-rowne']).zadania.forEach(function (t) {
      if (t.rownyPodzial || !t.pytUlamek) return;
      ile++;
      var c = t.o.czesci, suma = c.reduce(function (a, b) { return a + b; }, 0);
      ok(c[t.o.zam[0]] * t.p !== suma, c.join() + ' zam ' + t.o.zam);
    });
    ok(ile > 5, 'były nierówne podziały');
  });

  test('przeciąganie (zegar, termometr, linijka): drugi palec niczego nie rusza i nie kończy ruchu', function () {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), ruchy = 0, konce = 0;
    function zd(typ, id) { var e = new Event(typ); e.pointerId = id; svg.dispatchEvent(e); }
    Tematy.przeciagaj(svg, { pointerId: 1 }, 'ciagnie', function () { ruchy++; }, function () { konce++; });
    zd('pointermove', 2); zd('pointerup', 2);
    rowne([ruchy, konce, svg.classList.contains('ciagnie')], [0, 0, true], 'drugi palec');
    zd('pointermove', 1); zd('pointerup', 1); zd('pointermove', 1);
    rowne([ruchy, konce, svg.classList.contains('ciagnie')], [1, 1, false], 'pierwszy palec');
  });

  test('ekran startowy: działy w równych kolumnach, wiersze pełne; na telefonie górne przyciski w 2 rzędach, „Postaw mi kawę” pierwsze', function () {
    var x = new XMLHttpRequest(); x.open('GET', 'index.html', false); x.send();
    var c = new XMLHttpRequest(); c.open('GET', 'css/style.css', false); c.send();
    var doc = new DOMParser().parseFromString(x.responseText, 'text/html');
    function wiersze(szer, kod, sel) {   // osobna ramka: reguły @media liczą się od jej szerokości
      var f = document.createElement('iframe'); f.style.cssText = 'position:absolute;left:0;top:0;height:900px;border:0;visibility:hidden;width:' + szer + 'px';
      document.body.appendChild(f);
      try {
        var d = f.contentDocument; d.open(); d.write('<!DOCTYPE html><style>' + c.responseText + '</style><body>' + kod); d.close();
        var w = {};
        Array.prototype.forEach.call(d.querySelectorAll(sel), function (b) { var r = b.getBoundingClientRect(); (w[Math.round(r.top)] = w[Math.round(r.top)] || []).push(r); });
        return Object.keys(w).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return w[k]; });
      } finally { f.remove(); }
    }
    var rog = doc.querySelector('.start-rog').outerHTML;
    [320, 360, 414, 760].forEach(function (s) { rowne(wiersze(s, rog, '.start-rog .btn').map(function (r) { return r.length; }), [2, 2], 'górne przyciski ' + s + ' px'); });
    ok(doc.querySelector('.start-rog').firstElementChild.classList.contains('btn-kawa'), 'kawa pierwsza');
    var dz = '<div class="karta-co"><div class="przyciski-dol dzialy">' + Array(12).join('<button class="btn">📦 Dział</button>') + '</div></div>';   // 11 przycisków
    [[340, 1], [620, 2], [1000, 3]].forEach(function (p) {
      var w = wiersze(p[0], dz, '.btn'), pr = w.map(function (r) { return Math.round(r[r.length - 1].right); });
      rowne(w[0].length, p[1], 'kolumny przy ' + p[0]);
      ok(Math.max.apply(null, pr) - Math.min.apply(null, pr) <= 1, 'wiersze kończą się równo: ' + pr);
    });
  });

  test('strona „Znane problemy”: wejścia obok „O autorze”, rozwiązania rozwijane, adres strony zgodny', function () {
    var x = new XMLHttpRequest(); x.open('GET', 'index.html', false); x.send();
    var doc = new DOMParser().parseFromString(x.responseText, 'text/html'), e = doc.getElementById('ekran-problemy');
    ok(e && e.querySelector('[data-wroc="start"]'), 'ekran z przyciskiem Wróć');
    [['btn-autor-gora', 'btn-problemy-gora'], ['btn-autor', 'btn-problemy'], ['btn-autor-panel', 'btn-problemy-panel']].forEach(function (p) {
      rowne(doc.getElementById(p[0]).nextElementSibling, doc.getElementById(p[1]), p[1]);
    });
    var d = e.querySelectorAll('details');
    ok(d.length >= 3 && Array.prototype.every.call(d, function (y) { return y.firstElementChild.tagName === 'SUMMARY' && !y.open; }), 'problemy zwinięte');
    ['Eksportuj dane (JSON)', 'Importuj dane', 'Zapis danych', 'Panel rodzica'].forEach(function (n) {
      ok(e.textContent.indexOf(n) >= 0 && x.responseText.split(n).length > e.innerHTML.split(n).length, 'nazwa przycisku istnieje w aplikacji: ' + n);
    });
    ok(e.querySelector('.btn-zglos').rel === 'noopener', 'zgłoszenie');
  });

  test('bryły: długie podpisy obok siebie stoją na dwóch wysokościach, krótkie na jednej', function () {
    function wys(lista) { var w = {}; Bryly.rysBryly({ bryly: lista, podpisy: true }).svg.replace(/<text[^>]* y="([\d.]+)"/g, function (c, y) { w[y] = 1; }); return Object.keys(w).length; }
    rowne([wys(['sześcian', 'prostopadłościan', 'kula', 'walec']), wys(['kula', 'walec'])], [2, 1], 'wysokości podpisów');
  });

  test('zadanie z treścią: „z 22 klocków” w podpowiedzi staje się „22 klocki”', function () {
    var sz = (window.SZABLONY_TEKSTOWE || []).filter(function (x) { return /\{a:klocek:d\}/.test(x.t); })[0];
    ok(sz, 'szablon'); if (!sz) return;
    var im = IMIONA_TEKSTOWE[0], z = Tekstowe.zloz(sz, { a: 22, b: 3 }, { imie: im, imie2: im });
    rowne([/22 klocków/.test(z.tekst), z.frazy.a], [true, '22 klocki'], 'treść i podpowiedź');
  });
};

/* Części wymagające czekania albo podmiany danych (tests.js uruchamia je razem z testami zapisu – pamięć jest podmieniona). */
window.TestyPrzegladuZapis = async function (proba, h) {
  'use strict';
  function plik(dane) { return { name: 'kopia.json', text: async function () { return JSON.stringify({ aplikacja: 'nauka-matematyki', dane: dane }); } }; }
  function dane(o) { return Object.assign({ profile: { dzieci: [] }, historia: [], sesje: {}, slabe: {}, ustawienia: {}, usuniete: Zapis.pusteUsuniete() }, o); }
  var KOPIA = { profile: { dzieci: [{ imie: 'Ela', utworzono: '2026-01-01T10:00:00Z' }] }, historia: [{ id: 'h1', imie: 'Ela', data: '2026-01-02T10:00:00Z' }] };

  await proba('import po usunięciu profilu: „nie” zostawia usunięty, „tak” przywraca razem z wynikami', async function () {
    for (var i = 0; i < 2; i++) {
      Zapis.dane = dane({});
      Zapis.dane.usuniete.dzieci.Ela = Date.parse('2026-02-01T10:00:00Z');
      var pytano = null;
      await Zapis.importuj(plik(dane(KOPIA)), async function (imiona) { pytano = imiona; return i === 1; });
      h.rowne([pytano, Zapis.dane.profile.dzieci.length, Zapis.dane.historia.length], [['Ela'], i, i], i ? 'tak' : 'nie');
    }
    h.rowne(Zapis.scal(Zapis.dane, dane({})).profile.dzieci.length, 1, 'zostaje po kolejnym scaleniu');
  });

  await proba('skończony zestaw nie wraca do „Dokończ zadania”, a ten sam wynik nie zapisuje się dwa razy', async function () {
    Zapis.dane = dane(KOPIA);
    await Zapis.zapiszSesjeWToku({ id: 's1', imie: 'Ela', zakonczona: true, zadania: [] });
    h.rowne(Zapis.sesjaWToku('Ela'), null, 'bez niedokończonego');
    await Zapis.dodajDoHistorii({ id: 'h2', imie: 'Ela', punkty: 3 });
    await Zapis.dodajDoHistorii({ id: 'h2', imie: 'Ela', punkty: 5 });
    h.rowne(Zapis.dane.historia.filter(function (x) { return x.id === 'h2'; }).map(function (x) { return x.punkty; }), [5], 'jeden wpis');
  });
};
