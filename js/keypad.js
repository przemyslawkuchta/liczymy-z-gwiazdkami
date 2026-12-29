/* keypad.js – duża klawiatura numeryczna na ekranie (tablet).
   Pokazuje się, gdy aktywne jest pole odpowiedzi (input.odp) i klawiatura jest włączona przyciskiem ⌨️
   (Keypad.wlacz). Wyłączona – nie pokazuje się wcale, a pola otwierają zwykłą klawiaturę numeryczną urządzenia.
   Na telefonie domyślnie wyłączona (dużo zasłania). Nigdy nie wchodzi pod przyciski w rogu (⌨️, 🔊, liczydło).
   Sama wybiera miejsce: nigdy nie przykrywa aktywnego pola i stara się nie zasłaniać
   reszty zadania (działania, sąsiednich pól). Logika wyboru miejsca jest czystą funkcją
   Keypad.wybierzMiejsce – testy w js/tests.js. */
(function () {
  'use strict';

  // pola, przy których pokazuje się klawiatura: odpowiedzi i kratki przeniesień w mnożeniu pisemnym (pomoc bez oceny)
  var POLE = 'input.odp, input.pis-przen';
  var Keypad = { wlaczona: true }, el, aktywne = null, widoczna = false, obecne = null, czasPrzewijania = null;
  var PRZYCISKI = ['.wycisz', '.btn-liczydlo', '.btn-klawiatura'];   // klawiatura nigdy na nich nie staje
  // Chwila ostatniego dotknięcia klawisza. Niektóre tablety po dotknięciu klawisza same zabierają polu fokus – wtedy
  // klawiatura nie może zniknąć (zgłoszenie rodzica, 21.12.2026: po pierwszej cyfrze na szczycie piramidy znikała).
  var czasKlawisza = 0, OCHRONA_MS = 1000;
  var MARGINES = 12, ODSTEP = 14, ZASIEG = 230;

  function wpisz(znak) {
    if (!aktywne || aktywne.disabled || aktywne.readOnly) return;   // readOnly – odpowiedź już oceniona (Mistrz)
    if (znak === '⌫') aktywne.value = aktywne.value.slice(0, -1);
    else if (aktywne.value.length < (+aktywne.maxLength > 0 ? +aktywne.maxLength : 3)) aktywne.value += znak;
    aktywne.dispatchEvent(new Event('input', { bubbles: true }));
  }

  Keypad.dalej = function (z) {
    var pole = z || aktywne, widac = function (p) { return p.getClientRects().length > 0; };
    var pola = Array.prototype.slice.call(document.querySelectorAll('input.odp:not([disabled])'));
    // przerwany zestaw zostaje na ukrytym ekranie – jego puste pola zatrzymywały „Dalej” w lekcji
    if (pole && widac(pole)) pola = pola.filter(widac);
    var i = pola.indexOf(pole);
    // najpierw następne puste pole, potem dowolne następne
    var kolejne = pola.slice(i + 1).concat(pola.slice(0, i + 1));
    var cel = kolejne.filter(function (p) { return p.value === '' || p.classList.contains('do-poprawy'); })[0];
    if (cel && cel !== pole) {
      // przewijamy tylko, gdy pole jest poza ekranem albo przy krawędzi – inaczej klawiatura po prostu przeskakuje
      cel.focus({ preventScroll: true });
      var r = cel.getBoundingClientRect(), h = document.documentElement.clientHeight;
      if (r.top < 60 || r.bottom > h - 60) cel.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    else if (pole) { czasKlawisza = 0; pole.dispatchEvent(new Event('klawiatura-dalej')); pole.blur(); }   // koniec pól – klawiatura ma się schować
  };

  // ------------------------------------------------------------ wybór miejsca (czysta funkcja)

  function prost(l, t, w, h) { return { l: l, t: t, r: l + w, b: t + h }; }
  function nachodzenie(a, b) {
    var w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    return w > 0 && h > 0 ? w * h : 0;
  }
  function powieksz(a, o) { return { l: a.l - o, t: a.t - o, r: a.r + o, b: a.b + o }; }
  function przytnij(v, min, max) { return max < min ? min : Math.max(min, Math.min(max, v)); }
  Keypad.nachodzenie = nachodzenie;

  /* o = {
       ekran: {l,t,r,b}     – obszar, w którym może stać klawiatura (okno bez otwartego liczydła),
       kl:    {w,h}         – rozmiar klawiatury,
       pole:  {l,t,r,b}     – aktywne pole (tego nie wolno zakryć),
       unikaj: [{p:{l,t,r,b}, waga}] – czego lepiej nie zakrywać (reszta zadania, sąsiednie pola, przyciski),
       zakazane: [{l,t,r,b}] – czego nie wolno zakryć (przyciski w rogu ekranu),
       obecne: {x,y}|null   – gdzie klawiatura stoi teraz (zostaje, jeśli dalej jest dobrze – bez skakania),
       margines, odstep
     }
     Zwraca {x, y, kara, przewin}: przewin > 0 – o ile przewinąć stronę w dół, bo nigdzie nie było miejsca. */
  Keypad.wybierzMiejsce = function (o) {
    var E = o.ekran, w = o.kl.w, h = o.kl.h, P = o.pole;
    var m = o.margines == null ? MARGINES : o.margines, g = o.odstep == null ? ODSTEP : o.odstep;
    var minX = E.l + m, maxX = E.r - m - w, minY = E.t + m, maxY = E.b - m - h;
    var srX = (P.l + P.r) / 2, srY = (P.t + P.b) / 2;
    var ekranSrX = (E.l + E.r) / 2;
    var poPrawej = srX > ekranSrX;
    // kolejność = pierwszeństwo przy remisie: dolny róg po przeciwnej stronie niż pole, potem reszta
    var kandydaci = [
      [poPrawej ? minX : maxX, maxY],
      [poPrawej ? maxX : minX, maxY],
      [P.l - g - w, srY - h / 2],          // obok pola, z lewej
      [P.r + g, srY - h / 2],              // obok pola, z prawej
      [srX - w / 2, P.b + g],              // pod polem
      [srX - w / 2, P.t - g - h],          // nad polem
      [poPrawej ? minX : maxX, minY],
      [poPrawej ? maxX : minX, minY]
    ];
    var zakazane = o.zakazane || [];
    // nad przyciskami w rogu (gdy dolny róg jest zajęty)
    var nadPrzyciskami = zakazane.length ? Math.min.apply(null, zakazane.map(function (z) { return z.t; })) - g - h : null;
    if (nadPrzyciskami != null) kandydaci.push([poPrawej ? minX : maxX, nadPrzyciskami], [poPrawej ? maxX : minX, nadPrzyciskami]);
    var twarde = [powieksz(P, 6)].concat(zakazane);
    function koliduje(k) { return twarde.some(function (z) { return nachodzenie(k, z) > 0; }); }
    function ocen(x, y) {
      var k = prost(x, y, w, h), kara = 0;
      if (koliduje(k)) return null;
      (o.unikaj || []).forEach(function (u) { kara += nachodzenie(k, u.p) * (u.waga == null ? 1 : u.waga); });
      return kara;
    }
    var najlepszy = null;
    kandydaci.forEach(function (c) {
      var x = przytnij(c[0], minX, maxX), y = przytnij(c[1], minY, maxY), kara = ocen(x, y);
      if (kara != null && (!najlepszy || kara < najlepszy.kara)) najlepszy = { x: x, y: y, kara: kara, przewin: 0 };
    });
    if (o.obecne) {
      var ox = przytnij(o.obecne.x, minX, maxX), oy = przytnij(o.obecne.y, minY, maxY), ko = ocen(ox, oy);
      // zostań, jeśli obecne miejsce jest prawie tak dobre jak najlepsze (różnica do ~1500 px² – drobny skrawek)
      if (ko != null && (!najlepszy || ko <= najlepszy.kara + 1500)) najlepszy = { x: ox, y: oy, kara: ko, przewin: 0 };
    }
    if (najlepszy) return najlepszy;
    // nigdzie się nie mieści (wąski ekran, pole na dole): klawiatura na dole, strona przewija się,
    // żeby pole stanęło nad klawiaturą – ale nie wyżej niż górna krawędź ekranu
    // (z przycisków w rogu: obok nich albo nad nimi)
    var y0 = maxY, x0 = przytnij(poPrawej ? minX : maxX, minX, maxX);
    var wolne = [[x0, maxY], [minX, maxY], [maxX, maxY], [x0, nadPrzyciskami], [minX, nadPrzyciskami], [maxX, nadPrzyciskami]].filter(function (c) {
      if (c[1] == null) return false;
      var k = prost(przytnij(c[0], minX, maxX), przytnij(c[1], minY, maxY), w, h);
      return !zakazane.some(function (z) { return nachodzenie(k, z) > 0; });
    })[0];
    if (wolne) { x0 = przytnij(wolne[0], minX, maxX); y0 = przytnij(wolne[1], minY, maxY); }
    var przewin = P.b + g - y0;
    przewin = Math.max(0, Math.min(przewin, P.t - E.t - m));
    return { x: x0, y: y0, kara: Infinity, przewin: Math.round(przewin) };
  };

  // ------------------------------------------------------------ pomiar strony

  function rect(e) { var r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }
  // offsetParent nie działa dla position: fixed (zawsze null) – sprawdzamy, czy element ma prostokąt na ekranie
  function widoczny(e) { return !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }

  function obszar() {
    var W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
    var E = { l: 0, t: 0, r: W, b: H };
    var lic = document.querySelector('.liczydlo.otwarte');
    if (lic) {
      var lewa = W - lic.offsetWidth;               // offsetWidth – bez czekania na koniec animacji wysuwania
      // za mało miejsca obok (telefon): liczydło i tak zasłania zadania, klawiatura zostaje pod nim jak dawniej
      if (lewa - 2 * MARGINES >= el.offsetWidth) E.r = lewa;
    }
    return E;
  }

  function doUnikania(pole, E) {
    var u = [], P = rect(pole), srX = (P.l + P.r) / 2, srY = (P.t + P.b) / 2;
    var karta = pole.closest('.zadanie'), H = E.b - E.t, W = E.r - E.l;
    if (karta) {
      var K = rect(karta);
      // zwykła karta: cała jest ważna (działanie, zdanie z luką). Duża karta (duża zagadka): liczy się okolica pola.
      if (K.b - K.t <= H * 0.45 && K.r - K.l <= W * 0.75) u.push({ p: K, waga: 2 });
      Array.prototype.forEach.call(karta.querySelectorAll('*'), function (e) {
        if (e === pole || (e.children.length && e.tagName !== 'BUTTON' && e.tagName !== 'INPUT')) return;
        var r = rect(e);
        if (r.r - r.l < 2 || r.b - r.t < 2) return;
        var d = Math.max(0, Math.hypot(Math.max(r.l - srX, 0, srX - r.r), Math.max(r.t - srY, 0, srY - r.b)));
        if (d > ZASIEG) return;
        var waga = e.matches('input.odp') ? 8 : 4;
        u.push({ p: r, waga: waga * (1 - d / (ZASIEG * 1.4)) });
      });
    }
    // pola innych zadań na ekranie – lekka kara (lepiej ich nie zasłaniać, ale własne zadanie ważniejsze)
    Array.prototype.forEach.call(document.querySelectorAll('input.odp:not([disabled])'), function (e) {
      if (e === pole || (karta && karta.contains(e))) return;
      var r = rect(e);
      if (r.b > E.t && r.t < E.b && r.r > E.l && r.l < E.r) u.push({ p: r, waga: 1.5 });
    });
    var e = document.querySelector('#btn-sprawdz');
    if (widoczny(e)) u.push({ p: powieksz(rect(e), 6), waga: 6 });
    return u;
  }
  function zakazanePrzyciski() {
    var z = [];
    PRZYCISKI.forEach(function (s) {
      var e = document.querySelector(s);
      if (widoczny(e) && getComputedStyle(e).position === 'fixed') z.push(powieksz(rect(e), 6));
    });
    return z;
  }
  Keypad.zakazanePrzyciski = zakazanePrzyciski;

  function ustaw(nowa) {
    if (!aktywne || !widoczna) return;
    var E = obszar();
    var kl = { w: el.offsetWidth, h: el.offsetHeight };
    var wynik = Keypad.wybierzMiejsce({
      ekran: E, kl: kl, pole: rect(aktywne), unikaj: doUnikania(aktywne, E), zakazane: zakazanePrzyciski(), obecne: nowa ? null : obecne
    });
    if (nowa) el.classList.add('bez-animacji');
    el.style.left = Math.round(wynik.x) + 'px';
    el.style.top = Math.round(wynik.y) + 'px';
    if (nowa) { void el.offsetWidth; el.classList.remove('bez-animacji'); }
    obecne = { x: wynik.x, y: wynik.y };
    if (wynik.przewin > 0) window.scrollBy({ top: wynik.przewin, behavior: 'smooth' });
  }
  Keypad.ustaw = function () { ustaw(false); };

  function ukryj() {
    el.hidden = true; aktywne = null; widoczna = false; obecne = null; document.body.classList.remove('klawiatura-widoczna');
  }
  function pokaz(pole) {
    var nowa = !widoczna;
    aktywne = pole; widoczna = true; el.hidden = false; document.body.classList.add('klawiatura-widoczna');
    ustaw(nowa);
  }

  // Tryb wpisywania pól: klawiatura ekranowa włączona – bez klawiatury urządzenia; wyłączona – klawiatura numeryczna urządzenia.
  Keypad.trybWpisu = function () { return Keypad.wlaczona ? 'none' : 'numeric'; };
  // Domyślnie: wyłączona na telefonie (wąski ekran albo mały ekran dotykowy), włączona na tablecie i komputerze.
  Keypad.domyslnieWlaczona = function () {
    var mm = window.matchMedia ? function (q) { return window.matchMedia(q).matches; } : function () { return false; };
    var maly = Math.min(screen.width || 9999, screen.height || 9999) < 600;
    return !(mm('(max-width: 600px)') || (mm('(pointer: coarse)') && maly));
  };
  Keypad.wlacz = function (tak) {
    Keypad.wlaczona = !!tak;
    Array.prototype.forEach.call(document.querySelectorAll(POLE), function (p) { p.inputMode = Keypad.trybWpisu(); });
    if (!el) return;
    var a = document.activeElement;
    if (!Keypad.wlaczona) { if (widoczna) ukryj(); }
    else if (a && a.matches && a.matches(POLE)) pokaz(a);
  };

  // Pole straciło fokus: po dotknięciu klawisza oddajemy fokus polu, w innym razie chowamy klawiaturę.
  Keypad.poUtracieFokusu = function () {
    var a = document.activeElement, p = aktywne;
    if (a && a.matches(POLE)) return;
    if (p && p.isConnected && !p.disabled && Date.now() - czasKlawisza < OCHRONA_MS) { p.focus({ preventScroll: true }); return; }
    ukryj();
  };

  function poPrzewinieciu() {
    if (!widoczna) return;
    clearTimeout(czasPrzewijania);
    // pole wjechało pod klawiaturę – przeskok od razu, nie dopiero po zatrzymaniu przewijania
    if (aktywne && nachodzenie(rect(el), powieksz(rect(aktywne), 6))) { ustaw(false); return; }
    czasPrzewijania = setTimeout(function () { ustaw(false); }, 120);
  }

  Keypad.init = function (korzen) {
    el = korzen;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'Dalej'].forEach(function (z) {
      var b = Util.el('button', { type: 'button', class: 'klawisz' + (z === 'Dalej' ? ' klawisz-dalej' : z === '⌫' ? ' klawisz-cofnij' : ''), text: z });
      b.dataset.z = z;
      el.appendChild(b);
    });
    // pointerdown + preventDefault: pole odpowiedzi nie traci fokusu
    el.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.klawisz');
      e.preventDefault();
      czasKlawisza = Date.now();
      if (!b) return;
      b.classList.add('wcisniety');
      setTimeout(function () { b.classList.remove('wcisniety'); }, 150);
      if (b.dataset.z === 'Dalej') Keypad.dalej(); else wpisz(b.dataset.z);
    });
    // samo pointerdown nie wszędzie wystarcza: bez touchstart/mousedown przeglądarka tabletu nie zrobi z dotknięcia
    // „kliknięcia” zabierającego fokus
    ['touchstart', 'touchend', 'mousedown'].forEach(function (z) {
      el.addEventListener(z, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    });
    ['pointerup', 'pointercancel'].forEach(function (z) {
      el.addEventListener(z, function () { if (czasKlawisza) czasKlawisza = Date.now(); });   // także po długim przytrzymaniu
    });
    // dotknięcie poza klawiaturą to prawdziwe wyjście z pola
    document.addEventListener('pointerdown', function (e) { if (!el.contains(e.target)) czasKlawisza = 0; }, true);
    // tryb wpisywania ustawiamy jeszcze przed fokusem (dotknięcie pola) – wtedy telefon wie, czy otworzyć swoją klawiaturę
    document.addEventListener('pointerdown', function (e) {
      if (e.target.matches && e.target.matches(POLE)) e.target.inputMode = Keypad.trybWpisu();
    }, true);
    document.addEventListener('focusin', function (e) {
      if (e.target.matches && e.target.matches(POLE)) {
        e.target.inputMode = Keypad.trybWpisu();
        if (Keypad.wlaczona) pokaz(e.target);
      }
    });
    document.addEventListener('focusout', function (e) {
      if (e.target === aktywne) {
        setTimeout(Keypad.poUtracieFokusu, 0);
      }
    });
    window.addEventListener('scroll', poPrzewinieciu, { passive: true });
    window.addEventListener('resize', poPrzewinieciu);
    // otwarcie / zamknięcie liczydła zmienia wolne miejsce
    new MutationObserver(function () { if (widoczna) ustaw(false); })
      .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  };

  window.Keypad = Keypad;
})();
