/* kolejnosc.js – temat „✖️ Kolejność działań i nawiasy” (propozycja nr 7 z PLAN.md, klasa 3, 06.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań:
     k-bez      – bez nawiasów: 2 + 3 × 4, 20 − 12 : 3, 4 × 5 + 3 × 2,
     k-nawiasy  – z nawiasami: (2 + 3) × 4, 30 − (8 + 5), (12 + 6) : 3,
     k-najpierw – które działanie wykonasz najpierw? (wybór z opcji).
   Poziomy: 1 – dwa działania, wyniki do 50, pytanie pomocnicze (wynik pierwszego działania); 2 – dwa działania, do 100;
   3 – trzy działania, do 100. Mnożenie i dzielenie zawsze w zakresie tabliczki (czynniki do 10). */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var K = {};

  // ------------------------------------------------------------------ wyrażenia

  // 'a + b × c' + {a:2,b:3,c:4} → ['2', '+', '3', '×', '4']; nawiasy to osobne znaki
  function tokeny(wzor, w) {
    return wzor.replace(/\(/g, ' ( ').replace(/\)/g, ' ) ').trim().split(/\s+/).map(function (x) { return w[x] != null ? w[x] : x; });
  }
  var OPS = { '+': 1, '−': 1, '×': 2, ':': 2 };
  function jestLiczba(x) { return typeof x === 'number'; }

  // Zapis z pozycjami znaków (do podświetlenia w podpowiedzi): { s, poz: [[od, do] dla każdego tokenu] }
  K.zapis = function (tk) {
    var s = '', poz = [];
    tk.forEach(function (x, i) {
      var p = tk[i - 1];
      if (i > 0 && p !== '(' && x !== ')') s += ' ';
      poz.push([s.length, s.length + String(x).length]);
      s += String(x);
    });
    return { s: s, poz: poz };
  };
  K.tekst = function (tk) { return K.zapis(tk).s; };

  // Jeden krok: najgłębszy nawias, w nim pierwsze × albo :, inaczej pierwsze + albo −.
  function nastepny(tk) {
    var od = 0, doo = tk.length, i;
    // pierwszy od lewej nawias, w którym nie ma już innego nawiasu
    var zam = tk.indexOf(')');
    if (zam >= 0) { doo = zam; od = tk.lastIndexOf('(', zam) + 1; }
    for (i = od; i < doo; i++) if (OPS[tk[i]] === 2) return i;
    for (i = od; i < doo; i++) if (OPS[tk[i]] === 1) return i;
    return -1;
  }
  function licz(a, z, b) { return z === '+' ? a + b : z === '−' ? a - b : z === '×' ? a * b : a / b; }

  // Lista kroków: [{ przed: tokeny, i: indeks znaku, dz: '3 × 4', a, z, b, wynik }]
  K.kroki = function (tk) {
    var k = [], t = tk.slice();
    for (var bez = 0; bez < 10; bez++) {
      var i = nastepny(t);
      if (i < 0) break;
      var a = t[i - 1], z = t[i], b = t[i + 1], w = licz(a, z, b);
      k.push({ przed: t.slice(), i: i, dz: a + ' ' + z + ' ' + b, a: a, z: z, b: b, wynik: w });
      t.splice(i - 1, 3, w);
      // zdejmij nawias wokół samej liczby
      for (var j = 1; j < t.length - 1; j++) if (t[j - 1] === '(' && t[j + 1] === ')' && jestLiczba(t[j])) { t.splice(j + 1, 1); t.splice(j - 1, 1); }
    }
    return k;
  };

  // czy zadanie jest dobre dla dziecka: liczby całkowite, bez ujemnych, tabliczka do 10, wyniki ≤ maks
  function dobre(k, maks) {
    return k.every(function (s) {
      if (s.wynik < 1 || s.wynik !== Math.floor(s.wynik) || s.wynik > maks) return false;   // bez zera i ujemnych (5 − (2 − 2) jest nudne)
      if (s.z === '×' && (s.a > 10 || s.b > 10 || s.a < 2 || s.b < 2)) return false;
      if (s.z === ':' && (s.b < 2 || s.b > 10 || s.wynik > 10 || s.wynik < 1)) return false;
      return true;
    });
  }

  var WZORY = {
    'k-bez': { 2: ['a + b × c', 'a − b × c', 'a × b + c', 'a × b − c', 'a + b : c', 'a − b : c', 'a : b + c'], 3: ['a × b + c × d', 'a × b − c × d', 'a + b × c − d', 'a − b : c + d', 'a × b + c : d', 'a + b × c + d'] },
    'k-nawiasy': { 2: ['( a + b ) × c', '( a − b ) × c', 'a × ( b + c )', 'a × ( b − c )', '( a + b ) : c', 'a − ( b + c )', 'a − ( b − c )'], 3: ['( a + b ) × c − d', 'a × ( b + c ) − d', '( a − b ) × ( c + d )', 'a + ( b + c ) × d', '( a + b ) : c + d', 'a − ( b × c + d )'] }
  };

  function losujWyrazenie(rodzaj, u) {
    var ileOps = u.poziom === 3 ? 3 : 2, maks = u.poziom === 1 ? 50 : 100;
    var pula = rodzaj === 'k-najpierw' ? WZORY['k-bez'][ileOps].concat(WZORY['k-nawiasy'][ileOps]) : WZORY[rodzaj][ileOps];
    // „Które najpierw?” musi mieć jedną dobrą odpowiedź: bez wyrażeń z dwoma nawiasami i z dwoma niezależnymi × albo :
    if (rodzaj === 'k-najpierw') pula = pula.filter(function (w) { return w.split('(').length < 3 && (w.indexOf('(') >= 0 || !/[×:].*[+−].*[×:]/.test(w)); });
    for (var p = 0; p < 500; p++) {
      var wz = los(pula), w = { a: li(2, maks === 50 ? 30 : 60), b: li(2, 10), c: li(2, 10), d: li(2, 20) };
      if (Util.random() < 0.5) w.a = li(2, 10);
      var tk = tokeny(wz, w), k = K.kroki(tk);
      if (dobre(k, maks) && k[k.length - 1].wynik >= 0 && k.length === ileOps) return { tk: tk, k: k, wzor: wz };
    }
    return null;
  }

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  var MOWA = { '+': 'dodać', '−': 'odjąć', '×': 'razy', ':': 'podzielić przez', '(': 'nawias', ')': 'zamknij nawias' };
  K.mowa = function (tk) { return tk.map(function (x) { return MOWA[x] || x; }).join(' '); };

  function gen(rodzaj, u) {
    var e = losujWyrazenie(rodzaj, u), s = K.tekst(e.tk), wyn = e.k[e.k.length - 1].wynik;
    if (rodzaj === 'k-najpierw') {
      // działanie przy nawiasie (np. „(2 + 3) × 4”) zapisujemy jako „(…) × 4”
      var opcje = [], kopia = e.tk;
      kopia.forEach(function (x, i) {
        if (!OPS[x]) return;
        var lew = kopia[i - 1] === ')' ? '(…)' : kopia[i - 1], pr = kopia[i + 1] === '(' ? '(…)' : kopia[i + 1];
        opcje.push({ txt: lew + ' ' + x + ' ' + pr, i: i });
      });
      var odp = opcje.map(function (o) { return o.i; }).indexOf(e.k[0].i);
      if (opcje.some(function (o, j) { return opcje.map(function (q) { return q.txt; }).indexOf(o.txt) !== j; })) return gen(rodzaj, u);   // dwie takie same opcje
      return zadanie(rodzaj, 'kn:' + s, 'Które działanie wykonasz najpierw?', 'Które działanie wykonasz najpierw? ' + K.mowa(e.tk) + '.',
        [{ odp: odp }], { wyr: e.tk, kroki: e.k, opcje: opcje.map(function (o) { return o.txt; }) });
    }
    var pomoc = u.poziom === 1;
    return zadanie(rodzaj, 'k:' + s, pomoc ? 'Policz. Najpierw jedno działanie, potem drugie.' : 'Policz. Pamiętaj o kolejności działań.',
      'Policz: ' + K.mowa(e.tk) + '.', pomoc ? [{ odp: e.k[0].wynik }, { odp: wyn }] : [{ odp: wyn }], { wyr: e.tk, kroki: e.k, pomoc: pomoc });
  }
  var GEN = { 'k-bez': function (u) { return gen('k-bez', u); }, 'k-nawiasy': function (u) { return gen('k-nawiasy', u); }, 'k-najpierw': function (u) { return gen('k-najpierw', u); } };
  K.GEN = GEN;

  // ------------------------------------------------------------------ rysunek podpowiedzi

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // Kolejne linijki rachunku; w każdej podświetlone działanie: o: { linie: [{ tk, i (indeks znaku działania) | null, wynik }] }
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-kolejnosc', function (o) {
    var out = [], CH = 17, X0 = 20, y = 14, H = 52, W = 0, kol = ['#2b59c3', '#ef7d17', '#2e9d5b'];
    o.linie.forEach(function (ln, r) {
      var z = K.zapis(ln.tk), szer = z.s.length * CH;
      if (ln.i != null) {
        var a = z.poz[ln.i - 1][0], b = z.poz[ln.i + 1][1], xa = X0 + a * CH - 4, xb = X0 + b * CH + 4, k = kol[r % 3];
        if (ln.tk[ln.i - 2] === '(' && ln.tk[ln.i + 2] === ')') { xa -= CH; xb += CH; }   // ramka razem z nawiasem, a nie przez jego środek
        out.push('<rect x="' + xa + '" y="' + y + '" width="' + (xb - xa) + '" height="40" rx="8" fill="#fff4c2" stroke="' + k + '" stroke-width="2.5"/>');
        if (ln.wynik != null) {
          out.push('<path d="M' + (xa + xb) / 2 + ' ' + (y + 42) + ' v8" stroke="' + k + '" stroke-width="2.5"/>');
          out.push('<text x="' + ((xa + xb) / 2) + '" y="' + (y + 64) + '" font-size="18" font-weight="800" text-anchor="middle" fill="' + k + '">' + esc(ln.wynik) + '</text>');
        }
      }
      out.push('<text x="' + X0 + '" y="' + (y + 29) + '" font-size="28" font-weight="700" font-family="Consolas, \'Courier New\', monospace" fill="#232a36" textLength="' + szer + '">' + esc(z.s) + '</text>');
      W = Math.max(W, X0 * 2 + szer);
      y += ln.wynik != null ? H + 22 : H;
    });
    return { svg: out.join(''), w: Math.max(W, 260), h: y + 4 };
  });

  // ------------------------------------------------------------------ karta

  var KARTY = function (t, i, k) {
    var s = K.tekst(t.wyr);
    if (t.rodzaj === 'k-najpierw') {
      k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-kwota tm-ko-wyr', text: s })]));
      k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-ko'));
      return;
    }
    if (!t.pomoc) {
      k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-kwota tm-ko-wyr', text: s }), el('span', { class: 'znak', text: '=' }), T.pole(t, i, 0, { dl: 3, aria: 'wynik' })]));
      k.appendChild(el('p', { class: 'tm-dk-miejsce tm-druk', text: 'Obliczenia: ……………………………………' }));
      return;
    }
    k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-kwota tm-ko-wyr', text: s })]));
    var box = el('div', { class: 'tm-dk-odp' });
    box.appendChild(el('div', { class: 'tm-odp-wiersz tm-dk-krok' }, [el('span', { class: 'tm-dk-nr', text: '1' }), el('span', { class: 'odpowiedz-etykieta', text: 'Wynik pierwszego działania:' }), T.pole(t, i, 0, { dl: 3, aria: 'wynik pierwszego działania' })]));
    box.appendChild(el('div', { class: 'tm-odp-wiersz tm-dk-krok' }, [el('span', { class: 'tm-dk-nr', text: '2' }), el('span', { class: 'odpowiedz-etykieta', text: 'Wynik całego zadania:' }), T.pole(t, i, 1, { dl: 3, aria: 'wynik' })]));
    k.appendChild(box);
  };

  // ------------------------------------------------------------------ podpowiedź

  var ZASADA = 'Najpierw nawiasy, potem mnożenie i dzielenie, na końcu dodawanie i odejmowanie (od lewej do prawej).';
  function podpowiedz(t) {
    var krok = T.krok, kr = t.kroki, s = K.tekst(t.wyr), k = [];
    k.push(krok(ZASADA, { typ: 'tm-kolejnosc', linie: [{ tk: t.wyr, i: null }] }));
    var pierwszy = kr[0];
    var dlaczego = pierwszy.przed.indexOf('(') >= 0 && pierwszy.przed.indexOf('(') < pierwszy.i && pierwszy.przed.indexOf(')') > pierwszy.i ? 'Jest nawias – zaczynamy od niego.' :
      OPS[pierwszy.z] === 2 ? 'Mnożenie i dzielenie są przed dodawaniem i odejmowaniem.' : 'Są tylko dodawania i odejmowania – liczymy od lewej.';
    if (t.rodzaj === 'k-najpierw') {
      k.push(krok(dlaczego + ' Które działanie jest pierwsze?', { typ: 'tm-kolejnosc', linie: [{ tk: t.wyr, i: pierwszy.i }] }));
      return { metoda: { id: 'tm-ko-najpierw', nazwa: 'Kolejność działań' }, kroki: k, zadanie: s };
    }
    var linie = [], zap = [];
    kr.forEach(function (st, j) {
      linie.push({ tk: st.przed, i: st.i, wynik: j < kr.length - 1 ? st.wynik : '?' });
      zap.push(st.dz + ' = ' + (j < kr.length - 1 ? st.wynik : '?'));
      k.push(krok((j === 0 ? dlaczego + ' ' : j === kr.length - 1 ? 'Ostatnie działanie: ' : 'Dalej: ') + st.dz + (j < kr.length - 1 ? ' = ' + st.wynik + '.' : ' = ?'),
        { typ: 'tm-kolejnosc', linie: linie.slice() }, zap.slice()));
    });
    return { metoda: { id: 'tm-ko', nazwa: 'Kolejność działań' }, kroki: k, zadanie: s + ' = ?' };
  }

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'kolejnosc', nazwa: 'Kolejność działań', krotko: 'zadań z kolejnością działań', ikona: '✖️',
    pytanieRodzaje: 'Jakie działania?', pytaniePoziom: 'Jak trudne?',
    drobny: 'Najpierw nawiasy, potem mnożenie i dzielenie, na końcu dodawanie i odejmowanie. Punkt za każde zadanie (pół – z podpowiedzią).',
    rodzaje: {
      'k-bez': { ikona: '✖️', nazwa: 'Bez nawiasów', opis: 'Mnożenie i dzielenie przed dodawaniem i odejmowaniem.', opisFormularz: '2 + 3 × 4, 20 − 12 : 3' },
      'k-nawiasy': { ikona: '( )', nazwa: 'Z nawiasami', opis: 'Najpierw to, co w nawiasie.', opisFormularz: '(2 + 3) × 4, 30 − (8 + 5)' },
      'k-najpierw': { ikona: '👉', nazwa: 'Co najpierw?', opis: 'Wskaż działanie, od którego zaczynasz.', opisFormularz: 'które działanie wykonasz najpierw?' }
    },
    poziomy: {
      1: { nazwa: 'Dwa działania, do 50', opis: 'z pytaniem pomocniczym' },
      2: { nazwa: 'Dwa działania, do 100', opis: 'bez pomocy' },
      3: { nazwa: 'Trzy działania, do 100', opis: 'np. 4 × 5 + 3 × 2' }
    },
    domyslne: { rodzaje: ['k-bez', 'k-nawiasy', 'k-najpierw'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: KARTY,
    podpowiedz: podpowiedz,
    odpowiedzTekst: function (t) {
      if (t.rodzaj === 'k-najpierw') return t.opcje[t.pola[0].odp];
      return K.tekst(t.wyr) + ' = ' + t.kroki[t.kroki.length - 1].wynik;
    },
    instrukcja: function (lista) {
      return ZASADA + (lista.some(function (t) { return t.pomoc; }) ? ' W okienku 1 wpisz wynik pierwszego działania.' : '');
    },
    instrukcjaDruk: function (lista) {
      return ZASADA + (lista.some(function (t) { return t.rodzaj === 'k-najpierw'; }) ? ' Przy pytaniu „co najpierw?” zakreśl działanie.' : '');
    },
    cwiczyc: {
      'k-bez': 'mnożenie i dzielenie wykonuj przed dodawaniem i odejmowaniem.',
      'k-nawiasy': 'zawsze zaczynaj od działania w nawiasie.',
      'k-najpierw': 'szukaj najpierw nawiasu, potem znaku × albo :.'
    }
  });

  window.Kolejnosc = K;
})();
