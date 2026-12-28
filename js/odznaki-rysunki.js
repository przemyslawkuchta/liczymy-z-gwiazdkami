/* odznaki-rysunki.js – rysunki odznak (SVG): ramy medali i obrazki w środku. */
(function () {
  'use strict';
  var R = {};
  var tusz = '#232a36', biel = '#fff', zolty = '#ffc21a', pom = '#ef7d17',
      czerw = '#e53935', ziel = '#2e9d5b', nieb = '#2b59c3', fiolet = '#8e5cc9',
      braz = '#8a5a1c', blekit = '#a9cdf0';

  function rysunek(s) {
    return '<g fill="none" stroke="' + tusz + '" stroke-width="2.8" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + s + '</g>';
  }

  function kolor(k, bez) {
    return (k ? ' fill="' + k + '"' : '') + (bez ? ' stroke="none"' : '');
  }

  function p(d, k, bez) {
    return '<path d="' + d + '"' + kolor(k, bez) + '/>';
  }

  function kolo(x, y, r, k, bez) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + kolor(k, bez) + '/>';
  }

  function blysk(d) {
    return '<path d="' + d + '" stroke="#fff"/>';
  }

  function oko(x, y) {
    return kolo(x, y, 2.1, tusz, true);
  }

  function punkt(x, y) {
    return Math.round(x * 10) / 10 + ' ' + Math.round(y * 10) / 10;
  }

  // Proporcje gwiazdki z favicon.svg.
  function gwiazda(x, y, r) {
    var xy = [0,-13, 3.6,-4.9, 12.4,-4, 5.8,1.9, 7.6,10.5,
              0,6.1, -7.6,10.5, -5.8,1.9, -12.4,-4, -3.6,-4.9];
    var d = '', i;
    for (i = 0; i < xy.length; i += 2) {
      d += (i ? ' ' : 'M') + punkt(x + xy[i] * r / 13, y + xy[i + 1] * r / 13);
    }
    return d + 'Z';
  }

  function promien(a, r) {
    return punkt(60 + r * Math.sin(a), 56 - r * Math.cos(a));
  }

  function medal(stopien, metal, cien, tlo, szarfa, pasek) {
    var brzeg = '', znak = '', zdobienia = '', i, a, krok = Math.PI / 8;
    var wstazka = p('M34 79L18 128 34 123 44 134.5 60 88 76 134.5 86 123 102 128 86 79Z', szarfa) +
      p('M36 95L26 124 31 122 40 96ZM84 95L94 124 89 122 80 96Z', pasek, true) +
      p('M31 94Q60 119 89 94L86 85H34Z', tusz, true);
    if (stopien === 1) {
      brzeg = kolo(60, 56, 49.5, metal);
      zdobienia = p('M60 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M60 97a3 3 0 1 0 0 6 3 3 0 1 0 0-6' +
        'M16 53a3 3 0 1 0 0 6 3 3 0 1 0 0-6M104 53a3 3 0 1 0 0 6 3 3 0 1 0 0-6', pasek);
    } else {
      for (i = 0; i < 16; i++) {
        a = i * krok;
        brzeg += (i ? '' : 'M') + promien(a - krok / 2, 47.5);
        brzeg += stopien === 3 ? 'Q' + promien(a, 54.5) + ' ' :
          ' ' + promien(a - 0.1, 50.5) + ' ' + promien(a + 0.1, 50.5) + ' ';
        if (stopien === 3 && i % 4 === 0) {
          znak += gwiazda(60 + 44.2 * Math.sin(a), 56 - 44.2 * Math.cos(a), 4.5);
        } else if (i % 2 === 0) {
          znak += 'M' + promien(a, 40) + ' ' + promien(a + 0.07, 44) +
            ' ' + promien(a, 48.5) + ' ' + promien(a - 0.07, 44) + 'Z';
        }
      }
      brzeg = p(brzeg + promien(-krok / 2, 47.5) + 'Z', metal);
      zdobienia = p(znak, tusz, true);
    }
    return rysunek(wstazka + brzeg +
      p('M15 64C24 113 99 118 106 54Q89 92 60 90Q32 92 15 64Z', cien, true) +
      blysk('M19 41Q20 38 22 35M38 18Q41 16 45 15M75 15Q79 16 82 18') +
      zdobienia + kolo(60, 56, 38, tlo));
  }

  R.RAMY = {
    braz: medal(1, '#e99a55', '#bd6b34', '#fff6e5', braz, '#ffd68c'),
    srebro: medal(2, '#d6e2ef', '#96aac7', '#f8fbff', nieb, blekit),
    zloto: medal(3, zolty, pom, '#fff9e5', czerw, '#ffb17a'),
    zielona: medal(2, '#76db98', ziel, '#f3fff4', ziel, '#b8f5a4'),
    niebieska: medal(2, '#73beff', '#3985da', '#f2fbff', nieb, '#80defa'),
    fiolet: medal(2, '#cba3fa', fiolet, '#fcf6ff', fiolet, '#f3c7ff')
  };

  R.OBRAZKI = {
    iskierka: rysunek(
      p('M65 53Q67 77 40 80L48 72 38 72Q55 65 54 49Z', pom) +
      p('M64 25Q68 46 87 49Q68 53 64 73Q60 53 41 49Q60 46 64 25Z', zolty) +
      blysk('M55 49Q61 47 63 42') +
      p('M42 34V42M38 38H46M82 64V70M79 67H85')
    ),

    ognisko: rysunek(
      p('M38 72L79 59Q87 60 85 67L45 81Q38 81 38 72Z', braz) +
      p('M36 66Q34 59 42 59L82 72Q83 80 75 81Z', braz) +
      p('M44 76L47 69M72 71L69 78') +
      p('M59 68C39 68 35 53 45 42Q45 50 51 49C45 38 63 35 58 24Q74 34 69 47' +
        'Q75 46 75 40C88 58 73 69 59 68Z', pom) +
      p('M60 67C49 66 50 57 56 54L57 59Q63 54 61 46C75 59 68 67 60 67Z', zolty, true)
    ),

    rakieta: rysunek(
      p('M44 61Q33 66 34 75L42 73 41 81Q55 79 56 69Z', zolty) +
      p('M53 45Q39 43 32 59L49 57ZM70 61Q72 76 56 83L58 65Z', czerw) +
      p('M43 57Q55 31 81 33Q84 59 57 71Z', biel) +
      p('M64 36Q72 32 81 33Q82 42 78 50Z', czerw) +
      p('M43 57L57 71 52 75 39 62Z', nieb) +
      kolo(62, 52, 6.7, nieb) + kolo(60, 50, 2, biel, true)
    ),

    kometa: rysunek(
      p('M35 61Q45 34 75 31L65 41Q75 37 89 43Q71 46 59 71Z', pom) +
      p('M44 57Q52 42 68 36L59 47 75 43 53 63Z', zolty, true) +
      p(gwiazda(47, 65, 17), zolty) + blysk('M40 63L45 62 47 57') +
      p(gwiazda(78, 59, 7.3) + gwiazda(68, 76, 5.5), zolty)
    ),

    slonko: rysunek(
      p('M60 26V32M39 34L44 39M81 34L76 39M30 54H36M84 54H90') +
      kolo(60, 56, 18, zolty) + oko(53, 52) + oko(67, 52) +
      p('M55 58Q60 65 65 58') +
      p('M31 66Q56 57 79 80Q49 95 31 66Z', ziel) +
      p('M48 83Q64 64 90 66Q78 90 48 83Z', '#93d957')
    ),

    trampki: rysunek(
      p('M33 66L35 40Q35 36 40 39Q49 47 55 37Q59 34 62 39L73 53Q90 55 89 66Z', nieb) +
      p('M34 50Q47 51 51 66H33ZM70 57L76 54Q90 55 89 66H78Z', pom) +
      p('M33 64Q61 69 88 62Q91 70 82 73Q65 78 36 73Q32 72 33 64Z', biel) +
      blysk('M61 42L54 47M65 47L58 52M69 52L62 57') +
      p('M41 69H46')
    ),

    puchar: rysunek(
      p('M45 37H34Q34 56 51 56M75 37H86Q86 56 69 56', zolty) +
      p('M55 59Q58 72 48 73V77H72V73Q62 72 65 59Z', zolty) +
      p('M42 31H78Q78 64 60 64Q42 64 42 31Z', zolty) +
      p(gwiazda(60, 46, 10), pom) + blysk('M47 36L48 43') +
      p('M47 74H73L77 82H43Z', nieb)
    ),

    kielek: rysunek(
      p('M58 44Q36 49 37 34Q57 26 58 44Z', ziel) +
      p('M62 50Q59 30 81 33Q86 51 62 50Z', ziel) +
      p('M60 57Q61 47 74 40M60 54Q61 44 47 38') +
      p('M43 62H77L72 81Q60 86 48 81Z', pom) +
      p('M40 56H80V65H40Z', zolty) + blysk('M51 70L52 76')
    ),

    mur: rysunek(
      p('M34 65H86V73H77V81H43V73H34Z', '#f57456') +
      p('M43 73H77M51 65V73M69 65V73M60 73V81') +
      p('M51 46Q39 48 38 38C37 31 44 31 44 38Q45 41 52 38Z', pom) +
      p('M62 36Q48 34 44 49L35 53Q31 61 41 60L52 56 60 51 74 61Q80 64 82 59L72 45Z', pom) +
      p('M56 39L57 26 67 33 78 30 80 42Q85 57 67 56Q50 53 56 39Z', pom) +
      oko(62, 42) + oko(74, 43) + p('M66 47Q67 51 70 48M45 48L52 47') +
      blysk('M35 55L39 54M77 57L79 59')
    ),

    szczyt: rysunek(
      p('M57 47V26Q65 23 70 28L79 31 73 36 76 41Q68 41 64 37L57 37', czerw) +
      p('M34 72L57 40 71 59 77 51 88 69Q65 96 34 72Z', nieb) +
      p('M44 58L57 40 70 58 61 56 56 63 52 56Z', biel) +
      p('M64 70L71 59') + blysk('M44 69L48 64')
    ),

    tarcza: rysunek(
      kolo(54, 61, 24, czerw) + kolo(54, 61, 16, biel) + kolo(54, 61, 8, czerw) +
      p('M70 45V36L77 29 79 36 86 38 79 45Z', zolty) +
      p('M54 61L79 36M56 52L54 61 63 59')
    ),

    kompas: rysunek(
      kolo(60, 31, 6, zolty) + kolo(60, 60, 26, zolty) + kolo(60, 60, 20, biel) +
      p('M60 41V45M60 75V79M41 60H45M75 60H79') +
      p('M47 73L55 55 73 47 65 65Z', nieb) + p('M55 55L73 47 65 65Z', czerw) +
      kolo(60, 60, 3.2, biel)
    ),

    balon: rysunek(
      p('M72 69Q67 65 73 61C73 52 86 52 86 61Q94 63 87 69Z', biel) +
      p('M49 61L53 75M67 61L63 75') +
      p('M50 65C30 48 36 26 58 26C80 26 86 48 66 65Z', nieb) +
      p('M55 65Q41 38 58 26Q75 38 61 65Z', '#80d8ff') +
      p('M50 73H66L64 84H52Z', zolty) + blysk('M47 35Q43 39 44 44')
    ),

    lupa: rysunek(
      p('M32 46Q46 42 57 50Q70 42 81 46V77Q70 74 57 82Q44 75 37 76Z', nieb) +
      p('M34 40Q46 38 57 46Q65 40 78 40V69Q67 68 57 75Q47 68 36 69Z', biel) +
      p('M57 46V75M41 49L50 51M42 57L50 59M64 64L69 62') +
      p('M74 54L80 50 91 63Q91 69 85 69Z', pom) +
      kolo(68, 44, 14, blekit) + blysk('M61 43Q62 38 67 37')
    ),

    sowa: rysunek(
      p('M45 76L47 82 53 79M67 79L73 82 75 76', zolty) +
      p('M39 47L40 32 52 37Q60 34 68 37L80 32 81 47Q91 79 60 79Q29 79 39 47Z', braz) +
      p('M46 59Q60 52 74 59L70 74Q60 81 50 74Z', pom, true) +
      p('M39 55Q35 67 44 70L49 59M81 55Q85 67 76 70L71 59', braz) +
      p('M53 54H67L60 65Z', zolty) +
      kolo(49, 50, 10.5, biel) + kolo(71, 50, 10.5, biel) +
      kolo(50, 51, 3.6, tusz, true) + kolo(70, 51, 3.6, tusz, true) +
      kolo(51, 50, 1.3, biel, true) + kolo(71, 50, 1.3, biel, true)
    ),

    puzzel: rysunek(
      p('M60 38H82V50C71 44 71 68 82 62V74H76C82 87 59 87 65 74H60Z', pom) +
      p('M38 38H44C38 25 61 25 55 38H60V50C74 43 74 69 60 62V74H38V62C25 69 25 43 38 50Z', nieb) +
      blysk('M44 51V44H51')
    ),

    olowek: rysunek(
      p('M36 74C46 85 50 68 58 78C65 87 71 60 81 71') +
      p('M41 58L60 39 74 53 55 72Z', zolty) +
      p('M36 74L41 58 55 72Z', '#ffe4b2') +
      p('M36 74L38 66 45 73Z', tusz) +
      p('M65 34L69 30Q73 26 78 30L84 36Q88 40 83 44L79 48Z', czerw) +
      p('M60 39L65 34 79 48 74 53Z', biel) + p('M48 65L67 46')
    ),

    zeszyt: rysunek(
      p('M37 59L84 59V70L59 82 37 73Q30 70 37 59Z', ziel) +
      p('M59 71L84 60V70L59 82Z', biel) +
      p('M35 49H87V59L62 71 35 61Q29 56 35 49Z', pom) +
      p('M62 60L87 49V59L62 71Z', biel) +
      p('M37 39L60 29 84 38V49L60 60 37 51Q31 45 37 39Z', nieb) +
      p('M60 49L84 38V49L60 60Z', biel) +
      p('M37 39L60 49') + blysk('M53 38L62 35M59 41L68 38')
    ),

    skarb: rysunek(
      p('M36 56V43Q36 32 47 32H73Q84 32 84 43V56Z', braz) +
      p('M42 53V41H78V53Z', tusz) +
      kolo(49, 53, 8, zolty) + kolo(70, 52, 8, zolty) + kolo(59, 49, 8, zolty) +
      p('M35 55H85L82 76Q60 81 38 76Z', braz) +
      p('M36 57L42 58 45 77 38 76ZM84 57L78 58 75 77 82 76Z', pom) +
      p('M33 54H87V61H33Z', zolty) + p('M53 58H67V69L60 72 53 69Z', zolty) +
      oko(60, 64) + blysk('M56 47L59 45')
    ),

    sloik: rysunek(
      p('M44 36H76V43Q83 48 83 54V69Q83 81 72 81H48Q37 81 37 69V54Q37 48 44 43Z', '#d6f4ff') +
      p('M45 29H75Q80 29 79 38H41Q40 29 45 29Z', nieb) +
      p(gwiazda(51, 56, 9.5) + gwiazda(70, 53, 8) + gwiazda(63, 70, 8.5), zolty) +
      blysk('M43 66Q42 74 49 75M48 33H55')
    ),

    ksiezyc: rysunek(
      p('M65 28C28 42 57 87 87 64C77 96 28 87 32 52Q36 26 65 28Z', zolty) +
      p('M39 54Q43 60 47 54M46 64Q49 67 52 64') +
      p(gwiazda(73, 42, 11) + gwiazda(62, 58, 5.5), fiolet) +
      blysk('M41 45Q43 40 48 37')
    ),

    korona: rysunek(
      p('M43 75L35 44 50 54 60 33 70 54 85 44 77 75Z', zolty) +
      p('M41 69Q60 65 79 69L77 78Q60 74 43 78Z', pom) +
      kolo(35, 43, 4, zolty) + kolo(60, 32, 4.5, zolty) + kolo(85, 43, 4, zolty) +
      p('M60 48L66 56 60 64 54 56Z', czerw) + blysk('M42 55L45 63')
    )
  };
  window.OdznakiRysunki = R;
})();
