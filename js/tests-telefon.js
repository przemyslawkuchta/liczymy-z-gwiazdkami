/* tests-telefon.js – czy wszystko mieści się na szerokość ekranu (telefon 320 i 360, tablet w pionie 820).
   Karty zadań wstawiamy do ramki (iframe) o szerokości telefonu, z prawdziwym css/style.css, i mierzymy, czy cokolwiek wystaje.
   To ważne: gdy choć jeden element jest za szeroki, telefon rozciąga całą stronę i ucina okna, ikony i zadania (28.12.2026).
   Wywołuje je tests.js na końcu (window.TestyTelefonu); ramka wczytuje się chwilę, dlatego wynik jest podawany przez „gotowe”. */
(function () {
  'use strict';

  var SZER = [320, 360, 820];

  // Nagłówek sesji jak w index.html (#ekran-zadania), z długim imieniem; działanie i formularz – najszersze przypadki.
  var STALE = '<div class="naglowek naglowek-zadania"><button type="button" class="btn btn-maly">⏸ Przerwij</button>' +
    '<h1 class="imie-dziecka">Aleksandra Maria</h1><button type="button" class="btn btn-maly" id="btn-drukuj-sesje">🖨 <span class="tylko-szeroki">Drukuj</span></button>' +
    '<div class="zegar">00:00:00</div></div>' +
    '<div class="lista-zadan poziom-1"><div class="zadanie"><div class="dzialanie-tekst"><span class="liczba-dz">1000</span><span class="znak">−</span><span class="liczba-dz">648</span>' +
    '<span class="znak">=</span><input class="odp"></div></div></div>' +
    '<form class="formularz"><div class="karta"><div class="opcje-dzialania"><div class="przelacznik"><label><input type="radio" name="p"><span>bez przekroczenia progu</span></label>' +
    '<label><input type="radio" name="p" checked><span>z przekroczeniem progu</span></label></div></div></div></form>' +
    '<div class="nakladka"><div class="nakladka-tresc"><div class="gwiazdki-duze">' + new Array(4).join('<svg class="gwiazda" viewBox="0 0 100 100"><polygon points="50,5 95,95 5,95"/></svg>') + '</div></div></div>';

  function sesje() {
    var w = [];
    if (window.Tematy) Tematy.lista.forEach(function (id) {
      var d = Tematy.def(id);
      Object.keys(d.poziomy).forEach(function (p) {
        w.push([d.nazwa + ', poziom ' + p, Session.nowa('T', Tematy.ustawieniaSesji({ id: id, poziom: +p, liczba: Tematy.liczby(d).slice(-1)[0],
          rodzaje: Object.keys(d.rodzaje).filter(function (r) { return !d.rodzaje[r].ukryty; }) }, false))]);
      });
    });
    var baza = { dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true },
      mnozenie: { kolumny: [6, 7, 8] }, dzielenie: { dzielniki: [6, 7, 8] }, zagadki: 'brak', zegar: true, liczba: 0 };
    if (window.Duze) Duze.TYPY.forEach(function (typ) {
      [1, 2, 3].forEach(function (p) {
        var u = Util.kopia(baza); u.duza = typ; u.poziom = p;
        w.push(['duże wyzwanie ' + typ + ' ' + p, Session.nowa('T', u)]);
      });
    });
    return w;
  }

  // Najszerszy winowajca – żeby z komunikatu było wiadomo, co poprawić.
  function wystaje(dok, W) {
    var naj = null;
    Array.prototype.forEach.call(dok.body.querySelectorAll('*'), function (e) {
      if (e.ownerSVGElement) return;
      var r = e.getBoundingClientRect();
      if (r.width > 1 && r.right > W + 1 && (!naj || r.right > naj.p)) naj = { p: r.right, n: e.tagName.toLowerCase() + '.' + (e.getAttribute('class') || '') };
    });
    return naj ? naj.n + ' o ' + Math.round(naj.p - W) + ' px' : 'nieznany element';
  }

  window.TestyTelefonu = function (h, gotowe) {
    h.grupa('Telefon: nic nie wystaje poza ekran');
    var zostalo = SZER.length, wszystko = sesje(), stareMM = window.matchMedia;

    SZER.forEach(function (W) {
      var ramka = document.createElement('iframe'), zrobione = false;
      ramka.style.cssText = 'position:absolute;left:-3000px;top:0;border:0;width:' + W + 'px;height:700px';
      ramka.srcdoc = '<!DOCTYPE html><html lang="pl"><head><base href="' + document.baseURI + '">' + ['style', 'mistrz', 'podstawa', 'klasy'].map(function (c) { return '<link rel="stylesheet" href="css/' + c + '.css">'; }).join('') + '</head><body><section class="ekran" id="e"></section></body></html>';
      function koniec() {
        if (zrobione) return;
        zrobione = true;
        h.test('szerokość ' + W + ' px: nagłówek, formularz, gwiazdki i karty wszystkich działów', function () {
          var dok = ramka.contentDocument, e = dok && dok.getElementById('e');
          h.ok(e && ramka.contentWindow.getComputedStyle(dok.body).getPropertyValue('--margines').trim(), 'arkusz css/style.css się wczytał');
          var szer = dok.documentElement.clientWidth;
          function sprawdz(co) {
            var ile = dok.documentElement.scrollWidth - szer;
            h.ok(ile <= 1, co + ': wystaje ' + (ile > 1 ? wystaje(dok, szer) : ''));
          }
          e.innerHTML = STALE;
          sprawdz('nagłówek, działanie, formularz, gwiazdki');
          // karty pytają o szerokość ekranu przez matchMedia – mają widzieć ramkę, nie okno testów
          window.matchMedia = function (q) { return ramka.contentWindow.matchMedia(q); };
          try {
            wszystko.forEach(function (para) {
              var s = para[1], lista = dok.createElement('div'), temat = s.temat;
              lista.className = 'lista-zadan poziom-' + s.ustawienia.poziom + (temat ? ' lista-temat lista-temat-' + temat : '');
              e.innerHTML = '';
              e.appendChild(lista);
              s.zadania.forEach(function (t, i) { lista.appendChild(dok.adoptNode(Zagadki.karta(t, i))); });
              sprawdz(para[0]);
              // dobra odpowiedź mieści się w okienku (4 cyfry bywały ucięte: „500”)
              Array.prototype.forEach.call(lista.querySelectorAll('input.odp'), function (inp) {
                var t = s.zadania[+inp.dataset.nr], p = t && t.pola ? t.pola[+inp.dataset.pole || 0] : null, odp = p ? p.odp : t && t.odpowiedz;
                if (typeof odp !== 'number') return;
                // wyzwania w zakresie do 100: „100” wypada rzadko, więc sprawdzamy je zawsze
                if (t.duza && odp <= 100 && t.pola.length) odp = Math.max(odp, 100);
                inp.value = String(odp);
                h.ok(inp.scrollWidth - inp.clientWidth <= 1, para[0] + ': odpowiedź ' + odp + ' nie mieści się w okienku');
              });
            });
          } finally { window.matchMedia = stareMM; }
        });
        if (ramka.parentNode) ramka.parentNode.removeChild(ramka);
        if (--zostalo === 0) gotowe();
      }
      ramka.addEventListener('load', koniec);
      setTimeout(koniec, 10000);   // gdyby ramka się nie wczytała – test ma się nie udać, a nie zawisnąć
      document.body.appendChild(ramka);
    });
  };
})();
