/* progress.js – podsumowanie po sesji, postępy w kolejnych dniach (wykres SVG bez bibliotek)
   i blokada panelu rodzica. Wszystko tu to czyste funkcje (bez DOM), więc da się je testować. */
(function () {
  'use strict';

  var P = {};

  // najmniej 0 – starsze wpisy historii mogą mieć ujemny wynik (−1 za trzecią próbę)
  function procentRankingu(h) { return Math.max(0, h.procentRanking != null ? h.procentRanking : h.procent); }
  P.procentRankingu = procentRankingu;
  P.lepiej = function (poprzedni, wpis) {
    return 'Lepiej niż ostatnio: było ' + Math.round(procentRankingu(poprzedni)) + '%, jest ' + Math.round(procentRankingu(wpis)) + '%! 📈';
  };

  function dzienLokalny(iso) {
    var d = new Date(iso);
    function z(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }
  P.dzienLokalny = dzienLokalny;

  var NAZWA_OP = { dodawanie: 'Dodawanie', odejmowanie: 'Odejmowanie', mnozenie: 'Mnożenie', dzielenie: 'Dzielenie' };

  function zKlucza(z) {
    if (z.a != null) return [z.a, z.b];
    var m = String(z.k || '').match(/^(\d+)\D(\d+)$/);
    return m ? [+m[1], +m[2]] : null;
  }
  function zapis(z) {
    var ab = zKlucza(z);
    return ab ? ab[0] + ' ' + Generator.ZNAK[z.typ] + ' ' + ab[1] : z.k;
  }

  // ---------- ekran podsumowania ----------

  // wpis – wynik sesji (Session.wynik); zmiany – wynik Slabe.aktualizuj; poprzedni – wcześniejszy wpis
  // tego dziecka (do porównania) albo null. Zwraca { dobrze: [tekst], cwiczyc: [tekst] }.
  P.podsumowanie = function (wpis, zmiany, poprzedni) {
    var dobrze = [], cwiczyc = [];
    var zad = wpis.zadania || [];
    if (wpis.rozgrzewka && window.Rozgrzewka) return Rozgrzewka.podsumowanie(wpis, zmiany);
    if (wpis.duza) return podsumowanieDuzej(wpis, poprzedni);
    if (wpis.pisemne) return podsumowaniePisemne(wpis, poprzedni);
    if (wpis.temat && window.Tematy) return Tematy.podsumowanie(wpis, poprzedni);
    if (wpis.przestrzen && window.Przestrzen) return Przestrzen.podsumowanie(wpis, poprzedni);
    var czyste = function (z) { return !z.p && !z.h; };

    // działania: ile za pierwszym razem
    ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'].forEach(function (op) {
      var l = zad.filter(function (z) { return z.typ === op && !z.tx && !z.zg; });
      if (!l.length) return;
      var ok = l.filter(czyste).length;
      if (ok === l.length) dobrze.push(NAZWA_OP[op] + ': wszystkie ' + l.length + ' za pierwszym razem! 🌟');
      else if (ok / l.length >= 0.7) dobrze.push(NAZWA_OP[op] + ': ' + ok + ' z ' + l.length + ' za pierwszym razem.');
    });
    var tx = zad.filter(function (z) { return z.tx; });
    if (tx.length && tx.every(czyste)) dobrze.push(tx.length === 1 ? 'Zadanie z treścią – od razu dobrze! 📖' : 'Zadania z treścią – wszystkie od razu dobrze! 📖');
    var zg = zad.filter(function (z) { return z.zg; });
    var zgOk = zg.filter(czyste).length;
    if (zg.length && (zgOk === zg.length || (zg.length >= 4 && zgOk >= zg.length - 1))) dobrze.push('Wyzwania: ' + zg.filter(czyste).length + ' z ' + zg.length + ' od razu dobrze! 🧩');
    if (zad.length && zad.every(function (z) { return !z.h; })) dobrze.push('Wszystko bez podpowiedzi! 💪');
    var opan = (zmiany && zmiany.opanowane || []).map(Slabe.opis);
    if (opan.length) dobrze.push('Opanowane: ' + opan.join('; ') + ' – już nie jest trudne! 🎉');
    var post = (zmiany && zmiany.postep || []).map(Slabe.opis);
    if (post.length) dobrze.push('Coraz lepiej: ' + post.join('; ') + '.');
    if (poprzedni) {
      var roznica = procentRankingu(wpis) - procentRankingu(poprzedni);
      // porównujemy tylko podobne zestawy: ten sam poziom i te same działania z tym samym zakresem
      var podobne = poprzedni.poziom === wpis.poziom && String(poprzedni.zakresy) === String(wpis.zakresy);
      if (roznica >= 5 && podobne) dobrze.push(P.lepiej(poprzedni, wpis));
      var tyleSamo = podobne && poprzedni.liczbowe === wpis.liczbowe;
      if (tyleSamo && wpis.czasMs < poprzedni.czasMs * 0.9) dobrze.push('Szybciej niż ostatnio! ⏱️');
    }

    // co poćwiczyć: konkretne działania mnożenia i rodzaje zadań +/−
    var trudne = {}, kolej = [];
    zad.forEach(function (z) {
      if (czyste(z)) return;
      var k = z.tx ? 'tx' : z.zg ? 'zg:' + z.zg : (window.Slabe ? Slabe.klucz(z) : null);
      if (!k) return;
      if (!trudne[k]) { trudne[k] = []; kolej.push(k); }
      trudne[k].push(z);
    });
    var mnoz = [], dziel = [];
    kolej.forEach(function (k) {
      var l = trudne[k];
      if (k === 'tx') cwiczyc.push('Zadania z treścią: przeczytaj powoli pytanie i pomyśl, jakie to działanie.');
      else if (/^zg:/.test(k)) cwiczyc.push('Wyzwania: ' + (window.Zagadki && Zagadki.NAZWY[k.slice(3)] ? Zagadki.NAZWY[k.slice(3)].toLowerCase() : k.slice(3)) + '.');
      else if (/^x:/.test(k)) mnoz.push(zapis(l[0]));
      else if (/^p:/.test(k)) dziel.push(zapis(l[0]));
      else { var op = Slabe.opis(k); cwiczyc.push(op.charAt(0).toUpperCase() + op.slice(1) + ', np. ' + l.map(zapis).slice(0, 2).join(', ') + '.'); }
    });
    // mnożenie w jednej linijce, żeby lista była krótka
    if (dziel.length) cwiczyc.unshift('Dzielenie: ' + dziel.join(', ') + '.');
    if (mnoz.length) cwiczyc.unshift('Mnożenie: ' + mnoz.join(', ') + '.');
    if (!dobrze.length) dobrze.push('Wszystkie zadania są policzone – to już sukces! 🙂');
    return { dobrze: dobrze, cwiczyc: cwiczyc };
  };

  // Działania pisemne: ile od razu dobrze, bez podpowiedzi; co poćwiczyć (przeniesienie, pożyczka, przez zero).
  function podsumowaniePisemne(wpis, poprzedni) {
    var dobrze = [], cwiczyc = [], zad = wpis.zadania || [];
    var czyste = function (z) { return !z.p && !z.h; }, ok = zad.filter(czyste).length;
    if (zad.length && ok === zad.length) dobrze.push('Wszystkie ' + zad.length + ' działania od razu dobrze! 🌟');
    else if (zad.length && ok / zad.length >= 0.6) dobrze.push(ok + ' z ' + zad.length + ' działań od razu dobrze.');
    var przen = zad.filter(function (z) { return z.prz; });
    if (przen.length >= 2 && przen.every(czyste)) dobrze.push('Przeniesienia i pożyczki – bez pomyłki! 💪');
    if (zad.length && zad.every(function (z) { return !z.h; })) dobrze.push('Wszystko bez podpowiedzi!');
    if (poprzedni) {
      var roznica = procentRankingu(wpis) - procentRankingu(poprzedni);
      if (roznica >= 5) dobrze.push(P.lepiej(poprzedni, wpis));
      if (poprzedni.max === wpis.max && wpis.czasMs < poprzedni.czasMs * 0.9) dobrze.push('Szybciej niż ostatnio! ⏱️');
    }
    var znak = function (z) { return ' ' + ({ dodawanie: '+', odejmowanie: '−', mnozenie: '×', dzielenie: ':' }[z.typ] || '−') + ' '; };
    var zle = zad.filter(function (z) { return !czyste(z); });
    var grupa = function (lista, tekst) { if (lista.length) cwiczyc.push(tekst + lista.slice(0, 3).map(function (z) { return z.a + znak(z) + z.b; }).join(', ') + '.'); };
    grupa(zle.filter(function (z) { return z.typ === 'dodawanie' && z.prz; }), 'Dodawanie z przeniesieniem – pamiętaj o jedynce nad następną kolumną, np. ');
    grupa(zle.filter(function (z) { return z.typ === 'odejmowanie' && z.zero; }), 'Pożyczanie przez zero – zero zamienia się w 9, np. ');
    grupa(zle.filter(function (z) { return z.typ === 'odejmowanie' && z.prz && !z.zero; }), 'Odejmowanie z pożyczką – po pożyczce cyfra z lewej jest mniejsza o 1, np. ');
    grupa(zle.filter(function (z) { return z.typ === 'mnozenie' && z.prz; }), 'Mnożenie z przeniesieniem – najpierw pomnóż, potem dodaj cyfrę z kratki, np. ');
    grupa(zle.filter(function (z) { return z.typ === 'dzielenie'; }), 'Dzielenie pisemne – ile razy się mieści, mnożę, odejmuję, spisuję kolejną cyfrę, np. ');
    grupa(zle.filter(function (z) { return z.typ !== 'dzielenie' && !z.prz; }), 'Licz spokojnie kolumna po kolumnie, np. ');
    if (!dobrze.length) dobrze.push('Wszystkie działania policzone – to już sukces! 🙂');
    return { dobrze: dobrze, cwiczyc: cwiczyc };
  }

  // Duża zagadka: pola od razu dobrze, poprawki, podpowiedź, porównanie z poprzednią dużą zagadką tego typu.
  function podsumowanieDuzej(wpis, poprzedni) {
    var dobrze = [], cwiczyc = [], z = (wpis.zadania || [])[0] || {}, pol = z.pol || wpis.max, odRazu = z.odRazu || 0, popr = z.popr || 0;
    var f = function (n) { return n + ' ' + Odmiana.odm(n, 'pole', 'pola', 'pól'); };
    if (odRazu === pol) dobrze.push('Wszystkie ' + f(pol) + ' od razu dobrze! 🌟');
    else if (odRazu / pol >= 0.7) dobrze.push(odRazu + ' z ' + pol + ' pól od razu dobrze.');
    if (!z.h) dobrze.push('Całe wyzwanie bez podpowiedzi! 💪');
    if (poprzedni) {
      var roznica = procentRankingu(wpis) - procentRankingu(poprzedni);
      if (roznica >= 5) dobrze.push(P.lepiej(poprzedni, wpis));
      if (poprzedni.poziom === wpis.poziom && poprzedni.max === wpis.max && wpis.czasMs < poprzedni.czasMs * 0.9) dobrze.push('Szybciej niż ostatnio! ⏱️');
    }
    if (popr) cwiczyc.push('Poprawki: ' + f(popr) + '. Licz spokojnie i sprawdzaj każde pole przed „Sprawdź”.');
    if (!dobrze.length) dobrze.push('Całe wielkie wyzwanie zrobione – to już sukces! 🙂');
    return { dobrze: dobrze, cwiczyc: cwiczyc };
  }

  // ---------- postępy w kolejnych dniach ----------

  // Zwraca dni z sesjami (od najstarszego): { dzien, etykieta, sesji, procent (średnia), minuty (suma), gwiazdki (suma) }.
  P.dni = function (historia, imie) {
    var mapa = {}, lista = [];
    historia.filter(function (h) { return h.imie === imie; }).forEach(function (h) {
      var d = dzienLokalny(h.data);
      if (!mapa[d]) { mapa[d] = { dzien: d, sesji: 0, sumaProc: 0, ms: 0, gwiazdki: 0 }; lista.push(mapa[d]); }
      var x = mapa[d];
      x.sesji++; x.sumaProc += procentRankingu(h) || 0; x.ms += h.czasMs || 0; x.gwiazdki += h.gwiazdki || 0;
    });
    lista.sort(function (a, b) { return a.dzien < b.dzien ? -1 : 1; });
    return lista.map(function (x) {
      return {
        dzien: x.dzien, etykieta: x.dzien.slice(8, 10) + '.' + x.dzien.slice(5, 7), sesji: x.sesji,
        procent: Math.round(x.sumaProc / x.sesji * 10) / 10,
        minuty: Math.round(x.ms / 6000) / 10,
        gwiazdki: x.gwiazdki
      };
    });
  };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function zaokr(x) { return Math.round(x * 10) / 10; }

  // „Ładna” górna granica osi (połowa też jest liczbą całkowitą): 4, 6, 10, 20, 30, 40, 60…
  P.goraOsi = function (max) {
    var kroki = [4, 6, 10, 20, 30, 40, 60, 80, 100, 120, 180, 240, 360];
    for (var i = 0; i < kroki.length; i++) if (max <= kroki[i]) return kroki[i];
    return Math.ceil(max / 60) * 60;
  };

  // Trzy małe wykresy pod sobą, ze wspólną osią dni (jedna oś Y na wykres – bez podwójnych osi):
  // wynik w % (linia), czas ćwiczeń w minutach (słupki), zdobyte gwiazdki (słupki).
  // Każdy punkt ma niewidoczny, większy obszar z data-tip (podpowiedź po najechaniu – app.js).
  P.wykresSvg = function (dni, szer) {
    szer = Math.max(320, szer || 760);
    var L = 46, R = 16, H = 132, ODST = 30, GORA = 26;
    var n = dni.length, krok = (szer - L - R) / Math.max(n, 1);
    var x = function (i) { return L + krok * (i + 0.5); };
    var wys = GORA + 3 * (H + ODST) + 8;
    var o = ['<svg class="wykres" viewBox="0 0 ' + szer + ' ' + wys + '" width="100%" role="img" aria-label="Postępy w kolejnych dniach: wynik, czas i gwiazdki" xmlns="http://www.w3.org/2000/svg">'];
    var co = Math.max(1, Math.ceil(n / Math.floor((szer - L - R) / 46)));   // co który dzień podpisać

    var panele = [
      { tytul: 'Wynik (%)', klucz: 'procent', max: 100, kreski: [0, 50, 100], klasa: 'w-proc', linia: true, jedn: '%' },
      { tytul: 'Czas ćwiczeń (minuty)', klucz: 'minuty', max: P.goraOsi(Math.max.apply(null, dni.map(function (d) { return d.minuty; }).concat([1]))), klasa: 'w-czas', jedn: ' min' },
      { tytul: 'Zdobyte gwiazdki', klucz: 'gwiazdki', max: P.goraOsi(Math.max.apply(null, dni.map(function (d) { return d.gwiazdki; }).concat([3]))), klasa: 'w-gw', jedn: ' ★' }
    ];
    panele.forEach(function (p, pi) {
      var y0 = GORA + pi * (H + ODST), dol = y0 + H;
      var y = function (v) { return dol - (v / p.max) * (H - 18); };
      if (!p.kreski) p.kreski = [0, p.max / 2, p.max];
      o.push('<text class="w-tytul" x="' + L + '" y="' + (y0 - 6) + '">' + esc(p.tytul) + '</text>');
      p.kreski.forEach(function (k) {
        o.push('<line class="w-siatka" x1="' + L + '" x2="' + (szer - R) + '" y1="' + zaokr(y(k)) + '" y2="' + zaokr(y(k)) + '"/>');
        o.push('<text class="w-os" x="' + (L - 6) + '" y="' + zaokr(y(k) + 4) + '" text-anchor="end">' + String(zaokr(k)).replace('.', ',') + '</text>');
      });
      if (p.linia) {
        if (n > 1) o.push('<polyline class="' + p.klasa + ' w-linia" points="' + dni.map(function (d, i) { return zaokr(x(i)) + ',' + zaokr(y(d[p.klucz])); }).join(' ') + '"/>');
        dni.forEach(function (d, i) {
          o.push('<circle class="' + p.klasa + ' w-punkt" cx="' + zaokr(x(i)) + '" cy="' + zaokr(y(d[p.klucz])) + '" r="5"/>');
        });
      } else {
        var sz = Math.min(28, Math.max(6, krok * 0.55));
        dni.forEach(function (d, i) {
          var v = d[p.klucz], h = Math.max(v > 0 ? 2 : 0, dol - y(v));
          if (!h) return;
          var r = Math.min(4, sz / 2, h);
          var xl = zaokr(x(i) - sz / 2), yt = zaokr(dol - h);
          // słupek z zaokrąglonym górnym końcem, przyklejony do osi
          o.push('<path class="' + p.klasa + ' w-slupek" d="M' + xl + ',' + dol + 'V' + zaokr(yt + r) + 'Q' + xl + ',' + yt + ' ' + zaokr(xl + r) + ',' + yt +
            'H' + zaokr(xl + sz - r) + 'Q' + zaokr(xl + sz) + ',' + yt + ' ' + zaokr(xl + sz) + ',' + zaokr(yt + r) + 'V' + dol + 'Z"/>');
        });
      }
      // ostatnia wartość podpisana wprost
      if (n) {
        var ost = dni[n - 1];
        o.push('<text class="w-wartosc" x="' + zaokr(Math.min(x(n - 1), szer - R - 4)) + '" y="' + zaokr(y(ost[p.klucz]) - 9) + '" text-anchor="middle">' +
          String(ost[p.klucz]).replace('.', ',') + p.jedn + '</text>');
      }
      o.push('<line class="w-baza" x1="' + L + '" x2="' + (szer - R) + '" y1="' + dol + '" y2="' + dol + '"/>');
    });
    // podpisy dni (pod ostatnim wykresem) i obszary podpowiedzi przez całą wysokość
    var dolOst = GORA + 2 * (H + ODST) + H;
    dni.forEach(function (d, i) {
      if (i % co === 0 || i === n - 1) o.push('<text class="w-os" x="' + zaokr(x(i)) + '" y="' + (dolOst + 18) + '" text-anchor="middle">' + d.etykieta + '</text>');
      var tip = d.etykieta + ' · sesji: ' + d.sesji + ' · wynik ' + String(d.procent).replace('.', ',') + '% · ' + String(d.minuty).replace('.', ',') + ' min · ★ ' + d.gwiazdki;
      o.push('<rect class="w-traf" x="' + zaokr(x(i) - krok / 2) + '" y="' + (GORA - 20) + '" width="' + zaokr(krok) + '" height="' + (dolOst - GORA + 20) + '" data-i="' + i + '" data-tip="' + esc(tip) + '"><title>' + esc(tip) + '</title></rect>');
    });
    o.push('</svg>');
    return o.join('');
  };

  window.Postepy = P;

  // ---------- blokada panelu rodzica ----------
  // Proste pytanie dla dorosłego: „Ile to 7 × 13?” – jedna liczba jednocyfrowa (6–9), druga 12–19.
  var B = {};
  B.nowe = function () {
    var a = Util.losujInt(6, 9), b = Util.losujInt(12, 19);
    return { a: a, b: b, tekst: 'Ile to ' + a + ' × ' + b + '?', odp: a * b };
  };
  B.sprawdz = function (pyt, odp) {
    var v = parseInt(String(odp == null ? '' : odp).replace(/\s/g, ''), 10);
    return !!pyt && !isNaN(v) && v === pyt.odp;
  };
  window.Blokada = B;
})();
