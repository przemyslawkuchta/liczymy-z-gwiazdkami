/* tests-mistrz.js – testy działu „Mistrz tabliczki” (js/mistrz.js).
   Uruchamiane z tests.js przez window.TestyMistrza({ grupa, test, ok, rowne }). */
(function () {
  'use strict';

  window.TestyMistrza = function (T) {
    var grupa = T.grupa, test = T.test, ok = T.ok, rowne = T.rowne;
    grupa('Mistrz tabliczki (mistrz.js)');
    if (!window.Mistrz) { test('plik js/mistrz.js wczytany', function () { ok(false, 'brak window.Mistrz'); }); return; }
    var M = window.Mistrz;

    // Tymczasowe dane z dwójką dzieci; zapis do profilu tylko liczony, nie wysyłany.
    function zDanymi(fn) {
      var stareDane = Zapis.dane, staryZapisz = Zapis.zapisz, zapisy = [];
      Zapis.dane = { profile: { dzieci: [{ imie: 'Ola', ustawienia: null }, { imie: 'Kuba', ustawienia: null }] }, ustawienia: {}, historia: [], sesje: {} };
      Zapis.zapisz = function (k) { zapisy.push(k); };
      try { fn(zapisy); } finally { Zapis.dane = stareDane; Zapis.zapisz = staryZapisz; }
    }

    test('3 × 4 i 4 × 3 to jeden fakt; razem 55 faktów 1–10', function () {
      rowne(M.klucz(3, 4), '3x4'); rowne(M.klucz(4, 3), '3x4'); rowne(M.klucz(7, 7), '7x7');
      var w = M.wszystkieFakty();
      rowne(w.length, 55);
      rowne(w.filter(function (k, i) { return w.indexOf(k) !== i; }).length, 0, 'bez powtórzeń');
      rowne(M.czynniki('6x9'), [6, 9]);
    });

    test('opanowanie: szybka dobra odpowiedź podnosi bardziej niż wolna, błąd obniża; ✓ od 85%', function () {
      var szybko = M.poOdpowiedzi(null, true, 2000, 1, 1), wolno = M.poOdpowiedzi(null, true, 20000, 1, 1), sesja = M.poOdpowiedzi(null, true, null, 1, 1);
      ok(szybko.p > sesja.p && sesja.p > wolno.p && wolno.p > 0, 'szybko ' + szybko.p + ' > sesja ' + sesja.p + ' > wolno ' + wolno.p);
      rowne([szybko.n, szybko.ok, szybko.zle, szybko.d], [1, 1, 0, 1]);
      var zle = M.poOdpowiedzi(szybko, false, 3000, 1, 2);
      ok(zle.p < szybko.p, 'błąd obniża');
      rowne([zle.n, zle.ok, zle.zle], [2, 1, 1]);
      var f = null;
      for (var i = 0; i < 4; i++) f = M.poOdpowiedzi(f, true, 2000, 1, 1);
      ok(!M.opanowany(f), '4 szybkie odpowiedzi to jeszcze nie ✓ (' + f.p + ')');
      f = M.poOdpowiedzi(f, true, 2000, 1, 1);
      ok(M.opanowany(f), '5 szybkich z rzędu – opanowane (' + f.p + ')');
      var slabo = M.poOdpowiedzi(null, true, null, 0.5, 1);
      ok(slabo.p < sesja.p, 'poziom 1 (wybór odpowiedzi) liczy się słabiej');
      ok(!M.opanowany(null) && !M.opanowany({ p: 1, n: 0 }), 'nieruszone nie jest opanowane');
    });

    test('kolor: 12 stopni od czerwonego (0°) przez żółty do zielonego (120°); nieruszone – brak koloru (szare)', function () {
      rowne(M.stopien(null), null); rowne(M.kolor({ p: 0.5, n: 0 }), null);
      rowne(M.stopien({ p: 0, n: 1 }), 0); rowne(M.stopien({ p: 1, n: 3 }), 11);
      rowne(M.kolor({ p: 0, n: 1 }).odcien, 0); rowne(M.kolor({ p: 1, n: 1 }).odcien, 120);
      var pol = M.kolor({ p: 0.5, n: 1 }).odcien;
      ok(pol >= 50 && pol <= 70, 'połowa – żółty (12 stopni: środek między 55° a 65°), jest ' + pol);
      var odcienie = [];
      for (var p = 0; p <= 1.0001; p += 0.01) { var h = M.kolor({ p: p, n: 1 }).odcien; if (odcienie.indexOf(h) < 0) odcienie.push(h); }
      rowne(odcienie.length, 12, 'dokładnie 12 odcieni');
      ok(odcienie.every(function (h, i) { return !i || h > odcienie[i - 1]; }), 'rosnąco');
    });

    test('zapis w profilu dziecka: osobno dla każdego, brak pola = nic nie ćwiczone', function () {
      zDanymi(function (zapisy) {
        rowne(M.fakty('Ola'), {}, 'stare dane bez pola „mistrz”');
        rowne(M.podsumowanie('Ola'), { opanowane: 0, cwiczone: 0, razem: 55 });
        M.zapiszOdpowiedz('Ola', 4, 3, true, 1500);
        M.zapiszOdpowiedz('Ola', 3, 4, true, 1500);
        ok(Zapis.dziecko('Ola').mistrz.f['3x4'].n === 2, 'obie kolejności do jednego faktu');
        rowne(M.fakty('Kuba'), {}, 'inne dziecko bez zmian');
        ok(zapisy.indexOf('profile') >= 0, 'zapis profilu');
        rowne(M.zapiszOdpowiedz('Ola', 11, 3, true, 1000), null, 'poza 1–10 – pomijane');
        rowne(M.zapiszOdpowiedz('Ola', 0, 3, true, 1000), null, '× 0 – pomijane');
        rowne(M.zapiszOdpowiedz(null, 2, 3, true, 1000), null, 'bez imienia – nic');
        rowne(M.podsumowanie('Ola').cwiczone, 1);
      });
    });

    test('zwykła sesja: liczy się tylko pierwsza próba liczbowego mnożenia (bez dzielenia, treści, zagadek, pisemnych)', function () {
      zDanymi(function () {
        var s = { imie: 'Ola', zadania: [
          { typ: 'mnozenie', a: 6, b: 7, proby: 0 },                 // dobrze za pierwszym razem
          { typ: 'mnozenie', a: 8, b: 9, proby: 1 },                 // źle (proby właśnie 1)
          { typ: 'dzielenie', a: 56, b: 7, proby: 0 },               // dzielenie – nie
          { typ: 'mnozenie', a: 2, b: 5, proby: 0, tekst: true },    // z treścią – nie
          { typ: 'mnozenie', a: 3, b: 3, proby: 0, zagadka: true },  // zagadka – nie
          { typ: 'mnozenie', a: 4, b: 4, proby: 2 },                 // druga poprawka – nie
          { typ: 'mnozenie', a: 5, b: 5, proby: 1 }                  // dobrze po poprawce – nie
        ] };
        rowne(M.zSesji(s, { dobre: [0, 2, 3, 4, 6], zle: [1, 5] }), 2);
        var f = M.fakty('Ola');
        rowne(Object.keys(f).sort(), ['6x7', '8x9']);
        ok(f['6x7'].p > 0 && f['8x9'].zle === 1, 'dobra podnosi, zła liczona jako błąd');
        rowne(M.zSesji({ imie: 'Ola', pisemne: {}, zadania: [{ typ: 'mnozenie', a: 2, b: 2, proby: 0 }] }, { dobre: [0], zle: [] }), 0, 'liczenie pisemne – nie');
        rowne(M.zSesji({ imie: 'Ola', temat: 'zegar', zadania: [{ typ: 'mnozenie', a: 2, b: 2, proby: 0 }] }, { dobre: [0], zle: [] }), 0, 'tematy – nie');
      });
    });

    test('liczydło: dobry wynik policzony na liczydle nie podnosi opanowania (sesja i powtórka w Mistrzu)', function () {
      zDanymi(function () {
        // sesja: ruch koralików oznacza najbliższe wpisane zadanie, tylko jedno
        var s = { imie: 'Ola', zadania: [
          { typ: 'mnozenie', a: 6, b: 7, proby: 0 }, { typ: 'mnozenie', a: 3, b: 4, proby: 0 }, { typ: 'mnozenie', a: 8, b: 9, proby: 1 }] };
        Session.poWpisaniu(s, 0);
        ok(!s.zadania[0].liczydlo, 'bez ruchu koralików – nie oznacza');
        Session.liczydloRuch(s); Session.poWpisaniu(s, 1); Session.poWpisaniu(s, 0);
        ok(s.zadania[1].liczydlo && !s.zadania[0].liczydlo, 'oznaczone tylko zadanie wpisane zaraz po liczydle');
        s.zadania[2].liczydlo = true;
        rowne(M.zSesji(s, { dobre: [0, 1], zle: [2] }), 2, '6×7 dobrze bez liczydła, 8×9 błąd (liczy się mimo liczydła)');
        var f = M.fakty('Ola');
        ok(f['6x7'] && f['6x7'].p > 0, 'bez liczydła podnosi');
        ok(!f['3x4'], 'na liczydle – nie zapisane');
        ok(f['8x9'] && f['8x9'].zle === 1, 'błąd zapisany');
        // Mistrz: powtórka policzona na liczydle
        var kont = document.createElement('div'); kont.id = 'mistrz-tresc'; kont.style.display = 'none'; document.body.appendChild(kont);
        var stareSounds = window.Sounds; window.Sounds = { dobrze: function () {}, zle: function () {} };
        var stareEkran = document.body.dataset.ekran;
        try {
          document.body.dataset.ekran = 'mistrz';
          M.stan.imie = 'Ola'; M.stan.liczba = 10; M.stan.tabliczki = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
          M.zacznij();
          var R = M.stan.runda, q = R.pytania[0];
          M.odpowiedz(String(q.a * q.b + 1), 1500); M.dalej();
          while (!R.pytania[R.i].powtorka) { var x = R.pytania[R.i]; M.odpowiedz(String(x.a * x.b), 2000); M.dalej(); }
          var przed = JSON.stringify(M.fakty('Ola')[q.k]);
          document.dispatchEvent(new CustomEvent('liczydlo-ruch'));
          M.odpowiedz(String(q.a * q.b), 1500);
          rowne(JSON.stringify(M.fakty('Ola')[q.k]), przed, 'powtórka na liczydle – bez zmiany koloru');
          M.dalej();
          ok(!R.liczydlo, 'następne pytanie – znów bez znacznika liczydła');
        } finally {
          window.Sounds = stareSounds; M.stan.runda = null; kont.remove();
          if (stareEkran == null) delete document.body.dataset.ekran; else document.body.dataset.ekran = stareEkran;
          Abacus.zablokuj('mistrz', false);
        }
      });
    });

    test('app.js wywołuje Mistrz.zSesji po sprawdzeniu sesji', function () {
      var xhr = new XMLHttpRequest(); xhr.open('GET', 'js/app.js', false); xhr.send();
      var t = xhr.responseText, i = t.indexOf('var r = Session.sprawdz(App.sesja);');
      ok(i >= 0 && t.indexOf('Mistrz.zSesji(App.sesja, r)', i) > i && t.indexOf('Mistrz.zSesji(App.sesja, r)', i) - i < 300, 'wywołanie zaraz po Session.sprawdz');
    });

    test('losowanie rundy: ważone słabością, bez powtórzeń w rundzie, nigdy dwa razy z rzędu', function () {
      var los = Util.zZiarnem(7), fakty = {};
      M.wszystkieFakty().forEach(function (k) { fakty[k] = { p: 0.95, n: 5 }; });
      fakty['7x8'] = { p: 0.05, n: 4 }; fakty['6x9'] = { p: 0.1, n: 4 };
      var ile = { '7x8': 0, '6x9': 0, inne: 0 }, rund = 300;
      for (var r = 0; r < rund; r++) {
        var q = M.losuj(fakty, 10, null, los);
        rowne(q.length, 10);
        var kl = q.map(function (x) { return x.k; });
        rowne(kl.filter(function (k, i) { return kl.indexOf(k) !== i; }).length, 0, 'bez powtórzeń');
        q.forEach(function (x) { ok(M.klucz(x.a, x.b) === x.k && x.a * x.b > 0, 'pytanie zgodne z kluczem'); if (ile[x.k] != null) ile[x.k]++; else ile.inne++; });
      }
      var srednioInne = ile.inne / 53;
      ok(ile['7x8'] > 3 * srednioInne && ile['6x9'] > 3 * srednioInne, 'słabe fakty częściej: 7×8 ' + ile['7x8'] + ', 6×9 ' + ile['6x9'] + ', inne średnio ' + srednioInne.toFixed(1));
      var dlugo = M.losuj({}, 20, [7], los);
      rowne(dlugo.length, 20, 'tabliczka ×7 ma 10 faktów – runda 20 pytań bierze każdy dwa razy');
      ok(dlugo.every(function (x, i) { return !i || x.k !== dlugo[i - 1].k; }), 'nigdy to samo dwa razy z rzędu');
    });

    test('tabliczki: pula faktów z wybranymi liczbami; powtórka po błędzie za 3 pytania', function () {
      rowne(M.pula([7]).length, 10);
      ok(M.pula([7]).every(function (k) { return M.czynniki(k).indexOf(7) >= 0; }));
      rowne(M.pula([2, 3]).length, 19);
      rowne(M.pula([]).length, 55);
      var runda = { pytania: [{ a: 3, b: 4, k: '3x4' }, { a: 1, b: 2, k: '1x2' }, { a: 5, b: 6, k: '5x6' }, { a: 7, b: 8, k: '7x8' }], dodatkowe: 0 };
      ok(M.powtorz(runda, 0));
      rowne(runda.pytania[3], { a: 4, b: 3, k: '3x4', powtorka: true }, 'odwrócona kolejność, 3 pytania później');
      for (var i = 0; i < 6; i++) M.powtorz(runda, 1);
      rowne(runda.dodatkowe, 5, 'najwyżej 5 powtórek w rundzie');
      for (var j = 0; j < 200; j++) {
        var kr = { pytania: [{ a: 2, b: 6, k: '2x6' }], dodatkowe: 0, tabliczki: [2] };
        M.powtorz(kr, 0);
        ok(kr.pytania.length === 3 && kr.pytania[1].k !== '2x6' && M.czynniki(kr.pytania[1].k).indexOf(2) >= 0, 'działanie między pomyłką a powtórką jest z wybranej tabliczki');
      }
    });

    test('scalanie kopii (import, folder + przeglądarka): nowszy wpis wygrywa, fakty z obu źródeł', function () {
      var a = { profile: { dzieci: [{ imie: 'Ola', mistrz: { f: { '3x4': { p: 0.2, n: 1, d: 100 }, '2x2': { p: 0.9, n: 6, d: 50 } } } }] }, ustawienia: {}, historia: [], sesje: {}, usuniete: {} };
      var b = { profile: { dzieci: [{ imie: 'Ola', mistrz: { f: { '3x4': { p: 0.7, n: 3, d: 200 }, '2x2': { p: 0.1, n: 1, d: 10 }, '6x7': { p: 0.4, n: 2, d: 5 } } } }, { imie: 'Kuba', mistrz: { f: { '9x9': { p: 1, n: 9, d: 1 } } } }] }, ustawienia: {}, historia: [], sesje: {}, usuniete: {} };
      var w = Zapis.scal(a, b);
      var ola = w.profile.dzieci.filter(function (d) { return d.imie === 'Ola'; })[0].mistrz.f;
      rowne(ola['3x4'].p, 0.7, 'nowszy z b'); rowne(ola['2x2'].p, 0.9, 'nowszy z a'); rowne(ola['6x7'].p, 0.4, 'tylko w b');
      rowne(w.profile.dzieci.filter(function (d) { return d.imie === 'Kuba'; })[0].mistrz.f['9x9'].n, 9, 'nowe dziecko z danymi');
    });

    test('mapa 10 × 10: symetryczna, szare nieruszone (kreskowane), ✓ i procent w opisie; legenda', function () {
      zDanymi(function () {
        Zapis.dziecko('Ola').mistrz = { f: { '3x4': { p: 0.9, n: 5, d: 1 }, '7x8': { p: 0.1, n: 2, d: 1 } } };
        var m = M.mapa('Ola');
        rowne(m.querySelectorAll('td.mt-pole').length, 100);
        var p34 = m.querySelectorAll('td[data-k="3x4"]');
        rowne(p34.length, 2, '3×4 i 4×3 – dwa pola, jeden fakt');
        ok(p34[0].classList.contains('mt-ok') && p34[1].classList.contains('mt-ok'), '✓ w obu');
        rowne(p34[0].style.background, p34[1].style.background, 'ten sam kolor');
        ok(/90%/.test(p34[0].getAttribute('aria-label')) && /opanowane/.test(p34[0].getAttribute('aria-label')), 'procent w opisie: ' + p34[0].getAttribute('aria-label'));
        var p78 = m.querySelector('td[data-k="7x8"]');
        ok(!p78.classList.contains('mt-ok') && p78.dataset.stopien === '1', 'słabe – stopień 1 (czerwony)');
        rowne(m.querySelectorAll('td.mt-nowe').length, 96, 'reszta szara');
        rowne(m.querySelector('tbody tr:nth-child(7) td:nth-child(9)').textContent, '56', 'w polu iloczyn 7 × 8');
        ok(M.legenda().querySelectorAll('.mt-pasek span').length === 12, 'legenda z 12 stopniami');
        var kont = document.createElement('div');
        M.renderPanel(kont);
        rowne(kont.querySelectorAll('.mt-panel-dziecko').length, 2, 'panel rodzica: każde dziecko');
        ok(/Ola: opanowane 1 z 55, ćwiczone 2/.test(kont.textContent), kont.textContent.slice(0, 200));
      });
    });

    test('runda na ekranie: dobra odpowiedź zapisana i dalej; zła – poprawny wynik, powtórka; koniec z mapą', function () {
      zDanymi(function () {
        var kont = document.createElement('div');
        kont.id = 'mistrz-tresc'; kont.style.display = 'none';
        document.body.appendChild(kont);
        var stareSounds = window.Sounds; window.Sounds = { dobrze: function () {}, zle: function () {} };
        try {
          M.stan.imie = 'Ola'; M.stan.liczba = 10; M.stan.tabliczki = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
          M.zacznij();
          var R = M.stan.runda;
          rowne(R.pytania.length, 10);
          ok(kont.querySelector('input.odp#mt-odp'), 'pole odpowiedzi dla klawiatury ekranowej (input.odp)');
          var q = R.pytania[0];
          rowne(M.odpowiedz(String(q.a * q.b), 1500), true);
          ok(M.fakty('Ola')[q.k].p > 0, 'zapisane po odpowiedzi');
          M.dalej();
          var q2 = R.pytania[1];
          rowne(M.odpowiedz(String(q2.a * q2.b + 1), 1500), false);
          ok(new RegExp(q2.a + ' × ' + q2.b + ' = ' + (q2.a * q2.b)).test(kont.textContent), 'pokazuje poprawny wynik');
          rowne(R.pytania.length, 11, 'powtórka dodana');
          // drugi, odruchowy Enter (pole, „Dalej ▶”, klawiatura ekranowa) nie przeskakuje poprawnego wyniku
          rowne(M.odpowiedz('', 0), null);
          kont.querySelector('#mt-odp').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
          kont.querySelector('#mt-sprawdz').click();
          rowne([R.i, kont.querySelector('#mt-sprawdz').disabled, R.patrzy], [1, true, true], 'poprawny wynik zostaje na ekranie');
          ok(M.PATRZ_MS >= 1500, 'dość długo, żeby przeczytać');
          R.patrzy = false;   // minęły 2 sekundy
          kont.querySelector('#mt-odp').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
          rowne(R.i, 1, 'przytrzymany Enter nic nie robi');
          rowne(M.odpowiedz('', 0), null, 'nowy Enter – następne pytanie');
          rowne(R.i, 2);
          rowne(M.odpowiedz(''), null, 'puste – nic');
          rowne(R.i, 2);
          while (M.stan.runda) { var x = R.pytania[R.i]; M.odpowiedz(String(x.a * x.b), 2000); M.dalej(); }
          ok(/Koniec rundy/.test(kont.textContent) && kont.querySelector('.mt-mapa'), 'koniec z mapą');
          ok(/Do powtórki:/.test(kont.textContent), 'lista do powtórki');
          var past = kont.querySelectorAll('.mt-bledy-lista .mt-bl');
          rowne(past.length, 1, 'jedno złe działanie (i jego powtórka w odwrotnej kolejności) – jedna pastylka');
          rowne(past[0].textContent, q2.a + ' × ' + q2.b + ' = ' + (q2.a * q2.b));
          ok(!/·/.test(kont.querySelector('.mt-bledy').textContent), 'bez kropek „·” między działaniami');
        } finally { window.Sounds = stareSounds; M.stan.runda = null; kont.remove(); }
      });
    });

    test('liczydło w Mistrzu tylko przy powtórce; wyłączone przez rodzica – nigdzie', function () {
      if (!window.Abacus || !Abacus.zablokuj) { ok(false, 'brak Abacus.zablokuj'); return; }
      zDanymi(function () {
        var kont = document.createElement('div');
        kont.id = 'mistrz-tresc'; kont.style.display = 'none';
        document.body.appendChild(kont);
        var stareSounds = window.Sounds; window.Sounds = { dobrze: function () {}, zle: function () {} };
        var stareEkran = document.body.dataset.ekran;
        try {
          document.body.dataset.ekran = 'mistrz';
          M.stan.imie = 'Ola'; M.stan.liczba = 10; M.stan.tabliczki = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
          M.zacznij();
          var R = M.stan.runda;
          ok(!Abacus.dostepne(), 'zwykłe pytanie – bez liczydła');
          var q = R.pytania[0];
          M.odpowiedz(String(q.a * q.b + 1), 1500);
          M.dalej();
          while (!R.pytania[R.i].powtorka) { ok(!Abacus.dostepne(), 'pytanie ' + (R.i + 1) + ' bez liczydła'); var x = R.pytania[R.i]; M.odpowiedz(String(x.a * x.b), 2000); M.dalej(); }
          ok(Abacus.dostepne(), 'powtórka – liczydło dostępne');
          ok(/możesz użyć liczydła/.test(kont.textContent), 'podpowiedź przy powtórce');
          Abacus.zablokuj('rodzic', true);
          M.dalej(); R.i--; M.dalej();   // ponowne narysowanie tej samej powtórki
          ok(!Abacus.dostepne(), 'rodzic wyłączył liczydło – także przy powtórce');
          ok(!/możesz użyć liczydła/.test(kont.textContent), 'bez podpowiedzi o liczydle');
          Abacus.zablokuj('rodzic', false);
          var p = R.pytania[R.i]; M.odpowiedz(String(p.a * p.b), 2000); M.dalej();
          if (R.i < R.pytania.length && !R.pytania[R.i].powtorka) ok(!Abacus.dostepne(), 'po powtórce znów bez liczydła');
          document.body.dataset.ekran = 'start';
          M.odswiezLiczydlo();
          ok(Abacus.dostepne(), 'poza Mistrzem liczydło wraca');
          var xhr = new XMLHttpRequest(); xhr.open('GET', 'index.html', false); xhr.send();
          var chk = new DOMParser().parseFromString(xhr.responseText, 'text/html').getElementById('panel-liczydlo');
          ok(chk && chk.type === 'checkbox' && chk.closest('.zakladka').dataset.zakl === 'glos', 'przełącznik #panel-liczydlo w panelu rodzica');
        } finally {
          window.Sounds = stareSounds; M.stan.runda = null;
          if (stareEkran == null) delete document.body.dataset.ekran; else document.body.dataset.ekran = stareEkran;
          Abacus.zablokuj('rodzic', false); Abacus.zablokuj('mistrz', false);
          kont.remove();
        }
      });
    });

    test('ekran startowy: kafelek „Mistrz tabliczki” na końcu działów, wymaga zaznaczonego imienia', function () {
      var xhr = new XMLHttpRequest(); xhr.open('GET', 'index.html', false); xhr.send();
      ok(xhr.responseText.indexOf('<script src="js/mistrz.js"></script>') >= 0 && xhr.responseText.indexOf('css/mistrz.css') >= 0, 'index.html dołącza mistrz.js i mistrz.css');
      var doc = new DOMParser().parseFromString(xhr.responseText, 'text/html');
      var kont = document.createElement('div'); kont.style.display = 'none';
      kont.appendChild(document.importNode(doc.getElementById('ekran-start'), true));
      document.body.appendChild(kont);
      var stareApp = window.App, wymagano = 0;
      try {
        window.App = { wymagajImienia: function () { wymagano++; return false; }, wybrane: null };
        M.init();
        var dz = kont.querySelector('.dzialy');
        rowne(dz.lastElementChild.id, 'btn-mistrz', 'na końcu działów');
        ok(document.getElementById('ekran-mistrz'), 'ekran Mistrza');
        rowne(M.pokaz(), false, 'bez imienia – nie otwiera');
        rowne(wymagano, 1, 'komunikat „Najpierw kliknij imię…” (App.wymagajImienia)');
      } finally {
        window.App = stareApp;
        var e = document.getElementById('ekran-mistrz'); if (e) e.remove();
        kont.remove();
      }
    });
  };
})();
