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
const DUEL = { pv: [6600, 3900], cri: [9500, 17000], fend: 120, retour: 9, jauge: 3000, cl: { rempart: .83, furie: 1.17, eclair: .99, heraut: .93, temps: 1.25 }, niv: { tranquille: .12, difficile: .42, cauchemar: .68, enfer: .92 } };
/* force de chaque arme entre joueurs : un joueur bouge et se cache bien mieux qu'un monstre (mesuré par outils/duels.js) */
const FORCE_D = { poings: 0.5, fouet: 0.52, lance: 0.65, aimant: 0.65, katana: 0.66, aiguille: 0.69, lentille: 0.7, griffes: 0.76, lamevol: 0.77, lucioles: 0.78, tromblon: 0.79, marteau: 0.83, faux: 0.83, arc: 0.86, foudre: 0.87, chaine: 0.88, dagues: 0.95, epee: 1.01, cor: 1.03, prisme: 1.05, gravite: 1.05, fleau: 1.07, bombes: 1.12, trident: 1.12, graines: 1.2, bouclier: 1.2, tambour: 1.27, flammes: 1.28, rapiere: 1.31, revolver: 1.33, ricochet: 1.38, meteore: 1.54, fronde: 1.78, javelot: 1.86, mines: 1.9, fil: 1.9, cartes: 1.9, disque: 1.9, givre: 1.9, bulles: 1.9, boomerang: 1.9, guidee: 1.9, toupie: 1.9, paratonnerre: 1.9 };
const EQUIPE = [{ nom: 'Équipe bleue', c: '#62b4ff', j: ['#62b4ff', '#7ff0e0'] }, { nom: 'Équipe rouge', c: '#ff6a5a', j: ['#ff6a5a', '#ffb04a'] }];
/* qui joue avec qui : 0 = 1 contre 1, sinon la place (1 à 3) de celui qui joue avec le premier joueur */
const duelForme = (h, v) => h === 1 ? v ? 1 : 0 : h === 2 ? borne(v || 0, 0, 2) : borne(v || 1, 1, 3);
const duelEquipes = v => v ? [0, 1, 2, 3].map(i => i === 0 || i === v ? 0 : 1) : [0, 1];
const cacheDe = (M, moi, p) => p.eq !== moi.eq && !p.tombe && actif(M, p, 'voile') && dist(p.x, p.y, moi.x, moi.y) > 110;
{ const P = Monde.prototype, pas0 = P.pas, eta0 = P.etage, fr0 = P.frapper, act0 = P.action, ren0 = P.renvoyer, dan0 = P.danger, pou0 = P.pouvoir, plac0 = P.placer; Object.assign(P, {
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
    this.cris = mo.filter(m => m.k === 'cristal'); this.mo = []; if (!this.demo) this.j = j.filter(p => p === moi || !cacheDe(this, moi, p)); try { return f(); } finally { this.mo = mo; this.j = j; for (const o of A) o.ami = 1; }
  },
  etage() {
    if (this.mode !== 'duel') return eta0.call(this); this.prof = 1; this.vide(); this.tEt = 0; this.souffle = 0; const r = this.r = new Hasard(this.graine + ':duel'), deux = this.j.length > 2, n = deux ? 9 : 7, m = 5, h = m >> 1; let L;
    this.lieu = r.choix(['crypte', 'biblio', 'arsenal', 'palais', 'cerisier', 'temple', 'jardin', 'corail', 'ruche', 'champi'].filter(k => LIEUX[k] && !LIEUX[k].glisse && !LIEUX[k].rebond && !LIEUX[k].feu));
    /* terrain exactement pareil pour les deux camps : une moitié est l'autre moitié retournée */
    for (let k = 0; k < 200; k++) {
      L = Laby.creer(n, m, r, { salles: 0, boucles: 1, fissures: .001 }); const N = L.t.length; for (let i = 0; i < N >> 1; i++) L.t[N - 1 - i] = L.t[i];
      L.salles = [{ c: 0, l: h - 1, w: 2, h: 3 }, { c: n - 2, l: h - 1, w: 2, h: 3 }, { c: (n - 3) >> 1, l: h - 1, w: 3, h: 3 }]; for (const s of L.salles) for (let j = 2 * s.l + 1; j < 2 * (s.l + s.h); j++) for (let i = 2 * s.c + 1; i < 2 * (s.c + s.w); i++) L.set(i, j, SOL);
      for (const d of [-1, 0, 1]) { const ouv = d ? r.chance(.5) : 0; for (const s of [1, -1]) { const i = s > 0 ? 4 : L.W - 5, j = 2 * (h + d * s) + 1; if (!d) L.set(i, j, PLEIN); else if (ouv) L.set(i, j, SOL); } }
      L.v++; const D = L.distances([[0, h]]); if (!D.includes(9999) && D[L.id(n - 1, h)] >= n && D[L.id(n - 1, h)] <= n + 5) break;
    }
    this.L = L; this.vu = new Uint8Array(n * m).fill(1); this.flux = new Map(); this.flV = {}; this.dep = { x: centre(n >> 1), y: centre(h) }; this.lant = { x: this.dep.x, y: this.dep.y, g: 0 }; this.sceaux = 0; this.huile = 110; this.tLim = 0; this.tVag = 0; this.tC = 12; this.tA = 30; this.gag = undefined;
    /* quelques piliers, toujours en face l'un de l'autre */
    const me = [], X = L.n * PAS + MUR, Y = L.m * PAS + MUR, pil = (x, y) => { for (const [a, b] of [[x, y], [X - x, Y - y]]) me.push({ k: 'colonne', x: a, y: b, r: 29, hx: 20, hy: 20, a: 0, s: 1 }); }; pil(this.dep.x - 104, this.dep.y - 104); pil(this.dep.x - 104, this.dep.y + 104); pil(centre(0) + 104, centre(h) - 104); pil(centre(0) + 104, centre(h) + 104); L.meubler(me);
    const v = DUEL.cri[deux ? 1 : 0]; this.pvD = DUEL.pv[deux ? 1 : 0]; for (const e of [0, 1]) { const x = e ? X - centre(0) : centre(0), y = centre(h); this.mo.push({ id: this.nid++, k: 'cristal', eq: e, lien: e, x, y, a: 0, r: MONSTRES.cristal.r, pv: v, pvm: v, s: 'va', t: 0, v: 0, vx: 0, vy: 0, eto: 0, brul: 0, fr: 0, nf: 0, dort: 0, cd: 0 }); this.objets.push({ id: this.nid++, k: 'cristal', eq: e, x, y }); }
    this.syncDuel(); for (const p of this.j) p.hist = []; this.tous({ t: 'etage', ...this.photo() }); for (const p of this.j) { p.nt0 = { r: 0, f: 0 }; this.placer(p, 0, 0, true); }
  },
  /* place de départ (et de retour) : à côté de son cristal */
  camp(p) { const L = this.L, X = L.n * PAS + MUR, i = this.j.filter(q => q.eq === p.eq).indexOf(p), y = centre(L.m >> 1) + (this.j.length > 2 ? i ? 74 : -74 : 0), x = centre(0) + 128; return { x: p.eq ? X - x : x, y }; },
  placer(p, x, y, debut) { if (this.mode !== 'duel') return plac0.call(this, p, x, y, debut); const q = this.camp(p); this.ev(p.id, { t: 'place', x: q.x, y: q.y, debut }); },
  /* les doublures suivent les joueurs */
  syncDuel() {
    for (const [i, p] of this.j.entries()) { let m = this.mo.find(q => q.k === 'rival' && q.pid === p.id); if (!m) { m = { id: this.nid++, k: 'rival', pid: p.id, r: R_J, s: 'va', t: 0, v: 0, vx: 0, vy: 0, eto: 0, gel: 0, brul: 0, fr: 0, nf: 0, dort: 0, cd: 0, acc: 0, ix: 0, iy: 0, tH: 0 }; this.mo.push(m); } m.lien = i; m.eq = p.eq; m.x = m.x0 = p.x; m.y = m.y0 = p.y; m.a = p.a; m.pvm = this.pvD; m.pv = Math.max(.01, p.pv / p.pvm * this.pvD - m.acc); m.nt = p.tombe || actif(this, p, 'phase') ? 1 : 0; }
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
    if (this.mode !== 'duel') return pas0.call(this, dt); if (this.fini) return; this.recolte(); this.T += dt; this.tEt += dt; this.syncDuel(); const T = this.T, L = this.L; this.majSol(dt);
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
    this.tA -= dt; if (this.tA <= 0) { this.tA = 38; if (!this.objets.some(o => o.k === 'arme')) this.ajoute({ k: 'arme', ...tirerArme(this.hz, 1, 1, 1), x: this.dep.x + 66, y: this.dep.y }); }
    /* si la partie dure, les deux cristaux se fendent ensemble : elle finit toujours */
    if (T > DUEL.fend * VIT && !this.zones.some(z => z.tout)) { if (!this.fendu) { this.fendu = 1; this.tous({ t: 'msg', k: 'fend' }); } for (const m of this.mo) if (m.k === 'cristal') m.pv -= m.pvm / 80 * dt; }
    for (const p of this.j) { if (!p.tombe) { p.autoT = undefined; p.chg = Math.min(1, (p.chg || 0) + dt / 60); if (p.soinT > 4 && p.pv < p.pvm) { p.sA = (p.sA || 0) + dt; if (p.sA >= 1.6) { p.sA = 0; this.soigne(p, 5); } } continue; } p.autoT = DUEL.retour * VIT - p.tTombe; if (p.autoT <= 0) { const q = this.camp(p); this.relever(p, 100, { x: q.x - 20, y: q.y - 20 }); } }
    const cr = [0, 1].map(e => this.mo.find(m => m.k === 'cristal' && m.eq === e)), bas = [0, 1].map(e => this.j.filter(p => p.eq === e).every(p => p.tombe)), mort = cr.map(c => c.pv <= 0);
    if (bas[0] || bas[1] || mort[0] || mort[1]) { const k = mort[0] || mort[1] ? mort : bas, vie = e => cr[e].pv + this.j.filter(p => p.eq === e).reduce((s, p) => s + p.pv / 1e3, 0); this.gag = k[0] && k[1] ? vie(0) >= vie(1) ? 0 : 1 : k[0] ? 1 : 0; for (const e of [0, 1]) if (mort[e] && e !== this.gag) this.fx('brise', cr[e].x, cr[e].y, { v: e }); this.fin(k === mort ? 'cristal' : 'chute'); }
  },
  danger(o) { const h = dan0.call(this, o); if (this.mode === 'duel' && !h.dmg) h.dmg = 22; return h; },
  /* un coup d'une équipe sur une doublure ou un cristal */
  frapper(m, d, p, o = {}) {
    if (m.k !== 'rival' && m.k !== 'cristal') return fr0.call(this, m, d, p, o); if (m.pv <= 0) return; if (m.nt) { if (!o.doux) this.fx('inv', m.x, m.y); return; }
    if (p) { if (o.pou) { const a = p.pouB || 0, u = d / (p.pouD || 1), k = a < SOUFFLE_M ? 1 : Math.exp((SOUFFLE_M - a) / SOUFFLE_M); d *= k; p.pouB = a + u * k; } else d *= FORCE_D[o.k] || 1; }
    if (p) d *= DUEL.cl[p.cl]; if (m.mauT > this.T) d *= 1.3; if (m.berT > this.T) { m.berT = 0; d *= 1.6; o = { ...o, crit: true }; }
    const w = o.w; if (w && w.length) { if (w.includes('feu') && !o.doux) { m.brul = 2; m.brulD = 5; m.brulP = p && p.id; } if (w.includes('gel')) m.gel = .4; if (w.includes('crit') && this.hz.chance(.2)) { d *= 1.6; o = { ...o, crit: true }; } if (w.includes('exec') && m.pv < m.pvm * .3) d *= 1.4; }
    if (o.eto) m.eto = Math.max(m.eto, o.eto); if (o.kb && m.k === 'rival') this.pousserM(m, o.x, o.y, o.kb); this.toucher(m, d, p, o);
    /* la victime a des épines, et celui qui frappe est tout près */
    if (m.k === 'rival' && p) { const v = this.jT ? this.jT.find(q => q.id === m.pid) : null; if (v && actif(this, v, 'epines') && !o.pou && dist(p.x, p.y, m.x, m.y) < 125 && this.T - (m.tEp || -9) > .7) { m.tEp = this.T; const moi = p.id, D = (v.epD || 60) * .5; this.epi = (this.epi || []).concat([[moi, D, v.id]]); } }
    if (p && !o.pou && this.T - (p.tCo2 || -9) > .16) { p.tCo2 = this.T; if (actif(this, p, 'soif')) this.soigne(p, 3); if (actif(this, p, 'zap')) { const q = this.mo.find(e => e !== m && !e.nt && dist(e.x, e.y, m.x, m.y) < 330 && this.L.vue(m.x, m.y, e.x, e.y)) || m; this.tous({ t: 'eclair', l: [[Math.round(m.x), Math.round(m.y - (q === m ? 90 : 0))], [Math.round(q.x), Math.round(q.y)]] }); this.frapper(q, p.zaD || 30, p, { x: m.x, y: m.y, pou: 1, zone: 1, crit: 1, eto: .1 }); } }
    if (m.filT > this.T && !o.fil) for (const q of this.mo) if (q !== m && q.filT > this.T && q.pv > 0) this.frapper(q, d * .13, p, { pou: 1, zone: 1, fil: 1, doux: 1 });
  },
  toucher(m, d, p, o) {
    if (m.nt || !(d > 0)) return; m.pv -= d; m.flash = .1; m.touT = this.T; if (p) { p.dmgT = (p.dmgT || 0) + d; m.derP = p.id; m.derT = this.T; if (!o.pou) { const a = p.chg || 0; p.chg = Math.min(1, a + d / DUEL.jauge); if (a < 1 && p.chg >= 1) this.fx('pret', p.x, p.y, { de: p.id, v: 2 }); } } if (o.k) this.st.dmg[o.k] = (this.st.dmg[o.k] || 0) + d;
    if (m.k === 'rival') { m.acc += d; m.hx = o.x ?? (p ? p.x : m.x); m.hy = o.y ?? (p ? p.y : m.y); return; }
    m.dg = (m.dg || 0) + d; if (this.T - (m.tD || -9) > .12) { m.tD = this.T; this.tous({ t: 'deg', x: Math.round(m.x), y: Math.round(m.y - m.r), v: Math.max(1, Math.round(m.dg)), c: o.crit ? 1 : 0, m: m.id }); m.dg = 0; } if (this.T - (m.tAl || -99) > 9) { m.tAl = this.T; this.tous({ t: 'msg', k: 'criA', eq: m.eq }); }
  },
  /* renvoyer le tir d'un joueur : il repart un peu plus fort, pas trois fois plus comme contre les monstres */
  renvoyer(b, a, p) { if (this.mode !== 'duel') return ren0.call(this, b, a, p); const d = b.dmg; ren0.call(this, b, a, p); b.dmg = d * 1.3; b.adv = 0; },
  pouvoir(p, a) { const n = p.nPou || 0, v = pou0.call(this, p, a); if (this.mode === 'duel' && (p.nPou || 0) > n) { /* les doubles ne trompent pas un joueur aussi longtemps qu'un monstre : on disparaît aussi un instant */ const q = sortDe(p)[0]; if (q === 'Foule') this.buffer(p, 'voile', 3.5); if (q === 'Double piégé') this.buffer(p, 'voile', 2); } return v; },
  action(p, a) {
    if (this.mode !== 'duel') return act0.call(this, p, a);
    this.chezEq(p.eq, () => act0.call(this, p, a), 1); const mo = this.moT || this.mo, js = this.jT || this.j; for (const [id, D, de] of this.epi || []) { const m = mo.find(q => q.pid === id), v = js.find(q => q.id === de); if (m && v) this.toucher(m, D, null, { x: v.x, y: v.y }); } this.epi = null;
    if (a.t === 'fx' && a.k === 'mal') this.tous({ t: 'deg', x: Math.round(a.x), y: Math.round(a.y - 18), v: Math.round(a.v), c: 0, m: 0 });
    if (a.t === 'tombe') { const m = mo.find(q => q.pid === p.id), q = m && this.T - (m.derT ?? -99) < 8 && js.find(q => q.id === m.derP); this.st.tues++; if (q) { q.tues = (q.tues || 0) + 1; q.maxS = Math.max(q.maxS || 0, (q.serie || 0) + 1); this.ev(q.id, { t: 'tue', k: 'rival' }); if (actif(this, q, 'explo')) this.danger({ ami: 1, x: p.x, y: p.y, r: 96, t: .12, d: .05, k: 'bombe', mo: q.exD || 60, pj: q.id, pou: 1, libre: 1 }); } }
  },
}); }
/* chaque appareil calcule son joueur « chez » son équipe */
{ const m0 = majJoueur, r0 = recevoirJoueur, jo0 = Robot.prototype.jouer, ch0 = Robot.prototype.choisir, ci0 = Robot.prototype.cibler, me0 = Robot.prototype.menaces, ve0 = Robot.prototype.veutPouvoir;
  majJoueur = (M, p, I, dt, act) => M.mode === 'duel' ? M.chezEq(p.eq, () => m0(M, p, I, dt, act), 1) : m0(M, p, I, dt, act);
  recevoirJoueur = (M, p, e, act) => { if (M.mode !== 'duel') return r0(M, p, e, act);
    if (e.t === 'choc') { if (!p.tombe && p.dashT <= 0) { p.kx += e.x; p.ky += e.y; } return; } if (e.t === 'porte') { if (!p.tombe) { p.x = e.x; p.y = e.y; p.vx = p.vy = p.kx = p.ky = 0; p.tire = null; M.L.pousse(p, R_J); } return; }
    M.chezEq(p.eq, () => { if (e.t !== 'touche') return r0(M, p, e, act); /* pas d'instant d'invincibilité entre deux coups ; un petit coup continu ne donne pas d'esquive parfaite */ if (p.inv > 0 && e.v < 6) return; const v = p.pv, kx = p.kx, ky = p.ky; blesser(M, p, e.v, e.x, e.y, act, 0); if (p.pv < v) { p.inv = 0; p.kx = kx; p.ky = ky; } }, 1); };
  Object.assign(Robot.prototype, {
    jouer(M, p, dt) { return M.mode === 'duel' ? M.chezEq(p.eq, () => jo0.call(this, M, p, dt), 1) : jo0.call(this, M, p, dt); },
    cibler(M, p) { if (M.mode !== 'duel') return ci0.call(this, M, p); const l = M.mo, T = M.jT || M.j; M.mo = l.filter(m => m.k !== 'rival' || !cacheDe(M, p, T.find(q => q.id === m.pid) || p)); const b = ci0.call(this, M, p); M.mo = l; return b; },
    /* les zones d'en face se voient à l'écran : le robot les évite comme un joueur */
    menaces(M, p) { const l = me0.call(this, M, p); if (M.mode === 'duel') for (const z of M.zAdv || []) if ((z.d || z.dps || z.une || z.zap || z.vieil) && !['tourelle', 'echo', 'esprit', 'arbre', 'pylone', 'leurre'].includes(z.k) && dist(z.x, z.y, p.x, p.y) < z.r + 160) l.push([0, .95, (t, x, y) => dist(x, y, z.x + (z.vx || 0) * t, z.y + (z.vy || 0) * t) < z.r + R_J + 5, 14, 1]); return l; },
    veutPouvoir(M, p, m) { if (M.mode !== 'duel') return ve0.call(this, M, p, m); this.plein = (this.plein || 0) + .3; const v = p.pv / p.pvm, pres = m && this.dm < 260, S = sortDe(p)[3]; return S === 'a' || S === 'f' ? pres && (m.k === 'rival' || this.plein > 5) : S === 's' ? v < .5 : pres && (v < .7 || this.plein > 9); },
    choisir(M, p) {
      if (M.mode !== 'duel') return ch0.call(this, M, p); if (this.t > 0 && this.but && !(this.but.ob && !M.objets.includes(this.but.ob))) return this.but; this.t = .3; const L = M.L, D = M.fluxDe(p), dd = o => D[L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1))], but = (o, x) => this.but = { x: o.x, y: o.y, ...x }, v = p.pv / p.pvm, i = M.j.indexOf(p);
      const ri = M.mo.filter(m => m.k === 'rival' && !m.nt && !cacheDe(M, p, (M.jT || M.j).find(q => q.id === m.pid) || p)).sort((a, b) => dd(a) + a.pv / a.pvm * 3 - dd(b) - b.pv / b.pvm * 3), cr = M.mo.find(m => m.k === 'cristal'), mien = M.objets.find(o => o.k === 'cristal' && o.eq === p.eq), pris = o => M.j.some(q => q !== p && !q.tombe && dist(q.x, q.y, o.x, o.y) < dist(p.x, p.y, o.x, o.y) && q.pv < p.pv);
      const c = M.objets.filter(o => o.k === 'coeur' && !pris(o)).sort((a, b) => dd(a) - dd(b))[0]; if (c && v < (dd(c) < 3 ? .8 : .55)) return but(c, { ob: c });
      const a = M.objets.find(o => o.k === 'arme' && dd(o) < 4 && this.veutArme(M, p, o)); if (a && v > .5) return but(a, { ob: a, r: 40 });
      /* quelqu'un frappe notre cristal : le plus proche rentre le défendre */ const me = mien && ri.find(m => dist(m.x, m.y, mien.x, mien.y) < 380), pr = M.j.filter(q => !q.tombe).sort((a, b) => dist(a.x, a.y, mien.x, mien.y) - dist(b.x, b.y, mien.x, mien.y))[0]; if (me && pr === p) return but(me);
      /* il attaque le cristal d'en face ; en équipe, l'un va au cristal et l'autre cherche les adversaires */ if (ri[0] && (dd(ri[0]) < 3 || i % 2)) return but(ri[0]); return but(cr || M.dep, { r: 90 });
    },
  }); }
Object.assign(ICO, { duel: 'M4 3l9 9M4 3v3l8 8M4 3h3M20 3l-9 9M20 3v3l-8 8M20 3h-3M6 13l5 5M18 13l-5 5M4 20l4-4M20 20l-4-4', cristal: 'M12 1.500L18.500 9 12 22.500 5.500 9zM5.500 9h13M12 1.500L9 9l3 13.500L15 9z' });
