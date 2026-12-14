/* lekcje.js – dział „🎓 Lekcje – Jak liczyć?” (PLAN.md: „Lekcje „Jak liczyć?” – plan”).
   Krótkie animowane lekcje dodawania, odejmowania, mnożenia i dzielenia dla klas 1–3.

   Lekcja to dane: lista kroków { etap, tekst, rys, zapis, pytanie, proba }.
     etap    – poco / pokaz / zapis / zrob / sam / zapamietaj (sześć części lekcji z planu),
     rys     – scena SVG rysowana przez PodpRysuj (hint-draw.js) – te same rysunki co w podpowiedziach,
     zapis   – linijki działań „w zeszycie”,
     pytanie – „Zrób ze mną”: { odp, wybor:[…] } – dziecko wybiera odpowiedź, „Dalej” czeka na dobrą,
     proba   – „Spróbuj sam”: { zad: '8 + 5 = ?', odp } – dziecko wpisuje wynik (pole input.odp, klawiatura ekranowa).
   Wiele kroków pokazu pochodzi wprost z metod podpowiedzi (Podpowiedzi.METODY), ostatni krok metody
   (zawsze pytanie „Ile to…?”) staje się pytaniem „Zrób ze mną”.

   Czytanie na głos: Mowa (tts.js) z tekstem przygotowanym przez Podpowiedzi.mowa; przycisk „Przeczytaj”
   i przełącznik „czytaj sam” (każdy krok czytany od razu).
   Postęp (ukończone lekcje, miejsce do wznowienia) – osobno dla każdego dziecka, w jego profilu (pole „lekcje”);
   lekcje otwierają się tylko dla zaznaczonego imienia. „Czytaj sam” – wspólne, Zapis.dane.ustawienia.lekcje.
   Lekcje nie liczą się do tablicy wyników. */
(function () {
  'use strict';

  var L = {};
  var MI = '−', RAZY = '×';

  L.DZIALY = [
    { id: 'dodawanie', nazwa: 'Dodawanie', ikona: '➕' },
    { id: 'odejmowanie', nazwa: 'Odejmowanie', ikona: '➖' },
    { id: 'mnozenie', nazwa: 'Mnożenie', ikona: '✖️' },
    { id: 'dzielenie', nazwa: 'Dzielenie', ikona: '➗' }
  ];
  L.ETAPY = {
    poco: '1. Po co to jest?', pokaz: '2. Zobacz', zapis: '3. Zapis',
    zrob: '4. Zrób ze mną', sam: '5. Spróbuj sam', zapamietaj: '6. Zapamiętaj'
  };
  L.LICZBA_PROB = 4;

  // ------------------------------------------------------------------ pomocnicy do budowania kroków

  function K(etap, tekst, rys, zapis) { return { etap: etap, tekst: tekst, rys: rys || null, zapis: zapis || [] }; }
  function P(etap, tekst, rys, zapis, odp, o) {
    var k = K(etap, tekst, rys, zapis);
    k.pytanie = { odp: odp };
    if (o) for (var x in o) k.pytanie[x] = o[x];
    return k;
  }
  function powt(x, n) { var t = []; for (var i = 0; i < n; i++) t.push(x); return t; }
  function rz(n, kolor, o) { var r = { n: n, kolor: kolor }; if (o) for (var x in o) r[x] = o[x]; return r; }
  function kropki(rzedy, o) { var s = { typ: 'kropki', rzedy: rzedy }; if (o) for (var x in o) s[x] = o[x]; return s; }
  // kolorowe działanie z podpisami: dz([['3','a','mama'], '+', ['4','b','tata'], '=', ['7','c','razem']])
  function dz(cz, nowy) {
    return { typ: 'lk-dzialanie', nowy: !!nowy, cz: cz.map(function (c) { return typeof c === 'string' ? { t: c } : { t: c[0], k: c[1], pod: c[2] }; }) };
  }
  function jab(grupy, o) { var s = { typ: 'lk-jablka', grupy: grupy }; if (o) for (var x in o) s[x] = o[x]; return s; }
  function os(od, doo, start, skoki, o) { var s = { typ: 'os', od: od, do: doo, start: start, skoki: skoki || [] }; if (o) for (var x in o) s[x] = o[x]; return s; }
  // pojedyncze skoki o 1 (ile = ile skoków już widać); ostatni nowy, opcjonalnie lądowanie jako „?”
  function skoki1(start, ile, minus, pytOst) {
    var t = [];
    for (var i = 0; i < ile; i++) {
      var z = minus ? start - i : start + i, na = minus ? z - 1 : z + 1;
      t.push({ z: z, na: na, et: minus ? MI + '1' : '+1', minus: minus, nowy: i === ile - 1, pytanie: pytOst && i === ile - 1 });
    }
    return t;
  }
  function paski(n, k, nowy) { return powt(0, n).map(function () { return { r: 'd', k: k, nowy: !!nowy }; }); }

  function metoda(id) {
    var m = Podpowiedzi.METODY.filter(function (x) { return x.id === id; })[0];
    if (!m) throw new Error('Brak metody podpowiedzi: ' + id);
    return m;
  }
  // Kroki metody podpowiedzi na podanych liczbach; ostatni krok (pytanie „Ile…?”) – pytanie lekcji.
  function mk(id, a, b, etap, etapPyt, o) {
    var m = metoda(id), ks = m.kroki(a, b);
    return ks.map(function (k, i) {
      var s = K(i === ks.length - 1 ? (etapPyt || etap) : etap, k.tekst, k.rys, k.zapis.slice());
      if (k.mowa) s.mowa = k.mowa;
      s.grupa = id + ':' + a + ':' + b;
      if (i === ks.length - 1) {
        s.pytanie = { odp: Podpowiedzi.wynikProblemu(m.typ, a, b) };
        if (o) for (var x in o) s.pytanie[x] = o[x];
      }
      return s;
    });
  }

  function los1(los, min, max) { return min + Math.floor(los() * (max - min + 1)); }
  function D(x) { return Math.floor(x / 10); }
  function J(x) { return x % 10; }

  // ------------------------------------------------------------------ katalog lekcji

  var LISTA = [];
  function lekcja(l) { LISTA.push(l); }
  L.LISTA = LISTA;

  // ============ DODAWANIE ============

  lekcja({
    id: 'dod-co-to', dzial: 'dodawanie', nazwa: 'Co to znaczy „dodać”?', krotko: 'Łączymy dwie grupy w jedną.',
    regula: 'Dodać to połączyć razem. Wynik dodawania to suma.',
    obrazek: function () { return dz([['3', 'a', 'mama'], '+', ['4', 'b', 'tata'], '=', ['7', 'c', 'razem']]); },
    kroki: function () {
      return [
        K('poco', 'Mama kupiła 3 jabłka, a tata 4 jabłka. Ile jabłek mamy razem?',
          jab([{ n: 3, k: 'a', et: 'mama', nowy: true }, { n: 4, k: 'b', et: 'tata', nowy: true }])),
        K('pokaz', 'Wsypujemy wszystkie jabłka do jednego koszyka. Dodać – to znaczy połączyć razem.',
          jab([{ n: 3, k: 'a' }, { n: 4, k: 'b' }], { razem: true, et: 'razem' })),
        K('pokaz', 'Policz wszystkie jabłka: 1, 2, 3, 4, 5, 6, 7. Razem jest 7 jabłek.',
          jab([{ n: 3, k: 'a' }, { n: 4, k: 'b' }], { razem: true, et: '7', numery: true })),
        K('zapis', 'Zapisujemy to tak: 3 + 4 = 7. Znak plus znaczy „dodać”, a znak równa się – „to jest tyle samo”.',
          dz([['3', 'a', 'mama'], '+', ['4', 'b', 'tata'], '=', ['7', 'c', 'razem']], true), ['3 + 4 = 7']),
        P('zrob', 'Ola ma 2 jabłka, a Kuba 6. Połącz je i policz. Ile mają razem?',
          jab([{ n: 2, k: 'a' }, { n: 6, k: 'b' }], { razem: true, et: '?' }), ['2 + 6 = ?'], 8),
        P('zrob', 'Teraz kropki: 4 niebieskie i 3 pomarańczowe. Ile kropek jest razem?',
          kropki([rz(4, 'a', { nowy: true }), rz(3, 'b', { nowy: true })]), ['4 + 3 = ?'], 7)
      ];
    },
    proba: function (los) { var a = los1(los, 1, 8), b = los1(los, 1, 10 - a); return { zad: a + ' + ' + b + ' = ?', odp: a + b }; }
  });

  lekcja({
    id: 'dod-os', dzial: 'dodawanie', nazwa: 'Dodawanie na osi', krotko: 'Żabka skacze w prawo.',
    regula: 'Dodając, skaczę na osi w prawo – do większych liczb.',
    obrazek: function () { return os(0, 12, 5, [{ z: 5, na: 8, et: '+3' }]); },
    kroki: function () {
      return [
        K('poco', 'Żabka siedzi na liczbie 5. Skoczy 3 razy w prawo, za każdym razem o 1. Gdzie wyląduje?', os(0, 12, 5, [])),
        K('pokaz', 'Pierwszy skok: z 5 na 6.', os(0, 12, 5, skoki1(5, 1))),
        K('pokaz', 'Drugi skok: z 6 na 7.', os(0, 12, 5, skoki1(5, 2))),
        K('pokaz', 'Trzeci skok: z 7 na 8. Żabka wylądowała na 8.', os(0, 12, 5, skoki1(5, 3))),
        K('zapis', 'Zapisujemy: 5 + 3 = 8. Dodawanie to skoki w prawo – do większych liczb.',
          dz([['5', 'a', 'start'], '+', ['3', 'b', 'skoki'], '=', ['8', 'c', 'meta']], true), ['5 + 3 = 8']),
        P('zrob', 'Żabka startuje z 6 i skacze 4 razy po 1. Na jakiej liczbie wyląduje?', os(0, 12, 6, skoki1(6, 4, false, true)), ['6 + 4 = ?'], 10)
      ].concat(mk('dod-os', 12, 5, 'zrob'));
    },
    proba: function (los) { var a = los1(los, 2, 15), b = los1(los, 1, Math.min(5, 20 - a)); return { zad: a + ' + ' + b + ' = ?', odp: a + b }; }
  });

  lekcja({
    id: 'dod-pary10', dzial: 'dodawanie', nazwa: 'Pary do 10', krotko: 'Ile brakuje do pełnej dziesiątki?',
    regula: 'Pary do 10: 1 i 9, 2 i 8, 3 i 7, 4 i 6, 5 i 5.',
    obrazek: function () { return kropki([1, 2, 3, 4, 5].map(function (n) { return rz(10, 'a', { kolory: powt('a', n).concat(powt('b', 10 - n)) }); })); },
    kroki: function () {
      return [
        K('poco', 'W pudełku jest 10 miejsc na jajka. Leży w nim 7 jajek. Ile jeszcze się zmieści?', kropki([rz(7, 'a', { puste: 3, nowy: true })])),
        K('pokaz', 'Dokładamy jajka w puste miejsca: 8, 9, 10. Dołożyliśmy 3 jajka – pudełko jest pełne.',
          kropki([rz(10, 'a', { kolory: powt('a', 7).concat(powt('b', 3)), noweOd: 7 })])),
        K('zapis', 'Zapisujemy: 7 + 3 = 10. Liczby 7 i 3 to para do 10.',
          dz([['7', 'a', 'było'], '+', ['3', 'b', 'dołożone'], '=', ['10', 'c', 'pełne']], true), ['7 + 3 = 10']),
        K('pokaz', 'Takich par jest pięć: 1 i 9, 2 i 8, 3 i 7, 4 i 6, 5 i 5. Warto znać je na pamięć!',
          kropki([1, 2, 3, 4, 5].map(function (n) { return rz(10, 'a', { kolory: powt('a', n).concat(powt('b', 10 - n)), nowy: true }); })),
          ['1 + 9 = 10', '2 + 8 = 10', '3 + 7 = 10', '4 + 6 = 10', '5 + 5 = 10']),
        P('zrob', 'W pudełku leży 6 jajek. Ile brakuje do 10?', kropki([rz(6, 'a', { puste: 4 })]), ['6 + ? = 10'], 4),
        P('zrob', 'A teraz leży 8 jajek. Ile brakuje do 10?', kropki([rz(8, 'a', { puste: 2 })]), ['8 + ? = 10'], 2)
      ];
    },
    proba: function (los) { var a = los1(los, 1, 9); return { zad: a + ' + ? = 10', odp: 10 - a }; }
  });

  lekcja({
    id: 'dod-przez10', dzial: 'dodawanie', nazwa: 'Przez dziesiątkę: 8 + 5', krotko: 'Najpierw do 10, potem reszta.',
    regula: 'Najpierw dopełniam do 10, potem dodaję resztę: 8 + 5 = 8 + 2 + 3.',
    obrazek: function () { return { typ: 'rozklad', tokeny: ['8', '+', '5'], drzewka: [{ pod: 2, galezie: ['2', '3'], kolory: ['b', 'd'] }] }; },
    kroki: function () {
      return [
        K('poco', 'Masz 8 naklejek i dostajesz jeszcze 5. Ile masz teraz? Policzymy to sprytnie – przez pełną dziesiątkę.',
          dz([['8', 'a', 'mam'], '+', ['5', 'b', 'dostaję'], '=', ['?', 'c', 'razem']], true))
      ].concat(mk('dod-dziesiatka', 8, 5, 'pokaz', 'zrob'), [
        K('zapis', 'Cały zapis: 8 + 5 = 8 + 2 + 3 = 13. Najpierw do dziesięciu, potem reszta.', null, ['8 + 5 = 8 + 2 + 3', '8 + 2 = 10', '10 + 3 = 13'])
      ], mk('dod-dziesiatka', 7, 6, 'zrob'));
    },
    proba: function (los) { var a = los1(los, 6, 9), b = los1(los, 11 - a, 9); return { zad: a + ' + ' + b + ' = ?', odp: a + b }; }
  });

  lekcja({
    id: 'dod-dziesiatki', dzial: 'dodawanie', nazwa: 'Dodawanie dziesiątek', krotko: '30 + 20 to 3 + 2 dziesiątki.',
    regula: 'Dziesiątki dodaję jak zwykłe liczby: 3 dziesiątki + 2 dziesiątki = 5 dziesiątek, czyli 30 + 20 = 50.',
    obrazek: function () { return { typ: 'klocki', grupy: [{ et: '30', el: paski(3, 'a') }, { op: '+' }, { et: '20', el: paski(2, 'b') }] }; },
    kroki: function () {
      return [
        K('poco', 'W paczce jest 10 kredek. Masz 3 paczki i dostajesz jeszcze 2 paczki. Ile masz kredek?',
          { typ: 'klocki', grupy: [{ et: '30', el: paski(3, 'a', true) }, { op: '+' }, { et: '20', el: paski(2, 'b', true) }] }),
        K('pokaz', 'Zsuwamy paczki razem. Jest 5 paczek po 10 kredek, czyli 50 kredek.',
          { typ: 'klocki', grupy: [{ et: '50', el: paski(3, 'a').concat(paski(2, 'b', true)) }] }),
        K('zapis', 'Zapisujemy: 30 + 20 = 50. To tak samo jak 3 + 2 = 5, tylko liczymy dziesiątki.',
          dz([['30', 'a', '3 paczki'], '+', ['20', 'b', '2 paczki'], '=', ['50', 'c', '5 paczek']], true), ['3 + 2 = 5', '30 + 20 = 50']),
        P('zrob', 'Teraz 4 paczki i 3 paczki po 10. Ile to 40 + 30?',
          { typ: 'klocki', grupy: [{ et: '40', el: paski(4, 'a', true) }, { op: '+' }, { et: '30', el: paski(3, 'b', true) }] }, ['4 + 3 = 7', '40 + 30 = ?'], 70),
        P('zrob', 'Bez klocków: ile to 20 + 60?', null, ['2 + 6 = 8', '20 + 60 = ?'], 80)
      ];
    },
    proba: function (los) { var a = los1(los, 1, 8), b = los1(los, 1, 9 - a); return { zad: a * 10 + ' + ' + b * 10 + ' = ?', odp: (a + b) * 10 }; }
  });

  lekcja({
    id: 'dod-dwucyfrowe', dzial: 'dodawanie', nazwa: 'Liczby dwucyfrowe', krotko: 'Dziesiątki osobno, jedności osobno.',
    regula: 'Dziesiątki dodaję do dziesiątek, a jedności do jedności.',
    obrazek: function () { return { typ: 'rozklad', tokeny: ['23', '+', '14'], drzewka: [{ pod: 0, galezie: ['20', '3'], kolory: ['a', 'b'] }, { pod: 2, galezie: ['10', '4'], kolory: ['a', 'b'] }] }; },
    kroki: function () {
      return [
        K('poco', 'W klasie 2a jest 23 dzieci, a w klasie 2b – 14. Ile dzieci jest w obu klasach?',
          dz([['23', 'a', 'klasa 2a'], '+', ['14', 'b', 'klasa 2b'], '=', ['?', 'c', 'razem']], true))
      ].concat(mk('dod-rozklad', 23, 14, 'pokaz', 'zrob'), [
        K('zapis', 'Cały zapis: 23 + 14 = 37. Dziesiątki: 20 + 10 = 30, jedności: 3 + 4 = 7.', null, ['20 + 10 = 30', '3 + 4 = 7', '23 + 14 = 37'])
      ], mk('dod-klocki', 32, 25, 'zrob'));
    },
    proba: function (los) {
      var da = los1(los, 1, 7), db = los1(los, 1, 8 - da), ja = los1(los, 0, 8), jb = los1(los, 1, 9 - ja);
      var a = da * 10 + ja, b = db * 10 + jb;
      return { zad: a + ' + ' + b + ' = ?', odp: a + b };
    }
  });

  lekcja({
    id: 'dod-zamiana', dzial: 'dodawanie', nazwa: 'Zamiana kolejności', krotko: '2 + 7 = 7 + 2 – zacznij od większej.',
    regula: 'W dodawaniu mogę zamienić liczby miejscami – wynik się nie zmieni. Łatwiej zacząć od większej.',
    obrazek: function () { return { typ: 'rozklad', tokeny: ['2', '+', '7', '=', '7', '+', '2'] }; },
    kroki: function () {
      return [
        K('poco', 'Ile to 2 + 7? Skakać od 2 aż 7 razy to długo. Czy da się prościej?', kropki([rz(2, 'a', { nowy: true }), rz(7, 'b', { nowy: true })])),
        K('pokaz', 'Zamieniamy liczby miejscami: 7 + 2. Kropek jest dalej tyle samo – zmieniła się tylko kolejność.',
          [{ typ: 'rozklad', tokeny: ['7', '+', '2'], zamiana: [0, 2] }, kropki([rz(7, 'b'), rz(2, 'a')])]),
        K('pokaz', 'Teraz wystarczą 2 skoki od 7: 8, 9.', os(0, 12, 7, skoki1(7, 2))),
        K('zapis', 'Zapisujemy: 2 + 7 = 7 + 2 = 9.', dz([['2', 'a'], '+', ['7', 'b'], '=', ['7', 'b'], '+', ['2', 'a'], '=', ['9', 'c']], true), ['2 + 7 = 7 + 2 = 9']),
        P('zrob', 'Ile to 3 + 8? Zacznij od 8 i skocz 3 razy.', os(0, 14, 8, skoki1(8, 3, false, true)), ['3 + 8 = 8 + 3 = ?'], 11),
        P('zrob', 'Ile to 2 + 9? Najpierw zamień liczby miejscami.', null, ['2 + 9 = 9 + 2 = ?'], 11)
      ];
    },
    proba: function (los) { var a = los1(los, 1, 3), b = los1(los, 6, 15); return { zad: a + ' + ' + b + ' = ?', odp: a + b }; }
  });

  // ============ ODEJMOWANIE ============

  lekcja({
    id: 'odj-co-to', dzial: 'odejmowanie', nazwa: 'Co to znaczy „odjąć”?', krotko: 'Zabieramy część – zostaje mniej.',
    regula: 'Odjąć to zabrać. Po odejmowaniu zostaje mniej. Wynik odejmowania to różnica.',
    obrazek: function () { return dz([['7', 'a', 'było'], MI, ['3', 'x', 'zabrane'], '=', ['4', 'c', 'zostało']]); },
    kroki: function () {
      return [
        K('poco', 'W koszyku było 7 jabłek. Kuba zjadł 3. Ile jabłek zostało?', jab([{ n: 7, k: 'a', et: 'było', nowy: true }])),
        K('pokaz', 'Kuba zabiera 3 jabłka – skreślamy je.', jab([{ n: 7, k: 'a', et: 'było', skresl: 3 }])),
        K('pokaz', 'Liczymy jabłka, które zostały: 1, 2, 3, 4. Zostały 4 jabłka. Odjąć – to znaczy zabrać.', jab([{ n: 7, k: 'a', et: 'zostały 4', skresl: 3, numery: true }])),
        K('zapis', 'Zapisujemy: 7 − 3 = 4. Znak minus znaczy „odjąć”, czyli zabrać.',
          dz([['7', 'a', 'było'], MI, ['3', 'x', 'zabrane'], '=', ['4', 'c', 'zostało']], true), ['7 − 3 = 4']),
        P('zrob', 'Na stole leży 8 kropek. Zabieramy 2 – są skreślone. Ile kropek zostało?', kropki([rz(8, 'a', { skresl: [6, 7] })]), ['8 − 2 = ?'], 6),
        P('zrob', 'Było 6 kropek, zabieramy 4. Ile zostało?', kropki([rz(6, 'b', { skresl: [2, 3, 4, 5] })]), ['6 − 4 = ?'], 2)
      ];
    },
    proba: function (los) { var a = los1(los, 2, 10), b = los1(los, 1, a - 1); return { zad: a + ' − ' + b + ' = ?', odp: a - b }; }
  });

  lekcja({
    id: 'odj-os', dzial: 'odejmowanie', nazwa: 'Odejmowanie na osi', krotko: 'Żabka skacze w lewo.',
    regula: 'Odejmując, skaczę na osi w lewo – do mniejszych liczb.',
    obrazek: function () { return os(0, 12, 9, [{ z: 9, na: 5, et: MI + '4', minus: true }]); },
    kroki: function () {
      return [
        K('poco', 'Żabka siedzi na liczbie 9. Skoczy 4 razy w lewo, za każdym razem o 1. Gdzie wyląduje?', os(0, 12, 9, [])),
        K('pokaz', 'Pierwszy skok w lewo: z 9 na 8.', os(0, 12, 9, skoki1(9, 1, true))),
        K('pokaz', 'Drugi skok: z 8 na 7. Trzeci: z 7 na 6.', os(0, 12, 9, skoki1(9, 3, true))),
        K('pokaz', 'Czwarty skok: z 6 na 5. Żabka wylądowała na 5.', os(0, 12, 9, skoki1(9, 4, true))),
        K('zapis', 'Zapisujemy: 9 − 4 = 5. Odejmowanie to skoki w lewo – do mniejszych liczb.',
          dz([['9', 'a', 'start'], MI, ['4', 'x', 'skoki w lewo'], '=', ['5', 'c', 'meta']], true), ['9 − 4 = 5']),
        P('zrob', 'Żabka startuje z 12 i skacze 3 razy w lewo. Gdzie wyląduje?', os(0, 14, 12, skoki1(12, 3, true, true)), ['12 − 3 = ?'], 9)
      ].concat(mk('odj-os', 15, 4, 'zrob'));
    },
    proba: function (los) { var a = los1(los, 4, 19), b = los1(los, 1, Math.min(5, J(a) || 5)); return { zad: a + ' − ' + b + ' = ?', odp: a - b }; }
  });

  lekcja({
    id: 'odj-przez10', dzial: 'odejmowanie', nazwa: 'Przez dziesiątkę: 13 − 5', krotko: 'Najpierw do 10, potem reszta.',
    regula: 'Najpierw schodzę do 10, potem odejmuję resztę: 13 − 5 = 13 − 3 − 2.',
    obrazek: function () { return { typ: 'rozklad', tokeny: ['13', MI, '5'], drzewka: [{ pod: 2, galezie: ['3', '2'], kolory: ['b', 'd'] }] }; },
    kroki: function () {
      return [
        K('poco', 'Masz 13 cukierków i dajesz koledze 5. Ile Ci zostanie? Policzymy to przez pełną dziesiątkę.',
          dz([['13', 'a', 'mam'], MI, ['5', 'x', 'daję'], '=', ['?', 'c', 'zostaje']], true))
      ].concat(mk('odj-dziesiatka', 13, 5, 'pokaz', 'zrob'), [
        K('zapis', 'Cały zapis: 13 − 5 = 13 − 3 − 2 = 8. Najpierw do dziesięciu, potem reszta.', null, ['13 − 5 = 13 − 3 − 2', '13 − 3 = 10', '10 − 2 = 8'])
      ], mk('odj-dziesiatka', 14, 5, 'zrob'));
    },
    proba: function (los) { var a = los1(los, 11, 17), b = los1(los, J(a) + 1, 9); return { zad: a + ' − ' + b + ' = ?', odp: a - b }; }
  });

  lekcja({
    id: 'odj-dwucyfrowe', dzial: 'odejmowanie', nazwa: 'Liczby dwucyfrowe', krotko: 'Dziesiątki osobno, jedności osobno.',
    regula: 'Dziesiątki odejmuję od dziesiątek, a jedności od jedności.',
    obrazek: function () { return { typ: 'rozklad', tokeny: ['47', MI, '23'], drzewka: [{ pod: 0, galezie: ['40', '7'], kolory: ['a', 'b'] }, { pod: 2, galezie: ['20', '3'], kolory: ['a', 'b'] }] }; },
    kroki: function () {
      return [
        K('poco', 'W sklepie było 47 balonów. Sprzedano 23. Ile balonów zostało?',
          dz([['47', 'a', 'było'], MI, ['23', 'x', 'sprzedane'], '=', ['?', 'c', 'zostało']], true))
      ].concat(mk('odj-rozklad', 47, 23, 'pokaz', 'zrob'), [
        K('zapis', 'Cały zapis: 47 − 23 = 24. Dziesiątki: 40 − 20 = 20, jedności: 7 − 3 = 4.', null, ['40 − 20 = 20', '7 − 3 = 4', '47 − 23 = 24'])
      ], mk('odj-rozklad', 58, 31, 'zrob'));
    },
    proba: function (los) {
      var da = los1(los, 2, 9), db = los1(los, 1, da - 1), ja = los1(los, 1, 9), jb = los1(los, 0, ja);
      var a = da * 10 + ja, b = db * 10 + jb;
      return { zad: a + ' − ' + b + ' = ?', odp: a - b };
    }
  });

  lekcja({
    id: 'odj-sprawdzenie', dzial: 'odejmowanie', nazwa: 'Sprawdzam dodawaniem', krotko: '12 − 5 = 7, bo 7 + 5 = 12.',
    regula: 'Odejmowanie sprawdzam dodawaniem: 12 − 5 = 7, bo 7 + 5 = 12.',
    obrazek: function () { return { typ: 'tasma', calosc: { v: 12, et: '12' }, czesci: [{ v: 5, et: '5', kolor: 'x' }, { v: 7, et: '7', kolor: 'c' }] }; },
    kroki: function () {
      var tasma = function (nowy) { return { typ: 'tasma', calosc: { v: 12, et: '12' }, czesci: [{ v: 5, et: '5', kolor: 'x' }, { v: 7, et: '7', kolor: 'c', nowy: nowy }] }; };
      return [
        K('poco', 'Policzyłeś, że 12 − 5 = 7. Skąd wiadomo, że dobrze? Można to sprawdzić!', null, ['12 − 5 = 7']),
        K('pokaz', 'Pasek to cała liczba 12. Zabraliśmy kawałek 5, a zostało 7.', tasma(true), ['12 − 5 = 7']),
        K('pokaz', 'Jeśli połączymy obie części, musi wyjść cała liczba: 7 + 5 = 12. Zgadza się – wynik jest dobry!', tasma(false), ['12 − 5 = 7', '7 + 5 = 12 ✔']),
        K('zapis', 'Zapamiętaj: wynik dodany do liczby, którą zabraliśmy, daje liczbę, od której zaczynaliśmy.',
          dz([['7', 'c', 'wynik'], '+', ['5', 'x', 'zabrane'], '=', ['12', 'a', 'było']], true), ['12 − 5 = 7', '7 + 5 = 12 ✔'])
      ].concat(mk('odj-sprawdzenie', 15, 6, 'zrob'), [
        P('zrob', 'Ktoś napisał: 14 − 6 = 9. Sprawdź dodawaniem: ile to 9 + 6?', null, ['14 − 6 = 9 ?', '9 + 6 = ?'], 15,
          { poDobrej: '9 + 6 = 15, a nie 14 – więc 9 to zły wynik. Dobry wynik to 8, bo 8 + 6 = 14.' })
      ]);
    },
    proba: function (los) { var a = los1(los, 11, 20), b = los1(los, 2, 9); return { zad: a + ' − ' + b + ' = ?', odp: a - b }; }
  });

  lekcja({
    id: 'odj-oile', dzial: 'odejmowanie', nazwa: 'O ile więcej, o ile mniej?', krotko: 'Porównujemy parami.',
    regula: 'O ile więcej albo o ile mniej – odejmuję mniejszą liczbę od większej.',
    obrazek: function () { return kropki([rz(8, 'a', { kolory: powt('a', 5).concat(powt('c', 3)), podpis: 'Ola' }), rz(5, 'b', { podpis: 'Kuba' })]); },
    kroki: function () {
      return [
        K('poco', 'Ola ma 8 naklejek, a Kuba 5. O ile więcej naklejek ma Ola?',
          kropki([rz(8, 'a', { nowy: true, podpis: 'Ola' }), rz(5, 'b', { nowy: true, podpis: 'Kuba' })])),
        K('pokaz', 'Ustawiamy naklejki parami – jedna pod drugą. Bez pary zostały 3 naklejki Oli (zielone).',
          kropki([rz(8, 'a', { kolory: powt('a', 5).concat(powt('c', 3)), zazn: [5, 6, 7], podpis: 'Ola' }), rz(5, 'b', { podpis: 'Kuba' })])),
        K('pokaz', 'Ola ma o 3 naklejki więcej. Można też powiedzieć: Kuba ma o 3 mniej.',
          kropki([rz(8, 'a', { kolory: powt('a', 5).concat(powt('c', 3)), podpis: 'Ola' }), rz(5, 'b', { puste: 3, podpis: 'Kuba' })])),
        K('zapis', 'Zapisujemy odejmowaniem: 8 − 5 = 3. „O ile więcej” i „o ile mniej” liczymy, odejmując.',
          dz([['8', 'a', 'Ola'], MI, ['5', 'b', 'Kuba'], '=', ['3', 'c', 'o tyle więcej']], true), ['8 − 5 = 3']),
        P('zrob', 'Górny rząd ma 9 kropek, dolny 5. O ile więcej kropek jest w górnym rzędzie?',
          kropki([rz(9, 'a'), rz(5, 'b', { puste: 4 })]), ['9 − 5 = ?'], 4),
        P('zrob', 'Ania ma 7 kredek, a Staś 2. O ile mniej kredek ma Staś?', kropki([rz(7, 'a', { podpis: 'Ania' }), rz(2, 'b', { puste: 5, podpis: 'Staś' })]), ['7 − 2 = ?'], 5)
      ];
    },
    proba: function (los) {
      var a = los1(los, 4, 15), b = los1(los, 1, a - 1);
      return los() < 0.5 ? { zad: 'O ile ' + a + ' jest większe od ' + b + '? ?', odp: a - b, dzialanie: a + ' − ' + b }
        : { zad: 'O ile ' + b + ' jest mniejsze od ' + a + '? ?', odp: a - b, dzialanie: a + ' − ' + b };
    }
  });

  // ============ MNOŻENIE ============

  lekcja({
    id: 'mn-grupy', dzial: 'mnozenie', nazwa: 'Mnożenie to dodawanie tej samej liczby', krotko: '3 × 4 = 4 + 4 + 4',
    regula: 'Mnożenie to dodawanie tej samej liczby: 3 × 4 = 4 + 4 + 4 – czytamy „3 razy po 4”.',
    obrazek: function () { return { typ: 'talerze', ile: 3, po: 4 }; },
    kroki: function () {
      return [
        K('poco', 'Na stole stoją 3 talerze, a na każdym leżą 4 jabłka. Ile jest wszystkich jabłek?', { typ: 'talerze', ile: 3, po: 4, noweJablka: true, noweOd: 0 }),
        K('pokaz', 'Możemy dodawać po 4: 4, 8, 12. To dodawanie tej samej liczby: 4 + 4 + 4 = 12.', { typ: 'talerze', ile: 3, po: 4, podpisy: ['4', '8', '12'] }, ['4 + 4 + 4 = 12']),
        K('zapis', 'Krócej zapisujemy to mnożeniem: 3 × 4 = 12. Czytamy: „3 razy po 4”.',
          dz([['3', 'a', 'talerze'], RAZY, ['4', 'b', 'po tyle'], '=', ['12', 'c', 'razem']], true), ['4 + 4 + 4 = 12', '3 × 4 = 12'])
      ].concat(mk('mn-grupy', 2, 5, 'zrob'), mk('mn-grupy', 4, 2, 'zrob'));
    },
    proba: function (los) { var a = los1(los, 2, 5), b = los1(los, 2, 5); return { zad: a + ' × ' + b + ' = ?', odp: a * b }; }
  });

  lekcja({
    id: 'mn-tablica', dzial: 'mnozenie', nazwa: 'Tablica kropek i zamiana kolejności', krotko: '3 × 5 = 5 × 3',
    regula: 'W mnożeniu mogę zamienić liczby miejscami – wynik się nie zmieni: 3 × 5 = 5 × 3.',
    obrazek: function () { return kropki([rz(5, 'a'), rz(5, 'a'), rz(5, 'a')]); },
    kroki: function () {
      return [
        K('poco', 'W sali krzesła stoją w 3 rzędach, po 5 krzeseł w każdym. Ile jest krzeseł?', null, ['3 × 5 = ?'])
      ].concat(mk('mn-tablica', 3, 5, 'pokaz', 'zrob'), [
        K('zapis', 'Zapisujemy: 3 × 5 = 5 × 3 = 15. Tablica obrócona – kropek tyle samo.', null, ['3 × 5 = 15', '5 × 3 = 15'])
      ], mk('mn-zamiana', 8, 3, 'zrob'));
    },
    proba: function (los) { var a = los1(los, 2, 9), b = los1(los, 2, 5); return los() < 0.5 ? { zad: a + ' × ' + b + ' = ?', odp: a * b } : { zad: b + ' × ' + a + ' = ?', odp: a * b }; }
  });

  lekcja({
    id: 'mn-latwe', dzial: 'mnozenie', nazwa: 'Łatwe kolumny: ×2, ×10, ×5', krotko: 'Podwojenie, dopisane zero, połowa.',
    regula: '×2 to podwojenie, ×10 to dopisane zero, a ×5 to połowa z ×10.',
    obrazek: function () { return kropki([rz(10, 'a', { podpis: '10' }), rz(10, 'a', { podpis: '20' }), rz(10, 'a', { podpis: '30' })]); },
    kroki: function () {
      var rzedy10 = function (n) { var t = []; for (var i = 0; i < n; i++) t.push(rz(10, 'a', { nowy: true, podpis: String((i + 1) * 10) })); return t; };
      return [
        K('poco', 'Niektóre kolumny tabliczki mnożenia są bardzo łatwe. Poznasz trzy: razy 2, razy 10 i razy 5.', null, ['× 2', '× 10', '× 5'])
      ].concat(mk('mn-podwajanie', 2, 7, 'pokaz', 'zrob'), [
        K('pokaz', 'Razy 10: 4 × 10 to 4 rzędy po 10 kropek – 10, 20, 30, 40. Wystarczy dopisać zero: 4 × 10 = 40.', kropki(rzedy10(4)), ['4 × 10 = 40']),
        P('zrob', 'Ile to 7 × 10? Dopisz zero.', null, ['7 × 10 = ?'], 70)
      ], mk('mn-piatka', 6, 5, 'pokaz', 'zrob'), [
        K('zapis', 'Trzy łatwe kolumny: razy 2 – podwajam, razy 10 – dopisuję zero, razy 5 – połowa z razy 10.', null, ['7 × 2 = 7 + 7 = 14', '4 × 10 = 40', '6 × 5 = połowa z 60 = 30'])
      ]);
    },
    proba: function (los) {
      var a = los1(los, 2, 10), r = los();
      var b = r < 0.34 ? 2 : r < 0.67 ? 10 : 5;
      return { zad: a + ' × ' + b + ' = ?', odp: a * b };
    }
  });

  lekcja({
    id: 'mn-zero-jeden', dzial: 'mnozenie', nazwa: 'Razy 0 i razy 1', krotko: 'Puste talerze i po jednym jabłku.',
    regula: 'Razy 0 to zawsze 0. Razy 1 – liczba się nie zmienia.',
    obrazek: function () { return { typ: 'talerze', ile: 4, po: 1 }; },
    kroki: function () {
      return [
        K('poco', 'Co się dzieje, gdy mnożymy przez 0 albo przez 1? Zobacz na talerzach.', null, ['4 × 0 = ?', '6 × 1 = ?'])
      ].concat(mk('mn-zero', 4, 0, 'pokaz', 'zrob'), mk('mn-jeden', 6, 1, 'pokaz', 'zrob'), [
        K('zapis', 'Zapamiętaj: 4 × 0 = 0 i 0 × 4 = 0. A 6 × 1 = 6 i 1 × 6 = 6.', null, ['4 × 0 = 0', '0 × 4 = 0', '6 × 1 = 6', '1 × 6 = 6']),
        P('zrob', 'Ile to 9 × 0?', null, ['9 × 0 = ?'], 0),
        P('zrob', 'Ile to 1 × 8?', null, ['1 × 8 = ?'], 8)
      ]);
    },
    proba: function (los) {
      var a = los1(los, 2, 10), r = Math.floor(los() * 4);
      if (r === 0) return { zad: a + ' × 0 = ?', odp: 0 };
      if (r === 1) return { zad: '0 × ' + a + ' = ?', odp: 0 };
      if (r === 2) return { zad: a + ' × 1 = ?', odp: a };
      return { zad: '1 × ' + a + ' = ?', odp: a };
    }
  });

  lekcja({
    id: 'mn-rozklad', dzial: 'mnozenie', nazwa: 'Rozkład na znane części', krotko: '7 × 8 = 5 × 8 + 2 × 8',
    regula: 'Trudne mnożenie rozkładam na łatwe części: 7 × 8 = 5 × 8 + 2 × 8.',
    obrazek: function () { return { typ: 'rozklad', tokeny: ['7', RAZY, '8'], drzewka: [{ pod: 0, galezie: ['5', '2'], kolory: ['a', 'b'] }] }; },
    kroki: function () {
      return [
        K('poco', 'Nie pamiętasz, ile to 7 × 8? Nie szkodzi! Rozłóż je na części, które już znasz.', null, ['7 × 8 = ?'])
      ].concat(mk('mn-rozklad', 7, 8, 'pokaz', 'zrob'), [
        K('zapis', 'Cały zapis: 7 × 8 = 5 × 8 + 2 × 8 = 40 + 16 = 56.', null, ['7 × 8 = 5 × 8 + 2 × 8', '40 + 16 = 56'])
      ], mk('mn-rozklad', 6, 7, 'zrob'));
    },
    proba: function (los) { var a = los1(los, 6, 9), b = los1(los, 3, 9); return { zad: a + ' × ' + b + ' = ?', odp: a * b }; }
  });

  lekcja({
    id: 'mn-tabliczka', dzial: 'mnozenie', nazwa: 'Tabliczka mnożenia – jak się jej uczyć?', krotko: 'Kolumna po kolumnie, skokami.',
    regula: 'Tabliczkę ćwiczę krótko, ale codziennie: kolumna po kolumnie, skokami co tyle samo.',
    obrazek: function () { return os(0, 15, 0, [{ z: 0, na: 3, et: '+3' }, { z: 3, na: 6, et: '+3' }, { z: 6, na: 9, et: '+3' }, { z: 9, na: 12, et: '+3' }, { z: 12, na: 15, et: '+3' }]); },
    kroki: function () {
      var sk = function (n) { var t = []; for (var i = 0; i < n; i++) t.push({ z: i * 3, na: i * 3 + 3, et: '+3', nowy: i === n - 1 }); return t; };
      return [
        K('poco', 'Tabliczka mnożenia przydaje się codziennie – w sklepie, w grach, przy dzieleniu. Jak się jej nauczyć?', null, ['2 × 3', '5 × 3', '10 × 3']),
        K('pokaz', 'Ucz się kolumnami. Kolumna razy 3 to skoki po 3: 3, 6, 9, 12, 15. Powtarzaj je jak wyliczankę.', os(0, 15, 0, sk(5))),
        K('zapis', 'Dzięki zamianie kolejności połowę tabliczki już znasz: jeśli wiesz, że 3 × 7 = 21, to wiesz też, że 7 × 3 = 21.', null, ['3 × 7 = 21', '7 × 3 = 21']),
        K('pokaz', 'Ćwicz krótko, ale codziennie. Trudne działania licz sposobami z innych lekcji, aż zapamiętasz.', null, [])
      ].concat(mk('mn-os', 4, 3, 'zrob'));
    },
    proba: function (los) { var a = los1(los, 2, 9), b = los1(los, 2, 9); return { zad: a + ' × ' + b + ' = ?', odp: a * b }; }
  });

  // ============ DZIELENIE ============

  lekcja({
    id: 'dz-rozdawanie', dzial: 'dzielenie', nazwa: 'Rozdawanie po równo', krotko: '12 jabłek na 3 talerze.',
    regula: 'Dzielenie to rozdawanie po równo. Znak : czytamy „podzielić przez”.',
    obrazek: function () { return { typ: 'talerze', ile: 3, po: 4 }; },
    kroki: function () {
      return [
        K('poco', 'Mama ma 12 jabłek i 3 talerze. Chce położyć na każdym talerzu tyle samo jabłek. Po ile wyjdzie?',
          dz([['12', 'a', 'jabłka'], ':', ['3', 'b', 'talerze'], '=', ['?', 'c', 'na talerzu']], true))
      ].concat(mk('dz-rozdawanie', 12, 3, 'pokaz', 'zrob'), [
        K('zapis', 'Zapisujemy: 12 : 3 = 4. Znak : czytamy „podzielić przez”.',
          dz([['12', 'a', 'jabłka'], ':', ['3', 'b', 'talerze'], '=', ['4', 'c', 'na talerzu']], true), ['12 : 3 = 4'])
      ], mk('dz-rozdawanie', 10, 2, 'zrob'));
    },
    proba: function (los) { var b = los1(los, 2, 5), w = los1(los, 2, 5); return { zad: b * w + ' : ' + b + ' = ?', odp: w }; }
  });

  lekcja({
    id: 'dz-mieszczenie', dzial: 'dzielenie', nazwa: 'Ile razy się zmieści?', krotko: 'Po 4 na talerz – ile talerzy?',
    regula: '12 : 4 to też pytanie: ile razy liczba 4 zmieści się w 12?',
    obrazek: function () { return { typ: 'talerze', ile: 3, po: 4, podpisy: ['1', '2', '3'] }; },
    kroki: function () {
      return [
        K('poco', 'Masz 12 jabłek. Na każdy talerz kładziesz po 4. Ile talerzy potrzebujesz?', null, ['12 : 4 = ?'])
      ].concat(mk('dz-grupy', 12, 4, 'pokaz', 'zrob'), [
        K('zapis', 'Zapisujemy: 12 : 4 = 3. Liczba 4 zmieściła się w 12 trzy razy.', null, ['12 : 4 = 3', '4 + 4 + 4 = 12'])
      ], mk('dz-grupy', 15, 3, 'zrob'));
    },
    proba: function (los) { var b = los1(los, 2, 5), w = los1(los, 2, 6); return { zad: b * w + ' : ' + b + ' = ?', odp: w }; }
  });

  lekcja({
    id: 'dz-rodzina', dzial: 'dzielenie', nazwa: 'Dzielenie to mnożenie od tyłu', krotko: 'Rodzina działań: 4 × 6 i 24 : 4.',
    regula: 'Dzielenie sprawdzam mnożeniem: 24 : 4 = 6, bo 6 × 4 = 24.',
    obrazek: function () { return dz([['24', 'a'], ':', ['4', 'b'], '=', ['6', 'c']]); },
    kroki: function () {
      return [
        K('poco', 'Ile to 24 : 4? Jeśli znasz tabliczkę mnożenia, znasz też dzielenie!', null, ['24 : 4 = ?'])
      ].concat(mk('dz-mnozenie', 24, 4, 'pokaz', 'zrob'), [
        K('zapis', 'Liczby 4, 6 i 24 tworzą rodzinę działań: dwa mnożenia i dwa dzielenia.', null, ['4 × 6 = 24', '6 × 4 = 24', '24 : 4 = 6', '24 : 6 = 4']),
        // tu wynik celowo widać w mnożeniu z tej samej rodziny – o to chodzi w lekcji
        P('zrob', 'Wiesz, że 3 × 7 = 21. Ile to 21 : 3?', null, ['3 × 7 = 21', '21 : 3 = ?'], 7, { rodzina: true }),
        P('zrob', 'Wiesz, że 5 × 8 = 40. Ile to 40 : 5?', null, ['5 × 8 = 40', '40 : 5 = ?'], 8, { rodzina: true })
      ]);
    },
    proba: function (los) { var b = los1(los, 2, 9), w = los1(los, 2, 9); return { zad: b * w + ' : ' + b + ' = ?', odp: w }; }
  });

  lekcja({
    id: 'dz-specjalne', dzial: 'dzielenie', nazwa: 'Przez 1, przez siebie, zero', krotko: 'I dlaczego nie dzielimy przez 0.',
    regula: 'n : 1 = n, n : n = 1, 0 : n = 0. Przez 0 nie dzielimy!',
    obrazek: function () { return { typ: 'talerze', ile: 0, po: 0 }; },
    kroki: function () {
      return [
        K('poco', 'Są dzielenia, które można policzyć od razu. Poznaj je!', null, ['7 : 1', '6 : 6', '0 : 5'])
      ].concat(mk('dz-jeden', 7, 1, 'pokaz', 'zrob'), mk('dz-samo', 6, 6, 'pokaz', 'zrob'), mk('dz-zero', 0, 5, 'pokaz', 'zrob'), [
        K('pokaz', 'A dzielenie przez 0? To jak rozdawanie 5 jabłek na 0 talerzy – nie ma ich gdzie położyć! Przez 0 nie dzielimy.', { typ: 'talerze', ile: 0, po: 0 }, ['5 : 0 – nie dzielimy!']),
        K('zapis', 'Zapamiętaj: przez 1 – liczba się nie zmienia, przez siebie samą – wychodzi 1, zero przez liczbę – wychodzi 0.', null, ['7 : 1 = 7', '6 : 6 = 1', '0 : 5 = 0'])
      ]);
    },
    proba: function (los) {
      var a = los1(los, 2, 10), r = Math.floor(los() * 3);
      if (r === 0) return { zad: a + ' : 1 = ?', odp: a };
      if (r === 1) return { zad: a + ' : ' + a + ' = ?', odp: 1 };
      return { zad: '0 : ' + a + ' = ?', odp: 0 };
    }
  });

  // ------------------------------------------------------------------ składanie lekcji

  L.znajdz = function (id) { return LISTA.filter(function (l) { return l.id === id; })[0] || null; };
  L.wDziale = function (dzial) { return LISTA.filter(function (l) { return l.dzial === dzial; }); };

  function tasuj(t, los) {
    t = t.slice();
    for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(los() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; }
    return t;
  }

  // Trzy odpowiedzi do wyboru (dobra + dwie bliskie), w losowej kolejności.
  L.wybory = function (odp, los) {
    var kand = [odp + 1, odp - 1, odp + 2, odp - 2, odp + 10, odp - 10].filter(function (x) { return x >= 0 && x !== odp; });
    kand = tasuj(kand.slice(0, 4), los).slice(0, 2);
    return tasuj([odp].concat(kand), los);
  };

  // Zadania „Spróbuj sam” – różne od siebie.
  L.proby = function (l, los, ile) {
    ile = ile || L.LICZBA_PROB;
    var t = [], widziane = {};
    for (var p = 0; p < 300 && t.length < ile; p++) {
      var z = l.proba(los);
      if (widziane[z.zad]) continue;
      widziane[z.zad] = true;
      t.push(z);
    }
    return t;
  };

  // Pełna lista kroków lekcji: kroki z danych + „Spróbuj sam” + „Zapamiętaj”.
  L.kroki = function (l, los) {
    los = los || Math.random;
    var ks = l.kroki();
    ks.forEach(function (k) { if (k.pytanie && !k.pytanie.wybor) k.pytanie.wybor = L.wybory(k.pytanie.odp, los); });
    var proby = L.proby(l, los);
    proby.forEach(function (z, i) {
      var k = K('sam', (i === 0 ? 'Teraz Ty! Policz sam – w pamięci, na palcach albo na liczydle. ' : '') + 'Zadanie ' + (i + 1) + ' z ' + proby.length + '.', null, []);
      k.proba = z;
      ks.push(k);
    });
    ks.push(K('zapamietaj', l.regula, l.obrazek ? l.obrazek() : null, []));
    return ks;
  };

  // Tekst do czytania na głos (liczby i znaki słowami).
  L.mowa = function (k) {
    var t = k.mowa || k.tekst;
    if (k.proba) t += ' ' + (k.proba.dzialanie ? k.proba.zad.replace(/\?\s*$/, '') : k.proba.zad);
    if (k.etap === 'zapamietaj') t = 'Zapamiętaj! ' + t;
    return window.Podpowiedzi ? Podpowiedzi.mowa(t) : t;
  };

  // ------------------------------------------------------------------ własne sceny SVG

  function scenaJablka(s) {
    var R = PodpRysuj.pom, AP = 32, out = [], numery = [], x = 10, top = 52, maxH = 0;
    var pudla = s.razem
      ? [{ et: s.et, el: [].concat.apply([], s.grupy.map(function (g) { return powt(0, g.n).map(function (_, i) { return { k: g.k, skr: g.skresl && i >= g.n - g.skresl }; }); })) }]
      : s.grupy.map(function (g) { return { et: g.et, nowy: g.nowy, numery: g.numery, el: powt(0, g.n).map(function (_, i) { return { k: g.k, skr: g.skresl && i >= g.n - g.skresl }; }) }; });
    pudla.forEach(function (p, pi) {
      if (pi > 0 && s.op) { out.push(R.tekst(x + 22, top + 56, s.op, { size: 50, fill: '#2a62b5', waga: 700 })); x += 44; }
      var n = p.el.length, kol = Math.max(1, Math.min(n, 5)), rzedy = Math.max(1, Math.ceil(n / 5));
      var w = kol * AP + 30, h = rzedy * AP + 26;
      out.push('<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" rx="16" fill="rgba(255,255,255,.8)" stroke="#c9a46a" stroke-width="3"' + (s.razem ? ' class="pr-pojaw"' : '') + '/>');
      var nr = 0;
      p.el.forEach(function (e, i) {
        var cx = x + 15 + AP / 2 + (i % 5) * AP, cy = top + 13 + AP / 2 + Math.floor(i / 5) * AP;
        var cls = p.nowy ? 'pr-pop' : '', delay = p.nowy ? i * 0.08 : 0;
        out.push('<circle cx="' + cx + '" cy="' + cy + '" r="14.5" fill="' + R.JASNY[e.k] + '" stroke="' + R.KOL[e.k] + '" stroke-width="2.5"' + (cls ? ' class="' + cls + '"' : '') + R.opoz(delay) + '/>');
        out.push('<g' + (e.skr ? ' opacity=".3"' : '') + '>' + R.jablko(cx, cy + 1, cls, delay) + '</g>');
        if (e.skr) out.push('<path d="M' + (cx - 13) + ' ' + (cy - 13) + ' L' + (cx + 13) + ' ' + (cy + 13) + ' M' + (cx + 13) + ' ' + (cy - 13) + ' L' + (cx - 13) + ' ' + (cy + 13) + '" stroke="' + R.KOL.x + '" stroke-width="4" stroke-linecap="round" fill="none" class="pr-rysuj" pathLength="1"/>');
        else if (p.numery || s.numery) {
          nr++;
          numery.push('<g class="pr-pojaw"' + R.opoz(nr * 0.3) + '><circle cx="' + (cx + 11) + '" cy="' + (cy + 11) + '" r="8.5" fill="#fff" stroke="' + R.KOL.y + '" stroke-width="2"/>' +
            R.tekst(cx + 11, cy + 15.5, String(nr), { size: 12, fill: R.TUSZ, waga: 700 }) + '</g>');
        }
      });
      out = out.concat(numery); numery = [];
      if (p.et === '?') out.push(R.pytajnik(x + w / 2, top - 22, 18));
      else if (p.et) out.push(R.tekst(x + w / 2, top - 14, p.et, { size: 28, waga: 700 }));
      x += w + 18;
      maxH = Math.max(maxH, h);
    });
    var SK = 1.6;   // jabłka są drobne – cała scena powiększona
    return { svg: '<g transform="scale(' + SK + ')">' + out.join('') + '</g>', w: Math.max(x, 200) * SK, h: (top + maxH + 24) * SK };
  }

  function scenaDzialanie(s) {
    var R = PodpRysuj.pom, out = [], sz = [], suma = 0;
    s.cz.forEach(function (c) { var w = /^\d+$|^\?$/.test(c.t) ? c.t.length * 36 + 40 : 64; if (c.pod) w = Math.max(w, c.pod.length * 13 + 14); sz.push(w); suma += w; });
    var W = Math.max(R.MIN_W, suma + 40), x = (W - suma) / 2, y = 78, podpisy = s.cz.some(function (c) { return c.pod; });
    s.cz.forEach(function (c, i) {
      var cx = x + sz[i] / 2, kol = c.k ? R.KOL[c.k] : '#2a62b5', d = s.nowy ? i * 0.25 : 0, cls = s.nowy ? 'pr-pojaw' : '';
      if (c.t === '?') out.push(R.pytajnik(cx, y - 20, 30, cls, d));
      else {
        if (c.k) out.push('<rect x="' + R.n1(cx - sz[i] / 2 + 6) + '" y="' + (y - 62) + '" width="' + (sz[i] - 12) + '" height="80" rx="16" fill="' + R.JASNY[c.k] + '"' + (cls ? ' class="' + cls + '"' : '') + R.opoz(d) + '/>');
        out.push(R.tekst(cx, y, c.t, { size: 60, waga: 700, fill: kol, cls: cls, delay: d }));
      }
      if (c.pod) out.push(R.tekst(cx, y + 50, c.pod, { size: 22, waga: 700, fill: kol, cls: cls, delay: d }));
      x += sz[i];
    });
    return { svg: out.join(''), w: W, h: podpisy ? 150 : 110 };
  }

  if (window.PodpRysuj) {
    PodpRysuj.dodaj('lk-jablka', scenaJablka);
    PodpRysuj.dodaj('lk-dzialanie', scenaDzialanie);
  }

  // ------------------------------------------------------------------ zapis postępu

  // Postęp jest osobny dla każdego dziecka: pole „lekcje” w profilu dziecka (Zapis.dane.profile.dzieci[i].lekcje =
  // { ukonczone: { id: 'RRRR-MM-DD' }, wznow: { id, nr } }), zapisywane razem z profilem (pamięć przeglądarki
  // albo plik profile.json w folderze „dane”, eksport JSON). Brak pola (stare dane) = nic nie ukończone.
  // Ustawienie „czytaj sam” jest wspólne: Zapis.dane.ustawienia.lekcje.auto.
  L.dziecko = null;   // imię dziecka, które ogląda lekcje (zaznaczone na ekranie startowym)
  L.magazyn = {
    czytaj: function (imie) { var d = window.Zapis && Zapis.dane && imie ? Zapis.dziecko(imie) : null; return (d && d.lekcje) || {}; },
    zapisz: function (imie, o) {
      var d = window.Zapis && Zapis.dane && imie ? Zapis.dziecko(imie) : null;
      if (!d) return;
      d.lekcje = o;
      Zapis.zapisz('profile');
    },
    czytajWspolne: function () { return (window.Zapis && Zapis.dane && Zapis.dane.ustawienia && Zapis.dane.ustawienia.lekcje) || {}; },
    zapiszWspolne: function (o) { if (window.Zapis && Zapis.dane && Zapis.ustawienie) Zapis.ustawienie('lekcje', o); }
  };
  function stanZapisu(imie) {
    var s = JSON.parse(JSON.stringify(L.magazyn.czytaj(imie === undefined ? L.dziecko : imie) || {}));
    s.ukonczone = s.ukonczone || {};
    return s;
  }
  function zmienZapis(fn) { if (!L.dziecko) return null; var s = stanZapisu(); fn(s); L.magazyn.zapisz(L.dziecko, s); return s; }
  L.ukonczone = function (imie) { return stanZapisu(imie).ukonczone; };
  L.czytajSam = function () { return L.magazyn.czytajWspolne().auto !== false; };
  function dzis() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  // ------------------------------------------------------------------ odtwarzacz lekcji

  var el = function (tag, a, d) { return Util.el(tag, a, d); };
  L.stan = null;

  function tekstZLiczbami(kont, t) {
    kont.innerHTML = '';
    String(t).split(/(\d+|\?)/).forEach(function (cz) {
      if (!cz) return;
      if (/^\d+$/.test(cz) || cz === '?') kont.appendChild(el('b', { text: cz }));
      else kont.appendChild(document.createTextNode(cz));
    });
  }
  function liniaZapisu(l, nowa) {
    var div = el('div', { class: 'podp-linia' + (nowa ? ' nowa' : '') });
    l.split('?').forEach(function (cz, j) {
      if (j > 0) div.appendChild(el('span', { class: 'podp-okienko', text: '?' }));
      div.appendChild(document.createTextNode(cz));
    });
    return div;
  }
  function rozwiazanyZapis(k) {
    if (!k.pytanie || !L.stan.rozw[L.stan.nr]) return k.zapis;
    var zrob = false;
    return k.zapis.map(function (l) {
      if (!zrob && /=\s*\?\s*$/.test(l)) { zrob = true; return l.replace(/\?\s*$/, String(k.pytanie.odp)); }
      return l;
    });
  }
  function poDobrej(k) {
    if (k.pytanie.poDobrej) return k.pytanie.poDobrej;
    var l = k.zapis.filter(function (x) { return /=\s*\?\s*$/.test(x); }).pop();
    return 'Brawo! ' + (l ? l.replace(/\?\s*$/, String(k.pytanie.odp)) : 'To ' + k.pytanie.odp + '.');
  }

  // Wymiary scen – kroki z tymi samymi rodzajami scen mają tę samą skalę (rysunek nie skacze).
  function kluczSceny(k) {
    if (!k.rys) return '';
    return k.grupa || (Array.isArray(k.rys) ? k.rys : [k.rys]).map(function (s) { return s.typ; }).join('+');
  }
  // Sceny węższe niż standardowe 920 (kropki, jabłka, talerze, klocki, liczydło) przycinamy z boków,
  // żeby na telefonie rysunek nie był malutki. Szerokość treści odczytujemy z przesunięcia części sceny w SVG.
  var PRZYCINANE = { kropki: 1, talerze: 1, klocki: 1, 'lk-jablka': 1, liczydlo: 1 };
  function przycinana(rys) { return (Array.isArray(rys) ? rys : [rys]).every(function (s) { return PRZYCINANE[s.typ]; }); }
  function szerokoscTresci(svg) {
    var W = +(svg.match(/viewBox="0 0 ([\d.]+)/) || [0, 0])[1], min = W;
    svg.replace(/translate\(([\d.]+),/g, function (_, x) { min = Math.min(min, +x); });
    return W - 2 * min;
  }
  function wymiary(kroki) {
    var w = {};
    kroki.forEach(function (k) {
      if (!k.rys) return;
      var key = kluczSceny(k), d = PodpRysuj.wymiary(k.rys);
      w[key] = w[key] || { w: 0, h: 0, tresc: 0, tnij: true };
      w[key].w = Math.max(w[key].w, d.w); w[key].h = Math.max(w[key].h, d.h);
      if (!przycinana(k.rys)) w[key].tnij = false;
    });
    kroki.forEach(function (k) {
      var g = k.rys && w[kluczSceny(k)];
      if (g && g.tnij) g.tresc = Math.max(g.tresc, szerokoscTresci(PodpRysuj.svg(k.rys, g.w, g.h)));
    });
    return w;
  }
  L.svgSceny = function (rys, g) {
    var svg = PodpRysuj.svg(rys, g && g.w, g && g.h);
    if (g && g.tnij && g.tresc && g.tresc + 40 < g.w) {
      var cw = Math.max(g.tresc + 40, 420);
      svg = svg.replace(/viewBox="0 0 ([\d.]+) ([\d.]+)"/, function (_, W, H) { return 'viewBox="' + PodpRysuj.pom.n1((W - cw) / 2) + ' 0 ' + PodpRysuj.pom.n1(cw) + ' ' + H + '"'; });
    }
    return svg;
  };

  function q(s) { return L.stan.okno.querySelector(s); }

  function czytaj(tekst) {
    if (!window.Mowa || !Mowa.dostepna || !tekst) return;
    Mowa.zatrzymaj();
    Mowa.czytaj(tekst, q('.lk-czytaj'));
  }

  function rysuj(nr, wstecz) {
    var st = L.stan, k = st.kroki[nr], ost = nr === st.kroki.length - 1;
    var poprz = (!wstecz && nr > 0 && st.kroki[nr - 1]) ? rozwiazanyZapisDla(nr - 1) : null;
    st.nr = nr;
    if (window.Mowa) Mowa.zatrzymaj();
    q('.lk-etap').textContent = L.ETAPY[k.etap] || '';
    q('.lk-etap').dataset.etap = k.etap;
    var scena = q('.lk-scena'), wym = st.wym[kluczSceny(k)] || {};
    scena.innerHTML = k.rys ? L.svgSceny(k.rys, wym) : '';
    scena.hidden = !k.rys;
    var zap = q('.lk-zapis'), linie = rozwiazanyZapis(k);
    zap.innerHTML = '';
    linie.forEach(function (l) { zap.appendChild(liniaZapisu(l, !poprz || poprz.indexOf(l) < 0)); });
    zap.hidden = !linie.length;
    rysujPytanie(k);
    tekstZLiczbami(q('.lk-tekst'), k.tekst);
    var info = st.info[nr], odp = q('.lk-odpowiedz');
    odp.textContent = info ? info.tekst : '';
    odp.className = 'lk-odpowiedz' + (info ? ' ' + info.klasa : '');
    odp.hidden = !info;
    var kropki = q('.lk-kropki');
    kropki.innerHTML = '';
    st.kroki.forEach(function (kk, i) { kropki.appendChild(el('span', { class: 'podp-kropka' + (i === nr ? ' teraz' : i < nr ? ' byla' : '') + (kk.proba || kk.pytanie ? ' lk-kr-pyt' : '') })); });
    q('.lk-wstecz').disabled = nr === 0;
    var dalej = q('.lk-dalej');
    dalej.textContent = ost ? 'Gotowe ✔' : 'Dalej →';
    dalej.classList.toggle('ostatni', ost);
    odswiezDalej();
    if (ost) zakonczLekcje();
    else zmienZapis(function (s) { s.wznow = { id: st.l.id, nr: nr }; });
    var r = st.okno.getBoundingClientRect();
    if (r.top < 0 && st.okno.scrollIntoView) st.okno.scrollIntoView({ block: 'start' });
    var inp = q('.lk-proba input');
    if (inp && !inp.disabled) inp.focus({ preventScroll: true });
    else if (!dalej.disabled) dalej.focus({ preventScroll: true });
    if (st.auto) czytaj(L.mowa(k));
  }
  function rozwiazanyZapisDla(nr) { var stary = L.stan.nr; L.stan.nr = nr; var z = rozwiazanyZapis(L.stan.kroki[nr]); L.stan.nr = stary; return z; }

  function odswiezDalej() {
    var st = L.stan, k = st.kroki[st.nr];
    q('.lk-dalej').disabled = !!((k.pytanie || k.proba) && !st.rozw[st.nr]);
  }

  function ustawInfo(klasa, tekst, mow) {
    var st = L.stan;
    st.info[st.nr] = { klasa: klasa, tekst: tekst };
    var odp = q('.lk-odpowiedz');
    odp.textContent = tekst; odp.className = 'lk-odpowiedz ' + klasa; odp.hidden = false;
    if (st.auto && mow) czytaj(window.Podpowiedzi ? Podpowiedzi.mowa(mow) : mow);
  }

  function rysujPytanie(k) {
    var st = L.stan, kont = q('.lk-pytanie');
    kont.innerHTML = '';
    kont.hidden = !(k.pytanie || k.proba);
    if (k.pytanie) {
      var zle = st.zle[st.nr] || [];
      kont.appendChild(el('div', { class: 'lk-wybor-tytul', text: 'Wybierz odpowiedź:' }));
      var rzad = el('div', { class: 'lk-wybor' });
      k.pytanie.wybor.forEach(function (w) {
        var dobra = w === k.pytanie.odp, b = el('button', { type: 'button', class: 'btn lk-opcja', text: String(w) });
        if (st.rozw[st.nr]) { b.disabled = true; if (dobra) b.classList.add('dobra'); }
        else if (zle.indexOf(w) >= 0) { b.disabled = true; b.classList.add('zla'); }
        b.addEventListener('click', function () { wybierz(w, b); });
        rzad.appendChild(b);
      });
      kont.appendChild(rzad);
    } else if (k.proba) {
      var z = el('div', { class: 'lk-proba' }), roz = st.rozw[st.nr];
      var ip = k.proba.zad.lastIndexOf('?');   // pole wpisu w miejscu ostatniego „?” (w treści pytania też bywa „?”)
      [k.proba.zad.slice(0, ip), k.proba.zad.slice(ip + 1)].forEach(function (cz, j) {
        if (j > 0) {
          var inp = el('input', { type: 'text', class: 'odp lk-odp', maxlength: '3', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Twoja odpowiedź' });
          if (roz) { inp.value = String(k.proba.odp); inp.disabled = true; inp.classList.add(roz === 'ok' ? 'dobrze' : 'pokazane'); }
          inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sprawdz(inp); } });
          inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, ''); });
          // „Dalej” na klawiaturze ekranowej zdejmuje fokus z pola – wtedy też sprawdzamy
          inp.addEventListener('blur', function () { if (inp.value !== '' && L.stan) setTimeout(function () { sprawdz(inp); }, 0); });
          z.appendChild(inp);
        }
        if (cz) z.appendChild(el('span', { text: cz }));
      });
      kont.appendChild(z);
      if (!roz) kont.appendChild(el('button', { type: 'button', class: 'btn btn-glowny lk-sprawdz', text: 'Sprawdź ✔', onclick: function () { sprawdz(q('.lk-proba input')); } }));
    }
  }

  function wybierz(w, b) {
    var st = L.stan, k = st.kroki[st.nr];
    if (st.rozw[st.nr]) return;
    if (w === k.pytanie.odp) {
      st.rozw[st.nr] = 'ok';
      if (window.Sounds) Sounds.dobrze();
      var nr = st.nr;
      rysujPytanie(k);
      var zap = q('.lk-zapis');
      zap.innerHTML = '';
      rozwiazanyZapis(k).forEach(function (l) { zap.appendChild(liniaZapisu(l, /=\s*\d+\s*$/.test(l) && k.zapis.indexOf(l) < 0)); });
      zap.hidden = !k.zapis.length;
      var t = poDobrej(k);
      ustawInfo('dobrze', '✔ ' + t, t);
      odswiezDalej();
      if (st.nr === nr) q('.lk-dalej').focus({ preventScroll: true });
    } else {
      (st.zle[st.nr] = st.zle[st.nr] || []).push(w);
      if (window.Sounds) Sounds.zle();
      b.disabled = true; b.classList.add('zla');
      ustawInfo('zle', 'To jeszcze nie to. Spójrz na rysunek i spróbuj jeszcze raz! 🙂', 'To jeszcze nie to. Spróbuj jeszcze raz!');
    }
  }

  function sprawdz(inp) {
    var st = L.stan, k = st && st.kroki[st.nr];
    if (!st || !inp || inp.disabled || st.rozw[st.nr] || !st.okno.contains(inp)) return;
    var v = inp.value.trim();
    if (v === '' || v === st.ostatnia[st.nr]) { if (v === '') inp.focus(); return; }
    st.ostatnia[st.nr] = v;
    if (+v === k.proba.odp) {
      st.rozw[st.nr] = 'ok';
      if (!st.bledy[st.nr]) st.odRazu++;
      if (window.Sounds) Sounds.dobrze();
      if (window.Confetti) { var r = inp.getBoundingClientRect(); if (r.width) Confetti(r.left + r.width / 2, r.top + r.height / 2, 25); }
      var pochwaly = ['Dobrze! Brawo! ⭐', 'Świetnie! ✔', 'Tak jest! 🎉', 'Super, dobrze! 👍'];
      rysujPytanie(k);
      ustawInfo('dobrze', pochwaly[st.nr % pochwaly.length], 'Dobrze!');
    } else {
      st.bledy[st.nr] = (st.bledy[st.nr] || 0) + 1;
      if (window.Sounds) Sounds.zle();
      if (st.bledy[st.nr] >= 3) {
        st.rozw[st.nr] = 'pokazane';
        rysujPytanie(k);
        var dz = k.proba.dzialanie ? k.proba.dzialanie + ' = ' + k.proba.odp : k.proba.zad.replace('?', k.proba.odp);
        ustawInfo('pokazane', 'Dobra odpowiedź to ' + k.proba.odp + ' (' + dz + '). Następnym razem się uda! 💪', 'Dobra odpowiedź to ' + k.proba.odp + '.');
      } else {
        // pole czyścimy (klawiatura ekranowa dopisuje cyfry, nie zastępuje zaznaczenia); zła liczba zostaje w komunikacie
        inp.classList.add('zle'); inp.value = ''; st.ostatnia[st.nr] = ''; inp.focus();
        ustawInfo('zle', v + ' – to jeszcze nie to. Spróbuj jeszcze raz! 🙂', 'Spróbuj jeszcze raz!');
      }
    }
    odswiezDalej();
    if (st.rozw[st.nr]) q('.lk-dalej').focus({ preventScroll: true });
  }

  function zakonczLekcje() {
    var st = L.stan;
    var proby = st.kroki.filter(function (k) { return k.proba; }).length;
    var info = 'Lekcja ukończona! ⭐ Spróbuj sam – za pierwszym razem dobrze: ' + st.odRazu + ' z ' + proby + '. Reguła trafiła do zeszytu reguł 📒.';
    st.info[st.nr] = { klasa: 'koniec', tekst: info };
    var odp = q('.lk-odpowiedz');
    odp.textContent = info; odp.className = 'lk-odpowiedz koniec'; odp.hidden = false;
    if (st.ukonczona) return;
    st.ukonczona = true;
    zmienZapis(function (s) { s.ukonczone[st.l.id] = dzis(); if (s.wznow && s.wznow.id === st.l.id) delete s.wznow; });
    if (window.Sounds && Sounds.fanfara) Sounds.fanfara();
    if (window.Confetti && st.okno.getBoundingClientRect().width) Confetti(null, null, 120);
  }

  L.dalej = function () {
    var st = L.stan;
    if (!st) return;
    if (q('.lk-dalej').disabled) return;
    if (st.nr < st.kroki.length - 1) rysuj(st.nr + 1);
    else L.zamknij();
  };
  L.wstecz = function () { if (L.stan && L.stan.nr > 0) rysuj(L.stan.nr - 1, true); };
  L.powtorz = function () { if (L.stan) rysuj(L.stan.nr); };

  // Otwiera lekcję w kontenerze. o: { nr – krok startowy, los, poZamknieciu }
  L.otworz = function (id, kont, o) {
    o = o || {};
    var l = L.znajdz(id);
    if (!l) return null;
    var kroki = L.kroki(l, o.los || Math.random);
    var dzialNazwa = L.DZIALY.filter(function (d) { return d.id === l.dzial; })[0];
    var okno = el('div', { class: 'lk-okno' }, [
      el('div', { class: 'lk-gora' }, [
        el('div', { class: 'lk-naglowek' }, [
          el('div', { class: 'lk-etap' }),
          el('div', { class: 'lk-tytul', text: (dzialNazwa ? dzialNazwa.ikona + ' ' : '') + l.nazwa })
        ]),
        el('button', { type: 'button', class: 'btn btn-maly lk-zamknij', text: '✕ Spis lekcji', title: 'Wróć do spisu lekcji (lekcję można dokończyć później)' })
      ]),
      el('div', { class: 'podp-scena lk-scena' }),
      el('div', { class: 'podp-zapis lk-zapis' }),
      el('div', { class: 'lk-pytanie' }),
      el('p', { class: 'lk-odpowiedz', 'aria-live': 'polite', hidden: '' }),
      el('div', { class: 'podp-narracja lk-narracja' }, [
        el('p', { class: 'lk-tekst', 'aria-live': 'polite' }),
        el('div', { class: 'lk-mowa' }, [
          el('button', { type: 'button', class: 'btn btn-maly lk-czytaj', text: '🔈 Przeczytaj' }),
          el('label', { class: 'lk-auto', title: 'Każdy krok będzie czytany na głos od razu' }, [el('input', { type: 'checkbox', class: 'lk-auto-cb' }), ' czytaj sam'])
        ])
      ]),
      el('div', { class: 'podp-kroki lk-kropki', 'aria-hidden': 'true' }),
      el('div', { class: 'podp-przyciski lk-przyciski' }, [
        el('button', { type: 'button', class: 'btn lk-wstecz', text: '← Wstecz' }),
        el('button', { type: 'button', class: 'btn lk-powtorz', text: '↺ Powtórz', title: 'Pokaż ten krok jeszcze raz' }),
        el('button', { type: 'button', class: 'btn btn-glowny lk-dalej', text: 'Dalej →' })
      ])
    ]);
    kont.innerHTML = '';
    kont.appendChild(okno);
    var mowaOk = !!(window.Mowa && Mowa.dostepna);
    L.stan = {
      l: l, kroki: kroki, nr: 0, okno: okno, wym: wymiary(kroki), poZamknieciu: o.poZamknieciu,
      rozw: {}, zle: {}, bledy: {}, info: {}, ostatnia: {}, odRazu: 0, ukonczona: false,
      auto: mowaOk && (o.auto != null ? o.auto : L.czytajSam())
    };
    okno.querySelector('.lk-mowa').hidden = !mowaOk;
    var cb = okno.querySelector('.lk-auto-cb');
    cb.checked = L.stan.auto;
    cb.addEventListener('change', function () {
      L.stan.auto = cb.checked;
      var w = JSON.parse(JSON.stringify(L.magazyn.czytajWspolne())); w.auto = cb.checked; L.magazyn.zapiszWspolne(w);
      if (cb.checked) czytaj(L.mowa(L.stan.kroki[L.stan.nr])); else if (window.Mowa) Mowa.zatrzymaj();
    });
    okno.querySelector('.lk-czytaj').addEventListener('click', function (e) {
      if (window.Mowa) Mowa.czytaj(L.mowa(L.stan.kroki[L.stan.nr]), e.currentTarget);
    });
    okno.querySelector('.lk-dalej').addEventListener('click', L.dalej);
    okno.querySelector('.lk-wstecz').addEventListener('click', L.wstecz);
    okno.querySelector('.lk-powtorz').addEventListener('click', L.powtorz);
    okno.querySelector('.lk-zamknij').addEventListener('click', function () { L.zamknij(); });
    var start = Math.max(0, Math.min(kroki.length - 2, o.nr || 0));
    rysuj(start);
    return L.stan;
  };

  L.zamknij = function () {
    var st = L.stan;
    if (!st) return;
    if (window.Mowa) Mowa.zatrzymaj();
    L.stan = null;
    if (st.poZamknieciu) st.poZamknieciu();
  };

  // ------------------------------------------------------------------ ekran: spis lekcji i zeszyt reguł

  function kontener() { return document.getElementById('lekcje-tresc'); }

  L.renderSpis = function (kont) {
    kont = kont || kontener();
    if (!kont) return;
    L.stan = null;
    var zap = stanZapisu(), uk = zap.ukonczone;
    kont.innerHTML = '';
    var w = zap.wznow && L.znajdz(zap.wznow.id);
    var gora = el('div', { class: 'lk-spis-gora' }, [
      el('p', { class: 'drobny lk-wstep', text: (L.dziecko ? L.dziecko + ', krótkie' : 'Krótkie') + ' lekcje krok po kroku: zobacz, zrób ze mną, spróbuj sam. Bez punktów i bez pośpiechu. 🙂 Zielone kółko = lekcja już przeklikana.' }),
      el('button', { type: 'button', class: 'btn lk-btn-zeszyt', text: '📒 Zeszyt reguł', onclick: function () { L.renderZeszyt(kont); } })
    ]);
    kont.appendChild(gora);
    if (w && !uk[w.id]) {
      kont.appendChild(el('div', { class: 'karta lk-wznow' }, [
        el('span', { text: '⏸ Nieskończona lekcja: ' }), el('b', { text: w.nazwa }),
        el('button', { type: 'button', class: 'btn btn-glowny', text: 'Dokończ ▶', onclick: function () { otworzNaEkranie(w.id, zap.wznow.nr); } })
      ]));
    }
    L.DZIALY.forEach(function (d) {
      var lekcje = L.wDziale(d.id), ile = lekcje.filter(function (l) { return uk[l.id]; }).length;
      var karta = el('div', { class: 'karta lk-dzial lk-dzial-' + d.id }, [
        el('h2', {}, [d.ikona + ' ' + d.nazwa + ' ', el('span', { class: 'lk-licznik', text: ile + ' / ' + lekcje.length + ' ⭐' })])
      ]);
      var siatka = el('div', { class: 'lk-siatka' });
      lekcje.forEach(function (l, i) {
        var zrobiona = !!uk[l.id], wTrakcie = !zrobiona && zap.wznow && zap.wznow.id === l.id;
        siatka.appendChild(el('button', {
          type: 'button', class: 'lk-lekcja' + (zrobiona ? ' zrobiona' : ''), 'data-id': l.id,
          'aria-label': 'Lekcja ' + (i + 1) + ': ' + l.nazwa + (zrobiona ? ' – ukończona' : wTrakcie ? ' – w trakcie' : ' – nieukończona'),
          onclick: function () { otworzNaEkranie(l.id, wTrakcie ? zap.wznow.nr : 0); }
        }, [
          el('span', { class: 'lk-nr', text: String(i + 1), 'aria-hidden': 'true' }),
          el('span', { class: 'lk-opis' }, [el('b', { text: l.nazwa }), el('span', { class: 'lk-krotko', text: l.krotko })]),
          el('span', { class: 'lk-znak', text: zrobiona ? '✔⭐' : wTrakcie ? '⏸' : '▶', title: zrobiona ? 'Ukończona' : wTrakcie ? 'W trakcie' : 'Zacznij' })
        ]));
      });
      karta.appendChild(siatka);
      kont.appendChild(karta);
    });
  };

  L.renderZeszyt = function (kont) {
    kont = kont || kontener();
    if (!kont) return;
    var uk = stanZapisu().ukonczone;
    kont.innerHTML = '';
    kont.appendChild(el('div', { class: 'lk-spis-gora' }, [
      el('button', { type: 'button', class: 'btn btn-maly', text: '← Spis lekcji', onclick: function () { L.renderSpis(kont); } }),
      el('h2', { class: 'lk-zeszyt-tytul', text: '📒 Zeszyt reguł' })
    ]));
    var ile = LISTA.filter(function (l) { return uk[l.id]; }).length;
    kont.appendChild(el('p', { class: 'drobny lk-wstep', text: ile ? 'Reguły z ukończonych lekcji (' + ile + ' z ' + LISTA.length + '). Kliknij regułę, żeby ją usłyszeć.' : 'Zeszyt jest jeszcze pusty. Ukończ pierwszą lekcję, a jej reguła pojawi się tutaj!' }));
    L.DZIALY.forEach(function (d) {
      var karta = el('div', { class: 'karta lk-zeszyt lk-dzial-' + d.id }, [el('h2', { text: d.ikona + ' ' + d.nazwa })]);
      L.wDziale(d.id).forEach(function (l) {
        if (uk[l.id]) {
          var rys = l.obrazek ? el('div', { class: 'lk-regula-rys', html: PodpRysuj.svg(l.obrazek()) }) : null;
          karta.appendChild(el('button', {
            type: 'button', class: 'lk-regula',
            onclick: function (e) { if (window.Mowa && Mowa.dostepna) Mowa.czytaj(Podpowiedzi.mowa(l.regula), null); }
          }, [rys, el('span', {}, [el('b', { text: l.nazwa }), el('span', { text: l.regula })])]));
        } else karta.appendChild(el('div', { class: 'lk-regula zakryta', text: '🔒 ' + l.nazwa + ' – ukończ lekcję, żeby odkryć regułę.' }));
      });
      kont.appendChild(karta);
    });
  };

  // Panel rodzica: które lekcje są ukończone.
  L.renderPanel = function (kont) {
    if (!kont) return;
    kont.innerHTML = '';
    var dzieci = (window.Zapis && Zapis.dane && Zapis.dzieci) ? Zapis.dzieci().map(function (d) { return d.imie; }) : [];
    kont.appendChild(el('p', { class: 'drobny', text: 'Lekcje przeklikane do końca przez każde dziecko (lekcje nie liczą się do tablicy wyników).' }));
    if (!dzieci.length) { kont.appendChild(el('p', { text: 'Nie ma jeszcze dzieci.' })); return; }
    dzieci.forEach(function (imie) {
      var uk = stanZapisu(imie).ukonczone;
      var ile = LISTA.filter(function (l) { return uk[l.id]; }).length;
      var blok = el('div', { class: 'lk-panel-dziecko', 'data-imie': imie }, [el('p', {}, [el('b', { text: imie }), document.createTextNode(': ukończone lekcje ' + ile + ' z ' + LISTA.length)])]);
      if (ile) {
        var ul = el('ul', { class: 'lk-panel-lista' });
        L.DZIALY.forEach(function (d) {
          var lekcje = L.wDziale(d.id), zrob = lekcje.filter(function (l) { return uk[l.id]; });
          ul.appendChild(el('li', {}, [
            el('b', { text: d.ikona + ' ' + d.nazwa + ': ' + zrob.length + '/' + lekcje.length }),
            document.createTextNode(zrob.length ? ' – ' + zrob.map(function (l) { return l.nazwa + ' (' + uk[l.id] + ')'; }).join(', ') : '')
          ]));
        });
        blok.appendChild(ul);
      }
      kont.appendChild(blok);
    });
  };

  function otworzNaEkranie(id, nr) {
    var kont = kontener();
    if (!kont) return;
    L.otworz(id, kont, { nr: nr, poZamknieciu: function () { L.renderSpis(kont); window.scrollTo(0, 0); } });
  }
  L.otworzNaEkranie = otworzNaEkranie;

  // Lekcje – jak inne działy – dla zaznaczonego dziecka (bez imienia: ten sam komunikat co przy innych działach).
  L.pokaz = function () {
    if (!document.getElementById('ekran-lekcje')) return false;
    if (window.App && App.wymagajImienia && !App.wymagajImienia()) return false;
    L.dziecko = (window.App && App.wybrane) || null;
    var t = document.getElementById('lekcje-dla');
    if (t) t.textContent = L.dziecko ? ' · ' + L.dziecko : '';
    if (window.App && App.pokazEkran) App.pokazEkran('lekcje');
    L.renderSpis();
    return true;
  };

  // ------------------------------------------------------------------ wpięcie w aplikację

  function init() {
    var start = document.getElementById('ekran-start');
    if (!start || document.getElementById('ekran-lekcje')) return;
    var wroc = el('button', { type: 'button', class: 'btn btn-maly', text: '← Wróć' });
    var sek = el('section', { id: 'ekran-lekcje', class: 'ekran', hidden: '' }, [
      el('div', { class: 'naglowek' }, [wroc, el('h1', {}, ['🎓 Lekcje – jak liczyć?', el('span', { id: 'lekcje-dla', class: 'lk-dla' })])]),
      el('div', { id: 'lekcje-tresc' })
    ]);
    var po = document.getElementById('ekran-galeria') || start;
    po.parentNode.insertBefore(sek, po.nextSibling);
    wroc.addEventListener('click', function () {
      if (L.stan) { L.zamknij(); return; }
      if (window.App && App.renderStart) App.renderStart();
    });
    var btn = document.getElementById('btn-lekcje');
    if (btn) btn.addEventListener('click', L.pokaz);
    document.addEventListener('keydown', function (e) {
      if (!L.stan || document.body.dataset.ekran !== 'lekcje' || e.defaultPrevented) return;
      if (e.target && e.target.matches && e.target.matches('input, textarea')) return;
      var d = document.getElementById('dialog'), p = document.getElementById('podpowiedz');
      if ((d && !d.hidden) || (p && !p.hidden)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); L.dalej(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); L.wstecz(); }
    });
    // panel rodzica: lista ukończonych lekcji (jeśli w index.html jest miejsce #panel-lekcje)
    new MutationObserver(function () {
      var pl = document.getElementById('panel-lekcje');
      if (document.body.dataset.ekran === 'panel' && pl) L.renderPanel(pl);
      if (document.body.dataset.ekran !== 'lekcje' && L.stan && L.stan.okno && document.getElementById('lekcje-tresc') && document.getElementById('lekcje-tresc').contains(L.stan.okno)) L.stan = null;
    }).observe(document.body, { attributes: true, attributeFilter: ['data-ekran'] });
  }

  window.Lekcje = L;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
