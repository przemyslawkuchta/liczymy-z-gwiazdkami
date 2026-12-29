/* klasy.js – klasa dziecka (1, 2, 3) i działy, które widzi (28.12.2026).

   Profil dziecka: klasa = 1 | 2 | 3 | 0 (wszystkie działy) | brak (jeszcze nie wybrano – też wszystko widać),
     dzialy = { 'btn-…': true | false } – odstępstwa od klasy ustawione przez rodzica w Panelu rodzica,
     czytaj = true | false | brak (domyślnie: klasa 1 – tak, starsze – nie) – „Czytaj mi”.
   Podstawa programowa nie dzieli wymagań na klasy (mówi, co dziecko umie po klasie 3), więc podział jest według tego,
   kiedy zwykle pojawia się to w szkole. Klasa niczego nie blokuje na stałe – rodzic włączy każdy dział.

   K.POZIOMY: kafelek → { klasa: sugerowany poziom }. Najmniejsza klasa = tu dział się zaczyna.
   Poziom jest tylko podpowiedzią w formularzu, gdy dziecko jeszcze nie ćwiczyło tego działu. */
(function () {
  'use strict';

  var K = {}, el = Util.el;

  K.POZIOMY = {
    'btn-temat-liczenie': { 1: 2 },
    'btn-temat-liczby': { 1: 1, 2: 2, 3: 3 },
    'btn-temat-wzory': { 1: 1, 2: 2, 3: 3 },
    'btn-temat-geometria': { 1: 1, 2: 2, 3: 3 },
    'btn-przestrzen': { 1: 1, 2: 2, 3: 3 },
    'btn-temat-miary': { 1: 1, 2: 2, 3: 3 },
    'btn-temat-wazenie': { 1: 1, 2: 2, 3: 2 },
    'btn-temat-pieniadze': { 1: 1, 2: 2, 3: 3 },
    'btn-temat-kalendarz': { 1: 1, 2: 2, 3: 3 },
    'btn-temat-zegar': { 1: 1, 2: 3, 3: 4 },
    'btn-mistrz': { 2: 1, 3: 1 },
    'btn-temat-dwakroki': { 2: 1, 3: 2 },
    'btn-temat-ulamki': { 2: 1, 3: 2 },
    'btn-temat-termometr': { 2: 1, 3: 2 },
    'btn-temat-tysiac': { 3: 2 },
    'btn-temat-kolejnosc': { 3: 1 },
    'btn-temat-dwucyfrowe': { 3: 1 },
    'btn-temat-reszta': { 3: 1 },
    'btn-temat-wykresy': { 3: 1 },
    'btn-pisemne': { 3: 1 }
  };
  // rodzaje zadań, których dziecko w tej klasie jeszcze nie zna (nie są zaznaczone na początku; można je zaznaczyć)
  K.BEZ_RODZAJOW = { 1: { kalendarz: ['kal-kartka'], miary: ['miary-waga'], pieniadze: ['pien-reszta'], geometria: ['g-symetria'] },
    2: { termometr: ['tr-zero'] } };

  // „+ − × :” – ustawienia na początek
  K.DZIALANIA = {
    1: { dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 10, przekroczenie: false }, odejmowanie: { zakres: 10, przekroczenie: false },
      mnozenie: { kolumny: [2, 3, 4, 5] }, dzielenie: { dzielniki: [2, 3, 4, 5] }, poziom: 1, liczba: 10, zagadki: 'brak', zegar: false },
    2: { dzialania: ['dodawanie', 'odejmowanie'], dodawanie: { zakres: 50, przekroczenie: true }, odejmowanie: { zakres: 50, przekroczenie: true },
      mnozenie: { kolumny: [2, 3, 4, 5] }, dzielenie: { dzielniki: [2, 3, 4, 5] }, poziom: 2, liczba: 10, zagadki: 'brak', zegar: false },
    3: { dzialania: ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'], dodawanie: { zakres: 100, przekroczenie: true }, odejmowanie: { zakres: 100, przekroczenie: true },
      mnozenie: { kolumny: [2, 3, 4, 5, 6, 7, 8, 9] }, dzielenie: { dzielniki: [2, 3, 4, 5, 6, 7, 8, 9] }, poziom: 2, liczba: 20, zagadki: 'brak', zegar: false }
  };

  function klasa(d) { return d && K.DZIALANIA[d.klasa] ? d.klasa : 0; }
  K.klasa = klasa;
  // Klasa, w której dział się zaczyna (0 – dla wszystkich klas: „+ − × :”, Wyzwania, Lekcje, Galeria).
  K.od = function (id) { var p = K.POZIOMY[id]; return p ? Math.min.apply(null, Object.keys(p).map(Number)) : 0; };
  K.wKlasie = function (id, k) { var p = K.POZIOMY[id]; return !k || !p || !!p[k]; };
  // Czy dziecko widzi dział: decyzja rodzica, a gdy jej nie ma – klasa. „+ − × :” widać zawsze.
  K.widoczny = function (id, d) {
    if (id === 'btn-zadania') return true;
    if (d && d.dzialy && typeof d.dzialy[id] === 'boolean') return d.dzialy[id];
    return K.wKlasie(id, klasa(d));
  };
  K.czytajMi = function (d) { return !!d && (typeof d.czytaj === 'boolean' ? d.czytaj : klasa(d) === 1); };

  // Ustawienia na początek (gdy dziecko nie ma jeszcze zapisanych). null = zwykłe domyślne.
  K.dzialania = function (d) { var k = klasa(d); return k ? Util.kopia(K.DZIALANIA[k]) : null; };
  K.temat = function (d, id) {
    var k = klasa(d), p = K.POZIOMY['btn-temat-' + id], def = window.Tematy && Tematy.def(id);
    if (!k || !def || !p || !p[k]) return null;
    var bez = (K.BEZ_RODZAJOW[k] || {})[id] || [];
    var rodz = def.domyslne.rodzaje.filter(function (r) { return bez.indexOf(r) < 0; });
    return { poziom: p[k], rodzaje: rodz.length ? rodz : def.domyslne.rodzaje.slice() };
  };

  // Nowa klasa: działania, poziomy i rodzaje zadań, których nikt nie zmieniał (równe podpowiedzi dla starej klasy, a bez klasy – zwykłym
  // domyślnym), zmieniają się razem z nią.
  K.zmienKlase = function (d, nowa) {
    var stara = klasa(d), u = d.ustawienia && Util.kopia(d.ustawienia);
    if (u && K.DZIALANIA[nowa] && nowa !== stara) {
      var s = K.DZIALANIA[stara] || Generator.DOMYSLNE, n = K.DZIALANIA[nowa], pola = ['dzialania', 'dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'];
      if (pola.every(function (p) { return JSON.stringify(u[p]) === JSON.stringify(s[p]); })) pola.concat(['poziom', 'liczba']).forEach(function (p) { u[p] = Util.kopia(n[p]); });
      Object.keys(u.tematy || {}).forEach(function (id) {
        var def = window.Tematy && Tematy.def(id), po = K.temat({ klasa: nowa }, id), t = u.tematy[id];
        if (!def || !po) return;
        var przed = K.temat(d, id) || def.domyslne, zbior = function (r) { return (r || []).slice().sort().join(); };
        if (t.poziom === przed.poziom) t.poziom = po.poziom;
        if (zbior(t.rodzaje) === zbior(przed.rodzaje)) t.rodzaje = po.rodzaje;
      });
    } else u = null;
    return u;
  };
  K.ustawKlase = function (imie, nowa) {
    var d = Zapis.dziecko(imie), u = d && K.zmienKlase(d, nowa);
    if (!d) return;
    if (u) Zapis.zapamietajUstawienia(imie, u);
    Zapis.ustawProfil(imie, { klasa: nowa });
  };

  // ------------------------------------------------------------------ ekran startowy

  // Kafelki: bez klasy – wszystkie, w stałej kolejności; z klasą – „Nowe w klasie 2”, potem „Ćwicz dalej”, potem działy dla wszystkich.
  K.ulozStart = function (d, kont) {
    kont = kont || document.querySelector('#ekran-start .dzialy');
    if (!kont || !window.Tematy) return;
    Array.prototype.slice.call(kont.querySelectorAll('.dzialy-naglowek')).forEach(function (n) { n.remove(); });
    Tematy.ulozDzialy(kont);
    var k = klasa(d), kafle = Array.prototype.slice.call(kont.children);
    kafle.forEach(function (b) { b.hidden = !K.widoczny(b.id, d); });
    if (k < 2) return;   // w klasie 1 wszystko jest „nowe” – bez nagłówków
    var grupy = [['', []], ['⭐ Nowe w klasie ' + k, []], ['🔁 Ćwicz dalej', []], ['🎈 Dla każdego', []]];
    kafle.forEach(function (b) {
      var od = K.od(b.id);
      grupy[b.id === 'btn-zadania' ? 0 : od === k ? 1 : od && od !== k ? 2 : 3][1].push(b);
    });
    grupy.forEach(function (g) {
      if (g[0] && g[1].some(function (b) { return !b.hidden; })) kont.appendChild(el('h3', { class: 'dzialy-naglowek', text: g[0] }));
      g[1].forEach(function (b) { kont.appendChild(b); });
    });
  };

  // Wiersz pod imionami: pytanie o klasę albo „Klasa 2 · zmień”, oraz „Czytaj mi”.
  K.odswiezStart = function (imie) {
    var box = document.getElementById('klasa-dziecka'), d = imie && Zapis.dziecko(imie);
    K.ulozStart(d);
    if (!box) return;
    box.innerHTML = '';
    box.hidden = !d;
    if (!d) return;
    var wybrana = d.klasa === 0 || klasa(d) > 0, w = el('div', { class: 'klasa-wiersz' });
    function chipy() {
      w.innerHTML = '';
      w.appendChild(el('span', { class: 'klasa-pytanie', text: '🎒 Do której klasy chodzi ' + imie + '?' }));
      [1, 2, 3, 0].forEach(function (k) {
        w.appendChild(el('button', { type: 'button', class: 'btn btn-maly btn-klasa' + (wybrana && klasa(d) === k ? ' wybrana' : ''), text: k ? 'Klasa ' + k : 'Pokaż wszystko', 'data-klasa': k,
          onclick: function () { K.ustawKlase(imie, k); K.odswiezStart(imie); } }));
      });
    }
    if (!wybrana) chipy();
    else {
      w.appendChild(el('span', { class: 'klasa-jest', text: klasa(d) ? '🎒 Klasa ' + klasa(d) : '🎒 Wszystkie działy' }));
      w.appendChild(el('button', { type: 'button', class: 'link-btn klasa-zmien', text: 'zmień', 'aria-label': 'Zmień klasę', onclick: chipy }));
    }
    box.appendChild(w);
    if (window.Mowa && Mowa.dostepna) {
      var cb = el('input', { type: 'checkbox', id: 'czytaj-mi' }), info = el('span', { class: 'drobny czytaj-info' });
      cb.checked = K.czytajMi(d);
      cb.addEventListener('change', function () { Zapis.ustawProfil(imie, { czytaj: cb.checked }); glos(); if (cb.checked) Mowa.czytaj('Będę czytać polecenia.'); else Mowa.zatrzymaj(); });
      // bez polskiego głosu polecenia czytałby głos angielski – lepiej powiedzieć o tym wprost
      var glos = function () { info.textContent = cb.checked && Mowa.glosy && Mowa.glosy() && !Mowa.glosyPolskie().length ? 'Na tym urządzeniu nie ma polskiego głosu – można go doinstalować w ustawieniach mowy.' : ''; };
      box.appendChild(el('label', { class: 'czytaj-mi' }, [cb, el('span', { text: '🔊 Czytaj mi polecenia' })]));
      box.appendChild(info);
      glos();
      setTimeout(glos, 1200);   // przeglądarka wczytuje listę głosów z opóźnieniem
    }
  };

  // ------------------------------------------------------------------ „Czytaj mi” w czasie rozwiązywania

  // Czyta polecenie, gdy dziecko przechodzi do nowej karty, i napis na dotkniętej odpowiedzi.
  var ostatnia = -1;
  function wlaczone() { return !!(window.App && App.sesja && window.Mowa && Mowa.dostepna && K.czytajMi(Zapis.dziecko(App.sesja.imie))); }
  function tekstKarty(t) { return t && !t.rozwiazane && t.mowa ? t.mowa : ''; }
  K.startSesji = function (od) {
    ostatnia = -1;
    var tak = wlaczone();
    document.body.classList.toggle('czytaj-mi-tak', tak);
    if (!tak) return;
    var z = App.sesja.zadania, i = od >= 0 ? od : z.findIndex(function (t) { return !t.rozwiazane; });
    if (i >= 0 && tekstKarty(z[i])) { ostatnia = i; Mowa.czytaj(z[i].mowa); }
  };
  K.naKarcie = function (e) {
    if (!wlaczone() || !e.target.closest || e.target.closest('button')) return;
    var k = e.target.closest('.zadanie'), o = e.target.closest('.tm-opcja');
    if (!k) return;
    var nr = +k.dataset.nr, t = App.sesja.zadania[nr], nowa = nr !== ostatnia;
    if (o && t && !t.rozwiazane) { ostatnia = nr; if (/[a-ząćęłńóśźż]{2}/i.test(o.dataset.mowa || o.textContent)) Mowa.czytaj(o.dataset.mowa || o.textContent); return; }
    if (nowa && tekstKarty(t)) { ostatnia = nr; Mowa.czytaj(t.mowa); }
  };
  function podepnij() {
    var l = document.getElementById('lista-zadan');
    if (!l) return;
    l.addEventListener('click', K.naKarcie);
    l.addEventListener('focusin', function (e) { if (e.target.matches('input')) K.naKarcie(e); });
    // instrukcja nad zadaniami jest przy „Czytaj mi” zwinięta do przycisku – pierwsza karta i tak jest czytana
    l.addEventListener('click', function (e) {
      var b = e.target.closest('.btn-instrukcja');
      if (b) { var i = b.closest('.zagadki-instrukcja'); i.classList.add('rozwinieta'); var c = i.querySelector('.btn-czytaj'); if (c && window.Mowa && wlaczone()) c.click(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', podepnij); else podepnij();

  // ------------------------------------------------------------------ Panel rodzica

  K.NAZWY = { 'btn-przestrzen': '📦 Myślenie przestrzenne', 'btn-mistrz': '🏅 Mistrz tabliczki', 'btn-pisemne': '✏️ Liczymy pisemnie', 'btn-duza': '🧩 Wyzwania', 'btn-lekcje': '🎓 Lekcje – jak liczyć?', 'btn-galeria': '💡 Galeria sposobów liczenia' };
  K.nazwa = function (id) {
    if (K.NAZWY[id]) return K.NAZWY[id];
    var d = window.Tematy && Tematy.def(id.replace(/^btn-temat-/, ''));
    return d ? d.ikona + ' ' + d.nazwa : id;
  };
  K.dzialyDoWyboru = function () {
    return Tematy.KOLEJNOSC_DZIALOW.filter(function (id) { return id !== 'btn-zadania' && (!/^btn-temat-/.test(id) || Tematy.jest(id.replace('btn-temat-', ''))); });
  };
  K.kartaPanelu = function (imie, odswiez) {
    var d = Zapis.dziecko(imie), karta = el('div', { class: 'karta karta-klasa' }, [el('h2', { text: '🎒 Klasa i działy' })]);
    if (!d) return karta;
    // zawsze aktualny profil: po powrocie do aplikacji dane są wczytane od nowa, a „d” zostałoby starą kopią
    function profil() { return Zapis.dziecko(imie) || d; }
    var w = el('div', { class: 'klasa-wiersz' }, [el('span', { class: 'klasa-pytanie', text: 'Klasa:' })]);
    [1, 2, 3, 0].forEach(function (k) {
      w.appendChild(el('button', { type: 'button', class: 'btn btn-maly btn-klasa' + ((k ? klasa(d) === k : d.klasa === 0) ? ' wybrana' : ''), text: k ? 'Klasa ' + k : 'Wszystkie działy',
        onclick: function () { K.ustawKlase(imie, k); odswiez(); } }));
    });
    karta.appendChild(w);
    karta.appendChild(el('p', { class: 'drobny', text: 'Klasa wybiera działy i poziom na początek. Poniżej możesz każdy dział włączyć albo ukryć – zmiana dotyczy tylko tego dziecka. Wyniki i postępy z ukrytych działów zostają.' }));
    var grupy = [[1, 'Od klasy 1'], [2, 'Od klasy 2'], [3, 'Od klasy 3'], [0, 'Dla każdego']], ids = K.dzialyDoWyboru();
    grupy.forEach(function (g) {
      var box = el('div', { class: 'dzialy-wybor' });
      ids.filter(function (id) { return K.od(id) === g[0]; }).forEach(function (id) {
        var cb = el('input', { type: 'checkbox' });
        cb.checked = K.widoczny(id, d);
        cb.dataset.dzial = id;
        cb.addEventListener('change', function () {
          var p = profil(), m = Object.assign({}, p.dzialy || {});
          if (cb.checked === K.wKlasie(id, klasa(p))) delete m[id]; else m[id] = cb.checked;
          Zapis.ustawProfil(imie, { dzialy: m });
          zmiany();
        });
        box.appendChild(el('label', { class: 'dzial-wybor' }, [cb, el('span', { text: K.nazwa(id) })]));
      });
      karta.appendChild(el('h3', { class: 'dzialy-naglowek', text: g[1] }));
      karta.appendChild(box);
    });
    var wroc = el('button', { type: 'button', class: 'btn btn-maly', text: '↺ Przywróć działy dla klasy', onclick: function () { Zapis.ustawProfil(imie, { dzialy: {} }); odswiez(); } });
    function zmiany() { wroc.hidden = !Object.keys(profil().dzialy || {}).length; }
    zmiany();
    karta.appendChild(el('div', { class: 'przyciski-rzad' }, [wroc]));
    return karta;
  };

  window.Klasy = K;
})();
