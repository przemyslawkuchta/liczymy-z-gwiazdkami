/* rozgrzewka.js – ☀️ codzienna rozgrzewka (prośba rodzica 15.12.2026): jeden przycisk na ekranie startowym i 7 krótkich zadań
   z różnych działów, bez ustawiania czegokolwiek. Skład sesji:
     3 zadania liczbowe – najpierw słabe punkty dziecka (weak.js), potem działanie z mapy Mistrza tabliczki (słabe albo dawno niećwiczone),
                          reszta ze zwykłych ustawień „+ − × :”,
     3 zadania z działów (tematy.js) – najpierw rodzaje, w których były ostatnio błędy, potem działy dawno niećwiczone,
     1 zadanie z treścią (w klasie 1 zamiast niego czwarte zadanie z działów – nie każdy pierwszoklasista już czyta; tak samo,
                          gdy klasa nie jest wybrana, a dziecko nie robiło jeszcze żadnego zadania z treścią).
   Tylko działy, które dziecko widzi (klasa i wybór rodzica, klasy.js), na poziomie dziecka. Każde zadanie z działu niesie swoje
   ustawienia (t.ustTematu), żeby „podobne zadanie” po pokazaniu rozwiązania było z tego samego działu i poziomu.
   Sesja ma znacznik s.rozgrzewka, wpis w historii – rozgrzewka: true. Bez tablicy wyników i bez zegara. */
(function () {
  'use strict';

  var R = {}, el = Util.el;

  R.LICZBOWE = 3;
  R.RAZEM = 7;
  // ważenie jest animowane i zajmuje całą szerokość, dwa kroki to długie zadania z treścią
  R.BEZ_DZIALOW = ['wazenie', 'dwakroki'];
  R.DOMYSLNE = { dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 20, przekroczenie: true }, odejmowanie: { zakres: 20, przekroczenie: false },
    mnozenie: { kolumny: [2, 3, 4, 5] }, dzielenie: { dzielniki: [2, 3, 4, 5] }, poziom: 2 };

  function historia(imie) { return window.Zapis && Zapis.dane ? Zapis.dane.historia.filter(function (h) { return h.imie === imie; }) : []; }
  function czyste(z) { return !z.p && !z.h; }

  // ------------------------------------------------------------------ dobór zadań liczbowych

  // Zwykłe ustawienia „+ − × :” dziecka (tylko to, co potrzebne generatorom).
  R.ustawieniaLiczenia = function (d) {
    var z = (d && d.ustawienia) || (window.Klasy && Klasy.dzialania(d)) || {}, u = {};
    Object.keys(R.DOMYSLNE).forEach(function (k) { u[k] = Util.kopia(z[k] || R.DOMYSLNE[k]); });
    if (!u.dzialania.length) u.dzialania = R.DOMYSLNE.dzialania.slice();
    u.liczba = 10; u.zagadki = 'brak'; u.zegar = false;
    return u;
  };

  // „0 : 6” czy „1 × 3” niczego nie rozgrzewa – bierzemy je tylko, gdy nie ma innych.
  function banalne(t) { return (t.typ === 'mnozenie' && Math.min(t.a, t.b) < 2) || (t.typ === 'dzielenie' && (t.b < 2 || t.a <= t.b)); }

  // Jedno zadanie liczbowe: z danym słabym punktem (klucz z weak.js) albo – bez klucza – z danego działania.
  // naPoziomie – tylko w obecnych ustawieniach (klasa 1), bez poszerzania zakresu pod słaby punkt.
  function liczbowe(u, op, klucz, juz, naPoziomie) {
    var proby = [u];
    if (klucz) {
      op = Slabe.dzialanie(klucz);
      var x = Util.kopia(u), m = klucz.match(/(\d+)\D(\d+)$/);
      if (op === 'mnozenie') x.mnozenie = { kolumny: [+m[1], +m[2]] };
      else if (op === 'dzielenie') x.dzielenie = { dzielniki: [+m[2]] };
      // „do 10” i „przez 10” w zakresie do 100 wypadają rzadko – losujemy je z małego zakresu
      else if (/10$/.test(klucz)) x[op].zakres = Math.min(x[op].zakres, /do10$/.test(klucz) ? 10 : 20);
      proby = [x];
      if (!naPoziomie && (op === 'dodawanie' || op === 'odejmowanie')) {
        proby.push(Util.kopia(x)); proby[1][op].przekroczenie = true;
        proby.push(Util.kopia(proby[1])); proby[2][op].zakres = 100;
      }
    }
    for (var p = 0; p < proby.length; p++) {
      var ust = Util.kopia(proby[p]);
      ust.dzialania = [op];
      for (var i = 0; i < (klucz ? 40 : 12); i++) {
        var t = Generator.generuj(ust).filter(function (z) { return !juz[z.klucz] && (klucz ? Slabe.pasuje(klucz, z) : i > 8 || !banalne(z)); })[0];
        if (t) { juz[t.klucz] = true; return t; }
      }
    }
    return null;
  }

  // Działanie z mapy Mistrza tabliczki: tylko już ćwiczone; słabe i dawno niewidziane częściej.
  R.faktMistrza = function (imie, d) {
    if (!window.Mistrz || !(window.Klasy && Klasy.widoczny('btn-mistrz', d))) return null;
    var f = Mistrz.fakty(imie), k = Object.keys(f).filter(function (x) { return f[x] && f[x].n && Math.min.apply(null, Mistrz.czynniki(x)) > 1; });
    if (k.length < 3) return null;
    var wagi = k.map(function (x) { return Mistrz.waga(f[x], x); }), r = Util.random() * wagi.reduce(function (a, b) { return a + b; }, 0), i = 0;
    while (i < k.length - 1 && r >= wagi[i]) { r -= wagi[i]; i++; }
    var c = Mistrz.czynniki(k[i]);
    return 'x:' + Math.min(c[0], c[1]) + '×' + Math.max(c[0], c[1]);
  };

  R.zadaniaLiczbowe = function (imie, d, u, ile) {
    var juz = {}, lista = [], t, klasa = window.Klasy ? Klasy.klasa(d) : 0, k1 = klasa === 1;
    // Po zmianie klasy na niższą na liście zostaje np. 7 × 8. Klasa 1: tylko działania, które dziecko teraz ćwiczy;
    // klasa 2: mnożenie i dzielenie tylko z tabliczek w jego ustawieniach.
    var znane = function (klucz) {
      var op = Slabe.dzialanie(klucz), m = klucz.match(/(\d+)\D(\d+)$/);
      if (k1) return u.dzialania.indexOf(op) >= 0;
      if (klasa !== 2) return true;
      if (op === 'mnozenie') return u.mnozenie.kolumny.indexOf(+m[1]) >= 0 || u.mnozenie.kolumny.indexOf(+m[2]) >= 0;
      return op !== 'dzielenie' || u.dzielenie.dzielniki.indexOf(+m[2]) >= 0;
    };
    var slabe = Slabe.lista(imie).filter(function (p) { return znane(p.klucz); });
    // do dwóch: najpierw z pięciu najtrudniejszych; punkt, którego nie da się ułożyć w obecnym zakresie, ustępuje następnemu
    Util.tasuj(slabe.slice(0, 5)).concat(slabe.slice(5)).forEach(function (p) {
      t = lista.length < 2 && liczbowe(u, null, p.klucz, juz, k1);
      if (t) { t.slaby = p.klucz; lista.push(t); }
    });
    if (!lista.some(function (z) { return z.typ === 'mnozenie'; })) {
      var k = R.faktMistrza(imie, d);
      // dziecko, które samo gra w Mistrza, wybiera tabliczki samo – wtedy bez ograniczeń
      t = k && (znane(k) || (!k1 && d.mistrz && d.mistrz.od)) && liczbowe(u, null, k, juz);
      if (t) lista.push(t);
    }
    // reszta: po kolei różne działania (najpierw te, których jeszcze nie ma)
    var ma = function (op) { return lista.filter(function (z) { return z.typ === op; }).length; };
    for (var i = 0; lista.length < ile && i < 20; i++) {
      var op = Util.tasuj(u.dzialania.slice()).sort(function (a, b) { return ma(a) - ma(b); })[0];
      t = liczbowe(u, op, null, juz);
      if (t) lista.push(t);
    }
    return lista.slice(0, ile);
  };

  // ------------------------------------------------------------------ dobór zadań z działów

  // Co dziecko ostatnio robiło w działach: { bledy: { 'zegar|zeg-odczyt': waga }, kiedy: { zegar: czas }, wczoraj: { zegar: 1 } }.
  // Sama podpowiedź dodaje 0,3. Każdy błąd dodaje 1 (najwyżej do 3 – jedna gorsza sesja nie zajmie rozgrzewki na miesiąc), każde czyste rozwiązanie zdejmuje pół,
  // a starsze sesje ważą coraz mniej. Błędy z ostatnich 40 sesji, data ostatnich ćwiczeń – z całej historii.
  R.slad = function (hist) {
    var w = { bledy: {}, kiedy: {}, ostatnia: {} };
    hist.forEach(function (h, nr) {
      var swieza = nr >= hist.length - 40;
      Object.keys(w.bledy).forEach(function (k) { w.bledy[k] *= 0.93; });
      if (h.rozgrzewka) w.ostatnia = {};
      (h.zadania || []).forEach(function (z) {
        if (!z.zg || !window.Tematy || !Tematy.jest(z.typ)) return;
        var k = z.typ + '|' + z.zg;
        if (swieza) w.bledy[k] = Math.min(3, Math.max(0, (w.bledy[k] || 0) + (czyste(z) ? -0.5 : z.p > 0 ? 1 : 0.3)));
        w.kiedy[z.typ] = Date.parse(h.data) || 0;
        if (h.rozgrzewka) w.ostatnia[z.typ] = 1;
      });
    });
    return w;
  };

  // Działy do wyboru: widoczne dla dziecka. Bez podanej klasy – tylko te od klasy 1 i te, które dziecko już ćwiczyło.
  R.dzialy = function (d, slad) {
    if (!window.Tematy || !window.Klasy) return [];
    var k = Klasy.klasa(d);
    return Tematy.lista.filter(function (id) {
      var b = 'btn-temat-' + id;
      if (R.BEZ_DZIALOW.indexOf(id) >= 0 || !Klasy.widoczny(b, d)) return false;
      return k || slad.kiedy[id] || (Klasy.od(b) === 1 && id !== 'liczenie');
    });
  };

  // Poziom, na którym dziecko ćwiczy ten dział, i rodzaje znane w jego klasie (oraz te, które samo wybrało).
  R.ustawieniaDzialu = function (d, id) {
    var zapis = d && d.ustawienia && d.ustawienia.tematy && d.ustawienia.tematy[id], kl = window.Klasy && Klasy.temat(d, id);
    var u = Tematy.ustawienia(id, zapis || kl || { poziom: 1 });
    if (zapis && kl) kl.rodzaje.forEach(function (r) { if (u.rodzaje.indexOf(r) < 0) u.rodzaje.push(r); });
    var def = Tematy.def(id);
    u.rodzaje = u.rodzaje.filter(function (r) { return def.rodzaje[r] && !def.rodzaje[r].ukryty; });
    if (!u.rodzaje.length) u.rodzaje = def.domyslne.rodzaje.slice();
    return u;
  };

  R.wybierzDzialy = function (d, slad, ile, teraz) {
    var kand = R.dzialy(d, slad), wybrane = [], wzial = {};
    teraz = teraz || Date.now();
    // najwyżej połowa z ostatnich błędów – reszta to powtórka tego, czego dawno nie było
    Object.keys(slad.bledy).map(function (k) { return { id: k.split('|')[0], r: k.split('|')[1], w: slad.bledy[k] * (0.7 + 0.6 * Util.random()) }; })
      .filter(function (x) { return slad.bledy[x.id + '|' + x.r] >= 0.5 && kand.indexOf(x.id) >= 0 && R.ustawieniaDzialu(d, x.id).rodzaje.indexOf(x.r) >= 0; })
      .sort(function (a, b) { return b.w - a.w; })
      .forEach(function (x) { if (!wzial[x.id] && wybrane.length < Math.ceil(ile / 2)) { wzial[x.id] = 1; wybrane.push({ id: x.id, rodzaj: x.r, blad: true }); } });
    kand.filter(function (id) { return !wzial[id]; }).map(function (id) {
      var dni = slad.kiedy[id] ? Math.min(30, Math.max(0, (teraz - slad.kiedy[id]) / 864e5)) + 1 : 8;   // nieznany dział – jak po tygodniu przerwy
      return { id: id, w: dni * (slad.ostatnia[id] ? 0.2 : 1) * (0.4 + Util.random()) };
    }).sort(function (a, b) { return b.w - a.w; }).forEach(function (x) { if (wybrane.length < ile) wybrane.push({ id: x.id }); });
    return wybrane;
  };

  R.zadaniaDzialow = function (d, hist, ile) {
    var lista = [];
    R.wybierzDzialy(d, R.slad(hist), ile).forEach(function (w) {
      var u = R.ustawieniaDzialu(d, w.id), r = w.rodzaj || u.rodzaje[Util.losujInt(0, u.rodzaje.length - 1)], t = null;
      for (var i = 0; i < 20 && !t; i++) t = Tematy.def(w.id).generuj(r, u);
      if (!t) return;
      Tematy.przygotuj(t, w.id);
      t.ustTematu = { id: w.id, rodzaje: [r], poziom: u.poziom, liczba: u.liczba };
      lista.push(t);
    });
    return Util.tasuj(lista);
  };

  // ------------------------------------------------------------------ sesja

  R.nowaSesja = function (imie) {
    var d = window.Zapis && Zapis.dziecko(imie), hist = historia(imie), u = R.ustawieniaLiczenia(d);
    var k = window.Klasy ? Klasy.klasa(d) : 0, czyta = k ? k > 1 : hist.some(function (h) { return (h.zadania || []).some(function (z) { return z.tx; }); });
    var tekst = czyta && window.Tekstowe && window.SZABLONY_TEKSTOWE ? Tekstowe.generuj(u, 1).slice(0, 1) : [];
    var dzialy = R.zadaniaDzialow(d, hist, R.RAZEM - R.LICZBOWE - tekst.length);
    var licz = R.zadaniaLiczbowe(imie, d, u, R.RAZEM - tekst.length - dzialy.length);   // brakuje działów – więcej liczenia
    var zad = licz.concat(dzialy, tekst);
    zad.forEach(function (t, i) {
      t.nr = i + 1;
      t.wartosc = null; t.proby = 0; t.podpowiedz = false; t.liczydlo = false; t.metoda = null; t.rozwiazane = false;
      t.punkty = null; t.doPoprawy = false; t.wykluczone = [];
    });
    return {
      id: Util.id(), imie: imie, ustawienia: u, rozgrzewka: true, zadania: zad, tekstowe: tekst.length, zagadki: dzialy.length,
      czasMs: 0, rozpoczeto: new Date().toISOString(), zapisano: Date.now(), sprawdzen: 0
    };
  };

  // Blok jednego działu na ekranie zadań: nazwa działu i ogólne polecenie zwinięte do „Jak to zrobić?” (karta ma swoje pytanie); App dokłada kartę.
  // Klasy jak na zwykłej liście działu – te same style kart.
  R.blok = function (t, instrukcja) {
    var d = Tematy.def(t.temat), p = t.ustTematu ? t.ustTematu.poziom : 1;
    if (instrukcja && instrukcja.querySelector('.btn-instrukcja')) instrukcja.classList.add('zwinieta');
    return el('div', { class: 'lista-zadan rozg-blok poziom-' + p + ' lista-temat lista-temat-' + t.temat }, [
      el('div', { class: 'rozg-gora' }, [el('h3', { class: 'rozg-dzial', text: d.ikona + ' ' + d.nazwa }), instrukcja])
    ]);
  };

  R.zrobioneDzis = function (imie) {
    var dzis = Postepy.dzienLokalny(new Date().toISOString());
    return historia(imie).filter(function (h) { return h.rozgrzewka && Postepy.dzienLokalny(h.data) === dzis; }).length;
  };

  // ------------------------------------------------------------------ podsumowanie

  R.podsumowanie = function (wpis, zmiany) {
    var zad = wpis.zadania || [], dobrze = [], cwiczyc = [], ok = zad.filter(czyste).length, n = zad.length, liczenie = [], bylo = {};
    if (n && ok === n) dobrze.push('Cała rozgrzewka od razu dobrze! 🌟');
    else if (ok) dobrze.push('Od razu dobrze: ' + ok + ' z ' + n + '.');
    if (n && zad.every(function (z) { return !z.h; })) dobrze.push('Wszystko bez podpowiedzi! 💪');
    var opis = function (l) { return (l || []).map(Slabe.opis).join('; '); };
    if (zmiany && zmiany.opanowane && zmiany.opanowane.length) dobrze.push('Opanowane: ' + opis(zmiany.opanowane) + ' – już nie jest trudne! 🎉');
    if (zmiany && zmiany.postep && zmiany.postep.length) dobrze.push('Coraz lepiej: ' + opis(zmiany.postep) + '.');
    zad.filter(function (z) { return !czyste(z); }).forEach(function (z) {
      var d = z.zg && window.Tematy && Tematy.def(z.typ);
      if (d) {
        if (bylo[z.zg]) return;
        bylo[z.zg] = 1;
        cwiczyc.push(d.ikona + ' ' + d.nazwa + ': ' + (d.cwiczyc && d.cwiczyc[z.zg] ? d.cwiczyc[z.zg] : 'poćwicz jeszcze.'));
      } else if (z.tx) cwiczyc.push('📖 Zadanie z treścią: przeczytaj powoli pytanie i pomyśl, jakie to działanie.');
      else liczenie.push(z.a + ' ' + Generator.ZNAK[z.typ] + ' ' + z.b);
    });
    if (liczenie.length) cwiczyc.unshift('Liczenie: ' + liczenie.join(', ') + '.');
    if (!dobrze.length) dobrze.push('Rozgrzewka zrobiona – to już sukces! 🙂');
    return { dobrze: dobrze, cwiczyc: cwiczyc };
  };

  // ------------------------------------------------------------------ ekran startowy

  R.odswiezStart = function (imie) {
    var box = document.getElementById('rozgrzewka-box');
    if (!box) return;
    var zrobiona = !!(imie && R.zrobioneDzis(imie));
    box.innerHTML = '';
    box.appendChild(el('button', { type: 'button', id: 'btn-rozgrzewka', class: 'btn rozg-btn' + (zrobiona ? ' rozg-zrobiona' : ''), onclick: function () { App.uruchomDzial('rozgrzewka'); } }, [
      el('span', { class: 'rozg-ikona', 'aria-hidden': 'true', text: zrobiona ? '✅' : '☀️' }),
      el('span', { class: 'rozg-tekst' }, [
        el('b', { text: zrobiona ? 'Rozgrzewka na dziś zrobiona!' : 'Codzienna rozgrzewka' }),
        el('small', { text: zrobiona ? 'Masz ochotę na jeszcze jedną?' : R.RAZEM + ' krótkich zadań z różnych działów' })
      ])
    ]));
    if (imie && window.Odznaki) box.appendChild(Odznaki.paski(imie));
  };

  window.Rozgrzewka = R;
})();
