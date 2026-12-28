// offline.mjs – tworzy sw.js (działanie bez internetu). Uruchom po KAŻDEJ zmianie plików aplikacji, przed wysłaniem na stronę:
//   node narzedzia/offline.mjs            zapisuje sw.js
//   node narzedzia/offline.mjs --sprawdz  tylko sprawdza, czy sw.js jest aktualny (kod wyjścia 1, gdy nie)
// Lista plików pochodzi z index.html (skrypty i style) + stałe pliki niżej. Skrót SHA-256 każdego pliku liczony jest bez znaków CR,
// bo na dysku pliki bywają z końcami linii Windows (CRLF), a na stronie z LF.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const KAT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SW = path.join(KAT, 'sw.js');
const STALE = ['index.html', 'favicon.svg', 'manifest.webmanifest', 'ikony/ikona-180.png', 'ikony/ikona-192.png', 'ikony/ikona-512.png', 'ikony/ikona-maska-512.png'];
const html = fs.readFileSync(path.join(KAT, 'index.html'), 'utf8');
const zHtml = [...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*rel="stylesheet"[^>]*\shref)="([^":]+)"/g)].map(m => m[1]);
const pliki = [...new Set([...STALE, ...zHtml])];
const bezCR = b => Buffer.from(b.filter(x => x !== 13));
const skrot = p => crypto.createHash('sha256').update(bezCR(fs.readFileSync(path.join(KAT, p)))).digest('hex').slice(0, 16);
const mapa = Object.fromEntries(pliki.map(p => [p, skrot(p)]));
const kod = fs.readFileSync(path.join(KAT, 'narzedzia', 'sw-szablon.js'), 'utf8').replace(/\r/g, '');
const wersja = crypto.createHash('sha256').update(kod + JSON.stringify(mapa)).digest('hex').slice(0, 12);
const nowy = kod.replace("'%WERSJA%'", `'${wersja}'`).replace('{ /* %PLIKI% */ }', JSON.stringify(mapa, null, 2));
const stary = fs.existsSync(SW) ? fs.readFileSync(SW, 'utf8').replace(/\r/g, '') : '';
if (process.argv.includes('--sprawdz')) {
  if (stary !== nowy) { console.error('sw.js jest NIEAKTUALNY – uruchom: node narzedzia/offline.mjs'); process.exit(1); }
  console.log('sw.js aktualny, plików:', pliki.length);
} else { fs.writeFileSync(SW, nowy); console.log('sw.js zapisany, wersja', wersja, '· plików:', pliki.length); }
