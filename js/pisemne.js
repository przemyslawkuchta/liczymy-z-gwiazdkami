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
  P.ZNAK = { dodawanie: '+', odejmowanie: MI };
  P.RODZAJ = { dodawanie: 'p-dod', odejmowanie: 'p-odj' };
  P.NAZWY = { 'p-dod': 'Dodawanie pisemne', 'p-odj': 'Odejmowanie pisemne' };
  P.LICZBY = [4, 6, 8];
  P.DOMYSLNE = { dzialania: ['dodawanie'], zakres: 100, przeniesienie: true, przezZero: false, liczba: 6 };
  P.UDZIAL_PRZENIESIEN = 0.75;     // przy „z przeniesieniem”: tyle działań ma co najmniej jedno przeniesienie / pożyczkę
  P.UDZIAL_PRZEZ_ZERO = 0.35;      // przy „pożyczanie przez zero”: tyle odejmowań pożycza przez zero

  // kolumny: 0 jedności, 1 dziesiątki, 2 setki, 3 tysiące
  var KOLUMNA = ['jedności', 'dziesiątek', 'setek', 'tysięcy'];        // „kolumna …” (dopełniacz)
  var MIEJSCE = ['jedności', 'dziesiątki', 'setki', 'tysiące'];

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

  P.analiza = function (t) { return t.typ === 'dodawanie' ? P.analizaDod(t.a, t.b) : P.analizaOdj(t.a, t.b); };
  P.ilePrzeniesien = function (typ, a, b) {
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

  // Jedno działanie zgodne z życzeniem: przen – czy ma mieć przeniesienie / pożyczkę, zero – czy pożyczanie przez zero.
  function jedno(op, u, przen, zero, juz) {
    for (var proba = 0; proba < 3000; proba++) {
      var p = op === 'dodawanie' ? losujDod(u.zakres) : losujOdj(u.zakres, u.przezZero);
      if (!p) continue;
      var a = p[0], b = p[1], w = op === 'dodawanie' ? a + b : a - b;
      if (a === b || w < 1) continue;
      var klucz = (op === 'dodawanie' ? 'pd:' : 'po:') + a + ':' + b;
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
      juz[klucz] = true;
      return zadanie(op, a, b);
    }
    return null;
  }

  function zadanie(op, a, b) {
    var w = op === 'dodawanie' ? a + b : a - b, cw = cyfry(w);
    var ncol = Math.max(String(a).length, String(b).length, cw.length);
    return {
      zagadka: true, pisemne: true, typ: op, rodzaj: P.RODZAJ[op], znak: P.ZNAK[op],
      a: a, b: b, wynik: w, ncol: ncol,
      klucz: (op === 'dodawanie' ? 'pd:' : 'po:') + a + ':' + b,
      przekroczenie: P.ilePrzeniesien(op, a, b) > 0,
      pomoc: [],
      pola: cw.map(function (c) { return { odp: c, w: null, zle: false, dobre: false, wyk: [] }; })
    };
  }
  P.zadanie = zadanie;

  P.ustawienia = function (u) {
    var w = Util.kopia(P.DOMYSLNE);
    if (u) for (var k in u) if (u[k] !== undefined) w[k] = Util.kopia(u[k]);
    w.dzialania = (w.dzialania || []).filter(function (op) { return P.ZNAK[op]; });
    w.zakres = w.zakres >= 1000 ? 1000 : 100;
    if (!w.przeniesienie) w.przezZero = false;
    if (P.LICZBY.indexOf(w.liczba) < 0) w.liczba = P.DOMYSLNE.liczba;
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
    var dz = u.dzialania.map(function (op) { return op === 'dodawanie' ? 'dodawanie' : 'odejmowanie'; }).join(' i ');
    return 'Pisemnie: ' + dz + ' do ' + u.zakres + (u.przeniesienie ? ', z przeniesieniem' + (u.dzialania.indexOf('odejmowanie') >= 0 ? ' / pożyczką' : '') : ', bez przeniesień') +
      (u.przezZero ? ', pożyczanie przez zero' : '');
  };

  P.instrukcja = function (lista) {
    var odj = (lista || []).some(function (t) { return t.typ === 'odejmowanie'; });
    var dod = (lista || []).some(function (t) { return t.typ === 'dodawanie'; });
    return 'Licz od prawej strony: najpierw jedności, potem dziesiątki' + ((lista || []).some(function (t) { return t.ncol > 2; }) ? ' i setki' : '') +
      '. Wpisuj wynik cyfra po cyfrze pod kreską.' +
      (dod ? ' Przy dodawaniu dotknij kratki nad kolumną, żeby zapisać przeniesioną jedynkę.' : '') +
      (odj ? ' Przy odejmowaniu dotknij górnej cyfry, od której pożyczasz – skreślisz ją.' : '');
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
    var k = el('div', { class: 'zadanie zagadka pisemne pis-' + t.typ });
    k.dataset.nr = i;
    k.appendChild(el('span', { class: 'nr', text: (i + 1) + '.' }));
    var n = t.ncol, A = cyfry(t.a), B = cyfry(t.b);
    var g = el('div', { class: 'pis-slupek', role: 'group', 'aria-label': 'działanie pisemne ' + t.a + ' ' + t.znak + ' ' + t.b });
    g.style.setProperty('--kol', n);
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
        kroki.push(krok('Tu było 0. Żeby pożyczyć kolumnie po prawej, zero samo pożyczyło od cyfry z lewej i zrobiło się z niego 10. Jedną dziesiątkę oddało w prawo – zostało 9.', scena(t, c, { przen: true }), ['0 → 10 → 9']));
      } else if (k.bin) {
        kroki.push(krok('Cyfra ' + k.g + ' oddała 1 kolumnie po prawej, więc zostało ' + gora + '.', scena(t, c), [k.g + ' − 1 = ' + gora]));
      }
      if (k.pozycz && !k.przezZero) {
        var lewa = an[c + 1];
        kroki.push(krok(gora + ' to za mało, żeby odjąć ' + k.d + '. Pożyczam 1 dziesiątkę od cyfry z lewej: ' + gora + ' zmienia się w ' + k.top + '.' +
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
      metoda: { id: t.typ === 'dodawanie' ? 'pis-dod' : 'pis-odj', nazwa: P.NAZWY[t.rodzaj] + ' – kolumna ' + nazwa, krotko: t.typ === 'dodawanie' ? 'Od prawej, kolumna po kolumnie; więcej niż 9 – jedynka dalej.' : 'Od prawej; za mało – pożyczam dziesiątkę z lewej.' },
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

  window.Pisemne = P;
})();
