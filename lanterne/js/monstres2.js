/* Monstres et maîtres des profondeurs : ils n'apparaissent qu'en descendant loin, donc surtout dans le mode Infini */
'use strict';
Object.assign(MONSTRES, {
  golem: { nom: 'Golem', r: 30, pv: 190, v: 76, dmg: 30, pts: 36, c: '#8a7f6c', prof: 6, desc: 'Une peau de pierre qui arrête presque tout. Fend le sol tout droit devant lui.', parade: 'Il n’est fragile qu’après avoir frappé : évite la fissure, puis tape.' },
  lancier: { nom: 'Lancier', r: 18, pv: 84, v: 128, dmg: 24, pts: 26, c: '#c0a24a', prof: 7, desc: 'Lance son arme dans tout le couloir, puis bondit là où elle s’est plantée.', parade: 'Quitte la ligne, puis attends-le à l’arrivée.' },
  meduse: { nom: 'Méduse', r: 22, pv: 92, v: 70, dmg: 22, pts: 26, c: '#6fd0e0', prof: 8, desc: 'Envoie une décharge autour d’elle, puis un anneau plus loin.', parade: 'Éloigne-toi, puis reviens contre elle quand l’anneau s’ouvre.' },
  miroir: { nom: 'Reflet', r: 19, pv: 100, v: 146, dmg: 20, pts: 28, c: '#b8d4f0', prof: 10, desc: 'Renvoie tous les projectiles.', parade: 'Attaque-le de près, ou juste après son élan : là, il ne renvoie rien.' },
  assassin: { nom: 'Assassin', r: 16, pv: 70, v: 196, dmg: 28, pts: 30, c: '#7a4a8c', prof: 12, desc: 'Presque invisible, sauf quand il attaque.', parade: 'Cherche ses yeux. Il est épuisé après son attaque.' },
  tourelle: { nom: 'Tourelle', r: 22, pv: 125, v: 0, dmg: 14, pts: 26, c: '#a8884a', prof: 14, desc: 'Ne bouge pas, mais tire une spirale.', parade: 'Tourne dans le même sens que la spirale pour l’approcher.' },
  necro: { nom: 'Nécromancien', r: 18, pv: 96, v: 94, dmg: 18, pts: 36, c: '#7fae5a', prof: 16, desc: 'Fait sortir des Rampants de terre, sans fin.', parade: 'S’il meurt, tous ses Rampants tombent avec lui.' },
  ver: { nom: 'Ver des profondeurs', r: 27, pv: 170, v: 0, dmg: 34, pts: 38, c: '#b0606a', prof: 20, desc: 'Traverse les murs en ligne droite, sous la terre.', parade: 'Sors de la bande annoncée. Il reste dehors un moment après chaque passage.' },
  hydre: { nom: 'L’Hydre', boss: 1, r: 42, pv: 1250, v: 90, dmg: 28, pts: 400, c: '#4a9a6a', prof: 99, desc: 'Trois têtes : morsures en éventail, spirales de venin.', parade: 'Les morsures vont de gauche à droite : passe derrière la première.' },
  roi: { nom: 'Le Roi des Os', boss: 1, r: 40, pv: 1300, v: 102, dmg: 28, pts: 400, c: '#d8ccaa', prof: 99, desc: 'Fait sortir des herses du sol, une rangée sur deux.', parade: 'Place-toi entre deux herses, puis avance d’un pas.' },
  soleil: { nom: 'L’Astre', boss: 1, r: 38, pv: 1250, v: 88, dmg: 28, pts: 400, c: '#ffb83a', prof: 99, desc: 'Une couronne brûle tout au loin, puis le centre explose.', parade: 'Colle-toi à lui, puis éloigne-toi aussitôt.' },
  neant: { nom: 'Le Néant', boss: 1, r: 40, pv: 1350, v: 108, dmg: 30, pts: 400, c: '#5a3a9a', prof: 99, desc: 'Le sol devient un damier mortel, une case sur deux.', parade: 'Change de case juste après la première explosion.' },
});
BOSS.push('hydre', 'roi', 'soleil', 'neant');
Object.assign(LIEUX, {
  glacier: { nom: 'Glacier', ico: 'cristal', min: 6, sol: [84, 128, 160], mur: [150, 196, 226], c: '#bfe8ff', amb: [28, 38, 48], poudre: ['#ffffff', 2], desc: 'Le sol glisse : freine à l’avance.', glisse: 1, p: { golem: 4, meduse: 4, statue: 3, ombre: 2, cracheur: 3, sentinelle: 2, miroir: 3, rampant: 2 } },
  ruche: { nom: 'Ruche', ico: 'toile', min: 9, sol: [126, 84, 28], mur: [204, 140, 40], c: '#ffc94a', amb: [40, 27, 8], desc: 'Des nuées partout, et des tisseuses qui collent au sol.', p: { nuee: 6, sangsue: 5, tisseuse: 5, taupe: 3, gelee: 3, ver: 3 } },
  marais: { nom: 'Marais', ico: 'goutte', min: 12, sol: [58, 84, 48], mur: [98, 132, 66], c: '#a8d86a', amb: [18, 27, 12], desc: 'De la boue qui ralentit et de la vapeur brûlante.', eau: .5, vapeur: 1, p: { cracheur: 4, sangsue: 4, gelee: 4, taupe: 3, necro: 3, meduse: 3, assassin: 2 } },
  biblio: { nom: 'Bibliothèque', ico: 'livre', min: 16, sol: [98, 58, 40], mur: [162, 98, 58], c: '#e0a878', amb: [31, 19, 11], desc: 'Des esprits, des reflets et des nécromanciens.', p: { fantome: 5, chaman: 4, necro: 4, miroir: 4, mimic: 2, assassin: 3, oeil: 2 } },
  palais: { nom: 'Palais', ico: 'porte', min: 20, sol: [128, 110, 74], mur: [206, 176, 114], c: '#ffe9a8', amb: [42, 36, 22], desc: 'Beaucoup de pièges, gardés par des soldats d’élite.', pieges: 1.7, p: { sentinelle: 5, duelliste: 5, lancier: 5, golem: 4, tourelle: 4, miroir: 2 } },
  abysse: { nom: 'Abysse', ico: 'oeil', min: 25, sol: [46, 34, 88], mur: [88, 66, 160], c: '#a884ff', amb: [9, 6, 20], desc: 'Presque pas de lumière. Quelque chose creuse sous tes pieds.', lum: .8, tresor: 1.5, p: { ver: 5, meduse: 4, ombre: 4, assassin: 5, fantome: 3, tourelle: 2, necro: 2 } },
});
for (const [l, o] of Object.entries({ crypte: { golem: 2, lancier: 2, necro: 2 }, racines: { ver: 2, necro: 2 }, inonde: { meduse: 4 }, forge: { golem: 3, tourelle: 2 }, cristal: { miroir: 3, golem: 2 }, horloge: { tourelle: 3, lancier: 3 }, nuit: { assassin: 5 }, arsenal: { lancier: 4, golem: 2 }, ossuaire: { necro: 4, assassin: 2 } })) Object.assign(LIEUX[l].p, o);
Object.assign(BONDS, { miroir: 168, assassin: 210 });
Object.assign(Monde.prototype, {
  ia_golem(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'rec'; m.t = 1.7; m.cd = 2.1; if (o.c.lantC) this.mord(m); this.fx('choc', m.x + Math.cos(m.a) * 40, m.y + Math.sin(m.a) * 40); } return; }
    if (m.s === 'rec') { m.t -= dt; if (m.t <= 0) m.s = 'va'; return; }
    if (o.vue && o.d < 310 && m.cd <= 0) { m.a = o.A; for (let i = 0; i < 4; i++) this.danger({ x: m.x + Math.cos(m.a) * (66 + i * 76), y: m.y + Math.sin(m.a) * (66 + i * 76), r: 50, t: .7 + i * .13, dmg: this.dg(m, 30), k: 'choc', m: m.id }); return o.prep(.72); }
    this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_lancier(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'rec'; m.t = 1.2; m.cd = 2.2; if (o.c.lantC && o.d < 400) this.mord(m); m.tire = { x: m.x + Math.cos(m.a) * m.lg, y: m.y + Math.sin(m.a) * m.lg, t: .7 }; } return; }
    if (m.s === 'rec') { m.t -= dt; if (m.t <= 0) m.s = 'va'; return; }
    if (o.vue && o.d < 480 && m.cd <= 0) { m.a = o.A; const r = this.L.rayon(m.x, m.y, Math.cos(m.a), Math.sin(m.a), 620); m.lg = Math.max(0, r.d - m.r - 4); this.danger({ f: 'r', x: m.x, y: m.y, a: m.a, l: r.d, w: 30, t: .74, d: .16, dmg: this.dg(m, 24), k: 'rayon', m: m.id }); return o.prep(.76); }
    if (o.vue && o.d < 200) { m.a = o.A; m.x -= Math.cos(o.A) * o.v * .7 * dt; m.y -= Math.sin(o.A) * o.v * .7 * dt; } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_meduse(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 2.2; if (o.c.lantC && o.d < 190) this.mord(m); } return; }
    if (o.vue && o.d < 210 && m.cd <= 0) { this.danger({ x: m.x, y: m.y, r: 104, t: .7, dmg: this.dg(m, 22), k: 'choc', m: m.id }); this.danger({ x: m.x, y: m.y, r0: 104, r: 200, t: 1.35, dmg: this.dg(m, 22), k: 'choc', m: m.id }); return o.prep(1.35); }
    if (o.d > 90) this.aller(m, o.c.x + Math.sin(m.ph) * 40, o.c.y + Math.cos(m.ph) * 40, o.v, dt);
  },
  ia_miroir(m, dt, o) { if (!this.elan(m, dt, o, { porte: 165, prep: .5, v: 560, dur: .3, dmg: 20, repos: 1.1 })) this.aller(m, o.c.x, o.c.y, o.v, dt); },
  ia_assassin(m, dt, o) { if (!this.elan(m, dt, o, { porte: 195, prep: .46, v: 700, dur: .3, dmg: 28, repos: 1.15 })) { const s = m.id % 2 ? 1 : -1; if (o.vue && o.d < 300) this.aller(m, o.c.x + Math.cos(o.A + 2.2 * s) * 120, o.c.y + Math.sin(o.A + 2.2 * s) * 120, o.v, dt); else this.aller(m, o.c.x, o.c.y, o.v, dt); } },
  ia_tourelle(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'fr2'; m.nb = 15; m.t = 0; m.sp = o.A - .9; } return; }
    if (m.s === 'fr2') { m.t -= dt; if (m.t <= 0) { m.t = .13; m.sp += .3 * (m.id % 2 ? 1 : -1); m.a = m.sp; for (const q of [0, Math.PI]) this.tir({ x: m.x, y: m.y, vx: Math.cos(m.sp + q) * 215, vy: Math.sin(m.sp + q) * 215, r: 8, dmg: this.dg(m, 14), vie: 3 }); this.fx('crache', m.x, m.y); if (--m.nb <= 0) { m.s = 'va'; m.cd = 2.4; if (o.c.lantC) this.mord(m); } } return; }
    if (o.vue) m.a += borne(angDiff(m.a, o.A), -dt * 3, dt * 3); if (o.vue && o.d < 520 && m.cd <= 0) o.prep(.65);
  },
  ia_necro(m, dt, o) {
    m.cd2 = (m.cd2 ?? 1.5) - dt; if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 2.8; if (o.c.lantC) this.mord(m); else this.tir({ x: m.x, y: m.y, vx: Math.cos(o.A) * 185, vy: Math.sin(o.A) * 185, r: 11, dmg: this.dg(m, 18), vie: 4, suit: 1.2, k: 'orbe' }); this.fx('crache', m.x, m.y); } return; }
    if (m.cd2 <= 0 && o.d < 620) { m.cd2 = 5.5; if (this.mo.filter(q => q.par === m.id).length < 3) { const a = this.hz.n() * TAU, x = m.x + Math.cos(a) * 60, y = m.y + Math.sin(a) * 60; this.fx('terre', x, y); const q = this.creer('rampant', x, y, { chasse: 1, cd: 1, par: m.id }); q.pv = q.pvm = Math.round(q.pvm * .55); } }
    if (o.vue) { m.a = o.A; if (m.cd <= 0 && o.d < 480) return o.prep(.55); if (o.d < 250) { m.x -= Math.cos(o.A) * o.v * dt; m.y -= Math.sin(o.A) * o.v * dt; } else if (o.d > 400) this.aller(m, o.c.x, o.c.y, o.v, dt); } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_ver(m, dt, o) {
    if (m.hs > 0) { m.hs -= dt; m.nt = 0; m.a += borne(angDiff(m.a, o.A), -dt * 3, dt * 3); if (m.hs <= 0) { m.nt = 1; m.cd = .9; this.fx('terre', m.x, m.y); } return; }
    m.nt = 1; if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.x = m.bx; m.y = m.by; this.L.pousse(m, m.r); m.hs = 2; m.nt = 0; if (o.c.lantC) this.mord(m); this.fx('terre', m.x, m.y); } return; }
    if (m.cd <= 0 && o.d < 900) { const a = this.hz.n() * TAU, X = o.c.x + (o.c.vx || 0) * .3, Y = o.c.y + (o.c.vy || 0) * .3, c = Math.cos(a), s = Math.sin(a); m.a = a; this.danger({ f: 'r', x: X - c * 420, y: Y - s * 420, a, l: 840, w: 58, t: 1, d: .22, dmg: this.dg(m, 34), k: 'choc', libre: 1, m: m.id }); m.bx = X + c * 170; m.by = Y + s * 170; m.t = m.t0 = 1; m.s = 'prep'; }
  },
  /* ───── maîtres des profondeurs ───── */
  suite(m) { const L = this.L; return (t, f) => this.plus.push({ t, f: () => { if (this.L === L && m.pv > 0) f(); } }); },
  ia_hydre(m, dt, o) {
    const plus = this.suite(m);
    const morsures = () => { const n = m.rage ? 5 : 3, A = o.A, s = this.hz.chance(.5) ? 1 : -1; m.s = 'prep'; m.t = m.t0 = .7 + n * .2; for (let i = 0; i < n; i++) this.danger({ f: 'r', x: m.x, y: m.y, a: A + (i - (n - 1) / 2) * .5 * s, l: 340, w: 74, t: .68 + i * .22, dmg: this.dg(m, 28), k: 'choc', m: m.id }); m.a = A; m.att = { f: null }; };
    const spirale = () => { const n = m.rage ? 24 : 17, br = 3, a0 = o.A; m.s = 'prep'; m.t = m.t0 = .5 + n * .11; for (let i = 0; i < n; i++) plus(.45 + i * .11, () => { for (let q = 0; q < br; q++) { const a = a0 + i * .21 + q * TAU / br; this.tir({ x: m.x + Math.cos(a) * 30, y: m.y + Math.sin(a) * 30, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, r: 9, dmg: this.dg(m, 15), vie: 3.6 }); } }); m.att = { f: null }; };
    const venin = () => { m.s = 'prep'; m.t = m.t0 = 1.1; for (const p of this.vivants()) for (let i = 0; i < 3; i++) plus(.05 + i * .28, () => { const x = p.x + (p.vx || 0) * .25, y = p.y + (p.vy || 0) * .25; this.danger({ x, y, r: 62, t: .68, dmg: this.dg(m, 22), k: 'patte', libre: 1, m: m.id }); if (i === 2) this.toiles.push({ id: this.nid++, x, y, r: 66, t: 6 }); }); m.att = { f: null }; };
    const petits = () => { m.s = 'prep'; m.t = m.t0 = .6; this.fx('rage', m.x, m.y); m.att = { f: () => { for (let i = 0; i < 1 + this.nb; i++) { const a = this.hz.n() * TAU; this.creer('sangsue', m.x + Math.cos(a) * 80, m.y + Math.sin(a) * 80, { chasse: 1, cd: 1 }); } } }; };
    this.boss(m, dt, o, [morsures, spirale, venin, morsures, petits]);
  },
  ia_roi(m, dt, o) {
    const plus = this.suite(m);
    const herses = () => { const a = Math.round(o.A / (Math.PI / 2)) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), n = m.rage ? 3 : 2; m.s = 'prep'; m.t = m.t0 = .9 + n * .62; for (let k = 0; k < n; k++) plus(.02 + k * .62, () => { for (let i = -5; i <= 5; i++) if ((i & 1) === (k & 1)) this.danger({ f: 'r', x: m.x - c * 420 - s * i * 62, y: m.y - s * 420 + c * i * 62, a, l: 840, w: 56, t: .8, d: .18, dmg: this.dg(m, 27), k: 'choc', libre: 1, m: m.id }); }); m.att = { f: null }; };
    const os = () => { m.s = 'prep'; m.t = m.t0 = .5; m.a = o.A; m.att = { f: () => { const n = m.rage ? 11 : 8; for (let i = 0; i < n; i++) { const a = m.a + (i - (n - 1) / 2) * .19; this.tir({ x: m.x + Math.cos(a) * 30, y: m.y + Math.sin(a) * 30, vx: Math.cos(a) * 310, vy: Math.sin(a) * 310, r: 9, dmg: this.dg(m, 16), vie: 3, reb: 1 }); } this.fx('crache', m.x, m.y); } }; };
    const lever = () => { m.s = 'prep'; m.t = m.t0 = .7; this.fx('rage', m.x, m.y); m.att = { f: () => { for (let i = 0; i < 1 + this.nb; i++) { const a = this.hz.n() * TAU, x = m.x + Math.cos(a) * 110, y = m.y + Math.sin(a) * 110; this.fx('terre', x, y); this.creer('rampant', x, y, { chasse: 1, cd: 1 }); } } }; };
    const onde = () => { m.s = 'prep'; m.t = m.t0 = .75; const R = [[0, 125], [110, 220], [205, 320]]; for (let i = 0; i < (m.rage ? 3 : 2); i++) this.danger({ x: m.x, y: m.y, r0: R[i][0], r: R[i][1], t: .72 + i * .45, dmg: this.dg(m, 28), k: 'choc', m: m.id }); m.att = { f: null }; };
    this.boss(m, dt, o, [herses, os, onde, herses, lever, os]);
  },
  ia_soleil(m, dt, o) {
    const L = this.L, plus = this.suite(m);
    const couronne = () => { m.s = 'prep'; const n = m.rage ? 2 : 1; m.t = m.t0 = 2 * n; for (let k = 0; k < n; k++) { plus(.02 + k * 2, () => this.danger({ x: m.x, y: m.y, r0: 128, r: 520, t: .95, dmg: this.dg(m, 28), k: 'explo', m: m.id })); plus(.75 + k * 2, () => this.danger({ x: m.x, y: m.y, r: 150, t: 1, dmg: this.dg(m, 30), k: 'explo', m: m.id })); } m.att = { f: null }; };
    const pluie = () => { m.s = 'prep'; m.t = m.t0 = 1.6; for (const p of this.vivants()) for (let i = 0; i < (m.rage ? 8 : 6); i++) plus(.05 + i * .2, () => { const a = this.hz.n() * TAU, d = i % 3 ? this.hz.entre(50, 150) : 0; this.danger({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 58, t: .78, dmg: this.dg(m, 22), k: 'explo', libre: 1, m: m.id }); }); m.att = { f: null }; };
    const rayons = () => { const n = m.rage ? 18 : 13, br = m.rage ? 4 : 3, s = this.hz.chance(.5) ? 1 : -1, a0 = o.A + .5 * s; m.s = 'prep'; m.t = m.t0 = .5 + n * .15; for (let i = 0; i < n; i++) plus(.05 + i * .15, () => { for (let q = 0; q < br; q++) { const a = a0 + i * .15 * s + q * TAU / br, r = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 560); this.danger({ f: 'r', x: m.x, y: m.y, a, l: r.d, w: 30, t: .5, d: .12, dmg: this.dg(m, 23), k: 'rayon', libre: 1, m: m.id }); } }); m.att = { f: null }; };
    this.boss(m, dt, o, [couronne, pluie, rayons, couronne, pluie]);
  },
  ia_neant(m, dt, o) {
    const plus = this.suite(m);
    const damier = () => { const n = m.rage ? 3 : 2, T = 104, X = m.x, Y = m.y; m.s = 'prep'; m.t = m.t0 = .9 + n * .72; for (let k = 0; k < n; k++) plus(.02 + k * .72, () => { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if ((i + j + k & 1) === 0) this.danger({ f: 'r', x: X + i * T - T / 2 + 3, y: Y + j * T, a: 0, l: T - 6, w: T - 6, t: .85, d: .18, dmg: this.dg(m, 27), k: 'ombre', libre: 1, m: m.id }); }); m.att = { f: null }; };
    const traque = () => { m.s = 'prep'; m.t = m.t0 = 1.4; for (const p of this.vivants()) for (let i = 0; i < 5; i++) plus(.05 + i * .25, () => { if (!p.tombe) this.danger({ x: p.x, y: p.y, r: 60, t: .62, dmg: this.dg(m, 23), k: 'ombre', libre: 1, m: m.id }); }); m.att = { f: () => this.saute(m, o.c) }; };
    const orbes = () => { m.s = 'prep'; m.t = m.t0 = .55; m.att = { f: () => { const n = m.rage ? 18 : 13; for (let i = 0; i < n; i++) { const a = o.A + (i + .5) * TAU / n; this.tir({ x: m.x, y: m.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, r: 11, dmg: this.dg(m, 17), vie: 4, k: 'orbe', suit: .35 }); } this.fx('crache', m.x, m.y); } }; };
    this.boss(m, dt, o, [damier, orbes, traque, damier, orbes]);
  },
});
