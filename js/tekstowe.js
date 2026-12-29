/* tekstowe.js – zadania z treścią (PROMPT.md, rozdz. 13): losowanie liczb do szablonów zgodnie
   z ustawieniami, składanie treści z poprawną odmianą, wersja do czytania na głos, wybór zadań
   do sesji, wiarygodne złe odpowiedzi (poziom 1) i podpowiedź „Jak to policzyć?” (schemat sytuacji,
   wyróżnienie danych i pytania, dobór działania – bez wyniku).

   Szablony i słownik: data/szablony-tekstowe.js (opis znaczników na początku tamtego pliku). */
(function () {
  'use strict';

  var T = {};
  var MI = '−', RAZY = '×';
  var ZNAK = { dodawanie: '+', odejmowanie: MI, mnozenie: RAZY, dzielenie: ':' };

  function slownik() { return window.SLOWNIK_TEKSTOWY || {}; }
  T.szablony = function () { return window.SZABLONY_TEKSTOWE || []; };
  T.szablon = function (id) {
    var s = T.szablony();
    for (var i = 0; i < s.length; i++) if (s[i].id === id) return s[i];
    return null;
  };

  function wynikDz(dz, a, b) { return dz === 'dodawanie' ? a + b : dz === 'odejmowanie' ? a - b : dz === 'mnozenie' ? a * b : a / b; }
  T.wynikDz = wynikDz;

  function losuj(tab) { return tab[Math.floor(Util.random() * tab.length)]; }

  // ------------------------------------------------------------------ liczby do szablonu

  function wZakresie(x, z) { return !z || (x >= z[0] && x <= z[1]); }

  // Czy para (a, b) pasuje do ograniczeń szablonu (bez ustawień z formularza).
  T.pasujeDoSzablonu = function (sz, a, b) {
    var w = wynikDz(sz.dz, a, b);
    if (sz.s) {
      if (sz.s.a != null && a !== sz.s.a) return false;
      if (sz.s.b != null && b !== sz.s.b) return false;
    }
    var za = sz.a, zb = sz.b;
    if (sz.dz === 'mnozenie') {
      if (!za && !(sz.s && sz.s.a != null)) za = [2, 10];
      if (!zb && !(sz.s && sz.s.b != null)) zb = [2, 10];
    }
    var zw = sz.w;
    if (sz.dz === 'dzielenie') {
      if (!zb && !(sz.s && sz.s.b != null)) zb = [2, 10];
      if (!zw) zw = [2, 10];
    }
    if (!wZakresie(a, za) || !wZakresie(b, zb) || !wZakresie(w, zw)) return false;
    if (sz.krok && (a % sz.krok || b % sz.krok)) return false;
    return w >= 0 && Math.floor(w) === w;
  };

  // Wszystkie pary (a, b) dozwolone przez ustawienia sesji i szablon.
  // Ustawienia jak w zadaniach liczbowych (rozdz. 5): suma ≤ N, odjemna ≤ N, bez +0, −0 i wyniku 0,
  // „bez przekroczenia progu” wyklucza przekroczenie, mnożenie – kolumny ×n (n × k oraz k × n).
  T.pula = function (sz, ust) {
    var out = [], a, b, N;
    if (ust.dzialania && ust.dzialania.indexOf(sz.dz) < 0) return out;
    if (sz.dz === 'dodawanie') {
      N = ust.dodawanie.zakres;
      for (a = 1; a < N; a++) for (b = 1; a + b <= N; b++) {
        if (!ust.dodawanie.przekroczenie && Generator.przekraczaDod(a, b)) continue;
        if (T.pasujeDoSzablonu(sz, a, b)) out.push([a, b]);
      }
    } else if (sz.dz === 'odejmowanie') {
      N = ust.odejmowanie.zakres;
      for (a = 2; a <= N; a++) for (b = 1; b < a; b++) {
        if (!ust.odejmowanie.przekroczenie && Generator.przekraczaOdj(a, b)) continue;
        if (T.pasujeDoSzablonu(sz, a, b)) out.push([a, b]);
      }
    } else if (sz.dz === 'dzielenie') {
      // jak w zadaniach liczbowych: (n·k) : n dla wybranych dzielników n (iloraz do 10)
      Generator.ustDzielenia(ust).dzielniki.forEach(function (n) {
        for (var k = 1; k <= 10; k++) if (T.pasujeDoSzablonu(sz, n * k, n)) out.push([n * k, n]);
      });
    } else {
      var widziane = {};
      ust.mnozenie.kolumny.forEach(function (n) {
        for (var k = 0; k <= 10; k++) {
          [[n, k], [k, n]].forEach(function (p) {
            var kl = p[0] + 'x' + p[1];
            if (widziane[kl]) return;
            widziane[kl] = true;
            if (T.pasujeDoSzablonu(sz, p[0], p[1])) out.push(p);
          });
        }
      });
    }
    return out;
  };

  function przekracza(dz, a, b) {
    if (dz === 'dodawanie') return Generator.przekraczaDod(a, b);
    if (dz === 'odejmowanie') return Generator.przekraczaOdj(a, b);
    return false;
  }

  function waga(dz, p) {
    if (dz === 'mnozenie') return (p[0] <= 1 || p[1] <= 1) ? 0.25 : 1;
    if (dz === 'dzielenie') return (p[1] <= 1 || p[0] === p[1]) ? 0.25 : 1;
    return (p[0] === 1 || p[1] === 1) ? Generator.WAGA_JEDYNKI : 1;
  }

  function losujWazone(dz, lista) {
    var suma = 0, i;
    for (i = 0; i < lista.length; i++) suma += waga(dz, lista[i]);
    var r = Util.random() * suma;
    for (i = 0; i < lista.length - 1; i++) { r -= waga(dz, lista[i]); if (r < 0) break; }
    return lista[i];
  }

  // Losuje parę z puli; „z przekroczeniem progu” – jak w zadaniach liczbowych ok. 70% przekracza próg.
  T.losujPare = function (sz, ust, pula, zajete) {
    zajete = zajete || {};
    var wolne = pula.filter(function (p) { return !zajete[sz.dz + p[0] + ',' + p[1]]; });
    if (!wolne.length) wolne = pula;
    if (!wolne.length) return null;
    if ((sz.dz === 'dodawanie' || sz.dz === 'odejmowanie') && ust[sz.dz].przekroczenie) {
      var prz = wolne.filter(function (p) { return przekracza(sz.dz, p[0], p[1]); });
      var bez = wolne.filter(function (p) { return !przekracza(sz.dz, p[0], p[1]); });
      if (prz.length && (!bez.length || Util.random() < Generator.UDZIAL_PRZEKROCZENIA)) wolne = prz;
      else if (bez.length) wolne = bez;
    }
    return losujWazone(sz.dz, wolne);
  };

  // ------------------------------------------------------------------ składanie treści

  function wpisRz(klucz, ctx) {
    var k = klucz === '@' ? ctx.obiekt : klucz === '@2' ? ctx.obiekt2 : klucz;
    var w = slownik()[k];
    if (!w) throw new Error('Brak rzeczownika w słowniku: ' + klucz);
    return w;
  }

  var PRZYPADKI_IMIENIA = { m: 0, d: 1, c: 2, b: 3, n: 4 };

  // Jeden znacznik → { t: tekst na ekranie, m: tekst do czytania, k: 'a' | 'b' | null }
  function znacznik(tresc, ctx) {
    var m;
    if ((m = /^([abw])$/.exec(tresc))) {
      return { t: String(ctx.l[m[1]]), m: String(ctx.l[m[1]]), k: m[1], n: ctx.l[m[1]] };
    }
    if ((m = /^([abw]):(@2?|\w+):([mbd])$/.exec(tresc))) {
      var n = ctx.l[m[1]], w = wpisRz(m[2], ctx);
      return { t: Odmiana.fraza(n, w, m[3], false), m: Odmiana.fraza(n, w, m[3], true), k: m[1], n: n, rz: w };
    }
    if ((m = /^([abw])\|([^|]+)\|([^|]+)\|([^|]+)$/.exec(tresc))) {
      var f = Odmiana.odm(ctx.l[m[1]], m[2], m[3], m[4]);
      return { t: f, m: f, k: null };
    }
    if ((m = /^(@2?|\w+):([125])$/.exec(tresc)) && m[1].indexOf('imie') !== 0) {
      var wp = wpisRz(m[1], ctx), forma = wp.f[{ 1: 0, 2: 1, 5: 2 }[m[2]]];
      return { t: forma, m: forma, k: null };
    }
    if ((m = /^(imie2?)(?::([mdcbn]))?$/.exec(tresc))) {
      var im = ctx[m[1]];
      var s = im[PRZYPADKI_IMIENIA[m[2] || 'm']];
      return { t: s, m: s, k: null };
    }
    if ((m = /^(rr|r2|r):([^|]+)\|([^|]+)$/.exec(tresc))) {
      var meski;
      if (m[1] === 'r') meski = ctx.imie[5] === 'm';
      else if (m[1] === 'r2') meski = ctx.imie2[5] === 'm';
      else meski = ctx.imie[5] === 'm' || ctx.imie2[5] === 'm';
      var g = meski ? m[2] : m[3];
      return { t: g, m: g, k: null };
    }
    throw new Error('Nieznany znacznik {' + tresc + '}');
  }

  // Liczby z jednostką wpisane wprost w treść („monetą 10 zł”, „1 zł to 100 groszy”) – do czytania.
  var JEDN_SKROTY = { 'zł': 'zl', gr: 'gr', cm: 'cm', kg: 'kg', l: 'l', m: 'm' };
  T.mowaJednostek = function (s) {
    return String(s).replace(/(\d+) (zł|gr|cm|kg|l|m)(?![\wąćęłńóśźż])/g, function (c, liczba, sk) {
      var n = +liczba, w = slownik()[JEDN_SKROTY[sk]];
      return w ? n + ' ' + Odmiana.rzeczownik(n, w, 'm') : c;
    });
  };

  // Godziny do czytania: „o godzinie 14” → „o godzinie czternastej”, „jest godzina 15” → „piętnasta”.
  var GODZ = ['', 'pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma', 'dziewiąta', 'dziesiąta',
    'jedenasta', 'dwunasta', 'trzynasta', 'czternasta', 'piętnasta', 'szesnasta', 'siedemnasta', 'osiemnasta', 'dziewiętnasta', 'dwudziesta'];
  function godzina(n, zalezny) {
    if (n < 1 || n > 24) return String(n);
    var s = n <= 20 ? GODZ[n] : 'dwudziesta ' + GODZ[n - 20];
    return zalezny ? s.split(' ').map(function (w) { return w.replace(/a$/, 'ej'); }).join(' ') : s;
  }
  T.godzina = godzina;
  T.mowaGodzin = function (s) {
    return String(s)
      .replace(/(o|do) godzin(ie|y) (\d+)/g, function (c, p, k, n) { return p + ' godzin' + k + ' ' + godzina(+n, true); })
      .replace(/jest godzina (\d+)/g, function (c, n) { return 'jest godzina ' + godzina(+n, false); });
  };

  // Treść zadania z szablonu i liczb. Zwraca { tekst, mowa, czesci, frazy }.
  //   czesci – kawałki treści: { t, k: 'a'|'b'|null, pyt: bool } (do wyróżnień w podpowiedzi),
  //   frazy  – pierwsze wystąpienie a i b z rzeczownikiem: { a, b, am, bm } (do narracji podpowiedzi).
  T.zloz = function (sz, liczby, ctx) {
    ctx = ctx || {};
    var c = { l: { a: liczby.a, b: liczby.b, w: wynikDz(sz.dz, liczby.a, liczby.b) }, imie: ctx.imie, imie2: ctx.imie2, obiekt: ctx.obiekt, obiekt2: ctx.obiekt2 };
    var kawalki = [], frazy = {}, re = /\{([^{}]+)\}/g, ostatni = 0, m;
    function dodajTekst(s) {
      // liczby wpisane wprost (np. „Tydzień ma 7 dni”) też są danymi zadania
      s.split(/(\d+(?: (?:zł|gr|cm|kg|l|m)(?![\wąćęłńóśźż]))?)/).forEach(function (cz, i) {
        if (!cz) return;
        if (i % 2) {
          var n = parseInt(cz, 10);
          kawalki.push({ t: cz, m: T.mowaJednostek(cz), k: n === c.l.a ? 'a' : n === c.l.b ? 'b' : 's' });
        } else kawalki.push({ t: cz, m: cz, k: null });
      });
    }
    while ((m = re.exec(sz.t))) {
      if (m.index > ostatni) dodajTekst(sz.t.slice(ostatni, m.index));
      var z = znacznik(m[1], c);
      kawalki.push({ t: z.t, m: z.m, k: z.k });
      if (z.k && !frazy[z.k]) {
        // podpowiedź mówi „to 22 klocki”, choć w treści bywa „z 22 klocków” albo „ma 1 kredkę”; „mniejsza o 1 kredkę” zostaje
        var mian = z.rz && !(sz.m === 'mniej' && z.k === 'b');
        frazy[z.k] = mian ? Odmiana.fraza(z.n, z.rz, 'm', false) : z.t;
        frazy[z.k + 'm'] = mian ? Odmiana.fraza(z.n, z.rz, 'm', true) : z.m;
        frazy[z.k + 'rz'] = z.rz || null;
      }
      ostatni = re.lastIndex;
    }
    if (ostatni < sz.t.length) dodajTekst(sz.t.slice(ostatni));
    ['a', 'b'].forEach(function (k) {
      if (!frazy[k]) { frazy[k] = String(c.l[k]); frazy[k + 'm'] = String(c.l[k]); frazy[k + 'rz'] = null; }
    });

    // pytanie = ostatnie zdanie (od końca poprzedniego zdania do „?”)
    var tekst = kawalki.map(function (k) { return k.t; }).join('');
    var koniec = tekst.lastIndexOf('?');
    var start = Math.max(tekst.lastIndexOf('. ', koniec), tekst.lastIndexOf('! ', koniec));
    start = start < 0 ? 0 : start + 2;
    var czesci = [], poz = 0;
    kawalki.forEach(function (k) {
      var od = poz, doo = poz + k.t.length;
      poz = doo;
      if (doo <= start || od >= start) { czesci.push({ t: k.t, k: k.k, pyt: od >= start }); return; }
      var ile = start - od;   // kawałek zwykłego tekstu przecina początek pytania
      czesci.push({ t: k.t.slice(0, ile), k: k.k, pyt: false });
      czesci.push({ t: k.t.slice(ile), k: k.k, pyt: true });
    });
    var mowa = T.mowaGodzin(kawalki.map(function (k) { return k.m; }).join(''));
    return { tekst: tekst, mowa: mowa, czesci: czesci, frazy: frazy, pytanie: tekst.slice(start) };
  };

  // Zdanie odpowiedzi z luką na wynik (pole szablonu „odp”). Zwraca listę kawałków:
  //   { t }             – zwykły tekst,
  //   { luka: true }    – miejsce na wynik (pole do wpisania albo wybrana odpowiedź),
  //   { zal: [f1,f2,f5] } – słowo zależne od wpisanej liczby (np. „jest/są”, „kredka/kredki/kredek”).
  // Rzeczownik przy luce dostosowuje się do liczby wpisanej przez dziecko – nie zdradza wyniku.
  T.zlozOdpowiedz = function (sz, liczby, ctx) {
    if (!sz.odp) return null;
    ctx = ctx || {};
    var c = { l: { a: liczby.a, b: liczby.b }, imie: ctx.imie, imie2: ctx.imie2, obiekt: ctx.obiekt, obiekt2: ctx.obiekt2 };
    var out = [], re = /\{([^{}]+)\}/g, ostatni = 0, m, x;
    function tekst(t) { if (!t) return; var o = out[out.length - 1]; if (o && o.t !== undefined) o.t += t; else out.push({ t: t }); }
    while ((m = re.exec(sz.odp))) {
      tekst(sz.odp.slice(ostatni, m.index));
      var z = m[1];
      if (z === 'w') out.push({ luka: true });
      else if ((x = /^w:(@2?|\w+):([mbd])$/.exec(z))) {
        var wp = wpisRz(x[1], c), f = wp.f, pr = x[2];
        out.push({ luka: true });
        if (wp.s) tekst(' ' + wp.s);
        else {
          tekst(' ');
          out.push({ zal: pr === 'd' ? [wp.d || f[0], f[2], f[2]] : [pr === 'b' && wp.b ? wp.b : f[0], f[1], f[2]] });
        }
      } else if ((x = /^w\|([^|]+)\|([^|]+)\|([^|]+)$/.exec(z))) out.push({ zal: [x[1], x[2], x[3]] });
      else tekst(znacznik(z, c).t);
      ostatni = re.lastIndex;
    }
    tekst(sz.odp.slice(ostatni));
    return out;
  };

  // Zdanie odpowiedzi jako tekst dla liczby n (null – przed wpisaniem: luka „…”, formy jak przy 5).
  T.tekstOdpowiedzi = function (czesci, n, luka) {
    if (!czesci) return '';
    var f = n === null || n === undefined || n === '' ? 5 : Odmiana.forma(+n);
    return czesci.map(function (k) {
      if (k.luka) return n === null || n === undefined || n === '' ? (luka || '…') : String(n);
      if (k.zal) return k.zal[f === 1 ? 0 : f === 2 ? 1 : 2];
      return k.t;
    }).join('');
  };

  // Jednostka wyniku pokazywana obok pola odpowiedzi (tylko skróty, które się nie odmieniają).
  T.jednostka = function (sz, frazy) {
    var t = sz.t, pyt = t.slice(t.lastIndexOf('.', t.lastIndexOf('?')) + 1);
    var mapa = [[/złotych/, 'zł'], [/groszy/, 'gr'], [/centymetrów/, 'cm'], [/kilogramów/, 'kg'], [/litrów/, 'l'], [/metrów/, 'm'], [/minut/, 'min']];
    for (var i = 0; i < mapa.length; i++) if (mapa[i][0].test(pyt)) return mapa[i][1];
    if (/kosztuj/.test(pyt) && frazy.arz && frazy.arz.s) return frazy.arz.s;
    return '';
  };

  function losujImiona() {
    var lista = window.IMIONA_TEKSTOWE || [['Ola', 'Oli', 'Oli', 'Olę', 'Olą', 'f']];
    var i1 = losuj(lista), i2 = i1;
    while (lista.length > 1 && i2 === i1) i2 = losuj(lista);
    return { imie: i1, imie2: i2 };
  }

  // ------------------------------------------------------------------ zadania do sesji

  // Złe odpowiedzi do poziomu 1: najpierw „złe działanie” (dodanie zamiast odjęcia itp.) – to
  // najczęstszy błąd w zadaniach z treścią – potem typowe pomyłki rachunkowe.
  T.zleOdpowiedzi = function (t, ile) {
    ile = ile || 3;
    var w = t.wynik, a = t.a, b = t.b, kand = [];
    if (t.typ === 'dodawanie') kand.push(Math.abs(a - b));
    else if (t.typ === 'odejmowanie') kand.push(a + b);
    else if (t.typ === 'dzielenie') kand.push(a - b, a + b);
    else kand.push(a + b);
    var wynik = [];
    function ok(x) { return x != null && x >= 0 && Math.floor(x) === x && x !== w && wynik.indexOf(x) < 0; }
    kand.forEach(function (x) { if (ok(x) && wynik.length < ile) wynik.push(x); });
    Generator.zleOdpowiedzi({ typ: t.typ, a: a, b: b, wynik: w, przekroczenie: t.przekroczenie }, ile + 2).forEach(function (x) {
      if (ok(x) && wynik.length < ile) wynik.push(x);
    });
    for (var d = 3; wynik.length < ile; d++) [w + d, w - d].forEach(function (x) { if (ok(x) && wynik.length < ile) wynik.push(x); });
    return wynik;
  };

  // Jedno zadanie z treścią z szablonu i pary liczb.
  T.zadanie = function (sz, para, ust, imiona) {
    imiona = imiona || losujImiona();
    var ctx = { imie: imiona.imie, imie2: imiona.imie2, obiekt: sz.o ? losuj(sz.o) : null };
    var a = para[0], b = para[1], zl = T.zloz(sz, { a: a, b: b }, ctx);
    var t = {
      tekst: true, szablon: sz.id, model: sz.m, kontekst: sz.k,
      typ: sz.dz, a: a, b: b, wynik: wynikDz(sz.dz, a, b), znak: ZNAK[sz.dz],
      klucz: 'T' + sz.id + ':' + a + ',' + b,
      tresc: zl.tekst, mowa: zl.mowa, czesci: zl.czesci, frazy: zl.frazy, pytanie: zl.pytanie,
      jednostka: T.jednostka(sz, zl.frazy), brudnopis: '',
      odpZdanie: T.zlozOdpowiedz(sz, { a: a, b: b }, ctx)
    };
    if (sz.dz !== 'mnozenie') t.przekroczenie = przekracza(sz.dz, a, b);
    return t;
  };

  T.przygotujNaPoziom = function (t, poziom) {
    t.poziom = poziom === 1 ? 1 : 2;        // poziom 3 w zadaniach z treścią = wpisanie wyniku
    t.puste = 'wynik';
    t.odpowiedz = t.wynik;
    if (t.poziom === 1) t.opcje = Util.tasuj([t.wynik].concat(T.zleOdpowiedzi(t, 3)));
    return t;
  };

  // Szablony, które da się użyć przy tych ustawieniach (z niepustą pulą liczb).
  T.dostepne = function (ust, dz) {
    return T.szablony().filter(function (sz) { return sz.dz === dz && T.pula(sz, ust).length > 0; });
  };

  // Zadania z treścią do sesji: ile = 1 / 2 / 3 (przy 10 / 20 / 30 zadaniach liczbowych).
  // Działania po kolei z wybranych (losowa kolejność), różne szablony i w miarę różne konteksty.
  T.generuj = function (ust, ile) {
    var ops = Util.tasuj(ust.dzialania), wynik = [], uzyte = {}, konteksty = {}, zajete = {};
    for (var i = 0; i < ile; i++) {
      var kolejnosc = [ops[i % ops.length]].concat(ops.filter(function (o, j) { return j !== i % ops.length; }));
      var t = null;
      for (var oi = 0; oi < kolejnosc.length && !t; oi++) {
        var dz = kolejnosc[oi];
        var kand = Util.tasuj(T.szablony().filter(function (sz) { return sz.dz === dz && !uzyte[sz.id]; }));
        // najpierw nowe konteksty, potem pozostałe
        kand.sort(function (p, q) { return (konteksty[p.k] ? 1 : 0) - (konteksty[q.k] ? 1 : 0); });
        for (var k = 0; k < kand.length && !t; k++) {
          var pula = T.pula(kand[k], ust);
          if (!pula.length) continue;
          var para = T.losujPare(kand[k], ust, pula, zajete);
          t = T.zadanie(kand[k], para, ust);
        }
      }
      if (!t) break;
      uzyte[t.szablon] = true; konteksty[t.kontekst] = true; zajete[t.typ + t.a + ',' + t.b] = true;
      wynik.push(T.przygotujNaPoziom(t, ust.poziom));
    }
    return wynik;
  };

  // ------------------------------------------------------------------ podpowiedź „Jak to policzyć?”

  var CZESC = { f: ['część', 'części', 'części'], r: 'f', d: 'części' };
  var KROPKA = { f: ['kropka', 'kropki', 'kropek'], r: 'f', b: 'kropkę' };
  var RZAD = { f: ['rząd', 'rzędy', 'rzędów'], r: 'm' };
  function il(n, w, przyp) { return Odmiana.fraza(n, w, przyp || 'm', false); }

  function etykieta(n, rz) { return rz && rz.s ? n + ' ' + rz.s : String(n); }

  function krok(tekst, mowa, rys, zapis) {
    return { tekst: tekst, mowa: mowa, rys: rys || null, zapis: zapis ? zapis.slice() : [] };
  }

  var DODAJ = ['razem', 'dolozyc', 'wiecej'];

  T.METODY = [
    {
      id: 'tx-pasek', nazwa: 'Rysunek z pasków i wybór działania',
      krotko: 'Rysujemy sytuację jako pasek z częściami i szukamy działania.',
      pasuje: function () { return true; }
    },
    {
      id: 'tx-kropki', nazwa: 'Rysunek z kropek i wybór działania',
      krotko: 'Rysujemy liczby z zadania jako kropki i szukamy działania.',
      pasuje: function (t) {
        if (t.typ === 'mnozenie') return t.a >= 1 && t.b >= 1;
        if (t.typ === 'dzielenie') return t.a <= 40;
        if (DODAJ.indexOf(t.model) >= 0) return t.wynik <= 20;
        if (t.model === 'ubylo' || t.model === 'mniej') return t.a <= 20;
        if (t.model === 'porownaj' || t.model === 'brakuje') return t.a <= 10;
        return false;
      }
    }
  ];
  T.metoda = function (id) { return T.METODY.filter(function (m) { return m.id === id; })[0] || null; };

  // Rzędy po 10 kropek dla liczby n (12 → 10 + 2).
  function rzedyLiczby(n, kolor, o) {
    var r = [];
    while (n > 0) { var x = Math.min(10, n); var w = { n: x, kolor: kolor }; for (var k in o) w[k] = o[k]; r.push(w); n -= x; }
    return r;
  }

  // Scena rysunku dla metody i modelu. nowy – animacja wejścia (krok „Narysujmy to”).
  function scena(t, metodaId, nowy) {
    var a = t.a, b = t.b, w = t.wynik, f = t.frazy || {};
    var la = etykieta(a, f.arz), lb = etykieta(b, f.brz);
    var m = t.model, i;
    if (t.typ === 'dzielenie') return scenaDzielenia(t, metodaId, nowy, la, lb);
    if (metodaId === 'tx-kropki') {
      if (t.typ === 'mnozenie') {
        var ile = m === 'razy' ? b : a, po = m === 'razy' ? a : b, rz = [];
        for (i = 0; i < ile; i++) rz.push({ n: po, kolor: i % 2 ? 'b' : 'a', nowy: nowy });
        return { typ: 'kropki', rzedy: rz };
      }
      if (DODAJ.indexOf(m) >= 0) return { typ: 'kropki', rzedy: rzedyLiczby(a, 'a', { nowy: nowy }).concat(rzedyLiczby(b, 'b', { nowy: nowy })) };
      if (m === 'ubylo' || m === 'mniej') {
        var rzedy = rzedyLiczby(a, 'a', { nowy: nowy }), doSkr = b;
        for (i = rzedy.length - 1; i >= 0 && doSkr > 0; i--) {
          var s = [];
          for (var j = rzedy[i].n - 1; j >= 0 && doSkr > 0; j--) { s.push(j); doSkr--; }
          rzedy[i].skresl = s;
        }
        return { typ: 'kropki', rzedy: rzedy };
      }
      return { typ: 'kropki', rzedy: [{ n: a, kolor: 'a', nowy: nowy }, { n: b, kolor: 'b', puste: a - b, nowy: nowy }] };
    }
    // pasek (model taśmowy)
    var pyt = { v: w, et: '?', pyt: true, nowy: nowy };
    if (t.typ === 'mnozenie') {
      var n = m === 'razy' ? b : a, v = m === 'razy' ? a : b, et = m === 'razy' ? la : lb, cz = [];
      for (i = 0; i < n; i++) cz.push({ v: Math.max(v, 0.0001), et: et, kolor: i % 2 ? 'b' : 'a', nowy: nowy });
      return { typ: 'tasma', calosc: { v: Math.max(w, n), et: '?', pyt: true }, czesci: cz };
    }
    var A = { v: a, et: la, kolor: 'a', nowy: nowy }, B = { v: b, et: lb, kolor: 'b', nowy: nowy };
    if (DODAJ.indexOf(m) >= 0) return { typ: 'tasma', calosc: { v: w, et: '?', pyt: true }, czesci: [A, B] };
    if (m === 'ubylo') return { typ: 'tasma', calosc: { v: a, et: la }, czesci: [pyt, { v: b, et: lb, kolor: 'x', nowy: nowy }] };
    if (m === 'mniej') return { typ: 'tasma', calosc: { v: a, et: la }, czesci: [pyt, { v: b, et: lb, kolor: 'x', nowy: nowy }] };
    if (m === 'poczatek') return { typ: 'tasma', calosc: { v: a, et: la }, czesci: [pyt, B] };
    return { typ: 'tasma', calosc: { v: a, et: la }, czesci: [B, pyt] };   // porownaj, brakuje
  }

  // Dzielenie: podział – b równych części (ile w jednej?), mieszczenie – części po b (ile części?).
  function scenaDzielenia(t, metodaId, nowy, la, lb) {
    var a = t.a, b = t.b, w = t.wynik, i, rz = [];
    var grupy = t.model === 'mieszczenie';
    if (metodaId === 'tx-kropki') {
      // podział: b rzędów (każdy rząd to jedna część); mieszczenie: rzędy po b kropek
      var ileRz = grupy ? w : b, wRz = grupy ? b : w;
      for (i = 0; i < ileRz; i++) rz.push({ n: wRz, kolor: i % 2 ? 'b' : 'a', nowy: nowy });
      return { typ: 'kropki', rzedy: rz };
    }
    var cz = [];
    if (grupy) {
      cz.push({ v: b, et: lb, kolor: 'a', nowy: nowy });
      if (w >= 3) cz.push({ v: b, et: lb, kolor: 'b', nowy: nowy });
      cz.push({ v: Math.max(a - b * cz.length, 0.0001), et: '?', pyt: true, nowy: nowy });
      return { typ: 'tasma', calosc: { v: a, et: la }, czesci: cz };
    }
    for (i = 0; i < b; i++) cz.push({ v: w, et: '?', pyt: true, nowy: nowy });
    return { typ: 'tasma', calosc: { v: a, et: la }, czesci: cz };
  }

  function sumaPowt(x, n) {
    var t = [];
    for (var i = 0; i < Math.min(n, 5); i++) t.push(x);
    return n <= 5 ? t.join(' + ') : x + ' + ' + x + ' + … + ' + x + ' (' + n + ' razy)';
  }

  // Narracja kroku 3 (rysunek) i 4 (działanie). f = frazy: { a, b } – na ekranie albo do czytania.
  function narracjaRysunku(t, metodaId, f) {
    var a = t.a, b = t.b, m = t.model;
    if (t.typ === 'dzielenie') {
      if (metodaId === 'tx-kropki') {
        if (m === 'mieszczenie') return 'Narysujmy ' + il(a, KROPKA, 'b') + ' i układajmy je w rzędy po ' + b + '. Każdy rząd to jedna grupa. Szukamy, ile jest rzędów.';
        return 'Narysujmy ' + il(a, KROPKA, 'b') + ' i rozdzielmy je po równo na ' + il(b, RZAD) + '. Szukamy, ile kropek jest w jednym rzędzie.';
      }
      if (m === 'mieszczenie') return 'Narysujmy to. Cały pasek to ' + f.a + '. Odmierzamy kawałki po ' + f.b + '. Szukamy, ile takich kawałków zmieści się w pasku.';
      if (m === 'razymniej') return 'Narysujmy to. Cały pasek to większa liczba: ' + f.a + '. Szukana liczba jest ' + b + ' razy mniejsza – to jedna z ' + b + ' równych części paska.';
      return 'Narysujmy to. Cały pasek to ' + f.a + '. Dzielimy go na ' + b + ' ' + Odmiana.odm(b, 'równą część', 'równe części', 'równych części') + ' – każda część jest taka sama. Szukamy jednej części.';
    }
    if (t.typ === 'mnozenie') {
      var ile = m === 'razy' ? b : a, po = m === 'razy' ? f.a : f.b;
      if (metodaId === 'tx-kropki') {
        return 'Narysujmy to: ' + il(ile, RZAD) + ' kropek. Każdy rząd to jedna grupa, a w każdym rzędzie ' + (m === 'razy' ? il(a, KROPKA) : il(b, KROPKA)) + '.';
      }
      if (m === 'razy') return 'Narysujmy to. „' + b + ' razy więcej” to ' + b + ' razy po ' + f.a + ': pasek z ' + il(b, CZESC, 'd') + ', każda po ' + f.a + '.';
      return 'Narysujmy to: pasek z ' + il(ile, CZESC, 'd') + '. Każda część to ' + po + '. Pytanie jest o cały pasek.';
    }
    if (metodaId === 'tx-kropki') {
      if (m === 'wiecej') return 'Narysujmy kropki. Niebieskie to ' + f.a + '. Pomarańczowe to te ' + f.b + ' więcej. Szukamy, ile jest wszystkich kropek.';
      if (DODAJ.indexOf(m) >= 0) return 'Narysujmy kropki. Niebieskie to ' + f.a + ', pomarańczowe to ' + f.b + '. Szukamy, ile jest wszystkich kropek.';
      if (m === 'ubylo') return 'Narysujmy ' + il(a, KROPKA, 'b') + ', czyli ' + f.a + '. Skreślamy ' + il(b, KROPKA, 'b') + ' – tyle ubyło. Szukamy kropek, które zostały.';
      if (m === 'mniej') return 'Narysujmy ' + il(a, KROPKA, 'b') + ', czyli ' + f.a + '. Szukana liczba jest o ' + f.b + ' mniejsza, więc skreślamy ' + il(b, KROPKA, 'b') + '. Szukamy kropek, które zostały.';
      return 'Ułóżmy kropki w dwóch rzędach, jeden pod drugim. Górny rząd to ' + f.a + ', dolny to ' + f.b + '. Szukamy pustych miejsc w dolnym rzędzie.';
    }
    if (m === 'razem') return 'Narysujmy to. Pasek ma dwie części: ' + f.a + ' i ' + f.b + '. Pytanie jest o cały pasek – o obie części razem.';
    if (m === 'dolozyc') return 'Narysujmy to. Najpierw: ' + f.a + '. Potem doszło: ' + f.b + '. Pytanie jest o cały pasek – ile jest teraz.';
    if (m === 'wiecej') return 'Narysujmy to. Szukana liczba to tyle samo, co ' + f.a + ', i jeszcze ' + f.b + ' więcej. Cały pasek to ta szukana liczba.';
    if (m === 'ubylo') return 'Narysujmy to. Cały pasek to ' + f.a + '. Czerwona część, ' + f.b + ', ubywa. Szukamy części, która zostaje.';
    if (m === 'mniej') return 'Narysujmy to. Długi pasek to ' + f.a + '. Szukana liczba jest mniejsza o ' + f.b + ' – to krótszy kawałek ze znakiem zapytania.';
    if (m === 'poczatek') return 'Narysujmy to. Cały pasek to ' + f.a + ' – tyle jest na końcu. Pomarańczowa część, ' + f.b + ', doszła później. Szukamy części, która była na początku.';
    if (m === 'brakuje') return 'Narysujmy to. Cały pasek to ' + f.a + ' – tyle potrzeba. Jest już ' + f.b + '. Szukamy kawałka, którego brakuje.';
    return 'Narysujmy to. Górny pasek to większa liczba: ' + f.a + '. Pod nim mniejsza: ' + f.b + '. Szukamy kawałka, o który górny pasek jest dłuższy.';
  }

  function narracjaDzialania(t) {
    var a = t.a, b = t.b, m = t.model;
    var dz = m === 'razy' ? b + ' ' + RAZY + ' ' + a : a + ' ' + t.znak + ' ' + b;
    var po = ' Zapisz: ' + dz + ' = ? ' + (t.poziom === 1 ? 'Policz i wybierz dobrą odpowiedź.' : 'Policz i wpisz wynik w okienko.');
    if (t.typ === 'mnozenie') {
      var ile = m === 'razy' ? b : a, x = m === 'razy' ? a : b;
      return 'Tyle samo kilka razy: ' + sumaPowt(x, ile) + '. Szybciej będzie pomnożyć.' + po;
    }
    if (t.typ === 'dzielenie') {
      var dl = {
        podzial: 'Rozdzielamy po równo na ' + b + ' części – to jest dzielenie.',
        mieszczenie: 'Sprawdzamy, ile razy ' + b + ' mieści się w ' + a + ', więc dzielimy.',
        razymniej: '„' + b + ' razy mniej” oznacza dzielenie przez ' + b + '.'
      }[m] || 'To jest dzielenie.';
      var tab = m === 'podzial' ? b + ' razy ile daje ' + a : 'ile razy ' + b + ' daje ' + a;
      return dl + ' Pomoże tabliczka mnożenia: ' + tab + '?' + po;
    }
    var dlaczego = {
      razem: 'Łączymy dwie części w całość, więc dodajemy.',
      dolozyc: 'Coś doszło, więc dodajemy.',
      wiecej: '„O ' + b + ' więcej” oznacza dodawanie.',
      ubylo: 'Coś ubyło, więc odejmujemy.',
      mniej: '„O ' + b + ' mniej” oznacza odejmowanie.',
      poczatek: 'Coś doszło, ale szukamy części, a nie całości – więc odejmujemy: całość minus część, która doszła.',
      brakuje: 'Brakującą część znajdziesz odejmowaniem: całość minus to, co już jest. Możesz też liczyć w górę od ' + b + ' do ' + a + '.',
      porownaj: 'Różnicę znajdziesz odejmowaniem: od większej liczby odejmij mniejszą.'
    }[m] || '';
    return dlaczego + po;
  }

  T.krokiPodpowiedzi = function (t, metodaId) {
    var f = t.frazy || { a: String(t.a), b: String(t.b), am: String(t.a), bm: String(t.b) };
    var fe = { a: f.a, b: f.b }, fm = { a: f.am || f.a, b: f.bm || f.b };
    var dane = function (pytanie) { return { typ: 'tresc', czesci: t.czesci, dane: true, pytanie: pytanie }; };
    var d1 = 'Przeczytaj uważnie zadanie. Co już wiemy? Liczby są zaznaczone kolorami: ';
    var d2 = 'O co pyta zadanie? Pytanie jest zaznaczone na żółto. Tego szukamy.';
    var dz = t.model === 'razy' ? t.b + ' ' + RAZY + ' ' + t.a : t.a + ' ' + t.znak + ' ' + t.b;
    var nd = narracjaDzialania(t);
    // liczby wymienione w kolejności, w jakiej stoją w treści
    var ka = -1, kb = -1;
    (t.czesci || []).forEach(function (c, i) { if (c.k === 'a' && ka < 0) ka = i; if (c.k === 'b' && kb < 0) kb = i; });
    var kol = kb >= 0 && kb < ka ? ['b', 'a'] : ['a', 'b'];
    return [
      krok(d1 + fe[kol[0]] + ' i ' + fe[kol[1]] + '.', d1 + fm[kol[0]] + ' i ' + fm[kol[1]] + '.', dane(false)),
      krok(d2, d2, dane(true)),
      krok(narracjaRysunku(t, metodaId, fe), narracjaRysunku(t, metodaId, fm), scena(t, metodaId, true)),
      krok(nd, nd, scena(t, metodaId, false), [dz + ' = ?'])
    ];
  };

  // Jedno zadanie = jedna metoda (zapisana w t.metoda). Kolejne zadanie z treścią dostaje
  // metodę najrzadziej użytą w tej sesji (przy remisie – pasek).
  T.wybierzMetode = function (s, nr) {
    var t = s.zadania[nr];
    var kand = T.METODY.filter(function (m) { return m.pasuje(t); });
    if (t.metoda && kand.some(function (m) { return m.id === t.metoda; })) return T.metoda(t.metoda);
    var licz = {};
    s.zadania.forEach(function (z, i) { if (i !== nr && z.tekst && z.metoda) licz[z.metoda] = (licz[z.metoda] || 0) + 1; });
    var wybor = kand[0], min = Infinity;
    kand.forEach(function (m) { var n = licz[m.id] || 0; if (n < min) { min = n; wybor = m; } });
    t.metoda = wybor.id;
    return wybor;
  };

  function hint(t, m) {
    return {
      metoda: m, kroki: T.krokiPodpowiedzi(t, m.id), zadanie: 'Zadanie z treścią',
      wynik: t.wynik, znane: [t.a, t.b], tekstowe: true, jednostka: t.jednostka || ''
    };
  }

  T.podpowiedz = function (s, nr) { var t = s.zadania[nr]; return hint(t, T.wybierzMetode(s, nr)); };

  // Galeria: przykład metody na losowym zadaniu (łatwe ustawienia).
  T.USTAWIENIA_PRZYKLADU = {
    dzialania: ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'],
    dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 20, przekroczenie: true },
    mnozenie: { kolumny: [2, 3, 4, 5] }, dzielenie: { dzielniki: [2, 3, 4, 5] }, poziom: 2, liczba: 10
  };
  T.przyklad = function (metodaId) {
    var m = T.metoda(metodaId) || T.METODY[0], u = T.USTAWIENIA_PRZYKLADU;
    for (var proba = 0; proba < 60; proba++) {
      var sz = losuj(T.szablony());
      var pula = T.pula(sz, u);
      if (!pula.length) continue;
      var t = T.zadanie(sz, T.losujPare(sz, u, pula), u);
      if (m.pasuje(t)) { var h = hint(t, m); h.tresc = t.tresc; return h; }
    }
    return null;
  };

  window.Tekstowe = T;
})();
