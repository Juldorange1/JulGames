/* Infini, version 52 : quinze maîtres, dix sceaux, huit pièges, neuf étages spéciaux, trois salles et quatre reliques de plus.
   Chaque chose a son étage (DES). On ne découvre qu'une nouveauté par étage, toujours dans l'ordre. */
'use strict';
const BOSS_ABY = ['sphinx', 'forgeron', 'chauve', 'croco', 'meduse', 'geode', 'faucheuse', 'guepe', 'chene', 'crabroi', 'phenix', 'fenrir', 'samourai', 'scolo', 'grandoeil']; BOSS_INF.push(...BOSS_ABY);
Object.assign(MONSTRES, {
  sphinx: { nom: 'Le Sphinx', boss: 1, r: 42, pv: 1250, v: 96, dmg: 29, pts: 400, c: '#7ad0f0', prof: 99, desc: 'Il remplit la salle de rayons et n’ouvre qu’un seul passage.', parade: 'Cherche le quartier resté sombre, et cours-y.' },
  forgeron: { nom: 'Le Forgeron', boss: 1, r: 46, pv: 1500, v: 78, dmg: 33, pts: 400, c: '#ff9a4a', prof: 99, desc: 'Son marteau fend le sol, et la braise en jaillit.', parade: 'Mets-toi sur le côté : la fissure part toujours devant lui.' },
  chauve: { nom: 'La Reine des nuits', boss: 1, r: 40, pv: 1150, v: 130, dmg: 27, pts: 400, c: '#b08aff', prof: 99, desc: 'Ses cris s’élargissent en anneaux, puis elle fond sur toi.', parade: 'Traverse l’anneau vers elle, jamais en reculant.' },
  croco: { nom: 'Le Saurien', boss: 1, r: 45, pv: 1450, v: 84, dmg: 33, pts: 400, c: '#8ac070', prof: 99, desc: 'Il plonge sous le sol, mord, et balaie derrière lui.', parade: 'Après sa morsure, frappe son flanc, jamais sa queue.' },
  meduse: { nom: 'La Méduse', boss: 1, r: 42, pv: 1200, v: 88, dmg: 26, pts: 400, c: '#8ad8ff', prof: 99, desc: 'Ses filaments tournent, et l’orage court autour d’elle.', parade: 'Tourne dans le même sens que ses filaments.' },
  geode: { nom: 'La Géode', boss: 1, r: 47, pv: 1600, v: 64, dmg: 31, pts: 400, c: '#e0a0ff', prof: 99, desc: 'Des cristaux poussent en étoile, et ses éclats rebondissent.', parade: 'Place-toi entre deux branches : la seconde étoile remplit les trous.' },
  faucheuse: { nom: 'La Faucheuse', boss: 1, r: 40, pv: 1150, v: 112, dmg: 32, pts: 400, c: '#7affc0', prof: 99, desc: 'Elle disparaît, revient près de toi et fauche un demi-cercle.', parade: 'Passe dans son dos : la faux n’y va jamais.' },
  guepe: { nom: 'La Guêpe royale', boss: 1, r: 38, pv: 1050, v: 138, dmg: 27, pts: 400, c: '#ffc83a', prof: 99, desc: 'Trois piqués de suite, puis une volée de dards.', parade: 'Après le troisième piqué, elle reprend son souffle.' },
  chene: { nom: 'Le Vieux Chêne', boss: 1, r: 48, pv: 1650, v: 58, dmg: 30, pts: 400, c: '#c08a4a', prof: 99, desc: 'Ses racines t’encerclent et ne laissent qu’une ouverture.', parade: 'Trouve le trou dans l’anneau avant qu’il se referme.' },
  crabroi: { nom: 'Le Crabe-roi', boss: 1, r: 45, pv: 1500, v: 92, dmg: 31, pts: 400, c: '#ff7a5a', prof: 99, desc: 'Il court de côté et claque ses deux pinces.', parade: 'Reste juste devant lui, entre les pinces.' },
  phenix: { nom: 'Le Phénix', boss: 1, r: 42, pv: 1000, v: 124, dmg: 29, pts: 400, c: '#ffb04a', prof: 99, desc: 'Presque vaincu, il redevient braise et renaît une fois.', parade: 'Éloigne-toi quand il renaît : tout explose autour.' },
  fenrir: { nom: 'Fenrir', boss: 1, r: 44, pv: 1350, v: 136, dmg: 32, pts: 400, c: '#9ae8ff', prof: 99, desc: 'Il bondit trois fois, puis souffle l’hiver devant lui.', parade: 'Après ses bonds, contourne-le : son souffle part tout droit.' },
  samourai: { nom: 'Le Samouraï', boss: 1, r: 38, pv: 1150, v: 108, dmg: 34, pts: 400, c: '#ff6a5a', prof: 99, desc: 'Il dégaine et traverse la salle d’un seul trait.', parade: 'Sa ligne se fige juste avant le coup : bouge à ce moment.' },
  scolo: { nom: 'La Scolopendre', boss: 1, r: 43, pv: 1400, v: 118, dmg: 29, pts: 400, c: '#d06a4a', prof: 99, desc: 'Elle s’enfonce, ressort sous tes pieds et crache son venin.', parade: 'Ne t’arrête jamais pendant qu’elle est sous terre.' },
  grandoeil: { nom: 'Le Grand Œil', boss: 1, r: 46, pv: 1350, v: 70, dmg: 30, pts: 400, c: '#ffd84f', prof: 99, desc: 'Ses regards quadrillent la salle, case après case.', parade: 'Le second quadrillage passe là où le premier n’était pas.' },
});
/* étage à partir duquel chaque chose existe ; les maîtres ne viennent que tous les cinq étages */
const DES = {
  mo: { mammouth: 10, mante: 15, tortue: 20, roc: 30, gorgone: 40, sphinx: 50, forgeron: 60, chauve: 75, croco: 90, meduse: 105, geode: 120, faucheuse: 140, guepe: 160, chene: 185, crabroi: 210, phenix: 240, fenrir: 280, samourai: 320, scolo: 400, grandoeil: 500 },
  sc: { 3: 6, 4: 8, 5: 11, 6: 14, 7: 21, 8: 32, 11: 46, 14: 61, 9: 82, 15: 101, 12: 131, 10: 171, 16: 226, 13: 480 },
  pieges: { pendule: 7, etau: 9, comete: 12, arc: 16, touches: 24, herse: 36, pilon: 51, toupie: 72, croisee: 96, chapelet: 126, muraille: 181, marteau: 520 },
  alter: { constel: 4, errant: 9, orage: 13, verglas: 17, ames: 22, soif: 28, rancune: 41, surcharge: 56, prime: 66, heures: 77, scission: 111, coriaces: 151, filon: 211, vent: 560 },
  sal: { coffre: 1, autel: 2, stele: 3, fontaine: 19, pacte: 31, enclume: 52 },
};
Object.assign(SCEAUX, {
  7: { nom: 'Sceau lunaire', c: '#dfe8ff', n: 9, R: 84, act: 'Reste dans le petit cercle qui tourne', ici: 'Reste là : il faudra ensuite suivre une petite lune', desc: 'Une petite lune tourne autour. Il se remplit quand tu es dedans.', parade: 'Marche avec elle au lieu de l’attendre.' },
  8: { nom: 'Sceau de sang', c: '#ff5a8a', n: 3, R: 110, act: 'Il prend ta vie pour se remplir', ici: 'Reste là : il prendra un peu de ta vie', desc: 'Il se remplit vite, mais il boit ta vie. Il ne peut pas te tuer.', parade: 'Nettoie d’abord la salle, puis donne-lui ta vie.' },
  9: { nom: 'Sceau du vent', c: '#8affc0', n: 7, R: 170, act: 'Tourne autour, toujours dans le même sens', ici: 'Reste là : il faudra ensuite tourner autour', desc: 'Fais trois tours autour de lui, dans le même sens.', parade: 'Change de sens et tu perds ce que tu as fait.' },
  10: { nom: 'Sceau craintif', c: '#c8c0b0', n: 4, R: 130, act: 'Aucun monstre ne doit approcher', ici: 'Reste là : il a peur des monstres', desc: 'Il ne se remplit que si aucun monstre n’est près de lui.', parade: 'Va à leur rencontre, puis reviens.' },
  11: { nom: 'Sceau jumeau', c: '#ffb0f0', n: 5, ici: 'Reste là : il a deux places', act: 'Cours vers son autre place', desc: 'Il saute entre deux places. Touche-le six fois, sans traîner.', parade: 'Attendre trop longtemps lui rend une touche.' },
  12: { nom: 'Sceau d’orage', c: '#ffe24a', n: 6, R: 150, act: 'Reste dans le cercle, esquive la foudre', ici: 'Reste là : la foudre va tomber dans le cercle', desc: 'La foudre tombe dans son cercle tant que tu y restes.', parade: 'De petits pas suffisent : ne sors pas du cercle.' },
  13: { nom: 'Sceau du silence', c: '#a0b0ff', n: 10, R: 140, act: 'Reste dans le cercle sans frapper', ici: 'Reste là : il ne faudra plus frapper', desc: 'Il ne se remplit que si personne ne frappe.', parade: 'Esquive les monstres : tu les tueras après.' },
  14: { nom: 'Sceau brisé', c: '#ffc07a', n: 5, act: 'Ramasse tous ses éclats à temps', ici: 'Reste là : ses éclats vont s’envoler', desc: 'Ses éclats volent autour. Ramasse-les tous avant qu’ils s’éteignent.', parade: 'Regarde la carte avant de partir : choisis ton chemin.' },
  15: { nom: 'Sceau assiégé', c: '#ff8a5a', n: 4, act: 'Repousse les trois assauts', ici: 'Reste là : trois assauts vont venir', desc: 'Trois assauts, de plus en plus forts. Le dernier a un chef.', parade: 'Garde ton sort pour le troisième.' },
  16: { nom: 'Sceau-phare', c: '#ffd0a0', n: 12, R: 150, act: 'Reste dans le cercle, fuis le rayon', ici: 'Reste là : un rayon va balayer le cercle', desc: 'Un rayon tourne dans son cercle. Il faut y rester quand même.', parade: 'Tourne devant le rayon, ou traverse-le en esquivant.' },
});
SCEAUX.length = 17;
/* où il faut être pour remplir un sceau en marche */
const luneS = (o, T) => { const a = T * .95 + (o.x + o.y) % 6; return { x: o.x + Math.cos(a) * 46, y: o.y + Math.sin(a) * 46, r: 36 }; };

/* où un robot doit se tenir pour lui */
const placeS = (M, o, p) => {
  if (o.ty === 7) { const q = luneS(o, M.T + .15); return { x: q.x, y: q.y, r: 14 }; }
  if (o.ty === 9) { const a = Math.atan2(p.y - o.y, p.x - o.x) + .75; return { x: o.x + Math.cos(a) * 58, y: o.y + Math.sin(a) * 58, r: 4 }; }
  if (o.ty === 14) { const e = (o.et || []).filter(e => !e[2]).sort((a, b) => dist(a[0], a[1], p.x, p.y) - dist(b[0], b[1], p.x, p.y))[0]; if (e) return { x: e[0], y: e[1], r: 20 }; }
  return { x: o.x, y: o.y, r: { 8: 80, 10: 90, 12: 115, 13: 100, 15: 150, 16: 115 }[o.ty] || 30 };
};
Object.assign(Monde.prototype, {
  /* ───── coups communs aux nouveaux maîtres ───── */
  /* vol en ligne droite : la bande au sol montre tout le trajet */
  file9(m, o, { n = 1, T = .8, v = 1150, w = 100, d = 29, max = 860, fige = 0, k = 'choc', repos = .9, apres } = {}) {
    const A = Math.atan2(o.c.y - m.y, o.c.x - m.x), r = this.L.rayon(m.x, m.y, Math.cos(A), Math.sin(A), max), l = Math.max(60, r.d - m.r - 8), t = m.rage ? T * .78 : T;
    this.pose(m, t, () => { m.s = 'saut'; const D = Math.max(.12, l / v), x0 = m.x, y0 = m.y; m.t = m.t0 = D; m.a = A; m.att = { p: () => { const f = borne(1 - m.t / D, 0, 1); m.x = x0 + Math.cos(A) * l * f; m.y = y0 + Math.sin(A) * l * f; }, f: () => { if (n > 1) this.file9(m, o, { n: n - 1, T, v, w, d, max, fige, k, repos, apres }); else if (apres) apres(); else m.eto = repos; } }; }, 1); m.a = A;
    this.danger({ f: 'r', x: m.x, y: m.y, a: A, l: l + m.r, w, t, d: .28, dmg: this.dg(m, d), k, fixe: 1, m: m.id });
  },
  /* bond sur la proie : le cercle montre où il retombe */
  bond9(m, o, { n = 1, T = .78, r = 112, d = 30, k = 'choc', apres } = {}) {
    const c = m.cib || o.c, q = { x: c.x + (c.vx || 0) * .25, y: c.y + (c.vy || 0) * .25 }, t = m.rage ? T * .8 : T, x0 = m.x, y0 = m.y; this.L.pousse(q, m.r); if (!this.L.vue(m.x, m.y, q.x, q.y)) { m.cd = .3; return; }
    this.danger({ x: q.x, y: q.y, r, t, fixe: 1, dmg: this.dg(m, d), k, m: m.id }); m.s = 'saut'; m.t = m.t0 = t; m.a = Math.atan2(q.y - y0, q.x - x0); m.att = { p: () => { const f = borne(1 - m.t / t, 0, 1); m.x = x0 + (q.x - x0) * f; m.y = y0 + (q.y - y0) * f; }, f: () => { if (n > 1) this.bond9(m, o, { n: n - 1, T, r, d, k, apres }); else if (apres) apres(); } };
  },
  trait9(m, a, l, w, t, d, x = {}) { return this.danger({ f: 'r', x: m.x, y: m.y, a, l, w, t, dmg: this.dg(m, d), k: 'choc', m: m.id, ...x }); },
  /* volée de tirs devant lui */
  volee9(m, a, n, ec, v, r, d, x = {}) { for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * ec; this.tir({ x: m.x + Math.cos(b) * m.r * .85, y: m.y + Math.sin(b) * m.r * .85, vx: Math.cos(b) * v, vy: Math.sin(b) * v, r, dmg: this.dg(m, d), vie: 3, k: 'orbe', ...x }); } this.fx('crache', m.x, m.y); },

  ia_sphinx(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    /* toute la salle sauf un quartier ; puis un autre quartier */
    const enigme = () => { const n = m.rage ? 3 : 2, N = 10; this.pose(m, .5 + n * 1.25); this.fx('rage', m.x, m.y); let g = this.hz.ent(0, N - 1); for (let k = 0; k < n; k++) { const s = g; g = (g + this.hz.choix([2, 3, N - 3, N - 2])) % N; plus(.05 + k * 1.25, () => { for (let i = 0; i < N; i++) if (i !== s && i !== (s + 1) % N) { const a = i * TAU / N, r = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 560); this.trait9(m, a, r.d, 82, 1.15, 27, { k: 'rayon', d: .22, libre: 1, fixe: 1 }); } }); } };
    const griffes = () => { const n = m.rage ? 4 : 3; this.pose(m, .5 + n * .32); for (let i = 0; i < n; i++) plus(.03 + i * .32, () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x) + (i % 2 ? .38 : -.38); m.a = a; this.trait9(m, a, 240, 96, .6, 28); }); };
    const sable = () => { const n = m.rage ? 4 : 3; this.pose(m, .5 + n * .3); for (let k = 0; k < n; k++) plus(.4 + k * .3, () => { m.a = o.A; this.volee9(m, Math.atan2(o.c.y - m.y, o.c.x - m.x) + (k % 2 ? .12 : 0), 7, .24, 270, 11, 16); }); };
    this.boss(m, dt, o, [griffes, enigme, () => this.bond9(m, o, { n: m.rage ? 2 : 1 }), sable, enigme]);
  },
  ia_forgeron(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    const marteau = n => () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x), T = m.rage ? .72 : .9, X = m.x + Math.cos(a) * 92, Y = m.y + Math.sin(a) * 92; m.a = a; this.danger({ x: X, y: Y, r: 92, t: T, dmg: this.dg(m, 34), k: 'choc', m: m.id }); const R = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 620); for (let i = 0; i < 6; i++) { const u = 190 + i * 72; if (u < R.d) this.danger({ x: m.x + Math.cos(a) * u, y: m.y + Math.sin(a) * u, r: 44, t: T + .12 + i * .1, d: .25, dmg: this.dg(m, 26), k: 'feu', brule: 1, m: m.id }); } this.pose(m, T, () => { this.fx('choc', X, Y); this.gerbe(m, m.rage ? 9 : 6, 200, 11, 14, { k: 'braise' }); if (n > 1) marteau(n - 1)(); }); };
    const forge = () => { const n = m.rage ? 7 : 5; this.pose(m, .5 + n * .24); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.03 + i * .24, () => { const a = this.hz.n() * TAU, d = i % 2 ? this.hz.entre(60, 120) : 0; this.danger({ x: p.x + (p.vx || 0) * .3 + Math.cos(a) * d, y: p.y + (p.vy || 0) * .3 + Math.sin(a) * d, r: 58, t: .85, d: .25, dmg: this.dg(m, 23), k: 'feu', brule: 1, libre: 1, m: m.id }); }); };
    const souffle = () => { const n = 5; this.pose(m, .8 + n * .14); const A = o.A, s = this.hz.chance(.5) ? 1 : -1; for (let i = 0; i < n; i++) this.trait9(m, A + s * (i - 2) * .3, 300, 84, .75 + i * .14, 25, { k: 'feu', d: .25, brule: 1 }); };
    this.boss(m, dt, o, [marteau(1), forge, marteau(2), souffle, () => this.file9(m, o, { T: .9, v: 800, w: 100, d: 30 })]);
  },
  ia_chauve(m, dt, o) {
    const plus = this.suite(m);
    const cri = () => { const n = m.rage ? 5 : 4; this.pose(m, .7 + n * .3); this.fx('rage', m.x, m.y); for (let i = 0; i < n; i++) this.danger({ x: m.x, y: m.y, r0: i * 88, r: 74 + i * 88, t: .7 + i * .3, dmg: this.dg(m, 25), k: 'choc', libre: 1, m: m.id }); };
    const ailes = () => this.pose(m, .55, () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x); m.a = a; for (const s of [-1, 1]) this.volee9(m, a + s * .75, m.rage ? 6 : 5, .16, 300, 10, 16); plus(.35, () => this.volee9(m, Math.atan2(o.c.y - m.y, o.c.x - m.x), 5, .17, 330, 10, 16)); });
    const essaim = () => this.pose(m, .6, () => { for (let i = 0; i < 3 + this.nb; i++) { const a = i * TAU / (3 + this.nb); this.creer('nuee', m.x + Math.cos(a) * 70, m.y + Math.sin(a) * 70, { chasse: 1, cd: .8 }); } });
    this.boss(m, dt, o, [() => this.file9(m, o, { n: 2, w: 96 }), cri, ailes, () => this.file9(m, o, { n: m.rage ? 4 : 3, T: .7, w: 96 }), cri, essaim]);
  },
  ia_croco(m, dt, o) {
    const plus = this.suite(m);
    const mord = n => () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x), T = m.rage ? .55 : .72; m.a = a; this.pose(m, T + .06, () => { if (n > 1) mord(n - 1)(); else { m.eto = .5; } }); this.trait9(m, a, 270, 104, T, 34); };
    /* la queue balaie tout l'arrière */
    const queue = () => { const s = this.hz.chance(.5) ? 1 : -1, n = 7, A = o.A + Math.PI; this.pose(m, .6 + n * .1); m.a = o.A; for (let i = 0; i < n; i++) this.trait9(m, A + s * (i - 3) * .42, 260, 84, .6 + i * .1, 28); };
    const roule = () => this.file9(m, o, { n: m.rage ? 3 : 2, T: .75, v: 820, w: 104, d: 31 });
    const vase = () => { this.pose(m, 1); for (const p of this.vivants()) for (let i = 0; i < 3; i++) plus(.05 + i * .26, () => { const x = p.x + (p.vx || 0) * .28, y = p.y + (p.vy || 0) * .28; this.danger({ x, y, r: 62, t: .75, dmg: this.dg(m, 21), k: 'patte', libre: 1, m: m.id }); this.toiles.push({ id: this.nid++, x, y, r: 66, t: 6 }); }); };
    this.boss(m, dt, o, [mord(2), queue, () => this.dessous(m, o, 104), vase, roule, mord(m.rage ? 3 : 2), () => this.dessous(m, o, 104, () => { if (m.rage) this.gerbe(m, 10, 220, 12, 16, { k: 'rocher' }); })]);
  },
  ia_meduse(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    const filaments = () => { const s = this.hz.chance(.5) ? 1 : -1, n = m.rage ? 15 : 11, B = m.rage ? 4 : 3, a0 = o.A + Math.PI / B; this.pose(m, .8 + n * .15); for (let i = 0; i < n; i++) plus(.03 + i * .15, () => { for (let b = 0; b < B; b++) { const a = a0 + s * i * .15 + b * TAU / B, r = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 430); this.trait9(m, a, r.d, 46, .75, 23, { k: 'rayon', d: .15, libre: 1 }); } }); };
    const decharge = () => { const n = m.rage ? 6 : 4; this.pose(m, .5 + n * .3); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.02 + i * .3, () => this.danger({ x: p.x + (p.vx || 0) * .35, y: p.y + (p.vy || 0) * .35, r: 60, t: .74, d: .2, dmg: this.dg(m, 24), k: 'explo', libre: 1, m: m.id })); };
    const bulles = () => this.pose(m, .7, () => this.gerbe(m, m.rage ? 9 : 6, 130, 15, 18, { vie: 5, suit: .55 }));
    const onde = () => { this.pose(m, 1.5); for (const [r0, r, t] of m.rage ? [[0, 130, .7], [130, 250, 1.05], [250, 370, 1.4], [0, 130, 1.75]] : [[0, 140, .8], [140, 290, 1.25]]) this.danger({ x: m.x, y: m.y, r0, r, t, d: .2, dmg: this.dg(m, 27), k: 'explo', libre: 1, m: m.id }); };
    this.boss(m, dt, o, [bulles, filaments, onde, decharge, bulles, onde]);
  },
  ia_geode(m, dt, o) {
    const plus = this.suite(m);
    const etoile = () => { const n = 7, k = m.rage ? 3 : 2; this.pose(m, .4 + k * 1); for (let e = 0; e < k; e++) plus(.03 + e * .95, () => { const a0 = o.A + (e % 2) * Math.PI / n; for (let b = 0; b < n; b++) for (let i = 0; i < 5; i++) { const a = a0 + b * TAU / n, u = 74 + i * 66; this.danger({ x: m.x + Math.cos(a) * u, y: m.y + Math.sin(a) * u, r: 30 + i * 5, t: .72 + i * .07, d: .22, dmg: this.dg(m, 27), k: 'glace', m: m.id }); } }); };
    const eclats = () => { const n = m.rage ? 3 : 2; this.pose(m, .5 + n * .4); for (let k = 0; k < n; k++) plus(.45 + k * .4, () => this.gerbe(m, 9, 250, 11, 16, { vie: 3.6, reb: 2 })); };
    const poings = n => () => { const c = o.c, a = Math.atan2(c.y - m.y, c.x - m.x), T = m.rage ? .6 : .78; m.a = a; for (const s of [-.42, .42]) this.danger({ x: m.x + Math.cos(a + s) * 118, y: m.y + Math.sin(a + s) * 118, r: 74, t: T, dmg: this.dg(m, 32), k: 'choc', m: m.id }); this.pose(m, T + .05, () => { this.fx('choc', m.x + Math.cos(a) * 110, m.y + Math.sin(a) * 110); if (n > 1) poings(n - 1)(); }); };
    const prison = () => { this.pose(m, 1.3); for (const p of this.vivants()) { const x = p.x, y = p.y; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; this.danger({ x: x + Math.cos(a) * 104, y: y + Math.sin(a) * 104, r: 42, t: .6, d: .5, dmg: this.dg(m, 22), k: 'glace', libre: 1, m: m.id }); } this.danger({ x, y, r: 64, t: 1.25, d: .2, dmg: this.dg(m, 30), k: 'glace', libre: 1, m: m.id }); } };
    this.boss(m, dt, o, [poings(2), etoile, eclats, () => this.bond9(m, o, { T: .95, r: 124, d: 33 }), prison, etoile]);
  },
  ia_faucheuse(m, dt, o) {
    const plus = this.suite(m);
    const fauche = (n, v) => () => { if (v) this.saute(m, o.c); const a = Math.atan2(o.c.y - m.y, o.c.x - m.x), T = m.rage ? .62 : .8, s = this.hz.chance(.5) ? 1 : -1; m.a = a; for (let i = 0; i < 7; i++) this.trait9(m, a + s * (i - 3) * .5, 280, 92, T + i * .035, 31); this.pose(m, T + .3, () => { if (n > 1) fauche(n - 1, 1)(); else m.eto = .45; }); };
    const ames = () => this.pose(m, .7, () => this.volee9(m, o.A, m.rage ? 6 : 4, .5, 190, 13, 18, { vie: 4.4, suit: 1.2 }));
    const tombes = () => { const n = m.rage ? 7 : 5; this.pose(m, .5 + n * .2); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.03 + i * .2, () => this.danger({ x: p.x + (p.vx || 0) * .4, y: p.y + (p.vy || 0) * .4, r: 52, t: .62, dmg: this.dg(m, 23), k: 'ombre', libre: 1, m: m.id })); };
    const moisson = () => { this.pose(m, 1.6); const s = this.hz.chance(.5) ? 1 : -1, n = 12; for (let i = 0; i < n; i++) this.trait9(m, o.A + Math.PI + s * i * TAU / n, 330, 96, .7 + i * .075, 30, { k: 'choc' }); };
    this.boss(m, dt, o, [fauche(1, 0), ames, fauche(2, 1), tombes, moisson, fauche(m.rage ? 3 : 2, 1)]);
  },
  ia_guepe(m, dt, o) {
    const plus = this.suite(m);
    const dards = () => { const n = m.rage ? 4 : 3; this.pose(m, .5 + n * .22); for (let k = 0; k < n; k++) plus(.42 + k * .22, () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x); m.a = a; this.volee9(m, a, 3 + k * 2, .13, 390, 9, 15); }); };
    /* elle plante son dard dans le sol : deux lignes croisées */
    const croise = () => { const n = m.rage ? 4 : 3; this.pose(m, .5 + n * .4); for (let i = 0; i < n; i++) plus(.03 + i * .4, () => { for (const p of this.vivants()) { const a = i * .8 + .4, x = p.x + (p.vx || 0) * .25, y = p.y + (p.vy || 0) * .25; for (const b of [a, a + Math.PI / 2]) this.danger({ f: 'r', x: x - Math.cos(b) * 190, y: y - Math.sin(b) * 190, a: b, l: 380, w: 40, t: .68, d: .15, dmg: this.dg(m, 24), k: 'choc', libre: 1, m: m.id }); } }); };
    const miel = () => { this.pose(m, .8); for (const p of this.vivants()) for (let i = 0; i < 3; i++) this.toiles.push({ id: this.nid++, x: p.x + this.hz.entre(-110, 110) * Math.min(1, i), y: p.y + this.hz.entre(-110, 110) * Math.min(1, i), r: 70, t: 7 }); this.fx('toile', o.c.x, o.c.y); };
    const pique = () => this.file9(m, o, { n: m.rage ? 4 : 3, T: .6, v: 1400, w: 84, d: 27, repos: 1.3 });
    this.boss(m, dt, o, [pique, dards, croise, pique, miel, dards]);
  },
  ia_chene(m, dt, o) {
    const plus = this.suite(m);
    /* un anneau de racines avec un trou, qui se resserre */
    const cercle = () => { const n = 12, K = m.rage ? 3 : 2; this.pose(m, .6 + K * .75); for (const p of this.vivants()) { const x = p.x, y = p.y; let g = this.hz.ent(0, n - 1); for (let k = 0; k < K; k++) { const G = g, R = 168 - k * 50; g = (g + this.hz.choix([3, 4, 8, 9])) % n; plus(.03 + k * .75, () => { for (let i = 0; i < n; i++) if (i !== G && i !== (G + 1) % n) { const a = i * TAU / n; this.danger({ x: x + Math.cos(a) * R, y: y + Math.sin(a) * R, r: R * .3, t: .72, d: .35, dmg: this.dg(m, 23), k: 'tentacule', libre: 1, m: m.id }); } }); } plus(.1 + K * .75, () => this.danger({ x, y, r: 66, t: .7, d: .25, dmg: this.dg(m, 28), k: 'tentacule', libre: 1, m: m.id })); } };
    const bras = n => () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x), T = m.rage ? .66 : .86; m.a = a; for (const s of [-.3, .3]) this.trait9(m, a + s, 310, 88, T + (s > 0 ? .22 : 0), 31); this.pose(m, T + .28, () => { this.fx('choc', m.x + Math.cos(a) * 180, m.y + Math.sin(a) * 180); if (n > 1) bras(n - 1)(); }); };
    const feuilles = () => { const n = m.rage ? 16 : 11; this.pose(m, .5 + n * .1); const a0 = o.A; for (let i = 0; i < n; i++) plus(.4 + i * .1, () => { for (const s of [0, TAU / 3, TAU * 2 / 3]) { const a = a0 + i * .29 + s; this.tir({ x: m.x + Math.cos(a) * 40, y: m.y + Math.sin(a) * 40, vx: Math.cos(a) * 225, vy: Math.sin(a) * 225, r: 10, dmg: this.dg(m, 15), vie: 3.4 }); } }); };
    const pousse = () => { this.pose(m, 1.3); for (const p of this.vivants()) { const a = Math.atan2(p.y - m.y, p.x - m.x), L9 = this.L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 640).d; for (const e of m.rage ? [-.34, 0, .34] : [0]) for (let i = 0; i < 8; i++) if (90 + i * 68 < L9) this.danger({ x: m.x + Math.cos(a + e) * (90 + i * 68), y: m.y + Math.sin(a + e) * (90 + i * 68), r: 42, t: .55 + i * .09, d: .25, dmg: this.dg(m, 25), k: 'tentacule', m: m.id }); } };
    this.boss(m, dt, o, [bras(1), cercle, feuilles, pousse, bras(2), cercle]);
  },
  ia_crabroi(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    /* il ne court que de côté, en restant face à sa proie */
    const cote = n => () => { const s = this.hz.chance(.5) ? 1 : -1, F = Math.atan2(o.c.y - m.y, o.c.x - m.x); let a = F + s * 1.35, l = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 520).d - m.r - 10; if (l < 90) { a = F - s * 1.35; l = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 520).d - m.r - 10; } if (l < 60) { m.cd = .1; return; } l = Math.min(l, 330); const T = m.rage ? .45 : .6; this.danger({ f: 'r', x: m.x, y: m.y, a, l: l + m.r, w: 104, t: T, d: .3, dmg: this.dg(m, 28), k: 'choc', fixe: 1, m: m.id }); this.pose(m, T, () => { const D = l / 780, x0 = m.x, y0 = m.y; m.s = 'saut'; m.t = m.t0 = D; m.att = { p: () => { const f = borne(1 - m.t / D, 0, 1); m.x = x0 + Math.cos(a) * l * f; m.y = y0 + Math.sin(a) * l * f; }, f: () => { if (n > 1) cote(n - 1)(); else pinces(1)(); } }; }); };
    /* deux pinces : rien ne frappe juste devant lui */
    const pinces = n => () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x), T = m.rage ? .58 : .75; m.a = a; for (const s of [-.5, .5]) this.trait9(m, a + s, 290, 96, T, 31); this.pose(m, T + .05, () => { const b = Math.atan2(o.c.y - m.y, o.c.x - m.x); m.a = b; this.trait9(m, b, 250, 96, .5, 31); this.pose(m, .55, () => { if (n > 1) pinces(n - 1)(); }); }); };
    const bulles = () => { const n = m.rage ? 3 : 2; this.pose(m, .5 + n * .35); for (let k = 0; k < n; k++) plus(.45 + k * .35, () => this.volee9(m, o.A, 8, .34, 165 + k * 30, 14, 16, { vie: 4.5, reb: 1 })); };
    const maree = () => { this.pose(m, 1.35); this.danger({ x: m.x, y: m.y, r0: 150, r: 350, t: .9, dmg: this.dg(m, 28), k: 'choc', m: m.id }); if (m.rage) this.danger({ x: m.x, y: m.y, r: 165, t: 1.4, dmg: this.dg(m, 28), k: 'choc', m: m.id }); };
    this.boss(m, dt, o, [cote(1), bulles, pinces(2), maree, cote(m.rage ? 3 : 2), bulles]);
  },
  ia_phenix(m, dt, o) {
    const plus = this.suite(m);
    /* il renaît une seule fois : pendant qu'il couve, rien ne le blesse */
    if (!m.ren && m.pv < m.pvm * .18) { m.ren = 1; m.abri = 1; m.att = null; m.brul = m.eto = 0; const R = 210; this.fx('rage', m.x, m.y); this.danger({ x: m.x, y: m.y, r: R, t: 2.5, d: .3, dmg: this.dg(m, 38), k: 'feu', brule: 1, fixe: 1, m: m.id }); const p0 = m.pv; this.pose(m, 2.55, () => { m.abri = 0; this.fx('choc', m.x, m.y); this.gerbe(m, 14, 230, 12, 17, { k: 'braise' }); }); m.att.p = () => { m.pv = Math.max(m.pv, p0 + (m.pvm * .5 - p0) * (1 - m.t / m.t0)); }; }
    const sillage = n => () => { const x0 = m.x, y0 = m.y; this.file9(m, o, { T: .78, w: 96, d: 29, apres: () => { const l = dist(x0, y0, m.x, m.y), k = Math.floor(l / 90); for (let i = 0; i < k; i++) this.danger({ x: x0 + (m.x - x0) * (i + .5) / k, y: y0 + (m.y - y0) * (i + .5) / k, r: 52, t: .45, d: 1.2, dmg: this.dg(m, 19), k: 'feu', brule: 1, libre: 1, m: m.id }); if (n > 1) sillage(n - 1)(); else m.eto = .8; } }); };
    const pluie = () => { const n = m.rage ? 8 : 6; this.pose(m, .5 + n * .22); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.03 + i * .22, () => { const a = this.hz.n() * TAU, d = i % 3 ? this.hz.entre(40, 150) : 0; this.danger({ x: p.x + (p.vx || 0) * .3 + Math.cos(a) * d, y: p.y + (p.vy || 0) * .3 + Math.sin(a) * d, r: 56, t: .8, d: .25, dmg: this.dg(m, 22), k: 'feu', brule: 1, libre: 1, m: m.id }); }); };
    const plumes = () => { const n = m.rage ? 3 : 2; this.pose(m, .5 + n * .3); for (let k = 0; k < n; k++) plus(.42 + k * .3, () => { m.a = o.A; this.volee9(m, Math.atan2(o.c.y - m.y, o.c.x - m.x) + (k % 2) * .11, 9, .22, 300, 10, 15, { k: 'braise' }); }); };
    this.boss(m, dt, o, [sillage(1), plumes, pluie, sillage(m.rage ? 3 : 2), plumes]);
  },
  ia_fenrir(m, dt, o) {
    const plus = this.suite(m);
    const souffle = () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x); m.a = a; const T = m.rage ? .7 : .9; this.pose(m, T + .5); for (let i = 0; i < 6; i++) this.danger({ x: m.x + Math.cos(a) * (80 + i * 78), y: m.y + Math.sin(a) * (80 + i * 78), r: 46 + i * 11, t: T + i * .07, d: .3, dmg: this.dg(m, 27), k: 'glace', m: m.id }); };
    const hurle = () => { this.pose(m, 1.1, () => { for (let i = 0; i < 1 + Math.ceil(this.nb / 2); i++) { const a = this.hz.n() * TAU; this.creer('loup', m.x + Math.cos(a) * 90, m.y + Math.sin(a) * 90, { chasse: 1, cd: 1 }); } }); this.fx('rage', m.x, m.y); this.danger({ x: m.x, y: m.y, r: 180, t: 1, dmg: this.dg(m, 28), k: 'glace', m: m.id }); };
    const pics = () => { const n = m.rage ? 5 : 4; this.pose(m, .5 + n * .3); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.03 + i * .3, () => { const x = p.x + (p.vx || 0) * .35, y = p.y + (p.vy || 0) * .35, a = i * .7; for (let k = -2; k <= 2; k++) this.danger({ x: x + Math.cos(a) * k * 62, y: y + Math.sin(a) * k * 62, r: 34, t: .7 + Math.abs(k) * .06, d: .2, dmg: this.dg(m, 23), k: 'glace', libre: 1, m: m.id }); }); };
    const meute = () => this.bond9(m, o, { n: m.rage ? 4 : 3, T: .66, r: 100, d: 30, apres: souffle });
    this.boss(m, dt, o, [meute, pics, () => this.file9(m, o, { n: m.rage ? 3 : 2, T: .68, w: 92, d: 30 }), hurle, souffle, pics]);
  },
  ia_samourai(m, dt, o) {
    const plus = this.suite(m);
    const iai = (n, T) => () => this.file9(m, o, { n, T, v: 2600, w: 70, d: 35, repos: 1.1 });
    const coupe = n => () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x), T = m.rage ? .42 : .55, s = n % 2 ? 1 : -1; m.a = a; for (let i = 0; i < 4; i++) this.trait9(m, a + s * (i - .8) * .38, 236, 74, T + i * .03, 29); this.pose(m, T + .14, () => { m.x += Math.cos(a) * 30; m.y += Math.sin(a) * 30; this.L.pousse(m, m.r); if (n > 1) coupe(n - 1)(); else m.eto = .6; }); };
    const petales = () => { const n = m.rage ? 12 : 9; this.pose(m, .5 + n * .09); for (let i = 0; i < n; i++) plus(.35 + i * .09, () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x) + Math.sin(i * 1.3) * .5; this.tir({ x: m.x + Math.cos(a) * 34, y: m.y + Math.sin(a) * 34, vx: Math.cos(a) * 285, vy: Math.sin(a) * 285, r: 9, dmg: this.dg(m, 15), vie: 3, k: 'orbe' }); }); };
    /* des traits tombent un à un sur la salle, puis tous tranchent ensemble */
    const mille = () => { const n = m.rage ? 9 : 6, T = .5 + n * .13; this.pose(m, T + .5); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.03 + i * .13, () => { const a = this.hz.n() * Math.PI, x = p.x + this.hz.entre(-60, 60), y = p.y + this.hz.entre(-60, 60); this.danger({ f: 'r', x: x - Math.cos(a) * 260, y: y - Math.sin(a) * 260, a, l: 520, w: 34, t: T + .3 - i * .13, d: .14, dmg: this.dg(m, 29), k: 'rayon', libre: 1, fixe: 1, m: m.id }); }); };
    this.boss(m, dt, o, [iai(1, .8), coupe(3), petales, iai(m.rage ? 4 : 3, .7), mille, coupe(m.rage ? 5 : 3)]);
  },
  ia_scolo(m, dt, o) {
    const plus = this.suite(m);
    const venin = () => { const n = m.rage ? 4 : 3; this.pose(m, .6 + n * .25); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.03 + i * .25, () => { const a = this.hz.n() * TAU, d = i ? this.hz.entre(50, 130) : 0, x = p.x + (p.vx || 0) * .3 + Math.cos(a) * d, y = p.y + (p.vy || 0) * .3 + Math.sin(a) * d; this.danger({ x, y, r: 60, t: .75, dmg: this.dg(m, 21), k: 'patte', libre: 1, m: m.id }); this.toiles.push({ id: this.nid++, x, y, r: 64, t: 6 }); }); };
    const crochets = n => () => { const a = Math.atan2(o.c.y - m.y, o.c.x - m.x), T = m.rage ? .5 : .64; m.a = a; this.trait9(m, a, 240, 110, T, 30); this.pose(m, T + .05, () => { if (n > 1) crochets(n - 1)(); }); };
    /* elle ondule : sa course serpente vers sa proie */
    const ondule = () => this.pose(m, m.rage ? .55 : .7, () => { m.s = 'fr'; m.t = m.rage ? 2.6 : 2; m.fr = this.dg(m, 28); m.nf++; let u = 0, nf = 0; m.att = { p: q => { u += q; if (u > nf + .9) { nf += .9; m.nf++; } const c = m.cib || o.c, a = Math.atan2(c.y - m.y, c.x - m.x) + Math.sin(u * 6.5) * .85; m.a += borne(angDiff(m.a, a), -q * 4.5, q * 4.5); const v = 400 * q; m.x += Math.cos(m.a) * v; m.y += Math.sin(m.a) * v; }, f: () => { m.eto = 1.1; } }; }, 1);
    const sort2 = n => () => this.dessous(m, o, 100, () => { this.gerbe(m, m.rage ? 10 : 7, 220, 11, 15, { k: 'crachat' }); if (n > 1) sort2(n - 1)(); });
    this.boss(m, dt, o, [crochets(2), sort2(1), venin, ondule, sort2(m.rage ? 2 : 1), crochets(3)]);
  },
  ia_grandoeil(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    /* quadrillage : les lignes, puis les intervalles */
    const grille = () => { const K = m.rage ? 3 : 2, S = 168; this.pose(m, .6 + K * .95); const X = o.c.x, Y = o.c.y; for (let k = 0; k < K; k++) plus(.03 + k * .95, () => { const e = k % 2 * S / 2; for (let i = -3; i <= 3; i++) { const a = [X + i * S + e, Y - 520], b = [X - 520, Y + i * S + e]; this.danger({ f: 'r', x: a[0], y: a[1], a: Math.PI / 2, l: 1040, w: 62, t: .9, d: .2, dmg: this.dg(m, 25), k: 'rayon', libre: 1, fixe: 1, m: m.id }); this.danger({ f: 'r', x: b[0], y: b[1], a: 0, l: 1040, w: 62, t: .9, d: .2, dmg: this.dg(m, 25), k: 'rayon', libre: 1, fixe: 1, m: m.id }); } }); };
    const regard = () => { const n = m.rage ? 14 : 10, s = this.hz.chance(.5) ? 1 : -1; this.pose(m, .8 + n * .12); for (let i = 0; i < n; i++) plus(.03 + i * .12, () => { for (const z of [0, Math.PI]) { const a = o.A + Math.PI / 2 + z + s * i * .19, r = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 620); this.trait9(m, a, r.d, 62, .78, 25, { k: 'rayon', d: .14, libre: 1 }); } m.a = o.A + Math.PI / 2 + s * i * .19; }); };
    const yeux = () => { const n = m.rage ? 4 : 3; this.pose(m, .5 + n * .35); for (let k = 0; k < n; k++) plus(.45 + k * .35, () => { const N = 11; for (let i = 0; i < N; i++) { const a = i * TAU / N + k * TAU / N / 2, x = m.x + Math.cos(a) * 62, y = m.y + Math.sin(a) * 62; this.tir({ x, y, vx: Math.cos(a) * 215, vy: Math.sin(a) * 215, r: 10, dmg: this.dg(m, 15), vie: 3.6, k: 'orbe' }); } this.fx('crache', m.x, m.y); }); };
    const fixe = () => { const n = m.rage ? 6 : 4; this.pose(m, .5 + n * .34, () => this.saute(m, o.c)); for (let i = 0; i < n; i++) plus(.03 + i * .34, () => { for (const p of this.vivants()) { const a = Math.atan2(p.y + (p.vy || 0) * .3 - m.y, p.x + (p.vx || 0) * .3 - m.x); this.trait9(m, a, L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 700).d, 58, .66, 27, { k: 'rayon', d: .15, libre: 1 }); } }); };
    this.boss(m, dt, o, [yeux, grille, fixe, regard, yeux, grille]);
  },
});

/* ───── étages spéciaux, salles, reliques ───── */
ICO.croisee = 'M9 3v18M15 3v18M3 9h18M3 15h18';
Object.assign(ALTER, {
  soif: { nom: 'Soif', ico: 'coeur', c: '#ff5a8a', inf: 1, desc: 'Ta vie descend toute seule. Chaque monstre vaincu t’en rend.' },
  rancune: { nom: 'Rancune', ico: 'crane', c: '#ffa0a0', inf: 1, desc: 'En mourant, un monstre lance un dernier projectile vers toi.' },
  surcharge: { nom: 'Surcharge', ico: 'foudre', c: '#9fd0ff', inf: 1, desc: 'Ta jauge de sort se remplit presque deux fois plus vite.' },
  prime: { nom: 'Prime', ico: 'succes', c: '#ffd84f', inf: 1, desc: 'Un champion rôde. Il porte une belle arme.' },
  heures: { nom: 'Temps haché', ico: 'sablier', c: '#ffe0a0', inf: 1, desc: 'Toutes les neuf secondes, les monstres se figent un instant.' },
  scission: { nom: 'Scission', ico: 'doubles', c: '#c0a0ff', inf: 1, desc: 'Chaque monstre vaincu se coupe en deux plus petits.' },
  coriaces: { nom: 'Coriaces', ico: 'secours', c: '#a0e070', inf: 1, desc: 'Un monstre laissé tranquille retrouve sa vie.' },
  filon: { nom: 'Filon', ico: 'pioche', c: '#ffcf5a', inf: 1, desc: 'Expérience presque doublée, mais les monstres frappent plus fort.' },
  vent: { nom: 'Bourrasques', ico: 'vague', c: '#bfe8e0', inf: 1, desc: 'Le vent te pousse, et change de sens toutes les sept secondes.' },
});
ALTER_I.push('soif', 'rancune', 'surcharge', 'heures', 'scission', 'coriaces', 'filon', 'vent');
const SALLES_I = {
  coffre: { nom: 'Coffre', ico: 'pillage', c: '#ffd84f', desc: 'Gardé par des monstres. Il donne de l’expérience, parfois une arme.' },
  autel: { nom: 'Autel', ico: 'coeur', c: '#ff7f9a', desc: 'Une bénédiction pour toute la partie. Le prendre attire des monstres.' },
  stele: { nom: 'Stèle', ico: 'crane', c: '#ff6ab0', desc: 'Deux combats contre des élites, puis une belle arme.' },
  fontaine: { nom: 'Fontaine', ico: 'coeur', c: '#6fe0ff', desc: 'Elle rend toute ta vie, une seule fois.' },
  pacte: { nom: 'Pacte', ico: 'griffes', c: '#d05aff', desc: 'Donne la moitié de ta vie contre une arme d’une belle rareté.' },
  enclume: { nom: 'Enclume', ico: 'marteau', c: '#ffb06a', desc: 'Ton arme la moins rare gagne une rareté.' },
};
Object.assign(RELIQUES, {
  encrier: { nom: 'Encrier', ico: 'livre', c: '#8fb0ff', desc: '+6 % de dégâts avec ton sort.' },
  oeuf: { nom: 'Œuf doré', ico: 'sceau', c: '#ffe7a0', desc: 'Ta vie remonte plus vite quand rien ne te touche.' },
  ecaille: { nom: 'Écaille', ico: 'cristal', c: '#9fe0b0', desc: 'Une petite chance qu’un coup ne te fasse rien.' },
  de: { nom: 'Dé', ico: 'or', c: '#ffc0e0', desc: 'Une chance de recevoir deux reliques au lieu d’une.' },
});
{
  const P = Monde.prototype, ms0 = P.majSceau, et0 = P.etage, sp0 = P.special, mo0 = P.mortSpeciale, pas0 = P.pas, sa9 = salle9, fr0 = P.frapper, sI0 = P.sallesInf, mS0 = P.majSalle, ch0 = P.charger, ga0 = P.gagne, dg0 = P.dg, ac0 = P.action, al0 = P.allumer;
  /* ───── une découverte à la fois ───── vus : ce que l'hôte a déjà rencontré (absent dans les simulations : tout est connu) */
  P.connu = function (q, k) { return !this.vus || !!(this.vus[q] && this.vus[q][k]); };
  P.permis = function (q, k) { const d = DES[q][k]; return d === undefined || !!this.tousP || this.mode === 'infini' && this.prof >= d && (this.connu(q, k) || this.neufQ === q + ':' + k); };
  P.choixNeuf = function () {
    this.neufQ = ''; const pr = this.prof; if (this.mode !== 'infini' || !this.vus || this.demo) return; let b = null, bn = 1e9; const boss = pr % 5 === 0;
    for (const q of boss ? ['mo'] : ['sc', 'pieges', 'alter', 'sal']) for (const k in DES[q]) if (DES[q][k] <= pr && !this.connu(q, k) && DES[q][k] < bn && !(q === 'sal' && DES[q][k] < 4) && /* manquée à l'étage d'avant : on laisse passer la suivante */ q + ':' + k !== this.neufL) { bn = DES[q][k]; b = q + ':' + k; } this.neufQ = this.neufL = b || '';
  };
  P.etage = function (...a) {
    this.neufS = this.nRel = 0; this.prof++; this.choixNeuf(); this.prof--; const r = et0.apply(this, a); this.tSo = 1; this.tHe = 6;
    if (this.a('prime')) { const L = this.L, D = this.Dd, l = []; let mx = 0; for (const d of D) if (d < 9999) mx = Math.max(mx, d); for (let i = 0; i < D.length; i++) if (D[i] < 9999 && D[i] >= mx * .5) l.push(i); if (l.length) { const i = this.hz.choix(l), m = this.creer(this.especeElite(), centre(i % L.n), centre(Math.floor(i / L.n)), { el: this.hz.ent(1, 6), dort: 1, prime: 1 }); this.champion(m, 3, 1.25); } }
    return r;
  };
  /* un maître ne donne sa relique qu'une fois par étage et par joueur ; d : le personnage gardé */
  P.faitRel = function (c) { const d = this.rels; return !!d && relFaite(d, c); };
  P.champion = function (m, k, d) { m.pv = m.pvm = Math.round(m.pvm * k * (1 + .5 * (this.nb - 1))); m.r = Math.min(46, m.r * 1.35); m.df = d; m.champ = 1; this.fx('rage', m.x, m.y); return m; };
  /* les maîtres : un nouveau d'abord, sinon un de ceux qu'on connaît, jamais deux fois de suite */
  P.maitreInf = function (i) {
    if (!i && this.neufQ && this.neufQ.startsWith('mo:')) { const k = this.neufQ.slice(3); this.derB = k + ',' + (this.derB || ''); return k; }
    const d = (this.derB || '').split(','), l = [...BOSS, ...BOSS_INF.filter(k => this.permis('mo', k))], f = l.filter(k => !d.slice(0, 8).includes(k)), k = this.hz.choix(f.length ? f : l); this.derB = [k, ...d].slice(0, 10).join(','); return k;
  };
  P.tireAlter = function (pr, r) {
    const nq = this.neufQ && this.neufQ.startsWith('alter:') ? this.neufQ.slice(6) : ''; if (pr < 3 || pr % 5 === 0) return []; if (!ALTER_I.includes(nq) && r.chance(.35)) return [];
    const n = Math.min(3, 1 + Math.floor(pr / 60)), l = r.melange(ALTER_I.filter(k => this.permis('alter', k))); if (ALTER_I.includes(nq)) { l.splice(l.indexOf(nq), 1); l.unshift(nq); } return l.slice(0, n);
  };
  P.special = function (pr) {
    const nq = this.neufQ || ''; if (['alter:constel', 'alter:errant', 'alter:prime'].includes(nq)) { const k = nq.slice(6); if (k !== 'constel' || !LIEUX[this.lieu].sansSceau) return k; }
    let s = sp0.call(this, pr); if ((s === 'constel' || s === 'errant') && !this.permis('alter', s)) s = null; if (!s && this.mode === 'infini' && !this.demo && pr % 5 && this.permis('alter', 'prime') && new Hasard(this.graine + ':prime:' + pr).chance(.09)) s = 'prime';
    /* l'altération jamais vue passe avant un étage spécial déjà connu */ return s && nq.startsWith('alter:') ? null : s;
  };
  P.sorteSceau = function (r) {
    if (this.neufQ && this.neufQ.startsWith('sc:') && !this.neufS) { this.neufS = 1; return +this.neufQ.slice(3); }
    const l = [0, 1, 2]; for (let i = 3; i < SCEAUX.length; i++) if (this.permis('sc', i)) l.push(i); /* les rouges, bleus et jaunes se font plus rares en profondeur */ return l.length > 7 && r.chance(.75) ? r.choix(l.slice(3)) : r.choix(l);
  };

  /* ───── sceaux ───── */
  P.majSceau = function (o, k, dt) {
    const ty = o.ty || 0; if (ty === 5 && o.act) return this.sceauGarde(o, dt); if (ty < 7) return ms0.call(this, o, k, dt); if (this.a('constel')) dt *= 1.6; const S = SCEAUX[ty], duo = this.nb - 1, tot = o.tour = o.tour || {};
    if (!o.act) { o.av = borne((o.av || 0) + (k ? k * dt / .8 : -dt * .5), 0, 1); if (o.av < 1) return; o.av = 0; o.act = 1; o.tS = 3; this.fx('assaut', o.x, o.y, { ty });
      if (ty === 11) { o.nR = 6; o.tJ = 8; o.tD = this.T; const D = this.fluxDe(o), L = this.L, l = []; for (const e of [2, 1, 3]) { for (let i = 0; i < D.length; i++) if (D[i] === e) { const x = centre(i % L.n), y = centre(Math.floor(i / L.n)); if (!this.objets.some(q => q !== o && dist(q.x, q.y, x, y) < 110)) l.push([x, y]); } if (l.length) break; } const q = l.length ? this.hz.choix(l) : [o.x, o.y]; o.px = q[0]; o.py = q[1]; }
      if (ty === 14) this.brise9(o); if (ty === 15) { o.va = 0; o.tS = .8; } this.maj(o); return; }
    o.tS -= dt; const lune = ty === 7 ? luneS(o, this.T) : o, R = ty === 7 ? 46 : S.R || 0, ici = R ? this.j.filter(p => !p.tombe && dist(p.x, p.y, lune.x, lune.y) < R) : [], n = ici.length, pl = (t, b = 0) => { o.av = borne(o.av + (n ? dt / t * (1 + .35 * (n - 1)) : -dt * b), .01, 1); }, ren = (t, v) => { if (o.tS <= 0) { o.tS = n ? t : 7; if (this.mo.filter(m => !m.dort && dist(m.x, m.y, o.x, o.y) < 500).length < 5 + 2 * duo) this.failleVers(o, v + this.pN * .26); } };
    if (ty === 7) { pl(6.5, .03); ren(3.8, 1.3); }
    else if (ty === 8) { const l = ici.filter(p => p.pv > p.pvm * .2); if (l.length) o.av = borne(o.av + dt / 5 * (1 + .35 * (l.length - 1)), .01, 1); if ((o.tB = (o.tB || 0) - dt) <= 0) { o.tB = .5; for (const p of l) this.ev(p.id, { t: 'saigne', v: .028 }); } ren(3.4, 1.3); }
    else if (ty === 9) { for (const p of this.j) { const d = dist(p.x, p.y, o.x, o.y); if (p.tombe || d > S.R || d < 24) { delete tot[p.id]; continue; } const a = Math.atan2(p.y - o.y, p.x - o.x); if (tot[p.id] !== undefined) o.tr = (o.tr || 0) + angDiff(tot[p.id], a); tot[p.id] = Math.round(a * 100) / 100; } o.av = borne(Math.abs(o.tr || 0) / (TAU * 3), .01, 1); if (o.tS <= 0) { o.tS = 3.6; this.failleVers(o, 1.2 + this.pN * .24); } }
    else if (ty === 10) { const peur = this.mo.some(m => !m.dort && !m.nt && m.k !== 'veilleur' && dist(m.x, m.y, o.x, o.y) < 300 && this.L.vue(o.x, o.y, m.x, m.y)); o.peur = peur ? 1 : 0; if (!peur) pl(5.5); if (o.tS <= 0) { o.tS = 5; this.failleVers(o, 1.2 + this.pN * .25); } }
    else if (ty === 11) { o.tJ -= dt; if (this.j.some(p => !p.tombe && dist(p.x, p.y, o.x, o.y) < 58)) { o.nR--; o.tJ = 8; o.tD = this.T; this.fx('dispar', o.x, o.y); [o.x, o.y, o.px, o.py] = [o.px, o.py, o.x, o.y]; if (o.nR > 0) { this.fx('secours', o.x, o.y); if (o.nR % 2) this.failleVers(o, 1.2 + this.pN * .24); this.maj(o); } } else if (o.tJ <= 0) { o.tJ = 8; o.tD = this.T; if (o.nR < 6) { o.nR++; this.maj(o); } } o.av = borne(1 - o.nR / 6, .01, 1); }
    else if (ty === 12) { pl(7.5); if (n && (o.tB = (o.tB || .6) - dt) <= 0) { o.tB = .85 / Math.sqrt(n); const p = this.hz.choix(ici), a = this.hz.n() * TAU, d = this.hz.entre(0, 46); this.danger({ x: p.x + (p.vx || 0) * .3 + Math.cos(a) * d, y: p.y + (p.vy || 0) * .3 + Math.sin(a) * d, r: 50, t: .85, d: .18, dmg: this.dg(null, 19), k: 'explo', libre: 1 }); } ren(4.6, 1.1); }
    else if (ty === 13) { const calme = ici.every(p => this.T - (p.coT || -9) > .7); o.peur = calme ? 0 : 1; if (calme) pl(6); else o.av = Math.max(.01, o.av - dt * .12); ren(3, 1.3); }
    else if (ty === 14) { o.tJ -= dt; for (const e of o.et || []) if (!e[2] && this.j.some(p => !p.tombe && dist(p.x, p.y, e[0], e[1]) < 46)) { e[2] = 1; this.fx('balise', e[0], e[1]); this.maj(o); } const f = (o.et || []).filter(e => e[2]).length; o.av = borne(f / Math.max(1, (o.et || []).length), .01, 1); if (o.av < 1 && o.tJ <= 0) { this.fx('dispar', o.x, o.y); this.brise9(o); this.maj(o); } }
    else if (ty === 15) { const l = this.mo.filter(m => m.ass === o.id); if (!l.length && o.tS <= 0) { if (o.va >= 3) return this.allumer(o); o.va++; o.tS = 1.2; const nb = 2 + o.va + duo; o.nv = nb; for (let i = 0; i < nb; i++) { const a = i * TAU / nb + this.T, m = this.creer(i ? this.especeElite() : this.especeElite(), o.x + Math.cos(a) * 66, o.y + Math.sin(a) * 66, { chasse: 1, cd: 1.2, ass: o.id, el: o.va > 1 && i < o.va - 1 ? this.hz.ent(1, 6) : 0 }); if (o.va === 3 && !i) this.champion(m, 1.6, 1.15); } this.fx('assaut', o.x, o.y, { ty }); } else if (l.length) o.tS = .9; o.av = borne((Math.max(0, o.va - 1) + (1 - l.length / (o.nv || 1)) * (o.va ? 1 : 0)) / 3, .01, .99); }
    else if (ty === 16) { pl(7); o.ab = (o.ab || 0) + dt * (o.x % 2 ? 1 : -1) * (1 + Math.min(.5, this.prof / 1500)); if (n && (o.tB = (o.tB || 0) - dt) <= 0) { o.tB = .22; this.danger({ f: 'r', x: o.x, y: o.y, a: o.ab, l: 156, w: 34, t: .55, d: .2, dmg: this.dg(null, 18), k: 'rayon', libre: 1, fixe: 1 }); } ren(4.8, 1.1); }
    if (o.av >= 1) this.allumer(o);
  };
  /* sept éclats au plus, dans les cases voisines : le temps dépend du chemin */
  P.brise9 = function (o) { const D = this.fluxDe(o), L = this.L, l = []; for (let i = 0; i < D.length; i++) if (D[i] >= 1 && D[i] <= 2) l.push(i); const g = this.hz.melange(l).slice(0, 4 + Math.min(2, this.nb - 1)); o.et = g.map(i => { const q = { x: centre(i % L.n) + this.hz.entre(-30, 30), y: centre(Math.floor(i / L.n)) + this.hz.entre(-30, 30) }; L.pousse(q, 24); return [Math.round(q.x), Math.round(q.y), 0]; }); o.tD = this.T; o.tJ = o.tJ0 = 8 + o.et.length * 3.4; if (!o.et.length) o.et = [[o.x, o.y, 0]]; this.failleVers(o, 1.3 + this.pN * .25); };
  /* le gardien : deux élites le protègent, et il en rappelle à la moitié de sa vie */
  P.sceauGarde = function (o, dt) {
    let m = this.mo.find(q => q.sceau === o.id); if (!m) { for (const q of this.mo) if (q.gar5 === o.id) q.gar5 = 0; return this.allumer(o); } m.dort = 0;
    const garde = nb => { for (let i = 0; i < nb; i++) { const a = i * TAU / nb + this.T; this.creer(this.especeElite(), m.x + Math.cos(a) * 80, m.y + Math.sin(a) * 80, { el: this.hz.ent(1, 6), chasse: 1, cd: .9, gar5: o.id }); } this.fx('assaut', m.x, m.y, { ty: 5 }); };
    const nG = Math.min(4, 1 + Math.ceil(this.nb / 2)) + (this.prof > 40 ? 1 : 0) + (this.prof > 200 ? 1 : 0);
    /* il frappe aussi le sol sous chacun, à intervalles réguliers */ if (!this.a('constel') && o.g1 && (o.tB = (o.tB ?? 2) - dt) <= 0) { o.tB = m.abri ? 3.2 : 2.4; for (const p of this.j) if (!p.tombe && dist(p.x, p.y, m.x, m.y) < 620 && this.L.vue(m.x, m.y, p.x, p.y)) for (let i = 0; i < 3; i++) { const a = i ? this.hz.n() * TAU : 0, d = i ? this.hz.entre(85, 125) : 0; this.danger({ x: p.x + (p.vx || 0) * .35 + Math.cos(a) * d, y: p.y + (p.vy || 0) * .35 + Math.sin(a) * d, r: 54, t: .95 + i * .12, d: .18, dmg: this.dg(null, 20), k: 'explo', libre: 1 }); } }
    if (!o.g1) { o.g1 = 1; if (!this.a('constel')) { m.pv = m.pvm = Math.round(m.pvm * 2.1); m.df = 1.6; garde(nG); } } else if (o.g1 === 1 && m.pv < m.pvm / 2 && !this.a('constel')) { o.g1 = 2; garde(nG); }
    m.abri = this.mo.some(q => q.gar5 === o.id) ? 1 : 0; o.av = borne(1 - m.pv / m.pvm, .01, .99);
  };
  const mj0 = P.maj; P.maj = function (o) { if ((o.ty || 0) < 7) return mj0.call(this, o); this.tous({ t: 'maj', o: { id: o.id, on: o.on, act: o.act, x: o.x, y: o.y, nR: o.nR, px: o.px, py: o.py, et: o.et, tD: o.tD, tJ0: o.tJ0 } }); };
  P.action = function (p, a) { if (a && a.t === 'att') p.coT = this.T; return ac0.call(this, p, a); };
  P.frapper = function (m, d, p, o = {}) {
    if (m.abri) { /* protégé : le coup glisse */ if (!o.doux && this.T - (m.tAb || -9) > .25) { m.tAb = this.T; this.fx('bloc', m.x, m.y, { a: m.a }); } if (m.k === 'phenix') return; d *= .12; o = { ...o, kb: 0, eto: 0 }; }
    if (o.pou && p && p.s && p.s.enc) d *= 1 + p.s.enc; return fr0.call(this, m, d, p, o);
  };
  P.charger = function (p, m, d) { const c = p.chg || 0; ch0.call(this, p, m, this.a('surcharge') ? d * 1.8 : d); };
  P.gagne = function (x) { return ga0.call(this, this.a('filon') ? x * 1.8 : x); };
  P.dg = function (m, x) { return dg0.call(this, m, x) * (this.a('filon') ? 1.25 : 1); };
  P.mortSpeciale = function (m) {
    mo0.call(this, m); if (this.mode !== 'infini' || MONSTRES[m.k].boss || m.k === 'oeuf') return; const p = this.proche(m), pres = p && dist(p.x, p.y, m.x, m.y) < 480;
    if (this.a('soif') && pres) this.soigne(p, 6);
    if (this.a('rancune') && pres && !m.petit) { const a = Math.atan2(p.y - m.y, p.x - m.x); this.tir({ x: m.x, y: m.y, vx: Math.cos(a) * 225, vy: Math.sin(a) * 225, r: 11, dmg: this.dg(null, 15), vie: 2.6, k: 'orbe' }); }
    if (this.a('scission') && !m.petit && !m.sceau && !m.stele && !m.ass && !m.gar5 && !m.app9 && !['nuee', 'ver', 'mimic', 'tourelle', 'mortier'].includes(m.k)) for (const s of [-1, 1]) { const q = this.creer(m.k, m.x + s * 16, m.y, { chasse: 1, cd: .9, petit: 1 }); q.pv = q.pvm = Math.max(1, Math.round(m.pvm * .28 / (m.el ? 1.7 : 1))); q.r = m.r * .7; q.df = .7; }
    if (m.prime) { this.gagne(rente(this.prof)); this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA, 2, 2 * this.chance), x: m.x + 50, y: m.y }); this.ajoute({ k: 'coeur', x: m.x, y: m.y }); }
  };
  P.pas = function (dt) {
    pas0.call(this, dt); if (this.fini || this.mode !== 'infini') return;
    if (this.a('soif') && this.tEt > 2 && (this.tSo = (this.tSo ?? 1) - dt) <= 0) { this.tSo = 1; for (const p of this.j) if (!p.tombe && p.pv > p.pvm * .25) this.ev(p.id, { t: 'saigne', v: .006 }); }
    if (this.a('heures') && (this.tHe = (this.tHe ?? 6) - dt) <= 0) { this.tHe = 9; for (const m of this.mo) if (!MONSTRES[m.k].boss && m.k !== 'veilleur' && !m.dort) m.eto = Math.max(m.eto, 1.7); for (const p of this.vivants()) this.fx('secours', p.x, p.y); }
    if (this.a('coriaces')) for (const m of this.mo) if (!MONSTRES[m.k].boss && m.pv < m.pvm && this.T - (m.touT || 0) > 2.2) m.pv = Math.min(m.pvm, m.pv + m.pvm * .05 * dt);
    if ((this.tOe = (this.tOe ?? 1) - dt) <= 0) { this.tOe = 1; for (const p of this.j) if (p.rec9 !== (p.recu || 0)) { p.rec9 = p.recu || 0; p.touJ = this.T; } else if (!p.tombe && p.s && p.s.reg && p.pv < p.pvm && this.T - (p.touJ ?? -99) > 5) this.ev(p.id, { t: 'regen', v: p.s.reg }); }
  };
  /* ───── salles ───── */
  P.sallesInf = function (prend, pose, r) {
    sI0.call(this, prend, pose, r); const loin = q => q.d + (q.s === 1 ? 5 : 0) + r.n() * 6; for (const [k, c] of [['fontaine', .12], ['pacte', .15], ['enclume', .08]]) if (this.neufQ === 'sal:' + k || this.permis('sal', k) && r.chance(c)) { const q = prend(q => q.d >= 3, loin); if (q) pose(k, q); }
  };
  P.majSalle = function (o, k, pr, dt) {
    if (!['fontaine', 'pacte', 'enclume'].includes(o.k)) return mS0.call(this, o, k, pr, dt); o.av = borne((o.av || 0) + (pr ? dt / 1.6 : -dt), 0, 1); if (o.av < 1) return; o.av = 0;
    if (o.k === 'fontaine') { if (this.j.every(p => p.tombe || p.pv >= p.pvm * .97)) return; for (const p of this.j) if (!p.tombe) { this.soigne(p, PV_J); this.tous({ t: 'fx', k: 'soin', x: Math.round(p.x), y: Math.round(p.y), v: p.pvm }); } return this.ote(o, pr); }
    if (o.k === 'pacte') { if (pr.pv < pr.pvm * .55) return; this.ev(pr.id, { t: 'saigne', v: .5 }); this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA, 2, 3 * this.chance), x: o.x, y: o.y + 30 }); this.fx('rage', o.x, o.y); return this.ote(o, pr); }
    const a = pr.armes.filter(Boolean).sort((a, b) => (a.r || 0) - (b.r || 0))[0]; if (!a || (a.r || 0) + 1 >= RARETES.length) return; const q = (a.r || 0) + 1; this.ev(pr.id, { t: 'prends', k: a.k, n: a.n, r: q, w: typeRar(a.k, q, a.w) }); this.fx('sceau', o.x, o.y); return this.ote(o, pr);
  };
  /* ───── pièges ───── */
  salle9 = function (k, x, y, w, P, r, aj) {
    const ph = r.n() * 9, se = r.chance(.5) ? 1 : -1, tous = (n, f) => { for (let i = 0; i < n; i++) aj({ k, x, y, ph, ...f(i) }); return n - 1; };
    if (k === 'touches') { const o = r.melange([0, 1, 2, 3, 4]), h = r.chance(.5) ? 1 : 0, per = 5 * Math.max(.5, .72 - P * .02); return tous(5, i => ({ l: w, w: w / 5, per, a0: i, o: o[i], dx: h })) - 2; }
    if (k === 'pilon') { const per = 4 * Math.max(.72, 1 - P * .03); return tous(4, i => ({ l: w / 2, r: w / 4 * .94, per, a0: i, v: se })) - 1; }
    if (k === 'muraille') { const h = r.chance(.5) ? 1 : 0, per = Math.max(3.4, 4.8 - P * .12); return tous(2, i => ({ l: w, w: 34, per, a0: i, dx: h })); }
    if (k === 'chapelet') return tous(5, i => ({ l: w / 2, r: 24, v: se * (1.05 + Math.min(.5, P * .05)), a0: i })) - 1;
    if (k === 'toupie') return tous(1, () => ({ l: w / 2, r: 33, v: 190 + Math.min(120, P * 14), a0: r.n() * 7 }));
    if (k === 'croisee') { const per = Math.max(2.9, 3.8 - P * .1); return tous(4, i => ({ l: w, w: 46, per, a0: i })) - 1; }
    if (k === 'marteau') return tous(2, i => ({ l: w / 2 - 6, w: 62, per: Math.max(1.7, 2.3 - P * .06), a0: i, v: se }));
    return sa9(k, x, y, w, P, r, aj);
  };
}
Object.assign(PIEGES, {
  touches: { nom: 'Dalles hurlantes', ico: 'damier', c: '#ff9ad0', desc: 'Cinq bandes de sol explosent l’une après l’autre.', parade: 'Saute sur la bande qui vient d’exploser.' },
  pilon: { nom: 'Pilons', ico: 'presse', c: '#d0c0a8', desc: 'Quatre pilons géants écrasent le sol à tour de rôle.', parade: 'Suis-les : là où l’un remonte, tu es tranquille.' },
  muraille: { nom: 'Rideau de feu', ico: 'flamme', c: '#ff7a3a', desc: 'Un mur de feu traverse la salle, avec un seul trou.', parade: 'Repère le trou, puis attends le mur devant lui.' },
  chapelet: { nom: 'Chapelet', ico: 'chaine', c: '#c8d0e0', desc: 'Cinq masses tournent ensemble, en s’écartant puis en se serrant.', parade: 'Il manque une masse : entre et sors par ce trou.' },
  toupie: { nom: 'Toupie', ico: 'disque', c: '#9fe0e8', desc: 'Une toupie tranchante rebondit sur les murs.', parade: 'Elle suit toujours le même trajet.' },
  croisee: { nom: 'Faisceaux', ico: 'croisee', c: '#ffe08a', desc: 'Deux rayons en long, puis deux en large.', parade: 'Le centre de la salle est libre une fois sur deux.' },
  marteau: { nom: 'Bras géants', ico: 'epee', c: '#e0a070', desc: 'Deux bras tournent d’un quart de tour, d’un seul coup.', parade: 'Colle-toi derrière un bras : il ne recule jamais.' },
  herse: { nom: 'Herse', ico: 'piques', c: '#b8c0d0', desc: 'Des pointes sortent d’un côté du couloir, puis de l’autre.', parade: 'Passe du côté qui vient de rentrer.' },
});
PIEGES_INF.push('touches', 'herse', 'pilon', 'toupie', 'croisee', 'chapelet', 'muraille', 'marteau');
Object.assign(SALLES9, { touches: 1, pilon: 1, muraille: 1, chapelet: 1, toupie: 1, croisee: 1, marteau: 1 });
const PIEGES_SALLE = PIEGES_INF.filter(k => SALLES9[k]), PIEGES_COUL = ['arc', 'herse'];
/* Bourrasques : la direction du vent, la même chez tous */
const ventA = T => { const h = Math.sin(Math.floor(T / 7) * 127.1 + 3) * 43758.5; return (h - Math.floor(h)) * TAU; };
const mod9 = (t, p) => (t % p + p) % p;
Object.assign(FORMES9, {
  /* chaque bande à son tour : elle rougit, puis saute */
  touches(q, t) { const s = q.per / 5, c = mod9(t - q.o * s, q.per), e = -q.l / 2 + (q.a0 + .5) * q.w; return { on: c < .28 ? 1 : 0, pre: c > q.per - .85 ? (c - q.per + .85) / .85 : 0, f: 'r', x: q.x + (q.dx ? -q.l / 2 : e), y: q.y + (q.dx ? e : -q.l / 2), a: q.dx ? 0 : Math.PI / 2, l: q.l, w: q.w - 4, h: c < .28 ? 1 - c / .28 : 0 }; },
  pilon(q, t) { const s = q.per / 4, i = q.v > 0 ? q.a0 : 3 - q.a0, c = mod9(t - i * s, q.per), g = [[-1, -1], [1, -1], [1, 1], [-1, 1]][q.a0]; return { on: c < .3 ? 1 : 0, pre: c > q.per - 1 ? (c - q.per + 1) : 0, f: 'c', x: q.x + g[0] * q.l / 2, y: q.y + g[1] * q.l / 2, r: q.r, h: c < .3 ? 0 : c < 1 ? (c - .3) / .7 : c > q.per - .16 ? (q.per - c) / .16 : 1 }; },
  muraille(q, t) { const n = Math.floor(t / q.per), c = t - n * q.per, A = .95, h = Math.sin(n * 91.7 + q.x) * 43758.5, g = ((h - Math.floor(h)) - .5) * (q.l - 190), u = borne((c - A) / (q.per - A), 0, 1), s = n & 1 ? 1 - u : u, p = -q.l / 2 + q.w / 2 + s * (q.l - q.w), G = 62, d = q.a0 ? g + G : -q.l / 2, l = q.a0 ? q.l / 2 - g - G : g - G + q.l / 2; return { on: c > A ? 1 : 0, pre: c <= A ? c / A : 0, f: 'r', x: q.x + (q.dx ? d : p), y: q.y + (q.dx ? p : d), a: q.dx ? 0 : Math.PI / 2, l, w: q.w }; },
  chapelet(q, t) { const a = t * q.v + q.a0 * TAU / 6, R = q.l * (.56 + .3 * Math.sin(t * .85)); return { on: 1, pre: 0, f: 'c', x: q.x + Math.cos(a) * R, y: q.y + Math.sin(a) * R, r: q.r, R, a }; },
  toupie(q, t) { const H = q.l - q.r - 2, tri = s => { const u = mod9(s, 4 * H); return u < 2 * H ? u - H : 3 * H - u; }; return { on: 1, pre: 0, f: 'c', x: q.x + tri(t * q.v + q.a0 * 90), y: q.y + tri(t * q.v * .73 + q.a0 * 210), r: q.r }; },
  croisee(q, t) { const v = q.a0 < 2, c = mod9(t + (v ? 0 : q.per / 2), q.per), e = (q.a0 % 2 ? 1 : -1) * q.l * .21; return { on: c < .5 ? 1 : 0, pre: c > q.per - .9 ? (c - q.per + .9) / .9 : 0, f: 'r', x: q.x + (v ? e : -q.l / 2), y: q.y + (v ? -q.l / 2 : e), a: v ? Math.PI / 2 : 0, l: q.l, w: q.w }; },
  marteau(q, t) { const n = Math.floor(t / q.per), c = t - n * q.per, D = .42, u = borne((c - q.per + D) / D, 0, 1), e = u * u * (3 - 2 * u); return { on: u > 0 ? 1 : 0, pre: u > 0 ? 0 : borne((c - q.per + D + .8) / .8, 0, 1), f: 'r', x: q.x, y: q.y, a: q.v * (n % 4 + e) * Math.PI / 2 + q.a0 * Math.PI + Math.PI / 4, l: q.l, w: q.w, u }; },
  herse(q, t) { const c = mod9(t + (q.a0 > 0 ? 0 : q.per / 2), q.per); return { on: c < .95 ? 1 : 0, pre: c > q.per - .65 ? (c - q.per + .65) / .65 : 0, f: 'r', x: q.x, y: q.y, a: Math.atan2(q.dy * q.a0, q.dx * q.a0), l: CEL / 2, w: 104, h: c < .1 ? c / .1 : c < .95 ? 1 : c < 1.1 ? (1.1 - c) / .15 : 0 }; },
});

/* corps mesurés sur les dessins par outils/planche.js (mesure), en centièmes du rayon */
for (const s of 'sphinx:-48,0,75;50,0,60;-93,75,25;-95,-80,23;93,55,21;-205,91,16;123,57,18;86,-57,18;-70,-59,33;-130,7,12;57,-45,28;-70,50,40;-145,16,10;-164,27,9;68,39,29;-202,77,10;91,-2,26;-177,39,7;-186,50,7;-193,61,6;-157,20,9|forgeron:-18,2,70;82,-107,37;36,11,52;166,-84,32;-2,-70,37;-2,70,37;36,95,26;127,-98,28;36,-95,24;95,-61,19;61,50,26;-80,-48,11;-86,50,10;82,-130,23;75,-95,34;-95,-55,9;55,75,20;177,-95,23;-20,0,70;-95,55,9;175,-55,10;98,-34,7|chauve:-9,-2,77;0,127,76;0,-130,76;-27,64,74;-25,-68,73;70,0,26;16,193,26;-80,-127,20;-80,125,20;16,-205,19;52,143,32;59,-145,26;91,0,16;-89,-70,19;-50,-186,12|croco:-34,-2,62;34,0,53;120,0,37;-123,5,30;161,0,26;-166,-9,20;-66,70,17;36,-70,16;61,61,16;91,77,14;-11,-77,14;-93,5,37;-191,-20,14;80,0,37;-36,-66,15;-50,77,14;50,-77,14;-5,0,61;175,0,21;-214,-25,9;-148,-2,23;73,73,13;-68,57,15;45,45,19;39,-50,17;-48,-41,29|meduse:0,0,110;-123,-9,12;-84,-82,12;-143,0,11;-84,84,10;-5,0,109;-95,-95,9;-98,91,9;-109,-105,8;-155,5,9;-111,95,7;-166,9,7;-136,-7,11;-27,100,12;-27,-98,14;25,98,14;25,-100,12|geode:-9,0,69;95,91,33;118,-91,33;-2,77,40;-2,-77,40;68,-109,28;41,109,29;41,-107,22;43,0,30;32,45,26;73,98,31;91,-100,30;127,-89,29;32,109,30;-11,16,63;100,91,32;52,-120,19|faucheuse:-57,-7,96;-36,0,91;64,50,21;14,91,23;77,84,20;130,25,16;125,-7,14;43,11,29;132,48,15;116,-27,12;-27,98,12;-150,-45,12;-150,30,12;107,-43,10;130,66,10;-155,-9,12;-75,-98,15;130,9,16;-30,-98,12;132,80,9;95,-59,8;-75,82,15;2,-86,9;-116,-80,12;120,84,8;70,66,21;-116,64,12;86,-70,6;100,86,6;57,30,21;32,-61,7|guepe:-98,-7,42;2,0,40;-36,73,30;-34,-73,29;59,0,26;-134,-9,32;-70,-5,37;-45,-123,21;-45,120,21;-16,52,26;-16,-52,22;-52,143,16;-52,-148,15;-170,-11,12;-64,-86,12;-36,-102,20;64,11,22;-64,84,13;61,-9,24;-36,98,21;5,75,7;91,18,7;36,34,6;95,-20,6;43,43,6;34,-36,6;52,57,6;-57,-77,17;100,18,6;89,-18,6;-50,-136,19;-55,75,19;100,-20,6;-111,-7,39;48,50,6;70,-25,9|chene:-2,0,72;18,73,36;20,-77,28;-52,-41,32;86,-82,20;111,89,18;77,86,17;30,-30,46;111,-86,17;57,-98,16;45,98,20;-77,43,15;18,20,58;-20,-84,15;-48,70,15;-80,0,15;-68,-82,12;89,18,12;89,-30,12;-95,57,12;-89,-52,12;36,-109,12;70,-64,15;64,59,15;-59,91,10;116,-109,10;-75,-98,10;-105,5,9;52,130,9;-80,-114,9;-114,70,9;-32,-102,9;-105,-64,9;-7,107,9;109,14,8;-68,102,8;105,-30,8;-20,2,62;34,-127,7;-82,-127,7;-118,-70,7;57,143,7;75,-30,14;-11,120,7;-125,80,7;-116,11,7;-34,-116,6;111,98,15;50,120,9;-77,111,6;-61,-70,15;123,-68,6;120,11,6;123,66,6;-84,-136,6;132,-77,6;77,20,14;-134,84,6;-93,0,10;-125,16,6|crabroi:-2,0,75;134,75,38;127,-75,29;-2,-27,70;-2,30,68;64,98,23;66,-98,21;175,105,23;161,-100,16;93,-86,21;168,36,15;93,86,21;202,98,14;18,107,12;-20,107,12;152,-45,12;-61,80,12;9,-105,12;-30,-100,12;50,-86,19;-57,-84,11;177,-93,12;50,86,20;82,-23,9;82,23,9;-36,-118,9;-73,93,9;20,123,9;186,39,9;216,86,8;152,43,17;11,-127,7;-64,-95,8;152,95,26;-23,125,7;143,-93,18;168,-50,7;-41,-132,6;186,-86,9;186,107,20;-82,105,6;9,-118,8;23,134,6;-68,-105,6;195,41,6;111,66,19;11,-134,6;141,-55,15|phenix:0,-5,62;7,84,51;7,-84,51;11,170,37;11,-168,37;-77,0,30;82,0,26;-164,66,25;-220,9,21;-193,-36,21;-198,48,21;-161,-75,20;-111,-34,18;0,148,39;-7,41,55;34,-198,23;34,200,23;0,-145,38;-125,-7,14;-5,-48,55;-116,23,12;-125,57,12;-125,-55,12;-100,39,11;-148,-34,11;-198,5,12;-143,32,10;-159,-2,10;111,0,12;-82,27,14;-168,-80,19;57,-5,28;-27,184,9;-202,-39,19;-180,-41,14;-150,-70,15;-105,45,10;0,-209,7;-130,2,10;-184,50,21;-30,-189,7;-43,-173,7;-52,-155,7;-89,-18,18;-175,2,7;-50,152,7;-41,170,7;-16,-202,7;-145,-2,7;-148,39,10;0,209,7;52,218,7;52,-218,7;-43,-150,7;127,0,7;-14,198,9;18,-214,8;18,216,8;-134,-32,7;-227,9,19|fenrir:30,2,58;-59,-7,52;-152,14,33;77,11,47;-186,20,28;-82,2,46;148,0,16;-39,-11,54;-86,43,24;120,50,16;70,-50,15;127,0,19;-18,36,18;-132,9,31;98,-14,22;155,0,16;95,41,23|samourai:-7,-2,65;-66,20,41;2,82,28;2,-82,28;50,50,26;-70,-45,22;25,-16,45;75,25,17;-123,18,12;2,66,33;-141,14,9;-70,55,17;-91,-11,12;57,2,18;-109,23,12;107,20,7;-11,-100,12;-155,11,6;177,20,6;0,-75,30;189,23,6;207,27,6;23,93,12;-11,100,12;86,20,11;198,25,6;25,-95,8;-30,-5,56;-73,-68,6;-89,-43,9;70,36,16;-130,16,11|scolo:25,9,45;-107,-14,41;-45,7,38;82,0,37;-173,-9,26;-211,18,22;-145,-16,33;-123,25,20;114,41,15;2,5,44;107,-39,15;130,-45,12;50,57,12;-193,5,26;-70,-2,38;139,39,10;-239,7,11;-184,52,10;148,-34,10;-107,39,12;-200,61,9;-2,-39,13;-20,45,10;152,30,8;-145,23,9;45,70,9;34,-2,38;-132,-55,7;-168,25,7;95,27,18;-207,43,8;-109,-66,7;-82,-57,7;-159,-52,7;-189,36,7;23,59,7;-18,64,7;-132,-66,7;-20,-64,7;-52,-43,7;-23,-41,7;-193,-39,7;-170,36,7;127,45,12;-64,50,7;157,-23,7;-220,-11,7;-248,-5,7;-166,-70,6;27,-50,6;-202,-48,6;-255,7,6;-236,36,6;-136,-82,6;-109,-77,6;-82,-68,6;20,-61,6;-70,59,6;-9,-59,6;-50,-52,6|grandoeil:0,0,107;-50,141,16;55,-141,16;-27,180,16;-180,-30,16;32,-180,16;-80,-145,16;148,-77,16;86,143,16;-141,-52,16;143,50,16;-143,82,16;-5,116,12;59,98,12;7,-116,10;-130,-9,10;-57,-102,10;-102,59,10;100,-55,10;-114,-5,10;102,45,10;68,114,10;-66,-118,9;52,-107,9;-48,100,10;-111,-50,9;-150,-16,9;-11,141,9;16,-145,9;123,-66,9;120,48,9;-118,68,9;-18,157,9;-50,118,9;11,-132,9;23,-159,9;2,0,107;-5,0,105;52,-118,9;75,125,9;-161,-20,9;114,-61,9'.split('|')) { const [k, v] = s.split(':'); CORPS[k] = v.split(';').map(q => q.split(',').map(n => n / 100)); }
