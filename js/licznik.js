/* licznik.js – anonimowy licznik odwiedzin strony (GoatCounter).
   Działa tylko na stronie GitHub Pages: nie w APK, nie z dysku (file://), nie na lokalnym serwerze.
   GoatCounter nie używa ciasteczek i nie zapisuje adresu IP; dostaje tylko adres strony (bez imion i wyników),
   stronę, z której ktoś przyszedł, oraz rodzaj przeglądarki i rozmiar ekranu. Imiona i wyniki dzieci nigdzie nie trafiają. */
(function () {
  'use strict';

  var Licznik = {
    HOST: 'przemyslawkuchta.github.io',
    KOD: 'liczymy-z-gwiazdkami',          // nazwa konta GoatCounter: https://liczymy-z-gwiazdkami.goatcounter.com
    czyLiczyc: function (loc) {
      // strona z testami (tests.html) się nie liczy – to nie są odwiedziny
      return !!loc && loc.protocol === 'https:' && loc.hostname === Licznik.HOST && !/tests\.html$/.test(loc.pathname || '');
    }
  };
  Licznik.adres = 'https://' + Licznik.KOD + '.goatcounter.com/count';

  Licznik.wlacz = function () {
    if (!Licznik.czyLiczyc(window.location) || document.querySelector('script[data-goatcounter]')) return false;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', Licznik.adres);
    document.head.appendChild(s);   // bez internetu skrypt się nie wczyta – aplikacja działa dalej
    return true;
  };

  window.Licznik = Licznik;
  Licznik.wlacz();
})();
