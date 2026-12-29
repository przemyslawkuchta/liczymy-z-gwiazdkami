/* pieniadze.js – temat „💰 Pieniądze” (propozycja nr 2 z PLAN.md, 06.12.2026). Rdzeń: tematy.js.
   Kwoty liczymy w groszach (1 zł = 100 gr). Rodzaje zadań:
     pien-policz  – ile pieniędzy na obrazku (monety i banknoty) → zł (i gr),
     pien-zamiana – zamiana: 3 zł 40 gr = ? gr, 340 gr = ? zł ? gr; bez groszy: rozmienianie 20 zł na monety po 2 zł,
     pien-placenie – zapłać dokładnie: dziecko dotyka monet i banknotów w portfelu (pole = suma wybranych),
     pien-reszta  – kupujesz za 6 zł 30 gr, płacisz 10 zł – ile reszty,
     pien-zakupy  – zakupy z cennika: ile razem.
   Poziomy: 1 złote do 20 zł, 2 złote do 100 zł, 3 złote i grosze do 10 zł, 4 złote i grosze do 100 zł,
   5 trudny: jak 4, ale w zakupach cennik ma 5 rzeczy i nic nie jest zaznaczone (czytanie ze zrozumieniem).
   Ceny produktów są prawdziwe (CENY – przedziały dla każdej rzeczy). */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var P = {};

  P.POZIOMY = {
    1: { max: 2000, gr: false, nom: [100, 200, 500, 1000, 2000] },
    2: { max: 10000, gr: false, nom: [100, 200, 500, 1000, 2000, 5000, 10000] },
    3: { max: 1000, gr: true, nom: [1, 2, 5, 10, 20, 50, 100, 200, 500] },
    4: { max: 10000, gr: true, nom: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000] }
  };
  var WAGA = { 1: 1, 2: 1, 5: 1, 10: 3, 20: 3, 50: 3, 100: 3, 200: 3, 500: 3, 1000: 2, 2000: 2, 5000: 1, 10000: 1 };

  P.zl = function (g) { return Math.floor(g / 100); };
  P.gr = function (g) { return g % 100; };
  // „3 zł 40 gr”, „3 zł”, „40 gr”
  P.kw = function (g) {
    var z = P.zl(g), r = P.gr(g);
    return z && r ? z + ' zł ' + r + ' gr' : z ? z + ' zł' : r + ' gr';
  };
  P.kwMowa = function (g) {
    var z = P.zl(g), r = P.gr(g), cz = [];
    if (z) cz.push(z + ' ' + Odmiana.odm(z, 'złoty', 'złote', 'złotych'));
    if (r || !z) cz.push(r + ' ' + Odmiana.odm(r, 'grosz', 'grosze', 'groszy'));
    return cz.join(' ');
  };
  P.napis = function (v) { return v >= 100 ? (v / 100) + ' zł' : v + ' gr'; };
  P.banknot = function (v) { return v >= 1000; };

  function losNom(nom, maks) {
    var l = nom.filter(function (v) { return v <= maks; });
    if (!l.length) return null;
    var suma = l.reduce(function (a, v) { return a + WAGA[v]; }, 0), r = Util.random() * suma;
    for (var i = 0; i < l.length; i++) { r -= WAGA[l[i]]; if (r < 0) return l[i]; }
    return l[l.length - 1];
  }

  // Rozkład kwoty na najmniej monet i banknotów (od największych).
  P.rozklad = function (g, nom) {
    var w = [], l = (nom || P.POZIOMY[4].nom.concat([10000])).slice().sort(function (a, b) { return b - a; });
    l.forEach(function (v) { while (g >= v) { w.push(v); g -= v; } });
    return g ? null : w;
  };

  // Najmniejszy zbiór z portfela (indeksy) o sumie dokładnie g, albo null.
  P.zaplac = function (portfel, g) {
    var n = portfel.length, naj = null;
    for (var maska = 1; maska < (1 << n); maska++) {
      var s = 0, ile = 0;
      for (var i = 0; i < n; i++) if (maska & (1 << i)) { s += portfel[i]; ile++; }
      if (s === g && (!naj || ile < naj.ile)) naj = { maska: maska, ile: ile };
    }
    if (!naj) return null;
    var w = [];
    for (var j = 0; j < n; j++) if (naj.maska & (1 << j)) w.push(j);
    return w;
  };

  // ------------------------------------------------------------------ rysunki monet i banknotów (SVG)

  var PROMIEN = { 1: 15, 2: 17, 5: 19, 10: 16, 20: 18, 50: 20, 100: 23, 200: 22, 500: 25 };
  var BANKNOT = { 1000: ['#f3c9b3', '#9c4a24'], 2000: ['#dccbf0', '#6a3fa0'], 5000: ['#c6d8f5', '#2f5ea8'], 10000: ['#c7e8cf', '#2e7d4f'] };
  var CZCIONKA = 'Segoe UI, Arial, sans-serif';

  function napisSvg(x, y, s, rozm, kol, waga) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + rozm + '" font-weight="' + (waga || 700) + '" fill="' + kol + '" font-family="' + CZCIONKA + '">' + s + '</text>';
  }

  // Kształt w układzie od (0, 0): { svg, w, h }
  P.ksztalt = function (v) {
    if (P.banknot(v)) {
      var k = BANKNOT[v], w = 112, h = 58;
      return { w: w, h: h, svg: '<rect x="1.5" y="1.5" width="' + (w - 3) + '" height="' + (h - 3) + '" rx="7" fill="' + k[0] + '" stroke="' + k[1] + '" stroke-width="3"/>' +
        '<rect x="7" y="7" width="' + (w - 14) + '" height="' + (h - 14) + '" rx="4" fill="none" stroke="' + k[1] + '" stroke-width="1" stroke-dasharray="3 2"/>' +
        '<circle cx="28" cy="' + h / 2 + '" r="13" fill="#fff" fill-opacity=".55" stroke="' + k[1] + '" stroke-width="1.5"/>' +
        napisSvg(74, h / 2 + 9, v / 100 + ' zł', 23, k[1]) };
    }
    var r = PROMIEN[v], d = 2 * r + 4, c = d / 2, out = [];
    var miedz = v < 10, kol;
    if (v === 200) {
      out.push('<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#e8c65e" stroke="#94741a" stroke-width="2"/>');
      out.push('<circle cx="' + c + '" cy="' + c + '" r="' + (r * 0.7).toFixed(1) + '" fill="#e5e8ed" stroke="#94741a" stroke-width="1"/>');
      kol = '#2c3442';
    } else if (v === 500) {
      out.push('<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#e5e8ed" stroke="#6e7887" stroke-width="2"/>');
      out.push('<circle cx="' + c + '" cy="' + c + '" r="' + (r * 0.7).toFixed(1) + '" fill="#e8c65e" stroke="#6e7887" stroke-width="1"/>');
      kol = '#4a3a05';
    } else if (miedz) {
      out.push('<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#dc9a62" stroke="#87471b" stroke-width="2"/>');
      kol = '#3d1f0a';
    } else {
      out.push('<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#e5e8ed" stroke="#6e7887" stroke-width="2"/>');
      kol = '#232a36';
    }
    out.push('<circle cx="' + c + '" cy="' + c + '" r="' + (r - 3.5) + '" fill="none" stroke="' + kol + '" stroke-opacity=".25" stroke-width="1"/>');
    var liczba = v >= 100 ? v / 100 : v;
    out.push(napisSvg(c, c + r * 0.18, liczba, (r * 0.9).toFixed(1), kol));
    out.push(napisSvg(c, c + r * 0.7, v >= 100 ? 'zł' : 'gr', (r * 0.54).toFixed(1), kol, 600));
    return { w: d, h: d, svg: out.join('') };
  };

  P.svg = function (v, skala) {
    var k = P.ksztalt(v), s = skala || 1.3;
    return '<svg viewBox="0 0 ' + k.w + ' ' + k.h + '" width="' + Math.round(k.w * s) + '" height="' + Math.round(k.h * s) + '" role="img" aria-label="' + P.napis(v) + '">' + k.svg + '</svg>';
  };

  function pieniadz(v, o) {
    o = o || {};
    var e = el('span', { class: 'tm-pien ' + (P.banknot(v) ? 'tm-banknot' : 'tm-moneta') + (o.klasa ? ' ' + o.klasa : ''), html: P.svg(v, o.skala) });
    if (o.idx != null) {
      e.dataset.idx = o.idx;
      e.dataset.tmKlik = '1';
      e.setAttribute('role', 'button');
      e.setAttribute('tabindex', '0');
      e.setAttribute('aria-pressed', 'false');
      e.setAttribute('aria-label', P.napis(v));
    }
    return e;
  }
  P.pieniadz = pieniadz;

  // Scena podpowiedzi: wiersze monet { m: [wartości], et: napis, zazn: [indeksy] }
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-monety', function (s) {
    var R = PodpRysuj.pom, out = [], y = 8, W = 0;
    s.wiersze.forEach(function (w) {
      var x = 10, hW = 0, ks = w.m.map(P.ksztalt);
      ks.forEach(function (k) { hW = Math.max(hW, k.h); });
      if (w.przed) { out.push(R.tekst(x, y + hW / 2 + 9, w.przed, { size: 24, waga: 700, anchor: 'start' })); x += w.przed.length * 13 + 14; }
      ks.forEach(function (k, i) {
        var yy = y + (hW - k.h) / 2;
        if (w.zazn && w.zazn.indexOf(i) >= 0) out.push('<rect x="' + (x - 4) + '" y="' + (yy - 4) + '" width="' + (k.w + 8) + '" height="' + (k.h + 8) + '" rx="10" fill="#fff4c2" stroke="' + R.KOL.y + '" stroke-width="3"/>');
        out.push('<g transform="translate(' + x + ',' + yy + ')">' + k.svg + '</g>');
        x += k.w + 10;
      });
      if (w.et) { out.push(R.tekst(x + 4, y + hW / 2 + 9, w.et, { size: 24, waga: 700, anchor: 'start', fill: w.kolor || R.TUSZ })); x += w.et.length * 13 + 14; }
      W = Math.max(W, x + 10);
      y += hW + 18;
    });
    return { svg: out.join(''), w: Math.max(W, 300), h: y };
  });

  // Scena podpowiedzi: cennik { pozycje: [[ikona, nazwa, cena]], zazn: [indeksy] }
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-cennik', function (s) {
    var R = PodpRysuj.pom, out = [], y = 10, W = 420;
    s.pozycje.forEach(function (p, i) {
      var z = s.zazn && s.zazn.indexOf(i) >= 0;
      if (z) out.push('<rect x="6" y="' + (y - 2) + '" width="' + (W - 12) + '" height="44" rx="10" fill="#fff4c2" stroke="' + R.KOL.y + '" stroke-width="3"/>');
      out.push(R.tekst(36, y + 31, p[0], { size: 28 }));
      out.push(R.tekst(64, y + 30, p[1], { size: 24, anchor: 'start', waga: z ? 700 : 400 }));
      out.push(R.tekst(W - 20, y + 30, P.kw(p[2]), { size: 24, anchor: 'end', waga: 700, fill: z ? R.KOL.a : R.TUSZ }));
      y += 50;
    });
    return { svg: out.join(''), w: W, h: y + 4 };
  });

  // ------------------------------------------------------------------ produkty

  var PRODUKTY = [
    ['🍭', 'lizak', 'lizak'], ['🥤', 'sok', 'sok'], ['📒', 'zeszyt', 'zeszyt'], ['🖊️', 'długopis', 'długopis'], ['🥖', 'bułka', 'bułkę'],
    ['📕', 'książka', 'książkę'], ['⚽', 'piłka', 'piłkę'], ['🍦', 'lody', 'lody'], ['🖍️', 'kredki', 'kredki'], ['🍫', 'czekolada', 'czekoladę'],
    ['🍎', 'jabłko', 'jabłko'], ['✏️', 'ołówek', 'ołówek'], ['🧸', 'miś', 'misia'], ['🧩', 'puzzle', 'puzzle'], ['💧', 'woda', 'wodę'],
    ['🍞', 'chleb', 'chleb'], ['🎈', 'balon', 'balon'], ['🎨', 'farby', 'farby'], ['🧀', 'ser', 'ser'], ['🥛', 'mleko', 'mleko']
  ];
  P.PRODUKTY = PRODUKTY;

  // Prawdziwe przedziały cen w groszach (uwaga rodzica 06.12: lizak nie może kosztować 37 zł).
  var CENY = {
    'lizak': [100, 300], 'sok': [250, 600], 'zeszyt': [250, 900], 'długopis': [200, 1200], 'bułka': [60, 150],
    'książka': [1900, 4900], 'piłka': [2500, 8900], 'lody': [400, 1200], 'kredki': [800, 2500], 'czekolada': [400, 900],
    'jabłko': [80, 200], 'ołówek': [150, 500], 'miś': [2900, 8900], 'puzzle': [1900, 5900], 'woda': [150, 400],
    'chleb': [450, 900], 'balon': [100, 500], 'farby': [900, 2900], 'ser': [600, 1500], 'mleko': [300, 600]
  };
  P.CENY = CENY;
  // Cena produktu p w oknie [od, doo] co krok groszy (0 – nie pasuje). konc: czasem końcówka 9 gr (4 zł 99 gr).
  function cenaProd(p, od, doo, krok, konc) {
    var z = CENY[p[1]], a = Math.ceil(Math.max(od, z[0]) / krok) * krok, b = Math.floor(Math.min(doo, z[1]) / krok) * krok;
    if (a > b) return 0;
    var g = a + krok * li(0, (b - a) / krok);
    if (konc && g - 1 >= z[0] && Util.random() < 0.2) g -= 1;
    return g;
  }
  function pasujace(od, doo, krok) { return PRODUKTY.filter(function (p) { return cenaProd(p, od, doo, krok) > 0; }); }

  // Cena na danym poziomie (w groszach).
  function cena(poz, maks) {
    if (poz === 1) return 100 * li(1, Math.min(19, maks / 100));
    if (poz === 2) return 100 * li(5, Math.min(95, maks / 100));
    var g;
    if (poz === 3) g = 10 * li(5, Math.min(95, maks / 10));
    else g = 10 * li(20, Math.min(950, maks / 10));
    if (Util.random() < 0.15) g += 5;
    return Math.min(g, maks);
  }

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  function polaKwoty(g, zGr) { return zGr ? [{ odp: P.zl(g) }, { odp: P.gr(g) }] : [{ odp: P.zl(g) }]; }

  var GEN = {
    'pien-policz': function (u) {
      var cfg = P.POZIOMY[u.poziom], n = { 1: [2, 4], 2: [3, 5], 3: [3, 5], 4: [4, 6] }[u.poziom], lista, suma;
      for (var proba = 0; proba < 200; proba++) {
        var ile = li(n[0], n[1]);
        lista = []; suma = 0;
        for (var i = 0; i < ile; i++) {
          var v = losNom(cfg.nom, cfg.max - suma - (ile - i - 1));
          if (!v) break;
          lista.push(v); suma += v;
        }
        if (lista.length < n[0]) continue;
        if (cfg.gr && (lista.every(function (v) { return v >= 100; }) || lista.every(function (v) { return v < 100; }))) continue;
        if (suma <= cfg.max) break;
      }
      lista.sort(function (a, b) { return b - a; });
      if (u.poziom > 1) lista = Util.tasuj(lista);
      return zadanie('pien-policz', 'pp:' + lista.slice().sort(function (a, b) { return a - b; }).join(','), 'Ile tu jest pieniędzy?',
        'Ile tu jest pieniędzy? Policz wszystkie monety i banknoty.', polaKwoty(suma, cfg.gr), { monety: lista, suma: suma, zGr: cfg.gr });
    },
    'pien-zamiana': function (u) {
      var cfg = P.POZIOMY[u.poziom];
      if (cfg.gr) {
        var r = Util.random(), A;
        if (r < 0.2) { A = 100 * li(1, 9); return zadanie('pien-zamiana', 'pzp:' + A, P.kw(A) + ' to ile groszy?', P.kwMowa(A) + ' to ile groszy?', [{ odp: A }], { wariant: 'na-gr', A: A }); }
        do { A = li(101, 999); } while (A % 100 === 0 || (A % 10 && Util.random() < 0.6));
        if (r < 0.6) return zadanie('pien-zamiana', 'pzg:' + A, 'Zamień na grosze: ' + P.kw(A), 'Zamień na grosze: ' + P.kwMowa(A) + '. Ile to groszy?', [{ odp: A }], { wariant: 'na-gr', A: A });
        return zadanie('pien-zamiana', 'pzz:' + A, 'Zamień na złote i grosze: ' + A + ' gr', 'Zamień ' + A + ' ' + Odmiana.odm(A, 'grosz', 'grosze', 'groszy') + ' na złote i grosze.',
          [{ odp: P.zl(A) }, { odp: P.gr(A) }], { wariant: 'na-zl', A: A });
      }
      // bez groszy: rozmienianie
      var duze = [1000, 2000, 5000, 10000].filter(function (v) { return v <= cfg.max; }), B, c;
      for (var proba = 0; proba < 100; proba++) {
        B = los(duze);
        c = los(cfg.nom.filter(function (v) { return v < B && B % v === 0 && B / v <= (u.poziom === 1 ? 10 : 20) && B / v >= 2; }));
        if (c) break;
      }
      var mon = !P.banknot(c), co = mon ? 'monety' : 'banknoty', ile = B / c;
      return zadanie('pien-zamiana', 'pzr:' + B + ':' + c, 'Rozmieniamy ' + P.napis(B) + ' na ' + co + ' po ' + P.napis(c) + '. Ile ' + (mon ? 'monet' : 'banknotów') + ' dostaniemy?',
        'Rozmieniamy ' + P.kwMowa(B) + ' na ' + co + ' po ' + P.kwMowa(c) + '. Ile ' + (mon ? 'monet' : 'banknotów') + ' dostaniemy?', [{ odp: ile }],
        { wariant: 'rozmien', B: B, c: c, jedn: mon ? 'monet' : 'banknotów' });
    },
    'pien-placenie': function (u) {
      var cfg = P.POZIOMY[u.poziom], g = cena(u.poziom, u.poziom === 4 ? 6000 : cfg.max);
      if (!cfg.gr) g = Math.max(300, g);
      var nom = cfg.nom.filter(function (v) { return v <= g; });
      var portfel = P.rozklad(g, nom);
      var dodatki = li(2, 4), maxv = Math.max.apply(null, portfel);
      for (var i = 0; i < dodatki && portfel.length < 9; i++) {
        var v = losNom(cfg.nom, Math.max(maxv, 100));
        if (v) portfel.push(v);
      }
      portfel = Util.tasuj(portfel).sort(function (a, b) { return b - a; });
      return zadanie('pien-placenie', 'ppl:' + g + ':' + portfel.join(','), 'Zapłać dokładnie ' + P.kw(g) + '.',
        'Zapłać dokładnie ' + P.kwMowa(g) + '. Dotknij monet i banknotów, które dajesz w sklepie.', [{ odp: g }],
        { cena: g, portfel: portfel, wybrane: [], rozw: P.zaplac(portfel, g), polecenieDruk: 'Zakreśl pieniądze, którymi zapłacisz dokładnie ' + P.kw(g) + '.' });
    },
    'pien-reszta': function (u) {
      var cfg = P.POZIOMY[u.poziom], g, Z;
      var okno = { 1: [200, 1800, 100], 2: [1100, 9500, 100], 3: [50, 990, 10], 4: [50, 9500, 10] }[u.poziom];
      var pr = los(pasujace(okno[0], okno[1], okno[2]));
      g = cenaProd(pr, okno[0], okno[1], okno[2], cfg.gr);
      if (u.poziom === 1) Z = g < 1000 ? 1000 : 2000;
      else if (u.poziom === 2) Z = g < 2000 ? 2000 : g < 5000 ? 5000 : 10000;
      else if (u.poziom === 3) Z = g < 500 && Util.random() < 0.4 ? 500 : 1000;
      else Z = g < 1000 ? 1000 : g < 2000 ? 2000 : g < 5000 ? 5000 : 10000;
      if (g >= Z) g = Z - (cfg.gr ? 30 : 100);
      return zadanie('pien-reszta', 'pr:' + g + ':' + Z, 'Kupujesz ' + pr[2] + ' za ' + P.kw(g) + '. Płacisz ' + P.napis(Z) + '. Ile reszty dostaniesz?',
        'Kupujesz ' + pr[2] + ' za ' + P.kwMowa(g) + '. Płacisz ' + P.kwMowa(Z) + '. Ile reszty dostaniesz?', polaKwoty(Z - g, cfg.gr),
        { cena: g, placi: Z, produkt: pr, zGr: cfg.gr });
    },
    // trudny (poziom 5): kwoty jak poziom 4, ale 5 rzeczy w cenniku i nic nie jest zaznaczone – trzeba uważnie przeczytać, co kupujesz.
    'pien-zakupy': function (u, trudny) {
      var cfg = P.POZIOMY[u.poziom], pr, ceny, wyb, suma, ile = trudny ? 5 : 4;
      var okno = { 1: [100, 900, 100], 2: [100, 4000, 100], 3: [50, 490, 10], 4: [50, 4000, 10] }[u.poziom];
      var ileKup = u.poziom === 2 || u.poziom === 4 ? (Util.random() < 0.5 ? 3 : 2) : 2;
      for (var proba = 0; proba < 200; proba++) {
        pr = Util.tasuj(pasujace(okno[0], okno[1], okno[2])).slice(0, ile);
        ceny = pr.map(function (p) { return cenaProd(p, okno[0], okno[1], okno[2], cfg.gr); });
        wyb = Util.tasuj(pr.map(function (p, i) { return i; })).slice(0, ileKup).sort();
        suma = wyb.reduce(function (a, i) { return a + ceny[i]; }, 0);
        if (suma <= cfg.max) break;
      }
      var nazwy = wyb.map(function (i) { return pr[i][2]; });
      var lista = nazwy.length === 2 ? nazwy.join(' i ') : nazwy.slice(0, -1).join(', ') + ' i ' + nazwy[nazwy.length - 1];
      return zadanie('pien-zakupy', 'pz:' + wyb.map(function (i) { return pr[i][1] + ceny[i]; }).join(','), 'Kupujesz: ' + lista + '. Ile płacisz razem?',
        'Kupujesz: ' + lista + '. Popatrz na cennik. Ile płacisz razem?', polaKwoty(suma, cfg.gr),
        { cennik: pr.map(function (p, i) { return [p[0], p[1], ceny[i]]; }), wyb: wyb, suma: suma, zGr: cfg.gr, tmTrudny: !!trudny });
    }
  };
  P.GEN = GEN;

  // ------------------------------------------------------------------ karta

  function okienkaKwoty(t, i, zGr) {
    var w = el('div', { class: 'tm-odp-kwota' }, [T.pole(t, i, 0, { dl: 3, aria: 'złote' }), el('span', { class: 'tm-jedn', text: 'zł' })]);
    if (zGr) { w.appendChild(T.pole(t, i, 1, { dl: 2, aria: 'grosze' })); w.appendChild(el('span', { class: 'tm-jedn', text: 'gr' })); }
    return w;
  }
  function rzad(lista, klasa) { return el('div', { class: 'tm-pieniadze' + (klasa ? ' ' + klasa : '') }, lista.map(function (v) { return pieniadz(v); })); }

  var KARTY = {
    'pien-policz': function (t, i, k) {
      k.appendChild(rzad(t.monety));
      k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Razem:' }), okienkaKwoty(t, i, t.zGr)]));
    },
    'pien-zamiana': function (t, i, k) {
      var w = el('div', { class: 'tm-rownanie' });
      if (t.wariant === 'na-gr') {
        w.appendChild(el('span', { class: 'tm-kwota', text: P.kw(t.A) }));
        w.appendChild(el('span', { class: 'znak', text: '=' }));
        w.appendChild(T.pole(t, i, 0, { dl: 3, aria: 'grosze' }));
        w.appendChild(el('span', { class: 'tm-jedn', text: 'gr' }));
      } else if (t.wariant === 'na-zl') {
        w.appendChild(el('span', { class: 'tm-kwota', text: t.A + ' gr' }));
        w.appendChild(el('span', { class: 'znak', text: '=' }));
        w.appendChild(okienkaKwoty(t, i, true));
      } else {
        w.appendChild(pieniadz(t.B));
        w.appendChild(el('span', { class: 'znak', text: '=' }));
        w.appendChild(T.pole(t, i, 0, { dl: 2, aria: 'ile ' + t.jedn }));
        w.appendChild(el('span', { class: 'znak', text: '×' }));
        w.appendChild(pieniadz(t.c));
      }
      k.appendChild(w);
      if (t.wariant !== 'rozmien') k.appendChild(el('p', { class: 'tm-przypomnienie', text: '1 zł = 100 gr' }));
    },
    'pien-placenie': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-cena-wiersz' }, [el('span', { class: 'tm-metka', text: '🏷️ ' + P.kw(t.cena) })]));
      k.appendChild(el('p', { class: 'tm-etykieta-portfel tm-ekran', text: '👛 Portfel – dotknij pieniędzy, którymi płacisz:' }));
      var pf = el('div', { class: 'tm-pieniadze tm-portfel', role: 'group', 'aria-label': 'portfel' });
      t.portfel.forEach(function (v, j) { pf.appendChild(pieniadz(v, { idx: j })); });
      k.appendChild(pf);
      k.appendChild(el('p', { class: 'tm-placisz tm-ekran', 'aria-live': 'polite' }));
    },
    'pien-reszta': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-sklep' }, [
        el('div', { class: 'tm-produkt' }, [el('span', { class: 'tm-ikona-produktu', text: t.produkt[0] }), el('span', { class: 'tm-metka', text: P.kw(t.cena) })]),
        el('div', { class: 'tm-placi' }, [el('span', { text: 'Płacisz:' }), pieniadz(t.placi)])
      ]));
      k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Reszta:' }), okienkaKwoty(t, i, t.zGr)]));
    },
    'pien-zakupy': function (t, i, k) {
      var c = el('div', { class: 'tm-cennik' }, [el('div', { class: 'tm-cennik-tytul', text: '📋 Cennik' })]);
      // Poziomy 1–4: kupowane rzeczy są zaznaczone w cenniku (✔ i tło); poziom trudny – bez zaznaczenia.
      t.cennik.forEach(function (p, j) {
        var kup = !t.tmTrudny && t.wyb.indexOf(j) >= 0;
        var nazwa = el('span', { class: 'tm-cennik-nazwa', text: p[1] });
        if (kup) nazwa.appendChild(el('span', { class: 'tm-cennik-znak', text: ' ✔', 'aria-label': 'kupujesz' }));
        c.appendChild(el('div', { class: 'tm-cennik-poz' + (kup ? ' tm-cennik-kup' : '') }, [el('span', { class: 'tm-cennik-ikona', text: p[0] }), nazwa, el('b', { text: P.kw(p[2]) })]));
      });
      k.appendChild(c);
      k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Razem:' }), okienkaKwoty(t, i, t.zGr)]));
    }
  };

  function zaznaczPortfel(k, wybrane) {
    Array.prototype.forEach.call(k.querySelectorAll('.tm-portfel [data-idx]'), function (e) {
      var on = wybrane.indexOf(+e.dataset.idx) >= 0;
      e.classList.toggle('wybrana', on);
      e.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function odswiez(k, t) {
    if (t.rodzaj !== 'pien-placenie') return;
    // pole wyczyszczone (np. kopia zadania na wydruk) – nic nie jest wybrane
    var wyb = t.pola[0].w === null && !t.pola[0].dobre ? [] : (t.wybrane || []);
    zaznaczPortfel(k, wyb);
    k.classList.toggle('tm-zablokowany', !!t.rozwiazane);
    var info = k.querySelector('.tm-placisz');
    if (info) info.textContent = wyb.length ? 'Wybrane: ' + wyb.length + ' ' + Odmiana.odm(wyb.length, 'pieniądz', 'pieniądze', 'pieniędzy') + '. Dotknij jeszcze raz, żeby oddać do portfela.' : '';
  }

  function klik(e, t, k) {
    var m = e.target.closest('.tm-portfel [data-idx]');
    if (!m || t.rodzaj !== 'pien-placenie' || t.pola[0].dobre) return;
    var j = +m.dataset.idx, wyb = t.wybrane = t.wybrane || [], poz = wyb.indexOf(j);
    if (poz >= 0) wyb.splice(poz, 1); else wyb.push(j);
    var suma = wyb.reduce(function (a, x) { return a + t.portfel[x]; }, 0);
    Session.ustawPole(App.sesja, +k.dataset.nr, 0, wyb.length ? suma : '');
    if (window.Sounds) Sounds.klik();
    T.poZmianie();
  }

  function klucz(k, t) {
    if (t.rodzaj === 'pien-placenie') zaznaczPortfel(k, t.rozw || []);
  }

  // ------------------------------------------------------------------ podpowiedzi

  var krok = T.krok;
  function mon(wiersze) { return { typ: 'tm-monety', wiersze: wiersze }; }
  function plus(lista, jedn) { return lista.join(' + ') + ' = ? ' + jedn; }

  var PODP = {
    'pien-policz': function (t) {
      var s = t.monety.slice().sort(function (a, b) { return b - a; });
      var zl = s.filter(function (v) { return v >= 100; }), gr = s.filter(function (v) { return v < 100; });
      var idx = function (f) { return s.map(function (v, i) { return f(v) ? i : -1; }).filter(function (i) { return i >= 0; }); };
      var k = [krok('Ułóż pieniądze od największych do najmniejszych. Najpierw liczymy złote, potem grosze.', mon([{ m: s }]))];
      if (zl.length) k.push(krok(zl.length === 1 ? 'Złote: jest tylko ' + P.napis(zl[0]) + '.' : 'Dodaj złote – zacznij od największego: ' + zl.map(function (v) { return v / 100; }).join(' + ') + '.',
        mon([{ m: s, zazn: idx(function (v) { return v >= 100; }) }]), zl.length > 1 ? [plus(zl.map(function (v) { return v / 100; }), 'zł')] : [P.napis(zl[0])]));
      if (gr.length) {
        var zap = (k[k.length - 1].zapis || []).concat([gr.length > 1 ? plus(gr, 'gr') : P.napis(gr[0])]);
        k.push(krok('Teraz grosze: ' + gr.join(' + ') + '.' + (P.gr(t.suma) !== gr.reduce(function (a, v) { return a + v; }, 0) ? ' Groszy jest 100 albo więcej – 100 gr zamieniamy na 1 zł.' : ''),
          mon([{ m: s, zazn: idx(function (v) { return v < 100; }) }]), zap));
      }
      k.push(krok('Wpisz, ile jest złotych' + (t.zGr ? ' i ile groszy.' : '.'), mon([{ m: s }]), k[k.length - 1].zapis));
      return { metoda: { id: 'tm-pien-policz', nazwa: 'Liczymy pieniądze od największych' }, kroki: k, zadanie: 'Razem: ? zł' + (t.zGr ? ' ? gr' : '') };
    },
    'pien-zamiana': function (t) {
      var k = [];
      if (t.wariant === 'rozmien') {
        var c = t.c / 100, B = t.B / 100, ciag = [c, 2 * c, 3 * c].filter(function (v) { return v < B; });
        k.push(krok('Ile razy ' + P.napis(t.c) + ' mieści się w ' + P.napis(t.B) + '?', mon([{ m: [t.B], et: '= ? ×' }, { m: [t.c] }])));
        k.push(krok('Licz po ' + c + ': ' + ciag.join(', ') + '… aż dojdziesz do ' + B + '. Ile było skoków?', mon([{ m: [t.c, t.c], et: '…' }]), [B + ' : ' + c + ' = ?']));
        k.push(krok('Wpisz, ile ' + t.jedn + ' dostaniemy.', mon([{ m: [t.B], et: '= ? ×' }, { m: [t.c] }]), [B + ' : ' + c + ' = ?']));
        return { metoda: { id: 'tm-pien-rozmien', nazwa: 'Rozmienianie pieniędzy' }, kroki: k, zadanie: P.napis(t.B) + ' = ? × ' + P.napis(t.c) };
      }
      var z = P.zl(t.A), g = P.gr(t.A);
      k.push(krok('Zapamiętaj: 1 zł to 100 gr.', mon([{ m: [100], et: '= 100 gr' }, { m: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10] }]), ['1 zł = 100 gr']));
      if (t.wariant === 'na-gr') {
        k.push(krok(z + ' zł to ' + z + (z === 1 ? ' raz' : ' razy') + ' po 100 gr.', mon([{ m: P.rozklad(z * 100, [500, 200, 100]), et: '= ? gr' }]), ['1 zł = 100 gr', z + ' × 100 gr = ? gr']));
        if (g) k.push(krok('Do groszy ze złotych dodaj jeszcze ' + g + ' gr.', null, ['1 zł = 100 gr', z + ' × 100 gr = ' + z * 100 + ' gr', z * 100 + ' gr + ' + g + ' gr = ? gr']));
        k.push(krok('Wpisz, ile to razem groszy.', null, k[k.length - 1].zapis));
        return { metoda: { id: 'tm-pien-na-gr', nazwa: 'Zamiana złotych na grosze' }, kroki: k, zadanie: P.kw(t.A) + ' = ? gr' };
      }
      k.push(krok('Każde 100 gr to 1 zł. Sprawdź, ile pełnych setek mieści się w ' + t.A + ' – tyle jest złotych.', null, ['1 zł = 100 gr', t.A + ' gr = ? zł … gr']));
      k.push(krok('To, co zostanie po odjęciu pełnych setek, to grosze (mniej niż 100).', null, ['1 zł = 100 gr', t.A + ' gr = ? zł ? gr']));
      return { metoda: { id: 'tm-pien-na-zl', nazwa: 'Zamiana groszy na złote' }, kroki: k, zadanie: t.A + ' gr = ? zł ? gr' };
    },
    'pien-placenie': function (t) {
      var rozw = (t.rozw || []).map(function (i) { return t.portfel[i]; }).sort(function (a, b) { return b - a; });
      var k = [krok('Szukamy pieniędzy, które razem dają dokładnie ' + P.kw(t.cena) + '. Zacznij od największego, który nie jest większy niż cena.', mon([{ m: t.portfel }]))];
      if (rozw.length) {
        var v = rozw[0], zost = t.cena - v, idx = t.portfel.indexOf(v);
        k.push(krok('Biorę ' + P.napis(v) + '. ' + (zost ? 'Zostaje jeszcze do zapłaty: ' + P.kw(zost) + '.' : 'To już cała cena!'), mon([{ m: t.portfel, zazn: [idx] }]), [P.kw(t.cena) + ' − ' + P.napis(v) + ' = ' + P.kw(zost)]));
        if (zost) k.push(krok('Dalej tak samo: największy pieniądz, który nie jest większy niż ' + P.kw(zost) + '. I tak, aż nic nie zostanie.', mon([{ m: t.portfel, zazn: [idx] }]), k[1].zapis));
      }
      k.push(krok('Dotknij wybranych monet i banknotów, a potem sprawdź.', mon([{ m: t.portfel }])));
      return { metoda: { id: 'tm-pien-placenie', nazwa: 'Płacimy dokładnie' }, kroki: k, zadanie: 'Zapłać ' + P.kw(t.cena) };
    },
    'pien-reszta': function (t) {
      var g = t.cena, Z = t.placi, pkt = [g], skoki = [];
      var v = g;
      if (v % 100) { var n = Math.ceil(v / 100) * 100; skoki.push({ od: v, do: n, et: (n - v) + ' gr' }); v = n; pkt.push(v); }
      var dz = Math.ceil(v / 1000) * 1000;
      if (dz > v && dz < Z) { skoki.push({ od: v, do: dz, et: P.kw(dz - v) }); v = dz; pkt.push(v); }
      if (v < Z) skoki.push({ od: v, do: Z, et: P.kw(Z - v) });
      var os = function (sk) { return { typ: 'tm-os', od: g, do: Z, punkty: pkt.concat([Z]).map(function (x, i) { return { v: x, et: P.kw(x), kolor: i === 0 ? '#2b59c3' : x === Z ? '#2e9d5b' : null }; }), skoki: sk }; };
      var k = [krok('Reszta to różnica: ile płacisz minus ile kosztuje. Najłatwiej doliczać: od ceny ' + P.kw(g) + ' do ' + P.napis(Z) + '.', os([]), [P.napis(Z) + ' − ' + P.kw(g) + ' = ?'])];
      if (skoki.length > 1) k.push(krok('Skaczemy po osi: najpierw do ' + (g % 100 ? 'pełnych złotych' : 'pełnych dziesiątek złotych') + ', potem dalej, aż do ' + P.napis(Z) + '.', os(skoki), k[0].zapis));
      else k.push(krok('Jeden skok od ' + P.kw(g) + ' do ' + P.napis(Z) + '.', os(skoki.map(function (s) { return { od: s.od, do: s.do, et: '?' }; })), k[0].zapis));
      k.push(krok('Dodaj wszystkie skoki – to jest reszta.', os(skoki.length > 1 ? skoki : skoki.map(function (s) { return { od: s.od, do: s.do, et: '?' }; })), skoki.length > 1 ? [skoki.map(function (s) { return s.et; }).join(' + ') + ' = ?'] : k[0].zapis));
      return { metoda: { id: 'tm-pien-reszta', nazwa: 'Reszta – doliczamy do kwoty' }, kroki: k, zadanie: P.napis(Z) + ' − ' + P.kw(g) + ' = ?' };
    },
    'pien-zakupy': function (t) {
      var wyb = t.wyb.map(function (i) { return t.cennik[i]; });
      var cen = { typ: 'tm-cennik', pozycje: t.cennik, zazn: t.wyb };
      var k = [krok('Znajdź w cenniku to, co kupujesz: ' + wyb.map(function (p) { return p[1] + ' – ' + P.kw(p[2]); }).join(', ') + '.', cen)];
      var zl = wyb.map(function (p) { return P.zl(p[2]); }), gr = wyb.map(function (p) { return P.gr(p[2]); });
      var zap = [zl.join(' zł + ') + ' zł = ? zł'];
      if (t.zGr) zap.push(gr.join(' gr + ') + ' gr = ? gr');
      k.push(krok(t.zGr ? 'Dodaj osobno złote i osobno grosze.' : 'Dodaj ceny.', cen, zap));
      if (t.zGr) k.push(krok('Jeśli groszy wyjdzie 100 albo więcej, 100 gr zamień na 1 zł i dodaj do złotych.', cen, zap.concat(['100 gr = 1 zł'])));
      k.push(krok('Wpisz, ile płacisz razem.', cen, k[k.length - 1].zapis));
      return { metoda: { id: 'tm-pien-zakupy', nazwa: 'Zakupy: dodajemy ceny' }, kroki: k, zadanie: 'Razem: ? zł' + (t.zGr ? ' ? gr' : '') };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'pieniadze', nazwa: 'Pieniądze', krotko: 'zadań z pieniędzmi', ikona: '💰',
    pytanieRodzaje: 'Jakie zadania z pieniędzmi?', pytaniePoziom: 'Jakie kwoty?',
    drobny: '1 zł = 100 gr. Punkt za każde zadanie (pół – z podpowiedzią). Wynik i czas zapisują się w historii – bez tablicy wyników.',
    rodzaje: {
      'pien-policz': { ikona: '💰', nazwa: 'Ile pieniędzy?', opis: 'Licz od największych: najpierw złote, potem grosze.', opisFormularz: 'policz monety i banknoty na obrazku' },
      'pien-zamiana': { ikona: '🔄', nazwa: 'Zamiana', opis: '1 zł = 100 gr; rozmieniamy na mniejsze.', opisFormularz: '3 zł 40 gr = ? gr; bez groszy: rozmienianie 20 zł na monety' },
      'pien-placenie': { ikona: '👛', nazwa: 'Płacenie', opis: 'Bierz największy pieniądz, który nie jest większy niż reszta ceny.', opisFormularz: 'wybierz z portfela monety, żeby zapłacić dokładnie' },
      'pien-reszta': { ikona: '💸', nazwa: 'Reszta', opis: 'Doliczaj od ceny do tego, ile płacisz.', opisFormularz: 'kupujesz za 6 zł, płacisz 10 zł – ile reszty?' },
      'pien-zakupy': { ikona: '🛒', nazwa: 'Zakupy z cennika', opis: 'Dodaj ceny: złote do złotych, grosze do groszy.', opisFormularz: 'ile kosztuje kilka rzeczy razem?' }
    },
    poziomy: {
      1: { nazwa: 'Złote do 20 zł', opis: 'bez groszy' },
      2: { nazwa: 'Złote do 100 zł', opis: 'bez groszy' },
      3: { nazwa: 'Złote i grosze', opis: 'do 10 zł' },
      4: { nazwa: 'Złote i grosze', opis: 'do 100 zł' },
      5: { nazwa: 'Trudny: czytaj uważnie', opis: 'jak poziom 4, ale w cenniku nic nie jest zaznaczone' }
    },
    domyslne: { rodzaje: ['pien-policz', 'pien-placenie', 'pien-reszta'], poziom: 1, liczba: 8 },
    // Poziom 5 = kwoty poziomu 4; różni się tylko zakupami z cennika (więcej rzeczy, bez zaznaczenia).
    generuj: function (r, u) {
      if (u.poziom !== 5) return GEN[r](u);
      var u4 = {}; for (var k in u) u4[k] = u[k]; u4.poziom = 4;
      return GEN[r](u4, true);
    },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    odswiez: odswiez, klik: klik, klucz: klucz,
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    pokaz: function (t) { if (t.rodzaj === 'pien-placenie') t.wybrane = (t.rozw || []).slice(); },
    odpowiedzTekst: function (t) {
      if (t.rodzaj === 'pien-placenie') return P.kw(t.cena) + ': ' + (t.rozw || []).map(function (i) { return P.napis(t.portfel[i]); }).join(' + ');
      if (t.rodzaj === 'pien-zamiana') return t.wariant === 'na-gr' ? t.A + ' gr' : t.wariant === 'na-zl' ? P.kw(t.A) : String(t.B / t.c);
      var g = t.pola[0].odp * 100 + (t.pola[1] ? t.pola[1].odp : 0);
      return P.kw(g);
    },
    instrukcja: function (lista) {
      var ma = function (r) { return lista.some(function (t) { return t.rodzaj === r; }); };
      return '1 zł = 100 gr.' + (lista.some(function (t) { return t.pola.length === 2 && t.rodzaj !== 'pien-placenie'; }) ? ' Złote wpisuj w pierwsze okienko, grosze w drugie.' : '') +
        (ma('pien-placenie') ? ' Przy płaceniu dotykaj monet i banknotów w portfelu – dotknięty drugi raz wraca do portfela.' : '');
    },
    instrukcjaDruk: function (lista) {
      return '1 zł = 100 gr. Wpisz złote i grosze w okienka.' + (lista.some(function (t) { return t.rodzaj === 'pien-placenie'; }) ? ' Przy płaceniu zakreśl monety i banknoty.' : '');
    },
    cwiczyc: {
      'pien-policz': 'licz od największych pieniędzy; złote osobno, grosze osobno.',
      'pien-zamiana': 'pamiętaj: 1 zł = 100 gr.',
      'pien-placenie': 'bierz największą monetę, która nie jest większa niż to, co zostało do zapłaty.',
      'pien-reszta': 'doliczaj od ceny do tego, ile płacisz – najpierw do pełnych złotych.',
      'pien-zakupy': 'dodawaj złote do złotych i grosze do groszy; 100 gr to 1 zł.'
    }
  });

  window.Pieniadze = P;
})();
