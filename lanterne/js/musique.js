/* Musique : de vrais morceaux (dossier music/). Tout changement est un fondu enchaîné de 3 s à puissance constante,
   un morceau reprend où il en était, et sa fin s'enchaîne sur son début grâce à deux lecteurs qui se relaient. */
'use strict';
const Musique = {
  /* fichier, niveau moyen mesuré : sert à jouer tous les morceaux aussi fort */
  P: { menu: ['menu.ogg', .387], e1: ['explore1.ogg', .106], e2: ['explore2.mp3', .227], e3: ['explore3.ogg', .202], e4: ['explore4.ogg', .097], e5: ['explore5.mp3', .161], c1: ['combat1.ogg', .124], c2: ['combat2.ogg', .103], c3: ['combat3.mp3', .224], c4: ['combat4.ogg', .071], c5: ['combat5.ogg', .123], m1: ['maitre1.mp3', .358], m2: ['maitre2.mp3', .195],
    e6: ['explore6.mp3', .122], e7: ['explore7.mp3', .326], e8: ['explore8.mp3', .236], e9: ['explore9.mp3', .327], e10: ['explore10.ogg', .072], c6: ['combat6.ogg', .201], c7: ['combat7.ogg', .152], c8: ['combat8.mp3', .157], c9: ['combat9.mp3', .154], fu: ['fuite.ogg', .095], m3: ['maitre3.ogg', .1], m3b: ['maitre3b.ogg', .114], m4: ['maitre4.ogg', .23] },
  LIEU: { crypte: 'e1', ossuaire: 'e9', racines: 'e2', nuit: 'e10', horloge: 'e3', arsenal: 'e7', forge: 'e4', antre: 'e8', inonde: 'e6', cristal: 'e5', glacier: 'e5', ruche: 'e8', marais: 'e6', biblio: 'e3', palais: 'e9', abysse: 'e10', jardin: 'e2', temple: 'e7', corail: 'e6', champi: 'e5', cerisier: 'e3' },
  FONDU: 3, l: {}, on: null, pret: false, bas: 1, der: 0, chaud: 0, calme: 0, combat: null, nc: Math.floor(Math.random() * 9),
  init() { const ok = () => { this.pret = true; }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, ok, { once: true }); this.der = performance.now(); setInterval(() => { const t = performance.now(); this.maj(Math.min(1, (t - this.der) / 1000)); this.der = t; }, 50); },
  piste(k) { if (this.l[k]) return this.l[k]; const f = () => { const a = new Audio('music/' + this.P[k][0]); a.preload = 'auto'; a.volume = 0; return { a, x: 0, joue: false }; }; return this.l[k] = { k, x: 0, i: 0, L: [f(), f()], g: Math.min(1, .1 / this.P[k][1]) }; },
  /* quel morceau maintenant ? Le combat démarre vite et ne s'arrête qu'après quelques secondes de vrai calme */
  choisir(dt) {
    const M = Jeu.M; if (Jeu.etat !== 'jeu' || !M || !M.L) { this.combat = null; return 'menu'; } if (Jeu.pause || Jeu.fini) return this.on || 'e1';
    const B = M.mode !== 'duel' && M.mo.find(m => MONSTRES[m.k].boss && !m.dort); if (B) { const k = ['m1', 'm2', 'm3', 'm4'][Math.max(0, BOSS.indexOf(B.k)) % 4]; /* le maître enrage : la musique passe à sa phase plus forte */ return k === 'm3' && B.pv < B.pvm / 2 ? 'm3b' : k; } if (M.mode === 'fuite') return 'fu';
    const T = Son.tension; if (T > .5) { this.chaud += dt; this.calme = 0; } else if (T < .25) { this.chaud = 0; this.calme += dt; }
    if (!this.combat && (this.chaud > .7 || M.mode === 'veillee' || M.mode === 'duel')) this.combat = 'c' + (this.nc++ % 9 + 1); else if (this.combat && this.calme > 7 && M.mode !== 'veillee' && M.mode !== 'duel') this.combat = null;
    return this.combat || this.LIEU[M.lieu] || 'e1';
  },
  maj(dt) {
    Son.ambiance(dt); if (!this.pret) return; const k = this.on = this.choisir(dt), v = this.vs = (this.vs ?? 0) + borne(Son.mus * .9 - (this.vs ?? 0), -dt / .8, dt / .8); if (v > 0) this.piste(k); const cache = document.hidden && !Reseau.role, cb = cache ? 0 : Jeu.etat === 'jeu' ? Son.bas ?? 1 : .8; this.bas += borne(cb - this.bas, -dt / 1.5, dt / 1.5);
    for (const q of Object.values(this.l)) {
      q.x = borne(q.x + (q.k === k ? 1 : -1) * dt / this.FONDU, 0, 1); const c = q.L[q.i], d = c.a.duration;
      if (d > 8 && c.a.currentTime > d - this.FONDU - .3) { q.i = 1 - q.i; q.L[q.i].a.currentTime = 0; }
      q.L.forEach((e, i) => { e.x = borne(e.x + (i === q.i ? 1 : -1) * dt / (q.x < .05 ? .01 : this.FONDU), 0, 1); const s = Math.sin(q.x * Math.PI / 2) * Math.sin(e.x * Math.PI / 2) * q.g * v * this.bas, joue = q.x > 0 && e.x > 0 && v > 0 && !(cache && this.bas <= 0); e.a.volume = borne(s, 0, 1);
        if (joue && !e.joue) { e.joue = true; const p = e.a.play(); if (p && p.catch) p.catch(() => { e.joue = false; }); } else if (!joue && e.joue) { e.joue = false; e.a.pause(); } });
    }
  },
};
