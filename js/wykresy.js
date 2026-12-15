/* wykresy.js – temat „📊 Odczytywanie danych” (14.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań:
     w-tabela     – odczyt z tabeli (proste: liczby, średnie: kreski zliczania, trudne: większe liczby),
     w-piktogram  – rzędy obrazków; proste: 1 obrazek = 1, średnie: 1 obrazek = 2, trudne: 1 obrazek = 5 albo 10,
     w-slupki     – diagram słupkowy; proste: skala co 1, średnie: co 2 albo co 5, trudne: co 2, 5, 10 i słupki między kreskami,
     w-uzupelnij  – policz kreski i wpisz liczby do tabeli albo dorysuj brakujący słupek (dotknięciem / przeciągnięciem).
   Pytania: ile?, czego najwięcej / najmniej?, o ile więcej?, ile razem?, ile wszystkich?
   Dane zapisane w zadaniu (t.d), żeby ekran, podpowiedź, karta pracy i klucz pokazywały to samo. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los, krok = T.krok;
  var W = {};

  var TUSZ = '#232a36', NIEB = '#2b59c3', POM = '#ef7d17', CZER = '#d64545', ZOLTY = '#e0a800', SZARY = '#8a93a6';
  var KOLORY = ['#4f7fd9', '#2e9d5b', '#ef7d17', '#8e5cc9', '#d64545'];

  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 15) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || TUSZ) + '"' + (o.obrys ? ' stroke="#fff" stroke-width="4" paint-order="stroke"' : '') + '>' + esc(s) + '</text>';
  }
  function odm(n, f) { return Odmiana.odm(n, f[0], f[1], f[2]); }
  function suma(a) { return a.reduce(function (s, x) { return s + x; }, 0); }

  // ------------------------------------------------------------------ tematy danych (bliskie dzieciom)

  function przeczytal(c) { return 'przeczytał' + (c.z ? 'a' : ''); }
  var MOTYWY = {
    owoce: {
      tytul: 'Ulubione owoce dzieci', kolN: 'Owoc', kolL: 'Liczba dzieci', jedn: ['dziecko', 'dzieci', 'dzieci'],
      kat: [{ et: 'jabłka', ik: '🍎' }, { et: 'gruszki', ik: '🍐' }, { et: 'banany', ik: '🍌' }, { et: 'truskawki', ik: '🍓' }, { et: 'winogrona', ik: '🍇' }, { et: 'wiśnie', ik: '🍒' }],
      ile: function (c) { return 'Ile dzieci lubi ' + c.et + '?'; },
      naj: 'Który owoc lubi najwięcej dzieci?', najm: 'Który owoc lubi najmniej dzieci?',
      roz: function (a, b) { return 'O ile więcej dzieci lubi ' + a.et + ' niż ' + b.et + '?'; },
      raz: function (a, b) { return 'Ile dzieci razem lubi ' + a.et + ' i ' + b.et + '?'; },
      wsz: 'Ile dzieci razem wybierało ulubiony owoc?'
    },
    zwierzeta: {
      tytul: 'Zwierzęta na wiejskim podwórku', kolN: 'Zwierzę', kolL: 'Ile ich jest', jedn: ['zwierzę', 'zwierzęta', 'zwierząt'],
      kat: [{ et: 'kury', ik: '🐔', d: 'kur' }, { et: 'kaczki', ik: '🦆', d: 'kaczek' }, { et: 'krowy', ik: '🐄', d: 'krów' }, { et: 'owce', ik: '🐑', d: 'owiec' }, { et: 'kozy', ik: '🐐', d: 'kóz' }, { et: 'świnki', ik: '🐷', d: 'świnek' }],
      ile: function (c) { return 'Ile jest ' + c.d + '?'; },
      naj: 'Których zwierząt jest najwięcej?', najm: 'Których zwierząt jest najmniej?',
      roz: function (a, b) { return 'O ile więcej jest ' + a.d + ' niż ' + b.d + '?'; },
      raz: function (a, b) { return 'Ile razem jest ' + a.d + ' i ' + b.d + '?'; },
      wsz: 'Ile wszystkich zwierząt jest na podwórku?'
    },
    ptaki: {
      tytul: 'Ptaki w karmniku', kolN: 'Ptak', kolL: 'Ile przyleciało', jedn: ['ptak', 'ptaki', 'ptaków'], znak: '🐦',
      kat: [{ et: 'wróble', d: 'wróbli' }, { et: 'sikorki', d: 'sikorek' }, { et: 'gile', d: 'gili' }, { et: 'sroki', d: 'srok' }, { et: 'dzięcioły', d: 'dzięciołów' }],
      ile: function (c) { return 'Ile przyleciało ' + c.d + '?'; },
      naj: 'Jakich ptaków przyleciało najwięcej?', najm: 'Jakich ptaków przyleciało najmniej?',
      roz: function (a, b) { return 'O ile więcej przyleciało ' + a.d + ' niż ' + b.d + '?'; },
      raz: function (a, b) { return 'Ile razem przyleciało ' + a.d + ' i ' + b.d + '?'; },
      wsz: 'Ile wszystkich ptaków przyleciało do karmnika?'
    },
    pogoda: {
      tytul: 'Pogoda w kwietniu – ile było dni', kolN: 'Pogoda', kolL: 'Liczba dni', jedn: ['dzień', 'dni', 'dni'], maks: 12, suma: 30,
      kat: [{ et: 'słońce', ik: '☀️', d: 'słonecznych' }, { et: 'chmury', ik: '☁️', d: 'pochmurnych' }, { et: 'deszcz', ik: '🌧️', d: 'deszczowych' }, { et: 'wiatr', ik: '💨', d: 'wietrznych' }],
      ile: function (c) { return 'Ile było dni ' + c.d + '?'; },
      naj: 'Jaka pogoda była najczęściej?', najm: 'Jaka pogoda była najrzadziej?',
      roz: function (a, b) { return 'O ile więcej było dni ' + a.d + ' niż ' + b.d + '?'; },
      raz: function (a, b) { return 'Ile razem było dni ' + a.d + ' i ' + b.d + '?'; },
      wsz: 'Ile wszystkich dni zapisano?'
    },
    glosowanie: {
      tytul: 'Głosowanie: dokąd na wycieczkę?', kolN: 'Miejsce', kolL: 'Liczba głosów', jedn: ['dziecko', 'dzieci', 'dzieci'],
      kat: [{ et: 'zoo', ik: '🦁' }, { et: 'kino', ik: '🎬' }, { et: 'basen', ik: '🏊' }, { et: 'teatr', ik: '🎭' }, { et: 'muzeum', ik: '🏛️' }],
      ile: function (c) { return 'Ile dzieci głosowało na ' + c.et + '?'; },
      naj: 'Co wygrało głosowanie?', najm: 'Na co głosowało najmniej dzieci?',
      roz: function (a, b) { return 'O ile więcej dzieci głosowało na ' + a.et + ' niż na ' + b.et + '?'; },
      raz: function (a, b) { return 'Ile dzieci razem głosowało na ' + a.et + ' i na ' + b.et + '?'; },
      wsz: 'Ile dzieci razem głosowało?'
    },
    ksiazki: {
      tytul: 'Ile książek przeczytały dzieci?', kolN: 'Imię', kolL: 'Liczba książek', jedn: ['książka', 'książki', 'książek'], znak: '📕', maks: 20,
      kat: [{ et: 'Ania', z: 1 }, { et: 'Bartek' }, { et: 'Zosia', z: 1 }, { et: 'Kuba' }, { et: 'Ola', z: 1 }, { et: 'Staś' }],
      ile: function (c) { return 'Ile książek ' + przeczytal(c) + ' ' + c.et + '?'; },
      naj: 'Kto przeczytał najwięcej książek?', najm: 'Kto przeczytał najmniej książek?',
      roz: function (a, b) { return 'O ile więcej książek ' + przeczytal(a) + ' ' + a.et + ' niż ' + b.et + '?'; },
      raz: function (a, b) { return 'Ile książek ' + (a.z && b.z ? 'przeczytały' : 'przeczytali') + ' razem ' + a.et + ' i ' + b.et + '?'; },
      wsz: 'Ile książek przeczytały wszystkie dzieci razem?'
    }
  };
  W.MOTYWY = MOTYWY;

  // ------------------------------------------------------------------ rysunki

  // Kreski zliczania: piątki (4 pionowe i jedna na ukos), potem pojedyncze. Zwraca svg i szerokość.
  var KR = 7, KG = 40;   // odstęp kresek, szerokość piątki z przerwą
  W.kreski = function (x, y, n, h, o) {
    o = o || {};
    var out = [], g = Math.floor(n / 5), r = n % 5, kol = o.kol || TUSZ, hh = h || 22;
    for (var i = 0; i < g; i++) {
      var gx = x + i * KG, d = '';
      for (var j = 0; j < 4; j++) d += 'M' + (gx + j * KR) + ' ' + (y - hh / 2) + 'v' + hh;
      d += 'M' + (gx - 4) + ' ' + (y + hh / 2 - 3) + 'L' + (gx + 3 * KR + 4) + ' ' + (y - hh / 2 + 3);
      out.push('<path d="' + d + '" stroke="' + kol + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>');
      if (o.licz) out.push(txt(gx + 1.5 * KR, y + hh / 2 + 15, (i + 1) * 5, { size: 13, fill: POM, obrys: true }));
    }
    var rx = x + g * KG, dr = '';
    for (var k = 0; k < r; k++) dr += 'M' + (rx + k * KR) + ' ' + (y - hh / 2) + 'v' + hh;
    if (r) out.push('<path d="' + dr + '" stroke="' + kol + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>');
    if (o.licz && r) out.push(txt(rx + (r - 1) * KR / 2, y + hh / 2 + 15, '+' + r, { size: 13, fill: NIEB, obrys: true }));
    return { svg: out.join(''), w: g * KG + r * KR };
  };

  function etykieta(c) { return (c.ik ? c.ik + ' ' : '') + c.et; }
  function tytul(d, W0) { return txt(W0 / 2, 20, d.tytul, { size: 16 }); }

  // Diagram słupkowy. o = { podsw: [i], szare, linia: [i] (od czubka do osi), skala, osZazn: [v], roznica: [i, j],
  //   wys: wysokość słupka do dorysowania, zle, klik: kolumna do dotykania, prowadz: v (linia od osi do pustej kolumny) }
  W.slupki = function (d, o) {
    o = o || {};
    var SW = o.podp ? 440 : 380, SH = o.podp ? 340 : 270, x0 = o.podp ? 90 : 52, x1 = SW - 12, yT = 56, yB = SH - 52, n = d.kat.length, slot = (x1 - x0) / n, bw = Math.min(58, slot * 0.58);
    var Y = function (v) { return yB - v / d.M * (yB - yT); }, out = [tytul(d, SW)];
    out.push(txt(Math.max(4, x0 - 46), 40, d.kolL, { size: 12, anchor: 'start', waga: 600, fill: '#5b6475' }));
    for (var v = 0; v <= d.M; v += d.s) {
      var y = n1(Y(v));
      out.push('<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="' + (v ? '#b9c0cd' : TUSZ) + '" stroke-width="' + (v ? 1 : 2) + '"' + (v ? ' stroke-dasharray="4 3"' : '') + '/>');
      if (o.osZazn && o.osZazn.indexOf(v) >= 0) out.push('<circle cx="' + (x0 - 20) + '" cy="' + (y - 0.5) + '" r="15" fill="' + ZOLTY + '" fill-opacity=".45" stroke="' + ZOLTY + '" stroke-width="2"/>');
      out.push(txt(x0 - 7, y + 5.5, v, { size: 16, anchor: 'end' }));
    }
    out.push('<line x1="' + x0 + '" y1="' + (yT - 12) + '" x2="' + x0 + '" y2="' + yB + '" stroke="' + TUSZ + '" stroke-width="2"/>');
    if (o.skala) {   // strzałki „+s” między kolejnymi liczbami osi (po lewej stronie liczb)
      for (var q = 0; q < Math.min(3, d.M / d.s); q++) {
        var ya = n1(Y(q * d.s) - 4), yb = n1(Y((q + 1) * d.s) + 2), ym = n1((ya + yb) / 2);
        out.push('<path d="M' + (x0 - 40) + ' ' + ya + 'Q' + (x0 - 54) + ' ' + ym + ' ' + (x0 - 40) + ' ' + yb + '" stroke="' + POM + '" stroke-width="2.5" fill="none"/>');
        out.push('<path d="M' + (x0 - 40) + ' ' + yb + 'l-6 3l2 -7z" fill="' + POM + '"/>');
        out.push(txt(x0 - 56, ym + 5, '+' + d.s, { size: 13, anchor: 'end', fill: POM }));
      }
      for (var q2 = 0; q2 <= Math.min(3, d.M / d.s); q2++) out.push('<circle cx="' + (x0 - 20) + '" cy="' + n1(Y(q2 * d.s) - 0.5) + '" r="12" fill="none" stroke="' + POM + '" stroke-width="2"/>');
    }
    d.kat.forEach(function (c, i) {
      var cx = x0 + slot * (i + 0.5), bx = n1(cx - bw / 2), brak = d.brak === i, v = brak ? (o.wys || 0) : d.wart[i];
      var szary = o.szare && o.podsw && o.podsw.indexOf(i) < 0;
      if (o.podsw && o.podsw.indexOf(i) >= 0 && v > 0) out.push('<rect x="' + (bx - 5) + '" y="' + n1(Y(v) - 5) + '" width="' + n1(bw + 10) + '" height="' + n1(yB - Y(v) + 5) + '" rx="4" fill="' + ZOLTY + '" fill-opacity=".5"/>');
      if (brak && !(v > 0)) {
        out.push('<rect x="' + bx + '" y="' + yT + '" width="' + n1(bw) + '" height="' + (yB - yT) + '" fill="none" stroke="' + SZARY + '" stroke-width="2" stroke-dasharray="6 4"/>');
        out.push(txt(cx, (yT + yB) / 2 + 9, '?', { size: 26, fill: SZARY }));
      }
      if (v > 0) out.push('<rect class="wy-slupek" x="' + bx + '" y="' + n1(Y(v)) + '" width="' + n1(bw) + '" height="' + n1(yB - Y(v)) + '" fill="' + (brak ? (o.zle ? CZER : POM) : KOLORY[i % KOLORY.length]) + '"' +
        (szary ? ' fill-opacity=".28"' : '') + ' stroke="' + TUSZ + '" stroke-width="1.6"/>');
      if (c.ik) out.push(txt(cx, yB + 23, c.ik, { size: 19, waga: 400 }));
      out.push(txt(cx, yB + (c.ik ? 44 : 27), c.et, { size: 15, fill: brak ? POM : TUSZ }));
      if (brak && o.klik) out.push('<rect class="wy-kol" data-tm-klik="1" role="button" tabindex="0" aria-label="słupek ' + esc(c.et) + ': dotknij na wysokości liczby" x="' + n1(cx - slot / 2 + 2) + '" y="' + (yT - 14) + '" width="' + n1(slot - 4) + '" height="' + (yB - yT + 24) + '" fill="#000" fill-opacity="0"/>');
    });
    (o.linia || []).forEach(function (i) {
      var v = d.brak === i ? o.wys : d.wart[i], cx = x0 + slot * (i + 0.5), y = n1(Y(v));
      out.push('<line x1="' + n1(cx - bw / 2 - 2) + '" y1="' + y + '" x2="' + (x0 + 8) + '" y2="' + y + '" stroke="' + CZER + '" stroke-width="3" stroke-dasharray="7 5"/>');
      out.push('<path d="M' + (x0 + 2) + ' ' + y + 'l10 -6v12z" fill="' + CZER + '"/>');
      out.push('<circle cx="' + n1(cx) + '" cy="' + y + '" r="5" fill="' + CZER + '"/>');
    });
    if (o.prowadz != null) {
      var bxp = d.brak, cxp = x0 + slot * (bxp + 0.5), yp = n1(Y(o.prowadz));
      out.push('<line x1="' + (x0 + 4) + '" y1="' + yp + '" x2="' + n1(cxp + bw / 2) + '" y2="' + yp + '" stroke="' + CZER + '" stroke-width="3" stroke-dasharray="7 5"/>');
      out.push('<path d="M' + n1(cxp + bw / 2 + 6) + ' ' + yp + 'l-10 -6v12z" fill="' + CZER + '"/>');
    }
    if (o.roznica) {   // klamra różnicy przy wyższym słupku: od wysokości niższego do czubka wyższego
      var a = o.roznica[0], b = o.roznica[1], va = d.wart[a], vb = d.wart[b];
      if (va < vb) { var z = a; a = b; b = z; z = va; va = vb; vb = z; }
      var ca = x0 + slot * (a + 0.5), cb = x0 + slot * (b + 0.5), yv = n1(Y(vb)), xk = n1(ca + bw / 2 + 7);
      out.push('<line x1="' + n1(Math.min(ca, cb) - bw / 2) + '" y1="' + yv + '" x2="' + n1(Math.max(ca, cb) + bw / 2) + '" y2="' + yv + '" stroke="' + NIEB + '" stroke-width="2.5" stroke-dasharray="6 4"/>');
      out.push('<path d="M' + (xk - 5) + ' ' + yv + 'h5V' + n1(Y(va)) + 'h-5" stroke="' + POM + '" stroke-width="3.5" fill="none"/>');
      out.push(txt(xk + 5, (Y(va) + Y(vb)) / 2 + 6, 'o ile?', { size: 14, anchor: 'start', fill: POM, obrys: true }));
    }
    return { svg: out.join(''), w: SW, h: SH };
  };

  // Piktogram: rzędy obrazków. o = { podsw: [i], legenda, numery: i (liczenie co u pod obrazkami, ostatni „?”) }
  W.piktogram = function (d, o) {
    o = o || {};
    var PW = 390, x0 = 132, krokX = 30, rh = 42, y0 = 40, out = [tytul(d, PW)], n = d.kat.length;
    d.kat.forEach(function (c, i) {
      var y = y0 + i * rh, ile = d.wart[i] / d.s;
      if (o.podsw && o.podsw.indexOf(i) >= 0) out.push('<rect x="4" y="' + (y + 1) + '" width="' + (PW - 8) + '" height="' + (rh - 2) + '" rx="6" fill="' + ZOLTY + '" fill-opacity=".35"/>');
      out.push('<line x1="4" y1="' + (y + rh) + '" x2="' + (PW - 4) + '" y2="' + (y + rh) + '" stroke="#b9c0cd" stroke-width="1"/>');
      out.push(txt(10, y + rh / 2 + 6, etykieta(c), { size: 16, anchor: 'start' }));
      for (var k = 0; k < ile; k++) {
        out.push(txt(x0 + k * krokX + 13, y + rh / 2 + 9, c.ik || d.znak, { size: 24, waga: 400 }));
        if (o.numery === i && d.s > 1) out.push(txt(x0 + k * krokX + 13, y + rh - 1, k === ile - 1 ? '?' : (k + 1) * d.s, { size: 12, fill: k === ile - 1 ? CZER : POM, obrys: true }));
      }
    });
    out.push('<line x1="' + (x0 - 8) + '" y1="' + y0 + '" x2="' + (x0 - 8) + '" y2="' + (y0 + n * rh) + '" stroke="#b9c0cd" stroke-width="1"/>');
    var yl = y0 + n * rh + 26, znak = d.znak || d.kat[0].ik;
    var leg = '1 obrazek = ' + d.s + ' ' + odm(d.s, d.jedn);
    if (o.legenda) out.push('<rect x="' + (PW / 2 - 120) + '" y="' + (yl - 21) + '" width="240" height="30" rx="8" fill="' + ZOLTY + '" fill-opacity=".45" stroke="' + ZOLTY + '" stroke-width="2"/>');
    out.push(txt(PW / 2, yl, (d.znak ? znak + ' ' : '') + leg, { size: 15 }));
    return { svg: out.join(''), w: PW, h: yl + 12 };
  };

  // Tabela (liczby albo kreski zliczania). o = { podsw: [i], licz: [i] – liczenie piątkami, bezWart: tylko nazwy (do uzupełnienia) }
  W.tabela = function (d, o) {
    o = o || {};
    var TW = 360, c1 = 130, rh = 38, y0 = 34, out = [tytul(d, TW)], n = d.kat.length;
    out.push('<rect x="2" y="' + y0 + '" width="' + (TW - 4) + '" height="' + rh + '" fill="#e8eef9"/>');
    d.kat.forEach(function (c, i) {
      var y = y0 + (i + 1) * rh;
      if (o.podsw && o.podsw.indexOf(i) >= 0) out.push('<rect x="2" y="' + y + '" width="' + (TW - 4) + '" height="' + rh + '" fill="' + ZOLTY + '" fill-opacity=".4"/>');
      out.push(txt(12, y + rh / 2 + 6, etykieta(c), { size: 16, anchor: 'start' }));
      var licz = o.licz && o.licz.indexOf(i) >= 0;
      if (o.bezWart) return;
      if (d.kreski) out.push(W.kreski(c1 + 16, y + rh / 2 - (licz ? 5 : 0), d.wart[i], licz ? 18 : 22, { licz: licz }).svg);
      else out.push(txt(c1 + (TW - c1) / 2, y + rh / 2 + 7, d.wart[i], { size: 19 }));
    });
    out.push(txt(12, y0 + rh / 2 + 6, d.kolN, { size: 14, anchor: 'start' }));
    out.push(txt(c1 + (TW - c1) / 2, y0 + rh / 2 + 6, d.kolL, { size: 14 }));
    var H = y0 + (n + 1) * rh, siatka = 'M' + c1 + ' ' + y0 + 'V' + H;
    for (var r = 1; r <= n; r++) siatka += 'M2 ' + (y0 + r * rh) + 'H' + (TW - 2);
    out.push('<rect x="2" y="' + y0 + '" width="' + (TW - 4) + '" height="' + (H - y0) + '" fill="none" stroke="' + TUSZ + '" stroke-width="2"/>');
    out.push('<path d="' + siatka + '" stroke="' + TUSZ + '" stroke-width="1.3"/>');
    return { svg: out.join(''), w: TW, h: H + 4 };
  };

  W.rysuj = function (d, o) { return d.typ === 'slupki' ? W.slupki(d, o) : d.typ === 'pikto' ? W.piktogram(d, o) : W.tabela(d, o); };

  // Wzór piątki kresek z podpisem „5” (podpowiedź).
  W.wzorPiatki = function () {
    var k = W.kreski(70, 34, 5, 26), out = [k.svg, txt(70 + 1.5 * KR, 70, '= 5', { size: 18, fill: POM })];
    out.push(txt(190, 30, '4 kreski', { size: 15, anchor: 'start' }), txt(190, 52, '+ 1 na ukos', { size: 15, anchor: 'start' }));
    return { svg: out.join(''), w: 300, h: 82 };
  };

  if (window.PodpRysuj) PodpRysuj.dodaj('tm-wy', function (s) {
    if (s.co === 'piatka') return W.wzorPiatki();
    var o = {}; for (var x in (s.o || {})) o[x] = s.o[x];
    o.podp = true;   // w podpowiedzi diagram wyższy – kreski skali dalej od siebie
    return W.rysuj(s.d, o);
  });

  function svgEl(r, klasa, et) {
    return el('div', { class: 'wy-rys', html: '<svg class="wy-svg ' + klasa + '" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(et) + '">' + r.svg + '</svg>' });
  }

  // ------------------------------------------------------------------ generator

  // Konfiguracja wykresu dla rodzaju i poziomu: typ, s (skala / ile znaczy obrazek), M (koniec osi), wartości do wyboru.
  W.konfig = function (rodzaj, poz) {
    var zakres = function (a, b, k) { var w = []; for (var v = a; v <= b; v += k) w.push(v); return w; };
    if (rodzaj === 'w-slupki') {
      if (poz === 1) return { typ: 'slupki', s: 1, M: 10, kand: zakres(1, 10, 1), n: 3 };
      if (poz === 2) { var s2 = los([2, 5]); return { typ: 'slupki', s: s2, M: s2 === 2 ? 20 : 40, kand: zakres(s2, s2 === 2 ? 20 : 40, s2), n: 4 }; }
      var s3 = los([2, 5, 10]), M3 = { 2: 20, 5: 40, 10: 100 }[s3], pol = s3 !== 5;
      return { typ: 'slupki', s: s3, M: M3, kand: zakres(pol ? s3 / 2 : s3, M3, pol ? s3 / 2 : s3), n: 4, pol: pol };
    }
    if (rodzaj === 'w-piktogram') {
      var u = poz === 1 ? 1 : poz === 2 ? 2 : los([5, 5, 10]);
      return { typ: 'pikto', s: u, M: 8 * u, kand: zakres(u, 8 * u, u), n: poz === 1 ? 3 : 4 };
    }
    if (rodzaj === 'w-tabela') {
      if (poz === 1) return { typ: 'tabela', s: 1, M: 10, kand: zakres(1, 10, 1), n: 3 };
      if (poz === 2) return { typ: 'tabela', s: 1, M: 15, kand: zakres(2, 15, 1), n: 4, kreski: true };
      return Util.random() < 0.5 ? { typ: 'tabela', s: 1, M: 25, kand: zakres(6, 25, 1), n: 4, kreski: true } : { typ: 'tabela', s: 1, M: 60, kand: zakres(10, 60, 1), n: 4 };
    }
    // w-uzupelnij: kreski → tabela albo dorysuj słupek
    var slupek = poz > 1 && Util.random() < (poz === 2 ? 0.5 : 0.6);
    if (!slupek) return { typ: 'tabela', s: 1, M: poz === 1 ? 9 : poz === 2 ? 15 : 22, kand: zakres(poz === 1 ? 1 : 3, poz === 1 ? 9 : poz === 2 ? 15 : 22, 1), n: poz === 1 ? 3 : 4, kreski: true, wariant: 'kreski' };
    if (poz === 2) return { typ: 'slupki', s: 1, M: 10, kand: zakres(1, 10, 1), n: 4, wariant: 'slupek' };
    var s4 = los([2, 5]);
    return { typ: 'slupki', s: s4, M: s4 === 2 ? 20 : 40, kand: zakres(s4, s4 === 2 ? 20 : 40, s4), n: 4, wariant: 'slupek', zKresek: s4 === 2 };
  };

  // Losuje temat i różne wartości (różne – żeby „najwięcej” i „najmniej” były jednoznaczne).
  W.dane = function (k) {
    for (var pr = 0; pr < 200; pr++) {
      var ids = Object.keys(MOTYWY).filter(function (id) { return !MOTYWY[id].maks || MOTYWY[id].maks >= k.M; });
      var id = los(ids), m = MOTYWY[id], kat = Util.tasuj(m.kat.slice()).slice(0, k.n);
      var wart = Util.tasuj(k.kand.slice()).slice(0, k.n);
      if (m.suma && suma(wart) > m.suma) continue;
      if (k.pol && !wart.some(function (v) { return v % k.s; })) continue;   // trudne: choć jeden słupek między kreskami
      return { typ: k.typ, motyw: id, tytul: m.tytul, kolN: m.kolN, kolL: m.kolL, jedn: m.jedn, znak: m.znak || null,
        kat: kat.map(function (c) { var x = { et: c.et, ik: c.ik || '' }; if (c.d) x.d = c.d; if (c.z) x.z = 1; return x; }),
        wart: wart, s: k.s, M: k.M, kreski: !!k.kreski };
    }
    return null;
  };

  var PYTANIA = { 1: [['ile', 5], ['naj', 3], ['najm', 2]], 2: [['ile', 3], ['naj', 2], ['najm', 1], ['roz', 3], ['raz', 2]], 3: [['ile', 2], ['naj', 1], ['najm', 1], ['roz', 3], ['raz', 2], ['wsz', 2]] };
  function losujPytanie(poz) {
    var l = PYTANIA[poz] || PYTANIA[2], s = 0, r;
    l.forEach(function (x) { s += x[1]; });
    r = Util.random() * s;
    for (var i = 0; i < l.length; i++) { r -= l[i][1]; if (r < 0) return l[i][0]; }
    return l[0][0];
  }
  function najIndeks(w, max) { var b = 0; w.forEach(function (v, i) { if (max ? v > w[b] : v < w[b]) b = i; }); return b; }

  function zadanie(rodzaj, klucz, polecenie, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: polecenie, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }

  function odczytZadanie(rodzaj, u) {
    var d = W.dane(W.konfig(rodzaj, u.poziom)), m = MOTYWY[d.motyw], pyt = losujPytanie(u.poziom), n = d.kat.length, a = 0, b = 1, pol, odp;
    if (pyt === 'ile') {
      a = li(0, n - 1);
      if (d.typ === 'slupki' && d.wart.some(function (v) { return v % d.s; })) a = d.wart.map(function (v, i) { return v % d.s ? i : -1; }).filter(function (i) { return i >= 0; })[0];
      pol = m.ile(d.kat[a]); odp = d.wart[a];
    } else if (pyt === 'naj' || pyt === 'najm') {
      a = najIndeks(d.wart, pyt === 'naj'); pol = m[pyt]; odp = a;
    } else if (pyt === 'roz' || pyt === 'raz') {
      a = li(0, n - 1); do { b = li(0, n - 1); } while (b === a);
      if (pyt === 'roz' && d.wart[a] < d.wart[b]) { var z = a; a = b; b = z; }
      pol = m[pyt](d.kat[a], d.kat[b]); odp = pyt === 'roz' ? d.wart[a] - d.wart[b] : d.wart[a] + d.wart[b];
    } else { pol = m.wsz; odp = suma(d.wart); }
    var opcje = pyt === 'naj' || pyt === 'najm';
    return zadanie(rodzaj, rodzaj + ':' + d.motyw + ':' + d.s + ':' + d.wart.join(',') + ':' + pyt + a + b, pol, [{ odp: odp }],
      { d: d, pyt: pyt, a: a, b: b, opcje: opcje ? d.kat.map(etykieta) : null });
  }

  var GEN = {
    'w-tabela': function (u) { return odczytZadanie('w-tabela', u); },
    'w-piktogram': function (u) { return odczytZadanie('w-piktogram', u); },
    'w-slupki': function (u) { return odczytZadanie('w-slupki', u); },
    'w-uzupelnij': function (u) {
      var k = W.konfig('w-uzupelnij', u.poziom), d = W.dane(k);
      if (k.wariant === 'kreski') {
        return zadanie('w-uzupelnij', 'wuk:' + d.motyw + ':' + d.wart.join(','), 'Policz kreski i wpisz liczby do tabeli.',
          d.wart.map(function (v) { return { odp: v }; }), { d: d, wariant: 'kreski' });
      }
      d.brak = li(0, d.kat.length - 1);
      var c = d.kat[d.brak];
      return zadanie('w-uzupelnij', 'wus:' + d.motyw + ':' + d.s + ':' + d.wart.join(','), 'Dorysuj brakujący słupek „' + c.et + '”: dotknij pustej kolumny na wysokości właściwej liczby.',
        [{ odp: d.wart[d.brak] }], { d: d, wariant: 'slupek', zKresek: !!k.zKresek, polecenieDruk: 'Dorysuj brakujący słupek „' + c.et + '” – zamaluj go aż do właściwej kreski.',
          mowa: 'Dorysuj brakujący słupek ' + c.et + '. Dotknij pustej kolumny na wysokości właściwej liczby.' });
    }
  };
  W.GEN = GEN;

  // ------------------------------------------------------------------ karta

  // Wysokość słupka do dorysowania: w trakcie przeciągania t.wys, potem wartość pola (po rozwiązaniu – dobra odpowiedź).
  W.wysokosc = function (t) {
    var p = t.pola[0];
    if (t.rozwiazane || p.dobre) return p.odp;
    if (t.wys != null) return t.wys;
    return p.w != null ? p.w : 0;
  };
  function rysSlupek(t, kl) {
    var p = t.pola[0], v = kl ? p.odp : W.wysokosc(t);
    return W.slupki(t.d, { wys: v, zle: !kl && p.zle && p.w === v, klik: !kl && !(t.rozwiazane || p.dobre) });
  }

  function metka(t) {
    var d = t.d, c = d.kat[d.brak], v = d.wart[d.brak], box = el('div', { class: 'wy-metka' });
    box.appendChild(el('span', { class: 'wy-metka-et', text: etykieta(c) + ':' }));
    if (t.zKresek) { var k = W.kreski(6, 17, v, 22); box.appendChild(el('span', { html: '<svg class="wy-kreski" viewBox="0 0 ' + (k.w + 12) + ' 34" width="' + (k.w + 12) + '" height="34" role="img" aria-label="kreski">' + k.svg + '</svg>' })); }
    else box.appendChild(el('b', { class: 'wy-metka-l', text: String(v) }));
    return box;
  }

  var KARTY = {
    odczyt: function (t, i, k) {
      var r = W.rysuj(t.d, {}), kl = t.d.typ === 'slupki' ? 'wy-svg-slupki' : t.d.typ === 'pikto' ? 'wy-svg-pikto' : 'wy-svg-tabela';
      k.appendChild(svgEl(r, kl, t.d.tytul));
      if (t.opcje) k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-wy'));
      else k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Odpowiedź:' }), T.pole(t, i, 0, { dl: 3, aria: 'odpowiedź' })]));
    },
    kreski: function (t, i, k) {
      var d = t.d, tab = el('div', { class: 'wy-tab' }), naj = Math.max.apply(null, d.wart);
      tab.appendChild(el('div', { class: 'wy-tytul', text: d.tytul }));
      tab.appendChild(el('div', { class: 'wy-wiersz wy-nagl' }, [el('span', { text: d.kolN }), el('span', { text: 'Kreski' }), el('span', { text: 'Liczba' })]));
      d.kat.forEach(function (c, j) {
        var kr = W.kreski(6, 17, d.wart[j], 22), sz = W.kreski(0, 0, naj, 22).w + 12;
        tab.appendChild(el('div', { class: 'wy-wiersz' }, [el('span', { class: 'wy-et', text: etykieta(c) }),
          el('span', { html: '<svg class="wy-kreski" viewBox="0 0 ' + sz + ' 34" width="' + sz + '" height="34" role="img" aria-label="kreski">' + kr.svg + '</svg>' }),
          T.pole(t, i, j, { dl: 2, aria: 'liczba: ' + c.et })]));
      });
      k.appendChild(tab);
    },
    slupek: function (t, i, k) {
      k.appendChild(metka(t));
      k.appendChild(svgEl(rysSlupek(t, false), 'wy-svg-slupki wy-svg-rysuj', 'diagram do uzupełnienia'));
      k.appendChild(el('div', { class: 'wy-ster' }, [
        el('button', { type: 'button', class: 'btn btn-maly wy-zm', 'data-wy': '-1', text: '▼ niżej', 'aria-label': 'słupek niżej' }),
        el('button', { type: 'button', class: 'btn btn-maly wy-zm', 'data-wy': '1', text: '▲ wyżej', 'aria-label': 'słupek wyżej' })]));
    }
  };
  function rodzajKarty(t) { return t.rodzaj === 'w-uzupelnij' ? t.wariant : 'odczyt'; }

  function odswiez(k, t) {
    if (t.rodzaj !== 'w-uzupelnij' || t.wariant !== 'slupek') return;
    var svg = k.querySelector('.wy-svg-rysuj');
    if (svg) svg.innerHTML = rysSlupek(t, false).svg;
    Array.prototype.forEach.call(k.querySelectorAll('.wy-zm'), function (b) { b.disabled = !!(t.rozwiazane || t.pola[0].dobre); });
  }

  // Ustawia wysokość dorysowanego słupka (zaokrągloną do kreski skali) i wpisuje ją jako odpowiedź.
  W.ustawSlupek = function (t, k, v, ses) {
    var d = t.d;
    ses = ses || (window.App && App.sesja);
    v = Math.max(0, Math.min(d.M, Math.round(v / d.s) * d.s));
    t.wys = null;
    if (ses && ses.zadania[+k.dataset.nr] === t) Session.ustawPole(ses, +k.dataset.nr, 0, v > 0 ? v : '');
    else { t.pola[0].w = v > 0 ? v : null; t.pola[0].zle = false; }
    T.odswiez(k, t);
    T.poZmianie();
    return v;
  };

  function klik(e, t, k) {
    if (t.rodzaj !== 'w-uzupelnij' || t.wariant !== 'slupek' || t.pola[0].dobre) return;
    var b = e.target.closest && e.target.closest('.wy-zm'), v = W.wysokosc(t);
    if (b) { W.ustawSlupek(t, k, v + (+b.dataset.wy) * t.d.s); if (window.Sounds && Sounds.klik) Sounds.klik(); return; }
    if (e.type === 'keydown' && e.target.closest && e.target.closest('.wy-kol')) W.ustawSlupek(t, k, v >= t.d.M ? 0 : v + t.d.s);
  }

  // Dotknięcie / przeciągnięcie w pustej kolumnie: słupek rośnie do tej wysokości.
  function wskaznik(e, t, k) {
    if (t.rodzaj !== 'w-uzupelnij' || t.wariant !== 'slupek' || t.pola[0].dobre) return;
    var kol = e.target.closest && e.target.closest('.wy-kol');
    if (!kol || (e.button != null && e.button > 0)) return;
    var svg = kol.ownerSVGElement, d = t.d;
    e.preventDefault();
    var yT = 56, yB = 270 - 52;
    function wart(ev) {
      var r = svg.getBoundingClientRect(), y = (ev.clientY - r.top) * 270 / (r.height || 270);
      return Math.max(0, Math.min(d.M, Math.round((yB - y) / (yB - yT) * d.M / d.s) * d.s));
    }
    function ruch(ev) { t.wys = wart(ev); svg.innerHTML = rysSlupek(t, false).svg; }
    function koniec(ev) {
      svg.removeEventListener('pointermove', ruch); svg.removeEventListener('pointerup', koniec); svg.removeEventListener('pointercancel', koniec);
      var v = t.wys != null ? t.wys : wart(ev);
      W.ustawSlupek(t, k, v);
    }
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* starsza przeglądarka */ }
    ruch(e);
    svg.addEventListener('pointermove', ruch); svg.addEventListener('pointerup', koniec); svg.addEventListener('pointercancel', koniec);
  }

  // ------------------------------------------------------------------ podpowiedzi

  function co(s) { return s === 2 ? 'dwójkami' : s === 5 ? 'piątkami' : s === 10 ? 'dziesiątkami' : 'po ' + s; }
  function ciag(s, ile) { var w = []; for (var i = 1; i <= ile; i++) w.push(i * s); return w.join(', '); }

  // Krok wstępny: skala diagramu / legenda piktogramu / jak liczyć kreski.
  function wstep(t, sc) {
    var d = t.d;
    if (d.typ === 'slupki') return krok('Najpierw sprawdź skalę: liczby przy osi rosną co ' + d.s + ' (0, ' + ciag(d.s, 3) + '…). Każda kreska to o ' + d.s + ' więcej.', sc({ skala: true }), ['skala: co ' + d.s]);
    if (d.typ === 'pikto') return krok(d.s === 1 ? 'Spójrz na legendę: jeden obrazek to jedno ' + d.jedn[0] + ' – wystarczy policzyć obrazki.' : 'Spójrz na legendę pod obrazkami: jeden obrazek to aż ' + d.s + '. Będziesz liczyć ' + co(d.s) + '.', sc({ legenda: true }), ['1 obrazek = ' + d.s]);
    if (d.kreski) return krok('Kreski liczymy piątkami: 4 kreski przekreślone piątą na ukos to razem 5. Potem dolicz pojedyncze kreski.', { typ: 'tm-wy', co: 'piatka' });
    return krok('Tabela ma dwie kolumny: po lewej są nazwy („' + d.kolN + '”), po prawej liczby („' + d.kolL + '”).', sc({}));
  }

  // Kroki odczytu jednej wartości; z liczbą (pokaz) albo ze znakiem zapytania.
  function odczyt(t, i, sc, pokaz) {
    var d = t.d, c = d.kat[i], v = d.wart[i], w = pokaz ? String(v) : '?';
    if (d.typ === 'slupki') {
      var lo = Math.floor(v / d.s) * d.s, miedzy = v % d.s !== 0;
      var k = [krok('Znajdź słupek „' + c.et + '”.', sc({ podsw: [i], szare: true }))];
      k.push(krok('Połóż palec na czubku słupka i przesuń go poziomo w lewo, aż do osi z liczbami.' + (miedzy ? ' Czubek jest dokładnie w połowie między ' + lo + ' a ' + (lo + d.s) + ' – to liczba pośrodku.' : ''),
        sc({ podsw: [i], linia: [i], osZazn: miedzy ? [lo, lo + d.s] : [v] }), [c.et + ' → ' + (miedzy && !pokaz ? 'między ' + lo + ' a ' + (lo + d.s) : w)]));
      return k;
    }
    if (d.typ === 'pikto') {
      var n = v / d.s, k2 = [krok('Znajdź rząd „' + c.et + '” i policz obrazki: jest ich ' + n + '.', sc({ podsw: [i] }), [c.et + ': ' + n + ' ' + odm(n, ['obrazek', 'obrazki', 'obrazków'])])];
      if (d.s > 1) k2.push(krok('Każdy obrazek to ' + d.s + ', więc licz ' + co(d.s) + ': ' + ciag(d.s, Math.min(n - 1, 4)) + (n > 1 ? '…' : '') + ' Możesz też pomnożyć.', sc({ podsw: [i], numery: i }), [n + ' × ' + d.s + ' = ' + w]));
      return k2;
    }
    if (d.kreski) {
      var g = Math.floor(v / 5), r = v % 5;
      return [krok('Znajdź wiersz „' + c.et + '” i policz kreski: piątki liczymy 5, 10, 15…, potem dodajemy pojedyncze.', sc({ podsw: [i], licz: [i] }),
        [(g ? g * 5 + (r ? ' + ' + r : '') : String(r)) + ' = ' + w])];
    }
    return [krok('Znajdź wiersz „' + c.et + '” i przesuń palec w prawo, do kolumny „' + d.kolL + '”.', sc({ podsw: [i] }), [c.et + ' → ' + w])];
  }

  var METODA = { id: 'tm-wy-odczyt', nazwa: 'Odczytujemy dane' };

  function podpOdczyt(t) {
    var d = t.d, sc = function (o) { return { typ: 'tm-wy', d: d, o: o }; }, k = [], w0 = wstep(t, sc), c = d.kat, nazwy = c.map(function (x) { return x.et; });
    if (w0) k.push(w0);
    if (t.pyt === 'ile') {
      k = k.concat(odczyt(t, t.a, sc, false));
      return { metoda: METODA, kroki: k, zadanie: c[t.a].et + ' = ?' };
    }
    if (t.pyt === 'naj' || t.pyt === 'najm') {
      var naj = t.pyt === 'naj', all = d.kat.map(function (x, i) { return i; });
      var gdzie = d.typ === 'slupki' ? (naj ? 'Najwięcej to najwyższy słupek.' : 'Najmniej to najniższy słupek.') + ' Porównaj, gdzie kończą się czubki słupków.'
        : d.typ === 'pikto' ? (naj ? 'Najwięcej to najdłuższy rząd obrazków.' : 'Najmniej to najkrótszy rząd obrazków.')
          : (naj ? 'Najwięcej to największa liczba w tabeli.' : 'Najmniej to najmniejsza liczba w tabeli.');
      k.push(krok(gdzie, sc(d.typ === 'slupki' ? { linia: all } : {})));
      k.push(krok('Odczytaj wszystkie liczby i porównaj je. Wybierz nazwę przy ' + (naj ? 'największej' : 'najmniejszej') + ' liczbie.', sc({}),
        d.kat.map(function (x, i) { return x.et + ': ' + d.wart[i]; })));
      return { metoda: METODA, kroki: k, zadanie: (naj ? 'Najwięcej' : 'Najmniej') + ': ?' };
    }
    if (t.pyt === 'roz' || t.pyt === 'raz') {
      var a = t.a, b = t.b, va = d.wart[a], vb = d.wart[b], roz = t.pyt === 'roz';
      k = k.concat(odczyt(t, a, sc, true).slice(-1), odczyt(t, b, sc, true).slice(-1));
      if (roz) k.push(krok('„O ile więcej?” to odejmowanie: od większej liczby odejmij mniejszą. ' + (d.typ === 'slupki' ? 'Na diagramie to kawałek wyższego słupka ponad niższym.' : ''),
        d.typ === 'slupki' ? sc({ roznica: [a, b], podsw: [a, b] }) : sc({ podsw: [a, b] }), [va + ' − ' + vb + ' = ?']));
      else k.push(krok('„Ile razem?” to dodawanie: dodaj obie liczby.', sc({ podsw: [a, b] }), [va + ' + ' + vb + ' = ?']));
      return { metoda: METODA, kroki: k, zadanie: roz ? nazwy[a] + ' − ' + nazwy[b] + ' = ?' : nazwy[a] + ' + ' + nazwy[b] + ' = ?' };
    }
    var wszyst = d.kat.map(function (x, i) { return i; });
    k.push(krok('Odczytaj liczbę przy każdej nazwie i zapisz je.', sc(d.typ === 'slupki' ? { linia: wszyst } : d.kreski ? { licz: wszyst } : { podsw: wszyst }),
      d.kat.map(function (x, i) { return x.et + ': ' + d.wart[i]; })));
    k.push(krok('„Ile wszystkich?” to dodawanie: dodawaj po kolei, najpierw dwie liczby, potem dokładaj następne.', null, [d.wart.join(' + ') + ' = ?']));
    return { metoda: METODA, kroki: k, zadanie: 'Razem = ?' };
  }

  var PODP = {
    odczyt: podpOdczyt,
    kreski: function (t) {
      var d = t.d, sc = function (o) { return { typ: 'tm-wy', d: d, o: o }; }, v = d.wart[0], g = Math.floor(v / 5), r = v % 5;
      var k = [krok('Kreski liczymy piątkami: 4 kreski przekreślone piątą na ukos to razem 5.', { typ: 'tm-wy', co: 'piatka' })];
      k.push(krok('Pierwszy wiersz, „' + d.kat[0].et + '”: ' + (g ? 'piątki liczymy 5, 10, 15…, potem dodajemy pojedyncze kreski.' : 'tu są tylko pojedyncze kreski – policz je.'), sc({ podsw: [0], licz: [0] }),
        [(g ? g * 5 + (r ? ' + ' + r : '') : String(r)) + ' = ?']));
      k.push(krok('Tak samo policz kreski w pozostałych wierszach i wpisz liczby w okienka.', sc({ licz: d.kat.map(function (x, i) { return i; }) })));
      return { metoda: { id: 'tm-wy-kreski', nazwa: 'Liczymy kreski piątkami' }, kroki: k, zadanie: 'Kreski → liczby' };
    },
    slupek: function (t) {
      var d = t.d, i = d.brak, c = d.kat[i], v = d.wart[i], sc = function (o) { return { typ: 'tm-wy', d: d, o: o }; }, k = [];
      if (t.zKresek) k.push(krok('Najpierw policz kreski w ramce. Piątki liczymy 5, 10, 15…, potem dodajemy pojedyncze kreski.', { typ: 'tm-wy', co: 'piatka' }, [c.et + ' = ?']));
      else k.push(krok('W ramce nad diagramem jest liczba: tak wysoki ma być słupek „' + c.et + '”.', null, [c.et + ' = ' + v]));
      k.push(krok('Sprawdź skalę: liczby przy osi rosną co ' + d.s + '. Każda kreska to o ' + d.s + ' więcej.', sc({ skala: true }), ['skala: co ' + d.s]));
      k.push(krok('Znajdź tę liczbę na osi i poprowadź palcem linię w prawo, aż nad pustą kolumnę. Tam kończy się słupek – dotknij kolumny na tej wysokości.', sc({ osZazn: [v], prowadz: v })));
      return { metoda: { id: 'tm-wy-slupek', nazwa: 'Dorysowujemy słupek' }, kroki: k, zadanie: 'Słupek „' + c.et + '” = ?' };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'wykresy', nazwa: 'Odczytywanie danych', krotko: 'zadań z odczytywania danych', ikona: '📊',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jak trudno?',
    drobny: 'Tabele, piktogramy i diagramy słupkowe: ile?, czego najwięcej?, o ile więcej?, ile razem? Punkt za każde zadanie (pół – z podpowiedzią).',
    liczby: [6, 8, 10],   // karty po 2 w rzędzie (ekran i kartka) – zawsze pełne rzędy
    rodzaje: {
      'w-tabela': { ikona: '📋', nazwa: 'Odczyt z tabeli', opis: 'Znajdź wiersz i przesuń palec do liczby.', opisFormularz: 'tabela z liczbami albo z kreskami zliczania' },
      'w-piktogram': { ikona: '🍎', nazwa: 'Piktogram', opis: 'Policz obrazki; sprawdź, ile znaczy jeden obrazek.', opisFormularz: 'rzędy obrazków – jeden obrazek może znaczyć 2 albo 5' },
      'w-slupki': { ikona: '📊', nazwa: 'Diagram słupkowy', opis: 'Od czubka słupka poziomo do osi z liczbami.', opisFormularz: 'odczytaj wysokość słupka na osi z liczbami' },
      'w-uzupelnij': { ikona: '✏️', nazwa: 'Uzupełnij tabelę lub słupek', opis: 'Policz kreski albo dorysuj słupek do właściwej kreski.', opisFormularz: 'policz kreski zliczania (IIII) albo dorysuj brakujący słupek' }
    },
    poziomy: {
      1: { nazwa: 'Proste', opis: 'małe liczby, skala co 1, jeden obrazek = 1; pytania: ile? czego najwięcej?' },
      2: { nazwa: 'Średnie', opis: 'skala co 2 albo co 5, kreski zliczania, jeden obrazek = 2; o ile więcej? ile razem?' },
      3: { nazwa: 'Trudne 💪', opis: 'słupki między kreskami, skala co 10, jeden obrazek = 5 lub 10; ile wszystkich?' }
    },
    domyslne: { rodzaje: ['w-tabela', 'w-piktogram', 'w-slupki', 'w-uzupelnij'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[rodzajKarty(t)](t, i, k); },
    odswiez: odswiez, klik: klik, wskaznik: wskaznik,
    klucz: function (k, t) {
      if (t.rodzaj !== 'w-uzupelnij' || t.wariant !== 'slupek') return;
      var svg = k.querySelector('.wy-svg-rysuj');
      if (svg) svg.innerHTML = rysSlupek(t, true).svg;
    },
    podpowiedz: function (t) { return PODP[rodzajKarty(t)](t); },
    odpowiedzTekst: function (t) {
      if (t.opcje) return t.d.kat[t.pola[0].odp].et;
      if (t.wariant === 'kreski') return t.d.kat.map(function (c, i) { return c.et + ' ' + t.d.wart[i]; }).join(', ');
      if (t.wariant === 'slupek') return 'słupek „' + t.d.kat[t.d.brak].et + '” do ' + t.pola[0].odp;
      return String(t.pola[0].odp);
    },
    instrukcja: function (lista) {
      var sl = lista.some(function (t) { return t.wariant === 'slupek'; });
      return 'Wpisz liczbę w okienko albo dotknij właściwej nazwy.' + (sl ? ' Brakujący słupek dorysujesz, dotykając pustej kolumny (albo przyciskami ▲ ▼).' : '');
    },
    instrukcjaDruk: function (lista) {
      var sl = lista.some(function (t) { return t.wariant === 'slupek'; });
      return 'Wpisz liczbę w okienko albo zakreśl właściwą nazwę.' + (sl ? ' Brakujący słupek zamaluj ołówkiem.' : '');
    },
    cwiczyc: {
      'w-tabela': 'szukaj wiersza z nazwą i przesuwaj palec w prawo; kreski licz piątkami (5, 10, 15…).',
      'w-piktogram': 'najpierw sprawdź legendę – ile znaczy jeden obrazek – potem licz dwójkami albo piątkami.',
      'w-slupki': 'najpierw sprawdź skalę na osi; od czubka słupka prowadź palec poziomo do liczby.',
      'w-uzupelnij': 'kreski licz piątkami; słupek kończ dokładnie na kresce z właściwą liczbą.'
    }
  });

  window.Wykresy = W;
})();
