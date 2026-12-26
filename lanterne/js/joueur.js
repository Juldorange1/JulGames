/* Chaque appareil calcule SON joueur : déplacement, esquive, armes et coups reçus.
   Ce qui touche le monde passe par act({t:…}) : fait tout de suite chez l'hôte, envoyé par le réseau sinon. */
'use strict';
const R_J = 15, V_J = 238;
class Joueur {
  constructor(id, nom, coul) { Object.assign(this, { id, nom, coul, x: 0, y: 0, a: 0, vx: 0, vy: 0, pv: 100, pvm: 100, armes: [{ k: 'dagues', n: 1 }, null], sel: 0, fusees: 2, or: 0, serie: 0, tps: 0 }); this.neuf(); }
  neuf() { Object.assign(this, { dashs: 2, dashR: 0, dashT: 0, dashA: 0, inv: 0, cd: 0, ch: 0, chT: 0, garde: false, stock: 0, boost: 0, tombe: false, tTombe: 0, e: false, tp: 0, tpCd: 0, tire: null, vusH: new Map(), kx: 0, ky: 0, soinT: 0, tirAv: false }); }
  get arme() { return this.armes[this.sel] || this.armes[0]; }
  get W() { return ARMES[this.arme.k]; }
}
const multNiv = n => 1 + .15 * (n - 1);

function majJoueur(M, p, I, dt, act) {
  p.inv -= dt; p.cd -= dt; p.boost -= dt; p.tpCd -= dt; p.soinT += dt; p.tps += dt; p.attT = (p.attT || 0) + dt;
  if (p.vusH.size > 60) for (const [k, t] of p.vusH) if (t < p.tps - 4) p.vusH.delete(k);
  if (p.dashs < 2) { p.dashR += dt; if (p.dashR > 1.5) { p.dashR = 0; p.dashs++; } }
  p.e = !!I.e;
  if (p.tombe) { p.tTombe += dt; p.ch = 0; p.garde = false; p.tp = 0; M.L.pousse(p, R_J); return; }
  p.a = I.a; p.vise = I.vise || 200;
  const W = p.W, porte = M.lant && M.lant.p === p.id;
  let v = V_J * (porte ? .93 : 1);
  if (p.ch > 0) v *= W === ARMES.marteau ? .62 : .78; if (p.garde) v *= .58; if (I.tir && p.arme.k === 'flammes') v *= .78; if (p.tp > 0) v *= .3;
  const L = M.L, eau = L.eau[L.id(caseDe(p.x), caseDe(p.y))]; p.eau = !!eau; if (eau) v *= .72;
  p.colle = false; for (const t of M.toiles) if (dist(p.x, p.y, t.x, t.y) < t.r + 4) { v *= .5; p.colle = true; break; }
  let mx = I.dx, my = I.dy; const q = Math.hypot(mx, my); if (q > 1) { mx /= q; my /= q; }
  /* esquive : traverse tout pendant un instant */
  if (I.dash && p.dashs > 0 && p.dashT <= 0) { p.dashs--; p.dashT = .17; p.dashA = q > .1 ? Math.atan2(my, mx) : p.a; p.inv = Math.max(p.inv, .22); p.dashD = p.tps; p.ch = 0; p.tire = null; p.tp = 0; act({ t: 'fx', k: 'dash', x: p.x, y: p.y, a: p.dashA }); }
  if (p.dashT > 0) { p.dashT -= dt; p.x += Math.cos(p.dashA) * 900 * dt; p.y += Math.sin(p.dashA) * 900 * dt; p.vx = Math.cos(p.dashA) * v; p.vy = Math.sin(p.dashA) * v; }
  else if (p.tire) { const T = p.tire, d = dist(p.x, p.y, T.x, T.y); T.t -= dt; if (d < 26 || T.t < 0) { p.vx = T.dx * 420; p.vy = T.dy * 420; p.tire = null; } else { p.x += T.dx * 980 * dt; p.y += T.dy * 980 * dt; } }
  else { const f = 1 - Math.exp(-dt * 16); p.vx += (mx * v - p.vx) * f; p.vy += (my * v - p.vy) * f; p.x += (p.vx + p.kx) * dt; p.y += (p.vy + p.ky) * dt; }
  p.kx *= Math.exp(-dt * 9); p.ky *= Math.exp(-dt * 9);
  if (L.pousse(p, R_J) && p.tire && p.tire.t < .5) p.tire = null;
  /* changer d'arme */
  if (I.change && p.armes[1]) { p.sel ^= 1; p.ch = 0; p.garde = false; p.cd = Math.max(p.cd, .12); act({ t: 'fx', k: 'change', x: p.x, y: p.y }); }
  attaquer(M, p, I, dt, act);
  if (I.fusee && p.fusees > 0) { p.fusees--; act({ t: 'fusee', x: p.x, y: p.y, a: p.a }); }
  if (I.lant) act({ t: 'lant' });
  if (I.ping) act({ t: 'ping', x: p.x, y: p.y });
  /* téléporteur : 1,1 s de préparation, annulée si on est touché */
  if (I.tp && p.tp <= 0) { const b = cibleTp(M, p, I.tpId); if (b && p.tpCd <= 0) { p.tp = 1.1; p.tpB = b.id; act({ t: 'fx', k: 'tpdeb', x: p.x, y: p.y }); } }
  if (p.tp > 0) { p.tp -= dt; if (p.tp <= 0) { const b = M.objets.find(o => o.id === p.tpB); if (b) { act({ t: 'fx', k: 'tp', x: p.x, y: p.y }); const a = p.tps * 7 % TAU; p.x = b.x + Math.cos(a) * 34; p.y = b.y + Math.sin(a) * 34; L.pousse(p, R_J); p.tpCd = 10; p.inv = 1; act({ t: 'fx', k: 'tp', x: p.x, y: p.y }); } } }
  verifDegats(M, p, act);
}
function cibleTp(M, p, id) { const l = M.objets.filter(o => o.k === 'balise' && o.on); if (id) { const b = l.find(o => o.id === id); if (b) return b; } let m = null; for (const b of l) if (dist(b.x, b.y, p.x, p.y) > 200 && (!m || b.on > m.on)) m = b; return m; }

function attaquer(M, p, I, dt, act) {
  const A = p.arme, k = A.k, W = ARMES[k]; if (p.tp > 0) return;
  const tire = (o = {}) => { const b = p.boost > 0 ? 2.2 : 1; if (b > 1 && k !== 'flammes') p.boost = 0; p.attT = 0; act({ t: 'att', k, n: A.n, x: p.x, y: p.y, a: p.a, b, ...o }); };
  if (k === 'bouclier') {
    if (I.tir && p.cd <= 0) { p.garde = true; } else if (p.garde) { p.garde = false; p.cd = W.cd; tire({ s: p.stock }); p.stock = 0; }
    return;
  }
  p.garde = false;
  if (W.charge) {
    if (I.tir && p.cd <= 0) { if (p.ch < 1) { p.ch = Math.min(1, p.ch + dt / W.charge); p.chT = 0; } else p.chT += dt; }
    else if (p.ch > 0) { const c = p.ch, pf = c >= 1 && p.chT < .16; p.ch = 0; p.cd = W.cd; tire({ ch: c, pf }); }
    return;
  }
  if (!I.tir || p.cd > 0) return;
  p.cd = W.cd;
  if (k === 'chaine') { const dx = Math.cos(p.a), dy = Math.sin(p.a), r = M.L.rayon(p.x, p.y, dx, dy, W.portee); let pris = false; for (const m of M.mo) { const l = (m.x - p.x) * dx + (m.y - p.y) * dy; if (l > 0 && l < r.d && Math.abs((m.x - p.x) * dy - (m.y - p.y) * dx) < m.r + 14) pris = true; }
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
  for (const b of M.tirs) if (!b.ami && !p.vusH.has('b' + b.id) && dist(b.x, b.y, p.x, p.y) < b.r + R_J) { const id = 'b' + b.id; if (blesser(M, p, b.dmg, b.x - b.vx * .1, b.y - b.vy * .1, act, id, b)) { p.vusH.set(id, p.tps); } }
  for (const m of M.mo) if (m.fr > 0 && dist(m.x, m.y, p.x, p.y) < m.r + R_J) { const id = 'm' + m.id + ':' + (m.nf || 0); if (!p.vusH.has(id) && blesser(M, p, m.fr, m.x, m.y, act, id)) { p.vusH.set(id, p.tps); act({ t: 'contact', m: m.id }); } }
}
/* renvoie vrai si le danger est réglé (touché, bloqué ou esquivé) */
function blesser(M, p, dmg, x, y, act, id, tir) {
  if (p.tombe) return false;
  if (p.inv > 0) {
    if (p.dashD !== undefined && p.tps - p.dashD < .24 && p.dernParf !== p.dashD) { /* esquive parfaite : l'esquive est rendue et le prochain coup est doublé */
      p.dernParf = p.dashD; p.dashs = Math.min(2, p.dashs + 1); p.boost = 1.6; act({ t: 'parfait', x: p.x, y: p.y }); return true;
    }
    return false;
  }
  if (p.garde && Math.abs(angDiff(p.a, Math.atan2(y - p.y, x - p.x))) < 1.15) { p.stock++; p.inv = .12; if (tir) act({ t: 'renvoi', id: tir.id, a: p.a }); act({ t: 'fx', k: 'bloc', x: p.x + Math.cos(p.a) * 20, y: p.y + Math.sin(p.a) * 20, a: p.a }); return true; }
  dmg = Math.max(1, Math.round(dmg)); p.pv -= dmg; p.inv = .55; p.serie = 0; p.soinT = 0; p.tp = 0; p.degT = p.tps; p.recus = (p.recus || 0) + dmg;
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
  else if (e.t === 'tue') { p.serie++; p.maxSerie = Math.max(p.maxSerie || 0, p.serie); }
  else if (e.t === 'fusee') p.fusees = Math.min(4, p.fusees + e.v);
  else if (e.t === 'prends') {
    let s = p.armes[1] ? p.sel : 1; const ici = p.armes.findIndex(a => a && a.k === e.k); if (ici >= 0) s = ici;
    const v = p.armes[s]; p.armes[s] = { k: e.k, n: e.n }; p.sel = s; p.ch = 0; p.garde = false; if (v && v.k !== e.k) act({ t: 'jette', k: v.k, n: v.n });
  } else if (e.t === 'place') { const g = { pv: p.pv, tombe: p.tombe }; p.neuf(); p.x = e.x; p.y = e.y; p.inv = 1.5; p.pv = e.debut ? 100 : Math.min(100, (g.tombe ? 25 : g.pv) + 25); if (!e.debut) p.fusees = Math.min(4, p.fusees + 1); }
}
