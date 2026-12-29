/* odznaki.js – 🔥 seria dni i 🏅 odznaki (prośba rodzica 15.12.2026). Rysunki: odznaki-rysunki.js.
   Seria: kolejne dni, w których dziecko skończyło cokolwiek – zadania, lekcję albo rundę Mistrza tabliczki. Dzisiejszy brak nie zrywa serii
   (jest czas do wieczora). Przerwa nic nie zabiera: odznaki i najdłuższa seria zostają. Bez rankingu i porównań z innymi dziećmi.
   Zapis w profilu dziecka: odznaki = { id: 'RRRR-MM-DD' } (raz zdobyta zostaje na zawsze) i dni = { 'RRRR-MM-DD': 1 }.
   Scalanie dwóch źródeł (storage.js): suma, przy odznakach wcześniejsza data.
   Postęp liczymy z historii, lekcji, mapy Mistrza i słabych punktów, więc odznaki należą się też za to, co było przed tą wersją.
   ZALEGŁE odznaki przyznaje ekran startowy (O.zalegle), z prawdziwą datą i dopiskiem „za wcześniejsze ćwiczenia”. Na końcu sesji,
   lekcji i rundy Mistrza pokazujemy TYLKO odznaki zdobyte w tej chwili – inaczej „W dziesiątkę! bez pomyłki” za dawny zestaw
   pojawiało się pod rundą z błędami (zgłoszenie rodzica 28.12.2026). */
(function () {
  'use strict';

  var O = {}, el = Util.el;

  // ------------------------------------------------------------------ dni i seria

  function dzienOf(d) { function z(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  O.dzis = function () { return dzienOf(new Date()); };
  // dzień przesunięty o n (liczone w południe – zmiana czasu nie przestawia daty)
  O.przesun = function (dzien, n) { var p = dzien.split('-'); return dzienOf(new Date(+p[0], +p[1] - 1, +p[2] + n, 12)); };

  function historia(imie) { return window.Zapis && Zapis.dane ? Zapis.dane.historia.filter(function (h) { return h.imie === imie; }) : []; }
  function profil(imie) { return window.Zapis && Zapis.dane ? Zapis.dziecko(imie) : null; }

  // Dni z ćwiczeniami (zbiór dat): sesje z historii, lekcje i zapisane dni (rundy Mistrza nie trafiają do historii).
  O.dni = function (imie) {
    var d = profil(imie) || {}, w = {}, l = d.lekcje || {};
    historia(imie).forEach(function (h) { w[Postepy.dzienLokalny(h.data)] = 1; });
    [l.ukonczone, l.obejrzane].forEach(function (x) { Object.keys(x || {}).forEach(function (id) { w[x[id]] = 1; }); });
    Object.keys(d.dni || {}).forEach(function (k) { w[k] = 1; });
    Object.keys(w).forEach(function (k) { if (!/^\d{4}-\d\d-\d\d$/.test(k)) delete w[k]; });
    return w;
  };

  function zLekcji(d, dzien) {
    var l = d.lekcje || {};
    return [l.ukonczone, l.obejrzane].some(function (x) { return Object.keys(x || {}).some(function (id) { return x[id] === dzien; }); });
  }

  // { teraz: ile dni z rzędu, najdluzsza, dzis: czy dziś już coś było }
  O.policzSerie = function (dni, dzis) {
    var w = { teraz: 0, najdluzsza: 0, dzis: !!dni[dzis] }, k = dni[dzis] ? dzis : O.przesun(dzis, -1);
    while (dni[k]) { w.teraz++; k = O.przesun(k, -1); }
    Object.keys(dni).forEach(function (x) {
      if (dni[O.przesun(x, -1)]) return;   // tylko początki serii
      var n = 0;
      while (dni[x]) { n++; x = O.przesun(x, 1); }
      w.najdluzsza = Math.max(w.najdluzsza, n);
    });
    return w;
  };
  O.seria = function (imie) { return O.policzSerie(O.dni(imie), O.dzis()); };

  function dniTekst(n) { return n + ' ' + Odmiana.odm(n, 'dzień', 'dni', 'dni'); }
  O.tekstSerii = function (s) {
    if (!s.teraz) return s.najdluzsza > 1 ? 'Zacznij nową serię! Rekord: ' + dniTekst(s.najdluzsza) : 'Zacznij serię dni!';
    if (s.dzis) return s.teraz === 1 ? 'Pierwszy dzień serii!' : dniTekst(s.teraz) + ' z rzędu!';
    return dniTekst(s.teraz) + ' z rzędu – dziś może być ' + (s.teraz + 1);
  };

  // ------------------------------------------------------------------ postęp dziecka

  // Dolicza jeden wpis historii do stanu w (dzialy – zbiór ćwiczonych działów).
  // „W dziesiątkę!”: co najmniej 10 zadań w jednym zestawie, każde dobrze za pierwszym razem i bez podpowiedzi.
  function bezPomylki(h) {
    var zad = h.zadania || [];
    return !h.duza && zad.length >= 10 && zad.every(function (z) { return !z.p && !z.h && !z.poka; });
  }
  function dolicz(w, dzialy, h) {
    var zad = h.zadania || [];
    // zadanie z pokazanym rozwiązaniem liczy się dopiero, gdy dziecko samo zrobiło podobne (poka 2)
    w.zadan += h.duza ? 1 : zad.length ? zad.filter(function (z) { return z.poka !== 1; }).length : h.max || 0;
    w.gwiazdek += h.gwiazdki || 0;
    if (h.rozgrzewka) { w.rozgrzewek++; w.dniR[Postepy.dzienLokalny(h.data)] = 1; w.rozgrzewekDni = Object.keys(w.dniR).length; }
    else dzialy[h.duza ? 'duza' : h.pisemne ? 'pisemne' : h.przestrzen ? 'przestrzen' : h.temat || 'liczenie+'] = 1;
    if (h.duza) w.duze++;
    if (bezPomylki(h)) w.bezBledu++;
    zad.forEach(function (z) { if (z.poka === 2) w.podobne++; });
    w.dzialow = Object.keys(dzialy).length;
  }
  function pusty() { return { zadan: 0, gwiazdek: 0, rozgrzewek: 0, rozgrzewekDni: 0, dniR: {}, bezBledu: 0, podobne: 0, duze: 0, lekcji: 0, pokonane: 0, dzialow: 0, seria: 0, tabliczka: {}, opanowane: 0 }; }
  // Pokonane trudności: [{ klucz, dzien }] – każda raz, od najdawniejszej.
  function pokonane(imie) {
    var op = {};
    ((window.Slabe && Slabe.dziecka(imie).opanowane) || []).forEach(function (o) { var k = Postepy.dzienLokalny(o.data); if (!op[o.klucz] || k < op[o.klucz]) op[o.klucz] = k; });
    return Object.keys(op).map(function (k) { return { klucz: k, dzien: op[k] }; }).sort(function (a, b) { return a.dzien < b.dzien ? -1 : a.dzien > b.dzien ? 1 : 0; });
  }

  // Pierwsza gra w Mistrza tabliczki (ms) albo 0. Starsze zapisy nie mają tej daty: mapę wypełnia też mnożenie w zwykłych zadaniach,
  // więc wtedy jest dowodem tylko u dziecka, które takiego mnożenia nie robiło (najdawniejsza z zapamiętanych odpowiedzi).
  function pierwszyMistrz(imie) {
    var f = window.Mistrz ? Mistrz.fakty(imie) : {}, m = (profil(imie) || {}).mistrz || {};
    if (m.od) return m.od;
    if (m.zZadan) return 0;
    if (historia(imie).some(function (h) { return (h.dzialania || []).indexOf('mnozenie') >= 0 || (h.zadania || []).some(function (z) { return z.typ === 'mnozenie'; }); })) return 0;
    return Object.keys(f).reduce(function (m, k) { var t = f[k] && f[k].n ? f[k].d || 0 : 0; return t && (!m || t < m) ? t : m; }, 0);
  }

  // bez – pomija to, co dziecko właśnie skończyło (patrz O.poAktywnosci): sesja { wpis: id, fakty: mnożenia w niej opanowane,
  // pokonane: klucze słabych punktów z niej }, lekcja { lekcja: true }, runda Mistrza { fakty, pierwszaGra: true }.
  O.stan = function (imie, bez) {
    var d = profil(imie) || {}, w = pusty(), dzialy = {}, dzis = O.dzis();
    bez = bez || {};
    w.seria = O.seria(imie).najdluzsza;
    historia(imie).forEach(function (h) { if (!bez.wpis || h.id !== bez.wpis) dolicz(w, dzialy, h); });
    w.lekcji = Object.keys((d.lekcje && d.lekcje.ukonczone) || {}).length - (bez.lekcja ? 1 : 0);
    w.pokonane = pokonane(imie).filter(function (p) { return p.dzien < dzis || (bez.pokonane || []).indexOf(p.klucz) < 0; }).length;
    if (window.Mistrz) {
      var f = Mistrz.fakty(imie), swieze = bez.fakty || {};
      var umie = function (k) { return Mistrz.opanowany(f[k]) && !swieze[k]; };
      w.opanowane = Mistrz.wszystkieFakty().filter(umie).length;
      for (var n = 2; n <= 10; n++) {
        w.tabliczka[n] = 0;
        for (var m = 1; m <= 10; m++) if (umie(Mistrz.klucz(n, m))) w.tabliczka[n]++;
      }
      if (!bez.pierwszaGra && pierwszyMistrz(imie)) dzialy.mistrz = 1;
    }
    w.dzialow = Object.keys(dzialy).length;
    return w;
  };

  // ------------------------------------------------------------------ lista odznak

  O.GRUPY = [
    ['dni', '🔥 Dzień po dniu'], ['rozgrzewka', '☀️ Rozgrzewki'], ['odkrywanie', '🧭 Odkrywanie'], ['wytrwalosc', '💪 Wytrwałość'],
    ['zadania', '⭐ Zadania i gwiazdki'], ['tabliczka', '✖️ Tabliczka mnożenia']
  ];
  O.LISTA = [];
  function odznaka(id, grupa, rama, nazwa, opis, cel, ile, o) { var x = { id: id, grupa: grupa, rama: rama, nazwa: nazwa, opis: opis, cel: cel, ile: ile, obraz: id }; for (var k in o) x[k] = o[k]; O.LISTA.push(x); }
  function pole(k) { return function (s) { return s[k]; }; }

  odznaka('iskierka', 'dni', 'braz', 'Iskierka', '3 dni ćwiczeń z rzędu', 3, pole('seria'));
  odznaka('ognisko', 'dni', 'srebro', 'Ognisko', '7 dni ćwiczeń z rzędu', 7, pole('seria'));
  odznaka('rakieta', 'dni', 'fiolet', 'Rakieta', '14 dni ćwiczeń z rzędu', 14, pole('seria'));
  odznaka('kometa', 'dni', 'zloto', 'Kometa', '30 dni ćwiczeń z rzędu', 30, pole('seria'));
  odznaka('slonko', 'rozgrzewka', 'braz', 'Dzień dobry!', 'pierwsza codzienna rozgrzewka', 1, pole('rozgrzewek'));
  odznaka('trampki', 'rozgrzewka', 'srebro', 'Świetna forma', 'rozgrzewka w 10 różnych dniach', 10, pole('rozgrzewekDni'));
  odznaka('puchar', 'rozgrzewka', 'zloto', 'Puchar rozgrzewki', 'rozgrzewka w 30 różnych dniach', 30, pole('rozgrzewekDni'));
  odznaka('kompas', 'odkrywanie', 'niebieska', 'Kompas', 'zadania z 5 różnych działów', 5, pole('dzialow'));
  // w klasie 1 jest 12 działów – próg 12 oznaczał „wszystkie co do jednego”
  odznaka('balon', 'odkrywanie', 'zloto', 'Wielka wyprawa', 'zadania z 10 różnych działów', 10, pole('dzialow'));
  odznaka('lupa', 'odkrywanie', 'niebieska', 'Lupa', '3 ukończone lekcje', 3, pole('lekcji'));
  odznaka('sowa', 'odkrywanie', 'zloto', 'Mądra sowa', '10 ukończonych lekcji', 10, pole('lekcji'));
  odznaka('puzzel', 'odkrywanie', 'niebieska', 'Wielkie wyzwanie', 'pierwsze wielkie wyzwanie', 1, pole('duze'));
  odznaka('kielek', 'wytrwalosc', 'zielona', 'Kiełek', 'po obejrzeniu rozwiązania – podobne zadanie zrobione samodzielnie', 1, pole('podobne'));
  odznaka('mur', 'wytrwalosc', 'zielona', 'Hop przez mur', 'coś było trudne, a już jest łatwe', 1, pole('pokonane'));
  odznaka('szczyt', 'wytrwalosc', 'zloto', 'Zdobyty szczyt', '10 trudnych rzeczy, które są już łatwe', 10, pole('pokonane'));
  // osobne id: w wersji 1.4.0 odznaka „tarcza” była już za 6 zadań – te wpisy w profilach pomijamy (nie ma ich na liście)
  odznaka('dziesiatka', 'wytrwalosc', 'niebieska', 'W dziesiątkę!', 'co najmniej 10 zadań w jednym zestawie, wszystkie od razu dobrze i bez podpowiedzi', 1, pole('bezBledu'), { obraz: 'tarcza' });
  odznaka('olowek', 'zadania', 'braz', 'Zaostrzony ołówek', '100 zadań', 100, pole('zadan'));
  odznaka('zeszyt', 'zadania', 'srebro', 'Pełne zeszyty', '500 zadań', 500, pole('zadan'));
  odznaka('skarb', 'zadania', 'zloto', 'Skarbiec', '1000 zadań', 1000, pole('zadan'));
  odznaka('sloik', 'zadania', 'braz', 'Słoik gwiazdek', '25 gwiazdek', 25, pole('gwiazdek'));
  odznaka('ksiezyc', 'zadania', 'srebro', 'Nocne niebo', '100 gwiazdek', 100, pole('gwiazdek'));
  [2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (n) {
    odznaka('tabliczka-' + n, 'tabliczka', n === 10 || n === 2 || n === 5 ? 'braz' : n < 6 ? 'srebro' : 'fiolet', 'Tabliczka × ' + n, 'całe mnożenie przez ' + n + ' na zielono', 10, function (s) { return s.tabliczka[n] || 0; }, { obraz: null, napis: '×' + n });
  });
  odznaka('korona', 'tabliczka', 'zloto', 'Korona tabliczki', 'cała tabliczka mnożenia na zielono', 55, pole('opanowane'));

  O.znajdz = function (id) { return O.LISTA.filter(function (o) { return o.id === id; })[0] || null; };

  // Odznaki, które dziecko widzi: tabliczka mnożenia dopiero, gdy ma Mistrza tabliczki (zdobyte widać zawsze).
  O.widoczne = function (imie) {
    var d = profil(imie), ma = (d && d.odznaki) || {}, mt = !window.Klasy || Klasy.widoczny('btn-mistrz', d);
    return O.LISTA.filter(function (o) { return ma[o.id] || o.grupa !== 'tabliczka' || mt; });
  };

  // Dzień, w którym odznaka naprawdę została zdobyta ('RRRR-MM-DD'), albo null, gdy nie da się go odtworzyć z zapisów.
  O.kiedy = function (imie, o) {
    var d = profil(imie) || {}, w = pusty(), dzialy = {}, wynik = null;
    if (o.grupa === 'dni') {
      var dni = O.dni(imie), n = 0, poprz = null;
      Object.keys(dni).sort().some(function (k) { n = poprz && O.przesun(poprz, 1) === k ? n + 1 : 1; poprz = k; if (n >= o.cel) wynik = k; return !!wynik; });
      return wynik;
    }
    if (o.grupa === 'tabliczka') {   // ostatnia odpowiedź wśród potrzebnych działań
      var f = window.Mistrz ? Mistrz.fakty(imie) : {}, m = +(o.id.split('-')[1] || 0), ost = 0;
      Object.keys(f).forEach(function (k) { if (!m || Mistrz.czynniki(k).indexOf(m) >= 0) ost = Math.max(ost, (f[k] && f[k].d) || 0); });
      return ost ? Postepy.dzienLokalny(new Date(ost).toISOString()) : null;
    }
    if (o.id === 'lupa' || o.id === 'sowa') {
      var u = (d.lekcje && d.lekcje.ukonczone) || {};
      return Object.keys(u).map(function (k) { return u[k]; }).sort()[o.cel - 1] || null;
    }
    if (o.id === 'mur' || o.id === 'szczyt') { var p = pokonane(imie)[o.cel - 1]; return p ? p.dzien : null; }
    var wpisy = historia(imie).slice(), pm = pierwszyMistrz(imie);
    if (pm) wpisy.push({ mistrz: true, data: new Date(pm).toISOString() });   // Mistrz tabliczki to też dział (kompas, balon)
    wpisy.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; }).some(function (h) {
      if (h.mistrz) { dzialy.mistrz = 1; w.dzialow = Object.keys(dzialy).length; } else dolicz(w, dzialy, h);
      if (o.ile(w) >= o.cel) wynik = Postepy.dzienLokalny(h.data);
      return !!wynik;
    });
    return wynik;
  };

  // Za co dokładnie – tam, gdzie sam opis nie wystarcza (który zestaw, która trudność).
  O.zaCo = function (imie, o) {
    if (o.id === 'mur') { var p = pokonane(imie)[0]; return p ? 'już łatwe: ' + Slabe.opis(p.klucz) : ''; }
    if (o.id !== 'dziesiatka') return '';
    var h = historia(imie).slice().sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; }).filter(bezPomylki)[0];
    if (!h) return '';
    var t = h.temat && window.Tematy && Tematy.def(h.temat);
    var co = h.pisemne ? 'liczenie pisemne' : h.przestrzen ? 'myślenie przestrzenne' : t ? t.nazwa.toLowerCase()
      : (h.dzialania || []).map(function (x) { return { dodawanie: 'dodawanie', odejmowanie: 'odejmowanie', mnozenie: 'mnożenie', dzielenie: 'dzielenie' }[x] || x; }).join(', ') || 'liczenie';
    var n = (h.zadania || []).length;
    return 'zestaw: ' + co + ', ' + n + ' ' + Odmiana.odm(n, 'zadanie', 'zadania', 'zadań');
  };

  // Sprawdza, co się należy, zapisuje nowe odznaki w profilu (z prawdziwą datą zdobycia) i je zwraca.
  // Tabliczka domknięta w przerwanym zestawie czeka na jego koniec – inaczej odznaka wyskoczyłaby pod czymś innym.
  function bezPrzerwanego(imie) { var s = Zapis.sesjaWToku && Zapis.sesjaWToku(imie); return { fakty: s && s.opanowane }; }
  O.sprawdz = function (imie) {
    var d = profil(imie);
    if (!d) return [];
    var ma = d.odznaki || {}, s = O.stan(imie, bezPrzerwanego(imie)), dzis = O.dzis();
    var nowe = O.LISTA.filter(function (o) { return !ma[o.id] && o.ile(s) >= o.cel; });
    if (!nowe.length) return nowe;
    nowe.forEach(function (o) { var k = O.kiedy(imie, o); ma[o.id] = k && k < dzis ? k : dzis; });
    d.odznaki = ma;
    Zapis.zapisz('profile');
    return nowe;
  };

  // Odznaki należne za wcześniejsze ćwiczenia: przyznawane na ekranie startowym, zanim dziecko zacznie coś nowego. Czekają w d.odznakiNowe,
  // aż dziecko otworzy ekran odznak. Przy okazji poprawia daty zapisane przez wersję 1.4.0 (dzień przyznania zamiast dnia zdobycia).
  O.zalegle = function (imie) {
    var d = profil(imie), zmiana = false;
    if (!d) return [];
    // dni z lekcji na stałe: powtórzona lekcja może dostać nową datę, a dzień ma zostać w serii
    Object.keys(O.dni(imie)).forEach(function (k) {
      if ((d.dni && d.dni[k]) || !zLekcji(d, k)) return;
      d.dni = d.dni || {}; d.dni[k] = 1; zmiana = true;
    });
    O.LISTA.forEach(function (o) {
      if (!d.odznaki || !d.odznaki[o.id] || o.grupa === 'tabliczka') return;
      var k = O.kiedy(imie, o);
      if (k && k < d.odznaki[o.id]) { d.odznaki[o.id] = k; zmiana = true; }
    });
    var nowe = O.sprawdz(imie);
    odloz(d, nowe);
    if (zmiana || nowe.length) Zapis.zapisz('profile');
    return nowe;
  };
  function odloz(d, lista) { if (lista.length) d.odznakiNowe = (d.odznakiNowe || []).concat(lista.map(function (o) { return o.id; })); }

  // Po skończonej sesji, lekcji albo rundzie Mistrza: zapisz dzień i zwróć odznaki zdobyte WŁAŚNIE TERAZ (starsze trafiają do zaległych).
  // co – co się skończyło: { wpis, fakty, pokonane }, { lekcja: czy zrobiona pierwszy raz } albo { fakty, pierwszaGra } (O.stan). „Teraz” znaczy: bez tego jeszcze by się nie należała.
  // Sama dzisiejsza data nie wystarcza – dzisiejszy zestaw z drugiego urządzenia mógł dojść między startem a końcem rundy (uwaga Gemini).
  O.poAktywnosci = function (imie, co) {
    var d = profil(imie), dzis = O.dzis();
    if (!d) return [];
    if (!d.dni || !d.dni[dzis]) { d.dni = d.dni || {}; d.dni[dzis] = 1; Zapis.zapisz('profile'); }
    var nowe = O.sprawdz(imie), przed = nowe.length ? O.stan(imie, co) : null;
    var stare = nowe.filter(function (o) { return o.grupa === 'dni' ? d.odznaki[o.id] !== dzis : o.ile(przed) >= o.cel; });
    odloz(d, stare);
    if (stare.length) Zapis.zapisz('profile');
    return nowe.filter(function (o) { return stare.indexOf(o) < 0; });
  };

  // Scalanie profili (storage.js): suma dni; suma odznak z wcześniejszą datą.
  O.scal = function (a, b) {
    if (b.dni) { a.dni = a.dni || {}; Object.keys(b.dni).forEach(function (k) { a.dni[k] = 1; }); }
    if (b.odznaki) { a.odznaki = a.odznaki || {}; Object.keys(b.odznaki).forEach(function (k) { if (!a.odznaki[k] || b.odznaki[k] < a.odznaki[k]) a.odznaki[k] = b.odznaki[k]; }); }
    if (b.odznakiNowe) a.odznakiNowe = (a.odznakiNowe || []).concat(b.odznakiNowe.filter(function (k) { return (a.odznakiNowe || []).indexOf(k) < 0; }));
    return a;
  };

  // ------------------------------------------------------------------ wygląd

  O.svg = function (o, klasa) {
    var r = window.OdznakiRysunki, srodek = o.napis
      ? '<text x="60" y="' + (o.napis.length > 2 ? 67 : 69) + '" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="' + (o.napis.length > 2 ? 31 : 38) + '" fill="#232a36">' + o.napis + '</text>'
      : (r && r.OBRAZKI[o.obraz]) || '';
    return '<svg class="od-svg' + (klasa ? ' ' + klasa : '') + '" viewBox="0 0 120 140" aria-hidden="true">' + ((r && r.RAMY[o.rama]) || '') + srodek + '</svg>';
  };
  function data(d) { var p = String(d).split('-'); return p.length === 3 ? +p[2] + '.' + p[1] + '.' + p[0] : ''; }

  // Pod przyciskiem rozgrzewki: seria dni i liczba odznak (oba prowadzą na ekran odznak).
  O.paski = function (imie, powrot) {
    var s = O.seria(imie), d = profil(imie) || {}, n = O.LISTA.filter(function (o) { return (d.odznaki || {})[o.id]; }).length, czeka = !!(d.odznakiNowe && d.odznakiNowe.length);
    var idz = function () { O.pokaz(imie, powrot); };
    return el('div', { class: 'od-paski' }, [
      el('button', { type: 'button', id: 'btn-seria', class: 'btn od-pasek' + (s.dzis ? ' od-dzis' : ''), text: '🔥 ' + O.tekstSerii(s), onclick: idz }),
      el('button', { type: 'button', id: 'btn-odznaki', class: 'btn od-pasek', text: '🏅 Odznaki' + (n ? ': ' + n : '') + (czeka ? ' ✨ nowe!' : ''), onclick: idz })
    ]);
  };

  // „Nowa odznaka!” – karta na koniec sesji, lekcji i rundy Mistrza. null, gdy nic nowego.
  O.kartaNowych = function (nowe, imie) {
    if (!nowe || !nowe.length) return null;
    return el('div', { class: 'karta od-nowe', role: 'status' }, [
      el('h2', { text: nowe.length === 1 ? '🎉 Nowa odznaka!' : '🎉 Nowe odznaki!' }),
      el('div', { class: 'od-rzad' }, nowe.map(function (o) {
        return el('div', { class: 'od-odznaka od-jest' }, [el('span', { class: 'od-rys', html: O.svg(o) }), el('b', { text: o.nazwa }), el('small', { text: o.opis }), imie && O.zaCo(imie, o) ? el('small', { class: 'od-zaco', text: O.zaCo(imie, o) }) : null]);
      }))
    ]);
  };

  // Ostatnie 14 dni: gwiazdka przy dniach z ćwiczeniami.
  var DNI = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'so'];
  O.pasekDni = function (imie, ile) {
    var dni = O.dni(imie), dzis = O.dzis(), box = el('div', { class: 'od-dni', role: 'img' }), razem = 0;
    for (var i = ile - 1; i >= 0; i--) {
      var k = O.przesun(dzis, -i), p = k.split('-'), jest = !!dni[k];
      if (jest) razem++;
      box.appendChild(el('span', { class: 'od-dzien' + (jest ? ' od-byl' : '') + (i === 0 ? ' od-teraz' : '') }, [
        el('small', { text: DNI[new Date(+p[0], +p[1] - 1, +p[2], 12).getDay()] }), el('b', { text: jest ? '★' : '·' }), el('small', { text: String(+p[2]) })]));
    }
    box.setAttribute('aria-label', 'Dni z ćwiczeniami w ostatnich ' + ile + ' dniach: ' + razem);
    return box;
  };

  O.render = function (kont, imie) {
    kont.innerHTML = '';
    O.zalegle(imie);
    var d = profil(imie) || {}, swieze = d.odznakiNowe || [];   // zaległe, których dziecko jeszcze nie widziało
    if (d.odznakiNowe) { delete d.odznakiNowe; Zapis.zapisz('profile'); }
    var ma = d.odznaki || {}, s = O.stan(imie, bezPrzerwanego(imie)), se = O.seria(imie), lista = O.widoczne(imie);
    kont.appendChild(el('div', { class: 'karta od-seria' }, [
      el('h2', { text: '🔥 ' + O.tekstSerii(se) }),
      O.pasekDni(imie, 14),
      el('p', { class: 'drobny', text: 'Liczy się każdy dzień, w którym skończysz zadania, lekcję albo rundę Mistrza tabliczki.' + (se.najdluzsza > 1 ? ' Najdłuższa seria: ' + dniTekst(se.najdluzsza) + '.' : '') })
    ]));
    var n = lista.filter(function (o) { return ma[o.id]; }).length;
    kont.appendChild(el('p', { class: 'od-licznik', text: n ? 'Zdobyte odznaki: ' + n + ' z ' + lista.length : 'Tu pojawią się Twoje odznaki. Pierwsza czeka za rozgrzewkę! ☀️' }));
    if (swieze.length) kont.appendChild(el('p', { class: 'od-zalegle', text: '✨ Zaznaczone na żółto to odznaki za wcześniejsze ćwiczenia.' }));
    if (ma.tarcza && !ma.dziesiatka) kont.appendChild(el('p', { class: 'drobny od-zasada', text: 'Odznaka „W dziesiątkę!” ma nową zasadę: co najmniej 10 zadań w jednym zestawie. Wcześniej wystarczało 6, a to było za łatwe.' }));
    O.GRUPY.forEach(function (g) {
      var l = lista.filter(function (o) { return o.grupa === g[0]; });
      if (!l.length) return;
      kont.appendChild(el('div', { class: 'karta' }, [
        el('h2', { text: g[1] }),
        el('div', { class: 'od-rzad' }, l.map(function (o) {
          var jest = ma[o.id], ile = Math.min(o.cel, o.ile(s));
          return el('div', { class: 'od-odznaka' + (jest ? ' od-jest' : ' od-brak') + (swieze.indexOf(o.id) >= 0 ? ' od-swieza' : ''), 'data-odznaka': o.id }, [
            el('span', { class: 'od-rys', html: O.svg(o) }), el('b', { text: o.nazwa }), el('small', { text: o.opis }),
            jest && O.zaCo(imie, o) ? el('small', { class: 'od-zaco', text: O.zaCo(imie, o) }) : null,
            jest ? el('small', { class: 'od-kiedy', text: '✔ ' + data(jest) })
              : el('small', { class: 'od-postep' }, [el('span', { class: 'od-tor' }, [el('span', { style: 'width:' + Math.round(ile / o.cel * 100) + '%' })]), el('span', { text: ile + ' z ' + o.cel })])
          ]);
        }))
      ]));
    });
  };

  O.pokaz = function (imie, powrot) {
    var kont = document.getElementById('odznaki-tresc');
    if (!kont || !imie) return;
    O.powrot = powrot || 'start';
    document.getElementById('odznaki-imie').textContent = imie;
    O.render(kont, imie);
    App.pokazEkran('odznaki');
  };

  // Panel rodzica: krótki opis przy dziecku.
  O.kartaPanelu = function (imie) {
    var se = O.seria(imie), s = O.stan(imie), d = profil(imie) || {}, zd = O.LISTA.filter(function (o) { return (d.odznaki || {})[o.id]; });
    return el('div', { class: 'karta od-panel' }, [
      el('h2', { text: '🔥 Seria dni i odznaki' }),
      el('p', { text: 'Teraz: ' + (se.teraz ? dniTekst(se.teraz) + ' z rzędu' : 'brak serii') + ' · najdłuższa seria: ' + dniTekst(se.najdluzsza) + ' · rozgrzewki: ' + s.rozgrzewek + ' · odznaki: ' + zd.length + ' z ' + O.widoczne(imie).length }),
      O.pasekDni(imie, 14),
      zd.length ? el('p', { class: 'drobny', text: 'Zdobyte: ' + zd.map(function (o) { return '„' + o.nazwa + '”'; }).join(', ') + '.' }) : null
    ].filter(Boolean));
  };

  window.Odznaki = O;
})();
