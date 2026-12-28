/* liczenie.js – temat „🐞 Liczenie do 20” dla pierwszoklasisty (28.12.2026).
   Rodzaje: li-ile (ile jest przedmiotów), li-wiecej (gdzie więcej / mniej), li-kolej (który z kolei),
   li-rozklad (rozkład liczby: 8 to 5 i ?), li-zamaluj (zamaluj tyle kółek).
   Poziomy: 1 – do 5, 2 – do 10, 3 – do 20. Polecenia krótkie i czytane na głos, dużo obrazka, mało tekstu.
   Porównywanie znakami < > =, parzystość, ciągi i oś liczbowa są w dziale „Liczby i ich własności”. */
(function () {
  'use strict';

  var T = window.Tematy, el = Util.el, los = T.los, li = T.li, L = {};
  if (!T) return;

  var MAX = { 1: 5, 2: 10, 3: 20 };
  // [obrazek, czego?/kogo? (ile jest…), mianownik l.mn. (po 2–4)]
  var RZECZY = [['🍎', 'jabłek'], ['⭐', 'gwiazdek'], ['🐞', 'biedronek'], ['🎈', 'balonów'], ['🐟', 'rybek'], ['🌼', 'kwiatków'], ['🚗', 'aut'], ['🍓', 'truskawek'], ['🐥', 'kurczaczków'], ['🧁', 'babeczek']];
  // [obrazek, nazwa, zaimek „który/która”]
  var ZWIERZETA = [['🐶', 'pies', 'Który'], ['🐱', 'kot', 'Który'], ['🐸', 'żaba', 'Która'], ['🐷', 'świnka', 'Która'], ['🐰', 'królik', 'Który'], ['🐻', 'miś', 'Który'],
    ['🐮', 'krowa', 'Która'], ['🐵', 'małpka', 'Która'], ['🦁', 'lew', 'Który'], ['🐨', 'koala', 'Który'], ['🐼', 'panda', 'Która'], ['🐯', 'tygrys', 'Który']];
  L.PORZADKOWE = ['', 'pierwszy', 'drugi', 'trzeci', 'czwarty', 'piąty', 'szósty', 'siódmy', 'ósmy', 'dziewiąty', 'dziesiąty'];
  function mieszaj(t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = li(0, i), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }

  // ------------------------------------------------------------------ rysunki (SVG)

  // Miejsca przedmiotów: do 10 – w dwóch rzędach po 5 z małym „rozrzutem”, powyżej 10 – dwie dziesiątki obok siebie.
  L.miejsca = function (n, rozrzut) {
    var m = [];
    for (var i = 0; i < n; i++) {
      var d = Math.floor(i / 10), w = Math.floor((i % 10) / 5), k = i % 5, r = rozrzut ? rozrzut[i] : [0, 0];
      m.push({ x: 26 + k * 46 + r[0], y: 28 + (d * 2 + w) * 46 + (d ? 14 : 0) + r[1] });
    }
    return m;
  };
  // o: { n, ik, rozrzut, odh: [indeksy odhaczone], klik, num: ile pierwszych ma numer, piatki: ramki po pięć }
  L.przedmioty = function (o) {
    var m = L.miejsca(o.n, o.rozrzut), rz = Math.ceil(o.n / 5), h = 10 + rz * 46 + (o.n > 10 ? 14 : 0), s = [];
    if (o.piatki) for (var p = 0; p < rz; p++) {
      var ile = Math.min(5, o.n - p * 5);
      s.push('<rect x="3" y="' + (6 + p * 46 + (p > 1 ? 14 : 0)) + '" width="' + (ile * 46 + 1) + '" height="43" rx="12" fill="#eaf1ff" stroke="#2b59c3" stroke-width="1.5"/>');
    }
    m.forEach(function (q, i) {
      var odh = (o.odh || []).indexOf(i) >= 0;
      s.push('<g class="li-rzecz' + (odh ? ' li-odh' : '') + '" data-i="' + i + '"' + (o.klik ? ' data-tm-klik="1"' : '') + '><circle class="li-tlo" cx="' + q.x + '" cy="' + q.y + '" r="21"/>' +
        '<text x="' + q.x + '" y="' + (q.y + 11) + '" font-size="30" text-anchor="middle">' + o.ik + '</text>' +
        (i < (o.num || 0) ? '<circle cx="' + (q.x + 14) + '" cy="' + (q.y + 13) + '" r="10" fill="#2b59c3"/><text x="' + (q.x + 14) + '" y="' + (q.y + 18) + '" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">' + (i + 1) + '</text>' : '') + '</g>');
    });
    return { svg: s.join(''), w: Math.min(5, o.kol || o.n) * 46 + 6, h: Math.max(h, 10 + Math.ceil((o.kol || 0) / 5) * 46) };
  };
  // Ramka dziesiątkowa (2 × 5), powyżej 10 – dwie. o: { pol: ile kółek narysować, zam: [indeksy], pierwsze: ile niebieskich, klik }
  L.ramka = function (o) {
    var s = [], ram = Math.ceil(o.pol / 10);
    for (var r = 0; r < ram; r++) s.push('<rect x="4" y="' + (4 + r * 104) + '" width="232" height="96" rx="12" fill="#fff" stroke="#8a93a8" stroke-width="2"/>');
    for (var i = 0; i < o.pol; i++) {
      var x = 28 + (i % 5) * 46, y = 28 + Math.floor((i % 10) / 5) * 46 + Math.floor(i / 10) * 104, z = (o.zam || []).indexOf(i) >= 0;
      var kol = o.pierwsze != null ? (i < o.pierwsze ? '#2b6be0' : '#fff') : z ? '#e5522e' : '#fff';
      s.push('<circle class="li-kolko" data-i="' + i + '"' + (o.klik ? ' data-tm-klik="1" tabindex="0" role="button" aria-pressed="' + z + '" aria-label="kółko ' + (i + 1) + '"' : '') +
        ' cx="' + x + '" cy="' + y + '" r="18" fill="' + kol + '" stroke="' + (o.pierwsze != null && i >= o.pierwsze ? '#e08a00" stroke-dasharray="5 4' : '#1f2a44') + '" stroke-width="2.5"/>');
      if (o.pierwsze != null && i >= o.pierwsze && o.pyt) s.push('<text x="' + x + '" y="' + (y + 7) + '" font-size="20" font-weight="700" text-anchor="middle" fill="#b06a00">?</text>');
    }
    return { svg: s.join(''), w: 240, h: ram * 104 };
  };
  // Dom liczby: u góry cała liczba, pod nią dwie części.
  L.dom = function (o) {
    var kolo = function (x, y, t, k) { return '<circle cx="' + x + '" cy="' + y + '" r="24" fill="' + k + '" stroke="#1f2a44" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 9) + '" font-size="25" font-weight="700" text-anchor="middle" fill="#1f2a44">' + t + '</text>'; };
    return { svg: '<path d="M75 40 L38 84 M105 40 L142 84" stroke="#1f2a44" stroke-width="3"/>' + kolo(90, 28, o.n, '#fff4c2') + kolo(32, 100, o.a, '#dbe7ff') + kolo(148, 100, '?', '#ffe3c2'), w: 180, h: 128 };
  };
  L.rzad = function (o) {
    var s = [], W = 46;
    o.z.forEach(function (x, i) {
      if (o.zazn === i) s.push('<rect x="' + (i * W + 3) + '" y="2" width="42" height="44" rx="10" fill="#fff4c2" stroke="#e0a800" stroke-width="2.5"/>');
      s.push('<text x="' + (i * W + 24) + '" y="36" font-size="31" text-anchor="middle">' + x[0] + '</text>');
      if (o.num) { var nr = o.prawo ? o.z.length - i : i + 1; if (nr <= o.num) s.push('<text x="' + (i * W + 24) + '" y="66" font-size="17" font-weight="700" text-anchor="middle" fill="#2b59c3">' + nr + '</text>'); }
    });
    var w = o.z.length * W + 4, y = o.num ? 84 : 62;
    s.push(o.prawo ? '<path d="M' + (w - 6) + ' ' + y + ' H' + (w - 60) + ' m10 -7 l-10 7 l10 7" fill="none" stroke="#2b59c3" stroke-width="3"/>' : '<path d="M6 ' + y + ' H60 m-10 -7 l10 7 l-10 7" fill="none" stroke="#2b59c3" stroke-width="3"/>');
    return { svg: s.join(''), w: w, h: y + 10 };
  };
  function svg(r, klasa, opis) { return '<svg class="li-svg ' + klasa + '" viewBox="0 0 ' + r.w + ' ' + r.h + '" style="width:' + r.w * 1.25 + 'px" role="img" aria-label="' + opis + '" xmlns="http://www.w3.org/2000/svg">' + r.svg + '</svg>'; }
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-li', function (s) { return L[s.co](s); });

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, pola, x) { return Object.assign({ rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: polecenie, pola: pola }, x); }
  function rozrzut(n) { var r = []; for (var i = 0; i < n; i++) r.push([li(-5, 5), li(-4, 4)]); return r; }
  function zakres(p) { return p === 1 ? [2, 5] : p === 2 ? [4, 10] : [11, 20]; }

  var GEN = {
    'li-ile': function (u) {
      var z = zakres(u.poziom), n = li(z[0], z[1]), r = los(RZECZY);
      return zadanie('li-ile', 'li:' + n + ':' + r[0], 'Ile jest ' + r[1] + '?', [{ odp: n }], { n: n, ik: r[0], rozrzut: rozrzut(n), czego: r[1] });
    },
    'li-wiecej': function (u) {
      var m = u.poziom === 1 ? 5 : 10, r = los(RZECZY), wiecej = Util.random() < 0.6, a, b;
      if (Util.random() < 0.2) a = b = li(2, m);
      else { a = li(1, m); do { b = Math.max(1, Math.min(m, a + (Util.random() < 0.5 ? 1 : -1) * li(1, u.poziom === 1 ? 2 : 3))); } while (b === a); }
      var pyt = 'Gdzie jest ' + (wiecej ? 'więcej ' : 'mniej ') + r[1] + '?';
      return zadanie('li-wiecej', 'lw:' + a + ':' + b + ':' + wiecej, pyt, [{ odp: a === b ? 2 : (a > b) === wiecej ? 0 : 1 }], { a: a, b: b, wiecej: wiecej, ik: r[0], ra: rozrzut(a), rb: rozrzut(b), czego: r[1] });
    },
    'li-kolej': function (u) {
      var n = u.poziom === 1 ? 5 : u.poziom === 2 ? li(5, 7) : li(7, 8), z = mieszaj(ZWIERZETA).slice(0, n), nr = li(1, n), prawo = u.poziom === 3 && Util.random() < 0.5, skad = prawo ? 'prawej' : 'lewej';
      var i = prawo ? n - nr : nr - 1;
      if (Util.random() < 0.5) return zadanie('li-kolej', 'lk:' + z.map(function (x) { return x[0]; }).join('') + ':' + nr + skad, z[i][2] + ' z kolei od ' + skad + ' jest ' + z[i][1] + '?', [{ odp: nr }], { wariant: 'numer', z: z, i: i, nr: nr, prawo: prawo });
      var inne = mieszaj(z.filter(function (x) { return x !== z[i]; })).slice(0, 2), op = mieszaj([z[i]].concat(inne));
      return zadanie('li-kolej', 'lo:' + z.map(function (x) { return x[0]; }).join('') + ':' + nr + skad, 'Kto jest ' + L.PORZADKOWE[nr] + ' od ' + skad + '?', [{ odp: op.indexOf(z[i]) }], { wariant: 'kto', z: z, i: i, nr: nr, prawo: prawo, opcje: op.map(function (x) { return x[0] + ' ' + x[1]; }) });
    },
    'li-rozklad': function (u) {
      var z = u.poziom === 1 ? [3, 5] : u.poziom === 2 ? [5, 10] : [11, 20], n = li(z[0], z[1]), a = u.poziom === 3 ? (Util.random() < 0.5 ? 10 : li(1, n - 1)) : li(1, n - 1);
      if (n === a) a = n - 1;
      return zadanie('li-rozklad', 'lr:' + n + ':' + a, n + ' to ' + a + ' i ile?', [{ odp: n - a }], { n: n, a: a });
    },
    'li-zamaluj': function (u) {
      var z = zakres(u.poziom), n = li(z[0], z[1] === 5 ? 5 : z[1] - 1), ks = Odmiana.odm(n, 'kółko', 'kółka', 'kółek');
      return zadanie('li-zamaluj', 'lz:' + n, 'Zamaluj ' + n + ' ' + ks + '.', [{ odp: n }], { n: n, pol: u.poziom === 3 ? 20 : 10 });
    }
  };
  L.GEN = GEN;

  // ------------------------------------------------------------------ karta

  T.IKONY['po lewej'] = '⬅️'; T.IKONY['po prawej'] = '➡️'; T.IKONY['tyle samo'] = '<b>=</b>';

  function rys(html) { return el('div', { class: 'li-rys', html: html }); }
  function wpisz(t, i, k, co) { k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [T.pole(t, i, 0, { dl: 2, aria: co })])); }
  var KARTY = {
    'li-ile': function (t, i, k) { k.appendChild(rys(svg(L.przedmioty({ n: t.n, ik: t.ik, rozrzut: t.rozrzut, odh: t.odh, klik: true }), 'li-klik', 'przedmioty do policzenia'))); wpisz(t, i, k, 'ile jest'); },
    'li-wiecej': function (t, i, k) {
      k.appendChild(el('div', { class: 'li-dwa' }, [['a', 'ra', 'po lewej'], ['b', 'rb', 'po prawej']].map(function (g) {
        return el('div', { class: 'li-pudelko', html: svg(L.przedmioty({ n: t[g[0]], ik: t.ik, rozrzut: t[g[1]], kol: Math.max(t.a, t.b) }), '', 'pudełko ' + g[2]) });
      })));
      k.appendChild(T.opcje(t, i, 0, ['po lewej', 'po prawej', 'tyle samo'], 'li-opcje'));
    },
    'li-kolej': function (t, i, k) {
      k.appendChild(rys(svg(L.rzad({ z: t.z, prawo: t.prawo }), 'li-szeroki', 'zwierzęta w rzędzie')));
      if (t.wariant === 'numer') wpisz(t, i, k, 'który z kolei'); else k.appendChild(T.opcje(t, i, 0, t.opcje, 'li-opcje li-opcje-zw'));
    },
    'li-rozklad': function (t, i, k) {
      k.appendChild(el('div', { class: 'li-dwa' }, [rys(svg(L.dom(t), 'li-dom', t.n + ' to ' + t.a + ' i ile')), rys(svg(L.ramka({ pol: t.n, pierwsze: t.a }), '', 'kółka: ' + t.a + ' niebieskich, reszta pusta'))]));
      k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-kwota', text: t.n + ' to ' + t.a + ' i' }), T.pole(t, i, 0, { dl: 2, aria: 'druga część' })]));
    },
    'li-zamaluj': function (t, i, k) {
      k.appendChild(rys(svg(L.ramka({ pol: t.pol, zam: t.zazn, klik: true }), 'li-klik', 'kółka do zamalowania')));
      k.appendChild(el('p', { class: 'tm-przypomnienie tm-ekran', text: '👆 Dotknij kółka, żeby je zamalować.' }));
    }
  };

  function odswiez(k, t) {
    if (t.rodzaj === 'li-ile') Array.prototype.forEach.call(k.querySelectorAll('.li-rzecz'), function (g) { g.classList.toggle('li-odh', !t.rozwiazane && (t.odh || []).indexOf(+g.dataset.i) >= 0); });
    if (t.rodzaj !== 'li-zamaluj') return;
    var gotowe = t.rozwiazane || t.pola[0].dobre, z = t.pola[0].w === null && !gotowe ? [] : (t.zazn || []);   // kopia na wydruk – nic nie zamalowane
    Array.prototype.forEach.call(k.querySelectorAll('.li-kolko'), function (g) {
      var on = z.indexOf(+g.dataset.i) >= 0;
      g.setAttribute('fill', on ? '#e5522e' : '#fff');
      g.setAttribute('aria-pressed', on);
      if (gotowe) { g.removeAttribute('data-tm-klik'); g.removeAttribute('tabindex'); }
    });
  }
  function klik(e, t, k) {
    var g = e.target.closest('[data-tm-klik]');
    if (!g || t.pola[0].dobre) return;
    var pole = t.rodzaj === 'li-ile' ? 'odh' : 'zazn', l = t[pole] = t[pole] || [], i = +g.dataset.i, j = l.indexOf(i);
    if (j >= 0) l.splice(j, 1); else l.push(i);
    if (pole === 'zazn' && window.App && App.sesja) Session.ustawPole(App.sesja, +k.dataset.nr, 0, l.length || '');
    if (window.Sounds && Sounds.klik) Sounds.klik();
    T.poZmianie();
  }

  // ------------------------------------------------------------------ podpowiedzi

  var krok = T.krok;
  function sc(co, o) { return Object.assign({ typ: 'tm-li', co: co }, o); }
  var PODP = {
    'li-ile': function (t) {
      var o = { n: t.n, ik: t.ik };
      return { metoda: { id: 'tm-li-ile', nazwa: 'Liczymy po kolei' }, zadanie: 'Ile jest ' + t.czego + '?', kroki: [
        krok('Dotykaj po kolei i licz na głos: jeden, dwa, trzy… Każdy raz!', sc('przedmioty', Object.assign({ num: Math.min(3, t.n - 1) }, o)), ['1, 2, 3 …']),
        krok(t.n > 5 ? 'Szybciej: w pełnym rzędzie jest pięć. Licz dalej od pięciu.' : 'Licz dalej, aż dojdziesz do końca. Ostatnia liczba to odpowiedź.', sc('przedmioty', Object.assign({ piatki: t.n > 5, num: t.n > 5 ? 5 : t.n - 1 }, o)), [t.n > 5 ? '5 i jeszcze … = ?' : 'ostatnia liczba = ?'])
      ] };
    },
    'li-wiecej': function (t) {
      return { metoda: { id: 'tm-li-wiecej', nazwa: 'Łączymy w pary' }, zadanie: t.polecenie, kroki: [
        krok('Policz, ile jest po lewej stronie.', sc('przedmioty', { n: t.a, ik: t.ik, num: t.a }), ['po lewej: ' + t.a]),
        krok('Teraz policz, ile jest po prawej stronie.', sc('przedmioty', { n: t.b, ik: t.ik, num: t.b }), ['po lewej: ' + t.a, 'po prawej: ' + t.b]),
        krok('Która liczba jest ' + (t.wiecej ? 'większa' : 'mniejsza') + '? Tę mówimy później, gdy liczymy' + (t.wiecej ? '.' : ', a mniejszą – wcześniej.'), sc('ramka', { pol: 10, pierwsze: Math.min(t.a, t.b) }), [t.a + ' i ' + t.b])
      ] };
    },
    'li-kolej': function (t) {
      var skad = t.prawo ? 'prawej' : 'lewej';
      return { metoda: { id: 'tm-li-kolej', nazwa: 'Liczymy miejsca' }, zadanie: t.polecenie, kroki: [
        krok('Strzałka pokazuje, od której strony liczymy: od ' + skad + '.', sc('rzad', { z: t.z, prawo: t.prawo })),
        krok('Licz po kolei: pierwszy, drugi, trzeci…', sc('rzad', { z: t.z, prawo: t.prawo, num: Math.max(1, t.nr - 1), zazn: t.wariant === 'numer' ? t.i : undefined }), ['1., 2., 3. …'])
      ] };
    },
    'li-rozklad': function (t) {
      return { metoda: { id: 'tm-li-rozklad', nazwa: 'Dwie części' }, zadanie: t.n + ' to ' + t.a + ' i ?', kroki: [
        krok('Wszystkich kółek jest ' + t.n + '. Niebieskich jest ' + t.a + '.', sc('ramka', { pol: t.n, pierwsze: t.a }), [t.n + ' to ' + t.a + ' i ?']),
        krok('Policz puste kółka ze znakiem zapytania. To druga część.', sc('ramka', { pol: t.n, pierwsze: t.a, pyt: true }), [t.a + ' + ? = ' + t.n])
      ] };
    },
    'li-zamaluj': function (t) {
      return { metoda: { id: 'tm-li-zamaluj', nazwa: 'Malujemy i liczymy' }, zadanie: t.polecenie, kroki: [
        krok('Dotykaj kółek po kolei i licz na głos: jeden, dwa, trzy…', sc('ramka', { pol: t.pol, zam: [0, 1, 2].slice(0, Math.max(1, t.n - 1)) }), ['1, 2, 3 …']),
        krok(t.n >= 10 ? 'Cała górna ramka to dziesięć. Zamaluj ją, a potem dolicz resztę.' : t.n > 5 ? 'Cały rząd to pięć. Zamaluj go, a potem dolicz resztę.' : 'Zatrzymaj się, gdy powiesz: ' + t.n + '.', sc('ramka', { pol: t.pol, zam: Array.from({ length: t.n >= 10 ? 10 : t.n > 5 ? 5 : t.n - 1 }, function (x, i) { return i; }) }), [t.n >= 10 ? '10 i jeszcze ?' : t.n > 5 ? '5 i jeszcze ?' : 'stop przy ' + t.n])
      ] };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'liczenie', nazwa: 'Liczenie do 20', krotko: 'zadań z liczenia', ikona: '🐞',
    pytanieRodzaje: 'Co ćwiczymy?', pytaniePoziom: 'Do ilu?',
    drobny: 'Na start szkoły: liczenie przedmiotów, więcej i mniej, kolejność, rozkład liczby. Polecenia można słuchać. Punkt za każde zadanie (pół – z podpowiedzią).',
    rodzaje: {
      'li-ile': { ikona: '🍎', nazwa: 'Ile jest?', opis: 'Dotykaj i licz na głos, w rzędzie jest pięć.', opisFormularz: 'policz jabłka, gwiazdki, rybki' },
      'li-wiecej': { ikona: '🎈', nazwa: 'Więcej czy mniej?', opis: 'Policz jedną i drugą stronę.', opisFormularz: 'gdzie jest więcej, gdzie mniej, a gdzie tyle samo' },
      'li-kolej': { ikona: '🐸', nazwa: 'Który z kolei?', opis: 'Licz miejsca od strony, którą pokazuje strzałka.', opisFormularz: 'trzeci od lewej, drugi od prawej' },
      'li-rozklad': { ikona: '🏠', nazwa: 'Rozkład liczby', opis: 'Liczba to dwie części.', opisFormularz: '8 to 5 i ile?' },
      'li-zamaluj': { ikona: '🖍️', nazwa: 'Zamaluj tyle', opis: 'Cały rząd to pięć, cała ramka – dziesięć.', opisFormularz: 'zamaluj 7 kółek' }
    },
    poziomy: {
      1: { nazwa: 'Do 5', opis: 'na sam początek' },
      2: { nazwa: 'Do 10', opis: 'np. 7 to 4 i 3' },
      3: { nazwa: 'Do 20', opis: 'dziesiątka i jedności, także od prawej' }
    },
    domyslne: { rodzaje: ['li-ile', 'li-wiecej', 'li-kolej', 'li-rozklad', 'li-zamaluj'], poziom: 2, liczba: 6 },
    liczby: [6, 8, 10],
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    odswiez: odswiez, klik: klik,
    klucz: function (k, t) { if (t.rodzaj === 'li-zamaluj') Array.prototype.forEach.call(k.querySelectorAll('.li-kolko'), function (g) { g.setAttribute('fill', +g.dataset.i < t.n ? '#bbb' : '#fff'); }); },
    pokaz: function (t) { if (t.rodzaj === 'li-zamaluj') t.zazn = Array.from({ length: t.n }, function (x, i) { return i; }); },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      var o = t.pola[0].odp;
      if (t.rodzaj === 'li-wiecej') return ['po lewej', 'po prawej', 'tyle samo'][o];
      if (t.rodzaj === 'li-kolej') return t.wariant === 'numer' ? o + '. od ' + (t.prawo ? 'prawej' : 'lewej') : t.opcje[o];
      if (t.rodzaj === 'li-rozklad') return t.n + ' to ' + t.a + ' i ' + o;
      return t.rodzaj === 'li-zamaluj' ? 'zamalowane: ' + o : String(o);
    },
    instrukcja: function () { return 'Policz i wpisz liczbę albo dotknij odpowiedzi. Obrazki możesz odhaczać palcem, żeby się nie pomylić.'; },
    instrukcjaDruk: function () { return 'Policz i wpisz liczbę albo otocz odpowiedź kółkiem. Kółka zamaluj kredką.'; },
    cwiczyc: {
      'li-ile': 'dotykaj każdej rzeczy raz i licz na głos; pełny rząd to pięć.',
      'li-wiecej': 'policz obie strony i porównaj liczby.',
      'li-kolej': 'zacznij od strony ze strzałką i licz miejsca, nie zwierzęta po drugiej stronie.',
      'li-rozklad': 'układaj liczbę z guzików: ile leży, ile brakuje.',
      'li-zamaluj': 'licz na głos przy każdym kółku; pełny rząd to pięć.'
    }
  });

  window.Liczenie = L;
})();
