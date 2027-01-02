/* Bots Parfaits : jouer en équipe sans se parler. Chacun refait le même calcul avec ce que toute l'équipe voit déjà (carte, sceaux, joueurs) :
   tous arrivent donc au même partage du travail. Rien de plus que ce qu'un joueur a sous les yeux. */
'use strict';
const PAR_K = { /* cases parcourues par seconde, élans compris ; secondes pour finir un sceau selon sa sorte ; marge pour rentrer bloquer la flamme */ vit: 1.6, sceau: [2.2, 10, 7.5], marge: 1.4 };
{
  const ch0 = Robot.prototype.choisir, L0 = (L, o) => L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1));
  Object.assign(Robot.prototype, {
    choisir(M, p) {
      if (this.parf !== 1 || p.tombe) return ch0.call(this, M, p);
      if (M.course) { if (this.t > 0 && this.but && !(this.but.ob && !M.objets.includes(this.but.ob)) && !(this.but.ami && !this.but.ami.tombe)) return this.but; return this.partage(M, p); }
      if (M.pvp && M.ballon) { const b = this.gardien(M, p); if (b) { this.t = .1; return this.but = b; } }
      return ch0.call(this, M, p);
    },
    /* la petite carte montre qui porte la flamme : il compte le temps qu'il reste avant la pose, et rentre la bloquer tant qu'il en est encore temps */
    gardien(M, p) {
      const B = M.ballon, J = M.jT || M.j, t = B.p && J.find(q => q.id === B.p); if (!t || t.eq === p.eq) return null;
      const mi = M.objets.find(o => o.k === 'but' && o.eq === p.eq); if (!mi) return null; const F = M.fluxDe(mi), L = M.L, c = q => { const d = dist(q.x, q.y, mi.x, mi.y); return Math.max(0, d < PAS * 1.3 ? d - mi.r : F[L0(L, q)] * PAS - mi.r); };
      const tE = c(t) / (V_J * DUEL.porte * (actif(M, t, 'elan') ? 1.33 : 1)), tM = q => c(q) / (V_J * 1.1 * (actif(M, q, 'lent') ? .64 : 1)), A = M.j.filter(q => !q.tombe).sort((a, b) => tM(a) - tM(b)), g = A[0], pose = dist(t.x, t.y, mi.x, mi.y) < mi.r + 10;
      /* le plus rapide à rentrer garde le camp ; les autres vont sur le porteur */ if (g !== p) return pose || tE < 1.5 ? { x: t.x, y: t.y, r: 60, urg: 1 } : null;
      const reste = tE + (pose ? DUEL.pose * M.us * (1 - B.av) : 0); if (pose || reste < tM(p) + PAR_K.marge) return { x: mi.x, y: mi.y, r: mi.r - 22, urg: 1 }; return null;
    },
    /* course : qui fait quel sceau, qui attend déjà à l'escalier, qui cherche ce qui manque. On garde le partage qui fait partir toute l'équipe le plus tôt */
    partage(M, p) {
      this.t = .25; const L = M.L, but = (o, x) => this.but = { x: o.x, y: o.y, ...x }, connu = o => M.vu[L0(L, o)], A = M.j.filter(q => !q.tombe), D = M.fluxDe(p), dd = o => D[L0(L, o)], v = p.pv / p.pvm, S = M.objets.filter(o => o.k === 'sceau' && !o.on), su = S.filter(connu), po = M.objets.find(o => o.k === 'porte' && connu(o)), tot = S.length, meme = o => this.but && dist(this.but.x, this.but.y, o.x, o.y) < 4;
      /* tout est allumé : le premier arrivé fait monter toute l'équipe, même ceux qui sont à terre */ if (!tot && po) return but(po, { r: 40, urg: 1 });
      const ko = M.j.filter(q => q.tombe && dd(q) < 4).sort((a, b) => dd(a) - dd(b))[0]; if (ko && !A.some(q => q !== p && dist(q.x, q.y, ko.x, ko.y) < dist(p.x, p.y, ko.x, ko.y))) return but(ko, { ami: ko });
      if (v < .45) { const c = M.objets.filter(o => o.k === 'coeur' && connu(o) && dd(o) < 5).sort((a, b) => dd(a) - dd(b))[0]; if (c) return but(c, { ob: c }); }
      /* une personne ne fait que ce qu'elle fait déjà : près d'un sceau, il est à elle */ const G = A.map(q => [q, M.fluxDe(q)]), bots = G.filter(([q]) => q.robot), pers = G.filter(([q]) => !q.robot), W = o => PAR_K.sceau[o.ty || 0] * (1 - (o.ty && !o.act ? 0 : o.av || 0)), libres = su.filter(o => !pers.some(([, E]) => E[L0(L, o)] < 1.5)), pris = su.filter(o => !libres.includes(o)).map(W);
      let best = null; const flux = new Map(su.map(o => [o, M.fluxDe(o)])), fP = po && M.fluxDe(po), n = bots.length, essai = (i, l) => {
        if (i < libres.length) { for (let k = 0; k < n; k++) essai(i + 1, [...l, k]); return; }
        let fin = Math.max(0, ...pris), som = 0; const suite = [], dernier = []; for (let k = 0; k < n; k++) { const [q, E] = bots[k], r = libres.filter((_, j) => l[j] === k), s = []; let T = 0, d = o => E[L0(L, o)], ici = q; while (r.length) { r.sort((a, b) => d(a) - (q.butR && dist(q.butR.x, q.butR.y, a.x, a.y) < 4 ? .8 : 0) - d(b) + (q.butR && dist(q.butR.x, q.butR.y, b.x, b.y) < 4 ? .8 : 0)); const o = r.shift(); T += d(o) / PAR_K.vit + W(o); ici = o; s.push(o); const f = flux.get(o); d = z => f[L0(L, z)]; } suite.push(s); if (s.length) { fin = Math.max(fin, T); som += T; } dernier.push([T, ici, E]); }
        /* départ : quand tout est allumé et que quelqu'un est à l'escalier */ let sort = fin; if (fP) sort = Math.min(...dernier.map(([T, o, E]) => Math.max(fin, T + fP[L0(L, o)] / PAR_K.vit))); const note = sort + som * .05; if (!best || note < best.note - .01) best = { note, suite, fin }; };
      essai(0, []); const i = bots.findIndex(([q]) => q === p), moi = best.suite[i] || [], cache = su.length < tot;
      if (moi.length) { const o = moi[0]; if (!o.act) return but(o, { ob: o, r: 40, urg: 1 }); return but(o, { r: [40, 92, 170][o.ty || 0] || 90 }); }
      /* rien à allumer : une belle arme tout près, s'il a le temps */ const arm = M.objets.filter(o => o.k === 'arme' && connu(o) && this.veutArme(M, p, o) && (dd(o) + (fP ? fP[L0(L, o)] : 2)) / PAR_K.vit + 1.1 < (cache ? 6 : best.fin) && !A.some(q => q !== p && q.butR && q.butR.ob === o)).sort((a, b) => dd(a) - dd(b) - (meme(a) ? 1 : 0))[0]; if (arm) return but(arm, { ob: arm, r: 30, urg: 1 });
      /* il manque un sceau ou l'escalier : on explore, chacun de son côté */ const rang = bots.filter((_, k) => !(best.suite[k] || []).length).map(b => b[0]);
      if (cache || !po) { if (!(po && !cache) && !(po && rang.length > 1 && rang.slice().sort((a, b) => fP[L0(L, a)] - fP[L0(L, b)])[0] === p && tot - su.length < 2 && !cache)) { const O = M.objets; M.objets = O.filter(o => !['sceau', 'porte', 'arme', 'balise'].includes(o.k)); try { this.t = 0; const b = ch0.call(this, M, p); this.t = .25; if (b && M.vu[L0(L, b)] === 0) { b.urg = 1; return b; } } finally { M.objets = O; } } }
      /* un seul attend à l'escalier ; les autres aident au sceau le plus long */ if (po && (rang.length < 2 || rang.slice().sort((a, b) => fP[L0(L, a)] - fP[L0(L, b)])[0] === p)) return but(po, { r: 50, urg: dd(po) > 1 ? 1 : 0 }); const a = su.filter(o => o.ty).sort((a, b) => W(b) - W(a))[0]; if (a) return but(a, { r: [40, 92, 170][a.ty] || 90 }); return po ? but(po, { r: 70 }) : ch0.call(this, M, p);
    },
  });
}
