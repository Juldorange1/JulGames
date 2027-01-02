/* Ce qu'on ne trouve qu'en mode Infini : cinq maîtres, quatre sceaux, quatre pièges, trois altérations, deux étages spéciaux */
'use strict';
const BOSS_INF = ['mammouth', 'mante', 'tortue', 'roc', 'gorgone'];
Object.assign(MONSTRES, {
  mammouth: { nom: 'Le Mammouth', boss: 1, r: 47, pv: 1400, v: 92, dmg: 32, pts: 400, c: '#a8d8f0', prof: 99, desc: 'Il charge, écrase le sol et fait jaillir la glace.', parade: 'Mets un mur entre vous : sa charge l’assomme.' },
  mante: { nom: 'La Mante', boss: 1, r: 40, pv: 1150, v: 128, dmg: 28, pts: 400, c: '#8fd050', prof: 99, desc: 'Des coups de faux en croix, puis des bonds dans ton dos.', parade: 'Glisse-toi entre les deux branches de la croix.' },
  tortue: { nom: 'La Tortue de lave', boss: 1, r: 48, pv: 1550, v: 66, dmg: 30, pts: 400, c: '#ff8a3a', prof: 99, desc: 'Elle rentre dans sa carapace et rebondit de mur en mur.', parade: 'Après ses rebonds, elle est étourdie : frappe.' },
  roc: { nom: 'L’Oiseau-tonnerre', boss: 1, r: 43, pv: 1150, v: 122, dmg: 29, pts: 400, c: '#7ab8ff', prof: 99, desc: 'Il fond d’un bout à l’autre et appelle la foudre.', parade: 'Quitte sa ligne de vol, puis ne t’arrête plus.' },
  gorgone: { nom: 'La Gorgone', boss: 1, r: 42, pv: 1250, v: 94, dmg: 28, pts: 400, c: '#9ade6a', prof: 99, desc: 'Son regard balaie la salle, ses serpents te suivent.', parade: 'Tourne du côté que son regard a déjà quitté.' },
});
Object.assign(Monde.prototype, {
  ia_mammouth(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    const charge = n => () => { this.pose(m, m.rage ? .62 : .82, () => { m.s = 'fr'; m.t = 1.2; m.fr = this.dg(m, 34); m.nf++; let fini = 0; m.att = { p: q => { if (fini) return; m.x += Math.cos(m.a) * 660 * q; m.y += Math.sin(m.a) * 660 * q; const r = L.rayon(m.x, m.y, Math.cos(m.a), Math.sin(m.a), m.r + 14); if (r.d < m.r + 12) { fini = 1; m.fr = 0; m.t = 0; this.fx('choc', m.x + Math.cos(m.a) * m.r, m.y + Math.sin(m.a) * m.r); this.gerbe(m, m.rage ? 10 : 7, 210, 11, 15, { k: 'rocher' }); } }, f: () => { if (n > 1) charge(n - 1)(); else if (fini) m.eto = 1.6; } }; }, 1); m.att.p = q => { if (m.t > .22) m.a += borne(angDiff(m.a, o.A), -q * 5, q * 5); }; };
    const pieds = () => { const n = m.rage ? 4 : 3; this.pose(m, .6 + n * .4); for (let i = 0; i < n; i++) this.danger({ x: m.x, y: m.y, r0: i * 100, r: 118 + i * 100, t: .7 + i * .4, dmg: this.dg(m, 30), k: 'choc', m: m.id }); };
    /* la glace sort en lignes qui courent vers chacun */
    const glace = () => { this.pose(m, 1.35); m.a = o.A; for (const p of this.vivants()) { const a = Math.atan2(p.y - m.y, p.x - m.x), n = 7; for (const e of m.rage ? [-.42, 0, .42] : [0]) for (let i = 0; i < n; i++) this.danger({ x: m.x + Math.cos(a + e) * (90 + i * 74), y: m.y + Math.sin(a + e) * (90 + i * 74), r: 46, t: .6 + i * .11, dmg: this.dg(m, 25), k: 'glace', m: m.id }); } };
    const trompe = () => { const s = this.hz.chance(.5) ? 1 : -1, n = 6; this.pose(m, .65 + n * .12); const A = o.A; for (let i = 0; i < n; i++) this.danger({ f: 'r', x: m.x, y: m.y, a: A + s * (i - 2.5) * .38, l: 250, w: 86, t: .6 + i * .12, dmg: this.dg(m, 27), k: 'choc', m: m.id }); };
    this.boss(m, dt, o, [charge(2), pieds, glace, trompe, charge(1), glace]);
  },
  ia_mante(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    const x = (X, Y, a, t, l) => { for (const e of [.62, -.62]) this.danger({ f: 'r', x: X - Math.cos(a + e) * l, y: Y - Math.sin(a + e) * l, a: a + e, l: l * 2, w: 44, t, d: .15, dmg: this.dg(m, 27), k: 'choc', libre: 1, m: m.id }); };
    const croix = () => { const n = m.rage ? 4 : 3; this.pose(m, .45 + n * .42); m.a = o.A; for (let i = 0; i < n; i++) plus(.03 + i * .42, () => { for (const p of this.vivants()) x(p.x + (p.vx || 0) * .2, p.y + (p.vy || 0) * .2, o.A, .66, 170); }); };
    /* elle bondit derrière sa proie, puis fauche aussitôt */
    const dos = n => () => { const c = m.cib || o.c, a = Math.atan2(c.y - m.y, c.x - m.x), q = { x: c.x + Math.cos(a) * 110, y: c.y + Math.sin(a) * 110 }; L.pousse(q, m.r); if (!L.vue(c.x, c.y, q.x, q.y)) { q.x = c.x; q.y = c.y; } const T = m.rage ? .55 : .7, x0 = m.x, y0 = m.y; m.s = 'saut'; m.t = m.t0 = T; m.a = a; this.danger({ x: q.x, y: q.y, r: 84, t: T, fixe: 1, dmg: this.dg(m, 24), k: 'choc', libre: 1, m: m.id }); m.att = { p: () => { const f = borne(1 - m.t / T, 0, 1); m.x = x0 + (q.x - x0) * f; m.y = y0 + (q.y - y0) * f; }, f: () => { if (n > 1) return dos(n - 1)(); this.pose(m, .62); const A = Math.atan2(c.y - m.y, c.x - m.x); m.a = A; for (const e of [-.55, 0, .55]) this.danger({ f: 'r', x: m.x, y: m.y, a: A + e, l: 230, w: 74, t: .56, dmg: this.dg(m, 28), k: 'choc', m: m.id }); } }; };
    const lames = () => this.pose(m, .55, () => { m.a = o.A; const n = m.rage ? 11 : 8; for (let i = 0; i < n; i++) { const a = o.A + (i - (n - 1) / 2) * .17; this.tir({ x: m.x + Math.cos(a) * 34, y: m.y + Math.sin(a) * 34, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, r: 10, dmg: this.dg(m, 16), vie: 2.6, k: 'orbe' }); } this.fx('crache', m.x, m.y); });
    this.boss(m, dt, o, [dos(1), croix, lames, dos(m.rage ? 3 : 2), croix]);
  },
  ia_tortue(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    /* dans sa carapace : elle tourne et rebondit, puis reste étourdie */
    const toupie = () => { this.pose(m, .85, () => { let A = Math.atan2(o.c.y - m.y, o.c.x - m.x), vx = Math.cos(A), vy = Math.sin(A), T0 = m.rage ? 5 : 3.8, nb = 0; const V = m.rage ? 470 : 400; m.s = 'fr'; m.t = T0; m.fr = this.dg(m, 30); m.nf++; let tn = 0; m.att = { p: q => { tn += q; if (tn > .8) { tn = 0; m.nf++; } const R = m.r + 6; let c = 0; if (Math.abs(vx) > .02 && L.rayon(m.x, m.y, Math.sign(vx), 0, R + V * q).d < R + Math.abs(vx) * V * q) { vx = -vx; c = 1; } if (Math.abs(vy) > .02 && L.rayon(m.x, m.y, 0, Math.sign(vy), R + V * q).d < R + Math.abs(vy) * V * q) { vy = -vy; c = 1; } m.x += vx * V * q; m.y += vy * V * q; m.a += 9 * q; if (c && ++nb % 2) { this.fx('choc', m.x, m.y); this.gerbe(m, m.rage ? 8 : 6, 190, 11, 14, { k: 'braise' }); } }, f: () => { m.eto = 2.2; } }; }); };
    const geysers = () => { const n = m.rage ? 6 : 4; this.pose(m, .5 + n * .26); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.03 + i * .26, () => { const a = this.hz.n() * TAU, d = i % 2 ? this.hz.entre(70, 130) : 0; this.danger({ x: p.x + (p.vx || 0) * .25 + Math.cos(a) * d, y: p.y + (p.vy || 0) * .25 + Math.sin(a) * d, r: 64, t: .85, d: .3, dmg: this.dg(m, 23), k: 'feu', brule: 1, libre: 1, m: m.id }); }); };
    const crache = () => { const n = m.rage ? 3 : 2; this.pose(m, .5 + n * .35); for (let k = 0; k < n; k++) plus(.45 + k * .35, () => this.gerbe(m, 11, 205 + k * 35, 12, 15, { k: 'braise' })); };
    const mord = () => { this.pose(m, .8); m.a = o.A; this.danger({ f: 'r', x: m.x, y: m.y, a: o.A, l: 290, w: 92, t: .74, dmg: this.dg(m, 32), k: 'choc', m: m.id }); };
    this.boss(m, dt, o, [toupie, geysers, crache, mord, toupie, crache]);
  },
  ia_roc(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    /* la ligne au sol montre tout son vol */
    const pique = n => () => { const A = Math.atan2(o.c.y - m.y, o.c.x - m.x), r = L.rayon(m.x, m.y, Math.cos(A), Math.sin(A), 860), l = Math.max(60, r.d - m.r - 8), T = m.rage ? .62 : .8; this.pose(m, T, () => { m.s = 'saut'; const D = Math.max(.12, l / 1150), x0 = m.x, y0 = m.y; m.t = m.t0 = D; m.a = A; m.att = { p: () => { const f = borne(1 - m.t / D, 0, 1); m.x = x0 + Math.cos(A) * l * f; m.y = y0 + Math.sin(A) * l * f; }, f: () => { if (n > 1) pique(n - 1)(); else m.eto = .9; } }; }, 1); m.a = A; this.danger({ f: 'r', x: m.x, y: m.y, a: A, l: l + m.r, w: 104, t: T, d: .28, dmg: this.dg(m, 30), k: 'choc', fixe: 1, m: m.id }); };
    const foudre = () => { const n = m.rage ? 6 : 4; this.pose(m, .5 + n * .32); this.fx('rage', m.x, m.y); for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.02 + i * .32, () => this.danger({ x: p.x + (p.vx || 0) * .35, y: p.y + (p.vy || 0) * .35, r: 60, t: .72, d: .2, dmg: this.dg(m, 24), k: 'explo', libre: 1, m: m.id })); };
    const plumes = () => { const n = m.rage ? 3 : 2; this.pose(m, .5 + n * .3); for (let k = 0; k < n; k++) plus(.42 + k * .3, () => { const N = 9; m.a = o.A; for (let i = 0; i < N; i++) { const a = o.A + (i - (N - 1) / 2 + (k % 2) * .5) * .24; this.tir({ x: m.x + Math.cos(a) * 34, y: m.y + Math.sin(a) * 34, vx: Math.cos(a) * 290, vy: Math.sin(a) * 290, r: 9, dmg: this.dg(m, 15), vie: 3, k: 'orbe' }); } this.fx('crache', m.x, m.y); }); };
    const ailes = () => { this.pose(m, 1.2); this.danger({ x: m.x, y: m.y, r0: 130, r: 330, t: .85, dmg: this.dg(m, 28), k: 'choc', m: m.id }); if (m.rage) this.danger({ x: m.x, y: m.y, r: 150, t: 1.35, dmg: this.dg(m, 28), k: 'choc', m: m.id }); };
    this.boss(m, dt, o, [pique(2), plumes, foudre, pique(3), ailes, foudre]);
  },
  ia_gorgone(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    const regard = () => { const s = this.hz.chance(.5) ? 1 : -1, n = m.rage ? 15 : 11, a0 = o.A - s * n * .08; this.pose(m, .75 + n * .11); for (let i = 0; i < n; i++) plus(.03 + i * .11, () => { const a = a0 + s * i * .17, r = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 640); m.a = a; this.danger({ f: 'r', x: m.x, y: m.y, a, l: r.d, w: 66, t: .75, d: .13, dmg: this.dg(m, 25), k: 'rayon', libre: 1, m: m.id }); }); };
    const serpents = () => this.pose(m, .7, () => { const n = m.rage ? 5 : 3; for (let i = 0; i < n; i++) { const a = o.A + (i - (n - 1) / 2) * .6; this.tir({ x: m.x + Math.cos(a) * 36, y: m.y + Math.sin(a) * 36, vx: Math.cos(a) * 205, vy: Math.sin(a) * 205, r: 13, dmg: this.dg(m, 18), vie: 4.2, suit: 1.25 }); } this.fx('crache', m.x, m.y); });
    const queue = () => { this.pose(m, 1.15); this.danger({ x: m.x, y: m.y, r: 190, t: .75, dmg: this.dg(m, 28), k: 'choc', m: m.id }); this.danger({ x: m.x, y: m.y, r0: 180, r: 320, t: 1.12, dmg: this.dg(m, 28), k: 'choc', m: m.id }); };
    const venin = () => { this.pose(m, .95); for (const p of this.vivants()) for (let i = 0; i < 3; i++) plus(.04 + i * .24, () => { const x = p.x + (p.vx || 0) * .28, y = p.y + (p.vy || 0) * .28; this.danger({ x, y, r: 62, t: .72, dmg: this.dg(m, 21), k: 'patte', libre: 1, m: m.id }); if (i > 0) this.toiles.push({ id: this.nid++, x, y, r: 66, t: 6 }); }); };
    this.boss(m, dt, o, [regard, serpents, queue, venin, regard, serpents]);
  },
});

/* ───── sceaux ───── les trois premiers existent partout, les autres seulement ici */
const SCEAUX = [
  { nom: 'Sceau jaune', c: '#ffe08a', n: 3, ici: 'Reste là pour allumer le sceau' },
  { nom: 'Sceau bleu', c: '#7fc0ff', n: 3, R: 120, act: 'Reste dans le cercle', ici: 'Reste là : il faudra ensuite rester dans le cercle' },
  { nom: 'Sceau rouge', c: '#ff6a78', n: 3, act: 'Tue des monstres autour', ici: 'Reste là : il faudra ensuite tuer des monstres autour' },
  { nom: 'Sceau voyageur', c: '#c79bff', n: 4, ici: 'Reste là : il s’enfuira deux fois', desc: 'Quand tu le touches, il s’enfuit tout près. Rattrape-le trois fois.', parade: 'Regarde la carte : sa nouvelle place y est toujours montrée.' },
  { nom: 'Sceau errant', c: '#ffa04a', n: 5, R: 130, act: 'Suis-le : il n’avance que près de toi', ici: 'Reste là : il faudra ensuite le suivre', desc: 'Réveillé, il part dans les couloirs. Il n’avance que si tu l’accompagnes.', parade: 'Dégage le chemin devant lui, sans t’éloigner.' },
  { nom: 'Sceau gardé', c: '#f4f0ff', n: 6, act: 'Bats ses gardes, puis le gardien', ici: 'Reste là : son gardien va sortir', desc: 'Un champion en sort avec ses gardes. Tant qu’ils vivent, rien ne le blesse vraiment.', parade: 'Garde ton sort pour lui.' },
  { nom: 'Sceau pur', c: '#5fe8d0', n: 8, R: 170, act: 'Reste dans le cercle sans être touché', ici: 'Reste là : il ne faudra pas être touché', desc: 'Il se remplit près de toi, mais chaque coup reçu le vide d’un tiers.', parade: 'Esquive avant de frapper : seule ta vie compte.' },
];
/* deux polygones qui tournent : chaque sorte a son nombre de côtés */
const cotesS = ty => SCEAUX[ty || 0].n;
{
  const P = Monde.prototype, ms0 = P.majSceau, al0 = P.allumer, et0 = P.etage, sp0 = P.special, mo0 = P.mortSpeciale, pas0 = P.pas, sa9 = salle9;
  P.sorteSceau = function (r) { return r.ent(0, 2); };
  P.majSceau = function (o, k, dt) {
    if (this.a('constel')) dt *= 1.6; const ty = o.ty || 0; if (ty < 3) return ms0.call(this, o, k, dt); const duo = this.nb - 1;
    if (!o.act) {
      o.av = borne((o.av || 0) + (k ? k * dt / .8 : -dt * .5), 0, 1); if (o.av < 1) return; o.av = 0;
      if (ty === 3) { o.nR = (o.nR ?? 3) - 1; if (o.nR <= 0) { o.av = 1; return this.allumer(o); } this.failleVers(o, 1.3 + this.pN * .24); this.fx('dispar', o.x, o.y); this.sauteSceau(o); this.maj(o); this.fx('secours', o.x, o.y); return; }
      o.act = 1; o.tS = 3; this.fx('assaut', o.x, o.y, { ty });
      if (ty === 4) this.cheminSceau(o); if (ty === 5) { const a = this.hz.n() * TAU, m = this.creer(this.especeElite(), o.x + Math.cos(a) * 60, o.y + Math.sin(a) * 60, { el: this.hz.ent(1, 6), chasse: 1, cd: 1, sceau: o.id }); m.pv = m.pvm = Math.round(m.pvm * (this.a('constel') ? 1.3 : 2.2) * (1 + .4 * duo)); m.r = Math.min(46, m.r * 1.35); m.df = 1.2; m.champ = 1; this.fx('rage', m.x, m.y); }
      if (ty === 6) { o.re = this.recuPres(o); this.failleVers(o, 1.5 + this.pN * .28); } this.maj(o); return;
    }
    o.tS -= dt; const S = SCEAUX[ty]; let n = 0; if (S.R) for (const p of this.j) if (!p.tombe && dist(p.x, p.y, o.x, o.y) < S.R) n++;
    if (ty === 4) {
      if (n) { let v = 112 * dt; while (v > 0 && o.iC < o.ch.length) { const [x, y] = o.ch[o.iC], d = dist(x, y, o.x, o.y); if (d <= v) { o.x = x; o.y = y; o.iC++; v -= d; } else { o.x += (x - o.x) / d * v; o.y += (y - o.y) / d * v; v = 0; } } const f = o.iC < o.ch.length ? 1 - dist(o.x, o.y, ...o.ch[o.iC]) / PAS : 0; o.av = borne((o.iC + f) / o.ch.length, .01, 1); }
      if (o.tS <= 0) { o.tS = n ? 4.2 : 7; this.failleVers(o, 1.3 + this.pN * .27); } if (o.iC >= o.ch.length) return this.allumer(o); return;
    }
    if (ty === 5) { const m = this.mo.find(q => q.sceau === o.id); if (!m) return this.allumer(o); m.dort = 0; o.av = borne(1 - m.pv / m.pvm, .01, .99); return; }
    const re = this.recuPres(o); if (re > o.re + .5) { o.av = Math.max(.01, o.av - .34); this.fx('dispar', o.x, o.y); } o.re = re; if (n) o.av = borne(o.av + dt / 8 * (1 + .35 * (n - 1)), .01, 1);
    if (o.tS <= 0) { o.tS = 3.6; if (this.mo.filter(m => !m.dort && dist(m.x, m.y, o.x, o.y) < 500).length < 5 + 2 * duo) this.failleVers(o, 1.2 + this.pN * .24); } if (o.av >= 1) this.allumer(o);
  };
  P.recuPres = function (o) { let s = 0; for (const p of this.j) s += p.recu || 0; return s; };
  P.sauteSceau = function (o) {
    const L = this.L, D = this.fluxDe(o), l = []; for (let i = 0; i < D.length; i++) if (D[i] >= 2 && D[i] <= 4) { const x = centre(i % L.n), y = centre(Math.floor(i / L.n)); if (!this.objets.some(q => q !== o && dist(q.x, q.y, x, y) < 110) && !this.pieges.some(q => dist(q.x, q.y, x, y) < 150)) l.push(i); }
    if (!l.length) return; const i = this.hz.choix(l); o.x = centre(i % L.n); o.y = centre(Math.floor(i / L.n)); if (!this.vu[i]) { this.vu[i] = 1; this.tous({ t: 'vu', l: [i] }); }
  };
  P.cheminSceau = function (o) {
    const L = this.L, D = this.fluxDe(o), l = []; for (const e of [6, 5, 4, 3, 2, 1]) { for (let i = 0; i < D.length; i++) if (D[i] === e && !this.objets.some(q => q !== o && dist(q.x, q.y, centre(i % L.n), centre(Math.floor(i / L.n))) < 110)) l.push(i); if (l.length) break; }
    o.iC = 0; o.ch = []; if (!l.length) { o.ch.push([o.x, o.y]); return; } let i = this.hz.choix(l), g = 0; while (D[i] > 0 && g++ < 20) { const c = i % L.n, k = Math.floor(i / L.n); o.ch.unshift([centre(c), centre(k)]); let s = -1; for (let d = 0; d < 4; d++) if (L.ouvert(c, k, d)) { const j = L.id(c + DIRS[d][0], k + DIRS[d][1]); if (D[j] < D[i]) { s = j; break; } } if (s < 0) break; i = s; }
  };
  P.maj = function (o) { this.tous({ t: 'maj', o: { id: o.id, on: o.on, act: o.act, c: o.c, de: o.de, ...((o.ty || 0) > 2 ? { x: o.x, y: o.y, nR: o.nR } : {}) } }); };
  /* étage aux nombreux sceaux : tous allumés, une belle arme apparaît */
  P.allumer = function (o) { al0.call(this, o); if (this.a('constel') && !this.objets.some(q => q.k === 'sceau' && !q.on)) { this.gagne(rente(this.prof)); this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA, 1, 2 * this.chance), x: o.x + 70, y: o.y }); this.ajoute({ k: 'coeur', x: o.x, y: o.y }); } };
  P.special = function (P0) {
    const s = sp0.call(this, P0); if (this.mode !== 'infini' || P0 < 4 || P0 % 5 === 0 || this.demo) return s; const r = new Hasard(this.graine + ':spi:' + P0), n = r.n(); return n < .1 && !LIEUX[this.lieu].sansSceau ? 'constel' : n > .91 && P0 > 6 ? 'errant' : s;
  };
  /* un maître affaibli rôde : le vaincre n'est pas obligé, mais rapporte sa relique */
  P.etage = function (...a) {
    const q = et0.apply(this, a); if (!this.a('errant')) return q; const L = this.L, D = this.Dd, l = []; let mx = 0; for (let i = 0; i < D.length; i++) if (D[i] < 9999) mx = Math.max(mx, D[i]); for (let i = 0; i < D.length; i++) if (D[i] < 9999 && D[i] >= mx * .55) l.push(i);
    if (l.length) { const i = this.hz.choix(l), b = this.creer(this.hz.choix(['minotaure', 'roi', 'cavalier', 'scorpion', 'eteigneur', ...['mante', 'gorgone', 'sphinx', 'croco', 'faucheuse', 'samourai', 'fenrir'].filter(k => this.permis('mo', k))]), centre(i % L.n), centre(Math.floor(i / L.n)), { dort: 1 }); b.pv = b.pvm = Math.round(b.pvm * .5 * (1 + .75 * (this.nb - 1))); } return q;
  };
  P.mortSpeciale = function (m) {
    mo0.call(this, m); if (MONSTRES[m.k].boss) return; if (this.a('ames')) { const p = this.proche(m); if (p && dist(p.x, p.y, m.x, m.y) < 460) this.soigne(p, 3); }
  };
  P.pas = function (dt) {
    pas0.call(this, dt); if (this.fini || !this.a('orage')) return; this.tOr = (this.tOr ?? 3) - dt; if (this.tOr > 0) return; this.tOr = 2.1 / Math.sqrt(this.nb); const v = this.vivants(); if (!v.length) return; const p = this.hz.choix(v), a = this.hz.n() * TAU, d = this.hz.entre(0, 150);
    this.danger({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 66, t: 1.05, d: .2, dmg: this.dg(null, 20), k: 'explo', libre: 1 });
  };
  /* ───── pièges ───── */
  salle9 = function (k, x, y, w, P, r, aj) {
    const ph = r.n() * 9, se = r.chance(.5) ? 1 : -1;
    if (k === 'pendule') { for (const [a0, l, g, v] of [[0, w / 2 - 12, 20, .5 + Math.min(.4, P * .02)], [1, w / 2 * .62, 28, -.9 - Math.min(.6, P * .03)]]) aj({ k, x, y, l, w: g, v: v * se, a0, ph }); return 1; }
    if (k === 'etau') { const h = r.chance(.5), per = Math.max(3, 4.6 - P * .06); for (const a0 of [1, -1]) aj({ k, x, y, dx: h ? 1 : 0, dy: h ? 0 : 1, a0, l: w / 2, w: w - 4, per, ph }); return 1; }
    if (k === 'comete') { const per = Math.max(2.1, 3.2 - P * .05); for (let i = 0; i < 2; i++) aj({ k, x, y, l: w / 2 - 32, r: 30, per, a0: i * 71, ph: ph + i * per / 2 }); return 1; }
    return sa9(k, x, y, w, P, r, aj);
  };
}
Object.assign(PIEGES, {
  pendule: { nom: 'Grande horloge', ico: 'chrono', c: '#ffd98a', desc: 'Deux aiguilles tranchantes tournent en sens contraire.', parade: 'La petite va vite mais ne touche pas les bords.' },
  etau: { nom: 'Étau', ico: 'presse', c: '#e0b0a0', desc: 'Deux murs à pointes se referment sur la salle.', parade: 'Il reste toujours un passage au milieu.' },
  comete: { nom: 'Météores', ico: 'flamme', c: '#ff9a5a', desc: 'Une roche en feu traverse la salle, chaque fois dans un autre sens.', parade: 'Une ligne montre son chemin : quitte-la.' },
  arc: { nom: 'Arc de foudre', ico: 'foudre', c: '#9ad8ff', desc: 'Deux bornes se renvoient la foudre et barrent le couloir.', parade: 'Passe dès que l’éclair s’éteint.' },
});
const PIEGES_INF = ['pendule', 'etau', 'comete', 'arc'];
Object.assign(SALLES9, { pendule: 1, etau: 1, comete: 1 });
/* seulement dans les profondeurs (et dans les démonstrations du carnet) */
const poidsInf = (M, q, l) => { if (M.tousP || M.mode === 'infini') for (const k of l[0] === 'arc' ? PIEGES_COUL : PIEGES_SALLE) if (M.permis('pieges', k)) q[k] = M.neufQ === 'pieges:' + k ? 900 : 3; return q; };
Object.assign(FORMES9, {
  pendule(q, t) { return { on: 1, pre: 0, f: 'r', x: q.x, y: q.y, a: t * q.v, l: q.l, w: q.w }; },
  etau(q, t) { const c = t % q.per, d = q.per - 1.7, H = q.l - 62, u = c < d ? 0 : c < d + .3 ? (c - d) / .3 : c < d + 1 ? 1 : 1 - (c - d - 1) / .7; return { on: u > .02 && c < d + 1.02 ? 1 : 0, pre: c > d - .9 && c <= d ? (c - d + .9) / .9 : 0, f: 'r', x: q.x - q.dx * q.l * q.a0, y: q.y - q.dy * q.l * q.a0, a: Math.atan2(q.dy * q.a0, q.dx * q.a0), l: 14 + u * (H - 14), w: q.w, u, H }; },
  comete(q, t) { const n = Math.floor(t / q.per), c = t - n * q.per, h = Math.sin((n + q.a0) * 127.1) * 43758.5, a = (h - Math.floor(h)) * TAU, e = Math.sin((n + q.a0) * 311.7) * q.l * .45, d = Math.sqrt(q.l * q.l - e * e), D = q.per - .95, u = (c - .95) / D, s = -d + 2 * d * borne(u, 0, 1), C = Math.cos(a), S = Math.sin(a); return { on: u > 0 && u < 1 ? 1 : 0, pre: c < .95 ? c / .95 : 0, f: 'c', x: q.x + C * s - S * e, y: q.y + S * s + C * e, r: q.r, a, d, e, u }; },
  arc(q, t) { const c = t % q.per, d = q.per - 1.15; return { on: c > d ? 1 : 0, pre: c > d - .7 && c <= d ? (c - d + .7) / .7 : 0, f: 'r', x: q.x - q.dx * CEL / 2, y: q.y - q.dy * CEL / 2, a: Math.atan2(q.dy, q.dx), l: CEL, w: 30 }; },
});
/* ───── altérations ───── inf : seulement en Infini */
Object.assign(ALTER, {
  orage: { nom: 'Orage', ico: 'foudre', c: '#9ad8ff', inf: 1, desc: 'La foudre tombe près de vous. Un cercle la précède.' },
  verglas: { nom: 'Verglas', ico: 'givre', c: '#bfe8ff', inf: 1, desc: 'Le sol glisse : freine plus tôt.' },
  ames: { nom: 'Âmes', ico: 'coeur', c: '#ffa8c8', inf: 1, desc: 'Chaque monstre vaincu te rend un peu de vie.' },
  constel: { nom: 'Constellation', ico: 'sceau', c: '#ffe08a', inf: 1, desc: 'Beaucoup de sceaux, plus rapides. Tous allumés, une arme apparaît.' },
  errant: { nom: 'Maître errant', ico: 'cornes', c: '#ff8f9a', inf: 1, desc: 'Un maître affaibli rôde. Le vaincre donne une relique.' },
});
const ALTER_I = [...ALTER_H, 'orage', 'verglas', 'ames'];
/* corps mesurés sur les dessins par outils/planche.js (mesure), en centièmes du rayon */
for (const s of 'mammouth:-64,-2,84;48,16,74;109,7,46;34,-43,49;-107,52,40;127,-34,23;166,14,17;-155,14,17;116,36,34;155,66,13;157,-55,13;-80,-52,42;177,75,12;182,-61,12;73,73,25;186,23,12;200,-59,10;200,73,9;-100,75,24;216,66,9;216,-52,9;198,36,9;227,-43,9;141,59,15;-66,-89,12;227,59,7;170,-59,12;236,-32,6;-45,0,81;-127,7,31;145,-50,13;164,70,13;186,75,10;-161,7,12;232,52,6;73,86,15|mante:-107,-2,52;-25,0,34;20,2,26;73,5,23;116,5,23;-123,-2,49;-73,-2,46;109,-66,16;102,75,16;-184,7,16;136,-59,13;84,39,12;132,73,13;86,-32,12;161,-55,10;161,68,10;45,2,21;207,-30,10;189,-43,10;91,52,12;116,30,12;95,-48,11;116,-16,14;218,-14,9;216,34,9;189,57,9;205,48,9;136,7,12;-164,-27,12;-152,9,29;177,-50,10;175,64,9;148,70,10;116,75,14;27,39,7;-25,41,7;77,-18,12;223,0,7;-20,-39,7;220,20,7;-45,-91,7;59,-82,7;-39,-77,7;-32,-64,7;-27,-52,7;39,-48,7;32,-36,7;30,50,7;-32,55,7;-48,89,7;50,-66,6;32,61,6;-36,66,6;36,75,6;-43,77,6;39,86,6;125,-64,14;143,-59,12;43,-57,6;195,-39,10;27,-30,7;77,27,12;214,-23,10;55,-75,6;223,14,6;25,32,7;-50,-98,6;195,52,9;209,41,9;-20,32,8;-36,-73,7;-25,-48,7;82,5,19;34,66,6|tortue:-18,0,107;7,0,106;143,9,28;-98,100,26;98,91,23;80,-105,23;-59,-98,28;-177,18,19;125,105,21;-127,11,19;173,9,15;130,7,28;-152,14,12;82,77,26;-25,0,105;91,-107,19;68,-89,24;114,105,22;0,-111,6;-105,-75,6;-134,-11,6;-61,102,6;16,109,6;-23,111,6;120,36,6;-118,55,6;189,11,6;-91,102,22|roc:-5,11,66;9,-93,54;9,95,55;-107,2,47;7,166,42;7,-157,44;84,5,28;23,-193,32;27,207,28;-2,-55,59;118,5,14;-2,61,57;36,-211,20;43,2,36;-116,32,25;-114,-27,25;45,227,12;14,186,37;134,2,9;5,157,43;50,-230,7;-159,2,6;-11,-200,7;-89,2,39;-9,45,55;100,2,21;-152,20,6;32,236,6|gorgone:-2,7,51;-70,-5,30;5,-50,25;-116,-7,21;25,73,20;18,5,44;-9,59,23;70,-77,15;-143,11,16;39,89,19;45,-86,14;89,80,12;98,-66,12;66,89,12;30,-73,12;-45,7,35;59,-18,12;-93,-11,26;41,27,21;61,-45,9;-7,-59,19;-164,20,9;86,-52,7;89,-30,7;105,-30,7;68,30,7;107,80,7;118,-30,7;116,-66,7;43,-41,7;95,34,7;57,50,7;-57,-50,7;77,-25,7;-43,68,7;86,-73,12;-36,52,7;66,59,7;41,52,7;61,-59,6;-177,16,6;77,64,6;52,-50,7;-43,-39,6;-127,0,19;0,-82,6;73,-50,6;-7,86,6;59,-36,7;11,-5,45;77,84,12;-50,-45,6;-39,-34,6;75,30,6;-39,59,6;84,66,7;52,91,14;23,-64,15;-182,14,6;-150,16,13;-5,18,46;-173,23,6;57,-89,8;98,-30,6;70,-20,8;59,55,7'.split('|')) { const [k, v] = s.split(':'); CORPS[k] = v.split(';').map(q => q.split(',').map(n => n / 100)); }
