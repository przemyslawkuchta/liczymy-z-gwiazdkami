/* tts.js – czytanie na głos (PROMPT.md, rozdz. 14), Web Speech API przeglądarki.

   Automatyczny wybór najlepszego polskiego głosu:
     1. z internetem – głosy neuronowe Edge („Microsoft Zofia Online (Natural)”, „Marek”…),
     2. bez internetu – głos systemowy Windows (zwykle „Microsoft Paulina”),
     3. inne polskie głosy (np. „Google polski” w Chrome – wymaga internetu).
   Gdy głos internetowy zawiedzie (brak sieci), czytanie powtarza się głosem systemowym.

   Mowa.czytaj(tekst, przycisk) – czyta (drugie kliknięcie tego samego przycisku zatrzymuje),
   Mowa.zatrzymaj(), Mowa.ustaw({ glos, tempo }) – ustawienia z pliku ustawień (glos = voiceURI albo ''),
   Mowa.glosyPolskie(), Mowa.najlepszy(lista, online) – czysta funkcja (testy). */
(function () {
  'use strict';

  var M = {
    dostepna: typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined',
    glos: '',          // voiceURI wybrany w ustawieniach; '' = automatycznie
    tempo: 0.85,       // domyślnie trochę wolniej niż normalnie
    przycisk: null,
    onZmianaGlosow: null
  };
  M.DOMYSLNE_TEMPO = 0.85;

  function sieciowy(v) { return v.localService === false || /online|natural|neural|google/i.test(v.name); }
  M.sieciowy = sieciowy;

  // Punkty dla głosu – im więcej, tym lepszy dla dziecka.
  M.ocena = function (v, online) {
    var p = 0, n = v.name || '';
    if (!/^pl/i.test(v.lang || '')) return -1000;
    if (/natural|neural/i.test(n)) p += online ? 100 : -100;
    else if (sieciowy(v)) p += online ? 40 : -80;
    else p += 50;                                    // głos systemowy (Paulina) – działa bez internetu
    if (/zofia/i.test(n)) p += 12;
    else if (/marek/i.test(n)) p += 8;
    else if (/paulina/i.test(n)) p += 6;
    else if (/agnieszka/i.test(n)) p += 4;
    return p;
  };

  M.najlepszy = function (lista, online) {
    var best = null, bp = -Infinity;
    (lista || []).forEach(function (v) { var p = M.ocena(v, online); if (p > bp) { bp = p; best = v; } });
    return bp > -1000 ? best : null;
  };

  M.glosyPolskie = function () {
    if (!M.dostepna) return [];
    return speechSynthesis.getVoices().filter(function (v) { return /^pl/i.test(v.lang); });
  };

  // Ile głosów (w dowolnym języku) zna już przeglądarka – 0, dopóki lista się nie wczyta.
  M.glosy = function () { return M.dostepna ? speechSynthesis.getVoices().length : 0; };

  function online() { return typeof navigator === 'undefined' || navigator.onLine !== false; }

  // Głos do czytania: wybrany w ustawieniach (jeśli jest na tym komputerze) albo najlepszy.
  M.aktualny = function () {
    var lista = M.glosyPolskie();
    if (M.glos) {
      var w = lista.filter(function (v) { return v.voiceURI === M.glos; })[0];
      if (w && !(sieciowy(w) && !online())) return w;
    }
    return M.najlepszy(lista, online());
  };

  M.opis = function (v) {
    var nazwa = (v.name || '').replace(/^Microsoft\s+/i, '').replace(/\s*-\s*Polish.*$/i, '').replace(/\s*\(Natural\)/i, '').replace(/\s*Online/i, '');
    return nazwa + (/natural|neural/i.test(v.name) ? ' – naturalny, z internetem' : sieciowy(v) ? ' – z internetem' : ' – działa bez internetu');
  };

  M.ustaw = function (o) {
    if (!o) return;
    if (o.glos !== undefined) M.glos = o.glos || '';
    if (o.tempo !== undefined && +o.tempo > 0) M.tempo = +o.tempo;
  };

  function przywrocPrzycisk() {
    var p = M.przycisk;
    M.przycisk = null;
    if (p) { p.classList.remove('mowi'); if (p.dataset.tekst) p.textContent = p.dataset.tekst; }
  }

  var czekaCzytanie = null;   // zaplanowany początek czytania – „zatrzymaj” musi go odwołać (inaczej głos rusza po wyjściu z ekranu)
  M.zatrzymaj = function () {
    if (!M.dostepna) return;
    clearTimeout(czekaCzytanie);
    przywrocPrzycisk();
    speechSynthesis.cancel();
  };

  M.mowi = function () { return M.dostepna && (speechSynthesis.speaking || speechSynthesis.pending); };

  function mow(tekst, glos, przycisk, ponowienie) {
    var u = new SpeechSynthesisUtterance(tekst);
    u.lang = 'pl-PL';
    if (glos) u.voice = glos;
    u.rate = M.tempo;
    u.onend = function () { if (M.przycisk === przycisk) przywrocPrzycisk(); };
    u.onerror = function (e) {
      if (e && (e.error === 'interrupted' || e.error === 'canceled')) return;
      // głos internetowy nie zadziałał (np. brak sieci) – jeszcze raz głosem systemowym
      if (!ponowienie && glos && sieciowy(glos)) {
        var lokalny = M.najlepszy(M.glosyPolskie(), false);
        if (lokalny && lokalny !== glos) { mow(tekst, lokalny, przycisk, true); return; }
      }
      if (M.przycisk === przycisk) przywrocPrzycisk();
    };
    speechSynthesis.speak(u);
  }

  // Czyta tekst. Ponowne kliknięcie tego samego przycisku w trakcie czytania – zatrzymuje.
  M.czytaj = function (tekst, przycisk) {
    if (!M.dostepna || !tekst) return false;
    var tenSam = przycisk && M.przycisk === przycisk && M.mowi();
    M.zatrzymaj();
    if (tenSam) return false;
    if (przycisk) {
      if (!przycisk.dataset.tekst) przycisk.dataset.tekst = przycisk.textContent;
      przycisk.textContent = '⏹ Zatrzymaj';
      przycisk.classList.add('mowi');
      M.przycisk = przycisk;
    }
    // Chrome/Edge: po cancel() trzeba chwilę odczekać, inaczej nowa wypowiedź bywa pomijana
    czekaCzytanie = setTimeout(function () { mow(tekst, M.aktualny(), przycisk, false); }, 60);
    return true;
  };

  if (M.dostepna) {
    speechSynthesis.getVoices();
    speechSynthesis.addEventListener('voiceschanged', function () { if (M.onZmianaGlosow) M.onZmianaGlosow(); });
  }

  window.Mowa = M;
})();
