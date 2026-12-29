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
   i przełącznik „Czytaj mi” (każdy krok czytany od razu; klucz zapisu: ustawienia.lekcje.auto).
   Postęp (ukończone lekcje, miejsce do wznowienia) – osobno dla każdego dziecka, w jego profilu (pole „lekcje”);
   lekcje otwierają się tylko dla zaznaczonego imienia. „Czytaj sam” – wspólne, Zapis.dane.ustawienia.lekcje.
   Lekcje nie liczą się do tablicy wyników. */
(function () {
  'use strict';

  var L = {};
  var MI = '−', RAZY = '×';

  // Działy w kolejności klas (najpierw te, które zaczynają się w klasie 1); lekcje w dziale – też według klasy (pole kl).
  L.DZIALY = [
    { id: 'dodawanie', nazwa: 'Dodawanie', ikona: '➕' },
    { id: 'odejmowanie', nazwa: 'Odejmowanie', ikona: '➖' },
    { id: 'liczby', nazwa: 'Liczby i ich własności', ikona: '🔢' },
    { id: 'wzory', nazwa: 'Wzory i porządki', ikona: '🔴' },
    { id: 'geometria', nazwa: 'Geometria', ikona: '📐' },
    { id: 'dane', nazwa: 'Odczytywanie danych', ikona: '📊' },
    // działy z lekcjami w js/lekcje-dzialy.js – wplecione według klas (pierwsza lekcja działu)
    { id: 'zegar', nazwa: 'Zegar i czas', ikona: '🕐' },
    { id: 'pieniadze', nazwa: 'Pieniądze', ikona: '💰' },
    { id: 'kalendarz', nazwa: 'Kalendarz', ikona: '📅' },
    { id: 'mnozenie', nazwa: 'Mnożenie', ikona: '✖️' },
    { id: 'tabliczka', nazwa: 'Mistrz tabliczki – sztuczki', ikona: '🏅' },
    { id: 'dzielenie', nazwa: 'Dzielenie', ikona: '➗' },
    { id: 'ulamki', nazwa: 'Ułamki', ikona: '🍕' },
    { id: 'termometr', nazwa: 'Termometr', ikona: '🌡️' },
    { id: 'dwakroki', nazwa: 'Zadania na dwa kroki', ikona: '👣' },
    { id: 'miary', nazwa: 'Miary', ikona: '📏' },
    { id: 'duze', nazwa: 'Duże liczby', ikona: '💯' },
    { id: 'reszta', nazwa: 'Dzielenie z resztą', ikona: '🧺' },
    { id: 'kolejnosc', nazwa: 'Kolejność działań', ikona: '🧮' }
  ];
  // klasy lekcji czterech działań (nowe lekcje mają kl w danych)
  var KLASY = {
    'dod-dziesiatki': 2, 'dod-dwucyfrowe': 2, 'odj-dwucyfrowe': 2, 'odj-sprawdzenie': 2,
    'mn-grupy': 2, 'mn-tablica': 2, 'mn-latwe': 2, 'mn-zero-jeden': 2, 'mn-tabliczka': 2, 'mn-rozklad': 3,
    'dz-rozdawanie': 2, 'dz-mieszczenie': 2, 'dz-rodzina': 2, 'dz-specjalne': 3
  };
  L.ETAPY = {
    poco: '1. Po co to jest?', pokaz: '2. Zobacz', zapis: '3. Zapis',
    zrob: '4. Zrób ze mną', sam: '5. Teraz Ty', zapamietaj: '6. Zapamiętaj'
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
  function lekcja(l) { if (!l.kl) l.kl = KLASY[l.id] || 1; LISTA.push(l); }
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
        K('poco', 'Wyszło Ci, że 12 − 5 = 7. Skąd wiadomo, że dobrze? Można to sprawdzić!', null, ['12 − 5 = 7']),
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

  // ============ LICZBY I ICH WŁASNOŚCI ============
  // pomocnicy scen tematów (sceny rysuje się niżej: lk-figury, lk-linijka, lk-obwod, lk-kratki, lk-ulamek, lk-wykres…)
  function sc(typ, o) { var s = { typ: typ }; if (o) for (var x in o) s[x] = o[x]; return s; }
  function wyb(lista, o) { var p = { wybor: lista }; if (o) for (var x in o) p[x] = o[x]; return p; }
  function losZ(los, t) { return t[Math.floor(los() * t.length)]; }

  lekcja({
    id: 'lb-parzyste', dzial: 'liczby', kl: 1, nazwa: 'Parzyste i nieparzyste', krotko: 'Czy każdy ma parę?',
    regula: 'Liczba parzysta da się podzielić na pary bez reszty. Parzyste kończą się na 0, 2, 4, 6 albo 8.',
    obrazek: function () { return kropki([rz(4, 'a'), rz(4, 'a')]); },
    kroki: function () {
      return [
        K('poco', 'Dzieci idą na wycieczkę parami. Jest ich 7. Czy każde dziecko będzie miało parę?', kropki([rz(4, 'a', { nowy: true }), rz(3, 'b', { nowy: true })])),
        K('pokaz', 'Ustawiamy dzieci parami: jedno nad drugim. Jedno dziecko zostało samo – nie ma pary. Liczba 7 jest nieparzysta.',
          kropki([rz(4, 'a', { kolory: ['a', 'a', 'a', 'x'], zazn: [3] }), rz(3, 'b')])),
        K('pokaz', 'Gdyby dzieci było 8, każde miałoby parę. Liczba 8 jest parzysta – dzieli się na pary bez reszty.',
          kropki([rz(4, 'a'), rz(4, 'b', { nowy: true, noweOd: 3 })])),
        K('pokaz', 'Na osi parzyste i nieparzyste stoją na zmianę: parzysta, nieparzysta, parzysta… Niebieskie są parzyste.',
          sc('lk-os', { od: 0, do: 20, co: 2, wszystkie: true, punkty: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map(function (v) { return { v: v, k: 'a' }; }) })),
        K('zapis', 'Zapamiętaj ostatnie cyfry. Parzyste kończą się na 0, 2, 4, 6, 8. Nieparzyste – na 1, 3, 5, 7, 9.', null,
          ['parzyste: 0, 2, 4, 6, 8, 10, 12…', 'nieparzyste: 1, 3, 5, 7, 9, 11…']),
        K('pokaz', 'Duża liczba? Nie trzeba ustawiać par! Wystarczy spojrzeć na ostatnią cyfrę. 36 kończy się na 6, więc jest parzysta.',
          dz([['3', 'g'], ['6', 'a', 'ostatnia cyfra']], true)),
        P('zrob', 'Czy 14 jest liczbą parzystą? Ustaw kropki parami albo spójrz na ostatnią cyfrę.', kropki([rz(7, 'a'), rz(7, 'b')]), [], 'parzysta',
          wyb(['parzysta', 'nieparzysta'], { staly: true, poDobrej: 'Brawo! 14 kończy się na 4 – jest parzysta.' })),
        P('zrob', 'A 23? Jaka to liczba?', null, [], 'nieparzysta', wyb(['parzysta', 'nieparzysta'], { staly: true, poDobrej: 'Brawo! 23 kończy się na 3 – jest nieparzysta.' })),
        P('zrob', 'Jaka liczba parzysta jest zaraz po 18?', null, ['18 + 2 = ?'], 20)
      ];
    },
    proba: function (los) {
      var n = los1(los, 3, 60), par = los() < 0.5, odp = par ? (n % 2 ? n + 1 : n + 2) : (n % 2 ? n + 2 : n + 1);
      return { zad: 'Jaka liczba ' + (par ? 'parzysta' : 'nieparzysta') + ' jest zaraz po ' + n + '? ?', odp: odp, dzialanie: n + ' + ' + (odp - n) };
    }
  });

  lekcja({
    id: 'lb-ciagi', dzial: 'liczby', kl: 1, nazwa: 'Jaka liczba jest następna?', krotko: '2, 4, 6, 8, ?',
    regula: 'W ciągu liczb sprawdź, o ile zmienia się każda liczba – i zrób tak samo jeszcze raz.',
    obrazek: function () { return sc('lk-ciag', { liczby: [2, 4, 6, 8, 10], roznice: ['+2', '+2', '+2', '+2'] }); },
    kroki: function () {
      return [
        K('poco', 'Żabka skacze po kamieniach z numerami 2, 4, 6, 8. Na którym kamieniu wyląduje teraz?', sc('lk-ciag', { liczby: [2, 4, 6, 8, '?'] })),
        K('pokaz', 'Sprawdzamy, o ile rośnie każda liczba: z 2 na 4 – o 2, z 4 na 6 – o 2, z 6 na 8 – o 2. Zawsze o 2!',
          sc('lk-ciag', { liczby: [2, 4, 6, 8, '?'], roznice: ['+2', '+2', '+2', '?'] })),
        K('zapis', 'Robimy jeszcze jeden taki sam skok: do 8 dodajemy 2. Następna liczba to 10.', sc('lk-ciag', { liczby: [2, 4, 6, 8, 10], roznice: ['+2', '+2', '+2', '+2'] }), ['8 + 2 = 10']),
        K('pokaz', 'Ciąg może też maleć. 50, 45, 40, 35 – za każdym razem o 5 mniej. Następna będzie 30.',
          sc('lk-ciag', { liczby: [50, 45, 40, 35, 30], roznice: ['−5', '−5', '−5', '−5'] }), ['35 − 5 = 30']),
        P('zrob', 'O ile rosną te liczby? Jaka będzie następna?', sc('lk-ciag', { liczby: [5, 10, 15, 20, '?'], roznice: ['+5', '+5', '+5', '?'] }), ['20 + 5 = ?'], 25),
        P('zrob', 'Ten ciąg maleje. Jaka liczba będzie następna?', sc('lk-ciag', { liczby: [30, 27, 24, 21, '?'] }), ['21 − 3 = ?'], 18),
        K('pokaz', 'Uwaga, sprytny ciąg! 1, 2, 4, 7 – skoki rosną: o 1, o 2, o 3. Następny skok będzie o 4.',
          sc('lk-ciag', { liczby: [1, 2, 4, 7, '?'], roznice: ['+1', '+2', '+3', '+4'] })),
        P('zrob', 'Jaka liczba będzie po 7 w ciągu 1, 2, 4, 7?', sc('lk-ciag', { liczby: [1, 2, 4, 7, '?'], roznice: ['+1', '+2', '+3', '?'] }), ['7 + 4 = ?'], 11)
      ];
    },
    proba: function (los) {
      var d = losZ(los, [2, 3, 4, 5, 10]), dol = los() < 0.4, a = dol ? los1(los, 4 * d, 4 * d + 20) : los1(los, 1, 30), t = [];
      for (var i = 0; i < 4; i++) t.push(dol ? a - i * d : a + i * d);
      var ost = t[3], odp = dol ? ost - d : ost + d;
      return { zad: t.join(', ') + ', ?', odp: odp, dzialanie: ost + (dol ? ' − ' : ' + ') + d };
    }
  });

  lekcja({
    id: 'lb-os', dzial: 'liczby', kl: 2, nazwa: 'Oś liczbowa', krotko: 'Co ile są kreski?',
    regula: 'Na osi najpierw sprawdzam, co ile są podpisy i kreski. Potem liczę kroki od najbliższej podpisanej liczby.',
    obrazek: function () { return sc('lk-os', { od: 0, do: 20, co: 5, punkty: [{ v: 13, k: 'b' }] }); },
    kroki: function () {
      return [
        K('poco', 'Oś liczbowa to jak linijka dla liczb: małe liczby są po lewej, duże po prawej. Każda liczba ma na niej swoje miejsce.', sc('lk-os', { od: 0, do: 20, co: 5 })),
        K('pokaz', 'Najpierw sprawdź podpisy: 0, 5, 10, 15, 20. Między dwoma podpisami jest 5 kroków – więc każda mała kreska to 1.',
          sc('lk-os', { od: 0, do: 20, co: 5, luki: [{ z: 10, na: 11, et: '1' }, { z: 11, na: 12, et: '1' }, { z: 12, na: 13, et: '1' }, { z: 13, na: 14, et: '1' }, { z: 14, na: 15, et: '1' }] })),
        K('pokaz', 'Gdzie jest 13? Zaczynamy od podpisanej liczby tuż przed nią, czyli od 10, i robimy 3 kroki w prawo.',
          sc('lk-os', { od: 0, do: 20, co: 5, luki: [{ z: 10, na: 11 }, { z: 11, na: 12 }, { z: 12, na: 13 }], punkty: [{ v: 13, k: 'b' }] })),
        K('zapis', 'Czytanie osi w trzech krokach.', null, ['1. Co ile są podpisy i kreski.', '2. Podpisana liczba obok kropki.', '3. Liczę kroki w prawo albo w lewo.']),
        P('zrob', 'Jaką liczbę pokazuje kropka?', sc('lk-os', { od: 0, do: 20, co: 5, punkty: [{ v: 17, k: 'b', pyt: true }] }), [], 17, { odczyt: true }),
        K('pokaz', 'Uwaga, pułapka! Tu podpisy są co 10, a między nimi są tylko 2 kroki. Każda kreska to nie 1, tylko 5!',
          sc('lk-os', { od: 0, do: 50, krok: 5, co: 10, luki: [{ z: 20, na: 25, et: '5', k: 'x' }, { z: 25, na: 30, et: '5', k: 'x' }] })),
        P('zrob', 'Jaką liczbę pokazuje kropka? Kreski są co 5.', sc('lk-os', { od: 0, do: 50, krok: 5, co: 10, punkty: [{ v: 35, k: 'b', pyt: true }] }), [], 35, { odczyt: true, wybor: [35, 31, 33] }),
        P('zrob', 'A tu? Spójrz, co ile są kreski.', sc('lk-os', { od: 0, do: 100, krok: 10, co: 50, punkty: [{ v: 70, k: 'b', pyt: true }] }), [], 70, { odczyt: true, wybor: [70, 52, 60] })
      ];
    },
    proba: function (los) {
      var t = losZ(los, [{ do: 20, krok: 1, co: 5 }, { do: 50, krok: 5, co: 10 }, { do: 100, krok: 10, co: 50 }, { do: 10, krok: 1, co: 5 }]), mozliwe = [];
      for (var x = t.krok; x < t.do; x += t.krok) if (x % t.co) mozliwe.push(x);
      var v = losZ(los, mozliwe);
      return { zad: 'Jaką liczbę pokazuje kropka? ?', odp: v, klucz: t.do + ':' + v, fakt: true,
        rys: sc('lk-os', { od: 0, do: t.do, krok: t.krok, co: t.co, punkty: [{ v: v, k: 'b', pyt: true }] }) };
    }
  });

  lekcja({
    id: 'lb-porownaj', dzial: 'liczby', kl: 1, nazwa: 'Większa czy mniejsza? Znaki < = >', krotko: 'Dziób do większej liczby.',
    regula: 'Znak „większe” albo „mniejsze” otwiera się do większej liczby, a czubkiem wskazuje mniejszą. Porównuję najpierw dziesiątki, potem jedności.',
    obrazek: function () { return dz([['7', 'a'], '>', ['4', 'b']]); },
    kroki: function () {
      return [
        K('poco', 'Ola ma 7 naklejek, a Kuba 4. Kto ma więcej? Matematycy mają na to krótkie znaki.', kropki([rz(7, 'a', { podpis: 'Ola', nowy: true }), rz(4, 'b', { podpis: 'Kuba', nowy: true })])),
        K('pokaz', 'Znak jest jak dziób głodnego ptaka: zawsze otwiera się w stronę większej liczby. 7 jest większe niż 4.',
          dz([['7', 'a', 'więcej'], '>', ['4', 'b', 'mniej']], true)),
        K('zapis', 'Można zapisać w obie strony. Czubek znaku zawsze wskazuje mniejszą liczbę. Gdy liczby są równe, piszemy znak równości.',
          dz([['4', 'b', 'mniej'], '<', ['7', 'a', 'więcej']], true), ['7 > 4 – 7 jest większe niż 4', '4 < 7 – 4 jest mniejsze niż 7', '5 = 5']),
        K('pokaz', 'Liczby dwucyfrowe? Najpierw patrzymy na dziesiątki. 38 ma 3 dziesiątki, a 52 ma 5 dziesiątek. Więc 38 jest mniejsze.',
          dz([['3', 'a', 'dziesiątki'], ['8', 'g'], '<', ['5', 'a', 'dziesiątki'], ['2', 'g']], true), ['38 < 52']),
        K('pokaz', 'Gdy dziesiątki są takie same, patrzymy na jedności. 46 i 43: dziesiątki równe, a 6 jedności to więcej niż 3.',
          dz([['4', 'g'], ['6', 'b', 'jedności'], '>', ['4', 'g'], ['3', 'b', 'jedności']], true), ['46 > 43']),
        P('zrob', 'Jaki znak wstawisz między 9 i 12?', null, ['9 ? 12'], '<', wyb(['<', '=', '>'], { staly: true, zapisPo: ['9 < 12'], poDobrej: 'Brawo! 9 jest mniejsze niż 12.' })),
        P('zrob', 'Jaki znak wstawisz między 54 i 45? Uważaj – te same cyfry!', null, ['54 ? 45'], '>', wyb(['<', '=', '>'], { staly: true, zapisPo: ['54 > 45'], poDobrej: 'Brawo! 5 dziesiątek to więcej niż 4 dziesiątki.' })),
        P('zrob', 'A między 7 dodać 3 i liczbą 10?', null, ['7 + 3 ? 10'], '=', wyb(['<', '=', '>'], { staly: true, zapisPo: ['7 + 3 = 10'], poDobrej: 'Brawo! Po obu stronach jest 10.' }))
      ];
    },
    proba: function (los) {
      var a = los1(los, 1, 8), b = los1(los, a + 1, 9);
      var t = [a * 10 + b, b * 10 + a, (a + b) * 10 + (a + b) % 10];   // trzecia: inna liczba dziesiątek
      if (t[2] > 99) t[2] = 10 + (a + b) % 10;
      t = tasuj(t, los);
      var naj = los() < 0.5;
      return { zad: 'Która liczba jest ' + (naj ? 'największa' : 'najmniejsza') + ': ' + t[0] + ', ' + t[1] + ' czy ' + t[2] + '? ?', odp: naj ? Math.max.apply(null, t) : Math.min.apply(null, t), fakt: true };
    }
  });

  lekcja({
    id: 'lb-zaokr', dzial: 'liczby', kl: 3, nazwa: 'Zaokrąglanie do dziesiątek', krotko: '38 to około 40.',
    regula: 'Zaokrąglając do dziesiątek patrzę na jedności: 0–4 – w dół, 5–9 – w górę.',
    obrazek: function () { return sc('lk-os', { od: 30, do: 40, co: 10, wszystkie: true, punkty: [{ v: 38, k: 'b' }], luki: [{ z: 38, na: 40, et: '2' }] }); },
    kroki: function () {
      return [
        K('poco', 'Bluza kosztuje 38 złotych. Mama mówi: „około 40 złotych”. Tak właśnie zaokrąglamy – mówimy okrągłą liczbę bliską prawdziwej.', null, ['38 zł – około 40 zł']),
        K('pokaz', '38 leży między dwiema pełnymi dziesiątkami: 30 i 40.', sc('lk-os', { od: 30, do: 40, co: 10, wszystkie: true, punkty: [{ v: 38, k: 'b' }] })),
        K('pokaz', 'Do 40 są tylko 2 kroki, a do 30 aż 8 kroków. Bliżej do 40 – więc 38 zaokrąglamy do 40.',
          sc('lk-os', { od: 30, do: 40, co: 10, wszystkie: true, punkty: [{ v: 38, k: 'b' }], luki: [{ z: 38, na: 40, et: '2 kroki', k: 'c' }, { z: 38, na: 30, et: '8 kroków', k: 'x' }] })),
        K('zapis', 'Szybki sposób: patrzymy na cyfrę jedności. 0, 1, 2, 3, 4 – zaokrąglamy w dół. 5, 6, 7, 8, 9 – w górę.', null,
          ['43 ≈ 40 (3 – w dół)', '47 ≈ 50 (7 – w górę)', '≈ czytamy „około”']),
        K('pokaz', 'A 45? Jest dokładnie w połowie drogi. Umawiamy się: piątkę zaokrąglamy w górę, więc 45 to około 50.',
          sc('lk-os', { od: 40, do: 50, co: 10, wszystkie: true, punkty: [{ v: 45, k: 'd' }], luki: [{ z: 45, na: 50, et: 'w górę', k: 'c' }] }), ['45 ≈ 50']),
        P('zrob', 'Zaokrąglij 62 do pełnych dziesiątek.', sc('lk-os', { od: 60, do: 70, co: 10, wszystkie: true, punkty: [{ v: 62, k: 'b' }] }), [], 60, wyb([60, 70], { staly: true, odczyt: true, poDobrej: 'Brawo! 2 jedności – w dół, 62 to około 60.' })),
        P('zrob', 'Zaokrąglij 85 do pełnych dziesiątek.', null, [], 90, wyb([80, 90], { staly: true, odczyt: true, poDobrej: 'Brawo! 5 jedności – w górę, 85 to około 90.' })),
        P('zrob', 'Zaokrąglij 19 do pełnych dziesiątek.', null, [], 20, wyb([10, 20], { staly: true, odczyt: true, poDobrej: 'Brawo! 9 jedności – w górę, 19 to około 20.' }))
      ];
    },
    proba: function (los) {
      var n = los1(los, 1, 9) * 10 + los1(los, 1, 9);
      return { zad: 'Zaokrąglij ' + n + ' do pełnych dziesiątek: ?', odp: Math.round(n / 10) * 10, fakt: true };
    }
  });

  // ============ GEOMETRIA ============

  var NAZWY_FIG = { kolo: 'koło', trojkat: 'trójkąt', kwadrat: 'kwadrat', prostokat: 'prostokąt' };
  var MN_FIG = { kolo: 'kół', trojkat: 'trójkątów', kwadrat: 'kwadratów' };

  lekcja({
    id: 'g-figury', dzial: 'geometria', kl: 1, nazwa: 'Koło, trójkąt, kwadrat, prostokąt', krotko: 'Kwadrat to też prostokąt!',
    regula: 'Koło nie ma rogów. Trójkąt ma 3 boki. Kwadrat ma 4 równe boki. Prostokąt ma 4 boki i 4 proste rogi – kwadrat to też prostokąt.',
    obrazek: function () { return sc('lk-figury', { figury: [{ f: 'kolo', et: 'koło' }, { f: 'trojkat', et: 'trójkąt' }, { f: 'kwadrat', et: 'kwadrat' }, { f: 'prostokat', et: 'prostokąt' }] }); },
    kroki: function () {
      return [
        K('poco', 'Figury są wszędzie: talerz jest okrągły jak koło, kawałek pizzy przypomina trójkąt, a okno – prostokąt. Poznajmy je!',
          sc('lk-figury', { figury: [{ f: 'kolo', nowy: true }, { f: 'trojkat', nowy: true }, { f: 'kwadrat', nowy: true }, { f: 'prostokat', nowy: true }] })),
        K('pokaz', 'Koło jest okrągłe. Nie ma rogów ani prostych boków.', sc('lk-figury', { figury: [{ f: 'kolo', et: 'koło', nowy: true }] })),
        K('pokaz', 'Trójkąt ma 3 proste boki i 3 rogi. Stąd nazwa: trzy kąty.', sc('lk-figury', { figury: [{ f: 'trojkat', et: 'trójkąt', k: 'b', boki: true }] })),
        K('pokaz', 'Kwadrat ma 4 boki i wszystkie są tak samo długie. Wszystkie rogi są proste, jak róg kartki.', sc('lk-figury', { figury: [{ f: 'kwadrat', et: 'kwadrat', k: 'c', boki: true }] })),
        K('pokaz', 'Prostokąt też ma 4 boki i 4 proste rogi. Boki naprzeciwko siebie są równe: dwa dłuższe i dwa krótsze.', sc('lk-figury', { figury: [{ f: 'prostokat', et: 'prostokąt', k: 'd', boki: true }] })),
        K('zapis', 'Ciekawostka: kwadrat to też prostokąt! To taki prostokąt, który ma wszystkie boki równe.',
          sc('lk-figury', { figury: [{ f: 'prostokat', et: 'prostokąt', k: 'd' }, { f: 'kwadrat', et: 'kwadrat', k: 'c' }] }), ['kwadrat = prostokąt o równych bokach']),
        P('zrob', 'Jak nazywa się ta figura?', sc('lk-figury', { figury: [{ f: 'trojkat', k: 'b' }] }), [], 'trójkąt', wyb(['koło', 'trójkąt', 'kwadrat', 'prostokąt'], { staly: true })),
        P('zrob', 'A ta? Boki nie są wszystkie równe.', sc('lk-figury', { figury: [{ f: 'prostokat', k: 'd' }] }), [], 'prostokąt', wyb(['koło', 'trójkąt', 'kwadrat', 'prostokąt'], { staly: true })),
        P('zrob', 'Czy kwadrat jest też prostokątem?', sc('lk-figury', { figury: [{ f: 'kwadrat', k: 'c' }] }), [], 'tak', wyb(['tak', 'nie'], { staly: true, poDobrej: 'Brawo! Kwadrat ma 4 proste rogi, więc jest prostokątem – o równych bokach.' }))
      ];
    },
    proba: function (los) {
      var figury = [], typy = ['kolo', 'trojkat', 'kwadrat', 'prostokat'];
      for (var i = 0; i < 5; i++) figury.push({ f: losZ(los, typy) });
      var pyt = losZ(los, ['kolo', 'trojkat', 'kwadrat']);
      return { zad: 'Ile jest ' + MN_FIG[pyt] + ' na obrazku? ?', odp: figury.filter(function (f) { return f.f === pyt; }).length, fakt: true, licz: pyt,
        klucz: pyt + figury.map(function (f) { return f.f; }).join(), rys: sc('lk-figury', { figury: figury }) };
    }
  });

  lekcja({
    id: 'g-boki', dzial: 'geometria', kl: 1, nazwa: 'Boki i wierzchołki', krotko: 'Róg to wierzchołek.',
    regula: 'Wierzchołek to róg figury. Bok to kreska od wierzchołka do wierzchołka. Figura ma tyle boków, ile wierzchołków.',
    obrazek: function () { return sc('lk-figury', { figury: [{ f: 'wielo', n: 5, boki: true, wierzch: true, numery: false }] }); },
    kroki: function () {
      return [
        K('poco', 'Jak opisać figurę komuś, kto jej nie widzi? Wystarczy powiedzieć, ile ma boków i wierzchołków.', sc('lk-figury', { figury: [{ f: 'trojkat' }, { f: 'wielo', n: 5, k: 'c' }, { f: 'wielo', n: 6, k: 'd' }] })),
        K('pokaz', 'Wierzchołek to róg figury – miejsce, w którym spotykają się dwa boki. Trójkąt ma 3 wierzchołki.', sc('lk-figury', { figury: [{ f: 'trojkat', wierzch: true }] })),
        K('pokaz', 'Bok to prosta kreska od jednego wierzchołka do następnego. Trójkąt ma 3 boki.', sc('lk-figury', { figury: [{ f: 'trojkat', boki: true }] })),
        K('pokaz', 'Liczymy po kolei dookoła figury i zaczynamy od jednego miejsca, żeby niczego nie policzyć dwa razy. Prostokąt ma 4 boki.', sc('lk-figury', { figury: [{ f: 'prostokat', k: 'b', boki: true }] })),
        K('zapis', 'Spójrz: ile boków, tyle wierzchołków – w każdej takiej figurze.', null, ['trójkąt: 3 boki, 3 wierzchołki', 'prostokąt: 4 boki, 4 wierzchołki', 'pięciokąt: 5 boków, 5 wierzchołków']),
        P('zrob', 'Ile wierzchołków ma ta figura? Policz rogi.', sc('lk-figury', { figury: [{ f: 'wielo', n: 5, k: 'c' }] }), [], 5),
        P('zrob', 'A ile boków ma ta figura?', sc('lk-figury', { figury: [{ f: 'wielo', n: 6, k: 'd' }] }), [], 6)
      ];
    },
    proba: function (los) {
      var n = los1(los, 3, 8), co = los() < 0.5 ? 'boków' : 'wierzchołków';
      return { zad: 'Ile ' + co + ' ma ta figura? ?', odp: n, fakt: true, klucz: co + n, rys: sc('lk-figury', { figury: [{ f: 'wielo', n: n, k: losZ(los, ['a', 'b', 'c', 'd']) }] }) };
    }
  });

  lekcja({
    id: 'g-linijka', dzial: 'geometria', kl: 1, nazwa: 'Mierzymy linijką', krotko: 'Początek przy zerze!',
    regula: 'Mierząc, przykładam zero linijki do początku. Jeśli początek nie jest przy zerze, liczę centymetry od początku albo odejmuję.',
    obrazek: function () { return sc('lk-linijka', { od: 0, dl: 6, et: '6 cm', zaznacz: [0, 6] }); },
    kroki: function () {
      return [
        K('poco', 'Jak długi jest ołówek? Zmierzymy go linijką. Na linijce są centymetry – w skrócie cm.', sc('lk-linijka', { od: 0, dl: 6 })),
        K('pokaz', 'Przykładamy linijkę tak, żeby początek ołówka był przy zerze. Koniec ołówka pokazuje długość: 6 centymetrów.', sc('lk-linijka', { od: 0, dl: 6, zaznacz: [0, 6], et: '6 cm' })),
        K('pokaz', 'Odstęp od jednej liczby do następnej to 1 centymetr. Policz centymetry ołówka: 1, 2, 3, 4, 5, 6.', sc('lk-linijka', { od: 0, dl: 6, liczenie: true })),
        K('pokaz', 'Uwaga, pułapka! Ten ołówek nie zaczyna się przy zerze, tylko przy 2, a kończy przy 7. Czy ma 7 centymetrów? Nie!', sc('lk-linijka', { od: 2, dl: 5, zaznacz: [2, 7], k: 'a' })),
        K('zapis', 'Liczymy centymetry od początku ołówka: 1, 2, 3, 4, 5. Albo odejmujemy: koniec minus początek.', sc('lk-linijka', { od: 2, dl: 5, k: 'a', liczenie: true }), ['7 − 2 = 5', 'ołówek ma 5 cm']),
        P('zrob', 'Jak długi jest pasek?', sc('lk-linijka', { od: 0, dl: 4, pyt: true, k: 'c' }), [], 4, { odczyt: true }),
        P('zrob', 'A ten pasek? Nie zaczyna się przy zerze!', sc('lk-linijka', { od: 3, dl: 4, pyt: true, k: 'd' }), ['7 − 3 = ?'], 4, { odczyt: true, wybor: [4, 7, 3] })
      ];
    },
    proba: function (los) {
      var od = los1(los, 0, 4), dl = los1(los, 2, 6);
      var p = { zad: 'Jak długi jest pasek? ? cm', odp: dl, klucz: od + ':' + dl, rys: sc('lk-linijka', { od: od, dl: dl, pyt: true, k: losZ(los, ['a', 'b', 'c', 'd']) }) };
      if (od) p.dzialanie = (od + dl) + ' − ' + od; else p.fakt = true;
      return p;
    }
  });

  lekcja({
    id: 'g-obwod', dzial: 'geometria', kl: 3, nazwa: 'Obwód figury', krotko: 'Droga dookoła.',
    regula: 'Obwód to droga dookoła figury: dodaję długości wszystkich boków. Kwadrat: 4 razy bok.',
    obrazek: function () { return sc('lk-obwod', { ksztalt: 'prostokat', a: 4, b: 2, kreski: true }); },
    kroki: function () {
      return [
        K('poco', 'Mrówka idzie dookoła ogródka, wzdłuż płotu. Jak długą drogę przejdzie, zanim wróci na start? Ta droga to obwód.', sc('lk-obwod', { ksztalt: 'prostokat', a: 4, b: 2, mrowka: true, tylko: [] })),
        K('pokaz', 'Obwód to suma długości wszystkich boków. Prostokąt ma 4 boki: 4, 2, 4 i 2 centymetry.', sc('lk-obwod', { ksztalt: 'prostokat', a: 4, b: 2 })),
        K('zapis', 'Dodajemy wszystkie 4 boki po kolei. Obwód wynosi 12 centymetrów.', sc('lk-obwod', { ksztalt: 'prostokat', a: 4, b: 2, wyroznij: [0, 1, 2, 3] }), ['4 + 2 + 4 + 2 = 12', 'obwód = 12 cm']),
        K('pokaz', 'Uwaga – nie pomiń żadnego boku! Często podpisane są tylko 2 boki. Kreski pokazują, które boki są równe: jedna kreska – równe sobie, dwie kreski – równe sobie.',
          sc('lk-obwod', { ksztalt: 'prostokat', a: 5, b: 3, kreski: true, tylko: [0, 1] }), ['5 + 3 + 5 + 3 = 16']),
        K('pokaz', 'Kwadrat ma 4 równe boki. Zamiast dodawać 4 razy to samo, możemy pomnożyć.', sc('lk-obwod', { ksztalt: 'kwadrat', a: 3, kreski: true, tylko: [0] }), ['3 + 3 + 3 + 3 = 12', '4 × 3 = 12']),
        P('zrob', 'Policz obwód tego prostokąta. Pamiętaj o wszystkich czterech bokach!', sc('lk-obwod', { ksztalt: 'prostokat', a: 6, b: 2, kreski: true, tylko: [0, 1] }), ['6 + 2 + 6 + 2 = ?'], 16, { wybor: [16, 8, 14] }),
        P('zrob', 'Policz obwód trójkąta.', sc('lk-obwod', { ksztalt: 'trojkat', a: 3, b: 4, c: 5 }), ['3 + 4 + 5 = ?'], 12),
        P('zrob', 'Kwadrat ma bok 5 centymetrów. Jaki ma obwód?', sc('lk-obwod', { ksztalt: 'kwadrat', a: 5, U: 32, kreski: true, tylko: [0] }), ['4 × 5 = ?'], 20)
      ];
    },
    proba: function (los) {
      var r = los(), a, b, c;
      if (r < 0.45) {
        a = los1(los, 3, 8); b = los1(los, 1, 4);
        return { zad: 'Obwód prostokąta = ? cm', odp: 2 * a + 2 * b, dzialanie: a + ' + ' + b + ' + ' + a + ' + ' + b, klucz: 'p' + a + ':' + b, rys: sc('lk-obwod', { ksztalt: 'prostokat', a: a, b: b, kreski: true, tylko: [0, 1] }) };
      }
      if (r < 0.75) {
        a = los1(los, 2, 8);
        return { zad: 'Obwód kwadratu = ? cm', odp: 4 * a, dzialanie: '4 × ' + a, klucz: 'k' + a, rys: sc('lk-obwod', { ksztalt: 'kwadrat', a: a, U: Math.min(40, Math.floor(240 / a)), kreski: true, tylko: [0] }) };
      }
      a = los1(los, 4, 9); b = los1(los, 3, 8); c = los1(los, Math.max(3, Math.abs(a - b) + 1), Math.min(7, a + b - 1));   // taki trójkąt da się narysować
      return { zad: 'Obwód trójkąta = ? cm', odp: a + b + c, dzialanie: a + ' + ' + b + ' + ' + c, klucz: 't' + a + ':' + b + ':' + c, rys: sc('lk-obwod', { ksztalt: 'trojkat', a: a, b: b, c: c }) };
    }
  });

  lekcja({
    id: 'g-symetria', dzial: 'geometria', kl: 2, nazwa: 'Symetria – odbicie w lustrze', krotko: 'Tak samo daleko od osi.',
    regula: 'Odbicie leży w tym samym rzędzie i tak samo daleko od osi, tylko po drugiej stronie.',
    obrazek: function () { return sc('lk-kratki', { w: 8, h: 4, os: 4, pola: [[3, 0], [2, 1], [3, 1], [1, 2], [3, 2], [3, 3]], odbite: [[4, 0], [5, 1], [4, 1], [6, 2], [4, 2], [4, 3]] }); },
    kroki: function () {
      var lewe = [[3, 0], [2, 0], [1, 1], [2, 1], [3, 1], [2, 2], [3, 2], [3, 3]], prawe = lewe.map(function (q) { return [7 - q[0], q[1]]; });
      return [
        K('poco', 'Motyl ma dwa takie same skrzydła. Jedno jest odbiciem drugiego, jak w lustrze. Czerwona linia pośrodku to oś symetrii.',
          sc('lk-kratki', { w: 8, h: 4, os: 4, pola: lewe, odbite: prawe, noweOdbite: true })),
        K('pokaz', 'Postaw lusterko na czerwonej linii. Ten kwadracik jest 2 kratki od osi. Jego odbicie też musi być 2 kratki od osi – po drugiej stronie, w tym samym rzędzie.',
          sc('lk-kratki', { w: 8, h: 4, os: 4, pola: [[2, 1]], odbite: [[5, 1]], noweOdbite: true, licz: [[2, 1]] })),
        K('pokaz', 'Tak odbijamy kwadracik po kwadraciku. Te, które dotykają osi, dotykają jej też po drugiej stronie.',
          sc('lk-kratki', { w: 8, h: 4, os: 4, pola: lewe, odbite: prawe, noweOdbite: true })),
        K('pokaz', 'Częsty błąd: przesunąć obrazek zamiast go odbić. Tu prawa strona jest tylko przesunięta – to nie jest odbicie!',
          sc('lk-kratki', { w: 8, h: 4, os: 4, pola: [[1, 1], [2, 1], [3, 1], [3, 2]], odbite: [[5, 1], [6, 1], [7, 1], [7, 2]], blad: true })),
        K('zapis', 'Prawidłowo: to, co było blisko osi, zostaje blisko osi. To, co daleko – zostaje daleko.',
          sc('lk-kratki', { w: 8, h: 4, os: 4, pola: [[1, 1], [2, 1], [3, 1], [3, 2]], odbite: [[4, 1], [5, 1], [6, 1], [4, 2]], ok: true }), ['odbicie: tak samo daleko od osi', 'w tym samym rzędzie']),
        P('zrob', 'Kwadracik jest 3 kratki od osi. Na które miejsce trzeba go odbić?', sc('lk-kratki', { w: 8, h: 3, os: 4, pola: [[1, 1]], litery: [[4, 1, 'A'], [5, 1, 'B'], [6, 1, 'C']] }), [], 'C',
          wyb(['A', 'B', 'C'], { staly: true, poDobrej: 'Brawo! 3 kratki od osi – po drugiej stronie też 3.' })),
        P('zrob', 'A ten kwadracik? Policz kratki do osi.', sc('lk-kratki', { w: 8, h: 3, os: 4, pola: [[3, 0]], litery: [[4, 0, 'A'], [5, 0, 'B'], [7, 0, 'C']] }), [], 'A',
          wyb(['A', 'B', 'C'], { staly: true, poDobrej: 'Brawo! Kwadracik dotyka osi, więc odbicie też jej dotyka.' }))
      ];
    },
    proba: function (los) {
      var wolne = [], pola = [], odbite = [];
      for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) wolne.push([x, y]);
      wolne = tasuj(wolne, los);
      var k = los1(los, 3, 6), m = los1(los, 0, k - 1);
      pola = wolne.slice(0, k);
      odbite = pola.slice(0, m).map(function (q) { return [7 - q[0], q[1]]; });
      return { zad: 'Ile kwadracików trzeba jeszcze dorysować po prawej, żeby obrazek był symetryczny? ?', odp: k - m, fakt: true,
        klucz: JSON.stringify(pola) + m, rys: sc('lk-kratki', { w: 8, h: 4, os: 4, pola: pola, odbite: odbite }) };
    }
  });

  // ============ MISTRZ TABLICZKI (nowe sztuczki; ×2, ×5, ×10 i zamiana kolejności są w lekcjach mnożenia) ============

  lekcja({
    id: 'tb-razy4', dzial: 'tabliczka', kl: 2, nazwa: 'Razy 4 – podwójne podwojenie', krotko: '4 × 6: podwój 6, potem jeszcze raz.',
    regula: 'Razy 4 to dwa podwojenia: 4 × 6 → 6 + 6 = 12 → 12 + 12 = 24.',
    obrazek: function () { return kropki([rz(6, 'a'), rz(6, 'b'), rz(6, 'c'), rz(6, 'c')]); },
    kroki: function () {
      return [
        K('poco', 'Razy 4 jest łatwe, jeśli umiesz podwajać. Podwajasz – i wynik podwajasz jeszcze raz!', null, ['4 × 6 = ?'])
      ].concat(mk('mn-podwajanie', 4, 6, 'pokaz', 'zrob'), [
        K('zapis', 'Zapisujemy dwa podwojenia, jedno pod drugim.', null, ['6 + 6 = 12', '12 + 12 = 24', '4 × 6 = 24']),
        P('zrob', 'Ile to 4 razy 8? Podwój 8, a potem wynik podwój jeszcze raz.', null, ['8 + 8 = 16', '16 + 16 = ?'], 32),
        P('zrob', 'A 7 razy 4? Kolejność nie ma znaczenia – podwajamy 7.', null, ['7 + 7 = 14', '14 + 14 = ?'], 28)
      ]);
    },
    proba: function (los) { var b = los1(los, 2, 10); return los() < 0.5 ? { zad: '4 × ' + b + ' = ?', odp: 4 * b } : { zad: b + ' × 4 = ?', odp: 4 * b }; }
  });

  lekcja({
    id: 'tb-razy9', dzial: 'tabliczka', kl: 2, nazwa: 'Razy 9 – dwie sztuczki', krotko: 'Razy 10 bez jednego razu i palce.',
    regula: 'Razy 9 to razy 10 i zabrać raz: 6 × 9 = 60 − 6. Na palcach: zegnij palec – po lewej dziesiątki, po prawej jedności.',
    obrazek: function () { return { typ: 'dlonie', zgiety: 3, kolory: 'oba' }; },
    kroki: function () {
      return [
        K('poco', 'Razy 9 wygląda groźnie, ale są na nie dwie sprytne sztuczki. Pierwsza: policz razy 10 i zabierz jeden raz.', null, ['6 × 9 = ?'])
      ].concat(mk('mn-dziewiatka', 6, 9, 'pokaz', 'zrob'), [
        K('pokaz', 'Druga sztuczka – na palcach! Połóż obie dłonie przed sobą i policz palce od lewej: od 1 do 10.', { typ: 'dlonie', zgiety: 0, numery: true }),
        K('pokaz', 'Liczymy 3 razy 9, więc zginamy palec numer 3.', { typ: 'dlonie', zgiety: 3, numery: true, nowy: true }),
        K('zapis', 'Palce po lewej od zgiętego (niebieskie) to dziesiątki – są 2. Palce po prawej (pomarańczowe) to jedności – jest ich 7. Razem 27.',
          { typ: 'dlonie', zgiety: 3, kolory: 'oba' }, ['2 dziesiątki i 7 jedności', '3 × 9 = 27']),
        P('zrob', 'Zegnij palec numer 7. Ile to 7 razy 9?', { typ: 'dlonie', zgiety: 7, kolory: 'oba' }, ['7 × 9 = ?'], 63),
        K('pokaz', 'Sprawdzian: w wynikach razy 9 cyfry zawsze dodają się do 9. To pomaga wyłapać pomyłkę.', null, ['2 × 9 = 18 → 1 + 8 = 9', '3 × 9 = 27 → 2 + 7 = 9', '7 × 9 = 63 → 6 + 3 = 9']),
        P('zrob', 'Ile to 9 razy 8? Wybierz sposób, który wolisz.', null, ['9 × 8 = ?'], 72)
      ]);
    },
    proba: function (los) { var b = los1(los, 2, 10); return los() < 0.5 ? { zad: '9 × ' + b + ' = ?', odp: 9 * b } : { zad: b + ' × 9 = ?', odp: 9 * b }; }
  });

  lekcja({
    id: 'tb-kwadraty', dzial: 'tabliczka', kl: 3, nazwa: 'Kwadraty: 3 × 3, 4 × 4…', krotko: 'Kropki w kwadracie.',
    regula: 'Liczba razy ta sama liczba to kwadrat: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.',
    obrazek: function () { return kropki([rz(4, 'a'), rz(4, 'a'), rz(4, 'a'), rz(4, 'a')]); },
    kroki: function () {
      var kw = function (n, k, nowy) { var t = []; for (var i = 0; i < n; i++) t.push(rz(n, k, { nowy: nowy })); return kropki(t); };
      var piec = [0, 1, 2, 3].map(function () { return rz(5, 'a', { kolory: ['a', 'a', 'a', 'a', 'b'] }); }).concat([rz(5, 'b', { nowy: true })]);
      return [
        K('poco', 'Gdy mnożymy liczbę przez nią samą, kropki układają się w kwadrat. Takie wyniki nazywamy kwadratami.', kw(3, 'a', true), ['3 × 3 = 9']),
        K('pokaz', '4 rzędy po 4 kropki – znowu kwadrat. Razem 16 kropek.', kw(4, 'a', true), ['4 × 4 = 16']),
        K('pokaz', 'Z kwadratu 4 na 4 zrobimy kwadrat 5 na 5: dokładamy nową kolumnę (4 kropki) i nowy rząd (5 kropek).', kropki(piec), ['16 + 4 + 5 = 25', '5 × 5 = 25']),
        K('zapis', 'Pierwsze kwadraty warto znać na pamięć.', null, ['1 × 1 = 1', '2 × 2 = 4', '3 × 3 = 9', '4 × 4 = 16', '5 × 5 = 25']),
        P('zrob', 'Ile kropek jest w kwadracie 6 na 6?', kw(6, 'c'), ['6 × 6 = ?'], 36),
        P('zrob', 'Ile to 7 razy 7? Do kwadratu 6 na 6 dołóż kolumnę (6) i rząd (7).', null, ['36 + 6 + 7 = ?'], 49),
        K('pokaz', 'Kolejne kwadraty – też do zapamiętania.', null, ['6 × 6 = 36', '7 × 7 = 49', '8 × 8 = 64', '9 × 9 = 81', '10 × 10 = 100']),
        P('zrob', 'Ile to 8 razy 8?', null, ['8 × 8 = ?'], 64)
      ];
    },
    proba: function (los) { var n = los1(los, 2, 10); return { zad: n + ' × ' + n + ' = ?', odp: n * n }; }
  });

  // ============ UŁAMKI ============

  function ul(elementy, o) { var s = { typ: 'lk-ulamek', elementy: elementy }; if (o) for (var x in o) s[x] = o[x]; return s; }

  lekcja({
    id: 'u-polowa', dzial: 'ulamki', kl: 2, nazwa: 'Połowa – dwie RÓWNE części', krotko: '½ – jedna druga.',
    regula: 'Połowa (½, jedna druga) to jedna z dwóch RÓWNYCH części. Nierówne kawałki to nie połówki!',
    obrazek: function () { return ul([{ ks: 'kolo', n: 2, zazn: 1, et: '1/2' }]); },
    kroki: function () {
      return [
        K('poco', 'Masz jedną pizzę i chcesz się nią podzielić z kolegą po równo – tak, żeby nikt nie był pokrzywdzony. Jak ją przekroić?', ul([{ ks: 'kolo', n: 1 }])),
        K('pokaz', 'Kroimy pizzę przez sam środek na 2 RÓWNE części. Każda z nich to połowa pizzy.', ul([{ ks: 'kolo', n: 2, ciecie: true, numery: true }])),
        K('zapis', 'Połowę zapisujemy ułamkiem: jedna druga. Na dole 2 – na tyle równych części podzieliliśmy całość. Na górze 1 – tyle części bierzemy.',
          sc('lk-ulamek-opis', { l: 1, m: 2 }), ['½ = jedna druga = połowa']),
        K('pokaz', 'Połowa czekolady: 8 kostek dzielimy na 2 równe części. W każdej połowie są 4 kostki.', ul([{ ks: 'czekolada', r: 2, c: 4, grupy: 2, zazn: [0, 1, 4, 5], et: '1/2' }])),
        K('pokaz', 'Uwaga, pułapka! Pizza B też jest pocięta na 2 części, ale NIERÓWNE – jeden kawałek jest dużo większy. To nie są połówki!',
          ul([{ ks: 'kolo', n: 2, zazn: 1, litera: 'A', ok: true }, { ks: 'kolo', czesci: [7, 3], zazn: [1], litera: 'B', x: true }])),
        K('pokaz', 'Z paskiem tak samo. Liczy się nie to, ile jest kawałków, ale czy są RÓWNE.',
          ul([{ ks: 'pasek', n: 2, zazn: 1, litera: 'A', ok: true }, { ks: 'pasek', czesci: [2, 1], zazn: 1, litera: 'B', x: true }])),
        K('pokaz', 'Dwie połowy razem to cała pizza.', ul([{ ks: 'kolo', n: 2, zazn: [0], et: '1/2' }, { ks: 'kolo', n: 2, zazn: [1], et: '1/2', k: 'c' }, { ks: 'kolo', n: 1, zazn: 1, et: '1', k: 'd' }], { op: ['+', '='] }), ['½ + ½ = 1 cała']),
        P('zrob', 'Na którym obrazku zamalowano połowę?', ul([{ ks: 'kolo', czesci: [2, 1], zazn: [0], litera: 'A' }, { ks: 'kolo', n: 2, zazn: 1, litera: 'B' }, { ks: 'kolo', n: 3, zazn: 1, litera: 'C' }]), [], 'B',
          wyb(['A', 'B', 'C'], { staly: true, poDobrej: 'Brawo! Na B są 2 równe części i jedna jest zamalowana.' })),
        P('zrob', 'Czy tę pizzę podzielono na połowy?', ul([{ ks: 'kolo', czesci: [3, 2], zazn: [0] }]), [], 'nie',
          wyb(['tak', 'nie'], { staly: true, poDobrej: 'Brawo! Kawałki są nierówne, więc to nie są połowy.' })),
        P('zrob', 'Czekolada ma 10 kostek. Ile kostek to połowa?', ul([{ ks: 'czekolada', r: 2, c: 5 }]), ['10 : 2 = ?'], 5)
      ];
    },
    proba: function (los) {
      var c = los1(los, 2, 8), r = c % 2 ? 2 : losZ(los, [1, 2]), n = r * c;
      return { zad: 'Czekolada ma ' + kostek(n) + '. Ile kostek to połowa? ?', odp: n / 2, dzialanie: n + ' : 2', klucz: r + 'x' + c,
        rys: ul([{ ks: 'czekolada', r: r, c: c }]) };
    }
  });

  lekcja({
    id: 'u-czesci', dzial: 'ulamki', kl: 2, nazwa: 'Trzecia część i ćwiartka', krotko: '⅓ i ¼ – na pizzy i czekoladzie.',
    regula: '⅓ to jedna z 3 równych części, ¼ (ćwiartka) – jedna z 4 równych części. Im więcej części, tym mniejszy kawałek.',
    obrazek: function () { return ul([{ ks: 'kolo', n: 2, zazn: 1, et: '1/2' }, { ks: 'kolo', n: 3, zazn: 1, et: '1/3', k: 'c' }, { ks: 'kolo', n: 4, zazn: 1, et: '1/4', k: 'd' }]); },
    kroki: function () {
      return [
        K('poco', 'A jeśli pizzą dzielą się 3 osoby albo 4? Wtedy kroimy ją na więcej równych części.', ul([{ ks: 'kolo', n: 1 }])),
        K('pokaz', 'Kroimy na 3 RÓWNE części. Jedna z nich to trzecia część pizzy – zapisujemy jedna trzecia.', ul([{ ks: 'kolo', n: 3, zazn: 1, ciecie: true, numery: true, et: '1/3', k: 'c' }])),
        K('pokaz', 'Kroimy na 4 RÓWNE części. Jedna z nich to ćwiartka – jedna czwarta.', ul([{ ks: 'kolo', n: 4, zazn: 1, ciecie: true, numery: true, et: '1/4', k: 'd' }])),
        K('zapis', 'Liczba na dole ułamka mówi, na ile równych części dzielimy całość.', sc('lk-ulamek-opis', { l: 1, m: 4, k: 'd' }), ['½ – połowa – 2 równe części', '⅓ – trzecia część – 3 równe części', '¼ – ćwiartka – 4 równe części']),
        K('pokaz', 'Uwaga! Im więcej równych części, tym MNIEJSZY kawałek. Ćwiartka jest mniejsza od połowy, chociaż 4 to więcej niż 2.',
          ul([{ ks: 'kolo', n: 2, zazn: 1, et: '1/2' }, { ks: 'kolo', n: 3, zazn: 1, et: '1/3', k: 'c' }, { ks: 'kolo', n: 4, zazn: 1, et: '1/4', k: 'd' }])),
        K('pokaz', 'Pułapka! Te 4 kawałki są różnej wielkości. Zamalowany kawałek to NIE jest ćwiartka – ćwiartki muszą być równe.',
          ul([{ ks: 'kolo', czesci: [4, 2, 1, 1], zazn: [0], x: true, litera: 'źle' }, { ks: 'kolo', n: 4, zazn: 1, ok: true, litera: 'dobrze', k: 'd' }])),
        K('pokaz', 'Trzecia część czekolady: 12 kostek dzielimy na 3 równe części, po 4 kostki.', ul([{ ks: 'czekolada', r: 2, c: 6, grupy: 3, zazn: [0, 1, 6, 7], k: 'c', et: '1/3' }])),
        P('zrob', 'Jaką część pizzy zamalowano?', ul([{ ks: 'kolo', n: 4, zazn: 1, k: 'd' }]), [], '¼', wyb(['½', '⅓', '¼'], { staly: true, poDobrej: 'Brawo! 4 równe części, zamalowana jedna – to ćwiartka, ¼.' })),
        P('zrob', 'Jaką część paska zamalowano?', ul([{ ks: 'pasek', n: 3, zazn: 1, k: 'c' }]), [], '⅓', wyb(['½', '⅓', '¼'], { staly: true, poDobrej: 'Brawo! 3 równe części, zamalowana jedna – to ⅓.' })),
        P('zrob', 'Który kawałek pizzy jest większy: trzecia część czy ćwiartka?', ul([{ ks: 'kolo', n: 3, zazn: 1, k: 'c', et: '1/3' }, { ks: 'kolo', n: 4, zazn: 1, k: 'd', et: '1/4' }]), [], '⅓',
          wyb(['⅓', '¼'], { staly: true, poDobrej: 'Brawo! Na 3 części kroimy mniej razy, więc kawałki są większe.' }))
      ];
    },
    proba: function (los) {
      var d = losZ(los, [2, 3, 4]), c = d === 4 ? losZ(los, [2, 3, 4, 5]) : los1(los, 2, 6), n = d * c;
      var sym = { 2: '½', 3: '⅓', 4: '¼' }[d];
      return { zad: 'Czekolada ma ' + kostek(n) + '. Ile kostek to ' + sym + ' czekolady? ?', odp: c, dzialanie: n + ' : ' + d, klucz: d + ':' + n,
        rys: ul([{ ks: 'czekolada', r: d, c: c }]) };
    }
  });

  lekcja({
    id: 'u-z-liczby', dzial: 'ulamki', kl: 2, nazwa: 'Połowa z 12, ćwiartka z 8', krotko: 'Rozkładamy po równo na talerze.',
    regula: 'Połowa z liczby – dzielę przez 2, trzecia część – przez 3, ćwiartka – przez 4: ½ z 12 = 12 : 2 = 6.',
    obrazek: function () { return { typ: 'talerze', ile: 2, po: 6 }; },
    kroki: function () {
      return [
        K('poco', 'Mama ma 12 jabłek i daje Oli połowę. Ile jabłek dostanie Ola?', jab([{ n: 12, k: 'a', nowy: true }]), ['½ z 12 = ?']),
        K('pokaz', 'Połowa to podział na 2 RÓWNE części. Rozkładamy jabłka po jednym na 2 talerze, aż wszystkie się skończą.', { typ: 'talerze', ile: 2, po: 6, noweJablka: true, rundami: true, noweOd: 0 }),
        K('zapis', 'Na każdym talerzu jest 6. Połowa z 12 to 6 – liczymy to dzieleniem przez 2.', { typ: 'talerze', ile: 2, po: 6, podpisy: ['6', '6'] }, ['½ z 12 = 12 : 2 = 6']),
        K('pokaz', 'Trzecia część z 12: rozkładamy na 3 talerze. Na każdym są 4.', { typ: 'talerze', ile: 3, po: 4, noweJablka: true, rundami: true, noweOd: 0 }, ['⅓ z 12 = 12 : 3 = 4']),
        K('zapis', 'Reguła: na dole ułamka jest liczba talerzy – przez nią dzielimy.', null, ['½ z liczby → dzielę przez 2', '⅓ z liczby → dzielę przez 3', '¼ z liczby → dzielę przez 4']),
        K('pokaz', 'Częsty błąd! Ćwiartka z 8 to nie 8 podzielić przez 2. Ćwiartka to 4 równe części – 4 talerze po 2 jabłka.', { typ: 'talerze', ile: 4, po: 2, noweJablka: true, rundami: true, noweOd: 0 }, ['¼ z 8 = 8 : 4 = 2']),
        P('zrob', 'Ile to połowa z 10?', { typ: 'talerze', ile: 2, po: 5, duchOd: 0 }, ['10 : 2 = ?'], 5),
        P('zrob', 'Ile to trzecia część z 9?', null, ['9 : 3 = ?'], 3),
        P('zrob', 'Ile to ćwiartka z 20?', null, ['20 : 4 = ?'], 5, { wybor: [5, 10, 4] })
      ];
    },
    proba: function (los) {
      var d = losZ(los, [2, 2, 3, 4]), w = los1(los, 2, d === 2 ? 10 : 6), n = d * w;
      return { zad: { 2: '½', 3: '⅓', 4: '¼' }[d] + ' z ' + n + ' = ?', odp: w, dzialanie: n + ' : ' + d };
    }
  });

  lekcja({
    id: 'u-piata-osma', dzial: 'ulamki', kl: 3, nazwa: 'Jedna piąta i jedna ósma', krotko: '⅕ i ⅛ – małe kawałki.',
    regula: '⅕ to jedna z 5 równych części, ⅛ – jedna z 8. Kawałków jest dużo, więc każdy jest mały: ⅛ to mniej niż ⅕.',
    obrazek: function () { return ul([{ ks: 'kolo', n: 5, zazn: 1, et: '1/5', k: 'a' }, { ks: 'kolo', n: 8, zazn: 1, et: '1/8', k: 'b' }]); },
    kroki: function () {
      return [
        K('poco', 'Na urodziny przyszło więcej gości. Raz pizzą dzieli się 5 osób, a raz 8. Jak nazwać kawałek jednej osoby?', ul([{ ks: 'kolo', n: 1 }])),
        K('pokaz', 'Kroimy na 5 RÓWNYCH części. Jedna z nich to jedna piąta pizzy.', ul([{ ks: 'kolo', n: 5, zazn: 1, ciecie: true, numery: true, et: '1/5', k: 'a' }])),
        K('pokaz', 'Kroimy na 8 RÓWNYCH części. Jedna z nich to jedna ósma pizzy.', ul([{ ks: 'kolo', n: 8, zazn: 1, ciecie: true, numery: true, et: '1/8', k: 'b' }])),
        K('pokaz', 'Jak łatwo pokroić pizzę na 8 części? Najpierw na połowy, potem na ćwiartki, a na końcu każdą ćwiartkę jeszcze na pół.',
          ul([{ ks: 'kolo', n: 2, zazn: 1, et: '1/2', k: 'b' }, { ks: 'kolo', n: 4, zazn: 1, et: '1/4', k: 'b' }, { ks: 'kolo', n: 8, zazn: 1, et: '1/8', k: 'b' }])),
        K('zapis', 'Na dole ułamka jest liczba równych części, na górze 1 – bo bierzemy jedną z nich.', sc('lk-ulamek-opis', { l: 1, m: 8, k: 'b' }), ['⅕ = jedna piąta – 1 z 5 części', '⅛ = jedna ósma – 1 z 8 części']),
        K('pokaz', 'Uwaga, pułapka! 8 to więcej niż 5, ale ⅛ to MNIEJ niż ⅕. Im więcej osób dzieli się pizzą, tym mniejszy kawałek dostaje każda.',
          ul([{ ks: 'pasek', n: 5, zazn: 1, et: '1/5', k: 'a' }, { ks: 'pasek', n: 8, zazn: 1, et: '1/8', k: 'b' }]), ['⅛ < ⅕']),
        K('pokaz', 'Jedna piąta z 15: rozkładamy 15 jabłek na 5 talerzy. Na każdym są 3.', { typ: 'talerze', ile: 5, po: 3, noweJablka: true, rundami: true, noweOd: 0 }, ['⅕ z 15 = 15 : 5 = 3']),
        K('zapis', 'Tak samo z ósmą częścią: liczba na dole ułamka mówi, przez ile dzielimy.', null, ['⅕ z liczby → dzielę przez 5', '⅛ z liczby → dzielę przez 8', '⅛ z 24 = 24 : 8 = 3']),
        P('zrob', 'Jaką część pizzy zamalowano?', ul([{ ks: 'kolo', n: 8, zazn: 1, k: 'b' }]), [], '⅛', wyb(['¼', '⅕', '⅛'], { staly: true, poDobrej: 'Brawo! 8 równych części, zamalowana jedna – to ⅛.' })),
        P('zrob', 'Jaką część paska zamalowano?', ul([{ ks: 'pasek', n: 5, zazn: 1, k: 'a' }]), [], '⅕', wyb(['¼', '⅕', '⅛'], { staly: true, poDobrej: 'Brawo! 5 równych części, zamalowana jedna – to ⅕.' })),
        P('zrob', 'Który kawałek tej samej pizzy jest większy: jedna piąta czy jedna ósma?', ul([{ ks: 'kolo', n: 5, zazn: 1, k: 'a', et: '1/5' }, { ks: 'kolo', n: 8, zazn: 1, k: 'b', et: '1/8' }]), [], '⅕',
          wyb(['⅕', '⅛'], { staly: true, poDobrej: 'Brawo! Pizza podzielona na 5 części ma większe kawałki niż na 8.' })),
        P('zrob', 'Ile to jedna piąta z 20?', null, ['20 : 5 = ?'], 4, { wybor: [4, 5, 15] })
      ];
    },
    proba: function (los) {
      var d = losZ(los, [5, 8]), w = los1(los, 2, d === 5 ? 6 : 5), n = d * w, sym = d === 5 ? '⅕' : '⅛';
      return los() < 0.5 ? { zad: sym + ' z ' + n + ' = ?', odp: w, dzialanie: n + ' : ' + d }
        : { zad: 'Czekolada ma ' + kostek(n) + '. Ile kostek to ' + sym + ' czekolady? ?', odp: w, dzialanie: n + ' : ' + d, klucz: d + ':' + n, rys: ul([{ ks: 'czekolada', r: w, c: d }]) };
    }
  });

  lekcja({
    id: 'u-kilka', dzial: 'ulamki', kl: 3, nazwa: 'Kilka części: ¾, ⅔', krotko: 'Ile części z ilu?',
    regula: 'W ułamku na dole jest liczba wszystkich RÓWNYCH części, a na górze – ile z nich bierzemy. ¾ to 3 z 4 równych części.',
    obrazek: function () { return sc('lk-ulamek-opis', { l: 3, m: 4, k: 'd' }); },
    kroki: function () {
      return [
        K('poco', 'Pizzę pokrojono na 4 równe kawałki, a my zjedliśmy 3. Jak zapisać, jaką część pizzy zjedliśmy?', ul([{ ks: 'kolo', n: 4, zazn: 3, numery: true, k: 'd' }])),
        K('zapis', 'Zapisujemy trzy czwarte. Na dole 4 – tyle jest wszystkich równych kawałków. Na górze 3 – tyle zjedliśmy.', sc('lk-ulamek-opis', { l: 3, m: 4, k: 'd' }), ['¾ = 3 z 4 równych części']),
        K('pokaz', 'Częsty błąd: zapisać zjedzone nad niezjedzonymi, czyli 3 nad 1. Nie! Na dole zawsze są WSZYSTKIE części – 4.', ul([{ ks: 'kolo', n: 4, zazn: 3, k: 'd', et: '3/4', ok: true }, { ks: 'kolo', n: 4, zazn: 3, k: 'd', et: '3/1', x: true }])),
        K('pokaz', 'Dwie ćwiartki to tyle samo co połowa!', ul([{ ks: 'kolo', n: 4, zazn: 2, et: '2/4', k: 'd' }, { ks: 'kolo', n: 2, zazn: 1, et: '1/2' }], { op: '=' }), ['2/4 = ½']),
        K('pokaz', 'A cztery ćwiartki to cała pizza.', ul([{ ks: 'kolo', n: 4, zazn: 4, et: '4/4', k: 'd' }, { ks: 'kolo', n: 1, zazn: 1, et: '1', k: 'c' }], { op: '=' }), ['4/4 = 1 cała']),
        P('zrob', 'Jaką część pizzy zamalowano?', ul([{ ks: 'kolo', n: 3, zazn: 2, k: 'c' }]), [], '2/3', wyb(['2/3', '2/1', '1/3'], { staly: true, poDobrej: 'Brawo! 3 równe części, zamalowane 2 – to ⅔.' })),
        P('zrob', 'Jaką część paska zamalowano?', ul([{ ks: 'pasek', n: 5, zazn: 3, k: 'a' }]), [], '3/5', wyb(['3/2', '3/5', '2/5'], { staly: true, poDobrej: 'Brawo! 5 równych części, zamalowane 3 – to trzy piąte.' })),
        P('zrob', 'Pizza ma 8 równych kawałków. Zjedliśmy 3. Ile kawałków zostało?', ul([{ ks: 'kolo', n: 8, zazn: 3, k: 'b' }]), ['8 − 3 = ?'], 5)
      ];
    },
    proba: function (los) {
      var d = losZ(los, [3, 4, 5, 6, 8]), k = los1(los, 1, d - 1);
      return { zad: 'Pizzę pokrojono na ' + d + (d < 5 ? ' równe kawałki' : ' równych kawałków') + '. Zamalowane kawałki zjedzono. Ile kawałków zostało? ?', odp: d - k, dzialanie: d + ' − ' + k,
        rys: ul([{ ks: 'kolo', n: d, zazn: k, k: losZ(los, ['a', 'b', 'c', 'd']) }]) };
    }
  });

  // ============ ODCZYTYWANIE DANYCH ============

  var OWOCE = [{ et: 'jabłko', b: 'jabłka' }, { et: 'banan', b: 'banany' }, { et: 'gruszka', b: 'gruszki' }, { et: 'śliwka', b: 'śliwki' }, { et: 'truskawka', b: 'truskawki' }];
  var ZWIERZ = [{ et: 'pies', b: 'psa' }, { et: 'kot', b: 'kota' }, { et: 'rybki', b: 'rybki' }, { et: 'chomik', b: 'chomika' }];
  function tabOwoce(v, o) { return sc('lk-tabela', Object.assign({ kol: ['owoc', 'ile dzieci'], wiersze: OWOCE.slice(0, v.length).map(function (f, i) { return [f.et, v[i]]; }) }, o || {})); }
  function wykOwoce(v, o) { return sc('lk-wykres', Object.assign({ dane: OWOCE.slice(0, v.length).map(function (f, i) { return { et: f.et, v: v[i] }; }) }, o || {})); }
  function wykZwierz(v, o) { return sc('lk-wykres', Object.assign({ dane: ZWIERZ.map(function (f, i) { return { et: f.et, v: v[i] }; }) }, o || {})); }
  // pytanie o dane: odczyt jednej wartości, ile razem albo o ile więcej
  function pytanieDanych(los, nazwy, v, czas, tylkoLiczenie) {
    var i = los1(los, 0, v.length - 1), j = (i + los1(los, 1, v.length - 1)) % v.length, r = los();
    if (!tylkoLiczenie && r < 0.34) return { zad: 'Ile dzieci ' + czas + ' ' + nazwy[i].b + '? ?', odp: v[i], fakt: true, i: i };
    if (r < 0.67 || v[i] === v[j]) return { zad: 'Ile dzieci ' + czas + ' ' + nazwy[i].b + ' albo ' + nazwy[j].b + ' – razem? ?', odp: v[i] + v[j], dzialanie: v[i] + ' + ' + v[j] };
    var a = v[i] > v[j] ? i : j, b = a === i ? j : i;
    return { zad: 'O ile więcej dzieci ' + czas + ' ' + nazwy[a].b + ' niż ' + nazwy[b].b + '? ?', odp: v[a] - v[b], dzialanie: v[a] + ' − ' + v[b] };
  }

  lekcja({
    id: 'd-tabela', dzial: 'dane', kl: 1, nazwa: 'Odczytujemy tabelę', krotko: 'Wiersz i kolumna.',
    regula: 'W tabeli szukam wiersza i kolumny – odpowiedź jest tam, gdzie się spotykają. Kreski zliczania liczę piątkami.',
    obrazek: function () { return tabOwoce([6, 4, 3, 5], { zazn: { r: 1, c: 1 }, strzalka: true }); },
    kroki: function () {
      return [
        K('poco', 'Każde dziecko w klasie wybrało swój ulubiony owoc. Wyniki zapisano w tabeli – tak jest porządnie i szybko można coś znaleźć.', tabOwoce([6, 4, 3, 5])),
        K('pokaz', 'Tabela ma wiersze (poziomo) i kolumny (pionowo). W pierwszej kolumnie są owoce, w drugiej – ile dzieci je lubi.', tabOwoce([6, 4, 3, 5], { zaznK: 1 })),
        K('pokaz', 'Ile dzieci lubi banany? Szukamy wiersza „banan” i idziemy palcem w prawo, do kolumny z liczbą: 4 dzieci.', tabOwoce([6, 4, 3, 5], { zaznW: 1, zazn: { r: 1, c: 1 }, strzalka: true })),
        K('pokaz', 'Czasem zamiast liczb są kreski zliczania. Każda piąta kreska idzie na ukos i zamyka piątkę – liczymy piątkami: 5, 10 i jeszcze 2, to 12.',
          sc('lk-tabela', { kol: ['owoc', 'głosy'], szer: 200, wiersze: [['jabłko', { kreski: 12 }], ['banan', { kreski: 7 }]], zaznW: 0 }), ['5 + 5 + 2 = 12']),
        K('pokaz', 'W większej tabeli szukamy miejsca, gdzie spotykają się wiersz i kolumna. Klasa 1b, chłopcy: 13.',
          sc('lk-tabela', { kol: ['klasa', 'dziewczynki', 'chłopcy'], wiersze: [['1a', 12, 10], ['1b', 9, 13]], zazn: { r: 1, c: 2 }, strzalka: true })),
        K('zapis', 'Z tabeli można też liczyć: ile razem – dodajemy, o ile więcej – odejmujemy.', tabOwoce([6, 4, 3, 5]), ['jabłko i banan razem: 6 + 4 = 10', 'jabłko o ile więcej niż gruszka: 6 − 3 = 3']),
        P('zrob', 'Ile dzieci lubi gruszki?', tabOwoce([6, 4, 3, 5]), [], 3, { odczyt: true }),
        P('zrob', 'Który owoc lubi najwięcej dzieci?', tabOwoce([6, 4, 3, 5]), [], 'jabłko', wyb(['jabłko', 'banan', 'śliwka'], { odczyt: true })),
        P('zrob', 'Ile dzieci lubi śliwki albo banany – razem?', tabOwoce([6, 4, 3, 5]), ['5 + 4 = ?'], 9, { odczyt: true }),
        P('zrob', 'O ile więcej dzieci lubi śliwki niż gruszki?', tabOwoce([6, 4, 3, 5]), ['5 − 3 = ?'], 2, { odczyt: true })
      ];
    },
    proba: function (los) {
      var v = [0, 0, 0, 0].map(function () { return los1(los, 1, 15); }), p = pytanieDanych(los, OWOCE, v, 'lubi');
      p.rys = tabOwoce(v); p.klucz = p.zad + v.join();
      return p;
    }
  });

  lekcja({
    id: 'd-slupki', dzial: 'dane', kl: 2, nazwa: 'Diagram słupkowy i skala', krotko: 'Co ile są liczby na osi?',
    regula: 'Na diagramie najpierw sprawdzam, co ile są liczby na osi (co 1, co 2, co 5, co 10). Od czubka słupka idę linią w lewo do osi.',
    obrazek: function () { return wykOwoce([6, 4, 3, 5], { linia: [1], zazn: [1] }); },
    kroki: function () {
      return [
        K('poco', 'Te same dane można narysować. Każdy owoc dostaje słupek – im wyższy słupek, tym więcej dzieci lubi ten owoc.', wykOwoce([6, 4, 3, 5], { tytul: 'Ulubione owoce' })),
        K('pokaz', 'Na pierwszy rzut oka widać, który słupek jest najwyższy: jabłko. Najwięcej dzieci lubi jabłka.', wykOwoce([6, 4, 3, 5], { zazn: [0] })),
        K('pokaz', 'Jak odczytać liczbę? Od czubka słupka idziemy poziomą linią w lewo, do osi z liczbami. Banan: 4.', wykOwoce([6, 4, 3, 5], { linia: [1], zazn: [1] })),
        K('pokaz', 'Uwaga, pułapka! Liczby na osi nie zawsze rosną co 1. Tu rosną co 2: 0, 2, 4, 6… Zawsze najpierw sprawdź oś!',
          wykZwierz([8, 6, 2, 4], { skala: 2, osKolor: true, tytul: 'Ulubione zwierzęta' })),
        K('pokaz', 'Słupek kota sięga do kreski 6 – więc kota wybrało 6 dzieci, a nie 3. Nie liczymy kresek, tylko czytamy liczbę przy kresce.', wykZwierz([8, 6, 2, 4], { skala: 2, linia: [1], zazn: [1] })),
        K('pokaz', 'Słupek kończy się w połowie między kreskami 4 i 6? To liczba w środku: 5.', wykZwierz([8, 6, 2, 5], { skala: 2, linia: [3], zazn: [3] }), ['między 4 a 6 jest 5']),
        K('pokaz', 'Przy dużych liczbach oś rośnie co 5 albo co 10. Słupek między 30 a 40, dokładnie w połowie – to 35.',
          sc('lk-wykres', { dane: [{ et: 'Ola', v: 20 }, { et: 'Kuba', v: 35 }, { et: 'Ania', v: 10 }], skala: 10, linia: [1], zazn: [1], tytul: 'Przeczytane strony' })),
        K('zapis', 'Czytanie diagramu w trzech krokach.', null, ['1. Co ile są liczby na osi?', '2. Od czubka słupka – linią w lewo.', '3. Czytam liczbę (między kreskami – liczba w środku).']),
        P('zrob', 'Ile dzieci lubi gruszki?', wykOwoce([6, 4, 3, 5], { pyt: 2 }), [], 3, { odczyt: true }),
        P('zrob', 'Ile dzieci wybrało psa? Uważaj na oś!', wykZwierz([8, 6, 2, 4], { skala: 2, pyt: 0 }), [], 8, { odczyt: true, wybor: [8, 4, 5], poDobrej: 'Brawo! Liczby na osi rosną co 2, a słupek sięga do 8.' }),
        P('zrob', 'Ile dzieci wybrało chomika?', wykZwierz([8, 6, 2, 5], { skala: 2, pyt: 3 }), [], 5, { odczyt: true, wybor: [5, 4, 6] })
      ];
    },
    proba: function (los) {
      var skala = losZ(los, [1, 2, 2, 5]), v = [0, 0, 0, 0].map(function () { return skala === 5 ? 5 * los1(los, 1, 8) : los1(los, 1, skala === 2 ? 10 : 8); });
      var p = pytanieDanych(los, ZWIERZ, v, 'wybrało');
      p.rys = wykZwierz(v, { skala: skala, max: skala === 5 ? 40 : skala === 2 ? 10 : undefined });
      p.klucz = p.zad + v.join() + skala;
      return p;
    }
  });

  lekcja({
    id: 'd-pytania', dzial: 'dane', kl: 2, nazwa: 'Ile więcej? Ile razem?', krotko: 'Dodawać czy odejmować?',
    regula: '„Ile razem”, „ile wszystkich” – dodaję. „O ile więcej”, „o ile mniej” – odejmuję mniejszą liczbę od większej.',
    obrazek: function () { return wykOwoce([6, 4, 3, 5], { roznica: [0, 2], wartosci: true }); },
    kroki: function () {
      return [
        K('poco', 'Każde dziecko wybrało jeden ulubiony owoc. Z wykresu można odpowiedzieć na wiele pytań. Najważniejsze dwa to: ile razem i o ile więcej.', wykOwoce([6, 4, 3, 5], { wartosci: true })),
        K('pokaz', 'Ile dzieci lubi jabłka albo banany – razem? Łączymy dwie grupy, więc dodajemy.', wykOwoce([6, 4, 3, 5], { wartosci: true, zazn: [0, 1] }), ['6 + 4 = 10']),
        K('pokaz', 'O ile więcej dzieci lubi jabłka niż gruszki? Porównujemy dwa słupki. Ta część wyższego słupka, która wystaje ponad niższy, to różnica.',
          wykOwoce([6, 4, 3, 5], { wartosci: true, roznica: [0, 2] })),
        K('zapis', 'Różnicę liczymy odejmowaniem: od większej liczby odejmujemy mniejszą.', wykOwoce([6, 4, 3, 5], { wartosci: true, roznica: [0, 2] }), ['6 − 3 = 3', 'o 3 dzieci więcej']),
        K('pokaz', 'Ilu dzieci w ogóle pytano? To pytanie o wszystkich – dodajemy wszystkie słupki.', wykOwoce([6, 4, 3, 5], { wartosci: true }), ['6 + 4 + 3 + 5 = 18']),
        K('pokaz', 'Uważaj na słowa w pytaniu! One mówią, co robić.', null, ['razem, wszystkich, łącznie → dodaję', 'o ile więcej, o ile mniej → odejmuję']),
        P('zrob', 'Każde dziecko wybrało jedno ulubione zwierzę. O ile więcej dzieci wybrało psa niż chomika? Najpierw odczytaj obie liczby.', wykZwierz([7, 5, 2, 3]), ['7 − 3 = ?'], 4, { odczyt: true }),
        P('zrob', 'Ile dzieci wybrało kota albo rybki – razem?', wykZwierz([7, 5, 2, 3]), ['5 + 2 = ?'], 7, { odczyt: true }),
        P('zrob', 'O ile mniej dzieci wybrało rybki niż kota? Oś rośnie co 2!', wykZwierz([8, 6, 2, 4], { skala: 2 }), ['6 − 2 = ?'], 4, { odczyt: true })
      ];
    },
    proba: function (los) {
      var skala = losZ(los, [1, 2]), v = [0, 0, 0, 0].map(function () { return los1(los, 1, skala === 2 ? 10 : 8); });
      var p = pytanieDanych(los, ZWIERZ, v, 'wybrało', true);
      p.rys = wykZwierz(v, { skala: skala, max: skala === 2 ? 10 : undefined });
      p.klucz = p.zad + v.join() + skala;
      return p;
    }
  });

  var DZIECI = [{ et: 'Ola', z: 1 }, { et: 'Kuba' }, { et: 'Ania', z: 1 }, { et: 'Tomek' }];
  lekcja({
    id: 'd-piktogram', dzial: 'dane', kl: 2, nazwa: 'Piktogram – obrazki zamiast liczb', krotko: 'Najpierw przeczytaj klucz!',
    regula: 'W piktogramie najpierw czytam klucz: ile znaczy jeden obrazek. Potem liczę obrazki co tyle, a pół obrazka to połowa.',
    obrazek: function () { return sc('lk-piktogram', { wiersze: [{ et: 'Ola', n: 3 }, { et: 'Kuba', n: 2.5 }], klucz: 2, kluczWyr: true }); },
    kroki: function () {
      return [
        K('poco', 'Dzieci zbierały jabłka. Zamiast pisać liczby, narysowano jabłka – to jest piktogram.', sc('lk-piktogram', { wiersze: [{ et: 'Ola', n: 4 }, { et: 'Kuba', n: 3 }, { et: 'Ania', n: 5 }], klucz: 1 })),
        K('pokaz', 'Tu każde jabłko na obrazku to 1 zebrane jabłko. Ola ma 4 obrazki – zebrała 4 jabłka.', sc('lk-piktogram', { wiersze: [{ et: 'Ola', n: 4 }, { et: 'Kuba', n: 3 }, { et: 'Ania', n: 5 }], klucz: 1, zazn: 0, kluczWyr: true })),
        K('pokaz', 'Gdy jabłek jest dużo, rysowanie zajęłoby wieki! Wtedy jeden obrazek znaczy więcej. Zawsze najpierw czytaj KLUCZ: tu 1 obrazek to 2 jabłka.',
          sc('lk-piktogram', { wiersze: [{ et: 'Ola', n: 3 }, { et: 'Kuba', n: 2.5 }, { et: 'Ania', n: 4 }], klucz: 2, kluczWyr: true })),
        K('pokaz', 'Ola ma 3 obrazki, a każdy to 2 jabłka. Liczymy dwójkami: 2, 4, 6. Ola zebrała 6 jabłek.', sc('lk-piktogram', { wiersze: [{ et: 'Ola', n: 3 }, { et: 'Kuba', n: 2.5 }, { et: 'Ania', n: 4 }], klucz: 2, zazn: 0, licz: 0 }), ['2 + 2 + 2 = 6']),
        K('pokaz', 'Kuba ma 2 całe obrazki i pół. Pół obrazka to połowa z 2, czyli 1. Liczymy: 2, 4 i jeszcze 1 – razem 5.', sc('lk-piktogram', { wiersze: [{ et: 'Ola', n: 3 }, { et: 'Kuba', n: 2.5 }, { et: 'Ania', n: 4 }], klucz: 2, zazn: 1, licz: 1 }), ['2 + 2 + 1 = 5']),
        K('zapis', 'Częsty błąd: policzyć obrazki i zapomnieć o kluczu. 3 obrazki to nie 3 jabłka, tylko 6!', null, ['3 obrazki × 2 jabłka = 6 jabłek', 'pół obrazka = połowa klucza']),
        P('zrob', 'Ile jabłek zebrała Ania? Klucz: 1 obrazek to 2 jabłka.', sc('lk-piktogram', { wiersze: [{ et: 'Ola', n: 3 }, { et: 'Kuba', n: 2.5 }, { et: 'Ania', n: 4 }], klucz: 2, zazn: 2 }), ['4 × 2 = ?'], 8, { wybor: [8, 4, 6] }),
        P('zrob', 'Tu 1 obrazek to 5 jabłek. Ile zebrał Tomek?', sc('lk-piktogram', { wiersze: [{ et: 'Tomek', n: 3 }, { et: 'Zosia', n: 2 }], klucz: 5, zazn: 0, kluczWyr: true }), ['5 + 5 + 5 = ?'], 15, { wybor: [15, 3, 8] }),
        P('zrob', 'Kto zebrał najwięcej jabłek?', sc('lk-piktogram', { wiersze: [{ et: 'Ola', n: 3 }, { et: 'Kuba', n: 2.5 }, { et: 'Ania', n: 4 }], klucz: 2 }), [], 'Ania', wyb(['Ola', 'Kuba', 'Ania'], { staly: true }))
      ];
    },
    proba: function (los) {
      var klucz = losZ(los, [1, 2, 2, 5, 10]), w = DZIECI.map(function (d) { return { et: d.et, n: los1(los, 1, 5) + (klucz === 2 || klucz === 10 ? losZ(los, [0, 0, 0.5]) : 0) }; });
      var i = los1(los, 0, 3), d = DZIECI[i];
      var p = { zad: 'Ile jabłek zebrał' + (d.z ? 'a' : '') + ' ' + d.et + '? ?', odp: w[i].n * klucz, fakt: true, i: i,
        rys: sc('lk-piktogram', { wiersze: w, klucz: klucz }) };
      if (w[i].n % 1 === 0) { p.dzialanie = w[i].n + ' × ' + klucz; delete p.fakt; }
      p.klucz = p.zad + JSON.stringify(w) + klucz;
      return p;
    }
  });

  // ============ WZORY I PORZĄDKI (kl. 1) – rysunki: scena „tm-wz” z js/wzory.js ============
  function wk(f, k, r) { var x = { f: f, k: k }; if (r) x.r = r; return x; }
  function wem(e, nz, kat, r) { var x = { e: e, nz: nz, kat: kat }; if (r) x.r = r; return x; }
  function wzR(el, o) { return sc('tm-wz', Object.assign({ el: el }, o || {})); }
  function luk() { return { luka: true, et: '?' }; }
  // ciąg według wzoru: ciagWz('ABB', [a, b], 9) → a b b a b b a b b
  function ciagWz(wzor, el, dl) { var t = []; for (var i = 0; i < dl; i++) t.push(el['ABCD'.indexOf(wzor[i % wzor.length])]); return t; }
  function ramkiWz(dl, p) { var r = []; for (var a = 0, c = 0; a < dl; a += p, c++) r.push([a, Math.min(dl, a + p) - 1, c, a + p > dl]); return r; }
  var WZ_KOL = ['cz', 'ni', 'zo', 'zi'], WZ_KSZ = ['kolo', 'kwadrat', 'trojkat', 'gwiazda', 'serce'];
  var WZ_EMOJI = [[wem('🍎', 'jabłko', 'owoce'), wem('🍌', 'banan', 'owoce'), wem('🍇', 'winogrona', 'owoce'), wem('🍓', 'truskawka', 'owoce')],
    [wem('🐶', 'pies', 'zwierzeta'), wem('🐱', 'kot', 'zwierzeta'), wem('🐰', 'królik', 'zwierzeta'), wem('🐸', 'żaba', 'zwierzeta')],
    [wem('🚗', 'auto', 'pojazdy'), wem('🚌', 'autobus', 'pojazdy'), wem('🚲', 'rower', 'pojazdy'), wem('🚂', 'pociąg', 'pojazdy')]];
  // trzy różne elementy do rytmu (kolory, kształty albo obrazki)
  function wzTrzy(los) {
    var r = los1(los, 0, 2);
    if (r === 0) { var f = losZ(los, WZ_KSZ); return tasuj(WZ_KOL, los).slice(0, 3).map(function (k) { return wk(f, k); }); }
    if (r === 1) { var k = losZ(los, ['cz', 'ni', 'zi']); return tasuj(WZ_KSZ, los).slice(0, 3).map(function (f) { return wk(f, k); }); }
    return tasuj(losZ(los, WZ_EMOJI), los).slice(0, 3);
  }
  function wzId(x) { return x.luka ? '?' : (x.e || x.f + x.k) + (x.r || ''); }
  // „Spróbuj sam”: rytm z jednym okienkiem (na końcu albo w środku) i trzy ponumerowane obrazki do wyboru
  function probaRytm(los, wSrodku) {
    var wz = losZ(los, ['AB', 'AB', 'ABB', 'AAB', 'ABC']), el3 = wzTrzy(los), p = wz.length;
    var dl = wSrodku ? Math.max(7, 3 * p) : Math.max(6, 2 * p + 1) + los1(los, 0, 1), seq = ciagWz(wz, el3, wSrodku ? dl : dl + 1);
    var j = wSrodku ? los1(los, 1, dl - 2) : dl, dobry = seq[j];
    var opcje = tasuj(el3, los);
    seq[j] = luk();
    return { zad: (wSrodku ? 'Który obrazek pasuje w puste okienko?' : 'Który obrazek będzie dalej?') + ' Wpisz jego numer: ?', odp: opcje.indexOf(dobry) + 1, fakt: true,
      rys: wzR(seq, { opcje: opcje, R: 26 }), klucz: seq.map(wzId).join() + '|' + opcje.map(wzId).join() };
  }

  var CZK = wk('kolo', 'cz'), NIK = wk('kolo', 'ni'), ZOK = wk('kolo', 'zo');
  var ZOKO = wk('kolo', 'zo'), NIKW = wk('kwadrat', 'ni');
  lekcja({
    id: 'wzl-rytm', dzial: 'wzory', kl: 1, nazwa: 'Co to jest rytm?', krotko: 'Szukamy kawałka, który się powtarza.',
    regula: 'Rytm to kawałek, który się powtarza. Znajdź ten kawałek, zaznacz go palcem i powtarzaj CAŁY kawałek od początku – nie tylko ostatni obrazek.',
    obrazek: function () { return wzR(ciagWz('ABB', [ZOKO, NIKW], 9), { ramki: ramkiWz(9, 3) }); },
    kroki: function () {
      var abb = ciagWz('ABB', [ZOKO, NIKW], 8);
      return [
        K('poco', 'Popatrz na te koraliki: czerwony, niebieski, czerwony, niebieski… Ciągle powtarza się to samo. Takie powtarzanie to rytm. Rytm jest w piosenkach, w szlaczkach w zeszycie i na koralach.', wzR(ciagWz('AB', [CZK, NIK], 8))),
        K('pokaz', 'Patrzymy od początku: czerwony, niebieski. I znowu: czerwony, niebieski. Ten kawałek się powtarza. Zaznaczamy każdy kawałek ramką.', wzR(ciagWz('AB', [CZK, NIK], 8), { ramki: ramkiWz(8, 2) })),
        K('pokaz', 'Kawałek może być dłuższy: kółko, kwadrat, kwadrat. Zaznacz palcem pierwszy kawałek i sprawdź, czy dalej jest tak samo.', wzR(ciagWz('ABB', [ZOKO, NIKW], 9), { ramki: [[0, 2, 0]] })),
        K('pokaz', 'Tak – wszystkie kawałki są takie same. Każda ramka to kółko i dwa kwadraty.', wzR(ciagWz('ABB', [ZOKO, NIKW], 9), { ramki: ramkiWz(9, 3) })),
        K('pokaz', 'Co będzie dalej? Ostatni kawałek się urwał: jest kółko i jeden kwadrat. Brakuje w nim jeszcze jednego kwadratu.', wzR(abb.concat([luk()]), { ramki: ramkiWz(9, 3) })),
        K('zapis', 'Rytm można zapisać literami. Takie same obrazki – ta sama litera.', wzR(ciagWz('ABB', [ZOKO, NIKW], 6), { pod: ['A', 'B', 'B', 'A', 'B', 'B'] }), ['kółko, kwadrat, kwadrat → A B B', 'A B B | A B B | A B B …']),
        K('pokaz', 'Uwaga, częsty błąd! Ktoś patrzy tylko na ostatni obrazek i powtarza go: kwadrat, kwadrat, kwadrat… To źle! Powtarzamy CAŁY kawałek: kółko, kwadrat, kwadrat.',
          wzR(ciagWz('ABB', [ZOKO, NIKW], 6).concat([NIKW, NIKW]), { pod: ['', '', '', '', '', '', '✗', '✗'], podKol: '#d64545', ramki: ramkiWz(6, 3) })),
        P('zrob', 'Co będzie dalej? Wpisz numer obrazka.', wzR(ciagWz('AB', [wk('serce', 'cz'), wk('gwiazda', 'zo')], 7).concat([luk()]), { opcje: [wk('serce', 'cz'), wk('kolo', 'ni'), wk('gwiazda', 'zo')], R: 26 }), [], 3,
          { wybor: [1, 2, 3], staly: true, odczyt: true, poDobrej: 'Brawo! Serce, gwiazdka – i znowu serce, gwiazdka.' }),
        P('zrob', 'A tu? Najpierw znajdź kawałek, który się powtarza.', wzR(ciagWz('ABC', WZ_EMOJI[0].slice(0, 3), 8).concat([luk()]), { opcje: [WZ_EMOJI[0][1], WZ_EMOJI[0][2], WZ_EMOJI[0][0]], R: 26 }), [], 2,
          { wybor: [1, 2, 3], staly: true, odczyt: true, poDobrej: 'Brawo! Jabłko, banan, winogrona – i znowu od początku.' }),
        P('zrob', 'Uważaj – pieski są dwa! Co będzie dalej?', wzR(ciagWz('AAB', WZ_EMOJI[1].slice(0, 2), 7).concat([luk()]), { opcje: [WZ_EMOJI[1][1], WZ_EMOJI[1][0], WZ_EMOJI[1][2]], R: 26 }), [], 2,
          { wybor: [1, 2, 3], staly: true, odczyt: true, poDobrej: 'Brawo! Pies, pies, kot – i znowu pies.' })
      ];
    },
    proba: function (los) { return probaRytm(los, false); }
  });

  lekcja({
    id: 'wzl-brak', dzial: 'wzory', kl: 1, nazwa: 'Czego brakuje w rytmie?', krotko: 'To samo miejsce w innym kawałku.',
    regula: 'Gdy w środku rytmu brakuje obrazka, zaznaczam kawałki ramkami. Brakuje tego, co stoi na tym samym miejscu w innym kawałku.',
    obrazek: function () { var s = ciagWz('ABC', [CZK, ZOK, NIK], 9); s[4] = luk(); return wzR(s, { ramki: ramkiWz(9, 3), zazn: [1], strz: [[1, 4]] }); },
    kroki: function () {
      var s = ciagWz('ABC', [CZK, ZOK, NIK], 9); s[4] = luk();
      return [
        K('poco', 'Ktoś zgubił jeden koralik z korali! Korale mają rytm, więc możemy odgadnąć, jaki koralik był w tym miejscu.', wzR(s)),
        K('pokaz', 'Najpierw szukamy kawałka, który się powtarza: czerwony, żółty, niebieski. Zaznaczamy kawałki ramkami.', wzR(s, { ramki: ramkiWz(9, 3) })),
        K('pokaz', 'Okienko jest w drugiej ramce, na drugim miejscu. Patrzymy na drugie miejsce w pierwszej ramce: tam jest żółty koralik.', wzR(s, { ramki: ramkiWz(9, 3), zazn: [1], strz: [[1, 4]] })),
        K('pokaz', 'Sprawdzamy w trzeciej ramce: na drugim miejscu też jest żółty. Brakuje żółtego koralika!', wzR(s, { ramki: ramkiWz(9, 3), zazn: [1, 7] })),
        K('zapis', 'Tak szukamy brakującego obrazka – w trzech krokach.', null, ['1. Szukam kawałka, który się powtarza.', '2. Zaznaczam kawałki ramkami.', '3. Patrzę na to samo miejsce w innym kawałku.']),
        K('pokaz', 'Uwaga, częsty błąd! Nie wstawiaj tego samego, co stoi tuż obok okienka. Obok stoi niebieski – ale na tym miejscu w kawałku jest żółty.',
          wzR(s, { ramki: ramkiWz(9, 3), zazn: [3], pod: ['', '', '', '✗', '', '', '', '', ''], podKol: '#d64545' })),
        P('zrob', 'Czego brakuje? Wpisz numer obrazka.', wzR([wk('gwiazda', 'zo'), wk('serce', 'cz'), wk('gwiazda', 'zo'), luk(), wk('gwiazda', 'zo'), wk('serce', 'cz'), wk('gwiazda', 'zo')],
          { opcje: [wk('gwiazda', 'zo'), wk('serce', 'cz'), wk('kolo', 'ni')], R: 26 }), [], 2, { wybor: [1, 2, 3], staly: true, odczyt: true, poDobrej: 'Brawo! Gwiazdka, serce – i znowu gwiazdka, serce.' }),
        P('zrob', 'A tu? Kawałek ma trzy obrazki.', wzR([WZ_EMOJI[2][0], WZ_EMOJI[2][1], WZ_EMOJI[2][1], WZ_EMOJI[2][0], luk(), WZ_EMOJI[2][1], WZ_EMOJI[2][0], WZ_EMOJI[2][1], WZ_EMOJI[2][1]],
          { opcje: [WZ_EMOJI[2][0], WZ_EMOJI[2][2], WZ_EMOJI[2][1]], R: 26 }), [], 3, { wybor: [1, 2, 3], staly: true, odczyt: true, poDobrej: 'Brawo! Auto, autobus, autobus – w każdej ramce tak samo.' }),
        P('zrob', 'Liczby też mają rytm: 2, 4, ?, 8, 10. Jaka liczba się zgubiła?', null, ['4 + 2 = ?'], 6)
      ];
    },
    proba: function (los) { return probaRytm(los, true); }
  });

  var ZBIOR = [wk('kolo', 'cz'), wk('kwadrat', 'ni'), wk('kwadrat', 'cz'), wk('kolo', 'ni'), wk('kolo', 'cz'), wk('kwadrat', 'cz'), wk('kwadrat', 'ni')];
  function wgCechy(lista, c, v) { return lista.filter(function (x) { return x[c] === v; }); }
  lekcja({
    id: 'wzl-sortuj', dzial: 'wzory', kl: 1, nazwa: 'Sortujemy według jednej cechy', krotko: 'Kolor albo kształt – nie oba naraz.',
    regula: 'Sortuję według jednej cechy – tej, o którą pyta zadanie. Gdy sortuję według koloru, kształt nie ma znaczenia. Na koniec sprawdzam każde pudełko.',
    obrazek: function () { return wzR([], { grupy: [{ et: 'czerwone', el: wgCechy(ZBIOR, 'k', 'cz') }, { et: 'niebieskie', el: wgCechy(ZBIOR, 'k', 'ni') }] }); },
    kroki: function () {
      return [
        K('poco', 'Po zabawie trzeba posprzątać klocki. Mama mówi: czerwone do jednego pudełka, niebieskie do drugiego. To jest sortowanie – układamy rzeczy według jednej cechy.', wzR(ZBIOR)),
        K('pokaz', 'Sortujemy według koloru. Patrzymy tylko na kolor: wszystkie czerwone idą razem, wszystkie niebieskie – razem.',
          wzR([], { grupy: [{ et: 'czerwone', el: wgCechy(ZBIOR, 'k', 'cz') }, { et: 'niebieskie', el: wgCechy(ZBIOR, 'k', 'ni') }] })),
        K('pokaz', 'Te same klocki można posortować inaczej – według kształtu. Teraz kolor nie ma znaczenia: kółka razem, kwadraty razem.',
          wzR([], { grupy: [{ et: 'kółka', el: wgCechy(ZBIOR, 'f', 'kolo') }, { et: 'kwadraty', el: wgCechy(ZBIOR, 'f', 'kwadrat') }] })),
        K('pokaz', 'Uwaga, częsty błąd! Ktoś zrobił pudełko „czerwone kółka” i pudełko „niebieskie kwadraty”. A czerwony kwadrat i niebieskie kółko nie mają gdzie iść! Sortujemy według JEDNEJ cechy, nie dwóch naraz.',
          wzR([], { grupy: [{ et: 'czerwone kółka', el: [wk('kolo', 'cz'), wk('kolo', 'cz')] }, { et: 'niebieskie kwadraty', el: [wk('kwadrat', 'ni'), wk('kwadrat', 'ni')] }, { et: 'gdzie?', el: [wk('kwadrat', 'cz'), wk('kolo', 'ni')] }] })),
        K('pokaz', 'Można też sortować według tego, co to jest: owoce do koszyka, zwierzęta na łąkę.',
          wzR([], { grupy: [{ et: 'owoce', el: [WZ_EMOJI[0][0], WZ_EMOJI[0][1], WZ_EMOJI[0][2]] }, { et: 'zwierzęta', el: [WZ_EMOJI[1][0], WZ_EMOJI[1][1], WZ_EMOJI[1][2]] }] })),
        K('zapis', 'Jak sortować – w trzech krokach.', null, ['1. Na co patrzę? Kolor, kształt, czy co to jest?', '2. Biorę po kolei każdy obrazek.', '3. Sprawdzam: w pudełku wszystko ma tę samą cechę.']),
        P('zrob', 'Sortujemy według koloru. Do którego pudełka włożysz żółty kwadrat?',
          [wzR([wk('kwadrat', 'zo')], { zazn: [0] }), wzR([], { grupy: [{ et: 'czerwone', el: [wk('kwadrat', 'cz'), wk('kwadrat', 'cz')] }, { et: 'żółte', el: [wk('kolo', 'zo'), wk('kolo', 'zo')] }] })], [], 'żółte',
          wyb(['czerwone', 'żółte'], { staly: true, poDobrej: 'Brawo! Sortujemy według koloru – kształt nie ma znaczenia.' })),
        P('zrob', 'Sortujemy według kształtu. Gdzie pójdzie niebieskie kółko?',
          [wzR([wk('kolo', 'ni')], { zazn: [0] }), wzR([], { grupy: [{ et: 'kółka', el: [wk('kolo', 'cz'), wk('kolo', 'zo')] }, { et: 'trójkąty', el: [wk('trojkat', 'ni'), wk('trojkat', 'ni')] }] })], [], 'kółka',
          wyb(['kółka', 'trójkąty'], { staly: true, poDobrej: 'Brawo! Sortujemy według kształtu – kolor nie ma znaczenia.' })),
        P('zrob', 'Co nie pasuje do pudełka „owoce”?', wzR([], { grupy: [{ et: 'owoce', el: [WZ_EMOJI[0][0], WZ_EMOJI[0][1], WZ_EMOJI[2][0], WZ_EMOJI[0][2]] }] }), [], 'auto',
          wyb(['jabłko', 'auto', 'banan'], { staly: true, poDobrej: 'Brawo! Auto to pojazd, a nie owoc.' }))
      ];
    },
    proba: function (los) {
      var ks = tasuj(['cz', 'ni', 'zo'], los).slice(0, los1(los, 2, 3)), fs = tasuj(WZ_KSZ, los).slice(0, los1(los, 2, 3)), el = [];
      for (var i = 0; i < 8; i++) el.push(wk(fs[los1(los, 0, fs.length - 1)], ks[los1(los, 0, ks.length - 1)]));
      var kolor = los() < 0.5, v = kolor ? losZ(los, ks) : losZ(los, fs), c = kolor ? 'k' : 'f';
      var nazwa = kolor ? { cz: 'czerwone', ni: 'niebieskie', zo: 'żółte' }[v] : { kolo: 'kółka', kwadrat: 'kwadraty', trojkat: 'trójkąty', gwiazda: 'gwiazdki', serce: 'serca' }[v];
      return { zad: 'Sortujemy według ' + (kolor ? 'koloru' : 'kształtu') + '. Ile obrazków trafi do pudełka „' + nazwa + '”? ?', odp: wgCechy(el, c, v).length, fakt: true,
        rys: wzR(el, { R: 26 }), licz: { c: c, v: v }, klucz: el.map(wzId).join() + c + v };
    }
  });

  var MIS = function (r) { return wem('🐻', 'miś', 'zwierzeta', r); };
  lekcja({
    id: 'wzl-porzadek', dzial: 'wzory', kl: 1, nazwa: 'Od najmniejszego do największego', krotko: 'Szukam najmniejszego z tych, które zostały.',
    regula: 'Porządkuję tak: szukam najmniejszego i stawiam go jako pierwszego. Potem spośród tych, które zostały, znowu szukam najmniejszego – i tak do końca. W liczbach najpierw porównuję dziesiątki.',
    obrazek: function () { return wzR([MIS(0.4), MIS(0.6), MIS(0.8), MIS(1)], { pod: ['1', '2', '3', '4'] }); },
    kroki: function () {
      var nieul = [MIS(0.8), MIS(0.4), MIS(1), MIS(0.6)];
      return [
        K('poco', 'Misie idą na spacer – od najmniejszego do największego. Tak samo ustawiamy się na WF-ie według wzrostu.', wzR([MIS(0.4), MIS(0.6), MIS(0.8), MIS(1)])),
        K('pokaz', 'Tu misie stoją bez porządku. Szukamy najmniejszego – on stanie pierwszy.', wzR(nieul, { zazn: [1], pod: ['', '1', '', ''] })),
        K('pokaz', 'Z tych, które zostały, znowu szukamy najmniejszego – to numer 2. Potem numer 3, a największy na końcu.', wzR(nieul, { pod: ['3', '1', '4', '2'] })),
        K('pokaz', 'Paski porównujemy od tej samej kreski. Patrzymy, gdzie się kończą – albo liczymy kratki.', wzR([{ pasek: 6, k: 'ni' }, { pasek: 3, k: 'cz' }, { pasek: 8, k: 'zi' }], { paski: true, pod: ['2', '1', '3'] })),
        K('pokaz', 'Liczby też porządkujemy. Najpierw patrzymy na dziesiątki: 19 ma jedną dziesiątkę, a 31 – trzy. Uwaga: 13 i 31 to różne liczby! Ważne, która cyfra stoi pierwsza.',
          wzR([{ liczba: 31 }, { liczba: 13 }, { liczba: 19 }, { liczba: 30 }], { pod: ['4', '1', '2', '3'] })),
        K('zapis', 'Ułożone liczby zapisujemy po kolei, od najmniejszej.', null, ['13, 19, 30, 31']),
        K('pokaz', 'Uwaga, częsty błąd! Zadanie mówi „od najmniejszego”, a ktoś zaczyna od największego. Zawsze przeczytaj, od czego zacząć.', wzR([MIS(1), MIS(0.8), MIS(0.6), MIS(0.4)], { pod: ['✗', '', '', ''], podKol: '#d64545' })),
        P('zrob', 'Który pasek jest najkrótszy? Wpisz jego numer.', wzR([{ pasek: 7, k: 'cz' }, { pasek: 9, k: 'ni' }, { pasek: 4, k: 'zi' }], { paski: true, pod: ['1', '2', '3'] }), [], 3,
          { wybor: [1, 2, 3], staly: true, odczyt: true, poDobrej: 'Brawo! Zielony pasek kończy się najwcześniej.' }),
        P('zrob', 'Która liczba będzie pierwsza, gdy ułożysz je od najmniejszej: 42, 24, 40?', wzR([{ liczba: 42 }, { liczba: 24 }, { liczba: 40 }]), [], 24,
          { wybor: [42, 24, 40], staly: true, odczyt: true, poDobrej: 'Brawo! 24 ma tylko 2 dziesiątki – jest najmniejsza.' }),
        P('zrob', 'Na którym miejscu stanie zaznaczony miś, gdy ustawisz misie od najmniejszego?', wzR([MIS(0.6), MIS(1), MIS(0.4), MIS(0.8)], { zazn: [3] }), [], 3,
          { wybor: [1, 2, 3, 4], staly: true, odczyt: true, poDobrej: 'Brawo! Dwa misie są mniejsze, więc ten stanie trzeci.' })
      ];
    },
    proba: function (los) {
      var paski = los() < 0.5, n = los1(los, 3, 4), el;
      if (paski) {
        var dl = tasuj([2, 3, 4, 5, 6, 7, 8, 9], los).slice(0, n), kol = tasuj(['cz', 'ni', 'zo', 'zi'], los);
        el = dl.map(function (d, i) { return { pasek: d, k: kol[i] }; });
      } else {
        var baza = losZ(los, [MIS(1), wk('gwiazda', 'zo'), wk('kolo', 'ni'), wem('🐰', 'królik', 'zwierzeta')]), wiel = tasuj(n === 3 ? [0.45, 0.72, 1] : [0.4, 0.6, 0.8, 1], los);
        el = wiel.map(function (r) { var x = Object.assign({}, baza); x.r = r; return x; });
      }
      var z = los1(los, 0, n - 1), v = el.map(function (x) { return x.pasek || x.r; });
      return { zad: 'Na którym miejscu stanie zaznaczony ' + (paski ? 'pasek, gdy ułożysz paski od najkrótszego' : 'obrazek, gdy ułożysz od najmniejszego') + '? ?',
        odp: v.filter(function (x) { return x <= v[z]; }).length, fakt: true, miejsce: true,
        rys: wzR(el, paski ? { paski: true, zazn: [z] } : { zazn: [z], R: 30 }), klucz: v.join() + ':' + z };
    }
  });

  // ============ TERMOMETR (termometr.js rysuje scenę „tm-termo”) ============
  // Najpierw słowami: pod zerem podpisy są niebieskie i bez minusa, w treści – „stopnie mrozu”. Znak minus (−3 °C) wprowadza lekcja „tr-minus”.

  var TER1 = { od: 0, do: 20, krok: 1, co: 5 }, TER2 = { od: 0, do: 40, krok: 2, co: 10 }, TERM = { od: -10, do: 10, krok: 1, co: 5 }, TERMM = { od: -10, do: 10, krok: 1, co: 5, minus: true };
  function ter(skala, o) { var s = sc('tm-termo', { od: skala.od, do: skala.do, krok: skala.krok, co: skala.co, t: null }); if (skala.minus) s.minus = true; if (o) for (var x in o) s[x] = o[x]; return s; }
  function terKilka(skala, lista) { return sc('tm-termo', { skala: 1.2, lista: lista.map(function (o) { var s = ter(skala, o); delete s.typ; return s; }) }); }
  // skoki co jedną kreskę od z do na (łuki przy rurce)
  function terSkoki(skala, z, na) { var t = [], kr = na > z ? skala.krok : -skala.krok; for (var v = z; v !== na; v += kr) t.push({ z: v, na: v + kr }); return t; }
  function kostek(n) { return n + ' ' + Odmiana.odm(n, 'kostkę', 'kostki', 'kostek'); }
  function terStopnie(n) { return n + ' ' + Odmiana.odm(n, 'stopień', 'stopnie', 'stopni'); }
  function terByly(n) { return Odmiana.odm(n, 'był', 'były', 'było'); }

  lekcja({
    id: 'tr-czytam', dzial: 'termometr', kl: 2, nazwa: 'Termometr – jak go czytać?', krotko: 'Patrz na czubek słupka.',
    regula: 'Najpierw sprawdzam, co ile są kreski. Potem patrzę na czubek czerwonego słupka i liczę kreski od najbliższego podpisu.',
    obrazek: function () { return ter(TER1, { t: 13, znaki: [{ v: 13, et: 'czubek' }] }); },
    kroki: function () {
      return [
        K('poco', 'Termometr mierzy temperaturę – mówi, jak jest ciepło albo zimno. Gdy robi się cieplej, czerwony słupek rośnie. Gdy robi się zimniej – maleje.',
          terKilka(TER1, [{ t: 6, pod: 'rano' }, { t: 15, pod: 'w południe' }])),
        K('pokaz', 'Temperaturę mierzymy w stopniach. Liczby obok kresek to podpisy: 0, 5, 10, 15, 20. Od 10 do 15 jest 5 małych kroków, więc jedna kreska to 1 stopień.',
          ter(TER1, { skoki: terSkoki(TER1, 10, 15), grupy: [{ z: 10, na: 15, et: '5°' }] })),
        K('pokaz', 'Temperaturę odczytujemy zawsze przy CZUBKU słupka – tam, gdzie czerwony słupek się kończy. Nie patrzymy na kulkę na dole.',
          ter(TER1, { t: 13, znaki: [{ v: 13, et: 'czubek' }] })),
        K('pokaz', 'Podpis tuż pod czubkiem to 10. Od niego liczymy kreski w górę: 11, 12, 13. Termometr pokazuje 13 stopni.',
          ter(TER1, { t: 13, skoki: terSkoki(TER1, 10, 13), znaki: [{ v: 13, et: '13' }] }), ['10 + 3 = 13', '13 stopni, krótko: 13°']),
        K('zapis', 'Czytanie termometru w trzech krokach.', null, ['1. Co ile są kreski?', '2. Gdzie jest czubek słupka?', '3. Liczę kreski od najbliższego podpisu.']),
        P('zrob', 'Ile stopni pokazuje ten termometr?', ter(TER1, { t: 8 }), [], 8, { odczyt: true, wybor: [8, 7, 12] }),
        K('pokaz', 'Częsty błąd: przeczytać podpis, który jest blisko czubka, i nie policzyć kresek. Tu blisko jest podpis 15, ale czubek jest 2 kreski niżej. Liczymy w dół: 14, 13. To 13 stopni, a nie 15.',
          ter(TER1, { t: 13, skoki: terSkoki(TER1, 15, 13), znaki: [{ v: 13, et: '13' }] })),
        P('zrob', 'A ten termometr? Policz kreski od najbliższego podpisu.', ter(TER1, { t: 17 }), [], 17, { odczyt: true, wybor: [17, 15, 18] })
      ];
    },
    proba: function (los) {
      var v;
      do { v = los1(los, 1, 19); } while (v % 5 === 0);
      return { zad: 'Ile stopni pokazuje termometr? ?', odp: v, fakt: true, klucz: 'tr1:' + v, rys: ter(TER1, { t: v }) };
    }
  });

  lekcja({
    id: 'tr-skala2', dzial: 'termometr', kl: 2, nazwa: 'Skala co 2 stopnie', krotko: 'Licz stopnie, nie kreski!',
    regula: 'Gdy od 0 do 10 jest tylko 5 kresek, każda kreska to 2 stopnie. Wtedy liczę dwójkami: 2, 4, 6, 8, 10.',
    obrazek: function () { return ter(TER2, { skoki: terSkoki(TER2, 0, 10), grupy: [{ z: 0, na: 10, et: '10°' }] }); },
    kroki: function () {
      return [
        K('poco', 'Nie każdy termometr ma kreski co 1 stopień. Na tym termometrze podpisy są co 10: 0, 10, 20, 30, 40. Kresek jest mniej – trzeba uważać!', ter(TER2, { t: 26 })),
        K('pokaz', 'Od 0 do 10 jest tylko 5 kroków. Gdyby każda kreska była jednym stopniem, doszlibyśmy do 5, a nie do 10. Więc każda kreska to 2 stopnie.',
          ter(TER2, { skoki: terSkoki(TER2, 0, 10), grupy: [{ z: 0, na: 10, et: '10°' }] }), ['10 : 5 = 2', 'jedna kreska = 2 stopnie']),
        K('pokaz', 'Liczymy dwójkami od podpisu 20 w górę: 22, 24, 26. Czubek jest przy 26 – termometr pokazuje 26 stopni.',
          ter(TER2, { t: 26, skoki: terSkoki(TER2, 20, 26), znaki: [{ v: 26, et: '26' }] }), ['20 + 2 + 2 + 2 = 26']),
        K('zapis', 'Częsty błąd: policzyć kreski zamiast stopni. Od 20 są 3 kreski – ale to nie 23 stopnie!', null, ['3 kreski × 2 stopnie = 6 stopni', '20 + 6 = 26 – dobrze', '20 + 3 = 23 – źle']),
        P('zrob', 'Ile stopni pokazuje termometr? Pamiętaj: kreska to 2 stopnie.', ter(TER2, { t: 14 }), [], 14, { odczyt: true, wybor: [14, 12, 16] }),
        P('zrob', 'A tu? Czubek jest tuż pod podpisem 30.', ter(TER2, { t: 28 }), [], 28, { odczyt: true, wybor: [28, 29, 26] })
      ];
    },
    proba: function (los) {
      var v;
      do { v = 2 * los1(los, 1, 19); } while (v % 10 === 0);
      return { zad: 'Ile stopni pokazuje termometr? Kreska to 2 stopnie. ?', odp: v, fakt: true, klucz: 'tr2:' + v, rys: ter(TER2, { t: v }) };
    }
  });

  lekcja({
    id: 'tr-mroz', dzial: 'termometr', kl: 3, nazwa: 'Mróz – poniżej zera', krotko: 'Pod zerem liczymy w dół.',
    regula: 'Nad zerem jest ciepło, pod zerem – mróz. Pod zerem liczę od zera w dół: im niżej czubek, tym większy mróz.',
    obrazek: function () { return ter(TERM, { t: -3, skoki: terSkoki(TERM, 0, -3), znaki: [{ v: -3, et: '3 mrozu' }] }); },
    kroki: function () {
      return [
        K('poco', 'Zimą bywa tak zimno, że woda zamarza w lód. Wtedy czubek słupka schodzi poniżej zera. Mówimy: jest mróz.',
          terKilka(TERM, [{ t: 4, pod: 'jesień' }, { t: -4, pod: 'zima' }])),
        K('pokaz', 'Zero to granica. Nad zerem – ciepło, pod zerem – mróz. Pod zerem podpisy rosną w DÓŁ: 0, 5, 10. Im niżej, tym zimniej.',
          ter(TERM, { znaki: [{ v: 0, et: 'zero', kol: '#2e7d4f' }] })),
        K('pokaz', 'Ten czubek jest 3 kreski pod zerem. Od zera liczymy w dół: 1, 2, 3. To 3 stopnie mrozu.',
          ter(TERM, { t: -3, skoki: terSkoki(TERM, 0, -3), znaki: [{ v: -3, et: '3' }] }), ['3 stopnie mrozu']),
        K('pokaz', 'Uwaga, pułapka! Ten drugi termometr pokazuje 3 stopnie CIEPŁA – czubek jest 3 kreski NAD zerem. Ta sama liczba, ale zupełnie inna pogoda!',
          terKilka(TERM, [{ t: -3, pod: 'mróz' }, { t: 3, pod: 'ciepło' }])),
        K('zapis', 'Jak to powiedzieć i zapisać?', null, ['3 stopnie mrozu – czubek 3 kreski pod zerem', '3 stopnie ciepła – czubek 3 kreski nad zerem', '0 stopni – czubek dokładnie na zerze']),
        K('pokaz', 'Częsty błąd: pod zerem liczyć w górę, jak przy cieple. Tu czubek jest 2 kreski NAD podpisem 10. Ale pod zerem w górę jest cieplej, więc stopni mrozu ubywa: 9, 8. To 8 stopni mrozu, a nie 12.',
          ter(TERM, { t: -8, skoki: terSkoki(TERM, -10, -8), znaki: [{ v: -8, et: '8' }] })),
        P('zrob', 'Ile stopni mrozu pokazuje termometr?', ter(TERM, { t: -6 }), [], 6, { odczyt: true, wybor: [6, 4, 7] }),
        P('zrob', 'Ciepło czy mróz?', ter(TERM, { t: 7 }), [], 'ciepło', wyb(['ciepło', 'mróz'], { staly: true, poDobrej: 'Brawo! Czubek jest nad zerem – to 7 stopni ciepła.' }))
      ];
    },
    proba: function (los) {
      var v;
      do { v = los1(los, 1, 9); } while (v === 5);
      return { zad: 'Ile stopni mrozu pokazuje termometr? ?', odp: v, fakt: true, klucz: 'trm:' + v, rys: ter(TERM, { t: -v }) };
    }
  });

  lekcja({
    id: 'tr-minus', dzial: 'termometr', kl: 3, nazwa: 'Znak minus: −3\u00a0°C', krotko: 'Minus znaczy: pod zerem.',
    regula: 'Minus przed liczbą znaczy: pod zerem. −3 °C to 3 stopnie mrozu. Im większa liczba po minusie, tym niżej i tym zimniej.',
    obrazek: function () { return ter(TERMM, { t: -3, skoki: terSkoki(TERMM, 0, -3), znaki: [{ v: -3, et: '−3 °C' }] }); },
    kroki: function () {
      return [
        K('poco', 'W prognozie pogody zimą zobaczysz czasem taki zapis: −4 °C. Kreska przed liczbą to znak minus. Mówi, że temperatura jest PONIŻEJ zera.',
          terKilka(TERMM, [{ t: 4, pod: '4 °C' }, { t: -4, pod: '−4 °C' }])),
        K('pokaz', 'Znaczek °C czytamy „stopni Celsjusza”. To jednostka temperatury – tak jak cm to jednostka długości. 7 °C to 7 stopni.',
          ter(TERMM, { t: 7, znaki: [{ v: 7, et: '7 °C' }] })),
        K('pokaz', 'Ten czubek jest 3 kreski pod zerem. Możesz powiedzieć „3 stopnie mrozu” albo „minus 3 stopnie”. To ta sama temperatura, tylko inaczej zapisana.',
          ter(TERMM, { t: -3, skoki: terSkoki(TERMM, 0, -3), znaki: [{ v: -3, et: '−3 °C' }] }), ['3 stopnie mrozu to −3 °C']),
        K('pokaz', 'Policzmy w dół, przez zero: 2, 1, 0, a dalej −1, −2, −3. Po zerze liczenie się nie kończy – pojawia się minus i jest coraz zimniej.',
          ter(TERMM, { t: 2, skoki: terSkoki(TERMM, 2, -3), znaki: [{ v: 2, et: 'start', kol: '#2e7d4f' }, { v: -3, et: 'meta' }] }), ['2, 1, 0, −1, −2, −3']),
        K('zapis', 'Jak zapisać temperaturę? Częsty błąd: zgubić minus. 6 °C i −6 °C to zupełnie inna pogoda!', null, ['nad zerem: 6 °C', 'zero: 0 °C', 'pod zerem: −6 °C']),
        P('zrob', 'Jaką temperaturę pokazuje termometr?', ter(TERMM, { t: -7 }), [], '−7 °C', wyb(['−7 °C', '7 °C', '−3 °C'], { poDobrej: 'Brawo! Czubek jest 7 kresek pod zerem: −7 °C, czyli 7 stopni mrozu.' })),
        K('pokaz', 'Pułapka! 8 to więcej niż 3. Ale −8 °C leży na termometrze NIŻEJ niż −3 °C. Dlatego −8 °C to większy mróz – jest zimniej.',
          ter(TERMM, { znaki: [{ v: 0, et: 'zero', kol: '#2e7d4f' }, { v: -3, et: '−3 °C' }, { v: -8, et: '−8 °C' }] })),
        P('zrob', 'W Zakopanem jest −9 °C, a w Gdańsku −2 °C. Gdzie jest zimniej?', ter(TERMM, { znaki: [{ v: -2, et: 'Gdańsk' }, { v: -9, et: 'Zakop.' }] }), [], 'w Zakopanem',
          wyb(['w Zakopanem', 'w Gdańsku'], { staly: true, poDobrej: 'Tak! −9 °C jest niżej na termometrze niż −2 °C, więc w Zakopanem jest zimniej.' })),
        P('zrob', 'Wieczorem były 2 °C. W nocy ochłodziło się o 5 stopni. Skacz po kreskach w dół od 2. Ile stopni było w nocy?', ter(TERMM, { t: 2, znaki: [{ v: 2, et: 'wiecz.' }] }), [], '−3 °C',
          wyb(['−3 °C', '3 °C', '7 °C'], { poDobrej: 'Brawo! 2 stopnie do zera i jeszcze 3 pod zero: −3 °C.' }))
      ];
    },
    proba: function (los) {
      var v, a;
      if (los() < 0.5) {
        v = los1(los, 1, 9);
        return { zad: 'Termometr pokazuje −? °C', odp: v, fakt: true, klucz: 'trn:' + v, rys: ter(TERMM, { t: -v }) };
      }
      a = los1(los, 1, 6); v = los1(los, 1, 8);
      return { zad: 'Wieczorem termometr pokazywał ' + a + ' °C. W nocy ochłodziło się o ' + terStopnie(a + v) + '. W nocy było −? °C', odp: v, dzialanie: (a + v) + ' − ' + a,
        rys: ter(TERMM, { t: a, znaki: [{ v: a, et: 'wiecz.' }] }) };
    }
  });

  lekcja({
    id: 'tr-oile', dzial: 'termometr', kl: 3, nazwa: 'O ile cieplej? Liczymy kreski', krotko: 'Przez zero – do zera i od zera.',
    regula: 'O ile cieplej, liczę kreski od jednego czubka do drugiego. Gdy przechodzę przez zero, liczę do zera i od zera – i dodaję.',
    obrazek: function () { return ter(TERM, { znaki: [{ v: -3, et: 'rano' }, { v: 4, et: 'poł.', kol: '#2e7d4f' }], skoki: terSkoki(TERM, -3, 4), grupy: [{ z: -3, na: 0, et: '3', kol: '#2b59c3' }, { z: 0, na: 4, et: '4' }] }); },
    kroki: function () {
      return [
        K('poco', 'Rano było chłodno, a w południe cieplej. O ile stopni się ociepliło? Termometr pomoże to policzyć.',
          terKilka(TER1, [{ t: 4, pod: 'rano' }, { t: 11, pod: 'w południe' }])),
        K('pokaz', 'Zaznaczamy oba czubki na jednym termometrze i liczymy kreski od niższego do wyższego: od 4 do 11 jest 7 kresek.',
          ter(TER1, { znaki: [{ v: 4, et: 'rano' }, { v: 11, et: 'poł.', kol: '#2e7d4f' }], skoki: terSkoki(TER1, 4, 11), grupy: [{ z: 4, na: 11, et: '7' }] }), ['11 − 4 = 7', 'ociepliło się o 7 stopni']),
        P('zrob', 'Rano było 6 stopni, a w południe 14 stopni. O ile stopni się ociepliło?', ter(TER1, { znaki: [{ v: 6, et: 'rano' }, { v: 14, et: 'poł.', kol: '#2e7d4f' }] }), ['14 − 6 = ?'], 8, { wybor: [8, 7, 20] }),
        K('pokaz', 'A teraz przez zero! Rano były 3 stopnie mrozu, w południe 4 stopnie ciepła. Liczymy w dwóch częściach: od czubka do zera są 3 kreski, od zera do drugiego czubka – 4 kreski.',
          ter(TERM, { znaki: [{ v: -3, et: 'rano' }, { v: 4, et: 'poł.', kol: '#2e7d4f' }], skoki: terSkoki(TERM, -3, 4), grupy: [{ z: -3, na: 0, et: '3', kol: '#2b59c3' }, { z: 0, na: 4, et: '4' }] }),
          ['3 + 4 = 7', 'ociepliło się o 7 stopni']),
        K('zapis', 'Częsty błąd: odjąć mniejszą liczbę od większej i powiedzieć „1 stopień”. Przez zero liczymy kreski do zera i od zera – i dodajemy.', null, ['4 − 3 = 1 – źle', '3 + 4 = 7 – dobrze']),
        P('zrob', 'Rano były 2 stopnie mrozu, a w południe 5 stopni ciepła. O ile stopni się ociepliło?', ter(TERM, { znaki: [{ v: -2, et: 'rano' }, { v: 5, et: 'poł.', kol: '#2e7d4f' }] }), ['2 + 5 = ?'], 7, { wybor: [7, 3, 6] }),
        P('zrob', 'Wieczorem były 3 stopnie ciepła. W nocy ochłodziło się o 5 stopni. Ile stopni mrozu było w nocy?', null, ['5 − 3 = ?'], 2, { wybor: [2, 8, 3] })
      ];
    },
    proba: function (los) {
      var a, b;
      if (los() < 0.5) {
        a = los1(los, 1, 12); b = los1(los, a + 3, 19);
        return { zad: 'Rano ' + terByly(a) + ' ' + terStopnie(a) + ', a w południe ' + terStopnie(b) + '. O ile stopni się ociepliło? ?', odp: b - a, dzialanie: b + ' − ' + a,
          rys: ter(TER1, { znaki: [{ v: a, et: 'rano' }, { v: b, et: 'poł.', kol: '#2e7d4f' }] }) };
      }
      a = los1(los, 1, 7); b = los1(los, 1, 8);
      return { zad: 'Rano ' + terByly(a) + ' ' + terStopnie(a) + ' mrozu, a w południe ' + terStopnie(b) + ' ciepła. O ile stopni się ociepliło? ?', odp: a + b, dzialanie: a + ' + ' + b,
        rys: ter(TERM, { znaki: [{ v: -a, et: 'rano' }, { v: b, et: 'poł.', kol: '#2e7d4f' }] }) };
    }
  });

  // ------------------------------------------------------------------ składanie lekcji

  L.znajdz = function (id) { return LISTA.filter(function (l) { return l.id === id; })[0] || null; };
  L.wDziale = function (dzial) {
    var t = LISTA.filter(function (l) { return l.dzial === dzial; });
    return t.map(function (l, i) { return [l, i]; }).sort(function (a, b) { return a[0].kl - b[0].kl || a[1] - b[1]; }).map(function (x) { return x[0]; });
  };
  // „kl. 1–3” – zakres klas lekcji działu
  L.klasyDzialu = function (dzial) {
    var k = L.wDziale(dzial).map(function (l) { return l.kl; });
    if (!k.length) return '';
    var a = Math.min.apply(null, k), b = Math.max.apply(null, k);
    return 'kl. ' + a + (b > a ? '–' + b : '');
  };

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
      var z = l.proba(los), kl = z.klucz || z.zad;
      if (widziane[kl]) continue;
      widziane[kl] = true;
      t.push(z);
    }
    return t;
  };

  // Pełna lista kroków lekcji: kroki z danych + „Spróbuj sam” + „Zapamiętaj”.
  L.kroki = function (l, los) {
    los = los || Math.random;
    var ks = l.kroki();
    ks.forEach(function (k) {
      if (!k.pytanie) return;
      if (!k.pytanie.wybor) k.pytanie.wybor = L.wybory(k.pytanie.odp, los);
      else if (!k.pytanie.staly) k.pytanie.wybor = tasuj(k.pytanie.wybor, los);
    });
    var proby = L.proby(l, los), wstep = { liczby: 'Teraz Ty! ', geometria: 'Teraz Ty! Przyjrzyj się dokładnie. ', dane: 'Teraz Ty! Najpierw odczytaj dane. ', ulamki: 'Teraz Ty! ', wzory: 'Teraz Ty! Przyjrzyj się dokładnie. ', termometr: 'Teraz Ty! Przyjrzyj się termometrowi. ',
      zegar: 'Teraz Ty! Popatrz uważnie na wskazówki. ', pieniadze: 'Teraz Ty! Policz pieniądze. ', kalendarz: 'Teraz Ty! ', miary: 'Teraz Ty! Uważaj na jednostki. ', duze: 'Teraz Ty! ', dwakroki: 'Teraz Ty! Najpierw krok 1, potem krok 2. ' }[l.dzial];
    proby.forEach(function (z, i) {
      var k = K('sam', (i === 0 ? (wstep || 'Teraz Ty! Policz w pamięci, na palcach albo na liczydle. ') : '') + 'Zadanie ' + (i + 1) + ' z ' + proby.length + '.', z.rys || null, []);
      k.proba = z;
      ks.push(k);
    });
    ks.push(K('zapamietaj', l.regula, l.obrazek ? l.obrazek() : null, []));
    return ks;
  };

  // Tekst do czytania na głos (liczby i znaki słowami).
  L.mowa = function (k) {
    var t = k.mowa || k.tekst;
    if (k.proba) t += ' ' + (k.proba.dzialanie && !/[a-ząćęłńóśźż]\?/i.test(k.proba.zad) ? k.proba.zad.replace(/\?\s*$/, '') : k.proba.zad.replace(/\?\s+\?/, '?'));
    if (k.etap === 'zapamietaj') t = 'Zapamiętaj! ' + t;
    // ułamki i „około” słowami
    t = t.replace(/½/g, 'jedna druga').replace(/⅓/g, 'jedna trzecia').replace(/¼/g, 'jedna czwarta').replace(/⅕/g, 'jedna piąta').replace(/⅛/g, 'jedna ósma').replace(/¾/g, 'trzy czwarte').replace(/⅔/g, 'dwie trzecie').replace(/≈/g, 'około');
    // liczby rzymskie po literach („V I I”) – inaczej głos przeczyta VII jako „siedem” i zdradzi wynik
    if (window.Kalendarz) t = t.replace(/(^|[\s(:])([IVX]{1,4})(?=[\s,.:;?)]|$)/g, function (_, przed, rz) { return przed + Kalendarz.rzMowa(rz); });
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
    s.cz.forEach(function (c) { var w = /^[\d,]+$|^\?$/.test(c.t) ? c.t.length * 36 + 40 : 64; if (c.pod) w = Math.max(w, c.pod.length * 13 + 14); sz.push(w); suma += w; });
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

  // ------------------------------------------------------------------ sceny tematów: liczby, geometria, ułamki, dane

  var KOLEJ = ['a', 'b', 'c', 'd', 'x', 'a', 'b', 'c', 'd'];
  var nrClip = 0;
  function pomR() { return PodpRysuj.pom; }
  function linia(x1, y1, x2, y2, kol, gr, ext) {
    var n1 = pomR().n1;
    return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + kol + '" stroke-width="' + gr + '"' + (ext || '') + '/>';
  }
  function suma(t) { return t.reduce(function (p, q) { return p + q; }, 0); }

  // ułamek „piętrowo”: licznik, kreska, mianownik („3/4”); inne teksty (½, ⅓, ¼) – zwykłym napisem
  function ulamekTekst(x, y, t, kol, size) {
    var R = pomR(), m = String(t).match(/^(\d+|\?)\/(\d+|\?)$/);
    size = size || 30; kol = kol || R.TUSZ;
    if (!m) return R.tekst(x, y + size * 0.35, t, { size: size * 1.3, waga: 700, fill: kol });
    var w = Math.max(m[1].length, m[2].length) * size * 0.62 + 12, o = '<g>';
    o += m[1] === '?' ? R.pytajnik(x, y - size * 0.55, size * 0.5) : R.tekst(x, y - size * 0.22, m[1], { size: size, waga: 700, fill: kol });
    o += linia(x - w / 2, y, x + w / 2, y, kol, 3);
    o += m[2] === '?' ? R.pytajnik(x, y + size * 0.6, size * 0.5) : R.tekst(x, y + size * 0.95, m[2], { size: size, waga: 700, fill: kol });
    return o + '</g>';
  }

  // pizza: koło podzielone na kawałki o wagach `wagi`, zamalowane kawałki o indeksach `zazn`
  function pizza(cx, cy, r, wagi, zazn, kol, o) {
    var R = pomR(), out = [], kat = -Math.PI / 2, s = suma(wagi), n1 = R.n1;
    o = o || {};
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 8) + '" fill="#e9b45f" stroke="#b57b2b" stroke-width="3"/>');
    if (wagi.length === 1) out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (zazn.length ? R.KOL[kol] : '#fff1cf') + '" stroke="#8a5a1c" stroke-width="3"/>');
    else wagi.forEach(function (w, i) {
      var k2 = kat + w / s * 2 * Math.PI, duzy = w / s > 0.5 ? 1 : 0;
      out.push('<path d="M' + cx + ' ' + cy + ' L' + n1(cx + r * Math.cos(kat)) + ' ' + n1(cy + r * Math.sin(kat)) + ' A' + r + ' ' + r + ' 0 ' + duzy + ' 1 ' +
        n1(cx + r * Math.cos(k2)) + ' ' + n1(cy + r * Math.sin(k2)) + ' Z" fill="' + (zazn.indexOf(i) >= 0 ? R.KOL[kol] : '#fff1cf') +
        '" stroke="#8a5a1c" stroke-width="3" stroke-linejoin="round"' + (o.ciecie ? ' class="pr-pojaw"' + R.opoz(0.2 + i * 0.25) : '') + '/>');
      if (o.numery) {
        var km = (kat + k2) / 2;
        out.push(R.tekst(cx + r * 0.62 * Math.cos(km), cy + r * 0.62 * Math.sin(km) + 8, String(i + 1), { size: 22, waga: 700, fill: zazn.indexOf(i) >= 0 ? '#fff' : '#8a5a1c' }));
      }
      kat = k2;
    });
    return out.join('');
  }

  // Figury: s.figury [{ f: 'kolo'|'trojkat'|'kwadrat'|'prostokat'|'wielo', n (wielokąt), k, et, boki, wierzch, numery, nowy }]
  function punktyFigury(f, cx, cy, n) {
    if (f === 'trojkat') return [[cx, cy - 64], [cx + 72, cy + 56], [cx - 72, cy + 56]];
    if (f === 'kwadrat') return [[cx - 62, cy - 62], [cx + 62, cy - 62], [cx + 62, cy + 62], [cx - 62, cy + 62]];
    if (f === 'prostokat') return [[cx - 92, cy - 48], [cx + 92, cy - 48], [cx + 92, cy + 48], [cx - 92, cy + 48]];
    var t = [];
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (n % 2 ? 0 : Math.PI / n) + i * 2 * Math.PI / n; t.push([cx + 72 * Math.cos(a), cy + 72 * Math.sin(a)]); }
    return t;
  }
  function scenaFigury(s) {
    var R = pomR(), out = [], x = 10, n1 = R.n1, gora = s.figury.some(function (f) { return f.et; }) ? 50 : 16;
    s.figury.forEach(function (f, fi) {
      var szer = f.f === 'prostokat' ? 220 : 170, cx = x + szer / 2, cy = gora + 80, kol = f.k || KOLEJ[fi % 4];
      var cls = f.nowy ? ' class="pr-pop"' + R.opoz(fi * 0.15) : '';
      if (f.f === 'kolo') out.push('<circle cx="' + cx + '" cy="' + cy + '" r="68" fill="' + R.JASNY[kol] + '" stroke="' + R.KOL[kol] + '" stroke-width="5"' + cls + '/>');
      else {
        var p = punktyFigury(f.f, cx, cy, f.n);
        out.push('<polygon points="' + p.map(function (q) { return n1(q[0]) + ',' + n1(q[1]); }).join(' ') + '" fill="' + R.JASNY[kol] + '" stroke="' + R.KOL[kol] + '" stroke-width="5" stroke-linejoin="round"' + cls + '/>');
        if (f.boki) p.forEach(function (q, i) {
          var r = p[(i + 1) % p.length], kb = KOLEJ[i % KOLEJ.length], mx = (q[0] + r[0]) / 2, my = (q[1] + r[1]) / 2;
          var dx = mx - cx, dy = my - cy, dl = Math.sqrt(dx * dx + dy * dy) || 1;
          out.push(linia(q[0], q[1], r[0], r[1], R.KOL[kb], 9, ' stroke-linecap="round" class="pr-rysuj" pathLength="1" style="animation-delay:' + n1(i * 0.4) + 's"'));
          if (f.numery !== false) out.push(R.tekst(mx + dx / dl * 24, my + dy / dl * 24 + 8, String(i + 1), { size: 22, waga: 700, fill: R.KOL[kb], cls: 'pr-pojaw', delay: i * 0.4 + 0.3 }));
        });
        if (f.wierzch) p.forEach(function (q, i) {
          out.push('<circle cx="' + n1(q[0]) + '" cy="' + n1(q[1]) + '" r="10" fill="' + R.KOL.x + '" stroke="#fff" stroke-width="2.5" class="pr-pop"' + R.opoz(i * 0.35) + '/>');
          if (f.numery !== false && !f.boki) {
            var dx = q[0] - cx, dy = q[1] - cy, dl = Math.sqrt(dx * dx + dy * dy) || 1;
            out.push(R.tekst(q[0] + dx / dl * 26, q[1] + dy / dl * 26 + 8, String(i + 1), { size: 22, waga: 700, fill: R.KOL.x, cls: 'pr-pojaw', delay: i * 0.35 + 0.2 }));
          }
        });
      }
      if (f.et) out.push(R.tekst(cx, 32, f.et, { size: 26, waga: 700, fill: R.KOL[kol] }));
      x += szer + 22;
    });
    return { svg: out.join(''), w: Math.max(x, 200), h: gora + 180 };
  }

  // Linijka w centymetrach i pasek (kredka) nad nią: od – początek, dl – długość, max – długość linijki,
  // zaznacz – podświetlone liczby, liczenie – kółeczka 1, 2, 3… nad centymetrami paska, pyt / et nad paskiem
  function scenaLinijka(s) {
    var R = pomR(), U = 66, x0 = 40, max = s.max || 10, out = [], yL = 122, kol = s.k || 'b';
    var xa = x0 + s.od * U, xb = x0 + (s.od + s.dl) * U;
    // czubek ołówka kończy się dokładnie na mierzonej kresce (xb)
    out.push('<rect x="' + xa + '" y="52" width="' + (xb - 24 - xa) + '" height="30" rx="6" fill="' + R.JASNY[kol] + '" stroke="' + R.KOL[kol] + '" stroke-width="4"/>');
    out.push('<polygon class="lk-czubek" points="' + (xb - 24) + ',52 ' + xb + ',67 ' + (xb - 24) + ',82" fill="#f6d7a7" stroke="' + R.KOL[kol] + '" stroke-width="3"/>');
    [xa, xb].forEach(function (xx) { out.push(linia(xx, 82, xx, yL, R.KOL.x, 2.5, ' stroke-dasharray="6 4"')); });
    if (s.pyt) out.push(R.pytajnik((xa + xb) / 2, 28, 18));
    else if (s.et) out.push(R.tekst((xa + xb) / 2, 38, s.et, { size: 26, waga: 700, fill: R.KOL[kol] }));
    out.push('<rect x="' + (x0 - 22) + '" y="' + yL + '" width="' + (max * U + 44) + '" height="64" rx="6" fill="#fff4c9" stroke="#c9a227" stroke-width="3"/>');
    for (var m = 0; m <= max * 10; m++) {
      var xx = x0 + m * U / 10, cm = m % 10 === 0, pol = m % 5 === 0;
      out.push(linia(xx, yL, xx, yL + (cm ? 24 : pol ? 15 : 9), R.TUSZ, cm ? 2.5 : 1.2));
      if (cm) {
        var wyr = s.zaznacz && s.zaznacz.indexOf(m / 10) >= 0;
        if (wyr) out.push('<circle cx="' + xx + '" cy="' + (yL + 44) + '" r="17" fill="#fff" stroke="' + R.KOL.x + '" stroke-width="3"/>');
        out.push(R.tekst(xx, yL + 51, String(m / 10), { size: 21, waga: 700, fill: wyr ? R.KOL.x : R.TUSZ }));
      }
    }
    out.push(R.tekst(x0 + max * U + 6, yL + 18, 'cm', { size: 16, anchor: 'start', fill: '#6b7894' }));
    if (s.liczenie) for (var i = 0; i < s.dl; i++) {
      var cx = xa + (i + 0.5) * U;
      out.push('<g class="pr-pojaw"' + R.opoz(0.3 + i * 0.4) + '><circle cx="' + R.n1(cx) + '" cy="102" r="13" fill="#fff" stroke="' + R.KOL.c + '" stroke-width="2.5"/>' +
        R.tekst(cx, 109, String(i + 1), { size: 18, waga: 700, fill: R.KOL.c }) + '</g>');
    }
    return { svg: out.join(''), w: x0 * 2 + max * U + 20, h: yL + 74 };
  }

  // Obwód: ksztalt 'prostokat' (a × b) | 'kwadrat' (a) | 'trojkat' (a, b, c); tylko – które boki podpisać,
  // kreski – oznaczenie równych boków, pyt – bok z „?”, mrowka – kropka idzie dookoła, wyroznij – pogrubione boki
  function scenaObwod(s) {
    var R = pomR(), out = [], U = s.U || 40, j = s.jedn || 'cm', p, n1 = R.n1;
    if (s.ksztalt === 'trojkat') p = [[70, 250], [380, 250], [170, 50]];
    else { var a = s.a * U, b = (s.ksztalt === 'kwadrat' ? s.a : s.b) * U; p = [[80, 50], [80 + a, 50], [80 + a, 50 + b], [80, 50 + b]]; }
    var boki = s.ksztalt === 'trojkat' ? [s.a, s.b, s.c] : s.ksztalt === 'kwadrat' ? [s.a, s.a, s.a, s.a] : [s.a, s.b, s.a, s.b];
    var cx = 0, cy = 0; p.forEach(function (q) { cx += q[0] / p.length; cy += q[1] / p.length; });
    var kol = function (i) { return s.ksztalt === 'trojkat' ? KOLEJ[i] : s.ksztalt === 'kwadrat' ? 'a' : (i % 2 ? 'b' : 'a'); };
    out.push('<polygon points="' + p.map(function (q) { return q.join(','); }).join(' ') + '" fill="#eef7e4"/>');
    p.forEach(function (q, i) {
      var r = p[(i + 1) % p.length], mx = (q[0] + r[0]) / 2, my = (q[1] + r[1]) / 2, dx = mx - cx, dy = my - cy, dl = Math.sqrt(dx * dx + dy * dy) || 1;
      var k = kol(i), wyr = s.wyroznij && s.wyroznij.indexOf(i) >= 0;
      out.push(linia(q[0], q[1], r[0], r[1], R.KOL[k], wyr ? 12 : 7, ' stroke-linecap="round"' + (wyr ? ' class="pr-rysuj" pathLength="1"' : '')));
      if (s.kreski) {
        var ile = s.ksztalt === 'prostokat' ? (i % 2 ? 2 : 1) : 1, ux = r[0] - q[0], uy = r[1] - q[1], ul = Math.sqrt(ux * ux + uy * uy);
        ux /= ul; uy /= ul;
        for (var t = 0; t < ile; t++) {
          var px = mx + ux * (t - (ile - 1) / 2) * 10, py = my + uy * (t - (ile - 1) / 2) * 10;
          out.push(linia(px - uy * 12, py + ux * 12, px + uy * 12, py - ux * 12, R.TUSZ, 3));
        }
      }
      var lx = mx + dx / dl * 42, ly = my + dy / dl * 32 + 9;
      if (s.pyt === i) out.push(R.pytajnik(lx, ly - 9, 17));
      else if (!s.tylko || s.tylko.indexOf(i) >= 0) out.push(R.tekst(lx, ly, boki[i] + ' ' + j, { size: 24, waga: 700, fill: R.KOL[k] }));
    });
    if (s.mrowka) {
      var d = 'M' + p.map(function (q) { return q.join(' '); }).join(' L') + ' Z';
      out.push('<g><circle r="11" fill="' + R.TUSZ + '"/><circle r="4" cx="5" cy="-3" fill="#fff"/><animateMotion dur="' + (PodpRysuj.spokojnie() ? '.01s' : '6s') + '" repeatCount="1" fill="freeze" path="' + d + '"/></g>');
    }
    var W = 0, H = 0; p.forEach(function (q) { W = Math.max(W, q[0]); H = Math.max(H, q[1]); });
    return { svg: out.join(''), w: n1(W + 130), h: n1(H + 60) };
  }

  // Kratki z osią symetrii: w × h, oś przed kolumną `os`; pola [x, y] (niebieskie), odbite [x, y] (pomarańczowe),
  // litery [x, y, 'A'], licz [x, y, tylkoLewe] – kółeczka z liczeniem kratek do osi i za osią, blad / ok – znak na prawej połowie
  function scenaKratki(s) {
    var R = pomR(), C = 44, out = [], x0 = 10, y0 = 40;
    for (var y = 0; y < s.h; y++) for (var x = 0; x < s.w; x++)
      out.push('<rect x="' + (x0 + x * C) + '" y="' + (y0 + y * C) + '" width="' + C + '" height="' + C + '" fill="#fff" stroke="#c9d6ea" stroke-width="1.5"/>');
    function pole(q, kol, cls, d) { return '<rect x="' + (x0 + q[0] * C + 3) + '" y="' + (y0 + q[1] * C + 3) + '" width="' + (C - 6) + '" height="' + (C - 6) + '" rx="5" fill="' + kol + '"' + (cls ? ' class="' + cls + '"' + R.opoz(d) : '') + '/>'; }
    (s.pola || []).forEach(function (q) { out.push(pole(q, R.KOL.a)); });
    (s.odbite || []).forEach(function (q, i) { out.push(pole(q, R.KOL.b, s.noweOdbite ? 'pr-pop' : '', s.noweOdbite ? 0.3 + i * 0.15 : 0)); });
    (s.litery || []).forEach(function (q) {
      out.push('<rect x="' + (x0 + q[0] * C + 4) + '" y="' + (y0 + q[1] * C + 4) + '" width="' + (C - 8) + '" height="' + (C - 8) + '" rx="5" fill="#fff4c2" stroke="' + R.KOL.y + '" stroke-width="2.5" stroke-dasharray="5 3"/>');
      out.push(R.tekst(x0 + q[0] * C + C / 2, y0 + q[1] * C + C / 2 + 9, q[2], { size: 24, waga: 700, fill: '#9a6b00' }));
    });
    var ox = x0 + s.os * C;
    out.push(linia(ox, y0 - 8, ox, y0 + s.h * C + 8, R.KOL.x, 5, ' stroke-dasharray="12 6"'));
    (s.licz || []).forEach(function (q) {
      var yy = y0 + q[1] * C - 14, d = s.os - q[0];
      for (var m = 0; m < d; m++) {
        var xl = ox - (m + 0.5) * C, xp = ox + (m + 0.5) * C;
        out.push('<g class="pr-pojaw"' + R.opoz(0.2 + m * 0.35) + '><circle cx="' + R.n1(xl) + '" cy="' + yy + '" r="11" fill="#fff" stroke="' + R.KOL.c + '" stroke-width="2.5"/>' + R.tekst(xl, yy + 6, String(m + 1), { size: 15, waga: 700, fill: R.KOL.c }) + '</g>');
        if (!q[2]) out.push('<g class="pr-pojaw"' + R.opoz(0.4 + (d + m) * 0.35) + '><circle cx="' + R.n1(xp) + '" cy="' + yy + '" r="11" fill="#fff" stroke="' + R.KOL.d + '" stroke-width="2.5"/>' + R.tekst(xp, yy + 6, String(m + 1), { size: 15, waga: 700, fill: R.KOL.d }) + '</g>');
      }
    });
    var xr = ox + (s.w - s.os) * C / 2, yr = y0 + s.h * C / 2;
    if (s.blad) out.push('<path d="M' + (xr - 50) + ' ' + (yr - 50) + ' L' + (xr + 50) + ' ' + (yr + 50) + ' M' + (xr + 50) + ' ' + (yr - 50) + ' L' + (xr - 50) + ' ' + (yr + 50) + '" stroke="' + R.KOL.x + '" stroke-width="9" stroke-linecap="round" opacity=".8" class="pr-rysuj" pathLength="1" style="animation-delay:.5s"/>');
    if (s.ok) out.push('<g class="pr-pop"' + R.opoz(0.5) + '><circle cx="' + xr + '" cy="' + yr + '" r="28" fill="' + R.KOL.c + '" opacity=".9"/>' + R.tekst(xr, yr + 12, '✓', { size: 36, fill: '#fff', waga: 700 }) + '</g>');
    return { svg: out.join(''), w: x0 * 2 + s.w * C, h: y0 + 10 + s.h * C };
  }

  // Ułamki: s.elementy [{ ks: 'kolo'|'pasek'|'czekolada', n albo czesci (wagi – nierówne części), zazn (ile albo [indeksy]),
  //   r, c (czekolada), grupy (podział czekolady na kolumny), et ('1/2' albo '½'), litera, x (zły podział), ok, numery, ciecie }], s.op
  function scenaUlamek(s) {
    var R = pomR(), out = [], x = 16, H = 0, top = s.elementy.some(function (e) { return e.litera; }) ? 46 : 16;
    s.elementy.forEach(function (e, ei) {
      if (ei > 0 && s.op) { out.push(R.tekst(x + 24, top + 118, Array.isArray(s.op) ? s.op[ei - 1] : s.op, { size: 56, waga: 700, fill: '#2a62b5' })); x += 50; }
      var kol = e.k || 'b', wagi = e.czesci || powt(1, e.n || 1), w;
      var zazn = Array.isArray(e.zazn) ? e.zazn : powt(0, e.zazn || 0).map(function (_, i) { return i; });
      if (e.ks === 'kolo') { w = 210; out.push(pizza(x + 105, top + 100, 88, wagi, zazn, kol, e)); }
      else if (e.ks === 'pasek') {
        w = 330; var xx = x + 15, sw = suma(wagi);
        wagi.forEach(function (wg, i) {
          var ww = wg / sw * 300;
          out.push('<rect x="' + R.n1(xx) + '" y="' + (top + 70) + '" width="' + R.n1(ww) + '" height="60" fill="' + (zazn.indexOf(i) >= 0 ? R.KOL[kol] : '#fff') + '" stroke="' + R.TUSZ + '" stroke-width="3"' + (e.ciecie ? ' class="pr-pojaw"' + R.opoz(0.2 + i * 0.25) : '') + '/>');
          xx += ww;
        });
      } else {
        var CC = 40, rr = e.r || 2, cc = e.c || 4, x1 = x + 16, y1 = top + 100 - rr * CC / 2;
        w = cc * CC + 32;
        out.push('<rect x="' + (x1 - 7) + '" y="' + (y1 - 7) + '" width="' + (cc * CC + 14) + '" height="' + (rr * CC + 14) + '" rx="8" fill="#5d3a22"/>');
        for (var yy = 0; yy < rr; yy++) for (var xc = 0; xc < cc; xc++) {
          var wz = zazn.indexOf(yy * cc + xc) >= 0;
          out.push('<rect x="' + (x1 + xc * CC + 2) + '" y="' + (y1 + yy * CC + 2) + '" width="' + (CC - 4) + '" height="' + (CC - 4) + '" rx="4" fill="' + (wz ? R.KOL[kol] : '#8d5a3b') + '" stroke="' + (wz ? '#fff' : '#a8714b') + '" stroke-width="2"/>');
        }
        if (e.grupy) for (var g = 1; g < e.grupy; g++) {
          var lx = x1 + g * cc / e.grupy * CC;
          out.push(linia(lx, y1 - 16, lx, y1 + rr * CC + 16, R.KOL.y, 5, ' stroke-dasharray="10 5" class="pr-rysuj" pathLength="1"'));
        }
      }
      if (e.litera) out.push(R.tekst(x + w / 2, top - 12, e.litera, { size: 30, waga: 700, fill: '#2a62b5' }));
      if (e.et) out.push(ulamekTekst(x + w / 2, top + 236, e.et, R.KOL[kol], 28));
      if (e.x) out.push('<path d="M' + (x + 30) + ' ' + (top + 20) + ' L' + (x + w - 30) + ' ' + (top + 180) + ' M' + (x + w - 30) + ' ' + (top + 20) + ' L' + (x + 30) + ' ' + (top + 180) + '" stroke="' + R.KOL.x + '" stroke-width="8" stroke-linecap="round" opacity=".85" class="pr-rysuj" pathLength="1" style="animation-delay:.6s"/>');
      if (e.ok) out.push('<g class="pr-pop"' + R.opoz(0.6) + '><circle cx="' + (x + w - 16) + '" cy="' + (top + 12) + '" r="20" fill="' + R.KOL.c + '"/>' + R.tekst(x + w - 16, top + 22, '✓', { size: 28, fill: '#fff', waga: 700 }) + '</g>');
      H = Math.max(H, top + (e.et ? 290 : 210));
      x += w + 24;
    });
    return { svg: out.join(''), w: x, h: H };
  }

  // Opis ułamka: pizza + duży ułamek z objaśnieniem licznika i mianownika
  function scenaUlamekOpis(s) {
    var R = pomR(), out = [], kol = s.k || 'b';
    out.push(pizza(120, 125, 92, powt(1, s.m), powt(0, s.l).map(function (_, i) { return i; }), kol));
    out.push(ulamekTekst(330, 125, s.l + '/' + s.m, R.TUSZ, 56));
    out.push('<g class="pr-pojaw"' + R.opoz(0.3) + '>' + linia(370, 88, 420, 70, R.KOL[kol], 3) +
      R.tekst(430, 66, 'na górze: tyle części bierzemy', { size: 24, waga: 700, anchor: 'start', fill: R.KOL[kol] }) +
      R.tekst(430, 96, '(zamalowane)', { size: 20, anchor: 'start', fill: R.KOL[kol] }) + '</g>');
    out.push('<g class="pr-pojaw"' + R.opoz(1.1) + '>' + linia(370, 170, 420, 186, R.KOL.a, 3) +
      R.tekst(430, 190, 'na dole: na tyle RÓWNYCH', { size: 24, waga: 700, anchor: 'start', fill: R.KOL.a }) +
      R.tekst(430, 220, 'części dzielimy całość', { size: 24, waga: 700, anchor: 'start', fill: R.KOL.a }) + '</g>');
    return { svg: out.join(''), w: 820, h: 250 };
  }

  // Ciąg liczb w okienkach z łukami „o ile” nad nimi: liczby [..., '?'], roznice ['+2', …, '?' | null]
  function scenaCiag(s) {
    var R = pomR(), out = [], BW = 92, GAP = 42, y = 120, x0 = 20;
    s.liczby.forEach(function (v, i) {
      var x = x0 + i * (BW + GAP);
      out.push('<rect x="' + x + '" y="' + (y - 34) + '" width="' + BW + '" height="68" rx="14" fill="' + (v === '?' ? '#fff4c2' : '#fff') + '" stroke="' + (v === '?' ? R.KOL.y : '#8fa0bf') + '" stroke-width="3"/>');
      if (v === '?') out.push(R.pytajnik(x + BW / 2, y, 22));
      else out.push(R.tekst(x + BW / 2, y + 13, String(v), { size: 36, waga: 700 }));
      var r = s.roznice && s.roznice[i];
      if (r && i < s.liczby.length - 1) {
        var xa = x + BW / 2 + 8, xb = x + BW + GAP + BW / 2 - 8, kol = R.KOL[/^[−-]/.test(r) ? 'x' : 'c'], d = 0.3 + i * 0.5;
        out.push('<path d="M' + xa + ' ' + (y - 38) + ' Q' + ((xa + xb) / 2) + ' ' + (y - 100) + ' ' + xb + ' ' + (y - 38) + '" fill="none" stroke="' + kol + '" stroke-width="3.5" class="pr-rysuj" pathLength="1" style="animation-delay:' + d + 's"/>');
        out.push(R.grot(xb, y - 38, 1.1, kol, 'pr-pojaw', d + 0.5));
        if (r === '?') out.push(R.pytajnik((xa + xb) / 2, y - 86, 15, 'pr-pojaw', d));
        else out.push(R.tekst((xa + xb) / 2, y - 76, r, { size: 24, waga: 700, fill: kol, cls: 'pr-pojaw', delay: d }));
      }
    });
    return { svg: out.join(''), w: x0 * 2 + s.liczby.length * (BW + GAP) - GAP, h: y + 50 };
  }

  // Prosta oś liczbowa: od, do, krok (co ile kreska), co (co ile podpis), wszystkie (podpis przy każdej kresce),
  // punkty [{ v, k, pyt, et }], luki [{ z, na, k, et }]
  function scenaOs(s) {
    var R = pomR(), out = [], L = 50, P = R.MIN_W - 60, y = 160, krok = s.krok || 1, co = s.co || 10, u = (P - L) / (s.do - s.od);
    var X = function (v) { return L + (v - s.od) * u; }, pod = {};
    (s.punkty || []).forEach(function (p) { pod[p.v] = 1; });
    out.push(linia(L - 24, y, P + 24, y, R.TUSZ, 3));
    out.push(R.grot(P + 34, y, 0, R.TUSZ));
    for (var v = s.od; v <= s.do + 1e-9; v += krok) {
      var dl = v % co === 0 ? 16 : 9;
      out.push(linia(X(v), y - dl, X(v), y + dl, R.TUSZ, dl > 10 ? 3 : 2));
      if ((v % co === 0 || s.wszystkie) && !pod[v]) out.push(R.tekst(X(v), y + 46, String(v), { size: s.wszystkie ? 20 : 26, waga: 700, fill: '#4a5672' }));
    }
    (s.luki || []).forEach(function (l, i) {
      var x1 = X(l.z), x2 = X(l.na), h = Math.min(70, 22 + Math.abs(x2 - x1) * 0.25), kol = R.KOL[l.k || 'c'], d = 0.3 + i * 0.45;
      out.push('<path d="M' + R.n1(x1) + ' ' + (y - 10) + ' Q' + R.n1((x1 + x2) / 2) + ' ' + R.n1(y - 10 - 2 * h) + ' ' + R.n1(x2) + ' ' + (y - 10) + '" fill="none" stroke="' + kol + '" stroke-width="3.5" class="pr-rysuj" pathLength="1" style="animation-delay:' + d + 's"/>');
      out.push(R.grot(x2, y - 10, x2 > x1 ? 1.1 : Math.PI - 1.1, kol, 'pr-pojaw', d + 0.4));
      if (l.et) out.push(R.tekst((x1 + x2) / 2, y - 18 - h, l.et, { size: 22, waga: 700, fill: kol, cls: 'pr-pojaw', delay: d + 0.2 }));
    });
    (s.punkty || []).forEach(function (p) {
      var kol = R.KOL[p.k || 'a'];
      out.push('<circle cx="' + R.n1(X(p.v)) + '" cy="' + y + '" r="10" fill="' + kol + '" stroke="#fff" stroke-width="2.5"/>');
      if (p.pyt) out.push(R.pytajnik(X(p.v), y + 42, 19));
      else out.push(R.tekst(X(p.v), y + 48, p.et || String(p.v), { size: 30, waga: 700, fill: kol }));
    });
    return { svg: out.join(''), w: R.MIN_W, h: y + 70 };
  }

  // Diagram słupkowy: dane [{ et, v, k }], skala (co ile liczby na osi), max, zazn [i], linia [i] – odczyt linią do osi,
  // pyt (indeks: „?” nad słupkiem), wartosci (liczby nad słupkami), roznica [i, j] – wystająca część wyższego, tytul, osKolor
  function scenaWykres(s) {
    var R = pomR(), out = [], x0 = 90, top = s.tytul ? 70 : 40, HH = 250, yB = top + HH, BW = 72, GAP = 44, n1 = R.n1;
    var skala = s.skala || 1, maxV = s.max || Math.ceil(Math.max.apply(null, s.dane.map(function (d) { return d.v; })) / skala) * skala;
    var Y = function (v) { return yB - v / maxV * HH; }, W = x0 + s.dane.length * (BW + GAP) + 24;
    var BX = function (i) { return x0 + GAP / 2 + i * (BW + GAP) + 6; };
    if (s.tytul) out.push(R.tekst(W / 2, 30, s.tytul, { size: 24, waga: 700, fill: '#2a62b5' }));
    for (var v = 0; v <= maxV + 1e-9; v += skala) {
      if (v) out.push(linia(x0, Y(v), W - 10, Y(v), '#d5dfee', 1.5));
      out.push(linia(x0 - 8, Y(v), x0, Y(v), R.TUSZ, 2.5));
      out.push(R.tekst(x0 - 14, Y(v) + 8, String(v), { size: 22, waga: 700, anchor: 'end', fill: s.osKolor ? R.KOL.x : R.TUSZ }));
    }
    out.push(linia(x0, Y(maxV) - 20, x0, yB, R.TUSZ, 3));
    out.push(linia(x0, yB, W - 10, yB, R.TUSZ, 3));
    if (s.osKolor) out.push('<rect x="4" y="' + (Y(maxV) - 22) + '" width="' + (x0 - 4) + '" height="' + (HH + 40) + '" rx="10" fill="none" stroke="' + R.KOL.y + '" stroke-width="4" class="pr-pojaw"/>');
    s.dane.forEach(function (d, i) {
      var bx = BX(i), k = d.k || KOLEJ[i % 4], zz = s.zazn && s.zazn.indexOf(i) >= 0;
      out.push('<rect x="' + bx + '" y="' + n1(Y(d.v)) + '" width="' + BW + '" height="' + n1(yB - Y(d.v)) + '" fill="' + R.KOL[k] + '" opacity="' + (s.zazn && !zz ? 0.4 : 0.9) + '"' +
        (zz ? ' stroke="' + R.KOL.y + '" stroke-width="5"' : '') + '/>');
      out.push(R.tekst(bx + BW / 2, yB + 32, d.et, { size: 21, waga: 700 }));
      if (s.wartosci) out.push(R.tekst(bx + BW / 2, Y(d.v) - 10, String(d.v), { size: 24, waga: 700, fill: R.KOL[k] }));
      if (s.pyt === i) out.push(R.pytajnik(bx + BW / 2, Y(d.v) - 28, 18));
      if (s.linia && s.linia.indexOf(i) >= 0) {
        out.push(linia(bx + BW, Y(d.v), x0 + 4, Y(d.v), R.KOL.x, 3.5, ' stroke-dasharray="9 6" class="pr-rysuj" pathLength="1"'));
        out.push(R.grot(x0 + 4, Y(d.v), Math.PI, R.KOL.x, 'pr-pojaw', 0.9));
      }
    });
    if (s.roznica) {
      var a = s.dane[s.roznica[0]], b = s.dane[s.roznica[1]], wyz = a.v > b.v ? s.roznica[0] : s.roznica[1], nis = Math.min(a.v, b.v), mx = Math.max(a.v, b.v);
      var xl = Math.min(BX(s.roznica[0]), BX(s.roznica[1])), xr = Math.max(BX(s.roznica[0]), BX(s.roznica[1])) + BW;
      out.push(linia(xl, Y(nis), xr, Y(nis), R.TUSZ, 3, ' stroke-dasharray="8 5" class="pr-rysuj" pathLength="1"'));
      out.push('<rect x="' + (BX(wyz) - 5) + '" y="' + n1(Y(mx) - 4) + '" width="' + (BW + 10) + '" height="' + n1(Y(nis) - Y(mx) + 8) + '" fill="none" stroke="' + R.KOL.y + '" stroke-width="5" rx="6" class="pr-pojaw"' + R.opoz(0.8) + '/>');
    }
    return { svg: out.join(''), w: W, h: yB + 50 };
  }

  // Piktogram: wiersze [{ et, n (rysunków; może być x.5) }], klucz (1 rysunek = tyle), nazwa, zazn (wiersz), pyt (wiersz), kluczWyr, licz (wiersz: podpisy 2, 4, 6…)
  function scenaPiktogram(s) {
    var R = pomR(), out = [], RH = 60, x0 = 150, SP = 54, y0 = 14, maxN = 0;
    s.wiersze.forEach(function (w) { maxN = Math.max(maxN, Math.ceil(w.n)); });
    var W = Math.max(x0 + maxN * SP + 90, 420);
    function jab(cx, cy, sk) { return '<g transform="translate(' + cx + ',' + cy + ') scale(' + sk + ') translate(' + (-cx) + ',' + (-cy) + ')">' + R.jablko(cx, cy + 2, '', 0) + '</g>'; }
    s.wiersze.forEach(function (w, i) {
      var y = y0 + i * RH;
      if (s.zazn === i) out.push('<rect x="6" y="' + (y + 2) + '" width="' + (W - 12) + '" height="' + (RH - 4) + '" rx="10" fill="#fff4c2" stroke="' + R.KOL.y + '" stroke-width="3"/>');
      out.push(R.tekst(x0 - 22, y + RH / 2 + 9, w.et, { size: 24, waga: 700, anchor: 'end' }));
      for (var j = 0; j < Math.ceil(w.n); j++) {
        var cx = x0 + j * SP + SP / 2, cy = y + RH / 2, pol = w.n - j < 1;
        if (pol) {
          var id = 'lkpol' + (++nrClip);
          out.push('<clipPath id="' + id + '"><rect x="' + (cx - 30) + '" y="' + (cy - 32) + '" width="30" height="64"/></clipPath><g clip-path="url(#' + id + ')">' + jab(cx, cy, 1.6) + '</g>');
        } else out.push(jab(cx, cy, 1.6));
        if (s.licz === i) out.push(R.tekst(cx, cy + 31, String(Math.min(w.n, j + 1) * s.klucz), { size: 15, waga: 700, fill: R.KOL.x, cls: 'pr-pojaw', delay: 0.3 + j * 0.4 }));
      }
      if (s.pyt === i) out.push(R.pytajnik(x0 + Math.ceil(w.n) * SP + 34, y + RH / 2, 17));
      out.push(linia(10, y + RH, W - 10, y + RH, '#d5dfee', 1.5));
    });
    var yk = y0 + s.wiersze.length * RH + 44;
    out.push('<rect x="20" y="' + (yk - 32) + '" width="360" height="50" rx="10" fill="' + (s.kluczWyr ? '#fff4c2' : '#fff') + '" stroke="' + (s.kluczWyr ? R.KOL.y : '#c9d3e3') + '" stroke-width="3"' + (s.kluczWyr ? ' class="pr-pop"' : '') + '/>');
    out.push(R.tekst(36, yk + 2, 'Klucz:', { size: 22, waga: 700, anchor: 'start' }));
    out.push(jab(140, yk - 6, 1.4));
    out.push(R.tekst(164, yk + 2, '= ' + s.klucz + ' ' + (s.nazwa || (s.klucz === 1 ? 'jabłko' : s.klucz < 5 ? 'jabłka' : 'jabłek')), { size: 22, waga: 700, anchor: 'start', fill: R.KOL.x }));
    return { svg: out.join(''), w: W, h: yk + 30 };
  }

  // kreski zliczania: piątki (4 pionowe i jedna na ukos), potem pojedyncze
  function kreski(x, y, n, kol) {
    var out = [], xx = x;
    for (var i = 0; i < n; i++) {
      if (i % 5 === 4) { out.push(linia(xx - 36, y + 12, xx + 2, y - 12, kol, 3)); xx += 14; }
      else { out.push(linia(xx, y - 14, xx, y + 14, kol, 3)); xx += 9; }
    }
    return out.join('');
  }

  // Tabela: kol – nagłówki, wiersze – komórki (liczba, tekst albo { kreski: n }), zaznW – wiersz, zaznK – kolumna, zazn { r, c }, pyt { r, c }, strzalka
  function scenaTabela(s) {
    var R = pomR(), out = [], CW = [190].concat(powt(s.szer || 170, s.kol.length - 1)), RH = 52, x0 = 10, y0 = 10;
    var X = function (c) { return x0 + suma(CW.slice(0, c)); };
    function kom(r, c, t, tlo, waga) {
      var x = X(c), y = y0 + r * RH;
      out.push('<rect x="' + x + '" y="' + y + '" width="' + CW[c] + '" height="' + RH + '" fill="' + tlo + '" stroke="' + R.TUSZ + '" stroke-width="2"/>');
      if (t === '?') out.push(R.pytajnik(x + CW[c] / 2, y + RH / 2, 15));
      else if (t && t.kreski != null) out.push(kreski(x + 18, y + RH / 2, t.kreski, R.TUSZ));
      else out.push(R.tekst(x + CW[c] / 2, y + RH / 2 + 8, String(t), { size: 22, waga: waga || 500 }));
    }
    s.kol.forEach(function (t, c) { kom(0, c, t, R.JASNY.a, 700); });
    s.wiersze.forEach(function (w, r) {
      w.forEach(function (t, c) {
        var cel = s.zazn && s.zazn.r === r && s.zazn.c === c, pyt = s.pyt && s.pyt.r === r && s.pyt.c === c;
        kom(r + 1, c, pyt ? '?' : t, cel ? '#ffe28a' : (s.zaznW === r || (s.zaznK != null && s.zaznK === c)) ? '#fff4c2' : '#fff', c === 0 ? 700 : 500);
      });
    });
    if (s.strzalka && s.zazn) {
      var y = y0 + (s.zazn.r + 1) * RH + RH / 2;
      out.push(linia(X(0) + CW[0] - 24, y, X(s.zazn.c) + 14, y, R.KOL.x, 4, ' class="pr-rysuj" pathLength="1"'));
      out.push(R.grot(X(s.zazn.c) + 18, y, 0, R.KOL.x, 'pr-pojaw', 0.9));
    }
    return { svg: out.join(''), w: x0 * 2 + suma(CW), h: y0 * 2 + (s.wiersze.length + 1) * RH };
  }

  if (window.PodpRysuj) {
    PodpRysuj.dodaj('lk-figury', scenaFigury);
    PodpRysuj.dodaj('lk-linijka', scenaLinijka);
    PodpRysuj.dodaj('lk-obwod', scenaObwod);
    PodpRysuj.dodaj('lk-kratki', scenaKratki);
    PodpRysuj.dodaj('lk-ulamek', scenaUlamek);
    PodpRysuj.dodaj('lk-ulamek-opis', scenaUlamekOpis);
    PodpRysuj.dodaj('lk-ciag', scenaCiag);
    PodpRysuj.dodaj('lk-os', scenaOs);
    PodpRysuj.dodaj('lk-wykres', scenaWykres);
    PodpRysuj.dodaj('lk-piktogram', scenaPiktogram);
    PodpRysuj.dodaj('lk-tabela', scenaTabela);
  }

  // ------------------------------------------------------------------ zapis postępu

  // Postęp jest osobny dla każdego dziecka: pole „lekcje” w profilu dziecka (Zapis.dane.profile.dzieci[i].lekcje =
  // { ukonczone: { id: 'RRRR-MM-DD' }, obejrzane: { id: 'RRRR-MM-DD' }, wznow: { id, nr, pok } }), zapisywane razem z profilem (pamięć przeglądarki
  // albo plik profile.json w folderze „dane”, eksport JSON). Brak pola (stare dane) = nic nie ukończone.
  // Ustawienie „Czytaj mi” jest wspólne: Zapis.dane.ustawienia.lekcje.auto.
  L.starsze = false;  // spis pokazuje też lekcje dla klas wyższych niż klasa dziecka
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
    s.obejrzane = s.obejrzane || {};   // przeklikane do końca, ale bez rozwiązania wszystkich prób
    return s;
  }
  function zmienZapis(fn) { if (!L.dziecko) return null; var s = stanZapisu(); fn(s); if (!Object.keys(s.obejrzane || {}).length) delete s.obejrzane; L.magazyn.zapisz(L.dziecko, s); return s; }
  L.ukonczone = function (imie) { return stanZapisu(imie).ukonczone; };
  L.obejrzane = function (imie) { var s = stanZapisu(imie); Object.keys(s.ukonczone).forEach(function (k) { delete s.obejrzane[k]; }); return s.obejrzane; };
  L.czytajSam = function () { return L.magazyn.czytajWspolne().auto !== false; };
  function dzis() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  // ------------------------------------------------------------------ odtwarzacz lekcji

  var el = function (tag, a, d) { return Util.el(tag, a, d); };
  L.stan = null;

  function tekstZLiczbami(kont, t) {
    kont.innerHTML = '';
    String(t).replace(/ °C/g, '\u00a0°C').split(/(−?\d+|\?)/).forEach(function (cz) {   // „−3” (temperatura) razem z minusem
      if (!cz) return;
      if (/^−?\d+$/.test(cz) || cz === '?') kont.appendChild(el('b', { text: cz }));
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
    if (k.pytanie.zapisPo) return k.pytanie.zapisPo;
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
  var PRZYCINANE = { kropki: 1, talerze: 1, klocki: 1, 'lk-jablka': 1, liczydlo: 1, dlonie: 0,
    'lk-figury': 1, 'lk-linijka': 1, 'lk-obwod': 1, 'lk-kratki': 1, 'lk-ulamek': 1, 'lk-ulamek-opis': 1, 'lk-ciag': 1,
    'lk-wykres': 1, 'lk-piktogram': 1, 'lk-tabela': 1, 'tm-wz': 1, 'tm-termo': 1 };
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
      if (!g) return;
      var svg = PodpRysuj.svg(k.rys, g.w, g.h);
      if (g.tnij) g.tresc = Math.max(g.tresc, szerokoscTresci(svg));
      (g.svgs = g.svgs || []).push(svg);
    });
    Object.keys(w).forEach(function (key) { w[key].kadr = PodpRysuj.kadr(w[key].svgs || []); delete w[key].svgs; });   // tylko telefon
    return w;
  }
  L.svgSceny = function (rys, g) {
    var svg = PodpRysuj.svg(rys, g && g.w, g && g.h);
    if (g && g.kadr) return PodpRysuj.wKadrze(svg, g.kadr);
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
    // ukończona lekcja nie wraca do „Dokończ”, gdy dziecko cofnie się, żeby coś obejrzeć
    else if (!st.ukonczona) zmienZapis(function (s) { s.wznow = { id: st.l.id, nr: nr }; if (pokazanoWynik(st)) s.wznow.pok = 1; if (st.odRazu) s.wznow.dobre = st.odRazu; });
    var r = st.okno.getBoundingClientRect();
    if (r.top < 0 && st.okno.scrollIntoView) st.okno.scrollIntoView({ block: 'start' });
    var inp = q('.lk-proba input');
    if (inp && !inp.disabled) inp.focus({ preventScroll: true });
    else if (!dalej.disabled) dalej.focus({ preventScroll: true });
    if (st.auto) czytaj(L.mowa(k));
  }
  function rozwiazanyZapisDla(nr) { var stary = L.stan.nr; L.stan.nr = nr; var z = rozwiazanyZapis(L.stan.kroki[nr]); L.stan.nr = stary; return z; }

  function bezOdpowiedzi(st) { var k = st.kroki[st.nr]; return !!((k.pytanie || k.proba) && !st.rozw[st.nr]); }
  function odswiezDalej() {
    var st = L.stan;
    q('.lk-dalej').disabled = bezOdpowiedzi(st) || st.patrzy === st.nr;
  }
  // Pokazana dobra odpowiedź zostaje co najmniej 2 s – drugi, odruchowy Enter jej nie przeskoczy (jak w Mistrzu tabliczki).
  L.PATRZ_MS = 2000;
  function niechPatrzy(st) {
    var nr = st.patrzy = st.nr;
    setTimeout(function () {
      if (st.patrzy === nr) st.patrzy = null;
      if (L.stan !== st || st.nr !== nr) return;
      odswiezDalej();
      if (!document.activeElement || document.activeElement === document.body) q('.lk-dalej').focus({ preventScroll: true });
    }, L.PATRZ_MS);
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
      var minus = /−$/.test(k.proba.zad.slice(0, ip));   // „−?”: minus stoi zawsze tuż przed okienkiem, w tym samym wierszu
      [k.proba.zad.slice(0, minus ? ip - 1 : ip), k.proba.zad.slice(ip + 1)].forEach(function (cz, j) {
        if (j > 0) {
          var inp = el('input', { type: 'text', class: 'odp lk-odp', maxlength: '5', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Twoja odpowiedź' });
          if (roz) { inp.value = String(k.proba.odp); inp.disabled = true; inp.classList.add(roz === 'ok' ? 'dobrze' : 'pokazane'); }
          inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) sprawdz(inp); } });
          inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, ''); });
          // „Dalej” na klawiaturze ekranowej sprawdza odpowiedź. Samo wyjście z pola nie: kliknięty głośnik przy wpisanej
          // pierwszej cyfrze liczył się jako pomyłka (uwaga Gemini 28.12.2026)
          inp.addEventListener('klawiatura-dalej', function () { if (inp.value !== '' && L.stan) setTimeout(function () { sprawdz(inp); }, 0); });
          z.appendChild(minus ? el('span', { class: 'lk-minus-pole' }, [el('span', { text: '−' }), inp]) : inp);
        }
        // liczba i jednostka razem w wierszu („2 l”, „50 zł”)
        if (cz) z.appendChild(el('span', { text: cz.replace(/(\d) (zł|gr|km|cm|mm|ml|kg|dag|[mlgt])(?![a-ząćęłńóśźż])/g, '$1\u00a0$2') }));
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
        zmienZapis(function (s) { if (s.wznow && s.wznow.id === st.l.id) s.wznow.pok = 1; });   // od razu – zamknięta karta tego nie zgubi
        rysujPytanie(k);
        niechPatrzy(st);
        var zad = k.proba.zad, ip = zad.lastIndexOf('?');
        var dz = k.proba.dzialanie ? k.proba.dzialanie + ' = ' + k.proba.odp : /^[\d\s+−×:=?]+$/.test(zad) ? zad.slice(0, ip) + k.proba.odp + zad.slice(ip + 1) : '';
        ustawInfo('pokazane', 'Dobra odpowiedź to ' + k.proba.odp + (dz ? ' (' + dz + ')' : '') + '. Następnym razem się uda! 💪', 'Dobra odpowiedź to ' + k.proba.odp + '.');
      } else {
        // pole czyścimy (klawiatura ekranowa dopisuje cyfry, nie zastępuje zaznaczenia); zła liczba zostaje w komunikacie
        inp.classList.add('zle'); inp.value = ''; st.ostatnia[st.nr] = ''; inp.focus();
        ustawInfo('zle', v + ' – to jeszcze nie to. Spróbuj jeszcze raz! 🙂', 'Spróbuj jeszcze raz!');
      }
    }
    odswiezDalej();
    if (st.rozw[st.nr]) q('.lk-dalej').focus({ preventScroll: true });
  }

  // Czy przy którejś próbie „Spróbuj sam” trzeba było pokazać wynik (także przed wznowieniem lekcji – pole wznow.pok).
  function pokazanoWynik(st) {
    if (st.pok) return true;
    for (var i in st.rozw) if (st.rozw[i] === 'pokazane' && st.kroki[i] && st.kroki[i].proba) return true;
    return false;
  }

  function zakonczLekcje() {
    var st = L.stan;
    if (st.ukonczona) return;   // powrót na ostatni krok: zostaje ten sam komunikat, razem z nową odznaką
    var proby = st.kroki.filter(function (k) { return k.proba; }).length;
    // ZROBIONA – dziecko samo rozwiązało wszystkie zadania „Spróbuj sam” (także po pomyłce);
    // OBEJRZANA – doszło do końca, ale przy którymś zadaniu trzeba było pokazać wynik
    var zrobiona = !pokazanoWynik(st);
    var info = zrobiona
      ? 'Lekcja ukończona! ⭐ Zadania z części „Teraz Ty” – za pierwszym razem dobrze: ' + st.odRazu + ' z ' + proby + '. Reguła trafiła do zeszytu reguł 📒.'
      : 'Lekcja obejrzana 👀 W części „Teraz Ty” trzeba było pokazać dobrą odpowiedź. Przejdź lekcję jeszcze raz i rozwiąż wszystko bez pomocy, a kółko zrobi się zielone. Reguła jest w zeszycie reguł 📒.';
    st.info[st.nr] = { klasa: 'koniec', tekst: info };
    var odp = q('.lk-odpowiedz');
    odp.textContent = info; odp.className = 'lk-odpowiedz koniec'; odp.hidden = false;
    st.ukonczona = true;
    var pierwszyRaz = false;
    zmienZapis(function (s) {
      if (zrobiona) { pierwszyRaz = !s.ukonczone[st.l.id]; s.ukonczone[st.l.id] = s.ukonczone[st.l.id] || dzis(); delete s.obejrzane[st.l.id]; }   // data pierwszego ukończenia zostaje
      else if (!s.ukonczone[st.l.id]) s.obejrzane[st.l.id] = dzis();   // zrobionej lekcji nie cofamy do obejrzanej
      if (s.wznow && s.wznow.id === st.l.id) delete s.wznow;
    });
    // seria dni i odznaki (js/odznaki.js)
    var nowe = L.dziecko && window.Odznaki ? Odznaki.poAktywnosci(L.dziecko, { lekcja: pierwszyRaz }) : [];
    if (nowe.length) { st.info[st.nr].tekst = info += ' 🏅 ' + (nowe.length > 1 ? 'Nowe odznaki: ' : 'Nowa odznaka: ') + nowe.map(function (o) { return '„' + o.nazwa + '”'; }).join(', ') + '!'; odp.textContent = info; }
    if (window.Sounds && Sounds.fanfara) Sounds.fanfara();
    if (window.Confetti && st.okno.getBoundingClientRect().width) Confetti(null, null, 120);
  }

  L.dalej = function () {
    var st = L.stan;
    if (!st) return;
    if (bezOdpowiedzi(st) || st.patrzy === st.nr) return;   // także strzałka w prawo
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
          el('label', { class: 'lk-auto', title: 'Każdy krok będzie czytany na głos od razu' }, [el('input', { type: 'checkbox', class: 'lk-auto-cb' }), ' Czytaj mi'])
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
    okno.querySelector('.lk-dalej').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });   // przytrzymany Enter nie przewija lekcji
    okno.querySelector('.lk-wstecz').addEventListener('click', L.wstecz);
    okno.querySelector('.lk-powtorz').addEventListener('click', L.powtorz);
    okno.querySelector('.lk-zamknij').addEventListener('click', function () { L.zamknij(); });
    var start = Math.max(0, Math.min(kroki.length - 2, o.nr || 0)), wz = stanZapisu().wznow;
    L.stan.start = start;
    L.stan.pok = !!(start > 0 && wz && wz.id === id && wz.pok);
    // próby rozwiązane za pierwszym razem przed przerwą (nie więcej niż prób przed miejscem wznowienia)
    if (start > 0 && wz && wz.id === id) L.stan.odRazu = Math.min(+wz.dobre || 0, kroki.slice(0, start).filter(function (x) { return x.proba; }).length);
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
    var zap = stanZapisu(), uk = zap.ukonczone, ob = zap.obejrzane;
    kont.innerHTML = '';
    var w = zap.wznow && L.znajdz(zap.wznow.id);
    var gora = el('div', { class: 'lk-spis-gora' }, [
      el('p', { class: 'drobny lk-wstep', text: (L.dziecko ? L.dziecko + ', krótkie' : 'Krótkie') + ' lekcje krok po kroku: zobacz, zrób ze mną, spróbuj sam. Bez punktów i bez pośpiechu. 🙂 Zielone kółko = lekcja zrobiona, żółte = obejrzana (spróbuj sam jeszcze raz).' }),
      el('button', { type: 'button', class: 'btn lk-btn-zeszyt', text: '📒 Zeszyt reguł', onclick: function () { L.renderZeszyt(kont); } })
    ]);
    kont.appendChild(gora);
    if (w && !uk[w.id]) {
      kont.appendChild(el('div', { class: 'karta lk-wznow' }, [
        el('span', { text: '⏸ Nieskończona lekcja: ' }), el('b', { text: w.nazwa }),
        el('button', { type: 'button', class: 'btn btn-glowny', text: 'Dokończ ▶', onclick: function () { otworzNaEkranie(w.id, zap.wznow.nr); } })
      ]));
    }
    // dziecko z klasy 1 i 2 widzi najpierw swoje lekcje; starsze są pod przyciskiem (zaczęte i zrobione widać zawsze)
    var kl = klasaDziecka(), ukryte = 0;
    function dlaDziecka(l) { return !kl || L.starsze || l.kl <= kl || uk[l.id] || ob[l.id] || (zap.wznow && zap.wznow.id === l.id); }
    L.DZIALY.forEach(function (d) {
      var wszystkie = L.wDziale(d.id), lekcje = wszystkie.filter(dlaDziecka), ile = lekcje.filter(function (l) { return uk[l.id]; }).length;
      ukryte += wszystkie.length - lekcje.length;
      if (!lekcje.length) return;
      var karta = el('div', { class: 'karta lk-dzial lk-dzial-' + d.id }, [
        el('h2', {}, [d.ikona + ' ' + d.nazwa + ' ', el('span', { class: 'lk-kl-dzial', text: L.klasyDzialu(d.id) }), ' ', el('span', { class: 'lk-licznik', text: ile + ' / ' + lekcje.length + ' ⭐' })])
      ]);
      var siatka = el('div', { class: 'lk-siatka' });
      lekcje.forEach(function (l, i) {
        var zrobiona = !!uk[l.id], obejrzana = !zrobiona && !!ob[l.id], wTrakcie = !zrobiona && zap.wznow && zap.wznow.id === l.id;
        siatka.appendChild(el('button', {
          type: 'button', class: 'lk-lekcja' + (zrobiona ? ' zrobiona' : obejrzana ? ' obejrzana' : ''), 'data-id': l.id,
          'aria-label': 'Lekcja ' + (i + 1) + ': ' + l.nazwa + (zrobiona ? ' – ukończona' : wTrakcie ? ' – w trakcie' : obejrzana ? ' – obejrzana, bez rozwiązanych prób' : ' – nieukończona'),
          onclick: function () { otworzNaEkranie(l.id, wTrakcie ? zap.wznow.nr : 0); }
        }, [
          el('span', { class: 'lk-nr', text: String(i + 1), 'aria-hidden': 'true' }),
          el('span', { class: 'lk-opis' }, [el('b', { text: l.nazwa }), el('span', { class: 'lk-krotko' }, [el('span', { class: 'lk-kl', text: 'kl. ' + l.kl }), ' ' + l.krotko])]),
          el('span', { class: 'lk-znak', text: zrobiona ? '✔⭐' : wTrakcie ? '⏸' : obejrzana ? '👀' : '▶', title: zrobiona ? 'Ukończona' : wTrakcie ? 'W trakcie' : obejrzana ? 'Obejrzana – rozwiąż próby' : 'Zacznij' })
        ]));
      });
      karta.appendChild(siatka);
      kont.appendChild(karta);
    });
    if (ukryte || (kl && kl < 3 && L.starsze)) kont.appendChild(el('button', {
      type: 'button', class: 'btn lk-starsze', text: L.starsze ? 'Pokaż tylko lekcje dla klasy ' + kl : 'Pokaż też lekcje dla starszych klas (' + ukryte + ')',
      onclick: function () { L.starsze = !L.starsze; L.renderSpis(kont); }
    }));
  };
  function klasaDziecka() {
    var d = window.Klasy && window.Zapis && Zapis.dane && L.dziecko ? Zapis.dziecko(L.dziecko) : null;
    return d ? Klasy.klasa(d) : 0;
  }

  L.renderZeszyt = function (kont) {
    kont = kont || kontener();
    if (!kont) return;
    var zz = stanZapisu(), uk = {};
    [zz.obejrzane, zz.ukonczone].forEach(function (o) { for (var k in o) uk[k] = o[k]; });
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
    kont.appendChild(el('p', { class: 'drobny', text: 'Lekcje skończone przez każde dziecko (lekcje nie liczą się do tablicy wyników).' }));
    if (!dzieci.length) { kont.appendChild(el('p', { text: 'Nie ma jeszcze dzieci.' })); return; }
    dzieci.forEach(function (imie) {
      var uk = stanZapisu(imie).ukonczone, ob = L.obejrzane(imie);
      var ile = LISTA.filter(function (l) { return uk[l.id]; }).length, ileOb = LISTA.filter(function (l) { return ob[l.id]; }).length;
      var blok = el('div', { class: 'lk-panel-dziecko', 'data-imie': imie }, [el('p', {}, [el('b', { text: imie }), document.createTextNode(': ukończone lekcje ' + ile + ' z ' + LISTA.length +
        (ileOb ? ' · obejrzane bez prób: ' + ileOb + ' (' + LISTA.filter(function (l) { return ob[l.id]; }).map(function (l) { return l.nazwa; }).join(', ') + ')' : ''))])]);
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

  // Pomocnicy do budowania lekcji w innych plikach (js/lekcje-dzialy.js)
  L.pom = { lekcja: lekcja, K: K, P: P, rz: rz, kropki: kropki, dz: dz, jab: jab, os: os, sc: sc, wyb: wyb, losZ: losZ, los1: los1,
    powt: powt, tasuj: tasuj, mk: mk, skoki1: skoki1, paski: paski, ul: ul };

  window.Lekcje = L;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
