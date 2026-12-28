/* sw.js – działanie bez internetu. PLIK TWORZONY AUTOMATYCZNIE: node narzedzia/offline.mjs (szablon: narzedzia/sw-szablon.js).
   Wszystkie pliki aplikacji zapisują się w pamięci urządzenia naraz, jako jedna wersja. Każdy plik jest sprawdzany skrótem SHA-256:
   gdy choć jeden się nie zgadza (np. strona jest właśnie podmieniana), nowa wersja się nie instaluje i dalej działa poprzednia –
   nigdy mieszanka starych i nowych plików. */
'use strict';

var WERSJA = '61fd62e1be1b';
var PLIKI = {
  "index.html": "a00393856c39cb04",
  "favicon.svg": "94783cba82515de0",
  "manifest.webmanifest": "6a4df37d688148fc",
  "ikony/ikona-180.png": "4e810debd762bd09",
  "ikony/ikona-192.png": "41d79e66c9ef5faa",
  "ikony/ikona-512.png": "461b3d31562b6890",
  "ikony/ikona-maska-512.png": "78f44c511d44dd22",
  "css/style.css": "5426b159cb672b20",
  "css/mistrz.css": "4adb88d6b2963de4",
  "css/podstawa.css": "6109d74258095334",
  "css/klasy.css": "f0fb8d61c98fa1b0",
  "css/odznaki.css": "f66db738b4bcfebd",
  "js/wersja.js": "37a774babc48aa73",
  "js/util.js": "0c1d55f8687c2635",
  "js/storage.js": "5edec9f3d48728ef",
  "js/generator.js": "6d67ecf70bca1451",
  "js/scoring.js": "e3e2d2c4cd2900ae",
  "js/odmiana.js": "79c655204d9495ef",
  "data/szablony-tekstowe.js": "53fa11796a447c90",
  "js/tekstowe.js": "fe6c06927d23e5fc",
  "js/weak.js": "772739337caaf20a",
  "js/session.js": "ea5cce27204c67c7",
  "js/sounds.js": "f4476e3708ecbfec",
  "js/confetti.js": "eb21f322cb046b04",
  "js/keypad.js": "6dca0c4a17a4386b",
  "js/abacus.js": "90611da20e63180d",
  "js/doodles.js": "b2c7bad3c2f93f2e",
  "js/hints.js": "e188fb122dcf87c3",
  "js/hint-draw.js": "76ac1233eaf4e3ec",
  "js/puzzles.js": "1a97ac424adc6e1f",
  "js/big-puzzles.js": "88020fd8862d6780",
  "js/pisemne.js": "8570a79c0077b7a9",
  "js/tematy.js": "2bae8aba58e9255a",
  "js/zegar.js": "7ee98579b86700dd",
  "js/termometr.js": "fbeb66e9a827269c",
  "js/pieniadze.js": "1e4fc8ce7b8322b6",
  "js/miary.js": "370d6ec3927dc05f",
  "js/wazenie.js": "c3eb4af813a93320",
  "js/kalendarz.js": "8397a221410def80",
  "js/dwakroki.js": "18e1348dc11c2f77",
  "js/tysiac.js": "02b806685ce21e26",
  "js/kolejnosc.js": "177e4e9cf47c346f",
  "js/reszta.js": "3164cf40cc8c7b15",
  "js/przestrzen.js": "ccb9a8edfff7d4bf",
  "js/geometria.js": "f8bed0642f9ad519",
  "js/ulamki.js": "6c5e8d95eeefa458",
  "js/liczby.js": "2f961defd0a4df29",
  "js/wykresy.js": "4de7e2040c2a6bd4",
  "js/wzory.js": "1afce5c0a3138872",
  "js/bryly.js": "6b65d7a7a621ece0",
  "js/podstawa.js": "9be2f55f4887db51",
  "js/dwucyfrowe.js": "0d5b7083a4d4b90c",
  "js/liczenie.js": "104d01fb2bc050f1",
  "js/hint-player.js": "19a79e34064eed8f",
  "js/tts.js": "e075d5e3936c4558",
  "js/progress.js": "965a5d7afcf4b01e",
  "js/druk.js": "f3f784956fb8d52d",
  "js/app.js": "910712bcc87b4cec",
  "js/klasy.js": "56e52a79cd0c834c",
  "js/parent.js": "07710aeb904560e3",
  "js/lekcje.js": "30e9d963070b615c",
  "js/lekcje-dzialy.js": "e59f7c3802bc5d9e",
  "js/mistrz.js": "d93c66bc2c8e23f4",
  "js/odznaki-rysunki.js": "645f6dd890773655",
  "js/odznaki.js": "06273034b3123fe1",
  "js/rozgrzewka.js": "3b569f776edf21e0",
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
