/* ulamki.js – temat „🍕 Ułamki” (14.12.2026). Rdzeń: tematy.js.
   Połowa (½), trzecia część (⅓), ćwiartka (¼), a od poziomu 2 także ⅕ i ⅛ (podstawa programowa klas 1–3) na obrazkach:
   pizza, czekolada (tabliczka z kostkami), odcinek, zbiór jabłek.
   Rodzaje zadań:
     u-nazwij   – jaka część jest zamalowana? (½, ⅓ czy ¼, od poziomu 2 także ⅕ i ⅛; trudne: 2 kawałki z 8 = ¼, jabłka w grupach),
     u-rowne    – czy podzielono na RÓWNE części? (trudne: czy zamalowana część to naprawdę ½ / ⅓ / ¼?),
     u-zamaluj  – zamaluj ½, ⅓, ¼, ⅕ albo ⅛ – dotykając kawałków (na kartce: pokoloruj kredką),
     u-pizza    – zamaluj ½ … ⅙, ⅛, ⅔, ⅗, ¾, ⅜ pizzy (poziom 3: także ½ na pizzy z 6 kawałków, 2/4 z 8),
     u-z-liczby – połowa z 12, ćwiartka z 20 (rozkładamy cukierki po równo na talerze),
     u-porownaj – co większe: połowa czy ćwiartka tej samej pizzy? (trudne: znak <, > albo = bez obrazka).
   Każdy obrazek składa się z „jednostek” (kawałeczki pizzy, kostki czekolady, kratki odcinka, jabłka), a części to grupy
   jednostek – dzięki temu podpowiedź może pokazać, że nierówne kawałki mają różnie dużo jednostek.
   Obrazek jest zapisany w zadaniu (t.o), żeby ekran, podpowiedź, karta pracy i klucz pokazywały to samo. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los, krok = T.krok;
  var U = {};

  var TUSZ = '#232a36', ZOLTY = '#e0a800', CZER = '#d64545';
  var KOL = {
    pizza: { zam: '#e4572e', tlo: '#fde9b3', linia: '#8a5523', brzeg: '#d9954a' },
    czek: { zam: '#7b4a26', tlo: '#f3e2cb', linia: '#4e2c14', siatka: '#c9a77f' },
    pasek: { zam: '#2b59c3', tlo: '#ffffff', linia: TUSZ },
    zbior: { zam: '#e53935', tlo: '#ffffff', linia: '#8a93a6' }
  };
  var GRUPY = ['#cfe0ff', '#ffdcb0', '#cdeed7', '#eadcfb', '#fbd0d9', '#fff0a8', '#c9eef2', '#ddd6c8'];   // jasne kolory grup w podpowiedziach
  var GRUPY_MOC = ['#2b59c3', '#ef7d17', '#2e9d5b', '#8e5cc9'];

  // Nazwy ułamków: symbol, słownie, potocznie, w bierniku (zamaluj …), w dopełniaczu.
  U.NAZWY = {
    2: { sym: '½', slow: 'jedna druga', pot: 'połowa', bier: 'połowę', bierSlow: 'połowę', dop: 'połowy' },
    3: { sym: '⅓', slow: 'jedna trzecia', pot: 'trzecia część', bier: 'jedną trzecią', bierSlow: 'jedną trzecią', dop: 'jednej trzeciej' },
    4: { sym: '¼', slow: 'jedna czwarta', pot: 'ćwiartka', bier: 'ćwiartkę', bierSlow: 'jedną czwartą', dop: 'ćwiartki' },
    5: { sym: '⅕', slow: 'jedna piąta', pot: 'jedna piąta', bier: 'jedną piątą', bierSlow: 'jedną piątą', dop: 'jednej piątej' },
    8: { sym: '⅛', slow: 'jedna ósma', pot: 'jedna ósma', bier: 'jedną ósmą', bierSlow: 'jedną ósmą', dop: 'jednej ósmej' }
  };
  U.MIANOWNIKI = [2, 3, 4, 5, 8];
  // Odpowiedzi do wyboru w „Jaka to część?”: t.opcjeD – mianowniki; zadania zapisane przed 28.12.2026 mają zawsze ½, ⅓, ¼.
  U.opcjeD = function (t) { return t.opcjeD || [2, 3, 4]; };
  U.opcjeNazw = function (t) {
    return U.opcjeD(t).map(function (d) { var N = U.NAZWY[d]; return N.sym + '\n' + N.slow + (N.pot !== N.slow && d !== 3 ? '\n(' + N.pot + ')' : ''); });
  };

  // Dowolny ułamek k/d (d do 6 oraz 8) – do zadania „Zamaluj pizzę”: symbol i słownie (mianownik i biernik: „zamaluj dwie trzecie”).
  var GLIFY = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘', '1/6': '⅙', '5/6': '⅚',
    '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞' };
  var GORA = ['', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷'], DOL = ['', '', '₂', '₃', '₄', '₅', '₆', '₇', '₈'];
  var MIAN = { 2: ['druga', 'drugie', 'drugich'], 3: ['trzecia', 'trzecie', 'trzecich'], 4: ['czwarta', 'czwarte', 'czwartych'], 5: ['piąta', 'piąte', 'piątych'], 6: ['szósta', 'szóste', 'szóstych'],
    8: ['ósma', 'ósme', 'ósmych'] };
  var LICZ = ['', 'jedna', 'dwie', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem'], LICZ_B = ['', 'jedną', 'dwie', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem'];
  U.ulamek = function (k, d) {
    var m = MIAN[d], f = k === 1 ? 0 : k < 5 ? 1 : 2;
    return {
      sym: GLIFY[k + '/' + d] || (GORA[k] + '⁄' + DOL[d]),
      slow: LICZ[k] + ' ' + m[f],
      bier: LICZ_B[k] + ' ' + (k === 1 ? m[0].replace(/a$/, 'ą') : m[f])
    };
  };
  var DOP_OBJ = { pizza: 'pizzy', czek: 'czekolady', pasek: 'odcinka', zbior: 'jabłek' };
  var BIER_OBJ = { pizza: 'tę pizzę', czek: 'tę czekoladę', pasek: 'ten odcinek', zbior: 'te jabłka' };
  var JEDN = { pizza: ['kawałek', 'kawałki', 'kawałków'], czek: ['kostka', 'kostki', 'kostek'], pasek: ['kratka', 'kratki', 'kratek'], zbior: ['jabłko', 'jabłka', 'jabłek'] };
  var CZESC = { pizza: ['kawałek', 'kawałki', 'kawałków'], czek: ['kostka', 'kostki', 'kostek'], pasek: ['część', 'części', 'części'], zbior: ['jabłko', 'jabłka', 'jabłek'] };

  // Nazwa kawałka zadania (mianownik, liczba mnoga, dopełniacz l.mn.) i w bierniku – do „zamaluj 2 kostki”.
  function jednostka(o) { return o.typ === 'czek' ? (o.kom ? JEDN.czek : CZESC.pizza) : CZESC[o.typ]; }
  var BIER = { kostka: ['kostkę', 'kostki', 'kostek'], kawałek: ['kawałek', 'kawałki', 'kawałków'], część: ['część', 'części', 'części'], jabłko: ['jabłko', 'jabłka', 'jabłek'] };

  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 18) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || TUSZ) + '" stroke="#fff" stroke-width="' + (o.obrys === false ? 0 : 4) + '" paint-order="stroke" pointer-events="none">' + esc(s) + '</text>';
  }
  function odm(n, f) { return Odmiana.odm(n, f[0], f[1], f[2]); }
  // „4 równe części”, „5 równych części”; duze – „4 RÓWNE części”
  var F_CZESC = ['część', 'części', 'części'], F_GRUPA = ['grupa', 'grupy', 'grup'], F_TALERZ = ['talerz', 'talerze', 'talerzy'];
  var F_RZECZY = [['cukierek', 'cukierki', 'cukierków'], ['naklejka', 'naklejki', 'naklejek'], ['kasztan', 'kasztany', 'kasztanów']];
  function ileRownych(n, f, duze) { var r = odm(n, ['równa', 'równe', 'równych']); return n + ' ' + (duze ? r.toUpperCase() : r) + ' ' + odm(n, f); }
  function wyszlo(n) { return odm(n, ['Wyszła ', 'Wyszły ', 'Wyszło ']); }
  function suma(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function powt(v, n) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a; }
  U.wartosc = function (u) { return u.k / u.d; };

  // ------------------------------------------------------------------ obiekt: jednostki i części

  // o = { typ: 'pizza' | 'czek' | 'pasek' | 'zbior', n (jednostki), czesci: [ile jednostek w części], zam: [numery części],
  //       czek: w (rzędy), k (kolumny), kom: każda kostka to osobna część; zbior: rozsyp (kolejność miejsc) }
  // Zwraca listę części, każda to lista numerów jednostek.
  U.czesci = function (o) {
    var wyn = [], j = 0;
    if (o.typ === 'zbior') { for (var z = 0; z < o.n; z++) wyn.push([z]); return wyn; }
    if (o.typ === 'czek') {
      if (o.kom) { for (var q = 0; q < o.w * o.k; q++) wyn.push([q]); return wyn; }
      o.czesci.forEach(function (ile) {
        var cz = [];
        for (var r = 0; r < o.w; r++) for (var c = j; c < j + ile; c++) cz.push(r * o.k + c);
        wyn.push(cz); j += ile;
      });
      return wyn;
    }
    o.czesci.forEach(function (ile) { var cz = []; for (var i = 0; i < ile; i++) cz.push(j + i); wyn.push(cz); j += ile; });
    return wyn;
  };
  U.ileCzesci = function (o) { return U.czesci(o).length; };
  U.rowne = function (o) { var c = U.czesci(o).map(function (x) { return x.length; }); return c.every(function (x) { return x === c[0]; }); };

  // Podział części na d równych grup (do zamalowania i podpowiedzi): numer grupy dla każdej części.
  // Czekolada z kostkami: grupy to całe kolumny (gdy się da) albo całe rzędy.
  U.grupy = function (o, d) {
    var P = U.ileCzesci(o);
    if (P === d) return powt(0, P).map(function (x, i) { return i; });   // każda część to osobna grupa (np. ⅛ tabliczki 2 × 4)
    if (o.typ === 'czek' && o.kom) {
      var wyn = [];
      for (var i = 0; i < P; i++) {
        var r = Math.floor(i / o.k), c = i % o.k;
        wyn.push(o.k % d === 0 ? Math.floor(c / (o.k / d)) : Math.floor(r / (o.w / d)));
      }
      return wyn;
    }
    var m = P / d, w2 = [];
    for (var j = 0; j < P; j++) w2.push(Math.floor(j / m));
    return w2;
  };
  U.grupa0 = function (o, d) { var g = U.grupy(o, d), w = []; g.forEach(function (x, i) { if (!x) w.push(i); }); return w; };

  // ------------------------------------------------------------------ rysunki

  // opt = { klik: kawałki do dotykania, zazn: zamalowane części (domyślnie o.zam), numery: numer na każdej części,
  //         liczby: liczba jednostek na każdej części, prowadnice: cienkie linie jednostek, grupy: kolor grupy dla części,
  //         grupaMocna: numer grupy zamalowanej mocnym kolorem, znacz: części obwiedzione na żółto }
  U.rys = function (o, opt) {
    opt = opt || {};
    if (o.typ === 'pizza') return rysPizza(o, opt);
    if (o.typ === 'czek') return rysCzek(o, opt);
    if (o.typ === 'pasek') return rysPasek(o, opt);
    return rysZbior(o, opt);
  };
  function zazn(o, opt) { return opt.zazn || o.zam || []; }
  function wypelnienie(o, opt, i) {
    var k = KOL[o.typ];
    if (opt.grupy) {
      var g = opt.grupy[i];
      if ((opt.grupaMocna != null && g === opt.grupaMocna) || (opt.grupyMocne && opt.grupyMocne.indexOf(g) >= 0)) return k.zam;
      return GRUPY[g % GRUPY.length];
    }
    return zazn(o, opt).indexOf(i) >= 0 ? k.zam : k.tlo;
  }
  function kawalek(i, opt, wnetrze) {
    if (!opt.klik) return '<g>' + wnetrze + '</g>';
    return '<g class="ul-kaw" data-i="' + i + '" data-tm-klik="1" role="button" tabindex="0" aria-label="kawałek ' + (i + 1) + '">' + wnetrze + '</g>';
  }

  function rysPizza(o, opt) {
    var S = 240, cx = 120, cy = 120, R = 98, k = KOL.pizza, out = [], a = 360 / o.n, st = o.start || 0;
    var pt = function (kat, r) { var t = (kat - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 10) + '" fill="' + k.brzeg + '" stroke="' + k.linia + '" stroke-width="2"/>');
    var j = 0;
    o.czesci.forEach(function (ile, i) {
      var a0 = (st + j) * a, a1 = (st + j + ile) * a, p0 = pt(a0, R), p1 = pt(a1, R), d;
      if (ile === o.n) d = 'M' + (cx - R) + ' ' + cy + 'A' + R + ' ' + R + ' 0 1 1 ' + (cx + R) + ' ' + cy + 'A' + R + ' ' + R + ' 0 1 1 ' + (cx - R) + ' ' + cy + 'Z';
      else d = 'M' + cx + ' ' + cy + 'L' + n1(p0[0]) + ' ' + n1(p0[1]) + 'A' + R + ' ' + R + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + n1(p1[0]) + ' ' + n1(p1[1]) + 'Z';
      var w = '<path class="ul-j" d="' + d + '" fill="' + wypelnienie(o, opt, i) + '" stroke="' + k.linia + '" stroke-width="3" stroke-linejoin="round"/>';
      if (opt.prowadnice) for (var u = 1; u < ile; u++) { var q = pt(a0 + u * a, R); w += '<line x1="' + cx + '" y1="' + cy + '" x2="' + n1(q[0]) + '" y2="' + n1(q[1]) + '" stroke="' + k.linia + '" stroke-width="1.3" stroke-dasharray="5 4" pointer-events="none"/>'; }
      if (opt.znacz && opt.znacz.indexOf(i) >= 0) w += '<path d="' + d + '" fill="none" stroke="' + ZOLTY + '" stroke-width="7" stroke-opacity=".8" pointer-events="none"/>';
      out.push(kawalek(i, opt, w));
      j += ile;
    });
    j = 0;
    o.czesci.forEach(function (ile, i) {
      var m = pt((st + j + ile / 2) * a, ile === o.n ? 0 : R * 0.62);
      if (opt.numery) out.push(txt(m[0], m[1] + 7, i + 1, { size: 20 }));
      if (opt.liczby) out.push(txt(m[0], m[1] + 7, ile, { size: 22, fill: GRUPY_MOC[i % 4] }));
      j += ile;
    });
    return { svg: out.join(''), w: S, h: S };
  }

  var KC = 46;   // kostka czekolady
  function rysCzek(o, opt) {
    var k = KOL.czek, X0 = 10, Y0 = 10, W = o.k * KC + 2 * X0, H = o.w * KC + 2 * Y0, out = [];
    var cz = U.czesci(o), czDla = {};
    cz.forEach(function (c, i) { c.forEach(function (j) { czDla[j] = i; }); });
    out.push('<rect x="' + (X0 - 3) + '" y="' + (Y0 - 3) + '" width="' + (o.k * KC + 6) + '" height="' + (o.w * KC + 6) + '" rx="6" fill="' + k.linia + '"/>');
    cz.forEach(function (c, i) {
      var w = c.map(function (j) {
        var x = X0 + (j % o.k) * KC, y = Y0 + Math.floor(j / o.k) * KC;
        return '<rect class="ul-j" x="' + x + '" y="' + y + '" width="' + KC + '" height="' + KC + '" fill="' + wypelnienie(o, opt, i) + '" stroke="' + k.siatka + '" stroke-width="1.5"/>' +
          '<rect x="' + (x + 7) + '" y="' + (y + 7) + '" width="' + (KC - 14) + '" height="' + (KC - 14) + '" rx="3" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2" pointer-events="none"/>';
      }).join('');
      out.push(kawalek(i, opt, w));
    });
    // grube linie między częściami
    var linie = '';
    for (var r = 0; r < o.w; r++) for (var c = 0; c < o.k; c++) {
      var j = r * o.k + c;
      if (c + 1 < o.k && czDla[j] !== czDla[j + 1]) linie += 'M' + (X0 + (c + 1) * KC) + ' ' + (Y0 + r * KC) + 'v' + KC;
      if (r + 1 < o.w && czDla[j] !== czDla[j + o.k]) linie += 'M' + (X0 + c * KC) + ' ' + (Y0 + (r + 1) * KC) + 'h' + KC;
    }
    if (linie) out.push('<path d="' + linie + '" stroke="' + k.linia + '" stroke-width="' + (o.kom ? 2.5 : 5) + '" stroke-linecap="round" pointer-events="none"/>');
    cz.forEach(function (c, i) {
      if (opt.znacz && opt.znacz.indexOf(i) >= 0) c.forEach(function (j) { out.push('<rect x="' + (X0 + (j % o.k) * KC + 3) + '" y="' + (Y0 + Math.floor(j / o.k) * KC + 3) + '" width="' + (KC - 6) + '" height="' + (KC - 6) + '" fill="none" stroke="' + ZOLTY + '" stroke-width="5" pointer-events="none"/>'); });
      if (opt.numery || opt.liczby) {
        var xs = c.map(function (j) { return X0 + (j % o.k + 0.5) * KC; }), ys = c.map(function (j) { return Y0 + (Math.floor(j / o.k) + 0.5) * KC; });
        var mx = suma(xs) / xs.length, my = suma(ys) / ys.length;
        out.push(txt(mx, my + 7, opt.liczby ? c.length : i + 1, { size: 21, fill: opt.liczby ? GRUPY_MOC[i % 4] : TUSZ }));
      }
    });
    return { svg: out.join(''), w: W, h: H };
  }

  function rysPasek(o, opt) {
    // o.dlug – stała długość całego odcinka (dwa „takie same odcinki” muszą być równe, na ile części by ich nie podzielić)
    var k = KOL.pasek, Uw = o.dlug ? o.dlug / o.n : Math.min(100, 440 / o.n), X0 = 16, W = o.n * Uw + 2 * X0, Y = 26, Hb = 26, out = [], j = 0;
    o.czesci.forEach(function (ile, i) {
      var x = X0 + j * Uw, w = '<rect class="ul-j" x="' + n1(x) + '" y="' + Y + '" width="' + n1(ile * Uw) + '" height="' + Hb + '" fill="' + wypelnienie(o, opt, i) + '" stroke="' + k.linia + '" stroke-width="2.5"/>';
      w += '<rect x="' + n1(x) + '" y="' + (Y - 16) + '" width="' + n1(ile * Uw) + '" height="' + (Hb + 32) + '" fill="#fff" fill-opacity="0"/>';   // większe pole do dotykania
      if (opt.prowadnice) for (var u = 1; u < ile; u++) w += '<line x1="' + n1(x + u * Uw) + '" y1="' + (Y + 3) + '" x2="' + n1(x + u * Uw) + '" y2="' + (Y + Hb - 3) + '" stroke="' + k.linia + '" stroke-width="1.3" stroke-dasharray="4 3" pointer-events="none"/>';
      if (opt.znacz && opt.znacz.indexOf(i) >= 0) w += '<rect x="' + n1(x + 2) + '" y="' + (Y + 2) + '" width="' + n1(ile * Uw - 4) + '" height="' + (Hb - 4) + '" fill="none" stroke="' + ZOLTY + '" stroke-width="5" pointer-events="none"/>';
      out.push(kawalek(i, opt, w));
      j += ile;
    });
    j = 0;
    var kreski = '';
    o.czesci.forEach(function (ile, i) {
      kreski += 'M' + n1(X0 + j * Uw) + ' ' + (Y - 10) + 'v' + (Hb + 20);
      var mx = X0 + (j + ile / 2) * Uw;
      if (opt.numery) out.push(txt(mx, Y + Hb + 30, i + 1, { size: 18 }));
      if (opt.liczby) out.push(txt(mx, Y + Hb + 30, ile, { size: 20, fill: GRUPY_MOC[i % 4] }));
      j += ile;
    });
    kreski += 'M' + n1(X0 + o.n * Uw) + ' ' + (Y - 10) + 'v' + (Hb + 20);
    out.push('<path d="' + kreski + '" stroke="' + k.linia + '" stroke-width="3" pointer-events="none"/>');
    return { svg: out.join(''), w: W, h: Y + Hb + (opt.numery || opt.liczby ? 40 : 18) };
  }

  // Jabłko (zamalowane – czerwone, niezamalowane – białe z szarym brzegiem) albo cukierek w kolorze.
  function jablko(x, y, r, kolor, cls) {
    var tlo = kolor === '#ffffff';
    return '<circle class="' + (cls || '') + '" cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="' + kolor + '" stroke="' + (tlo ? KOL.zbior.linia : '#a31515') + '" stroke-width="2"/>' +
      '<path d="M' + n1(x) + ' ' + n1(y - r) + ' q1 -' + n1(r * 0.45) + ' ' + n1(r * 0.35) + ' -' + n1(r * 0.6) + '" stroke="#6d4c2f" stroke-width="2" fill="none" pointer-events="none"/>' +
      '<path d="M' + n1(x + 2) + ' ' + n1(y - r - 3) + ' q' + n1(r * 0.5) + ' -' + n1(r * 0.35) + ' ' + n1(r * 0.8) + ' 0 q-' + n1(r * 0.5) + ' ' + n1(r * 0.3) + ' -' + n1(r * 0.8) + ' 0z" fill="#43a047" pointer-events="none"/>';
  }
  var CUKIERKI = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00897b'];
  function cukierek(x, y, i, r) {
    // Papierki zaczynają się pod cukierkiem (czubek w środku kółka) i wystają tylko trochę – każdy cukierek to wyraźna, osobna „kokardka”.
    r = r || 9;
    var c = CUKIERKI[i % CUKIERKI.length], w = Math.round(r * 0.5), h = Math.round(r * 0.6);
    return '<polygon points="' + n1(x - r * 0.3) + ',' + n1(y) + ' ' + n1(x - r - w) + ',' + n1(y - h) + ' ' + n1(x - r - w) + ',' + n1(y + h) + '" fill="' + c + '" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>' +
      '<polygon points="' + n1(x + r * 0.3) + ',' + n1(y) + ' ' + n1(x + r + w) + ',' + n1(y - h) + ' ' + n1(x + r + w) + ',' + n1(y + h) + '" fill="' + c + '" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>' +
      '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="' + c + '" stroke="#fff" stroke-width="1.5"/>';
  }

  function kolumnyZbioru(n) { return n <= 6 ? n : n <= 12 ? 6 : n <= 16 ? 8 : 10; }
  function rysZbior(o, opt) {
    // cukierki stoją dalej od siebie (szerokie papierki), żeby łatwo je było policzyć
    var kol = kolumnyZbioru(o.n), D = o.cuk ? 54 : 42, X0 = 12, Y0 = 18, W = kol * D + 2 * X0, H = Math.ceil(o.n / kol) * (o.cuk ? 44 : D) + Y0 + 4, out = [];
    for (var i = 0; i < o.n; i++) {
      var m = o.rozsyp ? o.rozsyp[i] : i, x = X0 + (m % kol + 0.5) * D, y = Y0 + (Math.floor(m / kol) + 0.5) * (o.cuk ? 44 : D);
      var w = o.cuk ? cukierek(x, y, i, 11) : jablko(x, y, 14, wypelnienie(o, opt, i), 'ul-j');
      if (opt.znacz && opt.znacz.indexOf(i) >= 0) w = '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="19" fill="' + ZOLTY + '" fill-opacity=".35"/>' + w;
      if (opt.klik) w = '<rect x="' + n1(x - D / 2) + '" y="' + n1(y - D / 2) + '" width="' + D + '" height="' + D + '" fill="#fff" fill-opacity="0"/>' + w;
      out.push(kawalek(i, opt, w));
    }
    return { svg: out.join(''), w: W, h: H };
  }

  // Talerze: n przedmiotów (jabłka albo cukierki) rozkładamy po równo na g talerzy.
  // s = { n, g, rozdane, zazn: talerz obwiedziony, kolorowe: ile zamalowanych jabłek na talerzu 0, jablka, pyt: '?' pod talerzem, ileRozdane }
  U.talerze = function (s) {
    var out = [], m = s.n / s.g, D = 34, kol = m <= 3 ? m : m <= 9 ? 3 : 4, wiersze = Math.ceil(m / kol), PW = kol * D + 26, PH = wiersze * D + 26, GAP = 18;
    var naRzad = s.g > 5 ? Math.ceil(s.g / 2) : s.g, rzTal = Math.ceil(s.g / naRzad), dodW = PH + (s.pyt || s.podpisy ? 40 : 16);   // 8 talerzy – dwa rzędy po 4
    var W = Math.max(naRzad * PW + (naRzad - 1) * GAP + 20, 240), y0 = 14, out2 = [];
    var rzad = s.rozdane ? 0 : Math.min(10, s.n), wRz = s.rozdane ? 0 : Math.ceil(s.n / 10);
    if (!s.rozdane) {
      for (var i = 0; i < s.n; i++) {
        var x = W / 2 - (rzad * D) / 2 + (i % 10 + 0.5) * D, y = y0 + (Math.floor(i / 10) + 0.5) * D;
        out.push(s.jablka ? jablko(x, y, 11, i < (s.kolorowe || 0) ? KOL.zbior.zam : '#ffffff') : cukierek(x, y, i, 8));
      }
      y0 += wRz * D + 22;
      out.push('<path d="M' + (W / 2) + ' ' + (y0 - 18) + 'v12" stroke="' + TUSZ + '" stroke-width="2.5"/>' + '<polygon points="' + (W / 2 - 6) + ',' + (y0 - 7) + ' ' + (W / 2 + 6) + ',' + (y0 - 7) + ' ' + (W / 2) + ',' + (y0 + 1) + '" fill="' + TUSZ + '"/>');
      y0 += 8;
    }
    var x0 = (W - (naRzad * PW + (naRzad - 1) * GAP)) / 2, gora = y0;
    for (var t = 0; t < s.g; t++) {
      var px = x0 + (t % naRzad) * (PW + GAP), z = s.zazn === t;
      y0 = gora + Math.floor(t / naRzad) * dodW;
      out2.push('<rect x="' + n1(px) + '" y="' + y0 + '" width="' + PW + '" height="' + PH + '" rx="' + Math.min(26, PH / 2) + '" fill="#eef2f8" stroke="' + (z ? ZOLTY : '#9aa3b2') + '" stroke-width="' + (z ? 5 : 2.5) + '"/>');
      if (s.rozdane) {
        var ile = s.ileRozdane != null ? Math.min(m, s.ileRozdane) : m;
        for (var j = 0; j < ile; j++) {
          var ix = px + 13 + (j % kol + 0.5) * D, iy = y0 + 13 + (Math.floor(j / kol) + 0.5) * D, nr = j * s.g + t;
          out2.push(s.jablka ? jablko(ix, iy, 11, (t === 0 && j < (s.kolorowe || 0)) ? KOL.zbior.zam : (s.kolorowe ? '#ffffff' : KOL.zbior.zam)) : cukierek(ix, iy, nr, 8));
        }
      }
      if (s.pyt && z) out2.push(txt(px + PW / 2, y0 + PH + 26, s.pyt, { size: 22, fill: CZER }));
      else if (s.podpisy) out2.push(txt(px + PW / 2, y0 + PH + 24, s.podpisy[t] || '', { size: 17, fill: '#5b6475' }));
    }
    return { svg: out.concat(out2).join(''), w: W, h: gora + (rzTal - 1) * dodW + PH + (s.pyt || s.podpisy ? 36 : 12) };
  };

  // Dwa obrazki obok siebie (pizze) albo jeden pod drugim (odcinki), z podpisami.
  U.dwa = function (s) {
    var a = U.rys(s.a, s.optA || {}), b = U.rys(s.b, s.optB || {}), pion = s.a.typ === 'pasek', out = [], W, H;
    if (pion) {
      W = Math.max(a.w, b.w) + 60; H = a.h + b.h + 20;
      out.push(txt(22, a.h / 2 + 8, s.et ? s.et[0] : 'A', { size: 22 }) + '<g transform="translate(50,0)">' + a.svg + '</g>');
      out.push(txt(22, a.h + 20 + b.h / 2 + 8, s.et ? s.et[1] : 'B', { size: 22 }) + '<g transform="translate(50,' + (a.h + 20) + ')">' + b.svg + '</g>');
    } else {
      W = a.w + b.w + 30; H = Math.max(a.h, b.h) + 34;
      out.push('<g>' + a.svg + '</g><g transform="translate(' + (a.w + 30) + ',0)">' + b.svg + '</g>');
      out.push(txt(a.w / 2, H - 6, s.et ? s.et[0] : 'A', { size: 22 }) + txt(a.w + 30 + b.w / 2, H - 6, s.et ? s.et[1] : 'B', { size: 22 }));
    }
    return { svg: out.join(''), w: W, h: H };
  };

  // W podpowiedzi rysunek jest powiększony – okno podpowiedzi ma szerokość 920 jednostek (PodpRysuj), a obrazki tematu ok. 250.
  U.podpRys = function (s) {
    var r = s.co === 'talerze' ? U.talerze(s) : s.co === 'dwa' ? U.dwa(s) : U.rys(s.o, s);
    var f = Math.min(3, 760 / r.w, 400 / r.h);
    return { svg: '<g transform="scale(' + n1(f * 100) / 100 + ')">' + r.svg + '</g>', w: n1(r.w * f), h: n1(r.h * f) };
  };
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-ul', U.podpRys);

  // Szerokość na ekranie (--ul-w): pizza zawsze ok. 220 px, kostki czekolady trochę większe niż w rysunku, reszta 1 : 1.
  var SKALA = { pizza: 220 / 240, czek: 1.15, pasek: 1, zbior: 1 };
  function owin(r, o, klasa, et) {
    var sz = Math.round(r.w * SKALA[o.typ] * (/ul-svg-dwa/.test(klasa || '') && o.typ === 'pizza' ? 0.85 : 1));
    return '<svg class="ul-svg ul-svg-' + o.typ + (klasa ? ' ' + klasa : '') + '" style="--ul-zam:' + KOL[o.typ].zam + ';--ul-w:' + sz + 'px" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(et || '') + '">' + r.svg + '</svg>';
  }
  function rys(o, opt, et, klasa) { return el('div', { class: 'ul-rys', html: owin(U.rys(o, opt), o, klasa, et) }); }

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  function mowaZ(s) { return s.replace(/½/g, 'jedna druga').replace(/⅓/g, 'jedna trzecia').replace(/¼/g, 'jedna czwarta')
    .replace(/⅕/g, 'jedna piąta').replace(/⅛/g, 'jedna ósma').replace(/\s*\([^)]*\)/g, ''); }

  // Obiekt podzielony na d równych części po m jednostek (m = 1 – każda część to jeden kawałek).
  function obiektRowny(typ, d, m) {
    m = m || 1;
    if (typ === 'zbior') return { typ: 'zbior', n: d * m, zam: [] };
    if (typ === 'czek') {
      if (m === 1) return { typ: 'czek', w: los([1, 2, 2, 3]), k: d, czesci: powt(1, d), zam: [] };
      return null;
    }
    return { typ: typ, n: d * m, czesci: powt(1, d * m), zam: [], start: typ === 'pizza' ? 0 : 0 };
  }
  // Tabliczki czekolady z kostkami, które da się podzielić na d równych grup całymi kolumnami albo rzędami.
  var TABLICZKI = { 2: [[2, 4], [2, 3], [3, 4], [2, 6], [3, 2]], 3: [[2, 3], [3, 4], [2, 6], [3, 3]], 4: [[2, 4], [3, 4], [4, 4], [2, 8]],
    5: [[1, 5], [2, 5], [3, 5], [5, 2]], 8: [[2, 4], [1, 8], [2, 8]] };
  function czekKostki(d, maly) {
    var lista = TABLICZKI[d].filter(function (x) { return !maly || x[0] * x[1] <= 8; });
    var wk = los(lista.length ? lista : TABLICZKI[d]);
    return { typ: 'czek', w: wk[0], k: wk[1], kom: true, zam: [] };
  }

  // Nierówny podział n jednostek na p części (co najmniej dwie części różnej wielkości), wymieszany.
  var NIEROWNE = {
    2: [[2, 6], [3, 5], [1, 3], [5, 7], [4, 8], [2, 4], [1, 5]],
    3: [[3, 4, 5], [2, 5, 5], [2, 3, 7], [1, 2, 3], [2, 2, 4], [3, 3, 6]],
    4: [[2, 3, 3, 4], [2, 2, 4, 4], [1, 2, 2, 3], [3, 3, 2, 4], [1, 1, 3, 3]]
  };

  var GEN = {
    'u-nazwij': function (u) {
      var poz = u.poziom, d = los(poz === 1 ? [2, 3, 4] : U.MIANOWNIKI), typ, o, m;
      if (poz === 1) {
        typ = los(['pizza', 'czek', 'pasek']);
        o = obiektRowny(typ, d);
        o.zam = [li(0, d - 1)];
        if (typ === 'pizza') o.start = 0;
      } else if (poz === 2) {
        typ = los(['pizza', 'czek', 'pasek', 'zbior']);
        if (typ === 'zbior') { m = d === 8 ? 2 : li(2, 3); o = obiektRowny('zbior', d, m); o.zam = powt(0, m).map(function (x, i) { return i; }); }
        else { o = obiektRowny(typ, d); o.zam = [li(0, d - 1)]; if (typ === 'pizza') { o.n = d * 2; o.czesci = powt(2, d); o.start = li(0, 1); } }
      } else {
        typ = los(['pizza', 'czek', 'pasek', 'zbior']);
        if (typ === 'czek') { o = czekKostki(d); o.zam = U.grupa0(o, d); }
        else {
          m = typ === 'zbior' ? li(2, d === 8 ? 2 : d === 5 ? 3 : 4) : d === 8 ? 1 : (d >= 4 ? 2 : li(2, 3));   // najwyżej 12 kawałków i 16 jabłek
          o = obiektRowny(typ, d, m);
          var start = typ === 'zbior' ? 0 : li(0, d - 1) * m;
          o.zam = powt(0, m).map(function (x, i) { return start + i; });
          if (typ === 'zbior') o.rozsyp = Util.tasuj(powt(0, o.n).map(function (x, i) { return i; }));
        }
      }
      var pol = typ === 'zbior' ? 'Jaka część jabłek jest czerwona?' : 'Jaka część ' + DOP_OBJ[typ] + ' jest zamalowana?';
      // do wyboru dobra odpowiedź i dwie inne, od największego kawałka
      var opcje = poz === 1 ? [2, 3, 4] : [d].concat(Util.tasuj(U.MIANOWNIKI.filter(function (x) { return x !== d; })).slice(0, 2)).sort();
      var nazwy = opcje.map(function (x) { return U.NAZWY[x].slow; });
      return zadanie('u-nazwij', 'un:' + typ + ':' + d + ':' + JSON.stringify(o), pol, pol + ' Wybierz: ' + nazwy[0] + ', ' + nazwy[1] + ' albo ' + nazwy[2] + '.',
        [{ odp: opcje.indexOf(d) }], { o: o, d: d, m: o.zam.length, opcjeD: opcje });
    },

    'u-rowne': function (u) {
      var poz = u.poziom, typ = los(['pizza', 'czek', 'pasek']), rowne = Util.random() < 0.5;
      var p = poz === 1 ? 2 : poz === 2 ? los([3, 4]) : los([2, 3, 4]), czesci;
      var jedn = typ === 'czek' ? (p === 2 ? los([4, 6]) : p * 2) : (p === 2 ? (poz === 1 ? 8 : 12) : 12);
      if (rowne) czesci = powt(jedn / p, p);
      else {
        // nierówny podział tej samej liczby jednostek; na prostym poziomie wyraźnie nierówny (jeden kawałek co najmniej 2 razy większy)
        var mozl = NIEROWNE[p].filter(function (c) { return suma(c) === jedn && (poz > 1 || Math.max.apply(null, c) >= 2 * Math.min.apply(null, c)); });
        czesci = Util.tasuj(los(mozl).slice());
      }
      var o = typ === 'czek' ? { typ: 'czek', w: los([2, 2, 3]), k: jedn, czesci: czesci, zam: [] } : { typ: typ, n: jedn, czesci: czesci, zam: [], start: typ === 'pizza' ? li(0, jedn - 1) : 0 };
      if (typ === 'czek' && o.k > 6) o.w = 2;
      var pol, mowa, opcje;
      if (poz < 3) {
        pol = 'Czy ' + BIER_OBJ[typ] + ' podzielono na równe części?';
        mowa = pol;
        opcje = ['tak – równe', 'nie – nierówne'];
      } else {
        // przy nierównym podziale nie zamalowujemy kawałka, który przypadkiem jest dokładnie 1/p całości
        o.zam = [los(powt(0, p).map(function (_, i) { return i; }).filter(function (i) { return rowne || czesci[i] * p !== jedn; }))];
        var N = U.NAZWY[p];
        pol = 'Czy zamalowana część to ' + N.sym + ' (' + N.slow + ') ' + DOP_OBJ[typ] + '?';
        mowa = 'Czy zamalowana część to ' + N.slow + ' ' + DOP_OBJ[typ] + '?';
        opcje = ['tak – to jest ' + N.sym, 'nie – to nie jest ' + N.sym];
      }
      return zadanie('u-rowne', 'ur:' + typ + ':' + czesci.join(',') + ':' + o.zam.join(','), pol, mowa, [{ odp: rowne ? 0 : 1 }], { o: o, p: p, rownyPodzial: rowne, opcjeTekst: opcje, pytUlamek: poz === 3 });
    },

    'u-zamaluj': function (u) {
      var poz = u.poziom, d = los(poz === 1 ? [2, 3, 4] : U.MIANOWNIKI), typ, o;
      if (poz === 1) { typ = los(['pizza', 'czek', 'pasek']); o = obiektRowny(typ, d); }
      else if (poz === 2) {
        typ = los(['pizza', 'czek', 'pasek']);
        if (typ === 'czek') o = czekKostki(d, true);
        else o = obiektRowny(typ, d, d === 8 ? 1 : d === 5 ? 2 : typ === 'pizza' ? (d === 4 ? 2 : los([2, 3])) : los([2, 3]));
      } else {
        typ = los(['pizza', 'czek', 'zbior', 'zbior']);
        if (typ === 'czek') o = czekKostki(d);
        else if (typ === 'pizza') o = obiektRowny('pizza', d, Math.floor(12 / d));
        else o = obiektRowny('zbior', d, li(2, { 2: 5, 3: 5, 4: 4, 5: 3, 8: 2 }[d]));
      }
      var N = U.NAZWY[d], P = U.ileCzesci(o), odp = P / d;
      var co = typ === 'zbior' ? 'jabłek' : DOP_OBJ[typ];
      var pol = 'Zamaluj ' + N.sym + ' (' + N.bierSlow + (d === 4 ? ' – ćwiartkę' : '') + ') ' + co + '.';
      return zadanie('u-zamaluj', 'uz:' + typ + ':' + d + ':' + P + ':' + (o.w || '') + 'x' + (o.k || ''), pol + ' Dotykaj kawałków.', 'Zamaluj ' + N.bierSlow + ' ' + co + '. Dotykaj kawałków.',
        [{ odp: odp }], { o: o, d: d, zazn: [], polecenieDruk: pol + ' Pokoloruj kawałki kredką.' });
    },

    // Zamaluj k/d pizzy (d do 6 oraz 8). Poziom 1: ½ … ⅙ i ⅛ na pizzy z d kawałkami. Poziom 2: ⅔, ¾, ⅗, ⅜ …, czasem ½ na pizzy
    // z 4 kawałkami albo 2/4. Poziom 3: na zmianę zwykłe k/d i pizza z większą liczbą kawałków (½ z 6, ⅔ z 6, ¾ z 8, 2/4 z 8).
    'u-pizza': function (u) {
      var poz = u.poziom, k, d, n;
      if (poz === 1) { d = los([2, 3, 4, 5, 6, 8]); k = 1; n = d; }
      else if (poz === 2 && Util.random() < 0.25) { var r2 = los([[1, 2, 4], [2, 4, 4]]); k = r2[0]; d = r2[1]; n = r2[2]; }
      else if (poz === 2 || Util.random() < 0.5) { d = los([3, 4, 5, 6, 8]); k = Util.random() < 0.2 ? 1 : li(2, d - 1); n = d; }
      else { var r3 = los([[1, 2, 4], [1, 2, 6], [1, 2, 8], [2, 4, 8], [2, 4, 4], [1, 3, 6], [2, 3, 6], [1, 4, 8], [3, 4, 8]]); k = r3[0]; d = r3[1]; n = r3[2]; }
      var F = U.ulamek(k, d), o = obiektRowny('pizza', n), odp = k * n / d;
      var pol = 'Zamaluj ' + F.sym + ' (' + F.bier + ') pizzy.';
      return zadanie('u-pizza', 'upz:' + k + '/' + d + ':' + n, pol + ' Dotykaj kawałków.', 'Zamaluj ' + F.bier + ' pizzy. Dotykaj kawałków.',
        [{ odp: odp }], { o: o, d: d, k: k, zazn: [], polecenieDruk: pol + ' Pokoloruj kawałki kredką.' });
    },

    'u-z-liczby': function (u) {
      var poz = u.poziom, d, n, wariant = 'zwykle';
      if (poz === 1) { d = 2; n = 2 * li(1, 6); }
      else if (poz === 2) { d = los(U.MIANOWNIKI); n = d * li(d === 2 ? 2 : 1, Math.floor(20 / d)); }
      else {
        d = los(U.MIANOWNIKI);
        n = d * li(d === 2 ? 6 : d === 8 ? 2 : 3, { 2: 20, 3: 10, 4: 10, 5: 8, 8: 5 }[d]);
        wariant = los(['zwykle', 'tekst', 'tekst', 'odwrotne']);
      }
      var N = U.NAZWY[d], m = n / d, pol, mowa, et, odp = m, obraz = n <= 24 && wariant === 'zwykle';
      if (wariant === 'zwykle') {
        pol = 'Ile to jest ' + N.pot + ' (' + N.sym + ') z ' + n + '?';
        mowa = 'Ile to jest ' + N.pot + ' z ' + n + '?';
        et = N.sym + ' z ' + n + ' =';
      } else if (wariant === 'tekst') {
        var kto = los([['Ola', 'miała', 'dała'], ['Kuba', 'miał', 'dał'], ['Zosia', 'miała', 'dała'], ['Staś', 'miał', 'dał']]);
        var rzecz = los(F_RZECZY);
        pol = kto[0] + ' ' + kto[1] + ' ' + n + ' ' + odm(n, rzecz) + '. ' + T.wielka(N.bier) + ' (' + N.sym + ') ' + kto[2] + ' koledze. Ile ' + rzecz[2] + ' ' + kto[2] + '?';
        mowa = mowaZ(pol);
        et = 'Odpowiedź:';
      } else {
        odp = n;
        pol = T.wielka(N.pot) + ' (' + N.sym + ') jakiej liczby to ' + m + '?';
        mowa = T.wielka(N.pot) + ' jakiej liczby to ' + m + '?';
        et = 'Ta liczba to';
      }
      return zadanie('u-z-liczby', 'ul:' + wariant + ':' + d + ':' + n, pol, mowa, [{ odp: odp }], { d: d, n: n, m: m, wariant: wariant, obraz: obraz, et: et, rzecz: rzecz });
    },

    'u-porownaj': function (u) {
      var poz = u.poziom, a, b, typ = poz === 2 ? los(['pizza', 'pasek']) : 'pizza';
      if (poz === 1) { a = { d: 2, k: 1 }; b = { d: 4, k: 1 }; if (Util.random() < 0.5) { var x = a; a = b; b = x; } }
      else {
        if (Util.random() < 0.25) { a = { d: 4, k: 2 }; b = { d: 2, k: 1 }; }
        else { var para = Util.tasuj(U.MIANOWNIKI).slice(0, 2); a = { d: para[0], k: 1 }; b = { d: para[1], k: 1 }; }
        if (Util.random() < 0.5) { var y = a; a = b; b = y; }
      }
      var va = U.wartosc(a), vb = U.wartosc(b);
      var et = function (f) { return f.k === 2 ? 'dwie ćwiartki' : U.NAZWY[f.d].sym + ' – ' + U.NAZWY[f.d].pot; };
      var t;
      if (poz < 3) {
        var opcje = [et(a), et(b), 'tyle samo'];
        var pol = typ === 'pizza' ? 'Dwie takie same pizze. Która zamalowana część jest większa?' : 'Dwa takie same odcinki. Która zamalowana część jest dłuższa?';
        t = zadanie('u-porownaj', 'up:' + typ + ':' + a.d + a.k + ':' + b.d + b.k, pol, pol, [{ odp: va > vb ? 0 : va < vb ? 1 : 2 }], { obj: typ, a: a, b: b, opcjeTekst: opcje });
      } else {
        var zap = function (f) { return f.k === 2 ? '¼ + ¼' : U.NAZWY[f.d].sym; };
        t = zadanie('u-porownaj', 'up3:' + a.d + a.k + ':' + b.d + b.k, 'Wstaw znak <, > albo =. Pomyśl o kawałkach tej samej pizzy.',
          'Wstaw znak: mniejsze, większe albo równa się. ' + mowaZ(zap(a)) + ' i ' + mowaZ(zap(b)) + ' tej samej pizzy.',
          [{ odp: va < vb ? 0 : va > vb ? 1 : 2 }], { obj: 'pizza', a: a, b: b, znaki: true, zapA: zap(a), zapB: zap(b) });
      }
      return t;
    }
  };
  U.GEN = GEN;

  // Pizza / odcinek z ułamkiem f = { d, k } zamalowanym (k kolejnych z d równych części).
  U.zUlamka = function (typ, f, dzielNa) {
    var n = dzielNa || f.d;
    var o = { typ: typ, n: n, czesci: powt(1, n), zam: [] };
    if (typ === 'pasek') o.dlug = 400;
    for (var i = 0; i < f.k * n / f.d; i++) o.zam.push(i);
    return o;
  };

  // ------------------------------------------------------------------ karta

  function wiersz(rzeczy) { return el('div', { class: 'tm-odp-wiersz ul-odp' }, rzeczy); }
  function etyk(s) { return el('span', { class: 'odpowiedz-etykieta ul-et', text: s }); }

  var KARTY = {
    'u-nazwij': function (t, i, k) {
      k.appendChild(rys(t.o, {}, 'obrazek'));
      k.appendChild(T.opcje(t, i, 0, U.opcjeNazw(t), 'tm-opcje-ul'));
    },
    'u-rowne': function (t, i, k) {
      k.appendChild(rys(t.o, {}, 'obrazek'));
      k.appendChild(T.opcje(t, i, 0, t.opcjeTekst, 'tm-opcje-ul2'));
    },
    'u-zamaluj': function (t, i, k) {
      k.appendChild(rys(t.o, { klik: true, zazn: [] }, 'obrazek do zamalowania', 'ul-klik'));
      k.appendChild(el('p', { class: 'ul-info tm-ekran', text: '👆 Dotknij kawałka, żeby go zamalować. Drugie dotknięcie zmazuje.' }));
    },
    'u-pizza': function (t, i, k) { KARTY['u-zamaluj'](t, i, k); },
    'u-z-liczby': function (t, i, k) {
      if (t.obraz) k.appendChild(el('div', { class: 'ul-rys', html: owin(U.rys({ typ: 'zbior', n: t.n, cuk: true, zam: [] }, {}), { typ: 'zbior' }, 'ul-svg-cuk', t.n + ' ' + odm(t.n, F_RZECZY[0])) }));
      k.appendChild(wiersz([etyk(t.et), T.pole(t, i, 0, { dl: 2, aria: 'odpowiedź' })]));
    },
    'u-porownaj': function (t, i, k) {
      if (t.znaki) {
        k.appendChild(el('div', { class: 'ul-wzor' }, [el('span', { text: t.zapA }), el('span', { class: 'ul-kratka', text: '?' }), el('span', { text: t.zapB })]));
        k.appendChild(T.opcje(t, i, 0, ['<', '>', '='], 'tm-opcje-ul-znak'));
        return;
      }
      var r = U.dwa({ a: U.zUlamka(t.obj, t.a), b: U.zUlamka(t.obj, t.b), et: ['A', 'B'] });
      k.appendChild(el('div', { class: 'ul-rys', html: owin(r, { typ: t.obj }, 'ul-svg-dwa', 'dwa obrazki') }));
      k.appendChild(T.opcje(t, i, 0, ['A: ' + t.opcjeTekst[0], 'B: ' + t.opcjeTekst[1], t.opcjeTekst[2]], 'tm-opcje-ul2 ul-op3'));
    }
  };

  var ZAMAL = { 'u-zamaluj': 1, 'u-pizza': 1 };   // zadania, w których dotyka się kawałków
  function odswiez(k, t) {
    if (ZAMAL[t.rodzaj]) {
      // kopia na kartkę pracy ma pole wyczyszczone (w = null) – wtedy nic nie jest zamalowane
      var gotowe = t.rozwiazane || t.pola[0].dobre, z = t.pola[0].w === null && !gotowe ? [] : (t.zazn || []);
      Array.prototype.forEach.call(k.querySelectorAll('.ul-kaw'), function (g) {
        var wyb = z.indexOf(+g.dataset.i) >= 0;
        g.classList.toggle('ul-wyb', wyb);
        g.setAttribute('aria-pressed', wyb ? 'true' : 'false');
        if (gotowe) { g.removeAttribute('data-tm-klik'); g.removeAttribute('tabindex'); g.removeAttribute('role'); g.classList.add('ul-gotowe'); }
      });
      var svg = k.querySelector('.ul-klik');
      if (svg) svg.classList.toggle('ul-zle', !!t.pola[0].zle);
    }
  }

  // Wartość pola: liczba zamalowanych kawałków (nic → puste).
  U.wartoscZamalowania = function (t) { return (t.zazn || []).length ? t.zazn.length : ''; };

  function klik(e, t, k) {
    if (!ZAMAL[t.rodzaj] || t.pola[0].dobre) return;
    var g = e.target.closest && e.target.closest('.ul-kaw[data-tm-klik]');
    if (!g) return;
    var i = +g.dataset.i;
    t.zazn = t.zazn || [];
    var j = t.zazn.indexOf(i);
    if (j >= 0) t.zazn.splice(j, 1); else t.zazn.push(i);
    if (window.App && App.sesja) Session.ustawPole(App.sesja, +k.dataset.nr, 0, U.wartoscZamalowania(t));
    if (window.Sounds && Sounds.klik) Sounds.klik();
    T.poZmianie();
  }

  // ------------------------------------------------------------------ podpowiedzi

  function sc(o, opt) { var s = { typ: 'tm-ul', co: 'obj', o: o }; for (var x in opt) s[x] = opt[x]; return s; }
  function bezZam(o) { var c = JSON.parse(JSON.stringify(o)); c.zam = []; return c; }

  var PODP = {
    'u-nazwij': function (t) {
      var o = t.o, d = t.d, N = U.NAZWY[d], P = U.ileCzesci(o), m = t.m, k = [], jed = jednostka(o);
      var zapis = '1 z ' + d + ' → ?';
      if (o.typ === 'zbior') {
        k.push(krok('Policz wszystkie jabłka: ' + P + '. Czerwonych jest ' + m + '.', sc(o, {}), ['wszystkie: ' + P, 'czerwone: ' + m]));
        k.push(krok('Rozłóż jabłka na talerze po ' + m + ' – tyle, ile jest czerwonych. Czerwone idą na pierwszy talerz.',
          { typ: 'tm-ul', co: 'talerze', n: P, g: d, rozdane: true, jablka: true, kolorowe: m, zazn: 0 }, [P + ' : ' + m + ' = ' + d + ' ' + odm(d, F_TALERZ)]));
        k.push(krok(wyszlo(d) + ileRownych(d, F_GRUPA) + '. Czerwone jabłka to 1 grupa z ' + d + '. Taka część to ' + N.slow + '.', null, [zapis]));
        return { metoda: { id: 'tm-ul-nazwij', nazwa: 'Jaka to część?' }, kroki: k, zadanie: 'Czerwone = ? wszystkich jabłek' };
      }
      k.push(krok('Najpierw sprawdź, czy wszystkie kawałki są RÓWNE – tak, są takie same.', sc(o, { numery: P <= 12 }), ['równe części ✓']));
      if (m === 1) {
        k.push(krok('Całość podzielono na ' + ileRownych(d, F_CZESC) + '. Każda taka część to „' + N.slow + '”.', sc(bezZam(o), { numery: true }), [ileRownych(d, F_CZESC)]));
        k.push(krok('Zamalowana jest 1 część z ' + d + '. Zapisujemy to tak: na dole – na ile części dzielimy (' + d + '), na górze – ile bierzemy (1).', sc(o, { znacz: o.zam }), [zapis]));
      } else {
        var gr = U.grupy(o, d), g0 = gr[o.zam[0]];
        k.push(krok('Zamalowanych ' + jed[2] + ' jest ' + m + ' z ' + P + '. Połącz kawałki w równe grupy po ' + m + ' – tyle, ile jest zamalowanych.', sc(o, { grupy: gr, grupaMocna: g0 }), [P + ' : ' + m + ' = ' + d]));
        k.push(krok(wyszlo(d) + ileRownych(d, F_GRUPA) + ', a zamalowana jest 1 grupa z ' + d + '.', sc(o, { grupy: gr, grupaMocna: g0, znacz: o.zam }), [zapis]));
      }
      return { metoda: { id: 'tm-ul-nazwij', nazwa: 'Jaka to część?' }, kroki: k, zadanie: 'Zamalowane = ?' };
    },

    'u-rowne': function (t) {
      var o = t.o, k = [], jed = JEDN[o.typ], lic = U.czesci(o).map(function (c) { return c.length; });
      var co = o.typ === 'pizza' ? 'Cienkie linie dzielą pizzę na ' + o.n + ' małych, równych kawałeczków. Policz je w każdej części.'
        : o.typ === 'czek' ? 'Policz kostki czekolady w każdej części.' : 'Cienkie kreski dzielą odcinek na ' + o.n + ' równych kratek. Policz kratki w każdej części.';
      k.push(krok('Połowa, trzecia część i ćwiartka to zawsze RÓWNE kawałki – każdy dokładnie taki sam, nikt nie dostaje więcej.', sc(o, { numery: true })));
      k.push(krok(co, sc(o, { liczby: true, prowadnice: true }), [lic.join(' i ')]));
      var rowne = t.rownyPodzial;
      var wnio = rowne ? 'W każdej części jest tyle samo (' + lic[0] + ') – części są równe.'
        : 'Części mają różnie dużo ' + odm(5, jed) + ' – są NIERÓWNE. Większy kawałek ktoś dostałby niesprawiedliwie.';
      if (t.pytUlamek) wnio += ' ' + U.NAZWY[t.p].sym + ' to 1 z ' + t.p + ' RÓWNYCH części – ' + (rowne ? 'tu wszystko się zgadza.' : 'nierówny kawałek to nie jest ' + U.NAZWY[t.p].sym + '.');
      k.push(krok(wnio, null, [rowne ? 'tyle samo → równe' : 'różnie → nierówne']));
      return { metoda: { id: 'tm-ul-rowne', nazwa: 'Równe części' }, kroki: k, zadanie: 'Równe czy nierówne?' };
    },

    'u-zamaluj': function (t) {
      var o = bezZam(t.o), d = t.d, N = U.NAZWY[d], P = U.ileCzesci(o), m = P / d, k = [], gr = U.grupy(o, d);
      var jed = jednostka(o);
      k.push(krok(N.sym + ' (' + N.slow + ') znaczy: dzielimy całość na ' + ileRownych(d, F_CZESC, true) + ' i bierzemy 1 z nich. Na dole ułamka jest ' + d + ' – na tyle części dzielimy.', sc(o, { numery: P <= 12 }), [N.sym + ' = 1 z ' + d]));
      if (m === 1) {
        k.push(krok('Tu całość ma już dokładnie ' + ileRownych(d, jed) + '. Zamaluj 1 z nich – którykolwiek.', sc(o, { zazn: [0] }), ['1 z ' + d]));
      } else {
        k.push(krok('Wszystkich ' + jed[2] + ' jest ' + P + '. Podziel je na ' + ileRownych(d, F_GRUPA) + ' – każda grupa ma swój kolor.', sc(o, { grupy: gr }), [P + ' : ' + d + ' = ?']));
        k.push(krok('Zamaluj jedną całą grupę. Policz, ile ' + odm(5, jed) + ' w niej jest.', sc(o, { grupy: gr, grupaMocna: 0 }), [N.sym + ' z ' + P + ' = ?']));
      }
      return { metoda: { id: 'tm-ul-zamaluj', nazwa: 'Zamalowujemy część' }, kroki: k, zadanie: 'Zamaluj ' + N.sym };
    },

    'u-pizza': function (t) {
      var o = bezZam(t.o), d = t.d, kk = t.k, F = U.ulamek(kk, d), P = o.n, m = P / d, k = [], gr = U.grupy(o, d), pierwsze = [];
      for (var i = 0; i < kk; i++) pierwsze.push(i);
      k.push(krok(F.sym + ' (' + F.slow + '): dół ułamka (' + d + ') mówi, na ile RÓWNYCH części dzielimy pizzę. Góra (' + kk + ') mówi, ile takich części zamalować.', sc(o, { numery: P <= 12 }), [F.sym + ' = ' + kk + ' z ' + d]));
      if (m === 1) {
        k.push(krok('Ta pizza ma już ' + d + ' ' + odm(d, ['równy kawałek', 'równe kawałki', 'równych kawałków']) + '. Zamaluj ' + kk + ' z nich – ' + (kk === 1 ? 'którykolwiek' : 'dowolne') + '.', sc(o, { zazn: pierwsze }), [kk + ' z ' + d]));
        if (kk * 2 === d) k.push(krok('Zobacz: zamalowana jest połowa pizzy. ' + F.sym + ' to tyle samo co ½.', sc(o, { zazn: pierwsze, prowadnice: true }), [F.sym + ' = ½']));
      } else {
        var grupy = []; for (var g = 0; g < kk; g++) grupy.push(g);
        k.push(krok('Ta pizza ma ' + P + ' ' + odm(P, JEDN.pizza) + ', a ułamek mówi o ' + d + ' częściach. Połącz kawałki w ' + ileRownych(d, F_GRUPA) + ' – każda grupa ma swój kolor.', sc(o, { grupy: gr }), [P + ' : ' + d + ' = ?']));
        k.push(krok('Zamaluj ' + kk + ' ' + odm(kk, ['całą grupę', 'całe grupy', 'całych grup']) + '. Policz, ile to kawałków.', sc(o, { grupy: gr, grupyMocne: grupy }), [kk + ' ' + odm(kk, ['grupa', 'grupy', 'grup']) + ' po ? = ?']));
        if (kk * 2 === d || (d === 2 && P > 2)) k.push(krok('Zobacz: zamalowana jest połowa pizzy. ' + (d === 2 ? '½ to tyle samo co ' + U.ulamek(2, 4).sym + ' albo ' + U.ulamek(3, 6).sym + ' – zależy, na ile kawałków pokrojono pizzę.' : F.sym + ' to tyle samo co ½.'), sc(o, { grupy: gr, grupyMocne: grupy }), [F.sym + (d === 2 ? '' : ' = ½')]));
      }
      return { metoda: { id: 'tm-ul-pizza', nazwa: 'Zamalowujemy ułamek' }, kroki: k, zadanie: 'Zamaluj ' + F.sym };
    },

    'u-z-liczby': function (t) {
      var d = t.d, N = U.NAZWY[d], n = t.n, m = t.m, k = [], tal = function (o) { var s = { typ: 'tm-ul', co: 'talerze', n: n, g: d }; for (var x in o) s[x] = o[x]; return s; };
      if (t.wariant === 'odwrotne') {
        k.push(krok(T.wielka(N.pot) + ' to 1 z ' + d + ' równych części. Wyobraź sobie ' + d + ' ' + odm(d, F_TALERZ) + ' – na każdym jest tyle samo: ' + m + '.', tal({ rozdane: true, podpisy: powt(String(m), d) }), [d + ' ' + odm(d, F_TALERZ) + ' po ' + m]));
        k.push(krok('Cała liczba to wszystko ze wszystkich talerzy razem.', tal({ rozdane: true, podpisy: powt(String(m), d) }), [powt(String(m), d).join(' + ') + ' = ?', d + ' × ' + m + ' = ?']));
        return { metoda: { id: 'tm-ul-z-liczby', nazwa: 'Rozkładamy na talerze' }, kroki: k, zadanie: d + ' × ' + m + ' = ?' };
      }
      k.push(krok(T.wielka(N.pot) + ' (' + N.sym + ') z ' + n + ' to 1 z ' + d + ' równych części. Rozłóż ' + n + ' ' + odm(n, t.rzecz || F_RZECZY[0]) + ' na ' + d + ' ' + odm(d, F_TALERZ) + ' – po równo.' + (t.rzecz && t.rzecz[0] !== 'cukierek' ? ' Na rysunku zamiast ' + t.rzecz[2] + ' są cukierki.' : ''), tal({ rozdane: false }), [N.sym + ' z ' + n]));
      k.push(krok('Kładź po jednym cukierku na każdy talerz, po kolei, aż wszystkie się skończą.', tal({ rozdane: true, ileRozdane: Math.min(2, m) }), ['po 1 na każdy talerz']));
      k.push(krok('Wszystkie rozłożone. Policz cukierki na jednym talerzu – to jest ' + N.pot + ' z ' + n + '.', tal({ rozdane: true, zazn: 0, pyt: '?' }), [n + ' : ' + d + ' = ?']));
      return { metoda: { id: 'tm-ul-z-liczby', nazwa: 'Rozkładamy na talerze' }, kroki: k, zadanie: n + ' : ' + d + ' = ?' };
    },

    'u-porownaj': function (t) {
      var a = t.a, b = t.b, typ = t.obj, k = [];
      var ile = function (f) { return f.k === 2 ? '2 ćwiartki' : U.NAZWY[f.d].sym; };
      var sA = U.zUlamka(typ, a), sB = U.zUlamka(typ, b);
      var dwa = function (oa, ob, x) { var s = { typ: 'tm-ul', co: 'dwa', a: oa, b: ob, et: [ile(a), ile(b)] }; for (var q in x) s[q] = x[q]; return s; };
      k.push(krok('Narysuj ' + (typ === 'pasek' ? 'dwa takie same odcinki' : 'dwie takie same pizze') + '. ' + (typ === 'pasek' ? 'Pierwszy' : 'Pierwszą') + ' podziel na ' + ileRownych(a.d, F_CZESC) + ', ' + (typ === 'pasek' ? 'drugi' : 'drugą') + ' na ' + b.d + '.', dwa(bezZam(sA), bezZam(sB), { optA: { numery: true }, optB: { numery: true } }), [a.d + ' części i ' + b.d + ' części']));
      if (a.d !== b.d && a.k === 1 && b.k === 1) k.push(krok('Im na WIĘCEJ części dzielimy, tym MNIEJSZY jest każdy kawałek. Przy dzieleniu na ' + Math.max(a.d, b.d) + ' kawałki są mniejsze niż przy dzieleniu na ' + Math.min(a.d, b.d) + '.', dwa(sA, sB), [ile(a) + ' ? ' + ile(b)]));
      var maly = a.d > b.d ? a : b, duzy = a.d > b.d ? b : a;
      if (maly.d === 4 && duzy.d === 2) {
        var pol = { typ: typ, n: 4, czesci: [2, 2], zam: [0] };
        k.push(krok('Spójrz: ' + (a.k === 2 || b.k === 2 ? '2 ćwiartki zajmują tyle samo miejsca co połowa.' : 'w połowie mieszczą się 2 ćwiartki – połowa jest 2 razy większa od ćwiartki.'), sc(pol, { prowadnice: true }), ['½ = ¼ + ¼']));
      } else if (a.d === b.d) {
        k.push(krok('Zamalowane są takie same kawałki.', dwa(sA, sB), [ile(a) + ' = ' + ile(b)]));
      } else {
        k.push(krok('Porównaj zamalowane kawałki na rysunku – który zajmuje więcej miejsca?', dwa(sA, sB, { optA: { znacz: sA.zam }, optB: { znacz: sB.zam } }), [ile(a) + ' ? ' + ile(b)]));
      }
      return { metoda: { id: 'tm-ul-porownaj', nazwa: 'Co większe?' }, kroki: k, zadanie: ile(a) + ' ? ' + ile(b) };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'ulamki', nazwa: 'Ułamki', krotko: 'zadań z ułamków', ikona: '🍕',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jak trudno?',
    drobny: 'Połowa (½), trzecia część (⅓) i ćwiartka (¼) na pizzy, czekoladzie, odcinku i jabłkach, od poziomu „Średnie” także ⅕ i ⅛, a w „Zamaluj pizzę” ⅔, ⅗ czy ⅙. Podpowiedź pokazuje krok po kroku: dzielimy na równe części, liczymy, bierzemy. Punkt za zadanie (pół – z podpowiedzią).',
    liczby: [6, 8, 10],   // karty po 2 w rzędzie (ekran i kartka) – zawsze pełne rzędy
    rodzaje: {
      'u-nazwij': { ikona: '🍫', nazwa: 'Jaka to część?', opis: 'Na ile równych części podzielono? Ile zamalowano?', opisFormularz: '½, ⅓, ¼, ⅕ czy ⅛ pizzy, czekolady, odcinka albo jabłek jest zamalowane?' },
      'u-rowne': { ikona: '⚖️', nazwa: 'Równe części?', opis: 'Połowa i ćwiartka to zawsze RÓWNE kawałki.', opisFormularz: 'czy podzielono na równe części? nierówne kawałki to nie połówki' },
      'u-zamaluj': { ikona: '🖍️', nazwa: 'Zamaluj część', opis: 'Podziel na równe grupy i zamaluj jedną.', opisFormularz: 'zamaluj ½, ⅓, ¼, ⅕ albo ⅛ – dotykając kawałków' },
      'u-pizza': { ikona: '🍕', nazwa: 'Zamaluj pizzę', opis: 'Dół ułamka – na ile części, góra – ile zamalować.', opisFormularz: 'zamaluj ⅔, ⅗ albo ⅛ pizzy – dotykając kawałków; czasem ½ to 2 kawałki z 4' },
      'u-z-liczby': { ikona: '🍬', nazwa: 'Połowa z liczby', opis: 'Rozłóż po równo na talerze i policz jeden talerz.', opisFormularz: 'połowa z 12, ćwiartka z 20, ⅕ z 15 – rozkładamy cukierki na talerze' },
      'u-porownaj': { ikona: '🔍', nazwa: 'Co większe?', opis: 'Im więcej części, tym mniejszy kawałek.', opisFormularz: 'połowa czy ćwiartka tej samej pizzy – co większe?' }
    },
    poziomy: {
      1: { nazwa: 'Proste', opis: 'całość podzielona na 2, 3 albo 4 kawałki, połowa z małych liczb' },
      2: { nazwa: 'Średnie', opis: 'więcej kawałków, jabłka, także ⅕ i ⅛, części liczb do 20' },
      3: { nazwa: 'Trudne 💪', opis: 'grupy kawałków, zadania z treścią, porównywanie bez obrazka' }
    },
    domyslne: { rodzaje: ['u-nazwij', 'u-rowne', 'u-zamaluj', 'u-pizza', 'u-z-liczby', 'u-porownaj'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    odswiez: odswiez, klik: klik,
    klucz: function (k, t) {
      if (!ZAMAL[t.rodzaj]) return;
      var cel = t.rodzaj === 'u-pizza' ? powt(0, t.pola[0].odp).map(function (x, i) { return i; }) : U.grupa0(t.o, t.d);
      Array.prototype.forEach.call(k.querySelectorAll('.ul-kaw'), function (g) { g.classList.toggle('ul-wyb', cel.indexOf(+g.dataset.i) >= 0); });
    },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    pokaz: function (t) { if (ZAMAL[t.rodzaj]) { t.zazn = []; for (var i = 0; i < t.pola[0].odp; i++) t.zazn.push(i); } },
    odpowiedzTekst: function (t) {
      var o = t.pola[0].odp;
      if (t.rodzaj === 'u-nazwij') return U.opcjeNazw(t)[o].replace(/\n/g, ' ');
      if (t.rodzaj === 'u-rowne') return t.opcjeTekst[o];
      if (t.rodzaj === 'u-porownaj') return t.znaki ? t.zapA + ' ' + ['<', '>', '='][o] + ' ' + t.zapB : ['A', 'B', 'tyle samo'][o];
      if (ZAMAL[t.rodzaj]) return 'zamaluj ' + o + ' ' + odm(o, BIER[jednostka(t.o)[0]]);
      return String(o);
    },
    instrukcja: function (lista) {
      var ma = function (r) { return lista.some(function (t) { return t.rodzaj === r; }); };
      return 'Dotknij dobrej odpowiedzi' + (ma('u-z-liczby') ? ' albo wpisz liczbę w okienko' : '') + '.' +
        (ma('u-zamaluj') || ma('u-pizza') ? ' W zadaniach „Zamaluj” dotykaj kawałków – drugie dotknięcie zmazuje kawałek.' : '') + ' Pamiętaj: ułamek to zawsze RÓWNE części.';
    },
    instrukcjaDruk: function (lista) {
      var ma = function (r) { return lista.some(function (t) { return t.rodzaj === r; }); };
      return 'Zakreśl dobrą odpowiedź' + (ma('u-z-liczby') ? ' albo wpisz liczbę w okienko' : '') + '.' + (ma('u-zamaluj') || ma('u-pizza') ? ' W zadaniach „Zamaluj” pokoloruj kawałki kredką.' : '');
    },
    cwiczyc: {
      'u-nazwij': 'policz wszystkie równe części – ile ich jest, taki jest dół ułamka (2 – połowa, 3 – trzecia część, 4 – ćwiartka, 5 – jedna piąta, 8 – jedna ósma).',
      'u-rowne': 'połowa i ćwiartka to zawsze RÓWNE kawałki – porównuj, ile kostek albo kratek ma każda część.',
      'u-zamaluj': 'podziel kawałki na tyle równych grup, ile mówi dół ułamka, i zamaluj jedną grupę.',
      'u-pizza': 'dół ułamka mówi, na ile równych części dzielimy, a góra – ile części zamalować (⅔ = 2 z 3).',
      'u-z-liczby': 'rozkładaj po jednym na każdy talerz, aż się skończą – połowa z 12 to 12 : 2.',
      'u-porownaj': 'im na więcej części dzielimy, tym mniejszy kawałek: ½ > ⅓ > ¼ > ⅕ > ⅛.'
    }
  });

  window.Ulamki = U;
})();
