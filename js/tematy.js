/* tematy.js – wspólny rdzeń „tematów z klas 1–3” (propozycje z PLAN.md): 🕐 Zegar (zegar.js), 💰 Pieniądze (pieniadze.js).
   Każdy temat to osobny tryb jak „Liczymy pisemnie”: przycisk na ekranie startowym → wybór dziecka → formularz
   z własną kartą (App.tryb = id tematu) → sesja kilku zadań → podsumowanie, historia, wykres (bez tablicy wyników).

   Zadanie tematu jest zadaniem wielopolowym jak zagadka: t.zagadka = true, t.temat = id, t.rodzaj = np. 'zegar-odczyt',
   t.pola = [{ odp, w, zle, dobre, wyk, alt? }]. Sprawdzanie i punkty – jak w zagadkach (Session.sprawdz): punkt za całe
   zadanie, pół z podpowiedzią. p.alt – inne dobre odpowiedzi tego pola (np. 15 zamiast 3 przy odczycie z tarczy).
   Pola mogą być zwykłymi okienkami (input.odp z data-pole) albo „interaktywne” (wskazówki zegara, wybrane monety) –
   temat sam woła Session.ustawPole i App.poZmianie().

   Ustawienia sesji: ust.temat = { id, rodzaje: [...], poziom, liczba }; ustawienia dziecka: ust.tematy[id].

   Definicja tematu (Tematy.rejestruj): { id, nazwa, ikona, opis, rodzaje: { r: { nazwa, opis } }, poziomy: { n: { nazwa, opis } },
     domyslne, generuj(u) → [zadania], karta(t, i, k), odswiez(k, t)?, klik(e, t, k)?, wskaznik(e, t, k)?, podpowiedz(t),
     klucz(k, t)?, odpowiedzTekst(t), instrukcja(lista), instrukcjaDruk(lista), cwiczyc: { rodzaj: tekst } } */
(function () {
  'use strict';

  var T = { lista: [], defs: {} };
  T.LICZBY = [6, 8, 10];
  // Temat może mieć własne liczby zadań (d.liczby, np. ważenie: 3 albo 5) i może być tylko na ekran (d.bezDruku – bez kart pracy).
  T.liczby = function (d) { return (d && d.liczby) || T.LICZBY; };

  function el(tag, at, dz) { return Util.el(tag, at, dz); }
  T.el = el;
  T.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  T.li = function (a, b) { return a + Math.floor(Util.random() * (b - a + 1)); };
  T.los = function (tab) { return tab[Math.floor(Util.random() * tab.length)]; };
  T.wielka = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; };

  T.rejestruj = function (def) {
    T.defs[def.id] = def;
    if (T.lista.indexOf(def.id) < 0) T.lista.push(def.id);
    if (window.Zagadki) Object.keys(def.rodzaje).forEach(function (r) { Zagadki.NAZWY[r] = def.rodzaje[r].nazwa; });
  };
  T.jest = function (id) { return !!(id && T.defs[id]); };
  T.def = function (id) { return T.defs[id]; };

  // ------------------------------------------------------------------ ustawienia i sesja

  T.ustawienia = function (id, u) {
    var d = T.defs[id], w = Util.kopia(d.domyslne);
    if (u) ['rodzaje', 'poziom', 'liczba'].forEach(function (k) { if (u[k] !== undefined && u[k] !== null) w[k] = Util.kopia(u[k]); });
    w.id = id;
    // rodzaj ukryty (d.rodzaje[r].ukryty) nie jest do wyboru – pojawia się tylko, gdy temat sam go wylosuje w d.podzial
    w.rodzaje = (w.rodzaje || []).filter(function (r) { return d.rodzaje[r] && !d.rodzaje[r].ukryty; });
    if (!d.poziomy[w.poziom]) w.poziom = d.domyslne.poziom;
    if (T.liczby(d).indexOf(w.liczba) < 0) w.liczba = d.domyslne.liczba;
    return w;
  };

  T.opisUstawien = function (u) {
    var d = T.defs[u && u.id];
    if (!d) return '';
    u = T.ustawienia(u.id, u);
    return d.nazwa + ': ' + u.rodzaje.map(function (r) { return d.rodzaje[r].nazwa.toLowerCase().replace(/\?$/, ''); }).join(', ') + ' · ' + d.poziomy[u.poziom].nazwa;
  };

  // Lista zadań: równy podział między rodzaje, wymieszane, numeracja.
  T.generuj = function (u) {
    var d = T.defs[u.id];
    u = T.ustawienia(u.id, u);
    var rodzaje = u.rodzaje.length ? u.rodzaje : [Object.keys(d.rodzaje)[0]];
    // temat może sam rozdzielić zadania (d.podzial) i ustawić niektóre rodzaje na końcu (d.naKoniec) – np. zegar: upływ czasu 2 albo 4, na końcu
    var podzial = d.podzial ? d.podzial(u, rodzaje) : Generator.podzial(u.liczba, rodzaje), lista = [], juz = {};
    Object.keys(podzial).forEach(function (r) {   // klucze podziału (temat może dodać rodzaj ukryty)
      for (var i = 0; i < podzial[r]; i++) {
        var t = null;
        for (var proba = 0; proba < 60 && !t; proba++) {
          var x = d.generuj(r, u);
          if (x && !juz[x.klucz]) t = x;
        }
        if (!t) t = d.generuj(r, u);
        juz[t.klucz] = true;
        lista.push(t);
      }
    });
    lista = Util.tasuj(lista);
    if (d.naKoniec) lista = lista.filter(function (t) { return d.naKoniec.indexOf(t.rodzaj) < 0; }).concat(lista.filter(function (t) { return d.naKoniec.indexOf(t.rodzaj) >= 0; }));
    lista.forEach(function (t, i) { T.przygotuj(t, u.id); t.nr = i + 1; });
    return lista;
  };

  // Surowe zadanie z d.generuj → zadanie sesji (pola puste).
  T.przygotuj = function (t, id) {
    t.zagadka = true; t.temat = id; t.typ = id;
    t.pola.forEach(function (p) { p.w = null; p.zle = false; p.dobre = false; p.wyk = []; });
    return t;
  };

  T.nowaSesja = function (imie, ust) {
    var zad = T.generuj(ust.temat).map(function (t) {
      t.wartosc = null; t.proby = 0; t.podpowiedz = false; t.metoda = null; t.rozwiazane = false;
      t.punkty = null; t.doPoprawy = false; t.wykluczone = [];
      return t;
    });
    return {
      id: Util.id(), imie: imie, ustawienia: Util.kopia(ust), temat: ust.temat.id, zadania: zad,
      tekstowe: 0, zagadki: zad.length, czasMs: 0, rozpoczeto: new Date().toISOString(), zapisano: Date.now(), sprawdzen: 0
    };
  };

  // Pole z inną dobrą odpowiedzią (p.alt) – przed sprawdzeniem zamieniamy ją na odp (Session.sprawdz).
  T.normalizuj = function (t) {
    if (!t || !t.pola) return;
    t.pola.forEach(function (p) {
      if (p.alt && p.w !== null && p.w !== p.odp && p.alt.indexOf(p.w) >= 0) p.w = p.odp;
      if (p.dowolna && p.w !== null) p.odp = p.w;   // każda odpowiedź jest dobra (zadanie-żart w ważeniu)
    });
  };

  // Po sprawdzeniu: temat może coś pokazać przy zadaniach rozwiązanych w tym sprawdzeniu (d.poSprawdzeniu(t) → Promise),
  // zanim aplikacja przejdzie dalej (np. do ekranu końca).
  T.poSprawdzeniu = async function (s, wynik) {
    for (var n = 0; n < wynik.dobre.length; n++) {
      var t = s.zadania[wynik.dobre[n]], d = t && t.temat && T.defs[t.temat];
      if (d && d.poSprawdzeniu) await d.poSprawdzeniu(t);
    }
  };

  // ------------------------------------------------------------------ karta w sesji

  // Okienko odpowiedzi (input.odp – obsługuje je app.js: wpisywanie, klawiatura ekranowa, „Dalej”).
  T.pole = function (t, i, j, o) {
    o = o || {};
    var inp = el('input', { class: 'odp tm-pole' + (o.klasa ? ' ' + o.klasa : ''), type: 'text', inputmode: Keypad.trybWpisu ? Keypad.trybWpisu() : 'none',
      maxlength: String(o.dl || 3), autocomplete: 'off', 'aria-label': (o.aria || 'odpowiedź') + ' w zadaniu ' + (i + 1) });
    inp.dataset.nr = i;
    inp.dataset.pole = j;
    if (o.dwie) inp.dataset.dwie = '1';
    var p = t.pola[j];
    if (p && p.w !== null) inp.value = o.dwie ? T.pad(p.w) : p.w;
    return inp;
  };

  // Wybór z opcji (dni tygodnia, miesiące…): przyciski .opcja z data-pole i data-wartosc = numer opcji.
  // Kliknięcie obsługuje app.js (Session.ustawPole), wygląd ustawia T.odswiez. p.odp = numer dobrej opcji.
  // To spany, nie <button> – wydruk (druk.js) usuwa przyciski, a opcje mają zostać na kartce do zakreślenia.
  // Obrazek przy słownej odpowiedzi – dla dzieci, które jeszcze nie czytają. Klucz: tekst opcji małymi literami; wartość: emoji albo '<svg…>'.
  // Tylko tam, gdzie obrazek nie zdradza odpowiedzi (np. nie przy nazwach figur).
  T.IKONY = { 'ciepła': '☀️', 'mrozu': '❄️', 'tak – równe': '👍', 'nie – nierówne': '👎' };

  T.opcje = function (t, i, j, lista, klasa) {
    var box = el('div', { class: 'opcje tm-opcje' + (klasa ? ' ' + klasa : '') });
    lista.forEach(function (o, n) {
      var b = el('span', { class: 'opcja tm-opcja', role: 'button', tabindex: '0', text: String(o) });
      var ik = T.IKONY[String(o).toLowerCase()];
      if (ik) b.insertBefore(el('span', { class: 'tm-ik', 'aria-hidden': 'true', html: ik }), b.firstChild);
      b.dataset.mowa = String(o);
      b.dataset.pole = j;
      b.dataset.wartosc = n;
      box.appendChild(b);
    });
    return box;
  };

  T.karta = function (t, i) {
    var d = T.defs[t.temat];
    var k = el('div', { class: 'zadanie zagadka tm-karta tm-' + t.temat + ' tm-r-' + t.rodzaj });
    k.dataset.nr = i;
    k.appendChild(el('span', { class: 'nr', text: (i + 1) + '.' }));
    // polecenie na kartce może być inne niż na ekranie („Narysuj wskazówki” zamiast „Ustaw wskazówki”)
    var pol = t.polecenieDruk ? el('p', { class: 'tm-polecenie' }, [el('span', { class: 'tm-ekran', text: t.polecenie }), el('span', { class: 'tm-druk', text: t.polecenieDruk })])
      : el('p', { class: 'tm-polecenie', text: t.polecenie });
    var gora = el('div', { class: 'tm-polecenie-wiersz' }, [pol]);
    if (window.Mowa && Mowa.dostepna && t.mowa) gora.appendChild(el('button', { type: 'button', class: 'btn btn-maly btn-czytaj', text: '🔈', title: 'Przeczytaj polecenie na głos', 'aria-label': 'Przeczytaj polecenie' }));
    k.appendChild(gora);
    d.karta(t, i, k);
    k.appendChild(el('button', { type: 'button', class: 'btn-podp', text: '💡 Jak to policzyć?', title: 'Podpowiedź krok po kroku. Zadanie z podpowiedzią daje pół punktu.' }));
    T.odswiez(k, t);
    return k;
  };

  T.odswiez = function (k, t) {
    var d = T.defs[t.temat];
    Array.prototype.forEach.call(k.querySelectorAll('input.tm-pole[data-dwie]'), function (inp) {
      if (inp.value.length === 1 && (t.rozwiazane || t.pola[+inp.dataset.pole].dobre)) inp.value = T.pad(+inp.value);
    });
    Array.prototype.forEach.call(k.querySelectorAll('.tm-opcja'), function (b) {
      var p = t.pola[+b.dataset.pole], v = +b.dataset.wartosc, w = p.dobre ? p.odp : p.w;   // kopia na wydruk ma pola wyczyszczone
      b.classList.toggle('wybrana', w === v);
      b.classList.toggle('tm-zla', !!p.zle && p.w === v);
      b.classList.toggle('tm-zablokowana', !!(t.rozwiazane || p.dobre));
      b.setAttribute('aria-pressed', w === v ? 'true' : 'false');
    });
    if (d && d.odswiez) d.odswiez(k, t);
  };

  // Po zmianie pola interaktywnego (wskazówki, monety): odświeżenie ekranu i zapis.
  T.poZmianie = function () { if (window.App && App.poZmianie) App.poZmianie(); };

  function zadanieZKarty(e) {
    var k = e.target.closest && e.target.closest('.tm-karta');
    if (!k || !window.App || !App.sesja) return null;
    var t = App.sesja.zadania[+k.dataset.nr];
    return t && t.temat ? { k: k, t: t, d: T.defs[t.temat] } : null;
  }

  T.podepnij = function (lista) {
    if (!lista || lista.dataset.tematy) return;
    lista.dataset.tematy = '1';
    lista.addEventListener('click', function (e) {
      var z = zadanieZKarty(e);
      if (z && z.d.klik && !z.t.rozwiazane) z.d.klik(e, z.t, z.k);
    });
    lista.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.matches('.tm-opcja')) { e.preventDefault(); e.target.click(); return; }   // wybór opcji z klawiatury
      if (!e.target.matches('[data-tm-klik]')) return;
      var z = zadanieZKarty(e);
      if (z && z.d.klik && !z.t.rozwiazane) { e.preventDefault(); z.d.klik(e, z.t, z.k); }
    });
    lista.addEventListener('pointerdown', function (e) {
      if (e.isPrimary === false) return;   // drugi palec na ekranie nie zaczyna nowego przeciągania
      var z = zadanieZKarty(e);
      if (z && z.d.wskaznik && !z.t.rozwiazane) z.d.wskaznik(e, z.t, z.k);
    });
  };

  // Przeciąganie po rysunku: słucha tylko tego palca, który je zaczął (drugi palec niczego nie przestawia ani nie kończy).
  T.przeciagaj = function (svg, e, klasa, ruch, koniec) {
    var id = e.pointerId;
    function rusz(ev) { if (ev.pointerId === id) ruch(ev); }
    function pusc(ev) {
      if (ev.pointerId !== id) return;
      svg.removeEventListener('pointermove', rusz);
      svg.removeEventListener('pointerup', pusc);
      svg.removeEventListener('pointercancel', pusc);
      if (klasa) svg.classList.remove(klasa);
      koniec(ev);
    }
    try { svg.setPointerCapture(id); } catch (x) { /* starsza przeglądarka */ }
    if (klasa) svg.classList.add(klasa);
    svg.addEventListener('pointermove', rusz);
    svg.addEventListener('pointerup', pusc);
    svg.addEventListener('pointercancel', pusc);
  };

  // ------------------------------------------------------------------ podpowiedź

  T.podpowiedz = function (s, nr) {
    var t = s.zadania[nr], d = T.defs[t.temat], h = d.podpowiedz(t);
    h.zagadka = true;
    h.temat = t.temat;
    h.rodzaj = t.rodzaj;
    h.odpowiedzi = t.pola.map(function (p) { return p.odp; });
    h.znane = h.znane || [];
    h.metoda.krotko = h.metoda.krotko || d.rodzaje[t.rodzaj].opis;
    return h;
  };

  T.krok = function (tekst, rys, zapis, mowa) { return { tekst: tekst, rys: rys || null, zapis: zapis ? zapis.slice() : [], mowa: mowa }; };

  // ------------------------------------------------------------------ wydruk (druk.js)

  T.instrukcja = function (lista) { var d = T.defs[lista[0].temat]; return d.instrukcja(lista); };
  T.instrukcjaDruk = function (lista) { var d = T.defs[lista[0].temat]; return d.instrukcjaDruk ? d.instrukcjaDruk(lista) : d.instrukcja(lista); };
  T.nazwa = function (t) { return T.defs[t.temat].nazwa; };
  T.odpowiedzTekst = function (t) { return T.defs[t.temat].odpowiedzTekst(t); };
  T.klucz = function (k, t) {
    var d = T.defs[t.temat];
    Array.prototype.forEach.call(k.querySelectorAll('.tm-opcja'), function (b) {
      b.classList.toggle('wybrana', +b.dataset.wartosc === t.pola[+b.dataset.pole].odp);
    });
    if (d.klucz) d.klucz(k, t);
  };

  // ------------------------------------------------------------------ podsumowanie, panel rodzica

  T.podsumowanie = function (wpis, poprzedni) {
    var d = T.defs[wpis.temat], dobrze = [], cwiczyc = [], zad = wpis.zadania || [];
    var czyste = function (z) { return !z.p && !z.h; }, ok = zad.filter(czyste).length;
    if (zad.length && ok === zad.length) dobrze.push('Wszystkie ' + zad.length + ' zadania od razu dobrze! 🌟');
    else if (zad.length && ok / zad.length >= 0.6) dobrze.push(ok + ' z ' + zad.length + ' zadań od razu dobrze.');
    if (zad.length && zad.every(function (z) { return !z.h; })) dobrze.push('Wszystko bez podpowiedzi! 💪');
    var rodzaje = [];
    zad.forEach(function (z) { if (rodzaje.indexOf(z.zg) < 0) rodzaje.push(z.zg); });
    rodzaje.forEach(function (r) {
      var l = zad.filter(function (z) { return z.zg === r; }), n = (d && d.rodzaje[r] ? d.rodzaje[r].nazwa : r).replace(/\?$/, '');
      if (l.length >= 2 && l.every(czyste)) dobrze.push(n + ' – bez pomyłki!');
      else if (l.some(function (z) { return !czyste(z); })) cwiczyc.push(n + ': ' + (d && d.cwiczyc && d.cwiczyc[r] ? d.cwiczyc[r] : 'poćwicz jeszcze.'));
    });
    if (poprzedni) {
      var roznica = Postepy.procentRankingu(wpis) - Postepy.procentRankingu(poprzedni);
      var podobne = poprzedni.poziom === wpis.poziom;   // trudniejszy poziom to nie to samo – bez porównywania
      if (roznica >= 5 && podobne) dobrze.push(Postepy.lepiej(poprzedni, wpis));
      if (podobne && poprzedni.max === wpis.max && wpis.czasMs < poprzedni.czasMs * 0.9) dobrze.push('Szybciej niż ostatnio! ⏱️');
    }
    if (!dobrze.length) dobrze.push('Wszystkie zadania zrobione – to już sukces! 🙂');
    return { dobrze: dobrze, cwiczyc: cwiczyc };
  };

  T.opisWpisu = function (h) { var d = T.defs[h.temat]; return (d ? d.ikona + ' ' : '') + h.max + ' ' + (d ? d.krotko : h.temat); };

  // ------------------------------------------------------------------ formularz

  // Karta tematu w formularzu (#form-ustawienia): rodzaje (checkboxy), poziom (kafle), liczba zadań.
  T.zbudujFormularz = function (form) {
    if (!form || form.dataset.tematy) return;
    form.dataset.tematy = '1';
    // karta tematu przed kartą „Wyzwania / Zegar” (pokaż zegar = stoper), żeby numeracja 1–3, potem 4 szła po kolei
    var przed = form.querySelector('.karta.dwie-kolumny') || form.querySelector('#ostrzezenie-pula');
    T.lista.forEach(function (id) {
      var d = T.defs[id];
      var k = el('div', { class: 'karta karta-temat' });
      k.dataset.temat = id;
      k.appendChild(el('h2', { text: '1. ' + d.pytanieRodzaje }));
      k.appendChild(el('div', { class: 'tm-wybor-rodzaje' }, Object.keys(d.rodzaje).filter(function (r) { return !d.rodzaje[r].ukryty; }).map(function (r) {
        return el('label', { class: 'wybor duzy tm-rodzaj' }, [el('input', { type: 'checkbox', name: 'tm-' + id + '-rodzaj', value: r }),
          el('span', {}, [el('b', { text: d.rodzaje[r].ikona + ' ' + d.rodzaje[r].nazwa }), el('small', { text: d.rodzaje[r].opisFormularz || d.rodzaje[r].opis })])]);
      })));
      k.appendChild(el('h2', { text: '2. ' + d.pytaniePoziom }));
      k.appendChild(el('div', { class: 'poziomy tm-poziomy' }, Object.keys(d.poziomy).map(function (n) {
        return el('label', { class: 'kafel' }, [el('input', { type: 'radio', name: 'tm-' + id + '-poziom', value: n }),
          el('span', {}, [el('b', { text: d.poziomy[n].nazwa }), document.createTextNode(' ' + d.poziomy[n].opis)])]);
      })));
      k.appendChild(el('h2', { text: '3. Ile zadań?' }));
      k.appendChild(el('div', { class: 'poziomy' }, T.liczby(d).map(function (n, j) {
        return el('label', { class: 'kafel' }, [el('input', { type: 'radio', name: 'tm-' + id + '-liczba', value: String(n) }),
          el('span', {}, [el('b', { text: String(n) }), document.createTextNode(' ' + ['krótko', 'w sam raz', 'dla wytrwałych 💪'][j])])]);
      })));
      k.appendChild(el('p', { class: 'blad', 'data-blad': 'temat-' + id, hidden: '' }));
      k.appendChild(el('p', { class: 'drobny', text: d.drobny }));
      if (!d.bezDruku) {
        var bd = el('button', { type: 'button', class: 'btn btn-maly tm-btn-druk', text: '🖨 Karta pracy z takimi zadaniami (z kluczem)' });
        bd.addEventListener('click', function () { T.drukujZFormularza(form, id); });
        k.appendChild(bd);
      }
      form.insertBefore(k, przed);
    });
  };

  T.wypelnijFormularz = function (form, id, zapisane) {
    var u = T.ustawienia(id, zapisane);
    var q = function (s) { return Array.prototype.slice.call(form.querySelectorAll(s)); };
    q('input[name="tm-' + id + '-rodzaj"]').forEach(function (c) { c.checked = u.rodzaje.indexOf(c.value) >= 0; });
    q('input[name="tm-' + id + '-poziom"]').forEach(function (r) { r.checked = +r.value === u.poziom; });
    q('input[name="tm-' + id + '-liczba"]').forEach(function (r) { r.checked = +r.value === u.liczba; });
  };

  T.czytajFormularz = function (form, id) {
    var q = function (s) { return Array.prototype.slice.call(form.querySelectorAll(s)); };
    var zazn = function (n) { var e = form.querySelector('input[name="' + n + '"]:checked'); return e ? +e.value : null; };
    return {
      id: id,
      rodzaje: q('input[name="tm-' + id + '-rodzaj"]:checked').map(function (c) { return c.value; }),
      poziom: zazn('tm-' + id + '-poziom') || T.defs[id].domyslne.poziom,
      liczba: zazn('tm-' + id + '-liczba') || T.defs[id].domyslne.liczba
    };
  };

  T.bledy = function (u) {
    var b = {};
    if (!u.rodzaje.length) b['temat-' + u.id] = 'Zaznacz co najmniej jeden rodzaj zadań.';
    return b;
  };

  // Ustawienia sesji z formularza tematu (reszta pól jak w liczeniu pisemnym – historia i filtry działają bez zmian).
  T.ustawieniaSesji = function (temat, zegarStoper) {
    return { dzialania: [], dodawanie: { zakres: 20, przekroczenie: false }, odejmowanie: { zakres: 20, przekroczenie: false },
      mnozenie: { kolumny: [2] }, dzielenie: { dzielniki: [2] }, poziom: temat.poziom, liczba: temat.liczba, zagadki: 'brak',
      zegar: !!zegarStoper, temat: Util.kopia(temat) };
  };

  // Karta pracy prosto z formularza tematu (jak „🖨 Karta pracy dla nauczyciela”, tylko z zadaniami tematu).
  T.drukujZFormularza = function (form, id) {
    if (T.defs[id].bezDruku) return;
    var u = T.czytajFormularz(form, id);
    if (!u.rodzaje.length || !window.App || !App.pokazWydruk) return;
    var ust = T.ustawieniaSesji(u, false), d = T.defs[id];
    var opcje = { klucz: true, tytul: d.ikona + ' ' + d.nazwa, tekstowe: true, zagadki: true, wersje: 1, numer: null };
    App.druk = { arkusze: Druk.przygotuj(ust, opcje), opcje: opcje, ust: ust, powrot: 'formularz' };
    App.pokazWydruk();
  };

  // ------------------------------------------------------------------ ekran startowy

  // Przyciski tematów na ekranie startowym – w działach, zaraz po „+ − × :” (przed „Liczymy pisemnie”).
  T.zbudujPrzyciski = function () {
    var kont = document.querySelector('#ekran-start .dzialy') || document.querySelector('#ekran-start .przyciski-dol');
    if (!kont || kont.querySelector('.btn-temat')) return;
    var przed = kont.querySelector('#btn-pisemne') || kont.firstElementChild;
    T.lista.forEach(function (id) {
      var d = T.defs[id];
      var b = el('button', { type: 'button', class: 'btn btn-temat', id: 'btn-temat-' + id, text: d.ikona + ' ' + d.nazwa });
      b.addEventListener('click', function () { T.wybierzDziecko(id); });
      kont.insertBefore(b, przed);
    });
  };

  T.wybierzDziecko = async function (id) {
    // ekran startowy: imię jest już zaznaczone nad działami (bez okna „kto liczy?”)
    if (window.App && App.uruchomDzial) { App.uruchomDzial(id); return; }
    if (!window.App || !App.dialog || !App.wybierzDziecko) return;
    var d = T.defs[id], dzieci = Zapis.dzieci();
    if (!dzieci.length) {
      await App.dialog('Najpierw wpisz imię na ekranie startowym – potem wybierz ' + d.nazwa.toLowerCase() + '.', [{ tekst: 'Dobrze', wartosc: null, glowny: true }]);
      var p = document.getElementById('nowe-imie'); if (p) p.focus();
      return;
    }
    var imie = await App.dialog(d.ikona + ' ' + d.nazwa + ' – kto liczy?', dzieci.map(function (x, i) { return { tekst: x.imie, wartosc: x.imie, glowny: i === 0 }; }).concat([{ tekst: 'Anuluj', wartosc: null }]));
    if (imie) App.wybierzDziecko(imie, id);
  };

  // ------------------------------------------------------------------ rysunek do podpowiedzi: oś (czasu albo pieniędzy)

  // s = { punkty: [{ v, et, kolor? }], skoki: [{ od, do, et }] } – „pusta oś”: kolejne punkty w równych odstępach
  // (krótki skok 20 gr jest tak samo czytelny jak długi 3 zł), wartości tylko porządkują punkty.
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-os', function (s) {
    var R = PodpRysuj.pom, tekst = R.tekst, KOL = R.KOL, y = 150, out = [], wart = [];
    (s.punkty || []).forEach(function (p) { if (wart.indexOf(p.v) < 0) wart.push(p.v); });
    (s.skoki || []).forEach(function (k) { [k.od, k.do].forEach(function (v) { if (wart.indexOf(v) < 0) wart.push(v); }); });
    wart.sort(function (a, b) { return a - b; });
    var krokX = 190, W = Math.max(480, (Math.max(1, wart.length - 1)) * krokX + 120), x0 = (W - (wart.length - 1) * krokX) / 2, x1 = W - x0;
    var X = function (v) { return x0 + wart.indexOf(v) * krokX; };
    out.push('<line x1="' + (x0 - 16) + '" y1="' + y + '" x2="' + (x1 + 16) + '" y2="' + y + '" stroke="' + R.TUSZ + '" stroke-width="3"/>');
    out.push(R.grot(x1 + 24, y, 0, R.TUSZ));
    if (!wart.length) return { svg: out.join(''), w: W, h: y + 52 };
    (s.punkty || []).forEach(function (p) {
      var x = X(p.v);
      out.push('<line x1="' + R.n1(x) + '" y1="' + (y - 10) + '" x2="' + R.n1(x) + '" y2="' + (y + 10) + '" stroke="' + R.TUSZ + '" stroke-width="3"/>');
      out.push(tekst(x, y + 38, p.et, { size: 25, waga: 700, fill: p.kolor || R.TUSZ }));
    });
    var kolory = [KOL.a, KOL.b, KOL.c, KOL.d];
    (s.skoki || []).forEach(function (k, i) {
      var xa = X(k.od), xb = X(k.do), xm = (xa + xb) / 2, hh = Math.min(70, Math.max(40, Math.abs(xb - xa) * 0.3)), kol = kolory[i % kolory.length];
      out.push('<path d="M' + R.n1(xa) + ' ' + (y - 6) + ' Q' + R.n1(xm) + ' ' + R.n1(y - 6 - hh * 2) + ' ' + R.n1(xb) + ' ' + (y - 6) + '" fill="none" stroke="' + kol + '" stroke-width="4"/>');
      out.push(R.grot(xb, y - 6, xb < xa ? Math.PI - 1.25 : 1.25, kol));
      if (k.et === '?') out.push(R.pytajnik(xm, y - hh - 30, 17));
      else out.push(tekst(xm, y - hh - 16, k.et, { size: 25, waga: 700, fill: kol }));
    });
    return { svg: out.join(''), w: W, h: y + 52 };
  });

  // Kolejność działów na ekranie startowym wg podstawy programowej (prośba rodzica 14.12.2026):
  // „+ − × :” zawsze pierwsze, potem klasa 1, 2, 3; na końcu działy dla wszystkich klas (wyzwania, lekcje, galeria).
  // Kafelki spoza listy zostają na końcu w swojej kolejności.
  T.KOLEJNOSC_DZIALOW = [
    'btn-zadania',
    // klasa 1
    'btn-temat-liczenie', 'btn-temat-liczby', 'btn-temat-wzory', 'btn-temat-geometria', 'btn-przestrzen', 'btn-temat-miary', 'btn-temat-wazenie', 'btn-temat-pieniadze', 'btn-temat-kalendarz', 'btn-temat-zegar',
    // klasa 2
    'btn-mistrz', 'btn-temat-dwakroki', 'btn-temat-ulamki', 'btn-temat-termometr',
    // klasa 3
    'btn-temat-tysiac', 'btn-temat-kolejnosc', 'btn-temat-dwucyfrowe', 'btn-temat-reszta', 'btn-temat-wykresy', 'btn-pisemne',
    // wszystkie klasy
    'btn-duza', 'btn-lekcje', 'btn-galeria'
  ];
  T.ulozDzialy = function (kont) {
    kont = kont || document.querySelector('#ekran-start .dzialy');
    if (!kont) return;
    var poz = function (b) { var i = T.KOLEJNOSC_DZIALOW.indexOf(b.id); return i < 0 ? 1e6 : i; };
    var dzieci = Array.prototype.slice.call(kont.children);
    dzieci.map(function (b, i) { return { b: b, k: poz(b), i: i }; })
      .sort(function (x, y) { return x.k - y.k || x.i - y.i; })
      .forEach(function (x) { kont.appendChild(x.b); });
  };

  // ------------------------------------------------------------------ start

  function start() {
    T.zbudujPrzyciski();
    setTimeout(function () { T.ulozDzialy(); }, 0);   // po wszystkich DOMContentLoaded (Mistrz tabliczki dokłada kafelek później)
    T.zbudujFormularz(document.getElementById('form-ustawienia'));
    T.podepnij(document.getElementById('lista-zadan'));
  }
  T.start = start;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);

  window.Tematy = T;
})();
