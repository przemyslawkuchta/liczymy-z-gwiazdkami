/* odmiana.js – odmiana polskich rzeczowników przy liczbach i liczebniki słownie
   (PROMPT.md, rozdz. 13 i 14).

   Odmiana.forma(n)        → 1 | 2 | 5: która forma rzeczownika pasuje do liczby
                              (1 jabłko, 2–4 jabłka, 5+ jabłek; 12–14 jak 5; 22–24 jak 2)
   Odmiana.odm(n, f1, f2, f5) → właściwa forma spośród trzech
   Odmiana.liczebnik(n, rodzaj, przypadek) → liczba słownie, do czytania na głos:
       rodzaj: 'm' (męski nieżywotny: zeszyt), 'mz' (męski żywotny: pies), 'f' (żeński), 'n' (nijaki)
       przypadek: 'm' (mianownik: jest 2 kredki), 'b' (biernik: mam 1 kredkę), 'd' (dopełniacz: z 2 klocków)
   Odmiana.fraza(n, wpis, przypadek, mowa) → „12 naklejek” (albo słownie: „dwanaście naklejek”)
     wpis słownika: { f: [m1, m2, m5], r: rodzaj, b: biernik l.poj., d: dopełniacz l.poj., s: skrót (zł, cm…) }

   Liczby męskoosobowe (dwóch chłopców, dwaj chłopcy) celowo nie są obsługiwane – szablony liczą
   osoby słowem „osoba” (1 osoba, 2 osoby, 5 osób), które odmienia się regularnie. */
(function () {
  'use strict';

  var O = {};

  O.forma = function (n) {
    n = Math.abs(n);
    if (n === 1) return 1;
    var d = n % 10, s = n % 100;
    if (d >= 2 && d <= 4 && !(s >= 12 && s <= 14)) return 2;
    return 5;
  };

  O.odm = function (n, f1, f2, f5) {
    var f = O.forma(n);
    return f === 1 ? f1 : f === 2 ? f2 : f5;
  };

  // ------------------------------------------------------------------ liczebniki słownie

  var JED = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć'];
  var NAST = ['dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście'];
  var DZIES = ['', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści', 'pięćdziesiąt', 'sześćdziesiąt', 'siedemdziesiąt', 'osiemdziesiąt', 'dziewięćdziesiąt'];
  var SETKI = ['', 'sto', 'dwieście', 'trzysta', 'czterysta', 'pięćset', 'sześćset', 'siedemset', 'osiemset', 'dziewięćset'];

  var JED_D = ['zera', 'jednego', 'dwóch', 'trzech', 'czterech', 'pięciu', 'sześciu', 'siedmiu', 'ośmiu', 'dziewięciu'];
  var NAST_D = ['dziesięciu', 'jedenastu', 'dwunastu', 'trzynastu', 'czternastu', 'piętnastu', 'szesnastu', 'siedemnastu', 'osiemnastu', 'dziewiętnastu'];
  var DZIES_D = ['', '', 'dwudziestu', 'trzydziestu', 'czterdziestu', 'pięćdziesięciu', 'sześćdziesięciu', 'siedemdziesięciu', 'osiemdziesięciu', 'dziewięćdziesięciu'];
  var SETKI_D = ['', 'stu', 'dwustu', 'trzystu', 'czterystu', 'pięciuset', 'sześciuset', 'siedmiuset', 'ośmiuset', 'dziewięciuset'];

  // „jeden” samodzielnie zmienia się z rodzajem i przypadkiem; w liczbach złożonych (21, 31…) – nie.
  function jeden(rodzaj, przyp) {
    if (przyp === 'd') return rodzaj === 'f' ? 'jednej' : 'jednego';
    if (rodzaj === 'f') return przyp === 'b' ? 'jedną' : 'jedna';
    if (rodzaj === 'n') return 'jedno';
    if (rodzaj === 'mz' && przyp === 'b') return 'jednego';
    return 'jeden';
  }

  O.liczebnik = function (n, rodzaj, przyp) {
    rodzaj = rodzaj || 'm'; przyp = przyp || 'm';
    n = Math.floor(Math.abs(n));
    if (n >= 1000) return String(n);
    if (n === 1) return jeden(rodzaj, przyp);
    if (n === 0) return przyp === 'd' ? 'zera' : 'zero';
    var gen = przyp === 'd';
    var s = Math.floor(n / 100), r = n % 100, d = Math.floor(r / 10), j = r % 10, cz = [];
    if (s) cz.push((gen ? SETKI_D : SETKI)[s]);
    if (r >= 10 && r < 20) cz.push((gen ? NAST_D : NAST)[r - 10]);
    else {
      if (d) cz.push((gen ? DZIES_D : DZIES)[d]);
      if (j === 1) cz.push('jeden');                       // dwadzieścia jeden, dwudziestu jeden
      else if (j === 2 && !gen) cz.push(rodzaj === 'f' ? 'dwie' : 'dwa');
      else if (j) cz.push((gen ? JED_D : JED)[j]);
    }
    return cz.join(' ');
  };

  // ------------------------------------------------------------------ rzeczownik przy liczbie

  // Forma rzeczownika do liczby n w przypadku: m (mianownik), b (biernik), d (dopełniacz).
  O.rzeczownik = function (n, wpis, przyp) {
    var f = O.forma(n);
    if (przyp === 'd') return f === 1 ? (wpis.d || wpis.f[0]) : wpis.f[2];
    if (f === 1) return przyp === 'b' && wpis.b ? wpis.b : wpis.f[0];
    return f === 2 ? wpis.f[1] : wpis.f[2];
  };

  // „12 naklejek”, „5 zł”; mowa = true → „dwanaście naklejek”, „pięć złotych”.
  O.fraza = function (n, wpis, przyp, mowa) {
    if (mowa) return O.liczebnik(n, wpis.r, przyp) + ' ' + O.rzeczownik(n, wpis, przyp);
    return n + ' ' + (wpis.s || O.rzeczownik(n, wpis, przyp));
  };

  window.Odmiana = O;
})();
