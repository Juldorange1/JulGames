/* Monstres à mécanique : chacun a une règle à connaître, visible à l'écran (garde, jauge, corps transparent…) */
'use strict';
Object.assign(Monde.prototype, {
  /* Sentinelle : bouclier devant, tourne lentement ; ouverte après son attaque */
  ia_sentinelle(m, dt, o) {
    const a0 = m.a; if (this.elan(m, dt, o, { porte: 130, prep: .5, v: 430, dur: .28, dmg: 24, repos: .95 })) { if (m.s === 'prep') m.a = a0 + borne(angDiff(a0, o.A), -dt * 2.4, dt * 2.4); return; }
    this.aller(m, o.c.x, o.c.y, o.v, dt); m.a = a0 + borne(angDiff(a0, o.vue ? o.A : m.a), -dt * 2.4, dt * 2.4);
  },
  ia_gelee(m, dt, o) { if (!this.elan(m, dt, o, { porte: 160, prep: .5, v: 400, dur: .38, dmg: 18, repos: .7 })) this.aller(m, o.c.x, o.c.y, o.v, dt); },
  ia_geleton(m, dt, o) { if (!this.elan(m, dt, o, { porte: 140, prep: .36, v: 480, dur: .28, dmg: 9, repos: .4 })) this.aller(m, o.c.x, o.c.y, o.v, dt); },
  /* Jumeaux : ils t'encadrent ; un mort revient si l'autre survit 4 s */
  ia_jumeau(m, dt, o) {
    if (m.deuil > 0) { m.deuil -= dt; m.jg = 1 - m.deuil / 4; if (m.deuil <= 0) { m.jg = 0; const q = this.creer('jumeau', m.x + 30, m.y, { chasse: 1, cd: 1 }); q.pv = q.pvm * .6; q.lien = m.id; m.lien = q.id; this.fx('protege', m.x, m.y); } }
    if (this.elan(m, dt, o, { porte: 175, prep: .42, v: 580, dur: .3, dmg: 17, repos: .45 })) return;
    const q = this.mo.find(q => q.id === m.lien); if (q && o.vue && o.d > 90) { const s = m.id < q.id ? 1 : -1; this.aller(m, o.c.x + Math.cos(o.A + 1.57 * s) * 120, o.c.y + Math.sin(o.A + 1.57 * s) * 120, o.v, dt); if (o.d < 190) m.a = o.A; } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  /* Spectre : traverse les murs, intouchable, sauf 1,5 s après son attaque */
  ia_fantome(m, dt, o) {
    if (m.sol > 0) { m.sol -= dt; m.nt = m.sol > 0 ? 0 : 1; m.fr = 0; m.s = 'va'; return; }
    m.nt = 1; if (m.s === 'prep') { m.t -= dt; if (m.t > .14) m.a += borne(angDiff(m.a, o.A), -dt * 7, dt * 7); if (m.t <= 0) { m.s = 'fr'; m.t = .34; m.fr = this.dg(m, 24); m.nf++; } return; }
    if (m.s === 'fr') { m.t -= dt; m.x += Math.cos(m.a) * 600 * dt; m.y += Math.sin(m.a) * 600 * dt; if (m.t <= 0) { m.fr = 0; m.s = 'va'; m.sol = 1.5; m.nt = 0; m.cd = 1.9; this.L.pousse(m, m.r); if (o.c.lantC && o.d < 70) this.mord(m); } return; }
    m.a += borne(angDiff(m.a, o.A), -dt * 5, dt * 5); if (o.d < 165 && m.cd <= 0) { m.a = o.A; return o.prep(.52); }
    const v = o.v * (this.eclaire(m.x, m.y) ? .75 : 1.15); if (o.d > 60) { m.x += Math.cos(o.A) * v * dt; m.y += Math.sin(o.A) * v * dt; }
  },
  /* Sonneur : garde ses distances et remplit son cercle ; plein, il appelle une vague */
  ia_sonneur(m, dt, o) {
    m.jg = (m.jg || 0) + dt / 7.5 * this.D.nb; if (m.jg >= 1) { m.jg = 0; this.fx('cloche', m.x, m.y); this.tous({ t: 'msg', k: 'sonne' }); this.failleVers(o.c.lantC ? this.lant : o.c, 2 + this.force * .45); }
    m.a = o.A; if (o.vue && o.d < 260) { const s = m.id % 2 ? .6 : -.6; const x = m.x - Math.cos(o.A + s) * 60, y = m.y - Math.sin(o.A + s) * 60; const q = { x, y }; this.L.pousse(q, m.r); m.x += borne(q.x - m.x, -1, 1) * o.v * dt; m.y += borne(q.y - m.y, -1, 1) * o.v * dt; } else if (!o.vue || o.d > 420) this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  /* Fouisseur : intouchable sous terre, jaillit sous la cible, puis reste dehors un moment */
  ia_taupe(m, dt, o) {
    if (m.hs > 0) { m.hs -= dt; m.nt = 0; m.a += borne(angDiff(m.a, o.A), -dt * 4, dt * 4); if (m.hs <= 0) { m.cd = .7; m.nt = 1; this.fx('terre', m.x, m.y); } return; }
    m.nt = 1; if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.hs = 1.5; m.nt = 0; if (o.c.lantC) this.mord(m); this.fx('terre', m.x, m.y); } return; }
    if (o.d < 34 && m.cd <= 0) { this.danger({ x: m.x, y: m.y, r: 70, t: .62, dmg: this.dg(m, 26), k: 'choc', m: m.id }); return o.prep(.62); }
    this.aller(m, o.c.x + (o.c.vx || 0) * .12, o.c.y + (o.c.vy || 0) * .12, o.v, dt);
  },
  /* Sangsue : s'accroche (voir « contact »), l'esquive l'arrache */
  ia_sangsue(m, dt, o) { if (!this.elan(m, dt, o, { porte: 170, prep: .36, v: 600, dur: .34, dmg: 4, repos: .5 })) { const s = Math.sin(m.ph * 4) * 60; this.aller(m, o.c.x + (o.vue ? Math.cos(o.A + 1.57) * s : 0), o.c.y + (o.vue ? Math.sin(o.A + 1.57) * s : 0), o.v, dt); } },
  /* Mortier : tire par-dessus les murs, là où la cible va */
  ia_mortier(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 2.6; const c = o.c, L = this.L; if (c.lantC) { /* contre la grande lanterne : un seul obus, dont on voit la cible, et qui la blesse quand il éclate */ const h = this.danger({ x: c.x, y: c.y, r: 62, t: 1.05, dmg: this.dg(m, 22), k: 'explo', libre: 1, mo: 30, m: m.id }); this.plus.push({ t: h.t, f: () => { if (this.L === L) this.mord(m); } }); } else for (let i = 0; i < 3; i++) this.plus.push({ t: i * .28 + .01, f: () => { if (this.L !== L || c.tombe) return; const k = .55 + i * .25, q = { x: c.x + (c.vx || 0) * k, y: c.y + (c.vy || 0) * k }; L.pousse(q, 20); this.danger({ x: q.x, y: q.y, r: 62, t: 1.05, dmg: this.dg(m, 22), k: 'explo', libre: 1, mo: 30, m: m.id }); } }); this.fx('crache', m.x, m.y); } return; }
    if (o.d < 760 && m.cd <= 0) { m.a = o.A; return o.prep(.6); } if (o.vue && o.d < 240) { m.a = o.A; m.x -= Math.cos(o.A) * o.v * dt; m.y -= Math.sin(o.A) * o.v * dt; } else if (o.d > 620) this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  /* Duelliste : garde → trois assauts → épuisé. Le frapper en garde déclenche la riposte (voir « frapper ») */
  ia_duelliste(m, dt, o) {
    if (m.s === 'prep') { m.nt = 0; m.t -= dt; if (m.t > .1) m.a += borne(angDiff(m.a, o.A), -dt * 9, dt * 9); if (m.t <= 0) { m.s = 'fr'; m.t = .24; m.fr = this.dg(m, 20); m.nf++; } return; }
    if (m.s === 'fr') { m.t -= dt; m.x += Math.cos(m.a) * 760 * dt; m.y += Math.sin(m.a) * 760 * dt; if (o.c.lantC && o.d < 60 && !m.mordu) { m.mordu = 1; this.mord(m); } if (m.t <= 0) { m.fr = 0; m.mordu = 0; if (--m.cp > 0) { m.s = 'prep'; m.t = m.t0 = .32 * this.D.prep; } else { m.s = 'rec'; m.t = 1.15; } } return; }
    if (m.s === 'rec') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.gd = 1.3; } return; }
    if (o.vue && o.d < 240) { m.nt = 1; m.gd = (m.gd ?? 1.1) - dt; m.a += borne(angDiff(m.a, o.A), -dt * 8, dt * 8); const s = m.id % 2 ? 1 : -1, k = o.d < 130 ? -.6 : .2; m.x += (Math.cos(o.A + 1.57 * s) * .6 + Math.cos(o.A) * k) * o.v * dt; m.y += (Math.sin(o.A + 1.57 * s) * .6 + Math.sin(o.A) * k) * o.v * dt; if (m.gd <= 0) { m.nt = 0; m.cp = 3; m.a = o.A; return o.prep(.4); } }
    else { m.nt = 0; this.aller(m, o.c.x, o.c.y, o.v, dt); }
  },
  /* Le Grand Horloger */
  ia_horloger(m, dt, o) {
    const L = this.L, plus = (t, f) => this.plus.push({ t, f: () => { if (this.L === L && m.pv > 0) f(); } });
    const aiguilles = () => { m.s = 'prep'; const n = m.rage ? 16 : 12, s = this.hz.chance(.5) ? 1 : -1, br = m.rage ? 3 : 2, a0 = o.A + .6 * s; m.t = m.t0 = .5 + n * .16; for (let i = 0; i < n; i++) plus(.05 + i * .16, () => { for (let q = 0; q < br; q++) { const a = a0 + i * .2 * s + q * TAU / br, r = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 480); this.danger({ f: 'r', x: m.x, y: m.y, a, l: r.d, w: 30, t: .48, d: .12, dmg: this.dg(m, 24), k: 'rayon', libre: 1, m: m.id }); } }); m.att = { f: null }; };
    const heures = () => { m.s = 'prep'; m.t = m.t0 = 1.5; const a0 = this.hz.n() * TAU; for (let i = 0; i < 12; i++) plus(.05 + i * .08, () => { const a = a0 + i * TAU / 12; this.danger({ x: m.x + Math.cos(a) * 185, y: m.y + Math.sin(a) * 185, r: 64, t: .75, dmg: this.dg(m, 26), k: 'choc', m: m.id }); }); plus(1, () => this.danger({ x: m.x, y: m.y, r: 128, t: .7, dmg: this.dg(m, 28), k: 'choc', m: m.id })); if (m.rage) plus(1.2, () => this.danger({ x: m.x, y: m.y, r0: 240, r: 340, t: .7, dmg: this.dg(m, 26), k: 'choc', m: m.id })); m.att = { f: null }; };
    const engrenages = () => { m.s = 'prep'; m.t = m.t0 = .55; m.att = { f: () => { const n = m.rage ? 8 : 5; for (let i = 0; i < n; i++) { const a = o.A + (i - (n - 1) / 2) * .34; this.tir({ x: m.x, y: m.y, vx: Math.cos(a) * 265, vy: Math.sin(a) * 265, r: 12, dmg: this.dg(m, 17), vie: 4.5, reb: 2, k: 'orbe' }); } this.fx('crache', m.x, m.y); } }; };
    const minuit = () => { m.s = 'prep'; m.t = m.t0 = .9; for (const p of this.vivants()) for (let i = 0; i < 3; i++) plus(.05 + i * .32, () => { if (!p.tombe) this.danger({ x: p.x + (p.vx || 0) * .25, y: p.y + (p.vy || 0) * .25, r: 66, t: .66, dmg: this.dg(m, 24), k: 'ombre', libre: 1, m: m.id }); }); m.att = { f: () => this.saute(m, o.c) }; };
    this.boss(m, dt, o, [aiguilles, engrenages, heures, minuit, engrenages]);
  },
});
/* longueur annoncée des bonds, en pixels (celle de l'élan) */
const BONDS = { rampant: 162, nuee: 197, mimic: 192, ombre: 201, sentinelle: 120, gelee: 152, geleton: 134, jumeau: 174, fantome: 204, sangsue: 204, duelliste: 182 };
