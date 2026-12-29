/* hints.js – podpowiedzi „Jak to policzyć?” (PROMPT.md, rozdz. 10).
   Katalog metod, dopasowanie metod do zadań, rotacja metod w sesji i kroki animacji.

   Każda metoda: { id, typ, nazwa, krotko, przyklad:[a,b], pasuje(a,b), kroki(a,b) }.
   Każdy krok:   { tekst, rys, zapis }
     tekst – narracja (pokazywana przy kroku; w etapie 3 czytana na głos – zob. Podpowiedzi.mowa),
     rys   – opis sceny SVG (rysuje go hint-draw.js), może być tablicą scen ułożonych pod sobą,
     zapis – linijki działań „w zeszycie” pod rysunkiem.
   Ostatni krok zawsze kończy się pytaniem: wyniku nie pokazujemy, ostatni krok dziecko robi samo.

   Typy problemów: dodawanie, odejmowanie, mnozenie, dzielenie (a : b, a – dzielna, b – dzielnik)
   oraz „czynnik” (brakujący czynnik w mnożeniu na poziomie 3: ☐ × 4 = 28 → a = 4 (znany czynnik),
   b = 28 (iloczyn)). */
(function () {
  'use strict';

  var P = {};
  var MI = '−';   // −
  var RAZY = '×'; // ×
  var DZIEL = ':';

  function D(x) { return Math.floor(x / 10); }
  function J(x) { return x % 10; }

  // Odmiana rzeczownika przy liczbie: 1 jabłko, 2 jabłka, 5 jabłek, 22 jabłka.
  function odm(n, f1, f2, f5) {
    n = Math.abs(n);
    if (n === 1) return f1;
    var d = n % 10, s = n % 100;
    if (d >= 2 && d <= 4 && !(s >= 12 && s <= 14)) return f2;
    return f5;
  }
  P.odm = odm;

  var SLOWA = {
    kostka: ['kostka', 'kostki', 'kostek'],
    pasek: ['pasek', 'paski', 'pasków'],
    talerz: ['talerz', 'talerze', 'talerzy'],
    jablko: ['jabłko', 'jabłka', 'jabłek'],
    kropka: ['kropka', 'kropki', 'kropek'],
    rzad: ['rząd', 'rzędy', 'rzędów'],
    pelnyRzad: ['pełny rząd', 'pełne rzędy', 'pełnych rzędów'],
    skok: ['skok', 'skoki', 'skoków'],
    koralik: ['koralik', 'koraliki', 'koralików'],
    jednosc: ['jedność', 'jedności', 'jedności'],
    dziesiatka: ['dziesiątka', 'dziesiątki', 'dziesiątek'],
    palec: ['palec', 'palce', 'palców']
  };
  function il(n, slowo) { var f = SLOWA[slowo]; return n + ' ' + odm(n, f[0], f[1], f[2]); }

  function krok(tekst, rys, zapis) { return { tekst: tekst, rys: rys || null, zapis: zapis ? zapis.slice() : [] }; }
  function kop(o) { return JSON.parse(JSON.stringify(o)); }
  function zakres(n) { var t = []; for (var i = 0; i < n; i++) t.push(i); return t; }
  function powtorz(x, n) { var t = []; for (var i = 0; i < n; i++) t.push(x); return t; }

  // „4 + 4 + 4” albo dla długich: „4 + 4 + … + 4 (8 razy)”
  function sumaPowt(x, n) {
    if (n <= 5) return powtorz(x, n).join(' + ');
    return x + ' + ' + x + ' + … + ' + x + ' (' + n + ' razy)';
  }

  // ------------------------------------------------------------------ elementy scen

  function klocki(n, k) {
    var el = [], i;
    for (i = 0; i < D(n); i++) el.push({ r: 'd', k: k });
    for (i = 0; i < J(n); i++) el.push({ r: 'j', k: k });
    return el;
  }
  function opisKlockow(n) {
    var cz = [];
    if (D(n)) cz.push(il(D(n), 'pasek') + ' po 10');
    if (J(n)) cz.push(il(J(n), 'kostka'));
    return cz.join(' i ');
  }
  function oznacz(lista, pole) { return lista.map(function (e) { var c = kop(e); c[pole] = true; return c; }); }
  function bez(lista) { return lista.map(function (e) { var c = kop(e); delete c.nowy; delete c.zazn; return c; }); }
  function dziesiatki(el) { return el.filter(function (e) { return e.r === 'd'; }); }
  function jednosci(el) { return el.filter(function (e) { return e.r === 'j'; }); }

  // Ostatnie zdanie z liczbą klocków: „3 paski i 5 kostek = ?” – tylko gdy nie zdradza wyniku.
  function zapisKlockow(nd, nj) {
    if (nd > 0 && nj > 0) return [il(nd, 'pasek') + ' i ' + il(nj, 'kostka') + ' = ?'];
    if (nd > 0) return [il(nd, 'pasek') + ' po 10 = ?'];
    return [];
  }

  function rzad(n, kolor, o) {
    var r = { n: n, kolor: kolor || 'a' };
    for (var k in o) r[k] = o[k];
    return r;
  }
  function rzedy(ile, n, kolor, o) { return zakres(ile).map(function () { return rzad(n, kolor, o); }); }

  function tokeny(a, znak, b) { return [String(a), znak, String(b)]; }

  // ------------------------------------------------------------------ oś liczbowa

  function skokiDod(a, b) {
    var s = [], x = a, dz = D(b), bj = J(b), i;
    if (dz > 0) {
      if (dz <= 3) for (i = 0; i < dz; i++) { s.push({ z: x, na: x + 10, k: 10 }); x += 10; }
      else { s.push({ z: x, na: x + dz * 10, k: dz * 10 }); x += dz * 10; }
    }
    if (bj > 0) {
      var uz = 10 - J(x);
      if (J(x) > 0 && bj > uz) {
        s.push({ z: x, na: x + uz, k: uz }); x += uz;
        s.push({ z: x, na: x + bj - uz, k: bj - uz }); x += bj - uz;
      } else { s.push({ z: x, na: x + bj, k: bj }); x += bj; }
    }
    return s;
  }

  function skokiOdj(a, b) {
    var s = [], x = a, dz = D(b), bj = J(b), i;
    if (dz > 0) {
      if (dz <= 3) for (i = 0; i < dz; i++) { s.push({ z: x, na: x - 10, k: 10 }); x -= 10; }
      else { s.push({ z: x, na: x - dz * 10, k: dz * 10 }); x -= dz * 10; }
    }
    if (bj > 0) {
      var jx = J(x);
      if (jx > 0 && bj > jx) {
        s.push({ z: x, na: x - jx, k: jx }); x -= jx;
        s.push({ z: x, na: x - (bj - jx), k: bj - jx }); x -= bj - jx;
      } else { s.push({ z: x, na: x - bj, k: bj }); x -= bj; }
    }
    return s;
  }

  // Skoki w górę od b do a (dopełnianie): do pełnej dziesiątki, dziesiątki, reszta.
  function skokiWGore(b, a) {
    var s = [], x = b;
    if (J(x) !== 0 && D(x) * 10 + 10 <= a) { var n = D(x) * 10 + 10; s.push({ z: x, na: n, k: n - x }); x = n; }
    var dz = D(a) * 10 - x;
    if (dz > 0) {
      if (dz <= 20) while (x + 10 <= D(a) * 10) { s.push({ z: x, na: x + 10, k: 10 }); x += 10; }
      else { s.push({ z: x, na: x + dz, k: dz }); x += dz; }
    }
    if (a > x) s.push({ z: x, na: a, k: a - x });
    return s;
  }

  function oknoOsi(lo, hi) {
    var od = Math.max(0, lo - 2), doo = hi + 2;
    if (doo - od < 12) { doo = od + 12; }
    return { od: od, do: doo };
  }

  // Kroki „skaczemy po osi”: start, kolejne skoki, ostatni skok z pytaniem.
  // o.grupuj – środkowe skoki (od 3. do przedostatniego) w jednym kroku (mnożenie).
  function krokiNaOsi(start, skoki, znak, R, wstep, o) {
    o = o || {};
    var ok = oknoOsi(Math.min(start, R), Math.max(start, R));
    var kierunek = znak === '+' ? 'w prawo' : 'w lewo';
    var z = [], kroki = [];
    function scena(n, ostatniPyt, noweOd) {
      return {
        typ: 'os', od: ok.od, do: ok.do, start: start, ukryj: R,
        skoki: skoki.slice(0, n).map(function (s, i) {
          return { z: s.z, na: s.na, et: znak + s.k, minus: znak !== '+', nowy: i >= noweOd, pytanie: ostatniPyt && i === n - 1 };
        })
      };
    }
    kroki.push(krok(wstep, scena(0, false, 0), z));
    var n = skoki.length, i = 0;
    while (i < n) {
      var s = skoki[i];
      if (i === n - 1) {
        z.push(s.z + ' ' + znak + ' ' + s.k + ' = ?');
        kroki.push(krok((n > 1 ? 'Ostatni skok: o ' : 'Skocz o ') + s.k + ' ' + kierunek + '. Na jakiej liczbie wylądujesz?', scena(n, true, n - 1), z));
        i++;
      } else if (o.grupuj && i >= 2 && n - 1 - i >= 2) {
        var od = i, lad = [];
        while (i < n - 1) { z.push(skoki[i].z + ' ' + znak + ' ' + skoki[i].k + ' = ' + skoki[i].na); lad.push(skoki[i].na); i++; }
        kroki.push(krok('Skacz dalej po ' + s.k + ': ' + lad.join(', ') + '.', scena(i, false, od), z));
      } else {
        z.push(s.z + ' ' + znak + ' ' + s.k + ' = ' + s.na);
        kroki.push(krok('Skok o ' + s.k + ' ' + kierunek + ': ' + s.z + ' ' + znak + ' ' + s.k + ' = ' + s.na + '.', scena(i + 1, false, i), z));
        i++;
      }
    }
    return kroki;
  }

  // ------------------------------------------------------------------ METODY

  var METODY = [];
  function metoda(m) { METODY.push(m); return m; }

  // ============ DODAWANIE ============

  metoda({
    id: 'dod-podwojenia', typ: 'dodawanie', nazwa: 'Podwojenie i jeszcze 1',
    krotko: 'Sąsiednie liczby: 7 + 8 to 7 + 7 i jeszcze 1.',
    przyklad: [7, 8],
    pasuje: function (a, b) { return Math.abs(a - b) === 1 && Math.min(a, b) >= 2 && Math.max(a, b) <= 10; },
    kroki: function (a, b) {
      var m = Math.min(a, b), M = Math.max(a, b), z = [], k = [];
      k.push(krok('Spójrz na liczby ' + a + ' i ' + b + '. To sąsiedzi – różnią się tylko o 1.',
        { typ: 'kropki', rzedy: [rzad(a, 'a', { nowy: true }), rzad(b, 'b', { nowy: true })] }, z));
      z.push(M + ' = ' + m + ' + 1');
      var rzedyPodw = function (zazn) {
        var duza = rzad(M, 'b', { kolory: powtorz('b', m).concat(['c']) });
        if (zazn) duza.zazn = [m];
        var mala = rzad(m, 'a');
        return a === m ? [mala, duza] : [duza, mala];
      };
      k.push(krok('Liczba ' + M + ' to ' + m + ' i jeszcze 1. Zobacz zieloną kropkę.', { typ: 'kropki', rzedy: rzedyPodw(true) }, z));
      z.push(m + ' + ' + m + ' = ' + (2 * m));
      k.push(krok('Najpierw podwojenie: ' + m + ' + ' + m + ' = ' + (2 * m) + '. Takie działania łatwo zapamiętać!', { typ: 'kropki', rzedy: rzedyPodw(false) }, z));
      z.push((2 * m) + ' + 1 = ?');
      k.push(krok('Zostało dodać jeszcze tę jedną zieloną kropkę. Ile to ' + (2 * m) + ' + 1?', { typ: 'kropki', rzedy: rzedyPodw(true) }, z));
      return k;
    }
  });

  metoda({
    id: 'dod-dziesiatka', typ: 'dodawanie', nazwa: 'Dopełnianie do pełnej dziesiątki',
    krotko: 'Najpierw do pełnej dziesiątki, potem reszta: 38 + 7 = 38 + 2 + 5.',
    przyklad: [38, 7],
    pasuje: function (a, b) { return J(a) + J(b) > 10; },
    kroki: function (a, b) {
      var k = [], z = [], x = a, dz = D(b) * 10, bj = J(b);
      if (dz > 0) {
        x = a + dz;
        z.push(a + ' + ' + dz + ' = ' + x);
        k.push(krok('Liczba ' + b + ' to ' + dz + ' i ' + bj + '. Najpierw dodaj dziesiątki: ' + a + ' + ' + dz + ' = ' + x + '.',
          { typ: 'rozklad', tokeny: tokeny(a, '+', b), drzewka: [{ pod: 2, galezie: [String(dz), String(bj)], nowy: true }] }, z));
      }
      var jx = J(x), uz = 10 - jx, reszta = bj - uz, N = x + uz;
      var tok = tokeny(x, '+', bj);
      var drzewo = function (nowy) { return [{ pod: 2, galezie: [String(uz), String(reszta)], kolory: ['b', 'd'], nowy: nowy }]; };
      var ramki = function (etap) {
        if (etap === 1) return { typ: 'kropki', rzedy: [rzad(jx, 'a', { puste: uz, podpis: String(x) }), rzad(bj, 'b')] };
        if (etap === 2) return { typ: 'kropki', rzedy: [rzad(jx, 'a', { puste: uz, podpis: String(x) }), rzad(bj, 'b', { kolory: powtorz('b', uz).concat(powtorz('d', reszta)) })] };
        return { typ: 'kropki', rzedy: [
          rzad(10, 'a', { kolory: powtorz('a', jx).concat(powtorz('b', uz)), noweOd: etap === 3 ? jx : 99, zRzedu: etap === 3 ? 1 : null, podpis: String(N) }),
          rzad(reszta, 'd', { puste: 10 - reszta, przyszlyOd: etap === 3 ? uz : null })
        ] };
      };
      k.push(krok((dz > 0 ? 'Teraz ' + x + ' + ' + bj + '. ' : '') + 'Liczbie ' + x + ' brakuje do pełnej dziesiątki ' + uz + ' – zobacz puste miejsca w ramce.',
        [{ typ: 'rozklad', tokeny: tok }, ramki(1)], z));
      k.push(krok('Rozłóż ' + bj + ' na dwie części: ' + uz + ' i ' + reszta + '.', [{ typ: 'rozklad', tokeny: tok, drzewka: drzewo(true) }, ramki(2)], z));
      z.push(x + ' + ' + uz + ' = ' + N);
      k.push(krok('Najpierw dodaj ' + uz + ': ' + x + ' + ' + uz + ' = ' + N + '. Ramka jest pełna – mamy pełną dziesiątkę!', [{ typ: 'rozklad', tokeny: tok, drzewka: drzewo(false) }, ramki(3)], z));
      z.push(N + ' + ' + reszta + ' = ?');
      k.push(krok('Zostało jeszcze dodać ' + reszta + '. Ile to ' + N + ' + ' + reszta + '?', [{ typ: 'rozklad', tokeny: tok, drzewka: drzewo(false) }, ramki(4)], z));
      return k;
    }
  });

  metoda({
    id: 'dod-rozklad', typ: 'dodawanie', nazwa: 'Dziesiątki osobno, jedności osobno',
    krotko: 'Rozkładamy obie liczby: 27 + 15 → 20 + 10 i 7 + 5.',
    przyklad: [27, 15],
    pasuje: function (a, b) { return a >= 10 && b >= 10 && J(a) + J(b) > 0; },
    kroki: function (a, b) {
      var k = [], z = [], da = D(a) * 10, db = D(b) * 10, ja = J(a), jb = J(b), T = da + db, U = ja + jb;
      var drzewa = function (nowy) {
        return [{ pod: 0, galezie: [String(da), String(ja)], kolory: ['a', 'b'], nowy: nowy }, { pod: 2, galezie: [String(db), String(jb)], kolory: ['a', 'b'], nowy: nowy }];
      };
      var sc = function (nowy, wyr) { return { typ: 'rozklad', tokeny: tokeny(a, '+', b), drzewka: drzewa(nowy), wyroznij: wyr }; };
      k.push(krok('Rozłóż obie liczby na dziesiątki i jedności: ' + a + ' to ' + da + ' i ' + ja + ', a ' + b + ' to ' + db + ' i ' + jb + '.', sc(true), z));
      z.push(da + ' + ' + db + ' = ' + T);
      k.push(krok('Dodaj dziesiątki (niebieskie): ' + da + ' + ' + db + ' = ' + T + '.', sc(false, 'a'), z));
      z.push(ja + ' + ' + jb + ' = ' + U);
      k.push(krok('Dodaj jedności (pomarańczowe): ' + ja + ' + ' + jb + ' = ' + U + '.', sc(false, 'b'), z));
      z.push(T + ' + ' + U + ' = ?');
      k.push(krok('Teraz połącz obie części: ' + T + ' i ' + U + '. Ile to razem?', sc(false), z));
      return k;
    }
  });

  metoda({
    id: 'dod-os', typ: 'dodawanie', nazwa: 'Skoki na osi liczbowej',
    krotko: 'Skaczemy w prawo: najpierw dziesiątki, potem do pełnej dziesiątki i reszta.',
    przyklad: [46, 27],
    pasuje: function () { return true; },
    kroki: function (a, b) {
      var R = a + b, start = a, ile = b, wstep;
      if (a < 10 && b >= 10) {
        start = b; ile = a;
        wstep = 'Łatwiej zacząć od większej liczby: ' + a + ' + ' + b + ' to tyle samo, co ' + b + ' + ' + a + '. Zaznacz ' + b + ' na osi.';
      } else wstep = 'Zaznacz na osi liczbę ' + a + '. Stąd skaczemy w prawo.';
      var skoki = skokiDod(start, ile);
      if (skoki.length > 1) wstep += ' Liczbę ' + ile + ' pokonasz skokami: ' + skoki.map(function (s) { return s.k; }).join(', ') + '.';
      return krokiNaOsi(start, skoki, '+', R, wstep);
    }
  });

  metoda({
    id: 'dod-klocki', typ: 'dodawanie', nazwa: 'Klocki: dziesiątki i jedności',
    krotko: 'Paski to dziesiątki, kostki to jedności. 10 kostek wymieniamy na pasek.',
    przyklad: [36, 28],
    pasuje: function (a, b) { return a > 0 && b > 0 && a + b > 10; },
    kroki: function (a, b) {
      var k = [], A = klocki(a, 'a'), B = klocki(b, 'b');
      k.push(krok('Ułóż liczbę ' + a + ' z klocków: ' + opisKlockow(a) + '.', { typ: 'klocki', grupy: [{ et: String(a), el: oznacz(A, 'nowy') }] }));
      k.push(krok('Obok ułóż liczbę ' + b + ': ' + opisKlockow(b) + '.', { typ: 'klocki', grupy: [{ et: String(a), el: A }, { op: '+' }, { et: String(b), el: oznacz(B, 'nowy') }] }));
      var dz = dziesiatki(A).concat(dziesiatki(B)), jd = jednosci(A).concat(jednosci(B));
      var obok = [{ et: String(a), el: A }, { op: '+' }, { et: String(b), el: B }];
      k.push(krok('Zsuń klocki razem: paski do pasków, kostki do kostek.', { typ: 'klocki', grupy: [{ el: dz.concat(jd) }], zUkladu: obok }));
      var nd = dz.length, nj = jd.length;
      if (nj >= 10) {
        var zazn = oznacz(jd.slice(0, 10), 'zazn').concat(jd.slice(10));
        k.push(krok('Kostek jest ' + (nj === 10 ? 'dokładnie' : 'więcej niż') + ' 10. Dziesięć kostek to tyle samo, co jeden pasek! Zaznacz 10 kostek.', { typ: 'klocki', grupy: [{ el: dz.concat(zazn), lasso: true }] }));
        var przedZamiana = [{ el: dz.concat(zazn) }];
        dz = dz.concat([{ r: 'd', k: 'c', zKostek: true }]);
        jd = jd.slice(10);
        k.push(krok('Zamień 10 kostek na 1 pasek dziesiątki (zielony).', { typ: 'klocki', grupy: [{ el: dz.concat(jd) }], zUkladu: przedZamiana, pominKostek: 10 }));
        nd++; nj -= 10;
      }
      k.push(krok('Teraz policz: każdy pasek to 10, każda kostka to 1. Ile jest razem?', { typ: 'klocki', grupy: [{ el: bez(dz.concat(jd)) }] }, zapisKlockow(nd, nj)));
      return k;
    }
  });

  metoda({
    id: 'dod-liczydlo', typ: 'dodawanie', nazwa: 'Na liczydle',
    krotko: 'Przesuwamy koraliki: pełny rząd to 10.',
    przyklad: [26, 17],
    pasuje: function (a, b) { return a + b <= 100; },
    kroki: function (a, b) {
      var R = a + b, nr = Math.max(1, Math.ceil(R / 10)), k = [];
      var rz = zakres(nr).map(function (i) { return { a: Math.max(0, Math.min(10, a - 10 * i)), b: 0 }; });
      var wolneB = b;
      var docelowe = rz.map(function (r) { var t = Math.min(10 - r.a, wolneB); wolneB -= t; return t; });
      function scena(etapB, noweA) {
        return { typ: 'liczydlo', rzedy: rz.map(function (r, i) {
          var p = D(a), bb = 0, nowy = false;
          if (etapB === 'pierwszy') { bb = i === p ? docelowe[i] : 0; nowy = i === p; }
          else if (etapB === 'reszta') { bb = docelowe[i]; nowy = i > p; }
          else if (etapB === 'wszystko') { bb = docelowe[i]; nowy = bb > 0; }
          else if (etapB === 'koniec') bb = docelowe[i];
          return { a: r.a, b: bb, nowyA: noweA && r.a > 0, nowyB: nowy && bb > 0 };
        }) };
      }
      k.push(krok('Na liczydle przesuń w prawo ' + il(a, 'koralik') + '. Pełny rząd to 10 koralików.', scena('brak', true)));
      var p = D(a), uz = 10 - J(a);
      if (J(a) > 0 && b > uz) {
        k.push(krok('Teraz dosuń ' + b + ' w innym kolorze. Najpierw dopełnij rząd – brakuje w nim ' + il(uz, 'koralik') + '.', scena('pierwszy')));
        k.push(krok('Pozostałe ' + (b - uz) + ' dosuń w kolejnych rzędach.', scena('reszta')));
      } else {
        k.push(krok('Teraz dosuń ' + il(b, 'koralik') + ' w innym kolorze.', scena('wszystko')));
      }
      var pelne = D(R), reszta = J(R), zap = [];
      if (pelne > 0 && reszta > 0) zap.push(il(pelne, 'pelnyRzad') + ' i ' + il(reszta, 'koralik') + ' = ?');
      else if (pelne > 0) zap.push(il(pelne, 'pelnyRzad') + ' po 10 = ?');
      k.push(krok('Policz koraliki po prawej stronie: pełne rzędy liczysz po 10. Ile ich jest?', scena('koniec'), zap));
      return k;
    }
  });

  // ============ ODEJMOWANIE ============

  metoda({
    id: 'odj-dziesiatka', typ: 'odejmowanie', nazwa: 'Odejmowanie do pełnej dziesiątki',
    krotko: 'Najpierw do pełnej dziesiątki, potem reszta: 43 − 8 = 43 − 3 − 5.',
    przyklad: [43, 8],
    pasuje: function (a, b) { return J(a) > 0 && J(a) < J(b); },
    kroki: function (a, b) {
      var k = [], z = [], x = a, dz = D(b) * 10, bj = J(b);
      if (dz > 0) {
        x = a - dz;
        z.push(a + ' ' + MI + ' ' + dz + ' = ' + x);
        k.push(krok('Liczba ' + b + ' to ' + dz + ' i ' + bj + '. Najpierw odejmij dziesiątki: ' + a + ' ' + MI + ' ' + dz + ' = ' + x + '.',
          { typ: 'rozklad', tokeny: tokeny(a, MI, b), drzewka: [{ pod: 2, galezie: [String(dz), String(bj)], nowy: true }] }, z));
      }
      var jx = J(x), reszta = bj - jx, N = x - jx;
      var tok = tokeny(x, MI, bj);
      var drzewo = function (nowy) { return [{ pod: 2, galezie: [String(jx), String(reszta)], kolory: ['b', 'd'], nowy: nowy }]; };
      var ramki = function (etap) {
        var gora = rzad(10, 'a'), dol = rzad(jx, 'a');
        if (etap >= 3) dol.skresl = zakres(jx);
        if (etap === 4) gora.zazn = zakres(reszta).map(function (i) { return 9 - i; });
        return { typ: 'kropki', rzedy: [gora, dol] };
      };
      k.push(krok((dz > 0 ? 'Teraz ' + x + ' ' + MI + ' ' + bj + '. ' : '') + 'Liczba ' + x + ' to ' + N + ' i jeszcze ' + jx + '. Najpierw zejdź do pełnej dziesiątki: zabierz ' + jx + '.',
        [{ typ: 'rozklad', tokeny: tok }, ramki(1)], z));
      k.push(krok('Rozłóż ' + bj + ' na dwie części: ' + jx + ' i ' + reszta + '.', [{ typ: 'rozklad', tokeny: tok, drzewka: drzewo(true) }, ramki(2)], z));
      z.push(x + ' ' + MI + ' ' + jx + ' = ' + N);
      k.push(krok('Zabierz ' + jx + ': ' + x + ' ' + MI + ' ' + jx + ' = ' + N + '. Jesteśmy na pełnej dziesiątce!', [{ typ: 'rozklad', tokeny: tok, drzewka: drzewo(false) }, ramki(3)], z));
      z.push(N + ' ' + MI + ' ' + reszta + ' = ?');
      k.push(krok('Zostało jeszcze zabrać ' + reszta + ' (zaznaczone kropki). Ile to ' + N + ' ' + MI + ' ' + reszta + '?', [{ typ: 'rozklad', tokeny: tok, drzewka: drzewo(false) }, ramki(4)], z));
      return k;
    }
  });

  metoda({
    id: 'odj-rozklad', typ: 'odejmowanie', nazwa: 'Dziesiątki osobno, jedności osobno',
    krotko: 'Odejmujemy osobno dziesiątki i jedności: 48 − 22 → 40 − 20 i 8 − 2.',
    przyklad: [48, 22],
    pasuje: function (a, b) { return a >= 10 && J(a) > J(b) && D(a) > D(b); },
    kroki: function (a, b) {
      var k = [], z = [], da = D(a) * 10, db = D(b) * 10, ja = J(a), jb = J(b), T = da - db, U = ja - jb;
      var tok = tokeny(a, MI, b);
      var drzewa = function (nowy) {
        var d = [{ pod: 0, galezie: [String(da), String(ja)], kolory: ['a', 'b'], nowy: nowy }];
        if (b >= 10) d.push({ pod: 2, galezie: [String(db), String(jb)], kolory: ['a', 'b'], nowy: nowy });
        return d;
      };
      var sc = function (nowy, wyr) { return { typ: 'rozklad', tokeny: tok, drzewka: drzewa(nowy), wyroznij: wyr }; };
      if (b >= 10) {
        k.push(krok('Rozłóż obie liczby na dziesiątki i jedności: ' + a + ' to ' + da + ' i ' + ja + ', a ' + b + ' to ' + db + ' i ' + jb + '.', sc(true), z));
        z.push(da + ' ' + MI + ' ' + db + ' = ' + T);
        k.push(krok('Odejmij dziesiątki (niebieskie): ' + da + ' ' + MI + ' ' + db + ' = ' + T + '.', sc(false, 'a'), z));
      } else {
        k.push(krok('Rozłóż ' + a + ' na dziesiątki i jedności: ' + da + ' i ' + ja + '. Liczba ' + b + ' ma same jedności.', sc(true), z));
        z.push(da + ' zostaje');
        k.push(krok('Dziesiątek nie odejmujemy – ' + da + ' zostaje bez zmian.', sc(false, 'a'), z));
      }
      z.push(ja + ' ' + MI + ' ' + jb + ' = ' + U);
      k.push(krok('Odejmij jedności (pomarańczowe): ' + ja + ' ' + MI + ' ' + jb + ' = ' + U + '.', sc(false, 'b'), z));
      z.push(T + ' + ' + U + ' = ?');
      k.push(krok('Połącz obie części: ' + T + ' i ' + U + '. Ile to razem?', sc(false), z));
      return k;
    }
  });

  metoda({
    id: 'odj-dopelnianie', typ: 'odejmowanie', nazwa: 'Ile brakuje? Liczymy w górę',
    krotko: 'Skaczemy od mniejszej liczby do większej i dodajemy skoki: 62 − 47.',
    przyklad: [62, 47],
    pasuje: function (a, b) { return a - b <= 30 && 2 * b >= a && skokiWGore(b, a).length >= 2; },
    kroki: function (a, b) {
      var R = a - b, skoki = skokiWGore(b, a), ok = oknoOsi(b, a), k = [], z = [];
      function scena(n, noweOd) {
        return { typ: 'os', od: ok.od, do: ok.do, ukryj: R, punkty: [{ v: b, kolor: 'a' }, { v: a, kolor: 'x' }], start: b,
          skoki: skoki.slice(0, n).map(function (s, i) { return { z: s.z, na: s.na, et: '+' + s.k, nowy: i >= noweOd, kolor: 'c' }; }) };
      }
      k.push(krok('Odejmowanie możesz policzyć w górę: ile brakuje od ' + b + ' do ' + a + '? Zaznacz obie liczby na osi.', scena(0, 0), z));
      skoki.forEach(function (s, i) {
        z.push(s.z + ' + ' + s.k + ' = ' + s.na);
        k.push(krok('Skocz z ' + s.z + ' do ' + s.na + ' – to skok o ' + s.k + '.', scena(i + 1, i), z));
      });
      z.push(skoki.map(function (s) { return s.k; }).join(' + ') + ' = ?');
      k.push(krok('Dodaj wszystkie skoki: ' + skoki.map(function (s) { return s.k; }).join(' + ') + '. Ile razem? Tyle wynosi ' + a + ' ' + MI + ' ' + b + '.', scena(skoki.length, 99), z));
      return k;
    }
  });

  metoda({
    id: 'odj-os', typ: 'odejmowanie', nazwa: 'Skoki wstecz na osi liczbowej',
    krotko: 'Skaczemy w lewo: najpierw dziesiątki, potem do pełnej dziesiątki i reszta.',
    przyklad: [52, 17],
    pasuje: function () { return true; },
    kroki: function (a, b) {
      var skoki = skokiOdj(a, b);
      var wstep = 'Zaznacz na osi liczbę ' + a + '. Przy odejmowaniu skaczemy w lewo – do mniejszych liczb.';
      if (skoki.length > 1) wstep += ' Liczbę ' + b + ' odejmiesz skokami: ' + skoki.map(function (s) { return s.k; }).join(', ') + '.';
      return krokiNaOsi(a, skoki, MI, a - b, wstep);
    }
  });

  metoda({
    id: 'odj-klocki', typ: 'odejmowanie', nazwa: 'Klocki: rozmieniamy dziesiątkę',
    krotko: 'Gdy brakuje kostek, jeden pasek rozmieniamy na 10 kostek.',
    przyklad: [43, 18],
    pasuje: function (a, b) { return a >= 10 && J(a) < J(b); },
    kroki: function (a, b) {
      var k = [], A = klocki(a, 'a'), dz = dziesiatki(A), jd = jednosci(A);
      k.push(krok('Ułóż ' + a + ' z klocków: ' + opisKlockow(a) + '.', { typ: 'klocki', grupy: [{ et: String(a), el: oznacz(A, 'nowy') }] }));
      var brak = J(a) === 0 ? 'Ale kostek nie ma wcale!' : 'Ale kostek jest tylko ' + J(a) + ' – za mało!';
      k.push(krok('Trzeba zabrać ' + b + ': ' + opisKlockow(b) + '. ' + brak, { typ: 'klocki', grupy: [{ et: String(a), el: dz.concat(oznacz(jd, 'zazn')) }] }));
      var dz2 = dz.slice(0, dz.length - 1), nowe = powtorz({ r: 'j', k: 'c', zPaska: true }, 10);
      var jd2 = jd.concat(nowe);
      k.push(krok('Rozmień jeden pasek na 10 kostek (zielone). Teraz kostek wystarczy.', { typ: 'klocki', grupy: [{ et: String(a), el: dz2.concat(jd2) }], zUkladu: [{ et: String(a), el: A }] }));
      var zab = J(b), zabD = D(b);
      var el = bez(dz2).map(function (e, i) { var c = kop(e); if (i >= dz2.length - zabD) c.skresl = true; return c; })
        .concat(bez(jd2).map(function (e, i) { var c = kop(e); if (i >= jd2.length - zab) c.skresl = true; return c; }));
      k.push(krok('Zabierz ' + opisKlockow(b) + '.', { typ: 'klocki', grupy: [{ et: String(a), el: el }] }));
      var zostD = dz2.length - zabD, zostJ = jd2.length - zab;
      k.push(krok('Policz, co zostało: każdy pasek to 10, każda kostka to 1. Ile to jest?', { typ: 'klocki', grupy: [{ et: String(a), el: el }] }, zapisKlockow(zostD, zostJ)));
      return k;
    }
  });

  metoda({
    id: 'odj-sprawdzenie', typ: 'odejmowanie', nazwa: 'Pasek części i sprawdzenie dodawaniem',
    krotko: 'Cały pasek to odjemna, zabieramy część – drugą część sprawdzamy dodawaniem.',
    przyklad: [35, 12],
    pasuje: function () { return true; },
    kroki: function (a, b) {
      var R = a - b, k = [], z = [];
      var sc = function (etap) {
        var cz = [];
        if (etap >= 2) cz.push({ v: b, et: String(b), kolor: 'b', nowy: etap === 2 });
        if (etap >= 3) cz.push({ v: R, et: '?', pyt: true, nowy: etap === 3 });
        return { typ: 'tasma', calosc: { v: a, et: String(a) }, czesci: cz };
      };
      k.push(krok('Narysuj pasek – to cała liczba ' + a + '.', sc(1), z));
      k.push(krok('Odetnij z niego kawałek ' + b + ' – ten kawałek zabieramy.', sc(2), z));
      z.push(b + ' + ? = ' + a);
      k.push(krok('Zostaje druga część – jej szukamy. Obie części razem dają ' + a + ', więc ' + b + ' + ? = ' + a + '.', sc(3), z));
      z.push('? + ' + b + ' = ' + a + '  ← sprawdzenie');
      k.push(krok('Policz brakującą część – możesz liczyć w górę od ' + b + ' do ' + a + '. Potem sprawdź: Twój wynik dodany do ' + b + ' musi dać ' + a + '. Ile wynosi ta część?', sc(4), z));
      return k;
    }
  });

  // ============ MNOŻENIE ============  (a × b czytamy: a razy po b)

  function zdanieZero(a, b) { return a + ' ' + RAZY + ' ' + b; }

  metoda({
    id: 'mn-zero', typ: 'mnozenie', nazwa: 'Mnożenie przez 0',
    krotko: 'Puste talerze albo żadnego talerza – jabłek nie ma.',
    przyklad: [4, 0],
    pasuje: function (a, b) { return a === 0 || b === 0; },
    kroki: function (a, b) {
      var k = [];
      if (a === 0) {
        k.push(krok(zdanieZero(a, b) + ' to 0 razy po ' + b + '. Na każdym talerzu miało być ' + il(b, 'jablko') + ', ale talerzy jest zero – nie ma ani jednego!', { typ: 'talerze', ile: 0, po: b }));
        k.push(krok('Zapamiętaj: gdy nie ma talerzy, nie ma też jabłek. Ile jest jabłek?', { typ: 'talerze', ile: 0, po: b }, [zdanieZero(a, b) + ' = ?']));
      } else {
        k.push(krok(zdanieZero(a, b) + ' to ' + a + (a === 1 ? ' raz' : ' razy') + ' po 0. Postaw ' + il(a, 'talerz') + ' i na każdy połóż 0 jabłek.', { typ: 'talerze', ile: a, po: 0, noweOd: 0 }));
        k.push(krok('Wszystkie talerze są puste. Ile jabłek jest na wszystkich talerzach razem?', { typ: 'talerze', ile: a, po: 0 }, [zdanieZero(a, b) + ' = ?']));
      }
      return k;
    }
  });

  metoda({
    id: 'mn-jeden', typ: 'mnozenie', nazwa: 'Mnożenie przez 1',
    krotko: 'Jeden talerz albo po jednym jabłku – liczba się nie zmienia.',
    przyklad: [6, 1],
    pasuje: function (a, b) { return (a === 1 || b === 1) && a > 0 && b > 0; },
    kroki: function (a, b) {
      var k = [];
      if (a === 1) {
        k.push(krok('1 ' + RAZY + ' ' + b + ' to 1 raz po ' + b + ': jeden talerz, a na nim ' + il(b, 'jablko') + '.', { typ: 'talerze', ile: 1, po: b, noweOd: 0, noweJablka: true }));
        k.push(krok('Mnożenie przez 1 nie zmienia liczby. Ile jabłek jest na tym jednym talerzu?', { typ: 'talerze', ile: 1, po: b, podpisy: ['?'] }, ['1 ' + RAZY + ' ' + b + ' = ?']));
      } else {
        k.push(krok(a + ' ' + RAZY + ' 1 to ' + a + ' razy po 1: ' + il(a, 'talerz') + ', na każdym 1 jabłko.', { typ: 'talerze', ile: a, po: 1, noweOd: 0, noweJablka: true }));
        var podp = zakres(a).map(function (i) { return i < a - 1 ? String(i + 1) : '?'; });
        k.push(krok('Policz jabłka' + (a > 3 ? ': 1, 2, 3…' : ' po kolei.') + ' Mnożenie przez 1 nie zmienia liczby. Ile jest jabłek?', { typ: 'talerze', ile: a, po: 1, podpisy: podp }, [a + ' ' + RAZY + ' 1 = ?']));
      }
      return k;
    }
  });

  metoda({
    id: 'mn-dziewiatka', typ: 'mnozenie', nazwa: 'Razy 9 to razy 10 bez jednego razu',
    krotko: '7 × 9: najpierw 7 × 10 = 70, potem zabieramy 7.',
    przyklad: [7, 9],
    pasuje: function (a, b) { var n = a === 9 ? b : a; return (a === 9 || b === 9) && n >= 2; },
    kroki: function (a, b) {
      var n = a === 9 ? b : a, z = [], k = [];
      var wst = '';
      if (a === 9 && b !== 9) { z.push('9 ' + RAZY + ' ' + n + ' = ' + n + ' ' + RAZY + ' 9'); wst = '9 ' + RAZY + ' ' + n + ' to tyle samo, co ' + n + ' ' + RAZY + ' 9. '; }
      var rz = function (o) { return rzedy(n, 10, 'a', Object.assign({ kolory: powtorz('a', 9).concat(['b']) }, o)); };
      k.push(krok(wst + 'Razy 9 to prawie razy 10. Ułóż ' + il(n, 'rzad') + ' po 10 kropek.', { typ: 'kropki', rzedy: rz({ nowy: true }) }, z));
      z.push(n + ' ' + RAZY + ' 10 = ' + (10 * n));
      k.push(krok('To łatwe: ' + n + ' ' + RAZY + ' 10 = ' + (10 * n) + '.', { typ: 'kropki', rzedy: rz() }, z));
      k.push(krok('Ale w każdym rzędzie ma być 9 kropek, a nie 10. Zabierz ostatnią kropkę z każdego rzędu – razem ' + il(n, 'kropka') + '.', { typ: 'kropki', rzedy: rz({ skresl: [9] }) }, z));
      z.push((10 * n) + ' ' + MI + ' ' + n + ' = ?');
      k.push(krok('Ile kropek zostało? ' + (10 * n) + ' ' + MI + ' ' + n + ' = ?', { typ: 'kropki', rzedy: rz({ skresl: [9] }) }, z));
      return k;
    }
  });

  metoda({
    id: 'mn-palce', typ: 'mnozenie', nazwa: 'Razy 9 na palcach',
    krotko: '4 × 9: zegnij 4. palec – po lewej są dziesiątki, po prawej jedności.',
    przyklad: [4, 9],
    pasuje: function (a, b) { var n = a === 9 ? b : a; return (a === 9 || b === 9) && n >= 2 && n <= 9; },
    kroki: function (a, b) {
      var n = a === 9 ? b : a, z = [], k = [], wst = '', lewe = n - 1;
      if (a === 9 && b !== 9) { z.push('9 ' + RAZY + ' ' + n + ' = ' + n + ' ' + RAZY + ' 9'); wst = '9 ' + RAZY + ' ' + n + ' to tyle samo, co ' + n + ' ' + RAZY + ' 9. '; }
      k.push(krok(wst + 'Sposób na palcach! Połóż przed sobą obie dłonie i policz palce od lewej: od 1 do 10.', { typ: 'dlonie', zgiety: 0, numery: true }, z));
      k.push(krok('Liczymy ' + n + ' ' + RAZY + ' 9, więc zegnij palec numer ' + n + '.', { typ: 'dlonie', zgiety: n, numery: true, nowy: true }, z));
      z.push(il(lewe, 'dziesiatka') + ' = ' + (lewe * 10));
      k.push(krok('Palce po lewej od zgiętego (niebieskie) to dziesiątki. ' + odm(lewe, 'Jest', 'Są', 'Jest') + ' ' + il(lewe, 'palec') + ', czyli ' + il(lewe, 'dziesiatka') + ' = ' + (lewe * 10) + '.',
        { typ: 'dlonie', zgiety: n, kolory: 'lewe' }, z));
      z.push(il(lewe, 'dziesiatka') + ' i ? jedności');
      k.push(krok('Palce po prawej od zgiętego (pomarańczowe) to jedności. Policz je i złóż liczbę. Ile to jest?',
        { typ: 'dlonie', zgiety: n, kolory: 'oba' }, z));
      return k;
    }
  });

  // Wierszyk od rodzica. Ostatnie słowa („pięćdziesiąt sześć”) ukrywamy – dziecko kończy rym samo.
  metoda({
    id: 'mn-wierszyk', typ: 'mnozenie', nazwa: 'Wierszyk o gruszce',
    krotko: '„Gruszka już dojrzała, można by ją zjeść. 7 × 8 jest…” – dokończ rym!',
    przyklad: [7, 8],
    pasuje: function (a, b) { return (a === 7 && b === 8) || (a === 8 && b === 7); },
    kroki: function (a, b) {
      var z = [], k = [], wst = '';
      if (a === 8) { z.push('8 ' + RAZY + ' 7 = 7 ' + RAZY + ' 8'); wst = '8 ' + RAZY + ' 7 to tyle samo, co 7 ' + RAZY + ' 8. '; }
      var L1 = 'Gruszka już dojrzała,', L2 = 'można by ją zjeść.', L3 = '7 ' + RAZY + ' 8 jest…';
      k.push(krok(wst + 'Na to działanie jest wierszyk. Posłuchaj: „' + L1 + '”', { typ: 'wierszyk', linie: [{ t: L1, nowy: true }] }, z));
      k.push(krok('„…' + L2 + '”', { typ: 'wierszyk', linie: [{ t: L1 }, { t: L2, nowy: true }] }, z));
      z.push('7 ' + RAZY + ' 8 = ?');
      k.push(krok('Teraz Ty dokończ: „' + L3 + '” Ostatnie słowa rymują się ze słowem „zjeść”. Ile to jest?',
        { typ: 'wierszyk', linie: [{ t: L1 }, { t: L2 }, { t: L3, nowy: true, pyt: true }] }, z));
      return k;
    }
  });

  metoda({
    id: 'mn-piatka', typ: 'mnozenie', nazwa: 'Razy 5 to połowa z razy 10',
    krotko: '6 × 5: 6 × 10 = 60, a połowa z 60 to wynik.',
    przyklad: [6, 5],
    pasuje: function (a, b) { var n = a === 5 ? b : a; return (a === 5 || b === 5) && n >= 2; },
    kroki: function (a, b) {
      var n = a === 5 ? b : a, z = [], k = [], wst = '';
      if (a === 5 && b !== 5) { z.push('5 ' + RAZY + ' ' + n + ' = ' + n + ' ' + RAZY + ' 5'); wst = '5 ' + RAZY + ' ' + n + ' to tyle samo, co ' + n + ' ' + RAZY + ' 5. '; }
      var rz = function (o) { return rzedy(n, 10, 'a', Object.assign({ kolory: powtorz('a', 5).concat(powtorz('b', 5)) }, o)); };
      k.push(krok(wst + 'Razy 5 to połowa z razy 10. Ułóż ' + il(n, 'rzad') + ' po 10 kropek.', { typ: 'kropki', rzedy: rz({ nowy: true }) }, z));
      z.push(n + ' ' + RAZY + ' 10 = ' + (10 * n));
      k.push(krok('To łatwe: ' + n + ' ' + RAZY + ' 10 = ' + (10 * n) + '.', { typ: 'kropki', rzedy: rz() }, z));
      k.push(krok('Przetnij każdy rząd na pół. W każdym rzędzie zostaje po 5 kropek.', { typ: 'kropki', rzedy: rz(), polowa: 5 }, z));
      z.push('połowa z ' + (10 * n) + ' = ?');
      k.push(krok('Ile to połowa z ' + (10 * n) + '?', { typ: 'kropki', rzedy: rz(), polowa: 5 }, z));
      return k;
    }
  });

  function zbiorPodw(x) { return x === 2 || x === 4 || x === 8; }

  metoda({
    id: 'mn-podwajanie', typ: 'mnozenie', nazwa: 'Podwajanie',
    krotko: '×2 to podwojenie, ×4 – dwa podwojenia, ×8 – trzy.',
    przyklad: [4, 7],
    pasuje: function (a, b) { return (zbiorPodw(a) && b >= 2) || (zbiorPodw(b) && a >= 2); },
    kroki: function (a, b) {
      var f, n;
      if (zbiorPodw(a) && zbiorPodw(b)) { f = Math.min(a, b); n = f === a ? b : a; }
      else if (zbiorPodw(b) && a >= 2) { f = b; n = a; }
      else { f = a; n = b; }
      var ile = f === 2 ? 1 : f === 4 ? 2 : 3;
      var KOLORY = ['a', 'b', 'c', 'd'];
      var k = [], z = [];
      // bloki: blok 0 – 1 rząd, blok i – 2^(i-1) rzędów
      function scena(bloki, duch) {
        var r = [], v = n;
        for (var i = 0; i < bloki; i++) {
          var lr = i === 0 ? 1 : Math.pow(2, i - 1);
          for (var j = 0; j < lr; j++) {
            var ost = j === lr - 1, nowy = i === bloki - 1 && i > 0;
            var p = ost ? (duch && i === bloki - 1 ? '?' : String(i === 0 ? n : n * Math.pow(2, i))) : null;
            r.push(rzad(n, KOLORY[i], { nowy: nowy, duch: duch && i === bloki - 1, podpis: p }));
          }
        }
        return { typ: 'kropki', rzedy: r };
      }
      var opis = ile === 1 ? 'Razy 2 to podwojenie: liczbę dodajemy do niej samej.' : ile === 2 ? 'Razy 4 to dwa podwojenia: ×2 i jeszcze raz ×2.' : 'Razy 8 to trzy podwojenia: ×2, ×2 i jeszcze raz ×2.';
      k.push(krok(opis + ' Zacznij od ' + n + '.', scena(1, false), z));
      var v = n;
      for (var i = 1; i <= ile; i++) {
        if (i < ile) {
          z.push(v + ' + ' + v + ' = ' + (2 * v));
          k.push(krok('Podwój: ' + v + ' + ' + v + ' = ' + (2 * v) + '.', scena(i + 1, false), z));
          v *= 2;
        } else {
          z.push(v + ' + ' + v + ' = ?');
          k.push(krok((ile > 1 ? 'Podwój ostatni raz: ' : 'Podwój: ') + v + ' + ' + v + ' = ?', scena(i + 1, true), z));
        }
      }
      return k;
    }
  });

  metoda({
    id: 'mn-zamiana', typ: 'mnozenie', nazwa: 'Zamiana kolejności',
    krotko: '8 × 3 = 3 × 8 – łatwiej policzyć 3 razy po 8 niż 8 razy po 3.',
    przyklad: [8, 3],
    pasuje: function (a, b) { return a > b && b >= 2; },
    kroki: function (a, b) {
      var k = [], z = [sumaPowt(b, a)];
      k.push(krok(a + ' ' + RAZY + ' ' + b + ' to ' + a + ' razy po ' + b + '. Trzeba by dodawać ' + b + ' aż ' + a + ' razy!', { typ: 'rozklad', tokeny: tokeny(a, RAZY, b) }, z));
      z.push(a + ' ' + RAZY + ' ' + b + ' = ' + b + ' ' + RAZY + ' ' + a);
      k.push(krok('Zamień liczby miejscami – wynik się nie zmieni: ' + a + ' ' + RAZY + ' ' + b + ' = ' + b + ' ' + RAZY + ' ' + a + '.', { typ: 'rozklad', tokeny: tokeny(b, RAZY, a), zamiana: [0, 2] }, z));
      k.push(krok('Teraz wystarczy ' + b + ' razy po ' + a + ': ' + il(b, 'talerz') + ', na każdym ' + il(a, 'jablko') + '.', { typ: 'talerze', ile: b, po: a, noweOd: 0, noweJablka: true }, z));
      var podp = zakres(b).map(function (i) { return i < b - 1 ? String(a * (i + 1)) : '?'; });
      z.push(sumaPowt(a, b) + ' = ?');
      k.push(krok('Licz jabłka po ' + a + ': ' + podp.slice(0, -1).join(', ') + '… Ile jest wszystkich jabłek?', { typ: 'talerze', ile: b, po: a, podpisy: podp }, z));
      return k;
    }
  });

  metoda({
    id: 'mn-rozklad', typ: 'mnozenie', nazwa: 'Rozkład na znane części',
    krotko: '7 × 8 = 5 × 8 + 2 × 8 – dwie łatwiejsze części.',
    przyklad: [7, 8],
    pasuje: function (a, b) { return a >= 3 && b >= 3 && Math.max(a, b) >= 6 && a < 10 && b < 10; },
    kroki: function (a, b) {
      var k = [], z = [], wiersze = a >= 6, r, p1, p2, s1, s2, sc;
      if (wiersze) {
        r = a - 5; p1 = 5 * b; p2 = r * b;
        s1 = '5 ' + RAZY + ' ' + b; s2 = r + ' ' + RAZY + ' ' + b;
        sc = function (nowy, cz) {
          return { typ: 'kropki', rzedy: zakres(a).map(function (i) { return rzad(b, i < 5 ? 'a' : 'b', { nowy: nowy }); }), liniaPoRzedzie: 4,
            licz: cz === 1 ? { odR: 0, doR: 4, odK: 0, doK: b - 1 } : cz === 2 ? { odR: 5, doR: a - 1, odK: 0, doK: b - 1 } : null };
        };
        z.push(a + ' ' + RAZY + ' ' + b + ' = ' + s1 + ' + ' + s2);
        k.push(krok(a + ' ' + RAZY + ' ' + b + ' to ' + il(a, 'rzad') + ' po ' + b + '. Rozłóż na łatwiejsze części: ' + a + ' = 5 + ' + r + '.', sc(true), z));
      } else {
        r = b - 5; p1 = a * 5; p2 = a * r;
        s1 = a + ' ' + RAZY + ' 5'; s2 = a + ' ' + RAZY + ' ' + r;
        sc = function (nowy, cz) {
          return { typ: 'kropki', rzedy: rzedy(a, b, 'a', { kolory: powtorz('a', 5).concat(powtorz('b', r)), nowy: nowy }), liniaPoKolumnie: 4,
            licz: cz === 1 ? { odR: 0, doR: a - 1, odK: 0, doK: 4 } : cz === 2 ? { odR: 0, doR: a - 1, odK: 5, doK: b - 1 } : null };
        };
        z.push(a + ' ' + RAZY + ' ' + b + ' = ' + s1 + ' + ' + s2);
        k.push(krok(a + ' ' + RAZY + ' ' + b + ' to ' + il(a, 'rzad') + ' po ' + b + '. Rozłóż każdy rząd na łatwiejsze części: ' + b + ' = 5 + ' + r + '.', sc(true), z));
      }
      z.push(s1 + ' = ' + p1);
      k.push(krok('Niebieska część: ' + s1 + ' = ' + p1 + '.', sc(false, 1), z));
      z.push(s2 + ' = ' + p2);
      k.push(krok('Pomarańczowa część: ' + s2 + ' = ' + p2 + '.', sc(false, 2), z));
      z.push(p1 + ' + ' + p2 + ' = ?');
      k.push(krok('Dodaj obie części: ' + p1 + ' + ' + p2 + '. Ile to razem?', sc(false), z));
      return k;
    }
  });

  metoda({
    id: 'mn-grupy', typ: 'mnozenie', nazwa: 'Grupy przedmiotów',
    krotko: '4 × 3 to 4 talerze, na każdym 3 jabłka.',
    przyklad: [4, 3],
    pasuje: function (a, b) { return a >= 2 && b >= 2; },
    kroki: function (a, b) {
      var k = [];
      k.push(krok(a + ' ' + RAZY + ' ' + b + ' to ' + a + ' razy po ' + b + '. Postaw ' + il(a, 'talerz') + '.', { typ: 'talerze', ile: a, po: 0, noweOd: 0 }));
      k.push(krok('Na każdym talerzu połóż ' + il(b, 'jablko') + '.', { typ: 'talerze', ile: a, po: b, noweJablka: true }));
      var podp = zakres(a).map(function (i) { return i < a - 1 ? String(b * (i + 1)) : null; });
      k.push(krok('Licz jabłka, dodając po ' + b + ': ' + podp.slice(0, -1).join(', ') + '…', { typ: 'talerze', ile: a, po: b, podpisy: podp }));
      podp[a - 1] = '?';
      k.push(krok('Ile jabłek jest na wszystkich talerzach?', { typ: 'talerze', ile: a, po: b, podpisy: podp }, [sumaPowt(b, a) + ' = ?']));
      return k;
    }
  });

  metoda({
    id: 'mn-tablica', typ: 'mnozenie', nazwa: 'Tablica kropek',
    krotko: 'Rzędy i kolumny kropek. Po obróceniu kropek jest tyle samo.',
    przyklad: [3, 5],
    pasuje: function (a, b) { return a >= 2 && b >= 2; },
    kroki: function (a, b) {
      var k = [];
      k.push(krok('Ułóż kropki: ' + il(a, 'rzad') + ', w każdym ' + il(b, 'kropka') + '.', { typ: 'kropki', rzedy: rzedy(a, b, 'a', { nowy: true }) }));
      var obrot = a === b ? 'Po obróceniu kwadrat wygląda tak samo – kropek jest tyle samo.'
        : 'Teraz ' + odm(b, 'jest', 'są', 'jest') + ' ' + il(b, 'rzad') + ' po ' + a + ', a kropek dalej tyle samo! Dlatego ' + a + ' ' + RAZY + ' ' + b + ' = ' + b + ' ' + RAZY + ' ' + a + '.';
      k.push(krok('Obróć tablicę. ' + obrot, { typ: 'kropki', rzedy: rzedy(b, a, 'b'), obrot: true }, [a + ' ' + RAZY + ' ' + b + ' = ' + b + ' ' + RAZY + ' ' + a]));
      var podp = function (pyt) { return zakres(a).map(function (i) { return rzad(b, 'a', { podpis: i < a - 1 ? String(b * (i + 1)) : (pyt ? '?' : null) }); }); };
      k.push(krok('Wróć do ' + a + ' rzędów i licz rzędami, po ' + b + '.', { typ: 'kropki', rzedy: podp(false), licz: { odR: 0, doR: a - 1, odK: 0, doK: b - 1 } }));
      k.push(krok('Ile jest wszystkich kropek?', { typ: 'kropki', rzedy: podp(true) }, [sumaPowt(b, a) + ' = ?']));
      return k;
    }
  });

  metoda({
    id: 'mn-os', typ: 'mnozenie', nazwa: 'Skoki na osi (dodawanie wielokrotne)',
    krotko: '4 × 6 to 4 skoki po 6: 6 + 6 + 6 + 6.',
    przyklad: [4, 6],
    pasuje: function (a, b) { return a >= 2 && b >= 2 && a * b <= 100; },
    kroki: function (a, b) {
      var skoki = zakres(a).map(function (i) { return { z: i * b, na: (i + 1) * b, k: b }; });
      var kroki = krokiNaOsi(0, skoki, '+', a * b, a + ' ' + RAZY + ' ' + b + ' to ' + il(a, 'skok') + ' po ' + b + ': ' + sumaPowt(b, a) + '. Zaczynamy od zera.', { grupuj: true });
      return kroki;
    }
  });

  // ============ BRAKUJĄCY CZYNNIK (poziom 3: ☐ × k = c) ============

  metoda({
    id: 'czy-os', typ: 'czynnik', nazwa: 'Skoki do celu',
    krotko: '? × 4 = 28: skaczemy po 4 od zera do 28 i liczymy skoki.',
    przyklad: [4, 28],
    pasuje: function (k, c) { return k >= 1 && c >= k && c % k === 0 && c <= 100; },
    kroki: function (kk, c) {
      var R = c / kk, ok = oknoOsi(0, c), z = [], k = [];
      function scena(n, noweOd, pyt) {
        return { typ: 'os', od: ok.od, do: ok.do, ukryj: R, start: 0, punkty: [{ v: c, kolor: 'x' }], bezLadowan: true,
          skoki: zakres(n).map(function (i) { return { z: i * kk, na: (i + 1) * kk, et: pyt && i === n - 1 ? '?' : (i + 1) + '.', nowy: i >= noweOd }; }) };
      }
      k.push(krok('Skacz po ' + kk + ' od zera aż do ' + c + '. Liczba skoków to szukana liczba.', scena(0, 0), z));
      if (R >= 2) k.push(krok('Pierwszy skok: o ' + kk + '.', scena(1, 0), z));
      if (R >= 3) k.push(krok('Skacz dalej po ' + kk + '. Numeruj skoki.', scena(R - 1, 1), z));
      z.push('? ' + RAZY + ' ' + kk + ' = ' + c);
      k.push(krok((R >= 2 ? 'Jeszcze jeden skok i jesteś na ' : 'Jeden skok i jesteś na ') + c + '! Ile jest wszystkich skoków?', scena(R, R - 1, true), z));
      return k;
    }
  });

  metoda({
    id: 'czy-grupy', typ: 'czynnik', nazwa: 'Rozkładanie na talerze',
    krotko: '? × 3 = 15: kładziemy po 3 jabłka na talerze i liczymy talerze.',
    przyklad: [3, 15],
    pasuje: function (k, c) { return k >= 2 && c % k === 0 && c / k >= 2 && c / k <= 10; },
    kroki: function (kk, c) {
      var R = c / kk, k = [];
      var podp = function (n, pyt) { return zakres(n).map(function (i) { return pyt && i === n - 1 ? '?' : String(i + 1); }); };
      k.push(krok('Masz ' + il(c, 'jablko') + '. Kładź po ' + kk + ' na każdy talerz.', { typ: 'talerze', ile: 1, po: kk, noweOd: 0, noweJablka: true, podpisy: podp(1) }));
      if (R >= 3) k.push(krok('Kładź dalej po ' + kk + ' na kolejne talerze. Jabłek ubywa…', { typ: 'talerze', ile: R - 1, po: kk, noweOd: 1, noweJablka: true, podpisy: podp(R - 1) }));
      k.push(krok('Zostało jeszcze ' + il(kk, 'jablko') + ' – na ostatni talerz. Ile talerzy potrzeba razem?', { typ: 'talerze', ile: R, po: kk, duchOd: R - 1, podpisy: podp(R, true) }, ['? ' + RAZY + ' ' + kk + ' = ' + c]));
      return k;
    }
  });


  // ============ DZIELENIE ============  (a : b – a jabłek, b talerzy albo po b na talerz)

  function zapisDz(a, b) { return a + ' ' + DZIEL + ' ' + b; }

  metoda({
    id: 'dz-zero', typ: 'dzielenie', nazwa: 'Zero podzielone',
    krotko: '0 : 4 – nie ma jabłek, więc żaden talerz nic nie dostaje.',
    przyklad: [0, 4],
    pasuje: function (a, b) { return a === 0 && b >= 1; },
    kroki: function (a, b) {
      return [
        krok(zapisDz(0, b) + ' to rozdzielenie zera jabłek na ' + il(b, 'talerz') + '. Postaw talerze… ale jabłek nie ma wcale!', { typ: 'talerze', ile: b, po: 0, noweOd: 0 }),
        krok('Nie ma czego rozdawać. Ile jabłek dostanie każdy talerz?', { typ: 'talerze', ile: b, po: 0 }, [zapisDz(0, b) + ' = ?'])
      ];
    }
  });

  metoda({
    id: 'dz-jeden', typ: 'dzielenie', nazwa: 'Dzielenie przez 1',
    krotko: '7 : 1 – wszystkie jabłka trafiają na jeden talerz.',
    przyklad: [7, 1],
    pasuje: function (a, b) { return b === 1 && a >= 1 && a <= 10; },
    kroki: function (a) {
      return [
        krok(zapisDz(a, 1) + ': mamy ' + il(a, 'jablko') + ' i tylko 1 talerz. Wszystko kładziemy na ten jeden talerz.', { typ: 'talerze', ile: 1, po: a, noweOd: 0, noweJablka: true }),
        krok('Dzielenie przez 1 nie zmienia liczby. Ile jabłek jest na talerzu?', { typ: 'talerze', ile: 1, po: a, podpisy: ['?'] }, [zapisDz(a, 1) + ' = ?'])
      ];
    }
  });

  metoda({
    id: 'dz-samo', typ: 'dzielenie', nazwa: 'Liczba podzielona przez siebie',
    krotko: '6 : 6 – sześć jabłek na sześć talerzy: każdy dostaje po jednym.',
    przyklad: [6, 6],
    pasuje: function (a, b) { return a === b && a >= 2; },
    kroki: function (a) {
      var podp = zakres(a).map(function () { return null; });
      podp[a - 1] = '?';
      return [
        krok(zapisDz(a, a) + ': mamy ' + il(a, 'jablko') + ' i ' + il(a, 'talerz') + '. Jabłek jest tyle samo, co talerzy.', { typ: 'talerze', ile: a, po: 0, noweOd: 0 }),
        krok('Połóż po jednym jabłku na każdym talerzu – wszystkie jabłka się rozeszły. Ile jabłek jest na jednym talerzu?', { typ: 'talerze', ile: a, po: 1, noweJablka: true, podpisy: podp }, [zapisDz(a, a) + ' = ?'])
      ];
    }
  });

  metoda({
    id: 'dz-rozdawanie', typ: 'dzielenie', nazwa: 'Rozdawanie po równo',
    krotko: '12 : 3 – rozdajemy 12 jabłek na 3 talerze, po jednym, aż się skończą.',
    przyklad: [12, 3],
    pasuje: function (a, b) { return b >= 2 && b <= 10 && a % b === 0 && a / b >= 2 && a / b <= 10; },
    kroki: function (a, b) {
      var R = a / b, k = [];
      var pyt = zakres(b).map(function () { return null; });
      pyt[b - 1] = '?';
      k.push(krok(zapisDz(a, b) + ' to rozdzielenie ' + a + ' jabłek po równo na ' + il(b, 'talerz') + '. Postaw ' + il(b, 'talerz') + '.', { typ: 'talerze', ile: b, po: 0, noweOd: 0 }));
      k.push(krok('Rozdawaj po kolei: na każdy talerz po jednym jabłku. Jedna runda zabiera ' + il(b, 'jablko') + '.', { typ: 'talerze', ile: b, po: 1, uklad: R, noweJablka: true, rundami: true }, ['1 runda: ' + il(b, 'jablko')]));
      if (R >= 3) k.push(krok('Rozdawaj dalej, runda po rundzie. Każda runda to znowu ' + il(b, 'jablko') + '.', { typ: 'talerze', ile: b, po: R - 1, uklad: R, noweJablka: true, rundami: true, jablkaOd: 1 }, ['1 runda: ' + il(b, 'jablko'), 'kolejne rundy…']));
      k.push(krok('Ostatnia runda – jabłka się skończyły. Wszystkie talerze mają tyle samo. Ile jabłek jest na jednym talerzu?', { typ: 'talerze', ile: b, po: R, noweJablka: true, rundami: true, jablkaOd: R - 1, podpisy: pyt }, [b + ' ' + RAZY + ' ? = ' + a]));
      return k;
    }
  });

  metoda({
    id: 'dz-mnozenie', typ: 'dzielenie', nazwa: 'Dzielenie to mnożenie od tyłu',
    krotko: '24 : 4 = ? to pytanie: ile razy 4 daje 24? ? × 4 = 24.',
    przyklad: [24, 4],
    pasuje: function (a, b) { return b >= 2 && a >= b && a % b === 0 && a <= 100; },
    kroki: function (a, b) {
      var R = a / b, ok = oknoOsi(0, a), z = [zapisDz(a, b) + ' = ?'], k = [];
      function scena(n, noweOd, pyt) {
        return { typ: 'os', od: ok.od, do: ok.do, ukryj: R, start: 0, punkty: [{ v: a, kolor: 'x' }], bezLadowan: true,
          skoki: zakres(n).map(function (i) { return { z: i * b, na: (i + 1) * b, et: pyt && i === n - 1 ? '?' : (i + 1) + '.', nowy: i >= noweOd }; }) };
      }
      z.push('? ' + RAZY + ' ' + b + ' = ' + a);
      k.push(krok('Dzielenie to mnożenie od tyłu. Zamiast ' + zapisDz(a, b) + ' zapytaj: ile razy po ' + b + ' daje ' + a + '?',
        { typ: 'rozklad', tokeny: ['?', RAZY, String(b), '=', String(a)] }, z));
      k.push(krok('Sprawdź na osi: skacz po ' + b + ' od zera aż do ' + a + '. Liczba skoków to wynik dzielenia.', scena(0, 0), z));
      if (R >= 2) k.push(krok(R === 2 ? 'Zrób pierwszy skok po ' + b + '.' : 'Skacz po ' + b + ' i numeruj skoki.', scena(R - 1, 0), z));
      k.push(krok((R >= 2 ? 'Jeszcze jeden skok i jesteś na ' : 'Jeden skok i jesteś na ') + a + '! Ile razy po ' + b + ' daje ' + a + '?', scena(R, R - 1, true), z));
      return k;
    }
  });

  metoda({
    id: 'dz-grupy', typ: 'dzielenie', nazwa: 'Ile talerzy? (po równo w grupach)',
    krotko: '15 : 3 – kładziemy po 3 jabłka na talerz i liczymy talerze.',
    przyklad: [15, 3],
    pasuje: function (a, b) { return b >= 2 && a % b === 0 && a / b >= 2 && a / b <= 10; },
    kroki: function (a, b) {
      var R = a / b, k = [];
      var podp = function (n, pyt) { return zakres(n).map(function (i) { return pyt && i === n - 1 ? '?' : String(i + 1); }); };
      k.push(krok(zapisDz(a, b) + ' można policzyć tak: masz ' + il(a, 'jablko') + ' i kładziesz po ' + b + ' na każdy talerz. Ile talerzy się zapełni?', { typ: 'talerze', ile: 1, po: b, noweOd: 0, noweJablka: true, podpisy: podp(1) }));
      if (R >= 3) k.push(krok('Kładź dalej po ' + b + ' i numeruj talerze. Jabłek ubywa…', { typ: 'talerze', ile: R - 1, po: b, noweOd: 1, noweJablka: true, podpisy: podp(R - 1) }));
      k.push(krok('Ostatnie ' + il(b, 'jablko') + ' – na ostatni talerz. Ile talerzy się zapełniło?', { typ: 'talerze', ile: R, po: b, duchOd: R - 1, podpisy: podp(R, true) }, [zapisDz(a, b) + ' = ?']));
      return k;
    }
  });

  metoda({
    id: 'dz-os', typ: 'dzielenie', nazwa: 'Skoki w tył do zera',
    krotko: '20 : 5 – od 20 skaczemy w tył po 5 aż do zera i liczymy skoki.',
    przyklad: [20, 5],
    pasuje: function (a, b) { return b >= 2 && a % b === 0 && a / b >= 2 && a / b <= 10; },
    kroki: function (a, b) {
      var R = a / b, ok = oknoOsi(0, a), z = [], k = [];
      function scena(n, noweOd, pyt) {
        return { typ: 'os', od: ok.od, do: ok.do, ukryj: R, start: a, punkty: [{ v: 0, kolor: 'x' }], bezLadowan: true,
          skoki: zakres(n).map(function (i) { return { z: a - i * b, na: a - (i + 1) * b, et: pyt && i === n - 1 ? '?' : (i + 1) + '.', minus: true, nowy: i >= noweOd }; }) };
      }
      k.push(krok(zapisDz(a, b) + ': ile razy można zabrać ' + b + ' od ' + a + '? Zacznij na ' + a + ' i skacz w tył po ' + b + ' aż do zera.', scena(0, 0), z));
      k.push(krok('Pierwszy skok w tył: o ' + b + '.', scena(1, 0), z));
      if (R >= 3) k.push(krok('Skacz dalej w tył po ' + b + ' i numeruj skoki.', scena(R - 1, 1), z));
      z.push(zapisDz(a, b) + ' = ?');
      k.push(krok('Ostatni skok i jesteś na zerze! Ile było wszystkich skoków?', scena(R, R - 1, true), z));
      return k;
    }
  });

  metoda({
    id: 'dz-polowa', typ: 'dzielenie', nazwa: 'Dzielenie przez 2 to połowa',
    krotko: '16 : 2 – szukamy liczby, która dodana do siebie da 16.',
    przyklad: [16, 2],
    pasuje: function (a, b) { return b === 2 && a >= 4 && a % 2 === 0 && a <= 20; },
    kroki: function (a) {
      var R = a / 2;
      return [
        krok(zapisDz(a, 2) + ' to połowa z ' + a + '. Przetnij pasek ' + a + ' na dwie równe części.',
          { typ: 'tasma', calosc: { v: a, et: String(a) }, czesci: [{ v: R, et: '?', pyt: true, nowy: true }, { v: R, et: '?', pyt: true, nowy: true }] }),
        krok('Obie części są takie same. Jaka liczba dodana do siebie daje ' + a + '?',
          { typ: 'tasma', calosc: { v: a, et: String(a) }, czesci: [{ v: R, et: '?', pyt: true }, { v: R, et: '?', pyt: true }] }, ['? + ? = ' + a])
      ];
    }
  });

  P.METODY = METODY;
  P.TYPY = ['dodawanie', 'odejmowanie', 'mnozenie', 'czynnik', 'dzielenie'];
  P.NAZWY_TYPOW = { dodawanie: 'Dodawanie', odejmowanie: 'Odejmowanie', mnozenie: 'Mnożenie', czynnik: 'Mnożenie – brakująca liczba', dzielenie: 'Dzielenie' };

  P.metoda = function (id) {
    for (var i = 0; i < METODY.length; i++) if (METODY[i].id === id) return METODY[i];
    return null;
  };

  P.pasujace = function (typ, a, b) {
    return METODY.filter(function (m) { return m.typ === typ && m.pasuje(a, b); });
  };

  // ------------------------------------------------------------------ zadanie → problem

  // Poziom 3 z pustym polem w działaniu (np. ☐ + 34 = 40) zamieniamy na równoważny
  // problem z niewiadomą w wyniku (40 − 34 = ?), żeby metody działały tak samo.
  P.problem = function (t) {
    var puste = t.puste || 'wynik', c = t.wynik;
    if (puste === 'wynik') return { typ: t.typ, a: t.a, b: t.b, R: t.wynik, puste: 'wynik', zad: t };
    if (t.typ === 'dodawanie') {
      var zn = puste === 'a' ? t.b : t.a;
      return { typ: 'odejmowanie', a: c, b: zn, R: t[puste], puste: puste, zad: t };
    }
    if (t.typ === 'odejmowanie') {
      if (puste === 'a') return { typ: 'dodawanie', a: c, b: t.b, R: t.a, puste: puste, zad: t };
      return { typ: 'odejmowanie', a: t.a, b: c, R: t.b, puste: puste, zad: t };
    }
    if (t.typ === 'dzielenie') {
      // ☐ : b = w → b × w = ?   (cała liczba to b części po w);   a : ☐ = w → a : w = ?
      if (puste === 'a') return { typ: 'mnozenie', a: t.b, b: c, R: t.a, puste: puste, zad: t };
      return { typ: 'dzielenie', a: t.a, b: c, R: t.b, puste: puste, zad: t };
    }
    var kk = puste === 'a' ? t.b : t.a;
    return { typ: 'czynnik', a: kk, b: c, R: t[puste], puste: puste, zad: t };
  };

  // Liczby widoczne w zadaniu (te dziecko już zna).
  P.liczbyZadania = function (t) {
    var puste = t.puste || 'wynik';
    return ['a', 'b', 'wynik'].filter(function (p) { return p !== puste; }).map(function (p) { return t[p]; });
  };

  P.zapisZadania = function (t) {
    var puste = t.puste || 'wynik';
    function cz(p) { return p === puste ? '?' : String(t[p]); }
    return cz('a') + ' ' + t.znak + ' ' + cz('b') + ' = ' + cz('wynik');
  };

  P.zapisProblemu = function (typ, a, b) {
    if (typ === 'czynnik') return '? ' + RAZY + ' ' + a + ' = ' + b;
    var znak = typ === 'dodawanie' ? '+' : typ === 'odejmowanie' ? MI : typ === 'dzielenie' ? DZIEL : RAZY;
    return a + ' ' + znak + ' ' + b + ' = ?';
  };

  P.wynikProblemu = function (typ, a, b) {
    if (typ === 'dodawanie') return a + b;
    if (typ === 'odejmowanie') return a - b;
    if (typ === 'mnozenie') return a * b;
    if (typ === 'dzielenie') return a / b;
    return b / a;
  };

  // Krok wstępny dla zadań z pustym polem w działaniu (poziom 3).
  P.wstep = function (pr) {
    var t = pr.zad;
    if (!t || pr.puste === 'wynik') return [];
    if (t.typ === 'dodawanie') {
      var zn = pr.b, c = pr.a;
      var czesci = [{ v: zn, et: String(zn), kolor: 'b' }, { v: pr.R, et: '?', pyt: true, nowy: true }];
      if (pr.puste === 'a') czesci.reverse();
      return [krok('Brakuje jednej liczby. Razem z ' + zn + ' ma dać ' + c + '. Tę brakującą część znajdziesz odejmowaniem: ' + c + ' ' + MI + ' ' + zn + '.',
        { typ: 'tasma', calosc: { v: c, et: String(c) }, czesci: czesci }, [c + ' ' + MI + ' ' + zn + ' = ?'])];
    }
    if (t.typ === 'odejmowanie' && pr.puste === 'a') {
      return [krok('Od nieznanej liczby zabrano ' + t.b + ' i zostało ' + t.wynik + '. Cała liczba to obie części razem: ' + t.wynik + ' + ' + t.b + '.',
        { typ: 'tasma', calosc: { v: t.a, et: '?', pyt: true }, czesci: [{ v: t.b, et: String(t.b), kolor: 'b' }, { v: t.wynik, et: String(t.wynik), kolor: 'c' }] },
        [t.wynik + ' + ' + t.b + ' = ?'])];
    }
    if (t.typ === 'odejmowanie') {
      return [krok('Z liczby ' + t.a + ' trzeba zabrać tyle, żeby zostało ' + t.wynik + '. Ta część to ' + t.a + ' ' + MI + ' ' + t.wynik + '.',
        { typ: 'tasma', calosc: { v: t.a, et: String(t.a) }, czesci: [{ v: t.b, et: '?', pyt: true, nowy: true }, { v: t.wynik, et: String(t.wynik), kolor: 'c' }] },
        [t.a + ' ' + MI + ' ' + t.wynik + ' = ?'])];
    }
    if (t.typ === 'dzielenie' && pr.puste === 'a') {
      return [krok('Szukamy liczby, którą podzielono na ' + t.b + ' równe części, i w każdej części jest ' + t.wynik + '. Cała liczba to ' + t.b + ' razy po ' + t.wynik + '.',
        { typ: 'rozklad', tokeny: ['?', DZIEL, String(t.b), '=', String(t.wynik)] }, [t.b + ' ' + RAZY + ' ' + t.wynik + ' = ?'])];
    }
    if (t.typ === 'dzielenie') {
      return [krok('Na ile równych części trzeba podzielić ' + t.a + ', żeby w każdej było ' + t.wynik + '? Policz ' + zapisDz(t.a, t.wynik) + '.',
        { typ: 'rozklad', tokeny: [String(t.a), DZIEL, '?', '=', String(t.wynik)] }, [zapisDz(t.a, t.wynik) + ' = ?'])];
    }
    var tok = pr.puste === 'a' ? ['?', RAZY, String(t.b), '=', String(t.wynik)] : [String(t.a), RAZY, '?', '=', String(t.wynik)];
    var dalej = pr.puste === 'a' ? '' : ' Zamień kolejność: ' + t.a + ' ' + RAZY + ' ? = ? ' + RAZY + ' ' + t.a + '.';
    return [krok('Szukamy liczby, która pomnożona przez ' + pr.a + ' da ' + pr.b + '.' + dalej + ' Pytamy: ile razy po ' + pr.a + ' daje ' + pr.b + '?',
      { typ: 'rozklad', tokeny: tok }, ['? ' + RAZY + ' ' + pr.a + ' = ' + pr.b])];
  };

  // ------------------------------------------------------------------ rotacja metod w sesji

  // Jedno zadanie = jedna metoda. Metoda zapisuje się w zadaniu (t.metoda), więc po wznowieniu
  // sesji jest ta sama. Nowe zadanie dostaje metodę najrzadziej dotąd użytą w tej sesji wśród
  // pasujących (przy remisie – pierwszą z katalogu, czyli najbardziej „szkolną” dla tego zadania).
  P.wybierzMetode = function (s, nr) {
    var t = s.zadania[nr], pr = P.problem(t);
    var kandydaci = P.pasujace(pr.typ, pr.a, pr.b);
    if (t.metoda) {
      var stara = P.metoda(t.metoda);
      if (stara && kandydaci.indexOf(stara) >= 0) return stara;
    }
    var licz = {};
    s.zadania.forEach(function (z, i) { if (i !== nr && z.metoda) licz[z.metoda] = (licz[z.metoda] || 0) + 1; });
    var min = Infinity, wybor = null;
    kandydaci.forEach(function (m) { var n = licz[m.id] || 0; if (n < min) { min = n; wybor = m; } });
    t.metoda = wybor ? wybor.id : null;
    return wybor;
  };

  // Pełna podpowiedź do zadania nr w sesji (bez zmiany punktów).
  P.dlaZadania = function (s, nr) {
    if (s.zadania[nr] && s.zadania[nr].tekst && window.Tekstowe) return window.Tekstowe.podpowiedz(s, nr);
    if (s.zadania[nr] && s.zadania[nr].zagadka && window.Zagadki) return window.Zagadki.podpowiedz(s, nr);
    var t = s.zadania[nr], pr = P.problem(t), m = P.wybierzMetode(s, nr);
    return { metoda: m, kroki: P.wstep(pr).concat(m.kroki(pr.a, pr.b)), zadanie: P.zapisZadania(t), wynik: pr.R, znane: P.liczbyZadania(t) };
  };

  // Inne sposoby na to samo zadanie (zwykłe działanie) i podpowiedź następnym z nich – gdy pierwszy nie pomógł.
  P.inneSposoby = function (t) {
    if (!t || t.tekst || t.zagadka || !t.typ) return [];
    var pr = P.problem(t);
    return P.pasujace(pr.typ, pr.a, pr.b).filter(function (m) { return m.id !== t.metoda; });
  };
  P.innySposob = function (s, nr) {
    var t = s.zadania[nr], inne = P.inneSposoby(t);
    if (!inne.length) return null;
    var po = METODY.indexOf(P.metoda(t.metoda));
    t.metoda = (inne.filter(function (m) { return METODY.indexOf(m) > po; })[0] || inne[0]).id;
    return P.dlaZadania(s, nr);
  };

  // Dziecko kliknęło „Jak to policzyć?”: podpowiedź + zapamiętanie jej użycia (0,5 pkt zamiast 1).
  P.uzyj = function (s, nr) {
    var t = s.zadania[nr];
    if (!t || t.rozwiazane) return null;
    var h = P.dlaZadania(s, nr);
    t.podpowiedz = true;
    // duża zagadka: pół punktu tylko za pola, które pokazuje podpowiedź
    if (t.duza && h.polaPodp) h.polaPodp.forEach(function (j) { if (t.pola[j] && !t.pola[j].dobre) t.pola[j].podp = true; });
    return h;
  };

  // Galeria: metoda na przykładowych (albo podanych) liczbach – bez wpływu na punkty.
  P.przyklad = function (m, a, b) {
    if (a == null) { a = m.przyklad[0]; b = m.przyklad[1]; }
    return { metoda: m, kroki: m.kroki(a, b), zadanie: P.zapisProblemu(m.typ, a, b), wynik: P.wynikProblemu(m.typ, a, b), a: a, b: b, znane: [a, b] };
  };

  // Losowe inne liczby pasujące do metody (galeria, przycisk „Inne liczby”).
  P.losujLiczby = function (m, los) {
    los = los || Math.random;
    for (var proba = 0; proba < 2000; proba++) {
      var a, b;
      if (m.typ === 'dodawanie') { a = 1 + Math.floor(los() * 59); b = 1 + Math.floor(los() * (60 - a)); }
      else if (m.typ === 'odejmowanie') { a = 2 + Math.floor(los() * 59); b = 1 + Math.floor(los() * (a - 1)); }
      else if (m.typ === 'mnozenie') { a = Math.floor(los() * 11); b = Math.floor(los() * 11); }
      else if (m.typ === 'dzielenie') { b = 1 + Math.floor(los() * 10); a = b * Math.floor(los() * 11); }
      else { var x = 1 + Math.floor(los() * 10); a = 1 + Math.floor(los() * 10); b = a * x; }
      if (b >= 1 || m.typ === 'mnozenie') if (m.pasuje(a, b)) return [a, b];
    }
    return m.przyklad.slice();
  };

  // ------------------------------------------------------------------ narracja

  // Tekst kroku przygotowany do czytania na głos (etap 3: przycisk „Przeczytaj”, TTS).
  P.mowa = function (tekst) {
    if (window.Tekstowe) tekst = window.Tekstowe.mowaJednostek(tekst);
    return String(tekst)
      // dzielenie: „24 : 4” (dwukropek ze spacjami między liczbami; „po 3: 3, 6” to nie dzielenie)
      .replace(/(\d|\?|☐) : (?=\d|\?|☐)/g, function (c, x) { return (x === '?' ? 'ile' : x) + ' podzielić przez '; })
      .replace(/\s*=\s*\?/g, ' równa się ile?')
      .replace(/\?\s*([×+−])/g, 'ile $1')
      .replace(/×/g, ' razy ')
      .replace(/−/g, ' minus ')
      .replace(/(\d+)\s?°C/g, function (c, n) { return n + ' ' + Odmiana.odm(+n, 'stopień', 'stopnie', 'stopni'); })
      .replace(/°C/g, ' stopni Celsjusza ')
      .replace(/\s\+\s/g, ' plus ')
      .replace(/=/g, ' równa się ')
      .replace(/\s<\s/g, ' jest mniejsze niż ')
      .replace(/\s>\s/g, ' jest większe niż ')
      .replace(/☐/g, ' okienko ')
      .replace(/[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, '')
      .replace(/…/g, '')
      .replace(/–/g, ',')
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Wszystkie liczby, które widać w kroku (narracja, zapis i rysunek) – używane w testach,
  // żeby sprawdzić, że wynik nigdzie się nie pojawia.
  P.widoczneLiczby = function (k) {
    var tekst = k.tekst + ' ' + k.zapis.join(' ');
    if (window.PodpRysuj && k.rys) tekst += ' ' + window.PodpRysuj.tekstyRysunku(k.rys).join(' ');
    return (tekst.match(/\d+/g) || []).map(Number);
  };

  window.Podpowiedzi = P;
})();
