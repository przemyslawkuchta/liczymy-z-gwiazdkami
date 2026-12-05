/* sounds.js – krótkie dźwięki syntezowane w przeglądarce (Web Audio), bez plików i internetu. */
(function () {
  'use strict';

  var ctx = null;
  var Sounds = { wyciszony: false };

  function kontekst() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function ton(czest, start, czas, typ, glosnosc) {
    var c = kontekst();
    if (!c || Sounds.wyciszony) return;
    var t0 = c.currentTime + start;
    var osc = c.createOscillator(), g = c.createGain();
    osc.type = typ || 'sine';
    osc.frequency.setValueAtTime(czest, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(glosnosc || 0.18, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + czas);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + czas + 0.05);
  }

  Sounds.dobrze = function () { ton(660, 0, 0.18, 'sine'); ton(880, 0.12, 0.3, 'sine'); };
  // łagodny, niski dźwięk – bez „buczenia”
  Sounds.zle = function () { ton(392, 0, 0.22, 'triangle', 0.12); ton(330, 0.15, 0.3, 'triangle', 0.1); };
  Sounds.gwiazdka = function (n) {
    var baza = [784, 988, 1175][n % 3];
    ton(baza, 0, 0.25, 'sine', 0.2); ton(baza * 1.5, 0.08, 0.35, 'sine', 0.1);
  };
  Sounds.fanfara = function () {
    [523, 659, 784, 1047].forEach(function (f, i) { ton(f, i * 0.11, 0.35, 'triangle', 0.15); });
  };
  Sounds.klik = function () { ton(1200, 0, 0.05, 'square', 0.03); };

  window.Sounds = Sounds;
})();
