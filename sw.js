/* sw.js – działanie bez internetu. PLIK TWORZONY AUTOMATYCZNIE: node narzedzia/offline.mjs (szablon: narzedzia/sw-szablon.js).
   Wszystkie pliki aplikacji zapisują się w pamięci urządzenia naraz, jako jedna wersja. Każdy plik jest sprawdzany skrótem SHA-256:
   gdy choć jeden się nie zgadza (np. strona jest właśnie podmieniana), nowa wersja się nie instaluje i dalej działa poprzednia –
   nigdy mieszanka starych i nowych plików. */
'use strict';

var WERSJA = '43db29bf0705';
var PLIKI = {
  "index.html": "7a2a14d87a39ebd6",
  "favicon.svg": "94783cba82515de0",
  "manifest.webmanifest": "6a4df37d688148fc",
  "ikony/ikona-180.png": "4e810debd762bd09",
  "ikony/ikona-192.png": "41d79e66c9ef5faa",
  "ikony/ikona-512.png": "461b3d31562b6890",
  "ikony/ikona-maska-512.png": "78f44c511d44dd22",
  "css/style.css": "10f292b878368728",
  "css/mistrz.css": "4adb88d6b2963de4",
  "css/podstawa.css": "6109d74258095334",
  "css/klasy.css": "f0fb8d61c98fa1b0",
  "css/odznaki.css": "c4b28c7052681fd0",
  "js/wersja.js": "ee12b6f141dd7eed",
  "js/util.js": "0c1d55f8687c2635",
  "js/storage.js": "14b59b5ecaa274be",
  "js/generator.js": "1e1852d4a5a2693d",
  "js/scoring.js": "e3e2d2c4cd2900ae",
  "js/odmiana.js": "79c655204d9495ef",
  "data/szablony-tekstowe.js": "53fa11796a447c90",
  "js/tekstowe.js": "1fb619d8c1666e5a",
  "js/weak.js": "772739337caaf20a",
  "js/session.js": "4ba8ef1b08d74cf4",
  "js/sounds.js": "f4476e3708ecbfec",
  "js/confetti.js": "eb21f322cb046b04",
  "js/keypad.js": "0718b5f32c6af2dd",
  "js/abacus.js": "90611da20e63180d",
  "js/doodles.js": "b2c7bad3c2f93f2e",
  "js/hints.js": "c2d603ab178089f7",
  "js/hint-draw.js": "76ac1233eaf4e3ec",
  "js/puzzles.js": "0a8600bbdf92926f",
  "js/big-puzzles.js": "2977e0a991afa8b6",
  "js/pisemne.js": "2ddb62af955ec4c7",
  "js/tematy.js": "93fdff63170136d7",
  "js/zegar.js": "524fafc1aacb285f",
  "js/termometr.js": "2abc034766dc7efb",
  "js/pieniadze.js": "438db223b96043bd",
  "js/miary.js": "65ddf4ec49d55fbd",
  "js/wazenie.js": "c3eb4af813a93320",
  "js/kalendarz.js": "a0debd6057145959",
  "js/dwakroki.js": "18e1348dc11c2f77",
  "js/tysiac.js": "ddd63e3a3b13533b",
  "js/kolejnosc.js": "b385ab1c0204f67c",
  "js/reszta.js": "22257fe2f7f0b9c6",
  "js/przestrzen.js": "4711ca6552da95d0",
  "js/geometria.js": "3e2a62a52232c22b",
  "js/ulamki.js": "45d1706299794c17",
  "js/liczby.js": "3de91c22e23f4f0b",
  "js/wykresy.js": "83c4129c856bee15",
  "js/wzory.js": "7ba956d9e45c2425",
  "js/bryly.js": "2534e7b318339812",
  "js/podstawa.js": "e437f0c9ce0f9a7c",
  "js/dwucyfrowe.js": "c67c4717e1c92d3b",
  "js/liczenie.js": "f56fb1c8243a8ab7",
  "js/hint-player.js": "46da5ba18cd7ab29",
  "js/tts.js": "f8e554edfe14132a",
  "js/progress.js": "965a5d7afcf4b01e",
  "js/druk.js": "f3f784956fb8d52d",
  "js/app.js": "f4b1af334544f151",
  "js/klasy.js": "20bca35ccc0d4e42",
  "js/parent.js": "07710aeb904560e3",
  "js/lekcje.js": "328eb2ed4542ffc3",
  "js/lekcje-dzialy.js": "87a37a8e97d6bcba",
  "js/mistrz.js": "8fc54be5b16e96a1",
  "js/odznaki-rysunki.js": "645f6dd890773655",
  "js/odznaki.js": "c5d1c8c7d8d2c169",
  "js/rozgrzewka.js": "f258b291d9a9bbdb",
  "js/offline.js": "b196a79433ac3218",
  "js/licznik.js": "69fa17d2e418c749"
};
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
