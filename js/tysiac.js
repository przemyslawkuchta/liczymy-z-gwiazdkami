/* tysiac.js – temat „💯 Liczby do 1000” (propozycja nr 6 z PLAN.md, klasa 3, 06.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań:
     t-klocki    – rozłóż 347 na setki, dziesiątki i jedności (wariant „jaka to liczba?” z klockami wyłączony 06.12.2026),
     t-porownaj  – porównaj: 347 ? 374, 4 setki 5 dziesiątek ? 450 (wybór znaku <, =, >),
     t-os        – jaka liczba jest na osi? (podziałka co 100, co 10 albo co 1),
     t-rachunki  – dodawanie i odejmowanie pełnych setek i dziesiątek: 300 + 400, 450 − 30, 470 + 50.
   Poziomy: 1 – pełne setki; 2 – setki i dziesiątki (np. 340); 3 – dowolne liczby do 1000. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var L = {};

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 16) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || '#232a36') + '">' + esc(s) + '</text>';
  }
  function owin(r, et) { return '<svg class="tm-ty-svg" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(et || '') + '">' + r.svg + '</svg>'; }
  var NIEB = '#2b59c3', ZIEL = '#2e9d5b', POM = '#ef7d17', ZOLTY = '#e0a800';

  L.S = function (n) { return Math.floor(n / 100); };
  L.D = function (n) { return Math.floor(n / 10) % 10; };
  L.J = function (n) { return n % 10; };
  function setki(n) { return n + ' ' + Odmiana.odm(n, 'setka', 'setki', 'setek'); }
  function dziesiatki(n) { return n + ' ' + Odmiana.odm(n, 'dziesiątka', 'dziesiątki', 'dziesiątek'); }
  function jednosci(n) { return n + ' ' + Odmiana.odm(n, 'jedność', 'jedności', 'jedności'); }
  L.opis = function (n) {
    var cz = [];
    if (L.S(n)) cz.push(setki(L.S(n)));
    if (L.D(n)) cz.push(dziesiatki(L.D(n)));
    if (L.J(n)) cz.push(jednosci(L.J(n)));
    return cz.join(', ');
  };

  // ------------------------------------------------------------------ rysunki

  // Klocki: o: { s, d, j, zazn: 's' | 'd' | 'j', podpisy: bool }
  L.klocki = function (o) {
    var out = [], WMAX = 470, x = 10, y = 10, rzH = 0, el0 = [], i;
    for (i = 0; i < o.s; i++) el0.push({ t: 's', w: 60, h: 60 });
    for (i = 0; i < o.d; i++) el0.push({ t: 'd', w: 10, h: 60 });
    for (i = 0; i < o.j; i++) el0.push({ t: 'j', w: 10, h: 10 });
    var poprz = null;
    el0.forEach(function (e) {
      var odstep = poprz && poprz !== e.t ? 18 : 6;
      // dziesiątki i jedności trzymamy razem (łatwiej policzyć) – cała grupa przechodzi do nowego wiersza
      var grupa = poprz !== e.t && e.t !== 's' ? el0.filter(function (q) { return q.t === e.t; }).length * (e.w + 6) - 6 : e.w;
      if (x + odstep + grupa > WMAX && x > 10) { x = 10; y += rzH + 10; rzH = 0; odstep = 0; poprz = null; }
      x += poprz ? odstep : 0;
      var yy = y + 60 - e.h, kol = e.t === 's' ? NIEB : e.t === 'd' ? POM : ZIEL, jas = e.t === 's' ? '#dfe8fb' : e.t === 'd' ? '#fde2c4' : '#d8f0df';
      if (o.zazn === e.t) out.push('<rect x="' + (x - 3) + '" y="' + (yy - 3) + '" width="' + (e.w + 6) + '" height="' + (e.h + 6) + '" rx="3" fill="#fff4c2" stroke="' + ZOLTY + '" stroke-width="2"/>');
      out.push('<rect x="' + x + '" y="' + yy + '" width="' + e.w + '" height="' + e.h + '" fill="' + jas + '" stroke="' + kol + '" stroke-width="1.5"/>');
      if (e.t === 's') for (var k = 1; k < 10; k++) {
        out.push('<line x1="' + (x + k * 6) + '" y1="' + yy + '" x2="' + (x + k * 6) + '" y2="' + (yy + 60) + '" stroke="' + kol + '" stroke-opacity=".35" stroke-width="1"/>');
        out.push('<line x1="' + x + '" y1="' + (yy + k * 6) + '" x2="' + (x + 60) + '" y2="' + (yy + k * 6) + '" stroke="' + kol + '" stroke-opacity=".35" stroke-width="1"/>');
      }
      if (e.t === 'd') for (var m = 1; m < 6; m++) out.push('<line x1="' + x + '" y1="' + (yy + m * 10) + '" x2="' + (x + 10) + '" y2="' + (yy + m * 10) + '" stroke="' + kol + '" stroke-opacity=".5" stroke-width="1"/>');
      x += e.w; rzH = Math.max(rzH, 60); poprz = e.t;
    });
    var H = y + rzH + 10;
    if (o.podpisy) {
      out.push(txt(10, H + 16, '▦ setka = 100', { size: 14, anchor: 'start', fill: NIEB }));
      out.push(txt(170, H + 16, '▮ dziesiątka = 10', { size: 14, anchor: 'start', fill: POM }));
      out.push(txt(340, H + 16, '▪ jedność = 1', { size: 14, anchor: 'start', fill: ZIEL }));
      H += 26;
    }
    return { svg: out.join(''), w: WMAX + 10, h: H };
  };

  // Tabelka S | D | J dla kilku liczb: o: { liczby: [..], kol: 0|1|2 – kolumna podświetlona, ukryj: indeks liczby do zakrycia }
  L.sdj = function (o) {
    var out = [], C = 64, X0 = 20, Y0 = 34, R = 46, kol = [NIEB, POM, ZIEL];
    ['S', 'D', 'J'].forEach(function (h, i) {
      if (o.kol === i) out.push('<rect x="' + (X0 + i * C) + '" y="6" width="' + C + '" height="' + (Y0 + o.liczby.length * R - 2) + '" rx="8" fill="#fff4c2"/>');
      out.push(txt(X0 + i * C + C / 2, 26, h, { size: 18, fill: kol[i] }));
    });
    o.liczby.forEach(function (n, r) {
      var y = Y0 + r * R;
      out.push('<rect x="' + X0 + '" y="' + y + '" width="' + 3 * C + '" height="' + (R - 6) + '" rx="6" fill="none" stroke="#aab4c5"/>');
      String(n).padStart(3, ' ').split('').forEach(function (c, i) {
        out.push(txt(X0 + i * C + C / 2, y + 29, o.ukryj === r ? '?' : c.trim(), { size: 24, fill: kol[i] }));
      });
    });
    return { svg: out.join(''), w: X0 * 2 + 3 * C, h: Y0 + o.liczby.length * R + 4 };
  };

  // Oś liczbowa z podziałką: o: { od, krok, ile (liczba odcinków), cel, wszystkie: podpisz wszystkie kreski, pyt: '?' nad celem, skoki: [{od, do, et}] }
  L.os = function (o) {
    var out = [], X0 = 26, W = 500, dx = (W - 2 * X0) / o.ile, y = 70, X = function (v) { return X0 + (v - o.od) / o.krok * dx; };
    out.push('<line x1="' + (X0 - 12) + '" y1="' + y + '" x2="' + (W - X0 + 14) + '" y2="' + y + '" stroke="#232a36" stroke-width="2.5"/>');
    out.push('<path d="M' + (W - X0 + 22) + ' ' + y + ' l-10 -6 v12 Z" fill="#232a36"/>');
    for (var i = 0; i <= o.ile; i++) {
      var v = o.od + i * o.krok, x = X0 + i * dx, gl = i === 0 || i === o.ile || (o.ile === 10 && i === 5);
      out.push('<line x1="' + x + '" y1="' + (y - (gl ? 12 : 8)) + '" x2="' + x + '" y2="' + (y + (gl ? 12 : 8)) + '" stroke="#232a36" stroke-width="' + (gl ? 2.5 : 1.5) + '"/>');
      if ((gl || o.wszystkie) && v !== o.cel) out.push(txt(x, y + 32, v, { size: o.wszystkie ? 14 : 20, waga: gl ? 700 : 500 }));
    }
    (o.skoki || []).forEach(function (s) {
      var xa = X(s.od), xb = X(s.do), xm = (xa + xb) / 2;
      out.push('<path d="M' + xa + ' ' + (y - 4) + ' Q' + xm + ' ' + (y - 50) + ' ' + xb + ' ' + (y - 4) + '" fill="none" stroke="' + POM + '" stroke-width="2.5"/>');
      out.push(txt(xm, y - 32, s.et, { size: 14, fill: POM }));
    });
    if (o.cel != null) {
      var xc = X(o.cel);
      out.push('<path d="M' + xc + ' ' + (y - 14) + ' l-8 -16 h16 Z" fill="' + NIEB + '"/>');
      out.push(txt(xc, y + 32, o.pokazCel ? o.cel : '?', { size: 20, fill: NIEB }));
    }
    return { svg: out.join(''), w: W, h: y + 44 };
  };

  if (window.PodpRysuj) {
    PodpRysuj.dodaj('tm-klocki', function (s) { return L.klocki(s); });
    PodpRysuj.dodaj('tm-sdj', function (s) { return L.sdj(s); });
    PodpRysuj.dodaj('tm-os1000', function (s) { return L.os(s); });
  }

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  function liczba(poz) {
    if (poz === 1) return 100 * li(1, 9);
    if (poz === 2) { var n; do { n = 10 * li(11, 99); } while (n % 100 === 0 && Util.random() < 0.7); return n; }
    return li(101, 999);
  }
  var ZNAKI = ['<', '=', '>'];

  var GEN = {
    't-klocki': function (u) {
      var n = liczba(u.poziom);
      // wariant „ile” (klocki na obrazku) wyłączony na prośbę rodzica 06.12.2026 – zostaje tylko rozkład;
      // karta i podpowiedź wariantu „ile” zostają, żeby dało się dokończyć zapisane wcześniej sesje
      return zadanie('t-klocki', 'tr:' + n, 'Rozłóż liczbę ' + n + ' na setki, dziesiątki i jedności.', 'Rozłóż liczbę ' + n + ' na setki, dziesiątki i jedności.',
        [{ odp: L.S(n) }, { odp: L.D(n) }, { odp: L.J(n) }], { wariant: 'rozloz', n: n });
    },
    't-porownaj': function (u) {
      var a = liczba(u.poziom), b, r = Util.random(), opis = false;
      if (r < 0.15) b = a;
      else if (u.poziom > 1 && r < 0.35) { b = a; opis = true; if (Util.random() < 0.6) b = a + (Util.random() < 0.5 ? -10 : 10); }
      else if (u.poziom === 1) { do { b = liczba(1); } while (b === a); }
      else if (u.poziom === 2) { do { b = 10 * (L.S(a) * 10 + li(0, 9)); } while (b === a || b < 100); }
      else { var zm = los([1, 10, 100]); do { b = a + zm * li(-5, 5); } while (b === a || b < 100 || b > 999); if (Util.random() < 0.3) b = Number(String(a).split('').reverse().join('')); if (b < 100 || b === a) b = a < 999 ? a + 1 : a - 1; }
      var lewa = opis ? L.opis(b) : String(a), prawa = opis ? String(a) : String(b);
      var vl = opis ? b : a, vp = opis ? a : b, odp = vl < vp ? 0 : vl === vp ? 1 : 2;
      return zadanie('t-porownaj', 'tp:' + lewa + ':' + prawa, 'Wstaw znak: <, = albo >.', 'Porównaj: ' + lewa + ' i ' + prawa + '. Wybierz znak: mniejsze, równe albo większe.',
        [{ odp: odp }], { a: vl, b: vp, lewa: lewa, prawa: prawa, opis: opis, opcje: ZNAKI });
    },
    't-os': function (u) {
      var od, krok, cel;
      if (u.poziom === 1) { od = 0; krok = 100; cel = 100 * li(1, 9); }
      else if (u.poziom === 2) { od = 100 * li(0, 9); krok = 10; cel = od + 10 * li(1, 9); }
      else { od = 10 * li(10, 98); krok = 1; cel = od + li(1, 9); }
      return zadanie('t-os', 'to:' + od + ':' + cel, 'Jaka liczba jest na osi w miejscu strzałki?', 'Jaka liczba jest na osi w miejscu strzałki? Kreski są co ' + krok + '.',
        [{ odp: cel }], { od: od, krok: krok, cel: cel });
    },
    't-rachunki': function (u) {
      var a, b, z = Util.random() < 0.5 ? '+' : '−', w;
      for (var p = 0; p < 100; p++) {
        if (u.poziom === 1) { a = 100 * li(1, 9); b = 100 * li(1, 9); }
        else if (u.poziom === 2) { a = 10 * li(11, 99); b = Util.random() < 0.5 ? 100 * li(1, 5) : 10 * li(1, 9); }
        else { a = li(101, 999); b = Util.random() < 0.4 ? 100 * li(1, 5) : 10 * li(1, 9); }
        w = z === '+' ? a + b : a - b;
        if (w > 0 && w <= 999 && (z === '+' || a > b)) break;   // okienko przyjmuje najwyżej 3 cyfry
      }
      return zadanie('t-rachunki', 'tr' + z + a + ':' + b, 'Policz.', 'Policz: ' + a + (z === '+' ? ' dodać ' : ' odjąć ') + b + '.', [{ odp: w }], { a: a, b: b, z: z });
    }
  };
  L.GEN = GEN;

  // ------------------------------------------------------------------ karta

  function wiersz(etyk, rzeczy) { return el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: etyk })].concat(rzeczy)); }
  function rys(r, et) { return el('div', { class: 'tm-ty-rys', html: owin(r, et) }); }
  function osZadania(t) { return { od: t.od, krok: t.krok, ile: 10, cel: t.cel }; }

  var KARTY = {
    't-klocki': function (t, i, k) {
      if (t.wariant === 'ile') {
        k.appendChild(rys(L.klocki({ s: L.S(t.n), d: L.D(t.n), j: L.J(t.n), podpisy: true }), 'klocki'));
        k.appendChild(wiersz('Liczba:', [T.pole(t, i, 0, { dl: 3, aria: 'liczba' })]));
        return;
      }
      var w = el('div', { class: 'tm-ty-rozklad' }, [el('span', { class: 'tm-kwota', text: t.n + ' =' })]), kol = el('div', { class: 'tm-ty-kolumny' });
      [['setki', 'S'], ['dziesiątki', 'D'], ['jedności', 'J']].forEach(function (p, j) {
        kol.appendChild(el('div', { class: 'tm-ty-kol tm-ty-kol-' + p[1] }, [T.pole(t, i, j, { dl: 1, aria: p[0] }), el('span', { class: 'tm-jedn', text: p[0] })]));
      });
      w.appendChild(kol);
      k.appendChild(w);
    },
    't-porownaj': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-rownanie tm-ty-por' }, [el('span', { class: 'tm-kwota' + (t.opis ? ' tm-ty-opis' : ''), text: t.lewa }), el('span', { class: 'tm-ty-luka', text: '?' }), el('span', { class: 'tm-kwota', text: t.prawa })]));
      k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-znak'));
    },
    't-os': function (t, i, k) {
      k.appendChild(rys(L.os(osZadania(t)), 'oś liczbowa'));
      k.appendChild(wiersz('Strzałka pokazuje:', [T.pole(t, i, 0, { dl: 3, aria: 'liczba' })]));
    },
    't-rachunki': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-kwota', text: t.a + ' ' + t.z + ' ' + t.b }), el('span', { class: 'znak', text: '=' }), T.pole(t, i, 0, { dl: 3, aria: 'wynik' })]));
    }
  };

  // ------------------------------------------------------------------ podpowiedzi

  var krok = T.krok;
  var PODP = {
    't-klocki': function (t) {
      var n = t.n, S = L.S(n), D = L.D(n), J = L.J(n), sc = function (z) { return { typ: 'tm-klocki', s: S, d: D, j: J, zazn: z, podpisy: true }; };
      var k = [krok('Duży kwadrat to setka (100), pasek to dziesiątka (10), mała kostka to jedność (1).', sc(null))];
      k.push(krok('Policz setki: ' + setki(S) + ' to ' + S * 100 + '.', sc('s'), [S + ' × 100 = ' + S * 100]));
      if (D || t.wariant === 'rozloz') k.push(krok('Policz dziesiątki: ' + dziesiatki(D) + ' to ' + D * 10 + '.', sc('d'), [S + ' × 100 = ' + S * 100, D + ' × 10 = ' + D * 10]));
      if (J || t.wariant === 'rozloz') k.push(krok('Jedności: ' + J + '.', sc('j'), [S + ' × 100 = ' + S * 100, D + ' × 10 = ' + D * 10, J + ' × 1 = ' + J]));
      if (t.wariant === 'rozloz') {
        k.push(krok('Pierwsza cyfra liczby to setki, druga – dziesiątki, trzecia – jedności.', { typ: 'tm-sdj', liczby: [n] }));
        return { metoda: { id: 'tm-ty-rozklad', nazwa: 'Setki, dziesiątki, jedności' }, kroki: k, zadanie: n + ' = ? S ? D ? J' };
      }
      k.push(krok('Dodaj: setki + dziesiątki + jedności.', sc(null), [S * 100 + ' + ' + D * 10 + ' + ' + J + ' = ?']));
      return { metoda: { id: 'tm-ty-klocki', nazwa: 'Liczymy klocki' }, kroki: k, zadanie: 'Liczba = ?' };
    },
    't-porownaj': function (t) {
      var a = t.a, b = t.b, kol = L.S(a) !== L.S(b) ? 0 : L.D(a) !== L.D(b) ? 1 : L.J(a) !== L.J(b) ? 2 : null;
      var k = [];
      if (t.opis) k.push(krok('Zamień opis na liczbę: ' + t.lewa + ' to ' + a + '.', { typ: 'tm-klocki', s: L.S(a), d: L.D(a), j: L.J(a) }, [t.lewa + ' = ' + a]));
      k.push(krok('Zapisz obie liczby w tabelce: setki pod setkami, dziesiątki pod dziesiątkami.', { typ: 'tm-sdj', liczby: [a, b] }));
      if (kol === null) k.push(krok('Wszystkie cyfry są takie same – liczby są równe.', { typ: 'tm-sdj', liczby: [a, b] }));
      else k.push(krok('Porównuj od lewej. Pierwsza różna cyfra jest w kolumnie ' + ['setek', 'dziesiątek', 'jedności'][kol] + '. Większa cyfra – większa liczba.', { typ: 'tm-sdj', liczby: [a, b], kol: kol }));
      k.push(krok('Dziobek znaku pokazuje mniejszą liczbę: 3 < 5, 5 > 3.', null, [a + ' ? ' + b]));
      return { metoda: { id: 'tm-ty-porownaj', nazwa: 'Porównujemy od setek' }, kroki: k, zadanie: t.lewa + ' ? ' + t.prawa };
    },
    't-os': function (t) {
      var o = osZadania(t), oo = function (x) { var r = {}; for (var q in o) r[q] = o[q]; for (q in x) r[q] = x[q]; r.typ = 'tm-os1000'; return r; };
      var ile = (t.cel - t.od) / t.krok;
      var k = [krok('Sprawdź, co ile są kreski: od ' + t.od + ' do ' + (t.od + 10 * t.krok) + ' jest 10 odcinków, więc każdy to ' + t.krok + '.', oo({}))];
      k.push(krok('Licz od ' + t.od + ' po ' + t.krok + ' aż do strzałki.', oo({ wszystkie: true }), [t.od + ' + ' + ile + ' × ' + t.krok + ' = ?']));
      return { metoda: { id: 'tm-ty-os', nazwa: 'Oś liczbowa' }, kroki: k, zadanie: 'Strzałka = ?' };
    },
    't-rachunki': function (t) {
      var k = [], w = t.z === '+' ? t.a + t.b : t.a - t.b, setkiB = t.b % 100 === 0;
      var os = function (et) { return { typ: 'tm-os', punkty: [{ v: t.a, et: String(t.a), kolor: NIEB }, { v: w, et: '?', kolor: ZIEL }], skoki: [{ od: Math.min(t.a, w), do: Math.max(t.a, w), et: et }] }; };
      if (t.a % 100 === 0 && setkiB) {
        k.push(krok('Licz setkami: ' + setki(t.a / 100) + ' ' + (t.z === '+' ? 'dodać ' : 'odjąć ') + setki(t.b / 100) + '.', { typ: 'tm-klocki', s: t.a / 100, d: 0, j: 0 }, [t.a / 100 + ' ' + t.z + ' ' + t.b / 100 + ' = ? setek']));
        k.push(krok('Wynik w setkach zamień na liczbę – dopisz dwa zera.', null, [t.a / 100 + ' ' + t.z + ' ' + t.b / 100 + ' = ? setek', t.a + ' ' + t.z + ' ' + t.b + ' = ?']));
      } else {
        var cz = setkiB ? 'setek' : 'dziesiątek', ile = setkiB ? t.b / 100 : t.b / 10;
        k.push(krok('Zmieniają się tylko ' + (setkiB ? 'setki' : 'dziesiątki') + ': ' + (t.z === '+' ? 'dodajemy ' : 'odejmujemy ') + ile + ' ' + cz + '.', os(t.z + t.b), [t.a + ' ' + t.z + ' ' + t.b + ' = ?']));
        if (!setkiB && L.S(w) !== L.S(t.a)) k.push(krok('Uwaga: przechodzimy przez pełną setkę. Najpierw skocz do ' + (t.z === '+' ? (L.S(t.a) + 1) * 100 : L.S(t.a) * 100) + ', potem resztę.', os(t.z + t.b), [t.a + ' ' + t.z + ' ' + t.b + ' = ?']));
        k.push(krok('Jedności się nie zmieniają' + (setkiB ? ', dziesiątki też nie.' : '.'), { typ: 'tm-sdj', liczby: [t.a, t.b], kol: setkiB ? 0 : 1 }, [t.a + ' ' + t.z + ' ' + t.b + ' = ?']));
      }
      return { metoda: { id: 'tm-ty-rachunki', nazwa: 'Liczymy setkami i dziesiątkami' }, kroki: k, zadanie: t.a + ' ' + t.z + ' ' + t.b + ' = ?' };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'tysiac', nazwa: 'Liczby do 1000', krotko: 'zadań z liczbami do 1000', ikona: '💯',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jakie liczby?',
    drobny: 'Setki, dziesiątki i jedności. Punkt za każde zadanie (pół – z podpowiedzią). Wynik i czas zapisują się w historii.',
    rodzaje: {
      't-klocki': { ikona: '📦', nazwa: 'Setki, dziesiątki, jedności', opis: 'Setka = 100, dziesiątka = 10, jedność = 1.', opisFormularz: 'rozłóż 347 na setki, dziesiątki, jedności' },
      't-porownaj': { ikona: '⚖️', nazwa: 'Porównywanie', opis: 'Porównuj od setek.', opisFormularz: '347 ? 374 – wstaw <, = albo >' },
      't-os': { ikona: '📍', nazwa: 'Oś liczbowa', opis: 'Sprawdź, co ile są kreski.', opisFormularz: 'jaka liczba jest w miejscu strzałki?' },
      't-rachunki': { ikona: '➕', nazwa: 'Pełne setki i dziesiątki', opis: 'Liczymy setkami albo dziesiątkami.', opisFormularz: '300 + 400, 450 − 30, 470 + 50' }
    },
    poziomy: {
      1: { nazwa: 'Pełne setki', opis: '100, 200, … 900' },
      2: { nazwa: 'Setki i dziesiątki', opis: 'np. 340' },
      3: { nazwa: 'Wszystkie do 1000', opis: 'np. 347' }
    },
    domyslne: { rodzaje: ['t-klocki', 't-porownaj', 't-os', 't-rachunki'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    // znak w luce między liczbami: wybrany przez dziecko (na kopii do druku pole jest puste – „?”)
    odswiez: function (k, t) {
      var l = k.querySelector('.tm-ty-luka'), p = t.pola[0];
      if (l) l.textContent = p.dobre ? ZNAKI[p.odp] : p.w != null ? ZNAKI[p.w] : '?';
    },
    klucz: function (k, t) { var l = k.querySelector('.tm-ty-luka'); if (l) l.textContent = ZNAKI[t.pola[0].odp]; },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      if (t.rodzaj === 't-porownaj') return t.lewa + ' ' + ZNAKI[t.pola[0].odp] + ' ' + t.prawa;
      if (t.rodzaj === 't-klocki' && t.wariant === 'rozloz') return t.pola.map(function (p, j) { return p.odp + ' ' + 'SDJ'[j]; }).join(' ');
      return String(t.pola[0].odp);
    },
    instrukcja: function (lista) {
      return 'Wpisz liczbę w okienko.' + (lista.some(function (t) { return t.rodzaj === 't-porownaj'; }) ? ' Przy porównywaniu dotknij znaku.' : '') +
        (lista.some(function (t) { return t.wariant === 'rozloz'; }) ? ' S – setki, D – dziesiątki, J – jedności.' : '');
    },
    instrukcjaDruk: function (lista) {
      return 'Wpisz liczbę w okienko.' + (lista.some(function (t) { return t.rodzaj === 't-porownaj'; }) ? ' Przy porównywaniu zakreśl znak.' : '');
    },
    cwiczyc: {
      't-klocki': 'pierwsza cyfra to setki, druga dziesiątki, trzecia jedności.',
      't-porownaj': 'porównuj od lewej: najpierw setki, potem dziesiątki, potem jedności.',
      't-os': 'sprawdź najpierw, co ile są kreski na osi.',
      't-rachunki': 'przy pełnych setkach zmieniają się tylko setki; przy dziesiątkach uważaj na przejście przez setkę.'
    }
  });

  window.Tysiac = L;
})();
