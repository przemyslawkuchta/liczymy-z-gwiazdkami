/* storage.js – zapis danych.
   Główny zapis: pliki w folderze dane/ (File System Access API, Edge/Chrome).
   Zapas: pamięć przeglądarki (localStorage) – zawsze aktualizowana równolegle.
   Sterowniki („drivery”) mają tylko read(nazwa) i write(nazwa, tekst), więc później
   można dodać sterownik dla wersji .exe (Tauri/Neutralino/Electron) albo sieciowej. */
(function () {
  'use strict';

  var PREFIX = 'nauka-matematyki:';
  var PLIKI = {
    profile: 'profile.json',
    historia: 'historia.json',
    slabe: 'slabe-punkty.json',
    sesje: 'sesja-w-toku.json',
    ustawienia: 'ustawienia.json',
    usuniete: 'usuniete.json'   // znaczniki usunięcia (etap 5) – żeby scal() nie przywracał usuniętych wpisów
  };
  var PLIK_CSV = 'tablica-wynikow.csv';

  function pusteDane() {
    return {
      profile: { dzieci: [] },
      historia: [],
      slabe: {},
      sesje: {},
      ustawienia: { wyciszenie: false },
      usuniete: pusteUsuniete()
    };
  }

  // Znaczniki usunięcia: klucz → czas usunięcia (ms).
  //  dzieci[imie]      – profil usunięty: znika dziecko utworzone wcześniej, jego historia, sesja i słabe punkty sprzed tej chwili,
  //  historia[id]      – usunięta sesja (znika z historii i z tablic),
  //  zTablicy[id]      – wynik zdjęty z tablicy wyników (zostaje w historii i na wykresie),
  //  slabe['imie|klucz'] – słaby punkt usunięty przez rodzica (wraca, jeśli dziecko pomyli się znowu).
  //  przywrocone[imie] – profil przywrócony z kopii: wcześniejsze usunięcie już nie działa (późniejsze – tak).
  function pusteUsuniete() { return { dzieci: {}, historia: {}, zTablicy: {}, slabe: {}, przywrocone: {} }; }
  // Usunięte profile (imie → czas) bez tych, które rodzic potem przywrócił.
  function usunieteProfile(u) {
    var w = {}, p = (u && u.przywrocone) || {};
    Object.keys((u && u.dzieci) || {}).forEach(function (k) { if (u.dzieci[k] > (p[k] || 0)) w[k] = u.dzieci[k]; });
    return w;
  }

  function czas(x) { return typeof x === 'number' ? x : (x ? Date.parse(x) || 0 : 0); }

  // ---------- Sterowniki ----------

  var LocalDriver = {
    nazwa: 'przegladarka',
    read: function (plik) {
      try { return Promise.resolve(localStorage.getItem(PREFIX + plik)); }
      catch (e) { return Promise.resolve(null); }
    },
    // Zwraca false, gdy przeglądarka odmówiła zapisu (najczęściej: pełna pamięć, limit ok. 5 mln znaków).
    write: function (plik, tekst) {
      try { localStorage.setItem(PREFIX + plik, tekst); return true; }
      catch (e) { console.warn('localStorage', e); return false; }
    }
  };

  function FolderDriver(uchwyt) {
    this.nazwa = 'folder';
    this.uchwyt = uchwyt;
  }
  FolderDriver.prototype.read = async function (plik) {
    try {
      var fh = await this.uchwyt.getFileHandle(plik);
      var f = await fh.getFile();
      return await f.text();
    } catch (e) {
      if (e && e.name === 'NotFoundError') return null;
      throw e;
    }
  };
  FolderDriver.prototype.write = async function (plik, tekst) {
    var fh = await this.uchwyt.getFileHandle(plik, { create: true });
    var w = await fh.createWritable();
    await w.write(tekst);
    await w.close();
  };

  // ---------- IndexedDB: zapamiętany uchwyt folderu ----------

  function idb(tryb, fn) {
    return new Promise(function (ok, blad) {
      if (!window.indexedDB) return ok(null);
      var req = indexedDB.open('nauka-matematyki', 1);
      req.onupgradeneeded = function () { req.result.createObjectStore('uchwyty'); };
      req.onerror = function () { ok(null); };
      req.onsuccess = function () {
        var db = req.result;
        var tx = db.transaction('uchwyty', tryb);
        var r = fn(tx.objectStore('uchwyty'));
        tx.oncomplete = function () { db.close(); ok(r && r.result); };
        tx.onerror = function () { db.close(); ok(null); };
      };
    });
  }
  function zapiszUchwyt(h) { return idb('readwrite', function (s) { return s.put(h, 'folderDane'); }); }
  function wczytajUchwyt() { return idb('readonly', function (s) { return s.get('folderDane'); }); }
  function usunUchwyt() { return idb('readwrite', function (s) { return s.delete('folderDane'); }); }

  // ---------- Łączenie danych z dwóch źródeł ----------

  function scal(a, b) {
    var w = Util.kopia(a);
    // najpierw wspólne znaczniki usunięcia dla obu źródeł: profil usunięty i założony na nowo nie może przegrać ze swoją starą kopią
    b = Object.assign(pusteDane(), Util.kopia(b));
    w.usuniete = polaczUsuniete(w.usuniete, b.usuniete);
    b.usuniete = Util.kopia(w.usuniete);
    zastosujUsuniete(w); zastosujUsuniete(b);
    // profile: suma po imieniu (zachowujemy nowsze ustawienia)
    (b.profile && b.profile.dzieci || []).forEach(function (d) {
      var ist = w.profile.dzieci.filter(function (x) { return x.imie === d.imie; })[0];
      if (!ist) w.profile.dzieci.push(Util.kopia(d));
      else if ((d.zmieniono || 0) > (ist.zmieniono || 0)) { ist.ustawienia = d.ustawienia; ist.zmieniono = d.zmieniono; }
      // klasa, działy i „Czytaj mi” (js/klasy.js): wygrywa nowsza zmiana
      if (ist && (d.profilZm || 0) > (ist.profilZm || 0)) ['klasa', 'dzialy', 'czytaj', 'profilZm'].forEach(function (k) { if (d[k] === undefined) delete ist[k]; else ist[k] = Util.kopia(d[k]); });
      // lekcje „Jak liczyć?” (js/lekcje.js): suma ukończonych lekcji z obu źródeł
      // (ukonczone – zrobione z próbami, obejrzane – przeklikane do końca bez rozwiązania prób)
      if (ist && d.lekcje && (d.lekcje.ukonczone || d.lekcje.obejrzane)) {
        ist.lekcje = ist.lekcje || {};
        // dzień, którego data za chwilę zniknie z listy lekcji, zostaje w serii dni (js/odznaki.js)
        var dzien = function (x) { if (/^\d{4}-\d\d-\d\d$/.test(x || '')) { ist.dni = ist.dni || {}; ist.dni[x] = 1; } };
        ['ukonczone', 'obejrzane'].forEach(function (pole) {
          if (!d.lekcje[pole]) return;
          ist.lekcje[pole] = ist.lekcje[pole] || {};
          Object.keys(d.lekcje[pole]).forEach(function (k) {
            var x = ist.lekcje[pole][k], y = d.lekcje[pole][k];
            if (x && x !== y) { dzien(x); dzien(y); }
            if (!x || y < x) ist.lekcje[pole][k] = y;   // zostaje data pierwszego ukończenia
          });
        });
        if (ist.lekcje.obejrzane && ist.lekcje.ukonczone) Object.keys(ist.lekcje.ukonczone).forEach(function (k) { dzien(ist.lekcje.obejrzane[k]); delete ist.lekcje.obejrzane[k]; });
      }
      // seria dni i odznaki (js/odznaki.js): suma; przy odznakach zostaje wcześniejsza data
      if (ist && window.Odznaki) Odznaki.scal(ist, d);
      // Mistrz tabliczki (js/mistrz.js): dla każdego iloczynu wygrywa nowszy wpis (pole d), przy remisie – więcej odpowiedzi
      if (ist && d.mistrz && d.mistrz.f) {
        ist.mistrz = ist.mistrz || {};
        ist.mistrz.f = ist.mistrz.f || {};
        if (d.mistrz.od && (!ist.mistrz.od || d.mistrz.od < ist.mistrz.od)) ist.mistrz.od = d.mistrz.od;   // pierwsza gra – wcześniejsza data
        if (d.mistrz.zZadan) ist.mistrz.zZadan = 1;
        Object.keys(d.mistrz.f).forEach(function (k) {
          var x = ist.mistrz.f[k], y = d.mistrz.f[k];
          if (!x || (y.d || 0) > (x.d || 0) || ((y.d || 0) === (x.d || 0) && (y.n || 0) > (x.n || 0))) ist.mistrz.f[k] = Util.kopia(y);
        });
      }
    });
    // ustawienia ogólne (wyciszenie, głos, tempo, karta pracy): wartości z drugiego źródła nadpisują pierwsze
    w.ustawienia = w.ustawienia || {};
    Object.keys(b.ustawienia || {}).forEach(function (k) { w.ustawienia[k] = Util.kopia(b.ustawienia[k]); });
    // historia: suma po id
    var ids = {};
    w.historia.forEach(function (h, i) { ids[h.id] = i + 1; });
    (b.historia || []).forEach(function (h) {
      if (!ids[h.id]) ids[h.id] = w.historia.push(Util.kopia(h));
      // wpis z arkusza CSV jest skrócony (bez listy zadań) – pełny z kopii JSON go zastępuje
      else if (w.historia[ids[h.id] - 1].zImportu && !h.zImportu) w.historia[ids[h.id] - 1] = Util.kopia(h);
    });
    w.historia.sort(function (x, y) { return x.data < y.data ? -1 : x.data > y.data ? 1 : 0; });
    // sesje w toku: nowsza wygrywa; sesja zakończona (jest w historii) znika
    // (zakończone odpadają przed porównaniem – inaczej stara kopia skończonej sesji wypchnęłaby tę, którą dziecko właśnie robi)
    Object.keys(w.sesje).forEach(function (imie) { if (ids[w.sesje[imie].id]) delete w.sesje[imie]; });
    Object.keys(b.sesje || {}).forEach(function (imie) {
      var s = b.sesje[imie];
      if (ids[s.id]) return;
      if (!w.sesje[imie] || (s.zapisano || 0) > (w.sesje[imie].zapisano || 0)) w.sesje[imie] = Util.kopia(s);
    });
    Object.keys(w.sesje).forEach(function (imie) { if (ids[w.sesje[imie].id]) delete w.sesje[imie]; });
    // słabe punkty: dla każdego dziecka i pozycji wygrywa nowsza zmiana; listy „opanowane” się sumują
    Object.keys(b.slabe || {}).forEach(function (imie) {
      var zb = b.slabe[imie] || {}, zw = w.slabe[imie];
      if (!zw || !zw.pozycje) { w.slabe[imie] = Util.kopia(zb); return; }
      var pb = zb.pozycje || {};
      Object.keys(pb).forEach(function (k) {
        if (!zw.pozycje[k] || (pb[k].zmieniono || 0) > (zw.pozycje[k].zmieniono || 0)) zw.pozycje[k] = Util.kopia(pb[k]);
      });
      zw.opanowane = zw.opanowane || [];
      (zb.opanowane || []).forEach(function (o) {
        if (!zw.opanowane.some(function (q) { return q.klucz === o.klucz && q.data === o.data; })) zw.opanowane.push(Util.kopia(o));
      });
      // opanowane później niż ostatnia zmiana pozycji – pozycja pochodzi ze starszej kopii i nie wraca na listę
      zw.opanowane.forEach(function (o) { var p = zw.pozycje[o.klucz]; if (p && czas(p.zmieniono || p.dodano) <= czas(o.data)) delete zw.pozycje[o.klucz]; });
    });
    // znaczniki usunięcia (połączone na początku) jeszcze raz: np. wynik zdjęty z tablicy tylko w jednym źródle
    zastosujUsuniete(w);
    return w;
  }

  function polaczUsuniete(a, b) {
    var w = pusteUsuniete();
    Object.keys(w).forEach(function (rodz) {
      [a, b].forEach(function (u) { Object.keys((u && u[rodz]) || {}).forEach(function (k) { w[rodz][k] = Math.max(w[rodz][k] || 0, u[rodz][k]); }); });
    });
    return w;
  }

  // Usuwa z danych wszystko, co ma znacznik usunięcia (patrz pusteUsuniete).
  function zastosujUsuniete(d) {
    var u = d.usuniete || pusteUsuniete();
    var dz = usunieteProfile(u);
    d.profile.dzieci = d.profile.dzieci.filter(function (x) { return !(dz[x.imie] && czas(x.utworzono) <= dz[x.imie]); });
    d.historia = d.historia.filter(function (h) {
      if ((u.historia || {})[h.id]) return false;
      return !(dz[h.imie] && czas(h.data) <= dz[h.imie]);
    });
    d.historia.forEach(function (h) { if ((u.zTablicy || {})[h.id]) h.zdjetoZTablicy = true; });
    Object.keys(d.sesje).forEach(function (imie) {
      var s = d.sesje[imie];
      if (dz[imie] && czas(s.rozpoczeto) <= dz[imie]) delete d.sesje[imie];
    });
    Object.keys(d.slabe || {}).forEach(function (imie) {
      var x = d.slabe[imie];
      if (!x || !x.pozycje) return;
      Object.keys(x.pozycje).forEach(function (k) {
        var p = x.pozycje[k], t = Math.max(dz[imie] || 0, (u.slabe || {})[imie + '|' + k] || 0);
        if (t && czas(p.zmieniono || p.dodano) <= t) delete x.pozycje[k];
      });
      if (dz[imie]) x.opanowane = (x.opanowane || []).filter(function (o) { return czas(o.data) > dz[imie]; });
      if (!Object.keys(x.pozycje).length && !(x.opanowane || []).length && dz[imie]) delete d.slabe[imie];
    });
    return d;
  }

  var uszkodzone = [];   // nazwy zachowanych kopii uszkodzonych plików
  async function wczytajZ(driver) {
    var d = pusteDane(), cokolwiek = false;
    for (var k in PLIKI) {
      var tekst = await driver.read(PLIKI[k]);
      if (tekst) {
        try { d[k] = JSON.parse(tekst); cokolwiek = true; }
        catch (e) {
          // uszkodzony plik zaraz zostałby nadpisany – najpierw jego kopia obok, żeby dało się coś odzyskać
          console.warn('Uszkodzony plik', PLIKI[k], e);
          var kopia = PLIKI[k].replace(/\.json$/, '') + '-uszkodzony-' + new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-') + '.json';
          try {
            if (await driver.write(kopia, tekst) !== false) {
              uszkodzone.push(kopia);
              // w przeglądarce od razu zwalniamy starą nazwę – inaczej każde otwarcie robiłoby kolejną kopię
              if (driver === LocalDriver) localStorage.removeItem(PREFIX + PLIKI[k]);
            }
          } catch (e2) { console.warn('Nie udało się zachować kopii', e2); }
        }
      }
    }
    return cokolwiek ? d : null;
  }

  // ---------- CSV tablicy wyników (Excel: UTF-8 z BOM, średnik) ----------

  function poleCsv(v) {
    var s = String(v == null ? '' : v);
    return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  // Do której tablicy należy wpis historii: 20, 30 albo null (sesje 10 zadań – bez tablicy).
  // Starsze wpisy (sprzed podziału na tablice) nie mają pola „tablica” – liczymy je z liczby zadań.
  function kategoria(h) {
    if (h.zdjetoZTablicy) return null;
    if (h.tablica !== undefined) return h.tablica;
    return (h.liczbowe === 20 || h.liczbowe === 30) ? h.liczbowe : null;
  }

  // ---------- Filtry tablicy wyników (jedna wspólna tablica + filtry „Działania” i „Zakres”) ----------
  var KOLEJNOSC_DZ = ['dodawanie', 'odejmowanie', 'mnozenie', 'dzielenie'];
  // Klucz zestawu działań, np. "dodawanie,mnozenie" (kolejność stała, niezależnie od kolejności w sesji).
  function kluczDzialan(h) {
    var dz = h.dzialania || [];
    return KOLEJNOSC_DZ.filter(function (op) { return dz.indexOf(op) >= 0; }).join(',');
  }
  function opisDzialan(klucz) {
    var n = klucz ? klucz.split(',').map(function (op) { return (window.Generator && Generator.NAZWA[op]) || op; }) : [];
    if (!n.length) return '—';
    var t = n.length > 1 ? n.slice(0, -1).join(', ') + ' i ' + n[n.length - 1] : n[0];
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  // Zakres „do ilu” sesji: największy zakres dodawania/odejmowania; null, gdy było tylko mnożenie.
  // Z ustawień, a dla wpisów z importu CSV – z tekstu „Zakresy” (np. "+ do 20 z przekr.; − do 80 …").
  function zakresDo(h) {
    var u = h.ustawienia, max = null;
    if (u && u.dzialania) {
      ['dodawanie', 'odejmowanie'].forEach(function (op) {
        if (u.dzialania.indexOf(op) >= 0 && u[op] && u[op].zakres) max = Math.max(max || 0, +u[op].zakres);
      });
      return max;
    }
    String(h.zakresy || '').replace(/do (\d+)/g, function (_, n) { max = Math.max(max || 0, +n); });
    return max;
  }
  // dz: klucz działań albo '' (wszystkie); zakres: liczba albo 0 (wszystkie).
  function filtrujUstawienia(wpisy, dz, zakres) {
    return wpisy.filter(function (h) {
      return (!dz || kluczDzialan(h) === dz) && (!zakres || zakresDo(h) === zakres);
    });
  }

  var KOLUMNY_CSV = ['Tablica (zadań)', 'Poziom', 'Imię', 'Data', 'Punkty', 'Maks. punktów', 'Procent', 'Gwiazdki', 'Czas', 'Działania', 'Zakresy', 'Id'];

  // Jeden plik dla obu tablic: kolumna „Tablica (zadań)” = 20 albo 30, w Excelu wystarczy filtr.
  function tablicaCsv(historia) {
    var wiersze = [KOLUMNY_CSV.join(';')];
    historia.filter(function (h) { return kategoria(h); })
      .sort(function (a, b) { return (kategoria(a) - kategoria(b)) || (a.poziom - b.poziom) || porownajWyniki(a, b); })
      .forEach(function (h) {
        wiersze.push([
          kategoria(h), h.poziom, h.imie, Util.formatData(h.data), Scoring.format(h.punktyRanking),
          h.maxRanking || (h.liczbowe + h.tekstowe), Scoring.format(h.procentRanking != null ? h.procentRanking : h.procent), h.gwiazdki, Util.formatCzas(h.czasMs),
          h.dzialania.map(function (op) { return Generator.NAZWA[op]; }).join(', '), h.zakresy, h.id
        ].map(poleCsv).join(';'));
      });
    return '\uFEFF' + wiersze.join('\r\n') + '\r\n';
  }

  function porownajWyniki(a, b) { return (b.punktyRanking - a.punktyRanking) || (a.czasMs - b.czasMs); }

  function parsujCsv(tekst) {
    tekst = tekst.replace(/^\uFEFF/, '');
    var wiersze = [], pole = '', wiersz = [], wCudz = false;
    for (var i = 0; i < tekst.length; i++) {
      var c = tekst[i];
      if (wCudz) {
        if (c === '"' && tekst[i + 1] === '"') { pole += '"'; i++; }
        else if (c === '"') wCudz = false;
        else pole += c;
      } else if (c === '"') wCudz = true;
      else if (c === ';') { wiersz.push(pole); pole = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && tekst[i + 1] === '\n') i++;
        wiersz.push(pole); pole = '';
        if (wiersz.join('') !== '') wiersze.push(wiersz);
        wiersz = [];
      } else pole += c;
    }
    if (pole !== '' || wiersz.length) { wiersz.push(pole); wiersze.push(wiersz); }
    return wiersze;
  }

  // Wiersze CSV tablicy → wpisy historii (import). Kolumny szukane po nagłówku,
  // więc działa też starszy plik bez kolumny „Tablica (zadań)”.
  function csvNaHistorie(tekst) {
    var w = parsujCsv(tekst);
    if (!w.length || w[0].indexOf('Imię') < 0) throw new Error('To nie jest plik tablicy wyników.');
    var kol = {};
    w[0].forEach(function (n, i) { kol[n] = i; });
    var NAZWA_OP = { 'dodawanie': 'dodawanie', 'odejmowanie': 'odejmowanie', 'mnożenie': 'mnozenie', 'dzielenie': 'dzielenie' };
    return w.slice(1).map(function (r) {
      function v(n) { return kol[n] === undefined ? '' : (r[kol[n]] || ''); }
      var m = v('Data').match(/(\d+)\.(\d+)\.(\d+) (\d+):(\d+)/);
      var data = m ? new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]).toISOString() : new Date().toISOString();
      var cz = (v('Czas') || '0:0:0').split(':');
      var pkt = parseFloat(v('Punkty').replace(',', '.')), max = parseInt(v('Maks. punktów'), 10);
      var tab = parseInt(v('Tablica (zadań)'), 10) || max;
      return {
        id: v('Id') || ('csv-' + v('Imię') + '-' + data),
        imie: Util.normalizujImie(v('Imię')), data: data, poziom: parseInt(v('Poziom'), 10),
        dzialania: v('Działania').split(', ').map(function (n) { return NAZWA_OP[n]; }).filter(Boolean),
        zakresy: v('Zakresy'), liczbowe: tab, tekstowe: max - tab, zagadki: 0,
        punkty: pkt, punktyRanking: pkt, max: max, maxRanking: max,
        procent: parseFloat(v('Procent').replace(',', '.')), gwiazdki: parseInt(v('Gwiazdki'), 10),
        czasMs: ((+cz[0]) * 3600 + (+cz[1]) * 60 + (+cz[2])) * 1000,
        tablica: tab === 20 || tab === 30 ? tab : null, standard: true, zImportu: true
      };
    });
  }

  // ---------- Publiczny interfejs ----------

  var Storage = {
    dane: pusteDane(),
    folder: null,           // FolderDriver, gdy folder jest podłączony
    uchwyt: null,           // zapamiętany uchwyt (może czekać na odnowienie zgody)
    blad: null,
    obslugaFolderu: typeof window.showDirectoryPicker === 'function',
    PLIKI: PLIKI,
    scal: scal,
    zastosujUsuniete: zastosujUsuniete,
    pusteUsuniete: pusteUsuniete,
    tablicaCsv: tablicaCsv,
    parsujCsv: parsujCsv,
    csvNaHistorie: csvNaHistorie,
    kategoria: kategoria,
    kluczDzialan: kluczDzialan,
    opisDzialan: opisDzialan,
    zakresDo: zakresDo,
    filtrujUstawienia: filtrujUstawienia
  };

  // Stan: 'folder' | 'zgoda' (trzeba kliknąć, by odnowić dostęp) | 'przegladarka'
  Storage.tryb = function () {
    if (Storage.folder) return 'folder';
    if (Storage.uchwyt) return 'zgoda';
    return 'przegladarka';
  };

  Storage.init = async function () {
    var lokalne = await wczytajZ(LocalDriver);
    if (lokalne) Storage.dane = scal(pusteDane(), lokalne);
    Storage.blad = opisUszkodzonych();
    if (!Storage.obslugaFolderu) return Storage.tryb();
    try {
      // zabezpieczenie: gdyby IndexedDB nie odpowiadała, aplikacja i tak startuje
      var h = await Promise.race([wczytajUchwyt(), new Promise(function (ok) { setTimeout(function () { ok(null); }, 3000); })]);
      if (h) {
        Storage.uchwyt = h;
        var p = await h.queryPermission({ mode: 'readwrite' });
        if (p === 'granted') await podlacz(h);
      }
    } catch (e) {
      console.warn('Folder dane niedostępny', e);
      Storage.blad = 'Nie udało się otworzyć zapamiętanego folderu.';
    }
    return Storage.tryb();
  };

  function opisUszkodzonych() { return uszkodzone.length ? 'Plik z danymi był uszkodzony. Został zachowany jako ' + uszkodzone.join(', ') + ' – reszta danych jest wczytana.' : null; }

  async function podlacz(h) {
    var drv = new FolderDriver(h);
    var zFolderu = await wczytajZ(drv);
    // dane z folderu są główne; dokładamy to, co powstało w przeglądarce bez folderu
    Storage.dane = zFolderu ? scal(scal(pusteDane(), zFolderu), Storage.dane) : Storage.dane;
    Storage.folder = drv;
    Storage.uchwyt = h;
    Storage.blad = opisUszkodzonych();
    await Storage.zapiszWszystko();
  }

  // Wymaga kliknięcia (gest użytkownika).
  Storage.wybierzFolder = async function () {
    var h = await window.showDirectoryPicker({ id: 'nauka-matematyki-dane', mode: 'readwrite' });
    await zapiszUchwyt(h);
    await podlacz(h);
    return h.name;
  };

  // Wymaga kliknięcia (gest użytkownika).
  Storage.odnowZgode = async function () {
    if (!Storage.uchwyt) return false;
    var p = await Storage.uchwyt.requestPermission({ mode: 'readwrite' });
    if (p !== 'granted') return false;
    await podlacz(Storage.uchwyt);
    return true;
  };

  Storage.odlaczFolder = async function () {
    Storage.folder = null;
    Storage.uchwyt = null;
    await usunUchwyt();
  };

  Storage.nazwaFolderu = function () { return Storage.uchwyt ? Storage.uchwyt.name : null; };

  var oczekujace = {}, zegarZapisu = null, czekajacy = [];

  function tekstPliku(klucz) { return JSON.stringify(Storage.dane[klucz], null, 1); }

  // Zapis do przeglądarki: bez wcięć (o 1/3 krótszy niż w pliku). Odmowa zapisu nie może przejść po cichu –
  // rodzic zobaczy komunikat na ekranie startowym i zdąży zrobić kopię.
  var PELNA = 'Pamięć przeglądarki jest pełna albo zablokowana – nowe wyniki przepadną po zamknięciu strony. Zrób kopię: Panel rodzica → Zapis danych → eksport.';
  var niezapisane = {};   // rodzaje danych, których ostatni zapis się nie udał
  function zapiszLokalnie(klucz) {
    if (LocalDriver.write(PLIKI[klucz], JSON.stringify(Storage.dane[klucz]))) delete niezapisane[klucz];
    else niezapisane[klucz] = true;
    var pelna = !Storage.folder && Object.keys(niezapisane).length > 0;
    if (pelna === (Storage.blad === PELNA)) return;
    Storage.blad = pelna ? PELNA : null;
    if (Storage.onZmianaTrybu) Storage.onZmianaTrybu();
  }

  // Aplikacja otwarta w dwóch kartach: każda ma w pamięci własną kopię danych i zapisuje całe pliki, więc bez tego
  // zapis z jednej karty kasowałby wyniki z drugiej. Pamięć przeglądarki jest najświeższa; z tej karty dokładamy
  // dzieci i historię, których tam nie ma (np. gdy zapis się nie udał).
  Storage.odswiezZPrzegladarki = function () {
    var lok = pusteDane(), jest = false;
    Object.keys(PLIKI).forEach(function (k) {
      try { var t = localStorage.getItem(PREFIX + PLIKI[k]); if (t) { lok[k] = JSON.parse(t); jest = true; } } catch (e) { /* zostaje puste */ }
    });
    if (!jest) return;
    var d = Storage.dane, moje = function (k) { return niezapisane[k] ? d[k] : {}; };   // zapis się nie udał (pełna pamięć) – nowsze jest tu
    Storage.dane = scal(scal(pusteDane(), lok), { profile: d.profile, historia: d.historia, sesje: moje('sesje'), slabe: moje('slabe'), ustawienia: moje('ustawienia'), usuniete: d.usuniete });
  };
  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf(PREFIX) === 0) Storage.odswiezZPrzegladarki(); });
  // karta uśpiona w tle (telefon) mogła nie dostać zdarzenia „storage” – po powrocie czyta od nowa
  window.addEventListener('pageshow', function (e) { if (e.persisted) Storage.odswiezZPrzegladarki(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') Storage.odswiezZPrzegladarki(); });

  // Prośba, żeby przeglądarka nie usuwała danych, gdy brakuje jej miejsca. Firefox pyta o to okienkiem – tam nie prosimy.
  function trwalaPamiec() {
    try {
      if (/Firefox/.test(navigator.userAgent) || !navigator.storage || !navigator.storage.persist) return;
      navigator.storage.persisted().then(function (jest) { if (!jest) return navigator.storage.persist(); }).catch(function () {});
    } catch (e) { /* bez tego też działa */ }
  }

  // Zapis jednego rodzaju danych: od razu do przeglądarki, z krótkim opóźnieniem do folderu.
  Storage.zapisz = function (klucz) {
    zapiszLokalnie(klucz);
    if (!Storage.folder) return Promise.resolve();
    oczekujace[klucz] = true;
    if (klucz === 'historia') oczekujace.csv = true;
    clearTimeout(zegarZapisu);
    // wszystkie oczekujące wywołania kończą się razem z jednym, wspólnym zapisem do folderu
    return new Promise(function (ok) {
      czekajacy.push(ok);
      zegarZapisu = setTimeout(function () {
        var lista = czekajacy; czekajacy = [];
        Storage.oproznij().then(function () { lista.forEach(function (f) { f(); }); });
      }, 300);
    });
  };

  // Zapisy do folderu idą po kolei – wolny dysk nie zapisze starszej wersji po nowszej.
  var kolejka = Promise.resolve();
  Storage.oproznij = function () { return (kolejka = kolejka.then(oproznijTeraz)); };
  async function oproznijTeraz() {
    var klucze = Object.keys(oczekujace);
    oczekujace = {};
    if (!Storage.folder) return;
    try {
      for (var i = 0; i < klucze.length; i++) {
        var k = klucze[i];
        if (k === 'csv') await Storage.folder.write(PLIK_CSV, tablicaCsv(Storage.dane.historia));
        else await Storage.folder.write(PLIKI[k], tekstPliku(k));
      }
    } catch (e) {
      console.warn('Zapis do folderu nieudany', e);
      Storage.blad = Object.keys(niezapisane).length ? PELNA : 'Nie udało się zapisać w folderze – dane są w pamięci przeglądarki.';
      Storage.folder = null;   // przechodzimy na zapas; uchwyt zostaje do odnowienia
      if (Storage.onZmianaTrybu) Storage.onZmianaTrybu();
    }
  }

  Storage.wczytajZ = wczytajZ;   // dla testów
  Storage.zapiszWszystko = async function () {
    for (var k in PLIKI) {
      zapiszLokalnie(k);
      oczekujace[k] = true;
    }
    oczekujace.csv = true;
    await Storage.oproznij();
  };

  // ---------- Dzieci ----------

  Storage.dzieci = function () {
    return Storage.dane.profile.dzieci.slice().sort(function (a, b) { return a.imie.localeCompare(b.imie, 'pl'); });
  };

  Storage.dziecko = function (imie) {
    return Storage.dane.profile.dzieci.filter(function (d) { return d.imie === imie; })[0] || null;
  };

  Storage.dodajDziecko = function (surowe) {
    var imie = Util.normalizujImie(surowe);
    if (!Util.poprawneImie(imie)) return { blad: 'Imię może zawierać tylko litery (także polskie), spację i myślnik.' };
    var ist = Storage.dziecko(imie);
    if (ist) return { dziecko: ist, istnialo: true };
    var d = { imie: imie, utworzono: new Date().toISOString(), ustawienia: null, zmieniono: Date.now() };
    Storage.dane.profile.dzieci.push(d);
    Storage.zapisz('profile');
    return { dziecko: d, istnialo: false };
  };

  // Klasa, widoczne działy i „Czytaj mi” (js/klasy.js): { klasa, dzialy, czytaj } – podane pola zastępują stare.
  Storage.ustawProfil = function (imie, pola) {
    var d = Storage.dziecko(imie);
    if (!d) return;
    Object.assign(d, Util.kopia(pola));
    d.profilZm = Date.now();
    Storage.zapisz('profile');
  };

  Storage.zapamietajUstawienia = function (imie, ust) {
    var d = Storage.dziecko(imie);
    if (!d) return;
    d.ustawienia = Util.kopia(ust);
    d.zmieniono = Date.now();
    Storage.zapisz('profile');
  };

  // ---------- Sesje ----------

  Storage.zapiszSesjeWToku = function (s) {
    if (s.zakonczona) return Promise.resolve();   // wynik jest już w historii – zestaw nie wraca do „Dokończ zadania”
    s.zapisano = Date.now();
    Storage.dane.sesje[s.imie] = s;
    return Storage.zapisz('sesje');
  };

  // Koniec sesji: wynik jest już w historii, więc sesja w toku znika – ale dopiero, gdy wynik naprawdę się zapisał.
  // Przy pełnej pamięci usunięcie sesji zwalnia miejsce i próbujemy jeszcze raz; gdy i to nie pomoże, sesja zostaje do dokończenia.
  Storage.zakonczSesje = function (s) {
    delete Storage.dane.sesje[s.imie];
    var p = Storage.zapisz('sesje');
    if (niezapisane.historia) zapiszLokalnie('historia');
    if (niezapisane.historia && !Storage.folder) { Storage.dane.sesje[s.imie] = s; return Storage.zapisz('sesje'); }
    return p;
  };

  Storage.usunSesjeWToku = function (imie) {
    delete Storage.dane.sesje[imie];
    return Storage.zapisz('sesje');
  };

  Storage.sesjaWToku = function (imie) { return Storage.dane.sesje[imie] || null; };

  Storage.dodajDoHistorii = function (wpis) {
    // ten sam zestaw zapisany drugi raz (np. dokończony po nieudanym zapisie) zastępuje poprzedni wpis
    Storage.dane.historia = Storage.dane.historia.filter(function (h) { return h.id !== wpis.id; });
    Storage.dane.historia.push(wpis);
    trwalaPamiec();
    return Storage.zapisz('historia');
  };

  // Tablica wyników dla 20 albo 30 zadań i danego poziomu:
  // punkty malejąco, przy remisie krótszy czas.
  Storage.tablica = function (poziom, liczba) {
    return Storage.dane.historia
      .filter(function (h) { var k = kategoria(h); return k && (!liczba || k === liczba) && (!poziom || h.poziom === poziom); })
      .sort(porownajWyniki);
  };

  Storage.ustawienie = function (k, v) {
    Storage.dane.ustawienia[k] = v;
    Storage.zapisz('ustawienia');
  };

  // ---------- Usuwanie (panel rodzica) – zawsze ze znacznikiem usunięcia ----------
  // Potwierdzenie w oknie dialogowym robi interfejs (app.js); tu tylko zmiana danych i zapis.

  Storage.oznaczUsuniete = function (rodzaj, klucz) {
    var u = Storage.dane.usuniete || (Storage.dane.usuniete = pusteUsuniete());
    u[rodzaj] = u[rodzaj] || {};
    u[rodzaj][klucz] = Date.now();
    zastosujUsuniete(Storage.dane);
    return Storage.zapisz('usuniete');
  };

  // Profil dziecka razem z historią, sesją w toku i słabymi punktami.
  Storage.usunDziecko = async function (imie) {
    Storage.oznaczUsuniete('dzieci', imie);
    await Promise.all(['profile', 'historia', 'sesje', 'slabe', 'usuniete'].map(Storage.zapisz));
  };

  // Jedna sesja z historii (znika też z tablicy i wykresu).
  Storage.usunSesje = async function (id) {
    Storage.oznaczUsuniete('historia', id);
    await Promise.all([Storage.zapisz('historia'), Storage.zapisz('usuniete')]);
  };

  // Zdjęcie wyników z tablicy (lista id) – w historii zostają.
  Storage.zdejmijZTablicy = async function (ids) {
    var u = Storage.dane.usuniete || (Storage.dane.usuniete = pusteUsuniete()), t = Date.now();
    ids.forEach(function (id) { u.zTablicy[id] = t; });
    zastosujUsuniete(Storage.dane);
    await Promise.all([Storage.zapisz('historia'), Storage.zapisz('usuniete')]);
  };

  Storage.usunSlaby = async function (imie, klucz) {
    if (!window.Slabe || !Slabe.usun(imie, klucz)) return;
    await Promise.all([Storage.zapisz('slabe'), Storage.zapisz('usuniete')]);
  };

  // ---------- Eksport i import ----------

  function pobierz(nazwa, tekst, typ) {
    var blob = new Blob([tekst], { type: typ });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nazwa;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function dzisiaj() { return new Date().toISOString().slice(0, 10); }

  Storage.eksportujJson = function () {
    var paczka = { aplikacja: 'nauka-matematyki', wersja: 1, wyeksportowano: new Date().toISOString(), dane: Storage.dane };
    pobierz('nauka-matematyki-dane-' + dzisiaj() + '.json', JSON.stringify(paczka, null, 1), 'application/json');
    Storage.dane.ustawienia.kopia = Date.now();
    Storage.zapisz('ustawienia');
  };

  // Przypomnienie o kopii: wyniki tylko w pamięci przeglądarki, jest co stracić, a kopii nie było od 30 dni. null = nie trzeba.
  Storage.DNI_KOPII = 30;
  Storage.kopiaPotrzebna = function (teraz) {
    if (Storage.tryb() === 'folder' || Storage.dane.historia.length < 5) return null;
    var k = +Storage.dane.ustawienia.kopia || 0, dni = Math.floor(((teraz || Date.now()) - k) / 864e5);
    return !k ? { nigdy: true } : dni >= Storage.DNI_KOPII ? { dni: dni } : null;
  };

  Storage.eksportujCsv = function () {
    pobierz('tablica-wynikow-' + dzisiaj() + '.csv', tablicaCsv(Storage.dane.historia), 'text/csv;charset=utf-8');
  };

  // Import dokłada dane (nic nie kasuje). Zwraca opis tego, co dodano.
  // przywrocic(imiona) → Promise<bool>: pytanie do rodzica, gdy w pliku są dzieci, których profile tu usunięto.
  Storage.importuj = async function (plik, przywrocic) {
    var tekst = await plik.text(), obce;
    var przed = Storage.dane.historia.length, dzieciPrzed = Storage.dane.profile.dzieci.length;
    if (/\.csv$/i.test(plik.name)) {
      var wpisy = csvNaHistorie(tekst);
      obce = pusteDane();
      obce.historia = wpisy;
      wpisy.forEach(function (h) {
        if (!obce.profile.dzieci.some(function (d) { return d.imie === h.imie; }))
          obce.profile.dzieci.push({ imie: h.imie, utworzono: h.data, ustawienia: null, zmieniono: 0 });
      });
    } else {
      var p = JSON.parse(tekst);
      if (!p || p.aplikacja !== 'nauka-matematyki' || !p.dane) throw new Error('To nie jest plik z danymi tej aplikacji.');
      obce = scal(pusteDane(), p.dane);
    }
    var dz = usunieteProfile(Storage.dane.usuniete);
    var znikna = obce.profile.dzieci.filter(function (d) { return dz[d.imie] && czas(d.utworzono) <= dz[d.imie]; }).map(function (d) { return d.imie; });
    if (znikna.length && przywrocic && await przywrocic(znikna)) {
      Storage.dane.usuniete.przywrocone = Storage.dane.usuniete.przywrocone || {};
      znikna.forEach(function (imie) { Storage.dane.usuniete.przywrocone[imie] = Date.now(); });
    }
    Storage.dane = scal(Storage.dane, obce);
    await Storage.zapiszWszystko();
    return {
      sesji: Storage.dane.historia.length - przed,
      dzieci: Storage.dane.profile.dzieci.length - dzieciPrzed
    };
  };

  // „Storage” to wbudowana nazwa przeglądarki, dlatego na zewnątrz moduł nazywa się „Zapis”.
  window.Zapis = Storage;
})();
