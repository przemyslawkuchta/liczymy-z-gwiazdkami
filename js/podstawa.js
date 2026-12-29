/* podstawa.js – nowe rodzaje zadań w istniejących tematach (podstawa programowa 2026, 28.12.2026). Domyślny wybór rodzajów
   w tych tematach się nie zmienia.
   📏 miary:
     miary-km     – kilometry i metry (1 km = 1000 m): pół kilometra, ile brakuje do 1 km, 2300 m = ? km ? m, razem,
     miary-ml     – litry i mililitry (1 l = 1000 ml): jak wyżej, do tego szklanki po 250 ml,
     miary-t      – tony i kilogramy (1 t = 1000 kg): jak wyżej (winda, słoń, ciężarówka),
     miary-szacuj – szacowanie: ile wysokości mają drzwi? 2 cm / 2 m / 2 km (długość i czas, od poziomu 2 masa i pojemność).
   🕐 zegar:
     zegar-zamiana – godziny na minuty, minuty na sekundy, doba = 24 h, 90 min = ? h ? min,
     zegar-rozklad – rozkład jazdy: najbliższy autobus po 8:10, ile minut trwa jazda, ile poczekasz.
   💰 pieniadze:
     pien-cena – metka 4,50 zł = 4 zł 50 gr i odwrotnie (grosze zawsze dwiema cyframi: 4,05 zł),
     pien-zlgr – zakupy z metkami liczone osobno w złotych i w groszach (bez działań na przecinku).
   Odpowiedzi w miarach i pieniądzach mieszczą się w 3 cyfrach (testy tych tematów tego pilnują). */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los, krok = T.krok;
  var PD = {};
  var TUSZ = '#232a36', NIEB = '#2b59c3', ZIEL = '#2e9d5b', POM = '#ef7d17', FIOL = '#8e5cc9';

  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 18) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || TUSZ) + '">' + esc(s) + '</text>';
  }
  function owin(r, klasa, et) {
    return '<svg class="tm-ty-svg pd-svg' + (klasa ? ' ' + klasa : '') + '" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(et || '') + '">' + r.svg + '</svg>';
  }
  function rys(r, klasa, et) { return el('div', { class: 'tm-ty-rys pd-rys', html: owin(r, klasa, et) }); }
  function odm(n, f) { return Odmiana.odm(n, f[0], f[1], f[2]); }
  function mieszaj(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = li(0, i), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  // twarda spacja między liczbą a jednostką – „900 m”, „6,01 zł” nie łamią się w pół
  var JEDN_RE = /(\d) (?=(km|m|cm|mm|ml|l|t|kg|dag|g|zł|gr|h|min|s)(?![A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ]))/g;
  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: String(polecenie).replace(JEDN_RE, '$1\u00a0'), mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  function wiersz(rzeczy) { return el('div', { class: 'tm-odp-wiersz pd-wiersz' }, rzeczy); }
  function jedn(s) { return el('span', { class: 'tm-jedn', text: s }); }
  function tekst(s, kl) { return el('span', { class: kl || 'tm-kwota', text: s }); }
  // opcje w siatce dopasowanej do szerokości (styl w elemencie – działa też tam, gdzie wczytany jest tylko style.css)
  function opcje(t, i, lista, min) {
    var box = T.opcje(t, i, 0, lista, 'pd-opcje');
    box.style.gridTemplateColumns = 'repeat(auto-fit, minmax(min(100%, ' + min + 'px), 1fr))';
    return box;
  }

  // Dołącza rodzaje do tematu zarejestrowanego w innym pliku. n = { rodzaje, GEN, KARTY, PODP, odp(t), cwiczyc, instr: [ekran, druk], duza(r) }
  function dolacz(id, n) {
    var d = T.defs[id];
    if (!d) return null;
    var st = { generuj: d.generuj, karta: d.karta, podpowiedz: d.podpowiedz, odpowiedzTekst: d.odpowiedzTekst, instrukcja: d.instrukcja, instrukcjaDruk: d.instrukcjaDruk };
    Object.keys(n.rodzaje).forEach(function (r) { d.rodzaje[r] = n.rodzaje[r]; d.cwiczyc[r] = n.cwiczyc[r]; });
    d.generuj = function (r, u) {
      if (!n.GEN[r]) return st.generuj(r, u);
      var t = n.GEN[r](u);
      if (n.duza && n.duza(r)) t.tmDuza = true;
      return t;
    };
    d.karta = function (t, i, k) {
      if (!n.KARTY[t.rodzaj]) return st.karta(t, i, k);
      if (t.tmDuza) k.classList.add('tm-duza');
      n.KARTY[t.rodzaj](t, i, k);
    };
    d.podpowiedz = function (t) { return n.PODP[t.rodzaj] ? n.PODP[t.rodzaj](t) : st.podpowiedz(t); };
    d.odpowiedzTekst = function (t) { return n.GEN[t.rodzaj] ? n.odp(t) : st.odpowiedzTekst(t); };
    function instr(f, ekran) {
      return function (lista) {
        var stare = lista.filter(function (t) { return !n.GEN[t.rodzaj]; }), nowe = lista.filter(function (t) { return n.GEN[t.rodzaj]; });
        var s = stare.length ? f(stare) : '';
        if (nowe.length) s += (s ? ' ' : '') + n.instr[ekran ? 0 : 1](nowe);
        return s;
      };
    }
    d.instrukcja = instr(st.instrukcja, true);
    d.instrukcjaDruk = instr(st.instrukcjaDruk || st.instrukcja, false);
    T.rejestruj(d);   // nazwy nowych rodzajów trafiają do Zagadki.NAZWY (wydruk, historia)
    return d;
  }

  // ------------------------------------------------------------------ rysunki

  // Pasek „całość” podzielony na części: o: { calosc, podz, et, paski: [{ v, etV, etR }] } – v = zamalowana część (calosc = cały pasek)
  PD.pasek = function (o) {
    var out = [], X0 = 20, W = 600, H0 = 44, RH = 46, y = H0;
    out.push(txt(X0, 28, o.et, { size: 22, anchor: 'start', fill: NIEB }));
    o.paski.forEach(function (p) {
      var wv = W * p.v / o.calosc;
      out.push('<rect x="' + X0 + '" y="' + y + '" width="' + W + '" height="' + RH + '" rx="6" fill="#fff" stroke="#8a93a6" stroke-width="2"/>');
      if (wv > 0) out.push('<rect x="' + X0 + '" y="' + y + '" width="' + n1(wv) + '" height="' + RH + '" rx="6" fill="' + (p.v >= o.calosc ? '#c3d3f5' : '#cdeccf') + '" stroke="' + (p.v >= o.calosc ? NIEB : ZIEL) + '" stroke-width="2"/>');
      for (var i = 1; i < o.podz; i++) out.push('<line x1="' + n1(X0 + i * W / o.podz) + '" y1="' + (y + 6) + '" x2="' + n1(X0 + i * W / o.podz) + '" y2="' + (y + RH - 6) + '" stroke="#8a93a6" stroke-width="1.2" stroke-dasharray="4 3"/>');
      if (p.etV) out.push(txt(X0 + Math.max(wv, 90) / 2, y + RH / 2 + 8, p.etV, { size: 22 }));
      if (p.etR) out.push(txt(X0 + wv + (W - wv) / 2, y + RH / 2 + 8, p.etR, { size: 22, fill: POM }));
      y += RH + 14;
    });
    return { svg: out.join(''), w: W + 2 * X0, h: y + 4 };
  };
  // Karty-wzorce (szacowanie): o: { karty: [[nagłówek, opis]] }
  PD.wzorce = function (o) {
    var out = [], KW = 200, KH = 130, n = o.karty.length, W = n * (KW + 12) + 12;
    o.karty.forEach(function (k, i) {
      var x = 12 + i * (KW + 12);
      out.push('<rect x="' + x + '" y="8" width="' + KW + '" height="' + KH + '" rx="12" fill="#f3f6fc" stroke="#aab4c5" stroke-width="2"/>');
      out.push(txt(x + KW / 2, 46, k[0], { size: 28, fill: NIEB }));
      String(k[1]).split('\n').forEach(function (l, j) { out.push(txt(x + KW / 2, 82 + j * 24, l, { size: 18, waga: 500 })); });
    });
    return { svg: out.join(''), w: W, h: KH + 16 };
  };
  // Rozkład jazdy: o: { kursy: [[odj, prz]] (minuty od północy), zazn: indeks, bezPrz }
  function hm(m) { return Math.floor(m / 60) + ':' + T.pad(m % 60); }
  PD.hm = hm;
  PD.rozklad = function (o) {
    var out = [], W = 300, RH = 34, y0 = 76, H = y0 + o.kursy.length * RH + 10;
    out.push('<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#fffbea" stroke="#c9a227" stroke-width="2.5"/>');
    out.push(txt(W / 2, 28, 'Autobus nr ' + (o.nr || 5), { size: 20 }));
    out.push(txt(80, 62, 'odjazd: Dom', { size: 16, waga: 600, fill: NIEB }), txt(220, 62, 'przyjazd: Szkoła', { size: 16, waga: 600, fill: ZIEL }));
    out.push('<line x1="150" y1="46" x2="150" y2="' + (H - 10) + '" stroke="#c9a227" stroke-width="1.5"/>');
    o.kursy.forEach(function (k, i) {
      var y = y0 + i * RH;
      if (o.zazn === i) out.push('<rect x="10" y="' + (y - 2) + '" width="' + (W - 20) + '" height="' + (RH - 2) + '" rx="8" fill="#fde2c4"/>');
      out.push(txt(80, y + 23, hm(k[0]), { size: 21 }), txt(220, y + 23, o.bezPrz ? '…' : hm(k[1]), { size: 21 }));
    });
    return { svg: out.join(''), w: W, h: H };
  };
  // Metki z cenami: o: { rzeczy: [[nazwa, grosze]], razy, kolory: bool (złote i grosze w kolorach) }
  function cenaTekst(g) { return Math.floor(g / 100) + ',' + T.pad(g % 100) + ' zł'; }
  PD.cenaTekst = cenaTekst;
  PD.metki = function (o) {
    var out = [], MW = 150, MH = o.rzeczy[0][0] ? 96 : 76, n = o.rzeczy.length, W = n * (MW + 14) + 10 + (o.razy ? 70 : 0);
    o.rzeczy.forEach(function (r, i) {
      var x = 10 + i * (MW + 14), y = 6;
      out.push('<path d="M' + (x + 22) + ' ' + y + ' h' + (MW - 22) + ' v' + MH + ' h' + (22 - MW) + ' l-22 ' + (-MH / 2) + ' Z" fill="#fff4c2" stroke="#c9a227" stroke-width="2.5" stroke-linejoin="round"/>');
      out.push('<circle cx="' + (x + 18) + '" cy="' + (y + MH / 2) + '" r="5" fill="#fff" stroke="#c9a227" stroke-width="2"/>');
      if (r[0]) out.push(txt(x + 86, y + 28, r[0], { size: 18, waga: 600 }));
      var yc = y + (r[0] ? 70 : 50), zl = String(Math.floor(r[1] / 100)), gr = ',' + T.pad(r[1] % 100);
      if (o.kolory) {
        out.push('<text x="' + (x + 86) + '" y="' + yc + '" font-size="30" font-weight="800" text-anchor="middle"><tspan fill="' + NIEB + '">' + zl + '</tspan><tspan fill="' + TUSZ + '">,</tspan><tspan fill="' + ZIEL + '">' + gr.slice(1) + '</tspan><tspan fill="' + TUSZ + '" font-size="22"> zł</tspan></text>');
      } else out.push(txt(x + 86, yc, cenaTekst(r[1]), { size: 30, waga: 800 }));
    });
    if (o.razy) out.push(txt(W - 40, 6 + MH / 2 + 12, '× ' + o.razy, { size: 32, fill: POM }));
    return { svg: out.join(''), w: W, h: MH + 14 };
  };

  if (window.PodpRysuj) PodpRysuj.dodaj('pd-rys', function (s) {
    if (s.co === 'pasek') return PD.pasek(s);
    if (s.co === 'wzorce') return PD.wzorce(s);
    if (s.co === 'rozklad') return PD.rozklad(s);
    return PD.metki(s);
  });
  function pr(o) { o.typ = 'pd-rys'; return o; }

  // ================================================================== 📏 MIARY

  var JM = {
    km: { D: 'km', m: 'm', fD: ['kilometr', 'kilometry', 'kilometrów'], fm: ['metr', 'metry', 'metrów'], pol: 'pół kilometra', cw: 'ćwierć kilometra', dopD: 'kilometrów', dopm: 'metrów' },
    ml: { D: 'l', m: 'ml', fD: ['litr', 'litry', 'litrów'], fm: ['mililitr', 'mililitry', 'mililitrów'], pol: 'pół litra', cw: 'ćwierć litra', dopD: 'litrów', dopm: 'mililitrów' },
    t: { D: 't', m: 'kg', fD: ['tona', 'tony', 'ton'], fm: ['kilogram', 'kilogramy', 'kilogramów'], pol: 'pół tony', cw: 'ćwierć tony', dopD: 'ton', dopm: 'kilogramów' }
  };
  var RODZ_JM = { 'miary-km': 'km', 'miary-ml': 'ml', 'miary-t': 't' };
  function mw(n, f) { return n + ' ' + odm(n, f); }
  var KONTEKST = {
    km: {
      brak: function (x) { return ['Do parku jest 1 km. Za Tobą już ' + x + ' m. Ile metrów zostało?', 'Do parku jest 1 kilometr. Za Tobą już ' + mw(x, JM.km.fm) + '. Ile metrów zostało?']; },
      naDuze: function (n) { return ['Bieg ma ' + n + ' m. Ile to kilometrów?', 'Bieg ma ' + mw(n, JM.km.fm) + '. Ile to kilometrów?']; },
      naDwie: function (n) { return ['Trasa rowerowa ma ' + n + ' m. Ile to kilometrów i metrów?', 'Trasa rowerowa ma ' + mw(n, JM.km.fm) + '. Ile to kilometrów i metrów?']; },
      razem: function (a, b) { return ['Rano spacer miał ' + a + ' m, a po południu ' + b + ' m. Ile to razem kilometrów i metrów?', 'Rano spacer miał ' + mw(a, JM.km.fm) + ', a po południu ' + mw(b, JM.km.fm) + '. Ile to razem kilometrów i metrów?']; },
      zakres: [1100, 9900]
    },
    ml: {
      brak: function (x) { return ['Butelka mieści 1 l wody. W butelce jest już ' + x + ' ml. Ile mililitrów jeszcze się zmieści?', 'Butelka mieści 1 litr wody. W butelce jest już ' + mw(x, JM.ml.fm) + '. Ile mililitrów jeszcze się zmieści?']; },
      naDuze: function (n) { return ['W wiadrze jest ' + n + ' ml wody. Ile to litrów?', 'W wiadrze jest ' + mw(n, JM.ml.fm) + ' wody. Ile to litrów?']; },
      naDwie: function (n) { return ['W garnku jest ' + n + ' ml zupy. Ile to litrów i mililitrów?', 'W garnku jest ' + mw(n, JM.ml.fm) + ' zupy. Ile to litrów i mililitrów?']; },
      razem: function (a, b) { return ['W dzbanku jest ' + a + ' ml soku i ' + b + ' ml wody. Ile to razem litrów i mililitrów?', 'W dzbanku jest ' + mw(a, JM.ml.fm) + ' soku i ' + mw(b, JM.ml.fm) + ' wody. Ile to razem litrów i mililitrów?']; },
      zakres: [1100, 4900]
    },
    t: {
      brak: function (x) { return ['Winda uniesie 1 t. Jest w niej już ' + x + ' kg. Ile kilogramów można jeszcze dołożyć?', 'Winda uniesie 1 tonę. Jest w niej już ' + mw(x, JM.t.fm) + '. Ile kilogramów można jeszcze dołożyć?']; },
      naDuze: function (n) { return ['Ciężarówka wiezie ' + n + ' kg piasku. Ile to ton?', 'Ciężarówka wiezie ' + mw(n, JM.t.fm) + ' piasku. Ile to ton?']; },
      naDwie: function (n) { return ['Słoń waży ' + n + ' kg. Ile to ton i kilogramów?', 'Słoń waży ' + mw(n, JM.t.fm) + '. Ile to ton i kilogramów?']; },
      razem: function (a, b) { return ['Na przyczepę załadowano ' + a + ' kg ziemniaków i ' + b + ' kg marchwi. Ile to razem ton i kilogramów?', 'Na przyczepę załadowano ' + mw(a, JM.t.fm) + ' ziemniaków i ' + mw(b, JM.t.fm) + ' marchwi. Ile to razem ton i kilogramów?']; },
      zakres: [2100, 6900]
    }
  };

  function genJedn(r, u) {
    var j = RODZ_JM[r], J = JM[j], K = KONTEKST[j], poz = Math.min(u.poziom, 3), w, x, n, a, b, tx;
    var war = poz === 1 ? ['naDuze', 'pol', 'brak', 'naMale'] : poz === 2 ? ['naDwie', 'brak', 'cw', 'razem', 'naMale'].concat(j === 'ml' ? ['szklanki'] : []) : ['naDwie', 'brak', 'razem'];
    w = los(war);
    var drobne = poz === 3 ? function () { var v; do { v = 10 * li(1, 95); } while (v % 100 === 0); return v; } : function () { return 100 * li(1, w === 'brak' ? 8 : 9); };   // brak: nie 900 (zostałoby 100 – jedna część paska)
    var baza = { jm: j, wariant: w };
    if (w === 'pol' || w === 'cw') {
      var ile = w === 'pol' ? 500 : 250, slowo = w === 'pol' ? J.pol : J.cw;
      return zadanie(r, r + ':' + w, 'Ile ' + J.dopm + ' to ' + slowo + '?', 'Ile ' + J.dopm + ' to ' + slowo + '?', [{ odp: ile }], baza);
    }
    if (w === 'brak') {
      x = drobne(); tx = K.brak(x);
      return zadanie(r, r + ':b' + x, tx[0], tx[1], [{ odp: 1000 - x }], Object.assign(baza, { x: x }));
    }
    if (w === 'naMale') {   // 1 km = ? m, 3 t = ? kg – okienko na 4 cyfry
      n = poz === 1 ? 1 : li(2, 9);
      return zadanie(r, r + ':n' + n, n + ' ' + J.D + ' = ? ' + J.m, 'Ile ' + J.dopm + ' to ' + mw(n, J.fD) + '?', [{ odp: n * 1000 }], Object.assign(baza, { n: n }));
    }
    if (w === 'naDuze') {
      n = 1000 * li(2, 9); tx = K.naDuze(n);
      return zadanie(r, r + ':d' + n, tx[0], tx[1], [{ odp: n / 1000 }], Object.assign(baza, { n: n }));
    }
    if (w === 'naDwie') {
      do { n = 1000 * li(Math.ceil(K.zakres[0] / 1000), Math.floor(K.zakres[1] / 1000)) + drobne(); } while (n < K.zakres[0] || n > K.zakres[1]);
      if (poz === 3 && Util.random() < 0.3) n = 1000 * Math.floor(n / 1000) + 10 * li(1, 9);   // 3050 m – zero w setkach
      tx = K.naDwie(n);
      return zadanie(r, r + ':w' + n, tx[0], tx[1], [{ odp: Math.floor(n / 1000) }, { odp: n % 1000 }], Object.assign(baza, { n: n }));
    }
    if (w === 'razem') {
      do { a = drobne(); b = drobne(); } while (a + b <= 1000 || a + b >= 2000);
      tx = K.razem(a, b);
      return zadanie(r, r + ':r' + a + '+' + b, tx[0], tx[1], [{ odp: 1 }, { odp: a + b - 1000 }], Object.assign(baza, { a: a, b: b, n: a + b }));
    }
    // szklanki (tylko ml): ile szklanek po 250 ml / kubków po 200 ml nalejesz z 1 l albo 2 l?
    var sz = los([[250, 'szklanek', 'szklankę'], [200, 'kubków', 'kubek'], [500, 'butelek', 'butelkę']]), litry = sz[0] === 500 ? li(1, 3) : li(1, 2);
    return zadanie(r, r + ':s' + sz[0] + ':' + litry, 'Ile ' + sz[1] + ' po ' + sz[0] + ' ml napełnisz ' + litry + ' ' + odm(litry, ['litrem', 'litrami', 'litrami']) + ' wody?',
      'Ile ' + sz[1] + ' po ' + mw(sz[0], JM.ml.fm) + ' napełnisz ' + litry + ' ' + odm(litry, ['litrem', 'litrami', 'litrami']) + ' wody?', [{ odp: litry * 1000 / sz[0] }], Object.assign(baza, { sz: sz[0], litry: litry }));
  }
  function kartaJedn(t, i, k) {
    var J = JM[t.jm];
    if (t.pola.length === 2) k.appendChild(wiersz([T.pole(t, i, 0, { dl: 1, aria: J.dopD }), jedn(J.D), T.pole(t, i, 1, { dl: 3, aria: J.dopm }), jedn(J.m)]));
    else k.appendChild(wiersz([el('span', { class: 'odpowiedz-etykieta', text: 'Odpowiedź:' }), T.pole(t, i, 0, { dl: t.wariant === 'naMale' ? 4 : 3, aria: 'odpowiedź' }), jedn(t.wariant === 'naDuze' ? J.D : t.wariant === 'szklanki' ? '' : J.m)]));
  }
  function podpJedn(t) {
    var J = JM[t.jm], et = '1 ' + J.D + ' = 1000 ' + J.m, k = [], kalk;
    var pas = function (paski) { return pr({ co: 'pasek', calosc: 1000, podz: 10, et: et, paski: paski }); };
    if (t.wariant === 'naMale' && t.n === 1) {   // sam fakt „1 km = ? m” – podpowiedź go wyprowadza, nie podaje
      k.push(krok('Pasek to 1 ' + J.D + '. Ma 10 równych części, a każda to 100 ' + J.m + '.', pr({ co: 'pasek', calosc: 1000, podz: 10, et: '1 ' + J.D + ' = ? ' + J.m, paski: [{ v: 1000, etV: '?' }] }), ['10 × 100 ' + J.m + ' = ? ' + J.m]));
      k.push(krok('Policz setkami: 100, 200, 300, … aż do dziesiątej części.', null, ['10 × 100 = ?']));
      return { metoda: { id: 'pd-jedn', nazwa: 'Tysiąc małych to jedna duża' }, kroki: k, zadanie: t.polecenie };
    }
    k.push(krok('Zapamiętaj: 1 ' + J.D + ' to 1000 ' + J.m + '.' + (t.wariant === 'szklanki' ? '' : ' Pasek ma 10 części po 100 ' + J.m + '.'), pas([{ v: 1000, etV: '1000 ' + J.m }])));
    if (t.wariant === 'pol' || t.wariant === 'cw') {
      k.push(krok((t.wariant === 'pol' ? 'Pół to jedna z dwóch równych części.' : 'Ćwierć to jedna z czterech równych części.') + ' Podziel 1000 ' + J.m + '.',
        pr({ co: 'pasek', calosc: 1000, podz: t.wariant === 'pol' ? 2 : 4, et: et, paski: [{ v: t.wariant === 'pol' ? 500 : 250, etV: '?' }] }), [t.wariant === 'pol' ? '1000 : 2 = ?' : '1000 : 4 = ?']));
    } else if (t.wariant === 'brak') {
      k.push(krok('Zamalowana część to ' + t.x + ' ' + J.m + '. Szukamy reszty paska.', pas([{ v: t.x, etV: t.x + ' ' + J.m, etR: '?' }])));
      kalk = t.x % 100 ? [t.x + ' + ? = 1000'] : [t.x + ' + ? = 1000', 'doliczaj po 100'];
      k.push(krok('Dolicz od ' + t.x + ' do 1000' + (t.x % 100 ? ': najpierw do pełnej setki, potem setkami.' : ' setkami.'), null, kalk));
    } else if (t.wariant === 'naMale') {
      k.push(krok('Każdy ' + J.D + ' to 1000 ' + J.m + '. Weź tyle tysięcy, ile jest ' + J.dopD + '.', pas([{ v: 1000, etV: '1 ' + J.D }]), [t.n + ' × 1000 ' + J.m + ' = ? ' + J.m]));
      k.push(krok('Mnożenie przez 1000: dopisz trzy zera na końcu liczby.', null, [t.n === 4 ? '5 × 1000 = 5000' : '4 × 1000 = 4000', t.n + ' ' + J.D + ' = ? ' + J.m]));
    } else if (t.wariant === 'naDuze') {
      k.push(krok('Każde 1000 ' + J.m + ' to 1 ' + J.D + '. Ile razy 1000 mieści się w ' + t.n + '?', pas([{ v: 1000, etV: '1 ' + J.D }, { v: 1000, etV: '1 ' + J.D }]), [t.n + ' ' + J.m + ' = ? × 1000 ' + J.m]));
      k.push(krok('Wystarczy zakryć trzy zera na końcu liczby.', null, [t.n + ' ' + J.m + ' = ? ' + J.D]));
    } else if (t.wariant === 'naDwie' || t.wariant === 'razem') {
      if (t.wariant === 'razem') k.push(krok('Najpierw dodaj: ' + t.a + ' + ' + t.b + '.', null, [t.a + ' ' + J.m + ' + ' + t.b + ' ' + J.m + ' = ? ' + J.m]));
      k.push(krok('Pełne tysiące to całe ' + J.dopD + ', reszta zostaje w ' + J.dopm + '.', pas([{ v: 1000, etV: '1000 ' + J.m }, { v: 500, etV: '…', etR: '' }])));
      k.push(krok('W liczbie czterocyfrowej pierwsza cyfra to tysiące – tyle jest ' + J.dopD + '. Trzy ostatnie cyfry to ' + J.fm[1] + '.', null, [t.wariant === 'razem' ? '? ' + J.m + ' = ? ' + J.D + ' ? ' + J.m : t.n + ' ' + J.m + ' = ? ' + J.D + ' ? ' + J.m]));
    } else {
      k.push(krok('1 l = 1000 ml. Policz, ile razy ' + t.sz + ' ml mieści się w 1000 ml.', pr({ co: 'pasek', calosc: 1000, podz: 1000 / t.sz, et: et, paski: [{ v: t.sz, etV: t.sz + ' ml' }] }), ['1000 : ' + t.sz + ' = ?']));
      if (t.litry > 1) k.push(krok('To było na 1 litr. Masz ' + t.litry + ' l – pomnóż.', null, ['(1000 : ' + t.sz + ') × ' + t.litry + ' = ?']));
    }
    return { metoda: { id: 'pd-jedn', nazwa: 'Tysiąc małych to jedna duża' }, kroki: k, zadanie: t.polecenie };
  }
  function odpJedn(t) {
    var J = JM[t.jm], o = t.pola.map(function (p) { return p.odp; });
    if (o.length === 2) return o[0] + ' ' + J.D + ' ' + o[1] + ' ' + J.m;
    return t.wariant === 'naDuze' ? o[0] + ' ' + J.D : t.wariant === 'szklanki' ? String(o[0]) : o[0] + ' ' + J.m;
  }

  // Szacowanie: [poziom od, pytanie, opcje, dobra, dziedzina]
  var SZAC = [
    [1, 'Ile wysokości mają drzwi?', ['2 cm', '2 m', '2 km'], 1, 'dl'],
    [1, 'Jak długi jest nowy ołówek?', ['15 cm', '15 m', '15 km'], 0, 'dl'],
    [1, 'Jak długie jest boisko do piłki nożnej?', ['100 cm', '100 m', '100 km'], 1, 'dl'],
    [1, 'Jak daleko jest z Warszawy do Krakowa?', ['300 cm', '300 m', '300 km'], 2, 'dl'],
    [1, 'Ile wzrostu ma dorosły człowiek?', ['170 mm', '170 cm', '170 m'], 1, 'dl'],
    [1, 'Jak długo myjesz zęby?', ['2 sekundy', '2 minuty', '2 godziny'], 1, 'cz'],
    [1, 'Ile trwa lekcja w szkole?', ['45 sekund', '45 minut', '45 godzin'], 1, 'cz'],
    [1, 'Ile trwa mrugnięcie okiem?', ['mniej niż sekundę', '1 minutę', '1 godzinę'], 0, 'cz'],
    [1, 'Ile trwa noc, kiedy śpisz?', ['10 minut', '10 godzin', '10 dni'], 1, 'cz'],
    [1, 'Ile trwają wakacje letnie?', ['2 dni', '2 tygodnie', '2 miesiące'], 2, 'cz'],
    [2, 'Ile waży tornister z książkami?', ['4 g', '4 kg', '4 t'], 1, 'ma'],
    [2, 'Ile waży samochód osobowy?', ['1 g', '1 kg', '1 t'], 2, 'ma'],
    [2, 'Ile waży słoń?', ['5 dag', '5 kg', '5 t'], 2, 'ma'],
    [2, 'Ile waży kostka masła?', ['20 dag', '20 kg', '20 t'], 0, 'ma'],
    [2, 'Ile wody mieści się w wiadrze?', ['10 ml', '10 l', '1000 l'], 1, 'po'],
    [2, 'Ile soku mieści się w szklance?', ['250 ml', '25 l', '250 l'], 0, 'po'],
    [2, 'Ile wody mieści się w wannie?', ['15 ml', '150 ml', '150 l'], 2, 'po'],
    [2, 'Ile mleka jest w kartonie?', ['1 ml', '1 l', '100 l'], 1, 'po'],
    [3, 'Ile waży jabłko?', ['20 g', '20 dag', '20 kg'], 1, 'ma'],
    [3, 'Ile waży kromka chleba?', ['30 g', '30 kg', '30 t'], 0, 'ma'],
    [3, 'Ile syropu mieści się w łyżeczce?', ['5 ml', '5 l', '50 l'], 0, 'po'],
    [3, 'Jak gruba jest moneta 1 zł?', ['2 mm', '2 cm', '2 m'], 0, 'dl'],
    [3, 'Jak daleko zajdziesz pieszo w kwadrans?', ['1 m', '1 km', '100 km'], 1, 'dl']
  ];
  var WZORCE = {
    dl: [['1 mm', 'grubość\npaznokcia'], ['1 cm', 'szerokość\npalca'], ['1 m', 'duży krok\ndorosłego'], ['1 km', '1000 metrów –\ndługa ulica']],
    cz: [['1 s', 'powiedz szybko\n„sto jeden”'], ['1 min', '60 sekund'], ['1 h', '60 minut –\ndługi film'], ['1 doba', '24 godziny']],
    ma: [['1 g', 'spinacz\ndo papieru'], ['10 dag', 'tabliczka\nczekolady'], ['1 kg', 'torebka\ncukru'], ['1 t', 'duży koń\nważy prawie tyle']],
    po: [['1 ml', 'kilka kropli\nz zakraplacza'], ['1 l', 'duża butelka\nwody'], ['100 l', 'duża beczka\nna deszczówkę']]
  };
  var DZIEDZ = { dl: 'długość', cz: 'czas', ma: 'masę', po: 'pojemność' };
  function genSzac(u) {
    var poz = Math.min(u.poziom, 3), lista = SZAC.filter(function (s) { return s[0] <= poz && (poz < 3 || s[0] >= 2 || Util.random() < 0.5); });
    var s = los(lista), op = s[2].slice();   // jednostki rosną od lewej
    return zadanie('miary-szacuj', 'ms:' + s[1], s[1], s[1] + ' ' + op.join(', albo ') + '?', [{ odp: op.indexOf(s[2][s[3]]) }], { opcje: op, dz: s[4] });
  }
  function podpSzac(t) {
    var w = WZORCE[t.dz], k = [];
    k.push(krok('Poznaj wzorce – pomogą Ci wyobrazić sobie ' + DZIEDZ[t.dz] + '.', pr({ co: 'wzorce', karty: w })));
    k.push(krok('Wyobraź sobie tę rzecz obok wzorca. Ile takich wzorców by się zmieściło – kilka, kilkadziesiąt czy kilka tysięcy?', pr({ co: 'wzorce', karty: w })));
    k.push(krok('Odpowiedzi różnią się jednostką. Odrzuć te, które są o wiele za małe albo o wiele za duże.', null, t.opcje.slice()));
    return { metoda: { id: 'pd-szac', nazwa: 'Szacujemy na oko' }, kroki: k, zadanie: t.polecenie };
  }

  dolacz('miary', {
    rodzaje: {
      'miary-km': { ikona: '🚶', nazwa: 'Kilometry i metry', opis: '1 km = 1000 m.', opisFormularz: 'pół kilometra, 2300 m = ? km ? m, ile metrów do 1 km?' },
      'miary-ml': { ikona: '🥛', nazwa: 'Litry i mililitry', opis: '1 l = 1000 ml.', opisFormularz: 'pół litra = ? ml, ile szklanek po 250 ml z litra?' },
      'miary-t': { ikona: '🚚', nazwa: 'Tony i kilogramy', opis: '1 t = 1000 kg.', opisFormularz: 'słoń waży 4300 kg – ile to ton i kilogramów?' },
      'miary-szacuj': { ikona: '🤔', nazwa: 'Szacowanie', opis: 'Porównuj ze wzorcami: palec – 1 cm, krok – 1 m.', opisFormularz: 'ile wysokości mają drzwi: 2 cm, 2 m czy 2 km?' }
    },
    GEN: { 'miary-km': function (u) { return genJedn('miary-km', u); }, 'miary-ml': function (u) { return genJedn('miary-ml', u); }, 'miary-t': function (u) { return genJedn('miary-t', u); }, 'miary-szacuj': genSzac },
    KARTY: { 'miary-km': kartaJedn, 'miary-ml': kartaJedn, 'miary-t': kartaJedn, 'miary-szacuj': function (t, i, k) { k.appendChild(opcje(t, i, t.opcje, 112)); } },
    PODP: { 'miary-km': podpJedn, 'miary-ml': podpJedn, 'miary-t': podpJedn, 'miary-szacuj': podpSzac },
    odp: function (t) { return t.rodzaj === 'miary-szacuj' ? t.opcje[t.pola[0].odp] : odpJedn(t); },
    instr: [function (l) { return 'Wpisz wynik w okienko' + (l.some(function (t) { return t.opcje; }) ? ' albo dotknij odpowiedzi' : '') + '. 1 km = 1000 m, 1 l = 1000 ml, 1 t = 1000 kg.'; },
      function (l) { return 'Wpisz wynik w okienko' + (l.some(function (t) { return t.opcje; }) ? ' albo zakreśl odpowiedź' : '') + '. 1 km = 1000 m, 1 l = 1000 ml, 1 t = 1000 kg.'; }],
    cwiczyc: {
      'miary-km': 'pamiętaj: 1 km = 1000 m, pół kilometra = 500 m.',
      'miary-ml': 'pamiętaj: 1 l = 1000 ml, pół litra = 500 ml, ćwierć litra = 250 ml.',
      'miary-t': 'pamiętaj: 1 t = 1000 kg, pół tony = 500 kg.',
      'miary-szacuj': 'porównuj ze wzorcami: palec ma około 1 cm, duży krok – 1 m, torebka cukru waży 1 kg, butelka mieści 1 l.'
    }
  });

  // ================================================================== 🕐 ZEGAR

  var FM = {
    min: ['minuta', 'minuty', 'minut'], s: ['sekunda', 'sekundy', 'sekund'], h: ['godzina', 'godziny', 'godzin'], d: ['doba', 'doby', 'dób']
  };
  // zamiana: { lewa (tekst), lewaMowa, pola: [[odp, jedn]], co: 'h-min' | 'min-s' | 'd-h' | 'min-h' | 's-min' | 'hm-min', a, b }
  function genZamiana(u) {
    var poz = u.poziom, w, a, b, n;
    var latwe = [
      ['1 h', '1 godzina', 60, 'min', 'h-min', 1], ['pół godziny', 'pół godziny', 30, 'min', 'pol', 0], ['1 min', '1 minuta', 60, 's', 'min-s', 1],
      ['1 doba', '1 doba', 24, 'h', 'd-h', 1], ['kwadrans', 'kwadrans', 15, 'min', 'kw', 0]
    ];
    if (poz <= 2) {
      w = los(latwe.slice(0, poz === 1 ? 4 : 5));
      return zadZam(w[0], w[1], [[w[2], w[3]]], w[4], { a: w[5] });
    }
    var war = poz === 3 ? ['h-min', 'min-s', 'd-h', 'hm-min', 'min-h'] : ['hm-min', 'min-h', 's-min', 'd-h', 'dh-h', 'h-min'];
    w = los(war);
    var mKrok = poz === 3 ? 15 : poz === 4 ? 5 : 1;
    if (w === 'h-min') { a = li(2, poz === 3 ? 4 : 9); return zadZam(a + ' h', mw(a, FM.h), [[a * 60, 'min']], w, { a: a }); }
    if (w === 'min-s') { a = li(2, 5); return zadZam(a + ' min', mw(a, FM.min), [[a * 60, 's']], w, { a: a }); }
    if (w === 'd-h') { a = li(2, poz === 3 ? 3 : 7); return zadZam(a + ' ' + odm(a, ['doba', 'doby', 'dób']), mw(a, FM.d), [[a * 24, 'h']], w, { a: a }); }
    if (w === 'dh-h') { b = li(1, 12); return zadZam('1 doba ' + b + ' h', '1 doba i ' + mw(b, FM.h), [[24 + b, 'h']], w, { a: 1, b: b }); }
    if (w === 'hm-min') { a = li(1, poz === 3 ? 2 : 4); do { b = mKrok * li(1, Math.floor(59 / mKrok)); } while (b === 0); return zadZam(a + ' h ' + b + ' min', mw(a, FM.h) + ' ' + mw(b, FM.min), [[a * 60 + b, 'min']], w, { a: a, b: b }); }
    if (w === 'min-h') { do { n = 60 * li(1, poz === 3 ? 2 : 3) + mKrok * li(1, Math.floor(59 / mKrok)); } while (n % 60 === 0); return zadZam(n + ' min', mw(n, FM.min), [[Math.floor(n / 60), 'h'], [n % 60, 'min']], w, { a: n }); }
    do { n = 60 * li(1, 4) + (poz === 4 ? 5 * li(1, 11) : li(1, 59)); } while (n % 60 === 0);
    return zadZam(n + ' s', mw(n, FM.s), [[Math.floor(n / 60), 'min'], [n % 60, 's']], 's-min', { a: n });
  }
  var NAZ_J = { h: 'godzin', min: 'minut', s: 'sekund' };
  function zadZam(lewa, lewaMowa, pola, co, x) {
    var pyt = pola.length === 2 ? 'Ile to ' + NAZ_J[pola[0][1]] + ' i ' + NAZ_J[pola[1][1]] + '?' : 'Ile to ' + NAZ_J[pola[0][1]] + '?';
    var o = { lewa: lewa, co: co, jedn: pola.map(function (p) { return p[1]; }) };
    for (var k in x) o[k] = x[k];
    return zadanie('zegar-zamiana', 'zz:' + lewa, lewa + ' – ' + pyt.charAt(0).toLowerCase() + pyt.slice(1), lewaMowa + '. ' + pyt, pola.map(function (p) { return { odp: p[0] }; }), o);
  }
  function kartaZam(t, i, k) {
    var r = [tekst(t.lewa), el('span', { class: 'znak', text: '=' })];
    t.pola.forEach(function (p, j) { r.push(T.pole(t, i, j, { dl: 3, aria: NAZ_J[t.jedn[j]] })); r.push(jedn(t.jedn[j])); });
    k.appendChild(el('div', { class: 'tm-rownanie pd-zam' }, r));
  }
  function podpZam(t) {
    if (t.a === 1 && (t.co === 'h-min' || t.co === 'min-s' || t.co === 'd-h')) {   // sam fakt – wyprowadzamy go z tarczy zegara
      var tarcza = { typ: 'tm-zegar', h: 12, m: 0 }, k1 = [];
      if (t.co === 'd-h') {
        k1.push(krok('Krótka wskazówka obiega całą tarczę w 12 godzin.', tarcza));
        k1.push(krok('W ciągu doby (dzień i noc) obiega tarczę dwa razy.', tarcza, ['2 × 12 = ?']));
      } else {
        k1.push(krok('Na tarczy jest 12 dużych kresek. Między sąsiednimi kreskami jest ' + (t.co === 'h-min' ? '5 minut' : '5 sekund') + '.', tarcza));
        k1.push(krok(t.co === 'h-min' ? 'Długa wskazówka obiega całą tarczę w godzinę – mija 12 razy po 5 minut.' : 'Wskazówka sekundowa obiega tarczę w minutę – mija 12 razy po 5 sekund.', tarcza, ['12 × 5 = ?']));
      }
      k1.push(krok('Policz piątkami albo dwunastkami – sprawdź wynik na tarczy.', null, [t.co === 'd-h' ? '12 + 12 = ?' : '5, 10, 15, 20, …']));
      return { metoda: { id: 'pd-czas', nazwa: 'Liczymy na tarczy' }, kroki: k1, zadanie: t.polecenie };
    }
    var k = [], godz = pr({ co: 'pasek', calosc: 60, podz: 4, et: '1 godzina = 60 minut', paski: [{ v: 60, etV: '60 min' }] });
    var min = pr({ co: 'pasek', calosc: 60, podz: 4, et: '1 minuta = 60 sekund', paski: [{ v: 60, etV: '60 s' }] });
    var doba = pr({ co: 'pasek', calosc: 24, podz: 2, et: '1 doba = 24 godziny', paski: [{ v: 24, etV: '24 h' }] });
    if (t.co === 'pol' || t.co === 'kw') {
      k.push(krok('Godzina to 60 minut. Pasek dzielimy na ' + (t.co === 'pol' ? '2 równe części' : '4 równe części (kwadranse)') + '.', pr({ co: 'pasek', calosc: 60, podz: t.co === 'pol' ? 2 : 4, et: '1 godzina = 60 minut', paski: [{ v: t.co === 'pol' ? 30 : 15, etV: '?' }] })));
      k.push(krok('Podziel 60 minut.', null, [t.co === 'pol' ? '60 : 2 = ?' : '60 : 4 = ?']));
    } else if (t.co === 'd-h' || t.co === 'dh-h') {
      k.push(krok('Doba to cały dzień i noc: 24 godziny.', doba));
      k.push(krok(t.co === 'dh-h' ? 'Do 24 godzin dolicz ' + mw(t.b, FM.h) + '.' : 'Każda doba to 24 godziny – dodaj tyle razy, ile jest dób.', null, [t.co === 'dh-h' ? '24 + ' + t.b + ' = ?' : Array(t.a + 1).join('24 + ').slice(0, -3) + ' = ?']));
    } else if (t.co === 'min-s' || t.co === 's-min') {
      k.push(krok('Minuta to 60 sekund.', min));
      if (t.co === 'min-s') k.push(krok('Każda minuta to 60 sekund – licz po 60.', null, [t.a + ' × 60 = ?']));
      else k.push(krok('Odliczaj po 60 sekund: każde 60 s to 1 minuta. Co zostanie (mniej niż 60), to sekundy.', null, ['60, 120, 180, 240, …', t.a + ' s = ? min ? s']));
    } else {
      k.push(krok('Godzina to 60 minut.', godz));
      if (t.co === 'h-min') k.push(krok('Każda godzina to 60 minut – licz po 60.', null, [t.a + ' × 60 = ?']));
      else if (t.co === 'hm-min') k.push(krok('Najpierw zamień godziny na minuty, potem dolicz pozostałe minuty.', null, [t.a + ' h = ' + t.a + ' × 60 min', t.a + ' × 60 + ' + t.b + ' = ?']));
      else k.push(krok('Odliczaj po 60 minut: każde 60 min to 1 godzina. Co zostanie (mniej niż 60), to minuty.', null, ['60, 120, 180, …', t.a + ' min = ? h ? min']));
    }
    k.push(krok('Sprawdź: zamień wynik z powrotem i porównaj z tym, co było w zadaniu.', null, [t.lewa + ' = ?']));
    return { metoda: { id: 'pd-czas', nazwa: 'Godzina = 60 minut' }, kroki: k, zadanie: t.polecenie };
  }

  // Rozkład jazdy
  function genRozklad(u) {
    var poz = u.poziom, krokM = poz <= 2 ? 30 : poz === 3 ? 15 : poz === 4 ? 5 : 1, kursy = [], m = 60 * li(6, 7) + krokM * li(0, Math.floor(59 / krokM));
    var jazda = poz <= 2 ? los([30, 60]) : poz === 3 ? los([15, 30, 45]) : poz === 4 ? 5 * li(3, 11) : li(12, 50);
    for (var i = 0; i < 4; i++) {
      kursy.push([m, m + jazda]);
      m += poz <= 2 ? los([30, 60]) : poz === 3 ? los([15, 30, 45]) : poz === 4 ? 5 * li(3, 9) : li(12, 40);
    }
    var war = poz <= 2 ? ['najblizszy', 'jazda'] : ['najblizszy', 'jazda', 'czekasz'], w = los(war), j = li(1, 3), ty;
    if (w === 'jazda') {
      j = li(0, 3);
      return zadanie('zegar-rozklad', 'zr:j:' + kursy[j][0] + ':' + jazda, 'Ile minut jedzie autobus, który odjeżdża o ' + hm(kursy[j][0]) + '?',
        'Popatrz na rozkład jazdy. Ile minut jedzie autobus, który odjeżdża o ' + hm(kursy[j][0]) + '?', [{ odp: jazda }], { wariant: w, kursy: kursy, j: j });
    }
    var odstep = kursy[j][0] - kursy[j - 1][0], g = poz <= 2 ? 10 : poz <= 4 ? 5 : 1, wcz = g * li(1, Math.floor(odstep / g) - 1);   // przychodzisz między odjazdami
    ty = kursy[j - 1][0] + wcz;   // jesteś po odjeździe kursu j−1, przed kursem j
    if (w === 'najblizszy') return zadanie('zegar-rozklad', 'zr:n:' + ty + ':' + kursy[j][0], 'Jesteś na przystanku Dom o ' + hm(ty) + '. O której odjedzie najbliższy autobus?',
      'Jesteś na przystanku Dom o ' + hm(ty) + '. Popatrz na rozkład. O której odjedzie najbliższy autobus?', [{ odp: Math.floor(kursy[j][0] / 60) }, { odp: kursy[j][0] % 60 }], { wariant: w, kursy: kursy, j: j, ty: ty });
    return zadanie('zegar-rozklad', 'zr:c:' + ty + ':' + kursy[j][0], 'Jest ' + hm(ty) + ', stoisz na przystanku Dom. Ile minut poczekasz na najbliższy autobus?',
      'Jest ' + hm(ty) + ', stoisz na przystanku Dom. Popatrz na rozkład. Ile minut poczekasz na najbliższy autobus?', [{ odp: kursy[j][0] - ty }], { wariant: w, kursy: kursy, j: j, ty: ty });
  }
  function kartaRozklad(t, i, k) {
    k.appendChild(rys(PD.rozklad({ kursy: t.kursy }), 'pd-svg-rozklad', 'rozkład jazdy'));
    if (t.wariant === 'najblizszy') k.appendChild(wiersz([el('span', { class: 'odpowiedz-etykieta', text: 'Odjazd:' }), T.pole(t, i, 0, { dl: 2, aria: 'godzina' }), el('span', { class: 'znak', text: ':' }), T.pole(t, i, 1, { dl: 2, aria: 'minuty', dwie: true })]));
    else k.appendChild(wiersz([el('span', { class: 'odpowiedz-etykieta', text: t.wariant === 'jazda' ? 'Jazda trwa:' : 'Poczekasz:' }), T.pole(t, i, 0, { dl: 2, aria: 'minuty' }), jedn('min')]));
  }
  function podpRozklad(t) {
    var k = [], kur = t.kursy[t.j];
    if (t.wariant === 'jazda') {
      k.push(krok('Znajdź w lewej kolumnie odjazd o ' + hm(kur[0]) + '. W tym samym wierszu, po prawej, jest godzina przyjazdu.', pr({ co: 'rozklad', kursy: t.kursy, zazn: t.j })));
      var pelna = Math.ceil((kur[0] + 1) / 60) * 60, przez = pelna < kur[1] && kur[0] % 60 !== 0;
      var pkt = [{ v: kur[0], et: hm(kur[0]), kolor: NIEB }, { v: kur[1], et: hm(kur[1]), kolor: ZIEL }];
      if (przez) pkt.splice(1, 0, { v: pelna, et: hm(pelna) });
      k.push(krok(przez ? 'Licz minuty na osi czasu: najpierw do pełnej godziny ' + hm(pelna) + ', potem dalej.' : 'Licz minuty na osi czasu od odjazdu do przyjazdu.',
        { typ: 'tm-os', punkty: pkt, skoki: przez ? [{ od: kur[0], do: pelna, et: '?' }, { od: pelna, do: kur[1], et: '?' }] : [{ od: kur[0], do: kur[1], et: '?' }] }, [hm(kur[0]) + ' → ' + hm(kur[1]) + ' = ? min']));
      k.push(krok('Sprawdź: do godziny odjazdu dodaj policzone minuty – musi wyjść godzina przyjazdu.', null, [hm(kur[0]) + ' + ? min = ' + hm(kur[1])]));
      return { metoda: { id: 'pd-rozklad', nazwa: 'Rozkład jazdy' }, kroki: k, zadanie: t.polecenie };
    }
    k.push(krok('Godziny w rozkładzie idą po kolei – od najwcześniejszej do najpóźniejszej.', pr({ co: 'rozklad', kursy: t.kursy, bezPrz: true })));
    k.push(krok('Szukaj pierwszego odjazdu, który jest PÓŹNIEJ niż ' + hm(t.ty) + '. Autobusy, które odjechały wcześniej, już Ci uciekły.',
      { typ: 'tm-os', punkty: t.kursy.map(function (q) { return { v: q[0], et: hm(q[0]) }; }).concat([{ v: t.ty, et: 'Ty: ' + hm(t.ty), kolor: POM }]) }));
    if (t.wariant === 'czekasz') k.push(krok('Teraz policz minuty od ' + hm(t.ty) + ' do tego odjazdu.', null, [hm(t.ty) + ' → ? = ? min']));
    else k.push(krok('Przepisz ten odjazd: godzina (przed dwukropkiem) do pierwszego okienka, minuty do drugiego.', null, ['? : ??']));
    return { metoda: { id: 'pd-rozklad', nazwa: 'Rozkład jazdy' }, kroki: k, zadanie: t.polecenie };
  }

  dolacz('zegar', {
    rodzaje: {
      'zegar-zamiana': { ikona: '⏱️', nazwa: 'Godziny, minuty, sekundy', opis: '1 h = 60 min, 1 min = 60 s, doba = 24 h.', opisFormularz: '2 h = ? min, 90 min = ? h ? min, doba = ? h' },
      'zegar-rozklad': { ikona: '🚌', nazwa: 'Rozkład jazdy', opis: 'Szukaj pierwszego odjazdu po Twojej godzinie.', opisFormularz: 'jesteś na przystanku o 8:10 – kiedy najbliższy autobus? ile trwa jazda?' }
    },
    GEN: { 'zegar-zamiana': genZamiana, 'zegar-rozklad': genRozklad },
    KARTY: { 'zegar-zamiana': kartaZam, 'zegar-rozklad': kartaRozklad },
    PODP: { 'zegar-zamiana': podpZam, 'zegar-rozklad': podpRozklad },
    duza: function (r) { return r === 'zegar-rozklad'; },
    odp: function (t) {
      if (t.rodzaj === 'zegar-zamiana') return t.pola.map(function (p, j) { return p.odp + ' ' + t.jedn[j]; }).join(' ');
      return t.wariant === 'najblizszy' ? t.pola[0].odp + ':' + T.pad(t.pola[1].odp) : t.pola[0].odp + ' min';
    },
    instr: [function (nowe) { return '1 h = 60 min, 1 min = 60 s, doba = 24 h.' + (nowe.some(function (t) { return t.wariant === 'najblizszy'; }) ? ' Godzinę odjazdu wpisz w pierwsze okienko, minuty w drugie.' : ''); },
      function () { return '1 h = 60 min, 1 min = 60 s, doba = 24 h.'; }],
    cwiczyc: {
      'zegar-zamiana': 'pamiętaj: 1 h = 60 min, 1 min = 60 s, doba = 24 h; godziny na minuty – licz po 60.',
      'zegar-rozklad': 'szukaj w rozkładzie pierwszego odjazdu po Twojej godzinie; czas jazdy licz od odjazdu do przyjazdu – najpierw do pełnej godziny.'
    }
  });

  // ================================================================== 💰 PIENIĄDZE

  var ZL = ['złoty', 'złote', 'złotych'], GR = ['grosz', 'grosze', 'groszy'];
  function kwMowa(g) { var z = Math.floor(g / 100), r = g % 100; return (z ? mw(z, ZL) : '') + (z && r ? ' ' : '') + (r ? mw(r, GR) : '') || '0 złotych'; }
  function kwTekst(g) { var z = Math.floor(g / 100), r = g % 100; return (z ? z + ' zł' : '') + (z && r ? ' ' : '') + (r ? r + ' gr' : '') || '0 zł'; }
  function cenaMowa(g) { return Math.floor(g / 100) + ' przecinek ' + T.pad(g % 100) + ' złotego'; }
  PD.kwTekst = kwTekst;
  function poz4(u) { return u.poziom >= 4 ? 4 : u.poziom; }
  function grosze(poz) { return poz <= 2 ? los([0, 50, 50]) : poz === 3 ? 10 * li(1, 9) : los([li(1, 99), li(1, 99), li(1, 9)]); }
  function cena(poz, maxZl) { var g; do { g = 100 * li(poz === 3 ? 0 : 1, maxZl) + grosze(poz); } while (g < 10); return g; }

  function genCena(u) {
    var poz = poz4(u), g = cena(poz, poz === 1 ? 20 : poz === 2 ? 99 : poz === 3 ? 9 : 99), w = Util.random() < 0.5 ? 'metka' : 'zapis';
    if (poz >= 3 && Util.random() < 0.25) g = 100 * li(1, 9) + li(1, 9);   // 4,05 zł – grosze jednocyfrowe
    var pola = [{ odp: Math.floor(g / 100) }, { odp: g % 100 }];
    if (w === 'metka') return zadanie('pien-cena', 'pc:m:' + g, 'Na metce jest cena ' + cenaTekst(g) + '. Ile to złotych i groszy?', 'Na metce jest cena ' + cenaMowa(g) + '. Ile to złotych i ile groszy?', pola, { wariant: w, g: g });
    return zadanie('pien-cena', 'pc:z:' + g, 'Zapisz cenę ' + kwTekst(g) + ' tak jak na metce – z przecinkiem.', 'Zapisz cenę ' + kwMowa(g) + ' tak jak na metce, z przecinkiem.', pola, { wariant: w, g: g });
  }
  function kartaCena(t, i, k) {
    if (t.wariant === 'metka') {
      k.appendChild(rys(PD.metki({ rzeczy: [['', t.g]] }), 'pd-svg-metka', cenaTekst(t.g)));
      k.appendChild(wiersz([T.pole(t, i, 0, { dl: 2, aria: 'złote' }), jedn('zł'), T.pole(t, i, 1, { dl: 2, aria: 'grosze' }), jedn('gr')]));
      return;
    }
    k.appendChild(el('div', { class: 'tm-rownanie pd-zapis' }, [tekst(kwTekst(t.g)), el('span', { class: 'znak', text: '=' })]));
    k.appendChild(wiersz([el('span', { class: 'pd-metka-ramka' }, [T.pole(t, i, 0, { dl: 2, aria: 'złote' }), el('span', { class: 'pd-przecinek', text: ',' }), T.pole(t, i, 1, { dl: 2, aria: 'grosze', dwie: true }), jedn('zł')])]));
  }
  function podpCena(t) {
    var k = [], wz = t.g === 320 ? 650 : 320, g1 = t.g === 305 ? 407 : 305;
    k.push(krok('Przed przecinkiem są złote, po przecinku – grosze. Na przykład ' + cenaTekst(wz) + ' to ' + kwTekst(wz) + '.', pr({ co: 'metki', rzeczy: [['przykład', wz]], kolory: true }), [cenaTekst(wz) + ' = ' + kwTekst(wz)]));
    k.push(krok('Grosze zapisujemy zawsze dwiema cyframi: ' + kwTekst(g1) + ' to ' + cenaTekst(g1) + ', a 5 gr bez złotych to 0,05 zł.', pr({ co: 'metki', rzeczy: [['przykład', g1]], kolory: true }), [kwTekst(g1) + ' = ' + cenaTekst(g1)]));
    k.push(krok(t.wariant === 'metka' ? 'Teraz Twoja metka: ile jest przed przecinkiem, ile po przecinku?' : 'Teraz Twoja cena: złote wpisz przed przecinkiem, grosze – po przecinku (dwie cyfry).', null,
      [t.wariant === 'metka' ? cenaTekst(t.g) + ' = ? zł ? gr' : kwTekst(t.g) + ' = ?,?? zł']));
    return { metoda: { id: 'pd-cena', nazwa: 'Cena na metce' }, kroki: k, zadanie: t.polecenie };
  }

  // [nazwa, cena od, cena do (grosze), liczba mnoga (2–4), forma „droższy/droższa/droższe”, kupujesz: … (biernik, gdy inny)]
  var TOWARY = [['bułka', 80, 150, 'bułki', 'droższa', 'bułkę'], ['lizak', 150, 300, 'lizaki', 'droższy'], ['sok', 250, 500, 'soki', 'droższy'], ['zeszyt', 200, 600, 'zeszyty', 'droższy'],
    ['długopis', 150, 400, 'długopisy', 'droższy'], ['chleb', 400, 700, 'chleby', 'droższy'], ['mleko', 300, 500, 'kartony mleka', 'droższe'], ['czekolada', 400, 800, 'czekolady', 'droższa', 'czekoladę'],
    ['gumka', 100, 250, 'gumki', 'droższa', 'gumkę'], ['jogurt', 150, 350, 'jogurty', 'droższy']];
  function cenaTowaru(tw, poz) {
    var g, p = 0;
    do { g = 100 * li(Math.floor(tw[1] / 100), Math.floor(tw[2] / 100)) + grosze(poz); p++; } while ((g < tw[1] || g > tw[2] || g % 100 === 0 && poz >= 3) && p < 50);
    if (g < 10) g = tw[1];
    return g;
  }
  function genZlGr(u) {
    var bier = function (x) { return x[5] || x[0]; };
    var poz = poz4(u), war = poz <= 2 ? ['razem'] : ['razem', 'razem', 'razy', 'roznica'], w = los(war), tw = mieszaj(TOWARY), a, b, n;
    for (var p = 0; p < 60; p++) {
      a = cenaTowaru(tw[0], poz); b = cenaTowaru(tw[1], poz);
      var przen = (a % 100) + (b % 100) >= 100;
      if (w === 'razem' && (poz === 4 || !przen)) break;   // przejście przez złotówkę dopiero na poziomie 4
      if (w === 'roznica' && a !== b && (poz === 4 || Math.max(a, b) % 100 >= Math.min(a, b) % 100)) break;
      if (w === 'razy') { n = li(2, poz === 4 ? 4 : 3); if (poz === 4 || (a % 100) * n < 100) break; }
    }
    if (w === 'razem') return zadanie('pien-zlgr', 'pz:r:' + tw[0][0] + a + tw[1][0] + b, 'Kupujesz: ' + bier(tw[0]) + ' i ' + bier(tw[1]) + '. Ile zapłacisz razem?',
      'Kupujesz ' + bier(tw[0]) + ' za ' + kwMowa(a) + ' i ' + bier(tw[1]) + ' za ' + kwMowa(b) + '. Ile zapłacisz razem?', [{ odp: Math.floor((a + b) / 100) }, { odp: (a + b) % 100 }], { wariant: w, rzeczy: [[tw[0][0], a], [tw[1][0], b]] });
    if (w === 'razy') return zadanie('pien-zlgr', 'pz:x:' + tw[0][0] + a + 'x' + n, 'Kupujesz ' + n + ' ' + tw[0][3] + ' w tej cenie. Ile zapłacisz?',
      'Kupujesz ' + n + ' ' + tw[0][3] + ', ' + (tw[0][4] === 'droższa' ? 'każda' : 'każdy') + ' za ' + kwMowa(a) + '. Ile zapłacisz?', [{ odp: Math.floor(a * n / 100) }, { odp: a * n % 100 }], { wariant: w, rzeczy: [[tw[0][0], a]], n: n });
    var dr = a > b ? 0 : 1, rz = [[tw[0][0], a], [tw[1][0], b]], drozszy = tw[dr][4];
    return zadanie('pien-zlgr', 'pz:o:' + tw[0][0] + a + tw[1][0] + b, 'O ile ' + rz[dr][0] + ' jest ' + drozszy + ' niż ' + rz[1 - dr][0] + '?',
      'O ile ' + rz[dr][0] + ' za ' + kwMowa(rz[dr][1]) + ' jest ' + drozszy + ' niż ' + rz[1 - dr][0] + ' za ' + kwMowa(rz[1 - dr][1]) + '?', [{ odp: Math.floor(Math.abs(a - b) / 100) }, { odp: Math.abs(a - b) % 100 }], { wariant: w, rzeczy: rz, dr: dr });
  }
  function kartaZlGr(t, i, k) {
    k.appendChild(rys(PD.metki({ rzeczy: t.rzeczy, razy: t.n }), t.rzeczy.length === 2 ? 'pd-svg-metki2' : 'pd-svg-metka', t.rzeczy.map(function (r) { return r[0] + ' ' + cenaTekst(r[1]); }).join(', ')));
    k.appendChild(wiersz([el('span', { class: 'odpowiedz-etykieta', text: t.wariant === 'roznica' ? 'Różnica:' : 'Razem:' }), T.pole(t, i, 0, { dl: 2, aria: 'złote' }), jedn('zł'), T.pole(t, i, 1, { dl: 2, aria: 'grosze' }), jedn('gr')]));
  }
  function podpZlGr(t) {
    var k = [], r = t.rzeczy, zl = function (g) { return Math.floor(g / 100); }, gr = function (g) { return g % 100; };
    k.push(krok('Zamień ceny z metek na złote i grosze: przed przecinkiem złote, po przecinku grosze.', pr({ co: 'metki', rzeczy: r, kolory: true, razy: t.n }), r.map(function (q) { return cenaTekst(q[1]) + ' = ' + zl(q[1]) + ' zł ' + gr(q[1]) + ' gr'; })));
    if (t.wariant === 'razem') {
      k.push(krok('Dodaj osobno: złote do złotych, grosze do groszy.', pr({ co: 'metki', rzeczy: r, kolory: true }), [zl(r[0][1]) + ' zł + ' + zl(r[1][1]) + ' zł = ? zł', gr(r[0][1]) + ' gr + ' + gr(r[1][1]) + ' gr = ? gr']));
      if (gr(r[0][1]) + gr(r[1][1]) >= 100) k.push(krok('Groszy wyszło 100 albo więcej – 100 gr to 1 zł. Zamień i dolicz złotówkę do złotych.', null, ['100 gr = 1 zł']));
    } else if (t.wariant === 'razy') {
      k.push(krok('Pomnóż osobno: złote razy ' + t.n + ' i grosze razy ' + t.n + '.', pr({ co: 'metki', rzeczy: r, kolory: true, razy: t.n }), [zl(r[0][1]) + ' zł × ' + t.n + ' = ? zł', gr(r[0][1]) + ' gr × ' + t.n + ' = ? gr']));
      if (gr(r[0][1]) * t.n >= 100) k.push(krok('Groszy wyszło 100 albo więcej – każde 100 gr zamień na 1 zł.', null, ['100 gr = 1 zł']));
    } else {
      var A = r[t.dr][1], Bc = r[1 - t.dr][1];
      k.push(krok('Od droższej ceny odejmij tańszą: złote od złotych, grosze od groszy.', pr({ co: 'metki', rzeczy: r, kolory: true }), [zl(A) + ' zł − ' + zl(Bc) + ' zł = ? zł', gr(A) + ' gr − ' + gr(Bc) + ' gr = ? gr']));
      if (gr(A) < gr(Bc)) k.push(krok('Groszy jest za mało, żeby odjąć. Rozmień 1 zł na 100 gr: złotych będzie o 1 mniej, groszy o 100 więcej.', null, [zl(A) + ' zł ' + gr(A) + ' gr = ' + (zl(A) - 1) + ' zł ' + (gr(A) + 100) + ' gr']));
    }
    return { metoda: { id: 'pd-zlgr', nazwa: 'Złote osobno, grosze osobno' }, kroki: k, zadanie: t.polecenie };
  }

  dolacz('pieniadze', {
    rodzaje: {
      'pien-cena': { ikona: '🏷️', nazwa: 'Cena na metce', opis: 'Przed przecinkiem złote, po przecinku grosze.', opisFormularz: '4,50 zł = ? zł ? gr i odwrotnie: 4 zł 5 gr = 4,05 zł' },
      'pien-zlgr': { ikona: '🧮', nazwa: 'Złote i grosze osobno', opis: 'Złote do złotych, grosze do groszy.', opisFormularz: 'bułka 1,20 zł i sok 2,50 zł – ile razem? (liczymy bez przecinka)' }
    },
    GEN: { 'pien-cena': genCena, 'pien-zlgr': genZlGr },
    KARTY: { 'pien-cena': kartaCena, 'pien-zlgr': kartaZlGr },
    PODP: { 'pien-cena': podpCena, 'pien-zlgr': podpZlGr },
    odp: function (t) {
      var g = t.pola[0].odp * 100 + t.pola[1].odp;
      return t.rodzaj === 'pien-cena' && t.wariant === 'zapis' ? cenaTekst(g) : kwTekst(g);
    },
    instr: [function () { return 'Złote wpisuj w pierwsze okienko, grosze w drugie.'; }, function () { return 'Złote wpisuj w pierwsze okienko, grosze w drugie.'; }],
    cwiczyc: {
      'pien-cena': 'na metce przed przecinkiem są złote, po przecinku grosze; grosze piszemy zawsze dwiema cyframi (4,05 zł).',
      'pien-zlgr': 'licz osobno złote i osobno grosze; 100 gr to 1 zł.'
    }
  });

  window.Podstawa = PD;
})();
