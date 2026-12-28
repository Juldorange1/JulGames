/* Descente avec un traître : un joueur (ou un bot) veut que le groupe n'atteigne pas un certain étage.
   Il pose des pièges au hasard là où il se tient. Chacun commence chaque étage à un endroit différent. Aucun record. */
'use strict';
/* étage que le groupe doit atteindre, secondes entre deux pièges, pièges au plus par étage, écart entre les départs (32 points = 1 mètre) */
const TRAITRE = { but: { tranquille: 12, difficile: 11, cauchemar: 10, enfer: 9 }, rech: 6, deb: 5, max: 14, vol: 22, dmg: 62, arme: 2.4, ecart: 330 };
/* un point est-il sur le passage d'un piège ? */
const surPiege = (q, x, y, m = 120) => { const L = q.l || 0; for (let i = 0; i <= 6; i++) { const u = i / 6 * L, a = q.dx !== undefined ? [q.dx, q.dy] : [Math.cos(q.a || 0), Math.sin(q.a || 0)]; if (dist(q.x + a[0] * u, q.y + a[1] * u, x, y) < m) return true; } return false; };
/* un piège tiré au hasard parmi ceux qui tiennent dans cette case ; rien si la case est réservée */
function piegeIci(M, px, py) {
  const L = M.L, c = borne(caseDe(px), 0, L.n - 1), l = borne(caseDe(py), 0, L.m - 1), x = centre(c), y = centre(l), r = M.hz, P = M.prof, ph = r.n() * 9;
  if (M.objets.some(o => ['porte', 'sceau', 'balise'].includes(o.k) && caseDe(o.x) === c && caseDe(o.y) === l) || M.pieges.some(q => surPiege(q, x, y, 110)) || M.pieges.filter(q => q.tr).length >= TRAITRE.max) return null;
  const o = [0, 1, 2, 3].map(d => L.ouvert(c, l, d)), n = o.filter(Boolean).length, salle = L.dansSalle(2 * c + 1, 2 * l + 1), h = o[0] && o[2] && !o[1] && !o[3], v = o[1] && o[3] && !o[0] && !o[2], droit = !salle && (h || v), K = { piques: 3, vapeur: 3 };
  if (droit) Object.assign(K, { balancier: 3, machoire: 3 }); if (n > 2 && !salle) K.girouette = 3; if (salle) Object.assign(K, { corolle: 3, helice: 3 });
  const k = r.poids(K), dmg = Math.round(M.dg(null, TRAITRE.dmg)), arm = M.T + TRAITRE.arme, l0 = [], aj = q => l0.push({ id: 'u' + M.nid++, k, x, y, ph, dmg, arm, tr: 1, l: 0, ...q });
  if (k === 'piques') aj({ w: 116, per: Math.max(1.9, 2.8 - P * .06) }); else if (k === 'vapeur') aj({ r: 58, per: Math.max(2.1, 3 - P * .06) }); else if (k === 'girouette') aj({ l: CEL / 2 - 3, v: (r.chance(.5) ? 1 : -1) * (1.9 + Math.min(1, P * .07)) });
  else if (k === 'balancier') aj({ dx: h ? 0 : 1, dy: h ? 1 : 0, l: CEL / 2 - 26, r: 25, v: 2.1 + Math.min(1.1, P * .1) }); else if (k === 'machoire') { const per = Math.max(2.3, 3.2 - P * .07); for (const a0 of [1, -1]) aj({ dx: h ? 0 : 1, dy: h ? 1 : 0, a0, per }); }
  else if (k === 'corolle') aj({ l: CEL / 2 + 2, per: Math.max(3.6, 4.6 - P * .1) }); else { const w = (r.chance(.5) ? 1 : -1) * .95; for (let i = 0; i < 3; i++) aj({ l: CEL / 2 + 4, v: w, a0: i * TAU / 3, per: 4.4 }); }
  return l0;
}
/* un piège qu'on vient de poser ne blesse pas tout de suite */
{ const f0 = formePiege; formePiege = (q, T) => { const f = f0(q, T); if (q.arm > T) { f.on = 0; f.pre = Math.max(f.pre || 0, 1 - (q.arm - T) / TRAITRE.arme); } return f; }; }
{ const P = Monde.prototype, pas0 = P.pas, des0 = P.descendre, act0 = P.action, eta0 = P.etage, jo0 = Robot.prototype.jouer; Object.assign(P, {
  trahir(id) { this.tra = id; this.traN = TRAITRE.but[this.diff]; this.traR = TRAITRE.deb; },
  pas(dt) { if (this.tra && this.traR > 0) this.traR -= dt; return pas0.call(this, dt); },
  etage() { this.deps = null; if (this.tra) this.traR = Math.max(this.traR || 0, TRAITRE.deb); return eta0.call(this); },
  descendre(o) { if (this.tra && this.prof + 1 >= this.traN) { this.noter(); this.prof++; return this.fin('but'); } return des0.call(this, o); },
  /* un départ par joueur, loin les uns des autres, des monstres, des pièges et des portes */
  depart(p) {
    if (!this.tra) return this.dep; if (!this.deps) {
      const L = this.L, D = this.Dd, l = []; for (let y = 0; y < L.m; y++) for (let x = 0; x < L.n; x++) if (D[L.id(x, y)] < 9999) l.push({ x: centre(x), y: centre(y), d: D[L.id(x, y)] }); this.hz.melange(l);
      const ok = (q, m) => !this.mo.some(e => dist(e.x, e.y, q.x, q.y) < (MONSTRES[e.k].boss ? 520 : 300) * m) && !this.pieges.some(e => surPiege(e, q.x, q.y, 150)) && !this.objets.some(o => ['porte', 'sceau'].includes(o.k) && dist(o.x, o.y, q.x, q.y) < 320 * m); this.deps = [];
      for (const m of [1, .7, .4, 0]) for (const q of l) if (this.deps.length < this.j.length && this.deps.every(e => dist(e.x, e.y, q.x, q.y) >= TRAITRE.ecart + 90) && (m ? ok(q, m) : true)) this.deps.push(q);
      while (this.deps.length < this.j.length) this.deps.push(this.dep);
    } return this.deps[this.j.indexOf(p)] || this.dep;
  },
  action(p, a) {
    if (a.t !== 'piege') return act0.call(this, p, a); if (p.id !== this.tra || this.traR > 0 || p.tombe) return; const l = piegeIci(this, a.x, a.y); if (!l) { this.tous({ t: 'msg', k: 'piegeNon', p: p.id }); this.traR = .6; return; }
    this.pieges.push(...l); this.traR = TRAITRE.rech; /* chaque piège boit un peu de la lanterne : le groupe le sent */ this.huile = Math.max(0, this.huile - TRAITRE.vol); p.nPi = (p.nPi || 0) + 1; this.tous({ t: 'piegeP', l }); this.fx('faille', l[0].x, l[0].y);
  },
});
  /* un bot traître pose ses pièges quand personne ne regarde, ou quand il a assez attendu */
  Robot.prototype.jouer = function (M, p, dt) { const I = jo0.call(this, M, p, dt); if (M.tra === p.id && !(M.traR > 0) && !p.tombe) { this.tPi = (this.tPi || 0) + dt; const vu = M.j.some(q => q !== p && !q.tombe && dist(q.x, q.y, p.x, p.y) < 460 && M.L.vue(q.x, q.y, p.x, p.y)); if (!vu && this.tPi > 1 || this.tPi > 6) { this.tPi = 0; I.piege = true; } } return I; }; }
