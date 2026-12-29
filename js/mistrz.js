/* mistrz.js – „Mistrz tabliczki”: nauka tabliczki mnożenia na pamięć.

   Opanowanie iloczynów 1–10 × 1–10 jest zapisane osobno dla każdego dziecka, w jego profilu (pole „mistrz”):
     Zapis.dane.profile.dzieci[i].mistrz = { f: { '3x4': { p, n, ok, zle, d } }, od: ms pierwszej odpowiedzi w samym Mistrzu }
       p   – opanowanie 0…1 (rośnie przy dobrych odpowiedziach, szybciej przy szybkich; spada o połowę przy błędzie),
       n   – ile razy dziecko odpowiadało, ok / zle – ile dobrze / źle, d – kiedy ostatnio (ms).
   Brak pola (stare dane) = nic nie ćwiczone (pola szare).

   3 × 4 i 4 × 3 to JEDEN fakt (klucz z mniejszym czynnikiem na początku): dziecko zapamiętuje jedną parę
   „3 i 4 → 12”, a przemienność zna z lekcji. Dzięki temu do opanowania jest 55 faktów zamiast 100, każda
   odpowiedź liczy się dla obu pól mapy, a mapa 10 × 10 jest symetryczna (oba pola mają ten sam kolor).
   W rundzie kolejność czynników jest losowana, więc dziecko widzi oba zapisy.

   Odpowiedzi liczą się z Mistrza i ze zwykłych sesji „+ − × :” (zadania liczbowe z mnożeniem; pierwsza próba
   każdego zadania – App wywołuje Mistrz.zSesji po sprawdzeniu). Dzielenie, zadania z treścią, zagadki,
   liczenie pisemne i inne działy się nie liczą.

   Mapa: kolor od czerwonego przez żółty do zielonego w 12 stopniach (Mistrz.stopien), pole nieruszone – szare;
   dla osób nierozróżniających kolorów dodatkowo ✓ przy opanowanym (p ≥ 0,85), kreskowana ramka przy nieruszonym
   i procent w opisie pola. */
(function () {
  'use strict';

  var M = {
    OPANOWANE: 0.85,          // od tylu pole ma ✓ i liczy się jako opanowane
    STOPNIE: 12,              // stopnie koloru: 0 = czerwony … 11 = zielony
    SZYBKO_MS: 8000,          // odpowiedź do 8 s – szybka (małe dziecko wolniej wpisuje)
    SREDNIO_MS: 16000,        // do 16 s – zwykła; wolniej – mały przyrost
    LICZBY: [10, 20]
  };

  function el(t, a, d) { return Util.el(t, a, d); }

  // ------------------------------------------------------------------ fakty i opanowanie (czyste funkcje)

  M.klucz = function (a, b) { return Math.min(a, b) + 'x' + Math.max(a, b); };
  M.wszystkieFakty = function () {
    var w = [];
    for (var a = 1; a <= 10; a++) for (var b = a; b <= 10; b++) w.push(M.klucz(a, b));
    return w;
  };
  M.czynniki = function (k) { var c = k.split('x'); return [+c[0], +c[1]]; };

  // Nowy stan faktu po odpowiedzi. ms – czas odpowiedzi (null: nie mierzony, np. zwykła sesja);
  // waga < 1 – słabszy dowód (wybór z kilku odpowiedzi na poziomie 1).
  M.poOdpowiedzi = function (f, dobrze, ms, waga, teraz) {
    f = f ? { p: f.p || 0, n: f.n || 0, ok: f.ok || 0, zle: f.zle || 0, d: f.d || 0 } : { p: 0, n: 0, ok: 0, zle: 0, d: 0 };
    var w = waga == null ? 1 : waga;
    if (dobrze) {
      var przyrost = ms == null ? 0.2 : ms <= M.SZYBKO_MS ? 0.35 : ms <= M.SREDNIO_MS ? 0.25 : 0.12;
      f.p = f.p + (1 - f.p) * przyrost * w;
      f.ok++;
    } else {
      f.p = f.p * (1 - 0.5 * w);
      f.zle++;
    }
    f.p = Math.round(Math.max(0, Math.min(1, f.p)) * 1000) / 1000;
    f.n++;
    f.d = teraz || Date.now();
    return f;
  };

  M.stopien = function (f) {
    if (!f || !f.n) return null;
    return Math.max(0, Math.min(M.STOPNIE - 1, Math.round(f.p * (M.STOPNIE - 1))));
  };
  // kolor tła pola: odcień od 0 (czerwony) przez 60 (żółty) do 120 (zielony); null – nieruszone (szare)
  M.kolor = function (f) {
    var s = M.stopien(f);
    if (s == null) return null;
    var h = Math.round(s * 120 / (M.STOPNIE - 1));
    return { tlo: 'hsl(' + h + ', 78%, 74%)', ramka: 'hsl(' + h + ', 62%, 40%)', odcien: h };
  };
  M.opanowany = function (f) { return !!f && f.n > 0 && f.p >= M.OPANOWANE; };

  // ------------------------------------------------------------------ zapis w profilu dziecka

  M.magazyn = {
    czytaj: function (imie) {
      var d = window.Zapis && Zapis.dane && imie ? Zapis.dziecko(imie) : null;
      return (d && d.mistrz && d.mistrz.f) || {};
    },
    zapisz: function (imie, fakty) {
      var d = window.Zapis && Zapis.dane && imie ? Zapis.dziecko(imie) : null;
      if (!d) return false;
      d.mistrz = Object.assign({}, d.mistrz, { f: fakty });
      Zapis.zapisz('profile');
      return true;
    }
  };
  M.fakty = function (imie) { return M.magazyn.czytaj(imie); };
  // Mapę wypełnia też mnożenie w zwykłych zadaniach, więc to, że dziecko grało w samego Mistrza, zapisujemy osobno (odznaki za działy).
  // Zwraca true przy pierwszej odpowiedzi w Mistrzu.
  M.zagrany = function (imie) {
    var d = window.Zapis && Zapis.dane && imie ? Zapis.dziecko(imie) : null;
    if (!d || (d.mistrz && d.mistrz.od)) return false;
    d.mistrz = Object.assign({ f: {} }, d.mistrz, { od: Date.now() });
    Zapis.zapisz('profile');
    return true;
  };
  // Zapisuje odpowiedź, a działanie opanowane właśnie teraz dopisuje do gdzie.opanowane (sesja albo runda) – za co będzie odznaka (odznaki.js).
  function zapiszW(gdzie, imie, a, b, dobrze, ms, waga) {
    var k = M.klucz(a, b), umial = M.opanowany(M.fakty(imie)[k]), f = M.zapiszOdpowiedz(imie, a, b, dobrze, ms, waga);
    if (f && !umial && M.opanowany(f)) { gdzie.opanowane = gdzie.opanowane || {}; gdzie.opanowane[k] = 1; }
    return f;
  }

  M.zapiszOdpowiedz = function (imie, a, b, dobrze, ms, waga) {
    if (!imie || !(a >= 1 && a <= 10 && b >= 1 && b <= 10) || a % 1 || b % 1) return null;
    var fakty = Util.kopia(M.fakty(imie)), k = M.klucz(a, b);
    fakty[k] = M.poOdpowiedzi(fakty[k], dobrze, ms, waga);
    M.magazyn.zapisz(imie, fakty);
    return fakty[k];
  };

  M.podsumowanie = function (imie) {
    var f = M.fakty(imie), w = { opanowane: 0, cwiczone: 0, razem: 55 };
    M.wszystkieFakty().forEach(function (k) { if (f[k] && f[k].n) { w.cwiczone++; if (M.opanowany(f[k])) w.opanowane++; } });
    return w;
  };

  // ------------------------------------------------------------------ odpowiedzi ze zwykłych sesji (+ − × :)

  // Wywoływane przez App po Session.sprawdz: liczymy tylko pierwszą próbę każdego zadania liczbowego z mnożeniem.
  M.zSesji = function (s, r) {
    if (!s || !r || s.pisemne || s.przestrzen || s.temat || s.duza) return 0;
    var ile = 0;
    function dodaj(i, dobrze) {
      var t = s.zadania[i];
      if (!t || t.typ !== 'mnozenie' || t.tekst || t.zagadka || t.duza) return;
      // pierwsza próba: dobrze – proby === 0; źle – proby właśnie wzrosło do 1
      if (dobrze ? t.proby !== 0 : t.proby !== 1) return;
      if ((t.podpowiedz || t.liczydlo) && dobrze) return;   // z podpowiedzią albo na liczydle – nie podnosi opanowania
      if (zapiszW(s, s.imie, t.a, t.b, dobrze, null, t.poziom === 1 ? 0.5 : 1)) ile++;
    }
    (r.dobre || []).forEach(function (i) { dodaj(i, true); });
    (r.zle || []).forEach(function (i) { dodaj(i, false); });
    // mapa zaczęta zwykłymi zadaniami (nawet przerwanymi) – to jeszcze nie gra w Mistrza (odznaki za działy)
    var d = ile && window.Zapis && Zapis.dane ? Zapis.dziecko(s.imie) : null;
    if (d && d.mistrz && !d.mistrz.od && !d.mistrz.zZadan) { d.mistrz.zZadan = 1; Zapis.zapisz('profile'); }
    return ile;
  };

  // ------------------------------------------------------------------ runda: losowanie ważone słabością

  // Zapominanie: im dłużej działania nie było, tym chętniej wraca – także opanowane (po tygodniu 2 razy, po miesiącu 8 razy częściej
  // niż dzień po ćwiczeniu). Działa tylko przy losowaniu – kolor na mapie się nie zmienia, dziecko niczego nie „traci”.
  M.POLOWICA_DNI = 21;
  M.swiezosc = function (f, teraz) {
    var dni = f && f.d ? Math.max(0, ((teraz || Date.now()) - f.d) / 864e5) : 0;
    return Math.pow(0.5, dni / M.POLOWICA_DNI);
  };

  M.waga = function (f, k, teraz) {
    var c = M.czynniki(k), w;
    if (!f || !f.n) w = 0.8;                                  // nieruszone – chętnie, ale nie przed słabymi
    else w = 0.12 + 2.2 * Math.pow(1 - f.p * M.swiezosc(f, teraz), 2);   // słabe (czerwone) ~2,3, opanowane ~0,13 (z czasem rośnie)
    if (c[0] === 1) w *= 0.35;                                // × 1 – rzadko
    return w;
  };

  // tabliczki: liczby 1–10, których ma dotyczyć runda (fakt pasuje, gdy któryś czynnik jest na liście)
  M.pula = function (tabliczki) {
    var t = tabliczki && tabliczki.length ? tabliczki : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return M.wszystkieFakty().filter(function (k) { var c = M.czynniki(k); return t.indexOf(c[0]) >= 0 || t.indexOf(c[1]) >= 0; });
  };

  // Zwraca listę pytań [{ a, b, k }]: bez powtórzeń, dopóki starczy faktów; nigdy to samo dwa razy z rzędu.
  M.losuj = function (fakty, n, tabliczki, los) {
    los = los || Util.random;
    var pula = M.pula(tabliczki), wynik = [];
    var dostepne = pula.slice();
    while (wynik.length < n && pula.length) {
      if (!dostepne.length) dostepne = pula.slice();
      var ostatni = wynik.length ? wynik[wynik.length - 1].k : null;
      var kand = dostepne.filter(function (k) { return k !== ostatni; });
      if (!kand.length) kand = dostepne;
      var wagi = kand.map(function (k) { return M.waga(fakty[k], k); });
      var suma = wagi.reduce(function (x, y) { return x + y; }, 0), r = los() * suma, i = 0;
      while (i < kand.length - 1 && r >= wagi[i]) { r -= wagi[i]; i++; }
      var k = kand[i], c = M.czynniki(k);
      dostepne.splice(dostepne.indexOf(k), 1);
      var zamien = los() < 0.5;
      wynik.push({ a: zamien ? c[1] : c[0], b: zamien ? c[0] : c[1], k: k });
    }
    return wynik;
  };

  // Po błędzie to samo działanie wraca za 3 pytania (najwyżej 5 dodatkowych w rundzie).
  M.powtorz = function (runda, i) {
    if ((runda.dodatkowe || 0) >= 5) return false;
    var q = runda.pytania[i];
    // błąd w ostatnim pytaniu: najpierw jedno inne, żeby dziecko przypomniało sobie wynik, a nie przepisało go z ekranu
    if (i >= runda.pytania.length - 1) {
      // dwa różne losy z wybranych tabliczek – co najmniej jeden jest inny niż q
      var inne = M.losuj({}, 2, runda.tabliczki).filter(function (x) { return x.k !== q.k; })[0];
      if (inne) runda.pytania.push(inne);
    }
    var gdzie = Math.min(runda.pytania.length, i + 3);
    runda.pytania.splice(gdzie, 0, { a: q.b, b: q.a, k: q.k, powtorka: true });
    runda.dodatkowe = (runda.dodatkowe || 0) + 1;
    return true;
  };

  // ------------------------------------------------------------------ mapa 10 × 10

  M.mapa = function (imie, opcje) {
    opcje = opcje || {};
    var f = M.fakty(imie);
    var tab = el('table', { class: 'mt-mapa' + (opcje.mala ? ' mt-mapa-mala' : ''), 'aria-label': 'Mapa tabliczki mnożenia' + (imie ? ' – ' + imie : '') });
    var gl = el('tr', {}, [el('th', { class: 'mt-rog', text: '×' })]);
    for (var x = 1; x <= 10; x++) gl.appendChild(el('th', { scope: 'col', text: String(x) }));
    tab.appendChild(el('thead', {}, [gl]));
    var tb = el('tbody');
    for (var a = 1; a <= 10; a++) {
      var tr = el('tr', {}, [el('th', { scope: 'row', text: String(a) })]);
      for (var b = 1; b <= 10; b++) {
        var k = M.klucz(a, b), fk = f[k], kol = M.kolor(fk), op = M.opanowany(fk);
        var opis = a + ' × ' + b + ' = ' + (a * b) + ': ' + (!fk || !fk.n ? 'jeszcze nie ćwiczone' : Math.round(fk.p * 100) + '%' + (op ? ', opanowane' : ''));
        var td = el('td', {
          class: 'mt-pole' + (!kol ? ' mt-nowe' : '') + (op ? ' mt-ok' : ''),
          title: opis, 'aria-label': opis, 'data-k': k, 'data-stopien': kol ? String(M.stopien(fk)) : ''
        }, [el('span', { class: 'mt-wynik', text: String(a * b) })]);
        if (kol) { td.style.background = kol.tlo; td.style.borderColor = kol.ramka; }
        tr.appendChild(td);
      }
      tb.appendChild(tr);
    }
    tab.appendChild(tb);
    return tab;
  };

  M.legenda = function () {
    var pasek = el('span', { class: 'mt-pasek', 'aria-hidden': 'true' });
    for (var s = 0; s < M.STOPNIE; s++) {
      var h = Math.round(s * 120 / (M.STOPNIE - 1));
      pasek.appendChild(el('span', { style: 'background: hsl(' + h + ', 78%, 74%)' }));
    }
    return el('div', { class: 'mt-legenda' }, [
      el('span', { class: 'mt-leg' }, [el('span', { class: 'mt-leg-pole mt-nowe', 'aria-hidden': 'true' }), el('span', { text: 'jeszcze nie ćwiczone' })]),
      el('span', { class: 'mt-leg' }, [el('span', { text: 'trudne' }), pasek, el('span', { text: 'opanowane' })]),
      el('span', { class: 'mt-leg' }, [el('span', { class: 'mt-leg-pole mt-ok', style: 'background: hsl(120, 78%, 74%)', 'aria-hidden': 'true' }), el('span', { text: '= opanowane (✓)' })])
    ]);
  };

  // ------------------------------------------------------------------ ekran

  var stan = { imie: null, liczba: 10, tabliczki: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], runda: null };
  M.stan = stan;

  function tresc() { return document.getElementById('mistrz-tresc'); }

  function ustawieniaZapisane() {
    var u = (window.Zapis && Zapis.dane && Zapis.dane.ustawienia && Zapis.dane.ustawienia.mistrz) || {};
    if (M.LICZBY.indexOf(u.liczba) >= 0) stan.liczba = u.liczba;
    if (Array.isArray(u.tabliczki) && u.tabliczki.length) stan.tabliczki = u.tabliczki.filter(function (x) { return x >= 1 && x <= 10; });
  }
  function zapiszUstawienia() {
    if (window.Zapis && Zapis.ustawienie) Zapis.ustawienie('mistrz', { liczba: stan.liczba, tabliczki: stan.tabliczki.slice() });
  }

  M.renderStart = function () {
    var kont = tresc();
    if (!kont) return;
    stan.runda = null;
    odswiezLiczydlo();
    kont.innerHTML = '';
    var p = M.podsumowanie(stan.imie);
    kont.appendChild(el('div', { class: 'karta mt-start' }, [
      el('p', { class: 'mt-wstep', text: 'Uczymy się tabliczki mnożenia na pamięć. Częściej wracają działania, które jeszcze sprawiają kłopot. Im pewniej i częściej odpowiadasz, tym bardziej zielona robi się mapa.' }),
      el('p', { class: 'mt-licznik' }, [el('b', { text: 'Opanowane: ' + p.opanowane + ' z 55' }), document.createTextNode(' · ćwiczone: ' + p.cwiczone)]),
      el('div', { class: 'mt-mapa-ramka' }, [M.mapa(stan.imie)]),
      M.legenda()
    ]));

    var liczby = el('div', { class: 'mt-wybor', role: 'radiogroup', 'aria-label': 'Ile pytań' });
    M.LICZBY.forEach(function (n) {
      liczby.appendChild(el('button', {
        type: 'button', class: 'btn btn-maly' + (stan.liczba === n ? ' aktywny' : ''), role: 'radio', 'aria-checked': stan.liczba === n ? 'true' : 'false',
        text: n + ' pytań', onclick: function () { stan.liczba = n; zapiszUstawienia(); M.renderStart(); }
      }));
    });
    var tabl = el('div', { class: 'mt-wybor mt-tabliczki' });
    for (var x = 1; x <= 10; x++) (function (x) {
      var w = stan.tabliczki.indexOf(x) >= 0;
      tabl.appendChild(el('button', {
        type: 'button', class: 'btn btn-maly mt-tab' + (w ? ' aktywny' : ''), 'aria-pressed': w ? 'true' : 'false', text: '× ' + x,
        onclick: function () {
          var i = stan.tabliczki.indexOf(x);
          if (i >= 0) { if (stan.tabliczki.length > 1) stan.tabliczki.splice(i, 1); }
          else stan.tabliczki.push(x);
          stan.tabliczki.sort(function (a, b) { return a - b; });
          zapiszUstawienia(); M.renderStart();
        }
      }));
    })(x);
    tabl.appendChild(el('button', {
      type: 'button', class: 'btn btn-maly', text: 'wszystkie',
      onclick: function () { stan.tabliczki = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; zapiszUstawienia(); M.renderStart(); }
    }));
    kont.appendChild(el('div', { class: 'karta mt-ustawienia' }, [
      el('h2', { text: 'Runda' }), liczby,
      el('h2', { text: 'Które tabliczki?' }), tabl,
      el('div', { class: 'przyciski-rzad' }, [el('button', { type: 'button', id: 'mt-start', class: 'btn btn-glowny btn-duzy', text: '▶ Zaczynamy!', onclick: M.zacznij })])
    ]));
  };

  M.zacznij = function () {
    var pytania = M.losuj(M.fakty(stan.imie), stan.liczba, stan.tabliczki);
    stan.runda = { pytania: pytania, i: 0, dobre: 0, bledy: [], dodatkowe: 0, start: 0, czeka: false, tabliczki: stan.tabliczki.slice() };
    renderPytanie();
  };

  // Liczydło w Mistrzu tylko przy powtórce (działanie, w którym był błąd); poza ekranem Mistrza bez zmian.
  M.liczydloDozwolone = function () {
    if (document.body.dataset.ekran !== 'mistrz') return true;
    var R = stan.runda, q = R && R.pytania[R.i];
    return !!(q && q.powtorka);
  };
  function odswiezLiczydlo() {
    if (window.Abacus && Abacus.zablokuj) Abacus.zablokuj('mistrz', !M.liczydloDozwolone());
  }
  M.odswiezLiczydlo = odswiezLiczydlo;

  // Po pomyłce poprawny wynik zostaje na ekranie co najmniej tyle. Drugi, odruchowy Enter przeskakiwał go, a w ostatnim pytaniu
  // od razu kończył rundę (zgłoszenie rodzica 28.12.2026).
  M.PATRZ_MS = 2000;
  // Enter, „Dalej ▶” i „Dalej” na klawiaturze ekranowej. Samo M.dalej (zegar po dobrej odpowiedzi) nie czeka.
  function dalejDziecka() { if (stan.runda && !stan.runda.patrzy) M.dalej(); }

  function renderPytanie() {
    var R = stan.runda, kont = tresc();
    if (!R || !kont) return;
    odswiezLiczydlo();
    if (R.i >= R.pytania.length) return renderKoniec();
    var q = R.pytania[R.i];
    kont.innerHTML = '';
    var pole = el('input', { type: 'text', class: 'odp mt-odp', id: 'mt-odp', maxlength: '3', inputmode: 'none', autocomplete: 'off', 'aria-label': q.a + ' razy ' + q.b });
    var info = el('p', { class: 'mt-info', id: 'mt-info', 'aria-live': 'polite' });
    var przycisk = el('button', { type: 'button', class: 'btn btn-glowny', id: 'mt-sprawdz', text: 'Sprawdź', onclick: function () { M.odpowiedz(pole.value); } });
    var postep = el('div', { class: 'mt-postep', 'aria-hidden': 'true' }, [el('span', { style: 'width:' + Math.round(100 * R.i / R.pytania.length) + '%' })]);
    kont.appendChild(el('div', { class: 'karta mt-runda' }, [
      el('p', { class: 'mt-nr', text: 'Pytanie ' + (R.i + 1) + ' z ' + R.pytania.length + (q.powtorka ? ' · powtórka' + (window.Abacus && Abacus.dostepne && Abacus.dostepne() ? ' – możesz użyć liczydła' : '') : '') }),
      postep,
      el('div', { class: 'mt-pytanie' }, [el('span', { text: q.a + ' × ' + q.b + ' =' }), pole]),
      info,
      el('div', { class: 'przyciski-rzad' }, [przycisk])
    ]));
    pole.addEventListener('input', function () { pole.value = pole.value.replace(/\D/g, '').slice(0, 3); });
    pole.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) M.odpowiedz(pole.value); } });
    R.czeka = false;
    R.patrzy = false;
    R.liczydlo = false;
    R.start = Date.now();
    pole.focus({ preventScroll: true });
  }

  // Odpowiedź na bieżące pytanie (z pola, Enter, „Sprawdź” albo „Dalej” klawiatury ekranowej).
  M.odpowiedz = function (wartosc, msTest) {
    var R = stan.runda;
    if (!R) return null;
    if (R.czeka) { dalejDziecka(); return null; }
    var tekst = String(wartosc == null ? '' : wartosc).trim();
    var info = document.getElementById('mt-info');
    if (tekst === '') { if (info) { info.textContent = 'Wpisz wynik.'; info.className = 'mt-info'; } return null; }
    var q = R.pytania[R.i], dobrze = +tekst === q.a * q.b;
    var ms = msTest != null ? msTest : Date.now() - R.start;
    // dobry wynik policzony na liczydle (powtórka) nie podnosi opanowania; błąd liczy się zawsze
    if (!(dobrze && R.liczydlo)) zapiszW(R, stan.imie, q.a, q.b, dobrze, ms, 1);
    if (M.zagrany(stan.imie)) R.pierwsza = true;
    var pole = document.getElementById('mt-odp'), przycisk = document.getElementById('mt-sprawdz');
    if (dobrze) {
      R.dobre++;
      if (window.Sounds) Sounds.dobrze();
      if (pole) { pole.classList.add('dobrze'); pole.readOnly = true; }
      if (info) { info.textContent = ms <= M.SZYBKO_MS ? '⚡ Świetnie, i szybko!' : '✔ Dobrze!'; info.className = 'mt-info mt-dobrze'; }
      R.czeka = true;
      R.timer = setTimeout(function () { if (stan.runda === R && R.czeka) M.dalej(); }, 800);
    } else {
      R.bledy.push({ a: q.a, b: q.b, w: tekst });
      var wroci = M.powtorz(R, R.i);
      if (window.Sounds) Sounds.zle();
      if (pole) { pole.classList.add('zle'); pole.readOnly = true; }
      if (info) { info.textContent = 'Prawie! ' + q.a + ' × ' + q.b + ' = ' + (q.a * q.b) + '. ' + (wroci ? 'Zapamiętaj – to działanie jeszcze wróci.' : 'Zapamiętaj – wróci w następnej rundzie.'); info.className = 'mt-info mt-zle'; }
      if (przycisk) { przycisk.textContent = 'Dalej ▶'; przycisk.disabled = true; }
      R.czeka = true;
      R.patrzy = true;
      R.timer = setTimeout(function () { R.patrzy = false; if (przycisk) przycisk.disabled = false; }, M.PATRZ_MS);
    }
    return dobrze;
  };

  M.dalej = function () {
    var R = stan.runda;
    if (!R) return;
    clearTimeout(R.timer);
    R.i++;
    renderPytanie();
  };

  function renderKoniec() {
    var R = stan.runda, kont = tresc();
    var odpowiedzi = R.pytania.length, p = M.podsumowanie(stan.imie);
    kont.innerHTML = '';
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    // „Do powtórki”: każde działanie w osobnej pastylce (bez rozrywania w środku); 3 × 8 i 8 × 3 – jedna pastylka
    var juz = {}, pastylki = [];
    R.bledy.forEach(function (b) {
      var k = M.klucz(b.a, b.b);
      if (juz[k]) return;
      juz[k] = true;
      pastylki.push(el('li', { class: 'mt-bl', text: b.a + ' × ' + b.b + ' = ' + (b.a * b.b) }));
    });
    var bledy = pastylki.length
      ? el('div', { class: 'mt-bledy' }, [el('p', { class: 'mt-bledy-tytul', text: 'Do powtórki:' }), el('ul', { class: 'mt-bledy-lista' }, pastylki)])
      : el('p', { text: 'Bez ani jednego błędu! 🌟' });
    kont.appendChild(el('div', { class: 'karta mt-koniec' }, [
      el('h2', { text: '🏅 Koniec rundy!' }),
      el('p', { class: 'mt-licznik' }, [el('b', { text: 'Dobrze: ' + R.dobre + ' z ' + odpowiedzi }), document.createTextNode(' · opanowane: ' + p.opanowane + ' z 55')]),
      bledy,
      el('div', { class: 'mt-mapa-ramka' }, [M.mapa(stan.imie)]),
      M.legenda(),
      el('div', { class: 'przyciski-rzad' }, [
        el('button', { type: 'button', class: 'btn btn-glowny', text: '🔁 Jeszcze raz', onclick: M.zacznij }),
        el('button', { type: 'button', class: 'btn', text: '← Mapa i ustawienia', onclick: M.renderStart })
      ])
    ]));
    stan.runda = null;
    // skończona runda: dzień do serii i nowe odznaki (js/odznaki.js)
    var odznaki = window.Odznaki ? Odznaki.kartaNowych(Odznaki.poAktywnosci(stan.imie, { fakty: R.opanowane, pierwszaGra: R.pierwsza }), stan.imie) : null;
    if (odznaki) kont.insertBefore(odznaki, kont.firstChild);
    odswiezLiczydlo();
    if (window.Confetti && R.bledy.length === 0) try { Confetti(window.innerWidth / 2, window.innerHeight / 3, 120); } catch (e) { /* bez konfetti */ }
  }

  // ------------------------------------------------------------------ panel rodzica

  M.renderPanel = function (kont) {
    if (!kont) return;
    kont.innerHTML = '';
    var dzieci = window.Zapis && Zapis.dane && Zapis.dzieci ? Zapis.dzieci().map(function (d) { return d.imie; }) : [];
    kont.appendChild(el('p', { class: 'drobny', text: 'Opanowanie tabliczki mnożenia (z Mistrza tabliczki i z mnożenia w zwykłych zadaniach). Kolor: czerwony – trudne, zielony – opanowane, szary – jeszcze nie ćwiczone; ✓ = opanowane. 3 × 4 i 4 × 3 to jedno działanie.' }));
    if (!dzieci.length) { kont.appendChild(el('p', { text: 'Nie ma jeszcze dzieci.' })); return; }
    dzieci.forEach(function (imie) {
      var p = M.podsumowanie(imie);
      var det = el('details', { class: 'mt-panel-dziecko', 'data-imie': imie }, [
        el('summary', {}, [el('b', { text: imie }), document.createTextNode(': opanowane ' + p.opanowane + ' z 55, ćwiczone ' + p.cwiczone)]),
        el('div', { class: 'mt-mapa-ramka' }, [M.mapa(imie, { mala: true })])
      ]);
      kont.appendChild(det);
    });
    kont.appendChild(M.legenda());
  };

  // ------------------------------------------------------------------ wpięcie w aplikację

  M.pokaz = function () {
    if (!document.getElementById('ekran-mistrz')) return false;
    if (window.App && App.wymagajImienia && !App.wymagajImienia()) return false;
    stan.imie = (window.App && App.wybrane) || null;
    var t = document.getElementById('mistrz-dla');
    if (t) t.textContent = stan.imie ? ' · ' + stan.imie : '';
    ustawieniaZapisane();
    M.renderStart();
    if (window.App && App.pokazEkran) App.pokazEkran('mistrz');
    return true;
  };

  function init() {
    var start = document.getElementById('ekran-start');
    if (!start || document.getElementById('ekran-mistrz')) return;
    // kafelek na końcu listy działów (kolejność układa ekran startowy)
    var dzialy = start.querySelector('.dzialy');
    if (dzialy && !document.getElementById('btn-mistrz')) {
      var btn = el('button', { type: 'button', id: 'btn-mistrz', class: 'btn', text: '🏅 Mistrz tabliczki' });
      btn.addEventListener('click', M.pokaz);
      dzialy.appendChild(btn);
    }
    var wroc = el('button', { type: 'button', class: 'btn btn-maly', text: '← Wróć' });
    var sek = el('section', { id: 'ekran-mistrz', class: 'ekran', hidden: '' }, [
      el('div', { class: 'naglowek' }, [wroc, el('h1', {}, ['🏅 Mistrz tabliczki', el('span', { id: 'mistrz-dla', class: 'mt-dla' })])]),
      el('div', { id: 'mistrz-tresc' })
    ]);
    start.parentNode.insertBefore(sek, start.nextSibling);
    wroc.addEventListener('click', function () {
      if (stan.runda) { clearTimeout(stan.runda.timer); M.renderStart(); return; }   // z rundy – do mapy (odpowiedzi już zapisane)
      if (window.App && App.renderStart) App.renderStart();
    });
    // „Dalej” na klawiaturze ekranowej = sprawdź / następne pytanie
    document.addEventListener('pointerdown', function (e) {
      if (document.body.dataset.ekran !== 'mistrz' || !stan.runda) return;
      var b = e.target.closest && e.target.closest('.klawisz-dalej');
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      var pole = document.getElementById('mt-odp');
      M.odpowiedz(pole ? pole.value : '');
    }, true);
    // Enter po odpowiedzi (pole tylko do odczytu) – następne pytanie
    document.addEventListener('keydown', function (e) {
      if (document.body.dataset.ekran !== 'mistrz' || !stan.runda || !stan.runda.czeka || e.key !== 'Enter') return;
      if (e.target && e.target.id === 'mt-odp') return;   // obsługuje pole
      e.preventDefault(); if (!e.repeat) dalejDziecka();
    });
    // wejście na ekran Mistrza i wyjście z niego – liczydło tylko przy powtórce
    new MutationObserver(odswiezLiczydlo).observe(document.body, { attributes: true, attributeFilter: ['data-ekran'] });
    // panel rodzica: karta z mapami dzieci pod lekcjami
    new MutationObserver(function () {
      if (document.body.dataset.ekran !== 'panel') return;
      var miejsce = document.getElementById('panel-mistrz');
      if (!miejsce) {
        var lek = document.getElementById('panel-lekcje') || document.getElementById('panel-dzieci');
        if (!lek) return;
        var karta = el('div', { class: 'karta' }, [el('h2', { text: '🏅 Mistrz tabliczki' }), el('div', { id: 'panel-mistrz' })]);
        var po = (lek.closest && lek.closest('.karta')) || lek;
        po.parentNode.insertBefore(karta, po.nextSibling);
        miejsce = document.getElementById('panel-mistrz');
      }
      M.renderPanel(miejsce);
    }).observe(document.body, { attributes: true, attributeFilter: ['data-ekran'] });
  }
  M.init = init;
  // ruch koralików w trakcie pytania: dobry wynik nie podniesie opanowania (liczone na liczydle)
  document.addEventListener('liczydlo-ruch', function () {
    if (document.body.dataset.ekran === 'mistrz' && stan.runda) stan.runda.liczydlo = true;
  });

  window.Mistrz = M;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
