/* offline.js – działanie strony bez internetu i ikona na ekranie urządzenia (28.12.2026).
   Tylko na stronie https (nie w APK, nie z dysku, nie na lokalnym serwerze). Pliki aplikacji trzyma sw.js
   (tworzony przez narzedzia/offline.mjs). Wyniki dzieci są jak dotąd w pamięci przeglądarki – nic nie jest wysyłane.

   Nowa wersja pobiera się w tle i czeka. Włącza się przy następnym otwarciu strony albo po powrocie do niej na ekranie startowym –
   nigdy w trakcie zadań. */
(function () {
  'use strict';

  var O = { rejestracja: null, gotowe: false, zaproszenie: null };

  O.czyDziala = function (loc, proba) {
    if (!loc) return false;
    if (proba && /^(localhost|127\.0\.0\.1)$/.test(loc.hostname)) return true;   // test na lokalnym serwerze
    return loc.protocol === 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(loc.hostname) && !/androidplatform\.net$/.test(loc.hostname) && !/tests\.html$/.test(loc.pathname || '');
  };
  // Czy można teraz podmienić wersję (przeładować stronę), nie przerywając nikomu pracy?
  O.moznaPodmienic = function () {
    var d = document.getElementById('dialog'), imie = document.getElementById('nowe-imie');
    return document.body.dataset.ekran === 'start' && !(d && !d.hidden) && !(imie && imie.value);
  };

  function podmien() {
    if (O.rejestracja && O.rejestracja.waiting && navigator.serviceWorker.controller && O.moznaPodmienic()) O.rejestracja.waiting.postMessage('przejmij');
  }

  O.wlacz = async function () {
    if (!('serviceWorker' in navigator)) return false;
    var m = document.createElement('link');
    m.rel = 'manifest'; m.href = 'manifest.webmanifest';
    document.head.appendChild(m);
    var mialStarszego = !!navigator.serviceWorker.controller, ukryta = 0;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (mialStarszego && O.moznaPodmienic()) location.reload(); mialStarszego = true; });
    try {
      O.rejestracja = await navigator.serviceWorker.register('sw.js');
      navigator.serviceWorker.ready.then(function () { O.gotowe = true; });
      // ekran startowy pojawia się dopiero po wczytaniu wyników – próbujemy przez pierwsze 2 sekundy po otwarciu
      var proby = 0, t = setInterval(function () { podmien(); if (++proby > 10) clearInterval(t); }, 200);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { ukryta = Date.now(); return; }
        podmien();
        if (Date.now() - ukryta > 36e5) O.rejestracja.update().catch(function () {});
      });
    } catch (e) { return false; }   // np. tryb prywatny – aplikacja działa dalej, tylko z internetem
    return true;
  };

  // ------------------------------------------------------------------ ikona na ekranie

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); O.zaproszenie = e; O.pokazPrzycisk(); });
  window.addEventListener('appinstalled', function () { O.zaproszenie = null; O.pokazPrzycisk(); });
  O.zainstalowana = function () { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
  O.ios = function () { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); };

  O.pokazPrzycisk = function () {
    var b = document.getElementById('btn-zainstaluj'), i = document.getElementById('info-zainstaluj');
    if (!b || !i) return;
    b.hidden = !O.zaproszenie || O.zainstalowana();
    i.textContent = O.zainstalowana() || !O.czyDziala(window.location) ? '' : O.ios() ? '📲 Ikona na ekranie: w Safari stuknij „Udostępnij”, potem „Do ekranu początkowego”. Działa też bez internetu.' : '';
    i.hidden = !i.textContent;
  };
  O.zainstaluj = async function () {
    if (!O.zaproszenie) return;
    var z = O.zaproszenie; O.zaproszenie = null;
    z.prompt();
    try { await z.userChoice; } catch (e) { /* nic */ }
    O.pokazPrzycisk();
  };

  window.Offline = O;
  function start() {
    var b = document.getElementById('btn-zainstaluj');
    if (b) b.addEventListener('click', O.zainstaluj);
    O.pokazPrzycisk();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  if (O.czyDziala(window.location, /[?&]proba-offline/.test(window.location.search))) window.addEventListener('load', function () { O.wlacz(); });
})();
