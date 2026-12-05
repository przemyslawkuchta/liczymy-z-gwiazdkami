/* big-puzzles.js – duże zagadki: osobny tryb „🧩 Duża zagadka” (zmiana rodzica po etapie 5, 05.12.2026).
   Jedna duża zagadka = jedna sesja z jednym zadaniem (t.zagadka = true, t.duza = typ) o wielu polach.
   Punkty liczone za każde pole osobno (Session.sprawdz): dobrze od razu 1, po poprawce 0. Podpowiedź pokazuje
   jedno miejsce (pole albo domek) – tylko pola, których dotyczy (h.polaPodp), dostają 0,5.
   Liczby zgodne z wybranymi działaniami i zakresami (te same zasady co małe zagadki – Zagadki.wew).
   Wielkość (ust.poziom): 1 mała, 2 średnia, 3 duża. */
(function () {
  'use strict';

  var Z = window.Zagadki, W = Z.wew;
  var RAZY = W.RAZY, MI = W.MI, ma = W.ma, li = W.li, los = W.los, D = W.D, J = W.J;
  function el(tag, at, dz) { return Util.el(tag, at, dz); }
  function krok(tekst, rys, zapis) { return W.krok(tekst, rys, zapis); }

  var Duze = {};
  Duze.TYPY = ['piramida', 'waz', 'krzyzowka', 'rodzina', 'dopelnianie', 'porownanie'];
  Duze.NAZWY = {
    piramida: 'Duża piramida',
    waz: 'Długi wąż',
    krzyzowka: 'Krzyżówka liczbowa',
    rodzina: 'Rodziny działań',
    dopelnianie: 'Schodki dopełniania',
    porownanie: 'Wielkie porównywanie'
  };
  Duze.OPIS = {
    piramida: 'wiele cegiełek – dodawanie i odejmowanie w jednej piramidzie',
    waz: 'długi wąż: działanie na każdej strzałce',
    krzyzowka: 'działania w rzędach i w kolumnach, wspólne kratki',
    rodzina: 'kilka domków, w każdym 4 działania',
    dopelnianie: 'po schodkach do pełnej dziesiątki i do celu',
    porownanie: 'cała plansza znaków <, >, ='
  };
  Duze.SYMBOL = { piramida: '🧱', waz: '🐍', krzyzowka: '#️⃣', rodzina: '🏠', dopelnianie: '🪜', porownanie: '⚖️' };
  Duze.WIELKOSC = { 1: 'mała', 2: 'średnia', 3: 'duża' };
  // rodzaj zadania to 'd-' + typ; nazwy także w Zagadki.NAZWY (nagłówki, podsumowanie)
  Duze.TYPY.forEach(function (t) { Z.NAZWY['d-' + t] = Duze.NAZWY[t]; });

  function duza(typ, dane, odp, klucz) {
    var t = W.zagadka('d-' + typ, dane, odp, klucz);
    t.duza = typ;
    t.pola.forEach(function (p) { p.pr = 0; p.pkt = null; });   // pr – błędne sprawdzenia pola, pkt – punkty pola
    return t;
  }
  function pierwszePole(t) {
    for (var j = 0; j < t.pola.length; j++) if (!t.pola[j].dobre) return j;
    return 0;
  }
  function pola(odp) { return odp.map(function (o) { return { odp: o, w: null, dobre: false, zle: false, wyk: [] }; }); }

  // ================================================================== 1. DUŻA PIRAMIDA

  function dwumian(n) {
    var w = [1];
    for (var i = 1; i < n; i++) { var nw = [1]; for (var j = 1; j < i; j++) nw.push(w[j - 1] + w[j]); nw.push(1); w = nw; }
    return w;
  }
  function bezPrzekroczen(rz) {
    for (var r = 0; r < rz.length - 1; r++) for (var j = 0; j < rz[r].length - 1; j++) if (W.przekracza(rz[r][j], rz[r][j + 1])) return false;
    return true;
  }
  // Dół piramidy dodawania o n cegiełkach: góra ≤ Zg (i nie za mała), najwyżej 1–2 jedynki.
  function dolSum(n, Zg, bez) {
    var suma = 0;
    dwumian(n).forEach(function (x) { suma += x; });
    for (var proba = 0; proba < 6000; proba++) {
      var maks = Math.max(2, Math.floor(Zg / suma * 1.7)), dol = [];
      for (var i = 0; i < n; i++) dol.push(li(1, maks));
      var rz = W.wartosciPiramidy(dol, false), gora = rz[rz.length - 1][0];
      if (gora > Zg || gora < Math.min(Zg * 0.5, 10)) continue;
      if (dol.filter(function (x) { return x === 1; }).length > (n >= 5 ? 2 : 1)) continue;
      if (bez && !bezPrzekroczen(rz)) continue;
      return dol;
    }
    return null;
  }
  // Ile cegiełek na dole: wielkość 1/2/3 → 4/5/6, ale tylko tyle, ile pozwala zakres
  // (góra to ok. 2^(n−1) × średnia z dołu, więc przy „do 20” najwyżej 4, przy „do 100” – 6).
  Duze.dolPiramidy = function (Zg, wielkosc) {
    var maxN = 3;
    for (var n = 6; n >= 3; n--) if (Math.pow(2, n - 1) * 2.5 <= Zg) { maxN = n; break; }
    return Math.max(3, Math.min(3 + wielkosc, maxN));
  };

  function komorkiPiramidy(rz, znane) {
    var mapa = {}, komorki = [], odp = [];
    znane.forEach(function (k) { mapa[k.join(',')] = true; });
    for (var r = rz.length - 1; r >= 0; r--) {
      var wiersz = [];
      rz[r].forEach(function (v, i) {
        var c = { v: v, r: r, i: i };
        if (!mapa[r + ',' + i]) { c.p = odp.length; odp.push(v); }
        wiersz.push(c);
      });
      komorki.push(wiersz);
    }
    return { komorki: komorki, odp: odp };
  }

  function genPiramida(u, w) {
    var tylkoRazy = !ma(u, 'dodawanie') && !ma(u, 'odejmowanie');
    if (tylkoRazy) {
      // iloczyny szybko rosną – przy samym mnożeniu piramida ma 3 cegiełki na dole (jak mała), trudność to mniej znanych na dole
      var kand = W.dolPiramidyRazy(u);
      if (kand.length) {
        for (var p = 0; p < 300; p++) {
          var d = los(kand), rz0 = W.wartosciPiramidy(d, true), kom = Util.tasuj(W.wszystkieKomorki(rz0));
          var zn = w === 1 || p > 250 ? [[0, 0], [0, 1], [0, 2]] : kom.slice(0, 3);
          var kr = W.rozwiazPiramide(rz0, zn, true);
          if (!kr) continue;
          if (w > 1 && p <= 250 && kr.filter(function (k) { return k.op === ':'; }).length < w - 1) continue;
          var kk = komorkiPiramidy(rz0, zn);
          return duza('piramida', { razy: true, komorki: kk.komorki, kroki: kr }, kk.odp, d.join(','));
        }
      }
      u = W.ZAPAS;
    }
    var Zg = W.zakresDO(u), bez = W.bezProgu(u), odj = ma(u, 'odejmowanie');
    for (var n = Duze.dolPiramidy(Zg, w); n >= 3; n--) {
      for (var proba = 0; proba < 12; proba++) {
        var dol = dolSum(n, Zg, bez);
        if (!dol) break;
        var rz = W.wartosciPiramidy(dol, false), znane = dol.map(function (_, i) { return [0, i]; }), kroki = W.rozwiazPiramide(rz, znane, false);
        if (odj) {
          // znane cegiełki rozrzucone – część trzeba policzyć odejmowaniem
          var wszystkie = W.wszystkieKomorki(rz), pol = wszystkie.length - n, najlepsze = null, ileMi = -1;
          var cel = Math.max(1, Math.ceil(pol / 3));
          for (var k = 0; k < 2500 && ileMi < cel; k++) {
            var zb = Util.tasuj(wszystkie.slice()).slice(0, n), kr2 = W.rozwiazPiramide(rz, zb, false);
            if (!kr2) continue;
            var m = kr2.filter(function (x) { return x.op === MI; }).length;
            if (m > ileMi) { ileMi = m; najlepsze = { zn: zb, kr: kr2 }; }
          }
          if (!najlepsze || ileMi < 1) continue;
          znane = najlepsze.zn; kroki = najlepsze.kr;
        }
        var kp = komorkiPiramidy(rz, znane);
        return duza('piramida', { razy: false, komorki: kp.komorki, kroki: kroki }, kp.odp, dol.join(','));
      }
    }
    return null;
  }

  function kartaPiramida(t, i, k) { W.KARTY.piramida(t, i, k); }

  // Podpowiedź: piramida z tym, co już dobrze wpisane – pierwszy krok wskazuje cegiełkę do policzenia.
  function podpPiramida(s, nr, t) {
    var rz = [], znane = [];
    t.komorki.forEach(function (w) { w.forEach(function (c) { (rz[c.r] = rz[c.r] || [])[c.i] = c.v; }); });
    var kom = t.komorki.map(function (w) {
      return w.map(function (c) {
        var n = { v: c.v, r: c.r, i: c.i };
        if (c.p != null && !t.pola[c.p].dobre) n.p = c.p; else znane.push([c.r, c.i]);
        return n;
      });
    });
    var kroki = W.rozwiazPiramide(rz, znane, t.razy) || t.kroki;
    var sub = { rodzaj: 'piramida', razy: t.razy, komorki: kom, kroki: kroki, pola: t.pola };
    var h = W.PODP.piramida({ zadania: [sub] }, 0, sub);
    var cel = kroki[0].cel;
    h.wynikTekst = rz[cel[0]][cel[1]] + ' – w zaznaczonej cegiełce';
    t.komorki.forEach(function (w) { w.forEach(function (c) { if (c.r === cel[0] && c.i === cel[1] && c.p != null) h.polaPodp = [c.p]; }); });
    return h;
  }

  // ================================================================== 2. DŁUGI WĄŻ

  Duze.DLUGOSC_WEZA = { 1: 8, 2: 12, 3: 16 };
  // Gdy wybranymi działaniami nie da się zrobić długiego węża (np. samo dodawanie do 20 – liczby tylko rosną),
  // wąż „wraca” działaniem odwrotnym w tym samym zakresie; przy samym mnożeniu – dodawaniem i odejmowaniem do 100.
  function uzupelnijDzialania(u) {
    var uu = Util.kopia(u);
    if (!ma(u, 'dodawanie') && !ma(u, 'odejmowanie')) {
      uu.dzialania = u.dzialania.concat(['dodawanie', 'odejmowanie']);
      uu.dodawanie = { zakres: 100, przekroczenie: true };
      uu.odejmowanie = { zakres: 100, przekroczenie: true };
    } else if (!ma(u, 'odejmowanie')) {
      uu.dzialania = u.dzialania.concat(['odejmowanie']);
      uu.odejmowanie = Util.kopia(u.dodawanie);
    } else if (!ma(u, 'dodawanie')) {
      uu.dzialania = u.dzialania.concat(['dodawanie']);
      uu.dodawanie = Util.kopia(u.odejmowanie);
    }
    return uu;
  }

  function genWaz(u, w) {
    var dl = Duze.DLUGOSC_WEZA[w], ch = null, k;
    for (k = 0; k < 8 && !ch; k++) ch = W.lancuchDlugosci(u, dl);
    var uu = uzupelnijDzialania(u);
    for (k = 0; k < 8 && !ch; k++) ch = W.lancuchDlugosci(uu, dl);
    for (var d = dl - 2; d >= 4 && !ch; d -= 2) ch = W.lancuchDlugosci(uu, d);
    if (!ch) ch = W.lancuchDlugosci(W.ZAPAS, dl);
    if (!ch) return null;
    var klucz = ch.start + ch.kroki.map(function (x) { return x.znak + x.k; }).join('');
    return duza('waz', { start: ch.start, kroki: ch.kroki.map(function (x) { return { znak: x.znak, k: x.k }; }) }, ch.kroki.map(function (x) { return x.v2; }), klucz);
  }

  Duze.W_RZEDZIE = 4;   // kółek w jednym rzędzie węża (rzędy idą na zmianę w prawo i w lewo)
  Duze.pozycjaWeza = function (j) {
    var P = Duze.W_RZEDZIE, q = Math.floor(j / P), m = j % P;
    return { q: q, row: 2 * q + 1, col: (q % 2 ? 2 * (P - 1 - m) : 2 * m) + 1 };
  };

  function kartaWaz(t, i, k) {
    var P = Duze.W_RZEDZIE, n = t.kroki.length + 1, g = el('div', { class: 'dz-waz' });
    g.style.gridTemplateColumns = 'repeat(' + (2 * P - 1) + ', auto)';
    for (var j = 0; j < n; j++) {
      var p = Duze.pozycjaWeza(j);
      var wezel = el('div', { class: 'zg-wezel' + (j === 0 ? ' zg-start' : j === n - 1 ? ' dz-ogon' : '') },
        [j === 0 ? W.liczbaEl(t.start) : W.poleEl(t, i, j - 1, 'kółko ' + j + ' w wężu')]);
      wezel.style.gridRow = p.row; wezel.style.gridColumn = p.col;
      g.appendChild(wezel);
      if (j === n - 1) break;
      var s = t.kroki[j], p2 = Duze.pozycjaWeza(j + 1), a;
      if (p2.q === p.q) {
        a = el('div', { class: 'zg-strzalka' }, [el('span', { class: 'zg-op', text: s.znak + s.k }), el('span', { class: 'zg-grot', text: p.q % 2 ? '⟵' : '⟶' })]);
        a.style.gridRow = p.row; a.style.gridColumn = Math.min(p.col, p2.col) + 1;
      } else {
        a = el('div', { class: 'zg-strzalka dz-w-dol' }, [el('span', { class: 'zg-grot', text: '↓' }), el('span', { class: 'zg-op', text: s.znak + s.k })]);
        a.style.gridRow = p.row + 1; a.style.gridColumn = p.col;
      }
      g.appendChild(a);
    }
    k.appendChild(g);
  }

  // Podpowiedź: krótki kawałek węża od pierwszego niewypełnionego kółka (1–2 strzałki).
  function podpWaz(s, nr, t) {
    var j = pierwszePole(t), start = j ? t.pola[j - 1].odp : t.start, kr = t.kroki.slice(j, j + 2);
    var sub = { rodzaj: 'lancuch', start: start, kroki: kr, pola: pola(kr.map(function (_, m) { return t.pola[j + m].odp; })) };
    var h = W.PODP.lancuch({ zadania: [sub] }, 0, sub);
    h.wynikTekst = start + ' ' + kr[0].znak + ' ' + kr[0].k + ' = ' + t.pola[j].odp;
    h.polaPodp = [j];
    return h;
  }

  // ================================================================== 3. KRZYŻÓWKA LICZBOWA

  // Kratki 3 × 3 (0…8): w każdym rzędzie i w każdej kolumnie działanie „x ○ y = z”.
  Duze.ROWNANIA = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];   // rzędy 0–2, kolumny 0–2
  function dzialanieOk(u, op, x, y) {
    if (op === '+') return W.dodOk(u, x, y);
    if (op === MI) return W.odjOk(u, x, y);
    return x >= 1 && y >= 1 && !(x === 1 && y === 1) && W.mnozenieOk(u, x, y);   // bez zera – brakująca liczba ma być jedna
  }
  function wynikOp(op, x, y) { return op === '+' ? x + y : op === MI ? x - y : x * y; }
  Duze.dzialanieOk = dzialanieOk;

  // Krok po kroku: działanie z jedną pustą kratką → liczymy ją. Zwraca kroki { e, cel } albo null.
  Duze.rozwiazKrzyzowke = function (znane) {
    var zn = {}, kroki = [], zmiana = true;
    znane.forEach(function (c) { zn[c] = true; });
    while (zmiana) {
      zmiana = false;
      Duze.ROWNANIA.forEach(function (r, e) {
        var puste = r.filter(function (c) { return !zn[c]; });
        if (puste.length === 1) { zn[puste[0]] = true; kroki.push({ e: e, cel: puste[0] }); zmiana = true; }
      });
    }
    return Object.keys(zn).length === 9 ? kroki : null;
  };

  function jednaKrzyzowka(u, juz) {
    var ops = [];
    if (ma(u, 'dodawanie')) ops.push('+');
    if (ma(u, 'odejmowanie')) ops.push(MI);
    if (ma(u, 'mnozenie')) ops.push(RAZY);
    var maks = Math.max(10, W.zakresDO(u) || 10);
    function losuj(op1, op2) { return op1 === RAZY || op2 === RAZY ? li(1, 10) : li(1, Math.max(3, Math.floor(maks * 0.6))); }
    for (var proba = 0; proba < 40000; proba++) {
      var o = [los(ops), los(ops), null, los(ops), los(ops), null], v = [];
      v[0] = losuj(o[0], o[3]); v[1] = losuj(o[0], o[4]); v[3] = losuj(o[1], o[3]); v[4] = losuj(o[1], o[4]);
      if (!dzialanieOk(u, o[0], v[0], v[1]) || !dzialanieOk(u, o[1], v[3], v[4]) || !dzialanieOk(u, o[3], v[0], v[3]) || !dzialanieOk(u, o[4], v[1], v[4])) continue;
      v[2] = wynikOp(o[0], v[0], v[1]); v[5] = wynikOp(o[1], v[3], v[4]); v[6] = wynikOp(o[3], v[0], v[3]); v[7] = wynikOp(o[4], v[1], v[4]);
      var pary = [];
      ops.forEach(function (a) { ops.forEach(function (b) { pary.push([a, b]); }); });
      Util.tasuj(pary);
      for (var q = 0; q < pary.length; q++) {
        var r2 = pary[q][0], c2 = pary[q][1];
        if (!dzialanieOk(u, r2, v[6], v[7]) || !dzialanieOk(u, c2, v[2], v[5])) continue;
        if (wynikOp(r2, v[6], v[7]) !== wynikOp(c2, v[2], v[5])) continue;
        o[2] = r2; o[5] = c2; v[8] = wynikOp(r2, v[6], v[7]);
        break;
      }
      if (v[8] == null) continue;
      var rozne = o.filter(function (x, i) { return o.indexOf(x) === i; }).length;
      if (ops.length > 1 && rozne < 2 && proba < 30000) continue;
      if (juz[v.join(',')]) continue;
      // 5 pustych kratek (więcej się nie da: rzędy i kolumny zależą od siebie), każda do policzenia krok po kroku
      var kom = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      for (var z = 0; z < 400; z++) {
        var puste = Util.tasuj(kom.slice()).slice(0, 5), znane = kom.filter(function (c) { return puste.indexOf(c) < 0; });
        if (!Duze.rozwiazKrzyzowke(znane)) continue;
        juz[v.join(',')] = true;
        return { v: v, o: o, puste: puste.sort(function (a, b) { return a - b; }) };
      }
    }
    return null;
  }

  Duze.ILE_KRZYZOWEK = { 1: 2, 2: 3, 3: 4 };
  function genKrzyzowka(u, w) {
    var lista = [], juz = {}, ile = Duze.ILE_KRZYZOWEK[w];
    var proby = [u, uzupelnijDzialania(u), W.ZAPAS];
    for (var n = 0; n < ile; n++) {
      var kr = null;
      for (var q = 0; q < proby.length && !kr; q++) kr = jednaKrzyzowka(proby[q], juz);
      if (kr) lista.push(kr);
    }
    if (!lista.length) return null;
    var odp = [], krzyzowki = lista.map(function (kr) {
      var p = {};
      kr.puste.forEach(function (c) { p[c] = odp.length; odp.push(kr.v[c]); });
      return { v: kr.v, o: kr.o, p: p };
    });
    return duza('krzyzowka', { krzyzowki: krzyzowki }, odp, lista.map(function (k) { return k.v.join(','); }).join('|'));
  }

  function kartaKrzyzowka(t, i, k) {
    var wrap = el('div', { class: 'dz-krzyzowki' });
    t.krzyzowki.forEach(function (kr, n) {
      var g = el('div', { class: 'dz-krzyzowka', role: 'group', 'aria-label': 'krzyżówka ' + (n + 1) });
      function znak(z, pion) { return el('div', { class: 'dz-kk dz-kk-znak' + (pion ? ' dz-pion' : ''), text: z }); }
      for (var R = 0; R < 5; R++) {
        for (var C = 0; C < 5; C++) {
          var kratka;
          if (R % 2 === 0 && C % 2 === 0) {
            var c = (R / 2) * 3 + C / 2;
            kratka = kr.p[c] != null
              ? el('div', { class: 'dz-kk dz-kk-pole' }, [W.poleEl(t, i, kr.p[c], 'krzyżówka ' + (n + 1) + ', rząd ' + (R / 2 + 1) + ', kolumna ' + (C / 2 + 1))])
              : el('div', { class: 'dz-kk dz-kk-liczba' }, [W.liczbaEl(kr.v[c])]);
          } else if (R % 2 === 0 && C === 1) kratka = znak(kr.o[R / 2]);
          else if (R % 2 === 0 && C === 3) kratka = znak('=');
          else if (C % 2 === 0 && R === 1) kratka = znak(kr.o[3 + C / 2]);
          else if (C % 2 === 0 && R === 3) kratka = znak('=', true);
          else kratka = el('div', { class: 'dz-kk dz-kk-puste' });
          g.appendChild(kratka);
        }
      }
      wrap.appendChild(g);
    });
    k.appendChild(wrap);
  }

  var GDZIE = ['górnym rzędzie', 'środkowym rzędzie', 'dolnym rzędzie', 'lewej kolumnie', 'środkowej kolumnie', 'prawej kolumnie'];
  var TYP_OP = { '+': 'dodawanie', '−': 'odejmowanie', '×': 'mnozenie' };

  function podpKrzyzowka(s, nr, t) {
    var j = pierwszePole(t), n = 0, kr = t.krzyzowki[0];
    t.krzyzowki.forEach(function (x, q) { for (var c in x.p) if (x.p[c] === j) { n = q; kr = x; } });
    var znane = [];
    for (var c = 0; c < 9; c++) if (kr.p[c] == null || t.pola[kr.p[c]].dobre) znane.push(c);
    var st = (Duze.rozwiazKrzyzowke(znane) || [{ e: 0, cel: 0 }])[0];
    var r = Duze.ROWNANIA[st.e], op = kr.o[st.e], x = kr.v[r[0]], y = kr.v[r[1]], z = kr.v[r[2]], R = kr.v[st.cel];
    var poz = r.indexOf(st.cel);
    var pokaz = function (c, v) { return c === st.cel ? '?' : String(v); };
    var zapis = pokaz(r[0], x) + ' ' + op + ' ' + pokaz(r[1], y) + ' = ' + pokaz(r[2], z);
    var typ, a, b, odwr = null;
    if (poz === 2) { typ = TYP_OP[op]; a = x; b = y; }
    else if (op === '+') { typ = 'odejmowanie'; a = z; b = poz === 0 ? y : x; odwr = z + ' ' + MI + ' ' + b + ' = ?'; }
    else if (op === MI) {
      if (poz === 0) { typ = 'dodawanie'; a = z; b = y; odwr = z + ' + ' + y + ' = ?'; }
      else { typ = 'odejmowanie'; a = x; b = z; odwr = x + ' ' + MI + ' ' + z + ' = ?'; }
    } else { typ = 'czynnik'; a = poz === 0 ? y : x; b = z; odwr = '? ' + RAZY + ' ' + a + ' = ' + z; }
    var k = [], ile = t.krzyzowki.length > 1 ? ' ' + (n + 1) + '.' : '';
    k.push(krok('W krzyżówce każdy rząd i każda kolumna to działanie. Szukamy takiego, w którym brakuje tylko jednej liczby – wtedy łatwo ją policzyć.', null));
    var z1 = [zapis];
    if (odwr) z1.push(odwr);
    k.push(krok('Popatrz na krzyżówkę' + ile + ' – w ' + GDZIE[st.e] + ': ' + zapis + '. ' +
      (poz === 2 ? 'Brakuje wyniku – policz go.'
        : typ === 'czynnik' ? 'Brakuje jednej liczby z mnożenia. Pomyśl: ile razy po ' + a + ' to ' + z + '?'
        : 'Brakuje jednej liczby z działania. Znajdziesz ją działaniem odwrotnym: ' + odwr.replace(' = ?', '') + '.'), null, z1));
    var m = Podpowiedzi.pasujace(typ, a, b)[0];
    if (m) k = k.concat(m.kroki(a, b));
    k.push(krok('Wpisz tę liczbę. Pomoże Ci w działaniu, które krzyżuje się z tą kratką. Szukaj dalej rzędu albo kolumny z jedną pustą kratką.', null, z1));
    var znaneLiczby = znane.map(function (c) { return kr.v[c]; });
    return {
      polaPodp: kr.p[st.cel] != null ? [kr.p[st.cel]] : [],
      metoda: { id: 'd-krzyzowka', nazwa: 'Krzyżówka: rząd albo kolumna z jedną pustą kratką' + (m ? ' – ' + m.nazwa.toLowerCase() : '') },
      kroki: k, zadanie: zapis, wynikTekst: zapis.replace('?', String(R)), znane: znaneLiczby
    };
  }

  // ================================================================== 4. RODZINY DZIAŁAŃ

  Duze.ILE_DOMKOW = { 1: 3, 2: 4, 3: 6 };
  function genRodzina(u, w) {
    var lista = W.generujRodzine(u, Duze.ILE_DOMKOW[w]);
    if (!lista.length) return null;
    var odp = [], domki = lista.map(function (z) {
      var off = odp.length;
      z.pola.forEach(function (p) { odp.push(p.odp); });
      return {
        wariant: z.wariant, x: z.x, y: z.y, c: z.c,
        wiersze: z.wiersze.map(function (tok) { return tok.map(function (x) { return x && typeof x === 'object' ? { p: x.p + off } : x; }); })
      };
    });
    return duza('rodzina', { domki: domki }, odp, lista.map(function (z) { return z.klucz; }).join('|'));
  }

  function kartaRodzina(t, i, k) {
    var g = el('div', { class: 'dz-domki' });
    t.domki.forEach(function (d) {
      var w = el('div', { class: 'zg-wiersze' });
      d.wiersze.forEach(function (tok) { w.appendChild(W.tokenyEl(t, i, tok)); });
      g.appendChild(el('div', { class: 'dz-dom' }, [
        el('div', { class: 'zg-domek' }, [el('div', { class: 'zg-dach' }, [W.liczbaEl(d.c)]), el('div', { class: 'zg-parter' }, [W.liczbaEl(d.x), W.liczbaEl(d.y)])]),
        w
      ]));
    });
    k.appendChild(g);
  }

  function podpRodzina(s, nr, t) {
    var j = pierwszePole(t), h = Math.floor(j / 4), d = t.domki[h] || t.domki[0];
    var sub = { rodzaj: 'rodzina', wariant: d.wariant, x: d.x, y: d.y, c: d.c, wiersze: d.wiersze, pola: t.pola.slice(h * 4, h * 4 + 4) };
    var wynik = W.PODP.rodzina({ zadania: [sub] }, 0, sub);
    wynik.polaPodp = [h * 4, h * 4 + 1, h * 4 + 2, h * 4 + 3];   // podpowiedź pokazuje cały domek
    return wynik;
  }

  // ================================================================== 5. SCHODKI DOPEŁNIANIA

  // Sekcje: „schodki” (37 + ☐ = 40, 40 + ☐ = 100, razem 37 + ☐ = 100), „do 10” (przy zakresie poniżej 20)
  // oraz „ile razy?” (☐ × k = c, gdy wybrano mnożenie). Każdy wiersz to jedno pole.
  Duze.ILE_SCHODKOW = { 1: 2, 2: 3, 3: 4 };
  function genDopelnianie(u, w) {
    var Zg = W.zakresDO(u), sekcje = [], odp = [], juz = {};
    function wiersz(d) { d.p = odp.length; odp.push(d.odp); return d; }
    if (!Zg && !ma(u, 'mnozenie')) Zg = 20;
    if (Zg && Zg >= 20) {
      var cele = [];
      for (var T = 20; T <= Zg; T += 10) cele.push(T);
      if (Zg >= 100) cele = cele.filter(function (x) { return x === 100 || x >= 50 && Util.random() < 0.3; });
      for (var proba = 0; sekcje.length < Duze.ILE_SCHODKOW[w] && proba < 500; proba++) {
        var cel = los(cele), a = li(cel > 20 ? 3 : 2, cel - 11);
        if (J(a) === 0) continue;
        var d10 = (D(a) + 1) * 10;
        if (d10 >= cel || juz[a + '>' + cel]) continue;
        juz[a + '>' + cel] = true;
        sekcje.push({ typ: 'schodki', a: a, cel: cel, wiersze: [
          wiersz({ a: a, cel: d10, odp: d10 - a }),
          wiersz({ a: d10, cel: cel, odp: cel - d10 }),
          wiersz({ a: a, cel: cel, odp: cel - a, razem: true })
        ] });
      }
    } else if (Zg) {
      var ile = { 1: 6, 2: 8, 3: 9 }[w];
      sekcje.push({ typ: 'do10', wiersze: Util.tasuj([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ile).map(function (x) { return wiersz({ a: x, cel: 10, odp: 10 - x }); }) });
    }
    if (ma(u, 'mnozenie')) {
      var cz = [];
      for (var k = 2; k <= 10; k++) for (var r = 2; r <= 10; r++) if (W.mnozenieOk(u, k, r)) cz.push([k, r]);
      if (!cz.length) for (var k1 = 1; k1 <= 10; k1++) for (var r1 = 1; r1 <= 10; r1++) if (W.mnozenieOk(u, k1, r1)) cz.push([k1, r1]);
      cz = Util.tasuj(cz).slice(0, { 1: 3, 2: 4, 3: 6 }[w]);
      if (cz.length) sekcje.push({ typ: 'czynnik', wiersze: cz.map(function (x) { return wiersz({ k: x[0], c: x[0] * x[1], odp: x[1], czynnik: true }); }) });
    }
    if (!odp.length) return null;
    return duza('dopelnianie', { sekcje: sekcje }, odp, odp.join(','));
  }

  function kartaDopelnianie(t, i, k) {
    var g = el('div', { class: 'dz-dopelnianie' });
    t.sekcje.forEach(function (s) {
      var sek = el('div', { class: 'dz-sekcja dz-' + s.typ });
      if (s.typ === 'schodki') sek.appendChild(el('p', { class: 'dz-tytul', text: 'Ile brakuje od ' + s.a + ' do ' + s.cel + '? Idź po schodkach:' }));
      else if (s.typ === 'do10') sek.appendChild(el('p', { class: 'dz-tytul', text: 'Ile brakuje do 10?' }));
      else sek.appendChild(el('p', { class: 'dz-tytul', text: 'Ile razy?' }));
      s.wiersze.forEach(function (w, n) {
        var tok = w.czynnik ? [{ p: w.p }, RAZY, w.k, '=', w.c] : [w.a, '+', { p: w.p }, '=', w.cel];
        var r = W.tokenyEl(t, i, tok);
        if (s.typ === 'schodki') {
          r.classList.add('dz-schodek', 'dz-schodek-' + n);
          if (w.razem) r.insertBefore(el('span', { class: 'dz-razem', text: 'Razem:' }), r.firstChild);
        }
        sek.appendChild(r);
      });
      g.appendChild(sek);
    });
    k.appendChild(g);
  }

  function podpDopelnianie(s, nr, t) {
    var j = pierwszePole(t), wiersz = null, sekcja = null;
    t.sekcje.forEach(function (sk) { sk.wiersze.forEach(function (w) { if (w.p === j) { wiersz = w; sekcja = sk; } }); });
    var sub;
    if (wiersz.czynnik) sub = { rodzaj: 'dopelnianie', wariant: 'czynnik', k: wiersz.k, c: wiersz.c };
    else sub = { rodzaj: 'dopelnianie', wariant: wiersz.cel === 10 ? 'do10' : wiersz.cel === 20 ? 'do20' : wiersz.cel === 100 ? 'do100' : 'dziesiatka', a: wiersz.a, cel: wiersz.cel };
    sub.pola = pola([wiersz.odp]);
    var h = W.PODP.dopelnianie({ zadania: [sub] }, 0, sub);
    if (wiersz.razem) {
      var s1 = t.pola[sekcja.wiersze[0].p], s2 = t.pola[sekcja.wiersze[1].p];
      if (s1.dobre && s2.dobre) h.kroki.unshift(krok('Na schodkach wyszło ' + s1.odp + ' i ' + s2.odp + '. Razem brakuje tyle, ile na obu schodkach: ' + s1.odp + ' + ' + s2.odp + '.', null, [s1.odp + ' + ' + s2.odp + ' = ?']));
      else h.kroki.unshift(krok('„Razem” to cała droga od ' + wiersz.a + ' do ' + wiersz.cel + ' – tyle, ile na obu schodkach razem.', null));
    }
    h.polaPodp = [j];
    return h;
  }

  // ================================================================== 6. WIELKIE PORÓWNYWANIE

  Duze.ILE_POROWNAN = { 1: 10, 2: 15, 3: 20 };
  function genPorownanie(u, w) {
    var n = Duze.ILE_POROWNAN[w], out = [], juz = {};
    for (var k = 0; k < 60 && out.length < n; k++) {
      W.generujPorownanie(u, 5).forEach(function (z) {
        var k1 = z.lewa.txt + '?' + z.prawa.txt, k2 = z.prawa.txt + '?' + z.lewa.txt;
        if (out.length < n && !juz[k1] && !juz[k2]) { juz[k1] = juz[k2] = true; out.push(z); }
      });
    }
    if (!out.length) return null;
    return duza('porownanie', { pary: out.map(function (z) { return { lewa: z.lewa, prawa: z.prawa }; }) },
      out.map(function (z) { return z.pola[0].odp; }), out.map(function (z) { return z.lewa.txt + '?' + z.prawa.txt; }).join('|'));
  }

  function kartaPorownanie(t, i, k) {
    var g = el('div', { class: 'dz-porownania' });
    t.pary.forEach(function (p, j) {
      var luka = el('span', { class: 'zg-znak-luka', text: '?' });
      luka.dataset.pole = j;
      var znaki = el('div', { class: 'dz-znaki' });
      ['<', '=', '>'].forEach(function (z) {
        var b = el('button', { type: 'button', class: 'opcja opcja-znak', text: z, 'aria-label': (z === '<' ? 'mniejsze' : z === '>' ? 'większe' : 'równe') + ', wiersz ' + (j + 1) });
        b.dataset.wartosc = z; b.dataset.pole = j;
        znaki.appendChild(b);
      });
      g.appendChild(el('div', { class: 'dz-para' }, [
        el('span', { class: 'zg-strona dz-l', text: p.lewa.txt }), luka, el('span', { class: 'zg-strona dz-p', text: p.prawa.txt }), znaki
      ]));
    });
    k.appendChild(g);
  }

  function podpPorownanie(s, nr, t) {
    var j = pierwszePole(t), p = t.pary[j];
    var sub = { rodzaj: 'porownanie', lewa: p.lewa, prawa: p.prawa, pola: pola([t.pola[j].odp]) };
    var h = W.PODP.porownanie({ zadania: [sub] }, 0, sub);
    h.metoda.nazwa += ' (wiersz ' + (j + 1) + ')';
    h.polaPodp = [j];
    return h;
  }

  // ================================================================== wspólne

  var GEN = { piramida: genPiramida, waz: genWaz, krzyzowka: genKrzyzowka, rodzina: genRodzina, dopelnianie: genDopelnianie, porownanie: genPorownanie };
  var KARTY = { piramida: kartaPiramida, waz: kartaWaz, krzyzowka: kartaKrzyzowka, rodzina: kartaRodzina, dopelnianie: kartaDopelnianie, porownanie: kartaPorownanie };
  var PODP = { piramida: podpPiramida, waz: podpWaz, krzyzowka: podpKrzyzowka, rodzina: podpRodzina, dopelnianie: podpDopelnianie, porownanie: podpPorownanie };

  // ust.duza – typ, ust.poziom – wielkość 1/2/3. Zwraca jedno zadanie (dużą zagadkę).
  Duze.generuj = function (ust) {
    var typ = GEN[ust.duza] ? ust.duza : 'piramida', w = Math.min(3, Math.max(1, ust.poziom || 2));
    var t = GEN[typ](ust, w) || GEN[typ](W.ZAPAS, w);
    t.nr = 1;
    return t;
  };

  Duze.instrukcja = function (typ, t) {
    var tekst = {
      piramida: t && t.razy ? 'Każda liczba w piramidzie to wynik mnożenia dwóch liczb pod nią. Wpisz brakujące liczby.'
        : 'Każda cegiełka to suma dwóch cegiełek pod nią. Gdy znasz górną i jedną dolną, brakującą dolną znajdziesz odejmowaniem. Wypełnij całą piramidę!',
      waz: 'Idź po wężu od pierwszej liczby. Na każdej strzałce jest działanie – wynik wpisz w kółko i licz dalej, aż do ogona.',
      krzyzowka: 'W każdym rzędzie i w każdej kolumnie jest działanie. Szukaj rzędu albo kolumny, w których brakuje tylko jednej liczby. Wpisana liczba pomoże w działaniu, które się z nią krzyżuje.',
      rodzina: 'W każdym domku mieszkają trzy liczby. Ułóż z nich rodzinę działań: wpisz brakujące liczby.',
      dopelnianie: 'Ile brakuje? Na schodkach najpierw dopełnij do pełnej dziesiątki, potem do celu, a na końcu wpisz, ile brakuje razem.',
      porownanie: 'W każdym wierszu porównaj obie strony i wybierz znak: < (mniej), > (więcej) albo = (tyle samo).'
    }[typ] || '';
    if (typ === 'dopelnianie' && t && !t.sekcje.some(function (s) { return s.typ === 'schodki'; })) tekst = 'Ile brakuje? Wpisz liczbę, która uzupełni działanie.';
    return tekst + ' Za każde dobrze wpisane pole dostajesz punkt.';
  };
  Duze.instrukcjaMowa = function (typ, t) {
    return Duze.instrukcja(typ, t).replace('< (mniej), > (więcej) albo = (tyle samo)', 'mniejsze, większe albo równa się');
  };

  Duze.karta = function (t, i) {
    var k = el('div', { class: 'zadanie zagadka duza duza-' + t.duza });
    k.dataset.nr = i;
    KARTY[t.duza](t, i, k);
    k.appendChild(el('button', { type: 'button', class: 'btn-podp', text: '💡 Jak to policzyć?', title: 'Podpowiedź krok po kroku. Pole, które pokazuje podpowiedź, daje pół punktu.' }));
    return k;
  };

  Duze.podpowiedz = function (s, nr) {
    var t = s.zadania[nr], h = PODP[t.duza](s, nr, t);
    h.zagadka = true;
    h.rodzaj = t.rodzaj;
    h.metoda.krotko = h.metoda.krotko || Duze.OPIS[t.duza];
    return h;
  };

  window.Duze = Duze;
})();
