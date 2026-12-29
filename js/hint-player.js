/* hint-player.js – okno „Jak to policzyć?”: odtwarzanie kroków podpowiedzi
   (dalej / wstecz / powtórz krok / od początku / inny sposób / zamknij) i ekran „Galeria sposobów liczenia”.
   Przycisk „Przeczytaj” (#podp-czytaj) czyta narrację kroku (PodpOkno.narracja(), tts.js);
   każdy krok wysyła też zdarzenie „podpowiedz-krok” z { tekst, mowa }. */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var O = { stan: null };

  function zbudujZapis(linie, poprzednie) {
    var kont = $('#podp-zapis');
    kont.innerHTML = '';
    linie.forEach(function (l, i) {
      var div = document.createElement('div');
      div.className = 'podp-linia' + (poprzednie.indexOf(l) < 0 ? ' nowa' : '');
      // „?” w działaniu jako kratka do wypełnienia
      l.split('?').forEach(function (cz, j) {
        if (j > 0) { var p = document.createElement('span'); p.className = 'podp-okienko'; p.textContent = '?'; div.appendChild(p); }
        div.appendChild(document.createTextNode(cz));
      });
      kont.appendChild(div);
    });
    kont.hidden = !linie.length;
  }

  // Narracja z wyróżnionymi liczbami.
  function pokazTekst(t) {
    var el = $('#podp-tekst');
    el.innerHTML = '';
    String(t).split(/(\d+|\?)/).forEach(function (cz) {
      if (!cz) return;
      if (/^\d+$/.test(cz) || cz === '?') { var b = document.createElement('b'); b.textContent = cz; el.appendChild(b); }
      else el.appendChild(document.createTextNode(cz));
    });
  }

  function rysujKrok(nr, wstecz) {
    var st = O.stan, k = st.kroki[nr];
    var poprz = (!wstecz && nr > 0) ? st.kroki[nr - 1].zapis : (wstecz ? k.zapis : []);
    st.nr = nr;
    var scena = $('#podp-scena');
    scena.innerHTML = PodpRysuj.wKadrze(PodpRysuj.svg(k.rys, st.minW, st.minH), st.kadry[PodpRysuj.klucz(k.rys)]);
    scena.hidden = !k.rys;
    $('#podp-zapis').style.setProperty('--po-ruchu', PodpRysuj.czas(k.rys) + 's');
    zbudujZapis(k.zapis, poprz);
    pokazTekst(k.tekst);
    var kropki = $('#podp-kroki');
    kropki.innerHTML = '';
    st.kroki.forEach(function (_, i) {
      var s = document.createElement('span');
      s.className = 'podp-kropka' + (i === nr ? ' teraz' : i < nr ? ' byla' : '');
      kropki.appendChild(s);
    });
    var ost = nr === st.kroki.length - 1;
    $('#podp-wstecz').disabled = nr === 0;
    $('#podp-poczatek').hidden = nr < 2;
    $('#podp-dalej').textContent = ost ? (st.tryb === 'galeria' ? 'Koniec ✔' : st.tryb === 'rozwiazanie' ? 'Rozumiem ✔' : 'Teraz ja! ✏️') : 'Dalej →';
    $('#podp-dalej').classList.toggle('ostatni', ost);
    $('#podp-wynik').hidden = !(st.tryb === 'galeria' && ost);
    $('#podp-wynik-tekst').hidden = true;
    if (window.Mowa) Mowa.zatrzymaj();
    document.dispatchEvent(new CustomEvent('podpowiedz-krok', { detail: { tekst: k.tekst, mowa: Podpowiedzi.mowa(k.mowa || k.tekst), nr: nr, ostatni: ost } }));
  }

  // h = wynik Podpowiedzi.dlaZadania / Podpowiedzi.przyklad; o = { tryb, info, naKoniec(policzeSam) }
  O.otworz = function (h, o) {
    o = o || {};
    var minW = 0, minH = 0;
    h.kroki.forEach(function (k) { var w = PodpRysuj.wymiary(k.rys); minW = Math.max(minW, w.w); minH = Math.max(minH, w.h); });
    // telefon: kadr wspólny dla kroków z tą samą sceną
    var sceny = {}, kadry = {};
    h.kroki.forEach(function (k) { if (k.rys) { var kl = PodpRysuj.klucz(k.rys); (sceny[kl] = sceny[kl] || []).push(PodpRysuj.svg(k.rys, minW, minH)); } });
    Object.keys(sceny).forEach(function (kl) { kadry[kl] = PodpRysuj.kadr(sceny[kl]); });
    O.stan = { h: h, kroki: h.kroki, nr: 0, tryb: o.tryb || 'zadanie', naKoniec: o.naKoniec, minW: minW, minH: minH, kadry: kadry, inaczej: o.inaczej, opcje: o };
    $('#podp-inaczej').hidden = !o.inaczej;
    $('#podp-metoda').textContent = h.metoda.nazwa;
    $('#podp-dzialanie').innerHTML = '';
    h.zadanie.split('?').forEach(function (cz, j) {
      if (j > 0) { var p = document.createElement('span'); p.className = 'podp-okienko'; p.textContent = '?'; $('#podp-dzialanie').appendChild(p); }
      $('#podp-dzialanie').appendChild(document.createTextNode(cz));
    });
    $('#podp-info').textContent = o.info || '';
    $('#podp-info').hidden = !o.info;
    $('#podp-inne').hidden = O.stan.tryb !== 'galeria';
    $('#podp-inne').textContent = h.tekstowe || h.zagadka ? '🎲 Inne zadanie' : '🎲 Inne liczby';
    $('#podp-czytaj').hidden = !(window.Mowa && Mowa.dostepna);
    $('#podpowiedz').hidden = false;
    document.body.classList.add('podp-otwarta');
    rysujKrok(0);
    $('#podp-dalej').focus();
  };

  O.zamknij = function (policzeSam) {
    if (!O.stan) return;
    var cb = O.stan.naKoniec;
    if (window.Mowa) Mowa.zatrzymaj();
    $('#podpowiedz').hidden = true;
    $('#podp-scena').innerHTML = '';
    document.body.classList.remove('podp-otwarta');
    O.stan = null;
    if (cb) cb(!!policzeSam);
  };

  O.otwarte = function () { return !!O.stan; };
  O.narracja = function () {
    if (!O.stan) return '';
    var k = O.stan.kroki[O.stan.nr];
    return Podpowiedzi.mowa(k.mowa || k.tekst);
  };

  O.dalej = function () {
    if (!O.stan) return;
    if (O.stan.nr < O.stan.kroki.length - 1) rysujKrok(O.stan.nr + 1);
    else O.zamknij(true);
  };
  O.wstecz = function () { if (O.stan && O.stan.nr > 0) rysujKrok(O.stan.nr - 1, true); };
  O.powtorz = function () { if (O.stan) rysujKrok(O.stan.nr); };      // ten sam krok jeszcze raz
  O.odPoczatku = function () { if (O.stan) { rysujKrok(0); $('#podp-dalej').focus(); } };

  function init() {
    $('#podp-dalej').addEventListener('click', O.dalej);
    $('#podp-wstecz').addEventListener('click', O.wstecz);
    $('#podp-powtorz').addEventListener('click', O.powtorz);
    $('#podp-poczatek').addEventListener('click', O.odPoczatku);
    $('#podp-inaczej').addEventListener('click', function () { var f = O.stan && O.stan.inaczej, h = f && f(); if (h) O.otworz(h, O.stan.opcje); });
    $('#podp-zamknij').addEventListener('click', function () { O.zamknij(false); });
    $('#podp-wynik').addEventListener('click', function () {
      var t = $('#podp-wynik-tekst');
      var h = O.stan.h;
      t.textContent = h.wynikTekst ? 'Wynik: ' + h.wynikTekst + ' ✔' : h.tekstowe ? 'Wynik: ' + h.wynik + (h.jednostka ? ' ' + h.jednostka : '') + ' ✔' : 'Wynik: ' + h.zadanie.replace('?', h.wynik) + ' ✔';
      t.hidden = false;
    });
    $('#podp-inne').addEventListener('click', function () {
      var m = O.stan.h.metoda;
      if (O.stan.h.inne) { O.otworz(O.stan.h.inne(), { tryb: 'galeria' }); return; }
      if (O.stan.h.tekstowe) { O.otworz(Tekstowe.przyklad(m.id), { tryb: 'galeria' }); return; }
      var l = Podpowiedzi.losujLiczby(m);
      var h = Podpowiedzi.przyklad(m, l[0], l[1]);
      O.otworz(h, { tryb: 'galeria' });
    });
    $('#podpowiedz').addEventListener('click', function (e) { if (e.target.id === 'podpowiedz') O.zamknij(false); });
    $('#podp-czytaj').addEventListener('click', function (e) { if (window.Mowa) Mowa.czytaj(O.narracja(), e.currentTarget); });
    document.addEventListener('keydown', function (e) {
      if (!O.stan) return;
      if (e.key === 'Escape') { e.preventDefault(); O.zamknij(false); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); O.dalej(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); O.wstecz(); }
    });
  }

  // ---------------------------------------------------------------- galeria

  O.renderGaleria = function (kont) {
    kont.innerHTML = '';
    Podpowiedzi.TYPY.forEach(function (typ) {
      var karta = Util.el('div', { class: 'karta galeria-grupa' }, [Util.el('h2', { text: Podpowiedzi.NAZWY_TYPOW[typ] })]);
      var siatka = Util.el('div', { class: 'galeria-siatka' });
      Podpowiedzi.METODY.filter(function (m) { return m.typ === typ; }).forEach(function (m) {
        var p = Podpowiedzi.przyklad(m);
        siatka.appendChild(Util.el('button', {
          type: 'button', class: 'galeria-metoda',
          onclick: function () { O.otworz(Podpowiedzi.przyklad(m), { tryb: 'galeria' }); }
        }, [
          Util.el('span', { class: 'galeria-przyklad', text: p.zadanie }),
          Util.el('b', { text: m.nazwa }),
          Util.el('span', { class: 'galeria-opis', text: m.krotko })
        ]));
      });
      karta.appendChild(siatka);
      kont.appendChild(karta);
    });
    if (window.Tekstowe && window.SZABLONY_TEKSTOWE) {
      var karta = Util.el('div', { class: 'karta galeria-grupa' }, [Util.el('h2', { text: 'Zadania z treścią' })]);
      var siatka = Util.el('div', { class: 'galeria-siatka' });
      Tekstowe.METODY.forEach(function (m) {
        siatka.appendChild(Util.el('button', {
          type: 'button', class: 'galeria-metoda',
          onclick: function () { var h = Tekstowe.przyklad(m.id); if (h) O.otworz(h, { tryb: 'galeria' }); }
        }, [
          Util.el('span', { class: 'galeria-przyklad', text: '📖' }),
          Util.el('b', { text: m.nazwa }),
          Util.el('span', { class: 'galeria-opis', text: m.krotko })
        ]));
      });
      karta.appendChild(siatka);
      kont.appendChild(karta);
    }
    if (window.Zagadki) {
      var kz = Util.el('div', { class: 'karta galeria-grupa' }, [Util.el('h2', { text: '🧩 Wyzwania' })]);
      var sz = Util.el('div', { class: 'galeria-siatka' });
      Zagadki.TYPY.forEach(function (typ) {
        sz.appendChild(Util.el('button', {
          type: 'button', class: 'galeria-metoda',
          onclick: function () { O.otworz(Zagadki.przyklad(typ), { tryb: 'galeria' }); }
        }, [
          Util.el('span', { class: 'galeria-przyklad', text: Zagadki.SYMBOL[typ] }),
          Util.el('b', { text: Zagadki.NAZWY[typ] }),
          Util.el('span', { class: 'galeria-opis', text: Zagadki.KROTKO[typ] })
        ]));
      });
      kz.appendChild(sz);
      kont.appendChild(kz);
    }
  };

  window.PodpOkno = O;
  if (document.getElementById('podpowiedz')) init();
})();
