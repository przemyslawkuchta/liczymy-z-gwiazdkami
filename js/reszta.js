/* reszta.js – temat „🍪 Dzielenie z resztą” (propozycja nr 8 z PLAN.md, klasa 3, 06.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań:
     r-oblicz   – 17 : 5 = ? r. ? (dwa okienka: wynik i reszta),
     r-tresc    – pakujemy cukierki po 5 do torebek / dzielimy po równo / ile łódek potrzeba (poziom 3),
     r-brakuje  – ? : 4 = 5 r. 3 (jaką liczbę dzielono?).
   Poziomy: 1 – dzielenie przez 2–5, do 30; 2 – przez 2–9, do 50; 3 – przez 2–10, do 100. Wynik zawsze w tabliczce (do 10). */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var R = {};

  var ZAKRES = { 1: { d: 5, max: 30 }, 2: { d: 9, max: 50 }, 3: { d: 10, max: 100 } };
  R.ZAKRES = ZAKRES;

  // { n, d, q, r }: n = d × q + r, r < d
  R.losuj = function (poz, bezZera) {
    var z = ZAKRES[poz];
    for (var p = 0; p < 200; p++) {
      var d = li(2, z.d), q = li(1, Math.min(10, Math.floor((z.max - 1) / d))), r = Util.random() < (bezZera || poz === 1 ? 0 : 0.12) ? 0 : li(1, d - 1);
      var n = d * q + r;
      if (n <= z.max && n > d) return { n: n, d: d, q: q, r: r };
    }
    return { n: 7, d: 2, q: 3, r: 1 };
  };
  function n(x, f) { return x + ' ' + Odmiana.odm(x, f[0], f[1], f[2]); }

  // ------------------------------------------------------------------ rysunek

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // Kropki w paczkach: o: { n, d, ile: ile pełnych paczek pokazać (domyślnie wszystkie), reszta: podświetl resztę }
  R.paczki = function (o) {
    var out = [], S = 22, X0 = 40, y = 8, q = Math.floor(o.n / o.d), r = o.n % o.d, ile = o.ile == null ? q : o.ile, uzyte = 0;
    for (var g = 0; g < ile; g++) {
      out.push('<rect x="' + (X0 - 6) + '" y="' + y + '" width="' + (o.d * S + 12) + '" height="' + (S + 8) + '" rx="10" fill="#dfe8fb" stroke="#2b59c3" stroke-width="1.5"/>');
      out.push('<text x="' + (X0 - 14) + '" y="' + (y + S - 1) + '" font-size="15" font-weight="700" text-anchor="end" fill="#2b59c3">' + (g + 1) + '</text>');
      for (var i = 0; i < o.d; i++) out.push('<circle cx="' + (X0 + i * S + S / 2) + '" cy="' + (y + 4 + S / 2) + '" r="8" fill="#ef7d17"/>');
      uzyte += o.d; y += S + 14;
    }
    var zost = o.n - uzyte;
    if (zost > 0) {
      var wiersze = Math.ceil(zost / 10);
      if (o.reszta) out.push('<rect x="' + (X0 - 6) + '" y="' + y + '" width="' + (Math.min(zost, 10) * S + 12) + '" height="' + (wiersze * S + 8) + '" rx="10" fill="#fff4c2" stroke="#e0a800" stroke-width="2.5" stroke-dasharray="5 3"/>');
      for (var j = 0; j < zost; j++) out.push('<circle cx="' + (X0 + (j % 10) * S + S / 2) + '" cy="' + (y + 4 + Math.floor(j / 10) * S + S / 2) + '" r="8" fill="' + (o.reszta ? '#e0a800' : '#ef7d17') + '"/>');
      if (o.reszta) out.push('<text x="' + (X0 + Math.min(zost, 10) * S + 16) + '" y="' + (y + S - 1) + '" font-size="15" font-weight="700" fill="#8a6d00">' + esc('reszta ' + zost) + '</text>');
      y += wiersze * S + 14;
    }
    return { svg: out.join(''), w: Math.max(X0 + Math.max(o.d, 10) * S + 110, 260), h: y + 2 };
  };
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-paczki', function (s) { return R.paczki(s); });

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  var RZECZY = [
    ['🍬', ['cukierek', 'cukierki', 'cukierków'], ['torebka', 'torebki', 'torebek'], 'do torebki'],
    ['🍪', ['ciastko', 'ciastka', 'ciastek'], ['pudełko', 'pudełka', 'pudełek'], 'do pudełka'],
    ['🖍️', ['kredka', 'kredki', 'kredek'], ['pudełko', 'pudełka', 'pudełek'], 'do pudełka'],
    ['🥚', ['jajko', 'jajka', 'jajek'], ['wytłaczanka', 'wytłaczanki', 'wytłaczanek'], 'do wytłaczanki'],
    ['🍎', ['jabłko', 'jabłka', 'jabłek'], ['koszyk', 'koszyki', 'koszyków'], 'do koszyka']
  ];

  var GEN = {
    'r-oblicz': function (u) {
      var x = R.losuj(u.poziom);
      return zadanie('r-oblicz', 'ro:' + x.n + ':' + x.d, 'Podziel z resztą.', 'Podziel ' + x.n + ' przez ' + x.d + '. Ile wyjdzie i ile zostanie reszty?',
        [{ odp: x.q }, { odp: x.r }], x);
    },
    'r-tresc': function (u) {
      var x = R.losuj(u.poziom, true), r = los(RZECZY), w = Util.random();
      if (u.poziom === 3 && w < 0.35) {
        var tekst = n(x.n, ['dziecko', 'dzieci', 'dzieci']) + ' płynie łódkami. W jednej łódce ' + Odmiana.odm(x.d, 'mieści', 'mieszczą', 'mieści') + ' się ' + n(x.d, ['osoba', 'osoby', 'osób']) + '.';
        return zadanie('r-tresc', 'rl:' + x.n + ':' + x.d, tekst + ' Ile łódek potrzeba, żeby popłynęły wszystkie dzieci?', tekst + ' Ile łódek potrzeba, żeby popłynęły wszystkie dzieci?',
          [{ odp: x.q + 1 }], { n: x.n, d: x.d, q: x.q, r: x.r, wariant: 'lodki', ikona: '🚣' });
      }
      if (w < 0.65) {
        var t1 = 'Mamy ' + n(x.n, r[1]) + '. Pakujemy po ' + x.d + ' ' + r[3] + '.';
        return zadanie('r-tresc', 'rp:' + x.n + ':' + x.d, t1 + ' Ile będzie pełnych ' + r[2][2] + '? Ile ' + r[1][2] + ' zostanie?', t1 + ' Ile będzie pełnych ' + r[2][2] + '? Ile ' + r[1][2] + ' zostanie?',
          [{ odp: x.q }, { odp: x.r }], { n: x.n, d: x.d, q: x.q, r: x.r, wariant: 'paczki', ikona: r[0], et1: 'Pełnych ' + r[2][2] + ':', et2: 'Zostanie:' });
      }
      var t2 = n(x.n, r[1]) + ' dzielimy po równo między ' + x.d + ' ' + Odmiana.odm(x.d, 'dziecko', 'dzieci', 'dzieci') + '.';
      t2 = T.wielka(t2);
      return zadanie('r-tresc', 'rd:' + x.n + ':' + x.d, t2 + ' Ile dostanie każde dziecko? Ile ' + r[1][2] + ' zostanie?', t2 + ' Ile dostanie każde dziecko? Ile ' + r[1][2] + ' zostanie?',
        [{ odp: x.q }, { odp: x.r }], { n: x.n, d: x.d, q: x.q, r: x.r, wariant: 'po-rowno', ikona: r[0], et1: 'Każde dostanie:', et2: 'Zostanie:' });
    },
    'r-brakuje': function (u) {
      var x = R.losuj(u.poziom, true);
      return zadanie('r-brakuje', 'rb:' + x.n + ':' + x.d, 'Jaką liczbę podzielono?', 'Jaką liczbę podzielono przez ' + x.d + ', jeśli wyszło ' + x.q + ' i reszta ' + x.r + '?',
        [{ odp: x.n }], x);
    }
  };
  R.GEN = GEN;

  // ------------------------------------------------------------------ karta

  function wiersz(etyk, rzeczy) { return el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: etyk })].concat(rzeczy)); }
  var KARTY = {
    'r-oblicz': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-kwota', text: t.n + ' : ' + t.d }), el('span', { class: 'znak', text: '=' }),
        T.pole(t, i, 0, { dl: 2, aria: 'wynik' }), el('span', { class: 'tm-jedn', text: 'r.' }), T.pole(t, i, 1, { dl: 2, aria: 'reszta' })]));
    },
    'r-tresc': function (t, i, k) {
      if (t.wariant === 'lodki') { k.appendChild(wiersz('Łódek:', [T.pole(t, i, 0, { dl: 2, aria: 'ile łódek' })])); return; }
      k.appendChild(wiersz(t.et1, [T.pole(t, i, 0, { dl: 2, aria: 'wynik' })]));
      k.appendChild(wiersz(t.et2, [T.pole(t, i, 1, { dl: 2, aria: 'reszta' })]));
      k.appendChild(el('p', { class: 'tm-dk-miejsce tm-druk', text: 'Obliczenia: ……………………………………' }));
    },
    'r-brakuje': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-rownanie' }, [T.pole(t, i, 0, { dl: 3, aria: 'dzielna' }), el('span', { class: 'tm-kwota', text: ': ' + t.d + ' = ' + t.q + ' r. ' + t.r })]));
    }
  };

  // ------------------------------------------------------------------ podpowiedzi

  var krok = T.krok;
  function podpowiedz(t) {
    var k = [], dq = t.d * t.q, pa = function (o) { o.typ = 'tm-paczki'; o.n = t.n; o.d = t.d; return o; };
    if (t.rodzaj === 'r-brakuje') {
      k.push(krok('Sprawdzanie dzielenia działa w drugą stronę: wynik razy dzielnik, a potem dodaj resztę.', pa({ reszta: true }), [t.q + ' × ' + t.d + ' + ' + t.r + ' = ?']));
      k.push(krok('Najpierw ' + t.q + ' × ' + t.d + ' = ' + dq + ', potem dodaj resztę ' + t.r + '.', pa({ reszta: true }), [t.q + ' × ' + t.d + ' = ' + dq, dq + ' + ' + t.r + ' = ?']));
      return { metoda: { id: 'tm-re-brak', nazwa: 'Mnożenie sprawdza dzielenie' }, kroki: k, zadanie: '? : ' + t.d + ' = ' + t.q + ' r. ' + t.r };
    }
    k.push(krok('Układamy ' + t.n + ' po ' + t.d + '. Ile pełnych grup się zmieści?', pa({ ile: 0 })));
    k.push(krok('Szukaj w tabliczce: ' + t.d + ' razy ile daje najwięcej, ale nie więcej niż ' + t.n + '? ' + t.d + ' × ' + t.q + ' = ' + dq + (t.q < 10 ? ', a ' + t.d + ' × ' + (t.q + 1) + ' = ' + t.d * (t.q + 1) + ' to już za dużo.' : '.'),
      pa({}), [t.d + ' × ' + t.q + ' = ' + dq]));
    k.push(krok('Reszta to to, co zostało: ' + t.n + ' − ' + dq + '. Reszta jest zawsze mniejsza niż ' + t.d + '.', pa({ reszta: true }), [t.d + ' × ' + t.q + ' = ' + dq, t.n + ' − ' + dq + ' = ?']));
    if (t.wariant === 'lodki') k.push(krok('Dzieci z reszty też muszą popłynąć – potrzebna jest jeszcze jedna łódka!', pa({ reszta: true }), [t.n + ' : ' + t.d + ' = ' + t.q + ' r. ' + t.r, t.q + ' + 1 = ?']));
    return { metoda: { id: 'tm-re', nazwa: 'Dzielenie z resztą' }, kroki: k, zadanie: t.n + ' : ' + t.d + ' = ? r. ?' };
  }

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'reszta', nazwa: 'Dzielenie z resztą', krotko: 'dzieleń z resztą', ikona: '🍪',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jakie liczby?',
    drobny: '17 : 5 = 3 r. 2, bo 5 × 3 = 15 i zostają 2. Punkt za każde zadanie (pół – z podpowiedzią).',
    rodzaje: {
      'r-oblicz': { ikona: '➗', nazwa: 'Dzielenie z resztą', opis: 'Największy wynik z tabliczki, reszta mniejsza niż dzielnik.', opisFormularz: '17 : 5 = ? r. ?' },
      'r-tresc': { ikona: '🍬', nazwa: 'Zadania z treścią', opis: 'Pakujemy, dzielimy po równo, liczymy łódki.', opisFormularz: '17 cukierków po 5 do torebki – ile torebek, ile zostanie?' },
      'r-brakuje': { ikona: '🔍', nazwa: 'Jaką liczbę dzielono?', opis: 'Wynik × dzielnik + reszta.', opisFormularz: '? : 4 = 5 r. 3' }
    },
    poziomy: {
      1: { nazwa: 'Przez 2–5', opis: 'do 30' },
      2: { nazwa: 'Przez 2–9', opis: 'do 50' },
      3: { nazwa: 'Przez 2–10', opis: 'do 100, łódki' }
    },
    domyslne: { rodzaje: ['r-oblicz', 'r-tresc'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    podpowiedz: podpowiedz,
    odpowiedzTekst: function (t) {
      if (t.rodzaj === 'r-brakuje') return t.n + ' : ' + t.d + ' = ' + t.q + ' r. ' + t.r;
      if (t.wariant === 'lodki') return (t.q + 1) + ' ' + Odmiana.odm(t.q + 1, 'łódka', 'łódki', 'łódek') + ' (' + t.n + ' : ' + t.d + ' = ' + t.q + ' r. ' + t.r + ')';
      return t.n + ' : ' + t.d + ' = ' + t.q + ' r. ' + t.r;
    },
    instrukcja: function (lista) {
      var dwa = (lista || []).filter(function (t) { return t.pola.length === 2; }).length, jedno = (lista || []).length - dwa;
      return (dwa || !jedno ? (jedno ? 'Gdy są dwa okienka: w' : 'W') + ' pierwsze okienko wpisz wynik dzielenia, w drugie – resztę. ' : 'Wpisz liczbę w okienko. ') +
        'Reszta jest zawsze mniejsza niż liczba, przez którą dzielisz.';
    },
    cwiczyc: {
      'r-oblicz': 'szukaj w tabliczce największego wyniku, który się mieści; reszta < dzielnik.',
      'r-tresc': 'zapisz dzielenie z resztą; przy łódkach reszta też potrzebuje miejsca.',
      'r-brakuje': 'wynik × dzielnik + reszta.'
    }
  });

  window.Reszta = R;
})();
