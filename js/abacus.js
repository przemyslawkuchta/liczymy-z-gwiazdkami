/* abacus.js – liczydło: 10 patyczków po 10 koralików (5+5 kolorów).
   Abacus.logika – czysta logika (testowana w tests.html), Abacus.init – interfejs. */
(function () {
  'use strict';

  var RZEDY = 10, KORALIKI = 10;

  // Stan: tablica 10 liczb – ile koralików na danym patyczku jest po PRAWEJ stronie.
  // Koralik i (0 = skrajny lewy) jest po prawej, gdy i >= 10 − prawe.
  var L = {};

  L.stworz = function () { var s = []; for (var i = 0; i < RZEDY; i++) s.push(0); return s; };

  L.poPrawej = function (stan, rzad, i) { return i >= KORALIKI - stan[rzad]; };

  // Co się stanie po kliknięciu koralika i w rzędzie: {od, do (włącznie), liczba, kierunek, nowePrawe}
  L.podglad = function (stan, rzad, i) {
    var prawe = stan[rzad], granica = KORALIKI - prawe;
    if (i < granica) {
      // koralik po lewej: przesuwa się on i wszystkie między nim a prawą grupą
      return { od: i, do: granica - 1, liczba: granica - i, kierunek: 'prawo', nowePrawe: KORALIKI - i };
    }
    // koralik po prawej: przesuwa się on i wszystkie między nim a lewą grupą
    return { od: granica, do: i, liczba: i - granica + 1, kierunek: 'lewo', nowePrawe: KORALIKI - 1 - i };
  };

  L.kliknij = function (stan, rzad, i) {
    var p = L.podglad(stan, rzad, i);
    stan[rzad] = p.nowePrawe;
    return p;
  };

  L.suma = function (stan) { return stan.reduce(function (a, b) { return a + b; }, 0); };

  // O ile zmienia się wartość po prawej: „+4” (koraliki w prawo) albo „−4” (w lewo).
  L.zmiana = function (p) { return (p.kierunek === 'prawo' ? '+' : '−') + p.liczba; };

  // Suma rozłożona na setki, dziesiątki i jedności (bez zer z przodu): 34 → [[3, 'dziesiątki'], [4, 'jedności']]
  L.rozklad = function (n) {
    var s = Math.floor(n / 100), d = Math.floor(n / 10) % 10, j = n % 10, w = [];
    if (s) w.push([s, Odmiana.odm(s, 'setka', 'setki', 'setek'), 's']);
    if (s || d) w.push([d, Odmiana.odm(d, 'dziesiątka', 'dziesiątki', 'dziesiątek'), 'd']);
    w.push([j, Odmiana.odm(j, 'jedność', 'jedności', 'jedności'), 'j']);
    return w;
  };

  L.wyzeruj = function (stan) { for (var i = 0; i < stan.length; i++) stan[i] = 0; };

  // ---------- Interfejs ----------

  var stan = L.stworz();
  var korzen, koraliki = [], sumaEl, rozkladEl, dymek;
  var poRuchu = null, zegarDymka = null;   // poRuchu: miejsce kliknięcia, dopóki dymek pokazuje wykonaną zmianę
  var SZER_KOR = 30, SZER_DRUTU = 420;

  function pozycja(rzad, i) {
    return L.poPrawej(stan, rzad, i) ? SZER_DRUTU - (KORALIKI - i) * SZER_KOR : i * SZER_KOR;
  }

  function odswiez() {
    for (var r = 0; r < RZEDY; r++)
      for (var i = 0; i < KORALIKI; i++) koraliki[r][i].style.left = pozycja(r, i) + 'px';
    var n = L.suma(stan);
    sumaEl.textContent = n;
    if (rozkladEl) {
      rozkladEl.textContent = '';
      L.rozklad(n).forEach(function (x) { rozkladEl.appendChild(Util.el('span', { class: 'li-' + x[2], text: x[0] + '\u00a0' + x[1] })); });
    }
  }

  function wyczyscPodglad() {
    korzen.querySelectorAll('.koralik.podglad').forEach(function (k) { k.classList.remove('podglad'); });
    dymek.hidden = true;
    dymek.classList.remove('zmiana');
    poRuchu = null;
    clearTimeout(zegarDymka);
  }

  function pokazDymek(r, i, tekst) {
    var drut = koraliki[r][i].parentNode, ramka = drut.parentNode;
    // na telefonie druty są zmniejszone (transform: scale) – dymek musi trafić nad koralik tam, gdzie go widać
    var skala = (drut.getBoundingClientRect().width / drut.offsetWidth) / (ramka.getBoundingClientRect().width / ramka.offsetWidth) || 1;
    dymek.textContent = tekst;
    dymek.hidden = false;
    var pol = dymek.offsetWidth / 2 + 2, x = drut.offsetLeft + (pozycja(r, i) + SZER_KOR / 2) * skala;
    dymek.style.left = Math.max(pol, Math.min(ramka.clientWidth - pol, x)) + 'px';   // przy brzegu nie wystaje z ramki
    dymek.style.top = (drut.offsetTop + drut.offsetHeight * (1 - skala) / 2 - 6) + 'px';
  }

  // Po ruchu dymek pokazuje, o ile zmieniła się wartość, i tak zostaje. Wcześniej po chwili zastępował go podgląd następnego
  // ruchu dla koralika pod kursorem, a przesunięty koralik stoi na brzegu grupy – więc każda zmiana „zamieniała się” w 1.
  function pokazZmiane(r, i, p, e) {
    wyczyscPodglad();
    pokazDymek(r, i, L.zmiana(p));
    dymek.classList.add('zmiana');
    poRuchu = { x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'mouse') zegarDymka = setTimeout(wyczyscPodglad, 3000);   // na dotyku nie ma zjechania kursorem
  }

  function pokazPodglad(r, i) {
    wyczyscPodglad();
    var p = L.podglad(stan, r, i);
    for (var j = p.od; j <= p.do; j++) koraliki[r][j].classList.add('podglad');
    pokazDymek(r, i, L.zmiana(p));
  }

  function zbuduj() {
    var ramka = korzen.querySelector('.liczydlo-ramka');
    dymek = korzen.querySelector('.liczydlo-dymek');
    sumaEl = korzen.querySelector('.liczydlo-suma-wartosc');
    rozkladEl = korzen.querySelector('.liczydlo-rozklad');
    for (var r = 0; r < RZEDY; r++) {
      var drut = Util.el('div', { class: 'drut' });
      koraliki.push([]);
      for (var i = 0; i < KORALIKI; i++) {
        var k = Util.el('button', {
          class: 'koralik ' + (i < 5 ? 'kolor-a' : 'kolor-b'), type: 'button', tabindex: '-1',
          'aria-label': 'koralik ' + (i + 1) + ' w rzędzie ' + (r + 1)
        });
        k.dataset.r = r; k.dataset.i = i;
        drut.appendChild(k);
        koraliki[r].push(k);
      }
      ramka.appendChild(drut);
    }
    ramka.addEventListener('mouseover', function (e) {
      var k = e.target.closest('.koralik');
      // koralik sam podjechał pod nieruchomy kursor – to nie jest wskazanie następnego ruchu
      if (poRuchu && Math.abs(e.clientX - poRuchu.x) + Math.abs(e.clientY - poRuchu.y) < 6) return;
      if (k) pokazPodglad(+k.dataset.r, +k.dataset.i);
    });
    ramka.addEventListener('mouseleave', wyczyscPodglad);
    ramka.addEventListener('click', function (e) {
      var k = e.target.closest('.koralik');
      if (!k) return;
      var r = +k.dataset.r, i = +k.dataset.i;
      var p = L.kliknij(stan, r, i);
      if (window.Sounds) Sounds.klik();
      // dla Mistrza tabliczki i sesji: wynik policzony na liczydle nie podnosi opanowania
      document.dispatchEvent(new CustomEvent('liczydlo-ruch'));
      odswiez();
      pokazZmiane(r, i, p, e);
    });
    korzen.querySelector('.liczydlo-zeruj').addEventListener('click', function () {
      L.wyzeruj(stan); wyczyscPodglad(); odswiez();
    });
    odswiez();
  }

  var Abacus = { logika: L, stan: function () { return stan; } };

  Abacus.init = function (el, przyciskOtworz) {
    korzen = el;
    przycisk = przyciskOtworz;
    zbuduj();
    przyciskOtworz.addEventListener('click', function () { Abacus.pokaz(true); });
    korzen.querySelector('.liczydlo-zamknij').addEventListener('click', function () { Abacus.pokaz(false); });
  };

  Abacus.pokaz = function (tak) {
    korzen.classList.toggle('otwarte', tak);
    korzen.setAttribute('aria-hidden', tak ? 'false' : 'true');
    document.body.classList.toggle('liczydlo-otwarte', tak);
  };

  // Panel rodzica: pokazywanie lub ukrywanie sumy koralików po prawej stronie.
  Abacus.pokazSume = function (tak) {
    if (!korzen) return;
    var s = korzen.querySelector('.liczydlo-suma');
    if (s) s.hidden = !tak;
    if (rozkladEl) rozkladEl.hidden = !tak;
  };

  // Dostępność liczydła. Każdy powód blokady osobno („rodzic” – ukryte w panelu,
  // „mistrz” – Mistrz tabliczki poza powtórką). Liczydło jest dostępne, gdy nic go nie blokuje;
  // zablokowane – przycisk znika, a otwarte liczydło się chowa.
  var blokady = {}, przycisk = null;
  Abacus.zablokuj = function (powod, tak) {
    if (tak) blokady[powod] = true; else delete blokady[powod];
    var wolne = Abacus.dostepne();
    var btn = przycisk || document.getElementById('btn-liczydlo');
    if (btn) btn.hidden = !wolne;
    if (!wolne && korzen && korzen.classList.contains('otwarte')) Abacus.pokaz(false);
    return wolne;
  };
  Abacus.dostepne = function () { return Object.keys(blokady).length === 0; };

  Abacus.wyzeruj = function () { if (korzen) { L.wyzeruj(stan); odswiez(); } };

  window.Abacus = Abacus;
})();
