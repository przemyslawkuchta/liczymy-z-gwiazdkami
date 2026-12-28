/* zegar.js – temat „🕐 Zegar” (propozycja nr 1 z PLAN.md, 06.12.2026). Rdzeń: tematy.js.
   Rodzaje zadań:
     zegar-odczyt – tarcza ze wskazówkami → dziecko wpisuje godzinę i minuty (godzina 1–12, 13–24 też dobra),
     zegar-ustaw  – „Ustaw wskazówki: wpół do ósmej” → dziecko przesuwa wskazówki (palcem, myszką albo przyciskami − / +),
     zegar-doba   – zegar 24-godzinny: tarcza + pora dnia → zapis 24-godzinny (zadania „zegar elektroniczny → tarcza” usunięte
                    na prośbę rodzica 06.12.2026 – bez tarczy były niezrozumiałe; karta na12 zostaje dla starych sesji),
     zegar-uplyw  – upływ czasu: ile trwa (od 15:30 do 17:00) albo o której koniec (16:15 + 45 minut).
   Poziomy (dokładność): 1 pełne godziny, 2 wpół do, 3 kwadranse, 4 co 5 minut, 5 co minutę.
   Pola: [godzina, minuty] albo [godziny, minuty] trwania. */
(function () {
  'use strict';

  var T = window.Tematy, el = T.el, pad = T.pad, li = T.li, los = T.los;
  var Z = {};

  var MIAN = ['dwunasta', 'pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma', 'dziewiąta', 'dziesiąta', 'jedenasta', 'dwunasta'];
  var DOP = ['dwunastej', 'pierwszej', 'drugiej', 'trzeciej', 'czwartej', 'piątej', 'szóstej', 'siódmej', 'ósmej', 'dziewiątej', 'dziesiątej', 'jedenastej', 'dwunastej'];
  var MINUTY_SL = { 5: 'pięć', 10: 'dziesięć', 20: 'dwadzieścia', 25: 'dwadzieścia pięć' };
  var KOL_H = '#2b59c3', KOL_M = '#ef7d17', TUSZ = '#1f2a44';

  function nast(h) { return h % 12 + 1; }
  function h12(H) { var h = H % 12; return h === 0 ? 12 : h; }
  Z.fmt = function (h, m) { return h + ':' + pad(m); };

  // Godzina słownie, jak mówimy na co dzień (null, gdy minut nie da się tak powiedzieć).
  Z.slownie = function (h, m) {
    h = h12(h);
    if (m === 0) return MIAN[h];
    if (m === 30) return 'wpół do ' + DOP[nast(h)];
    if (m === 15) return 'kwadrans po ' + DOP[h];
    if (m === 45) return 'za kwadrans ' + MIAN[nast(h)];
    if (m % 5) return null;
    if (m < 30) return MINUTY_SL[m] + ' po ' + DOP[h];
    return 'za ' + MINUTY_SL[60 - m] + ' ' + MIAN[nast(h)];
  };

  Z.mowaCzasu = function (h, m) { return 'godzina ' + h + (m ? ' i ' + m + ' ' + Odmiana.odm(m, 'minuta', 'minuty', 'minut') : ' zero zero'); };

  // „1 godzinę i 30 minut” (biernik: trwa …)
  Z.trwanie = function (d) {
    var g = Math.floor(d / 60), m = d % 60, cz = [];
    if (g) cz.push(g + ' ' + Odmiana.odm(g, 'godzinę', 'godziny', 'godzin'));
    if (m) cz.push(m + ' ' + Odmiana.odm(m, 'minutę', 'minuty', 'minut'));
    return cz.join(' i ');
  };

  Z.trwanieKrotko = function (d) { var g = Math.floor(d / 60), m = d % 60; return ((g ? g + ' godz.' : '') + (g && m ? ' ' : '') + (m ? m + ' min' : '')) || '0 min'; };

  Z.KROK = { 1: 60, 2: 30, 3: 15, 4: 5, 5: 1 };

  function losujMin(poz) {
    var r = Util.random();
    if (poz <= 1) return 0;
    if (poz === 2) return r < 0.65 ? 30 : 0;
    if (poz === 3) return r < 0.6 ? los([15, 45]) : los([0, 30]);
    if (poz === 4) return r < 0.7 ? los([5, 10, 20, 25, 35, 40, 50, 55]) : los([0, 15, 30, 45]);
    if (r < 0.75) { var m; do { m = li(1, 59); } while (m % 5 === 0); return m; }
    return 5 * li(0, 11);
  }
  Z.losujMin = losujMin;

  // ------------------------------------------------------------------ tarcza (SVG)

  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + Math.round(x * 10) / 10 + '" y="' + Math.round(y * 10) / 10 + '" text-anchor="middle" font-size="' + (o.size || 18) + '" font-weight="' + (o.waga || 700) +
      '" fill="' + (o.fill || TUSZ) + '" font-family="Segoe UI, Arial, sans-serif">' + s + '</text>';
  }
  function pkt(a, r) { var rad = a * Math.PI / 180; return [Math.sin(rad) * r, -Math.cos(rad) * r]; }
  Z.katH = function (h, m) { return (h % 12) * 30 + m * 0.5; };
  Z.katM = function (m) { return m * 6; };

  // o = { h, m, wsk: 'obie' | 'h' | 'm' | 'brak', podsw: 'h' | 'm', luk: minuty (zamalowany wycinek od 12), etykMin, ring24 }
  Z.wnetrze = function (o) {
    var out = ['<circle r="96" fill="#fff" stroke="' + TUSZ + '" stroke-width="5"/>'];
    if (o.luk) {
      var a = Math.min(359.9, o.luk * 6), p = pkt(a, 90);
      out.push('<path d="M0 0 L0 -90 A90 90 0 ' + (a > 180 ? 1 : 0) + ' 1 ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' Z" fill="#fff4c2" stroke="#e0a800" stroke-width="2"/>');
    }
    for (var i = 0; i < 60; i++) {
      var dl = i % 5 === 0, p1 = pkt(i * 6, dl ? 80 : 85), p2 = pkt(i * 6, 91);
      out.push('<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="' + TUSZ + '" stroke-width="' + (dl ? 3 : 1.2) + '"/>');
    }
    for (var n = 1; n <= 12; n++) { var q = pkt(n * 30, 66); out.push(txt(q[0], q[1] + 7, n, { size: 20 })); }
    if (o.ring24) for (var n2 = 1; n2 <= 12; n2++) { var q2 = pkt(n2 * 30, 45); out.push(txt(q2[0], q2[1] + 4.5, n2 + 12, { size: 12, fill: '#7b3fc4' })); }
    if (o.etykMin) for (var k = 1; k <= 12; k++) { var q3 = pkt(k * 30, 111); out.push(txt(q3[0], q3[1] + 5, k * 5 === 60 ? '0' : k * 5, { size: 14, fill: '#c25e00' })); }
    var wsk = o.wsk || 'obie';
    if (wsk === 'obie' || wsk === 'h') {
      out.push('<g class="tm-wsk tm-wsk-h" transform="rotate(' + Z.katH(o.h, o.m) + ')">' + (o.podsw === 'h' ? '<line y1="10" y2="-50" stroke="#ffd54f" stroke-width="20" stroke-linecap="round"/>' : '') +
        '<line y1="12" y2="-50" stroke="' + KOL_H + '" stroke-width="9" stroke-linecap="round"/></g>');
    }
    if (wsk === 'obie' || wsk === 'm') {
      out.push('<g class="tm-wsk tm-wsk-m" transform="rotate(' + Z.katM(o.m) + ')">' + (o.podsw === 'm' ? '<line y1="14" y2="-80" stroke="#ffd54f" stroke-width="16" stroke-linecap="round"/>' : '') +
        '<line y1="16" y2="-80" stroke="' + KOL_M + '" stroke-width="5" stroke-linecap="round"/></g>');
    }
    out.push('<circle r="6" fill="' + TUSZ + '"/>');
    return out.join('');
  };

  Z.svg = function (o, klasa) {
    var r = o.etykMin ? 126 : 104;
    return '<svg class="tm-tarcza ' + (klasa || '') + '" viewBox="' + (-r) + ' ' + (-r) + ' ' + 2 * r + ' ' + 2 * r + '" role="img" aria-label="zegar ze wskazówkami">' + Z.wnetrze(o) + '</svg>';
  };

  if (window.PodpRysuj) PodpRysuj.dodaj('tm-zegar', function (s) {
    var r = s.etykMin ? 128 : 106, W = 2 * r + 20, H = 2 * r + (s.podpis ? 40 : 6);
    var g = '<g transform="translate(' + W / 2 + ',' + r + ')">' + Z.wnetrze(s) + '</g>';
    if (s.podpis) g += PodpRysuj.pom.tekst(W / 2, 2 * r + 30, s.podpis, { size: 24, waga: 700, fill: s.podpisKolor || TUSZ });
    return { svg: g, w: Math.max(W, 300), h: H };
  });

  // ------------------------------------------------------------------ generator

  function zadanie(rodzaj, klucz, polecenie, mowa, pola, x) {
    var t = { rodzaj: rodzaj, klucz: klucz, polecenie: polecenie, mowa: mowa, pola: pola };
    for (var k in x) t[k] = x[k];
    return t;
  }

  var GEN = {
    'zegar-odczyt': function (u) {
      var h = li(1, 12), m = losujMin(u.poziom);
      return zadanie('zegar-odczyt', 'zo:' + h + ':' + m, 'Która godzina?', 'Która godzina? Wpisz godzinę i minuty.',
        [{ odp: h, alt: h === 12 ? [0] : [h + 12] }, { odp: m }], { h: h, m: m });
    },
    'zegar-ustaw': function (u) {
      var h, m;
      do { h = li(1, 12); m = losujMin(u.poziom); } while (h === 12 && m === 0);
      var sl = Z.slownie(h, m), slownie = !!sl && u.poziom <= 4 && Util.random() < 0.6;
      var co = slownie ? '„' + sl + '”' : Z.fmt(h, m);
      return zadanie('zegar-ustaw', 'zu:' + h + ':' + m, 'Ustaw wskazówki: ' + co, 'Ustaw wskazówki zegara: ' + (slownie ? sl : Z.mowaCzasu(h, m)) + '.',
        [{ odp: h }, { odp: m }], { h: h, m: m, slownie: slownie, polecenieDruk: 'Narysuj wskazówki: ' + co });
    },
    'zegar-doba': function (u) {
      var m = losujMin(Math.min(u.poziom, 4)), H;
      var popol = Util.random() < 0.8;
      H = popol ? li(13, 21) : li(6, 11);
      var pora = H < 12 ? 'rano' : H < 18 ? 'po południu' : 'wieczorem', ik = H < 12 ? '🌞' : H < 18 ? '☀️' : '🌙';
      // bez obrazka w zdaniu: „Jest wieczorem 🌙” czytano jako „jest północ” (zgłoszenie z formularza 28.12.2026); obrazek jest pod tarczą
      var tekst = 'Odczytaj godzinę z zegara poniżej i zapisz ją tak, jak na zegarze 24-godzinnym. Jest ' + (pora === 'wieczorem' ? 'wieczór' : pora) + '.';
      return zadanie('zegar-doba', 'zd24:' + H + ':' + m, tekst.replace('24-', '24\u2011'), tekst,
        [{ odp: H }, { odp: m }], { wariant: 'na24', H: H, h: h12(H), m: m, pora: pora, ikona: ik });
    },
    'zegar-uplyw': function (u) {
      var krok = Math.max(5, Z.KROK[u.poziom]), maks = u.poziom <= 2 ? 180 : 150;
      var co = los([['Film', 'film'], ['Mecz', 'mecz'], ['Lekcja pływania', 'lekcja pływania'], ['Wycieczka', 'wycieczka'], ['Przedstawienie', 'przedstawienie'],
        ['Trening', 'trening'], ['Koncert', 'koncert'], ['Urodzinowe przyjęcie', 'przyjęcie']]);
      var S, d;
      for (var proba = 0; proba < 50; proba++) {
        var sm = u.poziom >= 4 ? 5 * li(0, 11) : losujMin(Math.min(u.poziom, 3));
        S = li(8, 18) * 60 + sm;
        d = krok * li(1, Math.floor(maks / krok));
        if (u.poziom >= 2 && d % 60 === 0 && Util.random() < 0.7) continue;
        if (S + d <= 21 * 60) break;
      }
      var E = S + d, Sh = Math.floor(S / 60), Sm = S % 60, Eh = Math.floor(E / 60), Em = E % 60;
      if (Util.random() < 0.55) {
        return zadanie('zegar-uplyw', 'zui:' + S + ':' + d, co[0] + ' zaczyna się o ' + Z.fmt(Sh, Sm) + ' i kończy o ' + Z.fmt(Eh, Em) + '. Ile trwa ' + co[1] + '?',
          co[0] + ' zaczyna się o ' + Z.mowaCzasu(Sh, Sm) + ' i kończy o ' + Z.mowaCzasu(Eh, Em) + '. Ile trwa ' + co[1] + '?',
          [{ odp: Math.floor(d / 60) }, { odp: d % 60 }], { wariant: 'ile', S: S, E: E, d: d });
      }
      return zadanie('zegar-uplyw', 'zuk:' + S + ':' + d, co[0] + ' zaczyna się o ' + Z.fmt(Sh, Sm) + ' i trwa ' + Z.trwanie(d) + '. O której się skończy?',
        co[0] + ' zaczyna się o ' + Z.mowaCzasu(Sh, Sm) + ' i trwa ' + Z.trwanie(d) + '. O której się skończy?',
        [{ odp: Eh, alt: Eh > 12 ? [Eh - 12] : [] }, { odp: Em }], { wariant: 'koniec', S: S, E: E, d: d });
    }
  };
  Z.GEN = GEN;

  // ------------------------------------------------------------------ karta

  function okienkaCzasu(t, i, etyk) {
    var w = el('div', { class: 'tm-odp-czas' });
    w.appendChild(el('label', { class: 'tm-okno' }, [T.pole(t, i, 0, { dl: 2, aria: etyk[0] }), el('small', { text: etyk[0] })]));
    w.appendChild(el('span', { class: 'tm-dwukropek', text: ':' }));
    w.appendChild(el('label', { class: 'tm-okno' }, [T.pole(t, i, 1, { dl: 2, aria: etyk[1], dwie: true }), el('small', { text: etyk[1] })]));
    return w;
  }
  function okienkaTrwania(t, i) {
    return el('div', { class: 'tm-odp-czas tm-odp-trwanie' }, [
      T.pole(t, i, 0, { dl: 2, aria: 'godziny' }), el('span', { class: 'tm-jedn', text: 'godz.' }),
      T.pole(t, i, 1, { dl: 2, aria: 'minuty' }), el('span', { class: 'tm-jedn', text: 'min' })
    ]);
  }
  function mala(S, podpis) {
    var h = Math.floor(S / 60), m = S % 60;
    return el('div', { class: 'tm-mala' }, [el('div', { html: Z.svg({ h: h, m: m }, 'tm-tarcza-mala') }), el('span', { text: podpis + ' ' + Z.fmt(h, m) })]);
  }

  // Stan wskazówek w zadaniu „ustaw”: { h, m, ruszone }
  Z.stan = function (t) {
    var ph = t.pola[0], pm = t.pola[1];
    var h = t.rozwiazane || ph.dobre ? ph.odp : ph.w, m = t.rozwiazane || pm.dobre ? pm.odp : pm.w;
    return { h: h == null ? 12 : h, m: m == null ? 0 : m, ruszone: h != null || m != null };
  };

  var KARTY = {
    'zegar-odczyt': function (t, i, k) {
      k.appendChild(el('div', { class: 'tm-tarcza-wiersz', html: Z.svg({ h: t.h, m: t.m }) }));
      k.appendChild(okienkaCzasu(t, i, ['godz.', 'min']));
    },
    'zegar-ustaw': function (t, i, k) {
      var st = Z.stan(t);
      k.appendChild(el('div', { class: 'tm-tarcza-wiersz tm-ustaw', html: Z.svg({ h: st.h, m: st.m }, 'tm-tarcza-ustaw') }));
      var zm = function (co, d, tekst, aria) { var b = el('button', { type: 'button', class: 'btn btn-maly tm-zm', text: tekst, 'aria-label': aria }); b.dataset.tmZm = co + ':' + d; return b; };
      k.appendChild(el('div', { class: 'tm-sterowanie' }, [
        el('span', { class: 'tm-ster tm-ster-h' }, [zm('h', -1, '−', 'krótka wskazówka do tyłu'), el('span', { text: 'krótka' }), zm('h', 1, '+', 'krótka wskazówka do przodu')]),
        el('span', { class: 'tm-ster tm-ster-m' }, [zm('m', -1, '−', 'długa wskazówka do tyłu'), el('span', { text: 'długa' }), zm('m', 1, '+', 'długa wskazówka do przodu')])
      ]));
    },
    'zegar-doba': function (t, i, k) {
      if (t.wariant === 'na24') {
        k.appendChild(el('div', { class: 'tm-tarcza-wiersz', html: Z.svg({ h: t.h, m: t.m }) }));
        k.appendChild(el('div', { class: 'tm-pora' }, [el('span', { 'aria-hidden': 'true', text: t.ikona + ' ' }), t.pora === 'wieczorem' ? 'wieczór' : t.pora]));
        k.appendChild(okienkaCzasu(t, i, ['godz. (0–23)', 'min']));
      } else {
        k.appendChild(el('div', { class: 'tm-led-wiersz' }, [el('span', { class: 'tm-led', text: Z.fmt(t.H, t.m) })]));
        k.appendChild(okienkaCzasu(t, i, ['godz. (1–12)', 'min']));
      }
    },
    'zegar-uplyw': function (t, i, k) {
      var w = el('div', { class: 'tm-male' });
      w.appendChild(mala(t.S, 'początek'));
      if (t.wariant === 'ile') w.appendChild(mala(t.E, 'koniec'));
      else w.appendChild(el('div', { class: 'tm-trwa' }, [el('span', { text: '⏳ trwa' }), el('b', { text: Z.trwanieKrotko(t.d) })]));
      k.appendChild(w);
      if (t.wariant === 'ile') k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Trwa:' }), okienkaTrwania(t, i)]));
      else k.appendChild(el('div', { class: 'tm-odp-wiersz' }, [el('span', { class: 'odpowiedz-etykieta', text: 'Koniec:' }), okienkaCzasu(t, i, ['godz.', 'min'])]));
    }
  };

  function ustawWskazowki(k, h, m, ruszone) {
    var gh = k.querySelector('.tm-tarcza-ustaw .tm-wsk-h'), gm = k.querySelector('.tm-tarcza-ustaw .tm-wsk-m');
    if (gh) gh.setAttribute('transform', 'rotate(' + Z.katH(h, m) + ')');
    if (gm) gm.setAttribute('transform', 'rotate(' + Z.katM(m) + ')');
    var svg = k.querySelector('.tm-tarcza-ustaw');
    if (svg) svg.classList.toggle('tm-nieruszone', !ruszone);
  }

  function odswiez(k, t) {
    if (t.rodzaj !== 'zegar-ustaw') return;
    var st = Z.stan(t);
    ustawWskazowki(k, st.h, st.m, st.ruszone);
    var zablok = !!t.rozwiazane;
    Array.prototype.forEach.call(k.querySelectorAll('.tm-zm'), function (b) {
      var co = b.dataset.tmZm.split(':')[0];
      b.disabled = zablok || t.pola[co === 'h' ? 0 : 1].dobre;
    });
    var svg = k.querySelector('.tm-tarcza-ustaw');
    if (svg) {
      svg.classList.toggle('tm-zle-h', !!t.pola[0].zle);
      svg.classList.toggle('tm-zle-m', !!t.pola[1].zle);
    }
  }

  // Nowe położenie wskazówek → pola zadania (minuty przez 12 przesuwają też godzinę, jak w prawdziwym zegarze).
  Z.przesun = function (t, co, h, m, poprzM) {
    if (co === 'm') {
      if (poprzM != null && poprzM >= 45 && m < 15) h = h % 12 + 1;
      else if (poprzM != null && poprzM < 15 && m >= 45) h = h === 1 ? 12 : h - 1;
    }
    return { h: h, m: m };
  };

  function zapisz(t, nr, h, m) {
    Session.ustawPole(App.sesja, nr, 0, h);
    Session.ustawPole(App.sesja, nr, 1, m);
  }

  function krokMinut(t) { var poz = App.sesja && App.sesja.ustawienia.temat ? App.sesja.ustawienia.temat.poziom : 4; return poz >= 5 ? 1 : 5; }

  function klik(e, t, k) {
    var b = e.target.closest('[data-tm-zm]');
    if (!b || b.disabled || t.rodzaj !== 'zegar-ustaw') return;
    var nr = +k.dataset.nr, st = Z.stan(t), cz = b.dataset.tmZm.split(':'), d = +cz[1], h = st.h, m = st.m;
    if (cz[0] === 'h') h = ((h - 1 + d + 12) % 12) + 1;
    else {
      var krok = krokMinut(t), nm = (m + d * krok + 60) % 60;
      var w = Z.przesun(t, 'm', h, nm, m); h = w.h; m = w.m;
    }
    zapisz(t, nr, h, m);
    if (window.Sounds) Sounds.klik();
    T.poZmianie();
  }

  function katZ(e, svg) {
    var r = svg.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    var a = Math.atan2(dx, -dy) * 180 / Math.PI;
    return { a: (a + 360) % 360, odl: Math.sqrt(dx * dx + dy * dy) / (r.width / 2) };
  }
  function roznica(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }

  // Przeciąganie wskazówek (mysz, palec, rysik).
  function wskaznik(e, t, k) {
    var svg = e.target.closest('.tm-tarcza-ustaw');
    if (!svg || t.rodzaj !== 'zegar-ustaw' || (e.button != null && e.button > 0)) return;
    e.preventDefault();
    var nr = +k.dataset.nr, st = Z.stan(t), p = katZ(e, svg);
    var dh = roznica(p.a, Z.katH(st.h, st.m)), dm = roznica(p.a, Z.katM(st.m));
    if (p.odl < 0.55) dh *= 0.6;
    var co = dh < dm ? 'h' : 'm';
    if (co === 'h' && t.pola[0].dobre) co = 'm';
    if (co === 'm' && t.pola[1].dobre && !t.pola[0].dobre) co = 'h';
    var krok = krokMinut(t), biez = { h: st.h, m: st.m };
    function ruch(ev) {
      var q = katZ(ev, svg);
      if (co === 'm') {
        var m = Math.round(q.a / 6 / krok) * krok % 60;
        if (m === biez.m) return;
        biez = Z.przesun(t, 'm', biez.h, m, biez.m);
      } else {
        var h = Math.round((q.a - biez.m * 0.5) / 30);
        h = ((h % 12) + 12) % 12 || 12;
        if (h === biez.h) return;
        biez = { h: h, m: biez.m };
      }
      zapisz(t, nr, biez.h, biez.m);
      var s2 = Z.stan(t);
      ustawWskazowki(k, s2.h, s2.m, true);
    }
    function koniec() {
      svg.removeEventListener('pointermove', ruch);
      svg.removeEventListener('pointerup', koniec);
      svg.removeEventListener('pointercancel', koniec);
      svg.classList.remove('tm-ciagnie');
      T.poZmianie();
    }
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* stary przeglądarka */ }
    svg.classList.add('tm-ciagnie');
    svg.addEventListener('pointermove', ruch);
    svg.addEventListener('pointerup', koniec);
    svg.addEventListener('pointercancel', koniec);
    ruch(e);
  }

  // Klucz odpowiedzi (wydruk): wskazówki ustawione na dobrą godzinę.
  function klucz(k, t) {
    if (t.rodzaj === 'zegar-ustaw') ustawWskazowki(k, t.h, t.m, true);
    Array.prototype.forEach.call(k.querySelectorAll('input[data-dwie]'), function (inp) { if (inp.value.length === 1) inp.value = pad(+inp.value); });
  }

  // ------------------------------------------------------------------ podpowiedzi

  var krok = T.krok;
  function scena(o) { var s = { typ: 'tm-zegar' }; for (var k in o) s[k] = o[k]; return s; }

  function krokiMinut(h, m, wsk) {
    var kroki = [];
    if (m === 0) kroki.push(krok('Długa wskazówka stoi na 12. To znaczy: pełna godzina, 0 minut. Minuty zapisujemy jako 00.', scena({ h: h, m: m, podsw: 'm', wsk: wsk }), [h + ':00']));
    else if (m === 30) kroki.push(krok('Długa wskazówka stoi na 6 – przeszła pół tarczy. Pół godziny to 30 minut. Mówimy: wpół do ' + DOP[nast(h)] + '.', scena({ h: h, m: m, podsw: 'm', luk: m, wsk: wsk }), ['pół godziny = 30 minut']));
    else if (m === 15 || m === 45) kroki.push(krok('Długa wskazówka stoi na ' + (m / 5) + '. Ćwierć tarczy to kwadrans, czyli 15 minut. ' + (m === 15 ? 'Mówimy: kwadrans po ' + DOP[h] + '.' : 'Do pełnej godziny brakuje kwadransa. Mówimy: za kwadrans ' + MIAN[nast(h)] + '.'),
      scena({ h: h, m: m, podsw: 'm', luk: m, etykMin: true, wsk: wsk }), ['kwadrans = 15 minut']));
    else if (m % 5 === 0) kroki.push(krok('Długa wskazówka pokazuje na ' + (m / 5) + '. Od 12 liczymy piątkami: 5, 10, 15… – każda liczba na tarczy to 5 minut.',
      scena({ h: h, m: m, podsw: 'm', luk: m, etykMin: true, wsk: wsk }), [(m / 5) + ' × 5 = ?']));
    else {
      var p = Math.floor(m / 5);
      kroki.push(krok('Długa wskazówka minęła ' + (p || 12) + ' i stoi ' + (m % 5) + ' ' + Odmiana.odm(m % 5, 'kreskę', 'kreski', 'kresek') + ' dalej. Do liczby ' + (p || 12) + ' jest ' + (p * 5) + ' minut, a każda mała kreska to jeszcze 1 minuta.',
        scena({ h: h, m: m, podsw: 'm', luk: m, etykMin: true, wsk: wsk }), [(p * 5) + ' + ' + (m % 5) + ' = ?']));
    }
    return kroki;
  }

  function krokGodziny(h, m, wsk) {
    if (m === 0) return krok('Krótka wskazówka pokazuje dokładnie na ' + h + '.', scena({ h: h, m: m, podsw: 'h', wsk: wsk }), ['godzina: ' + h]);
    return krok('Krótka wskazówka minęła już ' + h + ', ale nie doszła jeszcze do ' + nast(h) + '. Godzina to ta liczba, którą wskazówka już minęła: ' + h + '.', scena({ h: h, m: m, podsw: 'h', wsk: wsk }), ['godzina: ' + h]);
  }

  var PODP = {
    'zegar-odczyt': function (t) {
      var k = [krok('Krótka, gruba wskazówka pokazuje godziny. Długa, cienka wskazówka pokazuje minuty.', scena({ h: t.h, m: t.m }))];
      k.push(krokGodziny(t.h, t.m));
      k = k.concat(krokiMinut(t.h, t.m));
      k.push(krok('Wpisz najpierw godzinę, a w drugim okienku minuty.', scena({ h: t.h, m: t.m }), k[k.length - 1].zapis));
      return { metoda: { id: 'tm-zegar-odczyt', nazwa: 'Jak odczytać godzinę z tarczy' }, kroki: k, zadanie: 'Godzina na tarczy = ? : ?' };
    },
    'zegar-ustaw': function (t) {
      var h = t.h, m = t.m, k = [], sl = Z.slownie(h, m);
      k.push(krok('Mamy ustawić ' + (sl ? '„' + sl + '”, czyli ' : '') + Z.fmt(h, m) + '. Najpierw długa wskazówka – minuty, potem krótka – godziny.', scena({ h: h, m: m, wsk: 'brak' }), [Z.fmt(h, m)]));
      var gdzie = m === 0 ? 'Pełna godzina: długa wskazówka na 12.' : m % 5 === 0 ? m + ' minut to ' + (m / 5) + ' razy po 5 minut, więc długa wskazówka staje na ' + (m / 5) + '.'
        : m + ' minut: długa wskazówka staje ' + (m % 5) + ' ' + Odmiana.odm(m % 5, 'kreskę', 'kreski', 'kresek') + ' za liczbą ' + (Math.floor(m / 5) || 12) + '.';
      k.push(krok(gdzie, scena({ h: h, m: m, wsk: 'm', podsw: 'm', luk: m, etykMin: m % 15 !== 0 }), [Z.fmt(h, m)]));
      var kr = m === 0 ? 'Krótka wskazówka staje dokładnie na ' + h + '.' : m === 30 ? 'Wpół do: krótka wskazówka staje w połowie drogi między ' + h + ' a ' + nast(h) + '.'
        : 'Krótka wskazówka staje trochę za ' + h + ', w stronę ' + nast(h) + (m > 30 ? ' – już bliżej ' + nast(h) + '.' : '.');
      k.push(krok(kr, scena({ h: h, m: m, podsw: 'h' }), [Z.fmt(h, m)]));
      k.push(krok('Przeciągnij wskazówki palcem albo myszką. Możesz też użyć przycisków − i + pod zegarem.', scena({ h: h, m: m }), [Z.fmt(h, m)]));
      return { metoda: { id: 'tm-zegar-ustaw', nazwa: 'Jak ustawić wskazówki' }, kroki: k, zadanie: 'Ustaw: ' + Z.fmt(h, m) };
    },
    'zegar-doba': function (t) {
      var k = [krok('Doba ma 24 godziny. W ciągu doby krótka wskazówka obiega tarczę dwa razy: raz w nocy i przed południem, drugi raz po południu i wieczorem.', scena({ h: t.h, m: t.m, ring24: true }))];
      if (t.wariant === 'na24') {
        if (t.H < 12) k.push(krok('Rano godzina na zegarze 24-godzinnym jest taka sama jak na tarczy: ' + t.h + '.', scena({ h: t.h, m: t.m, podsw: 'h', ring24: true }), ['rano: ' + t.h]));
        else k.push(krok('Po południu i wieczorem do godziny z tarczy dodajemy 12. Na tarczy krótka wskazówka pokazuje ' + t.h + '.', scena({ h: t.h, m: t.m, podsw: 'h', ring24: true }), [t.h + ' + 12 = ?']));
      } else {
        k.push(krok('Godzina ' + t.H + ' jest większa niż 12, więc to po południu albo wieczorem. Na tarczy odejmujemy 12.', scena({ h: t.h, m: t.m, wsk: 'brak', ring24: true }), [t.H + ' − 12 = ?']));
      }
      k.push(krok('Minuty się nie zmieniają' + (t.m ? '' : ' – nadal 00') + '. Wpisz godzinę i minuty.', scena({ h: t.h, m: t.m, ring24: true, wsk: t.wariant === 'na24' ? 'obie' : 'brak' }), k[k.length - 1].zapis));
      return { metoda: { id: 'tm-zegar-doba', nazwa: 'Zegar 24-godzinny' }, kroki: k, zadanie: t.wariant === 'na24' ? 'Godzina ' + t.pora + ': ? : ?' : Z.fmt(t.H, t.m) + ' → ? : ?' };
    },
    'zegar-uplyw': function (t) {
      var S = t.S, E = t.E, od = Math.floor(S / 60) * 60, dok = Math.ceil(E / 60) * 60;
      if (dok === od) dok += 60;
      var f = function (v) { return Z.fmt(Math.floor(v / 60), v % 60); };
      var skoki = [], v = S, gs = 0;
      while (v + 60 <= E) { skoki.push({ od: v, do: v + 60, et: '1 godz.' }); v += 60; gs++; }
      if (v < E) {
        var dop = Math.ceil(v / 60) * 60;
        if (dop < E && dop > v) { skoki.push({ od: v, do: dop, et: (dop - v) + ' min' }); skoki.push({ od: dop, do: E, et: (E - dop) + ' min' }); }
        else skoki.push({ od: v, do: E, et: (E - v) + ' min' });
      }
      var os = function (sk, pyt) { return { typ: 'tm-os', od: od, do: dok, punkty: [{ v: S, et: f(S) }].concat(pyt ? [] : [{ v: E, et: f(E), kolor: '#2e9d5b' }]), skoki: sk }; };
      var k = [];
      if (t.wariant === 'ile') {
        k.push(krok('Narysujmy oś czasu. Zaznaczamy początek ' + f(S) + ' i koniec ' + f(E) + '.', os([])));
        if (gs) k.push(krok('Skaczemy po osi pełnymi godzinami, dopóki nie przeskoczymy końca: ' + Odmiana.odm(gs, 'jeden skok', gs + ' skoki', gs + ' skoków') + ' po 1 godzinie.', os(skoki.slice(0, gs))));
        if (skoki.length > gs) k.push(krok('Resztę drogi do ' + f(E) + ' skaczemy minutami' + (skoki.length - gs > 1 ? ': najpierw do pełnej godziny, potem dalej' : '') + '.', os(skoki)));
        k.push(krok('Dodaj wszystkie skoki: godziny osobno i minuty osobno. Wpisz, ile godzin i ile minut trwa ' + t.polecenie.split('Ile trwa ')[1], os(skoki), ['? godz. ? min']));
        return { metoda: { id: 'tm-zegar-uplyw', nazwa: 'Ile trwa? Skoki na osi czasu' }, kroki: k, zadanie: f(S) + ' → ' + f(E) + ' = ? godz. ? min' };
      }
      k.push(krok('Zaczynamy od ' + f(S) + ' i dodajemy ' + Z.trwanie(t.d) + '. Narysujmy oś czasu.', os([], true)));
      var et = skoki.map(function (s) { return s.et; });
      var sk2 = skoki.map(function (s, i) { return { od: s.od, do: s.do, et: i === skoki.length - 1 ? '?' : s.et }; });
      if (gs) k.push(krok('Najpierw pełne godziny: ' + Odmiana.odm(gs, 'jeden skok', gs + ' skoki', gs + ' skoków') + ' po 1 godzinie.', os(skoki.slice(0, gs), true)));
      if (skoki.length > gs) k.push(krok('Potem minuty' + (skoki.length - gs > 1 ? ': najpierw do pełnej godziny (' + et[gs] + '), a resztę dalej' : '') + '.', os(skoki, true)));
      k.push(krok('W którym miejscu osi kończy się ostatni skok? Wpisz tę godzinę i minuty.', os(sk2, true), [f(S) + ' + ' + Z.trwanieKrotko(t.d) + ' = ? : ?']));
      return { metoda: { id: 'tm-zegar-koniec', nazwa: 'O której koniec? Skoki na osi czasu' }, kroki: k, zadanie: f(S) + ' + ' + Z.trwanie(t.d) + ' = ? : ?' };
    }
  };

  // ------------------------------------------------------------------ rejestracja

  T.rejestruj({
    id: 'zegar', nazwa: 'Zegar', krotko: 'zadań z zegarem', ikona: '🕐',
    pytanieRodzaje: 'Jakie zadania z zegarem?', pytaniePoziom: 'Jak dokładnie odczytujemy godziny?',
    drobny: 'Krótka wskazówka – godziny, długa – minuty. Z upływem czasu dochodzą 2 zadania więcej. Punkt za każde zadanie (pół – z podpowiedzią). Wynik i czas zapisują się w historii – bez tablicy wyników.',
    rodzaje: {
      'zegar-odczyt': { ikona: '🕐', nazwa: 'Która godzina?', opis: 'Odczytaj godzinę z tarczy.', opisFormularz: 'odczytaj godzinę z tarczy ze wskazówkami' },
      'zegar-ustaw': { ikona: '👆', nazwa: 'Ustaw wskazówki', opis: 'Najpierw długa wskazówka (minuty), potem krótka (godziny).', opisFormularz: 'przesuń wskazówki na tarczy: „wpół do ósmej”, 7:30' },
      'zegar-doba': { ikona: '🌙', nazwa: 'Zegar 24-godzinny', opis: 'Po południu do godziny z tarczy dodajemy 12.', opisFormularz: 'rano i wieczorem: 7:00 czy 19:00?' },
      'zegar-uplyw': { ikona: '⏳', nazwa: 'Upływ czasu', opis: 'Skaczemy po osi czasu: godzinami, potem minutami.', opisFormularz: 'ile trwa film? o której koniec treningu?' }
    },
    poziomy: {
      1: { nazwa: 'Pełne godziny', opis: 'np. 7:00' },
      2: { nazwa: 'Wpół do', opis: 'też 7:30' },
      3: { nazwa: 'Kwadranse', opis: '7:15, 7:45' },
      4: { nazwa: 'Co 5 minut', opis: 'np. 7:25' },
      5: { nazwa: 'Co minutę', opis: 'np. 7:23' }
    },
    // 6 / 9 / 12 – pełne rzędy po 3 tarcze (prośba rodzica 07.12.2026)
    liczby: [6, 9, 12],
    domyslne: { rodzaje: ['zegar-odczyt', 'zegar-ustaw'], poziom: 2, liczba: 9 },
    // upływ czasu (większe karty, 2 w rzędzie): z innymi rodzajami zawsze 2 zadania NAD wybraną liczbę i zawsze na końcu –
    // tarcze wypełniają pełne rzędy, a upływ czasu jeden pełny rząd (prośba rodzica 07.12.2026)
    podzial: function (u, rodzaje) {
      if (rodzaje.indexOf('zegar-uplyw') < 0 || rodzaje.length === 1) return Generator.podzial(u.liczba, rodzaje);
      var inne = rodzaje.filter(function (r) { return r !== 'zegar-uplyw'; });
      var p = Generator.podzial(u.liczba, inne);
      p['zegar-uplyw'] = 2;
      return p;
    },
    naKoniec: ['zegar-uplyw'],
    // większe tarcze (2 zadania w rzędzie): upływ czasu, a na poziomie „co minutę” wszystkie zadania
    generuj: function (r, u) { var t = GEN[r](u); t.tmDuza = r === 'zegar-uplyw' || u.poziom === 5; return t; },
    karta: function (t, i, k) { if (t.tmDuza || t.rodzaj === 'zegar-uplyw') k.classList.add('tm-duza'); KARTY[t.rodzaj](t, i, k); },
    odswiez: odswiez, klik: klik, wskaznik: wskaznik, klucz: klucz,
    podpowiedz: function (t) { return PODP[t.rodzaj](t); },
    odpowiedzTekst: function (t) {
      if (t.rodzaj === 'zegar-uplyw' && t.wariant === 'ile') return t.pola[0].odp + ' godz. ' + t.pola[1].odp + ' min';
      return Z.fmt(t.pola[0].odp, t.pola[1].odp);
    },
    instrukcja: function (lista) {
      var ma = function (r) { return lista.some(function (t) { return t.rodzaj === r; }); };
      return 'Krótka wskazówka pokazuje godziny, długa – minuty.' + (ma('zegar-odczyt') || ma('zegar-doba') ? ' Godzinę wpisz w pierwszym okienku, minuty w drugim.' : '') +
        (ma('zegar-ustaw') ? ' Wskazówki przesuwasz palcem albo myszką – albo przyciskami − i + pod zegarem.' : '');
    },
    instrukcjaDruk: function (lista) {
      return 'Krótka wskazówka – godziny, długa – minuty. Wpisz godziny i minuty w okienka.' +
        (lista.some(function (t) { return t.rodzaj === 'zegar-ustaw'; }) ? ' Gdzie trzeba – dorysuj wskazówki na tarczy.' : '');
    },
    cwiczyc: {
      'zegar-odczyt': 'krótka wskazówka – godziny, długa – minuty; minuty licz piątkami (5, 10, 15…).',
      'zegar-ustaw': 'najpierw ustaw długą wskazówkę (minuty), potem krótką – przy „wpół do” krótka stoi w połowie drogi.',
      'zegar-doba': 'po południu i wieczorem do godziny z tarczy dodaj 12 (3 po południu to 15).',
      'zegar-uplyw': 'na osi czasu skacz najpierw pełnymi godzinami, potem minutami.'
    }
  });

  window.Zegar = Z;
})();
