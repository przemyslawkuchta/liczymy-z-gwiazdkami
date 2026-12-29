/* puzzles.js – zagadki (PROMPT.md, rozdz. 9): generatory 6 typów, karty w sesji,
   podpowiedzi „Jak to policzyć?” i rysunki do podpowiedzi.

   Zagadka to zwykłe zadanie sesji z polem zagadka: true i typ: 'zagadka'. Odpowiedzi są w t.pola:
     { odp, w, zle, dobre, wyk }  – odp: poprawna odpowiedź (liczba albo '<' '>' '='),
                                    w: wpisana / wybrana wartość albo null,
                                    zle: po sprawdzeniu błędna (trzeba zmienić przed kolejnym sprawdzeniem),
                                    dobre: po sprawdzeniu dobra (zablokowana na zielono),
                                    wyk: wyszarzone złe znaki (porównywanie).
   Zagadka wielopolowa jest poprawna, gdy wszystkie pola są dobre (jedno zadanie, rozdz. 7).
   Liczby zależą od wybranych działań i zakresów, nigdy nie są ujemne (rozdz. 5.2). */
(function () {
  'use strict';

  var Z = {};
  var RAZY = '×', MI = '−', DZ = ':';

  Z.TYPY = ['porownanie', 'piramida', 'lancuch', 'grupy', 'dopelnianie', 'rodzina'];
  Z.NAZWY = {
    porownanie: 'Porównywanie',
    piramida: 'Piramida liczbowa',
    lancuch: 'Grafy i łańcuszki',
    grupy: 'Grupy na obrazku',
    dopelnianie: 'Dopełnianie',
    rodzina: 'Rodzina działań'
  };
  Z.LICZBA = 5;   // blok 5 zagadek na końcu sesji

  function los(t) { return t[Math.floor(Util.random() * t.length)]; }
  function li(a, b) { return Util.losujInt(a, b); }
  function D(x) { return Math.floor(x / 10); }
  function J(x) { return x % 10; }
  function ma(u, op) { return u.dzialania.indexOf(op) >= 0; }
  function odm(n, f) { return Podpowiedzi.odm(n, f[0], f[1], f[2]); }
  function il(n, f) { return n + ' ' + odm(n, f); }

  // ------------------------------------------------------------------ ustawienia → ograniczenia

  // Zakres dla zagadek z dodawaniem i odejmowaniem: największy z wybranych (albo null).
  function zakresDO(u) {
    var z = 0;
    if (ma(u, 'dodawanie')) z = Math.max(z, u.dodawanie.zakres);
    if (ma(u, 'odejmowanie')) z = Math.max(z, u.odejmowanie.zakres);
    return z || null;
  }
  // Najmniejszy z wybranych zakresów (rodzina działań: dodawanie i odejmowanie naraz).
  function zakresMin(u) {
    var z = Infinity;
    if (ma(u, 'dodawanie')) z = Math.min(z, u.dodawanie.zakres);
    if (ma(u, 'odejmowanie')) z = Math.min(z, u.odejmowanie.zakres);
    return z === Infinity ? null : z;
  }
  // „Bez przekroczenia progu”, gdy któreś z wybranych działań (+/−) ma ustawione „bez”.
  function bezProgu(u) {
    return (ma(u, 'dodawanie') && !u.dodawanie.przekroczenie) || (ma(u, 'odejmowanie') && !u.odejmowanie.przekroczenie);
  }
  function przekracza(x, y) { return J(x) + J(y) >= 10; }   // x + y (oraz (x+y) − x) przekracza próg
  // Mnożenie z tabliczki zgodne z wybranymi kolumnami: oba czynniki 0…10, jeden z nich w kolumnach.
  function mnozenieOk(u, x, y) {
    if (!ma(u, 'mnozenie')) return false;
    var k = u.mnozenie.kolumny;
    return x >= 0 && y >= 0 && x <= 10 && y <= 10 && (k.indexOf(x) >= 0 || k.indexOf(y) >= 0);
  }
  // Dzielenie bez reszty z wybranymi dzielnikami: x : y, iloraz 1…10 (bez zera – w wyzwaniach liczby od 1).
  function dzielniki(u) { return ma(u, 'dzielenie') ? Generator.ustDzielenia(u).dzielniki : []; }
  function dzielenieOk(u, x, y) {
    return ma(u, 'dzielenie') && y >= 1 && dzielniki(u).indexOf(y) >= 0 && x % y === 0 && x / y >= 1 && x / y <= 10;
  }
  function dodOk(u, x, y) {
    if (!ma(u, 'dodawanie') || x < 1 || y < 1 || x + y > u.dodawanie.zakres) return false;
    return u.dodawanie.przekroczenie || !przekracza(x, y);
  }
  function odjOk(u, x, y) {   // x − y
    if (!ma(u, 'odejmowanie') || y < 1 || x - y < 1 || x > u.odejmowanie.zakres) return false;
    return u.odejmowanie.przekroczenie || J(x) >= J(y);
  }

  // Ustawienia, przy których zagadka danego działania ma sens (gdy wybrane nie wystarczają).
  var ZAPAS = { dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 20, przekroczenie: true }, mnozenie: { kolumny: [] } };

  // ------------------------------------------------------------------ pomocnicze: pola i zapis

  function pole(odp) { return { odp: odp, w: null, zle: false, dobre: false, wyk: [] }; }
  function zagadka(rodzaj, dane, odpowiedzi, klucz) {
    var t = { zagadka: true, typ: 'zagadka', rodzaj: rodzaj, klucz: rodzaj + ':' + klucz, pola: odpowiedzi.map(pole) };
    for (var k in dane) t[k] = dane[k];
    return t;
  }

  // ================================================================== 1. PORÓWNYWANIE

  // Wszystkie działania z wybranych pul (z progiem i kolumnami) – strony porównania.
  function pulaWyrazen(u) {
    var out = [];
    if (ma(u, 'dodawanie')) Generator.pulaDodawanie(u.dodawanie.zakres).forEach(function (t) { if (u.dodawanie.przekroczenie || !t.przekroczenie) out.push(t); });
    if (ma(u, 'odejmowanie')) Generator.pulaOdejmowanie(u.odejmowanie.zakres).forEach(function (t) { if (u.odejmowanie.przekroczenie || !t.przekroczenie) out.push(t); });
    if (ma(u, 'mnozenie')) Generator.pulaMnozenie(u.mnozenie.kolumny).forEach(function (t) { out.push(t); });
    if (ma(u, 'dzielenie')) Generator.pulaDzielenie(dzielniki(u)).forEach(function (t) { if (t.wynik >= 1) out.push(t); });
    var bezJedynek = out.filter(function (t) { return t.a !== 1 && t.b !== 1 || Util.random() < 0.15; });
    return bezJedynek.length >= 8 ? bezJedynek : out;
  }
  function strona(t) { return t.liczba != null ? { txt: String(t.liczba), w: t.liczba, liczba: true } : { txt: t.a + ' ' + t.znak + ' ' + t.b, w: t.wynik, typ: t.typ, a: t.a, b: t.b }; }
  function znakPorownania(x, y) { return x < y ? '<' : x > y ? '>' : '='; }

  function generujPorownanie(u, n) {
    var pula = pulaWyrazen(u);
    if (pula.length < 4) pula = pulaWyrazen(ZAPAS);
    var poWyniku = {}, poTypie = {};
    pula.forEach(function (t) { (poWyniku[t.wynik] = poWyniku[t.wynik] || []).push(t); (poTypie[t.typ] = poTypie[t.typ] || []).push(t); });
    var typy = Object.keys(poTypie);   // najpierw rodzaj działania – małe pule (np. dzielenie) też wypadają
    var cele = Util.tasuj(['<', '>', '=', los(['<', '>']), los(['<', '>', '='])]).slice(0, n);
    var out = [], juz = {};
    cele.forEach(function (celBloku) {
      for (var proba = 0; proba < 300; proba++) {
        // czasem liczba albo działanie stoi po lewej: budujemy odwrotny znak i zamieniamy strony
        var zamien = Util.random() < 0.5;
        var cel = !zamien ? celBloku : celBloku === '<' ? '>' : celBloku === '>' ? '<' : '=';
        var L = los(poTypie[los(typy)]), R = null, w = L.wynik;
        if (cel === '=') {
          var para = (poWyniku[w] || []).filter(function (t) { return t.klucz !== L.klucz; });
          var inne = para.filter(function (t) { return !(t.typ === L.typ && t.a === L.b && t.b === L.a); });   // nie tylko zamiana kolejności
          if (inne.length && Util.random() < 0.85) R = los(inne);
          else if (para.length && Util.random() < 0.5) R = los(para);
          else R = { liczba: w };
        } else {
          var d = Math.max(2, Math.round(w * 0.15));
          var kand = pula.filter(function (t) { var r = t.wynik - w; return t.klucz !== L.klucz && (cel === '<' ? r >= 1 && r <= d : -r >= 1 && -r <= d); });
          if (kand.length && Util.random() < 0.75) R = los(kand);
          else {
            var x = cel === '<' ? w + li(1, d) : w - li(1, d);
            if (x < 0) continue;
            R = { liczba: x };
          }
        }
        var lewa = strona(L), prawa = strona(R);
        if (zamien) { var tmp = lewa; lewa = prawa; prawa = tmp; }
        var klucz = lewa.txt + '?' + prawa.txt, klucz2 = prawa.txt + '?' + lewa.txt;
        if (juz[klucz] || juz[klucz2]) continue;
        juz[klucz] = true;
        out.push(zagadka('porownanie', { lewa: lewa, prawa: prawa }, [znakPorownania(lewa.w, prawa.w)], klucz));
        break;
      }
    });
    return out;
  }

  // ================================================================== 2. PIRAMIDA

  // Komórki piramidy: rzędy od dołu (0) do góry; rząd r ma (n − r) cegiełek.
  // Cegiełka (r, i) = (r−1, i) ○ (r−1, i+1), gdzie ○ to + albo ×.
  function wartosciPiramidy(dol, razy) {
    var rz = [dol.slice()];
    while (rz[rz.length - 1].length > 1) {
      var p = rz[rz.length - 1], nowy = [];
      for (var i = 0; i < p.length - 1; i++) nowy.push(razy ? p[i] * p[i + 1] : p[i] + p[i + 1]);
      rz.push(nowy);
    }
    return rz;
  }
  // Rozwiązywanie „krok po kroku” (każdy krok: trójkąt z dwiema znanymi cegiełkami).
  // Zwraca listę kroków { cel: [r,i], z: [[r,i],[r,i]], op } albo null, gdy się nie da.
  function rozwiazPiramide(rz, znane, razy) {
    var zn = {}, kroki = [];
    znane.forEach(function (k) { zn[k[0] + ',' + k[1]] = true; });
    function jest(r, i) { return !!zn[r + ',' + i]; }
    var wszystkie = 0;
    rz.forEach(function (w) { wszystkie += w.length; });
    var zmiana = true;
    while (zmiana) {
      zmiana = false;
      for (var r = 1; r < rz.length; r++) {
        for (var i = 0; i < rz[r].length; i++) {
          var g = jest(r, i), l = jest(r - 1, i), p = jest(r - 1, i + 1);
          if (!g && l && p) { zn[r + ',' + i] = true; kroki.push({ cel: [r, i], z: [[r - 1, i], [r - 1, i + 1]], op: razy ? RAZY : '+' }); zmiana = true; }
          else if (razy && g && l && !p && rz[r - 1][i] !== 0) { zn[(r - 1) + ',' + (i + 1)] = true; kroki.push({ cel: [r - 1, i + 1], z: [[r, i], [r - 1, i]], op: ':' }); zmiana = true; }
          else if (razy && g && !l && p && rz[r - 1][i + 1] !== 0) { zn[(r - 1) + ',' + i] = true; kroki.push({ cel: [r - 1, i], z: [[r, i], [r - 1, i + 1]], op: ':' }); zmiana = true; }
          else if (!razy && g && l && !p) { zn[(r - 1) + ',' + (i + 1)] = true; kroki.push({ cel: [r - 1, i + 1], z: [[r, i], [r - 1, i]], op: MI }); zmiana = true; }
          else if (!razy && g && !l && p) { zn[(r - 1) + ',' + i] = true; kroki.push({ cel: [r - 1, i], z: [[r, i], [r - 1, i + 1]], op: MI }); zmiana = true; }
        }
      }
    }
    return Object.keys(zn).length === wszystkie ? kroki : null;
  }

  function wszystkieKomorki(rz) { var k = []; rz.forEach(function (w, r) { w.forEach(function (_, i) { k.push([r, i]); }); }); return k; }
  function podzbiory(lista, k) {
    var out = [];
    (function rek(od, akt) {
      if (akt.length === k) { out.push(akt.slice()); return; }
      for (var i = od; i < lista.length; i++) { akt.push(lista[i]); rek(i + 1, akt); akt.pop(); }
    })(0, []);
    return out;
  }

  // Dół piramidy dodawania: suma na górze ≤ Z, wszystkie liczby ≥ 1, bez przekroczenia, jeśli trzeba.
  function dolPiramidySum(n, Zg, bez) {
    var wagi = n === 3 ? [1, 2, 1] : [1, 3, 3, 1], suma = 0;
    wagi.forEach(function (w) { suma += w; });
    for (var proba = 0; proba < 3000; proba++) {
      var maks = Math.max(1, Math.floor(Zg / suma * 1.6)), dol = [];
      for (var i = 0; i < n; i++) dol.push(li(1, maks));
      var rz = wartosciPiramidy(dol, false), gora = rz[rz.length - 1][0];
      if (gora > Zg || gora < Math.min(Zg * 0.45, 10)) continue;
      if (bez) {
        var ok = true;
        for (var r = 0; r < rz.length - 1 && ok; r++) for (var j = 0; j < rz[r].length - 1; j++) if (przekracza(rz[r][j], rz[r][j + 1])) { ok = false; break; }
        if (!ok) continue;
      }
      if (dol.filter(function (x) { return x === 1; }).length > 1) continue;
      return dol;
    }
    return null;
  }

  // Dół piramidy mnożenia (gdy wybrano tylko mnożenie): każdy iloczyn z tabliczki i z wybranych kolumn.
  function dolPiramidyRazy(u) {
    var kand = [];
    for (var a = 1; a <= 10; a++) for (var b = 1; b <= 10; b++) for (var c = 1; c <= 10; c++) {
      if ((a === 1) + (b === 1) + (c === 1) > 1) continue;
      if (mnozenieOk(u, a, b) && mnozenieOk(u, b, c) && mnozenieOk(u, a * b, b * c)) kand.push([a, b, c]);
    }
    return kand;
  }

  function generujPiramide(u, n) {
    var tylkoRazy = !ma(u, 'dodawanie') && !ma(u, 'odejmowanie');
    var razyKand = tylkoRazy ? dolPiramidyRazy(u) : [];
    var razy = tylkoRazy && u.mnozenie.kolumny.length > 0;
    var uu = tylkoRazy && !razy ? ZAPAS : u;
    var Zg = zakresDO(uu), bez = bezProgu(uu), baza = Zg >= 50 ? 4 : 3;
    var out = [], juz = {};
    // samo mnożenie: najpierw piramidy z 3 cegiełkami na dole, potem małe (2 na dole), w których
    // brakuje góry albo jednej dolnej („? × 4 = 28”) – przy wąskich kolumnach dużych piramid jest mało
    var razyPlan = [];
    if (razy) {
      Util.tasuj(razyKand).forEach(function (d) { razyPlan.push({ dol: d, znane: [[0, 0], [0, 1], [0, 2]] }); });
      var pary = [];
      for (var a = 1; a <= 10; a++) for (var b = 0; b <= 10; b++) if (mnozenieOk(u, a, b)) pary.push([a, b]);
      var trudne = pary.filter(function (x) { return x[0] >= 2 && x[1] >= 2; });
      if (trudne.length >= n) pary = trudne;
      Util.tasuj(pary).forEach(function (d) {
        var zn = d[1] !== 0 && Util.random() < 0.6 ? (Util.random() < 0.5 ? [[1, 0], [0, 0]] : [[1, 0], [0, 1]]) : [[0, 0], [0, 1]];
        if (zn[1][1] === 1 && d[1] === 0) zn = [[0, 0], [0, 1]];
        razyPlan.push({ dol: d, znane: zn });
      });
      // najwyżej 3 duże piramidy w bloku, reszta małe (zapasowo dalej duże)
      var duze = razyPlan.slice(0, razyKand.length), male = razyPlan.slice(razyKand.length);
      razyPlan = duze.slice(0, 3).concat(male, duze.slice(3));
    }
    for (var proba = 0; out.length < n && proba < 200; proba++) {
      var plan = razy ? razyPlan[proba] : null;
      if (razy && !plan) break;
      var dol = razy ? plan.dol : dolPiramidySum(baza, Zg, bez);
      if (!dol) { baza = 3; continue; }
      var rz = wartosciPiramidy(dol, razy);
      var znane;
      if (razy) znane = plan.znane;
      else if (!ma(uu, 'odejmowanie')) znane = dol.map(function (_, i) { return [0, i]; });   // tylko dodawanie: znany dół
      else {
        var kom = wszystkieKomorki(rz), dobre = podzbiory(kom, dol.length).filter(function (zb) {
          var kr = rozwiazPiramide(rz, zb, false);
          return kr && kr.some(function (k) { return k.op === MI; });
        });
        if (!dobre.length) continue;
        znane = los(dobre);
      }
      var kroki = rozwiazPiramide(rz, znane, razy);
      if (!kroki) continue;
      var klucz = dol.join(',') + '|' + znane.map(function (k) { return k.join('.'); }).join(',');
      if (juz[dol.join(',')]) continue;
      juz[dol.join(',')] = true;
      var znaneMapa = {};
      znane.forEach(function (k) { znaneMapa[k.join(',')] = true; });
      // pola w kolejności czytania: od góry, od lewej
      var komorki = [], odp = [];
      for (var r = rz.length - 1; r >= 0; r--) {
        var wiersz = [];
        rz[r].forEach(function (v, i) {
          var c = { v: v, r: r, i: i };
          if (!znaneMapa[r + ',' + i]) { c.p = odp.length; odp.push(v); }
          wiersz.push(c);
        });
        komorki.push(wiersz);
      }
      out.push(zagadka('piramida', { razy: razy, komorki: komorki, kroki: kroki }, odp, klucz));
    }
    return out;
  }

  // ================================================================== 3. GRAFY / ŁAŃCUSZKI

  // Możliwe ruchy z liczby v przy tych ustawieniach: { znak, k, v2 }.
  function ruchy(u, v) {
    var out = [];
    if (ma(u, 'dodawanie')) for (var k = 2; k <= Math.min(20, u.dodawanie.zakres); k++) if (dodOk(u, v, k)) out.push({ znak: '+', k: k, v2: v + k, op: 'dodawanie' });
    if (ma(u, 'odejmowanie')) for (var m = 2; m <= Math.min(20, v); m++) if (odjOk(u, v, m)) out.push({ znak: MI, k: m, v2: v - m, op: 'odejmowanie' });
    if (ma(u, 'mnozenie') && v >= 1 && v <= 10) for (var x = 2; x <= 10; x++) if (mnozenieOk(u, v, x)) out.push({ znak: RAZY, k: x, v2: v * x, op: 'mnozenie' });
    dzielniki(u).forEach(function (d) { if (d >= 2 && dzielenieOk(u, v, d)) out.push({ znak: DZ, k: d, v2: v / d, op: 'dzielenie' }); });
    // same kolumny ×0 / ×1: inaczej się nie da
    if (!out.length && ma(u, 'mnozenie') && v <= 10) for (var y = 0; y <= 1; y++) if (mnozenieOk(u, v, y)) out.push({ znak: RAZY, k: y, v2: v * y, op: 'mnozenie' });
    return out;
  }

  function lancuchDlugosci(u, dl) {
    var ops = u.dzialania.filter(function (op) { return op !== 'mnozenie' || ma(u, 'mnozenie'); });
    var maksStart = Math.max(3, Math.min(60, zakresDO(u) || 10));
    for (var proba = 0; proba < 600; proba++) {
      // start: przy samym mnożeniu 1…10, przy dodawaniu raczej mały, przy odejmowaniu raczej duży
      var maleNaStart = ma(u, 'mnozenie') && (ops.length === 1 || Util.random() < 0.6);   // mnożenie tylko z liczb do 10
      var v = maleNaStart ? li(ops.length === 1 ? 1 : 2, 10) : li(2, maksStart), start = v, kroki = [];
      for (var s = 0; s < dl; s++) {
        var r = ruchy(u, v);
        // przy kilku działaniach w łańcuszku różne działania obok siebie
        if (kroki.length && ops.length > 1) { var inne = r.filter(function (x) { return x.op !== kroki[kroki.length - 1].op; }); if (inne.length) r = inne; }
        if (!r.length) break;
        var x = los(r);
        kroki.push(x);
        v = x.v2;
      }
      if (kroki.length !== dl) continue;
      // przy kilku wybranych działaniach w łańcuszku mają być co najmniej dwa różne
      var rozne = kroki.map(function (x) { return x.op; }).filter(function (o, i, t) { return t.indexOf(o) === i; }).length;
      if (ops.length > 1 && dl > 1 && rozne < 2 && proba < 500) continue;
      return { start: start, kroki: kroki };
    }
    return null;
  }

  function generujLancuch(u, n) {
    var out = [], juz = {};
    for (var proba = 0; out.length < n && proba < 60; proba++) {
      var ch = null, uu = u;
      for (var dl = 3; dl >= 1 && !ch; dl--) ch = lancuchDlugosci(u, dl);
      if (!ch) { uu = ZAPAS; ch = lancuchDlugosci(uu, 3); }
      if (!ch) continue;
      var klucz = ch.start + ch.kroki.map(function (k) { return k.znak + k.k; }).join('');
      if (juz[klucz]) continue;
      juz[klucz] = true;
      out.push(zagadka('lancuch', { start: ch.start, kroki: ch.kroki.map(function (k) { return { znak: k.znak, k: k.k }; }) }, ch.kroki.map(function (k) { return k.v2; }), klucz));
    }
    return out;
  }

  // ================================================================== 4. GRUPY NA OBRAZKU

  var PRZEDMIOTY = {
    jablko: { f: ['jabłko', 'jabłka', 'jabłek'], poj: 'talerz' },
    gruszka: { f: ['gruszka', 'gruszki', 'gruszek'], poj: 'talerz' },
    cukierek: { f: ['cukierek', 'cukierki', 'cukierków'], poj: 'talerz' },
    pilka: { f: ['piłka', 'piłki', 'piłek'], poj: 'pudelko' },
    gwiazdka: { f: ['gwiazdka', 'gwiazdki', 'gwiazdek'], poj: 'pudelko' }
  };
  var POJEMNIKI = { talerz: ['talerz', 'talerze', 'talerzy'], pudelko: ['pudełko', 'pudełka', 'pudełek'] };

  function generujGrupy(u, n) {
    var warianty = [];
    if (ma(u, 'mnozenie')) warianty.push('mnozenie');
    if (ma(u, 'dodawanie')) warianty.push('dodawanie');
    if (ma(u, 'odejmowanie')) warianty.push('odejmowanie');
    var out = [], juz = {};
    // kandydaci mnożenia: ile grup × po ile, z wybranych kolumn
    var mn = [];
    if (ma(u, 'mnozenie')) for (var g = 1; g <= 10; g++) for (var p = 0; p <= 10; p++) if (mnozenieOk(u, g, p)) mn.push([g, p]);
    // najpierw zwykłe grupy (≥ 2 i ≥ 2); same kolumny ×0 / ×1 → np. puste talerze albo po 1
    var mnTrudne = mn.filter(function (x) { return x[0] >= 2 && x[1] >= 2; });
    var mnBezZera = mn.filter(function (x) { return x[1] >= 1 && (x[0] >= 2 || x[1] >= 2); });
    if (mnTrudne.length >= 5) mn = mnTrudne;
    else if (mnBezZera.length >= 5) mn = mnBezZera;
    else mn = mn.filter(function (x) { return x[0] >= 2; });
    if (!mn.length) warianty = warianty.filter(function (w) { return w !== 'mnozenie'; });
    if (!warianty.length) { warianty = ['dodawanie']; u = ZAPAS; }
    var kolejne = Util.tasuj(warianty);
    for (var proba = 0; out.length < n && proba < 400; proba++) {
      var wariant = kolejne[out.length % kolejne.length], przedm = los(Object.keys(PRZEDMIOTY)), d, odp, klucz;
      if (wariant === 'mnozenie') {
        var x = los(mn);
        d = { wariant: wariant, ile: x[0], po: x[1] };
        odp = x[0] * x[1]; klucz = x[0] + 'x' + x[1];
      } else if (wariant === 'dodawanie') {
        var Zd = Math.min(u.dodawanie.zakres, 60), a = li(2, Math.max(2, Zd - 2)), b = li(2, Math.max(2, Zd - a));
        if (!dodOk(u, a, b) || a + b > Zd) continue;
        d = { wariant: wariant, a: a, b: b };
        odp = a + b; klucz = a + '+' + b;
      } else {
        var Zo = Math.min(u.odejmowanie.zakres, 40), c = li(4, Zo), e = li(2, Math.max(2, Math.min(c - 1, Math.round(c * 0.6))));
        if (!odjOk(u, c, e)) continue;
        d = { wariant: wariant, a: c, b: e };
        odp = c - e; klucz = c + '-' + e;
      }
      if (juz[klucz]) continue;
      juz[klucz] = true;
      d.przedmiot = przedm;
      var f = PRZEDMIOTY[przedm].f;
      if (wariant === 'mnozenie') { d.pytanie = 'Ile jest wszystkich ' + f[2] + '?'; d.dzialanie = d.ile + ' ' + RAZY + ' ' + d.po + ' = ?'; }
      else if (wariant === 'dodawanie') { d.pytanie = 'Ile jest ' + f[2] + ' w obu grupach razem?'; d.dzialanie = d.a + ' + ' + d.b + ' = ?'; }
      else { d.pytanie = 'Przekreślone ' + f[1] + ' zabrano. Ile ' + f[2] + ' zostało?'; d.dzialanie = d.a + ' ' + MI + ' ' + d.b + ' = ?'; }
      out.push(zagadka('grupy', d, [odp], klucz));
    }
    return out;
  }

  // ================================================================== 5. DOPEŁNIANIE

  function generujDopelnianie(u, n) {
    var warianty = [], Zg = zakresDO(u);
    if (Zg) {
      warianty.push('do10');
      if (Zg >= 20) warianty.push('do20', 'dziesiatka');
      if (Zg >= 100) warianty.push('do100');
    }
    // ☐ × k = c: k ≠ 0 (inaczej pasuje każda liczba); najpierw zwykłe (k, ☐ ≥ 2), przy kolumnach ×0 / ×1 także 0 i 1
    var cz = [];
    if (ma(u, 'mnozenie')) for (var k = 1; k <= 10; k++) for (var r = 0; r <= 10; r++) if (mnozenieOk(u, k, r)) cz.push([k, r]);
    var czTrudne = cz.filter(function (x) { return x[0] >= 2 && x[1] >= 2; }), czJeden = cz.filter(function (x) { return x[1] >= 1; });
    cz = czTrudne.length >= 5 ? czTrudne : czJeden.length >= 5 ? czJeden : cz;
    if (cz.length) warianty.push('czynnik');
    if (!warianty.length) { warianty = ['do10', 'do20', 'dziesiatka']; Zg = 20; }
    var out = [], juz = {}, kolejne = Util.tasuj(warianty);
    for (var proba = 0; out.length < n && proba < 400; proba++) {
      var w = kolejne[(out.length + Math.floor(proba / 40)) % kolejne.length], d, odp, klucz;
      if (w === 'czynnik') {
        var x = los(cz);                       // ☐ × k = c
        d = { wariant: w, k: x[0], c: x[0] * x[1] };
        odp = x[1]; klucz = 'c' + d.k + ':' + d.c;
        d.pytanie = 'Ile razy po ' + d.k + ' to ' + d.c + '?';
      } else {
        var cel, a;
        if (w === 'do10') { cel = 10; a = li(1, 9); }
        else if (w === 'do20') { cel = 20; a = li(1, 19); if (a === 10) continue; }
        else if (w === 'do100') { cel = 100; a = li(1, 99); if (J(a) === 0 && Util.random() < 0.6) continue; }
        else { a = li(11, Zg - 1); if (J(a) === 0) continue; cel = (D(a) + 1) * 10; if (cel > Zg || cel === 20 || cel === 100) continue; }
        d = { wariant: w, a: a, cel: cel };
        odp = cel - a; klucz = a + '>' + cel;
        d.pytanie = w === 'dziesiatka' ? 'Ile brakuje do pełnej dziesiątki?' : 'Ile brakuje do ' + cel + '?';
      }
      if (juz[klucz]) continue;
      juz[klucz] = true;
      out.push(zagadka('dopelnianie', d, [odp], klucz));
    }
    return out;
  }

  // ================================================================== 6. RODZINA DZIAŁAŃ

  // Wiersz działania: tokeny, w jednym z nich puste pole { p: nr }.
  function wiersz(tok, puste, nrPola) { return tok.map(function (x, i) { return i === puste ? { p: nrPola } : x; }); }

  function generujRodzine(u, n) {
    var warianty = [];
    var mn = [];
    if (ma(u, 'mnozenie')) for (var a = 2; a <= 10; a++) for (var b = a + 1; b <= 10; b++) if (mnozenieOk(u, a, b)) mn.push([a, b]);
    if (!mn.length && ma(u, 'mnozenie')) for (var a1 = 1; a1 <= 10; a1++) for (var b1 = a1 + 1; b1 <= 10; b1++) if (mnozenieOk(u, a1, b1)) mn.push([a1, b1]);
    if (mn.length) warianty.push('mn');
    var Zm = zakresMin(u), uu = u;
    if (Zm) warianty.push('dod');
    if (!warianty.length) { warianty = ['dod']; uu = ZAPAS; Zm = 20; }
    var bez = bezProgu(uu);
    var out = [], juz = {}, kolejne = Util.tasuj(warianty);
    for (var proba = 0; out.length < n && proba < 400; proba++) {
      var w = kolejne[out.length % kolejne.length], x, y, c;
      if (w === 'mn') { var p = los(mn); x = p[0]; y = p[1]; c = x * y; }
      else {
        c = li(Math.min(5, Zm), Zm); x = li(1, c - 1); y = c - x;
        if (x === y || Math.min(x, y) < 2 && Util.random() < 0.8) continue;
        if (bez && przekracza(x, y)) continue;
      }
      if (Util.random() < 0.5) { var t = x; x = y; y = t; }
      var klucz = w + ':' + Math.min(x, y) + ',' + Math.max(x, y);
      if (juz[klucz]) continue;
      juz[klucz] = true;
      var wiersze, odp = [];
      var dodaj = function (tok, puste) { var r = wiersz(tok, puste, odp.length); odp.push(tok[puste]); return r; };
      if (w === 'mn') {
        if (ma(u, 'dzielenie')) wiersze = [
          dodaj([x, RAZY, y, '=', c], los([0, 2, 4])),
          dodaj([y, RAZY, x, '=', c], los([0, 2, 4])),
          dodaj([c, DZ, x, '=', y], los([0, 2, 4])),
          dodaj([c, DZ, y, '=', x], los([0, 2, 4]))
        ];
        // bez wybranego dzielenia – działanie odwrotne jako „☐ × y = c”
        else wiersze = [
          dodaj([x, RAZY, y, '=', c], los([2, 4])),
          dodaj([y, RAZY, x, '=', c], los([2, 4])),
          dodaj([x, RAZY, y, '=', c], 0),
          dodaj([y, RAZY, x, '=', c], 0)
        ];
      } else {
        wiersze = [
          dodaj([x, '+', y, '=', c], los([0, 2, 4])),
          dodaj([y, '+', x, '=', c], los([0, 2, 4])),
          dodaj([c, MI, x, '=', y], los([0, 2, 4])),
          dodaj([c, MI, y, '=', x], los([0, 2, 4]))
        ];
      }
      out.push(zagadka('rodzina', { wariant: w, x: x, y: y, c: c, wiersze: wiersze, dziel: w === 'mn' && ma(u, 'dzielenie') }, odp, klucz));
    }
    return out;
  }

  // ------------------------------------------------------------------ generowanie bloku

  var GEN = { porownanie: generujPorownanie, piramida: generujPiramide, lancuch: generujLancuch, grupy: generujGrupy, dopelnianie: generujDopelnianie, rodzina: generujRodzine };

  // ust.zagadki – typ zagadek albo 'brak'. Zwraca listę (zwykle 5) zagadek wybranego typu.
  Z.generuj = function (ust, ile) {
    var typ = ust.zagadki;
    if (!typ || typ === 'brak' || !GEN[typ]) return [];
    ile = ile || Z.LICZBA;
    var lista = GEN[typ](ust, ile);
    // gdy przy bardzo wąskich ustawieniach brakuje różnych zagadek – dobieramy z zapasowych ustawień
    if (lista.length < ile) {
      var klucze = {};
      lista.forEach(function (t) { klucze[t.klucz] = true; });
      GEN[typ](ZAPAS, ile * 2).forEach(function (t) { if (lista.length < ile && !klucze[t.klucz]) { klucze[t.klucz] = true; lista.push(t); } });
    }
    return lista.slice(0, ile);
  };

  // ------------------------------------------------------------------ instrukcja nad blokiem

  Z.instrukcja = function (typ, lista) {
    var razy = (lista || []).some(function (t) { return t.razy; });
    return {
      porownanie: 'Porównaj obie strony. Policz, ile jest po lewej, a ile po prawej, i wybierz znak: < (mniej), > (więcej) albo = (tyle samo).',
      piramida: razy ? 'Każda liczba w piramidzie to wynik mnożenia dwóch liczb pod nią. Wpisz brakujące liczby.'
        : 'Każda cegiełka w piramidzie to suma dwóch cegiełek pod nią. Wpisz brakujące liczby.',
      lancuch: 'Idź po strzałkach od pierwszej liczby. Wykonaj działanie ze strzałki i wpisz wynik w kółko. Potem licz dalej.',
      grupy: 'Popatrz na obrazek i policz przedmioty. Działanie pod obrazkiem podpowiada, jak liczyć.',
      dopelnianie: 'Ile brakuje? Wpisz liczbę, która uzupełni działanie.',
      rodzina: 'W domku mieszkają trzy liczby. Ułóż z nich rodzinę działań: wpisz brakujące liczby. Z tych samych liczb zbudujesz działania w obie strony: dodawanie i odejmowanie (albo mnożenie i dzielenie) – jedno odwraca drugie.'
    }[typ] || '';
  };
  Z.instrukcjaMowa = function (typ, lista) {
    return Z.instrukcja(typ, lista)
      .replace('< (mniej), > (więcej) albo = (tyle samo)', 'mniejsze, większe albo równa się')
      .replace(/\s+/g, ' ');
  };

  // ------------------------------------------------------------------ karty w sesji (HTML)

  function el(tag, at, dz) { return Util.el(tag, at, dz); }
  function liczbaEl(v) { return el('span', { class: 'liczba-dz', text: String(v) }); }
  function poleEl(t, i, p, opis) {
    var inp = el('input', { class: 'odp zg-pole', type: 'text', inputmode: window.Keypad && Keypad.trybWpisu ? Keypad.trybWpisu() : 'none', maxlength: '3', autocomplete: 'off', 'aria-label': opis || ('pole ' + (p + 1) + ' w wyzwaniu ' + (i + 1)) });
    inp.dataset.nr = i;
    inp.dataset.pole = p;
    if (t.pola[p].w !== null) inp.value = t.pola[p].w;
    return inp;
  }
  function tokenyEl(t, i, tok) {
    var dz = el('div', { class: 'dzialanie-tekst zg-dzialanie' });
    tok.forEach(function (x) {
      if (x && typeof x === 'object') dz.appendChild(poleEl(t, i, x.p));
      else if (typeof x === 'number') dz.appendChild(liczbaEl(x));
      else dz.appendChild(el('span', { class: 'znak', text: x }));
    });
    return dz;
  }

  var KARTY = {
    porownanie: function (t, i, k) {
      var dz = el('div', { class: 'dzialanie-tekst zg-porownanie' }, [
        el('span', { class: 'zg-strona', text: t.lewa.txt }),
        el('span', { class: 'zg-znak-luka', text: '?' }),
        el('span', { class: 'zg-strona', text: t.prawa.txt })
      ]);
      k.appendChild(dz);
      var op = el('div', { class: 'opcje zg-znaki' });
      ['<', '=', '>'].forEach(function (z) {
        var b = el('button', { type: 'button', class: 'opcja opcja-znak', text: z, 'aria-label': z === '<' ? 'mniejsze' : z === '>' ? 'większe' : 'równe' });
        b.dataset.wartosc = z; b.dataset.pole = 0;
        op.appendChild(b);
      });
      k.appendChild(op);
    },
    piramida: function (t, i, k) {
      var p = el('div', { class: 'zg-piramida' + (t.razy ? ' zg-razy' : '') });
      t.komorki.forEach(function (w) {
        var rz = el('div', { class: 'zg-rzad' });
        w.forEach(function (c) {
          var cg = el('div', { class: 'zg-cegla' + (c.p != null ? '' : ' zg-dana') });
          if (c.p != null) cg.appendChild(poleEl(t, i, c.p, 'cegiełka w piramidzie, wyzwanie ' + (i + 1)));
          else cg.appendChild(liczbaEl(c.v));
          rz.appendChild(cg);
        });
        p.appendChild(rz);
      });
      k.appendChild(p);
    },
    lancuch: function (t, i, k) {
      var l = el('div', { class: 'zg-lancuch' });
      l.appendChild(el('div', { class: 'zg-wezel zg-start' }, [liczbaEl(t.start)]));
      t.kroki.forEach(function (s, j) {
        l.appendChild(el('div', { class: 'zg-strzalka' }, [el('span', { class: 'zg-op', text: s.znak + s.k }), el('span', { class: 'zg-grot', text: '⟶' })]));
        l.appendChild(el('div', { class: 'zg-wezel' }, [poleEl(t, i, j, 'kółko ' + (j + 1) + ' w łańcuszku, wyzwanie ' + (i + 1))]));
      });
      k.appendChild(l);
    },
    grupy: function (t, i, k) {
      var obr = el('div', { class: 'zg-obrazek' });
      obr.innerHTML = Z.obrazekSvg(t);
      k.appendChild(obr);
      k.appendChild(el('p', { class: 'zg-pytanie', text: t.pytanie }));
      k.appendChild(el('div', { class: 'odpowiedz-wiersz zg-odp' }, [
        el('span', { class: 'zg-pomoc', text: '(' + t.dzialanie + ')' }),
        el('span', { class: 'odpowiedz-etykieta', text: 'Odpowiedź:' }), poleEl(t, i, 0, 'odpowiedź do wyzwania ' + (i + 1))
      ]));
    },
    dopelnianie: function (t, i, k) {
      k.appendChild(el('p', { class: 'zg-pytanie', text: t.pytanie }));
      var tok = t.wariant === 'czynnik' ? [{ p: 0 }, RAZY, t.k, '=', t.c] : [t.a, '+', { p: 0 }, '=', t.cel];
      k.appendChild(tokenyEl(t, i, tok));
    },
    rodzina: function (t, i, k) {
      k.appendChild(el('div', { class: 'zg-domek' }, [
        el('div', { class: 'zg-dach' }, [liczbaEl(t.c)]),
        el('div', { class: 'zg-parter' }, [liczbaEl(t.x), liczbaEl(t.y)])
      ]));
      var w = el('div', { class: 'zg-wiersze' });
      t.wiersze.forEach(function (tok) { w.appendChild(tokenyEl(t, i, tok)); });
      k.appendChild(w);
    }
  };

  Z.karta = function (t, i) {
    if (t.duza && window.Duze) return window.Duze.karta(t, i);   // duża zagadka (big-puzzles.js)
    if (t.pisemne && window.Pisemne) return window.Pisemne.karta(t, i);   // działanie pisemne (pisemne.js)
    if (t.temat && window.Tematy) return window.Tematy.karta(t, i);   // tematy z klas 1–3: zegar, pieniądze (tematy.js)
    if (t.przestrzen && window.Przestrzen) return window.Przestrzen.karta(t, i);   // myślenie przestrzenne (przestrzen.js)
    var k = el('div', { class: 'zadanie zagadka zg-' + t.rodzaj });
    k.dataset.nr = i;
    k.appendChild(el('span', { class: 'nr', text: (i + 1) + '.' }));
    KARTY[t.rodzaj](t, i, k);
    k.appendChild(el('button', { type: 'button', class: 'btn-podp', text: '💡 Jak to policzyć?', title: 'Podpowiedź krok po kroku. Wyzwanie z podpowiedzią daje pół punktu.' }));
    return k;
  };

  // ------------------------------------------------------------------ obrazek (grupy) – własne SVG

  function ikona(rodzaj, x, y, cls, delay) {
    var P = window.PodpRysuj && PodpRysuj.pom, n1 = P ? P.n1 : function (v) { return Math.round(v * 10) / 10; };
    var g = '<g class="' + (cls || '') + '"' + (delay ? ' style="animation-delay:' + n1(delay) + 's"' : '') + '>';
    if (rodzaj === 'jablko') return P ? P.jablko(x, y, cls, delay) : '';
    if (rodzaj === 'gruszka') g += '<path d="M' + n1(x) + ' ' + n1(y - 11) + ' c5 0 5 6 4 8 c5 3 7 8 3 12 c-3 2 -11 2 -14 0 c-4 -4 -2 -9 3 -12 c-1 -2 -1 -8 4 -8z" fill="#c0ca33" stroke="#827717" stroke-width="1.5"/>' +
      '<path d="M' + n1(x) + ' ' + n1(y - 11) + ' q1 -4 3 -5" stroke="#6d4c2f" stroke-width="2" fill="none"/>';
    else if (rodzaj === 'cukierek') g += '<polygon points="' + n1(x - 11) + ',' + n1(y - 5) + ' ' + n1(x - 5) + ',' + n1(y) + ' ' + n1(x - 11) + ',' + n1(y + 5) + '" fill="#f06292"/>' +
      '<polygon points="' + n1(x + 11) + ',' + n1(y - 5) + ' ' + n1(x + 5) + ',' + n1(y) + ' ' + n1(x + 11) + ',' + n1(y + 5) + '" fill="#f06292"/>' +
      '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="6.5" fill="#ec407a" stroke="#ad1457" stroke-width="1.5"/>';
    else if (rodzaj === 'pilka') g += '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="10" fill="#42a5f5" stroke="#1565c0" stroke-width="1.5"/>' +
      '<path d="M' + n1(x - 10) + ' ' + n1(y) + ' h20 M' + n1(x) + ' ' + n1(y - 10) + ' q6 10 0 20" stroke="#fff" stroke-width="2" fill="none"/>';
    else {
      var pk = [];
      for (var i = 0; i < 10; i++) { var r = i % 2 ? 4.6 : 11, a = -Math.PI / 2 + i * Math.PI / 5; pk.push(n1(x + r * Math.cos(a)) + ',' + n1(y + r * Math.sin(a))); }
      g += '<polygon points="' + pk.join(' ') + '" fill="#ffca28" stroke="#c49000" stroke-width="1.5"/>';
    }
    return g + '</g>';
  }
  function krzyzyk(x, y) {
    return '<path d="M' + (x - 11) + ' ' + (y - 11) + ' L' + (x + 11) + ' ' + (y + 11) + ' M' + (x + 11) + ' ' + (y - 11) + ' L' + (x - 11) + ' ' + (y + 11) + '" stroke="#d83a3a" stroke-width="3.5" stroke-linecap="round"/>';
  }

  // Grupa liczona dziesiątkami: pełne pudełka po 10 (2 × 5) i luźne przedmioty w rzędach po 5.
  // Zwraca { svg, w, h } – lewy górny róg (x0, y0); skresl – ile ostatnich przedmiotów przekreślić.
  function grupaDziesiatkami(n, przedm, x0, y0, skresl) {
    var SP = 24, out = [], poz = [], y = y0;
    var pelne = D(n), luzne = J(n);
    for (var p = 0; p < pelne; p++) {
      out.push('<rect x="' + x0 + '" y="' + y + '" width="' + (5 * SP + 12) + '" height="' + (2 * SP + 10) + '" rx="8" fill="#fff7e6" stroke="#c49a6c" stroke-width="2.5"/>');
      for (var j = 0; j < 10; j++) poz.push([x0 + 6 + SP / 2 + (j % 5) * SP, y + 5 + SP / 2 + Math.floor(j / 5) * SP]);
      y += 2 * SP + 18;
    }
    for (var l = 0; l < luzne; l++) poz.push([x0 + 6 + SP / 2 + (l % 5) * SP, y + SP / 2 + Math.floor(l / 5) * SP]);
    if (luzne) y += Math.ceil(luzne / 5) * SP;
    poz.forEach(function (q, i) {
      out.push(ikona(przedm, q[0], q[1]));
      if (skresl && i >= poz.length - skresl) out.push(krzyzyk(q[0], q[1]));
    });
    return { svg: out.join(''), w: 5 * SP + 12, h: y - y0 };
  }

  // Scena obrazka: { o: dane zagadki grupy } → { svg, w, h }.
  function scenaObrazek(s) {
    var t = s.o, out = [], P = window.PodpRysuj && PodpRysuj.pom;
    if (t.wariant === 'mnozenie') {
      var SP = 24, wRz = Math.min(t.po, 5), rzJ = Math.ceil(t.po / 5);
      var GW = Math.max(118, wRz * SP + 40), GH = rzJ * SP + 34, kol = Math.min(t.ile, 5), poj = PRZEDMIOTY[t.przedmiot].poj;
      for (var i = 0; i < t.ile; i++) {
        var gx = 10 + (i % 5) * (GW + 14), gy = 10 + Math.floor(i / 5) * (GH + 20), cx = gx + GW / 2, cy = gy + GH / 2;
        if (poj === 'talerz') out.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (GW / 2) + '" ry="' + (GH / 2) + '" fill="#fff" stroke="#8fa0bf" stroke-width="2.5"/>' +
          '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (GW / 2 - 12) + '" ry="' + (GH / 2 - 9) + '" fill="none" stroke="#d5dcea" stroke-width="2"/>');
        else out.push('<rect x="' + gx + '" y="' + gy + '" width="' + GW + '" height="' + GH + '" rx="10" fill="#fff7e6" stroke="#c49a6c" stroke-width="2.5"/>');
        if (s.zazn) out.push('<rect x="' + (gx - 4) + '" y="' + (gy - 4) + '" width="' + (GW + 8) + '" height="' + (GH + 8) + '" rx="14" fill="none" stroke="#e0a800" stroke-width="3" stroke-dasharray="7 5"/>');
        for (var j = 0; j < t.po; j++) out.push(ikona(t.przedmiot, cx - (wRz - 1) * SP / 2 + (j % 5) * SP, cy - (rzJ - 1) * SP / 2 + Math.floor(j / 5) * SP));
      }
      return { svg: out.join(''), w: 20 + kol * (GW + 14) - 14, h: 20 + Math.ceil(t.ile / 5) * (GH + 20) - 20 };
    }
    if (t.wariant === 'dodawanie') {
      var A = grupaDziesiatkami(t.a, t.przedmiot, 26, 26), B = grupaDziesiatkami(t.b, t.przedmiot, 26 + A.w + 70, 26);
      var H = Math.max(A.h, B.h) + 40;
      out.push('<rect x="10" y="10" width="' + (A.w + 32) + '" height="' + H + '" rx="18" fill="none" stroke="#2b59c3" stroke-width="3" stroke-dasharray="10 6"/>');
      out.push('<rect x="' + (10 + A.w + 70) + '" y="10" width="' + (B.w + 32) + '" height="' + H + '" rx="18" fill="none" stroke="#ef7d17" stroke-width="3" stroke-dasharray="10 6"/>');
      return { svg: out.join('') + A.svg + B.svg, w: A.w + B.w + 70 + 52, h: H + 20 };
    }
    var C = grupaDziesiatkami(t.a, t.przedmiot, 16, 16, t.b);
    return { svg: C.svg, w: C.w + 32, h: C.h + 32 };
  }

  Z.obrazekSvg = function (t) {
    var sc = scenaObrazek({ o: t });
    return '<svg class="zg-svg" width="' + Math.round(sc.w * 1.35) + '" height="' + Math.round(sc.h * 1.35) + '" viewBox="0 0 ' + Math.round(sc.w) + ' ' + Math.round(sc.h) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + t.pytanie + '">' + sc.svg + '</svg>';
  };

  // ------------------------------------------------------------------ sceny do podpowiedzi

  function sceny() {
    var R = window.PodpRysuj;
    if (!R || !R.dodaj) return;
    var P = R.pom, tekst = P.tekst, pyt = P.pytajnik, KOL = P.KOL, JASNY = P.JASNY, TUSZ = P.TUSZ;

    R.dodaj('zg-obrazek', scenaObrazek);

    // Waga z dwiema stronami porównania.
    R.dodaj('zg-waga', function (s) {
      var out = [], W = 760;
      out.push('<polygon points="380,250 350,300 410,300" fill="#8fa0bf"/><line x1="380" y1="110" x2="380" y2="252" stroke="#8fa0bf" stroke-width="8"/>');
      out.push('<line x1="130" y1="110" x2="630" y2="110" stroke="' + TUSZ + '" stroke-width="7" stroke-linecap="round"/>');
      [[130, s.lewa, s.pytL, 'a'], [630, s.prawa, s.pytP, 'b']].forEach(function (q) {
        var x = q[0];
        out.push('<line x1="' + x + '" y1="110" x2="' + (x - 70) + '" y2="200" stroke="#aab4c5" stroke-width="3"/><line x1="' + x + '" y1="110" x2="' + (x + 70) + '" y2="200" stroke="#aab4c5" stroke-width="3"/>');
        out.push('<path d="M' + (x - 95) + ' 200 Q' + x + ' 250 ' + (x + 95) + ' 200 Z" fill="' + JASNY[q[3]] + '" stroke="' + KOL[q[3]] + '" stroke-width="3"/>');
        out.push(tekst(x, 70, q[1], { size: 44, waga: 700, fill: KOL[q[3]] }));
        if (q[2]) out.push(pyt(x, 222, 18, 'pr-pojaw'));
      });
      return { svg: out.join(''), w: W, h: 310 };
    });

    // Krokodyl: paszcza otwarta do większej liczby (bez liczb z zagadki).
    R.dodaj('zg-krokodyl', function () {
      var out = [];
      out.push('<rect x="20" y="60" width="200" height="90" rx="16" fill="' + JASNY.a + '" stroke="' + KOL.a + '" stroke-width="3"/>');
      out.push(tekst(120, 118, 'mniejsza', { size: 34, waga: 700, fill: KOL.a }));
      out.push('<rect x="560" y="30" width="260" height="150" rx="16" fill="' + JASNY.b + '" stroke="' + KOL.b + '" stroke-width="3"/>');
      out.push(tekst(690, 120, 'WIĘKSZA', { size: 44, waga: 700, fill: KOL.b }));
      // głowa krokodyla, paszcza otwarta w prawo
      out.push('<g class="pr-pop"><path d="M300 105 L520 40 L520 62 L330 105 L520 148 L520 170 Z" fill="#5cb85c" stroke="#2e7d32" stroke-width="4" stroke-linejoin="round"/>' +
        '<circle cx="330" cy="88" r="9" fill="#fff" stroke="#2e7d32" stroke-width="2"/><circle cx="332" cy="88" r="4" fill="' + TUSZ + '"/>' +
        '<path d="M380 82 l10 12 l10 -16 l10 14 l10 -18 l10 15 l10 -19 l10 16 l10 -21 l10 17 l10 -23 l10 18 l10 -25 l10 20" fill="none" stroke="#fff" stroke-width="3"/>' +
        '<path d="M380 128 l10 -12 l10 16 l10 -14 l10 18 l10 -15 l10 19 l10 -16 l10 21 l10 -17 l10 23 l10 -18 l10 25 l10 -20" fill="none" stroke="#fff" stroke-width="3"/></g>');
      out.push(tekst(420, 215, 'mniejsza  <  WIĘKSZA', { size: 32, waga: 700 }));
      return { svg: out.join(''), w: 840, h: 235 };
    });

    // Piramida: { rzedy: [[{ t, zazn, pyt }]] } od góry.
    R.dodaj('zg-piramida', function (s) {
      var CW = 104, CH = 62, out = [], n = s.rzedy[s.rzedy.length - 1].length, W = n * CW + 40;
      s.rzedy.forEach(function (rz, r) {
        var x0 = (W - rz.length * CW) / 2, y = 14 + r * (CH + 6);
        rz.forEach(function (c, i) {
          var x = x0 + i * CW, kol = c.zazn ? '#fff4c2' : c.pyt ? '#fff' : '#eceff3';
          out.push('<rect x="' + (x + 3) + '" y="' + y + '" width="' + (CW - 6) + '" height="' + CH + '" rx="8" fill="' + kol + '" stroke="' + (c.zazn ? KOL.y : c.pyt ? '#8a94a6' : '#aeb6c2') + '" stroke-width="' + (c.zazn ? 4 : 2.5) + '"' + (c.pyt && !c.zazn ? ' stroke-dasharray="7 5"' : '') + '/>');
          if (c.pyt) out.push(pyt(x + CW / 2, y + CH / 2, 18));
          else out.push(tekst(x + CW / 2, y + CH / 2 + 12, String(c.t), { size: 34, waga: 700 }));
        });
      });
      return { svg: out.join(''), w: W, h: 28 + s.rzedy.length * (CH + 6) };
    });

    // Łańcuszek: { start, kroki: [{ et }], wezly: [{ t | pyt, zazn }] }.
    R.dodaj('zg-lancuch', function (s) {
      var out = [], R0 = 38, ODS = 200, n = s.wezly.length + 1, W = 60 + (n - 1) * ODS + 2 * R0;
      function wezel(x, c) {
        out.push('<circle cx="' + x + '" cy="80" r="' + R0 + '" fill="' + (c.zazn ? '#fff4c2' : '#fff') + '" stroke="' + (c.zazn ? KOL.y : KOL.a) + '" stroke-width="' + (c.zazn ? 4 : 3) + '"' + (c.pyt && !c.zazn ? ' stroke-dasharray="7 5"' : '') + '/>');
        if (c.pyt) out.push(pyt(x, 80, 17));
        else out.push(tekst(x, 92, String(c.t), { size: 34, waga: 700 }));
      }
      var x = 30 + R0;
      wezel(x, { t: s.start });
      s.kroki.forEach(function (k, i) {
        var x2 = x + ODS;
        out.push('<line x1="' + (x + R0 + 6) + '" y1="80" x2="' + (x2 - R0 - 10) + '" y2="80" stroke="' + (k.zazn ? KOL.b : TUSZ) + '" stroke-width="4"/>');
        out.push(P.grot(x2 - R0 - 4, 80, 0, k.zazn ? KOL.b : TUSZ));
        out.push(tekst((x + x2) / 2, 60, k.et, { size: 30, waga: 700, fill: KOL.b }));
        wezel(x2, s.wezly[i]);
        x = x2;
      });
      return { svg: out.join(''), w: W, h: 140 };
    });

    // Domek rodziny działań: { c, x, y }.
    R.dodaj('zg-domek', function (s) {
      var out = [];
      out.push('<polygon points="200,14 370,110 30,110" fill="#ffe0b2" stroke="#d84315" stroke-width="4" stroke-linejoin="round"/>');
      out.push('<rect x="50" y="110" width="300" height="110" fill="#e3f2fd" stroke="#1565c0" stroke-width="4"/><line x1="200" y1="110" x2="200" y2="220" stroke="#1565c0" stroke-width="3"/>');
      out.push(tekst(200, 92, String(s.c), { size: 42, waga: 700, fill: '#bf360c' }));
      out.push(tekst(125, 180, String(s.x), { size: 42, waga: 700, fill: KOL.a }));
      out.push(tekst(275, 180, String(s.y), { size: 42, waga: 700, fill: KOL.a }));
      if (s.podpisy) {
        out.push(tekst(470, 74, '← całość', { size: 26, fill: '#bf360c', anchor: 'start', cls: 'pr-pojaw' }));
        out.push(tekst(380, 180, '← części', { size: 26, fill: KOL.a, anchor: 'start', cls: 'pr-pojaw' }));
      }
      return { svg: out.join(''), w: 560, h: 236 };
    });
  }
  sceny();

  // ------------------------------------------------------------------ podpowiedzi

  function krok(tekst, rys, zapis, mowa) { return { tekst: tekst, rys: rys || null, zapis: zapis ? zapis.slice() : [], mowa: mowa }; }

  // Wybór metody z etapu 2 dla zagadki (rotacja: najrzadziej użyta w sesji, przy remisie preferowana / pierwsza).
  function metodaEtapu2(s, nr, typ, a, b, preferowana, dodatkowa) {
    var t = s.zadania[nr], kand = Podpowiedzi.pasujace(typ, a, b);
    if (dodatkowa && kand.indexOf(dodatkowa) < 0) kand.unshift(dodatkowa);
    if (preferowana) kand.sort(function (p, q) { return (q.id === preferowana) - (p.id === preferowana); });
    if (t.metoda && kand.some(function (m) { return m.id === t.metoda; })) return Podpowiedzi.metoda(t.metoda);
    var licz = {};
    s.zadania.forEach(function (z, i) { if (i !== nr && z.metoda) licz[z.metoda] = (licz[z.metoda] || 0) + 1; });
    var wybor = kand[0], min = Infinity;
    kand.forEach(function (m) { var n = licz[m.id] || 0; if (n < min) { min = n; wybor = m; } });
    t.metoda = wybor ? wybor.id : null;
    return wybor;
  }

  function zapisPorownania(t) { return t.lewa.txt + ' ? ' + t.prawa.txt; }

  // Wskazówka, gdy obie strony mają wspólną liczbę (3 × 4 i 3 × 5) – bez podawania znaku.
  function wskazowkaPorownania(L, P) {
    if (L.liczba || P.liczba || L.typ !== P.typ) return null;
    var wsp = null, l2, p2;
    if (L.typ === 'mnozenie' && !(L.a && L.b && P.a && P.b) || L.typ === 'dzielenie' && !(L.a && P.a)) return null;   // z zerem ten sposób nie działa
    if (L.typ === 'dzielenie') {
      if (L.b === P.b) return 'Po obu stronach dzielimy przez tę samą liczbę ' + L.b + '. Wystarczy porównać ' + L.a + ' i ' + P.a + '.';
      if (L.a === P.a) return 'Po obu stronach dzielimy tę samą liczbę ' + L.a + '. Im na więcej części dzielisz, tym mniejsza każda część: porównaj ' + L.b + ' i ' + P.b + '.';
      return null;
    }
    if (L.typ === 'odejmowanie') {
      if (L.a === P.a) return 'Po obu stronach odejmujemy od tej samej liczby ' + L.a + '. Im więcej zabierzesz, tym mniej zostanie: porównaj ' + L.b + ' i ' + P.b + '.';
      if (L.b === P.b) return 'Po obu stronach zabieramy tyle samo (' + L.b + '). Wystarczy porównać ' + L.a + ' i ' + P.a + '.';
      return null;
    }
    [[L.a, L.b], [L.b, L.a]].forEach(function (x) { [[P.a, P.b], [P.b, P.a]].forEach(function (y) { if (!wsp && x[0] === y[0]) { wsp = x[0]; l2 = x[1]; p2 = y[1]; } }); });
    if (wsp === null || l2 === p2) return null;
    var op = L.typ === 'mnozenie' ? RAZY : '+';
    return 'Obie strony mają ' + op + ' ' + wsp + '. Wystarczy porównać drugie liczby: ' + l2 + ' i ' + p2 + '.';
  }

  var PODP = {
    porownanie: function (s, nr, t) {
      var L = t.lewa, P = t.prawa, k = [], z = [];
      var waga = function (pl, pp) { return { typ: 'zg-waga', lewa: L.txt, prawa: P.txt, pytL: pl, pytP: pp }; };
      k.push(krok('Porównujemy dwie strony – jak na wadze. Najpierw policz każdą stronę osobno.', waga(false, false)));
      if (!L.liczba) { z.push(L.txt + ' = ?'); k.push(krok('Policz lewą stronę: ' + L.txt + '. Zapamiętaj wynik.', waga(true, false), z)); }
      if (!P.liczba) { z.push(P.txt + ' = ?'); k.push(krok('Policz prawą stronę: ' + P.txt + '.', waga(!L.liczba, true), z)); }
      var w = wskazowkaPorownania(L, P);
      if (w) k.push(krok('Sprytny sposób: ' + w, waga(!L.liczba, !P.liczba), z));
      k.push(krok('Teraz porównaj wyniki. Krokodyl otwiera paszczę do większej liczby. Jeśli obie strony są równe, wybierz znak =.', { typ: 'zg-krokodyl' }, z.concat(['Wybierz znak: <, > albo =']),
        'Teraz porównaj wyniki. Krokodyl otwiera paszczę do większej liczby. Jeśli obie strony są równe, wybierz znak równa się.'));
      return { metoda: { id: 'zg-porownanie', nazwa: 'Policz obie strony i porównaj' }, kroki: k, zadanie: zapisPorownania(t), wynikTekst: t.lewa.txt + ' ' + t.pola[0].odp + ' ' + t.prawa.txt, znane: [] };
    },
    piramida: function (s, nr, t) {
      var znane = {}, wart = {};
      t.komorki.forEach(function (w) { w.forEach(function (c) { wart[c.r + ',' + c.i] = c.v; if (c.p == null) znane[c.r + ',' + c.i] = true; }); });
      var op = t.razy ? 'iloczyn' : 'suma';
      function scena(zazn, zn) {
        return { typ: 'zg-piramida', rzedy: t.komorki.map(function (w) { return w.map(function (c) { var key = c.r + ',' + c.i; return { t: c.v, pyt: !zn[key], zazn: zazn.indexOf(key) >= 0 }; }); }) };
      }
      function klucze(kr) { return [kr.cel.join(','), kr.z[0].join(','), kr.z[1].join(',')]; }
      function rownanie(kr, zn) {
        var v = function (k) { return zn[k.join(',')] ? String(wart[k.join(',')]) : '?'; };
        if (kr.op === MI) return v(kr.z[0]) + ' ' + MI + ' ' + v(kr.z[1]) + ' = ?';
        if (kr.op === ':') return '? ' + RAZY + ' ' + v(kr.z[1]) + ' = ' + v(kr.z[0]);
        return v(kr.z[0]) + ' ' + kr.op + ' ' + v(kr.z[1]) + ' = ?';
      }
      var k = [], kr = t.kroki, zn = Util.kopia(znane);
      var regula = t.razy ? 'Liczba w cegiełce to wynik mnożenia dwóch liczb pod nią.' : 'Każda cegiełka to suma dwóch cegiełek pod nią: dolne razem dają tę na górze.';
      k.push(krok(regula + ' Szukamy pustej cegiełki, przy której znamy dwie inne z jej „trójkąta”.', scena(klucze(kr[0]), zn)));
      var p = kr[0], tx;
      if (p.op === MI) tx = 'Zaznaczona cegiełka na górze to ' + wart[p.z[0].join(',')] + ', a jedna pod nią to ' + wart[p.z[1].join(',')] + '. Brakuje drugiej części – znajdziesz ją odejmowaniem.';
      else if (p.op === ':') tx = 'Górna liczba to ' + wart[p.z[0].join(',')] + ', a jedna z dolnych to ' + wart[p.z[1].join(',')] + '. Jaka liczba pomnożona przez ' + wart[p.z[1].join(',')] + ' da ' + wart[p.z[0].join(',')] + '?';
      else if (p.op === RAZY) tx = 'Pod pustą cegiełką są ' + wart[p.z[0].join(',')] + ' i ' + wart[p.z[1].join(',')] + '. Pomnóż je.';
      else tx = 'Pod pustą cegiełką są ' + wart[p.z[0].join(',')] + ' i ' + wart[p.z[1].join(',')] + '. Dodaj je.';
      var z = [rownanie(p, zn)];
      k.push(krok(tx, scena(klucze(p), zn), z));
      if (kr.length > 1) {
        var q = kr[1];
        // liczba z poprzedniego kroku jest jeszcze nieznana – w zapisie zostaje „?”
        z.push(rownanie(q, znane));
        k.push(krok('Wpisz wynik w cegiełkę. Teraz możesz policzyć następną (zaznaczoną). Licz tak samo, aż wszystkie cegiełki będą pełne. ' + (t.razy ? '' : 'Pamiętaj: górna = dolna + dolna, a brakującą dolną znajdziesz odejmowaniem.'), scena(klucze(q), znane), z));
      }
      return { metoda: { id: 'zg-piramida', nazwa: t.razy ? 'Piramida: mnożymy sąsiadów' : 'Piramida: sąsiedzi razem dają cegiełkę wyżej' }, kroki: k, zadanie: 'Piramida liczbowa', wynikTekst: t.pola.map(function (x) { return x.odp; }).join(', '), znane: Object.keys(znane).map(function (key) { return wart[key]; }) };
    },
    lancuch: function (s, nr, t) {
      function scena(zazn) {
        return { typ: 'zg-lancuch', start: t.start, kroki: t.kroki.map(function (x, i) { return { et: x.znak + x.k, zazn: i === zazn }; }), wezly: t.kroki.map(function (x, i) { return { pyt: true, zazn: i === zazn }; }) };
      }
      var k = [], z = [], p0 = t.kroki[0];
      k.push(krok('Zaczynamy od liczby ' + t.start + ' i idziemy po strzałkach w prawo. Nad każdą strzałką jest działanie.', scena(-1)));
      z.push(t.start + ' ' + p0.znak + ' ' + p0.k + ' = ?');
      k.push(krok('Pierwsza strzałka mówi: ' + p0.znak + ' ' + p0.k + '. Policz ' + t.start + ' ' + p0.znak + ' ' + p0.k + ' i wpisz wynik w pierwsze kółko.', scena(0), z));
      if (t.kroki.length > 1) {
        t.kroki.slice(1).forEach(function (x) { z.push('? ' + x.znak + ' ' + x.k + ' = ?'); });
        k.push(krok('Wynik z kółka to początek następnej strzałki: ' + t.kroki.slice(1).map(function (x) { return x.znak + ' ' + x.k; }).join(', potem ') + '. Licz tak, aż dojdziesz do końca.', scena(1), z));
      }
      return { metoda: { id: 'zg-lancuch', nazwa: 'Krok po kroku po strzałkach' }, kroki: k, zadanie: t.start + ' ' + t.kroki.map(function (x) { return '→ ' + x.znak + x.k + ' → ?'; }).join(' '), wynikTekst: t.pola.map(function (x) { return x.odp; }).join(', '), znane: [t.start].concat(t.kroki.map(function (x) { return x.k; })) };
    },
    grupy: function (s, nr, t) {
      var f = PRZEDMIOTY[t.przedmiot].f, k = [], m, typ, a, b;
      if (t.wariant === 'mnozenie') {
        var pj = POJEMNIKI[PRZEDMIOTY[t.przedmiot].poj];
        k.push(krok('Policz grupy: ' + il(t.ile, pj) + '. W każdej grupie jest tyle samo: ' + il(t.po, f) + '. To ' + t.ile + ' razy po ' + t.po + ', czyli ' + t.ile + ' ' + RAZY + ' ' + t.po + '.', { typ: 'zg-obrazek', o: t, zazn: true }, [t.dzialanie]));
        typ = 'mnozenie'; a = t.ile; b = t.po;
        m = metodaEtapu2(s, nr, typ, a, b, 'mn-grupy');
      } else if (t.wariant === 'dodawanie') {
        k.push(krok('W pierwszej grupie jest ' + il(t.a, f) + ', a w drugiej ' + il(t.b, f) + '. Pełne pudełko to 10. Razem to ' + t.a + ' + ' + t.b + '.', { typ: 'zg-obrazek', o: t }, [t.dzialanie]));
        typ = 'dodawanie'; a = t.a; b = t.b;
        m = metodaEtapu2(s, nr, typ, a, b);
      } else {
        k.push(krok('Wszystkich było ' + il(t.a, f) + ' (pełne pudełko to 10). Przekreślonych jest ' + t.b + '. Zostało ' + t.a + ' ' + MI + ' ' + t.b + '.', { typ: 'zg-obrazek', o: t }, [t.dzialanie]));
        typ = 'odejmowanie'; a = t.a; b = t.b;
        m = metodaEtapu2(s, nr, typ, a, b);
      }
      if (m) k = k.concat(m.kroki(a, b));
      return { metoda: { id: 'zg-grupy', nazwa: 'Obrazek i działanie' + (m ? ': ' + m.nazwa.toLowerCase() : '') }, kroki: k, zadanie: t.dzialanie, wynikTekst: String(t.pola[0].odp), znane: t.wariant === 'mnozenie' ? [t.ile, t.po] : [t.a, t.b] };
    },
    dopelnianie: function (s, nr, t) {
      var k = [], m;
      if (t.wariant === 'czynnik') {
        k.push(krok('Szukamy, ile razy trzeba wziąć po ' + t.k + ', żeby było ' + t.c + '.', null, ['? ' + RAZY + ' ' + t.k + ' = ' + t.c]));
        m = metodaEtapu2(s, nr, 'czynnik', t.k, t.c);
        if (m) k = k.concat(m.kroki(t.k, t.c));
        else k.push(krok('Sprawdzaj po kolei: 0 ' + RAZY + ' ' + t.k + ', 1 ' + RAZY + ' ' + t.k + ', 2 ' + RAZY + ' ' + t.k + '… Przy której liczbie wychodzi ' + t.c + '?', null, ['? ' + RAZY + ' ' + t.k + ' = ' + t.c]));
        return { metoda: { id: 'zg-dopelnianie', nazwa: 'Ile razy po ' + t.k + '?' + (m ? ' – ' + m.nazwa.toLowerCase() : '') }, kroki: k, zadanie: '? ' + RAZY + ' ' + t.k + ' = ' + t.c, wynikTekst: t.pola[0].odp + ' ' + RAZY + ' ' + t.k + ' = ' + t.c, znane: [t.k, t.c] };
      }
      k.push(krok('Całość to ' + t.cel + '. Jedna część to ' + t.a + '. Brakującą część znajdziesz odejmowaniem: ' + t.cel + ' ' + MI + ' ' + t.a + '.',
        { typ: 'tasma', calosc: { v: t.cel, et: String(t.cel) }, czesci: [{ v: t.a, et: String(t.a), kolor: 'b' }, { v: t.cel - t.a, et: '?', pyt: true, nowy: true }] },
        [t.a + ' + ? = ' + t.cel, t.cel + ' ' + MI + ' ' + t.a + ' = ?']));
      // liczenie w górę (dopełnianie) pasuje tu zawsze, gdy są co najmniej 2 skoki (46 → 50 → 100)
      var wGore = J(t.a) !== 0 && (D(t.a) + 1) * 10 < t.cel ? Podpowiedzi.metoda('odj-dopelnianie') : null;
      m = metodaEtapu2(s, nr, 'odejmowanie', t.cel, t.a, 'odj-dopelnianie', wGore);
      if (m) k = k.concat(m.kroki(t.cel, t.a));
      return { metoda: { id: 'zg-dopelnianie', nazwa: 'Ile brakuje?' + (m ? ' – ' + m.nazwa.toLowerCase() : '') }, kroki: k, zadanie: t.a + ' + ? = ' + t.cel, wynikTekst: t.a + ' + ' + t.pola[0].odp + ' = ' + t.cel, znane: [t.a, t.cel] };
    },
    rodzina: function (s, nr, t) {
      var k = [], x = t.x, y = t.y, c = t.c, dom = function (p) { return { typ: 'zg-domek', c: c, x: x, y: y, podpisy: p }; };
      k.push(krok('W domku mieszkają trzy liczby: ' + c + ' na dachu, ' + x + ' i ' + y + ' na dole. Liczba na dachu to całość, liczby na dole to jej części.', dom(true)));
      if (t.wariant === 'mn') {
        k.push(krok(x + ' razy po ' + y + ' to całość. Gdy zamienisz kolejność, wynik się nie zmieni.', dom(false), [x + ' ' + RAZY + ' ' + y + ' = ?', y + ' ' + RAZY + ' ' + x + ' = ?']));
        if (t.dziel) k.push(krok('Dzielenie odwraca mnożenie: gdy całość ' + c + ' podzielisz na ' + x + ' równe części, w każdej będzie ' + y + '. To ta druga liczba z domku!', dom(false),
          [x + ' ' + RAZY + ' ' + y + ' = ?', y + ' ' + RAZY + ' ' + x + ' = ?', c + ' ' + DZ + ' ' + x + ' = ?', c + ' ' + DZ + ' ' + y + ' = ?']));
        else k.push(krok('Działanie ? ' + RAZY + ' ' + y + ' = ' + c + ' pyta: ile razy po ' + y + ' daje ' + c + '? Ta liczba też mieszka w domku!', dom(false),
          [x + ' ' + RAZY + ' ' + y + ' = ?', y + ' ' + RAZY + ' ' + x + ' = ?', '? ' + RAZY + ' ' + y + ' = ' + c, '? ' + RAZY + ' ' + x + ' = ' + c]));
      } else {
        k.push(krok('Części razem dają całość. Zamiana kolejności nie zmienia wyniku.', dom(false), [x + ' + ' + y + ' = ?', y + ' + ' + x + ' = ?']));
        k.push(krok('Gdy od całości zabierzesz jedną część, zostaje druga część.', dom(false), [x + ' + ' + y + ' = ?', y + ' + ' + x + ' = ?', c + ' ' + MI + ' ' + x + ' = ?', c + ' ' + MI + ' ' + y + ' = ?']));
      }
      k.push(krok('Popatrz na każde działanie w wyzwaniu: której liczby z domku w nim brakuje? Wpisz ją.', dom(false), k[k.length - 1].zapis));
      return { metoda: { id: 'zg-rodzina', nazwa: t.wariant === 'mn' ? (t.dziel ? 'Rodzina mnożenia i dzielenia' : 'Rodzina mnożenia: całość i części') : 'Rodzina dodawania i odejmowania' }, kroki: k, zadanie: 'Rodzina liczb ' + x + ', ' + y + ', ' + c, wynikTekst: t.pola.map(function (p) { return p.odp; }).join(', '), znane: [x, y, c] };
    }
  };

  Z.podpowiedz = function (s, nr) {
    if (s.zadania[nr].duza && window.Duze) return window.Duze.podpowiedz(s, nr);
    if (s.zadania[nr].pisemne && window.Pisemne) return window.Pisemne.podpowiedz(s, nr);
    if (s.zadania[nr].temat && window.Tematy) return window.Tematy.podpowiedz(s, nr);
    if (s.zadania[nr].przestrzen && window.Przestrzen) return window.Przestrzen.podpowiedz(s, nr);
    var t = s.zadania[nr], h = PODP[t.rodzaj](s, nr, t);
    h.zagadka = true;
    h.rodzaj = t.rodzaj;
    h.odpowiedzi = t.pola.map(function (p) { return p.odp; });
    h.metoda.krotko = h.metoda.krotko || Z.KROTKO[t.rodzaj];
    return h;
  };

  // ------------------------------------------------------------------ galeria

  Z.KROTKO = {
    porownanie: 'Liczymy obie strony i krokodyl otwiera paszczę do większej.',
    piramida: 'Dwie sąsiednie cegiełki razem dają cegiełkę nad nimi.',
    lancuch: 'Idziemy po strzałkach i liczymy krok po kroku.',
    grupy: 'Liczymy grupy na obrazku i układamy działanie.',
    dopelnianie: 'Ile brakuje do całości? Szukamy odejmowaniem.',
    rodzina: 'Trzy liczby z domku dają cztery działania.'
  };
  Z.SYMBOL = { porownanie: '3 × 4 ? 2 × 6', piramida: '🔺', lancuch: '5 → +3 → ?', grupy: '🍎🍎🍎', dopelnianie: '7 + ? = 10', rodzina: '3, 4, 12' };

  Z.USTAWIENIA_PRZYKLADU = {
    dzialania: ['dodawanie', 'odejmowanie', 'mnozenie'],
    dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 20, przekroczenie: true },
    mnozenie: { kolumny: [2, 3, 4, 5] }, poziom: 2, liczba: 10
  };

  // Galeria: zagadka danego typu na losowych liczbach (bez punktów), z przyciskiem „Inne liczby”.
  Z.przyklad = function (typ) {
    var u = Util.kopia(Z.USTAWIENIA_PRZYKLADU);
    u.zagadki = typ;
    var t = Z.generuj(u, 1)[0];
    var s = { zadania: [t] };
    var h = Z.podpowiedz(s, 0);
    h.inne = function () { return Z.przyklad(typ); };
    return h;
  };

  // Wnętrze modułu dla dużych zagadek (big-puzzles.js) – te same zasady liczb, karty i podpowiedzi.
  Z.wew = {
    RAZY: RAZY, MI: MI, DZ: DZ, ZAPAS: ZAPAS, dzielenieOk: dzielenieOk, dzielniki: dzielniki, ma: ma, li: li, los: los, D: D, J: J,
    zakresDO: zakresDO, zakresMin: zakresMin, bezProgu: bezProgu, przekracza: przekracza,
    mnozenieOk: mnozenieOk, dodOk: dodOk, odjOk: odjOk,
    zagadka: zagadka, strona: strona, znakPorownania: znakPorownania,
    wartosciPiramidy: wartosciPiramidy, rozwiazPiramide: rozwiazPiramide, wszystkieKomorki: wszystkieKomorki,
    dolPiramidyRazy: dolPiramidyRazy, lancuchDlugosci: lancuchDlugosci,
    generujPorownanie: generujPorownanie, generujRodzine: generujRodzine,
    KARTY: KARTY, PODP: PODP, poleEl: poleEl, tokenyEl: tokenyEl, liczbaEl: liczbaEl, krok: krok
  };

  window.Zagadki = Z;
})();
