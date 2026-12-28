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
    if (wartosc === '' || wartosc == null) t.wartosc = null;
    else {
      var v = parseInt(wartosc, 10);
      if (isNaN(v)) return;
      if (t.poziom === 1 && t.wykluczone.indexOf(v) >= 0) return;
      t.wartosc = v;
    }
    t.doPoprawy = false;
  };

  // Zagadka: jedno z pól (liczba albo znak <, >, = przy porównywaniu).
  Session.ustawPole = function (s, nr, i, wartosc) {
    var t = s.zadania[nr];
    if (!t || !t.zagadka || t.rozwiazane) return;
    var p = t.pola[i];
    if (!p || p.dobre) return;
    if (wartosc === '' || wartosc == null) p.w = null;
    else if (typeof p.odp === 'string') {
      if (['<', '>', '='].indexOf(wartosc) < 0 || p.wyk.indexOf(wartosc) >= 0) return;
      p.w = wartosc;
    } else {
      var v = parseInt(wartosc, 10);
      if (isNaN(v)) return;
      p.w = v;
    }
    p.zle = false;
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
          else p.zle = true;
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
            else p.zle = true;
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
          t.doPoprawy = true;
        }
        wynik.zle.push(i);
      }
    });
    wynik.koniec = s.zadania.every(function (t) { return t.rozwiazane; });
    return wynik;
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
    var u = s.ustawienia;
    var tablica = Session.kategoriaTablicy(s);
    var zakresy = s.przestrzen && window.Przestrzen ? Przestrzen.opisUstawien(u.przestrzen) : s.pisemne && window.Pisemne ? Pisemne.opisUstawien(u.pisemne) : u.dzialania.map(function (op) {
      if (op === 'mnozenie') return '×' + u.mnozenie.kolumny.join(',×');
      if (op === 'dzielenie') return ':' + Generator.ustDzielenia(u).dzielniki.join(',:');
      return (op === 'dodawanie' ? '+' : '−') + ' do ' + u[op].zakres + (u[op].przekroczenie ? ' z przekr.' : ' bez przekr.');
    }).join('; ');
    if (s.temat && window.Tematy) zakresy = Tematy.opisUstawien(u.temat);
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
      typZagadek: Session.ileZagadek(s) ? u.zagadki : null,
      punkty: punkty,
      max: max,
      procent: Scoring.procent(punkty, max),
      gwiazdki: Scoring.gwiazdki(punkty, max),
      czasMs: s.czasMs,
      duza: s.duza || undefined,     // typ dużej zagadki (osobny tryb) – bez tablicy wyników
      pisemne: s.pisemne || undefined,   // działania pisemne (osobny tryb) – bez tablicy wyników
      temat: s.temat || undefined,       // temat z klas 1–3 (osobny tryb, tematy.js) – bez tablicy wyników
      przestrzen: s.przestrzen || undefined,   // myślenie przestrzenne (osobny tryb) – bez tablicy wyników
      tablica: s.duza || s.pisemne || s.przestrzen || s.temat ? null : tablica,              // 20, 30 albo null (bez tablicy)
      standard: !s.duza && !s.pisemne && !s.przestrzen && !s.temat && tablica !== null,
      // ranking liczy tylko zadania liczbowe i tekstowe – zagadki tylko do gwiazdek
      punktyRanking: punktyRanking,
      maxRanking: maxRanking,
      procentRanking: Scoring.procent(punktyRanking, maxRanking),
      zadania: s.zadania.map(function (t) {
        var z = { k: t.klucz, typ: t.typ, p: t.proby, h: t.podpowiedz, m: t.metoda || null, pkt: t.punkty, prz: !!t.przekroczenie };
        if (!t.tekst && !t.zagadka) { z.a = t.a; z.b = t.b; if (t.slaby) z.sl = t.slaby; }
        if (t.tekst) { z.tx = t.szablon; z.a = t.a; z.b = t.b; }
        if (t.zagadka) { z.zg = t.rodzaj; delete z.prz; }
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
