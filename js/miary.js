/* miary.js – temat „📏 Miary” (propozycja nr 3 z PLAN.md, 06.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań:
     miary-linijka   – jak długi jest ołówek? (linijka; poziom 2: nie od zera; poziom 3: cm i mm),
     miary-waga      – ile waży? (waga szalkowa z odważnikami: kg; kg i dag; dag i g),
     miary-ciezsze   – co jest cięższe? (przechylona waga – wybór rzeczy; porównanie mas znakiem <, =, >),
     miary-pojemnosc – ile litrów razem? ile kubków nalejesz? (butelki 2 l, 1 l, ½ l, szklanki ¼ l),
     miary-zamiana   – 3 m 40 cm = ? cm, 250 cm = ? m ? cm, 1 kg = 100 dag, 1 cm = 10 mm, 1 dag = 10 g.
   Poziomy: 1 – cm, kg, l (całe); 2 – m i cm, kg i dag, pół litra; 3 – mm, g, ćwierć litra.
   Odpowiedzi zawsze ≤ 999 (okienko przyjmuje najwyżej 3 cyfry). */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var M = {};

  var FORMY = {
    m: ['metr', 'metry', 'metrów'], cm: ['centymetr', 'centymetry', 'centymetrów'], mm: ['milimetr', 'milimetry', 'milimetrów'],
    kg: ['kilogram', 'kilogramy', 'kilogramów'], dag: ['dekagram', 'dekagramy', 'dekagramów'], g: ['gram', 'gramy', 'gramów'],
    l: ['litr', 'litry', 'litrów']
  };
  M.mowa = function (n, j) { return n + ' ' + Odmiana.odm(n, FORMY[j][0], FORMY[j][1], FORMY[j][2]); };
  // „3 m 40 cm”, „3 m”, „40 cm”
  M.dwie = function (a, ja, b, jb) { return a && b ? a + ' ' + ja + ' ' + b + ' ' + jb : a ? a + ' ' + ja : b + ' ' + jb; };
  M.dwieMowa = function (a, ja, b, jb) { return a && b ? M.mowa(a, ja) + ' ' + M.mowa(b, jb) : a ? M.mowa(a, ja) : M.mowa(b, jb); };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 14) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || '#232a36') + '" font-family="inherit">' + esc(s) + '</text>';
  }
  function owin(r, klasa, etykieta) {
    return '<svg class="' + klasa + '" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(etykieta || '') + '">' + r.svg + '</svg>';
  }
  var ZOLTY = '#e0a800', NIEB = '#2b59c3', ZIEL = '#2e9d5b';

  // ------------------------------------------------------------------ rysunki

  // Linijka z przedmiotem. o: { cm: długość linijki, od, dl: w mm, kolor, znaczniki: [{mm, et, kolor}] }
  M.linijka = function (o) {
    var K = 3, X0 = 22, W = X0 * 2 + o.cm * 10 * K, out = [], yL = 62, x = function (mm) { return X0 + mm * K; };
    if (o.dl) {
      var x1 = x(o.od), x2 = x(o.od + o.dl), kol = o.kolor || '#f2b630';
      out.push('<rect x="' + x1 + '" y="18" width="10" height="22" fill="#f4a3b4" stroke="#7a5a3a" stroke-width="1.5"/>');
      out.push('<rect x="' + (x1 + 10) + '" y="18" width="' + Math.max(4, x2 - x1 - 26) + '" height="22" fill="' + kol + '" stroke="#7a5a3a" stroke-width="1.5"/>');
      out.push('<path d="M' + (x2 - 16) + ' 18 L' + x2 + ' 29 L' + (x2 - 16) + ' 40 Z" fill="#f1d7a8" stroke="#7a5a3a" stroke-width="1.5"/>');
      out.push('<path d="M' + (x2 - 5) + ' 26 L' + x2 + ' 29 L' + (x2 - 5) + ' 32 Z" fill="#333"/>');
      out.push('<line x1="' + x1 + '" y1="40" x2="' + x1 + '" y2="' + yL + '" stroke="#8a93a3" stroke-dasharray="3 3"/>');
      out.push('<line x1="' + x2 + '" y1="29" x2="' + x2 + '" y2="' + yL + '" stroke="#8a93a3" stroke-dasharray="3 3"/>');
    }
    out.push('<rect x="' + (X0 - 12) + '" y="' + yL + '" width="' + (o.cm * 10 * K + 24) + '" height="62" rx="4" fill="#fdf0bd" stroke="#b08a2e" stroke-width="1.5"/>');
    for (var i = 0; i <= o.cm * 10; i++) {
      var h = i % 10 === 0 ? 18 : i % 5 === 0 ? 12 : 7;
      out.push('<line x1="' + x(i) + '" y1="' + yL + '" x2="' + x(i) + '" y2="' + (yL + h) + '" stroke="#5a4310" stroke-width="' + (i % 10 ? 0.8 : 1.4) + '"/>');
      if (i % 10 === 0) out.push(txt(x(i), yL + 39, i / 10, { size: 21 }));
    }
    out.push(txt(x(5), yL + 56, 'cm', { size: 20, waga: 600, fill: '#5a4310' }));   // pod cyframi – między 0 i 1 zmieściłby się tylko maleńki napis
    var H = yL + 66;
    (o.znaczniki || []).forEach(function (z) {
      var xx = x(z.mm), k = z.kolor || NIEB;
      out.push('<path d="M' + xx + ' ' + (yL + 66) + ' l-7 12 h14 Z" fill="' + k + '"/>');
      if (z.et) out.push(txt(xx, yL + 96, z.et, { size: 15, fill: k }));
      H = yL + 102;
    });
    return { svg: out.join(''), w: W, h: H };
  };

  // Odważnik: masa w gramach → napis
  M.napisMasy = function (g) { return g >= 1000 ? g / 1000 + ' kg' : g >= 10 ? g / 10 + ' dag' : g + ' g'; };

  // Waga szalkowa. o: { rzecz: emoji (lewa szalka), odw: [gramy] (prawa) albo rzecz2: emoji (prawa), zazn: [indeksy odważników],
  //   przechyl: 0 – równowaga, -1 – lewa szalka niżej (lewa strona cięższa), 1 – prawa niżej }
  // Odważniki: duża liczba i pod nią jednostka – czytelne także po zmniejszeniu rysunku na wąskiej karcie (uwaga rodzica 06.12).
  M.waga = function (o) {
    var out = [], W = 520, H = 250, C = 260, RAMIE = 130, xl = C - RAMIE, xp = C + RAMIE, KAT = 12;
    var pr = o.przechyl || 0, dy = Math.round(RAMIE * Math.sin(KAT * Math.PI / 180)), dyL = -pr * dy, dyP = pr * dy;
    out.push('<path d="M' + (C - 30) + ' 240 L' + (C + 30) + ' 240 L' + (C + 12) + ' 220 L' + (C - 12) + ' 220 Z" fill="#8a93a3"/>');
    out.push('<rect x="' + (C - 4) + '" y="50" width="8" height="174" fill="#8a93a3"/>');
    out.push('<g transform="rotate(' + (pr * KAT) + ' ' + C + ' 46)"><rect x="' + (C - RAMIE - 20) + '" y="42" width="' + (2 * RAMIE + 40) + '" height="9" rx="4" fill="#5c6677"/>' +
      '<path d="M' + C + ' 22 L' + (C - 7) + ' 36 L' + (C + 7) + ' 36 Z" fill="' + ZIEL + '"/></g>');
    out.push('<circle cx="' + C + '" cy="46" r="9" fill="#3d4553"/>');
    [[xl, dyL], [xp, dyP]].forEach(function (s) {
      var cx = s[0], y0 = 50 + s[1], yS = 170 + s[1];
      out.push('<line x1="' + cx + '" y1="' + y0 + '" x2="' + (cx - 92) + '" y2="' + yS + '" stroke="#5c6677" stroke-width="1.5"/>');
      out.push('<line x1="' + cx + '" y1="' + y0 + '" x2="' + (cx + 92) + '" y2="' + yS + '" stroke="#5c6677" stroke-width="1.5"/>');
      out.push('<path d="M' + (cx - 108) + ' ' + yS + ' Q' + cx + ' ' + (yS + 28) + ' ' + (cx + 108) + ' ' + yS + ' Z" fill="#c9d1de" stroke="#5c6677" stroke-width="1.5"/>');
    });
    out.push('<text x="' + xl + '" y="' + (166 + dyL) + '" font-size="64" text-anchor="middle">' + o.rzecz + '</text>');
    if (o.rzecz2) out.push('<text x="' + xp + '" y="' + (166 + dyP) + '" font-size="64" text-anchor="middle">' + o.rzecz2 + '</text>');
    var odw = o.odw || [], n = odw.length, wRz = Math.min(3, n), szer = 68, wys = 50, rz = 0, kol = 0;
    odw.forEach(function (g, i) {
      var wRzedzie = rz === 0 ? wRz : n - wRz;
      var x = xp - (wRzedzie * (szer + 3)) / 2 + kol * (szer + 3), y = 170 + dyP - wys - 2 - rz * (wys + 6);
      if (o.zazn && o.zazn.indexOf(i) >= 0) out.push('<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (szer + 6) + '" height="' + (wys + 6) + '" rx="6" fill="#fff4c2" stroke="' + ZOLTY + '" stroke-width="3"/>');
      var kg = g >= 1000, napis = M.napisMasy(g).split(' ');
      out.push('<path d="M' + (x + 6) + ' ' + y + ' h' + (szer - 12) + ' l6 ' + wys + ' h-' + szer + ' Z" fill="' + (kg ? '#3d4553' : g >= 10 ? '#8a6d3b' : '#b5873a') + '"/>');
      out.push('<rect x="' + (x + szer / 2 - 5) + '" y="' + (y - 6) + '" width="10" height="7" rx="3" fill="' + (kg ? '#3d4553' : '#8a6d3b') + '"/>');
      out.push(txt(x + szer / 2, y + 23, napis[0], { size: 26, fill: '#fff', waga: 800 }));
      out.push(txt(x + szer / 2, y + 43, napis[1], { size: 20, fill: '#fff' }));
      kol++;
      if (rz === 0 && kol === wRz) { rz = 1; kol = 0; }
    });
    return { svg: out.join(''), w: W, h: H };
  };

  // Naczynia: '2', '1', 'p' (½ l), 'c' (szklanka ¼ l), 'd:N' (dzbanek N l). o: { lista, zazn: [indeksy], puste: true – butelki
  //   i szklanki bez wody (do napełnienia z dzbanka) }. Dzbanek rośnie z pojemnością (wymiary ~ pierwiastek trzeciego stopnia
  //   z litrów), więc 12 l jest wyraźnie większy od butelek 2 l. Woda wszędzie niebieska (uwaga rodzica 06.12).
  var NACZ = { '2': { w: 50, h: 122, et: '2 l' }, '1': { w: 40, h: 98, et: '1 l' }, 'p': { w: 32, h: 72, et: '½ l' }, 'c': { w: 34, h: 44, et: '¼ l' } };
  function dzbanek(N) { var s = Math.cbrt(N / 2); return { w: Math.round(62 * s), h: Math.round(106 * s), et: N + ' l', dz: true }; }
  M.naczynia = function (o) {
    var out = [], x = 14, wymiary = o.lista.map(function (n) { return n.charAt(0) === 'd' ? dzbanek(+n.slice(2)) : NACZ[n]; });
    var DOL = 18 + Math.max.apply(null, wymiary.map(function (d) { return d.h; }));
    o.lista.forEach(function (n, i) {
      var d = wymiary[i], pusta = o.puste && !d.dz;
      if (o.zazn && o.zazn.indexOf(i) >= 0) out.push('<rect x="' + (x - 6) + '" y="' + (DOL - d.h - 8) + '" width="' + (d.w + 12) + '" height="' + (d.h + 36) + '" rx="8" fill="#fff4c2" stroke="' + ZOLTY + '" stroke-width="3"/>');
      var y = DOL - d.h;
      if (d.dz) {
        var u = Math.round(d.h * 0.2), uch = d.h * 0.42;
        out.push('<path d="M' + (x + d.w - 16) + ' ' + (y + u) + ' q' + Math.round(d.w * 0.3) + ' 6 4 ' + Math.round(uch) + '" fill="none" stroke="#5c7fa8" stroke-width="7"/>');
        out.push('<path d="M' + x + ' ' + y + ' h' + (d.w - 14) + ' l-4 ' + d.h + ' h-' + (d.w - 22) + ' Z" fill="#e8f1fb" stroke="#5c7fa8" stroke-width="2"/>');
        out.push('<path d="M' + (x + 2) + ' ' + (y + u) + ' h' + (d.w - 18) + ' l-3 ' + (d.h - u) + ' h-' + (d.w - 22) + ' Z" fill="#7fb7ea"/>');
      } else if (n === 'c') {
        out.push('<path d="M' + x + ' ' + y + ' h' + d.w + ' l-4 ' + d.h + ' h-' + (d.w - 8) + ' Z" fill="#e8f1fb" stroke="#5c7fa8" stroke-width="2"/>');
        if (!pusta) out.push('<path d="M' + (x + 2) + ' ' + (y + 10) + ' h' + (d.w - 4) + ' l-3 ' + (d.h - 10) + ' h-' + (d.w - 10) + ' Z" fill="#7fb7ea"/>');
      } else {
        var sz = d.w * 0.36, sx = x + (d.w - sz) / 2;
        out.push('<rect x="' + sx + '" y="' + y + '" width="' + sz + '" height="9" rx="2" fill="#2b59c3"/>');
        out.push('<path d="M' + sx + ' ' + (y + 9) + ' v8 q-' + (d.w - sz) / 2 + ' 6 -' + (d.w - sz) / 2 + ' 22 v' + (d.h - 39) + ' q0 8 8 8 h' + (d.w - 16) + ' q8 0 8 -8 v-' + (d.h - 39) + ' q0 -16 -' + (d.w - sz) / 2 + ' -22 v-8 Z" fill="' + (pusta ? '#fbfdff' : '#e8f1fb') + '" stroke="#5c7fa8" stroke-width="2"/>');
        if (!pusta) out.push('<rect x="' + (x + 2) + '" y="' + (y + 32) + '" width="' + (d.w - 4) + '" height="' + (d.h - 34) + '" rx="6" fill="#7fb7ea"/>');
      }
      out.push(txt(x + d.w / 2 - (d.dz ? 6 : 0), DOL + 22, d.et, { size: d.dz ? 18 : 16 }));
      x += d.w + 16 + (d.dz ? Math.round(d.w * 0.15) : 0);
    });
    return { svg: out.join(''), w: Math.max(x, 120), h: DOL + 30 };
  };

  // Pasek do zamiany jednostek: o: { seg: [{ et, pod, w }] }
  M.pasek = function (o) {
    var out = [], x = 10, kol = ['#cfe0fb', '#fde2c4'];
    o.seg.forEach(function (s, i) {
      var w = s.w || 110;
      out.push('<rect x="' + x + '" y="10" width="' + w + '" height="44" rx="6" fill="' + (s.kolor || kol[i % 2]) + '" stroke="#5c6677" stroke-width="1.5"/>');
      out.push(txt(x + w / 2, 39, s.et, { size: 20 }));
      if (s.pod) out.push(txt(x + w / 2, 80, s.pod, { size: 18, fill: NIEB }));
      x += w + 4;
    });
    return { svg: out.join(''), w: x + 8, h: 92 };
  };

  if (window.PodpRysuj) {
    PodpRysuj.dodaj('tm-linijka', function (s) { return M.linijka(s); });
    PodpRysuj.dodaj('tm-waga', function (s) { return M.waga(s); });
    PodpRysuj.dodaj('tm-naczynia', function (s) { return M.naczynia(s); });
    PodpRysuj.dodaj('tm-pasek', function (s) { return M.pasek(s); });
  }

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }

  var PRZEDMIOTY = [['ołówek', 'Jak długi jest ołówek?', '#f2b630'], ['kredka', 'Jak długa jest kredka?', '#e04b4b'],
    ['kredka', 'Jak długa jest kredka?', '#3a7bd5'], ['kredka', 'Jak długa jest kredka?', '#2e9d5b'], ['ołówek', 'Jak długi jest ołówek?', '#8a4fd0']];
  var RZECZY = {
    1: [['🍉', 'arbuz'], ['🎃', 'dynia'], ['🐶', 'piesek'], ['🎒', 'plecak'], ['🍍', 'ananas']],
    2: [['🍉', 'arbuz'], ['🎃', 'dynia'], ['🐱', 'kotek'], ['🍍', 'ananas'], ['🎂', 'tort']],
    3: [['🍎', 'jabłko'], ['🍌', 'banan'], ['🧀', 'ser'], ['🍐', 'gruszka'], ['🥕', 'marchewka']]
  };
  // „Co jest cięższe?” – rzeczy z przybliżoną masą w gramach (para zawsze różni się co najmniej 2 razy, więc waga zgadza się z życiem)
  var CIEZAR = [['🍉', 'arbuz', 5000], ['🎃', 'dynia', 4000], ['🍍', 'ananas', 1500], ['🎂', 'tort', 2000], ['🎒', 'plecak', 3000],
    ['🐶', 'piesek', 8000], ['🍎', 'jabłko', 200], ['🍌', 'banan', 150], ['🥕', 'marchewka', 100], ['🧀', 'ser', 500],
    ['🍐', 'gruszka', 180], ['🍓', 'truskawka', 20], ['🥥', 'kokos', 700], ['🍋', 'cytryna', 120], ['📕', 'książka', 600]];
  M.CIEZAR = CIEZAR;
  var ZNAKI = ['<', '=', '>'];
  // zestawy odważników (w gramach) na poziomach
  var ODW = { 1: [5000, 2000, 1000], 2: [2000, 1000, 500, 200, 100], 3: [500, 200, 100, 50, 20, 10, 5, 2, 1] };

  // rozkład masy na odważniki (zachłannie; każdy zestaw ma 1 i 2 jednostki, więc zawsze się da)
  function naOdwazniki(g, zest) {
    var l = [];
    zest.forEach(function (v) { while (g >= v) { l.push(v); g -= v; } });
    return l;
  }

  var GEN = {
    'miary-linijka': function (u) {
      var p = los(PRZEDMIOTY), od = 0, dl;
      if (u.poziom === 1) dl = 10 * li(3, 12);
      else if (u.poziom === 2) { od = 10 * li(1, 5); dl = 10 * li(3, 15 - od / 10); }
      else { do { dl = li(31, 135); } while (dl % 10 === 0); }
      var pola = u.poziom === 3 ? [{ odp: Math.floor(dl / 10) }, { odp: dl % 10 }] : [{ odp: dl / 10 }];
      var mowa = p[1] + (u.poziom === 2 ? ' Uwaga: nie zaczyna się przy zerze.' : u.poziom === 3 ? ' Podaj centymetry i milimetry.' : ' Odczytaj na linijce.');
      return zadanie('miary-linijka', 'ml:' + od + ':' + dl, p[1], mowa, pola, { przedmiot: p[0], kolor: p[2], od: od, dl: dl, mmy: u.poziom === 3 });
    },
    'miary-waga': function (u) {
      var r = los(RZECZY[u.poziom]), g, odw;
      if (u.poziom === 1) g = 1000 * li(2, 12);
      else if (u.poziom === 2) { do { g = 100 * li(11, 59); } while (g % 1000 === 0); }
      else { do { g = li(105, 995); } while (g % 10 === 0 && Util.random() < 0.7); }
      odw = naOdwazniki(g, ODW[u.poziom]);
      if (odw.length > 6) return GEN['miary-waga'](u);
      var pola, pyt;
      if (u.poziom === 1) { pola = [{ odp: g / 1000 }]; pyt = 'Ile kilogramów waży ' + r[1] + '?'; }
      else if (u.poziom === 2) { pola = [{ odp: Math.floor(g / 1000) }, { odp: (g % 1000) / 10 }]; pyt = 'Ile waży ' + r[1] + '?'; }
      else { pola = [{ odp: Math.floor(g / 10) }, { odp: g % 10 }]; pyt = 'Ile waży ' + r[1] + '?'; }
      return zadanie('miary-waga', 'mw:' + r[1] + ':' + g, pyt, pyt + ' Waga jest w równowadze. Dodaj odważniki.', pola,
        { rzecz: r[0], nazwa: r[1], g: g, odw: odw, jedn: u.poziom === 1 ? ['kg'] : u.poziom === 2 ? ['kg', 'dag'] : ['dag', 'g'] });
    },
    // Co jest cięższe? (prośba rodzica 06.12) – 'szalki': dwie rzeczy na wadze, cięższa szalka wyraźnie niżej, wybór rzeczy
    //   (czasem pytanie o lżejszą – trzeba uważnie przeczytać); 'znak': porównaj masy znakiem <, =, > (poz. 2–3 w różnych jednostkach).
    'miary-ciezsze': function (u) {
      if (Util.random() < (u.poziom === 1 ? 0.6 : 0.4)) {
        var a, b;
        do { a = los(CIEZAR); b = los(CIEZAR); } while (Math.max(a[2], b[2]) < 2 * Math.min(a[2], b[2]));
        var lzej = Util.random() < 0.35, ciezLewa = a[2] > b[2], odp = (ciezLewa !== lzej) ? 0 : 1;
        var pyt = lzej ? 'Co jest lżejsze?' : 'Co jest cięższe?';
        return zadanie('miary-ciezsze', 'mc:' + a[1] + ':' + b[1] + ':' + (lzej ? 'l' : 'c'), pyt,
          'Popatrz na wagę. ' + pyt.slice(0, -1) + ': ' + a[1] + ' czy ' + b[1] + '?', [{ odp: odp }],
          { wariant: 'szalki', lewa: a, prawa: b, przechyl: ciezLewa ? -1 : 1, lzej: lzej, opcje: [a[0] + ' ' + a[1], b[0] + ' ' + b[1]] });
      }
      var A, B, jA, jB, mn, tA, tB;   // A, B – w mniejszej jednostce
      if (u.poziom === 1) {
        A = li(1, 20); B = Util.random() < 0.15 ? A : li(1, 20);
        tA = A + ' kg'; tB = B + ' kg'; jA = jB = 'kg'; mn = 1;
      } else {
        var D = u.poziom === 2 ? 'kg' : 'dag', m = u.poziom === 2 ? 'dag' : 'g';
        mn = u.poziom === 2 ? 100 : 10;
        var gora = u.poziom === 2 ? 3 * mn : 5 * mn, r = Util.random();
        A = li(mn + 1, gora - 1);
        if (r < 0.2) { A = mn * li(1, 3); B = A; }                                      // 1 kg = 100 dag
        else if (r < 0.5) B = u.poziom === 2 ? (A % mn < 30 ? (A % mn) * 10 : A % mn) || 50 : A % mn + 10 * li(0, 4) || 25;  // pułapka: 1 kg 5 dag ? 50 dag
        else B = li(Math.floor(mn / 2), gora);
        if (B === A && r >= 0.2) B = A + 1;
        tA = M.dwie(Math.floor(A / mn), D, A % mn, m); tB = B + ' ' + m; jA = D; jB = m;
      }
      if (Util.random() < 0.5) { var x = A; A = B; B = x; x = tA; tA = tB; tB = x; }
      return zadanie('miary-ciezsze', 'mcz:' + tA + ':' + tB, 'Wstaw znak: <, = albo >.', 'Porównaj: ' + tA + ' i ' + tB + '. Wybierz znak: mniejsze, równe albo większe.',
        [{ odp: A < B ? 0 : A === B ? 1 : 2 }], { wariant: 'znak', a: A, b: B, lewaT: tA, prawaT: tB, mn: mn, opcje: ZNAKI });
    },
    'miary-pojemnosc': function (u) {
      var lista = [], suma, ile;
      if (Util.random() < 0.5) {
        // ile litrów razem (zawsze całe litry)
        var typy = u.poziom === 1 ? ['2', '1'] : u.poziom === 2 ? ['1', 'p'] : ['1', 'p', 'c'];
        var cw = u.poziom === 1 ? { '2': 2, '1': 1 } : { '1': 4, 'p': 2, 'c': 1 };   // poziom 1: w litrach, wyżej: w ćwiartkach litra
        do {
          lista = []; suma = 0;
          var n = li(3, u.poziom === 3 ? 7 : 6);
          for (var i = 0; i < n; i++) { var x = los(typy); lista.push(x); suma += cw[x]; }
        } while ((u.poziom > 1 && suma % 4) || suma === 0 || (u.poziom === 1 ? suma > 12 : suma > 40) || lista.every(function (v) { return v === lista[0]; }));
        var porz = { '2': 0, '1': 1, 'p': 2, 'c': 3 };
        lista.sort(function (a, b) { return porz[a] - porz[b]; });
        var litry = u.poziom === 1 ? suma : suma / 4;
        return zadanie('miary-pojemnosc', 'mpr:' + lista.join(''), 'Ile litrów wody jest razem?',
          'Ile litrów wody jest razem we wszystkich ' + (lista.indexOf('c') >= 0 ? 'naczyniach' : 'butelkach') + '?' + (u.poziom > 1 ? ' Pół litra i pół litra to jeden litr.' : ''),
          [{ odp: litry }], { wariant: 'razem', lista: lista });
      }
      // ile naczyń napełnisz z dzbanka
      var N, w, co, coMowa, typ;
      if (u.poziom === 1) { N = 2 * li(2, 6); w = 2; typ = '2'; co = 'butelek po 2 l'; coMowa = 'butelek po 2 litry'; ile = N / 2; }
      else if (u.poziom === 2) { N = li(2, 8); typ = 'p'; co = 'butelek po ½ l'; coMowa = 'butelek po pół litra'; ile = 2 * N; }
      else if (Util.random() < 0.5) { N = li(2, 6); typ = 'c'; co = 'szklanek po ¼ l'; coMowa = 'szklanek po ćwierć litra'; ile = 4 * N; }
      else { N = li(5, 12); typ = 'p'; co = 'butelek po ½ l'; coMowa = 'butelek po pół litra'; ile = 2 * N; }
      return zadanie('miary-pojemnosc', 'mpi:' + N + ':' + typ, 'W dzbanku jest ' + N + ' l wody. Ile ' + co + ' napełnisz?',
        'W dzbanku jest ' + M.mowa(N, 'l') + ' wody. Ile ' + coMowa + ' napełnisz?', [{ odp: ile }], { wariant: 'ile', N: N, nacz: typ, co: co });
    },
    'miary-zamiana': function (u) {
      var pary = u.poziom === 3 ? [['cm', 'mm', 10], ['dag', 'g', 10], ['m', 'cm', 100], ['kg', 'dag', 100]] : [['m', 'cm', 100], ['kg', 'dag', 100]];
      var p = los(u.poziom === 3 && Util.random() < 0.7 ? pary.slice(0, 2) : pary), D = p[0], m = p[1], mn = p[2], a, b, A;
      if (u.poziom === 1) {
        a = li(1, 9);
        if (Util.random() < 0.6) return zadanie('miary-zamiana', 'mz:' + D + a, 'Ile to ' + FORMY[m][2] + '?', 'Ile to ' + FORMY[m][2] + ': ' + M.mowa(a, D) + '?', [{ odp: a * mn }], { wariant: 'na-male', D: D, m: m, mn: mn, a: a, b: 0 });
        return zadanie('miary-zamiana', 'mzw:' + D + a, 'Ile to ' + FORMY[D][2] + '?', 'Ile to ' + FORMY[D][2] + ': ' + M.mowa(a * mn, m) + '?', [{ odp: a }], { wariant: 'na-duze1', D: D, m: m, mn: mn, A: a * mn });
      }
      a = li(1, 9); b = li(1, mn - 1);
      if (mn === 100 && Util.random() < 0.5) b = 10 * li(1, 9);
      A = a * mn + b;
      if (Util.random() < 0.5) return zadanie('miary-zamiana', 'mz:' + D + a + ':' + b, 'Zamień na ' + FORMY[m][1] + '.', 'Zamień na ' + FORMY[m][1] + ': ' + M.dwieMowa(a, D, b, m) + '.', [{ odp: A }], { wariant: 'na-male', D: D, m: m, mn: mn, a: a, b: b });
      return zadanie('miary-zamiana', 'mzd:' + D + A, 'Zamień na ' + FORMY[D][1] + ' i ' + FORMY[m][1] + '.', 'Zamień ' + M.mowa(A, m) + ' na ' + FORMY[D][1] + ' i ' + FORMY[m][1] + '.', [{ odp: a }, { odp: b }], { wariant: 'na-duze', D: D, m: m, mn: mn, A: A });
    }
  };
  M.GEN = GEN;

  // ------------------------------------------------------------------ karta

  function okienka(t, i, jedn) {
    var w = el('div', { class: 'tm-odp-kwota' });
    jedn.forEach(function (j, n) {
      w.appendChild(T.pole(t, i, n, { dl: 3, aria: FORMY[j][2] }));
      w.appendChild(el('span', { class: 'tm-jedn', text: j }));
    });
    return w;
  }
  function rys(r, klasa, et) { return el('div', { class: 'tm-miara-rys ' + klasa, html: owin(r, 'tm-miara-svg', et) }); }
  function linijkaZadania(t) { return { cm: t.mmy ? 14 : 15, od: t.od, dl: t.dl, kolor: t.kolor }; }

  var KARTY = {
    'miary-linijka': function (t, i, k) {
      k.appendChild(rys(M.linijka(linijkaZadania(t)), 'tm-linijka', 'linijka i ' + t.przedmiot));
      k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Długość:' }), okienka(t, i, t.mmy ? ['cm', 'mm'] : ['cm'])]));
    },
    'miary-waga': function (t, i, k) {
      k.appendChild(rys(M.waga({ rzecz: t.rzecz, odw: t.odw }), 'tm-waga', 'waga: ' + t.nazwa + ' i odważniki'));
      k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: T.wielka(t.nazwa) + ' waży:' }), okienka(t, i, t.jedn)]));
      if (t.jedn[1]) k.appendChild(el('p', { class: 'tm-przypomnienie', text: t.jedn[1] === 'dag' ? '1 kg = 100 dag' : '1 dag = 10 g' }));
    },
    'miary-ciezsze': function (t, i, k) {
      if (t.wariant === 'szalki') {
        k.appendChild(rys(M.waga({ rzecz: t.lewa[0], rzecz2: t.prawa[0], przechyl: t.przechyl }), 'tm-waga', 'waga: ' + t.lewa[1] + ' i ' + t.prawa[1]));
        k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-rzecz'));
      } else {
        k.appendChild(el('div', { class: 'tm-rownanie tm-ty-por' }, [el('span', { class: 'tm-kwota', text: t.lewaT }), el('span', { class: 'tm-ty-luka', text: '?' }), el('span', { class: 'tm-kwota', text: t.prawaT })]));
        k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-znak'));
        if (t.mn > 1) k.appendChild(el('p', { class: 'tm-przypomnienie', text: t.mn === 100 ? '1 kg = 100 dag' : '1 dag = 10 g' }));
      }
    },
    'miary-pojemnosc': function (t, i, k) {
      if (t.wariant === 'razem') {
        k.appendChild(rys(M.naczynia({ lista: t.lista }), 'tm-naczynia', 'butelki z wodą'));
        k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Razem:' }), okienka(t, i, ['l'])]));
      } else {
        k.appendChild(rys(M.naczynia({ lista: ['d:' + t.N, t.nacz, t.nacz], puste: true }), 'tm-naczynia', 'dzbanek z wodą i puste ' + (t.nacz === 'c' ? 'szklanki' : 'butelki')));
        var w = el('div', { class: 'tm-odp-kwota' }, [T.pole(t, i, 0, { dl: 2, aria: 'ile' }), el('span', { class: 'tm-jedn', text: t.co.split(' ')[0] })]);
        k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Napełnię:' }), w]));
      }
    },
    'miary-zamiana': function (t, i, k) {
      var w = el('div', { class: 'tm-rownanie' });
      if (t.wariant === 'na-male') {
        w.appendChild(el('span', { class: 'tm-kwota', text: M.dwie(t.a, t.D, t.b, t.m) }));
        w.appendChild(el('span', { class: 'znak', text: '=' }));
        w.appendChild(okienka(t, i, [t.m]));
      } else if (t.wariant === 'na-duze1') {
        w.appendChild(el('span', { class: 'tm-kwota', text: t.A + ' ' + t.m }));
        w.appendChild(el('span', { class: 'znak', text: '=' }));
        w.appendChild(okienka(t, i, [t.D]));
      } else {
        w.appendChild(el('span', { class: 'tm-kwota', text: t.A + ' ' + t.m }));
        w.appendChild(el('span', { class: 'znak', text: '=' }));
        w.appendChild(okienka(t, i, [t.D, t.m]));
      }
      k.appendChild(w);
      k.appendChild(el('p', { class: 'tm-przypomnienie', text: '1 ' + t.D + ' = ' + t.mn + ' ' + t.m }));
    }
  };

  // ------------------------------------------------------------------ podpowiedzi

  var krok = T.krok;
  function lin(t, zn) { var o = linijkaZadania(t); o.typ = 'tm-linijka'; o.znaczniki = zn; return o; }

  var PODP = {
    'miary-linijka': function (t) {
      var k = [], kon = t.od + t.dl, cmK = Math.floor(kon / 10);
      if (t.od === 0 && !t.mmy) {
        k.push(krok('Sprawdź początek: ' + t.przedmiot + ' zaczyna się przy zerze.', lin(t, [{ mm: 0, et: '0', kolor: ZIEL }])));
        k.push(krok('Zobacz, przy której liczbie jest koniec. Ta liczba to długość w centymetrach.', lin(t, [{ mm: 0, et: '0', kolor: ZIEL }, { mm: kon, et: '?', kolor: NIEB }]), ['długość = ? cm']));
        return { metoda: { id: 'tm-miary-linijka', nazwa: 'Mierzymy linijką od zera' }, kroki: k, zadanie: 'Długość: ? cm' };
      }
      if (!t.mmy) {
        k.push(krok(T.wielka(t.przedmiot) + ' nie zaczyna się przy zerze, tylko przy ' + t.od / 10 + '.', lin(t, [{ mm: t.od, et: String(t.od / 10), kolor: ZIEL }])));
        k.push(krok('Koniec jest przy ' + kon / 10 + '. Długość to różnica: koniec minus początek.', lin(t, [{ mm: t.od, et: String(t.od / 10), kolor: ZIEL }, { mm: kon, et: String(kon / 10), kolor: NIEB }]), [kon / 10 + ' − ' + t.od / 10 + ' = ? cm']));
        k.push(krok('Możesz też policzyć duże kreski od początku do końca – każdy skok to 1 cm.', lin(t, [{ mm: t.od, et: String(t.od / 10), kolor: ZIEL }, { mm: kon, et: String(kon / 10), kolor: NIEB }]), [kon / 10 + ' − ' + t.od / 10 + ' = ? cm']));
        return { metoda: { id: 'tm-miary-linijka2', nazwa: 'Długość = koniec − początek' }, kroki: k, zadanie: kon / 10 + ' − ' + t.od / 10 + ' = ? cm' };
      }
      k.push(krok('1 cm to 10 małych kresek – milimetrów. Najpierw policz pełne centymetry.', lin(t, [{ mm: 0, et: '0', kolor: ZIEL }, { mm: cmK * 10, et: '?', kolor: NIEB }]), ['1 cm = 10 mm']));
      k.push(krok('Koniec jest za liczbą ' + cmK + '. Policz małe kreski od ' + cmK + ' do końca – tyle jest milimetrów.', lin(t, [{ mm: cmK * 10, et: String(cmK), kolor: NIEB }, { mm: kon, et: '? mm', kolor: ZOLTY }]), ['1 cm = 10 mm', 'długość = ' + cmK + ' cm ? mm']));
      k.push(krok('Wpisz centymetry w pierwsze okienko, milimetry w drugie.', lin(t, []), k[1].zapis));
      return { metoda: { id: 'tm-miary-mm', nazwa: 'Centymetry i milimetry' }, kroki: k, zadanie: 'Długość: ? cm ? mm' };
    },
    'miary-waga': function (t) {
      var sc = function (z) { return { typ: 'tm-waga', rzecz: t.rzecz, odw: t.odw, zazn: z }; };
      var j = t.jedn, k = [krok('Waga jest w równowadze: ' + t.nazwa + ' waży tyle, ile wszystkie odważniki razem.', sc([]))];
      var duze = [], male = [], dI = [], mI = [];
      t.odw.forEach(function (g, i) {
        var d = j[0] === 'kg' ? g >= 1000 : g >= 10;
        if (d) { duze.push(j[0] === 'kg' ? g / 1000 : g / 10); dI.push(i); } else { male.push(j[1] === 'dag' ? g / 10 : g); mI.push(i); }
      });
      if (duze.length) k.push(krok('Dodaj odważniki w ' + FORMY[j[0]][0] + 'ach (' + j[0] + ').', sc(dI), [duze.join(' + ') + ' = ? ' + j[0]]));
      if (j[1] && male.length) k.push(krok('Teraz odważniki w ' + FORMY[j[1]][0] + 'ach (' + j[1] + ').', sc(mI), (k[k.length - 1].zapis || []).concat([male.join(' + ') + ' = ? ' + j[1]])));
      k.push(krok('Wpisz wynik' + (j[1] ? ': ' + j[0] + ' w pierwsze okienko, ' + j[1] + ' w drugie.' : '.'), sc([]), k[k.length - 1].zapis));
      return { metoda: { id: 'tm-miary-waga', nazwa: 'Waga w równowadze – dodajemy odważniki' }, kroki: k, zadanie: T.wielka(t.nazwa) + ' = ? ' + j.join(' ? ') };
    },
    'miary-ciezsze': function (t) {
      if (t.wariant === 'szalki') {
        var sc = { typ: 'tm-waga', rzecz: t.lewa[0], rzecz2: t.prawa[0], przechyl: t.przechyl };
        return { metoda: { id: 'tm-miary-ciezsze', nazwa: 'Cięższe ciągnie szalkę w dół' }, kroki: [
          krok('Cięższa rzecz ciągnie swoją szalkę w dół. Lżejsza zostaje wyżej.', sc),
          krok('Sprawdź, która szalka jest niżej, a która wyżej. Przeczytaj jeszcze raz pytanie: pytamy o ' + (t.lzej ? 'LŻEJSZE' : 'CIĘŻSZE') + '.', sc, [t.lzej ? 'lżejsze = wyżej' : 'cięższe = niżej']),
          krok('Dotknij tej rzeczy.', sc)
        ], zadanie: t.polecenie };
      }
      var k = [], zap = [t.lewaT + ' ? ' + t.prawaT];
      var m = t.mn === 100 ? 'dag' : t.mn === 10 ? 'g' : 'kg', D = t.mn === 100 ? 'kg' : 'dag';
      var pod = function (s, v) { return t.mn > 1 ? (s.indexOf(' ' + D) >= 0 ? '? ' + m : v + ' ' + m) : ''; };
      var pas = function (zPod) { return { typ: 'tm-pasek', seg: [{ et: t.lewaT, pod: zPod ? pod(t.lewaT, t.a) : '', w: 140 }, { et: '?', w: 44, kolor: '#fff4c2' }, { et: t.prawaT, pod: zPod ? pod(t.prawaT, t.b) : '', w: 140 }] }; };
      if (t.mn > 1) {
        k.push(krok('Masy są zapisane w różnych jednostkach. Zamień obie na ' + FORMY[m][1] + ' – wtedy łatwo je porównać.', pas(false), zap.concat(['1 ' + D + ' = ' + t.mn + ' ' + m])));
        k.push(krok('Pamiętaj: 1 ' + D + ' = ' + t.mn + ' ' + m + '. Nie porównuj samych cyfr!', pas(true), zap.concat(['1 ' + D + ' = ' + t.mn + ' ' + m])));
      } else k.push(krok('Obie masy są w kilogramach – porównaj same liczby.', pas(false), zap));
      k.push(krok('Dziobek znaku pokazuje mniejszą liczbę: 3 < 5, 5 > 3. Gdy są równe, wstaw =.', pas(true), zap));
      return { metoda: { id: 'tm-miary-znak', nazwa: 'Porównujemy masy' }, kroki: k, zadanie: t.lewaT + ' ? ' + t.prawaT };
    },
    'miary-pojemnosc': function (t) {
      var k = [];
      if (t.wariant === 'razem') {
        var sc = function (z) { return { typ: 'tm-naczynia', lista: t.lista, zazn: z }; }, ile = function (x) { return t.lista.filter(function (v) { return v === x; }).length; };
        var idx = function (x) { return t.lista.map(function (v, i) { return v === x ? i : -1; }).filter(function (i) { return i >= 0; }); };
        var zap = [], litry = function (cw) { return (Math.floor(cw / 4) || (cw % 4 ? '' : 0)) + ['', '¼', '½', '¾'][cw % 4] + ' l'; };   // ćwiartki litra → „1½ l”
        if (ile('2')) { zap.push(ile('2') + ' × 2 l = ' + 2 * ile('2') + ' l'); k.push(krok('Duże butelki mają po 2 l.', sc(idx('2')), zap.slice())); }
        if (ile('1')) { zap.push(ile('1') + ' × 1 l = ' + ile('1') + ' l'); k.push(krok('Butelki 1 l – policz je.', sc(idx('1')), zap.slice())); }
        if (ile('p')) { zap.push(ile('p') + ' × ½ l = ' + litry(2 * ile('p'))); k.push(krok(ile('p') === 1 ? 'Jedna butelka ma ½ l, czyli pół litra.' : 'Dwie butelki po ½ l to razem 1 l. Połącz je w pary.' + (ile('p') % 2 ? ' Zostanie jedna – pół litra.' : ''), sc(idx('p')), zap.slice())); }
        if (ile('c')) { zap.push(ile('c') + ' × ¼ l = ' + litry(ile('c'))); k.push(krok(ile('c') < 4 ? 'Dwie szklanki po ¼ l to razem pół litra.' : 'Cztery szklanki po ¼ l to razem 1 l, a dwie – pół litra.', sc(idx('c')), zap.slice())); }
        k.push(krok('Dodaj wszystkie litry.', sc([]), zap.map(function (z) { return z.replace(/ = .*/, ''); }).concat(['razem = ? l'])));
        return { metoda: { id: 'tm-miary-litry', nazwa: 'Dodajemy litry' }, kroki: k, zadanie: 'Razem: ? l' };
      }
      var naL = t.nacz === '2' ? '½' : t.nacz === 'p' ? 2 : 4, nz = NACZ[t.nacz].et;
      var lista1 = t.nacz === '2' ? ['d:2', '2'] : ['1'].concat(t.nacz === 'p' ? ['p', 'p'] : ['c', 'c', 'c', 'c']);
      if (t.nacz === '2') {
        k.push(krok('Jedna butelka mieści 2 l. Ile razy 2 l zmieści się w ' + t.N + ' l?', { typ: 'tm-naczynia', lista: lista1 }, [t.N + ' : 2 = ?']));
        k.push(krok('Licz po 2: 2, 4, 6… aż dojdziesz do ' + t.N + '. Ile było skoków?', { typ: 'tm-naczynia', lista: ['d:' + t.N, '2', '2'], puste: true }, [t.N + ' : 2 = ?']));
      } else {
        k.push(krok('Z 1 l napełnisz ' + naL + ' ' + (t.nacz === 'p' ? 'butelki' : 'szklanki') + ' po ' + nz + '.', { typ: 'tm-naczynia', lista: lista1, zazn: [0] }, ['1 l = ' + naL + ' × ' + nz]));
        k.push(krok('W dzbanku jest ' + t.N + ' l, czyli ' + t.N + ' razy więcej.', { typ: 'tm-naczynia', lista: ['d:' + t.N, t.nacz, t.nacz], puste: true }, ['1 l = ' + naL + ' × ' + nz, t.N + ' × ' + naL + ' = ?']));
      }
      k.push(krok('Wpisz, ile napełnisz.', null, k[k.length - 1].zapis));
      return { metoda: { id: 'tm-miary-nalewanie', nazwa: 'Ile razy się zmieści?' }, kroki: k, zadanie: 'Ile ' + t.co + '?' };
    },
    'miary-zamiana': function (t) {
      var k = [], D = t.D, m = t.m, mn = t.mn, seg = function (ile, reszta, maks) {
        var s = [], n = Math.min(ile, maks || ile); for (var i = 0; i < n; i++) s.push({ et: '1 ' + D, pod: mn + ' ' + m });
        if (ile > n) s.push({ et: '…', w: 44, kolor: '#fff' });   // nie wszystkie się zmieściły
        if (reszta) s.push({ et: reszta + ' ' + m, w: 80, kolor: '#fff4c2' });
        return { typ: 'tm-pasek', seg: s };
      };
      k.push(krok('Zapamiętaj: 1 ' + D + ' to ' + mn + ' ' + m + '.', seg(1), ['1 ' + D + ' = ' + mn + ' ' + m]));
      if (t.wariant === 'na-male') {
        k.push(krok(t.a + ' ' + D + ' to ' + t.a + (t.a === 1 ? ' raz' : ' razy') + ' po ' + mn + ' ' + m + '.', seg(t.a, '', 5), ['1 ' + D + ' = ' + mn + ' ' + m, t.a + ' × ' + mn + ' = ? ' + m]));
        if (t.b) k.push(krok('Do tego dodaj jeszcze ' + t.b + ' ' + m + '.', seg(t.a, t.b, 4), ['1 ' + D + ' = ' + mn + ' ' + m, t.a + ' × ' + mn + ' = ' + t.a * mn + ' ' + m, t.a * mn + ' + ' + t.b + ' = ? ' + m]));
        return { metoda: { id: 'tm-miary-na-male', nazwa: 'Zamieniamy na mniejsze jednostki' }, kroki: k, zadanie: M.dwie(t.a, D, t.b, m) + ' = ? ' + m };
      }
      var a = Math.floor(t.A / mn), b = t.A % mn;
      k.push(krok('Sprawdź, ile razy ' + mn + ' mieści się w ' + t.A + ' – tyle jest ' + FORMY[D][2] + '.', seg(a, '', 5), ['1 ' + D + ' = ' + mn + ' ' + m, t.A + ' ' + m + ' = ? ' + D + (t.wariant === 'na-duze' ? ' …' : '')]));
      if (t.wariant === 'na-duze') k.push(krok('To, co zostanie (mniej niż ' + mn + '), to ' + FORMY[m][1] + '.', seg(a, b ? '?' : '', 4), ['1 ' + D + ' = ' + mn + ' ' + m, t.A + ' ' + m + ' = ? ' + D + ' ? ' + m]));
      return { metoda: { id: 'tm-miary-na-duze', nazwa: 'Zamieniamy na większe jednostki' }, kroki: k, zadanie: t.A + ' ' + m + ' = ? ' + D + (t.wariant === 'na-duze' ? ' ? ' + m : '') };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'miary', nazwa: 'Miary', krotko: 'zadań z miarami', ikona: '📏',
    pytanieRodzaje: 'Co mierzymy?', pytaniePoziom: 'Jakie jednostki?',
    drobny: '1 m = 100 cm, 1 cm = 10 mm, 1 kg = 100 dag, 1 dag = 10 g. Punkt za każde zadanie (pół – z podpowiedzią). Wynik i czas zapisują się w historii.',
    rodzaje: {
      'miary-linijka': { ikona: '📏', nazwa: 'Linijka', opis: 'Długość to koniec minus początek.', opisFormularz: 'jak długi jest ołówek? odczytaj na linijce' },
      'miary-waga': { ikona: '⚖️', nazwa: 'Waga', opis: 'Waga w równowadze: dodaj odważniki.', opisFormularz: 'ile waży arbuz? dodaj odważniki na wadze' },
      'miary-ciezsze': { ikona: '🎃', nazwa: 'Co jest cięższe?', opis: 'Cięższe ciągnie szalkę w dół; masy porównuj w tych samych jednostkach.', opisFormularz: 'co jest cięższe na wadze? wstaw znak: 1 kg 5 dag ? 50 dag' },
      'miary-pojemnosc': { ikona: '💧', nazwa: 'Litry', opis: 'Dwa razy pół litra to litr.', opisFormularz: 'ile litrów wody razem? ile butelek napełnisz?' },
      'miary-zamiana': { ikona: '🔄', nazwa: 'Zamiana jednostek', opis: '1 m = 100 cm, 1 kg = 100 dag.', opisFormularz: '3 m 40 cm = ? cm; 250 cm = ? m ? cm' }
    },
    poziomy: {
      1: { nazwa: 'Centymetry, kilogramy, litry', opis: 'całe jednostki' },
      2: { nazwa: 'Metry i centymetry', opis: 'kg i dag, pół litra' },
      3: { nazwa: 'Milimetry i gramy', opis: 'cm i mm, dag i g, ćwierć litra' }
    },
    domyslne: { rodzaje: ['miary-linijka', 'miary-waga', 'miary-pojemnosc'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    // znak w luce (co jest cięższe – wariant „znak”): wybrany przez dziecko; na kopii do druku pole jest puste – „?”
    odswiez: function (k, t) {
      var l = k.querySelector('.tm-ty-luka'), p = t.pola[0];
      if (l && t.rodzaj === 'miary-ciezsze') l.textContent = p.dobre ? ZNAKI[p.odp] : p.w != null ? ZNAKI[p.w] : '?';
    },
    klucz: function (k, t) { var l = k.querySelector('.tm-ty-luka'); if (l && t.rodzaj === 'miary-ciezsze') l.textContent = ZNAKI[t.pola[0].odp]; },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      var o = t.pola.map(function (p) { return p.odp; });
      if (t.rodzaj === 'miary-ciezsze') return t.wariant === 'znak' ? t.lewaT + ' ' + ZNAKI[o[0]] + ' ' + t.prawaT : t.opcje[o[0]];
      if (t.rodzaj === 'miary-linijka') return t.mmy ? M.dwie(o[0], 'cm', o[1], 'mm') : o[0] + ' cm';
      if (t.rodzaj === 'miary-waga') return t.jedn.length === 2 ? M.dwie(o[0], t.jedn[0], o[1], t.jedn[1]) : o[0] + ' kg';
      if (t.rodzaj === 'miary-pojemnosc') return t.wariant === 'razem' ? o[0] + ' l' : String(o[0]);
      return t.wariant === 'na-male' ? o[0] + ' ' + t.m : t.wariant === 'na-duze1' ? o[0] + ' ' + t.D : M.dwie(o[0], t.D, o[1], t.m);
    },
    instrukcja: function (lista) {
      var dwa = lista.some(function (t) { return t.pola.length === 2; });
      return 'Wpisz wynik w okienko.' + (dwa ? ' Gdy są dwa okienka: większa jednostka w pierwsze, mniejsza w drugie.' : '') +
        (lista.some(function (t) { return t.rodzaj === 'miary-linijka'; }) ? ' Na linijce sprawdź, gdzie przedmiot się zaczyna.' : '') +
        (lista.some(function (t) { return t.rodzaj === 'miary-ciezsze'; }) ? ' Przy „Co jest cięższe?” dotknij odpowiedzi albo znaku.' : '');
    },
    cwiczyc: {
      'miary-linijka': 'sprawdzaj, gdzie przedmiot się zaczyna; długość = koniec − początek.',
      'miary-waga': 'dodawaj odważniki osobno: kilogramy do kilogramów, dekagramy do dekagramów.',
      'miary-ciezsze': 'cięższe jest niżej na wadze; przed porównaniem zamień masy na te same jednostki.',
      'miary-pojemnosc': 'pamiętaj: 2 × ½ l = 1 l, 4 × ¼ l = 1 l.',
      'miary-zamiana': 'pamiętaj: 1 m = 100 cm, 1 kg = 100 dag, 1 cm = 10 mm, 1 dag = 10 g.'
    }
  });

  window.Miary = M;
})();
