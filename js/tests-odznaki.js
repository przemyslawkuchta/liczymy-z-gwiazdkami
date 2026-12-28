/* tests-odznaki.js – testy codziennej rozgrzewki (rozgrzewka.js), serii dni i odznak (odznaki.js). */
window.TestyOdznak = function (h) {
  'use strict';
  var grupa = h.grupa, test = h.test, ok = h.ok, rowne = h.rowne, R = window.Rozgrzewka, O = window.Odznaki;
  var DZIS = O.dzis();

  // Podstawia dane jednego dziecka („T”) i oddaje stare po teście – prawdziwe wyniki zostają nietknięte.
  function zDanymi(dziecko, historia, slabe, fn) {
    var dane = Zapis.dane, zapisz = Zapis.zapisz, zapisy = [];
    var d = Object.assign({ imie: 'T', utworzono: '2026-01-01T10:00:00.000Z', ustawienia: null, zmieniono: 0 }, dziecko);
    Zapis.dane = { profile: { dzieci: [d] }, historia: historia || [], sesje: {}, slabe: slabe || {}, ustawienia: {}, usuniete: { sesje: {}, dzieci: {}, slabe: {} } };
    Zapis.zapisz = function (co) { zapisy.push(co); return Promise.resolve(); };
    try { return fn(d, zapisy); } finally { Zapis.dane = dane; Zapis.zapisz = zapisz; }
  }
  function dzienTemu(n) { var p = O.przesun(DZIS, -n).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 15).toISOString(); }
  function wpis(n, o) { return Object.assign({ id: 'h' + n + Math.random(), imie: 'T', data: dzienTemu(n), max: 10, gwiazdki: 2, zadania: [] }, o); }
  function razy(ile, fn) { for (var i = 0; i < ile; i++) fn(i); }

  grupa('Codzienna rozgrzewka (rozgrzewka.js)');

  test('7 zadań, tylko z działów widocznych dla dziecka i z rodzajów znanych w jego klasie', function () {
    [0, 1, 2, 3].forEach(function (k) {
      zDanymi({ klasa: k || undefined }, [], {}, function (d) {
        razy(25, function () {
          var s = R.nowaSesja('T');
          rowne(s.zadania.length, 7, 'klasa ' + k + ': liczba zadań');
          ok(s.rozgrzewka === true, 'znacznik sesji');
          rowne(s.zadania.filter(function (t) { return t.tekst; }).length, k === 1 ? 0 : 1, 'klasa ' + k + ': zadania z treścią');
          var dzialy = s.zadania.filter(function (t) { return t.temat; });
          rowne(dzialy.length, k === 1 ? 4 : 3, 'klasa ' + k + ': zadania z działów');
          var rozne = {};
          dzialy.forEach(function (t) {
            rozne[t.temat] = 1;
            ok(Klasy.widoczny('btn-temat-' + t.temat, d), 'klasa ' + k + ': ' + t.temat + ' jest widoczny');
            ok(R.BEZ_DZIALOW.indexOf(t.temat) < 0, t.temat + ' nadaje się do rozgrzewki');
            if (k) ok(Klasy.temat(d, t.temat).rodzaje.indexOf(t.rodzaj) >= 0, 'klasa ' + k + ': ' + t.temat + '/' + t.rodzaj);
          });
          rowne(Object.keys(rozne).length, dzialy.length, 'każde zadanie z innego działu');
          if (k === 1) ok(s.zadania.every(function (t) { return ['mnozenie', 'dzielenie'].indexOf(t.typ) < 0; }), 'klasa 1 bez mnożenia');
          s.zadania.forEach(function (t) { ok(t.proby === 0 && t.rozwiazane === false && !Session.wypelnione(t), 'zadanie gotowe do rozwiązania: ' + t.klucz); });
        });
      });
    });
  });

  test('ukryty przez rodzica dział nie trafia do rozgrzewki; bez działów zostaje samo liczenie', function () {
    var ukryte = {};
    Tematy.lista.forEach(function (id) { ukryte['btn-temat-' + id] = false; });
    zDanymi({ klasa: 2, dzialy: ukryte }, [], {}, function () {
      var s = R.nowaSesja('T');
      rowne([s.zadania.length, s.zadania.filter(function (t) { return t.temat; }).length], [7, 0]);
    });
  });

  test('słabe punkty: co najmniej jedno i najwyżej dwa zadania z listy dziecka', function () {
    var poz = {};
    ['x:7×8', 'x:6×9', 'x:4×7', 'x:3×8'].forEach(function (k, i) { poz[k] = { klucz: k, dzialanie: 'mnozenie', dodano: i, bledy: 1, sukcesy: [], ostatniBlad: i, zmieniono: i }; });
    zDanymi({ klasa: 3 }, [], { T: { pozycje: poz, opanowane: [] } }, function () {
      razy(20, function () {
        var n = R.nowaSesja('T').zadania.filter(function (t) { return t.slaby; });
        rowne(n.length, 2, 'zadania ze słabych punktów');
        n.forEach(function (t) { rowne(Slabe.klucz(t), t.slaby, 'pasuje do słabego punktu'); });
      });
    });
  });

  test('dział z ostatnim błędem wraca w rozgrzewce, a rodzaj zadania jest ten sam', function () {
    var h = [wpis(1, { temat: 'zegar', zadania: [{ typ: 'zegar', zg: 'zegar-odczyt', p: 2, h: false }, { typ: 'zegar', zg: 'zegar-odczyt', p: 1, h: false }] })];
    zDanymi({ klasa: 2 }, h, {}, function () {
      razy(15, function () { ok(R.nowaSesja('T').zadania.some(function (t) { return t.temat === 'zegar' && t.rodzaj === 'zegar-odczyt'; }), 'zegar wraca'); });
    });
    var sl = R.slad(h.concat([wpis(0, { temat: 'zegar', zadania: [1, 2, 3, 4, 5].map(function () { return { typ: 'zegar', zg: 'zegar-odczyt', p: 0, h: false }; }) })]));
    rowne(sl.bledy['zegar|zegar-odczyt'], 0, 'po poprawnych rozwiązaniach błąd znika');
  });

  test('banalne mnożenia i dzielenia (0 : 6, 1 × 3) nie trafiają do rozgrzewki, gdy są inne', function () {
    zDanymi({ klasa: 3 }, [], {}, function () {
      razy(60, function () {
        R.nowaSesja('T').zadania.forEach(function (t) {
          if (!t.temat && !t.tekst && t.typ === 'mnozenie') ok(Math.min(t.a, t.b) > 1, t.klucz);
          if (!t.temat && !t.tekst && t.typ === 'dzielenie') ok(t.b > 1 && t.a > t.b, t.klucz);
        });
      });
    });
  });

  test('podobne zadanie w rozgrzewce: z tego samego działu, rodzaju i poziomu', function () {
    zDanymi({ klasa: 3 }, [], {}, function () {
      razy(15, function () {
        var s = R.nowaSesja('T'), i = s.zadania.findIndex(function (t) { return t.temat; }), t = s.zadania[i], b = Session.blizniak(s, i);
        ok(b, 'jest podobne zadanie: ' + t.temat + '/' + t.rodzaj);
        rowne([b.temat, b.rodzaj, b.ustTematu.poziom], [t.temat, t.rodzaj, t.ustTematu.poziom]);
      });
    });
  });

  test('wynik rozgrzewki: gwiazdki bez tablicy wyników, własne podsumowanie, wpis w panelu', function () {
    zDanymi({ klasa: 2 }, [], {}, function () {
      var s = R.nowaSesja('T');
      s.zadania.forEach(function (t, i) { t.rozwiazane = true; t.proby = i === 3 ? 1 : 0; t.punkty = i === 3 ? 0 : 1; });
      var w = Session.wynik(s);
      rowne([w.rozgrzewka, w.tablica, w.standard, w.max, w.punkty, w.maxRanking, w.typZagadek], [true, null, false, 7, 6, 7, null]);
      ok(!Zapis.kategoria(w), 'poza tablicą wyników');
      var p = Postepy.podsumowanie(w, null, null);
      rowne(p.dobrze[0], 'Od razu dobrze: 6 z 7.');
      rowne(p.cwiczyc.length, 1, 'jedna rzecz do ćwiczenia');
      Zapis.dane.historia.push(w);
      rowne(R.zrobioneDzis('T'), 1);
    });
  });

  grupa('Seria dni i odznaki (odznaki.js)');

  test('seria: kolejne dni, dzisiejszy brak jej nie zrywa, przerwa zaczyna od nowa', function () {
    function seria(l) { var d = {}; l.forEach(function (x) { d[x] = 1; }); var s = O.policzSerie(d, '2026-03-01'); return [s.teraz, s.najdluzsza, s.dzis]; }
    rowne(seria([]), [0, 0, false]);
    rowne(seria(['2026-03-01']), [1, 1, true]);
    rowne(seria(['2026-02-27', '2026-02-28']), [2, 2, false], 'przez granicę miesiąca, dziś jeszcze nic');
    rowne(seria(['2026-02-27', '2026-02-28', '2026-03-01']), [3, 3, true]);
    rowne(seria(['2026-02-20', '2026-02-21', '2026-02-22', '2026-02-23', '2026-02-27']), [0, 4, false], 'po przerwie najdłuższa zostaje');
    rowne([O.przesun('2027-01-01', -1), O.przesun('2028-02-28', 1), O.przesun('2026-03-29', 1), O.przesun('2026-10-25', -1)], ['2026-12-31', '2028-02-29', '2026-03-30', '2026-10-24'], 'przełom roku, rok przestępny, zmiana czasu');
  });

  test('dni liczą się z historii, z lekcji i z rund Mistrza tabliczki', function () {
    var ukonczone = {}, dni = {};
    ukonczone['tr-odczyt'] = O.przesun(DZIS, -1);
    dni[DZIS] = 1;
    zDanymi({ lekcje: { ukonczone: ukonczone }, dni: dni }, [wpis(2), wpis(3), wpis(6)], {}, function () {
      rowne(O.seria('T'), { teraz: 4, najdluzsza: 4, dzis: true });
      rowne(O.tekstSerii(O.seria('T')), '4 dni z rzędu!');
    });
  });

  test('odznaki: dzień i odznaki zapisują się raz, zdobyta zostaje na zawsze', function () {
    var czyste = [1, 2, 3, 4, 5, 6, 7].map(function () { return { typ: 'dodawanie', p: 0, h: false }; });
    zDanymi({ klasa: 1 }, [wpis(1), wpis(2)], {}, function (d, zapisy) {
      rowne(O.sprawdz('T').length, 0, 'jeszcze nic');
      Zapis.dane.historia.push(wpis(0, { rozgrzewka: true, max: 7, zadania: czyste }));
      var nowe = O.poAktywnosci('T').map(function (o) { return o.id; }).sort();
      rowne(nowe, ['iskierka', 'slonko', 'tarcza']);
      rowne([d.dni[DZIS], d.odznaki.slonko], [1, DZIS]);
      ok(zapisy.length > 0 && zapisy.every(function (x) { return x === 'profile'; }), 'zapis w profilu');
      rowne(O.poAktywnosci('T').length, 0, 'drugi raz nic nowego');
      Zapis.dane.historia = [];
      O.sprawdz('T');
      ok(d.odznaki.iskierka && d.odznaki.tarcza, 'odznaki zostają');
    });
  });

  test('każda odznaka da się zdobyć: próg, rysunek, nazwa; odznaki tabliczki z mapy Mistrza', function () {
    var f = {}, id = {};
    for (var a = 1; a <= 10; a++) for (var b = a; b <= 10; b++) f[Mistrz.klucz(a, b)] = { p: 1, n: 9, s: 9, d: Date.now() };
    O.LISTA.forEach(function (o) {
      ok(!id[o.id], 'powtórzone id: ' + o.id); id[o.id] = 1;
      ok(o.nazwa && o.opis && o.cel > 0 && O.GRUPY.some(function (g) { return g[0] === o.grupa; }), o.id);
      ok(OdznakiRysunki.RAMY[o.rama] && (o.napis || OdznakiRysunki.OBRAZKI[o.obraz]), 'rysunek: ' + o.id);
      ok(new DOMParser().parseFromString(O.svg(o).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml').getElementsByTagName('parsererror').length === 0, 'poprawny SVG: ' + o.id);
    });
    if (Mistrz.opanowany(f['7x8'])) zDanymi({ klasa: 3, mistrz: { f: f } }, [], {}, function () {
      var n = O.sprawdz('T').map(function (o) { return o.id; });
      rowne(n.filter(function (x) { return /^tabliczka-/.test(x); }).length, 9, 'dziewięć tabliczek');
      ok(n.indexOf('korona') >= 0, 'korona');
    });
    else ok(false, 'próbny zapis Mistrza nie jest „opanowany” – popraw test');
  });

  test('postęp: działy, lekcje, podobne zadania, pokonane trudności', function () {
    var hist = [wpis(1, { temat: 'zegar', zadania: [{ typ: 'zegar', zg: 'zegar-odczyt', p: 3, h: true, poka: 2 }] }), wpis(1, { pisemne: true }), wpis(2, { duza: 'sudoku', max: 30, zadania: [{ pol: 30, odRazu: 30, p: 0, h: false }] }), wpis(3), wpis(3, { rozgrzewka: true, max: 7 })];
    zDanymi({ lekcje: { ukonczone: { a: DZIS, b: DZIS } } }, hist, { T: { pozycje: {}, opanowane: [{ klucz: 'x:7×8', data: '1' }, { klucz: 'x:7×8', data: '2' }] } }, function () {
      var s = O.stan('T');
      rowne([s.dzialow, s.lekcji, s.podobne, s.pokonane, s.duze, s.bezBledu, s.rozgrzewek, s.gwiazdek, s.zadan], [4, 2, 1, 1, 1, 1, 1, 10, 1 + 10 + 1 + 10 + 7]);
    });
  });

  test('scalanie dwóch urządzeń: suma dni i odznak, wcześniejsza data wygrywa', function () {
    function dane(d) { return { profile: { dzieci: [Object.assign({ imie: 'T', zmieniono: 1 }, d)] }, historia: [], sesje: {}, slabe: {}, ustawienia: {} }; }
    var a = dane({ dni: { '2026-03-01': 1 }, odznaki: { slonko: '2026-03-02', lupa: '2026-03-01' } });
    var b = dane({ dni: { '2026-03-02': 1 }, odznaki: { slonko: '2026-03-01', mur: '2026-03-05' } });
    var w = Zapis.scal(Zapis.scal(a, b), dane({})).profile.dzieci[0];
    rowne(w.dni, { '2026-03-01': 1, '2026-03-02': 1 });
    rowne(w.odznaki, { slonko: '2026-03-01', lupa: '2026-03-01', mur: '2026-03-05' });
    rowne(Zapis.scal(dane({}), b).profile.dzieci[0].odznaki, b.profile.dzieci[0].odznaki, 'brak odznak po jednej stronie');
  });

  test('ekran odznak: tabliczka mnożenia dopiero od klasy 2, nowe odznaki zaznaczone', function () {
    zDanymi({ klasa: 1 }, [wpis(0, { rozgrzewka: true, max: 7 })], {}, function (d) {
      var k = document.createElement('div');
      O.render(k, 'T');
      ok(!k.querySelector('[data-odznaka="tabliczka-7"]'), 'klasa 1 bez tabliczki');
      rowne(k.querySelectorAll('.od-swieza').length, 1, 'nowa: pierwsza rozgrzewka');
      d.klasa = 2;
      O.render(k, 'T');
      rowne(k.querySelectorAll('.od-odznaka').length, O.LISTA.length, 'klasa 2 – wszystkie');
      rowne(k.querySelectorAll('.od-jest').length, 1);
    });
  });
};
