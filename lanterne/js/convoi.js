/* Mode Convoi : un seul étage, tout en longueur. La grande lanterne roule sur ses rails d'un bout à l'autre et traverse quatre lieux.
   Elle n'avance que si quelqu'un l'accompagne et si rien ne lui barre la route. À la fin de chaque lieu, un assaut ; au bout, un maître. */
'use strict';
const CONVOI = { duree: 285, pres: 250, bloc: 62, plus: .05, dep: 20, /* force des monstres au départ, et ce qu'elle gagne jusqu'au bout ; taille des groupes, de même ; assauts */ force: [3, 3], grp: [2.1, 1.05], ass: [6.6, 1.25], /* la hausse pèse surtout en haut */ dur: { tranquille: .84, difficile: .9, cauchemar: 1, enfer: 1.1 }, /* ce que rend la fin d'un assaut à la lanterne */ soin: { tranquille: 7, difficile: 5, cauchemar: 3, enfer: 0 }, ecart: 5.55, mord: [.92, 1.18, 1.36, 1.5, 1.6], arrets: [.25, .5, .75] };
/* lieux possibles : ceux dont la règle ne gêne pas le chariot */
const LIEUX_C = () => Object.keys(LIEUX).filter(k => { const F = LIEUX[k]; return k !== 'antre' && !F.grilles && !F.feu && !F.rebond && !F.glisse && !F.lum && !F.sansSceau; });
/* où est le chariot après s pixels de rails : les virages sont arrondis */
const pointR = (C, s) => { s = borne(s, 0, C.len); let i = Math.min(C.pts.length - 2, Math.floor(s / PAS)); const a = C.pts[i], b = C.pts[i + 1], u = (s - i * PAS) / PAS; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
const placeC = (C, s) => { let x = 0, y = 0; for (let k = -2; k <= 2; k++) { const p = pointR(C, s + k * 24); x += p[0] / 5; y += p[1] / 5; } return { x, y }; };
/* numéro du lieu à cette abscisse */
const zoneC = (C, x) => borne(Math.floor((x - MUR / 2) / PAS / C.lz), 0, C.lieux.length - 1);
Object.defineProperty(Monde.prototype, 'garde', { get() { return this.mode === 'veillee' || this.mode === 'convoi'; } });
Object.defineProperties(Monde.prototype, {
  /* part du trajet déjà faite, de 0 à 1 */
  trajet: { get() { const C = this.conv; return C ? C.s / C.len : 0; } },
  /* résultat : le pourcentage parcouru ; à l'arrivée, 100 + la vie qui reste à la lanterne */
  resC: { get() { const C = this.conv; return !C ? 0 : C.e === 'fin' ? 100 + Math.max(1, Math.round(this.vl)) : Math.min(99, Math.floor(C.s / C.len * 100)); } },
});
{
  const et = Monde.prototype.etage, ph = Monde.prototype.photo, pas = Monde.prototype.pas;
  Monde.prototype.etage = function () { return this.mode === 'convoi' ? this.etageC() : et.call(this); };
  Monde.prototype.photo = function () { const q = ph.call(this); if (this.conv) q.conv = this.conv; return q; };
  Monde.prototype.pas = function (dt) { if (this.mode === 'convoi' && !this.fini) this.rouler(dt); return pas.call(this, dt); };
}
Object.assign(Monde.prototype, {
  etageC() {
    this.prof = 1; this.vide(); this.tEt = 0; this.souffle = 0; this.muts = []; const r = this.r = new Hasard(this.graine + ':convoi'), duo = this.nb - 1, lz = 6, n = lz * 4, m = duo > 1 ? 5 : 4, li = r.melange(LIEUX_C()).slice(0, 4);
    if (this.demo) this.graine += '1';
    this.lieu = li[0]; const L = this.L = Laby.creer(n, m, r, { boucles: .9, salles: 5, fissures: 1.4 }), h = m >> 1;
    /* une place au départ, une grande arène à l'arrivée */
    for (const s of [{ c: 0, l: h - 1, w: 2, h: 2 }, { c: n - 3, l: h - 1, w: 3, h: 3 }]) { for (let j = 2 * s.l + 1; j < 2 * (s.l + s.h); j++) for (let i = 2 * s.c + 1; i < 2 * (s.c + s.w); i++) L.set(i, j, SOL); L.salles.push(s); }
    this.vu = new Uint8Array(n * m); this.flux = new Map(); this.flV = {}; const a = [0, h], b = [n - 2, h], D = L.distances([b]), pts = [[centre(a[0]), centre(a[1])]]; let [c, l] = a; const route = new Set([L.id(c, l)]);
    for (let g = 0; g < 300 && D[L.id(c, l)] > 0; g++) { let d = -1; for (let q = 0; q < 4; q++) if (L.ouvert(c, l, q) && D[L.id(c + DIRS[q][0], l + DIRS[q][1])] === D[L.id(c, l)] - 1 && (d < 0 || q === this.dirC)) d = q; if (d < 0) break; this.dirC = d; c += DIRS[d][0]; l += DIRS[d][1]; pts.push([centre(c), centre(l)]); route.add(L.id(c, l)); }
    const C = this.conv = { pts, lieux: li, lz, s: 0, len: (pts.length - 1) * PAS, e: 'av', n: 0, na: 0 }; C.v = C.len / CONVOI.duree; for (const i of route) this.vu[i] = 1;
    this.dep = { x: pts[0][0], y: pts[0][1] }; this.lant = { ...this.dep, g: 1 }; this.sceaux = 0; const Dd = L.distances([a]);
    const pose = (k, x, y, o) => this.objets.push({ id: this.nid++, k, x, y, ...o });
    /* une arme commune par joueur, autour du départ */
    { const v = DIRS.filter((d, i) => L.ouvert(...a, i)); r.melange(LISTE_ARMES.slice()).slice(0, this.nb).forEach((k, i) => { const d = v[i % v.length], R = i < v.length ? 140 : 230; pose('arme', this.dep.x + d[0] * R, this.dep.y + d[1] * R, { a: k, n: 1, r: 0, w: [] }); }); }
    /* hors des rails : de quoi faire un détour, des pièges et quelques dormeurs */
    const cases = []; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const i = L.id(x, y); cases.push({ c: x, l: y, d: Dd[i], s: L.sorties(x, y), i }); }
    const cote = r.melange(cases.filter(q => !route.has(q.i) && q.d > 3 && q.d < 9999)), kk = ['arme', 'coeur', 'huile', 'arme', 'coeur', 'arme', 'coeur', 'arme']; for (let i = 0; i < Math.min(cote.length, 7 + duo); i++) { const q = cote[i], k = kk[i % kk.length]; pose(k, centre(q.c), centre(q.l), k === 'arme' ? this.tireA(r, 1 + Math.floor(q.c / n * 4), 1, 1.6) : {}); }
    this.Dd = Dd.map((v, i) => route.has(i) ? -1 : v); { const s = L.salles; L.salles = []; this.pieges = creerPieges(this, cases, r, 5 + duo); L.salles = s; }
    this.traque = 0; this.nVag = 0; this.tVag = 0; this.visT = {}; this.tErr = 1.6; this.tFeu = 4; this.tGr = GRILLE_T; this.tObj = 16; this.tLim = 0; this.tTr = 1e9; this.vl = 100; this.huile = 100;
    /* les meubles de chaque lieu, jamais sur les rails */
    { const me = []; li.forEach((k, z) => { this.lieu = k; for (const q of creerMeubles(this, r)) if (zoneC(C, q.x) === z && !this.surRails(q.x, q.y, q.r + LANT_R + 14)) me.push(q); }); this.lieu = li[0]; L.meubler(me); }
    for (const p of this.j) p.hist = []; this.tous({ t: 'etage', ...this.photo() }); for (const p of this.j) { p.nt0 = { r: p.recu || 0, f: p.parfT || 0 }; this.placer(p, this.dep.x, this.dep.y, true); } this.forger(); this.brasser(true);
  },
  surRails(x, y, R) { const P = this.conv.pts; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], u = borne(((x - a) * (c - a) + (y - b) * (d - b)) / (PAS * PAS), 0, 1); if (dist(x, y, a + (c - a) * u, b + (d - b) * u) < R) return true; } return false; },
  rouler(dt) {
    const C = this.conv, l = this.lant, L = this.L; if (C.e === 'fin') return; const dep = this.T < CONVOI.dep * .2;
    const pr = this.j.filter(p => !p.tombe && dist(p.x, p.y, l.x, l.y) < CONVOI.pres), as = C.ids ? this.mo.filter(m => C.ids.includes(m.id)).length : 0; C.na = as;
    if (C.e === 'as' || C.e === 'boss') { C.t -= dt; if (!as || C.t <= 0 && C.e === 'as') { C.ids = null; if (C.e === 'boss') { C.e = 'fin'; this.fx('releve', l.x, l.y); this.plus.push({ t: 1.6, f: () => this.fin('but') }); return; } C.e = 'av'; this.tous({ t: 'msg', k: 'convoi', q: 'passe' }); { const v = CONVOI.soin[this.diff] ?? 5; if (v) { this.vl = Math.min(100, this.vl + v); this.fx('repare', l.x, l.y, { v }); } } for (let i = 0; i < 1 + (this.nb > 2 ? 1 : 0); i++) this.ajoute({ k: 'coeur', x: l.x + 70 * (i ? -1 : 1), y: l.y }); this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA, 1, 2.4), x: l.x, y: l.y + 70 }); } }
    else {
      const mur = this.mo.some(m => !m.dort && !m.nt && dist(m.x, m.y, l.x, l.y) < LANT_R + m.r + CONVOI.bloc); C.e = dep ? 'av' : !pr.length ? 'seul' : mur ? 'mur' : 'av';
      if (C.e === 'av' && pr.length && !dep) C.s = Math.min(C.len, C.s + C.v * (1 + CONVOI.plus * (pr.length - 1)) * dt); const q = placeC(C, C.s); l.x = q.x; l.y = q.y;
      const z = zoneC(C, l.x); if (z !== C.z) { if (C.z !== undefined) this.tous({ t: 'msg', k: 'convoi', q: 'lieu', l: C.lieux[z] }); C.z = z; this.lieu = C.lieux[z]; }
      if (C.n < CONVOI.arrets.length && C.s >= C.len * CONVOI.arrets[C.n]) { C.n++; this.assautC(); }
      else if (C.s >= C.len - 1) { const b = this.creer(this.ordB[0], centre(L.n - 1), centre(L.m >> 1), { lent: this.lentB(0) }); b.pv = b.pvm = Math.round(b.pvm * .7 * (1 + .75 * (this.nb - 1))); C.ids = [b.id]; C.e = 'boss'; C.t = 1e9; this.tous({ t: 'msg', k: 'maitre' }); }
    }
  },
  /* cases à la bonne distance du chariot ; de préférence devant lui */
  casesC(a, b, dev) { const D = this.fluxDe(this.lant), L = this.L, l = [], c0 = caseDe(this.lant.x); for (let i = 0; i < D.length; i++) if (D[i] >= a && D[i] <= b && (!dev || i % L.n >= c0)) l.push(i); return l.length ? l : dev ? this.casesC(a, b) : [L.id(L.n - 1, L.m >> 1)]; },
  groupeC(i, bu) { const av = this.mo.length; this.groupe({ c: i % this.L.n, l: Math.floor(i / this.L.n) }, bu, this.hz); return this.mo.slice(av).map(m => { m.dort = 0; m.chasse = 1; m.flamme = this.hz.chance(.5) && m.k !== 'ombre' && m.k !== 'voleur'; return m; }); },
  assautC() { const C = this.conv, l = this.hz.melange(this.casesC(3, 5)), n = 2 + (this.nb > 2 ? 1 : 0), bu = (CONVOI.ass[0] + CONVOI.ass[1] * C.n) * this.nbF * this.D.nb / n; C.e = 'as'; C.t = 50; C.ids = []; for (let i = 0; i < n; i++) C.ids.push(...this.groupeC(l[i % l.length], bu).map(m => m.id)); this.tous({ t: 'msg', k: 'convoi', q: 'assaut' }); },
  vaguesC(dt) {
    const C = this.conv, u = this.trajet, tot = this.T < 20; if (C.e === 'fin') return;
    this.tErr -= dt * (C.e === 'as' ? .35 : C.e === 'boss' ? .4 : 1); if (this.tErr <= 0 && this.mo.length < 12 + 8 * this.nb) { /* chariot arrêté : les monstres arrivent moins vite, on peut toujours s'en sortir */ this.tErr = (C.e === 'av' ? 1 : 1.5) * (CONVOI.ecart - .9 * u) / (this.nbF * .85 * this.D.nb); this.groupeC(this.hz.choix(this.casesC(tot ? 3 : 4, tot ? 4 : 7, this.hz.chance(.7))), CONVOI.grp[0] + CONVOI.grp[1] * u); }
    this.tObj -= dt; if (this.tObj <= 0) { this.tObj = 17 / (1 + .3 * (this.nb - 1)); this.nObj = (this.nObj || 0) + 1; if (this.objets.filter(o => dist(o.x, o.y, this.lant.x, this.lant.y) < 1100).length < 7) { const i = this.hz.choix(this.casesC(1, 5, 1)), k = ['coeur', 0, 'huile', 'coeur', 'arme', 0][this.nObj % 6]; if (k && !(k === 'huile' && this.D.traque && this.nObj % 12 > 6)) this.ajoute({ k, x: centre(i % this.L.n), y: centre(Math.floor(i / this.L.n)), ...(k === 'arme' ? this.tireA(this.hz, this.nivA, 1, 1.5) : {}) }); } }
  },
});
