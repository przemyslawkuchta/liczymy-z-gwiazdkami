/* odznaki.js – 🔥 seria dni i 🏅 odznaki (prośba rodzica 15.12.2026). Rysunki: odznaki-rysunki.js.
   Seria: kolejne dni, w których dziecko skończyło cokolwiek – zadania, lekcję albo rundę Mistrza tabliczki. Dzisiejszy brak nie zrywa serii
   (jest czas do wieczora). Przerwa nic nie zabiera: odznaki i najdłuższa seria zostają. Bez rankingu i porównań z innymi dziećmi.
   Zapis w profilu dziecka: odznaki = { id: 'RRRR-MM-DD' } (raz zdobyta zostaje na zawsze) i dni = { 'RRRR-MM-DD': 1 }.
   Scalanie dwóch źródeł (storage.js): suma, przy odznakach wcześniejsza data.
   Postęp liczymy z historii, lekcji, mapy Mistrza i słabych punktów, więc odznaki należą się też za to, co było przed tą wersją. */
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
    if (!s.teraz) return 'Zacznij serię dni!';
    if (s.dzis) return s.teraz === 1 ? 'Pierwszy dzień serii!' : dniTekst(s.teraz) + ' z rzędu!';
    return dniTekst(s.teraz) + ' z rzędu – dziś może być ' + (s.teraz + 1);
  };

  // ------------------------------------------------------------------ postęp dziecka

  O.stan = function (imie) {
    var d = profil(imie) || {}, w = { zadan: 0, gwiazdek: 0, rozgrzewek: 0, bezBledu: 0, podobne: 0, duze: 0, lekcji: 0, pokonane: 0, dzialow: 0, seria: O.seria(imie).najdluzsza, tabliczka: {}, opanowane: 0 };
    var dzialy = {};
    historia(imie).forEach(function (h) {
      var zad = h.zadania || [];
      w.zadan += h.duza ? 1 : zad.length || h.max || 0;
      w.gwiazdek += h.gwiazdki || 0;
      if (h.rozgrzewka) w.rozgrzewek++;
      else dzialy[h.duza ? 'duza' : h.pisemne ? 'pisemne' : h.przestrzen ? 'przestrzen' : h.temat || 'liczenie+'] = 1;
      if (h.duza) { w.duze++; if (zad[0] && !zad[0].h && zad[0].pol && zad[0].odRazu === zad[0].pol) w.bezBledu++; }
      else if (zad.length >= 6 && zad.every(function (z) { return !z.p && !z.h; })) w.bezBledu++;
      zad.forEach(function (z) { if (z.poka === 2) w.podobne++; });
    });
    w.lekcji = Object.keys((d.lekcje && d.lekcje.ukonczone) || {}).length;
    var op = {};
    ((window.Slabe && Slabe.dziecka(imie).opanowane) || []).forEach(function (o) { op[o.klucz] = 1; });
    w.pokonane = Object.keys(op).length;
    if (window.Mistrz) {
      var f = Mistrz.fakty(imie), jest = false;
      w.opanowane = Mistrz.podsumowanie(imie).opanowane;
      for (var n = 2; n <= 10; n++) {
        w.tabliczka[n] = 0;
        for (var m = 1; m <= 10; m++) { var x = f[Mistrz.klucz(n, m)]; if (x && x.n) jest = true; if (Mistrz.opanowany(x)) w.tabliczka[n]++; }
      }
      if (jest) dzialy.mistrz = 1;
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
  odznaka('trampki', 'rozgrzewka', 'srebro', 'Świetna forma', '10 rozgrzewek', 10, pole('rozgrzewek'));
  odznaka('puchar', 'rozgrzewka', 'zloto', 'Puchar rozgrzewki', '30 rozgrzewek', 30, pole('rozgrzewek'));
  odznaka('kompas', 'odkrywanie', 'niebieska', 'Kompas', 'zadania z 5 różnych działów', 5, pole('dzialow'));
  odznaka('balon', 'odkrywanie', 'zloto', 'Wielka wyprawa', 'zadania z 12 różnych działów', 12, pole('dzialow'));
  odznaka('lupa', 'odkrywanie', 'niebieska', 'Lupa', '3 ukończone lekcje', 3, pole('lekcji'));
  odznaka('sowa', 'odkrywanie', 'zloto', 'Mądra sowa', '10 ukończonych lekcji', 10, pole('lekcji'));
  odznaka('puzzel', 'odkrywanie', 'niebieska', 'Wielkie wyzwanie', 'pierwsze wielkie wyzwanie', 1, pole('duze'));
  odznaka('kielek', 'wytrwalosc', 'zielona', 'Kiełek', 'po obejrzeniu rozwiązania – podobne zadanie zrobione samodzielnie', 1, pole('podobne'));
  odznaka('mur', 'wytrwalosc', 'zielona', 'Hop przez mur', 'coś było trudne, a już jest łatwe', 1, pole('pokonane'));
  odznaka('szczyt', 'wytrwalosc', 'zloto', 'Zdobyty szczyt', '10 trudnych rzeczy, które są już łatwe', 10, pole('pokonane'));
  odznaka('tarcza', 'wytrwalosc', 'niebieska', 'W dziesiątkę!', 'cały zestaw bez pomyłki i bez podpowiedzi', 1, pole('bezBledu'));
  odznaka('olowek', 'zadania', 'braz', 'Zaostrzony ołówek', '100 zadań', 100, pole('zadan'));
  odznaka('zeszyt', 'zadania', 'srebro', 'Pełne zeszyty', '500 zadań', 500, pole('zadan'));
  odznaka('skarb', 'zadania', 'zloto', 'Skarbiec', '1000 zadań', 1000, pole('zadan'));
  odznaka('sloik', 'zadania', 'srebro', 'Słoik gwiazdek', '25 gwiazdek', 25, pole('gwiazdek'));
  odznaka('ksiezyc', 'zadania', 'zloto', 'Nocne niebo', '100 gwiazdek', 100, pole('gwiazdek'));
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

  // Sprawdza, co się należy, zapisuje nowe odznaki w profilu i je zwraca.
  O.sprawdz = function (imie) {
    var d = profil(imie);
    if (!d) return [];
    var ma = d.odznaki || {}, s = O.stan(imie), dzis = O.dzis();
    var nowe = O.LISTA.filter(function (o) { return !ma[o.id] && o.ile(s) >= o.cel; });
    if (!nowe.length) return nowe;
    nowe.forEach(function (o) { ma[o.id] = dzis; });
    d.odznaki = ma;
    Zapis.zapisz('profile');
    return nowe;
  };

  // Po skończonej sesji, lekcji albo rundzie Mistrza: zapisz dzień i sprawdź odznaki.
  O.poAktywnosci = function (imie) {
    var d = profil(imie), dzis = O.dzis();
    if (!d) return [];
    if (!d.dni || !d.dni[dzis]) { d.dni = d.dni || {}; d.dni[dzis] = 1; Zapis.zapisz('profile'); }
    return O.sprawdz(imie);
  };

  // Scalanie profili (storage.js): suma dni; suma odznak z wcześniejszą datą.
  O.scal = function (a, b) {
    if (b.dni) { a.dni = a.dni || {}; Object.keys(b.dni).forEach(function (k) { a.dni[k] = 1; }); }
    if (b.odznaki) { a.odznaki = a.odznaki || {}; Object.keys(b.odznaki).forEach(function (k) { if (!a.odznaki[k] || b.odznaki[k] < a.odznaki[k]) a.odznaki[k] = b.odznaki[k]; }); }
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
    var s = O.seria(imie), ma = (profil(imie) || {}).odznaki || {}, st = O.stan(imie), n = 0, czeka = false;
    O.LISTA.forEach(function (o) { if (ma[o.id]) n++; else if (o.ile(st) >= o.cel) { n++; czeka = true; } });   // należne za wcześniejszą pracę – przyzna je ekran odznak
    var idz = function () { O.pokaz(imie, powrot); };
    return el('div', { class: 'od-paski' }, [
      el('button', { type: 'button', id: 'btn-seria', class: 'btn od-pasek' + (s.dzis ? ' od-dzis' : ''), text: '🔥 ' + O.tekstSerii(s), onclick: idz }),
      el('button', { type: 'button', id: 'btn-odznaki', class: 'btn od-pasek', text: '🏅 Odznaki' + (n ? ': ' + n : '') + (czeka ? ' ✨ nowe!' : ''), onclick: idz })
    ]);
  };

  // „Nowa odznaka!” – karta na koniec sesji, lekcji i rundy Mistrza. null, gdy nic nowego.
  O.kartaNowych = function (nowe) {
    if (!nowe || !nowe.length) return null;
    return el('div', { class: 'karta od-nowe', role: 'status' }, [
      el('h2', { text: nowe.length === 1 ? '🎉 Nowa odznaka!' : '🎉 Nowe odznaki!' }),
      el('div', { class: 'od-rzad' }, nowe.map(function (o) {
        return el('div', { class: 'od-odznaka od-jest' }, [el('span', { class: 'od-rys', html: O.svg(o) }), el('b', { text: o.nazwa }), el('small', { text: o.opis })]);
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
    var swieze = O.sprawdz(imie).map(function (o) { return o.id; });   // także za to, co dziecko zrobiło przed wprowadzeniem odznak
    var d = profil(imie) || {}, ma = d.odznaki || {}, s = O.stan(imie), se = O.seria(imie), lista = O.widoczne(imie);
    kont.appendChild(el('div', { class: 'karta od-seria' }, [
      el('h2', { text: '🔥 ' + O.tekstSerii(se) }),
      O.pasekDni(imie, 14),
      el('p', { class: 'drobny', text: 'Liczy się każdy dzień, w którym skończysz zadania, lekcję albo rundę Mistrza tabliczki.' + (se.najdluzsza > 1 ? ' Najdłuższa seria: ' + dniTekst(se.najdluzsza) + '.' : '') })
    ]));
    var n = lista.filter(function (o) { return ma[o.id]; }).length;
    kont.appendChild(el('p', { class: 'od-licznik', text: n ? 'Zdobyte odznaki: ' + n + ' z ' + lista.length : 'Tu pojawią się Twoje odznaki. Pierwsza czeka za rozgrzewkę! ☀️' }));
    O.GRUPY.forEach(function (g) {
      var l = lista.filter(function (o) { return o.grupa === g[0]; });
      if (!l.length) return;
      kont.appendChild(el('div', { class: 'karta' }, [
        el('h2', { text: g[1] }),
        el('div', { class: 'od-rzad' }, l.map(function (o) {
          var jest = ma[o.id], ile = Math.min(o.cel, o.ile(s));
          return el('div', { class: 'od-odznaka' + (jest ? ' od-jest' : ' od-brak') + (swieze.indexOf(o.id) >= 0 ? ' od-swieza' : ''), 'data-odznaka': o.id }, [
            el('span', { class: 'od-rys', html: O.svg(o) }), el('b', { text: o.nazwa }), el('small', { text: o.opis }),
            jest ? el('small', { class: 'od-kiedy', text: (swieze.indexOf(o.id) >= 0 ? 'nowa! ' : '✔ ') + data(jest) })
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
