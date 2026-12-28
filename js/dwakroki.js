/* dwakroki.js – temat „👣 Zadania na dwa kroki” (propozycja nr 5 z PLAN.md: zadania dwudziałaniowe, 06.12.2026). Rdzeń: tematy.js.
   Krótkie zadania z treścią, które rozwiązuje się dwoma działaniami. Rodzaje (szablony):
     dk-zakupy   – zakupy: 3 zeszyty po 4 zł, płacisz 20 zł – ile reszty? piłka i 3 lizaki – ile razem?
     dk-zmiana   – coś ubywa i przybywa: autobus (wysiadło, wsiadło), półki (po 6 książek, zabrano 5), podział i zjedzenie,
     dk-porownaj – porównanie i razem: o 5 więcej / o 3 mniej / 3 razy więcej – ile razem?
   Poziomy: 1 – do 20, z pytaniem pomocniczym (dwa okienka: krok 1 i odpowiedź); 2 – do 50, bez pomocy; 3 – do 100. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var D = {};

  var DZIECI = [['Ola', 'f'], ['Tomek', 'm'], ['Ala', 'f'], ['Kuba', 'm'], ['Zosia', 'f'], ['Bartek', 'm'], ['Kasia', 'f'], ['Filip', 'm'], ['Hania', 'f'], ['Staś', 'm']];
  function dwoje() { var a = los(DZIECI), b; do { b = los(DZIECI); } while (b === a); return [a, b]; }
  function cz(osoba, m, f) { return osoba[1] === 'f' ? f : m; }   // czasownik: kupił / kupiła
  function n(liczba, f) { return liczba + ' ' + Odmiana.odm(liczba, f[0], f[1], f[2]); }
  var ZL = ['złoty', 'złote', 'złotych'];
  function zl(x) { return x + ' zł'; }
  // zdanie odpowiedzi: napisy, P – okienko, O(formy) – słowo odmieniane według liczby w okienku
  var P = { pole: true };
  function O(f) { return { odm: f }; }
  function duza(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  var OSOBA = ['osoba', 'osoby', 'osób'], KSIAZKA = ['książka', 'książki', 'książek'], CUKIEREK = ['cukierek', 'cukierki', 'cukierków'];
  function zlM(x) { return n(x, ZL); }

  // [ikona, formy (1, 2–4, 5+), biernik l.poj.]
  var RZECZY = [
    ['📒', ['zeszyt', 'zeszyty', 'zeszytów']], ['🖊️', ['długopis', 'długopisy', 'długopisów']], ['🍭', ['lizak', 'lizaki', 'lizaków']],
    ['🥖', ['bułka', 'bułki', 'bułek']], ['🍎', ['jabłko', 'jabłka', 'jabłek']], ['✏️', ['ołówek', 'ołówki', 'ołówków']], ['🎈', ['balon', 'balony', 'balonów']]
  ];
  var DUZE = [['⚽', 'piłkę'], ['📕', 'książkę'], ['🧸', 'misia'], ['🧩', 'puzzle'], ['🎨', 'farby']];
  var POR = [
    ['⭐', ['naklejka', 'naklejki', 'naklejek'], 'naklejkę'], ['🔵', ['kulka', 'kulki', 'kulek'], 'kulkę'], ['🌰', ['kasztan', 'kasztany', 'kasztanów'], 'kasztan'],
    ['🐚', ['muszelka', 'muszelki', 'muszelek'], 'muszelkę'], ['🃏', ['karta', 'karty', 'kart'], 'kartę']   // [ikona, formy, biernik l.poj. – „ma 1 kulkę”]
  ];

  // zakresy liczb: max – wynik i liczby w treści; tab – największy czynnik w mnożeniu
  var ZAKRES = { 1: { max: 20, tab: 5 }, 2: { max: 50, tab: 7 }, 3: { max: 100, tab: 10 } };

  function zadanie(rodzaj, klucz, s, u) {
    var t = {
      rodzaj: rodzaj, klucz: klucz, polecenie: s.tekst + ' ' + s.pyt, mowa: s.tekst + ' ' + (s.pytM || s.pyt),
      pomoc: u.poziom === 1, pyt: s.pyt, zd1: s.zd1, zd2: s.zd2, pyt1: s.pyt1, dz1: s.dz1, w1: s.w1, dz2: s.dz2, odp: s.odp, jedn: s.jedn, grupy: s.grupy || null, ikona: s.ikona
    };
    t.pola = t.pomoc ? [{ odp: s.w1 }, { odp: s.odp }] : [{ odp: s.odp }];
    return t;
  }

  var GEN = {
    'dk-zakupy': function (u) {
      var z = ZAKRES[u.poziom], o = los(DZIECI), r = los(RZECZY), a, b, c, Z, s;
      if (Util.random() < 0.5) {
        // reszta: a sztuk po b zł, płaci Z zł
        for (;;) {
          a = li(2, Math.min(z.tab, 6)); b = li(2, z.tab); Z = los([10, 20, 50, 100].filter(function (v) { return v <= z.max; }));
          if (a * b < Z && a * b >= Z / 3) break;
        }
        s = {
          tekst: o[0] + ' ' + cz(o, 'kupił', 'kupiła') + ' ' + n(a, r[1]) + ' po ' + zl(b) + '. ' + cz(o, 'Zapłacił', 'Zapłaciła') + ' banknotem ' + zl(Z) + '.',
          pyt: 'Ile reszty ' + cz(o, 'dostał', 'dostała') + '?',
          pyt1: 'Ile kosztowały ' + r[1][1] + '?', dz1: a + ' × ' + b, w1: a * b, dz2: Z + ' − ' + a * b, odp: Z - a * b, jedn: 'zł', ikona: r[0], grupy: { n: a, cena: zl(b) },
          zd1: [duza(r[1][1]) + ' kosztowały ', P, ' zł.'], zd2: [o[0] + ' ' + cz(o, 'dostał', 'dostała') + ' ', P, ' zł reszty.']
        };
        var t = zadanie('dk-zakupy', 'dzr:' + a + ':' + b + ':' + Z, s, u);
        t.mowa = o[0] + ' ' + cz(o, 'kupił', 'kupiła') + ' ' + n(a, r[1]) + ' po ' + zlM(b) + '. ' + cz(o, 'Zapłacił', 'Zapłaciła') + ' banknotem ' + zlM(Z) + '. ' + s.pyt;
        return t;
      }
      // suma: duża rzecz za a zł + b sztuk po c zł
      var d = los(DUZE);
      for (;;) {
        b = li(2, Math.min(z.tab, 6)); c = li(2, z.tab); a = li(3, z.max - 2);
        if (a + b * c <= z.max && b * c >= 4) break;
      }
      s = {
        tekst: o[0] + ' ' + cz(o, 'kupił', 'kupiła') + ' ' + d[1] + ' za ' + zl(a) + ' i ' + n(b, r[1]) + ' po ' + zl(c) + '.',
        pyt: 'Ile ' + cz(o, 'zapłacił', 'zapłaciła') + ' za wszystko?',
        pyt1: 'Ile kosztowały ' + r[1][1] + '?', dz1: b + ' × ' + c, w1: b * c, dz2: a + ' + ' + b * c, odp: a + b * c, jedn: 'zł', ikona: r[0], grupy: { n: b, cena: zl(c) },
        zd1: [duza(r[1][1]) + ' kosztowały ', P, ' zł.'], zd2: [o[0] + ' ' + cz(o, 'zapłacił', 'zapłaciła') + ' za wszystko ', P, ' zł.']
      };
      var t2 = zadanie('dk-zakupy', 'dzs:' + a + ':' + b + ':' + c, s, u);
      t2.mowa = o[0] + ' ' + cz(o, 'kupił', 'kupiła') + ' ' + d[1] + ' za ' + zlM(a) + ' i ' + n(b, r[1]) + ' po ' + zlM(c) + '. ' + s.pyt;
      return t2;
    },
    'dk-zmiana': function (u) {
      var z = ZAKRES[u.poziom], r = Util.random(), a, b, c, s;
      if (r < 0.34) {
        for (;;) { a = li(5, z.max); b = li(2, a - 1); c = li(2, z.max); if (a - b + c <= z.max && a - b > 0) break; }
        s = {
          tekst: 'W autobusie ' + Odmiana.odm(a, 'jechała', 'jechały', 'jechało') + ' ' + n(a, ['osoba', 'osoby', 'osób']) + '. Na przystanku ' + Odmiana.odm(b, 'wysiadła', 'wysiadły', 'wysiadło') + ' ' + b + ', a ' + Odmiana.odm(c, 'wsiadła', 'wsiadły', 'wsiadło') + ' ' + c + '.',
          pyt: 'Ile osób jedzie teraz autobusem?',
          pyt1: 'Ile osób zostało po wyjściu?', dz1: a + ' − ' + b, w1: a - b, dz2: (a - b) + ' + ' + c, odp: a - b + c, jedn: 'osób', ikona: '🚌',
          zd1: ['Po wyjściu w autobusie ', O(['została', 'zostały', 'zostało']), ' ', P, ' ', O(OSOBA), '.'],
          zd2: ['Teraz autobusem ', O(['jedzie', 'jadą', 'jedzie']), ' ', P, ' ', O(OSOBA), '.']
        };
        return zadanie('dk-zmiana', 'dza:' + a + ':' + b + ':' + c, s, u);
      }
      if (r < 0.67) {
        for (;;) { a = li(2, Math.min(z.tab, 6)); b = li(2, z.tab); c = li(1, a * b - 1); if (a * b <= z.max && c < a * b) break; }
        s = {
          tekst: 'Na ' + a + ' półkach stoi po ' + n(b, ['książka', 'książki', 'książek']) + '. Dzieci wypożyczyły ' + n(c, ['książkę', 'książki', 'książek']) + '.',
          pyt: 'Ile książek zostało na półkach?',
          pyt1: 'Ile książek było na półkach?', dz1: a + ' × ' + b, w1: a * b, dz2: a * b + ' − ' + c, odp: a * b - c, jedn: 'książek', ikona: '📚', grupy: { n: a, po: b },
          zd1: ['Na półkach ', O(['była', 'były', 'było']), ' ', P, ' ', O(KSIAZKA), '.'],
          zd2: ['Na półkach ', O(['została', 'zostały', 'zostało']), ' ', P, ' ', O(KSIAZKA), '.']
        };
        return zadanie('dk-zmiana', 'dzp:' + a + ':' + b + ':' + c, s, u);
      }
      for (;;) { b = li(2, Math.min(z.tab, 6)); var po = li(2, z.tab); a = b * po; c = li(1, po - 1); if (a <= z.max && po >= 2) break; }
      var po2 = a / b;
      s = {
        tekst: 'Mama rozdzieliła ' + n(a, ['cukierek', 'cukierki', 'cukierków']) + ' po równo między ' + b + ' ' + Odmiana.odm(b, 'dziecko', 'dzieci', 'dzieci') + '. Każde dziecko zjadło ' + c + '.',
        pyt: 'Ile cukierków zostało każdemu dziecku?',
        pyt1: 'Ile cukierków dostało każde dziecko?', dz1: a + ' : ' + b, w1: po2, dz2: po2 + ' − ' + c, odp: po2 - c, jedn: 'cukierków', ikona: '🍬', grupy: { n: b, po: po2 },
        zd1: ['Każde dziecko dostało ', P, ' ', O(CUKIEREK), '.'],
        zd2: ['Każdemu dziecku ', O(['został', 'zostały', 'zostało']), ' ', P, ' ', O(CUKIEREK), '.']
      };
      return zadanie('dk-zmiana', 'dzd:' + a + ':' + b + ':' + c, s, u);
    },
    'dk-porownaj': function (u) {
      var z = ZAKRES[u.poziom], p = dwoje(), r = los(POR), a, b, s, x = Util.random();
      if (x < 0.4) {
        for (;;) { a = li(3, z.max); b = li(2, z.max); if (2 * a + b <= z.max) break; }
        s = {
          tekst: p[0][0] + ' ma ' + n(a, r[1]) + ', a ' + p[1][0] + ' o ' + b + ' więcej.',
          pyt: 'Ile ' + r[1][2] + ' mają razem?',
          pyt1: 'Ile ' + r[1][2] + ' ma ' + p[1][0] + '?', dz1: a + ' + ' + b, w1: a + b, dz2: a + ' + ' + (a + b), odp: 2 * a + b, jedn: r[1][2], ikona: r[0],
          zd1: [p[1][0] + ' ma ', P, ' ', O([r[2], r[1][1], r[1][2]]), '.'], zd2: ['Razem mają ', P, ' ', O([r[2], r[1][1], r[1][2]]), '.']
        };
        return zadanie('dk-porownaj', 'dpw:' + a + ':' + b, s, u);
      }
      if (x < 0.75) {
        for (;;) { a = li(5, z.max); b = li(2, a - 1); if (2 * a - b <= z.max) break; }
        s = {
          tekst: p[0][0] + ' ma ' + n(a, r[1]) + ', a ' + p[1][0] + ' o ' + b + ' mniej.',
          pyt: 'Ile ' + r[1][2] + ' mają razem?',
          pyt1: 'Ile ' + r[1][2] + ' ma ' + p[1][0] + '?', dz1: a + ' − ' + b, w1: a - b, dz2: a + ' + ' + (a - b), odp: 2 * a - b, jedn: r[1][2], ikona: r[0],
          zd1: [p[1][0] + ' ma ', P, ' ', O([r[2], r[1][1], r[1][2]]), '.'], zd2: ['Razem mają ', P, ' ', O([r[2], r[1][1], r[1][2]]), '.']
        };
        return zadanie('dk-porownaj', 'dpm:' + a + ':' + b, s, u);
      }
      for (;;) { a = li(2, z.tab); b = li(2, Math.min(5, z.tab)); if (a + a * b <= z.max) break; }
      s = {
        tekst: p[0][0] + ' ma ' + n(a, r[1]) + ', a ' + p[1][0] + ' ' + b + ' razy więcej.',
        pyt: 'Ile ' + r[1][2] + ' mają razem?',
        pyt1: 'Ile ' + r[1][2] + ' ma ' + p[1][0] + '?', dz1: a + ' × ' + b, w1: a * b, dz2: a + ' + ' + a * b, odp: a + a * b, jedn: r[1][2], ikona: r[0], grupy: { n: b, po: a },
        zd1: [p[1][0] + ' ma ', P, ' ', O([r[2], r[1][1], r[1][2]]), '.'], zd2: ['Razem mają ', P, ' ', O([r[2], r[1][1], r[1][2]]), '.']
      };
      return zadanie('dk-porownaj', 'dpr:' + a + ':' + b, s, u);
    }
  };
  D.GEN = GEN;

  // ------------------------------------------------------------------ rysunki podpowiedzi

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 18) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || '#232a36') + '">' + esc(s) + '</text>';
  }

  // Dwa kroki: o: { kroki: [napis1, napis2], akt: 0|1|2 (2 = oba gotowe) }
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-dwakroki', function (o) {
    var out = [], W = 520, C = 230;
    o.kroki.forEach(function (d, i) {
      var x = 14 + i * (C + 46), akt = o.akt === i;
      out.push('<rect x="' + x + '" y="34" width="' + C + '" height="64" rx="12" fill="' + (akt ? '#fff4c2' : i < o.akt ? '#d8f0df' : '#f3f5f8') + '" stroke="' + (akt ? '#e0a800' : i < o.akt ? '#2e9d5b' : '#c9d1de') + '" stroke-width="3"/>');
      out.push(txt(x + C / 2, 24, 'Krok ' + (i + 1) + (i === 1 ? ' – odpowiedź' : ''), { size: 15, fill: '#5c6677' }));
      out.push(txt(x + C / 2, 75, d, { size: 24 }));
    });
    out.push('<path d="M' + (14 + C + 8) + ' 66 h28" stroke="#2b59c3" stroke-width="4"/><path d="M' + (14 + C + 34) + ' 66 l-10 -8 v16 Z" fill="#2b59c3"/>');
    return { svg: out.join(''), w: W, h: 110 };
  });

  // Grupy przedmiotów (mnożenie, dzielenie): o: { ikona, n, po } albo rzeczy z ceną: o: { ikona, n, cena }
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-grupy', function (o) {
    var out = [], S = 30, y = 10, W = 0;
    if (o.cena) {
      for (var c = 0; c < o.n; c++) {
        var cx = 14 + c * 78;
        out.push('<rect x="' + cx + '" y="8" width="70" height="88" rx="10" fill="#f3f5f8" stroke="#aab4c5" stroke-width="1.5"/>');
        out.push('<text x="' + (cx + 35) + '" y="52" font-size="34" text-anchor="middle">' + o.ikona + '</text>');
        out.push(txt(cx + 35, 84, o.cena, { size: 17, fill: '#2b59c3' }));
      }
      return { svg: out.join(''), w: Math.max(14 + o.n * 78 + 10, 200), h: 104 };
    }
    for (var i = 0; i < o.n; i++) {
      var x = 12, w = Math.min(o.po, 10) * S + 16;
      out.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (S + 10) + '" rx="10" fill="#f3f5f8" stroke="#aab4c5" stroke-width="1.5"/>');
      for (var j = 0; j < Math.min(o.po, 10); j++) out.push('<text x="' + (x + 8 + j * S + S / 2) + '" y="' + (y + S - 2) + '" font-size="24" text-anchor="middle">' + o.ikona + '</text>');
      out.push(txt(x + w + 10, y + S - 2, o.et ? 'po ' + o.et : o.po > 10 ? '… ' + o.po : String(o.po), { size: 18, anchor: 'start', fill: '#2b59c3' }));
      W = Math.max(W, x + w + 90);
      y += S + 16;
    }
    return { svg: out.join(''), w: Math.max(W, 260), h: y + 4 };
  });

  // ------------------------------------------------------------------ karta

  // Zdanie odpowiedzi z okienkiem w środku: „Razem mają [ ] naklejek.” – słowa .tm-odm odmienia odswiez według wpisanej liczby.
  function zdanie(t, i, j, czesci, aria) {
    var p = el('p', { class: 'tm-dk-zdanie' });
    czesci.forEach(function (c) {
      if (typeof c === 'string') p.appendChild(document.createTextNode(c));
      else if (c.pole) p.appendChild(T.pole(t, i, j, { dl: 3, aria: aria }));
      else { var sp = el('span', { class: 'tm-odm', text: c.odm[2] }); sp.dataset.pole = j; sp.dataset.f = c.odm.join('|'); p.appendChild(sp); }
    });
    return p;
  }

  var KARTY = function (t, i, k) {
    var box = el('div', { class: 'tm-dk-odp' + (t.pomoc ? ' tm-dk-dwa' : '') });   // dwa kroki obok siebie (na wąskim ekranie pod sobą)
    if (t.pomoc) {
      box.appendChild(el('div', { class: 'tm-dk-krok' }, [el('p', { class: 'tm-dk-pyt' }, [el('span', { class: 'tm-dk-nr', text: '1' }), el('span', { text: t.pyt1 })]), zdanie(t, i, 0, t.zd1, 'krok pierwszy')]));
      box.appendChild(el('div', { class: 'tm-dk-krok' }, [el('p', { class: 'tm-dk-pyt' }, [el('span', { class: 'tm-dk-nr', text: '2' }), el('span', { text: t.pyt })]), zdanie(t, i, 1, t.zd2, 'odpowiedź')]));
    } else {
      box.appendChild(el('p', { class: 'tm-dk-miejsce tm-druk', text: 'Obliczenia: ……………………………………………………………………' }));
      box.appendChild(el('div', { class: 'tm-dk-krok' }, [el('p', { class: 'tm-dk-pyt', text: 'Odpowiedź:' }), zdanie(t, i, 0, t.zd2, 'odpowiedź')]));
    }
    k.appendChild(box);
  };
  // forma słowa: pusta wartość → „naklejek” (forma 5), na wydruku kopia ma pola wyczyszczone
  function odmien(k, t, klucz) {
    Array.prototype.forEach.call(k.querySelectorAll('.tm-odm'), function (sp) {
      var p = t.pola[+sp.dataset.pole], v = klucz || p.dobre ? p.odp : p.w;
      var fo = v === null || v === undefined || v === '' ? 5 : Odmiana.forma(+v);
      sp.textContent = sp.dataset.f.split('|')[fo === 1 ? 0 : fo === 2 ? 1 : 2];
    });
  }
  D.odmien = odmien;

  // ------------------------------------------------------------------ podpowiedź

  function podpowiedz(t) {
    var krok = T.krok, sc = function (akt, d1, d2) { return { typ: 'tm-dwakroki', kroki: [d1, d2], akt: akt }; };
    var k = [krok('To zadanie ma dwa kroki. Najpierw policz to, czego nie wiesz, a potrzebujesz. ' + t.pyt1,
      sc(0, t.dz1 + ' = ?', '…'))];
    if (t.grupy && t.grupy.n * Math.min(t.grupy.po || 1, 10) <= 60) k.push(krok(t.dz1.indexOf(':') > 0 ? 'Dzielimy po równo: ' + t.dz1 + '.' : t.grupy.cena ? 'Każda rzecz kosztuje ' + t.grupy.cena + '. Tyle samo kilka razy – to mnożenie: ' + t.dz1 + '.' : 'Tyle samo kilka razy – to mnożenie: ' + t.dz1 + '.', { typ: 'tm-grupy', ikona: t.ikona, n: t.grupy.n, po: t.grupy.po, cena: t.grupy.cena }, [t.dz1 + ' = ?']));
    k.push(krok('Krok 1 gotowy: ' + t.dz1 + ' = ' + t.w1 + '. Teraz krok 2 – odpowiedz na pytanie z zadania.', sc(1, t.dz1 + ' = ' + t.w1, t.dz2 + ' = ?'), [t.dz1 + ' = ' + t.w1, t.dz2 + ' = ?']));
    k.push(krok('Policz i wpisz odpowiedź.', sc(1, t.dz1 + ' = ' + t.w1, t.dz2 + ' = ?'), [t.dz1 + ' = ' + t.w1, t.dz2 + ' = ?']));
    return { metoda: { id: 'tm-dk', nazwa: 'Zadanie na dwa kroki' }, kroki: k, zadanie: 'Krok 1: ' + t.dz1 + ' = ?' };
  }

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'dwakroki', nazwa: 'Zadania na dwa kroki', krotko: 'zadań na dwa kroki', ikona: '👣',
    pytanieRodzaje: 'Jakie zadania?', pytaniePoziom: 'Jak trudne?',
    drobny: 'Zadania z treścią rozwiązywane dwoma działaniami. Na łatwym poziomie jest pytanie pomocnicze. Punkt za każde zadanie (pół – z podpowiedzią).',
    rodzaje: {
      'dk-zakupy': { ikona: '🛒', nazwa: 'Zakupy', opis: 'Najpierw cena kilku rzeczy, potem reszta albo razem.', opisFormularz: '3 zeszyty po 4 zł, płacisz 20 zł – ile reszty?' },
      'dk-zmiana': { ikona: '🚌', nazwa: 'Ubywa i przybywa', opis: 'Licz po kolei: co było, co ubyło, co przybyło.', opisFormularz: 'autobus: wysiadło 5, wsiadło 3; półki z książkami' },
      'dk-porownaj': { ikona: '⚖️', nazwa: 'Porównaj i dodaj', opis: 'Najpierw policz, ile ma druga osoba, potem dodaj.', opisFormularz: 'Ala ma 12, Kuba o 5 więcej – ile razem?' }
    },
    poziomy: {
      1: { nazwa: 'Z pytaniem pomocniczym', opis: 'do 20, dwa okienka' },
      2: { nazwa: 'Bez pomocy', opis: 'do 50' },
      3: { nazwa: 'Bez pomocy', opis: 'do 100' }
    },
    domyslne: { rodzaje: ['dk-zakupy', 'dk-zmiana', 'dk-porownaj'], poziom: 1, liczba: 6 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: KARTY,
    odswiez: function (k, t) { odmien(k, t, false); },
    klucz: function (k, t) { odmien(k, t, true); },
    podpowiedz: podpowiedz,
    odpowiedzTekst: function (t) { return (t.pomoc ? t.dz1 + ' = ' + t.w1 + '; ' : '') + t.dz2 + ' = ' + t.odp + (t.jedn === 'zł' ? ' zł' : ''); },
    instrukcja: function (lista) {
      return 'Przeczytaj uważnie zadanie. Policz najpierw to, czego brakuje, a potem odpowiedz na pytanie.' + (lista.some(function (t) { return t.pomoc; }) ? ' Najpierw odpowiedz na pytanie 1, potem na pytanie 2.' : '');
    },
    instrukcjaDruk: function (lista) {
      return 'Przeczytaj zadanie. Zapisz oba działania i odpowiedź.' + (lista.some(function (t) { return t.pomoc; }) ? ' Najpierw odpowiedz na pytanie 1, potem na pytanie 2.' : '');
    },
    cwiczyc: {
      'dk-zakupy': 'najpierw policz, ile kosztowało kilka takich samych rzeczy (mnożenie).',
      'dk-zmiana': 'licz po kolei, krok po kroku – zapisuj wynik pierwszego działania.',
      'dk-porownaj': '„o 5 więcej” to dodawanie, „3 razy więcej” to mnożenie; na końcu dodaj obie liczby.'
    }
  });

  window.DwaKroki = D;
})();
