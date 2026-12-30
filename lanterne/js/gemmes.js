/* Affrontement, objectif « gemmes » : deux sources en font tomber. Chaque gemme portée enlève un cinquième des dégâts ; la sixième gagne la manche.
   On les perd en tombant, et une touche en lâche une devant soi : pour la passer à un allié, ou pour retrouver sa force. */
'use strict';
{ const P = Monde.prototype; Object.assign(P, {
  /* deux sources face à face, aussi loin d'un camp que de l'autre, et à l'écart du centre */
  poserSources(r) {
    const L = this.L, n = L.n, m = L.m, A = this.fluxDe(this.cp[0]), B = this.fluxDe(this.cp[1]), l = []; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const i = L.id(x, y), e = Math.abs(A[i] - B[i]), d = Math.abs(2 * x - n + 1) + Math.abs(2 * y - m + 1); if (A[i] < 9999 && d >= 4 && A[i] > 2 && B[i] > 2) l.push([e + (d < 6 ? 1.5 : 0) + r.n() * .9, x, y]); }
    l.sort((a, b) => a[0] - b[0]); const [, x, y] = l[0] || [0, 0, 0]; for (const [a, b] of [[x, y], [n - 1 - x, m - 1 - y]]) this.objets.push({ id: this.nid++, k: 'source', x: centre(a), y: centre(b), r: DUEL.gem.r, av: .4 });
  },
  /* une gemme tombe ici : elle vole un instant avant de pouvoir être prise. de : celui qui vient de la lâcher */
  tomber(x0, y0, a, d, de) {
    const f = this.L.rayon(x0, y0, Math.cos(a), Math.sin(a), d + 24).d - 24, q = Math.max(0, Math.min(d, f)); this.ajoute({ k: 'gemme', x: x0 + Math.cos(a) * q, y: y0 + Math.sin(a) * q, ox: Math.round(x0), oy: Math.round(y0), pr: this.T + .4, de, prD: this.T + 1.4 });
  },
  jouerGemmes(dt) {
    const G = DUEL.gem, T = this.T, sol = this.objets.filter(o => o.k === 'gemme'), hz = this.hz;
    for (const p of this.j) if (p.tombe && p.gem > 0) { const n = p.gem, a0 = hz.n() * TAU; p.gem = 0; for (let i = 0; i < n; i++) this.tomber(p.x, p.y, a0 + i * TAU / n, 45 + hz.n() * 40); }
    /* les deux sources donnent en même temps : le terrain reste juste */
    const S = this.objets.filter(o => o.k === 'source'), plein = s => sol.filter(o => dist(o.x, o.y, s.x, s.y) < 170).length >= G.pres; for (const s of S) { s.av += dt / (G.t * VIT) * (this.j.length > 4 ? G.t3 : 1) / (objD(this.duT).length > 1 ? G.plus : 1); if (s.av >= 1) { if (plein(s) || sol.length >= G.sol) { s.av = .999; continue; } s.av = .001; this.tomber(s.x, s.y, hz.n() * TAU, 42 + hz.n() * 34); this.fx('gemme', s.x, s.y); } }
    for (const o of sol) {
      if (T < o.pr) continue; let b = null, bd = R_J + GEM_R; for (const p of this.j) if (!p.tombe && !(o.de === p.id && T < o.prD)) { const d = dist(p.x, p.y, o.x, o.y); if (d < bd) { bd = d; b = p; } } if (!b) continue;
      b.gem = (b.gem || 0) + 1; b.gemT = (b.gemT || 0) + 1; this.ote(o, b); if (b.gem >= G.but) { this.gag = b.eq; this.finManche('gemmes', b.id); return; } if (b.gem >= G.but - 2) this.tous({ t: 'msg', k: 'gemP', p: b.id, n: b.gem });
    }
  },
  lacherGemme(p, a) { if (!(p.gem > 0) || p.tombe || this.entr > 0) return; p.gem--; this.tomber(p.x, p.y, a, 84, p.id); },
}); }
/* un bot ne fait que ce qu'un joueur ferait : il voit les gemmes au sol et celles que chacun porte à l'écran */
{ const jo0 = Robot.prototype.jouer, ch0 = Robot.prototype.choisir, ci0 = Robot.prototype.cibler; Object.assign(Robot.prototype, {
  jouer(M, p, dt) {
    const I = jo0.call(this, M, p, dt); if (M.mode !== 'duel' || !(p.gem > 0) || p.tombe) return I; const q = this.donne && M.j.find(q => q.id === this.donne);
    /* il passe ses gemmes à l'allié qui en a le plus, ou les pose derrière lui pour se battre avec toute sa force */
    if (q && !q.tombe && dist(q.x, q.y, p.x, p.y) < 190 && M.L.vue(p.x, p.y, q.x, q.y)) { I.a = p.a = Math.atan2(q.y - p.y, q.x - p.x); I.piege = true; I.tir = I.tir2 = false; }
    else if (this.pose9) { const c = this.cib; if (c && c.k === 'rival') { I.a = p.a = Math.atan2(p.y - c.y, p.x - c.x); I.piege = true; I.tir = I.tir2 = false; } else this.pose9 = 0; } return I;
  },
  cibler(M, p) {
    if (M.mode === 'duel' && p.gem >= 5) { this.cib = null; return null; } const b = ci0.call(this, M, p); if (M.mode !== 'duel' || !M.ob('gemmes') || M.ballon && M.ballon.p === p.id) return b;
    /* celui qui porte beaucoup de gemmes passe avant les autres */ const J = M.jT || M.j, T = M.mo.filter(m => m.k === 'rival' && !m.nt && (J.find(q => q.id === m.pid) || {}).gem >= 3 && dist(m.x, m.y, p.x, p.y) < 430 && !cacheDe(M, p, J.find(q => q.id === m.pid)) && M.L.vue(m.x, m.y, p.x, p.y)).sort((a, b) => J.find(q => q.id === b.pid).gem - J.find(q => q.id === a.pid).gem)[0]; if (T && T !== b) { this.cib = T; this.dm = dm(T, p.x, p.y); this.vm = true; return T; } return b;
  },
  choisir(M, p) {
    if (M.mode !== 'duel' || !M.ob('gemmes') || M.ballon && M.ballon.p === p.id) return ch0.call(this, M, p);
    if (this.t > 0 && this.but && !(this.but.ob && !M.objets.includes(this.but.ob))) return ch0.call(this, M, p);
    /* plusieurs objectifs : il en suit un pour quelques secondes, et change si une gemme de plus gagne ou fait perdre */
    const O = objD(M.duT), J = M.jT || M.j, viv = M.j.filter(q => !q.tombe), g = p.gem || 0, me = Math.max(0, ...J.filter(q => q.eq !== p.eq && !q.tombe).map(q => q.gem || 0)); if (M.T > (this.tFo || 0)) { this.tFo = M.T + 8 + this.hz.n() * 6; this.nFo = (this.nFo ?? viv.indexOf(p) + M.prof) + 1; } const B = M.ballon, por = B && B.p && J.find(q => q.id === B.p);
    if (O.length > 1 && O[this.nFo % O.length] !== 'gemmes' && g < 3 && !(me >= 4 && g < 3) || por && por.eq !== p.eq && B.av > 0) return ch0.call(this, M, p);
    /* soin, ami à relever : les mêmes réflexes que d'habitude */ const s = ch0.call(this, M, p); if (s && (s.ami || s.ob && s.ob.k === 'coeur')) return s; const t = this.t, b = this.choixGem(M, p, J, g); this.t = t > 0 ? t : .3; return this.but = b || s;
  },
  choixGem(M, p, J, g) {
    const L = M.L, D = M.fluxDe(p), dd = o => D[L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1))], but = (o, x) => ({ x: o.x, y: o.y, ...x }), T = M.T, v = p.pv / p.pvm; this.donne = 0;
    const voit = q => !cacheDe(M, p, q) && dist(q.x, q.y, p.x, p.y) < 620 && L.vue(p.x, p.y, q.x, q.y), E = J.filter(q => q.eq !== p.eq && !q.tombe), ri = E.filter(voit).sort((a, b) => dd(a) - dd(b))[0], ch = E.filter(q => q.gem >= DUEL.gem.but - 2).sort((a, b) => b.gem - a.gem)[0];
    const G = M.objets.filter(o => o.k === 'gemme' && !(o.de === p.id && T < o.prD)), F = e => { const X = M.fluxDe(e); return o => X[L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1))]; }, am = M.j.filter(q => q !== p && !q.tombe && (q.gem || 0) > 0).sort((a, b) => b.gem - a.gem)[0], chef = am && (am.gem > g || am.gem === g && M.j.indexOf(am) < M.j.indexOf(p)) ? am : null;
    /* une gemme de plus et l'adversaire gagne : on le rattrape (une flèche au bord de l'écran le montre à tout le monde) */ if (ch && g < 5 && (g < 4 || ch.gem > g)) { if (g >= 2 && ri === ch && dd(ch) < 2) this.pose9 = 1; return but(ch, { urg: 1 }); }
    const o = G.sort((a, b) => dd(a) - dd(b) || dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0], pres = G.filter(q => dd(q) <= 1).length;
    if (chef && chef.gem >= 2) { /* un allié en a plus : on lui donne les siennes, on ramasse ce qui est tout près, et on le protège */ if (g > 0) { this.donne = chef.id; if (!ri) return but(chef, { r: 80 }); } if (ri && dd(ri) < 5) return but(ri); if (o && dd(o) < 2 && !(F(chef)(o) < 2)) return but(o, { ob: o }); return but(chef, { r: 120 }); }
    /* un adversaire tout près, et pas encore de quoi gagner : on pose tout et on se bat */ if (ri && dd(ri) < 2 && g + pres < DUEL.gem.but && g < 4 && v > .35) { if (g >= 2) this.pose9 = 1; if (!(o && dist(o.x, o.y, p.x, p.y) < 90) || g >= 2) return but(ri); }
    if (o && !(ri && F(ri)(o) < dd(o) - 1 && G.length > 1)) return but(o, { ob: o, urg: g >= 3 || dd(o) < 2 ? 1 : 0 });
    /* rien par terre : attendre à la source, loin des adversaires si on porte beaucoup */ const S = M.objets.filter(o => o.k === 'source'), k = q => dd(q) + (ri && g >= 3 ? 6 - F(ri)(q) : 0) + (this.sr === q.id ? -1 : 0); if (ri && g < 3 && dd(ri) < 4) return but(ri); const s = S.sort((a, b) => k(a) - k(b))[0]; if (s) this.sr = s.id; return s ? but(s, { r: 58 }) : null;
  },
}); }
