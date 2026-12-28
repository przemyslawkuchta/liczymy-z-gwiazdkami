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
          rowne(s.zadania.filter(function (t) { return t.tekst; }).length, k > 1 ? 1 : 0, 'klasa ' + k + ': zadania z treścią');
          var dzialy = s.zadania.filter(function (t) { return t.temat; });
          rowne(dzialy.length, k > 1 ? 3 : 4, 'klasa ' + k + ': zadania z działów');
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
    rowne([O.tekstSerii({ teraz: 0, najdluzsza: 0 }), O.tekstSerii({ teraz: 0, najdluzsza: 5 })], ['Zacznij serię dni!', 'Zacznij nową serię! Rekord: 5 dni']);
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
    var czyste = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function () { return { typ: 'dodawanie', p: 0, h: false }; });
    zDanymi({ klasa: 1 }, [wpis(1), wpis(2)], {}, function (d, zapisy) {
      rowne(O.sprawdz('T').length, 0, 'jeszcze nic');
      Zapis.dane.historia.push(wpis(0, { id: 'ta', rozgrzewka: true, max: 7, zadania: czyste }));
      var nowe = O.poAktywnosci('T', { wpis: 'ta' }).map(function (o) { return o.id; }).sort();
      rowne(nowe, ['dziesiatka', 'iskierka', 'slonko']);
      rowne([d.dni[DZIS], d.odznaki.slonko], [1, DZIS]);
      ok(zapisy.length > 0 && zapisy.every(function (x) { return x === 'profile'; }), 'zapis w profilu');
      rowne(O.poAktywnosci('T', { wpis: 'ta' }).length, 0, 'drugi raz nic nowego');
      Zapis.dane.historia = [];
      O.sprawdz('T');
      ok(d.odznaki.iskierka && d.odznaki.dziesiatka, 'odznaki zostają');
    });
  });

  // Zgłoszenie rodzica 28.12.2026: pod rundą Mistrza z 3 pomyłkami pokazało się „W dziesiątkę! cały zestaw bez pomyłki” – za dawny zestaw.
  test('po rundzie z błędami nie ma odznak za wcześniejsze ćwiczenia; czekają jako zaległe, z prawdziwą datą', function () {
    var czyste = []; razy(10, function () { czyste.push({ typ: 'dodawanie', p: 0, h: false }); });
    var hist = []; razy(10, function (i) { hist.push(wpis(12 - i, { dzialania: ['dodawanie'], zadania: i === 2 ? czyste : czyste.map(function (z, j) { return { typ: 'dodawanie', p: j ? 0 : 1, h: false }; }) })); });
    var slabe = { T: { pozycje: {}, opanowane: [{ klucz: 'x:7×8', data: dzienTemu(4) }] } };
    [false, true].forEach(function (przezStart) {
      zDanymi({ klasa: 3 }, hist, slabe, function (d) {
        if (przezStart) O.zalegle('T');
        var nowe = O.poAktywnosci('T', { mistrz: true }).map(function (o) { return o.id; });
        ['dziesiatka', 'mur', 'olowek'].forEach(function (id) {
          ok(nowe.indexOf(id) < 0, id + ' nie jest za tę rundę');
          ok(d.odznakiNowe.indexOf(id) >= 0, id + ' czeka jako zaległa');
        });
        rowne([d.odznaki.dziesiatka, d.odznaki.mur, d.odznaki.olowek], [O.przesun(DZIS, -10), O.przesun(DZIS, -4), O.przesun(DZIS, -3)], 'prawdziwe daty');
        rowne(O.zaCo('T', O.znajdz('dziesiatka')), 'zestaw: dodawanie, 10 zadań');
        ok(/7 × 8/.test(O.zaCo('T', O.znajdz('mur'))), 'wiadomo, co było trudne');
        var k = document.createElement('div'); O.render(k, 'T');
        ok(k.querySelector('.od-zalegle') && k.querySelector('[data-odznaka=dziesiatka]').className.indexOf('od-swieza') >= 0, 'ekran mówi, że to za wcześniejsze ćwiczenia');
        ok(!d.odznakiNowe, 'po obejrzeniu już nie czekają');
      });
    });
  });

  test('data dnia przyznania zapisana przez 1.4.0 poprawia się na dzień zdobycia', function () {
    var hist = [wpis(9, { rozgrzewka: true, max: 7 })], uk = {}; uk.a = O.przesun(DZIS, -8); uk.b = O.przesun(DZIS, -6); uk.c = O.przesun(DZIS, -2);
    zDanymi({ lekcje: { ukonczone: uk }, odznaki: { slonko: DZIS, lupa: DZIS } }, hist, {}, function (d) {
      O.zalegle('T');
      rowne([d.odznaki.slonko, d.odznaki.lupa], [O.przesun(DZIS, -9), O.przesun(DZIS, -2)]);
      ok(!d.odznakiNowe, 'poprawka daty nie robi z niej nowej odznaki');
    });
    zDanymi({}, [wpis(9), wpis(8), wpis(7), wpis(1)], {}, function () { rowne(O.kiedy('T', O.znajdz('iskierka')), O.przesun(DZIS, -7), 'trzeci dzień serii'); });
  });

  test('„W dziesiątkę!”: dopiero od 10 zadań, żadnej pomyłki, podpowiedzi ani pokazanego rozwiązania; stara odznaka za 6 zadań się nie liczy', function () {
    function zestaw(n, zepsute) { var l = []; razy(n, function (i) { l.push(Object.assign({ typ: 'dodawanie', p: 0, h: false }, i === 0 ? zepsute : null)); }); return l; }
    [[6, null, 0], [7, null, 0], [9, null, 0], [10, null, 1], [22, null, 1], [10, { p: 1 }, 0], [10, { h: true }, 0], [10, { poka: 2 }, 0]].forEach(function (x) {
      zDanymi({}, [wpis(1, { zadania: zestaw(x[0], x[1]) })], {}, function () { rowne(O.stan('T').bezBledu, x[2], JSON.stringify(x)); });
    });
    zDanymi({ odznaki: { tarcza: DZIS } }, [wpis(1, { zadania: zestaw(6) })], {}, function () {
      O.zalegle('T');
      var k = document.createElement('div'); O.render(k, 'T');
      rowne(k.querySelectorAll('.od-jest').length, 0, 'stara odznaka znika');
      ok(/co najmniej 10/.test(k.querySelector('.od-zasada').textContent), 'ekran wyjaśnia zmianę zasady');
      ok(/Odznaki$/.test(O.paski('T').querySelector('#btn-odznaki').textContent), 'i nie jest liczona');
    });
  });

  // uwagi z rewizji Gemini 28.12.2026
  test('dzisiejszy czysty zestaw z drugiego urządzenia nie pokazuje się pod rundą Mistrza ani pod słabszym zestawem', function () {
    function zestaw(p) { var l = []; razy(10, function (i) { l.push({ typ: 'dodawanie', p: i ? 0 : p, h: false }); }); return l; }
    [{ mistrz: true }, { lekcja: true }, { wpis: 'slabszy' }].forEach(function (co) {
      zDanymi({ klasa: 2, lekcje: { ukonczone: { a: DZIS } } }, [wpis(0, { zadania: zestaw(0) }), wpis(0, { id: 'slabszy', zadania: zestaw(1) })], {}, function (d) {
        rowne(O.poAktywnosci('T', co).length, 0, JSON.stringify(co));
        rowne(d.odznakiNowe, ['dziesiatka'], 'czeka jako zaległa');
      });
    });
  });

  test('„Świetna forma” i „Puchar”: różne dni z rozgrzewką, a nie dziesięć rozgrzewek jednego popołudnia', function () {
    var jednego = [], rozne = []; razy(12, function (i) { jednego.push(wpis(1, { rozgrzewka: true, max: 7 })); rozne.push(wpis(i, { rozgrzewka: true, max: 7 })); });
    zDanymi({}, jednego, {}, function () { rowne([O.stan('T').rozgrzewek, O.stan('T').rozgrzewekDni], [12, 1]); ok(!O.sprawdz('T').some(function (o) { return o.id === 'trampki'; }), 'jeden dzień'); });
    zDanymi({}, rozne, {}, function (d) { O.sprawdz('T'); rowne(d.odznaki.trampki, O.przesun(DZIS, -2), 'dziesiąty dzień'); });
  });

  test('„Kompas” z Mistrzem jako piątym działem ma prawdziwą datę; zadania z pokazanym rozwiązaniem nie liczą się do „100 zadań”', function () {
    var hist = ['zegar', 'miary', 'liczby', 'wzory'].map(function (t, i) { return wpis(9 - i, { temat: t }); }), f = {};
    f[Mistrz.klucz(2, 3)] = { p: 0.4, n: 1, d: Date.parse(dzienTemu(4)) };
    zDanymi({ klasa: 2, mistrz: { f: f } }, hist, {}, function (d) { O.zalegle('T'); rowne(d.odznaki.kompas, O.przesun(DZIS, -4)); });
    zDanymi({}, [wpis(1, { zadania: [{ p: 3, poka: 1 }, { p: 3, poka: 2 }, { p: 0 }] })], {}, function () { rowne(O.stan('T').zadan, 2); });
  });

  test('„Wielka wyprawa” jest możliwa w każdej klasie z zapasem dwóch działów', function () {
    [1, 2, 3].forEach(function (k) {
      zDanymi({ klasa: k }, [], {}, function (d) {
        var n = 1 + Tematy.lista.filter(function (id) { return Klasy.widoczny('btn-temat-' + id, d); }).length + ['btn-duza', 'btn-przestrzen', 'btn-pisemne', 'btn-mistrz'].filter(function (b) { return Klasy.widoczny(b, d); }).length;
        ok(n >= O.znajdz('balon').cel + 2, 'klasa ' + k + ': ' + n + ' działów');
      });
    });
  });

  test('podobne zadanie po pokazanym rozwiązaniu ma tę samą trudność, także przy słabym punkcie spoza ustawień', function () {
    var u = Object.assign(Util.kopia(Generator.DOMYSLNE), { dzialania: ['dodawanie', 'odejmowanie'], odejmowanie: { zakres: 50, przekroczenie: true }, dodawanie: { zakres: 50, przekroczenie: true } });
    var inne = 0, ile = 0;
    for (var i = 0; i < 12; i++) {
      var s = Session.nowa('T', u, []);
      s.zadania.forEach(function (t, nr) { if (t.tekst || t.zagadka) return; ile++; if (Slabe.klucz(Session.blizniak(s, nr)) !== Slabe.klucz(t)) inne++; });
    }
    ok(inne <= ile * 0.03, 'inna trudność: ' + inne + ' z ' + ile);
    function bliz(t, ust) { return Session.blizniak({ rozgrzewka: true, ustawienia: ust, zadania: [Object.assign({ klucz: 'x' }, t)] }, 0); }
    for (var j = 0; j < 30; j++) {
      var a = bliz({ typ: 'mnozenie', a: 3, b: 8 }, Klasy.DZIALANIA[2]), b = bliz({ typ: 'mnozenie', a: 7, b: 8 }, Klasy.DZIALANIA[2]);
      ok(a.a === 3 || a.b === 3, '3 × 8 → tabliczka × 3');
      ok([b.a, b.b].some(function (x) { return x === 7 || x === 8; }), '7 × 8 → tabliczka × 7 albo × 8');
      rowne(Slabe.klucz(bliz({ typ: 'dodawanie', a: 27, b: 15 }, Klasy.DZIALANIA[1])), 'd:prog-dd', '27 + 15 przy zakresie 10');
    }
  });

  test('rozgrzewka: klasa 2 nie dostaje tabliczek spoza ustawień, a punkt nie do ułożenia w zakresie ustępuje następnemu', function () {
    function slabe(l) { var p = {}; l.forEach(function (k) { p[k] = { klucz: k, dzialanie: Slabe.dzialanie(k), bledy: 1, sukcesy: [] }; }); return { T: { pozycje: p, opanowane: [] } }; }
    function ile(f) { var n = 0; for (var i = 0; i < 40; i++) if (Rozgrzewka.nowaSesja('T').zadania.some(f)) n++; return n; }
    var f = {}; ['6x7', '7x8', '8x9'].forEach(function (k) { f[k] = { p: 0.2, n: 3, ok: 1, zle: 2, d: 1 }; });
    var trudne = function (t) { return (t.typ === 'mnozenie' && Math.min(t.a, t.b) > 5) || (t.typ === 'dzielenie' && t.b > 5); };
    zDanymi({ klasa: 2, mistrz: { f: f } }, [], slabe(['x:7×8', 'p:56:7', 'x:3×8']), function (d) {
      rowne(ile(trudne), 0, 'po klasie 3 wybranej przez pomyłkę');
      rowne(ile(function (t) { return t.slaby === 'x:3×8'; }), 40, '3 × 8 jest w ustawieniach klasy 2');
      d.mistrz.od = 1; delete Zapis.dane.slabe.T.pozycje['x:3×8'];
      ok(ile(trudne) > 0, 'dziecko gra w Mistrza – jego tabliczki wracają');
      d.klasa = 3;
      ok(ile(function (t) { return trudne(t) && t.slaby; }) > 0, 'klasa 3 bez ograniczeń');
    });
    zDanymi({ klasa: 1 }, [], slabe(['d:prog-j', 'd:prog-dd', 'o:prog-dd', 'd:do10', 'o:do10']), function () {
      for (var i = 0; i < 40; i++) rowne(Rozgrzewka.nowaSesja('T').zadania.filter(function (t) { return t.slaby; }).length, 2, 'oba pasujące punkty');
    });
  });

  test('rozgrzewka: po zmianie klasy na 1 nie ma mnożenia ze starej listy; bez klasy zadanie z treścią dopiero, gdy dziecko już takie robiło', function () {
    var poz = {}; ['x:7×8', 'p:56:8', 'd:prog-dd'].forEach(function (k, i) { poz[k] = { klucz: k, dzialanie: '', dodano: i, bledy: 1, sukcesy: [], ostatniBlad: i, zmieniono: i }; });
    zDanymi({ klasa: 1 }, [], { T: { pozycje: poz, opanowane: [] } }, function () {
      razy(20, function () { ok(R.nowaSesja('T').zadania.every(function (t) { return t.temat || ((t.typ === 'dodawanie' || t.typ === 'odejmowanie') && Math.max(t.a, t.b) <= 10); }), 'tylko liczenie do 10'); });
    });
    function tekstowe() { return R.nowaSesja('T').zadania.filter(function (t) { return t.tekst; }).length; }
    zDanymi({}, [], {}, function () { rowne(tekstowe(), 0); });
    zDanymi({}, [wpis(3, { zadania: [{ typ: 'dodawanie', tx: 'a', p: 0, h: false }] })], {}, function () { rowne(tekstowe(), 1); });
  });

  test('rozgrzewka: jedna zła sesja nie zajmuje jej na miesiąc, a dawno niećwiczony dział nie ginie po 40 sesjach', function () {
    var zle = []; razy(10, function () { zle.push({ typ: 'zegar', zg: 'zegar-odczyt', p: 2, h: false }); });
    rowne(R.slad([wpis(1, { temat: 'zegar', zadania: zle })]).bledy['zegar|zegar-odczyt'], 3);
    var hist = [wpis(60, { temat: 'miary', zadania: [{ typ: 'miary', zg: 'miary-dlugosc', p: 1, h: false }] })]; razy(45, function (i) { hist.push(wpis(50 - i)); });
    var sl = R.slad(hist);
    ok(sl.kiedy.miary && sl.bledy['miary|miary-dlugosc'] === undefined, 'data zostaje, dawny błąd już nie waży');
  });

  test('odznaka zdobyta w tej sesji pokazuje się od razu', function () {
    var zly = []; razy(10, function (i) { zly.push({ typ: 'dodawanie', p: i ? 0 : 1, h: false }); });
    zDanymi({ klasa: 1 }, [wpis(5, { zadania: zly })], {}, function () {
      O.zalegle('T');
      Zapis.dane.historia.push(wpis(0, { id: 'ta', zadania: zly.map(function () { return { typ: 'dodawanie', p: 0, h: false }; }) }));
      rowne(O.poAktywnosci('T', { wpis: 'ta' }).map(function (o) { return o.id; }), ['dziesiatka']);
    });
  });

  test('tabliczka domknięta zwykłym mnożeniem: odznaka od razu pod tą sesją, a nie jako „za wcześniejsze ćwiczenia”', function () {
    var f = {}, dawno = Date.parse(dzienTemu(3));
    for (var b = 1; b <= 10; b++) f[Mistrz.klucz(2, b)] = { p: b === 9 ? 0.83 : 0.95, n: 5, ok: 5, zle: 0, d: dawno };
    zDanymi({ klasa: 3, mistrz: { f: f } }, [], {}, function (d) {
      O.zalegle('T');
      ok(!(d.odznaki || {})['tabliczka-2'], 'brakuje jednego działania');
      var s = { imie: 'T', id: 'ta', zadania: [{ typ: 'mnozenie', a: 9, b: 2, proby: 0 }, { typ: 'mnozenie', a: 2, b: 3, proby: 0 }] };
      rowne(Mistrz.zSesji(s, { dobre: [0, 1], zle: [] }), 2);
      Zapis.dane.sesje.T = s;
      rowne(O.zalegle('T').length, 0, 'strona przeładowana w środku zestawu – odznaka czeka na jego koniec');
      delete Zapis.dane.sesje.T;
      Zapis.dane.historia.push(wpis(0, { id: 'ta', zadania: [{ typ: 'mnozenie', p: 0, h: false }, { typ: 'mnozenie', p: 0, h: false }] }));
      rowne(O.poAktywnosci('T', { wpis: 'ta', fakty: s.opanowane }).map(function (o) { return o.id; }), ['tabliczka-2']);
      ok(!d.odznakiNowe, 'nie czeka jako zaległa');
    });
  });

  test('„Kompas”: mnożenie w zwykłych zadaniach nie udaje Mistrza tabliczki', function () {
    var hist = ['zegar', 'miary', 'liczby'].map(function (t, i) { return wpis(9 - i, { temat: t }); });
    hist.push(wpis(2, { dzialania: ['mnozenie'], zadania: [{ typ: 'mnozenie', p: 0, h: false }] }));
    zDanymi({ klasa: 3 }, hist, {}, function (d) {
      Mistrz.zSesji({ imie: 'T', zadania: [{ typ: 'mnozenie', a: 9, b: 2, proby: 0 }] }, { dobre: [0], zle: [] });
      rowne(O.stan('T').dzialow, 4, 'trzy działy i liczenie');
      Mistrz.zagrany('T');
      rowne(O.stan('T').dzialow, 5, 'po prawdziwym Mistrzu – pięć');
      var od = d.mistrz.od;
      Mistrz.zapiszOdpowiedz('T', 3, 3, true, 1000); Mistrz.zagrany('T');
      rowne(d.mistrz.od, od, 'data pierwszej gry zostaje');
      rowne(O.kiedy('T', O.znajdz('kompas')), DZIS);
    });
  });

  test('dni z lekcji nie znikają z serii po powtórzeniu lekcji; powtórka nie liczy się jako nowa lekcja', function () {
    var u = {}; u.a = O.przesun(DZIS, -1); u.b = O.przesun(DZIS, -2);
    zDanymi({ lekcje: { ukonczone: u } }, [], {}, function (d) {
      O.zalegle('T');
      d.lekcje.ukonczone.a = DZIS; delete d.lekcje.ukonczone.b;
      rowne(O.poAktywnosci('T', { lekcja: false }).map(function (o) { return o.id; }), ['iskierka']);
      rowne(O.seria('T').teraz, 3);
    });
  });

  test('runda Mistrza: tabliczka domknięta wcześniej (przerwany zestaw, drugie urządzenie) nie jest „za tę rundę”; domknięta w rundzie – jest', function () {
    var f = {}; for (var b = 1; b <= 10; b++) f[Mistrz.klucz(2, b)] = { p: 0.95, n: 5, ok: 5, zle: 0, d: Date.now() };
    function zeSlabym() { return [wpis(3, { temat: 'zegar' })]; }
    zDanymi({ klasa: 3, mistrz: { f: f, od: 1 } }, zeSlabym(), {}, function (d) {
      Zapis.dane.sesje.T = { imie: 'T', opanowane: { '2x9': 1 } };
      rowne(O.poAktywnosci('T', { fakty: { '3x7': 1 } }).length, 0, 'zestaw przerwany');
      ok(!d.odznakiNowe && !(d.odznaki || {})['tabliczka-2'], 'czeka na koniec zestawu');
      delete Zapis.dane.sesje.T;
      rowne(O.poAktywnosci('T', { fakty: { '3x7': 1 } }).length, 0, 'z drugiego urządzenia');
      rowne(d.odznakiNowe, ['tabliczka-2'], 'czeka jako zaległa');
    });
    zDanymi({ klasa: 3, mistrz: { f: f, od: 1 } }, [], {}, function () {
      rowne(O.poAktywnosci('T', { fakty: { '2x9': 1 } }).map(function (o) { return o.id; }), ['tabliczka-2']);
    });
  });

  test('„Hop przez mur”: trudność pokonana dziś w innej sesji nie jest za tę', function () {
    [[['x:7×8'], 1], [[], 0]].forEach(function (p) {
      zDanymi({ klasa: 3 }, [wpis(0, { id: 'ta' })], { T: { pozycje: {}, opanowane: [{ klucz: 'x:7×8', data: new Date().toISOString() }] } }, function (d) {
        rowne(O.poAktywnosci('T', { wpis: 'ta', pokonane: p[0] }).length, p[1]);
        ok(d.odznaki.mur, 'odznaka i tak jest');
      });
    });
  });

  test('scalanie lekcji: zostaje data pierwszego ukończenia, a oba dni zostają w serii', function () {
    function dane(l) { return { profile: { dzieci: [{ imie: 'T', lekcje: l }] }, historia: [], sesje: {}, slabe: {}, ustawienia: {}, usuniete: { sesje: {}, dzieci: {}, slabe: {} } }; }
    var A = { ukonczone: { a: '2026-12-20' }, obejrzane: { b: '2026-12-21' } }, B = { ukonczone: { a: '2026-12-10', b: '2026-12-22' } };
    [[A, B], [B, A]].forEach(function (p) {
      var d = Zapis.scal(dane(p[0]), dane(p[1])).profile.dzieci[0];
      rowne([d.lekcje.ukonczone.a, d.lekcje.ukonczone.b, Object.keys(d.lekcje.obejrzane || {}).length], ['2026-12-10', '2026-12-22', 0]);
      rowne(Object.keys(d.dni).sort(), ['2026-12-10', '2026-12-20', '2026-12-21']);
    });
  });

  test('scalanie: pierwsza gra w Mistrza ma wcześniejszą datę z obu urządzeń', function () {
    function dane(od, k) { var f = {}; f[k] = { p: 0.3, n: 1, d: od }; return { profile: { dzieci: [{ imie: 'T', mistrz: { f: f, od: od } }] }, historia: [], sesje: {}, slabe: {}, ustawienia: {}, usuniete: { sesje: {}, dzieci: {}, slabe: {} } }; }
    rowne(Zapis.scal(dane(500, '2x3'), dane(300, '4x5')).profile.dzieci[0].mistrz.od, 300);
    rowne(Zapis.scal(dane(300, '2x3'), dane(500, '4x5')).profile.dzieci[0].mistrz.od, 300);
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
    zDanymi({ lekcje: { ukonczone: { a: DZIS, b: DZIS } } }, hist, { T: { pozycje: {}, opanowane: [{ klucz: 'x:7×8', data: dzienTemu(3) }, { klucz: 'x:7×8', data: dzienTemu(1) }] } }, function () {
      var s = O.stan('T');
      rowne([s.dzialow, s.lekcji, s.podobne, s.pokonane, s.duze, s.bezBledu, s.rozgrzewek, s.gwiazdek, s.zadan], [4, 2, 1, 1, 1, 0, 1, 10, 1 + 10 + 1 + 10 + 7]);
    });
  });

  test('scalanie dwóch urządzeń: suma dni i odznak, wcześniejsza data wygrywa', function () {
    function dane(d) { return { profile: { dzieci: [Object.assign({ imie: 'T', zmieniono: 1 }, d)] }, historia: [], sesje: {}, slabe: {}, ustawienia: {} }; }
    var a = dane({ dni: { '2026-03-01': 1 }, odznaki: { slonko: '2026-03-02', lupa: '2026-03-01' } });
    var b = dane({ dni: { '2026-03-02': 1 }, odznaki: { slonko: '2026-03-01', mur: '2026-03-05' } });
    var w = Zapis.scal(Zapis.scal(a, b), dane({})).profile.dzieci[0];
    rowne(w.dni, { '2026-03-01': 1, '2026-03-02': 1 });
    rowne(O.scal({ odznakiNowe: ['mur', 'lupa'] }, { odznakiNowe: ['lupa', 'kompas'] }).odznakiNowe, ['mur', 'lupa', 'kompas'], 'zaległe z obu stron');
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
