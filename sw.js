/* sw.js – działanie bez internetu. PLIK TWORZONY AUTOMATYCZNIE: node narzedzia/offline.mjs (szablon: narzedzia/sw-szablon.js).
   Wszystkie pliki aplikacji zapisują się w pamięci urządzenia naraz, jako jedna wersja. Każdy plik jest sprawdzany skrótem SHA-256:
   gdy choć jeden się nie zgadza (np. strona jest właśnie podmieniana), nowa wersja się nie instaluje i dalej działa poprzednia –
   nigdy mieszanka starych i nowych plików. */
'use strict';

var WERSJA = '585b48bce64c';
var PLIKI = {
  "index.html": "a0272713e39be950",
  "favicon.svg": "94783cba82515de0",
  "manifest.webmanifest": "6a4df37d688148fc",
  "ikony/ikona-180.png": "4e810debd762bd09",
  "ikony/ikona-192.png": "41d79e66c9ef5faa",
  "ikony/ikona-512.png": "461b3d31562b6890",
  "ikony/ikona-maska-512.png": "78f44c511d44dd22",
  "css/style.css": "c64ca94e9bef9c52",
  "css/mistrz.css": "4adb88d6b2963de4",
  "css/podstawa.css": "6109d74258095334",
  "css/klasy.css": "f0fb8d61c98fa1b0",
  "css/odznaki.css": "c4b28c7052681fd0",
  "js/wersja.js": "278979d38eb7233d",
  "js/util.js": "0c1d55f8687c2635",
  "js/storage.js": "14b59b5ecaa274be",
  "js/generator.js": "1e1852d4a5a2693d",
  "js/scoring.js": "e3e2d2c4cd2900ae",
  "js/odmiana.js": "79c655204d9495ef",
  "data/szablony-tekstowe.js": "53fa11796a447c90",
  "js/tekstowe.js": "1fb619d8c1666e5a",
  "js/weak.js": "387661a3588f5cf7",
  "js/session.js": "606cfc63129b7571",
  "js/sounds.js": "f4476e3708ecbfec",
  "js/confetti.js": "efe8304b43e231b9",
  "js/keypad.js": "0718b5f32c6af2dd",
  "js/abacus.js": "90611da20e63180d",
  "js/doodles.js": "b2c7bad3c2f93f2e",
  "js/hints.js": "93f2eb67bfe5dd5a",
  "js/hint-draw.js": "d9002344ba83c7be",
  "js/puzzles.js": "0a8600bbdf92926f",
  "js/big-puzzles.js": "2977e0a991afa8b6",
  "js/pisemne.js": "2ddb62af955ec4c7",
  "js/tematy.js": "93fdff63170136d7",
  "js/zegar.js": "54d4d16320ffc786",
  "js/termometr.js": "2abc034766dc7efb",
  "js/pieniadze.js": "438db223b96043bd",
  "js/miary.js": "65ddf4ec49d55fbd",
  "js/wazenie.js": "7284ccf574c343a8",
  "js/kalendarz.js": "a0debd6057145959",
  "js/dwakroki.js": "18e1348dc11c2f77",
  "js/tysiac.js": "70f62a30a30ee629",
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
  "js/dwucyfrowe.js": "9e5f2883fb5b9476",
  "js/liczenie.js": "f56fb1c8243a8ab7",
  "js/hint-player.js": "5fdfe9bb9b9fb217",
  "js/tts.js": "f8e554edfe14132a",
  "js/progress.js": "965a5d7afcf4b01e",
  "js/druk.js": "f3f784956fb8d52d",
  "js/app.js": "9e27da0c8b76796a",
  "js/klasy.js": "20bca35ccc0d4e42",
  "js/parent.js": "07710aeb904560e3",
  "js/lekcje.js": "80429300707c2d84",
  "js/lekcje-dzialy.js": "87a37a8e97d6bcba",
  "js/mistrz.js": "8fc54be5b16e96a1",
  "js/odznaki-rysunki.js": "645f6dd890773655",
  "js/odznaki.js": "c5d1c8c7d8d2c169",
  "js/rozgrzewka.js": "569454ef1fc9d4a2",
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
