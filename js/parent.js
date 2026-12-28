/* parent.js – panel rodzica (PROMPT.md, rozdz. 17): blokada pytaniem dla dorosłego, profile dzieci
   (historia, słabe punkty, wykres, usuwanie), tablice wyników (zdejmowanie wyników), głos i dźwięki, zapis danych.
   Każde usunięcie wymaga potwierdzenia w oknie dialogowym i zostawia znacznik usunięcia (storage.js),
   żeby łączenie danych z folderu i przeglądarki nie przywróciło usuniętych wpisów. */
(function () {
  'use strict';

  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var el = Util.el;

  var Panel = { odblokowany: false, zakladka: 'dzieci', dziecko: null, tabLiczba: 20, tabPoziom: 0, tabFiltr: { dz: '', zakres: 0 }, pytanie: null };
  window.Panel = Panel;

  // ---------------------------------------------------------------- blokada

  function pokazBlokade() {
    Panel.pytanie = Blokada.nowe();
    $('#blokada-pytanie').textContent = Panel.pytanie.tekst;
    $('#blokada-odp').value = '';
    $('#blokada-blad').hidden = true;
    App.pokazEkran('blokada');
    setTimeout(function () { $('#blokada-odp').focus(); }, 50);
  }

  $('#btn-panel').addEventListener('click', function () {
    Panel.odblokowany = false;
    pokazBlokade();
  });

  $('#form-blokada').addEventListener('submit', function (e) {
    e.preventDefault();
    if (Blokada.sprawdz(Panel.pytanie, $('#blokada-odp').value)) {
      Panel.odblokowany = true;
      Panel.dziecko = null;
      Panel.pokaz('dzieci');
    } else {
      var blad = $('#blokada-blad');
      Panel.pytanie = Blokada.nowe();
      $('#blokada-pytanie').textContent = Panel.pytanie.tekst;
      $('#blokada-odp').value = '';
      blad.hidden = false;
      $('#blokada-odp').focus();
    }
  });

  // wyjście z panelu zamyka go z powrotem
  $$('#ekran-panel [data-wroc]').forEach(function (b) { b.addEventListener('click', function () { Panel.odblokowany = false; }); });

  // ---------------------------------------------------------------- zakładki

  Panel.pokaz = function (zakladka, dziecko) {
    if (!Panel.odblokowany) return pokazBlokade();
    Panel.zakladka = zakladka || Panel.zakladka;
    if (dziecko !== undefined) Panel.dziecko = dziecko;
    $$('.zakladki button').forEach(function (b) {
      var akt = b.dataset.zakl === Panel.zakladka;
      b.classList.toggle('aktywny', akt);
      b.setAttribute('aria-selected', akt ? 'true' : 'false');
    });
    $$('.zakladka').forEach(function (z) { z.hidden = z.dataset.zakl !== Panel.zakladka; });
    if (Panel.zakladka === 'dzieci') renderDzieci();
    if (Panel.zakladka === 'tablice') renderTablice();
    if (Panel.zakladka === 'glos') { App.wypelnijGlosy(); App.odswiezTempo(); App.odswiezWycisz(); }
    if (Panel.zakladka === 'dane') { $('#dane-komunikat').hidden = true; App.odswiezEkranDane(); }
    if (document.body.dataset.ekran !== 'panel') App.pokazEkran('panel');
  };

  $$('.zakladki button').forEach(function (b) {
    b.addEventListener('click', function () { Panel.pokaz(b.dataset.zakl, b.dataset.zakl === 'dzieci' ? null : undefined); });
  });

  function potwierdz(tekst, przycisk) {
    return App.dialog(tekst, [
      { tekst: przycisk || 'Tak, usuń', wartosc: true, glowny: true },
      { tekst: 'Anuluj', wartosc: false }
    ]);
  }

  function opisZadan(h) {
    if (h.rozgrzewka) return '☀️ ' + h.max + ' – rozgrzewka';
    if (h.duza) return '🧩 ' + h.max + ' pól';
    if (h.pisemne) return '✏️ ' + h.max + ' pisemnie';
    if (h.temat && window.Tematy) return Tematy.opisWpisu(h);
    if (h.przestrzen) return '📦 ' + h.max + ' przestrzenne';
    var t = h.liczbowe + (h.tekstowe ? ' + ' + h.tekstowe : '') + (h.zagadki ? ' + ' + h.zagadki + ' wyzw.' : '');
    return t;
  }
  function procentH(h) { return Postepy.procentRankingu(h); }
  function przycisk(tekst, fn, klasa) { return el('button', { type: 'button', class: 'btn btn-maly ' + (klasa || ''), text: tekst, onclick: fn }); }
  function odm(n, f) { var x = Odmiana.forma(n); return f[x === 1 ? 0 : x === 2 ? 1 : 2]; }
  function sesjiTekst(n) { return n + ' ' + odm(n, ['sesja', 'sesje', 'sesji']); }

  // ---------------------------------------------------------------- dzieci

  function historiaDziecka(imie) { return Zapis.dane.historia.filter(function (h) { return h.imie === imie; }); }

  function renderDzieci() {
    var kont = $('#panel-dzieci');
    kont.innerHTML = '';
    if (Panel.dziecko && Zapis.dziecko(Panel.dziecko)) return renderDziecko(kont, Panel.dziecko);
    Panel.dziecko = null;
    var dzieci = Zapis.dzieci();
    if (!dzieci.length) { kont.appendChild(el('div', { class: 'karta' }, [el('p', { class: 'drobny', text: 'Nie ma jeszcze żadnego dziecka.' })])); return; }
    var kopia = Zapis.kopiaPotrzebna();
    if (kopia) kont.appendChild(el('div', { class: 'karta kopia-przypomnienie' }, [
      el('p', { text: '💾 ' + (kopia.nigdy ? 'Wyniki są tylko w tej przeglądarce i nie mają jeszcze kopii.' : 'Ostatnia kopia wyników była ' + kopia.dni + ' dni temu.') + ' Wyczyszczenie przeglądarki albo zmiana telefonu usunęłyby je na zawsze.' }),
      el('div', { class: 'przyciski-rzad' }, [przycisk('💾 Zapisz kopię do pliku', function () { Zapis.eksportujJson(); renderDzieci(); }, 'btn-glowny')])
    ]));
    var siatka = el('div', { class: 'panel-dzieci' });
    dzieci.forEach(function (d) {
      var hist = historiaDziecka(d.imie), ost = hist[hist.length - 1];
      var slabe = Slabe.lista(d.imie).length;
      siatka.appendChild(el('div', { class: 'karta panel-dziecko' }, [
        el('h2', { text: d.imie }),
        el('p', { class: 'drobny', text: sesjiTekst(hist.length) + (ost ? ' · ostatnio ' + Util.formatData(ost.data) : '') }),
        el('p', { class: 'drobny', text: 'Słabe punkty: ' + (slabe || 'brak') + (Zapis.sesjaWToku(d.imie) ? ' · ma niedokończone zadania' : '') }),
        el('div', { class: 'przyciski-rzad' }, [
          przycisk('🔍 Historia i słabe punkty', function () { Panel.pokaz('dzieci', d.imie); }, 'btn-glowny'),
          przycisk('📈 Wykres', function () { App.renderPostepy(d.imie, 'panel'); Panel.dziecko = null; }),
          przycisk('🗑 Usuń profil', function () { usunProfil(d.imie); }, 'btn-usun')
        ])
      ]));
    });
    kont.appendChild(siatka);
  }

  async function usunProfil(imie) {
    var n = historiaDziecka(imie).length;
    var ok = await potwierdz('Usunąć profil „' + imie + '”? Znikną też: historia (' + sesjiTekst(n) + '), wyniki na tablicach, słabe punkty i niedokończone zadania. Tego nie da się cofnąć (chyba że masz eksport danych).', 'Tak, usuń profil');
    if (!ok) return;
    await Zapis.usunDziecko(imie);
    Panel.dziecko = null;
    renderDzieci();
  }

  function renderDziecko(kont, imie) {
    kont.appendChild(el('div', { class: 'przyciski-rzad' }, [
      przycisk('← Wszystkie dzieci', function () { Panel.pokaz('dzieci', null); }),
      przycisk('📈 Wykres postępów', function () { App.renderPostepy(imie, 'panel'); })
    ]));
    kont.appendChild(el('h2', { class: 'panel-imie', text: imie }));

    if (window.Klasy) kont.appendChild(Klasy.kartaPanelu(imie, renderDzieci));
    if (window.Odznaki) kont.appendChild(Odznaki.kartaPanelu(imie));

    // słabe punkty
    var lista = Slabe.lista(imie);
    var k1 = el('div', { class: 'karta' }, [el('h2', { text: '🎯 Słabe punkty' })]);
    if (!lista.length) k1.appendChild(el('p', { class: 'drobny', text: 'Brak – świetnie! Pozycja pojawia się tu po błędzie albo po podpowiedzi.' }));
    else {
      var t = el('table', { class: 'tablica' });
      t.innerHTML = '<thead><tr><th>Co</th><th>Przykład</th><th class="num">Błędy</th><th>Postęp</th><th>Od</th><th></th></tr></thead>';
      var tb = el('tbody');
      lista.forEach(function (p) {
        var kropki = '';
        for (var i = 0; i < Slabe.SUKCESY; i++) kropki += i < p.sukcesy.length ? '●' : '○';
        var tr = el('tr');
        [Slabe.opis(p.klucz), Slabe.przyklad(p.klucz) || '—', [String(p.bledy), 'num'], [kropki + ' ' + p.sukcesy.length + ' z ' + Slabe.SUKCESY, 'postep-kropki'],
          Util.formatData(new Date(p.dodano).toISOString()).slice(0, 10)].forEach(function (c) {
          var td = el('td', { class: Array.isArray(c) ? c[1] : '' }); td.textContent = Array.isArray(c) ? c[0] : c; tr.appendChild(td);
        });
        var td = el('td');
        td.appendChild(przycisk('Usuń', async function () {
          if (!(await potwierdz('Usunąć „' + Slabe.opis(p.klucz) + '” z listy słabych punktów? Wróci, jeśli ' + imie + ' znowu się pomyli.'))) return;
          await Zapis.usunSlaby(imie, p.klucz);
          renderDzieci();
        }, 'btn-usun'));
        tr.appendChild(td);
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      k1.appendChild(el('div', { class: 'przewijana' }, [t]));
      k1.appendChild(el('p', { class: 'drobny', text: 'W kolejnych sesjach te działania stanowią najwyżej 30% zadań (jeśli pasują do wybranych ustawień). Pozycja znika po 3 poprawnych odpowiedziach za pierwszym razem, bez podpowiedzi, w 3 różnych sesjach; nowy błąd liczy od zera.' }));
      k1.appendChild(el('div', { class: 'przyciski-rzad' }, [przycisk('🗑 Wyczyść całą listę', async function () {
        if (!(await potwierdz('Wyczyścić całą listę słabych punktów dziecka ' + imie + ' (' + lista.length + ')?'))) return;
        for (var i = 0; i < lista.length; i++) await Zapis.usunSlaby(imie, lista[i].klucz);
        renderDzieci();
      }, 'btn-usun')]));
    }
    var opan = Slabe.dziecka(imie).opanowane;
    if (opan.length) {
      k1.appendChild(el('p', { class: 'drobny', text: 'Opanowane: ' + opan.slice(-12).map(function (o) { return Slabe.opis(o.klucz) + ' (' + Util.formatData(o.data).slice(0, 5) + ')'; }).join(', ') }));
    }
    kont.appendChild(k1);

    // inne trudności z ostatnich sesji (zadania z treścią i zagadki – nie trafiają do losowania)
    var hist = historiaDziecka(imie);
    var ost = hist.slice(-10), tx = { n: 0, zle: 0 }, zg = {}, dz = {};
    ost.forEach(function (h) {
      (h.zadania || []).forEach(function (z) {
        if (z.tx) { tx.n++; if (z.p || z.h) tx.zle++; }
        if (z.pol) { var qd = zg[z.zg] || (zg[z.zg] = { n: 0, zle: 0, pola: true }); qd.n += z.pol; qd.zle += z.pol - (z.odRazu || 0); return; }
        // zadania z działów (zegar, termometr…, także z rozgrzewki) – razem dla całego działu
        if (z.zg && window.Tematy && Tematy.jest(z.typ)) { var qt = dz[z.typ] || (dz[z.typ] = { n: 0, zle: 0 }); qt.n++; if (z.p || z.h) qt.zle++; return; }
        if (z.zg) { var q = zg[z.zg] || (zg[z.zg] = { n: 0, zle: 0 }); q.n++; if (z.p || z.h) q.zle++; }
      });
    });
    var inne = [];
    if (tx.n) inne.push('Zadania z treścią: ' + (tx.n - tx.zle) + ' z ' + tx.n + ' za pierwszym razem bez podpowiedzi.');
    Object.keys(dz).forEach(function (id) { inne.push(Tematy.def(id).ikona + ' ' + Tematy.def(id).nazwa + ': ' + (dz[id].n - dz[id].zle) + ' z ' + dz[id].n + ' za pierwszym razem bez podpowiedzi.'); });
    Object.keys(zg).forEach(function (r) {
      if (zg[r].pola) inne.push('Wielkie wyzwanie – ' + Zagadki.NAZWY[r].toLowerCase() + ': ' + (zg[r].n - zg[r].zle) + ' z ' + zg[r].n + ' pól od razu dobrze.');
      else if (/^p-/.test(r)) inne.push(Zagadki.NAZWY[r] + ': ' + (zg[r].n - zg[r].zle) + ' z ' + zg[r].n + ' za pierwszym razem bez podpowiedzi.');
      else inne.push('Wyzwania – ' + Zagadki.NAZWY[r].toLowerCase() + ': ' + (zg[r].n - zg[r].zle) + ' z ' + zg[r].n + ' za pierwszym razem bez podpowiedzi.');
    });
    if (inne.length) {
      kont.appendChild(el('div', { class: 'karta' }, [el('h2', { text: '📖 Zadania z treścią, działy i wyzwania (liczba ostatnich sesji: ' + ost.length + ')' }),
        el('ul', {}, inne.map(function (x) { return el('li', { text: x }); }))]));
    }

    // historia
    var k2 = el('div', { class: 'karta' }, [el('h2', { text: '🗓 Historia (' + sesjiTekst(hist.length) + ')' })]);
    if (!hist.length) k2.appendChild(el('p', { class: 'drobny', text: 'Brak skończonych sesji.' }));
    else {
      var tab = el('table', { class: 'tablica tablica-historia' });
      tab.innerHTML = '<thead><tr><th>Data</th><th class="num">Zadań</th><th class="num">Poz.</th><th class="num">Punkty</th><th class="num">%</th><th>Gwiazdki</th><th class="num">Czas</th><th>Tablica</th><th>Działania</th><th></th></tr></thead>';
      var tb2 = el('tbody');
      hist.slice().reverse().forEach(function (h) {
        var tr = el('tr'), kat = Zapis.kategoria(h);
        [[Util.formatData(h.data)], [opisZadan(h), 'num'], [String(h.poziom), 'num'], [Scoring.format(h.punkty) + ' / ' + h.max, 'num'],
          [Scoring.format(h.procent), 'num'], [App.gwiazdkiTekst(h.gwiazdki), 'gw', true], [Util.formatCzas(h.czasMs), 'num'],
          [kat ? String(kat) : (h.zdjetoZTablicy ? 'zdjęty' : '—')], [h.zakresy, 'zakresy']].forEach(function (c) {
          var td = el('td', { class: c[1] || '' });
          if (c[2]) td.innerHTML = c[0]; else td.textContent = c[0];
          tr.appendChild(td);
        });
        var td = el('td');
        td.appendChild(przycisk('Usuń', async function () {
          if (!(await potwierdz('Usunąć sesję z ' + Util.formatData(h.data) + ' (' + Scoring.format(h.punkty) + ' / ' + h.max + ' pkt)? Zniknie z historii, z wykresu i z tablicy wyników.'))) return;
          await Zapis.usunSesje(h.id);
          renderDzieci();
        }, 'btn-usun'));
        tr.appendChild(td);
        tb2.appendChild(tr);
      });
      tab.appendChild(tb2);
      k2.appendChild(el('div', { class: 'przewijana' }, [tab]));
    }
    kont.appendChild(k2);
  }

  // ---------------------------------------------------------------- tablice wyników

  function renderTablice() {
    $$('#panel-tab-liczba button').forEach(function (b) { b.classList.toggle('aktywny', +b.dataset.liczba === Panel.tabLiczba); });
    $$('#panel-tab-poziom button').forEach(function (b) { b.classList.toggle('aktywny', +b.dataset.poziom === Panel.tabPoziom); });
    var wpisy = App.filtryUstawien($('#panel-tab-filtry'), Zapis.tablica(Panel.tabPoziom || null, Panel.tabLiczba), Panel.tabFiltr, renderTablice)
      .sort(function (a, b) { return (a.poziom - b.poziom) || (b.punktyRanking - a.punktyRanking) || (a.czasMs - b.czasMs); });
    var kont = $('#panel-tablica');
    kont.innerHTML = '';
    if (!wpisy.length) { kont.appendChild(el('p', { class: 'drobny', text: 'Na tej tablicy nie ma wyników.' })); return; }
    var tab = el('table', { class: 'tablica' });
    tab.innerHTML = '<thead><tr><th class="num">Poz.</th><th>Imię</th><th class="num">Punkty</th><th class="num">%</th><th class="num">Czas</th><th>Data</th><th>Ustawienia</th><th></th></tr></thead>';
    var tb = el('tbody');
    wpisy.forEach(function (h) {
      var tr = el('tr');
      [[String(h.poziom), 'num'], [h.imie], [Scoring.format(h.punktyRanking) + ' / ' + (h.maxRanking || (h.liczbowe + h.tekstowe)), 'num'],
        [Scoring.format(procentH(h)), 'num'], [Util.formatCzas(h.czasMs), 'num'], [Util.formatData(h.data)], [h.zakresy, 'zakresy']].forEach(function (c) {
        tr.appendChild(el('td', { class: c[1] || '', text: c[0] }));
      });
      var td = el('td');
      td.appendChild(przycisk('Zdejmij z tablicy', async function () {
        if (!(await potwierdz('Zdjąć z tablicy ' + Panel.tabLiczba + ' zadań wynik: ' + h.imie + ', ' + Util.formatData(h.data) + ', ' + Scoring.format(h.punktyRanking) + ' pkt? Sesja zostanie w historii dziecka.', 'Tak, zdejmij'))) return;
        await Zapis.zdejmijZTablicy([h.id]);
        renderTablice();
      }, 'btn-usun'));
      tr.appendChild(td);
      tb.appendChild(tr);
    });
    tab.appendChild(tb);
    kont.appendChild(el('div', { class: 'przewijana' }, [tab]));
    var f = Panel.tabFiltr;
    var opis = 'tablicę ' + Panel.tabLiczba + ' zadań' + (Panel.tabPoziom ? ', poziom ' + Panel.tabPoziom : ' (wszystkie poziomy)') +
      (f.dz ? ', działania: ' + Zapis.opisDzialan(f.dz).toLowerCase() : '') + (f.zakres ? ', zakres do ' + f.zakres : '');
    kont.appendChild(el('div', { class: 'przyciski-rzad' }, [przycisk('🗑 Wyczyść widoczne wyniki (' + wpisy.length + ')', async function () {
      if (!(await potwierdz('Wyczyścić ' + opis + '? Zdejmę ' + wpisy.length + ' ' + odm(wpisy.length, ['wynik', 'wyniki', 'wyników']) + '. Sesje zostaną w historii dzieci.', 'Tak, wyczyść'))) return;
      await Zapis.zdejmijZTablicy(wpisy.map(function (h) { return h.id; }));
      renderTablice();
    }, 'btn-usun')]));
  }

  $$('#panel-tab-liczba button').forEach(function (b) { b.addEventListener('click', function () { Panel.tabLiczba = +b.dataset.liczba; renderTablice(); }); });
  $$('#panel-tab-poziom button').forEach(function (b) { b.addEventListener('click', function () { Panel.tabPoziom = +b.dataset.poziom; renderTablice(); }); });
})();
