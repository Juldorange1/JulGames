/* Affrontement : deux équipes, un cristal chacune. On gagne en détruisant le cristal d'en face, ou quand tous les adversaires sont à terre en même temps.
   Toutes les armes et tous les sorts sont écrits pour blesser des « monstres ». Ici, chaque joueur a donc une doublure dans la liste des
   monstres, et chaque action se joue « chez » une équipe : elle n'y voit que les doublures d'en face, ses propres tirs et ses propres zones.
   Un coup sur une doublure est envoyé au vrai joueur, dont l'appareil décide comme toujours : touché, esquivé ou bloqué. */
'use strict';
Object.assign(MONSTRES, {
  rival: { nom: 'Adversaire', r: R_J, pv: 1, v: 0, dmg: 0, pts: 0, c: '#ff6a5a', prof: 999, desc: 'Un joueur de l’autre équipe.', parade: '' },
  cristal: { nom: 'Cristal', r: 36, pv: 1, v: 0, dmg: 0, pts: 0, boss: 1, c: '#9fd0ff', prof: 999, desc: 'Détruis-le pour gagner.', parade: '' },
});
/* dégâts pour mettre à terre un joueur en pleine forme (1 contre 1, 2 contre 2), vie d'un cristal, moment où les deux cristaux se fendent */
const DUEL = { /* terrain : passages en plus, paires de salles en plus (1, 2, 3 par équipe), part des piliers */ boucles: 2.5, salles: [2, 4, 6], piliers: .4, /* objectifs immobiles, normaux ou rapides ; paires de pièges (1, 2, 3 par équipe) et part de vie qu'un piège enlève */ vit: [0, 1, 1.8], pieges: [2, 3, 4], pDeg: .15, pv: { cristal: [5800, 3500, 3200], ballon: [7600, 4500, 4100], gemmes: [6800, 4100, 3700] }, cri: [5200, 9000, 12500], /* gemmes : pour gagner, secondes avant qu'une gemme portée retombe, secondes entre deux par source (3 contre 3 : plus vite), × à plusieurs objectifs, rayon et vitesse d’une source, combien au plus près d'elle et en tout, dégâts perdus par gemme */ gem: { but: 6, tient: 10, t: 9, t3: 1.2, plus: .8, r: 72, v: 40, pres: 3, sol: 9, mal: .2 }, /* plusieurs objectifs ensemble : des cristaux moins solides */ criDeux: .7, /* chaque minute de partie, part de vie (joueurs, cristaux) et de temps de pose en moins ; plancher */ use: .12, useMin: .4, /* 2 contre 2 : vie et force des bots de l'équipe d'en face quand un joueur est seul avec un bot */ aide: [.88, .92], fend: 75, manches: 2, entre: 3, /* fin de manche : secondes d'animation avant les statistiques */ scene: 2, /* quatre niveaux de bots : précision, réaction, attaques qu'il ne voit pas, bonds réussis, hésitations ; aide : part de l'allègement donné à l'équipe qui a plus de bots */ niveaux: [{ nom: 'Débutant', c: '#8fd68a', niv: .22, rt: .48, rate: .55, bond: .02, hum: 1.35, aide: 1 }, { nom: 'Confirmé', c: '#ffcf5a', niv: .62, rt: .26, rate: .24, bond: .18, aide: .5 }, { nom: 'Expert', c: '#ff7a5a', niv: 1, rt: .08, rate: .025, bond: .85, hum: .4, aide: 0 }, /* aucune erreur, mais ni plus de vie, ni plus de force, et il ne voit pas à travers les murs */ { nom: 'Parfait', c: '#d79bff', niv: 1, rt: 0, rate: 0, bond: 1, hum: 0, aide: 0, parf: 1 }], rmax: 2, bot: [1, 1], rdv: [13, 7], retour: 9, jauge: 3000, niv: .55, porte: .64, vCri: [98, 66], vBut: 44, vArm: 58, but: 66, allume: 8, pose: 2.6, /* part de vie perdue qui fait lâcher la flamme (1 contre 1, en équipe) ; un bot la lâche plus vite ; secondes avant de pouvoir la reprendre */ lache: [.14, .09, .08], lacheB: .8, reprend: 1.6, soin: .5, cl: { rempart: 1.31, furie: 1.48, eclair: .92, heraut: .69, temps: 1.26, rien: 1 }, /* contre un cristal, toutes les classes font à peu près les mêmes dégâts */ clC: { rempart: .68, furie: .93, eclair: 1.12, heraut: .76, temps: 1.18, rien: 1 } };
/* force de chaque arme entre joueurs : un joueur bouge et se cache bien mieux qu'un monstre (mesuré par outils/duels.js) */
const FORCE_D = { poings: 0.5, fouet: 0.52, lance: 0.65, aimant: 0.65, katana: 0.66, aiguille: 0.69, lentille: 0.7, griffes: 0.76, lamevol: 0.77, lucioles: 0.78, tromblon: 0.79, marteau: 0.83, faux: 0.83, arc: 0.86, foudre: 0.87, chaine: 0.88, dagues: 0.95, epee: 1.01, cor: 1.03, prisme: 1.05, gravite: 1.05, fleau: 1.07, bombes: 1.5, trident: 1.12, graines: 1.2, bouclier: 1.2, tambour: 1.27, flammes: 2.2, rapiere: 1.31, revolver: 1.33, ricochet: 1.38, meteore: 1.54, fronde: 1.78, javelot: 1.86, mines: 1.9, fil: 1.9, cartes: 1.9, disque: 1.9, givre: 1.9, bulles: 1.9, boomerang: 1.9, guidee: 1.9, toupie: 1.9, paratonnerre: 1.9 };
/* formes de terrain : [largeur, hauteur, place du camp bleu]. Le camp rouge est toujours exactement à l'opposé */
const FORMES_D = [[[7, 5, 'ouest'], [7, 5, 'coin'], [5, 7, 'nord'], [7, 5, 'bas'], [7, 7, 'nord'], [7, 7, 'coin'], [9, 5, 'milieu'], [5, 7, 'coin']], [[9, 5, 'ouest'], [9, 5, 'coin'], [7, 7, 'nord'], [9, 7, 'coin'], [9, 7, 'ouest'], [9, 5, 'bas'], [7, 9, 'nord'], [7, 7, 'bas']], /* 3 contre 3 : un peu plus grand */ [[11, 7, 'ouest'], [11, 7, 'coin'], [9, 9, 'nord'], [9, 9, 'coin'], [11, 7, 'bas'], [9, 9, 'ouest'], [9, 11, 'nord'], [11, 9, 'coin']]];
/* salle du camp, case du camp, côté où l'on apparaît */
const CAMPS_D = {
  ouest: (n, m) => [{ c: 0, l: (m >> 1) - 1, w: 2, h: 3 }, [0, m >> 1], [1, 0]], nord: n => [{ c: (n >> 1) - 1, l: 0, w: 3, h: 2 }, [n >> 1, 0], [0, 1]],
  coin: () => [{ c: 0, l: 0, w: 2, h: 2 }, [0, 0], [1, 0]], bas: (n, m) => [{ c: 0, l: m - 2, w: 2, h: 2 }, [0, m - 1], [0, -1]], milieu: (n, m) => [{ c: 1, l: 0, w: 2, h: 2 }, [1, 0], [0, 1]],
};
/* au centre : grande salle, croix, couloir dans un sens ou dans l'autre, ou simple case */
const CENTRES_D = [[[-1, -1, 3, 3]], [[-1, 0, 3, 1], [0, -1, 1, 3]], [[-2, 0, 5, 1]], [[-1, -1, 2, 2], [0, 0, 2, 2]], [[-1, -1, 3, 1], [-1, 1, 3, 1], [0, -1, 1, 3]]];
const EQUIPE = [{ nom: 'Équipe bleue', c: '#62b4ff', j: ['#62b4ff', '#7ff0e0', '#8d8bff'], n: ['Bleu', 'Turquoise', 'Indigo'] }, { nom: 'Équipe rouge', c: '#ff6a5a', j: ['#ff6a5a', '#ffb04a', '#ff86bd'], n: ['Rouge', 'Orange', 'Rose'] }];
const EQ_MAX = 3, GEM_R = 13;
/* les façons de gagner, à combiner comme on veut, en plus de mettre toute l'équipe d'en face à terre */
const DUELS = {
  cristal: { nom: 'Cristaux', dit: 'brise leur cristal', ico: 'cristal', c: '#9fd0ff', regle: 'Détruis le cristal d’en face, qui bouge sans arrêt.' },
  ballon: { nom: 'Ballon-lanterne', dit: 'pose la flamme chez eux', ico: 'flamme', c: '#ffb457', regle: 'Porte la flamme dans le camp d’en face.' },
  gemmes: { nom: 'Gemmes', dit: 'réunis 6 gemmes', ico: 'gemme', c: '#5ff0a8', regle: 'Porte 6 gemmes à la fois. Chacune retombe après 10 s.' },
};
/* objectifs actifs d'une partie : « cristal+gemmes ». « deux » vient des anciennes sauvegardes */
const objD = T => { const l = Object.keys(DUELS).filter(k => T === 'deux' ? k !== 'gemmes' : String(T || '').split('+').includes(k)); return l.length ? l : ['cristal']; };
const infoD = T => { const l = objD(T).map(k => DUELS[k]); if (l.length < 2) return l[0]; const j = (l, m) => l.slice(0, -1).join(', ') + m + l[l.length - 1], r = j(l.map(q => q.dit), ' ou ') + '.', n = l.map(q => q.nom.replace('-lanterne', '').toLowerCase()); return { nom: (n => n[0].toUpperCase() + n.slice(1))(j(n, ' et ')), ico: 'duel', c: '#c79bff', regle: r[0].toUpperCase() + r.slice(1) }; };
/* composition des équipes : [[0, 'b3'], [1]] = le premier joueur et un bot Parfait contre le deuxième. Le chiffre est le niveau du bot. h : nombre d'humains présents */
const estB = x => typeof x === 'string' && x[0] === 'b', nivB = x => x[1] ? +x[1] : 1;
function duelCompo(h, c) {
  const vu = new Set(), R = [0, 1].map(e => ((c || [])[e] || []).filter(x => estB(x) || x < h && !vu.has(x) && vu.add(x)).map(x => estB(x) ? 'b' + nivB(x) : x).slice(0, EQ_MAX)), hum = l => l.filter(x => !estB(x)).length; let neuf = 0;
  for (let i = 0; i < h; i++) if (!R[0].includes(i) && !R[1].includes(i)) { neuf = 1; const [a, b] = hum(R[0]) <= hum(R[1]) ? [0, 1] : [1, 0], e = R[a].some(estB) || R[a].length < EQ_MAX ? a : b, k = R[e].findIndex(estB); if (k >= 0) R[e][k] = i; else R[e].push(i); }
  for (const e of [0, 1]) if (!R[e].length) R[e].push('b1'); if (neuf && h > 1 && R[0].length !== R[1].length) R[R[0].length < R[1].length ? 0 : 1].push('b1'); return R;
}
/* l'allègement d'un bot : son équipe y a droit, et son niveau dit combien */
const aideD = (M, p) => p.robot && M.aid && M.aid[p.eq] ? nivD(p.nvB).aide : 0;
/* la partie s'use : la vie maximale de tous baisse à chaque minute, chacun garde la même part de sa vie */
const useD = (p, u) => { const n = Math.round((p.pvB = p.pvB || p.pvm) * u); if (n === p.pvm) return; if (!p.tombe) p.pv = Math.max(1, Math.min(n, p.pv * n / p.pvm)); p.pvm = n; };
/* un bot d'affrontement, au niveau choisi */
const nivD = n => DUEL.niveaux[n] || DUEL.niveaux[1], botDuel = n => { const { niv, rt, rate, bond, hum, parf } = nivD(n); return Object.assign(new Robot(niv), { rt, rate, bond, hum, parf }); };
const cacheDe = (M, moi, p) => p.eq !== moi.eq && !p.tombe && actif(M, p, 'voile') && dist(p.x, p.y, moi.x, moi.y) > 110;
{ const P = Monde.prototype, pas0 = P.pas, eta0 = P.etage, fr0 = P.frapper, act0 = P.action, ren0 = P.renvoyer, dan0 = P.danger, pou0 = P.pouvoir, plac0 = P.placer, soi0 = P.soigne, sde0 = P.soinDe; Object.assign(P, {
  ob(k) { return objD(this.duT).includes(k); },
  eqDe(o) { const id = o.p || o.pj || o.suit; if (!id) return -1; const p = (this.jT || this.j).find(q => q.id === id); return p ? p.eq : -1; },
  /* joue f chez l'équipe e. adv : les tirs et les zones d'en face sont là aussi, marqués, pour pouvoir les parer, les renvoyer ou les éviter */
  chezEq(e, f, adv) {
    if (this.mode !== 'duel' || this.eqC !== undefined) return f();
    const G = { mo: this.mo, tirs: this.tirs, dangers: this.dangers, zones: this.zones, j: this.j, plus: this.plus }, S = {}, A = []; this.jT = G.j; this.moT = G.mo; this.eqC = e;
    S.mo = G.mo.filter(m => m.eq !== e); S.j = G.j.filter(p => p.eq === e); S.plus = []; for (const k of ['tirs', 'dangers', 'zones']) { S[k] = G[k].filter(o => this.eqDe(o) === e); if (adv && k !== 'zones') for (const o of G[k]) if (o.ami && this.eqDe(o) !== e) { o.ami = 0; o.adv = 1; A.push(o); S[k].push(o); } }
    this.zAdv = adv ? G.zones.filter(z => this.eqDe(z) !== e) : []; const D = {}; for (const k in S) { D[k] = new Set(S[k]); this[k] = S[k]; }
    try { return f(); } finally {
      for (const o of A) { o.adv = 0; if (this.eqDe(o) !== e) o.ami = 1; }
      for (const z of this.plus) z.eq = e; for (const k in S) { const N = new Set(this[k]); this[k] = G[k].filter(o => !D[k].has(o) || N.has(o)).concat(this[k].filter(o => !D[k].has(o))); } this.eqC = undefined; this.jT = this.moT = null; this.zAdv = [];
    }
  },
  /* à l'écran : les tirs d'en face ont l'air dangereux, les doublures ne se dessinent pas, un adversaire voilé disparaît */
  montrer(moi, f) {
    if (this.mode !== 'duel' || !moi) return f(); const mo = this.mo, j = this.j, A = []; for (const o of [...this.tirs, ...this.dangers]) if (o.ami && this.eqDe(o) !== moi.eq) { o.ami = 0; A.push(o); }
    this.cris = mo.filter(m => m.k === 'cristal'); this.poserCri(this.cris); this.poserFla(); this.mo = []; if (!this.demo) this.j = j.filter(p => p === moi || !cacheDe(this, moi, p)); try { return f(); } finally { this.mo = mo; this.j = j; for (const o of A) o.ami = 1; }
  },
  etage() {
    if (this.mode !== 'duel') return eta0.call(this); this.prof++; this.sc = this.sc || [0, 0]; this.us = this.us || 1; for (const p of this.j) useD(p, this.us); this.entr = 0; this.fendu = 0; this.vide(); this.tEt = 0; this.souffle = 0; const r = this.r = new Hasard(this.graine + ':duel' + this.prof), T0 = [0, 1].map(e => this.j.filter(p => p.eq === e).length), deux = this.j.length > 2, trois = this.j.length > 4, taille = q => Math.min(3, Math.max(1, q)) - 1; let L;
    /* chaque manche a son terrain : taille, place des camps, salles et piliers changent. Jamais deux fois la même forme de suite */
    const F = r.choix(FORMES_D[trois ? 2 : deux ? 1 : 0].filter(f => f !== this.fmD)), [n, m, cp] = F, h = m >> 1, g = n >> 1; this.fmD = F;
    const li0 = this.lieu; this.lieu = r.choix(['crypte', 'biblio', 'arsenal', 'palais', 'cerisier', 'temple', 'jardin', 'corail', 'ruche', 'champi'].filter(k => LIEUX[k] && !LIEUX[k].glisse && !LIEUX[k].rebond && !LIEUX[k].feu && k !== li0));
    /* terrain exactement pareil pour les deux camps : une moitié est l'autre moitié retournée */
    let CA, MI; for (let k = 0; k < 400; k++) {
      L = Laby.creer(n, m, r, { salles: 0, boucles: DUEL.boucles, fissures: .001 }); const N = L.t.length; for (let i = 0; i < N >> 1; i++) L.t[N - 1 - i] = L.t[i];
      CA = CAMPS_D[cp](n, m); MI = r.choix(CENTRES_D); const [cs, cc] = CA, rot = s => ({ c: n - s.c - s.w, l: m - s.l - s.h, w: s.w, h: s.h }); L.salles = [cs, rot(cs), ...MI.map(([a, b, w, q]) => ({ c: g + a, l: h + b, w, h: q }))]; /* et des salles de plus, face à face, pour un terrain dégagé */ for (let u = 0, N = DUEL.salles[trois ? 2 : deux ? 1 : 0]; u < N; u++) { const w = r.ent(1, 2), q = w === 1 ? 2 : r.ent(1, 2), s = { c: r.ent(0, n - w), l: r.ent(0, m - q), w, h: q }; L.salles.push(s, rot(s)); } for (const s of L.salles) for (let j = 2 * s.l + 1; j < 2 * (s.l + s.h); j++) for (let i = 2 * s.c + 1; i < 2 * (s.c + s.w); i++) L.set(i, j, SOL);
      /* un bout de mur tout seul ne sert qu'à gêner : on l'enlève, des deux côtés */
      for (let j = 2; j < L.H - 2; j += 2) for (let i = 2; i < L.W - 2; i += 2) if (L.get(i, j) !== SOL && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => L.get(i + a, j + b) === SOL)) L.set(i, j, SOL);
      /* pas de ligne de tir directe d'un camp à l'autre, un trajet ni trop court ni trop long, et au moins deux sorties par camp */
      L.v++; const [c, l] = cc, D = L.distances([cc]), d = D[L.id(n - 1 - c, m - 1 - l)], lo = trois ? 8 : deux ? 7 : 5; let so = 0; for (let y = cs.l; y < cs.l + cs.h; y++) for (let x = cs.c; x < cs.c + cs.w; x++) for (let k = 0; k < 4; k++) { const a = x + DIRS[k][0], b = y + DIRS[k][1]; if (L.dedans(a, b) && !(a >= cs.c && a < cs.c + cs.w && b >= cs.l && b < cs.l + cs.h) && L.ouvert(x, y, k)) so++; }
      if (!D.includes(9999) && so > 1 && d >= lo && d <= lo + 6 && !L.vue(centre(c), centre(l), centre(n - 1 - c), centre(m - 1 - l))) break;
    }
    { const [, [c, l], [dx, dy]] = CA, X = L.n * PAS + MUR, Y = L.m * PAS + MUR; this.cp = [{ x: centre(c), y: centre(l), dx, dy }, { x: X - centre(c), y: Y - centre(l), dx: -dx, dy: -dy }]; /* la moitié de chaque équipe : les cases plus proches de son camp que de l'autre */ const A = L.distances([[c, l]]), B = L.distances([[n - 1 - c, m - 1 - l]]); this.moi2 = [[], []]; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const i = L.id(x, y); if (A[i] < B[i]) this.moi2[0].push([x, y]); else if (B[i] < A[i]) this.moi2[1].push([x, y]); } }
    this.L = L; this.vu = new Uint8Array(n * m).fill(1); this.flux = new Map(); this.flV = {}; this.dep = { x: centre(n >> 1), y: centre(h) }; this.tRdv = 0; this.lant = { x: this.dep.x, y: this.dep.y, g: 0 }; this.sceaux = 0; this.huile = 110; this.tLim = 0; this.tVag = 0; this.tC = 12; this.tA = 4; this.gag = undefined;
    /* quelques piliers, toujours en face l'un de l'autre */
    const me = [], X = L.n * PAS + MUR, Y = L.m * PAS + MUR, pil = (x, y) => { for (const [a, b] of [[x, y], [X - x, Y - y]]) me.push({ k: 'colonne', x: a, y: b, r: 29, hx: 20, hy: 20, a: 0, s: 1 }); }; { const vus = new Set(); for (const s of L.salles) for (let j = s.l + 1; j < s.l + s.h; j++) for (let i = s.c + 1; i < s.c + s.w; i++) vus.add(i + ',' + j); /* un pilier là où quatre cases ouvertes se touchent, souvent */ for (const q of vus) { const [i, j] = q.split(',').map(Number); vus.delete(q); vus.delete((n - i) + ',' + (m - j)); if (r.chance(DUEL.piliers)) pil(i * PAS + MUR / 2, j * PAS + MUR / 2); } } L.meubler(me);
    /* seul contre deux : on tient aussi longtemps que dans un duel */
    { const O = objD(this.duT); this.duT = O.join('+'); this.pvD = T0.map(q => O.reduce((s, k) => s + DUEL.pv[k][taille(q)], 0) / O.length); } this.ballon = null; /* 2 contre 2 : l'équipe qui a plus de bots que celle d'en face a des bots un peu moins forts */ { const nb = e => this.j.filter(p => p.eq === e && p.robot).length; this.aid = [0, 1].map(e => T0[0] > 1 && T0[1] > 1 && nb(e) > nb(1 - e) ? 1 : 0); }
    if (this.ob('ballon')) { for (const e of [0, 1]) this.objets.push({ id: this.nid++, k: 'but', eq: e, x: this.cp[e].x, y: this.cp[e].y, r: DUEL.but }); this.objets.push({ id: this.nid++, k: 'flamme', x: this.dep.x, y: this.dep.y }); this.ballon = { x: this.dep.x, y: this.dep.y, vx: 0, vy: 0, p: 0, t: 0, pret: DUEL.allume, av: 0, bl: 0 }; }
    /* avec le ballon, chaque cristal part un peu à côté de son camp, au même endroit des deux côtés */ let pc = this.cp; if (this.ob('ballon')) { const C = this.cp[0], D = L.distances([CA[1]]), l = this.moi2[0].filter(([a, b]) => D[L.id(a, b)] < 5 && dist(centre(a), centre(b), C.x, C.y) > 190 && dist(centre(a), centre(b), C.x + C.dx * 128, C.y + C.dy * 128) > 150); if (l.length) { const [a, b] = r.choix(l); pc = [{ x: centre(a), y: centre(b) }, { x: centre(n - 1 - a), y: centre(m - 1 - b) }]; } }
    if (this.ob('gemmes')) this.poserSources(r); for (const p of this.j) { p.gem = 0; p.gemL = []; }
    if (this.ob('cristal')) for (const e of [0, 1]) { const v = DUEL.cri[taille(T0[1 - e])] * (objD(this.duT).length > 1 ? DUEL.criDeux : 1) * this.us, { x, y } = pc[e]; this.mo.push({ id: this.nid++, k: 'cristal', eq: e, lien: e, x, y, a: 0, r: MONSTRES.cristal.r, pv: v, pvm: v, s: 'va', t: 0, v: 0, vx: 0, vy: 0, eto: 0, brul: 0, fr: 0, nf: 0, dort: 0, cd: 0 }); this.objets.push({ id: this.nid++, k: 'cristal', eq: e, x, y }); }
    this.pieges = this.duP ? this.piegesD(r, DUEL.pieges[trois ? 2 : deux ? 1 : 0], CA[1], 2 + MI.length) : [];
    this.syncDuel(); for (const p of this.j) { p.dM = this.chifD(p); p.hist = []; p.chg = 0; p.pouB = 0; p.relT = 0; } this.tous({ t: 'etage', ...this.photo() }); for (const p of this.j) { p.nt0 = { r: 0, f: 0 }; this.placer(p, 0, 0, true); }
  },
  /* place de départ (et de retour) : devant le camp, du côté de la salle */
  camp(p) { const C = this.cp[p.eq], l = this.j.filter(q => q.eq === p.eq), s = (l.indexOf(p) - (l.length - 1) / 2) * (l.length > 2 ? 76 : 148), q = { x: C.x + C.dx * 128 - C.dy * s, y: C.y + C.dy * 128 + C.dx * s }; this.L.pousse(q, R_J + 2); return q; },
  placer(p, x, y, debut) { if (this.mode !== 'duel') return plac0.call(this, p, x, y, debut); const q = this.camp(p); this.ev(p.id, { t: 'place', x: q.x, y: q.y, debut, arm: debut && this.prof > 1 ? 1 : 0 }); },
  /* les doublures suivent les joueurs */
  syncDuel() {
    for (const [i, p] of this.j.entries()) { let m = this.mo.find(q => q.k === 'rival' && q.pid === p.id); if (!m) { m = { id: this.nid++, k: 'rival', pid: p.id, r: R_J, s: 'va', t: 0, v: 0, vx: 0, vy: 0, eto: 0, gel: 0, brul: 0, fr: 0, nf: 0, dort: 0, cd: 0, acc: 0, ix: 0, iy: 0, tH: 0 }; this.mo.push(m); } m.lien = i; m.eq = p.eq; m.x = m.x0 = p.x; m.y = m.y0 = p.y; m.a = p.a; m.pvm = this.pvD[p.eq] * this.us * (p.robot ? DUEL.bot[0] * (1 - (1 - DUEL.aide[0]) * aideD(this, p)) : 1); m.pv = Math.max(.01, p.pv / p.pvm * m.pvm - m.acc); m.nt = p.tombe || actif(this, p, 'phase') ? 1 : 0; }
    this.mo = this.mo.filter(m => m.k !== 'rival' || this.j.some(p => p.id === m.pid));
  },
  /* ce que les doublures ont subi part vers les vrais joueurs : coups, poussées, ralentissements */
  recolte() {
    const T = this.T; for (const m of this.mo) {
      if (m.k !== 'rival') { m.eto = m.gel = m.vx = m.vy = 0; m.peurT = m.conT = 0; continue; } const p = this.j.find(q => q.id === m.pid); if (!p) continue;
      if (m.peurT > T || m.conT > T) { m.eto = Math.max(m.eto, 1.4); m.peurT = m.conT = 0; }
      if (p.tombe) { m.acc = m.ix = m.iy = m.vx = m.vy = m.eto = m.gel = m.brul = 0; continue; }
      const v = Math.floor(m.acc * p.pvm / m.pvm); if (v >= 1 && (T - m.tH > .1 || v > 14)) { m.acc -= v * m.pvm / p.pvm; m.tH = T; this.ev(p.id, { t: 'touche', v, x: Math.round(m.hx), y: Math.round(m.hy) }); }
      const dx = m.x - m.x0, dy = m.y - m.y0, d = Math.hypot(dx, dy); if (d > 42) { this.ev(p.id, { t: 'porte', x: m.x, y: m.y }); m.ix = m.iy = 0; } else { m.ix += dx * 9 + m.vx * .6; m.iy += dy * 9 + m.vy * .6; } m.vx = m.vy = 0; m.x0 = m.x; m.y0 = m.y;
      const f = Math.hypot(m.ix, m.iy); if (f > 14 && T - (m.tI || -9) > .07) { m.tI = T; const k = Math.min(1, 560 / f); this.ev(p.id, { t: 'choc', x: Math.round(m.ix * k), y: Math.round(m.iy * k) }); m.ix = m.iy = 0; }
      /* on n'est jamais immobilisé, seulement ralenti, et pas deux fois de suite */
      if (m.eto > 0) { if (T > (m.lenI || 0) && m.eto > .15) { const t = Math.min(1.5, m.eto); m.lenI = T + t + 1.3; this.buffer(p, 'lent', t); } m.eto = 0; } if (m.gel > 0) { if (!(p.buf.lent > T + .1)) this.buffer(p, 'lent', .4); m.gel = 0; }
    }
  },
  pas(dt) {
    if (this.mode !== 'duel') return pas0.call(this, dt); if (this.fini) return;
    /* une minute de plus : tout le monde, les cristaux et la pose s'usent ensemble, la partie finit toujours */ { const u = Math.max(DUEL.useMin, 1 - DUEL.use * Math.floor(this.T / VIT / 60)); if (u < this.us - .001) { const k = u / this.us; this.us = u; for (const p of this.j) useD(p, u); for (const m of this.mo) if (m.k === 'cristal') { m.pv *= k; m.pvm *= k; } this.tous({ t: 'msg', k: 'use', u }); } }
    if (this.entr > 0) { /* entre deux manches : plus rien ne blesse, puis un nouveau terrain */ this.T += dt; this.tEt += dt; this.syncDuel(); if ((this.entr -= dt) <= 0) this.etage(); return; } this.recolte(); this.promener(dt); this.T += dt; this.tEt += dt; this.syncDuel(); const T = this.T, L = this.L; this.majSol(dt);
    for (const e of [0, 1]) {
      this.chezEq(e, () => { this.majDangers(dt); this.majFleaux(dt); this.majTirs(dt); }); const l = this.plus.filter(z => z.eq === e); this.plus = this.plus.filter(z => z.eq !== e);
      this.chezEq(e, () => { this.majFils(dt); this.majZones(dt); for (const z of l) { z.t -= dt; if (z.t <= 0) z.f(); else this.plus.push(z); } }, 1);
    }
    /* mines : seuls les adversaires de celui qui les a posées les déclenchent */
    for (const o of this.objets.filter(o => o.k === 'mine')) { const e = this.eqDe(o); if (this.mo.some(m => m.eq !== e && !m.nt && dm(m, o.x, o.y) < m.r + 34)) { this.ote(o); this.danger({ ami: 1, x: o.x, y: o.y, r: 104, t: .1, d: .05, k: 'bombe', casse: 1, mo: o.d, pj: o.p, arme: 'mines', pw: o.w }); } }
    { const mi = this.objets.filter(o => o.k === 'mine'); this.objets = this.objets.filter(o => o.k !== 'mine'); this.interactions(dt); this.objets.push(...mi); }
    for (const m of this.mo) if (m.brul > 0) { m.brul -= dt; if ((m.tB = (m.tB || 0) - dt) <= 0) { m.tB = .5; this.toucher(m, m.brulD * .5, this.j.find(p => p.id === m.brulP), { doux: 1 }); } }
    /* au centre : des cœurs, et de temps en temps une arme */
    this.tC -= dt; if (this.tC <= 0) { this.tC = 17; if (!this.objets.some(o => o.k === 'coeur')) for (const s of this.j.length > 2 ? [-1, 1] : [0]) this.ajoute({ k: 'coeur', x: this.dep.x, y: this.dep.y + s * 60 }); }
    /* des armes se promènent dans tout le terrain : une par joueur au plus. Celles qu'on laisse tomber disparaissent vite */
    this.tA -= dt; if (this.tA <= 0) { this.tA = 9; const n = this.objets.filter(o => o.mv).length; if (n < this.j.length) for (const s of n + 2 <= this.j.length ? [-1, 1] : [this.hz.chance(.5) ? 1 : -1]) this.ajoute({ k: 'arme', ...tirerArme(this.hz, 1, 1, 1, DUEL.rmax), x: this.dep.x, y: this.dep.y + s * PAS, mv: 1 }); }
    for (const o of this.objets.slice()) if (o.k === 'arme' && !o.mv && (o.tv = (o.tv || 0) + dt) > 14) this.ote(o);
    /* si la partie dure, les deux cristaux se fendent ensemble, ou tout le monde perd de la vie : elle finit toujours */
    if (this.ballon) { this.jouerBallon(dt); if (this.fini || this.entr > 0) return; } if (this.ob('gemmes')) { this.jouerGemmes(dt); if (this.fini || this.entr > 0) return; }
    if (this.tEt > DUEL.fend * VIT && !this.zones.some(z => z.tout)) { if (!this.fendu) { this.fendu = 1; this.tous({ t: 'msg', k: this.ob('cristal') ? 'fend' : 'froid' }); } for (const m of this.mo) if (m.k === 'cristal') m.pv -= m.pvm / 80 * dt; else if (!this.ob('cristal') && !m.nt) m.acc += m.pvm * .02 * (1 + (this.tEt - DUEL.fend) / 25) * dt; }
    for (const p of this.j) { if (!p.tombe) { p.autoT = undefined; p.chg = Math.min(1, (p.chg || 0) + dt / 60); if (p.soinT > 4 && p.pv < p.pvm) { p.sA = (p.sA || 0) + dt; if (p.sA >= 1.6) { p.sA = 0; this.soigne(p, 5); } } continue; } p.autoT = DUEL.retour * VIT - p.tTombe; /* un coéquipier (ou un bot) qui reste à côté le relève bien plus tôt */ { let k = 0; for (const q of this.j) if (q !== p && q.eq === p.eq && !q.tombe && dist(q.x, q.y, p.x, p.y) < REL_R) { k += q.k.rel; p.relP = q; } p.relT = borne((p.relT || 0) + dt * (k ? k / 2 : -.3), 0, 1); if (p.relT >= 1) { this.st.releves++; p.relP.relN = (p.relP.relN || 0) + 1; this.relever(p, 45, null, 'ami', p.relP.id); continue; } } if (p.autoT <= 0) { const q = this.camp(p); this.relever(p, 100, { x: q.x - 20, y: q.y - 20 }); } }
    const cr = [0, 1].map(e => this.mo.find(m => m.k === 'cristal' && m.eq === e)), bas = [0, 1].map(e => this.j.filter(p => p.eq === e).every(p => p.tombe)), mort = cr.map(c => !!c && c.pv <= 0);
    if (this.tEt > 1.5 && (bas[0] || bas[1] || mort[0] || mort[1])) { const k = mort[0] || mort[1] ? mort : bas, vie = e => (cr[e] ? cr[e].pv : 0) + this.j.filter(p => p.eq === e).reduce((s, p) => s + p.pv / 1e3, 0); this.gag = k[0] && k[1] ? vie(0) >= vie(1) ? 0 : 1 : k[0] ? 1 : 0; for (const e of [0, 1]) if (mort[e] && e !== this.gag) this.fx('brise', cr[e].x, cr[e].y, { v: e }); this.finManche(k === mort ? 'cristal' : 'chute'); }
  },
  /* ce que chacun a fait dans la manche qui se termine */
  chifD(p) { return { tues: p.tues || 0, dmg: Math.round(p.dmgT || 0), parf: p.parfT || 0, div: p.divT || 0, rel: p.relN || 0, recu: Math.round(p.recu || 0), gem: p.gemT || 0 }; },
  /* deux manches gagnées et c'est fini ; sinon, l'animation, les statistiques, puis le joueur 1 lance un nouveau terrain (Jeu.suivante). Sans personne, il vient tout seul */
  finManche(c, qui) {
    /* ce que montre la fin de manche : le cristal brisé, le camp où la flamme brûle, ou les joueurs à terre */ { const pe = 1 - this.gag, o = c === 'cristal' ? this.mo.filter(m => m.k === 'cristal' && m.eq === pe) : c === 'flamme' ? this.objets.filter(o => o.k === 'but' && o.eq === pe) : c === 'gemmes' ? this.j.filter(p => p.id === qui) : this.j.filter(p => p.eq === pe).sort((a, b) => b.tTombe - a.tTombe); this.tous({ t: 'msg', k: 'scene', c, gag: this.gag, l: o.map(q => [Math.round(q.x), Math.round(q.y)]) }); }
    this.sc = this.sc.map((v, e) => v + (e === this.gag ? 1 : 0)); if (this.sc[this.gag] >= DUEL.manches) return this.fin(c, qui); this.entr = DUEL.entre * VIT; this.tirs = []; this.dangers = []; this.zones = []; this.plus = []; this.fus = []; for (const o of this.objets.filter(o => o.k === 'mine')) this.ote(o); this.tous({ t: 'msg', k: 'manche', T: (this.tEt) / VIT, js: this.j.map(p => { const a = this.chifD(p), b = p.dM || {}; for (const k in a) a[k] = Math.max(0, a[k] - (b[k] || 0)); return { id: p.id, eq: p.eq, nom: p.nom, coul: p.coul, ...a }; }), c, gag: this.gag, sc: this.sc, n: this.prof });
  },
  /* les cristaux se promènent sans arrêt, chacun vers des endroits au hasard de sa moitié du terrain. En 1 contre 1, ils vont plus vite et se rejoignent de temps en temps au centre */
  /* des pièges dans les couloirs d'une moitié, et exactement les mêmes en face. Jamais près d'un camp ni au centre */
  piegesD(r, nb, camp, nS) {
    const L = this.L, X = L.n * PAS + MUR, Y = L.m * PAS + MUR, D = L.distances([camp, [L.n >> 1, L.m >> 1]]), mi = new Set(this.moi2[0].map(([a, b]) => L.id(a, b))), gr = L.salles.slice(0, nS), L2 = Object.create(L, { salles: { value: [] }, dansSalle: { value: (i, j) => gr.some(s => i > 2 * s.c && i < 2 * (s.c + s.w) && j > 2 * s.l && j < 2 * (s.l + s.h)) } });
    for (let i = 0; i < D.length; i++) if (!mi.has(i)) D[i] = 0; const M = Object.create(this, { L: { value: L2 }, Dd: { value: D }, pN: { value: 3 }, dg: { value: () => Math.round(PV_J * DUEL.pDeg) } });
    const l = creerPieges(M, this.moi2[0].map(([c, l]) => ({ c, l, i: L.id(c, l), d: D[L.id(c, l)] })), r, nb); return l.concat(l.map(o => ({ ...o, id: o.id + 'b', x: X - o.x, y: Y - o.y, ...(o.dx !== undefined ? { dx: -o.dx, dy: -o.dy } : {}), ...(o.a !== undefined ? { a: o.a + Math.PI } : {}) })));
  },
  promener(dt) {
    const L = this.L, C = this.mo.filter(m => m.k === 'cristal'), un = this.j.length < 3, X = DUEL.vit[this.duV ?? 1], V = DUEL.vCri[un ? 0 : 1] * X, D0 = this.fluxDe(this.dep); let rdv = 0; if (un && C.length > 1) { this.tRdv += dt; const [a, b] = DUEL.rdv; rdv = this.tRdv % (a + b) > a ? 1 : 0; if (rdv !== this.enRdv) { this.enRdv = rdv; if (rdv) this.nRdv = (this.nRdv || 0) + 1; for (const m of C) m.but = null; } }
    for (const m of C) {
      /* rendez-vous : l'un va au centre, l'autre dans les cases voisines, chacun de son côté */
      const autre = C.find(q => q !== m); if (!m.but) { m.but = 1; const pres = l => l.filter(([c, l]) => D0[L.id(c, l)] <= 2); m.lieux = !rdv ? this.moi2[m.eq] : (this.nRdv + m.eq) % 2 ? pres(this.moi2[m.eq]).concat([[L.n >> 1, L.m >> 1]]) : pres(this.moi2[m.eq]); if (!m.lieux.length) m.lieux = this.moi2[m.eq]; m.ch = null; }
      this.glisser(m, V, dt, m.lieux, m.r, autre); m.a = 0;
    }
    this.poserCri(C);
    /* les camps restent chacun dans sa moitié ; les armes vont partout et ralentissent quand on les ramasse */
    for (const o of this.objets) if (o.k === 'but') this.flaner(o, DUEL.vBut * X, dt, o.eq, 42, C.find(m => m.eq === o.eq)); else if (o.k === 'source') this.flaner(o, DUEL.gem.v * X, dt, o.eq, 40); else if (o.mv) this.flaner(o, DUEL.vArm * (o.av > 0 ? .3 : 1), dt, -1, 24);
  },
  flaner(o, v, dt, eq, r, autre) { const f = o.fl = o.fl || {}; f.x = o.x; f.y = o.y; f.eq = autre ? 1 : 0; this.glisser(f, v, dt, eq < 0 ? null : this.moi2[eq], r, autre); o.x = f.x; o.y = f.y; },
  /* va d'une case au hasard à une autre sans jamais s'arrêter, de milieu de case en milieu de case : il passe toujours au milieu des ouvertures, donc il ne touche aucun mur */
  glisser(f, v, dt, l, r, autre) {
    const L = this.L, cc = borne(caseDe(f.x), 0, L.n - 1), cl = borne(caseDe(f.y), 0, L.m - 1), W = f.ch; f.tG = (f.tG || 0) + dt;
    if (!W || dist(f.x, f.y, W.x, W.y) < 30 || f.tG > 1.6 * PAS / v) {
      const perdu = W && f.tG > 1.6 * PAS / v; f.tG = 0; if (!W || perdu || !f.fin || f.fin[0] === cc && f.fin[1] === cl) { const q = []; for (let i = 0; i < 14; i++) { const [c, m] = l ? this.hz.choix(l) : [this.hz.ent(0, L.n - 1), this.hz.ent(0, L.m - 1)]; if (c === cc && m === cl) continue; q.push([c, m]); if (Math.abs(c - cc) + Math.abs(m - cl) > 1 && !(autre && dist(centre(c), centre(m), autre.x, autre.y) < 200)) break; } f.fin = q.pop() || [cc, cl]; }
      const D = this.fluxDe({ x: centre(f.fin[0]), y: centre(f.fin[1]) }); let b = D[L.id(cc, cl)], w = null; if (!perdu) for (let k = 0; k < 4; k++) if (L.ouvert(cc, cl, k)) { const e = D[L.id(cc + DIRS[k][0], cl + DIRS[k][1])]; if (e < b) { b = e; w = [cc + DIRS[k][0], cl + DIRS[k][1]]; } }
      const [c, m] = w || [cc, cl], j = Math.max(0, Math.min(18, CEL / 2 - r - 32)); f.ch = { x: centre(c) + (this.hz.n() - .5) * 2 * j, y: centre(m) + (this.hz.n() - .5) * 2 * j };
    }
    /* il tourne en douceur ; les deux cristaux ne se traversent pas : le rouge laisse passer l'autre */
    const a = Math.atan2(f.ch.y - f.y, f.ch.x - f.x), k = 1 - Math.exp(-dt * 7), s = autre && f.eq && dist(f.x, f.y, autre.x, autre.y) < 110 && Math.cos(Math.atan2(autre.y - f.y, autre.x - f.x) - a) > .3 ? (f.ch = null, f.fin = null, .4) : 1; f.gx = (f.gx || 0) + (Math.cos(a) * v * s - (f.gx || 0)) * k; f.gy = (f.gy || 0) + (Math.sin(a) * v * s - (f.gy || 0)) * k; f.x += f.gx * dt; f.y += f.gy * dt; /* déplacé par un sort contre un mur : il se recentre aussitôt */ if (L.pousse(f, r)) f.tG += dt * 12;
  },
  /* portée : devant celui qui la tient ; sinon là où elle roule */
  poserFla() { const B = this.ballon, o = B && this.objets.find(o => o.k === 'flamme'); if (!o) return; const p = B.p && (this.jT || this.j).find(q => q.id === B.p); o.x = p ? p.ax + Math.cos(p.a) * 21 : B.x; o.y = p ? p.ay + Math.sin(p.a) * 21 : B.y; o.po = p ? 1 : 0; },
  poserCri(C) { for (const m of C) { const o = this.objets.find(o => o.k === 'cristal' && o.eq === m.eq); if (o) { o.x = m.x; o.y = m.y; } } },
  /* la flamme : au centre, dans les mains de quelqu'un, ou par terre */
  jouerBallon(dt) {
    const B = this.ballon, L = this.L, T = this.T; if (B.pret > 0) { B.pret -= dt; if (B.pret <= 0) { this.tous({ t: 'msg', k: 'flAllume' }); this.fx('balise', B.x, B.y); } return; }
    if (B.p) { const p = this.j.find(q => q.id === B.p); if (!p || p.tombe) return this.lacher(p || B); B.x = p.x; B.y = p.y; const o = this.objets.find(o => o.k === 'but' && o.eq !== p.eq); /* un défenseur debout dans le camp arrête la pose */ B.blo = this.j.some(q => q.eq !== p.eq && !q.tombe && dist(q.x, q.y, o.x, o.y) < o.r) ? 1 : 0; B.av = dist(p.x, p.y, o.x, o.y) < o.r ? B.av + (B.blo ? 0 : dt / (DUEL.pose * this.us)) : Math.max(0, B.av - dt * 2); if (B.av >= 1) { this.gag = p.eq; this.fx('brise', o.x, o.y, { v: o.eq }); this.finManche('flamme', p.id); } return; }
    B.x += B.vx * dt; B.y += B.vy * dt; const f = Math.exp(-dt * 2); B.vx *= f; B.vy *= f; const x = B.x, y = B.y; if (L.pousse(B, 13)) { if (Math.abs(B.x - x) > .01) B.vx *= -.55; if (Math.abs(B.y - y) > .01) B.vy *= -.55; } B.t += dt;
    let b = null, bd = R_J + 20; for (const p of this.j) if (!p.tombe && !(B.de === p.id && T - B.deT < (B.deD || .8))) { const d = dist(p.x, p.y, B.x, B.y); if (d < bd) { bd = d; b = p; } } if (b) { Object.assign(B, { p: b.id, bl: 0, res: 1, av: 0, t: 0 }); this.tous({ t: 'msg', k: 'flPrise', p: b.id }); this.fx('balise', b.x, b.y); return; }
    if (B.t > 10 && dist(B.x, B.y, this.dep.x, this.dep.y) > 60) { this.fx('dispar', B.x, B.y); Object.assign(B, { x: this.dep.x, y: this.dep.y, vx: 0, vy: 0, t: 0, de: 0 }); this.fx('balise', B.x, B.y); this.tous({ t: 'msg', k: 'flCentre' }); }
  },
  lacher(p, a, v = 160) { const B = this.ballon; if (a === undefined) a = this.hz.n() * TAU; Object.assign(B, { x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, p: 0, t: 0, av: 0, de: p.id, deT: this.T, deD: .8 }); },
  /* entre joueurs, tous les soins valent deux fois moins */
  soigne(p, v) { return soi0.call(this, p, this.mode === 'duel' ? v * DUEL.soin : v); },
  soinDe(p) { const v = sde0.call(this, p); return this.mode === 'duel' ? Math.round(v * DUEL.soin) : v; },
  danger(o) { const h = dan0.call(this, o); if (this.mode === 'duel' && !h.dmg) h.dmg = 22; return h; },
  /* un coup d'une équipe sur une doublure ou un cristal */
  frapper(m, d, p, o = {}) {
    if (m.k !== 'rival' && m.k !== 'cristal') return fr0.call(this, m, d, p, o); if (m.pv <= 0) return; if (m.nt) { if (!o.doux) this.fx('inv', m.x, m.y); return; }
    if (p) { if (o.pou) { const a = p.pouB || 0, u = d / (p.pouD || 1), k = a < SOUFFLE_M ? 1 : Math.exp((SOUFFLE_M - a) / SOUFFLE_M); d *= k; p.pouB = a + u * k; } else d *= m.k === 'cristal' ? /* une cible seule qui ne riposte pas : comme contre un maître */ FORCE_M[o.k] || 1 : FORCE_D[o.k] || 1; }
    if (p) d *= 1 - (1 - DUEL.aide[1]) * aideD(this, p); if (p) d *= (m.k === 'cristal' ? DUEL.clC : DUEL.cl)[p.cl]; if (m.mauT > this.T) d *= 1.3; if (m.berT > this.T) { m.berT = 0; d *= 1.6; o = { ...o, crit: true }; }
    const w = o.w; if (w && w.length) { if (w.includes('feu') && !o.doux) { m.brul = 2; m.brulD = 5; m.brulP = p && p.id; } if (w.includes('gel')) m.gel = .4; }
    if (o.eto) m.eto = Math.max(m.eto, o.eto); if (o.kb && m.k === 'rival') this.pousserM(m, o.x, o.y, o.kb); this.toucher(m, d, p, o);
    /* la victime a des épines, et celui qui frappe est tout près */
    if (m.k === 'rival' && p) { const v = this.jT ? this.jT.find(q => q.id === m.pid) : null; if (v && actif(this, v, 'epines') && !o.pou && dist(p.x, p.y, m.x, m.y) < 125 && this.T - (m.tEp || -9) > .7) { m.tEp = this.T; const moi = p.id, D = (v.epD || 60) * .5; this.epi = (this.epi || []).concat([[moi, D, v.id]]); } }
    if (p && !o.pou && this.T - (p.tCo2 || -9) > .16) { p.tCo2 = this.T; if (actif(this, p, 'soif')) this.soigne(p, 3); if (actif(this, p, 'zap')) { const q = this.mo.find(e => e !== m && !e.nt && dist(e.x, e.y, m.x, m.y) < 330 && this.L.vue(m.x, m.y, e.x, e.y)) || m; this.tous({ t: 'eclair', l: [[Math.round(m.x), Math.round(m.y - (q === m ? 90 : 0))], [Math.round(q.x), Math.round(q.y)]] }); this.frapper(q, p.zaD || 30, p, { x: m.x, y: m.y, pou: 1, zone: 1, crit: 1, eto: .1 }); } }
    if (m.filT > this.T && !o.fil) for (const q of this.mo) if (q !== m && q.filT > this.T && q.pv > 0) this.frapper(q, d * .13, p, { pou: 1, zone: 1, fil: 1, doux: 1 });
  },
  toucher(m, d, p, o) {
    /* chaque gemme portée affaiblit tous ses coups */ if (p && p.gem) d *= Math.max(0, 1 - DUEL.gem.mal * p.gem); if (m.nt || !(d > 0)) return; m.pv -= d; m.flash = .1; m.touT = this.T; if (p) { p.dmgT = (p.dmgT || 0) + d; m.derP = p.id; m.derT = this.T; if (!o.pou) { const a = p.chg || 0; p.chg = Math.min(1, a + d / DUEL.jauge); if (a < 1 && p.chg >= 1) this.fx('pret', p.x, p.y, { de: p.id, v: 2 }); } } if (o.k) this.st.dmg[o.k] = (this.st.dmg[o.k] || 0) + d;
    if (m.k === 'rival') { m.acc += d; { /* trop de coups : la flamme lui échappe */ const B = this.ballon, js = this.jT || this.j, por = B && B.p === m.pid && js.find(q => q.id === m.pid), seuil = DUEL.lache[js.length > 4 ? 2 : js.length > 2 ? 1 : 0] * (por && por.robot ? DUEL.lacheB : 1); if (por) { B.bl += d / m.pvm; B.res = Math.max(0, 1 - B.bl / seuil); } if (por && B.bl > seuil) { B.bl = 0; this.lacher({ id: m.pid, x: m.x, y: m.y }, p ? Math.atan2(p.y - m.y, p.x - m.x) + (this.hz.n() - .5) * 1.2 : undefined, 260); B.deD = DUEL.reprend; this.tous({ t: 'msg', k: 'flPerdue', p: m.pid }); } } this.st.amis = (this.st.amis || 0) + d; m.hx = o.x ?? (p ? p.x : m.x); m.hy = o.y ?? (p ? p.y : m.y); return; }
    m.dg = (m.dg || 0) + d; if (this.T - (m.tD || -9) > .12) { m.tD = this.T; this.tous({ t: 'deg', x: Math.round(m.x), y: Math.round(m.y - m.r), v: Math.max(1, Math.round(m.dg)), c: o.crit ? 1 : 0, m: m.id }); m.dg = 0; } if (this.T - (m.tAl || -99) > 9) { m.tAl = this.T; this.tous({ t: 'msg', k: 'criA', eq: m.eq }); }
  },
  /* renvoyer le tir d'un joueur : il repart un peu plus fort, pas trois fois plus comme contre les monstres */
  renvoyer(b, a, p) { if (this.mode !== 'duel') return ren0.call(this, b, a, p); const d = b.dmg; ren0.call(this, b, a, p); b.dmg = d * 1.3; b.adv = 0; },
  pouvoir(p, a) { const n = p.nPou || 0, v = pou0.call(this, p, a); if (this.mode === 'duel' && (p.nPou || 0) > n) { /* les doubles ne trompent pas un joueur aussi longtemps qu'un monstre : on disparaît aussi un instant */ const q = sortDe(p)[0]; if (q === 'Foule') this.buffer(p, 'voile', 3.5); if (q === 'Double piégé') this.buffer(p, 'voile', 2); } return v; },
  action(p, a) {
    if (this.mode !== 'duel') return act0.call(this, p, a); if (a.t === 'fusee' || a.t === 'piege') return; if (a.t === 'lance') { const B = this.ballon; if (B && B.p === p.id) { B.x = a.x; B.y = a.y; this.lacher(p, a.a, 760); } return; }
    this.chezEq(p.eq, () => act0.call(this, p, a), 1); const mo = this.moT || this.mo, js = this.jT || this.j; for (const [id, D, de] of this.epi || []) { const m = mo.find(q => q.pid === id), v = js.find(q => q.id === de); if (m && v) this.toucher(m, D, null, { x: v.x, y: v.y }); } this.epi = null;
    if (a.t === 'fx' && a.k === 'mal') this.tous({ t: 'deg', x: Math.round(a.x), y: Math.round(a.y - 18), v: Math.round(a.v), c: 0, m: 0 });
    if (a.t === 'tombe') { const m = mo.find(q => q.pid === p.id), q = m && this.T - (m.derT ?? -99) < 8 && js.find(q => q.id === m.derP); this.st.tues++; if (q) { q.tues = (q.tues || 0) + 1; q.maxS = Math.max(q.maxS || 0, (q.serie || 0) + 1); this.ev(q.id, { t: 'tue', k: 'rival' }); if (actif(this, q, 'explo')) this.danger({ ami: 1, x: p.x, y: p.y, r: 96, t: .12, d: .05, k: 'bombe', mo: q.exD || 60, pj: q.id, pou: 1, libre: 1 }); } }
  },
}); }
/* chaque appareil calcule son joueur « chez » son équipe */
{ const m0 = majJoueur, r0 = recevoirJoueur, jo0 = Robot.prototype.jouer, ch0 = Robot.prototype.choisir, ci0 = Robot.prototype.cibler, me0 = Robot.prototype.menaces, ve0 = Robot.prototype.veutPouvoir;
  majJoueur = (M, p, I, dt, act) => M.mode === 'duel' ? M.chezEq(p.eq, () => m0(M, p, I, dt, act), 1) : m0(M, p, I, dt, act);
  recevoirJoueur = (M, p, e, act) => { if (M.mode !== 'duel') return r0(M, p, e, act);
    if (e.t === 'choc') { if (!p.tombe && p.dashT <= 0) { p.kx += e.x; p.ky += e.y; } return; } if (e.t === 'porte') { if (!p.tombe) { p.x = e.x; p.y = e.y; p.vx = p.vy = p.kx = p.ky = 0; p.tire = null; M.L.pousse(p, R_J); } return; } if (e.t === 'place' && e.arm && CLASSES[p.cl]) p.armes = CLASSES[p.cl].arm.map(k => ({ k, n: 1, r: 0, w: [] }));
    M.chezEq(p.eq, () => { if (e.t !== 'touche') return r0(M, p, e, act); /* pas d'instant d'invincibilité entre deux coups ; un petit coup continu ne donne pas d'esquive parfaite */ if (p.inv > 0 && e.v < 6) return; const v = p.pv, kx = p.kx, ky = p.ky; blesser(M, p, e.v, e.x, e.y, act, 0); if (p.pv < v) { p.inv = 0; p.kx = kx; p.ky = ky; } }, 1); };
  Object.assign(Robot.prototype, {
    jouer(M, p, dt) { if (M.mode !== 'duel') return jo0.call(this, M, p, dt); const I = M.chezEq(p.eq, () => jo0.call(this, M, p, dt), 1), B = M.ballon;
      /* il porte la flamme et souffre : il la passe à son coéquipier mieux placé */ if (B && B.p === p.id && (this.tPa = (this.tPa || .5) - dt) < 0) { this.tPa = .4; const q = M.j.find(q => q !== p && q.eq === p.eq && !q.tombe), o = M.objets.find(o => o.k === 'but' && o.eq !== p.eq); if (q && dist(p.x, p.y, q.x, q.y) < 360 && dist(q.x, q.y, o.x, o.y) < dist(p.x, p.y, o.x, o.y) - 60 && M.L.vue(p.x, p.y, q.x, q.y) && (B.bl > .07 || p.pv < p.pvm * .4)) { I.a = p.a = Math.atan2(q.y + q.vy * .3 - p.y, q.x + q.vx * .3 - p.x); I.fusee = true; } } return I; },
    cibler(M, p) { if (M.mode !== 'duel') return ci0.call(this, M, p); if (M.ballon && M.ballon.p === p.id) { this.cib = null; return null; } const l = M.mo, T = M.jT || M.j; M.mo = l.filter(m => m.k !== 'rival' || !cacheDe(M, p, T.find(q => q.id === m.pid) || p)); const b = ci0.call(this, M, p); M.mo = l;
      /* celui qui porte la flamme passe avant tout le monde */ const B = M.ballon, c = B && B.p && M.mo.find(m => m.k === 'rival' && m.pid === B.p && !m.nt); if (c && !(M.ob('cristal') && this.gardeC && b && b !== c && this.dm < dist(c.x, c.y, p.x, p.y) + 120) && dist(c.x, c.y, p.x, p.y) < 470 && M.L.vue(c.x, c.y, p.x, p.y)) { this.cib = c; this.dm = dm(c, p.x, p.y); this.vm = true; return c; } return b; },
    /* les zones d'en face se voient à l'écran : le robot les évite comme un joueur */
    menaces(M, p) { const l = me0.call(this, M, p); if (M.mode === 'duel') for (const z of M.zAdv || []) if ((z.d || z.dps || z.une || z.zap || z.vieil) && !['tourelle', 'echo', 'esprit', 'arbre', 'pylone', 'leurre'].includes(z.k) && dist(z.x, z.y, p.x, p.y) < z.r + 160) l.push([0, .95, (t, x, y) => dist(x, y, z.x + (z.vx || 0) * t, z.y + (z.vy || 0) * t) < z.r + R_J + 5, 14, 1]); return l; },
    veutPouvoir(M, p, m) { if (M.mode !== 'duel') return ve0.call(this, M, p, m); this.plein = (this.plein || 0) + .3; const v = p.pv / p.pvm, pres = m && this.dm < 260, S = sortDe(p)[3]; return S === 'a' || S === 'f' ? pres && (m.k === 'rival' || this.plein > 5) : S === 's' ? v < .5 : pres && (v < .7 || this.plein > 9); },
    choisir(M, p) {
      if (M.mode !== 'duel') return ch0.call(this, M, p); if (this.t > 0 && this.but && !(this.but.ob && !M.objets.includes(this.but.ob))) { if (this.but.ob) { this.but.x = this.but.ob.x; this.but.y = this.but.ob.y; } return this.but; } this.t = .3; const L = M.L, D = M.fluxDe(p), dd = o => D[L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1))], but = (o, x) => this.but = { x: o.x, y: o.y, ...x }, v = p.pv / p.pvm, i = M.j.indexOf(p);
      /* comme un joueur, il ne sait pas où sont les adversaires qu'il ne voit pas : il se souvient quatre secondes de l'endroit où il les a vus */ const me9 = this.mem = this.mem || new Map(), ri = M.mo.filter(m => m.k === 'rival' && !m.nt && !cacheDe(M, p, (M.jT || M.j).find(q => q.id === m.pid) || p)).map(m => { if (this.rate === undefined || dist(m.x, m.y, p.x, p.y) < 620 && L.vue(p.x, p.y, m.x, m.y)) { me9.set(m.pid, { x: m.x, y: m.y, T: M.T }); return m; } const s = me9.get(m.pid); return s && M.T - s.T < 4 && M.T >= s.T ? { ...m, x: s.x, y: s.y } : null; }).filter(Boolean).sort((a, b) => dd(a) + a.pv / a.pvm * 3 - dd(b) - b.pv / b.pvm * 3), cr = M.mo.find(m => m.k === 'cristal'), mien = M.objets.find(o => o.k === 'cristal' && o.eq === p.eq), pris = o => M.j.some(q => q !== p && !q.tombe && dist(q.x, q.y, o.x, o.y) < dist(p.x, p.y, o.x, o.y) && q.pv < p.pv);
      const B0 = M.ballon, c = M.objets.filter(o => o.k === 'coeur' && !pris(o)).sort((a, b) => dd(a) - dd(b))[0]; if (c && v < (dd(c) < 3 ? .8 : .55)) return but(c, { ob: c });
      const ko = M.j.find(q => q !== p && q.tombe && dd(q) < 5 && (q.autoT || 0) > dd(q) * .8 + 2); if (ko && !ri.some(m => dist(m.x, m.y, ko.x, ko.y) < 170) && !(M.ballon && M.ballon.p === p.id)) return but(ko, { ami: ko });
      if (this.parf === 1 && v < PFX.rec && ri[0] && dd(ri[0]) < 5 && ri[0].pv / ri[0].pvm > v && !(B0 && B0.p === p.id)) { const E = M.fluxDe(ri[0]); let b = null, bn = -9; for (let i = 0; i < D.length; i++) if (D[i] > 0 && D[i] < 6 && E[i] > D[i]) { const x = centre(i % L.n), y = centre(Math.floor(i / L.n)), n = E[i] - D[i] * .6 + (L.vue(ri[0].x, ri[0].y, x, y) ? -3 : 0); if (n > bn) { bn = n; b = { x, y }; } } if (b) return but(b, { r: 20, urg: 1, ab: 1 }); }
      if (this.parf === 1 && PFX.grp && !(B0 && (B0.p || B0.pret <= 1)) && !(p.gem >= 3) && ri[0]) { const am = M.j.filter(q => q !== p && !q.tombe).sort((a, b) => dd(a) - dd(b))[0], pr = ri.filter(m => dd(m) < 4); if (am) { const F = M.fluxDe(am), dA = o => F[L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1))]; if (pr.length > 1 && dd(am) > 3) return but(am, { r: 100, urg: dd(ri[0]) < 2 ? 0 : 1 }); const c = ri.filter(m => dd(m) < 7).sort((a, b) => dd(a) + dA(a) + a.pv / a.pvm * 3 - dd(b) - dA(b) - b.pv / b.pvm * 3)[0]; if (c && dd(am) < 5 && PFX.grp > 1) return but(c); } }
      /* ballon-lanterne : la porter, l'escorter, la reprendre ou garder son camp */
      const B = M.ballon, ar = M.objets.find(o => o.k === 'arme' && dd(o) < (B ? 2 : 4) && this.veutArme(M, p, o)); if (B && ar && v > .4 && B.p !== p.id && !(B.p && B.av > 0) && !(ri[0] && dd(ri[0]) < 2)) return but(ar, { ob: ar, r: 30 });
      /* les deux objectifs : à deux, l'un s'occupe de la flamme et l'autre des cristaux. Seul, il en choisit un pour quelques secondes ; une flamme adverse près du camp, ou un cristal frappé, passe avant */
      let fla = !!B; if (B && M.ob('cristal') && B.p !== p.id) { const T = M.T, deb = M.j.filter(q => !q.tombe), t = B.p && (M.jT || M.j).find(q => q.id === B.p), mb = M.objets.find(o => o.k === 'but' && o.eq === p.eq), K = (M.moT || []).find(m => m.k === 'cristal' && m.eq === p.eq); if (T > (this.tOb || 0)) { this.tOb = T + 6 + this.hz.n() * 5; this.obF = this.hz.n() < .5; } fla = this.obF; if (t && t.eq === p.eq) fla = false; else if (deb.length > 1) { /* jamais les deux au même endroit : l'un pour la flamme, l'autre pour les cristaux. On garde la répartition la plus courte, et on n'en change pas sans raison */
          const q = deb.find(q => q !== p), chez = (o, k) => { const F = M.fluxDe(o); return F[L.id(borne(caseDe(k.x), 0, L.n - 1), borne(caseDe(k.y), 0, L.m - 1))]; }, tK = K && T - (K.touT ?? -99) < 4, fo = t ? dd(t) < chez(t, q) ? t : mb : B, co = tK || t ? mien || cr : cr || mien, ici = chez(fo, p) + chez(co, q), autre = chez(fo, q) + chez(co, p); /* le coéquipier est une personne : le bot prend ce qu'elle laisse */ const pers = !q.robot && !t && chez(B, q) < 4 && chez(B, q) <= chez(B, p) + 1; fla = pers ? false : ici + (this.dFla ? -1.5 : 1.5) < autre || ici === autre && i % 2 === 1; this.dFla = fla;
          /* la pose a commencé et personne ne la bloque : tout le monde y va */ if (t && B.av > .15 && !B.blo) fla = true; }
        else if (t) fla = true; else if (!t && dd(B) < 3) fla = true; if (this.toujF) fla = !t; if (B.pret > 2) fla = false; if (K && T - (K.touT ?? -99) < 2 && K.pv < K.pvm * .7 && deb.length < 2 && !(t && B.av > 0)) fla = false; this.gardeC = deb.length > 1 && !fla; }
      /* parfait : une arme plus rare change tout. Il va la chercher même loin, en tirant au passage, sauf si la flamme ou son cristal ne peuvent pas attendre */
      if (this.parf === 1 && !(B && (B.p === p.id || B.p && B.av > 0 || !B.p && !(B.pret > 1) && dd(B) < 3)) && v > .3) { const o = this.butin(M, p, dd, ri); if (o) return but(o, { ob: o, r: 30, urg: 1 }); }
      if (fla) { const o = M.objets.find(o => o.k === 'but' && o.eq !== p.eq), t = B.p && (M.jT || M.j).find(q => q.id === B.p); if (B.p === p.id) return but(o, { r: 24 }); 
        if (t && t.eq !== p.eq) { /* l'adversaire porte la flamme. Le plus proche du camp y entre pour bloquer la pose, l'autre poursuit */
          const mi = M.objets.find(o => o.k === 'but' && o.eq === p.eq), F = M.fluxDe(mi), dF = q => F[L.id(borne(caseDe(q.x), 0, L.n - 1), borne(caseDe(q.y), 0, L.m - 1))], g = M.j.filter(q => !q.tombe).sort((a, b) => dF(a) - dF(b) || dist(a.x, a.y, mi.x, mi.y) - dist(b.x, b.y, mi.x, mi.y))[0], ct = dF(t), pose = dist(t.x, t.y, mi.x, mi.y) < mi.r + 130;
          if (pose || g === p && ct < 4 && M.j.length > 1) return but(mi, { r: 48, urg: 1 }); if (g === p && M.j.length > 1) return dd(t) < 2 ? but(t) : but(mi, { r: 60, urg: 1 }); return dF(p) <= ct || dd(t) < 3 ? but(t) : but(mi, { r: 48, urg: 1 }); }
        if (t) return ri[0] && dd(ri[0]) < 5 ? but(ri[0]) : but(t, { r: 90 }); const E = M.fluxDe(B), dB = q => E[L.id(borne(caseDe(q.x), 0, L.n - 1), borne(caseDe(q.y), 0, L.m - 1))], pr = M.j.filter(q => !q.tombe).sort((a, b) => dB(a) - dB(b))[0]; /* un adversaire tout près et en forme : d'abord se battre */ if (ri[0] && dd(ri[0]) < 2 && (v < .5 || pr !== p)) return but(ri[0]); /* un adversaire l'aura avant nous : le second rentre au camp */ if (pr !== p && B.pret <= 0) { const e = (M.jT || []).filter(q => q.eq !== p.eq && !q.tombe); if (e.some(q => dB(q) < dB(pr))) return but(M.objets.find(o => o.k === 'but' && o.eq === p.eq), { r: 70, urg: 1 }); } if (B.pret > 1.5) { const C = M.cp[p.eq], a = Math.atan2(C.y - B.y, C.x - B.x); return but({ x: B.x + Math.cos(a) * 130, y: B.y + Math.sin(a) * 130 }, { r: 60 }); } return pr === p || !ri[0] ? but(B) : but(ri[0]); }
      if (ar && v > .5) return but(ar, { ob: ar, r: 30 });
      if (this.parf === 1 && PFX.hc && cr && ri[0] && dd(ri[0]) < PFX.hc && !(cr.pv / cr.pvm < .2 && dd(cr) < 3)) return but(ri[0], { r: 60 });
      if (!mien) return but(ri[0] || M.dep, { r: 90 });
      /* notre cristal est frappé, ou un adversaire s'en approche : le plus proche rentre le défendre. S'il est bien abîmé, tout le monde y va */ const F = M.fluxDe(mien), dF = q => F[L.id(borne(caseDe(q.x), 0, L.n - 1), borne(caseDe(q.y), 0, L.m - 1))], K = (M.moT || []).find(m => m.k === 'cristal' && m.eq === p.eq), vK = K ? K.pv / K.pvm : 1, vE = cr ? cr.pv / cr.pvm : 1, touche = K && M.T - (K.touT ?? -99) < 3, me = ri.filter(m => dF(m) <= (touche ? 4 : 3)).sort((a, b) => dF(a) - dF(b))[0], pr = M.j.filter(q => !q.tombe).sort((a, b) => dF(a) - dF(b))[0]; if ((me || touche) && (pr === p || vK < .45 && touche) && !(vE < .15 && vE < vK && dd(cr) < 3)) return me ? but(me) : but(mien, { r: 110, urg: 1 });
      /* en équipe, si on perd la course aux cristaux, l'un reste près du sien */ if (M.j.length > 1 && pr === p && vK < vE - .12 && dF(p) > 2) return but(mien, { r: 160 });
      /* il attaque le cristal d'en face ; en équipe, l'un va au cristal et l'autre cherche les adversaires */ if (ri[0] && (dd(ri[0]) < 3 || i % 2 && !(this.parf === 1 && PFX.du))) return but(ri[0]); return but(cr || M.dep, { r: 90 });
    },
  }); }
Object.assign(ICO, { gemme: 'M7 4h10l4 6-9 11L3 10zM3 10h18M7 4l5 6 5-6M12 10v11', duel: 'M4 3l9 9M4 3v3l8 8M4 3h3M20 3l-9 9M20 3v3l-8 8M20 3h-3M6 13l5 5M18 13l-5 5M4 20l4-4M20 20l-4-4', cristal: 'M12 1.500L18.500 9 12 22.500 5.500 9zM5.500 9h13M12 1.500L9 9l3 13.500L15 9z' });
