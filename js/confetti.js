/* confetti.js – proste konfetti na płótnie (canvas), własny kod. */
(function () {
  'use strict';

  var KOLORY = ['#ffcf3f', '#ff7a59', '#4fc3f7', '#81c784', '#ba68c8', '#f06292'];
  var canvas, ctx, czastki = [], dziala = false;

  function przygotuj() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'konfetti';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    function rozmiar() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    window.addEventListener('resize', rozmiar);
    rozmiar();
  }

  var ostatni = 0;

  // ruch liczony od upływu czasu – konfetti znika po ~3,5 s nawet przy wolnym odświeżaniu
  function klatka(teraz) {
    var dt = ostatni ? Math.min(4, (teraz - ostatni) / 16.7) : 1;
    ostatni = teraz;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    czastki = czastki.filter(function (p) { return p.y < canvas.height + 20 && teraz - p.start < p.zycie; });
    czastki.forEach(function (p) {
      p.vy += 0.12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.obrot += p.vobrot * dt;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.obrot);
      ctx.fillStyle = p.kolor;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (czastki.length) requestAnimationFrame(klatka);
    else { dziala = false; ostatni = 0; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }

  // x, y – punkt wybuchu (domyślnie środek u góry), ile – liczba kawałków
  window.Confetti = function (x, y, ile) {
    // „ogranicz ruch” w ustawieniach urządzenia: gwiazdki i napis zostają, konfetti nie lata
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    przygotuj();
    x = x == null ? canvas.width / 2 : x;
    y = y == null ? canvas.height / 3 : y;
    ile = ile || 120;
    for (var i = 0; i < ile; i++) {
      var kat = Math.random() * Math.PI * 2, v = 3 + Math.random() * 7;
      czastki.push({
        x: x, y: y, vx: Math.cos(kat) * v, vy: Math.sin(kat) * v - 4,
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
        obrot: Math.random() * 6, vobrot: (Math.random() - 0.5) * 0.3,
        kolor: KOLORY[i % KOLORY.length], start: performance.now(), zycie: 2500 + Math.random() * 1000
      });
    }
    if (!dziala) { dziala = true; requestAnimationFrame(klatka); }
  };
})();
