/* Descente avec un traître : un joueur (ou un bot) veut que le groupe n'atteigne pas un certain étage.
   Il pose des pièges au hasard là où il se tient. Chacun commence chaque étage à un endroit différent. Aucun record.
   Les coups de chacun blessent aussi les autres. Un joueur à terre que personne ne relève : tout le groupe perd ; si c'est le traître, le groupe gagne. */
'use strict';
/* étage que le groupe doit atteindre, pour un bot : secondes entre deux pièges et pièges au plus par étage ; une personne a le même délai, sans limite par étage, écart entre les départs (32 points = 1 mètre) */
const TRAITRE = { but: [{ tranquille: 5, difficile: 4, cauchemar: 4, enfer: 3 }, { tranquille: 8, difficile: 7, cauchemar: 6, enfer: 5 }], /* Veillée : secondes que le groupe doit tenir, coups qu'il faut pour éteindre la grande lanterne, part des coups perdus des bots */ nuit: [{ tranquille: 150, difficile: 120, cauchemar: 90, enfer: 75 }, { tranquille: 240, difficile: 180, cauchemar: 150, enfer: 120 }], lant: 7000, lantT: { tranquille: 1.7, difficile: 1.7, cauchemar: .9, enfer: .35 }, veilT: { tranquille: 2, difficile: 1.7, cauchemar: 1, enfer: .5 }, /* longue nuit, ou deux traîtres : chacun abîme moins la lanterne */ lantL: .58, lant2: .65, veil: { tranquille: 1.9, difficile: 1.55, cauchemar: 1.3, enfer: .8 }, lantB: { tranquille: 1.9, difficile: 1.55, cauchemar: 1.4, enfer: .55 }, rech: 4, deb: 2, max: 14, /* rythme des mauvais coups */ rythme: { tranquille: .8, difficile: .62, cauchemar: .6, enfer: .55 }, ryt2: 1.4, dmg: 78, /* secondes au même étage avant l'arrivée de deux Veilleurs */ minute: 60, /* méfiance à partir de laquelle un bot hésite à relever quelqu'un, et où il refuse à coup sûr */ doute: [.08, .45], arme: 2.4, ecart: 330, pv: 2700, /* part de vie qu'un piège surprise enlève à un bot : posé par un bot, par une personne */ part: { g: .36, t: .16 }, garde: 6, /* chance qu'un bot voie venir un piège posé, et l'esquive comme les autres */ voit: .35, aide: .35, /* chance en plus de laisser les sceaux aux autres (traître, Chasseur), et de se servir sans besoin */ mouT: .22, mouC: .2, vole: .6, sauv: 4.5, duo: 2.7, /* un piège posé par un bot blesse un peu plus */ dmgB: 1.6, mefie: .6, /* part des coups involontaires d'un bot qui ne blessent personne */ retient: .75, /* soupçon qu'il faut, sans avoir vu de piège posé, pour être sûr */ sur: .9, audace: .85, niv: .9, /* secondes par étage où les bots laissent la personne mener ; après, ils avancent d'eux-mêmes */ suivre: 60,
  /* force des coups entre joueurs : la même pour tous les bots, traîtres ou pas ; la même pour toutes les personnes */ perce: { g: { tranquille: [.8, .6], difficile: [.8, .6], cauchemar: [.8, .6], enfer: [.9, .65] }, t: { tranquille: [.7, .55], difficile: [.7, .55], cauchemar: [.8, .6], enfer: [1.3, .8] } }, seul: 200, /* secondes pour relever quelqu'un */ releve: 8, achever: .3,
  /* vie et force des bots : même chiffre pour tous les bots d'une partie, donc rien ne trahit personne */
  bot: [.75, .8],
  /* à cinq avec deux traîtres : mêmes chiffres, réglés à part. moins : joueurs qui ne comptent pas dans le nombre de monstres */
  bot2: [.95, 1], perce2: { g: { tranquille: [.95, .65], difficile: [.95, .65], cauchemar: [.95, .65], enfer: [1, .7] }, t: { tranquille: [1.15, .9], difficile: [1, .8], cauchemar: [1, .8], enfer: [1.8, 1.1] } }, part2: { g: .26, t: .15 }, moins: 1 };
/* g : le traître est un bot. t : c'est une personne. Deux chiffres : étage proche, étage lointain */
/* seul, on joue avec deux bots ; avec des amis, il n'y a pas de bots et il faut être au moins trois */
/* avec deux traîtres, on est toujours cinq : des bots prennent les places libres. À deux personnes, c'est la seule façon de jouer */
const nbTra = (h, n) => h === 2 || n > 1 ? 2 : 1, robotsTra = (h, n) => nbTra(h, n) > 1 ? Math.max(0, 5 - h) : h === 1 ? 2 : 0;
const roleTra = p => p && p.robot ? 'g' : 't';
const botsTra = M => M.nTra > 1 ? TRAITRE.bot2 : TRAITRE.bot, perceTra = (M, p) => (M.mode === 'veillee' ? p.robot ? 1 : TRAITRE.veilT[M.diff] : 1) * (M.mode === 'veillee' && M.traL ? .75 : 1) * (M.nTra > 1 ? TRAITRE.perce2[roleTra(p)][M.diff][M.traL] : TRAITRE.perce[roleTra(p)][M.diff][M.traL]);
const aTerre = q => q.tombe;
/* le traître existe en Descente (atteindre un étage) et en Veillée (tenir un temps) ; chaque mode garde son réglage */
const traDe = (d, m = d.mode) => m === 'descente' ? d.tra || 0 : m === 'veillee' ? d.traV || 0 : 0;
const butTra = (m, diff, loin) => (m === 'veillee' ? TRAITRE.nuit : TRAITRE.but)[loin ? 1 : 0][diff];
/* rôles secrets, un de chaque au plus et jamais deux pour la même personne */
const ROLES = { fuite: { nom: 'Fugitif', c: '#7fd0ff', ico: 'fuite' }, chasse: { nom: 'Chasseur', c: '#ffb457', ico: 'epee' } };
const affaiblirTra = (p, M) => { const [v, f] = botsTra(M); p.s = { ...p.s, fo: p.s.fo * f, pvm: Math.round(p.s.pvm * v) }; p.pvm = p.pv = p.s.pvm; return p; };
/* un point est-il sur le passage d'un piège ? */
const surPiege = (q, x, y, m = 120) => { const L = q.l || 0; for (let i = 0; i <= 6; i++) { const u = i / 6 * L, a = q.dx !== undefined ? [q.dx, q.dy] : [Math.cos(q.a || 0), Math.sin(q.a || 0)]; if (dist(q.x + a[0] * u, q.y + a[1] * u, x, y) < m) return true; } return false; };
/* un piège tiré au hasard parmi ceux qui tiennent dans cette case ; rien si la case est réservée */
function piegeIci(M, px, py, p) {
  const L = M.L, c = borne(caseDe(px), 0, L.n - 1), l = borne(caseDe(py), 0, L.m - 1), x = centre(c), y = centre(l), r = M.hz, P = M.prof, ph = r.n() * 9;
  if (M.objets.some(o => ['porte', 'sceau', 'balise'].includes(o.k) && caseDe(o.x) === c && caseDe(o.y) === l) || M.mode === 'veillee' && caseDe(M.lant.x) === c && caseDe(M.lant.y) === l || M.pieges.some(q => surPiege(q, x, y, 110)) || roleTra(p) === 'g' && M.pieges.filter(q => q.tr).length >= TRAITRE.max) return null;
  const o = [0, 1, 2, 3].map(d => L.ouvert(c, l, d)), n = o.filter(Boolean).length, salle = L.dansSalle(2 * c + 1, 2 * l + 1), h = o[0] && o[2] && !o[1] && !o[3], v = o[1] && o[3] && !o[0] && !o[2], droit = !salle && (h || v), K = { piques: 3, vapeur: 3 };
  if (droit) Object.assign(K, { balancier: 3, machoire: 3 }); if (n > 2 && !salle) K.girouette = 3; if (salle) Object.assign(K, { corolle: 3, helice: 3 });
  const k = r.poids(K), dmg = Math.round(M.dg(null, TRAITRE.dmg) * (roleTra(p) === 'g' ? TRAITRE.dmgB : 1)), arm = M.T + TRAITRE.arme, l0 = [], aj = q => l0.push({ id: 'u' + M.nid++, k, x, y, ph, dmg, arm, tr: 1, par: roleTra(p), de: p.id, l: 0, ...q });
  if (k === 'piques') aj({ w: 116, per: Math.max(1.9, 2.8 - P * .06) }); else if (k === 'vapeur') aj({ r: 58, per: Math.max(2.1, 3 - P * .06) }); else if (k === 'girouette') aj({ l: CEL / 2 - 3, v: (r.chance(.5) ? 1 : -1) * (1.9 + Math.min(1, P * .07)) });
  else if (k === 'balancier') aj({ dx: h ? 0 : 1, dy: h ? 1 : 0, l: CEL / 2 - 26, r: 25, v: 2.1 + Math.min(1.1, P * .1) }); else if (k === 'machoire') { const per = Math.max(2.3, 3.2 - P * .07); for (const a0 of [1, -1]) aj({ dx: h ? 0 : 1, dy: h ? 1 : 0, a0, per }); }
  else if (k === 'corolle') aj({ l: CEL / 2 + 2, per: Math.max(3.6, 4.6 - P * .1) }); else { const w = (r.chance(.5) ? 1 : -1) * .95; for (let i = 0; i < 3; i++) aj({ l: CEL / 2 + 4, v: w, a0: i * TAU / 3, per: 4.4 }); }
  return l0;
}
/* un bot ne voit pas toujours venir un piège du traître (une chance par piège) : sinon, il le découvre en le prenant. Le coup est limité,
   et le bot reste ensuite sur ses gardes : il évite ce piège pour de bon, et tous les autres pendant quelques secondes */
const cleSur = (M, p, q) => p.id + ':' + M.prof + ':' + Math.round(q.x) + ',' + Math.round(q.y);
const prevu = (M, p, q) => { const m = M.prevus = M.prevus || new Map(), k = cleSur(M, p, q); let v = m.get(k); if (v === undefined) m.set(k, v = M.hz.n() < TRAITRE.voit); return v; };
const surpris = (M, p, q) => !!(q.tr && p.robot && M.tra && q.de !== p.id && M.T - (p.tSur ?? -99) > TRAITRE.garde && !(M.sur && M.sur.has(cleSur(M, p, q))) && !prevu(M, p, q));
{ const v0 = verifDegats, me0 = Robot.prototype.menaces;
  Robot.prototype.menaces = function (M, p) { const P = M.pieges; if (!M.tra || !P.some(q => surpris(M, p, q))) return me0.call(this, M, p); M.pieges = P.filter(q => !surpris(M, p, q)); try { return me0.call(this, M, p); } finally { M.pieges = P; } };
  verifDegats = (M, p, act) => { if (M.tra && p.robot && !p.tombe) for (const q of M.pieges) { if (!surpris(M, p, q)) continue; const f = formePiege(q, M.T); if (!f.on || !toucheZone(f, p.x, p.y, R_J)) continue; (M.sur = M.sur || new Set()).add(cleSur(M, p, q)); p.tSur = M.T; /* il cherche qui était là quand ce piège est apparu */ for (const id of q.tem && q.tem[p.id] || []) { const s = M.j.find(a => a.id === id); if (s) M.soupcon(p, s, .3 / q.tem[p.id].length); } p.inv = p.dashT = 0; blesser(M, p, Math.min(q.dmg, p.pvm * (M.nTra > 1 ? TRAITRE.part2 : TRAITRE.part)[q.par || 't']), f.f === 'c' ? f.x : q.x, f.f === 'c' ? f.y : q.y, act, 'p' + q.id); break; } return v0(M, p, act); };
}
/* un piège qu'on vient de poser ne blesse pas tout de suite */
{ const f0 = formePiege; formePiege = (q, T) => { const f = f0(q, T); if (q.arm > T) { f.on = 0; f.pre = Math.max(f.pre || 0, 1 - (q.arm - T) / TRAITRE.arme); } return f; }; }
{ const P = Monde.prototype, pas0 = P.pas, des0 = P.descendre, act0 = P.action, eta0 = P.etage, fra0 = P.frapper, jo0 = Robot.prototype.jouer, ch0 = Robot.prototype.choisir, ci0 = Robot.prototype.cibler, ve0 = Robot.prototype.veutPouvoir, maj = { majTirs: P.majTirs, majDangers: P.majDangers, majFleaux: P.majFleaux, majFils: P.majFils, majZones: P.majZones }; Object.assign(P, {
  trahir(ids, loin = 1) { this.tras = [].concat(ids); this.nTra = this.tras.length; this.tra = this.tras[0]; this.traL = loin ? 1 : 0; this.traN = butTra(this.mode, this.diff, loin); for (const p of this.j) p.traR = TRAITRE.deb; },
  /* un Fugitif et un Chasseur, tirés parmi ceux qui ne sont pas traîtres */ donnerRoles(hz) { this.roles = 1; const l = hz.melange(this.j.filter(p => !this.estTra(p))), k = hz.melange(['fuite', 'chasse']); l.forEach((p, i) => { p.role = k[i]; }); },
  /* quelqu'un part : reste-t-il un traître ? */ partTra(id) { if (!this.tra || !this.tras.includes(id)) return false; if (this.j.some(p => p.id !== id && this.estTra(p))) { this.tras = this.tras.filter(k => k !== id); this.tra = this.tras[0]; return false; } return true; },
  pas(dt) {
    if (!this.tra) return pas0.call(this, dt); /* une personne attend aussi quatre secondes entre deux pièges (buf.piege, connu de son écran) */ for (const p of this.j) if (p.traR > 0) p.traR = p.robot ? p.traR - dt : 0; pas0.call(this, dt); if (this.fini) return; if (this.mode === 'veillee' && this.T / VIT >= this.traN) return this.fin('but');
    /* une minute au même étage : deux Veilleurs, chacun loin des joueurs et loin de l'autre */ if (this.mode === 'descente' && this.tEt >= TRAITRE.minute * VIT) this.veilleurs2();
    /* ce que chacun a reçu des autres part vers son appareil ; la méfiance des bots retombe avec le temps */
    for (const m of this.dou || []) { const p = this.j.find(q => q.id === m.pid); if (!p || p.tombe) { m.acc = 0; continue; } const v = Math.floor(m.acc * p.pvm / m.pvm); if (v >= 1 && (this.T - (m.tH || 0) > .1 || v > 14)) { m.acc -= v * m.pvm / p.pvm; m.tH = this.T; this.ev(p.id, { t: 'touche', v, x: Math.round(m.hx), y: Math.round(m.hy) }); } }
    { const C = this.croise = this.croise || {}; for (const t of this.j) if (!t.tombe) for (const q of this.j) if (q !== t && q.robot && !q.tombe && dist(q.x, q.y, t.x, t.y) < 380 && this.L.vue(q.x, q.y, t.x, t.y)) C[q.id + '>' + t.id] = this.T; }
    for (const k in this.sus || {}) if (this.sus[k] < TRAITRE.mefie && !(this.pre || {})[k]) this.sus[k] = Math.max(0, this.sus[k] - dt * .006); if ((this.tDm = (this.tDm || 0) - dt) < 0) { this.tDm = .5; this.demasquer(); }
  },
  veilleurs2() {
    const V = this.mo.filter(m => m.k === 'veilleur'), viv = this.vivants(), L = this.L; if (V.length > 1 || !viv.length || this.tEt < (this.tV2 || 0)) return; this.tV2 = this.tEt + 6; const F = viv.concat(V).map(q => this.fluxDe(q));
    for (let n = V.length; n < 2; n++) { let b = -1, bd = -1; for (let i = 0; i < L.n * L.m; i++) { const d = Math.min(...F.map(f => f[i])); if (d < 9999 && d > bd) { bd = d; b = i; } } if (b < 0) return; const q = { x: centre(b % L.n), y: centre(Math.floor(b / L.n)) }; this.creer('veilleur', q.x, q.y, { v: 150 + this.pN * 4 }); F.push(this.fluxDe(q)); }
    this.tous({ t: 'msg', k: 'veil2' });
  },
  /* tous les autres ont compris : ce traître n'a plus rien à cacher, pour toute la partie. Un bot l'a compris s'il en est sûr ; une personne, si elle l'a vu poser un piège, a pris trop de coups de lui ou l'a beaucoup frappé */
  demasquer() {
    const sait = (q, p) => q.robot ? this.sur9(q, p) : !!(p.vuP || {})[q.id] || ((p.surH || {})[q.id] || 0) > .55 || ((q.surH || {})[p.id] || 0) > .45;
    for (const p of this.j) if (p.robot && !p.dem && this.estTra(p)) { const l = this.j.filter(q => q !== p && !this.estTra(q)); if (l.length && l.every(q => sait(q, p))) { p.dem = 1; if (this.nCo) this.nCo.dem = (this.nCo.dem || 0) + 1; } }
  },
  /* en est-il sûr ? Il l'a vu poser un piège, ou lui seul est louche et l'est vraiment beaucoup. Un doute ne suffit jamais */
  sur9(p, q) { const S = this.sus || {}, s = S[p.id + '>' + q.id] || 0, ch = p.role === 'chasse'; if ((this.pre || {})[p.id + '>' + q.id]) return s >= (ch ? .3 : TRAITRE.mefie); if (s < TRAITRE.sur * (this.nTra > 1 ? 1.6 : 1)) return false; return this.nTra > 1 || !this.j.some(r => r !== p && r !== q && (S[p.id + '>' + r.id] || 0) > s * .45); },
  /* ce bot se méfie-t-il de ce joueur ? Il l'a vu poser un piège, ou a reçu trop de coups de lui */
  mefie(p, q) { /* le Fugitif a besoin que la partie continue : il ne chasse personne et relève tout le monde */ if (p.role === 'fuite') return false; return this.sur9(p, q); },
  /* faut-il relever celui-là ? Plus un bot l'a vu faire de mauvais coups, plus il risque de le laisser à terre. Décidé une fois par chute, avec la même règle pour tous */
  doute(p, q) { if (!p.robot) return this.mefie(p, q); if (p.role === 'fuite') return false; /* le Chasseur ne condamne que s'il est sûr */ if (p.role === 'chasse') return this.sur9(p, q); const c = q.id + ':' + (q.chutes || 0) + ':' + this.prof; p.dou9 = p.dou9 || {}; if (p.dou9[c] === undefined) { const [a, b] = TRAITRE.doute; const S = this.sus || {}, s = S[p.id + '>' + q.id] || 0, x = this.nTra > 1 ? 0 : Math.max(0, ...this.j.filter(r => r !== p && r !== q).map(r => S[p.id + '>' + r.id] || 0)); /* si un autre est tout aussi louche, il ne sait pas : il relève */ p.dou9[c] = this.hz.n() < (s - x * .7) / b - a ? 1 : 0; if (p.dou9[c] && this.nCo) { const k = this.estTra(q) ? 'refusT' : 'refus'; this.nCo[k] = (this.nCo[k] || 0) + 1; } } return !!p.dou9[c] || this.mefie(p, q); },
  /* qui ce traître croit-il être son complice ? Il ne le sait pas : il le devine, comme les autres */ allie(p, q) { return p === q || this.nTra > 1 && ((this.sus || {})[p.id + '>' + q.id] || 0) >= .5; },
  /* une doublure par joueur, présente seulement pendant que les coups des joueurs sont calculés */
  doublures() {
    const D = this.dou = (this.dou || []).filter(m => this.j.some(p => p.id === m.pid)); for (const p of this.j) { let m = D.find(q => q.pid === p.id); if (!m) D.push(m = { id: -1 - this.j.indexOf(p) - 10 * D.length, k: 'rival', pote: 1, dort: 1, pid: p.id, r: R_J, acc: 0, a: 0, s: 'va', t: 0, v: 0, cd: 0, nf: 0, fr: 0 }); Object.assign(m, { x: p.x, y: p.y, a: p.a, vx: 0, vy: 0, eto: 0, gel: 0, brul: 0, peurT: 0, conT: 0, filT: 0, mauT: 0, berT: 0, dort: 1, pvm: TRAITRE.pv * multNiv(this.nivA) * (p.robot ? botsTra(this)[0] : 1), nt: p.tombe || actif(this, p, 'phase') ? 1 : 0 }); m.pv = Math.max(.01, p.pv / p.pvm * m.pvm - m.acc); }
    /* Veillée : la grande lanterne aussi peut être frappée, par tout le monde */ return this.mode === 'veillee' ? D.concat({ id: -99, k: 'rival', lant: 1, pote: 1, dort: 1, pid: 'lant', r: 26, x: this.lant.x, y: this.lant.y, a: 0, vx: 0, vy: 0, acc: 0, s: 'va', t: 0, v: 0, cd: 0, nf: 0, fr: 0, pv: 1e9, pvm: 1e9 }) : D;
  },
  avecAmis(f) { if (!this.tra || this.dedans) return f(); this.dedans = 1; this.mo = this.mo.concat(this.doublures()); try { return f(); } finally { this.dedans = 0; this.mo = this.mo.filter(m => m.k !== 'rival'); } },
  frapper(m, d, p, o) { /* ses propres coups ne le blessent pas, et un ami n'est ni gelé ni poussé. Un coup fait exactement aussi mal, traître ou pas */ if (m.lant) return p && this.frapLant(d, p); if (m.k !== 'rival' || !this.tra) return fra0.call(this, m, d, p, o); if (!p || p.id === m.pid) return; /* un bot qui se bat contre des monstres retient presque toujours ses coups près d'un ami : même règle pour tous les bots */ if (p.robot && !(this.T - (p.exp9 ?? -9) < 1.5)) { if (this.T > (p.tRet || 0)) { p.tRet = this.T + 3; p.ret = this.hz.n() < TRAITRE.retient; } if (p.ret) return; } d *= perceTra(this, p); /* règles valables pour tous les bots : un coup fait plus mal à qui est seul avec eux, et à qui relève quelqu'un */ if (p.robot) { const v = this.j.find(q => q.id === m.pid); if (v && this.j.some(k => k.tombe && dist(k.x, k.y, v.x, v.y) < REL_R + 10)) d *= TRAITRE.sauv; else if (v && !this.j.some(q => q !== v && q !== p && !q.tombe && dist(q.x, q.y, v.x, v.y) < 420)) d *= TRAITRE.duo; } fra0.call(this, m, d, p, { ...o, kb: 0, eto: 0 }); const v = !m.nt && this.j.find(q => q.id === m.pid); if (v) this.heurt(v, p, d / m.pvm); },
  frapLant(d, p) {
    const t = p.robot || this.estTra(p), v = d / (TRAITRE.lant * multNiv(this.nivA)) * 100 * (p.robot ? TRAITRE.lantB[this.diff] : t ? TRAITRE.lantT[this.diff] : .5) * (t ? (this.traL ? TRAITRE.lantL : 1) * (this.nTra > 1 ? TRAITRE.lant2 : 1) : 1); if (!(v > 0)) return; this.vl = Math.max(0, this.vl - v); this.accL = (this.accL || 0) + v; p.lantN = (p.lantN || 0) + v;
    /* une marque visible toutes les demi-secondes au plus */ if (this.accL >= .5 && this.T - (this.tAcL ?? -9) > .5) { this.fx('mord', this.lant.x, this.lant.y, { v: Math.round(this.accL * 10) / 10 }); this.accL = 0; this.tAcL = this.T; }
    /* les bots qui le voient faire s'en souviennent, moins bien en plein combat */ for (const q of this.j) if (q !== p && q.robot && !q.tombe && dist(q.x, q.y, p.x, p.y) < 520 && this.L.vue(q.x, q.y, p.x, p.y)) this.soupcon(q, p, v * .05 * (this.mo.some(e => e.k !== 'rival' && !e.dort && dist(e.x, e.y, q.x, q.y) < 260) ? .3 : 1));
  },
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
  etage() { this.deps = null; this.tV2 = 0; this.dou = null; if (this.tra) for (const p of this.j) p.traR = Math.max(p.traR || 0, TRAITRE.deb); return eta0.call(this); },
  descendre(o) { if (this.tra && this.prof + 1 >= this.traN) { this.noter(); this.prof++; return this.fin('but'); } return des0.call(this, o); },
  /* au tout début, une arme commune devant chacun, là où il commence */
  armesTra(r) { const L = this.L, l = r.melange(LISTE_ARMES.slice()); this.j.forEach((p, i) => { const q = this.depart(p), P = []; for (const R of [112, 74, 52]) DIRS.forEach((d, k) => { if (L.ouvert(caseDe(q.x), caseDe(q.y), k) || R < 60) P.push([q.x + d[0] * R, q.y + d[1] * R]); }); const v = P.find(([x, y]) => L.vue(q.x, q.y, x, y) && !this.pieges.some(e => surPiege(e, x, y, 80)) && !this.objets.some(o => dist(o.x, o.y, x, y) < 60)) || P[0]; this.objets.push({ id: this.nid++, k: 'arme', a: l[i], n: 1, r: 0, w: [], x: v[0], y: v[1], pour: p.id }); }); },
  /* un départ par joueur, loin les uns des autres, des monstres, des pièges et des portes */
  depart(p) {
    if (!this.tra || this.mode === 'veillee') return this.dep; if (!this.deps) {
      const L = this.L, D = this.Dd, l = []; for (let y = 0; y < L.m; y++) for (let x = 0; x < L.n; x++) if (D[L.id(x, y)] < 9999) l.push({ x: centre(x), y: centre(y), d: D[L.id(x, y)] }); this.hz.melange(l);
      const ok = (q, m) => !this.mo.some(e => dist(e.x, e.y, q.x, q.y) < (MONSTRES[e.k].boss ? 520 : 300) * m) && !this.pieges.some(e => surPiege(e, q.x, q.y, 150)) && !this.objets.some(o => ['porte', 'sceau'].includes(o.k) && dist(o.x, o.y, q.x, q.y) < 320 * m); this.deps = [];
      for (const m of [1, .7, .4, 0]) for (const q of l) if (this.deps.length < this.j.length && this.deps.every(e => dist(e.x, e.y, q.x, q.y) >= TRAITRE.ecart + 90) && (m ? ok(q, m) : true)) this.deps.push(q);
      while (this.deps.length < this.j.length) this.deps.push(this.dep);
    } return this.deps[this.j.indexOf(p)] || this.dep;
  },
  action(p, a) {
    if (a.t !== 'piege') return this.avecAmis(() => act0.call(this, p, a)); if (!this.estTra(p) || (p.robot ? p.traR > 0 : actif(this, p, 'piege')) || p.tombe) return; const l = piegeIci(this, a.x, a.y, p); if (!l) { this.tous({ t: 'msg', k: 'piegeNon', p: p.id }); if (p.robot) p.traR = .6; return; }
    for (const q of this.j) if (q !== p && q.robot && !q.tombe && dist(q.x, q.y, p.x, p.y) < 430 && voit(this, q, p.x, p.y)) { this.soupcon(q, p, .4); (this.pre = this.pre || {})[q.id + '>' + p.id] = 1; } else if (q !== p && !q.robot && !q.tombe && dist(q.x, q.y, p.x, p.y) < 460 && this.L.vue(q.x, q.y, p.x, p.y)) (p.vuP = p.vuP || {})[q.id] = 1;
    /* ceux qui l'ont croisé près d'ici il y a peu s'en souviendront */ { const tem = {}; for (const q of this.j) if (q.robot && q !== p) { const v = this.j.filter(t => t !== q && this.T - ((this.croise || {})[q.id + '>' + t.id] ?? -99) < 5 && dist(t.x, t.y, a.x, a.y) < 520).map(t => t.id); if (v.length) tem[q.id] = v; } for (const o of l) o.tem = tem; }
    this.pieges.push(...l); if (p.robot) p.traR = TRAITRE.rech; else this.buffer(p, 'piege', TRAITRE.rech * VIT); p.nPi = (p.nPi || 0) + 1; this.tous({ t: 'piegeP', l: l.map(({ tem, par, de, ...o }) => o) }); this.fx('faille', l[0].x, l[0].y);
  },
});
  /* où poser ? Sur le chemin que les autres vont prendre, là où ils ne sont pas encore, dans un couloir qu'ils ne peuvent pas contourner,
     et surtout entre un joueur à terre et ceux qui courent le relever */
  Robot.prototype.plan = function (M, p) {
    const L = M.L, id = o => L.id(borne(caseDe(o.x), 0, L.n - 1), borne(caseDe(o.y), 0, L.m - 1)), moi = M.fluxDe(p), V = M.j.filter(q => !M.allie(p, q) && !q.tombe), ko = M.j.find(q => !M.allie(p, q) && q.tombe), note = {}; if (!V.length) return null;
    /* Veillée : dans les passages autour de la grande lanterne, là où personne ne regarde */ if (M.mode === 'veillee') { const F = M.fluxDe(M.lant), l = []; for (let i = 0; i < L.n * L.m; i++) if (F[i] > 0 && F[i] < 5) { const x = centre(i % L.n), y = centre(Math.floor(i / L.n)); if (!M.pieges.some(q => surPiege(q, x, y, 110)) && !V.some(q => dist(q.x, q.y, x, y) < 380 && L.vue(q.x, q.y, x, y))) l.push([F[i] + moi[i] * .5 + M.hz.n() * 2, { x, y, i }]); } l.sort((a, b) => a[0] - b[0]); return l.length ? l[0][1] : null; }
    const S = M.objets.filter(o => o.k === 'sceau' && !o.on), B = S.length ? S : M.ferme ? M.mo.filter(m => MONSTRES[m.k].boss) : M.objets.filter(o => o.k === 'porte'), pris = new Set(); for (const q of M.pieges) pris.add(id({ x: q.x + (q.dx || 0) * (q.l || 0) / 2, y: q.y + (q.dy || 0) * (q.l || 0) / 2 })).add(id(q)); for (const o of M.objets) if (['porte', 'sceau', 'balise'].includes(o.k)) pris.add(id(o));
    for (const q of V) {
      const D = M.fluxDe(q), but = ko ? [ko] : B.length ? B.slice().sort((a, b) => D[id(a)] - D[id(b)]).slice(0, 2) : V.filter(v => v !== q); for (const [k, T] of but.entries()) {
        const F = M.fluxDe(T); let i = id(q); for (let n = 1; n < 14 && F[i] > 0 && F[i] < 9999; n++) { const c = i % L.n, l = Math.floor(i / L.n); let s = -1, o = 0; for (let d = 0; d < 4; d++) if (L.ouvert(c, l, d)) { o++; const e = L.id(c + DIRS[d][0], l + DIRS[d][1]); if (F[e] < F[i]) s = e; } if (n > 2 && !pris.has(i)) note[i] = (note[i] || 0) + (o === 2 ? 2 : o > 3 ? .7 : 1.2) * (n < 9 ? 1 : .6) * (k ? .5 : 1) * (ko ? 2 : 1) * (/* il doit y être avant sa victime */ moi[i] < n - 1 ? 1 : .35); if (s < 0) break; i = s; }
      }
    }
    let b = null, bn = -1e9; for (const k in note) { const i = +k; if (moi[i] > 11) continue; const x = centre(i % L.n), y = centre(Math.floor(i / L.n)), vu = V.some(q => dist(q.x, q.y, x, y) < 430 && L.vue(q.x, q.y, x, y)), n = note[k] - moi[i] * .22 - (vu ? 3 : 0); if (n > bn) { bn = n; b = { x, y, i }; } } return b;
  };
  /* une proie : quelqu'un d'affaibli, sans témoin */
  Robot.prototype.proie = function (M, p) { /* jamais son complice */ const bas = k => k.tombe && !M.allie(p, k), V = M.j.filter(q => !M.allie(p, q) && !q.tombe).map(q => [dist(q.x, q.y, p.x, p.y), q]).sort((a, b) => a[0] - b[0]); if (!V.length || p.pv < p.pvm * .35 && !(p.robot && M.j.some(bas))) return null; const [d, q] = V[0], occupe = M.mo.some(m => !m.dort && m.k !== 'rival' && dist(m.x, m.y, q.x, q.y) < 240); /* il n'attaque que s'il est sûr de gagner : l'autre est plus mal en point, ou déjà occupé */ if (p.pv / p.pvm < q.pv / q.pvm * .8 && !occupe && !M.j.some(bas)) return null; /* quelqu'un est à terre : il s'en prend à celui qui vient le relever */ if (d < 430 && M.j.some(k => bas(k) && dist(k.x, k.y, q.x, q.y) < 500)) return q; /* un bot traître ne se dévoile que pour achever quelqu'un de très affaibli et seul */ if (p.robot) return d < 300 && q.pv < q.pvm * TRAITRE.achever && !M.j.some(v => !M.allie(p, v) && v !== q && !v.tombe && (dist(v.x, v.y, q.x, q.y) < 420 || M.L.vue(v.x, v.y, p.x, p.y))) ? q : null; return d < 430 && (this.aud || q.pv < q.pvm * .6) && !(V[1] && dist(V[1][1].x, V[1][1].y, q.x, q.y) < TRAITRE.seul) ? q : null; };
  /* quelqu'un le voit-il, ou est-il assez près pour le surprendre ? */
  Robot.prototype.temoin = (M, p) => M.j.some(q => { if (M.allie(p, q) || q.tombe) return false; return dist(q.x, q.y, p.x, p.y) < 200 || voit(M, q, p.x, p.y); });
  Object.assign(Robot.prototype, {
    /* il garde ses soins pour lui, et jamais quand quelqu'un est à terre */
    veutPouvoir(M, p, m) { if (M.estTra(p) && p.robot && !this.feint && sortDe(p)[3] === 's') return p.pv < p.pvm * .45 && !M.j.some(q => aTerre(q) && !M.allie(p, q)); return ve0.call(this, M, p, m); },
    choisir(M, p) {
      if (!M.estTra(p)) { if (this.but && this.but.ami && M.tra && M.doute(p, this.but.ami)) this.but = null; if (M.tra && !M.j.some(q => aTerre(q) && q !== p && !M.doute(p, q))) { /* le traître est démasqué : à deux au moins, on va le mettre à terre, puis on reste près de lui */
        const q = M.j.find(q => q !== p && !q.tombe && M.mefie(p, q)), D = q && M.fluxDe(p), L = M.L, d = q ? D[L.id(borne(caseDe(q.x), 0, L.n - 1), borne(caseDe(q.y), 0, L.m - 1))] : 99; if (q && !q.tombe && d < 8 && p.pv > p.pvm * .5 && (q.pv < q.pvm * .5 || p.role === 'chasse' && p.pv / p.pvm > q.pv / q.pvm - .2 || M.j.some(a => a !== p && a !== q && !a.tombe && dist(a.x, a.y, p.x, p.y) < 520))) return this.but = { x: q.x, y: q.y, r: 110 }; } return ch0.call(this, M, p); }
      /* un bot traître se cache : tant que quelqu'un peut le voir, il se conduit exactement comme les autres */ const cache = p.robot; const bas = q => q.tombe && !M.allie(p, q); { /* quelqu'un tombe : s'il reste au moins deux sauveteurs, il lui arrive d'aider pour de vrai, par prudence */ const k = M.j.find(bas); if (!k) this.koV = null; else if (this.koV !== k) { this.koV = k; this.aideV = cache && !p.dem && M.j.filter(q => !q.tombe && !M.allie(p, q)).length > 1 && this.hz.n() < TRAITRE.aide; } } this.feint = cache && !p.dem && (M.j.some(bas) ? !!this.aideV : this.temoin(M, p));
      /* son complice est à terre et personne du groupe ne l'est : il va le relever */ { const c = !M.j.some(bas) && M.j.find(q => q !== p && aTerre(q) && M.allie(p, q)); if (c && p.pv > p.pvm * .3) return this.but = { x: c.x, y: c.y, ami: c }; }
      /* Veillée : par petits coups, il frappe la lanterne quand ceux qui le voient sont occupés à se battre */ if (M.mode === 'veillee' && !M.j.some(bas)) { if (this.tLa === undefined) this.tLa = M.T + 6 + this.hz.n() * 6; const libre = M.j.every(q => M.allie(p, q) || q.tombe || dist(q.x, q.y, p.x, p.y) > 700 || !M.L.vue(q.x, q.y, p.x, p.y) || M.mo.some(m => m.k !== 'rival' && !m.dort && dist(m.x, m.y, q.x, q.y) < 300)); if (M.T > this.tLa && libre) { this.finLa = M.T + 1.5 + this.hz.n() * 1.5; this.tLa = this.finLa + 2.5 + this.hz.n() * 3; } if (M.T < (this.finLa || 0)) { if (libre) return this.but = { x: M.lant.x, y: M.lant.y, r: 90, la: 1 }; this.finLa = 0; } }
      if (this.feint && this.but && this.but.pi && !this.act) { this.but = null; this.t = 0; }
      /* le traître : dès qu'un piège est prêt, il va le poser au bon endroit ; le reste du temps, il fait semblant */
      if (!this.feint && !(p.traR >= 2.5) && (!p.robot || M.pieges.filter(q => q.tr).length < TRAITRE.max)) { if ((this.tPl = (this.tPl || 0) - 1) < 0 || !this.pl) { this.tPl = 25; this.pl = this.plan(M, p); } if (this.pl) return this.but = { x: this.pl.x, y: this.pl.y, pi: 1 }; } else this.pl = null;
      /* certains étages, il chasse : un joueur isolé, tant que lui-même est en forme */
      if (this.audE !== M.prof) { this.audE = M.prof; this.aud = M.prof > 1 && this.hz.n() < (cache ? 0 : TRAITRE.audace); }
      { const k = M.j.find(bas); /* un bot ne fait même pas semblant de relever : il va droit sur celui qui peut encore sauver l'autre, et l'en empêche */ if (k && p.robot && this.aideV) return ch0.call(this, M, p); if (k && p.robot) { const D = M.fluxDe(p), L = M.L, id = q => L.id(borne(caseDe(q.x), 0, L.n - 1), borne(caseDe(q.y), 0, L.m - 1)), v = M.j.filter(q => !M.allie(p, q) && !q.tombe).sort((a, b) => D[id(a)] - D[id(b)])[0]; if (v) return this.but = { x: v.x, y: v.y, r: 90 }; }
        if (k && p.pv > p.pvm * .35) return this.but = { x: k.x, y: k.y, r: 150 }; }
      if (this.aud && p.pv > p.pvm * .55 && !M.j.some(bas)) { const D = M.fluxDe(p), L = M.L, V = M.j.filter(q => !M.allie(p, q)), q = V.map(q => [D[L.id(borne(caseDe(q.x), 0, L.n - 1), borne(caseDe(q.y), 0, L.m - 1))], q]).filter(([, q]) => !V.some(v => v !== q && dist(v.x, v.y, q.x, q.y) < TRAITRE.seul)).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < 9) return this.but = { x: q[1].x, y: q[1].y, r: 90 }; }
      return ch0.call(this, M, p);
    },
    cibler(M, p) {
      let b = ci0.call(this, M, p); if (M.estTra(p) && this.but && this.but.la && M.T < (this.finLa || 0) && M.L.vue(p.x, p.y, M.lant.x, M.lant.y) && !(b && this.dm < 60)) { const m = M.doublures().find(m => m.lant); this.cib = m; this.dm = dm(m, p.x, p.y); this.vm = true; return m; } if (M.estTra(p) && p.robot) { /* quelqu'un est à terre : il ne pense plus qu'à arrêter le sauveteur. Et sans témoin, il laisse vivre les monstres qui ne le menacent pas */
        const v = !this.aideV && M.j.some(q => q.tombe && !M.allie(p, q)) && this.proie(M, p), m = v && M.L.vue(v.x, v.y, p.x, p.y) && M.doublures().find(m => m.pid === v.id); if (m && !m.nt) { this.cib = m; this.dm = dm(m, p.x, p.y); this.vm = true; return m; } if (b && this.dm > 170 && !this.feint) b = this.cib = null; } if (!M.tra || b && this.dm < 170 && b.k !== 'rival') return b; const q = M.estTra(p) ? this.proie(M, p) : M.j.find(q => q !== p && !q.tombe && M.mefie(p, q) && dist(q.x, q.y, p.x, p.y) < 430); if (!q || !M.L.vue(q.x, q.y, p.x, p.y)) return b;
      const m = M.doublures().find(m => m.pid === q.id); if (!m || m.nt) return b; this.cib = m; this.dm = dm(m, p.x, p.y); this.vm = true; return m;
    },
    jouer(M, p, dt) {
      const I = jo0.call(this, M, p, dt); if (!M.tra || p.tombe) return I;
      /* un bot ne tire pas à travers un ami */
      if ((I.tir || I.tir2) && !this.oubli && !(this.cib && this.cib.k === 'rival')) { const d = this.cib ? this.dm : 300; for (const q of M.j) if (q !== p && !q.tombe) { const e = dist(q.x, q.y, p.x, p.y), a = Math.abs(angDiff(I.a, Math.atan2(q.y - p.y, q.x - p.x))); if (e < d + 30 && a < Math.max(.12, Math.atan2(R_J + 12, e))) I.tir = I.tir2 = false; }
        /* ni à travers la grande lanterne */ if (M.mode === 'veillee' && !(this.but && this.but.la)) { const e = dist(M.lant.x, M.lant.y, p.x, p.y); if (e > 20 && e < d + 20 && Math.abs(angDiff(I.a, Math.atan2(M.lant.y - p.y, M.lant.x - p.x))) < Math.atan2(30, e)) I.tir = I.tir2 = false; } }
      /* rester dans le cercle relève, même un traître : il s'en écarte */ if (p.robot && !(M.estTra(p) && this.aideV)) { const k = M.j.find(q => q.tombe && q !== p && (M.estTra(p) ? !M.allie(p, q) : M.doute(p, q)) && dist(q.x, q.y, p.x, p.y) < REL_R + 28); if (k && !I.dash) { const d = dist(k.x, k.y, p.x, p.y) || 1; I.dx = (p.x - k.x) / d; I.dy = (p.y - k.y) / d; } }
      if (M.estTra(p) && !(p.traR > 0) && this.pl) {
        const L = M.L, vu = p.robot ? this.temoin(M, p) : M.j.some(q => !M.allie(p, q) && !q.tombe && dist(q.x, q.y, p.x, p.y) < 460 && L.vue(q.x, q.y, p.x, p.y)), ici = L.id(borne(caseDe(p.x), 0, L.n - 1), borne(caseDe(p.y), 0, L.m - 1)) === this.pl.i;
        if (ici) { this.tPi = (this.tPi || 0) + dt; if (!vu || p.dem || this.tPi > 5 && !p.robot || this.act && (this.act.ose && this.tPi > .8 || this.tPi > 1.8 && !M.j.some(q => !M.allie(p, q) && !q.tombe && dist(q.x, q.y, p.x, p.y) < 300))) { this.tPi = 0; this.pl = null; this.tDe = M.T + 6; I.piege = true; if (this.act) this.act.ok = 1; } } else this.tPi = 0;
      } return I;
    },
  });
  /* un coup d'un autre joueur : pas d'instant d'invincibilité derrière lequel se cacher */
  { const r0 = recevoirJoueur; recevoirJoueur = (M, p, e, act) => { if (e.t !== 'touche' || M.mode === 'duel') return r0(M, p, e, act); if (p.inv > 0 && e.v < 6) return; const v = p.pv, kx = p.kx, ky = p.ky; blesser(M, p, e.v, e.x, e.y, act, 0); if (p.pv < v) { p.inv = 0; p.kx = kx; p.ky = ky; } }; }
}
