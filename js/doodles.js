/* doodles.js – tło jak kartka z zeszytu: na marginesie losowe rysunki „długopisem”
   (własne SVG) i obrazki dodane przez rodzica do folderu dane/obrazki/.
   Przy każdym uruchomieniu losowane są: liczba (1–3), które rysunki, czy w wersji
   czystej czy pomazanej, odstępy między nimi (bez nachodzenia) i lekki obrót. */
(function () {
  'use strict';

  var NIEBIESKI = '#2c4fa3', CZERWONY = '#c8364e', ATRAMENT = '#1d2b6e', ZIELONY = '#2e7d4f', CZARNY = '#2a2a35';
  var KOLORY_MAZANIA = [NIEBIESKI, NIEBIESKI, CZERWONY, CZARNY];

  // Każdy rysunek: viewBox 0 0 100 100. „Drżenie” kresek daje filtr SVG (jak odręcznie).
  function kreska(d, kolor, grubosc) {
    return '<path d="' + d + '" fill="none" stroke="' + kolor + '" stroke-width="' + (grubosc || 2.6) +
      '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function plama(d, kolor, krycie) {
    return '<path d="' + d + '" fill="' + kolor + '" fill-opacity="' + (krycie || 0.85) + '" stroke="none"/>';
  }

  var SERCE = 'M50 84 C22 62 8 44 17 27 C26 11 45 16 50 32 C55 15 74 11 83 26 C93 43 79 62 50 84 Z';
  var SERCE2 = 'M49 82 C23 61 10 45 18 28 C27 13 44 18 51 31 C56 17 73 13 82 27 C91 44 77 63 51 83';
  var BUZKA = 'M50 12 C72 11 89 28 88 50 C87 72 71 88 49 88 C27 88 12 71 12 49 C13 28 29 13 52 13';
  var USMIECH = 'M30 58 C38 72 62 73 71 57';
  var OCZY = 'M36 38 l1 5 M63 37 l1 5';

  function spirala() {
    var d = 'M50 50', obr = 3.4, i;
    for (i = 1; i <= 60; i++) {
      var k = i / 60 * Math.PI * 2 * obr, r = i * 0.62;
      d += ' L' + (50 + Math.cos(k) * r).toFixed(1) + ' ' + (50 + Math.sin(k) * r).toFixed(1);
    }
    return d;
  }

  // svg – wersja czysta; pomazana – ręcznie narysowana wersja pomazana (opcjonalnie).
  // Rysunki bez własnej wersji pomazanej dostają losowe bazgroły (funkcja bazgroly).
  var WBUDOWANE = [
    {
      id: 'serce', svg: kreska(SERCE, CZERWONY) + kreska(SERCE2, CZERWONY, 1.6),
      pomazana: kreska(SERCE, CZERWONY) + kreska('M28 30 L38 24 L24 42 L46 28 L26 52 L52 36 L34 62 L60 34 L44 70 L68 32 L54 72 L76 36 L66 60', CZERWONY, 2)
    },
    {
      id: 'buzka', svg: kreska(BUZKA, NIEBIESKI) + kreska(OCZY, NIEBIESKI, 4) + kreska(USMIECH, NIEBIESKI),
      pomazana: kreska(BUZKA, NIEBIESKI) + kreska(OCZY, NIEBIESKI, 4) + kreska(USMIECH, NIEBIESKI) +
        kreska('M18 66 c8 -14 14 10 22 -4 s12 10 20 -4 s12 10 22 -6 M22 74 c8 -12 14 8 22 -4 s12 8 20 -4 s10 8 18 -4', NIEBIESKI, 2.2)
    },
    {
      id: 'kleks', svg: plama('M48 22 C58 14 66 26 72 30 C84 30 88 44 80 52 C88 62 78 76 66 72 C60 84 44 86 40 74 ' +
        'C28 80 16 70 24 58 C12 52 16 36 30 38 C30 26 40 18 48 22 Z', ATRAMENT) +
        plama('M86 22 c4 -1 6 4 2 6 c-3 2 -6 -4 -2 -6 Z', ATRAMENT) + plama('M14 84 c3 -2 6 2 3 5 c-3 2 -6 -2 -3 -5 Z', ATRAMENT) +
        plama('M80 84 c2 -1 4 2 2 3 c-2 1 -4 -2 -2 -3 Z', ATRAMENT)
    },
    { id: 'gwiazdka', svg: kreska('M50 10 L61 40 L92 40 L66 58 L77 89 L50 70 L22 89 L34 58 L8 40 L40 40 L51 12', NIEBIESKI) },
    { id: 'spirala', svg: kreska(spirala(), NIEBIESKI, 2.2) },
    {
      id: 'kwiatek', svg: kreska('M50 56 C48 70 52 82 49 96 M50 80 C58 72 68 74 72 70 C64 82 56 82 50 84', ZIELONY) +
        kreska('M50 40 C40 22 60 22 50 40 C68 30 70 50 50 42 C66 58 50 66 50 44 C44 66 28 56 48 42 C28 50 32 30 50 40', CZERWONY) +
        kreska('M47 40 c2 -3 6 -1 5 2 c-1 3 -5 2 -5 -2', CZERWONY, 2)
    },
    {
      id: 'slonce', svg: kreska('M50 32 C61 31 69 40 68 51 C67 62 58 69 48 68 C38 67 31 58 32 48 C33 38 41 32 52 33', '#d9861a') +
        kreska('M50 22 L50 10 M50 78 L51 91 M22 50 L9 50 M78 50 L91 49 M30 30 L21 21 M70 70 L79 80 M70 30 L80 20 M30 70 L20 80', '#d9861a', 2.2)
    },
    { id: 'chmurka', svg: kreska('M22 66 C10 66 10 50 22 50 C20 36 38 32 44 42 C48 28 70 28 72 44 C86 42 90 64 76 66 Z', NIEBIESKI) },
    { id: 'zawijasy', svg: kreska('M10 60 c6 -20 16 -20 14 0 s8 20 14 0 s8 -20 14 0 s8 20 14 0 s8 -20 14 0 s8 20 12 0', NIEBIESKI, 2.2) },
    { id: 'buzka-czerwona', svg: kreska(BUZKA, CZERWONY) + kreska('M35 36 c2 4 6 4 8 0 M58 36 c2 4 6 4 8 0', CZERWONY, 2.4) + kreska('M28 56 C36 78 64 78 72 56 Z', CZERWONY) }
  ];

  // Losowe bazgroły długopisem (zakreślenie, zygzak, pętelki, skreślenie) – nakładane
  // na rysunek albo na obrazek rodzica, żeby powstała wersja „pomazana”.
  function bazgroly(los) {
    los = los || Math.random;
    function l(a, b) { return a + los() * (b - a); }
    function f(x) { return x.toFixed(1); }
    var kolor = KOLORY_MAZANIA[Math.floor(los() * KOLORY_MAZANIA.length)];
    var rodzaj = Math.floor(los() * 4), d = '', i, x, y;
    if (rodzaj === 0) {
      // gęsty zygzak przez środek (zakreślanie)
      var gora = l(25, 45), dol = gora + l(20, 35);
      d = 'M' + f(l(10, 20)) + ' ' + f(dol);
      for (i = 0, x = l(10, 20); x < 88; i++) { x += l(5, 9); d += ' L' + f(x) + ' ' + f(i % 2 ? dol + l(-4, 4) : gora + l(-4, 4)); }
    } else if (rodzaj === 1) {
      // pętelki
      y = l(40, 65);
      d = 'M' + f(l(8, 16)) + ' ' + f(y);
      for (x = 14; x < 82; x += l(9, 13)) d += ' c' + f(l(6, 10)) + ' ' + f(-l(12, 20)) + ' ' + f(l(12, 16)) + ' ' + f(l(-4, 4)) + ' ' + f(l(2, 6)) + ' ' + f(l(10, 16));
      d += ' M' + f(l(10, 20)) + ' ' + f(y + l(10, 16)) + ' C' + f(l(30, 40)) + ' ' + f(y) + ' ' + f(l(55, 65)) + ' ' + f(y + 22) + ' ' + f(l(80, 90)) + ' ' + f(y + l(4, 12));
    } else if (rodzaj === 2) {
      // skreślenie na krzyż z poprawką
      d = 'M' + f(l(12, 22)) + ' ' + f(l(15, 25)) + ' L' + f(l(78, 88)) + ' ' + f(l(75, 88)) +
        ' M' + f(l(78, 88)) + ' ' + f(l(15, 25)) + ' L' + f(l(12, 22)) + ' ' + f(l(75, 88)) +
        ' M' + f(l(15, 25)) + ' ' + f(l(45, 55)) + ' L' + f(l(80, 90)) + ' ' + f(l(40, 50));
    } else {
      // bazgroł w rogu: kółeczka nachodzące na siebie
      var cx = los() < 0.5 ? l(25, 35) : l(65, 75), cy = los() < 0.5 ? l(25, 35) : l(65, 75);
      d = 'M' + f(cx + 14) + ' ' + f(cy);
      for (i = 0; i < 4; i++) {
        var r = l(10, 15), dx = l(-4, 4);
        d += ' C' + f(cx + r + dx) + ' ' + f(cy - r * 1.3) + ' ' + f(cx - r * 1.4 + dx) + ' ' + f(cy - r) + ' ' + f(cx - r + dx) + ' ' + f(cy + 2) +
          ' S' + f(cx + r * 1.2 + dx) + ' ' + f(cy + r * 1.3) + ' ' + f(cx + r + dx + 3) + ' ' + f(cy - 1);
      }
    }
    return kreska(d, kolor, l(1.8, 2.6));
  }

  var Rysunki = { WBUDOWANE: WBUDOWANE, wlasne: [], wybrane: [], bazgroly: bazgroly };

  function tasujZ(los) {
    return function (t) {
      var a = t.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(los() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
      return a;
    };
  }

  // Ile rysunków naraz: losowo 1, 2 albo 3.
  Rysunki.ile = function (los) { return 1 + Math.floor((los || Math.random)() * 3); };

  // Losuje n różnych rysunków/obrazków (bez powtórzeń); każdy w wersji czystej
  // albo pomazanej (pół na pół). Gdy są obrazki rodzica, w połowie uruchomień
  // jeden z nich jest na pewno – reszta losowana razem z wbudowanymi.
  Rysunki.wybierz = function (wbudowane, wlasne, n, los) {
    los = los || Math.random;
    var tasuj = tasujZ(los);
    var w = tasuj(wlasne), wynik = [];
    if (w.length && n > 0 && los() < 0.5) wynik.push(w.shift());
    var reszta = tasuj(wbudowane.concat(w));
    while (wynik.length < n && reszta.length) wynik.push(reszta.shift());
    return tasuj(wynik).map(function (poz) {
      var kopia = {};
      for (var k in poz) kopia[k] = poz[k];
      kopia.pomazany = los() < 0.5;
      return kopia;
    });
  };

  // Rozkłada elementy w pionie: losowe odstępy, ale nigdy nie nachodzą na siebie.
  // wysokosci – wysokości elementów (z zapasem na obrót), wagi – losowe liczby (n+1).
  // Zwraca położenia górnych krawędzi.
  Rysunki.rozmiescPionowo = function (H, wysokosci, wagi) {
    var suma = wysokosci.reduce(function (a, b) { return a + b; }, 0);
    var wolne = Math.max(0, H - suma);
    var sumaWag = wagi.reduce(function (a, b) { return a + b; }, 0) || 1;
    var y = 0, wynik = [];
    wysokosci.forEach(function (h, i) {
      y += wolne * wagi[i] / sumaWag;
      wynik.push(y);
      y += h;
    });
    return wynik;
  };

  var kontener = null, licznikFiltrow = 0, wagi = [];

  function szerokoscMarginesu() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--margines')) || 88;
  }

  function filtrDlugopisu(id) {
    return '<defs><filter id="' + id + '"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="' +
      Math.floor(Math.random() * 1000) + '"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs>';
  }

  function element(poz) {
    var el = document.createElement('div');
    var id = 'dlugopis' + (++licznikFiltrow);
    var tresc;
    if (poz.obraz) {
      el.className = 'rysunek rysunek-wlasny' + (poz.pomazany ? ' pomazany' : '');
      var img = document.createElement('img');
      img.src = poz.obraz; img.alt = '';
      el.appendChild(img);
      if (poz.pomazany) {
        var nak = document.createElement('div');
        nak.className = 'bazgroly';
        nak.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + filtrDlugopisu(id) + '<g filter="url(#' + id + ')">' + bazgroly() + '</g></svg>';
        el.appendChild(nak);
      }
      return el;
    }
    el.className = 'rysunek' + (poz.pomazany ? ' pomazany' : '');
    tresc = poz.pomazany ? (poz.pomazana || poz.svg + bazgroly()) : poz.svg;
    el.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + filtrDlugopisu(id) + '<g filter="url(#' + id + ')">' + tresc + '</g></svg>';
    return el;
  }

  // Losowy kąt obrotu od −90° do +90°, ale nigdy prawie prosto (co najmniej 5° w którąś stronę).
  Rysunki.losujKat = function (los) {
    los = los || Math.random;
    var kat = 5 + los() * 85;
    return los() < 0.5 ? -kat : kat;
  };

  // Obrócony kwadrat o boku r zajmuje r·(|cos α| + |sin α|) w poziomie i w pionie.
  Rysunki.zasieg = function (r, kat) {
    var a = kat * Math.PI / 180;
    return r * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)));
  };

  // Każdy rysunek to kwadrat o boku „rozmiar”, dobranym tak, żeby po obrocie mieścił się
  // w szerokości marginesu; w pionie rezerwujemy dokładnie tyle, ile zajmuje po obrocie.
  function rozmiesc() {
    if (!kontener) return;
    var m = szerokoscMarginesu();
    var dzieci = Array.prototype.slice.call(kontener.children);
    var H = window.innerHeight;
    var rozmiary = dzieci.map(function (el) {
      var k = Rysunki.zasieg(1, el._los.kat);
      return Math.max(18, Math.min(74 - el._los.skala * 10, (m - 8) / k));
    });
    var wysokosci = rozmiary.map(function (r, i) { return Rysunki.zasieg(r, dzieci[i]._los.kat); });
    var gory = Rysunki.rozmiescPionowo(H, wysokosci, wagi);
    dzieci.forEach(function (el, i) {
      var r = el._los, rozmiar = rozmiary[i], zasieg = wysokosci[i];
      var wolne = Math.max(0, m - 6 - zasieg);              // luz w poziomie po obrocie
      var srodekX = 2 + zasieg / 2 + wolne * r.x;
      el.style.width = rozmiar + 'px';
      el.style.height = rozmiar + 'px';
      el.style.left = (srodekX - rozmiar / 2) + 'px';
      el.style.top = (gory[i] + (zasieg - rozmiar) / 2) + 'px';
      el.style.transform = 'rotate(' + Math.round(r.kat) + 'deg)';
    });
  }

  Rysunki.pokaz = function () {
    kontener = kontener || document.getElementById('margines-rysunki');
    if (!kontener) return;
    var n = Rysunki.ile();
    Rysunki.wybrane = Rysunki.wybierz(WBUDOWANE, Rysunki.wlasne.map(function (u) { return { obraz: u }; }), n);
    wagi = [];
    for (var i = 0; i <= Rysunki.wybrane.length; i++) wagi.push(0.15 + Math.random());
    kontener.innerHTML = '';
    Rysunki.wybrane.forEach(function (poz) {
      var el = element(poz);
      el._los = { x: Math.random(), kat: Rysunki.losujKat(), skala: Math.random() };
      kontener.appendChild(el);
    });
    rozmiesc();
  };

  var zegarResize = null;
  window.addEventListener('resize', function () { clearTimeout(zegarResize); zegarResize = setTimeout(rozmiesc, 150); });

  var ROZSZERZENIA = /\.(png|webp|gif|svg)$/i;

  // Własne obrazki z dane/obrazki/.
  // 1) Gdy folder „dane” jest podłączony w aplikacji – dowolne nazwy plików.
  // 2) Bez podłączonego folderu przeglądarka nie może przejrzeć folderu, więc próbujemy
  //    kolejnych nazw 1.png, 2.png, 3.png… aż do pierwszej brakującej.
  Rysunki.wczytajWlasne = async function () {
    Rysunki.wlasne.forEach(function (u) { if (u.indexOf('blob:') === 0) URL.revokeObjectURL(u); });
    var urls = [];
    if (window.Zapis && Zapis.folder && Zapis.uchwyt) {
      try {
        var folder = await Zapis.uchwyt.getDirectoryHandle('obrazki', { create: true });
        for await (var wpis of folder.values()) {
          if (wpis.kind === 'file' && ROZSZERZENIA.test(wpis.name)) urls.push(URL.createObjectURL(await wpis.getFile()));
          if (urls.length >= 100) break;
        }
        Rysunki.wlasne = urls;
        return urls;
      } catch (e) { console.warn('Nie udało się odczytać dane/obrazki', e); }
    }
    for (var i = 1; i <= 50; i++) {
      var u = 'dane/obrazki/' + i + '.png';
      var jest = await new Promise(function (ok) {
        var img = new Image();
        img.onload = function () { ok(true); };
        img.onerror = function () { ok(false); };
        img.src = u;
      });
      if (!jest) break;
      urls.push(u);
    }
    Rysunki.wlasne = urls;
    return urls;
  };

  window.Rysunki = Rysunki;
})();
