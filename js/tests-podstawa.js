/* tests-podstawa.js – testy nowych zadań z podstawy programowej 2026 (js/tysiac.js poziom 4, js/bryly.js, js/podstawa.js, js/dwucyfrowe.js).
   Wywołuje je tests.js: window.TestyPodstawy({ grupa, test, ok, rowne }). Dobre odpowiedzi liczymy tu niezależnie od generatorów:
   z rysunku (kąty linii, wektory na kratkach), z tekstu zadania (zegar) albo z własnych tabel (bryły, szacowanie). */
(function () {
  'use strict';

  window.TestyPodstawy = function (h) {
    var grupa = h.grupa, test = h.test, ok = h.ok, rowne = h.rowne;
    if (!window.Tematy || !window.Bryly || !window.Podstawa || !window.Dwucyfrowe) {
      grupa('Podstawa programowa 2026');
      test('moduły bryly.js, podstawa.js, dwucyfrowe.js są wczytane', function () { ok(false, 'brak modułu'); });
      return;
    }
    var T = Tematy, N = 40;

    function wiele(id, poziom, rodzaj, n) {
      var w = [];
      for (var i = 0; i < (n || N); i++) w.push(T.generuj({ id: id, rodzaje: [rodzaj], poziom: poziom, liczba: 1 })[0] || T.def(id).generuj(rodzaj, T.ustawienia(id, { poziom: poziom })));
      return w;
    }
    function zTematu(id, rodzaj, poziom, n) {
      var w = [];
      for (var i = 0; i < (n || N); i++) { var t = T.def(id).generuj(rodzaj, T.ustawienia(id, { poziom: poziom })); t.temat = id; t.zagadka = true; t.typ = id; t.pola.forEach(function (p) { p.w = null; }); w.push(t); }
      return w;
    }
    function bez(s, co) { ok(String(s).indexOf('undefined') < 0 && String(s).indexOf('NaN') < 0 && String(s).indexOf('null') < 0, co + ': ' + s); }
    function liczbyPol(t) { return t.pola.map(function (p) { return p.odp; }); }
    // Wspólne: karta (okienka/opcje = pola), mowa, tekst odpowiedzi, podpowiedź ≥ 2 kroki z rysunkiem i bez wyniku
    function wspolne(t, co) {
      bez(t.polecenie, co); bez(t.mowa, co + ' mowa'); ok(t.mowa && t.mowa.length > 5, co + ': mowa');
      var k = T.karta(t, 0);
      rowne(k.querySelectorAll('input.odp').length + (k.querySelector('.tm-opcja') ? 1 : 0), t.pola.length, co + ': okienka i opcje = pola');
      if (t.opcje) {
        rowne(k.querySelectorAll('.tm-opcja').length, t.opcje.length, co + ': opcje');
        rowne(new Set(t.opcje.map(String)).size, t.opcje.length, co + ': opcje bez powtórzeń');
      }
      var ot = T.odpowiedzTekst(t); bez(ot, co + ' odpowiedź');
      var hp = T.def(t.temat).podpowiedz(t);
      ok(hp.kroki.length >= 2, co + ': co najmniej 2 kroki');
      ok(hp.kroki.some(function (x) { return x.rys; }), co + ': choć jeden rysunek');
      var napisy = [];
      hp.kroki.forEach(function (x) {
        bez(x.tekst, co); napisy.push(x.tekst);
        x.zapis.forEach(function (z) { bez(z, co); napisy.push(z); });
        if (x.rys) ok(PodpRysuj.svg(x.rys).indexOf('<svg') === 0, co + ': rysunek ' + x.rys.typ);
      });
      // wynik nie pada w podpowiedzi (liczby od 10 w górę – mniejsze trafiają się w przykładach i jednostkach)
      // (pomijamy opcje – podpowiedź nazywa wszystkie bryły i linie – oraz zakupy, gdzie podpowiedź rozpisuje ceny z metek)
      if (!t.opcje && t.rodzaj !== 'pien-zlgr' && (t.pola.length > 1 || t.pola[0].odp >= 10)) {
        var wz = t.pola.length === 1 ? String(t.pola[0].odp) : ot, re = new RegExp('(^|[^\\d,:])' + wz.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\d,:]|\\s\\d)');
        // liczba podana w samym zadaniu (np. 6000 − 3000 = 3000, „przeszłaś 500 m” → zostało 500) może paść w podpowiedzi
        if (!re.test([t.polecenie, t.mowa, t.lewa || ''].join(' '))) ok(!napisy.some(function (s) { return re.test(s); }), co + ': podpowiedź podaje wynik ' + wz + ' – ' + napisy.filter(function (s) { return re.test(s); }).join(' | '));
      }
      return k;
    }
    function kat(p) { var a = Math.atan2(-(p[3] - p[1]), p[2] - p[0]) * 180 / Math.PI; a = ((a % 180) + 180) % 180; return a; }
    function rozn(a, b) { var d = Math.abs(a - b) % 180; return Math.min(d, 180 - d); }
    function ukladLinii(p, q) { var d = rozn(kat(p), kat(q)); return d < 1 ? 0 : Math.abs(d - 90) < 1 ? 1 : 2; }

    // ------------------------------------------------------------------
    grupa('Podstawa 2026: 💯 liczby do 10 000 (tysiac.js, poziom 4)');

    test('poziom 4: rozkład, porównanie, oś i rachunki zgadzają się z liczbami', function () {
      rowne(T.def('tysiac').nazwa, 'Liczby do 10 000');
      rowne(T.def('tysiac').poziomy[4].nazwa, 'Do 10 000');
      Object.keys(T.def('tysiac').rodzaje).forEach(function (r) {
        zTematu('tysiac', r, 4).forEach(function (t) {
          ok(t.p4, r + ': zadanie poziomu 4');
          if (r === 't-klocki') {
            ok(t.n >= 1000 && t.n <= 9999, 'czterocyfrowa ' + t.n);
            var c = String(t.n).split('').map(Number);
            rowne(liczbyPol(t), c, 'cyfry ' + t.n);
          }
          if (r === 't-porownaj') {
            ok(t.a >= 1000 && t.a <= 9999 && t.b >= 1000 && t.b <= 9999, 'zakres ' + t.a + ' ' + t.b);
            rowne(['<', '=', '>'][t.pola[0].odp], t.a < t.b ? '<' : t.a === t.b ? '=' : '>', t.lewa + ' ? ' + t.prawa);
          }
          if (r === 't-os') { ok(t.cel > t.od && t.cel < t.od + 10 * t.krok && t.cel <= 10000, 'cel na osi'); rowne((t.cel - t.od) % t.krok, 0); rowne(t.pola[0].odp, t.cel); }
          if (r === 't-rachunki') {
            var w = t.z === '+' ? t.a + t.b : t.a - t.b;
            rowne(t.pola[0].odp, w); ok(w > 0 && w <= 9999, 'wynik ' + w);
            ok(t.a % 100 === 0 && t.b % 100 === 0, 'pełne setki i tysiące: ' + t.a + ' ' + t.z + ' ' + t.b);
          }
          var k = wspolne(t, r + ' (4)');
          [].forEach.call(k.querySelectorAll('input.odp'), function (inp) { ok(+inp.maxLength >= String(t.pola[+inp.dataset.pole].odp).length, 'okienko mieści odpowiedź'); });
        });
      });
    });

    test('poziom 3: liczby z zerem w środku (305 obok 350); poziomy 1–3 bez tysięcy', function () {
      var zera = zTematu('tysiac', 't-klocki', 3, 200).filter(function (t) { return Math.floor(t.n / 10) % 10 === 0; }).length;
      ok(zera >= 20, 'zero w środku: ' + zera + ' na 200');
      var para = zTematu('tysiac', 't-porownaj', 3, 200).some(function (t) { return t.a % 10 !== 0 && Math.floor(t.a / 10) % 10 === 0 && t.b === Math.floor(t.a / 100) * 100 + (t.a % 10) * 10 || t.b % 10 !== 0 && Math.floor(t.b / 10) % 10 === 0 && t.a === Math.floor(t.b / 100) * 100 + (t.b % 10) * 10; });
      ok(para, 'para typu 305 i 350');
      [1, 2, 3].forEach(function (poz) { zTematu('tysiac', 't-klocki', poz, 40).forEach(function (t) { ok(t.n < 1000 && !t.p4, 'poziom ' + poz + ': ' + t.n); }); });
    });

    // ------------------------------------------------------------------
    grupa('Podstawa 2026: 📐 bryły i linie (bryly.js)');
    var BRYLA = { 'piłka': 'kula', 'pomarańcza': 'kula', 'globus': 'kula', 'puszka': 'walec', 'świeca': 'walec', 'bateria': 'walec', 'kostka do gry': 'sześcian', 'kostka lodu': 'sześcian', 'klocek z literą': 'sześcian', 'pudełko': 'prostopadłościan', 'cegła': 'prostopadłościan', 'kartonik soku': 'prostopadłościan' };
    var ILE = { 'Ile ścian ma sześcian?': 6, 'Ile ścian ma prostopadłościan?': 6, 'Ile rogów (wierzchołków) ma sześcian?': 8, 'Ile rogów (wierzchołków) ma prostopadłościan?': 8, 'Ile płaskich ścian ma walec?': 2, 'Ile rogów ma kula?': 0 };

    test('g-bryly: dobra odpowiedź z tabeli, nigdy sześcian i prostopadłościan razem', function () {
      ok(T.def('geometria').rodzaje['g-bryly'] && T.def('geometria').rodzaje['g-linie'], 'rodzaje w geometrii');
      ok(T.def('geometria').domyslne.rodzaje.indexOf('g-bryly') < 0 && T.def('geometria').domyslne.rodzaje.indexOf('g-linie') < 0, 'domyślny wybór bez zmian');
      rowne(Zagadki.NAZWY['g-bryly'], 'Bryły');
      [1, 2, 3].forEach(function (poz) {
        zTematu('geometria', 'g-bryly', poz).forEach(function (t) {
          // gdy dobra jest bryła kanciasta, nie ma w opcjach jej „brata” (sześcian jest też prostopadłościanem)
          if (t.opcje && (t.br === 'sześcian' || t.br === 'prostopadłościan') && t.wariant !== 'ktora') ok(!(t.opcje.indexOf('sześcian') >= 0 && t.opcje.indexOf('prostopadłościan') >= 0), 'dwie dobre odpowiedzi: ' + t.opcje.join(', '));
          if (t.wariant === 'rzecz') rowne(t.opcje[t.pola[0].odp], BRYLA[t.ob], t.ob);
          if (t.wariant === 'ktora') {
            var dobre = t.opcje.filter(function (n) { return BRYLA[n] === t.br; });
            rowne(dobre.length, 1, 'jedna rzecz o kształcie ' + t.br + ': ' + t.opcje.join(', '));
            rowne(t.opcje[t.pola[0].odp], dobre[0]);
            ok(!t.opcje.some(function (n) { return BRYLA[n] === 'sześcian'; }) || !t.opcje.some(function (n) { return BRYLA[n] === 'prostopadłościan'; }), 'sześcian i prostopadłościan razem: ' + t.opcje.join(', '));
          }
          if (t.wariant === 'opis') rowne(t.opcje[t.pola[0].odp], t.br);
          if (t.wariant === 'ile') rowne(t.pola[0].odp, ILE[t.polecenie], t.polecenie);
          if (t.wariant === 'toczy') { var nie = t.opcje.filter(function (n) { return n !== 'kula' && n !== 'walec'; }); rowne(nie.length, 1); rowne(t.opcje[t.pola[0].odp], nie[0]); }
          ok(poz === 3 || t.wariant === 'rzecz' || t.wariant === 'ktora', 'poziom ' + poz + ': ' + t.wariant);
          wspolne(t, 'g-bryly ' + t.wariant);
        });
      });
    });

    test('g-linie: odpowiedź z kątów na rysunku; na kratkach jeden równoległy i jeden prostopadły', function () {
      [1, 2, 3].forEach(function (poz) {
        zTematu('geometria', 'g-linie', poz).forEach(function (t) {
          var L = t.lin, odp = t.pola[0].odp;
          if (L.typ === 'jedna') {
            rowne(poz, 1);
            var a = kat(L.p), oczek = Math.abs(a - 90) < 0.5 ? 0 : a < 0.5 || a > 179.5 ? 1 : 2;
            rowne(odp, oczek, 'kąt ' + a);
            if (oczek === 2) ok(rozn(a, 0) >= 20 && rozn(a, 90) >= 20, 'ukośna wyraźnie ukośna: ' + a);
            L.p.forEach(function (v, i) { ok(v >= 3 && v <= (i % 2 ? 167 : 237), 'na kartce'); });
          } else if (L.typ === 'dwie') {
            rowne(odp, ukladLinii(L.p, L.q), 'kąty ' + kat(L.p) + ' ' + kat(L.q));
            if (odp === 2) ok(rozn(kat(L.p), kat(L.q)) >= 25 && rozn(kat(L.p), kat(L.q)) <= 65, 'ani to, ani to – wyraźnie');
            L.p.concat(L.q).forEach(function (v, i) { ok(v >= 0 && v <= (i % 2 ? 170 : 240), 'na kartce ' + v); });
          } else if (L.typ === 'scena') {
            rowne(poz, 3);
            var e = Bryly.SCENY[L.scena]();
            rowne(odp, ukladLinii(e[L.a], e[L.b]), L.scena + ': ' + L.a + ' i ' + L.b);
          } else {
            rowne(poz, 3);
            var c = L.odc[0], nieb = L.odc.slice(1);
            var rown = nieb.filter(function (s) { return s.vx * c.vy - s.vy * c.vx === 0; }), prost = nieb.filter(function (s) { return s.vx * c.vx + s.vy * c.vy === 0; });
            rowne(rown.length, 1, 'jeden równoległy'); rowne(prost.length, 1, 'jeden prostopadły');
            rowne(t.opcje[odp], (L.pyt === 'równoległy' ? rown : prost)[0].et, L.pyt);
            ok((rown[0].x - c.x) * c.vy - (rown[0].y - c.y) * c.vx !== 0, 'równoległy nie leży na przedłużeniu czerwonego');
            L.odc.forEach(function (s) { ok(s.x >= 0 && s.x + s.vx >= 0 && s.x <= 8 && s.x + s.vx <= 8 && s.y >= 0 && s.y + s.vy >= 0 && s.y <= 6 && s.y + s.vy <= 6, 'na siatce'); });
          }
          wspolne(t, 'g-linie ' + L.typ);
        });
      });
    });

    // ------------------------------------------------------------------
    grupa('Podstawa 2026: 📏 km, l, t i szacowanie (podstawa.js)');

    test('miary-km, miary-ml, miary-t: odpowiedź policzona z liczb w zadaniu, 1 km = 1000 m', function () {
      ['miary-km', 'miary-ml', 'miary-t'].forEach(function (r) {
        var wid = {};
        [1, 2, 3].forEach(function (poz) {
          zTematu('miary', r, poz, 60).forEach(function (t) {
            var o = liczbyPol(t), oczek;
            wid[t.wariant] = 1;
            if (t.wariant === 'pol') oczek = [500];
            else if (t.wariant === 'cw') oczek = [250];
            else if (t.wariant === 'brak') { oczek = [1000 - t.x]; ok(t.polecenie.indexOf(String(t.x)) >= 0, 'x w treści'); }
            else if (t.wariant === 'naDuze') { oczek = [t.n / 1000]; ok(t.n % 1000 === 0); }
            else if (t.wariant === 'naMale') { oczek = [t.n * 1000]; ok(poz > 1 || t.n === 1, 'poziom 1: „1 km = ? m”'); }
            else if (t.wariant === 'naDwie') oczek = [Math.floor(t.n / 1000), t.n % 1000];
            else if (t.wariant === 'razem') { oczek = [Math.floor((t.a + t.b) / 1000), (t.a + t.b) % 1000]; ok(t.polecenie.indexOf(String(t.a)) >= 0 && t.polecenie.indexOf(String(t.b)) >= 0, 'a i b w treści'); }
            else { oczek = [t.litry * 1000 / t.sz]; ok(Number.isInteger(oczek[0]), 'całe szklanki'); }
            rowne(o, oczek, r + ' ' + t.wariant + ': ' + t.polecenie);
            o.forEach(function (v) { ok(Number.isInteger(v) && v >= 0 && v <= (t.wariant === 'naMale' ? 9999 : 999), 'mieści się w okienku: ' + v); });
            if (t.n && t.wariant !== 'naMale' && t.wariant !== 'naDuze') ok(t.polecenie.indexOf(String(t.n)) >= 0 || t.wariant === 'razem', 'liczba w treści');
            if (poz < 3 && (t.wariant === 'brak' || t.wariant === 'naDwie')) rowne((t.x || t.n) % 100, 0, 'poziomy 1–2: pełne setki');
            wspolne(t, r + ' ' + t.wariant);
          });
        });
        ok(wid.naMale && wid.naDwie && wid.brak && wid.pol, r + ': są różne warianty – ' + Object.keys(wid).join(', '));
      });
    });

    var SZAC = { 'Ile wysokości mają drzwi?': '2 m', 'Jak długi jest nowy ołówek?': '15 cm', 'Jak długie jest boisko do piłki nożnej?': '100 m', 'Jak daleko jest z Warszawy do Krakowa?': '300 km',
      'Ile wzrostu ma dorosły człowiek?': '170 cm', 'Jak długo myjesz zęby?': '2 minuty', 'Ile trwa lekcja w szkole?': '45 minut', 'Ile trwa mrugnięcie okiem?': 'mniej niż sekundę',
      'Ile trwa noc, kiedy śpisz?': '10 godzin', 'Ile trwają wakacje letnie?': '2 miesiące', 'Ile waży tornister z książkami?': '4 kg', 'Ile waży samochód osobowy?': '1 t', 'Ile waży słoń?': '5 t',
      'Ile waży kostka masła?': '20 dag', 'Ile wody mieści się w wiadrze?': '10 l', 'Ile soku mieści się w szklance?': '250 ml', 'Ile wody mieści się w wannie?': '150 l', 'Ile mleka jest w kartonie?': '1 l',
      'Ile waży jabłko?': '20 dag', 'Ile waży kromka chleba?': '30 g', 'Ile syropu mieści się w łyżeczce?': '5 ml', 'Jak gruba jest moneta 1 zł?': '2 mm', 'Jak daleko zajdziesz pieszo w kwadrans?': '1 km' };
    test('miary-szacuj: dobra odpowiedź z tabeli, 3 opcje, poziom 1 tylko długość i czas', function () {
      [1, 2, 3].forEach(function (poz) {
        zTematu('miary', 'miary-szacuj', poz).forEach(function (t) {
          var pyt = t.polecenie.replace(/\u00a0/g, ' ');   // „moneta 1 zł” – w poleceniu twarda spacja
          ok(SZAC[pyt], 'znane pytanie: ' + pyt);
          rowne(t.opcje[t.pola[0].odp], SZAC[pyt], pyt);
          rowne(t.opcje.length, 3);
          if (poz === 1) ok(t.dz === 'dl' || t.dz === 'cz', 'poziom 1: ' + t.dz);
          wspolne(t, 'szacuj');
        });
      });
    });

    // ------------------------------------------------------------------
    grupa('Podstawa 2026: 🕐 zamiana czasu i rozkład jazdy (podstawa.js)');

    // Odpowiedź z napisu po lewej stronie (niezależnie od generatora)
    function zamiana(t) {
      var s = t.lewa, m;
      if (s === 'pół godziny') return [30];
      if (s === 'kwadrans') return [15];
      if ((m = s.match(/^1 doba (\d+) h$/))) return [24 + +m[1]];
      if ((m = s.match(/^(\d+) (doba|doby|dób)$/))) return [24 * m[1]];
      if ((m = s.match(/^(\d+) h (\d+) min$/))) return [60 * m[1] + +m[2]];
      if ((m = s.match(/^(\d+) h$/))) return [60 * m[1]];
      if ((m = s.match(/^(\d+) min$/))) return t.jedn.length === 1 ? [60 * m[1]] : [Math.floor(m[1] / 60), m[1] % 60];
      if ((m = s.match(/^(\d+) s$/))) return [Math.floor(m[1] / 60), m[1] % 60];
      return null;
    }
    test('zegar-zamiana: odpowiedź policzona z napisu, mieści się w okienku', function () {
      [1, 2, 3, 4, 5].forEach(function (poz) {
        zTematu('zegar', 'zegar-zamiana', poz).forEach(function (t) {
          var o = zamiana(t);
          ok(o, 'znany zapis: ' + t.lewa);
          rowne(liczbyPol(t), o, t.lewa);
          liczbyPol(t).forEach(function (v) { ok(v >= 0 && v <= 999, 'okienko ' + v); });
          if (t.jedn.length === 2) ok(t.pola[1].odp > 0 && t.pola[1].odp < 60, 'reszta mniejsza niż 60');
          var hp = wspolne(t, 'zegar-zamiana ' + t.lewa) && T.def('zegar').podpowiedz(t);
          ok(hp.kroki.length >= 3, 'podpowiedź zegara ma ≥ 3 kroki');
        });
      });
    });
    test('zegar-rozklad: najbliższy odjazd, czas jazdy i czekania z rozkładu', function () {
      [1, 2, 3, 4, 5].forEach(function (poz) {
        zTematu('zegar', 'zegar-rozklad', poz).forEach(function (t) {
          var K = t.kursy;
          for (var i = 1; i < K.length; i++) ok(K[i][0] > K[i - 1][0] && K[i][1] > K[i - 1][1], 'kursy po kolei');
          K.forEach(function (k) { ok(k[1] > k[0] && k[1] < 24 * 60, 'przyjazd po odjeździe'); if (poz <= 2) rowne(k[0] % 30, 0, 'poziom ' + poz + ': pełne i wpół do'); });
          if (t.wariant === 'jazda') { var j = K.filter(function (k) { return t.polecenie.indexOf(Podstawa.hm(k[0]) + '?') >= 0; })[0]; ok(j, 'odjazd z treści'); rowne(t.pola[0].odp, j[1] - j[0]); }
          else {
            ok(t.polecenie.indexOf(Podstawa.hm(t.ty)) >= 0, 'godzina z treści');
            var nast = K.filter(function (k) { return k[0] > t.ty; })[0];
            ok(nast && K[0][0] < t.ty, 'przychodzisz między odjazdami');
            if (t.wariant === 'najblizszy') rowne(liczbyPol(t), [Math.floor(nast[0] / 60), nast[0] % 60]);
            else rowne(t.pola[0].odp, nast[0] - t.ty);
          }
          ok(T.def('zegar').podpowiedz(t).kroki.length >= 3, 'podpowiedź zegara ma ≥ 3 kroki');
          wspolne(t, 'zegar-rozklad ' + t.wariant);
        });
      });
    });

    // ------------------------------------------------------------------
    grupa('Podstawa 2026: 💰 metka i złote z groszami (podstawa.js)');

    function cenaZTekstu(s) { var m = s.match(/(\d+),(\d\d)\szł/); return m ? 100 * m[1] + +m[2] : null; }
    function kwotaZTekstu(s) { var m = s.match(/(?:(\d+)\szł)?\s?(?:(\d+)\sgr)?/); return m ? 100 * (+m[1] || 0) + (+m[2] || 0) : null; }
    test('pien-cena: złote i grosze z metki i odwrotnie (grosze dwiema cyframi)', function () {
      [1, 2, 3, 4, 5].forEach(function (poz) {
        zTematu('pieniadze', 'pien-cena', poz).forEach(function (t) {
          var g = t.wariant === 'metka' ? cenaZTekstu(t.polecenie) : kwotaZTekstu(t.polecenie.replace('Zapisz cenę ', ''));
          rowne(g, t.g, t.polecenie);
          rowne(liczbyPol(t), [Math.floor(g / 100), g % 100]);
          if (poz <= 2) ok(g % 100 === 0 || g % 100 === 50, 'poziomy 1–2: bez drobnych groszy');
          ok(g > 0 && g < 10000, 'kwota ' + g);
          if (t.wariant === 'zapis') {
            var k = T.karta(t, 0), gr = k.querySelectorAll('input.odp')[1];
            ok(gr.dataset.dwie, 'grosze dwiema cyframi (4,05)');
            rowne(T.odpowiedzTekst(t), Podstawa.cenaTekst(g));
          }
          wspolne(t, 'pien-cena ' + t.wariant);
        });
      });
    });
    test('twarda spacja między liczbą a jednostką w poleceniach', function () {
      [['miary', 'miary-km', 2], ['miary', 'miary-ml', 3], ['pieniadze', 'pien-cena', 4], ['pieniadze', 'pien-zlgr', 4], ['dwucyfrowe', 'dw-tresc', 3]].forEach(function (z) {
        zTematu(z[0], z[1], z[2], 20).forEach(function (t) { ok(!/\d (km|m|ml|l|t|kg|zł|gr)(?![A-Za-ząćęłńóśźż])/.test(t.polecenie), 'zwykła spacja: ' + t.polecenie); });
      });
    });
    test('pien-zlgr: razem, razy, różnica – złote i grosze osobno', function () {
      [1, 2, 3, 4, 5].forEach(function (poz) {
        zTematu('pieniadze', 'pien-zlgr', poz).forEach(function (t) {
          var c = t.rzeczy.map(function (r) { return r[1]; }), w = t.wariant === 'razem' ? c[0] + c[1] : t.wariant === 'razy' ? c[0] * t.n : Math.abs(c[0] - c[1]);
          rowne(t.pola[0].odp * 100 + t.pola[1].odp, w, t.polecenie);
          ok(t.pola[1].odp < 100, 'groszy mniej niż 100');
          if (poz <= 2) { rowne(t.wariant, 'razem'); c.forEach(function (g) { ok(g % 100 === 0 || g % 100 === 50, 'poziom ' + poz + ': ' + g); }); }
          if (poz === 3) {
            if (t.wariant === 'razem') ok(c[0] % 100 + c[1] % 100 < 100, 'poziom 3: bez przejścia przez złotówkę');
            if (t.wariant === 'razy') ok(c[0] % 100 * t.n < 100, 'poziom 3: bez przejścia');
            if (t.wariant === 'roznica') ok(Math.max(c[0], c[1]) % 100 >= Math.min(c[0], c[1]) % 100, 'poziom 3: bez rozmieniania');
          }
          wspolne(t, 'pien-zlgr ' + t.wariant);
        });
      });
    });

    // ------------------------------------------------------------------
    grupa('Podstawa 2026: ✖️ mnożenie i dzielenie w pamięci (dwucyfrowe.js)');

    test('temat dwucyfrowe: rejestracja, kafelek na liście, poziomy', function () {
      ok(T.jest('dwucyfrowe'), 'temat');
      ok(T.KOLEJNOSC_DZIALOW.indexOf('btn-temat-dwucyfrowe') >= 0, 'kafelek w kolejności');
      rowne(Object.keys(T.def('dwucyfrowe').poziomy).length, 3);
    });
    test('dw-mnoz i dw-dziel: liczby dwucyfrowe, przez 2, 3, 5, 10, wynik naturalny, poziomy', function () {
      [1, 2, 3].forEach(function (poz) {
        zTematu('dwucyfrowe', 'dw-mnoz', poz, 60).forEach(function (t) {
          var m = t.lewa.match(/^(\d+) × (\d+)$/), x = +m[1], y = +m[2], a = Math.max(x, y) >= 10 && Math.min(x, y) <= 10 ? (y === 10 && x < 10 ? y : x) : x;
          rowne(t.pola[0].odp, x * y, t.lewa);
          ok([2, 3, 5, 10].indexOf(t.b) >= 0 && t.a >= 10 && t.a <= 99, 'dwucyfrowa razy 2, 3, 5, 10: ' + t.lewa);
          if (poz === 1 && t.b !== 10) ok(t.a % 10 === 0 || ((t.a % 10) * t.b < 10 && Math.floor(t.a / 10) * t.b < 10), 'poziom 1 łatwe: ' + t.lewa);
          if (poz === 2 && t.b !== 10) ok(t.a * t.b <= 100 && (t.a % 10) * t.b >= 10, 'poziom 2 z rozkładem do 100: ' + t.lewa);
          wspolne(t, 'dw-mnoz ' + t.lewa);
        });
        zTematu('dwucyfrowe', 'dw-dziel', poz, 60).forEach(function (t) {
          var m = t.lewa.match(/^(\d+) : (\d+)$/), a = +m[1], b = +m[2];
          ok(a >= 10 && a <= 99 && [2, 3, 5, 10].indexOf(b) >= 0, 'dzielna dwucyfrowa: ' + t.lewa);
          rowne(a % b, 0, 'bez reszty'); rowne(t.pola[0].odp, a / b, t.lewa);
          if (poz === 2 && b !== 10) ok(a / b >= 10 && (a / b) % 10 * b >= 10, 'poziom 2 z rozkładem: ' + t.lewa);
          wspolne(t, 'dw-dziel ' + t.lewa);
        });
      });
    });
    test('dw-tresc: mnożenie, podział i mieszczenie – wynik z liczb w treści', function () {
      var typy = {};
      [1, 2, 3].forEach(function (poz) {
        zTematu('dwucyfrowe', 'dw-tresc', poz, 60).forEach(function (t) {
          typy[t.znacz] = 1;
          ok(t.polecenie.indexOf(String(t.a)) >= 0 && t.polecenie.indexOf(String(t.b)) >= 0 || t.znacz === 'mieszczenie' && t.nr === 1 && t.b === 2, 'liczby w treści: ' + t.polecenie);
          rowne(t.pola[0].odp, t.znacz === 'mnozenie' ? t.a * t.b : t.a / t.b, t.polecenie);
          ok(Number.isInteger(t.pola[0].odp), 'wynik naturalny');
          if (t.znacz === 'podzial') ok(/po równo/.test(t.polecenie) || /równ/.test(t.polecenie), 'podział: po równo');
          if (t.znacz === 'mieszczenie') ok(/po \d|w pary|ma 2 koła|po 2/.test(t.polecenie), 'mieszczenie: po ile');
          wspolne(t, 'dw-tresc ' + t.znacz);
        });
      });
      ok(typy.mnozenie && typy.podzial && typy.mieszczenie, 'wszystkie trzy znaczenia');
    });

    // ------------------------------------------------------------------
    grupa('Podstawa 2026: wydruk, klucz i pokazane rozwiązanie');

    test('nowe rodzaje: kartka z pustymi okienkami, klucz z odpowiedziami, karta z rozwiązaniem', function () {
      var zestawy = [['tysiac', ['t-klocki', 't-porownaj', 't-os', 't-rachunki'], 4], ['geometria', ['g-bryly', 'g-linie'], 3], ['miary', ['miary-km', 'miary-ml', 'miary-t', 'miary-szacuj'], 2],
        ['zegar', ['zegar-zamiana', 'zegar-rozklad'], 4], ['pieniadze', ['pien-cena', 'pien-zlgr'], 4], ['dwucyfrowe', ['dw-mnoz', 'dw-dziel', 'dw-tresc'], 3]];
      zestawy.forEach(function (z) {
        var u = T.ustawieniaSesji({ id: z[0], rodzaje: z[1], poziom: z[2], liczba: T.liczby(T.def(z[0])).slice(-1)[0] }, false);
        var ark = Druk.przygotuj(u, { numer: 2468 }), kont = document.createElement('div');
        Druk.zbuduj(kont, ark, { klucz: true, tytul: 'Test' });
        var uczen = kont.querySelector('.kartka'), klucz = kont.querySelector('.kartka-klucz');
        ok([].every.call(uczen.querySelectorAll('input'), function (x) { return x.value === ''; }), z[0] + ': puste okienka');
        rowne(uczen.querySelectorAll('.tm-opcja.wybrana').length, 0, z[0] + ': nic nie zaznaczone na kartce');
        ark[0].zadania.forEach(function (t, i) {
          var k = klucz.querySelectorAll('.tm-karta')[i];
          if (t.opcje) rowne(k.querySelectorAll('.tm-opcja.wybrana').length, 1, z[0] + ' ' + t.rodzaj + ': opcja w kluczu');
          [].forEach.call(k.querySelectorAll('input'), function (inp) { ok(inp.value !== '', z[0] + ' ' + t.rodzaj + ': odpowiedź w kluczu'); });
          bez(Druk.odpowiedz(t), z[0] + ' druk');
        });
        // karta z pokazanym rozwiązaniem (jak po „Pokaż rozwiązanie”)
        var s = Session.nowa('Test', u);
        s.zadania.forEach(function (t, nr) {
          t.pola.forEach(function (p) { p.w = p.odp; p.dobre = true; });
          t.rozwiazane = true;
          var k = Zagadki.karta(t, nr);
          T.odswiez(k, t);
          bez(k.textContent, z[0] + ' ' + t.rodzaj + ' rozwiązana');
          if (t.opcje) rowne(k.querySelectorAll('.tm-opcja.wybrana').length, 1, t.rodzaj + ': wybrana dobra opcja');
          [].forEach.call(k.querySelectorAll('input.odp'), function (inp) { ok(inp.value !== '', t.rodzaj + ': wpisane rozwiązanie'); });
        });
      });
    });
  };
})();
