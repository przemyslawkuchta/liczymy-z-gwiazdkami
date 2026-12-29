/* wzory.js – temat „🔴🔵 Wzory i porządki” (15.12.2026). Rdzeń: tematy.js.
   Podstawa programowa kl. 1: dostrzega regularności i kontynuuje rytm, klasyfikuje obiekty, porządkuje (seriacja).
   Rodzaje zadań:
     wz-rytm      – dokończ rytm (kolory, kształty, obrazki; wyżej także liczby co 2, 5, 10, w dół),
     wz-brak      – brakujący element w środku rytmu,
     wz-niepasuje – co nie pasuje: jeden obrazek różni się cechą (kolor, kształt, rodzaj, wielkość),
     wz-sortuj    – sortowanie do pudełek według jednej cechy (dotknij obrazka, potem pudełka),
     wz-porzadek  – ułóż od najmniejszego do największego (wielkość, długość pasków, liczby).
   Mało czytania, dużo obrazków: elementy to kształty SVG albo emoji. Wszystko obsługuje się dotykiem.
   Element: { f: kształt, k: kolor, r: wielkość } albo { e: emoji, nz: nazwa, kat: rodzaj } albo { liczba } albo { pasek, k }. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los, krok = T.krok;
  var Z = {};

  var TUSZ = '#232a36', ZOLTY = '#f2c200', SZARY = '#9aa3b5';

  // kolory o różnej jasności – rytm kolorów da się odróżnić także na wydruku czarno-białym
  var KOLORY = {
    cz: { hex: '#e53935', n: ['czerwony', 'czerwona', 'czerwone'], mn: 'czerwone' },
    ni: { hex: '#1f4fd1', n: ['niebieski', 'niebieska', 'niebieskie'], mn: 'niebieskie' },
    zo: { hex: '#ffd21f', n: ['żółty', 'żółta', 'żółte'], mn: 'żółte' },
    zi: { hex: '#2e9d4f', n: ['zielony', 'zielona', 'zielone'], mn: 'zielone' }
  };
  var KSZTALTY = {   // r: rodzaj gramatyczny (0 m, 1 ż, 2 n)
    kolo: { n: 'kółko', r: 2, mn: 'kółka' },
    kwadrat: { n: 'kwadrat', r: 0, mn: 'kwadraty' },
    trojkat: { n: 'trójkąt', r: 0, mn: 'trójkąty' },
    gwiazda: { n: 'gwiazdka', r: 1, mn: 'gwiazdki' },
    serce: { n: 'serce', r: 2, mn: 'serca' }
  };
  var RODZAJE = {
    owoce: { nazwa: 'owoce', el: [['🍎', 'jabłko'], ['🍐', 'gruszka'], ['🍌', 'banan'], ['🍓', 'truskawka'], ['🍇', 'winogrona'], ['🍒', 'wiśnie']] },
    pojazdy: { nazwa: 'pojazdy', el: [['🚗', 'auto'], ['🚌', 'autobus'], ['🚲', 'rower'], ['🚂', 'pociąg'], ['🚜', 'traktor'], ['🚀', 'rakieta']] },
    zwierzeta: { nazwa: 'zwierzęta', el: [['🐶', 'pies'], ['🐱', 'kot'], ['🐰', 'królik'], ['🐻', 'miś'], ['🐸', 'żaba'], ['🐷', 'świnka']] },
    warzywa: { nazwa: 'warzywa', el: [['🥕', 'marchewka'], ['🥦', 'brokuł'], ['🌽', 'kukurydza'], ['🥒', 'ogórek'], ['🍆', 'bakłażan'], ['🥔', 'ziemniak']] },
    ubrania: { nazwa: 'ubrania', el: [['👕', 'koszulka'], ['👖', 'spodnie'], ['🧦', 'skarpetki'], ['🧢', 'czapka'], ['👗', 'sukienka'], ['🧤', 'rękawiczki']] }
  };
  // pary rodzajów: proste – bardzo różne, wyżej – bliższe sobie (owoce i warzywa)
  var PARY_PROSTE = [['owoce', 'pojazdy'], ['zwierzeta', 'ubrania'], ['owoce', 'zwierzeta'], ['pojazdy', 'ubrania']];
  var PARY = PARY_PROSTE.concat([['owoce', 'warzywa'], ['zwierzeta', 'pojazdy'], ['warzywa', 'ubrania']]);

  Z.KOLORY = KOLORY; Z.KSZTALTY = KSZTALTY; Z.RODZAJE = RODZAJE;

  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 18) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || TUSZ) + '"' + (o.dom ? ' dominant-baseline="central"' : '') + '>' + esc(s) + '</text>';
  }
  function tasuj(t) { return Util.tasuj(t.slice()); }
  function kopia(x) { var o = {}; for (var k in x) o[k] = x[k]; return o; }
  function powt(x, n) { var t = []; for (var i = 0; i < n; i++) t.push(x); return t; }

  // ------------------------------------------------------------------ elementy

  function ksztalt(f, k) { return { f: f, k: k }; }
  function obrazek(kat, i) { var p = RODZAJE[kat].el[i]; return { e: p[0], nz: p[1], kat: kat }; }
  Z.id = function (x) {
    if (!x) return '';
    if (x.liczba != null) return 'L' + x.liczba;
    if (x.pasek != null) return 'P' + x.pasek;
    return (x.e || x.f + ':' + x.k) + (x.r && x.r !== 1 ? '@' + x.r : '');
  };
  // rodzaj gramatyczny nazw obrazków (0 – mały, brak na liście; 1 – mała; 2 – małe, też w liczbie mnogiej)
  var RODZAJ_NAZWY = { 'jabłko': 2, 'gruszka': 1, 'truskawka': 1, 'winogrona': 2, 'wiśnie': 2, 'auto': 2, 'rakieta': 1, 'żaba': 1, 'świnka': 1, 'marchewka': 1, 'kukurydza': 1, 'koszulka': 1, 'spodnie': 2, 'skarpetki': 2, 'czapka': 1, 'sukienka': 1, 'rękawiczki': 2 };
  Z.nazwa = function (x) {
    if (x.liczba != null) return String(x.liczba);
    if (x.pasek != null) return KOLORY[x.k].n[0] + ' pasek';
    var przym = function (r) { return !x.r || x.r >= 1 ? '' : (x.r < 0.6 ? ['mały', 'mała', 'małe'][r] : ['średni', 'średnia', 'średnie'][r]) + ' '; };
    if (x.e) return przym(RODZAJ_NAZWY[x.nz] || 0) + x.nz;
    var s = KSZTALTY[x.f];
    return przym(s.r) + KOLORY[x.k].n[s.r] + ' ' + s.n;
  };

  function gwiazda(cx, cy, R) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R;
      p.push(n1(cx + r * Math.cos(a)) + ',' + n1(cy + r * Math.sin(a)));
    }
    return p.join(' ');
  }
  // Jeden element wyśrodkowany w (cx, cy); R – promień pełnej wielkości (r = 1).
  Z.rysEl = function (x, cx, cy, R, o) {
    o = o || {};
    var r = R * (x.r || 1), kol = x.k ? KOLORY[x.k].hex : '#fff', obr = ' stroke="' + (o.obrys || TUSZ) + '" stroke-width="' + n1(Math.max(1.6, R * 0.09)) + '" stroke-linejoin="round"';
    if (o.wzor) { kol = '#fff'; obr = ' stroke="' + SZARY + '" stroke-width="' + n1(R * 0.1) + '" stroke-dasharray="' + n1(R * 0.25) + ' ' + n1(R * 0.15) + '" stroke-linejoin="round"'; }
    if (x.luka) {
      return '<rect x="' + n1(cx - R) + '" y="' + n1(cy - R) + '" width="' + n1(2 * R) + '" height="' + n1(2 * R) + '" rx="' + n1(R * 0.25) + '" fill="#fff8d6" stroke="' + (x.kol || '#c99a00') + '" stroke-width="' + n1(R * 0.08) + '" stroke-dasharray="' + n1(R * 0.22) + ' ' + n1(R * 0.14) + '"/>' +
        (x.et ? txt(cx, cy + R * 0.38, x.et, { size: n1(R * 1.1), fill: x.kol || '#b07d00' }) : '');
    }
    if (x.liczba != null) {
      return '<rect x="' + n1(cx - R) + '" y="' + n1(cy - R * 0.8) + '" width="' + n1(2 * R) + '" height="' + n1(1.6 * R) + '" rx="' + n1(R * 0.25) + '" fill="#eef3ff" stroke="#5b7fd6" stroke-width="' + n1(R * 0.07) + '"/>' +
        txt(cx, cy + R * 0.36, String(x.liczba), { size: n1(R * (String(x.liczba).length > 2 ? 0.8 : 1)), fill: TUSZ });
    }
    if (x.e) return '<text x="' + n1(cx) + '" y="' + n1(cy + r * 0.62) + '" font-size="' + n1(r * 1.75) + '" text-anchor="middle">' + x.e + '</text>';
    if (x.f === 'kolo') return '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(r * 0.9) + '" fill="' + kol + '"' + obr + '/>';
    if (x.f === 'kwadrat') return '<rect x="' + n1(cx - r * 0.8) + '" y="' + n1(cy - r * 0.8) + '" width="' + n1(r * 1.6) + '" height="' + n1(r * 1.6) + '" rx="' + n1(r * 0.08) + '" fill="' + kol + '"' + obr + '/>';
    if (x.f === 'trojkat') return '<polygon points="' + n1(cx) + ',' + n1(cy - r * 0.92) + ' ' + n1(cx + r * 0.95) + ',' + n1(cy + r * 0.75) + ' ' + n1(cx - r * 0.95) + ',' + n1(cy + r * 0.75) + '" fill="' + kol + '"' + obr + '/>';
    if (x.f === 'gwiazda') return '<polygon points="' + gwiazda(cx, cy + r * 0.06, r * 0.98) + '" fill="' + kol + '"' + obr + '/>';
    if (x.f === 'serce') {
      var s = r * 0.95;
      return '<path d="M' + n1(cx) + ' ' + n1(cy + s * 0.85) + ' C' + n1(cx - s * 1.3) + ' ' + n1(cy - s * 0.05) + ' ' + n1(cx - s * 0.75) + ' ' + n1(cy - s * 1.05) + ' ' + n1(cx) + ' ' + n1(cy - s * 0.45) +
        ' C' + n1(cx + s * 0.75) + ' ' + n1(cy - s * 1.05) + ' ' + n1(cx + s * 1.3) + ' ' + n1(cy - s * 0.05) + ' ' + n1(cx) + ' ' + n1(cy + s * 0.85) + 'Z" fill="' + kol + '"' + obr + '/>';
    }
    return '';
  };
  var PASEK_J = 22;   // długość jednej jednostki paska (w pikselach rysunku)
  function rysPasek(x, x0, cy, h, j) {
    j = j || PASEK_J;
    var out = '<rect x="' + n1(x0) + '" y="' + n1(cy - h / 2) + '" width="' + n1(x.pasek * j) + '" height="' + n1(h) + '" rx="' + n1(h * 0.25) + '" fill="' + KOLORY[x.k].hex + '" stroke="' + TUSZ + '" stroke-width="2"/>';
    for (var i = 1; i < x.pasek; i++) out += '<line x1="' + n1(x0 + i * j) + '" y1="' + n1(cy - h / 2 + 3) + '" x2="' + n1(x0 + i * j) + '" y2="' + n1(cy + h / 2 - 3) + '" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>';
    return out;
  }
  // Mały SVG z jednym elementem (karta zadania).
  function elSvg(x, kl) {
    if (x.pasek != null) {
      var W = 10 * PASEK_J + 8;
      return '<svg class="wz-svg wz-svg-pasek' + (kl ? ' ' + kl : '') + '" viewBox="0 0 ' + W + ' 34" role="img" aria-label="' + esc(Z.nazwa(x)) + '">' + rysPasek(x, 4, 17, 26) + '</svg>';
    }
    return '<svg class="wz-svg' + (kl ? ' ' + kl : '') + '" viewBox="0 0 60 60" role="img" aria-label="' + esc(Z.nazwa(x)) + '">' + Z.rysEl(x, 30, 30, 26) + '</svg>';
  }
  Z.elSvg = elSvg;

  // ------------------------------------------------------------------ rytmy

  var WZORY = {   // kawałek, który się powtarza (litera = element)
    1: [['AB', 3], ['AAB', 1], ['ABB', 1]],
    2: [['ABB', 2], ['AAB', 2], ['ABC', 2], ['AABB', 1]],
    3: [['ABC', 2], ['ABCC', 2], ['AABC', 1], ['ABAC', 1], ['ABBC', 1]]
  };
  function wazony(l) {
    var s = 0, r;
    l.forEach(function (x) { s += x[1]; });
    r = Util.random() * s;
    for (var i = 0; i < l.length; i++) { r -= l[i][1]; if (r < 0) return l[i][0]; }
    return l[0][0];
  }

  // Elementy dla liter A, B, C… + jeden „podstępny” do wyboru (paleta). motyw: kolory / ksztalty / mix / obrazki
  function elementyRytmu(ile, poz) {
    var motyw = los(poz === 1 ? ['kolory', 'ksztalty', 'mix', 'obrazki'] : ['kolory', 'ksztalty', 'mix', 'obrazki', 'obrazki']);
    var n = ile + 1, t;
    if (motyw === 'kolory') {
      var f = los(Object.keys(KSZTALTY)), ks = ile <= 2 ? tasuj(['cz', 'ni', 'zo']) : ['cz', 'ni', 'zo'];
      ks = tasuj(ks).concat(['zi']).slice(0, n);
      t = ks.map(function (k) { return ksztalt(f, k); });
    } else if (motyw === 'ksztalty') {
      var k = los(['cz', 'ni', 'zi']);
      t = tasuj(Object.keys(KSZTALTY)).slice(0, n).map(function (f) { return ksztalt(f, k); });
    } else if (motyw === 'mix') {
      var fs = tasuj(Object.keys(KSZTALTY)), kk = tasuj(['cz', 'ni', 'zo', 'zi']);
      t = fs.slice(0, n).map(function (f, i) { return ksztalt(f, kk[i % 4]); });
    } else {
      var kat = los(Object.keys(RODZAJE));
      t = tasuj([0, 1, 2, 3, 4, 5]).slice(0, n).map(function (i) { return obrazek(kat, i); });
    }
    return { motyw: motyw, el: t };
  }

  // Najmniejszy okres ciągu (ciąg identyfikatorów); null – gdy nie ma co najmniej dwóch powtórzeń.
  Z.okres = function (ids) {
    for (var q = 1; 2 * q <= ids.length; q++) {
      var ok = true;
      for (var i = q; i < ids.length && ok; i++) if (ids[i] !== ids[i - q]) ok = false;
      if (ok) return q;
    }
    return null;
  };

  // Czy rytm ma jedną odpowiedź: tylko jedno wypełnienie okienek obrazkami z palety daje ciąg, który się powtarza.
  Z.wypelnienia = function (ids, luki, paleta) {
    var dobre = [], n = luki.length, ile = Math.pow(paleta.length, n);
    for (var c = 0; c < ile; c++) {
      var w = ids.slice(), x = c, wyb = [];
      for (var j = 0; j < n; j++) { wyb.push(x % paleta.length); w[luki[j]] = paleta[x % paleta.length]; x = Math.floor(x / paleta.length); }
      if (Z.okres(w)) dobre.push(wyb);
    }
    return dobre;
  };

  function rytmObrazkowy(rodzaj, poz) {
    for (var pr = 0; pr < 40; pr++) {
      var r = rytmObrazkowy1(rodzaj, poz), d = Z.wypelnienia(r.seq.map(Z.id), r.luki, r.paleta.map(Z.id));
      if (d.length === 1 && d[0].join() === r.odp.join()) return r;
    }
    return r;
  }
  function rytmObrazkowy1(rodzaj, poz) {
    var wz = wazony(WZORY[poz]), p = wz.length, litery = [];
    wz.split('').forEach(function (c) { if (litery.indexOf(c) < 0) litery.push(c); });
    var E = elementyRytmu(litery.length, poz), el1 = E.el.slice(0, litery.length);
    var seq = [], luki = [], dl, start;
    if (rodzaj === 'wz-rytm') {
      var ileLuk = poz === 1 ? 1 : 2;
      dl = Math.max(2 * p + (p === 2 ? 2 : 0), poz === 1 ? 6 : 7) + li(0, p === 2 ? 0 : 1);
      dl = Math.min(dl, poz === 3 ? 10 : 9);
      for (var i = 0; i < dl + ileLuk; i++) seq.push(el1[litery.indexOf(wz[i % p])]);
      for (i = dl; i < dl + ileLuk; i++) luki.push(i);
    } else {
      dl = Math.min(Math.max(3 * p, poz === 1 ? 7 : 8), poz === 3 ? 10 : 9);
      for (i = 0; i < dl; i++) seq.push(el1[litery.indexOf(wz[i % p])]);
      start = li(1, dl - 2);
      luki.push(start);
      if (poz === 3) {
        var druga = null;
        for (var pr = 0; pr < 30 && druga === null; pr++) {
          var c = li(1, dl - 1);
          if (c !== start && Math.abs(c - start) % p !== 0) druga = c;
        }
        if (druga !== null) { luki.push(druga); luki.sort(function (a, b) { return a - b; }); }
      }
    }
    var paleta = tasuj(E.el), odp = luki.map(function (j) { return paleta.map(Z.id).indexOf(Z.id(seq[j])); });
    return { seq: seq, luki: luki, paleta: paleta, wzor: wz, motyw: E.motyw, odp: odp };
  }

  function rytmLiczbowy(rodzaj, poz) {
    var krok_, start, dl = rodzaj === 'wz-rytm' ? 5 : 6, seq = [], luki = [];
    if (poz === 2) { krok_ = los([2, 2, 5, 10]); start = krok_ * li(0, 3); }
    else {
      krok_ = los([3, 4, 5, 10, -2, -5, -10]);
      start = krok_ > 0 ? li(krok_ === 10 ? 0 : 1, krok_ === 10 ? 3 : 12) * (krok_ === 10 ? 10 : 1) : -krok_ * li(dl + 2, Math.floor(100 / -krok_));
      if (krok_ > 0 && krok_ < 10 && Util.random() < 0.5) start = krok_ * li(1, 4);
    }
    var ile = rodzaj === 'wz-rytm' ? (poz === 2 ? li(1, 2) : 2) : 1;
    var n = rodzaj === 'wz-rytm' ? dl + ile : dl;
    for (var i = 0; i < n; i++) seq.push({ liczba: start + i * krok_ });
    if (rodzaj === 'wz-rytm') { for (i = dl; i < n; i++) luki.push(i); }
    else luki.push(li(2, dl - 2));
    return { seq: seq, luki: luki, krok: krok_, liczby: true, odp: luki.map(function (j) { return seq[j].liczba; }) };
  }

  function genRytm(rodzaj, u) {
    var poz = u.poziom, liczby = poz > 1 && Util.random() < (poz === 2 ? 0.3 : 0.4);
    var r = liczby ? rytmLiczbowy(rodzaj, poz) : rytmObrazkowy(rodzaj, poz);
    var dwie = r.luki.length > 1, brak = rodzaj === 'wz-brak';
    var pol = r.liczby ? (brak ? 'Jakiej liczby brakuje?' : dwie ? 'Jakie liczby będą dalej?' : 'Jaka liczba będzie dalej?')
      : brak ? (dwie ? 'Czego brakuje? Uzupełnij puste okienka.' : 'Czego brakuje? Uzupełnij puste okienko.')
        : (dwie ? 'Co będzie dalej? Uzupełnij dwa okienka.' : 'Co będzie dalej? Dokończ rytm.');
    var druk = r.liczby ? 'Wpisz ' + (dwie ? 'brakujące liczby' : 'brakującą liczbę') + '.' : 'Narysuj w ' + (dwie ? 'pustych okienkach' : 'pustym okienku') + ', co tam pasuje (albo wpisz numer obrazka).';
    var t = {
      rodzaj: rodzaj, klucz: rodzaj + ':' + r.seq.map(Z.id).join(',') + ':' + r.luki.join(','), polecenie: pol, polecenieDruk: druk,
      mowa: pol + (r.liczby ? '' : ' Wybierz obrazek z ramki na dole.'),
      pola: r.odp.map(function (o) { return { odp: o }; }), seq: r.seq, luki: r.luki, wzor: r.wzor || null, motyw: r.motyw || 'liczby'
    };
    if (r.liczby) { t.liczby = true; t.krok = r.krok; } else t.paleta = r.paleta;
    return t;
  }

  // ------------------------------------------------------------------ co nie pasuje

  function genNiepasuje(u) {
    var poz = u.poziom, n = poz === 3 ? 5 : 4, cecha = los(poz === 1 ? ['kolor', 'ksztalt'] : ['kolor', 'ksztalt', 'rodzaj', 'wielkosc']);
    var odd = li(0, n - 1), el1 = [];
    var reszta = powt(0, n).map(function (_, i) { return i; }).filter(function (i) { return i !== odd; });
    // druga cecha (wyżej): zmienia się, ale bez jednego „innego” – podział 2/2 albo 3/2
    function podzial(a, b) {
      var w = powt(a, n), inni = tasuj(powt(0, n).map(function (_, i) { return i; })).slice(0, n === 4 ? 2 : 2);
      inni.forEach(function (i) { w[i] = b; });
      return w;
    }
    if (cecha === 'kolor' || cecha === 'ksztalt') {
      var ks = tasuj(['cz', 'ni', 'zo', 'zi']), fs = tasuj(Object.keys(KSZTALTY));
      var dr = poz > 1 ? (cecha === 'kolor' ? podzial(fs[0], fs[1]) : podzial(ks[0], ks[1])) : null;
      for (var i = 0; i < n; i++) {
        if (cecha === 'kolor') el1.push(ksztalt(dr ? dr[i] : fs[0], i === odd ? ks[1] : ks[0]));
        else el1.push(ksztalt(i === odd ? fs[1] : fs[0], dr ? dr[i] : ks[0]));
      }
      if (cecha === 'kolor' && dr) { /* kolor różni się: ks[0] i ks[1]; kształty fs[0]/fs[1] po 2 i więcej */ }
    } else if (cecha === 'rodzaj') {
      var para = tasuj(los(poz === 2 ? PARY_PROSTE : PARY)), w = tasuj([0, 1, 2, 3, 4, 5]);
      for (i = 0; i < n; i++) el1.push(i === odd ? obrazek(para[1], li(0, 5)) : obrazek(para[0], w[reszta.indexOf(i)]));
    } else {
      var baza = Util.random() < 0.5 ? obrazek(los(Object.keys(RODZAJE)), li(0, 5)) : ksztalt(los(Object.keys(KSZTALTY)), los(['cz', 'ni', 'zi']));
      var dr2 = poz === 3 && !baza.e ? podzial(baza.f, los(Object.keys(KSZTALTY).filter(function (f) { return f !== baza.f; }))) : null;
      for (i = 0; i < n; i++) { var x = kopia(baza); if (dr2) x.f = dr2[i]; if (i === odd) x.r = 0.55; el1.push(x); }
    }
    return {
      rodzaj: 'wz-niepasuje', klucz: 'np:' + el1.map(Z.id).join(','), polecenie: 'Co nie pasuje? Dotknij obrazka, który jest inny niż reszta.',
      polecenieDruk: 'Otocz kółkiem obrazek, który nie pasuje.', mowa: 'Co nie pasuje? Dotknij obrazka, który jest inny niż reszta.',
      pola: [{ odp: odd }], el: el1, cecha: cecha, opcje: el1.map(Z.nazwa)
    };
  }

  // Cechy elementu (do „co nie pasuje”, sortowania i testów).
  Z.cechy = function (x) {
    return { kolor: x.k || (x.e ? '-' : '?'), ksztalt: x.f || (x.e ? '-' : '?'), rodzaj: x.kat || '-', wielkosc: x.r && x.r < 1 ? 'mały' : 'duży' };
  };
  // Które elementy są „jedynym innym” w jakiej cesze: [{ cecha, i }] (n − 1 takich samych i jeden inny).
  Z.odstajace = function (lista) {
    var w = [];
    ['kolor', 'ksztalt', 'rodzaj', 'wielkosc'].forEach(function (c) {
      var v = lista.map(function (x) { return Z.cechy(x)[c]; }), licz = {};
      v.forEach(function (x) { licz[x] = (licz[x] || 0) + 1; });
      var kl = Object.keys(licz);
      if (kl.length === 2 && (licz[kl[0]] === 1 || licz[kl[1]] === 1) && lista.length > 2) {
        var jeden = licz[kl[0]] === 1 ? kl[0] : kl[1];
        w.push({ cecha: c, i: v.indexOf(jeden) });
      }
    });
    return w;
  };

  // ------------------------------------------------------------------ sortowanie

  function genSortuj(u) {
    var poz = u.poziom, ile = poz === 1 ? 6 : poz === 2 ? 8 : 9, np = poz === 3 ? 3 : 2;
    var cecha = los(['kolor', 'ksztalt', 'rodzaj']), pudla, el1 = [], i;
    var liczby = poz === 3 ? tasuj([3, 3, 3]) : los(ile === 6 ? [[3, 3], [2, 4], [4, 2]] : [[4, 4], [3, 5], [5, 3]]);
    if (cecha === 'kolor') {
      var ks = tasuj(['cz', 'ni', 'zo', 'zi']).slice(0, np), f0 = los(Object.keys(KSZTALTY)), fs = tasuj(Object.keys(KSZTALTY));
      pudla = ks.map(function (k) { return { et: KOLORY[k].mn, wz: { f: 'kolo', k: k, plama: true }, v: k }; });
      ks.forEach(function (k, b) { for (var j = 0; j < liczby[b]; j++) el1.push(ksztalt(poz === 1 ? f0 : fs[(j + b) % (poz === 2 ? 2 : 3)], k)); });
    } else if (cecha === 'ksztalt') {
      var fz = tasuj(Object.keys(KSZTALTY)).slice(0, np), k0 = los(['cz', 'ni', 'zi']), kk = tasuj(['cz', 'ni', 'zo', 'zi']);
      pudla = fz.map(function (f) { return { et: KSZTALTY[f].mn, wz: { f: f, wzor: true }, v: f }; });
      fz.forEach(function (f, b) { for (var j = 0; j < liczby[b]; j++) el1.push(ksztalt(f, poz === 1 ? k0 : kk[(j + b) % (poz === 2 ? 2 : 3)])); });
    } else {
      var kats = poz === 3 ? tasuj(Object.keys(RODZAJE)).slice(0, 3) : tasuj(los(poz === 1 ? PARY_PROSTE : PARY));
      pudla = kats.map(function (c) { return { et: RODZAJE[c].nazwa, wz: obrazek(c, 0), v: c, ikona: RODZAJE[c].el[0][0] }; });
      kats.forEach(function (c, b) { tasuj([0, 1, 2, 3, 4, 5]).slice(0, liczby[b]).forEach(function (j) { el1.push(obrazek(c, j)); }); });
    }
    var kol = tasuj(el1.map(function (x, j) { return j; }));
    el1 = kol.map(function (j) { return el1[j]; });
    var pole = function (x) { var v = cecha === 'kolor' ? x.k : cecha === 'ksztalt' ? x.f : x.kat; return pudla.map(function (p) { return p.v; }).indexOf(v); };
    var co = { kolor: 'według koloru', ksztalt: 'według kształtu', rodzaj: 'według tego, co to jest' }[cecha];
    return {
      rodzaj: 'wz-sortuj', klucz: 'so:' + el1.map(Z.id).join(','), polecenie: 'Posortuj ' + co + ': dotknij obrazka, a potem pudełka.',
      polecenieDruk: 'Posortuj ' + co + ': pod każdym obrazkiem wpisz literę pudełka.', mowa: 'Posortuj ' + co + '. Dotknij obrazka, a potem pudełka, do którego pasuje.',
      pola: el1.map(function (x) { return { odp: pole(x) }; }), el: el1, pudla: pudla, cecha: cecha
    };
  }

  // ------------------------------------------------------------------ porządkowanie

  var WIELKOSCI = { 3: [0.45, 0.72, 1], 4: [0.4, 0.6, 0.8, 1] };
  function genPorzadek(u) {
    var poz = u.poziom, typ = poz === 1 ? 'wielkosc' : poz === 2 ? los(['wielkosc', 'pasek']) : los(['liczba', 'liczba', 'pasek']);
    var n = poz === 1 ? 3 : poz === 2 ? 4 : (typ === 'pasek' ? 5 : 4), mal = poz === 3 && Util.random() < 0.35, el1, v;
    if (typ === 'wielkosc') {
      var baza = Util.random() < 0.5 ? obrazek(los(Object.keys(RODZAJE)), li(0, 5)) : ksztalt(los(Object.keys(KSZTALTY)), los(['cz', 'ni', 'zi']));
      v = WIELKOSCI[n].slice();
      el1 = v.map(function (r) { var x = kopia(baza); x.r = r; return x; });
    } else if (typ === 'pasek') {
      v = tasuj([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, n);
      var kk = tasuj(['cz', 'ni', 'zo', 'zi', 'cz', 'ni']);
      el1 = v.map(function (d, i) { return { pasek: d, k: kk[i] }; });
    } else {
      // liczby dwucyfrowe z pułapką: te same cyfry (23 i 32) albo te same dziesiątki
      for (var pr = 0; pr < 50; pr++) {
        var a = li(1, 8), b = li(1, 9); if (a === b) continue;
        v = [10 * a + b, 10 * b + a, 10 * a + li(0, 9), li(1, 9) * 10 + li(0, 9)];
        if (v.filter(function (x, i) { return v.indexOf(x) === i; }).length === 4) break;
      }
      el1 = v.map(function (x) { return { liczba: x }; });
    }
    var wart = function (x) { return x.liczba != null ? x.liczba : x.pasek != null ? x.pasek : x.r; };
    el1 = tasuj(el1);
    for (var p2 = 0; p2 < 10 && el1.every(function (x, i) { return i === 0 || wart(x) > wart(el1[i - 1]) === !mal; }); p2++) el1 = tasuj(el1);   // nie od razu ułożone
    var sort = el1.map(wart).sort(function (a, b) { return mal ? b - a : a - b; });
    var slowa = typ === 'pasek' ? (mal ? ['najdłuższego', 'najkrótszego'] : ['najkrótszego', 'najdłuższego']) : typ === 'liczba' ? (mal ? ['największej', 'najmniejszej'] : ['najmniejszej', 'największej']) : (mal ? ['największego', 'najmniejszego'] : ['najmniejszego', 'największego']);
    var co = typ === 'liczba' ? 'liczby' : '';
    var pol = 'Ułóż ' + (co ? co + ' ' : '') + 'od ' + slowa[0] + ' do ' + slowa[1] + ': dotykaj po kolei.';
    return {
      rodzaj: 'wz-porzadek', klucz: 'po:' + el1.map(Z.id).join(','), polecenie: pol,
      polecenieDruk: 'Ponumeruj ' + (co ? co + ' ' : '') + 'od ' + slowa[0] + ' (1) do ' + slowa[1] + ' (' + n + ').',
      mowa: 'Ułóż ' + (co ? co + ' ' : '') + 'od ' + slowa[0] + ' do ' + slowa[1] + '. Dotykaj po kolei – najpierw ' + slowa[0].replace(/ego$/, 'y').replace(/ej$/, 'ą') + '.',
      pola: el1.map(function (x) { return { odp: sort.indexOf(wart(x)) + 1 }; }), el: el1, mal: mal, slowa: slowa
    };
  }
  function rodzajEl(t) { return t.el[0].liczba != null ? 'liczba' : t.el[0].pasek != null ? 'pasek' : 'wielkosc'; }   // (pole „typ” zajmuje nazwa działu)
  Z.wartosc = function (x) { return x.liczba != null ? x.liczba : x.pasek != null ? x.pasek : (x.r || 1); };

  var GEN = {
    'wz-rytm': function (u) { return genRytm('wz-rytm', u); },
    'wz-brak': function (u) { return genRytm('wz-brak', u); },
    'wz-niepasuje': genNiepasuje,
    'wz-sortuj': genSortuj,
    'wz-porzadek': genPorzadek
  };
  Z.GEN = GEN;

  // ------------------------------------------------------------------ karty

  function span(kl, html, at) {
    var s = el('span', { class: kl, html: html || '' });
    for (var k in (at || {})) s.setAttribute(k, at[k]);
    return s;
  }
  function klikalny(s, et) { s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0'); s.setAttribute('data-tm-klik', '1'); if (et) s.setAttribute('aria-label', et); return s; }
  function zablokowane(t, j) { return !!(t.rozwiazane || (j != null && t.pola[j] && t.pola[j].dobre)); }

  var KARTY = {
    rytm: function (t, i, k) {
      var rz = el('div', { class: 'wz-rzad' + (t.liczby ? ' wz-rzad-liczby' : '') });
      t.seq.forEach(function (x, n) {
        var j = t.luki.indexOf(n);
        if (j < 0) { rz.appendChild(span('wz-el wz-el-stat', elSvg(x))); return; }
        if (t.liczby) { var w = span('wz-luka wz-luka-liczba'); w.appendChild(T.pole(t, i, j, { dl: 3, aria: 'liczba w okienku ' + (j + 1) })); rz.appendChild(w); return; }
        var l = klikalny(span('wz-el wz-luka'), 'puste okienko ' + (j + 1));
        l.dataset.luka = j;
        rz.appendChild(l);
      });
      k.appendChild(rz);
      if (!t.liczby) {
        var pal = el('div', { class: 'wz-paleta' }, [el('span', { class: 'wz-paleta-et', text: 'Do wyboru:' })]);
        t.paleta.forEach(function (x, n) {
          var o = klikalny(span('wz-el wz-opc', elSvg(x) + '<span class="wz-nr">' + (n + 1) + '</span>'), Z.nazwa(x));
          o.dataset.wybor = n;
          pal.appendChild(o);
        });
        k.appendChild(pal);
      }
    },
    niepasuje: function (t, i, k) {
      var box = el('div', { class: 'opcje tm-opcje wz-np-rzad' });
      t.el.forEach(function (x, n) {
        var b = span('opcja tm-opcja wz-np', elSvg(x), { role: 'button', tabindex: '0', 'aria-label': Z.nazwa(x) });
        b.dataset.pole = 0; b.dataset.wartosc = n;
        box.appendChild(b);
      });
      k.appendChild(box);
    },
    sortuj: function (t, i, k) {
      k.appendChild(el('div', { class: 'wz-stol' }));
      var pd = el('div', { class: 'wz-pudla wz-pudla-' + t.pudla.length });
      t.pudla.forEach(function (p, b) {
        var wz = p.wz.plama ? '<svg class="wz-svg wz-svg-maly" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="' + KOLORY[p.wz.k].hex + '" stroke="' + TUSZ + '" stroke-width="2.5"/></svg>'
          : p.wz.e ? '<span class="wz-pudlo-ik">' + p.ikona + '</span>' : '<svg class="wz-svg wz-svg-maly" viewBox="0 0 60 60">' + Z.rysEl(p.wz, 30, 30, 24, { wzor: true }) + '</svg>';
        var pu = klikalny(el('div', { class: 'wz-pudlo' }), 'pudełko ' + p.et);
        pu.dataset.pudlo = b;
        pu.appendChild(el('div', { class: 'wz-pudlo-gl', html: '<b class="wz-lit">' + 'ABC'[b] + '</b>' + wz + '<span class="wz-pudlo-et">' + esc(p.et) + '</span>' }));
        pu.appendChild(el('div', { class: 'wz-pudlo-zaw' }));
        pd.appendChild(pu);
      });
      k.appendChild(pd);
    },
    porzadek: function (t, i, k) {
      var n = t.el.length, kol = el('div', { class: 'wz-kolejka' });
      for (var r = 1; r <= n; r++) kol.appendChild(el('span', { class: 'wz-miejsce', html: '<b>' + r + '.</b><span class="wz-miejsce-el"></span>' }));
      k.appendChild(kol);
      var zb = el('div', { class: 'wz-zbior' + (rodzajEl(t) === 'pasek' ? ' wz-zbior-paski' : '') });
      t.el.forEach(function (x, j) {
        var e = klikalny(span('wz-el wz-por', elSvg(x) + '<span class="wz-ranga"></span>'), Z.nazwa(x));
        e.dataset.i = j;
        zb.appendChild(e);
      });
      k.appendChild(zb);
    }
  };
  function rodzajKarty(t) { return { 'wz-rytm': 'rytm', 'wz-brak': 'rytm', 'wz-niepasuje': 'niepasuje', 'wz-sortuj': 'sortuj', 'wz-porzadek': 'porzadek' }[t.rodzaj]; }

  // wartość pola do pokazania: po rozwiązaniu (albo w kluczu) – dobra odpowiedź
  function wart(t, j, kl) { var p = t.pola[j]; return kl || p.dobre || t.rozwiazane ? p.odp : p.w; }

  function odswiez(k, t, kl) {
    var rk = rodzajKarty(t), gotowe = !!t.rozwiazane;
    k.classList.toggle('wz-gotowe', gotowe);
    if (rk === 'rytm' && !t.liczby) {
      if (t.aktywna == null || zablokowane(t, t.aktywna)) t.aktywna = pierwszaWolna(t);
      Array.prototype.forEach.call(k.querySelectorAll('.wz-luka[data-luka]'), function (l) {
        var j = +l.dataset.luka, v = wart(t, j, kl), p = t.pola[j];
        l.innerHTML = v != null ? elSvg(t.paleta[v]) : '<span class="wz-pyt">?</span>';
        l.classList.toggle('wz-pelna', v != null);
        l.classList.toggle('wz-zla', !kl && !!p.zle);
        l.classList.toggle('wz-dobra', !kl && !!p.dobre && !gotowe);
        l.classList.toggle('wz-aktywna', !kl && !gotowe && t.aktywna === j && t.luki.length > 1);
        l.classList.toggle('wz-klucz', !!kl);
      });
      Array.prototype.forEach.call(k.querySelectorAll('.wz-opc'), function (o) { o.classList.toggle('wz-zablok', gotowe); });
    }
    if (rk === 'sortuj') {
      var stol = k.querySelector('.wz-stol'), zaw = k.querySelectorAll('.wz-pudlo-zaw');
      stol.innerHTML = ''; Array.prototype.forEach.call(zaw, function (z) { z.innerHTML = ''; });
      t.el.forEach(function (x, j) {
        var v = wart(t, j, false), p = t.pola[j];
        var e = klikalny(span('wz-el wz-sort', elSvg(x) + '<span class="wz-litera">' + (kl ? 'ABC'[p.odp] : '') + '</span>'), Z.nazwa(x));
        e.dataset.i = j;
        e.classList.toggle('wz-wybrany', !kl && t.wyb === j);
        e.classList.toggle('wz-zla', !kl && !!p.zle);
        e.classList.toggle('wz-zablok', zablokowane(t, j));
        if (kl) e.classList.add('wz-klucz');
        (v != null && !kl ? zaw[v] : stol).appendChild(e);
      });
      stol.classList.toggle('wz-pusty', !stol.children.length);
      k.classList.toggle('wz-jest-wybor', t.wyb != null && !kl);
    }
    if (rk === 'porzadek') {
      var miejsca = k.querySelectorAll('.wz-miejsce-el');
      Array.prototype.forEach.call(miejsca, function (m) { m.innerHTML = ''; });
      Array.prototype.forEach.call(k.querySelectorAll('.wz-por'), function (e) {
        var j = +e.dataset.i, v = wart(t, j, kl), p = t.pola[j];
        e.querySelector('.wz-ranga').textContent = v != null ? String(v) : '';
        e.classList.toggle('wz-ma', v != null);
        e.classList.toggle('wz-zla', !kl && !!p.zle);
        e.classList.toggle('wz-zablok', zablokowane(t, j));
        if (v != null && miejsca[v - 1] && !kl) miejsca[v - 1].innerHTML = elSvg(t.el[j], 'wz-svg-maly');
      });
    }
  }
  function pierwszaWolna(t) {
    for (var j = 0; j < t.pola.length; j++) if (!t.pola[j].dobre && (t.pola[j].w == null || t.pola[j].zle)) return j;
    for (j = 0; j < t.pola.length; j++) if (!t.pola[j].dobre) return j;
    return null;
  }

  // Ustawia pole zadania (w sesji – przez Session.ustawPole, poza sesją – wprost) i odświeża kartę.
  Z.ustaw = function (t, k, j, v, ses) {
    ses = ses || (window.App && App.sesja);
    if (ses && ses.zadania[+k.dataset.nr] === t) Session.ustawPole(ses, +k.dataset.nr, j, v == null ? '' : v);
    else if (!t.pola[j].dobre) { t.pola[j].w = v == null ? null : v; t.pola[j].zle = false; }
    T.odswiez(k, t);
    T.poZmianie();
  };

  // Dotknięcie na karcie: luka / obrazek z palety (rytm), obrazek / pudełko (sortowanie), obrazek (porządek).
  Z.klik = function (e, t, k, ses) {
    var c = e.target.closest ? e.target : null;
    if (!c || t.rozwiazane) return;
    var rk = rodzajKarty(t), dzwiek = function () { if (window.Sounds && Sounds.klik) Sounds.klik(); };
    if (rk === 'rytm' && !t.liczby) {
      var l = c.closest('.wz-luka[data-luka]'), o = c.closest('.wz-opc');
      if (l) {
        var j = +l.dataset.luka;
        if (zablokowane(t, j)) return;
        t.aktywna = j;
        if (t.pola[j].w != null) Z.ustaw(t, k, j, null, ses); else T.odswiez(k, t);
        dzwiek(); return;
      }
      if (o) {
        var a = t.aktywna;
        if (a == null || zablokowane(t, a)) a = pierwszaWolna(t);
        if (a == null) return;
        t.aktywna = a;
        Z.ustaw(t, k, a, +o.dataset.wybor, ses);
        var nast = pierwszaWolna(t);
        if (nast != null && nast !== a) { t.aktywna = nast; T.odswiez(k, t); }
        dzwiek(); return;
      }
    }
    if (rk === 'sortuj') {
      var it = c.closest('.wz-sort'), pu = c.closest('.wz-pudlo');
      if (it) {
        var n = +it.dataset.i;
        if (zablokowane(t, n)) return;
        t.wyb = t.wyb === n ? null : n;
        T.odswiez(k, t); dzwiek(); return;
      }
      if (pu && t.wyb != null) {
        var w = t.wyb; t.wyb = null;
        Z.ustaw(t, k, w, +pu.dataset.pudlo, ses); dzwiek(); return;
      }
    }
    if (rk === 'porzadek') {
      var pe = c.closest('.wz-por');
      if (!pe) return;
      var i = +pe.dataset.i, p = t.pola[i];
      if (zablokowane(t, i)) return;
      if (p.w != null) { Z.ustaw(t, k, i, null, ses); dzwiek(); return; }
      var zajete = t.pola.map(function (q) { return q.dobre ? q.odp : q.w; });
      for (var r = 1; r <= t.pola.length; r++) if (zajete.indexOf(r) < 0) { Z.ustaw(t, k, i, r, ses); break; }
      dzwiek();
    }
  };

  // ------------------------------------------------------------------ rysunek do podpowiedzi

  var RAMKI = ['#2b59c3', '#ef7d17', '#2e9d5b', '#8e5cc9'];
  // s = { el: [...], ramki: [[od, do, nrKoloru]], zazn: [i], szare, strz: [[z, do]], pod: ['…'], skoki: [{ a, b, et }], wielkosc: R }
  //   albo s = { grupy: [{ et, el: [...] }] } (pudełka), albo s.paski (paski jeden pod drugim)
  Z.scena = function (s) {
    var R = s.R || 30, K = 2 * R + 14, out = [], top = 70;
    if (s.grupy) {
      var x = 10, H = 0;
      s.grupy.forEach(function (g, gi) {
        var kol = Math.min(3, Math.max(1, g.el.length)), rz = Math.max(1, Math.ceil(g.el.length / 3)), w = Math.max(kol * K + 24, String(g.et).length * 12 + 28), h = rz * K + 56;
        out.push('<rect x="' + x + '" y="14" width="' + w + '" height="' + h + '" rx="14" fill="#fffaf0" stroke="' + RAMKI[gi % 4] + '" stroke-width="3"/>');
        out.push(txt(x + w / 2, 42, g.et, { size: 20, fill: RAMKI[gi % 4] }));
        var x0 = x + (w - kol * K) / 2;
        g.el.forEach(function (e, i) { out.push(Z.rysEl(e, x0 + K / 2 + (i % 3) * K, 56 + K / 2 + Math.floor(i / 3) * K, R)); });
        x += w + 16; H = Math.max(H, h);
      });
      return { svg: out.join(''), w: Math.max(x, 300), h: H + 28 };
    }
    if (s.paski) {
      var j = 30, Wp = 10 * j + 80, y = 20;
      s.el.forEach(function (e, i) {
        var cy = y + i * 44 + 18, zz = s.zazn && s.zazn.indexOf(i) >= 0;
        if (zz) out.push('<rect x="4" y="' + (cy - 20) + '" width="' + (Wp - 8) + '" height="40" rx="8" fill="#fff1b8"/>');
        out.push('<g opacity="' + (s.szare && !zz ? 0.35 : 1) + '">' + rysPasek(e, 50, cy, 26, j) + '</g>');
        if (s.pod && s.pod[i]) out.push(txt(26, cy + 7, s.pod[i], { size: 20 }));
      });
      out.push('<line x1="50" y1="8" x2="50" y2="' + (y + s.el.length * 44) + '" stroke="' + TUSZ + '" stroke-width="2" stroke-dasharray="5 4"/>');
      return { svg: out.join(''), w: Wp, h: y + s.el.length * 44 + 12 };
    }
    var n = s.el.length, W = n * K + 20, X = function (i) { return 10 + K / 2 + i * K; }, cy = top + R + 6;
    (s.ramki || []).forEach(function (r) {
      var kol = RAMKI[(r[2] || 0) % 4];
      out.push('<rect x="' + n1(X(r[0]) - K / 2 + 3) + '" y="' + n1(cy - R - 10) + '" width="' + n1((r[1] - r[0] + 1) * K - 6) + '" height="' + n1(2 * R + 20) + '" rx="12" fill="none" stroke="' + kol + '" stroke-width="4"' + (r[3] ? ' stroke-dasharray="9 6"' : '') + '/>');
    });
    (s.zazn || []).forEach(function (i) { out.push('<circle cx="' + n1(X(i)) + '" cy="' + n1(cy) + '" r="' + n1(R + 6) + '" fill="#fff1b8" stroke="' + ZOLTY + '" stroke-width="3"/>'); });
    s.el.forEach(function (e, i) {
      var zz = s.zazn && s.zazn.indexOf(i) >= 0;
      out.push('<g opacity="' + (s.szare && !zz && !e.luka ? 0.3 : 1) + '">' + Z.rysEl(e, X(i), cy, R) + '</g>');
      if (s.pod && s.pod[i] != null && s.pod[i] !== '') out.push(txt(X(i), cy + R + 34, s.pod[i], { size: 20, fill: s.podKol || TUSZ }));
    });
    (s.strz || []).forEach(function (a) {
      var xa = X(a[0]), xb = X(a[1]), xm = (xa + xb) / 2, hh = Math.min(56, 24 + Math.abs(xb - xa) * 0.12);
      out.push('<path d="M' + n1(xa) + ' ' + n1(cy - R - 12) + ' Q' + n1(xm) + ' ' + n1(cy - R - 12 - hh * 1.6) + ' ' + n1(xb) + ' ' + n1(cy - R - 12) + '" fill="none" stroke="#d64545" stroke-width="4"/>');
      out.push('<path d="M' + n1(xb) + ' ' + n1(cy - R - 8) + ' l-9 -13 l13 3 Z" fill="#d64545"/>');
    });
    (s.skoki || []).forEach(function (k) {
      var xa = X(k.a), xb = X(k.b), xm = (xa + xb) / 2;
      out.push('<path d="M' + n1(xa + 6) + ' ' + n1(cy - R) + ' Q' + n1(xm) + ' ' + n1(cy - R - 44) + ' ' + n1(xb - 6) + ' ' + n1(cy - R) + '" fill="none" stroke="#ef7d17" stroke-width="3.5"/>');
      out.push(txt(xm, cy - R - 30, k.et, { size: 20, fill: '#c25e00' }));
    });
    var H = cy + R + (s.pod ? 48 : 18);
    if (s.opcje) {   // rząd obrazków do wyboru z numerami (lekcje: „wpisz numer obrazka”)
      var Wo = s.opcje.length * (K + 16), xo = (Math.max(W, 300) - Wo) / 2, cy2 = H + R + 26;
      out.push('<rect x="' + n1(xo - 6) + '" y="' + n1(H + 4) + '" width="' + n1(Wo + 12) + '" height="' + n1(2 * R + 64) + '" rx="12" fill="#f2f5fb" stroke="#c8d1e3" stroke-width="2"/>');
      s.opcje.forEach(function (e, i) {
        var x = xo + (K + 16) / 2 + i * (K + 16);
        out.push(Z.rysEl(e, x, cy2, R * 0.85));
        out.push('<circle cx="' + n1(x) + '" cy="' + n1(cy2 + R + 18) + '" r="13" fill="#fff" stroke="#2b59c3" stroke-width="2.5"/>' + txt(x, cy2 + R + 25, String(i + 1), { size: 18, fill: '#2b59c3' }));
      });
      H += 2 * R + 76;
      W = Math.max(W, Wo + 24);
    }
    return { svg: out.join(''), w: Math.max(W, 300), h: H };
  };
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-wz', Z.scena);
  function sc(o) { o.typ = 'tm-wz'; return o; }

  // ------------------------------------------------------------------ podpowiedzi

  function luka(et) { return { luka: true, et: et || '?' }; }
  function zLukami(t, zn) { return t.seq.map(function (x, i) { var j = t.luki.indexOf(i); return j < 0 ? x : luka(zn ? zn[j] : '?'); }); }
  // ramki kolejnych kawałków wzoru (od początku ciągu)
  function ramkiWzoru(dl, p) { var r = []; for (var a = 0, c = 0; a < dl; a += p, c++) r.push([a, Math.min(dl, a + p) - 1, c, a + p > dl]); return r; }

  var PODP = {
    rytm: function (t) {
      var k = [];
      if (t.liczby) {
        var s = t.krok, sk = [], znane = t.seq.map(function (x, i) { return t.luki.indexOf(i) < 0 ? i : -1; }).filter(function (i) { return i >= 0; });
        var para = null;
        for (var i = 0; i + 1 < t.seq.length; i++) if (znane.indexOf(i) >= 0 && znane.indexOf(i + 1) >= 0) { if (para === null) para = i; sk.push({ a: i, b: i + 1, et: (s > 0 ? '+' : '−') + Math.abs(s) }); }
        var a0 = t.seq[para].liczba, a1 = t.seq[para + 1].liczba;
        k.push(krok('Sprawdź, o ile zmienia się liczba: z ' + a0 + ' na ' + a1 + ' to ' + (s > 0 ? 'o ' + s + ' więcej' : 'o ' + (-s) + ' mniej') + '.', sc({ el: zLukami(t), skoki: [sk[0]] }), [a0 + (s > 0 ? ' + ' : ' − ') + Math.abs(s) + ' = ' + a1]));
        k.push(krok('Sprawdź dalej – każdy skok jest taki sam: ' + (s > 0 ? '+' : '−') + Math.abs(s) + '. To jest rytm liczb.', sc({ el: zLukami(t), skoki: sk })));
        var j0 = t.luki[0], przed = t.seq[j0 - 1] ? t.seq[j0 - 1].liczba : null;
        if (przed != null) k.push(krok('Zrób taki sam skok od liczby przed okienkiem.', sc({ el: zLukami(t), skoki: sk.concat([{ a: j0 - 1, b: j0, et: (s > 0 ? '+' : '−') + Math.abs(s) }]), zazn: [j0 - 1] }), [przed + (s > 0 ? ' + ' : ' − ') + Math.abs(s) + ' = ?']));
        else k.push(krok('Okienko jest na początku – idź od następnej liczby w drugą stronę.', sc({ el: zLukami(t), zazn: [j0 + 1] }), [t.seq[j0 + 1].liczba + (s > 0 ? ' − ' : ' + ') + Math.abs(s) + ' = ?']));
        return { metoda: { id: 'tm-wz-liczby', nazwa: 'Rytm liczb' }, kroki: k, zadanie: t.seq.map(function (x, i) { return t.luki.indexOf(i) < 0 ? x.liczba : '?'; }).join(', ') };
      }
      var p = t.wzor.length, el1 = zLukami(t), kaw = t.seq.slice(0, p);
      k.push(krok('Szukamy kawałka, który się powtarza. Popatrz od początku: ' + kaw.map(Z.nazwa).join(', ') + ' – i znowu od nowa.', sc({ el: el1, ramki: [[0, p - 1, 0]] }), ['kawałek: ' + p + ' ' + Odmiana.odm(p, 'obrazek', 'obrazki', 'obrazków')]));
      k.push(krok('Zaznaczamy kawałki ramkami – wszystkie są takie same.', sc({ el: el1, ramki: ramkiWzoru(t.seq.length, p) })));
      var j = t.luki[0], z = j % p, wzorzec = -1;
      for (var q = z; q < t.seq.length; q += p) if (t.luki.indexOf(q) < 0 && (wzorzec < 0 || Math.abs(q - j) < Math.abs(wzorzec - j))) wzorzec = q;   // najbliższy
      k.push(krok('Okienko „?” jest na tym samym miejscu w swoim kawałku, co zaznaczony obrazek w innym kawałku. Tam jest odpowiedź!',
        sc({ el: el1, ramki: ramkiWzoru(t.seq.length, p), zazn: [wzorzec], strz: [[wzorzec, j]] })));
      if (t.rodzaj === 'wz-rytm') k.push(krok('Uwaga, częsty błąd: nie powtarzaj tylko ostatniego obrazka! Powtarzamy cały kawałek od początku.', null, [t.wzor.split('').join(' ') + ' | ' + t.wzor.split('').join(' ') + ' | …']));
      if (t.luki.length > 1) k.push(krok('Drugie okienko – tak samo: znajdź obrazek na tym samym miejscu w innym kawałku. Dotknij okienka, żeby je wybrać.', sc({ el: el1, ramki: ramkiWzoru(t.seq.length, p) })));
      return { metoda: { id: 'tm-wz-rytm', nazwa: 'Kawałek, który się powtarza' }, kroki: k, zadanie: 'Co pasuje w okienko?' };
    },
    niepasuje: function (t) {
      var k = [], odd = t.pola[0].odp, cecha = t.cecha;
      var nazwaCechy = { kolor: 'kolor', ksztalt: 'kształt', rodzaj: 'co to jest (owoc? pojazd? zwierzę?)', wielkosc: 'wielkość' };
      k.push(krok('Porównuj obrazki po kolei: kolor, kształt, wielkość, co to jest. Szukamy cechy, w której wszystkie są takie same – oprócz jednego.', sc({ el: t.el })));
      ['kolor', 'ksztalt', 'wielkosc', 'rodzaj'].forEach(function (c) {
        if (c === cecha) return;
        var v = t.el.map(function (x) { return Z.cechy(x)[c]; });
        if (v.every(function (x) { return x === v[0]; }) || v[0] === '-') return;
        k.push(krok(T.wielka(nazwaCechy[c]) + ' się zmienia, ale nie ma tu jednego innego – są po dwa albo więcej takich samych. To nie ta cecha.', sc({ el: t.el })));
      });
      var reszta = t.el.map(function (x, i) { return i; }).filter(function (i) { return i !== odd; });
      var opis = { kolor: 'Popatrz na kolory: prawie wszystkie mają ten sam kolor.', ksztalt: 'Popatrz na kształty: prawie wszystkie mają ten sam kształt.',
        rodzaj: 'Pomyśl, co to jest: prawie wszystkie są z jednej grupy (' + RODZAJE[t.el[reszta[0]].kat || 'owoce'].nazwa + ').', wielkosc: 'Popatrz na wielkość: prawie wszystkie są tak samo duże.' }[cecha];
      k.push(krok(opis + ' Zaznaczyliśmy je. Który obrazek do nich nie pasuje?', sc({ el: t.el, zazn: reszta })));
      return { metoda: { id: 'tm-wz-niepasuje', nazwa: 'Szukamy innego' }, kroki: k, zadanie: 'Który jest inny?' };
    },
    sortuj: function (t) {
      var k = [], c = t.cecha, nazwa = { kolor: 'kolor', ksztalt: 'kształt', rodzaj: 'to, co to jest' }[c];
      var inna = { kolor: 'kształt', ksztalt: 'kolor', rodzaj: '' }[c];
      var zmienna = inna && t.el.some(function (x) { return (c === 'kolor' ? x.f : x.k) !== (c === 'kolor' ? t.el[0].f : t.el[0].k); });
      k.push(krok('Patrzymy tylko na jedną cechę: ' + nazwa + '. Na pudełkach jest napisane, co do nich wkładamy.', sc({ grupy: t.pudla.map(function (p) { return { et: p.et, el: [] }; }) })));
      var x0 = t.el[0], b0 = t.pola[0].odp;
      k.push(krok('Pierwszy obrazek to ' + Z.nazwa(x0) + '. Pasuje do pudełka „' + t.pudla[b0].et + '”. Dotknij obrazka, a potem pudełka.', sc({ grupy: t.pudla.map(function (p, b) { return { et: p.et, el: b === b0 ? [x0] : [] }; }) })));
      if (zmienna) k.push(krok('Uwaga, częsty błąd: nie patrz na ' + inna + '! Obrazki o różnym ' + (inna === 'kolor' ? 'kolorze' : 'kształcie') + ' mogą trafić do tego samego pudełka. Sortujemy według jednej cechy, nie dwóch naraz.', sc({ el: t.el.slice(0, Math.min(6, t.el.length)) })));
      k.push(krok('Tak samo zrób z każdym obrazkiem. Na koniec sprawdź: w każdym pudełku wszystko ma ten sam ' + (c === 'rodzaj' ? 'rodzaj' : nazwa) + '.', null, t.pudla.map(function (p) { return 'ABC'[t.pudla.indexOf(p)] + ': ' + p.et; })));
      return { metoda: { id: 'tm-wz-sortuj', nazwa: 'Sortujemy według jednej cechy' }, kroki: k, zadanie: 'Który obrazek do którego pudełka?' };
    },
    porzadek: function (t) {
      var k = [], n = t.el.length, s0 = t.slowa[0], mal = t.mal;
      var wart = t.el.map(Z.wartosc), ext = wart.indexOf(mal ? Math.max.apply(null, wart) : Math.min.apply(null, wart));
      var co = rodzajEl(t), scena = function (o) { o.el = t.el; if (co === 'pasek') o.paski = true; return sc(o); };
      if (co === 'liczba') {
        k.push(krok('Porównaj najpierw dziesiątki – to pierwsza cyfra. Mniej dziesiątek to mniejsza liczba. Gdy dziesiątek jest tyle samo, porównaj jedności.', scena({}),
          t.el.map(function (x) { var d = Math.floor(x.liczba / 10), j = x.liczba % 10; return x.liczba + ' = ' + d + ' ' + Odmiana.odm(d, 'dziesiątka', 'dziesiątki', 'dziesiątek') + ' i ' + j + ' ' + Odmiana.odm(j, 'jedność', 'jedności', 'jedności'); })));
        var lu = t.el.map(function (x) { return x.liczba; }), odwr = function (n) { return n % 10 * 10 + Math.floor(n / 10); }, zam = lu.filter(function (n) { return odwr(n) !== n && lu.indexOf(odwr(n)) >= 0; })[0];
        if (zam) k.push(krok('Uważaj na liczby z tymi samymi cyframi: ' + zam + ' i ' + odwr(zam) + ' – to dwie różne liczby! Liczy się, która cyfra stoi na początku.', scena({})));
      } else if (co === 'pasek') {
        k.push(krok('Paski zaczynają się przy tej samej kresce. Patrz, gdzie się kończą – i policz kratki.', scena({ pod: t.el.map(function (x) { return String(x.pasek); }) })));
      } else {
        k.push(krok('Porównuj po dwa obrazki: który jest mniejszy? Mniejszy zostaje, większy odkładasz.', scena({})));
      }
      k.push(krok('Najpierw znajdź ' + s0.replace(/ego$/, 'y').replace(/ej$/, 'ą') + ' i dotknij – dostanie numer 1.', scena({ zazn: [ext], szare: co !== 'liczba' })));
      k.push(krok('Potem spośród tych, które zostały, znowu szukaj ' + s0 + ' – dostanie numer 2. I tak dalej, aż do ' + n + '.', scena({ zazn: [ext], szare: false }),
        ['1 → 2 → … → ' + n]));
      return { metoda: { id: 'tm-wz-porzadek', nazwa: 'Porządkujemy po kolei' }, kroki: k, zadanie: 'Od ' + s0 + ' do ' + t.slowa[1] };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'wzory', nazwa: 'Wzory i porządki', krotko: 'zadań: wzory i porządki', ikona: '🔴🔵🔵',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jak trudno?',
    drobny: 'Rytmy, czego brakuje, co nie pasuje, sortowanie do pudełek, układanie od najmniejszego. Dużo obrazków, wszystko palcem. Punkt za każde zadanie (pół – z podpowiedzią).',
    liczby: [6, 8, 10],   // karty po 2 w rzędzie (ekran i kartka) – pełne rzędy
    rodzaje: {
      'wz-rytm': { ikona: '🔴', nazwa: 'Dokończ rytm', opis: 'Znajdź kawałek, który się powtarza, i powtórz go.', opisFormularz: 'co będzie dalej? kolory, kształty, obrazki, liczby' },
      'wz-brak': { ikona: '❓', nazwa: 'Czego brakuje?', opis: 'Okienko w środku rytmu – patrz na ten sam obrazek w innym kawałku.', opisFormularz: 'puste okienko w środku rytmu' },
      'wz-niepasuje': { ikona: '🙃', nazwa: 'Co nie pasuje?', opis: 'Wszystkie są podobne – jeden jest inny.', opisFormularz: 'jeden obrazek różni się kolorem, kształtem, wielkością albo rodzajem' },
      'wz-sortuj': { ikona: '📦', nazwa: 'Sortuj do pudełek', opis: 'Patrz tylko na jedną cechę: kolor, kształt albo rodzaj.', opisFormularz: 'dotknij obrazka, potem pudełka – według koloru, kształtu albo rodzaju' },
      'wz-porzadek': { ikona: '📏', nazwa: 'Ułóż po kolei', opis: 'Od najmniejszego do największego – zawsze szukaj najmniejszego z tych, które zostały.', opisFormularz: 'od najmniejszego do największego: wielkość, paski, liczby' }
    },
    poziomy: {
      1: { nazwa: 'Proste', opis: 'rytm AB, jedno okienko, 4 obrazki, 2 pudełka, 3 rzeczy do ułożenia' },
      2: { nazwa: 'Średnie', opis: 'rytmy ABB i ABC, liczby co 2, 5, 10, obrazki różnią się dwiema cechami, paski' },
      3: { nazwa: 'Trudne 💪', opis: 'dłuższe rytmy, dwa okienka, liczby w dół, 3 pudełka, liczby dwucyfrowe' }
    },
    domyslne: { rodzaje: ['wz-rytm', 'wz-brak', 'wz-niepasuje', 'wz-sortuj', 'wz-porzadek'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[rodzajKarty(t)](t, i, k); },
    odswiez: function (k, t) { odswiez(k, t, false); },
    klik: function (e, t, k) { Z.klik(e, t, k); },
    klucz: function (k, t) { odswiez(k, t, true); },
    podpowiedz: function (t) { return PODP[rodzajKarty(t)](t); },
    odpowiedzTekst: function (t) {
      var rk = rodzajKarty(t);
      if (rk === 'rytm') return t.pola.map(function (p) { return t.liczby ? String(p.odp) : Z.nazwa(t.paleta[p.odp]); }).join(', ');
      if (rk === 'niepasuje') return Z.nazwa(t.el[t.pola[0].odp]);
      if (rk === 'sortuj') return t.pudla.map(function (p, b) { return 'ABC'[b] + ' (' + p.et + '): ' + t.el.map(function (x, j) { return t.pola[j].odp === b ? j + 1 : 0; }).filter(Boolean).join(', '); }).join('; ') + ' (numery obrazków od lewej)';
      var lb = rodzajEl(t) === 'liczba';   // obrazki i paski mogą mieć tę samą nazwę, więc podajemy ich numery
      return t.el.map(function (x, j) { return { n: lb ? x.liczba : j + 1, r: t.pola[j].odp }; }).sort(function (a, b) { return a.r - b.r; }).map(function (x) { return x.n; }).join(' → ') + (lb ? '' : ' (numery ' + (rodzajEl(t) === 'pasek' ? 'pasków od góry)' : 'obrazków od lewej)'));
    },
    instrukcja: function () {
      return 'Dotykaj obrazków palcem. Rytm: wybierz obrazek z ramki „Do wyboru”. Sortowanie: dotknij obrazka, potem pudełka. Układanie: dotykaj po kolei (drugie dotknięcie cofa numer).';
    },
    instrukcjaDruk: function () {
      return 'Rytm: narysuj, co pasuje w okienku (albo wpisz numer obrazka). Co nie pasuje: otocz kółkiem. Sortowanie: pod obrazkiem wpisz literę pudełka. Układanie: wpisz numery 1, 2, 3…';
    },
    cwiczyc: {
      'wz-rytm': 'znajdź kawałek, który się powtarza, i powtarzaj cały kawałek – nie tylko ostatni obrazek.',
      'wz-brak': 'zaznacz palcem kawałki rytmu; brakujący obrazek jest taki sam, jak na tym samym miejscu w innym kawałku.',
      'wz-niepasuje': 'porównuj po kolei: kolor, kształt, wielkość, co to jest.',
      'wz-sortuj': 'patrz tylko na jedną cechę, o którą pyta zadanie – nie na dwie naraz.',
      'wz-porzadek': 'zawsze szukaj najmniejszego z tych, które zostały; w liczbach porównaj najpierw dziesiątki.'
    }
  });

  window.Wzory = Z;
})();
