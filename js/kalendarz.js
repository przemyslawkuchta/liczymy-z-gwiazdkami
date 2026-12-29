/* kalendarz.js – temat „📅 Kalendarz” (propozycja nr 4 z PLAN.md, 06.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań (odpowiedź: wybór z opcji – T.opcje – albo liczba w okienku):
     kal-dni       – dziś jest wtorek: jaki dzień będzie jutro / za 3 dni / był 10 dni temu?
     kal-miesiace  – jaki miesiąc jest po marcu? który z kolei jest wrzesień? ile dni ma kwiecień?
     kal-rzymskie  – liczby rzymskie: VII = ?, jak zapisać 9? jaki miesiąc w dacie 12 III 2027?
     kal-kartka    – kartka z kalendarza (rok 2027): jaki to dzień tygodnia? data tydzień później? ile śród?
   Poziomy: 1 – jutro, wczoraj, liczby do V; 2 – do 7 dni, do X; 3 – do 20 dni, do XII, liczenie dni. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var K = {};
  var ROK = 2027;

  K.DNI = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela'];
  K.DNI_KR = ['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'];
  var DNI_DOP_MN = ['poniedziałków', 'wtorków', 'śród', 'czwartków', 'piątków', 'sobót', 'niedziel'];
  K.MIES = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
  K.MIES_DOP = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  var MIES_MSC = ['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
  var MIES_NARZ = ['styczniem', 'lutym', 'marcem', 'kwietniem', 'majem', 'czerwcem', 'lipcem', 'sierpniem', 'wrześniem', 'październikiem', 'listopadem', 'grudniem'];

  K.dniMiesiaca = function (m) { return new Date(ROK, m + 1, 0).getDate(); };
  K.dzienTyg = function (m, d) { return (new Date(ROK, m, d).getDay() + 6) % 7; };   // 0 = poniedziałek
  K.rz = function (n) {
    var w = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = '';
    w.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } });
    return s;
  };
  // 8 → „5 + 1 + 1 + 1”, 9 → „10 − 1”
  K.rozklad = function (n) {
    var W = { I: 1, V: 5, X: 10 }, z = K.rz(n).split(''), out = '';
    z.forEach(function (c, i) {
      var minus = i + 1 < z.length && W[z[i + 1]] > W[c];
      if (minus) return;
      var prev = i > 0 && W[c] > W[z[i - 1]];
      out += (out ? ' + ' : '') + W[c] + (prev ? ' − ' + W[z[i - 1]] : '');
    });
    return out;
  };
  var LITERY = { I: 'i', V: 'fał', X: 'iks' };
  K.rzMowa = function (s) { return s.split('').map(function (c) { return LITERY[c]; }).join(', '); };
  function dni(n) { return n + ' ' + Odmiana.odm(n, 'dzień', 'dni', 'dni'); }
  function cyklDnia(d) { return ((d % 7) + 7) % 7; }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 14) + '" font-weight="' + (o.waga || 700) + '" text-anchor="' + (o.anchor || 'middle') +
      '" fill="' + (o.fill || '#232a36') + '">' + esc(s) + '</text>';
  }
  function owin(r, et) { return '<svg class="tm-kal-svg" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '" role="img" aria-label="' + esc(et || '') + '">' + r.svg + '</svg>'; }
  var ZOLTY = '#e0a800', NIEB = '#2b59c3', ZIEL = '#2e9d5b', CZERW = '#d83a3a';

  // ------------------------------------------------------------------ rysunki

  // Kartka z kalendarza: o: { m, zazn: [dni], pyt: dzień z pierścieniem, kol: kolumna do podświetlenia }
  K.kartka = function (o) {
    var out = [], C = 46, R = 36, X0 = 10, Y0 = 70, start = K.dzienTyg(o.m, 1), n = K.dniMiesiaca(o.m);
    var wiersze = Math.ceil((start + n) / 7), W = X0 * 2 + 7 * C, H = Y0 + wiersze * R + 8;
    out.push('<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#fff" stroke="#8a93a3" stroke-width="1.5"/>');
    out.push('<rect x="2" y="2" width="' + (W - 4) + '" height="34" rx="10" fill="' + CZERW + '"/>');
    out.push(txt(W / 2, 26, T.wielka(K.MIES[o.m]) + ' ' + ROK, { size: 18, fill: '#fff' }));
    if (o.kol != null) out.push('<rect x="' + (X0 + o.kol * C + 2) + '" y="40" width="' + (C - 4) + '" height="' + (H - 46) + '" rx="6" fill="#fff4c2"/>');
    K.DNI_KR.forEach(function (d, i) { out.push(txt(X0 + i * C + C / 2, 58, d, { size: 13, fill: i === 6 ? CZERW : '#5c6677' })); });
    for (var d = 1; d <= n; d++) {
      var p = start + d - 1, c = p % 7, r = Math.floor(p / 7), x = X0 + c * C, y = Y0 + r * R;
      if (o.zazn && o.zazn.indexOf(d) >= 0) out.push('<rect x="' + (x + 4) + '" y="' + (y + 2) + '" width="' + (C - 8) + '" height="' + (R - 4) + '" rx="6" fill="#ffe08a" stroke="' + ZOLTY + '" stroke-width="2"/>');
      if (o.pyt === d) out.push('<circle cx="' + (x + C / 2) + '" cy="' + (y + R / 2) + '" r="16" fill="none" stroke="' + NIEB + '" stroke-width="3"/>');
      out.push(txt(x + C / 2, y + R / 2 + 6, d, { size: 16, waga: o.pyt === d || (o.zazn && o.zazn.indexOf(d) >= 0) ? 800 : 500, fill: c === 6 ? CZERW : '#232a36' }));
    }
    return { svg: out.join(''), w: W, h: H };
  };

  // Pasek dni tygodnia: o: { start, n (może być ujemne), pyt: true gdy ostatni dzień ma być „?” }
  K.tydzien = function (o) {
    var out = [], ile = Math.abs(o.n), kier = o.n < 0 ? -1 : 1, C = 62, X0 = 12, W = X0 * 2 + (ile + 1) * C, Y = 60;
    var poz = function (j) { return kier > 0 ? j : ile - j; };   // j-ty krok od dziś → kolumna
    for (var j = 0; j <= ile; j++) {
      var x = X0 + poz(j) * C, d = cyklDnia(o.start + kier * j), dzis = j === 0, kon = j === ile;
      out.push('<rect x="' + (x + 3) + '" y="' + Y + '" width="' + (C - 6) + '" height="44" rx="8" fill="' + (dzis ? '#d8f0df' : kon ? '#dfe8fb' : '#f3f5f8') + '" stroke="' + (dzis ? ZIEL : kon ? NIEB : '#aab4c5') + '" stroke-width="2"/>');
      out.push(txt(x + C / 2, Y + 29, kon && o.pyt ? '?' : K.DNI_KR[d], { size: 18, fill: dzis ? ZIEL : kon ? NIEB : '#232a36' }));
      if (dzis) out.push(txt(x + C / 2, Y + 64, 'dziś', { size: 13, fill: ZIEL }));
      if (j > 0) {
        var xa = X0 + poz(j - 1) * C + C / 2, xb = x + C / 2;
        out.push('<path d="M' + xa + ' ' + (Y - 4) + ' Q' + (xa + xb) / 2 + ' ' + (Y - 34) + ' ' + xb + ' ' + (Y - 4) + '" fill="none" stroke="' + ZOLTY + '" stroke-width="2.5"/>');
        out.push(txt((xa + xb) / 2, Y - 24, j, { size: 13, fill: '#8a6d00' }));
      }
    }
    return { svg: out.join(''), w: Math.max(W, 160), h: Y + 72 };
  };

  // Miesiące: o: { zazn: [indeksy], pyt: indeks, dni: pokaż liczbę dni, rz: pokaż liczby rzymskie, nr: pokaż numery }
  K.miesiace = function (o) {
    var out = [], C = 128, R = 54, W = 4 * C + 16, H = 3 * R + 16;
    K.MIES.forEach(function (n, i) {
      var x = 8 + (i % 4) * C, y = 8 + Math.floor(i / 4) * R, z = o.zazn && o.zazn.indexOf(i) >= 0, p = o.pyt === i;
      out.push('<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (C - 6) + '" height="' + (R - 6) + '" rx="8" fill="' + (z ? '#d8f0df' : p ? '#dfe8fb' : '#f3f5f8') + '" stroke="' + (z ? ZIEL : p ? NIEB : '#c9d1de') + '" stroke-width="' + (z || p ? 3 : 1.5) + '"/>');
      out.push(txt(x + C / 2, y + (o.dni || o.rz || o.nr ? 24 : 32), p && o.ukryj ? '?' : n, { size: 15, fill: p ? NIEB : '#232a36' }));
      var pod = [];
      if (o.nr) pod.push(String(i + 1));
      if (o.rz) pod.push(K.rz(i + 1));
      if (o.dni) pod.push(K.dniMiesiaca(i) + ' dni');
      if (pod.length) out.push(txt(x + C / 2, y + 43, pod.join(' · '), { size: 13, waga: 600, fill: '#5c6677' }));
    });
    return { svg: out.join(''), w: W, h: H };
  };

  // Liczba rzymska rozpisana: o: { n }
  K.rzymska = function (o) {
    var out = [], s = K.rz(o.n), C = 54, W = Math.max(330, s.length * C + 40), x0 = (W - s.length * C) / 2, WART = { I: 1, V: 5, X: 10 };
    out.push(txt(W / 2, 22, 'I = 1     V = 5     X = 10', { size: 16, fill: '#5c6677' }));
    s.split('').forEach(function (c, i) {
      var x = x0 + i * C, minus = i + 1 < s.length && WART[s[i + 1]] > WART[c];
      out.push('<rect x="' + (x + 4) + '" y="36" width="' + (C - 8) + '" height="48" rx="8" fill="#fff" stroke="' + (minus ? CZERW : NIEB) + '" stroke-width="2.5"/>');
      out.push('<text x="' + (x + C / 2) + '" y="72" font-size="30" font-weight="700" text-anchor="middle" font-family="Georgia, serif" fill="#232a36">' + c + '</text>');
      out.push(txt(x + C / 2, 106, (minus ? '−' : i ? '+' : '') + WART[c], { size: 17, fill: minus ? CZERW : NIEB }));
    });
    return { svg: out.join(''), w: W, h: 116 };
  };

  if (window.PodpRysuj) {
    PodpRysuj.dodaj('tm-kartka', function (s) { return K.kartka(s); });
    PodpRysuj.dodaj('tm-tydzien', function (s) { return K.tydzien(s); });
    PodpRysuj.dodaj('tm-miesiace', function (s) { return K.miesiace(s); });
    PodpRysuj.dodaj('tm-rzymska', function (s) { return K.rzymska(s); });
  }

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }
  var ZA = { 1: 'jutro', 2: 'pojutrze', '-1': 'wczoraj', '-2': 'przedwczoraj' };

  // 4 opcje liczb rzymskich: dobra + bliskie i typowe pomyłki
  var POMYLKI = { 4: ['IIII', 'VI'], 6: ['IV'], 8: ['IIX', 'VIIII'], 9: ['VIIII', 'XI'], 11: ['IX'], 3: ['IIV'], 7: ['IIIV'], 12: ['IIX', 'XIII'] };
  function opcjeRzymskie(n, maks) {
    var dobra = K.rz(n), l = (POMYLKI[n] || []).slice();
    [n - 1, n + 1, n + 2, n - 2, n + 5, n - 5].forEach(function (v) { if (v >= 1 && v <= Math.max(maks, 6)) l.push(K.rz(v)); });
    var wyb = [];
    Util.tasuj(l).forEach(function (s) { if (s !== dobra && wyb.indexOf(s) < 0 && wyb.length < 3) wyb.push(s); });
    wyb.push(dobra);
    wyb = Util.tasuj(wyb);
    return { opcje: wyb, odp: wyb.indexOf(dobra) };
  }

  var GEN = {
    'kal-dni': function (u) {
      var start = li(0, 6), n;
      if (u.poziom === 1) n = los([1, 2, -1, -2]);
      else if (u.poziom === 2) n = li(3, 7) * (Util.random() < 0.6 ? 1 : -1);
      else n = (Util.random() < 0.3 ? 14 : li(8, 20)) * (Util.random() < 0.6 ? 1 : -1);
      var kiedy = ZA[n] || (n === 14 ? 'za dwa tygodnie' : n === -14 ? 'dwa tygodnie temu' : n === 7 ? 'za tydzień' : n === -7 ? 'tydzień temu' : n > 0 ? 'za ' + dni(n) : dni(-n) + ' temu');
      var pyt = 'Dziś jest ' + K.DNI[start] + '. Jaki dzień ' + (n > 0 ? 'będzie ' : 'był ') + kiedy + '?';
      return zadanie('kal-dni', 'kd:' + start + ':' + n, pyt, pyt, [{ odp: cyklDnia(start + n) }], { start: start, n: n, kiedy: kiedy, opcje: K.DNI });
    },
    'kal-miesiace': function (u) {
      var m = li(0, 11), r = Util.random(), m2, n, pyt;
      if (u.poziom === 1) {
        if (r < 0.35) { pyt = 'Jaki miesiąc jest po ' + MIES_MSC[m] + '?'; return zadanie('kal-miesiace', 'kmp:' + m, pyt, pyt, [{ odp: (m + 1) % 12 }], { wariant: 'po', m: m, n: 1, opcje: K.MIES }); }
        if (r < 0.65) { pyt = 'Jaki miesiąc jest przed ' + MIES_NARZ[m] + '?'; return zadanie('kal-miesiace', 'kmq:' + m, pyt, pyt, [{ odp: (m + 11) % 12 }], { wariant: 'po', m: m, n: -1, opcje: K.MIES }); }
        pyt = 'Który z kolei miesiąc roku to ' + K.MIES[m] + '?';
        return zadanie('kal-miesiace', 'kmn:' + m, pyt, pyt, [{ odp: m + 1 }], { wariant: 'nr', m: m });
      }
      if (r < 0.4) {
        n = u.poziom === 2 ? li(2, 5) : li(4, 11);
        m2 = (m + n) % 12;
        pyt = 'Teraz jest ' + K.MIES[m] + '. Jaki miesiąc będzie za ' + n + ' ' + Odmiana.odm(n, 'miesiąc', 'miesiące', 'miesięcy') + '?';
        return zadanie('kal-miesiace', 'kmz:' + m + ':' + n, pyt, pyt, [{ odp: m2 }], { wariant: 'po', m: m, n: n, opcje: K.MIES });
      }
      if (r < 0.75 || u.poziom === 2) {
        pyt = 'Ile dni ma ' + K.MIES[m] + (m === 1 ? ' w ' + ROK + ' roku' : '') + '?';
        return zadanie('kal-miesiace', 'kmd:' + m, pyt, pyt, [{ odp: K.dniMiesiaca(m) }], { wariant: 'dni', m: m });
      }
      do { m2 = li(0, 11); } while (m2 === m);
      n = (m2 - m + 12) % 12;
      // „od 1 września do 1 listopada” – bez daty pytanie było niejasne (1 czy 2 miesiące? uwaga rodzica 06.12)
      pyt = 'Ile całych miesięcy minie od 1 ' + K.MIES_DOP[m] + ' do 1 ' + K.MIES_DOP[m2] + '?';
      return zadanie('kal-miesiace', 'kmo:' + m + ':' + m2, pyt, pyt, [{ odp: n }], { wariant: 'od', m: m, m2: m2, n: n });
    },
    'kal-rzymskie': function (u) {
      var maks = { 1: 5, 2: 10, 3: 12 }[u.poziom], n = li(1, maks), r = Util.random(), o;
      if (u.poziom > 1 && r < 0.25) {
        var m = li(0, maks - 1), d = li(1, K.dniMiesiaca(m)), data = d + ' ' + K.rz(m + 1) + ' ' + ROK;   // z rzymskim miesiącem bez kropek: 26 VII 2027 (uwaga rodzica 06.12)
        return zadanie('kal-rzymskie', 'krd:' + m, 'Jaki miesiąc zapisano w dacie ' + data + '?',
          'Jaki miesiąc zapisano w dacie na kartce? Miesiąc jest zapisany cyframi rzymskimi: ' + K.rzMowa(K.rz(m + 1)) + '.', [{ odp: m }],
          { wariant: 'data', data: data, m: m, opcje: K.MIES });
      }
      if (r < 0.6) {
        return zadanie('kal-rzymskie', 'kra:' + n, 'Jaka to liczba? Zapisz ją naszymi cyframi.', 'Jaka to liczba zapisana cyframi rzymskimi: ' + K.rzMowa(K.rz(n)) + '?', [{ odp: n }], { wariant: 'na-arab', n: n });
      }
      o = opcjeRzymskie(n, maks);
      return zadanie('kal-rzymskie', 'krr:' + n, 'Jak zapisać liczbę ' + n + ' cyframi rzymskimi?', 'Jak zapisać liczbę ' + n + ' cyframi rzymskimi? Wybierz dobry zapis.', [{ odp: o.odp }], { wariant: 'na-rzym', n: n, opcje: o.opcje });
    },
    'kal-kartka': function (u) {
      var m = li(0, 11), n = K.dniMiesiaca(m), r = Util.random(), d, pyt, dt;
      if (u.poziom === 1 || r < 0.3) {
        d = li(1, n);
        pyt = 'Jaki dzień tygodnia jest ' + d + ' ' + K.MIES_DOP[m] + '?';
        return zadanie('kal-kartka', 'kkt:' + m + ':' + d, pyt, pyt + ' Popatrz na kartkę z kalendarza.', [{ odp: K.dzienTyg(m, d) }], { wariant: 'dzien', m: m, d: d, opcje: K.DNI });
      }
      if (r < 0.55) {
        var ile = u.poziom === 3 && Util.random() < 0.5 ? 14 : 7;
        d = li(1, n - ile);
        pyt = 'Jaka data będzie ' + (ile === 7 ? 'tydzień' : 'dwa tygodnie') + ' po ' + d + ' ' + K.MIES_DOP[m] + '?';
        return zadanie('kal-kartka', 'kkp:' + m + ':' + d + ':' + ile, pyt, pyt, [{ odp: d + ile }], { wariant: 'po', m: m, d: d, ile: ile });
      }
      if (r < 0.8 || u.poziom === 2) {
        dt = li(0, 6);
        var lic = 0;
        for (var x = 1; x <= n; x++) if (K.dzienTyg(m, x) === dt) lic++;
        pyt = 'Ile jest ' + DNI_DOP_MN[dt] + (m === 8 ? ' we ' : ' w ') + MIES_MSC[m] + ' ' + ROK + '?';
        return zadanie('kal-kartka', 'kki:' + m + ':' + dt, pyt, pyt + ' Policz je na kartce.', [{ odp: lic }], { wariant: 'ile', m: m, dt: dt });
      }
      var d1 = li(1, n - 6), d2 = li(d1 + 3, Math.min(n, d1 + 20));
      pyt = 'Ile dni minie od ' + d1 + ' do ' + d2 + ' ' + K.MIES_DOP[m] + '?';
      return zadanie('kal-kartka', 'kko:' + m + ':' + d1 + ':' + d2, pyt, pyt, [{ odp: d2 - d1 }], { wariant: 'od', m: m, d1: d1, d2: d2 });
    }
  };
  K.GEN = GEN;

  // ------------------------------------------------------------------ karta

  function wiersz(etyk, rzeczy) { return el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: etyk })].concat(rzeczy)); }
  function okienko(t, i, jedn, aria) {
    var w = el('div', { class: 'tm-odp-kwota' }, [T.pole(t, i, 0, { dl: 2, aria: aria || 'odpowiedź' })]);
    if (jedn) w.appendChild(el('span', { class: 'tm-jedn', text: jedn }));
    return w;
  }
  function kartkaZadania(t) {
    if (t.wariant === 'dzien') return { m: t.m, pyt: t.d };
    if (t.wariant === 'po') return { m: t.m, zazn: [t.d] };
    if (t.wariant === 'od') return { m: t.m, zazn: [t.d1, t.d2] };
    return { m: t.m };
  }

  var KARTY = {
    'kal-dni': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-kal-dzis' }, [el('span', { class: 'tm-kal-dzis-et', text: 'Dziś' }), el('b', { text: K.DNI[t.start] })]));
      k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-dni'));
    },
    'kal-miesiace': function (t, i, k) {
      if (t.opcje) { k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-mies')); return; }
      k.appendChild(wiersz(t.wariant === 'nr' ? T.wielka(K.MIES[t.m]) + ' to' : t.wariant === 'dni' ? T.wielka(K.MIES[t.m]) + ' ma' : 'Minie:',
        [okienko(t, i, t.wariant === 'nr' ? 'miesiąc' : t.wariant === 'dni' ? 'dni' : 'mies.')]));
    },
    'kal-rzymskie': function (t, i, k) {
      if (t.wariant === 'na-arab') {
        k.appendChild(el('div', { class: 'tm-rownanie' }, [el('span', { class: 'tm-rzym', text: K.rz(t.n) }), el('span', { class: 'znak', text: '=' }), okienko(t, i, '', 'liczba')]));
        return;
      }
      if (t.wariant === 'data') k.appendChild(el('div', { class: 'tm-kal-data' }, [el('span', { text: '📅 ' }), el('b', { text: t.data })]));
      k.appendChild(T.opcje(t, i, 0, t.opcje, t.wariant === 'data' ? 'tm-opcje-mies' : 'tm-opcje-rzym'));
    },
    'kal-kartka': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-kal-rys', html: owin(K.kartka(kartkaZadania(t)), 'kartka z kalendarza: ' + K.MIES[t.m] + ' ' + ROK) }));
      if (t.wariant === 'dzien') { k.appendChild(T.opcje(t, i, 0, t.opcje, 'tm-opcje-dni')); return; }
      k.appendChild(wiersz(t.wariant === 'po' ? 'Będzie:' : t.wariant === 'ile' ? 'Jest ich:' : 'Minie:',
        [okienko(t, i, t.wariant === 'po' ? K.MIES_DOP[t.m] : t.wariant === 'od' ? 'dni' : '')]));
    }
  };

  // ------------------------------------------------------------------ podpowiedzi

  var krok = T.krok;
  var PODP = {
    'kal-dni': function (t) {
      var a = Math.abs(t.n), kier = t.n > 0 ? 1 : -1, k = [];
      k.push(krok('Zacznij od dziś: ' + K.DNI[t.start] + '. ' + (t.n > 0 ? 'Idziemy do przodu' : 'Cofamy się') + ' o ' + dni(a) + '.', { typ: 'tm-tydzien', start: t.start, n: 0 }));
      if (a > 7) {
        var t7 = a >= 14 ? 14 : 7, reszta = a - t7;
        k.push(krok('Co 7 dni jest znowu ten sam dzień tygodnia. ' + (kier > 0 ? 'Za ' + t7 + ' dni będzie też ' : t7 + ' dni temu był ten sam dzień: ') + K.DNI[t.start] + '.' + (t7 === 14 ? ' (14 dni to 2 tygodnie, na rysunku widać jeden).' : ''), { typ: 'tm-tydzien', start: t.start, n: 7 * kier }, [a + ' = ' + t7 + ' + ' + reszta]));
        if (reszta) k.push(krok((reszta === 1 ? 'Został' : reszta < 5 ? 'Zostały' : 'Zostało') + ' jeszcze ' + dni(reszta) + '. Policz dalej, zaczynamy tak samo: ' + K.DNI[t.start] + '.', { typ: 'tm-tydzien', start: t.start, n: reszta * kier, pyt: true }, k[1].zapis));
      } else {
        k.push(krok('Policz dni po kolei: każdy skok to jeden dzień.', { typ: 'tm-tydzien', start: t.start, n: t.n, pyt: true }));
        if (a === 7) k.push(krok('7 dni to tydzień – wracamy do tego samego dnia!', { typ: 'tm-tydzien', start: t.start, n: t.n, pyt: true }));
      }
      k.push(krok('Wybierz dzień, na którym kończy się liczenie.', null, k[k.length - 1].zapis));
      return { metoda: { id: 'tm-kal-dni', nazwa: 'Liczymy dni tygodnia' }, kroki: k, zadanie: K.DNI[t.start] + (t.n > 0 ? ' + ' : ' − ') + dni(a) + ' = ?' };
    },
    'kal-miesiace': function (t) {
      var k = [];
      if (t.wariant === 'po') {
        k.push(krok('Miesiące idą po kolei. Znajdź ' + K.MIES[t.m] + '.', { typ: 'tm-miesiace', zazn: [t.m] }));
        k.push(krok(t.n === -1 ? 'Popatrz, co jest tuż przed nim (po grudniu znów jest styczeń).' : 'Przesuń się o ' + t.n + ' ' + Odmiana.odm(t.n, 'miesiąc', 'miesiące', 'miesięcy') + ' do przodu. Po grudniu znów jest styczeń.',
          { typ: 'tm-miesiace', zazn: [t.m], pyt: ((t.m + t.n) % 12 + 12) % 12, ukryj: true }));
        return { metoda: { id: 'tm-kal-mies', nazwa: 'Miesiące po kolei' }, kroki: k, zadanie: '? miesiąc' };
      }
      if (t.wariant === 'nr') {
        k.push(krok('Wymień miesiące po kolei i licz na palcach: styczeń – 1, luty – 2…', { typ: 'tm-miesiace', zazn: [0], nr: false }));
        k.push(krok('Licz aż do miesiąca: ' + K.MIES[t.m] + '.', { typ: 'tm-miesiace', zazn: [t.m], pyt: t.m }));
        return { metoda: { id: 'tm-kal-nr', nazwa: 'Który z kolei?' }, kroki: k, zadanie: K.MIES[t.m] + ' = ? miesiąc' };
      }
      if (t.wariant === 'dni') {
        k.push(krok('Miesiące mają 30 albo 31 dni. Luty jest najkrótszy: w ' + ROK + ' roku ma 28 dni.', { typ: 'tm-miesiace', pyt: t.m }));
        k.push(krok('Sposób na kostki: zaciśnij pięść. Kostka to miesiąc z 31 dniami, dołek – krótszy. Tu masz wszystkie:', { typ: 'tm-miesiace', pyt: t.m, dni: true }));
        return { metoda: { id: 'tm-kal-dni-mies', nazwa: 'Ile dni ma miesiąc?' }, kroki: k, zadanie: K.MIES[t.m] + ' = ? dni' };
      }
      var lista = []; for (var j = 0; j < t.n; j++) lista.push((t.m + j) % 12);
      var nast = (t.m + 1) % 12, zawija = t.m2 < t.m;
      k.push(krok('Od 1 ' + K.MIES_DOP[t.m] + ' do 1 ' + K.MIES_DOP[nast] + ' minie cały ' + K.MIES[t.m] + ' – to 1 miesiąc.', { typ: 'tm-miesiace', zazn: [t.m], pyt: nast }, [K.MIES[t.m] + ' = 1 miesiąc']));
      k.push(krok('Zaznacz wszystkie całe miesiące aż do 1 ' + K.MIES_DOP[t.m2] + '. ' + T.wielka(K.MIES[t.m2]) + ' dopiero się wtedy zaczyna – jego nie liczymy.' + (zawija ? ' Po grudniu jest styczeń.' : ''),
        { typ: 'tm-miesiace', zazn: lista, pyt: t.m2 }));
      k.push(krok('Policz zaznaczone miesiące – tyle minie.', { typ: 'tm-miesiace', zazn: lista, pyt: t.m2 }, [lista.map(function (x) { return K.MIES[x]; }).join(', ') + ' = ? mies.']));
      return { metoda: { id: 'tm-kal-od', nazwa: 'Liczymy miesiące' }, kroki: k, zadanie: K.MIES[t.m] + ' → ' + K.MIES[t.m2] + ' = ?' };
    },
    'kal-rzymskie': function (t) {
      var k = [];
      if (t.wariant === 'data') {
        k.push(krok('W dacie najpierw jest dzień, potem miesiąc cyframi rzymskimi, na końcu rok.', { typ: 'tm-rzymska', n: t.m + 1 }));
        k.push(krok('Który miesiąc ma ten numer? Policz miesiące od stycznia.', { typ: 'tm-miesiace', rz: true, pyt: t.m, ukryj: true }));
        return { metoda: { id: 'tm-kal-data', nazwa: 'Miesiąc w dacie' }, kroki: k, zadanie: t.data };
      }
      var s = K.rz(t.n);
      k.push(krok('Zapamiętaj: I to 1, V to 5, X to 10.', { typ: 'tm-rzymska', n: t.wariant === 'na-arab' ? t.n : 1 }));
      k.push(krok('Znaki dodajemy. Ale gdy mniejszy znak stoi przed większym (IV, IX), odejmujemy go.', { typ: 'tm-rzymska', n: t.wariant === 'na-arab' ? t.n : 4 }));
      if (t.wariant === 'na-rzym') k.push(krok('Rozłóż liczbę na 10, 5 i 1: ' + t.n + ' = ' + K.rozklad(t.n) + '. Który zapis daje tyle?', null, [t.n + ' = ' + K.rozklad(t.n)]));
      else k.push(krok(/I[VX]/.test(s) ? 'Mniejszy znak I stoi przed większym – odejmij go.' : 'Dodaj wartości znaków.', { typ: 'tm-rzymska', n: t.n }, [s + ' = ?']));
      return { metoda: { id: 'tm-kal-rzym', nazwa: 'Liczby rzymskie' }, kroki: k, zadanie: t.wariant === 'na-arab' ? s + ' = ?' : t.n + ' = ?' };
    },
    'kal-kartka': function (t) {
      var k = [], sc = function (o) { o.typ = 'tm-kartka'; o.m = t.m; return o; };
      if (t.wariant === 'dzien') {
        k.push(krok('Znajdź na kartce liczbę ' + t.d + '.', sc({ pyt: t.d })));
        k.push(krok('Idź w górę kolumny – na górze jest nazwa dnia tygodnia.', sc({ pyt: t.d, kol: K.dzienTyg(t.m, t.d) })));
        return { metoda: { id: 'tm-kal-kartka', nazwa: 'Czytamy kartkę z kalendarza' }, kroki: k, zadanie: t.d + ' ' + K.MIES_DOP[t.m] + ' = ?' };
      }
      if (t.wariant === 'po') {
        k.push(krok('Tydzień to 7 dni. Tydzień później jest ten sam dzień tygodnia – o wiersz niżej.', sc({ zazn: [t.d], kol: K.dzienTyg(t.m, t.d) }), [t.d + ' + ' + t.ile + ' = ?']));
        k.push(krok(t.ile === 14 ? 'Dwa tygodnie – zejdź o dwa wiersze niżej.' : 'Zejdź o jeden wiersz niżej w tej samej kolumnie.', sc({ zazn: [t.d], kol: K.dzienTyg(t.m, t.d) }), [t.d + ' + ' + t.ile + ' = ?']));
        return { metoda: { id: 'tm-kal-tydzien', nazwa: 'Tydzień = 7 dni' }, kroki: k, zadanie: t.d + ' + ' + t.ile + ' = ?' };
      }
      if (t.wariant === 'ile') {
        k.push(krok('Znajdź kolumnę: ' + K.DNI_KR[t.dt] + ' (' + K.DNI[t.dt] + ').', sc({ kol: t.dt })));
        k.push(krok('Policz liczby w tej kolumnie.', sc({ kol: t.dt })));
        return { metoda: { id: 'tm-kal-kolumna', nazwa: 'Liczymy w kolumnie' }, kroki: k, zadanie: 'Ile? ' + K.DNI[t.dt] };
      }
      k.push(krok('Od ' + t.d1 + ' do ' + t.d2 + ' – policz skoki z dnia na dzień albo odejmij.', sc({ zazn: [t.d1, t.d2] }), [t.d2 + ' − ' + t.d1 + ' = ?']));
      k.push(krok('Pierwszego dnia nie liczymy – liczymy, ile razy przejdziesz na następny dzień.', sc({ zazn: [t.d1, t.d2] }), [t.d2 + ' − ' + t.d1 + ' = ?']));
      return { metoda: { id: 'tm-kal-od-do', nazwa: 'Ile dni minie?' }, kroki: k, zadanie: t.d2 + ' − ' + t.d1 + ' = ?' };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  function tekstOpcji(t) { return t.opcje ? t.opcje[t.pola[0].odp] : null; }

  T.rejestruj({
    id: 'kalendarz', nazwa: 'Kalendarz', krotko: 'zadań z kalendarzem', ikona: '📅',
    pytanieRodzaje: 'Jakie zadania z kalendarzem?', pytaniePoziom: 'Jak trudne?',
    drobny: 'Daty z roku ' + ROK + ' (luty ma 28 dni). Punkt za każde zadanie (pół – z podpowiedzią). Wynik i czas zapisują się w historii.',
    rodzaje: {
      'kal-dni': { ikona: '🗓️', nazwa: 'Dni tygodnia', opis: 'Co 7 dni jest ten sam dzień tygodnia.', opisFormularz: 'dziś wtorek – jaki dzień będzie za 3 dni?' },
      'kal-miesiace': { ikona: '🍂', nazwa: 'Miesiące', opis: 'Miesiące po kolei; ile mają dni.', opisFormularz: 'jaki miesiąc jest po marcu? ile dni ma kwiecień?' },
      'kal-rzymskie': { ikona: '🏛️', nazwa: 'Liczby rzymskie', opis: 'I = 1, V = 5, X = 10.', opisFormularz: 'VII = ?; miesiąc w dacie 12 III 2027' },
      'kal-kartka': { ikona: '📅', nazwa: 'Kartka z kalendarza', opis: 'Kolumna to dzień tygodnia, wiersz niżej – tydzień później.', opisFormularz: 'jaki dzień tygodnia jest 14 maja? ile śród?' }
    },
    poziomy: {
      1: { nazwa: 'Łatwiej', opis: 'jutro, wczoraj; liczby do V' },
      2: { nazwa: 'Średnio', opis: 'do 7 dni; do X; ile dni ma miesiąc' },
      3: { nazwa: 'Trudniej', opis: 'do 20 dni; do XII; ile dni minie' }
    },
    domyslne: { rodzaje: ['kal-dni', 'kal-miesiace', 'kal-kartka'], poziom: 1, liczba: 8 },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      var o = tekstOpcji(t), v = t.pola[0].odp;
      if (o) return o;
      if (t.rodzaj === 'kal-kartka' && t.wariant === 'po') return v + ' ' + K.MIES_DOP[t.m];
      if (t.wariant === 'dni' || (t.rodzaj === 'kal-kartka' && t.wariant === 'od')) return dni(v);
      return String(v);
    },
    instrukcja: function (lista) {
      return 'Dotknij dobrej odpowiedzi albo wpisz liczbę w okienko.' + (lista.some(function (t) { return t.rodzaj === 'kal-kartka'; }) ? ' Kartki z kalendarza są z roku ' + ROK + '.' : '');
    },
    instrukcjaDruk: function () { return 'Zakreśl dobrą odpowiedź albo wpisz liczbę w okienko.'; },
    cwiczyc: {
      'kal-dni': 'pamiętaj: co 7 dni jest ten sam dzień tygodnia.',
      'kal-miesiace': 'powtarzaj miesiące po kolei; sposób na kostki pomaga zapamiętać, ile mają dni.',
      'kal-rzymskie': 'I = 1, V = 5, X = 10; mniejszy znak przed większym odejmujemy (IV = 4).',
      'kal-kartka': 'kolumna to dzień tygodnia, a wiersz niżej to tydzień później.'
    }
  });

  window.Kalendarz = K;
})();
