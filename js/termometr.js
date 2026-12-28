/* termometr.js – temat „🌡️ Termometr” (klasy 2–3, prośba rodzica 15.12.2026). Rdzeń: tematy.js.
   Pierwsze zadania mówią o mrozie słowami („2 stopnie mrozu”, podpisy pod zerem niebieskie i bez minusa). Podstawa programowa
   z 2026 r. chce też odczytów ujemnych i liczenia w dół przez zero – to rodzaje tr-minus i tr-zero (28.12.2026): skala z polem
   s.minus ma podpisy −5, −10, a treść „−3 °C”. W środku programu temperatura zawsze jest liczbą ze znakiem (−3 = 3 stopnie mrozu).
   Okienka przyjmują tylko cyfry, więc temperaturę z minusem dziecko wybiera z trzech odpowiedzi albo ustawia słupkiem.
   Rodzaje zadań:
     tr-odczyt   – ile stopni pokazuje termometr (na poziomie 3 także: ciepła czy mrozu),
     tr-ustaw    – ustaw słupek (przeciąganie, dotknięcie kreski albo przyciski ▲ ▼),
     tr-mroz     – mróz czy ciepło: odczyt z wyborem „ciepła / mrozu” albo „który termometr pokazuje 3 stopnie mrozu?”,
     tr-porownaj – dwa termometry: gdzie (kiedy) cieplej i o ile stopni,
     tr-zmiana   – zmiana temperatury: „rano 5 stopni, w południe o 7 stopni cieplej”; na poziomie 3 przez zero
                   (liczone kreskami: do zera i od zera),
     tr-minus    – znak minus: odczytaj −3 °C, ustaw słupek na −6 °C, która temperatura jest najniższa / najwyższa,
     tr-zero     – licz w dół przez zero (2, 1, 0, −1, ?) i zmiany temperatury z wynikiem pod zerem, różnica przez zero.
   Poziomy: 1 skala co 1 (do 20 stopni), 2 skala co 2 (do 40 stopni), 3 mróz i ciepło (także przez zero).
   Rysunek termometru (TR.rys) służy kartom, podpowiedziom (scena „tm-termo”) i lekcjom (lekcje.js). */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var TR = {};

  var TUSZ = '#232a36', CZER = '#e53935', NIEB = '#2b59c3', ZIEL = '#2e7d4f', POM = '#ef7d17', POM_TXT = '#b35500';
  var XC = 80, X0 = 72, X1 = 88, W = 150, W_ZNAKI = 200, WASKI = 54;
  var LITERY = ['A', 'B', 'C'];

  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 15) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || TUSZ) + '"' + (o.obrys ? ' stroke="#fff" stroke-width="4" paint-order="stroke"' : '') +
      (o.rot ? ' transform="rotate(-90 ' + n1(x) + ' ' + n1(y) + ')"' : '') + ' font-family="Segoe UI, Arial, sans-serif">' + esc(s) + '</text>';
  }
  function odm(n, a, b, c) { return Odmiana.odm(n, a, b, c); }
  function stopni(n) { return odm(n, 'stopień', 'stopnie', 'stopni'); }
  function bylo(n) { return odm(n, 'był', 'były', 'było'); }
  // „3 stopnie mrozu”, „14 stopni ciepła” (zawszeZnak) albo „14 stopni”
  TR.slownie = function (v, zawszeZnak) { var n = Math.abs(v); return n + ' ' + stopni(n) + (v < 0 ? ' mrozu' : zawszeZnak ? ' ciepła' : ''); };
  // zapis ze znakiem minus: „−3 °C” (na ekranie i kartce) i „minus 3 stopnie” (na głos)
  TR.stC = function (v) { return (v < 0 ? '−' : '') + Math.abs(v) + '\u00a0°C'; };
  TR.glosC = function (v) { return (v < 0 ? 'minus ' : '') + Math.abs(v) + ' ' + stopni(Math.abs(v)); };
  TR.krotko = function (v, zawszeZnak) { var n = Math.abs(v); return n + '°' + (v < 0 ? ' mrozu' : zawszeZnak ? ' ciepła' : ''); };

  // ------------------------------------------------------------------ rysunek termometru (SVG)

  // o: { od, do, krok, co, t (temperatura; null – pusty słupek), pod (podpis nad termometrem), dt (wysokość kreski),
  //      znaki: [{ v, et, kol }] – trójkąty z prawej, skoki: [{ z, na, kol }] – łuki z lewej (krok po kroku),
  //      grupy: [{ z, na, et, kol }] – klamra z podpisem (ile razem), uchwyt, dotyk – do ustawiania słupka }
  TR.geo = function (o) {
    var ile = (o.do - o.od) / o.krok, dt = o.dt || Math.max(9, Math.min(13, 260 / ile));
    var top = 22 + (o.pod ? 22 : 0);
    var y = function (v) { return top + (o.do - v) / o.krok * dt; };
    var yb = y(o.od);
    return { ile: ile, dt: dt, top: top, y: y, yb: yb, kula: yb + 30, h: yb + 54 };
  };
  // Wysokość czubka słupka (null – pusty: tylko kulka i kawałek nad nią).
  TR.yCzubka = function (o, v) { var g = TR.geo(o); return v == null ? g.yb + 12 : g.y(v); };

  // Podpis znaku zaczyna się na 159 i ma ok. 8 jednostek na literę – długi („po południu”) poszerza rysunek, żeby się nie ucinał.
  function szerZnakow(znaki) {
    return Math.max.apply(null, znaki.map(function (z) { return 164 + String(z.et == null ? '' : z.et).length * 8; }));
  }
  TR.rys = function (o) {
    var g = TR.geo(o), Y = g.y, out = [], szer = o.znaki && o.znaki.length ? Math.max(W_ZNAKI, szerZnakow(o.znaki)) : W;
    var gora = Y(o.do) - 14;
    if (o.pod) out.push(txt(o.waski ? (WASKI + W) / 2 : XC, 18, o.pod, { size: o.waski && o.pod.length > 10 ? 13 : 15 }));
    // pasy: ciepło (pomarańczowy) i mróz (niebieski) – tylko gdy skala sięga pod zero
    if (o.od < 0) {
      if (!o.waski) {
        out.push(txt(12, (Y(o.do) + Y(0)) / 2, 'ciepło', { size: 12, fill: POM_TXT, rot: true }));
        out.push(txt(12, (Y(0) + g.yb) / 2, 'mróz', { size: 12, fill: NIEB, rot: true }));
      }
      out.push('<rect x="' + (X1 + 1) + '" y="' + n1(Y(o.do) - 6) + '" width="54" height="' + n1(Y(0) - Y(o.do) + 6) + '" rx="4" fill="#fff1e0"/>');
      out.push('<rect x="' + (X1 + 1) + '" y="' + n1(Y(0)) + '" width="54" height="' + n1(g.yb - Y(0) + 6) + '" rx="4" fill="#e3efff"/>');
    }
    // rurka i kulka
    out.push('<circle cx="' + XC + '" cy="' + n1(g.kula) + '" r="17" fill="#fff" stroke="' + TUSZ + '" stroke-width="2.5"/>');
    out.push('<rect x="' + X0 + '" y="' + n1(gora) + '" width="16" height="' + n1(g.kula - gora) + '" rx="8" fill="#fff" stroke="' + TUSZ + '" stroke-width="2.5"/>');
    out.push('<circle cx="' + XC + '" cy="' + n1(g.kula) + '" r="15.5" fill="#fff"/>');
    out.push('<circle cx="' + XC + '" cy="' + n1(g.kula) + '" r="12" fill="' + CZER + '"/>');
    var yc = TR.yCzubka(o, o.t);
    out.push('<rect class="tr-slupek" x="' + (XC - 4) + '" y="' + n1(yc) + '" width="8" height="' + n1(g.kula - yc) + '" fill="' + CZER + '"/>');
    // kreski i podpisy (pod zerem niebiesko; minus tylko przy o.minus – zadania „ze znakiem minus”)
    for (var k = 0; k <= g.ile; k++) {
      var v = o.od + k * o.krok, y = Y(v), pod = v % o.co === 0, zero = v === 0;
      out.push('<line x1="' + (X1 + 2) + '" y1="' + n1(y) + '" x2="' + (X1 + (pod ? 18 : 10)) + '" y2="' + n1(y) + '" stroke="' + (zero ? TUSZ : v < 0 ? NIEB : TUSZ) + '" stroke-width="' + (zero ? 3 : pod ? 2 : 1.3) + '"/>');
      if (pod) out.push(txt(X1 + (o.minus && v < 0 ? 20 : 23), y + 5, (o.minus && v < 0 ? '−' : '') + Math.abs(v), { size: zero ? 16 : 15, anchor: 'start', fill: v < 0 ? NIEB : TUSZ, waga: zero ? 800 : 700 }));
    }
    // skoki krok po kroku (łuki z lewej strony rurki)
    (o.skoki || []).forEach(function (s) {
      var ya = Y(s.z), yb = Y(s.na), xm = X0 - 4, kol = s.kol || POM;
      out.push('<path d="M' + xm + ' ' + n1(ya) + ' Q' + (xm - 12) + ' ' + n1((ya + yb) / 2) + ' ' + xm + ' ' + n1(yb) + '" fill="none" stroke="' + kol + '" stroke-width="2.2"/>');
      out.push('<circle cx="' + xm + '" cy="' + n1(yb) + '" r="2.6" fill="' + kol + '"/>');
    });
    // klamry z podpisem: ile stopni razem
    (o.grupy || []).forEach(function (s) {
      var ya = Y(s.z), yb = Y(s.na), x = 42, kol = s.kol || POM;
      out.push('<path d="M' + (x + 5) + ' ' + n1(ya) + ' H' + x + ' V' + n1(yb) + ' H' + (x + 5) + '" fill="none" stroke="' + kol + '" stroke-width="2"/>');
      if (s.et != null && s.et !== '') out.push(txt(x - 4, (ya + yb) / 2 + 5, s.et, { size: 14, anchor: 'end', fill: kol === POM ? POM_TXT : kol, obrys: true }));
    });
    // znaki z prawej (trójkąt wskazujący kreskę + krótki podpis)
    (o.znaki || []).forEach(function (z) {
      var y = Y(z.v), kol = z.kol || NIEB, x = 146;
      out.push('<path d="M' + x + ' ' + n1(y) + ' l10 -7 v14 Z" fill="' + kol + '"/>');
      out.push('<line x1="' + (X1 + 2) + '" y1="' + n1(y) + '" x2="' + x + '" y2="' + n1(y) + '" stroke="' + kol + '" stroke-width="1.5" stroke-dasharray="3 3"/>');
      if (z.et) out.push(txt(x + 13, y + 5, z.et, { size: 14, anchor: 'start', fill: kol, obrys: true }));
    });
    if (o.uchwyt) out.push('<circle class="tr-uchwyt" cx="' + XC + '" cy="' + n1(yc) + '" r="8" fill="#fff" stroke="' + CZER + '" stroke-width="3"/>');
    if (o.dotyk) out.push('<rect class="tr-dotyk" x="40" y="' + n1(gora - 10) + '" width="' + (szer - 40) + '" height="' + n1(g.yb - gora + 24) + '" fill="transparent"/>');
    // wąski: bez lewego marginesu (skoki, klamry, napisy „ciepło / mróz”) – na kartach z dwoma i trzema termometrami
    if (o.waski) return { svg: '<g transform="matrix(1 0 0 1 -' + WASKI + ' 0)">' + out.join('') + '</g>', w: szer - WASKI, h: n1(g.h) };
    return { svg: out.join(''), w: szer, h: n1(g.h) };
  };

  // Kilka termometrów obok siebie (przesunięcie macierzą, nie translate – lekcje przycinają sceny po translate).
  TR.kilka = function (lista, odstep) {
    odstep = odstep == null ? 8 : odstep;
    var x = 0, h = 0, out = [];
    lista.forEach(function (o) {
      var r = TR.rys(o);
      out.push(x ? '<g transform="matrix(1 0 0 1 ' + x + ' 0)">' + r.svg + '</g>' : r.svg);
      x += r.w + odstep;
      h = Math.max(h, r.h);
    });
    return { svg: out.join(''), w: x - odstep, h: h };
  };

  function owin(r, klasa, aria) {
    return '<svg class="tr-svg' + (klasa ? ' ' + klasa : '') + '" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" style="--tr-w:' + r.w + 'px" role="img" aria-label="' + esc(aria || 'termometr') + '">' + r.svg + '</svg>';
  }

  // Scena podpowiedzi i lekcji: { typ: 'tm-termo', lista: [o, …] } albo pojedynczy termometr (pola o wprost w scenie).
  // W oknie podpowiedzi scena ma 920 jednostek szerokości – termometr powiększamy, żeby był dobrze widoczny.
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-termo', function (s) {
    var r = s.lista ? TR.kilka(s.lista, 24) : TR.rys(s), sk = s.skala || 1.3;
    return { svg: '<g transform="scale(' + sk + ')">' + r.svg + '</g>', w: Math.round(r.w * sk), h: Math.round(r.h * sk) };
  });

  // ------------------------------------------------------------------ skale i temperatury

  var SKALE = {
    1: [{ od: 0, do: 20, krok: 1, co: 5 }, { od: -10, do: 10, krok: 1, co: 5 }],
    2: [{ od: 0, do: 40, krok: 2, co: 10 }, { od: -20, do: 20, krok: 2, co: 10 }],
    3: [{ od: -10, do: 20, krok: 1, co: 5 }, { od: -20, do: 30, krok: 2, co: 10 }]
  };
  TR.SKALE = SKALE;
  function skala(poz, mroz) {
    var s = poz >= 3 ? los(SKALE[3]) : SKALE[poz][mroz ? 1 : 0];
    return { od: s.od, do: s.do, krok: s.krok, co: s.co };
  }
  // Skala, na której podpisy pod zerem mają znak minus.
  function skalaMinus(poz) { var s = skala(poz, true); s.minus = true; return s; }
  // Temperatura na skali: wielokrotność kroku, bez zera i bez końców skali; znak 1 – ciepło, −1 – mróz, 0 – dowolnie.
  // Zwykle nie na podpisie (wtedy trzeba policzyć kreski).
  function temp(s, znak, o) {
    o = o || {};
    var mozl = [];
    for (var v = s.od + s.krok; v < s.do; v += s.krok) {
      if (v === 0 || (znak > 0 && v < 0) || (znak < 0 && v > 0)) continue;
      if ((o.min != null && v < o.min) || (o.max != null && v > o.max)) continue;
      mozl.push(v);
    }
    if (!mozl.length) return null;
    var bezPodp = mozl.filter(function (v) { return v % s.co !== 0; });
    return bezPodp.length && Util.random() < 0.8 ? los(bezPodp) : los(mozl);
  }
  function znakPoz(poz) { return poz >= 3 ? (Util.random() < 0.5 ? -1 : 1) : 1; }
  function wielokr(s, a, b) { var t = []; for (var v = a; v <= b; v += s.krok) if (v % s.krok === 0) t.push(v); return t; }

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }

  var PARY = [
    { a: 'rano', b: 'w południe', ka: 'rano', kb: 'poł.', pyt: 'Kiedy' },
    { a: 'w poniedziałek', b: 'we wtorek', ka: 'pon.', kb: 'wt.', pyt: 'Kiedy' },
    { a: 'w Zakopanem', b: 'w Gdańsku', ka: 'Zak.', kb: 'Gd.', pyt: 'Gdzie' },
    { a: 'w Krakowie', b: 'w Poznaniu', ka: 'Krak.', kb: 'Pozn.', pyt: 'Gdzie' }
  ];
  TR.PARY = PARY;

  var GEN = {
    'tr-odczyt': function (u) {
      var poz = u.poziom, s = skala(poz, poz >= 3), v = temp(s, znakPoz(poz)), zn = poz >= 3;
      return zadanie('tr-odczyt', 'to:' + s.od + ':' + s.krok + ':' + v, zn ? 'Ile stopni pokazuje termometr? Ciepła czy mrozu?' : 'Ile stopni pokazuje termometr?',
        'Ile stopni pokazuje termometr? Patrz na czubek czerwonego słupka.' + (zn ? ' Wybierz też: ciepła czy mrozu.' : ''),
        zn ? [{ odp: Math.abs(v) }, { odp: v < 0 ? 1 : 0 }] : [{ odp: v }], { s: s, v: v, znakowe: zn });
    },
    'tr-ustaw': function (u) {
      var poz = u.poziom, s = skala(poz, poz >= 3), v = temp(s, znakPoz(poz)), co = TR.slownie(v, poz >= 3);
      return zadanie('tr-ustaw', 'tu:' + s.od + ':' + s.krok + ':' + v, 'Pokaż na termometrze: ' + co + '.', 'Ustaw czerwony słupek termometru: ' + co + '.',
        [{ odp: v }], { s: s, v: v, polecenieDruk: 'Zamaluj słupek do: ' + co + '.' });
    },
    'tr-mroz': function (u) {
      var s = skala(u.poziom, true);
      if (Util.random() < 0.4) {
        var n = -temp(s, -1, { min: -(s.do - s.krok) }), L = Math.ceil(n / s.co) * s.co;
        if (L === n) L += s.co;
        var zla = [2 * L - n, n + 2 * s.krok, n - 2 * s.krok, n + s.co, n - s.co].filter(function (x) { return x > 0 && x !== n && x < -s.od && x % s.krok === 0; })[0];
        var wart = Util.tasuj([-n, n, -zla]);
        return zadanie('tr-mroz', 'tmk:' + s.od + ':' + n + ':' + zla, 'Który termometr pokazuje ' + TR.slownie(-n) + '?', 'Który termometr pokazuje ' + TR.slownie(-n) + '? Wybierz literę.',
          [{ odp: wart.indexOf(-n) }], { s: s, wariant: 'ktory', n: n, wart: wart });
      }
      var v = temp(s, Util.random() < 0.6 ? -1 : 1);
      return zadanie('tr-mroz', 'tmc:' + s.od + ':' + s.krok + ':' + v, 'Ile stopni pokazuje termometr? Ciepła czy mrozu?',
        'Ile stopni pokazuje termometr? Wpisz liczbę i wybierz: ciepła czy mrozu.',
        [{ odp: Math.abs(v) }, { odp: v < 0 ? 1 : 0 }], { s: s, wariant: 'czytaj', v: v, znakowe: true });
    },
    'tr-porownaj': function (u) {
      var poz = u.poziom, s = skala(poz, false), p = los(PARY), a, b;
      if (poz >= 3) s = skala(3);
      var r = Util.random();
      for (var proba = 0; proba < 100; proba++) {
        if (poz < 3 || r >= 0.7) { a = temp(s, 1); b = temp(s, 1); }
        else if (r < 0.4) { a = temp(s, -1); b = temp(s, 1); if (Util.random() < 0.5) { var x = a; a = b; b = x; } }
        else { a = temp(s, -1); b = temp(s, -1); }
        if (Math.abs(a - b) >= 2 * s.krok && Math.abs(a - b) <= 20) break;
      }
      var cieplej = a > b ? 0 : 1, roznica = Math.abs(a - b);
      return zadanie('tr-porownaj', 'tp:' + s.od + ':' + s.krok + ':' + a + ':' + b, p.pyt + ' było cieplej? O ile stopni?',
        p.pyt + ' było cieplej: ' + p.a + ' czy ' + p.b + '? O ile stopni?',
        [{ odp: cieplej }, { odp: roznica }], { s: s, a: a, b: b, para: p });
    },
    'tr-zmiana': function (u) {
      var poz = u.poziom, s, w, a, b, d, e, pol, mowa, odp, x;
      for (var proba = 0; proba < 100; proba++) {
        if (poz < 3) {
          s = skala(poz, false);
          w = los(['cieplej', 'zimniej', 'oile']);
          var G = Math.min(s.do, 34 + s.krok);   // zadania o pogodzie: najwyżej 34 stopnie, choć skala sięga 40
          // zmiany jak w prawdziwej pogodzie: najwyżej o 16 stopni
          if (w === 'cieplej') { a = temp(s, 1, { max: G - 3 * s.krok }); d = los(wielokr(s, 2 * s.krok, Math.min(16, G - s.krok - a))); e = a + d; }
          else if (w === 'zimniej') { a = temp(s, 1, { min: 3 * s.krok, max: G - s.krok }); d = los(wielokr(s, 2 * s.krok, Math.min(16, a - s.krok))); e = a - d; }
          else { a = temp(s, 1, { max: G - 3 * s.krok }); e = temp(s, 1, { min: a + 2 * s.krok, max: Math.min(a + 16, G - s.krok) }); d = e - a; }
        } else {
          s = skala(3);
          w = los(['cieplej0', 'zimniej0', 'oile0']);
          // przez zero: mróz do 10 stopni, ciepło do 12 stopni (jak zimą albo wczesną wiosną)
          if (w === 'zimniej0') { a = temp(s, 1, { max: 12 }); e = temp(s, -1, { min: -10 }); } else { a = temp(s, -1, { min: -10 }); e = temp(s, 1, { max: 12 }); }
          d = Math.abs(e - a);
        }
        if (a != null && e != null && d >= 2 * s.krok && e !== 0) break;
      }
      var A = Math.abs(a), E = Math.abs(e);
      if (w === 'cieplej') {
        pol = 'Rano termometr pokazywał ' + TR.slownie(a) + '. Do południa ociepliło się o ' + TR.slownie(d) + '. Ile stopni było w południe?';
        odp = e; x = { start: 'rano' };
      } else if (w === 'zimniej') {
        pol = 'Po południu ' + bylo(A) + ' ' + TR.slownie(a) + '. Wieczorem ochłodziło się o ' + TR.slownie(d) + '. Ile stopni było wieczorem?';
        odp = e; x = { start: 'po poł.' };
      } else if (w === 'oile') {
        pol = 'Rano ' + bylo(A) + ' ' + TR.slownie(a) + ', a w południe ' + TR.slownie(e) + '. O ile stopni się ociepliło?';
        odp = d; x = { start: 'rano', koniec: 'poł.' };
      } else if (w === 'cieplej0') {
        pol = 'Rano ' + bylo(A) + ' ' + TR.slownie(a) + '. Do południa ociepliło się o ' + TR.slownie(d) + '. Ile stopni ciepła było w południe?';
        odp = E; x = { start: 'rano', dopisek: 'ciepła' };
      } else if (w === 'zimniej0') {
        pol = 'Wieczorem ' + bylo(A) + ' ' + TR.slownie(a, true) + '. W nocy ochłodziło się o ' + TR.slownie(d) + '. Ile stopni mrozu było w nocy?';
        odp = E; x = { start: 'wiecz.', dopisek: 'mrozu' };
      } else {
        pol = 'Rano ' + bylo(A) + ' ' + TR.slownie(a) + ', a w południe ' + TR.slownie(e, true) + '. O ile stopni się ociepliło?';
        odp = d; x = { start: 'rano', koniec: 'poł.' };
      }
      mowa = pol;
      x.s = s; x.wariant = w; x.a = a; x.e = e; x.d = d;
      return zadanie('tr-zmiana', 'tz:' + w + ':' + s.od + ':' + s.krok + ':' + a + ':' + e, pol, mowa, [{ odp: odp }], x);
    }
  };

  // Trzy odpowiedzi do wyboru: dobra + typowe błędy (pierwsze różne z listy), wymieszane.
  function trzy(dobra, zle) {
    var w = [dobra];
    zle.forEach(function (x) { if (w.length < 3 && w.indexOf(x) < 0) w.push(x); });
    return Util.tasuj(w);
  }
  function zWyborem(rodzaj, klucz, polecenie, mowa, wart, dobra, x) {
    x.wart = wart;
    return zadanie(rodzaj, klucz, polecenie, mowa, [{ odp: wart.indexOf(dobra) }], x);
  }

  // Znak minus: −3 °C to 3 stopnie mrozu. Odczyt, ustawianie słupka, która temperatura jest najniższa.
  GEN['tr-minus'] = function (u) {
    var poz = u.poziom, s = skalaMinus(poz), r = Util.random(), v = temp(s, Util.random() < 0.75 ? -1 : 1);
    if (r < (poz === 1 ? 0.35 : 0.3)) {
      return zadanie('tr-minus', 'tnu:' + s.od + ':' + s.krok + ':' + v, 'Pokaż na termometrze: ' + TR.stC(v) + '.', 'Ustaw czerwony słupek termometru: ' + TR.glosC(v) + '.',
        [{ odp: v }], { s: s, v: v, wariant: 'ustaw', polecenieDruk: 'Zamaluj słupek do: ' + TR.stC(v) + '.' });
    }
    if (poz === 1 || r < 0.65) {
      // błędy: brak minusa, liczenie pod zerem w złą stronę, pomyłka o kreski
      var n = Math.abs(v), zn = v < 0 ? -1 : 1, L = Math.ceil(n / s.co) * s.co;
      var bl = [2 * L - n, n + 2 * s.krok, n - 2 * s.krok, n + s.co].filter(function (x) { return x > 0 && x !== n && x < (zn < 0 ? -s.od : s.do); }).map(function (x) { return zn * x; });
      return zWyborem('tr-minus', 'tnc:' + s.od + ':' + s.krok + ':' + v, 'Jaką temperaturę pokazuje termometr?', 'Jaką temperaturę pokazuje termometr? Sprawdź, czy czubek jest nad zerem, czy pod zerem.',
        trzy(v, [-v].concat(bl)), v, { s: s, v: v, wariant: 'czytaj' });
    }
    // najniższa albo najwyższa: zawsze co najmniej dwie temperatury pod zerem
    var a = temp(s, -1), b, c, proba = 0;
    do { b = temp(s, -1); c = temp(s, Util.random() < 0.6 ? 1 : -1); proba++; } while (proba < 200 && (Math.abs(a - b) < 2 * s.krok || Math.abs(a - c) < 2 * s.krok || Math.abs(b - c) < 2 * s.krok));
    var naj = Util.random() < 0.65, t = Util.tasuj([a, b, c]), dobra = naj ? Math.min(a, b, c) : Math.max(a, b, c);
    return zWyborem('tr-minus', 'tnn:' + (naj ? 'z' : 'c') + ':' + [a, b, c].sort(function (x, y) { return x - y; }).join(':'), naj ? 'Która temperatura jest najniższa? Wtedy jest najzimniej.' : 'Która temperatura jest najwyższa? Wtedy jest najcieplej.',
      (naj ? 'Która temperatura jest najniższa: ' : 'Która temperatura jest najwyższa: ') + t.map(TR.glosC).join(', ').replace(/, ([^,]*)$/, ' czy $1') + '?',
      t, dobra, { s: s, wariant: 'naj', naj: naj ? -1 : 1 });
  };

  // Liczenie w dół pod zero i zmiany temperatury ze znakiem minus.
  GEN['tr-zero'] = function (u) {
    var poz = u.poziom, s = skalaMinus(poz), k = s.krok, w = poz === 1 ? 'dalej' : los(poz === 2 ? ['dalej', 'spadek', 'wzrost', 'roznica'] : ['spadek', 'wzrost', 'roznica', 'roznica']), a, e, d;
    if (w === 'dalej') {
      var dol = Util.random() < 0.7, ciag = [];
      a = dol ? los([1, 2, 3]) * k : -los([4, 5, 6, 7]) * k;
      for (var j = 0; j < 4; j++) ciag.push(a + (dol ? -j : j) * k);
      var ost = ciag[3];
      e = ost + (dol ? -k : k);
      return zWyborem('tr-zero', 'tzd:' + k + ':' + ciag[0] + ':' + e, 'Co godzinę jest o ' + TR.slownie(k) + (dol ? ' zimniej' : ' cieplej') + '. Jaka temperatura będzie następna?',
        'Co godzinę jest o ' + TR.slownie(k) + (dol ? ' zimniej: ' : ' cieplej: ') + ciag.map(TR.glosC).join(', ') + '. Jaka temperatura będzie następna?',
        trzy(e, [ost + (dol ? k : -k), -e, e + (dol ? -k : k)].filter(function (x) { return x > s.od && x < s.do; })), e, { s: s, wariant: w, ciag: ciag, dol: dol, a: ost, e: e, d: k });
    }
    var przezZero = w === 'roznica' ? (poz < 3 || Util.random() < 0.7) : w === 'spadek' || Util.random() < 0.6;
    for (var proba = 0; proba < 200; proba++) {
      if (w === 'spadek') { a = temp(s, 1, { max: 12 }); e = temp(s, -1, { min: -10 }); }
      else if (przezZero) { a = temp(s, -1, { min: -10 }); e = temp(s, 1, { max: 12 }); }
      else { a = temp(s, -1); e = temp(s, -1); if (a > e) { d = a; a = e; e = d; } }   // oba pod zerem, ociepla się
      d = Math.abs(e - a);
      if (d >= 2 * k && d <= 20 && a !== -e) break;
    }
    if (w === 'roznica') {
      var pol = 'Rano termometr pokazywał ' + TR.stC(a) + ', a w południe ' + TR.stC(e) + '. O ile stopni się ociepliło?';
      return zadanie('tr-zero', 'tzr:' + s.krok + ':' + a + ':' + e, pol, 'Rano termometr pokazywał ' + TR.glosC(a) + ', a w południe ' + TR.glosC(e) + '. O ile stopni się ociepliło?', [{ odp: d }],
        { s: s, wariant: w, a: a, e: e, d: d, start: 'rano', koniec: 'poł.' });
    }
    var sp = w === 'spadek';
    var tr = function (f) {
      return sp ? 'Wieczorem termometr pokazywał ' + f(a) + '. W nocy ochłodziło się o ' + TR.slownie(d) + '. Jaka temperatura była w nocy?'
        : 'Rano termometr pokazywał ' + f(a) + '. Do południa ociepliło się o ' + TR.slownie(d) + '. Jaka temperatura była w południe?';
    };
    // błędy: zgubiony minus, krok w złą stronę, dodane liczby bez patrzenia na zero
    return zWyborem('tr-zero', 'tz' + w.charAt(0) + ':' + s.krok + ':' + a + ':' + e, tr(TR.stC), tr(TR.glosC),
      trzy(e, [-e, sp ? a + d : a - d, Math.abs(a) + d, e + 2 * k]), e, { s: s, wariant: w, a: a, e: e, d: d, start: sp ? 'wiecz.' : 'rano' });
  };
  TR.GEN = GEN;

  // ------------------------------------------------------------------ karty

  function sc(t, o) { var x = { od: t.s.od, do: t.s.do, krok: t.s.krok, co: t.s.co }; if (t.s.minus) x.minus = true; for (var k in o) x[k] = o[k]; return x; }
  TR.scena = sc;
  function rysEl(r, klasa, aria) { return el('div', { class: 'tr-rys', html: owin(r, klasa, aria) }); }
  function wiersz(dz, kl) { return el('div', { class: 'tr-odp' + (kl ? ' ' + kl : '') }, dz); }
  function st(tekst) { return el('span', { class: 'tr-st', text: tekst || '°' }); }
  function ciepMroz(t, i, j) { return T.opcje(t, i, j, ['ciepła', 'mrozu'], 'tr-opcje'); }
  function odczyt(t, i, k) {
    k.appendChild(rysEl(TR.rys(sc(t, { t: t.v })), 'tr-svg-1', 'termometr'));
    k.appendChild(wiersz([T.pole(t, i, 0, { dl: 2, aria: 'stopnie' }), st()]));
    if (t.znakowe) k.appendChild(ciepMroz(t, i, 1));
  }

  var KARTY = {
    'tr-odczyt': odczyt,
    'tr-ustaw': function (t, i, k) {
      k.appendChild(rysEl(TR.rys(sc(t, { t: null, uchwyt: true, dotyk: true })), 'tr-svg-1 tr-klik', 'termometr – przeciągnij czerwony słupek'));
      k.appendChild(el('div', { class: 'tr-kroki tm-ekran' }, [
        el('span', { class: 'btn btn-maly tr-krok', role: 'button', tabindex: '0', 'data-tm-klik': '1', 'data-krok': '-1', 'aria-label': 'słupek niżej', text: '▼' }),
        el('span', { class: 'tr-krok-info', text: 'przeciągnij słupek' }),
        el('span', { class: 'btn btn-maly tr-krok', role: 'button', tabindex: '0', 'data-tm-klik': '1', 'data-krok': '1', 'aria-label': 'słupek wyżej', text: '▲' })
      ]));
    },
    'tr-mroz': function (t, i, k) {
      if (t.wariant !== 'ktory') { odczyt(t, i, k); return; }
      k.appendChild(rysEl(TR.kilka(t.wart.map(function (v, j) { return sc(t, { t: v, pod: LITERY[j], waski: true }); }), 4), 'tr-svg-3', 'trzy termometry: A, B i C'));
      k.appendChild(T.opcje(t, i, 0, LITERY, 'tr-opcje tr-opcje-3'));
    },
    'tr-porownaj': function (t, i, k) {
      k.appendChild(rysEl(TR.kilka([sc(t, { t: t.a, pod: t.para.a, waski: true }), sc(t, { t: t.b, pod: t.para.b, waski: true })], 14), 'tr-svg-2', 'dwa termometry'));
      k.appendChild(T.opcje(t, i, 0, [t.para.a, t.para.b], 'tr-opcje'));
      k.appendChild(wiersz([st('o'), T.pole(t, i, 1, { dl: 2, aria: 'o ile stopni' }), st()]));
    },
    'tr-zmiana': function (t, i, k) {
      var zn = [{ v: t.a, et: t.start, kol: NIEB }];
      if (t.koniec) zn.push({ v: t.e, et: t.koniec, kol: ZIEL });
      k.appendChild(rysEl(TR.rys(sc(t, { t: t.a, znaki: zn })), 'tr-svg-1 tr-svg-znaki', 'termometr'));
      var dz = [T.pole(t, i, 0, { dl: 2, aria: 'stopnie' }), st()];
      if (t.wariant === 'oile' || t.wariant === 'oile0') dz.unshift(st('o'));
      if (t.dopisek) dz.push(st(t.dopisek));
      k.appendChild(wiersz(dz));
    }
  };
  // słupek ustawia dziecko (tr-ustaw i „Pokaż: −6 °C”)
  function ustawiany(t) { return t.rodzaj === 'tr-ustaw' || t.wariant === 'ustaw'; }
  function opcjeC(t, i) { return T.opcje(t, i, 0, t.wart.map(TR.stC), 'tr-opcje tr-opcje-3 tr-opcje-c'); }
  KARTY['tr-minus'] = function (t, i, k) {
    if (t.wariant === 'ustaw') { KARTY['tr-ustaw'](t, i, k); return; }
    k.appendChild(rysEl(TR.rys(sc(t, { t: t.wariant === 'czytaj' ? t.v : null })), 'tr-svg-1', t.wariant === 'czytaj' ? 'termometr' : 'termometr bez słupka – do pomocy'));
    k.appendChild(opcjeC(t, i));
  };
  KARTY['tr-zero'] = function (t, i, k) {
    if (t.wariant === 'dalej') {
      k.appendChild(el('div', { class: 'tr-ciag' }, t.ciag.map(function (v) { return el('span', { text: TR.stC(v).replace(/\u00a0°C/, '°') }); }).concat([el('span', { class: 'tr-ciag-nast', text: '?' })])));
      k.appendChild(rysEl(TR.rys(sc(t, { t: t.a })), 'tr-svg-1', 'termometr'));
      k.appendChild(opcjeC(t, i));
      return;
    }
    var zn = [{ v: t.a, et: t.start, kol: NIEB }];
    if (t.koniec) zn.push({ v: t.e, et: t.koniec, kol: ZIEL });
    k.appendChild(rysEl(TR.rys(sc(t, { t: t.a, znaki: zn })), 'tr-svg-1 tr-svg-znaki', 'termometr'));
    if (t.wariant === 'roznica') k.appendChild(wiersz([st('o'), T.pole(t, i, 0, { dl: 2, aria: 'o ile stopni' }), st()]));
    else k.appendChild(opcjeC(t, i));
  };

  // ------------------------------------------------------------------ ustawianie słupka

  TR.wartoscZY = function (t, y) {
    var g = TR.geo(t.s), v = t.s.do - (y - g.top) / g.dt * t.s.krok;
    v = t.s.od + Math.round((v - t.s.od) / t.s.krok) * t.s.krok;
    return Math.max(t.s.od, Math.min(t.s.do, v));
  };
  function ustawSlupek(k, t, v) {
    var svg = k.querySelector('.tr-klik');
    if (!svg) return;
    var g = TR.geo(t.s), yc = TR.yCzubka(t.s, v), sl = svg.querySelector('.tr-slupek'), u = svg.querySelector('.tr-uchwyt');
    if (sl) { sl.setAttribute('y', n1(yc)); sl.setAttribute('height', n1(g.kula - yc)); }
    if (u) u.setAttribute('cy', n1(yc));
    svg.classList.toggle('tr-nieruszone', v == null);
  }
  TR.ustawSlupek = ustawSlupek;

  function odswiez(k, t) {
    if (!ustawiany(t)) return;
    var p = t.pola[0], gotowe = !!(p.dobre || t.rozwiazane);
    ustawSlupek(k, t, gotowe ? p.odp : p.w);
    k.classList.toggle('tr-gotowe', gotowe);
    var svg = k.querySelector('.tr-klik');
    if (svg) svg.classList.toggle('tr-zle', !!p.zle);
  }

  function zapisz(t, k, v) {
    if (window.App && App.sesja) Session.ustawPole(App.sesja, +k.dataset.nr, 0, v);
    else t.pola[0].w = v;
  }

  // Przyciski ▲ ▼ (myszą, palcem i z klawiatury).
  function klik(e, t, k) {
    var kr = e.target.closest && e.target.closest('[data-krok]');
    if (!kr || !ustawiany(t) || t.pola[0].dobre) return;
    var p = t.pola[0], d = +kr.dataset.krok * t.s.krok;
    var v = p.w != null ? p.w + d : d > 0 ? t.s.od + t.s.krok : t.s.od;
    zapisz(t, k, Math.max(t.s.od, Math.min(t.s.do, v)));
    if (window.Sounds && Sounds.klik) Sounds.klik();
    T.poZmianie();
  }

  // Punkt ekranu → współrzędne rysunku (viewBox).
  function yRysunku(svg, e) {
    if (svg.createSVGPoint && svg.getScreenCTM && svg.getScreenCTM()) {
      var pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse()).y;
    }
    var r = svg.getBoundingClientRect(), h = +svg.getAttribute('height');
    return (e.clientY - r.top) * h / (r.height || h);
  }

  // Przeciąganie słupka (mysz, palec, rysik) albo dotknięcie kreski.
  function wskaznik(e, t, k) {
    var svg = e.target.closest && e.target.closest('.tr-klik');
    if (!svg || !ustawiany(t) || t.pola[0].dobre || (e.button != null && e.button > 0)) return;
    e.preventDefault();
    var ost = t.pola[0].w;
    function ruch(ev) {
      var v = TR.wartoscZY(t, yRysunku(svg, ev));
      if (v === ost) return;
      ost = v;
      zapisz(t, k, v);
      ustawSlupek(k, t, v);
    }
    function koniec() {
      svg.removeEventListener('pointermove', ruch);
      svg.removeEventListener('pointerup', koniec);
      svg.removeEventListener('pointercancel', koniec);
      svg.classList.remove('tr-ciagnie');
      if (window.Sounds && Sounds.klik) Sounds.klik();
      T.poZmianie();
    }
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* starsza przeglądarka */ }
    svg.classList.add('tr-ciagnie');
    svg.addEventListener('pointermove', ruch);
    svg.addEventListener('pointerup', koniec);
    svg.addEventListener('pointercancel', koniec);
    ruch(e);
  }

  // ------------------------------------------------------------------ podpowiedzi

  var krok = T.krok;
  function rysT(t, o) { var s = sc(t, o); s.typ = 'tm-termo'; return s; }
  function lista(t, l) { return { typ: 'tm-termo', lista: l.map(function (o) { return sc(t, o); }), skala: 1.2 }; }
  // skoki co jedną kreskę od z do na
  function skokiOd(s, z, na, kol) {
    var out = [], kr = na > z ? s.krok : -s.krok;
    for (var v = z; v !== na; v += kr) out.push({ z: v, na: v + kr, kol: kol });
    return out;
  }
  // wartości mijane po drodze (bez ostatniej – ta jest odpowiedzią)
  function pd(s, v) { return (s.minus && v < 0 ? '−' : '') + Math.abs(v); }   // podpis kreski: „5” albo „−5”
  function mijane(s, z, na) {
    var t = [], kr = na > z ? s.krok : -s.krok;
    for (var v = z + kr; v !== na; v += kr) t.push(pd(s, v));
    return t.length > 5 ? t.slice(0, 4).join(', ') + '…' : t.join(', ') + (t.length ? '…' : '');
  }
  // najbliższy podpis (podpisy co s.co)
  function podpisBlisko(s, v) {
    var d = Math.floor(v / s.co) * s.co, g = d + s.co;
    if (g > s.do) return d;
    if (d < s.od) return g;
    return v - d <= g - v ? d : g;
  }
  TR.podpisBlisko = podpisBlisko;
  function jednaKreska(s) { return 'jedna kreska to ' + s.krok + ' ' + stopni(s.krok); }

  // Krok „co ile są kreski” – pokazany na odcinku między dwoma podpisami w pobliżu wartości v.
  function krokSkali(t, v, wstep) {
    var s = t.s, B = Math.floor(v / s.co) * s.co;
    if (B + s.co > s.do) B -= s.co;
    var tekst = (wstep || '') + 'Najpierw sprawdź, co ile są kreski. Od ' + pd(s, B) + ' do ' + pd(s, B + s.co) + ' jest ' + (s.co / s.krok) + ' odstępów, a to ' + s.co + ' stopni. ' +
      (s.krok === 1 ? 'Więc jedna kreska to 1 stopień.' : 'Więc jedna kreska to 2 stopnie, a nie 1! Licz stopnie, nie kreski.');
    return krok(tekst, rysT(t, { t: null, skoki: skokiOd(s, B, B + s.co, POM), grupy: [{ z: B, na: B + s.co, et: s.co + '°' }] }), [s.co + ' : ' + (s.co / s.krok) + ' = ' + s.krok]);
  }

  // Liczenie od najbliższego podpisu do temperatury v. Zwraca krok podpowiedzi.
  function krokLiczenia(t, v, o) {
    o = o || {};
    var s = t.s, L = podpisBlisko(s, v), ile = Math.abs(v - L) / s.krok, w, zapis;
    if (v === L) {
      return krok('Czubek jest dokładnie przy podpisie ' + pd(s, L) + (v < 0 ? ' – pod zerem, więc to mróz.' : '.'), rysT(t, { t: o.slupek === false ? null : v, znaki: [{ v: v, et: o.et || '?' }] }), [o.zapisWynik || '?']);
    }
    var wGore = v > L, jedna = ile === 1;
    if (v > 0) {
      w = 'Najbliższy podpis to ' + Math.abs(L) + '. ' + (jedna ? 'Czubek jest tylko jedną kreskę ' + (wGore ? 'wyżej' : 'niżej') + ' – a jedna kreska to ' + s.krok + ' ' + stopni(s.krok) + '.' :
        'Od niego liczymy kreski w ' + (wGore ? 'górę' : 'dół') + ', za każdym razem o ' + s.krok + ': ' + mijane(s, L, v) + ' – aż do czubka.');
      zapis = Math.abs(L) + (wGore ? ' + ' : ' − ') + Math.abs(v - L) + ' = ?';
    } else {
      // mróz: w dół – coraz zimniej (dodajemy), w górę – w stronę zera (odejmujemy)
      w = 'Najbliższy podpis to ' + pd(s, L) + (L === 0 ? ' – samo zero' : ' – pod zerem') + '. ' + (jedna ? 'Czubek jest jedną kreskę ' + (wGore ? 'wyżej, w stronę zera' : 'niżej') + ', a kreska to ' + s.krok + ' ' + stopni(s.krok) + '. ' :
        'Od niego liczymy kreski w ' + (wGore ? 'górę, w stronę zera' : 'dół') + ', za każdym razem o ' + s.krok + ': ' + mijane(s, L, v) + ' ') +
        (wGore ? 'W górę jest cieplej, więc stopni mrozu ubywa.' : 'W dół jest coraz zimniej, więc stopni mrozu przybywa.');
      zapis = Math.abs(L) + (wGore ? ' − ' : ' + ') + Math.abs(v - L) + ' = ?';
      if (s.minus) w += ' Tak policzysz liczbę po minusie.';
    }
    return krok(w, rysT(t, { t: o.slupek === false ? null : v, skoki: skokiOd(s, L, v), grupy: [{ z: L, na: v, et: Math.abs(v - L) + '°' }], znaki: [{ v: v, et: o.et || '?' }] }), [zapis]);
  }

  function podpOdczyt(t, v, znakowe) {
    var k = [krokSkali(t, v)];
    k.push(krok('Teraz patrz na CZUBEK czerwonego słupka – to on pokazuje temperaturę. Nie patrz na kulkę na dole.', rysT(t, { t: v, znaki: [{ v: v, et: 'czubek' }] })));
    if (v < 0) {
      k.push(krok('Czubek jest POD zerem, na niebieskim polu – to mróz. Pod zerem podpisy rosną w dół: 0, ' + t.s.co + ', ' + 2 * t.s.co + '… Im niżej, tym zimniej. Częsty błąd: liczyć pod zerem od dołu w górę jak przy cieple.',
        rysT(t, { t: v, znaki: [{ v: 0, et: 'zero', kol: ZIEL }, { v: v, et: '?' }] })));
    } else if (znakowe) {
      k.push(krok('Czubek jest NAD zerem – to ciepło.', rysT(t, { t: v, znaki: [{ v: 0, et: 'zero', kol: ZIEL }, { v: v, et: '?' }] })));
    }
    var kl = krokLiczenia(t, v);
    k.push(kl);
    k.push(krok('Wpisz liczbę stopni, którą pokazuje czubek słupka' + (znakowe ? ', i wybierz: „ciepła” – czubek nad zerem, „mrozu” – czubek pod zerem.' : '.'), rysT(t, { t: v, znaki: [{ v: v, et: '?' }] }), kl.zapis));
    return k;
  }

  var PODP = {
    'tr-odczyt': function (t) {
      return { metoda: { id: 'tr-odczyt', nazwa: 'Jak odczytać termometr' }, kroki: podpOdczyt(t, t.v, t.znakowe), zadanie: 'Termometr pokazuje ? stopni' };
    },
    'tr-ustaw': function (t) {
      var v = t.v, s = t.s, co = TR.slownie(v, s.od < 0);
      var k = [krokSkali(t, v, 'Mamy pokazać ' + co + '. ' + (v < 0 ? 'To mróz – czubek ma być POD zerem. ' : s.od < 0 ? 'To ciepło – czubek ma być NAD zerem. ' : ''))];
      var L = podpisBlisko(s, v);
      if (L === v) k.push(krok('Liczba ' + pd(s, v) + ' jest podpisana na termometrze. Czubek ma stanąć dokładnie przy niej.', rysT(t, { t: null, znaki: [{ v: v, et: 'tu' }] })));
      else k.push(krok('Szukamy kreski: najbliższy podpis to ' + pd(s, L) + ', a od niego ' + Math.abs(v - L) / s.krok + ' ' + odm(Math.abs(v - L) / s.krok, 'kreska', 'kreski', 'kresek') + ' w ' + (v > L ? 'górę' : 'dół') + '.',
        rysT(t, { t: null, skoki: skokiOd(s, L, v), grupy: [{ z: L, na: v, et: Math.abs(v - L) + '°' }], znaki: [{ v: v, et: 'tu' }] }), [Math.abs(L) + (v > L === v > 0 ? ' + ' : ' − ') + Math.abs(v - L) + ' = ' + Math.abs(v)].concat(s.minus && v < 0 ? ['pod zerem: ' + TR.stC(v)] : [])));
      k.push(krok('Teraz przeciągnij czubek słupka do tej kreski – palcem albo myszką. Możesz też dotknąć kreski albo użyć przycisków ▲ ▼ pod termometrem.', rysT(t, { t: v, znaki: [{ v: v, et: 'tu' }] })));
      return { metoda: { id: 'tr-ustaw', nazwa: 'Jak ustawić słupek termometru' }, kroki: k, zadanie: 'Pokaż: ' + co };
    },
    'tr-mroz': function (t) {
      if (t.wariant !== 'ktory') return { metoda: { id: 'tr-mroz', nazwa: 'Mróz czy ciepło?' }, kroki: podpOdczyt(t, t.v, true), zadanie: 'Ile stopni? Ciepła czy mrozu?' };
      var n = t.n, s = t.s, iC = t.wart.indexOf(n), co = TR.slownie(-n);
      var k = [krok('Zero to granica. Nad zerem jest ciepło, pod zerem – mróz. „' + co + '” znaczy: czubek słupka jest ' + n + ' ' + stopni(n) + ' POD zerem.',
        lista(t, t.wart.map(function (v, j) { return { t: v, pod: LITERY[j], znaki: [{ v: 0, et: '0', kol: ZIEL }] }; })))];
      k.push(krok('Termometr ' + LITERY[iC] + ' pokazuje ' + n + ' ' + stopni(n) + ' CIEPŁA – czubek jest nad zerem. To częsty błąd: ta sama liczba, ale po drugiej stronie zera!',
        lista(t, [{ t: n, pod: LITERY[iC], znaki: [{ v: 0, et: 'zero', kol: ZIEL }] }])));
      var L = podpisBlisko(s, -n);
      k.push(krok('Gdzie jest ' + co + '? Najbliższy podpis pod zerem to ' + Math.abs(L) + '. ' + (L === -n ? 'Czubek ma być dokładnie przy nim.' : 'Od niego ' + Math.abs(-n - L) / s.krok + ' ' + odm(Math.abs(-n - L) / s.krok, 'kreska', 'kreski', 'kresek') + ' w ' + (-n > L ? 'górę, w stronę zera.' : 'dół.')) + ' Który termometr ma czubek dokładnie w tym miejscu?',
        rysT(t, { t: null, skoki: L === -n ? [] : skokiOd(s, L, -n), znaki: [{ v: -n, et: 'tu' }] })));
      return { metoda: { id: 'tr-mroz-ktory', nazwa: 'Mróz – pod zerem' }, kroki: k, zadanie: 'Który termometr: ' + co + '?' };
    },
    'tr-porownaj': function (t) {
      var a = t.a, b = t.b, s = t.s, p = t.para, hi = Math.max(a, b), lo = Math.min(a, b), k = [], zapis;
      var tekst1 = 'Cieplej jest tam, gdzie czerwony słupek sięga WYŻEJ.';
      if (hi < 0) tekst1 += ' Uwaga, przy mrozie łatwo się pomylić: ' + TR.slownie(hi) + ' to CIEPLEJ niż ' + TR.slownie(lo) + ', bo czubek jest bliżej zera.';
      k.push(krok(tekst1, lista(t, [{ t: a, pod: p.a }, { t: b, pod: p.b }])));
      var zn = [{ v: a, et: p.ka, kol: a === hi ? CZER : NIEB }, { v: b, et: p.kb, kol: b === hi ? CZER : NIEB }];
      k.push(krok('O ile stopni? Zaznaczmy oba czubki na jednym termometrze i policzmy kreski od niższego do wyższego.' + (s.krok === 2 ? ' Pamiętaj: jedna kreska to 2 stopnie.' : ''),
        rysT(t, { t: null, znaki: zn })));
      if (lo < 0 && hi > 0) {
        zapis = Math.abs(lo) + ' + ' + hi + ' = ?';
        k.push(krok('Tu przechodzimy przez zero, więc liczymy w dwóch częściach: od ' + TR.slownie(lo) + ' do zera to ' + Math.abs(lo) + ' ' + stopni(Math.abs(lo)) + ', a od zera do ' + hi + ' – ' + hi + ' ' + stopni(hi) + '. Dodajemy! Częsty błąd: odjąć mniejszą liczbę od większej.',
          rysT(t, { t: null, znaki: zn, skoki: skokiOd(s, lo, hi), grupy: [{ z: lo, na: 0, et: String(Math.abs(lo)), kol: NIEB }, { z: 0, na: hi, et: String(hi), kol: POM }] }), [zapis]));
      } else {
        zapis = hi > 0 ? hi + ' − ' + lo + ' = ?' : Math.abs(lo) + ' − ' + Math.abs(hi) + ' = ?';
        k.push(krok('Liczymy kreski od ' + Math.abs(lo) + ' do ' + Math.abs(hi) + (s.krok === 2 ? ', po 2 stopnie' : '') + ': ' + mijane(s, lo, hi) + (hi < 0 ? ' Pod zerem w górę – coraz bliżej zera, więc odejmujemy.' : ''),
          rysT(t, { t: null, znaki: zn, skoki: skokiOd(s, lo, hi), grupy: [{ z: lo, na: hi, et: '?' }] }), [zapis]));
      }
      k.push(krok('Wybierz, ' + p.pyt.toLowerCase() + ' było cieplej, i wpisz, o ile stopni.', lista(t, [{ t: a, pod: p.a }, { t: b, pod: p.b }]), [zapis]));
      return { metoda: { id: 'tr-porownaj', nazwa: 'Gdzie cieplej i o ile?' }, kroki: k, zadanie: p.pyt + ' cieplej? O ile stopni?' };
    },
    'tr-zmiana': function (t) {
      var s = t.s, a = t.a, e = t.e, d = t.d, w = t.wariant, k = [], A = Math.abs(a), zn = [{ v: a, et: t.start, kol: NIEB }];
      var zapis;
      if (w === 'cieplej' || w === 'zimniej') {
        var gora = w === 'cieplej';
        k.push(krok((gora ? 'Ociepliło się – słupek idzie w GÓRĘ.' : 'Ochłodziło się – słupek idzie w DÓŁ.') + ' Zaczynamy od ' + TR.slownie(a) + '.', rysT(t, { t: a, znaki: zn })));
        zapis = a + (gora ? ' + ' : ' − ') + d + ' = ?';
        k.push(krok('Skaczemy ' + d + ' ' + stopni(d) + ' w ' + (gora ? 'górę' : 'dół') + (s.krok === 2 ? ' – pamiętaj, jedna kreska to 2 stopnie' : '') + '. Gdzie wylądujemy?',
          rysT(t, { t: a, znaki: zn.concat([{ v: e, et: '?', kol: ZIEL }]), skoki: skokiOd(s, a, e), grupy: [{ z: a, na: e, et: d + '°' }] }), [zapis]));
      } else if (w === 'oile') {
        zapis = e + ' − ' + a + ' = ?';
        k.push(krok('Zaznaczamy obie temperatury: rano ' + a + ', w południe ' + e + '. Liczymy kreski od niższej do wyższej.' + (s.krok === 2 ? ' Jedna kreska to 2 stopnie.' : ''),
          rysT(t, { t: null, znaki: [{ v: a, et: 'rano', kol: NIEB }, { v: e, et: 'poł.', kol: ZIEL }] })));
        k.push(krok('Od ' + a + ' do ' + e + ': ' + mijane(s, a, e) + ' Ile stopni razem?', rysT(t, { t: null, znaki: [{ v: a, et: 'rano', kol: NIEB }, { v: e, et: 'poł.', kol: ZIEL }], skoki: skokiOd(s, a, e), grupy: [{ z: a, na: e, et: '?' }] }), [zapis]));
      } else if (w === 'cieplej0') {
        zapis = d + ' − ' + A + ' = ?';
        k.push(krok('Rano był mróz: czubek ' + A + ' ' + stopni(A) + ' pod zerem. Ociepla się, więc idziemy w GÓRĘ o ' + d + ' ' + stopni(d) + '.', rysT(t, { t: a, znaki: zn })));
        k.push(krok('Najpierw do zera: to ' + A + ' ' + stopni(A) + '. Z ' + d + ' stopni zostaje jeszcze trochę – tyle pójdziemy nad zero.',
          rysT(t, { t: a, znaki: zn, skoki: skokiOd(s, a, 0), grupy: [{ z: a, na: 0, et: String(A), kol: NIEB }] }), [d + ' = ' + A + ' + ?']));
        k.push(krok('Ile zostało nad zerem? Tyle stopni ciepła było w południe.', rysT(t, { t: a, znaki: zn.concat([{ v: e, et: '?', kol: ZIEL }]), skoki: skokiOd(s, a, e), grupy: [{ z: a, na: 0, et: String(A), kol: NIEB }, { z: 0, na: e, et: '?', kol: POM }] }), [zapis]));
      } else if (w === 'zimniej0') {
        zapis = d + ' − ' + A + ' = ?';
        k.push(krok('Wieczorem było ciepło: czubek ' + A + ' ' + stopni(A) + ' nad zerem. Ochładza się, więc idziemy w DÓŁ o ' + d + ' ' + stopni(d) + '.', rysT(t, { t: a, znaki: zn })));
        k.push(krok('Najpierw do zera: to ' + A + ' ' + stopni(A) + '. Resztę pójdziemy pod zero – to będzie mróz.',
          rysT(t, { t: a, znaki: zn, skoki: skokiOd(s, a, 0), grupy: [{ z: a, na: 0, et: String(A), kol: POM }] }), [d + ' = ' + A + ' + ?']));
        k.push(krok('Ile zostało pod zerem? Tyle stopni mrozu było w nocy.', rysT(t, { t: a, znaki: zn.concat([{ v: e, et: '?', kol: NIEB }]), skoki: skokiOd(s, a, e), grupy: [{ z: a, na: 0, et: String(A), kol: POM }, { z: 0, na: e, et: '?', kol: NIEB }] }), [zapis]));
      } else {
        var E = Math.abs(e);
        zapis = A + ' + ' + E + ' = ?';
        var z2 = [{ v: a, et: 'rano', kol: NIEB }, { v: e, et: 'poł.', kol: ZIEL }];
        k.push(krok('Rano był mróz (pod zerem), a w południe ciepło (nad zerem). Między nimi jest zero – liczymy w dwóch częściach.', rysT(t, { t: null, znaki: z2 })));
        k.push(krok('Od ' + A + ' stopni mrozu do zera jest ' + A + ' ' + stopni(A) + '. Od zera do ' + E + ' stopni ciepła jest ' + E + ' ' + stopni(E) + '. Dodajemy obie części. Częsty błąd: odjąć te liczby.',
          rysT(t, { t: null, znaki: z2, skoki: skokiOd(s, a, e), grupy: [{ z: a, na: 0, et: String(A), kol: NIEB }, { z: 0, na: e, et: String(E), kol: POM }] }), [zapis]));
      }
      k.push(krok('Wpisz wynik w okienko' + (t.dopisek ? ' – to stopnie ' + t.dopisek + '.' : '.'), null, [zapis]));
      return { metoda: { id: 'tr-zmiana', nazwa: 'Zmiana temperatury – skaczemy po kreskach' }, kroki: k, zadanie: t.polecenie };
    }
  };
  // co znaczy minus – na innym przykładzie niż w zadaniu
  function coZnaczyMinus(v) { var n = Math.abs(v) === 4 ? 6 : 4; return 'Na przykład ' + TR.stC(-n) + ' czytamy „minus ' + n + ' ' + stopni(n) + '” – to ' + n + ' ' + stopni(n) + ' mrozu.'; }

  PODP['tr-minus'] = function (t) {
    var s = t.s, v = t.v, k;
    if (t.wariant === 'ustaw') {
      k = PODP['tr-ustaw'](t).kroki;
      if (v < 0) k.unshift(krok('Znak minus przed liczbą mówi: temperatura jest POD zerem. ' + coZnaczyMinus(v), rysT(t, { t: null, znaki: [{ v: 0, et: 'zero', kol: ZIEL }] })));
      return { metoda: { id: 'tr-minus', nazwa: 'Znak minus na termometrze' }, kroki: k, zadanie: 'Pokaż: ' + TR.stC(v) };
    }
    if (t.wariant === 'czytaj') {
      k = podpOdczyt(t, v, true);
      k.pop();
      k.splice(k.length - 1, 0, krok(v < 0 ? 'Czubek jest pod zerem, więc przed liczbą stoi znak minus. ' + coZnaczyMinus(v) : 'Czubek jest nad zerem, więc przed liczbą nie ma minusa.',
        rysT(t, { t: v, znaki: [{ v: 0, et: 'zero', kol: ZIEL }, { v: v, et: '?' }] })));
      k.push(krok('Wybierz odpowiedź: zgadza się liczba ' + (v < 0 ? 'i jest przed nią minus.' : 'i nie ma przed nią minusa.'), rysT(t, { t: v, znaki: [{ v: v, et: '?' }] })));
      return { metoda: { id: 'tr-minus', nazwa: 'Znak minus na termometrze' }, kroki: k, zadanie: 'Termometr pokazuje ? °C' };
    }
    var zn = t.wart.map(function (x) { return { v: x, et: TR.stC(x), kol: x < 0 ? NIEB : POM_TXT }; }), zimno = t.naj < 0;
    k = [krok('Na termometrze ZIMNIEJ znaczy NIŻEJ, a CIEPLEJ znaczy WYŻEJ. ' + coZnaczyMinus(100), rysT(t, { t: null, znaki: [{ v: 0, et: 'zero', kol: ZIEL }] })),
      krok('Zaznaczmy wszystkie trzy temperatury. Te z minusem są pod zerem.', rysT(t, { t: null, znaki: zn })),
      krok('Pułapka: przy temperaturach z minusem większa liczba po minusie to większy mróz – leży niżej na termometrze. Nie patrz tylko na liczbę, patrz na miejsce.', rysT(t, { t: null, znaki: zn })),
      krok('Znajdź znak, który jest ' + (zimno ? 'NAJNIŻEJ – tam jest najzimniej.' : 'NAJWYŻEJ – tam jest najcieplej.') + ' Wybierz tę temperaturę.', rysT(t, { t: null, znaki: zn }))];
    return { metoda: { id: 'tr-minus-naj', nazwa: zimno ? 'Gdzie najzimniej?' : 'Gdzie najcieplej?' }, kroki: k, zadanie: t.polecenie };
  };

  PODP['tr-zero'] = function (t) {
    var s = t.s, a = t.a, e = t.e, d = t.d, w = t.wariant, k, A = Math.abs(a), zn = [{ v: a, et: t.start || 'teraz', kol: NIEB }], M;
    if (w === 'dalej') {
      var c = t.ciag, dol = t.dol;
      k = [krok('Zobacz, jak zmienia się temperatura: ' + c.map(function (x) { return pd(s, x); }).join(', ') + '. Za każdym razem o ' + s.krok + ' ' + stopni(s.krok) + (dol ? ' mniej – idziemy w DÓŁ.' : ' więcej – idziemy w GÓRĘ.'),
        rysT(t, { t: c[0], skoki: skokiOd(s, c[0], a), znaki: [{ v: c[0], et: 'start', kol: NIEB }, { v: a, et: 'teraz', kol: POM_TXT }] })),
      krok(dol ? 'Po zerze liczenie się nie kończy! Pod zerem dalej schodzimy w dół, tylko przed liczbą stoi znak minus. Im niżej, tym większa liczba po minusie – i tym zimniej.'
        : 'Pod zerem w górę jest cieplej: liczba po minusie robi się coraz mniejsza, aż dojdziemy do zera. Nad zerem minusa już nie ma.',
      rysT(t, { t: a, znaki: [{ v: 0, et: 'zero', kol: ZIEL }].concat(a === 0 ? [] : [{ v: a, et: 'teraz', kol: POM_TXT }]) })),
      krok('Zrób jeszcze jeden skok w ' + (dol ? 'dół' : 'górę') + ' – o ' + s.krok + ' ' + stopni(s.krok) + '. Przy jakiej liczbie wylądujesz?', rysT(t, { t: a, skoki: skokiOd(s, a, e), znaki: [{ v: e, et: '?', kol: ZIEL }] }))];
      return { metoda: { id: 'tr-zero-dalej', nazwa: dol ? 'Liczymy w dół: temperatura spada' : 'Liczymy w górę: temperatura rośnie' }, kroki: k, zadanie: c.map(function (x) { return pd(s, x); }).join(', ') + ', ?' };
    }
    if (a < 0 && e < 0) {
      M = Math.abs(e);
      if (w === 'roznica') {
        var z2 = [{ v: a, et: 'rano', kol: NIEB }, { v: e, et: 'poł.', kol: ZIEL }];
        k = [krok('Obie temperatury mają minus, więc oba czubki są pod zerem. W południe czubek był wyżej, bliżej zera.', rysT(t, { t: null, znaki: z2 })),
          krok('Liczymy kreski od niższego do wyższego: od ' + pd(s, a) + ' do ' + pd(s, e) + (s.krok === 2 ? ', po 2 stopnie' : '') + '. Oba po tej samej stronie zera, więc odejmujemy.',
            rysT(t, { t: null, znaki: z2, skoki: skokiOd(s, a, e), grupy: [{ z: a, na: e, et: '?' }] }), [A + ' − ' + M + ' = ?']),
          krok('Wpisz, o ile stopni się ociepliło. To „ile razem kresek”, więc bez minusa.', null, [A + ' − ' + M + ' = ?'])];
      } else {
        k = [krok('Zaczynamy ' + A + ' ' + stopni(A) + ' pod zerem. Ociepla się, więc idziemy w GÓRĘ o ' + d + ' ' + stopni(d) + '.', rysT(t, { t: a, znaki: zn })),
          krok('Do zera jest ' + A + ' ' + stopni(A) + ', a my idziemy tylko o ' + d + '. Nie dojdziemy do zera – zostajemy pod nim.',
            rysT(t, { t: a, znaki: zn.concat([{ v: e, et: '?', kol: ZIEL }]), skoki: skokiOd(s, a, e), grupy: [{ z: a, na: e, et: d + '°' }] }), [A + ' − ' + d + ' = ?']),
          krok('Dalej jesteśmy pod zerem, więc przed liczbą stoi minus. Wybierz taką odpowiedź.', null, [A + ' − ' + d + ' = ?'])];
      }
      return { metoda: { id: 'tr-zero', nazwa: 'Zmiana temperatury pod zerem' }, kroki: k, zadanie: t.polecenie };
    }
    // przez zero: te same kroki co w „Zmianie temperatury” (najpierw do zera, potem reszta)
    var kopia = {};
    for (var x in t) kopia[x] = t[x];
    kopia.wariant = { spadek: 'zimniej0', wzrost: 'cieplej0', roznica: 'oile0' }[w];
    k = PODP['tr-zmiana'](kopia).kroki;
    if (w !== 'roznica') {
      var ost = k.pop();
      k.push(krok(e < 0 ? 'Wylądowaliśmy pod zerem, więc przed liczbą stoi znak minus. Wybierz taką odpowiedź.' : 'Wylądowaliśmy nad zerem, więc przed liczbą nie ma minusa. Wybierz taką odpowiedź.', null, ost.zapis));
    }
    return { metoda: { id: 'tr-zero', nazwa: 'Zmiana temperatury przez zero' }, kroki: k, zadanie: t.polecenie };
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'termometr', nazwa: 'Termometr', krotko: 'zadań z termometrem', ikona: '🌡️',
    pytanieRodzaje: 'Jakie zadania z termometrem?', pytaniePoziom: 'Jaki termometr?',
    drobny: 'Czubek słupka pokazuje temperaturę. Mróz zapisujemy słowami – „3 stopnie mrozu” – albo ze znakiem minus: −3 °C. Punkt za każde zadanie (pół – z podpowiedzią).',
    liczby: [6, 9, 12],   // karty po 3 w rzędzie (ekran i kartka) – zawsze pełne rzędy
    rodzaje: {
      'tr-odczyt': { ikona: '🌡️', nazwa: 'Ile stopni?', opis: 'Sprawdź, co ile są kreski, i patrz na czubek słupka.', opisFormularz: 'odczytaj temperaturę z termometru' },
      'tr-ustaw': { ikona: '👆', nazwa: 'Ustaw słupek', opis: 'Znajdź kreskę i przeciągnij do niej czubek słupka.', opisFormularz: 'przeciągnij słupek: pokaż 14 stopni' },
      'tr-mroz': { ikona: '❄️', nazwa: 'Mróz czy ciepło?', opis: 'Nad zerem – ciepło, pod zerem – mróz. Pod zerem licz od zera w dół.', opisFormularz: '„3 stopnie mrozu” – czubek 3 kreski pod zerem' },
      'tr-porownaj': { ikona: '↕️', nazwa: 'Gdzie cieplej?', opis: 'Cieplej tam, gdzie słupek wyżej. Policz kreski między czubkami.', opisFormularz: 'dwa termometry: gdzie cieplej i o ile stopni?' },
      'tr-zmiana': { ikona: '☀️', nazwa: 'Zmiana temperatury', opis: 'Cieplej – w górę, zimniej – w dół. Przez zero: do zera i od zera.', opisFormularz: 'rano 5 stopni, w południe o 7 stopni cieplej – ile?' },
      'tr-minus': { ikona: '➖', nazwa: 'Znak minus', opis: '−3 °C to 3 stopnie mrozu: 3 kreski pod zerem.', opisFormularz: 'temperatury ujemne: odczytaj i pokaż −3 °C, która jest najniższa?' },
      'tr-zero': { ikona: '🧊', nazwa: 'W dół przez zero', opis: '2, 1, 0, −1, −2… Pod zerem liczby mają minus.', opisFormularz: 'licz w dół: 1, 0, −1, −2; było 4 °C, ochłodziło się o 6 stopni – ile jest?' }
    },
    poziomy: {
      1: { nazwa: 'Skala co 1', opis: 'do 20 stopni, kreska = 1 stopień' },
      2: { nazwa: 'Skala co 2', opis: 'do 40 stopni, kreska = 2 stopnie' },
      3: { nazwa: 'Mróz i ciepło 💪', opis: 'nad zerem i pod zerem, także przez zero' }
    },
    domyslne: { rodzaje: ['tr-odczyt', 'tr-ustaw', 'tr-mroz', 'tr-porownaj', 'tr-minus', 'tr-zero'], poziom: 1, liczba: 9 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    odswiez: odswiez, klik: klik, wskaznik: wskaznik,
    klucz: function (k, t) { if (ustawiany(t)) ustawSlupek(k, t, t.pola[0].odp); },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      var o = t.pola.map(function (p) { return p.odp; });
      if (t.rodzaj === 'tr-minus' || t.rodzaj === 'tr-zero') return t.wart ? TR.stC(t.wart[o[0]]) : t.wariant === 'ustaw' ? TR.stC(o[0]) : 'o ' + o[0] + '°';
      if (t.rodzaj === 'tr-ustaw') return TR.krotko(o[0], t.s.od < 0);
      if (t.rodzaj === 'tr-mroz' && t.wariant === 'ktory') return 'termometr ' + LITERY[o[0]];
      if (t.znakowe) return o[0] + '° ' + (o[1] ? 'mrozu' : 'ciepła');
      if (t.rodzaj === 'tr-porownaj') return t.para[o[0] ? 'b' : 'a'] + ', o ' + o[1] + '°';
      if (t.rodzaj === 'tr-zmiana') return (/oile/.test(t.wariant) ? 'o ' : '') + o[0] + '°' + (t.dopisek ? ' ' + t.dopisek : '');
      return o[0] + '°';
    },
    instrukcja: function (lista) {
      return 'Patrz na czubek czerwonego słupka. Wpisz liczbę stopni albo dotknij odpowiedzi.' + (lista.some(ustawiany) ? ' Słupek ustawiasz palcem albo myszką – albo przyciskami ▲ ▼.' : '');
    },
    instrukcjaDruk: function (lista) {
      return 'Wpisz liczbę stopni albo zakreśl odpowiedź.' + (lista.some(ustawiany) ? ' Gdzie trzeba – zamaluj słupek kredką do właściwej kreski.' : '');
    },
    cwiczyc: {
      'tr-odczyt': 'najpierw sprawdź, co ile są kreski, potem licz od najbliższego podpisu do czubka słupka.',
      'tr-ustaw': 'znajdź podpis najbliżej szukanej liczby i odlicz od niego kreski.',
      'tr-mroz': 'pod zerem jest mróz – licz od zera w dół; 3 stopnie mrozu to 3 kreski pod zerem.',
      'tr-porownaj': 'cieplej tam, gdzie słupek wyżej; przez zero licz do zera i od zera, potem dodaj.',
      'tr-zmiana': 'cieplej – skacz w górę, zimniej – w dół; przez zero rozbij skok na dwie części.',
      'tr-minus': 'minus przed liczbą znaczy „pod zerem”: −3 °C to 3 stopnie mrozu. Im większa liczba po minusie, tym zimniej.',
      'tr-zero': 'licz w dół po kreskach: 1, 0, −1, −2. Przy zmianie temperatury najpierw dojdź do zera, potem idź dalej.'
    }
  });

  window.Termometr = TR;
})();
