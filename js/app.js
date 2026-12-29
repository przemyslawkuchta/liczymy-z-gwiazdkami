/* app.js – ekrany aplikacji i obsługa interfejsu. */
(function () {
  'use strict';

  var $ = function (s, k) { return (k || document).querySelector(s); };
  // Podpina kliknięcie, gdy element istnieje. Po aktualizacji strony przeglądarka może jeszcze
  // trzymać stary index.html (bez nowych przycisków) razem z nowym app.js – aplikacja ma wtedy działać.
  function naKlik(sel, fn) { var e = $(sel); if (e) e.addEventListener('click', fn); }
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  var App = {
    dziecko: null,     // imię wybranego dziecka
    sesja: null,       // stan bieżącej sesji (Session)
    zegarId: null,
    startTick: 0,
    bazaMs: 0,
    ostatniWynik: null,
    poziomTablicy: 2,
    liczbaTablicy: 20,
    tablicaPowrot: 'start',
    filtrTablicy: { dz: '', zakres: 0 },
    tryb: 'zadania'    // 'zadania', 'duza' (duża zagadka), 'pisemne' (działania pisemne) albo 'karta' (wydruk)
  };
  window.App = App;

  var DOMYSLNE = Generator.DOMYSLNE;

  // ---------------------------------------------------------------- ekrany

  function pokazEkran(nazwa) {
    if (window.Mowa) Mowa.zatrzymaj();
    $$('.ekran').forEach(function (e) { e.hidden = e.id !== 'ekran-' + nazwa; });
    document.body.dataset.ekran = nazwa;
    window.scrollTo(0, 0);
  }

  function ustawImie(imie) { $$('.imie-dziecka').forEach(function (e) { e.textContent = imie; }); }

  function dialog(tekst, przyciski) {
    return new Promise(function (ok) {
      $('#dialog-tekst').textContent = tekst;
      var kont = $('#dialog-przyciski');
      kont.innerHTML = '';
      przyciski.forEach(function (p) {
        kont.appendChild(Util.el('button', {
          type: 'button', class: 'btn ' + (p.glowny ? 'btn-glowny' : ''), text: p.tekst,
          onclick: function () { $('#dialog').hidden = true; ok(p.wartosc); }
        }));
      });
      $('#dialog').hidden = false;
    });
  }

  // ---------------------------------------------------------------- start

  function renderStart() {
    pokazEkran('start');
    if (window.Odznaki) Zapis.dzieci().forEach(function (d) { Odznaki.zalegle(d.imie); });   // za wcześniejsze ćwiczenia – zanim zacznie się coś nowego
    var lista = $('#lista-dzieci');
    lista.innerHTML = '';
    var dzieci = Zapis.dzieci();
    // zaznaczone imię zostaje, dopóki dziecko jest na liście; jedno dziecko – zaznaczone od razu
    if (App.wybrane && !dzieci.some(function (d) { return d.imie === App.wybrane; })) App.wybrane = null;
    if (!App.wybrane && dzieci.length === 1) App.wybrane = dzieci[0].imie;
    if (!dzieci.length) lista.appendChild(Util.el('p', { class: 'drobny', text: 'Nie ma jeszcze nikogo. Wpisz imię powyżej i kliknij „Dodaj”.' }));
    dzieci.forEach(function (d) {
      lista.appendChild(Util.el('button', {
        type: 'button', class: 'btn btn-dziecko', text: d.imie, role: 'radio',
        'aria-checked': d.imie === App.wybrane ? 'true' : 'false',
        onclick: function () { zaznaczDziecko(d.imie); }
      }));
    });
    odswiezWybrane();

    var dok = $('#dokoncz');
    dok.innerHTML = '';
    var sesje = Object.keys(Zapis.dane.sesje).sort();
    dok.hidden = !sesje.length;
    sesje.forEach(function (imie) {
      var s = Session.poprawCzas(Zapis.dane.sesje[imie]);
      var zrobione = s.zadania.filter(function (t) { return t.rozwiazane; }).length;
      var wpisane = s.zadania.filter(function (t) { return t.rozwiazane || Session.wypelnione(t); }).length;
      var opis = s.sprawdzen ? 'dobrze: ' + zrobione + ' z ' + s.zadania.length : 'uzupełnione: ' + wpisane + ' z ' + s.zadania.length;
      if (s.duza) {
        var pd = Session.polaDuzej(s);
        opis = 'wielkie wyzwanie, ' + (s.sprawdzen ? 'dobrze: ' + pd.dobre : 'uzupełnione: ' + (pd.pol - pd.puste)) + ' z ' + pd.pol + ' pól';
      }
      if (s.rozgrzewka) opis = 'rozgrzewka, ' + opis;
      if (s.pisemne) opis = 'liczenie pisemne, ' + opis;
      if (s.przestrzen) opis = 'myślenie przestrzenne, ' + opis;
      if (s.temat && window.Tematy && Tematy.jest(s.temat)) opis = Tematy.def(s.temat).nazwa.toLowerCase() + ', ' + opis;
      dok.appendChild(Util.el('div', { class: 'dokoncz-wiersz' }, [
        Util.el('span', { html: '<b>' + imie + '</b> – niedokończone zadania (' + opis + ', czas ' + Util.formatCzas(s.czasMs) + ')' }),
        Util.el('button', { type: 'button', class: 'btn btn-glowny', text: 'Dokończ zadania', onclick: function () { dokoncz(imie); } })
      ]));
    });
    odswiezStatusZapisu();
  }

  // Zestaw bierzemy z danych dopiero przy kliknięciu: w drugiej karcie mógł pójść dalej albo się skończyć.
  function dokoncz(imie) {
    var s = Zapis.sesjaWToku(imie);
    if (!s) return renderStart();
    App.dziecko = imie;
    wznowSesje(s);
  }

  // ---- kto liczy (zaznaczenie imienia) i co robi (dział) – dwa osobne kroki
  function zaznaczDziecko(imie) {
    App.wybrane = imie;
    $$('#lista-dzieci .btn-dziecko').forEach(function (b) { b.setAttribute('aria-checked', b.textContent === imie ? 'true' : 'false'); });
    odswiezWybrane();
  }
  App.zaznaczDziecko = zaznaczDziecko;

  function odswiezWybrane() {
    var co = $('#co-dla'), info = $('#co-info');
    co.textContent = App.wybrane ? ', ' + App.wybrane : '';
    if (App.wybrane) { info.hidden = true; info.classList.remove('uwaga'); }
    $('#ekran-start').classList.toggle('bez-imienia', !App.wybrane);
    if (window.Klasy) Klasy.odswiezStart(App.wybrane);
    if (window.Rozgrzewka) Rozgrzewka.odswiezStart(App.wybrane);
  }

  // Dział wybrany na ekranie startowym: potrzebne zaznaczone imię, inaczej komunikat (nic się nie uruchamia).
  // Czy jest zaznaczone imię? Jeśli nie – komunikat „Najpierw kliknij imię…” (także dla lekcji, js/lekcje.js).
  function wymagajImienia() {
    if (!App.wybrane) {
      var info = $('#co-info');
      info.textContent = Zapis.dzieci().length
        ? '👆 Najpierw kliknij imię dziecka powyżej – potem wybierz, co robimy.'
        : '👆 Najpierw wpisz imię dziecka powyżej i kliknij „Dodaj” – potem wybierz, co robimy.';
      info.hidden = false;
      info.classList.remove('uwaga'); void info.offsetWidth; info.classList.add('uwaga');
      if (!Zapis.dzieci().length) $('#nowe-imie').focus();
      return false;
    }
    return true;
  }
  App.wymagajImienia = wymagajImienia;

  function uruchomDzial(tryb) {
    if (!wymagajImienia()) return false;
    wybierzDziecko(App.wybrane, tryb);
    return true;
  }
  App.uruchomDzial = uruchomDzial;

  async function wybierzDziecko(imie, tryb) {
    App.dziecko = imie;
    App.tryb = tryb || 'zadania';
    var s = Zapis.sesjaWToku(imie);
    if (s) {
      var odp = await dialog(imie + ', masz niedokończone zadania. Co robimy?', [
        { tekst: 'Dokończ zadania', wartosc: 'dokoncz', glowny: true },
        { tekst: 'Zacznij nowe', wartosc: 'nowe' },
        { tekst: 'Anuluj', wartosc: null }
      ]);
      if (odp === 'dokoncz') return dokoncz(imie);
      if (!odp) return;   // stary zestaw zostaje, aż nowy naprawdę się zacznie (wtedy zajmie jego miejsce)
    }
    if (App.tryb === 'rozgrzewka') return zacznijRozgrzewke();
    renderFormularz();
  }

  // Codzienna rozgrzewka (rozgrzewka.js): od razu zadania, bez wybierania ustawień.
  function zacznijRozgrzewke() {
    App.sesja = Rozgrzewka.nowaSesja(App.dziecko);
    Zapis.zapiszSesjeWToku(App.sesja);
    Abacus.wyzeruj();
    renderSesje();
  }

  // Działy na ekranie startowym – dla zaznaczonego imienia (bez okna „kto liczy?”).
  naKlik('#btn-zadania', function () { uruchomDzial('zadania'); });     // + − × : (dawny formularz po wpisaniu imienia)
  naKlik('#btn-duza', function () { uruchomDzial('duza'); });
  naKlik('#btn-pisemne', function () { uruchomDzial('pisemne'); });
  naKlik('#btn-przestrzen', function () { uruchomDzial('przestrzen'); });

  $('#form-nowe').addEventListener('submit', function (e) {
    e.preventDefault();
    var pole = $('#nowe-imie'), blad = $('#nowe-blad');
    if (!pole.value.trim()) { blad.textContent = 'Wpisz imię.'; blad.hidden = false; return; }
    var r = Zapis.dodajDziecko(pole.value);
    if (r.blad) { blad.textContent = r.blad; blad.hidden = false; return; }
    blad.hidden = true;
    pole.value = '';
    App.wybrane = r.dziecko.imie;      // nowe imię pojawia się na liście pod polem i jest zaznaczone – zadania się nie uruchamiają
    renderStart();
  });

  function odswiezStatusZapisu() {
    var t = Zapis.tryb(), el = $('#status-zapisu');
    if (t === 'folder') el.innerHTML = '✔ Wyniki zapisują się w folderze <b>' + Zapis.nazwaFolderu() + '</b>.';
    else if (t === 'zgoda') el.innerHTML = '⚠ Kliknij <a href="#" id="link-zgoda">tutaj</a>, aby znów zapisywać w folderze <b>' + Zapis.nazwaFolderu() + '</b> (do tego czasu zapis w przeglądarce).';
    else el.innerHTML = Zapis.obslugaFolderu
      ? 'Wyniki zapisują się w pamięci przeglądarki. <a href="#" id="link-folder">Wskaż folder „dane”</a>, aby zapisywać je w plikach.'
      : 'Wyniki zapisują się w pamięci przeglądarki (ta przeglądarka nie zapisuje w folderze – użyj Edge lub Chrome).';
    if (Zapis.blad) el.innerHTML += '<br><span class="blad">' + Zapis.blad + '</span>';
    var lz = $('#link-zgoda'); if (lz) lz.onclick = function (e) { e.preventDefault(); odnowZgode(); };
    var lf = $('#link-folder'); if (lf) lf.onclick = function (e) { e.preventDefault(); wybierzFolder(); };
    odswiezEkranDane();
  }
  Zapis.onZmianaTrybu = odswiezStatusZapisu;

  // Z folderu mogły dojść dzieci i niedokończone zestawy – ekran startowy ma je od razu pokazać.
  function poPodlaczeniu() {
    if (document.body.dataset.ekran === 'start') renderStart(); else odswiezStatusZapisu();
  }

  async function wybierzFolder() {
    try {
      var nazwa = await Zapis.wybierzFolder();
      komunikatDane(nazwa === 'dane' ? 'Gotowe! Wyniki zapisują się w folderze „dane”.'
        : 'Zapisuję w folderze „' + nazwa + '”. (Zalecany jest folder „dane” obok index.html.)');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      komunikatDane('Nie udało się wybrać folderu: ' + (e && e.message || e), true);
    }
    poPodlaczeniu();
    odswiezRysunki();
    odswiezLiczydlo();
  }

  async function odnowZgode() {
    try {
      var ok = await Zapis.odnowZgode();
      if (!ok) komunikatDane('Bez zgody wyniki zapisują się w przeglądarce.', true);
    } catch (e) { komunikatDane('Nie udało się otworzyć folderu – wskaż go jeszcze raz.', true); }
    poPodlaczeniu();
    odswiezRysunki();
    odswiezLiczydlo();
  }

  // ---------------------------------------------------------------- zapis danych (ekran)

  function odswiezEkranDane() {
    var t = Zapis.tryb();
    $('#dane-status').innerHTML = t === 'folder' ? '✔ Zapis w folderze <b>' + Zapis.nazwaFolderu() + '</b> (kopia także w przeglądarce).'
      : t === 'zgoda' ? '⚠ Folder <b>' + Zapis.nazwaFolderu() + '</b> jest zapamiętany, ale przeglądarka prosi o ponowną zgodę.'
      : Zapis.obslugaFolderu ? 'Zapis tylko w pamięci przeglądarki. Wskaż folder, aby zapisywać w plikach.'
      : 'Ta przeglądarka nie potrafi zapisywać w folderze. Używaj eksportu i importu albo otwórz aplikację w Edge.';
    $('#btn-folder').hidden = !Zapis.obslugaFolderu;
    $('#btn-folder').textContent = t === 'folder' ? '📁 Wskaż inny folder' : '📁 Wskaż folder „dane”';
    $('#btn-zgoda').hidden = t !== 'zgoda';
  }

  function komunikatDane(tekst, blad) {
    var k = $('#dane-komunikat');
    k.textContent = tekst; k.hidden = false;
    k.classList.toggle('blad', !!blad);
  }

  $('#btn-folder').addEventListener('click', wybierzFolder);
  $('#btn-zgoda').addEventListener('click', odnowZgode);
  $('#btn-eksport-json').addEventListener('click', function () { Zapis.eksportujJson(); });
  $('#btn-eksport-csv').addEventListener('click', function () { Zapis.eksportujCsv(); });
  $('#plik-import').addEventListener('change', async function (e) {
    var f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      var r = await Zapis.importuj(f, function (imiona) {
        return dialog('W pliku ' + (imiona.length > 1 ? 'są usunięte profile: ' : 'jest usunięty profil: ') + imiona.join(', ') + '. Przywrócić razem z wynikami?', [
          { tekst: 'Tak, przywróć', wartosc: true, glowny: true },
          { tekst: 'Nie, pomiń', wartosc: false }
        ]);
      });
      komunikatDane('Zaimportowano: nowe sesje – ' + r.sesji + ', nowe dzieci – ' + r.dzieci + '.');
    } catch (err) { komunikatDane('Nie udało się zaimportować: ' + err.message, true); }
  });

  // ---------------------------------------------------------------- formularz

  var formularz = $('#form-ustawienia');

  (function zbudujKolumny() {
    var k = $('#kolumny');
    for (var n = 0; n <= 10; n++) {
      k.appendChild(Util.el('label', { class: 'kolumna' }, [
        Util.el('input', { type: 'checkbox', name: 'kolumna', value: String(n) }),
        Util.el('span', { text: '×' + n })
      ]));
    }
    var dz = $('#dzielniki');
    for (var m = 1; m <= 10; m++) {
      dz.appendChild(Util.el('label', { class: 'kolumna' }, [
        Util.el('input', { type: 'checkbox', name: 'dzielnik', value: String(m) }),
        Util.el('span', { text: ':' + m })
      ]));
    }
  })();

  (function zbudujDuze() {
    var kont = $('#duze-typy');
    if (!kont || !window.Duze) return;
    Duze.TYPY.forEach(function (typ) {
      kont.appendChild(Util.el('label', { class: 'kafel kafel-duza' }, [
        Util.el('input', { type: 'radio', name: 'duza', value: typ }),
        Util.el('span', {}, [Util.el('i', { class: 'duza-symbol', text: Duze.SYMBOL[typ] }), Util.el('b', { text: Duze.NAZWY[typ] }), Util.el('small', { text: Duze.OPIS[typ] })])
      ]));
    });
  })();

  function trybDuzy() { return App.tryb === 'duza'; }
  function trybKarty() { return App.tryb === 'karta'; }
  function trybPisemny() { return App.tryb === 'pisemne'; }
  function trybPrzestrzen() { return App.tryb === 'przestrzen' && !!window.Przestrzen; }
  function trybTematu() { return !!(window.Tematy && Tematy.jest(App.tryb)); }   // tematy z klas 1–3 (tematy.js): zegar, pieniądze

  // Ustawienia na początek: podpowiedź dla klasy dziecka (js/klasy.js) albo zwykłe domyślne.
  function dzialaniaNaStart(d) { return (d && window.Klasy && Klasy.dzialania(d)) || Util.kopia(DOMYSLNE); }

  function renderFormularz() {
    var karta = trybKarty();
    var d = karta ? null : Zapis.dziecko(App.dziecko);
    var zapisane = karta ? Zapis.dane.ustawienia.karta : (d && d.ustawienia);
    var u = zapisane ? Util.kopia(zapisane) : dzialaniaNaStart(d);
    var duzy = trybDuzy();
    formularz.classList.toggle('tryb-duza', duzy);
    formularz.classList.toggle('tryb-karta', karta);
    var pis = trybPisemny();
    formularz.classList.toggle('tryb-pisemne', pis);
    var prz = trybPrzestrzen();
    formularz.classList.toggle('tryb-przestrzen', prz);
    var tm = trybTematu();
    formularz.classList.toggle('tryb-temat', tm);
    formularz.dataset.temat = tm ? App.tryb : '';
    if ($('#form-powitanie')) $('#form-powitanie').hidden = karta;
    $('#form-pytanie').textContent = karta ? '🖨 Karta pracy dla nauczyciela' : duzy ? 'Jakie wielkie wyzwanie? 🧩' : pis ? 'Liczymy pisemnie ✏️' : prz ? 'Myślenie przestrzenne 📦' : 'Co ćwiczymy?';
    $('#btn-start').textContent = karta ? 'Przygotuj wydruk 🖨' : 'Start! 🚀';
    if (tm) $('#form-pytanie').textContent = Tematy.def(App.tryb).nazwa + ' ' + Tematy.def(App.tryb).ikona;
    if (formularz['druk-tytul']) {   // brak przy starym index.html z pamięci przeglądarki
      formularz['druk-tytul'].value = u.drukTytul || '';
      formularz['druk-wersje'].value = u.drukWersje || 1;
      formularz['druk-klucz'].checked = u.drukKlucz !== false;
      formularz['druk-numer'].value = '';
      formularz['druk-tekstowe'].checked = u.drukTekstowe !== false;
      formularz['druk-zagadki'].checked = u.drukZagadki !== false;
    }
    $('#naglowek-zegar').textContent = duzy || prz ? '4. Zegar' : '5. Zegar';
    if (window.Przestrzen && formularz['pr-liczba']) Przestrzen.wypelnijFormularz(formularz, u.przestrzen);
    if (tm) { $('#naglowek-zegar').textContent = '4. Czas liczenia'; Tematy.wypelnijFormularz(formularz, App.tryb, (u.tematy && u.tematy[App.tryb]) || (d && window.Klasy && Klasy.temat(d, App.tryb))); }
    if (window.Pisemne && formularz['pis-zakres']) {
      var pu = Pisemne.ustawienia(u.pisemne);
      $$('input[name=pis-op]', formularz).forEach(function (c) { c.checked = pu.dzialania.indexOf(c.value) >= 0; });
      $$('input[name=pis-zakres]', formularz).forEach(function (r) { r.checked = +r.value === pu.zakres; });
      $$('input[name=pis-prog]', formularz).forEach(function (r) { r.checked = (r.value === 'z') === !!pu.przeniesienie; });
      formularz['pis-zero'].checked = !!pu.przezZero;
      $$('input[name=pis-liczba]', formularz).forEach(function (r) { r.checked = +r.value === pu.liczba; });
      $$('input[name=pis-mnoznik]', formularz).forEach(function (r) { r.checked = +r.value === pu.mnoznik; });
    }
    $$('input[name=duza]', formularz).forEach(function (r) { r.checked = r.value === (u.duzaTyp || 'piramida'); });
    $$('input[name=wielkosc]', formularz).forEach(function (r) { r.checked = +r.value === (u.duzaWielkosc || 2); });
    if (!karta) ustawImie(App.dziecko);
    $$('input[name=op]', formularz).forEach(function (c) { c.checked = u.dzialania.indexOf(c.value) >= 0; });
    ['dodawanie', 'odejmowanie'].forEach(function (op) {
      formularz[op + '-zakres'].value = u[op].zakres;
      $$('input[name=' + op + '-prog]', formularz).forEach(function (r) { r.checked = (r.value === 'z') === !!u[op].przekroczenie; });
    });
    $$('input[name=kolumna]', formularz).forEach(function (c) { c.checked = u.mnozenie.kolumny.indexOf(+c.value) >= 0; });
    var dzielniki = Generator.ustDzielenia(u).dzielniki;
    $$('input[name=dzielnik]', formularz).forEach(function (c) { c.checked = dzielniki.indexOf(+c.value) >= 0; });
    $$('input[name=poziom]', formularz).forEach(function (r) { r.checked = +r.value === u.poziom; });
    $$('input[name=liczba]', formularz).forEach(function (r) { r.checked = +r.value === u.liczba; });
    formularz.zagadki.value = (u.zagadki && formularz.querySelector('option[value="' + u.zagadki + '"]')) ? u.zagadki : 'brak';
    formularz.zegar.checked = !!u.zegar;
    walidujFormularz();
    pokazEkran('formularz');
  }

  function czytajFormularz() {
    var zaznaczone = function (n) { var e = $('input[name=' + n + ']:checked', formularz); return e ? e.value : null; };
    return {
      dzialania: $$('input[name=op]:checked', formularz).map(function (c) { return c.value; }),
      dodawanie: { zakres: Number(formularz['dodawanie-zakres'].value), przekroczenie: zaznaczone('dodawanie-prog') === 'z' },
      odejmowanie: { zakres: Number(formularz['odejmowanie-zakres'].value), przekroczenie: zaznaczone('odejmowanie-prog') === 'z' },
      mnozenie: { kolumny: $$('input[name=kolumna]:checked', formularz).map(function (c) { return +c.value; }) },
      dzielenie: { dzielniki: $$('input[name=dzielnik]:checked', formularz).map(function (c) { return +c.value; }) },
      poziom: Number(zaznaczone('poziom')),
      liczba: Number(zaznaczone('liczba')),
      zagadki: formularz.zagadki.value,
      zegar: formularz.zegar.checked,
      // tryb „duża zagadka”: typ i wielkość (wielkość zapisujemy jako poziom – historia, wykres, filtry)
      duza: trybDuzy() ? zaznaczone('duza') : undefined,
      wielkosc: trybDuzy() ? Number(zaznaczone('wielkosc')) : undefined,
      // tryb „liczymy pisemnie”
      pisemne: trybPisemny() ? {
        dzialania: $$('input[name=pis-op]:checked', formularz).map(function (c) { return c.value; }),
        zakres: Number(zaznaczone('pis-zakres')) || 100,
        przeniesienie: zaznaczone('pis-prog') !== 'bez',
        przezZero: zaznaczone('pis-prog') !== 'bez' && formularz['pis-zero'].checked,
        liczba: Number(zaznaczone('pis-liczba')) || 6,
        mnoznik: Number(zaznaczone('pis-mnoznik')) === 2 ? 2 : 1
      } : undefined,
      // tryb „myślenie przestrzenne”
      przestrzen: trybPrzestrzen() ? Przestrzen.czytajFormularz(formularz) : undefined,
      // tematy z klas 1–3 (tematy.js)
      temat: trybTematu() ? Tematy.czytajFormularz(formularz, App.tryb) : undefined
    };
  }

  // Zwraca listę błędów { pole: komunikat }; pusty obiekt = formularz poprawny.
  function bledyFormularza(u) {
    var b = {};
    if (u.przestrzen !== undefined) return Przestrzen.bledy(u.przestrzen);
    if (u.temat !== undefined) return Tematy.bledy(u.temat);
    if (u.pisemne !== undefined) {
      if (!u.pisemne.dzialania.length) b.pisemne = 'Zaznacz co najmniej jedno działanie.';
      return b;
    }
    if (!u.dzialania.length) b.dzialania = 'Zaznacz co najmniej jedno działanie.';
    ['dodawanie', 'odejmowanie'].forEach(function (op) {
      if (u.dzialania.indexOf(op) < 0) return;
      var z = u[op].zakres;
      if (!(Number.isInteger(z) && z >= 10 && z <= 100)) b[op] = 'Wpisz liczbę od 10 do 100.';
    });
    if (u.dzialania.indexOf('mnozenie') >= 0 && !u.mnozenie.kolumny.length) b.mnozenie = 'Zaznacz co najmniej jedną kolumnę.';
    if (u.dzialania.indexOf('dzielenie') >= 0 && !(u.dzielenie && u.dzielenie.dzielniki.length)) b.dzielenie = 'Zaznacz, przez jakie liczby dzielimy.';
    if (u.duza !== undefined) {
      if (!u.duza) b.duza = 'Wybierz wyzwanie.';
      if (!u.wielkosc) b.duza = 'Wybierz, jak duże ma być wyzwanie.';
      return b;
    }
    if (!u.poziom) b.poziom = 'Wybierz poziom.';
    if (!u.liczba) b.liczba = 'Wybierz liczbę zadań.';
    return b;
  }
  App.bledyFormularza = bledyFormularza;

  function walidujFormularz() {
    var u = czytajFormularz(), b = bledyFormularza(u);
    var pisZero = formularz['pis-zero'];
    if (pisZero) {
      var bezPrzen = !!$('input[name=pis-prog][value=bez]:checked', formularz), zOdj = !!$('input[name=pis-op][value=odejmowanie]:checked', formularz);
      pisZero.disabled = bezPrzen || !zOdj;
      pisZero.closest('label').classList.toggle('wylaczone', pisZero.disabled);
      var bezMn = !$('input[name=pis-op][value=mnozenie]:checked', formularz);
      $$('input[name=pis-mnoznik]', formularz).forEach(function (r) { r.disabled = bezMn; });
      $('.pis-mnoznik', formularz).classList.toggle('wylaczone', bezMn);
    }
    $$('.dzialanie', formularz).forEach(function (d) {
      d.classList.toggle('wylaczone', u.dzialania.indexOf(d.dataset.op) < 0);
    });
    $$('[data-blad]', formularz).forEach(function (p) {
      var k = b[p.dataset.blad];
      p.hidden = !k; p.textContent = k || '';
    });
    var ok = !Object.keys(b).length;
    $('#btn-start').disabled = !ok;
    // ostrzeżenie, gdy przy tych ustawieniach jest za mało różnych zadań
    var ostr = $('#ostrzezenie-pula');
    ostr.hidden = true;
    if (ok && !trybDuzy() && !trybPisemny() && !trybPrzestrzen() && !trybTematu()) {
      var podzial = { };
      var k = u.dzialania.length;
      u.dzialania.forEach(function (op) { podzial[op] = Math.ceil(u.liczba / k); });
      var malo = u.dzialania.filter(function (op) { return Generator.rozmiarPuli(op, u) < podzial[op]; });
      if (malo.length) {
        ostr.textContent = 'Uwaga: przy tych ustawieniach jest za mało różnych zadań (' +
          malo.map(function (op) { return Generator.NAZWA[op] + ': ' + Generator.rozmiarPuli(op, u); }).join(', ') +
          '), więc niektóre się powtórzą. Możesz dodać działanie, kolumnę albo zwiększyć zakres.';
        ostr.hidden = false;
      }
    }
    return ok ? u : null;
  }

  formularz.addEventListener('input', walidujFormularz);
  formularz.addEventListener('change', walidujFormularz);
  $('#kolumny-wszystkie').addEventListener('click', function () { $$('input[name=kolumna]', formularz).forEach(function (c) { c.checked = true; }); walidujFormularz(); });
  $('#kolumny-zadne').addEventListener('click', function () { $$('input[name=kolumna]', formularz).forEach(function (c) { c.checked = false; }); walidujFormularz(); });
  $('#dzielniki-wszystkie').addEventListener('click', function () { $$('input[name=dzielnik]', formularz).forEach(function (c) { c.checked = true; }); walidujFormularz(); });
  $('#dzielniki-zadne').addEventListener('click', function () { $$('input[name=dzielnik]', formularz).forEach(function (c) { c.checked = false; }); walidujFormularz(); });

  formularz.addEventListener('submit', function (e) {
    e.preventDefault();
    var u = walidujFormularz();
    if (!u) return;
    if (trybKarty()) return przygotujKarte(u);
    var d = Zapis.dziecko(App.dziecko), stare = (d && d.ustawienia) ? d.ustawienia : dzialaniaNaStart(d), zapamietaj;
    if (u.temat) {
      // tematy z klas 1–3: własne ustawienia (ust.tematy[id]); zwykłe ustawienia dziecka zostają bez zmian (poza zegarem)
      zapamietaj = Util.kopia(stare);
      zapamietaj.tematy = Util.kopia(stare.tematy || {});
      zapamietaj.tematy[u.temat.id] = Util.kopia(u.temat);
      zapamietaj.zegar = u.zegar;
      u = Tematy.ustawieniaSesji(u.temat, u.zegar);
    } else if (u.przestrzen) {
      // myślenie przestrzenne: własne ustawienia (ust.przestrzen); zwykłe ustawienia dziecka zostają bez zmian (poza zegarem)
      zapamietaj = Util.kopia(stare);
      zapamietaj.przestrzen = Util.kopia(u.przestrzen);
      zapamietaj.zegar = u.zegar;
      u = { dzialania: [], dodawanie: Util.kopia(stare.dodawanie || DOMYSLNE.dodawanie), odejmowanie: Util.kopia(stare.odejmowanie || DOMYSLNE.odejmowanie),
        mnozenie: Util.kopia(stare.mnozenie || DOMYSLNE.mnozenie), dzielenie: Util.kopia(stare.dzielenie || DOMYSLNE.dzielenie),
        poziom: u.przestrzen.trudnosc, liczba: u.przestrzen.liczba, zagadki: 'brak', zegar: u.zegar, przestrzen: u.przestrzen };
    } else if (u.pisemne) {
      // liczenie pisemne: własne ustawienia (ust.pisemne); zwykłe ustawienia dziecka zostają bez zmian (poza zegarem)
      zapamietaj = Util.kopia(stare);
      zapamietaj.pisemne = Util.kopia(u.pisemne);
      zapamietaj.zegar = u.zegar;
      var zakresPis = { zakres: u.pisemne.zakres, przekroczenie: u.pisemne.przeniesienie };
      u = { dzialania: u.pisemne.dzialania.slice(), dodawanie: zakresPis, odejmowanie: Util.kopia(zakresPis),
        mnozenie: Util.kopia(stare.mnozenie || DOMYSLNE.mnozenie), dzielenie: Util.kopia(stare.dzielenie || DOMYSLNE.dzielenie),
        poziom: 2, liczba: u.pisemne.liczba, zagadki: 'brak', zegar: u.zegar, pisemne: u.pisemne };
    } else if (u.duza) {
      // duża zagadka: wspólne są działania, zakresy i zegar; poziom, liczba zadań i zagadki zostają z „zwykłych” ustawień
      zapamietaj = Util.kopia(stare);
      ['dzialania', 'dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie', 'zegar'].forEach(function (k) { zapamietaj[k] = Util.kopia(u[k]); });
      zapamietaj.duzaTyp = u.duza; zapamietaj.duzaWielkosc = u.wielkosc;
      u = { dzialania: u.dzialania, dodawanie: u.dodawanie, odejmowanie: u.odejmowanie, mnozenie: u.mnozenie, dzielenie: u.dzielenie,
        poziom: u.wielkosc, liczba: 0, zagadki: 'brak', zegar: u.zegar, duza: u.duza };
    } else {
      delete u.duza; delete u.wielkosc; delete u.pisemne; delete u.przestrzen;
      delete u.temat;
      zapamietaj = Util.kopia(u);
      if (stare.przestrzen) zapamietaj.przestrzen = Util.kopia(stare.przestrzen);
      if (stare.tematy) zapamietaj.tematy = Util.kopia(stare.tematy);
      if (stare.duzaTyp) { zapamietaj.duzaTyp = stare.duzaTyp; zapamietaj.duzaWielkosc = stare.duzaWielkosc; }
      if (stare.pisemne) zapamietaj.pisemne = Util.kopia(stare.pisemne);
    }
    Zapis.zapamietajUstawienia(App.dziecko, zapamietaj);
    App.sesja = Session.nowa(App.dziecko, u, Slabe.lista(App.dziecko));
    Zapis.zapiszSesjeWToku(App.sesja);
    Abacus.wyzeruj();
    renderSesje();
  });

  // ---------------------------------------------------------------- karta pracy do wydruku (druk.js)

  App.druk = { arkusze: null, opcje: null, ust: null, powrot: 'start' };

  naKlik('#btn-karta', function () {
    App.tryb = 'karta';
    App.dziecko = null;
    renderFormularz();
  });

  function opcjeKarty() {
    var w = parseInt(formularz['druk-wersje'].value, 10);
    var n = parseInt(formularz['druk-numer'].value, 10);
    return {
      tytul: formularz['druk-tytul'].value.trim() || 'Karta pracy',
      wersje: isNaN(w) ? 1 : Math.max(1, Math.min(26, w)),
      klucz: formularz['druk-klucz'].checked,
      tekstowe: formularz['druk-tekstowe'].checked,
      zagadki: formularz['druk-zagadki'].checked,
      numer: n >= 1000 && n <= 9999 ? n : null
    };
  }

  function przygotujKarte(u) {
    var o = opcjeKarty();
    var zapamietaj = Util.kopia(u);
    delete zapamietaj.duza; delete zapamietaj.wielkosc; delete zapamietaj.pisemne;
    zapamietaj.drukTytul = formularz['druk-tytul'].value.trim();
    zapamietaj.drukWersje = o.wersje;
    zapamietaj.drukKlucz = o.klucz;
    zapamietaj.drukTekstowe = o.tekstowe;
    zapamietaj.drukZagadki = o.zagadki;
    Zapis.ustawienie('karta', zapamietaj);
    var ust = Util.kopia(u);
    delete ust.duza; delete ust.wielkosc; delete ust.pisemne;
    ust.zegar = false;
    App.druk = { arkusze: Druk.przygotuj(ust, o), opcje: o, ust: ust, powrot: 'formularz' };
    pokazWydruk();
  }

  function pokazWydruk() {
    var dr = App.druk, ark = dr.arkusze;
    pokazEkran('druk');
    Druk.zbuduj($('#druk-strony'), ark, dr.opcje);
    $('#druk-inne').hidden = !dr.ust;
    // checkboxy „zadania z treścią” / „zagadki” – tylko gdy takie zadania są w zestawie
    ['tekstowe', 'zagadki'].forEach(function (co) {
      var jest = ark.some(function (a) { return a.zadania.some(function (t) { return co === 'tekstowe' ? t.tekst : t.zagadka && !t.temat; }); });
      if ($('#druk-wybor-' + co)) $('#druk-wybor-' + co).hidden = !jest;
      if ($('#druk-' + co)) $('#druk-' + co).checked = dr.opcje[co] !== false;
    });
    var stron = $$('#druk-strony .kartka').length;
    $('#druk-info').textContent = (ark[0].numer ? 'Karta nr ' + ark[0].numer + ' · ' : '') +
      (ark.length > 1 ? ark.length + ' wersje · ' : '') + stron + ' ' + Odmiana.odm(stron, 'kartka', 'kartki', 'kartek') + ' A4' +
      ' · w oknie drukowania można też wybrać „Zapisz jako PDF”.';
  }

  naKlik('#druk-drukuj', function () { window.print(); });
  ['tekstowe', 'zagadki'].forEach(function (co) {
    var c = $('#druk-' + co);
    if (c) c.addEventListener('change', function () {
      App.druk.opcje[co] = c.checked;
      pokazWydruk();
    });
  });
  naKlik('#druk-inne', function () {
    var dr = App.druk;
    if (!dr.ust) return;
    dr.opcje.numer = null;
    dr.arkusze = Druk.przygotuj(dr.ust, dr.opcje);
    pokazWydruk();
  });
  naKlik('#druk-wroc', function () {
    var dokad = App.druk.powrot;
    $('#druk-strony').innerHTML = '';
    if (dokad === 'zadania' && App.sesja) { pokazEkran('zadania'); startZegara(); }
    else if (dokad === 'formularz') renderFormularz();
    else pokazEkran('start');
  });

  // Wydruk zadań bieżącej sesji (te same zadania, które dziecko ma na ekranie, bez wpisanych odpowiedzi).
  naKlik('#btn-drukuj-sesje', function () {
    if (!App.sesja || App.sesja.zakonczona) return;   // po ostatniej odpowiedzi zaraz będą gwiazdki
    stopZegara();
    Zapis.zapiszSesjeWToku(App.sesja);
    App.druk = { arkusze: Druk.zSesji(App.sesja), opcje: { klucz: true, tytul: 'Zadania' }, ust: null, powrot: 'zadania' };
    pokazWydruk();
  });

  // ---------------------------------------------------------------- sesja

  function wznowSesje(s) {
    App.tryb = s.duza ? 'duza' : s.pisemne ? 'pisemne' : s.przestrzen ? 'przestrzen' : 'zadania';
    if (s.temat) App.tryb = s.temat;
    if (s.rozgrzewka) App.tryb = 'rozgrzewka';
    s.zakonczona = false;   // sesja, której wynik się nie zapisał (pełna pamięć), da się zakończyć jeszcze raz
    App.sesja = s;
    App.dziecko = s.imie;
    renderSesje();
  }

  // Zegar sesji liczy tylko czas pracy (poprawka 14.12.2026 – wcześniej liczył „od włączenia do teraz”, np. 28 godzin):
  // reguły (bezczynność 3 min, sen urządzenia, karta schowana, obcinanie > 3 godz.) – Session.przyrostCzasu / Session.poprawCzas.
  App.ostatniRuch = Date.now();
  ['pointerdown', 'keydown', 'input', 'wheel', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { App.ostatniRuch = Date.now(); }, { capture: true, passive: true });
  });

  function tyknij() {
    var teraz = Date.now();
    App.sesja.czasMs += Session.przyrostCzasu(teraz - App.ostatniTick, teraz - App.ostatniRuch, document.visibilityState === 'hidden');
    App.ostatniTick = teraz;
  }

  function startZegara() {
    stopZegara();
    Session.poprawCzas(App.sesja);
    App.ostatniTick = Date.now();
    App.ostatniRuch = Date.now();
    var ostatniZapis = Date.now();
    App.zegarId = setInterval(function () {
      tyknij();
      $('#zegar').textContent = Util.formatCzas(App.sesja.czasMs);
      if (Date.now() - ostatniZapis > 5000) { ostatniZapis = Date.now(); Zapis.zapiszSesjeWToku(App.sesja); }
    }, 250);
  }

  function stopZegara() {
    if (App.zegarId) {
      clearInterval(App.zegarId);
      App.zegarId = null;
      if (App.sesja) tyknij();
    }
  }

  function zapiszStan() {
    if (!App.sesja || !App.zegarId) return;
    tyknij();
    Zapis.zapiszSesjeWToku(App.sesja);
  }

  // zamknięcie okna / schowanie karty – zapisujemy natychmiast (localStorage jest synchroniczny)
  window.addEventListener('pagehide', zapiszStan);
  window.addEventListener('beforeunload', zapiszStan);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') zapiszStan();
    else if (App.zegarId) { App.ostatniTick = Date.now(); App.ostatniRuch = Date.now(); }   // po powrocie liczymy od nowa, bez przerwy
  });

  function renderSesje(odKarty) {   // odKarty – którą kartę przeczytać na głos (domyślnie pierwszą nierozwiązaną)
    var s = App.sesja;
    ustawImie(s.imie);
    $('#zegar').hidden = !s.ustawienia.zegar;
    $('#zegar').textContent = Util.formatCzas(s.czasMs);
    var lista = $('#lista-zadan');
    lista.innerHTML = '';
    lista.className = 'lista-zadan poziom-' + s.ustawienia.poziom + (s.pisemne ? ' lista-pisemne' : '') + (s.przestrzen ? ' lista-przestrzen' : '');
    if (s.temat) lista.classList.add('lista-temat', 'lista-temat-' + s.temat);
    // tematy tylko na ekran (np. ⚖️ ważenie – animowana waga) nie mają wydruku
    var btnDruk = $('#btn-drukuj-sesje');
    if (btnDruk) btnDruk.hidden = !!s.rozgrzewka || !!(s.temat && window.Tematy && Tematy.jest(s.temat) && Tematy.def(s.temat).bezDruku);
    var naglowekTekstowych = false, naglowekZagadek = false, dzialyRozg = null, blokRozg = null;
    if (s.rozgrzewka) lista.appendChild(Util.el('h2', { class: 'naglowek-tekstowe rozg-naglowek', text: '☀️ Rozgrzewka' }));
    s.zadania.forEach(function (t, i) {
      if (t.tekst && !naglowekTekstowych) {
        naglowekTekstowych = true;
        lista.appendChild(Util.el('h2', { class: 'naglowek-tekstowe', text: s.rozgrzewka ? '📖 Zadanie z treścią' : '📖 Zadania z treścią' }));
      }
      if (t.temat && s.rozgrzewka && window.Tematy) {
        // rozgrzewka: każde zadanie z działu w swoim bloku – z nazwą działu i własnym poleceniem (podobne zadanie zostaje w tym samym bloku)
        if (!dzialyRozg) dzialyRozg = lista.appendChild(Util.el('div', { class: 'rozg-dzialy', 'data-ile': String(s.zadania.filter(function (x) { return x.temat && !x.blizniak; }).length) }));
        if (!t.blizniak || !blokRozg) {
          blokRozg = dzialyRozg.appendChild(Rozgrzewka.blok(t, instrukcjaZagadek(s, t.temat, Tematy.instrukcja([t]), Tematy.instrukcja([t]).replace(/−/g, 'minus'))));
        }
        blokRozg.appendChild(Zagadki.karta(t, i));
        return;
      }
      if (t.duza && !naglowekZagadek) {
        naglowekZagadek = true;
        lista.appendChild(Util.el('h2', { class: 'naglowek-tekstowe naglowek-zagadki', text: '🧩 ' + Duze.NAZWY[t.duza] + ' (' + Duze.WIELKOSC[s.ustawienia.poziom] + ')' }));
        lista.appendChild(instrukcjaZagadek(s, t.duza, Duze.instrukcja(t.duza, t), Duze.instrukcjaMowa(t.duza, t)));
      }
      if (t.temat && !naglowekZagadek && window.Tematy) {
        naglowekZagadek = true;
        var ltm = s.zadania.filter(function (x) { return x.temat; }), dtm = Tematy.def(t.temat);
        lista.appendChild(Util.el('h2', { class: 'naglowek-tekstowe naglowek-zagadki naglowek-temat', text: dtm.ikona + ' ' + dtm.nazwa }));
        lista.appendChild(instrukcjaZagadek(s, t.temat, Tematy.instrukcja(ltm), Tematy.instrukcja(ltm).replace(/−/g, 'minus')));
      }
      if (t.przestrzen && !naglowekZagadek) {
        naglowekZagadek = true;
        var lpr = s.zadania.filter(function (x) { return x.przestrzen; });
        lista.appendChild(Util.el('h2', { class: 'naglowek-tekstowe naglowek-zagadki naglowek-przestrzen', text: '📦 Myślenie przestrzenne' }));
        lista.appendChild(instrukcjaZagadek(s, 'przestrzen', Przestrzen.instrukcja(lpr), Przestrzen.instrukcja(lpr).replace('Dotknij 🔈, żeby usłyszeć pytanie. ', '')));
      }
      if (t.pisemne && !naglowekZagadek) {
        naglowekZagadek = true;
        var lp = s.zadania.filter(function (x) { return x.pisemne; });
        lista.appendChild(Util.el('h2', { class: 'naglowek-tekstowe naglowek-zagadki naglowek-pisemne', text: '✏️ Liczymy pisemnie' }));
        lista.appendChild(instrukcjaZagadek(s, 'pisemne', Pisemne.instrukcja(lp), Pisemne.instrukcja(lp).replace(/−/g, 'minus')));
      }
      if (t.zagadka && !naglowekZagadek) {
        naglowekZagadek = true;
        lista.appendChild(Util.el('h2', { class: 'naglowek-tekstowe naglowek-zagadki', text: '🧩 Wyzwania: ' + Zagadki.NAZWY[t.rodzaj].toLowerCase() }));
        lista.appendChild(instrukcjaZagadek(s, t.rodzaj));
      }
      lista.appendChild(t.zagadka ? Zagadki.karta(t, i) : t.tekst ? kartaTekstowa(t, i) : kartaZadania(t, i));
    });
    // numery: podobne zadanie (po „Pokaż rozwiązanie”) nie przesuwa numeracji
    var lp = 0;
    $$('#lista-zadan .zadanie').forEach(function (k) {
      var t = s.zadania[+k.dataset.nr], nr = $('.nr', k);
      if (!t.blizniak) { lp++; if (nr) nr.textContent = lp + '.'; return; }
      k.classList.add('blizniak');
      if (nr) nr.textContent = '🌱';
      k.insertBefore(Util.el('p', { class: 'blizniak-info', text: '🌱 Podobne zadanie. Zrób je od razu dobrze, a odzyskasz stracony punkt!' }), k.firstChild);
    });
    pokazEkran('zadania');
    odswiezSesje();
    startZegara();
    if (window.Klasy) Klasy.startSesji(odKarty);
  }

  // Po błędzie: łagodna zachęta do podpowiedzi (od pierwszej pomyłki nic już nie kosztuje), po trzech próbach – „Pokaż rozwiązanie”.
  function przewin(el) { if (el) el.scrollIntoView({ block: 'center', behavior: PodpRysuj.spokojnie() ? 'auto' : 'smooth' }); }
  function doPola(karta) {
    var inp = $$('input.odp', karta).filter(function (x) { return !x.disabled && (x.value === '' || x.classList.contains('do-poprawy')); })[0] || $('input.odp:not([disabled])', karta);
    if (inp) inp.focus({ preventScroll: true });
  }

  function odswiezPomoc(karta, t, i) {
    var p = $('.po-bledzie', karta), pod = $('.btn-podp', karta);
    var tekst = t.pokazane ? '👀 To jest rozwiązanie: ' + rozwiazanieTekst(t)
      : t.rozwiazane || !t.proby ? ''
      : Session.moznaPokazac(t) ? 'To trudne zadanie. Możesz zobaczyć rozwiązanie' + (t.duza || t.blizniak ? '.' : ' i zrobić podobne.')
      : Session.wpisanaZnowu(t) ? 'Ta odpowiedź już była. Spróbuj innej albo kliknij 💡.'
      : t.podpowiedz && Podpowiedzi.inneSposoby(t).length ? 'Prawie! Kliknij 💡 – możesz tam zobaczyć inny sposób liczenia.'
      : 'Prawie! Kliknij 💡 – teraz podpowiedź nie zabiera już punktów.';
    if (pod) pod.classList.toggle('zacheta', !!t.proby && !t.rozwiazane);
    if (!tekst) { if (p) p.remove(); return; }
    if (!p) { p = Util.el('div', { class: 'po-bledzie' }); karta.appendChild(p); }
    var stan = (t.pokazane ? 'p' : Session.moznaPokazac(t) ? 'm' : 'z') + tekst;
    if (p.dataset.stan === stan) return;
    p.dataset.stan = stan;
    p.innerHTML = '';
    p.appendChild(Util.el('p', { text: tekst }));
    if (Session.moznaPokazac(t)) p.appendChild(Util.el('button', { type: 'button', class: 'btn btn-maly btn-pokaz', text: '👀 Pokaż rozwiązanie', onclick: function () { pokazRozwiazanie(+karta.dataset.nr); } }));
  }

  function rozwiazanieTekst(t) {
    if (!t.zagadka && !t.tekst) return t.a + ' ' + t.znak + ' ' + t.b + ' = ' + t.wynik;
    if (t.tekst) return t.odpowiedz + (t.jednostka ? ' ' + t.jednostka : '');
    return t.duza ? 'wszystkie pola są uzupełnione' : Druk.odpowiedz(t);
  }
  App.rozwiazanieTekst = rozwiazanieTekst;

  // Rozwiązanie krok po kroku (te same kroki co w podpowiedzi + wynik), potem podobne zadanie pod spodem.
  function pokazRozwiazanie(nr) {
    var s = App.sesja, t = s.zadania[nr], h = null;
    if (!Session.moznaPokazac(t)) return;
    try { h = Podpowiedzi.dlaZadania(s, nr); } catch (e) { h = null; }
    Session.pokazRozwiazanie(s, nr);
    var bl = Session.dodajBlizniaka(s, nr);
    zapiszStan();
    var dalej = function () {
      renderSesje(bl);
      var k = $('#lista-zadan .zadanie[data-nr="' + (bl >= 0 ? bl : nr) + '"]');
      przewin(k);
    };
    if (!h || t.duza) return dalej();
    var ost = h.kroki[h.kroki.length - 1], odp = rozwiazanieTekst(t);
    h = Object.assign({}, h, { kroki: h.kroki.concat([{ tekst: 'Rozwiązanie: ' + odp, rys: ost.rys, zapis: ost.zapis.concat(['✔ ' + odp]) }]) });
    PodpOkno.otworz(h, { tryb: 'rozwiazanie', info: bl >= 0 ? '🌱 Potem spróbujesz podobnego zadania.' : '', naKoniec: dalej });
  }
  App.pokazRozwiazanie = pokazRozwiazanie;

  function liczba(v) { return Util.el('span', { class: 'liczba-dz', text: String(v) }); }

  function pole(t, i) {
    var inp = Util.el('input', {
      class: 'odp', type: 'text', inputmode: Keypad.trybWpisu ? Keypad.trybWpisu() : 'none', maxlength: '3', autocomplete: 'off',
      'aria-label': 'odpowiedź do zadania ' + (i + 1)
    });
    inp.dataset.nr = i;
    if (t.wartosc !== null) inp.value = t.wartosc;
    return inp;
  }

  function kartaZadania(t, i) {
    var karta = Util.el('div', { class: 'zadanie typ-' + t.typ });
    karta.dataset.nr = i;
    karta.appendChild(Util.el('span', { class: 'nr', text: (i + 1) + '.' }));
    var dz = Util.el('div', { class: 'dzialanie-tekst' });
    if (t.poziom === 1) {
      dz.appendChild(liczba(t.a)); dz.appendChild(Util.el('span', { class: 'znak', text: t.znak }));
      dz.appendChild(liczba(t.b)); dz.appendChild(Util.el('span', { class: 'znak', text: '=' }));
      dz.appendChild(Util.el('span', { class: 'pytajnik', text: '?' }));
      karta.appendChild(dz);
      var opcje = Util.el('div', { class: 'opcje' });
      t.opcje.forEach(function (o) {
        var b = Util.el('button', { type: 'button', class: 'opcja', text: String(o) });
        b.dataset.wartosc = o;
        opcje.appendChild(b);
      });
      karta.appendChild(opcje);
    } else {
      ['a', 'znak', 'b', '=', 'wynik'].forEach(function (cz) {
        if (cz === 'znak') dz.appendChild(Util.el('span', { class: 'znak', text: t.znak }));
        else if (cz === '=') dz.appendChild(Util.el('span', { class: 'znak', text: '=' }));
        else if (t.puste === cz) dz.appendChild(pole(t, i));
        else dz.appendChild(liczba(t[cz]));
      });
      karta.appendChild(dz);
    }
    karta.appendChild(Util.el('button', {
      type: 'button', class: 'btn-podp', text: '💡 Jak to policzyć?',
      title: 'Podpowiedź krok po kroku. Zadanie z podpowiedzią daje pół punktu.'
    }));
    return karta;
  }

  // Zadanie z treścią: treść, „Przeczytaj”, brudnopis (niesprawdzany), odpowiedź, podpowiedź.
  function kartaTekstowa(t, i) {
    var karta = Util.el('div', { class: 'zadanie zadanie-tekstowe typ-' + t.typ });
    karta.dataset.nr = i;
    karta.appendChild(Util.el('span', { class: 'nr', text: (i + 1) + '.' }));
    var gora = Util.el('div', { class: 'tresc-wiersz' }, [Util.el('p', { class: 'tresc', text: t.tresc })]);
    if (window.Mowa && Mowa.dostepna) {
      gora.appendChild(Util.el('button', { type: 'button', class: 'btn btn-maly btn-czytaj', text: '🔈 Przeczytaj', title: 'Przeczytaj zadanie na głos' }));
    }
    karta.appendChild(gora);
    var brud = Util.el('input', {
      class: 'brudnopis-pole', type: 'text', maxlength: '40', autocomplete: 'off', spellcheck: 'false',
      placeholder: 'tu zapisz działanie', 'aria-label': 'brudnopis: zapisz działanie do zadania ' + (i + 1)
    });
    brud.dataset.nr = i;
    brud.value = t.brudnopis || '';
    karta.appendChild(Util.el('label', { class: 'brudnopis' }, [Util.el('span', { text: '✏️ Zapisz działanie:' }), brud]));
    var j = t.jednostka ? ' ' + t.jednostka : '';
    if (t.odpZdanie) {
      // odpowiedź pełnym zdaniem: luka na wynik (pole albo wybrana odpowiedź), słowa zgodne z liczbą
      var zd = Util.el('p', { class: 'odp-zdanie' });
      t.odpZdanie.forEach(function (k) {
        if (k.luka) zd.appendChild(t.poziom === 1 ? Util.el('span', { class: 'luka', text: ' ' }) : pole(t, i));
        else if (k.zal) { var sp = Util.el('span', { class: 'zal', text: k.zal[2] }); sp.dataset.f = k.zal.join('|'); zd.appendChild(sp); }
        else zd.appendChild(document.createTextNode(k.t));
      });
      karta.appendChild(Util.el('div', { class: 'odpowiedz-wiersz' }, [Util.el('span', { class: 'odpowiedz-etykieta', text: 'Odpowiedź:' }), zd]));
      if (t.poziom === 1) {
        var op = Util.el('div', { class: 'opcje' });
        t.opcje.forEach(function (o) { var b = Util.el('button', { type: 'button', class: 'opcja', text: String(o) }); b.dataset.wartosc = o; op.appendChild(b); });
        karta.appendChild(op);
      }
    } else if (t.poziom === 1) {
      var opcje = Util.el('div', { class: 'opcje' });
      t.opcje.forEach(function (o) {
        var b = Util.el('button', { type: 'button', class: 'opcja', text: String(o) + j });
        b.dataset.wartosc = o;
        opcje.appendChild(b);
      });
      karta.appendChild(Util.el('div', { class: 'odpowiedz-wiersz' }, [Util.el('span', { class: 'odpowiedz-etykieta', text: 'Odpowiedź:' })]));
      karta.appendChild(opcje);
    } else {
      var w = Util.el('div', { class: 'odpowiedz-wiersz' }, [Util.el('span', { class: 'odpowiedz-etykieta', text: 'Odpowiedź:' }), pole(t, i)]);
      if (t.jednostka) w.appendChild(Util.el('span', { class: 'jednostka', text: t.jednostka }));
      karta.appendChild(w);
    }
    karta.appendChild(Util.el('button', {
      type: 'button', class: 'btn-podp', text: '💡 Jak to policzyć?',
      title: 'Podpowiedź krok po kroku. Zadanie z podpowiedzią daje pół punktu.'
    }));
    return karta;
  }

  // Krótka instrukcja nad blokiem zagadek, z przyciskiem „Przeczytaj”.
  function instrukcjaZagadek(s, typ, tekst, mowa) {
    var lista = s.zadania.filter(function (t) { return t.zagadka; });
    var d = Util.el('div', { class: 'zagadki-instrukcja' }, [Util.el('p', { text: tekst || Zagadki.instrukcja(typ, lista) })]);
    if (window.Mowa && Mowa.dostepna) {
      var b = Util.el('button', { type: 'button', class: 'btn btn-maly btn-czytaj', text: '🔈 Przeczytaj', title: 'Przeczytaj instrukcję na głos' });
      b.addEventListener('click', function () { Mowa.czytaj(mowa || Zagadki.instrukcjaMowa(typ, lista), b); });
      d.appendChild(b);
      // przy „Czytaj mi” długa instrukcja czeka zwinięta pod tym przyciskiem (js/klasy.js)
      d.insertBefore(Util.el('button', { type: 'button', class: 'btn btn-maly btn-instrukcja', text: '❓ Jak to zrobić?' }), d.firstChild);
    }
    return d;
  }

  // Zagadka: pola, znaki do wyboru, kolory pól po sprawdzeniu.
  function odswiezZagadke(karta, t) {
    $$('input.odp', karta).forEach(function (inp) {
      var p = t.pola[+inp.dataset.pole];
      inp.disabled = t.rozwiazane || p.dobre;
      inp.classList.toggle('do-poprawy', p.zle);
      inp.classList.toggle('pole-dobre', p.dobre && !t.rozwiazane);
      if (p.dobre || t.rozwiazane) inp.value = p.odp;
    });
    $$('.opcja-znak', karta).forEach(function (b) {
      var p = t.pola[+b.dataset.pole], v = b.dataset.wartosc;
      b.classList.toggle('wybrana', p.w === v);
      b.classList.toggle('wykluczona', p.wyk.indexOf(v) >= 0);
      b.disabled = t.rozwiazane || p.dobre || p.wyk.indexOf(v) >= 0;
    });
    // luka ze znakiem (w dużym porównywaniu jedna w każdym wierszu – data-pole)
    $$('.zg-znak-luka', karta).forEach(function (luka) {
      var p = t.pola[+(luka.dataset.pole || 0)], w = t.rozwiazane || p.dobre ? p.odp : p.w;
      luka.textContent = w || '?';
      luka.classList.toggle('pusta', !w);
      luka.classList.toggle('dobra', !!p.dobre);
    });
  }

  // Odświeża wygląd wszystkich kart, przycisk „Sprawdź” i postęp.
  function odswiezSesje() {
    var s = App.sesja;
    $$('#lista-zadan .zadanie').forEach(function (karta) {
      var t = s.zadania[+karta.dataset.nr];
      karta.classList.toggle('ok', t.rozwiazane);
      karta.classList.toggle('z-podp', !!t.podpowiedz);
      $('.btn-podp', karta).hidden = t.rozwiazane;
      if (t.odpZdanie) {
        var v = t.rozwiazane ? t.odpowiedz : t.wartosc;
        var pusto = v === null || v === undefined || v === '';
        var fo = pusto ? 5 : Odmiana.forma(+v);
        $$('.zal', karta).forEach(function (sp) { sp.textContent = sp.dataset.f.split('|')[fo === 1 ? 0 : fo === 2 ? 1 : 2]; });
        $$('.luka', karta).forEach(function (sp) { sp.textContent = pusto ? ' ' : String(v); });
      }
      karta.classList.toggle('zle', Session.czerwone(t));
      karta.classList.toggle('pokazane', !!t.pokazane);
      odswiezPomoc(karta, t);
      if (t.zagadka) {
        odswiezZagadke(karta, t);
        if (t.pisemne) Pisemne.odswiezPomoc(karta, t);
        if (t.przestrzen) Przestrzen.odswiez(karta, t);
        if (t.temat && window.Tematy) Tematy.odswiez(karta, t);
      } else if (t.poziom === 1) {
        $$('.opcja', karta).forEach(function (b) {
          var v = +b.dataset.wartosc;
          b.classList.toggle('wybrana', t.wartosc === v);
          b.classList.toggle('wykluczona', t.wykluczone.indexOf(v) >= 0);
          b.disabled = t.rozwiazane || t.wykluczone.indexOf(v) >= 0;
        });
      } else {
        var inp = $('input.odp', karta);
        inp.disabled = t.rozwiazane;
        inp.classList.toggle('do-poprawy', t.doPoprawy);
        if (t.rozwiazane) inp.value = t.odpowiedz;
      }
    });
    var doPopr = s.duza ? 0 : s.zadania.filter(Session.czerwone).length;
    $('#btn-nastepna').hidden = doPopr < 1 || s.zadania.length < 2;
    $('#btn-nastepna').textContent = doPopr === 1 ? '↓ Ostatnie do poprawy' : '↓ Następne do poprawy (' + doPopr + ')';
    var gotowa = Session.gotowaDoSprawdzenia(s);
    var wszystko = Session.wszystkoRozwiazane(s);   // ostatnie zadanie mogło być pokazane – wtedy przycisk prowadzi do wyniku
    $('#btn-sprawdz').disabled = !gotowa && !wszystko;
    $('#btn-sprawdz').textContent = wszystko ? 'Zobacz wynik ⭐' : 'Gotowe, sprawdź wyniki';
    var puste = Session.ilePustych(s), dobre = s.zadania.filter(function (t) { return t.rozwiazane; }).length;
    var info = $('#sprawdz-info');
    if (wszystko) info.textContent = s.zadania.some(function (t) { return t.pokazane; }) ? 'Wszystko gotowe!' : 'Wszystko dobrze! ⭐';
    else if (gotowa) info.textContent = s.sprawdzen ? 'Poprawione? Sprawdź jeszcze raz!' : 'Wszystko uzupełnione – możesz sprawdzić!';
    else if (s.sprawdzen && s.zadania.some(Session.czerwone))
      info.textContent = 'Popraw zadania zaznaczone na czerwono (' + puste + ').';
    else info.textContent = 'Zostało do uzupełnienia: ' + puste + '.';
    $('#postep').textContent = s.sprawdzen ? 'Dobrze: ' + dobre + ' z ' + s.zadania.length : '';
    if (s.duza) {
      var pd = Session.polaDuzej(s);
      if (!s.zadania[0].rozwiazane && !gotowa) info.textContent = (s.sprawdzen && s.zadania[0].doPoprawy ? 'Popraw pola zaznaczone na czerwono. ' : '') + 'Zostało do uzupełnienia: ' + pd.puste + ' ' + Odmiana.odm(pd.puste, 'pole', 'pola', 'pól') + '.';
      $('#postep').textContent = s.sprawdzen ? 'Dobrze: ' + pd.dobre + ' z ' + pd.pol + ' pól' : 'Pól do wypełnienia: ' + pd.pol;
    }
  }

  var lista = $('#lista-zadan');
  document.addEventListener('liczydlo-ruch', function () {
    if (App.sesja && document.body.dataset.ekran === 'zadania') Session.liczydloRuch(App.sesja);
  });

  lista.addEventListener('input', function (e) {
    if (e.target.matches('input.brudnopis-pole')) {
      var tz = App.sesja.zadania[+e.target.dataset.nr];
      if (tz) { tz.brudnopis = e.target.value.slice(0, 40); Zapis.zapiszSesjeWToku(App.sesja); }
      return;
    }
    if (e.target.matches('input.pis-przen')) {
      // mnożenie pisemne: przeniesienie w małej kratce – pomoc bez oceny; potem kursor wraca do wyniku
      var tp = App.sesja.zadania[+e.target.dataset.nr], vp = e.target.value.replace(/\D/g, '').slice(-1);
      if (vp !== e.target.value) e.target.value = vp;
      if (tp) { Pisemne.ustawPrzen(tp, +e.target.dataset.kol, vp); Zapis.zapiszSesjeWToku(App.sesja); }
      var cel = tp && vp !== '' && e.target.closest('.zadanie').querySelector('input.pis-cyfra[data-pole="' + Pisemne.biezacaKolumna(tp) + '"]:not([disabled])');
      if (cel) cel.focus({ preventScroll: true });
      return;
    }
    if (!e.target.matches('input.odp')) return;
    var inp = e.target;
    var cyfra = inp.classList.contains('pis-cyfra');
    var czyste = inp.value.replace(/\D/g, '').slice(cyfra ? -1 : 0, cyfra ? undefined : (inp.maxLength > 0 ? inp.maxLength : 3));   // np. 4 cyfry przy liczbach do 10 000
    if (czyste !== inp.value) inp.value = czyste;
    if (czyste !== '') Session.poWpisaniu(App.sesja, +inp.dataset.nr);
    if (inp.dataset.pole != null) Session.ustawPole(App.sesja, +inp.dataset.nr, +inp.dataset.pole, czyste);
    else Session.ustawOdpowiedz(App.sesja, +inp.dataset.nr, czyste);
    odswiezSesje();
    Zapis.zapiszSesjeWToku(App.sesja);
    // działanie pisemne: po wpisaniu cyfry kursor sam przechodzi do kolejnej kratki (w lewo)
    if (cyfra && czyste !== '') Keypad.dalej(inp);
  });

  lista.addEventListener('keydown', function (e) {
    if (e.target.matches('input.odp') && e.key === 'Enter') {
      e.preventDefault();
      if (!$('#btn-sprawdz').disabled) { e.target.blur(); sprawdz(); }
      else Keypad.dalej(e.target);
    }
  });

  function pomocPisemna(e) {
    var pk = e.target.closest('.pis-pomoc, .pis-klik');
    if (!pk) return false;
    var karta = pk.closest('.zadanie'), t = App.sesja.zadania[+karta.dataset.nr];
    if (!t || t.rozwiazane) return true;
    Pisemne.przelacz(t, +pk.dataset.kol);
    Pisemne.odswiezPomoc(karta, t);
    Sounds.klik();
    Zapis.zapiszSesjeWToku(App.sesja);
    return true;
  }
  lista.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.pis-pomoc, .pis-klik')) { e.preventDefault(); pomocPisemna(e); }
  });

  lista.addEventListener('click', function (e) {
    if (pomocPisemna(e)) return;
    var bc = e.target.closest('.btn-czytaj');
    if (bc) {   // przycisk w instrukcji nad zadaniami ma własną obsługę (instrukcjaZagadek)
      var kc = bc.closest('.zadanie'), tc = kc && App.sesja.zadania[+kc.dataset.nr];
      if (tc) Mowa.czytaj(tc.mowa, bc);
      return;
    }
    var bp = e.target.closest('.btn-podp');
    if (bp) { otworzPodpowiedz(+bp.closest('.zadanie').dataset.nr); return; }
    var b = e.target.closest('.opcja');
    if (!b || b.disabled) return;
    var nr = +b.closest('.zadanie').dataset.nr;
    Session.poWpisaniu(App.sesja, nr);   // odpowiedź wybrana z gotowych też mogła powstać na liczydle
    if (b.dataset.pole != null) Session.ustawPole(App.sesja, nr, +b.dataset.pole, b.dataset.wartosc);
    else Session.ustawOdpowiedz(App.sesja, nr, b.dataset.wartosc);
    Sounds.klik();
    odswiezSesje();
    Zapis.zapiszSesjeWToku(App.sesja);
  });

  // ---------------------------------------------------------------- podpowiedzi

  function otworzPodpowiedz(nr) {
    var s = App.sesja, t = s.zadania[nr];
    if (!t || t.rozwiazane) return;
    var pierwszyRaz = !t.podpowiedz && t.proby === 0;
    var h = Podpowiedzi.uzyj(s, nr);
    if (!h) return;
    odswiezSesje();
    zapiszStan();
    PodpOkno.otworz(h, {
      tryb: 'zadanie',
      info: t.duza ? '💡 Za pole, które pokazuje podpowiedź, dostajesz pół punktu – i to jest w porządku!'
        : t.proby === 0 ? '💡 Za zadanie z podpowiedzią dostajesz pół punktu – i to jest w porządku!' : '',
      inaczej: t.proby > 0 && Podpowiedzi.inneSposoby(t).length ? function () { var x = Podpowiedzi.innySposob(s, nr); zapiszStan(); return x; } : null,
      naKoniec: function (policzeSam) {
        var karta = $('#lista-zadan .zadanie[data-nr="' + nr + '"]');
        if (!karta) return;
        przewin(karta);
        if (policzeSam) doPola(karta);
      }
    });
    if (pierwszyRaz) Sounds.klik();
  }
  App.otworzPodpowiedz = otworzPodpowiedz;

  // strona „O autorze” (z ekranu startowego i z panelu rodzica)
  ['#btn-autor', '#btn-autor-gora', '#btn-autor-panel'].forEach(function (s) { if ($(s)) $(s).addEventListener('click', function () { pokazEkran('autor'); }); });
  ['#btn-problemy', '#btn-problemy-gora', '#btn-problemy-panel'].forEach(function (s) { if ($(s)) $(s).addEventListener('click', function () { pokazEkran('problemy'); }); });

  $('#btn-galeria').addEventListener('click', function () {
    PodpOkno.renderGaleria($('#galeria-tresc'));
    pokazEkran('galeria');
  });

  async function sprawdz() {
    var s = App.sesja;
    if (!s) return;
    if (Session.wszystkoRozwiazane(s)) return koniecSesji();
    var r = Session.sprawdz(s);
    if (!r.dobre.length && !r.zle.length) return;
    if (window.Mistrz) Mistrz.zSesji(App.sesja, r);   // mnożenie z sesji liczy się do mapy Mistrza tabliczki
    if (window.Tematy && Tematy.poSprawdzeniu) await Tematy.poSprawdzeniu(App.sesja, r);   // np. żart z WIEDZĄ w ważeniu
    if (App.sesja !== s) return;   // przerwane w trakcie animacji
    if (r.koniec) return koniecSesji();
    if (r.zle.length) Sounds.zle(); else Sounds.dobrze();
    App.ostatniaPoprawka = r.zle.length ? r.zle[0] : null;   // tam zaraz przewiniemy
    odswiezSesje();
    zapiszStan();
    // przewiń do pierwszego błędnego zadania
    var pierwsze = $('#lista-zadan .zadanie.zle');
    przewin(pierwsze);
  }
  // „Następne do poprawy”: kolejna czerwona karta pod tą, którą widać na środku ekranu, a po ostatniej – od góry.
  $('#btn-nastepna').addEventListener('click', function () {
    var karty = $$('#lista-zadan .zadanie.zle'), nr = App.ostatniaPoprawka == null ? -1 : App.ostatniaPoprawka;
    var cel = karty.filter(function (k) { return +k.dataset.nr > nr; })[0] || karty[0];
    if (!cel) return;
    App.ostatniaPoprawka = +cel.dataset.nr;
    doPola(cel);
    przewin(cel);
  });
  $('#btn-sprawdz').addEventListener('click', sprawdz);

  $('#btn-przerwij').addEventListener('click', async function () {
    if (!App.sesja || App.sesja.zakonczona) return;
    zapiszStan();
    stopZegara();
    var odp = await dialog('Przerywamy? Zadania poczekają – możesz je dokończyć później.', [
      { tekst: 'Tak, przerwij', wartosc: true, glowny: true },
      { tekst: 'Nie, liczę dalej', wartosc: false }
    ]);
    if (odp) { await Zapis.zapiszSesjeWToku(App.sesja); App.sesja = null; renderStart(); }
    else if (App.sesja && !App.sesja.zakonczona) startZegara();
  });

  // ---------------------------------------------------------------- koniec sesji i gwiazdki

  var TEKSTY_GWIAZDEK = [
    'Wszystkie zadania policzone! Każde ćwiczenie pomaga – następnym razem zapalą się gwiazdki. 💪',
    'Dobra robota! Ćwicz dalej, a gwiazdek będzie więcej!',
    'Brawo! Świetnie Ci poszło!',
    'Wspaniale! Mistrzowska robota! 🎉'
  ];

  function koniecSesji() {
    var s = App.sesja;
    if (s.zakonczona) return;   // drugie kliknięcie nie zapisuje wyniku jeszcze raz
    s.zakonczona = true;
    stopZegara();
    odswiezSesje();
    var w = Session.wynik(s);
    // do porównania „lepiej / szybciej niż ostatnio” – ostatnia sesja tego samego rodzaju (duża zagadka tego samego typu albo zwykłe zadania)
    var wczesniejsze = Zapis.dane.historia.filter(function (h) { return h.imie === s.imie && (h.duza || null) === (s.duza || null) && !!h.pisemne === !!s.pisemne && !!h.przestrzen === !!s.przestrzen && !!h.rozgrzewka === !!s.rozgrzewka && (h.temat || null) === (s.temat || null); });
    App.poprzedniWynik = wczesniejsze[wczesniejsze.length - 1] || null;
    App.ostatniWynik = w;
    Zapis.dodajDoHistorii(w);
    // słabe punkty (rozdz. 12): po błędzie na listę, po 3 czystych sesjach z listy; sama podpowiedź niczego nie zmienia
    App.zmianySlabych = Slabe.aktualizuj(s.imie, w);
    Zapis.zapisz('slabe');
    Zapis.zakonczSesje(s);
    App.noweOdznaki = window.Odznaki ? Odznaki.poAktywnosci(s.imie, { wpis: w.id, fakty: s.opanowane, pokonane: App.zmianySlabych.opanowane }) : [];   // seria dni i odznaki (odznaki.js)
    Sounds.dobrze();
    setTimeout(function () { animacjaGwiazdek(w); }, 500);
  }

  function animacjaGwiazdek(w) {
    var nak = $('#nakladka-gwiazdki');
    var gw = $$('.gwiazdki-duze .gwiazda', nak);
    gw.forEach(function (g) { g.classList.remove('zlota'); });
    $('#gwiazdki-tekst').textContent = '';
    $('#gwiazdki-tekst').classList.remove('widoczny');
    $('#btn-gwiazdki-dalej').hidden = true;
    nak.hidden = false;
    var i = 0;
    function nastepna() {
      if (i < w.gwiazdki) {
        var g = gw[i];
        g.classList.add('zlota');
        Sounds.gwiazdka(i);
        var r = g.getBoundingClientRect();
        Confetti(r.left + r.width / 2, r.top + r.height / 2, 12);
        i++;
        setTimeout(nastepna, 750);
      } else {
        if (w.gwiazdki > 0) { Confetti.boki(w.gwiazdki * 12); if (w.gwiazdki === 3) Sounds.fanfara(); }
        $('#gwiazdki-tekst').textContent = TEKSTY_GWIAZDEK[w.gwiazdki];
        $('#gwiazdki-tekst').classList.add('widoczny');
        $('#btn-gwiazdki-dalej').hidden = false;
        $('#btn-gwiazdki-dalej').focus();
      }
    }
    setTimeout(nastepna, 900);
  }

  $('#btn-gwiazdki-dalej').addEventListener('click', function () {
    $('#nakladka-gwiazdki').hidden = true;
    Confetti.wyczysc();   // żeby nie zasłaniało wyniku i odznak
    renderPodsumowanie(App.ostatniWynik);
  });

  function gwiazdkiTekst(n) {
    var s = '';
    for (var i = 0; i < 3; i++) s += '<span class="' + (i < n ? 'zl' : 'sz') + '">★</span>';
    return s;
  }

  function renderPodsumowanie(w) {
    ustawImie(w.imie);
    $('#pods-gwiazdki').innerHTML = gwiazdkiTekst(w.gwiazdki);
    $('#pods-punkty').textContent = Scoring.format(w.punkty) + ' / ' + w.max;
    $('#pods-procent').textContent = Scoring.format(w.procent) + '%';
    $('#pods-czas').textContent = Util.formatCzas(w.czasMs);
    var kat = Zapis.kategoria(w);
    $('#btn-pods-tablica').hidden = !kat;
    if (kat) {
      var cala = Zapis.tablica(w.poziom, kat), ids = function (l) { return l.map(function (h) { return h.id; }); };
      var dzW = Zapis.kluczDzialan(w), zW = Zapis.zakresDo(w);
      var miejsceCala = ids(cala).indexOf(w.id) + 1;
      var miejsce = ids(Zapis.filtrujUstawienia(cala, dzW, zW || 0)).indexOf(w.id) + 1;
      $('#pods-tablica').textContent = '🏆 Wynik trafił na tablicę wyników ' + kat + ' zadań (poziom ' + w.poziom + '): miejsce ' + miejsce +
        ' wśród wyników z tymi samymi ustawieniami (' + Zapis.opisDzialan(dzW).toLowerCase() + (zW ? ', do ' + zW : '') + ').' +
        (miejsceCala !== miejsce ? ' Na całej tablicy: miejsce ' + miejsceCala + '.' : '') +
        (w.zagadki ? ' Na tablicy liczą się zadania bez wyzwań: ' + Scoring.format(w.punktyRanking) + ' / ' + w.maxRanking + '. Wyzwania dały gwiazdki! 🧩' : '');
    } else {
      $('#pods-tablica').textContent = w.przestrzen
        ? '📦 Myślenie przestrzenne: punkt za każde zadanie (pół – z podpowiedzią). Zbiera gwiazdki – bez tablicy wyników.'
        : w.pisemne
        ? '✏️ Liczenie pisemne: punkt za każde działanie (pół – z podpowiedzią). Zbiera gwiazdki – bez tablicy wyników.'
        : w.duza
        ? '🧩 ' + Duze.NAZWY[w.duza] + ' (' + Duze.WIELKOSC[w.poziom] + '): punkt za każde pole. Wielkie wyzwania zbierają gwiazdki – bez tablicy wyników.'
        : 'Przy ' + w.liczbowe + ' zadaniach zbieramy gwiazdki. Tablice wyników są dla 20 i 30 zadań.';
    }
    if (w.temat && window.Tematy && Tematy.jest(w.temat)) $('#pods-tablica').textContent = Tematy.def(w.temat).ikona + ' ' + Tematy.def(w.temat).nazwa + ': punkt za każde zadanie (pół – z podpowiedzią). Zbiera gwiazdki – bez tablicy wyników.';
    if (w.rozgrzewka) $('#pods-tablica').textContent = '☀️ Rozgrzewka na dziś zrobiona! Jutro czekają inne zadania.';
    var bo = $('#pods-odznaki');
    if (bo && window.Odznaki) {
      bo.innerHTML = '';
      var kn = Odznaki.kartaNowych(App.noweOdznaki, w.imie);
      if (kn) bo.appendChild(kn);
      bo.appendChild(Odznaki.paski(w.imie, 'podsumowanie'));
    }
    var p = Postepy.podsumowanie(w, App.zmianySlabych, App.poprzedniWynik);
    var ul = $('#pods-dobrze'); ul.innerHTML = '';
    var odzyskane = (w.zadania || []).filter(function (z) { return z.poka === 2; }).length;
    if (odzyskane) p.dobrze.push('Po obejrzeniu rozwiązania samodzielnie zrobione podobne zadanie' + (odzyskane > 1 ? ' (' + odzyskane + ' razy)' : '') + '! 🌱');
    p.dobrze.forEach(function (t) { ul.appendChild(Util.el('li', { text: t })); });
    var uc = $('#pods-cwiczyc'); uc.innerHTML = '';
    p.cwiczyc.forEach(function (t) { uc.appendChild(Util.el('li', { text: t })); });
    if (!p.cwiczyc.length) uc.appendChild(Util.el('li', { text: 'Nic nie sprawiło kłopotu – tak trzymaj! ⭐' }));
    $('#pods-cwiczyc-info').textContent = (w.rozgrzewka ? p.cwiczyc.length : (w.zadania || []).some(function (z) { return (z.p > 0 || z.h) && Slabe.klucz(z); }))   // wracają tylko działania z listy słabych punktów
      ? (w.rozgrzewka ? 'Kolejne rozgrzewki będą do tego wracać, aż stanie się łatwe. 🙂' : 'Te działania będą się czasem pojawiać w kolejnych zadaniach, aż staną się łatwe. 🙂') : '';
    pokazEkran('podsumowanie');
  }

  // ---------------------------------------------------------------- postępy (wykres)

  function renderPostepy(imie, powrot) {
    App.postepyPowrot = powrot || 'start';
    App.postepyImie = imie;
    $('#postepy-imie').textContent = imie;
    var dni = Postepy.dni(Zapis.dane.historia, imie);
    var kont = $('#postepy-wykres');
    pokazEkran('postepy');
    if (!dni.length) {
      kont.innerHTML = '<p class="drobny">Tu pojawi się wykres po pierwszej skończonej sesji.</p>';
      $('#postepy-opis').textContent = '';
      $('#postepy-tabela').innerHTML = '';
      return;
    }
    var pokazane = dni.slice(-30);
    $('#postepy-opis').textContent = 'Każdy punkt i słupek to jeden dzień ćwiczeń' + (dni.length > 30 ? ' (ostatnie 30 dni z sesjami)' : '') +
      '. Wynik to średni procent punktów (bez wyzwań), czas i gwiazdki są zsumowane z całego dnia. Najedź na dzień, żeby zobaczyć liczby.';
    kont.innerHTML = Postepy.wykresSvg(pokazane, Math.min(900, Math.max(320, kont.clientWidth || 760)));
    var tip = Util.el('div', { class: 'wykres-tip', hidden: '' });
    kont.appendChild(tip);
    var svg = $('svg', kont);
    function pokazTip(r) {
      $$('.w-traf.akt', svg).forEach(function (x) { x.classList.remove('akt'); });
      if (!r) { tip.hidden = true; return; }
      r.classList.add('akt');
      tip.textContent = r.dataset.tip;
      tip.hidden = false;
      var b = r.getBoundingClientRect(), k = kont.getBoundingClientRect();
      var lewo = b.left - k.left + b.width / 2;
      tip.style.left = Math.max(80, Math.min(k.width - 80, lewo)) + 'px';
    }
    svg.addEventListener('mousemove', function (e) { pokazTip(e.target.closest('.w-traf')); });
    svg.addEventListener('mouseleave', function () { pokazTip(null); });
    svg.addEventListener('click', function (e) { pokazTip(e.target.closest('.w-traf')); });
    // tabela z tymi samymi liczbami
    var t = '<table class="tablica"><thead><tr><th>Dzień</th><th class="num">Sesji</th><th class="num">Wynik %</th><th class="num">Minuty</th><th class="num">Gwiazdki</th></tr></thead><tbody>';
    dni.slice().reverse().forEach(function (d) {
      t += '<tr><td>' + d.etykieta + '.' + d.dzien.slice(0, 4) + '</td><td class="num">' + d.sesji + '</td><td class="num">' + Scoring.format(d.procent) +
        '</td><td class="num">' + Scoring.format(d.minuty) + '</td><td class="num">' + d.gwiazdki + '</td></tr>';
    });
    $('#postepy-tabela').innerHTML = t + '</tbody></table>';
  }
  App.renderPostepy = renderPostepy;

  $('#btn-pods-postepy').addEventListener('click', function () { renderPostepy(App.ostatniWynik.imie, 'podsumowanie'); });
  $('#postepy-wroc').addEventListener('click', function () {
    if (App.postepyPowrot === 'podsumowanie' && App.ostatniWynik) pokazEkran('podsumowanie');
    else if (App.postepyPowrot === 'panel' && window.Panel) Panel.pokaz('dzieci', App.postepyImie);
    else renderStart();
  });

  $('#btn-jeszcze').addEventListener('click', function () { if (App.tryb === 'rozgrzewka') zacznijRozgrzewke(); else renderFormularz(); });
  naKlik('#odznaki-wroc', function () {
    if (window.Odznaki && Odznaki.powrot === 'podsumowanie' && App.ostatniWynik) pokazEkran('podsumowanie');
    else renderStart();
  });
  $('#btn-pods-tablica').addEventListener('click', function () {
    if (App.ostatniWynik && Zapis.kategoria(App.ostatniWynik)) {
      App.poziomTablicy = App.ostatniWynik.poziom;
      App.liczbaTablicy = Zapis.kategoria(App.ostatniWynik);
      App.filtrTablicy = { dz: Zapis.kluczDzialan(App.ostatniWynik), zakres: Zapis.zakresDo(App.ostatniWynik) || 0 };
    }
    App.tablicaPowrot = 'podsumowanie';
    renderTablica();
  });

  // ---------------------------------------------------------------- tablica wyników

  // Filtry „Działania” i „Zakres” nad tablicą (jedna wspólna tablica, decyzja rodzica po etapie 5).
  // Przyciski powstają z wyników, które są na tablicy; stan = { dz: klucz działań albo '', zakres: liczba albo 0 }.
  // Zwraca wpisy po filtrach. Używa tego też panel rodzica.
  function filtryUstawien(kont, wpisy, stan, poZmianie) {
    kont.innerHTML = '';
    var klucze = [];
    wpisy.forEach(function (h) { var k = Zapis.kluczDzialan(h); if (klucze.indexOf(k) < 0) klucze.push(k); });
    klucze.sort(function (a, b) { return (a.split(',').length - b.split(',').length) || (a < b ? -1 : a > b ? 1 : 0); });
    if (stan.dz && klucze.indexOf(stan.dz) < 0) stan.dz = '';
    var poDz = Zapis.filtrujUstawienia(wpisy, stan.dz, 0), zakresy = [], tylkoMn = false;
    poDz.forEach(function (h) { var z = Zapis.zakresDo(h); if (z == null) tylkoMn = true; else if (zakresy.indexOf(z) < 0) zakresy.push(z); });
    zakresy.sort(function (a, b) { return a - b; });
    if (stan.zakres && zakresy.indexOf(stan.zakres) < 0) stan.zakres = 0;
    function rzad(etykieta, opcje, akt, ustaw) {
      var r = Util.el('div', { class: 'filtr-ustaw', role: 'radiogroup', 'aria-label': etykieta });
      r.appendChild(Util.el('span', { class: 'filtr-etykieta', text: etykieta + ':' }));
      opcje.forEach(function (o) {
        var b = Util.el('button', { type: 'button', text: o[1], class: o[0] === akt ? 'aktywny' : '', 'aria-checked': o[0] === akt ? 'true' : 'false', role: 'radio' });
        b.addEventListener('click', function () { ustaw(o[0]); poZmianie(); });
        r.appendChild(b);
      });
      kont.appendChild(r);
    }
    if (klucze.length > 1) {
      rzad('Działania', [['', 'Wszystkie']].concat(klucze.map(function (k) { return [k, Zapis.opisDzialan(k)]; })), stan.dz, function (v) { stan.dz = v; });
    }
    if (zakresy.length > 1 || (zakresy.length && tylkoMn)) {
      rzad('Zakres', [[0, 'Wszystkie']].concat(zakresy.map(function (z) { return [z, 'do ' + z]; })), stan.zakres, function (v) { stan.zakres = v; });
    }
    return Zapis.filtrujUstawienia(wpisy, stan.dz, stan.zakres);
  }
  App.filtryUstawien = filtryUstawien;

  function renderTablica() {
    $$('.filtr-poziom button').forEach(function (b) {
      var akt = +b.dataset.poziom === App.poziomTablicy;
      b.classList.toggle('aktywny', akt);
      b.setAttribute('aria-checked', akt ? 'true' : 'false');
    });
    $$('.filtr-liczba button').forEach(function (b) {
      var akt = +b.dataset.liczba === App.liczbaTablicy;
      b.classList.toggle('aktywny', akt);
      b.setAttribute('aria-checked', akt ? 'true' : 'false');
    });
    var wpisy = filtryUstawien($('#tablica-filtry'), Zapis.tablica(App.poziomTablicy, App.liczbaTablicy), App.filtrTablicy, renderTablica);
    var kont = $('#tablica-tresc');
    kont.innerHTML = '';
    if (!wpisy.length) {
      kont.appendChild(Util.el('p', { class: 'drobny', text: 'Tu nie ma jeszcze wyników. Zagraj ' + App.liczbaTablicy + ' zadań na poziomie ' + App.poziomTablicy + ' i zdobądź pierwsze miejsce!' }));
    } else {
      var tab = Util.el('table', { class: 'tablica' });
      tab.innerHTML = '<thead><tr><th>#</th><th>Imię</th><th class="num">Punkty</th><th class="num">%</th><th>Gwiazdki</th><th class="num">Czas</th><th>Data</th><th>Ustawienia</th></tr></thead>';
      var tb = Util.el('tbody');
      wpisy.forEach(function (h, i) {
        var tr = Util.el('tr', { class: App.ostatniWynik && h.id === App.ostatniWynik.id ? 'swiezy' : '' });
        [
          [i < 3 ? ['🥇', '🥈', '🥉'][i] : String(i + 1)],
          [h.imie],
          [Scoring.format(h.punktyRanking) + ' / ' + (h.maxRanking || (h.liczbowe + h.tekstowe)), 'num'],
          [Scoring.format(h.procentRanking != null ? h.procentRanking : h.procent), 'num'],
          [gwiazdkiTekst(h.gwiazdki), 'gw', true],
          [Util.formatCzas(h.czasMs), 'num'],
          [Util.formatData(h.data)],
          [h.zakresy, 'zakresy']
        ].forEach(function (k) {
          var td = Util.el('td', { class: k[1] || '' });
          if (k[2]) td.innerHTML = k[0]; else td.textContent = k[0];
          tr.appendChild(td);
        });
        tb.appendChild(tr);
      });
      tab.appendChild(tb);
      kont.appendChild(tab);
    }
    pokazEkran('tablica');
  }

  $$('.filtr-poziom button').forEach(function (b) {
    b.addEventListener('click', function () { App.poziomTablicy = +b.dataset.poziom; renderTablica(); });
  });
  $$('.filtr-liczba button').forEach(function (b) {
    b.addEventListener('click', function () { App.liczbaTablicy = +b.dataset.liczba; renderTablica(); });
  });
  $('#btn-tablica').addEventListener('click', function () { App.tablicaPowrot = 'start'; renderTablica(); });
  $('#tablica-wroc').addEventListener('click', function () {
    if (App.tablicaPowrot === 'podsumowanie' && App.ostatniWynik) pokazEkran('podsumowanie'); else renderStart();
  });

  $$('[data-wroc]').forEach(function (b) {
    b.addEventListener('click', function () { if (b.dataset.wroc === 'start') renderStart(); });
  });

  // ---------------------------------------------------------------- wyciszenie

  function odswiezWycisz() {
    var w = $('#wycisz');
    w.textContent = Sounds.wyciszony ? '🔇' : '🔊';
    w.title = Sounds.wyciszony ? 'Włącz dźwięki' : 'Wycisz dźwięki';
    w.setAttribute('aria-label', w.title);
    w.setAttribute('aria-pressed', Sounds.wyciszony ? 'true' : 'false');
    $('#panel-dzwieki').checked = !Sounds.wyciszony;
    odswiezLiczydlo();
  }

  // Suma koralików na liczydle: domyślnie widoczna, rodzic może ją ukryć w panelu.
  function sumaLiczydlaWidoczna() { return Zapis.dane.ustawienia.liczydloSuma !== false; }
  // Całe liczydło: domyślnie dostępne, rodzic może je wyłączyć (znika przycisk w rogu).
  function liczydloDostepne() { return Zapis.dane.ustawienia.liczydlo !== false; }
  function odswiezLiczydlo() {
    Abacus.pokazSume(sumaLiczydlaWidoczna());
    Abacus.zablokuj('rodzic', !liczydloDostepne());
    $('#panel-liczydlo').checked = liczydloDostepne();
    $('#panel-liczydlo-suma').checked = sumaLiczydlaWidoczna();
    $('#panel-liczydlo-suma').disabled = !liczydloDostepne();
  }
  App.odswiezLiczydlo = odswiezLiczydlo;
  $('#panel-liczydlo').addEventListener('change', function (e) {
    Zapis.ustawienie('liczydlo', e.target.checked);
    odswiezLiczydlo();
  });
  $('#panel-liczydlo-suma').addEventListener('change', function (e) {
    Zapis.ustawienie('liczydloSuma', e.target.checked);
    odswiezLiczydlo();
  });
  $('#wycisz').addEventListener('click', function () {
    Sounds.wyciszony = !Sounds.wyciszony;
    Zapis.ustawienie('wyciszenie', Sounds.wyciszony);
    odswiezWycisz();
  });
  $('#panel-dzwieki').addEventListener('change', function (e) {
    Sounds.wyciszony = !e.target.checked;
    Zapis.ustawienie('wyciszenie', Sounds.wyciszony);
    odswiezWycisz();
  });

  // ---------------------------------------------------------------- klawiatura na ekranie (włącz / wyłącz)

  function odswiezKlawiature() {
    var b = $('#btn-klawiatura'), on = Keypad.wlaczona;
    if (!b) return;
    b.classList.toggle('wylaczona', !on);
    b.title = on ? 'Wyłącz klawiaturę na ekranie' : 'Włącz klawiaturę na ekranie';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  if ($('#btn-klawiatura')) {
    // pointerdown + preventDefault: pole odpowiedzi nie traci fokusu, klawiatura od razu się pokazuje albo chowa
    $('#btn-klawiatura').addEventListener('pointerdown', function (e) { if (e.button === 0) e.preventDefault(); });
    $('#btn-klawiatura').addEventListener('click', function () {
      Keypad.wlacz(!Keypad.wlaczona);
      Zapis.ustawienie('klawiatura', Keypad.wlaczona);
      odswiezKlawiature();
    });
  }

  // ---------------------------------------------------------------- czytanie na głos (ustawienia)

  function wypelnijGlosy() {
    var sel = $('#glos-wybor'), lista = Mowa.glosyPolskie();
    sel.innerHTML = '';
    var najl = Mowa.najlepszy(lista, navigator.onLine !== false);
    sel.appendChild(Util.el('option', { value: '', text: 'Automatycznie' + (najl ? ' (teraz: ' + Mowa.opis(najl) + ')' : '') }));
    lista.slice().sort(function (p, q) { return Mowa.ocena(q, true) - Mowa.ocena(p, true); }).forEach(function (v) {
      sel.appendChild(Util.el('option', { value: v.voiceURI, text: Mowa.opis(v) }));
    });
    sel.value = lista.some(function (v) { return v.voiceURI === Mowa.glos; }) ? Mowa.glos : '';
    var info = $('#glos-info');
    if (!Mowa.dostepna) info.textContent = 'Ta przeglądarka nie potrafi czytać na głos. Użyj Edge albo Chrome.';
    else if (!lista.length) info.textContent = 'Nie widzę polskiego głosu. W Edge z internetem pojawią się głosy „Zofia” i „Marek”. Bez internetu potrzebny jest polski głos Windows (Ustawienia → Czas i język → Mowa → Dodaj głosy → polski).';
    else info.textContent = 'Głosy „naturalne” (Zofia, Marek) brzmią najlepiej, ale potrzebują internetu. Bez internetu aplikacja sama przełączy się na głos, który działa bez sieci.';
  }

  function odswiezTempo() {
    $('#glos-tempo').value = Mowa.tempo;
    var t = Mowa.tempo;
    $('#glos-tempo-wartosc').textContent = (t < 0.8 ? 'wolno' : t < 0.95 ? 'trochę wolniej' : t <= 1.05 ? 'normalnie' : 'szybciej') + ' (' + String(Math.round(t * 100) / 100).replace('.', ',') + '×)';
  }

  $('#glos-wybor').addEventListener('change', function (e) {
    Mowa.ustaw({ glos: e.target.value });
    Zapis.ustawienie('glos', Mowa.glos);
  });
  $('#glos-tempo').addEventListener('input', function (e) {
    Mowa.ustaw({ tempo: +e.target.value });
    odswiezTempo();
  });
  $('#glos-tempo').addEventListener('change', function () { Zapis.ustawienie('tempo', Mowa.tempo); });
  $('#glos-domyslne').addEventListener('click', function () {
    Mowa.ustaw({ glos: '', tempo: Mowa.DOMYSLNE_TEMPO });
    Zapis.ustawienie('glos', ''); Zapis.ustawienie('tempo', Mowa.tempo);
    wypelnijGlosy(); odswiezTempo();
  });
  $('#glos-probka').addEventListener('click', function (e) {
    Mowa.czytaj('Ola ma 12 naklejek. Dostała jeszcze 5 naklejek. Ile naklejek ma teraz Ola?', e.currentTarget);
  });
  Mowa.onZmianaGlosow = function () { if (document.body.dataset.ekran === 'panel') wypelnijGlosy(); };

  // dla panelu rodzica (parent.js)
  App.dialog = dialog;
  // dla tematów z klas 1–3 (tematy.js)
  App.wybierzDziecko = wybierzDziecko;
  App.pokazWydruk = pokazWydruk;
  App.poZmianie = function () { if (!App.sesja) return; odswiezSesje(); Zapis.zapiszSesjeWToku(App.sesja); };
  App.pokazEkran = pokazEkran;
  App.renderStart = renderStart;
  App.gwiazdkiTekst = gwiazdkiTekst;
  App.odswiezEkranDane = odswiezEkranDane;
  App.wypelnijGlosy = wypelnijGlosy;
  App.odswiezTempo = odswiezTempo;
  App.odswiezWycisz = odswiezWycisz;

  // ---------------------------------------------------------------- start aplikacji

  async function init() {
    Rysunki.pokaz();
    Keypad.init($('#klawiatura'));
    Abacus.init($('#liczydlo'), $('#btn-liczydlo'));
    try { await Zapis.init(); } catch (e) { console.error(e); }
    Sounds.wyciszony = !!Zapis.dane.ustawienia.wyciszenie;
    var kl = Zapis.dane.ustawienia.klawiatura;
    if (Keypad.wlacz) Keypad.wlacz(typeof kl === 'boolean' ? kl : Keypad.domyslnieWlaczona());
    odswiezKlawiature();
    Mowa.ustaw({ glos: Zapis.dane.ustawienia.glos || '', tempo: Zapis.dane.ustawienia.tempo || Mowa.DOMYSLNE_TEMPO });
    odswiezWycisz();
    renderStart();
    odswiezRysunki();
  }

  // Rysunki na marginesie: najpierw wbudowane, potem razem z własnymi z dane/obrazki/.
  function odswiezRysunki() {
    Rysunki.wczytajWlasne().then(function () { Rysunki.pokaz(); }, function () { Rysunki.pokaz(); });
  }
  App.odswiezRysunki = odswiezRysunki;

  init();
})();
