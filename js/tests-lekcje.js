/* tests-lekcje.js – testy działu „Lekcje – jak liczyć?” (js/lekcje.js).
   Uruchamiane z tests.js przez window.TestyLekcji({ grupa, test, ok, rowne }). */
(function () {
  'use strict';

  window.TestyLekcji = function (T) {
    var grupa = T.grupa, test = T.test, ok = T.ok, rowne = T.rowne;
    if (!window.Lekcje) { test('Lekcje: plik js/lekcje.js wczytany', function () { ok(false, 'brak window.Lekcje'); }); return; }
    var L = window.Lekcje;

    grupa('Lekcje „Jak liczyć?”');

    function wszystkieKroki(fn, ziarna) {
      (ziarna || [1, 2, 3]).forEach(function (z) {
        L.LISTA.forEach(function (l) { L.kroki(l, Util.zZiarnem(z)).forEach(function (k, i, t) { fn(k, l, i, t); }); });
      });
    }
    function liczby(s) { return (String(s).match(/\d+/g) || []).map(Number); }
    // wartość zapisu „a ∘ b ∘ c…” (najpierw × i :, potem + i −)
    function wartosc(z) {
      // nawiasy (kolejność działań, dzielenie z resztą): najpierw wnętrze nawiasu
      for (var g = 0; g < 10 && z.indexOf('(') >= 0; g++) z = z.replace(/\(([^()]*)\)/, function (c, w) { return String(wartosc(w)); });
      var t = z.split(' '), st = [+t[0]], ops = [];
      for (var i = 1; i < t.length; i += 2) {
        if (t[i] === '×' || t[i] === ':') st.push(licz(st.pop(), t[i], +t[i + 1])); else { ops.push(t[i]); st.push(+t[i + 1]); }
      }
      return ops.reduce(function (w, o, i) { return licz(w, o, st[i + 1]); }, st[0]);
    }
    // odpowiedź zadania odczytywanego z rysunku – liczona z danych sceny
    function zRysunku(p) {
      var r = p.rys;
      if (!r) {
        // js/lekcje-dzialy.js: dzień tygodnia, liczba rzymska, miesiąc, cyfra na danym miejscu
        if (p.dzien) return Kalendarz.DNI.indexOf(p.dzien) + 1;
        if (p.mies) return Kalendarz.MIES.indexOf(p.mies) + 1;
        if (p.rzym) { var RZ = { I: 1, V: 5, X: 10 }, sr = 0; p.rzym.split('').forEach(function (c, i, t) { sr += RZ[c] < (RZ[t[i + 1]] || 0) ? -RZ[c] : RZ[c]; }); return sr; }
        if (p.cyfra) return Math.floor(p.cyfra.n / p.cyfra.rzad) % 10;
        var m = p.zad.match(/^Zaokrąglij (\d+)/);
        if (m) return Math.round(+m[1] / 10) * 10;
        m = p.zad.match(/(największa|najmniejsza): (\d+), (\d+) czy (\d+)/);
        if (m) return Math[m[1] === 'największa' ? 'max' : 'min'](+m[2], +m[3], +m[4]);
        throw new Error('nieznane zadanie: ' + p.zad);
      }
      if (r.typ === 'lk-os') return r.punkty[0].v;
      if (r.typ === 'lk-figury') return p.licz ? r.figury.filter(function (f) { return f.f === p.licz; }).length : r.figury[0].n;
      if (r.typ === 'lk-linijka') return r.dl;
      if (r.typ === 'lk-kratki') return r.pola.length - r.odbite.length;
      if (r.typ === 'lk-piktogram') return r.wiersze[p.i].n * r.klucz;
      if (r.typ === 'lk-tabela') return r.wiersze[p.i][1];
      if (r.typ === 'lk-wykres') return r.dane[p.i].v;
      if (r.typ === 'tm-termo') return Math.abs(r.t);   // termometr: stopnie (mróz bez minusa)
      if (r.typ === 'tm-zegar') return p.co === 'h' ? r.h : p.co === 'nast' ? r.h % 12 + 1 : r.m;
      if (r.typ === 'tm-monety') return r.wiersze.reduce(function (s, w) { return s + w.m.reduce(function (a, v) { return a + v; }, 0); }, 0) / 100;
      if (r.typ === 'tm-waga') return r.odw.reduce(function (a, g) { return a + g; }, 0) / 10;   // dekagramy
      if (r.typ === 'tm-naczynia') return r.lista.reduce(function (a, x) { return a + (x.charAt(0) === 'd' ? +x.slice(2) : +x); }, 0);
      if (r.typ === 'tm-kartka') { var ile = 0; for (var dd = 1; dd <= Kalendarz.dniMiesiaca(r.m); dd++) if (Kalendarz.dzienTyg(r.m, dd) === p.dzienTyg) ile++; return ile; }   // termometr: stopnie (mróz bez minusa)
      if (r.typ === 'tm-wz') {   // wzory: policz w pudełku / miejsce w kolejce / numer obrazka, z którym rytm się powtarza
        if (p.licz) return r.el.filter(function (x) { return x[p.licz.c] === p.licz.v; }).length;
        var wart = function (x) { return x.pasek || x.r || 1; };
        if (p.miejsce) return r.el.filter(function (x) { return wart(x) <= wart(r.el[r.zazn[0]]); }).length;
        var id = function (x) { return JSON.stringify([x.e, x.f, x.k, x.r]); }, j = r.el.map(function (x) { return !!x.luka; }).indexOf(true);
        var dobre = r.opcje.map(function (o, n) {
          var c = r.el.map(id); c[j] = id(o);
          for (var q = 1; 2 * q <= c.length; q++) if (c.every(function (x, i) { return i < q || x === c[i - q]; })) return n + 1;
          return 0;
        }).filter(Boolean);
        if (dobre.length !== 1) throw new Error('rytm bez jednej odpowiedzi: ' + p.klucz);
        return dobre[0];
      }
      throw new Error('nieznana scena: ' + r.typ);
    }
    function rozwiaz(p) {
      if (p.dzialanie) return wartosc(p.dzialanie);
      if (p.fakt) return zRysunku(p);
      var m = p.zad.match(/^(\d+) (.) (\d+) = \?$/);
      if (m) return licz(+m[1], m[2], +m[3]);
      m = p.zad.match(/^(\d+) \+ \? = (\d+)$/);
      if (m) return +m[2] - +m[1];
      throw new Error('nieznany zapis zadania: ' + p.zad);
    }
    function licz(a, z, b) { return z === '+' ? a + b : z === '−' ? a - b : z === '×' ? a * b : z === ':' ? a / b : NaN; }

    test('są lekcje dla czterech działań, identyfikatory unikalne', function () {
      var ids = {};
      L.LISTA.forEach(function (l) { ok(!ids[l.id], 'powtórzony id ' + l.id); ids[l.id] = 1; ok(l.nazwa && l.regula && l.krotko, l.id + ': nazwa, krótko, reguła'); });
      // działy z js/lekcje-dzialy.js (wąskie tematy) mogą mieć 1–2 lekcje
      var WASKIE = ['duze', 'reszta', 'kolejnosc', 'dwakroki'];
      L.DZIALY.forEach(function (d) { ok(L.wDziale(d.id).length >= (WASKIE.indexOf(d.id) >= 0 ? 1 : 3), d.nazwa + ': za mało lekcji'); });
      rowne(L.LISTA.filter(function (l) { return !L.DZIALY.some(function (d) { return d.id === l.dzial; }); }).length, 0, 'lekcje w nieznanym dziale');
    });

    test('każda lekcja ma wszystkie części: po co, pokaz, zapis, zrób ze mną, spróbuj sam (4), zapamiętaj', function () {
      L.LISTA.forEach(function (l) {
        var ks = L.kroki(l, Util.zZiarnem(7)), etapy = ks.map(function (k) { return k.etap; });
        ['poco', 'pokaz', 'zapis', 'zrob', 'sam', 'zapamietaj'].forEach(function (e) { ok(etapy.indexOf(e) >= 0, l.id + ': brak części ' + e); });
        rowne(ks.filter(function (k) { return k.proba; }).length, L.LICZBA_PROB, l.id + ': liczba zadań „Spróbuj sam”');
        rowne(ks[ks.length - 1].etap, 'zapamietaj', l.id + ': ostatni krok');
        ok(ks.filter(function (k) { return k.pytanie; }).length >= 1, l.id + ': co najmniej jedno pytanie „Zrób ze mną”');
        ks.forEach(function (k, i) { ok(k.tekst && L.ETAPY[k.etap], l.id + ' krok ' + i + ': tekst i etap'); });
      });
    });

    test('sceny lekcji rysują się bez NaN i undefined (także obrazki reguł)', function () {
      wszystkieKroki(function (k, l, i) {
        if (!k.rys) return;
        var s = PodpRysuj.svg(k.rys);
        ok(s.indexOf('<svg') === 0, l.id + ' krok ' + i + ': SVG');
        ok(!/NaN|undefined|Infinity/.test(s), l.id + ' krok ' + i + ': ' + (s.match(/.{30}(NaN|undefined|Infinity).{10}/) || [''])[0]);
      }, [1]);
      L.LISTA.forEach(function (l) { if (l.obrazek) ok(!/NaN|undefined/.test(PodpRysuj.svg(l.obrazek())), l.id + ': obrazek reguły'); });
    });

    test('pytania „Zrób ze mną”: dobra odpowiedź wśród 3 różnych, nieujemnych odpowiedzi', function () {
      wszystkieKroki(function (k, l, i) {
        if (!k.pytanie) return;
        var w = k.pytanie.wybor;
        ok(w.indexOf(k.pytanie.odp) >= 0, l.id + ' krok ' + i + ': brak dobrej odpowiedzi');
        if (typeof k.pytanie.odp === 'number' && !k.pytanie.staly) {
          rowne(w.length, 3, l.id + ' krok ' + i + ': liczba odpowiedzi');
          ok(w.every(function (x) { return x >= 0 && Math.round(x) === x; }), l.id + ' krok ' + i + ': odpowiedzi całkowite, nieujemne');
        } else ok(w.length >= 2 && w.length <= 4, l.id + ' krok ' + i + ': 2–4 odpowiedzi do wyboru');
        rowne(w.filter(function (x, j) { return w.indexOf(x) === j; }).length, w.length, l.id + ' krok ' + i + ': odpowiedzi różne');
      });
    });

    test('odpowiedź na pytanie jest zgodna z działaniem w zapisie', function () {
      wszystkieKroki(function (k, l, i) {
        if (!k.pytanie || k.pytanie.poDobrej) return;
        var linia = k.zapis.filter(function (x) { return /=\s*\?\s*$/.test(x); }).pop();
        if (!linia || (linia.replace(/=.*$/, '').match(/[+−×:]/g) || []).length !== 1) return;   // tylko proste „a ∘ b = ?”
        var m = linia.replace(/^.*?(\d+) ([+−×:]) (\d+) = \?$/, '$1 $2 $3');
        if (!/^\d+ . \d+$/.test(m)) return;
        var d = m.split(' ');
        rowne(licz(+d[0], d[1], +d[2]), k.pytanie.odp, l.id + ' krok ' + i + ' (' + linia + ')');
      }, [1]);
    });

    test('pytania nie zdradzają odpowiedzi przed wyborem (tekst, zapis i rysunek)', function () {
      wszystkieKroki(function (k, l, i) {
        // rodzina działań (3 × 7 = 21 → 21 : 3) i odczyt z rysunku (tabela, oś, linijka) – wynik widać celowo
        if (!k.pytanie || k.pytanie.rodzina || k.pytanie.odczyt) return;
        var linia = k.zapis.filter(function (x) { return /\?/.test(x); }).pop() || '';
        var wDzialaniu = liczby(linia.replace(/\?.*$/, '')).concat(liczby(k.tekst.replace(/[^?]*$/, '').match(/[\d\s+−×:=]+\?$/) || ''));
        if (wDzialaniu.indexOf(k.pytanie.odp) >= 0) return;   // np. 6 × 1 = ? – wynik jest liczbą z działania
        var widac = liczby(k.tekst + ' ' + k.zapis.join(' ') + ' ' + (k.rys ? PodpRysuj.tekstyRysunku(k.rys).join(' ') : ''));
        ok(widac.indexOf(k.pytanie.odp) < 0, l.id + ' krok ' + i + ': widać wynik ' + k.pytanie.odp + ' – „' + k.tekst + '” / ' + k.zapis.join(' ; '));
      }, [1]);
    });

    test('„Spróbuj sam”: 4 różne zadania, odpowiedzi poprawne, całkowite, 0–100', function () {
      L.LISTA.forEach(function (l) {
        for (var z = 1; z <= 40; z++) {
          var t = L.proby(l, Util.zZiarnem(z * 31 + 7));
          rowne(t.length, L.LICZBA_PROB, l.id + ': liczba zadań');
          var klucze = t.map(function (x) { return x.klucz || x.zad; });
          rowne(klucze.filter(function (x, j) { return klucze.indexOf(x) === j; }).length, t.length, l.id + ': zadania się powtarzają');
          t.forEach(function (p) {
            rowne(rozwiaz(p), p.odp, l.id + ': ' + p.zad);
            ok(p.odp >= 0 && p.odp <= (l.dzial === 'duze' ? 10000 : 100) && Math.round(p.odp) === p.odp, l.id + ': odpowiedź ' + p.odp + ' w ' + p.zad);
          });
        }
      });
    });

    test('„Spróbuj sam” nie zdradza wyniku: bez zapisu; rysunek tylko do odczytu danych; wyniku nie ma w treści', function () {
      wszystkieKroki(function (k, l, i) {
        if (!k.proba) return;
        ok(!k.zapis.length, l.id + ' krok ' + i + ': zapis przy zadaniu');
        if (k.rys) ok(k.rys === k.proba.rys && (k.proba.fakt || k.proba.dzialanie), l.id + ' krok ' + i + ': rysunek tylko przy zadaniu z odczytem');
        ok(k.proba.zad.indexOf('?') >= 0, l.id + ': brak miejsca na odpowiedź: ' + k.proba.zad);
        var wZad = liczby(k.proba.zad), wDz = liczby(k.proba.dzialanie || '');
        if (!k.proba.fakt && /[a-ząćęłńóśźż]{2}/i.test(k.proba.zad) && wDz.indexOf(k.proba.odp) < 0) ok(wZad.indexOf(k.proba.odp) < 0, l.id + ': wynik widać w treści: ' + k.proba.zad);
        if (/^[\d\s+−×:=?]+$/.test(k.proba.zad)) rowne(wZad.length, 2, l.id + ': w zadaniu są tylko dwie dane liczby: ' + k.proba.zad);
        ok(liczby(k.tekst).every(function (x) { return x <= L.LICZBA_PROB; }), l.id + ': w tekście tylko numer zadania');
      });
    });

    test('czytanie na głos: każdy krok ma tekst mowy bez znaków działań', function () {
      wszystkieKroki(function (k, l, i) {
        var m = L.mowa(k);
        ok(m && m.length > 3, l.id + ' krok ' + i + ': pusty tekst mowy');
        ok(!/[×−=+]|\d : \d/.test(m), l.id + ' krok ' + i + ': znak działania w mowie: ' + m);
      }, [1]);
      rowne(L.mowa({ tekst: 'Zadanie 1 z 4.', proba: { zad: '12 : 3 = ?' }, etap: 'sam' }), 'Zadanie 1 z 4. 12 podzielić przez 3 równa się ile?');
    });

    // odtwarzacz w ukrytym kontenerze; zapis postępu – prawdziwy L.magazyn na podstawionych danych Zapis
    // (dwoje dzieci: Ola i Kuba; Kuba bez pola „lekcje”, jak w starych danych), bez zapisu na dysk
    function zPamiecia(fn) {
      var stareDane = Zapis.dane, staryZapisz = Zapis.zapisz, stareDziecko = L.dziecko, zapisy = [];
      Zapis.dane = { profile: { dzieci: [{ imie: 'Ola', ustawienia: null }, { imie: 'Kuba', ustawienia: null }] }, ustawienia: {}, historia: [], sesje: {} };
      Zapis.zapisz = function (k) { zapisy.push(k); return Promise.resolve(); };
      L.dziecko = 'Ola';
      var kont = Util.el('div', { style: 'position:absolute;left:-9999px;top:0;width:900px' });
      document.body.appendChild(kont);
      try { fn(kont, function (imie) { return Zapis.dziecko(imie || 'Ola').lekcje || {}; }, zapisy); }
      finally { L.zamknij(); Zapis.dane = stareDane; Zapis.zapisz = staryZapisz; L.dziecko = stareDziecko; kont.remove(); }
    }
    function przejdzLekcje(kont, id, ziarno) {
      L.otworz(id, kont, { los: Util.zZiarnem(ziarno || 3), auto: false });
      for (var n = 0; n < 200 && L.stan && L.stan.nr < L.stan.kroki.length - 1; n++) {
        var k = L.stan.kroki[L.stan.nr];
        if (k.pytanie) [].slice.call(kont.querySelectorAll('.lk-opcja')).filter(function (b) { return b.textContent === String(k.pytanie.odp); })[0].click();
        if (k.proba) { var inp = kont.querySelector('.lk-proba input'); inp.value = String(k.proba.odp); inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }
        L.dalej();
      }
      ok(L.stan && L.stan.kroki[L.stan.nr].etap === 'zapamietaj', id + ': dojście do końca lekcji');
    }

    test('odtwarzacz: „Dalej” czeka na dobrą odpowiedź w „Zrób ze mną”', function () {
      zPamiecia(function (kont, pam) {
        var st = L.otworz('dod-co-to', kont, { los: Util.zZiarnem(5), auto: false });
        ok(st && kont.querySelector('.lk-okno'), 'okno lekcji');
        var dalej = kont.querySelector('.lk-dalej');
        ok(!dalej.disabled, 'zwykły krok – Dalej aktywny');
        L.dalej(); L.dalej();
        rowne(pam().wznow, { id: 'dod-co-to', nr: 2 }, 'zapamiętane miejsce do wznowienia');
        while (!L.stan.kroki[L.stan.nr].pytanie) L.dalej();
        var k = L.stan.kroki[L.stan.nr];
        ok(dalej.disabled, 'pytanie – Dalej zablokowany');
        ok(kont.querySelector('.lk-zapis').textContent.indexOf(String(k.pytanie.odp)) < 0, 'wynik niewidoczny w zapisie');
        var opcje = [].slice.call(kont.querySelectorAll('.lk-opcja'));
        rowne(opcje.length, 3);
        var zla = opcje.filter(function (b) { return +b.textContent !== k.pytanie.odp; })[0];
        zla.click();
        ok(dalej.disabled && zla.classList.contains('zla') && zla.disabled, 'zła odpowiedź – skreślona, Dalej dalej zablokowany');
        ok(kont.querySelector('.lk-odpowiedz').classList.contains('zle'), 'komunikat „spróbuj jeszcze raz”');
        opcje.filter(function (b) { return +b.textContent === k.pytanie.odp; })[0].click();
        ok(!dalej.disabled, 'dobra odpowiedź – Dalej aktywny');
        ok(kont.querySelector('.lk-zapis').textContent.indexOf(String(k.pytanie.odp)) >= 0, 'wynik pojawia się w zapisie');
        L.wstecz(); L.dalej();
        ok(!dalej.disabled && kont.querySelector('.lk-opcja.dobra'), 'po powrocie pytanie zostaje rozwiązane');
      });
    });

    test('odtwarzacz: wyjście z pola (głośnik, Wstecz) to nie odpowiedź; „Dalej” na klawiaturze ekranowej sprawdza, także gdy w tle czeka przerwany zestaw', function () {
      zPamiecia(function (kont) {
        L.otworz('mn-grupy', kont, { los: Util.zZiarnem(9), auto: false });
        L.stan.nr = L.stan.kroki.map(function (k) { return !!k.proba; }).indexOf(true) - 1;
        L.stan.rozw[L.stan.nr] = 'ok'; L.dalej();
        var inp = kont.querySelector('.lk-proba input'), zegar = window.setTimeout, dalej = 0;
        var ukryte = document.createElement('div'); ukryte.style.display = 'none';
        ukryte.innerHTML = '<input class="odp"><input class="odp">'; document.body.appendChild(ukryte);
        window.setTimeout = function (f, ms) { if (!ms) { dalej++; f(); return 0; } return zegar(f, ms); };
        try {
          inp.focus(); inp.value = '1'; inp.dispatchEvent(new Event('blur'));
          rowne(L.stan.bledy, {}, 'samo wyjście z pola');
          inp.value = String(L.stan.kroki[L.stan.nr].proba.odp + 1);
          Keypad.dalej(inp);
          rowne(L.stan.bledy[L.stan.nr], 1, '„Dalej” na klawiaturze ekranowej sprawdza');
        } finally { window.setTimeout = zegar; ukryte.remove(); }
      });
    });

    test('odtwarzacz: „Spróbuj sam” sprawdza wpis, po 3 błędach pokazuje wynik; koniec lekcji zapisuje gwiazdkę', function () {
      zPamiecia(function (kont, pam) {
        L.otworz('mn-grupy', kont, { los: Util.zZiarnem(9), auto: false });
        var ks = L.stan.kroki, pierwsza = ks.map(function (k) { return !!k.proba; }).indexOf(true);
        L.zamknij();
        L.otworz('mn-grupy', kont, { los: Util.zZiarnem(9), auto: false, nr: pierwsza });
        var dalej = kont.querySelector('.lk-dalej');
        function wpisz(v) {
          var inp = kont.querySelector('.lk-proba input');
          inp.value = String(v);
          inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
          return inp;
        }
        var k = L.stan.kroki[L.stan.nr];
        ok(k.proba && dalej.disabled, '„Spróbuj sam” – Dalej zablokowany');
        var inp = wpisz(k.proba.odp + 1);
        ok(dalej.disabled && kont.querySelector('.lk-odpowiedz').classList.contains('zle'), 'zła odpowiedź');
        rowne(inp.value, '', 'pole wyczyszczone do poprawy');
        wpisz(k.proba.odp + 2); wpisz(k.proba.odp + 3);
        ok(dalej.disabled && kont.querySelector('.lk-odpowiedz').classList.contains('pokazane'), 'po 3 błędach wynik pokazany, „Dalej” czynne dopiero po chwili');
        rowne(kont.querySelector('.lk-proba input').value, String(k.proba.odp));
        var gdzie = L.stan.nr;
        rowne(pam().wznow, { id: 'mn-grupy', nr: gdzie, pok: 1 }, 'pokazany wynik zapisany od razu – zamknięta karta tego nie zgubi');
        L.dalej();
        rowne(L.stan.nr, gdzie, 'strzałka w prawo też nie przeskakuje pokazanego wyniku');
        L.stan.patrzy = null;   // minęły 2 sekundy
        L.dalej();
        k = L.stan.kroki[L.stan.nr];
        wpisz(k.proba.odp);
        ok(!dalej.disabled && kont.querySelector('.lk-proba input').classList.contains('dobrze'), 'dobra odpowiedź');
        L.dalej(); wpisz(L.stan.kroki[L.stan.nr].proba.odp);
        L.dalej(); wpisz(L.stan.kroki[L.stan.nr].proba.odp);
        L.dalej();
        rowne(L.stan.kroki[L.stan.nr].etap, 'zapamietaj');
        rowne(L.stan.odRazu, 3, 'za pierwszym razem dobrze');
        // przy pierwszej próbie wynik został pokazany → lekcja tylko obejrzana, nie zrobiona
        ok(!(pam().ukonczone || {})['mn-grupy'] && pam().obejrzane['mn-grupy'], 'lekcja obejrzana, nie ukończona');
        ok(!pam().wznow, 'po dojściu do końca nie ma czego wznawiać');
        ok(/obejrzana/.test(kont.querySelector('.lk-odpowiedz').textContent), 'komunikat: lekcja obejrzana');
        var koniec = kont.querySelector('.lk-odpowiedz').textContent + ' 🏅';
        L.stan.info[L.stan.nr].tekst = koniec;
        L.wstecz(); L.dalej();
        rowne(kont.querySelector('.lk-odpowiedz').textContent, koniec, 'po powrocie na ostatni krok informacja o odznace zostaje');
        var wywolane = false;
        L.stan.poZamknieciu = function () { wywolane = true; };
        L.dalej();
        ok(wywolane && !L.stan, '„Gotowe” zamyka lekcję');
      });
    });

    test('spis lekcji, zeszyt reguł i panel rodzica pokazują ukończone lekcje', function () {
      zPamiecia(function (kont, pam) {
        L.magazyn.zapisz('Ola', { ukonczone: { 'dod-os': '2026-12-06' }, wznow: { id: 'odj-os', nr: 3 } });
        L.renderSpis(kont);
        rowne(kont.querySelectorAll('.lk-lekcja').length, L.LISTA.length, 'wszystkie lekcje w spisie');
        ok(kont.querySelector('.lk-lekcja[data-id="dod-os"]').classList.contains('zrobiona'), 'ukończona ma ✔⭐');
        ok(kont.querySelector('.lk-wznow') && /Odejmowanie na osi/.test(kont.querySelector('.lk-wznow').textContent), 'baner „Dokończ”');
        L.renderZeszyt(kont);
        rowne(kont.querySelectorAll('.lk-regula:not(.zakryta)').length, 1, 'jedna odkryta reguła');
        rowne(kont.querySelectorAll('.lk-regula.zakryta').length, L.LISTA.length - 1);
        L.renderPanel(kont);
        ok(new RegExp('Ola: ukończone lekcje 1 z ' + L.LISTA.length).test(kont.textContent), 'panel rodzica – Ola');
        ok(new RegExp('Kuba: ukończone lekcje 0 z ' + L.LISTA.length).test(kont.textContent), 'panel rodzica – Kuba');
      });
    });

    test('ukończona lekcja zapisuje się w profilu zaznaczonego dziecka; dwoje dzieci się nie miesza', function () {
      zPamiecia(function (kont, pam, zapisy) {
        rowne(L.ukonczone('Kuba'), {}, 'stare dane bez pola „lekcje” = nic nie ukończone');
        przejdzLekcje(kont, 'dod-co-to');
        ok(pam('Ola').ukonczone && pam('Ola').ukonczone['dod-co-to'], 'Ola: lekcja ukończona w profilu');
        ok(zapisy.indexOf('profile') >= 0, 'zapis profilu (pamięć przeglądarki / profile.json)');
        rowne(L.ukonczone('Kuba'), {}, 'Kuba nic nie ukończył');
        rowne(Zapis.dziecko('Kuba').lekcje, undefined, 'profil Kuby nietknięty');
        L.zamknij();
        L.dziecko = 'Kuba';
        przejdzLekcje(kont, 'mn-grupy');
        rowne(Object.keys(L.ukonczone('Kuba')), ['mn-grupy'], 'Kuba: tylko swoja lekcja');
        rowne(Object.keys(L.ukonczone('Ola')), ['dod-co-to'], 'Ola: tylko swoja lekcja');
        ok(!L.ukonczone('Kuba')['dod-co-to'], 'lekcja Oli nie jest ukończona u Kuby');
        // bez zaznaczonego dziecka nic się nie zapisuje
        L.zamknij(); L.dziecko = null;
        przejdzLekcje(kont, 'dz-rodzina');
        ok(!L.ukonczone('Ola')['dz-rodzina'] && !L.ukonczone('Kuba')['dz-rodzina'], 'bez imienia brak zapisu');
      });
    });

    test('kółka z numerami: niebieskie = nieukończona, zielone z ✓ = ukończona przez to dziecko; ponowne przejście zostaje zielone', function () {
      zPamiecia(function (kont) {
        L.magazyn.zapisz('Ola', { ukonczone: { 'odj-os': '2026-12-01' } });
        L.renderSpis(kont);
        var zrob = kont.querySelector('.lk-lekcja[data-id="odj-os"]'), nie = kont.querySelector('.lk-lekcja[data-id="dod-os"]');
        ok(zrob.classList.contains('zrobiona') && !nie.classList.contains('zrobiona'), 'klasa „zrobiona” tylko przy ukończonej');
        ok(/– ukończona$/.test(zrob.getAttribute('aria-label')), 'opis dla czytnika: ' + zrob.getAttribute('aria-label'));
        ok(/nieukończona$/.test(nie.getAttribute('aria-label')), 'opis dla czytnika (nieukończona)');
        // kolory z prawdziwego css/style.css (tests.html go nie wczytuje – dołączamy na chwilę)
        var css = null;
        try { var x = new XMLHttpRequest(); x.open('GET', 'css/style.css', false); x.send(); if (x.responseText) css = x.responseText; } catch (e) { css = null; }
        if (css) {
          var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
          try {
            var kz = getComputedStyle(zrob.querySelector('.lk-nr')).backgroundColor, kn = getComputedStyle(nie.querySelector('.lk-nr')).backgroundColor;
            ok(/rgb\(\s*102,\s*187,\s*106\)/.test(kz), 'ukończona – zielone kółko (' + kz + ')');
            ok(/rgb\(\s*59,\s*125,\s*221\)/.test(kn), 'nieukończona – niebieskie kółko (' + kn + ')');
            rowne(getComputedStyle(zrob.querySelector('.lk-nr'), '::after').content, '"✓"', '✓ przy zielonym kółku');
          } finally { st.remove(); }
        }
        L.dziecko = 'Kuba';
        L.renderSpis(kont);
        ok(!kont.querySelector('.lk-lekcja.zrobiona'), 'u Kuby wszystkie kółka niebieskie');
        L.dziecko = 'Ola';
        przejdzLekcje(kont, 'odj-os');
        L.zamknij(); L.renderSpis(kont);
        ok(kont.querySelector('.lk-lekcja[data-id="odj-os"]').classList.contains('zrobiona'), 'po ponownym przejściu dalej zielone');
      });
    });

    test('lekcje wymagają zaznaczonego imienia (jak inne działy)', function () {
      var stareApp = window.App, sek = Util.el('div', { id: 'ekran-lekcje', style: 'display:none' }, [Util.el('div', { id: 'lekcje-tresc' })]);
      var stareDziecko = L.dziecko, pokazane = [];
      document.body.appendChild(sek);
      try {
        window.App = { wybrane: null, wymagajImienia: function () { return !!window.App.wybrane; }, pokazEkran: function (e) { pokazane.push(e); } };
        rowne(L.pokaz(), false, 'bez imienia lekcje się nie otwierają');
        rowne(pokazane, [], 'ekran lekcji nie pokazany');
        window.App.wybrane = 'Ola';
        rowne(L.pokaz(), true);
        rowne(pokazane, ['lekcje']);
        rowne(L.dziecko, 'Ola', 'lekcje dla zaznaczonego dziecka');
      } finally { window.App = stareApp; L.dziecko = stareDziecko; L.stan = null; sek.remove(); }
    });

    test('łączenie danych (import kopii) sumuje ukończone lekcje dziecka', function () {
      var a = { profile: { dzieci: [{ imie: 'Ola', zmieniono: 5, lekcje: { ukonczone: { 'dod-os': '2026-12-01' } } }, { imie: 'Kuba', zmieniono: 1 }] }, ustawienia: {}, historia: [], sesje: {} };
      var b = { profile: { dzieci: [{ imie: 'Ola', zmieniono: 1, lekcje: { ukonczone: { 'mn-grupy': '2026-12-02', 'dod-os': '2026-12-09' } } }, { imie: 'Kuba', zmieniono: 9, lekcje: { ukonczone: { 'dz-rodzina': '2026-12-03' } } }] }, ustawienia: {}, historia: [], sesje: {} };
      var w = Zapis.scal(a, b);
      var ola = w.profile.dzieci.filter(function (d) { return d.imie === 'Ola'; })[0], kuba = w.profile.dzieci.filter(function (d) { return d.imie === 'Kuba'; })[0];
      rowne(ola.lekcje.ukonczone, { 'dod-os': '2026-12-01', 'mn-grupy': '2026-12-02' }, 'Ola: suma, starsza data zostaje');
      rowne(kuba.lekcje.ukonczone, { 'dz-rodzina': '2026-12-03' }, 'Kuba: lekcje z kopii');
    });

    test('tematy 1–5: lekcje geometrii, Mistrza tabliczki, liczb, ułamków i danych; działy i lekcje w kolejności klas', function () {
      ['liczby', 'geometria', 'tabliczka', 'ulamki', 'dane'].forEach(function (d) { ok(L.wDziale(d).length >= 3, d + ': co najmniej 3 lekcje'); });
      ok(L.wDziale('ulamki').length >= 4 && L.wDziale('dane').length >= 4, 'ułamki i dane – po kilka lekcji');
      ['g-figury', 'g-boki', 'g-linijka', 'g-obwod', 'g-symetria', 'tb-razy9', 'tb-razy4', 'tb-kwadraty', 'lb-parzyste', 'lb-ciagi', 'lb-os', 'lb-porownaj', 'lb-zaokr',
        'u-polowa', 'u-czesci', 'u-z-liczby', 'u-piata-osma', 'd-tabela', 'd-slupki', 'd-pytania', 'd-piktogram'].forEach(function (id) { ok(L.znajdz(id), 'brak lekcji ' + id); });
      ok(!L.LISTA.some(function (l) { return l.dzial === 'tabliczka' && /grupy|tablica|latwe/.test(l.id); }), 'Mistrz tabliczki nie powtarza lekcji mnożenia');
      L.DZIALY.forEach(function (d) {
        var k = L.wDziale(d.id).map(function (l) { return l.kl; });
        ok(k.every(function (x, i) { return !i || k[i - 1] <= x; }), d.id + ': lekcje według klas ' + k.join(','));
        ok(/^kl\. [1-3](–[1-3])?$/.test(L.klasyDzialu(d.id)), d.id + ': ' + L.klasyDzialu(d.id));
      });
      var pierwsze = L.DZIALY.map(function (d) { return Math.min.apply(null, L.wDziale(d.id).map(function (l) { return l.kl; })); });
      ok(pierwsze.every(function (x, i) { return !i || pierwsze[i - 1] <= x; }), 'działy od klasy 1 do 3: ' + pierwsze.join(','));
    });

    test('ułamki i dane pokazują typowe błędy: nierówne części to nie połowy, skala osi nie zawsze co 1, klucz piktogramu', function () {
      function sceny(id) { return [].concat.apply([], L.kroki(L.znajdz(id), Util.zZiarnem(1)).map(function (k) { return k.rys ? [].concat(k.rys) : []; })); }
      var nierowne = sceny('u-polowa').filter(function (s) { return s.typ === 'lk-ulamek' && s.elementy.some(function (e) { return e.czesci && e.x; }); });
      ok(nierowne.length >= 1, 'połowa: przekreślony podział na nierówne części');
      ok(sceny('u-czesci').some(function (s) { return s.typ === 'lk-ulamek' && s.elementy.some(function (e) { return e.czesci && e.x; }); }), 'ćwiartka: nierówne kawałki');
      ok(sceny('d-slupki').some(function (s) { return s.typ === 'lk-wykres' && s.skala === 2 && s.osKolor; }), 'diagram: oś co 2 wyróżniona');
      ok(sceny('d-slupki').some(function (s) { return s.typ === 'lk-wykres' && s.skala >= 5; }), 'diagram: oś co 5 albo co 10');
      ok(sceny('d-piktogram').some(function (s) { return s.typ === 'lk-piktogram' && s.klucz > 1 && s.kluczWyr; }), 'piktogram: klucz 1 obrazek = 2');
      ok(sceny('lb-os').some(function (s) { return s.typ === 'lk-os' && s.krok > 1; }), 'oś liczbowa: kreski co 5');
      var svg = PodpRysuj.svg(nierowne[0]);
      ok(/stroke="#d83a3a"/.test(svg), 'czerwony krzyżyk na złym podziale');
      ok(/<text[^>]*>1<\/text>/.test(PodpRysuj.svg({ typ: 'lk-ulamek', elementy: [{ ks: 'kolo', n: 2, zazn: 1, et: '1/2' }] })), 'ułamek piętrowo: licznik');
    });

    test('odpowiedzi tekstowe („tak/nie”, znaki <, =, >, ½ ⅓ ¼): wybór działa, zapis po odpowiedzi', function () {
      zPamiecia(function (kont) {
        L.otworz('lb-porownaj', kont, { los: Util.zZiarnem(2), auto: false });
        while (!(L.stan.kroki[L.stan.nr].pytanie && L.stan.kroki[L.stan.nr].pytanie.odp === '<')) L.dalej();
        var opcje = [].slice.call(kont.querySelectorAll('.lk-opcja'));
        rowne(opcje.map(function (b) { return b.textContent; }), ['<', '=', '>'], 'stała kolejność znaków');
        opcje[2].click();
        ok(kont.querySelector('.lk-dalej').disabled, 'zły znak');
        opcje[0].click();
        ok(!kont.querySelector('.lk-dalej').disabled, 'dobry znak');
        ok(/9 < 12/.test(kont.querySelector('.lk-zapis').textContent), 'zapis po odpowiedzi: ' + kont.querySelector('.lk-zapis').textContent);
        L.zamknij();
        L.otworz('u-czesci', kont, { los: Util.zZiarnem(2), auto: false });
        while (!L.stan.kroki[L.stan.nr].pytanie) L.dalej();
        ok([].some.call(kont.querySelectorAll('.lk-opcja'), function (b) { return b.textContent === '¼'; }), 'symbole ułamków na przyciskach');
        ok(/jedna czwarta/.test(L.mowa({ tekst: 'Ile to ¼ z 8?', etap: 'zrob' })), 'mowa czyta ułamki słowami');
        ok(/jedna piąta.*jedna ósma/.test(L.mowa({ tekst: '⅕ i ⅛', etap: 'zrob' })), 'mowa czyta ⅕ i ⅛');
      });
    });

    test('„Spróbuj sam” z rysunkiem (oś, linijka, wykres): rysunek widać przy zadaniu, wpis sprawdzany', function () {
      zPamiecia(function (kont) {
        ['lb-os', 'g-linijka', 'd-slupki', 'd-piktogram', 'u-polowa', 'g-symetria'].forEach(function (id) {
          L.otworz(id, kont, { los: Util.zZiarnem(4), auto: false });
          var nr = L.stan.kroki.map(function (k) { return !!k.proba; }).indexOf(true);
          L.zamknij();
          L.otworz(id, kont, { los: Util.zZiarnem(4), auto: false, nr: nr });
          var k = L.stan.kroki[L.stan.nr];
          ok(k.proba && k.rys && !kont.querySelector('.lk-scena').hidden && kont.querySelector('.lk-scena svg'), id + ': rysunek przy zadaniu');
          ok(!/NaN|undefined/.test(kont.querySelector('.lk-scena').innerHTML), id + ': rysunek bez NaN');
          var inp = kont.querySelector('.lk-proba input');
          inp.value = String(k.proba.odp); inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
          ok(!kont.querySelector('.lk-dalej').disabled, id + ': dobra odpowiedź przyjęta');
          L.zamknij();
        });
        przejdzLekcje(kont, 'u-kilka');
        przejdzLekcje(kont, 'd-tabela');
      });
    });
  };
})();
