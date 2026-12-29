/* weak.js – słabe punkty dziecka (PROMPT.md, rozdz. 12).
   Mnożenie: konkretne działania (7×8 i 8×7 to jedna pozycja „x:7×8”).
   Dzielenie: konkretne działania („p:56:8” to 56 : 8).
   Dodawanie i odejmowanie: rodzaj trudności (np. „d:prog-j” – przekroczenie progu, dwucyfrowa + jednocyfrowa).
   Pozycja trafia na listę po błędzie (sama podpowiedź bez błędu – nie); znika po 3 poprawnych odpowiedziach
   za pierwszym razem, bez podpowiedzi, w 3 różnych sesjach (nowy błąd zeruje licznik).
   Zadania z treścią i zagadki NIE zasilają listy (to nie są pojedyncze działania) – patrz PLAN.md, etap 5.
   Dane: Zapis.dane.slabe[imie] = { pozycje: { klucz: pozycja }, opanowane: [ { klucz, opis, data } ] }. */
(function () {
  'use strict';

  var S = {};

  S.UDZIAL = 0.3;        // najwyżej 30% zadań liczbowych w sesji
  S.SUKCESY = 3;         // tyle czystych sukcesów w różnych sesjach usuwa pozycję

  // ---------- rodzaje trudności (dodawanie i odejmowanie) ----------
  // Kolejność ma znaczenie: zadanie dostaje pierwszy pasujący rodzaj.
  var RODZAJE = [
    { k: 'd:do10', op: 'dodawanie', opis: 'dodawanie do 10', np: '4 + 5',
      pasuje: function (a, b) { return a + b <= 10; } },
    { k: 'd:prog10', op: 'dodawanie', opis: 'dodawanie z przejściem przez 10', np: '8 + 5',
      pasuje: function (a, b) { return a < 10 && b < 10; } },
    { k: 'd:pelna', op: 'dodawanie', opis: 'dodawanie do pełnej dziesiątki', np: '37 + 3',
      pasuje: function (a, b) { return (a + b) % 10 === 0 && a % 10 !== 0; } },
    { k: 'd:dziesiatki', op: 'dodawanie', opis: 'dodawanie pełnych dziesiątek', np: '36 + 20',
      pasuje: function (a, b) { return a % 10 === 0 || b % 10 === 0; } },
    { k: 'd:prog-j', op: 'dodawanie', opis: 'dodawanie z przekroczeniem progu (liczba jednocyfrowa)', np: '38 + 7',
      pasuje: function (a, b) { return Generator.przekraczaDod(a, b) && Math.min(a, b) < 10; } },
    { k: 'd:prog-dd', op: 'dodawanie', opis: 'dodawanie z przekroczeniem progu (dwie liczby dwucyfrowe)', np: '27 + 15',
      pasuje: function (a, b) { return Generator.przekraczaDod(a, b); } },
    { k: 'd:bez-j', op: 'dodawanie', opis: 'dodawanie bez przekroczenia progu (liczba jednocyfrowa)', np: '23 + 4',
      pasuje: function (a, b) { return Math.min(a, b) < 10; } },
    { k: 'd:bez-dd', op: 'dodawanie', opis: 'dodawanie bez przekroczenia progu (dwie liczby dwucyfrowe)', np: '23 + 45',
      pasuje: function () { return true; } },

    { k: 'o:do10', op: 'odejmowanie', opis: 'odejmowanie w zakresie 10', np: '9 − 4',
      pasuje: function (a) { return a <= 10; } },
    { k: 'o:prog10', op: 'odejmowanie', opis: 'odejmowanie z przejściem przez 10', np: '13 − 5',
      pasuje: function (a, b) { return a < 20 && b < 10 && Generator.przekraczaOdj(a, b); } },
    { k: 'o:od-pelnej', op: 'odejmowanie', opis: 'odejmowanie od pełnej dziesiątki', np: '40 − 7',
      pasuje: function (a, b) { return a % 10 === 0 && b % 10 !== 0; } },
    { k: 'o:do-pelnej', op: 'odejmowanie', opis: 'odejmowanie do pełnej dziesiątki', np: '47 − 7',
      pasuje: function (a, b) { return (a - b) % 10 === 0 && b % 10 !== 0; } },
    { k: 'o:dziesiatki', op: 'odejmowanie', opis: 'odejmowanie pełnych dziesiątek', np: '56 − 20',
      pasuje: function (a, b) { return b % 10 === 0; } },
    { k: 'o:prog-j', op: 'odejmowanie', opis: 'odejmowanie z przekroczeniem progu (liczba jednocyfrowa)', np: '43 − 8',
      pasuje: function (a, b) { return Generator.przekraczaOdj(a, b) && b < 10; } },
    { k: 'o:prog-dd', op: 'odejmowanie', opis: 'odejmowanie z przekroczeniem progu (dwie liczby dwucyfrowe)', np: '43 − 18',
      pasuje: function (a, b) { return Generator.przekraczaOdj(a, b); } },
    { k: 'o:bez-j', op: 'odejmowanie', opis: 'odejmowanie bez przekroczenia progu (liczba jednocyfrowa)', np: '48 − 5',
      pasuje: function (a, b) { return b < 10; } },
    { k: 'o:bez-dd', op: 'odejmowanie', opis: 'odejmowanie bez przekroczenia progu (dwie liczby dwucyfrowe)', np: '48 − 22',
      pasuje: function () { return true; } }
  ];
  var PO_KLUCZU = {};
  RODZAJE.forEach(function (r) { PO_KLUCZU[r.k] = r; });
  S.RODZAJE = RODZAJE;

  S.rodzaj = function (typ, a, b) {
    for (var i = 0; i < RODZAJE.length; i++) {
      var r = RODZAJE[i];
      if (r.op === typ && r.pasuje(a, b)) return r.k;
    }
    return null;
  };

  // Klucz słabego punktu dla zadania liczbowego (zadania z treścią i zagadki → null).
  S.klucz = function (t) {
    if (!t || t.tekst || t.zagadka || t.tx || t.zg) return null;
    var a = t.a, b = t.b;
    if (a == null && t.k) { var m = String(t.k).match(/^(\d+)\D(\d+)$/); if (m) { a = +m[1]; b = +m[2]; } }
    if (a == null) return null;
    if (t.typ === 'mnozenie') return 'x:' + Math.min(a, b) + '×' + Math.max(a, b);
    if (t.typ === 'dzielenie') return 'p:' + a + ':' + b;
    if (t.typ === 'dodawanie' || t.typ === 'odejmowanie') return S.rodzaj(t.typ, a, b);
    return null;
  };

  S.opis = function (klucz) {
    if (/^p:/.test(klucz)) { var q = klucz.slice(2).split(':'); return q[0] + ' : ' + q[1]; }
    if (/^x:/.test(klucz)) { var p = klucz.slice(2).split('×'); return p[0] === p[1] ? p[0] + ' × ' + p[1] : p[1] + ' × ' + p[0] + ' i ' + p[0] + ' × ' + p[1]; }
    return PO_KLUCZU[klucz] ? PO_KLUCZU[klucz].opis : klucz;
  };
  S.przyklad = function (klucz) { return PO_KLUCZU[klucz] ? PO_KLUCZU[klucz].np : ''; };
  S.dzialanie = function (klucz) {
    if (/^x:/.test(klucz)) return 'mnozenie';
    if (/^p:/.test(klucz)) return 'dzielenie';
    return PO_KLUCZU[klucz] ? PO_KLUCZU[klucz].op : null;
  };

  // Czy zadanie z puli pasuje do pozycji.
  S.pasuje = function (klucz, t) { return S.klucz(t) === klucz; };

  // ---------- dane dziecka ----------

  function dane() { return window.Zapis ? Zapis.dane : { slabe: {} }; }

  S.dziecka = function (imie, d) {
    d = d || dane();
    if (!d.slabe) d.slabe = {};
    var x = d.slabe[imie];
    if (!x || !x.pozycje) { x = d.slabe[imie] = { pozycje: {}, opanowane: (x && x.opanowane) || [] }; }
    if (!x.opanowane) x.opanowane = [];
    return x;
  };

  S.lista = function (imie, d) {
    var p = S.dziecka(imie, d).pozycje;
    return Object.keys(p).map(function (k) { return p[k]; })
      .sort(function (x, y) { return (x.sukcesy.length - y.sukcesy.length) || (y.bledy - x.bledy) || (x.klucz < y.klucz ? -1 : 1); });
  };

  // Podpowiedź bez błędu to nie pomyłka (29.12.2026): nie dodaje punktu na listę i nie zeruje postępu, ale też nie liczy się jako czyste rozwiązanie.
  // Po zakończonej sesji: wpis historii (Session.wynik) → zmiany listy.
  // Zwraca { dodane:[klucz], postep:[klucz], opanowane:[klucz] } – do ekranu podsumowania.
  S.aktualizuj = function (imie, wpis, d) {
    var x = S.dziecka(imie, d), teraz = Date.now();
    var zmiany = { dodane: [], postep: [], opanowane: [] };
    var wSesji = {};   // klucz → { zle: bool, czyste: bool }
    (wpis.zadania || []).forEach(function (z) {
      var k = S.klucz(z);
      if (!k) return;
      var w = wSesji[k] || (wSesji[k] = { zle: false, czyste: false, podp: false });
      if (z.p > 0) w.zle = true; else if (z.h) w.podp = true; else w.czyste = true;
    });
    Object.keys(wSesji).forEach(function (k) {
      var w = wSesji[k], poz = x.pozycje[k];
      if (w.zle) {
        if (!poz) {
          poz = x.pozycje[k] = { klucz: k, dzialanie: S.dzialanie(k), dodano: teraz, bledy: 0, sukcesy: [] };
          zmiany.dodane.push(k);
        } else if (poz.sukcesy.length) {
          poz.sukcesy = [];      // nowy błąd – liczymy od początku
        }
        poz.bledy++;
        poz.ostatniBlad = teraz;
        poz.zmieniono = teraz;
      } else if (poz && w.czyste && !w.podp && poz.sukcesy.indexOf(wpis.id) < 0) {
        poz.sukcesy.push(wpis.id);
        poz.zmieniono = teraz;
        if (poz.sukcesy.length >= S.SUKCESY) {
          delete x.pozycje[k];
          x.opanowane.push({ klucz: k, data: new Date(teraz).toISOString() });
          zmiany.opanowane.push(k);
        } else zmiany.postep.push(k);
      }
    });
    return zmiany;
  };

  // ---------- losowanie do sesji ----------

  // Wybiera zadania ze słabych punktów: razem najwyżej floor(30% · liczba), a w każdym działaniu
  // najwyżej floor(30% · zadań tego działania) (co najmniej 1), żeby jedno działanie nie było samymi słabymi punktami. pule = { op: [zadania pasujące do ustawień] }, podzial = { op: n }.
  // Zwraca { op: [zadania] } (bez powtórzeń).
  S.wybierz = function (pozycje, pule, podzial, liczba) {
    var limit = Math.floor(liczba * S.UDZIAL), wynik = {}, uzyte = {}, ile = 0;
    var naOp = {};
    Object.keys(podzial).forEach(function (op) { wynik[op] = []; naOp[op] = Math.min(podzial[op], Math.max(1, Math.floor(podzial[op] * S.UDZIAL))); });
    var kandydaci = Util.tasuj(pozycje || []).map(function (p) {
      var op = S.dzialanie(p.klucz);
      var pula = (pule[op] || []).filter(function (t) { return S.pasuje(p.klucz, t); });
      return { op: op, pula: Util.tasuj(pula) };
    }).filter(function (c) { return c.pula.length && podzial[c.op]; });
    var zmiana = true;
    while (ile < limit && zmiana) {      // po kolei: z każdej pozycji po jednym zadaniu, potem drugie…
      zmiana = false;
      for (var i = 0; i < kandydaci.length && ile < limit; i++) {
        var c = kandydaci[i];
        if (wynik[c.op].length >= naOp[c.op]) continue;
        while (c.pula.length && uzyte[c.pula[0].klucz]) c.pula.shift();
        if (!c.pula.length) continue;
        var t = c.pula.shift();
        uzyte[t.klucz] = true;
        wynik[c.op].push(t);
        ile++; zmiana = true;
      }
    }
    return wynik;
  };

  // ---------- usuwanie przez rodzica (ze znacznikiem usunięcia, patrz storage.js) ----------

  S.usun = function (imie, klucz) {
    var x = S.dziecka(imie);
    if (!x.pozycje[klucz]) return false;
    delete x.pozycje[klucz];
    if (window.Zapis && Zapis.oznaczUsuniete) Zapis.oznaczUsuniete('slabe', imie + '|' + klucz);
    return true;
  };

  window.Slabe = S;
})();
