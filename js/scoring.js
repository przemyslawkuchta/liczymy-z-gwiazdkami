/* scoring.js – punktacja zadań i progi gwiazdek (PROMPT.md, rozdz. 4.5 i 7). */
(function () {
  'use strict';

  var S = {};

  // proby = liczba wcześniejszych błędnych sprawdzeń tego zadania
  S.punktyZaZadanie = function (proby, podpowiedz) {
    if (proby === 0) return podpowiedz ? 0.5 : 1;
    if (proby === 1) return 0;
    return -1;
  };

  S.procent = function (punkty, max) {
    if (!max) return 0;
    return Math.round(punkty / max * 1000) / 10;
  };

  S.gwiazdki = function (punkty, max) {
    var p = max ? punkty / max * 100 : 0;
    if (p >= 90) return 3;
    if (p >= 70) return 2;
    if (p >= 50) return 1;
    return 0;
  };

  // 12.5 → "12,5"
  S.format = function (x) {
    return String(Math.round(x * 10) / 10).replace('.', ',');
  };

  window.Scoring = S;
})();
