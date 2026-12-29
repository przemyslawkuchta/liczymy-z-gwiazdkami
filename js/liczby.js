/* liczby.js – temat „🔢 Liczby i ich własności” (klasy 1–3, 14.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań:
     l-parzyste  – czy liczba jest parzysta? która z liczb jest parzysta? jaka jest następna liczba parzysta?
     l-ciagi     – jaka liczba jest następna / której brakuje? (+2, +5, −3…; na poziomie 3 także skoki rosnące: +1, +2, +3…)
     l-os        – oś liczbowa: zaznacz liczbę (dotknięcie osi albo przyciski ◀ ▶) albo odczytaj liczbę przy strzałce,
     l-porownaj  – porównaj dwie liczby: <, = albo > (najpierw najwyższy rząd: setki, potem dziesiątki, potem jedności),
     l-zaokr     – zaokrąglanie do pełnych dziesiątek (klasa 3; „do której dziesiątki bliżej?”).
   Poziomy: 1 – liczby do 20, 2 – do 100, 3 – do 1000. Podpowiedzi mają tłumaczyć zagadnienie krok po kroku
   (prośba rodzica: „Skup się na bardzo dobrym wytłumaczeniu zagadnień”). */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los, krok = T.krok;
  var LB = {};

  var TUSZ = '#232a36', NIEB = '#2b59c3', ZIEL = '#2e9d5b', POM = '#ef7d17', CZER = '#d64545', FIOL = '#8e5cc9', ZOLTY = '#e0a800', SZARY = '#8a93a6';
  var ZNAKI = ['<', '=', '>'];
  var ZAK = { 1: 20, 2: 100, 3: 1000 };

  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 16) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || TUSZ) + '"' + (o.obrys ? ' stroke="#fff" stroke-width="4" paint-order="stroke"' : '') + '>' + esc(s) + '</text>';
  }
  function owin(r, klasa, et) {
    return '<svg class="lb-svg' + (klasa ? ' ' + klasa : '') + '" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(et || '') + '">' + r.svg + '</svg>';
  }
  function rys(r, klasa, et) { return el('div', { class: 'lb-rys', html: owin(r, klasa, et) }); }
  function odm(n, a, b, c) { return Odmiana.odm(n, a, b, c); }
  function parz(n) { return n % 2 === 0; }
  function nazwaParz(n) { return parz(n) ? 'parzysta' : 'nieparzysta'; }
  function luk(xa, xb, y, h, kol, et, o) {   // łuk-skok nad osią / nad kółkami, z grotem i napisem
    o = o || {};
    var xm = (xa + xb) / 2, out = ['<path d="M' + n1(xa) + ' ' + y + ' Q' + n1(xm) + ' ' + n1(y - 2 * h) + ' ' + n1(xb) + ' ' + y + '" fill="none" stroke="' + kol + '" stroke-width="' + (o.sw || 3) + '"' + (o.przer ? ' stroke-dasharray="6 4"' : '') + '/>'];
    var kier = xb > xa ? 1 : -1;
    out.push('<path d="M' + n1(xb) + ' ' + y + ' l' + (-kier * 9) + ' -9 l' + (kier * 2) + ' 11 Z" fill="' + kol + '"/>');
    if (et != null && et !== '') out.push(txt(xm, y - h - 6, et, { size: o.size || 16, fill: kol, obrys: true }));
    return out.join('');
  }

  // ------------------------------------------------------------------ rysunki

  // Oś liczbowa: o = { od, krok, ile (liczba odcinków), etykiety: [podpisane liczby], cel: strzałka „?”, celEt: napis pod celem,
  //   kropki: [{ v, kol, et }], skoki: [{ od, do, et, kol }], liczone: [{ v, et }] – małe numery pod kreskami (liczenie w podpowiedzi),
  //   pas: [od, do] – zaznaczony kawałek osi }
  var OSW = 520, OX0 = 34, OX1 = 486, OY = 78;
  LB.osX = function (o, v) { return OX0 + (v - o.od) / o.krok * ((OX1 - OX0) / o.ile); };
  LB.os = function (o) {
    var out = [], X = function (v) { return LB.osX(o, v); }, et = o.etykiety || [], H = OY + 50;
    if (o.pas) out.push('<rect x="' + n1(X(o.pas[0])) + '" y="' + (OY - 16) + '" width="' + n1(X(o.pas[1]) - X(o.pas[0])) + '" height="32" rx="6" fill="#fff4c2"/>');
    out.push('<line x1="' + (OX0 - 16) + '" y1="' + OY + '" x2="' + (OX1 + 16) + '" y2="' + OY + '" stroke="' + TUSZ + '" stroke-width="2.5"/>');
    out.push('<path d="M' + (OX1 + 26) + ' ' + OY + ' l-11 -6.5 v13 Z" fill="' + TUSZ + '"/>');
    var kreski = '', grube = '';
    for (var i = 0; i <= o.ile; i++) {
      var v = o.od + i * o.krok, x = n1(X(v)), pod = et.indexOf(v) >= 0;
      if (pod) grube += 'M' + x + ' ' + (OY - 13) + 'v26'; else kreski += 'M' + x + ' ' + (OY - 8) + 'v16';
      if (pod && v !== o.cel) out.push(txt(x, OY + 38, v, { size: 22 }));
    }
    out.push('<path d="' + kreski + '" stroke="' + TUSZ + '" stroke-width="1.6"/><path d="' + grube + '" stroke="' + TUSZ + '" stroke-width="2.8"/>');
    (o.liczone || []).forEach(function (p) { out.push(txt(X(p.v), OY + 36, p.et, { size: 13, fill: p.kol || POM, obrys: true })); });
    (o.skoki || []).forEach(function (s) { out.push(luk(X(s.od), X(s.do), OY - 6, Math.min(30, Math.max(12, Math.abs(X(s.do) - X(s.od)) * 0.45)), s.kol || POM, s.et, { size: 14, sw: 2.5 })); });
    (o.kropki || []).forEach(function (p) {
      out.push('<circle cx="' + n1(X(p.v)) + '" cy="' + OY + '" r="7" fill="' + (p.kol || NIEB) + '" stroke="#fff" stroke-width="2"/>');
      if (p.et != null) out.push(txt(X(p.v), OY + 36, p.et, { size: 20, fill: p.kol || NIEB, obrys: true }));
    });
    if (o.cel != null) {
      var xc = n1(X(o.cel));
      out.push('<path d="M' + xc + ' ' + (OY - 16) + ' l-9 -18 h18 Z" fill="' + NIEB + '"/>');
      if (o.celEt !== '') out.push(txt(xc, OY + 36, o.celEt != null ? o.celEt : '?', { size: 22, fill: NIEB, obrys: true }));
    }
    return { svg: out.join(''), w: OSW, h: H };
  };
  // Znacznik wybrany przez dziecko (zaznacz na osi): niebieska strzałka nad kreską.
  function znacznik(x, widoczny) {
    return '<g class="lb-znacznik"' + (widoczny ? '' : ' style="display:none"') + ' transform="translate(' + n1(x) + ',0)">' +
      '<circle cx="0" cy="' + OY + '" r="7" fill="' + NIEB + '" stroke="#fff" stroke-width="2"/>' +
      '<path d="M0 ' + (OY - 14) + ' l-10 -20 h20 Z" fill="' + NIEB + '"/></g>';
  }

  // Klocki w parach: s = { n, kol } – pary to słupki po dwa, klocek bez pary jest czerwony i podpisany.
  LB.pary = function (s) {
    var n = s.n, out = [], B = 24, G = 10, par = Math.floor(n / 2), sam = n % 2, X0 = 14, Y0 = 18;
    var W = Math.max(200, X0 * 2 + (par + sam) * (B + G) + (sam ? 40 : 0));
    if (!n) { out.push(txt(W / 2, 50, '0 klocków – żaden nie zostaje bez pary', { size: 15 })); return { svg: out.join(''), w: Math.max(W, 330), h: 80 }; }
    for (var i = 0; i < par; i++) {
      var x = X0 + i * (B + G);
      out.push('<rect x="' + (x - 4) + '" y="' + (Y0 - 4) + '" width="' + (B + 8) + '" height="' + (2 * B + 12) + '" rx="8" fill="none" stroke="' + ZIEL + '" stroke-width="2" stroke-dasharray="4 3"/>');
      out.push('<rect x="' + x + '" y="' + Y0 + '" width="' + B + '" height="' + B + '" rx="4" fill="#cfe0fb" stroke="' + NIEB + '" stroke-width="2"/>');
      out.push('<rect x="' + x + '" y="' + (Y0 + B + 4) + '" width="' + B + '" height="' + B + '" rx="4" fill="#cfe0fb" stroke="' + NIEB + '" stroke-width="2"/>');
    }
    if (sam) {
      var xs = X0 + par * (B + G);
      out.push('<rect x="' + xs + '" y="' + Y0 + '" width="' + B + '" height="' + B + '" rx="4" fill="#fbd0d0" stroke="' + CZER + '" stroke-width="2.5"/>');
      out.push(txt(xs + B + 6, Y0 + B + 22, 'bez pary', { size: 14, fill: CZER, anchor: 'start' }));
    }
    out.push(txt(X0, Y0 + 2 * B + 32, par + ' ' + odm(par, 'para', 'pary', 'par') + (sam ? ' i 1 klocek bez pary' : ' – każdy klocek ma parę'), { size: 15, anchor: 'start', fill: sam ? CZER : ZIEL }));
    return { svg: out.join(''), w: Math.max(W, 330), h: Y0 + 2 * B + 42 };
  };

  // Liczby z podświetloną ostatnią cyfrą i pasek cyfr 0–9 (parzyste zielone, nieparzyste pomarańczowe).
  // s = { liczby: [n…], pasek: bool, ostatnia: bool – podświetl ostatnią cyfrę, kolory: kolor cyfry według parzystości }
  LB.cyfry = function (s) {
    var out = [], y = 44, W = 360, liczby = s.liczby || [], C = 30;
    if (liczby.length) {
      var szer = liczby.map(function (n) { return String(n).length * C; }), razem = szer.reduce(function (a, b) { return a + b; }, 0) + (liczby.length - 1) * 40;
      var x = Math.max(14, (W - razem) / 2);
      liczby.forEach(function (n, j) {
        String(n).split('').forEach(function (c, i, tab) {
          var ost = i === tab.length - 1, xx = x + i * C, kol = ost && s.ostatnia ? (parz(+c) ? ZIEL : POM) : TUSZ;
          if (ost && s.ostatnia) out.push('<rect x="' + (xx + 1) + '" y="' + (y - 32) + '" width="' + (C - 2) + '" height="42" rx="7" fill="' + (parz(+c) ? '#d8f0df' : '#fde2c4') + '" stroke="' + kol + '" stroke-width="2"/>');
          out.push(txt(xx + C / 2, y, c, { size: 32, fill: kol }));
        });
        x += szer[j] + 40;
      });
    }
    var h = liczby.length ? y + 18 : 6;
    if (s.pasek) {
      var y2 = h + 26;
      for (var d = 0; d <= 9; d++) {
        var xx = 18 + d * 33, p = parz(d);
        out.push('<circle cx="' + (xx + 14) + '" cy="' + y2 + '" r="14" fill="' + (p ? '#d8f0df' : '#fde2c4') + '" stroke="' + (p ? ZIEL : POM) + '" stroke-width="2"/>');
        out.push(txt(xx + 14, y2 + 6, d, { size: 17, fill: p ? ZIEL : POM }));
      }
      out.push(txt(18, y2 + 36, '● parzyste: 0, 2, 4, 6, 8', { size: 14, anchor: 'start', fill: ZIEL }));
      out.push(txt(190, y2 + 36, '● nieparzyste: 1, 3, 5, 7, 9', { size: 14, anchor: 'start', fill: POM }));
      h = y2 + 46;
    }
    return { svg: out.join(''), w: W, h: h };
  };

  // Ciąg w kółkach ze skokami: s = { wyr: [liczby], brak: indeks luki, ile: ile skoków podpisać (od lewej), wszystkie: podpisz też skoki przy luce, wynik: pokaż liczbę w luce }
  LB.ciag = function (s) {
    var out = [], R = 25, D = 80, X0 = 36, Y = 82, n = s.wyr.length, W = X0 * 2 + (n - 1) * D;
    for (var i = 0; i < n - 1; i++) {
      var d = s.wyr[i + 1] - s.wyr[i], przyLuce = i === s.brak || i + 1 === s.brak, pod = przyLuce ? s.wszystkie : i < (s.ile || 0);
      if (!pod && !(przyLuce && s.pytanie)) continue;
      out.push(luk(X0 + i * D + 10, X0 + (i + 1) * D - 10, Y - R - 2, 16, przyLuce ? NIEB : POM, pod ? (d > 0 ? '+' : '−') + Math.abs(d) : '?', { size: 15 }));
    }
    s.wyr.forEach(function (v, i) {
      var x = X0 + i * D, luka = i === s.brak;
      out.push('<circle cx="' + x + '" cy="' + Y + '" r="' + R + '" fill="' + (luka ? '#fff4c2' : '#eef3fc') + '" stroke="' + (luka ? ZOLTY : NIEB) + '" stroke-width="2.5"' + (luka ? ' stroke-dasharray="5 4"' : '') + '/>');
      out.push(txt(x, Y + 6, luka && !s.wynik ? '?' : v, { size: String(v).length > 3 ? 15 : 18, fill: luka ? CZER : TUSZ }));
    });
    return { svg: out.join(''), w: W, h: Y + R + 10 };
  };

  // Tabelka S | D | J: s = { liczby: [a, b], kol: indeks kolumny do podświetlenia, cyfr: 2 albo 3 }
  LB.tabela = function (s) {
    var out = [], C = 58, X0 = 24, Y0 = 34, R = 46, cyfr = s.cyfr || 3, kolory = [NIEB, POM, ZIEL].slice(3 - cyfr), naz = ['S', 'D', 'J'].slice(3 - cyfr);
    naz.forEach(function (h, i) {
      if (s.kol === i) out.push('<rect x="' + (X0 + i * C) + '" y="6" width="' + C + '" height="' + (Y0 + s.liczby.length * R - 4) + '" rx="8" fill="#fff4c2" stroke="' + ZOLTY + '" stroke-width="2"/>');
      out.push(txt(X0 + i * C + C / 2, 26, h, { size: 18, fill: kolory[i] }));
    });
    s.liczby.forEach(function (n, r) {
      var y = Y0 + r * R;
      out.push('<rect x="' + X0 + '" y="' + y + '" width="' + cyfr * C + '" height="' + (R - 6) + '" rx="6" fill="none" stroke="#aab4c5"/>');
      var str = String(n);
      while (str.length < cyfr) str = ' ' + str;
      str.split('').forEach(function (c, i) { out.push(txt(X0 + i * C + C / 2, y + 30, c.trim(), { size: 25, fill: kolory[i] })); });
    });
    var leg = cyfr === 3 ? 'S – setki, D – dziesiątki, J – jedności' : 'D – dziesiątki, J – jedności';
    out.push(txt(X0 + cyfr * C + 16, Y0 + 30, leg, { size: 13, anchor: 'start', fill: SZARY, waga: 500 }));
    return { svg: out.join(''), w: X0 + cyfr * C + 16 + (cyfr === 3 ? 250 : 175), h: Y0 + s.liczby.length * R + 4 };
  };

  // Znak między liczbami z podpisami „mniejsza / większa” i otwartą paszczą krokodyla do większej.
  LB.znak = function (s) {
    var out = [], a = s.a, b = s.b, z = s.z, W = 360, y = 60;
    out.push(txt(90, y, a, { size: 36 }));
    out.push(txt(270, y, b, { size: 36 }));
    out.push('<circle cx="180" cy="' + (y - 12) + '" r="28" fill="#fff4c2" stroke="' + ZOLTY + '" stroke-width="2"/>');
    out.push(txt(180, y, s.pokaz ? z : '?', { size: 36, fill: s.pokaz ? ZIEL : CZER }));
    if (z !== '=') {
      var wiekszaL = z === '>';
      out.push(txt(90, y + 34, wiekszaL ? 'większa' : 'mniejsza', { size: 15, fill: wiekszaL ? ZIEL : POM }));
      out.push(txt(270, y + 34, wiekszaL ? 'mniejsza' : 'większa', { size: 15, fill: wiekszaL ? POM : ZIEL }));
    } else out.push(txt(180, y + 38, 'liczby są równe', { size: 15, fill: ZIEL }));
    return { svg: out.join(''), w: W, h: y + 46 };
  };

  function rysunekPodp(s) {
    if (s.co === 'os') return LB.os(s);
    if (s.co === 'pary') return LB.pary(s);
    if (s.co === 'cyfry') return LB.cyfry(s);
    if (s.co === 'ciag') return LB.ciag(s);
    if (s.co === 'tabela') return LB.tabela(s);
    return LB.znak(s);
  }
  // W oknie podpowiedzi scena ma 920 jednostek szerokości – małe rysunki powiększamy (do ~720), żeby były dobrze widoczne.
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-lb', function (s) {
    var r = rysunekPodp(s), sk = Math.min(2, 720 / r.w);
    if (sk <= 1.05) return r;
    return { svg: '<g transform="scale(' + n1(sk * 100) / 100 + ')">' + r.svg + '</g>', w: Math.round(r.w * sk), h: Math.round(r.h * sk) };
  });

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  function liczbaPoz(poz) { return poz === 1 ? li(1, 20) : poz === 2 ? li(21, 99) : li(101, 999); }

  // Oś do zadania: { od, krok, ile, etykiety } – kreski co 1, co 10 albo co 100, podpisane tylko niektóre.
  LB.osDlaPoziomu = function (poz) {
    var w = poz === 1 ? 'a' : poz === 2 ? los(['a', 'b']) : los(['a', 'b', 'c']), od, krok, ile, et;
    if (poz === 1) { od = 0; krok = 1; ile = 20; et = [0, 5, 10, 15, 20]; }
    else if (poz === 2 && w === 'a') { od = 0; krok = 10; ile = 10; et = [0, 50, 100]; }
    else if (poz === 2) { od = 10 * li(1, 8); krok = 1; ile = 20; et = [od, od + 10, od + 20]; }
    else if (w === 'a') { od = 0; krok = 100; ile = 10; et = [0, 500, 1000]; }
    else if (w === 'b') { od = 100 * li(1, 9); krok = 10; ile = 10; et = [od, od + 50, od + 100]; if (od + 100 > 1000) { od = 900; et = [900, 950, 1000]; } }
    else { od = 10 * li(10, 97); krok = 1; ile = 20; et = [od, od + 10, od + 20]; }
    return { od: od, krok: krok, ile: ile, etykiety: et };
  };

  var GEN = {
    'l-parzyste': function (u) {
      var poz = u.poziom, w = poz === 1 ? 'czy' : poz === 2 ? los(['czy', 'czy', 'ktora']) : los(['czy', 'ktora', 'nastepna']), n = liczbaPoz(poz);
      if (w === 'czy') {
        return zadanie('l-parzyste', 'lp:' + n, 'Czy liczba ' + n + ' jest parzysta, czy nieparzysta?', 'Czy liczba ' + n + ' jest parzysta, czy nieparzysta?',
          [{ odp: n % 2 }], { wariant: w, n: n, opcje: ['parzysta', 'nieparzysta'] });
      }
      var szuk = Util.random() < 0.5 ? 0 : 1;   // 0 – szukamy parzystej, 1 – nieparzystej
      if (w === 'ktora') {
        var lista = [], dobra;
        do { dobra = liczbaPoz(poz); } while (dobra % 2 !== szuk);
        lista.push(dobra);
        while (lista.length < 3) { var x = liczbaPoz(poz); if (x % 2 !== szuk && lista.indexOf(x) < 0) lista.push(x); }
        lista = Util.tasuj(lista);
        var pyt = 'Która liczba jest ' + (szuk ? 'nieparzysta' : 'parzysta') + '?';
        return zadanie('l-parzyste', 'lpk:' + lista.join(','), pyt, pyt, [{ odp: lista.indexOf(dobra) }], { wariant: w, szuk: szuk, lista: lista, opcje: lista.map(String) });
      }
      n = li(101, 997);
      var odp = n % 2 !== szuk ? n + 1 : n + 2, pyt2 = 'Jaka jest najbliższa liczba ' + (szuk ? 'nieparzysta' : 'parzysta') + ' większa od ' + n + '?';
      return zadanie('l-parzyste', 'lpn:' + n + ':' + szuk, pyt2, pyt2, [{ odp: odp }], { wariant: w, szuk: szuk, n: n });
    },

    'l-ciagi': function (u) {
      var poz = u.poziom, Z = ZAK[poz], wyr, typ = 'staly', d = 0, d0 = 0;
      for (var pr = 0; pr < 300; pr++) {
        typ = poz === 3 && Util.random() < 0.3 ? 'rosnacy' : 'staly';
        wyr = [];
        if (typ === 'staly') {
          d = poz === 1 ? los([1, 2, 2, 3, -1, -2]) : poz === 2 ? los([2, 3, 4, 5, 5, 10, 10, -2, -3, -5, -10]) : los([20, 25, 50, 100, 11, 15, -9, -25, -50, -100]);
          var a0 = d > 0 ? li(0, Z - 5 * d) : li(-5 * d, Z);
          if (poz > 1 && Util.random() < 0.6 && Math.abs(d) < 10) a0 = li(poz === 2 ? 10 : 100, Z);
          for (var i = 0; i < 6; i++) wyr.push(a0 + i * d);
        } else {
          d0 = los([1, 2, 5, 10]);
          var b0 = li(0, 100);
          for (var j = 0; j < 6; j++) wyr.push(b0 + d0 * j * (j + 1) / 2);   // skoki d0, 2·d0, 3·d0…
        }
        if (wyr.every(function (v) { return v >= 0 && v <= Z; }) && wyr[0] !== wyr[5]) break;
      }
      var brak = poz === 1 || typ === 'rosnacy' || Util.random() < 0.6 ? 5 : li(1, 4);
      var pyt = brak === 5 ? 'Jaka liczba jest następna?' : 'Jakiej liczby brakuje?';
      return zadanie('l-ciagi', 'lc:' + wyr.join(',') + ':' + brak, pyt + ' Znajdź regułę.', pyt + ' Sprawdź, o ile zmieniają się liczby.',
        [{ odp: wyr[brak] }], { wyr: wyr, brak: brak, d: d, d0: d0 });
    },

    'l-os': function (u) {
      var o = LB.osDlaPoziomu(u.poziom), mozliwe = [];
      for (var i = 1; i < o.ile; i++) { var v = o.od + i * o.krok; if (o.etykiety.indexOf(v) < 0) mozliwe.push(v); }
      var cel = los(mozliwe), tryb = Util.random() < 0.5 ? 'zaznacz' : 'odczytaj';
      var x = { tryb: tryb, cel: cel, od: o.od, krok: o.krok, ile: o.ile, etykiety: o.etykiety };
      if (tryb === 'zaznacz') {
        x.polecenieDruk = 'Narysuj strzałkę nad liczbą ' + cel + '.';
        return zadanie('l-os', 'lo:z:' + o.od + ':' + o.krok + ':' + cel, 'Zaznacz na osi liczbę ' + cel + '. Dotknij właściwej kreski.', 'Zaznacz na osi liczbę ' + cel + '.', [{ odp: cel }], x);
      }
      return zadanie('l-os', 'lo:o:' + o.od + ':' + o.krok + ':' + cel, 'Jaka liczba jest na osi w miejscu strzałki?', 'Jaka liczba jest na osi w miejscu strzałki?', [{ odp: cel }], x);
    },

    'l-porownaj': function (u) {
      var poz = u.poziom, a = liczbaPoz(poz), b, r = Util.random();
      if (poz === 1) a = li(0, 20);
      if (r < 0.15) b = a;
      else if (poz > 1 && r < 0.3 && a % 10 !== Math.floor(a / 10) % 10) b = +String(a).split('').reverse().join('');   // cyfry zamienione: 47 i 74
      else if (poz === 2 && r < 0.6) { do { b = 10 * Math.floor(a / 10) + li(0, 9); } while (b === a); }
      else if (poz === 3 && r < 0.6) { do { b = 100 * Math.floor(a / 100) + (r < 0.45 ? 10 * (Math.floor(a / 10) % 10) + li(0, 9) : li(0, 99)); } while (b === a); }
      else { do { b = poz === 1 ? li(0, 20) : liczbaPoz(poz); } while (b === a); }
      if (poz === 3 && b < 100) b += 100 * li(1, 9);
      if (poz === 2 && b < 10) b += 10 * li(1, 9);
      var z = a < b ? 0 : a === b ? 1 : 2;
      return zadanie('l-porownaj', 'lr:' + a + ':' + b, 'Wstaw znak: <, = albo >.', 'Porównaj liczby ' + a + ' i ' + b + '. Wstaw znak: mniejsze, równe albo większe.',
        [{ odp: z }], { a: a, b: b, opcje: ZNAKI });
    },

    'l-zaokr': function (u) {
      var poz = u.poziom, n, j;
      if (poz === 1) { j = los([1, 2, 3, 4, 6, 7, 8, 9]); n = 10 * li(1, 9) + j; }
      else if (poz === 2) { j = Util.random() < 0.2 ? 5 : li(1, 9); n = 10 * li(1, 9) + j; }
      else {
        j = Util.random() < 0.2 ? 5 : li(1, 9);
        n = Util.random() < 0.2 ? 100 * li(1, 9) + 90 + li(5, 9) : 10 * li(10, 99) + j;
        if (n % 10 === 0) n += 3;
      }
      var odp = Math.round(n / 10) * 10;
      return zadanie('l-zaokr', 'lz:' + n, 'Zaokrąglij liczbę ' + n + ' do pełnych dziesiątek.', 'Zaokrąglij liczbę ' + n + ' do pełnych dziesiątek.', [{ odp: odp }], { n: n });
    }
  };
  LB.GEN = GEN;

  // ------------------------------------------------------------------ karta

  function wiersz(rzeczy) { return el('div', { class: 'tm-odp-wiersz lb-odp' }, rzeczy); }
  function etyk(s) { return el('span', { class: 'odpowiedz-etykieta', text: s }); }
  function osZadania(t) { return { od: t.od, krok: t.krok, ile: t.ile, etykiety: t.etykiety }; }

  var KARTY = {
    'l-parzyste': function (t, i, k) {
      if (t.wariant === 'czy') {
        k.appendChild(el('div', { class: 'lb-liczba', text: String(t.n) }));
        k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-geo'));
      } else if (t.wariant === 'ktora') k.appendChild(T.opcje(t, i, 0, t.opcje, 'lb-opcje-liczby'));
      else k.appendChild(wiersz([etyk('Liczba:'), T.pole(t, i, 0, { dl: 4, aria: 'liczba' })]));
    },
    'l-ciagi': function (t, i, k) {
      var w = el('div', { class: 'lb-ciag' });
      t.wyr.forEach(function (v, j) {
        var wyraz = j === t.brak ? T.pole(t, i, 0, { dl: 4, aria: 'brakująca liczba' }) : el('span', { class: 'lb-wyraz', text: String(v) });
        w.appendChild(el('span', { class: 'lb-para' }, j < t.wyr.length - 1 ? [wyraz, el('span', { class: 'lb-przecinek', text: ',' })] : [wyraz]));
      });
      k.appendChild(w);
    },
    'l-os': function (t, i, k) {
      var o = osZadania(t), p = t.pola[0];
      if (t.tryb === 'odczytaj') {
        o.cel = t.cel; o.celEt = '';   // sama strzałka – „?” pod osią zasłaniałby sąsiednie podpisy
        k.appendChild(rys(LB.os(o), 'lb-os-svg', 'oś liczbowa ze strzałką'));
        k.appendChild(wiersz([etyk('Strzałka pokazuje:'), T.pole(t, i, 0, { dl: 4, aria: 'liczba' })]));
        return;
      }
      var r = LB.os(o), w = p.w;
      r.svg += znacznik(LB.osX(o, w != null ? w : t.od), w != null) + '<rect class="lb-os-dotyk" x="0" y="20" width="' + r.w + '" height="' + (r.h - 20) + '" fill="transparent"/>';
      k.appendChild(rys(r, 'lb-os-svg lb-os-klik', 'oś liczbowa – dotknij kreski'));
      var kroki = el('div', { class: 'lb-kroki tm-ekran' }, [
        el('span', { class: 'btn btn-maly lb-krok', role: 'button', tabindex: '0', 'data-tm-klik': '1', 'data-krok': '-1', 'aria-label': 'przesuń strzałkę w lewo', text: '◀' }),
        el('span', { class: 'lb-krok-info', text: 'dotknij kreski albo przesuwaj' }),
        el('span', { class: 'btn btn-maly lb-krok', role: 'button', tabindex: '0', 'data-tm-klik': '1', 'data-krok': '1', 'aria-label': 'przesuń strzałkę w prawo', text: '▶' })
      ]);
      k.appendChild(kroki);
    },
    'l-porownaj': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-rownanie lb-por' }, [el('span', { class: 'tm-kwota', text: String(t.a) }), el('span', { class: 'lb-luka', text: '?' }), el('span', { class: 'tm-kwota', text: String(t.b) })]));
      k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-znak'));
    },
    'l-zaokr': function (t, i, k) {
      k.appendChild(el('div', { class: 'lb-ciag lb-zaokr' }, [el('span', { class: 'lb-wyraz', text: String(t.n) }), el('span', { class: 'lb-przecinek', text: '≈' }), T.pole(t, i, 0, { dl: 4, aria: 'zaokrąglona liczba' })]));
    }
  };

  function odswiez(k, t) {
    var p = t.pola[0];
    if (t.rodzaj === 'l-porownaj') {
      var l = k.querySelector('.lb-luka');
      if (l) l.textContent = p.dobre ? ZNAKI[p.odp] : p.w != null ? ZNAKI[p.w] : '?';
    }
    if (t.rodzaj === 'l-os' && t.tryb === 'zaznacz') {
      var g = k.querySelector('.lb-znacznik'), v = p.dobre || t.rozwiazane ? p.odp : p.w;
      if (g) {
        g.style.display = v == null ? 'none' : '';
        if (v != null) g.setAttribute('transform', 'translate(' + n1(LB.osX(osZadania(t), v)) + ',0)');
      }
      k.classList.toggle('lb-gotowe', !!(p.dobre || t.rozwiazane));
    }
  }

  // Zaznaczanie liczby na osi: dotknięcie (najbliższa kreska) albo przyciski ◀ ▶.
  function klik(e, t, k) {
    if (t.rodzaj !== 'l-os' || t.tryb !== 'zaznacz' || t.pola[0].dobre) return;
    var p = t.pola[0], v, maks = t.od + t.ile * t.krok;
    var kr = e.target.closest && e.target.closest('[data-krok]');
    if (kr) v = (p.w != null ? p.w : t.od + Math.round(t.ile / 2) * t.krok - (+kr.dataset.krok) * t.krok) + (+kr.dataset.krok) * t.krok;
    else {
      var svg = e.target.closest && e.target.closest('.lb-os-svg');
      if (!svg || e.clientX == null) return;
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * OSW / (r.width || OSW);
      v = LB.wartoscZX(t, x);
    }
    v = Math.max(t.od, Math.min(maks, v));
    if (window.App && App.sesja) Session.ustawPole(App.sesja, +k.dataset.nr, 0, v);
    else p.w = v;
    if (window.Sounds && Sounds.klik) Sounds.klik();
    T.poZmianie();
  }
  // Najbliższa kreska do miejsca x (w jednostkach rysunku).
  LB.wartoscZX = function (t, x) {
    var i = Math.round((x - OX0) / ((OX1 - OX0) / t.ile));
    return t.od + Math.max(0, Math.min(t.ile, i)) * t.krok;
  };

  // ------------------------------------------------------------------ podpowiedzi

  function rysOs(t, o) { var s = { typ: 'tm-lb', co: 'os', od: t.od, krok: t.krok, ile: t.ile, etykiety: t.etykiety }; for (var x in o) s[x] = o[x]; return s; }
  function rzad(n) { return n >= 100 ? 0 : n >= 10 ? 1 : 2; }

  var PODP = {
    'l-parzyste': function (t) {
      var k = [];
      if (t.wariant === 'czy' && t.n <= 20) {
        k.push(krok('Liczba parzysta to taka, którą da się podzielić na pary – po dwa – i nic nie zostaje. Ułóż ' + t.n + ' ' + odm(t.n, 'klocek', 'klocki', 'klocków') + ' w pary.', { typ: 'tm-lb', co: 'pary', n: t.n }));
        k.push(krok('Jeśli każdy klocek ma parę, liczba jest parzysta. Jeśli jeden klocek zostaje bez pary – nieparzysta. Sprawdź na rysunku.', { typ: 'tm-lb', co: 'pary', n: t.n }, [t.n + ' = ' + Math.floor(t.n / 2) + ' × 2' + (t.n % 2 ? ' + 1' : '')]));
        k.push(krok('Sposób na skróty: patrz na ostatnią cyfrę. Liczby parzyste kończą się na 0, 2, 4, 6 albo 8, a nieparzyste na 1, 3, 5, 7 albo 9.', { typ: 'tm-lb', co: 'cyfry', liczby: [t.n], ostatnia: true, pasek: true }));
        return { metoda: { id: 'lb-pary', nazwa: 'Parzyste – klocki w parach' }, kroki: k, zadanie: t.n + ' – parzysta czy nieparzysta?' };
      }
      var liczby = t.wariant === 'ktora' ? t.lista : [t.n], ost = liczby.map(function (n) { return n % 10; });
      k.push(krok('Pełne dziesiątki (i setki) zawsze da się podzielić na pary: 10 to 5 par, 100 to 50 par. Dlatego o parzystości decyduje tylko ostatnia cyfra – liczba jedności.',
        { typ: 'tm-lb', co: 'cyfry', liczby: liczby, ostatnia: true }));
      if (liczby.length === 1) k.push(krok('Ostatnia cyfra to ' + ost[0] + '. Ułóż ' + ost[0] + ' ' + odm(ost[0], 'klocek', 'klocki', 'klocków') + ' w pary – czy któryś zostaje bez pary?', { typ: 'tm-lb', co: 'pary', n: ost[0] }));
      k.push(krok('Parzyste kończą się na 0, 2, 4, 6, 8 (zielone), nieparzyste na 1, 3, 5, 7, 9 (pomarańczowe).', { typ: 'tm-lb', co: 'cyfry', liczby: liczby, ostatnia: true, pasek: true }));
      if (t.wariant === 'nastepna') {
        var n = t.n;
        k.push(krok('Parzyste i nieparzyste idą na zmianę: po parzystej jest nieparzysta, po nieparzystej – parzysta. Idź od ' + n + ' o jeden w prawo i sprawdzaj ostatnią cyfrę.',
          { typ: 'tm-lb', co: 'os', od: n - 1, krok: 1, ile: 4, etykiety: [n - 1, n], kropki: [n + 1, n + 2].map(function (v) { return { v: v, kol: parz(v) ? ZIEL : POM, et: v }; }) },
          [n + ' + 1 = ' + (n + 1) + ' – ' + nazwaParz(n + 1), n + ' + 2 = ' + (n + 2) + ' – ' + nazwaParz(n + 2)]));
      }
      return { metoda: { id: 'lb-cyfra', nazwa: 'Parzyste – ostatnia cyfra' }, kroki: k, zadanie: t.wariant === 'ktora' ? 'Która ' + (t.szuk ? 'nieparzysta' : 'parzysta') + '?' : t.wariant === 'nastepna' ? 'Następna ' + (t.szuk ? 'nieparzysta' : 'parzysta') + ' po ' + t.n : t.n + ' – parzysta czy nieparzysta?' };
    },

    'l-ciagi': function (t) {
      var w = t.wyr, b = t.brak, k = [], znak = function (d) { return (d > 0 ? '+ ' : '− ') + Math.abs(d); };
      var sc = function (o) { var s = { typ: 'tm-lb', co: 'ciag', wyr: w, brak: b }; for (var x in o) s[x] = o[x]; return s; };
      var p0 = b === 0 ? 1 : 0, d1 = w[p0 + 1] - w[p0];
      if (b === 1) d1 = w[3] - w[2];
      k.push(krok('Popatrz na dwie liczby obok siebie. Sprawdź, o ile zmienia się liczba – w górę (dodajemy) czy w dół (odejmujemy).', sc({ ile: b > 1 ? 1 : 0, wszystkie: false }),
        b > 1 ? [w[1] + ' − ' + w[0] + ' = ' + (w[1] - w[0])] : []));
      if (t.d0) {   // skoki rosną (pole „typ” zajmuje nazwa działu)
        k.push(krok('Tu skoki nie są równe: każdy następny skok jest o ' + t.d0 + ' większy od poprzedniego (' + [1, 2, 3].map(function (j) { return '+' + j * t.d0; }).join(', ') + '…).', sc({ ile: 4 }),
          [w.slice(0, 5).map(function (v, j) { return j ? '+' + (v - w[j - 1]) : ''; }).filter(Boolean).join(', ') + ', ?']));
        k.push(krok('Następny skok będzie jeszcze o ' + t.d0 + ' większy: +' + 5 * t.d0 + '.', sc({ ile: 4, wszystkie: true }), [w[4] + ' + ' + 5 * t.d0 + ' = ?']));
        return { metoda: { id: 'lb-ciag', nazwa: 'Ciągi – szukamy reguły' }, kroki: k, zadanie: w.slice(0, 5).join(', ') + ', ?' };
      }
      var d = t.d;
      k.push(krok('Sprawdź wszystkie skoki: każda liczba jest o ' + Math.abs(d) + (d > 0 ? ' większa' : ' mniejsza') + ' od poprzedniej. Reguła: ' + znak(d) + '.', sc({ ile: 5 }),
        ['reguła: ' + znak(d)]));
      if (b === 5) k.push(krok('Zrób jeszcze jeden taki skok od ostatniej liczby.', sc({ ile: 5, wszystkie: true }), [w[4] + ' ' + znak(d) + ' = ?']));
      else k.push(krok('Do luki dojdziesz od liczby przed nią. Sprawdzenie: od brakującej liczby takim samym skokiem dojdziesz do następnej.', sc({ ile: 5, wszystkie: true }),
        [w[b - 1] + ' ' + znak(d) + ' = ?', '? ' + znak(d) + ' = ' + w[b + 1]]));
      return { metoda: { id: 'lb-ciag', nazwa: 'Ciągi – szukamy reguły' }, kroki: k, zadanie: w.map(function (v, j) { return j === b ? '?' : v; }).join(', ') };
    },

    'l-os': function (t) {
      var et = t.etykiety, kr = t.krok, k = [];
      var e0 = et[0], e1 = et[1], skokow = (e1 - e0) / kr;
      var co = kr === 1 ? 'jeden' : kr;
      k.push(krok('Najpierw sprawdź, co ile są kreski. Od ' + e0 + ' do ' + e1 + ' jest ' + skokow + ' ' + odm(skokow, 'skok', 'skoki', 'skoków') + ', a różnica to ' + (e1 - e0) + '. Więc jedna kreska to ' + co + '.',
        rysOs(t, { pas: [e0, e1], skoki: Array.apply(null, Array(skokow)).map(function (x, j) { return { od: e0 + j * kr, do: e0 + (j + 1) * kr, et: j === 0 ? '+' + kr : '' }; }) }),
        [(e1 - e0) + ' : ' + skokow + ' = ' + kr]));
      // najbliższa podpisana liczba
      var start = et.slice().sort(function (a, b) { return Math.abs(a - t.cel) - Math.abs(b - t.cel); })[0], kier = t.cel > start ? 1 : -1, ile = Math.abs(t.cel - start) / kr;
      var liczone = [], skoki = [];
      for (var j = 1; j <= ile; j++) { liczone.push({ v: start + kier * j * kr, et: j < ile ? start + kier * j * kr : '' }); skoki.push({ od: start + kier * (j - 1) * kr, do: start + kier * j * kr, et: '' }); }
      var dokad = t.tryb === 'zaznacz' ? 'liczby ' + t.cel : 'strzałki', w = kier > 0 ? 'w prawo (w górę)' : 'w lewo (w dół)';
      var tekst = 'Zacznij od najbliższej podpisanej liczby: ' + start + '. ' + (ile === 1 ? 'Do ' + dokad + ' jest tylko jedna kreska ' + w + ' – czyli ' + kr + '.' :
        'Licz kreski ' + w + ', za każdym razem o ' + kr + ': ' + liczone.slice(0, Math.min(ile - 1, 4)).map(function (p) { return p.v; }).join(', ') + (ile - 1 > 4 ? '…' : '') + ' – aż do ' + dokad + '.');
      k.push(krok(tekst, rysOs(t, { cel: t.tryb === 'odczytaj' ? t.cel : null, celEt: '?', kropki: [{ v: start, kol: ZIEL }], skoki: skoki, liczone: liczone }),
        [start + ' ' + (kier > 0 ? '+' : '−') + ' ' + (ile === 1 ? kr : ile + ' × ' + kr) + ' = ' + (t.tryb === 'zaznacz' ? t.cel : '?')]));
      if (t.tryb === 'zaznacz') k.push(krok('Tam, gdzie kończy się liczenie, jest liczba ' + t.cel + '. Dotknij tej kreski – pojawi się na niej niebieska strzałka. Strzałkami ◀ ▶ możesz ją poprawić.', null));
      else k.push(krok('Liczba przy strzałce to ta, na której kończy się liczenie. Wpisz ją w okienko.', null));
      return { metoda: { id: 'lb-os', nazwa: 'Oś liczbowa – liczymy kreski' }, kroki: k, zadanie: t.tryb === 'zaznacz' ? 'Gdzie jest ' + t.cel + '?' : 'Strzałka = ?' };
    },

    'l-porownaj': function (t) {
      var a = t.a, b = t.b, z = ZNAKI[t.pola[0].odp], k = [];
      if (Math.max(a, b) <= 20) {
        k.push(krok('Zaznacz obie liczby na osi. Im dalej w prawo, tym liczba jest większa.', { typ: 'tm-lb', co: 'os', od: 0, krok: 1, ile: 20, etykiety: [0, 5, 10, 15, 20],
          kropki: a === b ? [{ v: a, kol: ZIEL, et: a }] : [{ v: a, kol: NIEB, et: a }, { v: b, kol: POM, et: b }] }));
      } else {
        var cyfr = Math.max(a, b) >= 100 ? 3 : 2, sa = String(a), sb = String(b);
        while (sa.length < cyfr) sa = ' ' + sa;
        while (sb.length < cyfr) sb = ' ' + sb;
        var kol = null;
        for (var i = 0; i < cyfr; i++) if (sa[i] !== sb[i]) { kol = i; break; }
        var rzedy = cyfr === 3 ? ['setki', 'dziesiątki', 'jedności'] : ['dziesiątki', 'jedności'];
        k.push(krok('Zapisz liczby jedna pod drugą: ' + (cyfr === 3 ? 'setki pod setkami, ' : '') + 'dziesiątki pod dziesiątkami, jedności pod jednościami.' + (sa.trim().length !== sb.trim().length ? ' Liczba z większą liczbą cyfr jest od razu większa.' : ''), { typ: 'tm-lb', co: 'tabela', liczby: [a, b], cyfr: cyfr }));
        if (kol === null) k.push(krok('Wszystkie cyfry są takie same – liczby są równe.', { typ: 'tm-lb', co: 'tabela', liczby: [a, b], cyfr: cyfr }));
        else k.push(krok('Porównuj od lewej, od najwyższego rzędu. ' + (kol > 0 ? T.wielka(rzedy.slice(0, kol).join(' i ')) + ' są takie same, więc patrzymy dalej. ' : '') +
          'W kolumnie „' + rzedy[kol] + '” są różne cyfry: ' + sa[kol].trim() + ' i ' + sb[kol].trim() + '. Ta liczba, która ma tu większą cyfrę, jest większa.', { typ: 'tm-lb', co: 'tabela', liczby: [a, b], cyfr: cyfr, kol: kol },
          [(sa[kol].trim() || '0') + ' ? ' + (sb[kol].trim() || '0')]));
      }
      k.push(krok('Znak jest jak paszcza krokodyla: otwarta strona jest zawsze przy większej liczbie, a ostry dziobek pokazuje mniejszą. Gdy liczby są równe, piszemy =.',
        { typ: 'tm-lb', co: 'znak', a: a, b: b, z: z }, [a + ' ? ' + b]));
      return { metoda: { id: 'lb-porownaj', nazwa: 'Porównujemy od najwyższego rzędu' }, kroki: k, zadanie: a + ' ? ' + b };
    },

    'l-zaokr': function (t) {
      var n = t.n, dol = Math.floor(n / 10) * 10, gora = dol + 10, j = n - dol, k = [];
      var sc = function (o) { var s = { typ: 'tm-lb', co: 'os', od: dol, krok: 1, ile: 10, etykiety: [dol, dol + 5, gora] }; for (var x in o) s[x] = o[x]; return s; };
      k.push(krok('Znajdź dwie pełne dziesiątki, między którymi leży ' + n + ': to ' + dol + ' i ' + gora + '.', sc({ kropki: [{ v: n, kol: NIEB, et: n }] }), [dol + ' < ' + n + ' < ' + gora]));
      var sk1 = [], sk2 = [];
      for (var i = 0; i < j; i++) sk1.push({ od: n - i, do: n - i - 1, et: '', kol: POM });
      for (var m = 0; m < 10 - j; m++) sk2.push({ od: n + m, do: n + m + 1, et: '', kol: ZIEL });
      k.push(krok('Policz kreski: od ' + n + ' do ' + dol + ' jest ' + j + ' ' + odm(j, 'kreska', 'kreski', 'kresek') + ', a do ' + gora + ' – ' + (10 - j) + '. Zaokrąglamy do tej dziesiątki, która jest bliżej.',
        sc({ kropki: [{ v: n, kol: NIEB, et: n }], skoki: sk1.concat(sk2) }), ['do ' + dol + ': ' + j, 'do ' + gora + ': ' + (10 - j)]));
      if (j === 5) k.push(krok('Tu ' + n + ' jest dokładnie w środku! Wtedy umawiamy się, że zaokrąglamy w górę – do większej dziesiątki.', sc({ kropki: [{ v: n, kol: NIEB, et: n }], pas: [dol + 5, gora] }), [n + ' ≈ ?']));
      k.push(krok('Zasada na skróty: patrz na jedności. 1, 2, 3, 4 – zaokrąglamy w dół; 5, 6, 7, 8, 9 – w górę.', sc({ pas: [dol + 5, gora], kropki: [{ v: n, kol: NIEB, et: n }] }),
        ['jedności: ' + j, n + ' ≈ ?']));
      return { metoda: { id: 'lb-zaokr', nazwa: 'Zaokrąglanie – do której dziesiątki bliżej?' }, kroki: k, zadanie: n + ' ≈ ?' };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'liczby', nazwa: 'Liczby i ich własności', krotko: 'zadań z liczbami', ikona: '🔢',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jakie liczby?',
    drobny: 'Parzyste i nieparzyste, ciągi, oś liczbowa, porównywanie i zaokrąglanie. Każda podpowiedź tłumaczy krok po kroku. Punkt za każde zadanie (pół – z podpowiedzią).',
    liczby: [6, 8, 10],   // karty po 2 w rzędzie (ekran i kartka) – zawsze pełne rzędy
    rodzaje: {
      'l-parzyste': { ikona: '👫', nazwa: 'Parzyste i nieparzyste', opis: 'Parzysta = da się podzielić na pary; patrz na ostatnią cyfrę.', opisFormularz: 'czy 14 jest parzysta? która liczba jest nieparzysta?' },
      'l-ciagi': { ikona: '➡️', nazwa: 'Jaka liczba jest następna?', opis: 'Sprawdź, o ile zmieniają się liczby.', opisFormularz: '2, 4, 6, 8, ? · 50, 45, 40, ?' },
      'l-os': { ikona: '📍', nazwa: 'Oś liczbowa', opis: 'Sprawdź, co ile są kreski, i licz od podpisanej liczby.', opisFormularz: 'zaznacz liczbę na osi albo odczytaj, co pokazuje strzałka' },
      'l-porownaj': { ikona: '🐊', nazwa: 'Porównywanie', opis: 'Porównuj od najwyższego rzędu.', opisFormularz: '47 ? 74 – wstaw <, = albo >' },
      'l-zaokr': { ikona: '🎯', nazwa: 'Zaokrąglanie do dziesiątek', opis: 'Do której dziesiątki bliżej? 5 – w górę.', opisFormularz: '47 ≈ 50, 342 ≈ 340 (klasa 3)' }
    },
    poziomy: {
      1: { nazwa: 'Proste', opis: 'liczby do 20, zaokrąglanie do 100' },
      2: { nazwa: 'Średnie', opis: 'liczby do 100' },
      3: { nazwa: 'Trudne 💪', opis: 'liczby do 1000' }
    },
    domyslne: { rodzaje: ['l-parzyste', 'l-ciagi', 'l-os', 'l-porownaj'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    odswiez: odswiez, klik: klik,
    klucz: function (k, t) {
      if (t.rodzaj === 'l-porownaj') { var l = k.querySelector('.lb-luka'); if (l) l.textContent = ZNAKI[t.pola[0].odp]; }
      if (t.rodzaj === 'l-os' && t.tryb === 'zaznacz') {
        var g = k.querySelector('.lb-znacznik');
        if (g) { g.style.display = ''; g.setAttribute('transform', 'translate(' + n1(LB.osX(osZadania(t), t.cel)) + ',0)'); }
      }
    },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      var o = t.pola[0].odp;
      if (t.rodzaj === 'l-parzyste') return t.wariant === 'czy' ? t.n + ' – ' + t.opcje[o] : t.wariant === 'ktora' ? t.opcje[o] : String(o);
      if (t.rodzaj === 'l-porownaj') return t.a + ' ' + ZNAKI[o] + ' ' + t.b;
      if (t.rodzaj === 'l-os') return t.tryb === 'zaznacz' ? 'strzałka nad ' + o : String(o);
      if (t.rodzaj === 'l-zaokr') return t.n + ' ≈ ' + o;
      return String(o);
    },
    instrukcja: function (lista) {
      var ma = function (r) { return lista.some(function (t) { return t.rodzaj === r; }); };
      return 'Wpisz liczbę w okienko albo dotknij odpowiedzi.' + (ma('l-os') ? ' Na osi dotknij kreski – albo przesuwaj strzałkę przyciskami ◀ ▶.' : '');
    },
    instrukcjaDruk: function (lista) {
      var ma = function (r) { return lista.some(function (t) { return t.rodzaj === r; }); };
      return 'Wpisz liczbę w okienko albo zakreśl odpowiedź.' + (ma('l-os') ? ' Na osi narysuj strzałkę nad właściwą kreską.' : '');
    },
    cwiczyc: {
      'l-parzyste': 'patrz na ostatnią cyfrę: 0, 2, 4, 6, 8 – parzysta; 1, 3, 5, 7, 9 – nieparzysta.',
      'l-ciagi': 'licz różnice między sąsiednimi liczbami: takie same – zrób taki sam skok; coraz większe – powiększ następny tak samo.',
      'l-os': 'najpierw sprawdź, co ile są kreski, potem licz od najbliższej podpisanej liczby.',
      'l-porownaj': 'porównuj od lewej: najpierw setki, potem dziesiątki, na końcu jedności.',
      'l-zaokr': 'patrz na jedności: 1–4 w dół, 5–9 w górę.'
    }
  });

  window.LiczbyTemat = LB;
})();
