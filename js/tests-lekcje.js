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
    function rozwiaz(p) {
      if (p.dzialanie) { var d = p.dzialanie.match(/^(\d+) (.) (\d+)$/); return licz(+d[1], d[2], +d[3]); }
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
      L.DZIALY.forEach(function (d) { ok(L.wDziale(d.id).length >= 3, d.nazwa + ': co najmniej 3 lekcje'); });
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
        rowne(w.length, 3, l.id + ' krok ' + i + ': liczba odpowiedzi');
        ok(w.indexOf(k.pytanie.odp) >= 0, l.id + ' krok ' + i + ': brak dobrej odpowiedzi');
        ok(w.every(function (x) { return x >= 0 && Math.round(x) === x; }), l.id + ' krok ' + i + ': odpowiedzi całkowite, nieujemne');
        rowne(w.filter(function (x, j) { return w.indexOf(x) === j; }).length, 3, l.id + ' krok ' + i + ': odpowiedzi różne');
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
        if (!k.pytanie || k.pytanie.rodzina) return;   // rodzina działań: 3 × 7 = 21 → 21 : 3 – wynik widać celowo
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
          rowne(t.filter(function (p, j) { return t.map(function (x) { return x.zad; }).indexOf(p.zad) === j; }).length, t.length, l.id + ': zadania się powtarzają');
          t.forEach(function (p) {
            rowne(rozwiaz(p), p.odp, l.id + ': ' + p.zad);
            ok(p.odp >= 0 && p.odp <= 100 && Math.round(p.odp) === p.odp, l.id + ': odpowiedź ' + p.odp + ' w ' + p.zad);
          });
        }
      });
    });

    test('„Spróbuj sam” nie zdradza wyniku: bez rysunku i zapisu, w zadaniu tylko liczby z działania', function () {
      wszystkieKroki(function (k, l, i) {
        if (!k.proba) return;
        ok(!k.rys && !k.zapis.length, l.id + ' krok ' + i + ': rysunek albo zapis przy zadaniu');
        ok(k.proba.zad.indexOf('?') >= 0, l.id + ': brak miejsca na odpowiedź: ' + k.proba.zad);
        var wZad = liczby(k.proba.zad);
        rowne(wZad.length, 2, l.id + ': w zadaniu są tylko dwie dane liczby: ' + k.proba.zad);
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

    // odtwarzacz w ukrytym kontenerze, zapis postępu w pamięci
    function zPamiecia(fn) {
      var stary = L.magazyn, pamiec = {};
      L.magazyn = { czytaj: function () { return pamiec; }, zapisz: function (o) { pamiec = JSON.parse(JSON.stringify(o)); } };
      var kont = Util.el('div', { style: 'display:none' });
      document.body.appendChild(kont);
      try { fn(kont, function () { return pamiec; }); }
      finally { L.zamknij(); L.magazyn = stary; kont.remove(); }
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
        ok(!dalej.disabled && kont.querySelector('.lk-odpowiedz').classList.contains('pokazane'), 'po 3 błędach wynik pokazany');
        rowne(kont.querySelector('.lk-proba input').value, String(k.proba.odp));
        L.dalej();
        k = L.stan.kroki[L.stan.nr];
        wpisz(k.proba.odp);
        ok(!dalej.disabled && kont.querySelector('.lk-proba input').classList.contains('dobrze'), 'dobra odpowiedź');
        L.dalej(); wpisz(L.stan.kroki[L.stan.nr].proba.odp);
        L.dalej(); wpisz(L.stan.kroki[L.stan.nr].proba.odp);
        L.dalej();
        rowne(L.stan.kroki[L.stan.nr].etap, 'zapamietaj');
        rowne(L.stan.odRazu, 3, 'za pierwszym razem dobrze');
        ok(pam().ukonczone['mn-grupy'], 'lekcja ukończona');
        ok(!pam().wznow, 'po ukończeniu nie ma czego wznawiać');
        ok(/3 z 4/.test(kont.querySelector('.lk-odpowiedz').textContent), 'podsumowanie prób');
        var wywolane = false;
        L.stan.poZamknieciu = function () { wywolane = true; };
        L.dalej();
        ok(wywolane && !L.stan, '„Gotowe” zamyka lekcję');
      });
    });

    test('spis lekcji, zeszyt reguł i panel rodzica pokazują ukończone lekcje', function () {
      zPamiecia(function (kont, pam) {
        L.magazyn.zapisz({ ukonczone: { 'dod-os': '2026-12-06' }, wznow: { id: 'odj-os', nr: 3 } });
        L.renderSpis(kont);
        rowne(kont.querySelectorAll('.lk-lekcja').length, L.LISTA.length, 'wszystkie lekcje w spisie');
        ok(kont.querySelector('.lk-lekcja[data-id="dod-os"]').classList.contains('zrobiona'), 'ukończona ma ✔⭐');
        ok(kont.querySelector('.lk-wznow') && /Odejmowanie na osi/.test(kont.querySelector('.lk-wznow').textContent), 'baner „Dokończ”');
        L.renderZeszyt(kont);
        rowne(kont.querySelectorAll('.lk-regula:not(.zakryta)').length, 1, 'jedna odkryta reguła');
        rowne(kont.querySelectorAll('.lk-regula.zakryta').length, L.LISTA.length - 1);
        L.renderPanel(kont);
        ok(new RegExp('Ukończone lekcje: 1 z ' + L.LISTA.length).test(kont.textContent), 'panel rodzica');
      });
    });
  };
})();
