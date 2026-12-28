/* tests-tematy.js – testy tematów z klas 1–3 (🕐 zegar, 💰 pieniądze). Wywołuje je tests.js (window.TestyTematow)
   z tymi samymi pomocnikami: grupa, test, ok, rowne. Od 06.12.2026 także 📏 miary, 📅 kalendarz, 👣 zadania na dwa kroki,
   💯 liczby do 1000, ✖️ kolejność działań, 🍪 dzielenie z resztą. */
(function () {
  'use strict';

  window.TestyTematow = function (h) {
    var grupa = h.grupa, test = h.test, ok = h.ok, rowne = h.rowne;
    if (!window.Tematy || !window.Zegar || !window.Pieniadze) {
      grupa('Tematy z klas 1–3');
      test('moduły tematy.js, zegar.js, pieniadze.js są wczytane', function () { ok(false, 'brak modułu'); });
      return;
    }
    var T = Tematy, Z = Zegar, P = Pieniadze;

    function ustTematu(id, o) {
      var t = { id: id, rodzaje: Object.keys(T.def(id).rodzaje), poziom: 2, liczba: 10 };
      for (var k in o) t[k] = o[k];
      return T.ustawieniaSesji(t, false);
    }
    function wiele(id, poziom, rodzaj, n) {
      var w = [];
      for (var i = 0; i < (n || 40); i++) w.push(T.def(id).generuj(rodzaj, T.ustawienia(id, { poziom: poziom })));
      return w;
    }
    // Wpisuje dobre odpowiedzi we wszystkie pola zadania.
    function rozwiaz(s, nr) { s.zadania[nr].pola.forEach(function (p, j) { Session.ustawPole(s, nr, j, p.odp); }); }

    // ------------------------------------------------------------------
    grupa('Tematy: 🕐 zegar (js/zegar.js)');

    test('godzina słownie: pełne, wpół do, kwadranse, co 5 minut', function () {
      rowne(Z.slownie(7, 0), 'siódma');
      rowne(Z.slownie(7, 30), 'wpół do ósmej');
      rowne(Z.slownie(12, 30), 'wpół do pierwszej');
      rowne(Z.slownie(7, 15), 'kwadrans po siódmej');
      rowne(Z.slownie(7, 45), 'za kwadrans ósma');
      rowne(Z.slownie(11, 45), 'za kwadrans dwunasta');
      rowne(Z.slownie(7, 20), 'dwadzieścia po siódmej');
      rowne(Z.slownie(7, 35), 'za dwadzieścia pięć ósma');
      rowne(Z.slownie(19, 30), 'wpół do ósmej', '19:30 jak 7:30');
      rowne(Z.slownie(7, 23), null);
      rowne(Z.trwanie(90), '1 godzinę i 30 minut');
      rowne(Z.trwanie(45), '45 minut');
      rowne(Z.trwanie(120), '2 godziny');
      rowne(Z.trwanieKrotko(135), '2 godz. 15 min');
    });

    test('odczyt i ustawianie: minuty pasują do poziomu, godzina 1–12, nigdy „ustaw 12:00”', function () {
      var dozw = { 1: [0], 2: [0, 30], 3: [0, 15, 30, 45] };
      [1, 2, 3, 4, 5].forEach(function (poz) {
        ['zegar-odczyt', 'zegar-ustaw'].forEach(function (r) {
          var poMinucie = 0;
          wiele('zegar', poz, r).forEach(function (t) {
            ok(t.h >= 1 && t.h <= 12, r + ' godzina ' + t.h);
            ok(t.m >= 0 && t.m < 60, r + ' minuty ' + t.m);
            if (dozw[poz]) ok(dozw[poz].indexOf(t.m) >= 0, r + ' poziom ' + poz + ': ' + t.m);
            if (poz === 4) ok(t.m % 5 === 0, 'poziom 4: co 5 minut');
            if (t.m % 5) poMinucie++;
            rowne([t.pola[0].odp, t.pola[1].odp], [t.h, t.m]);
            if (r === 'zegar-ustaw') ok(!(t.h === 12 && t.m === 0), 'ustaw 12:00');
          });
          if (poz === 5) ok(poMinucie > 10, 'poziom 5: dużo godzin „co minutę”');
        });
      });
    });

    test('odczyt: godzina z drugiej połowy doby też jest dobra (3:15 = 15:15), 12 = 0', function () {
      var t = Z.GEN['zegar-odczyt']({ poziom: 3 });
      rowne(t.pola[0].alt, t.h === 12 ? [0] : [t.h + 12]);
      var s = Session.nowa('Test', ustTematu('zegar', { rodzaje: ['zegar-odczyt'], liczba: 6 }));
      var t0 = s.zadania[0];
      Session.ustawPole(s, 0, 0, t0.h === 12 ? 0 : t0.h + 12);
      Session.ustawPole(s, 0, 1, t0.m);
      for (var i = 1; i < s.zadania.length; i++) rozwiaz(s, i);
      var w = Session.sprawdz(s);
      ok(w.koniec, 'wszystko dobrze');
      rowne(t0.punkty, 1);
    });

    test('zegar: liczba zadań 6/9/12, upływ czasu – 2 zadania więcej i zawsze na końcu', function () {
      rowne(T.liczby(T.def('zegar')), [6, 9, 12]);
      [6, 9, 12].forEach(function (liczba) {
        for (var i = 0; i < 15; i++) {
          var l = T.generuj({ id: 'zegar', rodzaje: ['zegar-odczyt', 'zegar-ustaw', 'zegar-doba', 'zegar-uplyw'], poziom: 3, liczba: liczba });
          rowne(l.length, liczba + 2);
          var k = l.filter(function (t) { return t.rodzaj === 'zegar-uplyw'; }).length;
          rowne(k, 2, 'upływ czasu: ' + k);
          l.forEach(function (t, j) { ok((t.rodzaj === 'zegar-uplyw') === (j >= liczba), 'upływ czasu na końcu: ' + l.map(function (x) { return x.rodzaj; }).join(',')); });
        }
        rowne(T.generuj({ id: 'zegar', rodzaje: ['zegar-odczyt', 'zegar-ustaw'], poziom: 3, liczba: liczba }).length, liczba, 'bez upływu – tyle, ile wybrano');
      });
      var tylko = T.generuj({ id: 'zegar', rodzaje: ['zegar-uplyw'], poziom: 3, liczba: 6 });
      rowne(tylko.length, 6, 'sam upływ czasu – tyle zadań, ile wybrano');
    });

    test('polecenia: obrazek nigdy nie stoi w zdaniu zamiast słowa („Jest 🌙” czytano jako północ)', function () {
      T.lista.forEach(function (id) {
        var d = T.def(id);
        Object.keys(d.poziomy).forEach(function (p) { Object.keys(d.rodzaje).forEach(function (r) {
          T.generuj({ id: id, rodzaje: [r], poziom: +p, liczba: 6 }).forEach(function (t) { ok(!/\p{Extended_Pictographic}/u.test(String(t.polecenie || '')), id + ' ' + r + ': ' + t.polecenie); });
        }); });
      });
    });

    test('zegar 24-godzinny: po południu +12, z elektronicznego na tarczę −12', function () {
      wiele('zegar', 3, 'zegar-doba', 60).forEach(function (t) {
        if (t.wariant === 'na24') {
          rowne(t.pola[0].odp, t.H);
          ok((t.H >= 13 && t.H <= 21) || (t.H >= 6 && t.H <= 11), 'godzina ' + t.H);
          rowne(t.h, t.H > 12 ? t.H - 12 : t.H);
          var pora = t.H < 12 ? 'rano' : t.H < 18 ? 'po południu' : 'wieczór';
          ok(t.polecenie.indexOf('Jest ' + pora + '.') >= 0 && /zegara poniżej/.test(t.polecenie), t.polecenie);
          t.temat = 'zegar'; ok(T.karta(t, 0).querySelector('.tm-pora').textContent.indexOf(pora) >= 0, 'pora dnia pod tarczą');
        } else ok(false, 'bez zadań „zegar elektroniczny → tarcza” (usunięte 06.12.2026): ' + t.polecenie);
      });
    });

    test('upływ czasu: trwanie i koniec się zgadzają, poziom 1 – pełne godziny, koniec do 21:00', function () {
      [1, 2, 3, 4, 5].forEach(function (poz) {
        wiele('zegar', poz, 'zegar-uplyw').forEach(function (t) {
          rowne(t.E - t.S, t.d);
          ok(t.d > 0 && t.d <= 180, 'trwanie ' + t.d);
          ok(t.E <= 21 * 60, 'koniec ' + t.E);
          if (poz === 1) ok(t.d % 60 === 0 && t.S % 60 === 0, 'poziom 1: pełne godziny');
          if (t.wariant === 'ile') rowne([t.pola[0].odp, t.pola[1].odp], [Math.floor(t.d / 60), t.d % 60]);
          else rowne([t.pola[0].odp, t.pola[1].odp], [Math.floor(t.E / 60), t.E % 60]);
        });
      });
    });

    test('wskazówki: długa przez 12 przesuwa krótką (7:55 → 8:00, 8:05 → 7:55, 12:55 → 1:00)', function () {
      rowne(Z.przesun({}, 'm', 7, 0, 55), { h: 8, m: 0 });
      rowne(Z.przesun({}, 'm', 8, 55, 5), { h: 7, m: 55 });
      rowne(Z.przesun({}, 'm', 12, 0, 55), { h: 1, m: 0 });
      rowne(Z.przesun({}, 'm', 1, 55, 0), { h: 12, m: 55 });
      rowne(Z.przesun({}, 'm', 7, 35, 30), { h: 7, m: 35 });
      rowne(Z.katH(7, 30), 225);
      rowne(Z.katM(45), 270);
    });

    test('karta: odczyt ma 2 okienka, ustawianie – tarczę bez okienek i 4 przyciski', function () {
      // rodzaje z tarczą wprost – zamiana jednostek i rozkład jazdy (js/podstawa.js) mają inne karty, sprawdza je tests-podstawa.js
      var s = Session.nowa('Test', ustTematu('zegar', { rodzaje: ['zegar-odczyt', 'zegar-ustaw', 'zegar-doba', 'zegar-uplyw'], liczba: 12 }));
      s.zadania.forEach(function (t, i) {
        var k = Zagadki.karta(t, i);
        ok(k.classList.contains('tm-karta'), 'klasa karty');
        ok(k.querySelector('.btn-podp'), 'przycisk podpowiedzi');
        if (t.rodzaj === 'zegar-ustaw') {
          rowne(k.querySelectorAll('input.odp').length, 0);
          ok(k.querySelector('svg.tm-tarcza-ustaw'), 'tarcza do przesuwania');
          rowne(k.querySelectorAll('.tm-zm').length, 4);
          ok(k.querySelector('.tm-tarcza-ustaw').classList.contains('tm-nieruszone'), 'wskazówki jeszcze nieruszone');
        } else {
          rowne(k.querySelectorAll('input.odp').length, 2);
          rowne([].map.call(k.querySelectorAll('input.odp'), function (x) { return x.dataset.pole; }), ['0', '1']);
        }
      });
    });

    test('sesja zegara: punkty, złe pole na czerwono, wynik w historii bez tablicy', function () {
      var s = Session.nowa('Test', ustTematu('zegar', { rodzaje: ['zegar-ustaw', 'zegar-odczyt'], liczba: 6 }));
      rowne(s.temat, 'zegar');
      rowne(s.zadania.length, 6);
      ok(s.zadania.every(function (t) { return t.zagadka && t.temat === 'zegar'; }), 'zadania jak zagadki');
      s.zadania.forEach(function (t, i) { rozwiaz(s, i); });
      var t0 = s.zadania[0];
      Session.ustawPole(s, 0, 1, (t0.pola[1].odp + 7) % 60);
      var w = Session.sprawdz(s);
      rowne(w.zle, [0]);
      ok(t0.pola[1].zle && t0.pola[0].dobre, 'minuty złe, godzina dobra');
      Session.ustawPole(s, 0, 1, t0.pola[1].odp);
      w = Session.sprawdz(s);
      ok(w.koniec, 'koniec po poprawce');
      var wynik = Session.wynik(s);
      rowne(wynik.temat, 'zegar');
      rowne(wynik.tablica, null);
      rowne(wynik.standard, false);
      rowne(wynik.max, 6);
      rowne(wynik.punkty, 5);
      ok(/^Zegar: /.test(wynik.zakresy), wynik.zakresy);
      ok(wynik.zadania.every(function (z) { return /^zegar-/.test(z.zg); }), 'rodzaj w historii');
      var p = Postepy.podsumowanie(wynik, null, null);
      ok(p.cwiczyc.length === 1 && /: /.test(p.cwiczyc[0]), 'co poćwiczyć: ' + JSON.stringify(p.cwiczyc));
      var kopia = JSON.parse(JSON.stringify(s));
      rowne(kopia.zadania[0].pola[0].odp, t0.pola[0].odp, 'stan przeżywa zapis JSON');
    });

    test('podpowiedzi zegara: kroki z rysunkiem dla każdego rodzaju i poziomu', function () {
      [1, 3, 5].forEach(function (poz) {
        var s = Session.nowa('Test', ustTematu('zegar', { poziom: poz, liczba: 12 }));
        s.zadania.forEach(function (t, nr) {
          var hp = Zagadki.podpowiedz(s, nr);
          ok(hp.kroki.length >= 3, t.rodzaj + ': krótka podpowiedź');
          ok(hp.metoda && hp.metoda.nazwa && hp.metoda.krotko, 'metoda');
          rowne(hp.temat, 'zegar');
          hp.kroki.forEach(function (k) {
            ok(k.tekst && k.tekst.indexOf('undefined') < 0 && k.tekst.indexOf('NaN') < 0, t.rodzaj + ': ' + k.tekst);
            if (k.rys) ok(PodpRysuj.svg(k.rys).indexOf('<svg') === 0, 'rysunek');
          });
        });
      });
    });

    // ------------------------------------------------------------------
    grupa('Tematy: 💰 pieniądze (js/pieniadze.js)');

    test('zapis kwot i czytanie na głos', function () {
      rowne(P.kw(340), '3 zł 40 gr');
      rowne(P.kw(300), '3 zł');
      rowne(P.kw(40), '40 gr');
      rowne(P.kwMowa(340), '3 złote 40 groszy');
      rowne(P.kwMowa(101), '1 złoty 1 grosz');
      rowne(P.kwMowa(500), '5 złotych');
      rowne(P.kwMowa(2202), '22 złote 2 grosze');
      rowne(P.napis(20), '20 gr');
      rowne(P.napis(5000), '50 zł');
    });

    test('rozkład kwoty i płacenie z portfela (najmniej monet)', function () {
      rowne(P.rozklad(1885), [1000, 500, 200, 100, 50, 20, 10, 5]);
      rowne(P.rozklad(3, [5, 2]), null);
      var pf = [500, 200, 200, 100, 50, 20];
      var w = P.zaplac(pf, 750);
      rowne(w.map(function (i) { return pf[i]; }), [500, 200, 50]);
      rowne(P.zaplac(pf, 1), null);
    });

    test('generator: kwoty w zakresie poziomu, bez groszy na poziomach 1–2', function () {
      [1, 2, 3, 4].forEach(function (poz) {
        var cfg = P.POZIOMY[poz];
        Object.keys(T.def('pieniadze').rodzaje).forEach(function (r) {
          wiele('pieniadze', poz, r, 30).forEach(function (t) {
            t.pola.forEach(function (p) { ok(Number.isInteger(p.odp) && p.odp >= 0, r + ' odp ' + p.odp); });
            if (r !== 'pien-placenie') t.pola.forEach(function (p) { ok(p.odp <= 999, r + ': odpowiedź mieści się w 3 cyfrach (' + p.odp + ')'); });
            if (r === 'pien-policz') {
              rowne(t.monety.reduce(function (a, v) { return a + v; }, 0), t.suma);
              ok(t.suma <= cfg.max, 'suma ' + t.suma);
              rowne(t.pola.length, cfg.gr ? 2 : 1);
              if (!cfg.gr) ok(t.monety.every(function (v) { return v >= 100; }), 'bez groszy');
              else ok(t.monety.some(function (v) { return v < 100; }) && t.monety.some(function (v) { return v >= 100; }), 'złote i grosze');
              rowne(t.pola[0].odp * 100 + (t.pola[1] ? t.pola[1].odp : 0), t.suma);
            }
            if (r === 'pien-zamiana') {
              if (t.wariant === 'na-gr') rowne(t.pola[0].odp, t.A);
              else if (t.wariant === 'na-zl') rowne([t.pola[0].odp, t.pola[1].odp], [Math.floor(t.A / 100), t.A % 100]);
              else { ok(!cfg.gr, 'rozmienianie bez groszy'); rowne(t.pola[0].odp * t.c, t.B); ok(t.pola[0].odp >= 2 && t.pola[0].odp <= 20, 'ile ' + t.pola[0].odp); }
            }
            if (r === 'pien-placenie') {
              ok(t.rozw && t.rozw.length, 'da się zapłacić');
              rowne(t.rozw.reduce(function (a, i) { return a + t.portfel[i]; }, 0), t.cena);
              ok(t.portfel.length <= 9, 'portfel ' + t.portfel.length);
              ok(t.portfel.reduce(function (a, v) { return a + v; }, 0) > t.cena, 'w portfelu jest więcej niż cena');
              if (!cfg.gr) ok(t.cena % 100 === 0, 'bez groszy');
            }
            if (r === 'pien-reszta') {
              ok(t.placi > t.cena, 'płaci więcej');
              rowne(t.pola[0].odp * 100 + (t.pola[1] ? t.pola[1].odp : 0), t.placi - t.cena);
              if (!cfg.gr) ok(t.cena % 100 === 0, 'bez groszy');
            }
            if (r === 'pien-zakupy') {
              rowne(t.wyb.reduce(function (a, i) { return a + t.cennik[i][2]; }, 0), t.suma);
              ok(t.suma <= cfg.max, 'suma ' + t.suma);
              t.wyb.forEach(function (i) { ok(t.polecenie.indexOf(T.def('pieniadze') && P.PRODUKTY.filter(function (p) { return p[1] === t.cennik[i][1]; })[0][2]) >= 0, 'nazwa w poleceniu'); });
            }
          });
        });
      });
    });

    test('płacenie: wybrane monety → suma w polu; dobra suma = punkt', function () {
      var s = Session.nowa('Test', ustTematu('pieniadze', { rodzaje: ['pien-placenie'], poziom: 3, liczba: 6 }));
      s.zadania.forEach(function (t, nr) {
        t.wybrane = t.rozw.slice();
        Session.ustawPole(s, nr, 0, t.rozw.reduce(function (a, i) { return a + t.portfel[i]; }, 0));
      });
      var t0 = s.zadania[0];
      Session.ustawPole(s, 0, 0, t0.cena + 10);
      var w = Session.sprawdz(s);
      rowne(w.zle, [0]);
      ok(t0.pola[0].zle, 'zła suma');
      Session.ustawPole(s, 0, 0, t0.cena);
      ok(Session.sprawdz(s).koniec, 'koniec');
      var k = Zagadki.karta(t0, 0);
      rowne(k.querySelectorAll('.tm-portfel [data-idx]').length, t0.portfel.length);
      rowne(k.querySelectorAll('.tm-portfel .wybrana').length, t0.rozw.length, 'w aplikacji widać wybrane monety');
      var kont = document.createElement('div');
      Druk.zbuduj(kont, Druk.zSesji(s), { klucz: false });
      rowne(kont.querySelectorAll('.tm-portfel .wybrana').length, 0, 'wydruk z sesji: bez monet wybranych przez dziecko');
    });

    test('karty pieniędzy: okienka zł / gr, cennik, portfel', function () {
      [1, 4].forEach(function (poz) {
        var s = Session.nowa('Test', ustTematu('pieniadze', { poziom: poz, liczba: 10 }));
        s.zadania.forEach(function (t, i) {
          var k = Zagadki.karta(t, i);
          var okienka = k.querySelectorAll('input.odp').length;
          if (t.rodzaj === 'pien-placenie') rowne(okienka, 0);
          else rowne(okienka, t.pola.length, t.rodzaj);
          if (t.rodzaj === 'pien-zakupy') rowne(k.querySelectorAll('.tm-cennik-poz').length, 4);
          if (t.rodzaj === 'pien-policz') rowne(k.querySelectorAll('.tm-pien').length, t.monety.length);
        });
      });
    });

    test('pieniądze: prawdziwe ceny; zakupy zaznaczone w cenniku, na poziomie trudnym nie', function () {
      [1, 2, 3, 4, 5].forEach(function (poz) {
        wiele('pieniadze', poz, 'pien-zakupy', 40).forEach(function (t) {
          t.cennik.forEach(function (p) { var z = P.CENY[p[1]]; ok(p[2] >= z[0] && p[2] <= z[1], p[1] + ' za ' + P.kw(p[2])); });
          ok(t.suma <= P.POZIOMY[Math.min(poz, 4)].max, 'suma ' + t.suma);
        });
        Session.nowa('Test', ustTematu('pieniadze', { rodzaje: ['pien-zakupy'], poziom: poz, liczba: 6 })).zadania.forEach(function (t, i) {
          var k = Zagadki.karta(t, i);
          rowne(k.querySelectorAll('.tm-cennik-poz').length, poz === 5 ? 5 : 4, 'poziom ' + poz);
          rowne(k.querySelectorAll('.tm-cennik-kup').length, poz === 5 ? 0 : t.wyb.length, 'zaznaczone – poziom ' + poz);
        });
        wiele('pieniadze', poz, 'pien-reszta', 40).forEach(function (t) {
          var z = P.CENY[t.produkt[1]]; ok(t.cena >= z[0] && t.cena <= z[1], t.produkt[1] + ' za ' + P.kw(t.cena));
        });
      });
    });

    test('podpowiedzi pieniędzy: kroki z rysunkiem, bez „undefined”', function () {
      [1, 2, 3, 4].forEach(function (poz) {
        var s = Session.nowa('Test', ustTematu('pieniadze', { poziom: poz, liczba: 10 }));
        s.zadania.forEach(function (t, nr) {
          var hp = Zagadki.podpowiedz(s, nr);
          ok(hp.kroki.length >= 2, t.rodzaj);
          hp.kroki.forEach(function (k) {
            ok(k.tekst.indexOf('undefined') < 0 && k.tekst.indexOf('NaN') < 0, t.rodzaj + ': ' + k.tekst);
            k.zapis.forEach(function (z) { ok(z.indexOf('undefined') < 0 && z.indexOf('NaN') < 0, z); });
            if (k.rys) ok(PodpRysuj.svg(k.rys).indexOf('<svg') === 0, 'rysunek');
          });
        });
      });
    });

    // ------------------------------------------------------------------ wspólne sprawdzenia dla kolejnych tematów
    function bezBledow(s, co) { ok(String(s).indexOf('undefined') < 0 && String(s).indexOf('NaN') < 0, (co || '') + ': ' + s); }
    function podpowiedziIKarty(id, poziomy) {
      poziomy.forEach(function (poz) {
        var s = Session.nowa('Test', ustTematu(id, { poziom: poz, liczba: 10 }));
        rowne(s.zadania.length, 10, id + ' poziom ' + poz + ': 10 zadań');
        s.zadania.forEach(function (t, nr) {
          bezBledow(t.polecenie, t.rodzaj); bezBledow(t.mowa, t.rodzaj);
          var k = Zagadki.karta(t, nr);
          rowne(k.querySelectorAll('input.odp').length + (k.querySelector('.tm-opcja') ? 1 : 0), t.pola.length, t.rodzaj + ': okienka i opcje = pola');
          bezBledow(k.textContent, t.rodzaj + ' karta');
          bezBledow(T.odpowiedzTekst(t), t.rodzaj + ' odpowiedź');
          var hp = Zagadki.podpowiedz(s, nr);
          ok(hp.kroki.length >= 2, t.rodzaj + ': kroki');
          ok(hp.kroki.some(function (x) { return x.rys; }), t.rodzaj + ': choć jeden rysunek');
          hp.kroki.forEach(function (x) {
            bezBledow(x.tekst, t.rodzaj);
            x.zapis.forEach(function (z) { bezBledow(z, t.rodzaj); });
            if (x.rys) ok(PodpRysuj.svg(x.rys).indexOf('<svg') === 0, 'rysunek ' + x.rys.typ);
          });
        });
        s.zadania.forEach(function (t, nr) { rozwiaz(s, nr); });
        ok(Session.sprawdz(s).koniec, id + ': wszystko dobrze – koniec');
        rowne(s.zadania.filter(function (t) { return t.punkty === 1; }).length, 10, id + ': punkt za każde zadanie');
      });
    }
    function wszystkie(id, poziom, f) {
      Object.keys(T.def(id).rodzaje).forEach(function (r) { wiele(id, poziom, r, 40).forEach(function (t) { f(t, r); }); });
    }
    function odpOk(t) { t.pola.forEach(function (p) { ok(p.odp === Math.round(p.odp) && p.odp >= 0 && p.odp <= 999, t.klucz + ': odpowiedź ' + p.odp); }); }

    // ------------------------------------------------------------------
    if (window.Miary) {
      grupa('Tematy: 📏 miary (js/miary.js)');
      var M = Miary;

      test('miary: odpowiedzi zgadzają się z rysunkiem i mieszczą w okienku', function () {
        [1, 2, 3].forEach(function (poz) {
          wszystkie('miary', poz, function (t, r) {
            if (['miary-km', 'miary-ml', 'miary-t'].indexOf(r) < 0) odpOk(t);   // km, l, t: „1 km = 1000 m” ma 4 cyfry – sprawdza tests-podstawa.js
            if (r === 'miary-linijka') {
              var mm = t.mmy ? t.pola[0].odp * 10 + t.pola[1].odp : t.pola[0].odp * 10;
              rowne(mm, t.dl, 'długość');
              ok(t.od + t.dl <= (t.mmy ? 140 : 150), 'mieści się na linijce');
              ok(poz !== 2 || t.od > 0, 'poziom 2: nie od zera');
              ok(poz !== 3 || t.dl % 10 > 0, 'poziom 3: z milimetrami');
            }
            if (r === 'miary-waga') {
              rowne(t.odw.reduce(function (a, v) { return a + v; }, 0), t.g, 'odważniki = masa');
              ok(t.odw.length <= 6, 'najwyżej 6 odważników');
              var g = poz === 1 ? t.pola[0].odp * 1000 : poz === 2 ? t.pola[0].odp * 1000 + t.pola[1].odp * 10 : t.pola[0].odp * 10 + t.pola[1].odp;
              rowne(g, t.g, 'odpowiedź = masa');
            }
            if (r === 'miary-pojemnosc' && t.wariant === 'razem') {
              var L = { '2': 2, '1': 1, 'p': 0.5, 'c': 0.25 };
              rowne(t.lista.reduce(function (a, v) { return a + L[v]; }, 0), t.pola[0].odp, 'litry razem');
            }
            if (r === 'miary-zamiana') {
              if (t.wariant === 'na-male') rowne(t.pola[0].odp, t.a * t.mn + t.b);
              if (t.wariant === 'na-duze') { rowne(t.pola[0].odp * t.mn + t.pola[1].odp, t.A); ok(t.pola[1].odp < t.mn, 'reszta mniejsza niż ' + t.mn); }
              if (t.wariant === 'na-duze1') rowne(t.pola[0].odp * t.mn, t.A);
            }
          });
        });
      });

      test('miary: formy słów i zapis jednostek', function () {
        rowne(M.mowa(1, 'kg'), '1 kilogram');
        rowne(M.mowa(3, 'cm'), '3 centymetry');
        rowne(M.mowa(5, 'l'), '5 litrów');
        rowne(M.dwie(3, 'm', 40, 'cm'), '3 m 40 cm');
        rowne(M.dwie(0, 'm', 40, 'cm'), '40 cm');
        rowne(M.napisMasy(2000), '2 kg');
        rowne(M.napisMasy(500), '50 dag');
        rowne(M.napisMasy(5), '5 g');
      });

      test('miary: karty, podpowiedzi z rysunkiem, punkty w sesji', function () { podpowiedziIKarty('miary', [1, 2, 3]); });

      test('miary: co jest cięższe – waga przechylona w stronę cięższego, znak zgadza się z masami', function () {
        var naMale = function (s, mn) {   // „1 kg 5 dag” → 105 (w mniejszej jednostce)
          var c = s.split(' '), w = 0;
          for (var j = 0; j < c.length; j += 2) w += +c[j] * (mn > 1 && (c[j + 1] === 'kg' || (mn === 10 && c[j + 1] === 'dag')) ? mn : 1);
          return w;
        };
        var warianty = {};
        [1, 2, 3].forEach(function (poz) {
          wiele('miary', poz, 'miary-ciezsze', 60).forEach(function (t) {
            warianty[t.wariant] = 1;
            if (t.wariant === 'szalki') {
              var l = t.lewa[2], p = t.prawa[2];
              ok(Math.max(l, p) >= 2 * Math.min(l, p), 'wyraźna różnica mas');
              rowne(t.przechyl, l > p ? -1 : 1, 'niżej jest cięższe');
              rowne(t.pola[0].odp, (l > p) !== t.lzej ? 0 : 1, t.polecenie + ' ' + t.opcje.join('/'));
            } else {
              rowne(naMale(t.lewaT, t.mn), t.a, t.lewaT); rowne(naMale(t.prawaT, t.mn), t.b, t.prawaT);
              rowne(t.pola[0].odp, t.a < t.b ? 0 : t.a === t.b ? 1 : 2, t.lewaT + ' ? ' + t.prawaT);
            }
          });
          var s = Session.nowa('Test', ustTematu('miary', { rodzaje: ['miary-ciezsze'], poziom: poz, liczba: 10 }));
          s.zadania.forEach(function (t, nr) {
            var k = Zagadki.karta(t, nr);
            rowne(k.querySelectorAll('.tm-opcja').length, t.wariant === 'szalki' ? 2 : 3, 'opcje');
            bezBledow(k.textContent, 'karta'); bezBledow(T.odpowiedzTekst(t), 'odpowiedź');
            Zagadki.podpowiedz(s, nr).kroki.forEach(function (x) { bezBledow(x.tekst, 'podpowiedź'); });
          });
        });
        ok(warianty.szalki && warianty.znak, 'oba warianty');
      });

      test('miary: dzbanek większy od butelek, puste butelki przy napełnianiu', function () {
        var r12 = M.naczynia({ lista: ['d:12', '2', '2'], puste: true }), r2 = M.naczynia({ lista: ['d:2', '2'] });
        ok(r12.h > r2.h + 40, 'dzbanek 12 l wyraźnie wyższy');
        rowne((r12.svg.match(/#7fb7ea/g) || []).length, 1, 'woda tylko w dzbanku');
        ok(r12.svg.indexOf('#f2a33a') < 0, 'bez pomarańczowego soku');
      });
    }

    // ------------------------------------------------------------------
    if (window.Kalendarz) {
      grupa('Tematy: 📅 kalendarz (js/kalendarz.js)');
      var K = Kalendarz;

      test('kalendarz: liczby rzymskie, dni tygodnia i długość miesięcy (2027)', function () {
        rowne([1, 4, 5, 8, 9, 10, 12].map(K.rz), ['I', 'IV', 'V', 'VIII', 'IX', 'X', 'XII']);
        rowne(K.rozklad(8), '5 + 1 + 1 + 1');
        rowne(K.rozklad(9), '10 − 1');
        rowne(K.rozklad(4), '5 − 1');
        rowne(K.rozklad(12), '10 + 1 + 1');
        rowne(K.dzienTyg(0, 1), 4, '1 stycznia 2027 to piątek');
        rowne(K.dzienTyg(11, 24), 4, '24 grudnia 2027 to piątek');
        rowne(K.dniMiesiaca(1), 28);
        rowne(K.dniMiesiaca(3), 30);
        rowne(K.dniMiesiaca(7), 31);
      });

      test('kalendarz: dobre odpowiedzi w generatorach, opcje bez powtórzeń', function () {
        [1, 2, 3].forEach(function (poz) {
          wszystkie('kalendarz', poz, function (t, r) {
            odpOk(t);
            if (t.opcje) {
              ok(t.pola[0].odp < t.opcje.length, 'numer opcji');
              rowne(t.opcje.filter(function (o, i) { return t.opcje.indexOf(o) === i; }).length, t.opcje.length, 'opcje bez powtórzeń');
            }
            if (r === 'kal-dni') {
              rowne(t.pola[0].odp, ((t.start + t.n) % 7 + 7) % 7);
              ok(Math.abs(t.n) <= { 1: 2, 2: 7, 3: 20 }[poz], 'zakres dni');
            }
            if (r === 'kal-rzymskie') {
              if (t.wariant === 'na-arab') ok(t.n <= { 1: 5, 2: 10, 3: 12 }[poz], 'zakres liczb');
              if (t.wariant === 'na-rzym') rowne(t.opcje[t.pola[0].odp], K.rz(t.n));
              if (t.wariant === 'data') ok(t.data.indexOf(' ' + K.rz(t.m + 1) + ' ') > 0 && t.data.indexOf('.') < 0, t.data + ' – bez kropek przy rzymskim miesiącu');
            }
            if (r === 'kal-kartka') {
              if (t.wariant === 'dzien') rowne(t.pola[0].odp, K.dzienTyg(t.m, t.d));
              if (t.wariant === 'po') ok(t.pola[0].odp <= K.dniMiesiaca(t.m), 'data w tym miesiącu');
              if (t.wariant === 'ile') ok(t.pola[0].odp === 4 || t.pola[0].odp === 5, 'ile dni tygodnia: 4 albo 5');
            }
          });
        });
      });

      test('kalendarz: wybór opcji – zaznaczenie, zła odpowiedź, klucz i czysty wydruk', function () {
        var s = Session.nowa('Test', ustTematu('kalendarz', { rodzaje: ['kal-dni'], poziom: 2, liczba: 6 }));
        var t0 = s.zadania[0], dobra = t0.pola[0].odp, zla = (dobra + 1) % 7;
        var k = Zagadki.karta(t0, 0);
        rowne(k.querySelectorAll('.tm-opcja').length, 7);
        rowne(k.querySelectorAll('button.tm-opcja').length, 0, 'opcje to nie <button> – zostają na wydruku');
        Session.ustawPole(s, 0, 0, String(zla));
        T.odswiez(k, t0);
        rowne([].map.call(k.querySelectorAll('.tm-opcja.wybrana'), function (b) { return +b.dataset.wartosc; }), [zla]);
        s.zadania.forEach(function (t, nr) { if (nr) rozwiaz(s, nr); });
        var w = Session.sprawdz(s);
        rowne(w.zle, [0]);
        T.odswiez(k, t0);
        ok(k.querySelector('.tm-opcja.tm-zla'), 'zła opcja na czerwono');
        Session.ustawPole(s, 0, 0, String(dobra));
        ok(Session.sprawdz(s).koniec, 'koniec');
        T.odswiez(k, t0);
        ok(k.querySelector('.tm-opcja.wybrana').dataset.wartosc === String(dobra) && k.querySelector('.tm-opcja.tm-zablokowana'), 'dobra zaznaczona i zablokowana');
        var kont = document.createElement('div');
        Druk.zbuduj(kont, Druk.zSesji(s), { klucz: true });
        var kartki = kont.querySelectorAll('.kartka');
        rowne(kartki[0].querySelectorAll('.tm-opcja.wybrana').length, 0, 'kartka ucznia bez zaznaczeń');
        rowne(kartki[0].querySelectorAll('.tm-opcja').length, 6 * 7, 'opcje na kartce');
        rowne(kont.querySelector('.kartka-klucz').querySelectorAll('.tm-karta .tm-opcja.wybrana').length, 6, 'klucz: po jednej zaznaczonej');
      });

      test('kalendarz: karty, podpowiedzi z rysunkiem, punkty w sesji', function () { podpowiedziIKarty('kalendarz', [1, 2, 3]); });
    }

    // ------------------------------------------------------------------
    if (window.DwaKroki) {
      grupa('Tematy: 👣 zadania na dwa kroki (js/dwakroki.js)');

      function policz(dz) {
        var m = dz.split(' '), a = +m[0], b = +m[2];
        return m[1] === '+' ? a + b : m[1] === '−' ? a - b : m[1] === '×' ? a * b : a / b;
      }

      test('dwa kroki: działania dają podane wyniki, liczby w zakresie, pomoc na poziomie 1', function () {
        [1, 2, 3].forEach(function (poz) {
          var maks = { 1: 20, 2: 50, 3: 100 }[poz];
          wszystkie('dwakroki', poz, function (t) {
            odpOk(t);
            rowne(policz(t.dz1), t.w1, t.dz1);
            rowne(policz(t.dz2), t.odp, t.dz2);
            ok(t.dz2.indexOf(String(t.w1)) >= 0, 'krok 2 korzysta z wyniku kroku 1: ' + t.dz1 + ' / ' + t.dz2);
            ok(t.odp >= 0 && t.odp <= maks && t.w1 > 0 && t.w1 <= maks, 'zakres ' + maks + ': ' + t.dz1 + ', ' + t.dz2);
            rowne(t.pola.length, poz === 1 ? 2 : 1);
            if (poz === 1) rowne(t.pola[0].odp, t.w1);
            rowne(t.pola[t.pola.length - 1].odp, t.odp);
            bezBledow(t.polecenie + t.mowa + t.pyt1);
            ok(!/ zł(\W|$)/.test(t.mowa), 'mowa bez skrótu zł: ' + t.mowa);
          });
        });
      });

      test('dwa kroki: odmiana w treści', function () {
        var t = wiele('dwakroki', 2, 'dk-zmiana', 200).filter(function (x) { return x.ikona === '🚌'; })[0];
        ok(t, 'jest zadanie z autobusem');
        ok(/jechał[aoy] \d+ osób?|jechały \d+ osoby|jechała 1 osoba/.test(t.polecenie), t.polecenie);
      });

      test('dwa kroki: odpowiedź pełnym zdaniem, słowa odmieniane według liczby', function () {
        [1, 2].forEach(function (poz) {
          wszystkie('dwakroki', poz, function (t) {
            t.temat = 'dwakroki';
            var k = T.karta(t, 0), zd = k.querySelectorAll('.tm-dk-zdanie');
            rowne(zd.length, t.pola.length, 'zdań = okienek');
            Array.prototype.forEach.call(zd, function (z) { ok(z.querySelector('input.odp') && z.textContent.trim().length > 5, 'zdanie z okienkiem: ' + z.textContent); });
            T.klucz(k, t);
            Array.prototype.forEach.call(k.querySelectorAll('.tm-odm'), function (sp) {
              var f = sp.dataset.f.split('|'), v = t.pola[+sp.dataset.pole].odp, fo = Odmiana.forma(v);
              rowne(sp.textContent, f[fo === 1 ? 0 : fo === 2 ? 1 : 2], 'forma dla ' + v);
            });
          });
        });
        var t = DwaKroki.GEN['dk-porownaj'](T.ustawienia('dwakroki', { poziom: 2 }));
        t.temat = 'dwakroki';
        var k = T.karta(t, 0), sp = k.querySelector('.tm-odm');
        t.pola[0].w = 3; DwaKroki.odmien(k, t, false); rowne(sp.textContent, sp.dataset.f.split('|')[1], '3 → forma 2');
        t.pola[0].w = null; DwaKroki.odmien(k, t, false); rowne(sp.textContent, sp.dataset.f.split('|')[2], 'puste → forma 5');
      });

      test('dwa kroki: karty, podpowiedzi z rysunkiem, punkty w sesji', function () { podpowiedziIKarty('dwakroki', [1, 2, 3]); });
    }

    // ------------------------------------------------------------------
    if (window.Tysiac) {
      grupa('Tematy: 💯 liczby do 1000 (js/tysiac.js)');
      var LT = Tysiac;

      test('liczby do 1000: rozkład, opis słowny, zakresy poziomów', function () {
        rowne([LT.S(347), LT.D(347), LT.J(347)], [3, 4, 7]);
        rowne(LT.opis(305), '3 setki, 5 jedności');
        rowne(LT.opis(450), '4 setki, 5 dziesiątek');
        [1, 2, 3].forEach(function (poz) {
          wszystkie('tysiac', poz, function (t, r) {
            odpOk(t);
            if (r === 't-klocki') { ok(t.wariant !== 'ile', 'bez zadań „Jaka to liczba?” z klockami (wyłączone 06.12.2026)'); ok(poz !== 1 || t.n % 100 === 0, 'poziom 1: pełne setki'); ok(poz !== 2 || t.n % 10 === 0, 'poziom 2: pełne dziesiątki'); }
            if (r === 't-klocki' && t.wariant === 'rozloz') rowne(t.pola[0].odp * 100 + t.pola[1].odp * 10 + t.pola[2].odp, t.n);
            if (r === 't-porownaj') rowne(['<', '=', '>'][t.pola[0].odp], t.a < t.b ? '<' : t.a === t.b ? '=' : '>', t.lewa + ' ? ' + t.prawa);
            if (r === 't-os') { ok(t.cel > t.od && t.cel < t.od + 10 * t.krok, 'cel na osi'); rowne((t.cel - t.od) % t.krok, 0, 'cel na kresce'); }
            if (r === 't-rachunki') rowne(t.pola[0].odp, t.z === '+' ? t.a + t.b : t.a - t.b);
          });
        });
      });

      test('liczby do 1000: znak w luce – wybrany, w kluczu, pusty na wydruku', function () {
        var s = Session.nowa('Test', ustTematu('tysiac', { rodzaje: ['t-porownaj'], poziom: 3, liczba: 6 }));
        var t0 = s.zadania[0], k = Zagadki.karta(t0, 0);
        rowne(k.querySelector('.tm-ty-luka').textContent, '?');
        Session.ustawPole(s, 0, 0, String(t0.pola[0].odp));
        T.odswiez(k, t0);
        rowne(k.querySelector('.tm-ty-luka').textContent, ['<', '=', '>'][t0.pola[0].odp]);
        s.zadania.forEach(function (t, nr) { rozwiaz(s, nr); });
        Session.sprawdz(s);
        var kont = document.createElement('div');
        Druk.zbuduj(kont, Druk.zSesji(s), { klucz: true });
        ok([].every.call(kont.querySelector('.kartka').querySelectorAll('.tm-ty-luka'), function (l) { return l.textContent === '?'; }), 'kartka ucznia: same „?”');
        ok([].every.call(kont.querySelector('.kartka-klucz').querySelectorAll('.tm-karta .tm-ty-luka'), function (l) { return /[<=>]/.test(l.textContent); }), 'klucz: znaki');
      });

      test('liczby do 1000: karty, podpowiedzi z rysunkiem, punkty w sesji', function () { podpowiedziIKarty('tysiac', [1, 2, 3]); });
    }

    // ------------------------------------------------------------------
    if (window.Kolejnosc) {
      grupa('Tematy: ✖️ kolejność działań (js/kolejnosc.js)');
      var KO = Kolejnosc;
      function wynik(tk) { var k = KO.kroki(tk); return k[k.length - 1].wynik; }

      test('kolejność: nawiasy, potem × i :, potem + i − od lewej', function () {
        rowne(wynik([2, '+', 3, '×', 4]), 14);
        rowne(wynik(['(', 2, '+', 3, ')', '×', 4]), 20);
        rowne(wynik([20, '−', 12, ':', 3]), 16);
        rowne(wynik([10, '−', 4, '+', 3]), 9, 'od lewej');
        rowne(wynik([4, '×', 5, '+', 3, '×', 2]), 26);
        rowne(wynik(['(', 7, '−', 3, ')', '×', '(', 2, '+', 4, ')']), 24);
        rowne(wynik([30, '−', '(', 2, '×', 5, '+', 4, ')']), 16, 'w nawiasie też kolejność');
        rowne(KO.kroki(['(', 7, '−', 3, ')', '×', '(', 2, '+', 4, ')'])[0].dz, '7 − 3', 'najpierw lewy nawias');
        rowne(KO.tekst(['(', 2, '+', 3, ')', '×', 4]), '(2 + 3) × 4');
      });

      test('kolejność: zadania w zakresie, tabliczka do 10, dzielenie bez reszty', function () {
        [1, 2, 3].forEach(function (poz) {
          var maks = poz === 1 ? 50 : 100;
          wszystkie('kolejnosc', poz, function (t, r) {
            odpOk(t);
            rowne(t.kroki.length, poz === 3 ? 3 : 2, 'liczba działań');
            t.kroki.forEach(function (s) {
              ok(s.wynik >= 0 && s.wynik <= maks && s.wynik === Math.floor(s.wynik), s.dz + ' = ' + s.wynik);
              if (s.z === '×') ok(s.a <= 10 && s.b <= 10, 'tabliczka: ' + s.dz);
            });
            if (r === 'k-najpierw') {
              ok(t.pola[0].odp >= 0, 'jest dobra opcja');
              rowne(t.opcje.filter(function (o, i) { return t.opcje.indexOf(o) === i; }).length, t.opcje.length, 'opcje różne');
            } else {
              rowne(t.pola[t.pola.length - 1].odp, t.kroki[t.kroki.length - 1].wynik);
              rowne(t.pola.length, poz === 1 ? 2 : 1);
              if (poz === 1) rowne(t.pola[0].odp, t.kroki[0].wynik);
            }
            if (r === 'k-nawiasy') ok(t.wyr.indexOf('(') >= 0, 'jest nawias');
            if (r === 'k-bez') ok(t.wyr.indexOf('(') < 0, 'bez nawiasu');
          });
        });
      });

      test('kolejność: karty, podpowiedzi z rysunkiem, punkty w sesji', function () { podpowiedziIKarty('kolejnosc', [1, 2, 3]); });
    }

    // ------------------------------------------------------------------
    if (window.Reszta) {
      grupa('Tematy: 🍪 dzielenie z resztą (js/reszta.js)');

      test('dzielenie z resztą: n = d × q + r, reszta mniejsza niż dzielnik, zakresy', function () {
        [1, 2, 3].forEach(function (poz) {
          var z = Reszta.ZAKRES[poz];
          wszystkie('reszta', poz, function (t, r) {
            odpOk(t);
            rowne(t.d * t.q + t.r, t.n, t.klucz);
            ok(t.r < t.d && t.d >= 2 && t.d <= z.d && t.n <= z.max && t.q <= 10, t.klucz);
            if (r === 'r-oblicz' || (r === 'r-tresc' && t.wariant !== 'lodki')) rowne([t.pola[0].odp, t.pola[1].odp], [t.q, t.r]);
            if (t.wariant === 'lodki') { rowne(t.pola[0].odp, t.q + 1); ok(t.r > 0, 'łódki: jest reszta'); }
            if (r === 'r-brakuje') rowne(t.pola[0].odp, t.n);
            if (r === 'r-tresc') ok(t.r > 0, 'zadanie z treścią ma resztę');
            ok(poz !== 1 || t.r > 0, 'poziom 1: zawsze z resztą');
          });
        });
      });

      test('dzielenie z resztą: karty, podpowiedzi z rysunkiem, punkty w sesji', function () { podpowiedziIKarty('reszta', [1, 2, 3]); });
    }

    // ------------------------------------------------------------------
    if (window.Wazenie) {
      grupa('Tematy: ⚖️ ważenie (js/wazenie.js)');
      var Wz = Wazenie;

      test('ważenie: masy w zakresie poziomu, odważniki z kompletu wystarczą, kąt wagi', function () {
        [1, 2, 3].forEach(function (poz) {
          wiele('wazenie', poz, 'waz-waga', 60).forEach(function (t) {
            odpOk(t);
            var maks = poz === 3 ? 100000 : 10000;
            ok(t.masa > 0 && t.masa <= maks, 'masa ' + t.masa);
            if (poz === 1) { ok(t.masa % 1000 === 0, 'pełne kg'); rowne(t.pola.length, 1); rowne(t.pola[0].odp * 1000, t.masa); }
            else { ok(t.masa % 1000 > 0 || poz === 3, 'z gramami'); rowne(t.pola[0].odp * 1000 + t.pola[1].odp, t.masa); }
            rowne(Wz.rozklad(t.masa, t.zest).reduce(function (a, v) { return a + v; }, 0), t.masa, 'da się zważyć');
            bezBledow(t.polecenie, 'polecenie');
          });
        });
        rowne(Wz.kat(5000, 5000), 0);
        ok(Wz.kat(5000, 0) < 0 && Wz.kat(5000, 7000) > 0, 'cięższa strona w dół');
        ok(Math.abs(Wz.kat(50000, 49999)) >= 3, 'mała różnica też widać');
        ok(Math.abs(Wz.kat(5000, 0)) <= 14, 'najwyżej 14°');
      });

      test('ważenie: odważniki na szalkę i z powrotem, okienka czekają na równowagę, bez wydruku', function () {
        var d = T.def('wazenie');
        ok(d.bezDruku, 'bez wydruku');
        rowne(T.ustawienia('wazenie', { liczba: 5 }).liczba, 5);
        rowne(T.ustawienia('wazenie', { liczba: 8 }).liczba, 3, 'liczba spoza listy → domyślna');
        var s = Session.nowa('Test', ustTematu('wazenie', { poziom: 2, liczba: 3 }));
        rowne(s.zadania.length, 3);
        var t = s.zadania[0], k = Zagadki.karta(t, 0);
        ok(k.querySelectorAll('.wz-odw').length === t.zest.length, 'taca z odważnikami');
        ok([].every.call(k.querySelectorAll('input.tm-pole'), function (i) { return i.disabled; }), 'okienka zablokowane');
        (function () {
          Wz.rozklad(t.masa, t.zest).forEach(function (g) { d.klik({ target: k.querySelector('.wz-odw[data-g="' + g + '"]') }, t, k); });
          rowne(Wz.suma(t), t.masa);
          d.klik({ target: k.querySelector('.wz-odw[data-g="' + t.zest[t.zest.length - 1] + '"]') }, t, k);
          T.odswiez(k, t);
          ok(k.querySelector('.wz-odw-szalka [data-usun]'), 'odważniki widać na szalce');
          ok([].every.call(k.querySelectorAll('input.tm-pole'), function (i) { return i.disabled; }), 'za ciężko – dalej zablokowane');
          d.klik({ target: k.querySelector('.wz-odw-szalka [data-usun="' + t.zest[t.zest.length - 1] + '"]') }, t, k);
          T.odswiez(k, t);
          rowne(Wz.suma(t), t.masa, 'zdjęty odważnik');
          ok([].every.call(k.querySelectorAll('input.tm-pole'), function (i) { return !i.disabled; }), 'równowaga – okienka otwarte');
          ok(k.classList.contains('wz-rownowaga'), 'klasa równowagi');
        })();
        var hp = Zagadki.podpowiedz(s, 0);
        ok(hp.kroki.length >= 3 && hp.kroki.every(function (x) { return x.rys; }), 'podpowiedź z rysunkami');
        hp.kroki.forEach(function (x) { bezBledow(x.tekst, 'podpowiedź'); x.zapis.forEach(function (z) { bezBledow(z, 'zapis'); }); });
        bezBledow(T.odpowiedzTekst(t), 'odpowiedź');
      });

      test('ważenie: zadanie-żart WIEDZA – rzadko (0,1%), jedno, na końcu, szalka zawsze na dole, każda liczba dobra', function () {
        var d = T.def('wazenie'), szansa = Wz.SZANSA_ZARTU;
        rowne(szansa, 0.001, 'szansa 0,1%');
        rowne(T.ustawienia('wazenie', { rodzaje: ['waz-waga', 'waz-wiedza'] }).rodzaje, ['waz-waga'], 'niespodzianki nie da się wybrać');
        var f = document.createElement('form'); f.appendChild(document.createElement('div')).id = 'ostrzezenie-pula';
        T.zbudujFormularz(f);
        ok(!f.querySelector('input[value="waz-wiedza"]') && f.querySelector('input[value="waz-waga"]'), 'w formularzu tylko waga');
        Wz.SZANSA_ZARTU = 0;
        ok(Session.nowa('Test', ustTematu('wazenie', { liczba: 5 })).zadania.every(function (t) { return t.rodzaj === 'waz-waga'; }), 'bez losowania – same ważenia');
        Wz.SZANSA_ZARTU = 1;
        try {
        [3, 5].forEach(function (n) {
          var s = Session.nowa('Test', ustTematu('wazenie', { poziom: 1, liczba: n, rodzaje: ['waz-waga', 'waz-wiedza'] }));
          rowne(s.zadania.length, n);
          rowne(s.zadania.filter(function (t) { return t.rodzaj === 'waz-wiedza'; }).length, 1, 'jedna niespodzianka');
          rowne(s.zadania[n - 1].rodzaj, 'waz-wiedza', 'na końcu');
        });
        var s = Session.nowa('Test', ustTematu('wazenie', { poziom: 1, liczba: 3, rodzaje: ['waz-waga', 'waz-wiedza'] }));
        var t = s.zadania[2], k = Zagadki.karta(t, 2), kat0 = Wz.katZadania(t);
        ok(k.querySelector('.wz-waga-svg').innerHTML.indexOf('WIEDZA') >= 0, 'sześcian WIEDZA');
        ok(!k.querySelector('input.tm-pole').disabled, 'okienko od razu otwarte');
        for (var j = 0; j < 12; j++) d.klik({ target: k.querySelector('.wz-odw[data-g="5000"]') }, t, k);
        rowne(Wz.katZadania(t), kat0, 'szalka ani drgnie');
        ok(kat0 <= -14, 'najniżej, jak się da');
        ok(k.querySelector('.wz-zart-info').hidden, 'wyjaśnienie dopiero po sprawdzeniu');
        s.zadania.forEach(function (x, nr) { x.pola.forEach(function (p, pi) { Session.ustawPole(s, nr, pi, nr === 2 ? 123 : p.odp); }); });
        var w = Session.sprawdz(s);
        ok(w.koniec && t.rozwiazane, 'każda liczba dobra – ' + JSON.stringify(w));
        T.odswiez(k, t);
        ok(!k.querySelector('.wz-zart-info').hidden, 'wyjaśnienie widać');
        ok(Wz.ZART.indexOf('Sokrates') > 0 && Wz.ZART.indexOf('nie można zważyć') > 0, 'tekst żartu');
        Zagadki.podpowiedz(s, 2).kroki.forEach(function (x) { bezBledow(x.tekst, 'podpowiedź'); ok(x.rys, 'rysunek'); });
        } finally { Wz.SZANSA_ZARTU = szansa; }
      });
    }

    // ------------------------------------------------------------------
    if (window.Geometria) {
      grupa('Tematy: 📐 geometria (js/geometria.js)');
      var Ge = Geometria;

      test('geometria: odpowiedzi zgadzają się z rysunkiem na każdym poziomie', function () {
        [1, 2, 3].forEach(function (poz) {
          wszystkie('geometria', poz, function (t, r) {
            odpOk(t);
            if (r === 'g-figury' && t.liczenie) { rowne(poz, 3, 'liczenie tylko na poziomie 3'); rowne(t.ksz.filter(function (f) { return f.typ === t.cel; }).length, t.pola[0].odp, 'liczba figur'); ok(t.cel !== 'prostokat', 'bez pytania o prostokąty'); }
            if (r === 'g-figury' && !t.liczenie) rowne(['kolo', 'trojkat', 'kwadrat', 'prostokat'][t.pola[0].odp], t.ksz[0].typ);
            if (r === 'g-boki') {
              rowne(t.pola[0].odp, t.ksz[0].pkt.length, 'boki'); rowne(t.pola[1].odp, t.ksz[0].pkt.length, 'wierzchołki');
              ok(t.n <= 9 && t.n >= 3, 'mieści się w okienku');
              if (poz === 3) ok(!Ge.wypukly(t.ksz[0].pkt), 'poziom 3: figura wklęsła');
              else ok(Ge.wypukly(t.ksz[0].pkt), 'poziom ' + poz + ': figura wypukła');
            }
            if (r === 'g-linijka') {
              t.odc.forEach(function (o) {
                ok(o.od + o.d <= 12, 'odcinek mieści się na linijce'); rowne(o.x2 - o.x1, o.d * 40, 'długość na rysunku');
                ok(o.x1 >= 0 && o.x2 <= 560, 'odcinek na rysunku');
                ok(poz !== 1 || o.od === 0, 'poziom 1: od zera'); ok(poz !== 2 || o.od > 0, 'poziom 2: nie od zera');
              });
              rowne(t.odc.length, poz === 3 ? 2 : 1, 'liczba odcinków');
              if (poz === 3) rowne(t.pola[0].odp, t.razem ? t.odc[0].d + t.odc[1].d : Math.abs(t.odc[0].d - t.odc[1].d));
              else rowne(t.pola[0].odp, t.odc[0].d);
            }
            if (r === 'g-obwod') {
              var b = t.fig.boki, s = b.reduce(function (a, x) { return a + x; }, 0);
              rowne(b.length, t.fig.pkt.length, 'długość dla każdego boku');
              if (t.wariant === 'kwadOd') rowne(t.pola[0].odp * 4, s);
              else if (t.wariant === 'prostOd') { rowne(t.pola[0].odp, b[1]); ok(t.polecenie.indexOf(String(s)) > 0, 'obwód w poleceniu'); }
              else rowne(t.pola[0].odp, s, t.klucz);
              if (t.fig.typ === 'trojkat') { ok(b[0] < b[1] + b[2] && b[1] < b[0] + b[2] && b[2] < b[0] + b[1], 'trójkąt istnieje'); ok(poz >= 2 || !t.fig.kreski, 'poziom 1: wszystkie boki podpisane'); }
              if (poz === 1) ok(t.fig.et.every(function (e) { return e !== ''; }), 'poziom 1: wszystkie boki podpisane');
            }
            if (r === 'g-symetria') {
              var sym = t.sym;
              ok(sym.dane.length >= 3, 'obrazek ma kilka kratek');
              ok(sym.dane.every(function (i) { return !Ge.doDorysowania(sym, i); }), 'obrazek po jednej stronie osi');
              rowne(sym.cel, sym.dane.map(function (i) { return Ge.odbicie(sym, i); }).sort(function (a, b) { return a - b; }), 'cel = odbicie');
              ok(sym.cel.every(function (i) { return Ge.doDorysowania(sym, i); }), 'odbicie po drugiej stronie');
              rowne(Ge.odbicie(sym, Ge.odbicie(sym, sym.dane[0])), sym.dane[0], 'podwójne odbicie');
              ok(sym.os === 'pion' || poz === 3, 'oś pozioma tylko na poziomie 3');
            }
          });
        });
      });

      test('geometria: wielokąty bez płaskich rogów, trójkąt z boków', function () {
        for (var i = 0; i < 30; i++) [1, 2, 3].forEach(function (poz) { var p = Ge.wielokat(T.li(6, 9), poz); ok(p && Ge.dobryWielokat(p, poz === 3 ? 165 : 150) && (poz < 3) === Ge.wypukly(p), 'wielokąt poziom ' + poz); });
        ok(Ge.trojkat(2, 3, 9) === null, 'z takich boków nie ma trójkąta');
        var tr = Ge.trojkat(6, 5, 5);
        ok(Math.abs(Math.hypot(tr[2][0], tr[2][1]) - 5) < 1e-9 && Math.abs(Math.hypot(tr[2][0] - 6, tr[2][1]) - 5) < 1e-9, 'długości boków');
      });

      test('geometria: karty, podpowiedzi z rysunkiem, wynik w sesji', function () {
        [1, 2, 3].forEach(function (poz) {
          var s = Session.nowa('Test', ustTematu('geometria', { poziom: poz, liczba: 10 }));
          rowne(s.zadania.length, 10);
          s.zadania.forEach(function (t, nr) {
            bezBledow(t.polecenie, t.rodzaj); bezBledow(t.mowa, t.rodzaj);
            var k = Zagadki.karta(t, nr);
            var pola = k.querySelectorAll('input.odp').length + (k.querySelector('.tm-opcja') ? 1 : 0) + (k.querySelector('.geo-siatka') ? 1 : 0);
            rowne(pola, t.pola.length, t.rodzaj + ': okienka, opcje i kratki = pola');
            bezBledow(k.innerHTML, t.rodzaj + ' karta');
            bezBledow(T.odpowiedzTekst(t), t.rodzaj + ' odpowiedź');
            var hp = Zagadki.podpowiedz(s, nr);
            ok(hp.kroki.length >= 2, t.rodzaj + ': kroki');
            ok(hp.kroki.some(function (x) { return x.rys; }), t.rodzaj + ': rysunek');
            hp.kroki.forEach(function (x) {
              bezBledow(x.tekst, t.rodzaj); x.zapis.forEach(function (z) { bezBledow(z, t.rodzaj); });
              if (x.rys) { var svg = PodpRysuj.svg(x.rys); ok(svg.indexOf('<svg') === 0, 'rysunek'); bezBledow(svg, 'rysunek ' + t.rodzaj); }
            });
          });
          s.zadania.forEach(function (t, nr) { if (t.rodzaj === 'g-symetria') { t.zazn = t.sym.cel.slice(); Session.ustawPole(s, nr, 0, Ge.wartoscSymetrii(t)); } else rozwiaz(s, nr); });
          var w = Session.sprawdz(s);
          ok(w.koniec, 'poziom ' + poz + ': wszystko dobrze – koniec');
        });
      });

      test('geometria – symetria: klikanie kratek, zła odpowiedź do poprawy, potem dobra', function () {
        var d = T.def('geometria');
        var s = Session.nowa('Test', ustTematu('geometria', { poziom: 2, liczba: 6, rodzaje: ['g-symetria'] }));
        var t = s.zadania[0], k = Zagadki.karta(t, 0), kom = function (i) { return k.querySelector('.geo-kom[data-i="' + i + '"]'); };
        var klik = function (i) { d.klik({ target: kom(i) }, t, k); Session.ustawPole(s, 0, 0, Ge.wartoscSymetrii(t)); T.odswiez(k, t); };
        ok(!kom(t.sym.dane[0]).classList.contains('geo-klik'), 'niebieska kratka nie jest do klikania');
        rowne(k.querySelectorAll('.geo-klik').length, t.sym.w * t.sym.k / 2, 'do klikania – druga połowa');
        var zla = [].map.call(k.querySelectorAll('.geo-klik'), function (e) { return +e.dataset.i; }).filter(function (i) { return t.sym.cel.indexOf(i) < 0; })[0];
        klik(zla);
        ok(kom(zla).classList.contains('geo-wyb'), 'zamalowana');
        rowne(t.pola[0].w, 0, 'zła kratka – źle');
        klik(zla);
        rowne(t.pola[0].w, null, 'drugie dotknięcie zmazuje');
        t.sym.cel.slice(1).forEach(klik); klik(zla);
        s.zadania.forEach(function (x, nr) { if (nr) { x.zazn = x.sym.cel.slice(); Session.ustawPole(s, nr, 0, Ge.wartoscSymetrii(x)); } });
        var w = Session.sprawdz(s);
        ok(w.zle.indexOf(0) >= 0 && t.doPoprawy, 'zły obrazek – do poprawy');
        klik(zla); klik(t.sym.cel[0]);
        rowne(t.pola[0].w, 1, 'dokładne odbicie');
        w = Session.sprawdz(s);
        ok(t.rozwiazane && w.koniec, 'poprawione – koniec');
        T.odswiez(k, t);
        rowne(k.querySelectorAll('.geo-wyb').length, t.sym.cel.length, 'po rozwiązaniu widać obrazek');
        rowne(k.querySelectorAll('.geo-klik').length, 0, 'zablokowane');
      });

      test('geometria – linijka: przesunięta zostaje na miejscu, na kartce linijka pod każdym odcinkiem', function () {
        var s = Session.nowa('Test', ustTematu('geometria', { poziom: 3, liczba: 6, rodzaje: ['g-linijka'] }));
        var t = s.zadania[0], k = Zagadki.karta(t, 0);
        rowne(k.querySelectorAll('.geo-lin-ekran').length, 1, 'jedna linijka do przesuwania');
        rowne(k.querySelectorAll('.geo-lin.tm-druk').length, 2, 'na kartce dwie narysowane linijki');
        t.lin = { x: 40, y: 140 };
        T.odswiez(k, t);
        rowne(k.querySelector('.geo-lin-ekran').getAttribute('transform'), 'translate(40,140)');
        rowne(Zagadki.karta(t, 0).querySelector('.geo-lin-ekran').getAttribute('transform'), 'translate(40,140)', 'po odświeżeniu strony');
      });

      test('geometria – wydruk: pusta siatka u ucznia, odbicie w kluczu, karty po 2 w rzędzie', function () {
        var ark = Druk.przygotuj(ustTematu('geometria', { liczba: 10, poziom: 2 }), { numer: 77 });
        var kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        var uczen = kont.querySelector('.kartka'), klucz = kont.querySelector('.kartka-klucz');
        rowne(uczen.querySelectorAll('.geo-wyb').length, 0, 'u ucznia nic nie zamalowane');
        var cele = ark[0].zadania.filter(function (t) { return t.rodzaj === 'g-symetria'; }).reduce(function (a, t) { return a + t.sym.cel.length; }, 0);
        ok(cele > 0, 'są zadania z symetrią');
        rowne(klucz.querySelectorAll('.geo-wyb').length, cele, 'klucz: zamalowane odbicie');
        rowne(T.liczby(T.def('geometria')), [6, 8, 10], 'parzyste liczby zadań – pełne rzędy po 2 karty');
        ok(T.def('geometria').domyslne.rodzaje.indexOf('g-obwod') < 0, 'obwód (klasa 3) nie jest domyślny');
      });
    }

    // ------------------------------------------------------------------
    if (window.LiczbyTemat) {
      grupa('Tematy: 🔢 liczby i ich własności (js/liczby.js)');
      var LBt = LiczbyTemat, ZAKR = { 1: 20, 2: 100, 3: 1000 };

      test('liczby: odpowiedzi poprawne i w zakresie poziomu (do 20 → 100 → 1000)', function () {
        [1, 2, 3].forEach(function (poz) {
          Object.keys(T.def('liczby').rodzaje).forEach(function (r) {
            wiele('liczby', poz, r, 60).forEach(function (t) {
              t.pola.forEach(function (p) { ok(p.odp === Math.round(p.odp) && p.odp >= 0 && p.odp <= 1000, t.klucz + ': odpowiedź ' + p.odp); });
              if (r === 'l-parzyste') {
                if (t.wariant === 'czy') { rowne(t.pola[0].odp, t.n % 2, t.klucz); ok(t.n >= 1 && t.n <= ZAKR[poz], 'zakres'); }
                if (t.wariant === 'ktora') { var dobre = t.lista.filter(function (n) { return n % 2 === t.szuk; }); rowne(dobre.length, 1, 'jedna dobra'); rowne(t.lista[t.pola[0].odp], dobre[0]); }
                if (t.wariant === 'nastepna') { var o = t.pola[0].odp; ok(o > t.n && o <= t.n + 2 && o % 2 === t.szuk, t.klucz); }
                ok(poz > 1 || t.wariant === 'czy', 'poziom 1: tylko „czy parzysta”');
              }
              if (r === 'l-ciagi') {
                ok(t.wyr.every(function (v) { return v >= 0 && v <= ZAKR[poz]; }), 'ciąg w zakresie ' + t.wyr);
                rowne(t.pola[0].odp, t.wyr[t.brak]);
                var roz = t.wyr.slice(1).map(function (v, j) { return v - t.wyr[j]; });
                if (t.typ === 'staly') ok(roz.every(function (x) { return x === t.d && x !== 0; }), 'równe skoki ' + roz);
                else { rowne(poz, 3, 'skoki rosnące tylko na poziomie 3'); ok(roz.every(function (x, j) { return x === (j + 1) * t.d0; }), 'skoki rosną ' + roz); rowne(t.brak, 5, 'luka na końcu'); }
                ok(poz > 1 || t.brak === 5, 'poziom 1: pytamy o następną');
              }
              if (r === 'l-os') {
                var maks = t.od + t.ile * t.krok;
                ok(t.cel > t.od && t.cel < maks && (t.cel - t.od) % t.krok === 0, 'cel na kresce w środku osi');
                ok(t.etykiety.indexOf(t.cel) < 0, 'cel nie jest podpisany');
                ok(maks <= ZAKR[poz], 'oś w zakresie');
                rowne(t.pola[0].odp, t.cel);
              }
              if (r === 'l-porownaj') {
                ok(t.a <= ZAKR[poz] && t.b <= ZAKR[poz], 'zakres');
                rowne(['<', '=', '>'][t.pola[0].odp], t.a < t.b ? '<' : t.a === t.b ? '=' : '>', t.a + ' ? ' + t.b);
              }
              if (r === 'l-zaokr') {
                ok(t.n % 10 !== 0, 'jest co zaokrąglać');
                rowne(t.pola[0].odp, t.n % 10 >= 5 ? t.n - t.n % 10 + 10 : t.n - t.n % 10, t.klucz);
                ok(poz > 1 || t.n % 10 !== 5, 'poziom 1: bez „piątki” w środku');
              }
            });
          });
        });
        rowne(Math.round(25 / 10) * 10, 30, '25 → 30 (piątka w górę)');
      });

      test('liczby: karty, staranne podpowiedzi z rysunkiem, wynik w sesji', function () {
        [1, 2, 3].forEach(function (poz) {
          var s = Session.nowa('Test', ustTematu('liczby', { poziom: poz, liczba: 10 }));
          rowne(s.zadania.length, 10);
          s.zadania.forEach(function (t, nr) {
            bezBledow(t.polecenie, t.rodzaj); bezBledow(t.mowa, t.rodzaj);
            var k = Zagadki.karta(t, nr);
            var pola = k.querySelectorAll('input.odp').length + (k.querySelector('.tm-opcja') ? 1 : 0) + (k.querySelector('.lb-os-klik') ? 1 : 0);
            rowne(pola, t.pola.length, t.rodzaj + ': okienka, opcje i oś = pola');
            bezBledow(k.innerHTML, t.rodzaj + ' karta');
            bezBledow(T.odpowiedzTekst(t), t.rodzaj);
            var hp = Zagadki.podpowiedz(s, nr);
            ok(hp.kroki.length >= 2, t.rodzaj + ': co najmniej 2 kroki');
            ok(hp.kroki.filter(function (x) { return x.rys; }).length >= 1, t.rodzaj + ': rysunek');
            hp.kroki.forEach(function (x) {
              ok(x.tekst.length > 20, 'krok coś tłumaczy: ' + x.tekst);
              bezBledow(x.tekst, t.rodzaj); x.zapis.forEach(function (z) { bezBledow(z, t.rodzaj); });
              if (x.rys) { var svg = PodpRysuj.svg(x.rys); ok(svg.indexOf('<svg') === 0, 'rysunek'); bezBledow(svg, 'rysunek ' + x.rys.co); }
            });
          });
          s.zadania.forEach(function (t, nr) { rozwiaz(s, nr); });
          ok(Session.sprawdz(s).koniec, 'poziom ' + poz + ': wszystko dobrze – koniec');
        });
      });

      test('liczby – podpowiedzi: pary klocków, ostatnia cyfra, skoki w ciągu, najbliższa dziesiątka', function () {
        var p7 = LBt.pary({ n: 7 }).svg, p8 = LBt.pary({ n: 8 }).svg;
        ok(p7.indexOf('bez pary') >= 0 && p7.indexOf('3 pary') >= 0, '7 = 3 pary i 1 bez pary');
        ok(p8.indexOf('bez pary') < 0 && p8.indexOf('4 pary') >= 0, '8 = 4 pary');
        var c = { rodzaj: 'l-ciagi', wyr: [3, 8, 13, 18, 23, 28], brak: 5, typ: 'staly', d: 5, pola: [{ odp: 28 }] };
        var h = T.def('liczby').podpowiedz(c);
        ok(h.kroki.some(function (x) { return x.tekst.indexOf('+ 5') >= 0; }), 'reguła +5');
        ok(h.kroki.some(function (x) { return x.zapis.indexOf('23 + 5 = ?') >= 0; }), 'ostatni skok');
        ok(LBt.ciag({ wyr: c.wyr, brak: 5, ile: 5 }).svg.indexOf('+5') >= 0, 'strzałki z różnicą');
        var z = T.def('liczby').podpowiedz({ rodzaj: 'l-zaokr', n: 47, pola: [{ odp: 50 }] });
        ok(z.kroki[1].tekst.indexOf('do 40 jest 7') >= 0 && z.kroki[1].tekst.indexOf('do 50 – 3') >= 0, z.kroki[1].tekst);
        var z5 = T.def('liczby').podpowiedz({ rodzaj: 'l-zaokr', n: 35, pola: [{ odp: 40 }] });
        ok(z5.kroki.some(function (x) { return x.tekst.indexOf('w środku') >= 0; }), 'piątka: zaokrąglamy w górę');
        var por = T.def('liczby').podpowiedz({ rodzaj: 'l-porownaj', a: 347, b: 374, pola: [{ odp: 0 }] });
        ok(por.kroki.some(function (x) { return x.rys && x.rys.kol === 1; }), 'setki równe – patrzymy na dziesiątki');
      });

      test('liczby – oś: dotknięcie wybiera najbliższą kreskę, przyciski ◀ ▶, klucz ze strzałką', function () {
        var d = T.def('liczby'), t = null;
        for (var i = 0; i < 50 && !t; i++) { var x = d.generuj('l-os', T.ustawienia('liczby', { poziom: 1 })); if (x.tryb === 'zaznacz') t = x; }
        t.temat = 'liczby'; t.zagadka = true; t.pola.forEach(function (p) { p.w = null; p.zle = false; p.dobre = false; p.wyk = []; });
        rowne(LBt.wartoscZX(t, LBt.osX(t, 7) + 4), 7, 'blisko kreski 7');
        rowne(LBt.wartoscZX(t, -50), 0, 'poza osią w lewo – 0');
        rowne(LBt.wartoscZX(t, 9999), 20, 'poza osią w prawo – 20');
        var k = Zagadki.karta(t, 0);
        ok(k.querySelector('.lb-znacznik').style.display === 'none', 'na początku bez strzałki');
        d.klik({ target: k.querySelector('[data-krok="1"]') }, t, k);
        ok(t.pola[0].w !== null, 'przycisk ▶ ustawia strzałkę');
        var w0 = t.pola[0].w;
        d.klik({ target: k.querySelector('[data-krok="-1"]') }, t, k);
        rowne(t.pola[0].w, w0 - t.krok, '◀ o jedną kreskę');
        T.odswiez(k, t);
        ok(k.querySelector('.lb-znacznik').style.display !== 'none', 'strzałka widoczna');
        rowne(k.querySelector('.lb-znacznik').getAttribute('transform'), 'translate(' + (Math.round(LBt.osX(t, t.pola[0].w) * 10) / 10) + ',0)');
        var ark = Druk.przygotuj(ustTematu('liczby', { liczba: 10, poziom: 2, rodzaje: ['l-os'] }), { numer: 5 }), kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        var zazn = ark[0].zadania.filter(function (x) { return x.tryb === 'zaznacz'; }).length;
        rowne([].filter.call(kont.querySelector('.kartka').querySelectorAll('.lb-znacznik'), function (g) { return g.style.display !== 'none'; }).length, 0, 'u ucznia bez strzałek');
        rowne([].filter.call(kont.querySelector('.kartka-klucz').querySelectorAll('.lb-znacznik'), function (g) { return g.style.display !== 'none'; }).length, zazn, 'w kluczu strzałka nad liczbą');
        rowne(T.liczby(d), [6, 8, 10], 'pełne rzędy po 2 karty');
        ok(d.domyslne.rodzaje.indexOf('l-zaokr') < 0, 'zaokrąglanie (klasa 3) nie jest domyślne');
      });
    }

    // ------------------------------------------------------------------
    if (window.Termometr) {
      grupa('Tematy: 🌡️ termometr (js/termometr.js)');
      var TRt = Termometr;
      var SLOWNE = ['tr-odczyt', 'tr-ustaw', 'tr-mroz', 'tr-porownaj', 'tr-zmiana'], ZE_ZNAKIEM = ['tr-minus', 'tr-zero'];   // mróz słowami / ze znakiem minus
      var bezMinusa = function (s, co) { ok(!/[−-]\s?\d/.test(String(s)), (co || '') + ': liczba ujemna w treści – ' + s); };

      test('termometr: odpowiedzi poprawne, temperatury na kreskach skali, mróz tylko słowami', function () {
        [1, 2, 3].forEach(function (poz) {
          SLOWNE.forEach(function (r) {
            wiele('termometr', poz, r, 80).forEach(function (t) {
              var s = t.s;
              bezMinusa(t.polecenie, t.klucz); bezMinusa(t.mowa, t.klucz); bezMinusa(t.polecenieDruk || '', t.klucz);
              t.pola.forEach(function (p) { ok(p.odp === Math.round(p.odp) && (r === 'tr-ustaw' || p.odp >= 0), t.klucz + ': odpowiedź ' + p.odp); });
              ok(poz === 3 || r === 'tr-mroz' || s.od === 0, t.klucz + ': poziom 1–2 bez mrozu (poza „mróz czy ciepło”)');
              ok(s.krok === (poz === 1 ? 1 : poz === 2 ? 2 : s.krok), 'krok skali poziomu');
              var naSkali = function (v) { return v > s.od && v < s.do && v % s.krok === 0 && v !== 0; };
              if (r === 'tr-odczyt' || (r === 'tr-mroz' && t.wariant === 'czytaj')) {
                ok(naSkali(t.v), 'temperatura na kresce: ' + t.v);
                rowne(t.pola[0].odp, Math.abs(t.v));
                if (t.znakowe) rowne(t.pola[1].odp, t.v < 0 ? 1 : 0, 'ciepła / mrozu');
              }
              if (r === 'tr-ustaw') { ok(naSkali(t.v), 'cel na kresce'); rowne(t.pola[0].odp, t.v); ok(t.v < 0 ? t.polecenie.indexOf('mrozu') >= 0 : /stop(ień|nie|ni)/.test(t.polecenie), t.polecenie); }
              if (r === 'tr-mroz' && t.wariant === 'ktory') {
                rowne(t.wart[t.pola[0].odp], -t.n, 'dobry termometr pokazuje mróz');
                ok(t.wart.indexOf(t.n) >= 0, 'pułapka: tyle samo stopni ciepła');
                ok(t.wart.every(naSkali), 'trzy różne termometry na skali');
                rowne(t.wart.filter(function (v, j) { return t.wart.indexOf(v) === j; }).length, 3);
              }
              if (r === 'tr-porownaj') {
                ok(naSkali(t.a) && naSkali(t.b) && Math.abs(t.a - t.b) >= 2 * s.krok, 'dwie różne temperatury');
                rowne([t.a, t.b][t.pola[0].odp], Math.max(t.a, t.b), 'cieplej tam, gdzie wyżej');
                rowne(t.pola[1].odp, Math.abs(t.a - t.b), 'o ile stopni');
              }
              if (r === 'tr-zmiana') {
                ok(naSkali(t.a) && naSkali(t.e), 'start i koniec na skali: ' + t.polecenie);
                if (/oile/.test(t.wariant)) rowne(t.pola[0].odp, t.e - t.a, t.polecenie); else rowne(t.pola[0].odp, Math.abs(t.e), t.polecenie);
                if (poz === 3) ok(t.a * t.e < 0, 'poziom 3: przez zero – ' + t.polecenie);
                else ok(t.a > 0 && t.e > 0, 'poziom 1–2: bez mrozu');
              }
            });
          });
        });
      });

      test('termometr: karty, podpowiedzi krok po kroku z rysunkiem, wynik w sesji', function () {
        [1, 2, 3].forEach(function (poz) {
          var s = Session.nowa('Test', ustTematu('termometr', { poziom: poz, liczba: 12, rodzaje: SLOWNE }));
          rowne(s.zadania.length, 12);
          s.zadania.forEach(function (t, nr) {
            var k = Zagadki.karta(t, nr);
            var pola = k.querySelectorAll('input.odp').length + (k.querySelector('.tm-opcja') ? 1 : 0) + (k.querySelector('.tr-klik') ? 1 : 0);
            rowne(pola, t.pola.length, t.rodzaj + ': okienka, opcje i słupek = pola');
            bezBledow(k.innerHTML, t.rodzaj + ' karta');
            ok(!/>-\d/.test(k.innerHTML), t.rodzaj + ': podpisy termometru bez minusa');
            bezBledow(T.odpowiedzTekst(t), t.rodzaj);
            var hp = Zagadki.podpowiedz(s, nr);
            ok(hp.kroki.length >= 3, t.rodzaj + ': co najmniej 3 kroki');
            ok(hp.kroki.filter(function (x) { return x.rys; }).length >= 2, t.rodzaj + ': rysunki');
            hp.kroki.forEach(function (x) {
              ok(x.tekst.length > 20, 'krok coś tłumaczy: ' + x.tekst);
              bezBledow(x.tekst, t.rodzaj); bezMinusa(x.tekst, t.rodzaj);
              x.zapis.forEach(function (z) { bezBledow(z, t.rodzaj); ok(!/(^|[^\d ] ?)[−-]\d/.test(z), 'zapis bez liczby ujemnej: ' + z); });
              if (x.rys) { var svg = PodpRysuj.svg(x.rys); ok(svg.indexOf('<svg') === 0, 'rysunek'); bezBledow(svg, 'rysunek'); ok(!/>-\d/.test(svg), 'rysunek bez minusa'); }
            });
          });
          s.zadania.forEach(function (t, nr) { rozwiaz(s, nr); });
          ok(Session.sprawdz(s).koniec, 'poziom ' + poz + ': wszystko dobrze – koniec');
        });
      });

      test('termometr – podpowiedzi: skala co 2, liczenie pod zerem w dół, przez zero dodajemy', function () {
        var d = T.def('termometr');
        var t2 = { rodzaj: 'tr-odczyt', s: { od: 0, do: 40, krok: 2, co: 10 }, v: 26, pola: [{ odp: 26 }] };
        var h = d.podpowiedz(t2);
        ok(h.kroki[0].tekst.indexOf('2 stopnie, a nie 1') >= 0, 'skala co 2: ' + h.kroki[0].tekst);
        ok(h.kroki.some(function (x) { return x.zapis.indexOf('30 − 4 = ?') >= 0 || x.zapis.indexOf('20 + 6 = ?') >= 0; }), 'liczenie od podpisu');
        var tm = { rodzaj: 'tr-mroz', wariant: 'czytaj', znakowe: true, s: { od: -10, do: 10, krok: 1, co: 5 }, v: -7, pola: [{ odp: 7 }, { odp: 1 }] };
        h = d.podpowiedz(tm);
        ok(h.kroki.some(function (x) { return /POD zerem/.test(x.tekst); }), 'mróz pod zerem');
        ok(h.kroki.some(function (x) { return x.zapis.indexOf('5 + 2 = ?') >= 0; }), 'od podpisu 5 w dół: 5 + 2');
        var tz = { rodzaj: 'tr-zmiana', wariant: 'oile0', s: { od: -10, do: 20, krok: 1, co: 5 }, a: -3, e: 4, d: 7, start: 'rano', koniec: 'poł.', polecenie: 'x', pola: [{ odp: 7 }] };
        h = d.podpowiedz(tz);
        ok(h.kroki.some(function (x) { return x.zapis.indexOf('3 + 4 = ?') >= 0; }), 'przez zero: 3 + 4');
        var tp = { rodzaj: 'tr-porownaj', s: { od: -20, do: 30, krok: 2, co: 10 }, a: -12, b: -4, para: TRt.PARY[0], pola: [{ odp: 1 }, { odp: 8 }] };
        h = d.podpowiedz(tp);
        ok(/CIEPLEJ niż/.test(h.kroki[0].tekst), 'mróz: mniej stopni mrozu to cieplej');
        ok(h.kroki.some(function (x) { return x.zapis.indexOf('12 − 4 = ?') >= 0; }), 'dwa mrozy: 12 − 4');
        var svg = TRt.rys({ od: -10, do: 10, krok: 1, co: 5, t: -3 }).svg;
        ok(svg.indexOf('mróz') >= 0 && svg.indexOf('ciepło') >= 0, 'pola „mróz” i „ciepło” podpisane słowami');
        ok(!/>-\d/.test(svg), 'pod zerem podpisy bez minusa');
      });

      test('termometr ze znakiem minus: odpowiedzi, skala i trzy różne propozycje', function () {
        rowne([TRt.stC(-3), TRt.stC(0), TRt.stC(12)], ['−3\u00a0°C', '0\u00a0°C', '12\u00a0°C']);
        rowne([TRt.glosC(-1), TRt.glosC(-3), TRt.glosC(-12)], ['minus 1 stopień', 'minus 3 stopnie', 'minus 12 stopni']);
        rowne(Podpowiedzi.mowa('−3 °C to 3 stopnie mrozu'), 'minus 3 stopnie to 3 stopnie mrozu', 'czytanie na głos');
        var ujemne = 0;
        [1, 2, 3].forEach(function (poz) {
          ZE_ZNAKIEM.forEach(function (r) {
            wiele('termometr', poz, r, 150).forEach(function (t) {
              var s = t.s, d = t.wart ? t.wart[t.pola[0].odp] : t.pola[0].odp;
              ok(s.minus && s.od < 0, 'skala z minusem');
              ok(s.krok === (poz === 1 ? 1 : poz === 2 ? 2 : s.krok), 'krok skali poziomu');
              ok(!/[-−] |-\d|undefined|NaN/.test(t.polecenie + t.mowa), t.polecenie);
              ok(!/−/.test(t.mowa), 'na głos „minus” słowem: ' + t.mowa);
              if (t.wart) {
                rowne(t.wart.length, 3, t.klucz + ': trzy odpowiedzi');
                rowne(t.wart.filter(function (v, j) { return t.wart.indexOf(v) === j; }).length, 3, t.klucz + ': różne odpowiedzi ' + t.wart);
                ok(t.pola[0].odp >= 0, 'dobra jest na liście');
                if (d < 0) ujemne++;
              }
              var wSkali = [t.v, t.a, t.e, d].filter(function (v) { return v != null; });
              if (t.wariant !== 'roznica') ok(wSkali.every(function (v) { return v >= s.od && v <= s.do && v % s.krok === 0; }), t.klucz + ': na kresce');
              if (t.wariant === 'czytaj') { rowne(d, t.v); ok(t.wart.indexOf(-t.v) >= 0, 'pułapka: zgubiony minus'); }
              if (t.wariant === 'ustaw') { rowne(d, t.v); ok(t.polecenie.indexOf(TRt.stC(t.v)) > 0, t.polecenie); }
              if (t.wariant === 'naj') { rowne(d, Math[t.naj < 0 ? 'min' : 'max'].apply(null, t.wart)); ok(t.wart.filter(function (v) { return v < 0; }).length >= 2, 'co najmniej dwie pod zerem'); }
              if (t.wariant === 'dalej') { rowne(d, t.ciag[3] + (t.dol ? -s.krok : s.krok), 'następna w ciągu'); if (t.dol) ok(t.ciag[0] > 0 && d < 0, 'liczenie w dół przechodzi przez zero: ' + t.ciag); }
              if (t.wariant === 'spadek') { rowne(d, t.a - t.d); ok(t.a > 0 && d < 0, 'ze słońca w mróz'); }
              if (t.wariant === 'wzrost') { rowne(d, t.a + t.d); ok(t.a < 0, 'zaczyna się pod zerem'); }
              if (t.wariant === 'roznica') { rowne(d, t.e - t.a); ok(t.a < 0 && d > 0, 'różnica bez minusa'); }
            });
          });
        });
        ok(ujemne > 300, 'dużo odpowiedzi z minusem: ' + ujemne);
      });

      test('termometr ze znakiem minus: karty, podpowiedzi, wydruk i klucz', function () {
        [1, 2, 3].forEach(function (poz) {
          var s = Session.nowa('Test', ustTematu('termometr', { poziom: poz, liczba: 12, rodzaje: ZE_ZNAKIEM }));
          s.zadania.forEach(function (t, nr) {
            var k = Zagadki.karta(t, nr);
            rowne(k.querySelectorAll('input.odp').length + (k.querySelector('.tm-opcja') ? 1 : 0) + (k.querySelector('.tr-klik') ? 1 : 0), 1, t.klucz + ': jedno miejsce na odpowiedź');
            ok(/>−\d/.test(k.querySelector('svg').innerHTML), 'podpisy pod zerem mają minus');
            bezBledow(k.innerHTML, t.klucz); bezBledow(T.odpowiedzTekst(t), t.klucz);
            var hp = Zagadki.podpowiedz(s, nr);
            ok(hp.kroki.length >= 3, t.klucz + ': co najmniej 3 kroki');
            hp.kroki.forEach(function (x) {
              ok(x.tekst.length > 20, x.tekst); bezBledow(x.tekst, t.klucz); ok(!/-\d/.test(x.tekst), 'prawdziwy minus: ' + x.tekst);
              x.zapis.forEach(function (z) { bezBledow(z, t.klucz); });
              if (x.rys) bezBledow(PodpRysuj.svg(x.rys), t.klucz);
            });
          });
          s.zadania.forEach(function (t, nr) { rozwiaz(s, nr); });
          ok(Session.sprawdz(s).koniec, 'poziom ' + poz + ': wszystko dobrze – koniec');
        });
        var ark = Druk.przygotuj(ustTematu('termometr', { liczba: 9, poziom: 2, rodzaje: ['tr-minus'] }), { numer: 3 }), kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        rowne(kont.querySelector('.kartka').querySelectorAll('.tr-svg').length, 9, 'na kartce 9 termometrów');
        ok(/Zamaluj słupek do: −?\d+/.test(kont.querySelector('.kartka').textContent), 'polecenie na kartkę');
        rowne([Klasy.temat({ klasa: 2 }, 'termometr').rodzaje.indexOf('tr-zero') < 0, Klasy.temat({ klasa: 3 }, 'termometr').rodzaje.indexOf('tr-zero') >= 0], [true, true], 'liczenie przez zero od klasy 3');
      });

      test('termometr – słupek: dotknięcie wybiera kreskę, przyciski ▲ ▼, klucz ze słupkiem', function () {
        var d = T.def('termometr');
        var t = d.generuj('tr-ustaw', T.ustawienia('termometr', { poziom: 1 }));
        t.temat = 'termometr'; t.zagadka = true; t.pola.forEach(function (p) { p.w = null; p.zle = false; p.dobre = false; p.wyk = []; });
        var g = TRt.geo(t.s);
        rowne(TRt.wartoscZY(t, g.y(7) + 3), 7, 'blisko kreski 7');
        rowne(TRt.wartoscZY(t, -100), t.s.do, 'nad termometrem – góra skali');
        rowne(TRt.wartoscZY(t, 9999), t.s.od, 'pod termometrem – dół skali');
        var k = Zagadki.karta(t, 0);
        ok(k.querySelector('.tr-klik').classList.contains('tr-nieruszone'), 'na początku słupek pusty');
        d.klik({ target: k.querySelector('[data-krok="1"]') }, t, k);
        rowne(t.pola[0].w, t.s.od + t.s.krok, '▲ z pustego: pierwsza kreska');
        d.klik({ target: k.querySelector('[data-krok="1"]') }, t, k);
        d.klik({ target: k.querySelector('[data-krok="-1"]') }, t, k);
        rowne(t.pola[0].w, t.s.od + t.s.krok, '▼ o jedną kreskę');
        T.odswiez(k, t);
        rowne(+k.querySelector('.tr-slupek').getAttribute('y'), Math.round(g.y(t.pola[0].w) * 10) / 10, 'słupek przy kresce');
        var ark = Druk.przygotuj(ustTematu('termometr', { liczba: 9, poziom: 3, rodzaje: ['tr-ustaw'] }), { numer: 7 }), kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        var yUcz = [].map.call(kont.querySelector('.kartka').querySelectorAll('.tr-slupek'), function (r) { return +r.getAttribute('y'); });
        var yKl = [].map.call(kont.querySelector('.kartka-klucz').querySelectorAll('.tr-slupek'), function (r) { return +r.getAttribute('y'); });
        rowne(yUcz.length, 9, 'na kartce 9 termometrów');
        ok(yUcz.every(function (y, j) { return y > yKl[j]; }), 'u ucznia słupki puste, w kluczu – do właściwej kreski');
        ark[0].zadania.forEach(function (z, j) { rowne(yKl[j], Math.round(TRt.geo(z.s).y(z.pola[0].odp) * 10) / 10, 'klucz: ' + z.polecenie); });
        rowne(T.liczby(d), [6, 9, 12], 'pełne rzędy po 3 karty');
        ok(T.KOLEJNOSC_DZIALOW.indexOf('btn-temat-termometr') === T.KOLEJNOSC_DZIALOW.indexOf('btn-temat-ulamki') + 1, 'kafelek po ułamkach (koniec klasy 2)');
        ok(window.Lekcje && Lekcje.wDziale('termometr').length >= 3, 'lekcje „Termometr”');
      });
    }

    // ------------------------------------------------------------------
    if (window.Wykresy) {
      grupa('Tematy: 📊 odczytywanie danych (js/wykresy.js)');
      var Wy = Wykresy;

      test('dane: odpowiedź zgadza się z wykresem, skala i obrazki pasują do poziomu', function () {
        [1, 2, 3].forEach(function (poz) {
          wszystkie('wykresy', poz, function (t, r) {
            odpOk(t);
            var d = t.d, w = d.wart;
            ok(d.kat.length >= 3 && d.kat.length === w.length, 'kategorie i wartości');
            rowne(w.filter(function (v, i) { return w.indexOf(v) === i; }).length, w.length, 'wartości różne – najwięcej i najmniej jednoznaczne');
            ok(w.every(function (v) { return v > 0 && v <= d.M; }), 'wartości mieszczą się na osi: ' + w + ' / ' + d.M);
            var m = Wy.MOTYWY[d.motyw];
            if (m.suma) ok(Wy.MOTYWY[d.motyw].suma >= w.reduce(function (a, b) { return a + b; }, 0), 'pogoda: najwyżej 30 dni');
            if (d.typ === 'slupki') {
              ok(d.M / d.s <= 10, 'najwyżej 10 kresek na osi');
              if (poz === 1) rowne(d.s, 1, 'proste: skala co 1');
              if (poz === 2 && r === 'w-slupki') ok([2, 5].indexOf(d.s) >= 0 && w.every(function (v) { return v % d.s === 0; }), 'średnie: co 2 / co 5, słupki na kreskach');
              if (poz === 3 && r === 'w-slupki' && d.s !== 5) ok(w.some(function (v) { return v % d.s; }), 'trudne: słupek między kreskami');
              if (r === 'w-slupki' && poz < 3) ok(w.every(function (v) { return v % d.s === 0; }), 'na kreskach');
            }
            if (d.typ === 'pikto') {
              rowne(d.s, { 1: 1, 2: 2 }[poz] || d.s, 'obrazek = ' + d.s);
              if (poz === 3) ok([5, 10].indexOf(d.s) >= 0, 'trudne: 1 obrazek = 5 albo 10');
              ok(w.every(function (v) { return v % d.s === 0 && v / d.s <= 8; }), 'całe obrazki, najwyżej 8 w rzędzie');
            }
            if (t.pyt === 'ile') rowne(t.pola[0].odp, w[t.a]);
            if (t.pyt === 'naj') rowne(t.pola[0].odp, w.indexOf(Math.max.apply(null, w)));
            if (t.pyt === 'najm') rowne(t.pola[0].odp, w.indexOf(Math.min.apply(null, w)));
            if (t.pyt === 'roz') { rowne(t.pola[0].odp, w[t.a] - w[t.b]); ok(t.pola[0].odp > 0, 'o ile więcej – dodatnie'); }
            if (t.pyt === 'raz') rowne(t.pola[0].odp, w[t.a] + w[t.b]);
            if (t.pyt === 'wsz') rowne(t.pola[0].odp, w.reduce(function (a, b) { return a + b; }, 0));
            if (poz === 1) ok(['roz', 'raz', 'wsz'].indexOf(t.pyt) < 0, 'proste: tylko ile i najwięcej / najmniej');
            if (t.wariant === 'kreski') rowne(t.pola.map(function (p) { return p.odp; }), w, 'kreski → tabela');
            if (t.wariant === 'slupek') { rowne(t.pola[0].odp, w[d.brak]); ok(w[d.brak] % d.s === 0, 'słupek do dorysowania kończy się na kresce'); }
            ok(t.polecenie.indexOf('undefined') < 0 && /[?.]$/.test(t.polecenie), t.polecenie);
          });
        });
      });

      test('dane: karty, podpowiedzi krok po kroku z rysunkiem, wynik w sesji', function () {
        [1, 2, 3].forEach(function (poz) {
          var s = Session.nowa('Test', ustTematu('wykresy', { poziom: poz, liczba: 10 }));
          rowne(s.zadania.length, 10);
          s.zadania.forEach(function (t, nr) {
            bezBledow(t.polecenie, t.rodzaj); bezBledow(t.mowa, t.rodzaj);
            var k = Zagadki.karta(t, nr);
            var pola = k.querySelectorAll('input.odp').length + (k.querySelector('.tm-opcja') ? 1 : 0) + (k.querySelector('.wy-kol') ? 1 : 0);
            rowne(pola, t.pola.length, t.rodzaj + ': okienka, opcje i słupek = pola');
            ok(k.querySelector('svg'), 'rysunek na karcie');
            bezBledow(k.innerHTML, t.rodzaj + ' karta');
            bezBledow(T.odpowiedzTekst(t), t.rodzaj + ' odpowiedź');
            var hp = Zagadki.podpowiedz(s, nr);
            ok(hp.kroki.length >= 2, t.rodzaj + ': kroki');
            ok(hp.kroki.filter(function (x) { return x.rys; }).length >= 2, t.rodzaj + ': rysunki w podpowiedzi');
            hp.kroki.forEach(function (x) {
              bezBledow(x.tekst, t.rodzaj); x.zapis.forEach(function (z) { bezBledow(z, t.rodzaj); });
              if (x.rys) { var svg = PodpRysuj.svg(x.rys); ok(svg.indexOf('<svg') === 0, 'rysunek'); bezBledow(svg, 'rysunek ' + t.rodzaj); }
            });
            if (t.d.typ === 'slupki' && t.rodzaj === 'w-slupki') ok(hp.kroki[0].tekst.indexOf('skal') >= 0, 'najpierw skala');
            if (t.d.typ === 'pikto') ok(hp.kroki[0].tekst.indexOf('legend') >= 0, 'najpierw legenda');
            if (t.pyt === 'roz') ok(hp.kroki.some(function (x) { return x.zapis.some(function (z) { return z.indexOf('−') > 0; }); }), 'o ile więcej = odejmowanie');
            if (t.pyt === 'raz') ok(hp.kroki.some(function (x) { return x.zapis.some(function (z) { return z.indexOf('+') > 0; }); }), 'ile razem = dodawanie');
          });
          s.zadania.forEach(function (t, nr) { rozwiaz(s, nr); });
          var w = Session.sprawdz(s);
          ok(w.koniec, 'poziom ' + poz + ': wszystko dobrze – koniec');
          rowne(s.zadania.filter(function (t) { return t.punkty === 1; }).length, 10, 'punkt za każde zadanie');
        });
      });

      test('dane: podświetlenie w podpowiedzi – słupek, linia do osi, klamra „o ile więcej”', function () {
        var d = { typ: 'slupki', tytul: 'T', kolL: 'L', kolN: 'N', jedn: ['dziecko', 'dzieci', 'dzieci'], kat: [{ et: 'a', ik: '' }, { et: 'b', ik: '' }, { et: 'c', ik: '' }], wart: [7, 4, 10], s: 2, M: 20 };
        var zwykly = Wy.slupki(d, {}).svg, podsw = Wy.slupki(d, { podsw: [0], linia: [0], osZazn: [6, 8] }).svg, roz = Wy.slupki(d, { roznica: [2, 1] }).svg;
        ok(podsw.length > zwykly.length && podsw.indexOf('#e0a800') > 0, 'żółte podświetlenie');
        ok(roz.indexOf('o ile?') > 0, 'klamra różnicy');
        ok(Wy.slupki(d, { skala: true }).svg.indexOf('>+2<') > 0, 'skala: strzałki „+2”');
        rowne((zwykly.match(/class="wy-slupek"/g) || []).length, 3, 'trzy słupki');
        rowne(Wy.kreski(0, 0, 13, 20).w, 2 * 40 + 3 * 7, '13 = dwie piątki i 3 kreski');
        ok(Wy.tabela({ kat: d.kat, wart: [12, 3, 5], kreski: true, tytul: 'T', kolN: 'N', kolL: 'L' }, { licz: [0] }).svg.indexOf('>10<') > 0, 'liczenie piątkami: 5, 10');
      });

      test('dane – dorysuj słupek: dotyk ustawia wysokość na kresce, zły do poprawy, potem dobry', function () {
        var s = null;
        for (var pr = 0; pr < 40 && !s; pr++) {
          var x = Session.nowa('Test', ustTematu('wykresy', { poziom: 3, liczba: 6, rodzaje: ['w-uzupelnij'] }));
          if (x.zadania.some(function (t) { return t.wariant === 'slupek'; })) s = x;
        }
        ok(s, 'jest zadanie ze słupkiem');
        var nr = s.zadania.map(function (t) { return t.wariant; }).indexOf('slupek'), t = s.zadania[nr], d = t.d, k = Zagadki.karta(t, nr);
        {
          ok(k.querySelector('.wy-kol'), 'pusta kolumna do dotykania');
          rowne(Wy.ustawSlupek(t, k, d.s * 1.4, s), d.s, 'zaokrągla do kreski');
          rowne(t.pola[0].w, d.s);
          var zla = d.wart[d.brak] === d.s ? 2 * d.s : d.s;
          Wy.ustawSlupek(t, k, zla, s);
          T.def('wykresy').klik({ target: k.querySelector('.wy-zm[data-wy="1"]'), type: 'click' }, t, k);
          rowne(t.pola[0].w, zla + d.s, '▲ – o jedną kreskę wyżej');
          Wy.ustawSlupek(t, k, zla, s);
          s.zadania.forEach(function (x, j) { if (j !== nr) rozwiaz(s, j); });
          var w = Session.sprawdz(s);
          ok(w.zle.indexOf(nr) >= 0 && t.doPoprawy, 'zły słupek – do poprawy');
          T.odswiez(k, t);
          ok(k.querySelector('.wy-svg-rysuj').innerHTML.indexOf('#d64545') > 0, 'zły słupek na czerwono');
          Wy.ustawSlupek(t, k, d.wart[d.brak], s);
          w = Session.sprawdz(s);
          ok(t.rozwiazane && w.koniec, 'poprawiony – koniec');
          T.odswiez(k, t);
          ok(!k.querySelector('.wy-kol'), 'po rozwiązaniu zablokowane');
        }
      });

      test('dane – wydruk: pusta kolumna u ucznia, słupek i liczby w kluczu, pełne rzędy po 2 karty', function () {
        var ark = Druk.przygotuj(ustTematu('wykresy', { liczba: 10, poziom: 3 }), { numer: 99 });
        var kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        var uczen = kont.querySelector('.kartka'), klucz = kont.querySelector('.kartka-klucz');
        rowne(uczen.querySelectorAll('.tm-karta').length, 10);
        rowne(uczen.querySelectorAll('.tm-karta button').length, 0, 'bez przycisków');
        var sl = ark[0].zadania.filter(function (t) { return t.wariant === 'slupek'; }).length;
        rowne(uczen.querySelectorAll('.wy-svg-rysuj .wy-slupek').length, sl * (ark[0].zadania.filter(function (t) { return t.wariant === 'slupek'; })[0] ? ark[0].zadania.filter(function (t) { return t.wariant === 'slupek'; })[0].d.kat.length - 1 : 0), 'u ucznia brak słupka');
        if (sl) rowne(klucz.querySelectorAll('.wy-svg-rysuj .wy-slupek').length, sl * ark[0].zadania.filter(function (t) { return t.wariant === 'slupek'; })[0].d.kat.length, 'w kluczu słupek dorysowany');
        rowne(T.liczby(T.def('wykresy')), [6, 8, 10], 'parzyste liczby zadań – pełne rzędy po 2 karty');
        ok(T.def('wykresy').poziomy[1].nazwa === 'Proste' && T.def('wykresy').poziomy[2].nazwa === 'Średnie', 'poziomy bez numerów klas');
        ok(!/klas/.test(JSON.stringify(T.def('wykresy').poziomy)), 'bez „klasa” w opisie poziomów');
      });
    }

    // ------------------------------------------------------------------
    if (window.Ulamki) {
      grupa('Tematy: 🍕 ułamki (js/ulamki.js)');
      var Ul = Ulamki;

      test('ułamki: odpowiedzi zgadzają się z obrazkiem na każdym poziomie', function () {
        [1, 2, 3].forEach(function (poz) {
          wszystkie('ulamki', poz, function (t, r) {
            odpOk(t);
            var o = t.o, P = o ? Ul.ileCzesci(o) : 0;
            if (r === 'u-nazwij') {
              ok(Ul.rowne(o), 'części równe');
              rowne(t.opcjeD[t.pola[0].odp], t.d, 'odpowiedź = mianownik');
              ok(t.opcjeD.length === 3 && t.opcjeD.every(function (x, i) { return !i || t.opcjeD[i - 1] < x; }), 'trzy różne odpowiedzi od największej: ' + t.opcjeD);
              if (poz === 1) rowne(t.opcjeD, [2, 3, 4], 'poziom 1: ½, ⅓, ¼');
              ok(P <= (o.typ === 'zbior' ? 16 : o.typ === 'czek' ? 16 : 12), 'kawałków da się policzyć: ' + P);
              rowne(o.zam.length * t.d, P, t.klucz + ': zamalowana 1 z ' + t.d + ' równych części');
              if (poz === 1) rowne(P, t.d, 'poziom 1: tyle kawałków, ile mówi ułamek');
              var gr = Ul.grupy(o, t.d), g = gr[o.zam[0]];
              ok(o.typ === 'zbior' || o.zam.every(function (i) { return gr[i] === g; }), 'zamalowana jedna cała grupa');
            }
            if (r === 'u-rowne') {
              rowne(Ul.rowne(o), t.rownyPodzial, t.klucz);
              rowne(t.pola[0].odp, t.rownyPodzial ? 0 : 1);
              rowne(P, t.p, 'liczba części');
              rowne(o.zam.length, poz === 3 ? 1 : 0, 'zamalowane tylko na trudnym');
              if (poz === 1) { rowne(P, 2, 'poziom 1: dwie części'); var c = o.czesci; ok(t.rownyPodzial || Math.max(c[0], c[1]) >= 2 * Math.min(c[0], c[1]), 'poziom 1: wyraźnie nierówne'); }
            }
            if (r === 'u-zamaluj') {
              rowne(P % t.d, 0, 'da się podzielić na ' + t.d);
              ok(poz > 1 || t.d <= 4, 'poziom 1: ½, ⅓, ¼');
              rowne(t.pola[0].odp, P / t.d, 'odpowiedź = liczba kawałków do zamalowania');
              var gz = Ul.grupy(o, t.d);
              for (var g2 = 0; g2 < t.d; g2++) rowne(gz.filter(function (x) { return x === g2; }).length, P / t.d, 'grupy równe');
              if (o.typ === 'czek' && o.kom) {
                var g0 = Ul.grupa0(o, t.d), kol = {}, rz = {};
                g0.forEach(function (i) { kol[i % o.k] = 1; rz[Math.floor(i / o.k)] = 1; });
                ok(g0.length === 1 || Object.keys(kol).length * o.w === g0.length || Object.keys(rz).length * o.k === g0.length, 'grupa to całe kolumny albo rzędy');
              }
              if (poz === 1) rowne(t.pola[0].odp, 1, 'poziom 1: jeden kawałek');
            }
            if (r === 'u-pizza') {
              rowne(o.typ, 'pizza');
              ok(Ul.rowne(o) && o.zam.length === 0, 'równe kawałki, nic nie zamalowane');
              rowne(P % t.d, 0, t.klucz + ': kawałki dzielą się na ' + t.d);
              ok(t.k >= 1 && t.k < t.d || (t.k === 1 && t.d === 2), 'ułamek mniejszy od całości');
              rowne(t.pola[0].odp, t.k * P / t.d, t.klucz + ': liczba kawałków do zamalowania');
              ok(P <= 12 && [2, 3, 4, 5, 6, 8].indexOf(t.d) >= 0, 'najwyżej 12 kawałków, mianownik do 6 albo 8');
              if (poz === 1) { rowne(t.k, 1, 'poziom 1: jedna część'); rowne(P, t.d, 'poziom 1: tyle kawałków, ile mówi ułamek'); }
              ok(t.polecenie.indexOf(Ul.ulamek(t.k, t.d).sym) > 0, 'symbol w poleceniu');
            }
            if (r === 'u-z-liczby') {
              rowne(t.n % t.d, 0, 'dzieli się bez reszty');
              rowne(t.pola[0].odp, t.wariant === 'odwrotne' ? t.n : t.n / t.d);
              ok(t.n <= [0, 12, 20, 40][poz], 'zakres poziomu ' + poz + ': ' + t.n);
              if (poz === 1) rowne(t.d, 2, 'poziom 1: tylko połowa');
              ok(!t.obraz || t.n <= 24, 'obrazek tylko dla małych liczb');
            }
            if (r === 'u-porownaj') {
              var va = Ul.wartosc(t.a), vb = Ul.wartosc(t.b);
              if (t.znaki) { rowne(poz, 3); rowne(['<', '>', '='][t.pola[0].odp], va < vb ? '<' : va > vb ? '>' : '='); }
              else rowne(t.pola[0].odp, va > vb ? 0 : va < vb ? 1 : 2);
              if (poz === 1) rowne([t.a.d, t.b.d].sort().join(), '2,4', 'poziom 1: połowa i ćwiartka');
            }
          });
        });
      });

      test('ułamki: karty, podpowiedzi z rysunkiem, wynik w sesji', function () {
        [1, 2, 3].forEach(function (poz) {
          var s = Session.nowa('Test', ustTematu('ulamki', { poziom: poz, liczba: 10 }));
          rowne(s.zadania.length, 10);
          s.zadania.forEach(function (t, nr) {
            bezBledow(t.polecenie, t.rodzaj); bezBledow(t.mowa, t.rodzaj);
            ok(!/[½⅓¼⅕⅛⅙]/.test(t.mowa), 'mowa bez symboli: ' + t.mowa);
            var k = Zagadki.karta(t, nr);
            var pola = k.querySelectorAll('input.odp').length + (k.querySelector('.tm-opcja') ? 1 : 0) + (k.querySelector('.ul-klik') ? 1 : 0);
            rowne(pola, t.pola.length, t.rodzaj + ': okienka, opcje i kawałki = pola');
            bezBledow(k.innerHTML, t.rodzaj + ' karta');
            bezBledow(T.odpowiedzTekst(t), t.rodzaj + ' odpowiedź');
            var hp = Zagadki.podpowiedz(s, nr);
            ok(hp.kroki.length >= 2, t.rodzaj + ': kroki');
            ok(hp.kroki.some(function (x) { return x.rys; }), t.rodzaj + ': rysunek');
            hp.kroki.forEach(function (x) {
              bezBledow(x.tekst, t.rodzaj); x.zapis.forEach(function (z) { bezBledow(z, t.rodzaj); });
              if (x.rys) { var svg = PodpRysuj.svg(x.rys); ok(svg.indexOf('<svg') === 0, 'rysunek'); bezBledow(svg, 'rysunek ' + t.rodzaj); }
            });
          });
          s.zadania.forEach(function (t, nr) {
            if (t.rodzaj === 'u-zamaluj') { t.zazn = Ul.grupa0(t.o, t.d); Session.ustawPole(s, nr, 0, Ul.wartoscZamalowania(t)); } else rozwiaz(s, nr);
          });
          var w = Session.sprawdz(s);
          ok(w.koniec, 'poziom ' + poz + ': wszystko dobrze – koniec');
        });
      });

      test('ułamki – zamaluj: dotykanie kawałków, zła liczba do poprawy, potem dobra', function () {
        var d = T.def('ulamki');
        var s = Session.nowa('Test', ustTematu('ulamki', { poziom: 2, liczba: 6, rodzaje: ['u-zamaluj'] }));
        var t = s.zadania[0], k = Zagadki.karta(t, 0), kaw = function (i) { return k.querySelector('.ul-kaw[data-i="' + i + '"]'); };
        var klik = function (i) { d.klik({ target: kaw(i) }, t, k); Session.ustawPole(s, 0, 0, Ul.wartoscZamalowania(t)); T.odswiez(k, t); };
        rowne(k.querySelectorAll('.ul-kaw[data-tm-klik]').length, Ul.ileCzesci(t.o), 'każdy kawałek do dotykania');
        var P = Ul.ileCzesci(t.o), cel = P / t.d;
        for (var i = 0; i <= cel; i++) klik(i);   // o jeden za dużo
        ok(kaw(0).classList.contains('ul-wyb'), 'zamalowany');
        rowne(t.pola[0].w, cel + 1);
        klik(cel);
        rowne(t.pola[0].w, cel, 'drugie dotknięcie zmazuje');
        klik(cel);
        s.zadania.forEach(function (x, nr) { if (nr) { x.zazn = Ul.grupa0(x.o, x.d); Session.ustawPole(s, nr, 0, Ul.wartoscZamalowania(x)); } });
        var w = Session.sprawdz(s);
        ok(w.zle.indexOf(0) >= 0 && t.doPoprawy, 'za dużo zamalowane – do poprawy');
        klik(cel);
        rowne(t.pola[0].w, cel, 'dobra liczba kawałków');
        w = Session.sprawdz(s);
        ok(t.rozwiazane && w.koniec, 'poprawione – koniec');
        T.odswiez(k, t);
        rowne(k.querySelectorAll('.ul-kaw.ul-wyb').length, cel, 'zamalowanie zostaje');
        rowne(k.querySelectorAll('.ul-kaw[data-tm-klik]').length, 0, 'zablokowane');
      });

      test('ułamki – wydruk: puste obrazki u ucznia, zamalowane w kluczu, karty po 2 w rzędzie', function () {
        var ark = Druk.przygotuj(ustTematu('ulamki', { liczba: 10, poziom: 3, rodzaje: ['u-zamaluj', 'u-nazwij'] }), { numer: 55 });
        var kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        var uczen = kont.querySelector('.kartka'), klucz = kont.querySelector('.kartka-klucz');
        rowne(uczen.querySelectorAll('.ul-wyb').length, 0, 'u ucznia nic nie zamalowane');
        var cele = ark[0].zadania.filter(function (t) { return t.rodzaj === 'u-zamaluj'; }).reduce(function (a, t) { return a + t.pola[0].odp; }, 0);
        ok(cele > 0, 'są zadania „zamaluj”');
        rowne(klucz.querySelectorAll('.ul-wyb').length, cele, 'klucz: zamalowane kawałki');
        ok(uczen.textContent.indexOf('Pokoloruj') >= 0, 'na kartce: pokoloruj kredką');
        rowne(T.liczby(T.def('ulamki')), [6, 8, 10], 'parzyste liczby zadań – pełne rzędy po 2 karty');
      });

      test('ułamki – zamaluj pizzę: dotykanie kawałków, klucz z zamalowanymi, cukierki osobno', function () {
        var d = T.def('ulamki');
        var s = Session.nowa('Test', ustTematu('ulamki', { poziom: 3, liczba: 6, rodzaje: ['u-pizza'] }));
        var t = s.zadania[0], k = Zagadki.karta(t, 0), kaw = function (i) { return k.querySelector('.ul-kaw[data-i="' + i + '"]'); };
        rowne(k.querySelectorAll('.ul-kaw[data-tm-klik]').length, t.o.n, 'każdy kawałek pizzy do dotykania');
        for (var i = 0; i < t.pola[0].odp; i++) { d.klik({ target: kaw(i) }, t, k); Session.ustawPole(s, 0, 0, Ul.wartoscZamalowania(t)); }
        T.odswiez(k, t);
        rowne(k.querySelectorAll('.ul-kaw.ul-wyb').length, t.pola[0].odp, 'zamalowane kawałki');
        s.zadania.forEach(function (x, nr) { if (nr) { x.zazn = powtIdx(x.pola[0].odp); Session.ustawPole(s, nr, 0, Ul.wartoscZamalowania(x)); } });
        ok(Session.sprawdz(s).koniec, 'wszystko dobrze');
        var ark = Druk.przygotuj(ustTematu('ulamki', { liczba: 6, poziom: 2, rodzaje: ['u-pizza'] }), { numer: 7 });
        var kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        rowne(kont.querySelector('.kartka').querySelectorAll('.ul-wyb').length, 0, 'u ucznia nic nie zamalowane');
        rowne(kont.querySelector('.kartka-klucz').querySelectorAll('.ul-wyb').length, ark[0].zadania.reduce(function (a, x) { return a + x.pola[0].odp; }, 0), 'klucz: zamalowane kawałki');
        // cukierki: papierek zaczyna się pod cukierkiem, a sąsiednie cukierki się nie stykają
        var cuk = Ul.rys({ typ: 'zbior', n: 16, cuk: true, zam: [] }, {}).svg, xs = [];
        cuk.replace(/<polygon points="([\d.]+),[\d.]+ ([\d.]+),/g, function (m, a, b) { xs.push([+a, +b]); });
        var c0 = +/<circle cx="([\d.]+)"/.exec(cuk)[1];
        ok(Math.abs(xs[0][0] - c0) < 11, 'czubek papierka w kółku cukierka');
        ok(xs[2][1] - xs[1][1] >= 15, 'odstęp między cukierkami: ' + (xs[2][1] - xs[1][1]));
      });
      function powtIdx(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

      test('ułamki: ⅕ i ⅛ z podstawy programowej – we wszystkich rodzajach zadań od poziomu 2 i w lekcji', function () {
        [2, 3].forEach(function (poz) {
          ['u-nazwij', 'u-zamaluj', 'u-pizza', 'u-z-liczby', 'u-porownaj'].forEach(function (r) {
            var ma = {}, podp = {};
            for (var i = 0; i < 400; i++) {
              var t = Ul.GEN[r]({ poziom: poz });
              (r === 'u-porownaj' ? [t.a.d, t.b.d] : [t.d]).forEach(function (d) { ma[d] = 1; if (!podp[d]) podp[d] = t; });
            }
            [2, 3, 4, 5, 8].forEach(function (d) { ok(ma[d], r + ', poziom ' + poz + ': jest 1/' + d); });
            [5, 8].forEach(function (d) {
              var h = T.def('ulamki').podpowiedz(podp[d]), tekst = h.kroki.map(function (k) { return k.tekst + ' ' + k.zapis.join(' '); }).join(' ') + ' ' + h.zadanie;
              ok(!/[58] (równe|RÓWNE|talerze|grupy|kawałki (?!są)|kostki|jabłka)/.test(tekst) && !/undefined/.test(tekst), 'odmiana przy ' + d + ': ' + tekst);
              h.kroki.forEach(function (k) { if (k.rys) bezBledow(PodpRysuj.svg(k.rys), r); });
            });
          });
        });
        rowne([Ul.ulamek(1, 8).bier, Ul.ulamek(3, 8).slow, Ul.ulamek(7, 8).bier, Ul.ulamek(3, 8).sym, Ul.ulamek(2, 8).sym, Ul.ulamek(6, 8).sym], ['jedną ósmą', 'trzy ósme', 'siedem ósmych', '⅜', '²⁄₈', '⁶⁄₈']);
        rowne((Ul.talerze({ n: 16, g: 8, rozdane: true }).svg.match(/<rect/g) || []).length, 8, '8 talerzy');
        ok(Ul.talerze({ n: 16, g: 8, rozdane: true }).w < 500, '8 talerzy w dwóch rzędach');
        var l = Lekcje.znajdz('u-piata-osma'), los = Util.zZiarnem(5), dz = {};
        for (var i = 0; i < 40; i++) dz[l.proba(los).dzialanie.split(' : ')[1]] = 1;
        ok(l.kl === 3 && dz[5] && dz[8], 'lekcja o ⅕ i ⅛ ćwiczy oba ułamki');
      });

      test('ułamki: dwa takie same odcinki mają tę samą długość, a zamalowana część zgadza się z ułamkiem', function () {
        function dl(f) {
          var r = U0.rys(U0.zUlamka('pasek', f), {}), w = [], zam = 0, m, re = /<rect class="ul-j"[^>]* width="([\d.]+)"[^>]*fill="([^"]+)"/g;
          while ((m = re.exec(r.svg))) w.push([+m[1], m[2]]);
          var kol = w[0][1];
          w.forEach(function (x) { if (x[1] === kol) zam += x[0]; });
          return { razem: w.reduce(function (s, x) { return s + x[0]; }, 0), zam: zam, w: r.w };
        }
        var U0 = Ul;
        [[2, 1], [3, 1], [4, 1], [4, 2], [5, 1], [8, 1]].forEach(function (p) {
          var d = dl({ d: p[0], k: p[1] });
          ok(Math.abs(d.razem - 400) < 1, '1/' + p[0] + ': cały odcinek ' + d.razem);
          ok(Math.abs(d.zam - 400 * p[1] / p[0]) < 1, p[1] + '/' + p[0] + ': zamalowane ' + d.zam);
        });
      });

      test('ułamki: zapis ½ ⅓ ¼ i słownie, odpowiedzi w kluczu', function () {
        rowne([Ul.NAZWY[2].sym, Ul.NAZWY[3].sym, Ul.NAZWY[4].sym], ['½', '⅓', '¼']);
        rowne([Ul.NAZWY[2].pot, Ul.NAZWY[4].pot, Ul.NAZWY[2].slow], ['połowa', 'ćwiartka', 'jedna druga']);
        var stare = Ul.opcjeNazw({});   // zadanie zapisane, zanim doszły ⅕ i ⅛
        rowne(stare, ['½\njedna druga\n(połowa)', '⅓\njedna trzecia', '¼\njedna czwarta\n(ćwiartka)'], 'opcje słownie; starsze zapisane zadania bez zmian');
        rowne(Ul.opcjeNazw({ opcjeD: [4, 5, 8] }).slice(1), ['⅕\njedna piąta', '⅛\njedna ósma']);
        var t = Ul.GEN['u-zamaluj']({ poziom: 2 });
        ok(/^zamaluj \d+ (kawałek|kawałki|kawałków|kostkę|kostki|kostek|część|części|jabłko|jabłka|jabłek)$/.test(T.odpowiedzTekst(Object.assign(t, { temat: 'ulamki' }))), T.odpowiedzTekst(t));
        rowne([Ul.ulamek(2, 3).sym, Ul.ulamek(3, 5).sym, Ul.ulamek(1, 6).sym, Ul.ulamek(2, 4).sym], ['⅔', '⅗', '⅙', '²⁄₄']);
        rowne([Ul.ulamek(1, 3).bier, Ul.ulamek(2, 3).bier, Ul.ulamek(3, 5).slow, Ul.ulamek(5, 6).bier, Ul.ulamek(1, 2).bier], ['jedną trzecią', 'dwie trzecie', 'trzy piąte', 'pięć szóstych', 'jedną drugą']);
        var tp = Ul.GEN['u-pizza']({ poziom: 2 });
        ok(/^zamaluj \d+ (kawałek|kawałki|kawałków)$/.test(T.odpowiedzTekst(Object.assign(tp, { temat: 'ulamki' }))), T.odpowiedzTekst(tp));
        var svg = Ul.talerze({ n: 12, g: 2, rozdane: true }).svg;
        rowne((svg.match(/<circle/g) || []).length, 12, 'na talerzach 12 cukierków');
        rowne((Ul.talerze({ n: 12, g: 3, rozdane: true }).svg.match(/<rect/g) || []).length, 3, '3 talerze');
      });
    }

    // ------------------------------------------------------------------
    if (window.Wzory) {
      grupa('Tematy: 🔴🔵🔵 wzory i porządki (js/wzory.js)');
      var Wz = Wzory;
      var idy = function (l) { return l.map(Wz.id); };

      test('rytm: jedna dobra odpowiedź (tylko jedno wypełnienie okienek powtarza wzór), poziomy', function () {
        [1, 2, 3].forEach(function (poz) {
          ['wz-rytm', 'wz-brak'].forEach(function (r) {
            wiele('wzory', poz, r, 60).forEach(function (t) {
              odpOk(t);
              rowne(t.pola.length, t.luki.length, t.klucz + ': pole na każde okienko');
              ok(t.luki.every(function (j) { return j >= 0 && j < t.seq.length; }), 'okienka w ciągu');
              if (t.liczby) {
                ok(poz > 1, 'liczby dopiero od średnich');
                var v = t.seq.map(function (x) { return x.liczba; });
                ok(v.every(function (x, i) { return i === 0 || x - v[i - 1] === t.krok; }), 'stały skok ' + t.krok + ': ' + v);
                ok(v.every(function (x) { return x >= 0 && x <= 100; }), 'liczby 0–100: ' + v);
                rowne(t.pola.map(function (p) { return p.odp; }), t.luki.map(function (j) { return v[j]; }), 'odpowiedź = liczby w okienkach');
                if (poz === 2) ok(t.krok > 0, 'średnie: liczby rosną');
                return;
              }
              var pal = idy(t.paleta), w = Wz.wypelnienia(idy(t.seq), t.luki, pal);
              rowne(w.length, 1, t.klucz + ': dokładnie jedno wypełnienie daje rytm');
              rowne(w[0], t.pola.map(function (p) { return p.odp; }), 'to jest dobra odpowiedź');
              rowne(pal.filter(function (x, i) { return pal.indexOf(x) === i; }).length, pal.length, 'obrazki do wyboru różne');
              ok(pal.length >= 3 && pal.length <= 4, '3–4 obrazki do wyboru');
              rowne(Wz.okres(idy(t.seq)), t.wzor.length, 'kawałek, który się powtarza = wzór ' + t.wzor);
              if (r === 'wz-rytm') {
                ok(t.luki[0] >= 2 * t.wzor.length, 'przed okienkiem widać co najmniej dwa całe kawałki');
                rowne(t.luki[t.luki.length - 1], t.seq.length - 1, 'okienka na końcu');
              }
              if (poz === 1) { ok(['AB', 'AAB', 'ABB'].indexOf(t.wzor) >= 0, 'proste: krótkie wzory'); rowne(t.luki.length, 1, 'proste: jedno okienko'); }
              if (poz === 3 && r === 'wz-rytm') rowne(t.luki.length, 2, 'trudne: dwa okienka');
              ok(t.seq.length <= 11, 'najwyżej 11 obrazków w rzędzie');
            });
          });
        });
        rowne(Wz.okres(['a', 'b', 'a', 'b', 'a']), 2);
        rowne(Wz.okres(['a', 'b', 'b', 'a', 'b']), null, 'za krótko na dwa kawałki');
      });

      test('co nie pasuje: dokładnie jeden odstający, w jednej cesze', function () {
        [1, 2, 3].forEach(function (poz) {
          wiele('wzory', poz, 'wz-niepasuje', 80).forEach(function (t) {
            var o = Wz.odstajace(t.el);
            rowne(o.length, 1, t.klucz + ': jedna cecha z jednym innym');
            rowne(o[0] && o[0].i, t.pola[0].odp, 'odstający = odpowiedź');
            rowne(o[0] && o[0].cecha, t.cecha, 'cecha ' + t.cecha);
            rowne(t.el.length, poz === 3 ? 5 : 4, 'liczba obrazków');
            if (poz === 1) ok(['kolor', 'ksztalt'].indexOf(t.cecha) >= 0, 'proste: kolor albo kształt');
            rowne(t.opcje.length, t.el.length, 'opcja na każdy obrazek');
          });
        });
      });

      test('sortowanie: każdy obrazek do jednego pudełka (wg cechy), w pudełku co najmniej 2, wyżej druga cecha się zmienia', function () {
        [1, 2, 3].forEach(function (poz) {
          wiele('wzory', poz, 'wz-sortuj', 60).forEach(function (t) {
            var kl = { kolor: 'k', ksztalt: 'f', rodzaj: 'kat' }[t.cecha];
            t.el.forEach(function (x, j) { rowne(t.pudla[t.pola[j].odp].v, x[kl], t.klucz + ': obrazek ' + j + ' w swoim pudełku'); });
            t.pudla.forEach(function (p, b) { ok(t.pola.filter(function (q) { return q.odp === b; }).length >= 2, 'pudełko ' + p.et + ': co najmniej 2'); });
            rowne(t.pudla.length, poz === 3 ? 3 : 2, 'liczba pudełek');
            rowne(t.el.length, { 1: 6, 2: 8, 3: 9 }[poz], 'liczba obrazków');
            if (poz > 1 && t.cecha !== 'rodzaj') {
              var inna = t.cecha === 'kolor' ? 'f' : 'k';
              ok(t.el.some(function (x) { return x[inna] !== t.el[0][inna]; }), 'druga cecha się zmienia (pułapka: sortuj według jednej)');
            }
            if (poz === 1 && t.cecha !== 'rodzaj') ok(t.el.every(function (x) { return x[t.cecha === 'kolor' ? 'f' : 'k'] === t.el[0][t.cecha === 'kolor' ? 'f' : 'k']; }), 'proste: tylko jedna cecha się zmienia');
          });
        });
      });

      test('porządek: numery 1…n zgodne z wielkością, długością albo liczbą; nie ułożone od razu', function () {
        [1, 2, 3].forEach(function (poz) {
          wiele('wzory', poz, 'wz-porzadek', 60).forEach(function (t) {
            var n = t.el.length, r = t.pola.map(function (p) { return p.odp; }), v = t.el.map(Wz.wartosc);
            rowne(r.slice().sort(), r.map(function (x, i) { return i + 1; }), t.klucz + ': numery 1…' + n);
            rowne(v.filter(function (x, i) { return v.indexOf(x) === i; }).length, n, 'różne wartości');
            t.el.forEach(function (x, i) { t.el.forEach(function (y, j) { if (r[i] < r[j]) ok(t.mal ? v[i] > v[j] : v[i] < v[j], 'kolejność ' + v[i] + ' / ' + v[j]); }); });
            ok(r.some(function (x, i) { return x !== i + 1; }), 'nie są już ułożone');
            rowne(n, { 1: 3, 2: 4 }[poz] || n, 'liczba rzeczy');
            if (poz < 3) ok(!t.mal, 'od najmniejszego');
            if (t.typ === 'liczba') ok(v.every(function (x) { return x >= 10 && x <= 99; }), 'liczby dwucyfrowe');
          });
        });
      });

      test('wzory: karty, podpowiedzi z rysunkiem, polecenia do czytania, wynik w sesji', function () {
        [1, 2, 3].forEach(function (poz) {
          var s = Session.nowa('Test', ustTematu('wzory', { poziom: poz, liczba: 10 }));
          rowne(s.zadania.length, 10);
          s.zadania.forEach(function (t, nr) {
            bezBledow(t.polecenie, t.rodzaj); bezBledow(t.mowa, t.rodzaj);
            ok(t.mowa && t.mowa.length > 10, 'polecenie do czytania na głos');
            var k = Zagadki.karta(t, nr), pola;
            if (t.rodzaj === 'wz-rytm' || t.rodzaj === 'wz-brak') pola = t.liczby ? k.querySelectorAll('input.odp').length : k.querySelectorAll('.wz-luka[data-luka]').length;
            else if (t.rodzaj === 'wz-niepasuje') pola = k.querySelector('.tm-opcja') ? 1 : 0;
            else if (t.rodzaj === 'wz-sortuj') pola = k.querySelectorAll('.wz-stol .wz-sort').length;
            else pola = k.querySelectorAll('.wz-por').length;
            rowne(pola, t.pola.length, t.rodzaj + ': elementy do dotykania = pola');
            ok(k.querySelector('svg'), 'obrazki na karcie');
            bezBledow(k.innerHTML, t.rodzaj + ' karta');
            bezBledow(T.odpowiedzTekst(t), t.rodzaj + ' odpowiedź');
            var hp = Zagadki.podpowiedz(s, nr);
            ok(hp.kroki.length >= 2, t.rodzaj + ': kroki');
            ok(hp.kroki.some(function (x) { return x.rys; }), t.rodzaj + ': rysunek w podpowiedzi');
            hp.kroki.forEach(function (x) {
              bezBledow(x.tekst, t.rodzaj); x.zapis.forEach(function (z) { bezBledow(z, t.rodzaj); });
              if (x.rys) { var svg = PodpRysuj.svg(x.rys); ok(svg.indexOf('<svg') === 0, 'rysunek'); bezBledow(svg, 'rysunek ' + t.rodzaj); }
            });
            if (t.rodzaj === 'wz-rytm' && !t.liczby) ok(hp.kroki.some(function (x) { return /cały kawałek/.test(x.tekst); }), 'błąd: powtarzanie tylko ostatniego obrazka');
            if (t.rodzaj === 'wz-sortuj') ok(hp.kroki[0].tekst.indexOf('jedną cechę') >= 0, 'sortuj według jednej cechy');
          });
          s.zadania.forEach(function (t, nr) { rozwiaz(s, nr); });
          var w = Session.sprawdz(s);
          ok(w.koniec, 'poziom ' + poz + ': wszystko dobrze – koniec');
          rowne(s.zadania.filter(function (t) { return t.punkty === 1; }).length, 10, 'punkt za każde zadanie');
        });
      });

      test('wzory – dotyk: okienka rytmu, pudełka, numery kolejki; zły do poprawy, potem dobrze', function () {
        var d = T.def('wzory'), s = null;
        for (var pr = 0; pr < 60 && !s; pr++) {
          var x = Session.nowa('Test', ustTematu('wzory', { poziom: 3, liczba: 10, rodzaje: ['wz-rytm', 'wz-sortuj', 'wz-porzadek'] }));
          if (x.zadania.some(function (t) { return t.rodzaj === 'wz-rytm' && !t.liczby; })) s = x;
        }
        ok(s, 'jest rytm z obrazkami');
        var klik = function (k, t, sel) { Wz.klik({ target: k.querySelector(sel), type: 'click' }, t, k, s); };
        var nr = s.zadania.map(function (t) { return t.rodzaj === 'wz-rytm' && !t.liczby; }).indexOf(true), t = s.zadania[nr], k = Zagadki.karta(t, nr);
        var zla = (t.pola[0].odp + 1) % t.paleta.length;
        klik(k, t, '.wz-opc[data-wybor="' + zla + '"]');
        rowne(t.pola[0].w, zla, 'obrazek z palety trafia do pierwszego okienka');
        rowne(t.aktywna, 1, 'potem aktywne drugie okienko');
        ok(k.querySelector('.wz-luka[data-luka="0"] svg'), 'obrazek widać w okienku');
        klik(k, t, '.wz-opc[data-wybor="' + t.pola[1].odp + '"]');
        rowne(t.pola[1].w, t.pola[1].odp, 'drugie okienko');
        klik(k, t, '.wz-luka[data-luka="0"]');
        rowne(t.pola[0].w, null, 'dotknięcie okienka – cofa');
        klik(k, t, '.wz-opc[data-wybor="' + zla + '"]');
        rowne(t.pola[0].w, zla, 'znowu wpisane do pustego okienka');

        var ns = s.zadania.map(function (q) { return q.rodzaj; }).indexOf('wz-sortuj'), ts = s.zadania[ns], ks = Zagadki.karta(ts, ns);
        klik(ks, ts, '.wz-sort[data-i="0"]');
        rowne(ts.wyb, 0, 'obrazek wybrany');
        ok(ks.querySelector('.wz-sort[data-i="0"]').classList.contains('wz-wybrany'), 'wybrany podświetlony');
        klik(ks, ts, '.wz-pudlo[data-pudlo="' + ts.pola[0].odp + '"]');
        rowne(ts.pola[0].w, ts.pola[0].odp, 'w pudełku');
        ok(ks.querySelectorAll('.wz-pudlo')[ts.pola[0].odp].querySelector('.wz-sort[data-i="0"]'), 'obrazek widać w pudełku');
        rowne(ts.wyb, null, 'wybór zdjęty');

        var np = s.zadania.map(function (q) { return q.rodzaj; }).indexOf('wz-porzadek'), tp = s.zadania[np], kp = Zagadki.karta(tp, np);
        klik(kp, tp, '.wz-por[data-i="2"]'); klik(kp, tp, '.wz-por[data-i="0"]');
        rowne([tp.pola[2].w, tp.pola[0].w], [1, 2], 'numery po kolei');
        klik(kp, tp, '.wz-por[data-i="2"]');
        rowne(tp.pola[2].w, null, 'drugie dotknięcie cofa numer');
        klik(kp, tp, '.wz-por[data-i="1"]');
        rowne(tp.pola[1].w, 1, 'wolny numer 1 wraca');
        ok(kp.querySelector('.wz-miejsce-el svg'), 'kolejka u góry pokazuje ułożone');

        s.zadania.forEach(function (q, j) { if (j !== nr) rozwiaz(s, j); });
        var w = Session.sprawdz(s);
        ok(w.zle.indexOf(nr) >= 0 && t.doPoprawy, 'zły rytm – do poprawy');
        T.odswiez(k, t);
        ok(k.querySelector('.wz-luka.wz-zla'), 'złe okienko na czerwono');
        klik(k, t, '.wz-luka[data-luka="0"]');
        klik(k, t, '.wz-opc[data-wybor="' + t.pola[0].odp + '"]');
        w = Session.sprawdz(s);
        ok(t.rozwiazane && w.koniec, 'poprawione – koniec');
        d.klik({ target: k.querySelector('.wz-opc'), type: 'click' }, t, k);
        rowne(t.pola[0].w, t.pola[0].odp, 'po rozwiązaniu nic się nie zmienia');
      });

      test('wzory – wydruk: puste okienka u ucznia, odpowiedzi w kluczu, pełne rzędy po 2 karty', function () {
        var ark = Druk.przygotuj(ustTematu('wzory', { liczba: 10, poziom: 2 }), { numer: 77 });
        var kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        var uczen = kont.querySelector('.kartka'), klucz = kont.querySelector('.kartka-klucz'), z = ark[0].zadania;
        rowne(uczen.querySelectorAll('.tm-karta').length, 10);
        rowne(uczen.querySelectorAll('.wz-luka.wz-pelna').length, 0, 'u ucznia puste okienka');
        ok([].every.call(uczen.querySelectorAll('.wz-litera, .wz-ranga'), function (e) { return e.textContent === ''; }), 'u ucznia puste kratki na litery i numery');
        var luki = z.filter(function (t) { return t.paleta; }).reduce(function (a, t) { return a + t.luki.length; }, 0);
        rowne(klucz.querySelectorAll('.wz-luka.wz-pelna').length, luki, 'w kluczu obrazki w okienkach');
        var so = z.filter(function (t) { return t.rodzaj === 'wz-sortuj'; }).reduce(function (a, t) { return a + t.el.length; }, 0);
        rowne([].filter.call(klucz.querySelectorAll('.wz-litera'), function (e) { return /^[ABC]$/.test(e.textContent); }).length, so, 'w kluczu litery pudełek');
        var po = z.filter(function (t) { return t.rodzaj === 'wz-porzadek'; }).reduce(function (a, t) { return a + t.el.length; }, 0);
        rowne([].filter.call(klucz.querySelectorAll('.wz-ranga'), function (e) { return /^\d$/.test(e.textContent); }).length, po, 'w kluczu numery kolejności');
        rowne(T.liczby(T.def('wzory')), [6, 8, 10], 'parzyste liczby zadań – pełne rzędy po 2 karty');
        ok(['Proste', 'Średnie'].every(function (n, i) { return T.def('wzory').poziomy[i + 1].nazwa === n; }) && !/klas/.test(JSON.stringify(T.def('wzory').poziomy)), 'poziomy bez numerów klas');
        rowne(T.KOLEJNOSC_DZIALOW.indexOf('btn-temat-wzory'), T.KOLEJNOSC_DZIALOW.indexOf('btn-temat-liczby') + 1, 'kafelek zaraz po „Liczbach” (klasa 1)');
      });
    }

    grupa('Tematy: formularz i wydruk');

    test('formularz: karta każdego tematu, zapis i odczyt ustawień, błąd bez rodzaju', function () {
      var f = document.createElement('form');
      f.appendChild(Util.el('p', { id: 'ostrzezenie-pula' }));
      T.zbudujFormularz(f);
      rowne([].map.call(f.querySelectorAll('.karta-temat'), function (k) { return k.dataset.temat; }), Object.keys(T.defs));
      ['zegar', 'pieniadze', 'miary', 'kalendarz', 'dwakroki', 'tysiac', 'kolejnosc', 'reszta'].forEach(function (id) { ok(T.jest(id), 'temat ' + id); });
      T.wypelnijFormularz(f, 'zegar', { rodzaje: ['zegar-doba'], poziom: 4, liczba: 12 });
      rowne(T.czytajFormularz(f, 'zegar'), { id: 'zegar', rodzaje: ['zegar-doba'], poziom: 4, liczba: 12 });
      T.wypelnijFormularz(f, 'pieniadze', null);
      var u = T.czytajFormularz(f, 'pieniadze');
      rowne(u.rodzaje, T.def('pieniadze').domyslne.rodzaje);
      u.rodzaje = [];
      ok(T.bledy(u)['temat-pieniadze'], 'błąd bez rodzaju');
      rowne(T.ustawienia('zegar', { rodzaje: ['xx', 'zegar-ustaw'], poziom: 9, liczba: 7 }), { rodzaje: ['zegar-ustaw'], poziom: 2, liczba: 9, id: 'zegar' });
    });

    test('wydruk: karta z zadaniami tematu, klucz z odpowiedziami (wskazówki, monety, opcje)', function () {
      Object.keys(T.defs).filter(function (id) { return !T.defs[id].bezDruku; }).forEach(function (id) {
        var ark = Druk.przygotuj(ustTematu(id, { liczba: 10, poziom: 3 }), { numer: 4321 });
        var ark2 = Druk.przygotuj(ustTematu(id, { liczba: 10, poziom: 3 }), { numer: 4321 });
        rowne(ark[0].zadania.map(function (t) { return t.klucz; }), ark2[0].zadania.map(function (t) { return t.klucz; }), 'ten sam numer – te same zadania');
        var kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        var kartki = kont.querySelectorAll('.kartka');
        ok(kartki.length >= 2, 'kartka + klucz');
        var uczen = kartki[0];
        rowne(uczen.querySelectorAll('.tm-karta').length, ark[0].zadania.length);
        ok(uczen.querySelector('.dr-zagadki.dr-temat-' + id), 'sekcja tematu');
        ok(uczen.querySelector('.dr-sekcja').textContent.indexOf(T.def(id).nazwa) >= 0, 'nazwa sekcji');
        rowne(uczen.querySelectorAll('.tm-karta button').length, 0, 'bez przycisków na kartce');
        ok([].every.call(uczen.querySelectorAll('input'), function (x) { return x.value === ''; }), 'puste okienka');
        var klucz = kont.querySelector('.kartka-klucz');
        ark[0].zadania.forEach(function (t, i) {
          var k = klucz.querySelectorAll('.tm-karta')[i];
          ok(k, 'karta w kluczu ' + i);
          if (t.rodzaj === 'zegar-ustaw') ok(k.querySelector('.tm-wsk-h').getAttribute('transform') === 'rotate(' + Z.katH(t.h, t.m) + ')', 'wskazówki w kluczu');
          if (t.rodzaj === 'pien-placenie') rowne(k.querySelectorAll('.tm-pien.wybrana').length, t.rozw.length, 'monety w kluczu');
          if (t.opcje) rowne(k.querySelectorAll('.tm-opcja.wybrana').length, 1, 'opcja w kluczu');
          [].forEach.call(k.querySelectorAll('input'), function (inp) { ok(inp.value !== '', 'odpowiedź w kluczu'); });
          ok(Druk.odpowiedz(t).indexOf('undefined') < 0, Druk.odpowiedz(t));
        });
        ok(Druk.opisUstawien(ark[0].ust).indexOf(T.def(id).nazwa) === 0, Druk.opisUstawien(ark[0].ust));
        rowne(Druk.maxPunktow(ark[0]), ark[0].zadania.length);
      });
    });
  };
})();
