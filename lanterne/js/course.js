/* Affrontement, objectif « Course » : chaque équipe a sa propre copie des mêmes étages, au même endroit et avec les mêmes monstres.
   La première équipe arrivée à l'étage choisi gagne. Les deux équipes ne se croisent jamais : ce sont donc les règles contre les monstres qui servent. */
'use strict';
const COURSE = { blocs: [[7, 5], [8, 6], [9, 6]], retour: 6, buts: [3, 5, 7], monstres: 1 };
/* « course5 » : le premier à l'étage 5. */
const butCourse = T => { const n = +String(T || '').slice(6); return COURSE.buts.includes(n) ? n : 5; };
Object.defineProperties(Monde.prototype, {
  course: { get() { if (this.duT0 !== this.duT) { this.duT0 = this.duT; this.estC = this.duT ? objD(this.duT)[0] === 'course' : false; } return this.mode === 'duel' && this.estC; } },
  /* vrai quand les joueurs se battent entre eux */
  pvp: { get() { return this.mode === 'duel' && !this.course; } },
});
/* étage d'un point, de 1 à but - 1 */
const etageK = (C, o) => borne(1 + Math.floor((o.x - MUR / 2) / PAS / C.lz), 1, C.but - 1);
{
  const P = Monde.prototype, dg0 = P.dg, mm0 = P.majMonstre, sc0 = P.majSceau, al0 = P.allumer, ph0 = P.photo, pas0 = P.pas, mo0 = P.montrer;
  Object.assign(P, {
    poserEt(o) { const C = this.cou; if (C && o && Number.isFinite(o.x)) { this.etC = etageK(C, o); this.lieu = C.lieux[this.etC - 1]; } },
    dg(m, x) { if (this.cou && m) this.poserEt(m); return dg0.call(this, m, x); },
    majMonstre(m, dt) { const C = this.cou; if (!C) return mm0.call(this, m, dt); this.poserEt(m); if (this.etC !== C.et[this.coteK(m)]) { m.dort = 1; m.cib = null; return; } return this.seulK(m, () => mm0.call(this, m, dt)); },
    /* de l'autre côté d'un mur, il y a l'autre équipe ou l'étage suivant : rien ne les relie */
    seulK(o, f) { const J = this.j, e = this.coteK(o); this.j = J.filter(p => p.eq === e); if (!this.j.length) { this.j = J; return; } try { return f(); } finally { this.j = J; } },
    majSceau(o, k, dt) { const C = this.cou; if (!C) return sc0.call(this, o, k, dt); this.poserEt(o); const e = this.coteK(o), n = this.etC, l = this.mo; if (n !== C.et[e]) return; this.mo = l.filter(m => this.coteK(m) === e && etageK(C, m) === n); try { return this.seulK(o, () => sc0.call(this, o, k, dt)); } finally { this.mo = l; } },
    /* à l'écran : seulement sa propre équipe */ montrer(moi, f) { if (!this.cou || !moi || this.demo) return mo0.call(this, moi, f); const j = this.j; this.j = j.filter(p => p.eq === moi.eq); try { return f(); } finally { this.j = j; } },
    photo() { const q = ph0.call(this); if (this.cou) q.cou = this.cou; return q; },
    /* côté d'une chose : 0 en haut (bleus), 1 en bas (rouges) */
    coteK(o) { return o.y > this.cou.dy + MUR / 2 ? 1 : 0; },
    aEq(e, m) { for (const p of this.j) if (p.eq === e) this.ev(p.id, m); },
    allumer(o) {
      if (!this.cou) return al0.call(this, o); const e = this.coteK(o); this.poserEt(o); o.on = this.T || .1; this.maj(o); this.fx('sceau', o.x, o.y);
      const l = this.objets.filter(q => q.k === 'sceau' && this.coteK(q) === e && etageK(this.cou, q) === this.etC), r = l.filter(q => !q.on).length; this.aEq(e, { t: 'msg', k: r ? 'sceau' : 'ouvert', n: l.length - r, m: l.length });
      if (!r) for (const q of this.objets) if (q.k === 'porte' && this.coteK(q) === e && etageK(this.cou, q) === this.etC) { const i = this.L.id(caseDe(q.x), caseDe(q.y)); this.vu[i] = 1; this.tous({ t: 'vu', l: [i] }); }
    },
    etageCourse() {
      this.prof = 1; this.sc = [0, 0]; this.duN = 1; this.us = 1; this.entr = 0; this.gag = undefined; this.vide(); this.tEt = 0; this.souffle = 0; this.muts = []; this.ballon = null; this.aid = [0, 0]; const r = this.r = new Hasard(this.graine + ':course'), T0 = [0, 1].map(e => this.j.filter(p => p.eq === e).length), nb = Math.max(...T0), but = butCourse(this.duT), [bw, bh] = COURSE.blocs[nb - 1], N = but - 1, li = r.melange(LIEUX_C()).slice(0, N), dy = bh * PAS;
      const L = this.L = new Laby(bw * N, bh * 2), C = this.cou = { lz: bw, bh, dy, lieux: li, but, et: [1, 1], dep: [] }; this.vu = new Uint8Array(L.n * L.m); this.flux = new Map(); this.flV = {}; this.lant = { x: 0, y: 0, g: 0 }; this.huile = 110; this.tLim = 0; this.tVag = 0; this.tErr = 1e9; this.tFeu = 4; this.tGr = GRILLE_T; this.tTr = 1e9; this.sceaux = 0; const me = [];
      for (let k = 0; k < N; k++) {
        const F = LIEUX[li[k]], dx = k * bw * PAS, B = Laby.creer(bw, bh, r, { fissures: F.fissures || 1, eau: F.eau, salles: 2, boucles: .55 }); this.etC = k + 1; this.lieu = li[k];
        /* tout est préparé dans un petit labyrinthe à part, puis recopié deux fois au même endroit de chaque côté */
        const M = Object.create(this); Object.assign(M, { L: B, mo: [], objets: [], pieges: [], flux: new Map(), flV: {}, ferme: false }); const a = r.choix([[0, 0], [bw - 1, 0], [0, bh - 1], [bw - 1, bh - 1]]), D = M.Dd = B.distances([a]); M.dep = { x: centre(a[0]), y: centre(a[1]) }; C.dep.push({ x: M.dep.x + dx, y: M.dep.y });
        const cases = []; for (let l = 0; l < bh; l++) for (let c = 0; c < bw; c++) cases.push({ c, l, d: D[B.id(c, l)], s: B.sorties(c, l), i: B.id(c, l) }); const pris = new Set([B.id(...a)]), prend = (f, note) => { let b = null, bn = -1e9; for (const q of cases) if (!pris.has(q.i) && q.d < 9999 && f(q)) { const v = note(q) + r.n() * 2; if (v > bn) { bn = v; b = q; } } if (b) pris.add(b.i); return b; }, pose = (k, q, x) => { if (q) M.objets.push({ id: M.nid++, k, x: centre(q.c), y: centre(q.l), ...x }); return q; };
        const po = pose('porte', prend(() => 1, q => q.d * 1.5 + (q.s === 1 ? 2 : 0)), { lieu: li[k + 1] || li[k], ouv: 0 }), gr = []; for (let i = 0; i < (k > 2 || nb > 2 ? 3 : 2); i++) { const q = pose('sceau', prend(q => q.d > 2, q => (gr.length ? Math.abs(q.c - gr[0].c) + Math.abs(q.l - gr[0].l) : Math.min(4, Math.abs(q.c - po.c) + Math.abs(q.l - po.l))) * 1.4), { on: 0, ty: k ? r.ent(0, 2) : 0, nd: 4 + k }); if (q) gr.push(q); }
        pose('arme', prend(q => q.d > 1, () => 1), this.tireA(r, this.nivA, 1, 1.6)); if (nb > 1) pose('arme', prend(q => q.d > 1, () => 1), this.tireA(r, this.nivA, 1, 1.6)); pose('coeur', prend(q => q.d > 1, () => 1)); if (nb > 2) pose('coeur', prend(q => q.d > 1, () => 1));
        let b = (4 + k * 1.7) * (1 + .7 * (nb - 1)) * COURSE.monstres; for (const q of gr) { const c = 1.6 + k * .4; M.groupe(q, c, r); b -= c * .6; } const lc = r.melange(cases.filter(q => q.d > 2 && q.d < 9999)); for (let i = 0; b > 0 && i < 40 && lc.length; i++) { const c = Math.min(b + .5, r.entre(1, 2 + k * .5)); M.groupe(lc[i % lc.length], c, r); b -= c; }
        if (this.duP) { M.pieges = creerPieges(M, cases, r, 3 + (nb > 1 ? 1 : 0)); } const mb = creerMeubles(M, r); this.nid = M.nid;
        for (const e of [0, 1]) {
          const Y = e * dy, I = new Map(); for (let j = 0; j <= 2 * bh; j++) for (let i = 0; i <= 2 * bw; i++) { const v = B.get(i, j), x = 2 * k * bw + i, y = 2 * e * bh + j; if (i % (2 * bw) && j % (2 * bh)) L.set(x, y, v); } for (const i in B.eau) L.eau[L.id(i % bw + k * bw, Math.floor(i / bw) + e * bh)] = 1; for (const s of B.salles) L.salles.push({ ...s, c: s.c + k * bw, l: s.l + e * bh });
          for (const o of M.objets) this.objets.push({ ...o, id: this.nid++, x: o.x + dx, y: o.y + Y }); for (const m of M.mo) { const id = this.nid++; I.set(m.id, id); this.mo.push({ ...m, id, x: m.x + dx, y: m.y + Y }); } for (const m of this.mo) if (I.has(m.lien) && [...I.values()].includes(m.id)) m.lien = I.get(m.lien);
          for (const q of M.pieges) this.pieges.push({ ...q, id: `${q.id}-${k}-${e}`, x: q.x + dx, y: q.y + Y }); for (const q of mb) me.push({ ...q, x: q.x + dx, y: q.y + Y });
        }
      }
      L.meubler(me); this.dep = { ...C.dep[0] }; this.etC = 1; this.lieu = li[0]; for (const p of this.j) { p.gem = 0; p.gemL = []; p.hist = []; p.chg = 0; p.relT = 0; } this.tous({ t: 'etage', ...this.photo() }); for (const p of this.j) { p.nt0 = { r: 0, f: 0 }; this.placerK(p, true); }
    },
    departK(p) { const C = this.cou, q = C.dep[C.et[p.eq] - 1]; return { x: q.x, y: q.y + p.eq * C.dy }; },
    placerK(p, debut) { const q = this.departK(p); this.placer(p, q.x, q.y, debut); },
    /* une équipe prend son escalier : tout le monde suit, même ceux qui sont à terre */
    monterK(e, qui) {
      const C = this.cou; C.et[e]++; if (C.et[e] >= C.but) { C.et[e] = C.but; this.gag = e; this.finManche('course', qui); return; }
      const q0 = C.dep[C.et[e] - 1]; for (const p of this.j) if (p.eq === e) { if (p.tombe) this.relever(p, 60); this.placerK(p, false); this.ev(p.id, { t: 'forge', v: 2 }); this.soigne(p, 25); } this.fx('releve', q0.x, q0.y + e * C.dy); this.tous({ t: 'msg', k: 'etK', eq: e, n: C.et[e] });
    },
    pas(dt) {
      if (!this.cou || this.mode !== 'duel') return pas0.call(this, dt); if (this.fini) return; if (this.entr > 0) { this.T += dt; return; } pas0.call(this, dt); if (this.fini) return;
      const C = this.cou; for (const p of this.j) if (p.tombe && p.tTombe > this.attente) { p.retK = (p.retK || 0) + 1; const q = this.departK(p); this.relever(p, 100, { x: q.x - 20, y: q.y - 20 }); } else if (!p.tombe) p.autoT = undefined;
      for (const e of [0, 1]) { const l = this.objets.filter(o => this.coteK(o) === e && etageK(C, o) === C.et[e]), o = l.find(o => o.k === 'porte'); if (!o) continue; const q = this.j.find(p => p.eq === e && !p.tombe && dist(p.x, p.y, o.x, o.y) < 85); if (q && !l.some(o => o.k === 'sceau' && !o.on)) { o.av = (o.av || 0) + dt / .8; if (o.av >= 1) { this.monterK(e, q.id); if (this.fini) return; } } else o.av = 0; }
    },
  });
}
/* un bot ne connaît que son côté et son étage : comme un joueur, il ne sait rien de l'autre équipe */
{
  const jo0 = Robot.prototype.jouer; Robot.prototype.jouer = function (M, p, dt) {
    const C = M.cou; if (!C || !M.course) return jo0.call(this, M, p, dt); const k = C.et[p.eq], ici = o => M.coteK(o) === p.eq && etageK(C, o) === k, G = { j: M.j, mo: M.mo, objets: M.objets, lant: M.lant, tirs: M.tirs, dangers: M.dangers, pieges: M.pieges }; if (this.etK !== k) { this.etK = k; this.but = null; this.t = 0; }
    M.j = G.j.filter(q => q.eq === p.eq); M.lant = { x: p.x, y: p.y, g: 0 }; for (const q of ['mo', 'objets', 'pieges']) M[q] = G[q].filter(ici); try { return jo0.call(this, M, p, dt); } finally { Object.assign(M, G); }
  };
}
