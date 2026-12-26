/* Bruitages entièrement fabriqués par le navigateur (la musique est dans musique.js) */
'use strict';
const Son = {
  c: null, vol: .5, mus: .5, tension: 0, der: {},
  lancer() { if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); this.comp = c.createDynamicsCompressor(); this.comp.connect(c.destination); this.gs = c.createGain(); this.gs.connect(this.comp); this.regler(); const n = c.sampleRate, b = this.br = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; },
  regler() { if (!this.c) return; const t = this.c.currentTime; this.gs.gain.setTargetAtTime(this.vol * .5, t, .1); },
  baisser(f) { this.bas = f; },
  note(f, d, v, type = 'sine', o = {}) { const c = this.c; if (!c) return; const t = o.t ?? c.currentTime, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.att ?? .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(g); g.connect(o.dest || this.gs); s.start(t); s.stop(t + d + .05); },
  bruit(d, v, f, o = {}) { const c = this.c; if (!c) return; const t = c.currentTime, s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = this.br; s.loop = true; q.type = o.type || 'bandpass'; q.Q.value = o.q || .8; q.frequency.setValueAtTime(f, t); if (o.f2) q.frequency.exponentialRampToValueAtTime(o.f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.att ?? .006)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q); q.connect(g); g.connect(this.gs); s.start(t, Math.random() * .8); s.stop(t + d + .05); },
  /* k : nom ; v : 0..1 selon la distance */
  jouer(k, v = 1) {
    if (!this.c || v < .04) return; const t = this.c.currentTime; if (t - (this.der[k] || 0) < .045) return; this.der[k] = t; const N = (f, d, a, ty, o) => this.note(f, d, a * v, ty, o), B = (d, a, f, o) => this.bruit(d, a * v, f, o), h = .94 + Math.random() * .12;
    switch (k) {
      case 'lame': B(.13, .28, 1900 * h, { f2: 700, q: 1.2 }); break; case 'dagues': B(.08, .22, 2800 * h, { f2: 1400, q: 1.4 }); break; case 'lourd': N(90 * h, .3, .5, 'sine', { f2: 40 }); B(.25, .3, 300, { f2: 90 }); break;
      case 'arc': N(320 * h, .12, .16, 'triangle', { f2: 140 }); B(.1, .16, 1500); break; case 'feu': B(.18, .13, 520 * h, { q: .5 }); break; case 'foudre': B(.2, .26, 3200, { f2: 600, q: .5 }); N(900 * h, .1, .06, 'sawtooth', { f2: 200 }); break; case 'chaine': B(.14, .18, 3600 * h, { q: 4 }); break;
      case 'touche': B(.07, .2, 900 * h, { f2: 350 }); N(170 * h, .07, .14, 'triangle', { f2: 80 }); break; case 'crit': N(520 * h, .13, .13, 'triangle', { f2: 260 }); B(.09, .24, 1100, { f2: 300 }); break; case 'mort': B(.28, .22, 500 * h, { f2: 110 }); N(150 * h, .25, .16, 'triangle', { f2: 48 }); break;
      case 'mal': N(140, .28, .4, 'triangle', { f2: 55 }); B(.18, .25, 420, { f2: 140 }); break; case 'dash': B(.16, .15, 700, { f2: 2000, q: .7 }); break; case 'parfait': N(880, .35, .13); N(1320, .45, .1, 'sine', { t: t + .06 }); break; case 'bloc': N(640 * h, .18, .13, 'triangle'); B(.06, .22, 2600); break;
      case 'explo': N(72, .55, .55, 'sine', { f2: 30 }); B(.5, .42, 340, { f2: 70 }); break; case 'mur': B(.6, .4, 420, { f2: 90 }); break; case 'pris': N(620, .14, .11); N(930, .2, .1, 'sine', { t: t + .07 }); break; case 'or': N(1200 * h, .12, .08, 'triangle'); N(1800 * h, .16, .06, 'triangle', { t: t + .05 }); break;
      case 'sceau': [392, 494, 587, 784].forEach((f, i) => N(f, .9, .1, 'sine', { t: t + i * .1 })); break; case 'balise': [440, 660, 880].forEach((f, i) => N(f, .6, .1, 'sine', { t: t + i * .07 })); break; case 'tp': N(300, .5, .14, 'sine', { f2: 1200 }); break; case 'etage': [196, 294, 392].forEach((f, i) => N(f, 2.2, .12, 'sine', { t: t + i * .16, att: .3 })); break;
      case 'prep': N(230 * h, .16, .06, 'square', { f2: 330 }); break; case 'crache': B(.1, .13, 800 * h, { f2: 400 }); break; case 'rayon': N(700, .3, .11, 'sawtooth', { f2: 160 }); break; case 'zone': N(100 * h, .2, .25, 'sine', { f2: 45 }); B(.16, .16, 500, { f2: 160 }); break; case 'alerte': N(110, 1.4, .3, 'sine', { att: .25, f2: 82 }); N(116, 1.4, .22, 'triangle', { att: .25, f2: 78 }); break;
      case 'coeur': N(58, .16, .5, 'sine', { f2: 38 }); N(52, .2, .36, 'sine', { t: t + .19, f2: 34 }); break; case 'pasP': B(.05, .05, 260 * h, { f2: 130 }); break; case 'grogne': N(62 * h, 1.1, .16, 'sawtooth', { att: .3, f2: 41 }); B(.9, .07, 190, { att: .3, f2: 90 }); break; case 'goutte': N(1250 * h, .13, .028, 'sine', { f2: 620 }); break;
      case 'faille': N(70 * h, 1, .22, 'sine', { att: .3, f2: 190 }); B(.9, .1, 260, { att: .4, f2: 900 }); break; case 'lentille': N(620 * h, .09, .035, 'triangle'); break;
      case 'ping': N(990, .12, .1); N(1320, .16, .1, 'sine', { t: t + .1 }); break; case 'clic': N(520, .06, .05, 'triangle'); break; case 'charge': N(980, .08, .07); break;
    }
  },
  lieu: 'menu',
};
