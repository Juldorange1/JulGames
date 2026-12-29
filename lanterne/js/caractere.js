/* Mode traître : chaque bot a son caractère, qu'il soit traître ou non. Il hésite, part seul, surveille, parle, se trompe.
   Un bot traître fait un mauvais coup à intervalles irréguliers : piège, coup « perdu » en plein combat, embuscade, mensonge. */
'use strict';
/* mef : vitesse à laquelle il soupçonne. pause : longueur de ses hésitations. libre : chance de partir seul. ryt : secondes entre deux mauvais coups.
   gout : ses mauvais coups préférés. culot : chance d'agir devant témoin. mal : chance de tirer sans regarder ses amis. par : bavard ou non. esq : réaction, attaques ratées, bond */
const PERSOS = {
  fonceur: { nom: 'Fonceur', mef: .9, pause: .4, libre: .35, ryt: [9, 17], gout: { piege: 2, perdu: 3, embus: 4 }, culot: .45, mal: .3, par: .7, esq: [.2, .2, .4] },
  prudent: { nom: 'Prudent', mef: 1.2, pause: 1.2, libre: .1, ryt: [13, 22], gout: { piege: 5, perdu: 2, embus: 1 }, culot: .1, mal: .05, par: .5, esq: [.18, .1, .5] },
  solitaire: { nom: 'Solitaire', mef: 1, pause: .8, libre: .7, ryt: [11, 20], gout: { piege: 4, perdu: 1, embus: 3 }, culot: .2, mal: .15, par: .3, esq: [.2, .14, .4] },
  fidele: { nom: 'Fidèle', mef: .7, pause: .8, libre: .04, ryt: [12, 22], gout: { piege: 2, perdu: 4, embus: 2 }, culot: .15, mal: .1, par: .8, esq: [.2, .15, .4] },
  mefiant: { nom: 'Méfiant', mef: 1.6, pause: 1, libre: .25, ryt: [12, 20], gout: { piege: 3, perdu: 3, embus: 2 }, culot: .12, mal: .08, par: .9, esq: [.2, .14, .4] },
  distrait: { nom: 'Distrait', mef: .6, pause: 1.7, libre: .4, ryt: [10, 20], gout: { piege: 3, perdu: 4, embus: 1 }, culot: .35, mal: .45, par: .5, esq: [.27, .26, .25] },
};
const peDe = p => PERSOS[p.pe] || PERSOS.fidele;
const PAROLES = {
  pardon: ['Pardon !', 'Oups !', 'Pas fait exprès !'], aie: ['Eh, doucement !', 'Aïe, c’est moi !', 'Arrête !'], piege: ['Qui a posé ça ?', 'Encore un piège !', 'C’était pas là avant !'],
  accuse: ['C’est {q} !', '{q} est le traître !', 'Attention à {q} !'], doute: ['{q} est louche', 'Je surveille {q}', '{q}, tu fais quoi ?'], nie: ['C’est pas moi !', 'Mais non !', 'Tu te trompes !'],
  viens: ['J’arrive !', 'Tiens bon !', 'Je viens !'], aide: ['À l’aide !', 'Relevez-moi !', 'Par ici, vite !'], seul: ['Je vais voir par là', 'Je passe devant', 'Je reviens'], merci: ['Merci !', 'Ouf, merci !'],
};
/* le même bot, avec les réflexes de son caractère */
const botTra = p => { const [rt, rate, bond] = peDe(p).esq; return Object.assign(new Robot(TRAITRE.niv), { rt, rate, bond }); };
/* regarde-t-il vers là ? Un bot ne voit que devant lui, une personne voit tout son écran */
const voit = (M, q, x, y) => { const d = dist(q.x, q.y, x, y); return (d < 150 || d < 720 && (!q.robot || Math.abs(angDiff(q.a || 0, Math.atan2(y - q.y, x - q.x))) < 1.3)) && M.L.vue(q.x, q.y, x, y); };
Object.assign(Monde.prototype, {
  caracteres() { const h = new Hasard(String(Math.random())), l = h.melange(Object.keys(PERSOS)); let i = 0; for (const p of this.j) if (p.robot) p.pe = l[i++ % l.length]; },
  /* une bulle au-dessus de sa tête : rare, courte, et jamais deux à la fois */
  dire(p, k, q, sur) {
    if (!this.tra || !p.robot || this.T - (p.tDi ?? -99) < 6 || this.T - (this.tDi ?? -99) < 1.6 || !sur && this.hz.n() > peDe(p).par) return false;
    p.tDi = this.tDi = this.T; this.tous({ t: 'bulle', p: p.id, s: this.hz.choix(PAROLES[k]).replace('{q}', q ? q.nom : '') }); return true;
  },
  /* sa parole compte un peu pour les autres bots. Un mensonge seul ne suffit jamais à condamner quelqu'un */
  convaincre(p, q, v, max = 9) { for (const a of this.j) if (a.robot && a !== p && a !== q && !this.estTra(a)) { const c = a.id + '>' + q.id, s = this.sus[c] || 0; if (s < max) this.sus[c] = Math.min(max, s + v * peDe(a).mef); } },
  soupcon(p, q, v) {
    this.sus = this.sus || {}; const k = p.id + '>' + q.id, a = this.sus[k] || 0, b = this.sus[k] = a + v * peDe(p).mef, S = TRAITRE.mefie; if (this.estTra(p)) return;
    if (a < S && b >= S) { this.dire(p, 'accuse', q, 1); this.convaincre(p, q, TRAITRE.parole); if (q.robot && !q.tombe) this.plus.push({ t: 1.8, f: () => this.dire(q, 'nie', null) }); } else if (a < S * .5 && b >= S * .5) this.dire(p, 'doute', q);
  },
  /* un traître accuse quelqu'un d'autre pour détourner l'attention */
  mentir(vic) { const t = this.j.find(p => p.robot && this.estTra(p) && !p.tombe && p !== vic); if (!t || this.hz.n() > .5) return; const q = this.hz.choix(this.j.filter(p => !this.estTra(p) && !p.tombe && p !== vic)); if (q && this.dire(t, 'doute', q)) { this.sus = this.sus || {}; this.convaincre(t, q, .2, TRAITRE.mefie * .8); } },
  /* quelqu'un vient d'être touché par un autre joueur */
  heurt(v, p, f) { v.agr = (v.agr || 0) + f; if (v.agr < .04 || this.T - (v.tAie ?? -99) < 15) return; v.tAie = this.T; if (v.robot && this.dire(v, 'aie')) return; if (p.robot && !(p.act && p.act.k === 'embus')) this.dire(p, 'pardon'); },
});
{ const P = Monde.prototype, tr0 = P.trahir, ac0 = P.action, pa0 = P.pas, jo0 = Robot.prototype.jouer, ch0 = Robot.prototype.choisir, ci0 = Robot.prototype.cibler;
  P.trahir = function (...a) { tr0.apply(this, a); this.caracteres(); };
  P.pas = function (dt) { if (this.tra) for (const p of this.j) if (p.agr) p.agr *= Math.exp(-dt / 8); return pa0.call(this, dt); };
  P.action = function (p, a) { if (this.tra && a.t === 'tombe') { this.dire(p, 'aide', null, 1); this.mentir(p); } return ac0.call(this, p, a); };
  const vifs = (M, sauf) => M.j.filter(q => !M.estTra(q) && !q.tombe && q !== sauf), melee = (M, q, d = 280) => M.mo.some(m => m.k !== 'rival' && !m.dort && dist(m.x, m.y, q.x, q.y) < d);
  /* démasqué : un bot en est sûr, ou une personne lui tape dessus */
  Robot.prototype.brule = (M, p) => M.j.some(q => q.robot && !q.tombe && !M.estTra(q) && M.mefie(q, p)) || (p.agr || 0) > .22;
  /* le prochain mauvais coup d'un bot traître */
  Robot.prototype.coup = function (M, p) {
    const C = peDe(p), n = () => this.hz.n(), T = M.T, br = this.brule(M, p), delai = () => (C.ryt[0] + n() * (C.ryt[1] - C.ryt[0])) * TRAITRE.rythme[M.diff] * (br ? .6 : 1) * (M.nTra > 1 ? TRAITRE.ryt2 : 1); if (this.tTr === undefined) this.tTr = T + 4 + delai() * .6;
    const a = this.act; if (a) {
      const seule = a.q && !vifs(M, a.q).some(q => dist(q.x, q.y, a.q.x, a.q.y) < 340 || voit(M, q, p.x, p.y)); if (a.k === 'embus' && !seule && !a.vu) a.vu = n() < C.culot || br ? 2 : 1; /* surpris : il s'arrête net et fait l'innocent */
      if (T > a.fin || a.q && a.q.tombe || a.k === 'piege' && a.ok || a.k === 'embus' && (a.vu === 1 || p.pv < p.pvm * .3)) { if (a.k === 'perdu') M.dire(p, 'pardon'); this.act = p.act = null; this.tTr = T + delai(); this.t = 0; } return this.act;
    }
    if (T < this.tTr || p.pv < p.pvm * .35) return null; const V = vifs(M), l = {}, D = M.fluxDe(p), id = q => M.L.id(borne(caseDe(q.x), 0, M.L.n - 1), borne(caseDe(q.y), 0, M.L.m - 1));
    if (M.pieges.filter(q => q.tr).length < TRAITRE.max && (this.pl = this.plan(M, p))) l.piege = C.gout.piege;
    const pr = V.filter(q => dist(q.x, q.y, p.x, p.y) < 330 && M.L.vue(q.x, q.y, p.x, p.y) && (melee(M, q) || melee(M, p))).sort((x, y) => x.pv / x.pvm - y.pv / y.pvm)[0]; if (pr) l.perdu = C.gout.perdu * 1.6;
    const is = V.filter(q => D[id(q)] < 8 && !V.some(o => o !== q && (dist(o.x, o.y, q.x, q.y) < 400 || voit(M, o, q.x, q.y))) && (p.pv / p.pvm > q.pv / q.pvm * .75 || melee(M, q))).sort((x, y) => D[id(x)] - D[id(y)])[0]; if (is) l.embus = C.gout.embus * 1.6;
    if (!Object.keys(l).length) { this.tTr = T + 1; return null; } const k = this.hz.poids(l); M.nCo = M.nCo || { piege: 0, perdu: 0, embus: 0 }; M.nCo[k]++;
    if (k === 'piege') p.traR = 0; return this.act = p.act = { k, q: k === 'perdu' ? pr : k === 'embus' ? is : null, ose: n() < C.culot, fin: T + (k === 'piege' ? 13 : k === 'perdu' ? 1.3 + n() * .9 : 7 + n() * 4) };
  };
  Robot.prototype.choisir = function (M, p) {
    if (!M.tra || !p.robot) return ch0.call(this, M, p); const C = peDe(p), T = M.T, n = () => this.hz.n(), bas = M.j.some(q => q.tombe && q !== p), t = M.estTra(p);
    /* de temps en temps, il part voir ailleurs, traître ou pas */
    if (T > (this.tLib ??= T + 10 + n() * 15)) { this.tLib = T + 22 + n() * 18; if (n() < C.libre && !bas) { p.libT = T + 8 + n() * 9; M.dire(p, 'seul'); } }
    if (t) {
      if (!bas) { const a = this.coup(M, p); if (a && a.k === 'embus') return this.but = { x: a.q.x, y: a.q.y, r: 90 }; if (a && a.k === 'piege' && this.pl) return this.but = { x: this.pl.x, y: this.pl.y, pi: 1 };
        /* démasqué et blessé : il fuit ceux qui le poursuivent */
        if (this.brule(M, p) && p.pv < p.pvm * .55) { const V = vifs(M).filter(q => dist(q.x, q.y, p.x, p.y) < 480); if (V.length) { if (T > (this.tFu || 0)) { this.tFu = T + 2; const L = M.L, D = M.fluxDe(p), F = V.map(q => M.fluxDe(q)); let b = -1, bn = -1e9; for (let i = 0; i < D.length; i++) if (D[i] < 9 && D[i] > 1) { const v = Math.min(...F.map(f => f[i])) - D[i] * .7; if (v > bn) { bn = v; b = i; } } this.fu = b < 0 ? null : { x: centre(b % L.n), y: centre(Math.floor(b / L.n)) }; } if (this.fu) return this.but = { ...this.fu }; } } }
      return ch0.call(this, M, p);
    }
    /* il garde un œil sur celui qu'il trouve louche */
    if (!bas && p.role !== 'fuite') { if (this.sv && (T > this.sv.fin || this.sv.q.tombe)) this.sv = null; if (!this.sv && T > (this.tSv ??= T + 5)) { this.tSv = T + 7 + n() * 6; const q = M.j.filter(q => q !== p && !q.tombe).sort((a, b) => ((M.sus || {})[p.id + '>' + b.id] || 0) - ((M.sus || {})[p.id + '>' + a.id] || 0))[0]; if (q && ((M.sus || {})[p.id + '>' + q.id] || 0) > .2 && n() < C.mef * .5) this.sv = { q, fin: T + 3 + n() * 4 }; } if (this.sv && !this.cib && !M.mefie(p, this.sv.q)) return this.but = { x: this.sv.q.x, y: this.sv.q.y, r: 230 }; }
    const b = ch0.call(this, M, p); if (b && b.ami && this.dAmi !== b.ami) M.dire(p, 'viens'); this.dAmi = b && b.ami; return b;
  };
  Robot.prototype.cibler = function (M, p) {
    const b = ci0.call(this, M, p), a = M.tra && this.act; if (!a || !a.q || a.q.tombe || a.k === 'embus' && b && b.k !== 'rival' && this.dm < 70 || !M.L.vue(a.q.x, a.q.y, p.x, p.y) || dist(a.q.x, a.q.y, p.x, p.y) > 430) return b;
    const m = M.doublures().find(m => m.pid === a.q.id); if (!m || m.nt) return b; this.cib = m; this.dm = dm(m, p.x, p.y); this.vm = true; return m;
  };
  Robot.prototype.jouer = function (M, p, dt) {
    if (M.tra && p.robot && M.T > (this.tMal || 0)) { this.tMal = M.T + 2.5; this.oubli = this.hz.n() < peDe(p).mal * .5; }
    const I = jo0.call(this, M, p, dt); if (!M.tra || !p.robot || p.tombe) return I;
    /* hors du danger, il s'arrête un instant et regarde autour de lui, comme quelqu'un qui cherche son chemin */
    if (this.cib || this.act && this.act.k !== 'piege' || I.dash || M.j.some(q => q.tombe) || M.mode === 'veillee') { this.hes = 0; return I; }
    if ((this.tHe = (this.tHe ?? 3) - dt) < 0) { this.tHe = 2.5 + this.hz.n() * 5; this.hes = (.25 + this.hz.n() * .75) * peDe(p).pause; this.aH = I.a + (this.hz.n() - .5) * 3; }
    if (this.hes > 0) { this.hes -= dt; if (!this.menaces(M, p).length) { I.dx = I.dy = 0; I.a += borne(angDiff(I.a, this.aH), -dt * 7, dt * 7); this.I.a = I.a; } } return I;
  };
}
