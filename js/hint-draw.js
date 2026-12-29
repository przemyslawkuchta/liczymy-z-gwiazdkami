/* hint-draw.js – rysowanie scen podpowiedzi jako SVG (własne grafiki, bez bibliotek).
   Każda scena to zwykły obiekt z hints.js (pole „typ”: os, klocki, talerze, kropki,
   liczydlo, tasma, rozklad). Funkcje zwracają tekst SVG, więc działają też w testach.
   Elementy z „nowy: true” dostają łagodną animację wejścia (klasy pr-* w style.css). */
(function () {
  'use strict';

  var R = {};
  var KOL = { a: '#2b59c3', b: '#ef7d17', c: '#2e9d5b', d: '#8a4fd0', x: '#d83a3a', g: '#aab4c5', y: '#e0a800' };
  var JASNY = { a: '#d9e5fb', b: '#fde2c6', c: '#d3f0de', d: '#ebdcf9', x: '#f9d6d6', g: '#eef1f6' };
  var TUSZ = '#1f2a44';
  var PISMO = "Ulamki,'Segoe Print','Comic Sans MS','Segoe UI',cursive";
  // Szerokość płótna: 920 jednostek na komputerze i tablecie, 560 na telefonie – tam płótno ma ok. 300 px,
  // więc przy 920 cyfry miałyby 4–7 px. Mierzymy przy każdym rysowaniu (telefon można obrócić).
  var SZEROKIE = 920, WASKIE = 560, MIN_W = SZEROKIE;
  function dobierzPlotno() { MIN_W = window.matchMedia && window.matchMedia('(max-width: 700px)').matches ? WASKIE : SZEROKIE; }

  function n1(x) { return Math.round(x * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function opoz(s) { return s ? ' style="animation-delay:' + Math.round(s * 100) / 100 + 's"' : ''; }

  function tekst(x, y, s, o) {
    o = o || {};
    var st = 'font-family:' + PISMO + ';' + (o.waga ? 'font-weight:' + o.waga + ';' : '') + (o.delay ? 'animation-delay:' + n1(o.delay) + 's;' : '');
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" text-anchor="' + (o.anchor || 'middle') + '" font-size="' + (o.size || 26) +
      '" fill="' + (o.fill || TUSZ) + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + ' style="' + st + '">' + esc(s) + '</text>';
  }

  // Znak zapytania w żółtym kółku – miejsce, które dziecko liczy samo.
  function pytajnik(x, y, r, cls, delay) {
    r = r || 20;
    return '<g class="pr-pyt ' + (cls || '') + '"' + opoz(delay) + '><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="#fff4c2" stroke="' + KOL.y + '" stroke-width="3" stroke-dasharray="6 4"/>' +
      tekst(x, y + r * 0.42, '?', { size: Math.round(r * 1.3), fill: '#9a6b00', waga: 700 }) + '</g>';
  }

  function grot(x, y, kat, kolor, cls, delay) {
    var a = kat, s = 11;
    var p1 = [x, y], p2 = [x - s * Math.cos(a - 0.5), y - s * Math.sin(a - 0.5)], p3 = [x - s * Math.cos(a + 0.5), y - s * Math.sin(a + 0.5)];
    return '<polygon points="' + [p1, p2, p3].map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" fill="' + kolor + '"' + (cls ? ' class="' + cls + '"' : '') + opoz(delay) + '/>';
  }

  // Żabka skacząca po osi (własny rysunek).
  function zabka() {
    return '<g class="pr-zabka">' +
      '<ellipse cx="0" cy="-15" rx="16" ry="12" fill="#5cb85c" stroke="#2e7d32" stroke-width="2"/>' +
      '<circle cx="-7" cy="-27" r="6" fill="#fff" stroke="#2e7d32" stroke-width="2"/><circle cx="7" cy="-27" r="6" fill="#fff" stroke="#2e7d32" stroke-width="2"/>' +
      '<circle cx="-6" cy="-27" r="2.6" fill="' + TUSZ + '"/><circle cx="8" cy="-27" r="2.6" fill="' + TUSZ + '"/>' +
      '<path d="M-7 -12 Q0 -6 7 -12" fill="none" stroke="#1b5e20" stroke-width="2" stroke-linecap="round"/></g>';
  }

  // ------------------------------------------------------------------ oś liczbowa

  // Kilka nowych skoków w jednym kroku rysujemy po kolei; każdy trwa czasSkoku sekund.
  function noweSkoki(s) { return (s.skoki || []).filter(function (j) { return j.nowy; }); }
  function czasSkoku(ile) { return ile > 1 ? Math.min(0.9, 4.5 / ile) : 1.2; }

  function os(s) {
    var swieze = noweSkoki(s), CZ = czasSkoku(swieze.length);
    function start(j) { return Math.max(0, swieze.indexOf(j)) * CZ; }
    var L = 50, P = MIN_W - 50, y = 205, H = 300;
    var span = Math.max(1, s.do - s.od), u = (P - L) / span;
    function X(v) { return L + (v - s.od) * u; }
    var out = [];
    out.push('<line x1="' + (L - 22) + '" y1="' + y + '" x2="' + (P + 22) + '" y2="' + y + '" stroke="' + TUSZ + '" stroke-width="3"/>');
    out.push(grot(P + 30, y, 0, TUSZ));
    for (var v = s.od; v <= s.do; v++) {
      var duza = v % 10 === 0, srednia = v % 5 === 0;
      if (!duza && !srednia && u < 5) continue;
      var dl = duza ? 14 : srednia ? 10 : 6;
      out.push('<line x1="' + n1(X(v)) + '" y1="' + (y - dl) + '" x2="' + n1(X(v)) + '" y2="' + (y + dl) + '" stroke="' + TUSZ + '" stroke-width="' + (duza ? 3 : 1.6) + '"/>');
    }

    // podpisy pod osią: najpierw ważne (start, skoki, punkty), potem pełne dziesiątki, jeśli jest miejsce
    var wazne = {}, kolejnosc = [];
    function dodaj(v, t, kolor, pyt, nowy, delay) {
      if (v < s.od || v > s.do) return;
      if (!wazne[v]) kolejnosc.push(v);
      wazne[v] = { t: t, kolor: kolor, pyt: pyt, nowy: nowy, delay: delay };
    }
    if (s.start != null) dodaj(s.start, String(s.start), 'a');
    (s.punkty || []).forEach(function (p) { dodaj(p.v, String(p.v), p.kolor || 'a'); });
    s.skoki.forEach(function (j) {
      if (j.pytanie) dodaj(j.na, '?', 'y', true, j.nowy, start(j) + CZ);
      else if (!s.bezLadowan) dodaj(j.na, String(j.na), j.minus ? 'x' : (j.kolor || 'c'), false, j.nowy, start(j) + CZ);
    });
    var rzedy = [[], [], []];
    function wolne(rz, x, w) { return rzedy[rz].every(function (p) { return Math.abs(p[0] - x) >= (p[1] + w) / 2 + 6; }); }
    kolejnosc.sort(function (p, q) { return p - q; }).forEach(function (v) {
      var e = wazne[v], x = X(v), w = e.pyt ? 44 : e.t.length * 15 + 6;
      var rz = wolne(0, x, w) ? 0 : wolne(1, x, w) || MIN_W === SZEROKIE ? 1 : 2;   // trzeci rząd tylko na wąskim płótnie
      if (rz === 2) H = 334;
      rzedy[rz].push([x, w]);
      var yy = y + 46 + rz * 34, cls = e.nowy ? 'pr-pojaw' : '';
      out.push('<circle cx="' + n1(x) + '" cy="' + y + '" r="6" fill="' + KOL[e.kolor] + '"' + (cls ? ' class="' + cls + '"' : '') + opoz(e.nowy ? e.delay : 0) + '/>');
      if (e.pyt) out.push(pytajnik(x, yy - 8, 19, cls, e.nowy ? e.delay : 0));
      else out.push(tekst(x, yy, e.t, { size: 26, fill: KOL[e.kolor], waga: 700, cls: cls, delay: e.nowy ? e.delay : 0 }));
    });
    if (u * 10 >= 30) {
      for (v = Math.ceil(s.od / 10) * 10; v <= s.do; v += 10) {
        if (wazne[v] || v === s.ukryj) continue;
        var x = X(v);
        if (wolne(0, x, String(v).length * 13 + 4)) { rzedy[0].push([x, String(v).length * 13]); out.push(tekst(x, y + 46, String(v), { size: 22, fill: '#6b7894' })); }
      }
    }

    // skoki (łuki nad osią)
    var sciezkaZabki = null, t0;
    s.skoki.forEach(function (j) {
      var x1 = X(j.z), x2 = X(j.na), dx = Math.abs(x2 - x1), h = Math.min(125, 30 + dx * 0.45), yy = y - 6, mx = (x1 + x2) / 2;
      var d = 'M' + n1(x1) + ' ' + yy + ' Q' + n1(mx) + ' ' + n1(yy - 2 * h) + ' ' + n1(x2) + ' ' + yy;
      var kolor = j.minus ? KOL.x : KOL[j.kolor || 'c'];
      t0 = start(j);
      out.push('<path d="' + d + '" fill="none" stroke="' + kolor + '" stroke-width="3.5" stroke-linecap="round"' + (j.nowy ? ' class="pr-rysuj" pathLength="1"' + (swieze.length > 1 ? ' style="animation-duration:' + n1(CZ) + 's;animation-delay:' + Math.round(t0 * 100) / 100 + 's"' : '') : '') + '/>');
      var kat = Math.atan2(yy - (yy - 2 * h), x2 - mx);
      out.push(grot(x2, yy, kat, kolor, j.nowy ? 'pr-pojaw' : '', j.nowy ? t0 + CZ * 0.9 : 0));
      if (j.et === '?') out.push(pytajnik(mx, yy - h - 22, 17, j.nowy ? 'pr-pojaw' : '', j.nowy ? t0 + CZ / 2 : 0));
      else out.push(tekst(mx, yy - h - 10, j.et, { size: dx < 44 ? 20 : 26, fill: kolor, waga: 700, cls: j.nowy ? 'pr-pojaw' : '', delay: j.nowy ? t0 + CZ / 2 : 0 }));
      if (j.nowy) sciezkaZabki = sciezkaZabki ? sciezkaZabki + ' ' + d.slice(d.indexOf('Q')) : d;
    });
    if (sciezkaZabki) {
      out.push('<g>' + zabka() + '<animateMotion dur="' + (PodpRysuj.spokojnie() ? '.01s' : n1(CZ * swieze.length) + 's') + '" begin="0s" fill="freeze" ' + (swieze.length > 1 ? 'calcMode="linear"' : 'calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.6 1"') + ' path="' + sciezkaZabki + '"/></g>');
    } else {
      var poz = s.skoki.length ? s.skoki[s.skoki.length - 1].na : s.start;
      if (poz != null) out.push('<g transform="translate(' + n1(X(poz)) + ',' + (y - 6) + ')">' + zabka() + '</g>');
    }
    return { svg: out.join(''), w: MIN_W, h: H };
  }

  // ------------------------------------------------------------------ klocki (paski i kostki)

  // z: skąd klocek przyjeżdża ({ dx, dy }) – wtedy się przesuwa, zamiast pojawiać się na miejscu
  function przesuw(z, delay) { return ' style="--dx:' + n1(z.dx) + 'px;--dy:' + n1(z.dy) + 'px' + (delay ? ';animation-delay:' + Math.round(delay * 100) / 100 + 's' : '') + '"'; }
  function stanKlocka(e, z) {
    if (z) return ' pr-suwaj';
    return (e.skresl ? ' pr-skreslony' : '') + (e.nowy ? ' pr-pop' : '');
  }
  function krzyzyk(x, y, w, h) {
    return '<path d="M' + n1(x - 3) + ' ' + n1(y - 3) + ' L' + n1(x + w + 3) + ' ' + n1(y + h + 3) + ' M' + n1(x + w + 3) + ' ' + n1(y - 3) + ' L' + n1(x - 3) + ' ' + n1(y + h + 3) +
      '" stroke="' + KOL.x + '" stroke-width="4" stroke-linecap="round" fill="none" class="pr-rysuj" pathLength="1"/>';
  }
  function pasek(x, y, e, delay, z) {
    var BW = 24, BH = 240, k = e.k || 'a', s = '<g class="pr-klocek' + (e.zKostek ? ' pr-pojaw' : stanKlocka(e, z)) + '"' + (z ? przesuw(z, delay) : opoz(delay)) + '>';
    s += '<rect x="' + x + '" y="' + y + '" width="' + BW + '" height="' + BH + '" rx="3" fill="' + JASNY[k] + '" stroke="' + (e.zazn ? KOL.y : KOL[k]) + '" stroke-width="' + (e.zazn ? 4 : 2.5) + '"/>';
    for (var i = 1; i < 10; i++) s += '<line x1="' + x + '" y1="' + (y + i * 24) + '" x2="' + (x + BW) + '" y2="' + (y + i * 24) + '" stroke="' + KOL[k] + '" stroke-width="1" opacity=".55"/>';
    s += '</g>';
    if (e.skresl) s += krzyzyk(x, y, BW, BH);
    return s;
  }
  function kostka(x, y, e, delay, z) {
    var C = 24, k = e.k || 'a', s = '<g class="pr-klocek' + stanKlocka(e, z) + '"' + (z ? przesuw(z, delay) : opoz(delay)) + '>';
    s += '<rect x="' + x + '" y="' + y + '" width="' + C + '" height="' + C + '" rx="3" fill="' + (e.zazn ? '#fff1b0' : JASNY[k]) + '" stroke="' + (e.zazn ? KOL.y : KOL[k]) + '" stroke-width="' + (e.zazn ? 3.5 : 2.5) + '"/></g>';
    if (e.skresl) s += krzyzyk(x, y, C, C);
    return s;
  }

  // Miejsca klocków w układzie grup: kolejne paski i kolejne kostki (liczone od środka rysunku, bo rysunki są wyśrodkowane).
  function miejscaKlockow(grupy) {
    var x = 10, top = 58, m = { d: [], j: [] };
    grupy.forEach(function (g) {
      if (g.op) { x += 52; return; }
      var gx = x + 16, nd = g.el.filter(function (e) { return e.r === 'd'; }).length, nj = g.el.length - nd, i;
      for (i = 0; i < nd; i++) m.d.push({ x: gx + i * 32, y: top + 10 });
      var cx = gx + nd * 32 + (nd ? 14 : 0);
      for (i = 0; i < nj; i++) m.j.push({ x: cx + (i % 5) * 28, y: top + 10 + Math.floor(i / 5) * 28 });
      x += Math.max(cx - x + (nj ? 5 * 28 + 8 : 6) + 8, 90) + 14;
    });
    ['d', 'j'].forEach(function (r) { m[r].forEach(function (p) { p.x -= x / 2; }); });
    m.w = x;
    return m;
  }

  // s.zUkladu – grupy z poprzedniego kroku: klocki przyjeżdżają ze swoich dawnych miejsc.
  // Pasek „zKostek” składa się z 10 kostek (s.pominKostek – tyle kostek zniknęło), kostki „zPaska” wychodzą z ostatniego paska.
  function klocki(s) {
    var stare = s.zUkladu && miejscaKlockow(s.zUkladu), teraz = stare && miejscaKlockow(s.grupy), nrD = 0, nrJ = 0, nrP = 0;
    function skad(r, nr, zP) {
      var t = teraz[r][nr], p;
      if (zP != null) { p = stare.d[stare.d.length - 1]; p = p && { x: p.x, y: p.y + zP * 24 }; }
      else p = stare[r][r === 'j' ? nr + (s.pominKostek || 0) : nr];
      if (!p || !t || (Math.abs(p.x - t.x) < 1 && Math.abs(p.y - t.y) < 1)) return null;
      return { dx: p.x - t.x, dy: p.y - t.y };
    }
    var top = 58, BH = 240, out = [], x = 10;
    s.grupy.forEach(function (g) {
      if (g.op) { out.push(tekst(x + 26, top + BH / 2 + 18, g.op, { size: 56, fill: '#2a62b5', waga: 700 })); x += 52; return; }
      var bars = g.el.filter(function (e) { return e.r === 'd'; }), cubes = g.el.filter(function (e) { return e.r === 'j'; });
      var gx = x + 16, wew = [], d = 0;
      bars.forEach(function (e, i) {
        var nr = nrD++, px = gx + i * 32;
        if (stare && e.zKostek) {
          for (var q = 0; q < 10; q++) {
            var sk = stare.j[q], cel = teraz.d[nr];
            wew.push(kostka(px, top + 10 + q * 24, { r: 'j', k: e.k }, q * 0.06, { dx: sk.x - cel.x, dy: sk.y - cel.y - q * 24 }));
          }
          wew.push(pasek(px, top + 10, e, 1.6));
        } else wew.push(pasek(px, top + 10, e, e.nowy ? (d++) * 0.08 : 0, stare && skad('d', nr)));
      });
      var cx = gx + bars.length * 32 + (bars.length ? 14 : 0);
      cubes.forEach(function (e, i) {
        var nr = nrJ++, zP = stare && e.zPaska ? nrP++ : null;
        wew.push(kostka(cx + (i % 5) * 28, top + 10 + Math.floor(i / 5) * 28, e, e.nowy ? (d++) * 0.05 : zP ? zP * 0.06 : 0, stare && skad('j', nr, zP)));
      });
      var w = cx - x + (cubes.length ? 5 * 28 + 8 : 6) + 8;
      w = Math.max(w, 90);
      out.push('<rect x="' + x + '" y="' + (top - 4) + '" width="' + w + '" height="' + (BH + 28) + '" rx="14" fill="rgba(255,255,255,.75)" stroke="#c9d3e3" stroke-width="2" stroke-dasharray="7 5"/>');
      if (g.lasso && cubes.length >= 10) out.push('<rect x="' + (cx - 6) + '" y="' + (top + 4) + '" width="' + (5 * 28 + 8) + '" height="' + (2 * 28 + 8) + '" rx="10" fill="none" stroke="' + KOL.y + '" stroke-width="4" stroke-dasharray="8 5" class="pr-pop"/>');
      out = out.concat(wew);
      if (g.et) out.push(tekst(x + w / 2, top - 16, g.et, { size: 32, waga: 700 }));
      x += w + 14;
    });
    return { svg: out.join(''), w: x, h: top + BH + 40 };
  }

  // ------------------------------------------------------------------ talerze z jabłkami

  function jablko(x, y, cls, delay) {
    return '<g class="' + (cls || '') + '"' + opoz(delay) + '>' +
      '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="10.5" fill="#e53935" stroke="#a31515" stroke-width="1.5"/>' +
      '<circle cx="' + n1(x - 3.5) + '" cy="' + n1(y - 3.5) + '" r="3" fill="#ff8a80" opacity=".8"/>' +
      '<path d="M' + n1(x) + ' ' + n1(y - 10) + ' q1 -5 4 -7" stroke="#6d4c2f" stroke-width="2" fill="none"/>' +
      '<path d="M' + n1(x + 2) + ' ' + n1(y - 13) + ' q6 -4 9 1 q-6 3 -9 -1z" fill="#43a047"/></g>';
  }

  // Jabłka kładziemy po kolei: talerz po talerzu albo – przy rozdawaniu (s.rundami) – po jednym na każdy talerz.
  // s.jablkaOd: jabłka o niższym numerze już leżą (zostały z poprzednich rund).
  function planJablek(s) {
    var od = s.noweOd || 0, j0 = s.jablkaOd || 0, tal = Math.max(0, s.ile - od), nowych = Math.max(0, s.po - j0), ile = tal * nowych;
    var co = ile ? Math.min(s.rundami ? 0.3 : 0.16, 3.2 / ile) : 0;
    return { od: od, j0: j0, na: nowych, co: co, czas: s.noweJablka ? 0.3 + ile * co : 0,
      kiedy: function (i, j) { return 0.3 + co * (s.rundami ? (j - j0) * tal + (i - od) : (i - od) * nowych + (j - j0)); } };
  }

  function talerze(s) {
    var plan = planJablek(s);
    var SW = 178, SH = 152, out = [], n = s.ile;
    if (n === 0) {
      out.push('<ellipse cx="180" cy="80" rx="80" ry="36" fill="none" stroke="#aab4c5" stroke-width="3" stroke-dasharray="9 7"/>');
      out.push('<line x1="110" y1="40" x2="250" y2="120" stroke="' + KOL.x + '" stroke-width="4" stroke-linecap="round"/>');
      out.push(tekst(180, 150, 'brak talerzy', { size: 24, fill: '#6b7894' }));
      return { svg: out.join(''), w: 360, h: 175 };
    }
    var kol = Math.min(n, 5), rz = Math.ceil(n / 5);
    for (var i = 0; i < n; i++) {
      var cx = 10 + (i % 5) * SW + SW / 2, cy = 14 + Math.floor(i / 5) * SH + 52;
      var duch = s.duchOd != null && i >= s.duchOd;
      var nowyT = s.noweOd != null && i >= s.noweOd;
      var g = '<g class="' + (nowyT ? 'pr-pop' : '') + '"' + opoz(!nowyT ? 0 : s.noweJablka && !s.rundami ? (i - s.noweOd) * plan.na * plan.co : (i - s.noweOd) * (s.noweJablka ? 0.03 : 0.12)) + '>';
      g += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="80" ry="38" fill="' + (duch ? 'none' : '#fff') + '" stroke="' + (duch ? KOL.y : '#8fa0bf') + '" stroke-width="' + (duch ? 3 : 2.5) + '"' + (duch ? ' stroke-dasharray="9 6"' : '') + '/>';
      if (!duch) g += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="60" ry="26" fill="none" stroke="#d5dcea" stroke-width="2"/>';
      g += '</g>';
      out.push(g);
      var po = s.po, ukl = s.uklad || po, wRz = Math.min(ukl, 5), rzJ = Math.ceil(ukl / 5);   // uklad: miejsca jak przy pełnych talerzach – jabłka nie skaczą między krokami
      for (var j = 0; j < po; j++) {
        var jx = cx - (wRz - 1) * 12 + (j % 5) * 24, jy = cy - (rzJ - 1) * 11 + Math.floor(j / 5) * 22;
        var nowyJ = s.noweJablka && i >= plan.od && j >= plan.j0;
        out.push(jablko(jx, jy, duch ? 'pr-duch' : (nowyJ ? 'pr-pop' : ''), nowyJ ? plan.kiedy(i, j) : 0));
      }
      var p = s.podpisy && s.podpisy[i];
      if (p === '?') out.push(pytajnik(cx, cy + 66, 20, 'pr-pojaw', 0.2));
      else if (p) out.push(tekst(cx, cy + 76, p, { size: 30, waga: 700, fill: KOL.a }));
    }
    return { svg: out.join(''), w: kol * SW + 20, h: rz * SH + 26 };
  }

  // ------------------------------------------------------------------ kropki (rzędy, tablice)

  var CZAS_RZEDU = 0.4;   // tyle czeka następny rząd, gdy liczymy rzędami

  function kropki(s) {
    var SP = 36, RD = 13, GAP = 14, out = [], rzedy = s.rzedy;
    var maxN = 1, podpisy = false;
    rzedy.forEach(function (r) { maxN = Math.max(maxN, r.n + (r.puste || 0)); if (r.podpis) podpisy = true; });
    function cx(i) { return 30 + i * SP + (i >= 5 ? GAP : 0); }
    function cy(r) { return 30 + r * SP + (r >= 5 && rzedy.length > 5 ? GAP : 0); }
    // s.licz: podświetlamy po kolei rzędy, które właśnie liczymy; reszta kropek blednie
    var wew = [], ruch = [], L = s.licz;
    if (L) for (var lr = L.odR; lr <= L.doR; lr++) wew.push('<rect x="' + (cx(L.odK) - 17) + '" y="' + (cy(lr) - 17) + '" width="' + (cx(L.doK) - cx(L.odK) + 34) + '" height="34" rx="17" fill="#fff1b0" stroke="' + KOL.y + '" stroke-width="2" class="pr-pojaw"' + opoz(0.3 + (lr - L.odR) * CZAS_RZEDU) + '/>');
    rzedy.forEach(function (r, ri) {
      var ile = r.n + (r.puste || 0);
      for (var i = 0; i < ile; i++) {
        var x = cx(i), y = cy(ri), pusta = i >= r.n;
        var k = (r.kolory && r.kolory[i]) || r.kolor || 'a';
        var nowy = r.nowy || (r.noweOd != null && i >= r.noweOd && !pusta);
        var cls = nowy ? 'pr-pop' : '';
        var delay = nowy ? (r.nowy ? ri * 0.1 + i * 0.03 : (i - r.noweOd) * 0.12) : 0;
        var skresl = r.skresl && r.skresl.indexOf(i) >= 0, zazn = r.zazn && r.zazn.indexOf(i) >= 0;
        var polowa = s.polowa != null && i >= s.polowa;
        var zX = r.zRzedu != null && nowy ? i - r.noweOd : null;   // kropka przychodzi z innego rzędu
        if (pusta) wew.push('<circle cx="' + x + '" cy="' + y + '" r="' + RD + '" fill="#fff" stroke="#b3bdcf" stroke-width="2.5" stroke-dasharray="4 3"/>');
        else if (r.duch) wew.push('<circle cx="' + x + '" cy="' + y + '" r="' + RD + '" fill="none" stroke="' + KOL[k] + '" stroke-width="2.5" stroke-dasharray="5 3" class="pr-pop"' + opoz(0.2 + i * 0.03) + '/>');
        else if (zX != null) ruch.push('<circle cx="' + x + '" cy="' + y + '" r="' + RD + '" fill="' + KOL[k] + '" class="pr-suwaj"' + przesuw({ dx: cx(zX) - x, dy: cy(r.zRzedu) - y }, 0.2 + zX * 0.15) + '/>');
        else if (r.przyszlyOd != null) ruch.push('<circle cx="' + x + '" cy="' + y + '" r="' + RD + '" fill="' + KOL[k] + '" class="pr-suwaj"' + przesuw({ dx: cx(i + r.przyszlyOd) - x, dy: 0 }, 0.9) + '/>');
        else {
          var blada = L && (ri < L.odR || ri > L.doR || i < L.odK || i > L.doK);
          wew.push('<circle cx="' + x + '" cy="' + y + '" r="' + RD + '" fill="' + KOL[k] + '"' + (cls ? ' class="' + cls + '"' : '') + opoz(delay) +
            (skresl || polowa || blada ? ' opacity=".28"' : '') + '/>');
          if (zazn) wew.push('<circle cx="' + x + '" cy="' + y + '" r="' + (RD + 4) + '" fill="none" stroke="' + KOL.y + '" stroke-width="3.5" class="pr-pojaw"/>');
          if (skresl) wew.push('<path d="M' + (x - 13) + ' ' + (y - 13) + ' L' + (x + 13) + ' ' + (y + 13) + ' M' + (x + 13) + ' ' + (y - 13) + ' L' + (x - 13) + ' ' + (y + 13) + '" stroke="' + KOL.x + '" stroke-width="4" stroke-linecap="round" fill="none" class="pr-rysuj" pathLength="1"/>');
        }
      }
      if (r.podpis === '?') wew.push(pytajnik(cx(maxN - 1) + 56, cy(ri), 16, 'pr-pojaw', 0.3));
      else if (r.podpis) wew.push(tekst(cx(maxN - 1) + 32, cy(ri) + 10, r.podpis, { size: 28, waga: 700, fill: KOL[r.kolor || 'a'], anchor: 'start', cls: L || r.zRzedu != null ? 'pr-pojaw' : '', delay: L ? 0.3 + (ri - L.odR) * CZAS_RZEDU : r.zRzedu != null ? 1.2 + (r.n - r.noweOd) * 0.15 : 0 }));
    });
    wew = wew.concat(ruch);   // wędrujące kropki na wierzchu
    var W = cx(maxN - 1) + RD + (podpisy ? 110 : 20), H = cy(rzedy.length - 1) + RD + 22;
    if (s.liniaPoRzedzie != null) { var ly = (cy(s.liniaPoRzedzie) + cy(s.liniaPoRzedzie + 1)) / 2; wew.push('<line x1="8" y1="' + ly + '" x2="' + (cx(maxN - 1) + 22) + '" y2="' + ly + '" stroke="' + TUSZ + '" stroke-width="3" stroke-dasharray="10 6"/>'); }
    if (s.liniaPoKolumnie != null) { var lx = (cx(s.liniaPoKolumnie) + cx(s.liniaPoKolumnie + 1)) / 2; wew.push('<line x1="' + lx + '" y1="8" x2="' + lx + '" y2="' + (H - 6) + '" stroke="' + TUSZ + '" stroke-width="3" stroke-dasharray="10 6"/>'); }
    if (s.polowa != null) {
      var px = (cx(s.polowa - 1) + cx(s.polowa)) / 2;
      wew.push('<line x1="' + px + '" y1="4" x2="' + px + '" y2="' + (H - 4) + '" stroke="' + KOL.x + '" stroke-width="3.5" stroke-dasharray="12 7" class="pr-rysuj" pathLength="1"/>');
      wew.push(tekst(px, H + 18, '✂', { size: 28, fill: KOL.x }));
      H += 26;
    }
    var tresc = wew.join('');
    if (s.obrot) tresc = '<g class="pr-obrot">' + tresc + '</g>';
    out.push(tresc);
    return { svg: out.join(''), w: W, h: H };
  }

  // ------------------------------------------------------------------ liczydło

  function liczydlo(s) {
    var SP = 30, L = 44, SRODEK = 150, rzedy = s.rzedy, out = [];
    var drut = 10 * SP + SRODEK, W = L * 2 + drut, H = rzedy.length * 38 + 34;
    out.push('<rect x="8" y="6" width="' + (W - 16) + '" height="' + (H - 12) + '" rx="14" fill="#fdf3e1" stroke="#8d5a3b" stroke-width="10"/>');
    rzedy.forEach(function (r, ri) {
      var y = 34 + ri * 38;
      out.push('<line x1="' + (L - 10) + '" y1="' + y + '" x2="' + (L + drut + 10) + '" y2="' + y + '" stroke="#c8b08f" stroke-width="4"/>');
      var prawe = r.a + r.b;
      for (var i = 0; i < 10; i++) {
        var naPrawo = i >= 10 - prawe, xL = L + i * SP + SP / 2, xP = L + drut - (10 - i) * SP + SP / 2;
        var x = naPrawo ? xP : xL, kolor, cls = '', styl = '';
        if (i >= 10 - r.a) { kolor = KOL.a; if (r.nowyA) { cls = 'pr-suwaj'; styl = '--dx:' + n1(xL - xP) + 'px;'; } }
        else if (naPrawo) { kolor = KOL.b; if (r.nowyB) { cls = 'pr-suwaj'; styl = '--dx:' + n1(xL - xP) + 'px;animation-delay:.3s;'; } }
        else kolor = i < 5 ? '#f3b4b0' : '#b2cdf1';
        out.push('<circle cx="' + n1(x) + '" cy="' + y + '" r="13" fill="' + kolor + '" stroke="rgba(0,0,0,.25)" stroke-width="1.5"' + (cls ? ' class="' + cls + '"' : '') + (styl ? ' style="' + styl + '"' : '') + '/>');
      }
    });
    return { svg: out.join(''), w: W, h: H };
  }

  // ------------------------------------------------------------------ pasek części (model taśmowy)

  function tasma(s) {
    var x0 = 40, BW = MIN_W - 100, h = 58, y1 = 20, y2 = y1 + h + 30, out = [];
    var c = s.calosc;
    out.push('<rect x="' + x0 + '" y="' + y1 + '" width="' + BW + '" height="' + h + '" rx="10" fill="' + (c.pyt ? '#fff4c2' : JASNY.a) + '" stroke="' + (c.pyt ? KOL.y : KOL.a) + '" stroke-width="3"' + (c.pyt ? ' stroke-dasharray="9 6"' : '') + '/>');
    if (c.pyt) out.push(pytajnik(x0 + BW / 2, y1 + h / 2, 21));
    else out.push(tekst(x0 + BW / 2, y1 + h / 2 + 12, c.et, { size: 34, waga: 700, fill: KOL.a }));
    var x = x0, suma = 0;
    s.czesci.forEach(function (p) { suma += p.v; });
    var skala = BW / Math.max(c.v, suma, 1);
    // mała część ma najmniej 70 px (musi się zmieścić liczba); miejsce oddają jej większe – tak samo dla 1 + 99 i 99 + 1
    var szer = s.czesci.map(function (p) { return Math.max(70, p.v * skala); }), pelny = suma >= c.v;
    var nadmiar = szer.reduce(function (a, b) { return a + b; }, 0) - BW, duze = szer.reduce(function (a, b) { return a + (b > 70 ? b - 70 : 0); }, 0);
    if (nadmiar > 0 && duze > 0) szer = szer.map(function (w) { return w > 70 ? w - nadmiar * (w - 70) / duze : w; });
    s.czesci.forEach(function (p, i) {
      var w = szer[i];
      if (i === s.czesci.length - 1 && pelny) w = x0 + BW - x;
      var cls = p.nowy ? 'pr-pop' : '';
      out.push('<g class="' + cls + '"><rect x="' + n1(x) + '" y="' + y2 + '" width="' + n1(w - 6) + '" height="' + h + '" rx="10" fill="' + (p.pyt ? '#fff4c2' : JASNY[p.kolor || 'b']) + '" stroke="' + (p.pyt ? KOL.y : KOL[p.kolor || 'b']) + '" stroke-width="3"' + (p.pyt ? ' stroke-dasharray="9 6"' : '') + '/>');
      if (p.pyt) out.push(pytajnik(x + (w - 6) / 2, y2 + h / 2, 21));
      else out.push(tekst(x + (w - 6) / 2, y2 + h / 2 + 12, p.et, { size: 34, waga: 700, fill: KOL[p.kolor || 'b'] }));
      out.push('</g>');
      x += w;
    });
    return { svg: out.join(''), w: MIN_W, h: y2 + h + 20 };
  }

  // ------------------------------------------------------------------ zapis z „drzewkiem” rozkładu

  function rozklad(s) {
    var tok = s.tokeny, sz = [], suma = 0, out = [];
    // dwa rozkłady obok siebie (23 + 14): znak szerszy, żeby „3” i „10” z sąsiednich gałązek nie zlały się w „310”
    var znak = (s.drzewka || []).length > 1 ? 140 : 56;
    tok.forEach(function (t) { var w = /^\d+$/.test(t) || t === '?' ? t.length * 34 + 34 : znak; sz.push(w); suma += w; });
    var W = Math.max(MIN_W, suma + 40), x = (W - suma) / 2, srodki = [];
    tok.forEach(function (t, i) { srodki.push(x + sz[i] / 2); x += sz[i]; });
    var y = 74;
    tok.forEach(function (t, i) {
      var cls = '', styl = '';
      if (s.zamiana && s.zamiana.indexOf(i) >= 0) {
        var j = s.zamiana[0] === i ? s.zamiana[1] : s.zamiana[0];
        cls = 'pr-suwaj'; styl = '--dx:' + n1(srodki[j] - srodki[i]) + 'px';
      }
      var g = '<g' + (cls ? ' class="' + cls + '" style="' + styl + '"' : '') + '>';
      if (t === '?') g += pytajnik(srodki[i], y - 18, 28);
      else g += tekst(srodki[i], y, t, { size: 58, waga: 700, fill: /^\d+$/.test(t) ? TUSZ : '#2a62b5' });
      out.push(g + '</g>');
    });
    var H = 110;
    (s.drzewka || []).forEach(function (d) {
      var xs = srodki[d.pod], kol = d.kolory || ['c', 'd'], cls = d.nowy ? 'pr-pojaw' : '';
      [-1, 1].forEach(function (str, i) {
        var x2 = xs + str * 62;
        out.push('<line x1="' + n1(xs + str * 8) + '" y1="' + (y + 14) + '" x2="' + n1(x2) + '" y2="' + (y + 74) + '" stroke="' + TUSZ + '" stroke-width="3" stroke-linecap="round"' +
          (d.nowy ? ' class="pr-rysuj" pathLength="1"' : '') + '/>');
        var wyr = s.wyroznij && s.wyroznij === kol[i];
        if (wyr) out.push('<circle cx="' + n1(x2) + '" cy="' + (y + 104) + '" r="36" fill="#fff4c2" stroke="' + KOL.y + '" stroke-width="3" class="pr-pojaw"/>');
        out.push(tekst(x2, y + 118, d.galezie[i], { size: 44, waga: 700, fill: KOL[kol[i]], cls: cls, delay: d.nowy ? 0.5 : 0 }));
      });
      H = 220;
    });
    return { svg: out.join(''), w: W, h: H };
  }

  // ------------------------------------------------------------------ dwie dłonie (×9 na palcach)
  // Styl jak na obrazku od rodzica: dłonie wewnętrzną stroną do nas, grube ciemne kontury,
  // beżowe wnętrze, rozczapierzone palce. Palce 1–10 od lewej: lewy kciuk … lewy mały,
  // prawy mały … prawy kciuk. Kontur rysowany w dwóch przejściach (gruba ciemna obwódka
  // pod spodem, wypełnienie na wierzchu), żeby palce i dłoń tworzyły jeden kształt.

  var SKORA = '#f8d6a8', KONTUR = '#2a2420';
  // lewa dłoń: [x podstawy, y podstawy, kąt, długość, szerokość] względem środka dłoni
  var PALCE_L = [[-62, 30, -52, 92, 40], [-44, -26, -16, 118, 35], [-10, -32, -3, 132, 35], [24, -27, 10, 122, 34], [55, -12, 24, 98, 31]];

  var CZAS_PALCA = 0.35;

  function dlonie(s) {
    var waskie = MIN_W < SZEROKIE, W = waskie ? 820 : MIN_W, CX = W / 2, HX = waskie ? 150 : 190, Y = 236, palce = [];
    PALCE_L.forEach(function (p, i) { palce.push({ x: CX - HX + p[0], y: Y + p[1], kat: p[2], dl: p[3], sz: p[4], nr: i + 1 }); });
    PALCE_L.slice().reverse().forEach(function (p, i) { palce.push({ x: CX + HX - p[0], y: Y + p[1], kat: -p[2], dl: p[3], sz: p[4], nr: 6 + i }); });

    function kolorPalca(nr) {
      if (nr === s.zgiety) return '#f7b3b3';
      if (s.kolory && s.zgiety) {
        if (nr < s.zgiety) return '#9ec0f5';
        if (s.kolory === 'oba') return '#ffbf75';
      }
      return SKORA;
    }
    function palec(p, kontur) {
      var zg = p.nr === s.zgiety, dl = zg ? Math.round(p.dl * 0.42) : p.dl, w = p.sz;
      var cls = zg && s.nowy ? ' class="pr-zgiecie"' : '';
      var ksztalt = '<rect x="' + (-w / 2) + '" y="' + (-dl) + '" width="' + w + '" height="' + (dl + (zg ? 14 : 40)) + '" rx="' + (w / 2) + '"' +
        (kontur ? ' fill="' + KONTUR + '" stroke="' + KONTUR + '" stroke-width="9"' : ' fill="' + kolorPalca(p.nr) + '"') + '/>';
      // zgięty palec: widać paznokieć od góry
      if (!kontur && zg) ksztalt += '<path d="M' + (-w / 2 + 7) + ' ' + (-dl + 12) + ' q' + (w / 2 - 7) + ' -9 ' + (w - 14) + ' 0" fill="none" stroke="' + KONTUR + '" stroke-width="3" stroke-linecap="round"/>';
      return '<g transform="translate(' + n1(p.x) + ',' + n1(p.y) + ') rotate(' + p.kat + ')"><g' + cls + '>' + ksztalt + '</g></g>';
    }
    function dlon(cx, kontur) {
      var d = 'M' + (cx - 76) + ' ' + (Y - 30) + ' C ' + (cx - 84) + ' ' + (Y + 40) + ', ' + (cx - 58) + ' ' + (Y + 98) + ', ' + cx + ' ' + (Y + 98) +
        ' C ' + (cx + 58) + ' ' + (Y + 98) + ', ' + (cx + 84) + ' ' + (Y + 40) + ', ' + (cx + 76) + ' ' + (Y - 30) +
        ' C ' + (cx + 40) + ' ' + (Y - 52) + ', ' + (cx - 40) + ' ' + (Y - 52) + ', ' + (cx - 76) + ' ' + (Y - 30) + ' Z';
      return '<path d="' + d + '"' + (kontur ? ' fill="' + KONTUR + '" stroke="' + KONTUR + '" stroke-width="9" stroke-linejoin="round"' : ' fill="' + SKORA + '"') + '/>';
    }
    function linie(cx, lustro) {
      var m = lustro ? -1 : 1;
      return '<path d="M' + (cx - 46 * m) + ' ' + (Y + 30) + ' Q' + (cx - 4 * m) + ' ' + (Y + 12) + ' ' + (cx + 40 * m) + ' ' + (Y + 26) +
        ' M' + (cx - 34 * m) + ' ' + (Y + 58) + ' Q' + (cx + 2 * m) + ' ' + (Y + 46) + ' ' + (cx + 32 * m) + ' ' + (Y + 56) +
        '" fill="none" stroke="' + KONTUR + '" stroke-width="3.5" stroke-linecap="round"/>';
    }
    var out = [];
    // 1) obwódka pod spodem, 2) wypełnienie na wierzchu
    out.push(dlon(CX - HX, true), dlon(CX + HX, true));
    palce.forEach(function (p) { out.push(palec(p, true)); });
    palce.forEach(function (p) { if (p.nr !== s.zgiety) out.push(palec(p, false)); });
    out.push(dlon(CX - HX, false), dlon(CX + HX, false));   // dłoń przykrywa nasady palców
    out.push(linie(CX - HX, false), linie(CX + HX, true));
    palce.forEach(function (p) { if (p.nr === s.zgiety) out.push(palec(p, true), palec(p, false)); });   // zgięty palec leży na dłoni
    // numery i strzałka nad koniuszkami palców
    palce.forEach(function (p) {
      var r = p.kat * Math.PI / 180, odl = p.dl + 26;
      var tx = p.x + odl * Math.sin(r), ty = p.y - odl * Math.cos(r);
      var zg = p.nr === s.zgiety;
      if (s.numery) out.push(tekst(tx, ty + 9, String(p.nr), { size: 26, waga: 700, fill: zg ? KOL.x : '#4a5670' }));
      if (zg) {
        var odl2 = p.dl * 0.42 + 22, ax = p.x + odl2 * Math.sin(r), ay = p.y - odl2 * Math.cos(r);
        out.push(tekst(ax, ay + 4, '↓', { size: 34, fill: KOL.x, waga: 700, cls: s.nowy ? 'pr-pojaw' : '', delay: s.nowy ? 0.4 : 0 }));
      }
    });
    // liczone palce po kolei: lewe dziesiątkami (10, 20…), prawe same kropki – ile ich jest, dziecko liczy samo
    if (s.zgiety && s.kolory) palce.forEach(function (p) {
      var lewe = s.kolory === 'lewe', nr = lewe ? p.nr - 1 : p.nr - s.zgiety - 1;
      if (lewe ? p.nr >= s.zgiety : p.nr <= s.zgiety) return;
      var r = p.kat * Math.PI / 180, odl = p.dl + 24, tx = p.x + odl * Math.sin(r), ty = p.y - odl * Math.cos(r), op = 0.4 + nr * CZAS_PALCA;
      if (lewe) out.push(tekst(tx, ty + 9, String((nr + 1) * 10), { size: 26, waga: 700, fill: KOL.a, cls: 'pr-pojaw', delay: op }));
      else out.push('<circle cx="' + n1(tx) + '" cy="' + n1(ty) + '" r="9" fill="' + KOL.b + '" class="pr-pop"' + opoz(op) + '/>');
    });
    var SKALA = 1.25;   // większe dłonie – czytelniej dla dziecka
    return { svg: '<g transform="translate(' + CX + ',' + (-14) + ') scale(' + SKALA + ') translate(' + (-CX) + ',0)">' + out.join('') + '</g>', w: W, h: Math.round((Y + 110) * SKALA) - 14 };
  }

  // ------------------------------------------------------------------ wierszyk z gruszką

  function gruszka(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M0 -62 C 20 -62 24 -36 22 -22 C 50 2 56 52 0 64 C -56 52 -50 2 -22 -22 C -24 -36 -20 -62 0 -62 Z" fill="#cddc4a" stroke="#6b7d1a" stroke-width="4"/>' +
      '<path d="M-26 10 C -30 30 -22 46 -8 52" fill="none" stroke="#f3f7b5" stroke-width="7" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M0 -60 q2 -14 10 -22" fill="none" stroke="#6d4c2f" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M6 -74 q22 -16 36 -2 q-20 12 -36 2z" fill="#58a845" stroke="#2e7d32" stroke-width="2.5"/></g>';
  }

  function wierszyk(s) {
    var waskie = MIN_W < SZEROKIE, out = [gruszka(waskie ? 64 : 150, 130)], x0 = waskie ? 136 : 270, W = MIN_W;
    s.linie.forEach(function (l, i) {
      var y = 72 + i * 70, cls = l.nowy ? 'pr-pojaw' : '';
      out.push(tekst(x0, y, l.t, { size: 42, anchor: 'start', fill: '#23408e', cls: cls }));
      if (l.pyt) out.push(pytajnik(x0 + l.t.length * 22 + 34, y - 14, 24, 'pr-pojaw', 0.8));
      if (waskie) W = Math.max(W, x0 + l.t.length * 24 + (l.pyt ? 60 : 0));
    });
    return { svg: out.join(''), w: W, h: 260 };
  }

  // ------------------------------------------------------------------ treść zadania z wyróżnieniami
  // s.czesci: [{ t, k: 'a'|'b'|'s'|null, pyt }]; s.dane – wyróżnij liczby, s.pytanie – wyróżnij pytanie.
  // Tekst w <foreignObject>, żeby przeglądarka sama łamała wiersze.
  function tresc(s) {
    var W = MIN_W, FS = 30, html = [], znaki = 0;
    s.czesci.forEach(function (c) {
      znaki += c.t.length;
      var st = '';
      if (s.dane && c.k) {
        var kol = c.k === 'b' ? 'b' : 'a';
        st += 'background:' + JASNY[kol] + ';color:' + KOL[kol] + ';font-weight:700;border-radius:8px;padding:0 4px;';
      }
      if (s.pytanie && c.pyt) st += 'background-color:' + (s.dane && c.k ? JASNY[c.k === 'b' ? 'b' : 'a'] : '#fff4c2') + ';box-shadow:0 4px 0 ' + KOL.y + ';';
      html.push('<span' + (st ? ' style="' + st + '"' : '') + '>' + esc(c.t) + '</span>');
    });
    var wiersze = Math.ceil(znaki * FS * 0.56 / (W - 60)) + 1;
    var H = wiersze * FS * 1.6 + 30;
    var div = '<div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Segoe UI,Arial,sans-serif;font-size:' + FS +
      'px;line-height:1.6;color:' + TUSZ + ';padding:10px 24px;">' + html.join('') + '</div>';
    return { svg: '<foreignObject x="0" y="0" width="' + W + '" height="' + n1(H) + '">' + div + '</foreignObject>', w: W, h: H };
  }

  var RYSUJ = { tresc: tresc, os: os, dlonie: dlonie, wierszyk: wierszyk, klocki: klocki, talerze: talerze, kropki: kropki, liczydlo: liczydlo, tasma: tasma, rozklad: rozklad };

  function czesci(rys) {
    var lista = Array.isArray(rys) ? rys : [rys];
    return lista.filter(Boolean).map(function (sc) { return RYSUJ[sc.typ](sc); });
  }

  // Wymiary sceny (gracz wyrównuje wysokość wszystkich kroków jednej podpowiedzi).
  R.wymiary = function (rys) {
    dobierzPlotno();
    if (!rys) return { w: MIN_W, h: 0 };
    var cz = czesci(rys), w = MIN_W, h = 0;
    cz.forEach(function (c, i) { w = Math.max(w, c.w); h += c.h + (i ? 16 : 0); });
    return { w: w, h: h };
  };

  // Po ilu sekundach widać na rysunku to, co mówi nowe działanie (okno podpowiedzi czeka z nim na koniec ruchu).
  R.czas = function (rys) {
    if (!rys) return 0;
    var t = 0;
    (Array.isArray(rys) ? rys : [rys]).filter(Boolean).forEach(function (s) {
      var n;
      if (s.typ === 'os' && (n = noweSkoki(s).length)) t = Math.max(t, n * czasSkoku(n));
      if (s.typ === 'talerze') t = Math.max(t, planJablek(s).czas);
      if (s.typ === 'klocki' && s.zUkladu) t = Math.max(t, 1.2);
      if (s.typ === 'kropki' && s.licz) t = Math.max(t, 0.3 + (s.licz.doR - s.licz.odR + 1) * CZAS_RZEDU);
      if (s.typ === 'kropki') s.rzedy.forEach(function (r) { if (r.zRzedu != null) t = Math.max(t, 1.3 + (r.n - r.noweOd) * 0.15); });
      if (s.typ === 'dlonie' && s.zgiety && s.kolory) t = Math.max(t, 0.4 + (s.kolory === 'lewe' ? s.zgiety - 1 : 10 - s.zgiety) * CZAS_PALCA);
    });
    return Math.round(t * 10) / 10;
  };

  // Pełny element <svg>. minW/minH – żeby rysunek nie zmieniał skali między krokami.
  R.svg = function (rys, minW, minH) {
    if (!rys) return '';
    dobierzPlotno();
    var cz = czesci(rys), wym = R.wymiary(rys);
    var W = Math.max(wym.w, minW || 0), H = Math.max(wym.h, minH || 0, 120);
    var y = Math.max(0, (H - wym.h) / 2), tresc = '';
    cz.forEach(function (c) {
      tresc += '<g transform="translate(' + n1((W - c.w) / 2) + ',' + n1(y) + ')">' + c.svg + '</g>';
      y += c.h + 16;
    });
    return '<svg class="pr-svg" viewBox="0 0 ' + n1(W) + ' ' + n1(H) + '" xmlns="http://www.w3.org/2000/svg" role="img">' + tresc + '</svg>';
  };

  // Na telefonie obcinamy puste brzegi wokół rysunku. svgs – wszystkie kroki jednej sceny: kadr obejmuje je razem,
  // żeby rysunek nie zmieniał skali między krokami. Zwraca viewBox albo null (komputer i tablet – bez zmian).
  R.kadr = function (svgs) {
    dobierzPlotno();
    if (MIN_W === SZEROKIE || !svgs.length || !document.body) return null;
    var p = document.createElement('div'), x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    p.className = 'pr-miara';   // niewidoczne, bez animacji (css/style.css)
    p.innerHTML = svgs.join('');
    document.body.appendChild(p);
    Array.prototype.forEach.call(p.querySelectorAll('.pr-svg'), function (s) {
      var b = s.getBBox();
      if (!b.width && !b.height) return;
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    });
    document.body.removeChild(p);
    if (x1 <= x0) return null;
    var w = Math.max(340, x1 - x0 + 20);   // nie węziej niż 340 – krótkie działanie nie może być ogromne
    return [(x0 + x1 - w) / 2, y0 - 10, w, y1 - y0 + 20].map(n1).join(' ');
  };
  R.wKadrze = function (svg, kadr) { return kadr ? svg.replace(/viewBox="[^"]*"/, 'viewBox="' + kadr + '"') : svg; };
  R.klucz = function (rys) { return rys ? (Array.isArray(rys) ? rys : [rys]).filter(Boolean).map(function (s) { return s.typ; }).join('+') : ''; };

  // Teksty widoczne na rysunku (do testów: wynik nie może się na nim pojawić).
  R.tekstyRysunku = function (rys) {
    var s = R.svg(rys), out = [], re = /<(?:text|span)[^>]*>([^<]*)<\/(?:text|span)>/g, m;
    while ((m = re.exec(s))) out.push(m[1]);
    return out;
  };

  // Etap 4: zagadki dokładają własne sceny (puzzles.js) i korzystają z tych samych pomocników.
  // „Ogranicz ruch” w ustawieniach urządzenia: skok żabki i spacer mrówki od razu w stanie końcowym.
  R.spokojnie = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };

  R.dodaj = function (typ, fn) { RYSUJ[typ] = fn; };
  R.pom = { tekst: tekst, pytajnik: pytajnik, grot: grot, jablko: jablko, n1: n1, esc: esc, opoz: opoz, KOL: KOL, JASNY: JASNY, TUSZ: TUSZ, PISMO: PISMO };
  Object.defineProperty(R.pom, 'MIN_W', { get: function () { return MIN_W; } });   // szerokość płótna zależy od ekranu

  window.PodpRysuj = R;
})();
