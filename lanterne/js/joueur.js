/* Chaque appareil calcule SON joueur : déplacement, esquive, armes et coups reçus.
   Ce qui touche le monde passe par act({t:…}) : fait tout de suite chez l'hôte, envoyé par le réseau sinon. */
'use strict';
const R_J = 15, V_J = 284;
const mainNeuve = () => ({ cd: 0, ch: 0, chT: 0, g: 0, s: 0, t: 0, att: 9, mun: 2, lock: 0 });
class Joueur {
  constructor(id, nom, coul) { Object.assign(this, { id, nom, coul, x: 0, y: 0, a: 0, vx: 0, vy: 0, pv: 100, pvm: 100, armes: [{ k: 'dagues', n: 1, r: 0 }, null], fusees: 2, or: 0, serie: 0, tps: 0 }); this.neuf(); }
  neuf() { Object.assign(this, { dashs: 2, dashR: 0, dashT: 0, dashA: 0, inv: 0, h: [mainNeuve(), mainNeuve()], boost: 0, tombe: false, tTombe: 0, e: 0, tp: 0, tpCd: 0, tire: null, vusH: new Map(), kx: 0, ky: 0, soinT: 0, sang: 0, sangT: 0, derT: -9 }); }
  get arme() { return this.armes[0]; }
  /* les deux mains servent en même temps : la charge et la garde sont propres à chacune */
  get ch() { return Math.max(this.h[0].ch, this.h[1].ch); }
  get garde() { return !!(this.h[0].g || this.h[1].g); }
}
const multNiv = n => 1 + .15 * (n - 1);
const pouvoir = (a, k) => !!(a && a.w && a.w.includes(k));

function majJoueur(M, p, I, dt, act) {
  p.inv -= dt; p.boost -= dt; p.tpCd -= dt; p.soinT += dt; p.tps += dt; for (const h of p.h) { h.cd -= dt; h.att += dt; }
  if (p.vusH.size > 60) for (const [k, t] of p.vusH) if (t < p.tps - 4) p.vusH.delete(k);
  if (p.dashs < 2) { p.dashR += dt; if (p.dashR > 1.15) { p.dashR = 0; p.dashs++; } }
  p.e = I.e ? 1 : 0;
  if (p.tombe) { p.tTombe += dt; p.sang = 0; for (const h of p.h) h.ch = h.g = h.t = 0; p.tp = 0; M.L.pousse(p, R_J); return; }
  p.a = I.a; p.vise = I.vise || 200;
  const porte = M.lant && M.lant.p === p.id, tirs = [!!I.tir, !!I.tir2];
  let v = V_J * (porte ? .95 : 1) * (1 + Math.min(.16, p.serie * .008));
  p.h.forEach((h, i) => { const A = p.armes[i]; if (!A) return; if (h.ch > 0 && ARMES[A.k].charge) v *= A.k === 'marteau' ? .7 : .85; if (h.g) v *= .7; if (tirs[i] && (A.k === 'flammes' || A.k === 'lentille')) v *= .85; }); if (p.tp > 0) v *= .6; if (p.sang) v *= .62;
  const L = M.L, eau = L.eau[L.id(caseDe(p.x), caseDe(p.y))]; p.eau = !!eau; if (eau) v *= .75;
  p.colle = false; for (const t of M.toiles) if (dist(p.x, p.y, t.x, t.y) < t.r + 4) { v *= .5; p.colle = true; break; }
  let mx = I.dx, my = I.dy; const q = Math.hypot(mx, my); if (q > 1) { mx /= q; my /= q; }
  /* sangsue accrochée : boit la vie jusqu'à la prochaine esquive */
  if (p.sang) { p.sangT += dt; if (p.sangT > .5) { p.sangT = 0; perdre(p, 3 * p.sang, act); } }
  /* esquive : traverse tout pendant un instant */
  if (I.dash && p.dashs > 0 && p.dashT <= 0) { p.dashs--; p.dashT = .17; p.dashA = q > .1 ? Math.atan2(my, mx) : p.a; p.inv = Math.max(p.inv, .21); p.dashD = p.tps; for (const h of p.h) h.ch = 0; p.tire = null; if (p.sang) { p.sang = 0; act({ t: 'fx', k: 'arrache', x: p.x, y: p.y }); } act({ t: 'fx', k: 'dash', x: p.x, y: p.y, a: p.dashA }); }
  if (p.dashT > 0) { p.dashT -= dt; p.x += Math.cos(p.dashA) * 960 * dt; p.y += Math.sin(p.dashA) * 960 * dt; p.vx = Math.cos(p.dashA) * v; p.vy = Math.sin(p.dashA) * v; }
  else if (p.tire) { const T = p.tire, d = dist(p.x, p.y, T.x, T.y), w = T.v || 980; T.t -= dt; if (d < 26 || T.t < 0) { p.vx = T.dx * 420; p.vy = T.dy * 420; p.tire = null; } else { p.x += T.dx * w * dt; p.y += T.dy * w * dt; } }
  else { const f = 1 - Math.exp(-dt * 20); p.vx += (mx * v - p.vx) * f; p.vy += (my * v - p.vy) * f; p.x += (p.vx + p.kx) * dt; p.y += (p.vy + p.ky) * dt; }
  p.kx *= Math.exp(-dt * 9); p.ky *= Math.exp(-dt * 9);
  if (L.pousse(p, R_J) && p.tire && (p.tire.v || p.tire.t < .5)) p.tire = null;
  if (p.tp <= 0) for (let i = 0; i < 2; i++) if (p.armes[i]) attaquer(M, p, i, tirs[i], dt, act);
  if (I.fusee && p.fusees > 0) { p.fusees--; act({ t: 'fusee', x: p.x, y: p.y, a: p.a }); }
  agirSeul(M, p, I, dt, act);
  if (I.ping) act({ t: 'ping', x: I.ping.x ?? p.x, y: I.ping.y ?? p.y });
  /* téléporteur : 0,8 s de préparation, que rien n'annule */
  if (I.tp && p.tp <= 0) { const b = cibleTp(M, p, I.tpId); if (b && p.tpCd <= 0) { p.tp = .8; p.tpB = b.id; act({ t: 'fx', k: 'tpdeb', x: p.x, y: p.y }); } }
  if (p.tp > 0) { p.tp -= dt; if (p.tp <= 0) { const b = M.objets.find(o => o.id === p.tpB); if (b) { act({ t: 'fx', k: 'tp', x: p.x, y: p.y }); const a = p.tps * 7 % TAU; p.x = b.x + Math.cos(a) * 34; p.y = b.y + Math.sin(a) * 34; L.pousse(p, R_J); p.tpCd = 6; p.inv = 1; act({ t: 'fx', k: 'tp', x: p.x, y: p.y }); } } }
  verifDegats(M, p, act);
}
/* une seule touche « agir » : elle fait ce qui est utile là où on est. Elle prend aussi la lanterne au sol, et la pose si on la maintient loin de tout */
function pretAgir(M, p) {
  for (const q of M.j) if (q !== p && q.tombe && dist(q.x, q.y, p.x, p.y) < 75) return { k: 'ami', o: q };
  let b = null, bd = 58; for (const o of M.objets) if (o.k === 'arme' || o.k === 'sceau' && !o.on) { const d = dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; b = o; } } if (b) return { k: b.k, o: b };
  if (M.lant.fixe || M.lant.p === p.id) return null; const c = M.lant.p && M.j.find(q => q.id === M.lant.p); if (c && !c.robot) return null; const l = c || M.lant; return dist(l.x, l.y, p.x, p.y) < 80 ? { k: 'lant', o: l, c } : null;
}
function agirSeul(M, p, I, dt, act) {
  if (!I.e) { p.eL = 1; p.eT = 0; return; } if (!p.eL) return; const q = pretAgir(M, p);
  if (q) { p.eT = 0; if (q.k === 'lant') { p.eL = 0; act({ t: 'lant' }); } return; }
  if (M.lant.p === p.id && !M.lant.fixe && M.j.length > 1) { p.eT = (p.eT || 0) + dt; if (p.eT > .7) { p.eL = 0; p.eT = 0; act({ t: 'lant' }); } }
}
/* une arme trouvée remplace la moins bonne des deux ; à égalité, celle qu'on n'utilise pas */
function mainRemplacee(p) { if (!p.armes[1]) return 1; const a = valArme(p.armes[0]), b = valArme(p.armes[1]); return Math.abs(a - b) < .02 * a ? (p.derM === 0 ? 1 : 0) : a < b ? 0 : 1; }
/* on se téléporte vers un téléporteur allumé, d'où que l'on soit */
const estRelais = o => o.k === 'balise' && !!o.on;
function cibleTp(M, p, id) { const l = M.objets.filter(estRelais); if (id) { const b = l.find(o => o.id === id); if (b) return b; } let m = null; for (const b of l) if (dist(b.x, b.y, p.x, p.y) > 200 && (!m || b.on > m.on)) m = b; return m; }
/* perte de vie sans choc (sangsue, griffes) */
function perdre(p, n, act) { p.pv -= n; p.soinT = 0; if (p.pv <= 0) { p.pv = 0; p.tombe = true; p.tTombe = 0; p.tire = null; act({ t: 'tombe' }); } }

function attaquer(M, p, i, feu, dt, act) {
  const A = p.armes[i], h = p.h[i], k = A.k, W = ARMES[k], cont = k === 'flammes' || k === 'lentille', cad = pouvoir(A, 'vif') ? .78 : 1;
  const tire = (o = {}) => {
    let b = 1; if (!cont) { if (p.boost > 0) { b = 2.2; p.boost = 0; } /* enchaînement : alterner les deux armes */ if (p.derM !== i && p.tps - p.derT < .8) { b *= 1.25; o.en = 1; } p.derM = i; p.derT = p.tps; }
    h.att = 0; act({ t: 'att', k, i, n: A.n, r: A.r || 0, w: A.w, x: p.x, y: p.y, a: p.a, b, ...o });
  };
  if (k === 'fleau') { h.t = feu ? 1 : 0; return; }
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
      const c = h.ch, pf = c >= 1 && h.chT < .14; h.ch = 0; h.cd = W.cd * cad; if (k !== 'katana') return tire({ ch: c, pf });
      const dx = Math.cos(p.a), dy = Math.sin(p.a), l = Math.max(0, M.L.rayon(p.x, p.y, dx, dy, W.portee * (.35 + .65 * c)).d - R_J); tire({ ch: c, v: l }); if (l > 30) p.tire = { x: p.x + dx * l, y: p.y + dy * l, dx, dy, v: 1500, t: l / 1500 + .05 };
    }
    return;
  }
  if (!feu || h.cd > 0) return;
  h.cd = W.cd * cad;
  if (k === 'griffes') { if (p.pv > 3) p.pv -= 2; }
  if (k === 'tromblon') { h.mun--; if (h.mun <= 0) { h.mun = 2; h.cd = 1.15 * cad; } p.kx -= Math.cos(p.a) * 560; p.ky -= Math.sin(p.a) * 560; }
  if (k === 'chaine') { const dx = Math.cos(p.a), dy = Math.sin(p.a), r = M.L.rayon(p.x, p.y, dx, dy, W.portee); let pris = false; for (const m of M.mo) { const l = (m.x - p.x) * dx + (m.y - p.y) * dy; if (!m.nt && l > 0 && l < r.d && Math.abs((m.x - p.x) * dy - (m.y - p.y) * dx) < m.r + 14) pris = true; }
    if (!pris && r.f && r.d > 60) { p.tire = { x: p.x + dx * (r.d - R_J), y: p.y + dy * (r.d - R_J), dx, dy, t: r.d / 980 + .15 }; } tire({ v: r.d }); return; }
  tire({ v: borne(p.vise, 60, 290) });
}

/* forme d'un danger contre le cercle du joueur */
function toucheZone(h, x, y, r) {
  const dx = x - h.x, dy = y - h.y;
  if (h.f === 'c') return dx * dx + dy * dy < (h.r + r) * (h.r + r) && (!h.r0 || Math.hypot(dx, dy) > h.r0 - r);
  const c = Math.cos(h.a), s = Math.sin(h.a), u = dx * c + dy * s, v = -dx * s + dy * c;
  const px = borne(u, 0, h.l), py = borne(v, -h.w / 2, h.w / 2); return (u - px) ** 2 + (v - py) ** 2 < r * r;
}
function verifDegats(M, p, act) {
  for (const h of M.dangers) if (!h.ami && h.t <= 0 && !p.vusH.has(h.id) && toucheZone(h, p.x, p.y, R_J) && (h.libre || M.L.vue(h.x, h.y, p.x, p.y))) { if (blesser(M, p, h.dmg, h.x, h.y, act, h.id)) p.vusH.set(h.id, p.tps); }
  for (const q of M.pieges || []) { const f = formePiege(q, M.T); if (f.on && p.inv <= 0 && toucheZone(f, p.x, p.y, R_J)) blesser(M, p, q.dmg, f.f === 'c' ? f.x : q.x, f.f === 'c' ? f.y : q.y, act, 'p' + q.id); }
  for (const b of M.tirs) if ((!b.ami || b.soi === p.id) && !p.vusH.has('b' + b.id) && dist(b.x, b.y, p.x, p.y) < b.r + R_J) { const id = 'b' + b.id; if (blesser(M, p, b.ami ? 9 : b.dmg, b.x - b.vx * .1, b.y - b.vy * .1, act, id, b)) { p.vusH.set(id, p.tps); } }
  for (const m of M.mo) if (m.fr > 0 && dist(m.x, m.y, p.x, p.y) < m.r + R_J) { const id = 'm' + m.id + ':' + (m.nf || 0); const av = p.pv; if (!p.vusH.has(id) && blesser(M, p, m.fr, m.x, m.y, act, id)) { p.vusH.set(id, p.tps); act({ t: 'contact', m: m.id, ok: p.pv < av ? 1 : 0 }); } }
}
/* renvoie vrai si le danger est réglé (touché, bloqué ou esquivé) */
function blesser(M, p, dmg, x, y, act, id, tir) {
  if (p.tombe) return false;
  if (p.inv > 0) {
    if (p.dashD !== undefined && p.tps - p.dashD < .14 && p.dernParf !== p.dashD) { /* esquive parfaite : l'esquive est rendue et le prochain coup est doublé */
      p.dernParf = p.dashD; p.dashs = Math.min(2, p.dashs + 1); p.boost = 1.6; act({ t: 'parfait', x: p.x, y: p.y }); return true;
    }
    return false;
  }
  if (p.garde && Math.abs(angDiff(p.a, Math.atan2(y - p.y, x - p.x))) < 1.15) { for (const h of p.h) if (h.g) h.s++; p.inv = .12; if (tir) act({ t: 'renvoi', id: tir.id, a: p.a }); act({ t: 'fx', k: 'bloc', x: p.x + Math.cos(p.a) * 20, y: p.y + Math.sin(p.a) * 20, a: p.a }); return true; }
  dmg = Math.max(1, Math.round(dmg)); p.pv -= dmg; p.inv = .55; p.serie = 0; p.soinT = 0; p.degT = p.tps; 
  const d = Math.max(1, dist(x, y, p.x, p.y)); p.kx = (p.x - x) / d * 260; p.ky = (p.y - y) / d * 260;
  if (tir) act({ t: 'mange', id: tir.id });
  act({ t: 'fx', k: 'mal', x: p.x, y: p.y, v: dmg });
  if (p.pv <= 0) { p.pv = 0; p.tombe = true; p.tTombe = 0; p.tire = null; act({ t: 'tombe' }); }
  return true;
}
/* messages de l'hôte pour un joueur */
function recevoirJoueur(M, p, e, act) {
  if (e.t === 'soin') { if (!p.tombe) p.pv = Math.min(p.pvm, p.pv + e.v); }
  else if (e.t === 'releve') { p.tombe = false; p.pv = e.v; p.inv = 2; if (e.x !== undefined) { p.x = e.x; p.y = e.y; } }
  else if (e.t === 'tue') { p.serie++; p.dashR += .3; p.h.forEach((h, i) => { if (p.armes[i] && p.armes[i].k === 'katana') h.cd = 0; }); p.maxSerie = Math.max(p.maxSerie || 0, p.serie); }
  else if (e.t === 'sang') p.sang = Math.min(3, p.sang + 1);
  else if (e.t === 'fusee') p.fusees = Math.min(4, p.fusees + e.v);
  else if (e.t === 'prends') {
    /* même arme : elles fusionnent (+1 niveau). Sinon elle va dans la main choisie, et l'ancienne tombe au sol */
    const N = { k: e.k, n: e.n, r: e.r || 0, w: e.w || [] }, ici = p.armes.findIndex(a => a && a.k === e.k); let s = mainRemplacee(p);
    if (ici >= 0) { const v = p.armes[ici]; s = ici; if (v.r > N.r) { N.r = v.r; N.w = v.w; } N.n = Math.max(v.n, N.n) + 1; act({ t: 'fx', k: 'fusion', x: p.x, y: p.y, v: N.r }); }
    const v = p.armes[s]; p.armes[s] = N; p.h[s] = mainNeuve(); p.maxRar = Math.max(p.maxRar || 0, N.r); if (v && ici < 0) act({ t: 'jette', a: v.k, n: v.n, r: v.r, w: v.w });
  } else if (e.t === 'forge') { for (const a of p.armes) if (a) a.n += e.v; p.forgeT = p.tps;
  } else if (e.t === 'place') { const g = { pv: p.pv, tombe: p.tombe }; p.neuf(); p.x = e.x; p.y = e.y; p.inv = 1.5; p.pv = e.debut ? 100 : Math.min(100, (g.tombe ? 25 : g.pv) + 25); if (!e.debut) p.fusees = Math.min(4, p.fusees + 1); }
}
