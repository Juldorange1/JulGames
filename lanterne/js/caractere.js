/* Mode traître : chaque bot a son caractère, qu'il soit traître ou non. Il hésite, part seul, surveille, s'énerve, donne un coup de travers.
   Règle : rien de ce qu'on voit ne dépend du rôle. Tous les bots touchent les autres aussi souvent, aussi longtemps et aussi fort, et s'énervent pareil.
   Un bot traître a seulement deux choses en plus : ses pièges et ses embuscades. Les bots ne se disent rien et ne partagent rien.
   Se servir sans besoin et laisser le travail aux autres : tous les bots le font selon leur caractère, le traître et le Chasseur plus souvent. */
'use strict';
/* mef : vitesse à laquelle il soupçonne. col : part de vie perdue à cause de quelqu'un avant de s'énerver contre lui. pause : longueur de ses hésitations. libre : chance de partir seul.
   ryt : secondes entre deux mauvais coups de traître. gout : ses mauvais coups préférés. culot : chance d'agir devant témoin. mal : maladresse. mou : chance de laisser les sceaux et l'escalier aux autres. avide : chance de se servir sans besoin (belle arme, cœur). esq : réaction, attaques ratées, bond */
const PERSOS = {
  fonceur: { nom: 'Fonceur', mef: .9, col: .08, pause: .4, libre: .35, ryt: [9, 17], gout: { piege: 2, embus: 4 }, culot: .45, mal: .35, mou: .1, avide: .3, esq: [.2, .2, .4] },
  prudent: { nom: 'Prudent', mef: 1.2, col: .15, pause: 1.2, libre: .1, ryt: [13, 22], gout: { piege: 5, embus: 1 }, culot: .1, mal: .15, mou: .12, avide: .08, esq: [.18, .1, .5] },
  solitaire: { nom: 'Solitaire', mef: 1, col: .11, pause: .8, libre: .7, ryt: [11, 20], gout: { piege: 4, embus: 3 }, culot: .2, mal: .2, mou: .25, avide: .3, esq: [.2, .14, .4] },
  fidele: { nom: 'Fidèle', mef: .7, col: .17, pause: .8, libre: .04, ryt: [12, 22], gout: { piege: 3, embus: 2 }, culot: .15, mal: .2, mou: .06, avide: .06, esq: [.2, .15, .4] },
  mefiant: { nom: 'Méfiant', mef: 1.6, col: .09, pause: 1, libre: .25, ryt: [12, 20], gout: { piege: 3, embus: 2 }, culot: .12, mal: .15, mou: .25, avide: .15, esq: [.2, .14, .4] },
  distrait: { nom: 'Distrait', mef: .6, col: .14, pause: 1.7, libre: .4, ryt: [10, 20], gout: { piege: 3, embus: 1 }, culot: .35, mal: .5, mou: .3, avide: .25, esq: [.27, .26, .25] },
};
const peDe = p => PERSOS[p.pe] || PERSOS.fidele;
/* le même bot, avec les réflexes de son caractère */
const botTra = p => { const [rt, rate, bond] = peDe(p).esq; return Object.assign(new Robot(TRAITRE.niv), { rt, rate, bond }); };
/* regarde-t-il vers là ? Un bot ne voit que devant lui, une personne voit tout son écran */
const voit = (M, q, x, y) => { const d = dist(q.x, q.y, x, y); return (d < 150 || d < 720 && (!q.robot || Math.abs(angDiff(q.a || 0, Math.atan2(y - q.y, x - q.x))) < 1.3)) && M.L.vue(q.x, q.y, x, y); };
Object.assign(Monde.prototype, {
  caracteres() { const h = new Hasard(String(Math.random())), l = h.melange(Object.keys(PERSOS)); let i = 0; for (const p of this.j) if (p.robot) p.pe = l[i++ % l.length]; },
  soupcon(p, q, v) { this.sus = this.sus || {}; const k = p.id + '>' + q.id; this.sus[k] = (this.sus[k] || 0) + v * peDe(p).mef; },
  /* quelqu'un vient d'être touché par un autre joueur : un bot s'en souvient, plus ou moins selon la mêlée */
  heurt(v, p, f) { v.agr = (v.agr || 0) + f; (p.surH = p.surH || {})[v.id] = (p.surH[v.id] || 0) + f; if (!v.robot) return; const c = v.col = v.col || {}; c[p.id] = (c[p.id] || 0) + f; /* celui qui a commencé la bagarre ne peut pas s'en plaindre, et une même bagarre ne compte que jusqu'à un certain point */ const B = v.bag = v.bag || {}, b = B[p.id] = B[p.id] && this.T - B[p.id].t < 12 ? B[p.id] : { s: 0, moi: ((p.bag || {})[v.id] || { t: -99 }).t > this.T - 12 }; b.t = this.T; if (b.moi) return; const g = Math.min(.26 - b.s, f * (this.mo.some(e => e.k !== 'rival' && !e.dort && dist(e.x, e.y, v.x, v.y) < 260) ? .6 : 1.4)); if (g > 0) { b.s += g; this.soupcon(v, p, g); } },
});
{ const P = Monde.prototype, tr0 = P.trahir, pa0 = P.pas, jo0 = Robot.prototype.jouer, ch0 = Robot.prototype.choisir, ci0 = Robot.prototype.cibler;
  P.trahir = function (...a) { tr0.apply(this, a); this.caracteres(); };
  P.pas = function (dt) { if (this.tra) { const k = Math.exp(-dt / 10); for (const p of this.j) { if (p.agr) p.agr *= k; for (const i in p.col || {}) p.col[i] *= k; } } return pa0.call(this, dt); };
  const melee = (M, q, d = 280) => M.mo.some(m => m.k !== 'rival' && !m.dort && dist(m.x, m.y, q.x, q.y) < d), note = (M, k) => { M.nCo = M.nCo || { piege: 0, perdu: 0, embus: 0, enerve: 0 }; M.nCo[k]++; };
  /* on lui tape dessus : il n'a plus rien à cacher */
  Robot.prototype.brule = (M, p) => (p.agr || 0) > .2;
  /* ce que font tous les bots, traîtres ou pas : se fâcher contre celui qui les touche trop, et donner parfois un coup de travers */
  Robot.prototype.humeur = function (M, p) {
    const C = peDe(p), n = () => this.hz.n(), T = M.T, a = this.act; if (a && (a.k === 'perdu' || a.k === 'enerve')) { if (T > a.fin || a.q.tombe || a.k === 'enerve' && (a.q.pv < a.q.pvm * .35 || p.pv < p.pvm * .2)) { this.act = p.act = null; this.t = 0; } return this.act; }
    if (p.col) for (const q of M.j) if (q !== p && !q.tombe && p.col[q.id] > C.col * 1.5 && T > (this.tEn || 0) && p.pv > p.pvm * .25 && dist(q.x, q.y, p.x, p.y) < 620) { p.col[q.id] *= .3; note(M, 'enerve'); this.tEn = T + 11 + n() * 8; return this.act = p.act = { k: 'enerve', q, fin: T + 2.5 + n() * 3.5 }; }
    if (a) return a; if (this.tPe === undefined) this.tPe = T + 20 + n() * 45; if (T < this.tPe) return null;
    const l = M.j.filter(q => q !== p && !q.tombe && q.pv > q.pvm * .4 && dist(q.x, q.y, p.x, p.y) < 330 && M.L.vue(q.x, q.y, p.x, p.y)); if (!l.length || !melee(M, p) && n() < .6) { this.tPe = T + 2; return null; }
    this.tPe = T + (60 + n() * 80) * (1.4 - C.mal); note(M, 'perdu'); return this.act = p.act = { k: 'perdu', q: this.hz.choix(l), fin: T + .5 + n() * .4 };
  };
  /* le prochain mauvais coup d'un bot traître : un piège ou une embuscade */
  Robot.prototype.coup = function (M, p) {
    const C = peDe(p), n = () => this.hz.n(), T = M.T, br = this.brule(M, p), autres = s => M.j.filter(q => !M.allie(p, q) && !q.tombe && q !== s), delai = () => (C.ryt[0] + n() * (C.ryt[1] - C.ryt[0])) * TRAITRE.rythme[M.diff] * (br ? .6 : 1) * (M.nTra > 1 ? TRAITRE.ryt2 : 1); if (this.tTr === undefined) this.tTr = T + 4 + delai() * .6;
    const a = this.act; if (a) {
      const seule = a.q && !autres(a.q).some(q => dist(q.x, q.y, a.q.x, a.q.y) < 340 || voit(M, q, p.x, p.y)); if (a.k === 'embus' && !seule && !a.vu) a.vu = n() < C.culot || br ? 2 : 1; /* surpris : il s'arrête net et fait l'innocent */
      if (T > a.fin || a.q && a.q.tombe || a.k === 'piege' && a.ok || a.k === 'embus' && (a.vu === 1 || p.pv < p.pvm * .3)) { this.act = p.act = null; this.tTr = T + delai(); this.t = 0; } return this.act;
    }
    if (T < this.tTr || p.pv < p.pvm * .35) return null; const V = autres(), l = {}, D = M.fluxDe(p), id = q => M.L.id(borne(caseDe(q.x), 0, M.L.n - 1), borne(caseDe(q.y), 0, M.L.m - 1));
    if (M.pieges.filter(q => q.tr).length < TRAITRE.max && (this.pl = this.plan(M, p))) l.piege = C.gout.piege;
    const is = V.filter(q => D[id(q)] < 8 && !V.some(o => o !== q && (dist(o.x, o.y, q.x, q.y) < 400 || voit(M, o, q.x, q.y))) && (p.pv / p.pvm > q.pv / q.pvm * .75 || melee(M, q))).sort((x, y) => D[id(x)] - D[id(y)])[0]; if (is) l.embus = C.gout.embus * (is.pv < is.pvm * .65 ? 4 : 1.8);
    if (!Object.keys(l).length) { this.tTr = T + 1; return null; } const k = this.hz.poids(l); note(M, k);
    if (k === 'piege') p.traR = 0; return this.act = p.act = { k, q: k === 'embus' ? is : null, ose: n() < C.culot, fin: T + (k === 'piege' ? 13 : 7 + n() * 4) };
  };
  /* il se sert sans en avoir besoin : une belle arme qu'un autre voulait, ou un cœur. Un traître finit même les cœurs en pleine forme, si personne ne regarde */
  Robot.prototype.sert = function (M, p, t) {
    const T = M.T, n = () => this.hz.n(), v = this.vol; if (v) { if (T > v.fin || !M.objets.includes(v.o) || this.cib && this.dm < 150) { if (v.o.k === 'arme') p.prend = 0; this.vol = null; this.t = 0; } else { this.t = .3; return this.but = { x: v.o.x, y: v.o.y, ob: v.o, r: v.o.k === 'arme' ? 30 : 0 }; } }
    if (T < (this.tVo ??= T + 9 + n() * 12)) return null; this.tVo = T + 9 + n() * 10; if (this.cib || p.pv < p.pvm * .35 || n() > peDe(p).avide + (t ? TRAITRE.vole : 0)) return null; const L = M.L, D = M.fluxDe(p), i = o => L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1)), vu = o => M.j.some(q => q !== p && !q.tombe && voit(M, q, o.x, o.y));
    const veut = q => !q.armes[1] || valArme(q.o) > Math.min(...q.armes.map(valArme)) * 1.05; /* celles de départ restent à leur joueur */
    const l = M.objets.filter(o => M.vu[i(o)] && D[i(o)] < 7 && (o.k === 'arme' ? !o.pour && o.de !== p.id && !p.armes.some(a => a && a.k === o.a) && M.j.some(q => q !== p && !q.tombe && veut({ armes: q.armes, o })) : o.k === 'coeur' && (t && !vu(o) || p.pv < p.pvm * .97))).map(o => [o, (o.k === 'arme' ? (o.r || 0) * 2 + (o.n || 1) * .3 : 3) - D[i(o)] * .4]).sort((a, b) => b[1] - a[1])[0]; if (!l) return null;
    this.vol = { o: l[0], fin: T + 9 }; M.nCo = M.nCo || { piege: 0, perdu: 0, embus: 0, enerve: 0 }; M.nCo[l[0].k === 'arme' ? 'volA' : 'volC'] = (M.nCo[l[0].k === 'arme' ? 'volA' : 'volC'] || 0) + 1; this.t = .3; return this.but = { x: l[0].x, y: l[0].y, ob: l[0], r: l[0].k === 'arme' ? 30 : 0 };
  };
  Robot.prototype.choisir = function (M, p) {
    if (!M.tra || !p.robot) return ch0.call(this, M, p); const C = peDe(p), T = M.T, n = () => this.hz.n(), bas = M.j.some(q => q.tombe && q !== p), t = M.estTra(p);
    /* démasqué : plus de comédie. Il va droit sur le plus proche ou le plus faible, et sème des pièges en chemin */
    if (t && p.dem) { this.act = p.act = this.vol = null; this.feint = false; const D = M.fluxDe(p), i = q => M.L.id(borne(caseDe(q.x), 0, M.L.n - 1), borne(caseDe(q.y), 0, M.L.m - 1)), V = M.j.filter(q => !M.allie(p, q)), k = V.some(q => q.tombe), v = V.filter(q => !q.tombe).sort((a, b) => D[i(a)] + a.pv / a.pvm * 4 - D[i(b)] - b.pv / b.pvm * 4)[0], c = p.pv < p.pvm * .4 && !k && M.objets.filter(o => o.k === 'coeur' && M.vu[i(o)] && D[i(o)] < 8).sort((a, b) => D[i(a)] - D[i(b)])[0]; if (c) return this.but = { x: c.x, y: c.y, ob: c, r: 0 }; if (v && T > (this.tDe || 0) && !(p.traR > 0) && D[i(v)] > 2) { if (!this.pl || (this.tPl = (this.tPl || 0) - 1) < 0) { this.tPl = 25; this.pl = this.plan(M, p); } if (this.pl) return this.but = { x: this.pl.x, y: this.pl.y, pi: 1 }; } else this.pl = null; if (v) return this.but = { x: v.x, y: v.y, r: 90 }; }
    /* de temps en temps, il part voir ailleurs, traître ou pas */
    if (T > (this.tLib ??= T + 10 + n() * 15)) { this.tLib = T + 22 + n() * 18; if (n() < C.libre && !bas) p.libT = T + 8 + n() * 9; }
    /* par moments, il laisse les sceaux et l'escalier aux autres : surtout un traître, et un Chasseur qui a mieux à faire */
    if (T > (this.tMo ??= T + 4 + n() * 6)) { this.tMo = T + 9 + n() * 9; this.mou = M.tEt < 45 * VIT && p.role !== 'fuite' && n() < C.mou + (t ? TRAITRE.mouT : p.role === 'chasse' ? TRAITRE.mouC : 0); } if (M.tEt > 50 * VIT) this.mou = false; /* les Veilleurs approchent : plus personne ne flâne */
    if (bas) { if (this.act) this.act = p.act = null; } else { const a = this.humeur(M, p); if (a && a.k === 'enerve') return this.but = { x: a.q.x, y: a.q.y, r: 110 }; }
    if (t) {
      if (!bas && !(this.act && this.act.k === 'perdu')) { const a = this.coup(M, p); if (a && a.k === 'embus') return this.but = { x: a.q.x, y: a.q.y, r: 90 }; if (a && a.k === 'piege' && this.pl) return this.but = { x: this.pl.x, y: this.pl.y, pi: 1 }; }
      if (!bas && !this.act) { const s = this.sert(M, p, 1); if (s) return s; }
      return ch0.call(this, M, p);
    }
    /* il garde un œil sur celui qu'il trouve louche */
    if (!bas && p.role !== 'fuite') { const s = q => (M.sus || {})[p.id + '>' + q.id] || 0, ch = p.role === 'chasse'; if (this.sv && (T > this.sv.fin || this.sv.q.tombe)) { this.sv = null; this.t = 0; }
      /* le Chasseur ne fait presque que ça : il suit le plus louche, ou passe de l'un à l'autre tant qu'il ne sait rien */
      if (!this.sv && T > (this.tSv ??= T + 5)) { this.tSv = T + (ch ? 13 + n() * 7 : 7 + n() * 6); const l = M.j.filter(q => q !== p && !q.tombe).sort((a, b) => s(b) - s(a)); let q = l[0]; if (ch && q && s(q) < .15) q = l.filter(q => q !== this.svD)[Math.floor(n() * (l.length - (l.includes(this.svD) ? 1 : 0)))] || q; if (q && (ch ? n() < .9 : s(q) > .2 && n() < C.mef * .5)) { this.svD = q; this.sv = { q, r: ch ? 190 + n() * 110 : 230, fin: T + (ch ? 6 + n() * 5 : 3 + n() * 4) }; } }
      if (this.sv && !this.cib && !M.mefie(p, this.sv.q)) return this.but = { x: this.sv.q.x, y: this.sv.q.y, r: this.sv.r }; }
    if (!bas) { const s = this.sert(M, p, 0); if (s) return s; }
    return ch0.call(this, M, p);
  };
  Robot.prototype.cibler = function (M, p) {
    const b = ci0.call(this, M, p), a = M.tra && this.act; if (p.dem && !(b && b.k !== 'rival' && this.dm < 70)) { const v = M.j.filter(q => !q.tombe && !M.allie(p, q) && dist(q.x, q.y, p.x, p.y) < 430 && M.L.vue(q.x, q.y, p.x, p.y)).sort((x, y) => x.pv - y.pv)[0], m = v && M.doublures().find(m => m.pid === v.id); if (m && !m.nt) { this.cib = m; this.dm = dm(m, p.x, p.y); this.vm = true; return m; } } if (!a || !a.q || a.q.tombe || a.k !== 'perdu' && b && b.k !== 'rival' && this.dm < 70 || !M.L.vue(a.q.x, a.q.y, p.x, p.y) || dist(a.q.x, a.q.y, p.x, p.y) > 430) return b;
    const m = M.doublures().find(m => m.pid === a.q.id); if (!m || m.nt) return b; this.cib = m; this.dm = dm(m, p.x, p.y); this.vm = true; return m;
  };
  Robot.prototype.jouer = function (M, p, dt) {
    if (M.tra && p.robot && M.T > (this.tMal || 0)) { this.tMal = M.T + 2.5; this.oubli = this.hz.n() < peDe(p).mal * .1; }
    const I = jo0.call(this, M, p, dt); if (M.tra && this.cib && this.cib.k === 'rival') p.exp9 = M.T; if (!M.tra || !p.robot || p.tombe) return I;
    /* hors du danger, il s'arrête un instant et regarde autour de lui, comme quelqu'un qui cherche son chemin */
    if (this.cib || this.act && this.act.k !== 'piege' || I.dash || M.tEt > 55 * VIT || M.j.some(q => q.tombe) || M.mode === 'veillee') { this.hes = 0; return I; }
    if ((this.tHe = (this.tHe ?? 3) - dt) < 0) { this.tHe = 2.5 + this.hz.n() * 5; this.hes = (.25 + this.hz.n() * .75) * peDe(p).pause; this.aH = I.a + (this.hz.n() - .5) * 3; }
    if (this.hes > 0) { this.hes -= dt; if (!this.menaces(M, p).length) { I.dx = I.dy = 0; I.a += borne(angDiff(I.a, this.aH), -dt * 7, dt * 7); this.I.a = I.a; } } return I;
  };
}
