/* Robots : compagnons, et testeurs pour l'équilibrage. Mêmes règles, mêmes armes et mêmes chiffres qu'un joueur :
   ils ne voient que ce que l'équipe a découvert, mais ils calculent où aller pour n'être touchés par rien.
   niv = 1 : compagnon presque parfait. Plus bas : il réagit plus tard et vise moins bien. */
'use strict';
/* un bot qui joue avec des humains a un peu moins de vie et de force qu'eux */
const BOT_PV = .85, BOT_FO = .65, affaiblir = (p, v = BOT_PV, f = BOT_FO) => { p.s = { ...p.s, fo: p.s.fo * f, pvm: Math.round(p.s.pvm * v) }; p.pvm = p.pv = p.s.pvm; return p; };
const PRIO = { sonneur: 260, chaman: 230, oeuf: 120, mortier: 70, cracheur: 70, oeil: 80, sangsue: 90, boutefeu: 60, nuee: 20, ombre: -40, statue: -30 };
const PORT = { arc: 270, ricochet: 260, boomerang: 230, bombes: 230, foudre: 260, lentille: 300, toupie: 230, tromblon: 130, mines: 60, tambour: 100, aiguille: 420, disque: 210, lamevol: 230, rapiere: 88, fouet: 270, javelot: 300, fronde: 290, fil: 150, revolver: 280, aimant: 135, lucioles: 290, givre: 280, flammes: 130, trident: 112, gravite: 250, prisme: 330, graines: 170, meteore: 300, cartes: 290, bulles: 210, cor: 160, guidee: 330, paratonnerre: 190, marteau: 84, faux: 128, fleau: 125, katana: 190 };
/* armes qu'on pose : elles ne dictent pas la distance de combat */
const POSEES = { mines: 1, graines: 1, paratonnerre: 1 };
const portee = k => PORT[k] || (ARMES[k].portee || 90) * .86;
/* les bots du jeu esquivent comme un joueur moyen : ils réagissent tard, ne remarquent pas toutes les attaques et ratent souvent l'instant du bond */
const ESQ_MODE = { maitres: { rt: .22, rate: .18, bond: .3 } };
const ESQ_BOT = { rt: .3, rate: .3, bond: .1 }, botDe = (niv, mode) => Object.assign(new Robot(niv), ESQ_BOT, ESQ_MODE[mode]);
class Robot {
  constructor(niv = .7) { this.niv = niv; this.I = { dx: 0, dy: 0, a: 0, vise: 200 }; this.t = 0; this.hz = new Hasard(Math.floor(Math.random() * 1e9)); this.vus = new Map(); this.vit = new Map(); this.dir = null; this.bloc = 0; }
  jouer(M, p, dt) { const I = this.penser(M, p, dt); return this.rate && !p.tombe ? this.humain(M, p, I, dt) : I; }
  /* un bot du jeu vise et réagit comme quelqu'un : un temps pour remarquer une cible, une main qui tremble un peu, de courtes pauses entre deux séries de coups */
  humain(M, p, I, dt) {
    const h = this.hu = this.hu || { t: 2, e: 0, v: 0, r: 0, te: 0 }, c = this.cib, n = () => this.hz.n(); if (c !== h.c) { h.c = c; h.r = c ? .18 + n() * .27 : 0; } if (!c) return I; h.r -= dt;
    if ((h.te -= dt) <= 0) { h.te = .35 + n() * .5; h.v = (n() - .5) * 2; } h.e += (h.v - h.e) * (1 - Math.exp(-dt * 6)); I.a += h.e * Math.min(.2, (c.r * .8 + 14) / Math.max(60, this.dm));
    if ((h.t -= dt) <= 0 && !(h.p === 0 && p.h.some(q => q && q.ch > 0 && q.ch < 1))) { h.p = h.p ? 0 : 1; h.t = h.p ? .3 + n() * .5 : 1.5 + n() * 1.8; }
    if (h.r > 0 || h.p) I.tir = I.tir2 = false; return I;
  }
  penser(M, p, dt) {
    const I = this.I = { dx: 0, dy: 0, a: this.I.a, vise: 200, tir: false, tir2: false }; if (p.tombe) return I; this.t -= dt; this.suivre(M, dt);
    const but = this.choisir(M, p), m = this.cibler(M, p); this.ancre = null; p.prend = but && but.ob ? but.ob.id : 0; p.butR = but; if (but) { const d = dist(but.x, but.y, p.x, p.y); if (but.r && d < but.r + 60) this.ancre = but; if (but.ami && d < 72) { this.ancre = { x: but.x, y: but.y, r: 52 }; } I.tp = !!but.tp; }
    /* ce qu'on veut : avancer vers le but, ou garder la bonne distance avec la cible */
    const V = M.mo.find(q => q.k === 'veilleur'), dV = V ? dist(V.x, V.y, p.x, p.y) : 1e9, secourt = !!(but && (but.ami || but.urg)), presse = M.mode === 'fuite' || dV < 480 || secourt; let g = null, combat = null;
    if (m && !(presse && this.dm > 150 && !(but && but.urg))) { const arm = p.armes.filter(Boolean), po = Math.min(...arm.filter(a => !POSEES[a.k] || arm.every(b => POSEES[b.k])).map(a => portee(a.k))); let r = po >= 200 ? Math.min(po, 230) : po * .8 + m.r; const garde = m.k === 'duelliste' && m.nt; if (garde) r = 250; if (m.k === 'boutefeu') r = Math.max(r, 135); combat = { m, r }; if (this.dm > po + m.r + 60 || !this.vm) { const f = { dx: 0, dy: 0 }; this.aller(M, p, m, f); g = f; combat = null; } this.viser(M, p, m, I, garde); /* un ami à terre passe avant tout : on tire en courant vers lui */ if (secourt) combat = null; }
    if (!m || presse && !combat) { if (but && dist(but.x, but.y, p.x, p.y) > (but.r ? but.r * .6 : 26)) { g = { dx: 0, dy: 0 }; this.aller(M, p, but.tp || but, g); } /* il piétine depuis trois secondes sans raison : il se dégage */ if (g && !m) { if (dist(p.x, p.y, this.ptx || 0, this.pty || 0) > 45) { this.ptx = p.x; this.pty = p.y; this.ptT = 0; } else if ((this.ptT = (this.ptT || 0) + dt) > 3) { this.ptT = 0; this.brave = 3; if (!M.pieges.some(q => dist(q.x, q.y, p.x, p.y) < 260 + (q.l || 0))) this.deg = .4; this.degA = this.hz.n() * TAU; } } else this.ptT = 0; /* quatre secondes sans se rapprocher du but alors que rien ne menace : le piège ne laissera pas mieux, il passe */
    if (g && !m && but) { const c = but.x + ',' + but.y, L = M.L, n = M.fluxDe(but)[L.id(borne(caseDe(p.x), 0, L.n - 1), borne(caseDe(p.y), 0, L.m - 1))]; if (c !== this.prC || n < this.prN) { this.prC = c; this.prN = n; this.prT = 0; } else if ((this.prT = (this.prT || 0) + dt) > 4) { this.prT = 0; this.brave = 2.5; } }
    if (this.brave > 0) this.brave -= dt; if (this.deg > 0) { this.deg -= dt; if (g) g = { dx: Math.cos(this.degA), dy: Math.sin(this.degA) }; } if (!m) { const a = g && (g.dx || g.dy) ? Math.atan2(g.dy, g.dx) : I.a; I.a += borne(angDiff(I.a, a), -dt * 9, dt * 9); } }
    /* le but est derrière le Veilleur : comme un bon joueur, on l'attend et on le traverse d'une esquive */
    const ux = V ? (V.x - p.x) / (dV || 1) : 0, uy = V ? (V.y - p.y) / (dV || 1) : 0, derriere = V && dV < 260 && g && g.dx * ux + g.dy * uy > .25;
    if (derriere && p.dashs > 0 && p.dashT <= 0 && !m && M.L.rayon(p.x, p.y, ux, uy, 230).d > 180) { if (dV < V.r + R_J + 32) { I.dx = ux; I.dy = uy; I.dash = true; return I; } g = { dx: ux * .4, dy: uy * .4 }; I.dx = ux; I.dy = uy; return I; }
    if (dV < 260 && g && !derriere && dV > V.r + 60) g = { dx: g.dx * 1.6 - ux * .5, dy: g.dy * 1.6 - uy * .5 }; else if (dV < 260) g = { dx: (p.x - V.x) / dV * 1.4 + (g ? g.dx * .8 : 0), dy: (p.y - V.y) / dV * 1.4 + (g ? g.dy * .8 : 0) };
    this.bouger(M, p, I, g, combat, m, dt); if (p.sang && p.dashs) I.dash = true; if (p.inc) { /* le robot aussi doit appuyer au bon moment, et se trompe parfois */ if (p.inc.v === undefined) p.inc.v = this.hz.n() < .45 + .4 * this.niv ? p.inc.d - .02 : p.inc.d - .25; if (p.inc.t >= p.inc.v) I.pouvoir = true; } else if (p.chg >= 1 && (this.tPo = (this.tPo ?? .3) - dt) <= 0) { this.tPo = .3; if (this.veutPouvoir(M, p, m)) I.pouvoir = true; } if (p.chg < 1) this.plein = 0; return I;
  }
  /* quand lancer son pouvoir : comme un joueur attentif, quand il sert vraiment */
  veutPouvoir(M, p, m) {
    let n = 0, b = 0; for (const q of M.mo) if (!q.dort && dist(q.x, q.y, p.x, p.y) < 300 && M.L.vue(p.x, p.y, q.x, q.y)) { n++; if (MONSTRES[q.k].boss) b = 1; } const v = p.pv / p.pvm, bl = M.j.some(q => q.pv < q.pvm * .5 && !q.tombe && dist(q.x, q.y, p.x, p.y) < 400), ko = M.j.some(q => q.tombe && dist(q.x, q.y, p.x, p.y) < 400);
    /* le sort dit lui-même à quoi il sert : attaque, coup fort, défense ou soin. À force d'attendre, on est moins difficile */
    this.plein = (this.plein || 0) + .3; const las = this.plein > 14, pres = m && this.dm < 280;
    switch (sortDe(p)[3]) { case 'a': return pres && (n >= 3 || b || las); case 'f': return pres && (b || m.el || n >= 3 || las); case 's': return bl || ko || v < .5; default: return n >= 4 || n >= 1 && v < .5 || n >= 2 && las || b && v < .75; }
  }
  /* vitesse vue de chaque monstre, pour viser devant lui */
  suivre(M, dt) { for (const m of M.mo) { const v = this.vit.get(m.id); if (!v) this.vit.set(m.id, { x: m.x, y: m.y, vx: 0, vy: 0, T: M.T }); else { const k = 1 - Math.exp(-dt * 10); v.vx += ((m.x - v.x) / dt - v.vx) * k; v.vy += ((m.y - v.y) / dt - v.vy) * k; v.x = m.x; v.y = m.y; v.T = M.T; } } if (this.vit.size > 90) for (const [k, v] of this.vit) if (v.T < M.T - 1) this.vit.delete(k); }
  cibler(M, p) {
    let b = null, bn = 1e9; const L = M.L; for (const q of M.mo) { if (q.k === 'veilleur' || q.k === 'mimic' && q.dort || q.nt && q.k !== 'duelliste') continue; const d = dist(q.x, q.y, p.x, p.y); if (d > (q.k === 'sonneur' || q.k === 'mortier' ? 560 : 470) || q.dort && d > 330 || !vueM(L, q, p.x, p.y)) continue; const n = d - (PRIO[q.k] || 0) * this.niv - (1 - q.pv / q.pvm) * 70 - (q === this.cib ? 45 : 0) + (q.dort ? 120 : 0) - (q.eto > 0 || q.s === 'rec' ? 50 : 0) + (q.k === 'duelliste' && q.nt ? 200 : 0); if (n < bn) { bn = n; b = q; } }
    this.cib = b; if (b) { this.dm = dm(b, p.x, p.y); this.vm = true; } return b;
  }
  viser(M, p, m, I, garde) {
    const v = this.vit.get(m.id) || { vx: 0, vy: 0 }, VT = { arc: 1340, ricochet: 760, boomerang: 640, toupie: 420, tromblon: 1050, disque: 600, lamevol: 900, javelot: 1050, fronde: 1100, revolver: 1250, givre: 640, cartes: 860, gravite: 250, guidee: 520, bulles: 330 }, d = this.dm; let t = 0; for (const a of p.armes) if (a && VT[a.k]) t = Math.max(t, d / VT[a.k]); if (p.armes.some(a => a && a.k === 'bombes')) t = Math.max(t, .42); if (p.armes.some(a => a && a.k === 'meteore')) t = Math.max(t, .5); t *= borne(this.niv, 0, 1);
    const V9 = presM(m, p.x, p.y), x = V9.x + v.vx * t, y = V9.y + v.vy * t, A = Math.atan2(y - p.y, x - p.x); I.a = A + (this.hz.n() - .5) * .3 * (1 - this.niv); I.vise = dist(x, y, p.x, p.y); if (garde && this.niv > .5) return; const l = p.armes.filter(Boolean).length, frappe = m.fr > 0 || m.s === 'prep';
    p.armes.forEach((a, i) => { if (!a || d > portee(a.k) + m.r + (a.k === 'arc' || a.k === 'marteau' || a.k === 'katana' ? 90 : 25)) return; const h = p.h[i], W = ARMES[a.k]; let f = true;
      if (a.k === 'katana') f = h.ch < 1 || d > W.portee + 20 || frappe && this.niv > .8 && p.dashs < 1; else if (W.charge) f = h.ch < 1 || d > portee(a.k) + m.r + 30; else if (a.k === 'bouclier') f = frappe ? true : h.s < 1 && M.T * 4 % 1 < .5; else if (a.k === 'lentille') f = h.ch < .92; else if (a.k === 'griffes') f = p.pv > p.pvm * .3 || m.pv < 60; else if (a.k === 'faux') f = d > 84 - m.r * .4 && d < 152 + m.r; else if (a.k === 'mines') f = (l < 2 || d < 260) && M.objets.filter(o => o.k === 'mine' && o.p === p.id).length < 4; else if (a.k === 'bombes') f = d > 60; else if (a.k === 'cartes') f = h.s !== 4 || m.el || MONSTRES[m.k].boss || m.pv > 60 * M.kPv || l < 2;
      /* armes à appuis : le robot vise le bon moment, avec l'imprécision d'un joueur */
      if (a.k === 'tambour') { const u = p.tps - (h.bt ?? -9); if (u > 1) f = !h.av; else { if (h.err === undefined || h.der !== h.bt) { h.der = h.bt; h.err = (this.hz.n() - .5) * (.34 - .2 * this.niv); } f = !h.av && u >= BATTEMENT + h.err; } }
      else if (a.k === 'gravite') { const b = M.tirs.find(q => q.k === 'gravite' && q.p === p.id); f = !h.av && (!b || dm(m, b.x, b.y) < 70 + m.r); }
      else if (a.k === 'graines') f = M.tirs.filter(q => q.k === 'plante' && q.p === p.id && dist(q.x, q.y, p.x, p.y) < 330).length < 3;
      else if (a.k === 'paratonnerre') { const l = M.tirs.filter(q => q.k === 'pique' && q.p === p.id && dist(q.x, q.y, p.x, p.y) < 420); f = l.length < 1 || l.length < 2 && dist(l[0].x, l[0].y, p.x, p.y) > 90; }
      else if (a.k === 'lamevol') f = !h.av && (!h.vol || h.vol.t > .16 && (d < 110 || h.vol.t * 900 > d - 20) && p.pv > p.pvm * .3);
      else if (a.k === 'rapiere') f = !h.av && (frappe ? m.fr > 0 && d < m.r + 70 || m.s === 'prep' && m.t < .1 : d < 95 + m.r);
      else if (a.k === 'fouet') f = d > 60;
      else if (a.k === 'fronde') { if (h.ph === undefined) { f = h.cd <= 0; h.err = (this.hz.n() - .5) * 1.5 * (1 - this.niv); h.but = 1 + Math.floor(this.hz.n() * 3); } else f = !(h.ph >= TAU * h.but - .12 + h.err && Math.cos(h.ph - h.err) > .93); }
      else if (a.k === 'revolver') { if (h.rec > 0) { if (h.ch < .06) h.err = (this.hz.n() - .5) * .5 * (1 - this.niv); f = !h.av && !h.rate && h.ch > .6 + (h.err || 0); } }
      else if (a.k === 'fil') { const b = M.tirs.find(q => q.k === 'ancre' && q.p === p.id); f = !h.av && (!b ? d < 230 : M.surFil(m, p.x, p.y, b.x, b.y, 10) !== null && p.tps % 1 < .1 || dist(b.x, b.y, p.x, p.y) > 330); }
      else if (a.k === 'aimant') f = !(h.ch >= 1 && (d < 150 + m.r || h.s > 1) || frappe && h.ch > .3 && d < 120);
      if (f) I[i ? 'tir2' : 'tir'] = true; if (a.k === 'fleau') I.a = A + Math.sin(M.T * 9) * 1.1; });
    /* une seule arme à la fois : il garde celle qu'il charge, sinon il prend l'autre dès que la première recharge */
    if (I.tir && I.tir2) { const q = p.h.map((h, i) => { const k = p.armes[i].k; return h.ch > 0 && ARMES[k].charge || h.ph !== undefined || h.g ? -9 : Math.max(0, h.cd) + (p.derM === i ? .06 : 0); }); if (q[0] <= q[1]) I.tir2 = false; else I.tir = false; }
  }
  /* tout ce qui va blesser dans la prochaine seconde : [moment du début, moment de fin, forme, dégâts, long] */
  menaces(M, p) {
    const l = [], T = M.T, rt = this.rt ?? .03 + .32 * (1 - this.niv), neuf = k => { const v = this.vus.get(k); if (v === undefined) { this.vus.set(k, this.rate && this.hz.n() < this.rate ? T + 6 : T); return rt < .05; } return T - v >= rt; }, R = R_J + 5;
    if (this.vus.size > 300) for (const [k, t] of this.vus) if (t < T - 8) this.vus.delete(k);
    for (const h of M.dangers) if (!h.ami && h.t < .95 && Math.abs(h.x - p.x) < 900 && Math.abs(h.y - p.y) < 900 && !p.vusH.has(h.id) && neuf(h.id) && (h.libre || M.L.vue(h.x, h.y, p.x, p.y))) l.push([Math.max(0, h.t), h.t + h.d, (t, x, y) => toucheZone(h, x, y, R), h.dmg, 0]);
    for (const b of M.tirs) { if (b.ami && b.soi !== p.id || p.vusH.has('b' + b.id)) continue; const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), v = Math.hypot(b.vx, b.vy) || 1; if (d > v * .8 + 190 || !neuf('b' + b.id)) continue; const f = b.reb > 0 ? 9 : M.L.rayon(b.x, b.y, b.vx / v, b.vy / v, v * .9).d / v; l.push([0, f, (t, x, y) => (b.x + b.vx * t - x) ** 2 + (b.y + b.vy * t - y) ** 2 < (b.r + R + 2) ** 2, b.ami ? 9 : b.dmg, 0]); }
    for (const m of M.mo) { const d = dist(m.x, m.y, p.x, p.y); if (d > 760 || m.dort) continue; const Z = (m.r + R + 3) ** 2, P9 = parties(m), pres9 = P9 && ((x, y) => P9.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < (q.r + R + 3) ** 2));
      if (m.fr > 0 && !p.vusH.has('m' + m.id + ':' + (m.nf || 0))) { const v = this.vit.get(m.id) || { vx: 0, vy: 0 }, fin = m.s === 'fr' ? Math.max(.05, m.t) : .8; l.push([0, fin, (t, x, y) => pres9 ? pres9(x - v.vx * t, y - v.vy * t) : (m.x + v.vx * t - x) ** 2 + (m.y + v.vy * t - y) ** 2 < Z, m.fr, m.k === 'veilleur' || m.k === 'statue' ? 1 : 0]); }
      else if (m.s === 'prep' && (BONDS[m.k] || m.typ === 1) && neuf('p' + m.id + ':' + (m.nf || 0))) { const g = m.typ === 1 ? 620 : BONDS[m.k], w = m.typ === 1 ? 700 : 560, c = Math.cos(m.a), s = Math.sin(m.a), t0 = Math.max(0, m.t); if (t0 < .8) l.push([t0, t0 + g / w, (t, x, y) => { const u = Math.min(g, (t - t0) * w); return pres9 ? pres9(x - c * u, y - s * u) : (m.x + c * u - x) ** 2 + (m.y + s * u - y) ** 2 < Z; }, m.typ === 1 ? 32 : 18, 0]); } }
    for (const q of this.brave > 0 ? [] : M.pieges) { const mx = q.x + (q.dx || Math.cos(q.a || 0)) * q.l / 2 || q.x, my = q.y + (q.dy || Math.sin(q.a || 0)) * q.l / 2 || q.y; if (Math.abs(mx - p.x) > 260 + (q.l || 0) / 2 || Math.abs(my - p.y) > 260 + (q.l || 0) / 2) continue; const F = {}; l.push([0, .95, (t, x, y) => { const k = Math.round(t * 60), f = F[k] || (F[k] = formePiege(q, T + t)); return f.on && toucheZone(f, x, y, R - 1); }, q.dmg, 1]); }
    return l;
  }
  /* premier coup reçu en marchant dans une direction : [moment, coût] */
  risque(l, x, y, ux, uy, v, max, deb = 0) { let t1 = 9, c = 0; for (const [a, b, f, d, long] of l) for (let t = Math.max(a, deb); t <= Math.min(b, .95); t += .04) { const s = Math.min(max, v * Math.max(0, t - deb)); if (f(t, x + ux * s, y + uy * s)) { if (t < t1) t1 = t; c += d * (30 - t * 16) * (long ? 1.3 : 1); break; } } return [t1, c]; }
  bouger(M, p, I, g, combat, m, dt) {
    const L = M.L, l = this.menaces(M, p), N = 16, v = V_J * (p.eau ? .75 : 1) * (p.colle ? .5 : 1) * (p.sang ? .62 : 1), autres = M.mo.filter(q => !q.dort && !q.nt && q !== m && q.k !== 'veilleur' && dist(q.x, q.y, p.x, p.y) < 190), pf = this.niv > .85 && p.dashs === 2;
    const q = g ? Math.hypot(g.dx, g.dy) || 1 : 1, gx = g ? g.dx / q : 0, gy = g ? g.dy / q : 0, force = this.bloc > 2.5 ? .25 : 1;
    const jav = M.tirs.filter(b => b.k === 'javelot' && b.p === p.id && Math.abs(b.vx) + Math.abs(b.vy) < 1);
    const envie = (x, y, ux, uy) => { let c = 0; if (g) c -= (ux * gx + uy * gy) * 110; if (combat) { const e = dm(m, x, y); if (MONSTRES[m.k].boss && e < m.r + R_J + 14) c += (m.r + R_J + 14 - e) * 5; c += Math.abs(e - combat.r) * (e < combat.r ? 1.1 : .9); if (m.k === 'sentinelle' && !(m.eto > 0) && m.s !== 'rec') c += Math.max(0, 1.5 - Math.abs(angDiff(m.a, Math.atan2(y - m.y, x - m.x)))) * 90; if (!L.vue(x, y, m.x, m.y)) c += 90; }
      for (const o of autres) { const e = dist(x, y, o.x, o.y) - o.r; if (e < 105) c += (105 - e) * .9; } for (const b of jav) c += Math.min(260, dist(x, y, b.x, b.y)) * .6; if (this.ancre) c += Math.max(0, dist(x, y, this.ancre.x, this.ancre.y) - this.ancre.r) * 6; for (const t of M.toiles) if (dist(x, y, t.x, t.y) < t.r + 8) c += 45; return c; };
    /* devant un piège, sans ennemi : il attend sans bouger que la voie soit libre, puis il passe, au lieu de faire les cent pas */
    const calme = g && !combat && !m && l.length && l.every(q => q[4] === 1) && this.risque(l, p.x, p.y, 0, 0, 0, 0)[1] === 0;
    let best = null; const essai = (ux, uy) => { if (calme && (ux || uy) && ux * gx + uy * gy < .45) return; const max = ux || uy ? Math.max(0, L.rayon(p.x, p.y, ux, uy, 330).d - R_J - 1) : 0, s = Math.min(max, 85), [t1, c] = this.risque(l, p.x, p.y, ux, uy, ux || uy ? v : 0, max); let n = envie(p.x + ux * s, p.y + uy * s, ux, uy) + c * force * (pf ? .3 : 1) + (max < 14 && (ux || uy) ? 50 : 0) + (calme && c > 0 ? 400 : 0); /* garder son élan, mais seulement quand on va quelque part : sinon, rester immobile */ if (!g && !combat && (ux || uy)) n += 12; else if (this.dir && (ux || uy)) n -= (ux * this.dir[0] + uy * this.dir[1]) * 14; if (!best || n < best.n) best = { n, ux, uy, t1, c }; };
    essai(0, 0); if (g) essai(gx, gy); for (let i = 0; i < N; i++) essai(Math.cos(i * TAU / N), Math.sin(i * TAU / N));
    this.dir = [best.ux, best.uy]; I.dx = best.ux; I.dy = best.uy; const immob = g && !combat && Math.hypot(p.x - (this.ox ?? p.x), p.y - (this.oy ?? p.y)) < 40; if (!immob) { this.ox = p.x; this.oy = p.y; this.bloc = 0; } else if (!this.ancre) { this.bloc += dt; if (this.bloc > 4) { this.bloc = 0; this.ox = undefined; } }
    /* coup impossible à éviter en marchant : esquive au tout dernier moment, vers l'endroit le plus sûr */
    if (best.t1 <= .07 && p.dashs > 0 && p.dashT <= 0 && p.inv <= .02 && this.hz.n() < (this.bond ?? .25 + this.niv)) { let b = null; for (let i = 0; i < N; i++) { const ux = Math.cos(i * TAU / N), uy = Math.sin(i * TAU / N), s = Math.min(163, Math.max(0, L.rayon(p.x, p.y, ux, uy, 200).d - R_J)), [, c] = this.risque(l, p.x + ux * s, p.y + uy * s, 0, 0, 0, 0, .21), n = c + envie(p.x + ux * s, p.y + uy * s, ux, uy) * .5; if (!b || n < b.n) b = { n, ux, uy }; } I.dash = true; I.dx = b.ux; I.dy = b.uy; }
    else if (g && !combat && !l.length && p.dashs === 2 && this.niv > .85 && this.presse(M, p)) { I.dash = true; I.dx = gx; I.dy = gy; }
  }
  presse(M, p) { return M.mode === 'fuite' || this.but && this.but.ami; }
  /* but : relever, sceau commencé, rester avec les joueurs humains, porte ouverte, objets utiles, puis l'inconnu */
  choisir(M, p) {
    if (this.t > 0 && this.but && !(this.but.ob && !M.objets.includes(this.but.ob)) && !(this.but.ami && !this.but.ami.tombe)) return this.but; this.t = .3; const L = M.L, D = M.fluxDe(p), dd = o => D[L.id(Math.min(L.n - 1, caseDe(o.x)), Math.min(L.m - 1, caseDe(o.y)))];
    /* chacun son travail : ce qu'un autre fait déjà, ou fera plus vite, on le lui laisse */ const av = this.but, meme = o => av && Math.abs(av.x - o.x) + Math.abs(av.y - o.y) < 4, pris = o => M.j.some(q => q !== p && !q.tombe && (q.robot ? q.butR && Math.abs(q.butR.x - o.x) + Math.abs(q.butR.y - o.y) < 4 && dist(q.x, q.y, o.x, o.y) <= dist(p.x, p.y, o.x, o.y) + (meme(o) ? 0 : 200) : o.k !== 'coeur' && dist(q.x, q.y, o.x, o.y) < 110));
    const connu = o => M.vu[L.id(caseDe(o.x), caseDe(o.y))], but = (o, x) => this.but = { x: o.x, y: o.y, ...x }, hum = M.j.filter(q => q !== p && !q.robot && !q.tombe && !(M.tra && (p.libT > M.T || M.tEt > TRAITRE.suivre * (p.pe === 'fidele' ? 2 : 1) || M.mefie(p, q)))).sort((a, b) => dd(a) - dd(b))[0], rang = M.j.filter(q => q.robot).indexOf(p);
    /* un téléporteur allumé et tout proche qui rapproche beaucoup d'un point : il marche dessus, et arrive au suivant */
    const saut = o => { if (p.tpCd > 0 || dd(o) < 9 || this.cib && !o.tombe) return 0; const l = M.objets.filter(estRelais); if (l.length < 2) return 0; const E = M.fluxDe(o); let b = 0, bn = dd(o) - 5; l.forEach((r, i) => { const s = l[(i + 1) % l.length], v = dd(r) + 1 + E[L.id(caseDe(s.x), caseDe(s.y))]; if (v < bn) { bn = v; b = r; } }); return b; };
    /* relever : le plus pressé d'abord. Tous les robots y vont, sauf si quelqu'un s'en occupe déjà au calme */
    const tr = M.estTra(p) && !this.feint, ko = tr ? null : M.j.filter(q => q.tombe && q !== p && dd(q) < 9999 && !(M.tra && M.mefie(p, q))).sort((a, b) => dd(a) - (15 - (a.autoT || 0)) - dd(b) + (15 - (b.autoT || 0)))[0]; if (ko && !M.j.some(q => q !== p && !q.tombe && !(M.tra && M.mefie(p, q)) && !M.mo.some(m => !m.dort && dist(m.x, m.y, ko.x, ko.y) < 160) && dist(q.x, q.y, ko.x, ko.y) < 60)) return but(ko, { ami: ko, tp: saut(ko) });
    const mou = tr || !!M.tra && this.mou, sc = !mou && M.objets.find(o => o.k === 'sceau' && o.act && !o.on && dd(o) < 14 && /* sceau bleu : deux personnes suffisent */ (o.ty !== 1 || M.j.filter(q => q !== p && !q.tombe && (q.robot ? q.butR && q.butR.x === o.x && q.butR.y === o.y : dist(q.x, q.y, o.x, o.y) < 120) && dist(q.x, q.y, o.x, o.y) <= dist(p.x, p.y, o.x, o.y)).length < 2)); if (sc) return but(sc, { r: sc.ty === 1 ? 92 : 170 });
    if (M.mode === 'veillee') { let b = null, bn = 5; for (const o of M.objets) if (['huile', 'coeur', 'arme'].includes(o.k) && dd(o) < bn && (o.k !== 'coeur' || p.pv < p.pvm * .65) && (o.k !== 'arme' || this.veutArme(M, p, o)) && !pris(o)) { bn = dd(o); b = o; } return b ? but(b, { ob: b, r: b.k === 'arme' ? 40 : 0 }) : but({ x: M.lant.x + Math.cos(M.j.indexOf(p) * 1.6) * 90, y: M.lant.y + Math.sin(M.j.indexOf(p) * 1.6) * 90 }, { r: 60 }); }
    if (p.pv < p.pvm * .6) { const c = M.objets.filter(o => o.k === 'coeur' && connu(o) && dd(o) < 9 && !(hum && hum.pv < hum.pvm * .5)).sort((a, b) => dd(a) - dd(b))[0]; if (c) return but(c, { ob: c }); }
    if (hum && dd(hum) > 5) return but(hum, { r: 130, tp: saut(hum) });
    /* le traître n'aide pas : il suit les autres de loin, comme un bot qui laisse le travail aux autres */ if (mou) { const q = M.j.filter(q => !M.allie(p, q) && !q.tombe).sort((a, b) => dd(a) - dd(b))[0]; if (q && dd(q) > 3) return but(q, { r: 200 }); }
    const libre = !mou && !M.ferme && !M.objets.some(o => o.k === 'sceau' && !o.on);
    const boss = M.mo.find(q => MONSTRES[q.k].boss); if (boss && dd(boss) < 9999 && M.tEt > (hum ? 90 : 45)) return but(boss);
    /* la même porte pour tous les robots : celle dont l'un d'eux est le plus près */ const eq = M.j.filter(q => q.robot && !q.tombe).map(q => M.fluxDe(q)), dp = o => Math.min(...eq.map(E => E[L.id(caseDe(o.x), caseDe(o.y))])) - (meme(o) ? 1 : 0), portes = M.objets.filter(o => o.k === 'porte' && connu(o)).sort((a, b) => dp(a) - dp(b)); if (libre && portes.length) { /* c'est l'humain qui choisit la porte : le robot n'ouvre que celle où il est déjà */ const q = hum ? portes.find(o => dist(hum.x, hum.y, o.x, o.y) < 260 || M.nVag >= 4) : portes[0]; if (q) return but(q, { r: 70 }); if (hum) return but(hum, { r: 130 }); }
    let b = null, bn = 1e9; const autres = M.j.filter(q => q !== p);
    for (const o of M.objets) { if (!connu(o) || o.k === 'porte' || o.k === 'mine' || (o.k === 'stele' && (o.act || p.pv < p.pvm * .7)) || (o.k === 'balise' && (o.on || dd(o) > 3)) || (o.k === 'sceau' && (o.on || mou)) || (o.k === 'coeur' && p.pv > p.pvm * .65) || o.k === 'arme' && !this.veutArme(M, p, o)) continue; if (hum && dist(o.x, o.y, hum.x, hum.y) > 7 * PAS || pris(o)) continue; const d = dd(o) - (meme(o) ? 3 : 0) - (o.k === 'tresor' ? 9 : o.k === 'sceau' ? 4 : 2); if (d < bn) { bn = d; b = o; } }
    if (b) return but(b, { ob: b, r: ['arme', 'sceau', 'autel', 'stele', 'coffre', 'balise'].includes(b.k) ? 40 : 0 });
    /* inconnu : chacun préfère l'endroit loin des autres, sans quitter les humains */
    let c = -1; bn = 1e9; for (let i = 0; i < D.length; i++) if (!M.vu[i] && D[i] < 9999) { const x = centre(i % L.n), y = centre(Math.floor(i / L.n)); let v = D[i]; for (const q of autres) { v += 5 / (1 + dist(q.x, q.y, x, y) / 300); if (q.robot && q.butR) v += Math.max(0, 7 - dist(q.butR.x, q.butR.y, x, y) / 60); } if (meme({ x, y })) v -= 3; if (hum) v += dist(hum.x, hum.y, x, y) / PAS * 1.2; if (v < bn) { bn = v; c = i; } }
    if (c >= 0) return but({ x: centre(c % L.n), y: centre(Math.floor(c / L.n)) }); if (portes.length && !mou) return but(portes[0], { r: 100 }); return but(M.lant, { r: 90 });
  }
  /* jamais voler une arme à un humain : on ne la prend que si elle n'améliore aucun d'eux */
  veutArme(M, p, o) { const mieux = q => !q.armes[1] || q.armes.some(a => a && a.k === o.a) || valArme(o) > Math.min(...q.armes.map(valArme)) * 1.05; return mieux(p) && (o.pour === p.id || !M.j.some(q => q !== p && !q.robot && mieux(q))); }
  aller(M, p, o, I) { const f = { x: p.x, y: p.y, a: 0, r: R_J }; M.aller(f, o.x, o.y, 100, .1); const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1; I.dx = dx / d; I.dy = dy / d; }
}
