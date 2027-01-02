/* Musiques et bruitages du mode Spectacle, entièrement fabriqués par le navigateur (aucun fichier).
   Chaque thème compose sans fin : une suite d'accords, une basse, un accompagnement et une mélodie faite de motifs repris.
   Changement de thème : fondu de 3 s à puissance constante ; un thème déjà entendu reprend où il en était. */
(function () {
  'use strict';
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], HAR = [0, 1, 4, 5, 7, 8, 10], PEN = [0, 2, 4, 7, 9], PMI = [0, 3, 5, 7, 10];
  /* b : battements par minute ; r : note de base ; g : gamme des accords ; m : gamme de la mélodie ; p : accords (degrés) ;
     n : nappe ; a : accompagnement (instrument, dessin sur 16 temps : chiffre = note de l'accord) ; l : mélodie (instrument, chance de jouer) ;
     bs : basse (x = jouée) ; pc : percussions (0 aucune, 1 douce, 2 présente) ; s : balancement ; v : réglage du volume (mesuré) */
  const THEMES = {
    galaxie: { sym: '🌌', nom: 'Dérive', b: 66, r: 50, g: LYD, m: PEN, p: [0, 4, 5, 1], n: 'large', a: ['cloche', '0...2...3...1...'], l: ['flute', 0.28], bs: 'x...............', pc: 0 },
    cerisier: { sym: '🌸', nom: 'Jardin rose', b: 84, r: 57, g: MAJ, m: PEN, p: [0, 5, 3, 4], n: 'doux', a: ['pince', '0..2..3.1..2..3.'], l: ['pince', 0.5], bs: 'x.......x.......', pc: 0 },
    ocean: { sym: '🌊', nom: 'Grand large', b: 70, r: 53, g: MAJ, m: PEN, p: [0, 2, 3, 0, 5, 3, 1, 4], n: 'large', a: ['piano', '0.2.3.2.1.2.3.2.'], l: ['flute', 0.25], bs: 'x...............', pc: 0 },
    volcan: { sym: '🌋', nom: 'Braises', b: 92, r: 45, g: MIN, m: PMI, p: [0, 5, 6, 0], n: 'grave', a: ['pince', '0.0.2.0.3.0.2.1.'], l: ['corde', 0.3], bs: 'x..x..x.x..x..x.', pc: 2 },
    neon: { sym: '🌃', nom: 'Minuit électrique', b: 100, r: 45, g: MIN, m: PMI, p: [5, 6, 0, 2], n: 'synthe', a: ['synthe', '0123210301232103'], l: ['synthe', 0.35], bs: 'x.x.x.x.x.x.x.x.', pc: 2 },
    aurore: { sym: '❄', nom: 'Lumière du nord', b: 60, r: 52, g: LYD, m: PEN, p: [0, 1, 5, 4], n: 'large', a: ['cloche', '0.....3.....2...'], l: ['cloche', 0.35], bs: 'x...............', pc: 0 },
    foret: { sym: '🌿', nom: 'Lucioles', b: 78, r: 50, g: DOR, m: PMI, p: [0, 3, 0, 6], n: 'doux', a: ['pince', '0..3..2.0..3..1.'], l: ['flute', 0.42], bs: 'x.....x...x.....', pc: 1 },
    palais: { sym: '👑', nom: 'Salle du trône', b: 88, r: 48, g: MAJ, m: MAJ, p: [0, 4, 5, 2, 3, 0, 3, 4], n: 'corde', a: ['clavecin', '0.1.2.3.2.1.2.3.'], l: ['clavecin', 0.45], bs: 'x...x...x...x...', pc: 0 },
    bonbon: { sym: '🍭', nom: 'Boîte à musique', b: 112, r: 60, g: MAJ, m: MAJ, p: [0, 5, 1, 4], n: 'doux', a: ['cloche', '0.2.3.2.0.2.3.2.'], l: ['cloche', 0.5], bs: 'x.....x.x.......', pc: 1 },
    orage: { sym: '⛈', nom: 'Front d’orage', b: 76, r: 43, g: MIN, m: PMI, p: [0, 5, 2, 6], n: 'grave', a: ['piano', '0..1..2..1..0.2.'], l: ['corde', 0.28], bs: 'x.......x..x....', pc: 1 },
    cristal: { sym: '💎', nom: 'Échos de verre', b: 72, r: 55, g: LYD, m: PEN, p: [0, 4, 1, 5], n: 'large', a: ['cloche', '0..1..2..3..2..1'], l: ['cloche', 0.3], bs: 'x...............', pc: 0 },
    automne: { sym: '🍂', nom: 'Feuilles mortes', b: 74, r: 50, g: MIN, m: PMI, p: [3, 6, 2, 5, 1, 4, 0, 0], n: 'doux', a: ['piano', '0...23..0...23..'], l: ['piano', 0.42], bs: 'x.......x.......', pc: 1, s: 0.16 },
    // à débloquer dans les coffres
    jazz: { c: 1, rar: 1, sym: '🎷', nom: 'Club de minuit', b: 96, r: 46, g: DOR, m: PMI, p: [1, 4, 0, 0, 3, 6, 0, 4], n: 'doux', a: ['piano', '..23....0..2....'], l: ['piano', 0.5], bs: 'x...x...x...x...', pc: 2, s: 0.3 },
    bit8: { c: 1, rar: 0, sym: '🕹', nom: 'Borne d’arcade', b: 124, r: 57, g: MAJ, m: PEN, p: [0, 4, 5, 3], n: '', a: ['carre', '0123012301230123'], l: ['carre', 0.55], bs: 'x.x.x.x.x.x.x.x.', pc: 2 },
    orient: { c: 1, rar: 1, sym: '🏮', nom: 'Caravane', b: 88, r: 50, g: HAR, m: HAR, p: [0, 1, 0, 6], n: 'grave', a: ['pince', '0.02.0320.02.031'], l: ['flute', 0.5], bs: 'x..x..x.x..x..x.', pc: 1 },
    lofi: { c: 1, rar: 0, sym: '☕', nom: 'Pluie au carreau', b: 76, r: 48, g: MAJ, m: PEN, p: [3, 2, 1, 0], n: 'doux', a: ['piano', '0.23....0..23...'], l: ['cloche', 0.25], bs: 'x.....x.x.......', pc: 2, s: 0.24 },
    valse: { c: 1, rar: 2, sym: '💃', nom: 'Valse des rois', b: 132, r: 50, g: MIN, m: MIN, p: [0, 3, 4, 0, 5, 3, 4, 0], n: 'corde', a: ['piano', '0...2...3...'], l: ['corde', 0.5], bs: 'x...........', pc: 0 },
    choeur: { c: 1, rar: 3, sym: '👼', nom: 'Chœur céleste', b: 58, r: 48, g: MAJ, m: MAJ, p: [0, 4, 5, 3, 0, 2, 3, 4], n: 'voix', a: ['cloche', '0...1...2...3...'], l: ['voix', 0.35], bs: 'x...............', pc: 0 }
  };
  Object.assign(THEMES, window.Tresors.musiques); // le grand coffre (js/tresors.js)
  // volume mesuré sur 24 s de chaque thème pour qu'aucun ne soit plus fort qu'un autre
  const EGAL = { galaxie: 0.85, aurore: 0.96, cristal: 0.90, choeur: 1.23, cerisier: 0.66, ocean: 0.85, foret: 0.61, automne: 0.60, lofi: 0.72, orage: 1.11, palais: 1.63, valse: 1.58, jazz: 0.68, volcan: 0.90, orient: 0.80, bonbon: 0.63, bit8: 1.22, neon: 1.24,
    jungle: 1.19, plage: 0.65, dunes: 0.87, foire: 1.36, savane: 0.61, banquise: 0.85, koto: 0.95, ferme: 1.52, biblio: 1.74, farwest: 0.95, lutins: 1.22, frisson: 1.10, paris: 2.40, pirates: 1.78, ruche: 0.99, feerie: 0.71, glacier: 1.26, neonuit: 1.26, rock: 1.28, abysses: 1.29, apesanteur: 0.86, marche: 1.43, dragons: 1.14, mystere: 0.91, soleil: 1.45, berceuse: 0.65, horloge: 0.67, samba: 1.13, fugue: 1.26, eternite: 1.28, blues: 0.66, singularite: 1.05, nuages: 0.86, tango: 1.73 };

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), pris = (l) => l[Math.floor(Math.random() * l.length)];
  const bruits = new WeakMap();
  function bruit(c) {
    if (!bruits.has(c)) { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; bruits.set(c, b); }
    return bruits.get(c);
  }
  // une voix : oscillateurs + enveloppe (montée, tenue, extinction)
  function voix(c, dest, f, t, o) {
    const g = c.createGain(), fin = t + o.d + (o.ext || 0.05); let cible = g;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v, t + (o.att || 0.006));
    if (o.tenu) { g.gain.setValueAtTime(o.v, t + Math.max(o.att, o.d)); g.gain.linearRampToValueAtTime(0, fin); } else g.gain.exponentialRampToValueAtTime(0.0001, fin);
    if (o.fc) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(o.fc, t); if (o.fc2) q.frequency.exponentialRampToValueAtTime(o.fc2, t + o.d); q.connect(g); cible = q; }
    g.connect(dest);
    for (const [type, k, a, det] of o.osc) {
      const s = c.createOscillator(), e = c.createGain(); s.type = type; s.frequency.value = f * k; s.detune.value = det || 0; e.gain.value = a;
      if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 4.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.007, t + 0.5); l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(fin); }
      s.connect(e); e.connect(cible); s.start(t); s.stop(fin + 0.02);
    }
  }
  const INST = {
    cloche: (c, d, f, t, l, v) => { voix(c, d, f, t, { d: 1.7, v: v * 0.5, osc: [['sine', 1, 1], ['sine', 2, 0.25]] }); voix(c, d, f * 2.76, t, { d: 0.35, v: v * 0.12, osc: [['sine', 1, 1]] }); },
    pince: (c, d, f, t, l, v) => voix(c, d, f, t, { d: 0.75, v: v * 0.75, fc: Math.min(9000, f * 9), fc2: f * 1.5, osc: [['triangle', 1, 1], ['sawtooth', 1, 0.16]] }),
    clavecin: (c, d, f, t, l, v) => voix(c, d, f, t, { d: 0.7, v: v * 0.36, fc: 5200, fc2: 1400, osc: [['sawtooth', 1, 0.6], ['square', 2, 0.18]] }),
    piano: (c, d, f, t, l, v) => voix(c, d, f, t, { d: 1.3, v: v * 0.55, fc: 3400, fc2: 700, osc: [['triangle', 1, 1], ['sine', 2, 0.3], ['sine', 3, 0.1]] }),
    flute: (c, d, f, t, l, v) => voix(c, d, f, t, { d: l * 0.85, att: 0.07, ext: 0.3, tenu: 1, v: v * 0.38, vib: 1, osc: [['sine', 1, 1], ['triangle', 2, 0.12]] }),
    corde: (c, d, f, t, l, v) => voix(c, d, f, t, { d: l * 0.9, att: 0.14, ext: 0.4, tenu: 1, v: v * 0.24, vib: 1, fc: 1900, osc: [['sawtooth', 1, 0.55, -5], ['sawtooth', 1, 0.55, 6]] }),
    voix: (c, d, f, t, l, v) => voix(c, d, f, t, { d: l, att: 0.25, ext: 0.7, tenu: 1, v: v * 0.3, vib: 1, fc: 1100, osc: [['sawtooth', 1, 0.5, -9], ['sawtooth', 1, 0.5, 8], ['sine', 1, 0.6]] }),
    synthe: (c, d, f, t, l, v) => voix(c, d, f, t, { d: 0.34, v: v * 0.34, fc: 2600, fc2: 500, osc: [['sawtooth', 1, 0.6, -7], ['sawtooth', 1, 0.6, 7]] }),
    carre: (c, d, f, t, l, v) => voix(c, d, f, t, { d: 0.2, v: v * 0.22, fc: 4200, osc: [['square', 1, 1]] }),
    koto: (c, d, f, t, l, v) => voix(c, d, f, t, { d: 1, v: v * 0.62, fc: Math.min(9000, f * 8), fc2: f * 1.2, osc: [['triangle', 1, 0.9], ['sawtooth', 1, 0.24, 7], ['sine', 3, 0.12]] }),
    marimba: (c, d, f, t, l, v) => { voix(c, d, f, t, { d: 0.5, v: v * 0.8, osc: [['sine', 1, 1]] }); voix(c, d, f * 3.93, t, { d: 0.12, v: v * 0.22, osc: [['sine', 1, 1]] }); },
    sifflet: (c, d, f, t, l, v) => voix(c, d, f, t, { d: l * 0.8, att: 0.05, ext: 0.18, tenu: 1, v: v * 0.3, vib: 1, osc: [['sine', 1, 1], ['sine', 2, 0.06]] }),
    accordeon: (c, d, f, t, l, v) => voix(c, d, f, t, { d: l * 0.85, att: 0.05, ext: 0.14, tenu: 1, v: v * 0.2, fc: 2600, osc: [['sawtooth', 1, 0.5, -7], ['sawtooth', 1, 0.5, 8], ['square', 2, 0.12]] }),
    orgue: (c, d, f, t, l, v) => voix(c, d, f, t, { d: l * 0.92, att: 0.03, ext: 0.16, tenu: 1, v: v * 0.26, osc: [['sine', 1, 1], ['sine', 2, 0.5], ['sine', 3, 0.22], ['sine', 4, 0.16]] }),
    harpe: (c, d, f, t, l, v) => voix(c, d, f, t, { d: 1.7, v: v * 0.6, fc: Math.min(7000, f * 6), fc2: f * 1.4, osc: [['triangle', 1, 1], ['sine', 2, 0.18]] }),
    cuivre: (c, d, f, t, l, v) => voix(c, d, f, t, { d: l * 0.82, att: 0.06, ext: 0.16, tenu: 1, v: v * 0.24, vib: 1, fc: 1500, osc: [['sawtooth', 1, 0.8, -3], ['sawtooth', 1, 0.3, 5]] })
  };
  const NAPPE = {
    doux: { fc: 1000, v: 0.1, osc: [['triangle', 1, 1, -4], ['triangle', 1, 0.8, 5]] }, large: { fc: 1300, v: 0.085, osc: [['sawtooth', 1, 0.4, -8], ['sawtooth', 1, 0.4, 8], ['sine', 1, 0.8]] },
    grave: { fc: 520, v: 0.13, osc: [['sawtooth', 1, 0.5, -6], ['sawtooth', 0.5, 0.5, 5]] }, synthe: { fc: 1500, v: 0.055, osc: [['sawtooth', 1, 0.6, -11], ['sawtooth', 1, 0.6, 11]] },
    corde: { fc: 1700, v: 0.055, osc: [['sawtooth', 1, 0.6, -5], ['sawtooth', 1, 0.6, 6]] }, voix: { fc: 950, v: 0.09, osc: [['sawtooth', 1, 0.5, -10], ['sawtooth', 1, 0.5, 9], ['sine', 2, 0.2]] }
  };
  function frappe(c, d, t, sorte, v) {
    if (sorte === 'k') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.11); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.26); return; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), L = sorte === 's' ? 0.14 : 0.045;
    s.buffer = bruit(c); f.type = sorte === 's' ? 'bandpass' : 'highpass'; f.frequency.value = sorte === 's' ? 1700 : 7200; f.Q.value = 0.7;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + L); s.connect(f); f.connect(g); g.connect(d); s.start(t, Math.random() * 0.7, L + 0.02);
  }
  const degre = (g, i) => g[((i % g.length) + g.length) % g.length] + 12 * Math.floor(i / g.length);

  // un thème en train de jouer : compose et pose ses notes un peu à l'avance
  class Piste {
    constructor(c, id, dest) {
      this.c = c; this.id = id; this.T = THEMES[id]; this.pas = 0; this.q = this.T.a[1].length; this.motifs = {}; this.t = 0;
      this.bus = c.createGain(); this.bus.gain.value = EGAL[id] || 1;
      this.sortie = c.createGain(); this.sortie.gain.value = 0; this.sortie.connect(dest);
      this.bus.connect(this.sortie);
      // écho doux
      const e = c.createDelay(1.5), r = c.createGain(), f = c.createBiquadFilter(), m = c.createGain();
      e.delayTime.value = Math.min(1.4, 60 / this.T.b * 0.75); r.gain.value = 0.36; f.type = 'lowpass'; f.frequency.value = 2100; m.gain.value = 0.3;
      this.bus.connect(e); e.connect(f); f.connect(r); r.connect(e); f.connect(m); m.connect(this.sortie);
    }
    duree() { return 60 / this.T.b / 4; }
    motif(cle) { // petite phrase de deux mesures, gardée pour être reprise
      const n = 2 * this.q, m = []; let h = pris([2, 3, 4, 5]);
      for (let i = 0; i < n; i++) { const fort = i % 4 === 0, p = this.T.l[1] * (fort ? 1.15 : i % 2 === 0 ? 0.5 : 0.1); if (Math.random() < p && i < n - 2) { h = Math.max(0, Math.min(9, h + pris([-2, -1, -1, 1, 1, 2, 0]))); m.push([i, h, pris([2, 4, 4, 6, 8])]); } }
      return (this.motifs[cle] = m);
    }
    avancer(jusque) {
      if (this.t < this.c.currentTime) this.t = this.c.currentTime + 0.06;
      while (this.t < jusque) { this.poser(this.pas, this.t); this.pas++; this.t += this.duree(); }
    }
    poser(n, t0) {
      const T = this.T, c = this.c, d = this.bus, q = this.q, i = n % q, mes = Math.floor(n / q), D = this.duree(), t = t0 + (i % 2 ? (T.s || 0) * D : 0);
      const deg = T.p[mes % T.p.length], acc = (k) => T.r + 12 + degre(T.g, deg + [0, 2, 4, 7, 9][k]);
      const partie = Math.floor(mes / 8) % 4; // 0 calme, 1 plein, 2 plein + aigu, 3 respiration
      if (i === 0 && T.n) { const o = NAPPE[T.n], L = D * q; for (let k = 0; k < 3; k++) voix(c, d, hz(acc(k) - (k === 0 && T.r > 52 ? 12 : 0)), t, { d: L, att: Math.min(1.1, L * 0.45), ext: 1.1, tenu: 1, v: o.v, fc: o.fc, osc: o.osc }); }
      if (T.bs[i] === 'x') voix(c, d, hz(T.r - 12 + degre(T.g, deg)), t, { d: 0.5 + D * 2, v: 0.24, fc: 700, osc: [['triangle', 1, 1], ['sine', 2, 0.25]] });
      const ch = T.a[1][i]; if (ch >= '0' && ch <= '9' && !(partie === 3 && i % 4)) INST[T.a[0]](c, d, hz(acc(+ch)), t, D * 2, 0.15 + Math.random() * 0.05);
      // mélodie : A A' B A, puis silence pendant la respiration
      if (partie !== 3 || mes % 8 > 5) {
        const bloc = Math.floor(mes / 2) % 4, cle = 'AABA'[bloc], j = (mes % 2) * q + i;
        if (bloc === 0 && j === 0 && Math.floor(mes / 8) % 3 === 0) this.motifs = {};
        for (const [p, h, L] of this.motifs[cle] || this.motif(cle)) if (p === j) INST[T.l[0]](c, d, hz(T.r + (T.r > 54 ? 12 : 24) + degre(T.m, h) + (partie === 2 && bloc === 3 ? 12 : 0)), t, L * D, 0.24);
      }
      if (T.pc && partie !== 3) { const z = T.pc === 2 ? 1 : 0.55; if (i === 0 || (T.pc === 2 && i === 8) || (partie === 2 && i === 10)) frappe(c, d, t, 'k', 0.3 * z); if (i === 4 || i === 12) frappe(c, d, t, 's', 0.085 * z); if (i % 2 === 0) frappe(c, d, t, 'h', (i % 4 ? 0.035 : 0.02) * z); }
    }
  }

  // ---------- lecture ----------
  const FONDU = 3, N = 48, MONTE = Float32Array.from({ length: N }, (x, i) => Math.sin(i / (N - 1) * Math.PI / 2)), DESC = Float32Array.from(MONTE).reverse();
  let volume = 0.5, effets = 0.6, maitre = null, pistes = {}, courant = null, minuteur = 0, baisse = 1;
  const ctx = () => window.Son.noeud();
  const niveau = () => volume * volume * 0.9 * baisse; // discret : la moitié du réglage = un quart du volume
  function glisser(param, courbe, k) { const c = maitre.context, t = c.currentTime; param.cancelScheduledValues(t); const g0 = param.value; param.setValueCurveAtTime(courbe === MONTE ? courbe.map((x) => g0 + (k - g0) * x) : courbe.map((x) => x * k), t, FONDU); }
  function tourner() {
    const c = maitre && maitre.context; if (!c || c.state !== 'running') return;
    const t = c.currentTime;
    for (const id in pistes) { const p = pistes[id]; if (p.fin && t > p.fin) { if (!p.off) { p.off = true; p.sortie.disconnect(); } continue; } p.avancer(t + 0.5); }
  }
  function theme(id) {
    if (id && (!THEMES[id] || volume <= 0)) id = null;
    if (id === courant) return;
    const n = ctx(); if (!n) return;
    if (!maitre) { maitre = n.c.createGain(); maitre.gain.value = niveau(); maitre.connect(n.c.destination); }
    const c = n.c, vieux = courant && pistes[courant];
    if (vieux) { const g = vieux.sortie.gain.value; vieux.fin = c.currentTime + FONDU + 0.1; glisser(vieux.sortie.gain, DESC, g); }
    courant = id;
    if (!id) return;
    const p = pistes[id] || (pistes[id] = new Piste(c, id, maitre));
    if (p.off) p.sortie.connect(maitre);
    p.off = false; p.fin = 0; glisser(p.sortie.gain, MONTE, 1);
    if (!minuteur) minuteur = setInterval(tourner, 120);
    tourner();
  }
  function appliquer(d) { if (maitre) { const t = maitre.context.currentTime; maitre.gain.cancelScheduledValues(t); maitre.gain.setTargetAtTime(niveau(), t, d || 0.15); } }

  // ---------- bruitages ----------
  const B = {
    souffle(f0, f1, d, v, o) { const { c, s } = this, t = c.currentTime + ((o && o.dl) || 0), b = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); b.buffer = bruit(c); b.loop = true; f.type = (o && o.type) || 'bandpass'; f.Q.value = (o && o.q) || 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * ((o && o.att) || 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); b.connect(f); f.connect(g); g.connect(s); b.start(t, Math.random() * 0.5); b.stop(t + d + 0.05); },
    boum(f, d, v, dl) { const { c, s } = this, t = c.currentTime + (dl || 0), o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(28, f * 0.3), t + d * 0.7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(s); o.start(t); o.stop(t + d + 0.05); this.souffle(900, 120, d * 0.6, v * 0.5, { type: 'lowpass', att: 0.03, dl }); },
    glis(type, f0, f1, d, v, dl) { const { c, s } = this, t = c.currentTime + (dl || 0), o = c.createOscillator(), g = c.createGain(), q = c.createBiquadFilter(); o.type = type; q.type = 'lowpass'; q.frequency.value = 3000; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(q); q.connect(g); g.connect(s); o.start(t); o.stop(t + d + 0.05); },
    perles(l, pas, v, inst, dl) { l.forEach((m, i) => INST[inst || 'cloche'](this.c, this.s, hz(m), this.c.currentTime + (dl || 0) + i * pas, 0.3, v)); },
    verre(v, dl) { for (let i = 0; i < 9; i++) this.perles([90 + Math.random() * 22], 0, v * (0.5 + Math.random() * 0.5), 'cloche', (dl || 0) + Math.random() * 0.22); this.souffle(5200, 3000, 0.16, v, { type: 'highpass', att: 0.02, dl }); }
  };
  const E = {
    brisure(x) { x.verre(0.28); x.boum(140, 0.25, 0.35); }, poussiere(x) { x.souffle(700, 3200, 0.9, 0.32, { q: 0.8 }); x.perles([84, 88, 91], 0.16, 0.12, 'cloche', 0.3); },
    sabre(x) { x.souffle(900, 6500, 0.2, 0.7, { q: 2.5 }); x.glis('triangle', 2600, 3900, 0.5, 0.05, 0.06); }, brasier(x) { x.souffle(380, 1300, 0.9, 0.6, { q: 0.6 }); for (let i = 0; i < 7; i++) x.souffle(2600, 1800, 0.03, 0.35, { dl: i * 0.11 + Math.random() * 0.06 }); },
    choc(x) { x.boum(170, 0.5, 0.75); x.glis('sine', 420, 90, 0.5, 0.16); }, fete(x) { x.souffle(1500, 900, 0.1, 0.6, { att: 0.02 }); x.perles([79, 83, 86, 91], 0.055, 0.2, 'pince'); },
    foudre(x) { x.souffle(6500, 300, 0.4, 0.9, { q: 0.4, att: 0.02 }); x.boum(85, 1.2, 0.7, 0.07); }, gel(x) { x.perles([96, 93, 98, 91, 100], 0.07, 0.12); x.verre(0.34, 0.6); },
    trounoir(x) { x.glis('sine', 520, 42, 1, 0.4); x.souffle(1800, 90, 1, 0.35); x.boum(120, 0.5, 0.5, 0.95); }, pixels(x) { [72, 76, 79, 84].forEach((m, i) => INST.carre(x.c, x.s, hz(m), x.c.currentTime + i * 0.07, 0.1, 0.7)); },
    bulle(x) { x.glis('sine', 300, 760, 1.1, 0.12); x.glis('sine', 500, 1700, 0.08, 0.4, 1.25); }, meteore(x) { x.souffle(2400, 260, 0.5, 0.5, { att: 0.9 }); x.boum(95, 1.1, 0.95, 0.5); },
    dragon(x) { x.glis('sawtooth', 95, 62, 0.8, 0.28); x.souffle(300, 900, 1.1, 0.7, { q: 0.5 }); }, floraison(x) { x.perles([62, 66, 69, 74, 78, 81, 86, 90], 0.075, 0.24, 'pince'); },
    supernova(x) { x.glis('sine', 90, 900, 0.85, 0.24); x.boum(70, 1.6, 1, 0.85); x.perles([74, 81, 86, 93, 98], 0.06, 0.22, 'cloche', 0.9); }, portail(x) { x.glis('triangle', 110, 330, 1.5, 0.22); x.glis('sine', 113, 338, 1.5, 0.22); x.perles([69, 76, 81, 88], 0.14, 0.15, 'cloche', 0.3); },
    temps(x) { for (let i = 0; i < 8; i++) x.souffle(i % 2 ? 2400 : 3300, 2000, 0.03, 0.5, { dl: i * 0.19, q: 5, att: 0.05 }); x.perles([57, 69, 81], 0, 0.35, 'cloche', 1.6); },
    tornade(x) { x.souffle(300, 1700, 1.2, 0.6, { q: 2.2 }); }, ballon(x) { x.glis('sine', 380, 900, 1.1, 0.1); x.souffle(1500, 900, 0.07, 0.6, { att: 0.02, dl: 1.25 }); }, marteau(x) { x.souffle(700, 2400, 0.25, 0.3); x.boum(150, 0.45, 1, 0.28); x.glis('triangle', 900, 860, 0.4, 0.14, 0.28); },
    ovni(x) { for (let i = 0; i < 6; i++) x.glis('sine', 560, 820, 0.2, 0.13, i * 0.2); }, papillons(x) { x.perles([86, 90, 93, 98, 93, 97, 102], 0.1, 0.13); }, requin(x) { [40, 41, 40, 41].forEach((m, i) => INST.corde(x.c, x.s, hz(m), x.c.currentTime + i * 0.13, 0.12, 1)); x.boum(130, 0.4, 0.7, 0.58); x.souffle(700, 2500, 0.5, 0.35, { dl: 0.55 }); },
    tentacules(x) { x.glis('sawtooth', 70, 48, 1.1, 0.3); x.souffle(260, 700, 0.9, 0.5, { dl: 0.3 }); }, diamant(x) { x.perles([79, 84, 88, 91, 96, 100], 0.08, 0.2); x.verre(0.3, 0.85); }, phenix(x) { x.glis('triangle', 700, 1500, 0.5, 0.14, 0.45); x.souffle(400, 2200, 1.3, 0.55, { q: 0.6 }); x.perles([69, 73, 76, 81, 85, 88], 0.09, 0.22, 'pince', 0.55); },
    miroir(x) { x.perles([93, 88, 84, 81, 76, 72], 0.08, 0.2); x.verre(0.4, 0.8); x.boum(70, 1.3, 0.8, 0.8); },
    // le reste du jeu
    etincelle(x, n) { x.perles([81 + Math.min(10, n || 0) * 2], 0, 0.1); }, echec(x) { x.perles([57, 63], 0.07, 0.3, 'corde'); x.boum(110, 0.3, 0.35); }, roque(x) { x.perles([60, 67, 72], 0.1, 0.25, 'clavecin'); x.boum(90, 0.3, 0.3); },
    promo(x) { x.perles([67, 71, 74, 79, 83, 86, 91], 0.07, 0.28, 'pince'); }, suite(x, n) { const b = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(9, n - 1)]; x.perles([72 + b, 76 + b, 79 + b], 0.05, 0.22, 'cloche'); },
    juste(x) { x.perles([76, 83], 0.08, 0.2); }, faux(x) { x.glis('triangle', 220, 150, 0.35, 0.2); }, fusee(x) { x.glis('sine', 500, 1500, 0.5, 0.05); x.boum(120, 0.5, 0.3, 0.55); x.souffle(4000, 2500, 0.7, 0.1, { dl: 0.6 }); },
    mat(x) { x.boum(70, 1.4, 0.9); x.perles([60, 64, 67, 72, 76, 79, 84], 0.085, 0.3, 'pince', 0.3); x.perles([60, 67, 72, 76], 0, 0.4, 'corde', 0.9); }, perdu(x) { x.perles([57, 53, 50], 0.28, 0.3, 'piano'); }, victoire(x) { x.perles([67, 72, 76, 79, 84], 0.08, 0.28, 'pince'); },
    jauge(x) { x.perles([79, 84, 88], 0.07, 0.25); x.glis('sine', 300, 900, 0.3, 0.08); }, tremble(x, n) { x.boum(100 + 25 * (n || 0), 0.18, 0.35); }, monte(x, n) { x.perles([67 + 3 * n, 71 + 3 * n, 74 + 3 * n, 79 + 3 * n], 0.06, 0.3, 'pince'); }, rate(x) { x.glis('sawtooth', 300, 90, 0.5, 0.13); x.verre(0.2, 0.05); },
    ouvre(x, n) { x.souffle(500, 4000, 0.5, 0.3); x.boum(90, 0.6, 0.4); x.perles([72, 76, 79, 84, 88, 91, 96].slice(0, 4 + (n || 0)), 0.075, 0.3, 'cloche', 0.15); if (n > 1) x.perles([48, 55, 60, 64, 67], 0, 0.3, 'voix', 0.2); }, onglet(x) { x.perles([84], 0, 0.1, 'pince'); }
  };
  let sortieE = null;
  function effet(id, n) {
    if (effets <= 0 || !E[id] || !window.Son.estActif()) return;
    const k = ctx(); if (!k) return;
    if (!sortieE) { sortieE = k.c.createGain(); const l = k.c.createDynamicsCompressor(); sortieE.connect(l); l.connect(k.c.destination); }
    sortieE.gain.value = effets * effets * 0.55;
    const x = Object.create(B); x.c = k.c; x.s = sortieE;
    try { E[id](x, n); } catch (e) { /* un bruitage ne doit jamais gêner la partie */ }
  }
  document.addEventListener('visibilitychange', () => { const c = maitre && maitre.context; if (!c) return; baisse = document.hidden ? 0 : 1; appliquer(0.4); });

  window.Musique = {
    THEMES, theme, effet, EFFETS: E,
    get courant() { return courant; },
    regler(m, e) { const avant = volume; volume = m; effets = e; appliquer(); return avant; },
    douce(oui) { baisse = oui ? 0.45 : 1; appliquer(0.9); },
    // pour mesurer et égaliser les volumes sans rien faire entendre
    async mesurer(id, secondes) { const c = new OfflineAudioContext(1, 22050 * secondes, 22050), p = new Piste(c, id, c.destination); p.bus.gain.value = 1; p.sortie.gain.value = 1; p.pas = p.q * 8; p.avancer(secondes); const d = (await c.startRendering()).getChannelData(0); let s = 0, m = 0; for (const x of d) { s += x * x; m = Math.max(m, Math.abs(x)); } return [Math.sqrt(s / d.length), m]; },
    async mesurerEffet(id) { const c = new OfflineAudioContext(1, 22050 * 3, 22050), x = Object.create(B); x.c = c; x.s = c.destination; E[id](x, 2); const d = (await c.startRendering()).getChannelData(0); let m = 0, s = 0; for (const v of d) { m = Math.max(m, Math.abs(v)); s += v * v; } return [Math.sqrt(s / d.length), m]; }
  };
})();
