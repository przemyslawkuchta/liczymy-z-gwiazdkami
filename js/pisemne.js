/* pisemne.js – tryb „✏️ Liczymy pisemnie” (etap: dodawanie i odejmowanie w słupku, 05.12.2026).
   Jedna sesja = kilka działań w słupku. Każde działanie to zadanie wielopolowe jak zagadka
   (t.zagadka = true, t.pisemne = true, rodzaj 'p-dod' / 'p-odj'): pola t.pola to cyfry wyniku,
   pola[0] = jedności, pola[1] = dziesiątki… Sprawdzanie i punkty – jak w zagadkach (Session.sprawdz):
   złe cyfry na czerwono, dobre zablokowane, punkt za całe działanie (pół z podpowiedzią).
   Przeniesienia i pożyczki (t.pomoc) to pomoc dla dziecka – nie są oceniane.
   Ustawienia (ust.pisemne): { dzialania: ['dodawanie','odejmowanie'], zakres: 100|1000,
   przeniesienie: bool (ok. 75% działań z przeniesieniem / pożyczką), przezZero: bool, liczba: 4|6|8 }. */
(function () {
  'use strict';

  var P = {};
  var MI = '−';
  P.ZNAK = { dodawanie: '+', odejmowanie: MI, mnozenie: '×', dzielenie: ':' };
  P.RODZAJ = { dodawanie: 'p-dod', odejmowanie: 'p-odj', mnozenie: 'p-mn1', dzielenie: 'p-dz' };
  P.NAZWY = { 'p-dod': 'Dodawanie pisemne', 'p-odj': 'Odejmowanie pisemne', 'p-mn1': 'Mnożenie pisemne', 'p-mn2': 'Mnożenie przez liczbę dwucyfrową', 'p-dz': 'Dzielenie pisemne' };
  P.SLOWO = { dodawanie: 'dodawanie', odejmowanie: 'odejmowanie', mnozenie: 'mnożenie', dzielenie: 'dzielenie' };
  P.LICZBY = [4, 6, 8];
  P.DOMYSLNE = { dzialania: ['dodawanie'], zakres: 100, przeniesienie: true, przezZero: false, liczba: 6, mnoznik: 1 };   // mnoznik: 1 / 2 cyfry
  // Etap 2: mnożenie (i dzielenie) mają własny układ siatki (P.uklad) – pola to nie tylko cyfry wyniku.
  P.nowy = function (t) { return t.typ === 'mnozenie' || t.typ === 'dzielenie'; };
  P.UDZIAL_PRZENIESIEN = 0.75;     // przy „z przeniesieniem”: tyle działań ma co najmniej jedno przeniesienie / pożyczkę
  P.UDZIAL_PRZEZ_ZERO = 0.35;      // przy „pożyczanie przez zero”: tyle odejmowań pożycza przez zero

  // kolumny: 0 jedności, 1 dziesiątki, 2 setki, 3 tysiące
  var KOLUMNA = ['jedności', 'dziesiątek', 'setek', 'tysięcy', 'dziesiątek tysięcy'];        // „kolumna …” (dopełniacz)
  var MIEJSCE = ['jedności', 'dziesiątki', 'setki', 'tysiące', 'dziesiątki tysięcy'];

  if (window.Zagadki) Object.keys(P.NAZWY).forEach(function (r) { Zagadki.NAZWY[r] = P.NAZWY[r]; });

  function li(a, b) { return a + Math.floor(Util.random() * (b - a + 1)); }
  function cyfry(n) { var s = String(n), w = []; for (var i = s.length - 1; i >= 0; i--) w.push(+s[i]); return w; }
  P.cyfry = cyfry;

  // ------------------------------------------------------------------ analiza kolumn

  // Dodawanie: dla każdej kolumny { g, d, cin, s, cyfra, cout } (od jedności).
  P.analizaDod = function (a, b) {
    var A = cyfry(a), B = cyfry(b), n = Math.max(A.length, B.length), w = [], c = 0;
    for (var i = 0; i < n; i++) {
      var g = A[i] || 0, d = B[i] || 0, s = g + d + c;
      w.push({ g: g, d: d, cin: c, s: s, cyfra: s % 10, cout: s >= 10 ? 1 : 0 });
      c = s >= 10 ? 1 : 0;
    }
    if (c) w.push({ g: 0, d: 0, cin: 1, s: 1, cyfra: 1, cout: 0, tylkoPrzen: true });
    return w;
  };

  // Odejmowanie: dla każdej kolumny { g, d, bin (oddała 1 w prawo), top (ile jest po pożyczce), pozycz, cyfra, przezZero }.
  P.analizaOdj = function (a, b) {
    var A = cyfry(a), B = cyfry(b), w = [], br = 0;
    for (var i = 0; i < A.length; i++) {
      var g = A[i], d = B[i] || 0, top = g - br, pozycz = top < d;
      if (pozycz) top += 10;
      w.push({ g: g, d: d, bin: br, top: top, pozycz: pozycz, cyfra: top - d, przezZero: g === 0 && br === 1 });
      br = pozycz ? 1 : 0;
    }
    return w;
  };

  // Mnożenie przez liczbę jednocyfrową: dla każdej cyfry górnej liczby { g, d, cin, il (g·d), s, cyfra, cout, ost }.
  // Po ostatniej cyfrze przeniesienie piszemy w całości z lewej (kolumny tylkoPrzen).
  P.analizaMn = function (a, b) {
    var A = cyfry(a), w = [], c = 0;
    for (var i = 0; i < A.length; i++) {
      var s = A[i] * b + c;
      w.push({ g: A[i], d: b, cin: c, il: A[i] * b, s: s, cyfra: s % 10, cout: Math.floor(s / 10), ost: i === A.length - 1 });
      c = Math.floor(s / 10);
    }
    while (c) { w.push({ tylkoPrzen: true, cin: c, s: c, cyfra: c % 10 }); c = Math.floor(c / 10); }
    return w;
  };
  // Przeniesienia „do zapamiętania” (nad kolejną cyfrą) – bez ostatniej kolumny, której wynik piszemy w całości.
  function przenMn(a, b) {
    if (b >= 10) {   // przez dwucyfrową: przeniesienia w obu iloczynach i w ich dodawaniu
      var B = cyfry(b);
      return przenMn(a, B[0]) + przenMn(a, B[1]) + P.analizaDod(a * B[0], a * B[1] * 10).filter(function (k) { return k.cout; }).length;
    }
    return P.analizaMn(a, b).filter(function (k) { return !k.tylkoPrzen && !k.ost && k.cout; }).length; }

  // Dzielenie przez liczbę jednocyfrową (od lewej): kroki { p (ostatnia cyfra liczby P od lewej), P, q, m = q·b, r = P − m, ost, spis }.
  P.analizaDz = function (a, b) {
    var D = String(a).split('').map(Number), p = 0, cur = D[0], w = [];
    while (cur < b && p < D.length - 1) { p++; cur = cur * 10 + D[p]; }
    for (;;) {
      var q = Math.floor(cur / b), m = q * b, ost = p === D.length - 1;
      w.push({ p: p, P: cur, q: q, m: m, r: cur - m, ost: ost, spis: ost ? null : D[p + 1] });
      if (ost) break;
      p++; cur = (cur - m) * 10 + D[p];
    }
    return w;
  };

  P.analiza = function (t) { return t.typ === 'dodawanie' ? P.analizaDod(t.a, t.b) : P.analizaOdj(t.a, t.b); };
  P.ilePrzeniesien = function (typ, a, b) {
    if (typ === 'mnozenie') return przenMn(a, b);
    if (typ === 'dzielenie') return P.analizaDz(a, b).filter(function (k) { return k.r > 0; }).length;   // „reszta w kroku”
    return typ === 'dodawanie' ? P.analizaDod(a, b).filter(function (k) { return k.cout; }).length
      : P.analizaOdj(a, b).filter(function (k) { return k.pozycz; }).length;
  };
  P.przezZero = function (a, b) { return P.analizaOdj(a, b).some(function (k) { return k.przezZero; }); };

  // ------------------------------------------------------------------ generator

  function losujDod(z) {
    if (z <= 100) { var a = li(10, 89), b = li(10, 89); return a + b <= 100 ? [a, b] : null; }
    var x = li(100, 899), y = Util.random() < 0.2 ? li(10, 99) : li(100, 899);
    if (Util.random() < 0.5) { var t = x; x = y; y = t; }
    return x + y <= 999 ? [x, y] : null;
  }
  function losujOdj(z, przezZero) {
    if (z <= 100) {
      var a = przezZero && Util.random() < 0.5 ? 100 : li(20, 99);
      return [a, li(10, a - 1)];
    }
    var A = li(110, 999), B = Util.random() < 0.2 ? li(10, 99) : li(100, A - 1);
    if (przezZero && Util.random() < 0.6) {
      // minuend z zerem w środku (np. 403, 500) – częściej trafia się pożyczanie przez zero
      A = li(1, 9) * 100 + (Util.random() < 0.3 ? 0 : li(1, 9));
      if (A < 110) return null;
      B = li(10, A - 1);
    }
    return B < A ? [A, B] : null;
  }

  // Mnożenie: do 100 – liczba dwucyfrowa, do 1000 – trzycyfrowa; razy 2…9 albo (dw) razy 12…99 bez zera na końcu.
  function losujMn(z, dw) {
    var b = dw ? li(12, 99) : li(2, 9);
    if (dw && b % 10 === 0) return null;
    return [z <= 100 ? li(12, 99) : li(102, 999), b];
  }
  // Dzielenie bez reszty: do 100 – dzielna dwucyfrowa, do 1000 – trzycyfrowa; wynik co najmniej 10, bez zer
  // w środku wyniku (każdy krok to prawdziwe „ile razy się mieści”).
  function losujDz(z) {
    var b = li(2, 9), od = z <= 100 ? 10 : Math.max(12, Math.ceil(100 / b)), doq = Math.floor((z <= 100 ? 99 : 999) / b);
    if (doq < od) return null;
    var q = li(od, doq);
    return String(q).indexOf('0') >= 0 ? null : [q * b, b];
  }
  var LOSUJ = {
    dodawanie: function (u) { return losujDod(u.zakres); },
    odejmowanie: function (u) { return losujOdj(u.zakres, u.przezZero); },
    mnozenie: function (u) { return losujMn(u.zakres, u.mnoznik === 2); },
    dzielenie: function (u) { return losujDz(u.zakres); }
  };
  function wynikDz(op, a, b) { return op === 'dodawanie' ? a + b : op === 'odejmowanie' ? a - b : op === 'mnozenie' ? a * b : a / b; }
  function kluczDz(op, a, b) { return ({ dodawanie: 'pd:', odejmowanie: 'po:', mnozenie: 'pm:', dzielenie: 'pz:' })[op] + a + ':' + b; }

  // Jedno działanie zgodne z życzeniem: przen – czy ma mieć przeniesienie / pożyczkę, zero – czy pożyczanie przez zero.
  function jedno(op, u, przen, zero, juz) {
    for (var proba = 0; proba < 3000; proba++) {
      var p = LOSUJ[op](u);
      if (!p) continue;
      var a = p[0], b = p[1], w = wynikDz(op, a, b);
      if (a === b || w < 1) continue;
      var klucz = kluczDz(op, a, b);
      if (juz[klucz]) continue;
      var ile = P.ilePrzeniesien(op, a, b);
      if (przen !== (ile > 0)) continue;
      if (op === 'odejmowanie') {
        var pz = P.przezZero(a, b);
        if (!u.przezZero && pz) continue;
        if (zero !== null && zero !== pz) continue;
        if (w < 10 && Util.random() < 0.7) continue;
      }
      // mniej „okrągłych” liczb (np. 40 + 30) – za łatwe na liczenie pisemne
      if ((a % 10 === 0 || b % 10 === 0) && Util.random() < 0.75) continue;
      if (op === 'mnozenie' && (b === 2 || cyfry(a).indexOf(1) >= 0) && Util.random() < 0.5) continue;   // razy 2 i jedynki – rzadziej
      juz[klucz] = true;
      return zadanie(op, a, b);
    }
    return null;
  }

  function zadanie(op, a, b) {
    var w = wynikDz(op, a, b), cw = cyfry(w);
    var ncol = Math.max(String(a).length, String(b).length, cw.length);
    var t = {
      zagadka: true, pisemne: true, typ: op, rodzaj: P.RODZAJ[op], znak: P.ZNAK[op],
      a: a, b: b, wynik: w, ncol: ncol,
      klucz: kluczDz(op, a, b),
      przekroczenie: P.ilePrzeniesien(op, a, b) > 0,
      pomoc: [],
      pola: cw.map(function (c) { return { odp: c, w: null, zle: false, dobre: false, wyk: [] }; })
    };
    if (op === 'mnozenie' && b >= 10) t.rodzaj = 'p-mn2';
    if (P.nowy(t)) {
      // pola z układu: cyfra, wiersz i kolumna siatki, faza (f) i krok (k) – do podpowiedzi
      t.pola = P.uklad(t).pola.map(function (p) {
        return { odp: p.odp, w: null, zle: false, dobre: false, wyk: [], r: p.r, col: p.col, c: p.c, f: p.f, k: p.k };
      });
    }
    return t;
  }
  P.zadanie = zadanie;

  P.ustawienia = function (u) {
    var w = Util.kopia(P.DOMYSLNE);
    if (u) for (var k in u) if (u[k] !== undefined) w[k] = Util.kopia(u[k]);
    w.dzialania = (w.dzialania || []).filter(function (op) { return P.ZNAK[op]; });
    w.zakres = w.zakres >= 1000 ? 1000 : 100;
    if (!w.przeniesienie) w.przezZero = false;
    if (P.LICZBY.indexOf(w.liczba) < 0) w.liczba = P.DOMYSLNE.liczba;
    if (w.dzialania.indexOf('odejmowanie') < 0) w.przezZero = false;
    w.mnoznik = w.mnoznik === 2 ? 2 : 1;
    return w;
  };

  P.generuj = function (ust) {
    var u = P.ustawienia(ust), juz = {}, lista = [];
    var ops = u.dzialania.length ? u.dzialania : ['dodawanie'];
    var podzial = Generator.podzial(u.liczba, ops);
    ops.forEach(function (op) {
      var n = podzial[op];
      var zPrzen = u.przeniesienie ? Math.round(n * P.UDZIAL_PRZENIESIEN) : 0;
      if (u.przeniesienie && n >= 2 && zPrzen === n) zPrzen = n - 1;   // jedno łatwiejsze na rozgrzewkę
      if (u.przeniesienie && zPrzen === 0 && n) zPrzen = 1;
      var zZerem = op === 'odejmowanie' && u.przezZero ? Math.max(1, Math.round(n * P.UDZIAL_PRZEZ_ZERO)) : 0;
      for (var i = 0; i < n; i++) {
        var przen = i < zPrzen, zero = op === 'odejmowanie' && u.przezZero ? (przen && i < zZerem) : (op === 'odejmowanie' ? false : null);
        var t = jedno(op, u, przen, zero, juz) || jedno(op, u, przen, null, juz) || jedno(op, u, !przen, null, juz);
        if (t) lista.push(t);
      }
    });
    lista = Util.tasuj(lista);
    // łatwiejsze (bez przeniesień) na początek
    lista.sort(function (x, y) { return (x.przekroczenie ? 1 : 0) - (y.przekroczenie ? 1 : 0); });
    lista.forEach(function (t, i) { t.nr = i + 1; });
    return lista;
  };

  P.opisUstawien = function (u) {
    u = P.ustawienia(u);
    var dz = u.dzialania.map(function (op) {
      return P.SLOWO[op] + (op === 'mnozenie' && u.mnoznik === 2 ? ' przez liczbę dwucyfrową' : op === 'mnozenie' || op === 'dzielenie' ? ' przez liczbę jednocyfrową' : '');
    });
    dz = dz.length > 1 ? dz.slice(0, -1).join(', ') + ' i ' + dz[dz.length - 1] : dz.join('');
    return 'Pisemnie: ' + dz + ' do ' + u.zakres + (u.przeniesienie ? ', z przeniesieniem' + (u.dzialania.indexOf('odejmowanie') >= 0 ? ' / pożyczką' : '') : ', bez przeniesień') +
      (u.przezZero ? ', pożyczanie przez zero' : '');
  };

  P.instrukcja = function (lista) {
    var odj = (lista || []).some(function (t) { return t.typ === 'odejmowanie'; });
    var dod = (lista || []).some(function (t) { return t.typ === 'dodawanie'; });
    var mn = (lista || []).some(function (t) { return t.typ === 'mnozenie'; });
    var dz = (lista || []).some(function (t) { return t.typ === 'dzielenie'; });
    if (dz && !dod && !odj && !mn) return 'Dziel od lewej strony: ile razy dzielnik mieści się w liczbie – ta cyfra idzie nad kreskę. Potem mnożę, odejmuję i spisuję w dół kolejną cyfrę. Wpisuj cyfry w kratki po kolei.';
    return 'Licz od prawej strony: najpierw jedności, potem dziesiątki' + ((lista || []).some(function (t) { return t.ncol > 2; }) ? ' i setki' : '') +
      '. Wpisuj wynik cyfra po cyfrze pod kreską.' +
      (dod ? ' Przy dodawaniu dotknij kratki nad kolumną, żeby zapisać przeniesioną jedynkę.' : '') +
      (odj ? ' Przy odejmowaniu dotknij górnej cyfry, od której pożyczasz – skreślisz ją.' : '') +
      (mn ? ' Przy mnożeniu przeniesioną cyfrę możesz wpisać w małą kratkę nad kolumną.' : '') +
      ((lista || []).some(function (t) { return t.rodzaj === 'p-mn2'; }) ? ' Przez liczbę dwucyfrową: najpierw razy jedności, potem razy dziesiątki – o kratkę w lewo, na końcu dodaj oba wiersze.' : '') +
      (dz ? ' Przy dzieleniu idź od lewej: ile razy się mieści (nad kreską), mnożę, odejmuję, spisuję kolejną cyfrę.' : '');
  };

  // Polecenie na wydruku (karta ucznia).
  P.instrukcjaDruku = function (lista) {
    var dz = (lista || []).some(function (t) { return t.typ === 'dzielenie'; });
    return dz ? 'Policz pisemnie. Dodawanie, odejmowanie i mnożenie – od prawej strony, dzielenie – od lewej (wynik nad kreską). Przeniesienia zapisuj nad cyframi.'
      : 'Policz w słupku, od prawej strony. Przeniesienia i pożyczki zapisuj nad cyframi.';
  };

  // ------------------------------------------------------------------ pomoc: przeniesienia i pożyczki

  // Dodawanie: t.pomoc[i] = 1 – jedynka nad kolumną i. Odejmowanie: t.pomoc[i] = 1 – cyfra w kolumnie i oddała 1 w prawo.
  P.przelacz = function (t, kol) {
    if (!t || t.rozwiazane) return;
    t.pomoc = t.pomoc || [];
    t.pomoc[kol] = t.pomoc[kol] ? 0 : 1;
  };

  // Odejmowanie: co widać nad cyfrą kolumny i (null – nic, cyfra nieskreślona).
  P.nadCyfra = function (t, i) {
    var A = cyfry(t.a), pom = t.pomoc || [];
    if (i >= A.length || (!pom[i] && !pom[i + 1])) return null;
    // oddała 1 w prawo: −1; pożyczyła od lewej: +10 (zero, które pożyczyło i oddało: 0 − 1 + 10 = 9)
    return A[i] - (pom[i] ? 1 : 0) + (pom[i + 1] ? 10 : 0);
  };

  // ------------------------------------------------------------------ karta w sesji

  function el(tag, at, dz) { return Util.el(tag, at, dz); }
  function miejsce(e, wiersz, kolumna) { e.style.gridRow = String(wiersz); e.style.gridColumn = String(kolumna); return e; }

  P.karta = function (t, i) {
    if (P.nowy(t)) return kartaNowa(t, i);
    var k = el('div', { class: 'zadanie zagadka pisemne pis-' + t.typ });
    k.dataset.nr = i;
    k.appendChild(el('span', { class: 'nr', text: (i + 1) + '.' }));
    var n = t.ncol, A = cyfry(t.a), B = cyfry(t.b);
    var g = el('div', { class: 'pis-slupek', role: 'group', 'aria-label': 'działanie pisemne ' + t.a + ' ' + t.znak + ' ' + t.b });
    g.style.setProperty('--kol', n + 1);   // razem ze znakiem n + 2 kolumny – kreska (1 / -1) sięga pod jedności
    var kol = function (c) { return n - c + 1; };          // kolumna siatki (1 = znak)
    // wiersz 1: przeniesienia (dodawanie) / cyfry po pożyczce (odejmowanie)
    for (var c = 0; c < n; c++) {
      if (t.typ === 'dodawanie') {
        if (c >= 1 && c < t.pola.length) {
          var pk = el('span', { class: 'pis-pomoc', role: 'button', tabindex: '0', title: 'Przeniesiona jedynka', 'aria-label': 'przeniesienie nad kolumną ' + KOLUMNA[c] });
          pk.dataset.kol = c;
          g.appendChild(miejsce(pk, 1, kol(c) + 1));
        }
      } else if (c < A.length) {
        var nad = el('span', { class: 'pis-nad' });
        nad.dataset.kol = c;
        g.appendChild(miejsce(nad, 1, kol(c) + 1));
      }
    }
    // wiersz 2: pierwsza liczba
    A.forEach(function (d, c) {
      var s = el('span', { class: 'pis-c pis-g', text: String(d) });
      s.dataset.kol = c;
      if (t.typ === 'odejmowanie' && c >= 1) {
        s.classList.add('pis-klik');
        s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0');
        s.setAttribute('aria-label', 'pożycz od cyfry ' + d);
        s.title = 'Dotknij, żeby pożyczyć od tej cyfry';
      }
      g.appendChild(miejsce(s, 2, kol(c) + 1));
    });
    // wiersz 3: znak i druga liczba
    g.appendChild(miejsce(el('span', { class: 'pis-c pis-znak', text: t.znak }), 3, 1));
    B.forEach(function (d, c) { g.appendChild(miejsce(el('span', { class: 'pis-c', text: String(d) }), 3, kol(c) + 1)); });
    // kreska i wynik (pola w kolejności od jedności – klawiatura „Dalej” idzie w lewo)
    g.appendChild(miejsce(el('span', { class: 'pis-kreska' }), 4, '1 / -1'));
    t.pola.forEach(function (p, c) {
      var inp = el('input', { class: 'odp pis-cyfra', type: 'text', inputmode: Keypad.trybWpisu ? Keypad.trybWpisu() : 'none', maxlength: '1', autocomplete: 'off',
        'aria-label': 'cyfra ' + MIEJSCE[c] + ' w działaniu ' + (i + 1) });
      inp.dataset.nr = i;
      inp.dataset.pole = c;
      if (p.w !== null) inp.value = p.w;
      g.appendChild(miejsce(inp, 4, kol(c) + 1));
    });
    k.appendChild(g);
    k.appendChild(el('button', { type: 'button', class: 'btn-podp', text: '💡 Jak to policzyć?', title: 'Podpowiedź do kolumny, którą teraz liczysz. Działanie z podpowiedzią daje pół punktu.' }));
    P.odswiezPomoc(k, t);
    return k;
  };

  P.odswiezPomoc = function (k, t) {
    var pom = t.pomoc || [];
    Array.prototype.forEach.call(k.querySelectorAll('input.pis-przen'), function (e) {
      var v = pom[+e.dataset.kol];
      if (document.activeElement !== e) e.value = v ? String(v) : '';
      e.disabled = !!t.rozwiazane;
    });
    Array.prototype.forEach.call(k.querySelectorAll('.pis-pomoc'), function (e) {
      var on = !!pom[+e.dataset.kol];
      e.textContent = on ? '1' : '';
      e.classList.toggle('wlaczona', on);
      e.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(k.querySelectorAll('.pis-nad'), function (e) {
      var v = P.nadCyfra(t, +e.dataset.kol);
      e.textContent = v === null ? '' : String(v);
    });
    Array.prototype.forEach.call(k.querySelectorAll('.pis-g'), function (e) {
      e.classList.toggle('skreslona', t.typ === 'odejmowanie' && P.nadCyfra(t, +e.dataset.kol) !== null);
    });
  };

  // ------------------------------------------------------------------ podpowiedź (tylko bieżąca kolumna)

  // Kolumna, którą dziecko teraz liczy: pierwsza od prawej bez dobrej cyfry, pusta albo czerwona.
  P.biezacaKolumna = function (t) {
    for (var c = 0; c < t.pola.length; c++) { var p = t.pola[c]; if (!p.dobre && (p.w === null || p.zle)) return c; }
    for (var d = 0; d < t.pola.length; d++) if (!t.pola[d].dobre) return d;
    return 0;
  };

  function scena(t, c, o) {
    o = o || {};
    var an = P.analiza(t), wyn = t.pola.map(function (p, j) { return j < c && p.dobre ? p.odp : null; });
    if (o.cyfra) wyn[c] = an[c].cyfra;
    var przen = {}, nad = {}, skresl = {};
    if (t.typ === 'dodawanie') {
      for (var j = 1; j <= c; j++) if (an[j] && an[j].cin) przen[j] = 1;
      if (o.przen && an[c].cout && c + 1 < t.pola.length) przen[c + 1] = 1;
    } else {
      var pokaz = function (j, v) { nad[j] = v; skresl[j] = true; };
      // kolumny policzone i bieżąca: ile w nich jest po oddaniu (bin) i po pożyczce (pozycz)
      for (var m = 0; m <= c; m++) {
        var zPozyczka = an[m].pozycz && (m < c || o.przen);
        if (an[m].przezZero) pokaz(m, 9);
        else if (an[m].bin || zPozyczka) pokaz(m, an[m].g - an[m].bin + (zPozyczka ? 10 : 0));
      }
      // pożyczka dla bieżącej kolumny: cyfra z lewej oddaje 1 (zero – dalej w lewo i samo zostaje 9)
      if (o.przen && an[c].pozycz) {
        for (var j = c + 1; an[j]; j++) {
          if (an[j].g === 0) pokaz(j, 9);
          else { pokaz(j, an[j].g - 1); break; }
        }
      }
    }
    return { typ: 'pis-slupek', a: t.a, b: t.b, znak: t.znak, ncol: t.ncol, nPol: t.pola.length, kol: c, wynik: wyn, pyt: o.cyfra ? null : c, przen: przen, nad: nad, skresl: skresl };
  }
  P.scena = scena;

  function krok(tekst, rys, zapis, mowa) { return { tekst: tekst, rys: rys || null, zapis: zapis ? zapis.slice() : [], mowa: mowa }; }

  P.podpowiedz = function (s, nr) {
    if (P.nowy(s.zadania[nr])) return podpNowa(s.zadania[nr]);
    var t = s.zadania[nr], c = P.biezacaKolumna(t), an = P.analiza(t), k = an[c], kroki = [];
    var nazwa = KOLUMNA[c], ost = c === t.pola.length - 1;
    var wstep = 'Liczymy pisemnie od prawej strony: najpierw jedności, potem dziesiątki' + (t.ncol > 2 ? ', potem setki' : '') +
      '. Teraz kolumna ' + nazwa + ' – jest zaznaczona na żółto.';
    kroki.push(krok(wstep, scena(t, c), []));
    if (t.typ === 'dodawanie') {
      if (k.tylkoPrzen) {
        kroki.push(krok('W kolumnie ' + nazwa + ' nie ma żadnych cyfr – jest tylko przeniesiona jedynka. Piszę 1 pod kreską.', scena(t, c, { cyfra: true }), ['1']));
      } else {
        var dz = k.g + ' + ' + k.d + (k.cin ? ' + 1' : '') + ' = ' + k.s;
        kroki.push(krok('Dodaję cyfry z kolumny ' + nazwa + ': ' + k.g + ' + ' + k.d + (k.cin ? ', i jeszcze przeniesiona jedynka' : '') + '.', scena(t, c), [k.g + ' + ' + k.d + (k.cin ? ' + 1' : '') + ' = ?']));
        if (k.s >= 10) {
          var dalej = c + 1 < t.pola.length ? KOLUMNA[c + 1] : '';
          kroki.push(krok(dz + '. To więcej niż 9, więc pod kreską piszę tylko ' + k.cyfra + ', a jedynkę przenoszę nad kolumnę ' + dalej + '.', scena(t, c, { cyfra: true, przen: true }), [dz, 'piszę ' + k.cyfra + ', 1 dalej']));
        } else {
          kroki.push(krok(dz + '. Piszę ' + k.cyfra + ' pod kreską w kolumnie ' + nazwa + '.', scena(t, c, { cyfra: true }), [dz, 'piszę ' + k.cyfra]));
        }
      }
    } else {
      var gora = k.g - k.bin;
      if (k.przezZero) {
        kroki.push(krok('Tu było 0. Żeby pożyczyć kolumnie po prawej, zero samo pożyczyło od cyfry z lewej i zrobiło się z niego 10. Jedno oddało w prawo – zostało 9.', scena(t, c, { przen: true }), ['0 → 10 → 9']));
      } else if (k.bin) {
        kroki.push(krok('Cyfra ' + k.g + ' oddała 1 kolumnie po prawej, więc zostało ' + gora + '.', scena(t, c), [k.g + ' − 1 = ' + gora]));
      }
      if (k.pozycz && !k.przezZero) {
        var lewa = an[c + 1];
        kroki.push(krok(gora + ' to za mało, żeby odjąć ' + k.d + '. ' + ['Pożyczam 1 dziesiątkę, czyli 10 jedności', 'Pożyczam 1 setkę, czyli 10 dziesiątek', 'Pożyczam 1 tysiąc, czyli 10 setek'][c] + ', od cyfry z lewej: ' + gora + ' zmienia się w ' + k.top + '.' +
          (lewa && lewa.g === 0 ? ' Z lewej jest 0 – ono pożyczy dalej, od następnej cyfry.' : ''), scena(t, c, { przen: true }), [gora + ' + 10 = ' + k.top]));
      }
      var dzo = k.top + ' − ' + k.d + ' = ' + k.cyfra;
      kroki.push(krok('Odejmuję: ' + dzo + '. Piszę ' + k.cyfra + ' pod kreską w kolumnie ' + nazwa + '.', scena(t, c, { cyfra: true, przen: true }), [dzo, 'piszę ' + k.cyfra]));
      if (ost && an.length > t.pola.length) {
        kroki.push(krok('Dalej w lewo wychodzi już 0 – zer na początku liczby nie piszemy.', scena(t, c, { cyfra: true, przen: true }), [dzo]));
      }
    }
    kroki.push(krok(ost ? 'To ostatnia kolumna. Wpisz cyfrę i sprawdź cały wynik.' : 'Wpisz tę cyfrę i licz dalej – następna kolumna w lewo.', scena(t, c, { cyfra: true, przen: true }), kroki[kroki.length - 1].zapis));
    return {
      metoda: { id: t.typ === 'dodawanie' ? 'pis-dod' : 'pis-odj', nazwa: P.NAZWY[t.rodzaj] + ' – kolumna ' + nazwa, krotko: t.typ === 'dodawanie' ? 'Od prawej, kolumna po kolumnie; więcej niż 9 – jedynka dalej.' : 'Od prawej; za mało – pożyczam 1 od cyfry z lewej.' },
      kroki: kroki,
      zadanie: t.a + ' ' + t.znak + ' ' + t.b + ' = ?',
      wynikTekst: String(t.wynik),
      znane: [t.a, t.b],
      zagadka: true, pisemne: true, rodzaj: t.rodzaj,
      odpowiedzi: t.pola.map(function (p) { return p.odp; }),
      kolumna: c
    };
  };

  // ------------------------------------------------------------------ rysunek słupka (okno podpowiedzi)

  if (window.PodpRysuj) PodpRysuj.dodaj('pis-slupek', function (s) {
    var R = PodpRysuj.pom, tekst = R.tekst, KOL = R.KOL;
    var CW = 54, CH = 56, n = s.ncol, W = (n + 1) * CW + 40, x0 = 20, out = [];
    var X = function (c) { return x0 + (n - c) * CW; };     // lewa krawędź kolumny c (znak w kolumnie 0 siatki)
    var Y = [6, 6 + 34, 6 + 34 + CH, 6 + 34 + 2 * CH + 10];   // przeniesienia, liczba 1, liczba 2, wynik
    if (s.kol != null) out.push('<rect x="' + (X(s.kol) + 2) + '" y="2" width="' + (CW - 4) + '" height="' + (Y[3] + CH) + '" rx="10" fill="#fff4c2" stroke="' + KOL.y + '" stroke-width="3"/>');
    var A = cyfry(s.a), B = cyfry(s.b);
    A.forEach(function (d, c) {
      out.push(tekst(X(c) + CW / 2, Y[1] + CH * 0.72, String(d), { size: 38, waga: 700, fill: s.skresl[c] ? '#8a94a6' : null }));
      if (s.skresl[c]) out.push('<line x1="' + (X(c) + 12) + '" y1="' + (Y[1] + CH * 0.75) + '" x2="' + (X(c) + CW - 12) + '" y2="' + (Y[1] + CH * 0.2) + '" stroke="' + KOL.x + '" stroke-width="3"/>');
      if (s.nad[c] != null) out.push(tekst(X(c) + CW / 2, Y[0] + 26, String(s.nad[c]), { size: 24, waga: 700, fill: KOL.x }));
    });
    Object.keys(s.przen || {}).forEach(function (c) { out.push(tekst(X(+c) + CW / 2, Y[0] + 26, '1', { size: 24, waga: 700, fill: KOL.x })); });
    out.push(tekst(x0 + CW / 2, Y[2] + CH * 0.72, s.znak, { size: 38, waga: 700 }));
    B.forEach(function (d, c) { out.push(tekst(X(c) + CW / 2, Y[2] + CH * 0.72, String(d), { size: 38, waga: 700 })); });
    out.push('<line x1="' + (x0 + 4) + '" y1="' + (Y[3] - 4) + '" x2="' + (X(0) + CW - 4) + '" y2="' + (Y[3] - 4) + '" stroke="' + R.TUSZ + '" stroke-width="3"/>');
    for (var c = 0; c < s.nPol; c++) {
      var v = s.wynik[c];
      if (s.pyt === c) out.push(R.pytajnik(X(c) + CW / 2, Y[3] + CH / 2, 19));
      else if (v != null) out.push(tekst(X(c) + CW / 2, Y[3] + CH * 0.72, String(v), { size: 38, waga: 700, fill: KOL.c }));
      else out.push('<rect x="' + (X(c) + 8) + '" y="' + (Y[3] + 6) + '" width="' + (CW - 16) + '" height="' + (CH - 12) + '" rx="6" fill="#fff" stroke="#aeb6c2" stroke-width="2" stroke-dasharray="5 4"/>');
    }
    return { svg: out.join(''), w: W, h: Y[3] + CH + 8 };
  });

  // ================================================================== etap 2: mnożenie i dzielenie
  // Układ siatki (P.uklad): { N – kolumn, R – wierszy, kom – komórki stałe, kr – kreski, pola, rzPrzen – wiersz przeniesień, col(c) }.
  // Komórka: { r, col, rodz: 'c' | 'znak' | 'przen', t, kol }. Kreska: { r, c1, c2 } – nad wierszem r, kolumny c1…c2.
  // Pole: { odp, r, col, c (kolumna od jedności), f (faza), k (krok) }. Kolejność pól = kolejność liczenia (klawisz „Dalej”).

  // Mnożenie w słupku: górna liczba, pod nią mnożnik, pod kreską wynik.
  function ukladMn(a, b) {
    var A = cyfry(a), B = cyfry(b), n = cyfry(a * b).length, N = n + 1;
    var col = function (c) { return N - c; };
    var kom = [], kr = [], pola = [];
    for (var c = 1; c < A.length; c++) kom.push({ r: 1, col: col(c), rodz: 'przen', kol: c });
    A.forEach(function (d, c) { kom.push({ r: 2, col: col(c), rodz: 'c', t: String(d) }); });
    kom.push({ r: 3, col: 1, rodz: 'znak', t: '×' });
    B.forEach(function (d, c) { kom.push({ r: 3, col: col(c), rodz: 'c', t: String(d) }); });
    kr.push({ r: 4, c1: 1, c2: N });
    function wiersz(r, liczba, przes, f) {
      cyfry(liczba).forEach(function (d, i) { pola.push({ odp: d, r: r, col: col(i + przes), c: i + przes, f: f, k: 0 }); });
    }
    if (b < 10) {
      wiersz(4, a * b, 0, 'w');
      return { N: N, R: 4, kom: kom, kr: kr, pola: pola, rzPrzen: 1, col: col };
    }
    // przez dwucyfrową: iloczyn przez jedności, pod nim przez dziesiątki (o kratkę w lewo), kreska i suma
    wiersz(4, a * B[0], 0, 'w0');
    kom.push({ r: 5, col: 1, rodz: 'znak', t: '+' });
    wiersz(5, a * B[1], 1, 'w1');
    kr.push({ r: 6, c1: 1, c2: N });
    wiersz(6, a * b, 0, 's');
    return { N: N, R: 6, kom: kom, kr: kr, pola: pola, rzPrzen: 1, col: col };
  }

  // Dzielenie „kreską nad liczbą”: wynik nad kreską, pod dzielną kolejne kroki (iloczyn, różnica i spisana cyfra).
  // Kolumna 1 – miejsce na minus, potem cyfry dzielnej, dwukropek i dzielnik.
  function ukladDz(a, b) {
    var D = String(a).split('').map(Number), L = D.length, N = L + 3;
    var col = function (p) { return p + 2; };            // p – pozycja cyfry dzielnej od lewej
    var kom = [], kr = [], pola = [], kroki = P.analizaDz(a, b);
    D.forEach(function (d, p) { kom.push({ r: 2, col: col(p), rodz: 'c', t: String(d) }); });
    kom.push({ r: 2, col: L + 2, rodz: 'znak', t: ':' });
    kom.push({ r: 2, col: L + 3, rodz: 'c', t: String(b) });
    kr.push({ r: 2, c1: col(0), c2: col(L - 1) });          // kreska nad dzielną – nad nią wynik
    kroki.forEach(function (k, i) {
      var rm = 3 + 2 * i, rr = 4 + 2 * i, M = String(k.m), st = k.p - M.length + 1, lenP = String(k.P).length;
      pola.push({ odp: k.q, r: 1, col: col(k.p), c: L - 1 - k.p, f: 'q', k: i });
      kom.push({ r: rm, col: col(st) - 1, rodz: 'znak', t: MI });
      M.split('').forEach(function (d, j) { pola.push({ odp: +d, r: rm, col: col(st + j), c: L - 1 - (st + j), f: 'm', k: i }); });
      kr.push({ r: rr, c1: col(Math.min(st, k.p - lenP + 1)), c2: col(k.p) });
      if (k.r > 0 || k.ost) {
        var Rs = String(k.r);
        Rs.split('').forEach(function (d, j) { var pp = k.p - Rs.length + 1 + j; pola.push({ odp: +d, r: rr, col: col(pp), c: L - 1 - pp, f: 'r', k: i }); });
      }
      if (!k.ost) pola.push({ odp: k.spis, r: rr, col: col(k.p + 1), c: L - 2 - k.p, f: 's', k: i });
    });
    return { N: N, R: 2 + 2 * kroki.length, kom: kom, kr: kr, pola: pola, rzPrzen: null, col: col };
  }

  P.uklad = function (t) {
    return t.typ === 'dzielenie' ? ukladDz(t.a, t.b) : ukladMn(t.a, t.b);
  };

  function opisPola(t, p) {
    if (t.typ === 'dzielenie') return ({ q: 'cyfra wyniku nad kreską', m: 'cyfra iloczynu', r: 'cyfra różnicy', s: 'spisana cyfra' })[p.f] + ', krok ' + (p.k + 1);
    if (p.f === 'w0' || p.f === 'w1') return 'cyfra ' + MIEJSCE[p.c] + (p.f === 'w0' ? ' pierwszego' : ' drugiego') + ' iloczynu';
    return 'cyfra ' + MIEJSCE[p.c] + ' wyniku';
  }

  function kartaNowa(t, i) {
    var u = P.uklad(t);
    var k = el('div', { class: 'zadanie zagadka pisemne pis-' + t.typ + ' pis-' + t.rodzaj });
    k.dataset.nr = i;
    k.appendChild(el('span', { class: 'nr', text: (i + 1) + '.' }));
    var g = el('div', { class: 'pis-slupek pis-siatka', role: 'group', 'aria-label': 'działanie pisemne ' + t.a + ' ' + t.znak + ' ' + t.b });
    g.style.setProperty('--kol', u.N - 1);
    g.style.gridTemplateColumns = 'repeat(' + u.N + ', var(--kr))';
    var tryb = Keypad.trybWpisu ? Keypad.trybWpisu() : 'none';
    u.kom.forEach(function (x) {
      if (x.rodz === 'przen') {
        var pi = el('input', { class: 'pis-przen', type: 'text', inputmode: tryb, maxlength: '1', autocomplete: 'off',
          title: 'Przeniesienie – pomoc dla Ciebie, nie jest oceniane', 'aria-label': 'przeniesienie nad kolumną ' + KOLUMNA[x.kol] });
        pi.dataset.nr = i;
        pi.dataset.kol = x.kol;
        g.appendChild(miejsce(pi, x.r, x.col));
      } else {
        g.appendChild(miejsce(el('span', { class: 'pis-c' + (x.rodz === 'znak' ? ' pis-znak' : ''), text: x.t }), x.r, x.col));
      }
    });
    u.kr.forEach(function (x) { g.appendChild(miejsce(el('span', { class: 'pis-kreska' }), x.r, x.c1 + ' / ' + (x.c2 + 1))); });
    t.pola.forEach(function (p, c) {
      var inp = el('input', { class: 'odp pis-cyfra', type: 'text', inputmode: tryb, maxlength: '1', autocomplete: 'off',
        'aria-label': opisPola(t, p) + ' w działaniu ' + (i + 1) });
      inp.dataset.nr = i;
      inp.dataset.pole = c;
      if (p.w !== null) inp.value = p.w;
      g.appendChild(miejsce(inp, p.r, p.col));
    });
    k.appendChild(g);
    k.appendChild(el('button', { type: 'button', class: 'btn-podp', text: '💡 Jak to policzyć?', title: 'Podpowiedź do kroku, który teraz liczysz. Działanie z podpowiedzią daje pół punktu.' }));
    P.odswiezPomoc(k, t);
    return k;
  }

  // Przeniesienie wpisane w małą kratkę (mnożenie): cyfra 1…9 albo puste – pomoc bez oceny.
  P.ustawPrzen = function (t, kol, v) {
    if (!t || t.rozwiazane) return;
    t.pomoc = t.pomoc || [];
    var n = parseInt(v, 10);
    t.pomoc[kol] = isNaN(n) || n === 0 ? 0 : n;
  };

  // ------------------------------------------------------------------ podpowiedzi: mnożenie i dzielenie

  function baza(t) { return t.pola.map(function (p) { return p.dobre ? p.odp : null; }); }

  // o = { pokaz: [wartość|null dla pól], pyt: [nr pól ze znakiem zapytania], zazn: [{r, col}], przen: [{r, col, t}] }
  function scenaU(t, o) {
    var u = P.uklad(t);
    return {
      typ: 'pis-uklad', N: u.N, R: u.R, rzPrzen: u.rzPrzen || null,
      kom: u.kom.filter(function (x) { return x.rodz !== 'przen'; }), kr: u.kr,
      pola: t.pola.map(function (p, j) { return { r: p.r, col: p.col, v: o.pokaz[j] != null ? o.pokaz[j] : null, pyt: (o.pyt || []).indexOf(j) >= 0 }; }),
      zazn: o.zazn || [], przen: o.przen || []
    };
  }
  P.scenaU = scenaU;

  // Mnożenie: jedna cyfra górnej liczby razy mnożnik (wiersz f), pole j.
  function podpMn(t, j) {
    var p = t.pola[j], u = P.uklad(t), A = cyfry(t.a), kroki = [];
    var dw = t.rodzaj === 'p-mn2', przes = p.f === 'w1' ? 1 : 0, b = dw ? cyfry(t.b)[przes] : t.b;
    var an = P.analizaMn(t.a, b), i = p.c - przes, k = an[i];
    var wiersz = [];
    t.pola.forEach(function (q, x) { if (q.f === p.f) wiersz[q.c - przes] = x; });
    var zazn = [{ r: p.r, col: p.col }, { r: 3, col: u.col(przes) }];
    if (!k.tylkoPrzen) zazn.push({ r: 2, col: u.col(i) });
    function sc(o) {
      o = o || {};
      var pok = baza(t), pyt = [], przen = [];
      for (var m = 1; m <= i && m < A.length; m++) if (an[m].cin) przen.push({ r: u.rzPrzen, col: u.col(m), t: String(an[m].cin) });
      if (o.przen && !k.tylkoPrzen && !k.ost && k.cout) przen.push({ r: u.rzPrzen, col: u.col(i + 1), t: String(k.cout) });
      if (o.cyfra) {
        pok[j] = p.odp;
        if (k.ost && k.s >= 10) for (var x = i + 1; wiersz[x] != null; x++) pok[wiersz[x]] = t.pola[wiersz[x]].odp;
      } else pyt.push(j);
      return scenaU(t, { pokaz: pok, pyt: pyt, zazn: zazn, przen: przen });
    }
    var koniecWiersza = wiersz[i + 1] == null || (k.ost && k.s >= 10);
    var wstepDw = !dw ? '' : przes === 0
      ? 'Najpierw mnożę górną liczbę przez cyfrę jedności dolnej liczby: ' + b + '. Wynik piszę w pierwszym wierszu pod kreską. '
      : 'Teraz mnożę górną liczbę przez cyfrę dziesiątek dolnej liczby: ' + b + '. To dziesiątki, więc ten wiersz piszę o jedną kratkę w lewo – kratka jedności zostaje pusta.' +
        (i === 0 && przenMn(t.a, cyfry(t.b)[0]) ? ' Przeniesienia z pierwszego mnożenia już nie są potrzebne – możesz je wymazać.' : '') + ' ';
    kroki.push(krok(wstepDw + 'Mnożymy pisemnie od prawej strony: każdą cyfrę górnej liczby mnożę przez ' + b + '.' +
      (k.tylkoPrzen ? '' : ' Teraz cyfra ' + KOLUMNA[i] + ': ' + k.g + '.') + ' Miejsce jest zaznaczone na żółto.', sc(), []));
    if (k.tylkoPrzen) {
      var pop = an[i - 1], dzp = pop.g + ' · ' + b + (pop.cin ? ' + ' + pop.cin : '') + ' = ' + pop.s;
      kroki.push(krok('Przy ostatniej cyfrze górnej liczby wyszło ' + pop.s + '. Dalej nie ma już czego mnożyć, więc piszę całe ' + pop.s +
        ': cyfrę ' + k.cyfra + ' stawiam tutaj, z lewej strony.', sc({ cyfra: true }), [dzp, 'piszę ' + pop.s]));
    } else {
      var dz = k.g + ' · ' + k.d + ' = ' + k.il;
      kroki.push(krok('Mnożę ' + k.g + ' razy ' + k.d + (k.cin ? ', a potem dodaję przeniesione ' + k.cin + ' – to, co jest w kratce nad tą cyfrą.' : '.'),
        sc(), [k.g + ' · ' + k.d + ' = ?'].concat(k.cin ? ['… + ' + k.cin] : [])));
      var zap = [dz];
      if (k.cin) zap.push(k.il + ' + ' + k.cin + ' = ' + k.s);
      var tx = dz + (k.cin ? ', i jeszcze ' + k.il + ' + ' + k.cin + ' = ' + k.s : '') + '. ';
      if (k.ost) {
        tx += 'To ostatnia cyfra górnej liczby, więc piszę całe ' + k.s + (k.s >= 10 ? ': ' + k.cyfra + ' w tej kolumnie, a ' + Math.floor(k.s / 10) + ' z lewej.' : ' pod kreską.');
        zap.push('piszę ' + k.s);
      } else if (k.s >= 10) {
        tx += 'Pod kreską piszę tylko ' + k.cyfra + ', a ' + k.cout + ' zapisuję w kratce nad następną cyfrą – dodam je po pomnożeniu.';
        zap.push('piszę ' + k.cyfra + ', ' + k.cout + ' dalej');
      } else {
        tx += 'Piszę ' + k.cyfra + ' pod kreską.';
        zap.push('piszę ' + k.cyfra);
      }
      kroki.push(krok(tx, sc({ cyfra: true, przen: true }), zap));
    }
    var naKoniec = !koniecWiersza ? 'Wpisz tę cyfrę i licz dalej – następna cyfra w lewo.'
      : p.f === 'w0' ? 'To koniec pierwszego iloczynu. Wpisz cyfry, a potem pomnóż przez cyfrę dziesiątek – o kratkę w lewo.'
      : p.f === 'w1' ? 'To koniec drugiego iloczynu. Wpisz cyfry, a na końcu dodaj oba wiersze.' : 'Wpisz cyfry i sprawdź cały wynik.';
    kroki.push(krok(naKoniec,
      sc({ cyfra: true, przen: true }), kroki[kroki.length - 1].zapis));
    return { kroki: kroki, nazwa: 'cyfra ' + KOLUMNA[Math.min(i, KOLUMNA.length - 1)], krotko: 'Od prawej: cyfra razy cyfra, potem dodaję przeniesienie.', id: 'pis-mn' };
  }

  // Dzielenie: cały bieżący krok (ile razy się mieści → mnożę → odejmuję → spisuję), pole j wskazuje krok.
  function podpDz(t, j) {
    var p = t.pola[j], kr = P.analizaDz(t.a, t.b), i = p.k, k = kr[i], D = String(t.a).split('').map(Number), b = t.b, u = P.uklad(t);
    var FAZY = ['q', 'm', 'r', 's'], wKroku = [], poprz = [], kroki = [];
    t.pola.forEach(function (q, x) {
      if (q.k === i) wKroku.push(x);
      if (q.k === i - 1 && (q.f === 'r' || q.f === 's')) poprz.push(x);
    });
    var lenP = String(k.P).length, zazn = [{ r: 2, col: u.N }];
    for (var c = k.p - lenP + 1; c <= k.p; c++) zazn.push({ r: i === 0 ? 2 : 2 + 2 * i, col: u.col(c) });
    function sc(ile) {     // ile faz kroku pokazać: 0 – nic, 1 – wynik nad kreską, 2 – iloczyn, 3 – różnica, 4 – spisana cyfra
      var pok = baza(t), pyt = [], zz = zazn.slice();
      poprz.forEach(function (x) { pok[x] = t.pola[x].odp; });          // liczba, którą teraz dzielimy
      wKroku.forEach(function (x) {
        var n = FAZY.indexOf(t.pola[x].f);
        if (n < ile) pok[x] = t.pola[x].odp;
        else if (n === ile && pok[x] == null) pyt.push(x);
        if (n <= ile) zz.push({ r: t.pola[x].r, col: t.pola[x].col });
      });
      return scenaU(t, { pokaz: pok, pyt: pyt, zazn: zz });
    }
    var wstep = i > 0 ? 'Teraz dzielę liczbę ' + k.P + ' – to, co zostało, razem ze spisaną cyfrą.'
      : lenP > 1 ? 'Dzielimy pisemnie od lewej strony. Pierwsza cyfra (' + D[0] + ') jest mniejsza od ' + b + ', więc bierzemy ' + (lenP === 2 ? 'dwie pierwsze cyfry' : 'więcej cyfr') + ': ' + k.P + '.'
      : 'Dzielimy pisemnie od lewej strony. Zaczynam od pierwszej cyfry: ' + k.P + '.';
    kroki.push(krok(wstep + ' Ile razy ' + b + ' mieści się w ' + k.P + '?', sc(0), [k.P + ' : ' + b + ' = ?']));
    var dalej = (k.q + 1) * b;
    kroki.push(krok(k.q + ' · ' + b + ' = ' + k.m + (k.m < k.P ? ', a ' + (k.q + 1) + ' · ' + b + ' = ' + dalej + ' – to już więcej niż ' + k.P + '.' : ' – mieści się dokładnie.') +
      ' Piszę ' + k.q + ' nad kreską, nad ostatnią cyfrą liczby ' + k.P + '.', sc(1),
      [k.q + ' · ' + b + ' = ' + k.m].concat(k.m < k.P ? [(k.q + 1) + ' · ' + b + ' = ' + dalej + ' – za dużo'] : [])));
    kroki.push(krok('Mnożę: ' + k.q + ' · ' + b + ' = ' + k.m + '. Piszę ' + k.m + ' pod liczbą ' + k.P + ', cyfra pod cyfrą, a z lewej minus.', sc(2), [k.q + ' · ' + b + ' = ' + k.m]));
    kroki.push(krok('Odejmuję: ' + k.P + ' − ' + k.m + ' = ' + k.r + '. ' +
      (k.r || k.ost ? 'Piszę ' + k.r + ' pod kreską.' : 'Wyszło 0 – zera na początku liczby nie piszę, kratka zostaje pusta.'), sc(3), [k.P + ' − ' + k.m + ' = ' + k.r]));
    if (!k.ost) {
      var nowa = k.r * 10 + k.spis;
      kroki.push(krok('Spisuję w dół następną cyfrę: ' + k.spis + '. Teraz mam liczbę ' + nowa + ' i dzielę dalej tak samo.', sc(4), ['spisuję ' + k.spis + ' → ' + nowa]));
    }
    kroki.push(krok(k.ost ? 'Zostało 0 i nie ma już cyfr do spisania – dzielenie skończone. Wpisz cyfry i sprawdź wynik.' : 'Wpisz cyfry tego kroku i licz dalej.',
      sc(4), kroki[kroki.length - 1].zapis));
    return { kroki: kroki, nazwa: 'krok ' + (i + 1), krotko: 'Ile razy się mieści → mnożę → odejmuję → spisuję kolejną cyfrę.', id: 'pis-dz' };
  }

  // Mnożenie przez dwucyfrową, na końcu: dodawanie obu iloczynów (drugi przesunięty o kratkę), kolumna c.
  function podpSuma(t, j) {
    var p = t.pola[j], B = cyfry(t.b), P0 = t.a * B[0], P1 = t.a * B[1], c = p.c, kroki = [];
    var an = P.analizaDod(P0, P1 * 10), k = an[c], A0 = cyfry(P0), A1 = cyfry(P1);
    var czesci = [], zazn = [{ r: p.r, col: p.col }], ostatnie = j === t.pola.length - 1;
    t.pola.forEach(function (q, x) {
      if (q.f === 's') return;
      czesci.push(x);
      if (q.col === p.col) zazn.push({ r: q.r, col: q.col });
    });
    function sc(cyfra) {
      var pok = baza(t);
      czesci.forEach(function (x) { pok[x] = t.pola[x].odp; });     // oba iloczyny – policzone wcześniej
      if (cyfra) pok[j] = p.odp;
      return scenaU(t, { pokaz: pok, pyt: cyfra ? [] : [j], zazn: zazn });
    }
    kroki.push(krok('Na końcu dodaję oba iloczyny – tak jak w dodawaniu pisemnym, od prawej strony. Teraz kolumna ' + KOLUMNA[c] + ' – jest zaznaczona na żółto.', sc(false), []));
    var g = c < A0.length ? A0[c] : null, d = c >= 1 && c - 1 < A1.length ? A1[c - 1] : null;
    var skl = [g, d].filter(function (v) { return v !== null; }).concat(k.cin ? [1] : []), zap, tx;
    if (k.tylkoPrzen) {
      tx = 'W tej kolumnie nie ma już cyfr – jest tylko przeniesiona jedynka. Piszę 1.';
      zap = ['piszę 1'];
    } else if (skl.length === 1) {
      tx = (c === 0 ? 'W drugim wierszu kratka jedności jest pusta (ten wiersz jest przesunięty o kratkę), ' : 'W tej kolumnie jest tylko jedna cyfra, ') + 'więc przepisuję ' + skl[0] + ' w dół.';
      zap = ['piszę ' + k.cyfra];
    } else {
      var dz = skl.join(' + ') + ' = ' + k.s;
      tx = 'Dodaję: ' + dz + (k.cin ? ' (z przeniesioną jedynką)' : '') + '. ' +
        (k.s >= 10 ? 'Piszę ' + k.cyfra + ', a 1 zapamiętuję do następnej kolumny.' : 'Piszę ' + k.cyfra + '.');
      zap = [dz, k.s >= 10 ? 'piszę ' + k.cyfra + ', 1 dalej' : 'piszę ' + k.cyfra];
    }
    kroki.push(krok(tx, sc(true), zap));
    kroki.push(krok(ostatnie ? 'To ostatnia kolumna. Wpisz cyfrę i sprawdź cały wynik.' : 'Wpisz tę cyfrę i dodawaj dalej – następna kolumna w lewo.', sc(true), zap));
    return { kroki: kroki, nazwa: 'dodawanie iloczynów, kolumna ' + KOLUMNA[c], krotko: 'Najpierw razy jedności, potem razy dziesiątki (o kratkę w lewo), na końcu dodaję.', id: 'pis-mn' };
  }

  function podpNowa(t) {
    var j = P.biezacaKolumna(t), p = t.pola[j];
    var h = t.typ === 'dzielenie' ? podpDz(t, j) : p.f === 's' ? podpSuma(t, j) : podpMn(t, j);
    return {
      metoda: { id: h.id, nazwa: P.NAZWY[t.rodzaj] + ' – ' + h.nazwa, krotko: h.krotko },
      kroki: h.kroki,
      zadanie: t.a + ' ' + t.znak + ' ' + t.b + ' = ?',
      wynikTekst: String(t.wynik),
      znane: [t.a, t.b],
      zagadka: true, pisemne: true, rodzaj: t.rodzaj,
      odpowiedzi: t.pola.map(function (q) { return q.odp; }),
      pole: j, kolumna: p.c
    };
  }

  // ------------------------------------------------------------------ rysunek siatki (okno podpowiedzi)

  if (window.PodpRysuj) PodpRysuj.dodaj('pis-uklad', function (s) {
    var R = PodpRysuj.pom, tekst = R.tekst, KOL = R.KOL;
    var CW = 50, CH = 52, HP = 32, x0 = 20, out = [], Y = [0, 6];
    for (var r = 1; r <= s.R; r++) Y[r + 1] = Y[r] + (r === s.rzPrzen ? HP : CH);
    var X = function (col) { return x0 + (col - 1) * CW; };
    s.zazn.forEach(function (z) {
      out.push('<rect x="' + (X(z.col) + 2) + '" y="' + (Y[z.r] + 2) + '" width="' + (CW - 4) + '" height="' + (CH - 4) + '" rx="8" fill="#fff4c2" stroke="' + KOL.y + '" stroke-width="2.5"/>');
    });
    s.kom.forEach(function (x) { out.push(tekst(X(x.col) + CW / 2, Y[x.r] + CH * 0.72, x.t, { size: 34, waga: 700, fill: x.rodz === 'znak' ? KOL.a : null })); });
    s.przen.forEach(function (x) { out.push(tekst(X(x.col) + CW / 2, Y[x.r] + HP * 0.8, x.t, { size: 22, waga: 700, fill: KOL.x })); });
    s.kr.forEach(function (x) {
      out.push('<line x1="' + (X(x.c1) + 4) + '" y1="' + (Y[x.r] + 1) + '" x2="' + (X(x.c2) + CW - 4) + '" y2="' + (Y[x.r] + 1) + '" stroke="' + R.TUSZ + '" stroke-width="3"/>');
    });
    s.pola.forEach(function (p) {
      var cx = X(p.col) + CW / 2;
      if (p.v != null) out.push(tekst(cx, Y[p.r] + CH * 0.72, String(p.v), { size: 34, waga: 700, fill: KOL.c }));
      else if (p.pyt) out.push(R.pytajnik(cx, Y[p.r] + CH / 2, 18));
      else out.push('<rect x="' + (X(p.col) + 8) + '" y="' + (Y[p.r] + 6) + '" width="' + (CW - 16) + '" height="' + (CH - 12) + '" rx="6" fill="#fff" stroke="#aeb6c2" stroke-width="2" stroke-dasharray="5 4"/>');
    });
    return { svg: out.join(''), w: s.N * CW + 2 * x0, h: Y[s.R + 1] + 8 };
  });

  window.Pisemne = P;
})();
