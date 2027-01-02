/* Chaque appareil calcule SON joueur : déplacement, esquive, armes et coups reçus.
   Ce qui touche le monde passe par act({t:…}) : fait tout de suite chez l'hôte, envoyé par le réseau sinon. */
'use strict';
const R_J = 15, V_J = 284;
const mainNeuve = () => ({ cd: 0, ch: 0, chT: 0, g: 0, s: 0, t: 0, att: 9, mun: 2, lock: 0 });
class Joueur {
  constructor(id, nom, coul) { Object.assign(this, { id, nom, coul, x: 0, y: 0, a: 0, vx: 0, vy: 0, pv: PV_J, pvm: PV_J, s: { ...ST0 }, ben: { f: 0, r: 0, s: 0 }, armes: [{ k: 'lucioles', n: 1, r: 0 }, null], fusees: 2, or: 0, serie: 0, tps: 0, chg: 0, buf: {}, bul: 0 }); classer(this, 'furie'); this.neuf(); }
  neuf() { Object.assign(this, { dashs: 2, dashR: 0, dashT: 0, dashA: 0, inv: 0, h: [mainNeuve(), mainNeuve(), mainNeuve()], boost: 0, tombe: false, tTombe: 0, inc: null, tp: 0, tpCd: 0, tire: null, buf: {}, vusH: new Map(), kx: 0, ky: 0, soinT: 0, sang: 0, sangT: 0, derT: -9 }); }
  get arme() { return this.armes[0]; }
  /* les deux mains servent en même temps : la charge et la garde sont propres à chacune */
  get ch() { return Math.max(...this.h.map(h => h.ch)); }
  get garde() { return this.h.some(h => h.g); }
}
const multNiv = n => 1 + .15 * (n - 1);
/* force du personnage : 1 partout, sauf dans le mode Infini où elle grandit */
const forceJ = p => 1.08 * p.s.fo * (1 + .1 * p.ben.f) * (1 + p.s.rage * (1 - Math.max(0, p.pv) / p.pvm)) * (p.s.elan && p.tps - p.dashD < 1.5 ? 1 + p.s.elan : 1);
const pouvoir = (a, k) => !!(a && a.w && a.w.includes(k));

function majJoueur(M, p, I, dt, act) {
  p.mT = M.T; if (actif(M, p, 'regen') && !p.tombe) p.pv = Math.min(p.pvm, p.pv + p.pvm * .035 * dt);
  p.inv -= dt; p.boost -= dt; p.tpCd -= dt; p.soinT += dt; p.tps += dt; for (const h of p.h) { h.cd -= dt; h.att += dt; }
  if (p.vusH.size > 60) for (const [k, t] of p.vusH) if (t < p.tps - 4) p.vusH.delete(k);
  if (p.dashs < 2) { p.dashR += dt * (actif(M, p, 'sansfin') ? 6 : actif(M, p, 'elan') ? 2 : 1); if (p.dashR > 1.15 / p.s.das / p.k.das) { p.dashR = 0; p.dashs++; } }
  if (p.tombe) { p.tTombe += dt; p.sang = 0; for (const h of p.h) { h.ch = h.g = h.t = h.out = 0; h.vol = null; } p.tp = 0; M.L.pousse(p, R_J); return; }
  p.a = I.a; p.vise = I.vise || 200;
  /* une seule arme à la fois : celle qu'on tient ou qu'on charge garde la main jusqu'à ce qu'on la lâche */
  /* celui qui porte la flamme a les mains prises */ const porte = !!M.ballon && M.ballon.p === p.id, tirs = [I.tir, I.tir2, I.tir3].map(q => !!q && !porte), prise = i => { const h = p.h[i], A = p.armes[i]; return !!A && (tirs[i] || h.g || h.ph !== undefined || A.k === 'aimant' && h.t || h.ch > 0 && !!ARMES[A.k].charge); };
  if (p.actM >= 0 && !prise(p.actM)) p.actM = -1; if (!(p.actM >= 0)) p.actM = [0, 1, 2].findIndex(prise); if (p.actM >= 0) tirs.forEach((q, i) => { if (i !== p.actM) tirs[i] = false; });
  /* quand chaque arme a servi pour la dernière fois */ if (p.actM >= 0 && tirs[p.actM] && p.armes[p.actM]) { p.nUs = (p.nUs || 0) + (p.usM !== p.actM ? 1 : 0); p.usM = p.actM; p.armes[p.actM].us = p.nUs; }
  let v = V_J * (1 + Math.min(.16, p.serie * .008)) * p.s.vit * p.k.vit * (1 + .04 * p.ben.s) * (actif(M, p, 'elan') ? 1.33 : 1) * (actif(M, p, 'phase') ? 1.45 : 1) * (actif(M, p, 'lent') ? .64 : 1) * (M.muts && M.a('course') ? 1.2 : 1) * (porte ? DUEL.porte : 1);
  p.h.forEach((h, i) => { const A = p.armes[i]; if (!A) return; if (h.ch > 0 && ARMES[A.k].charge) v *= A.k === 'marteau' ? .7 : A.k === 'aiguille' ? .5 : .85; if (h.g) v *= .7; if (A.k === 'aimant' && h.t) v *= .85; if (tirs[i] && (A.k === 'flammes' || A.k === 'lentille')) v *= .85; }); if (p.tp > 0) v *= .6; if (p.sang) v *= .62;
  const L = M.L, eau = L.eau[L.id(caseDe(p.x), caseDe(p.y))]; p.eau = !!eau; if (eau) v *= .75;
  p.colle = false; for (const t of M.toiles) if (dist(p.x, p.y, t.x, t.y) < t.r + 4) { v *= .5; p.colle = true; break; }
  let mx = I.dx, my = I.dy; const q = Math.hypot(mx, my); if (q > 1) { mx /= q; my /= q; }
  /* sangsue accrochée : boit la vie jusqu'à la prochaine esquive */
  if (p.sang) { p.sangT += dt; if (p.sangT > .5) { p.sangT = 0; perdre(p, Math.ceil(3 * p.sang * p.pvm / PV_J), act); } }
  /* esquive : traverse tout pendant un instant */
  if (I.dash && p.dashs > 0 && (p.dashT <= 0 || p.reD)) { p.reD = 0; p.dashs--; p.dashT = .17; p.dashA = q > .1 ? Math.atan2(my, mx) : p.a; p.inv = Math.max(p.inv, .21); p.dashD = p.tps; p.dashX = p.x; p.dashY = p.y; for (const h of p.h) h.ch = 0; p.tire = null; if (p.sang) { p.sang = 0; act({ t: 'fx', k: 'arrache', x: p.x, y: p.y }); } act({ t: 'fx', k: 'dash', x: p.x, y: p.y, a: p.dashA }); }
  if (p.dashT > 0) { p.dashT -= dt; p.x += Math.cos(p.dashA) * 960 * dt; p.y += Math.sin(p.dashA) * 960 * dt; p.vx = Math.cos(p.dashA) * v; p.vy = Math.sin(p.dashA) * v; }
  else if (p.tire) { const T = p.tire, d = dist(p.x, p.y, T.x, T.y), w = T.v || 980; T.t -= dt; if (d < 26 || T.t < 0) { p.vx = T.dx * 420; p.vy = T.dy * 420; p.tire = null; } else { p.x += T.dx * w * dt; p.y += T.dy * w * dt; } }
  else { /* sur la glace, on freine mal */ const f = 1 - Math.exp(-dt * (LIEUX[M.lieu] && LIEUX[M.lieu].glisse || M.a('verglas') ? 4.5 : 20)); p.vx += (mx * v - p.vx) * f; p.vy += (my * v - p.vy) * f; p.x += (p.vx + p.kx) * dt; p.y += (p.vy + p.ky) * dt; if (M.a('vent')) { const a = ventA(M.T); p.x += Math.cos(a) * 62 * dt; p.y += Math.sin(a) * 62 * dt; } }
  p.kx *= Math.exp(-dt * 9); p.ky *= Math.exp(-dt * 9);
  /* un maître est solide : il faut une esquive pour passer à travers */
  if (p.dashT <= 0 && !p.tire && butoir(M, p) && Math.abs(p.kx) + Math.abs(p.ky) > 1) { p.kx *= .8; p.ky *= .8; }
  if (L.pousse(p, R_J) && p.tire && (p.tire.v || p.tire.t < .5)) p.tire = null;
  if (p.tp <= 0) for (let i = 0; i < 3; i++) if (p.armes[i]) attaquer(M, p, i, tirs[i], dt, act);
  if (I.piege && M.mode !== 'duel') act({ t: 'piege', x: p.x, y: p.y });
  if (I.fusee && M.ballon) { if (porte) act({ t: 'lance', x: p.x, y: p.y, a: p.a }); }
  else if (I.fusee && p.fusees > 0) { p.fusees--; act({ t: 'fusee', x: p.x, y: p.y, a: p.a }); }
  { const lance = q => { p.inc = null; p.tPouv = M.T; act({ t: 'pouv', x: p.x, y: p.y, a: p.a, v: p.vise, q }); p.chg = 0; }, G = RANGS[rangSort(p.so, p.cl)];
    /* sorts exigeants : un cercle se referme sur l'anneau doré ; il faut appuyer de nouveau pile à ce moment */
    if (p.inc) { p.inc.t += dt; const e = p.inc.t - p.inc.d; if (p.chg < .999) p.inc = null; else if (I.pouvoir && p.inc.t > .2) { p.ecS = e; lance(Math.abs(e) <= G.marge ? 1 : 0); } /* un double appui involontaire ne compte pas */ else if (e > G.marge) { p.ecS = 1; lance(0); } }
    else if (I.pouvoir && p.chg >= .999) { if (!G.d) lance(1); else p.inc = { t: 0, d: G.d[0] + Math.random() * (G.d[1] - G.d[0]) }; } }

  /* marcher sur un téléporteur allumé mène au suivant ; il faut en descendre avant de repartir */
  if (!p.robot || I.tp) { let b = null; for (const o of M.objets) if (o.k === 'balise' && dist(o.x, o.y, p.x, p.y) < 74) b = o; if (!b) p.tpSur = 0; else if (!b.on) p.tpSur = b.id; else if (p.tpSur !== b.id && p.tp <= 0 && p.tpCd <= 0 && dist(b.x, b.y, p.x, p.y) < 42) { const l = M.objets.filter(estRelais), q = l[(l.indexOf(b) + 1) % l.length]; if (q !== b) { p.tp = .3; p.tpB = q.id; p.tpSur = b.id; act({ t: 'fx', k: 'tpdeb', x: p.x, y: p.y }); } } }
  if (p.tp > 0) { p.tp -= dt; if (p.tp <= 0) { const b = M.objets.find(o => o.id === p.tpB); if (b) { act({ t: 'fx', k: 'tp', x: p.x, y: p.y }); const a = p.tps * 7 % TAU; p.x = b.x + Math.cos(a) * 34; p.y = b.y + Math.sin(a) * 34; L.pousse(p, R_J); p.tpCd = 1.2; p.tpSur = b.id; p.inv = 1; act({ t: 'fx', k: 'tp', x: p.x, y: p.y }); } } }
  verifDegats(M, p, act);
}
/* une arme trouvée va dans une main libre, sinon elle remplace celle qui n'a pas servi depuis le plus longtemps, jamais la dernière utilisée (un bot : la moins bonne) */
const armeSol = (M, p) => { let b = null, bd = 150; for (const o of M.objets) if (o.k === 'arme' && o.de !== p.id) { const d = dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; b = o; } } return b && !p.armes.some(a => a && a.k === b.a) && p.armes.length >= nbMains(p) && p.armes[1] ? b : null; };
function mainRemplacee(p) { if (!p.armes[1]) return 1; if (p.armes.length < nbMains(p)) return p.armes.length; const V = p.armes.map(valArme), U = p.armes.map(a => a.us || 0), l = V.map((v, i) => i); if (!p.robot) return l.sort((a, b) => U[a] - U[b] || V[a] - V[b])[0]; const m = Math.min(...V) * 1.02; return l.filter(i => V[i] <= m).sort((a, b) => U[a] - U[b])[0]; }
/* téléporteur allumé */
const estRelais = o => o.k === 'balise' && !!o.on;
/* perte de vie sans choc (sangsue, griffes) */
function perdre(p, n, act) { p.pv -= n; p.soinT = 0; if (p.pv <= 0) choir(p, act); }
/* tomber, sauf si un ange gardien veille */
function choir(p, act) { if (p.buf.sursaut > p.mT) { p.buf.sursaut = 0; p.pv = Math.round(p.pvm * .35); p.inv = 1.5; act({ t: 'sursaut' }); return; } p.pv = 0; p.tombe = true; p.tTombe = 0; p.inc = null; p.tire = null; act({ t: 'tombe' }); }

function attaquer(M, p, i, feu, dt, act) {
  const A = p.armes[i], h = p.h[i], k = A.k, W = ARMES[k], cont = k === 'flammes' || k === 'lentille', cad = (pouvoir(A, 'vif') ? 1 / vitRar(A.r) : 1) * p.s.cad * p.k.cad / (actif(M, p, 'elan') ? 1.33 : 1) / (actif(M, p, 'fureur') ? 1.5 : 1);
  const tire = (o = {}) => {
    let b = 1; if (!cont) { if (p.boost > 0) { b = 2.2 + p.s.mir; p.boost = 0; } /* enchaînement : alterner les deux armes */ if (p.derM !== i && p.tps - p.derT < .8) { b *= 1.25; o.en = 1; } p.derM = i; p.derT = p.tps; }
    h.att = 0; act({ t: 'att', k, i, n: A.n, r: A.r || 0, w: A.w, x: p.x, y: p.y, a: p.a, b, f: (forceJ(p) * forceEq(M, p) * (p.s.crit + p.k.crit && Math.random() < p.s.crit + p.k.crit ? 2 : 1)), ...o });
  };
  const neuf = feu && !h.av; h.av = feu;
  if (k === 'fleau') { h.t = feu ? 1 : 0; return; }
  /* tambour : un appui par battement. Un coup juste compte seulement s'il touche quelqu'un */
  if (k === 'tambour') { const d = p.tps - (h.bt ?? -9); if (d > BATTEMENT + .13 && h.s) h.s = 0; if (!neuf || h.cd > 0) return; if (Math.abs(d - BATTEMENT) > .1) h.s = 0; else if (M.mo.some(m => !m.nt && dm(m, p.x, p.y) < W.portee + m.r)) h.s++; h.bt = p.tps; h.cd = W.cd; return tire({ s: h.s }); }
  /* fil : le crochet et le fil vivent chez l'hôte ; un appui plante, le suivant referme */
  if (k === 'fil') { const b = M.tirs.find(q => q.k === 'ancre' && q.p === p.id); h.t = b ? 1 : 0; if (neuf && h.cd <= 0) { h.cd = (b ? W.cd : .12) * cad; tire(b ? { ph: 1 } : {}); } return; }
  /* orbe noir : un appui le lance, le suivant le fait imploser */
  if (k === 'gravite') { const b = M.tirs.find(q => q.k === 'gravite' && q.p === p.id); h.t = b ? 1 : 0; h.la = (h.la || 0) - dt; /* la recharge est entière à chaque lancer : la jeter contre un mur ne fait rien gagner */ if (neuf && (b ? h.la <= 0 : h.cd <= 0)) { h.cd = W.cd * cad; h.la = .16; tire(b ? { ph: 1 } : {}); } return; }
  /* javelot : planté quelque part, il faut aller le chercher */
  if (k === 'javelot') {
    if (h.out > 0) { h.out -= dt; const b = M.tirs.find(q => q.k === 'javelot' && q.p === p.id); if (b && h.out < 2.6 && Math.abs(b.vx) + Math.abs(b.vy) < 1 && dist(b.x, b.y, p.x, p.y) < 38) { h.out = h.t = 0; h.s = Math.min(5, h.s + 1); h.cd = .08; act({ t: 'prend', k, v: h.s }); } else if (h.out <= 0) { h.t = 0; h.s = 0; h.cd = .5; act({ t: 'prend', k, v: 0 }); } return; }
    if (feu && h.cd <= 0) { h.out = 2.8; h.t = 1; tire({ s: h.s }); } return;
  }
  /* fronde : la pierre tourne toujours à la même vitesse ; un tiers du tour est bon pour lâcher */
  if (k === 'fronde') {
    if (feu && h.cd <= 0) { h.ph = h.ph === undefined ? Math.PI : h.ph + dt * TAU / .72; if (h.ph >= TAU * ((h.s || 0) + 1.5)) h.s++; h.t = Math.round(h.ph % TAU * 100) / 100; h.ch = Math.max(.02, Math.cos(h.ph)); }
    else if (h.ph !== undefined) { const c = Math.max(0, Math.cos(h.ph)), pf = c > .5, s = Math.min(5, Math.max(0, Math.round(h.ph / TAU) - 1)); h.ph = undefined; h.ch = h.t = 0; h.s = 0; h.cd = W.cd * cad; tire({ ch: c, pf, s }); }
    return;
  }
  /* revolver : la recharge se gagne au bon moment */
  if (k === 'revolver') {
    if (h.mun === undefined || h.mun === 2 && !h.cha) { h.mun = 6; h.cha = 1; }
    if (h.rec > 0) { h.rec -= dt; h.ch = 1 - Math.max(0, h.rec) / h.rec0; if (neuf && !h.rate) { if (h.ch > ZREC[0] && h.ch < ZREC[1]) { h.rec = h.ch = 0; h.mun = 6; h.s = 1; h.cd = .1; act({ t: 'fx', k: 'recharge', x: p.x, y: p.y, v: 1 }); return; } h.rate = 1; h.rec += .8; h.rec0 = h.rec / (1 - h.ch); act({ t: 'fx', k: 'recharge', x: p.x, y: p.y, v: 0 }); } if (h.rec <= 0) { h.mun = 6; h.ch = 0; h.s = 0; } return; }
    if (feu && h.cd <= 0) { h.cd = W.cd * cad; h.mun--; tire({ s: h.s }); if (h.mun <= 0) { h.rec = h.rec0 = 1.25 * cad; h.rate = 0; } } return;
  }
  /* gant magnétique : avale les tirs, puis les relâche */
  if (k === 'aimant') {
    if (feu && h.cd <= 0) { h.t = 1; h.ch = Math.min(1, (h.ch || 0) + dt / .7); for (const b of M.tirs) if (!b.ami && !b.pris && dist(b.x, b.y, p.x, p.y) < 74 && Math.abs(angDiff(p.a, Math.atan2(b.y - p.y, b.x - p.x))) < 1.25) { b.pris = 1; p.vusH.set('b' + b.id, p.tps); if (h.s < 8) h.s++; act({ t: 'mange', id: b.id }); act({ t: 'fx', k: 'capte', x: b.x, y: b.y }); } }
    else if (h.t) { const ch = h.ch, s = h.s; h.t = h.ch = h.s = 0; h.cd = W.cd * cad; tire({ ch, s }); }
    return;
  }
  /* disque : il faut le rattraper au vol */
  if (k === 'disque') {
    if (h.out > 0) { h.out -= dt; const b = M.tirs.find(q => q.k === 'disque' && q.p === p.id); if (b && h.out < 2.85 && dist(b.x, b.y, p.x, p.y) < b.r + R_J + 8) { h.out = h.t = 0; h.s = Math.min(DISQUE_MAX, h.s + 1); h.cd = W.cd; act({ t: 'prend', v: h.s }); } else if (h.out <= 0) { h.t = 0; h.s = 0; h.cd = 1.2; } return; }
    if (feu && h.cd <= 0) { h.out = 3.1; h.t = 1; tire({ s: h.s }); } return;
  }
  /* lame fantôme : le deuxième appui emmène le joueur jusqu'à elle */
  if (k === 'lamevol') {
    if (h.vol) { const V = h.vol; V.t += dt; if (neuf && V.t > .1 && p.dashT <= 0) { const d = Math.min(V.d, V.t * 900), x0 = p.x, y0 = p.y; act({ t: 'fx', k: 'fantome', x: x0, y: y0 }); p.x = V.x + V.dx * d; p.y = V.y + V.dy * d; p.vx = p.vy = p.kx = p.ky = 0; p.tire = null; M.L.pousse(p, R_J); p.inv = Math.max(p.inv, .14); h.vol = null; h.t = 0; h.cd = W.cd * cad; tire({ ph: 1, v: dist(x0, y0, p.x, p.y) }); } else if (V.t > 1.5) { h.vol = null; h.t = 0; h.cd = .5 * cad; } return; }
    if (neuf && h.cd <= 0) { const dx = Math.cos(p.a), dy = Math.sin(p.a), d = Math.max(0, M.L.rayon(p.x, p.y, dx, dy, W.portee).d - R_J - 2); h.vol = { x: p.x, y: p.y, dx, dy, d, t: 0 }; h.t = 1; tire({ v: d }); } return;
  }
  /* rapière : une parade très courte, puis la riposte */
  if (k === 'rapiere') { h.par = Math.max(0, (h.par || 0) - dt); h.g = 0; if (h.rip !== undefined) { const a = h.rip; h.rip = undefined; h.cd = .08; tire({ rip: 1, a, s: h.s }); h.s++; return; } if (neuf && h.cd <= 0) { h.par = .2; h.cd = W.cd * cad; tire({ s: 0 }); } return; }
  if (k === 'bouclier') {
    if (feu && h.cd <= 0) h.g = 1; else if (h.g) { h.g = 0; h.cd = W.cd * cad; tire({ s: h.s }); h.s = 0; }
    return;
  }
  if (k === 'lentille') {
    h.lock -= dt; if (feu && h.lock <= 0) { h.ch += dt / 2.6; if (h.ch >= 1) { h.ch = 0; h.lock = 1.7; act({ t: 'fx', k: 'chaud', x: p.x, y: p.y }); } else if (h.cd <= 0) { h.cd = W.cd * cad; tire({ ch: h.ch, v: M.L.rayon(p.x, p.y, Math.cos(p.a), Math.sin(p.a), W.portee).d }); } } else h.ch = Math.max(0, h.ch - dt * .8);
    return;
  }
  if (W.charge) {
    if (feu && h.cd <= 0) { if (h.ch < 1) { h.ch = Math.min(1, h.ch + dt / W.charge / cad); h.chT = 0; } else h.chT += dt; }
    else if (h.ch > 0) {
      const c = h.ch, pf = c >= 1 && h.chT < .14; h.ch = 0; h.cd = W.cd * cad; if (k !== 'katana') return tire({ ch: c, pf, v: k === 'aiguille' ? M.L.rayon(p.x, p.y, Math.cos(p.a), Math.sin(p.a), W.portee).d : k === 'meteore' ? borne(p.vise, 60, 430) : 0 });
      const dx = Math.cos(p.a), dy = Math.sin(p.a), l = Math.max(0, M.L.rayon(p.x, p.y, dx, dy, W.portee * (.35 + .65 * c)).d - R_J); tire({ ch: c, v: l }); if (l > 30) p.tire = { x: p.x + dx * l, y: p.y + dy * l, dx, dy, v: 1500, t: l / 1500 + .05 };
    }
    return;
  }
  if (!feu || h.cd > 0) return;
  h.cd = W.cd * cad;
  if (k === 'tromblon') { h.mun--; if (h.mun <= 0) { h.mun = 2; h.cd = 1.15 * cad; } p.kx -= Math.cos(p.a) * 560; p.ky -= Math.sin(p.a) * 560; }
  if (k === 'chaine') { const dx = Math.cos(p.a), dy = Math.sin(p.a), r = M.L.rayon(p.x, p.y, dx, dy, W.portee); let pris = false; for (const m of M.mo) { if (!m.nt && surLigne(m, p.x, p.y, dx, dy, r.d, 14) !== null) pris = true; }
    if (!pris && r.f && r.d > 60) { p.tire = { x: p.x + dx * (r.d - R_J), y: p.y + dy * (r.d - R_J), dx, dy, t: r.d / 980 + .15 }; } tire({ v: r.d }); return; }
  if (k === 'cartes') { const s = h.s; h.s = [0, 1, 1, 2, 2, 3, 4].filter(q => q !== s)[Math.floor(Math.random() * [0, 1, 1, 2, 2, 3, 4].filter(q => q !== s).length)]; return tire({ s }); }
  if (k === 'fouet') return tire({ v: Math.min(borne(p.vise, 70, W.portee), M.L.rayon(p.x, p.y, Math.cos(p.a), Math.sin(p.a), W.portee).d) });
  tire({ v: borne(p.vise, 60, 290) });
}

const BATTEMENT = .56, ZREC = [.52, .7];
/* forme d'un danger contre le cercle du joueur */
function toucheZone(h, x, y, r) {
  const dx = x - h.x, dy = y - h.y;
  if (h.f === 'c') return dx * dx + dy * dy < (h.r + r) * (h.r + r) && (!h.r0 || Math.hypot(dx, dy) > h.r0 - r);
  const c = Math.cos(h.a), s = Math.sin(h.a), u = dx * c + dy * s, v = -dx * s + dy * c;
  const px = borne(u, 0, h.l), py = borne(v, -h.w / 2, h.w / 2); return (u - px) ** 2 + (v - py) ** 2 < r * r;
}
/* le point d'une zone le plus proche d'un endroit */
function presZone(h, x, y) {
  const dx = x - h.x, dy = y - h.y; if (h.f === 'c') { const d = Math.hypot(dx, dy) || 1, e = borne(d, h.r0 || 0, h.r); return [h.x + dx / d * e, h.y + dy / d * e]; }
  const c = Math.cos(h.a), s = Math.sin(h.a), u = borne(dx * c + dy * s, 0, h.l), v = borne(-dx * s + dy * c, -h.w / 2, h.w / 2); return [h.x + u * c - v * s, h.y + u * s + v * c];
}
function verifDegats(M, p, act) {
  for (const h of M.dangers) if (!h.ami && !h.adv && h.t <= 0 && !p.vusH.has(h.id) && toucheZone(h, p.x, p.y, R_J) && (h.libre || M.L.vue(h.x, h.y, p.x, p.y))) { if (blesser(M, p, h.dmg, h.x, h.y, act, h.id)) p.vusH.set(h.id, p.tps); }
  for (const q of M.pieges || []) { const f = formePiege(q, M.T); if (!f.on || !toucheZone(f, p.x, p.y, R_J)) continue; if (p.inv <= 0) blesser(M, p, q.dmg, f.f === 'c' ? f.x : q.x, f.f === 'c' ? f.y : q.y, act, 'p' + q.id);
    /* un piège aussi s'esquive à la perfection : une fois toutes les 3 secondes par piège, et pas juste après s'être fait toucher */
    else if (p.dashD !== undefined && p.tps - p.dashD < .12 && p.dernParf !== p.dashD && p.tps - (p.degT ?? -9) > .6) { const c = 'g' + q.id; if (p.tps - (p.vusP ? p.vusP[c] ?? -9 : -9) < 3) continue; const [x, y] = f.f === 'c' && !f.r0 ? [f.x, f.y] : presZone(f, p.dashX, p.dashY); if (blesser(M, p, q.dmg, x, y, act, 'p' + q.id, 0, f)) (p.vusP = p.vusP || {})[c] = p.tps; } }
  for (const b of M.tirs) if (!b.adv && (!b.ami || b.soi === p.id) && !p.vusH.has('b' + b.id) && dist(b.x, b.y, p.x, p.y) < b.r + R_J) { const id = 'b' + b.id; if (blesser(M, p, b.ami ? 9 : b.dmg, b.x - b.vx * .1, b.y - b.vy * .1, act, id, b)) { p.vusH.set(id, p.tps); } }
  for (const m of M.mo) if (m.fr > 0 && dm(m, p.x, p.y) < m.r + R_J) { const id = 'm' + m.id + ':' + (m.nf || 0); const av = p.pv; if (!p.vusH.has(id) && blesser(M, p, m.fr, m.x, m.y, act, id)) { p.vusH.set(id, p.tps); act({ t: 'contact', m: m.id, ok: p.pv < av ? 1 : 0 }); } }
}
/* renvoie vrai si le danger est réglé (touché, bloqué ou esquivé) */
function blesser(M, p, dmg, x, y, act, id, tir, piege) {
  if (p.tombe || actif(M, p, 'phase')) return false;
  if (p.inv > 0) {
    if (p.dashD !== undefined && p.tps - p.dashD < .12 && p.dernParf !== p.dashD) { /* esquive parfaite : les deux esquives reviennent, on peut repartir tout de suite, et le prochain coup est doublé */
      /* esquive divine : à la toute dernière image, en fonçant droit dans le coup. Le sort revient aussi */
      /* contre un piège, il devait déjà arriver sur nous au départ du bond. Un bot n'en fait jamais */ const ox = piege ? p.dashX : p.x, oy = piege ? p.dashY : p.y, div = !p.robot && p.tps - p.dashD < .014 && (!piege || toucheZone(piege, ox, oy, R_J + 5)) && dist(x, y, ox, oy) > 6 && Math.abs(angDiff(p.dashA, Math.atan2(y - oy, x - ox))) < .3 ? 1 : 0;
      p.dernParf = p.dashD; p.dashs = 2; p.dashR = 0; p.reD = 1; p.boost = div ? 3.2 : 1.6; if (div) p.chg = 1; act({ t: 'parfait', x: p.x, y: p.y, d: div }); return true;
    }
    return false;
  }
  /* relique Écaille : parfois, rien ne passe */ if (p.s.ign && Math.random() < p.s.ign) { p.inv = .55 * p.s.inv; act({ t: 'fx', k: 'bloc', x: p.x, y: p.y, a: Math.atan2(y - p.y, x - p.x) }); if (tir) act({ t: 'mange', id: tir.id }); return true; }
  for (let i = 0; i < p.armes.length; i++) { const h = p.h[i], A = p.armes[i], v = Math.atan2(y - p.y, x - p.x); if (A && A.k === 'rapiere' && h.par > 0 && Math.abs(angDiff(p.a, v)) < 1.4) { h.par = 0; h.rip = v; p.inv = Math.max(p.inv, .4); if (tir) act({ t: 'renvoi', id: tir.id, a: v }); act({ t: 'fx', k: 'riposte', x: p.x + Math.cos(v) * 20, y: p.y + Math.sin(v) * 20, a: v, v: h.s + 1 }); return true; } }
  if (p.garde && Math.abs(angDiff(p.a, Math.atan2(y - p.y, x - p.x))) < 1.15) { for (const h of p.h) if (h.g) h.s++; p.inv = .12; if (tir) act({ t: 'renvoi', id: tir.id, a: p.a }); act({ t: 'fx', k: 'bloc', x: p.x + Math.cos(p.a) * 20, y: p.y + Math.sin(p.a) * 20, a: p.a }); return true; }
  dmg = Math.max(1, Math.round(dmg * p.s.ar * p.k.ar * (dansDome(M, p.x, p.y) || actif(M, p, 'garde') ? .35 : 1) * (actif(M, p, 'epines') ? .5 : 1))); if (p.bul > 0 && actif(M, p, 'bulle')) { const b = Math.min(p.bul, dmg); p.bul -= b; dmg -= b; if (p.bul <= 0) p.buf.bulle = 0; } p.pv -= dmg; p.inv = .55 * p.s.inv; p.serie = 0; p.soinT = 0; p.degT = p.tps; p.h.forEach((h, i) => { const A = p.armes[i]; if (A && (A.k === 'tambour' || A.k === 'rapiere')) h.s = 0; }); 
  const d = Math.max(1, dist(x, y, p.x, p.y)); p.kx = (p.x - x) / d * 260; p.ky = (p.y - y) / d * 260;
  if (tir) act({ t: 'mange', id: tir.id });
  act({ t: 'fx', k: 'mal', x: p.x, y: p.y, v: dmg });
  if (p.pv <= 0) choir(p, act);
  return true;
}
/* messages de l'hôte pour un joueur */
function recevoirJoueur(M, p, e, act) {
  if (e.t === 'soin') { if (!p.tombe) p.pv = Math.min(p.pvm, p.pv + e.v * (1 + (p.s.her || 0))); }
  else if (e.t === 'perd') { if (!p.tombe) { p.pv -= e.v; p.soinT = 0; act({ t: 'fx', k: 'mal', x: p.x, y: p.y, v: e.v }); if (p.pv <= 0) choir(p, act); } }
  else if (e.t === 'bulle') p.bul = e.v;
  else if (e.t === 'souffle') p.dashs = 2;
  else if (e.t === 'brasse') { e.l.forEach((k, i) => { const a = p.armes[i]; if (a) { p.armes[i] = { ...a, k, w: typeRar(k, a.r, a.w) }; p.h[i] = mainNeuve(); } }); }
  else if (e.t === 'releve') { p.tombe = false; p.pv = e.v; p.inv = 2; if (e.x !== undefined) { p.x = e.x; p.y = e.y; } }
  else if (e.t === 'tue') { p.serie++; p.dashR += .3; if (p.s.croc && !p.tombe) p.pv = Math.min(p.pvm, p.pv + p.pvm * p.s.croc); if (actif(M, p, 'moisson') && !p.tombe) p.pv = Math.min(p.pvm, p.pv + p.pvm * .05); p.h.forEach((h, i) => { if (p.armes[i] && p.armes[i].k === 'katana') h.cd = 0; }); p.maxSerie = Math.max(p.maxSerie || 0, p.serie); }
  else if (e.t === 'sang') p.sang = Math.min(3, p.sang + 1);
  else if (e.t === 'ben') { p.ben[e.k]++; if (e.k === 'r') { const a = p.pvm; p.pvm = Math.round(p.s.pvm * (1 + .1 * p.ben.r)); if (!p.tombe) p.pv += p.pvm - a; } }
  else if (e.t === 'buf') p.buf[e.k] = M.T + e.v;
  else if (e.t === 'saigne') { if (!p.tombe) p.pv = Math.max(1, p.pv - p.pvm * e.v); } else if (e.t === 'regen') { if (!p.tombe) p.pv = Math.min(p.pvm, p.pv + p.pvm * e.v); }
  else if (e.t === 'vient') { p.x = e.x; p.y = e.y; p.vx = p.vy = p.kx = p.ky = 0; p.tire = null; p.inv = Math.max(p.inv, 1.2); }
  else if (e.t === 'elance') { p.inv = Math.max(p.inv, e.l / 1500 + .35); if (e.das) p.dashs = 2; if (e.l > 20) p.tire = { x: p.x + e.ux * e.l, y: p.y + e.uy * e.l, dx: e.ux, dy: e.uy, v: 1500, t: e.l / 1500 + .05 }; }
  else if (e.t === 'fusee') p.fusees = Math.min(4, p.fusees + e.v);
  else if (e.t === 'prends') {
    /* même arme : elles fusionnent (+1 niveau). Sinon elle va dans la main choisie, et l'ancienne tombe au sol */
    const N = { k: e.k, n: e.n, r: e.r || 0, w: e.w || [], p: 0, us: 0 }, ici = p.armes.findIndex(a => a && a.k === e.k); let s = mainRemplacee(p);
    if (ici >= 0) { const v = p.armes[ici]; s = ici; if (v.r > N.r) { N.r = v.r; N.w = v.w; } N.us = v.us; N.n = Math.max(v.n, N.n) + 1; act({ t: 'fx', k: 'fusion', x: p.x, y: p.y, v: N.r }); }
    const v = p.armes[s]; p.armes[s] = N; p.h[s] = mainNeuve(); p.maxRar = Math.max(p.maxRar || 0, N.r); if (v && ici < 0) act({ t: 'jette', a: v.k, n: v.n, r: v.r, w: v.w });
  } else if (e.t === 'forge') { for (const a of p.armes) if (a) a.n += e.v; p.forgeT = p.tps;
  } else if (e.t === 'rendu') { rendreJoueur(p, e); M.T0 = M.T0 ?? M.T;
  } else if (e.t === 'place') { const g = { pv: p.pv, tombe: p.tombe }; p.neuf(); p.x = e.x; p.y = e.y; p.inv = 1.5; p.pv = e.debut ? p.pvm : Math.min(p.pvm, (g.tombe ? p.pvm * .3 : g.pv) + p.pvm * .12); p.tpSur = 0; if (!e.debut) p.fusees = Math.min(4, p.fusees + 1); }
}
