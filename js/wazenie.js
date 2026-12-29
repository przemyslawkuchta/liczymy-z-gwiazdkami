/* wazenie.js – temat „⚖️ Ważenie” (pomysł rodzica 06.12.2026, do miar). Rdzeń: tematy.js.
   Duża waga szalkowa na całą szerokość. Na lewej szalce leży rzecz – szalka jest na dole. Dziecko dotyka odważników obok wagi:
   każdy pojawia się na prawej szalce, a waga powoli się wyrównuje (animacja). Dotknięcie odważnika na szalce odkłada go z powrotem.
   Gdy waga jest w równowadze, odblokowują się okienka: dziecko liczy odważniki i wpisuje, ile waży rzecz.
   Poziomy: 1 – pełne kilogramy do 10 kg; 2 – do 10 kg, kilogramy i gramy; 3 – do 100 kg (odważniki od 10 kg do 1 g).
   Odważniki jak w prawdziwych kompletach (szereg 1–2–5): 10 kg, 5 kg, 2 kg, 1 kg, 500 g, 200 g, 100 g, 50 g, 20 g, 10 g, 5 g, 2 g, 1 g;
   każdego rodzaju można wziąć dowolnie wiele. Animowane, więc bez wydruku (d.bezDruku). Masy liczymy w gramach. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, li = T.li, los = T.los;
  var W = {};

  W.ODW = {
    1: [5000, 2000, 1000],
    2: [5000, 2000, 1000, 500, 200, 100, 50, 20, 10],
    3: [10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1]
  };
  // rzeczy: [emoji, nazwa, od kg, do kg, liczba mnoga?]
  var RZECZY = {
    1: [['🎃', 'dynia', 2, 8], ['🍉', 'arbuz', 3, 9], ['🐱', 'kotek', 3, 6], ['🎒', 'plecak', 2, 6], ['🐶', 'piesek', 4, 10], ['🍍', 'ananas', 1, 2], ['📚', 'książki', 1, 5, 1], ['🥔', 'ziemniaki', 2, 10, 1]],
    3: [['🐕', 'pies', 15, 40], ['🐑', 'owca', 40, 80], ['🐐', 'koza', 30, 60], ['🐖', 'świnka', 50, 99], ['🧳', 'walizka', 12, 30], ['📦', 'paczka', 11, 35], ['🎃', 'wielka dynia', 20, 70]]
  };
  RZECZY[2] = RZECZY[1];

  W.napis = function (g) { return g >= 1000 ? (g / 1000) + ' kg' : g + ' g'; };
  W.kgG = function (g) { var kg = Math.floor(g / 1000), r = g % 1000; return kg && r ? kg + ' kg ' + r + ' g' : kg ? kg + ' kg' : r + ' g'; };
  W.suma = function (t) { return (t.naSzalce || []).reduce(function (a, v) { return a + v; }, 0); };
  // kąt belki: lewa cięższa → ujemny (lewa szalka w dół); im większa różnica, tym mocniej; w równowadze 0
  W.kat = function (masa, suma) {
    if (masa === suma) return 0;
    var r = Math.abs(masa - suma) / Math.max(masa, suma);
    return (masa > suma ? -1 : 1) * Math.min(14, 3 + 11 * r);
  };
  // Zadanie-żart (prośba rodzica 06.12): na szalce leży sześcian WIEDZA – szalka zawsze na samym dole, odważniki nic nie zmieniają.
  var ZART_KAT = -18;
  W.SZANSA_ZARTU = 0.001;   // niespodzianka trafia się rzadko: 0,1% sesji (prośba rodzica 06.12); nie ma jej w formularzu
  W.ZART = 'To pytanie to taki mały żart, pokazujący, że wiedzy nie można zważyć. Mimo że jej pozyskiwanie może być ciężkie, ' +
    'to paradoksalnie sprawia, że życie może stać się lżejsze.\n\nKiedyś Sokrates powiedział: „Wiem, że nic nie wiem”. ' +
    'Oznacza to, że im więcej wiedzy przyswoimy, tym lepiej widzimy, ile jeszcze rzeczy nie wiemy.';
  W.katZadania = function (t) { return t.rodzaj === 'waz-wiedza' ? ZART_KAT : W.kat(t.masa, W.suma(t)); };
  // rozkład zachłanny (najmniej odważników) – do podpowiedzi
  W.rozklad = function (g, zest) { var l = []; zest.forEach(function (v) { while (g >= v) { l.push(v); g -= v; } }); return l; };

  // ------------------------------------------------------------------ rysunek

  var VW = 760, VH = 430, C = 380, PY = 74, R = 230, PAN = 140, ZW = 210;   // ZW – odległość zawieszenia szalki od dołu szalki
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 16) + '" font-weight="' + (o.waga || 700) + '" text-anchor="middle" fill="' + (o.fill || '#232a36') + '" font-family="inherit">' + s + '</text>';
  }
  // kształt odważnika (x – środek, y – dół); zwraca { svg, w, h }
  function odwaznik(g, x, y, ile) {
    var kg = g >= 1000, w = kg ? 58 + Math.min(4, Math.log(g / 1000) / Math.LN2 * 2) * 3 : g >= 100 ? 46 : g >= 10 ? 40 : 34, h = kg ? 54 : g >= 100 ? 44 : 38;
    var kol = kg ? '#3d4553' : g >= 10 ? '#8a6d3b' : '#b5873a', nap = W.napis(g).split(' '), o = [];
    o.push('<path d="M' + (x - w / 2 + 6) + ' ' + (y - h) + ' h' + (w - 12) + ' l6 ' + h + ' h-' + w + ' Z" fill="' + kol + '"/>');
    o.push('<rect x="' + (x - 6) + '" y="' + (y - h - 7) + '" width="12" height="8" rx="3" fill="' + kol + '"/>');
    o.push(txt(x, y - h + (kg ? 26 : 18), nap[0], { size: kg ? 24 : 18, fill: '#fff', waga: 800 }));
    o.push(txt(x, y - 6, nap[1], { size: kg ? 18 : 16, fill: '#fff' }));
    if (ile > 1) o.push('<circle cx="' + (x + w / 2 - 2) + '" cy="' + (y - h - 2) + '" r="13" fill="#e04b4b"/>' + txt(x + w / 2 - 2, y - h + 3, '×' + ile, { size: 13, fill: '#fff', waga: 800 }));
    return { svg: o.join(''), w: w, h: h };
  }
  W.odwaznikSvg = function (g) {
    var r = odwaznik(g, 40, 64, 1);
    return '<svg viewBox="0 0 80 70" width="64" height="56" aria-hidden="true">' + r.svg + '</svg>';
  };

  // odważniki na prawej szalce: pogrupowane (ten sam odważnik – jeden obrazek z „×3”), w rzędach od dołu
  function naSzalce(lista, cx, yDol, klik) {
    var grupy = [];
    lista.slice().sort(function (a, b) { return b - a; }).forEach(function (g) {
      var o = grupy[grupy.length - 1];
      if (o && o.g === g) o.n++; else grupy.push({ g: g, n: 1 });
    });
    var rzedy = [], rz = [], szer = 0;
    grupy.forEach(function (gr) {
      var w = odwaznik(gr.g, 0, 0, 1).w + 10;
      if (szer + w > 2 * PAN - 20 && rz.length) { rzedy.push(rz); rz = []; szer = 0; }
      rz.push(gr); szer += w;
    });
    if (rz.length) rzedy.push(rz);
    var out = [], y = yDol;
    rzedy.forEach(function (r) {
      var ws = r.map(function (gr) { return odwaznik(gr.g, 0, 0, 1).w + 10; }), suma = ws.reduce(function (a, v) { return a + v; }, 0), x = cx - suma / 2, hMax = 0;
      r.forEach(function (gr, i) {
        var o = odwaznik(gr.g, x + ws[i] / 2, y, gr.n);
        out.push(klik ? '<g class="wz-na-szalce" data-tm-klik="1" data-usun="' + gr.g + '" tabindex="0" role="button" aria-label="zdejmij ' + W.napis(gr.g) + '">' + o.svg + '</g>' : o.svg);
        hMax = Math.max(hMax, o.h); x += ws[i];
      });
      y -= hMax + 12;
    });
    return out.join('');
  }

  // przesunięcie końców belki dla kąta a (stopnie): { lx, ly, px, py }
  function konce(a) {
    var r = a * Math.PI / 180, dx = R * Math.cos(r), dy = R * Math.sin(r);
    return { lx: C - dx, ly: PY - dy, px: C + dx, py: PY + dy };
  }
  function szalka(cx, yZaw) {
    var yS = yZaw + ZW;
    return '<line x1="' + cx + '" y1="' + yZaw + '" x2="' + (cx - PAN + 14) + '" y2="' + yS + '" stroke="#5c6677" stroke-width="2"/>' +
      '<line x1="' + cx + '" y1="' + yZaw + '" x2="' + (cx + PAN - 14) + '" y2="' + yS + '" stroke="#5c6677" stroke-width="2"/>' +
      '<circle cx="' + cx + '" cy="' + yZaw + '" r="5" fill="#3d4553"/>' +
      '<path d="M' + (cx - PAN) + ' ' + yS + ' Q' + cx + ' ' + (yS + 40) + ' ' + (cx + PAN) + ' ' + yS + ' Z" fill="#c9d1de" stroke="#5c6677" stroke-width="2"/>';
  }

  // Cała waga. o: { rzecz: emoji, naSzalce: [g], masa, klik: odważniki na szalce do zdejmowania }
  // Części ruchome (belka, szalki) mają transformację w stylu – CSS płynnie je przesuwa (transition), gdy zmienia się kąt.
  function szescian(cx, yDol) {   // sześcian z napisem WIEDZA (widok z ukosa)
    var a = 112, g = 26, x = cx - a / 2 - g / 2, y = yDol - a;
    return '<path d="M' + x + ' ' + y + ' l' + g + ' -' + g + ' h' + a + ' l-' + g + ' ' + g + ' Z" fill="#5b8def" stroke="#1f3f8a" stroke-width="2"/>' +
      '<path d="M' + (x + a) + ' ' + y + ' l' + g + ' -' + g + ' v' + a + ' l-' + g + ' ' + g + ' Z" fill="#2b59c3" stroke="#1f3f8a" stroke-width="2"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + a + '" fill="#3a6fd8" stroke="#1f3f8a" stroke-width="2"/>' +
      txt(x + a / 2, y + a / 2 + 9, 'WIEDZA', { size: 25, fill: '#fff', waga: 800 });
  }
  W.waga = function (o) {
    var a = o.wiedza ? ZART_KAT : W.kat(o.masa, W.suma({ naSzalce: o.naSzalce })), k = konce(a), out = [];
    out.push('<path d="M' + (C - 70) + ' ' + (VH - 6) + ' L' + (C + 70) + ' ' + (VH - 6) + ' L' + (C + 26) + ' ' + (VH - 40) + ' L' + (C - 26) + ' ' + (VH - 40) + ' Z" fill="#8a93a3"/>');
    out.push('<rect x="' + (C - 7) + '" y="' + PY + '" width="14" height="' + (VH - 40 - PY) + '" fill="#8a93a3"/>');
    // skala z kreską równowagi
    out.push('<path d="M' + (C - 40) + ' ' + (PY - 50) + ' A60 60 0 0 1 ' + (C + 40) + ' ' + (PY - 50) + '" fill="none" stroke="#c9d1de" stroke-width="10"/>');
    out.push('<line x1="' + C + '" y1="' + (PY - 66) + '" x2="' + C + '" y2="' + (PY - 50) + '" stroke="' + '#2e9d5b' + '" stroke-width="4"/>');
    out.push('<g class="wz-belka" style="transform: rotate(' + a + 'deg)">' +
      '<rect x="' + (C - R - 16) + '" y="' + (PY - 6) + '" width="' + (2 * R + 32) + '" height="12" rx="6" fill="#5c6677"/>' +
      '<path d="M' + C + ' ' + (PY - 62) + ' L' + (C - 8) + ' ' + PY + ' L' + (C + 8) + ' ' + PY + ' Z" fill="#e04b4b"/></g>');
    out.push('<circle cx="' + C + '" cy="' + PY + '" r="12" fill="#3d4553"/>');
    out.push('<g class="wz-lewa" style="transform: translate(' + (k.lx - (C - R)) + 'px,' + (k.ly - PY) + 'px)">' + szalka(C - R, PY) +
      (o.wiedza ? szescian(C - R, PY + ZW + 8) : '<text x="' + (C - R) + '" y="' + (PY + ZW + 6) + '" font-size="110" text-anchor="middle">' + o.rzecz + '</text>') + '</g>');
    out.push('<g class="wz-prawa" style="transform: translate(' + (k.px - (C + R)) + 'px,' + (k.py - PY) + 'px)">' + szalka(C + R, PY) +
      '<g class="wz-odw-szalka">' + naSzalce(o.naSzalce || [], C + R, PY + ZW + 4, o.klik) + '</g></g>');
    return '<svg class="wz-waga-svg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="waga szalkowa">' + out.join('') + '</svg>';
  };
  if (window.PodpRysuj) PodpRysuj.dodaj('tm-wazenie', function (s) {
    var svg = W.waga(s).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return { svg: svg, w: VW, h: VH };
  });

  // ------------------------------------------------------------------ generator

  function masa(poz) {
    var r = los(RZECZY[poz]), kg = li(r[2], r[3]), g;
    if (poz === 1) g = kg * 1000;
    else if (poz === 2) { kg = Math.min(kg, 9); g = kg * 1000 + 10 * li(1, 99); }
    else g = kg * 1000 + (Util.random() < 0.4 ? 0 : Util.random() < 0.5 ? 10 * li(1, 99) : li(1, 999));
    return { r: r, g: g };
  }

  var GEN = {
    'waz-waga': function (u) {
      var m = masa(u.poziom), zGr = u.poziom > 1;
      var wazy = m.r[4] ? 'ważą' : 'waży', pyt = 'Ile ' + wazy + ' ' + m.r[1] + '?';
      return { rodzaj: 'waz-waga', klucz: 'wz:' + m.r[1] + ':' + m.g, polecenie: pyt,
        mowa: pyt + ' Dokładaj odważniki na prawą szalkę, aż waga będzie w równowadze. Potem policz odważniki.',
        pola: zGr ? [{ odp: Math.floor(m.g / 1000) }, { odp: m.g % 1000 }] : [{ odp: m.g / 1000 }],
        rzecz: m.r[0], nazwa: m.r[1], wazy: wazy, masa: m.g, zest: W.ODW[u.poziom], zGr: zGr, naSzalce: [] };
    },
    // każda wpisana liczba jest dobra (p.dowolna – T.normalizuj), po sprawdzeniu pokazujemy wyjaśnienie żartu
    'waz-wiedza': function (u) {
      return { rodzaj: 'waz-wiedza', klucz: 'wz:wiedza', polecenie: 'Ile waży WIEDZA?',
        mowa: 'Ile waży wiedza? Dokładaj odważniki na prawą szalkę.', pola: [{ odp: 0, dowolna: true }],
        rzecz: '', nazwa: 'WIEDZA', wazy: 'waży', masa: 0, zest: W.ODW[u.poziom], zGr: false, naSzalce: [] };
    }
  };
  W.GEN = GEN;

  // ------------------------------------------------------------------ karta

  var KARTY = {
    'waz-waga': function (t, i, k) {
      var zart = t.rodzaj === 'waz-wiedza';
      k.classList.add('wz-karta');
      var uklad = el('div', { class: 'wz-uklad' });
      uklad.appendChild(el('div', { class: 'wz-rys', html: W.waga({ rzecz: t.rzecz, wiedza: zart, naSzalce: t.naSzalce || [], masa: t.masa, klik: true }) }));
      var taca = el('div', { class: 'wz-taca', role: 'group', 'aria-label': 'odważniki' }, [el('p', { class: 'wz-taca-tytul', text: 'Odważniki – dotknij, żeby położyć na wadze:' })]);
      var siatka = el('div', { class: 'wz-taca-siatka' });
      t.zest.forEach(function (g) {
        var b = el('button', { type: 'button', class: 'wz-odw', 'aria-label': 'połóż ' + W.napis(g), html: W.odwaznikSvg(g) });
        b.dataset.g = g;
        siatka.appendChild(b);
      });
      taca.appendChild(siatka);
      uklad.appendChild(taca);
      k.appendChild(uklad);
      k.appendChild(el('p', { class: 'wz-stan', 'aria-live': 'polite' }));
      var w = el('div', { class: 'tm-odp-kwota' }, [T.pole(t, i, 0, { dl: zart ? 3 : 2, aria: 'kilogramy' }), el('span', { class: 'tm-jedn', text: 'kg' })]);
      if (t.zGr) { w.appendChild(T.pole(t, i, 1, { dl: 3, aria: 'gramy' })); w.appendChild(el('span', { class: 'tm-jedn', text: 'g' })); }
      k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: T.wielka(t.nazwa) + ' ' + (t.wazy || 'waży') + ':' }), w]));
      if (t.zGr) k.appendChild(el('p', { class: 'tm-przypomnienie', text: '1 kg = 1000 g' }));
      if (zart) k.appendChild(el('p', { class: 'wz-zart-info', text: '😉 ' + W.ZART, hidden: '' }));
    }
  };
  KARTY['waz-wiedza'] = KARTY['waz-waga'];

  function odswiez(k, t) {
    if (t.rodzaj !== 'waz-waga' && t.rodzaj !== 'waz-wiedza') return;
    var zart = t.rodzaj === 'waz-wiedza';
    var lista = t.naSzalce || [], suma = W.suma(t), a = W.katZadania(t), kk = konce(a), rown = !zart && suma === t.masa;
    var belka = k.querySelector('.wz-belka'), lewa = k.querySelector('.wz-lewa'), prawa = k.querySelector('.wz-prawa'), odw = k.querySelector('.wz-odw-szalka');
    if (belka) belka.style.transform = 'rotate(' + a + 'deg)';
    if (lewa) lewa.style.transform = 'translate(' + (kk.lx - (C - R)) + 'px,' + (kk.ly - PY) + 'px)';
    if (prawa) prawa.style.transform = 'translate(' + (kk.px - (C + R)) + 'px,' + (kk.py - PY) + 'px)';
    if (odw && odw.dataset.stan !== lista.join(',')) { odw.innerHTML = naSzalce(lista, C + R, PY + ZW + 4, true); odw.dataset.stan = lista.join(','); }
    var gotowe = !!(t.rozwiazane || t.pola.every(function (p) { return p.dobre; }));
    k.classList.toggle('wz-rownowaga', rown);
    Array.prototype.forEach.call(k.querySelectorAll('.wz-odw'), function (b) { b.disabled = gotowe; });
    // okienka czekają, aż waga będzie w równowadze
    Array.prototype.forEach.call(k.querySelectorAll('input.tm-pole'), function (inp) { inp.disabled = !zart && !rown && !gotowe; });
    var info = k.querySelector('.wz-zart-info');
    if (info) info.hidden = !gotowe;
    var st = k.querySelector('.wz-stan');
    if (st && zart) { st.textContent = gotowe ? '' : lista.length < 6 ? (lista.length ? 'Za lekko – dołóż odważnik.' : 'Szalka z odważnikami jest pusta. Dotknij odważnika obok wagi.') :
      'Hmm… waga ani drgnie. Wpisz, ile według Ciebie waży WIEDZA, i sprawdź.'; return; }
    if (st) st.textContent = gotowe ? '' : rown ? '⚖️ Równowaga! Policz odważniki na prawej szalce i wpisz, ile ' + (t.wazy || 'waży') + ' ' + t.nazwa + '.' :
      !lista.length ? 'Szalka z odważnikami jest pusta. Dotknij odważnika obok wagi.' :
      suma < t.masa ? 'Za lekko – dołóż odważnik.' : 'Za ciężko – dotknij odważnika na szalce, żeby go zdjąć.';
  }

  function klik(e, t, k) {
    if ((t.rodzaj !== 'waz-waga' && t.rodzaj !== 'waz-wiedza') || t.pola.every(function (p) { return p.dobre; })) return;
    var b = e.target.closest('.wz-odw'), z = e.target.closest('[data-usun]');
    t.naSzalce = t.naSzalce || [];
    if (b && !b.disabled) t.naSzalce.push(+b.dataset.g);
    else if (z) { var j = t.naSzalce.indexOf(+z.getAttribute('data-usun')); if (j >= 0) t.naSzalce.splice(j, 1); }
    else return;
    if (window.Sounds && Sounds.klik) Sounds.klik();
    T.poZmianie();
  }

  // ------------------------------------------------------------------ podpowiedź

  var krok = T.krok;
  // Odważniki, które przeważają szalkę: bez ostatniego dobrego, za to z trochę za dużym.
  W.zaCiezko = function (t) {
    var roz = W.rozklad(t.masa, t.zest), baza = roz.slice(0, -1), suma = baza.reduce(function (a, g) { return a + g; }, 0);
    var za = t.zest.slice().sort(function (a, b) { return a - b; }).filter(function (g) { return suma + g > t.masa; })[0];
    return za ? baza.concat([za]) : roz.concat([Math.min.apply(null, t.zest)]);
  };

  var PODP = {
    'waz-waga': function (t) {
      var roz = W.rozklad(t.masa, t.zest), sc = function (l) { return { typ: 'tm-wazenie', rzecz: t.rzecz, naSzalce: l, masa: t.masa }; };
      var kg = roz.filter(function (g) { return g >= 1000; }), gr = roz.filter(function (g) { return g < 1000; });
      var k = [krok('Szalka z rzeczą jest niżej – rzecz jest cięższa. Dokładaj odważniki na prawą szalkę, zaczynając od największego.', sc([]))];
      k.push(krok('Gdy prawa szalka opadnie za nisko, zdejmij ostatni odważnik i połóż mniejszy. Szukaj, aż waga stanie prosto.', sc(W.zaCiezko(t))));
      var zap = [];
      if (kg.length) zap.push(kg.map(function (g) { return g / 1000; }).join(' + ') + ' = ? kg');
      if (gr.length) zap.push(gr.join(' + ') + ' = ? g');
      k.push(krok('W równowadze rzecz waży tyle, ile wszystkie odważniki. Dodaj osobno kilogramy' + (t.zGr ? ' i osobno gramy.' : '.'), sc(roz), zap));
      return { metoda: { id: 'tm-wazenie', nazwa: 'Ważymy: dokładamy odważniki' }, kroki: k, zadanie: T.wielka(t.nazwa) + ' = ? kg' + (t.zGr ? ' ? g' : '') };
    },
    'waz-wiedza': function (t) {
      var sc = function (l) { return { typ: 'tm-wazenie', wiedza: true, naSzalce: l, masa: 0 }; };
      return { metoda: { id: 'tm-wazenie-wiedza', nazwa: 'Czy wszystko da się zważyć?' }, kroki: [
        krok('Dokładaj odważniki jak zwykle, od największego.', sc([])),
        krok('Hmm… nawet bardzo dużo odważników nie podnosi tej szalki. Może tego nie da się zważyć?', sc(t.zest.slice(0, 3).concat(t.zest.slice(0, 3)))),
        krok('Wpisz dowolną liczbę i sprawdź – zobaczysz, o co chodzi.', sc([]))
      ], zadanie: 'WIEDZA = ? kg' };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'wazenie', nazwa: 'Ważenie', krotko: 'ważeń', ikona: '⚖️',
    pytanieRodzaje: 'Co ważymy?', pytaniePoziom: 'Jakie ciężary?',
    drobny: 'Animowana waga – tylko na ekranie, bez wydruku. 1 kg = 1000 g. Punkt za każde ważenie (pół – z podpowiedzią).',
    rodzaje: {
      'waz-waga': { ikona: '⚖️', nazwa: 'Waga z odważnikami', opis: 'Dokładaj odważniki, aż waga będzie w równowadze, potem je policz.', opisFormularz: 'połóż odważniki na szalce, aż waga się wyrówna – ile waży rzecz?' },
      'waz-wiedza': { ikona: '🎁', nazwa: 'Zadanie-niespodzianka', opis: 'Czy wszystko da się zważyć?', ukryty: true }
    },
    poziomy: {
      1: { nazwa: 'Pełne kilogramy', opis: 'do 10 kg' },
      2: { nazwa: 'Kilogramy i gramy', opis: 'do 10 kg' },
      3: { nazwa: 'Do 100 kg', opis: 'odważniki od 10 kg do 1 g' }
    },
    liczby: [3, 5],
    bezDruku: true,
    domyslne: { rodzaje: ['waz-waga'], poziom: 1, liczba: 3 },
    // niespodzianka: wylosowana z szansą W.SZANSA_ZARTU zastępuje ostatnie ważenie (zawsze jedna, na końcu)
    podzial: function (u) {
      return Util.random() < W.SZANSA_ZARTU ? { 'waz-waga': u.liczba - 1, 'waz-wiedza': 1 } : { 'waz-waga': u.liczba };
    },
    naKoniec: ['waz-wiedza'],
    poSprawdzeniu: function (t) {
      if (t.rodzaj !== 'waz-wiedza' || t.zartPokazany || !window.App || !App.dialog) return Promise.resolve();
      t.zartPokazany = true;
      return App.dialog('⚖️ ' + W.ZART, [{ tekst: 'Rozumiem 😊', wartosc: true, glowny: true }]);
    },
    generuj: function (r, u) { return GEN[r](u); },
    karta: function (t, i, k) { KARTY[t.rodzaj](t, i, k); },
    odswiez: odswiez, klik: klik,
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    pokaz: function (t) { if (t.rodzaj === 'waz-waga') t.naSzalce = W.rozklad(t.masa, t.zest).slice(); },
    odpowiedzTekst: function (t) { if (t.rodzaj === 'waz-wiedza') return 'wiedzy nie da się zważyć 😉'; return t.zGr ? W.kgG(t.pola[0].odp * 1000 + t.pola[1].odp) : t.pola[0].odp + ' kg'; },
    instrukcja: function () { return 'Dotykaj odważników obok wagi – kładziesz je na prawej szalce. Dotknięty na szalce wraca na miejsce. Gdy waga stanie prosto, wpisz, ile waży rzecz.'; },
    cwiczyc: { 'waz-waga': 'zaczynaj od największego odważnika; gdy za ciężko – zamień na mniejszy.', 'waz-wiedza': 'wiedzy nie da się zważyć – ale warto ją zbierać!' }
  });

  window.Wazenie = W;
})();
