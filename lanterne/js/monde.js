/* Le monde : tourne chez l'hôte (ou en solo). Aucun accès à l'écran : les robots s'en servent aussi. */
'use strict';
const HUILE_MAX = 200;
class Monde {
  constructor(o) {
    Object.assign(this, { mode: 'descente', diff: 'difficile', graine: 'x' }, o);
    if (this.mode === 'jour') this.diff = 'difficile';
    this.D = DIFFS[this.diff]; this.M = MODES[this.mode] || { nom: '' }; this.j = []; this.prof = 0; this.pts = 0; this.T = 0; this.tEt = 0; this.sortie = []; this.nid = 1; this.fini = null;
    this.st = { tues: 0, parf: 0, releves: 0, boss: {}, or: 0, dmg: {} }; this.secours = 1; this.huile = this.mode === 'veillee' ? 120 : 110; this.lieu = 'crypte'; this.or = 0; this.souffle = 0;
    this.hz = new Hasard(this.graine + ':vie:' + Math.floor(Math.random() * 1e9)); this.vide();
  }
  vide() { Object.assign(this, { mo: [], tirs: [], dangers: [], objets: [], toiles: [], fus: [], plus: [], ferme: false }); }
  ev(to, e) { this.sortie.push({ to, e }); }
  tous(e) { this.ev(null, e); }
  get nb() { return Math.max(1, this.j.length); }
  get nbF() { return 1 + .72 * (this.nb - 1); }
  get force() { return this.mode === 'veillee' ? 1 + this.T / 38 : this.mode === 'pillage' ? 2 + this.T / 65 + (this.nb - 1) * .3 : this.mode === 'fuite' ? this.prof : 1 + (this.prof - 1) * 1.8; }
  vivants() { return this.j.filter(p => !p.tombe); }
  ajouter(p) { this.j.push(p); if (this.L) { const s = this.lant || this.dep; this.placer(p, s.x, s.y, true); } }
  retirer(id) { const p = this.j.find(q => q.id === id); if (!p) return; if (this.lant.p === id) this.poserLant(p); this.j = this.j.filter(q => q !== p); }
  placer(p, x, y, debut) { const i = this.j.indexOf(p), a = i * TAU / 4 + .4; this.ev(p.id, { t: 'place', x: x + Math.cos(a) * 40, y: y + Math.sin(a) * 40, debut }); }

  /* ───── création d'un étage ───── */
  etage() {
    this.prof++; this.vide(); this.tEt = 0; this.souffle = 0; const P = this.prof, r = new Hasard(this.graine + ':' + P), duo = this.nb - 1; this.r = r;
    const antre = this.mode === 'descente' || this.mode === 'jour' ? P % 5 === 0 : false; if (antre) this.lieu = 'antre';
    if (this.mode === 'fuite' && P === 1) this.lieu = 'crypte';
    const F = LIEUX[this.lieu], o = { fissures: F.fissures, eau: F.eau, grilles: F.grilles };
    let n = Math.min(17, Math.round(6 + P * .36 + duo * .6)), m = Math.min(13, Math.round(4.6 + P * .27 + duo * .45));
    if (this.mode === 'fuite') { n = Math.min(19, Math.round(8 + P * .7)); m = Math.min(13, Math.round(5 + P * .4)); o.boucles = .5; o.salles = 1; }
    if (this.mode === 'pillage') { n = 14 + duo; m = 10 + duo; o.boucles = .45; }
    if (this.mode === 'veillee') { n = 9; m = 7; o.boucles = 1; o.centre = 3; o.salles = 2; }
    if (this.mode === 'tuto') { n = 6; m = 4; o.salles = 0; o.boucles = 0; }
    if (antre) { n = Math.max(9, n - 1) | 1; m = Math.max(7, m - 1) | 1; o.centre = 3; o.salles = 1; }
    const L = this.L = Laby.creer(n, m, r, o); this.vu = new Uint8Array(n * m); this.flux = new Map(); this.flV = {};
    /* départ, distances, portes */
    let dep = this.mode === 'veillee' || this.mode === 'pillage' ? [n >> 1, m >> 1] : r.choix([[0, 0], [n - 1, 0], [0, m - 1], [n - 1, m - 1]]);
    this.dep = { x: centre(dep[0]), y: centre(dep[1]) }; const D = this.Dd = L.distances([dep], true);
    const cases = []; for (let l = 0; l < m; l++) for (let c = 0; c < n; c++) cases.push({ c, l, d: D[L.id(c, l)], s: L.sorties(c, l), i: L.id(c, l) });
    const loin = cases.slice().sort((a, b) => b.d - a.d), dmax = loin[0].d, pris = new Set([L.id(...dep)]);
    const prend = (f, note) => { let best = null, bn = -1e9; for (const q of cases) if (!pris.has(q.i) && f(q)) { const v = note(q) + r.n() * 3; if (v > bn) { bn = v; best = q; } } if (best) pris.add(best.i); return best; };
    const ecart = (l, q) => l.length ? Math.min(...l.map(o => Math.abs(o.c - q.c) + Math.abs(o.l - q.l))) : 4;
    const pose = (k, q, x) => { if (!q) return null; const ob = { id: this.nid++, k, x: centre(q.c), y: centre(q.l), ...x }; this.objets.push(ob); return ob; };
    this.sceaux = 0; const gr = [];
    if (this.mode !== 'veillee' && this.mode !== 'pillage') {
      const nbP = P >= 2 && this.mode !== 'tuto' ? 2 : 1, pl = [];
      const suiv = Object.keys(LIEUX).filter(k => k !== 'antre' && k !== this.lieu), ch = r.melange(suiv.slice());
      const prochAntre = this.mode !== 'fuite' && (P + 1) % 5 === 0;
      for (let i = 0; i < nbP; i++) { const q = prend(q => q.d >= dmax * .62, q => q.d * .5 + (q.s === 1 ? 3 : 0) + ecart(pl, q)); if (q) { pl.push(q); pose('porte', q, { lieu: prochAntre ? 'antre' : P === 1 ? 'crypte' : ch[i], ouv: 0 }); } }
      const ns = this.mode === 'tuto' ? 1 : antre ? 0 : this.mode === 'fuite' ? (P > 3 ? 1 : 0) : Math.min(4, P < 2 ? 1 : 1 + Math.floor(P / 3) + (duo > 1 ? 1 : 0));
      for (let i = 0; i < ns; i++) { const q = prend(q => q.d >= 3, q => (q.s === 1 ? 3 : 0) + ecart(gr.concat(pl), q) + q.d * .1); if (q) { gr.push(q); pose('sceau', q, { on: 0 }); this.sceaux++; } }
      const nt = this.mode === 'tuto' ? 1 : Math.min(4, 1 + Math.floor(n * m / 60) + (duo > 0 ? 1 : 0)), bl = [];
      for (let i = 0; i < nt; i++) { const q = prend(q => q.d >= dmax * .35, q => ecart(bl.concat(pl), q) * 1.2); if (q) { bl.push(q); pose('balise', q, { on: 0 }); } }
    } else if (this.mode === 'pillage') {
      const bl = []; for (let i = 0; i < 4; i++) { const q = prend(q => q.d >= dmax * .45, q => ecart(bl, q) * 1.5); if (q) { bl.push(q); pose('balise', q, { on: 0 }); } }
      for (let i = 0; i < 34 + duo * 9; i++) { const q = prend(q => q.d >= 3, q => (q.s === 1 ? 4 : 0) + r.n() * 6); if (q) { const v = Math.round((14 + q.d * 5.5 * r.entre(.7, 1.3)) / 5) * 5; pose('or', q, { v }); if (v > 90 && r.chance(.6)) this.groupe(q, 2 + v / 60, r); } }
    }
    /* trésors */
    const T = F.tresor || 1, na = this.mode === 'tuto' ? 1 : Math.round((1.6 + duo * .8 + (P < 3 ? .5 : 0)) * T) + (this.mode === 'pillage' ? 3 : 0);
    if (this.mode === 'veillee') { this.objets.push({ id: this.nid++, k: 'arme', x: this.dep.x - 120, y: this.dep.y + 130, a: r.choix(LISTE_ARMES), n: 1 }, { id: this.nid++, k: 'arme', x: this.dep.x + 120, y: this.dep.y + 130, a: r.choix(LISTE_ARMES), n: 1 }); }
    else {
      for (let i = 0; i < na; i++) pose('arme', prend(q => q.d >= 2, q => (q.s === 1 ? 4 : 0) + r.n() * 4), { a: this.mode === 'tuto' ? 'epee' : r.choix(LISTE_ARMES), n: Math.max(1, Math.floor(this.force) + (r.chance(.25) ? 1 : 0)) });
      if (this.mode !== 'pillage' && this.mode !== 'fuite') for (let i = 0; i < Math.round((1.4 + n * m / 45 + duo * .35) * T); i++) { const q = prend(q => q.d >= 2, q => (q.s === 1 ? 3 : 0) + r.n() * 5); if (q) { if (P >= 4 && r.chance((F.p.mimic || .5) * .06)) this.creer('mimic', centre(q.c), centre(q.l), { dort: 1 }); else pose('huile', q); } }
      for (let i = 0; i < 1 + Math.floor(duo / 2) + (P > 4 ? 1 : 0); i++) pose('coeur', prend(q => q.d >= 2, q => r.n() * 6));
    }
    /* monstres */
    if (this.mode === 'tuto') { for (const o of this.objets) if (o.k === 'sceau' || o.k === 'arme') this.creer('rampant', o.x + 40, o.y, { dort: 1 }); }
    else if (this.mode !== 'veillee') {
      let b = (4.5 + P * 2.7) * this.nbF * this.D.nb * (this.mode === 'fuite' ? .55 : this.mode === 'pillage' ? 2.6 : 1);
      for (const q of gr) { const c = 1.5 + P * .45; this.groupe(q, c, r); b -= c * .6; }
      const li = r.melange(cases.filter(q => q.d >= 4)); let k = 0;
      while (b > 0 && li.length) { const c = Math.min(b + .5, r.entre(1, 2.2 + P * .35)); this.groupe(li[k++ % li.length], c, r); b -= c; if (k > 80) break; }
    }
    if (antre) { const B = ['minotaure', 'matriarche', 'eteigneur'][(Math.floor(P / 5) - 1) % 3], b = this.creer(B, centre(n >> 1), centre(m >> 1), { dort: 1 }); b.pv = b.pvm = Math.round(b.pvm * (1 + .75 * duo)); this.ferme = true; }
    this.lant = { x: this.dep.x, y: this.dep.y + 30, p: null, fixe: this.mode === 'veillee' };
    if (this.mode === 'descente' || this.mode === 'jour') { if (P > 1) this.huile = Math.min(HUILE_MAX, this.huile + 50); }
    this.tErr = 16; this.tFeu = 4; this.tGr = 6; this.tObj = 14; this.veille = this.mode === 'fuite' ? Math.max(5, 13 - P * .45) : 0;
    this.tous({ t: 'etage', ...this.photo() });
    for (const p of this.j) this.placer(p, this.dep.x, this.dep.y, P === 1);
    if (this.nb === 1 && !this.lant.fixe) this.lant.p = this.j[0].id;
  }
  photo() { const L = this.L; return { mode: this.mode, diff: this.diff, prof: this.prof, lieu: this.lieu, n: L.n, m: L.m, tu: Array.from(L.t).join(''), eau: Object.keys(L.eau).map(Number), salles: L.salles, objets: this.objets, dep: this.dep, sceaux: this.sceaux, ferme: this.ferme, lant: this.lant, vu: Array.from(this.vu).join(''), pts: this.pts, T: this.T }; }
  groupe(q, budget, r) {
    const F = LIEUX[this.lieu], ok = {}; for (const k in F.p) if (MONSTRES[k].prof <= Math.ceil(this.force) && k !== 'mimic') ok[k] = F.p[k]; if (!Object.keys(ok).length) ok.rampant = 1;
    let g = 0; while (budget > .4 && g < 9) { let k = r.poids(ok); let c = MONSTRES[k].pts / 10; if (c > budget + 1) { k = 'rampant'; c = 1; if (!ok.rampant && g) break; } const nb = k === 'nuee' ? 4 : 1; if (k === 'nuee') c = 1.6; for (let i = 0; i < nb; i++) { const a = r.n() * TAU, d = r.entre(10, 58); this.creer(k, centre(q.c) + Math.cos(a) * d, centre(q.l) + Math.sin(a) * d, { dort: 1 }); } budget -= c; g++; }
  }
  creer(k, x, y, o = {}) {
    const B = MONSTRES[k], f = Math.max(1, this.force), pv = k === 'veilleur' ? 1e9 : Math.round(B.pv * (1 + .17 * (f - 1) + .022 * (f - 1) ** 2) * this.D.pv);
    const m = { id: this.nid++, k, x, y, a: this.hz.n() * TAU, r: B.r, pv, pvm: pv, s: 'va', t: 0, cd: this.hz.entre(.3, 1.2), fr: 0, nf: 0, v: B.v * (1 + Math.min(.3, .014 * (f - 1))) * this.hz.entre(.94, 1.06), prot: 0, eto: 0, brul: 0, ph: this.hz.n() * 9, dort: 0, vx: 0, vy: 0, ...o };
    this.L.pousse(m, m.r); this.mo.push(m); return m;
  }
  dg(m, x) { return x * (1 + .085 * (Math.max(1, this.force) - 1)) * this.D.dmg; }
  danger(o) { const h = { id: this.nid++, f: 'c', a: 0, r: 0, l: 0, w: 0, d: .16, dmg: 0, k: '', libre: 0, ...o }; h.t0 = h.t; this.dangers.push(h); return h; }
  tir(o) { const b = { id: this.nid++, r: 8, ami: 0, vie: 3, reb: 0, k: 'crachat', touches: null, ...o }; if (LIEUX[this.lieu].rebond) b.reb += LIEUX[this.lieu].rebond; this.tirs.push(b); return b; }

  /* ───── lumière ───── */
  rayonLant() { if (this.mode === 'tuto') return 360; const h = this.mode === 'fuite' || this.mode === 'pillage' ? 90 : this.huile; let r = h <= 0 ? 90 : 235 + 135 * Math.min(1, h / 90); if (this.souffle > 0) r *= .45; return r * (LIEUX[this.lieu].lum || 1); }
  posLant() { const p = this.lant.p && this.j.find(q => q.id === this.lant.p); return p || this.lant; }
  eclaire(x, y) { const l = this.posLant(), R = this.rayonLant(); if ((x - l.x) ** 2 + (y - l.y) ** 2 < R * R && this.L.vue(l.x, l.y, x, y)) return true; for (const f of this.fus) if (dist(x, y, f.x, f.y) < 240 && this.L.vue(f.x, f.y, x, y)) return true; return false; }

  /* ───── une image ───── */
  pas(dt) {
    if (this.fini) return; this.T += dt; this.tEt += dt; this.souffle -= dt;
    const F = LIEUX[this.lieu], viv = this.vivants(), L = this.L;
    const lp = this.posLant(); this.lant.x = lp.x; this.lant.y = lp.y;
    /* huile */
    if (this.mode === 'descente' || this.mode === 'jour') this.huile = Math.max(0, this.huile - dt * this.D.huile);
    if (this.mode === 'veillee') this.huile = Math.max(0, this.huile - dt * .3 * this.D.huile);
    if (this.mode === 'pillage' && this.T >= 300) return this.fin('temps');
    if (this.mode === 'veillee' && this.huile <= 0) return this.fin('huile');
    /* Veilleur */
    const V = this.mo.find(m => m.k === 'veilleur');
    if (this.mode === 'fuite') { if (!V && this.tEt > this.veille) { this.creer('veilleur', this.dep.x, this.dep.y, { v: 132 + this.prof * 7 }); this.tous({ t: 'msg', k: 'veilleur' }); } }
    else if (this.mode === 'descente' || this.mode === 'jour') {
      if (this.huile <= 0 && !V) { const D = this.fluxDe(this.lant); let q = null, bd = -1; for (let i = 0; i < D.length; i++) if (D[i] < 9999 && D[i] > bd) { bd = D[i]; q = i; } if (q !== null) { this.creer('veilleur', centre(q % L.n), centre(Math.floor(q / L.n)), { v: 118 + this.prof * 3 }); this.tous({ t: 'msg', k: 'veilleur' }); } }
      if (V && this.huile > 10) { this.mo.splice(this.mo.indexOf(V), 1); this.fx('dispar', V.x, V.y); this.tous({ t: 'msg', k: 'parti' }); }
    }
    /* grilles, sol de feu */
    if (F.grilles) { this.tGr -= dt; if (this.tGr <= 0) { this.tGr = 6; const ok = [...this.j, ...this.mo]; L.bascule(); this.tous({ t: 'grilles', tu: Array.from(L.t).join('') }); for (const e of ok) if (e.r) L.pousse(e, e.r); } }
    if (F.feu) { this.tFeu -= dt; if (this.tFeu <= 0 && viv.length) { this.tFeu = Math.max(.7, 1.9 - this.prof * .04) / this.nb; const p = this.hz.choix(viv), a = this.hz.n() * TAU, d = this.hz.entre(0, 130), q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; L.pousse(q, 40); this.danger({ x: q.x, y: q.y, r: 46, t: 1, d: .35, dmg: this.dg(0, 18), k: 'feu', brule: 1 }); } }
    /* zones de danger */
    for (const h of this.dangers) { const av = h.t; h.t -= dt; if (av > 0 && h.t <= 0) { this.fx('zone', h.x, h.y, { h: h.k, r: h.r || h.w, f: h.f, a: h.a, l: h.l }); if (h.casse) this.casser(h.x, h.y, h.r); if (h.mo) for (const m of this.mo.slice()) if (m.id !== h.m && toucheZone(h, m.x, m.y, m.r) && L.vue(h.x, h.y, m.x, m.y)) this.frapper(m, h.mo, h.pj ? this.j.find(q => q.id === h.pj) : null, { x: h.x, y: h.y, kb: 200, k: h.pj ? 'bombes' : undefined }); } }
    this.dangers = this.dangers.filter(h => h.t > -h.d); this.toiles = this.toiles.filter(t => (t.t -= dt) > 0); this.fus = this.fus.filter(f => { f.t -= dt; if (f.vx) { f.x += f.vx * dt; f.y += f.vy * dt; const k = Math.exp(-dt * 2.4); f.vx *= k; f.vy *= k; if (L.pousse(f, 6)) { f.vx *= .3; f.vy *= .3; } } return f.t > 0; });
    this.majTirs(dt); for (const m of this.mo.slice()) if (m.pv > 0) this.majMonstre(m, dt);
    /* monstres qui se poussent */
    const mo = this.mo; for (let i = 0; i < mo.length; i++) for (let k = i + 1; k < mo.length; k++) { const a = mo[i], b = mo[k], dx = b.x - a.x, dy = b.y - a.y, q = a.r + b.r; if (Math.abs(dx) > q || Math.abs(dy) > q) continue; const d = Math.hypot(dx, dy) || 1; if (d < q) { const f = (q - d) / 2 * .5, u = dx / d, v = dy / d, pa = a.r / (a.r + b.r); a.x -= u * f * (1 - pa) * 2; a.y -= v * f * (1 - pa) * 2; b.x += u * f * pa * 2; b.y += v * f * pa * 2; } }
    this.plus = this.plus.filter(z => { z.t -= dt; if (z.t <= 0) { z.f(); return false; } return true; });
    this.interactions(dt); this.decouvrir(dt);
    /* renforts */
    if (this.mode !== 'veillee' && this.mode !== 'tuto') { this.tErr -= dt; if (this.tErr <= 0) { this.tErr = Math.max(6, (this.mode === 'pillage' ? 13 : 19) - this.prof * .7) / (this.nbF * this.D.nb); if (this.mo.filter(m => !m.dort).length < 6 + 5 * this.nb) this.renfort(1 + this.force * .32); } }
    else if (this.mode === 'veillee') this.vagues(dt);
    /* soin près de la lanterne, relever, fin */
    let deb = 0; for (const p of this.j) {
      if (!p.tombe) { deb++; p.relT = 0; if (p.soinT > 4 && p.pv < p.pvm && this.huile > 0 && dist(p.x, p.y, this.lant.x, this.lant.y) < 150) { p.sA = (p.sA || 0) + dt * 2; if (p.sA >= 4) { p.sA = 0; this.ev(p.id, { t: 'soin', v: 4 }); } } continue; }
      p.relT = p.relT || 0; let k = 0; for (const q of viv) if (q !== p && q.e && dist(p.x, p.y, q.x, q.y) < 75) k += 1; if (viv.length && dist(p.x, p.y, this.lant.x, this.lant.y) < 110) k += .35;
      p.relT = Math.max(0, p.relT + dt * (k ? k / 1.5 : -.3)); if (p.relT >= 1) { this.st.releves++; this.relever(p, 45); continue; }
      const attente = this.mode === 'pillage' ? 8 : 20; p.autoT = attente - p.tTombe;
      if (p.tTombe > attente && (viv.length || this.mode === 'pillage')) { if (this.mode !== 'pillage') this.huile = Math.max(0, this.huile - 15); this.relever(p, 60, this.lant); }
    }
    if (!deb && this.j.length && this.mode !== 'pillage') { if (this.mode === 'tuto') { for (const p of this.j) if (p.tTombe > 1.5) this.relever(p, 100, this.dep); } else if (this.nb === 1 && this.secours > 0) { const p = this.j[0]; if (p.tTombe > 1.6) { this.secours--; this.relever(p, 70); this.fx('secours', p.x, p.y); for (const m of this.mo) if (dist(m.x, m.y, p.x, p.y) < 260) { this.pousserM(m, p.x, p.y, 500); m.eto = 1.6; } this.dangers = []; } } else if (this.j.every(p => p.tTombe > 1.2)) this.fin('mort'); }
  }
  relever(p, v, ou) { p.relT = 0; if (p.tombe) { p.tombe = false; p.pv = v; p.tTombe = 0; } this.ev(p.id, { t: 'releve', v, ...(ou ? { x: ou.x + 20, y: ou.y + 20 } : {}) }); this.fx('releve', ou ? ou.x : p.x, ou ? ou.y : p.y); }
  fin(c) { this.fini = c; if (this.mode !== 'tuto') this.st.or = this.or; this.tous({ t: 'fin', c, prof: this.prof, T: this.T, pts: Math.round(this.pts), or: this.or, st: this.st, js: this.j.map(p => ({ id: p.id, nom: p.nom, coul: p.coul, robot: !!p.robot, tues: p.tues || 0, dmg: Math.round(p.dmgT || 0), parf: p.parfT || 0, serie: p.maxS || 0, rel: p.relN || 0, bal: p.balN || 0 })) }); }
  fx(k, x, y, o) { this.tous({ t: 'fx', k, x: Math.round(x), y: Math.round(y), ...o }); }
  score() { return this.mode === 'pillage' ? this.or : this.mode === 'veillee' ? Math.floor(this.T) : this.prof; }

  /* cases découvertes, partagées entre tous les joueurs */
  decouvrir(dt) {
    this.tVu = (this.tVu || 0) - dt; if (this.tVu > 0) return; this.tVu = .12; const L = this.L, n = [];
    const voit = (c, l) => { const i = L.id(c, l); if (!this.vu[i]) { this.vu[i] = 1; n.push(i); } };
    const depuis = (e, port) => { const c = Math.min(L.n - 1, caseDe(e.x)), l = Math.min(L.m - 1, caseDe(e.y)); voit(c, l); for (let d = 0; d < 4; d++) { let a = c, b = l; for (let k = 0; k < port && L.ouvert(a, b, d); k++) { a += DIRS[d][0]; b += DIRS[d][1]; voit(a, b); } } };
    for (const p of this.j) if (!p.tombe) depuis(p, this.lant.p === p.id ? 2 : 1); if (!this.lant.p) depuis(this.lant, 1); for (const f of this.fus) depuis(f, 2);
    if (n.length) { this.tous({ t: 'vu', l: n }); this.pts += n.length; }
  }
  fluxDe(e) { const L = this.L, i = L.id(Math.min(L.n - 1, caseDe(e.x)), Math.min(L.m - 1, caseDe(e.y))); if (this.fluxV !== L.v) { this.flux.clear(); this.fluxV = L.v; } let D = this.flux.get(i); if (!D) { if (this.flux.size > 240) this.flux.clear(); D = L.distances([[i % L.n, Math.floor(i / L.n)]]); this.flux.set(i, D); } return D; }
  casser(x, y, r) { const L = this.L, a = tuile(x - r), b = tuile(x + r), c = tuile(y - r), d = tuile(y + r); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (L.get(i, j) === FISSURE) { L.set(i, j, SOL); this.tous({ t: 'casse', i, j }); this.fx('mur', posT(i) + tailleT(i) / 2, posT(j) + tailleT(j) / 2); } }

  /* ───── objets : tout passe par « maintenir E » ou marcher dessus ───── */
  interactions(dt) {
    const lp = this.lant;
    for (const p of this.j) if (!p.e) p.eLib = true;
    for (const o of this.objets.slice()) {
      let pr = null, k = 0; for (const p of this.j) if (!p.tombe && dist(p.x, p.y, o.x, o.y) < 58) { pr = pr || p; if (p.e && (o.k !== 'arme' || p.eLib)) { k++; pr = p; } }
      if (o.k === 'huile' && pr) { this.huile = Math.min(HUILE_MAX, this.huile + (this.mode === 'veillee' ? 22 : 26)); this.ote(o, pr); }
      else if (o.k === 'coeur' && pr) { const b = this.j.filter(p => !p.tombe && dist(p.x, p.y, o.x, o.y) < 58 && p.pv < p.pvm)[0]; if (b) { this.ev(b.id, { t: 'soin', v: 45 }); this.ote(o, b); } }
      else if (o.k === 'or' && pr) { pr.or += o.v; this.ote(o, pr); }
      else if (o.k === 'arme') { if (k) { o.av = (o.av || 0) + dt / .25; if (o.av >= 1) { pr.eLib = false; this.ev(pr.id, { t: 'prends', k: o.a, n: o.n }); this.ote(o, pr); } } else o.av = 0; }
      else if (o.k === 'sceau' && !o.on) { o.av = borne((o.av || 0) + (k ? k * dt / 1.4 : -dt * .5), 0, 1); if (o.av >= 1) { o.on = 1; this.maj(o); this.pts += 60 * this.prof; this.fx('sceau', o.x, o.y); const reste = this.objets.filter(q => q.k === 'sceau' && !q.on).length; this.tous({ t: 'msg', k: reste ? 'sceau' : 'ouvert', n: reste }); if (this.mode !== 'tuto' && this.prof > 1) this.renfort(1.2 + this.prof * .3, o); } }
      else if (o.k === 'balise' && !o.on) { o.av = borne((o.av || 0) + (k ? k * dt / .9 : -dt * .5), 0, 1); if (o.av >= 1) { o.on = this.T || .1; pr.balN = (pr.balN || 0) + 1; this.maj(o); this.fx('balise', o.x, o.y); this.tous({ t: 'msg', k: 'balise', p: pr.id }); } }
      else if (o.k === 'porte') { const libre = !this.ferme && !this.objets.some(q => q.k === 'sceau' && !q.on); if (libre && dist(lp.x, lp.y, o.x, o.y) < 85) { o.av = (o.av || 0) + dt / 1; if (o.av >= 1) { this.descendre(o); return; } } else o.av = Math.max(0, (o.av || 0) - dt); }
    }
    if (this.mode === 'pillage') for (const p of this.j) if (!p.tombe && p.or > 0 && dist(p.x, p.y, lp.x, lp.y) < 95 && (lp.p !== p.id || this.nb === 1)) { this.or += p.or; this.pts = this.or; this.tous({ t: 'depot', p: p.id, v: p.or }); p.or = 0; this.fx('depot', p.x, p.y); }
    if (this.mode === 'pillage' && lp.p && this.nb > 1) { const p = this.j.find(q => q.id === lp.p); if (p && p.or > 0) { this.or += p.or; this.pts = this.or; this.tous({ t: 'depot', p: p.id, v: p.or }); p.or = 0; } }
  }
  descendre(o) { this.pts += 500 * this.prof + Math.round(Math.max(0, 120 - this.tEt)) * 3; if (this.mode === 'tuto') return this.fin('tuto'); if (this.prof % 3 === 0) this.secours = Math.min(2, this.secours + 1); this.lieu = o.lieu; this.etage(); }
  ote(o, p) { this.objets.splice(this.objets.indexOf(o), 1); this.tous({ t: 'ote', id: o.id }); if (p) this.fx('pris', o.x, o.y, { o: o.k }); }
  maj(o) { this.tous({ t: 'maj', o: { id: o.id, on: o.on } }); }
  ajoute(o) { o.id = this.nid++; this.L.pousse(o, 22); this.objets.push(o); this.tous({ t: 'plus', o }); }
  poserLant(p) { this.lant.p = null; this.lant.x = p.x; this.lant.y = p.y; }

  /* ───── renforts : jamais sous les yeux d'un joueur ───── */
  renfort(budget, pres) {
    const viv = this.vivants(); if (!viv.length) return; const L = this.L, p = pres || this.hz.choix(viv), D = this.fluxDe(p), l = [];
    for (let i = 0; i < D.length; i++) if (D[i] >= 3 && D[i] <= 8) { const x = centre(i % L.n), y = centre(Math.floor(i / L.n)); if (!viv.some(q => dist(q.x, q.y, x, y) < 330 || (dist(q.x, q.y, x, y) < 750 && L.vue(q.x, q.y, x, y)))) l.push(i); }
    if (!l.length) return; const i = this.hz.choix(l), av = this.mo.length; this.groupe({ c: i % L.n, l: Math.floor(i / L.n) }, budget, this.hz); for (const m of this.mo.slice(av)) { m.dort = 0; m.chasse = 1; }
  }
  vagues(dt) {
    this.tErr -= dt; if (this.tErr <= 0 && this.mo.length < 14 + 9 * this.nb) { this.tErr = Math.max(1.4, 6 - this.T / 80) / (this.nbF * .85 * this.D.nb); const L = this.L, D = this.fluxDe(this.lant), l = []; for (let i = 0; i < D.length; i++) if (D[i] >= 4 && D[i] < 9999) l.push(i); const i = this.hz.choix(l), av = this.mo.length; this.groupe({ c: i % L.n, l: Math.floor(i / L.n) }, 1 + this.T / 85, this.hz); for (const m of this.mo.slice(av)) { m.dort = 0; m.chasse = 1; m.flamme = this.hz.chance(.5) && m.k !== 'ombre' && m.k !== 'voleur'; } }
    if (this.T > 90 && !this.b1 || this.T > 90 + 110 * (this.b1 || 0)) { this.b1 = (this.b1 || 0) + 1; const L = this.L, b = this.creer(['minotaure', 'matriarche', 'eteigneur'][(this.b1 - 1) % 3], centre(0), centre(0)); b.pv = b.pvm = Math.round(b.pvm * .5 * (1 + .6 * (this.nb - 1))); this.tous({ t: 'msg', k: 'maitre' }); }
    this.tObj -= dt; if (this.tObj <= 0) { this.tObj = 13 / (1 + .3 * (this.nb - 1)); this.nObj = (this.nObj || 0) + 1; if (this.objets.length < 9) { const L = this.L, k = ['huile', 'arme', 'coeur'][this.nObj % 3], x = centre(this.hz.ent(0, L.n - 1)), y = centre(this.hz.ent(0, L.m - 1)); this.ajoute({ k, x, y, ...(k === 'arme' ? { a: this.hz.choix(LISTE_ARMES), n: Math.floor(this.force) } : {}) }); } }
  }

  /* ───── actions des joueurs ───── */
  action(p, a) {
    if (a.t === 'fx') this.tous({ t: 'fx', de: p.id, k: a.k, x: a.x, y: a.y, a: a.a, v: a.v });
    else if (a.t === 'att') { this.tous({ t: 'coup', de: p.id, k: a.k, x: a.x, y: a.y, a: a.a, ch: a.ch, v: a.v, b: a.b, pf: a.pf }); this.attaque(p, a); }
    else if (a.t === 'fusee') { this.fus.push({ id: this.nid++, x: a.x, y: a.y, vx: Math.cos(a.a) * 720, vy: Math.sin(a.a) * 720, t: 14, c: p.coul }); this.tous({ t: 'fx', k: 'fusee', x: a.x, y: a.y }); }
    else if (a.t === 'lant') { if (this.lant.fixe) return; if (this.lant.p === p.id) { this.poserLant(p); this.fx('lant', p.x, p.y); } else { const q = this.posLant(); if (dist(p.x, p.y, q.x, q.y) < 90) { this.lant.p = p.id; this.fx('lant', p.x, p.y); } } }
    else if (a.t === 'ping') this.tous({ t: 'ping', p: p.id, x: a.x, y: a.y });
    else if (a.t === 'parfait') { this.st.parf++; p.parfT = (p.parfT || 0) + 1; this.pts += 5 * this.prof; this.tous({ t: 'fx', k: 'parfait', x: a.x, y: a.y, de: p.id }); }
    else if (a.t === 'renvoi') { const b = this.tirs.find(q => q.id === a.id); if (b) this.renvoyer(b, a.a, p); }
    else if (a.t === 'mange') { const b = this.tirs.find(q => q.id === a.id); if (b) b.vie = 0; }
    else if (a.t === 'contact') { const m = this.mo.find(q => q.id === a.m); if (m) { if (m.k === 'statue') { m.fr = 0; m.eto = 1.2; } if (m.k === 'voleur' && !m.butin) this.vole(m); } }
    else if (a.t === 'jette') this.ajoute({ k: 'arme', a: a.k, n: a.n, x: p.x, y: p.y });
    else if (a.t === 'tombe') { this.fx('tombe', p.x, p.y); this.tous({ t: 'msg', k: 'tombe', p: p.id }); if (this.lant.p === p.id) this.poserLant(p); if (p.or) { const v = Math.floor(p.or / 2); p.or = 0; if (v) this.ajoute({ k: 'or', v, x: p.x, y: p.y }); } }
  }
  renvoyer(b, a, p) { const v = Math.hypot(b.vx, b.vy) * 1.7; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.ami = 1; b.p = p.id; b.dmg = b.dmg * 3 * multNiv(p.arme.n) / this.D.dmg; b.vie = 2; b.touches = null; this.fx('renvoi', b.x, b.y); }
  attaque(p, a) {
    const W = ARMES[a.k], N = multNiv(a.n) * (a.b || 1), D = W.dmg * N, L = this.L, dx = Math.cos(a.a), dy = Math.sin(a.a);
    const voit = m => L.vue(a.x, a.y, m.x, m.y) || dist(a.x, a.y, m.x, m.y) < m.r + 24;
    const arc = (po, ar, f) => { for (const m of this.mo.slice()) { const d = dist(a.x, a.y, m.x, m.y); if (d < po + m.r && (d < m.r + 20 || Math.abs(angDiff(a.a, Math.atan2(m.y - a.y, m.x - a.x))) < ar / 2 + Math.asin(Math.min(1, m.r / d)) * .8) && voit(m)) f(m); } };
    const renv = (po, ar) => { for (const b of this.tirs) if (!b.ami && dist(b.x, b.y, a.x, a.y) < po + 14 && Math.abs(angDiff(a.a, Math.atan2(b.y - a.y, b.x - a.x))) < ar / 2 + .2) this.renvoyer(b, a.a, p); };
    switch (a.k) {
      case 'dagues': arc(W.portee, W.arc, m => { const dos = Math.abs(angDiff(m.a, Math.atan2(m.y - a.y, m.x - a.x))) < 1.15; this.frapper(m, D * (dos ? 2.5 : 1), p, { ...a, crit: dos, kb: 50 }); }); break;
      case 'epee': arc(W.portee, W.arc, m => this.frapper(m, D, p, { ...a, kb: 190 })); renv(W.portee, W.arc); break;
      case 'bouclier': arc(W.portee, W.arc, m => this.frapper(m, D + (a.s || 0) * 45 * N, p, { ...a, crit: a.s > 0, kb: 330, eto: .4 })); renv(W.portee, W.arc); break;
      case 'lance': { const l = Math.min(W.portee, L.rayon(a.x, a.y, dx, dy, W.portee).d); for (const m of this.mo.slice()) { const u = (m.x - a.x) * dx + (m.y - a.y) * dy, v = Math.abs((m.x - a.x) * dy - (m.y - a.y) * dx); if (u > -4 && u < l + m.r && v < W.larg / 2 + m.r && voit(m)) { const pt = u > W.portee * .66; this.frapper(m, D * (pt ? 1.6 : 1), p, { ...a, crit: pt, kb: 150 }); } } break; }
      case 'marteau': { const R = 62 + 62 * a.ch, x = a.x + dx * 58, y = a.y + dy * 58; for (const m of this.mo.slice()) if (dist(x, y, m.x, m.y) < R + m.r && voit(m)) this.frapper(m, D * (.45 + 1.75 * a.ch * a.ch), p, { ...a, crit: a.ch >= 1, kb: 240, eto: .5 + a.ch * .9 }); if (a.ch > .6) this.casser(x, y, R); break; }
      case 'arc': { const v = 620 + 720 * a.ch; this.tir({ ami: 1, p: p.id, k: 'fleche', x: a.x, y: a.y, vx: dx * v, vy: dy * v, r: 6, dmg: D * (.6 + 2.6 * a.ch * a.ch) * (a.pf ? 1.5 : 1), perce: a.ch >= 1, crit: a.pf, vie: 1.6 }); break; }
      case 'ricochet': this.tir({ ami: 1, p: p.id, k: 'carreau', x: a.x, y: a.y, vx: dx * 760, vy: dy * 760, r: 6, dmg: D, reb: 5, bonus: 1.5, vie: 3 }); break;
      case 'boomerang': this.tir({ ami: 1, p: p.id, k: 'boomerang', x: a.x, y: a.y, vx: dx * 640, vy: dy * 640, r: 15, dmg: D, perce: true, vie: 2.4, al: .42, reb: 0 }); break;
      case 'bombes': { let v = Math.min(a.v || 200, Math.max(20, L.rayon(a.x, a.y, dx, dy, 400).d - 12)); this.danger({ ami: 1, x: a.x + dx * v, y: a.y + dy * v, r: 98, t: .42, d: .05, k: 'bombe', casse: 1, mo: D, pj: p.id }); break; }
      case 'flammes': arc(W.portee, W.arc, m => { m.brul = 2; m.brulD = 7 * N; m.brulP = p.id; this.frapper(m, D, p, { ...a, kb: 12, doux: 1 }); }); break;
      case 'foudre': { let b = null, bn = 1e9; for (const m of this.mo) { if (m.dort && m.k === 'mimic') continue; const d = dist(a.x, a.y, m.x, m.y), da = Math.abs(angDiff(a.a, Math.atan2(m.y - a.y, m.x - a.x))); if (d < W.portee + m.r && da < .75 && voit(m) && d + da * 260 < bn) { bn = d + da * 260; b = m; } } const pts = [[a.x, a.y]], deja = new Set(); let k = 0; while (b && k < 4) { deja.add(b); pts.push([Math.round(b.x), Math.round(b.y)]); const o = b; const mouille = L.eau[L.id(caseDe(o.x), caseDe(o.y))]; b = null; bn = 190; for (const m of this.mo) if (!deja.has(m) && dist(m.x, m.y, o.x, o.y) < bn && L.vue(o.x, o.y, m.x, m.y)) { bn = dist(m.x, m.y, o.x, o.y); b = m; } this.frapper(o, D * (1 - .12 * k) * (mouille ? 1.6 : 1), p, { ...a, crit: !!mouille, kb: 30 }); k++; } if (pts.length === 1) { const r = L.rayon(a.x, a.y, dx, dy, W.portee).d; pts.push([Math.round(a.x + dx * r), Math.round(a.y + dy * r)]); } this.tous({ t: 'eclair', l: pts }); break; }
      case 'chaine': { let b = null, bu = 1e9; for (const m of this.mo) { const u = (m.x - a.x) * dx + (m.y - a.y) * dy; if (u > 0 && u < a.v && u < bu && Math.abs((m.x - a.x) * dy - (m.y - a.y) * dx) < m.r + 14) { bu = u; b = m; } } if (b) { this.frapper(b, D, p, { ...a, eto: .45 }); if (b.pv > 0 && b.r < 26) { b.tire = { x: a.x + dx * (b.r + 34), y: a.y + dy * (b.r + 34), t: .35 }; } } break; }
    }
  }
  frapper(m, d, p, o = {}) {
    if (m.pv <= 0) return; if (m.k === 'veilleur') { this.fx('inv', m.x, m.y); return; }
    if (m.dort) { m.dort = 0; d *= 1.5; o.crit = true; } m.chasse = 1; for (const q of this.mo) if (q.dort && dist(q.x, q.y, m.x, m.y) < 190) q.dort = 0;
    if (!o.doux || !m._lum) m._lum = this.eclaire(m.x, m.y) ? 1.25 : 1; d *= m._lum; if (m.k === 'brute' && m.eto > 0) d *= 1.4;
    if (m.prot > 0) { const q = Math.min(m.prot, d * .75); m.prot -= q; d -= q; }
    m.pv -= d; m.flash = .1; if (p) p.dmgT = (p.dmgT || 0) + d; if (o.k) this.st.dmg[o.k] = (this.st.dmg[o.k] || 0) + d;
    if (o.eto) m.eto = Math.max(m.eto, o.eto * (MONSTRES[m.k].boss ? .15 : 1)); if (o.kb) this.pousserM(m, o.x, o.y, o.kb * (MONSTRES[m.k].boss ? .12 : 24 / (m.r + 6)));
    this.tous({ t: 'deg', x: Math.round(m.x), y: Math.round(m.y - m.r), v: Math.max(1, Math.round(d)), c: o.crit ? 1 : 0, m: m.id });
    if (m.pv <= 0) this.tuer(m, p);
  }
  pousserM(m, x, y, f) { const d = Math.max(1, dist(x, y, m.x, m.y)); m.vx += (m.x - x) / d * f; m.vy += (m.y - y) / d * f; }
  tuer(m, p) {
    const i = this.mo.indexOf(m); if (i < 0) return; this.mo.splice(i, 1); const B = MONSTRES[m.k]; this.st.tues++; this.fx('mort', m.x, m.y, { m: m.k, r: m.r });
    if (p) { p.tues = (p.tues || 0) + 1; p.maxS = Math.max(p.maxS || 0, (p.serie || 0) + 1); this.ev(p.id, { t: 'tue', k: m.k }); }
    this.pts += B.pts * (1 + .05 * (p ? p.serie : 0)) * (1 + .1 * (this.force - 1)) * (this.mode === 'pillage' ? 0 : 1);
    const h = this.mode === 'veillee' ? B.pts / 10 * 1.1 : B.pts / 10 * .8; this.huile = Math.min(HUILE_MAX, this.huile + h);
    if (m.butin) { this.huile = Math.min(HUILE_MAX, this.huile + m.butin * 2); this.fx('pris', m.x, m.y, { o: 'huile' }); }
    if (m.k === 'mimic') this.ajoute({ k: 'huile', x: m.x, y: m.y });
    if (B.boss) { this.st.boss[m.k] = 1; this.ferme = false; this.tous({ t: 'msg', k: 'vaincu' }); this.dangers = this.dangers.filter(h => h.ami); this.tirs = this.tirs.filter(b => b.ami); this.ajoute({ k: 'arme', a: this.hz.choix(LISTE_ARMES), n: Math.floor(this.force) + 2, x: m.x - 50, y: m.y }); this.ajoute({ k: 'coeur', x: m.x + 50, y: m.y }); this.ajoute({ k: 'huile', x: m.x, y: m.y + 50 }); for (const q of this.mo.slice()) if (q.k === 'oeuf') this.tuer(q); return; }
    if (this.hz.chance(.05) && this.mode !== 'tuto') this.ajoute({ k: 'coeur', x: m.x, y: m.y }); if (p && this.hz.chance(.05)) this.ev(p.id, { t: 'fusee', v: 1 });
    if (this.mode === 'pillage' && this.hz.chance(.4)) this.ajoute({ k: 'or', x: m.x, y: m.y, v: 5 * Math.ceil(B.pts / 6) });
  }
  vole(m) { const v = Math.min(14, this.huile); m.butin = this.mode === 'pillage' || this.mode === 'fuite' ? 0 : v; this.huile -= m.butin; m.fuit = 14; m.fr = 0; this.tous({ t: 'msg', k: 'vol' }); if (this.mode === 'pillage') { const q = this.j.filter(p => p.or > 0).sort((a, b) => dist(a.x, a.y, m.x, m.y) - dist(b.x, b.y, m.x, m.y))[0]; if (q) q.or = Math.floor(q.or * .7); } }

  /* ───── projectiles ───── */
  majTirs(dt) {
    const L = this.L;
    for (const b of this.tirs) {
      b.vie -= dt;
      if (b.k === 'boomerang') { b.al -= dt; const p = this.j.find(q => q.id === b.p); if (b.al < 0) { if (!b.ret) { b.ret = 1; b.touches = null; } if (!p) { b.vie = 0; continue; } const d = Math.max(1, dist(p.x, p.y, b.x, b.y)); const f = 1 - Math.exp(-dt * 9); b.vx += ((p.x - b.x) / d * 760 - b.vx) * f; b.vy += ((p.y - b.y) / d * 760 - b.vy) * f; if (d < 34) { b.vie = 0; continue; } } }
      if (b.suit) { const p = this.proche(b); if (p) { const a = Math.atan2(b.vy, b.vx), v = Math.hypot(b.vx, b.vy), n = a + borne(angDiff(a, Math.atan2(p.y - b.y, p.x - b.x)), -b.suit * dt, b.suit * dt); b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v; } }
      const v = Math.hypot(b.vx, b.vy), n = Math.max(1, Math.ceil(v * dt / 14));
      for (let k = 0; k < n && b.vie > 0; k++) {
        const x = b.x + b.vx * dt / n, y = b.y + b.vy * dt / n, sx = L.solide(tuile(x), tuile(b.y)), sy = L.solide(tuile(b.x), tuile(y)), sd = L.solide(tuile(x), tuile(y));
        if ((sx || sy || sd) && !(b.k === 'boomerang' && b.ret)) {
          if (b.reb > 0) { b.reb--; if (sx || !sy) b.vx *= -1; if (sy || !sx) b.vy *= -1; if (b.bonus) b.dmg *= b.bonus; if (b.touches) b.touches = null; this.fx('rebond', b.x, b.y); continue; }
          if (b.k === 'boomerang') { b.al = 0; break; } b.vie = 0; this.fx('tirmur', b.x, b.y, { o: b.k }); break;
        }
        b.x = x; b.y = y;
        if (b.ami) for (const m of this.mo.slice()) { if (b.touches && b.touches.has(m.id)) continue; if (dist(b.x, b.y, m.x, m.y) < b.r + m.r) { (b.touches = b.touches || new Set()).add(m.id); this.frapper(m, b.dmg, this.j.find(q => q.id === b.p), { x: b.x - b.vx * .02, y: b.y - b.vy * .02, kb: 110, crit: b.crit || (b.bonus && b.reb < 4), k: { fleche: 'arc', carreau: 'ricochet', boomerang: 'boomerang' }[b.k] || 'renvoi' }); if (!b.perce) { b.vie = 0; break; } } }
      }
    }
    this.tirs = this.tirs.filter(b => b.vie > 0);
  }
  proche(m, max = 1e9) { let b = null, bd = max; for (const p of this.j) if (!p.tombe) { const d = dist(p.x, p.y, m.x, m.y); if (d < bd) { bd = d; b = p; } } return b; }
}
