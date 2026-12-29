/* dwucyfrowe.js – temat „✖️ Mnożenie i dzielenie w pamięci” (podstawa programowa 2026, 28.12.2026). Rdzeń: tematy.js.
   Liczby dwucyfrowe mnożone i dzielone przez 2, 3, 5 i 10; wynik zawsze jest liczbą naturalną.
   Rodzaje zadań:
     dw-mnoz  – 23 × 3, 14 × 5, 10 × 47 (rozkład na dziesiątki i jedności),
     dw-dziel – 36 : 3, 72 : 3, 95 : 5, 80 : 10 (rozkład na części łatwe do podzielenia),
     dw-tresc – zadania z treścią: mnożenie, dzielenie jako podział (po równo między…) i jako mieszczenie (po ile… – ile razy się mieści).
   Poziomy: 1 – łatwe: pełne dziesiątki i bez przekraczania progu (20 × 3, 12 × 3, 36 : 3); 2 – z rozkładem, wynik do 100 (14 × 5, 48 : 3);
   3 – wszystkie (mnożenie do 3 cyfr: 47 × 5; dzielenie liczb dwucyfrowych, także z tabliczki: 35 : 5). */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los, krok = T.krok;
  var DW = {};
  var TUSZ = '#232a36', NIEB = '#2b59c3', ZIEL = '#2e9d5b', POM = '#ef7d17', FIOL = '#8e5cc9';
  var PRZEZ = [2, 3, 5, 10];

  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 20) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || TUSZ) + '">' + esc(s) + '</text>';
  }
  function odm(n, f) { return Odmiana.odm(n, f[0], f[1], f[2]); }
  function mw(n, f) { return n + ' ' + odm(n, f); }
  function wielka(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // „jest 25 kredek” / „są 24 kredki”
  function czas(n, poj, mn) { return odm(n, [poj, mn, poj]); }

  // ------------------------------------------------------------------ liczby

  // bez przekraczania progu: każda cyfra razy b < 10
  function bezProgu(q, b) { return (q % 10) * b < 10 && Math.floor(q / 10) * b < 10; }
  function zakres(a, b) { var w = []; for (var i = a; i <= b; i++) w.push(i); return w; }
  // mnożenie: [a, b] – a dwucyfrowe
  DW.mnozenie = function (poz) {
    var b = poz === 1 ? los([2, 3, 5, 10, 2, 3]) : los(poz === 2 ? [2, 3, 5, 3, 5] : [2, 3, 5, 3, 5, 10]), kand;   // poziom 2: wynik do 100
    if (b === 10) return [li(10, 99), 10];
    if (poz === 1) kand = zakres(10, 99).filter(function (a) { return a * b <= 100 && (a % 10 === 0 || bezProgu(a, b)); });
    else if (poz === 2) kand = zakres(10, 99).filter(function (a) { return a * b <= 100 && (a % 10) * b >= 10; });
    else kand = zakres(10, 99).filter(function (a) { return a % 10 !== 0 || Util.random() < 0.2; });
    return [los(kand), b];
  };
  // dzielenie: [a, b, q] – a dwucyfrowe, a = q × b
  DW.dzielenie = function (poz) {
    var b = poz === 1 ? los([2, 3, 5, 10, 2, 3]) : los([2, 3, 5, 3, 5, 10]), kand;
    if (b === 10) { var q10 = li(1, 9); return [q10 * 10, 10, q10]; }
    if (poz === 1) kand = zakres(10, 49).filter(function (q) { return q * b <= 99 && (q % 10 === 0 || bezProgu(q, b)); });
    else if (poz === 2) kand = zakres(10, 49).filter(function (q) { return q * b <= 99 && !bezProgu(q, b) && q % 10 !== 0; });
    else kand = zakres(2, 49).filter(function (q) { return q * b >= 10 && q * b <= 99 && (q >= 10 || Util.random() < 0.3); });
    var q = los(kand);
    return [q * b, b, q];
  };
  // dzielenie: rozkład dzielnej na dwie części łatwe do podzielenia (największa wielokrotność 10·b i reszta)
  DW.rozklad = function (a, b) {
    if (b === 10 || a < 10 * b) return null;
    var x = Math.floor(a / (10 * b)) * 10 * b;
    if (a - x === a / b && a - 3 * b > 0) x = a - 3 * b;   // 45 : 3 – nie „30 i 15”, bo 15 to wynik; „36 i 9”
    return [x, a - x];   // a − x = 0, gdy a to pełne dziesiątki podzielne przez b (60 : 3)
  };

  // ------------------------------------------------------------------ rysunki

  // Klocki: wiersze po jednej liczbie (dziesiątki – paski, jedności – kostki). o: { wiersze: [n], et: [tekst], zazn: 'd' | 'j' | null, dziel: x (kreska po x) }
  // Kratka paska jest tak samo duża jak kostka (bok u), więc widać, że pasek to 10 kostek.
  DW.klocki = function (o) {
    var out = [], y = 10, W = 0, u = 9, B = 10 * u;
    function linia(x) { out.push('<line x1="' + (x + 2) + '" y1="' + (y - 4) + '" x2="' + (x + 2) + '" y2="' + (y + B + 4) + '" stroke="' + POM + '" stroke-width="4" stroke-dasharray="6 4"/>'); }
    o.wiersze.forEach(function (n, r) {
      var D = Math.floor(n / 10), J = n % 10, x = 70;
      if (o.et && o.et[r] != null) out.push(txt(30, y + B / 2 + 8, o.et[r], { size: 22, fill: NIEB }));
      for (var i = 0; i < D; i++) {
        if (o.dziel && i * 10 === o.dziel) { linia(x); x += 12; }
        out.push('<rect class="dw-d" x="' + x + '" y="' + y + '" width="' + u + '" height="' + B + '" fill="' + (o.zazn === 'd' ? '#ffe0b2' : '#fde2c4') + '" stroke="' + POM + '" stroke-width="1.5"/>');
        for (var m = 1; m < 10; m++) out.push('<line x1="' + x + '" y1="' + (y + m * u) + '" x2="' + (x + u) + '" y2="' + (y + m * u) + '" stroke="' + POM + '" stroke-opacity=".6"/>');
        x += u + 6;
      }
      if (o.dziel && D * 10 === o.dziel && J) { linia(x); x += 12; }
      x += J && D ? 8 : 0;
      for (var j = 0; j < J; j++) {
        out.push('<rect class="dw-j" x="' + (x + (j % 5) * (u + 4)) + '" y="' + (y + B - u - Math.floor(j / 5) * (u + 4)) + '" width="' + u + '" height="' + u + '" fill="' + (o.zazn === 'j' ? '#c8f0d2' : '#d8f0df') + '" stroke="' + ZIEL + '" stroke-width="1.5"/>');
      }
      x += J ? Math.min(J, 5) * (u + 4) : 0;
      W = Math.max(W, x + 20);
      y += B + 16;
    });
    return { svg: out.join(''), w: Math.max(W, 300), h: y };
  };
  // Grupy (zadania z treścią): o: { rodz: 'podzial' | 'mieszczenie' | 'mnozenie', n: liczba grup (podział, mnożenie), b: po ile (mieszczenie), et: napis w grupie }
  DW.grupy = function (o) {
    var out = [], ile = o.rodz === 'mieszczenie' ? 3 : Math.min(o.n, 5), GW = 120, W = ile * (GW + 14) + 14 + (o.rodz === 'mieszczenie' || o.n > 5 ? 110 : 0), H = 150;
    for (var i = 0; i < ile; i++) {
      var x = 14 + i * (GW + 14), cx = x + GW / 2;
      if (o.rodz === 'mieszczenie') {
        out.push('<rect x="' + x + '" y="20" width="' + GW + '" height="90" rx="10" fill="#fff4c2" stroke="#c9a227" stroke-width="2.5"/>');
        for (var k = 0; k < o.b; k++) out.push('<circle cx="' + n1(x + 18 + (k % 5) * 21) + '" cy="' + (48 + Math.floor(k / 5) * 26) + '" r="8" fill="' + NIEB + '"/>');
        out.push(txt(cx, 138, 'po ' + o.b, { size: 20 }));
      } else {
        out.push('<ellipse cx="' + cx + '" cy="78" rx="56" ry="40" fill="#f3f6fc" stroke="' + NIEB + '" stroke-width="2.5"/>');
        out.push(txt(cx, 88, o.et, { size: 28, fill: o.et === '?' ? POM : NIEB }));
      }
    }
    if (o.rodz === 'mieszczenie') out.push(txt(W - 60, 76, '… ?', { size: 30, fill: POM }));
    else if (o.n > 5) out.push(txt(W - 60, 88, '… (' + o.n + ')', { size: 22, fill: NIEB }));
    return { svg: out.join(''), w: W, h: H };
  };
  if (window.PodpRysuj) PodpRysuj.dodaj('dw-rys', function (s) { return s.co === 'grupy' ? DW.grupy(s) : DW.klocki(s); });
  function dr(o) { o.typ = 'dw-rys'; return o; }

  // ------------------------------------------------------------------ generator

  // twarda spacja między liczbą a jednostką – „900 m”, „6,01 zł” nie łamią się w pół
  var JEDN_RE = /(\d) (?=(km|m|cm|mm|ml|l|t|kg|dag|g|zł|gr|h|min|s)(?![A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ]))/g;
  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: String(polecenie).replace(JEDN_RE, '$1\u00a0'), mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  var F = {
    cukierek: ['cukierek', 'cukierki', 'cukierków'], kredka: ['kredkę', 'kredki', 'kredek'], kredkaM: ['kredka', 'kredki', 'kredek'], dziecko: ['dziecko', 'dzieci', 'dzieci'],
    jajko: ['jajko', 'jajka', 'jajek'], pudelko: ['pudełko', 'pudełka', 'pudełek'], ksiazka: ['książka', 'książki', 'książek'], polka: ['półce', 'półkach', 'półkach'],
    zl: ['złoty', 'złote', 'złotych'], osoba: ['osoba', 'osoby', 'osób'], uczen: ['uczeń', 'uczniów', 'uczniów'], uczenM: ['uczeń', 'uczniowie', 'uczniów'],
    naklejka: ['naklejkę', 'naklejki', 'naklejek'], naklejkaM: ['naklejka', 'naklejki', 'naklejek'], rzad: ['rząd', 'rzędy', 'rzędów'], krzeslo: ['krzesło', 'krzesła', 'krzeseł'],
    kolo: ['koło', 'koła', 'kół'], rower: ['rower', 'rowery', 'rowerów'], kartka: ['kartkę', 'kartki', 'kartek']
  };
  // „między 3 dzieci” → celownik: „3 dzieciom”, „5 osobom”
  var TRESC = {
    mnozenie: [
      function (a, b) { return 'Na jednej półce ' + czas(a, 'stoi', 'stoją') + ' ' + mw(a, F.ksiazka) + '. Ile książek stoi na ' + mw(b, F.polka) + '?'; },
      function (a, b) { return 'W pudełku ' + czas(a, 'jest', 'są') + ' ' + mw(a, F.kredkaM) + '. Ile kredek jest w ' + b + ' takich pudełkach?'; },
      function (a, b) { return 'W jednym rzędzie ' + czas(a, 'stoi', 'stoją') + ' ' + mw(a, F.krzeslo) + '. Ile krzeseł stoi w ' + b + ' ' + odm(b, ['rzędzie', 'rzędach', 'rzędach']) + '?'; },
      function (a, b) { return 'Bilet do kina kosztuje ' + mw(a, F.zl) + '. Ile ' + czas(b, 'zapłaci', 'zapłacą') + ' ' + mw(b, F.osoba) + '?'; }
    ],
    podzial: [
      function (a, b) { return 'Mama ma ' + mw(a, F.cukierek) + '. Rozdała je po równo ' + b + ' dzieciom. Ile cukierków dostało każde dziecko?'; },
      function (a, b) { return 'Naklejki (' + mw(a, ['sztuka', 'sztuki', 'sztuk']) + ') podzielono po równo między ' + mw(b, F.osoba) + '. Ile naklejek dostała każda osoba?'; },
      function (a, b) { return 'Klasa liczy ' + a + ' uczniów. Dzieci podzieliły się na ' + b + ' ' + odm(b, ['równą drużynę', 'równe drużyny', 'równych drużyn']) + '. Ilu uczniów jest w każdej drużynie?'; },
      function (a, b) { return 'Tata rozłożył ' + mw(a, F.jajko) + ' po równo do ' + b + ' ' + odm(b, ['miski', 'misek', 'misek']) + '. Ile jajek jest w każdej misce?'; }
    ],
    mieszczenie: [
      function (a, b) { return 'Mamy ' + mw(a, F.kredka) + '. Wkładamy je do pudełek, po ' + b + ' do każdego. Ile pudełek zapełnimy?'; },
      function (a, b) { return 'Na wycieczce jest ' + a + ' uczniów. Ustawiają się ' + (b === 2 ? 'w pary' : 'w grupy po ' + b) + '. Ile ' + (b === 2 ? 'par' : 'grup') + ' powstanie?'; },
      function (a, b) { return 'Masz ' + mw(a, F.zl) + '. Ile biletów po ' + b + ' zł możesz kupić za wszystkie pieniądze?'; },
      function (a, b) { return 'Do rowerów potrzeba ' + mw(a, F.kolo) + '. Każdy rower ma ' + b + ' koła. Ile rowerów można złożyć?'; }
    ]
  };

  var GEN = {
    'dw-mnoz': function (u) {
      var p = DW.mnozenie(u.poziom), a = p[0], b = p[1], odwr = Util.random() < 0.3;
      var lewa = odwr ? b + ' × ' + a : a + ' × ' + b;
      return zadanie('dw-mnoz', 'dm:' + a + 'x' + b, 'Policz w pamięci.', 'Policz w pamięci: ' + (odwr ? b + ' razy ' + a : a + ' razy ' + b) + '.', [{ odp: a * b }], { a: a, b: b, lewa: lewa });
    },
    'dw-dziel': function (u) {
      var p = DW.dzielenie(u.poziom);
      return zadanie('dw-dziel', 'dd:' + p[0] + ':' + p[1], 'Policz w pamięci.', 'Policz w pamięci: ' + p[0] + ' podzielić przez ' + p[1] + '.', [{ odp: p[2] }], { a: p[0], b: p[1], lewa: p[0] + ' : ' + p[1] });
    },
    'dw-tresc': function (u) {
      var typ = los(['mnozenie', 'podzial', 'mieszczenie']), nr = li(0, TRESC[typ].length - 1), a, b, odp, p;
      if (typ === 'mnozenie') { p = DW.mnozenie(u.poziom); a = p[0]; b = p[1]; odp = a * b; }
      else {
        for (var n = 0; n < 60; n++) { p = DW.dzielenie(u.poziom); if (!(typ === 'mieszczenie' && nr === 3) || p[1] === 2) break; }   // rower ma 2 koła
        if (typ === 'mieszczenie' && nr === 3 && p[1] !== 2) nr = 0;
        a = p[0]; b = p[1]; odp = p[2];
      }
      var s = TRESC[typ][nr](a, b);
      return zadanie('dw-tresc', 'dt:' + typ + nr + ':' + a + ':' + b, s, s, [{ odp: odp }], { znacz: typ, a: a, b: b, nr: nr });
    }
  };
  DW.GEN = GEN;

  // ------------------------------------------------------------------ karta

  var KARTY = {
    'dw-mnoz': function (t, i, k) { k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-kwota', text: t.lewa }), el('span', { class: 'znak', text: '=' }), T.pole(t, i, 0, { dl: 3, aria: 'wynik' })])); },
    'dw-dziel': function (t, i, k) { k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-kwota', text: t.lewa }), el('span', { class: 'znak', text: '=' }), T.pole(t, i, 0, { dl: 2, aria: 'wynik' })])); },
    'dw-tresc': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-odp-wiersz tm-druk' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Działanie:' }), el('span', { class: 'dw-dzialanie', text: '______________' })]));   // tylko na kartce
      k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Odpowiedź:' }), T.pole(t, i, 0, { dl: 3, aria: 'odpowiedź' })]));
    }
  };

  // ------------------------------------------------------------------ podpowiedzi

  function podpMnoz(a, b) {
    var D = Math.floor(a / 10) * 10, J = a % 10, k = [], zad = a + ' × ' + b + ' = ?';
    if (b === 10) {
      k.push(krok('Razy 10 to 10 takich samych liczb. Każda jedność zamienia się w dziesiątkę, a każda dziesiątka – w setkę.', dr({ wiersze: [a], et: [String(a)] }), [zad]));
      k.push(krok('Dlatego przy mnożeniu przez 10 wystarczy dopisać 0 na końcu liczby.', null, ['7 × 10 = 70', (a === 12 ? '13 × 10 = 130' : '12 × 10 = 120'), zad]));
      return k;
    }
    var wiersze = [], et = [];
    for (var i = 0; i < b; i++) { wiersze.push(a); et.push(i === 0 ? '×' + b : ''); }
    k.push(krok(b + ' razy ' + a + ' to ' + b + ' takie same rzędy klocków. Rozłóż ' + a + ' na dziesiątki i jedności' + (J ? ': ' + D + ' i ' + J + '.' : ' – są same dziesiątki.'), dr({ wiersze: wiersze, et: et }), [a + ' = ' + D + (J ? ' + ' + J : '')]));
    k.push(krok('Pomnóż dziesiątki: ' + D / 10 + ' ' + odm(D / 10, ['dziesiątka', 'dziesiątki', 'dziesiątek']) + ' razy ' + b + '.', dr({ wiersze: wiersze, et: et, zazn: 'd' }), [D + ' × ' + b + ' = ?']));
    if (J) {
      k.push(krok('Pomnóż jedności: ' + J + ' × ' + b + '.', dr({ wiersze: wiersze, et: et, zazn: 'j' }), [D + ' × ' + b + ' = ?', J + ' × ' + b + ' = ?']));
      k.push(krok('Dodaj oba wyniki.', null, [D + ' × ' + b + ' + ' + J + ' × ' + b + ' = ?']));
    }
    return k;
  }
  function podpDziel(a, b) {
    var k = [], zad = a + ' : ' + b + ' = ?', r = DW.rozklad(a, b);
    if (b === 10) {
      k.push(krok('Pomyśl: ile dziesiątek jest w liczbie ' + a + '? Tyle razy 10 mieści się w ' + a + '.', dr({ wiersze: [a], et: [String(a)] }), [zad]));
      k.push(krok('Przy dzieleniu przez 10 wystarczy zakryć zero na końcu.', null, [(a === 70 ? '90 : 10 = 9' : '70 : 10 = 7'), zad]));
      return k;
    }
    if (a < 10 * b) {
      k.push(krok('To tabliczka mnożenia. Pomyśl: ile razy ' + b + ' daje ' + a + '?', dr({ wiersze: [a], et: [String(a)] }), ['? × ' + b + ' = ' + a]));
      k.push(krok('Licz po ' + b + ': ' + [1, 2, 3, 4].map(function (n) { return n * b; }).join(', ') + ', … aż dojdziesz do ' + a + '.', null, [zad]));
      return k;
    }
    var dz = r;
    if (!dz[1]) {
      k.push(krok(a + ' to ' + a / 10 + ' ' + odm(a / 10, ['dziesiątka', 'dziesiątki', 'dziesiątek']) + '. Podziel dziesiątki przez ' + b + ' – jak w tabliczce mnożenia.', dr({ wiersze: [a], et: [String(a)], zazn: 'd' }), [a / 10 + ' : ' + b + ' = ?', 'wynik to tyle dziesiątek']));
      k.push(krok('Sprawdź mnożeniem: wynik razy ' + b + ' musi dać ' + a + '.', null, ['? × ' + b + ' = ' + a]));
      return k;
    }
    var opis = dz[0] === Math.floor(a / 10) * 10 ? 'na dziesiątki i jedności: ' + dz[0] + ' i ' + dz[1] : 'na ' + dz[0] + ' i ' + dz[1] + ' – obie części łatwo podzielić przez ' + b;
    k.push(krok('Rozłóż ' + a + ' ' + opis + '.', dr({ wiersze: [a], et: [String(a)], dziel: dz[0] }), [a + ' = ' + dz[0] + ' + ' + dz[1]]));
    k.push(krok('Podziel każdą część przez ' + b + '.', dr({ wiersze: [a], et: [String(a)], dziel: dz[0] }), [dz[0] + ' : ' + b + ' = ?', dz[1] + ' : ' + b + ' = ?']));
    k.push(krok('Dodaj wyniki obu części. Sprawdź mnożeniem: wynik razy ' + b + ' musi dać ' + a + '.', null, ['? + ? = ?', '? × ' + b + ' = ' + a]));
    return k;
  }
  var PODP = {
    'dw-mnoz': function (t) { return { metoda: { id: 'dw-mnoz', nazwa: 'Dziesiątki osobno, jedności osobno' }, kroki: podpMnoz(t.a, t.b), zadanie: t.lewa + ' = ?' }; },
    'dw-dziel': function (t) { return { metoda: { id: 'dw-dziel', nazwa: 'Dzielimy po kawałku' }, kroki: podpDziel(t.a, t.b), zadanie: t.lewa + ' = ?' }; },
    'dw-tresc': function (t) {
      var k = [];
      if (t.znacz === 'mnozenie') {
        k.push(krok('Masz ' + t.b + ' takie same grupy, w każdej po ' + t.a + '. To mnożenie.', dr({ co: 'grupy', rodz: 'mnozenie', n: t.b, et: String(t.a) }), [t.a + ' × ' + t.b + ' = ?']));
        k = k.concat(podpMnoz(t.a, t.b));
      } else if (t.znacz === 'podzial') {
        k.push(krok('Dzielimy ' + t.a + ' po równo na ' + t.b + ' części – każdy dostaje tyle samo. To dzielenie (podział).', dr({ co: 'grupy', rodz: 'podzial', n: t.b, et: '?' }), [t.a + ' : ' + t.b + ' = ?']));
        k = k.concat(podpDziel(t.a, t.b));
      } else {
        k.push(krok('Pakujemy po ' + t.b + '. Szukamy, ile razy ' + t.b + ' mieści się w ' + t.a + '. To dzielenie (mieszczenie).', dr({ co: 'grupy', rodz: 'mieszczenie', b: t.b }), [t.a + ' : ' + t.b + ' = ?']));
        k = k.concat(podpDziel(t.a, t.b));
      }
      return { metoda: { id: 'dw-tresc', nazwa: t.znacz === 'mnozenie' ? 'Grupy po tyle samo' : t.znacz === 'podzial' ? 'Dzielenie – podział po równo' : 'Dzielenie – mieszczenie' }, kroki: k, zadanie: '? = ?' };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'dwucyfrowe', nazwa: 'Mnożenie i dzielenie w pamięci', krotko: 'zadań z mnożenia i dzielenia w pamięci', ikona: '✖️',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jak trudno?',
    drobny: 'Liczby dwucyfrowe razy i przez 2, 3, 5, 10 – dziesiątki osobno, jedności osobno. Punkt za każde zadanie (pół – z podpowiedzią). Wynik i czas zapisują się w historii.',
    rodzaje: {
      'dw-mnoz': { ikona: '✖️', nazwa: 'Mnożenie', opis: 'Rozłóż na dziesiątki i jedności.', opisFormularz: '23 × 3, 14 × 5, 47 × 10' },
      'dw-dziel': { ikona: '➗', nazwa: 'Dzielenie', opis: 'Rozłóż liczbę na części łatwe do podzielenia.', opisFormularz: '36 : 3, 72 : 3, 95 : 5, 80 : 10' },
      'dw-tresc': { ikona: '📖', nazwa: 'Zadania z treścią', opis: 'Po równo między… (podział) albo po ile… (mieszczenie).', opisFormularz: '48 cukierków po równo dla 3 dzieci; kredki po 5 w pudełku' }
    },
    poziomy: {
      1: { nazwa: 'Łatwe', opis: '20 × 3, 12 × 3, 36 : 3' },
      2: { nazwa: 'Z rozkładem', opis: '14 × 5, 48 : 3 (wynik do 100)' },
      3: { nazwa: 'Wszystkie 💪', opis: '47 × 5, 95 : 5' }
    },
    domyslne: { rodzaje: ['dw-mnoz', 'dw-dziel', 'dw-tresc'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      if (t.rodzaj === 'dw-tresc') return (t.znacz === 'mnozenie' ? t.a + ' × ' + t.b : t.a + ' : ' + t.b) + ' = ' + t.pola[0].odp;
      return t.lewa + ' = ' + t.pola[0].odp;
    },
    instrukcja: function (lista) { return 'Wpisz wynik w okienko. Dziesiątki licz osobno, jedności osobno.'; },
    instrukcjaDruk: function (lista) {
      return 'Wpisz wynik w okienko.' + (lista.some(function (t) { return t.rodzaj === 'dw-tresc'; }) ? ' Przy zadaniach z treścią zapisz też działanie.' : '');
    },
    cwiczyc: {
      'dw-mnoz': 'rozkładaj liczbę na dziesiątki i jedności: 14 × 5 = 10 × 5 + 4 × 5.',
      'dw-dziel': 'rozkładaj dzielną na części łatwe do podzielenia: 72 : 3 = 60 : 3 + 12 : 3; sprawdzaj mnożeniem.',
      'dw-tresc': '„po równo między…” to podział, „po ile… – ile razy?” to mieszczenie; oba to dzielenie.'
    }
  });

  window.Dwucyfrowe = DW;
})();
