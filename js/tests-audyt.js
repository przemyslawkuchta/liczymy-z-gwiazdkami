/* tests-audyt.js – testy zmian po audycie 28.12.2026: pokaż rozwiązanie, klasy, czytanie, liczenie do 20, działanie bez internetu,
   scalanie danych. */
window.TestyAudytu = function (h) {
  'use strict';
  var grupa = h.grupa, test = h.test, ok = h.ok, rowne = h.rowne;
  function ust(o) {
    return Object.assign({ dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true },
      mnozenie: { kolumny: [6, 7, 8] }, dzielenie: { dzielniki: [6, 7, 8] }, poziom: 2, liczba: 10, zagadki: 'brak', zegar: false }, o);
  }
  function temat(id, poziom) {
    var d = Tematy.def(id);
    return Tematy.ustawieniaSesji({ id: id, poziom: poziom, liczba: Tematy.liczby(d).slice(-1)[0], rodzaje: Object.keys(d.rodzaje).filter(function (r) { return !d.rodzaje[r].ukryty; }) }, false);
  }
  function trzyBledy(t) { t.proby = 3; }

  grupa('Pokaż rozwiązanie i podobne zadanie (session.js)');

  test('przycisk dopiero po 3 nieudanych próbach; pokazane zadanie jest rozwiązane i kosztuje tyle co trzecia próba', function () {
    var s = Session.nowa('T', ust()), t = s.zadania[0];
    [0, 1, 2].forEach(function (n) { t.proby = n; ok(!Session.moznaPokazac(t), 'próby: ' + n); ok(!Session.pokazRozwiazanie(s, 0), 'nie pokazuje przy ' + n); });
    trzyBledy(t);
    ok(Session.pokazRozwiazanie(s, 0), 'pokazuje');
    rowne([t.wartosc, t.rozwiazane, t.pokazane, t.punkty], [t.odpowiedz, true, true, Scoring.punktyZaZadanie(3, false)], 'stan zadania');
    ok(!Session.moznaPokazac(t), 'drugi raz już nie');
  });

  test('podobne zadanie: ten sam rodzaj, inne liczby, zaraz pod spodem; zrobione od razu oddaje punkt, nie liczy się do wyniku', function () {
    var s = Session.nowa('T', ust()), ile = s.zadania.length, t = s.zadania[3];
    trzyBledy(t); Session.pokazRozwiazanie(s, 3);
    rowne(Session.dodajBlizniaka(s, 3), 4, 'miejsce');
    var b = s.zadania[4];
    ok(b.blizniak && b.typ === t.typ && b.klucz !== t.klucz && !b.rozwiazane, 'bliźniak');
    s.zadania.forEach(function (z, i) { if (!z.rozwiazane) Session.ustawOdpowiedz(s, i, String(z.odpowiedz)); });
    ok(Session.sprawdz(s).koniec, 'koniec');
    var w = Session.wynik(s);
    rowne([w.max, w.zadania.length, w.punkty, t.punkty, t.odzyskany], [ile, ile, ile - 1, 0, true], 'wynik bez bliźniaka, punkt odzyskany');
    rowne(w.zadania[3].poka, 2, 'w historii: pokazane i powtórzone');
  });

  test('bliźniak z podpowiedzią albo poprawiony nie oddaje punktu; bliźniak nie ma swojego bliźniaka', function () {
    ['podpowiedz', 'proby'].forEach(function (p) {
      var s = Session.nowa('T', ust()), t = s.zadania[0];
      trzyBledy(t); Session.pokazRozwiazanie(s, 0); Session.dodajBlizniaka(s, 0);
      s.zadania[1][p] = p === 'proby' ? 1 : true;
      Session.ustawOdpowiedz(s, 1, String(s.zadania[1].odpowiedz)); 
      s.zadania.forEach(function (z, i) { if (!z.rozwiazane) Session.ustawOdpowiedz(s, i, String(z.odpowiedz)); });
      Session.sprawdz(s);
      rowne(t.punkty, -1, p);
      rowne(Session.blizniak(s, 1), null, 'bez bliźniaka bliźniaka');
    });
  });

  test('każdy dział i poziom: pokazane rozwiązanie rysuje się bez błędu, ma tekst i podobne zadanie tego samego rodzaju', function () {
    var kont = document.createElement('div');
    document.body.appendChild(kont);
    try {
      Tematy.lista.forEach(function (id) {
        Object.keys(Tematy.def(id).poziomy).forEach(function (p) {
          var s = Session.nowa('T', temat(id, +p)), stare = s.zadania.slice();
          stare.forEach(function (t) {
            var nr = s.zadania.indexOf(t), gdzie = id + ' ' + p + ' ' + t.rodzaj;
            trzyBledy(t);
            ok(Session.pokazRozwiazanie(s, nr), gdzie);
            var tekst = Tematy.odpowiedzTekst(t);
            ok(tekst && !/undefined|NaN|null/.test(tekst), gdzie + ': „' + tekst + '”');
            kont.innerHTML = '';
            kont.appendChild(Tematy.karta(t, nr));
            var b = Session.dodajBlizniaka(s, nr);
            ok(b === nr + 1 && s.zadania[b].rodzaj === t.rodzaj, gdzie + ': podobne zadanie');
          });
        });
      });
    } finally { kont.remove(); }
  });

  test('rozwiązanie widać na rysunku: zamalowane kawałki, wybrane pieniądze, odważniki', function () {
    function pierwsze(id, r) { var s = Session.nowa('T', Tematy.ustawieniaSesji({ id: id, poziom: 1, liczba: 8, rodzaje: [r] }, false)); trzyBledy(s.zadania[0]); Session.pokazRozwiazanie(s, 0); return s.zadania[0]; }
    var u = pierwsze('ulamki', 'u-pizza'); rowne(u.zazn.length, u.pola[0].odp, 'pizza');
    var p = pierwsze('pieniadze', 'pien-placenie'); rowne(p.wybrane.reduce(function (a, i) { return a + p.portfel[i]; }, 0), p.cena, 'portfel');
    var l = pierwsze('liczenie', 'li-zamaluj'); rowne(l.zazn.length, l.pola[0].odp, 'kółka');
  });

  grupa('Punkty i błędy (session.js)');

  test('ta sama zła odpowiedź drugi raz nie jest poprawką – nie da się jej sprawdzić i stracić punktu', function () {
    var s = Session.nowa('T', ust()), t = s.zadania[0], zla = String(t.odpowiedz + 1);
    s.zadania.forEach(function (z, i) { Session.ustawOdpowiedz(s, i, i ? String(z.odpowiedz) : zla); });
    Session.sprawdz(s);
    Session.ustawOdpowiedz(s, 0, zla);
    ok(t.doPoprawy && Session.taSamaZla(t), 'dalej do poprawy');
    Session.ustawOdpowiedz(s, 0, String(t.odpowiedz + 2));
    ok(!t.doPoprawy, 'inna odpowiedź – można sprawdzić');
    var m = Session.nowa('T', temat('liczby', 1)), z = m.zadania[0], p = z.pola[0];
    if (typeof p.odp !== 'number') return;
    m.zadania.forEach(function (q, i) { q.pola.forEach(function (x, j) { Session.ustawPole(m, i, j, String(i || j ? x.odp : x.odp + 1)); }); });
    Session.sprawdz(m);
    Session.ustawPole(m, 0, 0, String(p.odp + 1));
    ok(p.zle, 'pole tematu też');
  });

  test('dwa takie same działania nie stoją obok siebie, dopóki się da (także na końcu listy)', function () {
    for (var n = 0; n < 60; n++) {
      var z = Generator.generuj(ust({ dzialania: ['dzielenie'], dzielenie: { dzielniki: [7] }, liczba: 30 }));
      for (var i = 1; i < z.length; i++) ok(z[i].klucz !== z[i - 1].klucz, 'miejsce ' + i + ' z ' + z.length);
    }
  });

  grupa('Klasa dziecka i działy (klasy.js)');

  test('klasa 1 widzi swoje działy, starsza – także wcześniejsze; bez klasy widać wszystko; rodzic może zmienić każdy dział', function () {
    var w = function (id, d) { return Klasy.widoczny(id, d); };
    ok(w('btn-temat-liczenie', { klasa: 1 }) && !w('btn-temat-tysiac', { klasa: 1 }) && !w('btn-mistrz', { klasa: 1 }), 'klasa 1');
    ok(w('btn-temat-zegar', { klasa: 3 }) && w('btn-temat-tysiac', { klasa: 3 }) && !w('btn-temat-liczenie', { klasa: 3 }), 'klasa 3');
    Tematy.KOLEJNOSC_DZIALOW.forEach(function (id) { ok(w(id, {}) && w(id, null) && w(id, { klasa: 0 }), id + ' bez klasy'); });
    ok(w('btn-mistrz', { klasa: 1, dzialy: { 'btn-mistrz': true } }) && !w('btn-temat-zegar', { klasa: 1, dzialy: { 'btn-temat-zegar': false } }), 'decyzja rodzica ważniejsza');
    ok(w('btn-zadania', { klasa: 1, dzialy: { 'btn-zadania': false } }), '„+ − × :” zawsze');
    ['btn-duza', 'btn-lekcje', 'btn-galeria'].forEach(function (id) { ok(w(id, { klasa: 1 }), id + ' dla każdego'); });
  });

  test('każdy dział z ekranu startowego ma klasę, a sugerowany poziom istnieje', function () {
    Tematy.lista.forEach(function (id) {
      var p = Klasy.POZIOMY['btn-temat-' + id];
      ok(p, 'dział ' + id + ' w Klasy.POZIOMY');
      Object.keys(p).forEach(function (k) {
        ok(Tematy.def(id).poziomy[p[k]], id + ' klasa ' + k);
        var t = Klasy.temat({ klasa: +k }, id);
        ok(t.rodzaje.length && t.rodzaje.every(function (r) { return Tematy.def(id).rodzaje[r]; }), id + ' rodzaje');
      });
    });
  });

  test('zmiana klasy podnosi tylko te ustawienia, których nikt nie ruszał', function () {
    var d = { klasa: 1, ustawienia: Object.assign(Klasy.dzialania({ klasa: 1 }), { tematy: { zegar: { poziom: 1 }, miary: { poziom: 3 } } }) };
    var u = Klasy.zmienKlase(d, 2);
    rowne(u.dodawanie, Klasy.DZIALANIA[2].dodawanie, 'działania w górę');
    rowne([u.tematy.zegar.poziom, u.tematy.miary.poziom], [Klasy.POZIOMY['btn-temat-zegar'][2], 3], 'poziomy');
    d.ustawienia.dodawanie = { zakres: 17, przekroczenie: true };
    rowne(Klasy.zmienKlase(d, 2).dodawanie, { zakres: 17, przekroczenie: true }, 'własne ustawienia zostają');
  });

  test('zmiana klasy zmienia też rodzaje zadań, których nikt nie ruszał; klasa wybrana po pierwszych ćwiczeniach działa tak samo', function () {
    var wszystkie = Tematy.def('kalendarz').domyslne, k1 = Klasy.temat({ klasa: 1 }, 'kalendarz').rodzaje;
    ok(k1.indexOf('kal-kartka') < 0 && wszystkie.rodzaje.indexOf('kal-kartka') >= 0, 'w klasie 1 bez kartki z kalendarza');
    function zmiana(z, na, rodzaje, poziom, ust) {
      return Klasy.zmienKlase({ klasa: z, ustawienia: Object.assign(Util.kopia(ust || Klasy.DZIALANIA[2]), { tematy: { kalendarz: { rodzaje: rodzaje, poziom: poziom } } }) }, na);
    }
    rowne(zmiana(2, 1, wszystkie.rodzaje.slice().reverse(), 2).tematy.kalendarz, { rodzaje: k1, poziom: 1 }, 'z 2 na 1');
    rowne(zmiana(1, 2, k1, 1).tematy.kalendarz, { rodzaje: wszystkie.rodzaje, poziom: 2 }, 'z 1 na 2 – kartka dochodzi');
    rowne(zmiana(2, 1, ['kal-kartka'], 2).tematy.kalendarz.rodzaje, ['kal-kartka'], 'własny wybór zostaje');
    var bez = zmiana(0, 1, wszystkie.rodzaje, wszystkie.poziom, Generator.DOMYSLNE);
    rowne([bez.dodawanie, bez.dzialania, bez.tematy.kalendarz.rodzaje, bez.tematy.kalendarz.poziom], [Klasy.DZIALANIA[1].dodawanie, Klasy.DZIALANIA[1].dzialania, k1, 1], 'bez klasy na 1');
    rowne(zmiana(0, 1, k1, 1).dodawanie, Klasy.DZIALANIA[2].dodawanie, 'własny zakres sprzed wyboru klasy zostaje');
    rowne(zmiana(2, 0, k1, 1), null, 'wszystkie działy – bez zmian');
  });

  test('„Czytaj mi” jest domyślnie włączone w klasie 1 i pamięta wybór', function () {
    rowne([Klasy.czytajMi({ klasa: 1 }), Klasy.czytajMi({ klasa: 2 }), Klasy.czytajMi({}), Klasy.czytajMi({ klasa: 1, czytaj: false }), Klasy.czytajMi({ klasa: 3, czytaj: true })], [true, false, false, false, true]);
  });

  grupa('Liczenie do 20 (liczenie.js)');

  test('liczby mieszczą się w zakresie poziomu, odpowiedzi zgadzają się z rysunkiem', function () {
    [1, 2, 3].forEach(function (p) {
      var max = [0, 5, 10, 20][p];
      for (var n = 0; n < 80; n++) {
        var a = Liczenie.GEN['li-ile']({ poziom: p }); ok(a.n >= 1 && a.n <= max && a.pola[0].odp === a.n, 'ile ' + a.n);
        var w = Liczenie.GEN['li-wiecej']({ poziom: p }), o = w.pola[0].odp;
        ok(w.a >= 1 && w.b >= 1 && (w.a === w.b ? o === 2 : o === ((w.a > w.b) === w.wiecej ? 0 : 1)), 'więcej ' + w.a + ' ' + w.b);
        var k = Liczenie.GEN['li-kolej']({ poziom: p }), nr = k.prawo ? k.z.length - k.i : k.i + 1;
        ok(k.wariant === 'numer' ? k.pola[0].odp === nr : k.opcje[k.pola[0].odp].indexOf(k.z[k.i][0]) === 0, 'kolejność');
        var r = Liczenie.GEN['li-rozklad']({ poziom: p }); ok(r.a >= 1 && r.a < r.n && r.n <= max && r.a + r.pola[0].odp === r.n, 'rozkład ' + r.n);
        var z = Liczenie.GEN['li-zamaluj']({ poziom: p }); ok(z.n < z.pol && z.n <= max, 'zamaluj ' + z.n);
      }
    });
  });

  grupa('Mistrz tabliczki: powroty (mistrz.js)');

  test('opanowane działanie wraca z czasem coraz chętniej, ale zaraz po ćwiczeniu – rzadko', function () {
    var teraz = 1e12, w = function (dni) { return Mistrz.waga({ p: 0.95, n: 5, d: teraz - dni * 864e5 }, '6x7', teraz); };
    ok(w(0) < 0.15 && w(7) > w(0) * 1.7 && w(30) > w(7) * 2, [w(0), w(7), w(30)].join(' '));
    ok(w(365) <= Mistrz.waga({ p: 0, n: 1, d: teraz }, '6x7', teraz), 'nie częściej niż nieopanowane');
    ok(Mistrz.waga({ p: 0.95, n: 5 }, '6x7') < 0.15, 'bez daty – jak dotąd');
  });

  test('błąd w ostatnim pytaniu: powtórka nie jest od razu, najpierw inne działanie', function () {
    var r = { pytania: [{ a: 2, b: 3, k: '2x3' }, { a: 7, b: 8, k: '7x8' }], i: 1, dodatkowe: 0, tabliczki: [7] };
    ok(Mistrz.powtorz(r, 1), 'dodane');
    rowne(r.pytania.length, 4, 'dwa nowe'); ok(r.pytania[2].k !== '7x8' && r.pytania[3].k === '7x8', 'inne, potem powtórka');
  });

  grupa('Scalanie danych (storage.js)');

  function dane(o) { return Object.assign({ profile: { dzieci: [] }, historia: [], sesje: {}, slabe: {}, ustawienia: {}, usuniete: Zapis.pusteUsuniete() }, o); }
  test('profil usunięty i założony na nowo nie znika przez starą kopię (w obie strony)', function () {
    var stara = dane({ profile: { dzieci: [{ imie: 'Ela', utworzono: '2026-01-01T10:00:00Z' }] } });
    var nowa = dane({ profile: { dzieci: [{ imie: 'Ela', utworzono: '2026-03-01T10:00:00Z' }] }, usuniete: Object.assign(Zapis.pusteUsuniete(), { dzieci: { Ela: Date.parse('2026-02-01T10:00:00Z') } }) });
    [Zapis.scal(stara, nowa), Zapis.scal(nowa, stara)].forEach(function (w, i) { rowne(w.profile.dzieci.map(function (d) { return d.utworzono; }), ['2026-03-01T10:00:00Z'], 'kolejność ' + i); });
  });
  test('skończona sesja ze starej kopii nie wypycha tej, którą dziecko właśnie robi', function () {
    var a = dane({ historia: [{ id: 's1', imie: 'Ela', data: '2026-01-02' }], sesje: { Ela: { id: 's2', imie: 'Ela', zapisano: 100 } } }), b = dane({ sesje: { Ela: { id: 's1', imie: 'Ela', zapisano: 200 } } });
    [Zapis.scal(a, b), Zapis.scal(b, a)].forEach(function (w, i) { rowne(w.sesje.Ela && w.sesje.Ela.id, 's2', 'kolejność ' + i); });
  });
  test('opanowany słaby punkt nie wraca ze starszej kopii, ale wraca po nowym błędzie', function () {
    var nowa = dane({ slabe: { Ela: { pozycje: {}, opanowane: [{ klucz: 'm:7x8', data: '2026-02-01T10:00:00Z' }] } } });
    var kopia = function (kiedy) { return dane({ slabe: { Ela: { pozycje: { 'm:7x8': { klucz: 'm:7x8', bledy: 1, sukcesy: [], zmieniono: Date.parse(kiedy) } }, opanowane: [] } } }); };
    ok(!Zapis.scal(nowa, kopia('2026-01-15T10:00:00Z')).slabe.Ela.pozycje['m:7x8'], 'stara kopia'); ok(!Zapis.scal(kopia('2026-01-15T10:00:00Z'), nowa).slabe.Ela.pozycje['m:7x8'], 'w drugą stronę');
    ok(Zapis.scal(nowa, kopia('2026-02-15T10:00:00Z')).slabe.Ela.pozycje['m:7x8'], 'nowy błąd');
  });
  test('pełny wpis z kopii JSON zastępuje skrócony wpis z arkusza CSV', function () {
    var csv = dane({ historia: [{ id: 'x', imie: 'Ela', data: '2026-01-02', zImportu: true }] }), json = dane({ historia: [{ id: 'x', imie: 'Ela', data: '2026-01-02', zadania: [{ k: 1 }] }] });
    [Zapis.scal(csv, json), Zapis.scal(json, csv)].forEach(function (w, i) { ok(w.historia.length === 1 && w.historia[0].zadania, 'kolejność ' + i); });
  });
  test('klasa i widoczne działy: wygrywa nowsza zmiana', function () {
    var a = dane({ profile: { dzieci: [{ imie: 'Ela', klasa: 1, profilZm: 5 }] } }), b = dane({ profile: { dzieci: [{ imie: 'Ela', klasa: 2, dzialy: { 'btn-duza': false }, profilZm: 9 }] } });
    [Zapis.scal(a, b), Zapis.scal(b, a)].forEach(function (w, i) { rowne([w.profile.dzieci[0].klasa, w.profile.dzieci[0].dzialy], [2, { 'btn-duza': false }], 'kolejność ' + i); });
  });

  grupa('Lekcje: klasa dziecka i czytanie');
  test('liczby rzymskie są czytane po literach – głos nie zdradza wyniku', function () {
    var m = Lekcje.mowa({ etap: 'zrob', tekst: 'Jaka to liczba: VII?' });
    ok(m.indexOf('VII') < 0 && m.indexOf(Kalendarz.rzMowa('VII')) >= 0, m);
    ok(/Kto ma rację/.test(Lekcje.mowa({ etap: 'poco', tekst: 'Kto ma rację?' })), 'zwykły tekst bez zmian');
  });
  test('spis lekcji: klasa 1 widzi najpierw swoje, przycisk pokazuje resztę; bez klasy widać wszystkie', function () {
    var d = Zapis.dane, dz = Lekcje.dziecko, st = Lekcje.starsze, kont = document.createElement('div'), wszystkie = 0;
    Lekcje.DZIALY.forEach(function (x) { wszystkie += Lekcje.wDziale(x.id).length; });
    try {
      Zapis.dane = Object.assign({}, d, { profile: { dzieci: [{ imie: 'Ela', klasa: 1 }, { imie: 'Jan' }] } });
      Lekcje.starsze = false; Lekcje.dziecko = 'Ela'; Lekcje.renderSpis(kont);
      var ile = kont.querySelectorAll('.lk-lekcja').length;
      ok(ile > 5 && ile < wszystkie, 'klasa 1: ' + ile + ' z ' + wszystkie);
      kont.querySelector('.lk-starsze').click();
      rowne(kont.querySelectorAll('.lk-lekcja').length, wszystkie, 'po kliknięciu');
      Lekcje.starsze = false; Lekcje.dziecko = 'Jan'; Lekcje.renderSpis(kont);
      rowne([kont.querySelectorAll('.lk-lekcja').length, !!kont.querySelector('.lk-starsze')], [wszystkie, false], 'bez klasy');
    } finally { Zapis.dane = d; Lekcje.dziecko = dz; Lekcje.starsze = st; }
  });

  grupa('Rysunki');
  test('model paskowy: podział 1 + 99 i 99 + 1 ma takie same szerokości części', function () {
    function szer(a, b) { var s = PodpRysuj.svg({ typ: 'tasma', calosc: { v: 100, et: '100' }, czesci: [{ v: a, et: String(a) }, { v: b, et: String(b) }] }); return (s.match(/<g class="[^"]*"><rect[^>]*width="([\d.]+)"/g) || []).map(function (x) { return +x.match(/width="([\d.]+)"/)[1]; }); }
    var x = szer(1, 99), y = szer(99, 1);
    ok(x.length === 2 && Math.abs(x[0] - y[1]) < 1 && Math.abs(x[1] - y[0]) < 1 && x[0] > 50, JSON.stringify([x, y]));
  });

  test('klucz odpowiedzi: grosze i minuty dwiema cyframi (5 zł 5 gr = 5,05 zł, nie 5,5)', function () {
    var sprawdzone = 0;
    [['pieniadze', 'pien-cena', 3], ['zegar', 'zegar-odczyt', 4]].forEach(function (x) {
      for (var n = 0; n < 40; n++) {
        var t = Tematy.generuj({ id: x[0], rodzaje: [x[1]], poziom: x[2], liczba: 1 })[0], k = document.createElement('div');
        t.pola.forEach(function (p) { if (p.odp > 9 && p.odp < 60) p.odp = p.odp % 10; });   // jednocyfrowe w każdym polu
        Druk.zbuduj(k, [{ zadania: [t], ust: { temat: { id: x[0], rodzaje: [x[1]], poziom: x[2], liczba: 1 } } }], { klucz: true });
        Array.prototype.forEach.call(k.querySelectorAll('.kartka-klucz input[data-dwie]'), function (e) {
          ok(/^\d\d$/.test(e.value), x[1] + ': ' + e.value); sprawdzone++;
        });
      }
    });
    ok(sprawdzone > 20, 'sprawdzone pola: ' + sprawdzone);
  });

  grupa('Działanie bez internetu (sw.js, offline.js)');
  test('włącza się tylko na stronie https – nie w APK, nie z dysku, nie na lokalnym serwerze', function () {
    var L = function (protocol, hostname, pathname) { return { protocol: protocol, hostname: hostname, pathname: pathname || '/' }; };
    ok(Offline.czyDziala(L('https:', 'przemyslawkuchta.github.io')), 'strona');
    ok(!Offline.czyDziala(L('https:', 'appassets.androidplatform.net')) && !Offline.czyDziala(L('file:', '')) && !Offline.czyDziala(L('http:', 'localhost')) && !Offline.czyDziala(L('https:', 'localhost')), 'reszta');
  });
  test('sw.js ma na liście każdy skrypt i styl z index.html (po zmianach: node narzedzia/offline.mjs)', function () {
    function plik(p) { var x = new XMLHttpRequest(); x.open('GET', p + '?t=' + Date.now(), false); x.send(); return x.responseText; }
    var sw = plik('sw.js'), pliki = JSON.parse(sw.match(/var PLIKI = (\{[\s\S]*?\});/)[1]), html = plik('index.html');
    var potrzebne = (html.match(/(?:src|href)="((?:js|css|data)\/[^"]+)"/g) || []).map(function (m) { return m.split('"')[1]; });
    ok(potrzebne.length > 40, 'odczytana lista');
    rowne(potrzebne.filter(function (p) { return !pliki[p]; }), [], 'brakujące w sw.js');
    var man = JSON.parse(plik('manifest.webmanifest'));
    ok(man.icons.every(function (i) { return pliki[i.src]; }) && pliki['index.html'], 'ikony i strona');
  });
  test('przypomnienie o kopii: tylko bez folderu, gdy jest co stracić', function () {
    var d = Zapis.dane, f = Zapis.folder, teraz = Date.now();
    try {
      Zapis.folder = null; Zapis.dane = dane({ historia: [1, 2, 3, 4, 5].map(function (i) { return { id: i }; }) });
      rowne(Zapis.kopiaPotrzebna(teraz), { nigdy: true }, 'nigdy');
      Zapis.dane.ustawienia.kopia = teraz - 5 * 864e5; rowne(Zapis.kopiaPotrzebna(teraz), null, '5 dni');
      Zapis.dane.ustawienia.kopia = teraz - 45 * 864e5; rowne(Zapis.kopiaPotrzebna(teraz), { dni: 45 }, '45 dni');
      Zapis.dane.historia = []; rowne(Zapis.kopiaPotrzebna(teraz), null, 'nic do stracenia');
    } finally { Zapis.dane = d; Zapis.folder = f; }
  });
};

/* Zapis danych w trudnych warunkach: pełna pamięć, uszkodzony plik, wolny folder. Testy z czekaniem, dlatego osobno
   (tests.js uruchamia je po pozostałych). Pamięć przeglądarki jest podmieniona – prawdziwych danych test nie rusza. */
window.TestyZapisu = async function (h) {
  'use strict';
  var P = window.Storage.prototype, st = { get: P.getItem, set: P.setItem, usun: P.removeItem, dane: Zapis.dane, blad: Zapis.blad, zmiana: Zapis.onZmianaTrybu, folder: Zapis.folder };
  var mem = {}, limit = Infinity;
  function suma() { return Object.keys(mem).reduce(function (a, k) { return a + mem[k].length; }, 0); }
  P.getItem = function (k) { return k in mem ? mem[k] : null; };
  P.setItem = function (k, v) { if (suma() - (k in mem ? mem[k].length : 0) + String(v).length > limit) throw new Error('QuotaExceededError'); mem[k] = String(v); };
  P.removeItem = function (k) { delete mem[k]; };
  function dane(o) { return Object.assign({ profile: { dzieci: [{ imie: 'Ela' }] }, historia: [], sesje: {}, slabe: {}, ustawienia: {}, usuniete: Zapis.pusteUsuniete() }, o); }
  var HIST = 'nauka-matematyki:historia.json';
  async function proba(nazwa, fn) {
    var blad = null;
    mem = {}; limit = Infinity; Zapis.folder = null; Zapis.blad = null; Zapis.onZmianaTrybu = null;
    try { await fn(); } catch (e) { blad = e; }
    h.test(nazwa, function () { if (blad) throw blad; });
  }
  try {
    h.grupa('Zapis danych: pełna pamięć, uszkodzony plik, wolny folder');

    await proba('pełna pamięć na końcu sesji: usunięcie sesji zwalnia miejsce i wynik się zapisuje', async function () {
      var s = { id: 's1', imie: 'Ela', wypelnienie: new Array(2000).join('x') };
      Zapis.dane = dane({ sesje: { Ela: s } });
      Zapis.zapisz('sesje'); limit = suma() + 50;
      Zapis.dane.historia.push({ id: 's1', imie: 'Ela', opis: new Array(500).join('y') });
      Zapis.zapisz('historia');
      h.ok(Zapis.blad, 'najpierw brak miejsca');
      Zapis.zakonczSesje(s);
      h.rowne([JSON.parse(mem[HIST]).length, !!Zapis.dane.sesje.Ela, Zapis.blad], [1, false, null], 'wynik zapisany, sesja zamknięta, komunikat zniknął');
    });

    await proba('pamięć pełna nawet po usunięciu sesji: sesja zostaje do dokończenia', async function () {
      var s = { id: 's1', imie: 'Ela' };
      Zapis.dane = dane({ sesje: { Ela: s } });
      Zapis.zapisz('sesje'); limit = suma() + 20;
      Zapis.dane.historia.push({ id: 's1', imie: 'Ela', opis: new Array(500).join('y') });
      Zapis.zapisz('historia'); Zapis.zakonczSesje(s);
      h.ok(Zapis.dane.sesje.Ela && Zapis.blad && Object.keys(mem).some(function (k) { return mem[k].indexOf('"s1"') >= 0; }), 'sesja jest nadal zapisana, a rodzic widzi komunikat');
    });

    await proba('uszkodzony plik w folderze: przed nadpisaniem powstaje jego kopia, reszta się wczytuje', async function () {
      var pliki = { 'historia.json': '[{"id":"1"', 'profile.json': '{"dzieci":[{"imie":"Ela"}]}' };
      var d = await Zapis.wczytajZ({ read: async function (p) { return p in pliki ? pliki[p] : null; }, write: async function (p, t) { pliki[p] = t; } });
      var kopie = Object.keys(pliki).filter(function (p) { return /^historia-uszkodzony-.*\.json$/.test(p); });
      h.rowne([kopie.length, pliki[kopie[0]], d.profile.dzieci.length, d.historia.length], [1, '[{"id":"1"', 1, 0]);
    });

    await proba('wolny folder: zapisy idą po kolei, na końcu zostaje najnowsza wersja', async function () {
      var naraz = 0, najwiecej = 0, pliki = {}, nr = 0;
      Zapis.dane = dane({});
      Zapis.folder = { write: async function (p, t) {
        naraz++; najwiecej = Math.max(najwiecej, naraz);
        await new Promise(function (r) { setTimeout(r, nr++ < 7 ? 6 : 1); });   // pierwszy zapis wolniejszy niż drugi
        pliki[p] = t; naraz--;
      } };
      var a = Zapis.zapiszWszystko();
      Zapis.dane.historia = [{ id: 'nowy', data: '2026-01-01' }];
      await Promise.all([a, Zapis.zapiszWszystko()]);
      h.rowne([najwiecej, JSON.parse(pliki['historia.json'])[0].id], [1, 'nowy']);
    });

    if (window.TestyPrzegladuZapis) await window.TestyPrzegladuZapis(proba, h);   // js/tests-przeglad.js
  } finally {
    P.getItem = st.get; P.setItem = st.set; P.removeItem = st.usun;
    Zapis.dane = st.dane; Zapis.blad = st.blad; Zapis.onZmianaTrybu = st.zmiana; Zapis.folder = st.folder;
  }
};
