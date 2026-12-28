/* sw.js – działanie bez internetu. PLIK TWORZONY AUTOMATYCZNIE: node narzedzia/offline.mjs (szablon: narzedzia/sw-szablon.js).
   Wszystkie pliki aplikacji zapisują się w pamięci urządzenia naraz, jako jedna wersja. Każdy plik jest sprawdzany skrótem SHA-256:
   gdy choć jeden się nie zgadza (np. strona jest właśnie podmieniana), nowa wersja się nie instaluje i dalej działa poprzednia –
   nigdy mieszanka starych i nowych plików. */
'use strict';

var WERSJA = '%WERSJA%';
var PLIKI = { /* %PLIKI% */ };
var PAMIEC = 'gwiazdki-' + WERSJA;

async function skrot(bufor) {
  var b = new Uint8Array(bufor).filter(function (x) { return x !== 13; });
  var h = new Uint8Array(await crypto.subtle.digest('SHA-256', b));
  return Array.prototype.map.call(h, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 16);
}

async function pobierz(pamiec, plik) {
  var o = await fetch(new Request(plik, { cache: 'reload' }));
  if (!o.ok) throw new Error(plik + ': ' + o.status);
  if (await skrot(await o.clone().arrayBuffer()) !== PLIKI[plik]) throw new Error(plik + ': inna wersja pliku');
  await pamiec.put(plik, o);
}

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    try {
      var p = await caches.open(PAMIEC);
      await Promise.all(Object.keys(PLIKI).map(function (plik) { return pobierz(p, plik); }));
    } catch (b) { await caches.delete(PAMIEC); throw b; }
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var nazwy = await caches.keys();
    await Promise.all(nazwy.filter(function (n) { return n.indexOf('gwiazdki-') === 0 && n !== PAMIEC; }).map(function (n) { return caches.delete(n); }));
    await self.clients.claim();
  })());
});

// Strona prosi o przejęcie dopiero wtedy, gdy nikt nie rozwiązuje zadań (js/offline.js).
self.addEventListener('message', function (e) { if (e.data === 'przejmij') self.skipWaiting(); });

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), baza = new URL('./', self.location).href;
  if (e.request.method !== 'GET' || u.href.indexOf(baza) !== 0) return;   // licznik odwiedzin, linki i reszta internetu – bez zmian
  var plik = u.href.slice(baza.length).replace(/[?#].*$/, '') || 'index.html';
  if (!PLIKI[plik]) return;
  e.respondWith((async function () {
    var o = await (await caches.open(PAMIEC)).match(plik);
    return o || fetch(e.request);
  })());
});
