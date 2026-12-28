/* druk.js – karta pracy do wydruku na A4 (dla nauczyciela albo rodzica).
   Bez podpowiedzi, liczydła, głośnika i klawiatury: same zadania, nagłówek z miejscem na imię,
   klasę, datę i punkty, a na osobnej stronie klucz odpowiedzi.

   Druk.przygotuj(ust, opcje) → lista arkuszy { numer, wersja, zadania, ust } – zadania z tych samych
     generatorów co w sesji (Session.nowa), bez słabych punktów dziecka. Numer karty to ziarno
     losowania: ten sam numer i te same ustawienia dają te same zadania.
   Druk.zSesji(sesja) → jeden arkusz z zadaniami bieżącej sesji (bez wpisanych odpowiedzi).
   Druk.zbuduj(kontener, arkusze, opcje) → strony A4 w kontenerze (DOM) + dopasowanie wielkości. */
(function () {
  'use strict';

  var D = {};
  var MM = 96 / 25.4;              // px na milimetr (CSS)
  var WYS_STRONY = 297 - 2 * 12;   // wysokość treści kartki A4 w mm (marginesy 12 mm)
  var LITERY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var SKALA_MIN = 0.8;              // najdrobniejszy druk na jednej kartce
  var SKALA_PODZIAL = 0.9;          // druk, gdy karta zajmuje kilka kartek

  function el(tag, at, dz) { return Util.el(tag, at, dz); }

  // ------------------------------------------------------------------ dane karty

  D.losowyNumer = function () { return 1000 + Math.floor(Math.random() * 9000); };

  // Arkusz k (0, 1, …) karty o numerze n: zadania losowane z ziarnem n·100 + k.
  D.przygotuj = function (ust, opcje) {
    opcje = opcje || {};
    var numer = opcje.numer || D.losowyNumer();
    var ile = Math.max(1, Math.min(26, opcje.wersje || 1));
    var arkusze = [], stary = Util.random;
    try {
      for (var k = 0; k < ile; k++) {
        Util.random = Util.zZiarnem(numer * 100 + k);
        var s = Session.nowa('', ust);
        arkusze.push({ numer: numer, wersja: ile > 1 ? LITERY[k] : '', zadania: s.zadania, ust: s.ustawienia, duza: s.duza });
      }
    } finally { Util.random = stary; }
    return arkusze;
  };

  D.zSesji = function (s) {
    var zad = Util.kopia(s.zadania);
    zad.forEach(function (t) {
      t.wartosc = null;
      if (t.pola) t.pola.forEach(function (p) { p.w = null; p.dobre = false; p.zle = false; });
    });
    return [{ numer: null, wersja: '', zadania: zad, ust: s.ustawienia, duza: s.duza, imie: s.imie }];
  };

  // Punkty do zdobycia: jak w aplikacji – zadanie = 1 pkt, duża zagadka = 1 pkt za pole.
  // Kopia arkusza bez zadań z treścią i/lub zagadek (opcje.tekstowe / opcje.zagadki === false).
  // Zadania obliczeniowe zostają zawsze; numeracja i punkty liczą się od nowa.
  D.filtruj = function (ark, opcje) {
    opcje = opcje || {};
    var k = {};
    for (var p in ark) k[p] = ark[p];
    k.zadania = ark.zadania.filter(function (t) {
      if (t.tekst) return opcje.tekstowe !== false;
      if (t.zagadka && !t.temat) return opcje.zagadki !== false;   // zadania tematów (zegar, pieniądze) zostają zawsze
      return true;
    });
    return k;
  };

  D.maxPunktow = function (ark) {
    return ark.zadania.reduce(function (a, t) { return a + (t.duza ? t.pola.length : 1); }, 0);
  };

  // Odpowiedź do klucza (tekst).
  D.odpowiedz = function (t) {
    if (t.pisemne) return String(t.wynik);
    if (t.temat && window.Tematy) return Tematy.odpowiedzTekst(t);
    if (t.przestrzen && window.Przestrzen) return Przestrzen.odpowiedzTekst(t);
    if (t.zagadka) return t.pola.map(function (p) { return String(p.odp); }).join(', ');
    if (t.tekst) return String(t.wynik) + (t.jednostka ? ' ' + t.jednostka : '');
    return String(t.odpowiedz);
  };

  // Krótki opis ustawień do nagłówka: „Dodawanie do 20 z przekroczeniem progu · Dzielenie przez 2, 3 · Poziom 2”.
  D.opisUstawien = function (u) {
    if (u.pisemne && window.Pisemne) return Pisemne.opisUstawien(u.pisemne);
    if (u.temat && window.Tematy) return Tematy.opisUstawien(u.temat);
    if (u.przestrzen && window.Przestrzen) return Przestrzen.opisUstawien(u.przestrzen);
    var cz = (u.dzialania || []).map(function (op) {
      if (op === 'mnozenie') return 'mnożenie ×' + u.mnozenie.kolumny.join(', ×');
      if (op === 'dzielenie') return 'dzielenie :' + Generator.ustDzielenia(u).dzielniki.join(', :');
      return Generator.NAZWA[op] + ' do ' + u[op].zakres + (u[op].przekroczenie ? ' z przekroczeniem progu' : ' bez przekroczenia progu');
    });
    var t = cz.join(' · ');
    t = t.charAt(0).toUpperCase() + t.slice(1);
    if (!u.duza && u.poziom) t += ' · poziom ' + u.poziom;
    return t;
  };

  D.POLECENIE = {
    1: 'Zakreśl dobrą odpowiedź.',
    2: 'Oblicz i wpisz wynik.',
    3: 'Wpisz brakującą liczbę.'
  };

  // ------------------------------------------------------------------ strony (DOM)

  function okienko() { return el('span', { class: 'dr-okienko' }); }

  function opcjeDoZakreslenia(lista, jedn) {
    return el('div', { class: 'dr-opcje' }, lista.map(function (o) {
      return el('span', { class: 'dr-opcja', text: String(o) + (jedn ? ' ' + jedn : '') });
    }));
  }

  function zadanieLiczbowe(t, i) {
    var z = el('div', { class: 'dr-zadanie' });
    z.appendChild(el('span', { class: 'dr-nr', text: (i + 1) + '.' }));
    // stałe kolumny (liczba – znak – liczba – = – liczba), więc okienka w kolumnie siatki stoją pod sobą
    var dz = el('span', { class: 'dr-dzialanie' });
    ['a', 'znak', 'b', '=', 'wynik'].forEach(function (cz) {
      if (cz === 'znak') dz.appendChild(el('span', { class: 'dr-znak', text: t.znak }));
      else if (cz === '=') dz.appendChild(el('span', { class: 'dr-znak', text: '=' }));
      else if (t.puste === cz) dz.appendChild(t.poziom === 1 ? el('span', { class: 'dr-liczba dr-pyt', text: '?' }) : okienko());
      else dz.appendChild(el('span', { class: 'dr-liczba', text: String(t[cz]) }));
    });
    z.appendChild(dz);
    if (t.poziom === 1) z.appendChild(opcjeDoZakreslenia(t.opcje));
    return z;
  }

  function zadanieTekstowe(t, i) {
    var z = el('div', { class: 'dr-zadanie dr-tekstowe' });
    z.appendChild(el('p', { class: 'dr-tresc' }, [el('span', { class: 'dr-nr', text: (i + 1) + '.' }), document.createTextNode(' ' + t.tresc)]));
    z.appendChild(el('div', { class: 'dr-obliczenia' }, [el('span', { text: 'Obliczenia:' })]));
    // uczeń sam pisze całą odpowiedź – linia kropek do końca szerokości kartki (prośba rodzica 06.12.2026)
    z.appendChild(el('p', { class: 'dr-odp' }, [el('b', { text: 'Odpowiedź:' }), el('span', { class: 'dr-kropki', 'aria-hidden': 'true' })]));
    if (t.poziom === 1) z.appendChild(opcjeDoZakreslenia(t.opcje, t.odpZdanie ? '' : t.jednostka));
    return z;
  }

  // Zagadka: ta sama karta co w aplikacji, bez przycisków; pola puste i tylko do odczytu.
  function zagadka(t, i) {
    if (t.przestrzen && window.Przestrzen) return Przestrzen.kartaDruk(t, i, false);   // myślenie przestrzenne: własna karta do druku
    var k = Zagadki.karta(t, i);
    Array.prototype.slice.call(k.querySelectorAll('button, .zg-znaki, .btn-czytaj')).forEach(function (b) { b.remove(); });
    Array.prototype.slice.call(k.querySelectorAll('input')).forEach(function (inp) {
      inp.value = ''; inp.readOnly = true; inp.tabIndex = -1; inp.removeAttribute('id');
    });
    Array.prototype.slice.call(k.querySelectorAll('.zg-znak-luka')).forEach(function (l) { l.textContent = ''; });
    k.classList.add('dr-zagadka');
    k.classList.remove('ok', 'zle');
    return k;
  }

  function naglowek(ark, opcje) {
    var n = el('div', { class: 'dr-naglowek' });
    var tyt = (opcje.tytul || 'Karta pracy') + (ark.wersja ? ' – wersja ' + ark.wersja : '');
    n.appendChild(el('div', { class: 'dr-tytul-wiersz' }, [
      el('h1', { class: 'dr-tytul', text: tyt }),
      el('span', { class: 'dr-numer', text: (ark.numer ? 'Karta nr ' + ark.numer + (ark.wersja ? ' · ' + ark.wersja : '') + ' · ' : '') + 'Liczymy z gwiazdkami ★' })
    ]));
    n.appendChild(el('p', { class: 'dr-opis', text: D.opisUstawien(ark.ust) }));
    n.appendChild(el('div', { class: 'dr-pola' }, [
      el('span', { class: 'dr-pole dr-pole-imie' }, [el('span', { text: 'Imię i nazwisko:' }), el('span', { class: 'dr-linia', text: ark.imie || '' })]),
      el('span', { class: 'dr-pole' }, [el('span', { text: 'Klasa:' }), el('span', { class: 'dr-linia dr-krotka' })]),
      el('span', { class: 'dr-pole' }, [el('span', { text: 'Data:' }), el('span', { class: 'dr-linia dr-krotka' })]),
      el('span', { class: 'dr-pole' }, [el('span', { text: 'Punkty:' }), el('span', { class: 'dr-linia dr-mini' }), el('span', { text: '/ ' + D.maxPunktow(ark) })])
    ]));
    return n;
  }

  // Sekcje karty: { tytul: [węzły nagłówka sekcji], kontener: () => element na zadania, elementy: [węzły zadań] }
  function sekcje(ark) {
    var liczbowe = [], tekstowe = [], zagadki = [], wynik = [];
    ark.zadania.forEach(function (t, i) {
      if (t.zagadka) zagadki.push([t, i]); else if (t.tekst) tekstowe.push([t, i]); else liczbowe.push([t, i]);
    });
    if (liczbowe.length) {
      var p = liczbowe[0][0].poziom;
      wynik.push({
        tytul: function () { return [el('h2', { class: 'dr-sekcja', text: 'Zadania – ' + D.POLECENIE[p].charAt(0).toLowerCase() + D.POLECENIE[p].slice(1) })]; },
        kontener: function () { return el('div', { class: 'dr-siatka dr-poziom-' + p }); },
        elementy: liczbowe.map(function (x) { return zadanieLiczbowe(x[0], x[1]); })
      });
    }
    if (tekstowe.length) {
      wynik.push({
        tytul: function () { return [el('h2', { class: 'dr-sekcja', text: 'Zadania z treścią' })]; },
        kontener: function () { return el('div', { class: 'dr-tekstowe' }); },
        elementy: tekstowe.map(function (x) { return zadanieTekstowe(x[0], x[1]); })
      });
    }
    if (zagadki.length) {
      var t0 = zagadki[0][0];
      var duza = !!t0.duza, pis = !!t0.pisemne, prz = !!t0.przestrzen;
      var nazwa = prz ? 'Myślenie przestrzenne' : pis ? 'Działania pisemne' : duza ? Duze.NAZWY[t0.duza] : 'Wyzwania: ' + Zagadki.NAZWY[t0.rodzaj].toLowerCase();
      var instr = prz ? Przestrzen.instrukcjaDruk(zagadki.map(function (x) { return x[0]; })) : pis ? Pisemne.instrukcjaDruku(zagadki.map(function (x) { return x[0]; }))
        : duza ? Duze.instrukcja(t0.duza, t0) : Zagadki.instrukcja(t0.rodzaj, zagadki.map(function (x) { return x[0]; }));
      var tm = !!(t0.temat && window.Tematy);   // tematy z klas 1–3 (tematy.js)
      if (tm) { nazwa = Tematy.nazwa(t0); instr = Tematy.instrukcjaDruk(zagadki.map(function (x) { return x[0]; })); }
      wynik.push({
        tytul: function () {
          var w = [el('h2', { class: 'dr-sekcja', text: nazwa })];
          if (instr) w.push(el('p', { class: 'dr-instrukcja', text: instr }));
          return w;
        },
        kontener: function () { return el('div', { class: 'dr-zagadki' + (duza ? ' dr-duza' : '') + (pis ? ' dr-pisemne' : '') + (prz ? ' dr-przestrzen-lista' : '') + (tm ? ' dr-temat dr-temat-' + t0.temat : '') }); },
        elementy: zagadki.map(function (x) { return zagadka(x[0], x[1]); })
      });
    }
    return wynik;
  }

  function nowaKartka(ark, opcje, ciag) {
    var s = el('div', { class: 'kartka-tresc' });
    if (!ciag) s.appendChild(naglowek(ark, opcje));
    else s.appendChild(el('div', { class: 'dr-naglowek dr-ciag' }, [
      el('span', { class: 'dr-numer', text: (opcje.tytul || 'Karta pracy') + (ark.wersja ? ' – wersja ' + ark.wersja : '') +
        (ark.numer ? ' · karta nr ' + ark.numer : '') + (ark.imie ? ' · ' + ark.imie : '') + ' · ciąg dalszy (str. ' + ciag + ')' })
    ]));
    return el('div', { class: 'kartka' }, [s]);
  }

  // Cała karta na jednej kartce (bez mierzenia).
  function strona(ark, opcje) {
    var k = nowaKartka(ark, opcje, 0);
    sekcje(ark).forEach(function (sek) {
      sek.tytul().forEach(function (w) { k.firstChild.appendChild(w); });
      var c = sek.kontener();
      sek.elementy.forEach(function (e) { c.appendChild(e); });
      k.firstChild.appendChild(c);
    });
    return k;
  }

  // Karta, która nie mieści się na jednej kartce nawet drobniejszym drukiem: zadania przechodzą
  // na kolejne kartki (zadanie nigdy nie dzieli się między kartki). Kontener musi być widoczny.
  function stronyZPodzialem(kontener, ark, opcje) {
    var maks = WYS_STRONY * MM, nr = 1;
    var k = nowaKartka(ark, opcje, 0), tresc = k.firstChild, zadanNaKartce = 0;
    k.style.setProperty('--skala', String(SKALA_PODZIAL)); k.dataset.skala = SKALA_PODZIAL;
    kontener.appendChild(k);
    sekcje(ark).forEach(function (sek) {
      var c = null, tytul = null, ciag = false;
      sek.elementy.forEach(function (e) {
        if (!c) {
          tytul = sek.tytul();
          if (ciag) tytul[0].textContent += ' (ciąg dalszy)';
          tytul.forEach(function (w) { tresc.appendChild(w); });
          c = sek.kontener(); tresc.appendChild(c);
        }
        c.appendChild(e);
        if (tresc.offsetHeight > maks && zadanNaKartce > 0) {
          c.removeChild(e);
          if (!c.firstChild) { c.remove(); tytul.forEach(function (w) { w.remove(); }); }
          else ciag = true;
          nr++;
          k = nowaKartka(ark, opcje, nr); tresc = k.firstChild; zadanNaKartce = 0;
          k.style.setProperty('--skala', String(SKALA_PODZIAL)); k.dataset.skala = SKALA_PODZIAL;
          kontener.appendChild(k);
          tytul = sek.tytul();
          if (ciag) tytul[0].textContent += ' (ciąg dalszy)';
          tytul.forEach(function (w) { tresc.appendChild(w); });
          c = sek.kontener(); tresc.appendChild(c);
          c.appendChild(e);
        }
        zadanNaKartce++;
      });
    });
  }

  // Wyzwanie w kluczu: ta sama karta co na kartce ucznia, ale z wpisanymi dobrymi odpowiedziami (prośba rodzica 06.12.2026).
  function zagadkaKlucz(t, i) {
    if (t.przestrzen && window.Przestrzen) return Przestrzen.kartaDruk(t, i, true);
    var k = zagadka(t, i);
    Array.prototype.slice.call(k.querySelectorAll('input:not(.pis-przen), .zg-znak-luka')).forEach(function (e) {
      var nr = e.dataset.pole !== undefined ? +e.dataset.pole : 0, p = t.pola[nr];
      if (!p) return;
      // minuty i grosze po przecinku zawsze dwiema cyframi: 8:05, 5,05 zł
      if (e.tagName === 'INPUT') e.value = e.dataset.dwie !== undefined && window.Tematy ? Tematy.pad(+p.odp) : String(p.odp); else e.textContent = String(p.odp);
      e.classList.add('dr-odp-klucz');
    });
    k.classList.add('dr-klucz-karta');
    if (t.temat && window.Tematy) Tematy.klucz(k, t);   // np. wskazówki zegara, monety do zapłaty
    return k;
  }

  // Bloki klucza jednej karty: nagłówek, krótkie odpowiedzi w rzędzie, potem rysunki wyzwań.
  function blokiKlucza(ark) {
    var nazwa = (ark.numer ? 'Karta nr ' + ark.numer : 'Karta') + (ark.wersja ? ', wersja ' + ark.wersja : '') + (ark.imie ? ' – ' + ark.imie : '');
    var bloki = [{ el: el('h2', { class: 'dr-sekcja', text: nazwa + ' (punkty: ' + D.maxPunktow(ark) + ')' }) }];
    var krotkie = [], zagadki = [];
    ark.zadania.forEach(function (t, i) { if (t.zagadka) zagadki.push([t, i]); else krotkie.push([t, i]); });
    if (krotkie.length) bloki.push({ el: el('div', { class: 'dr-klucz' }, krotkie.map(function (x) {
      var t = x[0], opis = t.tekst ? ' (' + t.a + ' ' + t.znak + ' ' + t.b + ')' : '';
      return el('span', { class: 'dr-klucz-poz' + (t.tekst ? ' dr-szeroka' : '') }, [
        el('b', { text: (x[1] + 1) + '. ' }), document.createTextNode(D.odpowiedz(t) + opis)
      ]);
    })) });
    if (zagadki.length) {
      var t0 = zagadki[0][0], klasa = 'dr-zagadki' + (t0.duza ? ' dr-duza' : '') + (t0.pisemne ? ' dr-pisemne' : '') + (t0.przestrzen ? ' dr-przestrzen-lista' : '') + (t0.temat ? ' dr-temat dr-temat-' + t0.temat : '');
      zagadki.forEach(function (x) { bloki.push({ karta: zagadkaKlucz(x[0], x[1]), klasa: klasa }); });
    }
    return bloki;
  }

  function kartkaKlucza(opcje, ciag) {
    var s = el('div', { class: 'kartka-tresc' });
    s.appendChild(el('h1', { class: 'dr-tytul', text: 'Klucz odpowiedzi' + (opcje.tytul ? ' – ' + opcje.tytul.toLowerCase() : '') + (ciag ? ' (ciąg dalszy)' : '') }));
    return el('div', { class: 'kartka kartka-klucz' }, [s]);
  }

  // Cały klucz na jednej kartce.
  function klucz(arkusze, opcje) {
    var k = kartkaKlucza(opcje, false), s = k.firstChild, c = null, klasa = null;
    arkusze.forEach(function (ark) {
      blokiKlucza(ark).forEach(function (b) {
        if (b.karta) {
          if (!c || klasa !== b.klasa) { c = el('div', { class: b.klasa }); klasa = b.klasa; s.appendChild(c); }
          c.appendChild(b.karta);
        } else { c = null; s.appendChild(b.el); }
      });
      c = null;
    });
    return k;
  }

  // Klucz, który nie mieści się na jednej kartce: rysunki przechodzą na kolejne kartki (kontener musi być widoczny).
  function kluczZPodzialem(kontener, arkusze, opcje) {
    var maks = WYS_STRONY * MM;
    function nowa(ciag) {
      var k = kartkaKlucza(opcje, ciag);
      k.style.setProperty('--skala', String(SKALA_PODZIAL)); k.dataset.skala = SKALA_PODZIAL;
      kontener.appendChild(k);
      return k.firstChild;
    }
    var s = nowa(false), c = null, klasa = null, naKartce = 0;
    arkusze.forEach(function (ark) {
      blokiKlucza(ark).forEach(function (b) {
        var cel;
        if (b.karta) {
          if (!c || klasa !== b.klasa) { c = el('div', { class: b.klasa }); klasa = b.klasa; s.appendChild(c); }
          c.appendChild(b.karta); cel = b.karta;
        } else { c = null; s.appendChild(b.el); cel = b.el; }
        if (s.offsetHeight > maks && naKartce > 0) {
          var rodzic = cel.parentNode;
          rodzic.removeChild(cel);
          if (rodzic !== s && !rodzic.firstChild) rodzic.remove();
          s = nowa(true); naKartce = 0;
          if (b.karta) { c = el('div', { class: b.klasa }); s.appendChild(c); c.appendChild(cel); }
          else { c = null; s.appendChild(cel); }
        }
        naKartce++;
      });
      c = null;
    });
  }

  // Zmniejsza czcionkę kartki (zmienna --skala), aż treść zmieści się na jednej stronie A4.
  // Zwraca false, gdy nie zmieści się nawet przy najmniejszej dopuszczalnej skali.
  function dopasuj(kartka) {
    var maks = WYS_STRONY * MM, skala = 1, tresc = kartka.firstChild;
    kartka.style.setProperty('--skala', '1');
    while (tresc.offsetHeight > maks && skala > SKALA_MIN) {
      skala = Math.round((skala - 0.05) * 100) / 100;
      kartka.style.setProperty('--skala', String(skala));
    }
    kartka.dataset.skala = skala;
    return tresc.offsetHeight <= maks;
  }
  D.dopasuj = dopasuj;

  // opcje: { klucz: bool, tytul, tekstowe: bool, zagadki: bool }
  D.zbuduj = function (kontener, arkusze, opcje) {
    opcje = opcje || {};
    kontener.innerHTML = '';
    arkusze = arkusze.map(function (a) { return D.filtruj(a, opcje); });
    // dopasowanie wymaga układu strony – tylko gdy kontener jest widoczny
    var mierz = kontener.offsetParent !== null;
    arkusze.forEach(function (a) {
      var k = strona(a, opcje);
      kontener.appendChild(k);
      if (mierz && !dopasuj(k)) { k.remove(); stronyZPodzialem(kontener, a, opcje); }
    });
    if (opcje.klucz) {
      var kl = klucz(arkusze, opcje);
      kontener.appendChild(kl);
      if (mierz && !dopasuj(kl)) { kl.remove(); kluczZPodzialem(kontener, arkusze, opcje); }
    }
    return kontener;
  };

  window.Druk = D;
})();
