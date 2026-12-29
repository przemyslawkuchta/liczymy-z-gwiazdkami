/* bryly.js – 📐 Geometria: bryły oraz linie (podstawa programowa 2026, 28.12.2026). Dokłada dwa rodzaje do tematu z geometria.js
   (nie zmienia domyślnego wyboru rodzajów):
     g-bryly – sześcian, prostopadłościan, kula, walec w przedmiotach z codzienności (piłka, puszka, kostka do gry, pudełko…);
               poziom 1: jaki kształt ma ta rzecz?; 2: która rzecz ma kształt walca?; 3: opis bryły (ile ścian, rogów, co się toczy).
     g-linie – poziom 1: pionowa, pozioma, ukośna; 2: równoległe, prostopadłe albo ani takie, ani takie;
               3: w życiu (drabina, tory, płot) i na sieci kwadratowej (który odcinek jest równoległy / prostopadły do czerwonego?).
   Rysunki liczone ze stanu zadania (t.ob, t.br, t.lin…), więc ekran, podpowiedź, kartka i klucz pokazują to samo. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los, krok = T.krok;
  var d = T.defs.geometria;
  if (!d) return;
  var B = {};

  var TUSZ = '#232a36', NIEB = '#2b59c3', ZIEL = '#2e9d5b', POM = '#ef7d17', CZER = '#d64545', FIOL = '#8e5cc9';
  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 18) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || TUSZ) + '" stroke="#fff" stroke-width="4" paint-order="stroke">' + esc(s) + '</text>';
  }
  function linia(x1, y1, x2, y2, kol, gr, o) {
    o = o || {};
    return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + kol + '" stroke-width="' + gr + '" stroke-linecap="round"' + (o.kreski ? ' stroke-dasharray="' + o.kreski + '"' : '') + '/>';
  }
  function owin(r, klasa, et) {
    return '<svg class="geo-svg br-svg' + (klasa ? ' ' + klasa : '') + '" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(et || '') + '">' + r.svg + '</svg>';
  }
  function rys(r, klasa, et) { return el('div', { class: 'geo-rys', html: owin(r, klasa, et) }); }
  // Opcje w siatce dopasowanej do szerokości (styl w elemencie – działa też tam, gdzie wczytany jest tylko style.css)
  B.opcje = function (t, i, lista, min) {
    var box = T.opcje(t, i, 0, lista, 'br-opcje');
    box.style.gridTemplateColumns = 'repeat(auto-fit, minmax(min(100%, ' + min + 'px), 1fr))';
    return box;
  };
  function mieszaj(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = li(0, i), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  // ------------------------------------------------------------------ bryły

  B.BRYLY = ['sześcian', 'prostopadłościan', 'kula', 'walec'];
  var KOL_B = { 'sześcian': [NIEB, '#dfe8fb', '#c3d3f5', '#a9bfee'], 'prostopadłościan': [ZIEL, '#d8f0df', '#bfe5ca', '#a3d8b2'],
    'kula': [POM, '#fde2c4'], 'walec': [FIOL, '#ece0f8', '#dccbf3'] };

  // Graniastosłup prostokątny: przód w × h, głębokość widoczna (dx, dy) w prawo do góry; środek (cx, cy). o.ukryte – krawędzie z tyłu kreskami.
  function prost(cx, cy, w, h, g, kol, o) {
    o = o || {};
    var dx = g * 0.7, dy = -g * 0.55, x = cx - (w + dx) / 2, y = cy - (h - dy) / 2 - dy, k = kol[0], out = [];
    out.push('<path d="M' + n1(x) + ' ' + n1(y) + ' l' + n1(dx) + ' ' + n1(dy) + ' h' + n1(w) + ' l' + n1(-dx) + ' ' + n1(-dy) + ' Z" fill="' + kol[2] + '" stroke="' + k + '" stroke-width="2.5" stroke-linejoin="round"/>');
    out.push('<path d="M' + n1(x + w) + ' ' + n1(y) + ' l' + n1(dx) + ' ' + n1(dy) + ' v' + n1(h) + ' l' + n1(-dx) + ' ' + n1(-dy) + ' Z" fill="' + kol[3] + '" stroke="' + k + '" stroke-width="2.5" stroke-linejoin="round"/>');
    out.push('<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="' + kol[1] + '" stroke="' + k + '" stroke-width="2.5" stroke-linejoin="round"/>');
    if (o.ukryte) {
      var bx = x + dx, by = y + h + dy;
      out.push(linia(bx, by, bx, y + dy, k, 2, { kreski: '6 5' }) + linia(bx, by, x, y + h, k, 2, { kreski: '6 5' }) + linia(bx, by, x + w + dx, by, k, 2, { kreski: '6 5' }));
    }
    if (o.rogi) [[x, y], [x + w, y], [x, y + h], [x + w, y + h], [x + dx, y + dy], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + dx, y + h + dy]].forEach(function (p) {
      out.push('<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="5" fill="' + CZER + '"/>');
    });
    return { svg: out.join(''), x: x, y: y, w: w, h: h, dx: dx, dy: dy };
  }
  function walec(cx, cy, rx, h, kol, o) {
    o = o || {};
    var ry = rx * 0.32, y = cy - h / 2, k = kol[0], out = [];
    out.push('<path d="M' + n1(cx - rx) + ' ' + n1(y) + ' v' + n1(h) + ' a' + n1(rx) + ' ' + n1(ry) + ' 0 0 0 ' + n1(2 * rx) + ' 0 v' + n1(-h) + '" fill="' + kol[1] + '" stroke="' + k + '" stroke-width="2.5"/>');
    if (o.ukryte) out.push('<path d="M' + n1(cx - rx) + ' ' + n1(y + h) + ' a' + n1(rx) + ' ' + n1(ry) + ' 0 0 1 ' + n1(2 * rx) + ' 0" fill="none" stroke="' + k + '" stroke-width="2" stroke-dasharray="6 5"/>');
    out.push('<ellipse cx="' + n1(cx) + '" cy="' + n1(y) + '" rx="' + n1(rx) + '" ry="' + n1(ry) + '" fill="' + (kol[2] || kol[1]) + '" stroke="' + k + '" stroke-width="2.5"/>');
    return { svg: out.join(''), y: y, ry: ry };
  }
  function kula(cx, cy, r, kol) {
    return '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r) + '" fill="' + kol[1] + '" stroke="' + kol[0] + '" stroke-width="2.5"/>' +
      '<path d="M' + n1(cx - r) + ' ' + n1(cy) + ' a' + n1(r) + ' ' + n1(r * 0.3) + ' 0 0 0 ' + n1(2 * r) + ' 0" fill="none" stroke="' + kol[0] + '" stroke-width="1.5" stroke-opacity=".6"/>' +
      '<ellipse cx="' + n1(cx - r * 0.35) + '" cy="' + n1(cy - r * 0.4) + '" rx="' + n1(r * 0.22) + '" ry="' + n1(r * 0.13) + '" fill="#fff" fill-opacity=".8" transform="rotate(-30 ' + n1(cx - r * 0.35) + ' ' + n1(cy - r * 0.4) + ')"/>';
  }
  // Bryła w kwadracie s × s o środku (cx, cy)
  B.bryla = function (typ, cx, cy, s, o) {
    var kol = KOL_B[typ];
    if (typ === 'kula') return kula(cx, cy, s * 0.42, kol);
    if (typ === 'walec') return walec(cx, cy + s * 0.05, s * 0.32, s * 0.55, kol, o).svg;
    if (typ === 'sześcian') return prost(cx, cy, s * 0.56, s * 0.56, s * 0.4, kol, o).svg;
    return prost(cx, cy, s * 0.78, s * 0.4, s * 0.36, kol, o).svg;
  };

  // Przedmioty: [nazwa (mianownik), bryła, nazwa w dopełniaczu („kształt …”)]
  B.RZECZY = [
    ['piłka', 'kula'], ['pomarańcza', 'kula'], ['globus', 'kula'],
    ['puszka', 'walec'], ['świeca', 'walec'], ['bateria', 'walec'],
    ['kostka do gry', 'sześcian'], ['kostka lodu', 'sześcian'], ['klocek z literą', 'sześcian'],
    ['pudełko', 'prostopadłościan'], ['cegła', 'prostopadłościan'], ['kartonik soku', 'prostopadłościan']
  ];
  B.brylaRzeczy = function (n) { for (var i = 0; i < B.RZECZY.length; i++) if (B.RZECZY[i][0] === n) return B.RZECZY[i][1]; return null; };
  var DOP = { 'sześcian': 'sześcianu', 'prostopadłościan': 'prostopadłościanu', 'kula': 'kuli', 'walec': 'walca' };

  function oczko(x, y) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="4.5" fill="' + TUSZ + '"/>'; }
  // Przedmiot w kwadracie s × s o środku (cx, cy)
  B.rzecz = function (n, cx, cy, s) {
    var out = [], r, p;
    if (n === 'piłka') {
      r = s * 0.4;
      out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + n1(r) + '" fill="#fff" stroke="' + TUSZ + '" stroke-width="2.5"/>');
      var pk = [];
      for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; pk.push([cx + r * 0.33 * Math.cos(a), cy + r * 0.33 * Math.sin(a)]); out.push(linia(cx + r * 0.33 * Math.cos(a), cy + r * 0.33 * Math.sin(a), cx + r * 0.98 * Math.cos(a), cy + r * 0.98 * Math.sin(a), TUSZ, 2)); }
      out.push('<polygon points="' + pk.map(function (q) { return n1(q[0]) + ',' + n1(q[1]); }).join(' ') + '" fill="' + TUSZ + '"/>');
    } else if (n === 'pomarańcza') {
      r = s * 0.38;
      out.push('<circle cx="' + cx + '" cy="' + n1(cy + s * 0.04) + '" r="' + n1(r) + '" fill="#f7a238" stroke="#d9781a" stroke-width="2.5"/>');
      out.push('<path d="M' + cx + ' ' + n1(cy + s * 0.04 - r) + ' q' + n1(s * 0.12) + ' ' + n1(-s * 0.16) + ' ' + n1(s * 0.26) + ' ' + n1(-s * 0.08) + ' q' + n1(-s * 0.12) + ' ' + n1(s * 0.1) + ' ' + n1(-s * 0.26) + ' ' + n1(s * 0.08) + 'Z" fill="#4caf50" stroke="#2e7d32" stroke-width="1.5"/>');
      out.push('<circle cx="' + n1(cx - r * 0.35) + '" cy="' + n1(cy - r * 0.25) + '" r="' + n1(r * 0.12) + '" fill="#fff" fill-opacity=".6"/>');
    } else if (n === 'globus') {
      r = s * 0.33; var gy = cy - s * 0.08;
      out.push('<path d="M' + n1(cx - r - 8) + ' ' + n1(gy) + ' a' + n1(r + 8) + ' ' + n1(r + 8) + ' 0 0 0 ' + n1(r + 8) + ' ' + n1(r + 8) + '" fill="none" stroke="#8d6e63" stroke-width="4"/>');
      out.push(linia(cx, gy + r + 8, cx, cy + s * 0.38, '#8d6e63', 5) + '<rect x="' + n1(cx - s * 0.2) + '" y="' + n1(cy + s * 0.36) + '" width="' + n1(s * 0.4) + '" height="' + n1(s * 0.07) + '" rx="3" fill="#8d6e63"/>');
      out.push('<circle cx="' + cx + '" cy="' + n1(gy) + '" r="' + n1(r) + '" fill="#6fb6f0" stroke="#2f7cc4" stroke-width="2.5"/>');
      out.push('<path d="M' + n1(cx - r * 0.6) + ' ' + n1(gy - r * 0.5) + ' q' + n1(r * 0.4) + ' ' + n1(-r * 0.2) + ' ' + n1(r * 0.6) + ' ' + n1(r * 0.2) + ' q' + n1(-r * 0.1) + ' ' + n1(r * 0.5) + ' ' + n1(-r * 0.5) + ' ' + n1(r * 0.4) + 'Z" fill="#7cc576"/>');
      out.push('<path d="M' + n1(cx + r * 0.2) + ' ' + n1(gy + r * 0.1) + ' q' + n1(r * 0.4) + ' ' + n1(-r * 0.1) + ' ' + n1(r * 0.5) + ' ' + n1(r * 0.3) + ' q' + n1(-r * 0.2) + ' ' + n1(r * 0.4) + ' ' + n1(-r * 0.5) + ' ' + n1(r * 0.2) + 'Z" fill="#7cc576"/>');
    } else if (n === 'puszka') {
      p = walec(cx, cy, s * 0.26, s * 0.58, ['#9aa3b0', '#d64545', '#d9dde3']);
      out.push(p.svg);
      out.push('<rect x="' + n1(cx - s * 0.26) + '" y="' + n1(cy - s * 0.07) + '" width="' + n1(s * 0.52) + '" height="' + n1(s * 0.14) + '" fill="#fff" fill-opacity=".85"/>');
      out.push('<ellipse cx="' + n1(cx + s * 0.06) + '" cy="' + n1(p.y) + '" rx="' + n1(s * 0.06) + '" ry="' + n1(s * 0.025) + '" fill="none" stroke="#6b7480" stroke-width="2"/>');
    } else if (n === 'świeca') {
      p = walec(cx, cy + s * 0.08, s * 0.12, s * 0.6, ['#c9a227', '#fff3c4', '#ffe58a']);
      out.push(p.svg);
      out.push(linia(cx, p.y, cx, p.y - s * 0.06, TUSZ, 2));
      out.push('<path d="M' + cx + ' ' + n1(p.y - s * 0.26) + ' q' + n1(s * 0.09) + ' ' + n1(s * 0.12) + ' 0 ' + n1(s * 0.2) + ' q' + n1(-s * 0.09) + ' ' + n1(-s * 0.08) + ' 0 ' + n1(-s * 0.2) + 'Z" fill="#ffb300" stroke="#ef6c00" stroke-width="1.5"/>');
    } else if (n === 'bateria') {
      p = walec(cx, cy + s * 0.04, s * 0.17, s * 0.62, ['#37474f', '#455a64', '#b87333']);
      out.push(p.svg);
      out.push('<rect x="' + n1(cx - s * 0.17) + '" y="' + n1(p.y) + '" width="' + n1(s * 0.34) + '" height="' + n1(s * 0.14) + '" fill="#c98a3e"/>');
      out.push('<ellipse cx="' + cx + '" cy="' + n1(p.y) + '" rx="' + n1(s * 0.17) + '" ry="' + n1(p.ry) + '" fill="#e0a55a" stroke="#8d5a1e" stroke-width="2"/>');
      out.push('<rect x="' + n1(cx - s * 0.05) + '" y="' + n1(p.y - s * 0.07) + '" width="' + n1(s * 0.1) + '" height="' + n1(s * 0.07) + '" fill="#b0b8c0" stroke="#6b7480"/>');
      out.push(txt(cx, cy + s * 0.12, '+', { size: 26, fill: '#fff' }).replace('stroke="#fff"', 'stroke="#455a64"'));
    } else if (n === 'kostka do gry' || n === 'kostka lodu' || n === 'klocek z literą') {
      var kk = n === 'kostka do gry' ? ['#555', '#fff', '#f1f1f1', '#dedede'] : n === 'kostka lodu' ? ['#5aa7d6', '#e3f4fd', '#cdeafb', '#b6def7'] : ['#c62828', '#ef5350', '#f28b82', '#d84343'];
      p = prost(cx, cy, s * 0.56, s * 0.56, s * 0.4, kk);
      out.push(p.svg);
      if (n === 'kostka do gry') {
        var q = p.w / 4;
        [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]].forEach(function (o) { out.push(oczko(p.x + o[0] * q, p.y + o[1] * q)); });
        out.push(oczko(p.x + p.w / 2 + p.dx / 2, p.y + p.dy / 2));
        out.push(oczko(p.x + p.w + p.dx * 0.3, p.y + p.h * 0.3 + p.dy * 0.3) + oczko(p.x + p.w + p.dx * 0.7, p.y + p.h * 0.7 + p.dy * 0.7));
      } else if (n === 'kostka lodu') {
        out.push('<path d="M' + n1(p.x + p.w * 0.15) + ' ' + n1(p.y + p.h * 0.75) + ' l' + n1(p.w * 0.25) + ' ' + n1(-p.h * 0.5) + '" stroke="#fff" stroke-width="5" stroke-linecap="round"/>');
      } else out.push(txt(p.x + p.w / 2, p.y + p.h * 0.7, 'A', { size: Math.round(s * 0.34), fill: '#fff' }).replace('stroke="#fff"', 'stroke="#c62828"'));
    } else if (n === 'pudełko') {
      p = prost(cx, cy, s * 0.66, s * 0.44, s * 0.4, ['#8d6e63', '#d7b48a', '#e6c9a3', '#c49a6c']);
      out.push(p.svg);
      out.push('<path d="M' + n1(p.x + p.w / 2 - 6) + ' ' + n1(p.y) + ' l' + n1(p.dx) + ' ' + n1(p.dy) + ' h12 l' + n1(-p.dx) + ' ' + n1(-p.dy) + ' Z" fill="#f5e6c8"/>');
      out.push('<rect x="' + n1(p.x + p.w / 2 - 6) + '" y="' + n1(p.y) + '" width="12" height="' + n1(p.h * 0.4) + '" fill="#f5e6c8"/>');
    } else if (n === 'cegła') {
      p = prost(cx, cy, s * 0.78, s * 0.3, s * 0.36, ['#8e3b2e', '#c8553d', '#d9765f', '#a94430']);
      out.push(p.svg);
    } else {   // kartonik soku
      p = prost(cx, cy + s * 0.05, s * 0.34, s * 0.62, s * 0.24, ['#2e7d32', '#fff8e1', '#c8e6c9', '#a5d6a7']);
      out.push(p.svg);
      out.push(linia(p.x + p.w * 0.7 + p.dx / 2, p.y + p.dy / 2, p.x + p.w * 0.9 + p.dx / 2, p.y + p.dy / 2 - s * 0.2, '#e53935', 4));
      out.push('<circle cx="' + n1(p.x + p.w / 2) + '" cy="' + n1(p.y + p.h * 0.55) + '" r="' + n1(s * 0.09) + '" fill="#ff9800" stroke="#e65100" stroke-width="1.5"/>');
    }
    return out.join('');
  };

  // Rysunek zadania z bryłami: o: { rzeczy: [nazwy], podpisy: bool, bryly: [typy], ukryte, rogi, zazn: indeks }
  B.rysBryly = function (o) {
    var S = 130, lista = o.rzeczy || o.bryly, n = lista.length, W = n * S + 20, SZ = n > 2 ? 21 : 18, out = [];
    // długie nazwy obok siebie („sześcian”, „prostopadłościan”) zlałyby się w jedno słowo – wtedy co drugi podpis stoi niżej
    var nizej = o.podpisy && lista.some(function (x, i) { return i && (x.length + lista[i - 1].length) / 2 * SZ * 0.55 > S - 8; }) ? 24 : 0;
    var H = S + (o.podpisy ? 34 + nizej : 10);
    lista.forEach(function (x, i) {
      var cx = 10 + S * i + S / 2, cy = 8 + S / 2;
      if (o.zazn === i) out.push('<rect x="' + (cx - S / 2 + 4) + '" y="4" width="' + (S - 8) + '" height="' + (H - 8) + '" rx="12" fill="#fff4c2" stroke="#e0a800" stroke-width="2.5"/>');
      out.push(o.rzeczy ? B.rzecz(x, cx, cy, S * 0.95) : B.bryla(x, cx, cy, S * 0.9, { ukryte: o.ukryte, rogi: o.rogi }));
      if (o.podpisy) out.push(txt(cx, S + 26 + (i % 2 ? nizej : 0), x, { size: SZ }));   // 3 rzeczy: rysunek zmniejsza się na telefonie – napis i tak ≥ 14 px
    });
    return { svg: out.join(''), w: W, h: H };
  };

  // ------------------------------------------------------------------ linie

  B.LINIE1 = ['pionowa', 'pozioma', 'ukośna'];
  B.LINIE2 = ['równoległe', 'prostopadłe', 'ani równoległe, ani prostopadłe'];
  var LW = 240, LH = 170;

  // odcinek o środku (cx, cy), długości dl i kącie kat (stopnie, 0 = poziomo, w górę dodatnio)
  function odc(cx, cy, dl, kat) {
    var r = kat * Math.PI / 180, ux = Math.cos(r) * dl / 2, uy = -Math.sin(r) * dl / 2;
    return [n1(cx - ux), n1(cy - uy), n1(cx + ux), n1(cy + uy)];
  }
  function kartka(w, h) { return '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="10" fill="#fffdf6" stroke="#c9cfda" stroke-width="2"/>'; }
  function rysOdc(p, kol, gr) { return linia(p[0], p[1], p[2], p[3], kol, gr || 7); }

  // Scena „życie”: drabina, tory, płot. Zwraca elementy (odcinki) do zaznaczania.
  B.SCENY = {
    drabina: function () {
      var e = { noga1: [80, 20, 80, 152], noga2: [160, 20, 160, 152] };
      for (var i = 0; i < 5; i++) e['szczebel' + i] = [80, 38 + i * 26, 160, 38 + i * 26];
      return e;
    },
    tory: function () {
      var e = { szyna1: [14, 62, 226, 62], szyna2: [14, 108, 226, 108] };
      for (var i = 0; i < 6; i++) e['podklad' + i] = [30 + i * 36, 46, 30 + i * 36, 124];
      return e;
    },
    plot: function () {
      var e = { poprzeczka1: [16, 56, 224, 56], poprzeczka2: [16, 118, 224, 118], zastrzal: [40, 118, 112, 56] };
      for (var i = 0; i < 6; i++) e['sztacheta' + i] = [28 + i * 37, 30, 28 + i * 37, 150];
      return e;
    }
  };
  var SCENA_KOL = { drabina: '#a1887f', tory: '#8a8f99', plot: '#b08850' };
  var PARY = {
    drabina: [['szczebel0', 'szczebel3', 0], ['szczebel1', 'szczebel4', 0], ['noga1', 'noga2', 0], ['noga1', 'szczebel2', 1], ['noga2', 'szczebel0', 1]],
    tory: [['szyna1', 'szyna2', 0], ['podklad0', 'podklad4', 0], ['szyna1', 'podklad2', 1], ['szyna2', 'podklad5', 1]],
    plot: [['sztacheta0', 'sztacheta4', 0], ['poprzeczka1', 'poprzeczka2', 0], ['sztacheta2', 'poprzeczka1', 1], ['sztacheta5', 'poprzeczka2', 1], ['zastrzal', 'poprzeczka1', 2], ['zastrzal', 'sztacheta1', 2]]
  };
  var SCENA_NAZWA = { drabina: 'drabina', tory: 'tory kolejowe (widok z góry)', plot: 'płot' };

  // Siatka kwadratowa: 8 × 6 kratek po 28 px; odcinki w kratkach: { x, y, vx, vy, et, kol }
  var KR = 28, GX = 8, GY = 6, G0 = 14;
  function rysSiatka(odcinki, o) {
    o = o || {};
    var out = [], W = GX * KR + 2 * G0, H = GY * KR + 2 * G0;
    out.push('<rect x="' + G0 + '" y="' + G0 + '" width="' + GX * KR + '" height="' + GY * KR + '" fill="#fff" stroke="#8a93a6" stroke-width="1.5"/>');
    for (var i = 1; i < GX; i++) out.push(linia(G0 + i * KR, G0, G0 + i * KR, G0 + GY * KR, '#d3d8e2', 1));
    for (i = 1; i < GY; i++) out.push(linia(G0, G0 + i * KR, G0 + GX * KR, G0 + i * KR, '#d3d8e2', 1));
    odcinki.forEach(function (s) {
      var x1 = G0 + s.x * KR, y1 = G0 + s.y * KR, x2 = x1 + s.vx * KR, y2 = y1 + s.vy * KR;
      out.push(linia(x1, y1, x2, y2, s.kol, 5));
      out.push('<circle cx="' + x1 + '" cy="' + y1 + '" r="4" fill="' + s.kol + '"/><circle cx="' + x2 + '" cy="' + y2 + '" r="4" fill="' + s.kol + '"/>');
      if (s.et) {   // podpis obok środka, po stronie prostopadłej do odcinka
        var dl = Math.sqrt(s.vx * s.vx + s.vy * s.vy), px = -s.vy / dl, py = s.vx / dl, mx = (x1 + x2) / 2 + px * 17, my = (y1 + y2) / 2 + py * 17;
        mx = Math.min(Math.max(mx, G0 + 14), G0 + GX * KR - 14); my = Math.min(Math.max(my, G0 + 16), G0 + GY * KR - 14);   // podpis zawsze w środku siatki
        out.push(txt(mx, my + 7, s.et, { size: 20, fill: s.kol }));
      }
    });
    if (o.kroki) {   // strzałki „w prawo” i „w górę/dół” wzdłuż czerwonego odcinka
      var s0 = odcinki[0], ax = G0 + s0.x * KR, ay = G0 + s0.y * KR, bx = ax + s0.vx * KR;
      if (s0.vx) out.push(linia(ax, ay, bx, ay, POM, 4, { kreski: '7 5' }));
      if (s0.vy) out.push(linia(bx, ay, bx, ay + s0.vy * KR, ZIEL, 4, { kreski: '7 5' }));
    }
    return { svg: out.join(''), w: W, h: H };
  }

  // Rysunek zadania z liniami: t.lin = { typ: 'jedna' | 'dwie' | 'scena' | 'siatka', ... }
  B.rysLinie = function (lin, o) {
    o = o || {};
    var out = [];
    if (lin.typ === 'jedna') { out.push(kartka(LW, LH), rysOdc(lin.p, NIEB)); return { svg: out.join(''), w: LW, h: LH }; }
    if (lin.typ === 'dwie') { out.push(kartka(LW, LH), rysOdc(lin.p, NIEB), rysOdc(lin.q, POM)); return { svg: out.join(''), w: LW, h: LH }; }
    if (lin.typ === 'scena') {
      var e = B.SCENY[lin.scena](), kol = SCENA_KOL[lin.scena];
      out.push(kartka(LW, LH));
      if (lin.scena === 'tory') out.push('<rect x="10" y="40" width="220" height="90" fill="#e9e3d8"/>');
      Object.keys(e).forEach(function (k) { if (k !== lin.a && k !== lin.b) out.push(rysOdc(e[k], kol, k.indexOf('szyna') === 0 ? 6 : 8)); });
      if (!o.bezZazn) { out.push(rysOdc(e[lin.a], NIEB, 9), rysOdc(e[lin.b], POM, 9)); }
      else out.push(rysOdc(e[lin.a], kol, 8), rysOdc(e[lin.b], kol, 8));
      return { svg: out.join(''), w: LW, h: LH };
    }
    return rysSiatka(lin.odc, o);
  };
  // Przykłady do podpowiedzi: pionowa, pozioma, ukośna albo równoległe, prostopadłe
  B.rysPrzyklady = function (co) {
    var out = [], W = 3 * 170 + 20, H = 190, nazwy = co === 1 ? B.LINIE1 : ['równoległe', 'prostopadłe', 'ani to, ani to'];
    nazwy.forEach(function (n, i) {
      var x0 = 10 + i * 170, cx = x0 + 85;
      out.push('<rect x="' + (x0 + 4) + '" y="4" width="162" height="140" rx="10" fill="#fffdf6" stroke="#c9cfda" stroke-width="2"/>');
      if (co === 1) out.push(rysOdc(odc(cx, 74, 100, [90, 0, 40][i]), NIEB));
      else if (i === 0) out.push(rysOdc(odc(cx, 56, 110, 20), NIEB), rysOdc(odc(cx, 98, 110, 20), POM));
      else if (i === 1) {
        out.push(rysOdc(odc(cx, 74, 110, 20), NIEB), rysOdc(odc(cx, 74, 100, 110), POM));
        var r = 20 * Math.PI / 180, ux = Math.cos(r), uy = -Math.sin(r), vx = -uy, vy = ux, q = 14;
        out.push('<path d="M' + n1(cx + ux * q) + ' ' + n1(74 + uy * q) + ' l' + n1(-vx * q) + ' ' + n1(-vy * q) + ' l' + n1(-ux * q) + ' ' + n1(-uy * q) + '" fill="none" stroke="' + CZER + '" stroke-width="2.5"/>');
      } else out.push(rysOdc(odc(cx, 74, 110, 10), NIEB), rysOdc(odc(cx, 74, 100, 55), POM));
      out.push(txt(cx, 172, n, { size: 20 }));
    });
    return { svg: out.join(''), w: W, h: H };
  };

  if (window.PodpRysuj) PodpRysuj.dodaj('br-rys', function (s) {
    if (s.co === 'bryly') return B.rysBryly(s);
    if (s.co === 'przyklady') return B.rysPrzyklady(s.ktore);
    return B.rysLinie(s.lin, s);
  });

  // ------------------------------------------------------------------ generator

  // twarda spacja między liczbą a jednostką – „900 m”, „6,01 zł” nie łamią się w pół
  var JEDN_RE = /(\d) (?=(km|m|cm|mm|ml|l|t|kg|dag|g|zł|gr|h|min|s)(?![A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ]))/g;
  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: String(polecenie).replace(JEDN_RE, '$1\u00a0'), mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }

  // Opisy brył (poziom 3) – każdy pasuje do jednej bryły z czterech
  var OPISY = {
    'kula': 'Toczy się w każdą stronę i nie ma ani jednej płaskiej ściany.',
    'walec': 'Ma dwie płaskie, okrągłe ściany i toczy się po stole.',
    'sześcian': 'Ma 6 ścian i każda jest takim samym kwadratem.',
    'prostopadłościan': 'Ma 6 ścian – prostokątów, ale nie wszystkie są takie same.'
  };
  // Pytania „ile?” (poziom 3): [pytanie, bryła, odpowiedź, rodzaj podpowiedzi]
  var ILE = [
    ['Ile ścian ma sześcian?', 'sześcian', 6, 'sciany'],
    ['Ile ścian ma prostopadłościan?', 'prostopadłościan', 6, 'sciany'],
    ['Ile rogów (wierzchołków) ma sześcian?', 'sześcian', 8, 'rogi'],
    ['Ile rogów (wierzchołków) ma prostopadłościan?', 'prostopadłościan', 8, 'rogi'],
    ['Ile płaskich ścian ma walec?', 'walec', 2, 'walec'],
    ['Ile rogów ma kula?', 'kula', 0, 'kula']
  ];

  // Sześcian jest też prostopadłościanem – w jednym zadaniu nigdy obu naraz (inaczej byłyby dwie dobre odpowiedzi)
  var BRAT = { 'sześcian': 'prostopadłościan', 'prostopadłościan': 'sześcian' };
  B.opcjeBryl = function (b) { return B.BRYLY.filter(function (x) { return x !== BRAT[b]; }); };
  var GEN = {
    'g-bryly': function (u) {
      var r = u.poziom === 3 ? li(1, 3) : u.poziom === 2 ? (Util.random() < 0.7 ? 2 : 1) : 1, rz, b;
      if (r === 1) {
        rz = los(B.RZECZY);
        return zadanie('g-bryly', 'gb1:' + rz[0], 'Jaki kształt ma ' + rz[0] + '?', 'Jaki kształt ma ' + rz[0] + '? Wybierz: ' + B.opcjeBryl(rz[1]).join(', ').replace(/, ([^,]*)$/, ' czy $1') + '.',
          [{ odp: B.opcjeBryl(rz[1]).indexOf(rz[1]) }], { wariant: 'rzecz', ob: rz[0], br: rz[1], opcje: B.opcjeBryl(rz[1]) });
      }
      if (r === 2) {
        var typy = mieszaj(B.BRYLY).filter(function (x, i, a) { return a.indexOf(BRAT[x]) < 0 || a.indexOf(BRAT[x]) > i; }).slice(0, 3), cel = typy[0], rzeczy = mieszaj(typy.map(function (ty) { return los(B.RZECZY.filter(function (q) { return q[1] === ty; }))[0]; }));
        var dobra = rzeczy.filter(function (n) { return B.brylaRzeczy(n) === cel; })[0];
        return zadanie('g-bryly', 'gb2:' + cel + ':' + rzeczy.join(','), 'Która rzecz ma kształt ' + DOP[cel] + '?', 'Która rzecz ma kształt ' + DOP[cel] + '? ' + rzeczy.join(', ') + '.',
          [{ odp: rzeczy.indexOf(dobra) }], { wariant: 'ktora', br: cel, rzeczy: rzeczy, opcje: rzeczy.slice() });
      }
      var w = li(1, 3);
      if (w === 1) {
        b = los(B.BRYLY);
        return zadanie('g-bryly', 'gb3o:' + b, OPISY[b] + ' Co to za bryła?', OPISY[b] + ' Co to za bryła?', [{ odp: B.opcjeBryl(b).indexOf(b) }], { wariant: 'opis', br: b, opcje: B.opcjeBryl(b) });
      }
      if (w === 2) {
        var q = los(ILE);
        return zadanie('g-bryly', 'gb3i:' + q[0], q[0], q[0], [{ odp: q[2] }], { wariant: 'ile', br: q[1], co: q[3] });
      }
      b = los(['sześcian', 'prostopadłościan']);
      var op = mieszaj(['kula', 'walec', b]);
      return zadanie('g-bryly', 'gb3t:' + op.join(','), 'Która z tych brył nie potoczy się po stole?', 'Która z tych brył nie potoczy się po stole? ' + op.join(', ') + '.',
        [{ odp: op.indexOf(b) }], { wariant: 'toczy', br: b, opcje: op });
    },
    'g-linie': function (u) {
      var poz = u.poziom, r, lin, kat, odp, x;
      if (poz === 1) {
        odp = li(0, 2);
        kat = odp === 0 ? 90 : odp === 1 ? 0 : (Util.random() < 0.5 ? 1 : -1) * li(25, 65);
        lin = { typ: 'jedna', p: odc(li(80, 160), li(65, 105), odp === 0 ? li(90, 120) : li(110, 160), kat) };
        return zadanie('g-linie', 'gl1:' + lin.p.join(','), 'Jaka jest ta linia?', 'Jaka jest ta linia: pionowa, pozioma czy ukośna?', [{ odp: odp }], { lin: lin, opcje: B.LINIE1.slice() });
      }
      if (poz === 2 || Util.random() < 0.25) {
        odp = li(0, 2);
        var baza = los([0, 90, li(15, 75), -li(15, 75)]), cx = li(105, 135), cy = li(78, 92), p, q;
        if (odp === 0) {   // równoległe – przesunięte prostopadle o 40–56 px
          var o = li(20, 28), rr = (baza + 90) * Math.PI / 180, ox = Math.cos(rr) * o, oy = -Math.sin(rr) * o;
          p = odc(cx + ox, cy + oy, 132, baza); q = odc(cx - ox, cy - oy, 116, baza);
        } else {
          var kat2 = odp === 1 ? baza + 90 : baza + (Util.random() < 0.5 ? 1 : -1) * li(30, 55), prz = li(-30, 30);
          var rb = baza * Math.PI / 180;
          p = odc(cx, cy, 140, baza); q = odc(cx + Math.cos(rb) * prz, cy - Math.sin(rb) * prz, 110, kat2);
        }
        lin = { typ: 'dwie', p: p, q: q };
        return zadanie('g-linie', 'gl2:' + p.join(',') + ':' + q.join(','), 'Jak ułożone są te dwie linie?', 'Jak ułożone są te dwie linie? Równoległe, prostopadłe, a może ani równoległe, ani prostopadłe?',
          [{ odp: odp }], { lin: lin, opcje: B.LINIE2.slice() });
      }
      if (Util.random() < 0.5) {   // w życiu
        var sc = los(Object.keys(B.SCENY)), para = los(PARY[sc]);
        lin = { typ: 'scena', scena: sc, a: para[0], b: para[1] };
        return zadanie('g-linie', 'gl3s:' + sc + ':' + para[0] + ':' + para[1], 'To ' + SCENA_NAZWA[sc] + '. Jak ułożone są dwie kolorowe linie – niebieska i pomarańczowa?',
          'To ' + SCENA_NAZWA[sc] + '. Jak ułożone są dwie kolorowe linie: niebieska i pomarańczowa?', [{ odp: para[2] }], { lin: lin, opcje: B.LINIE2.slice() });
      }
      // sieć kwadratowa
      var KIER = [[3, 0], [0, 3], [2, 1], [1, 2], [2, -1], [1, -2], [2, 2], [2, -2], [3, 1], [1, 3]];
      for (var proba = 0; proba < 200; proba++) {
        var v = los(KIER), rown = [v[0], v[1]], prost2 = [-v[1], v[0]];
        if (prost2[0] < 0 || (prost2[0] === 0 && prost2[1] < 0)) prost2 = [-prost2[0], -prost2[1]];
        var inne = mieszaj(KIER).filter(function (w) { var il = w[0] * v[0] + w[1] * v[1], wek = w[0] * v[1] - w[1] * v[0]; return il !== 0 && wek !== 0; })[0];
        var kierunki = [v, rown, prost2, inne], odc0 = [], ok = true;
        for (var i = 0; i < 4 && ok; i++) {
          var miejsce = null;
          for (var pr = 0; pr < 60 && !miejsce; pr++) {
            var sx = li(0, GX), sy = li(0, GY), kand = { x: sx, y: sy, vx: kierunki[i][0], vy: kierunki[i][1] };
            if (sx + kand.vx < 0 || sx + kand.vx > GX || sy + kand.vy < 0 || sy + kand.vy > GY) continue;
            if (odc0.every(function (s2) { return daleko(s2, kand); }) && (i !== 1 || (kand.x - odc0[0].x) * v[1] - (kand.y - odc0[0].y) * v[0] !== 0)) miejsce = kand;   // równoległy nie na przedłużeniu czerwonego
          }
          if (!miejsce) ok = false; else odc0.push(miejsce);
        }
        if (!ok) continue;
        var pyt = Util.random() < 0.5 ? 'równoległy' : 'prostopadły', lit = mieszaj(['A', 'B', 'C']), kol = [CZER, NIEB, NIEB, NIEB];
        odc0.forEach(function (s, j) { s.kol = kol[j]; s.et = j ? lit[j - 1] : ''; });
        var dobry = pyt === 'równoległy' ? lit[0] : lit[1];
        lin = { typ: 'siatka', odc: odc0, pyt: pyt };
        x = ['A', 'B', 'C'];
        return zadanie('g-linie', 'gl3k:' + JSON.stringify(odc0.map(function (s) { return [s.x, s.y, s.vx, s.vy]; })) + pyt, 'Który niebieski odcinek jest ' + pyt + ' do czerwonego?',
          'Który niebieski odcinek jest ' + pyt + ' do czerwonego: A, B czy C?', [{ odp: x.indexOf(dobry) }], { lin: lin, opcje: x });
      }
      return GEN['g-linie']({ poziom: 2 });
    }
  };
  // odcinki na siatce nie dotykają się (odstęp co najmniej 1 kratki między punktami obu odcinków)
  function daleko(a, b) {
    for (var i = 0; i <= 6; i++) for (var j = 0; j <= 6; j++) {
      var ax = a.x + a.vx * i / 6, ay = a.y + a.vy * i / 6, bx = b.x + b.vx * j / 6, by = b.y + b.vy * j / 6;
      if (Math.abs(ax - bx) < 1.05 && Math.abs(ay - by) < 1.05) return false;
    }
    return true;
  }
  B.GEN = GEN;

  // ------------------------------------------------------------------ karta

  var KARTY = {
    'g-bryly': function (t, i, k) {
      if (t.wariant === 'rzecz') k.appendChild(rys(B.rysBryly({ rzeczy: [t.ob], podpisy: true }), 'br-svg-1', t.ob));
      else if (t.wariant === 'ktora') k.appendChild(rys(B.rysBryly({ rzeczy: t.rzeczy, podpisy: true }), 'br-svg-3', t.rzeczy.join(', ')));
      else if (t.wariant === 'ile') k.appendChild(rys(B.rysBryly({ bryly: [t.br], podpisy: true }), 'br-svg-1', t.br));
      if (t.wariant === 'ile') k.appendChild(el('div', { class: 'tm-odp-wiersz geo-odp' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Odpowiedź:' }), T.pole(t, i, 0, { dl: 2, aria: 'liczba' })]));
      else k.appendChild(B.opcje(t, i, t.opcje, 170));
    },
    'g-linie': function (t, i, k) {
      var siatka = t.lin.typ === 'siatka';
      k.appendChild(rys(B.rysLinie(t.lin), siatka ? 'br-svg-siatka' : 'br-svg-lin', 'linie'));
      k.appendChild(B.opcje(t, i, t.opcje, t.opcje[0].length < 3 ? 60 : t.lin.typ === 'jedna' ? 96 : 999));   // równoległe / prostopadłe / ani… – zawsze pod sobą
    }
  };

  // ------------------------------------------------------------------ podpowiedzi

  function rb(o) { o.typ = 'br-rys'; return o; }
  var PODP = {
    'g-bryly': function (t) {
      var k = [], wzor = rb({ co: 'bryly', bryly: B.BRYLY.slice(), podpisy: true });
      if (t.wariant === 'ile') {
        if (t.co === 'sciany') {
          k.push(krok('Na rysunku widać tylko 3 ściany. Pozostałe są schowane z tyłu – pokazują je kreski.', rb({ co: 'bryly', bryly: [t.br], ukryte: true, podpisy: true })));
          k.push(krok('Licz parami: przód i tył, lewa i prawa, góra i dół.', rb({ co: 'bryly', bryly: [t.br], ukryte: true, podpisy: true }), ['2 + 2 + 2 = ?']));
        } else if (t.co === 'rogi') {
          k.push(krok('Róg (wierzchołek) to miejsce, gdzie spotykają się krawędzie. Część rogów jest z tyłu.', rb({ co: 'bryly', bryly: [t.br], ukryte: true, podpisy: true })));
          k.push(krok('Policz rogi na górnej ścianie, potem na dolnej.', rb({ co: 'bryly', bryly: [t.br], ukryte: true, rogi: true, podpisy: true }), ['góra: 4, dół: 4', '4 + 4 = ?']));
        } else if (t.co === 'walec') {
          k.push(krok('Walec ma jedną gładką, zaokrągloną ścianę dookoła – ona nie jest płaska.', rb({ co: 'bryly', bryly: ['walec'], ukryte: true, podpisy: true })));
          k.push(krok('Płaskie są tylko okrągłe ściany: jedna na górze i jedna na dole (jak denka puszki).', rb({ co: 'bryly', rzeczy: ['puszka'], podpisy: true }), ['góra + dół = ?']));
        } else {
          k.push(krok('Kula jest cała okrągła i gładka – jak piłka.', rb({ co: 'bryly', rzeczy: ['piłka', 'pomarańcza'], podpisy: true })));
          k.push(krok('Poszukaj na niej ostrego rogu, w który można by się ukłuć. Jest choć jeden?', rb({ co: 'bryly', bryly: ['kula'], podpisy: true })));
        }
        return { metoda: { id: 'br-ile', nazwa: 'Liczymy ściany i rogi' }, kroki: k, zadanie: t.polecenie };
      }
      k.push(krok('Poznaj bryły: sześcian i prostopadłościan mają płaskie ściany i rogi, kula i walec się toczą.', wzor));
      if (t.wariant === 'rzecz') {
        k.push(krok('Popatrz na: ' + t.ob + '. Czy ma płaskie ściany? Czy się toczy? Ile ma rogów?', rb({ co: 'bryly', rzeczy: [t.ob], podpisy: true })));
        k.push(krok('Kula – toczy się w każdą stronę. Walec – ma dwie okrągłe ściany. Sześcian – same kwadraty. Prostopadłościan – prostokąty.', wzor));
      } else if (t.wariant === 'ktora') {
        k.push(krok('Tak wygląda ' + t.br + '. Zapamiętaj ten kształt.', rb({ co: 'bryly', bryly: [t.br], podpisy: true })));
        k.push(krok('Porównaj każdą rzecz z tą bryłą: czy ma takie same ściany i tak samo się toczy?', rb({ co: 'bryly', rzeczy: t.rzeczy, podpisy: true })));
      } else if (t.wariant === 'opis') {
        k.push(krok('Czytaj opis po kawałku i sprawdzaj na rysunku: czy ta bryła się toczy? Czy ma płaskie ściany? Jakie?', wzor));
        k.push(krok('Kwadrat ma 4 równe boki. Prostokąt, który nie jest kwadratem, ma dwa dłuższe i dwa krótsze.', wzor));
      } else {
        k.push(krok('Toczy się to, co ma zaokrągloną ścianę: kula i walec.', rb({ co: 'bryly', bryly: ['kula', 'walec'], podpisy: true })));
        k.push(krok('Bryła, która ma same płaskie ściany i rogi, nie potoczy się – najwyżej przesunie.', wzor));
      }
      return { metoda: { id: 'br-bryly', nazwa: 'Bryły wokół nas' }, kroki: k, zadanie: t.polecenie };
    },
    'g-linie': function (t) {
      var k = [], lin = t.lin, moj = rb({ co: 'linie', lin: lin });
      if (lin.typ === 'jedna') {
        k.push(krok('Pionowa stoi prosto jak drzewo albo sznurek z ciężarkiem. Pozioma leży płasko jak woda w szklance. Ukośna jest pochylona.', rb({ co: 'przyklady', ktore: 1 })));
        k.push(krok('Porównaj linię z brzegami kartki: czy idzie tak jak bok kartki, jak jej dół, czy na ukos?', moj));
        return { metoda: { id: 'br-linie1', nazwa: 'Pion, poziom, skos' }, kroki: k, zadanie: t.polecenie };
      }
      if (lin.typ === 'siatka') {
        var s = lin.odc[0], opis = (s.vx ? s.vx + ' ' + Odmiana.odm(s.vx, 'kratkę', 'kratki', 'kratek') + ' w prawo' : '') + (s.vx && s.vy ? ' i ' : '') + (s.vy ? Math.abs(s.vy) + ' ' + Odmiana.odm(Math.abs(s.vy), 'kratkę', 'kratki', 'kratek') + (s.vy < 0 ? ' w górę' : ' w dół') : '');
        k.push(krok('Policz kratki wzdłuż czerwonego odcinka: idzie ' + opis + '.', rb({ co: 'linie', lin: lin, kroki: true })));
        if (lin.pyt === 'równoległy') k.push(krok('Odcinek równoległy idzie dokładnie tak samo: tyle samo kratek w bok i tyle samo w górę albo w dół. Policz kratki przy A, B i C.', moj));
        else k.push(krok('Odcinek prostopadły jest obrócony o róg kartki: liczby kratek zamieniają się miejscami (np. 2 w prawo i 1 w dół → 1 w prawo i 2 w górę). Policz kratki przy A, B i C.', moj));
        return { metoda: { id: 'br-siatka', nazwa: 'Liczymy kratki' }, kroki: k, zadanie: t.polecenie };
      }
      k.push(krok('Równoległe nigdy się nie spotkają – wszędzie są tak samo daleko od siebie, jak szyny. Prostopadłe przecinają się jak róg kartki.', rb({ co: 'przyklady', ktore: 2 })));
      k.push(krok('Popatrz na kolorowe linie: czy się przecinają (albo przecięłyby się, gdyby je przedłużyć)?', moj));
      k.push(krok('Jeśli się przecinają, przyłóż róg kartki tam, gdzie się spotykają: pasuje dokładnie – są prostopadłe.', rb({ co: 'przyklady', ktore: 2 })));
      return { metoda: { id: 'br-linie2', nazwa: 'Równoległe i prostopadłe' }, kroki: k, zadanie: t.polecenie };
    }
  };

  // ------------------------------------------------------------------ dołączenie do tematu geometria

  d.rodzaje['g-bryly'] = { ikona: '🧊', nazwa: 'Bryły', opis: 'Sześcian, prostopadłościan, kula, walec.', opisFormularz: 'jaki kształt ma piłka, puszka, kostka do gry? (trudne: ile ścian ma sześcian?)' };
  d.rodzaje['g-linie'] = { ikona: '📏', nazwa: 'Linie', opis: 'Pionowa, pozioma, ukośna; równoległe i prostopadłe.', opisFormularz: 'pionowa czy pozioma? równoległe czy prostopadłe? (trudne: drabina, tory, kratki)' };
  var stare = { generuj: d.generuj, karta: d.karta, podpowiedz: d.podpowiedz, odpowiedzTekst: d.odpowiedzTekst, instrukcja: d.instrukcja, instrukcjaDruk: d.instrukcjaDruk };
  d.generuj = function (r, u) { return GEN[r] ? GEN[r](u) : stare.generuj(r, u); };
  d.karta = function (t, i, k) { if (KARTY[t.rodzaj]) KARTY[t.rodzaj](t, i, k); else stare.karta(t, i, k); };
  d.podpowiedz = function (t) { return PODP[t.rodzaj] ? PODP[t.rodzaj](t) : stare.podpowiedz(t); };
  d.odpowiedzTekst = function (t) {
    if (!GEN[t.rodzaj]) return stare.odpowiedzTekst(t);
    return t.opcje ? String(t.opcje[t.pola[0].odp]) : String(t.pola[0].odp);
  };
  function zNowymi(f, ekran) {
    return function (lista) {
      var stareL = lista.filter(function (t) { return !GEN[t.rodzaj]; }), s = stareL.length ? f(stareL) : 'Wpisz liczbę w okienko.';
      if (lista.some(function (t) { return GEN[t.rodzaj] && t.opcje; })) s += ekran ? ' Przy bryłach i liniach dotknij odpowiedzi.' : ' Przy bryłach i liniach zakreśl odpowiedź.';
      return s;
    };
  }
  d.instrukcja = zNowymi(stare.instrukcja, true);
  d.instrukcjaDruk = zNowymi(stare.instrukcjaDruk || stare.instrukcja, false);
  d.cwiczyc['g-bryly'] = 'sprawdzaj, czy rzecz się toczy i jakie ma ściany: kula i walec się toczą, sześcian ma same kwadraty, prostopadłościan – prostokąty.';
  d.cwiczyc['g-linie'] = 'pionowa stoi jak drzewo, pozioma leży jak woda; równoległe nigdy się nie spotykają, prostopadłe tworzą róg jak kartka.';
  T.rejestruj(d);   // nazwy nowych rodzajów trafiają do Zagadki.NAZWY (wydruk, historia)
  if (d.drobny) d.drobny = d.drobny.replace('obwód i symetria.', 'obwód, symetria, bryły i linie.');

  // Obrazki przy odpowiedziach (T.IKONY: klucz = tekst opcji małymi literami)
  var IK = T.IKONY = T.IKONY || {};
  function ikonaBryly(typ) { return '<svg viewBox="0 0 60 60" width="28" height="28" aria-hidden="true">' + B.bryla(typ, 30, 30, 58) + '</svg>'; }
  function ikonaLinii(f) { return '<svg viewBox="0 0 60 60" width="28" height="28" aria-hidden="true">' + f + '</svg>'; }
  B.BRYLY.forEach(function (b) { IK[b] = IK[b] || ikonaBryly(b); });
  var EMO = { 'cegła': '🧱', 'klocek z literą': '🔤', 'piłka': '⚽', 'pomarańcza': '🍊', 'globus': '🌍', 'puszka': '🥫', 'świeca': '🕯️', 'bateria': '🔋', 'kostka do gry': '🎲', 'kostka lodu': '🧊', 'pudełko': '📦', 'kartonik soku': '🧃' };
  Object.keys(EMO).forEach(function (n) { IK[n] = IK[n] || EMO[n]; });
  IK['pionowa'] = IK['pionowa'] || ikonaLinii(linia(30, 6, 30, 54, NIEB, 6));
  IK['pozioma'] = IK['pozioma'] || ikonaLinii(linia(6, 30, 54, 30, NIEB, 6));
  IK['ukośna'] = IK['ukośna'] || ikonaLinii(linia(10, 50, 50, 10, NIEB, 6));
  IK['równoległe'] = IK['równoległe'] || ikonaLinii(linia(6, 20, 54, 20, NIEB, 6) + linia(6, 42, 54, 42, POM, 6));
  IK['prostopadłe'] = IK['prostopadłe'] || ikonaLinii(linia(6, 40, 54, 40, NIEB, 6) + linia(30, 6, 30, 54, POM, 6));
  IK['ani równoległe, ani prostopadłe'] = IK['ani równoległe, ani prostopadłe'] || ikonaLinii(linia(6, 44, 54, 30, NIEB, 6) + linia(14, 8, 46, 54, POM, 6));

  window.Bryly = B;
})();
