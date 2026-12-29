/* big-puzzles.js – duże zagadki: osobny tryb „🧩 Duża zagadka” (zmiana rodzica po etapie 5, 05.12.2026).
   Jedna duża zagadka = jedna sesja z jednym zadaniem (t.zagadka = true, t.duza = typ) o wielu polach.
   Punkty liczone za każde pole osobno (Session.sprawdz): dobrze od razu 1, po poprawce 0. Podpowiedź pokazuje
   jedno miejsce (pole albo domek) – tylko pola, których dotyczy (h.polaPodp), dostają 0,5.
   Liczby zgodne z wybranymi działaniami i zakresami (te same zasady co małe zagadki – Zagadki.wew).
   Wielkość (ust.poziom): 1 mała, 2 średnia, 3 duża. */
(function () {
  'use strict';

  var Z = window.Zagadki, W = Z.wew;
  var RAZY = W.RAZY, MI = W.MI, DZ = W.DZ, ma = W.ma, li = W.li, los = W.los, D = W.D, J = W.J;
  function el(tag, at, dz) { return Util.el(tag, at, dz); }
  function krok(tekst, rys, zapis) { return W.krok(tekst, rys, zapis); }

  var Duze = {};
  Duze.TYPY = ['piramida', 'waz', 'krzyzowka', 'rodzina', 'dopelnianie', 'porownanie'];
  Duze.NAZWY = {
    piramida: 'Duża piramida',
    waz: 'Długi wąż',
    krzyzowka: 'Krzyżówka liczbowa',
    rodzina: 'Rodziny działań',
    dopelnianie: 'Schodki dopełniania',
    porownanie: 'Wielkie porównywanie'
  };
  Duze.OPIS = {
    piramida: 'wiele cegiełek – dodawanie i odejmowanie w jednej piramidzie',
    waz: 'długi wąż: działanie na każdej strzałce',
    krzyzowka: 'działania w rzędach i w kolumnach, wspólne kratki',
    rodzina: 'kilka domków: te same 3 liczby w 4 działaniach, + i − (albo × i :)',
    dopelnianie: 'po schodkach do pełnej dziesiątki i do celu',
    porownanie: 'cała plansza znaków <, >, = – im większa, tym dłuższe działania'
  };
  Duze.SYMBOL = { piramida: '🔺', waz: '🐍', krzyzowka: '#️⃣', rodzina: '🏠', dopelnianie: '🎯', porownanie: '⚖️' };
  Duze.WIELKOSC = { 1: 'małe wyzwanie', 2: 'średnie wyzwanie', 3: 'duże wyzwanie' };
  // rodzaj zadania to 'd-' + typ; nazwy także w Zagadki.NAZWY (nagłówki, podsumowanie)
  Duze.TYPY.forEach(function (t) { Z.NAZWY['d-' + t] = Duze.NAZWY[t]; });

  function duza(typ, dane, odp, klucz) {
    var t = W.zagadka('d-' + typ, dane, odp, klucz);
    t.duza = typ;
    t.pola.forEach(function (p) { p.pr = 0; p.pkt = null; });   // pr – błędne sprawdzenia pola, pkt – punkty pola
    return t;
  }
  function pierwszePole(t) {
    for (var j = 0; j < t.pola.length; j++) if (!t.pola[j].dobre) return j;
    return 0;
  }
  function pola(odp) { return odp.map(function (o) { return { odp: o, w: null, dobre: false, zle: false, wyk: [] }; }); }

  // ================================================================== 1. DUŻA PIRAMIDA

  function dwumian(n) {
    var w = [1];
    for (var i = 1; i < n; i++) { var nw = [1]; for (var j = 1; j < i; j++) nw.push(w[j - 1] + w[j]); nw.push(1); w = nw; }
    return w;
  }
  function bezPrzekroczen(rz) {
    for (var r = 0; r < rz.length - 1; r++) for (var j = 0; j < rz[r].length - 1; j++) if (W.przekracza(rz[r][j], rz[r][j + 1])) return false;
    return true;
  }
  // Dół piramidy dodawania o n cegiełkach: góra ≤ Zg (i nie za mała), najwyżej 1–2 jedynki.
  function dolSum(n, Zg, bez) {
    var suma = 0;
    dwumian(n).forEach(function (x) { suma += x; });
    for (var proba = 0; proba < 6000; proba++) {
      var maks = Math.max(2, Math.floor(Zg / suma * 1.7)), dol = [];
      for (var i = 0; i < n; i++) dol.push(li(1, maks));
      var rz = W.wartosciPiramidy(dol, false), gora = rz[rz.length - 1][0];
      if (gora > Zg || gora < Math.min(Zg * 0.5, 10)) continue;
      if (dol.filter(function (x) { return x === 1; }).length > (n >= 5 ? 2 : 1)) continue;
      if (bez && !bezPrzekroczen(rz)) continue;
      return dol;
    }
    return null;
  }
  // Ile cegiełek na dole (cel). Mała: 4 (3 przy zakresie do 10). Średnia: o 1 rząd więcej, duża: o 3 rzędy więcej.
  // Wybrany zakres i próg są ważniejsze (decyzja rodzica 06.12.2026): gdy tak wysoka piramida nie zmieści się
  // w zakresie, generator zmniejsza ją o rząd, aż wszystkie liczby będą w zakresie.
  Duze.PIRAMIDA_WIECEJ = { 1: 0, 2: 1, 3: 3 };
  Duze.dolPiramidy = function (Zg, wielkosc) {
    var maxN = 3;
    for (var n = 6; n >= 3; n--) if (Math.pow(2, n - 1) * 2.5 <= Zg) { maxN = n; break; }
    return Math.max(3, Math.min(4, maxN)) + (Duze.PIRAMIDA_WIECEJ[wielkosc] || 0);
  };

  function komorkiPiramidy(rz, znane) {
    var mapa = {}, komorki = [], odp = [];
    znane.forEach(function (k) { mapa[k.join(',')] = true; });
    for (var r = rz.length - 1; r >= 0; r--) {
      var wiersz = [];
      rz[r].forEach(function (v, i) {
        var c = { v: v, r: r, i: i };
        if (!mapa[r + ',' + i]) { c.p = odp.length; odp.push(v); }
        wiersz.push(c);
      });
      komorki.push(wiersz);
    }
    return { komorki: komorki, odp: odp };
  }

  function genPiramida(u, w) {
    var tylkoRazy = !ma(u, 'dodawanie') && !ma(u, 'odejmowanie');
    if (tylkoRazy) {
      // iloczyny szybko rosną – przy samym mnożeniu piramida ma 3 cegiełki na dole (jak mała), trudność to mniej znanych na dole
      var kand = W.dolPiramidyRazy(u);
      if (kand.length) {
        for (var p = 0; p < 300; p++) {
          var d = los(kand), rz0 = W.wartosciPiramidy(d, true), kom = Util.tasuj(W.wszystkieKomorki(rz0));
          var zn = w === 1 || p > 250 ? [[0, 0], [0, 1], [0, 2]] : kom.slice(0, 3);
          var kr = W.rozwiazPiramide(rz0, zn, true);
          if (!kr) continue;
          if (w > 1 && p <= 250 && kr.filter(function (k) { return k.op === ':'; }).length < w - 1) continue;
          var kk = komorkiPiramidy(rz0, zn);
          return duza('piramida', { razy: true, komorki: kk.komorki, kroki: kr }, kk.odp, d.join(','));
        }
      }
      u = W.ZAPAS;
    }
    var Zg = W.zakresDO(u), bez = W.bezProgu(u), odj = ma(u, 'odejmowanie');
    for (var n = Duze.dolPiramidy(Zg, w); n >= 3; n--) {
      for (var proba = 0; proba < 12; proba++) {
        var dol = dolSum(n, Zg, bez);   // null – tak wysoka piramida nie mieści się w zakresie (albo bez progu) → o rząd mniej
        if (!dol) break;
        var rz = W.wartosciPiramidy(dol, false), znane = dol.map(function (_, i) { return [0, i]; }), kroki = W.rozwiazPiramide(rz, znane, false);
        if (odj) {
          // znane cegiełki rozrzucone – część trzeba policzyć odejmowaniem
          var wszystkie = W.wszystkieKomorki(rz), pol = wszystkie.length - n, najlepsze = null, ileMi = -1;
          var cel = Math.max(1, Math.ceil(pol / 3));
          for (var k = 0; k < 2500 && ileMi < cel; k++) {
            var zb = Util.tasuj(wszystkie.slice()).slice(0, n), kr2 = W.rozwiazPiramide(rz, zb, false);
            if (!kr2) continue;
            var m = kr2.filter(function (x) { return x.op === MI; }).length;
            if (m > ileMi) { ileMi = m; najlepsze = { zn: zb, kr: kr2 }; }
          }
          if (!najlepsze || ileMi < 1) continue;
          znane = najlepsze.zn; kroki = najlepsze.kr;
        }
        var kp = komorkiPiramidy(rz, znane);
        return duza('piramida', { razy: false, komorki: kp.komorki, kroki: kroki }, kp.odp, dol.join(','));
      }
    }
    return null;
  }

  function kartaPiramida(t, i, k) {
    W.KARTY.piramida(t, i, k);
    var pir = k.querySelector('.zg-piramida');
    if (pir) pir.style.setProperty('--n', t.komorki.length);   // szerokość cegiełek zależy od liczby cegiełek na dole
  }

  // Podpowiedź: piramida z tym, co już dobrze wpisane – pierwszy krok wskazuje cegiełkę do policzenia.
  function podpPiramida(s, nr, t) {
    var rz = [], znane = [];
    t.komorki.forEach(function (w) { w.forEach(function (c) { (rz[c.r] = rz[c.r] || [])[c.i] = c.v; }); });
    var kom = t.komorki.map(function (w) {
      return w.map(function (c) {
        var n = { v: c.v, r: c.r, i: c.i };
        if (c.p != null && !t.pola[c.p].dobre) n.p = c.p; else znane.push([c.r, c.i]);
        return n;
      });
    });
    var kroki = (W.rozwiazPiramide(rz, znane, t.razy) || t.kroki).slice(0, 1);   // podpowiedź dotyczy jednej cegiełki – tej, której wynik potem pokazuje
    var sub = { rodzaj: 'piramida', razy: t.razy, komorki: kom, kroki: kroki, pola: t.pola };
    var h = W.PODP.piramida({ zadania: [sub] }, 0, sub);
    var cel = kroki[0].cel;
    h.wynikTekst = rz[cel[0]][cel[1]] + ' – w zaznaczonej cegiełce';
    t.komorki.forEach(function (w) { w.forEach(function (c) { if (c.r === cel[0] && c.i === cel[1] && c.p != null) h.polaPodp = [c.p]; }); });
    return h;
  }

  // ================================================================== 2. DŁUGI WĄŻ

  // Liczba strzałek (działań). Duża: 6 kolumn × 4 rzędy = 24 kółka = 23 strzałki (prośba rodzica 06.12.2026).
  Duze.DLUGOSC_WEZA = { 1: 8, 2: 16, 3: 23 };
  Duze.KOLUMNY_WEZA = { 1: 4, 2: 4, 3: 6 };
  // Gdy wybranymi działaniami nie da się zrobić długiego węża (np. samo dodawanie do 20 – liczby tylko rosną),
  // wąż „wraca” działaniem odwrotnym w tym samym zakresie; przy samym mnożeniu – dodawaniem i odejmowaniem do 100.
  function uzupelnijDzialania(u) {
    var uu = Util.kopia(u);
    if (!ma(u, 'dodawanie') && !ma(u, 'odejmowanie')) {
      uu.dzialania = u.dzialania.concat(['dodawanie', 'odejmowanie']);
      uu.dodawanie = { zakres: 100, przekroczenie: true };
      uu.odejmowanie = { zakres: 100, przekroczenie: true };
    } else if (!ma(u, 'odejmowanie')) {
      uu.dzialania = u.dzialania.concat(['odejmowanie']);
      uu.odejmowanie = Util.kopia(u.dodawanie);
    } else if (!ma(u, 'dodawanie')) {
      uu.dzialania = u.dzialania.concat(['dodawanie']);
      uu.dodawanie = Util.kopia(u.odejmowanie);
    }
    return uu;
  }

  function genWaz(u, w) {
    var dl = Duze.DLUGOSC_WEZA[w], ch = null, k;
    for (k = 0; k < 8 && !ch; k++) ch = W.lancuchDlugosci(u, dl);
    var uu = uzupelnijDzialania(u);
    for (k = 0; k < 8 && !ch; k++) ch = W.lancuchDlugosci(uu, dl);
    for (var d = dl - 2; d >= 4 && !ch; d -= 2) ch = W.lancuchDlugosci(uu, d);
    if (!ch) ch = W.lancuchDlugosci(W.ZAPAS, dl);
    if (!ch) return null;
    var klucz = ch.start + ch.kroki.map(function (x) { return x.znak + x.k; }).join('');
    return duza('waz', { start: ch.start, kolumny: Duze.KOLUMNY_WEZA[w], kroki: ch.kroki.map(function (x) { return { znak: x.znak, k: x.k }; }) }, ch.kroki.map(function (x) { return x.v2; }), klucz);
  }

  Duze.W_RZEDZIE = 4;   // domyślnie kółek w jednym rzędzie węża (rzędy idą na zmianę w prawo i w lewo)
  Duze.pozycjaWeza = function (j, P) {
    P = P || Duze.W_RZEDZIE;
    var q = Math.floor(j / P), m = j % P;
    return { q: q, row: 2 * q + 1, col: (q % 2 ? 2 * (P - 1 - m) : 2 * m) + 1 };
  };

  function kartaWaz(t, i, k) {
    var P = t.kolumny || Duze.W_RZEDZIE, n = t.kroki.length + 1, g = el('div', { class: 'dz-waz dz-waz-' + P });
    // telefon: 6 kółek się nie mieści – po 4 w rzędzie (wąż ma wtedy więcej rzędów)
    if (P > 4 && window.matchMedia && window.matchMedia('(max-width: 700px)').matches) P = 4;
    g.style.gridTemplateColumns = 'repeat(' + (2 * P - 1) + ', auto)';
    for (var j = 0; j < n; j++) {
      var p = Duze.pozycjaWeza(j, P);
      var wezel = el('div', { class: 'zg-wezel' + (j === 0 ? ' zg-start' : j === n - 1 ? ' dz-ogon' : '') },
        [j === 0 ? W.liczbaEl(t.start) : W.poleEl(t, i, j - 1, 'kółko ' + j + ' w wężu')]);
      wezel.style.gridRow = p.row; wezel.style.gridColumn = p.col;
      g.appendChild(wezel);
      if (j === n - 1) break;
      var s = t.kroki[j], p2 = Duze.pozycjaWeza(j + 1, P), a;
      if (p2.q === p.q) {
        a = el('div', { class: 'zg-strzalka' }, [el('span', { class: 'zg-op', text: s.znak + s.k }), el('span', { class: 'zg-grot', text: p.q % 2 ? '⟵' : '⟶' })]);
        a.style.gridRow = p.row; a.style.gridColumn = Math.min(p.col, p2.col) + 1;
      } else {
        a = el('div', { class: 'zg-strzalka dz-w-dol' }, [el('span', { class: 'zg-grot', text: '↓' }), el('span', { class: 'zg-op', text: s.znak + s.k })]);
        a.style.gridRow = p.row + 1; a.style.gridColumn = p.col;
      }
      g.appendChild(a);
    }
    k.appendChild(g);
  }

  // Podpowiedź: krótki kawałek węża od pierwszego niewypełnionego kółka (1–2 strzałki).
  function podpWaz(s, nr, t) {
    var j = pierwszePole(t), start = j ? t.pola[j - 1].odp : t.start, kr = t.kroki.slice(j, j + 2);
    var sub = { rodzaj: 'lancuch', start: start, kroki: kr, pola: pola(kr.map(function (_, m) { return t.pola[j + m].odp; })) };
    var h = W.PODP.lancuch({ zadania: [sub] }, 0, sub);
    h.wynikTekst = start + ' ' + kr[0].znak + ' ' + kr[0].k + ' = ' + t.pola[j].odp;
    h.polaPodp = [j];
    return h;
  }

  // ================================================================== 3. KRZYŻÓWKA LICZBOWA

  // Kratki n × n (numer kratki = rząd · n + kolumna). W każdym rzędzie i w każdej kolumnie działanie:
  // n − 1 liczb połączonych znakami, a ostatnia kratka to wynik (np. przy 4 × 4: a + b − c = d).
  // Mnożenie tylko na początku działania (np. 3 × 4 + 5), więc liczenie od lewej daje dobry wynik.
  // Wielkość: mała – 3 krzyżówki 3 × 3, średnia – 2 krzyżówki 4 × 4, duża – 2 krzyżówki 5 × 5.
  Duze.ROZMIAR_KRZYZOWKI = { 1: 3, 2: 4, 3: 5 };
  Duze.ILE_KRZYZOWEK = { 1: 3, 2: 2, 3: 2 };
  Duze.PUSTE_KRZYZOWKI = { 3: 5, 4: 8, 5: 12 };

  // Działania krzyżówki n × n: [{ kratki: [n numerów], rzad: bool, nr }] – najpierw rzędy, potem kolumny.
  Duze.rownaniaKrzyzowki = function (n) {
    var w = [];
    for (var r = 0; r < n; r++) { var k = []; for (var c = 0; c < n; c++) k.push(r * n + c); w.push({ kratki: k, rzad: true, nr: r }); }
    for (var c2 = 0; c2 < n; c2++) { var k2 = []; for (var r2 = 0; r2 < n; r2++) k2.push(r2 * n + c2); w.push({ kratki: k2, rzad: false, nr: c2 }); }
    return w;
  };
  Duze.ROWNANIA = Duze.rownaniaKrzyzowki(3).map(function (e) { return e.kratki; });

  function iloczynowe(op) { return op === RAZY || op === DZ; }   // mnożenie i dzielenie – tylko na początku działania
  function dzialanieOk(u, op, x, y) {
    if (op === '+') return W.dodOk(u, x, y);
    if (op === MI) return W.odjOk(u, x, y);
    if (op === DZ) return W.dzielenieOk(u, x, y);
    return x >= 1 && y >= 1 && !(x === 1 && y === 1) && W.mnozenieOk(u, x, y);   // bez zera – brakująca liczba ma być jedna
  }
  function wynikOp(op, x, y) { return op === '+' ? x + y : op === MI ? x - y : op === DZ ? x / y : x * y; }
  Duze.dzialanieOk = dzialanieOk;
  Duze.wynikOp = wynikOp;

  // Wartość działania liczonego od lewej (null – działanie niezgodne z ustawieniami albo mnożenie nie na początku).
  function lancuchOk(u, liczby, znaki) {
    var acc = liczby[0];
    for (var j = 0; j < znaki.length; j++) {
      if (iloczynowe(znaki[j]) && j > 0 && !iloczynowe(znaki[j - 1])) return null;
      if (!dzialanieOk(u, znaki[j], acc, liczby[j + 1])) return null;
      acc = wynikOp(znaki[j], acc, liczby[j + 1]);
    }
    return acc;
  }
  Duze.lancuchOk = lancuchOk;
  Duze.policzLancuch = function (liczby, znaki) {
    var acc = liczby[0];
    for (var j = 0; j < znaki.length; j++) acc = wynikOp(znaki[j], acc, liczby[j + 1]);
    return acc;
  };

  // Wszystkie układy znaków dla działania o dl znakach (mnożenie tylko na początku).
  function ukladyZnakow(ops, dl) {
    var w = [[]], maksIl = Math.ceil(dl / 2);   // najwyżej połowa znaków to mnożenie / dzielenie – reszta + i −
    for (var j = 0; j < dl; j++) {
      var nw = [];
      w.forEach(function (z) { ops.forEach(function (op) { if (!iloczynowe(op) || j === 0 || iloczynowe(z[j - 1])) nw.push(z.concat([op])); }); });
      w = nw;
    }
    var ogr = w.filter(function (z) { return z.filter(iloczynowe).length <= maksIl; });
    return ogr.length ? ogr : w;
  }

  // Losowe działanie-łańcuch o jednym z podanych układów znaków (liczby ≥ 1, każdy krok zgodny z ustawieniami).
  // Zwraca { l: liczby, z: znaki, w: wynik } albo null.
  function losujLancuch(u, uklady, maks) {
    for (var t = 0; t < 60; t++) {
      var z = los(uklady), dl = z.length, dz = W.dzielniki(u).filter(function (d) { return d >= 2; });
      if (z[0] === DZ && !dz.length) continue;
      var l = [z[0] === RAZY ? li(1, 10) : z[0] === DZ ? los(dz) * li(2, 10) : li(2, Math.max(3, Math.floor(maks * 0.7)))], acc = l[0], dobry = true;
      for (var j = 0; j < dl && dobry; j++) {
        var x = null;
        if (z[j] === DZ) {   // dzielnik: jeden z wybranych, bez reszty
          var mozliwe = dz.filter(function (d) { return dzialanieOk(u, DZ, acc, d); });
          if (mozliwe.length) x = los(mozliwe);
        }
        for (var q = 0; q < 12 && x === null && z[j] !== DZ; q++) {
          var y = z[j] === RAZY ? li(1, 10) : z[j] === '+' ? li(1, Math.max(1, Math.floor((maks - acc) * 0.8))) : (acc > 1 ? li(1, acc - 1) : 0);
          if (y >= 1 && dzialanieOk(u, z[j], acc, y)) x = y;
        }
        if (x === null) dobry = false;
        else { l.push(x); acc = wynikOp(z[j], acc, x); }
      }
      if (dobry) return { l: l, z: z, w: acc };
    }
    return null;
  }
  Duze.losujLancuch = losujLancuch;
  Duze.ukladyZnakow = ukladyZnakow;
  function opsUstawien(u) {
    var ops = [];
    if (ma(u, 'dodawanie')) ops.push('+');
    if (ma(u, 'odejmowanie')) ops.push(MI);
    if (ma(u, 'mnozenie') && !u.mnozenieOdwrotne) ops.push(RAZY);   // mnożenie dopisane tylko jako odwrotność dzielenia – nie w działaniach-łańcuchach
    if (ma(u, 'dzielenie') && W.dzielniki(u).some(function (d) { return d >= 2; })) ops.push(DZ);
    return ops;
  }

  // Normalizacja starego zapisu (sesje sprzed zmiany: krzyżówka 3 × 3 z polem o).
  function normKrzyzowka(kr) {
    if (kr.n) return kr;
    return { n: 3, v: kr.v, p: kr.p, ops: kr.o.map(function (z) { return [z]; }) };
  }

  // Krok po kroku: działanie z jedną pustą kratką → liczymy ją. Zwraca kroki { e, cel } albo null.
  Duze.rozwiazKrzyzowke = function (znane, n) {
    n = n || 3;
    var rown = Duze.rownaniaKrzyzowki(n), zn = {}, kroki = [], zmiana = true;
    znane.forEach(function (c) { zn[c] = true; });
    while (zmiana) {
      zmiana = false;
      rown.forEach(function (r, e) {
        var puste = r.kratki.filter(function (c) { return !zn[c]; });
        if (puste.length === 1) { zn[puste[0]] = true; kroki.push({ e: e, cel: puste[0] }); zmiana = true; }
      });
    }
    return Object.keys(zn).length === n * n ? kroki : null;
  };

  // Puste kratki: zdejmujemy po jednej, dopóki krzyżówkę da się rozwiązać krok po kroku.
  function pusteKratki(n, ile) {
    var najlepsze = [];
    for (var proba = 0; proba < 60 && najlepsze.length < ile; proba++) {
      var znane = [], puste = [];
      for (var c = 0; c < n * n; c++) znane.push(c);
      Util.tasuj(znane.slice()).forEach(function (k) {
        if (puste.length >= ile) return;
        var bez = znane.filter(function (x) { return x !== k; });
        if (Duze.rozwiazKrzyzowke(bez, n)) { znane = bez; puste.push(k); }
      });
      if (puste.length > najlepsze.length) najlepsze = puste;
    }
    return najlepsze.sort(function (a, b) { return a - b; });
  }

  function jednaKrzyzowka(u, juz, n) {
    n = n || 3;
    var ops = opsUstawien(u);
    if (!ops.length) return null;
    var maks = Math.max(10, W.zakresDO(u) || 10), dl = n - 2;
    var uklady = ukladyZnakow(ops, dl);
    function losujRzad() { return losujLancuch(u, uklady, maks); }
    var nieudaneRzedy = 0;
    for (var proba = 0; proba < 2500; proba++) {
      var v = [], znaki = [], blad = false;
      for (var r = 0; r < n - 1 && !blad; r++) {
        var rz = losujRzad();
        if (!rz) { if (++nieudaneRzedy > 30) return null; blad = true; break; }
        rz.l.forEach(function (x, c) { v[r * n + c] = x; });
        v[r * n + n - 1] = rz.w;
        znaki[r] = rz.z;
      }
      if (blad) continue;
      for (var c = 0; c < n - 1 && !blad; c++) {
        var kol = [];
        for (var r2 = 0; r2 < n - 1; r2++) kol.push(v[r2 * n + c]);
        var zk = Util.tasuj(uklady.slice()), wynik = null;
        for (var q = 0; q < zk.length && wynik === null; q++) { wynik = lancuchOk(u, kol, zk[q]); if (wynik !== null) znaki[n + c] = zk[q]; }
        if (wynik === null) blad = true;
        else v[(n - 1) * n + c] = wynik;
      }
      if (blad) continue;
      // dolny rząd (wyniki kolumn) i prawa kolumna (wyniki rzędów) muszą dać tę samą liczbę w rogu
      var dol = [], prawa = [];
      for (var c3 = 0; c3 < n - 1; c3++) dol.push(v[(n - 1) * n + c3]);
      for (var r3 = 0; r3 < n - 1; r3++) prawa.push(v[r3 * n + n - 1]);
      var poWyniku = {};
      uklady.forEach(function (z) { var w = lancuchOk(u, prawa, z); if (w !== null) (poWyniku[w] = poWyniku[w] || []).push(z); });
      var dz = Util.tasuj(uklady.slice()), rog = null;
      for (var q2 = 0; q2 < dz.length && rog === null; q2++) {
        var wd = lancuchOk(u, dol, dz[q2]);
        if (wd !== null && poWyniku[wd]) { rog = wd; znaki[n - 1] = dz[q2]; znaki[2 * n - 1] = los(poWyniku[wd]); }
      }
      if (rog === null) continue;
      v[n * n - 1] = rog;
      if (v.some(function (x) { return !(x >= 1); })) continue;
      var wszystkie = [].concat.apply([], znaki), rozne = wszystkie.filter(function (x, i) { return wszystkie.indexOf(x) === i; }).length;
      if (ops.length > 1 && rozne < 2 && proba < 2000) continue;
      // każde zaznaczone działanie (np. dzielenie) choć raz w krzyżówce – prośba rodzica 06.12.2026
      if (proba < 1800 && ops.some(function (op) { return wszystkie.indexOf(op) < 0; })) continue;
      if (juz[v.join(',')]) continue;
      var puste = pusteKratki(n, Duze.PUSTE_KRZYZOWKI[n] || Math.round(n * n / 2));
      if (puste.length < Math.min(5, Duze.PUSTE_KRZYZOWKI[n] || 5)) continue;
      juz[v.join(',')] = true;
      return { n: n, v: v, ops: znaki, puste: puste };
    }
    return null;
  }
  Duze.jednaKrzyzowka = jednaKrzyzowka;

  var ZAPAS_100 = { dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true }, mnozenie: { kolumny: [] } };
  var NAZWA_ZNAKU = { '+': 'dodawanie', '−': 'odejmowanie', '×': 'mnożenie', ':': 'dzielenie' };
  Duze.uwagaDodane = function (dodane) {
    var lista = dodane.length > 1 ? dodane.slice(0, -1).join(', ') + ' i ' + dodane[dodane.length - 1] : dodane[0];
    return 'Uwaga: w krzyżówce ' + (dodane.length > 1 ? 'pojawiły się też ' : 'pojawiło się też ') + lista +
      ' – bez ' + (dodane.length > 1 ? 'nich' : 'niego') + ' wyniki wyszłyby poza wybrany zakres.';
  };
  function genKrzyzowka(u, w) {
    var lista = [], juz = {}, ile = Duze.ILE_KRZYZOWEK[w], n = Duze.ROZMIAR_KRZYZOWKI[w];
    var proby = [u, uzupelnijDzialania(u), W.ZAPAS, ZAPAS_100];
    for (var k = 0; k < ile; k++) {
      var kr = null;
      for (var q = 0; q < proby.length && !kr; q++) kr = jednaKrzyzowka(proby[q], juz, n);
      if (kr) lista.push(kr);
    }
    if (!lista.length) return null;
    var odp = [], krzyzowki = lista.map(function (kr) {
      var p = {};
      kr.puste.forEach(function (c) { p[c] = odp.length; odp.push(kr.v[c]); });
      return { n: kr.n, v: kr.v, ops: kr.ops, p: p };
    });
    // działania spoza ustawień (np. odejmowanie przy samym + i :), bez których krzyżówka wyszłaby poza zakres
    var wybrane = opsUstawien(u), uzyte = [].concat.apply([], lista.map(function (k) { return [].concat.apply([], k.ops); }));
    var dodane = ['+', MI, RAZY, DZ].filter(function (z) { return uzyte.indexOf(z) >= 0 && wybrane.indexOf(z) < 0; })
      .map(function (z) { return NAZWA_ZNAKU[z]; });
    var dane = { krzyzowki: krzyzowki };
    if (dodane.length) dane.dodane = dodane;
    return duza('krzyzowka', dane, odp, lista.map(function (k) { return k.v.join(','); }).join('|'));
  }

  function kartaKrzyzowka(t, i, k) {
    if (t.dodane && t.dodane.length) k.appendChild(el('p', { class: 'dz-uwaga', text: Duze.uwagaDodane(t.dodane) }));
    var wrap = el('div', { class: 'dz-krzyzowki' });
    t.krzyzowki.forEach(function (kr0, nk) {
      var kr = normKrzyzowka(kr0), n = kr.n, m = 2 * n - 1;
      var g = el('div', { class: 'dz-krzyzowka dz-kk-' + n, role: 'group', 'aria-label': 'krzyżówka ' + (nk + 1) });
      var szablon = [];
      for (var q0 = 0; q0 < m; q0++) szablon.push(q0 % 2 ? 'var(--kz)' : 'var(--kc)');
      g.style.gridTemplateColumns = g.style.gridTemplateRows = szablon.join(' ');
      function znak(z, pion) { return el('div', { class: 'dz-kk dz-kk-znak' + (pion ? ' dz-pion' : ''), text: z }); }
      for (var R = 0; R < m; R++) {
        for (var C = 0; C < m; C++) {
          var kratka;
          if (R % 2 === 0 && C % 2 === 0) {
            var c = (R / 2) * n + C / 2;
            kratka = kr.p[c] != null
              ? el('div', { class: 'dz-kk dz-kk-pole' }, [W.poleEl(t, i, kr.p[c], 'krzyżówka ' + (nk + 1) + ', rząd ' + (R / 2 + 1) + ', kolumna ' + (C / 2 + 1))])
              : el('div', { class: 'dz-kk dz-kk-liczba' }, [W.liczbaEl(kr.v[c])]);
          } else if (R % 2 === 0) kratka = C === m - 2 ? znak('=') : znak(kr.ops[R / 2][(C - 1) / 2]);
          else if (C % 2 === 0) kratka = R === m - 2 ? znak('=', true) : znak(kr.ops[n + C / 2][(R - 1) / 2]);
          else kratka = el('div', { class: 'dz-kk dz-kk-puste' });
          g.appendChild(kratka);
        }
      }
      wrap.appendChild(g);
    });
    k.appendChild(wrap);
  }

  var TYP_OP = { '+': 'dodawanie', '−': 'odejmowanie', '×': 'mnozenie', ':': 'dzielenie' };
  function gdzie(n, r) {
    if (n === 3) return r.rzad ? ['górnym rzędzie', 'środkowym rzędzie', 'dolnym rzędzie'][r.nr] : ['lewej kolumnie', 'środkowej kolumnie', 'prawej kolumnie'][r.nr];
    if (r.rzad) return r.nr === 0 ? 'górnym rzędzie' : r.nr === n - 1 ? 'dolnym rzędzie' : (r.nr + 1) + '. rzędzie od góry';
    return r.nr === 0 ? 'lewej kolumnie' : r.nr === n - 1 ? 'prawej kolumnie' : (r.nr + 1) + '. kolumnie od lewej';
  }

  // Jak policzyć brakującą liczbę w działaniu-łańcuchu: kroki do pokazania (z wynikami) i ostatni krok
  // (bez wyniku – to szukana liczba): { pokazane: ['5 + 7 = 12', …], ost: { typ, a, b, zapis } }.
  Duze.drogaLancucha = function (liczby, znaki, poz) {
    var n1 = liczby.length, pokazane = [], ost;
    var wynik = liczby[n1 - 1], argumenty = liczby.slice(0, n1 - 1);
    if (poz === n1 - 1) {
      var acc = argumenty[0];
      for (var j = 0; j < znaki.length - 1; j++) { var nw = wynikOp(znaki[j], acc, argumenty[j + 1]); pokazane.push(acc + ' ' + znaki[j] + ' ' + argumenty[j + 1] + ' = ' + nw); acc = nw; }
      var zl = znaki[znaki.length - 1], b = argumenty[argumenty.length - 1];
      return { pokazane: pokazane, ost: { typ: TYP_OP[zl], a: acc, b: b, zapis: acc + ' ' + zl + ' ' + b + ' = ?' } };
    }
    // znane liczby przed szukaną (od lewej)
    var L = poz > 0 ? argumenty[0] : null;
    for (var a = 0; a < poz - 1; a++) { var nl = wynikOp(znaki[a], L, argumenty[a + 1]); pokazane.push(L + ' ' + znaki[a] + ' ' + argumenty[a + 1] + ' = ' + nl); L = nl; }
    // cofamy się od wyniku przez działania po szukanej liczbie
    var cof = [];
    var R = wynik;
    for (var j2 = znaki.length - 1; j2 >= poz; j2--) {
      var x = argumenty[j2 + 1], z = znaki[j2];
      if (z === '+') cof.push({ typ: 'odejmowanie', a: R, b: x, zapis: R + ' − ' + x, w: R - x });
      else if (z === MI) cof.push({ typ: 'dodawanie', a: R, b: x, zapis: R + ' + ' + x, w: R + x });
      else if (z === DZ) cof.push({ typ: 'mnozenie', a: R, b: x, zapis: R + ' × ' + x, w: R * x });
      else cof.push({ typ: 'czynnik', a: x, b: R, zapis: '? × ' + x + ' = ' + R, w: R / x, czynnik: true });
      R = cof[cof.length - 1].w;
    }
    if (poz === 0) {
      cof.slice(0, -1).forEach(function (c) { pokazane.push(c.czynnik ? c.b + ' : ' + c.a + ' = ' + c.w : c.zapis + ' = ' + c.w); });
      var o = cof[cof.length - 1];
      return { pokazane: pokazane, ost: { typ: o.typ, a: o.a, b: o.b, zapis: o.czynnik ? o.zapis : o.zapis + ' = ?' } };
    }
    cof.forEach(function (c) { pokazane.push(c.czynnik ? c.b + ' : ' + c.a + ' = ' + c.w : c.zapis + ' = ' + c.w); });
    var zp = znaki[poz - 1];
    if (zp === '+') ost = { typ: 'odejmowanie', a: R, b: L, zapis: R + ' − ' + L + ' = ?' };
    else if (zp === MI) ost = { typ: 'odejmowanie', a: L, b: R, zapis: L + ' − ' + R + ' = ?' };
    else if (zp === DZ) ost = { typ: 'dzielenie', a: L, b: R, zapis: L + ' : ' + R + ' = ?' };
    else ost = { typ: 'czynnik', a: L, b: R, zapis: '? × ' + L + ' = ' + R };
    return { pokazane: pokazane, ost: ost };
  };

  function podpKrzyzowka(s, nr, t) {
    var j = pierwszePole(t), nk = 0, kr = normKrzyzowka(t.krzyzowki[0]);
    t.krzyzowki.forEach(function (x, q) { for (var c in x.p) if (x.p[c] === j) { nk = q; kr = normKrzyzowka(x); } });
    var n = kr.n, rown = Duze.rownaniaKrzyzowki(n), znane = [];
    for (var c2 = 0; c2 < n * n; c2++) if (kr.p[c2] == null || t.pola[kr.p[c2]].dobre) znane.push(c2);
    var st = (Duze.rozwiazKrzyzowke(znane, n) || [{ e: 0, cel: 0 }])[0];
    var r = rown[st.e], zn = kr.ops[st.e], liczby = r.kratki.map(function (c) { return kr.v[c]; }), poz = r.kratki.indexOf(st.cel), R = kr.v[st.cel];
    var zapis = r.kratki.map(function (c, m) {
      var s1 = c === st.cel ? '?' : String(kr.v[c]);
      return m === 0 ? s1 : (m === r.kratki.length - 1 ? ' = ' : ' ' + zn[m - 1] + ' ') + s1;
    }).join('');
    var droga = Duze.drogaLancucha(liczby, zn, poz), ost = droga.ost;
    var k = [], ile = t.krzyzowki.length > 1 ? ' ' + (nk + 1) + '.' : '';
    k.push(krok('W krzyżówce każdy rząd i każda kolumna to działanie. Szukamy takiego, w którym brakuje tylko jednej liczby – wtedy łatwo ją policzyć.', null));
    var z1 = [zapis];
    var opis = poz === r.kratki.length - 1 ? 'Brakuje wyniku – licz po kolei, od lewej.'
      : liczby.length === 3 ? (ost.typ === 'czynnik' ? 'Brakuje jednej liczby z mnożenia. Pomyśl: ile razy po ' + ost.a + ' to ' + ost.b + '?' : 'Brakuje jednej liczby z działania. Znajdziesz ją działaniem odwrotnym: ' + ost.zapis.replace(' = ?', '') + '.')
      : 'Brakuje liczby w środku działania. Policz to, co znasz, a od wyniku cofaj się działaniami odwrotnymi.';
    k.push(krok('Popatrz na krzyżówkę' + ile + ' – w ' + gdzie(n, r) + ': ' + zapis + (/\?$/.test(zapis) ? ' ' : '. ') + opis, null, z1));
    if (droga.pokazane.length) {
      var z2 = z1.concat(droga.pokazane);
      k.push(krok('Krok po kroku: ' + droga.pokazane.join(', ') + '. Teraz zostało już tylko jedno działanie: ' + ost.zapis, null, z2.concat([ost.zapis])));
      z1 = z2;
    }
    var m = Podpowiedzi.pasujace(ost.typ, ost.a, ost.b)[0];
    if (m) k = k.concat(m.kroki(ost.a, ost.b));
    k.push(krok('Wpisz tę liczbę. Pomoże Ci w działaniu, które krzyżuje się z tą kratką. Szukaj dalej rzędu albo kolumny z jedną pustą kratką.', null, z1.concat([ost.zapis])));
    var znaneLiczby = znane.map(function (c) { return kr.v[c]; });
    return {
      polaPodp: kr.p[st.cel] != null ? [kr.p[st.cel]] : [],
      metoda: { id: 'd-krzyzowka', nazwa: 'Krzyżówka: rząd albo kolumna z jedną pustą kratką' + (m ? ' – ' + m.nazwa.toLowerCase() : '') },
      kroki: k, zadanie: zapis, wynikTekst: zapis.replace('?', String(R)), znane: znaneLiczby
    };
  }

  // ================================================================== 4. RODZINY DZIAŁAŃ

  Duze.ILE_DOMKOW = { 1: 3, 2: 4, 3: 6 };
  function genRodzina(u, w) {
    var lista = W.generujRodzine(u, Duze.ILE_DOMKOW[w]);
    if (!lista.length) return null;
    var odp = [], domki = lista.map(function (z) {
      var off = odp.length;
      z.pola.forEach(function (p) { odp.push(p.odp); });
      return {
        wariant: z.wariant, dziel: z.dziel, x: z.x, y: z.y, c: z.c,
        wiersze: z.wiersze.map(function (tok) { return tok.map(function (x) { return x && typeof x === 'object' ? { p: x.p + off } : x; }); })
      };
    });
    return duza('rodzina', { domki: domki }, odp, lista.map(function (z) { return z.klucz; }).join('|'));
  }

  function kartaRodzina(t, i, k) {
    var g = el('div', { class: 'dz-domki' });
    t.domki.forEach(function (d) {
      var w = el('div', { class: 'zg-wiersze' });
      d.wiersze.forEach(function (tok) { w.appendChild(W.tokenyEl(t, i, tok)); });
      g.appendChild(el('div', { class: 'dz-dom' }, [
        el('div', { class: 'zg-domek' }, [el('div', { class: 'zg-dach' }, [W.liczbaEl(d.c)]), el('div', { class: 'zg-parter' }, [W.liczbaEl(d.x), W.liczbaEl(d.y)])]),
        w
      ]));
    });
    k.appendChild(g);
  }

  function podpRodzina(s, nr, t) {
    var j = pierwszePole(t), h = Math.floor(j / 4), d = t.domki[h] || t.domki[0];
    var sub = { rodzaj: 'rodzina', wariant: d.wariant, dziel: d.dziel, x: d.x, y: d.y, c: d.c, wiersze: d.wiersze, pola: t.pola.slice(h * 4, h * 4 + 4) };
    var wynik = W.PODP.rodzina({ zadania: [sub] }, 0, sub);
    wynik.polaPodp = [h * 4, h * 4 + 1, h * 4 + 2, h * 4 + 3];   // podpowiedź pokazuje cały domek
    return wynik;
  }

  // ================================================================== 5. SCHODKI DOPEŁNIANIA

  // Sekcje: „schodki” (37 + ☐ = 40, 40 + ☐ = 100, razem 37 + ☐ = 100), „do 10” (przy zakresie poniżej 20)
  // oraz „ile razy?” (☐ × k = c, gdy wybrano mnożenie). Każdy wiersz to jedno pole.
  Duze.ILE_SCHODKOW = { 1: 2, 2: 3, 3: 4 };
  function genDopelnianie(u, w) {
    var Zg = W.zakresDO(u), sekcje = [], odp = [], juz = {};
    function wiersz(d) { d.p = odp.length; odp.push(d.odp); return d; }
    if (!Zg && !ma(u, 'mnozenie')) Zg = 20;
    if (Zg && Zg >= 20) {
      var cele = [];
      for (var T = 20; T <= Zg; T += 10) cele.push(T);
      if (Zg >= 100) cele = cele.filter(function (x) { return x === 100 || x >= 50 && Util.random() < 0.3; });
      for (var proba = 0; sekcje.length < Duze.ILE_SCHODKOW[w] && proba < 500; proba++) {
        var cel = los(cele), a = li(cel > 20 ? 3 : 2, cel - 11);
        if (J(a) === 0) continue;
        var d10 = (D(a) + 1) * 10;
        if (d10 >= cel || juz[a + '>' + cel]) continue;
        juz[a + '>' + cel] = true;
        sekcje.push({ typ: 'schodki', a: a, cel: cel, wiersze: [
          wiersz({ a: a, cel: d10, odp: d10 - a }),
          wiersz({ a: d10, cel: cel, odp: cel - d10 }),
          wiersz({ a: a, cel: cel, odp: cel - a, razem: true })
        ] });
      }
    } else if (Zg) {
      var ile = { 1: 6, 2: 8, 3: 9 }[w];
      sekcje.push({ typ: 'do10', wiersze: Util.tasuj([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ile).map(function (x) { return wiersz({ a: x, cel: 10, odp: 10 - x }); }) });
    }
    if (ma(u, 'mnozenie')) {
      var cz = [];
      for (var k = 2; k <= 10; k++) for (var r = 2; r <= 10; r++) if (W.mnozenieOk(u, k, r)) cz.push([k, r]);
      if (!cz.length) for (var k1 = 1; k1 <= 10; k1++) for (var r1 = 1; r1 <= 10; r1++) if (W.mnozenieOk(u, k1, r1)) cz.push([k1, r1]);
      cz = Util.tasuj(cz).slice(0, { 1: 3, 2: 4, 3: 6 }[w]);
      if (cz.length) sekcje.push({ typ: 'czynnik', wiersze: cz.map(function (x) { return wiersz({ k: x[0], c: x[0] * x[1], odp: x[1], czynnik: true }); }) });
    }
    if (!odp.length) return null;
    return duza('dopelnianie', { sekcje: sekcje }, odp, odp.join(','));
  }

  function kartaDopelnianie(t, i, k) {
    var g = el('div', { class: 'dz-dopelnianie' });
    t.sekcje.forEach(function (s) {
      var sek = el('div', { class: 'dz-sekcja dz-' + s.typ });
      if (s.typ === 'schodki') sek.appendChild(el('p', { class: 'dz-tytul', text: 'Ile brakuje od ' + s.a + ' do ' + s.cel + '? Idź po schodkach:' }));
      else if (s.typ === 'do10') sek.appendChild(el('p', { class: 'dz-tytul', text: 'Ile brakuje do 10?' }));
      else sek.appendChild(el('p', { class: 'dz-tytul', text: 'Ile razy?' }));
      s.wiersze.forEach(function (w, n) {
        var tok = w.czynnik ? [{ p: w.p }, RAZY, w.k, '=', w.c] : [w.a, '+', { p: w.p }, '=', w.cel];
        var r = W.tokenyEl(t, i, tok);
        if (s.typ === 'schodki') {
          r.classList.add('dz-schodek', 'dz-schodek-' + n);
          if (w.razem) r.insertBefore(el('span', { class: 'dz-razem', text: 'Razem:' }), r.firstChild);
        }
        sek.appendChild(r);
      });
      g.appendChild(sek);
    });
    k.appendChild(g);
  }

  function podpDopelnianie(s, nr, t) {
    var j = pierwszePole(t), wiersz = null, sekcja = null;
    t.sekcje.forEach(function (sk) { sk.wiersze.forEach(function (w) { if (w.p === j) { wiersz = w; sekcja = sk; } }); });
    var sub;
    if (wiersz.czynnik) sub = { rodzaj: 'dopelnianie', wariant: 'czynnik', k: wiersz.k, c: wiersz.c };
    else sub = { rodzaj: 'dopelnianie', wariant: wiersz.cel === 10 ? 'do10' : wiersz.cel === 20 ? 'do20' : wiersz.cel === 100 ? 'do100' : 'dziesiatka', a: wiersz.a, cel: wiersz.cel };
    sub.pola = pola([wiersz.odp]);
    var h = W.PODP.dopelnianie({ zadania: [sub] }, 0, sub);
    if (wiersz.razem) {
      var s1 = t.pola[sekcja.wiersze[0].p], s2 = t.pola[sekcja.wiersze[1].p];
      if (s1.dobre && s2.dobre) h.kroki.unshift(krok('Na schodkach wyszło ' + s1.odp + ' i ' + s2.odp + '. Razem brakuje tyle, ile na obu schodkach: ' + s1.odp + ' + ' + s2.odp + '.', null, [s1.odp + ' + ' + s2.odp + ' = ?']));
      else h.kroki.unshift(krok('„Razem” to cała droga od ' + wiersz.a + ' do ' + wiersz.cel + ' – tyle, ile na obu schodkach razem.', null));
    }
    h.polaPodp = [j];
    return h;
  }

  // ================================================================== 6. WIELKIE PORÓWNYWANIE

  // Wielkość to liczba wierszy i liczba liczb w działaniu: mała – 10 wierszy, działania z 2 liczbami (3 + 4);
  // średnia – 15 wierszy, 3 liczby (3 + 4 − 2); duża – 20 wierszy, 4 liczby (3 × 4 + 5 − 2).
  // Mnożenie tylko na początku działania – liczymy po kolei od lewej.
  Duze.ILE_POROWNAN = { 1: 10, 2: 15, 3: 20 };
  Duze.LICZB_POROWNANIA = { 1: 2, 2: 3, 3: 4 };

  function stronaLancuch(l, z) {
    var txt = String(l[0]);
    z.forEach(function (op, j) { txt += ' ' + op + ' ' + l[j + 1]; });
    return { txt: txt, w: Duze.policzLancuch(l, z), lancuch: true, liczby: l.slice(), znaki: z.slice(), typ: 'lancuch' };
  }
  // Łańcuch o zadanym wyniku: losujemy początek, ostatnią liczbę dobieramy tak, żeby wyszedł cel.
  function lancuchDoCelu(u, uklady, maks, cel) {
    for (var t = 0; t < 40; t++) {
      var z = los(uklady), ost = z[z.length - 1];
      if (iloczynowe(ost)) continue;
      var pocz = losujLancuch(u, [z.slice(0, -1)], maks);
      if (!pocz) continue;
      var y = ost === '+' ? cel - pocz.w : pocz.w - cel;
      if (y >= 1 && dzialanieOk(u, ost, pocz.w, y)) return stronaLancuch(pocz.l.concat([y]), z);
    }
    return null;
  }
  function porownaniaLancuchy(u, n, ile) {
    var ops = opsUstawien(u);
    if (!ops.length) return [];
    var uklady = ukladyZnakow(ops, ile - 1), maks = Math.max(10, W.zakresDO(u) || 10), out = [], juz = {};
    if (ile === 2) return [];
    for (var proba = 0; proba < n * 40 && out.length < n; proba++) {
      var cel = los(['<', '>', '=', '<', '>', '=', '<', '>']);
      var L0 = losujLancuch(u, uklady, maks);
      if (!L0) { if (proba > 30 && !out.length) return []; continue; }
      var L = stronaLancuch(L0.l, L0.z), d = Math.max(2, Math.round(L.w * 0.15));
      var T = cel === '=' ? L.w : cel === '<' ? L.w + li(1, d) : L.w - li(1, d);
      if (T < 1) continue;
      var R = Util.random() < 0.3 ? { txt: String(T), w: T, liczba: true } : lancuchDoCelu(u, uklady, maks, T);
      if (!R) R = { txt: String(T), w: T, liczba: true };
      if (Util.random() < 0.5) { var tmp = L; L = R; R = tmp; }
      var k1 = L.txt + '?' + R.txt, k2 = R.txt + '?' + L.txt;
      if (juz[k1] || juz[k2]) continue;
      juz[k1] = juz[k2] = true;
      out.push({ lewa: L, prawa: R, odp: L.w < R.w ? '<' : L.w > R.w ? '>' : '=' });
    }
    return out;
  }

  function genPorownanie(u, w) {
    var n = Duze.ILE_POROWNAN[w], ile = Duze.LICZB_POROWNANIA[w], out = [], juz = {};
    if (ile > 2) {
      var proby = [u, uzupelnijDzialania(u), W.ZAPAS];
      for (var q = 0; q < proby.length && out.length < n; q++) {
        porownaniaLancuchy(proby[q], n - out.length, ile).forEach(function (z) {
          var k1 = z.lewa.txt + '?' + z.prawa.txt;
          if (!juz[k1]) { juz[k1] = true; out.push(z); }
        });
      }
    } else {
      for (var k = 0; k < 60 && out.length < n; k++) {
        W.generujPorownanie(u, 5).forEach(function (z) {
          var k1 = z.lewa.txt + '?' + z.prawa.txt, k2 = z.prawa.txt + '?' + z.lewa.txt;
          if (out.length < n && !juz[k1] && !juz[k2]) { juz[k1] = juz[k2] = true; out.push({ lewa: z.lewa, prawa: z.prawa, odp: z.pola[0].odp }); }
        });
      }
    }
    if (!out.length) return null;
    return duza('porownanie', { pary: out.map(function (z) { return { lewa: z.lewa, prawa: z.prawa }; }), liczb: ile },
      out.map(function (z) { return z.odp; }), out.map(function (z) { return z.lewa.txt + '?' + z.prawa.txt; }).join('|'));
  }

  function kartaPorownanie(t, i, k) {
    var g = el('div', { class: 'dz-porownania' + (t.liczb > 2 ? ' dz-por-dlugie' : '') });
    t.pary.forEach(function (p, j) {
      var luka = el('span', { class: 'zg-znak-luka', text: '?' });
      luka.dataset.pole = j;
      var znaki = el('div', { class: 'dz-znaki' });
      ['<', '=', '>'].forEach(function (z) {
        var b = el('button', { type: 'button', class: 'opcja opcja-znak', text: z, 'aria-label': (z === '<' ? 'mniejsze' : z === '>' ? 'większe' : 'równe') + ', wiersz ' + (j + 1) });
        b.dataset.wartosc = z; b.dataset.pole = j;
        znaki.appendChild(b);
      });
      g.appendChild(el('div', { class: 'dz-para' }, [
        el('span', { class: 'zg-strona dz-l', text: p.lewa.txt }), luka, el('span', { class: 'zg-strona dz-p', text: p.prawa.txt }), znaki
      ]));
    });
    k.appendChild(g);
  }

  // Kolejne kroki liczenia strony-łańcucha od lewej: ['3 × 4 = 12', '12 + 5 = 17', '17 − 2 = ?'] (ostatni bez wyniku).
  Duze.krokiLancucha = function (st) {
    var acc = st.liczby[0], out = [];
    st.znaki.forEach(function (z, j) {
      var b = st.liczby[j + 1], nw = wynikOp(z, acc, b);
      out.push(acc + ' ' + z + ' ' + b + ' = ' + (j === st.znaki.length - 1 ? '?' : nw));
      acc = nw;
    });
    return out;
  };

  function podpPorownanie(s, nr, t) {
    var j = pierwszePole(t), p = t.pary[j];
    var sub = { rodzaj: 'porownanie', lewa: p.lewa, prawa: p.prawa, pola: pola([t.pola[j].odp]) };
    var h = W.PODP.porownanie({ zadania: [sub] }, 0, sub);
    [['lewą', p.lewa], ['prawą', p.prawa]].forEach(function (x) {
      var st = x[1];
      if (!st.lancuch) return;
      var linie = Duze.krokiLancucha(st);
      var opis = 'Licz po kolei od lewej: ' + linie.map(function (l, q) {
        return (q === 0 ? 'najpierw ' : 'potem ') + (q === linie.length - 1 ? l.replace(' = ?', '') : l);
      }).join(', ') + '.';
      h.kroki.forEach(function (k) {
        if (k.tekst.indexOf('Policz ' + x[0] + ' stronę: ') === 0) { k.tekst = 'Policz ' + x[0] + ' stronę: ' + st.txt + '. ' + opis + ' Zapamiętaj wynik.'; k.mowa = null; }
        k.zapis = [].concat.apply([], k.zapis.map(function (l) { return l === st.txt + ' = ?' ? linie : [l]; }));
      });
    });
    h.metoda.nazwa += ' (wiersz ' + (j + 1) + ')';
    h.polaPodp = [j];
    return h;
  }

  // ================================================================== wspólne

  var GEN = { piramida: genPiramida, waz: genWaz, krzyzowka: genKrzyzowka, rodzina: genRodzina, dopelnianie: genDopelnianie, porownanie: genPorownanie };
  var KARTY = { piramida: kartaPiramida, waz: kartaWaz, krzyzowka: kartaKrzyzowka, rodzina: kartaRodzina, dopelnianie: kartaDopelnianie, porownanie: kartaPorownanie };
  var PODP = { piramida: podpPiramida, waz: podpWaz, krzyzowka: podpKrzyzowka, rodzina: podpRodzina, dopelnianie: podpDopelnianie, porownanie: podpPorownanie };

  // ust.duza – typ, ust.poziom – wielkość 1/2/3. Zwraca jedno zadanie (dużą zagadkę).
  Duze.generuj = function (ust) {
    var typ = GEN[ust.duza] ? ust.duza : 'piramida', w = Math.min(3, Math.max(1, ust.poziom || 2));
    var t = GEN[typ](ust, w) || GEN[typ](W.ZAPAS, w);
    t.nr = 1;
    return t;
  };

  Duze.instrukcja = function (typ, t) {
    var tekst = {
      piramida: t && t.razy ? 'Każda liczba w piramidzie to wynik mnożenia dwóch liczb pod nią. Wpisz brakujące liczby.'
        : 'Każda cegiełka to suma dwóch cegiełek pod nią. Gdy znasz górną i jedną dolną, brakującą dolną znajdziesz odejmowaniem. Wypełnij całą piramidę!',
      waz: 'Idź po wężu od pierwszej liczby. Na każdej strzałce jest działanie – wynik wpisz w kółko i licz dalej, aż do ogona.',
      krzyzowka: 'W każdym rzędzie i w każdej kolumnie jest działanie. Szukaj rzędu albo kolumny, w których brakuje tylko jednej liczby. Wpisana liczba pomoże w działaniu, które się z nią krzyżuje.',
      rodzina: 'W każdym domku mieszkają trzy liczby. Ułóż z nich rodzinę działań: wpisz brakujące liczby. Z tych samych liczb zbudujesz działania w obie strony: dodawanie i odejmowanie (albo mnożenie i dzielenie) – jedno odwraca drugie.',
      dopelnianie: 'Ile brakuje? Na schodkach najpierw dopełnij do pełnej dziesiątki, potem do celu, a na końcu wpisz, ile brakuje razem.',
      porownanie: t && t.liczb > 2 ? 'W każdym wierszu policz obie strony – po kolei, od lewej – i wybierz znak: < (mniej), > (więcej) albo = (tyle samo).'
        : 'W każdym wierszu porównaj obie strony i wybierz znak: < (mniej), > (więcej) albo = (tyle samo).'
    }[typ] || '';
    if (typ === 'dopelnianie' && t && !t.sekcje.some(function (s) { return s.typ === 'schodki'; })) tekst = 'Ile brakuje? Wpisz liczbę, która uzupełni działanie.';
    return tekst + ' Za każde dobrze wpisane pole dostajesz punkt.';
  };
  Duze.instrukcjaMowa = function (typ, t) {
    return Duze.instrukcja(typ, t).replace('< (mniej), > (więcej) albo = (tyle samo)', 'mniejsze, większe albo równa się');
  };

  Duze.karta = function (t, i) {
    var k = el('div', { class: 'zadanie zagadka duza duza-' + t.duza });
    k.dataset.nr = i;
    KARTY[t.duza](t, i, k);
    k.appendChild(el('button', { type: 'button', class: 'btn-podp', text: '💡 Jak to policzyć?', title: 'Podpowiedź krok po kroku. Pole, które pokazuje podpowiedź, daje pół punktu.' }));
    return k;
  };

  Duze.podpowiedz = function (s, nr) {
    var t = s.zadania[nr], h = PODP[t.duza](s, nr, t);
    h.zagadka = true;
    h.rodzaj = t.rodzaj;
    h.metoda.krotko = h.metoda.krotko || Duze.OPIS[t.duza];
    return h;
  };

  window.Duze = Duze;
})();
