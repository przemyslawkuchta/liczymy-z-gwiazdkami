/* wersja.js – JEDYNE miejsce z numerem wersji aplikacji.
   Przy nowym wydaniu podbij WERSJA (np. 1.1.0 → 1.1.1 poprawki, 1.2.0 nowe funkcje) i WERSJA_DATA.
   Numer pokazuje się małym tekstem na dole: ekranu startowego, formularza ustawień i panelu rodzica
   (elementy z atrybutem data-wersja). */
window.WERSJA = '1.1.0';
window.WERSJA_DATA = '2026-12-06';

window.Wersja = {
  tekst: function () { return 'wersja ' + window.WERSJA + ' · ' + window.WERSJA_DATA; },
  wstaw: function (korzen) {
    var lista = (korzen || document).querySelectorAll('[data-wersja]');
    for (var i = 0; i < lista.length; i++) lista[i].textContent = Wersja.tekst();
    return lista.length;
  }
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { Wersja.wstaw(); });
else Wersja.wstaw();
