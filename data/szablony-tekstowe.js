/* szablony-tekstowe.js – szablony zadań z treścią (PROMPT.md, rozdz. 13).
   Zwykły plik .js (bez fetch), więc działa po dwukliku na index.html.

   window.SLOWNIK_TEKSTOWY  – rzeczowniki z formami do odmiany przy liczbach,
   window.IMIONA_TEKSTOWE   – imiona dzieci z odmianą i rodzajem,
   window.SZABLONY_TEKSTOWE – szablony.

   ZNACZNIKI W TREŚCI (tłumaczy je js/tekstowe.js):
     {a} {b}                liczba bez rzeczownika
     {a:kredka:b}           liczba z rzeczownikiem w przypadku: m – mianownik („leżą 2 kredki”),
                            b – biernik („mam 1 kredkę”), d – dopełniacz („z 2 klocków”)
     {a:@:b}                jak wyżej, rzeczownik losowany z listy „o” szablonu
     {@:5} {kredka:5}       sam rzeczownik w dopełniaczu l. mn. („Ile kredek…?”); {@:2} – mianownik l. mn.
     {a|jest|są|jest}       forma zależna od liczby: przy 1 / przy 2–4 (22–24…) / przy 0, 5–21, 25…
     {imie} {imie:d} {imie:c} {imie:b} {imie:n}   imię w przypadku (dopełniacz, celownik, biernik, narzędnik)
     {imie2}…               drugie imię (inne niż pierwsze)
     {r:zebrał|zebrała}     forma zależna od rodzaju pierwszego imienia (chłopiec | dziewczynka)
     {r2:…}                 to samo dla drugiego imienia
     {rr:zebrali|zebrały}   liczba mnoga dla obu imion: gdy jest choć jeden chłopiec | same dziewczynki

   POLA SZABLONU:
     dz – działanie (dodawanie / odejmowanie / mnozenie / dzielenie), wynik = a + b, a − b, a × b albo a : b
     m  – model sytuacji (do podpowiedzi): razem, dolozyc, wiecej, ubylo, porownaj, brakuje, mniej,
          poczatek, grupy, razy, podzial, mieszczenie, razymniej
     k  – kontekst, t – treść (jedno pytanie, na końcu), o – lista rzeczowników do „@”,
     a, b, w – dozwolony zakres [min, max] dla a, b i wyniku; krok – a i b są wielokrotnością;
     s  – stałe liczby, np. { b: 7 } (tydzień ma 7 dni). Zakresy z formularza obowiązują zawsze
          (suma ≤ „do ilu”, przekroczenie progu, kolumny mnożenia). W mnożeniu bez podanego zakresu
          oba czynniki są od 2 do 10. */
(function () {
  'use strict';

  // ------------------------------------------------------------------ słownik
  // N(m1, m2, m5, rodzaj, { b: biernik l.poj., d: dopełniacz l.poj., s: skrót })
  function N(m1, m2, m5, r, o) {
    var w = { f: [m1, m2, m5], r: r };
    if (o) for (var k in o) w[k] = o[k];
    return w;
  }

  window.SLOWNIK_TEKSTOWY = {
    // jednostki
    zl: N('złoty', 'złote', 'złotych', 'm', { s: 'zł' }),
    gr: N('grosz', 'grosze', 'groszy', 'm', { s: 'gr' }),
    cm: N('centymetr', 'centymetry', 'centymetrów', 'm', { s: 'cm', d: 'centymetra' }),
    m: N('metr', 'metry', 'metrów', 'm', { s: 'm', d: 'metra' }),
    kg: N('kilogram', 'kilogramy', 'kilogramów', 'm', { s: 'kg' }),
    l: N('litr', 'litry', 'litrów', 'm', { s: 'l' }),
    minuta: N('minuta', 'minuty', 'minut', 'f', { b: 'minutę', d: 'minuty' }),
    godzina: N('godzina', 'godziny', 'godzin', 'f', { b: 'godzinę' }),
    dzien: N('dzień', 'dni', 'dni', 'm', { d: 'dnia' }),
    tydzien: N('tydzień', 'tygodnie', 'tygodni', 'm'),
    miesiac: N('miesiąc', 'miesiące', 'miesięcy', 'm'),
    rok: N('rok', 'lata', 'lat', 'm'),
    raz: N('raz', 'razy', 'razy', 'm'),
    // szkoła
    kredka: N('kredka', 'kredki', 'kredek', 'f', { b: 'kredkę' }),
    flamaster: N('flamaster', 'flamastry', 'flamastrów', 'm'),
    olowek: N('ołówek', 'ołówki', 'ołówków', 'm'),
    gumka: N('gumka', 'gumki', 'gumek', 'f', { b: 'gumkę' }),
    zeszyt: N('zeszyt', 'zeszyty', 'zeszytów', 'm'),
    ksiazka: N('książka', 'książki', 'książek', 'f', { b: 'książkę' }),
    ksiazeczka: N('książeczka', 'książeczki', 'książeczek', 'f', { b: 'książeczkę' }),
    strona: N('strona', 'strony', 'stron', 'f', { b: 'stronę' }),
    naklejka: N('naklejka', 'naklejki', 'naklejek', 'f', { b: 'naklejkę', d: 'naklejki' }),
    lawka: N('ławka', 'ławki', 'ławek', 'f', { b: 'ławkę' }),
    krzeslo: N('krzesło', 'krzesła', 'krzeseł', 'n'),
    kurtka: N('kurtka', 'kurtki', 'kurtek', 'f', { b: 'kurtkę' }),
    zadanie: N('zadanie', 'zadania', 'zadań', 'n'),
    dyplom: N('dyplom', 'dyplomy', 'dyplomów', 'm'),
    polka: N('półka', 'półki', 'półek', 'f', { b: 'półkę' }),
    osoba: N('osoba', 'osoby', 'osób', 'f', { b: 'osobę' }),
    patyczek: N('patyczek', 'patyczki', 'patyczków', 'm'),
    gwiazdka: N('gwiazdka', 'gwiazdki', 'gwiazdek', 'f', { b: 'gwiazdkę' }),
    serduszko: N('serduszko', 'serduszka', 'serduszek', 'n'),
    kwiatek: N('kwiatek', 'kwiatki', 'kwiatków', 'm'),
    listek: N('listek', 'listki', 'listków', 'm'),
    domek: N('domek', 'domki', 'domków', 'm'),
    kotek: N('kotek', 'kotki', 'kotków', 'mz', { b: 'kotka' }),
    slonce: N('słoneczko', 'słoneczka', 'słoneczek', 'n'),
    drzewko: N('drzewko', 'drzewka', 'drzewek', 'n'),
    // zabawa
    klocek: N('klocek', 'klocki', 'klocków', 'm', { d: 'klocka' }),
    kulka: N('kulka', 'kulki', 'kulek', 'f', { b: 'kulkę' }),
    punkt: N('punkt', 'punkty', 'punktów', 'm', { d: 'punktu' }),
    balon: N('balon', 'balony', 'balonów', 'm'),
    samochodzik: N('samochodzik', 'samochodziki', 'samochodzików', 'm'),
    element: N('element', 'elementy', 'elementów', 'm'),
    sniezka: N('śnieżka', 'śnieżki', 'śnieżek', 'f', { b: 'śnieżkę' }),
    bombka: N('bombka', 'bombki', 'bombek', 'f', { b: 'bombkę' }),
    wieza: N('wieża', 'wieże', 'wież', 'f', { b: 'wieżę' }),
    gol: N('gol', 'gole', 'goli', 'mz', { b: 'gola' }),
    pudelko: N('pudełko', 'pudełka', 'pudełek', 'n'),
    rzad: N('rząd', 'rzędy', 'rzędów', 'm'),
    miejsce: N('miejsce', 'miejsca', 'miejsc', 'n'),
    bilet: N('bilet', 'bilety', 'biletów', 'm'),
    moneta: N('moneta', 'monety', 'monet', 'f', { b: 'monetę' }),
    banknot: N('banknot', 'banknoty', 'banknotów', 'm'),
    rower: N('rower', 'rowery', 'rowerów', 'm'),
    rowerek: N('rowerek', 'rowerki', 'rowerków', 'm'),
    samochod: N('samochód', 'samochody', 'samochodów', 'm'),
    trojkat: N('trójkąt', 'trójkąty', 'trójkątów', 'm'),
    kwadrat: N('kwadrat', 'kwadraty', 'kwadratów', 'm'),
    stol: N('stół', 'stoły', 'stołów', 'm'),
    para: N('para', 'pary', 'par', 'f', { b: 'parę' }),
    druzyna: N('drużyna', 'drużyny', 'drużyn', 'f', { b: 'drużynę', d: 'drużyny' }),
    wazon: N('wazon', 'wazony', 'wazonów', 'm', { d: 'wazonu' }),
    reka: N('ręka', 'ręce', 'rąk', 'f', { b: 'rękę' }),
    // dom i kuchnia
    jablko: N('jabłko', 'jabłka', 'jabłek', 'n'),
    gruszka: N('gruszka', 'gruszki', 'gruszek', 'f', { b: 'gruszkę' }),
    sliwka: N('śliwka', 'śliwki', 'śliwek', 'f', { b: 'śliwkę' }),
    mandarynka: N('mandarynka', 'mandarynki', 'mandarynek', 'f', { b: 'mandarynkę' }),
    ziemniak: N('ziemniak', 'ziemniaki', 'ziemniaków', 'm'),
    babeczka: N('babeczka', 'babeczki', 'babeczek', 'f', { b: 'babeczkę' }),
    pierniczek: N('pierniczek', 'pierniczki', 'pierniczków', 'm'),
    rogalik: N('rogalik', 'rogaliki', 'rogalików', 'm'),
    nalesnik: N('naleśnik', 'naleśniki', 'naleśników', 'm'),
    ciastko: N('ciastko', 'ciastka', 'ciastek', 'n'),
    ciasteczko: N('ciasteczko', 'ciasteczka', 'ciasteczek', 'n'),
    kanapka: N('kanapka', 'kanapki', 'kanapek', 'f', { b: 'kanapkę' }),
    paczek: N('pączek', 'pączki', 'pączków', 'm'),
    plasterek: N('plasterek', 'plasterki', 'plasterków', 'm'),
    talerz: N('talerz', 'talerze', 'talerzy', 'm'),
    jajko: N('jajko', 'jajka', 'jajek', 'n'),
    czekoladka: N('czekoladka', 'czekoladki', 'czekoladek', 'f', { b: 'czekoladkę' }),
    cukierek: N('cukierek', 'cukierki', 'cukierków', 'm'),
    lizak: N('lizak', 'lizaki', 'lizaków', 'm'),
    batonik: N('batonik', 'batoniki', 'batoników', 'm'),
    dlugopis: N('długopis', 'długopisy', 'długopisów', 'm'),
    skarpetka: N('skarpetka', 'skarpetki', 'skarpetek', 'f', { b: 'skarpetkę' }),
    butelka: N('butelka', 'butelki', 'butelek', 'f', { b: 'butelkę' }),
    wiadro: N('wiadro', 'wiadra', 'wiader', 'n'),
    worek: N('worek', 'worki', 'worków', 'm'),
    arbuz: N('arbuz', 'arbuzy', 'arbuzów', 'm'),
    bajka: N('bajka', 'bajki', 'bajek', 'f', { b: 'bajkę' }),
    // zwierzęta
    krowa: N('krowa', 'krowy', 'krów', 'f', { b: 'krowę' }),
    wrobel: N('wróbel', 'wróble', 'wróbli', 'mz', { b: 'wróbla' }),
    rybka: N('rybka', 'rybki', 'rybek', 'f', { b: 'rybkę' }),
    kura: N('kura', 'kury', 'kur', 'f', { b: 'kurę' }),
    kurcze: N('kurczę', 'kurczęta', 'kurcząt', 'n'),
    kosc: N('kość', 'kości', 'kości', 'f'),
    orzech: N('orzech', 'orzechy', 'orzechów', 'm'),
    kaczka: N('kaczka', 'kaczki', 'kaczek', 'f', { b: 'kaczkę' }),
    pszczola: N('pszczoła', 'pszczoły', 'pszczół', 'f', { b: 'pszczołę' }),
    kon: N('koń', 'konie', 'koni', 'mz', { b: 'konia' }),
    malpka: N('małpka', 'małpki', 'małpek', 'f', { b: 'małpkę' }),
    owca: N('owca', 'owce', 'owiec', 'f', { b: 'owcę' }),
    motyl: N('motyl', 'motyle', 'motyli', 'mz', { b: 'motyla' }),
    sikorka: N('sikorka', 'sikorki', 'sikorek', 'f', { b: 'sikorkę' }),
    pingwin: N('pingwin', 'pingwiny', 'pingwinów', 'mz', { b: 'pingwina' }),
    foka: N('foka', 'foki', 'fok', 'f', { b: 'fokę' }),
    kot: N('kot', 'koty', 'kotów', 'mz', { b: 'kota' }),
    bocian: N('bocian', 'bociany', 'bocianów', 'mz', { b: 'bociana' }),
    golab: N('gołąb', 'gołębie', 'gołębi', 'mz', { b: 'gołębia' }),
    biedronka: N('biedronka', 'biedronki', 'biedronek', 'f', { b: 'biedronkę' }),
    pajak: N('pająk', 'pająki', 'pająków', 'mz', { b: 'pająka' }),
    osmiornica: N('ośmiornica', 'ośmiornice', 'ośmiornic', 'f', { b: 'ośmiornicę' }),
    gniazdo: N('gniazdo', 'gniazda', 'gniazd', 'n'),
    ptak: N('ptak', 'ptaki', 'ptaków', 'mz', { b: 'ptaka' }),
    // przyroda
    roza: N('róża', 'róże', 'róż', 'f', { b: 'różę' }),
    tulipan: N('tulipan', 'tulipany', 'tulipanów', 'm'),
    slonecznik: N('słonecznik', 'słoneczniki', 'słoneczników', 'm'),
    grzyb: N('grzyb', 'grzyby', 'grzybów', 'm'),
    stokrotka: N('stokrotka', 'stokrotki', 'stokrotek', 'f', { b: 'stokrotkę' }),
    mlecz: N('mlecz', 'mlecze', 'mleczy', 'm'),
    chaber: N('chaber', 'chabry', 'chabrów', 'm'),
    kasztan: N('kasztan', 'kasztany', 'kasztanów', 'm'),
    zoladz: N('żołądź', 'żołędzie', 'żołędzi', 'm'),
    szyszka: N('szyszka', 'szyszki', 'szyszek', 'f', { b: 'szyszkę' }),
    muszelka: N('muszelka', 'muszelki', 'muszelek', 'f', { b: 'muszelkę' }),
    kamyk: N('kamyk', 'kamyki', 'kamyków', 'm'),
    lisc: N('liść', 'liście', 'liści', 'm'),
    malina: N('malina', 'maliny', 'malin', 'f', { b: 'malinę' }),
    mak: N('mak', 'maki', 'maków', 'm'),
    wisnia: N('wiśnia', 'wiśnie', 'wiśni', 'f', { b: 'wiśnię' }),
    marchewka: N('marchewka', 'marchewki', 'marchewek', 'f', { b: 'marchewkę' }),
    salata: N('sałata', 'sałaty', 'sałat', 'f', { b: 'sałatę' }),
    truskawka: N('truskawka', 'truskawki', 'truskawek', 'f', { b: 'truskawkę' }),
    jablon: N('jabłoń', 'jabłonie', 'jabłoni', 'f'),
    grusza: N('grusza', 'grusze', 'grusz', 'f', { b: 'gruszę' }),
    grzadka: N('grządka', 'grządki', 'grządek', 'f', { b: 'grządkę' }),
    galaz: N('gałąź', 'gałęzie', 'gałęzi', 'f'),
    platek: N('płatek', 'płatki', 'płatków', 'm'),
    koniczyna: N('koniczyna', 'koniczyny', 'koniczyn', 'f', { b: 'koniczynę' }),
    galka: N('gałka', 'gałki', 'gałek', 'f', { b: 'gałkę' }),
    woreczek: N('woreczek', 'woreczki', 'woreczków', 'm'),
    pionek: N('pionek', 'pionki', 'pionków', 'm'),
    okrazenie: N('okrążenie', 'okrążenia', 'okrążeń', 'n'),
    pierog: N('pieróg', 'pierogi', 'pierogów', 'm'),
    sloik: N('słoik', 'słoiki', 'słoików', 'm'),
    karta: N('karta', 'karty', 'kart', 'f', { b: 'kartę' }),
    // rzeczowniki do zdań odpowiedzi
    owoc: N('owoc', 'owoce', 'owoców', 'm'),
    drzewo: N('drzewo', 'drzewa', 'drzew', 'n'),
    lapa: N('łapa', 'łapy', 'łap', 'f', { b: 'łapę' }),
    skrzydlo: N('skrzydło', 'skrzydła', 'skrzydeł', 'n'),
    noga: N('noga', 'nogi', 'nóg', 'f', { b: 'nogę' }),
    ramie: N('ramię', 'ramiona', 'ramion', 'n'),
    kolo: N('koło', 'koła', 'kół', 'n'),
    palec: N('palec', 'palce', 'palców', 'm'),
    bok: N('bok', 'boki', 'boków', 'm')
  };

  // ------------------------------------------------------------------ imiona
  // [mianownik, dopełniacz, celownik, biernik, narzędnik, rodzaj]
  window.IMIONA_TEKSTOWE = [
    ['Ola', 'Oli', 'Oli', 'Olę', 'Olą', 'f'],
    ['Zosia', 'Zosi', 'Zosi', 'Zosię', 'Zosią', 'f'],
    ['Hania', 'Hani', 'Hani', 'Hanię', 'Hanią', 'f'],
    ['Maja', 'Mai', 'Mai', 'Maję', 'Mają', 'f'],
    ['Julka', 'Julki', 'Julce', 'Julkę', 'Julką', 'f'],
    ['Ania', 'Ani', 'Ani', 'Anię', 'Anią', 'f'],
    ['Basia', 'Basi', 'Basi', 'Basię', 'Basią', 'f'],
    ['Ewa', 'Ewy', 'Ewie', 'Ewę', 'Ewą', 'f'],
    ['Lena', 'Leny', 'Lenie', 'Lenę', 'Leną', 'f'],
    ['Pola', 'Poli', 'Poli', 'Polę', 'Polą', 'f'],
    ['Tosia', 'Tosi', 'Tosi', 'Tosię', 'Tosią', 'f'],
    ['Kuba', 'Kuby', 'Kubie', 'Kubę', 'Kubą', 'm'],
    ['Antek', 'Antka', 'Antkowi', 'Antka', 'Antkiem', 'm'],
    ['Staś', 'Stasia', 'Stasiowi', 'Stasia', 'Stasiem', 'm'],
    ['Franek', 'Franka', 'Frankowi', 'Franka', 'Frankiem', 'm'],
    ['Tomek', 'Tomka', 'Tomkowi', 'Tomka', 'Tomkiem', 'm'],
    ['Jaś', 'Jasia', 'Jasiowi', 'Jasia', 'Jasiem', 'm'],
    ['Olek', 'Olka', 'Olkowi', 'Olka', 'Olkiem', 'm'],
    ['Wojtek', 'Wojtka', 'Wojtkowi', 'Wojtka', 'Wojtkiem', 'm'],
    ['Michał', 'Michała', 'Michałowi', 'Michała', 'Michałem', 'm'],
    ['Filip', 'Filipa', 'Filipowi', 'Filipa', 'Filipem', 'm'],
    ['Igor', 'Igora', 'Igorowi', 'Igora', 'Igorem', 'm']
  ];

  // ------------------------------------------------------------------ szablony

  var S = [], nr = { dodawanie: 0, odejmowanie: 0, mnozenie: 0, dzielenie: 0 };
  var PRZEDROSTEK = { dodawanie: 'd', odejmowanie: 'o', mnozenie: 'x', dzielenie: 'p' };
  function z(dz, m, k, t, opcje) {
    var sz = { id: PRZEDROSTEK[dz] + ('00' + (++nr[dz])).slice(-3), dz: dz, m: m, k: k, t: t };
    if (opcje) for (var p in opcje) sz[p] = opcje[p];
    S.push(sz);
  }
  function D(m, k, t, o) { z('dodawanie', m, k, t, o); }
  function O(m, k, t, o) { z('odejmowanie', m, k, t, o); }
  function X(m, k, t, o) { z('mnozenie', m, k, t, o); }
  function P(m, k, t, o) { z('dzielenie', m, k, t, o); }

  // ================================================================== DODAWANIE

  // --- szkoła
  D('razem', 'szkoła', '{imie} ma w piórniku {a:@:b}. W plecaku ma jeszcze {b:@:b}. Ile {@:5} ma {imie} razem?',
    { o: ['kredka', 'flamaster', 'olowek', 'gumka'], w: [2, 40] });
  D('dolozyc', 'szkoła', 'W klasie {a|jest|są|jest} {a:lawka:m}. Pan woźny przyniósł jeszcze {b:lawka:b}. Ile ławek jest teraz w klasie?',
    { a: [4, 20], b: [1, 6] });
  D('razem', 'szkoła', 'W poniedziałek {imie} {r:przeczytał|przeczytała} {a:strona:b}, a we wtorek {b:strona:b}. Ile stron {r:przeczytał|przeczytała} razem?',
    { a: [2, 50], b: [2, 50] });
  D('dolozyc', 'szkoła', 'Na półce {a|stoi|stoją|stoi} {a:ksiazka:m}. Pani bibliotekarka postawiła obok jeszcze {b:ksiazka:b}. Ile książek stoi teraz na półce?');
  D('razem', 'szkoła', '{imie} {r:dostał|dostała} od pani {a:naklejka:b} za czytanie i {b:naklejka:b} za liczenie. Ile naklejek {r:dostał|dostała} razem?',
    { w: [2, 30] });
  D('razem', 'szkoła', '{imie} {r:wyciął|wycięła} z papieru {a:@:b}, a {imie2} {r2:wyciął|wycięła} {b:@:b}. Ile {@:5} {rr:wycięli|wycięły} razem?',
    { o: ['gwiazdka', 'serduszko', 'kwiatek', 'listek'], w: [2, 40] });
  D('dolozyc', 'szkoła', 'W szatni {a|wisi|wiszą|wisi} {a:kurtka:m}. Dzieci powiesiły jeszcze {b:kurtka:b}. Ile kurtek wisi teraz w szatni?',
    { a: [2, 30] });
  D('razem', 'szkoła', '{imie} ma {a:zeszyt:b} w kratkę i {b:zeszyt:b} w linie. Ile zeszytów ma {imie}?',
    { w: [2, 12] });
  D('razem', 'szkoła', 'Na lekcji {imie} {r:rozwiązał|rozwiązała} {a:zadanie:b}, a w domu {b:zadanie:b}. Ile zadań {r:rozwiązał|rozwiązała} razem?',
    { w: [2, 20] });
  D('wiecej', 'szkoła', '{imie} ma {a:naklejka:b}. {imie2} ma o {b:naklejka:b} więcej. Ile naklejek ma {imie2}?');
  D('wiecej', 'szkoła', 'W klasie 2a {a|jest|są|jest} {a:osoba:m}. W klasie 2b jest o {b:osoba:b} więcej. Ile osób jest w klasie 2b?',
    { a: [15, 28], b: [1, 5] });
  D('razem', 'szkoła', 'W pierwszym wagonie pociągu {a|jedzie|jadą|jedzie} {a:osoba:m}, a w drugim {b:osoba:m}. Ile osób jedzie w obu wagonach?',
    { a: [2, 60] });
  D('dolozyc', 'szkoła', 'W autobusie {a|jechała|jechały|jechało} {a:osoba:m}. Na przystanku {b|wsiadła|wsiadły|wsiadło} {b:osoba:m}. Ile osób jedzie teraz autobusem?',
    { a: [2, 60] });
  D('razem', 'szkoła', '{imie} {r:narysował|narysowała} {a:@:b}, a potem jeszcze {b:@:b}. Ile {@:5} {r:narysował|narysowała}?',
    { o: ['domek', 'kotek', 'slonce', 'drzewko'], w: [2, 20] });
  D('dolozyc', 'szkoła', 'W pudełku {a|leży|leżą|leży} {a:kredka:m}. Pani dołożyła jeszcze {b:kredka:b}. Ile kredek leży teraz w pudełku?',
    { w: [3, 60] });
  D('razem', 'szkoła', 'W szkolnej bibliotece {imie} {r:wypożyczył|wypożyczyła} w zeszłym miesiącu {a:ksiazka:b}, a w tym miesiącu {b:ksiazka:b}. Ile książek {r:wypożyczył|wypożyczyła}?',
    { w: [2, 12] });

  // --- zabawa
  D('dolozyc', 'zabawa', '{imie} {r:ułożył|ułożyła} wieżę z {a:klocek:d}. Potem {r:dołożył|dołożyła} jeszcze {b:klocek:b}. Z ilu klocków jest teraz wieża?',
    { w: [3, 40] });
  D('dolozyc', 'zabawa', '{imie} ma w woreczku {a:kulka:b}. {r:Wygrał|Wygrała} jeszcze {b:kulka:b}. Ile kulek ma teraz {imie}?');
  D('razem', 'zabawa', 'W grze {imie} {r:zdobył|zdobyła} w pierwszej rundzie {a:punkt:b}, a w drugiej {b:punkt:b}. Ile punktów {r:zdobył|zdobyła} razem?');
  D('dolozyc', 'zabawa', 'Na urodzinach {imie:d} {a|był|były|było} {a:balon:m}. Tata napompował jeszcze {b:balon:b}. Ile balonów było na urodzinach?',
    { w: [3, 40] });
  D('razem', 'zabawa', 'Na placu zabaw {imie} {r:zjechał|zjechała} ze zjeżdżalni {a:raz:b} przed obiadem i {b:raz:b} po obiedzie. Ile razy {r:zjechał|zjechała} razem?',
    { w: [2, 30] });
  D('razem', 'zabawa', '{imie} {r:skakał|skakała} na skakance. Za pierwszym razem {r:przeskoczył|przeskoczyła} {a:raz:b}, a za drugim {b:raz:b}. Ile razy {r:przeskoczył|przeskoczyła} razem?');
  D('dolozyc', 'zabawa', 'W pudełku z zabawkami {a|jest|są|jest} {a:samochodzik:m}. {imie} {r:dostał|dostała} na urodziny jeszcze {b:samochodzik:b}. Ile samochodzików jest teraz w pudełku?',
    { w: [3, 30] });
  D('wiecej', 'zabawa', 'W pierwszej grze {imie} {r:zdobył|zdobyła} {a:punkt:b}. W drugiej {r:zdobył|zdobyła} o {b:punkt:b} więcej. Ile punktów {r:zdobył|zdobyła} w drugiej grze?');
  D('razem', 'zabawa', '{imie} {r:ulepił|ulepiła} {a:sniezka:b}, a {imie2} {r2:ulepił|ulepiła} {b:sniezka:b}. Ile śnieżek {rr:ulepili|ulepiły} razem?');
  D('dolozyc', 'zabawa', 'Na choince {a|wisi|wiszą|wisi} {a:bombka:m}. {imie} {r:powiesił|powiesiła} jeszcze {b:bombka:b}. Ile bombek wisi teraz na choince?');
  D('razem', 'zabawa', 'Puzzle {imie:d} mają {a:element:b}, a puzzle {imie2:d} {b:element:b}. Ile elementów mają oba pudełka puzzli razem?',
    { a: [10, 60], b: [10, 60] });
  D('razem', 'zabawa', 'W pierwszej połowie meczu {imie} {r:obronił|obroniła} bramkę {a:raz:b}, a w drugiej {b:raz:b}. Ile razy {r:obronił|obroniła} bramkę?',
    { w: [2, 15] });

  // --- sport
  D('razem', 'sport', 'Drużyna {imie:d} strzeliła w pierwszej połowie {a:gol:b}, a w drugiej {b:gol:b}. Ile goli strzeliła drużyna?',
    { w: [2, 10] });
  D('razem', 'sport', '{imie} {r:trafił|trafiła} do kosza {a:raz:b} przed przerwą i {b:raz:b} po przerwie. Ile razy {r:trafił|trafiła} do kosza?',
    { w: [2, 30] });
  D('razem', 'sport', 'Na basenie {imie} {r:przepłynął|przepłynęła} {a:m:b}, a potem jeszcze {b:m:b}. Ile metrów {r:przepłynął|przepłynęła} razem?',
    { krok: 5 });
  D('razem', 'sport', '{imie} {r:przebiegł|przebiegła} {a:m:b}, a potem jeszcze {b:m:b}. Ile metrów {r:przebiegł|przebiegła} razem?',
    { krok: 10 });
  D('wiecej', 'sport', 'Na zawodach {imie} {r:skoczył|skoczyła} w dal {a:cm:b}. {imie2} {r2:skoczył|skoczyła} o {b:cm:b} dalej. Ile centymetrów {r2:skoczył|skoczyła} {imie2}?',
    { a: [60, 95], b: [2, 30] });

  // --- zwierzęta
  D('dolozyc', 'zwierzęta', 'Na łące {a|pasie się|pasą się|pasie się} {a:krowa:m}. {b|Przyszła|Przyszły|Przyszło} jeszcze {b:krowa:m}. Ile krów pasie się teraz na łące?',
    { w: [3, 40] });
  D('dolozyc', 'zwierzęta', 'Na drzewie {a|siedzi|siedzą|siedzi} {a:wrobel:m}. {b|Przyleciał|Przyleciały|Przyleciało} jeszcze {b:wrobel:m}. Ile wróbli siedzi teraz na drzewie?',
    { w: [3, 40] });
  D('dolozyc', 'zwierzęta', 'W akwarium {a|pływa|pływają|pływa} {a:rybka:m}. Tata wpuścił do akwarium jeszcze {b:rybka:b}. Ile rybek pływa teraz w akwarium?',
    { w: [3, 30] });
  D('dolozyc', 'zwierzęta', 'W kurniku {a|jest|są|jest} {a:kura:m}. Z jajek {b|wykluło się|wykluły się|wykluło się} {b:kurcze:m}. Ile ptaków jest teraz w kurniku?',
    { w: [3, 40] });
  D('razem', 'zwierzęta', 'Pies Burek zakopał w ogrodzie {a:kosc:b}, a pies Azor {b:kosc:b}. Ile kości zakopały oba psy?',
    { w: [2, 20] });
  D('razem', 'zwierzęta', 'Wiewiórka schowała na zimę {a:orzech:b} w dziupli i {b:orzech:b} pod korzeniem. Ile orzechów schowała wiewiórka?');
  D('dolozyc', 'zwierzęta', 'Na stawie {a|pływa|pływają|pływa} {a:kaczka:m}. {b|Przypłynęła|Przypłynęły|Przypłynęło} jeszcze {b:kaczka:m}. Ile kaczek pływa teraz na stawie?',
    { w: [3, 40] });
  D('razem', 'zwierzęta', 'Rano do ula {a|wleciała|wleciały|wleciało} {a:pszczola:m}, a po południu {b|wleciała|wleciały|wleciało} {b:pszczola:m}. Ile pszczół wleciało do ula?');
  D('razem', 'zwierzęta', 'W stajni {a|stoi|stoją|stoi} {a:kon:m}, a na pastwisku {b|biega|biegają|biega} {b:kon:m}. Ile koni ma gospodarz?',
    { w: [2, 20] });
  D('razem', 'zwierzęta', 'W zoo w jednym wybiegu {a|mieszka|mieszkają|mieszka} {a:malpka:m}, a w drugim {b:malpka:m}. Ile małpek mieszka w obu wybiegach?',
    { w: [2, 30] });
  D('wiecej', 'zwierzęta', 'Pierwsza kura zniosła w tym miesiącu {a:jajko:b}, a druga o {b:jajko:b} więcej. Ile jajek zniosła druga kura?',
    { a: [5, 30], b: [1, 10] });
  D('dolozyc', 'zwierzęta', 'Na karmniku {a|siedzi|siedzą|siedzi} {a:sikorka:m}. {b|Przyleciała|Przyleciały|Przyleciało} jeszcze {b:sikorka:m}. Ile sikorek jest teraz na karmniku?',
    { w: [3, 20] });
  D('razem', 'zwierzęta', 'Na łące {a|siedzi|siedzą|siedzi} {a:motyl:m} na stokrotkach i {b:motyl:m} na makach. Ile motyli siedzi na kwiatach?',
    { w: [2, 30] });
  D('wiecej', 'zwierzęta', 'Kot waży {a:kg:b}. Pies waży o {b:kg:b} więcej. Ile kilogramów waży pies?',
    { a: [2, 8], b: [1, 30] });

  // --- przyroda
  D('razem', 'przyroda', 'Na jednym krzaku {a|rośnie|rosną|rośnie} {a:roza:m}, a na drugim {b:roza:m}. Ile róż rośnie na obu krzakach?',
    { w: [2, 40] });
  D('razem', 'przyroda', '{imie} {r:posadził|posadziła} w ogródku {a:@:b}, a tata {b:@:b}. Ile {@:5} posadzili razem?',
    { o: ['tulipan', 'slonecznik', 'truskawka'], w: [2, 40] });
  D('razem', 'przyroda', 'Na jabłoni {a|wisi|wiszą|wisi} {a:jablko:m}, a na gruszy {b:gruszka:m}. Ile owoców wisi na obu drzewach?');
  D('razem', 'przyroda', 'W lesie {imie} {r:znalazł|znalazła} rano {a:grzyb:b}, a po południu {b:grzyb:b}. Ile grzybów {r:znalazł|znalazła}?',
    { w: [2, 40] });
  D('dolozyc', 'przyroda', 'Na łące {imie} {r:zerwał|zerwała} {a:@:b}. Potem {r:zerwał|zerwała} jeszcze {b:@:b}. Ile {@:5} ma w bukiecie?',
    { o: ['stokrotka', 'mlecz', 'chaber', 'mak'], w: [3, 30] });
  D('razem', 'przyroda', '{imie} {r:zebrał|zebrała} {a:@:b}, a {imie2} {r2:zebrał|zebrała} {b:@:b}. Ile {@:5} {rr:zebrali|zebrały} razem?',
    { o: ['kasztan', 'zoladz', 'szyszka', 'muszelka', 'kamyk'] });
  D('razem', 'przyroda', 'W poniedziałek padało przez {a:godzina:b}, a we wtorek przez {b:godzina:b}. Ile godzin padało w te dwa dni?',
    { w: [2, 24] });
  D('razem', 'przyroda', 'Rano z drzewa {a|spadł|spadły|spadło} {a:lisc:m}, a po południu {b|spadł|spadły|spadło} {b:lisc:m}. Ile liści spadło z drzewa?');
  D('wiecej', 'przyroda', 'Na pierwszej grządce {a|rośnie|rosną|rośnie} {a:marchewka:m}. Na drugiej rośnie o {b:marchewka:b} więcej. Ile marchewek rośnie na drugiej grządce?');
  D('razem', 'przyroda', 'Słonecznik urósł w czerwcu o {a:cm:b}, a w lipcu o {b:cm:b}. O ile centymetrów urósł słonecznik w tych dwóch miesiącach?',
    { a: [5, 60], b: [5, 60] });
  D('razem', 'przyroda', 'W sadzie {a|rośnie|rosną|rośnie} {a:jablon:m} i {b:grusza:m}. Ile drzew rośnie w sadzie?',
    { w: [3, 60] });
  D('razem', 'przyroda', 'Na krzaku {a|dojrzewa|dojrzewają|dojrzewa} {a:malina:m}, a na drugim krzaku {b:malina:m}. Ile malin dojrzewa na obu krzakach?');

  // --- dom i kuchnia
  D('razem', 'dom', 'Mama upiekła {a:@:b}, a babcia {b:@:b}. Ile {@:5} upiekły razem?',
    { o: ['babeczka', 'pierniczek', 'rogalik', 'nalesnik'], w: [2, 50] });
  D('dolozyc', 'dom', 'W koszyku {a|jest|są|jest} {a:@:m}. {imie} {r:dołożył|dołożyła} jeszcze {b:@:b}. Ile {@:5} jest teraz w koszyku?',
    { o: ['jablko', 'sliwka', 'gruszka', 'mandarynka', 'ziemniak'], w: [3, 40] });
  D('dolozyc', 'dom', 'Na stole {a|stoi|stoją|stoi} {a:talerz:m}. Tata postawił jeszcze {b:talerz:b}. Ile talerzy stoi teraz na stole?',
    { w: [3, 20] });
  D('dolozyc', 'dom', 'W lodówce {a|jest|są|jest} {a:jajko:m}. Mama kupiła jeszcze {b:jajko:b}. Ile jajek jest teraz w lodówce?',
    { w: [3, 40] });
  D('razem', 'dom', 'Na sznurku wiszą białe i kolorowe skarpetki. Białych skarpetek jest {a}, a kolorowych {b}. Ile skarpetek wisi na sznurku?',
    { a: [5, 30], w: [6, 40] });

  // --- pieniądze
  D('dolozyc', 'pieniądze', '{imie} ma w skarbonce {a:zl:b}. Babcia dała {imie:c} jeszcze {b:zl:b}. Ile złotych ma teraz {imie}?');
  D('razem', 'pieniądze', 'Zeszyt kosztuje {a:zl:b}, a piórnik {b:zl:b}. Ile złotych trzeba zapłacić za zeszyt i piórnik?',
    { a: [2, 9], b: [5, 40] });
  D('razem', 'pieniądze', 'Lizak kosztuje {a:gr:b}, a guma do żucia {b:gr:b}. Ile groszy kosztują razem?',
    { krok: 5, a: [20, 80], b: [10, 80] });
  D('razem', 'pieniądze', 'Tata zapłacił za chleb {a:zl:b}, a za masło {b:zl:b}. Ile złotych zapłacił razem?',
    { a: [3, 9], b: [4, 12] });
  D('dolozyc', 'pieniądze', 'W portfelu {imie:d} {a|jest|są|jest} {a:zl:m}. {imie} {r:znalazł|znalazła} w kieszeni jeszcze {b:zl:b}. Ile złotych ma teraz {imie}?');
  D('razem', 'pieniądze', 'Za bilet do kina {imie} {r:zapłacił|zapłaciła} {a:zl:b}, a za popcorn {b:zl:b}. Ile złotych {r:wydał|wydała} razem?',
    { a: [10, 25], b: [5, 20] });
  D('wiecej', 'pieniądze', 'Skakanka kosztuje {a:zl:b}. Piłka jest droższa o {b:zl:b}. Ile kosztuje piłka?',
    { a: [5, 20], b: [2, 30] });
  D('wiecej', 'pieniądze', '{imie} {r:uzbierał|uzbierała} {a:zl:b}. {imie2} {r2:uzbierał|uzbierała} o {b:zl:b} więcej. Ile złotych {r2:uzbierał|uzbierała} {imie2}?');
  D('razem', 'pieniądze', '{imie} {r:kupił|kupiła} bułkę za {a:gr:b} i jogurt za {b:gr:b}. Ile groszy {r:wydał|wydała}?',
    { krok: 10, a: [30, 70], b: [20, 60] });
  D('razem', 'pieniądze', 'Mama kupiła kredki za {a:zl:b} i blok rysunkowy za {b:zl:b}. Ile złotych zapłaciła mama?',
    { a: [5, 20], b: [2, 10] });
  D('dolozyc', 'pieniądze', 'W słoiku na drobne {a|jest|są|jest} {a:gr:m}. {imie} {r:wrzucił|wrzuciła} jeszcze {b:gr:b}. Ile groszy jest teraz w słoiku?',
    { a: [10, 90], b: [1, 50] });

  // --- zegar
  D('razem', 'zegar', '{imie} {r:czytał|czytała} książkę {a:minuta:b}, a potem {r:rysował|rysowała} {b:minuta:b}. Ile minut trwało czytanie i rysowanie?',
    { w: [10, 60], a: [5, 50], b: [5, 50] });
  D('razem', 'zegar', 'Rano {imie} {r:ćwiczył|ćwiczyła} {a:minuta:b}, a wieczorem {b:minuta:b}. Ile minut {r:ćwiczył|ćwiczyła} tego dnia?',
    { w: [5, 60], a: [2, 40], b: [2, 40] });
  D('dolozyc', 'zegar', '{imie} {r:zaczął|zaczęła} odrabiać lekcje o godzinie {a}. {r:Odrabiał|Odrabiała} je przez {b:godzina:b}. O której godzinie {r:skończył|skończyła}?',
    { a: [13, 17], b: [1, 3], w: [14, 20] });
  D('dolozyc', 'zegar', 'Pociąg wyjechał o godzinie {a} i jechał {b:godzina:b}. O której godzinie dojechał na miejsce?',
    { a: [5, 18], b: [1, 6], w: [6, 23] });
  D('razem', 'zegar', 'Mama gotowała zupę {a:minuta:b}, a potem piekła ciasto {b:minuta:b}. Ile minut była w kuchni?',
    { a: [10, 30], b: [20, 50], w: [30, 60], krok: 5 });
  D('wiecej', 'zegar', 'Wczoraj {imie} {r:czytał|czytała} {a:minuta:b}. Dziś {r:czytał|czytała} o {b:minuta:b} dłużej. Ile minut {r:czytał|czytała} dziś?',
    { a: [5, 40], b: [2, 20], w: [7, 60] });
  D('dolozyc', 'zegar', 'Wycieczka zaczęła się o godzinie {a}. Trwała {b:godzina:b}. O której godzinie się skończyła?',
    { a: [7, 12], b: [2, 8], w: [9, 20] });
  D('razem', 'zegar', 'Bajka trwała {a:minuta:b}, a po niej była druga bajka, która trwała {b:minuta:b}. Ile minut trwały obie bajki?',
    { a: [5, 30], b: [5, 30] });

  // --- kalendarz
  D('razem', 'kalendarz', '{imie} {r:był|była} u babci {a:dzien:b} w lipcu i {b:dzien:b} w sierpniu. Ile dni {r:był|była} u babci?',
    { w: [2, 31] });
  D('wiecej', 'kalendarz', '{imie} ma {a:rok:b}. {r:Jego|Jej} brat jest o {b:rok:b} starszy. Ile lat ma brat?',
    { a: [5, 10], b: [1, 10] });
  D('wiecej', 'kalendarz', 'Mama ma {a:rok:b}. Tata jest od niej starszy o {b:rok:b}. Ile lat ma tata?',
    { a: [25, 45], b: [1, 8] });
  D('razem', 'kalendarz', 'Wakacje u dziadków trwały {a:tydzien:b}, a nad morzem {b:tydzien:b}. Ile tygodni trwały oba wyjazdy?',
    { w: [2, 9] });
  D('razem', 'kalendarz', 'W marcu {imie} {r:przeczytał|przeczytała} {a:ksiazka:b}, a w kwietniu {b:ksiazka:b}. Ile książek {r:przeczytał|przeczytała} w tych dwóch miesiącach?',
    { w: [2, 10] });
  D('wiecej', 'kalendarz', 'Do urodzin {imie:d} {a|został|zostały|zostało} {a:tydzien:m}. Święta są o {b:tydzien:b} później niż urodziny. Ile tygodni zostało do świąt?',
    { a: [2, 20], b: [1, 10] });
  D('wiecej', 'kalendarz', 'Kuzyn {imie:d} ma {a:rok:b}. Jego ciocia jest od niego starsza o {b:rok:b}. Ile lat ma ciocia?',
    { a: [5, 12], b: [15, 30] });

  // --- długość
  D('razem', 'długość', '{imie} {r:ułożył|ułożyła} w rzędzie dwa patyczki. Jeden ma {a:cm:b}, a drugi {b:cm:b}. Ile centymetrów ma cały rząd?',
    { a: [2, 20], b: [2, 20] });
  D('dolozyc', 'długość', '{imie} {r:narysował|narysowała} odcinek długości {a:cm:d}. Potem {r:przedłużył|przedłużyła} go o {b:cm:b}. Ile centymetrów ma teraz odcinek?',
    { a: [2, 15], b: [1, 10] });
  D('razem', 'długość', 'Ślimak przeszedł rano {a:cm:b}, a wieczorem {b:cm:b}. Ile centymetrów przeszedł ślimak?');
  D('razem', 'długość', 'Płot ma {a:m:b} z jednej strony ogrodu i {b:m:b} z drugiej. Ile metrów ma cały płot?');
  D('wiecej', 'długość', 'Niebieska wstążka ma {a:cm:b}. Czerwona jest o {b:cm:b} dłuższa. Ile centymetrów ma czerwona wstążka?');
  D('razem', 'długość', 'Mama zszyła dwa kawałki materiału. Jeden ma {a:cm:b}, a drugi {b:cm:b}. Ile centymetrów mają razem?');
  D('wiecej', 'długość', 'Ołówek ma {a:cm:b}. Linijka jest o {b:cm:b} dłuższa od ołówka. Ile centymetrów ma linijka?',
    { a: [5, 15], b: [2, 15], w: [10, 30] });

  // --- waga
  D('razem', 'waga', 'Arbuz waży {a:kg:b}, a melon {b:kg:b}. Ile kilogramów ważą razem?',
    { a: [2, 10], b: [1, 4] });
  D('razem', 'waga', 'Pies Burek waży {a:kg:b}, a kot Mruczek {b:kg:b}. Ile kilogramów ważą razem?',
    { a: [5, 40], b: [2, 8] });
  D('razem', 'waga', 'Mama kupiła {a:kg:b} ziemniaków i {b:kg:b} jabłek. Ile kilogramów zakupów niesie mama?',
    { a: [1, 10], b: [1, 5] });
  D('dolozyc', 'waga', 'Pusty plecak {imie:d} waży {a:kg:b}. {imie} {r:włożył|włożyła} do niego książki, które ważą {b:kg:b}. Ile kilogramów waży teraz plecak?',
    { a: [1, 3], b: [1, 4] });
  D('razem', 'waga', 'Babcia zebrała {a:kg:b} malin, a dziadek {b:kg:b}. Ile kilogramów malin zebrali razem?',
    { a: [1, 9], b: [1, 9] });
  D('wiecej', 'waga', 'Mała dynia waży {a:kg:b}. Duża dynia jest o {b:kg:b} cięższa. Ile kilogramów waży duża dynia?',
    { a: [2, 10], b: [2, 20] });

  // --- pojemność
  D('dolozyc', 'pojemność', 'W wiadrze {a|jest|są|jest} {a:l:m} wody. {imie} {r:dolał|dolała} jeszcze {b:l:b}. Ile litrów wody jest teraz w wiadrze?',
    { w: [2, 12] });
  D('dolozyc', 'pojemność', 'Do akwarium wlano {a:l:b} wody, a potem jeszcze {b:l:b}. Ile litrów wody jest w akwarium?',
    { a: [10, 80] });
  D('razem', 'pojemność', 'Mama zrobiła {a:l:b} kompotu, a babcia {b:l:b}. Ile litrów kompotu jest razem?',
    { w: [2, 10] });
  D('dolozyc', 'pojemność', 'W beczce {a|był|były|było} {a:l:m} wody. Po deszczu {b|przybył|przybyły|przybyło} jeszcze {b:l:m}. Ile litrów wody jest teraz w beczce?',
    { a: [10, 90] });
  D('wiecej', 'pojemność', 'Do małej konewki {a|wchodzi|wchodzą|wchodzi} {a:l:m} wody. Do dużej wchodzi o {b:l:b} więcej. Ile litrów wody wchodzi do dużej konewki?',
    { a: [1, 5], b: [1, 6] });
  D('razem', 'pojemność', 'Rano krowa dała {a:l:b} mleka, a wieczorem {b:l:b}. Ile litrów mleka dała krowa tego dnia?',
    { a: [3, 15], b: [3, 15] });

  // ================================================================== ODEJMOWANIE

  // --- ubyło
  O('ubylo', 'szkoła', '{imie} {r:miał|miała} {a:@:b}. {r:Dał|Dała} koleżance {b:@:b}. Ile {@:5} {r:mu|jej} zostało?',
    { o: ['kredka', 'naklejka', 'cukierek', 'kulka'] });
  O('ubylo', 'zwierzęta', 'Na drzewie {a|siedzi|siedzą|siedzi} {a:wrobel:m}. {b|Odleciał|Odleciały|Odleciało} {b:wrobel:m}. Ile wróbli zostało na drzewie?');
  O('ubylo', 'dom', 'W koszyku {a|jest|są|jest} {a:@:m}. {imie} {r:zjadł|zjadła} {b:@:b}. Ile {@:5} zostało w koszyku?',
    { o: ['jablko', 'sliwka', 'mandarynka', 'gruszka'], a: [3, 40], b: [1, 6] });
  O('ubylo', 'zwierzęta', 'W akwarium {a|pływa|pływają|pływa} {a:rybka:m}. Tata przełożył {b:rybka:b} do drugiego akwarium. Ile rybek zostało w pierwszym akwarium?',
    { a: [3, 30] });
  O('ubylo', 'zabawa', 'Na parkingu {a|stoi|stoją|stoi} {a:samochod:m}. {b|Odjechał|Odjechały|Odjechało} {b:samochod:m}. Ile samochodów zostało na parkingu?');
  O('ubylo', 'dom', 'W pudełku {a|jest|są|jest} {a:czekoladka:m}. Goście zjedli {b:czekoladka:b}. Ile czekoladek zostało w pudełku?',
    { a: [4, 40] });
  O('ubylo', 'pieniądze', '{imie} {r:miał|miała} {a:zl:b}. {r:Kupił|Kupiła} książkę za {b:zl:b}. Ile złotych {r:mu|jej} zostało?',
    { b: [5, 40] });
  O('ubylo', 'pieniądze', 'Mama miała w portfelu {a:zl:b}. Zapłaciła za zakupy {b:zl:b}. Ile złotych zostało mamie?',
    { a: [20, 100] });
  O('ubylo', 'pieniądze', '{imie} {r:miał|miała} {a:gr:b}. {r:Kupił|Kupiła} lizaka za {b:gr:b}. Ile groszy {r:mu|jej} zostało?',
    { a: [20, 100], b: [10, 60] });
  O('ubylo', 'pieniądze', 'Babcia dała {imie:c} {a:zl:b}. {imie} {r:wydał|wydała} {b:zl:b} na lody. Ile złotych {r:mu|jej} zostało?',
    { b: [3, 12] });
  O('ubylo', 'szkoła', 'Książka ma {a:strona:b}. {imie} {r:przeczytał|przeczytała} już {b:strona:b}. Ile stron zostało {r:mu|jej} do przeczytania?',
    { a: [10, 100] });
  O('ubylo', 'szkoła', 'W klasie {a|stoi|stoją|stoi} {a:krzeslo:m}. Woźny zabrał {b:krzeslo:b} do innej sali. Ile krzeseł zostało w klasie?',
    { a: [10, 30], b: [1, 9] });
  O('ubylo', 'szkoła', 'W pudełku {a|leży|leżą|leży} {a:kredka:m}. Dzieci wzięły {b:kredka:b}. Ile kredek zostało w pudełku?');
  O('ubylo', 'szkoła', 'Pani kupiła {a:zeszyt:b}. Rozdała dzieciom {b:zeszyt:b}. Ile zeszytów zostało pani?');
  O('ubylo', 'zabawa', '{imie} {r:miał|miała} {a:balon:b}. {b|Pękł|Pękły|Pękło} {b:balon:m}. Ile balonów {r:mu|jej} zostało?',
    { a: [3, 20], b: [1, 9] });
  O('ubylo', 'zabawa', 'W grze {imie} {r:miał|miała} {a:punkt:b}. {r:Stracił|Straciła} {b:punkt:b}. Ile punktów ma teraz {imie}?');
  O('ubylo', 'zabawa', '{imie} {r:zbudował|zbudowała} wieżę z {a:klocek:d}. {b|Spadł|Spadły|Spadło} {b:klocek:m}. Z ilu klocków jest teraz wieża?',
    { a: [4, 40] });
  O('ubylo', 'przyroda', 'Na krzaku {a|rośnie|rosną|rośnie} {a:malina:m}. {imie} {r:zerwał|zerwała} {b:malina:b}. Ile malin zostało na krzaku?');
  O('ubylo', 'przyroda', 'Na łące {a|rośnie|rosną|rośnie} {a:mak:m}. Dzieci zerwały {b:mak:b}. Ile maków zostało na łące?');
  O('ubylo', 'przyroda', 'Na drzewie {a|wisi|wiszą|wisi} {a:lisc:m}. Wiatr strącił {b:lisc:b}. Ile liści zostało na drzewie?');
  O('ubylo', 'zwierzęta', 'Na stawie {a|pływa|pływają|pływa} {a:kaczka:m}. {b|Odpłynęła|Odpłynęły|Odpłynęło} {b:kaczka:m}. Ile kaczek zostało na stawie?');
  O('ubylo', 'zwierzęta', 'Wiewiórka miała w dziupli {a:orzech:b}. Zjadła {b:orzech:b}. Ile orzechów jej zostało?');
  O('ubylo', 'zwierzęta', 'W stadzie {a|jest|są|jest} {a:owca:m}. {b|Uciekła|Uciekły|Uciekło} {b:owca:m}. Ile owiec zostało w stadzie?');
  O('ubylo', 'dom', 'Mama upiekła {a:pierniczek:b}. Dzieci zjadły {b:pierniczek:b}. Ile pierniczków zostało?');
  O('ubylo', 'dom', 'W lodówce {a|jest|są|jest} {a:jajko:m}. Tata zużył {b:jajko:b} do jajecznicy. Ile jajek zostało w lodówce?',
    { a: [3, 30], b: [1, 6] });
  O('ubylo', 'pojemność', 'W garnku {a|jest|są|jest} {a:l:m} zupy. Rodzina zjadła {b:l:b} zupy. Ile litrów zupy zostało w garnku?',
    { a: [2, 10] });
  O('ubylo', 'pojemność', 'W wiadrze {a|jest|są|jest} {a:l:m} wody. {imie} {r:podlał|podlała} kwiaty i {r:zużył|zużyła} {b:l:b}. Ile litrów wody zostało w wiadrze?',
    { a: [2, 15] });
  O('ubylo', 'pojemność', 'W beczce {a|jest|są|jest} {a:l:m} wody. Dziadek nabrał {b:l:b} do podlewania. Ile litrów wody zostało w beczce?',
    { a: [10, 100] });
  O('ubylo', 'pojemność', 'W dzbanku {a|jest|są|jest} {a:l:m} soku. Rodzina wypiła {b:l:b}. Ile litrów soku zostało w dzbanku?',
    { a: [2, 5] });
  O('ubylo', 'waga', 'Worek ziemniaków waży {a:kg:b}. Mama wzięła {b:kg:b} na obiad. Ile kilogramów ziemniaków zostało w worku?',
    { a: [5, 30], b: [1, 5] });
  O('ubylo', 'waga', 'Babcia miała {a:kg:b} mąki. Na ciasto zużyła {b:kg:b}. Ile kilogramów mąki jej zostało?',
    { a: [2, 10] });
  O('ubylo', 'długość', 'Wstążka ma {a:cm:b}. {imie} {r:odciął|odcięła} {b:cm:b}. Ile centymetrów wstążki zostało?');
  O('ubylo', 'długość', 'Sznurek ma {a:m:b}. Tata uciął {b:m:b}. Ile metrów sznurka zostało?',
    { a: [2, 20] });
  O('ubylo', 'przyroda', 'W ogrodzie {a|rośnie|rosną|rośnie} {a:tulipan:m}. {imie} {r:zerwał|zerwała} {b:tulipan:b} dla mamy. Ile tulipanów zostało w ogrodzie?');
  O('ubylo', 'szkoła', 'W pociągu {a|jedzie|jadą|jedzie} {a:osoba:m}. Na stacji {b|wysiadła|wysiadły|wysiadło} {b:osoba:m}. Ile osób jedzie dalej?');
  O('ubylo', 'dom', 'Na sznurku {a|wisi|wiszą|wisi} {a:skarpetka:m}. Mama zdjęła {b:skarpetka:b}. Ile skarpetek wisi jeszcze na sznurku?',
    { a: [3, 30] });
  O('ubylo', 'dom', 'Na talerzu {a|leży|leżą|leży} {a:nalesnik:m}. {imie} {r:zjadł|zjadła} {b:nalesnik:b}. Ile naleśników zostało na talerzu?',
    { a: [3, 15], b: [1, 4] });
  O('ubylo', 'zabawa', 'W sklepie {a|jest|są|jest} {a:rower:m}. Sprzedano {b:rower:b}. Ile rowerów zostało w sklepie?');
  O('ubylo', 'szkoła', 'Pani przygotowała {a:dyplom:b}. Rozdała już {b:dyplom:b}. Ile dyplomów zostało?');
  O('ubylo', 'zwierzęta', 'Na łące {a|pasie się|pasą się|pasie się} {a:krowa:m}. Do obory {b|poszła|poszły|poszło} {b:krowa:m}. Ile krów zostało na łące?');
  O('ubylo', 'zwierzęta', 'Na kwiatku {a|siedzi|siedzą|siedzi} {a:motyl:m}. {b|Odfrunął|Odfrunęły|Odfrunęło} {b:motyl:m}. Ile motyli zostało na kwiatku?',
    { a: [3, 12] });
  O('ubylo', 'przyroda', 'Na gałęzi {a|wisi|wiszą|wisi} {a:wisnia:m}. Ptaki zjadły {b:wisnia:b}. Ile wiśni zostało na gałęzi?');
  O('ubylo', 'przyroda', '{imie} {r:miał|miała} {a:kasztan:b}. {r:Zgubił|Zgubiła} {b:kasztan:b}. Ile kasztanów {r:mu|jej} zostało?');
  O('ubylo', 'sport', 'Na boisku {a|gra|grają|gra} w piłkę {a:osoba:m}. Do domu {b|poszła|poszły|poszło} {b:osoba:m}. Ile osób gra dalej?',
    { a: [4, 30] });
  O('ubylo', 'pieniądze', 'W skarbonce {a|jest|są|jest} {a:zl:m}. {imie} {r:wyjął|wyjęła} {b:zl:b} na prezent dla mamy. Ile złotych zostało w skarbonce?');
  O('ubylo', 'zabawa', 'W kinie {a|jest|są|jest} {a:miejsce:m}. Sprzedano bilety na {b:miejsce:b}. Ile miejsc jest jeszcze wolnych?',
    { a: [20, 100] });
  O('ubylo', 'zabawa', 'Na urodzinach {a|była|były|było} {a:babeczka:m}. Goście zjedli {b:babeczka:b}. Ile babeczek zostało?',
    { a: [5, 40] });
  O('ubylo', 'zabawa', 'Na choince {a|wisi|wiszą|wisi} {a:bombka:m}. {imie} {r:zdjął|zdjęła} {b:bombka:b}. Ile bombek wisi jeszcze na choince?');

  // --- zegar
  O('brakuje', 'zegar', 'Lekcja trwa 45 minut. {b|Minęła|Minęły|Minęło} już {b:minuta:m}. Ile minut zostało do końca lekcji?',
    { s: { a: 45 } });
  O('ubylo', 'zegar', 'Bajka trwa {a:minuta:b}. {imie} {r:obejrzał|obejrzała} już {b:minuta:b}. Ile minut bajki zostało?',
    { a: [10, 60] });
  O('brakuje', 'zegar', 'Sklep jest otwarty do godziny {a}. Teraz jest godzina {b}. Ile godzin zostało do zamknięcia sklepu?',
    { a: [14, 22], b: [8, 21] });
  O('poczatek', 'zegar', 'Pociąg przyjechał o godzinie {a}. Jechał {b:godzina:b}. O której godzinie wyjechał?',
    { a: [6, 23], b: [1, 5] });
  O('brakuje', 'zegar', 'Godzina ma 60 minut. {imie} {r:ćwiczył|ćwiczyła} na pianinie {b:minuta:b}. Ile minut brakuje do pełnej godziny?',
    { s: { a: 60 } });
  O('mniej', 'zegar', 'Wczoraj {imie} {r:biegał|biegała} {a:minuta:b}. Dziś {r:biegał|biegała} o {b:minuta:b} krócej. Ile minut {r:biegał|biegała} dziś?',
    { a: [10, 60], w: [2, 60] });
  O('porownaj', 'zegar', '{imie} {r:czytał|czytała} {a:minuta:b}, a {imie2} {b:minuta:b}. O ile minut dłużej {r:czytał|czytała} {imie}?',
    { a: [5, 60] });
  O('brakuje', 'zegar', 'Przerwa trwa 10 minut. {b|Minęła|Minęły|Minęło} już {b:minuta:m}. Ile minut zostało do końca przerwy?',
    { s: { a: 10 } });

  // --- kalendarz
  O('brakuje', 'kalendarz', 'Styczeń ma 31 dni. {b|Minął|Minęły|Minęło} już {b:dzien:m}. Ile dni zostało do końca stycznia?',
    { s: { a: 31 } });
  O('brakuje', 'kalendarz', 'Kwiecień ma 30 dni. {b|Minął|Minęły|Minęło} już {b:dzien:m}. Ile dni zostało do końca kwietnia?',
    { s: { a: 30 } });
  O('brakuje', 'kalendarz', 'Luty w tym roku ma 28 dni. {b|Minął|Minęły|Minęło} już {b:dzien:m}. Ile dni zostało do końca lutego?',
    { s: { a: 28 } });
  O('ubylo', 'kalendarz', 'Do urodzin {imie:d} {a|został|zostały|zostało} {a:dzien:m}. Minął tydzień, czyli 7 dni. Ile dni zostało teraz do urodzin?',
    { s: { b: 7 }, a: [8, 40] });
  O('porownaj', 'kalendarz', 'Mama ma {a:rok:b}, a {imie} {b:rok:b}. O ile lat mama jest starsza od {imie:d}?',
    { a: [25, 45], b: [5, 10] });
  O('mniej', 'kalendarz', '{imie} ma {a:rok:b}. {r:Jego|Jej} siostra jest o {b:rok:b} młodsza. Ile lat ma siostra?',
    { a: [6, 10], b: [1, 5], w: [2, 9] });
  O('brakuje', 'kalendarz', 'Rok ma 12 miesięcy. {b|Minął|Minęły|Minęło} już {b:miesiac:m}. Ile miesięcy zostało do końca roku?',
    { s: { a: 12 } });
  O('brakuje', 'kalendarz', 'Tydzień ma 7 dni. {b|Minął|Minęły|Minęło} już {b:dzien:m}. Ile dni zostało do końca tygodnia?',
    { s: { a: 7 } });
  O('porownaj', 'kalendarz', 'Dziadek ma {a:rok:b}, a babcia {b:rok:b}. O ile lat dziadek jest starszy od babci?',
    { a: [60, 80], b: [55, 75] });
  O('ubylo', 'kalendarz', 'Wakacje trwają {a:dzien:b}. {b|Minął|Minęły|Minęło} już {b:dzien:m}. Ile dni wakacji zostało?',
    { a: [60, 65], b: [5, 59] });

  // --- porównywanie
  O('porownaj', 'szkoła', '{imie} ma {a:naklejka:b}, a {imie2} ma {b:naklejka:b}. O ile więcej naklejek ma {imie}?');
  O('porownaj', 'zwierzęta', 'Na jednym drzewie {a|siedzi|siedzą|siedzi} {a:wrobel:m}, a na drugim {b:wrobel:m}. O ile więcej wróbli siedzi na pierwszym drzewie?');
  O('porownaj', 'pieniądze', 'Skakanka kosztuje {b:zl:b}, a piłka {a:zl:b}. O ile złotych piłka jest droższa od skakanki?',
    { a: [6, 40], b: [5, 20] });
  O('porownaj', 'waga', 'Kot waży {b:kg:b}, a pies {a:kg:b}. O ile kilogramów pies jest cięższy od kota?',
    { a: [5, 40], b: [2, 8] });
  O('porownaj', 'długość', 'Czerwona wstążka ma {a:cm:b}, a zielona {b:cm:b}. O ile centymetrów czerwona wstążka jest dłuższa od zielonej?');
  O('porownaj', 'szkoła', 'W poniedziałek {imie} {r:przeczytał|przeczytała} {a:strona:b}, a we wtorek {b:strona:b}. O ile więcej stron {r:przeczytał|przeczytała} w poniedziałek?');
  O('porownaj', 'szkoła', 'W klasie 2a {a|jest|są|jest} {a:osoba:m}, a w klasie 2b {b:osoba:m}. O ile więcej osób jest w klasie 2a?',
    { a: [16, 30], b: [15, 28] });
  O('porownaj', 'pojemność', 'Duża konewka mieści {a:l:b} wody, a mała {b:l:b}. O ile litrów więcej mieści duża konewka?',
    { a: [3, 12], b: [1, 6] });
  O('porownaj', 'zabawa', '{imie} {r:zdobył|zdobyła} {a:punkt:b}, a {imie2} {b:punkt:b}. O ile punktów więcej {r:zdobył|zdobyła} {imie}?');
  O('porownaj', 'przyroda', 'Brzoza ma {a:m:b} wysokości, a sosna {b:m:b}. O ile metrów brzoza jest wyższa od sosny?',
    { a: [5, 30], b: [3, 25] });
  O('porownaj', 'przyroda', 'Słonecznik ma {a:cm:b} wysokości, a tulipan {b:cm:b}. O ile centymetrów słonecznik jest wyższy od tulipana?',
    { a: [50, 100], b: [20, 45] });
  O('porownaj', 'przyroda', 'W sadzie {a|rośnie|rosną|rośnie} {a:jablon:m} i {b:grusza:m}. O ile więcej jest jabłoni niż grusz?');
  O('porownaj', 'zwierzęta', 'W zoo {a|mieszka|mieszkają|mieszka} {a:pingwin:m} i {b:foka:m}. O ile więcej jest pingwinów niż fok?');
  O('porownaj', 'sport', 'Drużyna {imie:d} ma {a:punkt:b}, a drużyna {imie2:d} {b:punkt:b}. O ile punktów prowadzi drużyna {imie:d}?');
  O('porownaj', 'długość', 'Stół ma {a:cm:b} wysokości, a krzesło {b:cm:b}. O ile centymetrów stół jest wyższy od krzesła?',
    { a: [70, 80], b: [40, 50] });

  // --- ile brakuje
  O('brakuje', 'pieniądze', 'Lalka kosztuje {a:zl:b}. {imie} ma {b:zl:b}. Ile złotych brakuje {imie:c} do lalki?',
    { a: [10, 100] });
  O('brakuje', 'pieniądze', '{imie} chce kupić książkę za {a:zl:b}. Ma już {b:zl:b}. Ile złotych musi jeszcze uzbierać?',
    { a: [10, 50] });
  O('brakuje', 'szkoła', 'W albumie jest miejsce na {a:naklejka:b}. {imie} {r:wkleił|wkleiła} już {b:naklejka:b}. Ile naklejek brakuje do pełnego albumu?',
    { a: [10, 100] });
  O('brakuje', 'dom', 'Do słoika {a|mieści się|mieszczą się|mieści się} {a:cukierek:m}. W słoiku {b|jest|są|jest} już {b:cukierek:m}. Ile cukierków trzeba jeszcze dosypać, żeby słoik był pełny?',
    { a: [10, 100] });
  O('brakuje', 'zabawa', 'W autobusie {a|jest|są|jest} {a:miejsce:m}. {b|Zajęte jest|Zajęte są|Zajętych jest} {b:miejsce:m}. Ile miejsc jest wolnych?',
    { a: [20, 60] });
  O('brakuje', 'długość', '{imie} chce mieć wstążkę długości {a:cm:d}. Ma kawałek, który ma {b:cm:b}. Ile centymetrów wstążki brakuje?');
  O('brakuje', 'pojemność', 'Wanna mieści {a:l:b} wody. Nalano już {b:l:b}. Ile litrów wody trzeba jeszcze nalać, żeby wanna była pełna?',
    { a: [50, 100] });
  O('brakuje', 'zabawa', 'Puzzle mają {a:element:b}. {imie} {r:ułożył|ułożyła} już {b:element:b}. Ile elementów zostało do ułożenia?',
    { a: [20, 100] });
  O('brakuje', 'zabawa', 'Do wygranej trzeba zdobyć {a:punkt:b}. {imie} ma już {b:punkt:b}. Ile punktów {r:mu|jej} jeszcze brakuje?');
  O('brakuje', 'długość', 'Trasa biegu ma {a:m:b}. {imie} {r:przebiegł|przebiegła} już {b:m:b}. Ile metrów zostało {r:mu|jej} do mety?',
    { a: [20, 100], krok: 10 });
  O('brakuje', 'pieniądze', '{imie} {r:zapłacił|zapłaciła} monetą 10 zł za zeszyt, który kosztuje {b:zl:b}. Ile złotych reszty {r:dostał|dostała}?',
    { s: { a: 10 } });
  O('brakuje', 'pieniądze', '{imie} {r:dał|dała} w sklepie banknot 20 zł. Zakupy kosztowały {b:zl:b}. Ile złotych reszty {r:dostał|dostała}?',
    { s: { a: 20 } });
  O('brakuje', 'pieniądze', 'Mama zapłaciła banknotem 50 zł. Zakupy kosztowały {b:zl:b}. Ile złotych reszty dostała mama?',
    { s: { a: 50 } });
  O('brakuje', 'pieniądze', 'Złotówka to 100 groszy. Guma kosztuje {b:gr:b}. {imie} {r:zapłacił|zapłaciła} złotówką. Ile groszy reszty {r:dostał|dostała}?',
    { s: { a: 100 }, b: [10, 90] });
  O('brakuje', 'szkoła', 'Na wycieczkę {a|jedzie|jadą|jedzie} {a:osoba:m}. W autokarze {b|siedzi|siedzą|siedzi} już {b:osoba:m}. Ile osób musi jeszcze wsiąść?',
    { a: [15, 40] });
  O('brakuje', 'waga', 'Do ciasta trzeba {a:kg:d} jabłek. Mama ma {b:kg:b}. Ile kilogramów jabłek musi dokupić?',
    { a: [2, 6] });

  // --- o tyle mniej
  O('mniej', 'szkoła', '{imie} ma {a:kredka:b}. {imie2} ma o {b:kredka:b} mniej. Ile kredek ma {imie2}?');
  O('mniej', 'pieniądze', 'Bluzka kosztuje {a:zl:b}. Czapka jest tańsza o {b:zl:b}. Ile kosztuje czapka?',
    { a: [15, 60], w: [5, 50] });
  O('mniej', 'waga', 'Duży pies waży {a:kg:b}. Mały pies jest lżejszy o {b:kg:b}. Ile kilogramów waży mały pies?',
    { a: [10, 40], w: [2, 15] });
  O('mniej', 'zabawa', 'Pierwsza wieża ma {a:klocek:b}. Druga ma o {b:klocek:b} mniej. Ile klocków ma druga wieża?');
  O('mniej', 'szkoła', 'W poniedziałek do biblioteki {a|przyszła|przyszły|przyszło} {a:osoba:m}. We wtorek przyszło o {b:osoba:b} mniej. Ile osób przyszło do biblioteki we wtorek?',
    { a: [5, 40] });
  O('mniej', 'pojemność', 'W dużym akwarium {a|jest|są|jest} {a:l:m} wody. W małym jest o {b:l:b} mniej. Ile litrów wody jest w małym akwarium?',
    { a: [20, 100] });
  O('mniej', 'przyroda', 'Na pierwszej grządce {a|rośnie|rosną|rośnie} {a:salata:m}. Na drugiej rośnie o {b:salata:b} mniej. Ile sałat rośnie na drugiej grządce?',
    { a: [4, 30] });
  O('mniej', 'przyroda', 'Jabłoń ma {a:m:b} wysokości. Wiśnia jest o {b:m:b} niższa. Ile metrów ma wiśnia?',
    { a: [4, 12], w: [2, 10] });
  O('mniej', 'długość', 'Ołówek miał {a:cm:b}. Po temperowaniu jest krótszy o {b:cm:b}. Ile centymetrów ma teraz ołówek?',
    { a: [10, 20], b: [1, 5] });
  O('mniej', 'zwierzęta', 'Biała kura zniosła {a:jajko:b}. Czarna kura zniosła o {b:jajko:b} mniej. Ile jajek zniosła czarna kura?',
    { a: [5, 30] });

  // --- szukanie początku
  O('poczatek', 'pieniądze', '{imie} {r:dostał|dostała} od babci {b:zl:b} i teraz ma {a:zl:b}. Ile złotych {r:miał|miała} wcześniej?');
  O('poczatek', 'zwierzęta', 'Na drzewo {b|przyleciał|przyleciały|przyleciało} {b:wrobel:m} i teraz {a|siedzi|siedzą|siedzi} na nim {a:wrobel:m}. Ile wróbli siedziało na drzewie na początku?');
  O('poczatek', 'szkoła', '{imie} {r:wkleił|wkleiła} do albumu {b:naklejka:b}. Teraz ma w albumie {a:naklejka:b}. Ile naklejek {r:miał|miała} w albumie wcześniej?');
  O('poczatek', 'szkoła', 'Na przystanku do autobusu {b|wsiadła|wsiadły|wsiadło} {b:osoba:m}. Teraz w autobusie {a|jedzie|jadą|jedzie} {a:osoba:m}. Ile osób jechało autobusem przed przystankiem?');
  O('poczatek', 'pojemność', 'Mama dolała do dzbanka {b:l:b} soku. Teraz w dzbanku {a|jest|są|jest} {a:l:m}. Ile litrów soku było w dzbanku wcześniej?',
    { a: [2, 6] });
  O('poczatek', 'przyroda', 'Słonecznik urósł o {b:cm:b} i teraz ma {a:cm:b}. Ile centymetrów miał wcześniej?',
    { a: [20, 100], b: [5, 30] });
  O('poczatek', 'zabawa', '{imie} {r:dostał|dostała} na urodziny {b:samochodzik:b}. Teraz ma {a:samochodzik:b}. Ile samochodzików {r:miał|miała} przed urodzinami?');

  // ================================================================== MNOŻENIE

  // --- grupy przedmiotów
  X('grupy', 'szkoła', '{imie} ma {a:pudelko:b}. W każdym pudełku {b|jest|są|jest} {b:@:m}. Ile {@:5} ma {imie}?',
    { o: ['kredka', 'kulka', 'klocek', 'cukierek'], b: [1, 10] });
  X('grupy', 'dom', 'Na stole {a|stoi|stoją|stoi} {a:talerz:m}. Na każdym talerzu {b|leży|leżą|leży} {b:@:m}. Ile {@:5} leży na wszystkich talerzach?',
    { o: ['jablko', 'ciastko', 'kanapka', 'paczek'] });
  X('grupy', 'pieniądze', '{imie} {r:kupił|kupiła} {a:@:b} po {b:zl:b}. Ile złotych {r:zapłacił|zapłaciła}?',
    { o: ['zeszyt', 'dlugopis', 'lizak', 'batonik'] });
  X('grupy', 'pieniądze', 'Zeszyt kosztuje {b:zl:b}. Ile złotych trzeba zapłacić za {a:zeszyt:b}?');
  X('grupy', 'pieniądze', 'Bilet do kina kosztuje {b:zl:b}. Ile złotych zapłaci rodzina za {a:bilet:b}?',
    { a: [2, 6] });
  X('grupy', 'pieniądze', 'Cukierek kosztuje {b:gr:b}. Ile groszy {a|kosztuje|kosztują|kosztuje} {a:cukierek:m}?');
  X('grupy', 'pieniądze', 'Jedna naklejka kosztuje {b:gr:b}. Ile groszy {a|kosztuje|kosztują|kosztuje} {a:naklejka:m}?');
  X('grupy', 'pieniądze', 'W skarbonce {a|jest|są|jest} {a:moneta:m} po 5 zł. Ile złotych jest w skarbonce?',
    { s: { b: 5 } });
  X('grupy', 'pieniądze', '{imie} ma {a:moneta:b} po 2 zł. Ile to złotych?',
    { s: { b: 2 } });
  X('grupy', 'pieniądze', 'Tata ma {a:banknot:b} po 10 zł. Ile złotych ma tata?',
    { s: { b: 10 } });
  X('grupy', 'pieniądze', 'Książeczka kosztuje {b:zl:b}. {imie} {r:kupił|kupiła} {a:ksiazeczka:b}. Ile złotych {r:zapłacił|zapłaciła}?',
    { a: [2, 5] });
  X('grupy', 'pieniądze', 'Lody kosztują {b:zl:b} za gałkę. {imie} {r:kupił|kupiła} {a:galka:b} lodów. Ile złotych {r:zapłacił|zapłaciła}?',
    { a: [2, 4], b: [2, 6] });

  // --- stałe liczby: tydzień, nogi, koła, boki
  X('grupy', 'kalendarz', 'Tydzień ma 7 dni. Ile dni {a|ma|mają|ma} {a:tydzien:m}?',
    { s: { b: 7 } });
  X('grupy', 'kalendarz', '{imie} {r:był|była} na koloniach {a:tydzien:b}. Tydzień ma 7 dni. Ile dni {r:był|była} na koloniach?',
    { s: { b: 7 }, a: [2, 4] });
  X('grupy', 'dom', 'Mama wyprała {a:para:b} skarpetek. Ile to wszystkich skarpetek?',
    { s: { b: 2 } });
  X('grupy', 'zwierzęta', 'Kot ma 4 łapy. Ile łap {a|ma|mają|ma} {a:kot:m}?',
    { s: { b: 4 } });
  X('grupy', 'zwierzęta', 'Każdy ptak ma 2 skrzydła. Ile skrzydeł {a|ma|mają|ma} {a:@:m}?',
    { s: { b: 2 }, o: ['bocian', 'kaczka', 'wrobel', 'golab'] });
  X('grupy', 'zwierzęta', 'Biedronka ma 6 nóg. Ile nóg {a|ma|mają|ma} {a:biedronka:m}?',
    { s: { b: 6 } });
  X('grupy', 'zwierzęta', 'Pająk ma 8 nóg. Ile nóg {a|ma|mają|ma} {a:pajak:m}?',
    { s: { b: 8 } });
  X('grupy', 'zwierzęta', 'Ośmiornica ma 8 ramion. Ile ramion {a|ma|mają|ma} {a:osmiornica:m}?',
    { s: { b: 8 } });
  X('grupy', 'zwierzęta', 'Kura ma 2 nogi. Ile nóg {a|ma|mają|ma} {a:kura:m}?',
    { s: { b: 2 } });
  X('grupy', 'zwierzęta', 'Koń ma 4 nogi. Ile nóg {a|ma|mają|ma} {a:kon:m}?',
    { s: { b: 4 } });
  X('grupy', 'dom', 'Stół ma 4 nogi. Ile nóg {a|ma|mają|ma} {a:stol:m}?',
    { s: { b: 4 } });
  X('grupy', 'zabawa', 'Rower ma 2 koła. Ile kół {a|ma|mają|ma} {a:rower:m}?',
    { s: { b: 2 } });
  X('grupy', 'zabawa', 'Rowerek trójkołowy ma 3 koła. Ile kół {a|ma|mają|ma} {a:rowerek:m}?',
    { s: { b: 3 } });
  X('grupy', 'zabawa', 'Samochód ma 4 koła. Ile kół {a|ma|mają|ma} {a:samochod:m}?',
    { s: { b: 4 } });
  X('grupy', 'szkoła', 'Ręka ma 5 palców. Ile palców {a|ma|mają|ma} {a:reka:m}?',
    { s: { b: 5 } });
  X('grupy', 'szkoła', 'Trójkąt ma 3 boki. Ile boków {a|ma|mają|ma} {a:trojkat:m}?',
    { s: { b: 3 } });
  X('grupy', 'szkoła', 'Kwadrat ma 4 boki. Ile boków {a|ma|mają|ma} {a:kwadrat:m}?',
    { s: { b: 4 } });
  X('grupy', 'długość', 'Kwadrat ma 4 boki. Każdy bok ma {b:cm:b}. Ile centymetrów mają wszystkie boki razem?',
    { s: { a: 4 } });
  X('grupy', 'przyroda', 'Każda koniczyna ma 3 listki. {imie} {r:znalazł|znalazła} {a:koniczyna:b}. Ile listków mają wszystkie te koniczyny?',
    { s: { b: 3 } });

  // --- ogród, sad, przyroda
  X('grupy', 'przyroda', 'W ogrodzie {a|jest|są|jest} {a:grzadka:m}. Na każdej grządce {b|rośnie|rosną|rośnie} {b:@:m}. Ile {@:5} rośnie w ogrodzie?',
    { o: ['marchewka', 'salata', 'tulipan', 'truskawka'], b: [1, 10] });
  X('grupy', 'przyroda', 'W sadzie {a|jest|są|jest} {a:rzad:m} jabłoni. W każdym rzędzie {b|rośnie|rosną|rośnie} {b:jablon:m}. Ile jabłoni rośnie w sadzie?');
  X('grupy', 'przyroda', 'Drzewo ma {a:galaz:b}. Na każdej gałęzi {b|siedzi|siedzą|siedzi} {b:ptak:m}. Ile ptaków siedzi na drzewie?',
    { b: [1, 6] });
  X('grupy', 'przyroda', 'Każdy kwiatek ma {b:platek:b}. Ile płatków {a|ma|mają|ma} {a:kwiatek:m}?',
    { b: [4, 10] });
  X('grupy', 'zwierzęta', 'Na drzewach {a|jest|są|jest} {a:gniazdo:m}. W każdym gnieździe {b|jest|są|jest} {b:jajko:m}. Ile jajek jest we wszystkich gniazdach?',
    { b: [1, 6] });
  X('grupy', 'zwierzęta', 'W kurniku {a|jest|są|jest} {a:kura:m}. Każda kura zniosła w tym tygodniu {b:jajko:b}. Ile jajek zniosły wszystkie kury?');
  X('grupy', 'zwierzęta', 'W stajni {a|stoi|stoją|stoi} {a:kon:m}. Każdy koń zjada na śniadanie {b:kg:b} siana. Ile kilogramów siana zjadają wszystkie konie na śniadanie?',
    { b: [2, 6] });
  X('grupy', 'zwierzęta', 'Żabka skoczyła {a:raz:b}. Każdy skok miał {b:cm:b}. Ile centymetrów pokonała żabka?');
  X('grupy', 'zwierzęta', 'W akwarium {a|jest|są|jest} {a:rzad:m} kamyków. W każdym rzędzie {b|leży|leżą|leży} {b:kamyk:m}. Ile kamyków leży w akwarium?');

  // --- szkoła
  X('grupy', 'szkoła', 'W kinie {a|jest|są|jest} {a:rzad:m}. W każdym rzędzie {b|jest|są|jest} {b:miejsce:m}. Ile miejsc jest w kinie?',
    { b: [1, 10] });
  X('grupy', 'szkoła', 'W klasie {a|stoi|stoją|stoi} {a:lawka:m}. Przy każdej ławce {b|stoi|stoją|stoi} {b:krzeslo:m}. Ile krzeseł stoi w klasie?',
    { b: [2, 3] });
  X('grupy', 'szkoła', 'W grupie {a|jest|są|jest} {a:osoba:m}. Każda osoba dostała {b:naklejka:b}. Ile naklejek rozdała pani?');
  X('grupy', 'szkoła', 'Dzieci stanęły w {a:rzad:b}. W każdym rzędzie {b|stoi|stoją|stoi} {b:osoba:m}. Ile osób stoi w rzędach?');
  X('grupy', 'szkoła', 'W szafie {a|jest|są|jest} {a:polka:m}. Na każdej półce {b|stoi|stoją|stoi} {b:ksiazka:m}. Ile książek stoi w szafie?',
    { b: [1, 10] });
  X('grupy', 'szkoła', 'W grupie {a|jest|są|jest} {a:osoba:m}. Każda osoba ma {b:zeszyt:b}. Ile zeszytów mają wszyscy razem?',
    { b: [2, 6] });
  X('grupy', 'szkoła', '{imie} {r:ułożył|ułożyła} w rzędzie {a:patyczek:b}. Każdy patyczek ma {b:cm:b}. Ile centymetrów ma cały rząd?');
  X('grupy', 'szkoła', 'Pani rozdała dzieciom {a:pudelko:b} kredek. W każdym pudełku {b|jest|są|jest} {b:kredka:m}. Ile kredek rozdała pani?',
    { b: [4, 10] });

  // --- zabawa, sport
  X('grupy', 'zabawa', '{imie} {r:ułożył|ułożyła} {a:wieza:b} z klocków. Każda wieża ma {b:klocek:b}. Ile klocków {r:zużył|zużyła}?');
  X('grupy', 'zabawa', 'W grze każda gwiazdka daje {b:punkt:b}. {imie} {r:zebrał|zebrała} {a:gwiazdka:b}. Ile punktów {r:zdobył|zdobyła}?');
  X('grupy', 'sport', 'Każdy celny rzut do kosza daje {b:punkt:b}. {imie} {r:trafił|trafiła} {a:raz:b}. Ile punktów {r:zdobył|zdobyła}?',
    { b: [2, 3] });
  X('grupy', 'zabawa', 'Na urodzinach {imie:d} każdy gość dostał {b:balon:b}. Balony dostało {a:osoba:m}. Ile balonów rozdano?',
    { a: [5, 10] });
  X('grupy', 'zabawa', 'W pudełku z grą {a|jest|są|jest} {a:woreczek:m}. W każdym woreczku {b|jest|są|jest} {b:pionek:m}. Ile pionków jest w grze?');
  X('grupy', 'sport', 'Jedno okrążenie wokół piaskownicy ma {b:m:b}. {imie} {r:przebiegł|przebiegła} {a:okrazenie:b}. Ile metrów {r:przebiegł|przebiegła}?',
    { b: [5, 10] });

  // --- dom i kuchnia
  X('grupy', 'dom', 'Mama zrobiła {a:kanapka:b}. Na każdej kanapce położyła {b:plasterek:b} ogórka. Ile plasterków ogórka zużyła?',
    { b: [2, 5] });
  X('grupy', 'dom', 'Na blasze {a|jest|są|jest} {a:rzad:m} ciasteczek. W każdym rzędzie {b|jest|są|jest} {b:ciasteczko:m}. Ile ciasteczek jest na blasze?');
  X('grupy', 'dom', 'Babcia ulepiła pierogi i położyła je na {a:talerz:b}, po {b:pierog:b} na każdym. Ile pierogów ulepiła babcia?',
    { b: [5, 10] });
  X('grupy', 'dom', 'Na półce w sklepie {a|stoi|stoją|stoi} {a:rzad:m} słoików. W każdym rzędzie {b|stoi|stoją|stoi} {b:sloik:m}. Ile słoików stoi na półce?');

  // --- waga, pojemność, zegar, kalendarz
  X('grupy', 'waga', 'Jeden worek mąki waży {b:kg:b}. Ile kilogramów {a|waży|ważą|waży} {a:worek:m}?',
    { b: [2, 5] });
  X('grupy', 'waga', 'Arbuz waży {b:kg:b}. Ile kilogramów {a|waży|ważą|waży} {a:arbuz:m}?',
    { b: [2, 8] });
  X('grupy', 'pojemność', '{imie} {r:przyniósł|przyniosła} {a:wiadro:b} wody. W każdym wiadrze {b|był|były|było} {b:l:m}. Ile litrów wody {r:przyniósł|przyniosła}?',
    { b: [2, 6] });
  X('grupy', 'pojemność', 'Mama kupiła {a:butelka:b} soku po {b:l:b}. Ile litrów soku kupiła mama?',
    { b: [2, 3] });
  X('grupy', 'pojemność', 'Tata wlał do akwarium {a:wiadro:b} wody po {b:l:b}. Ile litrów wody wlał tata?',
    { b: [5, 10] });
  X('grupy', 'zegar', '{imie} {r:ćwiczył|ćwiczyła} na pianinie przez {a:dzien:b}, codziennie po {b:minuta:b}. Ile minut {r:ćwiczył|ćwiczyła} razem?',
    { b: [5, 10] });
  X('grupy', 'zegar', 'Jedna bajka trwa {b:minuta:b}. Ile minut {a|trwa|trwają|trwa} {a:bajka:m}?',
    { b: [5, 10] });
  X('grupy', 'kalendarz', '{imie} codziennie {r:czytał|czytała} {b:strona:b}. Ile stron {r:przeczytał|przeczytała} w ciągu {a:dzien:d}?');
  X('grupy', 'kalendarz', 'Każdego dnia {imie} {r:dostawał|dostawała} od babci {b:zl:b} kieszonkowego. Ile złotych {r:dostał|dostała} przez {a:dzien:b}?',
    { b: [2, 5], a: [2, 7] });

  // --- razy więcej
  X('razy', 'szkoła', '{imie} ma {a:@:b}. {imie2} ma {b:raz:b} więcej. Ile {@:5} ma {imie2}?',
    { o: ['naklejka', 'kasztan', 'kulka', 'muszelka'], b: [2, 5] });
  X('razy', 'waga', 'Mały pies waży {a:kg:b}. Duży pies waży {b:raz:b} więcej. Ile kilogramów waży duży pies?',
    { b: [2, 5] });
  X('razy', 'pieniądze', 'Lizak kosztuje {a:zl:b}. Czekolada jest {b:raz:b} droższa. Ile złotych kosztuje czekolada?',
    { b: [2, 4] });
  X('razy', 'zabawa', 'W pierwszej grze {imie} {r:zdobył|zdobyła} {a:punkt:b}. W drugiej {r:zdobył|zdobyła} {b:raz:b} więcej punktów. Ile punktów {r:zdobył|zdobyła} w drugiej grze?',
    { b: [2, 5] });
  X('razy', 'długość', 'Mały patyk ma {a:cm:b}. Duży patyk jest {b:raz:b} dłuższy. Ile centymetrów ma duży patyk?',
    { b: [2, 5] });

  // --- zero i jeden (gdy wybrano tylko kolumny ×0 i ×1, też jest zadanie z treścią)
  X('grupy', 'dom', 'Na stole {a|stoi|stoją|stoi} {a:talerz:m}. Wszystkie talerze są puste: na każdym {b|leży|leżą|leży} {b:ciastko:m}. Ile ciastek leży na wszystkich talerzach?',
    { s: { b: 0 }, a: [2, 10] });
  X('grupy', 'szkoła', '{imie} {r:otworzył|otworzyła} {a:pudelko:b}. W każdym pudełku {b|była|były|było} {b:kulka:m}. Ile kulek {r:znalazł|znalazła} we wszystkich pudełkach?',
    { a: [2, 10], b: [0, 1] });
  X('grupy', 'zabawa', 'Każda karta w grze daje {b:punkt:b}. {imie} {r:zebrał|zebrała} {a:karta:b}. Ile punktów {r:zdobył|zdobyła}?',
    { a: [1, 10], b: [0, 10] });

  // ================================================================== DZIELENIE
  // a – dzielna, b – dzielnik, w = a : b (zawsze bez reszty). Bez podanych zakresów: b i w od 2 do 10.
  // Modele: podzial – po równo na b części (ile w jednej?), mieszczenie – po b w grupie (ile grup?),
  //         razymniej – „b razy mniej”.

  // --- podział po równo
  P('podzial', 'szkoła', '{imie} ma {a:@:b}. Chce je rozdzielić po równo między {b:osoba:b}. Ile {@:5} dostanie każda osoba?',
    { o: ['cukierek', 'naklejka', 'kasztan', 'czekoladka'], b: [2, 5] });
  P('podzial', 'szkoła', 'Pani ma {a:kredka:b}. Rozłożyła je po równo do {b:pudelko:d}. Ile kredek jest w każdym pudełku?');
  P('podzial', 'dom', 'Mama upiekła {a:babeczka:b} i położyła je po równo na {b:talerz:b}. Ile babeczek leży na każdym talerzu?',
    { b: [2, 6] });
  P('podzial', 'sport', 'Na zajęciach sportowych {a|jest|są|jest} {a:osoba:m}. Pan podzielił wszystkich na {b:druzyna:b} po tyle samo osób. Ile osób jest w każdej drużynie?',
    { a: [6, 30], b: [2, 5] });
  P('podzial', 'pieniądze', 'Babcia dała wnukom {a:zl:b} do podzielenia po równo. Wnuków jest {b}. Ile złotych dostanie każdy wnuk?',
    { b: [2, 4] });
  P('podzial', 'przyroda', '{imie} ma {a:tulipan:b} do posadzenia. Chce je posadzić po równo w {b} rzędach. Ile tulipanów posadzi w każdym rzędzie?',
    { b: [2, 5] });
  P('podzial', 'dom', 'Tata kupił {a:jajko:b}. Ułożył je po równo w {b} koszykach. Ile jajek jest w każdym koszyku?',
    { b: [2, 5] });
  P('podzial', 'zabawa', '{imie} ma {a:klocek:b}. Chce zbudować {b:wieza:b} z takiej samej liczby klocków. Z ilu klocków będzie każda wieża?',
    { b: [2, 5] });
  P('podzial', 'szkoła', 'W klasie {a|jest|są|jest} {a:osoba:m}. Pani posadziła wszystkich po równo przy {b} stolikach. Ile osób siedzi przy każdym stoliku?',
    { a: [8, 30], b: [2, 6] });
  P('podzial', 'kalendarz', '{imie} {r:przeczytał|przeczytała} {a:strona:b} w {b} dni, codziennie tyle samo. Ile stron {r:czytał|czytała} każdego dnia?',
    { b: [2, 7] });
  P('podzial', 'długość', 'Wstążka ma {a:cm:b}. Mama pocięła ją na {b} {b|równy kawałek|równe kawałki|równych kawałków}. Ile centymetrów ma każdy kawałek?');
  P('podzial', 'przyroda', '{imie} {r:zebrał|zebrała} {a:@:b} i {r:podzielił|podzieliła} je po równo między {b:osoba:b}. Ile {@:5} dostała każda osoba?',
    { o: ['jablko', 'sliwka', 'truskawka', 'orzech'], b: [2, 5] });

  // --- mieszczenie (po b w każdej grupie)
  P('mieszczenie', 'szkoła', 'Pani ma {a:naklejka:b}. Każdemu dziecku daje po {b:naklejka:b}. Dla ilu dzieci wystarczy naklejek?',
    { b: [2, 5] });
  P('mieszczenie', 'dom', 'Mama ma {a:jajko:b}. Wkłada je do pudełek, po {b:jajko:b} do każdego. Ile pudełek zapełni?',
    { b: [4, 10] });
  P('mieszczenie', 'pieniądze', 'Lizak kosztuje {b:zl:b}. {imie} ma {a:zl:b}. Ile lizaków może kupić za wszystkie pieniądze?',
    { b: [2, 5] });
  P('mieszczenie', 'zabawa', 'Na wycieczkę {a|jedzie|jadą|jedzie} {a:osoba:m}. Do jednego samochodu {b|wsiada|wsiadają|wsiada} {b:osoba:m}. Ile samochodów potrzeba?',
    { b: [3, 5] });
  P('mieszczenie', 'kalendarz', '{imie} {r:był|była} u babci przez {a:dzien:b}. Tydzień ma 7 dni. Ile tygodni {r:był|była} u babci?',
    { s: { b: 7 }, w: [1, 5] });
  P('mieszczenie', 'zabawa', '{imie} ma {a:kulka:b}. Wkłada je do woreczków, po {b:kulka:b} do każdego. Ile woreczków zapełni?');
  P('mieszczenie', 'szkoła', 'Dzieci ustawiły się w pary – w każdej parze są 2 osoby. Wszystkich dzieci jest {a}. Ile par utworzyły dzieci?',
    { s: { b: 2 }, a: [4, 20] });
  P('mieszczenie', 'przyroda', 'Ogrodnik ma {a:roza:b}. Do każdego wazonu wkłada po {b:roza:b}. Ile wazonów potrzebuje?',
    { b: [3, 10] });
  P('mieszczenie', 'sport', 'Na lekcji wychowania fizycznego {a|jest|są|jest} {a:osoba:m}. Pan dzieli wszystkich na drużyny po {b:osoba:b}. Ile drużyn powstanie?',
    { a: [6, 30], b: [2, 6] });

  // --- razy mniej
  P('razymniej', 'szkoła', '{imie} ma {a:@:b}. {imie2} ma {b:raz:b} mniej. Ile {@:5} ma {imie2}?',
    { o: ['naklejka', 'kasztan', 'kulka', 'muszelka'], b: [2, 5] });
  P('razymniej', 'waga', 'Duży pies waży {a:kg:b}. Mały pies waży {b:raz:b} mniej. Ile kilogramów waży mały pies?',
    { b: [2, 5] });
  P('razymniej', 'pieniądze', 'Książka kosztuje {a:zl:b}. Zeszyt jest {b:raz:b} tańszy. Ile złotych kosztuje zeszyt?',
    { b: [2, 5] });
  P('razymniej', 'długość', 'Duży patyk ma {a:cm:b}. Mały patyk jest {b:raz:b} krótszy. Ile centymetrów ma mały patyk?',
    { b: [2, 5] });

  // ------------------------------------------------------------------ zdania odpowiedzi
  // Do każdego szablonu (wg id) zdanie odpowiedzi. {w} – luka na wynik (pole albo wybrana odpowiedź),
  // {w:kredka:b} – luka + rzeczownik odmieniony wg wpisanej liczby, {w|jest|są|jest} – słowo zależne od
  // wpisanej liczby (przed wpisaniem: forma jak przy 5). Pozostałe znaczniki – jak w treści.
  var ODP = {
    d001: '{imie} ma razem {w:@:b}.',
    d002: 'W klasie {w|jest|są|jest} teraz {w:lawka:m}.',
    d003: '{imie} {r:przeczytał|przeczytała} razem {w:strona:b}.',
    d004: 'Na półce {w|stoi|stoją|stoi} teraz {w:ksiazka:m}.',
    d005: '{imie} {r:dostał|dostała} razem {w:naklejka:b}.',
    d006: '{imie} i {imie2} {rr:wycięli|wycięły} razem {w:@:b}.',
    d007: 'W szatni {w|wisi|wiszą|wisi} teraz {w:kurtka:m}.',
    d008: '{imie} ma {w:zeszyt:b}.',
    d009: '{imie} {r:rozwiązał|rozwiązała} razem {w:zadanie:b}.',
    d010: '{imie2} ma {w:naklejka:b}.',
    d011: 'W klasie 2b {w|jest|są|jest} {w:osoba:m}.',
    d012: 'W obu wagonach {w|jedzie|jadą|jedzie} {w:osoba:m}.',
    d013: 'Autobusem {w|jedzie|jadą|jedzie} teraz {w:osoba:m}.',
    d014: '{imie} {r:narysował|narysowała} {w:@:b}.',
    d015: 'W pudełku {w|leży|leżą|leży} teraz {w:kredka:m}.',
    d016: '{imie} {r:wypożyczył|wypożyczyła} {w:ksiazka:b}.',
    d017: 'Wieża jest teraz z {w:klocek:d}.',
    d018: '{imie} ma teraz {w:kulka:b}.',
    d019: '{imie} {r:zdobył|zdobyła} razem {w:punkt:b}.',
    d020: 'Na urodzinach {w|był|były|było} {w:balon:m}.',
    d021: '{imie} {r:zjechał|zjechała} razem {w:raz:b}.',
    d022: '{imie} {r:przeskoczył|przeskoczyła} razem {w:raz:b}.',
    d023: 'W pudełku {w|jest|są|jest} teraz {w:samochodzik:m}.',
    d024: 'W drugiej grze {imie} {r:zdobył|zdobyła} {w:punkt:b}.',
    d025: '{imie} i {imie2} {rr:ulepili|ulepiły} razem {w:sniezka:b}.',
    d026: 'Na choince {w|wisi|wiszą|wisi} teraz {w:bombka:m}.',
    d027: 'Oba pudełka puzzli mają razem {w:element:b}.',
    d028: '{imie} {r:obronił|obroniła} bramkę {w:raz:b}.',
    d029: 'Drużyna strzeliła {w:gol:b}.',
    d030: '{imie} {r:trafił|trafiła} do kosza {w:raz:b}.',
    d031: '{imie} {r:przepłynął|przepłynęła} razem {w:m:b}.',
    d032: '{imie} {r:przebiegł|przebiegła} razem {w:m:b}.',
    d033: '{imie2} {r2:skoczył|skoczyła} {w:cm:b}.',
    d034: 'Na łące {w|pasie się|pasą się|pasie się} teraz {w:krowa:m}.',
    d035: 'Na drzewie {w|siedzi|siedzą|siedzi} teraz {w:wrobel:m}.',
    d036: 'W akwarium {w|pływa|pływają|pływa} teraz {w:rybka:m}.',
    d037: 'W kurniku {w|jest|są|jest} teraz {w:ptak:m}.',
    d038: 'Oba psy zakopały {w:kosc:b}.',
    d039: 'Wiewiórka schowała {w:orzech:b}.',
    d040: 'Na stawie {w|pływa|pływają|pływa} teraz {w:kaczka:m}.',
    d041: 'Do ula {w|wleciała|wleciały|wleciało} {w:pszczola:m}.',
    d042: 'Gospodarz ma {w:kon:b}.',
    d043: 'W obu wybiegach {w|mieszka|mieszkają|mieszka} {w:malpka:m}.',
    d044: 'Druga kura zniosła {w:jajko:b}.',
    d045: 'Na karmniku {w|jest|są|jest} teraz {w:sikorka:m}.',
    d046: 'Na kwiatach {w|siedzi|siedzą|siedzi} {w:motyl:m}.',
    d047: 'Pies waży {w:kg:b}.',
    d048: 'Na obu krzakach {w|rośnie|rosną|rośnie} {w:roza:m}.',
    d049: '{imie} i tata posadzili razem {w:@:b}.',
    d050: 'Na obu drzewach {w|wisi|wiszą|wisi} {w:owoc:m}.',
    d051: '{imie} {r:znalazł|znalazła} {w:grzyb:b}.',
    d052: '{imie} ma w bukiecie {w:@:b}.',
    d053: '{imie} i {imie2} {rr:zebrali|zebrały} razem {w:@:b}.',
    d054: 'W te dwa dni padało przez {w:godzina:b}.',
    d055: 'Z drzewa {w|spadł|spadły|spadło} {w:lisc:m}.',
    d056: 'Na drugiej grządce {w|rośnie|rosną|rośnie} {w:marchewka:m}.',
    d057: 'W tych dwóch miesiącach słonecznik urósł o {w:cm:b}.',
    d058: 'W sadzie {w|rośnie|rosną|rośnie} {w:drzewo:m}.',
    d059: 'Na obu krzakach {w|dojrzewa|dojrzewają|dojrzewa} {w:malina:m}.',
    d060: 'Mama i babcia upiekły razem {w:@:b}.',
    d061: 'W koszyku {w|jest|są|jest} teraz {w:@:m}.',
    d062: 'Na stole {w|stoi|stoją|stoi} teraz {w:talerz:m}.',
    d063: 'W lodówce {w|jest|są|jest} teraz {w:jajko:m}.',
    d064: 'Na sznurku {w|wisi|wiszą|wisi} {w:skarpetka:m}.',
    d065: '{imie} ma teraz {w:zl:b}.',
    d066: 'Za zeszyt i piórnik trzeba zapłacić {w:zl:b}.',
    d067: 'Lizak i guma do żucia kosztują razem {w:gr:b}.',
    d068: 'Tata zapłacił razem {w:zl:b}.',
    d069: '{imie} ma teraz {w:zl:b}.',
    d070: '{imie} {r:wydał|wydała} razem {w:zl:b}.',
    d071: 'Piłka kosztuje {w:zl:b}.',
    d072: '{imie2} {r2:uzbierał|uzbierała} {w:zl:b}.',
    d073: '{imie} {r:wydał|wydała} {w:gr:b}.',
    d074: 'Mama zapłaciła {w:zl:b}.',
    d075: 'W słoiku {w|jest|są|jest} teraz {w:gr:m}.',
    d076: 'Czytanie i rysowanie trwało {w:minuta:b}.',
    d077: 'Tego dnia {imie} {r:ćwiczył|ćwiczyła} {w:minuta:b}.',
    d078: '{imie} {r:skończył|skończyła} odrabiać lekcje o godzinie {w}.',
    d079: 'Pociąg dojechał na miejsce o godzinie {w}.',
    d080: 'Mama była w kuchni {w:minuta:b}.',
    d081: 'Dziś {imie} {r:czytał|czytała} {w:minuta:b}.',
    d082: 'Wycieczka skończyła się o godzinie {w}.',
    d083: 'Obie bajki trwały {w:minuta:b}.',
    d084: '{imie} {r:był|była} u babci {w:dzien:b}.',
    d085: 'Brat ma {w:rok:b}.',
    d086: 'Tata ma {w:rok:b}.',
    d087: 'Oba wyjazdy trwały {w:tydzien:b}.',
    d088: 'W tych dwóch miesiącach {imie} {r:przeczytał|przeczytała} {w:ksiazka:b}.',
    d089: 'Do świąt {w|został|zostały|zostało} {w:tydzien:m}.',
    d090: 'Ciocia ma {w:rok:b}.',
    d091: 'Cały rząd ma {w:cm:b}.',
    d092: 'Odcinek ma teraz {w:cm:b}.',
    d093: 'Ślimak przeszedł {w:cm:b}.',
    d094: 'Cały płot ma {w:m:b}.',
    d095: 'Czerwona wstążka ma {w:cm:b}.',
    d096: 'Oba kawałki materiału mają razem {w:cm:b}.',
    d097: 'Linijka ma {w:cm:b}.',
    d098: 'Arbuz i melon ważą razem {w:kg:b}.',
    d099: 'Burek i Mruczek ważą razem {w:kg:b}.',
    d100: 'Mama niesie {w:kg:b} zakupów.',
    d101: 'Plecak waży teraz {w:kg:b}.',
    d102: 'Babcia i dziadek zebrali razem {w:kg:b} malin.',
    d103: 'Duża dynia waży {w:kg:b}.',
    d104: 'W wiadrze {w|jest|są|jest} teraz {w:l:m} wody.',
    d105: 'W akwarium {w|jest|są|jest} {w:l:m} wody.',
    d106: 'Razem {w|jest|są|jest} {w:l:m} kompotu.',
    d107: 'W beczce {w|jest|są|jest} teraz {w:l:m} wody.',
    d108: 'Do dużej konewki {w|wchodzi|wchodzą|wchodzi} {w:l:m} wody.',
    d109: 'Tego dnia krowa dała {w:l:b} mleka.',
    o001: '{imie} ma teraz {w:@:b}.',
    o002: 'Na drzewie {w|został|zostały|zostało} {w:wrobel:m}.',
    o003: 'W koszyku {w|jest|są|jest} teraz {w:@:m}.',
    o004: 'W pierwszym akwarium {w|pływa|pływają|pływa} teraz {w:rybka:m}.',
    o005: 'Na parkingu {w|stoi|stoją|stoi} teraz {w:samochod:m}.',
    o006: 'W pudełku {w|została|zostały|zostało} {w:czekoladka:m}.',
    o007: '{imie} ma teraz {w:zl:b}.',
    o008: 'Mamie {w|został|zostały|zostało} {w:zl:m}.',
    o009: '{imie} ma teraz {w:gr:b}.',
    o010: '{imie} ma teraz {w:zl:b}.',
    o011: 'Do przeczytania {w|została|zostały|zostało} {r:mu|jej} {w:strona:m}.',
    o012: 'W klasie {w|zostało|zostały|zostało} {w:krzeslo:m}.',
    o013: 'W pudełku {w|została|zostały|zostało} {w:kredka:m}.',
    o014: 'Pani ma jeszcze {w:zeszyt:b}.',
    o015: '{imie} ma teraz {w:balon:b}.',
    o016: '{imie} ma teraz {w:punkt:b}.',
    o017: 'Wieża jest teraz z {w:klocek:d}.',
    o018: 'Na krzaku {w|została|zostały|zostało} {w:malina:m}.',
    o019: 'Na łące {w|został|zostały|zostało} {w:mak:m}.',
    o020: 'Na drzewie {w|został|zostały|zostało} {w:lisc:m}.',
    o021: 'Na stawie {w|została|zostały|zostało} {w:kaczka:m}.',
    o022: 'Wiewiórce {w|został|zostały|zostało} {w:orzech:m}.',
    o023: 'W stadzie {w|została|zostały|zostało} {w:owca:m}.',
    o024: '{w|Został|Zostały|Zostało} {w:pierniczek:m}.',
    o025: 'W lodówce {w|zostało|zostały|zostało} {w:jajko:m}.',
    o026: 'W garnku {w|został|zostały|zostało} {w:l:m} zupy.',
    o027: 'W wiadrze {w|został|zostały|zostało} {w:l:m} wody.',
    o028: 'W beczce {w|został|zostały|zostało} {w:l:m} wody.',
    o029: 'W dzbanku {w|został|zostały|zostało} {w:l:m} soku.',
    o030: 'W worku {w|został|zostały|zostało} {w:kg:m} ziemniaków.',
    o031: 'Babci {w|został|zostały|zostało} {w:kg:m} mąki.',
    o032: '{w|Został|Zostały|Zostało} {w:cm:m} wstążki.',
    o033: '{w|Został|Zostały|Zostało} {w:m:m} sznurka.',
    o034: 'W ogrodzie {w|został|zostały|zostało} {w:tulipan:m}.',
    o035: 'Dalej {w|jedzie|jadą|jedzie} {w:osoba:m}.',
    o036: 'Na sznurku {w|wisi|wiszą|wisi} jeszcze {w:skarpetka:m}.',
    o037: 'Na talerzu {w|został|zostały|zostało} {w:nalesnik:m}.',
    o038: 'W sklepie {w|został|zostały|zostało} {w:rower:m}.',
    o039: '{w|Został|Zostały|Zostało} {w:dyplom:m}.',
    o040: 'Na łące {w|została|zostały|zostało} {w:krowa:m}.',
    o041: 'Na kwiatku {w|został|zostały|zostało} {w:motyl:m}.',
    o042: 'Na gałęzi {w|została|zostały|zostało} {w:wisnia:m}.',
    o043: '{imie} ma teraz {w:kasztan:b}.',
    o044: 'Dalej {w|gra|grają|gra} {w:osoba:m}.',
    o045: 'W skarbonce {w|został|zostały|zostało} {w:zl:m}.',
    o046: '{w|Wolne jest|Wolne są|Wolnych jest} jeszcze {w:miejsce:m}.',
    o047: '{w|Została|Zostały|Zostało} {w:babeczka:m}.',
    o048: 'Na choince {w|wisi|wiszą|wisi} jeszcze {w:bombka:m}.',
    o049: 'Do końca lekcji {w|została|zostały|zostało} {w:minuta:m}.',
    o050: '{w|Została|Zostały|Zostało} {w:minuta:m} bajki.',
    o051: 'Do zamknięcia sklepu {w|została|zostały|zostało} {w:godzina:m}.',
    o052: 'Pociąg wyjechał o godzinie {w}.',
    o053: 'Do pełnej godziny brakuje {w:minuta:d}.',
    o054: 'Dziś {imie} {r:biegał|biegała} {w:minuta:b}.',
    o055: '{imie} {r:czytał|czytała} o {w:minuta:b} dłużej.',
    o056: 'Do końca przerwy {w|została|zostały|zostało} {w:minuta:m}.',
    o057: 'Do końca stycznia {w|został|zostały|zostało} {w:dzien:m}.',
    o058: 'Do końca kwietnia {w|został|zostały|zostało} {w:dzien:m}.',
    o059: 'Do końca lutego {w|został|zostały|zostało} {w:dzien:m}.',
    o060: 'Do urodzin {w|został|zostały|zostało} teraz {w:dzien:m}.',
    o061: 'Mama jest starsza od {imie:d} o {w:rok:b}.',
    o062: 'Siostra ma {w:rok:b}.',
    o063: 'Do końca roku {w|został|zostały|zostało} {w:miesiac:m}.',
    o064: 'Do końca tygodnia {w|został|zostały|zostało} {w:dzien:m}.',
    o065: 'Dziadek jest starszy od babci o {w:rok:b}.',
    o066: '{w|Został|Zostały|Zostało} {w:dzien:m} wakacji.',
    o067: '{imie} ma o {w:naklejka:b} więcej.',
    o068: 'Na pierwszym drzewie siedzi o {w:wrobel:b} więcej.',
    o069: 'Piłka jest droższa od skakanki o {w:zl:b}.',
    o070: 'Pies jest cięższy od kota o {w:kg:b}.',
    o071: 'Czerwona wstążka jest dłuższa od zielonej o {w:cm:b}.',
    o072: 'W poniedziałek {imie} {r:przeczytał|przeczytała} o {w:strona:b} więcej.',
    o073: 'W klasie 2a jest o {w:osoba:b} więcej.',
    o074: 'Duża konewka mieści o {w:l:b} więcej.',
    o075: '{imie} {r:zdobył|zdobyła} o {w:punkt:b} więcej.',
    o076: 'Brzoza jest wyższa od sosny o {w:m:b}.',
    o077: 'Słonecznik jest wyższy od tulipana o {w:cm:b}.',
    o078: 'Jabłoni jest o {w} więcej niż grusz.',
    o079: 'Pingwinów jest o {w} więcej niż fok.',
    o080: 'Drużyna {imie:d} prowadzi o {w:punkt:b}.',
    o081: 'Stół jest wyższy od krzesła o {w:cm:b}.',
    o082: 'Do lalki {imie:c} brakuje {w:zl:d}.',
    o083: '{imie} musi jeszcze uzbierać {w:zl:b}.',
    o084: 'Do pełnego albumu brakuje {w:naklejka:d}.',
    o085: 'Trzeba jeszcze dosypać {w:cukierek:b}.',
    o086: '{w|Wolne jest|Wolne są|Wolnych jest} {w:miejsce:m}.',
    o087: 'Brakuje {w:cm:d} wstążki.',
    o088: 'Trzeba jeszcze nalać {w:l:b} wody.',
    o089: 'Do ułożenia {w|został|zostały|zostało} {w:element:m}.',
    o090: '{imie:c} brakuje jeszcze {w:punkt:d}.',
    o091: 'Do mety {w|został|zostały|zostało} {r:mu|jej} {w:m:m}.',
    o092: '{imie} {r:dostał|dostała} {w:zl:b} reszty.',
    o093: '{imie} {r:dostał|dostała} {w:zl:b} reszty.',
    o094: 'Mama dostała {w:zl:b} reszty.',
    o095: '{imie} {r:dostał|dostała} {w:gr:b} reszty.',
    o096: '{w|Musi|Muszą|Musi} jeszcze wsiąść {w:osoba:m}.',
    o097: 'Mama musi dokupić {w:kg:b} jabłek.',
    o098: '{imie2} ma {w:kredka:b}.',
    o099: 'Czapka kosztuje {w:zl:b}.',
    o100: 'Mały pies waży {w:kg:b}.',
    o101: 'Druga wieża ma {w:klocek:b}.',
    o102: 'We wtorek do biblioteki {w|przyszła|przyszły|przyszło} {w:osoba:m}.',
    o103: 'W małym akwarium {w|jest|są|jest} {w:l:m} wody.',
    o104: 'Na drugiej grządce {w|rośnie|rosną|rośnie} {w:salata:m}.',
    o105: 'Wiśnia ma {w:m:b}.',
    o106: 'Ołówek ma teraz {w:cm:b}.',
    o107: 'Czarna kura zniosła {w:jajko:b}.',
    o108: 'Wcześniej {imie} {r:miał|miała} {w:zl:b}.',
    o109: 'Na początku na drzewie {w|siedział|siedziały|siedziało} {w:wrobel:m}.',
    o110: 'Wcześniej {imie} {r:miał|miała} w albumie {w:naklejka:b}.',
    o111: 'Przed przystankiem autobusem {w|jechała|jechały|jechało} {w:osoba:m}.',
    o112: 'Wcześniej w dzbanku {w|był|były|było} {w:l:m} soku.',
    o113: 'Wcześniej słonecznik miał {w:cm:b}.',
    o114: 'Przed urodzinami {imie} {r:miał|miała} {w:samochodzik:b}.',
    x001: '{imie} ma {w:@:b}.',
    x002: 'Na wszystkich talerzach {w|leży|leżą|leży} {w:@:m}.',
    x003: '{imie} {r:zapłacił|zapłaciła} {w:zl:b}.',
    x004: 'Za {a:zeszyt:b} trzeba zapłacić {w:zl:b}.',
    x005: 'Rodzina zapłaci za bilety {w:zl:b}.',
    x006: '{a:cukierek:m} {a|kosztuje|kosztują|kosztuje} {w:gr:b}.',
    x007: '{a:naklejka:m} {a|kosztuje|kosztują|kosztuje} {w:gr:b}.',
    x008: 'W skarbonce {w|jest|są|jest} {w:zl:m}.',
    x009: 'To {w:zl:m}.',
    x010: 'Tata ma {w:zl:b}.',
    x011: '{imie} {r:zapłacił|zapłaciła} {w:zl:b}.',
    x012: '{imie} {r:zapłacił|zapłaciła} {w:zl:b}.',
    x013: '{a:tydzien:m} {a|ma|mają|ma} {w:dzien:b}.',
    x014: '{imie} {r:był|była} na koloniach {w:dzien:b}.',
    x015: 'Mama wyprała {w:skarpetka:b}.',
    x016: '{a:kot:m} {a|ma|mają|ma} {w:lapa:b}.',
    x017: '{a:@:m} {a|ma|mają|ma} {w:skrzydlo:b}.',
    x018: '{a:biedronka:m} {a|ma|mają|ma} {w:noga:b}.',
    x019: '{a:pajak:m} {a|ma|mają|ma} {w:noga:b}.',
    x020: '{a:osmiornica:m} {a|ma|mają|ma} {w:ramie:b}.',
    x021: '{a:kura:m} {a|ma|mają|ma} {w:noga:b}.',
    x022: '{a:kon:m} {a|ma|mają|ma} {w:noga:b}.',
    x023: '{a:stol:m} {a|ma|mają|ma} {w:noga:b}.',
    x024: '{a:rower:m} {a|ma|mają|ma} {w:kolo:b}.',
    x025: '{a:rowerek:m} {a|ma|mają|ma} {w:kolo:b}.',
    x026: '{a:samochod:m} {a|ma|mają|ma} {w:kolo:b}.',
    x027: '{a:reka:m} {a|ma|mają|ma} {w:palec:b}.',
    x028: '{a:trojkat:m} {a|ma|mają|ma} {w:bok:b}.',
    x029: '{a:kwadrat:m} {a|ma|mają|ma} {w:bok:b}.',
    x030: 'Wszystkie boki mają razem {w:cm:b}.',
    x031: 'Wszystkie te koniczyny mają {w:listek:b}.',
    x032: 'W ogrodzie {w|rośnie|rosną|rośnie} {w:@:m}.',
    x033: 'W sadzie {w|rośnie|rosną|rośnie} {w:jablon:m}.',
    x034: 'Na drzewie {w|siedzi|siedzą|siedzi} {w:ptak:m}.',
    x035: '{a:kwiatek:m} {a|ma|mają|ma} {w:platek:b}.',
    x036: 'We wszystkich gniazdach {w|jest|są|jest} {w:jajko:m}.',
    x037: 'Wszystkie kury zniosły {w:jajko:b}.',
    x038: 'Wszystkie konie zjadają na śniadanie {w:kg:b} siana.',
    x039: 'Żabka pokonała {w:cm:b}.',
    x040: 'W akwarium {w|leży|leżą|leży} {w:kamyk:m}.',
    x041: 'W kinie {w|jest|są|jest} {w:miejsce:m}.',
    x042: 'W klasie {w|stoi|stoją|stoi} {w:krzeslo:m}.',
    x043: 'Pani rozdała {w:naklejka:b}.',
    x044: 'W rzędach {w|stoi|stoją|stoi} {w:osoba:m}.',
    x045: 'W szafie {w|stoi|stoją|stoi} {w:ksiazka:m}.',
    x046: 'Wszyscy razem mają {w:zeszyt:b}.',
    x047: 'Cały rząd ma {w:cm:b}.',
    x048: 'Pani rozdała {w:kredka:b}.',
    x049: '{imie} {r:zużył|zużyła} {w:klocek:b}.',
    x050: '{imie} {r:zdobył|zdobyła} {w:punkt:b}.',
    x051: '{imie} {r:zdobył|zdobyła} {w:punkt:b}.',
    x052: 'Rozdano {w:balon:b}.',
    x053: 'W grze {w|jest|są|jest} {w:pionek:m}.',
    x054: '{imie} {r:przebiegł|przebiegła} {w:m:b}.',
    x055: 'Mama zużyła {w:plasterek:b} ogórka.',
    x056: 'Na blasze {w|jest|są|jest} {w:ciasteczko:m}.',
    x057: 'Babcia ulepiła {w:pierog:b}.',
    x058: 'Na półce {w|stoi|stoją|stoi} {w:sloik:m}.',
    x059: '{a:worek:m} {a|waży|ważą|waży} {w:kg:b}.',
    x060: '{a:arbuz:m} {a|waży|ważą|waży} {w:kg:b}.',
    x061: '{imie} {r:przyniósł|przyniosła} {w:l:b} wody.',
    x062: 'Mama kupiła {w:l:b} soku.',
    x063: 'Tata wlał {w:l:b} wody.',
    x064: '{imie} {r:ćwiczył|ćwiczyła} razem {w:minuta:b}.',
    x065: '{a:bajka:m} {a|trwa|trwają|trwa} {w:minuta:b}.',
    x066: 'W ciągu {a:dzien:d} {imie} {r:przeczytał|przeczytała} {w:strona:b}.',
    x067: 'Przez {a:dzien:b} {imie} {r:dostał|dostała} {w:zl:b}.',
    x068: '{imie2} ma {w:@:b}.',
    x069: 'Duży pies waży {w:kg:b}.',
    x070: 'Czekolada kosztuje {w:zl:b}.',
    x071: 'W drugiej grze {imie} {r:zdobył|zdobyła} {w:punkt:b}.',
    x072: 'Duży patyk ma {w:cm:b}.',
    x073: 'Na wszystkich talerzach {w|leży|leżą|leży} {w:ciastko:m}.',
    x074: 'We wszystkich pudełkach {imie} {r:znalazł|znalazła} {w:kulka:b}.',
    x075: '{imie} {r:zdobył|zdobyła} {w:punkt:b}.',
    p001: 'Każda osoba dostanie {w:@:b}.',
    p002: 'W każdym pudełku {w|jest|są|jest} {w:kredka:m}.',
    p003: 'Na każdym talerzu {w|leży|leżą|leży} {w:babeczka:m}.',
    p004: 'W każdej drużynie {w|jest|są|jest} {w:osoba:m}.',
    p005: 'Każdy wnuk dostanie {w:zl:b}.',
    p006: 'W każdym rzędzie {imie} posadzi {w:tulipan:b}.',
    p007: 'W każdym koszyku {w|jest|są|jest} {w:jajko:m}.',
    p008: 'Każda wieża będzie z {w:klocek:d}.',
    p009: 'Przy każdym stoliku {w|siedzi|siedzą|siedzi} {w:osoba:m}.',
    p010: 'Każdego dnia {imie} {r:czytał|czytała} {w:strona:b}.',
    p011: 'Każdy kawałek ma {w:cm:b}.',
    p012: 'Każda osoba dostała {w:@:b}.',
    p013: 'Naklejek wystarczy dla {w} {w|dziecka|dzieci|dzieci}.',
    p014: 'Mama zapełni {w:pudelko:b}.',
    p015: '{imie} może kupić {w:lizak:b}.',
    p016: 'Potrzeba {w:samochod:d}.',
    p017: '{imie} {r:był|była} u babci {w:tydzien:b}.',
    p018: '{imie} zapełni {w:woreczek:b}.',
    p019: 'Dzieci utworzyły {w:para:b}.',
    p020: 'Ogrodnik potrzebuje {w:wazon:d}.',
    p021: '{w|Powstanie|Powstaną|Powstanie} {w:druzyna:m}.',
    p022: '{imie2} ma {w:@:b}.',
    p023: 'Mały pies waży {w:kg:b}.',
    p024: 'Zeszyt kosztuje {w:zl:b}.',
    p025: 'Mały patyk ma {w:cm:b}.'
  };
  S.forEach(function (sz) { sz.odp = ODP[sz.id] || null; });

  window.SZABLONY_TEKSTOWE = S;
})();
