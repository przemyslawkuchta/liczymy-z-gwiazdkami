/* session.js – logika sesji bez interfejsu: tworzenie, wpisywanie odpowiedzi,
   sprawdzanie, wynik końcowy. Stan sesji to zwykły obiekt JSON (zapis i wznawianie). */
(function () {
  'use strict';

  var Session = {};

  function czyTekstoweDostepne() { return !!(window.SZABLONY_TEKSTOWE && window.Tekstowe); }

  // Zagadka (t.zagadka) ma kilka pól w t.pola (puzzles.js); zwykłe zadanie – jedno pole t.wartosc.
  Session.wypelnione = function (t) {
    return t.zagadka ? t.pola.every(function (p) { return p.w !== null; }) : t.wartosc !== null;
  };

  // Zadania z treścią są na końcu listy zadań (t.tekst = true), pod zadaniami liczbowymi.
  // slabe (opcjonalnie) – lista słabych punktów dziecka (weak.js), najwyżej 30% zadań liczbowych.
  Session.nowa = function (imie, ust, slabe) {
    if (ust.duza && window.Duze) return Session.nowaDuza(imie, ust);
    if (ust.pisemne && window.Pisemne) return Session.nowaPisemna(imie, ust);
    if (ust.temat && window.Tematy) return Tematy.nowaSesja(imie, ust);   // tematy z klas 1–3: zegar, pieniądze (tematy.js)
    if (ust.przestrzen && window.Przestrzen) return Przestrzen.nowaSesja(imie, ust);   // myślenie przestrzenne (przestrzen.js)
    var liczbowe = Generator.generuj(ust, slabe);
    var tekstowe = czyTekstoweDostepne() ? Tekstowe.generuj(ust, Generator.liczbaTekstowych(ust.liczba)) : [];
    tekstowe.forEach(function (t, i) { t.nr = liczbowe.length + i + 1; });
    // zagadki (etap 4): blok 5 zagadek wybranego typu na samym końcu, pod zadaniami z treścią
    var zagadki = (window.Zagadki && ust.zagadki && ust.zagadki !== 'brak') ? Zagadki.generuj(Generator.ustawieniaZagadek(ust)) : [];
    zagadki.forEach(function (t, i) { t.nr = liczbowe.length + tekstowe.length + i + 1; });
    var zadania = liczbowe.concat(tekstowe, zagadki).map(function (t) {
      t.wartosc = null;        // aktualna odpowiedź dziecka (liczba) albo null
      t.proby = 0;             // liczba błędnych sprawdzeń
      t.podpowiedz = false;    // czy użyto „Jak to policzyć?” (za pierwszym razem 0,5 pkt zamiast 1)
      t.liczydlo = false;      // czy odpowiedź wpisano po liczeniu na liczydle (nie podnosi opanowania w Mistrzu tabliczki)
      t.metoda = null;         // id metody podpowiedzi przypisanej do zadania (hints.js) – stała po wznowieniu
      t.rozwiazane = false;
      t.punkty = null;
      t.doPoprawy = false;     // po błędzie trzeba zmienić odpowiedź przed kolejnym sprawdzeniem
      t.wykluczone = [];       // poziom 1: wyszarzone złe odpowiedzi
      return t;
    });
    return {
      id: Util.id(),
      imie: imie,
      ustawienia: Util.kopia(ust),
      zadania: zadania,
      tekstowe: tekstowe.length,
      zagadki: zagadki.length,  // liczba zagadek (są też w zadaniach, z polem zagadka: true)
      czasMs: 0,
      rozpoczeto: new Date().toISOString(),
      zapisano: Date.now(),
      sprawdzen: 0
    };
  };

  // Duża zagadka (big-puzzles.js): osobny tryb, jedna sesja = jedno zadanie o wielu polach (ust.duza = typ, ust.poziom = wielkość).
  Session.nowaDuza = function (imie, ust) {
    var t = Duze.generuj(Generator.ustawieniaZagadek(ust));
    t.wartosc = null; t.proby = 0; t.podpowiedz = false; t.metoda = null; t.rozwiazane = false;
    t.punkty = null; t.doPoprawy = false; t.wykluczone = [];
    return {
      id: Util.id(), imie: imie, ustawienia: Util.kopia(ust), duza: ust.duza, zadania: [t],
      tekstowe: 0, zagadki: 1, czasMs: 0, rozpoczeto: new Date().toISOString(), zapisano: Date.now(), sprawdzen: 0
    };
  };

  // Działania pisemne (pisemne.js): osobny tryb, kilka działań w słupku; każde jak zagadka (punkt za całe działanie).
  Session.nowaPisemna = function (imie, ust) {
    var zad = Pisemne.generuj(ust.pisemne).map(function (t) {
      t.wartosc = null; t.proby = 0; t.podpowiedz = false; t.metoda = null; t.rozwiazane = false;
      t.punkty = null; t.doPoprawy = false; t.wykluczone = [];
      return t;
    });
    return {
      id: Util.id(), imie: imie, ustawienia: Util.kopia(ust), pisemne: true, zadania: zad,
      tekstowe: 0, zagadki: zad.length, czasMs: 0, rozpoczeto: new Date().toISOString(), zapisano: Date.now(), sprawdzen: 0
    };
  };

  // Pola dużej zagadki: { pol, dobre, puste } (do napisów na ekranie).
  Session.polaDuzej = function (s) {
    var t = s.zadania[0], dobre = 0, puste = 0;
    t.pola.forEach(function (p) { if (p.dobre) dobre++; else if (p.w === null || p.zle) puste++; });
    return { pol: t.pola.length, dobre: dobre, puste: puste };
  };

  // Liczydło: ruch koralików „czeka” na najbliższą wpisaną odpowiedź – to zadanie liczono na liczydle.
  Session.liczydloRuch = function (s) { if (s) s.liczydloCzeka = true; };
  Session.poWpisaniu = function (s, nr) {
    if (!s || !s.liczydloCzeka || !s.zadania[nr]) return;
    s.zadania[nr].liczydlo = true;
    s.liczydloCzeka = false;
  };

  Session.ustawOdpowiedz = function (s, nr, wartosc) {
    var t = s.zadania[nr];
    if (!t || t.rozwiazane) return;
    if (t.zagadka) return Session.ustawPole(s, nr, 0, wartosc);
    var przed = t.wartosc;
    if (wartosc === '' || wartosc == null) t.wartosc = null;
    else {
      var v = parseInt(wartosc, 10);
      if (isNaN(v)) return;
      if (t.poziom === 1 && t.wykluczone.indexOf(v) >= 0) return;
      t.wartosc = v;
    }
    t.doPoprawy = Session.taSamaZla(t);
    t.znowu = t.doPoprawy && (!!t.znowu || przed !== t.wartosc);
  };

  // Czy w zadaniu znów stoi odpowiedź, którą sprawdzenie już odrzuciło? (Sprawdzenie jej jeszcze raz zabrałoby tylko punkty.)
  Session.taSamaZla = function (t) {
    if (t.rozwiazane) return false;
    return t.zagadka ? t.pola.some(function (p) { return !p.dobre && p.zlaW != null && p.w === p.zlaW; }) : t.zlaW != null && t.wartosc === t.zlaW;
  };

  // Czy dziecko samo wpisało odrzuconą odpowiedź jeszcze raz? (Zaraz po sprawdzeniu stoi ona w polu, ale to dopiero pierwszy raz.)
  Session.wpisanaZnowu = function (t) {
    return Session.taSamaZla(t) && (t.zagadka ? t.pola.some(function (p) { return p.zle && p.znowu; }) : !!t.znowu);
  };

  // Zagadka: jedno z pól (liczba albo znak <, >, = przy porównywaniu).
  Session.ustawPole = function (s, nr, i, wartosc) {
    var t = s.zadania[nr];
    if (!t || !t.zagadka || t.rozwiazane) return;
    var p = t.pola[i];
    if (!p || p.dobre) return;
    var przed = p.w;
    if (wartosc === '' || wartosc == null) p.w = null;
    else if (typeof p.odp === 'string') {
      if (['<', '>', '='].indexOf(wartosc) < 0 || p.wyk.indexOf(wartosc) >= 0) return;
      p.w = wartosc;
    } else {
      var v = parseInt(wartosc, 10);
      if (isNaN(v)) return;
      p.w = v;
    }
    p.zle = p.zlaW != null && p.w === p.zlaW;   // ta sama zła odpowiedź drugi raz to nie poprawka
    p.znowu = p.zle && (!!p.znowu || przed !== p.w);
    t.doPoprawy = t.pola.some(function (q) { return q.zle; });
  };

  // Czy zadanie ma być czerwone (po błędzie, przed poprawieniem).
  Session.czerwone = function (t) {
    if (t.rozwiazane || !t.proby) return false;
    if (t.zagadka) return t.doPoprawy || !Session.wypelnione(t);
    return t.doPoprawy || (t.poziom === 1 && t.wartosc === null);
  };

  // Czy można kliknąć „Gotowe, sprawdź wyniki”.
  Session.gotowaDoSprawdzenia = function (s) {
    var nierozw = s.zadania.filter(function (t) { return !t.rozwiazane; });
    return nierozw.length > 0 && nierozw.every(function (t) { return Session.wypelnione(t) && !t.doPoprawy; });
  };

  Session.ilePustych = function (s) {
    return s.zadania.filter(function (t) { return !t.rozwiazane && (!Session.wypelnione(t) || t.doPoprawy); }).length;
  };

  // Zwraca { dobre:[nr], zle:[nr], koniec:bool }
  Session.sprawdz = function (s) {
    var wynik = { dobre: [], zle: [], koniec: false };
    if (!Session.gotowaDoSprawdzenia(s)) return wynik;
    s.sprawdzen++;
    s.zadania.forEach(function (t, i) {
      if (t.rozwiazane) return;
      if (t.duza) {
        // duża zagadka: każde pole osobno – dobre od razu 1 pkt (pole pokazane w podpowiedzi 0,5), po poprawce 0
        var calosc = true;
        t.pola.forEach(function (p) {
          if (p.dobre) return;
          if (p.w === p.odp) { p.dobre = true; p.zle = false; p.pkt = p.pr ? 0 : (p.podp ? 0.5 : 1); return; }
          calosc = false;
          p.pr = (p.pr || 0) + 1;
          if (typeof p.odp === 'string') { p.wyk.push(p.w); p.w = null; }
          else { p.zle = true; p.zlaW = p.w; p.znowu = false; }
        });
        if (calosc) {
          t.rozwiazane = true;
          t.punkty = t.pola.reduce(function (a, p) { return a + (p.pkt || 0); }, 0);
          wynik.dobre.push(i);
        } else {
          t.proby++;
          t.doPoprawy = t.pola.some(function (p) { return p.zle; });
          wynik.zle.push(i);
        }
        return;
      }
      if (t.zagadka) {
        // jedno zadanie: dobrze, gdy wszystkie pola są dobre; dobre pola blokujemy, złe – do poprawy
        if (t.temat && window.Tematy) Tematy.normalizuj(t);   // inne dobre odpowiedzi pola (p.alt), np. 15:00 zamiast 3:00
        var wszystkie = t.pola.every(function (p) { return p.w === p.odp; });
        if (wszystkie) {
          t.pola.forEach(function (p) { p.dobre = true; p.zle = false; });
          t.rozwiazane = true;
          t.punkty = Scoring.punktyZaZadanie(t.proby, t.podpowiedz);
          wynik.dobre.push(i);
        } else {
          t.proby++;
          t.pola.forEach(function (p) {
            if (p.w === p.odp) { p.dobre = true; return; }
            if (typeof p.odp === 'string') { p.wyk.push(p.w); p.w = null; }   // zły znak – wyszarzony
            else { p.zle = true; p.zlaW = p.w; p.znowu = false; }
          });
          t.doPoprawy = t.pola.some(function (p) { return p.zle; });
          wynik.zle.push(i);
        }
        return;
      }
      if (t.wartosc === t.odpowiedz) {
        t.rozwiazane = true;
        t.punkty = Scoring.punktyZaZadanie(t.proby, t.podpowiedz);
        wynik.dobre.push(i);
      } else {
        t.proby++;
        if (t.poziom === 1) {
          t.wykluczone.push(t.wartosc);
          t.wartosc = null;
        } else {
          t.doPoprawy = true; t.zlaW = t.wartosc; t.znowu = false;
        }
        wynik.zle.push(i);
      }
    });
    // bliźniak zrobiony od razu i bez podpowiedzi oddaje punkt stracony przy zadaniu nad nim
    wynik.dobre.forEach(function (i) {
      var t = s.zadania[i], nad = s.zadania[i - 1];
      if (t.blizniak && nad && nad.pokazane && t.proby === 0 && !t.podpowiedz) { nad.punkty = Math.max(0, nad.punkty); nad.odzyskany = true; }
    });
    wynik.koniec = Session.wszystkoRozwiazane(s);
    return wynik;
  };

  // ------------------------------------------------------------------ „Pokaż rozwiązanie” i zadanie bliźniacze (28.12.2026)
  // Sesja kończy się dopiero, gdy wszystko jest dobrze, więc dziecko, które utknęło, musi mieć wyjście: po 3 nieudanych próbach
  // może zobaczyć rozwiązanie. Punkty jak za trzecią próbę (−1), żeby poddanie się nie opłacało się bardziej niż liczenie.
  // Zaraz potem dostaje podobne zadanie na innych liczbach (t.blizniak); zrobione od razu dobrze oddaje stracony punkt.
  // Bliźniak nie liczy się do liczby zadań, procentu ani historii.
  Session.PROBY_DO_POKAZANIA = 3;
  Session.moznaPokazac = function (t) { return !!t && !t.rozwiazane && t.proby >= Session.PROBY_DO_POKAZANIA; };
  Session.wszystkoRozwiazane = function (s) { return s.zadania.every(function (t) { return t.rozwiazane; }); };

  Session.pokazRozwiazanie = function (s, nr) {
    var t = s.zadania[nr];
    if (!Session.moznaPokazac(t)) return false;
    if (t.zagadka) {
      t.pola.forEach(function (p) {
        if (t.duza && !p.dobre) p.pkt = 0;
        p.w = p.odp; p.dobre = true; p.zle = false;
      });
      if (t.temat && window.Tematy && Tematy.def(t.temat) && Tematy.def(t.temat).pokaz) Tematy.def(t.temat).pokaz(t);   // rozwiązanie także na rysunku
    } else t.wartosc = t.odpowiedz;
    t.punkty = t.duza ? t.pola.reduce(function (a, p) { return a + (p.pkt || 0); }, 0) : -1;
    t.doPoprawy = false; t.rozwiazane = true; t.pokazane = true;
    return true;
  };

  // Podobne zadanie: ten sam rodzaj i poziom, inne liczby. null, gdy nie da się go zrobić (wielkie wyzwania, żarty, wąskie ustawienia).
  Session.blizniak = function (s, nr) {
    var t = s.zadania[nr], u = s.ustawienia, juz = {}, x = null, i;
    if (!t || t.duza || t.blizniak) return null;
    s.zadania.forEach(function (z) { juz[z.klucz] = true; });
    // najpierw zadanie, którego w sesji jeszcze nie było; gdy zabraknie (wąskie ustawienia) – chociaż inne niż to
    var nowe = function (lista, lepsze) {
      var l = (lista || []).filter(function (z) { return z && (i < 30 ? !juz[z.klucz] : z.klucz !== t.klucz); });
      // ta sama trudność (np. 38 + 7 → 46 + 8, nie 41 + 3); dowolne zadanie z tego działania dopiero, gdy 20 losowań jej nie dało
      return (lepsze && l.filter(lepsze)[0]) || (lepsze && i < 20 ? null : l[0]) || null;
    };
    try {
      for (i = 0; i < 40 && !x; i++) {
        if (t.temat) {
          var d = Tematy.def(t.temat);
          if (!d || !d.rodzaje[t.rodzaj] || d.rodzaje[t.rodzaj].ukryty) return null;
          // w rozgrzewce każde zadanie z działu ma własne ustawienia (t.ustTematu, rozgrzewka.js)
          x = nowe([d.generuj(t.rodzaj, Tematy.ustawienia(t.temat, t.ustTematu || u.temat))]);
          if (x) { Tematy.przygotuj(x, t.temat); if (t.ustTematu) x.ustTematu = Util.kopia(t.ustTematu); }
        } else if (t.przestrzen) x = nowe(Przestrzen.generuj({ rodzaje: [t.rodzaj.replace(/^pr-/, '')], trudnosc: u.przestrzen.trudnosc, liczba: u.przestrzen.liczba }));
        else if (t.pisemne) x = nowe(Pisemne.generuj(Object.assign({}, u.pisemne, { dzialania: [t.typ] })), function (z) { return !!z.przekroczenie === !!t.przekroczenie; });
        else if (t.zagadka) x = nowe(Zagadki.generuj(Generator.ustawieniaZagadek(u)).filter(function (z) { return z.rodzaj === t.rodzaj; }));
        else {
          var jedno = Object.assign(Util.kopia(u), { dzialania: [t.typ], liczba: 10 });
          var razy = /^[xp]:/.test(window.Slabe ? Slabe.klucz(t) : 'x:');
          // rozgrzewka sięga po słabe punkty spoza zwykłych ustawień (7 × 8, 27 + 15) – podobne zadanie też
          if (s.rozgrzewka && !t.tekst) {
            var kol = [t.a, t.b].filter(function (k) { return u.mnozenie.kolumny.indexOf(k) >= 0; });   // 3 × 8 w klasie 2 – z tabliczki ×3
            if (t.typ === 'mnozenie') jedno.mnozenie = { kolumny: kol.length ? kol : [t.a, t.b] };
            else if (t.typ === 'dzielenie') jedno.dzielenie = { dzielniki: [t.b] };
            else if (i >= 8 && i < 20) jedno[t.typ] = { zakres: 100, przekroczenie: true };
          }
          x = t.tekst ? nowe(Tekstowe.generuj(jedno, 3)) : nowe(Generator.generuj(jedno), razy ? null : function (z) { return Slabe.klucz(z) === Slabe.klucz(t); });
        }
      }
    } catch (e) { return null; }
    if (!x) return null;
    x.wartosc = null; x.proby = 0; x.podpowiedz = false; x.liczydlo = false; x.metoda = null; x.rozwiazane = false;
    x.punkty = null; x.doPoprawy = false; x.wykluczone = [];
    x.blizniak = true;
    return x;
  };

  // Wstawia bliźniaka zaraz pod zadaniem, którego rozwiązanie dziecko zobaczyło. Zwraca jego numer albo -1.
  Session.dodajBlizniaka = function (s, nr) {
    var x = Session.blizniak(s, nr);
    if (!x) return -1;
    s.zadania.splice(nr + 1, 0, x);
    return nr + 1;
  };

  Session.liczbowe = function (s) { return s.zadania.filter(function (t) { return !t.tekst && !t.zagadka; }).length; };
  Session.ileZagadek = function (s) { return s.zadania.filter(function (t) { return t.zagadka; }).length; };
  Session.ileTekstowych = function (s) { return s.zadania.filter(function (t) { return t.tekst; }).length; };

  // Tablice wyników: osobna dla 20 i dla 30 zadań; przy 10 zadaniach tablicy nie ma.
  // Sesja „standardowa” dla tablicy: 20 liczbowych + 2 z treścią albo 30 + 3.
  Session.TABLICE = [20, 30];

  Session.kategoriaTablicy = function (s) {
    var n = Session.liczbowe(s);
    if (Session.TABLICE.indexOf(n) < 0) return null;
    if (window.SZABLONY_TEKSTOWE && Session.ileTekstowych(s) !== Generator.liczbaTekstowych(n)) return null;
    return n;
  };

  Session.czyStandardowa = function (s) { return Session.kategoriaTablicy(s) !== null; };

  // Wynik końcowy do historii i tablicy wyników.
  Session.wynik = function (s) {
    if (s.zadania.some(function (t) { return t.blizniak; })) s = Object.assign({}, s, { zadania: s.zadania.filter(function (t) { return !t.blizniak; }) });
    var punkty = 0, punktyRanking = 0, maxRanking = 0;
    s.zadania.forEach(function (t) {
      punkty += t.punkty || 0;
      if (!t.zagadka) { punktyRanking += t.punkty || 0; maxRanking++; }
    });
    // −1 za kolejne próby obniża wynik, ale cała sesja nie schodzi poniżej zera (dziecko nie zobaczy „−3 / 11, −27%”)
    punkty = Math.max(0, punkty); punktyRanking = Math.max(0, punktyRanking);
    var max = s.zadania.length;                 // zadania liczbowe, z treścią i zagadki
    if (s.duza) { max = s.zadania[0].pola.length; punktyRanking = punkty; maxRanking = max; }   // duża zagadka: punkt za pole
    if (s.pisemne) { punktyRanking = punkty; maxRanking = max; }   // działania pisemne: wszystkie zadania liczą się do procentu
    if (s.temat) { punktyRanking = punkty; maxRanking = max; }   // tematy z klas 1–3 (tematy.js): tak samo
    if (s.przestrzen) { punktyRanking = punkty; maxRanking = max; }   // myślenie przestrzenne: tak samo
    if (s.rozgrzewka) { punktyRanking = punkty; maxRanking = max; }   // codzienna rozgrzewka (rozgrzewka.js): tak samo
    var u = s.ustawienia;
    var tablica = Session.kategoriaTablicy(s);
    var zakresy = s.przestrzen && window.Przestrzen ? Przestrzen.opisUstawien(u.przestrzen) : s.pisemne && window.Pisemne ? Pisemne.opisUstawien(u.pisemne) : u.dzialania.map(function (op) {
      if (op === 'mnozenie') return '×' + u.mnozenie.kolumny.join(',×');
      if (op === 'dzielenie') return ':' + Generator.ustDzielenia(u).dzielniki.join(',:');
      return (op === 'dodawanie' ? '+' : '−') + ' do ' + u[op].zakres + (u[op].przekroczenie ? ' z przekr.' : ' bez przekr.');
    }).join('; ');
    if (s.temat && window.Tematy) zakresy = Tematy.opisUstawien(u.temat);
    if (s.rozgrzewka) zakresy = 'codzienna rozgrzewka';
    return {
      id: s.id,
      imie: s.imie,
      data: new Date().toISOString(),
      poziom: u.poziom,
      dzialania: u.dzialania.slice(),
      zakresy: zakresy,
      ustawienia: Util.kopia(u),
      liczbowe: Session.liczbowe(s),
      tekstowe: Session.ileTekstowych(s),
      zagadki: Session.ileZagadek(s),
      typZagadek: Session.ileZagadek(s) && !s.rozgrzewka ? u.zagadki : null,
      punkty: punkty,
      max: max,
      procent: Scoring.procent(punkty, max),
      gwiazdki: Scoring.gwiazdki(punkty, max),
      czasMs: s.czasMs,
      duza: s.duza || undefined,     // typ dużej zagadki (osobny tryb) – bez tablicy wyników
      pisemne: s.pisemne || undefined,   // działania pisemne (osobny tryb) – bez tablicy wyników
      temat: s.temat || undefined,       // temat z klas 1–3 (osobny tryb, tematy.js) – bez tablicy wyników
      przestrzen: s.przestrzen || undefined,   // myślenie przestrzenne (osobny tryb) – bez tablicy wyników
      rozgrzewka: s.rozgrzewka || undefined,   // codzienna rozgrzewka (zadania z różnych działów) – bez tablicy wyników
      tablica: s.duza || s.pisemne || s.przestrzen || s.temat || s.rozgrzewka ? null : tablica,              // 20, 30 albo null (bez tablicy)
      standard: !s.duza && !s.pisemne && !s.przestrzen && !s.temat && !s.rozgrzewka && tablica !== null,
      // ranking liczy tylko zadania liczbowe i tekstowe – zagadki tylko do gwiazdek
      punktyRanking: punktyRanking,
      maxRanking: maxRanking,
      procentRanking: Scoring.procent(punktyRanking, maxRanking),
      zadania: s.zadania.map(function (t) {
        var z = { k: t.klucz, typ: t.typ, p: t.proby, h: t.podpowiedz, m: t.metoda || null, pkt: t.punkty, prz: !!t.przekroczenie };
        if (!t.tekst && !t.zagadka) { z.a = t.a; z.b = t.b; if (t.slaby) z.sl = t.slaby; }
        if (t.tekst) { z.tx = t.szablon; z.a = t.a; z.b = t.b; }
        if (t.zagadka) { z.zg = t.rodzaj; delete z.prz; }
        if (t.pokazane) z.poka = t.odzyskany ? 2 : 1;   // 1 – dziecko zobaczyło rozwiązanie, 2 – i samo zrobiło podobne zadanie
        if (t.pisemne) { z.a = t.a; z.b = t.b; z.prz = !!t.przekroczenie; if (window.Pisemne && t.typ === 'odejmowanie' && Pisemne.przezZero(t.a, t.b)) z.zero = true; }
        if (t.duza) { z.pol = t.pola.length; z.odRazu = t.pola.filter(function (p) { return p.pkt === 1; }).length; z.popr = t.pola.filter(function (p) { return p.pr; }).length; }
        return z;
      })
    };
  };

  // Zegar sesji liczy tylko czas pracy (poprawka 14.12.2026 – wcześniej liczył „od włączenia do teraz”, np. 28 godzin):
  // nie dolicza, gdy karta jest schowana, gdy urządzenie spało (przerwa między tyknięciami > 5 s) i gdy dziecko
  // od 3 minut niczego nie kliknęło ani nie wpisało. Zapisane czasy ponad 3 godz. są obcinane (stare zapisy).
  Session.ZEGAR = { bezczynnosc: 3 * 60 * 1000, przerwa: 5000, maks: 3 * 3600 * 1000 };
  // ile ms doliczyć między tyknięciami: delta – od poprzedniego tyknięcia, odRuchu – od ostatniego kliknięcia/wpisania
  Session.przyrostCzasu = function (delta, odRuchu, ukryta) {
    var Z = Session.ZEGAR;
    if (ukryta || !(delta > 0) || delta > Z.przerwa) return 0;
    if (odRuchu > Z.bezczynnosc) return Math.max(0, delta - (odRuchu - Z.bezczynnosc));
    return delta;
  };
  Session.poprawCzas = function (s) {
    if (!s) return s;
    if (!(s.czasMs >= 0)) s.czasMs = 0;
    if (s.czasMs > Session.ZEGAR.maks) s.czasMs = Session.ZEGAR.maks;
    return s;
  };

  window.Session = Session;
})();
