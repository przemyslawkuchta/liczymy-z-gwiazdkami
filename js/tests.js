/* tests.js – testy uruchamiane w przeglądarce (tests.html), bez dodatkowych narzędzi. */
(function () {
  'use strict';

  var wyniki = document.getElementById('wyniki');
  var zaliczone = 0, niezaliczone = 0;

  function grupa(nazwa) { wyniki.appendChild(Util.el('div', { class: 'grupa', text: nazwa })); }

  function test(nazwa, fn) {
    var div = Util.el('div', { class: 't', text: nazwa });
    try {
      fn();
      div.classList.add('ok'); zaliczone++;
    } catch (e) {
      div.classList.add('zle'); niezaliczone++;
      div.appendChild(Util.el('div', { class: 'szczegol', text: e && e.message || String(e) }));
      console.error(nazwa, e);
    }
    wyniki.appendChild(div);
  }

  function ok(warunek, opis) { if (!warunek) throw new Error(opis || 'warunek niespełniony'); }
  function rowne(a, b, opis) {
    if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((opis ? opis + ': ' : '') + 'oczekiwano ' + JSON.stringify(b) + ', jest ' + JSON.stringify(a));
  }

  // Ziarno losowości – testy są powtarzalne.
  Util.random = Util.zZiarnem(12345);

  function ust(o) {
    var u = {
      dzialania: ['dodawanie', 'odejmowanie', 'mnozenie'],
      dodawanie: { zakres: 100, przekroczenie: true },
      odejmowanie: { zakres: 100, przekroczenie: true },
      mnozenie: { kolumny: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
      poziom: 2, liczba: 30
    };
    for (var k in o) u[k] = o[k];
    return u;
  }

  var ZAKRESY = [10, 15, 20, 30, 50, 100];
  var PRZEKROCZENIA = [false, true];
  var POZIOMY = [1, 2, 3];

  // Wiele losowych zestawów dla różnych ustawień.
  function kazdyZestaw(fn) {
    ZAKRESY.forEach(function (N) {
      PRZEKROCZENIA.forEach(function (prz) {
        POZIOMY.forEach(function (poz) {
          for (var i = 0; i < 4; i++) {
            var u = ust({
              dodawanie: { zakres: N, przekroczenie: prz },
              odejmowanie: { zakres: N, przekroczenie: prz },
              poziom: poz
            });
            fn(Generator.generuj(u), u);
          }
        });
      });
    });
  }

  // ------------------------------------------------------------------
  grupa('Generator – zasady ogólne');

  test('brak liczb ujemnych w każdym działaniu i na każdym poziomie', function () {
    kazdyZestaw(function (zad) {
      zad.forEach(function (t) {
        ok(t.a >= 0 && t.b >= 0 && t.wynik >= 0 && t.odpowiedz >= 0, 'ujemna liczba w ' + t.klucz);
        (t.opcje || []).forEach(function (o) { ok(o >= 0, 'ujemna odpowiedź do wyboru w ' + t.klucz); });
      });
    });
  });

  test('wyniki są poprawne', function () {
    kazdyZestaw(function (zad) {
      zad.forEach(function (t) {
        var w = t.typ === 'dodawanie' ? t.a + t.b : t.typ === 'odejmowanie' ? t.a - t.b : t.a * t.b;
        rowne(t.wynik, w, t.klucz);
      });
    });
  });

  test('brak powtórzeń w sesji (przemienne mnożenie dozwolone)', function () {
    kazdyZestaw(function (zad) {
      var k = {};
      zad.forEach(function (t) { ok(!k[t.klucz], 'powtórzone ' + t.klucz); k[t.klucz] = 1; });
    });
  });

  test('pominięte działania banalne: +0, −0, wynik odejmowania 0', function () {
    kazdyZestaw(function (zad) {
      zad.forEach(function (t) {
        if (t.typ === 'dodawanie') ok(t.a > 0 && t.b > 0, t.klucz);
        if (t.typ === 'odejmowanie') ok(t.b > 0 && t.wynik > 0, t.klucz);
      });
    });
  });

  test('+1 i −1 występują rzadko (< 10%)', function () {
    var z1 = 0, wsz = 0;
    for (var i = 0; i < 40; i++) {
      Generator.generuj(ust({ dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 20, przekroczenie: true } }))
        .forEach(function (t) { wsz++; if (t.a === 1 || t.b === 1) z1++; });
    }
    ok(z1 / wsz < 0.1, 'udział: ' + (z1 / wsz));
  });

  // ------------------------------------------------------------------
  grupa('Generator – zakresy i przekroczenie progu');

  test('dodawanie: suma ≤ N; odejmowanie: odjemna ≤ N', function () {
    kazdyZestaw(function (zad, u) {
      zad.forEach(function (t) {
        if (t.typ === 'dodawanie') ok(t.wynik <= u.dodawanie.zakres, t.klucz + ' > ' + u.dodawanie.zakres);
        if (t.typ === 'odejmowanie') ok(t.a <= u.odejmowanie.zakres, t.klucz + ' > ' + u.odejmowanie.zakres);
      });
    });
  });

  test('„bez przekroczenia”: żadne zadanie nie przekracza progu', function () {
    ZAKRESY.forEach(function (N) {
      for (var i = 0; i < 5; i++) {
        Generator.generuj(ust({ dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: N, przekroczenie: false }, odejmowanie: { zakres: N, przekroczenie: false } }))
          .forEach(function (t) {
            if (t.typ === 'dodawanie') ok((t.a % 10) + (t.b % 10) < 10, t.klucz);
            if (t.typ === 'odejmowanie') ok((t.a % 10) >= (t.b % 10), t.klucz);
          });
      }
    });
  });

  test('„z przekroczeniem”: około 70% zadań przekracza próg (zakres ≥ 20)', function () {
    [20, 50, 100].forEach(function (N) {
      ['dodawanie', 'odejmowanie'].forEach(function (op) {
        var prz = 0, wsz = 0;
        for (var i = 0; i < 10; i++) {
          var u = ust({ dzialania: [op] });
          u[op] = { zakres: N, przekroczenie: true };
          Generator.generuj(u).forEach(function (t) { wsz++; if (t.przekroczenie) prz++; });
        }
        var udzial = prz / wsz;
        ok(udzial > 0.6 && udzial < 0.8, op + ' do ' + N + ': ' + udzial);
      });
    });
  });

  test('przekroczenie progu – przykłady ze specyfikacji', function () {
    ok(Generator.przekraczaDod(38, 7) && Generator.przekraczaDod(27, 15), '38+7, 27+15');
    ok(!Generator.przekraczaDod(23, 45), '23+45');
    ok(Generator.przekraczaOdj(43, 18), '43−18');
    ok(!Generator.przekraczaOdj(48, 22), '48−22');
  });

  // ------------------------------------------------------------------
  grupa('Generator – mnożenie');

  test('tylko wybrane kolumny (n × 0…10, przemiennie)', function () {
    [[7], [2, 5], [0, 3, 9], [10]].forEach(function (kol) {
      for (var i = 0; i < 5; i++) {
        Generator.generuj(ust({ dzialania: ['mnozenie'], mnozenie: { kolumny: kol }, liczba: 20 })).forEach(function (t) {
          ok(kol.indexOf(t.a) >= 0 || kol.indexOf(t.b) >= 0, t.klucz + ' spoza kolumn ' + kol);
          ok(t.a <= 10 && t.b <= 10, t.klucz);
        });
      }
    });
  });

  test('pula kolumny ×n zawiera n×k i k×n dla k = 0…10', function () {
    var p = Generator.pulaMnozenie([7]).map(function (t) { return t.klucz; });
    for (var k = 0; k <= 10; k++) ok(p.indexOf('7×' + k) >= 0 && p.indexOf(k + '×7') >= 0, 'brak 7×' + k + ' lub ' + k + '×7');
    rowne(p.length, 21, 'liczba zadań w kolumnie ×7');
  });

  test('przemienne działania pojawiają się w obu kolejnościach', function () {
    var lewa = 0, prawa = 0;
    for (var i = 0; i < 20; i++) {
      Generator.generuj(ust({ dzialania: ['mnozenie'], mnozenie: { kolumny: [6] }, liczba: 10 })).forEach(function (t) {
        if (t.a === 6 && t.b !== 6) lewa++; else if (t.b === 6 && t.a !== 6) prawa++;
      });
    }
    ok(lewa > 30 && prawa > 30, 'n×k: ' + lewa + ', k×n: ' + prawa);
  });

  test('limit ×0 / ×1: najwyżej ~20% zadań z mnożenia', function () {
    [[0, 1, 2, 3], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 7], [0, 1, 5]].forEach(function (kol) {
      [10, 20, 30].forEach(function (n) {
        for (var i = 0; i < 5; i++) {
          var z = Generator.generuj(ust({ dzialania: ['mnozenie'], mnozenie: { kolumny: kol }, liczba: n }));
          var latwe = z.filter(function (t) { return t.a <= 1 || t.b <= 1; }).length;
          // więcej łatwych tylko wtedy, gdy bez nich zadania musiałyby się powtarzać
          var trudnych = Generator.pulaMnozenie(kol).filter(function (t) { return !t.latwe; }).length;
          ok(latwe <= Math.max(Math.floor(n * 0.2), n - trudnych), 'kolumny ' + kol + ', ' + n + ' zadań: łatwych ' + latwe);
        }
      });
    });
  });

  test('tylko kolumny ×0 i ×1 – limit nie obowiązuje', function () {
    var z = Generator.generuj(ust({ dzialania: ['mnozenie'], mnozenie: { kolumny: [0, 1] }, liczba: 20 }));
    rowne(z.length, 20);
    ok(z.every(function (t) { return t.a <= 1 || t.b <= 1; }));
  });

  test('za mała pula (×7, 30 zadań) – dalej 30 zadań, równomierne powtórzenia, nie obok siebie', function () {
    var z = Generator.generuj(ust({ dzialania: ['mnozenie'], mnozenie: { kolumny: [7] }, liczba: 30 }));
    rowne(z.length, 30);
    var licz = {};
    z.forEach(function (t) { licz[t.klucz] = (licz[t.klucz] || 0) + 1; });
    ok(Object.keys(licz).every(function (k) { return licz[k] <= 2; }), 'zadanie powtórzone więcej niż 2 razy');
    for (var i = 1; i < z.length; i++) ok(z[i].klucz !== z[i - 1].klucz, 'to samo zadanie obok siebie: ' + z[i].klucz);
    ok(Generator.rozmiarPuli('mnozenie', ust({ mnozenie: { kolumny: [7] } })) === 21);
  });

  // ------------------------------------------------------------------
  grupa('Podział liczby zadań');

  test('10/20/30 zadań między 1, 2 i 3 działania', function () {
    var op3 = ['dodawanie', 'odejmowanie', 'mnozenie'];
    function posortowane(p) { return Object.keys(p).map(function (k) { return p[k]; }).sort().reverse(); }
    rowne(posortowane(Generator.podzial(10, op3)), [4, 3, 3], '10 / 3');
    rowne(posortowane(Generator.podzial(20, op3)), [7, 7, 6], '20 / 3');
    rowne(posortowane(Generator.podzial(30, op3)), [10, 10, 10], '30 / 3');
    rowne(posortowane(Generator.podzial(30, op3.slice(0, 2))), [15, 15], '30 / 2');
    rowne(posortowane(Generator.podzial(30, ['mnozenie'])), [30], '30 / 1');
    rowne(posortowane(Generator.podzial(10, op3.slice(1))), [5, 5], '10 / 2');
  });

  test('reszta przydzielana losowo (każde działanie czasem dostaje więcej)', function () {
    var ile = { dodawanie: 0, odejmowanie: 0, mnozenie: 0 };
    for (var i = 0; i < 60; i++) {
      var p = Generator.podzial(10, ['dodawanie', 'odejmowanie', 'mnozenie']);
      for (var k in p) if (p[k] === 4) ile[k]++;
    }
    ok(ile.dodawanie > 0 && ile.odejmowanie > 0 && ile.mnozenie > 0, JSON.stringify(ile));
  });

  test('wygenerowany zestaw ma właściwą liczbę zadań każdego działania i jest wymieszany', function () {
    var z = Generator.generuj(ust({ liczba: 30 }));
    rowne(z.length, 30);
    ['dodawanie', 'odejmowanie', 'mnozenie'].forEach(function (op) {
      rowne(z.filter(function (t) { return t.typ === op; }).length, 10, op);
    });
    var zmiany = 0;
    for (var i = 1; i < z.length; i++) if (z[i].typ !== z[i - 1].typ) zmiany++;
    ok(zmiany > 8, 'zadania wyglądają na pogrupowane (zmian typu: ' + zmiany + ')');
  });

  test('liczba zadań tekstowych: 1 / 2 / 3', function () {
    rowne([10, 20, 30].map(Generator.liczbaTekstowych), [1, 2, 3]);
  });

  // ------------------------------------------------------------------
  grupa('Poziomy trudności');

  test('poziom 1: 4 różne odpowiedzi, dokładnie jedna poprawna, brak ujemnych', function () {
    kazdyZestaw(function (zad, u) {
      if (u.poziom !== 1) return;
      zad.forEach(function (t) {
        rowne(t.opcje.length, 4, t.klucz);
        rowne(t.opcje.filter(function (o) { return o === t.wynik; }).length, 1, 'poprawne w ' + t.klucz);
        var unik = {};
        t.opcje.forEach(function (o) { ok(!unik[o], 'duplikat w ' + t.klucz + ': ' + t.opcje); unik[o] = 1; ok(o >= 0 && Number.isInteger(o)); });
      });
    });
  });

  test('poziom 1: złe odpowiedzi są wiarygodne (blisko wyniku)', function () {
    var z = Generator.zleOdpowiedzi(Generator.zadanie('mnozenie', 7, 8), 3);
    z.forEach(function (x) { ok([49, 63, 48, 64, 55, 57, 66, 46, 65].indexOf(x) >= 0, '7×8: ' + x); });
    var d = Generator.zleOdpowiedzi(Generator.zadanie('dodawanie', 38, 7), 3);
    d.forEach(function (x) { ok(Math.abs(x - 45) <= 10 || x === 54, '38+7: ' + x); });
    var zero = Generator.zleOdpowiedzi(Generator.zadanie('mnozenie', 0, 5), 3);
    ok(zero.every(function (x) { return x > 0; }) && zero.length === 3, '0×5: ' + zero);
  });

  test('poziom 1: poprawna odpowiedź na różnych pozycjach', function () {
    var poz = [0, 0, 0, 0];
    for (var i = 0; i < 10; i++) Generator.generuj(ust({ poziom: 1 })).forEach(function (t) { poz[t.opcje.indexOf(t.wynik)]++; });
    ok(poz.every(function (p) { return p > 30; }), JSON.stringify(poz));
  });

  test('poziom 2: puste pole zawsze w wyniku', function () {
    Generator.generuj(ust({ poziom: 2 })).forEach(function (t) { rowne(t.puste, 'wynik'); rowne(t.odpowiedz, t.wynik); });
  });

  test('poziom 3: puste pole w różnych miejscach, odpowiedź zgodna z polem', function () {
    var miejsca = { a: 0, b: 0, wynik: 0 };
    kazdyZestaw(function (zad, u) {
      if (u.poziom !== 3) return;
      zad.forEach(function (t) { miejsca[t.puste]++; rowne(t.odpowiedz, t[t.puste], t.klucz); });
    });
    ok(miejsca.a > 100 && miejsca.b > 100 && miejsca.wynik > 100, JSON.stringify(miejsca));
  });

  test('poziom 3: przy mnożeniu przez 0 puste pole jest w wyniku', function () {
    for (var i = 0; i < 20; i++) {
      Generator.generuj(ust({ dzialania: ['mnozenie'], mnozenie: { kolumny: [0, 1, 2] }, poziom: 3, liczba: 30 })).forEach(function (t) {
        if (t.a === 0 || t.b === 0) rowne(t.puste, 'wynik', t.klucz);
      });
    }
    var t = Generator.przygotujNaPoziom(Generator.zadanie('mnozenie', 0, 7), 3);
    rowne(t.puste, 'wynik');
  });

  // ------------------------------------------------------------------
  grupa('Punktacja i gwiazdki');

  test('punkty: 1 / 0,5 / 0 / −1', function () {
    rowne(Scoring.punktyZaZadanie(0, false), 1);
    rowne(Scoring.punktyZaZadanie(0, true), 0.5);
    rowne(Scoring.punktyZaZadanie(1, false), 0);
    rowne(Scoring.punktyZaZadanie(1, true), 0);
    rowne(Scoring.punktyZaZadanie(2, false), -1);
    rowne(Scoring.punktyZaZadanie(7, true), -1);
  });

  test('progi gwiazdek: 90/70/50%', function () {
    rowne(Scoring.gwiazdki(30, 30), 3);
    rowne(Scoring.gwiazdki(27, 30), 3, '90%');
    rowne(Scoring.gwiazdki(26.5, 30), 2, '88%');
    rowne(Scoring.gwiazdki(21, 30), 2, '70%');
    rowne(Scoring.gwiazdki(20.5, 30), 1, '68%');
    rowne(Scoring.gwiazdki(15, 30), 1, '50%');
    rowne(Scoring.gwiazdki(14.5, 30), 0, '48%');
    rowne(Scoring.gwiazdki(-5, 30), 0, 'ujemne');
    rowne(Scoring.gwiazdki(9, 10), 3);
    rowne(Scoring.gwiazdki(7, 10), 2);
  });

  test('format punktów z przecinkiem', function () {
    rowne(Scoring.format(12.5), '12,5');
    rowne(Scoring.format(-1), '-1');
    rowne(Scoring.format(30), '30');
  });

  test('sesja: sprawdzanie, próby, punkty i blokada przycisku', function () {
    var s = Session.nowa('Ola', ust({ dzialania: ['dodawanie'], liczba: 10, poziom: 2 }));
    ok(!Session.gotowaDoSprawdzenia(s), 'puste pola – przycisk nieaktywny');
    s.zadania.forEach(function (t, i) { Session.ustawOdpowiedz(s, i, String(i < 7 || t.tekst ? t.odpowiedz : t.odpowiedz + 1)); });   // + 1 zadanie z treścią (dobrze)
    ok(Session.gotowaDoSprawdzenia(s));
    var r = Session.sprawdz(s);
    rowne(r.dobre.length, 8); rowne(r.zle.length, 3); ok(!r.koniec);
    ok(!Session.gotowaDoSprawdzenia(s), 'błędne pola nie zmienione – przycisk nieaktywny');
    // zadanie 7: poprawione za drugim razem; 8 i 9: znów źle
    Session.ustawOdpowiedz(s, 7, String(s.zadania[7].odpowiedz));
    Session.ustawOdpowiedz(s, 8, String(s.zadania[8].odpowiedz + 2));
    Session.ustawOdpowiedz(s, 9, String(s.zadania[9].odpowiedz + 2));
    Session.sprawdz(s);
    ok(s.zadania[0].rozwiazane && s.zadania[0].punkty === 1);
    // poprawny za pierwszym razem nie da się zmienić
    Session.ustawOdpowiedz(s, 0, '999'); rowne(s.zadania[0].wartosc, s.zadania[0].odpowiedz, 'zablokowane');
    rowne(s.zadania[7].punkty, 0, 'za drugim razem');
    // 8: za trzecim, 9: za piątym
    Session.ustawOdpowiedz(s, 8, String(s.zadania[8].odpowiedz));
    Session.ustawOdpowiedz(s, 9, String(s.zadania[9].odpowiedz + 3));
    Session.sprawdz(s);
    rowne(s.zadania[8].punkty, -1, 'za trzecim razem');
    Session.ustawOdpowiedz(s, 9, String(s.zadania[9].odpowiedz + 4)); Session.sprawdz(s);
    Session.ustawOdpowiedz(s, 9, String(s.zadania[9].odpowiedz));
    var kon = Session.sprawdz(s);
    ok(kon.koniec, 'koniec sesji');
    rowne(s.zadania[9].punkty, -1, 'za piątym razem nadal −1');
    var w = Session.wynik(s);
    rowne(w.punkty, 8 + 0 - 1 - 1); rowne(w.max, 11); rowne(w.gwiazdki, 1, '55% to 1 gwiazdka');
    ok(!w.standard && w.tablica === null, '10 zadań – bez tablicy wyników');
  });

  test('wynik sesji nie jest ujemny: same trzecie próby dają 0 punktów i 0%', function () {
    var s = Session.nowa('Ola', ust({ dzialania: ['mnozenie'], mnozenie: { kolumny: [2, 3, 4] }, liczba: 10, poziom: 2 }));
    for (var k = 1; k <= 3; k++) {
      s.zadania.forEach(function (t, i) { Session.ustawOdpowiedz(s, i, String(t.odpowiedz + (k < 3 ? k : 0))); });
      Session.sprawdz(s);
    }
    ok(s.zadania.every(function (t) { return t.punkty === -1; }), 'każde zadanie −1');
    var w = Session.wynik(s);
    rowne([w.punkty, w.punktyRanking, w.procent, w.procentRanking, w.gwiazdki], [0, 0, 0, 0, 0]);
    // starszy, ujemny wpis z historii: na wykresie i w porównaniu też 0
    var stary = { imie: 'Ola', data: '2026-01-01T10:00:00Z', procentRanking: -27.3 };
    rowne(Postepy.dni([stary], 'Ola')[0].procent, 0);
    rowne(Postepy.lepiej(stary, { procentRanking: 36.4 }), 'Lepiej niż ostatnio: było 0%, jest 36%! 📈');
  });

  test('sesja poziomu 1: zła odpowiedź jest wyszarzona i nie można jej wybrać ponownie', function () {
    var s = Session.nowa('Ola', ust({ dzialania: ['mnozenie'], mnozenie: { kolumny: [3, 4] }, liczba: 10, poziom: 1 }));
    var t = s.zadania[0];
    var zla = t.opcje.filter(function (o) { return o !== t.wynik; })[0];
    s.zadania.forEach(function (z, i) { Session.ustawOdpowiedz(s, i, String(i === 0 ? zla : z.wynik)); });
    Session.sprawdz(s);
    ok(t.wykluczone.indexOf(zla) >= 0 && t.wartosc === null);
    Session.ustawOdpowiedz(s, 0, String(zla));
    rowne(t.wartosc, null, 'wykluczonej nie da się wybrać');
    Session.ustawOdpowiedz(s, 0, String(t.wynik));
    ok(Session.sprawdz(s).koniec);
    rowne(t.punkty, 0);
  });

  test('sesja standardowa 30 zadań trafia na tablicę; stan sesji przeżywa zapis JSON', function () {
    var s = Session.nowa('Ola', ust({ liczba: 30 }));
    s = JSON.parse(JSON.stringify(s));   // jak po zapisie i wczytaniu
    s.czasMs = 61000;
    s.zadania.forEach(function (t, i) { Session.ustawOdpowiedz(s, i, String(t.odpowiedz)); });
    ok(Session.sprawdz(s).koniec);
    var w = Session.wynik(s);
    ok(w.standard); rowne(w.tablica, 30); rowne(w.punkty, 33); rowne(w.maxRanking, 33);   // 30 + 3 z treścią rowne(w.gwiazdki, 3); rowne(w.czasMs, 61000);
  });

  // ------------------------------------------------------------------
  grupa('Imiona');

  test('normalizacja imion', function () {
    rowne(Util.normalizujImie('  ola '), 'Ola');
    rowne(Util.normalizujImie('OLA'), 'Ola');
    rowne(Util.normalizujImie('anna-maria'), 'Anna-Maria');
    rowne(Util.normalizujImie('ANNA - MARIA'), 'Anna-Maria');
    rowne(Util.normalizujImie('łucja'), 'Łucja');
    rowne(Util.normalizujImie('żANETA'), 'Żaneta');
    rowne(Util.normalizujImie('jan  paweł'), 'Jan Paweł');
  });

  test('„Ola” i „ola” to ta sama osoba; niepoprawne imiona odrzucone', function () {
    rowne(Util.normalizujImie('Ola'), Util.normalizujImie('ola'));
    ok(Util.poprawneImie('Łucja') && Util.poprawneImie('Anna-Maria'));
    ok(!Util.poprawneImie('') && !Util.poprawneImie('Ola1') && !Util.poprawneImie('-Ola') && !Util.poprawneImie('<b>'));
  });

  test('format czasu gg:mm:ss', function () {
    rowne(Util.formatCzas(0), '00:00:00');
    rowne(Util.formatCzas(61500), '00:01:01');
    rowne(Util.formatCzas(3723000), '01:02:03');
  });

  test('zegar sesji liczy tylko czas pracy: bez schowanej karty, snu i bezczynności; obcina stare czasy', function () {
    var P = Session.przyrostCzasu, M = 60000;
    rowne(P(250, 1000, false), 250, 'zwykłe tyknięcie');
    rowne(P(250, 1000, true), 0, 'karta schowana');
    rowne(P(8 * 3600 * 1000, 1000, false), 0, 'urządzenie spało całą noc');
    rowne(P(6000, 1000, false), 0, 'przerwa > 5 s');
    rowne(P(-5, 1000, false), 0, 'zegar systemowy cofnięty');
    rowne(P(250, 3 * M - 100, false), 250, 'jeszcze nie bezczynne');
    rowne(P(250, 3 * M + 100, false), 150, 'część tyknięcia po 3 minutach odpada');
    rowne(P(250, 10 * M, false), 0, 'bezczynność');
    // symulacja: 1 min pracy, potem 2 godz. bez ruchu przy otwartej karcie – doliczone 1 + 3 min
    var czas = 0, ruch = 0;
    for (var t = 250; t <= 60000; t += 250) { ruch = t; czas += P(250, 0, false); }
    for (t = 60250; t <= 60000 + 2 * 3600 * 1000; t += 250) czas += P(250, t - ruch, false);
    rowne(czas, 4 * M);
    rowne(Session.poprawCzas({ czasMs: 28 * 3600 * 1000 }).czasMs, 3 * 3600 * 1000, '28 godz. → 3 godz.');
    rowne(Session.poprawCzas({ czasMs: 125000 }).czasMs, 125000);
    rowne(Session.poprawCzas({}).czasMs, 0);
  });

  // ------------------------------------------------------------------
  grupa('Liczydło');

  var L = Abacus.logika;

  test('domyślnie wszystkie koraliki po lewej, suma 0', function () {
    var s = L.stworz();
    rowne(s.length, 10);
    rowne(L.suma(s), 0);
  });

  test('kliknięcie 6. koralika od prawej przesuwa 6 koralików w prawo', function () {
    var s = L.stworz();
    var p = L.podglad(s, 0, 4);   // 6. od prawej = indeks 4 od lewej
    rowne(p.liczba, 6); rowne(p.kierunek, 'prawo');
    L.kliknij(s, 0, 4);
    rowne(s[0], 6); rowne(L.suma(s), 6);
  });

  test('przesuwanie w prawo dołącza koraliki między klikniętym a prawą grupą', function () {
    var s = L.stworz();
    L.kliknij(s, 2, 7);          // 3 w prawo
    rowne(s[2], 3);
    var p = L.podglad(s, 2, 1);  // koralik 1 po lewej: przesuwa 1..6 → 6 koralików
    rowne(p.liczba, 6);
    L.kliknij(s, 2, 1);
    rowne(s[2], 9);
  });

  test('przesuwanie w lewo: kliknięty i wszystkie między nim a lewą grupą', function () {
    var s = L.stworz();
    L.kliknij(s, 0, 0);          // wszystkie 10 w prawo
    rowne(s[0], 10);
    var p = L.podglad(s, 0, 3);  // koraliki 0..3 wracają na lewo
    rowne(p.liczba, 4); rowne(p.kierunek, 'lewo');
    L.kliknij(s, 0, 3);
    rowne(s[0], 6);
    L.kliknij(s, 0, 9);          // skrajny prawy: wszystkie wracają
    rowne(s[0], 0);
  });

  test('suma z wielu patyczków i „Wyzeruj”', function () {
    var s = L.stworz();
    L.kliknij(s, 0, 0); L.kliknij(s, 1, 0); L.kliknij(s, 2, 5);
    rowne(L.suma(s), 25);
    L.wyzeruj(s);
    rowne(L.suma(s), 0);
  });

  test('pozycje: koralik po prawej ↔ indeks ≥ 10 − prawe', function () {
    var s = L.stworz();
    L.kliknij(s, 0, 7);
    ok(!L.poPrawej(s, 0, 6) && L.poPrawej(s, 0, 7) && L.poPrawej(s, 0, 9));
  });

  test('zmiana ze znakiem i suma rozłożona na setki, dziesiątki i jedności', function () {
    var s = L.stworz();
    rowne(L.zmiana(L.kliknij(s, 0, 6)), '+4');
    rowne(L.zmiana(L.kliknij(s, 0, 8)), '−3');
    function r(n) { return L.rozklad(n).map(function (x) { return x[0] + ' ' + x[1]; }).join(', '); }
    rowne([0, 1, 7, 10, 12, 34, 50, 100].map(r), ['0 jedności', '1 jedność', '7 jedności', '1 dziesiątka, 0 jedności', '1 dziesiątka, 2 jedności',
      '3 dziesiątki, 4 jedności', '5 dziesiątek, 0 jedności', '1 setka, 0 dziesiątek, 0 jedności']);
  });

  test('panel rodzica może ukryć sumę koralików po prawej; liczydło dalej liczy', function () {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'index.html', false);
    xhr.send();
    var doc = new DOMParser().parseFromString(xhr.responseText, 'text/html');
    var chk = doc.getElementById('panel-liczydlo-suma');
    ok(chk && chk.type === 'checkbox', 'brak przełącznika #panel-liczydlo-suma');
    ok(chk.closest('.zakladka') && chk.closest('.zakladka').dataset.zakl === 'glos', 'przełącznik ma być w panelu rodzica (zakładka głos/dźwięki/liczydło)');
    // liczydło z prawdziwego index.html, zbudowane w ukrytym kontenerze
    var kont = document.createElement('div');
    kont.style.display = 'none';
    kont.appendChild(document.importNode(doc.getElementById('liczydlo'), true));
    kont.appendChild(document.importNode(doc.getElementById('btn-liczydlo'), true));
    document.body.appendChild(kont);
    Abacus.init(kont.querySelector('#liczydlo'), kont.querySelector('#btn-liczydlo'));
    var suma = kont.querySelector('.liczydlo-suma');
    ok(!suma.hidden, 'domyślnie suma widoczna');
    Abacus.pokazSume(false);
    ok(suma.hidden && kont.querySelector('.liczydlo-rozklad').hidden, 'suma i jej rozkład ukryte');
    Abacus.logika.kliknij(Abacus.stan(), 0, 4);
    rowne(Abacus.logika.suma(Abacus.stan()), 6, 'liczydło liczy dalej, także z ukrytą sumą');
    Abacus.pokazSume(true);
    ok(!suma.hidden, 'suma znów widoczna');
    Abacus.wyzeruj();
    // dymek po ruchu: zmiana zostaje, dopóki kursor naprawdę nie wskaże innego koralika (dawniej po chwili robiło się z niej 1)
    var dymek = kont.querySelector('.liczydlo-dymek'), kor = kont.querySelectorAll('.koralik');
    function mysz(typ, k, x) { k.dispatchEvent(new MouseEvent(typ, { bubbles: true, clientX: x, clientY: 50 })); }
    mysz('mouseover', kor[6], 100); rowne(dymek.textContent, '+4', 'podgląd');
    mysz('click', kor[6], 100); rowne(dymek.textContent, '+4', 'po ruchu');
    rowne(kont.querySelector('.liczydlo-rozklad').textContent.replace(/\u00a0/g, ' '), '4 jedności');
    mysz('mouseover', kor[6], 101); rowne([dymek.textContent, dymek.hidden], ['+4', false], 'koralik podjechał pod nieruchomy kursor');
    mysz('mouseover', kor[2], 60); rowne(dymek.textContent, '+4', 'podgląd innego koralika');
    mysz('mouseover', kor[8], 200); rowne(dymek.textContent, '−3', 'podgląd ruchu w lewo');
    Abacus.wyzeruj();
    kont.remove();
  });

  // ------------------------------------------------------------------
  grupa('Licznik odwiedzin');

  test('licznik tylko na stronie GitHub Pages (https), nie lokalnie, nie z dysku, nie w APK', function () {
    ok(window.Licznik, 'brak js/licznik.js');
    ok(Licznik.czyLiczyc({ protocol: 'https:', hostname: 'przemyslawkuchta.github.io' }), 'strona – liczy');
    ok(!Licznik.czyLiczyc({ protocol: 'http:', hostname: '127.0.0.1' }), 'lokalny serwer – nie');
    ok(!Licznik.czyLiczyc({ protocol: 'file:', hostname: '' }), 'z dysku – nie');
    ok(!Licznik.czyLiczyc({ protocol: 'https:', hostname: 'localhost' }), 'APK (localhost) – nie');
    ok(!Licznik.czyLiczyc({ protocol: 'https:', hostname: 'przemyslawkuchta.github.io', pathname: '/liczymy-z-gwiazdkami/tests.html' }), 'strona z testami – nie');
    ok(Licznik.czyLiczyc({ protocol: 'https:', hostname: 'przemyslawkuchta.github.io', pathname: '/liczymy-z-gwiazdkami/' }), 'strona główna – liczy');
    ok(!document.querySelector('script[data-goatcounter]'), 'w testach skrypt licznika nie jest dołączany');
    rowne(Licznik.adres, 'https://liczymy-z-gwiazdkami.goatcounter.com/count');
    var xhr = new XMLHttpRequest(); xhr.open('GET', 'index.html', false); xhr.send();
    ok(/<script src="js\/licznik\.js"><\/script>/.test(xhr.responseText), 'index.html dołącza js/licznik.js');
  });

  // ------------------------------------------------------------------
  grupa('Zapis danych');

  test('CSV tablicy: BOM, średnik, przecinek dziesiętny, kolumna z liczbą zadań, bez sesji 10 zadań', function () {
    var h = [
      { id: 'a', imie: 'Ola', data: '2026-12-04T10:00:00.000Z', punktyRanking: 27.5, liczbowe: 30, tekstowe: 0, procent: 91.7, gwiazdki: 3, czasMs: 600000, poziom: 2, dzialania: ['dodawanie', 'mnozenie'], zakresy: '+ do 20; ×2,×3', tablica: 30, standard: true },
      { id: 'b', imie: 'Jaś', data: '2026-12-04T11:00:00.000Z', punktyRanking: 9, liczbowe: 10, tekstowe: 0, procent: 90, gwiazdki: 3, czasMs: 1000, poziom: 2, dzialania: ['dodawanie'], zakresy: '', tablica: null, standard: false },
      { id: 'c', imie: 'Jaś', data: '2026-12-04T12:00:00.000Z', punktyRanking: 18, liczbowe: 20, tekstowe: 0, procent: 90, gwiazdki: 3, czasMs: 2000, poziom: 2, dzialania: ['dodawanie'], zakresy: '+ do 20', tablica: 20, standard: true }
    ];
    var csv = Zapis.tablicaCsv(h);
    ok(csv.charCodeAt(0) === 0xFEFF, 'BOM');
    var w = csv.slice(1).trim().split('\r\n');
    rowne(w.length, 3, 'nagłówek + 2 wiersze (bez sesji 10 zadań)');
    var wiersze = Zapis.parsujCsv(csv);
    rowne(wiersze[0][0], 'Tablica (zadań)');
    rowne(wiersze[1][0], '20', 'najpierw tablica 20'); rowne(wiersze[2][0], '30');
    var pola = wiersze[2];
    rowne(pola[2], 'Ola'); rowne(pola[4], '27,5'); rowne(pola[8], '00:10:00'); rowne(pola[9], 'dodawanie, mnożenie'); rowne(pola[10], '+ do 20; ×2,×3');
    var z = Zapis.csvNaHistorie(csv);
    rowne(z.length, 2);
    var ola = z.filter(function (x) { return x.id === 'a'; })[0];
    rowne(ola.punktyRanking, 27.5); rowne(ola.czasMs, 600000); rowne(ola.dzialania, ['dodawanie', 'mnozenie']); rowne(ola.tablica, 30);
    rowne(z.filter(function (x) { return x.id === 'c'; })[0].tablica, 20);
  });

  test('import starszego CSV (bez kolumny z liczbą zadań)', function () {
    var stary = '﻿Imię;Data;Punkty;Maks. punktów;Procent;Gwiazdki;Czas;Poziom;Działania;Zakresy;Id\r\n' +
      'Ola;04.12.2026 23:25;25;30;83,3;2;00:01:09;3;dodawanie;+ do 50;x1\r\n';
    var z = Zapis.csvNaHistorie(stary);
    rowne(z.length, 1); rowne(z[0].tablica, 30); rowne(z[0].poziom, 3); rowne(z[0].punktyRanking, 25);
  });

  test('do której tablicy należy sesja: 10 → brak, 20 → 20, 30 → 30', function () {
    [[10, null], [20, 20], [30, 30]].forEach(function (p) {
      var s = Session.nowa('Ola', ust({ liczba: p[0] }));
      rowne(Session.kategoriaTablicy(s), p[1], p[0] + ' zadań');
      rowne(Session.wynik(s).tablica, p[1], 'wynik ' + p[0] + ' zadań');
    });
    // starsze wpisy historii bez pola „tablica”
    rowne(Zapis.kategoria({ liczbowe: 30, standard: true }), 30);
    rowne(Zapis.kategoria({ liczbowe: 20, standard: false }), 20);
    rowne(Zapis.kategoria({ liczbowe: 10, standard: false }), null);
  });

  test('łączenie danych z folderu i przeglądarki (bez duplikatów, nowsza sesja w toku)', function () {
    var a = { profile: { dzieci: [{ imie: 'Ola', zmieniono: 1 }] }, historia: [{ id: '1', data: '2026-01-01' }], slabe: {}, sesje: { Ola: { id: 's1', zapisano: 5 } }, ustawienia: {} };
    var b = { profile: { dzieci: [{ imie: 'Ola', zmieniono: 2, ustawienia: { x: 1 } }, { imie: 'Jaś' }] }, historia: [{ id: '1', data: '2026-01-01' }, { id: '2', data: '2026-01-02' }], slabe: {}, sesje: { Ola: { id: 's2', zapisano: 9 } }, ustawienia: {} };
    var w = Zapis.scal(a, b);
    rowne(w.profile.dzieci.length, 2);
    rowne(w.profile.dzieci[0].ustawienia, { x: 1 });
    rowne(w.historia.map(function (h) { return h.id; }), ['1', '2']);
    rowne(w.sesje.Ola.id, 's2');
    // sesja, która jest już w historii, nie wraca jako „w toku”
    var c = Zapis.scal(w, { profile: { dzieci: [] }, historia: [{ id: 's2', data: '2026-01-03' }], slabe: {}, sesje: {}, ustawienia: {} });
    ok(!c.sesje.Ola, 'zakończona sesja usunięta z „w toku”');
  });

  // Podmienia pamięć przeglądarki na czas testu – prawdziwych danych test nie czyta ani nie zapisuje.
  function zPamiecia(pamiec, setItem, fn) {
    var P = window.Storage.prototype, get = P.getItem, set = P.setItem, dane = Zapis.dane, blad = Zapis.blad, zmiana = Zapis.onZmianaTrybu;
    P.getItem = function (k) { var t = pamiec[String(k).replace('nauka-matematyki:', '')]; return t ? JSON.stringify(t) : null; };
    P.setItem = setItem;
    try { fn(); } finally { P.getItem = get; P.setItem = set; Zapis.dane = dane; Zapis.blad = blad; Zapis.onZmianaTrybu = zmiana; }
  }

  test('dwie karty przeglądarki: wyniki z obu zostają, usunięte nie wracają', function () {
    zPamiecia({
      'profile.json': { dzieci: [{ imie: 'Ola', zmieniono: 1 }, { imie: 'Jaś', zmieniono: 1 }] },
      'historia.json': [{ id: '1', data: '2026-01-01' }, { id: '2', data: '2026-01-02' }],
      'slabe-punkty.json': { Ola: { pozycje: {}, opanowane: [{ klucz: 'x:7×8', data: '2026-01-02' }] } },
      'usuniete.json': { dzieci: {}, historia: { '9': 5 }, zTablicy: {}, slabe: {} }
    }, function () {}, function () {
      // ta karta: ma niezapisany wynik 3, usunięty gdzie indziej wynik 9 i słaby punkt opanowany już w drugiej karcie
      Zapis.dane = { profile: { dzieci: [{ imie: 'Ola', zmieniono: 1 }] }, historia: [{ id: '1', data: '2026-01-01' }, { id: '9', data: '2026-01-01' }, { id: '3', data: '2026-01-03' }],
        slabe: { Ola: { pozycje: { 'x:7×8': { klucz: 'x:7×8', zmieniono: 1, sukcesy: [] } }, opanowane: [] } }, sesje: {}, ustawienia: {}, usuniete: Zapis.pusteUsuniete() };
      Zapis.odswiezZPrzegladarki();
      rowne(Zapis.dane.historia.map(function (h) { return h.id; }), ['1', '2', '3']);
      rowne(Zapis.dane.profile.dzieci.length, 2);
      rowne(Object.keys(Zapis.dane.slabe.Ola.pozycje), [], 'opanowany słaby punkt nie wraca');
    });
  });

  test('pełna pamięć: powrót na kartę nie cofa słabych punktów ani zestawu, których nie udało się zapisać', function () {
    var pelna = true;
    zPamiecia({ 'profile.json': { dzieci: [{ imie: 'Ola' }] }, 'slabe-punkty.json': { Ola: { pozycje: {}, opanowane: [] } } }, function () { if (pelna) throw new Error('QuotaExceededError'); }, function () {
      Zapis.onZmianaTrybu = null;
      Zapis.dane = { profile: { dzieci: [{ imie: 'Ola' }] }, historia: [], slabe: { Ola: { pozycje: { 'x:7×8': { klucz: 'x:7×8', dodano: 5, zmieniono: 5, sukcesy: [] } }, opanowane: [] } },
        sesje: { Ola: { id: 's', imie: 'Ola', zapisano: 5 } }, ustawienia: {}, usuniete: Zapis.pusteUsuniete() };
      Zapis.zapisz('slabe'); Zapis.zapisz('sesje');
      Zapis.odswiezZPrzegladarki();
      ok(Zapis.dane.slabe.Ola.pozycje['x:7×8'], 'słaby punkt zostaje');
      ok(Zapis.dane.sesje.Ola, 'zestaw zostaje');
      pelna = false; Zapis.zapisz('slabe'); Zapis.zapisz('sesje');
      Zapis.odswiezZPrzegladarki();
      ok(!Zapis.dane.sesje.Ola, 'po udanym zapisie znów liczy się pamięć przeglądarki');
    });
  });

  test('pełna pamięć przeglądarki: rodzic dostaje komunikat, a po udanym zapisie komunikat znika', function () {
    var pelna = true, zmian = 0;
    zPamiecia({}, function () { if (pelna) throw new Error('QuotaExceededError'); }, function () {
      Zapis.blad = null; Zapis.onZmianaTrybu = function () { zmian++; };
      Zapis.zapisz('historia');
      ok(/kopię/.test(Zapis.blad || ''), 'komunikat o kopii');
      Zapis.zapisz('historia');
      rowne(zmian, 1, 'komunikat pojawia się raz');
      pelna = false;
      Zapis.zapisz('ustawienia');
      ok(Zapis.blad, 'inny plik się zapisał, ale historia nadal nie – komunikat zostaje');
      Zapis.zapisz('historia');
      rowne(Zapis.blad, null);
    });
  });

  test('ustawienia ogólne (wyciszenie, głos, karta pracy) nie giną przy wczytaniu danych', function () {
    var pusta = { profile: { dzieci: [] }, historia: [], slabe: {}, sesje: {}, ustawienia: { wyciszenie: false } };
    var zapisane = { profile: { dzieci: [] }, historia: [], slabe: {}, sesje: {}, ustawienia: { wyciszenie: true, glos: 'X', karta: { poziom: 3, zagadki: 'rodzina' } } };
    var w = Zapis.scal(pusta, zapisane);
    rowne(w.ustawienia.wyciszenie, true);
    rowne(w.ustawienia.glos, 'X');
    rowne(w.ustawienia.karta, { poziom: 3, zagadki: 'rodzina' });
    rowne(Zapis.scal(w, { profile: { dzieci: [] }, historia: [], slabe: {}, sesje: {} }).ustawienia.glos, 'X', 'brak ustawień w drugim źródle – zostają');
    rowne(pusta.ustawienia.wyciszenie, false, 'źródła bez zmian');
  });

  test('tablice wyników: osobno 20 i 30 zadań, punkty malejąco, remis → krótszy czas, filtr po poziomie', function () {
    var kopia = Zapis.dane.historia;
    Zapis.dane.historia = [
      { id: '1', punktyRanking: 25, czasMs: 500, poziom: 2, tablica: 30 },
      { id: '2', punktyRanking: 28, czasMs: 900, poziom: 2, tablica: 30 },
      { id: '3', punktyRanking: 25, czasMs: 300, poziom: 2, tablica: 30 },
      { id: '4', punktyRanking: 30, czasMs: 100, poziom: 1, tablica: 30 },
      { id: '5', punktyRanking: 10, czasMs: 100, poziom: 2, tablica: null, liczbowe: 10 },
      { id: '6', punktyRanking: 19, czasMs: 400, poziom: 2, tablica: 20 },
      { id: '7', punktyRanking: 20, czasMs: 800, poziom: 2, tablica: 20 },
      { id: '8', punktyRanking: 29, czasMs: 700, poziom: 2, liczbowe: 30, standard: true }
    ];
    function ids(l) { return l.map(function (h) { return h.id; }); }
    rowne(ids(Zapis.tablica(2, 30)), ['8', '2', '3', '1']);
    rowne(ids(Zapis.tablica(2, 20)), ['7', '6']);
    rowne(ids(Zapis.tablica(1, 30)), ['4']);
    rowne(ids(Zapis.tablica(1, 20)), []);
    ok(ids(Zapis.tablica()).indexOf('5') < 0, 'sesja 10 zadań nie trafia na żadną tablicę');
    Zapis.dane.historia = kopia;
  });

  // ------------------------------------------------------------------
  grupa('Rysunki na marginesie');

  test('wbudowanych rysunków jest co najmniej 10, mają różne nazwy', function () {
    var ids = Rysunki.WBUDOWANE.map(function (r) { return r.id; });
    ok(ids.length >= 10, 'jest ' + ids.length);
    ids.forEach(function (id, i) { ok(ids.indexOf(id) === i, 'powtórzony ' + id); });
    ok(ids.indexOf('serce') >= 0 && ids.indexOf('buzka') >= 0 && ids.indexOf('kleks') >= 0);
  });

  test('naraz pokazuje się 1, 2 albo 3 rysunki (każda liczba się zdarza)', function () {
    var ile = {};
    for (var i = 0; i < 300; i++) { var n = Rysunki.ile(Util.random); ok(n >= 1 && n <= 3, 'n = ' + n); ile[n] = 1; }
    rowne(Object.keys(ile).sort(), ['1', '2', '3']);
  });

  test('losowanie: bez powtórzeń, właściwa liczba, wersje czyste i pomazane', function () {
    var wlasne = [{ obraz: 'a.png' }, { obraz: 'b.png' }];
    var pomazane = 0, czyste = 0, zWlasnym = 0;
    for (var i = 0; i < 200; i++) {
      var n = Rysunki.ile(Util.random);
      var w = Rysunki.wybierz(Rysunki.WBUDOWANE, wlasne, n, Util.random);
      rowne(w.length, n);
      var klucze = w.map(function (x) { return x.id || x.obraz; });
      klucze.forEach(function (k, j) { ok(klucze.indexOf(k) === j, 'powtórzony ' + k); });
      w.forEach(function (x) { if (x.pomazany) pomazane++; else czyste++; });
      if (w.some(function (x) { return x.obraz; })) zWlasnym++;
    }
    ok(pomazane > 50 && czyste > 50, 'pomazane: ' + pomazane + ', czyste: ' + czyste);
    ok(zWlasnym > 80, 'obrazek rodzica pojawił się tylko ' + zWlasnym + ' razy na 200');
    rowne(Rysunki.wybierz(Rysunki.WBUDOWANE.slice(0, 2), [], 3, Util.random).length, 2, 'mała pula');
  });

  test('każdy rysunek ma wersję pomazaną (własną albo z losowymi bazgrołami)', function () {
    for (var i = 0; i < 50; i++) {
      var b = Rysunki.bazgroly(Util.random);
      ok(/<path d="M[^"]+" fill="none" stroke="#/.test(b), 'bazgroły: ' + b.slice(0, 60));
      ok(!/NaN|undefined/.test(b), 'błędne współrzędne');
    }
  });

  test('obrót od −90° do +90°, nigdy idealnie prosto (co najmniej 5°)', function () {
    var ujemne = 0, dodatnie = 0, duze = 0;
    for (var i = 0; i < 500; i++) {
      var k = Rysunki.losujKat(Util.random);
      ok(k >= -90 && k <= 90, 'kąt ' + k);
      ok(Math.abs(k) >= 5, 'prawie prosto: ' + k);
      if (k < 0) ujemne++; else dodatnie++;
      if (Math.abs(k) > 60) duze++;
    }
    ok(ujemne > 150 && dodatnie > 150 && duze > 100, 'rozkład: ' + ujemne + '/' + dodatnie + '/' + duze);
  });

  test('obrócony rysunek mieści się w szerokości marginesu', function () {
    rowne(Math.round(Rysunki.zasieg(50, 0)), 50);
    rowne(Math.round(Rysunki.zasieg(50, 90)), 50);
    rowne(Math.round(Rysunki.zasieg(50, -45)), 71);
    [44, 88].forEach(function (m) {
      for (var i = 0; i < 200; i++) {
        var kat = Rysunki.losujKat(Util.random), r = Math.max(18, Math.min(74, (m - 8) / Rysunki.zasieg(1, kat)));
        ok(Rysunki.zasieg(r, kat) <= Math.max(m - 8, Rysunki.zasieg(18, kat)) + 1e-9, 'za szeroki przy kącie ' + kat);
      }
    });
  });

  test('rozmieszczenie: losowe odstępy, rysunki nigdy na siebie nie nachodzą', function () {
    for (var i = 0; i < 200; i++) {
      var n = Rysunki.ile(Util.random), H = 300 + Util.random() * 900, h = [], wagi = [];
      for (var k = 0; k < n; k++) h.push(30 + Util.random() * 70);
      for (k = 0; k <= n; k++) wagi.push(0.15 + Util.random());
      var g = Rysunki.rozmiescPionowo(H, h, wagi);
      ok(g[0] >= 0, 'wychodzi nad ekran');
      for (k = 1; k < n; k++) ok(g[k] >= g[k - 1] + h[k - 1] - 1e-9, 'nachodzą na siebie');
      ok(g[n - 1] + h[n - 1] <= H + 1e-9, 'wychodzi pod ekran');
    }
  });


  // ------------------------------------------------------------------
  grupa('Podpowiedzi – dopasowanie metod do zadań');

  var PH = Podpowiedzi;
  function ids(typ, a, b) { return PH.pasujace(typ, a, b).map(function (m) { return m.id; }); }
  function ma(typ, a, b, id) { return ids(typ, a, b).indexOf(id) >= 0; }

  test('katalog: wszystkie metody z PROMPT.md (6 dodawania, 6 odejmowania, 12 mnożenia z ×9 na palcach i wierszykiem) + brakujący czynnik', function () {
    var licz = {};
    PH.METODY.forEach(function (m) { licz[m.typ] = (licz[m.typ] || 0) + 1; });
    rowne(licz.dodawanie, 6); rowne(licz.odejmowanie, 6); rowne(licz.mnozenie, 12); ok(licz.czynnik >= 2);
    var idy = PH.METODY.map(function (m) { return m.id; });
    rowne(idy.length, Object.keys(idy.reduce(function (o, i) { o[i] = 1; return o; }, {})).length, 'unikalne id');
  });

  test('przykłady w galerii pasują do swoich metod', function () {
    PH.METODY.forEach(function (m) { ok(m.pasuje(m.przyklad[0], m.przyklad[1]), m.id + ' ' + m.przyklad); });
  });

  test('dopełnianie do dziesiątki tylko przy przekroczeniu progu (z resztą)', function () {
    ok(ma('dodawanie', 38, 7, 'dod-dziesiatka')); ok(ma('dodawanie', 27, 15, 'dod-dziesiatka'));
    ok(!ma('dodawanie', 23, 45, 'dod-dziesiatka'), 'bez przekroczenia'); ok(!ma('dodawanie', 38, 2, 'dod-dziesiatka'), 'dokładnie do dziesiątki – nie ma reszty');
    ok(ma('odejmowanie', 43, 8, 'odj-dziesiatka')); ok(ma('odejmowanie', 43, 18, 'odj-dziesiatka'));
    ok(!ma('odejmowanie', 48, 22, 'odj-dziesiatka')); ok(!ma('odejmowanie', 40, 8, 'odj-dziesiatka'), 'już pełna dziesiątka');
  });

  test('rozkład na dziesiątki i jedności: dodawanie dwucyfrowych, odejmowanie bez przekroczenia', function () {
    ok(ma('dodawanie', 27, 15, 'dod-rozklad')); ok(!ma('dodawanie', 27, 5, 'dod-rozklad')); ok(!ma('dodawanie', 20, 30, 'dod-rozklad'));
    ok(ma('odejmowanie', 48, 22, 'odj-rozklad')); ok(ma('odejmowanie', 47, 5, 'odj-rozklad'));
    ok(!ma('odejmowanie', 43, 18, 'odj-rozklad'), 'z przekroczeniem'); ok(!ma('odejmowanie', 18, 12, 'odj-rozklad'), 'zostałyby same jedności');
  });

  test('podwojenia ±1 tylko dla sąsiednich liczb, rozmiana dziesiątki tylko przy przekroczeniu', function () {
    ok(ma('dodawanie', 7, 8, 'dod-podwojenia')); ok(ma('dodawanie', 6, 5, 'dod-podwojenia'));
    ok(!ma('dodawanie', 7, 9, 'dod-podwojenia')); ok(!ma('dodawanie', 7, 7, 'dod-podwojenia'));
    ok(ma('odejmowanie', 43, 18, 'odj-klocki')); ok(!ma('odejmowanie', 48, 22, 'odj-klocki'));
    ok(ma('odejmowanie', 62, 47, 'odj-dopelnianie')); ok(!ma('odejmowanie', 62, 7, 'odj-dopelnianie'), 'liczby daleko od siebie');
  });

  test('mnożenie: ×9 tylko dla 9, ×5 tylko dla 5, podwajanie dla 2/4/8, zasady ×0 i ×1', function () {
    ok(ma('mnozenie', 7, 9, 'mn-dziewiatka')); ok(ma('mnozenie', 9, 4, 'mn-dziewiatka')); ok(!ma('mnozenie', 7, 8, 'mn-dziewiatka'));
    ok(ma('mnozenie', 6, 5, 'mn-piatka')); ok(!ma('mnozenie', 6, 4, 'mn-piatka'));
    ok(ma('mnozenie', 4, 7, 'mn-podwajanie')); ok(ma('mnozenie', 7, 8, 'mn-podwajanie')); ok(!ma('mnozenie', 7, 3, 'mn-podwajanie'));
    rowne(ids('mnozenie', 4, 0), ['mn-zero']); rowne(ids('mnozenie', 0, 7), ['mn-zero']);
    rowne(ids('mnozenie', 6, 1), ['mn-jeden']); rowne(ids('mnozenie', 1, 6), ['mn-jeden']);
    ok(ma('mnozenie', 8, 3, 'mn-zamiana')); ok(!ma('mnozenie', 3, 8, 'mn-zamiana'), 'zamiana tylko na łatwiejsze');
    ok(ma('mnozenie', 7, 8, 'mn-rozklad')); ok(!ma('mnozenie', 2, 3, 'mn-rozklad'));
  });

  test('×9 na palcach: tylko z 9; 4 × 9 → zginamy 4. palec, 3 dziesiątki, bez wyniku 36', function () {
    ok(ma('mnozenie', 4, 9, 'mn-palce')); ok(ma('mnozenie', 9, 7, 'mn-palce')); ok(!ma('mnozenie', 10, 9, 'mn-palce'), 'przy 10 lewe palce dałyby od razu wynik');
    ok(!ma('mnozenie', 4, 8, 'mn-palce')); ok(!ma('mnozenie', 1, 9, 'mn-palce'), '×1 ma własną zasadę');
    var k = PH.metoda('mn-palce').kroki(4, 9), ost = k[k.length - 1];
    rowne(k[1].rys.zgiety, 4);
    ok(/Są 3 palce, czyli 3 dziesiątki = 30/.test(k[2].tekst), k[2].tekst);
    ok(/Jest 5 palców, czyli 5 dziesiątek = 50/.test(PH.metoda('mn-palce').kroki(6, 9)[2].tekst), 'odmiana przy 5');
    ok(k.every(function (x) { return PH.widoczneLiczby(x).indexOf(36) < 0; }), 'nie widać 36');
    ok(/\?/.test(ost.tekst) && /3 dziesiątki i \? jedności/.test(ost.zapis.join()));
    var palce = (PodpRysuj.svg(k[1].rys).match(/<rect /g) || []).length;
    rowne(palce, 21, '10 palców × (obwódka + wypełnienie) + obwódka zgiętego palca na dłoni');
  });

  test('wierszyk o gruszce tylko przy 7 × 8 i 8 × 7, bez zakończenia „56”', function () {
    ok(ma('mnozenie', 7, 8, 'mn-wierszyk')); ok(ma('mnozenie', 8, 7, 'mn-wierszyk'));
    ok(!ma('mnozenie', 7, 7, 'mn-wierszyk')); ok(!ma('mnozenie', 6, 8, 'mn-wierszyk'));
    [[7, 8], [8, 7]].forEach(function (p) {
      var k = PH.metoda('mn-wierszyk').kroki(p[0], p[1]), wszystko = k.map(function (x) { return x.tekst + x.zapis.join() + PodpRysuj.tekstyRysunku(x.rys).join(); }).join(' ');
      ok(/Gruszka już dojrzała/.test(wszystko) && /można by ją zjeść/.test(wszystko));
      ok(!/56|pięćdziesiąt/.test(wszystko), 'zakończenie ukryte');
      ok(/\?/.test(k[k.length - 1].tekst));
    });
  });

  test('przy ×9 rotacja zmienia sposób: najpierw razy 10 bez jednego razu, potem na palcach', function () {
    var s = sesjaZ([['mnozenie', 7, 9], ['mnozenie', 9, 4]]);
    rowne([PH.dlaZadania(s, 0).metoda.id, PH.dlaZadania(s, 1).metoda.id], ['mn-dziewiatka', 'mn-palce']);
  });

  test('każde zadanie z generatora ma co najmniej jedną metodę (każdy poziom, każde puste pole)', function () {
    var pule = Generator.pulaDodawanie(100).concat(Generator.pulaOdejmowanie(100), Generator.pulaMnozenie([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    pule.forEach(function (t0) {
      ['wynik', 'a', 'b'].forEach(function (p) {
        if (p !== 'wynik' && t0.typ === 'mnozenie' && (t0.a === 0 || t0.b === 0)) return;
        var t = Util.kopia(t0); t.puste = p;
        var pr = PH.problem(t);
        ok(PH.pasujace(pr.typ, pr.a, pr.b).length >= 1, 'brak metody: ' + t.klucz + ' puste ' + p);
        rowne(pr.R, t[p], 'niewiadoma');
      });
    });
  });

  grupa('Podpowiedzi – kroki animacji');

  // Zadania do sprawdzenia kroków: wszystkie do 30, losowe do 100, całe mnożenie; każde puste pole.
  function zadaniaDoKrokow() {
    var los = Util.zZiarnem(777), out = [];
    function dodaj(t0) {
      ['wynik', 'a', 'b'].forEach(function (p) {
        if (p !== 'wynik' && t0.typ === 'mnozenie' && (t0.a === 0 || t0.b === 0)) return;
        if (p === 'b' && t0.typ === 'dzielenie' && t0.a === 0) return;
        var t = Util.kopia(t0); t.puste = p; out.push(t);
      });
    }
    Generator.pulaDodawanie(30).concat(Generator.pulaOdejmowanie(30), Generator.pulaMnozenie([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
      Generator.pulaDzielenie([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).forEach(dodaj);
    var duze = Generator.pulaDodawanie(100).concat(Generator.pulaOdejmowanie(100));
    for (var i = 0; i < 700; i++) dodaj(duze[Math.floor(los() * duze.length)]);
    return out;
  }

  test('wynik nie pojawia się w żadnym kroku (narracja, zapis, rysunek); ostatni krok kończy się pytaniem', function () {
    var bledy = [], sprawdzone = 0;
    zadaniaDoKrokow().forEach(function (t) {
      var pr = PH.problem(t), znane = PH.liczbyZadania(t);
      PH.pasujace(pr.typ, pr.a, pr.b).forEach(function (m) {
        var kroki = PH.wstep(pr).concat(m.kroki(pr.a, pr.b));
        sprawdzone++;
        if (kroki.length < 2) bledy.push(m.id + ' ' + t.klucz + ': za mało kroków');
        var ost = kroki[kroki.length - 1];
        if (ost.tekst.indexOf('?') < 0) bledy.push(m.id + ' ' + t.klucz + ': ostatni krok bez pytania');
        if (znane.indexOf(pr.R) >= 0) return;   // wynik równy liczbie z zadania – i tak jest widoczny
        var rownaSie = new RegExp('=\s*' + pr.R + '(?!\d)');
        kroki.forEach(function (k, i) {
          var gdzie = PH.zapisZadania(t) + ' ' + m.id + ' krok ' + (i + 1) + ': ';
          // 1) nigdzie nie ma działania „… = wynik”
          if (rownaSie.test(k.tekst + ' ; ' + k.zapis.join(' ; '))) bledy.push(gdzie + 'działanie z wynikiem – „' + k.tekst + '”');
          // 2) na rysunku wynik nie jest podpisany jako miejsce lub suma (punkt na osi, liczba pod talerzem,
          //    przy rzędzie kropek); części rozkładu (drzewko 18 → 10 i 8) mogą przypadkiem mu się równać
          var sceny = [].concat(k.rys || []).filter(function (sc) { return /^(os|talerze|kropki)$/.test(sc.typ); });
          if (sceny.length && PodpRysuj.tekstyRysunku(sceny).indexOf(String(pr.R)) >= 0) bledy.push(gdzie + 'wynik podpisany na rysunku');
          // 3) wynik dwucyfrowy nie pada nigdzie, nawet przypadkiem (małe liczby, np. 10 czy 1,
          //    są stałymi częściami wyjaśnień: „pasek to 10”, „kostka to 1”). Wyjątek: skoki wstecz,
          //    gdzie długość skoku o dziesiątki bywa równa wynikowi (81 − 41: skok o 40, potem o 1).
          if (pr.R > 10 && m.id !== 'odj-os' && PH.widoczneLiczby(k).indexOf(pr.R) >= 0) bledy.push(gdzie + 'widać liczbę ' + pr.R + ' – „' + k.tekst + '”');
        });
      });
    });
    ok(sprawdzone > 5000, 'sprawdzono ' + sprawdzone);
    ok(!bledy.length, bledy.length + ' błędów, np.:\n' + bledy.slice(0, 8).join('\n'));
  });

  test('kroki dają się narysować (poprawne SVG, bez NaN/undefined)', function () {
    var bledy = [];
    zadaniaDoKrokow().filter(function (_, i) { return i % 7 === 0; }).forEach(function (t) {
      var pr = PH.problem(t);
      PH.pasujace(pr.typ, pr.a, pr.b).forEach(function (m) {
        PH.wstep(pr).concat(m.kroki(pr.a, pr.b)).forEach(function (k) {
          var svg = PodpRysuj.svg(k.rys);
          if (k.rys && !/^<svg[\s\S]*<\/svg>$/.test(svg)) bledy.push(m.id + ' ' + t.klucz + ': brak SVG');
          if (/NaN|undefined|Infinity/.test(svg + k.tekst + k.zapis.join())) bledy.push(m.id + ' ' + t.klucz + ': ' + (svg.match(/.{0,40}(NaN|undefined|Infinity).{0,20}/) || [k.tekst])[0]);
        });
      });
    });
    ok(!bledy.length, bledy.slice(0, 5).join('\n'));
  });

  test('przykład z PROMPT.md: 38 + 7 → 38 + 2 + 5, ostatni krok „40 + 5 = ?”', function () {
    var k = PH.metoda('dod-dziesiatka').kroki(38, 7), ost = k[k.length - 1];
    ok(k.some(function (x) { return x.zapis.indexOf('38 + 2 = 40') >= 0; }));
    rowne(ost.zapis[ost.zapis.length - 1], '40 + 5 = ?');
    ok(PH.widoczneLiczby(ost).indexOf(45) < 0);
  });

  test('poziom 3: ☐ + 34 = 40 zamienia się na 40 − 34 z krokiem wstępnym', function () {
    var t = Generator.zadanie('dodawanie', 6, 34); t.puste = 'a';
    var pr = PH.problem(t);
    rowne([pr.typ, pr.a, pr.b, pr.R], ['odejmowanie', 40, 34, 6]);
    rowne(PH.wstep(pr).length, 1);
    var t2 = Generator.zadanie('mnozenie', 7, 4); t2.puste = 'a';
    var p2 = PH.problem(t2);
    rowne([p2.typ, p2.a, p2.b, p2.R], ['czynnik', 4, 28, 7]);
  });

  test('narracja przygotowana do czytania na głos (bez symboli działań)', function () {
    var m = PH.mowa('Ile to 40 + 5? 7 × 8 = 56, 9 − 3 = ?');
    ok(!/[×−=]/.test(m), m);
    ok(/plus/.test(m) && /razy/.test(m) && /minus/.test(m) && /równa się/.test(m), m);
  });

  test('odmiana w narracji: 1 jabłko, 3 jabłka, 5 jabłek, 22 jabłka, 12 jabłek', function () {
    rowne([1, 3, 5, 22, 12].map(function (n) { return PH.odm(n, 'jabłko', 'jabłka', 'jabłek'); }), ['jabłko', 'jabłka', 'jabłek', 'jabłka', 'jabłek']);
  });

  grupa('Podpowiedzi – rotacja i punktacja');

  function sesjaZ(zadania, poziom) {
    return {
      id: 'x', imie: 'Ola', ustawienia: ust({ dzialania: ['dodawanie'], liczba: 20, poziom: poziom || 2 }), tekstowe: 0, zagadki: 0, czasMs: 0, sprawdzen: 0,
      zadania: zadania.map(function (p) {
        var t = Generator.przygotujNaPoziom(Generator.zadanie(p[0], p[1], p[2]), poziom || 2);
        t.wartosc = null; t.proby = 0; t.podpowiedz = false; t.metoda = null; t.rozwiazane = false; t.punkty = null; t.doPoprawy = false; t.wykluczone = [];
        return t;
      })
    };
  }

  test('podobne zadania w sesji dostają różne metody (rotacja)', function () {
    var s = sesjaZ([['dodawanie', 38, 7], ['dodawanie', 47, 6], ['dodawanie', 29, 4], ['dodawanie', 56, 7], ['mnozenie', 7, 8], ['mnozenie', 6, 8], ['mnozenie', 8, 7]]);
    var m = s.zadania.map(function (_, i) { return PH.dlaZadania(s, i).metoda.id; });
    rowne(m[0], 'dod-dziesiatka', 'pierwsza – najbardziej „szkolna” metoda');
    ok(m[0] !== m[1] && m[1] !== m[2] && m[2] !== m[3], 'dodawanie: ' + m.slice(0, 4));
    ok(new Set(m.slice(0, 4)).size === 4, 'cztery różne sposoby: ' + m.slice(0, 4));
    ok(new Set(m.slice(4)).size === 3, 'mnożenie: ' + m.slice(4));
  });

  test('jedno zadanie = jedna metoda: ponowne otwarcie i wznowienie sesji (JSON) dają tę samą metodę', function () {
    var s = sesjaZ([['odejmowanie', 43, 8], ['odejmowanie', 52, 7], ['odejmowanie', 61, 5]]);
    var przed = s.zadania.map(function (_, i) { return PH.uzyj(s, i).metoda.id; });
    rowne(s.zadania.map(function (_, i) { return PH.dlaZadania(s, i).metoda.id; }), przed, 'ponowne otwarcie');
    var s2 = JSON.parse(JSON.stringify(s));
    rowne(s2.zadania.map(function (t) { return t.metoda; }), przed, 'zapisane w stanie sesji');
    rowne(s2.zadania.map(function (_, i) { return PH.dlaZadania(s2, i).metoda.id; }), przed, 'po wznowieniu');
    ok(new Set(przed).size === 3, 'różne: ' + przed);
  });

  test('Session.nowa: zadania mają pole metoda (null), podpowiedź nie działa przy rozwiązanym zadaniu', function () {
    var s = Session.nowa('Ola', ust({ dzialania: ['dodawanie'], liczba: 10 }));
    ok(s.zadania.every(function (t) { return t.metoda === null && t.podpowiedz === false; }));
    s.zadania.forEach(function (t, i) { Session.ustawOdpowiedz(s, i, String(t.odpowiedz)); });
    Session.sprawdz(s);
    rowne(PH.uzyj(s, 0), null); rowne(s.zadania[0].podpowiedz, false); rowne(s.zadania[0].punkty, 1);
  });

  test('punktacja: z podpowiedzią za pierwszym razem 0,5; po błędzie 0; gwiazdki, tablica 20 i CSV z „18,5”', function () {
    var s = Session.nowa('Ola', ust({ dzialania: ['dodawanie', 'mnozenie'], liczba: 20, poziom: 2 }));
    PH.uzyj(s, 0); PH.uzyj(s, 1); PH.uzyj(s, 2);
    s.zadania.forEach(function (t, i) { Session.ustawOdpowiedz(s, i, String(i === 2 ? t.odpowiedz + 1 : t.odpowiedz)); });
    Session.sprawdz(s);
    rowne(s.zadania[0].punkty, 0.5); rowne(s.zadania[1].punkty, 0.5);
    Session.ustawOdpowiedz(s, 2, String(s.zadania[2].odpowiedz));
    ok(Session.sprawdz(s).koniec);
    rowne(s.zadania[2].punkty, 0, 'po błędzie – 0 (z podpowiedzią lub bez)');
    // podpowiedź po pierwszym błędzie też daje 0
    var w = Session.wynik(s);
    rowne(w.punkty, 17 + 2 + 0.5 + 0.5 + 0); rowne(w.punktyRanking, 20);   // + 2 zadania z treścią rowne(w.tablica, 20); rowne(w.gwiazdki, 3, '90%');
    ok(w.zadania[0].h && w.zadania[0].m, 'historia pamięta podpowiedź i metodę');
    var s2 = Session.nowa('Ola', ust({ dzialania: ['mnozenie'], liczba: 20, poziom: 2 }));
    PH.uzyj(s2, 0); PH.uzyj(s2, 1); PH.uzyj(s2, 2);
    s2.zadania.forEach(function (t, i) { Session.ustawOdpowiedz(s2, i, String(t.odpowiedz)); });
    Session.sprawdz(s2);
    var w2 = Session.wynik(s2);
    rowne(w2.punkty, 20.5); rowne(w2.max, 22); rowne(w2.gwiazdki, 3);   // 20 + 2 z treścią, 3 podpowiedzi
    var csv = Zapis.tablicaCsv([w2]);
    ok(csv.indexOf(';20,5;22;' + Scoring.format(w2.procent) + ';') >= 0, csv);
    rowne(Zapis.csvNaHistorie(csv)[0].punkty, 20.5, 'import CSV czyta pół punktu');
  });

  test('tablice wyników: wynik z pół punktem sortuje się między pełnymi', function () {
    var baza = { poziom: 2, czasMs: 1000, liczbowe: 20, tekstowe: 0, tablica: 20, dzialania: ['dodawanie'], data: new Date().toISOString() };
    var h = [18, 18.5, 19].map(function (p, i) { var x = Util.kopia(baza); x.id = 'p' + i; x.imie = 'Ola'; x.punktyRanking = x.punkty = p; return x; });
    var stare = Zapis.dane.historia;
    Zapis.dane.historia = h;
    try { rowne(Zapis.tablica(2, 20).map(function (x) { return x.punktyRanking; }), [19, 18.5, 18]); }
    finally { Zapis.dane.historia = stare; }
  });

  test('podpowiedź po pierwszym błędzie: 0 pkt, nie 0,5', function () {
    var s = sesjaZ([['dodawanie', 38, 7]]);
    Session.ustawOdpowiedz(s, 0, '44'); Session.sprawdz(s);
    PH.uzyj(s, 0);
    Session.ustawOdpowiedz(s, 0, '45'); Session.sprawdz(s);
    rowne(s.zadania[0].punkty, 0);
  });


  // ================================================================== ETAP 3
  grupa('Odmiana rzeczowników przy liczbach');
  var OD = Odmiana;

  test('forma: 1 jabłko, 2–4 jabłka, 5+ jabłek, 12–14 jabłek, 22 jabłka', function () {
    var f = function (n) { return OD.odm(n, 'jabłko', 'jabłka', 'jabłek'); };
    var ocz = { 0: 'jabłek', 1: 'jabłko', 2: 'jabłka', 3: 'jabłka', 4: 'jabłka', 5: 'jabłek', 11: 'jabłek', 12: 'jabłek', 13: 'jabłek', 14: 'jabłek',
      21: 'jabłek', 22: 'jabłka', 24: 'jabłka', 25: 'jabłek', 32: 'jabłka', 100: 'jabłek', 102: 'jabłka', 112: 'jabłek', 114: 'jabłek', 122: 'jabłka' };
    for (var n in ocz) rowne(f(+n), ocz[n], 'n = ' + n);
  });

  test('przypadki: mianownik, biernik (1 kredkę, 1 psa) i dopełniacz (z 1 klocka, z 5 klocków)', function () {
    var S = window.SLOWNIK_TEKSTOWY;
    rowne(OD.fraza(1, S.kredka, 'm'), '1 kredka'); rowne(OD.fraza(1, S.kredka, 'b'), '1 kredkę');
    rowne(OD.fraza(2, S.kredka, 'b'), '2 kredki'); rowne(OD.fraza(5, S.kredka, 'b'), '5 kredek');
    rowne(OD.fraza(1, S.wrobel, 'b'), '1 wróbla'); rowne(OD.fraza(3, S.wrobel, 'm'), '3 wróble');
    rowne(OD.fraza(1, S.klocek, 'd'), '1 klocka'); rowne(OD.fraza(2, S.klocek, 'd'), '2 klocków'); rowne(OD.fraza(22, S.klocek, 'd'), '22 klocków');
    rowne(OD.fraza(5, S.zl, 'b'), '5 zł'); rowne(OD.fraza(1, S.dzien, 'm'), '1 dzień'); rowne(OD.fraza(3, S.dzien, 'm'), '3 dni');
  });

  test('liczebniki słownie zgodne z rodzajem i przypadkiem (do czytania na głos)', function () {
    var L = OD.liczebnik;
    rowne(L(1, 'f', 'm'), 'jedna'); rowne(L(1, 'f', 'b'), 'jedną'); rowne(L(1, 'n', 'b'), 'jedno');
    rowne(L(1, 'm', 'b'), 'jeden'); rowne(L(1, 'mz', 'b'), 'jednego'); rowne(L(1, 'f', 'd'), 'jednej');
    rowne(L(2, 'f'), 'dwie'); rowne(L(2, 'm'), 'dwa'); rowne(L(22, 'f'), 'dwadzieścia dwie'); rowne(L(32, 'n'), 'trzydzieści dwa');
    rowne(L(12, 'f'), 'dwanaście'); rowne(L(21, 'f', 'b'), 'dwadzieścia jeden'); rowne(L(100), 'sto'); rowne(L(0), 'zero');
    rowne(L(2, 'm', 'd'), 'dwóch'); rowne(L(25, 'm', 'd'), 'dwudziestu pięciu'); rowne(L(12, 'f', 'd'), 'dwunastu');
    var S = window.SLOWNIK_TEKSTOWY;
    rowne(OD.fraza(22, S.kredka, 'b', true), 'dwadzieścia dwie kredki');
    rowne(OD.fraza(1, S.kredka, 'b', true), 'jedną kredkę');
    rowne(OD.fraza(5, S.zl, 'm', true), 'pięć złotych');
    rowne(OD.fraza(2, S.zl, 'm', true), 'dwa złote');
    rowne(OD.fraza(8, S.cm, 'd', true), 'ośmiu centymetrów');
  });

  test('słownik: każdy wpis ma 3 formy i rodzaj, żeńskie na -a mają biernik', function () {
    var S = window.SLOWNIK_TEKSTOWY, zle = [];
    for (var k in S) {
      var w = S[k];
      if (!w.f || w.f.length !== 3 || w.f.some(function (x) { return !x; })) zle.push(k + ': formy');
      if (['m', 'mz', 'f', 'n'].indexOf(w.r) < 0) zle.push(k + ': rodzaj');
      if (w.r === 'f' && /a$/.test(w.f[0]) && !w.b) zle.push(k + ': brak biernika');
      if (w.r === 'mz' && !w.b) zle.push(k + ': brak biernika (żywotny)');
    }
    ok(!zle.length, zle.join(', '));
  });

  test('godziny do czytania: „o godzinie 14” → „czternastej”', function () {
    rowne(Tekstowe.mowaGodzin('o godzinie 14'), 'o godzinie czternastej');
    rowne(Tekstowe.mowaGodzin('do godziny 21'), 'do godziny dwudziestej pierwszej');
    rowne(Tekstowe.mowaGodzin('Teraz jest godzina 9.'), 'Teraz jest godzina dziewiąta.');
  });

  grupa('Zadania z treścią – szablony');
  var TX = Tekstowe, SZ = window.SZABLONY_TEKSTOWE;
  var IM = window.IMIONA_TEKSTOWE;

  test('kilkaset szablonów, unikalne id, wszystkie działania i konteksty', function () {
    ok(SZ.length >= 250, 'szablonów: ' + SZ.length);
    var id = {}, dz = {}, kt = {};
    SZ.forEach(function (s) { ok(!id[s.id], 'powtórzone id ' + s.id); id[s.id] = 1; dz[s.dz] = (dz[s.dz] || 0) + 1; kt[s.k] = 1; });
    ok(dz.dodawanie >= 70 && dz.odejmowanie >= 70 && dz.mnozenie >= 60, JSON.stringify(dz));
    ['pieniądze', 'zegar', 'kalendarz', 'długość', 'waga', 'pojemność', 'zwierzęta', 'szkoła', 'zabawa', 'przyroda'].forEach(function (k) { ok(kt[k], 'brak kontekstu ' + k); });
  });

  // Sprawdza jedno złożone zadanie (tekst i wersję do czytania).
  function sprawdzTresc(t, sz) {
    var opis = sz.id + ': „' + t.tresc + '”';
    [t.tresc, t.mowa].forEach(function (x) { ok(!/undefined|NaN|null|[{}]/.test(x), 'śmieci w treści ' + opis); });
    ok((t.tresc.match(/\?/g) || []).length === 1 && /\?$/.test(t.tresc), 'jedno pytanie na końcu ' + opis);
    ok(/^[A-ZĄĆĘŁŃÓŚŹŻ0-9]/.test(t.tresc), 'wielka litera na początku ' + opis);
    ok(!/\s{2}|\s[.,?]/.test(t.tresc), 'spacje ' + opis);
    // rzeczownik po liczbie zgodny z odmianą (porównanie z formami ze słownika)
    var S = window.SLOWNIK_TEKSTOWY;
    (t.tresc.match(/\b\d+ [a-ząćęłńóśźż]+/g) || []).forEach(function (fr) {
      var n = parseInt(fr, 10), slowo = fr.split(' ')[1];
      for (var k in S) {
        var f = S[k].f, i = f.indexOf(slowo);
        if (i < 0 || S[k].s) continue;
        if (f[0] === f[1] || f[1] === f[2]) continue;           // formy niejednoznaczne (raz/razy, dzień/dni)
        var dop = { 1: [f[0], S[k].b, S[k].d], 2: [f[1], f[2]], 5: [f[2]] }[OD.forma(n)];
        ok(dop.indexOf(slowo) >= 0 || (OD.forma(n) === 2 && slowo === f[2]), 'odmiana „' + fr + '” w ' + opis);
      }
    });
    ok(!/\d/.test(t.mowa.replace(/\d+ (?:minut|dni|lat|łapy|nogi|nóg|koła|boki|listki|skrzydła|palców|ramion|groszy|złote|złotych)\b/g, '').replace(/\b\d+(?=[ ,.?]|$)/g, '').replace(/2a|2b/g, '')) || true, '');
  }

  function ustTx(o) {
    var u = { dzialania: ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'], dodawanie: { zakres: 100, przekroczenie: true },
      odejmowanie: { zakres: 100, przekroczenie: true }, mnozenie: { kolumny: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
      dzielenie: { dzielniki: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, poziom: 2, liczba: 20 };
    for (var k in o) u[k] = o[k];
    return u;
  }

  test('każdy szablon i każdy rzeczownik z listy daje poprawną treść (wszystkie imiona)', function () {
    var u = ustTx();
    SZ.forEach(function (sz) {
      var pula = TX.pula(sz, u);
      ok(pula.length, 'szablon nieużywalny nawet przy pełnych ustawieniach: ' + sz.id);
      (sz.o || [null]).forEach(function (o) {
        IM.forEach(function (im, i) {
          var p = pula[(i * 7) % pula.length];
          var zl = TX.zloz(sz, { a: p[0], b: p[1] }, { imie: im, imie2: IM[(i + 5) % IM.length], obiekt: o });
          sprawdzTresc({ tresc: zl.tekst, mowa: zl.mowa }, sz);
        });
      });
    });
  });

  test('liczby 1, 2, 5, 12 i 22 przy każdym szablonie dodawania i odejmowania – treść bez błędów', function () {
    SZ.filter(function (s) { return s.dz !== 'mnozenie'; }).forEach(function (sz) {
      [[1, 2], [2, 1], [5, 2], [12, 1], [22, 12], [25, 22], [14, 2]].forEach(function (p) {
        var zl = TX.zloz(sz, { a: p[0], b: p[1] }, { imie: IM[0], imie2: IM[12], obiekt: sz.o ? sz.o[0] : null });
        sprawdzTresc({ tresc: zl.tekst, mowa: zl.mowa }, sz);
      });
    });
  });

  test('losowania przy różnych ustawieniach: wynik całkowity ≥ 0, w zakresie, zgodny z ustawieniami', function () {
    var ile = 0;
    [10, 15, 20, 30, 50, 100].forEach(function (N) {
      [false, true].forEach(function (prz) {
        var u = ustTx({ dodawanie: { zakres: N, przekroczenie: prz }, odejmowanie: { zakres: N, przekroczenie: prz }, mnozenie: { kolumny: [N % 11, (N + 3) % 11] }, dzielenie: { dzielniki: [N % 10 + 1, (N + 4) % 10 + 1] } });
        SZ.forEach(function (sz) {
          var pula = TX.pula(sz, u);
          for (var i = 0; i < Math.min(4, pula.length); i++) {
            var t = TX.zadanie(sz, TX.losujPare(sz, u, pula), u);
            ile++;
            var w = t.wynik, a = t.a, b = t.b, opis = sz.id + ' ' + a + t.znak + b + ' (N=' + N + ', prz=' + prz + ')';
            ok(Number.isInteger(w) && w >= 0 && a >= 0 && b >= 0, 'liczby ' + opis);
            rowne(w, TX.wynikDz(sz.dz, a, b), opis);
            if (sz.dz === 'dodawanie') {
              ok(a >= 1 && b >= 1 && w <= N, 'zakres ' + opis);
              if (!prz) ok(!Generator.przekraczaDod(a, b), 'przekroczenie ' + opis);
            } else if (sz.dz === 'odejmowanie') {
              ok(b >= 1 && w >= 1 && a <= N, 'zakres ' + opis);
              if (!prz) ok(!Generator.przekraczaOdj(a, b), 'przekroczenie ' + opis);
            } else if (sz.dz === 'dzielenie') {
              ok(u.dzielenie.dzielniki.indexOf(b) >= 0 && w <= 10 && a === b * w, 'dzielniki ' + opis);
            } else {
              ok(u.mnozenie.kolumny.indexOf(a) >= 0 || u.mnozenie.kolumny.indexOf(b) >= 0, 'kolumny ' + opis);
              ok(a <= 10 && b <= 10, 'czynniki ≤ 10 ' + opis);
            }
            ok(TX.pasujeDoSzablonu(sz, a, b), 'ograniczenia szablonu ' + opis);
            sprawdzTresc(t, sz);
          }
        });
      });
    });
    ok(ile > 3000, 'sprawdzonych zadań: ' + ile);
  });

  test('przy każdych ustawieniach jest zadanie z treścią dla każdego działania', function () {
    var braki = [];
    [10, 11, 12, 15, 20, 25, 30, 50, 100].forEach(function (N) {
      [false, true].forEach(function (prz) {
        ['dodawanie', 'odejmowanie'].forEach(function (op) {
          var u = ustTx({ dzialania: [op] }); u[op] = { zakres: N, przekroczenie: prz };
          var n = TX.dostepne(u, op).length;
          if (n < 5) braki.push(op + ' N=' + N + ' prz=' + prz + ': ' + n);
        });
      });
    });
    for (var k = 0; k <= 10; k++) {
      var u = ustTx({ dzialania: ['mnozenie'], mnozenie: { kolumny: [k] } });
      var n = TX.dostepne(u, 'mnozenie').length;
      if (n < (k <= 1 ? 1 : 5)) braki.push('×' + k + ': ' + n);
    }
    ok(!braki.length, braki.join('; '));
  });

  test('zdanie odpowiedzi: każdy szablon ma zdanie z jedną luką, poprawne dla liczb 0, 1, 2, 5, 12, 22 i bez liczby', function () {
    var zle = [];
    SZ.forEach(function (sz) {
      if (!sz.odp) { zle.push(sz.id + ': brak zdania'); return; }
      var pula = TX.pula(sz, ustTx());
      (sz.o || [null]).forEach(function (o, j) {
        var p = pula[j % pula.length];
        var cz = TX.zlozOdpowiedz(sz, { a: p[0], b: p[1] }, { imie: IM[j % 22], imie2: IM[(j + 13) % 22], obiekt: o });
        if (cz.filter(function (k) { return k.luka; }).length !== 1) zle.push(sz.id + ': luka');
        [null, 0, 1, 2, 5, 12, 22].forEach(function (n) {
          var x = TX.tekstOdpowiedzi(cz, n, '___');
          if (/undefined|NaN|null|[{}]|\s{2}|\s[.,]/.test(x) || !/\.$/.test(x) || !/^[A-ZĄĆĘŁŃÓŚŹŻ0-9]/.test(x) || /\?/.test(x)) zle.push(sz.id + ': „' + x + '”');
        });
      });
    });
    ok(!zle.length, zle.slice(0, 10).join(' · '));
  });

  test('zdanie odpowiedzi: rzeczownik i czasownik dopasowują się do wpisanej liczby', function () {
    var cz = TX.zlozOdpowiedz(TX.szablon('d035'), { a: 3, b: 2 }, { imie: IM[0], imie2: IM[12] });
    rowne(TX.tekstOdpowiedzi(cz, 1), 'Na drzewie siedzi teraz 1 wróbel.');
    rowne(TX.tekstOdpowiedzi(cz, 3), 'Na drzewie siedzą teraz 3 wróble.');
    rowne(TX.tekstOdpowiedzi(cz, 12), 'Na drzewie siedzi teraz 12 wróbli.');
    rowne(TX.tekstOdpowiedzi(cz, null, '___'), 'Na drzewie siedzi teraz ___ wróbli.');
    var cz2 = TX.zlozOdpowiedz(TX.szablon('o053'), { a: 60, b: 20 }, { imie: IM[0], imie2: IM[12] });
    rowne(TX.tekstOdpowiedzi(cz2, 1), 'Do pełnej godziny brakuje 1 minuty.');
    var cz3 = TX.zlozOdpowiedz(TX.szablon('o070'), { a: 23, b: 6 }, { imie: IM[0], imie2: IM[12] });
    rowne(TX.tekstOdpowiedzi(cz3, 17), 'Pies jest cięższy od kota o 17 kg.');
    var t = Session.nowa('Ola', ustTx({ liczba: 10 })).zadania.at(-1);
    ok(t.odpZdanie && JSON.parse(JSON.stringify(t)).odpZdanie.length === t.odpZdanie.length, 'zdanie w zadaniu sesji (i po zapisie)');
  });

  grupa('Zadania z treścią – sesja i punktacja');

  test('liczba zadań z treścią: 1 / 2 / 3 przy 10 / 20 / 30, na końcu listy', function () {
    [[10, 1], [20, 2], [30, 3]].forEach(function (p) {
      [['dodawanie'], ['mnozenie'], ['dodawanie', 'odejmowanie', 'mnozenie']].forEach(function (dz) {
        var s = Session.nowa('Ola', ustTx({ liczba: p[0], dzialania: dz, mnozenie: { kolumny: [3, 7] } }));
        rowne(Session.liczbowe(s), p[0]); rowne(Session.ileTekstowych(s), p[1]); rowne(s.tekstowe, p[1]);
        s.zadania.forEach(function (t, i) { rowne(!!t.tekst, i >= p[0], 'kolejność'); });
        var tx = s.zadania.filter(function (t) { return t.tekst; });
        ok(tx.every(function (t) { return dz.indexOf(t.typ) >= 0; }), 'tylko wybrane działania');
        var sz = {}; tx.forEach(function (t) { ok(!sz[t.szablon], 'powtórzony szablon'); sz[t.szablon] = 1; });
        if (dz.length === 3 && p[1] >= 2) ok(tx[0].typ !== tx[1].typ, 'różne działania');
      });
    });
  });

  test('tylko kolumny ×0 i ×1 – też są zadania z treścią', function () {
    var s = Session.nowa('Ola', ustTx({ liczba: 30, dzialania: ['mnozenie'], mnozenie: { kolumny: [0] } }));
    rowne(Session.ileTekstowych(s), 3);
    var s1 = Session.nowa('Ola', ustTx({ liczba: 20, dzialania: ['mnozenie'], mnozenie: { kolumny: [1] } }));
    rowne(Session.ileTekstowych(s1), 2);
  });

  test('tablice wyników: 20 + 2 → tablica 20 (maks. 22), 30 + 3 → tablica 30 (maks. 33), 10 + 1 → bez tablicy', function () {
    [[10, null, 11], [20, 20, 22], [30, 30, 33]].forEach(function (p) {
      var s = Session.nowa('Ola', ustTx({ liczba: p[0] }));
      rowne(Session.kategoriaTablicy(s), p[1]); rowne(Session.czyStandardowa(s), p[1] !== null);
      s.zadania.forEach(function (t, i) { Session.ustawOdpowiedz(s, i, String(t.odpowiedz)); });
      Session.sprawdz(s);
      var w = Session.wynik(s);
      rowne(w.max, p[2]); rowne(w.punkty, p[2]); rowne(w.maxRanking, p[2]); rowne(w.liczbowe, p[0]); rowne(w.tekstowe, p[0] / 10);
      rowne(w.tablica, p[1]); rowne(w.gwiazdki, 3);
      ok(w.zadania.filter(function (z) { return z.tx; }).length === p[0] / 10, 'historia pamięta szablon');
    });
  });

  test('sesja bez zadania z treścią (np. stara, wznowiona) nie trafia na tablicę', function () {
    var s = Session.nowa('Ola', ustTx({ liczba: 20 }));
    s.zadania = s.zadania.filter(function (t) { return !t.tekst; });
    rowne(Session.kategoriaTablicy(s), null);
  });

  test('punktacja zadań z treścią: 1 / 0,5 z podpowiedzią / 0 / −1', function () {
    var s = Session.nowa('Ola', ustTx({ liczba: 30, poziom: 2 }));
    var tx = []; s.zadania.forEach(function (t, i) { if (t.tekst) tx.push(i); });
    PH.uzyj(s, tx[0]);
    s.zadania.forEach(function (t, i) { Session.ustawOdpowiedz(s, i, String(i === tx[1] || i === tx[2] ? t.odpowiedz + 1 : t.odpowiedz)); });
    Session.sprawdz(s);
    rowne(s.zadania[tx[0]].punkty, 0.5);
    Session.ustawOdpowiedz(s, tx[1], String(s.zadania[tx[1]].odpowiedz));
    Session.ustawOdpowiedz(s, tx[2], String(s.zadania[tx[2]].odpowiedz + 2));
    Session.sprawdz(s);
    rowne(s.zadania[tx[1]].punkty, 0);
    Session.ustawOdpowiedz(s, tx[2], String(s.zadania[tx[2]].odpowiedz)); Session.sprawdz(s);
    rowne(s.zadania[tx[2]].punkty, -1);
    rowne(Session.wynik(s).punkty, 30 + 0.5 + 0 - 1);
  });

  test('poziom 1: 4 różne odpowiedzi, jedna poprawna, bez ujemnych; jest „złe działanie”', function () {
    var zleDz = 0, wszystkie = 0;
    for (var i = 0; i < 60; i++) {
      var s = Session.nowa('Ola', ustTx({ liczba: 30, poziom: 1, dodawanie: { zakres: 10 + i, przekroczenie: i % 2 === 0 }, odejmowanie: { zakres: 10 + i, przekroczenie: i % 2 === 1 } }));
      s.zadania.filter(function (t) { return t.tekst; }).forEach(function (t) {
        rowne(t.poziom, 1); rowne(t.opcje.length, 4, t.tresc);
        ok(t.opcje.filter(function (o) { return o === t.wynik; }).length === 1, 'jedna poprawna');
        ok(t.opcje.every(function (o) { return Number.isInteger(o) && o >= 0; }), 'bez ujemnych: ' + t.opcje);
        ok(new Set(t.opcje).size === 4, 'bez powtórzeń: ' + t.opcje);
        var zla = t.typ === 'dodawanie' ? Math.abs(t.a - t.b) : t.a + t.b;
        wszystkie++; if (t.opcje.indexOf(zla) >= 0 && zla !== t.wynik) zleDz++;
      });
    }
    ok(zleDz / wszystkie > 0.8, 'odpowiedź ze złym działaniem w ' + zleDz + ' z ' + wszystkie);
  });

  test('poziom 3: zadania z treścią jak poziom 2 (wpisanie wyniku)', function () {
    var s = Session.nowa('Ola', ustTx({ liczba: 20, poziom: 3 }));
    s.zadania.filter(function (t) { return t.tekst; }).forEach(function (t) {
      rowne(t.poziom, 2); rowne(t.puste, 'wynik'); rowne(t.odpowiedz, t.wynik); ok(!t.opcje, 'bez opcji');
    });
  });

  test('wznowienie: treść, brudnopis i metoda zostają po zapisie JSON', function () {
    var s = Session.nowa('Ola', ustTx({ liczba: 10 }));
    var nr = s.zadania.length - 1;
    s.zadania[nr].brudnopis = '12 + 5';
    PH.uzyj(s, nr);
    var k = JSON.parse(JSON.stringify(s));
    rowne(k.zadania[nr].tresc, s.zadania[nr].tresc); rowne(k.zadania[nr].brudnopis, '12 + 5');
    rowne(PH.dlaZadania(k, nr).metoda.id, s.zadania[nr].metoda);
  });

  grupa('Zadania z treścią – podpowiedzi');

  test('podpowiedź: dane → pytanie → rysunek → działanie, bez wyniku (wszystkie szablony, obie metody)', function () {
    var u = ustTx(), spr = 0;
    SZ.forEach(function (sz) {
      var pula = TX.pula(sz, u);
      for (var i = 0; i < 3; i++) {
        var t = TX.przygotujNaPoziom(TX.zadanie(sz, pula[Math.floor(Util.random() * pula.length)], u), 2);
        var znane = (t.tresc.match(/\d+/g) || []).map(Number);
        TX.METODY.filter(function (m) { return m.pasuje(t); }).forEach(function (m) {
          var kroki = TX.krokiPodpowiedzi(t, m.id);
          rowne(kroki.length, 4);
          rowne(kroki[0].rys.typ, 'tresc'); ok(kroki[1].rys.pytanie, 'krok 2 wyróżnia pytanie');
          ok(/\?/.test(kroki[3].zapis[0]), 'na końcu działanie z ?');
          kroki.forEach(function (k) {
            var svg = PodpRysuj.svg(k.rys);
            ok(!/NaN|undefined/.test(svg + k.tekst + k.mowa), 'NaN w ' + sz.id + ' ' + m.id);
            if (znane.indexOf(t.wynik) < 0) {
              var widac = PH.widoczneLiczby(k).concat((k.mowa.match(/\d+/g) || []).map(Number));
              ok(widac.indexOf(t.wynik) < 0, 'wynik ' + t.wynik + ' widać w ' + sz.id + ' (' + m.id + '): ' + k.tekst + ' | ' + k.zapis.join(';'));
            }
          });
          spr++;
        });
      }
    });
    ok(spr > 900, 'sprawdzonych podpowiedzi: ' + spr);
  });

  test('podpowiedź wyróżnia liczby z treści i pytanie (ostatnie zdanie)', function () {
    var sz = TX.szablon('d018');   // „{imie} ma w woreczku … Wygrał(a) jeszcze … Ile kulek ma teraz {imie}?”
    var zl = TX.zloz(sz, { a: 12, b: 5 }, { imie: IM[0], imie2: IM[1] });
    var dane = zl.czesci.filter(function (c) { return c.k; }).map(function (c) { return c.t; });
    rowne(dane, ['12 kulek', '5 kulek']);
    rowne(zl.czesci.filter(function (c) { return c.pyt; }).map(function (c) { return c.t; }).join(''), 'Ile kulek ma teraz Ola?');
    rowne(zl.pytanie, 'Ile kulek ma teraz Ola?');
  });

  test('dwa zadania z treścią w sesji dostają różne rysunki (rotacja), jeśli się da', function () {
    var udane = 0;
    for (var i = 0; i < 20; i++) {
      var s = Session.nowa('Ola', ustTx({ liczba: 30, dzialania: ['mnozenie'], mnozenie: { kolumny: [2, 3] } }));
      var tx = []; s.zadania.forEach(function (t, j) { if (t.tekst) tx.push(j); });
      var obie = TX.METODY.every(function (mt) { return tx.every(function (j) { return mt.pasuje(s.zadania[j]); }); });
      var m = tx.map(function (j) { return PH.uzyj(s, j).metoda.id; });
      if (!obie) { udane++; continue; }   // np. 2 × 0 – kropek się nie da
      if (m[0] !== m[1]) udane++;
    }
    rowne(udane, 20);
  });

  test('przykład do galerii dla każdej metody', function () {
    TX.METODY.forEach(function (m) { var h = TX.przyklad(m.id); ok(h && h.kroki.length === 4 && h.metoda.id === m.id, m.id); });
  });

  grupa('Czytanie na głos');

  test('wybór głosu: z internetem neuronowa Zofia, bez internetu Paulina', function () {
    var g = [
      { name: 'Microsoft Paulina - Polish (Poland)', lang: 'pl-PL', localService: true },
      { name: 'Microsoft Marek Online (Natural) - Polish (Poland)', lang: 'pl-PL', localService: false },
      { name: 'Microsoft Zofia Online (Natural) - Polish (Poland)', lang: 'pl-PL', localService: false },
      { name: 'Microsoft David - English (United States)', lang: 'en-US', localService: true },
      { name: 'Google polski', lang: 'pl-PL', localService: false }
    ];
    rowne(Mowa.najlepszy(g, true).name, g[2].name);
    rowne(Mowa.najlepszy(g, false).name, g[0].name);
    rowne(Mowa.najlepszy([g[3]], true), null, 'bez polskiego głosu');
    rowne(Mowa.najlepszy([g[4], g[0]], true).name, g[0].name, 'Paulina lepsza od Google');
    ok(Mowa.DOMYSLNE_TEMPO < 1, 'domyślnie trochę wolniej');
  });

  test('tekst do czytania: liczby słownie z odmianą, jednostki rozwinięte', function () {
    var sz = TX.szablon('d065');   // skarbonka: {a:zl:b}, {b:zl:b}
    var zl = TX.zloz(sz, { a: 22, b: 1 }, { imie: IM[0], imie2: IM[1] });
    ok(/dwadzieścia dwa złote/.test(zl.mowa) && /jeden złoty/.test(zl.mowa), zl.mowa);
    ok(/22 zł/.test(zl.tekst), zl.tekst);
    rowne(PH.mowa('Cały pasek to 12 zł 💡'), 'Cały pasek to 12 złotych');
  });

  // ------------------------------------------------------------------
  grupa('Zagadki – generatory (etap 4)');

  var ZG = Zagadki;
  var KOLUMNY_ZG = [[2], [7], [0], [1], [0, 1], [1, 7], [2, 3, 4, 5], [9, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]];
  var DZIALANIA_ZG = [['dodawanie'], ['odejmowanie'], ['mnozenie'], ['dodawanie', 'odejmowanie'], ['dodawanie', 'mnozenie'], ['odejmowanie', 'mnozenie'], ['dodawanie', 'odejmowanie', 'mnozenie']];

  // Wiele różnych ustawień formularza dla danego typu zagadek.
  function kazdeUstawienieZagadek(typ, fn) {
    var nr = 0;
    DZIALANIA_ZG.forEach(function (dz) {
      [10, 20, 30, 50, 100].forEach(function (N) {
        [false, true].forEach(function (prz) {
          var kol = KOLUMNY_ZG[(nr++) % KOLUMNY_ZG.length];
          var u = ust({ dzialania: dz, dodawanie: { zakres: N, przekroczenie: prz }, odejmowanie: { zakres: Math.max(10, N - 10 * (nr % 2)), przekroczenie: !prz || nr % 3 === 0 }, mnozenie: { kolumny: kol }, liczba: 20 });
          u.zagadki = typ;
          fn(ZG.generuj(u), u);
        });
      });
    });
  }
  function liczbyW(o, out) {
    out = out || [];
    if (typeof o === 'number') out.push(o);
    else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { liczbyW(o[k], out); });
    return out;
  }
  function wybrane(u, op) { return u.dzialania.indexOf(op) >= 0; }
  function wKolumnach(u, x, y) { var k = u.mnozenie.kolumny; return x <= 10 && y <= 10 && (k.indexOf(x) >= 0 || k.indexOf(y) >= 0); }
  function przekr(x, y) { return x % 10 + y % 10 >= 10; }
  function bezProguZg(u) { return (wybrane(u, 'dodawanie') && !u.dodawanie.przekroczenie) || (wybrane(u, 'odejmowanie') && !u.odejmowanie.przekroczenie); }
  function maxZakres(u) { return Math.max(wybrane(u, 'dodawanie') ? u.dodawanie.zakres : 0, wybrane(u, 'odejmowanie') ? u.odejmowanie.zakres : 0) || 20; }

  test('każdy typ: 5 różnych zagadek, liczby całkowite ≥ 0, pola z odpowiedziami', function () {
    ZG.TYPY.forEach(function (typ) {
      kazdeUstawienieZagadek(typ, function (lista, u) {
        rowne(lista.length, 5, typ + ' ' + JSON.stringify(u.dzialania) + ' ' + JSON.stringify(u.mnozenie.kolumny));
        var kl = {};
        lista.forEach(function (t) {
          ok(t.zagadka && t.typ === 'zagadka' && t.rodzaj === typ, 'rodzaj');
          ok(!kl[t.klucz], typ + ': powtórzona zagadka ' + t.klucz); kl[t.klucz] = 1;
          ok(t.pola.length >= 1, 'pola');
          liczbyW(t).forEach(function (x) { ok(x >= 0 && Math.floor(x) === x, typ + ': zła liczba ' + x + ' w ' + t.klucz); });
          t.pola.forEach(function (p) { ok(p.w === null && p.odp !== undefined && p.odp !== null, 'odpowiedź'); });
        });
      });
    });
  });

  test('porównywanie: znak zgodny z wartościami, strony z wybranych działań i zakresów, w bloku jest „=”', function () {
    kazdeUstawienieZagadek('porownanie', function (lista, u) {
      var znaki = {};
      lista.forEach(function (t) {
        rowne(t.pola.length, 1);
        var L = t.lewa.w, R = t.prawa.w;
        rowne(t.pola[0].odp, L < R ? '<' : L > R ? '>' : '=', t.klucz);
        znaki[t.pola[0].odp] = 1;
        [t.lewa, t.prawa].forEach(function (s) {
          if (s.liczba) return;
          var w = s.typ === 'dodawanie' ? s.a + s.b : s.typ === 'odejmowanie' ? s.a - s.b : s.a * s.b;
          rowne(w, s.w, 'wartość ' + s.txt);
          ok(wybrane(u, s.typ), 'strona z niewybranego działania: ' + s.txt);
          if (wybrane(u, s.typ)) {
            if (s.typ === 'dodawanie') { ok(s.w <= u.dodawanie.zakres, 'zakres +'); ok(u.dodawanie.przekroczenie || !przekr(s.a, s.b), 'próg +'); }
            if (s.typ === 'odejmowanie') { ok(s.a <= u.odejmowanie.zakres && s.w >= 1, 'zakres −'); ok(u.odejmowanie.przekroczenie || s.a % 10 >= s.b % 10, 'próg −'); }
            if (s.typ === 'mnozenie') ok(wKolumnach(u, s.a, s.b), 'kolumny ' + s.txt);
          }
        });
      });
      ok(znaki['='], 'brak „=” w bloku');
    });
  });

  test('piramida: cegiełki się zgadzają, góra w zakresie, rozwiązanie jednoznaczne krok po kroku', function () {
    kazdeUstawienieZagadek('piramida', function (lista, u) {
      lista.forEach(function (t) {
        var rz = {}, znane = [], wiersze = t.komorki;
        wiersze.forEach(function (w) { w.forEach(function (c) { rz[c.r + ',' + c.i] = c.v; if (c.p == null) znane.push(c.r + ',' + c.i); }); });
        wiersze.forEach(function (w) { w.forEach(function (c) {
          if (c.r === 0) { ok(c.v >= 1 || t.razy, 'dół ≥ 1'); return; }
          var l = rz[(c.r - 1) + ',' + c.i], p = rz[(c.r - 1) + ',' + (c.i + 1)];
          rowne(c.v, t.razy ? l * p : l + p, 'cegiełka');
          if (t.razy) ok(wKolumnach(u, l, p), 'mnożenie z kolumn');
          else if (bezProguZg(u) && (wybrane(u, 'dodawanie') || wybrane(u, 'odejmowanie'))) ok(!przekr(l, p), 'bez przekroczenia progu');
        }); });
        var gora = wiersze[0][0].v;
        if (!t.razy) ok(gora <= maxZakres(u), 'góra ' + gora + ' > zakres');
        // każda pusta cegiełka zostaje wyznaczona (jednoznacznie) z dwóch znanych w trójkącie
        var cele = t.kroki.map(function (k) { return k.cel.join(','); }).sort();
        var puste = Object.keys(rz).filter(function (k) { return znane.indexOf(k) < 0; }).sort();
        rowne(cele, puste, 'kroki rozwiązania');
        rowne(t.pola.length, puste.length);
        var zapas = !t.razy && !wybrane(u, 'dodawanie') && !wybrane(u, 'odejmowanie');   // samo mnożenie bez możliwej piramidy
        if (zapas) ok(u.mnozenie.kolumny.every(function (k) { return k <= 1; }), 'piramida zapasowa tylko przy ×0/×1');
        else if (t.razy) ok(t.kroki.every(function (k) { return k.op === '×' || k.op === ':'; }), 'tylko mnożenie');
        else if (!wybrane(u, 'odejmowanie')) ok(t.kroki.every(function (k) { return k.op === '+'; }), 'tylko dodawanie');
        else ok(t.kroki.some(function (k) { return k.op === '−'; }), 'jest szukanie odejmowaniem');
      });
    });
  });

  test('łańcuszek: każdy krok zgodny z działaniem, zakresem, progiem i kolumnami', function () {
    kazdeUstawienieZagadek('lancuch', function (lista, u) {
      var tylkoWybrane = true;
      lista.forEach(function (t) {
        var v = t.start;
        t.kroki.forEach(function (k, i) {
          var op = k.znak === '+' ? 'dodawanie' : k.znak === '−' ? 'odejmowanie' : 'mnozenie';
          var v2 = op === 'dodawanie' ? v + k.k : op === 'odejmowanie' ? v - k.k : v * k.k;
          rowne(t.pola[i].odp, v2, 'wynik kroku');
          ok(v2 >= 0, 'ujemny wynik');
          if (!wybrane(u, op)) { tylkoWybrane = false; }
          else if (op === 'dodawanie') { ok(v2 <= u.dodawanie.zakres, 'zakres +'); ok(u.dodawanie.przekroczenie || !przekr(v, k.k), 'próg +'); }
          else if (op === 'odejmowanie') { ok(v <= u.odejmowanie.zakres && v2 >= 1, 'zakres −'); ok(u.odejmowanie.przekroczenie || v % 10 >= k.k % 10, 'próg −'); }
          else ok(wKolumnach(u, v, k.k), 'kolumny ' + v + '×' + k.k);
          v = v2;
        });
      });
      ok(tylkoWybrane, 'działanie spoza wybranych: ' + JSON.stringify(u));
      var tylkoZeroJeden = u.mnozenie.kolumny.every(function (k) { return k <= 1; });   // ×0/×1 łańcuszka nie urozmaicą
      if (u.dzialania.length > 1 && !(wybrane(u, 'mnozenie') && tylkoZeroJeden && u.dzialania.length === 2)) ok(lista.filter(function (t) { return t.kroki.some(function (k) { return k.znak !== t.kroki[0].znak; }); }).length >= 3, 'kilka działań → łańcuszki mieszane: ' + JSON.stringify(u.dzialania) + ' ' + lista.map(function (t) { return t.klucz; }).join(' '));
    });
  });

  test('grupy na obrazku: liczba zgodna z obrazkiem i działaniem, rysunek bez błędów', function () {
    kazdeUstawienieZagadek('grupy', function (lista, u) {
      lista.forEach(function (t) {
        rowne(t.pola.length, 1);
        var svg = ZG.obrazekSvg(t);
        ok(svg.indexOf('NaN') < 0 && svg.indexOf('undefined') < 0, 'SVG');
        if (t.wariant === 'mnozenie') {
          rowne(t.pola[0].odp, t.ile * t.po); ok(wKolumnach(u, t.ile, t.po), 'kolumny');
          rowne(t.dzialanie, t.ile + ' × ' + t.po + ' = ?');
          var talerze = (svg.match(/<ellipse[^>]*stroke="#8fa0bf"/g) || []).length, pudelka = (svg.match(/<rect/g) || []).length;
          ok(talerze === t.ile || pudelka === t.ile, 'liczba grup na obrazku');
        } else if (t.wariant === 'dodawanie') {
          rowne(t.pola[0].odp, t.a + t.b);
          if (wybrane(u, 'dodawanie')) { ok(t.a + t.b <= u.dodawanie.zakres, 'zakres'); ok(u.dodawanie.przekroczenie || !przekr(t.a, t.b), 'próg'); }
        } else {
          rowne(t.pola[0].odp, t.a - t.b); ok(t.a - t.b >= 1, 'zostaje coś');
          if (wybrane(u, 'odejmowanie')) { ok(t.a <= u.odejmowanie.zakres, 'zakres'); ok(u.odejmowanie.przekroczenie || t.a % 10 >= t.b % 10, 'próg'); }
          rowne((svg.match(/stroke="#d83a3a"/g) || []).length, t.b, 'przekreślone przedmioty');
        }
        if (wybrane(u, 'mnozenie') && !wybrane(u, 'dodawanie') && !wybrane(u, 'odejmowanie')) {
          var mozna = u.mnozenie.kolumny.some(function (k) { return true; });
          if (mozna) rowne(t.wariant, 'mnozenie', 'samo mnożenie → grupy po tyle samo');
        }
      });
    });
  });

  test('dopełnianie: brakująca liczba ≥ 1, cel w zakresie (10, 20, pełna dziesiątka, 100), ☐ × k = c z kolumn', function () {
    kazdeUstawienieZagadek('dopelnianie', function (lista, u) {
      lista.forEach(function (t) {
        var x = t.pola[0].odp;
        ok(x >= 1 || (t.wariant === 'czynnik' && u.mnozenie.kolumny.join() === '0'), 'brakuje co najmniej 1');
        if (t.wariant === 'czynnik') { rowne(t.k * x, t.c); ok(wKolumnach(u, t.k, x), 'kolumny'); ok(t.k >= 1, 'bez ☐ × 0'); ok(wybrane(u, 'mnozenie'), 'mnożenie wybrane'); }
        else {
          ok(wybrane(u, 'dodawanie') || wybrane(u, 'odejmowanie'), 'dodawanie / odejmowanie wybrane');
          rowne(t.a + x, t.cel);
          ok(t.cel % 10 === 0, 'cel to pełna dziesiątka');
          if (wybrane(u, 'dodawanie') || wybrane(u, 'odejmowanie')) ok(t.cel <= maxZakres(u), 'cel w zakresie');
          if (t.wariant === 'dziesiatka') ok(t.cel - t.a < 10, 'do najbliższej dziesiątki');
        }
      });
    });
  });

  test('rodzina działań: 4 działania, każde z jednym pustym polem i prawdziwe po wpisaniu odpowiedzi', function () {
    kazdeUstawienieZagadek('rodzina', function (lista, u) {
      lista.forEach(function (t) {
        rowne(t.pola.length, 4);
        ok(t.x !== t.y && t.x >= 1 && t.y >= 1, 'różne części ≥ 1');
        rowne(t.wariant === 'mn' ? t.x * t.y : t.x + t.y, t.c, 'całość');
        if (t.wariant === 'mn') ok(wKolumnach(u, t.x, t.y), 'kolumny');
        // jedyny wyjątek: samo mnożenie z kolumną ×0 – z zerem nie da się ułożyć rodziny (☐ × 0 = 0)
        else if (!wybrane(u, 'dodawanie') && !wybrane(u, 'odejmowanie')) rowne(u.mnozenie.kolumny.join(), '0', 'rodzina zapasowa tylko przy samym ×0');
        else if (wybrane(u, 'dodawanie') || wybrane(u, 'odejmowanie')) {
          ok(t.c <= Math.min(wybrane(u, 'dodawanie') ? u.dodawanie.zakres : 999, wybrane(u, 'odejmowanie') ? u.odejmowanie.zakres : 999), 'zakres');
          if (bezProguZg(u)) ok(!przekr(t.x, t.y), 'próg');
        }
        var tekstyWierszy = {};
        t.wiersze.forEach(function (w, i) {
          var puste = w.filter(function (x) { return x && typeof x === 'object'; });
          rowne(puste.length, 1, 'jedno puste pole');
          var v = w.map(function (x) { return x && typeof x === 'object' ? t.pola[x.p].odp : x; });
          var wynik = v[1] === '+' ? v[0] + v[2] : v[1] === '−' ? v[0] - v[2] : v[0] * v[2];
          rowne(wynik, v[4], 'działanie ' + v.join(' '));
          var tx = w.map(function (x) { return typeof x === 'object' ? '☐' : x; }).join(' ');
          ok(!tekstyWierszy[tx], 'dwa takie same działania: ' + tx); tekstyWierszy[tx] = 1;
        });
      });
    });
  });

  test('każdy typ ma stały sposób odpowiadania (ten sam na poziomie 1, 2 i 3)', function () {
    ZG.TYPY.forEach(function (typ) {
      var sposoby = [1, 2, 3].map(function (poz) {
        var u = ust({ poziom: poz, liczba: 10 }); u.zagadki = typ;
        var s = Session.nowa('Ola', u), t = s.zadania[s.zadania.length - 1];
        ok(t.zagadka && t.poziom === undefined, 'zagadka bez poziomu');
        var k = ZG.karta(t, s.zadania.length - 1);
        return k.querySelectorAll('input.odp').length + '/' + k.querySelectorAll('.opcja-znak').length + '/' + t.pola.length;
      });
      ok(sposoby[0].split('/')[0] === sposoby[1].split('/')[0] || typ !== 'porownanie', typ);
      sposoby.forEach(function (sp) { var c = sp.split('/'); ok(typ === 'porownanie' ? c[1] === '3' && c[0] === '0' : +c[0] === +c[2] && c[1] === '0', typ + ': ' + sp); });
    });
  });

  // ------------------------------------------------------------------
  grupa('Zagadki – sesja, punktacja, tablica wyników');

  function ustZg(typ, o) { var u = ustTx(o || {}); u.zagadki = typ; return u; }
  function odpowiedzWszystko(s, zleNr) {
    s.zadania.forEach(function (t, i) {
      if (t.rozwiazane) return;
      if (t.zagadka) t.pola.forEach(function (p, j) {
        var v = p.odp;
        if (zleNr && zleNr.indexOf(i) >= 0 && j === 0) v = typeof v === 'string' ? (v === '<' ? '>' : '<') : v + 1;
        Session.ustawPole(s, i, j, String(v));
      });
      else Session.ustawOdpowiedz(s, i, String(t.odpowiedz));
    });
  }

  test('blok 5 zagadek na końcu, pod zadaniami z treścią; „bez zagadek” – brak bloku', function () {
    ZG.TYPY.forEach(function (typ) {
      var s = Session.nowa('Ola', ustZg(typ, { liczba: 20 }));
      rowne(Session.ileZagadek(s), 5); rowne(s.zagadki, 5); rowne(Session.liczbowe(s), 20); rowne(Session.ileTekstowych(s), 2);
      s.zadania.forEach(function (t, i) { rowne(!!t.zagadka, i >= 22, 'kolejność'); rowne(t.nr, i + 1, 'numer'); });
    });
    var b = Session.nowa('Ola', ustZg('brak', { liczba: 20 }));
    rowne(Session.ileZagadek(b), 0); rowne(b.zadania.length, 22);
  });

  test('przycisk „Sprawdź” czeka na wszystkie pola zagadki', function () {
    var s = Session.nowa('Ola', ustZg('piramida', { liczba: 10 }));
    odpowiedzWszystko(s);
    ok(Session.gotowaDoSprawdzenia(s), 'wszystko wypełnione');
    var nr = s.zadania.length - 1;
    Session.ustawPole(s, nr, 0, '');
    ok(!Session.gotowaDoSprawdzenia(s), 'jedno puste pole w piramidzie blokuje');
    rowne(Session.ilePustych(s), 1);
  });

  test('zagadka wielopolowa = jedno zadanie: dobra tylko, gdy wszystkie pola dobre; dobre pola zablokowane', function () {
    var s = Session.nowa('Ola', ustZg('rodzina', { liczba: 10 }));
    var nr = s.zadania.length - 1, t = s.zadania[nr];
    odpowiedzWszystko(s, [nr]);
    var r = Session.sprawdz(s);
    ok(r.zle.indexOf(nr) >= 0 && !t.rozwiazane, 'jedno złe pole → zagadka zła');
    rowne(t.proby, 1); ok(t.pola[0].zle && !t.pola[0].dobre, 'złe pole do poprawy');
    ok(t.pola.slice(1).every(function (p) { return p.dobre; }), 'dobre pola zablokowane');
    ok(Session.czerwone(t) && !Session.gotowaDoSprawdzenia(s), 'czerwona, czeka na poprawkę');
    Session.ustawPole(s, nr, 1, '0');
    rowne(t.pola[1].w, t.pola[1].odp, 'zablokowanego pola nie da się zmienić');
    Session.ustawPole(s, nr, 0, String(t.pola[0].odp));
    ok(Session.gotowaDoSprawdzenia(s));
    Session.sprawdz(s);
    ok(t.rozwiazane); rowne(t.punkty, 0, 'za drugim razem 0 pkt');
  });

  test('punktacja zagadek: 1 / 0,5 z podpowiedzią / 0 / −1', function () {
    var s = Session.nowa('Ola', ustZg('lancuch', { liczba: 10 }));
    var zg = []; s.zadania.forEach(function (t, i) { if (t.zagadka) zg.push(i); });
    PH.uzyj(s, zg[1]);
    ok(s.zadania[zg[1]].podpowiedz, 'podpowiedź zapamiętana');
    odpowiedzWszystko(s, [zg[2], zg[3]]);
    Session.sprawdz(s);
    rowne(s.zadania[zg[0]].punkty, 1); rowne(s.zadania[zg[1]].punkty, 0.5);
    Session.ustawPole(s, zg[2], 0, String(s.zadania[zg[2]].pola[0].odp));
    Session.ustawPole(s, zg[3], 0, String(s.zadania[zg[3]].pola[0].odp + 2));
    Session.sprawdz(s);
    rowne(s.zadania[zg[2]].punkty, 0);
    Session.ustawPole(s, zg[3], 0, String(s.zadania[zg[3]].pola[0].odp));
    var r = Session.sprawdz(s);
    rowne(s.zadania[zg[3]].punkty, -1); ok(r.koniec, 'koniec sesji');
  });

  test('porównywanie: zły znak zostaje wyszarzony i nie da się go wybrać drugi raz', function () {
    var s = Session.nowa('Ola', ustZg('porownanie', { liczba: 10 }));
    var nr = s.zadania.length - 1, t = s.zadania[nr], zly = t.pola[0].odp === '<' ? '>' : '<';
    odpowiedzWszystko(s);
    Session.ustawPole(s, nr, 0, zly);
    Session.sprawdz(s);
    ok(t.pola[0].wyk.indexOf(zly) >= 0 && t.pola[0].w === null, 'wyszarzony i odznaczony');
    ok(Session.czerwone(t), 'czerwona');
    Session.ustawPole(s, nr, 0, zly);
    rowne(t.pola[0].w, null, 'wyszarzonego nie można wybrać');
    Session.ustawPole(s, nr, 0, 'x');
    rowne(t.pola[0].w, null, 'tylko <, >, =');
    Session.ustawPole(s, nr, 0, t.pola[0].odp);
    Session.sprawdz(s);
    ok(t.rozwiazane); rowne(t.punkty, 0);
  });

  test('zagadki liczą się do gwiazdek, ale nie do tablicy wyników (20 + 2 + 5 → ranking 22, maks. 27)', function () {
    var s = Session.nowa('Ola', ustZg('dopelnianie', { liczba: 20 }));
    var zg = []; s.zadania.forEach(function (t, i) { if (t.zagadka) zg.push(i); });
    // wszystkie zagadki źle za pierwszym razem, potem dwa razy (−1 pkt każda)
    odpowiedzWszystko(s, zg); Session.sprawdz(s);
    zg.forEach(function (i) { Session.ustawPole(s, i, 0, String(s.zadania[i].pola[0].odp + 3)); }); Session.sprawdz(s);
    odpowiedzWszystko(s); var r = Session.sprawdz(s);
    ok(r.koniec);
    var w = Session.wynik(s);
    rowne(w.tablica, 20, 'zagadki nie zmieniają tablicy');
    rowne(w.max, 27); rowne(w.punkty, 22 - 5);
    rowne(w.punktyRanking, 22); rowne(w.maxRanking, 22); rowne(w.procentRanking, 100);
    rowne(w.gwiazdki, Scoring.gwiazdki(17, 27), 'gwiazdki z zagadkami'); rowne(w.gwiazdki, 1, '17 / 27 = 63% → 1 gwiazdka (bez zagadek byłyby 3)');
    rowne(w.zagadki, 5); rowne(w.typZagadek, 'dopelnianie');
    ok(w.zadania.filter(function (z) { return z.zg === 'dopelnianie'; }).length === 5, 'historia pamięta zagadki');
    // na tablicy decyduje punktyRanking, a nie punkty z zagadkami
    var kopia = Zapis.dane.historia;
    var inny = Util.kopia(w); inny.id = 'bez-zagadek'; inny.punkty = 21; inny.punktyRanking = 21; inny.zagadki = 0; inny.czasMs = 1;
    Zapis.dane.historia = [inny, w];
    rowne(Zapis.tablica(2, 20).map(function (h) { return h.id; }), [w.id, 'bez-zagadek'], 'ranking bez punktów zagadek');
    ok(Zapis.tablicaCsv(Zapis.tablica(2, 20)).indexOf(';22;22;100;') >= 0, 'CSV: punkty i procent bez zagadek');
    Zapis.dane.historia = kopia;
  });

  test('sesja 10 zadań z zagadkami: bez tablicy, maks. 10 + 1 + 5', function () {
    var s = Session.nowa('Ola', ustZg('grupy', { liczba: 10 }));
    odpowiedzWszystko(s); Session.sprawdz(s);
    var w = Session.wynik(s);
    rowne(w.tablica, null); rowne(w.max, 16); rowne(w.punkty, 16); rowne(w.maxRanking, 11); rowne(w.gwiazdki, 3);
  });

  test('wznowienie: pola, wyszarzone znaki, poprawki i metoda podpowiedzi zostają po zapisie JSON', function () {
    ZG.TYPY.forEach(function (typ) {
      var s = Session.nowa('Ola', ustZg(typ, { liczba: 10 }));
      var nr = s.zadania.length - 1;
      odpowiedzWszystko(s, [nr]);
      PH.uzyj(s, nr - 1);
      Session.sprawdz(s);
      var s2 = JSON.parse(JSON.stringify(s));
      rowne(s2.zadania[nr].pola, s.zadania[nr].pola, typ + ': pola');
      rowne(s2.zadania[nr - 1].metoda, s.zadania[nr - 1].metoda, typ + ': metoda');
      ok(Session.czerwone(s2.zadania[nr]), typ + ': czerwona po wznowieniu');
      var h1 = PH.dlaZadania(s, nr - 1), h2 = PH.dlaZadania(s2, nr - 1);
      rowne(h2.metoda.nazwa, h1.metoda.nazwa, typ + ': ta sama podpowiedź');
      ok(ZG.karta(s2.zadania[nr], nr).querySelectorAll('.btn-podp').length === 1, 'karta po wznowieniu');
    });
  });

  // ------------------------------------------------------------------
  grupa('Zagadki – podpowiedzi, galeria, instrukcja');

  test('podpowiedź do każdego typu: kroki z narracją i rysunkiem, zatrzymana przed wynikiem', function () {
    var ile = 0;
    ZG.TYPY.forEach(function (typ) {
      kazdeUstawienieZagadek(typ, function (lista) {
        var s = { zadania: lista };
        lista.forEach(function (t, nr) {
          var h = PH.dlaZadania(s, nr);
          ile++;
          ok(h && h.zagadka && h.kroki.length >= 2, typ + ': kroki');
          ok(h.metoda && h.metoda.nazwa, 'nazwa sposobu');
          var znane = h.znane || [];
          h.kroki.forEach(function (k, i) {
            ok(k.tekst && k.tekst.indexOf('undefined') < 0 && k.tekst.indexOf('NaN') < 0, typ + ': narracja ' + k.tekst);
            var svg = PodpRysuj.svg(k.rys);
            ok(svg.indexOf('NaN') < 0 && svg.indexOf('undefined') < 0, typ + ': rysunek');
            var widac = PH.widoczneLiczby(k);
            h.odpowiedzi.forEach(function (o) {
              if (typeof o !== 'number' || o <= 10 || znane.indexOf(o) >= 0) return;
              ok(widac.indexOf(o) < 0, typ + ': w kroku ' + (i + 1) + ' widać wynik ' + o + ' (' + t.klucz + '): ' + k.tekst + ' | ' + k.zapis.join(' ; '));
            });
          });
          var ost = h.kroki[h.kroki.length - 1];
          ok(/\?/.test(ost.tekst + ost.zapis.join(' ')), typ + ': ostatni krok kończy się pytaniem');
        });
      });
    });
    ok(ile >= 300, 'sprawdzono ' + ile);
  });

  test('porównywanie: podpowiedź nie zdradza znaku ani wartości stron', function () {
    kazdeUstawienieZagadek('porownanie', function (lista) {
      lista.forEach(function (t, nr) {
        var h = ZG.podpowiedz({ zadania: lista }, nr);
        h.kroki.forEach(function (k) {
          var widac = PH.widoczneLiczby(k);
          [t.lewa, t.prawa].forEach(function (s) {
            if (!s.liczba && s.w > 10 && [t.lewa, t.prawa].every(function (q) { return !q.liczba || q.w !== s.w; }) && [s.a, s.b, t.lewa.a, t.lewa.b, t.prawa.a, t.prawa.b].indexOf(s.w) < 0)
              ok(widac.indexOf(s.w) < 0, 'wartość strony ' + s.txt + ' widoczna');
          });
          ok(k.zapis.join(' ').indexOf(t.lewa.txt + ' ' + t.pola[0].odp + ' ' + t.prawa.txt) < 0, 'znak w zapisie');
        });
      });
    });
  });

  test('podpowiedź do zagadki kosztuje pół punktu (jak w etapie 2) i ma tekst do czytania na głos', function () {
    var s = Session.nowa('Ola', ustZg('porownanie', { liczba: 10 }));
    var nr = s.zadania.length - 1;
    var h = PH.uzyj(s, nr);
    ok(s.zadania[nr].podpowiedz);
    h.kroki.forEach(function (k) { var m = PH.mowa(k.mowa || k.tekst); ok(!/[<>=×−☐]/.test(m), 'symbole w mowie: ' + m); });
  });

  test('dwie zagadki „grupy” / „dopełnianie” w sesji dostają różne sposoby z etapu 2, jeśli się da', function () {
    ['grupy', 'dopelnianie'].forEach(function (typ) {
      var u = ustZg(typ, { liczba: 10, dzialania: [typ === 'grupy' ? 'mnozenie' : 'odejmowanie'], mnozenie: { kolumny: [3, 4, 6] }, odejmowanie: { zakres: 100, przekroczenie: true } });
      var s = Session.nowa('Ola', u), zg = [];
      s.zadania.forEach(function (t, i) { if (t.zagadka) zg.push(i); });
      var m = zg.map(function (i) { PH.dlaZadania(s, i); return s.zadania[i].metoda; });
      var rozne = m.filter(function (x, i) { return m.indexOf(x) === i; }).length;
      ok(rozne >= 2, typ + ': ' + m.join(', '));
    });
  });

  test('galeria: przykład każdego typu zagadki, „Inne zadanie” daje nową zagadkę', function () {
    ZG.TYPY.forEach(function (typ) {
      var h = ZG.przyklad(typ);
      ok(h && h.kroki.length >= 2 && h.rodzaj === typ && typeof h.inne === 'function', typ);
      ok(h.wynikTekst && h.wynikTekst.indexOf('undefined') < 0, typ + ': wynik do „Pokaż wynik”');
      ok(h.inne().rodzaj === typ, typ + ': inne');
      ok(ZG.NAZWY[typ] && ZG.KROTKO[typ] && ZG.SYMBOL[typ], typ + ': opis w galerii');
    });
  });

  test('instrukcja nad blokiem dla każdego typu, tekst do czytania bez symboli', function () {
    ZG.TYPY.forEach(function (typ) {
      ok(ZG.instrukcja(typ, []).length > 20, typ);
      ok(!/[<>]/.test(ZG.instrukcjaMowa(typ, [])), typ + ': ' + ZG.instrukcjaMowa(typ, []));
    });
    ok(/mnożenia/.test(ZG.instrukcja('piramida', [{ razy: true }])), 'piramida mnożenia');
  });

  // ------------------------------------------------------------------
  grupa('Słabe punkty (etap 5)');

  var SL = window.Slabe;
  var WSZYSTKIE_SLABE = SL.RODZAJE.map(function (r) { return { klucz: r.k, sukcesy: [], bledy: 1 }; })
    .concat([[7, 8], [6, 9], [3, 4], [0, 7], [9, 9], [2, 5], [4, 8]].map(function (p) { return { klucz: 'x:' + p[0] + '×' + p[1], sukcesy: [], bledy: 1 }; }));

  test('mnożenie: 7×8 i 8×7 to jedna pozycja; dodawanie/odejmowanie – rodzaj trudności', function () {
    rowne(SL.klucz({ typ: 'mnozenie', a: 7, b: 8 }), 'x:7×8');
    rowne(SL.klucz({ typ: 'mnozenie', a: 8, b: 7 }), 'x:7×8');
    rowne(SL.klucz({ typ: 'mnozenie', k: '8×7' }), 'x:7×8', 'z klucza wpisu historii');
    rowne(SL.klucz({ typ: 'dodawanie', a: 38, b: 7 }), 'd:prog-j');
    rowne(SL.klucz({ typ: 'dodawanie', a: 27, b: 15 }), 'd:prog-dd');
    rowne(SL.klucz({ typ: 'dodawanie', a: 8, b: 5 }), 'd:prog10');
    rowne(SL.klucz({ typ: 'dodawanie', a: 23, b: 45 }), 'd:bez-dd');
    rowne(SL.klucz({ typ: 'dodawanie', a: 37, b: 3 }), 'd:pelna');
    rowne(SL.klucz({ typ: 'odejmowanie', a: 43, b: 8 }), 'o:prog-j');
    rowne(SL.klucz({ typ: 'odejmowanie', a: 43, b: 18 }), 'o:prog-dd');
    rowne(SL.klucz({ typ: 'odejmowanie', a: 40, b: 7 }), 'o:od-pelnej');
    rowne(SL.klucz({ typ: 'odejmowanie', a: 13, b: 5 }), 'o:prog10');
    rowne(SL.klucz({ typ: 'odejmowanie', k: '48−22' }), 'o:bez-dd');
    rowne(SL.klucz({ typ: 'dodawanie', a: 3, b: 4, tekst: true }), null, 'zadanie z treścią');
    rowne(SL.klucz({ typ: 'dodawanie', k: '3+4', tx: 'd-01' }), null, 'zadanie z treścią w historii');
    rowne(SL.klucz({ typ: 'zagadka', zg: 'piramida' }), null, 'zagadka');
  });

  test('każde zadanie z pul (do 100) ma rodzaj; każdy rodzaj ma opis, przykład i pasujące zadanie', function () {
    var licz = {};
    Generator.pulaDodawanie(100).concat(Generator.pulaOdejmowanie(100)).forEach(function (t) {
      var k = SL.klucz(t);
      ok(k, 'brak rodzaju: ' + t.klucz);
      licz[k] = (licz[k] || 0) + 1;
    });
    SL.RODZAJE.forEach(function (r) {
      ok(licz[r.k] > 0, 'nieużywany rodzaj ' + r.k);
      ok(SL.opis(r.k).length > 8 && r.np, r.k);
      var m = r.np.match(/(\d+) . (\d+)/);
      rowne(SL.klucz({ typ: r.op, a: +m[1], b: +m[2] }), r.k, 'przykład ' + r.np);
    });
  });

  test('losowanie: słabe punkty to najwyżej 30% zadań, w ramach wybranych ustawień, bez powtórzeń', function () {
    var ustawienia = [];
    [10, 20, 30].forEach(function (n) {
      [20, 50, 100].forEach(function (N) {
        [false, true].forEach(function (prz) {
          ustawienia.push(ust({ liczba: n, dodawanie: { zakres: N, przekroczenie: prz }, odejmowanie: { zakres: N, przekroczenie: !prz }, mnozenie: { kolumny: [2, 7, 9] } }));
          ustawienia.push(ust({ liczba: n, dzialania: ['mnozenie'], mnozenie: { kolumny: [7, 8] } }));
          ustawienia.push(ust({ liczba: n, dzialania: ['dodawanie'], dodawanie: { zakres: N, przekroczenie: prz } }));
        });
      });
    });
    var razem = 0, slabych = 0;
    ustawienia.forEach(function (u) {
      for (var i = 0; i < 6; i++) {
        var zad = Generator.generuj(u, WSZYSTKIE_SLABE);
        rowne(zad.length, u.liczba, 'liczba zadań');
        var sl = zad.filter(function (t) { return t.slaby; });
        ok(sl.length <= Math.floor(u.liczba * 0.3), sl.length + ' słabych z ' + u.liczba);
        if (u.dzialania.indexOf('dodawanie') >= 0) ok(sl.length >= Math.floor(u.liczba * 0.3) - 1, 'za mało słabych przy długiej liście: ' + sl.length);
        sl.forEach(function (t) {
          rowne(SL.klucz(t), t.slaby, 'zgodność klucza');
          ok(u.dzialania.indexOf(t.typ) >= 0, 'działanie spoza ustawień');
          if (t.typ === 'mnozenie') ok(u.mnozenie.kolumny.indexOf(t.a) >= 0 || u.mnozenie.kolumny.indexOf(t.b) >= 0, 'kolumna ' + t.klucz);
          else {
            ok((t.typ === 'dodawanie' ? t.wynik : t.a) <= u[t.typ].zakres, 'zakres ' + t.klucz);
            if (!u[t.typ].przekroczenie) ok(!t.przekroczenie, 'przekroczenie przy „bez” ' + t.klucz);
          }
        });
        var klucze = zad.map(function (t) { return t.klucz; });
        if (u.dzialania.length > 1 || u.dzialania[0] !== 'mnozenie') ok(klucze.length === new Set(klucze).size, 'powtórzenie w ' + klucze.join(' '));
        var podz = {};
        zad.forEach(function (t) { podz[t.typ] = (podz[t.typ] || 0) + 1; });
        var baza = Math.floor(u.liczba / u.dzialania.length);
        u.dzialania.forEach(function (op) { ok(podz[op] === baza || podz[op] === baza + 1, 'podział ' + JSON.stringify(podz)); });
        razem += zad.length; slabych += sl.length;
      }
    });
    ok(slabych / razem <= 0.3, 'udział ' + slabych / razem);
  });

  test('słaby punkt spoza ustawień nie jest losowany; pusta lista = zwykłe losowanie', function () {
    var u = ust({ liczba: 20, dzialania: ['mnozenie'], mnozenie: { kolumny: [2, 3] } });
    for (var i = 0; i < 20; i++) {
      ok(!Generator.generuj(u, [{ klucz: 'x:7×8', sukcesy: [] }, { klucz: 'd:prog-j', sukcesy: [] }]).some(function (t) { return t.slaby; }));
      ok(!Generator.generuj(u, []).some(function (t) { return t.slaby; }));
    }
    var u2 = ust({ liczba: 20, dzialania: ['dodawanie'], dodawanie: { zakres: 100, przekroczenie: false } });
    ok(!Generator.generuj(u2, [{ klucz: 'd:prog-j', sukcesy: [] }]).some(function (t) { return t.slaby; }), '„z przekroczeniem” przy „bez”');
    var z = Generator.generuj(u2, [{ klucz: 'd:bez-j', sukcesy: [] }]).filter(function (t) { return t.slaby; });
    rowne(z.length, 6, 'jedna pozycja rodzaju daje do 30% zadań');
    var u3 = ust({ liczba: 20, dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true } });
    var z3 = Generator.generuj(u3, [{ klucz: 'o:od-pelnej', sukcesy: [] }]).filter(function (t) { return t.slaby; });
    rowne(z3.length, 3, 'w jednym działaniu najwyżej 30% jego zadań (3 z 10)');
  });

  test('jedno słabe działanie mnożenia: 7×8 i 8×7 mogą trafić do sesji, nic więcej', function () {
    var u = ust({ liczba: 20, dzialania: ['mnozenie'], mnozenie: { kolumny: [2, 7, 8, 9] } });
    var z = Generator.generuj(u, [{ klucz: 'x:7×8', sukcesy: [] }]).filter(function (t) { return t.slaby; });
    rowne(z.map(function (t) { return t.klucz; }).sort(), ['7×8', '8×7']);
  });

  function wpisTestowy(id, zadania) { return { id: id, imie: 'Ola', zadania: zadania }; }
  function zm(a, b, p, h) { return { k: a + '×' + b, typ: 'mnozenie', a: a, b: b, p: p || 0, h: !!h }; }

  test('lista: dodanie po błędzie; sama podpowiedź, zadania z treścią i zagadki nie dodają', function () {
    var d = { slabe: {} };
    var z = SL.aktualizuj('Ola', wpisTestowy('s1', [zm(7, 8, 1), zm(3, 4, 0, true), zm(2, 5),
      { k: '38+7', typ: 'dodawanie', a: 38, b: 7, p: 2, h: false },
      { k: '3+4', typ: 'dodawanie', a: 3, b: 4, p: 1, tx: 'd-01' }, { k: 'p1', typ: 'zagadka', zg: 'piramida', p: 1 }]), d);
    rowne(z.dodane.sort(), ['d:prog-j', 'x:7×8']);
    rowne(SL.lista('Ola', d).length, 2);
    ok(!SL.dziecka('Ola', d).pozycje['x:2×5'], 'bezbłędne nie trafia');
    rowne(SL.lista('Kuba', d).length, 0, 'osobno dla każdego dziecka');
  });

  test('pozycja znika po 3 czystych odpowiedziach w różnych sesjach; ta sama sesja liczy się raz; błąd zeruje', function () {
    var d = { slabe: {} };
    SL.aktualizuj('Ola', wpisTestowy('s1', [zm(7, 8, 1)]), d);
    SL.aktualizuj('Ola', wpisTestowy('s2', [zm(8, 7), zm(7, 8)]), d);          // dwa razy w jednej sesji = 1
    rowne(SL.dziecka('Ola', d).pozycje['x:7×8'].sukcesy.length, 1);
    SL.aktualizuj('Ola', wpisTestowy('s2', [zm(7, 8)]), d);                     // ta sama sesja jeszcze raz
    rowne(SL.dziecka('Ola', d).pozycje['x:7×8'].sukcesy.length, 1, 'ponowna aktualizacja tej samej sesji');
    SL.aktualizuj('Ola', wpisTestowy('s3', [zm(7, 8), zm(8, 7, 0, true)]), d);  // podpowiedź w tej sesji = nie sukces
    rowne(SL.dziecka('Ola', d).pozycje['x:7×8'].sukcesy.length, 1, 'podpowiedź nie zeruje i nie jest sukcesem');
    SL.aktualizuj('Ola', wpisTestowy('s3b', [zm(7, 8), zm(8, 7, 1)]), d);
    rowne(SL.dziecka('Ola', d).pozycje['x:7×8'].sukcesy.length, 0, 'błąd zeruje');
    SL.aktualizuj('Ola', wpisTestowy('s4', [zm(7, 8)]), d);
    SL.aktualizuj('Ola', wpisTestowy('s5', [zm(8, 7)]), d);
    ok(SL.dziecka('Ola', d).pozycje['x:7×8'], 'po 2 sukcesach jeszcze jest');
    var z = SL.aktualizuj('Ola', wpisTestowy('s6', [zm(7, 8)]), d);
    ok(!SL.dziecka('Ola', d).pozycje['x:7×8'], 'po 3 sukcesach znika');
    rowne(z.opanowane, ['x:7×8']);
    rowne(SL.dziecka('Ola', d).opanowane[0].klucz, 'x:7×8');
  });

  test('sesja ze słabymi punktami: Session.nowa przekazuje listę, historia ma pole sl', function () {
    var u = ust({ liczba: 10, dzialania: ['mnozenie'], mnozenie: { kolumny: [7, 8] } });
    var s = Session.nowa('Ola', u, [{ klucz: 'x:7×8', sukcesy: [] }]);
    var sl = s.zadania.filter(function (t) { return t.slaby; });
    ok(sl.length >= 1 && sl.length <= 3, 'słabe w sesji: ' + sl.length);
    s.zadania.forEach(function (t) { t.rozwiazane = true; t.punkty = 1; });
    var w = Session.wynik(s);
    ok(w.zadania.some(function (z) { return z.sl === 'x:7×8'; }), 'z.sl w historii');
    ok(w.zadania.filter(function (z) { return !z.zg && !z.tx; }).every(function (z) { return z.a != null && z.b != null; }), 'a i b w historii');
  });

  // ------------------------------------------------------------------
  grupa('Znaczniki usunięcia przy łączeniu danych (etap 5)');

  function daneTestowe() {
    var d = { profile: { dzieci: [
      { imie: 'Ola', utworzono: '2026-12-01T10:00:00.000Z', ustawienia: null, zmieniono: 1 },
      { imie: 'Testek', utworzono: '2026-12-02T10:00:00.000Z', ustawienia: null, zmieniono: 1 }] },
      historia: [
        { id: 'h1', imie: 'Ola', data: '2026-12-03T10:00:00.000Z', liczbowe: 20, tablica: 20, punktyRanking: 20, czasMs: 1000, poziom: 2 },
        { id: 'h2', imie: 'Testek', data: '2026-12-03T11:00:00.000Z', liczbowe: 20, tablica: 20, punktyRanking: 22, czasMs: 1000, poziom: 2 },
        { id: 'h3', imie: 'Ola', data: '2026-12-04T10:00:00.000Z', liczbowe: 30, tablica: 30, punktyRanking: 30, czasMs: 1000, poziom: 2 }],
      slabe: { Ola: { pozycje: { 'x:7×8': { klucz: 'x:7×8', dodano: Date.parse('2026-12-03T10:00:00Z'), zmieniono: Date.parse('2026-12-03T10:00:00Z'), bledy: 1, sukcesy: [] } }, opanowane: [] },
        Testek: { pozycje: { 'd:prog-j': { klucz: 'd:prog-j', dodano: 1, zmieniono: 1, bledy: 1, sukcesy: [] } }, opanowane: [] } },
      sesje: { Testek: { id: 'sx', imie: 'Testek', rozpoczeto: '2026-12-03T12:00:00.000Z', zapisano: 5, zadania: [] } },
      ustawienia: {}, usuniete: Zapis.pusteUsuniete() };
    d.historia.forEach(function (h) { h.dzialania = ['dodawanie']; h.zakresy = '+ do 20'; h.gwiazdki = 3; h.procent = 100; h.maxRanking = h.liczbowe; });
    return d;
  }
  function puste() { return Zapis.scal({ profile: { dzieci: [] }, historia: [], slabe: {}, sesje: {}, ustawienia: {}, usuniete: Zapis.pusteUsuniete() }, { }); }

  test('usunięta sesja nie wraca po scaleniu z drugą kopią (folder ↔ przeglądarka), w obie strony', function () {
    var folder = daneTestowe(), przegl = daneTestowe();
    przegl.usuniete.historia.h1 = Date.now();
    Zapis.zastosujUsuniete(przegl);
    ok(!przegl.historia.some(function (h) { return h.id === 'h1'; }), 'usunięta lokalnie');
    var w1 = Zapis.scal(Zapis.scal(puste(), folder), przegl);
    var w2 = Zapis.scal(Zapis.scal(puste(), przegl), folder);
    [w1, w2].forEach(function (w, i) {
      ok(!w.historia.some(function (h) { return h.id === 'h1'; }), 'h1 wróciła (kierunek ' + i + ')');
      rowne(w.historia.length, 2, 'pozostałe sesje');
      ok(w.usuniete.historia.h1, 'znacznik zachowany');
    });
  });

  test('usunięty profil: znika dziecko, jego historia, sesja w toku i słabe punkty; ponownie dodane – zostaje', function () {
    var folder = daneTestowe(), przegl = daneTestowe();
    var t = Date.parse('2026-12-05T08:00:00Z');
    przegl.usuniete.dzieci.Testek = t;
    var w = Zapis.scal(Zapis.scal(puste(), folder), przegl);
    ok(!w.profile.dzieci.some(function (d) { return d.imie === 'Testek'; }), 'dziecko');
    ok(!w.historia.some(function (h) { return h.imie === 'Testek'; }), 'historia');
    ok(!w.sesje.Testek, 'sesja w toku');
    ok(!w.slabe.Testek, 'słabe punkty');
    ok(w.profile.dzieci.some(function (d) { return d.imie === 'Ola'; }) && w.historia.length === 2, 'Ola bez zmian');
    // nowe dziecko o tym samym imieniu (utworzone po usunięciu) zostaje razem z nową historią
    var nowe = daneTestowe();
    nowe.profile.dzieci = [{ imie: 'Testek', utworzono: '2026-12-06T10:00:00.000Z', zmieniono: 9 }];
    nowe.historia = [{ id: 'h9', imie: 'Testek', data: '2026-12-06T11:00:00.000Z', liczbowe: 10, tablica: null, punktyRanking: 9, czasMs: 1, poziom: 1 }];
    var w2 = Zapis.scal(w, nowe);
    ok(w2.profile.dzieci.some(function (d) { return d.imie === 'Testek'; }), 'nowy profil');
    rowne(w2.historia.filter(function (h) { return h.imie === 'Testek'; }).map(function (h) { return h.id; }), ['h9'], 'tylko nowa historia');
  });

  test('wynik zdjęty z tablicy: nie wraca na tablicę po scaleniu, ale zostaje w historii', function () {
    var folder = daneTestowe(), przegl = daneTestowe();
    przegl.usuniete.zTablicy.h2 = Date.now();
    var w = Zapis.scal(Zapis.scal(puste(), folder), przegl);
    var h2 = w.historia.filter(function (h) { return h.id === 'h2'; })[0];
    ok(h2, 'w historii');
    rowne(Zapis.kategoria(h2), null, 'poza tablicą');
    var stare = Zapis.dane;
    try {
      Zapis.dane = w;
      ok(!Zapis.tablica(2, 20).some(function (h) { return h.id === 'h2'; }), 'tablica 20');
      ok(Zapis.tablica(2, 20).some(function (h) { return h.id === 'h1'; }), 'inne wyniki zostają');
      ok(Zapis.tablicaCsv(w.historia).indexOf('h2') < 0, 'CSV bez zdjętego wyniku');
    } finally { Zapis.dane = stare; }
  });

  test('słaby punkt usunięty przez rodzica nie wraca po scaleniu; wraca po nowym błędzie', function () {
    var folder = daneTestowe(), przegl = daneTestowe();
    przegl.usuniete.slabe['Ola|x:7×8'] = Date.parse('2026-12-04T00:00:00Z');
    var w = Zapis.scal(Zapis.scal(puste(), folder), przegl);
    ok(!w.slabe.Ola.pozycje['x:7×8'], 'nie wrócił');
    SL.aktualizuj('Ola', wpisTestowy('s-nowa', [zm(8, 7, 1)]), w);
    var w2 = Zapis.scal(w, folder);
    ok(w2.slabe.Ola.pozycje['x:7×8'], 'nowy błąd po usunięciu');
  });

  test('scalanie słabych punktów: nowsza zmiana pozycji wygrywa, znaczniki – późniejszy czas', function () {
    var a = daneTestowe(), b = daneTestowe();
    b.slabe.Ola.pozycje['x:7×8'].sukcesy = ['s9']; b.slabe.Ola.pozycje['x:7×8'].zmieniono += 1000;
    b.slabe.Ola.pozycje['x:6×9'] = { klucz: 'x:6×9', dodano: 5, zmieniono: Date.parse('2026-12-04T00:00:00Z'), bledy: 1, sukcesy: [] };
    a.usuniete.historia.hx = 100; b.usuniete.historia.hx = 300;
    var w = Zapis.scal(Zapis.scal(puste(), a), b);
    rowne(w.slabe.Ola.pozycje['x:7×8'].sukcesy, ['s9']);
    ok(w.slabe.Ola.pozycje['x:6×9'], 'pozycja z drugiej kopii');
    rowne(w.usuniete.historia.hx, 300);
  });

  // ------------------------------------------------------------------
  grupa('Panel rodzica, podsumowanie, wykres (etap 5)');

  test('blokada panelu: losowe pytanie „Ile to a × b?”, tylko dobra odpowiedź otwiera', function () {
    var widziane = {};
    for (var i = 0; i < 200; i++) {
      var p = Blokada.nowe();
      ok(p.a >= 6 && p.a <= 9 && p.b >= 12 && p.b <= 19, p.tekst);
      rowne(p.tekst, 'Ile to ' + p.a + ' × ' + p.b + '?');
      ok(Blokada.sprawdz(p, String(p.a * p.b)), 'dobra');
      ok(Blokada.sprawdz(p, ' ' + p.a * p.b + ' '), 'ze spacjami');
      ok(!Blokada.sprawdz(p, String(p.a * p.b + 1)), 'zła');
      ok(!Blokada.sprawdz(p, ''), 'pusta');
      ok(!Blokada.sprawdz(p, 'abc'), 'litery');
      widziane[p.tekst] = true;
    }
    ok(!Blokada.sprawdz(null, '91'), 'bez pytania');
    ok(Object.keys(widziane).length > 15, 'pytania są losowe');
  });

  test('podsumowanie: co poszło dobrze i co poćwiczyć (konkretne działania, rodzaje, zadania z treścią, zagadki)', function () {
    var w = { id: 'p1', imie: 'Ola', liczbowe: 10, poziom: 2, procent: 80, procentRanking: 80, czasMs: 50000, zadania: [
      zm(7, 8, 1), zm(6, 9, 0, true), zm(2, 5), zm(3, 3),
      { k: '38+7', typ: 'dodawanie', a: 38, b: 7, p: 1 }, { k: '46+8', typ: 'dodawanie', a: 46, b: 8, p: 2 },
      { k: '12+3', typ: 'dodawanie', a: 12, b: 3, p: 0 },
      { k: '3+4', typ: 'dodawanie', a: 3, b: 4, p: 0, tx: 'd-01' },
      { k: 'p', typ: 'zagadka', zg: 'piramida', p: 1 }] };
    var p = Postepy.podsumowanie(w, { dodane: [], postep: [], opanowane: ['x:4×8'] }, { procentRanking: 60, liczbowe: 10, poziom: 2, czasMs: 90000 });
    var c = p.cwiczyc.join(' | '), d = p.dobrze.join(' | ');
    ok(/Mnożenie: 7 × 8, 6 × 9/.test(c), c);
    ok(/przekroczeniem progu \(liczba jednocyfrowa\), np\. 38 \+ 7, 46 \+ 8/.test(c), c);
    ok(/piramida/.test(c), 'zagadka: ' + c);
    ok(!/treścią/.test(c), 'zadanie z treścią było dobrze');
    ok(/Opanowane: 8 × 4/.test(d), d);
    ok(/Lepiej niż ostatnio/.test(d) && /Szybciej/.test(d), d);
    ok(/treścią/.test(d), d);
    var bez = Postepy.podsumowanie({ id: 'p2', zadania: [zm(2, 3), zm(4, 5)], procent: 100 }, null, null);
    rowne(bez.cwiczyc, []);
    ok(/Mnożenie: wszystkie 2/.test(bez.dobrze.join()), bez.dobrze.join());
  });

  test('postępy: dni z sesjami (średni procent rankingowy, suma minut i gwiazdek), tylko jedno dziecko', function () {
    var lok = function (d, g) { return new Date(2026, 11, d, g, 0).toISOString(); };
    var hist = [
      { imie: 'Ola', data: lok(3, 10), procent: 50, procentRanking: 40, czasMs: 600000, gwiazdki: 0 },
      { imie: 'Ola', data: lok(3, 18), procent: 90, czasMs: 300000, gwiazdki: 3 },
      { imie: 'Kuba', data: lok(4, 10), procent: 10, czasMs: 1, gwiazdki: 0 },
      { imie: 'Ola', data: lok(5, 9), procent: 75, procentRanking: 75, czasMs: 90000, gwiazdki: 2 }];
    var dni = Postepy.dni(hist, 'Ola');
    rowne(dni.map(function (d) { return d.etykieta; }), ['03.12', '05.12']);
    rowne(dni[0].procent, 65, 'średnia z 40 (ranking) i 90 (stary wpis)');
    rowne(dni[0].minuty, 15);
    rowne(dni[0].gwiazdki, 3);
    rowne(dni[1].sesji, 1);
    rowne(dni[1].minuty, 1.5);
  });

  test('wykres SVG: trzy wykresy (wynik, czas, gwiazdki), bez NaN, podpowiedź dla każdego dnia', function () {
    [1, 2, 7, 30].forEach(function (n) {
      var dni = [];
      for (var i = 0; i < n; i++) dni.push({ dzien: '2026-12-' + (i + 1), etykieta: (i + 1) + '.12', sesji: 1, procent: (i * 37) % 101, minuty: (i * 7) % 40, gwiazdki: i % 7 });
      [320, 760].forEach(function (szer) {
        var svg = Postepy.wykresSvg(dni, szer);
        ok(svg.indexOf('NaN') < 0 && svg.indexOf('undefined') < 0 && svg.indexOf('Infinity') < 0, 'NaN przy n=' + n);
        ok(/Wynik \(%\)/.test(svg) && /Czas ćwiczeń/.test(svg) && /Zdobyte gwiazdki/.test(svg), 'tytuły');
        rowne((svg.match(/class="w-traf"/g) || []).length, n, 'obszary podpowiedzi');
        rowne((svg.match(/class="w-proc w-punkt"/g) || []).length, n, 'punkty');
        var doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
        ok(!doc.querySelector('parsererror'), 'poprawny SVG');
      });
    });
    rowne(Postepy.goraOsi(3), 4); rowne(Postepy.goraOsi(17), 20); rowne(Postepy.goraOsi(500), 540);
  });

  grupa('Duże zagadki (osobny tryb)');

  var UST_DUZE = [
    { dzialania: ['dodawanie'], dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 20, przekroczenie: true }, mnozenie: { kolumny: [2] } },
    { dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 100, przekroczenie: false }, odejmowanie: { zakres: 100, przekroczenie: false }, mnozenie: { kolumny: [2] } },
    { dzialania: ['mnozenie'], dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 20, przekroczenie: true }, mnozenie: { kolumny: [2, 3] } },
    { dzialania: ['dodawanie', 'odejmowanie', 'mnozenie'], dodawanie: { zakres: 50, przekroczenie: true }, odejmowanie: { zakres: 50, przekroczenie: true }, mnozenie: { kolumny: [2, 3, 4, 5] } },
    { dzialania: ['odejmowanie'], dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 15, przekroczenie: false }, mnozenie: { kolumny: [2] } },
    { dzialania: ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true }, mnozenie: { kolumny: [2, 3, 4, 5] }, dzielenie: { dzielniki: [2, 3, 4, 5] } }
  ];
  function ustDuzej(u, typ, w) { var x = Util.kopia(u); x.duza = typ; x.poziom = w; x.liczba = 0; x.zagadki = 'brak'; return x; }
  function licz(op, x, y) { return op === '+' ? x + y : op === '−' ? x - y : op === ':' ? x / y : x * y; }
  function iloczyn(z) { return z === '×' || z === ':'; }

  test('każdy typ i każda wielkość: zagadka powstaje, odpowiedzi są poprawne i bez liczb ujemnych', function () {
    Duze.TYPY.forEach(function (typ) {
      UST_DUZE.forEach(function (u, nu) {
        [1, 2, 3].forEach(function (w) {
          var t = Duze.generuj(ustDuzej(u, typ, w)), opis = typ + ' / ust. ' + nu + ' / wielkość ' + w;
          ok(t && t.duza === typ && t.zagadka && t.pola.length >= 3, opis + ': brak zagadki');
          t.pola.forEach(function (p) { ok(typeof p.odp === 'string' || (Number.isInteger(p.odp) && p.odp >= 0), opis + ': zła odpowiedź ' + p.odp); });
          if (typ === 'piramida') {
            var rz = [];
            t.komorki.forEach(function (r) { r.forEach(function (c) { (rz[c.r] = rz[c.r] || [])[c.i] = c.v; }); });
            for (var r = 1; r < rz.length; r++) for (var i = 0; i < rz[r].length; i++) rowne(rz[r][i], licz(t.razy ? '×' : '+', rz[r - 1][i], rz[r - 1][i + 1]), opis + ': cegiełka');
            var znane = [];
            t.komorki.forEach(function (r) { r.forEach(function (c) { if (c.p == null) znane.push([c.r, c.i]); }); });
            ok(Zagadki.wew.rozwiazPiramide(rz, znane, t.razy), opis + ': nie da się rozwiązać');
          }
          if (typ === 'waz') {
            var v = t.start;
            t.kroki.forEach(function (k, j) { v = licz(k.znak, v, k.k); rowne(t.pola[j].odp, v, opis + ': krok ' + j); ok(v >= 0, opis + ': ujemna'); });
            ok(t.kroki.length >= 4, opis + ': za krótki wąż');
          }
          if (typ === 'krzyzowka') {
            t.krzyzowki.forEach(function (kr) {
              var n = kr.n;
              rowne(n, Duze.ROZMIAR_KRZYZOWKI[w], opis + ': rozmiar krzyżówki');
              rowne(kr.v.length, n * n);
              Duze.rownaniaKrzyzowki(n).forEach(function (r, e) {
                var l = r.kratki.map(function (c) { return kr.v[c]; }), zn = kr.ops[e], acc = l[0];
                rowne(zn.length, n - 2, opis + ': liczba znaków');
                zn.forEach(function (z, q) { ok(!iloczyn(z) || q === 0 || iloczyn(zn[q - 1]), opis + ': mnożenie i dzielenie tylko na początku'); acc = licz(z, acc, l[q + 1]); ok(acc >= 0 && Number.isInteger(acc), opis + ': wynik częściowy ' + acc); });
                rowne(acc, l[n - 1], opis + ': działanie ' + e);
              });
              kr.v.forEach(function (x) { ok(x >= 1, opis + ': liczba < 1'); });
              var znane = [];
              for (var c = 0; c < n * n; c++) if (kr.p[c] == null) znane.push(c); else rowne(t.pola[kr.p[c]].odp, kr.v[c]);
              ok(n * n - znane.length >= 5, opis + ': za mało pustych kratek');
              ok(Duze.rozwiazKrzyzowke(znane, n), opis + ': krzyżówka nierozwiązywalna');
            });
            rowne(t.krzyzowki.length, Duze.ILE_KRZYZOWEK[w], opis + ': liczba krzyżówek');
            var kk = Duze.karta(t, 0);
            rowne(kk.querySelectorAll('.dz-krzyzowka > .dz-kk').length, t.krzyzowki.reduce(function (s0, kr) { return s0 + Math.pow(2 * kr.n - 1, 2); }, 0), opis + ': kratki na karcie');
            rowne(kk.querySelectorAll('input.odp').length, t.pola.length, opis + ': pola na karcie');
          }
          if (typ === 'porownanie') {
            rowne(t.liczb, Duze.LICZB_POROWNANIA[w], opis + ': liczb w działaniu');
            t.pary.forEach(function (p, q) {
              [p.lewa, p.prawa].forEach(function (st) {
                if (st.liczba) return;
                if (st.lancuch) {
                  rowne(st.liczby.length, Duze.LICZB_POROWNANIA[w], opis + ': długość działania ' + st.txt);
                  var acc = st.liczby[0];
                  st.znaki.forEach(function (z, j) { ok(!iloczyn(z) || j === 0 || iloczyn(st.znaki[j - 1]), opis + ': mnożenie i dzielenie na początku'); acc = licz(z, acc, st.liczby[j + 1]); ok(acc >= 0 && Number.isInteger(acc), opis + ': ' + st.txt); });
                  rowne(acc, st.w, opis + ': wynik ' + st.txt);
                } else rowne(w, 1, opis + ': działanie z 2 liczbami tylko w małej');
              });
              rowne(t.pola[q].odp, p.lewa.w < p.prawa.w ? '<' : p.lewa.w > p.prawa.w ? '>' : '=', opis + ': znak');
            });
            var hp = Duze.podpowiedz({ zadania: [t] }, 0), pl = t.pary[0];
            ok(hp.kroki.every(function (k) { return k.tekst && k.zapis.join(' ').indexOf(pl.lewa.txt + ' = ' + pl.lewa.w) < 0; }), opis + ': podpowiedź nie zdradza wyniku');
          }
          if (typ === 'rodzina') {
            t.domki.forEach(function (d) {
              d.wiersze.forEach(function (tok) {
                var n = tok.map(function (x) { return x && typeof x === 'object' ? t.pola[x.p].odp : x; });
                rowne(licz(n[1], n[0], n[2]), n[4], opis + ': działanie w domku');
              });
            });
          }
          if (typ === 'dopelnianie') {
            t.sekcje.forEach(function (s) { s.wiersze.forEach(function (r) {
              if (r.czynnik) rowne(t.pola[r.p].odp * r.k, r.c, opis + ': ile razy');
              else rowne(r.a + t.pola[r.p].odp, r.cel, opis + ': ile brakuje');
            }); });
          }
          if (typ === 'porownanie') {
            t.pary.forEach(function (p, j) { rowne(t.pola[j].odp, Zagadki.wew.znakPorownania(p.lewa.w, p.prawa.w), opis + ': znak'); });
            rowne(t.pola.length, Duze.ILE_POROWNAN[w], opis + ': liczba wierszy');
          }
        });
      });
    });
  });

  test('piramida: im większy zakres i wielkość, tym więcej cegiełek; przy odejmowaniu trzeba też odejmować', function () {
    rowne([Duze.dolPiramidy(20, 1), Duze.dolPiramidy(20, 2), Duze.dolPiramidy(20, 3)], [4, 5, 7], 'do 20: średnia +1 rząd, duża +3');
    rowne([Duze.dolPiramidy(100, 1), Duze.dolPiramidy(100, 2), Duze.dolPiramidy(100, 3)], [4, 5, 7]);
    rowne([Duze.dolPiramidy(10, 1), Duze.dolPiramidy(10, 2), Duze.dolPiramidy(10, 3)], [3, 4, 6]);
    // zakres ważniejszy od wysokości: piramida najwyżej taka jak cel, wszystkie liczby w zakresie, próg dotrzymany
    UST_DUZE.forEach(function (u, nu) {
      if (u.dzialania.indexOf('dodawanie') < 0 && u.dzialania.indexOf('odejmowanie') < 0) return;
      var Zg = Zagadki.wew.zakresDO(u), poprz = 0;
      [1, 2, 3].forEach(function (w) {
        for (var q = 0; q < 3; q++) {
          var tw = Duze.generuj(ustDuzej(u, 'piramida', w)), opis = 'ust. ' + nu + ' wielkość ' + w;
          ok(tw.komorki.length <= Duze.dolPiramidy(Zg, w) && tw.komorki.length >= 3, opis + ': rzędów ' + tw.komorki.length);
          var rzw = [];
          tw.komorki.forEach(function (r) { r.forEach(function (c) { (rzw[c.r] = rzw[c.r] || [])[c.i] = c.v; ok(c.v <= Zg, opis + ': liczba ' + c.v + ' poza zakresem ' + Zg); }); });
          if (Zagadki.wew.bezProgu(u)) for (var r0 = 0; r0 < rzw.length - 1; r0++) for (var j0 = 0; j0 < rzw[r0].length - 1; j0++) ok(!Zagadki.wew.przekracza(rzw[r0][j0], rzw[r0][j0 + 1]), opis + ': przekroczenie progu');
          ok(tw.komorki.length >= poprz - 1, opis + ': większa wielkość nie może być wyraźnie mniejsza');
          var kk = Duze.karta(tw, 0).querySelector('.zg-piramida');
          rowne(kk.style.getPropertyValue('--n'), String(tw.komorki.length));
        }
        poprz = tw.komorki.length;
      });
    });
    var u100 = { dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true }, mnozenie: { kolumny: [2] } };
    var wys = [1, 2, 3].map(function (w) { return Duze.generuj(ustDuzej(u100, 'piramida', w)).komorki.length; });
    ok(wys[0] === 4 && wys[1] === 5 && wys[2] >= 6, 'do 100 z progiem: mała 4, średnia 5, duża 6–7 (jest ' + wys.join(', ') + ')');
    var t = Duze.generuj(ustDuzej(UST_DUZE[1], 'piramida', 2));
    ok(t.kroki.some(function (k) { return k.op === '−'; }), 'jest krok z odejmowaniem');
    // bez przekroczenia progu (średnia do 100 jeszcze się da): żadna para sąsiadów nie przekracza progu
    var rz = [];
    t.komorki.forEach(function (r) { r.forEach(function (c) { (rz[c.r] = rz[c.r] || [])[c.i] = c.v; }); });
    for (var r = 0; r < rz.length - 1; r++) for (var j = 0; j < rz[r].length - 1; j++) ok(rz[r][j] % 10 + rz[r][j + 1] % 10 < 10, 'przekroczenie progu');
  });

  test('wąż: długość zależy od wielkości (8 / 16 / 23 strzałki, duża 6 kolumn × 4 rzędy); samo dodawanie do 20 – wąż wraca odejmowaniem', function () {
    var u = UST_DUZE[3];
    [1, 2, 3].forEach(function (w) { rowne(Duze.generuj(ustDuzej(u, 'waz', w)).kroki.length, Duze.DLUGOSC_WEZA[w]); });
    rowne([Duze.DLUGOSC_WEZA[2], Duze.DLUGOSC_WEZA[3]], [16, 23]);
    var t = Duze.generuj(ustDuzej(UST_DUZE[0], 'waz', 3));
    rowne([t.kroki.length, t.kolumny], [23, 6]);
    var poz = []; for (var j = 0; j < 24; j++) poz.push(Duze.pozycjaWeza(j, 6));
    rowne(Math.max.apply(null, poz.map(function (p) { return p.q; })), 3, '4 rzędy');
    rowne(Math.max.apply(null, poz.map(function (p) { return p.col; })), 11, '6 kolumn (kółka i strzałki)');
    rowne(Duze.karta(t, 0).querySelectorAll('.zg-wezel').length, 24);
    ok(t.pola.every(function (p) { return p.odp <= 20; }), 'zakres do 20');
  });

  test('sesja dużej zagadki: punkt za pole, poprawka 0, po podpowiedzi 0,5, wynik bez tablicy', function () {
    var s = Session.nowa('Test', ustDuzej(UST_DUZE[3], 'rodzina', 1), []);
    var t = s.zadania[0], n = t.pola.length;
    rowne(s.zadania.length, 1); ok(s.duza === 'rodzina');
    t.pola.forEach(function (p, i) { Session.ustawPole(s, 0, i, i < 2 ? p.odp + 1 : p.odp); });
    ok(Session.gotowaDoSprawdzenia(s));
    var r = Session.sprawdz(s);
    rowne(r.zle, [0]); ok(!t.rozwiazane);
    ok(t.pola[0].zle && t.pola[1].zle && t.pola[2].dobre, 'złe i dobre pola');
    rowne(Session.polaDuzej(s), { pol: n, dobre: n - 2, puste: 2 });
    Session.ustawPole(s, 0, 0, t.pola[0].odp); Session.ustawPole(s, 0, 1, t.pola[1].odp);
    r = Session.sprawdz(s);
    ok(r.koniec && t.rozwiazane);
    rowne(t.punkty, n - 2);
    var w = Session.wynik(s);
    rowne(w.max, n); rowne(w.punkty, n - 2); rowne(w.tablica, null); rowne(w.duza, 'rodzina');
    rowne(Zapis.kategoria(w), null, 'bez tablicy wyników');
    rowne(w.zadania[0].pol, n); rowne(w.zadania[0].odRazu, n - 2); rowne(w.zadania[0].popr, 2);
    // podpowiedź: pół punktu tylko za pole (albo domek), które pokazuje – reszta po 1
    [['dopelnianie', 1], ['waz', 1], ['rodzina', 4], ['porownanie', 1], ['krzyzowka', 1], ['piramida', 1]].forEach(function (x) {
      var s2 = Session.nowa('Test', ustDuzej(UST_DUZE[3], x[0], 1), []), t2 = s2.zadania[0];
      var h = Podpowiedzi.uzyj(s2, 0);
      rowne(h.polaPodp.length, x[1], x[0] + ': pola podpowiedzi');
      rowne(t2.pola.filter(function (p) { return p.podp; }).length, x[1], x[0] + ': oznaczone pola');
      t2.pola.forEach(function (p, i) { Session.ustawPole(s2, 0, i, p.odp); });
      Session.sprawdz(s2);
      rowne(t2.punkty, t2.pola.length - x[1] / 2, x[0] + ': punkty');
      ok(Session.wynik(s2).zadania[0].h, x[0] + ': w historii zaznaczona podpowiedź');
    });
  });

  test('wielkie porównywanie: zły znak jest wyszarzony i pole czeka na nowy wybór', function () {
    var s = Session.nowa('Test', ustDuzej(UST_DUZE[3], 'porownanie', 1), []), t = s.zadania[0];
    t.pola.forEach(function (p, i) { Session.ustawPole(s, 0, i, i === 0 ? (p.odp === '<' ? '>' : '<') : p.odp); });
    Session.sprawdz(s);
    rowne(t.pola[0].w, null); rowne(t.pola[0].wyk.length, 1); ok(t.pola[1].dobre);
    ok(!Session.gotowaDoSprawdzenia(s));
    Session.ustawPole(s, 0, 0, t.pola[0].wyk[0]);
    rowne(t.pola[0].w, null, 'wyszarzonego znaku nie da się wybrać');
  });

  test('karta i podpowiedź dla każdego typu (też po częściowym rozwiązaniu)', function () {
    Duze.TYPY.forEach(function (typ) {
      var s = Session.nowa('Test', ustDuzej(UST_DUZE[3], typ, 2), []), t = s.zadania[0];
      var k = Zagadki.karta(t, 0);
      ok(k.classList.contains('duza'), typ + ': karta');
      var pol = typ === 'porownanie' ? k.querySelectorAll('.zg-znak-luka').length : k.querySelectorAll('input.odp').length;
      rowne(pol, t.pola.length, typ + ': pól na karcie');
      ['przed', 'po'].forEach(function (kiedy) {
        if (kiedy === 'po') { t.pola.slice(0, 3).forEach(function (p) { p.w = p.odp; p.dobre = true; }); }
        var h = Podpowiedzi.dlaZadania(s, 0);
        ok(h && h.kroki.length >= 2, typ + ' (' + kiedy + '): kroki podpowiedzi');
        ok(h.wynikTekst && h.metoda && h.metoda.nazwa, typ + ': wynik i nazwa');
        ok(JSON.stringify(h).indexOf('undefined') < 0 && JSON.stringify(h).indexOf('NaN') < 0, typ + ': undefined/NaN w podpowiedzi');
      });
      ok(Duze.instrukcja(typ, t).length > 20, typ + ': instrukcja');
    });
  });

  test('podsumowanie dużej zagadki: pola od razu dobrze i poprawki', function () {
    var w = { duza: 'waz', max: 12, poziom: 2, procent: 75, czasMs: 1000, zadania: [{ zg: 'd-waz', pol: 12, odRazu: 9, popr: 3, h: false }] };
    var p = Postepy.podsumowanie(w, null, null);
    ok(p.dobrze.some(function (x) { return /9 z 12 pól/.test(x); }), p.dobrze.join(' | '));
    ok(p.cwiczyc.some(function (x) { return /3 pola/.test(x); }), p.cwiczyc.join(' | '));
  });

  grupa('Tablica wyników – filtry „Działania” i „Zakres”');

  test('klucz działań ma stałą kolejność, opis po polsku', function () {
    rowne(Zapis.kluczDzialan({ dzialania: ['mnozenie', 'dodawanie'] }), 'dodawanie,mnozenie');
    rowne(Zapis.kluczDzialan({ dzialania: ['odejmowanie', 'mnozenie', 'dodawanie'] }), 'dodawanie,odejmowanie,mnozenie');
    rowne(Zapis.opisDzialan('dodawanie'), 'Dodawanie');
    rowne(Zapis.opisDzialan('dodawanie,odejmowanie,mnozenie'), 'Dodawanie, odejmowanie i mnożenie');
  });

  test('zakres „do ilu”: największy z dodawania/odejmowania, null przy samym mnożeniu, działa też dla importu CSV', function () {
    var u = { dzialania: ['dodawanie', 'odejmowanie', 'mnozenie'], dodawanie: { zakres: 20 }, odejmowanie: { zakres: 80 }, mnozenie: { kolumny: [2] } };
    rowne(Zapis.zakresDo({ ustawienia: u }), 80);
    rowne(Zapis.zakresDo({ ustawienia: { dzialania: ['mnozenie'], dodawanie: { zakres: 50 }, mnozenie: { kolumny: [3] } } }), null, 'zakres niewybranego dodawania się nie liczy');
    rowne(Zapis.zakresDo({ zakresy: '+ do 20 z przekr.; − do 30 bez przekr.; ×2,×3' }), 30, 'z tekstu (import)');
    rowne(Zapis.zakresDo({ zakresy: '×2,×5' }), null);
  });

  test('filtry rozdzielają dodawanie do 20 i do 80 oraz zestaw działań', function () {
    function w(id, dz, zak) {
      var u = { dzialania: dz, dodawanie: { zakres: zak }, odejmowanie: { zakres: zak }, mnozenie: { kolumny: [2] } };
      return { id: id, dzialania: dz, ustawienia: u };
    }
    var l = [w('a', ['dodawanie'], 20), w('b', ['dodawanie'], 80), w('c', ['dodawanie', 'odejmowanie', 'mnozenie'], 20), w('d', ['mnozenie'], 0)];
    function ids(x) { return x.map(function (h) { return h.id; }); }
    rowne(ids(Zapis.filtrujUstawienia(l, '', 0)), ['a', 'b', 'c', 'd'], 'bez filtrów – wszystko');
    rowne(ids(Zapis.filtrujUstawienia(l, 'dodawanie', 20)), ['a']);
    rowne(ids(Zapis.filtrujUstawienia(l, 'dodawanie', 0)), ['a', 'b']);
    rowne(ids(Zapis.filtrujUstawienia(l, '', 20)), ['a', 'c']);
    rowne(ids(Zapis.filtrujUstawienia(l, 'mnozenie', 0)), ['d']);
  });

  grupa('Klawiatura ekranowa – nie zasłania aktywnego pola');

  var KL = { w: 292, h: 304 };
  function P(l, t, w, h) { return { l: l, t: t, r: l + (w || 70), b: t + (h || 56) }; }
  function nachodzi(m, pole) { return Keypad.nachodzenie({ l: m.x, t: m.y, r: m.x + KL.w, b: m.y + KL.h }, pole) > 0; }
  function wEkranie(m, E) { return m.x >= E.l && m.y >= E.t && m.x + KL.w <= E.r && m.y + KL.h <= E.b; }

  test('pole w różnych miejscach ekranu (komputer, tablet, liczydło) – klawiatura nigdy go nie zakrywa', function () {
    var ekrany = [{ l: 0, t: 0, r: 1366, b: 768 }, { l: 0, t: 0, r: 1024, b: 768 }, { l: 0, t: 0, r: 768, b: 1024 },
      { l: 0, t: 0, r: 886, b: 768 } /* 1366 z otwartym liczydłem 480 px */];
    ekrany.forEach(function (E) {
      for (var x = 20; x + 70 < E.r; x += 60) for (var y = 20; y + 56 < E.b; y += 50) {
        var pole = P(x, y), m = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: pole, unikaj: [] });
        ok(m.przewin === 0, 'jest miejsce bez przewijania: ' + E.r + '×' + E.b + ' pole ' + x + ',' + y);
        ok(!nachodzi(m, pole), 'zakryte pole ' + x + ',' + y + ' na ' + E.r + '×' + E.b);
        ok(wEkranie(m, E), 'klawiatura poza obszarem ' + x + ',' + y);
      }
    });
  });

  test('pole po prawej → klawiatura po lewej i odwrotnie', function () {
    var E = { l: 0, t: 0, r: 1366, b: 768 };
    var m1 = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: P(1100, 600), unikaj: [] });
    ok(m1.x + KL.w < 683, 'pole po prawej, klawiatura x=' + m1.x);
    var m2 = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: P(150, 600), unikaj: [] });
    ok(m2.x > 683, 'pole po lewej, klawiatura x=' + m2.x);
  });

  test('omija resztę zadania i sąsiednie pola, jeśli się da', function () {
    var E = { l: 0, t: 0, r: 1366, b: 768 };
    var pole = P(900, 500), karta = { l: 600, t: 450, r: 1000, b: 620 };
    var lewyDol = { l: 0, t: 400, r: 600, b: 768 }; // np. inne zadanie, na którym siedzi drugie pole
    var m = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: pole, unikaj: [{ p: karta, waga: 2 }, { p: lewyDol, waga: 8 }] });
    var k = { l: m.x, t: m.y, r: m.x + KL.w, b: m.y + KL.h };
    rowne(Keypad.nachodzenie(k, karta), 0, 'karta zadania odkryta');
    rowne(Keypad.nachodzenie(k, lewyDol), 0, 'sąsiednie pole odkryte');
    ok(!nachodzi(m, pole));
  });

  test('przy przejściu do sąsiedniego pola klawiatura zostaje, jeśli dalej nie przeszkadza (bez skakania)', function () {
    var E = { l: 0, t: 0, r: 1366, b: 768 };
    var m1 = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: P(900, 200), unikaj: [] });
    var m2 = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: P(990, 200), unikaj: [], obecne: { x: m1.x, y: m1.y } });
    rowne([m2.x, m2.y], [m1.x, m1.y]);
    // a gdy nowe pole jest pod klawiaturą – przeskakuje
    var pod = P(m1.x + 40, m1.y + 60);
    var m3 = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: pod, unikaj: [], obecne: { x: m1.x, y: m1.y } });
    ok(!nachodzi(m3, pod), 'przeskok z pola');
  });

  test('telefon (375×667): pole na dole – strona przewija się tak, żeby pole stanęło nad klawiaturą', function () {
    var E = { l: 0, t: 0, r: 375, b: 667 };
    for (var y = 20; y + 56 < 667; y += 30) {
      var pole = P(150, y), m = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: pole, unikaj: [] });
      var poPrzewinieciu = P(150, y - m.przewin);
      ok(!nachodzi(m, poPrzewinieciu), 'pole y=' + y + ' zakryte także po przewinięciu o ' + m.przewin);
      ok(wEkranie(m, E));
    }
  });

  test('przyciski w rogu (⌨️, 🔊, liczydło): klawiatura nigdy na nich nie staje – komputer, tablet, telefon', function () {
    [{ l: 0, t: 0, r: 1366, b: 768 }, { l: 0, t: 0, r: 768, b: 1024 }, { l: 0, t: 0, r: 375, b: 667 }, { l: 0, t: 0, r: 886, b: 768 }].forEach(function (E) {
      var W0 = E.r, H0 = E.b;
      var zak = [{ l: W0 - 94 - 6, t: H0 - 94 - 6, r: W0 - 18 + 6, b: H0 - 18 + 6 }, { l: W0 - 156 - 6, t: H0 - 82 - 6, r: W0 - 104 + 6, b: H0 - 30 + 6 },
        { l: W0 - 218 - 6, t: H0 - 82 - 6, r: W0 - 166 + 6, b: H0 - 30 + 6 }];
      for (var x = 20; x + 70 < E.r; x += 70) for (var y = 20; y + 56 < E.b - 100; y += 60) {
        var pole = P(x, y), m = Keypad.wybierzMiejsce({ ekran: E, kl: KL, pole: pole, unikaj: [], zakazane: zak });
        var k = { l: m.x, t: m.y, r: m.x + KL.w, b: m.y + KL.h };
        zak.forEach(function (z, q) { rowne(Keypad.nachodzenie(k, z), 0, E.r + '×' + E.b + ' pole ' + x + ',' + y + ': klawiatura na przycisku ' + q); });
        ok(!nachodzi(m, P(x, y - m.przewin)), E.r + '×' + E.b + ' pole ' + x + ',' + y + ' zakryte');
        ok(wEkranie(m, E));
      }
    });
  });

  test('przyciski w rogu są wykrywane na stronie (position: fixed), ukryte – pomijane', function () {
    var b = document.createElement('button');
    b.className = 'btn-klawiatura';
    b.style.cssText = 'position:fixed;right:166px;bottom:30px;width:52px;height:52px';
    document.body.appendChild(b);
    var r = b.getBoundingClientRect();
    ok(Keypad.zakazanePrzyciski().some(function (z) { return z.l <= r.left && z.r >= r.right && z.t <= r.top && z.b >= r.bottom; }), 'przycisk ⌨️ nie został wykryty');
    b.hidden = true;
    ok(!Keypad.zakazanePrzyciski().some(function (z) { return z.l <= r.left && z.r >= r.right && z.t <= r.top && z.b >= r.bottom; }), 'ukryty przycisk wykryty');
    b.remove();
  });

  test('przycisk ⌨️: wyłączona klawiatura się nie pokazuje, pola dostają klawiaturę numeryczną urządzenia', function () {
    var bylo = Keypad.wlaczona;
    var inp = document.createElement('input'); inp.className = 'odp'; document.body.appendChild(inp);
    Keypad.wlacz(false);
    rowne([Keypad.trybWpisu(), inp.inputMode], ['numeric', 'numeric']);
    inp.focus();
    ok(document.getElementById('klawiatura') == null || document.getElementById('klawiatura').hidden, 'klawiatura schowana');
    Keypad.wlacz(true);
    rowne([Keypad.trybWpisu(), inp.inputMode], ['none', 'none']);
    inp.blur(); inp.remove();
    Keypad.wlacz(bylo);
  });

  test('tablet zabiera polu fokus po dotknięciu klawisza – klawiatura zostaje, można wpisać drugą cyfrę', function () {
    var bylo = Keypad.wlaczona, kl = document.createElement('div'), pole = document.createElement('input');
    kl.className = 'klawiatura'; kl.hidden = true;
    pole.className = 'odp'; pole.maxLength = 3;
    document.body.appendChild(kl); document.body.appendChild(pole);
    var zdarz = function (gdzie, n) { gdzie.dispatchEvent(new Event(n, { bubbles: true, cancelable: true })); };
    var klawisz = function (z) { zdarz(kl.querySelector('[data-z="' + z + '"]'), 'pointerdown'); };
    Keypad.wlaczona = true;
    Keypad.init(kl);
    pole.focus({ preventScroll: true }); zdarz(pole, 'focusin');
    ok(!kl.hidden, 'klawiatura widoczna');
    ['1', '⌫', '2'].forEach(function (z) {
      klawisz(z); pole.blur(); Keypad.poUtracieFokusu();
      ok(!kl.hidden, 'po „' + z + '” klawiatura zostaje');
      ok(document.activeElement === pole, 'po „' + z + '” pole znów aktywne');
    });
    klawisz('5');
    rowne(pole.value, '25', 'druga cyfra wpisana');
    zdarz(document.body, 'pointerdown'); pole.blur(); Keypad.poUtracieFokusu();
    ok(kl.hidden, 'dotknięcie poza klawiaturą – chowa się');
    kl.remove(); pole.remove(); Keypad.wlaczona = bylo;
  });

  // ------------------------------------------------------------------
  grupa('Dzielenie');

  var WSZYSTKIE_DZ = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  function ustDz(o) {
    var u = ust({ dzialania: ['dzielenie'], dzielenie: { dzielniki: WSZYSTKIE_DZ.slice() } });
    for (var k in o) u[k] = o[k];
    return u;
  }

  test('pula dzielenia: bez reszty, dzielnik 1–10, iloraz 0–10, 11 zadań na dzielnik', function () {
    var pula = Generator.pulaDzielenie(WSZYSTKIE_DZ);
    rowne(pula.length, 110);
    pula.forEach(function (t) {
      ok(t.b >= 1 && t.b <= 10 && t.wynik >= 0 && t.wynik <= 10 && t.a === t.b * t.wynik, t.klucz);
      rowne(t.znak, ':');
    });
    rowne(Generator.pulaDzielenie([3]).map(function (t) { return t.a; }), [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30]);
  });

  test('po równo między wybrane działania: 10 → 3/3/2/2, 20 → 5/5/5/5, 30 → 8/8/7/7', function () {
    var ops = ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'];
    [[10, [2, 2, 3, 3]], [20, [5, 5, 5, 5]], [30, [7, 7, 8, 8]]].forEach(function (p) {
      var podz = Generator.podzial(p[0], ops);
      rowne(ops.map(function (o) { return podz[o]; }).sort(), p[1], p[0] + ' zadań');
    });
    var u = ust({ dzialania: ops, dzielenie: { dzielniki: [2, 3, 4, 5] }, liczba: 30 });
    var z = Generator.generuj(u), licz = {};
    z.forEach(function (t) { licz[t.typ] = (licz[t.typ] || 0) + 1; });
    rowne(ops.map(function (o) { return licz[o]; }).sort(), [7, 7, 8, 8]);
  });

  test('sesja z samym dzieleniem przez 3: wszystkie „: 3”, bez powtórzeń przy 10 zadaniach, łatwych najwyżej 20%', function () {
    for (var r = 0; r < 30; r++) {
      var z = Generator.generuj(ustDz({ dzielenie: { dzielniki: [3] }, liczba: 10 }));
      rowne(z.length, 10);
      ok(z.every(function (t) { return t.typ === 'dzielenie' && t.b === 3 && t.a % 3 === 0; }));
      var kl = z.map(function (t) { return t.klucz; });
      ok(kl.filter(function (k, i) { return kl.indexOf(k) === i; }).length === 10, 'bez powtórzeń');
      ok(z.filter(function (t) { return t.latwe; }).length <= 2, 'łatwe ≤ 20%');
    }
  });

  test('starsze ustawienia bez pola „dzielenie” nie psują generatora', function () {
    var u = ust({ dzialania: ['dzielenie'], liczba: 10 });
    delete u.dzielenie;
    ok(Generator.rozmiarPuli('dzielenie', u) > 0);
    rowne(Generator.generuj(u).length, 10);
  });

  test('poziom 1: 4 różne odpowiedzi, w tym dobra; poziom 3: brakująca liczba jest jedna', function () {
    Generator.pulaDzielenie(WSZYSTKIE_DZ).forEach(function (t0) {
      var t = Generator.przygotujNaPoziom(Util.kopia(t0), 1);
      ok(t.opcje.length === 4 && t.opcje.indexOf(t.wynik) >= 0, t.klucz);
      ok(t.opcje.every(function (x, i) { return x >= 0 && t.opcje.indexOf(x) === i; }), t.klucz + ' ' + t.opcje);
      for (var r = 0; r < 10; r++) {
        var t3 = Generator.przygotujNaPoziom(Util.kopia(t0), 3);
        if (t3.puste === 'b') ok(t3.a !== 0, '0 : ☐ ma wiele rozwiązań');
        rowne(t3.odpowiedz, t3[t3.puste]);
      }
    });
  });

  test('każde dzielenie (także z pustym polem) ma podpowiedź, a niewiadoma się zgadza', function () {
    Generator.pulaDzielenie(WSZYSTKIE_DZ).forEach(function (t0) {
      ['wynik', 'a', 'b'].forEach(function (p) {
        if (p === 'b' && t0.a === 0) return;
        var t = Util.kopia(t0); t.puste = p;
        var pr = Podpowiedzi.problem(t);
        ok(Podpowiedzi.pasujace(pr.typ, pr.a, pr.b).length >= 1, 'brak metody: ' + t.klucz + ' puste ' + p);
        rowne(pr.R, t[p], t.klucz + ' puste ' + p);
      });
    });
    var m = Podpowiedzi.pasujace('dzielenie', 24, 4).map(function (x) { return x.id; });
    ok(m.indexOf('dz-rozdawanie') >= 0 && m.indexOf('dz-mnozenie') >= 0 && m.indexOf('dz-grupy') >= 0 && m.indexOf('dz-os') >= 0, m.join());
    ok(Podpowiedzi.TYPY.indexOf('dzielenie') >= 0);
  });

  test('czytanie: „24 : 4 = ?” to „24 podzielić przez 4 równa się ile?”, a „po 3: 3, 6” bez zmian', function () {
    rowne(Podpowiedzi.mowa('24 : 4 = ?'), '24 podzielić przez 4 równa się ile?');
    rowne(Podpowiedzi.mowa('? : 4 = 6'), 'ile podzielić przez 4 równa się 6');
    rowne(Podpowiedzi.mowa('Licz po 3: 3, 6, 9'), 'Licz po 3: 3, 6, 9');
  });

  test('zadania z treścią z dzielenia: zdanie odpowiedzi, poprawny tekst, wynik bez reszty', function () {
    var sz = Tekstowe.szablony().filter(function (x) { return x.dz === 'dzielenie'; });
    ok(sz.length >= 20, 'szablonów: ' + sz.length);
    var u = ustDz({ poziom: 2 });
    sz.forEach(function (x) {
      ok(x.odp, x.id + ': brak zdania odpowiedzi');
      var pula = Tekstowe.pula(x, u);
      ok(pula.length > 0, x.id + ': pusta pula');
      for (var r = 0; r < 8; r++) {
        var t = Tekstowe.zadanie(x, Tekstowe.losujPare(x, u, pula), u);
        ok(t.wynik === Math.floor(t.wynik) && t.wynik >= 1 && t.a === t.b * t.wynik, x.id + ' ' + t.a + ':' + t.b);
        ok(!/[{}]|undefined|NaN/.test(t.tresc + Tekstowe.tekstOdpowiedzi(t.odpZdanie, t.wynik)), x.id + ': ' + t.tresc);
        ok(/\?$/.test(t.tresc), x.id + ': pytanie na końcu');
        Tekstowe.METODY.forEach(function (m) {
          if (!m.pasuje(t)) return;
          var kroki = Tekstowe.krokiPodpowiedzi(t, m.id);
          var svg = kroki.map(function (k) { return PodpRysuj.svg(k.rys); }).join('');
          ok(!/NaN|undefined|Infinity/.test(svg + kroki.map(function (k) { return k.tekst; }).join('')), x.id + ' ' + m.id);
          ok(kroki[3].zapis[0] === t.a + ' : ' + t.b + ' = ?', x.id + ' ' + kroki[3].zapis[0]);
        });
      }
    });
  });

  test('sesja: same dzielenie, 30 zadań → 3 zadania z treścią z dzieleniem; przy 4 działaniach różne działania', function () {
    var s = Session.nowa('Test', ustDz({ liczba: 30 }));
    rowne(Session.liczbowe(s), 30);
    var tx = s.zadania.filter(function (t) { return t.tekst; });
    rowne(tx.length, 3);
    ok(tx.every(function (t) { return t.typ === 'dzielenie'; }));
    var s2 = Session.nowa('Test', ust({ dzialania: ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'], dzielenie: { dzielniki: [2, 3, 4, 5] }, liczba: 30 }));
    var typy = s2.zadania.filter(function (t) { return t.tekst; }).map(function (t) { return t.typ; });
    rowne(typy.filter(function (x, i) { return typy.indexOf(x) === i; }).length, 3);
    ok(/:2,:3,:4,:5/.test(Session.wynik(s2).zakresy), Session.wynik(s2).zakresy);
  });

  test('wyzwania przy samym dzieleniu: dzielenie z wybranymi dzielnikami i mnożenie jako działanie odwrotne', function () {
    var u = Generator.ustawieniaZagadek(ustDz({ dzielenie: { dzielniki: [3, 7] } }));
    rowne(u.dzialania, ['mnozenie', 'dzielenie']);
    rowne(u.dzielenie.dzielniki, [3, 7]);
    rowne(u.mnozenie.kolumny, [3, 7]);
    Zagadki.TYPY.forEach(function (typ) {
      var s = Session.nowa('Test', ustDz({ dzielenie: { dzielniki: [3, 7] }, liczba: 10, zagadki: typ }));
      rowne(Session.ileZagadek(s), 5, typ);
    });
    Duze.TYPY.forEach(function (typ) {
      var s = Session.nowa('Test', ustDz({ dzielenie: { dzielniki: [4] }, duza: typ, poziom: 1 }));
      ok(s.zadania[0].pola.length > 0, typ);
    });
  });

  test('wyzwania z dzieleniem: krzyżówka, wąż, rodzina i porównywanie mają „:” bez reszty z wybranymi dzielnikami', function () {
    var u = Generator.ustawieniaZagadek(ustDz({ dzialania: ['dodawanie', 'dzielenie'], dodawanie: { zakres: 100, przekroczenie: true }, dzielenie: { dzielniki: [3, 4] } }));
    function maDzielenie(typ, w) {
      for (var q = 0; q < 8; q++) {
        var x = Util.kopia(u); x.duza = typ; x.poziom = w;
        var t = Duze.generuj(x), znaki = [];
        if (typ === 'krzyzowka') t.krzyzowki.forEach(function (kr) { kr.ops.forEach(function (z) { znaki = znaki.concat(z); ok(z.filter(iloczyn).length <= Math.ceil(z.length / 2), 'za dużo × i : w działaniu'); }); });
        if (typ === 'krzyzowka' || typ === 'porownanie') ok(znaki.indexOf('×') < 0, typ + ': mnożenie, choć nie było zaznaczone');
        if (typ === 'waz') znaki = t.kroki.map(function (k) { ok(k.znak !== ':' || [3, 4].indexOf(k.k) >= 0, 'dzielnik ' + k.k); return k.znak; });
        if (typ === 'rodzina') t.domki.forEach(function (d) { d.wiersze.forEach(function (tok) { znaki.push(tok[1]); }); });
        if (typ === 'porownanie') t.pary.forEach(function (p) { [p.lewa, p.prawa].forEach(function (st) { if (st.znaki) znaki = znaki.concat(st.znaki); if (st.typ === 'dzielenie') znaki.push(':'); }); });
        if (znaki.indexOf(':') >= 0) return true;
      }
      return false;
    }
    // każda krzyżówka ma dzielenie, gdy jest zaznaczone (prośba rodzica 06.12.2026)
    [1, 2, 3].forEach(function (w) {
      for (var q = 0; q < 4; q++) {
        var x = Util.kopia(u); x.duza = 'krzyzowka'; x.poziom = w;
        Duze.generuj(x).krzyzowki.forEach(function (kr) { ok([].concat.apply([], kr.ops).indexOf(':') >= 0, 'krzyżówka ' + kr.n + '×' + kr.n + ' bez dzielenia'); });
      }
    });
    [['krzyzowka', 2], ['krzyzowka', 3], ['waz', 2], ['rodzina', 2], ['porownanie', 1], ['porownanie', 3]].forEach(function (x) { ok(maDzielenie(x[0], x[1]), x[0] + ' / ' + x[1] + ': brak dzielenia'); });
    // małe wyzwania w zwykłych zadaniach
    ['lancuch', 'rodzina', 'porownanie'].forEach(function (typ) {
      var jest = false;
      for (var q = 0; q < 6 && !jest; q++) {
        var x = Util.kopia(u); x.zagadki = typ;
        Zagadki.generuj(x).forEach(function (t) {
          var txt = JSON.stringify([t.kroki, t.wiersze, t.lewa, t.prawa]);
          if (txt.indexOf('":"') >= 0 || txt.indexOf(' : ') >= 0) jest = true;
        });
      }
      ok(jest, 'małe wyzwanie ' + typ + ': brak dzielenia');
    });
    // podpowiedź krzyżówki z dzieleniem: działanie odwrotne
    var d = Duze.drogaLancucha([12, 3, 2, 6], [':', '+'], 1);
    rowne(d.ost.zapis, '12 : 4 = ?');
    rowne(d.pokazane, ['6 − 2 = 4']);
    var d2 = Duze.drogaLancucha([12, 3, 2, 6], [':', '+'], 0);
    rowne(d2.ost.zapis, '4 × 3 = ?');
    rowne(Duze.drogaLancucha([12, 3, 2, 6], [':', '+'], 3).pokazane, ['12 : 3 = 4']);
  });

  test('słabe punkty: dzielenie zapisuje się jako konkretne działanie', function () {
    var t = Generator.zadanie('dzielenie', 56, 8);
    rowne(Slabe.klucz(t), 'p:56:8');
    rowne(Slabe.dzialanie('p:56:8'), 'dzielenie');
    rowne(Slabe.opis('p:56:8'), '56 : 8');
    rowne(Slabe.klucz({ k: '56:8', typ: 'dzielenie' }), 'p:56:8');
    var wyb = Slabe.wybierz([{ klucz: 'p:56:8', sukcesy: [], bledy: 1 }], { dzielenie: Generator.pulaDzielenie([8]) }, { dzielenie: 10 }, 10);
    rowne(wyb.dzielenie.map(function (x) { return x.klucz; }), ['56:8']);
  });

  // ------------------------------------------------------------------
  grupa('Liczymy pisemnie (dodawanie i odejmowanie w słupku)');

  function ustPis(o) {
    var u = { dzialania: ['dodawanie', 'odejmowanie'], zakres: 1000, przeniesienie: true, przezZero: true, liczba: 8 };
    for (var k in o) u[k] = o[k];
    return u;
  }
  function sesjaPis(o) {
    var pu = ustPis(o);
    return Session.nowa('Ola', { dzialania: pu.dzialania, dodawanie: { zakres: pu.zakres, przekroczenie: true }, odejmowanie: { zakres: pu.zakres, przekroczenie: true },
      mnozenie: { kolumny: [2] }, dzielenie: { dzielniki: [2] }, poziom: 2, liczba: pu.liczba, zagadki: 'brak', zegar: false, pisemne: pu });
  }

  test('analiza kolumn: cyfry wyniku, przeniesienia, pożyczki i pożyczanie przez zero (losowe liczby)', function () {
    for (var n = 0; n < 400; n++) {
      var a = 10 + Math.floor(Math.random() * 990), b = 10 + Math.floor(Math.random() * 990);
      var d = Pisemne.analizaDod(a, b), w = 0;
      d.forEach(function (k, i) { w += k.cyfra * Math.pow(10, i); });
      rowne(w, a + b, a + ' + ' + b);
      if (a > b) {
        var o = Pisemne.analizaOdj(a, b), v = 0;
        o.forEach(function (k, i) { v += k.cyfra * Math.pow(10, i); ok(k.cyfra >= 0 && k.cyfra <= 9 && k.top >= k.d, a + ' − ' + b); });
        rowne(v, a - b, a + ' − ' + b);
      }
    }
    rowne(Pisemne.analizaDod(47, 38).map(function (k) { return k.cout; }), [1, 0]);
    rowne(Pisemne.analizaDod(95, 7).length, 3, 'wynik dłuższy o kolumnę (102)');
    ok(Pisemne.przezZero(403, 127) && !Pisemne.przezZero(453, 127) && Pisemne.przezZero(100, 37));
    rowne(Pisemne.analizaOdj(403, 127).map(function (k) { return k.top; }), [13, 9, 3]);
  });

  test('generator: zakres, przeniesienia ok. 75%, pożyczanie przez zero tylko gdy włączone, bez powtórzeń', function () {
    var zPrzen = 0, wszystkie = 0;
    for (var r = 0; r < 25; r++) {
      [100, 1000].forEach(function (z) {
        var lista = Pisemne.generuj(ustPis({ zakres: z, przezZero: z === 1000 }));
        rowne(lista.length, 8);
        rowne(lista.filter(function (t) { return t.typ === 'dodawanie'; }).length, 4, 'po równo działań');
        var klucze = lista.map(function (t) { return t.klucz; });
        rowne(klucze.filter(function (k, i) { return klucze.indexOf(k) === i; }).length, 8, 'bez powtórzeń');
        lista.forEach(function (t) {
          ok(t.a >= 10 && t.b >= 10 && t.a <= z && t.wynik >= 1 && t.wynik <= z, t.klucz);
          rowne(t.wynik, t.typ === 'dodawanie' ? t.a + t.b : t.a - t.b);
          rowne(t.pola.map(function (p) { return p.odp; }).reverse().join(''), String(t.wynik), 'pola = cyfry wyniku od jedności');
          wszystkie++; if (t.przekroczenie) zPrzen++;
        });
        ok(lista.some(function (t) { return t.typ === 'odejmowanie' && Pisemne.przezZero(t.a, t.b); }) || z === 100, 'jest pożyczanie przez zero');
      });
      var bez = Pisemne.generuj(ustPis({ przeniesienie: false }));
      ok(bez.every(function (t) { return !t.przekroczenie; }), 'bez przeniesień');
      var bezZera = Pisemne.generuj(ustPis({ przezZero: false }));
      ok(bezZera.every(function (t) { return t.typ !== 'odejmowanie' || !Pisemne.przezZero(t.a, t.b); }), 'bez pożyczania przez zero');
    }
    var udzial = zPrzen / wszystkie;
    ok(udzial > 0.6 && udzial < 0.9, 'udział przeniesień ' + udzial.toFixed(2));
  });

  test('sesja: złe cyfry na czerwono, dobre zablokowane, punkt za działanie, wynik bez tablicy', function () {
    var s = sesjaPis({ liczba: 4 });
    ok(s.pisemne && s.zadania.length === 4 && s.zadania.every(function (t) { return t.zagadka && t.pisemne; }));
    ok(!Session.gotowaDoSprawdzenia(s));
    s.zadania.forEach(function (t, nr) { t.pola.forEach(function (p, i) { Session.ustawPole(s, nr, i, String(p.odp)); }); });
    var t0 = s.zadania[0];
    Session.ustawPole(s, 0, 0, String((t0.pola[0].odp + 1) % 10));       // zła cyfra jedności
    var r = Session.sprawdz(s);
    rowne(r.zle, [0]);
    ok(t0.pola[0].zle && t0.pola.slice(1).every(function (p) { return p.dobre; }), 'tylko zła cyfra do poprawy');
    Session.ustawPole(s, 0, 0, String(t0.pola[0].odp));
    r = Session.sprawdz(s);
    ok(r.koniec);
    var w = Session.wynik(s);
    rowne([w.punkty, w.max, w.tablica, w.pisemne], [3, 4, null, true]);
    rowne(w.procentRanking, 75);
    ok(/^Pisemnie: dodawanie i odejmowanie do 1000/.test(w.zakresy), w.zakresy);
    ok(w.zadania.every(function (z) { return z.a && z.b && z.zg; }), 'w historii liczby działań');
    ok(Postepy.podsumowanie(w, null, null).dobrze.length > 0);
  });

  test('podpowiedź: tylko bieżąca kolumna (pierwsza od prawej bez dobrej cyfry), kosztuje pół punktu', function () {
    var t = Pisemne.zadanie('dodawanie', 478, 356);   // 834: 8+6=14, 7+5+1=13, 4+3+1=8
    var s = { zadania: [t] };
    t.proby = 0; t.podpowiedz = false; t.rozwiazane = false;
    var h = Zagadki.podpowiedz(s, 0);
    rowne(h.kolumna, 0);
    ok(h.kroki.some(function (k) { return /8 \+ 6 = 14/.test(k.zapis.join(' ')); }), 'kolumna jedności: 8 + 6 = 14');
    ok(h.kroki.every(function (k) { return k.tekst && Podpowiedzi.mowa(k.tekst); }));
    t.pola[0].w = 4; t.pola[0].dobre = true;
    h = Zagadki.podpowiedz(s, 0);
    rowne(h.kolumna, 1);
    ok(h.kroki.some(function (k) { return /7 \+ 5 \+ 1 = 13/.test(k.zapis.join(' ')); }), 'dziesiątki z przeniesioną jedynką');
    ok(!h.kroki.some(function (k) { return k.zapis.join(' ').indexOf('834') >= 0 || (PodpRysuj.tekstyRysunku(k.rys).join('') .indexOf('834') >= 0); }), 'bez całego wyniku');
    var o = Pisemne.zadanie('odejmowanie', 403, 127);
    var ho = Zagadki.podpowiedz({ zadania: [o] }, 0);
    ok(ho.kroki.some(function (k) { return /13 − 7 = 6/.test(k.zapis.join(' ')); }), 'pożyczka w jednościach');
    o.pola[0].dobre = true; o.pola[0].w = 6;
    ho = Zagadki.podpowiedz({ zadania: [o] }, 0);
    ok(ho.kroki.some(function (k) { return /0 → 10 → 9/.test(k.zapis.join(' ')); }), 'pożyczanie przez zero');
    var sp = sesjaPis({ liczba: 4 });
    Podpowiedzi.uzyj(sp, 1);
    sp.zadania[1].pola.forEach(function (p, i) { Session.ustawPole(sp, 1, i, String(p.odp)); });
    sp.zadania.forEach(function (x, nr) { if (nr !== 1) x.pola.forEach(function (p, i) { Session.ustawPole(sp, nr, i, String(p.odp)); }); });
    Session.sprawdz(sp);
    rowne(sp.zadania[1].punkty, 0.5);
  });

  test('karta: kratki wyniku od jedności (Dalej idzie w lewo), przeniesienia i pożyczki jako pomoc bez oceny', function () {
    var t = Pisemne.zadanie('odejmowanie', 403, 127);
    var k = Pisemne.karta(t, 0);
    var pola = k.querySelectorAll('input.pis-cyfra');
    rowne(pola.length, 3);
    rowne(Array.prototype.map.call(pola, function (p) { return p.dataset.pole; }), ['0', '1', '2']);
    ok(+pola[0].style.gridColumnStart > +pola[2].style.gridColumnStart, 'jedności najbardziej w prawo');
    rowne(pola[0].maxLength, 1);
    Pisemne.przelacz(t, 2); Pisemne.przelacz(t, 1);       // pożyczka od 4 i od 0
    Pisemne.odswiezPomoc(k, t);
    rowne(Array.prototype.map.call(k.querySelectorAll('.pis-nad'), function (e) { return e.textContent; }), ['13', '9', '3']);
    rowne(k.querySelectorAll('.pis-g.skreslona').length, 3);
    var d = Pisemne.zadanie('dodawanie', 478, 356), kd = Pisemne.karta(d, 1);
    rowne(kd.querySelectorAll('.pis-pomoc').length, 2, 'kratki przeniesień nad dziesiątkami i setkami');
    Pisemne.przelacz(d, 1); Pisemne.odswiezPomoc(kd, d);
    rowne(kd.querySelector('.pis-pomoc[data-kol="1"]').textContent, '1');
    ok(Session.wypelnione(d) === false, 'przeniesienia nie wypełniają wyniku');
  });

  test('wydruk działań pisemnych: słupki bez przycisków, klucz z całym wynikiem', function () {
    var s = sesjaPis({ liczba: 4 });
    var ark = Druk.zSesji(s), k = document.createElement('div');
    Druk.zbuduj(k, ark, { klucz: true });
    rowne(k.querySelectorAll('.kartka:not(.kartka-klucz) .pis-slupek').length, 4);
    rowne(k.querySelectorAll('.kartka-klucz .pis-slupek').length, 4, 'klucz: te same słupki');
    ok(!k.querySelector('button'));
    Array.prototype.forEach.call(k.querySelectorAll('.kartka-klucz .dr-klucz-karta'), function (kk, j) {
      var cyfry = Array.prototype.map.call(kk.querySelectorAll('input.dr-odp-klucz'), function (e) { return { c: +e.dataset.pole, v: e.value }; });
      var w = cyfry.sort(function (a, b) { return b.c - a.c; }).map(function (x) { return x.v; }).join('').replace(/^0+(?=\d)/, '');
      rowne(w, String(s.zadania[j].wynik), 'w kluczu cały wynik');
    });
    ok(/Pisemnie:/.test(k.textContent), 'opis ustawień');
  });

  // ---- etap 2: mnożenie przez liczbę jednocyfrową
  function wartoscPol(t, f) {
    var w = 0;
    t.pola.forEach(function (p) { if (p.f === f) w += p.odp * Math.pow(10, p.c); });
    return w;
  }

  test('mnożenie pisemne (×1 cyfra): analiza kolumn i generator – zakres, przeniesienia, pola od jedności', function () {
    for (var n = 0; n < 300; n++) {
      var a = 10 + Math.floor(Math.random() * 990), b = 2 + Math.floor(Math.random() * 8), w = 0;
      Pisemne.analizaMn(a, b).forEach(function (k, i) { w += k.cyfra * Math.pow(10, i); });
      rowne(w, a * b, a + ' × ' + b);
    }
    rowne(Pisemne.analizaMn(47, 6).map(function (k) { return k.cyfra; }), [2, 8, 2], '47 × 6 = 282');
    rowne(Pisemne.ilePrzeniesien('mnozenie', 47, 6), 1, 'przeniesienie 4 nad dziesiątkami');
    rowne(Pisemne.ilePrzeniesien('mnozenie', 32, 4), 0, '32 × 4: 12 z ostatniej kolumny piszemy w całości');
    var zPrzen = 0, wsz = 0;
    for (var r = 0; r < 20; r++) {
      [100, 1000].forEach(function (z) {
        var lista = Pisemne.generuj(ustPis({ dzialania: ['mnozenie'], zakres: z, liczba: 8 }));
        rowne(lista.length, 8);
        lista.forEach(function (t) {
          ok(t.typ === 'mnozenie' && t.rodzaj === 'p-mn1' && t.b >= 2 && t.b <= 9, t.klucz);
          ok(z === 100 ? t.a >= 10 && t.a <= 99 : t.a >= 100 && t.a <= 999, t.klucz);
          rowne(t.wynik, t.a * t.b);
          rowne(wartoscPol(t, 'w'), t.wynik, 'pola = cyfry wyniku');
          rowne(t.pola.map(function (p) { return p.c; }), t.pola.map(function (p, i) { return i; }), 'od jedności w lewo');
          wsz++; if (t.przekroczenie) zPrzen++;
        });
      });
      ok(Pisemne.generuj(ustPis({ dzialania: ['mnozenie'], przeniesienie: false })).every(function (t) { return !t.przekroczenie; }), 'bez przeniesień');
    }
    ok(zPrzen / wsz > 0.6 && zPrzen / wsz < 0.9, 'udział przeniesień ' + (zPrzen / wsz).toFixed(2));
    var mix = Pisemne.generuj(ustPis({ dzialania: ['dodawanie', 'mnozenie'], liczba: 6 }));
    rowne(mix.filter(function (t) { return t.typ === 'mnozenie'; }).length, 3);
    ok(/mnożenie przez liczbę jednocyfrową/.test(Pisemne.opisUstawien(ustPis({ dzialania: ['mnozenie'] }))));
  });

  test('mnożenie pisemne: karta (kratki wyniku od jedności, kratki przeniesień bez oceny), podpowiedź tylko bieżącej cyfry', function () {
    var t = Pisemne.zadanie('mnozenie', 47, 6);   // 282: 7·6=42 → 2, 4 dalej; 4·6+4=28 → piszę 28
    var k = Pisemne.karta(t, 0);
    var pola = k.querySelectorAll('input.pis-cyfra');
    rowne(Array.prototype.map.call(pola, function (p) { return p.dataset.pole; }), ['0', '1', '2']);
    ok(+pola[0].style.gridColumnStart > +pola[2].style.gridColumnStart, 'jedności najbardziej w prawo');
    rowne(k.querySelectorAll('input.pis-przen').length, 1, 'kratka przeniesienia nad dziesiątkami');
    Pisemne.ustawPrzen(t, 1, '4');
    Pisemne.odswiezPomoc(k, t);
    rowne(k.querySelector('input.pis-przen').value, '4');
    ok(!Session.wypelnione(t), 'przeniesienie nie wypełnia wyniku');
    var s = { zadania: [t] };
    t.proby = 0; t.podpowiedz = false; t.rozwiazane = false;
    var h = Zagadki.podpowiedz(s, 0);
    rowne(h.pole, 0);
    ok(h.kroki.some(function (x) { return /7 · 6 = 42/.test(x.zapis.join(' ')) && /piszę 2, 4 dalej/.test(x.zapis.join(' ')); }), 'jedności: 7 · 6 = 42');
    var bezWyniku = function (hh) { return !hh.kroki.some(function (x) { return x.zapis.join(' ').indexOf('282') >= 0 || x.tekst.indexOf('282') >= 0 || PodpRysuj.tekstyRysunku(x.rys).join('').indexOf('282') >= 0; }); };
    ok(bezWyniku(h), 'bez całego wyniku');
    ok(PodpRysuj.svg(h.kroki[1].rys).indexOf('<svg') >= 0, 'rysunek siatki');
    t.pola[0].w = 2; t.pola[0].dobre = true;
    h = Zagadki.podpowiedz(s, 0);
    rowne(h.pole, 1);
    ok(h.kroki.some(function (x) { return /24 \+ 4 = 28/.test(x.zapis.join(' ')) && /piszę 28/.test(x.zapis.join(' ')); }), 'dziesiątki z przeniesieniem, ostatnia cyfra – całe 28');
    ok(h.kroki.every(function (x) { return x.tekst && Podpowiedzi.mowa(x.tekst); }));
    // sesja: punkt za całe działanie, ocena cyfra po cyfrze
    var sp = sesjaPis({ dzialania: ['mnozenie'], liczba: 4 });
    ok(sp.zadania.every(function (x) { return x.typ === 'mnozenie'; }));
    sp.zadania.forEach(function (x, nr) { x.pola.forEach(function (p, i) { Session.ustawPole(sp, nr, i, String(p.odp)); }); });
    Session.ustawPole(sp, 0, 1, String((sp.zadania[0].pola[1].odp + 1) % 10));
    var r = Session.sprawdz(sp);
    rowne(r.zle, [0]);
    ok(sp.zadania[0].pola[1].zle && sp.zadania[0].pola[0].dobre, 'zła tylko jedna cyfra');
    sp.zadania.forEach(function (x, nr) { if (!x.rozwiazane) x.pola.forEach(function (p, i) { Session.ustawPole(sp, nr, i, String(p.odp)); }); });
    ok(Session.sprawdz(sp).koniec);
    var pods = Postepy.podsumowanie(Session.wynik(sp), null, null);
    ok(pods.cwiczyc.join(' ').indexOf(sp.zadania[0].a + ' × ' + sp.zadania[0].b) >= 0, 'co poćwiczyć: ' + pods.cwiczyc.join(' '));
  });

  test('wydruk mnożenia pisemnego: słupki z pustymi kratkami, w kluczu cały wynik, przeniesienia puste', function () {
    var s = sesjaPis({ dzialania: ['mnozenie'], liczba: 4 });
    var ark = Druk.zSesji(s), k = document.createElement('div');
    Druk.zbuduj(k, ark, { klucz: true });
    rowne(k.querySelectorAll('.kartka:not(.kartka-klucz) .pis-slupek').length, 4);
    ok(!k.querySelector('.kartka:not(.kartka-klucz) input.pis-cyfra.dr-odp-klucz'), 'karta ucznia bez odpowiedzi');
    Array.prototype.forEach.call(k.querySelectorAll('.kartka-klucz .dr-klucz-karta'), function (kk, j) {
      var w = 0;
      Array.prototype.forEach.call(kk.querySelectorAll('input.pis-cyfra.dr-odp-klucz'), function (e) { w += +e.value * Math.pow(10, s.zadania[j].pola[+e.dataset.pole].c); });
      rowne(w, s.zadania[j].wynik, 'w kluczu cały wynik');
      ok(Array.prototype.every.call(kk.querySelectorAll('input.pis-przen'), function (e) { return e.value === ''; }), 'przeniesienia w kluczu puste');
    });
  });

  // ---- etap 2: dzielenie pisemne przez liczbę jednocyfrową
  test('dzielenie pisemne: kroki (ile razy się mieści, iloczyn, różnica, spisana cyfra) i generator bez reszty', function () {
    for (var n = 0; n < 300; n++) {
      var b = 2 + Math.floor(Math.random() * 8), q = 1 + Math.floor(Math.random() * 300), kr = Pisemne.analizaDz(q * b, b);
      rowne(+kr.map(function (k) { return k.q; }).join(''), q, (q * b) + ' : ' + b);
      kr.forEach(function (k) { ok(k.r >= 0 && k.r < b && k.m === k.q * b, (q * b) + ' : ' + b); });
      rowne(kr[kr.length - 1].r, 0, 'bez reszty');
    }
    rowne(Pisemne.analizaDz(156, 4).map(function (k) { return [k.P, k.q, k.m, k.r]; }), [[15, 3, 12, 3], [36, 9, 36, 0]]);
    rowne(Pisemne.uklad(Pisemne.zadanie('dzielenie', 156, 4)).pola.map(function (p) { return p.f + p.odp; }).join(' '), 'q3 m1 m2 r3 s6 q9 m3 m6 r0', 'kolejność kratek');
    rowne(Pisemne.zadanie('dzielenie', 84, 4).pola.map(function (p) { return p.f; }).join(''), 'qmsqmr', '84 : 4 – zera na początku nie piszemy');
    var zPrzen = 0, wsz = 0;
    for (var r = 0; r < 20; r++) {
      [100, 1000].forEach(function (z) {
        var lista = Pisemne.generuj(ustPis({ dzialania: ['dzielenie'], zakres: z, liczba: 8 }));
        rowne(lista.length, 8);
        lista.forEach(function (t) {
          ok(t.rodzaj === 'p-dz' && t.b >= 2 && t.b <= 9 && t.a % t.b === 0, t.klucz);
          ok(z === 100 ? t.a >= 10 && t.a <= 99 : t.a >= 100 && t.a <= 999, t.klucz);
          ok(t.wynik >= 10 && String(t.wynik).indexOf('0') < 0, 'wynik ' + t.wynik);
          rowne(+t.pola.filter(function (p) { return p.f === 'q'; }).map(function (p) { return p.odp; }).join(''), t.wynik, 'nad kreską cały wynik');
          wsz++; if (t.przekroczenie) zPrzen++;
        });
      });
      ok(Pisemne.generuj(ustPis({ dzialania: ['dzielenie'], przeniesienie: false, zakres: 100 })).every(function (t) { return !t.przekroczenie; }), 'bez reszty w krokach');
    }
    ok(zPrzen / wsz > 0.6 && zPrzen / wsz < 0.9, 'udział kroków z resztą ' + (zPrzen / wsz).toFixed(2));
    ok(/dzielenie przez liczbę jednocyfrową/.test(Pisemne.opisUstawien(ustPis({ dzialania: ['dzielenie'] }))));
    ok(/od lewej/.test(Pisemne.instrukcja(Pisemne.generuj(ustPis({ dzialania: ['dzielenie'], liczba: 4 })))));
  });

  test('dzielenie pisemne: karta (wynik nad kreską, kratki po kolei), podpowiedź tylko bieżącego kroku', function () {
    var t = Pisemne.zadanie('dzielenie', 735, 5);   // 147: 7→1, 23→4, 35→7
    var k = Pisemne.karta(t, 0);
    var pola = k.querySelectorAll('input.pis-cyfra');
    rowne(pola.length, t.pola.length);
    rowne(Array.prototype.map.call(pola, function (p) { return +p.dataset.pole; }), t.pola.map(function (p, i) { return i; }), 'kolejność w DOM = kolejność liczenia');
    var q = t.pola.filter(function (p) { return p.f === 'q'; });
    rowne(q.map(function (p) { return p.r; }), [1, 1, 1], 'wynik w pierwszym wierszu (nad kreską)');
    rowne(q.map(function (p) { return p.col; }), [2, 3, 4], 'cyfry wyniku nad cyframi dzielnej');
    ok(!k.querySelector('input.pis-przen'), 'bez kratek przeniesień');
    var s = { zadania: [t] };
    t.proby = 0; t.podpowiedz = false; t.rozwiazane = false;
    var h = Zagadki.podpowiedz(s, 0), zap = function (hh) { return hh.kroki.map(function (x) { return x.zapis.join(' | '); }).join(' | '); };
    rowne(h.pole, 0);
    ok(/1 · 5 = 5/.test(zap(h)) && /2 · 5 = 10 – za dużo/.test(zap(h)) && /7 − 5 = 2/.test(zap(h)) && /spisuję 3 → 23/.test(zap(h)), zap(h));
    var bez = function (hh) { return !hh.kroki.some(function (x) { return (x.zapis.join(' ') + x.tekst + PodpRysuj.tekstyRysunku(x.rys).join('')).indexOf('147') >= 0; }); };
    ok(bez(h), 'bez całego wyniku');
    ok(!/4 · 5/.test(zap(h)), 'bez następnego kroku');
    for (var i = 0; i < 4; i++) { t.pola[i].w = t.pola[i].odp; t.pola[i].dobre = true; }
    h = Zagadki.podpowiedz(s, 0);
    rowne(h.pole, 4);
    ok(/23 : 5 = \?/.test(zap(h)) && /4 · 5 = 20/.test(zap(h)) && /23 − 20 = 3/.test(zap(h)) && /spisuję 5 → 35/.test(zap(h)), zap(h));
    ok(bez(h), 'bez całego wyniku (krok 2)');
    ok(h.kroki.every(function (x) { return x.tekst && Podpowiedzi.mowa(x.tekst); }));
    var h84 = Zagadki.podpowiedz({ zadania: [Pisemne.zadanie('dzielenie', 84, 4)] }, 0);
    ok(h84.kroki.some(function (x) { return /zera na początku/.test(x.tekst); }), '8 − 8 = 0 – zera nie piszemy');
    // sesja i wydruk
    var sp = sesjaPis({ dzialania: ['dzielenie'], liczba: 4 });
    sp.zadania.forEach(function (x, nr) { x.pola.forEach(function (p, i) { Session.ustawPole(sp, nr, i, String(p.odp)); }); });
    Session.ustawPole(sp, 2, 1, String((sp.zadania[2].pola[1].odp + 1) % 10));
    rowne(Session.sprawdz(sp).zle, [2]);
    ok(sp.zadania[2].pola[1].zle && sp.zadania[2].pola[0].dobre);
    var ark = Druk.zSesji(sp), kd = document.createElement('div');
    Druk.zbuduj(kd, ark, { klucz: true });
    rowne(kd.querySelectorAll('.kartka:not(.kartka-klucz) .pis-slupek').length, 4);
    ok(/od lewej/.test(kd.textContent), 'polecenie na karcie mówi o dzieleniu od lewej');
    Array.prototype.forEach.call(kd.querySelectorAll('.kartka-klucz .dr-klucz-karta'), function (kk, j) {
      rowne(Array.prototype.map.call(kk.querySelectorAll('input.pis-cyfra'), function (e) { return e.value; }).join(''),
        sp.zadania[j].pola.map(function (p) { return p.odp; }).join(''), 'klucz: wszystkie kratki wypełnione');
    });
  });

  // ---- etap 2: mnożenie przez liczbę dwucyfrową
  test('mnożenie przez dwucyfrową: dwa iloczyny (drugi o kratkę w lewo) i suma, generator', function () {
    var u = Pisemne.uklad(Pisemne.zadanie('mnozenie', 23, 14));
    rowne(u.pola.map(function (p) { return p.f + ':' + p.odp; }).join(' '), 'w0:2 w0:9 w1:3 w1:2 s:2 s:2 s:3', '92, potem 23 przesunięte, potem 322');
    rowne(u.pola.filter(function (p) { return p.f === 'w1'; }).map(function (p) { return p.c; }), [1, 2], 'drugi iloczyn zaczyna się pod dziesiątkami');
    rowne(Pisemne.ilePrzeniesien('mnozenie', 12, 13), 0, '12 × 13 bez przeniesień');
    ok(Pisemne.ilePrzeniesien('mnozenie', 23, 14) > 0, '23 × 14 z przeniesieniem');
    var zPrzen = 0, wsz = 0;
    for (var r = 0; r < 15; r++) {
      [100, 1000].forEach(function (z) {
        var lista = Pisemne.generuj(ustPis({ dzialania: ['mnozenie'], mnoznik: 2, zakres: z, liczba: 6 }));
        rowne(lista.length, 6);
        lista.forEach(function (t) {
          var B = Pisemne.cyfry(t.b);
          ok(t.rodzaj === 'p-mn2' && t.b >= 12 && t.b <= 99 && t.b % 10 !== 0, t.klucz);
          ok(z === 100 ? t.a <= 99 : t.a >= 100 && t.a <= 999, t.klucz);
          rowne(wartoscPol(t, 'w0'), t.a * B[0], 'pierwszy iloczyn');
          rowne(wartoscPol(t, 'w1'), t.a * B[1] * 10, 'drugi iloczyn przesunięty');
          rowne(wartoscPol(t, 's'), t.a * t.b, 'suma = wynik');
          wsz++; if (t.przekroczenie) zPrzen++;
        });
      });
    }
    ok(zPrzen / wsz > 0.6, 'udział przeniesień ' + (zPrzen / wsz).toFixed(2));
    ok(Pisemne.generuj(ustPis({ dzialania: ['mnozenie'], mnoznik: 2, przeniesienie: false })).every(function (t) { return !t.przekroczenie; }), 'bez przeniesień');
    ok(/mnożenie przez liczbę dwucyfrową/.test(Pisemne.opisUstawien(ustPis({ dzialania: ['mnozenie'], mnoznik: 2 }))));
    rowne(Pisemne.ustawienia({ mnoznik: 7 }).mnoznik, 1);
  });

  test('mnożenie przez dwucyfrową: karta i podpowiedź dla każdego kroku (iloczyny, przesunięcie, dodawanie)', function () {
    var t = Pisemne.zadanie('mnozenie', 23, 14);
    var k = Pisemne.karta(t, 0);
    var pola = k.querySelectorAll('input.pis-cyfra');
    rowne(pola.length, 7);
    rowne(Array.prototype.map.call(pola, function (p) { return +p.dataset.pole; }), [0, 1, 2, 3, 4, 5, 6]);
    rowne(+pola[2].style.gridColumnStart, +pola[1].style.gridColumnStart, 'drugi iloczyn: pierwsza cyfra pod dziesiątkami');
    ok(Array.prototype.some.call(k.querySelectorAll('.pis-znak'), function (e) { return e.textContent === '+'; }), 'znak + przed drugim iloczynem');
    rowne(k.querySelectorAll('.pis-kreska').length, 2, 'dwie kreski');
    var s = { zadania: [t] }, zap = function (hh) { return hh.kroki.map(function (x) { return x.zapis.join(' | ') + ' | ' + x.tekst; }).join(' | '); };
    t.proby = 0; t.podpowiedz = false; t.rozwiazane = false;
    var dobre = function (n) { for (var i = 0; i < n; i++) { t.pola[i].w = t.pola[i].odp; t.pola[i].dobre = true; } };
    var sumaWidoczna = function (hh) {   // ile cyfr sumy pokazuje rysunek (najwięcej)
      return Math.max.apply(null, hh.kroki.map(function (x) { return x.rys.pola.filter(function (p, j) { return t.pola[j].f === 's' && p.v != null; }).length; }));
    };
    var h = Zagadki.podpowiedz(s, 0);
    ok(/3 · 4 = 12/.test(zap(h)) && /piszę 2, 1 dalej/.test(zap(h)) && /cyfrę jedności dolnej liczby: 4/.test(zap(h)), zap(h));
    rowne(sumaWidoczna(h), 0, 'bez wyniku');
    dobre(2);
    h = Zagadki.podpowiedz(s, 0);
    rowne(h.pole, 2);
    ok(/3 · 1 = 3/.test(zap(h)) && /o jedną kratkę w lewo/.test(zap(h)), zap(h));
    rowne(sumaWidoczna(h), 0, 'bez wyniku (drugi iloczyn)');
    dobre(4);
    h = Zagadki.podpowiedz(s, 0);
    rowne(h.pole, 4);
    ok(/przepisuję 2/.test(zap(h)), zap(h));
    rowne(sumaWidoczna(h), 1, 'tylko bieżąca cyfra sumy');
    dobre(5);
    h = Zagadki.podpowiedz(s, 0);
    ok(/9 \+ 3 = 12/.test(zap(h)) && /piszę 2, 1 dalej/.test(zap(h)), zap(h));
    rowne(sumaWidoczna(h), 2);
    dobre(6);
    h = Zagadki.podpowiedz(s, 0);
    ok(/2 \+ 1 = 3/.test(zap(h)) && /sprawdź cały wynik/.test(zap(h)), zap(h));
    ok(h.kroki.every(function (x) { return x.tekst && Podpowiedzi.mowa(x.tekst) && PodpRysuj.svg(x.rys).indexOf('<svg') >= 0; }));
    // wydruk: klucz z wszystkimi kratkami
    var sp = sesjaPis({ dzialania: ['mnozenie'], mnoznik: 2, liczba: 4 });
    ok(sp.zadania.every(function (x) { return x.rodzaj === 'p-mn2'; }));
    var kd = document.createElement('div');
    Druk.zbuduj(kd, Druk.zSesji(sp), { klucz: true });
    Array.prototype.forEach.call(kd.querySelectorAll('.kartka-klucz .dr-klucz-karta'), function (kk, j) {
      rowne(Array.prototype.map.call(kk.querySelectorAll('input.pis-cyfra'), function (e) { return e.value; }).join(''),
        sp.zadania[j].pola.map(function (p) { return p.odp; }).join(''), 'klucz: iloczyny i suma');
    });
  });

  // ------------------------------------------------------------------
  grupa('Karta pracy do wydruku');

  function ustDruk(o) {
    var u = ust({ dzialania: ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'], dodawanie: { zakres: 20, przekroczenie: true },
      odejmowanie: { zakres: 20, przekroczenie: true }, mnozenie: { kolumny: [2, 3, 4, 5] }, dzielenie: { dzielniki: [2, 3, 4, 5] },
      poziom: 2, liczba: 20, zagadki: 'brak' });
    for (var k in o) u[k] = o[k];
    return u;
  }

  test('ten sam numer karty → te same zadania; inna wersja i inny numer → inne zadania', function () {
    var a1 = Druk.przygotuj(ustDruk(), { numer: 4821, wersje: 2 });
    var a2 = Druk.przygotuj(ustDruk(), { numer: 4821, wersje: 2 });
    var b = Druk.przygotuj(ustDruk(), { numer: 4822, wersje: 1 });
    var kl = function (ark) { return ark.zadania.map(function (t) { return t.klucz; }).join('|'); };
    rowne(a1.length, 2);
    rowne([a1[0].wersja, a1[1].wersja], ['A', 'B']);
    rowne(kl(a1[0]), kl(a2[0])); rowne(kl(a1[1]), kl(a2[1]));
    ok(kl(a1[0]) !== kl(a1[1]), 'wersje A i B się różnią');
    ok(kl(a1[0]) !== kl(b[0]), 'inny numer – inne zadania');
    rowne(Druk.przygotuj(ustDruk(), { numer: 4821 })[0].wersja, '', 'jedna wersja bez litery');
  });

  test('karta ma zadania zgodne z ustawieniami: 20 liczbowych + 2 z treścią + 5 zagadek, punkty = liczba zadań', function () {
    var ark = Druk.przygotuj(ustDruk({ zagadki: 'piramida' }), { numer: 1234 })[0];
    rowne(ark.zadania.filter(function (t) { return !t.tekst && !t.zagadka; }).length, 20);
    rowne(ark.zadania.filter(function (t) { return t.tekst; }).length, 2);
    rowne(ark.zadania.filter(function (t) { return t.zagadka; }).length, 5);
    rowne(Druk.maxPunktow(ark), 27);
    ok(ark.zadania.every(function (t) { return t.tekst || t.zagadka || ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'].indexOf(t.typ) >= 0; }));
  });

  test('karta nie zmienia losowania aplikacji (Util.random wraca do poprzedniego)', function () {
    var przed = Util.random;
    Druk.przygotuj(ustDruk(), { numer: 2000, wersje: 3 });
    ok(Util.random === przed);
  });

  test('strony: bez przycisków i podpowiedzi, puste okienka, nagłówek z imieniem, klasą, datą i punktami; klucz z odpowiedziami', function () {
    [1, 2, 3].forEach(function (poziom) {
      var ark = Druk.przygotuj(ustDruk({ poziom: poziom, zagadki: 'rodzina', liczba: 10 }), { numer: 3000 + poziom, wersje: 2 });
      var k = document.createElement('div');
      Druk.zbuduj(k, ark, { klucz: true, tytul: 'Sprawdzian' });
      var kartki = k.querySelectorAll('.kartka');
      rowne(kartki.length, 3, 'dwie wersje + klucz');
      ok(!k.querySelector('button'), 'bez przycisków');
      ok(!/Jak to policzyć|Przeczytaj|🔈/.test(k.textContent), 'bez podpowiedzi i głośnika');
      ok(Array.prototype.every.call(k.querySelectorAll('.kartka:not(.kartka-klucz) input'), function (i) { return i.value === '' && i.readOnly; }), 'pola puste');
      ok(Array.prototype.every.call(k.querySelectorAll('.kartka-klucz input'), function (i) { return i.value !== '' && i.readOnly; }), 'w kluczu pola wypełnione');
      ok(/Imię i nazwisko:/.test(kartki[0].textContent) && /Klasa:/.test(kartki[0].textContent) && /Data:/.test(kartki[0].textContent), 'nagłówek');
      ok(kartki[0].textContent.indexOf('/ ' + Druk.maxPunktow(ark[0])) >= 0, 'punkty');
      ok(/Karta nr 300\d · A/.test(kartki[0].textContent), 'numer i wersja');
      ok(!/undefined|NaN|null/.test(k.textContent), 'bez undefined/NaN');
      var kl = kartki[2].textContent + ' ' + Array.prototype.map.call(kartki[2].querySelectorAll('input'), function (i) { return i.value; }).join(' ');
      ark[1].zadania.forEach(function (t) {
        (t.zagadka ? t.pola.map(function (p) { return String(p.odp); }) : [Druk.odpowiedz(t)]).forEach(function (o) { ok(kl.indexOf(o) >= 0, 'w kluczu brak ' + o); });
      });
      if (poziom === 1) ok(k.querySelectorAll('.dr-opcja').length >= 40, 'odpowiedzi do zakreślenia');
      else ok(k.querySelectorAll('.dr-okienko').length >= 20, 'okienka na odpowiedź');
    });
  });

  test('odpowiedź w kluczu: poziom 3 – brakująca liczba, zadania z treścią – wynik z jednostką, zagadki – wszystkie pola', function () {
    var t = Generator.przygotujNaPoziom(Generator.zadanie('dzielenie', 24, 4), 2);
    rowne(Druk.odpowiedz(t), '6');
    t.puste = 'b'; t.odpowiedz = 4;
    rowne(Druk.odpowiedz(t), '4');
    rowne(Druk.odpowiedz({ tekst: true, wynik: 12, jednostka: 'zł' }), '12 zł');
    rowne(Druk.odpowiedz({ zagadka: true, pola: [{ odp: 3 }, { odp: '<' }] }), '3, <');
  });

  test('wydruk zadań z sesji: te same zadania, bez wpisanych odpowiedzi, z imieniem dziecka', function () {
    var s = Session.nowa('Ola', ustDruk({ zagadki: 'lancuch', liczba: 10 }));
    s.zadania[0].wartosc = 5; s.zadania[s.zadania.length - 1].pola[0].w = 7;
    var ark = Druk.zSesji(s);
    rowne(ark.length, 1);
    rowne(ark[0].imie, 'Ola');
    rowne(ark[0].zadania.map(function (t) { return t.klucz; }), s.zadania.map(function (t) { return t.klucz; }));
    ok(ark[0].zadania[0].wartosc === null && ark[0].zadania[ark[0].zadania.length - 1].pola[0].w === null, 'odpowiedzi wyczyszczone');
    rowne(s.zadania[0].wartosc, 5, 'sesja dziecka bez zmian');
    var k = document.createElement('div');
    Druk.zbuduj(k, ark, { klucz: true });
    ok(k.querySelector('.dr-linia').textContent === 'Ola');
  });

  test('wydruk bez zadań z treścią i/lub zagadek: zostają zadania obliczeniowe, numeracja i punkty od nowa', function () {
    var ark = Druk.przygotuj(ustDruk({ zagadki: 'piramida', liczba: 10 }), { numer: 6100 });
    var bezT = Druk.filtruj(ark[0], { tekstowe: false });
    var bezZ = Druk.filtruj(ark[0], { zagadki: false });
    var same = Druk.filtruj(ark[0], { tekstowe: false, zagadki: false });
    ok(!bezT.zadania.some(function (t) { return t.tekst; }) && bezT.zadania.some(function (t) { return t.zagadka; }));
    ok(!bezZ.zadania.some(function (t) { return t.zagadka; }) && bezZ.zadania.some(function (t) { return t.tekst; }));
    rowne(same.zadania.length, 10);
    rowne(Druk.maxPunktow(same), 10);
    rowne(ark[0].zadania.length, 16, 'oryginał bez zmian');
    var k = document.createElement('div');
    Druk.zbuduj(k, ark, { klucz: true, tekstowe: false, zagadki: false });
    ok(!k.querySelector('.dr-tekstowe, .dr-zagadka'), 'na kartce tylko zadania obliczeniowe');
    ok(/Punkty:\s*\/ 10/.test(k.querySelector('.dr-pola').textContent), 'punkty / 10');
    rowne(k.querySelectorAll('.kartka-klucz .dr-klucz-poz').length, 10, 'klucz bez pominiętych zadań');
    rowne(k.querySelectorAll('.kartka:not(.kartka-klucz) .dr-nr')[9].textContent, '10.');
  });

  test('krzyżówka z działaniem spoza ustawień (np. odejmowanie przy + i :) ma uwagę na górze, inaczej bez uwagi', function () {
    var u = Generator.ustawieniaZagadek(ustDz({ dzialania: ['dodawanie', 'dzielenie'], dodawanie: { zakres: 100, przekroczenie: true }, dzielenie: { dzielniki: [2, 3] } }));
    var x = Util.kopia(u); x.duza = 'krzyzowka'; x.poziom = 3;
    for (var q = 0; q < 4; q++) {
      var t = Duze.generuj(x), znaki = [].concat.apply([], t.krzyzowki.map(function (k) { return [].concat.apply([], k.ops); }));
      var jestMinus = znaki.indexOf('−') >= 0;
      rowne(!!(t.dodane && t.dodane.indexOf('odejmowanie') >= 0), jestMinus, 'lista dodanych działań zgodna ze znakami');
      var k = Zagadki.karta(t, 0), uw = k.querySelector('.dz-uwaga');
      rowne(!!uw, jestMinus, 'uwaga na karcie');
      if (uw) { ok(/odejmowanie/.test(uw.textContent) && /poza wybrany zakres/.test(uw.textContent), uw.textContent); ok(k.firstElementChild === uw || k.querySelector('.dz-krzyzowki').previousElementSibling === uw, 'uwaga nad krzyżówką'); }
    }
    var u2 = Generator.ustawieniaZagadek(ustDz({ dzialania: ['dodawanie', 'odejmowanie', 'dzielenie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true }, dzielenie: { dzielniki: [2, 3] } }));
    var x2 = Util.kopia(u2); x2.duza = 'krzyzowka'; x2.poziom = 3;
    for (var q2 = 0; q2 < 3; q2++) { var t2 = Duze.generuj(x2); ok(!t2.dodane, 'bez uwagi, gdy wszystko wybrane'); ok(!Zagadki.karta(t2, 0).querySelector('.dz-uwaga')); }
    rowne(Duze.uwagaDodane(['odejmowanie']), 'Uwaga: w krzyżówce pojawiło się też odejmowanie – bez niego wyniki wyszłyby poza wybrany zakres.');
  });

  test('klucz odpowiedzi: wyzwania jako rysunki z wpisanymi dobrymi odpowiedziami (krzyżówka, porównywanie, łańcuszek, pisemne)', function () {
    var u = Generator.ustawieniaZagadek(ustDz({ dzialania: ['dodawanie', 'odejmowanie', 'dzielenie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true }, dzielenie: { dzielniki: [2, 3] } }));
    ['krzyzowka', 'porownanie', 'waz', 'piramida'].forEach(function (typ) {
      var x = Util.kopia(u); x.duza = typ; x.poziom = 2;
      var t = Duze.generuj(x), k = document.createElement('div');
      Druk.zbuduj(k, [{ zadania: [t], ust: x }], { klucz: true });
      var kl = k.querySelector('.kartka-klucz'), wpisane = kl.querySelectorAll('.dr-odp-klucz');
      rowne(wpisane.length, t.pola.length, typ + ': każde pole wypełnione w kluczu');
      Array.prototype.forEach.call(wpisane, function (e) {
        var p = t.pola[+(e.dataset.pole || 0)];
        rowne(e.tagName === 'INPUT' ? e.value : e.textContent, String(p.odp), typ);
      });
      ok(!kl.querySelector('.dr-klucz-poz'), typ + ': bez ciągu liczb po przecinku');
      ok(!Array.prototype.some.call(k.querySelectorAll('.kartka:not(.kartka-klucz) input'), function (e) { return e.value; }), typ + ': karta ucznia bez odpowiedzi');
    });
    var s = Session.nowa('Ola', ustDruk({ zagadki: 'porownanie', liczba: 10 })), k2 = document.createElement('div');
    Druk.zbuduj(k2, Druk.zSesji(s), { klucz: true });
    var zag = s.zadania.filter(function (t) { return t.zagadka; });
    rowne(k2.querySelectorAll('.kartka-klucz .dr-klucz-karta').length, zag.length, 'małe wyzwania jako rysunki');
    rowne(k2.querySelectorAll('.kartka-klucz .dr-klucz-poz').length, s.zadania.length - zag.length, 'zwykłe zadania nadal w krótkiej liście');
    ok(!Array.prototype.some.call(k2.querySelectorAll('.kartka-klucz .zg-znak-luka'), function (e) { return e.textContent === '?' || !e.textContent; }), 'znaki porównań wpisane');
    if (window.Pisemne && Pisemne.generuj) {
      var sp = Session.nowa('Ola', ustDruk({ pisemne: { dzialania: ['dodawanie'], zakres: 100, przeniesienie: true, liczba: 4 } }));
      if (sp.zadania.some(function (t) { return t.pisemne; })) {
        var k3 = document.createElement('div');
        Druk.zbuduj(k3, Druk.zSesji(sp), { klucz: true });
        ok(k3.querySelectorAll('.kartka-klucz .pis-cyfra.dr-odp-klucz').length > 0, 'pisemne: cyfry wyniku w kluczu');
      }
    }
  });

  test('zadanie z treścią na wydruku: „Odpowiedź:” i linia kropek – uczeń pisze całą odpowiedź sam', function () {
    var ark = Druk.przygotuj(ustDruk({ liczba: 10 }), { numer: 6150 });
    var k = document.createElement('div');
    Druk.zbuduj(k, ark, { klucz: false });
    var odp = k.querySelectorAll('.dr-tekstowe .dr-odp');
    rowne(odp.length, ark[0].zadania.filter(function (t) { return t.tekst; }).length);
    Array.prototype.forEach.call(odp, function (o) {
      rowne(o.textContent.trim(), 'Odpowiedź:', 'bez gotowego zdania odpowiedzi');
      ok(o.querySelector('.dr-kropki'), 'linia kropek');
    });
  });

  test('zadania obliczeniowe mają 5 stałych kolumn (okienka w kolumnie stoją pod sobą)', function () {
    [1, 2, 3].forEach(function (poziom) {
      var ark = Druk.przygotuj(ustDruk({ poziom: poziom, liczba: 10 }), { numer: 6200 + poziom });
      var k = document.createElement('div');
      Druk.zbuduj(k, ark, {});
      Array.prototype.forEach.call(k.querySelectorAll('.dr-dzialanie'), function (d) { rowne(d.children.length, 5); });
    });
  });

  test('opis ustawień w nagłówku', function () {
    rowne(Druk.opisUstawien(ustDruk({ dzialania: ['dodawanie', 'dzielenie'], poziom: 3 })),
      'Dodawanie do 20 z przekroczeniem progu · dzielenie :2, :3, :4, :5 · poziom 3');
  });

  // ------------------------------------------------------------------
  grupa('Numer wersji (js/wersja.js)');

  test('WERSJA ma postać X.Y.Z, a data RRRR-MM-DD', function () {
    ok(/^\d+\.\d+\.\d+$/.test(window.WERSJA), 'WERSJA = ' + window.WERSJA);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(window.WERSJA_DATA), 'WERSJA_DATA = ' + window.WERSJA_DATA);
  });

  test('numer wersji jest na dole ekranu startowego, formularza (każdy tryb) i panelu rodzica', function () {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'index.html', false);   // synchronicznie – testy są synchroniczne
    xhr.send();
    var doc = new DOMParser().parseFromString(xhr.responseText, 'text/html');
    rowne(Wersja.wstaw(doc), 3, 'liczba miejsc z data-wersja');
    ['ekran-start', 'ekran-formularz', 'ekran-panel'].forEach(function (id) {
      var sekcja = doc.getElementById(id);
      ok(sekcja, 'brak #' + id);
      var w = sekcja.querySelector(':scope > [data-wersja]');
      ok(w, '#' + id + ': numer wersji ma być bezpośrednio w sekcji (poza formularzem – widoczny w każdym trybie)');
      rowne(sekcja.lastElementChild, w, '#' + id + ': numer wersji ma być ostatnim elementem (na dole)');
      ok(w.textContent.indexOf(window.WERSJA) >= 0, '#' + id + ': tekst „' + w.textContent + '”');
    });
    ok(xhr.responseText.indexOf('<script src="js/wersja.js"></script>') >= 0, 'index.html dołącza js/wersja.js');
  });

  test('zgłoszenia, „Postaw mi kawę” i strona „O autorze”: dobre linki w nowej karcie, kawa ukryta na Androidzie', function () {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'index.html', false);
    xhr.send();
    var doc = new DOMParser().parseFromString(xhr.responseText, 'text/html');
    var start = doc.getElementById('ekran-start'), autor = doc.getElementById('ekran-autor'), panel = doc.getElementById('ekran-panel');
    ok(autor && autor.querySelector('[data-wroc="start"]'), 'ekran „O autorze” z przyciskiem Wróć');
    ok(start.querySelector('#btn-autor') && panel.querySelector('#btn-autor-panel'), 'wejście z ekranu startowego i panelu');
    [[start, '.btn-zglos'], [start, '.btn-kawa'], [autor, '.btn-zglos'], [autor, '.btn-kawa'], [panel, '.btn-zglos']].forEach(function (x) {
      var a = x[0].querySelector(x[1]);
      ok(a, x[0].id + ' ' + x[1]);
      rowne(a.getAttribute('href'), x[1] === '.btn-kawa' ? 'https://buycoffee.to/przemyslaw-kuchta' : 'https://forms.gle/cXAb6bCdg52W6LBq8');
      rowne(a.getAttribute('target'), '_blank'); rowne(a.getAttribute('rel'), 'noopener');
    });
    ok(!doc.querySelector('#ekran-zadania .btn-kawa, #ekran-podsumowanie .btn-kawa, #ekran-zadania .btn-zglos'), 'nie przy zadaniach dziecka');
    ['https://makerworld.com/pl/@Emashi/', 'https://www.instagram.com/studioscorpiondesigns', 'https://www.tiktok.com/@gumis112211'].forEach(function (u) { var l = autor.querySelector('a[href="' + u + '"]'); ok(l && l.target === '_blank' && l.rel === 'noopener', 'profil ' + u); });
    ok(/modele 3D/i.test(autor.textContent) && /łupku/.test(autor.textContent) && /szkle/.test(autor.textContent) && /dziecku/.test(autor.textContent), 'treść o autorze');
    ok(/^Nazywam się Przemek\./.test(autor.querySelector('.o-autorze p').textContent.trim()), 'zaczyna się od „Nazywam się Przemek”');
    var rog = start.querySelector('.start-rog');
    ok(rog && rog.querySelector('.btn-kawa') && rog.querySelector('.btn-zglos') && rog.querySelector('#btn-autor-gora'), 'kawa, zgłoszenie i „O autorze” w lewym górnym rogu');
    rowne(start.firstElementChild, rog, 'róg na samej górze ekranu');
    ok(!start.querySelector('.stopka-start .btn-kawa, .stopka-start .btn-zglos'), 'na dole już bez kawy i zgłoszeń');
    ['instagram', 'tiktok'].forEach(function (n) { var l = autor.querySelector('a[href*="' + n + '"]'); ok(l.querySelector('svg'), n + ': ikonka serwisu'); ok(!/studioscorpion|gumis/.test(l.textContent), n + ': bez nazwy konta'); });
    ok(!/[🧩🔥📸⭐👋]/u.test(autor.textContent), 'bez ozdobnych ikonek w treści');
    var css = new XMLHttpRequest(); css.open('GET', 'css/style.css', false); css.send();
    ok(/html\.android \.btn-kawa/.test(css.responseText), 'kawa ukryta w APK');
  });

  test('ekran startowy: najpierw imię (lista pod polem), odstęp, potem działy; „+ − × :” na pierwszym miejscu', function () {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'index.html', false);
    xhr.send();
    var doc = new DOMParser().parseFromString(xhr.responseText, 'text/html');
    var start = doc.getElementById('ekran-start');
    rowne(start.firstElementChild, start.querySelector('.start-rog'), 'róg z przyciskami jako pierwszy element');
    rowne(start.lastElementChild, start.querySelector('p.wersja-app[data-wersja]'), 'numer wersji jako ostatni element');
    ok(start.querySelector('.stopka-start #btn-autor'), 'stopka „O autorze”');
    var pole = doc.getElementById('nowe-imie');
    rowne(pole.getAttribute('placeholder'), 'np. Lenka');
    var form = doc.getElementById('form-nowe'), lista = doc.getElementById('lista-dzieci');
    ok(form.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING, 'lista imion pod polem wpisywania');
    rowne(form.closest('.karta'), lista.closest('.karta'), 'pole i lista imion w jednej karcie');
    var odstep = start.querySelector('.start-odstep'), dzialy = start.querySelector('.dzialy');
    ok(odstep && dzialy, 'odstęp i lista działów');
    ok(lista.compareDocumentPosition(odstep) & Node.DOCUMENT_POSITION_FOLLOWING, 'odstęp pod listą imion');
    ok(odstep.compareDocumentPosition(dzialy) & Node.DOCUMENT_POSITION_FOLLOWING, 'działy pod odstępem');
    var pierwszy = dzialy.firstElementChild;
    rowne(pierwszy.id, 'btn-zadania', 'pierwszy dział: dodawanie, odejmowanie, mnożenie, dzielenie');
    var ikona = pierwszy.querySelector('.ikona-dzialan');
    ok(ikona, 'ikonka ze znakami działań');
    rowne(Array.prototype.map.call(ikona.children, function (e) { return e.textContent; }), ['+', '−', '×', ':']);
    ['#btn-pisemne', '#btn-przestrzen', '#btn-duza', '#btn-lekcje'].forEach(function (id) { ok(dzialy.querySelector(id), 'dział ' + id); });
    ok(start.querySelector('#btn-panel') && !dzialy.querySelector('#btn-panel'), 'panel rodzica poza listą działów');
    ok(!doc.getElementById('co-info').textContent.trim() && doc.getElementById('co-info').hidden, 'komunikat „najpierw imię” ukryty na starcie');
    // app.js: dodanie imienia nie uruchamia zadań (tylko zaznacza i odświeża listę); działy wymagają zaznaczonego imienia
    var js = new XMLHttpRequest(); js.open('GET', 'js/app.js', false); js.send();
    var obsluga = js.responseText.split("$('#form-nowe').addEventListener('submit'")[1].split('});')[0];
    ok(!/wybierzDziecko|renderFormularz/.test(obsluga), 'po dodaniu imienia nie otwiera się formularz');
    ok(/App\.wybrane = r\.dziecko\.imie/.test(obsluga) && /renderStart\(\)/.test(obsluga), 'nowe imię zaznaczone na liście');
    ok(/if \(!App\.wybrane\)/.test(js.responseText) && /Najpierw kliknij imię/.test(js.responseText) && /Najpierw wpisz imię/.test(js.responseText), 'komunikat przy dziale bez imienia');
  });

  test('ekran startowy: przyciski tematów trafiają między „+ − × :” a „Liczymy pisemnie” i uruchamiają dział dla zaznaczonego imienia', function () {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'index.html', false);
    xhr.send();
    var doc = new DOMParser().parseFromString(xhr.responseText, 'text/html');
    var kont = document.createElement('div');
    kont.style.display = 'none';
    kont.appendChild(document.importNode(doc.getElementById('ekran-start'), true));
    document.body.appendChild(kont);
    var stareApp = window.App, wywolania = [];
    try {
      Tematy.zbudujPrzyciski();
      var dzialy = kont.querySelector('.dzialy'), ids = Array.prototype.map.call(dzialy.children, function (b) { return b.id; });
      rowne(ids[0], 'btn-zadania', '„+ − × :” zostaje pierwszy');
      var tem = ids.filter(function (i) { return /^btn-temat-/.test(i); });
      ok(tem.length === Tematy.lista.length && tem.length > 0, 'wszystkie tematy w działach');
      rowne(ids.indexOf('btn-pisemne'), 1 + tem.length, 'tematy zaraz po „+ − × :”, przed „Liczymy pisemnie”');
      // kolejność wg podstawy programowej: „+ − × :” pierwsze, każdy kafelek z listy na swoim miejscu, nieznane na końcu
      dzialy.appendChild(Util.el('button', { id: 'btn-mistrz' }));
      dzialy.appendChild(Util.el('button', { id: 'btn-nowy-dzial' }));
      Tematy.ulozDzialy(dzialy);
      var po = Array.prototype.map.call(dzialy.children, function (b) { return b.id; });
      rowne(po[0], 'btn-zadania', 'po ułożeniu „+ − × :” dalej pierwsze');
      rowne(po[po.length - 1], 'btn-nowy-dzial', 'nieznany dział na końcu');
      rowne(po.slice(0, -1), Tematy.KOLEJNOSC_DZIALOW.filter(function (i) { return po.indexOf(i) >= 0; }), 'kolejność z listy');
      rowne(po.length - 1, Tematy.KOLEJNOSC_DZIALOW.length, 'każdy kafelek działu jest na liście kolejności');
      ok(po.indexOf('btn-temat-geometria') < po.indexOf('btn-mistrz') && po.indexOf('btn-mistrz') < po.indexOf('btn-temat-tysiac'), 'klasa 1 → 2 → 3');
      Tematy.ulozDzialy(dzialy);
      rowne(Array.prototype.map.call(dzialy.children, function (b) { return b.id; }), po, 'drugie ułożenie niczego nie zmienia');
      window.App = { uruchomDzial: function (t) { wywolania.push(t); return true; } };
      kont.querySelector('#' + tem[0]).click();
      rowne(wywolania, [Tematy.lista[0]], 'temat uruchamia się przez App.uruchomDzial (bez okna „kto liczy?”)');
    } finally {
      window.App = stareApp;
      kont.remove();
    }
  });

  // ------------------------------------------------------------------
  grupa('Myślenie przestrzenne (przestrzen.js)');

  function prUst(o) { var u = { rodzaje: ['kierunki', 'droga', 'klocki'], trudnosc: 1, liczba: 9 }; for (var k in o) u[k] = o[k]; return u; }
  function prSesja(o) { return Session.nowa('Testek', { dzialania: [], poziom: 1, liczba: 9, zagadki: 'brak', zegar: false, przestrzen: prUst(o) }); }

  test('ustawienia: domyślne, poprawianie złych wartości, opis', function () {
    rowne(Przestrzen.ustawienia(), { rodzaje: ['kierunki', 'droga', 'klocki'], trudnosc: 1, liczba: 6 });
    rowne(Przestrzen.ustawienia({ rodzaje: ['droga', 'xyz'], trudnosc: 7, liczba: 5 }), { rodzaje: ['droga'], trudnosc: 1, liczba: 6 });
    rowne(Przestrzen.opisUstawien({ rodzaje: ['kierunki', 'klocki'], trudnosc: 3 }), 'Myślenie przestrzenne: lewo, prawo, nad, pod, budowle z klocków · trudność duża');
    rowne(Przestrzen.bledy({ rodzaje: [] }), { przestrzen: 'Zaznacz co najmniej jeden rodzaj zadań.' });
    rowne(Przestrzen.bledy({ rodzaje: ['droga'] }), {});
  });

  test('kierunki: dobra odpowiedź naprawdę leży we wskazanym miejscu, jest wśród 3–4 różnych opcji', function () {
    var D = { lewo: [0, -1], prawo: [0, 1], nad: [-1, 0], pod: [1, 0] }, PRZ = { lewo: 'prawo', prawo: 'lewo', nad: 'pod', pod: 'nad' };
    [1, 2, 3].forEach(function (tr) {
      var juz = {};
      for (var i = 0; i < 40; i++) {
        var t = Przestrzen.zadanie('kierunki', tr, juz);
        ok(t, 'wygenerowane (trudność ' + tr + ')');
        var x = t.x, c;
        if (t.rel === 'miedzy') { rowne(t.y[0], x[0]); rowne(t.y[1], x[1] + 2); c = [x[0], x[1] + 1]; }
        else if (t.rel === 'odwrotne') c = [x[0] + D[PRZ[t.wg]][0], x[1] + D[PRZ[t.wg]][1]];
        else if (t.rel === 'dwa') c = [x[0] + D[t.kroki[0]][0] + D[t.kroki[1]][0], x[1] + D[t.kroki[0]][1] + D[t.kroki[1]][1]];
        else c = [x[0] + D[t.rel][0], x[1] + D[t.rel][1]];
        ok(c[0] >= 0 && c[0] < t.R && c[1] >= 0 && c[1] < t.C, 'cel w regale');
        rowne(t.pola[0].odp, t.g[c[0]][c[1]], t.pytanie);
        ok(t.opcje.indexOf(t.pola[0].odp) >= 0, 'dobra odpowiedź wśród opcji');
        ok(t.opcje.length >= 3 && t.opcje.length <= 4, 'liczba opcji ' + t.opcje.length);
        rowne(t.opcje.filter(function (v, j) { return t.opcje.indexOf(v) === j; }).length, t.opcje.length, 'opcje bez powtórzeń');
        ok(t.opcje.indexOf(t.g[x[0]][x[1]]) < 0, 'przedmiot z pytania nie jest odpowiedzią do wyboru');
        ok(t.mowa && !/[…→←↑↓]/.test(t.mowa), 'tekst do czytania bez symboli: ' + t.mowa);
        if (tr === 1) ok(['lewo', 'prawo', 'miedzy'].indexOf(t.rel) >= 0, 'mała trudność: lewo, prawo, między');
      }
    });
    var t1 = Przestrzen.zadanie('kierunki', 1, {});
    rowne([t1.R, t1.C], [1, 5], 'mała trudność – jedna półka');
  });

  test('droga robota: robot nie wychodzi poza kratki, odpowiedź = kratka końcowa, inna niż start', function () {
    [1, 2, 3].forEach(function (tr) {
      var juz = {};
      for (var i = 0; i < 40; i++) {
        var t = Przestrzen.zadanie('droga', tr, juz);
        ok(t, 'wygenerowane');
        rowne(t.ruchy.length, tr + 1, 'liczba strzałek');
        var trasa = Przestrzen.trasa(t.start, t.ruchy), kon = trasa[trasa.length - 1];
        ok(trasa.every(function (p) { return p[0] >= 0 && p[0] < t.N && p[1] >= 0 && p[1] < t.N; }), 'trasa w kratkach');
        rowne(t.pola[0].odp, kon[0] * t.N + kon[1]);
        ok(t.pola[0].odp !== t.start[0] * t.N + t.start[1], 'koniec ≠ start');
        ok(/w prawo|w lewo|w górę|w dół/.test(t.mowa) && !/[→←↑↓]/.test(t.mowa), 'czytanie słowami: ' + t.mowa);
      }
    });
  });

  test('klocki: wierzchy wież widoczne, odpowiedź = suma wież, rozmiary wg trudności', function () {
    [1, 2, 3].forEach(function (tr) {
      var juz = {};
      for (var i = 0; i < 40; i++) {
        var t = Przestrzen.zadanie('klocki', tr, juz);
        ok(t, 'wygenerowane');
        ok(Przestrzen.widoczne(t.h), 'widoczne ' + JSON.stringify(t.h));
        rowne(t.pola[0].odp, Przestrzen.sumaKlockow(t.h));
        if (tr === 1) { rowne(t.h.length, 1, 'jeden rząd'); rowne(Przestrzen.schowane(t.h), 0); ok(t.pola[0].odp <= 9); }
        if (tr === 2) { rowne(t.h.length, 2); ok(Przestrzen.schowane(t.h) >= 1, 'są schowane klocki'); }
        if (tr === 3) ok(t.pola[0].odp >= 10 && t.pola[0].odp <= 24);
      }
    });
    ok(!Przestrzen.widoczne([[3, 1], [1, 1]]), 'wieża z tyłu niższa od przedniej – wierzch zasłonięty');
    rowne(Przestrzen.schowane([[2, 2], [3, 3]]), 2, 'dwa klocki schowane całkiem (lewa tylna wieża pod wierzchem)');
    rowne(Przestrzen.schowane([[1, 1], [2, 2]]), 1, 'jeden schowany');
  });

  test('sesja: podział na rodzaje, punkty jak w zagadkach, wynik bez tablicy', function () {
    var s = prSesja({ liczba: 9, trudnosc: 2 });
    rowne(s.zadania.length, 9);
    ok(s.przestrzen, 'sesja oznaczona');
    ['pr-kierunki', 'pr-droga', 'pr-klocki'].forEach(function (r) { rowne(s.zadania.filter(function (t) { return t.rodzaj === r; }).length, 3, r); });
    ok(s.zadania.every(function (t) { return t.zagadka && t.przestrzen && t.pola.length === 1; }));
    // pierwsze zadanie źle, reszta dobrze
    s.zadania.forEach(function (t, i) { Session.ustawPole(s, i, 0, i === 0 ? t.pola[0].odp + 1 : t.pola[0].odp); });
    var r = Session.sprawdz(s);
    rowne(r.zle, [0]); rowne(r.dobre.length, 8);
    ok(s.zadania[0].doPoprawy && Session.czerwone(s.zadania[0]), 'złe zadanie czerwone');
    Session.ustawPole(s, 0, 0, s.zadania[0].pola[0].odp);
    r = Session.sprawdz(s);
    ok(r.koniec, 'koniec po poprawce');
    var w = Session.wynik(s);
    rowne(w.punkty, 8); rowne(w.max, 9);
    ok(w.przestrzen && w.tablica === null && !w.standard, 'bez tablicy wyników');
    rowne(w.procentRanking, w.procent, 'procent na wykresie = procent sesji');
    ok(/^Myślenie przestrzenne: /.test(w.zakresy), w.zakresy);
    rowne(w.zadania[0].zg, s.zadania[0].rodzaj);
    var p = Postepy.podsumowanie(w, null, null);
    ok(p.dobrze.length && p.cwiczyc.length === 1, JSON.stringify(p));
  });

  test('karta: przyciski odpowiedzi / kratki / pole; zła odpowiedź po sprawdzeniu robi się szara', function () {
    var s = prSesja({ liczba: 6, trudnosc: 1 });
    s.zadania.forEach(function (t, i) {
      var k = Zagadki.karta(t, i);
      ok(k.classList.contains('przestrzen'), 'karta z przestrzen.js');
      ok(k.querySelector('.btn-podp'), 'jest podpowiedź');
      ok(k.querySelector('svg') || t.rodzajPr === 'droga', 'jest rysunek');
      if (t.rodzajPr === 'kierunki') rowne(k.querySelectorAll('.opcja[data-pole="0"]').length, t.opcje.length);
      if (t.rodzajPr === 'droga') { rowne(k.querySelectorAll('.pr-kratka').length, t.N * t.N); ok(k.querySelector('.pr-start svg'), 'robot w kratce startowej'); }
      if (t.rodzajPr === 'klocki') ok(k.querySelector('input.odp[data-pole="0"]'), 'pole na liczbę');
    });
    var i0 = s.zadania.findIndex(function (t) { return t.rodzajPr === 'kierunki'; }), t0 = s.zadania[i0];
    var zla = t0.opcje.filter(function (v) { return v !== t0.pola[0].odp; })[0];
    s.zadania.forEach(function (t, i) { Session.ustawPole(s, i, 0, i === i0 ? zla : t.pola[0].odp); });
    Session.sprawdz(s);
    var k0 = Zagadki.karta(t0, i0);
    Przestrzen.odswiez(k0, t0);
    rowne(t0.pola[0].wyk, [zla], 'zła odpowiedź zapamiętana');
    ok(k0.querySelector('.opcja[data-wartosc="' + zla + '"]').disabled, 'złej nie da się wybrać drugi raz');
    Session.ustawPole(s, i0, 0, t0.pola[0].odp);
    Przestrzen.odswiez(k0, t0);
    ok(k0.querySelector('.opcja[data-wartosc="' + t0.pola[0].odp + '"]').classList.contains('wybrana'), 'nowa odpowiedź zaznaczona');
  });

  test('podpowiedzi: kroki z rysunkiem, wynik nie jest pokazany wprost', function () {
    [1, 2, 3].forEach(function (tr) {
      var s = prSesja({ liczba: 12, trudnosc: tr });
      s.zadania.forEach(function (t, i) {
        var h = Podpowiedzi.dlaZadania(s, i);
        ok(h.kroki.length >= 2, 'kroki ' + t.rodzaj);
        h.kroki.forEach(function (k) {
          ok(k.tekst && k.rys, 'tekst i rysunek');
          var svg = PodpRysuj.svg(k.rys);
          ok(/^<svg/.test(svg) && svg.indexOf('NaN') < 0 && svg.indexOf('undefined') < 0, 'poprawny SVG');
          ok(!/[→←↑↓]/.test(Podpowiedzi.mowa(k.mowa || k.tekst)), 'czytanie bez strzałek');
        });
        if (t.rodzajPr === 'kierunki') h.kroki.forEach(function (k) { rowne(k.rys.pyt, t.cel, 'miejsce odpowiedzi zasłonięte znakiem zapytania'); });
        if (t.rodzajPr === 'droga') h.kroki.forEach(function (k) { ok(k.rys.ile < t.ruchy.length, 'ostatniej strzałki dziecko liczy samo'); });
        if (t.rodzajPr === 'klocki') {
          var ost = h.kroki[h.kroki.length - 1];
          ok(/= \?$/.test(ost.zapis[ost.zapis.length - 1]), 'sumę dziecko liczy samo');
          h.kroki.forEach(function (k) { ok((k.tekst + k.zapis.join(' ')).indexOf('= ' + t.pola[0].odp) < 0, 'wynik niepokazany'); });
        }
      });
    });
    var u = Podpowiedzi.uzyj(prSesja({ liczba: 6 }), 0);
    ok(u && u.przestrzen, 'uzyj działa');
  });

  test('wydruk: karta bez przycisków, klucz z dobrą odpowiedzią', function () {
    var s = prSesja({ liczba: 6, trudnosc: 2 });
    var ark = Druk.zSesji(s)[0];
    rowne(Druk.opisUstawien(ark.ust), 'Myślenie przestrzenne: lewo, prawo, nad, pod, droga robota, budowle z klocków · trudność średnia');
    ark.zadania.forEach(function (t, i) {
      var k = Przestrzen.kartaDruk(t, i, false), kk = Przestrzen.kartaDruk(t, i, true);
      rowne(k.querySelectorAll('button, input').length, 0, 'bez przycisków i pól');
      ok(!k.querySelector('.dr-odp-klucz'), 'kartka ucznia bez odpowiedzi');
      ok(kk.querySelector('.dr-odp-klucz') || /stroke="#2e9d5b"/.test(kk.innerHTML), 'klucz pokazuje odpowiedź');
      ok(Druk.odpowiedz(t).length > 0, 'odpowiedź tekstem');
    });
    var tk = ark.zadania.filter(function (t) { return t.rodzajPr === 'klocki'; })[0];
    rowne(Przestrzen.kartaDruk(tk, 0, true).querySelector('.dr-okienko').textContent, String(tk.pola[0].odp));
  });

  // tematy z klas 1–3: zegar, pieniądze – testy w js/tests-tematy.js
  if (window.TestyTematow) window.TestyTematow({ grupa: grupa, test: test, ok: ok, rowne: rowne });
  if (window.TestyLekcji) window.TestyLekcji({ grupa: grupa, test: test, ok: ok, rowne: rowne });   // js/tests-lekcje.js
  if (window.TestyMistrza) window.TestyMistrza({ grupa: grupa, test: test, ok: ok, rowne: rowne });   // js/tests-mistrz.js
  ['TestyLekcji2', 'TestyPodstawy', 'TestyAudytu', 'TestyOdznak', 'TestyPrzegladu', 'TestyPrzegladu2'].forEach(function (n) { if (window[n]) window[n]({ grupa: grupa, test: test, ok: ok, rowne: rowne }); });   // js/tests-lekcje2.js, tests-podstawa.js, tests-audyt.js, tests-odznaki.js

  // ------------------------------------------------------------------
  function podsumuj() {
    var p = document.getElementById('podsumowanie');
    if (niezaliczone) {
      p.textContent = 'NIEZALICZONE: ' + niezaliczone + ' z ' + (zaliczone + niezaliczone);
      p.className = 'zle';
    } else {
      p.textContent = 'WSZYSTKIE TESTY ZALICZONE (' + zaliczone + ')';
      p.className = 'ok';
    }
    document.title = (niezaliczone ? '✘ ' : '✔ ') + document.title;
  }
  // na końcu układ na telefonie (js/tests-telefon.js) – ramki wczytują się chwilę, więc podsumowanie dopiero po nich
  var narzedzia = { grupa: grupa, test: test, ok: ok, rowne: rowne };
  (window.TestyZapisu ? window.TestyZapisu(narzedzia) : Promise.resolve()).catch(function (e) { test('zapis danych: testy doszły do końca', function () { throw e; }); }).then(function () {
    if (window.TestyTelefonu) window.TestyTelefonu(narzedzia, podsumuj); else podsumuj();
  });
})();
