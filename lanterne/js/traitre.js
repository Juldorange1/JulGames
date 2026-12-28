/* Descente avec un traître : un joueur (ou un bot) veut que le groupe n'atteigne pas un certain étage.
   Il pose des pièges au hasard là où il se tient. Chacun commence chaque étage à un endroit différent. Aucun record.
   Les coups de chacun blessent aussi les autres. Un joueur à terre que personne ne relève : tout le groupe perd ; si c'est le traître, le groupe gagne. */
'use strict';
/* étage que le groupe doit atteindre, secondes entre deux pièges, pièges au plus par étage, écart entre les départs (32 points = 1 mètre) */
const TRAITRE = { but: [{ tranquille: 5, difficile: 4, cauchemar: 4, enfer: 3 }, { tranquille: 8, difficile: 7, cauchemar: 6, enfer: 5 }], rech: 4, deb: 2, max: 14, vol: 22, dmg: 78, arme: 2.4, ecart: 330, pv: 2700, part: .3, garde: 6, mefie: .6, audace: .85 };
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
/* un bot ne voit pas venir un piège du traître et ne peut pas l'esquiver : il le découvre en le prenant. Le coup est limité,
   et le bot reste ensuite sur ses gardes : il évite ce piège pour de bon, et tous les autres pendant quelques secondes */
const cleSur = (M, p, q) => p.id + ':' + M.prof + ':' + Math.round(q.x) + ',' + Math.round(q.y);
const surpris = (M, p, q) => !!(q.tr && TRAITRE.part && p.robot && M.tra && p.id !== M.tra && M.T - (p.tSur ?? -99) > TRAITRE.garde && !(M.sur && M.sur.has(cleSur(M, p, q))));
{ const v0 = verifDegats, me0 = Robot.prototype.menaces;
  Robot.prototype.menaces = function (M, p) { const P = M.pieges; if (!M.tra || !P.some(q => surpris(M, p, q))) return me0.call(this, M, p); M.pieges = P.filter(q => !surpris(M, p, q)); try { return me0.call(this, M, p); } finally { M.pieges = P; } };
  verifDegats = (M, p, act) => { if (M.tra && p.robot && !p.tombe) for (const q of M.pieges) { if (!surpris(M, p, q)) continue; const f = formePiege(q, M.T); if (!f.on || !toucheZone(f, p.x, p.y, R_J)) continue; (M.sur = M.sur || new Set()).add(cleSur(M, p, q)); p.tSur = M.T; p.inv = p.dashT = 0; blesser(M, p, Math.min(q.dmg, p.pvm * TRAITRE.part), f.f === 'c' ? f.x : q.x, f.f === 'c' ? f.y : q.y, act, 'p' + q.id); break; } return v0(M, p, act); };
}
/* un piège qu'on vient de poser ne blesse pas tout de suite */
{ const f0 = formePiege; formePiege = (q, T) => { const f = f0(q, T); if (q.arm > T) { f.on = 0; f.pre = Math.max(f.pre || 0, 1 - (q.arm - T) / TRAITRE.arme); } return f; }; }
{ const P = Monde.prototype, pas0 = P.pas, des0 = P.descendre, act0 = P.action, eta0 = P.etage, fra0 = P.frapper, jo0 = Robot.prototype.jouer, ch0 = Robot.prototype.choisir, ci0 = Robot.prototype.cibler, maj = { majTirs: P.majTirs, majDangers: P.majDangers, majFleaux: P.majFleaux, majFils: P.majFils, majZones: P.majZones }; Object.assign(P, {
  trahir(id, loin = 1) { this.tra = id; this.traN = TRAITRE.but[loin ? 1 : 0][this.diff]; this.traR = TRAITRE.deb; },
  pas(dt) {
    if (!this.tra) return pas0.call(this, dt); if (this.traR > 0) this.traR -= dt; pas0.call(this, dt); if (this.fini) return;
    /* ce que chacun a reçu des autres part vers son appareil ; la méfiance des bots retombe avec le temps */
    for (const m of this.dou || []) { const p = this.j.find(q => q.id === m.pid); if (!p || p.tombe) { m.acc = 0; continue; } const v = Math.floor(m.acc * p.pvm / m.pvm); if (v >= 1 && (this.T - (m.tH || 0) > .1 || v > 14)) { m.acc -= v * m.pvm / p.pvm; m.tH = this.T; this.ev(p.id, { t: 'touche', v, x: Math.round(m.hx), y: Math.round(m.hy) }); } }
    for (const k in this.sus || {}) if (this.sus[k] < TRAITRE.mefie) this.sus[k] = Math.max(0, this.sus[k] - dt * .02);
  },
  /* ce bot se méfie-t-il de ce joueur ? Il l'a vu poser un piège, ou a reçu trop de coups de lui */
  mefie(p, q) { return !!this.sus && (this.sus[p.id + '>' + q.id] || 0) >= TRAITRE.mefie; },
  soupcon(p, q, v) { this.sus = this.sus || {}; const k = p.id + '>' + q.id; this.sus[k] = (this.sus[k] || 0) + v; },
  /* une doublure par joueur, présente seulement pendant que les coups des joueurs sont calculés */
  doublures() {
    const D = this.dou = (this.dou || []).filter(m => this.j.some(p => p.id === m.pid)); for (const p of this.j) { let m = D.find(q => q.pid === p.id); if (!m) D.push(m = { id: -1 - this.j.indexOf(p) - 10 * D.length, k: 'rival', pote: 1, dort: 1, pid: p.id, r: R_J, acc: 0, a: 0, s: 'va', t: 0, v: 0, cd: 0, nf: 0, fr: 0 }); Object.assign(m, { x: p.x, y: p.y, a: p.a, vx: 0, vy: 0, eto: 0, gel: 0, brul: 0, peurT: 0, conT: 0, filT: 0, mauT: 0, berT: 0, dort: 1, pvm: TRAITRE.pv * multNiv(this.nivA) * (p.robot ? BOT_PV : 1), nt: p.tombe || actif(this, p, 'phase') ? 1 : 0 }); m.pv = Math.max(.01, p.pv / p.pvm * m.pvm - m.acc); } return D;
  },
  avecAmis(f) { if (!this.tra || this.dedans) return f(); this.dedans = 1; this.mo = this.mo.concat(this.doublures()); try { return f(); } finally { this.dedans = 0; this.mo = this.mo.filter(m => m.k !== 'rival'); } },
  frapper(m, d, p, o) { /* ses propres coups ne le blessent pas, et un ami n'est ni gelé ni poussé */ if (m.k === 'rival' && this.tra) { if (!p || p.id === m.pid) return; fra0.call(this, m, d, p, { ...o, kb: 0, eto: 0 }); if (!m.nt) { const v = this.j.find(q => q.id === m.pid); if (v && v.robot) this.soupcon(v, p, d / m.pvm); } return; } return fra0.call(this, m, d, p, o); },
  /* les tirs et les explosions sont comptés joueur par joueur : ils traversent celui qui les lance */
  parJoueur(k, cle, f) {
    if (!this.tra || this.dedans) return f(); const tout = this[k], fin = []; const l = tout.filter(o => !this.j.some(p => p.id === o[cle] && o.ami)); this[k] = l; f(); fin.push(...this[k]);
    for (const p of this.j) { const s = tout.filter(o => o.ami && o[cle] === p.id); if (!s.length) continue; this[k] = s; this.avecAmis(() => { this.mo = this.mo.filter(m => m.pid !== p.id); f(); }); fin.push(...this[k]); } this[k] = fin;
  },
  majTirs(dt) { this.parJoueur('tirs', 'p', () => maj.majTirs.call(this, dt)); },
  majDangers(dt) { this.parJoueur('dangers', 'pj', () => maj.majDangers.call(this, dt)); },
  majFleaux(dt) { return this.avecAmis(() => maj.majFleaux.call(this, dt)); },
  majFils(dt) { return this.avecAmis(() => maj.majFils.call(this, dt)); },
  majZones(dt) { return this.avecAmis(() => maj.majZones.call(this, dt)); },
  etage() { this.deps = null; this.dou = null; if (this.tra) this.traR = Math.max(this.traR || 0, TRAITRE.deb); return eta0.call(this); },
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
    if (a.t !== 'piege') return this.avecAmis(() => act0.call(this, p, a)); if (p.id !== this.tra || this.traR > 0 || p.tombe) return; const l = piegeIci(this, a.x, a.y); if (!l) { this.tous({ t: 'msg', k: 'piegeNon', p: p.id }); this.traR = .6; return; }
    for (const q of this.j) if (q !== p && q.robot && !q.tombe && dist(q.x, q.y, p.x, p.y) < 430 && this.L.vue(q.x, q.y, p.x, p.y)) this.soupcon(q, p, .3);
    this.pieges.push(...l); this.traR = TRAITRE.rech; /* chaque piège boit un peu de la lanterne : le groupe le sent */ this.huile = Math.max(0, this.huile - TRAITRE.vol); p.nPi = (p.nPi || 0) + 1; this.tous({ t: 'piegeP', l }); this.fx('faille', l[0].x, l[0].y);
  },
});
  /* où poser ? Sur le chemin que les autres vont prendre, là où ils ne sont pas encore, dans un couloir qu'ils ne peuvent pas contourner,
     et surtout entre un joueur à terre et ceux qui courent le relever */
  Robot.prototype.plan = function (M, p) {
    const L = M.L, id = o => L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1)), moi = M.fluxDe(p), V = M.j.filter(q => q !== p && !q.tombe), ko = M.j.find(q => q !== p && q.tombe), note = {}; if (!V.length) return null;
    const S = M.objets.filter(o => o.k === 'sceau' && !o.on), B = S.length ? S : M.ferme ? M.mo.filter(m => MONSTRES[m.k].boss) : M.objets.filter(o => o.k === 'porte'), pris = new Set(); for (const q of M.pieges) pris.add(id({ x: q.x + (q.dx || 0) * (q.l || 0) / 2, y: q.y + (q.dy || 0) * (q.l || 0) / 2 })).add(id(q)); for (const o of M.objets) if (['porte', 'sceau', 'balise'].includes(o.k)) pris.add(id(o));
    for (const q of V) {
      const D = M.fluxDe(q), but = ko ? [ko] : B.length ? B.slice().sort((a, b) => D[id(a)] - D[id(b)]).slice(0, 2) : V.filter(v => v !== q); for (const [k, T] of but.entries()) {
        const F = M.fluxDe(T); let i = id(q); for (let n = 1; n < 14 && F[i] > 0 && F[i] < 9999; n++) { const c = i % L.n, l = Math.floor(i / L.n); let s = -1, o = 0; for (let d = 0; d < 4; d++) if (L.ouvert(c, l, d)) { o++; const e = L.id(c + DIRS[d][0], l + DIRS[d][1]); if (F[e] < F[i]) s = e; } if (n > 2 && !pris.has(i)) note[i] = (note[i] || 0) + (o === 2 ? 2 : o > 3 ? .7 : 1.2) * (n < 9 ? 1 : .6) * (k ? .5 : 1) * (ko ? 2 : 1) * (/* il doit y être avant sa victime */ moi[i] < n - 1 ? 1 : .35); if (s < 0) break; i = s; }
      }
    }
    let b = null, bn = -1e9; for (const k in note) { const i = +k; if (moi[i] > 11) continue; const x = centre(i % L.n), y = centre(Math.floor(i / L.n)), vu = V.some(q => dist(q.x, q.y, x, y) < 430 && L.vue(q.x, q.y, x, y)), n = note[k] - moi[i] * .22 - (vu ? 3 : 0); if (n > bn) { bn = n; b = { x, y, i }; } } return b;
  };
  /* une proie : quelqu'un d'affaibli, sans témoin */
  Robot.prototype.proie = function (M, p) { const V = M.j.filter(q => q !== p && !q.tombe).map(q => [dist(q.x, q.y, p.x, p.y), q]).sort((a, b) => a[0] - b[0]); if (!V.length || p.pv < p.pvm * .35) return null; const [d, q] = V[0]; /* quelqu'un est à terre : il s'en prend à celui qui vient le relever */ if (d < 430 && M.j.some(k => k !== p && k.tombe && dist(k.x, k.y, q.x, q.y) < 500)) return q; return d < 430 && q.pv < q.pvm * (this.aud ? .97 : .6) && !(V[1] && dist(V[1][1].x, V[1][1].y, q.x, q.y) < 620) ? q : null; };
  Object.assign(Robot.prototype, {
    choisir(M, p) {
      if (M.tra !== p.id) { if (this.but && this.but.ami && M.tra && M.mefie(p, this.but.ami)) this.but = null; return ch0.call(this, M, p); }
      /* le traître : dès qu'un piège est prêt, il va le poser au bon endroit ; le reste du temps, il fait semblant */
      if (M.traR < 2.5 && M.pieges.filter(q => q.tr).length < TRAITRE.max) { if ((this.tPl = (this.tPl || 0) - 1) < 0 || !this.pl) { this.tPl = 25; this.pl = this.plan(M, p); } if (this.pl) return this.but = { x: this.pl.x, y: this.pl.y, pi: 1 }; } else this.pl = null;
      /* certains étages, il chasse : un joueur isolé, tant que lui-même est en forme */
      if (this.audE !== M.prof) { this.audE = M.prof; this.aud = M.prof > 1 && this.hz.n() < TRAITRE.audace; }
      { const k = M.j.find(q => q !== p && q.tombe); if (k && p.pv > p.pvm * .35) return this.but = { x: k.x, y: k.y, r: 150 }; }
      if (this.aud && p.pv > p.pvm * .55 && !M.j.some(q => q.tombe)) { const D = M.fluxDe(p), L = M.L, V = M.j.filter(q => q !== p), q = V.map(q => [D[L.id(borne(caseDe(q.x), 0, L.n - 1), borne(caseDe(q.y), 0, L.m - 1))], q]).filter(([, q]) => !V.some(v => v !== q && dist(v.x, v.y, q.x, q.y) < 620)).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < 9) return this.but = { x: q[1].x, y: q[1].y, r: 90 }; }
      return ch0.call(this, M, p);
    },
    cibler(M, p) {
      const b = ci0.call(this, M, p); if (!M.tra || b && this.dm < 170 && b.k !== 'rival') return b; const q = M.tra === p.id ? this.proie(M, p) : M.j.find(q => q !== p && !q.tombe && M.mefie(p, q) && dist(q.x, q.y, p.x, p.y) < 430); if (!q || !M.L.vue(q.x, q.y, p.x, p.y)) return b;
      const m = M.doublures().find(m => m.pid === q.id); if (!m || m.nt) return b; this.cib = m; this.dm = dm(m, p.x, p.y); this.vm = true; return m;
    },
    jouer(M, p, dt) {
      const I = jo0.call(this, M, p, dt); if (!M.tra || p.tombe) return I;
      /* un bot ne tire pas à travers un ami */
      if ((I.tir || I.tir2) && !(this.cib && this.cib.k === 'rival')) { const d = this.cib ? this.dm : 300; for (const q of M.j) if (q !== p && !q.tombe) { const e = dist(q.x, q.y, p.x, p.y), a = Math.abs(angDiff(I.a, Math.atan2(q.y - p.y, q.x - p.x))); if (e < d + 30 && a < Math.max(.12, Math.atan2(R_J + 12, e))) I.tir = I.tir2 = false; } }
      if (M.tra === p.id && !(M.traR > 0) && this.pl) {
        const L = M.L, vu = M.j.some(q => q !== p && !q.tombe && dist(q.x, q.y, p.x, p.y) < 460 && L.vue(q.x, q.y, p.x, p.y)), ici = L.id(borne(caseDe(p.x), 0, L.n - 1), borne(caseDe(p.y), 0, L.m - 1)) === this.pl.i;
        if (ici) { this.tPi = (this.tPi || 0) + dt; if (!vu || this.tPi > 5) { this.tPi = 0; this.pl = null; I.piege = true; } } else this.tPi = 0;
      } return I;
    },
  });
  /* un coup d'un autre joueur : pas d'instant d'invincibilité derrière lequel se cacher */
  { const r0 = recevoirJoueur; recevoirJoueur = (M, p, e, act) => { if (e.t !== 'touche' || M.mode === 'duel') return r0(M, p, e, act); if (p.inv > 0 && e.v < 6) return; const v = p.pv, kx = p.kx, ky = p.ky; blesser(M, p, e.v, e.x, e.y, act, 0); if (p.pv < v) { p.inv = 0; p.kx = kx; p.ky = ky; } }; }
}
