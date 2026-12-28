/* geometria.js – temat „📐 Geometria” (klasy 1–3, 14.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań:
     g-figury   – jaka to figura? (koło, trójkąt, kwadrat, prostokąt); poziom 3: ile trójkątów / kwadratów / kół jest na obrazku?
     g-boki     – policz boki i wierzchołki wielokąta (poziom 2: nieregularne, poziom 3: wklęsłe, 6–9 boków),
     g-linijka  – zmierz odcinek linijką; na ekranie linijkę przesuwa się palcem albo myszką, na kartce jest narysowana
                  pod odcinkiem (poziom 1: od zera, 2: nie od zera, 3: dwa odcinki – razem albo o ile dłuższy),
     g-obwod    – obwód prostokąta, kwadratu i trójkąta (poziom 2: równe boki oznaczone kreskami, 3: bok z obwodu),
     g-symetria – dorysuj drugą połowę obrazka na kratkach (na ekranie klikanie kratek, na kartce zamalowywanie).
   Poziomy: 1 – proste, 2 – średnie, 3 – trudne. Rysunki zapisane w zadaniu (t.ksz, t.fig, t.odc, t.sym), żeby
   ekran, podpowiedź, karta pracy i klucz pokazywały to samo. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los, krok = T.krok;
  var G = {};

  var TUSZ = '#232a36', NIEB = '#2b59c3', ZIEL = '#2e9d5b', POM = '#ef7d17', CZER = '#d64545', FIOL = '#8e5cc9', ZOLTY = '#e0a800';
  var KOLORY = [[NIEB, '#dfe8fb'], [ZIEL, '#d8f0df'], [POM, '#fde2c4'], [FIOL, '#ece0f8'], [CZER, '#fbdcdc']];
  var BOKI_KOL = [NIEB, POM, ZIEL, FIOL, CZER, '#0f8b8d', '#b5651d', '#c2185b', '#5d6d7e'];

  function n1(v) { return Math.round(v * 10) / 10; }
  function rnd(a, b) { return a + Util.random() * (b - a); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 16) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || TUSZ) + '"' + (o.obrys ? ' stroke="#fff" stroke-width="4" paint-order="stroke"' : '') + '>' + esc(s) + '</text>';
  }
  function owin(r, klasa, et) {
    return '<svg class="geo-svg' + (klasa ? ' ' + klasa : '') + '" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(et || '') + '">' + r.svg + '</svg>';
  }
  function rys(r, klasa, et) { return el('div', { class: 'geo-rys', html: owin(r, klasa, et) }); }
  function wiersz(rzeczy) { return el('div', { class: 'tm-odp-wiersz geo-odp' }, rzeczy); }
  function etyk(s) { return el('span', { class: 'odpowiedz-etykieta', text: s }); }
  function odm(n, a, b, c) { return Odmiana.odm(n, a, b, c); }

  // ------------------------------------------------------------------ figury: punkty, obrót, dopasowanie do ramki

  G.FIGURY = ['koło', 'trójkąt', 'kwadrat', 'prostokąt'];
  var TYPY = ['kolo', 'trojkat', 'kwadrat', 'prostokat'];
  var DOP = { kolo: 'kół', trojkat: 'trójkątów', kwadrat: 'kwadratów', prostokat: 'prostokątów' };

  function obrot(pkt, kat) {
    var c = Math.cos(kat * Math.PI / 180), s = Math.sin(kat * Math.PI / 180);
    return pkt.map(function (p) { return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; });
  }
  function ramka(pkt) {
    var xs = pkt.map(function (p) { return p[0]; }), ys = pkt.map(function (p) { return p[1]; });
    var x = Math.min.apply(null, xs), y = Math.min.apply(null, ys);
    return { x: x, y: y, w: Math.max.apply(null, xs) - x, h: Math.max.apply(null, ys) - y };
  }
  // Wielokąt w ramce (x, y, w, h) z zachowaniem proporcji, na środku ramki.
  function dopasuj(pkt, x, y, w, h) {
    var b = ramka(pkt), s = Math.min(w / (b.w || 1), h / (b.h || 1));
    var ox = x + (w - b.w * s) / 2 - b.x * s, oy = y + (h - b.h * s) / 2 - b.y * s;
    return pkt.map(function (p) { return [n1(p[0] * s + ox), n1(p[1] * s + oy)]; });
  }
  function srodek(pkt) {
    var x = 0, y = 0;
    pkt.forEach(function (p) { x += p[0]; y += p[1]; });
    return [x / pkt.length, y / pkt.length];
  }

  // Kształt w jednostkach (przed dopasowaniem). Prostokąt zawsze wyraźnie dłuższy niż szerszy (≥ 1,6 : 1), żeby nie mylił się z kwadratem.
  function ksztalt(typ, poz) {
    if (typ === 'kolo') return null;
    if (typ === 'kwadrat') return obrot([[-1, -1], [1, -1], [1, 1], [-1, 1]], poz === 1 ? 0 : los([0, 15, 30, 45, -20, -35]));
    if (typ === 'prostokat') {
      var p = poz === 1 ? los([1.6, 1.8, 2]) : rnd(1.8, 2.8);
      return obrot([[-p, -1], [p, -1], [p, 1], [-p, 1]], poz === 1 ? los([0, 90]) : los([0, 90, 20, -25, 35, -40, 60]));
    }
    if (poz === 1) return los([[[0, -1], [1.1, 0.9], [-1.1, 0.9]], [[-1, -1], [1, 1], [-1, 1]], [[1, -1], [1, 1], [-1, 1]], [[0, -1.3], [0.8, 1], [-0.8, 1]]]);
    // dowolny trójkąt: 3 punkty na okręgu, każde dwa co najmniej 75° od siebie (żaden kąt nie jest bardzo ostry)
    var a0 = rnd(0, 360), a1 = a0 + rnd(80, 150), a2 = a1 + rnd(80, 150);
    if (a0 + 360 - a2 < 75) a2 = a0 + 285;
    return [a0, a1, a2].map(function (a) { return [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; });
  }
  // Kształt gotowy do rysowania w ramce: { typ, kol, pkt } albo { typ: 'kolo', kol, c: [cx, cy, r] }.
  function uloz(typ, poz, x, y, w, h, kol, skala) {
    skala = skala || 1;
    var x2 = x + w * (1 - skala) / 2, y2 = y + h * (1 - skala) / 2, w2 = w * skala, h2 = h * skala;
    if (typ === 'kolo') return { typ: typ, kol: kol, c: [n1(x2 + w2 / 2), n1(y2 + h2 / 2), n1(Math.min(w2, h2) / 2)] };
    return { typ: typ, kol: kol, pkt: dopasuj(ksztalt(typ, poz), x2, y2, w2, h2) };
  }

  function rysujKsztalt(f, o) {
    o = o || {};
    var k = KOLORY[(f.kol || 0) % KOLORY.length];
    var st = ' fill="' + (o.fill || k[1]) + '" stroke="' + (o.stroke || k[0]) + '" stroke-width="' + (o.sw || 3) + '" stroke-linejoin="round"' + (o.op ? ' stroke-opacity="' + o.op + '"' : '');
    if (f.typ === 'kolo') return '<circle cx="' + f.c[0] + '" cy="' + f.c[1] + '" r="' + f.c[2] + '"' + st + '/>';
    return '<polygon points="' + f.pkt.map(function (p) { return p.join(','); }).join(' ') + '"' + st + '/>';
  }
  function srodekKsztaltu(f) { return f.typ === 'kolo' ? [f.c[0], f.c[1]] : srodek(f.pkt); }
  function ramkaKsztaltu(f) { return f.typ === 'kolo' ? { x: f.c[0] - f.c[2], y: f.c[1] - f.c[2], w: 2 * f.c[2], h: 2 * f.c[2] } : ramka(f.pkt); }

  // Kropki w wierzchołkach (z numerami) i boki w kolorach (z numerami) – do podpowiedzi.
  function wierzcholki(pkt, numery) {
    var s = srodek(pkt), out = [];
    pkt.forEach(function (p, i) {
      out.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="' + POM + '" stroke="#fff" stroke-width="2"/>');
      if (numery) {
        var dx = p[0] - s[0], dy = p[1] - s[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
        out.push(txt(p[0] + dx / d * 19, p[1] + dy / d * 19 + 6, i + 1, { size: 16, fill: POM, obrys: true }));
      }
    });
    return out.join('');
  }
  function bokiWKolorach(pkt, numery) {
    var s = srodek(pkt), out = [], n = pkt.length;
    pkt.forEach(function (p, i) {
      var q = pkt[(i + 1) % n], kol = BOKI_KOL[i % BOKI_KOL.length];
      out.push('<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + kol + '" stroke-width="6" stroke-linecap="round"/>');
      if (numery) {
        var m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dx = m[0] - s[0], dy = m[1] - s[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
        out.push(txt(m[0] + dx / d * 17, m[1] + dy / d * 17 + 6, i + 1, { size: 15, fill: kol, obrys: true }));
      }
    });
    return out.join('');
  }

  // Scena z figurami: s = { w, h, ksz: [kształty], zazn: [numery kształtów do zaznaczenia], numeruj, szare: reszta szara,
  //   wierzch: kropki w rogach pierwszego kształtu, boki: boki w kolorach, rowne: boki tej samej długości w tym samym kolorze }
  G.scena = function (s) {
    var out = [], licz = 0;
    s.ksz.forEach(function (f, i) {
      var zaz = s.zazn && s.zazn.indexOf(i) >= 0;
      if (zaz) out.push(rysujKsztalt(f, { fill: 'none', stroke: ZOLTY, sw: 13, op: 0.55 }));
      out.push(rysujKsztalt(f, s.szare && s.zazn && !zaz ? { fill: '#f1f2f5', stroke: '#b6bcc8' } : null));
    });
    s.ksz.forEach(function (f, i) {
      if (!(s.numeruj && s.zazn && s.zazn.indexOf(i) >= 0)) return;
      var c = srodekKsztaltu(f);
      licz++;
      out.push('<circle cx="' + n1(c[0]) + '" cy="' + n1(c[1]) + '" r="12" fill="#fff" stroke="' + ZOLTY + '" stroke-width="2.5"/>' + txt(c[0], c[1] + 5.5, licz, { size: 15 }));
    });
    var f0 = s.ksz[0];
    if (f0 && f0.pkt) {
      if (s.rowne) {
        var dl = f0.pkt.map(function (p, i) { var q = f0.pkt[(i + 1) % f0.pkt.length]; return Math.round(Math.sqrt(Math.pow(q[0] - p[0], 2) + Math.pow(q[1] - p[1], 2)) / 3); });
        var grupy = [];
        dl.forEach(function (d) { if (grupy.indexOf(d) < 0) grupy.push(d); });
        f0.pkt.forEach(function (p, i) {
          var q = f0.pkt[(i + 1) % f0.pkt.length], kol = [NIEB, POM, ZIEL, FIOL][grupy.indexOf(dl[i]) % 4];
          out.push('<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + kol + '" stroke-width="6" stroke-linecap="round"/>');
        });
      } else if (s.boki) out.push(bokiWKolorach(f0.pkt, true));
      if (s.wierzch) out.push(wierzcholki(f0.pkt, true));
    }
    return { svg: out.join(''), w: s.w, h: s.h };
  };

  // ------------------------------------------------------------------ wielokąty (boki i wierzchołki)

  // Czy wielokąt jest czytelny: boki nie za krótkie, żaden kąt nie jest prawie płaski (wtedy róg byłby niewidoczny) ani bardzo ostry.
  G.dobryWielokat = function (p, maxKat) {
    var n = p.length;
    for (var i = 0; i < n; i++) {
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
      var ux = a[0] - b[0], uy = a[1] - b[1], vx = c[0] - b[0], vy = c[1] - b[1];
      var lu = Math.sqrt(ux * ux + uy * uy), lv = Math.sqrt(vx * vx + vy * vy);
      if (lu < 0.3 || lv < 0.3) return false;
      var kat = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (lu * lv)))) * 180 / Math.PI;
      if (kat > (maxKat || 150) || kat < 25) return false;
    }
    return true;
  };
  // Wierzchołki po kolei wokół środka (wielokąt nigdy się nie przecina). Wklęsłe: niektóre wierzchołki bliżej środka.
  G.wielokat = function (n, poz) {
    for (var pr = 0; pr < 300; pr++) {
      var start = poz === 1 ? (n === 4 ? 45 : -90) : rnd(0, 360), pkt = [], wkl = {};
      if (poz === 3) {
        var ile = li(1, Math.max(1, Math.floor(n / 2) - (n > 6 ? 1 : 0)));
        for (var z = 0; z < 20 && Object.keys(wkl).length < ile; z++) {
          var j = li(0, n - 1);
          if (!wkl[(j + 1) % n] && !wkl[(j + n - 1) % n]) wkl[j] = true;
        }
      }
      for (var i = 0; i < n; i++) {
        var a = (start + i * 360 / n + (poz > 1 ? rnd(-0.22, 0.22) * 360 / n : 0)) * Math.PI / 180;
        var r = wkl[i] ? rnd(0.38, 0.55) : (poz > 1 ? rnd(0.8, 1) : 1);
        pkt.push([r * Math.cos(a), r * Math.sin(a)]);
      }
      // figury wklęsłe mają przy wcięciu rogi bardziej rozwarte – dopuszczamy do 165°
      if (G.dobryWielokat(pkt, poz === 3 ? 165 : 150) && (poz < 3 || !G.wypukly(pkt))) return pkt;
    }
    return null;
  };
  G.wypukly = function (p) {
    var n = p.length, znak = 0;
    for (var i = 0; i < n; i++) {
      var a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n];
      var z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (Math.abs(z) < 1e-9) continue;
      if (!znak) znak = z > 0 ? 1 : -1;
      else if ((z > 0 ? 1 : -1) !== znak) return false;
    }
    return true;
  };

  // ------------------------------------------------------------------ linijka

  var CM = 40, MM = 4, RP = 16, LW = 12 * CM + 2 * RP, LH = 42, SW = 560;   // 1 cm = 40 jednostek rysunku, linijka 0–12 cm

  // Linijka (grupa SVG) w punkcie (x, y): 0 cm jest w x + RP. zazn – liczby (cm) do zaznaczenia w podpowiedzi.
  G.linijka = function (x, y, klasa, zazn) {
    var mm = '', cm = '', liczby = '';
    for (var m = 0; m <= 120; m++) {
      var xx = RP + m * MM, h = m % 10 === 0 ? 15 : m % 5 === 0 ? 10 : 6;
      if (m % 10 === 0) { cm += 'M' + xx + ' 0v' + h; liczby += txt(xx, 35, m / 10, { size: 22, waga: 700 }); }
      else mm += 'M' + xx + ' 0v' + h;
    }
    var o = ['<g class="geo-lin' + (klasa ? ' ' + klasa : '') + '" transform="translate(' + x + ',' + y + ')">'];
    o.push('<rect x="0" y="0" width="' + LW + '" height="' + LH + '" rx="5" fill="#fff3b8" fill-opacity=".94" stroke="#b08a10" stroke-width="1.5"/>');
    (zazn || []).forEach(function (v) { o.push('<circle cx="' + (RP + v * CM) + '" cy="26" r="12" fill="' + ZOLTY + '" fill-opacity=".45" stroke="' + ZOLTY + '" stroke-width="2"/>'); });
    o.push('<path d="' + mm + '" stroke="' + TUSZ + '" stroke-width="1"/><path d="' + cm + '" stroke="' + TUSZ + '" stroke-width="1.8"/>');
    o.push(liczby + txt(RP + 0.5 * CM, 35, 'cm', { size: 18, waga: 500 }));
    o.push('</g>');
    return o.join('');
  };
  function odcinek(o, zaznA, zaznB) {
    var out = ['<line x1="' + o.x1 + '" y1="' + o.y + '" x2="' + o.x2 + '" y2="' + o.y + '" stroke="' + NIEB + '" stroke-width="4" stroke-linecap="round"/>'];
    [[o.x1, o.a, zaznA], [o.x2, o.b, zaznB]].forEach(function (k) {
      if (k[2]) out.push('<circle cx="' + k[0] + '" cy="' + o.y + '" r="11" fill="' + ZOLTY + '" fill-opacity=".45"/>');
      out.push('<line x1="' + k[0] + '" y1="' + (o.y - 8) + '" x2="' + k[0] + '" y2="' + (o.y + 8) + '" stroke="' + NIEB + '" stroke-width="2.5"/>');
      out.push(txt(k[0], o.y - 13, k[1], { size: 22, fill: NIEB }));
    });
    return out.join('');
  }
  // Pozycja linijki narysowanej pod odcinkiem nr i (na kartce i w podpowiedzi).
  function linPod(t, i) { var o = t.odc[i]; return { x: o.x1 - RP - o.od * CM, y: o.y + 10 }; }
  G.pozLinijki = function (t) { return t.lin || linPod(t, 0); };

  // Rysunek zadania z linijką: s = { t, ekran: linijka do przesuwania, podp: { i: odcinek, zazn: [cm], a, b } – linijka w podpowiedzi }
  G.rysLinijka = function (s) {
    var t = s.t, out = [];
    t.odc.forEach(function (o, i) { out.push(odcinek(o, s.podp && s.podp.i === i && s.podp.a, s.podp && s.podp.i === i && s.podp.b)); });
    if (s.podp) {
      var p = s.podp.zero ? { x: t.odc[s.podp.i].x1 - RP, y: t.odc[s.podp.i].y + 10 } : linPod(t, s.podp.i);
      out.push(G.linijka(p.x, p.y, '', s.podp.zazn));
    } else {
      t.odc.forEach(function (o, i) { var p = linPod(t, i); out.push(G.linijka(p.x, p.y, 'tm-druk')); });
      var q = G.pozLinijki(t);
      if (s.ekran) out.push(G.linijka(q.x, q.y, 'tm-ekran geo-lin-ekran'));
    }
    return { svg: out.join(''), w: SW, h: t.sh };
  };

  // ------------------------------------------------------------------ obwód: figura z podpisanymi bokami

  // Trójkąt o bokach: podstawa a, lewy b, prawy c → punkty [A, B, C] (AB = a, BC = c, CA = b); null, gdy za płaski.
  G.trojkat = function (a, b, c) {
    if (a >= b + c || b >= a + c || c >= a + b) return null;
    var x = (a * a + b * b - c * c) / (2 * a), h2 = b * b - x * x;
    if (h2 <= 0) return null;
    var h = Math.sqrt(h2);
    if (h < 0.45 * Math.max(a, b, c) || h > 1.6 * a) return null;   // ani za płaski, ani za wąski
    return [[0, 0], [a, 0], [x, -h]];
  };
  function bokiFigury(f) { return f.pkt.map(function (p, i) { var q = f.pkt[(i + 1) % f.pkt.length]; return [p, q]; }); }

  // s = { fig: { pkt (w ramce rysunku), et: [napis boku], kreski: [ile kresek] }, kolory: boki w kolorach, nowe: [boki z dopisaną długością] }
  G.rysObwod = function (s) {
    var f = s.fig, out = [], c = srodek(f.pkt);
    out.push('<polygon points="' + f.pkt.map(function (p) { return p.join(','); }).join(' ') + '" fill="#eef3fc" stroke="' + TUSZ + '" stroke-width="3" stroke-linejoin="round"/>');
    bokiFigury(f).forEach(function (pq, i) {
      var p = pq[0], q = pq[1], kol = s.kolory ? BOKI_KOL[i % BOKI_KOL.length] : TUSZ;
      if (s.kolory) out.push('<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + kol + '" stroke-width="6" stroke-linecap="round"/>');
      var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / d, ny = dx / d;
      if (nx * (mx - c[0]) + ny * (my - c[1]) < 0) { nx = -nx; ny = -ny; }
      var ile = (f.kreski && f.kreski[i]) || 0;
      for (var k = 0; k < ile; k++) {
        var off = (k - (ile - 1) / 2) * 6, kx = mx + dx / d * off, ky = my + dy / d * off;
        out.push('<line x1="' + n1(kx - nx * 7) + '" y1="' + n1(ky - ny * 7) + '" x2="' + n1(kx + nx * 7) + '" y2="' + n1(ky + ny * 7) + '" stroke="' + (s.kolory ? '#fff' : TUSZ) + '" stroke-width="2.5"/>');
      }
      var et = s.pelne && s.pelne[i] != null ? s.pelne[i] : f.et[i];
      if (et !== '' && et != null) {
        var nowy = s.nowe && s.nowe.indexOf(i) >= 0, napis = et === '?' ? '?' : et + ' cm';
        // napis z boku figury: przy bokach pionowych wyrównany do krawędzi, żeby nie wchodził na kreski równych boków
        var odst = ile ? 16 : 12, anc = nx > 0.45 ? 'start' : nx < -0.45 ? 'end' : 'middle';
        var wx = mx + nx * odst, wy = my + ny * (anc === 'middle' ? 22 : odst) + 6;
        out.push(txt(wx, wy, napis, { size: 17, anchor: anc, fill: et === '?' ? CZER : nowy ? POM : (s.kolory ? kol : TUSZ), obrys: true }));
      }
    });
    return { svg: out.join(''), w: f.w, h: f.h };
  };

  // ------------------------------------------------------------------ symetria: kratki

  // Indeks kratki = r * k + c. Odbicie względem osi (pionowej – między kolumnami, poziomej – między wierszami).
  G.odbicie = function (sym, i) {
    var r = Math.floor(i / sym.k), c = i % sym.k;
    return sym.os === 'pion' ? r * sym.k + (sym.k - 1 - c) : (sym.w - 1 - r) * sym.k + c;
  };
  // Czy kratka leży po stronie do dorysowania (prawa albo dolna).
  G.doDorysowania = function (sym, i) {
    var r = Math.floor(i / sym.k), c = i % sym.k;
    return sym.os === 'pion' ? c >= sym.k / 2 : r >= sym.w / 2;
  };
  // Obrazek w połowie: kratki połączone bokami, co najmniej jedna przy osi (po odbiciu powstaje jeden obrazek).
  G.polowa = function (w, k, os, ile) {
    var hw = os === 'pion' ? w : w / 2, hk = os === 'pion' ? k / 2 : k;
    var przyOsi = function (r, c) { return os === 'pion' ? c === hk - 1 : r === hw - 1; };
    var r0 = os === 'pion' ? li(0, hw - 1) : hw - 1, c0 = os === 'pion' ? hk - 1 : li(0, hk - 1);
    var zb = {}, lista = [[r0, c0]];
    zb[r0 + ',' + c0] = true;
    for (var pr = 0; pr < 500 && lista.length < ile; pr++) {
      var b = los(lista), d = los([[0, 1], [0, -1], [1, 0], [-1, 0]]), r = b[0] + d[0], c = b[1] + d[1];
      if (r < 0 || c < 0 || r >= hw || c >= hk || zb[r + ',' + c]) continue;
      // nie za dużo kratek przy osi – obrazek ma być ciekawszy niż prostokąt
      if (przyOsi(r, c) && lista.filter(function (p) { return przyOsi(p[0], p[1]); }).length >= Math.ceil((os === 'pion' ? hw : hk) * 0.6)) continue;
      zb[r + ',' + c] = true;
      lista.push([r, c]);
    }
    return lista.map(function (p) { return p[0] * k + p[1]; }).sort(function (a, b) { return a - b; });
  };

  // Rysunek kratek do podpowiedzi: s = { sym, pokaz: [kratki dorysowane], strzalka: [z, do] }
  G.rysSymetria = function (s) {
    var sym = s.sym, K = 26, X0 = 14, Y0 = 14, out = [], W = X0 * 2 + sym.k * K, H = Y0 * 2 + sym.w * K;
    var xy = function (i) { return [X0 + (i % sym.k) * K, Y0 + Math.floor(i / sym.k) * K]; };
    out.push('<rect x="' + X0 + '" y="' + Y0 + '" width="' + sym.k * K + '" height="' + sym.w * K + '" fill="#fff" stroke="#8a93a6" stroke-width="1.5"/>');
    var siatka = '';
    for (var c = 1; c < sym.k; c++) siatka += 'M' + (X0 + c * K) + ' ' + Y0 + 'v' + sym.w * K;
    for (var r = 1; r < sym.w; r++) siatka += 'M' + X0 + ' ' + (Y0 + r * K) + 'h' + sym.k * K;
    out.push('<path d="' + siatka + '" stroke="#d3d8e2" stroke-width="1"/>');
    sym.dane.forEach(function (i) { var p = xy(i); out.push('<rect x="' + (p[0] + 1) + '" y="' + (p[1] + 1) + '" width="' + (K - 2) + '" height="' + (K - 2) + '" fill="#4f7fd9"/>'); });
    (s.pokaz || []).forEach(function (i) { var p = xy(i); out.push('<rect x="' + (p[0] + 1) + '" y="' + (p[1] + 1) + '" width="' + (K - 2) + '" height="' + (K - 2) + '" fill="' + POM + '"/>'); });
    if (sym.os === 'pion') out.push('<line x1="' + (X0 + sym.k / 2 * K) + '" y1="' + (Y0 - 8) + '" x2="' + (X0 + sym.k / 2 * K) + '" y2="' + (Y0 + sym.w * K + 8) + '" stroke="' + CZER + '" stroke-width="3" stroke-dasharray="7 5"/>');
    else out.push('<line x1="' + (X0 - 8) + '" y1="' + (Y0 + sym.w / 2 * K) + '" x2="' + (X0 + sym.k * K + 8) + '" y2="' + (Y0 + sym.w / 2 * K) + '" stroke="' + CZER + '" stroke-width="3" stroke-dasharray="7 5"/>');
    if (s.strzalka) {
      var a = xy(s.strzalka[0]), b = xy(s.strzalka[1]), ax = a[0] + K / 2, ay = a[1] + K / 2, bx = b[0] + K / 2, by = b[1] + K / 2;
      var mx = (ax + bx) / 2, my = (ay + by) / 2, ugn = sym.os === 'pion' ? [mx, my - 34] : [mx + 34, my];
      out.push('<path d="M' + ax + ' ' + ay + ' Q' + ugn[0] + ' ' + ugn[1] + ' ' + bx + ' ' + by + '" fill="none" stroke="' + ZOLTY + '" stroke-width="3.5"/>');
      out.push('<circle cx="' + bx + '" cy="' + by + '" r="5" fill="' + ZOLTY + '"/>');
    }
    return { svg: out.join(''), w: W, h: H };
  };

  // ------------------------------------------------------------------ rysunki w podpowiedziach

  if (window.PodpRysuj) PodpRysuj.dodaj('tm-geo', function (s) {
    if (s.co === 'scena') return G.scena(s);
    if (s.co === 'linijka') return G.rysLinijka(s);
    if (s.co === 'obwod') return G.rysObwod(s);
    return G.rysSymetria(s);
  });

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }

  var FW = 240, FH = 170;   // rysunek jednej figury
  var SCW = 460, SCH = 230;  // obrazek z wieloma figurami (5 × 2 miejsc)

  var GEN = {
    'g-figury': function (u) {
      if (u.poziom < 3) {
        var n = li(0, 3), typ = TYPY[n], kol = li(0, KOLORY.length - 1);
        var f = uloz(typ, u.poziom, 20, 15, FW - 40, FH - 30, kol, u.poziom === 1 ? 1 : rnd(0.7, 1));
        return zadanie('g-figury', 'gf:' + typ + ':' + kol + ':' + JSON.stringify(f.pkt ? f.pkt[0] : f.c), 'Jaka to figura?', 'Jaka to figura? Wybierz jej nazwę.',
          [{ odp: n }], { ksz: [f], sw: FW, sh: FH });
      }
      // poziom 3: ile figur danego rodzaju jest na obrazku (bez pytania o prostokąty – kwadrat też jest prostokątem)
      var cel = los(['trojkat', 'kwadrat', 'kolo']), ile = li(2, 5), razem = li(Math.max(7, ile + 3), 10), inne = TYPY.filter(function (x) { return x !== cel; });
      var typy = [];
      for (var i = 0; i < razem; i++) typy.push(i < ile ? cel : los(inne));
      typy = Util.tasuj(typy);
      var miejsca = Util.tasuj([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, razem), MW = SCW / 5, MH = SCH / 2;
      var ksz = typy.map(function (ty, j) {
        var m = miejsca[j], x = (m % 5) * MW, y = Math.floor(m / 5) * MH;
        return uloz(ty, 3, x + 8, y + 10, MW - 16, MH - 20, li(0, KOLORY.length - 1), rnd(0.62, 1));
      });
      return zadanie('g-figury', 'gfl:' + cel + ':' + ile + ':' + miejsca.join(''), 'Ile ' + DOP[cel] + ' jest na obrazku?', 'Ile ' + DOP[cel] + ' jest na obrazku? Policz je dokładnie.',
        [{ odp: ile }], { ksz: ksz, cel: cel, sw: SCW, sh: SCH, liczenie: true });
    },

    'g-boki': function (u) {
      var n = u.poziom === 1 ? li(3, 6) : u.poziom === 2 ? li(3, 7) : li(6, 9), pkt;   // wklęsłe dopiero od 6 rogów – pięciokąt z wcięciem bywa nieczytelny
      if (u.poziom === 1 && n === 4 && Util.random() < 0.5) pkt = [[-1.7, -1], [1.7, -1], [1.7, 1], [-1.7, 1]];
      else pkt = G.wielokat(n, u.poziom) || G.wielokat(n, 1);
      var f = { typ: 'wielokat', kol: li(0, KOLORY.length - 1), pkt: dopasuj(pkt, 30, 25, FW - 60, FH - 50) };
      return zadanie('g-boki', 'gb:' + n + ':' + JSON.stringify(f.pkt[0]), 'Policz boki i wierzchołki tej figury.', 'Ile boków i ile wierzchołków ma ta figura?',
        [{ odp: n }, { odp: n }], { ksz: [f], sw: FW, sh: FH, n: n });
    },

    'g-linijka': function (u) {
      var X = function () { return MM * li(0, (SW - LW) / MM); };
      if (u.poziom < 3) {
        var d = u.poziom === 1 ? li(2, 10) : li(2, 9), od = u.poziom === 1 ? 0 : li(1, 12 - d), x = X() + RP + od * CM;
        var o = { x1: x, x2: x + d * CM, y: 34, a: 'A', b: 'B', d: d, od: od };
        return zadanie('g-linijka', 'gl:' + d + ':' + od, 'Jak długi jest odcinek AB? Zmierz go linijką.', 'Jak długi jest odcinek A B? Zmierz go linijką.',
          [{ odp: d }], { odc: [o], sh: 92, polecenieDruk: 'Jak długi jest odcinek AB? Odczytaj na linijce.' });
      }
      var d1 = li(2, 9), d2;
      do { d2 = li(2, 9); } while (d2 === d1);
      var od1 = li(0, 12 - d1), od2 = li(0, 12 - d2), x1 = X() + RP + od1 * CM, x2 = X() + RP + od2 * CM;
      var odc = [{ x1: x1, x2: x1 + d1 * CM, y: 34, a: 'A', b: 'B', d: d1, od: od1 }, { x1: x2, x2: x2 + d2 * CM, y: 130, a: 'C', b: 'D', d: d2, od: od2 }];
      var razem = Util.random() < 0.5, dl = d1 > d2 ? ['AB', 'CD'] : ['CD', 'AB'];
      var pyt = razem ? 'Ile centymetrów mają razem odcinki AB i CD?' : 'O ile centymetrów odcinek ' + dl[0] + ' jest dłuższy od odcinka ' + dl[1] + '?';
      return zadanie('g-linijka', 'gl2:' + d1 + ':' + d2 + ':' + razem, pyt + ' Zmierz je linijką.', pyt.replace(/AB/g, 'A B').replace(/CD/g, 'C D') + ' Zmierz je linijką.',
        [{ odp: razem ? d1 + d2 : Math.abs(d1 - d2) }], { odc: odc, sh: 188, razem: razem, dl: dl, polecenieDruk: pyt + ' Odczytaj na linijkach.' });
    },

    'g-obwod': function (u) {
      var poz = u.poziom, w = poz === 1 ? los(['prost', 'troj']) : poz === 2 ? los(['prost', 'kwad', 'troj']) : los(['kwadOd', 'prostOd', 'rown', 'prost']);
      var maks = poz === 1 ? 8 : poz === 2 ? 12 : 25, a, b, c, pkt, typ, et, kreski, odp, pol, pyt = 'obwod';
      if (w === 'prost' || w === 'prostOd') {
        do { a = li(poz === 3 && w === 'prost' ? 10 : 2, maks); b = li(2, poz === 3 ? 15 : maks); } while (a === b || Math.max(a, b) / Math.min(a, b) > 3.2 || Math.max(a, b) / Math.min(a, b) < 1.25);
        typ = 'prostokat';
        pkt = [[0, 0], [a, 0], [a, b], [0, b]];
        et = poz === 1 ? [a, b, a, b] : [a, b, '', ''];
        kreski = poz === 1 ? null : [1, 2, 1, 2];
        odp = 2 * (a + b);
        if (w === 'prostOd') {
          et = [a, '?', '', ''];
          odp = b; pyt = 'bok';
          pol = 'Obwód prostokąta wynosi ' + 2 * (a + b) + ' cm. Jeden bok ma ' + a + ' cm. Ile centymetrów ma drugi bok?';
        }
      } else if (w === 'kwad' || w === 'kwadOd') {
        a = li(w === 'kwadOd' ? 3 : 2, w === 'kwadOd' ? 15 : maks);
        typ = 'kwadrat';
        pkt = [[0, 0], [a, 0], [a, a], [0, a]];
        et = [a, '', '', ''];
        kreski = [1, 1, 1, 1];
        odp = 4 * a;
        if (w === 'kwadOd') { et = ['?', '', '', '']; odp = a; pyt = 'bok'; pol = 'Obwód kwadratu wynosi ' + 4 * a + ' cm. Ile centymetrów ma jeden bok?'; }
      } else if (w === 'rown') {
        do { b = li(4, 14); a = li(Math.ceil(b * 0.6), Math.min(2 * b - 2, 20)); pkt = G.trojkat(a, b, b); } while (!pkt || a === b);
        typ = 'trojkat';
        et = [a, b, ''];   // boki: podstawa AB, BC (prawy), CA (lewy, ten sam co prawy)
        kreski = [0, 1, 1];
        odp = a + 2 * b;
      } else {
        do { a = li(3, maks); b = li(2, maks); c = li(2, maks); pkt = G.trojkat(a, b, c); } while (!pkt);
        typ = 'trojkat';
        et = [a, c, b];
        kreski = null;
        odp = a + b + c;
      }
      var NAZ = { prostokat: 'prostokąta', kwadrat: 'kwadratu', trojkat: 'trójkąta' };
      if (!pol) pol = 'Oblicz obwód ' + NAZ[typ] + '.' + (kreski ? ' Boki z takimi samymi kreskami są równe.' : '');
      var fig = { typ: typ, w: 320, h: 200, pkt: dopasuj(pkt.map(function (p) { return [p[0], p[1]]; }), 64, 34, 320 - 128, 200 - 72), et: et, kreski: kreski, boki: [] };
      // długości boków w kolejności rysowania: prostokąt – góra, prawy, dół, lewy; trójkąt – podstawa, prawy, lewy
      fig.boki = typ === 'prostokat' ? [a, b, a, b] : typ === 'kwadrat' ? [a, a, a, a] : w === 'rown' ? [a, b, b] : [a, c, b];
      var mowa = pol.replace(/(\d+) cm/g, function (x, n) { return n + ' ' + odm(+n, 'centymetr', 'centymetry', 'centymetrów'); });
      return zadanie('g-obwod', 'go:' + w + ':' + fig.boki.join(','), pol, mowa, [{ odp: odp }], { fig: fig, wariant: w, pyt: pyt, obwod: fig.boki.reduce(function (s, x) { return s + x; }, 0) });
    },

    'g-symetria': function (u) {
      var poz = u.poziom, os = poz === 3 && Util.random() < 0.5 ? 'poziom' : 'pion';
      var w = poz === 1 ? 5 : poz === 2 ? 6 : (os === 'pion' ? 7 : 8), k = poz === 1 ? 6 : poz === 2 ? 8 : (os === 'pion' ? 10 : 7);
      var ile = poz === 1 ? li(4, 6) : poz === 2 ? li(7, 10) : li(10, 14);
      var sym = { w: w, k: k, os: os, dane: G.polowa(w, k, os, ile) };
      sym.cel = sym.dane.map(function (i) { return G.odbicie(sym, i); }).sort(function (a, b) { return a - b; });
      var strona = os === 'pion' ? 'po prawej stronie czerwonej linii' : 'pod czerwoną linią';
      return zadanie('g-symetria', 'gs:' + os + ':' + sym.dane.join(','), 'Dorysuj drugą połowę obrazka – dotykaj kratek ' + strona + '.',
        'Dorysuj drugą połowę obrazka. Czerwona linia jest jak lustro.', [{ odp: 1 }],
        { sym: sym, zazn: [], polecenieDruk: 'Dorysuj drugą połowę obrazka – zamaluj kratki ' + strona + '.' });
    }
  };
  G.GEN = GEN;

  // ------------------------------------------------------------------ karta

  function siatka(t, klucz) {
    var sym = t.sym, s = el('div', { class: 'geo-siatka', style: '--k:' + sym.k });
    var gotowe = klucz || t.rozwiazane || t.pola[0].dobre;
    for (var i = 0; i < sym.w * sym.k; i++) {
      var kom = el('span', { class: 'geo-kom' });
      kom.dataset.i = i;
      if (sym.dane.indexOf(i) >= 0) kom.classList.add('geo-dana');
      else if (G.doDorysowania(sym, i) && !gotowe) {
        kom.classList.add('geo-klik');
        kom.setAttribute('role', 'button');
        kom.setAttribute('tabindex', '0');
        kom.setAttribute('data-tm-klik', '1');
        kom.setAttribute('aria-label', 'kratka ' + (Math.floor(i / sym.k) + 1) + '. rząd, ' + (i % sym.k + 1) + '. kolumna');
      }
      s.appendChild(kom);
    }
    return el('div', { class: 'geo-siatka-ramka' }, [s, el('div', { class: 'geo-os geo-os-' + sym.os })]);
  }

  var KARTY = {
    'g-figury': function (t, i, k) {
      k.appendChild(rys(G.scena({ ksz: t.ksz, w: t.sw, h: t.sh }), t.liczenie ? 'geo-svg-scena' : 'geo-svg-fig', t.liczenie ? 'figury' : 'figura'));
      if (t.liczenie) k.appendChild(wiersz([etyk('Liczba ' + DOP[t.cel] + ':'), T.pole(t, i, 0, { dl: 2, aria: 'liczba figur' })]));
      else k.appendChild(T.opcje(t, i, 0, G.FIGURY, 'tm-opcje-geo'));
    },
    'g-boki': function (t, i, k) {
      k.appendChild(rys(G.scena({ ksz: t.ksz, w: t.sw, h: t.sh }), 'geo-svg-fig', 'wielokąt'));
      k.appendChild(wiersz([
        el('span', { class: 'tm-para' }, [etyk('Boki:'), T.pole(t, i, 0, { dl: 1, aria: 'liczba boków' })]),
        el('span', { class: 'tm-para' }, [etyk('Wierzchołki:'), T.pole(t, i, 1, { dl: 1, aria: 'liczba wierzchołków' })])
      ]));
    },
    'g-linijka': function (t, i, k) {
      var dwa = t.odc.length > 1;
      k.appendChild(rys(G.rysLinijka({ t: t, ekran: true }), 'geo-svg-lin' + (dwa ? ' geo-dwa' : ''), 'odcinek i linijka'));
      k.appendChild(el('p', { class: 'geo-info tm-ekran', text: dwa ? '↔ Linijkę możesz przesuwać palcem albo myszką – także pod odcinek CD.' : '↔ Linijkę możesz przesuwać palcem albo myszką.' }));
      var e = dwa ? (t.razem ? 'Razem:' : 'Dłuższy o:') : 'AB =';
      k.appendChild(wiersz([etyk(e), T.pole(t, i, 0, { dl: 2, aria: 'długość' }), el('span', { class: 'tm-jedn', text: 'cm' })]));
    },
    'g-obwod': function (t, i, k) {
      k.appendChild(rys(G.rysObwod({ fig: t.fig }), 'geo-svg-obw', 'figura z bokami'));
      k.appendChild(wiersz([etyk(t.pyt === 'bok' ? 'Bok =' : 'Obwód ='), T.pole(t, i, 0, { dl: 3, aria: t.pyt === 'bok' ? 'bok' : 'obwód' }), el('span', { class: 'tm-jedn', text: 'cm' })]));
    },
    'g-symetria': function (t, i, k) {
      k.appendChild(siatka(t, false));
    }
  };

  function odswiez(k, t) {
    if (t.rodzaj === 'g-symetria') {
      var gotowe = t.rozwiazane || t.pola[0].dobre, zazn = gotowe ? t.sym.cel : (t.zazn || []);
      Array.prototype.forEach.call(k.querySelectorAll('.geo-kom'), function (kom) {
        var i = +kom.dataset.i, wyb = zazn.indexOf(i) >= 0;
        kom.classList.toggle('geo-wyb', wyb);
        if (kom.classList.contains('geo-klik')) {
          kom.setAttribute('aria-pressed', wyb ? 'true' : 'false');
          if (gotowe) { kom.classList.remove('geo-klik'); kom.removeAttribute('tabindex'); kom.removeAttribute('data-tm-klik'); kom.removeAttribute('role'); }
        }
      });
    }
    if (t.rodzaj === 'g-linijka') {
      var g = k.querySelector('.geo-lin-ekran'), p = G.pozLinijki(t);
      if (g) g.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ')');
    }
  }

  // Wartość pola symetrii: nic nie zaznaczone → puste; zaznaczone dokładnie odbicie → 1; inaczej 0 (do poprawy).
  G.wartoscSymetrii = function (t) {
    var z = (t.zazn || []).slice().sort(function (a, b) { return a - b; });
    if (!z.length) return '';
    return z.join(',') === t.sym.cel.join(',') ? 1 : 0;
  };

  function klik(e, t, k) {
    if (t.rodzaj !== 'g-symetria' || t.pola[0].dobre) return;
    var kom = e.target.closest('.geo-klik');
    if (!kom) return;
    var i = +kom.dataset.i;
    t.zazn = t.zazn || [];
    var j = t.zazn.indexOf(i);
    if (j >= 0) t.zazn.splice(j, 1); else t.zazn.push(i);
    if (window.App && App.sesja) Session.ustawPole(App.sesja, +k.dataset.nr, 0, G.wartoscSymetrii(t));
    if (window.Sounds && Sounds.klik) Sounds.klik();
    T.poZmianie();
  }

  // Przesuwanie linijki (mysz, palec, rysik). Na poziomach 1–2 tylko w bok, na 3 – w każdą stronę (dwa odcinki).
  function wskaznik(e, t, k) {
    if (t.rodzaj !== 'g-linijka') return;
    var g = e.target.closest && e.target.closest('.geo-lin-ekran');
    if (!g || (e.button != null && e.button > 0)) return;
    var svg = g.ownerSVGElement;
    e.preventDefault();
    var r = svg.getBoundingClientRect(), sk = SW / (r.width || SW), start = G.pozLinijki(t), x0 = e.clientX, y0 = e.clientY, biez = { x: start.x, y: start.y };
    var dwa = t.odc.length > 1;
    function ruch(ev) {
      var x = Math.round((start.x + (ev.clientX - x0) * sk) / MM) * MM;
      var y = dwa ? Math.round(start.y + (ev.clientY - y0) * sk) : start.y;
      x = Math.max(-10 * CM, Math.min(SW - 3 * CM, x));
      y = Math.max(0, Math.min(t.sh - LH, y));
      biez = { x: x, y: y };
      g.setAttribute('transform', 'translate(' + x + ',' + y + ')');
    }
    function koniec() {
      svg.removeEventListener('pointermove', ruch);
      svg.removeEventListener('pointerup', koniec);
      svg.removeEventListener('pointercancel', koniec);
      svg.classList.remove('geo-ciagnie');
      t.lin = biez;
      T.poZmianie();
    }
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* starsza przeglądarka */ }
    svg.classList.add('geo-ciagnie');
    svg.addEventListener('pointermove', ruch);
    svg.addEventListener('pointerup', koniec);
    svg.addEventListener('pointercancel', koniec);
  }

  // ------------------------------------------------------------------ podpowiedzi

  function cechy(typ) {
    return typ === 'kolo' ? 'koło jest okrągłe – nie ma rogów ani prostych boków'
      : typ === 'trojkat' ? 'trójkąt ma 3 boki i 3 rogi (wierzchołki)'
        : 'kwadrat ma 4 równe boki – także wtedy, gdy jest obrócony';
  }

  var PODP = {
    'g-figury': function (t) {
      var sc = function (o) { var s = { typ: 'tm-geo', co: 'scena', ksz: t.ksz, w: t.sw, h: t.sh }; for (var x in o) s[x] = o[x]; return s; };
      if (t.liczenie) {
        var cele = [];
        t.ksz.forEach(function (f, i) { if (f.typ === t.cel) cele.push(i); });
        var k = [krok('Szukaj tylko ' + DOP[t.cel] + ': ' + cechy(t.cel) + '.', sc({}))];
        k.push(krok('Zaznaczaj je po kolei i licz: 1, 2, 3… Inne figury pomijaj.', sc({ zazn: cele, numeruj: true, szare: true }), ['Liczba ' + DOP[t.cel] + ' = ?']));
        return { metoda: { id: 'tm-geo-licz', nazwa: 'Liczymy figury' }, kroki: k, zadanie: 'Ile ' + DOP[t.cel] + '?' };
      }
      var f = t.ksz[0], k2 = [];
      if (f.typ === 'kolo') {
        k2.push(krok('Poszukaj rogów (wierzchołków). Ta figura jest okrągła – nie ma ani jednego rogu ani prostego boku.', sc({})));
        k2.push(krok('Okrągła figura bez rogów to koło.', sc({ zazn: [0] })));
      } else {
        k2.push(krok('Policz rogi figury (wierzchołki): są ' + f.pkt.length + '.', sc({ wierzch: true }), ['wierzchołki: ' + f.pkt.length]));
        if (f.pkt.length === 3) k2.push(krok('Figura z 3 bokami i 3 wierzchołkami to trójkąt.', sc({ boki: true }), ['wierzchołki: 3', 'boki: 3']));
        else {
          k2.push(krok('4 boki i 4 kąty proste: to kwadrat albo prostokąt. Boki o tej samej długości mają ten sam kolor.', sc({ rowne: true }), ['wierzchołki: 4', 'boki: 4']));
          k2.push(krok('Kwadrat: wszystkie 4 boki równe (jeden kolor), nawet gdy jest obrócony. Prostokąt: 2 boki dłuższe i 2 krótsze (dwa kolory).', sc({ rowne: true })));
        }
      }
      return { metoda: { id: 'tm-geo-figura', nazwa: 'Rozpoznajemy figury' }, kroki: k2, zadanie: 'Jaka to figura?' };
    },
    'g-boki': function (t) {
      var sc = function (o) { var s = { typ: 'tm-geo', co: 'scena', ksz: t.ksz, w: t.sw, h: t.sh }; for (var x in o) s[x] = o[x]; return s; };
      var k = [krok('Wierzchołek to róg figury. Postaw kropkę w każdym rogu i policz kropki.', sc({ wierzch: true }), ['wierzchołki: ?'])];
      k.push(krok('Bok to prosta kreska od jednego rogu do następnego. Obejdź figurę dookoła i policz boki – każdy ma inny kolor.', sc({ boki: true }), ['wierzchołki: ?', 'boki: ?']));
      k.push(krok('Zobacz: boków jest zawsze tyle samo co wierzchołków.', sc({ boki: true, wierzch: true }), ['boki = wierzchołki']));
      return { metoda: { id: 'tm-geo-boki', nazwa: 'Boki i wierzchołki' }, kroki: k, zadanie: 'Boki = ?, wierzchołki = ?' };
    },
    'g-linijka': function (t) {
      var sc = function (p) { return { typ: 'tm-geo', co: 'linijka', t: { odc: t.odc, sh: t.sh }, podp: p }; }, k = [];
      if (t.odc.length === 1) {
        var o = t.odc[0], kon = o.od + o.d;
        if (!o.od) {
          k.push(krok('Zero na linijce jest dokładnie przy początku odcinka – w punkcie A.', sc({ i: 0, zazn: [0], a: true }), ['A → 0']));
          k.push(krok('Spójrz, przy której liczbie jest koniec odcinka (punkt B). Tyle centymetrów ma odcinek.', sc({ i: 0, zazn: [0, kon], a: true, b: true }), ['A → 0', 'B → ?', 'AB = ? cm']));
        } else {
          k.push(krok('Uwaga: odcinek nie zaczyna się przy zerze! Punkt A jest przy liczbie ' + o.od + '.', sc({ i: 0, zazn: [o.od], a: true }), ['A → ' + o.od]));
          k.push(krok('Punkt B jest przy liczbie ' + kon + '.', sc({ i: 0, zazn: [o.od, kon], a: true, b: true }), ['A → ' + o.od, 'B → ' + kon]));
          k.push(krok('Długość to koniec minus początek. Możesz też przesunąć linijkę tak, żeby zero było przy A.', sc({ i: 0, zazn: [0], a: true, zero: true }), [kon + ' − ' + o.od + ' = ? cm']));
        }
        return { metoda: { id: 'tm-geo-linijka', nazwa: 'Mierzymy linijką' }, kroki: k, zadanie: 'AB = ? cm' };
      }
      var A = t.odc[0], C = t.odc[1];
      k.push(krok('Najpierw zmierz odcinek AB: początek przy ' + A.od + ', koniec przy ' + (A.od + A.d) + '.', sc({ i: 0, zazn: [A.od, A.od + A.d], a: true, b: true }), ['AB = ' + (A.od + A.d) + ' − ' + A.od + ' = ? cm']));
      k.push(krok('Teraz odcinek CD: początek przy ' + C.od + ', koniec przy ' + (C.od + C.d) + '.', sc({ i: 1, zazn: [C.od, C.od + C.d], a: true, b: true }), ['CD = ' + (C.od + C.d) + ' − ' + C.od + ' = ? cm']));
      k.push(krok(t.razem ? 'Dodaj obie długości.' : 'Od dłuższego odcinka odejmij krótszy.', null, [t.razem ? 'AB + CD = ?' : t.dl[0] + ' − ' + t.dl[1] + ' = ?']));
      return { metoda: { id: 'tm-geo-linijka', nazwa: 'Mierzymy linijką' }, kroki: k, zadanie: t.razem ? 'AB + CD = ?' : t.dl[0] + ' − ' + t.dl[1] + ' = ?' };
    },
    'g-obwod': function (t) {
      var f = t.fig, b = f.boki, k = [];
      var sc = function (o) { var s = { typ: 'tm-geo', co: 'obwod', fig: f }; for (var x in o) s[x] = o[x]; return s; };
      if (t.wariant === 'kwadOd') {
        k.push(krok('Kwadrat ma 4 równe boki. Obwód to 4 takie same boki razem.', sc({ kolory: true }), ['? + ? + ? + ? = ' + t.obwod]));
        k.push(krok('Podziel obwód na 4 równe części.', sc({ kolory: true }), [t.obwod + ' : 4 = ?']));
        return { metoda: { id: 'tm-geo-obwod-od', nazwa: 'Bok z obwodu' }, kroki: k, zadanie: t.obwod + ' : 4 = ?' };
      }
      if (t.wariant === 'prostOd') {
        k.push(krok('Obwód prostokąta to dwa razy (krótszy bok + dłuższy bok).', sc({ kolory: true }), [b[0] + ' + ? + ' + b[0] + ' + ? = ' + t.obwod]));
        k.push(krok('Dwa sąsiednie boki to połowa obwodu.', sc({ kolory: true }), [t.obwod + ' : 2 = ' + t.obwod / 2]));
        k.push(krok('Od połowy obwodu odejmij znany bok.', sc({ kolory: true }), [t.obwod / 2 + ' − ' + b[0] + ' = ?']));
        return { metoda: { id: 'tm-geo-obwod-od', nazwa: 'Bok z obwodu' }, kroki: k, zadanie: t.obwod / 2 + ' − ' + b[0] + ' = ?' };
      }
      var brak = [];
      f.et.forEach(function (e, i) { if (e === '' || e == null) brak.push(i); });
      if (brak.length) k.push(krok(f.typ === 'kwadrat' ? 'Kwadrat ma wszystkie boki równe – dopisz brakujące długości.' : 'Boki z takimi samymi kreskami są równe – dopisz brakujące długości.',
        sc({ pelne: b, nowe: brak }), [b.join(', ')]));
      k.push(krok('Obwód to droga dookoła figury. Obejdź ją palcem i dodaj długości wszystkich boków.', sc({ kolory: true, pelne: b }), [b.join(' + ') + ' = ?']));
      if (f.typ === 'trojkat') k.push(krok('Dodawaj po kolei: najpierw dwa boki, potem dodaj trzeci.', sc({ kolory: true, pelne: b }), [b[0] + ' + ' + b[1] + ' = ?', '? + ' + b[2] + ' = ?']));
      else k.push(krok('Możesz też mnożyć: ' + (f.typ === 'kwadrat' ? '4 równe boki.' : '2 dłuższe i 2 krótsze boki.'), sc({ kolory: true, pelne: b }),
        [f.typ === 'kwadrat' ? '4 × ' + b[0] + ' = ?' : '2 × ' + b[0] + ' + 2 × ' + b[1] + ' = ?']));
      return { metoda: { id: 'tm-geo-obwod', nazwa: 'Obwód – dodajemy boki' }, kroki: k, zadanie: 'Obwód = ' + b.join(' + ') + ' = ?' };
    },
    'g-symetria': function (t) {
      var sym = t.sym, sc = function (o) { var s = { typ: 'tm-geo', co: 'symetria', sym: sym }; for (var x in o) s[x] = o[x]; return s; };
      var odl = function (i) { var r = Math.floor(i / sym.k), c = i % sym.k; return sym.os === 'pion' ? sym.k / 2 - c : sym.w / 2 - r; };
      var daleka = sym.dane.slice().sort(function (a, b) { return odl(b) - odl(a); })[0], d = odl(daleka);
      var k = [krok('Czerwona linia to oś symetrii – działa jak lustro. Druga połowa ma być odbiciem tej niebieskiej.', sc({}))];
      k.push(krok('Ta kratka jest ' + d + ' ' + odm(d, 'kratkę', 'kratki', 'kratek') + ' od osi. Jej odbicie jest też ' + d + ' ' + odm(d, 'kratkę', 'kratki', 'kratek') + ' od osi, w tym samym ' + (sym.os === 'pion' ? 'rzędzie' : 'słupku') + ', tylko po drugiej stronie.',
        sc({ pokaz: [G.odbicie(sym, daleka)], strzalka: [daleka, G.odbicie(sym, daleka)] })));
      // połowa rzędów (słupków) zrobiona – resztę dziecko robi samo
      var pasy = [];
      sym.dane.forEach(function (i) { var p = sym.os === 'pion' ? Math.floor(i / sym.k) : i % sym.k; if (pasy.indexOf(p) < 0) pasy.push(p); });
      pasy.sort(function (a, b) { return a - b; });
      var pol = pasy.slice(0, Math.max(1, Math.floor(pasy.length / 2)));
      var pokaz = sym.dane.filter(function (i) { return pol.indexOf(sym.os === 'pion' ? Math.floor(i / sym.k) : i % sym.k) >= 0; }).map(function (i) { return G.odbicie(sym, i); });
      k.push(krok('Rób tak ' + (sym.os === 'pion' ? 'rząd po rzędzie' : 'słupek po słupku') + ': policz, ile kratek od osi jest każda niebieska kratka, i zamaluj tyle samo po drugiej stronie. Tu jest już kawałek – dokończ resztę.', sc({ pokaz: pokaz })));
      return { metoda: { id: 'tm-geo-symetria', nazwa: 'Odbicie w lustrze' }, kroki: k, zadanie: 'Dorysuj drugą połowę' };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'geometria', nazwa: 'Geometria', krotko: 'zadań z geometrii', ikona: '📐',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jak trudno?',
    drobny: 'Figury, boki i wierzchołki, linijka, obwód i symetria. Punkt za każde zadanie (pół – z podpowiedzią). Wynik i czas zapisują się w historii.',
    liczby: [6, 8, 10],   // karty po 2 w rzędzie (ekran i kartka) – zawsze pełne rzędy
    rodzaje: {
      'g-figury': { ikona: '🔷', nazwa: 'Jaka to figura?', opis: 'Koło, trójkąt, kwadrat, prostokąt.', opisFormularz: 'koło, trójkąt, kwadrat czy prostokąt? (trudne: ile trójkątów jest na obrazku?)' },
      'g-boki': { ikona: '🔺', nazwa: 'Boki i wierzchołki', opis: 'Wierzchołek to róg, bok to kreska od rogu do rogu.', opisFormularz: 'policz boki i wierzchołki figury' },
      'g-linijka': { ikona: '📏', nazwa: 'Mierzymy linijką', opis: 'Zero linijki przy początku odcinka.', opisFormularz: 'zmierz odcinek linijką, którą przesuwasz po ekranie' },
      'g-obwod': { ikona: '🔲', nazwa: 'Obwód', opis: 'Obwód to suma długości wszystkich boków.', opisFormularz: 'obwód prostokąta, kwadratu i trójkąta (klasa 3)' },
      'g-symetria': { ikona: '🦋', nazwa: 'Symetria', opis: 'Druga połowa jak odbicie w lustrze.', opisFormularz: 'dorysuj drugą połowę obrazka na kratkach' }
    },
    poziomy: {
      1: { nazwa: 'Proste', opis: 'figury stoją prosto, odcinki od zera, małe obrazki' },
      2: { nazwa: 'Średnie', opis: 'figury obrócone, linijka nie od zera, równe boki z kreskami' },
      3: { nazwa: 'Trudne 💪', opis: 'figury wklęsłe, dwa odcinki, bok z obwodu, duże obrazki' }
    },
    domyslne: { rodzaje: ['g-figury', 'g-boki', 'g-linijka', 'g-symetria'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    odswiez: odswiez, klik: klik, wskaznik: wskaznik,
    klucz: function (k, t) {
      if (t.rodzaj !== 'g-symetria') return;
      Array.prototype.forEach.call(k.querySelectorAll('.geo-kom'), function (kom) { kom.classList.toggle('geo-wyb', t.sym.cel.indexOf(+kom.dataset.i) >= 0); });
    },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      var o = t.pola[0].odp;
      if (t.rodzaj === 'g-figury') return t.liczenie ? String(o) : G.FIGURY[o];
      if (t.rodzaj === 'g-boki') return o + ' ' + odm(o, 'bok', 'boki', 'boków') + ', ' + o + ' ' + odm(o, 'wierzchołek', 'wierzchołki', 'wierzchołków');
      if (t.rodzaj === 'g-symetria') return 'zamaluj ' + t.sym.cel.length + ' ' + odm(t.sym.cel.length, 'kratkę', 'kratki', 'kratek');
      return o + ' cm';
    },
    instrukcja: function (lista) {
      var ma = function (r) { return lista.some(function (t) { return t.rodzaj === r; }); };
      return 'Wpisz liczbę w okienko' + (ma('g-figury') ? ' albo dotknij nazwy figury' : '') + '.' +
        (ma('g-linijka') ? ' Linijkę możesz przesuwać.' : '') + (ma('g-symetria') ? ' W symetrii dotykaj kratek – drugie dotknięcie zmazuje kratkę.' : '');
    },
    instrukcjaDruk: function (lista) {
      var ma = function (r) { return lista.some(function (t) { return t.rodzaj === r; }); };
      return 'Wpisz liczbę w okienko' + (ma('g-figury') ? ' albo zakreśl nazwę figury' : '') + '.' + (ma('g-symetria') ? ' W symetrii zamaluj kratki po drugiej stronie czerwonej linii.' : '');
    },
    cwiczyc: {
      'g-figury': 'licz rogi i porównuj boki: 3 rogi – trójkąt, 4 równe boki – kwadrat, 2 dłuższe i 2 krótsze – prostokąt.',
      'g-boki': 'stawiaj kropkę w każdym rogu i obchodź figurę dookoła – boków jest tyle co wierzchołków.',
      'g-linijka': 'sprawdzaj, przy której liczbie zaczyna się odcinek; długość = koniec − początek.',
      'g-obwod': 'dodawaj wszystkie boki – także te bez napisu (równe boki mają takie same kreski).',
      'g-symetria': 'licz kratki od czerwonej linii i zamaluj tyle samo po drugiej stronie.'
    }
  });

  window.Geometria = G;
})();
