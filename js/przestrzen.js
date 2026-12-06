/* przestrzen.js – tryb „🧊 Myślenie przestrzenne” (etap 1, 06.12.2026).
   Osobny tryb jak „Liczymy pisemnie”: wybór dziecka, rodzaje zadań, trudność, liczba zadań.
   Każde zadanie to zagadka z jednym polem (t.zagadka = true, t.przestrzen = true, rodzaj 'pr-…'):
   sprawdzanie i punkty jak w zagadkach (Session.sprawdz) – punkt za zadanie, pół z podpowiedzią.
   Odpowiedź zawsze jest liczbą (pola[0].odp): numer przedmiotu (kierunki), numer kratki (droga)
   albo liczba klocków (klocki), więc działa zwykłe Session.ustawPole.

   Rodzaje:
   - kierunki – regał z przedmiotami, pytanie „Co jest tuż na lewo od piłki?” (lewo, prawo, nad, pod, między;
     na dużej trudności zdania odwrócone i dwa kroki); odpowiedź przyciskiem;
   - droga    – robot na kratkach i program ze strzałek („→ 3, ↑ 2”); kliknij kratkę, na której stanie;
   - klocki   – budowla z sześciennych klocków (rysunek z ukosa); ile jest klocków, także schowanych.
   Rysunki: własne SVG (karta, podpowiedź – sceny PodpRysuj, wydruk).
   Ustawienia (ust.przestrzen): { rodzaje: ['kierunki','droga','klocki'], trudnosc: 1|2|3, liczba: 6|9|12 }. */
(function () {
  'use strict';

  var P = {};
  P.RODZAJE = ['kierunki', 'droga', 'klocki'];
  P.RODZAJ = { kierunki: 'pr-kierunki', droga: 'pr-droga', klocki: 'pr-klocki' };
  P.NAZWY = { 'pr-kierunki': 'Lewo, prawo, nad, pod', 'pr-droga': 'Droga robota', 'pr-klocki': 'Budowle z klocków' };
  P.KROTKO = {
    'pr-kierunki': 'Znajdź przedmiot z pytania i popatrz obok niego.',
    'pr-droga': 'Robot idzie po kolei za strzałkami – licz kratki.',
    'pr-klocki': 'Licz wieżami: pod każdym klockiem stoi wieża aż do podłogi.'
  };
  P.TRUDNOSC = { 1: 'mała', 2: 'średnia', 3: 'duża' };
  P.LICZBY = [6, 9, 12];
  P.DOMYSLNE = { rodzaje: ['kierunki', 'droga', 'klocki'], trudnosc: 1, liczba: 6 };

  if (window.Zagadki) Object.keys(P.NAZWY).forEach(function (r) { Zagadki.NAZWY[r] = P.NAZWY[r]; });

  function li(a, b) { return a + Math.floor(Util.random() * (b - a + 1)); }
  function los(t) { return t[Math.floor(Util.random() * t.length)]; }
  function el(tag, at, dz) { return Util.el(tag, at, dz); }
  function n1(x) { return Math.round(x * 10) / 10; }
  function odm(n, a, b, c) { return window.Odmiana ? Odmiana.odm(n, a, b, c) : (n === 1 ? a : n < 5 ? b : c); }
  var TUSZ = '#1f2a44', ZOLTY = '#e0a800', PISMO = "'Segoe Print','Comic Sans MS','Segoe UI',cursive";
  function tekst(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 22) + '" fill="' + (o.fill || TUSZ) +
      '" style="font-family:' + PISMO + ';' + (o.waga ? 'font-weight:' + o.waga + ';' : '') + '">' + String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>';
  }
  function pytajnik(x, y, r) {
    if (window.PodpRysuj) return PodpRysuj.pom.pytajnik(x, y, r);
    return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="#fff4c2" stroke="' + ZOLTY + '" stroke-width="3" stroke-dasharray="6 4"/>' + tekst(x, y + r * 0.42, '?', { size: Math.round(r * 1.3), fill: '#9a6b00', waga: 700 });
  }
  function strzalka(x1, y1, x2, y2, kolor, szer) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = 14 + (szer || 4);
    var p2 = [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)], p3 = [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)];
    return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2 - (s - 4) * Math.cos(a)) + '" y2="' + n1(y2 - (s - 4) * Math.sin(a)) + '" stroke="' + kolor + '" stroke-width="' + (szer || 4) + '" stroke-linecap="round"/>' +
      '<polygon points="' + [[x2, y2], p2, p3].map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" fill="' + kolor + '"/>';
  }
  function svgTag(r, klasa, opis) {
    return '<svg class="' + klasa + '" viewBox="0 0 ' + n1(r.w) + ' ' + n1(r.h) + '" xmlns="http://www.w3.org/2000/svg" role="img"' + (opis ? ' aria-label="' + opis.replace(/"/g, '') + '"' : '') + '>' + r.svg + '</svg>';
  }

  // ================================================================== przedmioty (rysunki 64 × 64, środek w 0,0)

  P.PRZEDMIOTY = [
    { id: 'pilka', m: 'piłka', d: 'piłki', n: 'piłką', r: 'ż' },
    { id: 'mis', m: 'miś', d: 'misia', n: 'misiem', r: 'm', b: 'misia' },
    { id: 'kubek', m: 'kubek', d: 'kubka', n: 'kubkiem', r: 'm' },
    { id: 'ksiazka', m: 'książka', d: 'książki', n: 'książką', r: 'ż' },
    { id: 'jablko', m: 'jabłko', d: 'jabłka', n: 'jabłkiem', r: 'n' },
    { id: 'auto', m: 'autko', d: 'autka', n: 'autkiem', r: 'n' },
    { id: 'kwiatek', m: 'kwiatek', d: 'kwiatka', n: 'kwiatkiem', r: 'm' },
    { id: 'rakieta', m: 'rakieta', d: 'rakiety', n: 'rakietą', r: 'ż' },
    { id: 'kaczka', m: 'kaczka', d: 'kaczki', n: 'kaczką', r: 'ż' },
    { id: 'budzik', m: 'budzik', d: 'budzika', n: 'budzikiem', r: 'm' }
  ];

  var IKONY = {
    pilka: '<circle r="20" fill="#e53935"/><path d="M0 -20 A20 20 0 0 1 17.3 10 L0 0 Z" fill="#ffd54f"/><path d="M17.3 10 A20 20 0 0 1 -17.3 10 L0 0 Z" fill="#1e88e5"/>' +
      '<circle r="20" fill="none" stroke="#8e1b1b" stroke-width="2.5"/><circle r="4" fill="#fff" stroke="#8e1b1b" stroke-width="1.5"/><ellipse cx="-8" cy="-10" rx="4" ry="2.5" fill="#fff" opacity=".7"/>',
    mis: '<circle cx="-12" cy="-17" r="7" fill="#a1683a"/><circle cx="12" cy="-17" r="7" fill="#a1683a"/><ellipse cx="0" cy="13" rx="15" ry="11" fill="#a1683a"/>' +
      '<circle cx="0" cy="-7" r="13" fill="#b97a45"/><ellipse cx="0" cy="-2" rx="6" ry="4.5" fill="#ecc9a0"/><circle cx="-5" cy="-10" r="2" fill="#222"/><circle cx="5" cy="-10" r="2" fill="#222"/><circle cx="0" cy="-3.5" r="2" fill="#222"/>',
    kubek: '<path d="M9 -6 q13 0 13 9 q0 9 -13 9" stroke="#8e0000" stroke-width="4.5" fill="none"/><rect x="-15" y="-14" width="25" height="32" rx="5" fill="#e53935" stroke="#8e0000" stroke-width="2.5"/>' +
      '<path d="M-8 -20 q3 -4 0 -8 M0 -20 q3 -4 0 -8" stroke="#90a4ae" stroke-width="2" fill="none"/>',
    ksiazka: '<rect x="-15" y="-21" width="30" height="42" rx="3" fill="#43a047" stroke="#1b5e20" stroke-width="2.5"/><rect x="-15" y="-21" width="7" height="42" fill="#2e7d32"/>' +
      '<rect x="-3" y="-12" width="13" height="8" rx="1.5" fill="#fff"/>',
    jablko: '<path d="M0 -10 C-6 -16 -22 -14 -21 2 C-20 16 -9 22 0 18 C9 22 20 16 21 2 C22 -14 6 -16 0 -10 Z" fill="#e53935" stroke="#9b1c1c" stroke-width="2"/>' +
      '<path d="M0 -10 Q1 -18 4 -22" stroke="#6d4c2f" stroke-width="3" fill="none"/><ellipse cx="9" cy="-18" rx="6" ry="3" transform="rotate(-25 9 -18)" fill="#43a047"/>',
    auto: '<path d="M-13 -3 L-7 -15 H8 L14 -3 Z" fill="#ffcc80" stroke="#e65100" stroke-width="2"/><rect x="-25" y="-4" width="50" height="15" rx="5" fill="#fb8c00" stroke="#e65100" stroke-width="2"/>' +
      '<circle cx="-13" cy="12" r="6.5" fill="#37474f"/><circle cx="13" cy="12" r="6.5" fill="#37474f"/><circle cx="-13" cy="12" r="2.5" fill="#cfd8dc"/><circle cx="13" cy="12" r="2.5" fill="#cfd8dc"/>',
    kwiatek: '<path d="M0 6 V-8" stroke="#2e7d32" stroke-width="3.5"/><ellipse cx="6" cy="-1" rx="6" ry="2.6" fill="#43a047"/>' +
      '<circle cx="0" cy="-22" r="6" fill="#ec407a"/><circle cx="8" cy="-16" r="6" fill="#ec407a"/><circle cx="5" cy="-7" r="6" fill="#ec407a"/><circle cx="-5" cy="-7" r="6" fill="#ec407a"/><circle cx="-8" cy="-16" r="6" fill="#ec407a"/>' +
      '<circle cx="0" cy="-14" r="5" fill="#ffd54f"/><path d="M-12 6 H12 L9 22 H-9 Z" fill="#a1683a" stroke="#6d4c2f" stroke-width="2"/>',
    rakieta: '<path d="M-9 8 L-17 18 L-9 16 Z M9 8 L17 18 L9 16 Z" fill="#e53935"/><path d="M0 -25 Q12 -12 9 14 H-9 Q-12 -12 0 -25 Z" fill="#eceff1" stroke="#546e7a" stroke-width="2.5"/>' +
      '<circle cx="0" cy="-6" r="5" fill="#42a5f5" stroke="#546e7a" stroke-width="2"/><path d="M-5 15 L0 24 L5 15 Z" fill="#ffb300"/>',
    kaczka: '<ellipse cx="3" cy="10" rx="19" ry="11" fill="#ffd54f" stroke="#c49000" stroke-width="2"/><circle cx="-8" cy="-8" r="10" fill="#ffd54f" stroke="#c49000" stroke-width="2"/>' +
      '<path d="M-17 -8 L-26 -5 L-17 -3 Z" fill="#fb8c00"/><circle cx="-10" cy="-10" r="2" fill="#222"/><path d="M6 6 q8 -3 12 3" stroke="#c49000" stroke-width="2" fill="none"/>',
    budzik: '<circle cx="-13" cy="-16" r="6" fill="#8e24aa"/><circle cx="13" cy="-16" r="6" fill="#8e24aa"/><path d="M-12 16 L-16 22 M12 16 L16 22" stroke="#8e24aa" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="0" cy="0" r="18" fill="#fff" stroke="#8e24aa" stroke-width="4"/><path d="M0 0 V-11 M0 0 L8 4" stroke="#1f2a44" stroke-width="2.5" stroke-linecap="round"/>'
  };

  function ikona(idx, cx, cy, k) {
    var p = P.PRZEDMIOTY[idx];
    return '<g transform="translate(' + n1(cx) + ',' + n1(cy) + ') scale(' + n1(k / 64 * 100) / 100 + ')">' + IKONY[p.id] + '</g>';
  }
  P.ikonaSvg = function (idx, rozmiar) {
    return '<svg class="pr-ikona" viewBox="-32 -32 64 64" width="' + (rozmiar || 34) + '" height="' + (rozmiar || 34) + '" aria-hidden="true">' + IKONY[P.PRZEDMIOTY[idx].id] + '</svg>';
  };

  // ================================================================== 1. kierunki (regał)

  var KIER = { lewo: [0, -1], prawo: [0, 1], nad: [-1, 0], pod: [1, 0] };
  var RUCH = { lewo: 'w lewo', prawo: 'w prawo', nad: 'w górę', pod: 'w dół' };
  var PRZECIW = { lewo: 'prawo', prawo: 'lewo', nad: 'pod', pod: 'nad' };
  var RELACJE = {
    1: ['lewo', 'prawo', 'lewo', 'prawo', 'miedzy'],
    2: ['lewo', 'prawo', 'nad', 'pod', 'nad', 'pod', 'miedzy'],
    3: ['odwrotne', 'odwrotne', 'dwa', 'dwa', 'nad', 'pod']
  };
  var WYMIAR_REGALU = { 1: [1, 5], 2: [2, 4], 3: [3, 3] };

  function zwrot(rel, p) { return rel === 'lewo' ? 'tuż na lewo od ' + p.d : rel === 'prawo' ? 'tuż na prawo od ' + p.d : rel === 'nad' ? 'tuż nad ' + p.n : 'tuż pod ' + p.n; }
  function wSiatce(R, C, r, c) { return r >= 0 && r < R && c >= 0 && c < C; }
  function plus(a, d, raz) { raz = raz == null ? 1 : raz; return [a[0] + d[0] * raz, a[1] + d[1] * raz]; }

  function genKierunki(tr, juz) {
    var wym = WYMIAR_REGALU[tr], R = wym[0], C = wym[1];
    for (var proba = 0; proba < 400; proba++) {
      var ids = Util.tasuj(P.PRZEDMIOTY.map(function (x, i) { return i; })).slice(0, R * C), g = [];
      for (var r = 0; r < R; r++) g.push(ids.slice(r * C, r * C + C));
      var rel = los(RELACJE[tr]), x = [li(0, R - 1), li(0, C - 1)], q = { rel: rel, x: x };
      if (rel === 'miedzy') {
        if (C < 3) continue;
        x[1] = li(0, C - 3); q.y = [x[0], x[1] + 2]; q.cel = [x[0], x[1] + 1];
      } else if (rel === 'odwrotne') {
        q.wg = los(Object.keys(KIER)); q.cel = plus(x, KIER[PRZECIW[q.wg]]);
      } else if (rel === 'dwa') {
        q.kroki = Util.tasuj([los(['lewo', 'prawo']), los(['nad', 'pod'])]);
        q.cel = plus(plus(x, KIER[q.kroki[0]]), KIER[q.kroki[1]]);
        if (!wSiatce(R, C, x[0] + KIER[q.kroki[0]][0], x[1] + KIER[q.kroki[0]][1])) continue;
      } else q.cel = plus(x, KIER[rel]);
      if (!wSiatce(R, C, q.cel[0], q.cel[1])) continue;
      var klucz = 'pk:' + rel + (q.wg || '') + (q.kroki || []).join('') + ':' + g[x[0]][x[1]] + ':' + g[q.cel[0]][q.cel[1]];
      if (juz[klucz]) continue;
      juz[klucz] = true;
      return zadanieKierunki(tr, g, R, C, q, klucz);
    }
    return null;
  }

  function zadanieKierunki(tr, g, R, C, q, klucz) {
    var X = P.PRZEDMIOTY[g[q.x[0]][q.x[1]]], odp = g[q.cel[0]][q.cel[1]], pyt, przyp = 'm', mowaOdwr = null, zw;
    if (q.rel === 'miedzy') {
      var Y = P.PRZEDMIOTY[g[q.y[0]][q.y[1]]];
      pyt = 'Co jest między ' + X.n + ' a ' + Y.n + '?';
    } else if (q.rel === 'odwrotne') {
      zw = zwrot(q.wg, { d: '', n: '' }).trim();
      pyt = 'Dokończ zdanie: ' + X.m + ' jest ' + zw + ' …';
      przyp = q.wg === 'lewo' || q.wg === 'prawo' ? 'd' : 'n';
      mowaOdwr = 'Dokończ zdanie. ' + X.m + ' jest ' + zw + (przyp === 'd' ? ' czego?' : ' czym?');
    } else if (q.rel === 'dwa') {
      pyt = 'Zacznij od ' + X.d + '. Przejdź o jedno miejsce ' + RUCH[q.kroki[0]] + ', a potem o jedno miejsce ' + RUCH[q.kroki[1]] + '. Co tam jest?';
    } else pyt = 'Co jest ' + zwrot(q.rel, X) + '?';
    // odpowiedzi do wyboru: dobra + typowe pomyłki (druga strona, sąsiedzi) + reszta losowo
    var pulapki = [], dodaj = function (k) { if (k && wSiatce(R, C, k[0], k[1])) pulapki.push(g[k[0]][k[1]]); };
    if (KIER[q.rel]) { dodaj(plus(q.x, KIER[PRZECIW[q.rel]])); dodaj(plus(q.x, KIER[q.rel], 2)); }
    if (q.rel === 'miedzy') { dodaj(plus(q.x, KIER.lewo)); dodaj(plus(q.y, KIER.prawo)); dodaj(plus(q.cel, KIER.nad)); dodaj(plus(q.cel, KIER.pod)); }
    if (q.rel === 'odwrotne') { dodaj(plus(q.x, KIER[q.wg])); dodaj(plus(q.cel, KIER[PRZECIW[q.wg]])); }
    if (q.rel === 'dwa') {
      dodaj(plus(plus(q.x, KIER[q.kroki[0]]), KIER[PRZECIW[q.kroki[1]]]));
      dodaj(plus(plus(q.x, KIER[PRZECIW[q.kroki[0]]]), KIER[q.kroki[1]]));
      dodaj(plus(q.x, KIER[q.kroki[0]]));
    }
    var zakazane = [g[q.x[0]][q.x[1]], odp].concat(q.y ? [g[q.y[0]][q.y[1]]] : []);
    var reszta = Util.tasuj([].concat.apply([], g)), opcje = [odp];
    pulapki.concat(reszta).forEach(function (v) { if (opcje.length < 4 && zakazane.indexOf(v) < 0 && opcje.indexOf(v) < 0) opcje.push(v); });
    var t = baza('kierunki', klucz, odp, tr);
    t.g = g; t.R = R; t.C = C; t.rel = q.rel; t.x = q.x; t.y = q.y || null; t.cel = q.cel; t.wg = q.wg || null; t.kroki = q.kroki || null;
    t.opcje = Util.tasuj(opcje); t.przyp = przyp;
    t.pytanie = pyt; t.mowa = mowaOdwr || pyt;
    return t;
  }

  function biernik(p) { return p.b || p.m.replace(/a$/, 'ę'); }
  P.nazwaOpcji = function (t, idx) { var p = P.PRZEDMIOTY[idx]; return t.przyp === 'd' ? p.d : t.przyp === 'n' ? p.n : p.m; };

  // Regał: { svg, w, h }. o: { k (wielkość kratki), zazn: [[r,c]], pyt: [r,c] (zasłonięty znakiem zapytania), strz: [[od, do]], reka: bool, wyrozn: [r,c] }
  function rysujRegal(t, o) {
    o = o || {};
    var k = o.k || 64, KW = k * 1.18, KH = k * 1.22, M = 12 + (o.reka ? k * 0.9 : 0), Mg = 12, out = [];
    var W = t.C * KW + 2 * M + 16, H = t.R * KH + 2 * Mg + 22 + (o.reka ? k * 0.75 : 0);
    var X = function (c) { return M + 8 + c * KW + KW / 2; }, Y = function (r) { return Mg + 8 + r * KH + KH / 2 - 2; };
    out.push('<rect x="' + M + '" y="' + Mg + '" width="' + n1(t.C * KW + 16) + '" height="' + n1(t.R * KH + 22) + '" rx="10" fill="#fff3e0" stroke="#8d6e63" stroke-width="4"/>');
    for (var r = 0; r < t.R; r++) out.push('<rect x="' + (M + 4) + '" y="' + n1(Mg + 8 + (r + 1) * KH - 6) + '" width="' + n1(t.C * KW + 8) + '" height="9" rx="3" fill="#a1887f"/>');
    for (var rr = 0; rr < t.R; rr++) for (var c = 0; c < t.C; c++) {
      var zazn = (o.zazn || []).some(function (z) { return z[0] === rr && z[1] === c; });
      if (zazn) out.push('<rect x="' + n1(X(c) - KW / 2 + 4) + '" y="' + n1(Y(rr) - KH / 2 + 6) + '" width="' + n1(KW - 8) + '" height="' + n1(KH - 12) + '" rx="12" fill="#fff4c2" stroke="' + ZOLTY + '" stroke-width="4"/>');
      if (o.pyt && o.pyt[0] === rr && o.pyt[1] === c) out.push(pytajnik(X(c), Y(rr), k * 0.42));
      else {
        out.push(ikona(t.g[rr][c], X(c), Y(rr), k));
        if (o.wyrozn && o.wyrozn[0] === rr && o.wyrozn[1] === c) out.push('<rect x="' + n1(X(c) - KW / 2 + 3) + '" y="' + n1(Y(rr) - KH / 2 + 5) + '" width="' + n1(KW - 6) + '" height="' + n1(KH - 10) + '" rx="12" fill="none" stroke="#2e9d5b" stroke-width="5"/>');
      }
    }
    (o.strz || []).forEach(function (s) {
      var x1 = X(s[0][1]), y1 = Y(s[0][0]), x2 = X(s[1][1]), y2 = Y(s[1][0]), dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var sk = k * 0.42 / d;
      out.push(strzalka(x1 + dx * sk, y1 + dy * sk, x2 - dx * sk, y2 - dy * sk, '#d83a3a', 5));
    });
    if (o.reka) {
      var yR = Mg + t.R * KH + 22 + k * 0.45;
      out.push(strzalka(W / 2 - 30, yR, M + 4, yR, '#2b59c3', 5) + tekst(M + 4, yR - 12, 'LEWO', { anchor: 'start', size: Math.round(k * 0.3), waga: 700, fill: '#2b59c3' }));
      out.push(strzalka(W / 2 + 30, yR, W - M - 4, yR, '#ef7d17', 5) + tekst(W - M - 4, yR - 12, 'PRAWO', { anchor: 'end', size: Math.round(k * 0.3), waga: 700, fill: '#ef7d17' }));
      out.push(tekst(W / 2, yR + 8, '👀', { size: Math.round(k * 0.34) }));
    }
    return { svg: out.join(''), w: W, h: H };
  }
  P.rysujRegal = rysujRegal;

  // ================================================================== 2. droga robota

  var STRZ = { P: '→', L: '←', G: '↑', D: '↓' };
  var DR = { P: [0, 1], L: [0, -1], G: [-1, 0], D: [1, 0] };
  var SLOWO = { P: 'w prawo', L: 'w lewo', G: 'w górę', D: 'w dół' };
  var DROGA = { 1: { n: 5, ruchy: 2, max: 3 }, 2: { n: 6, ruchy: 3, max: 4 }, 3: { n: 7, ruchy: 4, max: 4 } };

  // Pozycje robota po kolejnych krokach: [[r,c], …] (start i każda kratka po drodze).
  P.trasa = function (start, ruchy) {
    var w = [start.slice()], p = start.slice();
    ruchy.forEach(function (m) { for (var i = 0; i < m.n; i++) { p = plus(p, DR[m.d]); w.push(p.slice()); } });
    return w;
  };

  function genDroga(tr, juz) {
    var u = DROGA[tr], N = u.n;
    for (var proba = 0; proba < 3000; proba++) {
      var start = [li(0, N - 1), li(0, N - 1)], ruchy = [], poz = !!li(0, 1);
      for (var i = 0; i < u.ruchy; i++) {
        // na zmianę poziomo i pionowo; przy dużej trudności czasem zawrót (np. → potem ←) po ruchu pionowym
        var d = poz ? los(['P', 'L']) : los(['G', 'D']);
        ruchy.push({ d: d, n: li(1, u.max) });
        poz = !poz;
      }
      if (tr === 3 && ruchy[0].d === ruchy[2].d) continue;   // na dużej trudności drugi ruch w tej osi zawraca
      var tr2 = P.trasa(start, ruchy), kon = tr2[tr2.length - 1];
      if (!tr2.every(function (p) { return wSiatce(N, N, p[0], p[1]); })) continue;
      if (kon[0] === start[0] && kon[1] === start[1]) continue;
      if (tr === 1 && ruchy.reduce(function (a, m) { return a + m.n; }, 0) < 3) continue;
      var klucz = 'pd:' + start.join(',') + ':' + ruchy.map(function (m) { return m.d + m.n; }).join('');
      if (juz[klucz]) continue;
      juz[klucz] = true;
      var t = baza('droga', klucz, kon[0] * N + kon[1], tr);
      t.N = N; t.start = start; t.ruchy = ruchy;
      t.pytanie = 'Robot idzie po kolei za strzałkami. Kliknij kratkę, na której się zatrzyma.';
      t.mowa = 'Robot idzie: ' + ruchy.map(function (m) { return m.n + ' ' + odm(m.n, 'kratkę', 'kratki', 'kratek') + ' ' + SLOWO[m.d]; }).join(', potem ') +
        '. Kliknij kratkę, na której się zatrzyma.';
      return t;
    }
    return null;
  }

  function robot(cx, cy, k) {
    var f = k / 64;
    return '<g transform="translate(' + n1(cx) + ',' + n1(cy) + ') scale(' + n1(f * 100) / 100 + ')">' +
      '<path d="M0 -20 V-27" stroke="#455a64" stroke-width="3"/><circle cx="0" cy="-28" r="3.5" fill="#e53935"/>' +
      '<rect x="-15" y="-20" width="30" height="21" rx="6" fill="#64b5f6" stroke="#1565c0" stroke-width="2.5"/>' +
      '<circle cx="-6" cy="-10" r="4" fill="#fff"/><circle cx="6" cy="-10" r="4" fill="#fff"/><circle cx="-6" cy="-10" r="2" fill="#1f2a44"/><circle cx="6" cy="-10" r="2" fill="#1f2a44"/>' +
      '<path d="M-5 -3 H5" stroke="#1565c0" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="-12" y="3" width="24" height="17" rx="4" fill="#1e88e5" stroke="#0d47a1" stroke-width="2.5"/><circle cx="0" cy="11" r="3" fill="#ffd54f"/>' +
      '<path d="M-12 8 H-18 M12 8 H18" stroke="#0d47a1" stroke-width="3" stroke-linecap="round"/></g>';
  }
  P.robotSvg = function (rozmiar) { return '<svg class="pr-robot" viewBox="-32 -32 64 64" width="' + (rozmiar || 30) + '" height="' + (rozmiar || 30) + '" aria-hidden="true">' + robot(0, 0, 64) + '</svg>'; };

  // Kratki z robotem: { svg, w, h }. o: { k, ile (tyle ruchów narysowanych jako ślad), kierunek (strzałka z bieżącej kratki), cel (zaznaczona meta), program: bool }
  function rysujSiatke(t, o) {
    o = o || {};
    var k = o.k || 40, N = t.N, M = 6, out = [], X = function (c) { return M + c * k + k / 2; }, Y = function (r) { return M + r * k + k / 2; };
    out.push('<rect x="' + M + '" y="' + M + '" width="' + N * k + '" height="' + N * k + '" fill="#fffef8" stroke="#8fa0bf" stroke-width="2"/>');
    for (var i = 1; i < N; i++) out.push('<path d="M' + (M + i * k) + ' ' + M + ' V' + (M + N * k) + ' M' + M + ' ' + (M + i * k) + ' H' + (M + N * k) + '" stroke="#c9d3e6" stroke-width="1.5"/>');
    var ile = o.ile || 0, tr = P.trasa(t.start, t.ruchy.slice(0, ile)), poz = tr[tr.length - 1];
    if (ile) {
      out.push('<polyline points="' + tr.map(function (p) { return X(p[1]) + ',' + Y(p[0]); }).join(' ') + '" fill="none" stroke="#2e9d5b" stroke-width="' + n1(k * 0.12) + '" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>');
      var nr = 0, ost = 0;
      t.ruchy.slice(0, ile).forEach(function (m) {
        for (var j = 1; j <= m.n; j++) { nr++; out.push('<circle cx="' + X(tr[nr][1]) + '" cy="' + Y(tr[nr][0]) + '" r="' + n1(k * 0.24) + '" fill="#fff" stroke="#2e9d5b" stroke-width="2.5"/>' + tekst(X(tr[nr][1]), Y(tr[nr][0]) + k * 0.12, String(j), { size: Math.round(k * 0.32), waga: 700, fill: '#1b6b3c' })); }
        ost = nr;
      });
      if (ost) out.push('<circle cx="' + X(poz[1]) + '" cy="' + Y(poz[0]) + '" r="' + n1(k * 0.3) + '" fill="none" stroke="' + ZOLTY + '" stroke-width="4"/>');
    }
    out.push(robot(X(t.start[1]), Y(t.start[0]), k * 0.95));
    if (o.kierunek) {
      var d = DR[o.kierunek];
      out.push(strzalka(X(poz[1]) + d[1] * k * 0.3, Y(poz[0]) + d[0] * k * 0.3, X(poz[1]) + d[1] * k * 1.25, Y(poz[0]) + d[0] * k * 1.25, '#d83a3a', 5));
    }
    if (o.cel != null) {
      var cr = Math.floor(o.cel / N), cc = o.cel % N;
      out.push('<rect x="' + (M + cc * k + 3) + '" y="' + (M + cr * k + 3) + '" width="' + (k - 6) + '" height="' + (k - 6) + '" rx="6" fill="none" stroke="#2e9d5b" stroke-width="4"/>' +
        tekst(X(cc), Y(cr) + k * 0.2, '★', { size: Math.round(k * 0.6), fill: '#e0a800' }));
    }
    var W = N * k + 2 * M, H = N * k + 2 * M;
    if (o.program) {
      // program obok kratek: zrobione ruchy z ✓, bieżący na żółto
      var px = W + 30, ph = 54;
      out.push(tekst(px, M + 30, 'Program robota:', { anchor: 'start', size: 26, waga: 700 }));
      t.ruchy.forEach(function (m, j) {
        var y = M + 50 + j * ph, biez = j === ile;
        out.push('<rect x="' + px + '" y="' + y + '" width="170" height="' + (ph - 10) + '" rx="10" fill="' + (biez ? '#fff4c2' : j < ile ? '#e3f5e5' : '#fff') + '" stroke="' + (biez ? ZOLTY : j < ile ? '#2e9d5b' : '#aeb6c2') + '" stroke-width="3"/>' +
          tekst(px + 16, y + 32, (j + 1) + '.', { anchor: 'start', size: 22, fill: '#5a6680' }) +
          tekst(px + 62, y + 33, STRZ[m.d] + ' ' + m.n, { anchor: 'start', size: 30, waga: 700 }) + (j < ile ? tekst(px + 150, y + 32, '✓', { size: 26, fill: '#2e9d5b', waga: 700 }) : ''));
      });
      W = px + 190; H = Math.max(H, M + 50 + t.ruchy.length * ph + 10);
    }
    return { svg: out.join(''), w: W, h: H };
  }
  P.rysujSiatke = rysujSiatke;

  // ================================================================== 3. budowle z klocków

  var KLOCKI = { 1: { W: [2, 4], D: [1, 1], H: 3 }, 2: { W: [2, 3], D: [2, 2], H: 3 }, 3: { W: [3, 3], D: [2, 3], H: 4 } };

  // h[y][x]: y = 0 przedni rząd, wyżej = dalej. Każdy wierzch ma być widoczny: wieża z tyłu nie niższa od wieży
  // przed nią ani od wieży przed nią po prawej (tak patrzymy na rysunek – z przodu, z prawej, z góry).
  P.widoczne = function (h) {
    for (var y = 1; y < h.length; y++) for (var x = 0; x < h[y].length; x++) {
      if (h[y][x] < h[y - 1][x]) return false;
      if (x + 1 < h[y].length && h[y][x] < h[y - 1][x + 1]) return false;
    }
    return h.every(function (rz) { return rz.every(function (v) { return v >= 1; }); });
  };
  P.sumaKlockow = function (h) { return h.reduce(function (a, rz) { return a + rz.reduce(function (b, v) { return b + v; }, 0); }, 0); };

  function genKlocki(tr, juz) {
    var u = KLOCKI[tr];
    for (var proba = 0; proba < 4000; proba++) {
      var W = li(u.W[0], u.W[1]), D = li(u.D[0], u.D[1]), h = [];
      for (var y = 0; y < D; y++) { var rz = []; for (var x = 0; x < W; x++) rz.push(li(1, u.H)); h.push(rz); }
      if (!P.widoczne(h)) continue;
      var suma = P.sumaKlockow(h);
      if (tr === 1 && (suma < 3 || suma > 9 || Math.max.apply(null, h[0]) < 2)) continue;
      if (tr === 2 && (suma < 6 || suma > 14 || P.schowane(h) < 1)) continue;
      if (tr === 3 && (suma < 10 || suma > 24 || P.schowane(h) < 2)) continue;
      var klucz = 'pb:' + h.map(function (r) { return r.join(''); }).join('/');
      if (juz[klucz]) continue;
      juz[klucz] = true;
      var t = baza('klocki', klucz, suma, tr);
      t.h = h;
      t.pytanie = 'Ile klocków jest w tej budowli?' + (D > 1 ? ' Pamiętaj o klockach schowanych z tyłu – żaden klocek nie wisi w powietrzu.' : '');
      t.mowa = t.pytanie;
      return t;
    }
    return null;
  }

  // Rzut z ukosa: x w prawo, głębokość y w prawo-w górę (pół kratki), wysokość z w górę.
  function geometria(h, s) {
    var D = h.length, W = h[0].length, o = s * 0.5, maxH = 0;
    h.forEach(function (rz) { rz.forEach(function (v) { maxH = Math.max(maxH, v); }); });
    var M = 10, Wd = W * s + D * o + 2 * M, Hd = maxH * s + D * o + 2 * M, baseY = Hd - M;
    return { s: s, o: o, M: M, W: Wd, H: Hd, pkt: function (x, y, z) { return [M + x * s + y * o, baseY - z * s - y * o]; } };
  }
  // Ile klocków nie widać wcale (żadna ściana): z przodu zasłania wieża przed nim, z prawej – wieża obok, z góry – klocek nad nim.
  P.schowane = function (h) {
    var D = h.length, W = h[0].length, n = 0, H = function (x, y) { return y >= 0 && y < D && x >= 0 && x < W ? h[y][x] : 0; };
    for (var y = 0; y < D; y++) for (var x = 0; x < W; x++) for (var z = 0; z < h[y][x]; z++) {
      var gora = z === h[y][x] - 1, przod = H(x, y - 1) > z, prawo = H(x + 1, y) > z;
      if (!gora && przod && prawo) n++;
    }
    return n;
  };

  var KOLOR_KL = { top: '#ffcc80', front: '#ffa726', bok: '#f08c00', kr: '#8d5a00' };
  var KOLOR_RZ = [{ top: '#ffcc80', front: '#ffa726', bok: '#f08c00', kr: '#8d5a00' }, { top: '#b3d4ff', front: '#64a0f0', bok: '#3f7fd6', kr: '#1b4f99' }, { top: '#c8ecc9', front: '#7cc97f', bok: '#4fa954', kr: '#256b2a' }];

  // { svg, w, h }. o: { s, przezr: [rzędy przezroczyste], rzad (rząd zaznaczony), liczby: bool (wysokość wież na wierzchu), kolory: bool (każdy rząd innym kolorem) }
  function rysujKlocki(h, o) {
    o = o || {};
    var g = geometria(h, o.s || 44), out = [], pt = function (p) { return n1(p[0]) + ',' + n1(p[1]); };
    for (var y = h.length - 1; y >= 0; y--) for (var x = 0; x < h[y].length; x++) for (var z = 0; z < h[y][x]; z++) {
      var kol = o.kolory ? KOLOR_RZ[y % 3] : KOLOR_KL, przezr = (o.przezr || []).indexOf(y) >= 0;
      var a = g.pkt(x, y, z), b = g.pkt(x + 1, y, z), c = g.pkt(x + 1, y, z + 1), d = g.pkt(x, y, z + 1);
      var e = g.pkt(x, y + 1, z + 1), f = g.pkt(x + 1, y + 1, z + 1), gg = g.pkt(x + 1, y + 1, z);
      var st = przezr ? ' fill-opacity=".12" stroke-dasharray="5 4"' : '';
      out.push('<g' + (o.rzad === y ? ' class="pr-rzad"' : '') + '>' +
        '<polygon points="' + [a, b, c, d].map(pt).join(' ') + '" fill="' + kol.front + '" stroke="' + kol.kr + '" stroke-width="2"' + st + '/>' +
        '<polygon points="' + [d, c, f, e].map(pt).join(' ') + '" fill="' + kol.top + '" stroke="' + kol.kr + '" stroke-width="2"' + st + '/>' +
        '<polygon points="' + [b, gg, f, c].map(pt).join(' ') + '" fill="' + kol.bok + '" stroke="' + kol.kr + '" stroke-width="2"' + st + '/></g>');
    }
    if (o.liczby) {
      for (var yy = h.length - 1; yy >= 0; yy--) for (var xx = 0; xx < h[yy].length; xx++) {
        if (o.liczbyRzad != null && o.liczbyRzad.indexOf(yy) < 0) continue;
        var sr = g.pkt(xx + 0.5, yy + 0.5, h[yy][xx]);
        out.push('<circle cx="' + n1(sr[0]) + '" cy="' + n1(sr[1]) + '" r="' + n1(g.s * 0.27) + '" fill="#fff" stroke="#1f2a44" stroke-width="2"/>' +
          tekst(sr[0], sr[1] + g.s * 0.13, String(h[yy][xx]), { size: Math.round(g.s * 0.38), waga: 700 }));
      }
    }
    return { svg: out.join(''), w: g.W, h: g.H };
  }
  P.rysujKlocki = rysujKlocki;

  // Plan z góry: kratki z liczbą klocków w wieży (przedni rząd na dole). o: { k, rzedy: [które rzędy z liczbami] }
  function planZGory(h, o) {
    o = o || {};
    var k = o.k || 56, D = h.length, W = h[0].length, M = 8, out = [tekst(M + W * k / 2, 26, 'z góry:', { size: 24, waga: 700, fill: '#5a6680' })], top = 40;
    for (var y = 0; y < D; y++) for (var x = 0; x < W; x++) {
      var r = D - 1 - y, pokaz = !o.rzedy || o.rzedy.indexOf(y) >= 0, kol = KOLOR_RZ[y % 3];
      out.push('<rect x="' + (M + x * k) + '" y="' + (top + r * k) + '" width="' + k + '" height="' + k + '" fill="' + kol.top + '" stroke="' + kol.kr + '" stroke-width="2"/>');
      if (pokaz) out.push(tekst(M + x * k + k / 2, top + r * k + k * 0.66, String(h[y][x]), { size: Math.round(k * 0.5), waga: 700 }));
    }
    out.push(tekst(M + W * k / 2, top + D * k + 26, 'przód ↓', { size: 20, fill: '#5a6680' }));
    return { svg: out.join(''), w: W * k + 2 * M, h: top + D * k + 34 };
  }
  P.planZGory = planZGory;

  // ================================================================== wspólne: zadanie, ustawienia, generator

  function baza(typ, klucz, odp, tr) {
    return {
      zagadka: true, przestrzen: true, typ: 'przestrzen', rodzajPr: typ, rodzaj: P.RODZAJ[typ], trudnosc: tr, klucz: klucz,
      pola: [{ odp: odp, w: null, zle: false, dobre: false, wyk: [] }]
    };
  }

  var GEN = { kierunki: genKierunki, droga: genDroga, klocki: genKlocki };
  P.zadanie = function (typ, tr, juz) { return GEN[typ](tr, juz || {}); };

  P.ustawienia = function (u) {
    var w = Util.kopia(P.DOMYSLNE);
    if (u) for (var k in u) if (u[k] !== undefined) w[k] = Util.kopia(u[k]);
    w.rodzaje = (w.rodzaje || []).filter(function (r) { return P.RODZAJE.indexOf(r) >= 0; });
    w.trudnosc = [1, 2, 3].indexOf(+w.trudnosc) >= 0 ? +w.trudnosc : 1;
    if (P.LICZBY.indexOf(+w.liczba) < 0) w.liczba = P.DOMYSLNE.liczba; else w.liczba = +w.liczba;
    return w;
  };

  P.generuj = function (ust) {
    var u = P.ustawienia(ust), juz = {}, lista = [];
    var rodz = u.rodzaje.length ? u.rodzaje : P.DOMYSLNE.rodzaje.slice();
    var podzial = Generator.podzial(u.liczba, rodz);
    rodz.forEach(function (r) {
      for (var i = 0; i < podzial[r]; i++) { var t = GEN[r](u.trudnosc, juz); if (t) lista.push(t); }
    });
    // w kolejności rodzajów (jak na liście w formularzu) – instrukcja i rysunki tego samego rodzaju obok siebie
    lista.forEach(function (t, i) { t.nr = i + 1; });
    return lista;
  };

  P.nowaSesja = function (imie, ust) {
    var zad = P.generuj(ust.przestrzen).map(function (t) {
      t.wartosc = null; t.proby = 0; t.podpowiedz = false; t.metoda = null; t.rozwiazane = false;
      t.punkty = null; t.doPoprawy = false; t.wykluczone = [];
      return t;
    });
    return {
      id: Util.id(), imie: imie, ustawienia: Util.kopia(ust), przestrzen: true, zadania: zad,
      tekstowe: 0, zagadki: zad.length, czasMs: 0, rozpoczeto: new Date().toISOString(), zapisano: Date.now(), sprawdzen: 0
    };
  };

  var NAZWA_KROTKA = { kierunki: 'lewo, prawo, nad, pod', droga: 'droga robota', klocki: 'budowle z klocków' };
  P.opisUstawien = function (u) {
    u = P.ustawienia(u);
    return 'Myślenie przestrzenne: ' + u.rodzaje.map(function (r) { return NAZWA_KROTKA[r]; }).join(', ') + ' · trudność ' + P.TRUDNOSC[u.trudnosc];
  };

  var INSTR = {
    kierunki: 'Lewo i prawo – tak, jak patrzysz na obrazek: lewo to strona lewej ręki.',
    droga: 'Robot idzie po kolei za strzałkami – kliknij kratkę, na której się zatrzyma.',
    klocki: 'Policz klocki – także te schowane: żaden klocek nie wisi w powietrzu.'
  };
  P.instrukcja = function (lista) {
    var r = [];
    (lista || []).forEach(function (t) { if (t.rodzajPr && r.indexOf(t.rodzajPr) < 0) r.push(t.rodzajPr); });
    return 'Popatrz uważnie na rysunek i odpowiedz na pytanie. Dotknij 🔈, żeby usłyszeć pytanie. ' + r.map(function (x) { return INSTR[x]; }).join(' ');
  };
  P.instrukcjaDruk = function (lista) {
    var r = [];
    (lista || []).forEach(function (t) { if (r.indexOf(t.rodzajPr) < 0) r.push(t.rodzajPr); });
    var o = { kierunki: 'Zakreśl dobrą odpowiedź.', droga: 'Zaznacz krzyżykiem kratkę, na której zatrzyma się robot.', klocki: 'Wpisz, ile jest klocków.' };
    return r.map(function (x) { return o[x]; }).join(' ');
  };

  // ================================================================== karta w sesji

  P.karta = function (t, i) {
    var k = el('div', { class: 'zadanie zagadka przestrzen pr-' + t.rodzajPr });
    k.dataset.nr = i;
    k.appendChild(el('span', { class: 'nr', text: (i + 1) + '.' }));
    var gora = el('div', { class: 'tresc-wiersz pr-pytanie-wiersz' }, [el('p', { class: 'pr-pytanie', text: t.pytanie })]);
    if (window.Mowa && Mowa.dostepna) gora.appendChild(el('button', { type: 'button', class: 'btn btn-maly btn-czytaj', text: '🔈', title: 'Przeczytaj pytanie na głos', 'aria-label': 'Przeczytaj pytanie na głos' }));
    k.appendChild(gora);
    BUDUJ[t.rodzajPr](t, i, k);
    k.appendChild(el('button', { type: 'button', class: 'btn-podp', text: '💡 Jak to zrobić?', title: 'Podpowiedź krok po kroku. Zadanie z podpowiedzią daje pół punktu.' }));
    return k;
  };

  var BUDUJ = {
    kierunki: function (t, i, k) {
      k.appendChild(el('div', { class: 'pr-rysunek', html: svgTag(rysujRegal(t, { k: 64 }), 'pr-svg', 'regał z przedmiotami') }));
      var op = el('div', { class: 'opcje pr-opcje' });
      t.opcje.forEach(function (v) {
        var b = el('button', { type: 'button', class: 'opcja pr-opcja', 'aria-label': P.nazwaOpcji(t, v) });
        b.dataset.pole = 0; b.dataset.wartosc = v;
        b.innerHTML = P.ikonaSvg(v, 34);
        b.appendChild(el('span', { text: P.nazwaOpcji(t, v) }));
        op.appendChild(b);
      });
      k.appendChild(op);
    },
    droga: function (t, i, k) {
      var prog = el('div', { class: 'pr-program', 'aria-label': 'program robota: ' + t.mowa });
      prog.appendChild(el('span', { class: 'pr-program-et', text: 'Program:' }));
      t.ruchy.forEach(function (m) { prog.appendChild(el('span', { class: 'pr-ruch', text: STRZ[m.d] + ' ' + m.n })); });
      k.appendChild(prog);
      var s = el('div', { class: 'pr-siatka', role: 'group', 'aria-label': 'kratki ' + t.N + ' na ' + t.N });
      s.style.setProperty('--n', t.N);
      for (var r = 0; r < t.N; r++) for (var c = 0; c < t.N; c++) {
        var start = r === t.start[0] && c === t.start[1];
        var b = el('button', { type: 'button', class: 'opcja pr-kratka' + (start ? ' pr-start' : ''), 'aria-label': (start ? 'robot, ' : '') + 'wiersz ' + (r + 1) + ', kolumna ' + (c + 1) });
        b.dataset.pole = 0; b.dataset.wartosc = r * t.N + c;
        if (start) b.innerHTML = P.robotSvg(30);
        s.appendChild(b);
      }
      k.appendChild(s);
    },
    klocki: function (t, i, k) {
      k.appendChild(el('div', { class: 'pr-rysunek pr-rysunek-klocki', html: svgTag(rysujKlocki(t.h, { s: 44 }), 'pr-svg', 'budowla z klocków') }));
      var inp = el('input', { class: 'odp', type: 'text', inputmode: window.Keypad && Keypad.trybWpisu ? Keypad.trybWpisu() : 'none', maxlength: '2', autocomplete: 'off', 'aria-label': 'ile klocków – zadanie ' + (i + 1) });
      inp.dataset.nr = i; inp.dataset.pole = 0;
      if (t.pola[0].w !== null) inp.value = t.pola[0].w;
      k.appendChild(el('div', { class: 'odpowiedz-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Klocków:' }), inp]));
    }
  };

  // Stan przycisków po każdej zmianie (app.js → odswiezSesje). Zła odpowiedź po sprawdzeniu robi się szara (p.wyk).
  P.odswiez = function (karta, t) {
    var p = t.pola[0];
    if (p.zle && p.w !== null && p.wyk.indexOf(p.w) < 0 && karta.querySelector('.opcja')) p.wyk.push(p.w);
    var pokaz = t.rozwiazane || p.dobre ? p.odp : p.w;
    Array.prototype.forEach.call(karta.querySelectorAll('.opcja[data-pole]'), function (b) {
      var v = +b.dataset.wartosc, wyk = p.wyk.indexOf(v) >= 0;
      b.classList.toggle('wybrana', pokaz === v && !(p.zle && wyk));
      b.classList.toggle('pr-zla', p.zle && p.w === v);
      b.classList.toggle('wykluczona', wyk && !(p.zle && p.w === v));
      b.disabled = t.rozwiazane || p.dobre || wyk;
      b.setAttribute('aria-pressed', pokaz === v ? 'true' : 'false');
    });
  };

  // ================================================================== podpowiedzi

  function krok(tekst, rys, zapis, mowa) { return { tekst: tekst, rys: rys || null, zapis: zapis || [], mowa: mowa }; }
  var MOWA_STRZ = function (s) { return s.replace(/→/g, ' w prawo ').replace(/←/g, ' w lewo ').replace(/↑/g, ' w górę ').replace(/↓/g, ' w dół '); };

  var PODP = {
    kierunki: function (t) {
      var X = P.PRZEDMIOTY[t.g[t.x[0]][t.x[1]]], sc = function (o) { o.typ = 'pr-regal'; o.t = t; o.pyt = t.cel; return o; }, k = [];
      var ten = X.r === 'ż' ? 'ją' : X.r === 'n' ? 'je' : 'go';
      if (t.rel === 'miedzy') {
        var Y = P.PRZEDMIOTY[t.g[t.y[0]][t.y[1]]];
        k.push(krok('Znajdź na regale ' + biernik(X) + ' i ' + biernik(Y) + '. Otoczyłem je żółtą ramką.', sc({ zazn: [t.x, t.y] })));
        k.push(krok('„Między” to w środku: z jednej strony jest ' + X.m + ', a z drugiej ' + Y.m + '. Szukamy miejsca pomiędzy nimi.', sc({ zazn: [t.x, t.y], strz: [[t.x, t.cel], [t.y, t.cel]] })));
      } else if (t.rel === 'dwa') {
        var srodek = plus(t.x, KIER[t.kroki[0]]);
        k.push(krok('Zaczynamy od ' + X.d + '. Otoczyłem ' + ten + ' żółtą ramką.', sc({ zazn: [t.x], reka: true })));
        k.push(krok('Pierwszy krok: o jedno miejsce ' + RUCH[t.kroki[0]] + '. Pokazuje to czerwona strzałka.', sc({ zazn: [t.x], strz: [[t.x, srodek]], reka: true })));
        k.push(krok('Drugi krok: stąd o jedno miejsce ' + RUCH[t.kroki[1]] + '.', sc({ zazn: [t.x], strz: [[t.x, srodek], [srodek, t.cel]], reka: true })));
      } else if (t.rel === 'odwrotne') {
        k.push(krok('Znajdź ' + biernik(X) + '. Otoczyłem ' + ten + ' żółtą ramką.', sc({ zazn: [t.x], reka: t.wg === 'lewo' || t.wg === 'prawo' })));
        var wyj = t.wg === 'lewo' ? 'Zdanie mówi, że ' + X.m + ' jest na lewo od czegoś. Czyli to „coś” stoi po prawej stronie – zaraz obok.'
          : t.wg === 'prawo' ? 'Zdanie mówi, że ' + X.m + ' jest na prawo od czegoś. Czyli to „coś” stoi po lewej stronie – zaraz obok.'
          : t.wg === 'nad' ? 'Zdanie mówi, że ' + X.m + ' jest nad czymś. Czyli to „coś” jest niżej – na półce pod spodem.'
          : 'Zdanie mówi, że ' + X.m + ' jest pod czymś. Czyli to „coś” jest wyżej – na półce nad nim.';
        k.push(krok(wyj, sc({ zazn: [t.x], strz: [[t.x, t.cel]], reka: t.wg === 'lewo' || t.wg === 'prawo' })));
      } else {
        var poz = t.rel === 'lewo' || t.rel === 'prawo';
        k.push(krok('Znajdź ' + biernik(X) + '. Otoczyłem ' + ten + ' żółtą ramką.', sc({ zazn: [t.x], reka: poz })));
        var wyj2 = t.rel === 'lewo' ? 'Lewo to strona Twojej lewej ręki. Patrzymy na obrazek tak, jak go widzisz. Szukamy miejsca zaraz obok, po lewej.'
          : t.rel === 'prawo' ? 'Prawo to strona Twojej prawej ręki. Patrzymy na obrazek tak, jak go widzisz. Szukamy miejsca zaraz obok, po prawej.'
          : t.rel === 'nad' ? '„Nad” to wyżej – na półce powyżej, dokładnie nad przedmiotem.'
          : '„Pod” to niżej – na półce poniżej, dokładnie pod przedmiotem.';
        k.push(krok(wyj2, sc({ zazn: [t.x], strz: [[t.x, t.cel]], reka: poz })));
      }
      k.push(krok('Odpowiedź jest w miejscu ze znakiem zapytania. Popatrz na regał w zadaniu: co tam jest? Wybierz to.', sc({ zazn: [t.x].concat(t.y ? [t.y] : []), strz: t.rel === 'dwa' ? [[t.x, plus(t.x, KIER[t.kroki[0]])], [plus(t.x, KIER[t.kroki[0]]), t.cel]] : [[t.x, t.cel]] })));
      return k;
    },
    droga: function (t) {
      var k = [], sc = function (o) { o.typ = 'pr-siatka'; o.t = t; o.program = true; return o; };
      var opis = t.ruchy.map(function (m) { return STRZ[m.d] + ' ' + m.n; }).join(', ');
      k.push(krok('Robot stoi tutaj. Wykona program po kolei: ' + opis + '. Strzałka mówi, w którą stronę iść, a liczba – ile kratek.', sc({ ile: 0 }), [opis], MOWA_STRZ('Robot stoi tutaj. Wykona program po kolei: ' + opis + '. Strzałka mówi, w którą stronę iść, a liczba, ile kratek.')));
      for (var j = 0; j < t.ruchy.length - 1; j++) {
        var m = t.ruchy[j], licz = [];
        for (var q = 1; q <= m.n; q++) licz.push(q);
        var tx = (j ? 'Teraz ' : 'Najpierw ') + STRZ[m.d] + ' ' + m.n + ': ' + m.n + ' ' + odm(m.n, 'kratka', 'kratki', 'kratek') + ' ' + SLOWO[m.d] + '. Liczymy kroki: ' + licz.join(', ') + '.';
        k.push(krok(tx, sc({ ile: j + 1 }), [], MOWA_STRZ(tx)));
      }
      var ost = t.ruchy[t.ruchy.length - 1];
      var tk = 'Ostatnia strzałka: ' + STRZ[ost.d] + ' ' + ost.n + '. Policz sam ' + ost.n + ' ' + odm(ost.n, 'kratkę', 'kratki', 'kratek') + ' ' + SLOWO[ost.d] + ' od żółtego kółka i kliknij tę kratkę w zadaniu.';
      k.push(krok(tk, sc({ ile: t.ruchy.length - 1, kierunek: ost.d }), [], MOWA_STRZ(tk)));
      return k;
    },
    klocki: function (t) {
      var h = t.h, D = h.length, W = h[0].length, k = [];
      var sc = function (o) { return [Object.assign({ typ: 'pr-klocki', h: h }, o)]; };
      var ob = function (o, plan) { var l = sc(o); if (plan) l[0].plan = plan; return l; };
      k.push(krok('Policzymy klocki wieżami. Każdy klocek leży na podłodze albo na innym klocku – nic nie wisi w powietrzu.', sc({ kolory: D > 1 })));
      var zap = [];
      for (var y = 0; y < D; y++) {
        var rz = h[y].slice(), suma = rz.join(' + ');
        var przezr = []; for (var p = 0; p < y; p++) przezr.push(p);
        var nazwa = D === 1 ? 'Ta budowla ma jeden rząd wież' : y === 0 ? 'Przedni rząd' : y === 1 ? 'Drugi rząd, za nim' : 'Trzeci rząd, na samym końcu';
        var tx = nazwa + ': ' + (W === 1 ? 'jedna wieża' : W + ' ' + odm(W, 'wieża', 'wieże', 'wież')) + '. Na wierzchu każdej wieży napisałem, ile ma klocków.' +
          (y > 0 ? ' Przednie klocki zrobiłem przezroczyste – widać schowane klocki: pod każdym wierzchem wieża sięga aż do podłogi.' : '');
        zap.push((D > 1 ? (y + 1) + '. rząd: ' : '') + suma);
        var liczbyRz = []; for (var q2 = 0; q2 <= y; q2++) liczbyRz.push(q2);
        k.push(krok(tx, ob({ kolory: D > 1, przezr: przezr, rzad: y, liczby: true, liczbyRzad: [y] }, D > 1 ? { rzedy: liczbyRz } : null), zap.slice()));
      }
      var wszystkie = [].concat.apply([], h);
      k.push(krok('Teraz dodaj liczby ze wszystkich wież: ' + wszystkie.join(' + ') + '. Ile to razem? Wpisz wynik.', ob({ kolory: D > 1, liczby: true }, D > 1 ? {} : null), zap.concat([wszystkie.join(' + ') + ' = ?'])));
      return k;
    }
  };

  P.podpowiedz = function (s, nr) {
    var t = s.zadania[nr];
    return {
      metoda: { id: t.rodzaj, nazwa: P.NAZWY[t.rodzaj], krotko: P.KROTKO[t.rodzaj] },
      kroki: PODP[t.rodzajPr](t),
      zadanie: t.rodzajPr === 'droga' ? 'Gdzie zatrzyma się robot?' : t.rodzajPr === 'klocki' ? 'Ile klocków jest w tej budowli?' : t.pytanie,
      wynikTekst: P.odpowiedzTekst(t),
      znane: [],
      zagadka: true, przestrzen: true, rodzaj: t.rodzaj,
      odpowiedzi: [t.pola[0].odp]
    };
  };

  // Galeria: przykład danego rodzaju (bez punktów), z przyciskiem „Inne zadanie”.
  P.przyklad = function (typ, tr) {
    var t = GEN[typ](tr || 2, {});
    var h = P.podpowiedz({ zadania: [t] }, 0);
    h.inne = function () { return P.przyklad(typ, tr); };
    return h;
  };

  P.odpowiedzTekst = function (t) {
    if (t.rodzajPr === 'kierunki') return P.nazwaOpcji(t, t.pola[0].odp);
    if (t.rodzajPr === 'droga') { var v = t.pola[0].odp; return 'wiersz ' + (Math.floor(v / t.N) + 1) + ', kolumna ' + (v % t.N + 1); }
    return String(t.pola[0].odp);
  };

  if (window.PodpRysuj) {
    PodpRysuj.dodaj('pr-regal', function (s) { return rysujRegal(s.t, { k: 100, zazn: s.zazn, pyt: s.pyt, strz: s.strz, reka: s.reka }); });
    PodpRysuj.dodaj('pr-siatka', function (s) { return rysujSiatke(s.t, { k: 62, ile: s.ile, kierunek: s.kierunek, program: s.program }); });
    PodpRysuj.dodaj('pr-klocki', function (s) {
      var b = rysujKlocki(s.h, { s: 72, przezr: s.przezr, rzad: s.rzad, liczby: s.liczby, liczbyRzad: s.liczbyRzad, kolory: s.kolory });
      if (!s.plan) return b;
      // plan „z góry” obok budowli (w jednym rzędzie – okno podpowiedzi nie rośnie)
      var pl = planZGory(s.h, { k: 56, rzedy: s.plan.rzedy }), H = Math.max(b.h, pl.h), odst = 70;
      return { svg: '<g transform="translate(0,' + n1((H - b.h) / 2) + ')">' + b.svg + '</g><g transform="translate(' + n1(b.w + odst) + ',' + n1((H - pl.h) / 2) + ')">' + pl.svg + '</g>', w: b.w + odst + pl.w, h: H };
    });
    PodpRysuj.dodaj('pr-plan', function (s) { return planZGory(s.h, { k: 50, rzedy: s.rzedy }); });
  }

  // ================================================================== wydruk (druk.js)

  P.kartaDruk = function (t, i, klucz) {
    var k = el('div', { class: 'zadanie zagadka przestrzen dr-zagadka dr-przestrzen pr-' + t.rodzajPr + (klucz ? ' dr-klucz-karta' : '') });
    k.appendChild(el('span', { class: 'nr', text: (i + 1) + '.' }));
    k.appendChild(el('p', { class: 'pr-pytanie', text: t.pytanie }));
    var odp = t.pola[0].odp;
    if (t.rodzajPr === 'kierunki') {
      k.appendChild(el('div', { class: 'pr-rysunek', html: svgTag(rysujRegal(t, { k: 56, wyrozn: klucz ? t.cel : null }), 'pr-svg') }));
      k.appendChild(el('div', { class: 'dr-opcje' }, t.opcje.map(function (v) {
        return el('span', { class: 'dr-opcja' + (klucz && v === odp ? ' dr-odp-klucz' : '') }, [el('span', { html: P.ikonaSvg(v, 22) }), document.createTextNode(' ' + P.nazwaOpcji(t, v))]);
      })));
    } else if (t.rodzajPr === 'droga') {
      k.appendChild(el('div', { class: 'pr-program' }, [el('span', { class: 'pr-program-et', text: 'Program:' })].concat(t.ruchy.map(function (m) { return el('span', { class: 'pr-ruch', text: STRZ[m.d] + ' ' + m.n }); }))));
      k.appendChild(el('div', { class: 'pr-rysunek pr-rysunek-siatka', html: svgTag(rysujSiatke(t, { k: 34, cel: klucz ? odp : null }), 'pr-svg') }));
    } else {
      k.appendChild(el('div', { class: 'pr-rysunek pr-rysunek-klocki', html: svgTag(rysujKlocki(t.h, { s: 38 }), 'pr-svg') }));
      k.appendChild(el('div', { class: 'odpowiedz-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Klocków:' }),
        el('span', { class: 'dr-okienko' + (klucz ? ' dr-odp-klucz' : ''), text: klucz ? String(odp) : '' })]));
    }
    return k;
  };

  // ================================================================== podsumowanie (progress.js)

  var RADA = {
    'pr-kierunki': 'Lewo, prawo, nad, pod – podnieś lewą rękę i sprawdzaj, w którą stronę patrzysz.',
    'pr-droga': 'Droga robota – przesuwaj palec po kratkach i licz głośno każdy krok.',
    'pr-klocki': 'Klocki – licz wieżami i pamiętaj o klockach schowanych z tyłu.'
  };
  P.podsumowanie = function (wpis, poprzedni) {
    var dobrze = [], cwiczyc = [], zad = wpis.zadania || [];
    var czyste = function (z) { return !z.p && !z.h; }, ok = zad.filter(czyste).length;
    if (zad.length && ok === zad.length) dobrze.push('Wszystkie ' + zad.length + ' zadania od razu dobrze! 🌟');
    else if (zad.length && ok / zad.length >= 0.6) dobrze.push(ok + ' z ' + zad.length + ' zadań od razu dobrze.');
    Object.keys(P.NAZWY).forEach(function (r) {
      var l = zad.filter(function (z) { return z.zg === r; });
      if (l.length >= 2 && l.every(czyste)) dobrze.push(P.NAZWY[r] + ': wszystkie od razu dobrze! 🧊');
      if (l.some(function (z) { return !czyste(z); })) cwiczyc.push(RADA[r]);
    });
    if (zad.length && zad.every(function (z) { return !z.h; })) dobrze.push('Wszystko bez podpowiedzi! 💪');
    if (poprzedni) {
      var pr = function (w) { return w.procentRanking != null ? w.procentRanking : w.procent; }, roznica = pr(wpis) - pr(poprzedni);
      if (roznica >= 5) dobrze.push('Lepiej niż ostatnio (o ' + Scoring.format(roznica) + ' punktu procentowego)! 📈');
      if (poprzedni.max === wpis.max && wpis.czasMs < poprzedni.czasMs * 0.9) dobrze.push('Szybciej niż ostatnio! ⏱️');
    }
    if (!dobrze.length) dobrze.push('Wszystkie zadania zrobione – to już sukces! 🙂');
    return { dobrze: dobrze, cwiczyc: cwiczyc };
  };

  // ================================================================== formularz (app.js)

  P.wypelnijFormularz = function (f, u) {
    var pu = P.ustawienia(u);
    Array.prototype.forEach.call(f.querySelectorAll('input[name=pr-rodzaj]'), function (c) { c.checked = pu.rodzaje.indexOf(c.value) >= 0; });
    Array.prototype.forEach.call(f.querySelectorAll('input[name=pr-trudnosc]'), function (r) { r.checked = +r.value === pu.trudnosc; });
    Array.prototype.forEach.call(f.querySelectorAll('input[name=pr-liczba]'), function (r) { r.checked = +r.value === pu.liczba; });
  };
  P.czytajFormularz = function (f) {
    var zazn = function (n) { var e = f.querySelector('input[name=' + n + ']:checked'); return e ? +e.value : null; };
    return {
      rodzaje: Array.prototype.map.call(f.querySelectorAll('input[name=pr-rodzaj]:checked'), function (c) { return c.value; }),
      trudnosc: zazn('pr-trudnosc') || 1,
      liczba: zazn('pr-liczba') || P.DOMYSLNE.liczba
    };
  };
  P.bledy = function (u) { return u.rodzaje && u.rodzaje.length ? {} : { przestrzen: 'Zaznacz co najmniej jeden rodzaj zadań.' }; };

  window.Przestrzen = P;
})();
