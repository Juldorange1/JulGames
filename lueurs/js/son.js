'use strict';
/* Lueurs — sons synthétisés (aucun fichier), volume discret par défaut */
const Son = {
  ctx: null, maitre: null,
  init() {
    if (this.ctx) return;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    this.ctx = new A();
    this.compresseur = this.ctx.createDynamicsCompressor();
    this.maitre = this.ctx.createGain();
    this.maitre.gain.value = D.reglages.volume;
    this.maitre.connect(this.compresseur);
    this.compresseur.connect(this.ctx.destination);
  },
  volume(v) { D.reglages.volume = v; if (this.maitre) this.maitre.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); },
  reveiller() { this.init(); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  osc(type, f, t0, dur, gain, attaque = 0.012, sortie = null) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attaque);
    g.gain.setTargetAtTime(0, t0 + Math.max(attaque, dur), sortie || 0.08);
    o.connect(g); g.connect(this.maitre);
    o.start(t0); o.stop(t0 + dur + 0.6);
  },
  /* note d'une zone ; durée en secondes */
  note(midi, dur = 0.3, instrument = 'doux') {
    this.init();
    if (!this.ctx || D.reglages.volume <= 0) return;
    const t = this.ctx.currentTime + 0.005, f = freqNote(midi);
    dur = Math.max(0.12, dur);
    if (instrument === 'cloche') {
      this.osc('sine', f, t, 0.02, 0.32, 0.005, 0.35);
      this.osc('sine', f * 2.76, t, 0.02, 0.07, 0.005, 0.18);
      this.osc('sine', f * 5.4, t, 0.01, 0.03, 0.003, 0.08);
    } else if (instrument === 'orgue') {
      this.osc('triangle', f, t, dur, 0.22, 0.03, 0.07);
      this.osc('sine', f * 2, t, dur, 0.08, 0.03, 0.07);
    } else if (instrument === 'pince') {
      this.osc('triangle', f, t, 0.02, 0.3, 0.004, 0.16);
      this.osc('sine', f * 2, t, 0.02, 0.06, 0.004, 0.08);
    } else {
      this.osc('sine', f, t, dur, 0.3, 0.02, 0.09);
      this.osc('sine', f * 2, t, dur, 0.04, 0.02, 0.07);
    }
  },
  erreur() {
    this.init();
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + 0.01, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.45);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.03); g.gain.setTargetAtTime(0, t + 0.3, 0.12);
    o.connect(g); g.connect(this.maitre); o.start(t); o.stop(t + 1);
  },
  reussite() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.01;
    this.osc('sine', 784, t, 0.02, 0.08, 0.01, 0.12);
    this.osc('sine', 1047, t + 0.09, 0.02, 0.07, 0.01, 0.16);
  },
  clic() {
    this.init();
    if (!this.ctx) return;
    this.osc('sine', 660, this.ctx.currentTime + 0.005, 0.01, 0.035, 0.004, 0.03);
  },
};
document.addEventListener('pointerdown', () => Son.reveiller(), { capture: true });
document.addEventListener('keydown', () => Son.reveiller(), { capture: true });
