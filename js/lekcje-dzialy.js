/* lekcje-dzialy.js – lekcje „Jak liczyć?” dla działów, które miały tylko podpowiedzi:
   zegar, pieniądze, kalendarz, zadania na dwa kroki, miary, duże liczby, dzielenie z resztą, kolejność działań.
   Budowa lekcji jak w js/lekcje.js (pomocnicy z Lekcje.pom), rysunki – sceny tm-* z modułów tematów
   (zegar.js, pieniadze.js, kalendarz.js, miary.js, tysiac.js, reszta.js, kolejnosc.js, dwakroki.js).
   „Spróbuj sam”: zadania losowane; odpowiedź liczona z „dzialanie” albo odczytywana z rysunku (fakt). */
(function () {
  'use strict';
  var L = window.Lekcje;
  if (!L || !L.pom) return;
  var p = L.pom, lekcja = p.lekcja, K = p.K, P = p.P, sc = p.sc, losZ = p.losZ, los1 = p.los1, dz = p.dz, os = p.os, skoki1 = p.skoki1;

  function zegar(h, m, o) { return sc('tm-zegar', Object.assign({ h: h, m: m }, o || {})); }
  function monety(wiersze) { return sc('tm-monety', { wiersze: wiersze }); }
  function pad(m) { return (m < 10 ? '0' : '') + m; }
  function godz(h, m) { return h + ':' + pad(m); }
  function slownie(h, m) { return window.Zegar ? Zegar.slownie(h, m) : godz(h, m); }
  function kal() { return window.Kalendarz; }
  function odm(n, a, b, c) { return window.Odmiana ? Odmiana.odm(n, a, b, c) : c; }

  // ================================================================== 🕐 ZEGAR

  lekcja({
    id: 'zg-pelne', dzial: 'zegar', kl: 1, nazwa: 'Pełne godziny i „wpół do”', krotko: 'Krótka wskazówka – godzina, długa – minuty.',
    regula: 'Krótka wskazówka pokazuje godzinę, długa – minuty. Długa na 12 – pełna godzina. Długa na 6 – „wpół do” następnej godziny.',
    obrazek: function () { return zegar(3, 30); },
    kroki: function () {
      return [
        K('poco', 'Zegar mówi nam, kiedy iść do szkoły, a kiedy jest bajka. Nauczymy się go czytać.', zegar(8, 0)),
        K('pokaz', 'Zegar ma dwie wskazówki. Krótka i gruba pokazuje godzinę. Jest podświetlona.', zegar(8, 0, { podsw: 'h' })),
        K('pokaz', 'Długa i cienka pokazuje minuty. Gdy stoi na samej górze, przy 12, jest pełna godzina.', zegar(3, 0, { podsw: 'm' })),
        K('pokaz', 'Krótka wskazówka stoi przy 3, a długa przy 12. Jest godzina trzecia.', zegar(3, 0, { podsw: 'h', podpis: 'trzecia' })),
        K('zapis', 'Pełną godzinę zapisujemy z dwoma zerami po dwukropku.', zegar(7, 0), ['trzecia → 3:00', 'siódma → 7:00']),
        K('pokaz', 'Teraz długa wskazówka zeszła na dół, do 6. Minęło pół godziny. Krótka jest między 3 a 4.', zegar(3, 30, { luk: 30, podsw: 'm' })),
        K('pokaz', 'Mówimy: wpół do czwartej. To jeszcze nie czwarta! Krótka wskazówka dopiero idzie do 4.', zegar(3, 30, { podsw: 'h', podpis: 'wpół do czwartej' })),
        K('zapis', '„Wpół do” zapisujemy z trzydziestką po dwukropku. Godzina w zapisie jest ta, która minęła.', zegar(3, 30), ['wpół do czwartej → 3:30', 'wpół do ósmej → 7:30']),
        P('zrob', 'Długa wskazówka jest przy 12. Na którą liczbę pokazuje krótka? Która to godzina?', zegar(5, 0), [], 5,
          { odczyt: true, poDobrej: 'Brawo! Jest piąta, czyli 5:00.' }),
        P('zrob', 'Długa wskazówka jest na dole. Krótka stoi między 9 a 10. Wpół do której?', zegar(9, 30), [], 10,
          { odczyt: true, poDobrej: 'Tak! Wpół do dziesiątej, czyli 9:30.' }),
        P('zrob', 'Która to godzina?', zegar(7, 30), [], 'wpół do ósmej',
          { wybor: ['wpół do ósmej', 'wpół do siódmej', 'ósma'], poDobrej: 'Brawo! Krótka minęła 7 i idzie do 8.' })
      ];
    },
    proba: function (los) {
      var h = los1(los, 1, 12), pol = los() < 0.5;
      if (!pol) return { zad: 'Długa wskazówka jest przy 12. Która to godzina? ?', odp: h, fakt: true, co: 'h', klucz: 'p' + h, rys: zegar(h, 0) };
      return { zad: 'Długa wskazówka jest przy 6. Wpół do której? ?', odp: h % 12 + 1, fakt: true, co: 'nast', klucz: 'w' + h, rys: zegar(h, 30) };
    }
  });

  lekcja({
    id: 'zg-minuty', dzial: 'zegar', kl: 2, nazwa: 'Kwadranse i minuty', krotko: 'Długą wskazówkę liczymy piątkami.',
    regula: 'Od liczby do liczby na tarczy jest 5 minut – licz piątkami. Kwadrans to 15 minut: długa na 3 – kwadrans po, długa na 9 – za kwadrans.',
    obrazek: function () { return zegar(7, 15, { etykMin: true, luk: 15 }); },
    kroki: function () {
      return [
        K('poco', 'Autobus odjeżdża kwadrans po siódmej. Co to znaczy? Nauczymy się czytać minuty.', zegar(7, 15)),
        K('pokaz', 'Długa wskazówka obchodzi cały zegar w godzinę. Godzina ma 60 minut.', zegar(12, 0, { etykMin: true, podsw: 'm' })),
        K('pokaz', 'Od jednej liczby do następnej są 4 małe kreski i 5 minut. Dlatego minuty liczymy piątkami: 5, 10, 15, 20…', zegar(12, 20, { etykMin: true, luk: 20, wsk: 'm' })),
        K('pokaz', 'Długa wskazówka stoi przy 4. Liczymy piątkami: 5, 10, 15, 20. Jest 20 minut po drugiej.', zegar(2, 20, { luk: 20, podpis: '2:20' })),
        K('pokaz', 'Ćwierć tarczy to kwadrans, czyli 15 minut. Długa przy 3: kwadrans po siódmej.', zegar(7, 15, { luk: 15, podpis: 'kwadrans po siódmej' })),
        K('pokaz', 'Długa przy 9: za kwadrans ósma. Do pełnej godziny brakuje 15 minut. Krótka jest już blisko 8.', zegar(7, 45, { luk: 45, podpis: 'za kwadrans ósma' })),
        K('zapis', 'Zapisujemy godzinę, dwukropek i minuty.', zegar(7, 45), ['kwadrans po siódmej → 7:15', 'wpół do ósmej → 7:30', 'za kwadrans ósma → 7:45', '1 kwadrans = 15 minut']),
        P('zrob', 'Długa wskazówka stoi przy 5. Ile to minut? Licz piątkami.', zegar(4, 25, { wsk: 'm', podsw: 'm' }), [], 25),
        P('zrob', 'Ile minut ma jeden kwadrans?', zegar(6, 15, { luk: 15, wsk: 'm' }), [], 15),
        P('zrob', 'Która to godzina?', zegar(4, 45), [], 'za kwadrans piąta',
          { wybor: ['za kwadrans piąta', 'kwadrans po czwartej', 'wpół do piątej'], poDobrej: 'Brawo! Długa przy 9 – za kwadrans pełna godzina.' })
      ];
    },
    proba: function (los) {
      if (los() < 0.7) {
        var h = los1(los, 1, 12), m = 5 * los1(los, 1, 11);
        return { zad: 'Ile minut po pełnej godzinie pokazuje zegar? ?', odp: m, fakt: true, co: 'm', klucz: 'm' + m, rys: zegar(h, m) };
      }
      var k = los1(los, 1, 4);
      return { zad: 'Ile minut ' + (k === 1 ? 'ma 1 kwadrans' : 'mają ' + k + ' kwadranse') + '? ?', odp: 15 * k, dzialanie: k + ' × 15', klucz: 'k' + k };
    }
  });

  lekcja({
    id: 'zg-czas', dzial: 'zegar', kl: 3, nazwa: 'Ile minęło czasu?', krotko: 'Godzina, minuta, sekunda i doba.',
    regula: '1 godzina = 60 minut, 1 minuta = 60 sekund, doba = 24 godziny. Ile minęło? Najpierw pełne godziny, potem minuty.',
    obrazek: function () { return zegar(4, 0, { ring24: true }); },
    kroki: function () {
      return [
        K('poco', 'Film zaczął się o 3:10, a skończył o 3:40. Jak długo trwał? Policzymy to razem.', zegar(3, 40)),
        K('pokaz', 'Długa wskazówka robi pełne koło w godzinę. 1 godzina = 60 minut.', zegar(12, 0, { etykMin: true, wsk: 'm' })),
        K('pokaz', 'Minuta też ma części – sekundy. 1 minuta = 60 sekund. Policz do sześćdziesięciu – to mniej więcej minuta.', zegar(12, 0, { wsk: 'm' })),
        K('pokaz', 'Doba to dzień i noc razem: 24 godziny. Krótka wskazówka obiega tarczę dwa razy na dobę. Po 12 w południe mówimy 13, 14…', zegar(1, 0, { ring24: true })),
        K('pokaz', 'Od 3:10 do 3:40 godzina się nie zmieniła. Odejmujemy minuty: 40 − 10 = 30. Film trwał 30 minut.', dz([['40', 'a', 'koniec'], '−', ['10', 'b', 'początek'], '=', ['30', 'c', 'minut']])),
        K('pokaz', 'Od 2:15 do 4:15: minuty są takie same. Liczymy pełne godziny: 3, potem 4. Minęły 2 godziny.', zegar(4, 15)),
        K('zapis', 'Tak zapisujemy rachunek czasu.', null, ['od 3:10 do 3:40: 40 − 10 = 30 min', '1 godz. = 60 min', '1 min = 60 s', 'doba = 24 godz.']),
        P('zrob', 'Zabawa trwała od 6:20 do 6:50. Ile minut?', null, ['50 − 20 = ?'], 30),
        P('zrob', 'Ile minut to 1 godzina i 15 minut?', null, ['60 + 15 = ?'], 75),
        P('zrob', 'Ile godzin ma jedna doba – dzień i noc razem?', null, [], 24)
      ];
    },
    proba: function (los) {
      var r = los();
      if (r < 0.4) {
        var h = los1(los, 1, 11), a = 5 * los1(los, 0, 8), b = a + 5 * los1(los, 2, 11 - a / 5);
        return { zad: 'Od ' + godz(h, a) + ' do ' + godz(h, b) + '. Ile minut minęło? ?', odp: b - a, dzialanie: b + ' − ' + a, klucz: 'o' + a + ':' + b };
      }
      if (r < 0.6) { var x = 5 * los1(los, 1, 7); return { zad: 'Ile sekund to 1 minuta i ' + x + ' sekund? ?', odp: 60 + x, dzialanie: '60 + ' + x, klucz: 's' + x }; }
      if (r < 0.8) { var d = los1(los, 2, 4); return { zad: 'Ile godzin mają ' + d + ' doby? ?', odp: 24 * d, dzialanie: d + ' × 24', klucz: 'd' + d }; }
      var mm = 5 * los1(los, 1, 7);
      return { zad: 'Ile minut to 1 godzina i ' + mm + ' minut? ?', odp: 60 + mm, dzialanie: '60 + ' + mm, klucz: 'g' + mm };
    }
  });

  // ================================================================== 💰 PIENIĄDZE

  var PROD = [['🍭', 'lizak'], ['🥤', 'sok'], ['📒', 'zeszyt'], ['🖊️', 'długopis'], ['🧸', 'miś'], ['🎈', 'balon'], ['⚽', 'piłka'], ['🚗', 'autko']];

  lekcja({
    id: 'pn-monety', dzial: 'pieniadze', kl: 1, nazwa: 'Monety i banknoty', krotko: 'Liczy się napis, nie liczba monet.',
    regula: 'Liczy się napis na monecie, nie liczba monet. Liczymy od największej: 5 zł, potem 2 zł, potem 1 zł.',
    obrazek: function () { return monety([{ m: [500, 200, 100], et: '= 8 zł' }]); },
    kroki: function () {
      return [
        K('poco', 'W sklepie płacimy pieniędzmi. Trzeba wiedzieć, ile ich mamy.', monety([{ m: [100, 200, 500] }, { m: [1000, 2000] }])),
        K('pokaz', 'To są monety: 1 zł, 2 zł i 5 zł. Napis mówi, ile moneta jest warta.', monety([{ m: [100, 200, 500] }])),
        K('pokaz', 'Większe kwoty to banknoty: 10 zł, 20 zł, 50 zł.', monety([{ m: [1000, 2000, 5000] }])),
        K('pokaz', 'Jedna moneta 5 zł jest warta tyle, co pięć monet po 1 zł. Liczy się napis, nie liczba monet!', monety([{ m: [500], et: '=' }, { m: [100, 100, 100, 100, 100] }])),
        K('pokaz', 'Jak liczyć? Zaczynamy od największej. 5 zł, dokładamy 2 zł – to 7 zł, dokładamy 1 zł – to 8 zł.', monety([{ m: [500, 200, 100], et: '= 8 zł' }])),
        K('zapis', 'Zapisujemy to dodawaniem.', monety([{ m: [500, 200, 100] }]), ['5 zł + 2 zł + 1 zł = 8 zł']),
        P('zrob', 'Ile złotych jest tutaj?', monety([{ m: [200, 200, 100] }]), ['2 + 2 + 1 = ?'], 5),
        P('zrob', 'Lizak kosztuje 3 zł. Masz monety 2 zł i 1 zł. Czy wystarczy?', monety([{ m: [200, 100] }]), [], 'tak',
          { wybor: ['tak', 'nie'], staly: true, poDobrej: 'Tak! 2 zł i 1 zł to razem 3 zł.' }),
        P('zrob', 'Jak zapłacić 7 zł dwiema monetami?', null, [], '5 zł i 2 zł',
          { wybor: ['5 zł i 2 zł', '5 zł i 1 zł', '2 zł i 2 zł'], poDobrej: 'Brawo! 5 zł i 2 zł to 7 zł.' })
      ];
    },
    proba: function (los) {
      var ile = los1(los, 2, 4), m = [], NOM = [100, 200, 500, 1000, 2000];
      for (var i = 0; i < ile; i++) m.push(losZ(los, NOM));
      m.sort(function (a, b) { return b - a; });
      var suma = m.reduce(function (s, v) { return s + v; }, 0) / 100;
      return { zad: 'Ile złotych jest razem? ?', odp: suma, fakt: true, klucz: m.join(), rys: monety([{ m: m }]) };
    }
  });

  lekcja({
    id: 'pn-reszta', dzial: 'pieniadze', kl: 2, nazwa: 'Reszta – doliczamy do zapłaty', krotko: 'Od ceny w górę do kwoty, którą płacisz.',
    regula: 'Reszta to to, co dostajesz z powrotem. Doliczaj od ceny do kwoty, którą płacisz – albo odejmij: zapłata − cena.',
    obrazek: function () { return dz([['7', 'a', 'cena'], '+', ['3', 'b', 'reszta'], '=', ['10', 'c', 'zapłata']]); },
    kroki: function () {
      return [
        K('poco', 'Sok kosztuje 7 zł. Dajesz pani 10 zł. Pani oddaje Ci resztę. Ile powinna oddać?', monety([{ m: [1000], et: '→ sok 7 zł' }])),
        K('pokaz', 'Reszta to to, co dostajesz z powrotem. Liczymy od ceny w górę: 7… 8, 9, 10. To trzy kroki. Reszta to 3 zł.', os(5, 11, 7, skoki1(7, 3, false))),
        K('pokaz', 'Można też odjąć: 10 − 7 = 3. Doliczanie i odejmowanie dają to samo.', dz([['10', 'c', 'zapłata'], '−', ['7', 'a', 'cena'], '=', ['3', 'b', 'reszta']])),
        K('pokaz', 'Większa kwota: zeszyt za 13 zł, płacisz 20 zł. Najpierw do 15 – to 2 zł. Potem do 20 – to 5 zł. Razem 7 zł reszty.', dz([['13', 'a', 'cena'], '+', ['7', 'b', 'reszta'], '=', ['20', 'c', 'zapłata']])),
        K('zapis', 'Zapisujemy z okienkiem albo odejmowaniem.', null, ['cena + reszta = zapłata', '13 + 7 = 20', '20 − 13 = 7']),
        P('zrob', 'Książka kosztuje 8 zł. Płacisz 10 zł. Ile reszty?', null, ['8 + ? = 10'], 2),
        P('zrob', 'Piłka kosztuje 16 zł. Płacisz 20 zł. Ile reszty? Dolicz od 16.', null, ['16 + ? = 20'], 4),
        P('zrob', 'Gra kosztuje 35 zł. Czy za 50 zł dostaniesz resztę?', null, [], 'tak',
          { wybor: ['tak', 'nie'], staly: true, poDobrej: 'Tak! 50 zł to więcej niż 35 zł, więc dostaniesz resztę.' })
      ];
    },
    proba: function (los) {
      var za = losZ(los, [10, 10, 20, 20, 50]), c = los1(los, 1, za - 1), pr = losZ(los, PROD);
      if (los() < 0.3) return { zad: c + ' + ? = ' + za, odp: za - c, klucz: c + ':' + za };
      return { zad: 'Kupujesz: ' + pr[1] + ' za ' + c + ' zł. Płacisz ' + za + ' zł. Ile reszty? ?', odp: za - c, dzialanie: za + ' − ' + c, klucz: c + ':' + za };
    }
  });

  lekcja({
    id: 'pn-grosze', dzial: 'pieniadze', kl: 3, nazwa: 'Złote i grosze', krotko: '4,50 zł to 4 zł i 50 gr.',
    regula: '1 zł = 100 gr. Na metce przed przecinkiem są złote, po przecinku grosze: 4,50 zł = 4 zł 50 gr. Złote dodajemy do złotych, grosze do groszy.',
    obrazek: function () { return dz([['4', 'a', 'zł'], ',', ['50', 'b', 'gr']]); },
    kroki: function () {
      return [
        K('poco', 'Na metce lodów jest napis 4,50 zł. Co to znaczy? Nauczymy się czytać ceny z groszami.', dz([['4,50', 'c', 'cena lodów'], 'zł'])),
        K('pokaz', 'Złoty dzieli się na grosze. 1 zł = 100 gr. Sto groszy to jeden złoty.', monety([{ m: [100], et: '=' }, { m: [50, 20, 20, 10] }])),
        K('pokaz', 'Na metce 4,50 zł: przed przecinkiem są złote, po przecinku grosze. To 4 zł i 50 gr.', dz([['4', 'a', 'złote'], ',', ['50', 'b', 'grosze']])),
        K('pokaz', 'Zeszyt 2,30 zł i długopis 1,40 zł. Złote dodajemy osobno: 2 i 1 to 3 zł. Grosze osobno: 30 i 40 to 70 gr. Razem 3 zł 70 gr.', sc('tm-cennik', { pozycje: [['📒', 'zeszyt', 230], ['🖊️', 'długopis', 140]] })),
        K('pokaz', 'Gdy groszy zbierze się 100 albo więcej, robimy z nich 1 zł. 60 gr i 50 gr to 110 gr, czyli 1 zł 10 gr.', monety([{ m: [50, 10], et: '+' }, { m: [50], et: '= 1 zł 10 gr' }])),
        K('zapis', 'Tak zapisujemy złote i grosze osobno.', null, ['4,50 zł = 4 zł 50 gr', 'złote: 2 + 1 = 3', 'grosze: 30 + 40 = 70', 'razem: 3 zł 70 gr']),
        P('zrob', 'Metka: 6,20 zł. Ile tu jest groszy?', null, [], 20, { odczyt: true, poDobrej: 'Tak! Po przecinku jest 20 – to 20 gr.' }),
        P('zrob', 'Metka: 7,80 zł. Ile tu jest pełnych złotych?', null, [], 7, { odczyt: true, poDobrej: 'Tak! Przed przecinkiem jest 7 – to 7 zł.' }),
        P('zrob', 'Kupujesz za 1 zł 20 gr i za 2 zł 50 gr. Ile to razem groszy, jeśli złotych nie liczymy?', null, ['grosze: 20 + 50 = ?'], 70),
        P('zrob', 'Ile groszy ma jeden złoty?', null, [], 100)
      ];
    },
    proba: function (los) {
      var r = los(), a = los1(los, 1, 8), c = los1(los, 1, 8), b = 10 * los1(los, 2, 5), d = 10 * los1(los, 2, 9 - b / 10);   // b + d ≤ 90 gr, złote (≤ 16) nigdy nie równe groszom
      var p1 = losZ(los, PROD), p2 = PROD[(PROD.indexOf(p1) + los1(los, 1, PROD.length - 1)) % PROD.length];
      var opis = p1[1].charAt(0).toUpperCase() + p1[1].slice(1) + ' kosztuje ' + a + ' zł ' + b + ' gr, a ' + p2[1] + ' ' + c + ' zł ' + d + ' gr.';
      if (r < 0.35) return { zad: opis + ' Ile złotych razem (bez groszy)? ?', odp: a + c, dzialanie: a + ' + ' + c, klucz: 'z' + a + ':' + c };
      if (r < 0.7) return { zad: opis + ' Ile groszy razem (bez złotych)? ?', odp: b + d, dzialanie: b + ' + ' + d, klucz: 'g' + b + ':' + d };
      var g = 10 * los1(los, 1, 9);
      return { zad: 'Masz ' + g + ' gr. Ile groszy brakuje do 1 zł? ?', odp: 100 - g, dzialanie: '100 − ' + g, klucz: 'b' + g };
    }
  });

  // ================================================================== 📅 KALENDARZ

  var DNI_DOP_MN = ['poniedziałków', 'wtorków', 'śród', 'czwartków', 'piątków', 'sobót', 'niedziel'];
  function dni() { return kal() ? kal().DNI : ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela']; }

  lekcja({
    id: 'kl-tydzien', dzial: 'kalendarz', kl: 1, nazwa: 'Dni tygodnia, wczoraj i jutro', krotko: 'Tydzień ma 7 dni.',
    regula: 'Tydzień ma 7 dni: poniedziałek, wtorek, środa, czwartek, piątek, sobota, niedziela. Jutro – dzień dalej, wczoraj – dzień wcześniej.',
    obrazek: function () { return sc('tm-tydzien', { start: 0, n: 6 }); },
    kroki: function () {
      return [
        K('poco', 'Kiedy jest basen? Kiedy weekend? Żeby to wiedzieć, znamy dni tygodnia.', sc('tm-tydzien', { start: 0, n: 6 })),
        K('pokaz', 'Tydzień ma 7 dni. Idą zawsze po kolei: poniedziałek, wtorek, środa, czwartek, piątek, sobota, niedziela.', sc('tm-tydzien', { start: 0, n: 6 })),
        K('pokaz', 'Po niedzieli tydzień zaczyna się od nowa – znowu jest poniedziałek.', sc('tm-tydzien', { start: 5, n: 2 })),
        K('pokaz', 'Dziś jest środa. Jutro to dzień dalej – czwartek.', sc('tm-tydzien', { start: 2, n: 1 })),
        K('pokaz', 'Wczoraj to dzień wcześniej. Dziś środa, więc wczoraj był wtorek.', sc('tm-tydzien', { start: 2, n: -1 })),
        K('pokaz', 'Sobota i niedziela to weekend. Wtedy nie ma szkoły.', sc('tm-tydzien', { start: 4, n: 2 })),
        K('zapis', 'Zapamiętaj kolejność.', null, ['wczoraj ← dziś → jutro', 'wtorek ← środa → czwartek', 'tydzień = 7 dni']),
        P('zrob', 'Dziś jest piątek. Jaki dzień będzie jutro?', null, [], 'sobota',
          { wybor: ['sobota', 'czwartek', 'niedziela'], poDobrej: 'Brawo! Po piątku jest sobota.' }),
        P('zrob', 'Dziś jest poniedziałek. Jaki dzień był wczoraj?', null, [], 'niedziela',
          { wybor: ['niedziela', 'wtorek', 'sobota'], poDobrej: 'Tak! Przed poniedziałkiem jest niedziela.' }),
        P('zrob', 'Ile dni ma tydzień?', null, [], 7)
      ];
    },
    proba: function (los) {
      var r = los(), D = dni();
      if (r < 0.4) { var i = los1(los, 0, 6); return { zad: 'Poniedziałek to pierwszy dzień tygodnia. Którym z kolei dniem jest ' + D[i] + '? ?', odp: i + 1, fakt: true, dzien: D[i], klucz: 'n' + i }; }
      if (r < 0.8) {
        var a = los1(los, 0, 5), b = los1(los, a + 1, 6);
        return { zad: 'Dziś jest ' + D[a] + '. Za ile dni będzie ' + D[b] + '? ?', odp: b - a, dzialanie: (b + 1) + ' − ' + (a + 1), klucz: 'z' + a + ':' + b };
      }
      var t = los1(los, 2, 3), s = [];
      for (var j = 0; j < t; j++) s.push('7');
      return { zad: 'Ile dni mają ' + t + ' tygodnie? ?', odp: 7 * t, dzialanie: s.join(' + '), klucz: 't' + t };
    }
  });

  lekcja({
    id: 'kl-miesiace', dzial: 'kalendarz', kl: 2, nazwa: 'Miesiące i liczby rzymskie', krotko: 'Rok ma 12 miesięcy. I, V, X.',
    regula: 'Rok ma 12 miesięcy, od stycznia do grudnia. Liczby rzymskie: I = 1, V = 5, X = 10. Mniejszy znak przed większym odejmujemy (IV = 4), za większym dodajemy (VI = 6).',
    obrazek: function () { return sc('tm-miesiace', { rz: true }); },
    kroki: function () {
      return [
        K('poco', 'Urodziny, wakacje, święta – każde ma swój miesiąc. Na kartkach w szkole miesiąc pisze się często liczbą rzymską.', sc('tm-miesiace', { nr: true })),
        K('pokaz', 'Rok ma 12 miesięcy. Idą po kolei: styczeń, luty, marzec… aż do grudnia. Potem zaczyna się nowy rok.', sc('tm-miesiace', { nr: true })),
        K('pokaz', 'Miesiące mają różną liczbę dni: 31 albo 30. Luty jest najkrótszy – zwykle ma 28 dni.', sc('tm-miesiace', { dni: true })),
        K('pokaz', 'Sztuczka: zaciśnij pięść. Kostka to miesiąc z 31 dniami, dołek między kostkami – krótszy. Styczeń – kostka, luty – dołek, marzec – kostka…', sc('tm-miesiace', { dni: true, zazn: [0, 2, 4, 6, 7, 9, 11] })),
        K('pokaz', 'Liczby rzymskie to litery: I to jeden, V to pięć, X to dziesięć.', sc('tm-rzymska', { n: 7 })),
        K('pokaz', 'Mniejszy znak przed większym – odejmujemy: IV to 4, IX to 9. Mniejszy za większym – dodajemy: VI to 6, XI to 11.', sc('tm-rzymska', { n: 9 })),
        K('pokaz', 'Miesiąc liczbą rzymską: marzec jest trzeci, więc piszemy III.', sc('tm-miesiace', { rz: true, zazn: [2] })),
        K('zapis', 'Tak zapisujemy liczby rzymskie i daty.', null, ['I = 1, V = 5, X = 10', 'IV = 4, VI = 6, IX = 9, XI = 11', '12 V → 12 maja']),
        P('zrob', 'Jaka to liczba: VII?', null, [], 7, { poDobrej: 'Brawo! V to 5, do tego I i I – razem 7.' }),
        P('zrob', 'Który miesiąc to IX?', null, [], 'wrzesień',
          { wybor: ['wrzesień', 'listopad', 'lipiec'], poDobrej: 'Tak! IX to 9, a dziewiąty miesiąc to wrzesień.' }),
        P('zrob', 'Ile dni ma kwiecień? Sprawdź na pięści: kostka czy dołek?', null, [], 30)
      ];
    },
    proba: function (los) {
      var n = los1(los, 1, 12), RZ = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
      var M = kal() ? kal().MIES : null;
      if (los() < 0.55 || !M) return { zad: 'Jaka to liczba: ' + RZ[n] + '? ?', odp: n, fakt: true, rzym: RZ[n], klucz: 'r' + n };
      return { zad: 'Którym miesiącem roku jest ' + M[n - 1] + '? ?', odp: n, fakt: true, mies: M[n - 1], klucz: 'm' + n };
    }
  });

  lekcja({
    id: 'kl-kartka', dzial: 'kalendarz', kl: 2, nazwa: 'Czytamy kartkę z kalendarza', krotko: 'Tydzień później – wiersz niżej.',
    regula: 'Na kartce kalendarza każda kolumna to jeden dzień tygodnia. Tydzień później to ta sama kolumna, wiersz niżej: dodaj 7. Tydzień wcześniej – odejmij 7.',
    obrazek: function () { return sc('tm-kartka', { m: 4, zazn: [12, 19] }); },
    kroki: function () {
      var Kl = kal(), D = dni(), d12 = Kl ? D[Kl.dzienTyg(4, 12)] : 'środa', d1 = Kl ? Kl.dzienTyg(9, 1) : 4;
      var sr = 0; if (Kl) for (var d = 1; d <= Kl.dniMiesiaca(2); d++) if (Kl.dzienTyg(2, d) === 2) sr++;
      return [
        K('poco', 'Kiedy są urodziny Oli? Kartka z kalendarza pokazuje cały miesiąc naraz.', sc('tm-kartka', { m: 4 })),
        K('pokaz', 'Na górze jest nazwa miesiąca. Każda kolumna to jeden dzień tygodnia: pn to poniedziałek, wt – wtorek, i tak dalej.', sc('tm-kartka', { m: 4, kol: 0 })),
        K('pokaz', 'Każda liczba to jeden dzień miesiąca. Szukamy dnia 12. Patrzymy w górę kolumny: to ' + d12 + '.', sc('tm-kartka', { m: 4, pyt: 12 })),
        K('pokaz', 'Tydzień później jest ten sam dzień tygodnia. Schodzimy o wiersz niżej, w tej samej kolumnie: 12 i 7 to 19.', sc('tm-kartka', { m: 4, zazn: [12, 19] })),
        K('pokaz', 'Tydzień wcześniej – o wiersz wyżej. Odejmujemy 7: z 19 robi się 12.', sc('tm-kartka', { m: 4, zazn: [19, 12] })),
        K('zapis', 'Zapisujemy tak:', null, ['tydzień później: + 7', 'tydzień wcześniej: − 7', '12 + 7 = 19']),
        P('zrob', 'Ile jest śród w marcu? Policz liczby w kolumnie śr.', sc('tm-kartka', { m: 2, kol: 2 }), [], sr, { odczyt: true }),
        P('zrob', 'Jaka data jest tydzień po 9 marca?', sc('tm-kartka', { m: 2 }), ['9 + 7 = ?'], 16, { odczyt: true }),
        P('zrob', 'Jaki dzień tygodnia jest 1 października? Spójrz w górę kolumny.', sc('tm-kartka', { m: 9, pyt: 1 }), [], D[d1],
          { wybor: [D[d1], D[(d1 + 1) % 7], D[(d1 + 6) % 7]], poDobrej: 'Tak! Kolumna dnia 1 to ' + D[d1] + '.' })
      ];
    },
    proba: function (los) {
      var Kl = kal(), m = los1(los, 0, 11), n = Kl ? Kl.dniMiesiaca(m) : 30, r = los(), MD = Kl ? Kl.MIES_DOP[m] : '';
      if (r < 0.35) { var d = los1(los, 1, n - 7); return { zad: 'Jaka data będzie tydzień po ' + d + ' ' + MD + '? ?', odp: d + 7, dzialanie: d + ' + 7', klucz: 'p' + m + ':' + d, rys: sc('tm-kartka', { m: m }) }; }
      if (r < 0.65) { var e = los1(los, 8, n); return { zad: 'Jaka data była tydzień przed ' + e + ' ' + MD + '? ?', odp: e - 7, dzialanie: e + ' − 7', klucz: 'w' + m + ':' + e, rys: sc('tm-kartka', { m: m }) }; }
      var j = los1(los, 0, 6), ile = 0;
      for (var x = 1; x <= n; x++) if (Kl.dzienTyg(m, x) === j) ile++;
      return { zad: 'Ile jest ' + DNI_DOP_MN[j] + ' w tym miesiącu? ?', odp: ile, fakt: true, dzienTyg: j, klucz: 'l' + m + ':' + j, rys: sc('tm-kartka', { m: m }) };
    }
  });

  // ================================================================== 👣 ZADANIA NA DWA KROKI

  var IMIONA = [['Ola', 'a'], ['Kuba', ''], ['Zosia', 'a'], ['Antek', ''], ['Lena', 'a'], ['Franek', '']];   // [imię, końcówka czasownika]
  lekcja({
    id: 'dk-dwa', dzial: 'dwakroki', kl: 2, nazwa: 'Zadania na dwa kroki', krotko: 'Krok 1 – to jeszcze nie odpowiedź.',
    regula: 'Gdy jedno działanie nie wystarcza: krok 1 – policz to, co wiesz od razu. Krok 2 – z tego wyniku policz odpowiedź na pytanie.',
    obrazek: function () { return sc('tm-dwakroki', { kroki: ['5 + 3 = 8', '8 + 2 = 10'], akt: 2 }); },
    kroki: function () {
      return [
        K('poco', 'Ola miała 5 naklejek. Od mamy dostała 3, a od taty 2. Ile ma teraz? Tu jedno działanie nie wystarczy.', sc('tm-dwakroki', { kroki: ['5 + 3 = ?', '? + 2 = ?'], akt: 0 })),
        K('pokaz', 'Krok 1: liczymy to, co wiemy od razu. Ola miała 5 i dostała 3: 5 + 3 = 8.', sc('tm-dwakroki', { kroki: ['5 + 3 = 8', '8 + 2 = ?'], akt: 1 })),
        K('pokaz', 'Krok 2: z wyniku liczymy dalej. Miała 8 i dostała jeszcze 2: 8 + 2 = 10. Ola ma 10 naklejek.', sc('tm-dwakroki', { kroki: ['5 + 3 = 8', '8 + 2 = 10'], akt: 2 })),
        K('pokaz', 'Z zakupami tak samo. Trzy zeszyty po 2 zł i lizak za 1 zł. Krok 1: zeszyty – 3 razy 2 zł to 6 zł. Krok 2: dokładamy lizak – 7 zł.', sc('tm-grupy', { ikona: '📒', n: 3, cena: '2 zł' })),
        K('pokaz', 'Uwaga! Wynik kroku 1 to jeszcze nie odpowiedź. Zawsze przeczytaj pytanie jeszcze raz.', sc('tm-dwakroki', { kroki: ['3 × 2 = 6', '6 + 1 = 7'], akt: 2 })),
        K('zapis', 'Zapisujemy oba kroki i odpowiedź.', null, ['Krok 1: 5 + 3 = 8', 'Krok 2: 8 + 2 = 10', 'Odpowiedź: Ola ma 10 naklejek.']),
        P('zrob', 'Tomek miał 12 kulek. Zgubił 4, a potem znalazł 3. Krok 1: ile miał po zgubieniu?', null, ['12 − 4 = ?'], 8),
        P('zrob', 'Krok 2: miał 8 kulek i znalazł 3. Ile ma teraz?', null, ['Krok 1: 12 − 4 = 8', 'Krok 2: 8 + 3 = ?'], 11),
        P('zrob', 'Kupujesz 4 cukierki po 2 zł i gumę za 3 zł. Krok 1: ile kosztują cukierki?', sc('tm-grupy', { ikona: '🍬', n: 4, cena: '2 zł' }), ['4 × 2 = ?'], 8)
      ];
    },
    proba: function (los) {
      var r = los(), ko = losZ(los, IMIONA), kto = ko[0], e = ko[1], a, b, c;
      if (r < 0.25) {
        a = los1(los, 5, 20); b = los1(los, 2, 9); c = los1(los, 1, a + b - 1);
        return { zad: kto + ' miał' + e + ' ' + a + ' naklejek. Dostał' + e + ' ' + b + ', a potem oddał' + e + ' ' + c + '. Ile ma teraz? ?', odp: a + b - c, dzialanie: a + ' + ' + b + ' − ' + c, klucz: 'n' + a + ':' + b + ':' + c };
      }
      if (r < 0.5) {
        a = los1(los, 10, 30); b = los1(los, 1, a - 1); c = los1(los, 1, 9);
        return { zad: 'W autobusie ' + odm(a, 'była', 'były', 'było') + ' ' + a + ' ' + odm(a, 'osoba', 'osoby', 'osób') + '. Na przystanku ' + b + ' ' + odm(b, 'wysiadła', 'wysiadły', 'wysiadło') + ', a ' + c + ' ' + odm(c, 'wsiadła', 'wsiadły', 'wsiadło') + '. Ile osób jest teraz? ?', odp: a - b + c, dzialanie: a + ' − ' + b + ' + ' + c, klucz: 'a' + a + ':' + b + ':' + c };
      }
      var n = los1(los, 2, 5), cena = los1(los, 2, 5), pr = losZ(los, [['zeszyt', 'zeszyty', 'zeszytów'], ['lizak', 'lizaki', 'lizaków'], ['balon', 'balony', 'balonów'], ['kredkę', 'kredki', 'kredek']]), kupujesz = n + ' ' + odm(n, pr[0], pr[1], pr[2]);
      if (r < 0.75) {
        c = los1(los, 1, 9);
        return { zad: 'Kupujesz ' + kupujesz + ' po ' + cena + ' zł i sok za ' + c + ' zł. Ile płacisz? ?', odp: n * cena + c, dzialanie: n + ' × ' + cena + ' + ' + c, klucz: 'k' + n + ':' + cena + ':' + c };
      }
      var masz = losZ(los, [30, 50]);
      return { zad: 'Masz ' + masz + ' zł. Kupujesz ' + kupujesz + ' po ' + cena + ' zł. Ile zł zostanie? ?', odp: masz - n * cena, dzialanie: masz + ' − ' + n + ' × ' + cena, klucz: 'm' + masz + ':' + n + ':' + cena };
    }
  });

  // ================================================================== 📏 MIARY

  function pasek(seg) { return sc('tm-pasek', { seg: seg }); }

  lekcja({
    id: 'mr-dlugosc', dzial: 'miary', kl: 3, nazwa: 'Metr, centymetr i kilometr', krotko: '1 m = 100 cm, 1 km = 1000 m.',
    regula: '1 m = 100 cm, 1 km = 1000 m. Małe rzeczy mierzymy w centymetrach, pokój w metrach, drogę między miastami w kilometrach.',
    obrazek: function () { return pasek([{ et: '1 m', pod: '100 cm', w: 220 }, { et: '1 km', pod: '1000 m', w: 220 }]); },
    kroki: function () {
      return [
        K('poco', 'Ołówek ma 15 cm, ławka 2 m, a droga do babci 3 km. Każdą długość mierzymy inną jednostką.', pasek([{ et: '15 cm', w: 90 }, { et: '2 m', w: 170 }, { et: '3 km', w: 230 }])),
        K('pokaz', 'Metr to mniej więcej jeden duży krok dorosłego. Metr ma 100 centymetrów.', pasek([{ et: '1 m', pod: '100 cm', w: 330 }])),
        K('pokaz', 'Kilometr to długa droga – spacer na kwadrans. Kilometr ma 1000 metrów.', pasek([{ et: '1 km', pod: '1000 m', w: 330 }])),
        K('pokaz', 'Zamieniamy: 2 m 30 cm. Każdy metr to 100 cm, więc 2 m to 200 cm. Do tego 30 cm – razem 230 cm.', pasek([{ et: '1 m', pod: '100 cm' }, { et: '1 m', pod: '100 cm' }, { et: '30 cm', pod: '30 cm', w: 70 }])),
        K('pokaz', 'Która jednostka? Gumka – centymetry. Pokój – metry. Droga między miastami – kilometry.', null),
        K('zapis', 'Zapisz zamiany jednostek.', null, ['1 m = 100 cm', '1 km = 1000 m', '2 m 30 cm = 230 cm']),
        P('zrob', 'Ile centymetrów ma pół metra? Połowa ze stu.', pasek([{ et: '½ m', w: 160 }, { et: '½ m', w: 160 }]), [], 50),
        P('zrob', 'Wstążka ma 70 cm. Ile centymetrów brakuje do metra?', null, ['100 − 70 = ?'], 30),
        P('zrob', 'Jaką jednostką zmierzysz długość autobusu?', null, [], 'metry',
          { wybor: ['metry', 'centymetry', 'kilometry'], poDobrej: 'Tak! Autobus ma kilka metrów.' })
      ];
    },
    proba: function (los) {
      var r = los();
      if (r < 0.3) { var a = 5 * los1(los, 2, 19); return { zad: 'Masz ' + a + ' cm sznurka. Ile centymetrów brakuje do 1 metra? ?', odp: 100 - a, dzialanie: '100 − ' + a, klucz: 'b' + a }; }
      if (r < 0.55) { var x = 5 * los1(los, 2, 10), y = 5 * los1(los, 2, 10); return { zad: 'Dwa kawałki taśmy: ' + x + ' cm i ' + y + ' cm. Ile centymetrów razem? ?', odp: x + y, dzialanie: x + ' + ' + y, klucz: 's' + Math.min(x, y) + ':' + Math.max(x, y) }; }
      if (r < 0.8) { var n = los1(los, 2, 9); return { zad: 'Ile metrów to ' + (100 * n) + ' cm? ?', odp: n, dzialanie: (100 * n) + ' : 100', klucz: 'm' + n }; }
      var k = los1(los, 2, 9);
      return { zad: 'Ile kilometrów to ' + (1000 * k) + ' m? ?', odp: k, dzialanie: (1000 * k) + ' : 1000', klucz: 'k' + k };
    }
  });

  lekcja({
    id: 'mr-masa', dzial: 'miary', kl: 3, nazwa: 'Kilogram, dekagram, gram i tona', krotko: '1 kg = 100 dag, 1 dag = 10 g.',
    regula: '1 kg = 100 dag, 1 dag = 10 g, więc 1 kg = 1000 g. Bardzo ciężkie rzeczy ważymy w tonach: 1 t = 1000 kg.',
    obrazek: function () { return pasek([{ et: '1 kg', pod: '100 dag', w: 170 }, { et: '1 dag', pod: '10 g', w: 120 }, { et: '1 t', pod: '1000 kg', w: 140 }]); },
    kroki: function () {
      return [
        K('poco', 'W sklepie kupujemy 1 kg jabłek albo 20 dag sera. Waga mówi, ile coś waży.', sc('tm-waga', { rzecz: '🍉', odw: [1000, 1000], przechyl: 0 })),
        K('pokaz', 'Kilogram dzieli się na 100 dekagramów. Dekagram mówimy krótko: deka.', pasek([{ et: '1 kg', pod: '100 dag', w: 330 }])),
        K('pokaz', 'Dekagram to 10 gramów. Gram jest bardzo lekki – tyle waży spinacz. Kilogram ma 1000 gramów.', pasek([{ et: '1 dag', pod: '10 g', w: 160 }, { et: '1 kg', pod: '1000 g', w: 200 }])),
        K('pokaz', 'Tona to bardzo dużo: 1000 kilogramów. W tonach ważymy samochód albo słonia.', pasek([{ et: '1 t', pod: '1000 kg', w: 330 }])),
        K('pokaz', 'Jabłko na wadze. Szalki są równo, więc jabłko waży tyle, co odważniki: 10 dag i 5 dag – razem 15 dag.', sc('tm-waga', { rzecz: '🍎', odw: [100, 50], przechyl: 0 })),
        K('zapis', 'Zapisz zamiany jednostek masy.', null, ['1 kg = 100 dag', '1 dag = 10 g', '1 kg = 1000 g', '1 t = 1000 kg']),
        P('zrob', 'Szalki są równo. Ile dekagramów waży gruszka?', sc('tm-waga', { rzecz: '🍐', odw: [200, 50], przechyl: 0 }), ['20 + 5 = ?'], 25),
        P('zrob', 'Ile gramów ma jeden dekagram?', null, [], 10),
        P('zrob', 'W czym ważymy słonia?', null, [], 'w tonach',
          { wybor: ['w tonach', 'w gramach', 'w dekagramach'], poDobrej: 'Tak! Słoń waży kilka ton.' })
      ];
    },
    proba: function (los) {
      var r = los();
      if (r < 0.4) {
        var ile = los1(los, 2, 3), odw = [], RZ = losZ(los, ['🍎', '🍐', '🧀', '🥕', '🍋']);
        for (var i = 0; i < ile; i++) odw.push(losZ(los, [10, 20, 50, 100, 200]));
        odw.sort(function (a, b) { return b - a; });
        return { zad: 'Szalki są równo. Ile dekagramów waży ' + ({ '🍎': 'jabłko', '🍐': 'gruszka', '🧀': 'ser', '🥕': 'marchewka', '🍋': 'cytryna' })[RZ] + '? ?',
          odp: odw.reduce(function (s, g) { return s + g; }, 0) / 10, fakt: true, klucz: RZ + odw.join(), rys: sc('tm-waga', { rzecz: RZ, odw: odw, przechyl: 0 }) };
      }
      if (r < 0.7) { var a = 10 * los1(los, 1, 9); return { zad: 'Masz ' + a + ' dag mąki. Ile dekagramów brakuje do 1 kg? ?', odp: 100 - a, dzialanie: '100 − ' + a, klucz: 'b' + a }; }
      var d = los1(los, 2, 9);
      return { zad: 'Ile gramów to ' + d + ' dag? ?', odp: 10 * d, dzialanie: d + ' × 10', klucz: 'g' + d };
    }
  });

  lekcja({
    id: 'mr-litr', dzial: 'miary', kl: 3, nazwa: 'Litr i mililitr', krotko: '1 l = 1000 ml.',
    regula: '1 l = 1000 ml. Pół litra to 500 ml, szklanka ¼ litra to 250 ml. Z litra nalejesz 4 szklanki.',
    obrazek: function () { return sc('tm-naczynia', { lista: ['1', 'p', 'c'] }); },
    kroki: function () {
      return [
        K('poco', 'Sok kupujemy w butelce 1 l, a syrop pijemy łyżeczką – 5 ml. To jednostki pojemności.', sc('tm-naczynia', { lista: ['2', '1', 'p', 'c'] })),
        K('pokaz', 'Litr ma 1000 mililitrów. Mililitr to bardzo mało: około 20 kropel. Używamy go do lekarstw.', pasek([{ et: '1 l', pod: '1000 ml', w: 330 }])),
        K('pokaz', 'Pół litra to 500 ml. Dwie połówki dają cały litr.', sc('tm-naczynia', { lista: ['p', 'p', '1'], zazn: [2] })),
        K('pokaz', 'Szklanka mieści ¼ litra, czyli 250 ml. Z butelki 1 l nalejesz 4 szklanki.', sc('tm-naczynia', { lista: ['1', 'c', 'c', 'c', 'c'] })),
        K('zapis', 'Zapisz zamiany jednostek.', null, ['1 l = 1000 ml', '½ l = 500 ml', '¼ l = 250 ml']),
        P('zrob', 'Z 1 litra są 4 szklanki. Ile szklanek nalejesz z butelki 2 l?', sc('tm-naczynia', { lista: ['2', 'c'] }), [], 8),
        P('zrob', 'Dwie butelki po 1 l i jedna butelka 2 l. Ile to litrów?', sc('tm-naczynia', { lista: ['1', '1', '2'] }), ['1 + 1 + 2 = ?'], 4),
        P('zrob', 'W czym mierzymy syrop na łyżeczce?', null, [], 'w mililitrach',
          { wybor: ['w mililitrach', 'w litrach'], staly: true, poDobrej: 'Tak! Łyżeczka mieści tylko kilka mililitrów.' })
      ];
    },
    proba: function (los) {
      var r = los();
      if (r < 0.35) {
        var ile = los1(los, 2, 4), lista = [];
        for (var i = 0; i < ile; i++) lista.push(losZ(los, ['1', '2']));
        lista.sort().reverse();
        return { zad: 'Ile litrów jest razem we wszystkich butelkach? ?', odp: lista.reduce(function (s, x) { return s + +x; }, 0), fakt: true, klucz: 'b' + lista.join(), rys: sc('tm-naczynia', { lista: lista }) };
      }
      if (r < 0.6) { var k = los1(los, 2, 9); return { zad: 'Z 1 litra nalejesz 4 szklanki. Ile szklanek nalejesz z ' + k + ' litrów? ?', odp: 4 * k, dzialanie: k + ' × 4', klucz: 's' + k }; }
      if (r < 0.8) { var N = 2 * los1(los, 2, 8); return { zad: 'Dzbanek ma ' + N + ' l wody. Ile butelek 2 l nim napełnisz? ?', odp: N / 2, dzialanie: N + ' : 2', klucz: 'd' + N, rys: sc('tm-naczynia', { lista: ['d:' + N, '2'], puste: true }) }; }
      var l = los1(los, 2, 9);
      return { zad: 'Ile litrów to ' + (1000 * l) + ' ml? ?', odp: l, dzialanie: (1000 * l) + ' : 1000', klucz: 'l' + l };
    }
  });

  // ================================================================== 💯 DUŻE LICZBY

  lekcja({
    id: 'dl-setki', dzial: 'duze', kl: 3, nazwa: 'Setki, dziesiątki, jedności', krotko: 'Zero w środku pilnuje miejsca.',
    regula: 'W liczbie trzycyfrowej pierwsza cyfra to setki, druga – dziesiątki, trzecia – jedności. Zero pilnuje pustego miejsca: 305 to 3 setki, 0 dziesiątek i 5 jedności.',
    obrazek: function () { return sc('tm-sdj', { liczby: [352, 305, 350] }); },
    kroki: function () {
      return [
        K('poco', 'Liczba 352 to dużo. Żeby ją zrozumieć, rozkładamy ją na setki, dziesiątki i jedności.', sc('tm-klocki', { s: 3, d: 5, j: 2 })),
        K('pokaz', 'Mała kosteczka to jedność. Dziesięć jedności to słupek – dziesiątka. Dziesięć dziesiątek to płytka – setka.', sc('tm-klocki', { s: 1, d: 1, j: 1, podpisy: true })),
        K('pokaz', '352 to 3 płytki, 5 słupków i 2 kosteczki: 3 setki, 5 dziesiątek, 2 jedności.', sc('tm-klocki', { s: 3, d: 5, j: 2, podpisy: true })),
        K('pokaz', 'W tabelce każda cyfra ma swoje miejsce: S – setki, D – dziesiątki, J – jedności.', sc('tm-sdj', { liczby: [352] })),
        K('pokaz', 'Uwaga na zero w środku! 305 to 3 setki, 0 dziesiątek i 5 jedności. A 350 to 3 setki, 5 dziesiątek i 0 jedności.', sc('tm-sdj', { liczby: [305, 350], kol: 1 })),
        K('pokaz', 'Zero pilnuje pustego miejsca. Bez niego z 305 zrobiłoby się 35 – dużo mniej!', sc('tm-klocki', { s: 3, d: 0, j: 5, podpisy: true })),
        K('zapis', 'Rozkładamy liczby na setki, dziesiątki i jedności.', null, ['352 = 300 + 50 + 2', '305 = 300 + 5', '350 = 300 + 50']),
        P('zrob', 'Jaka cyfra dziesiątek jest w liczbie 470? Policz słupki.', sc('tm-klocki', { s: 4, d: 7, j: 0 }), [], 7, { odczyt: true }),
        P('zrob', 'Jaka cyfra jedności jest w liczbie 608?', null, [], 8, { odczyt: true, poDobrej: 'Tak! 6 setek, 0 dziesiątek i 8 jedności.' }),
        P('zrob', 'Jaka to liczba: 2 setki, 0 dziesiątek, 9 jedności?', sc('tm-klocki', { s: 2, d: 0, j: 9 }), ['200 + 9 = ?'], 209, { wybor: [209, 290, 29] })
      ];
    },
    proba: function (los) {
      var s = los1(los, 1, 9), d = los() < 0.3 ? 0 : los1(los, 0, 9), j = los() < 0.3 ? 0 : los1(los, 0, 9), n = 100 * s + 10 * d + j, r = los();
      if (r < 0.45) return { zad: 'Jaka to liczba: ' + s + ' ' + odm(s, 'setka', 'setki', 'setek') + ', ' + d + ' ' + odm(d, 'dziesiątka', 'dziesiątki', 'dziesiątek') + ', ' + j + ' ' + odm(j, 'jedność', 'jedności', 'jedności') + '? ?', odp: n, dzialanie: (100 * s) + ' + ' + (10 * d) + ' + ' + j, klucz: 'l' + n };
      var poz = losZ(los, [['dziesiątek', 10], ['jedności', 1], ['setek', 100]]);
      return { zad: 'Jaka cyfra ' + poz[0] + ' jest w liczbie ' + n + '? ?', odp: Math.floor(n / poz[1]) % 10, fakt: true, cyfra: { n: n, rzad: poz[1] }, klucz: poz[1] + ':' + n };
    }
  });

  lekcja({
    id: 'dl-tysiace', dzial: 'duze', kl: 3, nazwa: 'Tysiące – liczby do 10 000', krotko: '10 setek to tysiąc.',
    regula: '10 setek to 1 tysiąc (1000). Liczba czterocyfrowa: tysiące, setki, dziesiątki, jedności. Porównujemy od lewej – pierwsza różna cyfra decyduje.',
    obrazek: function () { return sc('tm-sdj', { liczby: [4725] }); },
    kroki: function () {
      return [
        K('poco', 'W szkole jest 1000 kredek, a na stadionie 10 000 kibiców. To duże liczby. Nauczymy się je czytać.', sc('tm-os1000', { od: 0, krok: 1000, ile: 10, wszystkie: true })),
        K('pokaz', 'Dziesięć setek to jeden tysiąc. Zapisujemy 1000 – jedynka i trzy zera.', sc('tm-klocki', { s: 10, d: 0, j: 0 })),
        K('pokaz', 'Liczymy tysiącami: tysiąc, dwa tysiące, trzy tysiące… aż do dziesięciu tysięcy.', sc('tm-os1000', { od: 0, krok: 1000, ile: 10, wszystkie: true })),
        K('pokaz', 'Liczba 4725 ma cztery cyfry: 4 tysiące, 7 setek, 2 dziesiątki i 5 jedności.', sc('tm-sdj', { liczby: [4725] })),
        K('pokaz', 'Porównujemy od lewej. 3418 i 3481: tysiące równe, setki równe, dziesiątki 1 i 8. Większa jest 3481.', sc('tm-sdj', { liczby: [3418, 3481], kol: 2 })),
        K('zapis', 'Rozkładamy liczby czterocyfrowe.', null, ['4725 = 4000 + 700 + 20 + 5', '10 setek = 1000', '10 tysięcy = 10 000']),
        P('zrob', 'Ile setek ma jeden tysiąc?', null, [], 10),
        P('zrob', 'Ile tysięcy jest w liczbie 6300?', null, [], 6, { odczyt: true, poDobrej: 'Tak! 6300 to 6 tysięcy i 3 setki.' }),
        P('zrob', 'Która liczba jest większa?', null, [], '3010',
          { wybor: ['3010', '2950'], staly: true, poDobrej: 'Brawo! 3 tysiące to więcej niż 2 tysiące.' })
      ];
    },
    proba: function (los) {
      var t = los1(los, 1, 9), s = los1(los, 0, 9), d = los1(los, 0, 9), j = los1(los, 0, 9), n = 1000 * t + 100 * s + 10 * d + j, r = los();
      if (r < 0.35) return { zad: 'Jaka to liczba: ' + t + ' ' + odm(t, 'tysiąc', 'tysiące', 'tysięcy') + ', ' + s + ' ' + odm(s, 'setka', 'setki', 'setek') + ', ' + d + ' ' + odm(d, 'dziesiątka', 'dziesiątki', 'dziesiątek') + ', ' + j + ' ' + odm(j, 'jedność', 'jedności', 'jedności') + '? ?', odp: n, dzialanie: (1000 * t) + ' + ' + (100 * s) + ' + ' + (10 * d) + ' + ' + j, klucz: 'l' + n };
      if (r < 0.6) return { zad: 'Ile tysięcy ma liczba ' + n + '? ?', odp: t, fakt: true, cyfra: { n: n, rzad: 1000 }, klucz: 't' + n };
      var m = 100 * los1(los, 10, 89);
      if (r < 0.8) return { zad: m + ' + 1000 = ?', odp: m + 1000, klucz: 'p' + m };
      return { zad: m + ' − 100 = ?', odp: m - 100, klucz: 'm' + m };
    }
  });

  // ================================================================== 🧺 DZIELENIE Z RESZTĄ

  lekcja({
    id: 'rs-reszta', dzial: 'reszta', kl: 3, nazwa: 'Dzielenie z resztą', krotko: 'Co zostało, to reszta.',
    regula: 'Dzielimy na równe paczki. Co zostanie, to reszta. Reszta jest zawsze mniejsza od liczby, przez którą dzielimy. Sprawdzenie: paczki × ile w paczce + reszta.',
    obrazek: function () { return sc('tm-paczki', { n: 14, d: 4, reszta: true }); },
    kroki: function () {
      return [
        K('poco', 'Masz 14 cukierków. Pakujesz po 4 do torebki. Ile będzie torebek? Czy wszystko się zmieści?', sc('tm-paczki', { n: 14, d: 4, ile: 0 })),
        K('pokaz', 'Pakujemy po 4: jedna torebka, druga, trzecia. Na czwartą brakuje – zostały tylko 2 cukierki.', sc('tm-paczki', { n: 14, d: 4 })),
        K('pokaz', 'Te 2 cukierki to reszta. Reszta jest zawsze mniejsza niż 4 – inaczej zrobilibyśmy jeszcze jedną torebkę.', sc('tm-paczki', { n: 14, d: 4, reszta: true })),
        K('pokaz', 'Bez rysunku: szukamy w tabliczce największej liczby do 14, która dzieli się przez 4. To 12, bo 3 razy 4 to 12. Od 12 do 14 brakuje 2 – to reszta.', dz([['14', 'a'], ':', ['4', 'b'], '=', ['3', 'c', 'paczki'], 'r.', ['2', 'x', 'reszta']])),
        K('zapis', 'Zapisujemy z literą r – reszta. I sprawdzamy.', null, ['14 : 4 = 3 r. 2', 'bo 3 × 4 = 12, a 14 − 12 = 2', 'sprawdzenie: 3 × 4 + 2 = 14']),
        P('zrob', 'Pakujemy 17 cukierków po 5. Ile będzie pełnych paczek?', sc('tm-paczki', { n: 17, d: 5 }), ['17 : 5 = ? r. ?'], 3, { odczyt: true }),
        P('zrob', 'Ile cukierków zostało? To reszta.', sc('tm-paczki', { n: 17, d: 5 }), ['17 : 5 = 3 r. ?'], 2, { odczyt: true }),
        P('zrob', 'Dzielimy przez 5. Czy reszta może być 5?', null, [], 'nie',
          { wybor: ['nie', 'tak'], staly: true, poDobrej: 'Brawo! Z pięciu zrobilibyśmy jeszcze jedną paczkę.' })
      ];
    },
    proba: function (los) {
      var d = los1(los, 2, 9), q = los1(los, 2, 9), r = los1(los, 1, d - 1), n = d * q + r;
      if (los() < 0.5) return { zad: 'Jaka jest reszta z dzielenia ' + n + ' : ' + d + '? ?', odp: r, dzialanie: n + ' − ' + q + ' × ' + d, klucz: 'r' + n + ':' + d };
      return { zad: 'Masz ' + n + ' ' + odm(n, 'kulkę', 'kulki', 'kulek') + '. Pakujesz po ' + d + '. Ile będzie pełnych paczek? ?', odp: q, dzialanie: '(' + n + ' − ' + r + ') : ' + d, klucz: 'q' + n + ':' + d };
    }
  });

  // ================================================================== 🧮 KOLEJNOŚĆ DZIAŁAŃ

  function kol(linie) { return sc('tm-kolejnosc', { linie: linie }); }

  lekcja({
    id: 'ko-kolejnosc', dzial: 'kolejnosc', kl: 3, nazwa: 'Kolejność działań', krotko: 'Nawias, potem × i :, potem + i −.',
    regula: 'Najpierw nawiasy. Potem mnożenie i dzielenie. Na końcu dodawanie i odejmowanie. Działania tego samego rodzaju liczymy od lewej.',
    obrazek: function () { return kol([{ tk: [2, '+', 3, '×', 4], i: 3, wynik: 12 }, { tk: [2, '+', 12], i: 1, wynik: 14 }]); },
    kroki: function () {
      return [
        K('poco', 'Ile to 2 + 3 × 4? Ola mówi 20, a Kuba 14. Kto ma rację? Jest zasada, która to rozstrzyga.', kol([{ tk: [2, '+', 3, '×', 4], i: null }])),
        K('pokaz', 'Zasada: najpierw mnożenie i dzielenie, potem dodawanie i odejmowanie. Tu najpierw 3 × 4.', kol([{ tk: [2, '+', 3, '×', 4], i: 3 }])),
        K('pokaz', '3 × 4 = 12. Zostaje 2 + 12 = 14. Rację ma Kuba.', kol([{ tk: [2, '+', 3, '×', 4], i: 3, wynik: 12 }, { tk: [2, '+', 12], i: 1, wynik: 14 }])),
        K('pokaz', 'Nawias jest najważniejszy! W (2 + 3) × 4 najpierw nawias: 5. Potem 5 × 4 = 20.', kol([{ tk: ['(', 2, '+', 3, ')', '×', 4], i: 2, wynik: 5 }, { tk: [5, '×', 4], i: 1, wynik: 20 }])),
        K('pokaz', 'Same plusy i minusy liczymy po kolei od lewej. 10 − 4 + 3: najpierw 10 − 4 = 6, potem 6 + 3 = 9.', kol([{ tk: [10, '−', 4, '+', 3], i: 1, wynik: 6 }, { tk: [6, '+', 3], i: 1, wynik: 9 }])),
        K('zapis', 'Kolejność działań:', null, ['1. nawiasy', '2. × i :', '3. + i − od lewej', '2 + 3 × 4 = 2 + 12 = 14']),
        P('zrob', 'Co liczymy najpierw? Policz całość.', kol([{ tk: [5, '+', 2, '×', 3], i: 3 }]), ['5 + 2 × 3 = ?'], 11),
        P('zrob', 'Tu jest nawias. Policz całość.', kol([{ tk: ['(', 8, '−', 3, ')', '×', 2], i: 2 }]), ['(8 − 3) × 2 = ?'], 10),
        P('zrob', 'Najpierw dzielenie, potem odejmowanie.', kol([{ tk: [12, '−', 6, ':', 2], i: 3 }]), ['12 − 6 : 2 = ?'], 9)
      ];
    },
    proba: function (los) {
      var r = los(), a, b, c, w;
      if (r < 0.25) { a = los1(los, 1, 19); b = los1(los, 2, 9); c = los1(los, 2, 9); w = a + ' + ' + b + ' × ' + c; return { zad: 'Oblicz: ' + w + ' = ?', odp: a + b * c, dzialanie: w }; }
      if (r < 0.45) { b = los1(los, 2, 9); c = los1(los, 2, 9); a = los1(los, 0, b * c); w = b + ' × ' + c + ' − ' + a; return { zad: 'Oblicz: ' + w + ' = ?', odp: b * c - a, dzialanie: w }; }
      if (r < 0.7) { a = los1(los, 1, 9); b = los1(los, 1, 9); c = los1(los, 2, Math.max(2, Math.min(9, Math.floor(100 / (a + b))))); w = '(' + a + ' + ' + b + ') × ' + c; return { zad: 'Oblicz: ' + w + ' = ?', odp: (a + b) * c, dzialanie: w }; }
      if (r < 0.85) { c = los1(los, 2, 9); var q = los1(los, 1, 9); b = c * q; a = los1(los, q, 30); w = a + ' − ' + b + ' : ' + c; return { zad: 'Oblicz: ' + w + ' = ?', odp: a - q, dzialanie: w }; }
      a = los1(los, 10, 40); b = los1(los, 1, a); c = los1(los, 1, 20); w = a + ' − ' + b + ' + ' + c;
      return { zad: 'Oblicz: ' + w + ' = ?', odp: a - b + c, dzialanie: w };
    }
  });
})();
