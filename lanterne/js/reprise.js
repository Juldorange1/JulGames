/* Infini : on quitte quand on veut, et on retrouve l'étage exactement comme on l'a laissé */
'use strict';
const SANS_G = new Set(['cib', 'lantCible', 'lig', 'surMur', 'his', 'hist', 'F', 'tM', 'touches', 'P', 'tire']), HORS_M = new Set(['fluxV', 'demo', 'gx', 'tGain', 'entr', 'us']);
const PARTS_J = ['tues', 'dmgT', 'parfT', 'divT', 'nParf', 'sf', 'maxS', 'maxSf', 'maxRar', 'recu', 'chutes', 'relN', 'balN', 'serie', 'fusees', 'or', 'nt0', 'parf0'];
/* copie sans les liens vers d'autres objets du jeu ; les nombres sont arrondis */
const nu = o => JSON.parse(JSON.stringify(o, (k, v) => SANS_G.has(k) || typeof v === 'function' || v instanceof Map || v instanceof Set || v instanceof Path2DS ? undefined : typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const Path2DS = typeof Path2D === 'undefined' ? class { } : Path2D;
const figerJ = p => ({ x: p.x, y: p.y, a: p.a, pv: p.pv / p.pvm, tb: p.tombe ? 1 : 0, tt: p.tTombe, per: p.perT || 0, cl: p.cl, so: p.so, chg: p.chg || 0, ben: { ...p.ben }, ds: p.dashs, v: Object.fromEntries(PARTS_J.filter(k => p[k] !== undefined).map(k => [k, p[k]])) });
/* chez chacun, son joueur reprend sa place et son état */
function rendreJoueur(p, e) {
  p.neuf(); p.x = e.x; p.y = e.y; p.a = e.a; p.ben = { ...e.ben }; p.pvm = Math.round(p.s.pvm * (1 + .1 * (p.ben.r || 0))); p.pv = Math.max(e.tb ? 0 : 1, Math.round(p.pvm * Math.min(1, e.pv))); p.tombe = !!e.tb; p.tTombe = e.tt || 0; p.perT = e.per || 0; p.dashs = e.ds ?? 2; p.chg = p.cl === e.cl && p.so === e.so ? e.chg : 0; Object.assign(p, e.v); p.hist = []; if (!e.tb) p.inv = 1;
}
Object.assign(Monde.prototype, {
  figer() { this.T0 = this.T0 || 0;
    if (this.mode !== 'infini' || !this.L || this.fini) return null; const L = this.L, m = {}; for (const k of Object.keys(this)) { const v = this[k]; if (!HORS_M.has(k) && (typeof v === 'number' && Number.isFinite(v) || typeof v === 'string' || typeof v === 'boolean')) m[k] = v; }
    const js = { ...this.partis }; for (const p of this.j) if (p.ca) js[p.ca] = figerJ(p);
    return nu({ ver: 1, m, muts: this.muts, st: this.st, ordB: this.ordB, dep: this.dep, lant: this.lant, vu: Array.from(this.vu).join(''), visT: this.visT, evt: this.evt, objets: this.objets, pieges: this.pieges, toiles: this.toiles, mo: this.mo.filter(q => !q.pote && !(q.pv <= 0)), js, L: { n: L.n, m: L.m, tu: Array.from(L.t).join(''), eau: Object.keys(L.eau).map(Number), salles: L.salles, gr: L.gr, me: L.me, mob: L.mob } });
  },
  rendre(d) {
    const e = d.L, L = this.L = new Laby(e.n, e.m, Uint8Array.from(e.tu, Number)); for (const i of e.eau) L.eau[i] = 1; L.salles = e.salles; if (e.gr) L.gr = e.gr; if (e.mob) { L.mob = e.mob; L.bouger(d.m.T); } if (e.me) L.meubler(e.me); this.vide(); Object.assign(this, d.m, { muts: d.muts, st: d.st, ordB: d.ordB, dep: d.dep, lant: d.lant, vu: Uint8Array.from(d.vu, Number), visT: d.visT, evt: d.evt, objets: d.objets, pieges: d.pieges, toiles: d.toiles, flux: new Map(), flV: {}, partis: d.js });
    /* une attaque en cours recommence depuis le début : rien ne frappe au moment où l'on revient */
    this.mo = d.mo.map(q => ({ ...q, s: 'va', t: 0, fr: 0, nt: 0, passe: 0, cd: Math.max(q.cd || 0, .8) }));
    this.tous({ t: 'etage', repr: 1, ...this.photo() }); for (const p of this.j) this.revenir(p);
  },
  /* la place exacte de ce joueur s'il était déjà là, sinon à côté des autres */
  revenir(p) { const e = this.partis && this.partis[p.ca]; if (e) { this.ev(p.id, { t: 'rendu', ...e }); return true; } const l = Object.values(this.partis || {}).find(q => !q.tb) || this.dep; this.placer(p, l.x, l.y, true); return false; },
});
