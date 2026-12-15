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

  L.wyzeruj = function (stan) { for (var i = 0; i < stan.length; i++) stan[i] = 0; };

  // ---------- Interfejs ----------

  var stan = L.stworz();
  var korzen, koraliki = [], sumaEl, dymek;
  var SZER_KOR = 30, SZER_DRUTU = 420;

  function pozycja(rzad, i) {
    return L.poPrawej(stan, rzad, i) ? SZER_DRUTU - (KORALIKI - i) * SZER_KOR : i * SZER_KOR;
  }

  function odswiez() {
    for (var r = 0; r < RZEDY; r++)
      for (var i = 0; i < KORALIKI; i++) koraliki[r][i].style.left = pozycja(r, i) + 'px';
    sumaEl.textContent = L.suma(stan);
  }

  function wyczyscPodglad() {
    korzen.querySelectorAll('.koralik.podglad').forEach(function (k) { k.classList.remove('podglad'); });
    dymek.hidden = true;
  }

  function pokazPodglad(r, i) {
    wyczyscPodglad();
    var p = L.podglad(stan, r, i);
    for (var j = p.od; j <= p.do; j++) koraliki[r][j].classList.add('podglad');
    var k = koraliki[r][i];
    dymek.textContent = p.liczba;
    dymek.hidden = false;
    dymek.style.left = (k.offsetLeft + k.parentNode.offsetLeft + SZER_KOR / 2) + 'px';
    dymek.style.top = (k.parentNode.offsetTop - 6) + 'px';
  }

  function zbuduj() {
    var ramka = korzen.querySelector('.liczydlo-ramka');
    dymek = korzen.querySelector('.liczydlo-dymek');
    sumaEl = korzen.querySelector('.liczydlo-suma-wartosc');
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
      if (k) pokazPodglad(+k.dataset.r, +k.dataset.i);
    });
    ramka.addEventListener('mouseleave', wyczyscPodglad);
    ramka.addEventListener('click', function (e) {
      var k = e.target.closest('.koralik');
      if (!k) return;
      var r = +k.dataset.r, i = +k.dataset.i;
      L.kliknij(stan, r, i);
      if (window.Sounds) Sounds.klik();
      // dla Mistrza tabliczki i sesji: wynik policzony na liczydle nie podnosi opanowania
      document.dispatchEvent(new CustomEvent('liczydlo-ruch'));
      odswiez();
      // po przesunięciu pokazujemy podgląd dla koralika pod kursorem (tylko mysz)
      if (e.pointerType === 'mouse' || e.detail) setTimeout(function () { if (k.matches(':hover')) pokazPodglad(r, i); else wyczyscPodglad(); }, 260);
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
