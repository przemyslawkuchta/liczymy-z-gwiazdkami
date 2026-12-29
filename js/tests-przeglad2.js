/* tests-przeglad2.js – testy poprawek po drugim przeglądzie (kod i animacje, 29.12.2026). */
window.TestyPrzegladu2 = function (h) {
  'use strict';
  var grupa = h.grupa, test = h.test, ok = h.ok, rowne = h.rowne;
  function doc(svg) { var d = document.createElement('div'); d.innerHTML = '<svg>' + svg + '</svg>'; return d; }
  function atr(el, n) { return +el.getAttribute(n); }
  function opoznienia(d) { return Array.prototype.map.call(d.querySelectorAll('g.pr-pop[style*="delay"]'), function (g) { return g.querySelector('circle') ? parseFloat(g.style.animationDelay) : null; }).filter(function (x) { return x != null; }); }
  function zadanieLicz(a, b) { return { id: 1, typ: 'dodawanie', znak: '+', a: a, b: b, wynik: a + b, odpowiedz: a + b, puste: 'wynik', poziom: 2, proby: 0, wykluczone: [], wartosc: null, rozwiazane: false }; }
  function sesja(t) { return { imie: 'T', sprawdzen: 0, zadania: t, ustawienia: {} }; }

  grupa('Drugi przegląd 29.12.2026: błędy');

  test('zegar: krok minut z poziomu zadania – w rozgrzewce da się ustawić każdą minutę', function () {
    rowne(Zegar.krokMinut({ m: 25, ustTematu: { poziom: 5 } }), 1, 'poziom 5');
    rowne(Zegar.krokMinut({ m: 26, ustTematu: { poziom: 5 } }), 1);
    rowne(Zegar.krokMinut({ m: 25, ustTematu: { poziom: 4 } }), 5, 'poziom 4');
  });

  test('„Ta odpowiedź już była” dopiero po ponownym wpisaniu tej samej liczby', function () {
    var s = sesja([zadanieLicz(3, 4)]), t = s.zadania[0];
    Session.ustawOdpowiedz(s, 0, '8'); Session.sprawdz(s);
    ok(t.doPoprawy, 'do poprawy'); ok(!Session.wpisanaZnowu(t), 'pierwsza pomyłka');
    Session.ustawOdpowiedz(s, 0, '8'); ok(!Session.wpisanaZnowu(t), 'pole bez zmian');
    Session.ustawOdpowiedz(s, 0, ''); ok(!Session.wpisanaZnowu(t), 'puste');
    Session.ustawOdpowiedz(s, 0, '8'); ok(Session.wpisanaZnowu(t), 'ta sama liczba jeszcze raz');
    ok(!Session.gotowaDoSprawdzenia(s), 'nie da się jej sprawdzić drugi raz');
    Session.ustawOdpowiedz(s, 0, '7'); ok(!Session.wpisanaZnowu(t), 'nowa liczba');
  });

  test('zagadka: „już była” też dopiero po ponownym wpisaniu', function () {
    var s = sesja([{ zagadka: true, proby: 0, rozwiazane: false, pola: [{ odp: 5, w: null, wyk: [] }] }]), t = s.zadania[0];
    Session.ustawPole(s, 0, 0, 6); Session.sprawdz(s);
    ok(t.doPoprawy && !Session.wpisanaZnowu(t), 'pierwszy raz');
    Session.ustawPole(s, 0, 0, ''); Session.ustawPole(s, 0, 0, 6);
    ok(Session.wpisanaZnowu(t), 'drugi raz');
  });

  test('klocki setek: pasek to 10 jedności, setka i ściana tysiąca to 10 × 10', function () {
    [{ t: 1, s: 1, d: 1, j: 1 }, { s: 3, d: 4, j: 7 }, { t: 9, s: 9, d: 9, j: 9 }].forEach(function (o) {
      var d = doc(Tysiac.klocki(o).svg), j = d.querySelector('.ty-j'), u = atr(j, 'width');
      rowne(atr(j, 'height'), u);
      rowne([atr(d.querySelector('.ty-d'), 'width'), atr(d.querySelector('.ty-d'), 'height')], [u, 10 * u], 'dziesiątka');
      rowne([atr(d.querySelector('.ty-s'), 'width'), atr(d.querySelector('.ty-s'), 'height')], [10 * u, 10 * u], 'setka');
      if (o.t) rowne(atr(d.querySelector('.ty-t'), 'width'), 10 * u, 'tysiąc');
      rowne(['t', 's', 'd', 'j'].map(function (k) { return d.querySelectorAll('.ty-' + k).length; }), [o.t || 0, o.s, o.d, o.j], 'liczba klocków');
    });
  });

  test('klocki liczb dwucyfrowych: pasek ma wysokość 10 kostek', function () {
    var d = doc(Dwucyfrowe.klocki({ wiersze: [47, 28] }).svg), p = d.querySelector('.dw-d'), k = d.querySelector('.dw-j');
    rowne([atr(p, 'width'), atr(p, 'height')], [atr(k, 'width'), 10 * atr(k, 'height')]);
    rowne([d.querySelectorAll('.dw-d').length, d.querySelectorAll('.dw-j').length], [6, 15]);
  });

  test('ołówek na linijce kończy się dokładnie na mierzonej kresce', function () {
    var d = doc(PodpRysuj.svg({ typ: 'lk-linijka', od: 0, dl: 7, max: 10 })), xs = d.querySelector('.lk-czubek').getAttribute('points').split(' ').map(function (p) { return +p.split(',')[0]; });
    rowne(Math.max.apply(null, xs), 40 + 7 * 66);
  });

  test('rozdawanie jabłek: najpierw po jednym na każdy talerz, potem następna runda', function () {
    var o = opoznienia(doc(PodpRysuj.svg({ typ: 'talerze', ile: 3, po: 4, noweJablka: true, rundami: true })));
    rowne(o.length, 12);
    var t = function (i, j) { return o[i * 4 + j]; };
    ok(t(0, 0) < t(1, 0) && t(1, 0) < t(2, 0) && t(2, 0) < t(0, 1), 'rundami: ' + o.join(' '));
    var p = opoznienia(doc(PodpRysuj.svg({ typ: 'talerze', ile: 3, po: 4, noweJablka: true })));
    ok(p[3] < p[4] && p[7] < p[8], 'talerz po talerzu');
    rowne(opoznienia(doc(PodpRysuj.svg({ typ: 'talerze', ile: 3, po: 4, noweJablka: true, rundami: true, jablkaOd: 3 }))).length, 3, 'tylko ostatnia runda');
  });

  grupa('Drugi przegląd 29.12.2026: animacje i podpowiedzi');

  function kroki(id, a, b) { return Podpowiedzi.metoda(id).kroki(a, b); }
  test('dopełnianie: kropki przechodzą z dolnego rzędu, a klocki zsuwają się i zamieniają', function () {
    for (var a = 11; a < 60; a += 7) for (var b = 2; b < 40; b += 3) {
      if (a % 10 + b % 10 > 10) {
        var sc = kroki('dod-dziesiatka', a, b).map(function (k) { return PodpRysuj.svg(k.rys); }).filter(function (s) { return /pr-suwaj/.test(s); });
        rowne(sc.length, 1, a + ' + ' + b);
        var x = a + Math.floor(b / 10) * 10, reszta = b % 10 - (10 - x % 10);
        rowne(sc[0].match(/pr-suwaj/g).length, 10 - x % 10 + reszta, 'kropek w ruchu ' + a + ' + ' + b);
      }
      var kl = kroki('dod-klocki', a, b).map(function (k) { return PodpRysuj.svg(k.rys); }).join('');
      ok(/pr-suwaj/.test(kl) && !/NaN|undefined/.test(kl), 'klocki ' + a + ' + ' + b);
      if (a % 10 < b % 10 && a > b) ok(!/NaN|undefined/.test(kroki('odj-klocki', a, b).map(function (k) { return PodpRysuj.svg(k.rys); }).join('')), a + ' − ' + b);
    }
  });
  test('rozmienianie: 10 nowych kostek wychodzi z ostatniego paska', function () {
    var s = PodpRysuj.svg(kroki('odj-klocki', 43, 18)[2].rys);
    ok(s.match(/pr-suwaj/g).length >= 9, 'kostki w ruchu');
  });

  test('działanie pojawia się po skoku, a nie przed nim', function () {
    var k = kroki('dod-os', 46, 27)[1];
    ok(PodpRysuj.czas(k.rys) >= 1.2, 'jeden skok');
    ok(PodpRysuj.czas({ typ: 'os', od: 0, do: 40, start: 0, skoki: [1, 2, 3].map(function (i) { return { z: i * 10 - 10, na: i * 10, et: '+10', nowy: true }; }) }) > 2, 'trzy skoki po kolei');
    rowne(PodpRysuj.czas({ typ: 'rozklad', tokeny: ['1'] }), 0, 'bez ruchu');
    rowne(PodpRysuj.czas(null), 0);
  });

  test('mnożenie: liczone rzędy podświetlone po kolei, reszta blednie', function () {
    var k = kroki('mn-rozklad', 7, 8), d = doc(PodpRysuj.svg(k[1].rys));
    var pasy = d.querySelectorAll('rect.pr-pojaw'); rowne(pasy.length, 5, 'pasy');
    ok(parseFloat(pasy[0].style.animationDelay) < parseFloat(pasy[4].style.animationDelay), 'po kolei');
    rowne(d.querySelectorAll('circle[opacity]').length, 16, 'blade');
    rowne(doc(PodpRysuj.svg(k[3].rys)).querySelectorAll('rect.pr-pojaw').length, 0, 'na końcu bez podświetlenia');
  });

  test('waga: krok „za nisko” naprawdę pokazuje za ciężką szalkę', function () {
    var i = 0;
    [1, 2, 3].forEach(function (poz) {
      Session.nowa('T', Tematy.ustawieniaSesji({ id: 'wazenie', poziom: poz, liczba: 5, rodzaje: ['waz-waga'] }, false)).zadania.forEach(function (t) {
        var l = Wazenie.zaCiezko(t); i++;
        ok(l.reduce(function (a, g) { return a + g; }, 0) > t.masa, t.masa + ': ' + l.join('+'));
      });
    });
    ok(i >= 9, 'zadań: ' + i);
  });

  test('po pomyłce można zobaczyć inny sposób; każdy pasuje do zadania', function () {
    var s = sesja([zadanieLicz(38, 7)]), t = s.zadania[0], byly = {};
    Podpowiedzi.uzyj(s, 0);
    var ile = Podpowiedzi.inneSposoby(t).length; ok(ile >= 2, 'innych: ' + ile);
    byly[t.metoda] = 1;
    for (var i = 0; i < ile; i++) { var x = Podpowiedzi.innySposob(s, 0); ok(!byly[t.metoda], 'nowy: ' + t.metoda); byly[t.metoda] = 1; rowne(x.wynik, 45); }
    rowne(Podpowiedzi.inneSposoby({ zagadka: true }), [], 'zagadki nie mają innych sposobów');
  });

  test('sama podpowiedź nie jest błędem w słabych punktach', function () {
    function wpis(id, p, hh) { return { id: id, zadania: [{ typ: 'mnozenie', a: 7, b: 8, p: p, h: hh }] }; }
    var d = { slabe: {} };
    Slabe.aktualizuj('T', wpis('1', 0, true), d); rowne(Slabe.lista('T', d).length, 0, 'podpowiedź nie dodaje');
    Slabe.aktualizuj('T', wpis('2', 1, false), d); rowne(Slabe.lista('T', d).length, 1, 'błąd dodaje');
    Slabe.aktualizuj('T', wpis('3', 0, false), d);
    Slabe.aktualizuj('T', wpis('4', 0, true), d);
    var p = Slabe.lista('T', d)[0]; rowne([p.sukcesy.length, p.bledy], [1, 1], 'podpowiedź nie zeruje postępu i nie jest sukcesem');
  });

  test('okno podpowiedzi: „Powtórz” zostaje w tym samym kroku, „Od początku” wraca', function () {
    if (!document.getElementById('podp-powtorz')) return;
    PodpOkno.otworz(Podpowiedzi.przyklad(Podpowiedzi.metoda('dod-os')), { tryb: 'galeria' });
    PodpOkno.dalej(); PodpOkno.dalej(); PodpOkno.powtorz();
    rowne(PodpOkno.stan.nr, 2, 'ten sam krok');
    PodpOkno.odPoczatku(); rowne(PodpOkno.stan.nr, 0, 'początek');
    PodpOkno.zamknij(false);
  });
};
