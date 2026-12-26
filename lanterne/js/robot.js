/* Robots : compagnons en solo, et testeurs pour l'équilibrage. Ils ne voient que ce que l'équipe a découvert. */
'use strict';
class Robot {
  constructor(niv = .7) { this.niv = niv; this.I = { dx: 0, dy: 0, a: 0, vise: 200 }; this.t = 0; this.hz = new Hasard(Math.floor(Math.random() * 1e9)); this.vus = new Set(); }
  jouer(M, p, dt) {
    const I = this.I = { dx: 0, dy: 0, a: this.I.a, vise: 200, tir: false, e: false }; if (p.tombe) return I; const L = M.L; this.t -= dt; this.chT = (this.chT || 0) - dt;
    /* ennemi le plus proche qu'on voit */
    let m = null, bd = 460; for (const q of M.mo) { if (q.k === 'mimic' && q.dort) continue; const d = dist(q.x, q.y, p.x, p.y); if (d < bd && q.k !== 'veilleur' && L.vue(p.x, p.y, q.x, q.y)) { bd = d; m = q; } }
    const V = M.mo.find(q => q.k === 'veilleur'), dV = V ? dist(V.x, V.y, p.x, p.y) : 1e9;
    let but = this.choisir(M, p); const porteur = M.lant.p === p.id;
    if (but && dist(but.x, but.y, p.x, p.y) < 46 && but.e) { I.e = M.T % 2 < 1.75; if (but.lant) I.lant = !porteur && M.tEt * 10 % 3 < .3; } else if (but) this.aller(M, p, but, I);
    if (m && !(dV < 420 || M.mode === 'fuite' && bd > 150)) {
      const A = Math.atan2(m.y - p.y, m.x - p.x), W = p.W, loin = ['arc', 'ricochet', 'boomerang', 'bombes', 'foudre'].includes(p.arme.k), po = loin ? 230 : p.arme.k === 'flammes' ? 125 : p.arme.k === 'marteau' ? 80 : (W.portee || 90) * .8;
      I.a = A + (this.hz.n() - .5) * .16 * (1.3 - this.niv); I.vise = bd; const c = m.fr > 0 || m.s === 'prep';
      I.dx = I.dy = 0; const s = p.id.charCodeAt(0) % 2 ? 1 : -1; if (bd > po + m.r || c && 0) { this.aller(M, p, m, I); } else if (bd < po * .55 || (c && this.niv > .4)) { I.dx = -Math.cos(A); I.dy = -Math.sin(A); } else { I.dx = Math.cos(A + 1.57 * s); I.dy = Math.sin(A + 1.57 * s); }
      if (bd < po + m.r + 40 || loin) { if (W.charge) I.tir = !(p.ch >= 1 && this.hz.n() < .3); else if (p.arme.k === 'bouclier') I.tir = p.stock < 1 && c; else I.tir = true; if (p.arme.k === 'bouclier' && !c && p.cd <= 0) I.tir = M.T * 5 % 1 < .5; }
    } else if (but) I.a = Math.atan2(I.dy || Math.sin(I.a), I.dx || Math.cos(I.a));
    if (dV < 330 && V) { const D = Math.atan2(p.y - V.y, p.x - V.x); if (dV < 120 && p.dashs) { I.dash = true; I.dx = Math.cos(D); I.dy = Math.sin(D); } }
    this.esquiver(M, p, I); return I;
  }
  esquiver(M, p, I) {
    const r = R_J + 6; let mal = null; for (const h of M.dangers) if (!h.ami && h.t < .5 && h.t > -h.d && toucheZone(h, p.x, p.y, r)) { mal = h; if (!this.vus.has(h.id)) { this.vus.add(h.id); this.rea = .12 + .3 * (1 - this.niv) * this.hz.n(); } }
    this.rea = (this.rea || 0) - 1 / 60;
    if (mal) { let a; if (mal.f === 'c') a = Math.atan2(p.y - mal.y, p.x - mal.x) + (dist(p.x, p.y, mal.x, mal.y) < 5 ? 1 : 0); else { const s = -(p.x - mal.x) * Math.sin(mal.a) + (p.y - mal.y) * Math.cos(mal.a); a = mal.a + (s >= 0 ? 1.57 : -1.57); } if (this.rea <= 0) { I.dx = Math.cos(a); I.dy = Math.sin(a); if (mal.t < .13 && this.hz.n() < this.niv * .5) I.dash = true; } }
    for (const m of M.mo) if (m.fr > 0 && dist(m.x, m.y, p.x, p.y) < m.r + 60 && this.hz.n() < this.niv * .12) { I.dash = true; const a = Math.atan2(p.y - m.y, p.x - m.x) + 1.2; I.dx = Math.cos(a); I.dy = Math.sin(a); }
    for (const b of M.tirs) if (!b.ami) { const d = dist(b.x, b.y, p.x, p.y); if (d < 150) { const v = Math.hypot(b.vx, b.vy) || 1, u = ((p.x - b.x) * b.vx + (p.y - b.y) * b.vy) / v, c = ((p.x - b.x) * b.vy - (p.y - b.y) * b.vx) / v; if (u > 0 && Math.abs(c) < 28) { const s = c > 0 ? 1 : -1; if (this.hz.n() < this.niv) { I.dx = b.vy / v * s; I.dy = -b.vx / v * s; } if (d < 55 && this.hz.n() < this.niv * .2) I.dash = true; } } }
  }
  /* but : relever, porte ouverte, sceaux connus, objets proches, puis l'inconnu le plus proche */
  choisir(M, p) {
    if (this.t > 0 && this.but && !(this.but.ob && !M.objets.includes(this.but.ob))) return this.but; this.t = .35; const L = M.L, D = M.fluxDe(p), dd = o => D[L.id(Math.min(L.n - 1, caseDe(o.x)), Math.min(L.m - 1, caseDe(o.y)))];
    const connu = o => M.vu[L.id(caseDe(o.x), caseDe(o.y))]; const but = (o, x) => this.but = { x: o.x, y: o.y, ...x };
    for (const q of M.j) if (q.tombe && dd(q) < 14) return but(q, { e: 1 });
    if (M.mode === 'veillee') { let b = null, bn = 5; for (const o of M.objets) if (o.k !== 'arme' && dd(o) < bn && (o.k !== 'coeur' || p.pv < 70)) { bn = dd(o); b = o; } return b ? but(b, { ob: b }) : but({ x: M.lant.x + Math.cos(p.id.charCodeAt(0) * 2) * 110, y: M.lant.y + Math.sin(p.id.charCodeAt(0) * 2) * 110 }); }
    const libre = !M.ferme && !M.objets.some(o => o.k === 'sceau' && !o.on), porteur = M.lant.p === p.id, humPort = M.j.some(q => q.id === M.lant.p);
    if (M.mode === 'pillage' && (p.or > 220 || p.or > 0 && M.T > 270)) return but(M.lant);
    const boss = M.mo.find(q => MONSTRES[q.k].boss); if (boss && dd(boss) < 9999 && M.tEt > 45) return but(boss);
    const portes = M.objets.filter(o => o.k === 'porte' && connu(o)); if (libre && portes.length) { if (porteur) return but(portes.sort((a, b) => dd(a) - dd(b))[0]); if (!humPort) return but(M.lant, { e: 1, lant: 1 }); }
    if (!humPort && M.mode !== 'pillage') return but(M.lant, { e: 1, lant: 1 });
    let b = null, bn = 1e9; const autres = M.j.filter(q => q !== p);
    for (const o of M.objets) { if (!connu(o) || o.k === 'porte' || (o.k === 'balise' && (o.on || dd(o) > 2)) || (o.k === 'sceau' && o.on) || (o.k === 'coeur' && p.pv > 70)) continue; if (o.k === 'arme' && (dd(o) > 4 || p.armes[1] && o.n <= p.arme.n || p.armes.some(a => a && a.k === o.a && a.n >= o.n))) continue; const d = dd(o) - (o.k === 'sceau' ? 4 : 2); if (d < bn) { bn = d; b = o; } }
    if (b) return but(b, { ob: b, e: b.k === 'arme' || b.k === 'sceau' || b.k === 'balise' });
    /* inconnu : chacun préfère l'endroit loin des autres */
    let c = -1; bn = 1e9; for (let i = 0; i < D.length; i++) if (!M.vu[i] && D[i] < 9999) { const x = centre(i % L.n), y = centre(Math.floor(i / L.n)); let v = D[i]; for (const q of autres) v += 5 / (1 + dist(q.x, q.y, x, y) / 300); if (v < bn) { bn = v; c = i; } }
    if (c >= 0) return but({ x: centre(c % L.n), y: centre(Math.floor(c / L.n)) }); if (portes.length) return but(portes[0]); return but(M.lant);
  }
  aller(M, p, o, I) { const f = { x: p.x, y: p.y, a: 0, r: R_J }; M.aller(f, o.x, o.y, 100, .1); const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1; I.dx = dx / d; I.dy = dy / d; }
}
