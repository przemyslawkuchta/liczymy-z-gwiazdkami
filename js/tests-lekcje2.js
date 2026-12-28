/* tests-lekcje2.js – testy lekcji z js/lekcje-dzialy.js (zegar, pieniądze, kalendarz, dwa kroki, miary, duże liczby,
   dzielenie z resztą, kolejność działań) oraz: lekcja obejrzana a zrobiona, przełącznik „Czytaj mi”.
   Ogólne zasady każdej lekcji (części, próby, mowa, podpowiedzi bez wyniku) sprawdza js/tests-lekcje.js. */
window.TestyLekcji2 = function (h) {
  var grupa = h.grupa, test = h.test, ok = h.ok, rowne = h.rowne, L = window.Lekcje;
  grupa('Lekcje „Jak liczyć?” – działy z podpowiedziami (js/lekcje-dzialy.js)');
  if (!L || !L.pom) { test('lekcje.js udostępnia pomocników', function () { ok(false, 'brak Lekcje.pom'); }); return; }

  var NOWE = {
    zegar: ['zg-pelne', 'zg-minuty', 'zg-czas'], pieniadze: ['pn-monety', 'pn-reszta', 'pn-grosze'], kalendarz: ['kl-tydzien', 'kl-miesiace', 'kl-kartka'],
    dwakroki: ['dk-dwa'], miary: ['mr-dlugosc', 'mr-masa', 'mr-litr'], duze: ['dl-setki', 'dl-tysiace'], reszta: ['rs-reszta'], kolejnosc: ['ko-kolejnosc']
  };
  var KLASY = { 'zg-pelne': 1, 'zg-minuty': 2, 'zg-czas': 3, 'pn-monety': 1, 'pn-reszta': 2, 'pn-grosze': 3, 'kl-tydzien': 1, 'kl-miesiace': 2, 'kl-kartka': 2, 'dk-dwa': 2 };
  function wszystkie() { var t = []; Object.keys(NOWE).forEach(function (d) { t = t.concat(NOWE[d]); }); return t; }

  test('nowe działy w spisie, każda lekcja w swoim dziale i klasie', function () {
    Object.keys(NOWE).forEach(function (d) {
      ok(L.DZIALY.some(function (x) { return x.id === d; }), 'dział ' + d + ' w L.DZIALY');
      rowne(L.wDziale(d).map(function (l) { return l.id; }), NOWE[d], d + ': lekcje w kolejności');
    });
    wszystkie().forEach(function (id) {
      var l = L.znajdz(id);
      ok(l, 'brak lekcji ' + id);
      if (l) rowne(l.kl, KLASY[id] || 3, id + ': klasa');
    });
    ok(!L.LISTA.some(function (l) { return l.dzial === 'miary' && /linijk/i.test(l.nazwa); }), 'miary nie powtarzają linijki z geometrii');
  });

  test('rysunki z modułów tematów (sceny tm-*), bez rysowania od nowa', function () {
    var TYPY = { zegar: 'tm-zegar', pieniadze: 'tm-monety', kalendarz: 'tm-', miary: 'tm-', duze: 'tm-', reszta: 'tm-paczki', kolejnosc: 'tm-kolejnosc', dwakroki: 'tm-dwakroki' };
    Object.keys(NOWE).forEach(function (d) {
      NOWE[d].forEach(function (id) {
        var typy = L.kroki(L.znajdz(id), Util.zZiarnem(5)).filter(function (k) { return k.rys; }).map(function (k) { return k.rys.typ; });
        ok(typy.some(function (t) { return t.indexOf(TYPY[d]) === 0; }), id + ': rysunek ' + TYPY[d] + ' (są: ' + typy.join(', ') + ')');
      });
    });
  });

  test('„Spróbuj sam” losuje różne zadania (nie zawsze te same liczby)', function () {
    wszystkie().forEach(function (id) {
      var l = L.znajdz(id), zestawy = {};
      for (var z = 1; z <= 12; z++) zestawy[L.proby(l, Util.zZiarnem(z * 97 + 1)).map(function (p) { return p.zad + '|' + (p.klucz || ''); }).join('#')] = 1;
      ok(Object.keys(zestawy).length >= 6, id + ': za mało różnych zestawów (' + Object.keys(zestawy).length + ' z 12)');
    });
  });

  test('stała losowość (0, 0.5, 0.999) nie zawiesza generatorów i daje poprawne liczby', function () {
    wszystkie().forEach(function (id) {
      var l = L.znajdz(id);
      [0, 0.5, 0.999].forEach(function (v) {
        for (var n = 0; n < 5; n++) {
          var p = l.proba(function () { return v; });
          ok(typeof p.odp === 'number' && isFinite(p.odp) && p.odp >= 0, id + ' los=' + v + ': ' + p.zad + ' → ' + p.odp);
          if (p.rys) ok(!/NaN|undefined/.test(PodpRysuj.svg(p.rys)), id + ': rysunek zadania');
        }
      });
    });
  });

  test('zegar: odczyt godziny, „wpół do” następnej godziny, kwadranse', function () {
    for (var z = 1; z <= 30; z++) {
      var p = L.znajdz('zg-pelne').proba(Util.zZiarnem(z));
      ok(p.rys.typ === 'tm-zegar' && (p.rys.m === 0 || p.rys.m === 30), 'pełna albo wpół do');
      rowne(p.odp, p.rys.m === 30 ? p.rys.h % 12 + 1 : p.rys.h, p.zad);
      var q = L.znajdz('zg-minuty').proba(Util.zZiarnem(z));
      if (q.rys) ok(q.odp % 5 === 0 && q.odp === q.rys.m, 'minuty co 5: ' + q.odp);
      else ok(q.odp % 15 === 0, 'kwadranse: ' + q.zad);
    }
    rowne(L.mowa({ tekst: 'x', proba: L.znajdz('zg-pelne').proba(Util.zZiarnem(3)), etap: 'sam' }).indexOf('?') > 0, true, 'pytanie czytane na głos');
  });

  test('pieniądze: suma monet, reszta, złote i grosze liczone osobno (bez przecinka w rachunku)', function () {
    for (var z = 1; z <= 40; z++) {
      var m = L.znajdz('pn-monety').proba(Util.zZiarnem(z));
      rowne(m.odp, m.rys.wiersze[0].m.reduce(function (a, v) { return a + v; }, 0) / 100, 'suma monet');
      var g = L.znajdz('pn-grosze').proba(Util.zZiarnem(z));
      ok(!/\d,\d/.test(g.zad) && !/,/.test(g.dzialanie), 'bez rachunków na przecinku: ' + g.zad);
      ok(g.odp < 100, 'groszy mniej niż 100: ' + g.zad);
      var r = L.znajdz('pn-reszta').proba(Util.zZiarnem(z));
      ok(r.odp > 0 && r.odp < 50, 'reszta: ' + r.zad);
    }
  });

  test('kalendarz: dni tygodnia, miesiące, liczby rzymskie i kartka z kalendarza', function () {
    for (var z = 1; z <= 40; z++) {
      var t = L.znajdz('kl-tydzien').proba(Util.zZiarnem(z)), m = L.znajdz('kl-miesiace').proba(Util.zZiarnem(z)), k = L.znajdz('kl-kartka').proba(Util.zZiarnem(z));
      ok(t.odp >= 1 && t.odp <= 21, 'tydzień: ' + t.zad);
      ok(m.odp >= 1 && m.odp <= 12, 'miesiące: ' + m.zad);
      if (k.dzialanie) ok(k.odp >= 1 && k.odp <= Kalendarz.dniMiesiaca(k.rys.m), 'data w miesiącu: ' + k.zad + ' → ' + k.odp);
      else ok(k.odp === 4 || k.odp === 5, 'w miesiącu 4 albo 5 takich dni: ' + k.zad);
    }
  });

  test('duże liczby: zero w środku (305, 350), tysiące do 10 000', function () {
    var zera = 0;
    for (var z = 1; z <= 60; z++) {
      var p = L.znajdz('dl-setki').proba(Util.zZiarnem(z));
      if (/ 0 /.test(p.zad) || (p.cyfra && /0/.test(String(p.cyfra.n)))) zera++;
      var q = L.znajdz('dl-tysiace').proba(Util.zZiarnem(z));
      ok(q.odp <= 10000, 'do 10 000: ' + q.zad);
      ok(!/1 setki|5 setki|1 dziesiątki|1 tysiące/.test(p.zad + q.zad), 'odmiana: ' + p.zad + ' / ' + q.zad);
    }
    ok(zera >= 10, 'zadania z zerem w środku albo na końcu: ' + zera);
    var lek = L.kroki(L.znajdz('dl-setki'), Util.zZiarnem(1)).map(function (k) { return k.tekst; }).join(' ');
    ok(/305/.test(lek) && /350/.test(lek), 'lekcja pokazuje 305 i 350');
  });

  test('dzielenie z resztą: reszta mniejsza od dzielnika; kolejność działań: nawias, × i : przed + i −', function () {
    for (var z = 1; z <= 40; z++) {
      var r = L.znajdz('rs-reszta').proba(Util.zZiarnem(z)), d = +(r.zad.match(/(?: : |po )(\d+)/) || [])[1];
      ok(d >= 2, 'dzielnik w treści: ' + r.zad);
      if (/reszta/.test(r.zad)) ok(r.odp > 0 && r.odp < d, 'reszta < dzielnik: ' + r.zad + ' → ' + r.odp);
      var k = L.znajdz('ko-kolejnosc').proba(Util.zZiarnem(z));
      ok(/^Oblicz: .+ = \?$/.test(k.zad) && (k.dzialanie.match(/[+−×:]/g) || []).length === 2, 'dwa działania: ' + k.zad);
    }
    var t = L.kroki(L.znajdz('ko-kolejnosc'), Util.zZiarnem(1)).filter(function (k) { return k.pytanie; }).map(function (k) { return k.pytanie.odp; });
    rowne(t, [11, 10, 9], '5 + 2 × 3, (8 − 3) × 2, 12 − 6 : 2');
  });

  test('zadania na dwa kroki: krok 1 to jeszcze nie odpowiedź', function () {
    var ks = L.kroki(L.znajdz('dk-dwa'), Util.zZiarnem(1)), pyt = ks.filter(function (k) { return k.pytanie; });
    rowne(pyt.map(function (k) { return k.pytanie.odp; }), [8, 11, 8]);
    for (var z = 1; z <= 30; z++) {
      var p = L.znajdz('dk-dwa').proba(Util.zZiarnem(z));
      ok((p.dzialanie.match(/[+−×:]/g) || []).length === 2, 'dwa działania: ' + p.dzialanie);
      ok(!/\(a\)/.test(p.zad), 'bez „(a)” w treści: ' + p.zad);
    }
  });

  // ---- lekcja obejrzana a zrobiona; „Czytaj mi”
  function zPamiecia(fn) {
    var stareDane = Zapis.dane, staryZapisz = Zapis.zapisz, stareDziecko = L.dziecko;
    Zapis.dane = { profile: { dzieci: [{ imie: 'Ola', ustawienia: null }] }, ustawienia: {}, historia: [], sesje: {} };
    Zapis.zapisz = function () { return Promise.resolve(); };
    L.dziecko = 'Ola';
    var kont = Util.el('div', { style: 'position:absolute;left:-9999px;top:0;width:900px' });
    document.body.appendChild(kont);
    try { fn(kont, function () { return Zapis.dziecko('Ola').lekcje || {}; }); }
    finally { L.zamknij(); Zapis.dane = stareDane; Zapis.zapisz = staryZapisz; L.dziecko = stareDziecko; kont.remove(); }
  }
  // przejście lekcji: w „Spróbuj sam” dobra odpowiedź albo (zle = true przy pierwszej próbie) 3 błędy
  function przejdz(kont, id, zle, o) {
    L.otworz(id, kont, Object.assign({ los: Util.zZiarnem(4), auto: false }, o || {}));
    var pierwsza = true;
    for (var n = 0; n < 200 && L.stan && L.stan.nr < L.stan.kroki.length - 1; n++) {
      var k = L.stan.kroki[L.stan.nr];
      if (k.pytanie && !L.stan.rozw[L.stan.nr]) [].slice.call(kont.querySelectorAll('.lk-opcja')).filter(function (b) { return b.textContent === String(k.pytanie.odp); })[0].click();
      if (k.proba && !L.stan.rozw[L.stan.nr]) {
        var ile = zle && pierwsza ? 3 : 1;
        for (var j = 0; j < ile; j++) {
          var inp = kont.querySelector('.lk-proba input');
          inp.value = String(zle && pierwsza ? k.proba.odp + 1 : k.proba.odp);
          inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        }
        pierwsza = false;
        L.stan.patrzy = null;   // pokazany wynik: minęły 2 sekundy
      }
      L.dalej();
    }
  }

  test('lekcja obejrzana (wynik pokazany) a zrobiona (wszystko rozwiązane): różne znaczki, stare „ukończone” zostają', function () {
    zPamiecia(function (kont, pam) {
      przejdz(kont, 'zg-pelne', true);
      ok(pam().obejrzane && pam().obejrzane['zg-pelne'] && !(pam().ukonczone || {})['zg-pelne'], 'po pokazaniu wyniku – obejrzana');
      ok(/obejrzana/.test(kont.querySelector('.lk-odpowiedz').textContent), 'komunikat „obejrzana”');
      L.zamknij(); L.renderSpis(kont);
      var b = kont.querySelector('.lk-lekcja[data-id="zg-pelne"]');
      ok(b.classList.contains('obejrzana') && !b.classList.contains('zrobiona'), 'żółte kółko w spisie');
      ok(/obejrzana/.test(b.getAttribute('aria-label')), 'opis dla czytnika');
      L.renderZeszyt(kont);
      ok(/Pełne godziny/.test(kont.querySelector('.lk-regula:not(.zakryta)').textContent), 'reguła obejrzanej lekcji jest w zeszycie');
      przejdz(kont, 'zg-pelne', false);
      ok(pam().ukonczone['zg-pelne'] && !pam().obejrzane, 'po rozwiązaniu wszystkiego – zrobiona, „obejrzana” znika');
      przejdz(kont, 'zg-pelne', true);
      ok(pam().ukonczone['zg-pelne'] && !pam().obejrzane, 'zrobiona lekcja nie cofa się do obejrzanej');
      L.zamknij(); L.renderSpis(kont);
      ok(kont.querySelector('.lk-lekcja[data-id="zg-pelne"]').classList.contains('zrobiona'), 'zielone kółko');
      // stare dane: samo „ukonczone” (sprzed zmiany) dalej znaczy „zrobiona”
      L.magazyn.zapisz('Ola', { ukonczone: { 'dod-os': '2026-11-02' } });
      L.renderSpis(kont);
      ok(kont.querySelector('.lk-lekcja[data-id="dod-os"]').classList.contains('zrobiona'), 'stare ukończone – zielone');
      L.renderPanel(kont);
      ok(/ukończone lekcje 1 z/.test(kont.textContent), 'panel rodzica liczy stare ukończone');
    });
  });

  test('wznowiona lekcja pamięta pokazany wynik; panel rodzica pokazuje obejrzane', function () {
    zPamiecia(function (kont, pam) {
      L.otworz('pn-monety', kont, { los: Util.zZiarnem(2), auto: false });
      for (var n = 0; n < 100 && !L.stan.kroki[L.stan.nr].proba; n++) {
        var k = L.stan.kroki[L.stan.nr];
        if (k.pytanie) [].slice.call(kont.querySelectorAll('.lk-opcja')).filter(function (b) { return b.textContent === String(k.pytanie.odp); })[0].click();
        L.dalej();
      }
      for (var j = 0; j < 3; j++) { var inp = kont.querySelector('.lk-proba input'); inp.value = '999'; inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }
      ok(/Dobra odpowiedź to/.test(kont.textContent) && kont.querySelector('.lk-dalej').disabled, 'pokazany wynik zostaje na chwilę – „Dalej” jeszcze nieczynne');
      L.dalej();
      ok(pam().wznow && pam().wznow.pok, 'w miejscu wznowienia zapisane, że wynik był pokazany');
      var nr = pam().wznow.nr;
      L.zamknij();
      przejdz(kont, 'pn-monety', false, { nr: nr });
      ok(pam().obejrzane && pam().obejrzane['pn-monety'] && !(pam().ukonczone || {})['pn-monety'], 'po wznowieniu dalej obejrzana');
      L.zamknij(); L.renderPanel(kont);
      ok(/obejrzane bez prób: 1/.test(kont.textContent), 'panel rodzica: obejrzane');
    });
  });

  test('przełącznik „Czytaj mi” (dawniej „czytaj sam”), ten sam klucz ustawienia', function () {
    zPamiecia(function (kont) {
      L.otworz('kl-tydzien', kont, { los: Util.zZiarnem(1), auto: false });
      var lab = kont.querySelector('.lk-auto');
      if (!lab) { ok(true, 'brak syntezy mowy – przełącznik ukryty'); return; }
      ok(/Czytaj mi/.test(lab.textContent) && !/czytaj sam/.test(lab.textContent), 'napis: ' + lab.textContent.trim());
      var cb = kont.querySelector('.lk-auto-cb');
      cb.checked = false; cb.dispatchEvent(new Event('change'));
      ok(Zapis.dane.ustawienia.lekcje === undefined || Zapis.dane.ustawienia.lekcje.auto === false || !window.Mowa, 'klucz ustawienia: lekcje.auto');
    });
  });

  test('łączenie kopii danych: obejrzane i ukończone; ukończona wygrywa z obejrzaną', function () {
    var a = { profile: { dzieci: [{ imie: 'Ola', zmieniono: 5, lekcje: { ukonczone: { 'zg-pelne': '2026-12-01' } } }] }, ustawienia: {}, historia: [], sesje: {} };
    var b = { profile: { dzieci: [{ imie: 'Ola', zmieniono: 1, lekcje: { obejrzane: { 'zg-pelne': '2026-12-02', 'pn-monety': '2026-12-03' } } }] }, ustawienia: {}, historia: [], sesje: {} };
    var w = Zapis.scal(a, b), ola = w.profile.dzieci[0];
    rowne(ola.lekcje.ukonczone, { 'zg-pelne': '2026-12-01' });
    rowne(ola.lekcje.obejrzane, { 'pn-monety': '2026-12-03' });
  });
};
