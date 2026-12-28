/* generator.js – generowanie zadań liczbowych (dodawanie, odejmowanie, mnożenie, dzielenie),
   podział liczby zadań między działania i przygotowanie zadań dla poziomów 1–3. */
(function () {
  'use strict';

  var G = {};

  G.OPERACJE = ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'];
  G.ZNAK = { dodawanie: '+', odejmowanie: '−', mnozenie: '×', dzielenie: ':' };
  G.NAZWA = { dodawanie: 'dodawanie', odejmowanie: 'odejmowanie', mnozenie: 'mnożenie', dzielenie: 'dzielenie' };
  G.DOMYSLNE_DZIELENIE = { dzielniki: [2, 3, 4, 5] };
  G.UDZIAL_PRZEKROCZENIA = 0.7;   // „z przekroczeniem”: około 70% zadań przekracza próg
  G.LIMIT_LATWYCH = 0.2;          // mnożenie: czynnik 0 lub 1 w najwyżej 20% zadań
  G.WAGA_JEDYNKI = 0.12;          // +1 i −1 dozwolone, ale rzadko

  function przekraczaDod(a, b) { return (a % 10) + (b % 10) >= 10; }
  function przekraczaOdj(a, b) { return (a % 10) < (b % 10); }
  G.przekraczaDod = przekraczaDod;
  G.przekraczaOdj = przekraczaOdj;

  function zadanie(typ, a, b) {
    var wynik = typ === 'dodawanie' ? a + b : typ === 'odejmowanie' ? a - b : typ === 'mnozenie' ? a * b : a / b;
    var t = { typ: typ, a: a, b: b, wynik: wynik, znak: G.ZNAK[typ] };
    t.klucz = a + t.znak + b;
    if (typ === 'dodawanie') t.przekroczenie = przekraczaDod(a, b);
    if (typ === 'odejmowanie') t.przekroczenie = przekraczaOdj(a, b);
    if (typ === 'mnozenie') t.latwe = a <= 1 || b <= 1;
    if (typ === 'dzielenie') t.latwe = a === 0 || b === 1 || a === b;   // 0 : n, n : 1, n : n
    return t;
  }
  G.zadanie = zadanie;

  // ---------- Pule wszystkich dozwolonych zadań ----------

  // Dodawanie: oba składniki ≥ 1 (bez +0), suma ≤ N.
  G.pulaDodawanie = function (N) {
    var out = [];
    for (var a = 1; a < N; a++)
      for (var b = 1; a + b <= N; b++) out.push(zadanie('dodawanie', a, b));
    return out;
  };

  // Odejmowanie: odjemna ≤ N, odjemnik ≥ 1 (bez −0), wynik ≥ 1 (bez 14−14).
  G.pulaOdejmowanie = function (N) {
    var out = [];
    for (var a = 2; a <= N; a++)
      for (var b = 1; b < a; b++) out.push(zadanie('odejmowanie', a, b));
    return out;
  };

  // Mnożenie: kolumna ×n to n × (0…10), pokazywane przemiennie (n×k oraz k×n).
  G.pulaMnozenie = function (kolumny) {
    var widziane = {}, out = [];
    kolumny.forEach(function (n) {
      for (var k = 0; k <= 10; k++) {
        [[n, k], [k, n]].forEach(function (p) {
          var t = zadanie('mnozenie', p[0], p[1]);
          if (!widziane[t.klucz]) { widziane[t.klucz] = true; out.push(t); }
        });
      }
    });
    return out;
  };

  // Dzielenie w zakresie tabliczki mnożenia: „przez n” to (n·k) : n dla k = 0…10.
  // Iloraz i dzielnik ≤ 10, bez dzielenia przez 0, zawsze bez reszty.
  G.pulaDzielenie = function (dzielniki) {
    var out = [];
    dzielniki.forEach(function (n) {
      if (n < 1) return;
      for (var k = 0; k <= 10; k++) out.push(zadanie('dzielenie', n * k, n));
    });
    return out;
  };

  // Ustawienia dzielenia (starsze zapisane ustawienia nie mają tego pola).
  G.ustDzielenia = function (ust) { return (ust && ust.dzielenie && ust.dzielenie.dzielniki) ? ust.dzielenie : G.DOMYSLNE_DZIELENIE; };

  // Liczba różnych zadań, które można wylosować dla danego działania i ustawień.
  G.rozmiarPuli = function (typ, ust) {
    if (typ === 'mnozenie') return G.pulaMnozenie(ust.mnozenie.kolumny).length;
    if (typ === 'dzielenie') return G.pulaDzielenie(G.ustDzielenia(ust).dzielniki).length;
    var pula = typ === 'dodawanie' ? G.pulaDodawanie(ust.dodawanie.zakres) : G.pulaOdejmowanie(ust.odejmowanie.zakres);
    if (!ust[typ].przekroczenie) pula = pula.filter(function (t) { return !t.przekroczenie; });
    return pula.length;
  };

  // ---------- Losowanie ----------

  function waga(t) {
    if (t.typ !== 'mnozenie' && (t.a === 1 || t.b === 1)) return G.WAGA_JEDYNKI;
    return 1;
  }

  // Losowanie ważone bez powtórzeń: zwraca najwyżej n elementów puli.
  function losujBezPowtorzen(pula, n, juz) {
    var dostepne = pula.filter(function (t) { return !juz[t.klucz]; });
    var wynik = [];
    while (wynik.length < n && dostepne.length) {
      var suma = 0, i;
      for (i = 0; i < dostepne.length; i++) suma += waga(dostepne[i]);
      var r = Util.random() * suma;
      for (i = 0; i < dostepne.length - 1; i++) { r -= waga(dostepne[i]); if (r < 0) break; }
      var t = dostepne.splice(i, 1)[0];
      juz[t.klucz] = true;
      wynik.push(t);
    }
    return wynik;
  }

  // Gdy pula jest za mała (np. tylko kolumna ×7 i 30 zadań), trzeba coś powtórzyć.
  // Dobieramy wtedy zadania z puli od nowa, najrzadziej powtarzane.
  function uzupelnijPowtorzeniami(wynik, pula, n) {
    var licznik = {};
    wynik.forEach(function (t) { licznik[t.klucz] = (licznik[t.klucz] || 0) + 1; });
    while (wynik.length < n && pula.length) {
      var min = Infinity;
      pula.forEach(function (t) { min = Math.min(min, licznik[t.klucz] || 0); });
      var kandydaci = Util.tasuj(pula.filter(function (t) { return (licznik[t.klucz] || 0) === min; }));
      for (var i = 0; i < kandydaci.length && wynik.length < n; i++) {
        var t = kandydaci[i];
        licznik[t.klucz] = (licznik[t.klucz] || 0) + 1;
        wynik.push(Util.kopia(t));
      }
    }
    return wynik;
  }

  // wymuszone – zadania wybrane wcześniej ze słabych punktów (weak.js); liczą się do n i do udziału 70%.
  function generujDodOdj(typ, n, opcje, wymuszone) {
    var pula = typ === 'dodawanie' ? G.pulaDodawanie(opcje.zakres) : G.pulaOdejmowanie(opcje.zakres);
    var bez = pula.filter(function (t) { return !t.przekroczenie; });
    var prz = pula.filter(function (t) { return t.przekroczenie; });
    var juz = {}, wynik = (wymuszone || []).slice(0, n);
    wynik.forEach(function (t) { juz[t.klucz] = true; });
    if (!opcje.przekroczenie) {
      wynik = wynik.concat(losujBezPowtorzen(bez, n - wynik.length, juz));
      return uzupelnijPowtorzeniami(wynik, bez, n);
    }
    var wymPrz = wynik.filter(function (t) { return t.przekroczenie; }).length;
    var nPrz = Math.max(0, Math.min(Math.round(n * G.UDZIAL_PRZEKROCZENIA) - wymPrz, n - wynik.length));
    wynik = wynik.concat(losujBezPowtorzen(prz, nPrz, juz));
    wynik = wynik.concat(losujBezPowtorzen(bez, n - wynik.length, juz));
    if (wynik.length < n) wynik = wynik.concat(losujBezPowtorzen(prz, n - wynik.length, juz));
    return uzupelnijPowtorzeniami(wynik, pula, n);
  }

  // Mnożenie i dzielenie (tabliczka): łatwe zadania (×0, ×1, 0 :, : 1, n : n) najwyżej w 20%.
  function generujTabliczke(n, pula, wymuszone) {
    var latwe = pula.filter(function (t) { return t.latwe; });
    var trudne = pula.filter(function (t) { return !t.latwe; });
    var juz = {}, wynik = (wymuszone || []).slice(0, n);
    wynik.forEach(function (t) { juz[t.klucz] = true; });
    if (!trudne.length) {
      // wybrano wyłącznie kolumny ×0 i/lub ×1 – limit nie obowiązuje
      wynik = wynik.concat(losujBezPowtorzen(latwe, n - wynik.length, juz));
      return uzupelnijPowtorzeniami(wynik, pula, n);
    }
    var maxLatwych = Math.floor(n * G.LIMIT_LATWYCH);
    var naturalnie = Math.round(n * latwe.length / pula.length);
    var wymLatwe = wynik.filter(function (t) { return t.latwe; }).length;
    var ileLatwych = Math.max(0, Math.min(maxLatwych, naturalnie, latwe.length) - wymLatwe);
    wynik = wynik.concat(losujBezPowtorzen(trudne, Math.max(0, n - ileLatwych - wynik.length), juz));
    // zwykle dobiera dokładnie ileLatwych; więcej tylko wtedy, gdy zabrakło trudnych
    wynik = wynik.concat(losujBezPowtorzen(latwe, n - wynik.length, juz));
    // jeśli nadal brakuje (bardzo mała pula), dobieramy z powtórzeniami – najpierw trudne
    if (wynik.length < n) wynik = uzupelnijPowtorzeniami(wynik, trudne, n);
    return wynik.slice(0, n);
  }

  // ---------- Podział liczby zadań ----------

  // Po równo między wybrane działania, resztę losowo: 10 zadań i 3 działania → 4/3/3,
  // 10 zadań i 4 działania → 3/3/2/2, 30 zadań i 4 działania → 8/8/7/7 (w losowej kolejności).
  G.podzial = function (liczba, operacje) {
    var k = operacje.length, wynik = {};
    var baza = Math.floor(liczba / k), reszta = liczba % k;
    var szczesliwe = Util.tasuj(operacje).slice(0, reszta);
    operacje.forEach(function (op) { wynik[op] = baza + (szczesliwe.indexOf(op) >= 0 ? 1 : 0); });
    return wynik;
  };

  G.liczbaTekstowych = function (liczba) { return liczba / 10; };

  // ---------- Poziomy trudności ----------

  function przestawCyfry(w) {
    if (w < 10 || w > 99) return null;
    var r = (w % 10) * 10 + Math.floor(w / 10);
    return r !== w && w % 10 !== 0 ? r : null;
  }

  // Wiarygodne złe odpowiedzi do poziomu 1.
  G.zleOdpowiedzi = function (t, ile) {
    ile = ile || 3;
    var w = t.wynik, a = t.a, b = t.b;
    var bliskie = [], inne = [];
    if (t.typ === 'dzielenie') {
      bliskie.push(w + 1, w - 1, b);
      if (b > 1 && a % (b - 1) === 0) bliskie.push(a / (b - 1));
      if (a % (b + 1) === 0) bliskie.push(a / (b + 1));
      inne.push(w + 2, w - 2, a - b, a);
      if (w === 0) bliskie.push(1, b);
      if (b === 1) bliskie.push(1, a + 1);
    } else if (t.typ === 'mnozenie') {
      bliskie.push(a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b);
      inne.push(w + 1, w - 1, w + 10, w - 10, przestawCyfry(w));
      if (w === 0) bliskie.push(a + b, Math.max(a, b), 1, 10);
      if (a === 1 || b === 1) bliskie.push(a + b, Math.max(a, b) + 1);
    } else {
      bliskie.push(w + 1, w - 1, w + 10, w - 10);
      inne.push(w + 2, w - 2, przestawCyfry(w));
      if (t.typ === 'odejmowanie' && t.przekroczenie) {
        // typowy błąd: odjęcie mniejszej cyfry jedności od większej
        var zla = (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs(a % 10 - b % 10);
        bliskie.push(zla);
      }
    }
    function ok(x) { return x != null && x >= 0 && x !== w && Math.floor(x) === x; }
    var wynik = [];
    function dodaj(lista) {
      Util.tasuj(lista).forEach(function (x) {
        if (wynik.length < ile && ok(x) && wynik.indexOf(x) < 0) wynik.push(x);
      });
    }
    dodaj(bliskie);
    dodaj(inne);
    for (var d = 3; wynik.length < ile; d++) dodaj([w + d, w - d]);
    return wynik;
  };

  // Ustawia, którego pola szuka dziecko (puste) i jaka jest poprawna odpowiedź.
  G.przygotujNaPoziom = function (t, poziom) {
    t.poziom = poziom;
    t.puste = 'wynik';
    if (poziom === 3) {
      var mozliwe = ['a', 'b', 'wynik'];
      // w ☐ × 0 = 0 pasuje każda liczba – przy zerze puste pole jest w wyniku
      if (t.typ === 'mnozenie' && (t.a === 0 || t.b === 0)) mozliwe = ['wynik'];
      // w 0 : ☐ = 0 też pasuje każda liczba (oprócz zera)
      if (t.typ === 'dzielenie' && t.a === 0) mozliwe = ['a', 'wynik'];
      t.puste = mozliwe[Math.floor(Util.random() * mozliwe.length)];
    }
    t.odpowiedz = t[t.puste];
    if (poziom === 1) t.opcje = Util.tasuj([t.wynik].concat(G.zleOdpowiedzi(t, 3)));
    return t;
  };

  // ---------- Generowanie całego zestawu ----------

  // ust: { dzialania:[...], dodawanie:{zakres, przekroczenie}, odejmowanie:{...},
  //        mnozenie:{kolumny:[...]}, poziom, liczba }
  // slabe (opcjonalnie) – pozycje słabych punktów dziecka (Slabe.lista); najwyżej 30% zadań.
  G.pulaDlaUstawien = function (op, ust) {
    if (op === 'mnozenie') return G.pulaMnozenie(ust.mnozenie.kolumny);
    if (op === 'dzielenie') return G.pulaDzielenie(G.ustDzielenia(ust).dzielniki);
    var pula = op === 'dodawanie' ? G.pulaDodawanie(ust.dodawanie.zakres) : G.pulaOdejmowanie(ust.odejmowanie.zakres);
    return ust[op].przekroczenie ? pula : pula.filter(function (t) { return !t.przekroczenie; });
  };

  // Zagadki i duże zagadki nie mają osobnych wersji z dzieleniem: dzielenie przez n to tabliczka
  // mnożenia od tyłu, więc zagadki dostają mnożenie z kolumnami dzielników (rodzina działań, grupy…).
  G.ustawieniaZagadek = function (ust) {
    if (!ust || ust.dzialania.indexOf('dzielenie') < 0) return ust;
    var u = Util.kopia(ust), dz = G.ustDzielenia(ust).dzielniki;
    var kol = u.dzialania.indexOf('mnozenie') >= 0 ? u.mnozenie.kolumny.slice() : [];
    dz.forEach(function (n) { if (kol.indexOf(n) < 0) kol.push(n); });
    // dzielenie zostaje (wyzwania z „:”, decyzja rodzica 06.12.2026); mnożenie dzielników dochodzi jako działanie odwrotne
    if (u.dzialania.indexOf('mnozenie') < 0) { u.dzialania.splice(u.dzialania.indexOf('dzielenie'), 0, 'mnozenie'); u.mnozenieOdwrotne = true; }
    u.dzielenie = { dzielniki: dz.slice() };
    u.mnozenie = { kolumny: kol.sort(function (x, y) { return x - y; }) };
    return u;
  };

  G.generuj = function (ust, slabe) {
    var podzial = G.podzial(ust.liczba, ust.dzialania);
    var wszystkie = [], wybrane = {};
    if (slabe && slabe.length && window.Slabe) {
      var pule = {};
      ust.dzialania.forEach(function (op) { pule[op] = G.pulaDlaUstawien(op, ust); });
      wybrane = Slabe.wybierz(slabe, pule, podzial, ust.liczba);
      Object.keys(wybrane).forEach(function (op) { wybrane[op].forEach(function (t) { t.slaby = Slabe.klucz(t); }); });
    }
    ust.dzialania.forEach(function (op) {
      var n = podzial[op];
      var lista = (op === 'mnozenie' || op === 'dzielenie') ? generujTabliczke(n, G.pulaDlaUstawien(op, ust), wybrane[op]) : generujDodOdj(op, n, ust[op], wybrane[op]);
      wszystkie = wszystkie.concat(lista);
    });
    wszystkie = Util.tasuj(wszystkie);
    // unikamy dwóch identycznych zadań obok siebie (gdy pula wymusiła powtórzenia)
    for (var i = 1; i < wszystkie.length; i++) {
      if (wszystkie[i].klucz === wszystkie[i - 1].klucz) {
        var k = wszystkie[i].klucz, gdzie = -1, j;
        for (j = i + 1; j < wszystkie.length && gdzie < 0; j++) if (wszystkie[j].klucz !== k) gdzie = j;
        // na końcu listy: miejsce wcześniej, gdzie żaden sąsiad nie jest taki sam (ani tu, ani tam)
        for (j = 0; j < i - 1 && gdzie < 0; j++) {
          var inny = function (n) { return !wszystkie[n] || wszystkie[n].klucz !== k; };
          if (inny(j) && inny(j - 1) && inny(j + 1)) gdzie = j;
        }
        if (gdzie >= 0) { var x = wszystkie[i]; wszystkie[i] = wszystkie[gdzie]; wszystkie[gdzie] = x; }
      }
    }
    return wszystkie.map(function (t, idx) {
      var z = Util.kopia(t);
      z.nr = idx + 1;
      return G.przygotujNaPoziom(z, ust.poziom);
    });
  };

  // Ustawienia „+ − × :” na początek, gdy dziecko nie ma wybranej klasy (app.js, klasy.js).
  G.DOMYSLNE = { dzialania: ['dodawanie'], dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 20, przekroczenie: false },
    mnozenie: { kolumny: [2, 3, 4, 5] }, dzielenie: { dzielniki: [2, 3, 4, 5] }, poziom: 2, liczba: 20, zagadki: 'brak', zegar: false };

  window.Generator = G;
})();
