/* Le monde : tourne chez l'hôte (ou en solo). Aucun accès à l'écran : les robots s'en servent aussi. */
'use strict';
const HUILE_MAX = 200;
/* Veillée : vie que perd la grande lanterne (sur 100) à chaque coup de monstre */
const MORSURE = 1.1, LANT_R = 50;
/* force contre un maître : dégâts d'un sort (en coups de base) après lesquels il s'essouffle, et réglage de chaque arme */
const SOUFFLE_M = 260;
const FORCE_M = { poings: .62, griffes: .76, lentille: .74, fouet: .8, cartes: .73, arc: .78, tromblon: .8, dagues: .7, fleau: .68, meteore: .86, revolver: .92, givre: .96, paratonnerre: .5, graines: .55, katana: .96, tambour: .95, javelot: 1.05, cor: 1.7, aimant: 1.6, toupie: 1.7, prisme: 1.45, flammes: 1.3, foudre: 1.4, trident: .9, aiguille: .94, marteau: .94, epee: .95, faux: 1.08, gravite: 1.1, boomerang: 1.1, mines: 1.14, lucioles: 1.15, ricochet: 1.15, fil: 1.15, bombes: 1.16, guidee: 1.16, bouclier: 1.18, chaine: 1.2, fronde: 1.2, rapiere: 1.3, disque: 1.3 };
/* les sceaux encore éteints qui ferment cet escalier ; en Course, seulement ceux du même étage et de la même équipe */
const eteints = (M, o) => M.objets.filter(q => q.k === 'sceau' && !q.on && (!M.cou || M.coteK(q) === M.coteK(o) && etageK(M.cou, q) === etageK(M.cou, o)));
class Monde {
  constructor(o) {
    Object.assign(this, { mode: 'descente', diff: 'difficile', graine: 'x' }, o);
    this.muts = []; if (this.mode === 'jour') { const q = this.defi = defiJour(this.graine); this.diff = q.diff; this.muts = [q.mut, q.mut2]; } if (this.mode === 'infini') this.diff = 'difficile';
    this.D = DIFFS[this.diff]; this.M = MODES[this.mode] || { nom: '' }; this.j = []; this.prof = 0; this.pts = 0; this.T = 0; this.tEt = 0; this.sortie = []; this.nid = 1; this.fini = null;
    this.st = { tues: 0, parf: 0, releves: 0, boss: {}, or: 0, dmg: {} }; this.secours = this.D.sans ? 0 : 1; this.huile = this.mode === 'veillee' ? 120 : 110; this.lieu = this.mode === 'maitres' ? 'antre' : this.defi ? this.defi.lieu : 'crypte'; if (this.mode === 'infini') { this.prof = Math.max(1, this.dep1 || 1) - 1; if (this.prof) this.lieu = this.choixLieu(this.hz0 = new Hasard(this.graine), this.prof + 1, 1)[0]; } this.or = 0; this.souffle = 0;
    this.ordB = this.bo || new Hasard(this.graine + ':maitres').melange(BOSS.slice()); if (this.mode === 'infini') { /* les maîtres des profondeurs : un sur trois environ */ const l = new Hasard(this.graine + ':prof').melange(BOSS_INF.slice()), q = this.ordB.slice(); this.ordB = []; q.forEach((k, i) => { this.ordB.push(k); if (i % 3 === 0 && l.length) this.ordB.push(l.shift()); }); } this.iB = 0; this.hz = new Hasard(this.graine + ':vie:' + Math.floor(Math.random() * 1e9)); this.vide();
  }
  vide() { Object.assign(this, { mo: [], tirs: [], dangers: [], objets: [], toiles: [], fus: [], plus: [], pieges: [], zones: [], evt: null, visT: {}, nVag: 0, tVag: 0, ferme: false }); }
  ev(to, e) { this.sortie.push({ to, e }); }
  tous(e) { this.ev(null, e); }
  get nb() { return Math.max(1, this.course ? this.j.filter(p => p.eq === this.j[0].eq).length : this.j.length); }
  /* un bot vaut les trois quarts d'un joueur : les monstres sont un peu moins nombreux et moins solides avec lui (sauf avec un traître) */
  get nbF() { let n = this.nb - 1 - (this.tra ? TRAITRE.moins * ((this.nTra || 1) - 1) : 0); if (!this.tra) for (const p of this.j) if (p.robot) n -= .25; return 1 + .82 * Math.max(0, n); }
  get desc() { return this.mode === 'descente' || this.mode === 'jour' || this.mode === 'infini'; }
  /* altération en cours à cet étage ? */
  a(k) { return this.muts.includes(k); }
  /* dans le mode Infini, le nombre de choses par étage cesse de grandir : ce sont leur force et leur nature qui changent */
  get pN() { return this.mode === 'duel' ? this.course ? this.etC || 1 : 1 : this.mode === 'infini' ? Math.min(1 + (this.prof - 1) * .28, 7) : this.prof; }
  get app() { return this.mode === 'infini' ? Math.ceil(this.prof / 1.9) + 1 : Math.ceil(this.force); }
  get kPv() { const f = Math.max(1, this.force); return this.mode === 'infini' ? pvInf(this.prof) : 1 + .22 * (f - 1) + .034 * (f - 1) ** 2; }
  get kDg() { return this.mode === 'infini' ? dgInf(this.prof) : 1 + .11 * (Math.max(1, this.force) - 1); }
  /* puissance moyenne des armes de l'équipe : pour ce qui blesse les monstres sans passer par une arme */
  get kArme() { return this.mode === 'infini' ? this.j.reduce((s, p) => s + p.s.fo, 0) / this.nb : multNiv(Math.max(1, this.force)); }
  get chance() { return this.mode === 'infini' ? Math.max(...this.j.map(p => p.s.ch), 1) * (1 + .03 * this.prof) : 1; }
  soigne(p, v) { this.ev(p.id, { t: 'soin', v: Math.round(v * p.pvm / PV_J * (p.k.soi || 1)) }); }
  choixLieu(r, P, tout) { return r.melange(Object.keys(LIEUX).filter(k => k !== 'antre' && (tout || k !== this.lieu) && (LIEUX[k].min || 0) * (this.mode === 'infini' ? 1.9 : 1) <= P)); }
  /* Veillée : les difficultés élevées commencent comme si la nuit durait déjà depuis un moment */
  get avV() { return this.D.av || 0; }
  get force() { return this.mode === 'duel' ? this.course ? 1.6 + ((this.etC || 1) - 1) * 2 : 1 : this.mode === 'convoi' ? (CONVOI.force[0] + this.avV / 60 + CONVOI.force[1] * this.trajet) * CONVOI.dur[this.diff] : this.mode === 'infini' ? 1 + (this.pN - 1) * 1.1 : this.mode === 'veillee' ? 1 + (this.T + this.avV) / 45 : this.mode === 'fuite' ? 1 + (this.prof - 1) * .84 : this.mode === 'maitres' ? 1.5 + (this.prof - 1) * 1.42 : 1 + (this.prof - 1) * 1.5; }
  /* niveau des armes à cet endroit : celles qu'on porte montent toutes seules, celles qu'on trouve ont ce niveau et sont au moins « rares » */
  get nivA() { return this.mode === 'duel' ? this.course ? 2 * (this.etC || 1) - 1 : 1 : this.mode === 'infini' ? 1 : this.mode === 'fuite' ? this.prof : this.garde ? Math.floor(this.force) : Math.max(1, 2 * this.prof - 1); }
  /* les premiers maîtres rencontrés sont plus lents, pour qu'on ait le temps de lire leurs attaques. n : 0 pour le premier */
  lentB(n) { const l = this.mode === 'infini' ? [.78, .85, .92] : { tranquille: [.68, .74, .8, .86, .9], difficile: [.86, .93], cauchemar: [.95], enfer: [] }[this.diff]; return l[n] ?? (this.diff === 'tranquille' ? .9 : 1); }
  get attente() { return (this.course ? COURSE.retour : this.avecTra ? TRAITRE.releve : 15) * VIT; }
  /* un traître est dans la partie (chez un invité, on sait qu'il y en a un, pas qui) */
  estTra(p) { return this.tras ? this.tras.includes(p.id) : !!this.tra && p.id === this.tra; }
  get avecTra() { return !!this.tra || this.traMoi !== undefined; }
  /* à plusieurs (sauf en Pillage), un allié laissé à terre 15 vraies secondes fait perdre toute l'équipe */
  get limite() { return this.nb > 1 && this.mode !== 'tuto' && !this.course; }
  vivants() { return this.j.filter(p => !p.tombe); }
  ajouter(p) { this.j.push(p); if (this.L) { const s = this.vivants().find(q => q !== p) || this.dep; this.placer(p, s.x, s.y, true); } }
  retirer(id) { const p = this.j.find(q => q.id === id); if (!p) return; this.j = this.j.filter(q => q !== p); }
  placer(p, x, y, debut) { const i = this.j.indexOf(p), a = i * TAU / Math.max(4, this.nb) + .4; this.ev(p.id, { t: 'place', x: x + Math.cos(a) * 40, y: y + Math.sin(a) * 40, debut }); }

  /* ───── création d'un étage ───── */
  etage() {
    const prem = !this.L; this.prof++; this.vide(); this.tEt = 0; this.souffle = 0; const P = this.prof, Pn = this.pN, r = new Hasard(this.graine + ':' + P), duo = this.nb - 1; this.r = r; if (this.mode === 'infini') this.muts = this.tireAlter(P, r); const sp = this.special(P); if (sp) this.muts = [sp]; else if (this.mode === 'descente' || this.mode === 'fuite') this.muts = [];
    const antre = this.desc ? P % 5 === 0 : this.mode === 'maitres'; if (antre) this.lieu = 'antre';
    if (this.mode === 'fuite' && P === 1 && !this.demo) this.lieu = 'crypte';
    const F = LIEUX[this.lieu], o = { fissures: (F.fissures || 1) * (this.a('fragile') ? 4 : 1), eau: F.eau, grilles: F.grilles };
    /* plus on est nombreux, plus l'étage est grand : seul, à peu près 6 cases sur 5 ; à cinq, 10 sur 8 */
    let n = Math.min(19, Math.round(6 + Pn * .36 + duo * .95)), m = Math.min(14, Math.round(4.6 + Pn * .27 + duo * .7));
    if (this.mode === 'fuite') { n = Math.min(20, Math.round(7.4 + P * .66 + duo * .75)); m = Math.min(14, Math.round(4.6 + P * .38 + duo * .55)); o.boucles = .5; o.salles = 1; }
    if (this.mode === 'veillee') { [n, m] = [[7, 7], [9, 7], [9, 9], [11, 9], [13, 9]][Math.min(4, duo)]; o.boucles = 1; o.centre = 3; o.salles = 2 + (duo > 2 ? 1 : 0); }
    if (this.mode === 'maitres') { [n, m] = [[7, 5], [7, 5], [9, 7], [9, 7], [11, 7]][Math.min(4, duo)]; o.boucles = 1; }
    if (this.mode === 'tuto') { n = 7; m = 5; o.salles = 0; o.boucles = .4; }
    if (antre) { if (this.mode !== 'maitres') { n = Math.max(9, n - 1) | 1; m = Math.max(7, m - 1) | 1; } /* la salle du maître s'agrandit à quatre et cinq */ o.centre = duo > 2 ? 5 : 3; o.salles = 1; }
    if (sp === 'halls') { o.salles = Math.max(2, Math.round(n * m / 11)); n = Math.max(7, n); m = Math.max(5, m); }
    const L = this.L = Laby.creer(n, m, r, o); this.vu = new Uint8Array(n * m); this.flux = new Map(); this.flV = {};
    /* départ, distances, portes */
    let dep = this.mode === 'veillee' ? [n >> 1, m >> 1] : r.choix([[0, 0], [n - 1, 0], [0, m - 1], [n - 1, m - 1]]);
    this.dep = { x: centre(dep[0]), y: centre(dep[1]) }; if (sp && !this.poserMobiles(sp, this.dep)) this.muts = []; const D = this.Dd = L.distances([dep], true);
    const cases = []; for (let l = 0; l < m; l++) for (let c = 0; c < n; c++) cases.push({ c, l, d: D[L.id(c, l)], s: L.sorties(c, l), i: L.id(c, l) });
    const loin = cases.slice().sort((a, b) => b.d - a.d), dmax = loin[0].d, pris = new Set([L.id(...dep)]);
    const prend = (f, note) => { let best = null, bn = -1e9; for (const q of cases) if (!pris.has(q.i) && f(q)) { const v = note(q) + r.n() * 3; if (v > bn) { bn = v; best = q; } } if (best) pris.add(best.i); return best; };
    const ecart = (l, q) => l.length ? Math.min(...l.map(o => Math.abs(o.c - q.c) + Math.abs(o.l - q.l))) : 4;
    const pose = (k, q, x) => { if (!q || k === 'arme' && !(x && x.a)) return null; const ob = { id: this.nid++, k, x: centre(q.c), y: centre(q.l), ...x }; this.objets.push(ob); return ob; };
    this.sceaux = 0; const gr = [];
    if (this.mode !== 'veillee') {
      const nbP = P >= 2 && this.mode !== 'tuto' ? 2 : 1, pl = [];
      const ch = this.choixLieu(r, P + 1);
      const prochAntre = this.mode !== 'fuite' && (P + 1) % 5 === 0;
      /* chez les maîtres, la porte n'apparaît qu'à leur mort, à côté d'eux (voir ouvreAntre) */ if (this.mode !== 'maitres') for (let i = 0; i < nbP; i++) { const q = prend(q => q.d >= dmax * .62, q => q.d * .5 + (q.s === 1 ? 3 : 0) + ecart(pl, q)); if (q) { pl.push(q); pose('porte', q, { lieu: prochAntre ? 'antre' : P === 1 ? 'crypte' : ch[i], ouv: 0 }); } }
      /* peu de sceaux, et toujours presque sur le chemin de la porte : jamais de grand aller-retour */
      const ns = this.mode === 'tuto' ? 3 : antre || F.sansSceau ? 0 : this.mode === 'fuite' ? (P > 4 ? 1 : 0) + (duo > 2 ? 1 : 0) : this.a('constel') ? 5 + Math.min(3, duo) : (P < 4 ? 1 : 2) + Math.max(0, duo - 1), Dp = pl[0] ? L.distances([[pl[0].c, pl[0].l]], true) : D, dir = pl[0] ? pl[0].d : dmax, det = q => D[q.i] + Dp[q.i] - dir;
      for (let i = 0; i < ns; i++) { const q = prend(q => q.d >= 3 && det(q) <= 6, q => -det(q) * .8 + ecart(gr.concat(pl), q) * 1.3) || prend(q => q.d >= 3, q => -det(q)); if (q) { gr.push(q); const ty = this.mode === 'tuto' ? i : this.mode === 'fuite' ? 0 : P === 1 ? 1 : this.mode === 'infini' ? this.sorteSceau(r) : r.ent(0, 2); pose('sceau', q, { on: 0, ty, nd: this.mode === 'tuto' ? 3 : this.a('constel') ? 3 + Math.floor(Math.min(20, Pn) * .2) + duo : 5 + Math.floor(Pn * .6) + 2 * duo }); this.sceaux++; } }
      const nt = this.mode === 'tuto' ? 2 : this.a('portails') ? 6 : Math.min(5, 2 + Math.floor(n * m / 90) + (duo > 1 ? 1 : 0)), bl = [];
      for (let i = 0; i < nt; i++) { const q = prend(q => q.d >= dmax * .35, q => ecart(bl.concat(pl), q) * 1.2); if (q) { bl.push(q); pose('balise', q, { on: 0 }); } }
    }
    /* trésors */
    const T = (F.tresor || 1) * (this.a('tresor') ? 2 : 1), na = this.mode === 'tuto' ? 1 : this.mode === 'maitres' ? 0 : Math.floor(((P === 1 ? 1 : .5) + .3 * duo + (F.plusArmes || 0)) * T + r.n());
    /* au tout début : une arme commune par joueur, autour du départ */
    if (prem && this.mode !== 'tuto' && this.mode !== 'infini' && !(this.tra && this.mode === 'descente')) {
      const l = r.melange(LISTE_ARMES.slice()).slice(0, this.nb), R = this.mode === 'veillee' ? 150 : 112, x = this.dep.x, y = this.dep.y, v = DIRS.filter((d, i) => L.ouvert(caseDe(x), caseDe(y), i));
      l.forEach((a, i) => { const w = { a, n: 1, r: 0, w: [] }; if (v[i]) this.objets.push({ id: this.nid++, k: 'arme', x: x + v[i][0] * R, y: y + v[i][1] * R, ...w }); else pose('arme', prend(q => q.d >= 2, q => -q.d * 3), w); });
    }
    if (this.mode !== 'veillee') {
      for (let i = 0; i < na; i++) pose('arme', prend(q => q.d >= 2, q => (q.s === 1 ? 4 : 0) + r.n() * 4), this.mode === 'tuto' ? { a: 'epee', n: 1, r: 1, w: ['fort'] } : this.tireA(r, this.nivA, 1, (F.rar || 1) * this.chance));
      /* un faux cœur de temps en temps */ if (this.desc && Pn >= 4 && r.chance(Math.min(.5, (F.p.mimic || .5) * .16))) { const q = prend(q => q.d >= 2, q => (q.s === 1 ? 3 : 0) + r.n() * 5); if (q) this.creer('mimic', centre(q.c), centre(q.l), { dort: 1 }); }
      if (this.mode === 'infini') this.sallesInf(prend, pose, r);
      /* peu de soins : un seul petit tas par étage, au même endroit pour toute l'équipe */
      { const co = []; for (let i = 0; i < (P % 2 || duo ? 1 : 0); i++) { const q = prend(q => q.d >= 2, q => ecart(co, q) * 1.4 + r.n() * 6); if (q) { co.push(q); const nc = 1 + (duo ? 1 : 0) + (duo > 2 ? 1 : 0) + (duo > 3 ? 1 : 0), a0 = r.n() * TAU; for (let k = 0; k < nc; k++) pose('coeur', q, { x: centre(q.c) + Math.cos(a0 + k * TAU / nc) * (nc > 3 ? 34 : 27), y: centre(q.l) + Math.sin(a0 + k * TAU / nc) * (nc > 3 ? 34 : 27) }); } } }
    }
    /* monstres */
    if (this.mode === 'tuto') { for (const o of this.objets) if (o.k === 'sceau' || o.k === 'arme') this.creer('rampant', o.x + 40, o.y, { dort: 1 }); }
    else if (this.mode !== 'veillee') {
      let b = (5 + Pn * 2.1) * (this.desc && !this.tra && duo > 1 ? 1 + .08 * (duo - 1) : 1) * this.nbF * this.D.nb * (this.a('geants') ? .5 : 1) * (this.a('doubles') ? 1.8 : 1) * (this.mode === 'fuite' ? .8 : this.mode === 'maitres' ? .4 : 1);
      for (const q of gr) { const c = 1.6 + Pn * .38; this.groupe(q, c, r); b -= c * .6; }
      const li = r.melange(cases.filter(q => q.d >= 4)); let k = 0;
      while (b > 0 && li.length) { const c = Math.min(b + .5, r.entre(1, 2 + Pn * .3)); this.groupe(li[k++ % li.length], c, r); b -= c; if (k > 80) break; }
    }
    if (antre) { const nB = this.mode !== 'infini' ? 1 : P >= 160 ? 3 : P >= 80 ? 2 : 1, i0 = this.mode === 'maitres' ? P - 1 : Math.floor(P / 5) - 1; for (let i = 0; i < nB; i++) { const b = this.creer(this.mode === 'infini' ? this.maitreInf(i) : this.ordB[this.iB++ % this.ordB.length], centre(n >> 1) + (nB > 2 ? i - 1 : i) * 90, centre(m >> 1), { dort: 1, lent: this.lentB(i0), el: this.mode === 'infini' && P >= 45 ? r.choix([1, 3, 5]) : 0 }); b.pv = b.pvm = Math.round(b.pvm * (1 + .75 * duo) / [1, 1.25, 1.5][nB - 1]); } this.ferme = true; }
    /* la veillée commence tout de suite, mais avec très peu de monstres dans les difficultés fortes */
    if (this.mode === 'veillee') { const li = r.melange(cases.filter(q => q.d >= 2 && q.d <= 4)), n = Math.round((5 + 2.2 * duo) * (this.D.nb > 1 ? 1.1 : 1)); for (let i = 0; i < n; i++) { const q = li[i % li.length], m = this.creer(i % 3 === 2 ? 'cracheur' : 'rampant', centre(q.c) + r.entre(-40, 40), centre(q.l) + r.entre(-40, 40), { chasse: 1 }); m.cd = 1; } }
    /* chacun porte sa lanterne. La grande, posée au sol, n'existe qu'en Veillée (à défendre) et en Pillage (où rapporter l'or) */
    this.lant = { x: this.dep.x, y: this.dep.y + (this.mode === 'veillee' ? 30 : 0), g: this.mode === 'veillee' ? 1 : 0 };
    if (this.mode !== 'veillee') this.pieges = creerPieges(this, cases, r, this.mode === 'tuto' ? 2 : Math.round((n * m / 8.1 + Pn * .95) * (F.pieges || 1) * (this.a('pieges') ? 2 : 1) * (this.mode === 'fuite' ? .8 : 1)));
    if (prem && this.tra && this.mode === 'descente') this.armesTra(r);
    this.traque = 0; this.nVag = 0; this.tVag = prem ? 30 : Math.max(15, 26 - Pn * .6); this.visT = {};
    this.tErr = this.mode === 'veillee' ? 2.6 : 16; this.tFeu = 4; this.tGr = GRILLE_T; this.tObj = 14; /* le temps qui reste est gardé : seul un nouvel étage en rajoute */ this.tLim = Math.max(0, prem ? 0 : this.tLim || 0) + this.tempsMax(dmax); this.tTr = this.mode === 'fuite' ? 9 : 28;
    if (this.mode === 'veillee') { this.huile = 100; this.vl = 100; }
    L.meubler(creerMeubles(this, r)); for (const q of this.mo) L.pousse(q, q.r); for (const p of this.j) p.hist = [];
    this.tous({ t: 'etage', ...this.photo() });
    for (const p of this.j) { p.nt0 = { r: p.recu || 0, f: p.parfT || 0 }; const q = this.depart(p); this.placer(p, q.x, q.y, prem); } this.forger(); this.brasser(prem);
  }
  depart() { return this.dep; }
  forger() { const n = this.nivA, v = n - (this.nivF ?? n); this.nivF = n; if (v > 0) for (const p of this.j) this.ev(p.id, { t: 'forge', v }); }
  photo() { const L = this.L; return { mob: L.mob, me: L.me, vl: this.vl, mode: this.mode, diff: this.diff, prof: this.prof, lieu: this.lieu, muts: this.muts, n: L.n, m: L.m, tu: Array.from(L.t).join(''), eau: Object.keys(L.eau).map(Number), salles: L.salles, objets: this.objets, dep: this.dep, sceaux: this.sceaux, pieges: this.pieges, ferme: this.ferme, lant: this.lant, vu: Array.from(this.vu).join(''), pts: this.pts, T: this.T, tLim: this.tLim || 0, sc: this.sc, cp: this.cp, us: this.us }; }
  groupe(q, budget, r) {
    const F = LIEUX[this.lieu], ok = {}; for (const k in F.p) if (MONSTRES[k].prof <= this.app && k !== 'mimic') ok[k] = F.p[k]; if (!Object.keys(ok).length) ok.rampant = 1;
    let g = 0; while (budget > .4 && g < 9) { let k = r.poids(ok); let c = MONSTRES[k].pts / 10; if (c > budget + 1) { k = 'rampant'; c = 1; if (!ok.rampant && g) break; } let nb = k === 'nuee' ? 4 : 1; if (k === 'nuee') c = 1.6; if (k === 'jumeau') { const u = this.creer(k, centre(q.c) - 34, centre(q.l), { dort: 1 }), v = this.creer(k, centre(q.c) + 34, centre(q.l), { dort: 1 }); u.lien = v.id; v.lien = u.id; budget -= c * 1.7; g++; continue; } if (k === 'sangsue') nb = 2;
      const el = nb === 1 && this.hz.chance(Math.min(.3, .02 + .014 * this.force) * this.D.nb + /* Infini : de plus en plus d'élites */ (this.mode === 'infini' ? Math.min(.3, plusInf(this.prof, 2) - 1) : 0) + (this.a('elites') ? .45 : 0)) ? this.hz.ent(1, 6) : 0; if (el) c *= 1.6; for (let i = 0; i < nb; i++) { const a = r.n() * TAU, d = r.entre(10, 58); this.creer(k, centre(q.c) + Math.cos(a) * d, centre(q.l) + Math.sin(a) * d, { dort: 1, el }); } budget -= c; g++; }
  }
  creer(k, x, y, o = {}) {
    const B = MONSTRES[k], f = Math.max(1, this.force), pv = k === 'veilleur' ? 1e9 : Math.round(B.pv * (B.boss ? 2.4 : 1.75) * this.kPv * this.D.pv * (B.boss ? 1 : (this.a('geants') ? 2.2 : 1) * (this.a('doubles') ? .5 : 1) * (this.a('rapides') ? .7 : 1)));
    const m = { id: this.nid++, k, x, y, a: this.hz.n() * TAU, r: B.r, pv, pvm: pv, s: 'va', t: 0, cd: this.hz.entre(.3, 1.2), fr: 0, nf: 0, v: B.v * (1 + Math.min(.3, .014 * (f - 1))) * this.hz.entre(.94, 1.06) * (B.boss || k === 'veilleur' ? 1 : this.D.vit * (this.a('rapides') ? 1.25 : 1) * (this.a('course') ? 1.2 : 1)), prot: 0, eto: 0, brul: 0, ph: this.hz.n() * 9, dort: 0, vx: 0, vy: 0, ...o };
    if (this.a('geants') && !B.boss && k !== 'veilleur' && k !== 'oeuf') { m.r *= 1.32; m.df = 1.15; }
    if (m.el) { const e = m.el; m.pv *= e === 2 ? 2.6 : 1.7; m.df = (m.df || 1) * (e === 2 ? 1.25 : 1); if (e === 2) m.r *= 1.28; if (e === 1) m.v *= 1.35; m.pv = m.pvm = Math.round(m.pv); }
    this.L.pousse(m, m.r); this.mo.push(m); return m;
  }
  dg(m, x) { return x * this.kDg * this.D.dmg * (m && m.df || 1) * (this.a('verre') ? 1.5 : 1); }
  danger(o) { const h = { id: this.nid++, f: 'c', a: 0, r: 0, l: 0, w: 0, d: .16, dmg: 0, k: '', libre: 0, ...o }; if (!h.ami && !h.fixe && h.t > .1) h.t *= this.D.prep; if (o.m && !h.ami) { const b = this.mo.find(q => q.id === o.m); if (b && b.lent) h.t /= b.lent; } h.t0 = h.t; this.dangers.push(h); return h; }
  tir(o) { const b = { id: this.nid++, r: 8, ami: 0, vie: 3, reb: 0, k: 'crachat', touches: null, ...o }; if (this.bL && !b.ami) { b.vx *= this.bL; b.vy *= this.bL; b.vie /= this.bL; } if (LIEUX[this.lieu].rebond) b.reb += LIEUX[this.lieu].rebond; if (this.a('rebonds') && (b.vx || b.vy)) b.reb += 2; this.tirs.push(b); return b; }

  /* ───── lumière ───── */
  rayonLant() { if (this.mode === 'tuto') return 360; const h = this.mode === 'fuite' || this.mode === 'maitres' ? 90 : this.garde ? 25 + (this.vl ?? 100) * .65 : this.huile; let r = h <= 0 ? 90 : 235 + 135 * Math.min(1, h / 90); if (this.souffle > 0) r *= .45; return r * (LIEUX[this.lieu].lum || 1) * (this.a('nuit') ? .74 : 1); }
  /* la lanterne la plus proche d'un point */
  lampe(x, y) { let b = this.lant, bd = b.g ? (b.x - x) ** 2 + (b.y - y) ** 2 : 1e12; for (const p of this.j) if (!p.tombe) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; b = p; } } return b; }
  eclaire(x, y) { const R = this.rayonLant(), l = this.lant, ok = q => (x - q.x) ** 2 + (y - q.y) ** 2 < R * R && this.L.vue(q.x, q.y, x, y); if (l.g && ok(l)) return true; for (const p of this.j) if (!p.tombe && ok(p)) return true; for (const f of this.fus) if (dist(x, y, f.x, f.y) < 240 && this.L.vue(f.x, f.y, x, y)) return true; return false; }

  /* ───── une image ───── */
  pas(dt) {
    if (this.fini) return; this.T += dt; this.tEt += dt; if (this.L.mob) this.L.bouger(this.T); this.souffle -= dt; if (this.garde) this.forger();
    const F = LIEUX[this.lieu], viv = this.vivants(), L = this.L;
    if (!this.lant.g && viv.length) { this.lant.x = viv[0].x; this.lant.y = viv[0].y; }
    if (this.garde && this.vl <= 0) return this.fin('huile');
    /* Veilleur */
    const V = this.mo.find(m => m.k === 'veilleur');
    if (this.desc) {
      if (this.traque && !V) { const D = this.fluxDe(this.lant); let q = null, bd = -1; for (let i = 0; i < D.length; i++) if (D[i] < 9999 && D[i] > bd) { bd = D[i]; q = i; } if (q !== null) { this.creer('veilleur', centre(q % L.n), centre(Math.floor(q / L.n)), { v: 150 + this.pN * 4, reste: this.traque }); this.tous({ t: 'msg', k: 'veilleur' }); } }
    }
    /* grilles, sol de feu */
    if (F.grilles) { this.tGr -= dt; if (this.tGr <= 0) { this.tGr += GRILLE_T; const ok = [...this.j, ...this.mo]; L.bascule(); this.tous({ t: 'grilles', tu: Array.from(L.t).join('') }); for (const e of ok) if (e.r) L.pousse(e, e.r); } }
    if (F.feu) { this.tFeu -= dt; if (this.tFeu <= 0 && viv.length) { this.tFeu = Math.max(.7, 1.9 - this.pN * .04) / this.nb; const p = this.hz.choix(viv), a = this.hz.n() * TAU, d = this.hz.entre(0, 130), q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; L.pousse(q, 40); this.danger({ x: q.x, y: q.y, r: 46, t: 1, d: .35, dmg: this.dg(0, 18), k: 'feu', brule: 1 }); } }
    /* zones de danger */
    this.majDangers(dt); this.majSol(dt);
    this.majPieges(dt); this.majFleaux(dt); this.majFils(dt); this.majTirs(dt); this.majZones(dt); this.majPresse(dt); for (const m of this.mo.slice()) if (m.pv > 0) { const a0 = m.a; this.majMonstre(m, dt); if ((MONSTRES[m.k].boss || TRAINS[m.k]) && m.s !== 'saut') { /* un grand corps ne tourne pas d'un coup, et ne rentre pas dans les murs */ const w = 5.5 * dt; m.a = a0 + borne(angDiff(a0, m.a), -w, w); if (CORPS[m.k] && !m.nt && !m.passe && m.k !== 'titan') this.corpsMurs(m); } recule(this, m); trainer(this, m); }
    /* monstres qui se poussent */
    const mo = this.mo; for (let i = 0; i < mo.length; i++) for (let k = i + 1; k < mo.length; k++) { const a = mo[i], b = mo[k], dx = b.x - a.x, dy = b.y - a.y, q = a.r + b.r; if (a.nt || b.nt) continue; if (Math.abs(dx) > q || Math.abs(dy) > q) continue; const d = Math.hypot(dx, dy) || 1; if (d < q) { const f = (q - d) / 2 * .5, u = dx / d, v = dy / d, pa = a.r / (a.r + b.r); a.x -= u * f * (1 - pa) * 2; a.y -= v * f * (1 - pa) * 2; b.x += u * f * pa * 2; b.y += v * f * pa * 2; } }
    if (this.garde) this.coupsLant(); /* une action retardée peut en ajouter d'autres : elles sont gardées */ { const l = this.plus; this.plus = []; for (const z of l) { z.t -= dt; if (z.t <= 0) z.f(); else this.plus.push(z); } }
    this.interactions(dt); this.decouvrir(dt);
    /* renforts */
    if (this.desc) { this.pression(dt); this.embuscades(); }
    else if (this.mode === 'veillee') this.vagues(dt); else if (this.mode === 'convoi') this.vaguesC(dt);
    /* soin au calme, relever, fin */
    let deb = 0; for (const p of this.j) {
      if (!p.tombe) { deb++; p.relT = 0; p.perT = 0; if (p.soinT > 4 && p.pv < p.pvm && this.huile > 0 && (!this.garde || dist(p.x, p.y, this.lant.x, this.lant.y) < 150)) { p.sA = (p.sA || 0) + dt; if (p.sA >= 2.5) { p.sA = 0; this.soigne(p, 4); } } continue; }
      p.relT = p.relT || 0; let k = 0; for (const q of viv) if (q !== p && dist(p.x, p.y, q.x, q.y) < REL_R) { k += q.k.rel; p.relP = q; }
      p.relT = Math.max(0, p.relT + dt * (k ? k / 1.05 : -.3)); if (p.relT >= 1) { this.st.releves++; if (p.relP) p.relP.relN = (p.relP.relN || 0) + 1; this.relever(p, 45, null, 'ami', p.relP && p.relP.id); continue; }
      /* le compte à rebours s'arrête pendant qu'on relève */
      const attente = this.attente; if (this.seulH === p) p.autoT = undefined; else if (this.limite) { if (!k) p.perT = (p.perT || 0) + dt; p.autoT = attente - p.perT; if (p.perT > attente) { /* personne n'a relevé le traître : le groupe est débarrassé de lui */ return this.fin(this.estTra(p) ? 'traitre' : 'oubli', p.id); } }
      else { p.autoT = attente - p.tTombe; }
    }
    /* il ne reste que le traître debout : plus personne ne relèvera les autres */
    if (this.tra && deb && this.j.length > 1 && this.j.every(p => this.estTra(p) || p.tombe && p.tTombe > .3)) return this.fin('seulT', this.tra);
    if (!deb && this.j.length && !this.course) { if (this.mode === 'tuto') { for (const p of this.j) if (p.tTombe > 1.5) this.relever(p, 100, this.dep); } else if (this.nb === 1 && this.secours > 0) { const p = this.j[0]; if (p.tTombe > 1.1) this.flammeSecours(p); } else if (this.j.every(p => p.tTombe > 1.2)) this.fin('mort'); }
  }
  majDangers(dt) { const L = this.L; for (const h of this.dangers) { const av = h.t; h.t -= dt; if (av > 0 && h.t <= 0) { this.fx('zone', h.x, h.y, { h: h.k, r: h.r || h.w, f: h.f, a: h.a, l: h.l }); if (h.casse === 2) this.percer(h.x, h.y, h.r); else if (h.casse) this.casser(h.x, h.y, h.r); if (h.mo) for (const m of this.mo.slice()) if (m.id !== h.m && zoneM(h, m) && L.vue(h.x, h.y, m.x, m.y)) this.frapper(m, h.mo, h.pj ? this.j.find(q => q.id === h.pj) : null, { x: h.x, y: h.y, kb: 200, k: h.pj ? h.arme || 'bombes' : undefined, w: h.pw, zone: 1, pou: h.pou }); } }
    this.dangers = this.dangers.filter(h => h.t > -h.d); }
  majSol(dt) { const L = this.L; this.toiles = this.toiles.filter(t => (t.t -= dt) > 0); this.fus = this.fus.filter(f => { f.t -= dt; if (f.vx) { f.x += f.vx * dt; f.y += f.vy * dt; const k = Math.exp(-dt * 2.4); f.vx *= k; f.vy *= k; if (L.pousse(f, 6)) { f.vx *= .3; f.vy *= .3; } } return f.t > 0; }); }
  /* quelqu'un peut-il venir relever ce joueur ? Un bot relève comme un joueur */
  releve(p) { return this.mode !== 'tuto' && this.j.some(q => q !== p && (this.mode !== 'duel' || q.eq === p.eq)); }
  /* vraiment seul : des vies en réserve remplacent les amis */
  get seulH() { return this.j.length === 1 && !this.j[0].robot ? this.j[0] : null; }
  flammeSecours(p) { this.secours--; this.relever(p, 70, null, 'secours'); this.fx('secours', p.x, p.y); for (const m of this.mo) if (dist(m.x, m.y, p.x, p.y) < 260) { this.pousserM(m, p.x, p.y, 500); m.eto = 1.6; } this.dangers = []; }
  relever(p, v, ou, c, par) { v = Math.round(v / 100 * p.pvm); if (c) this.tous({ t: 'msg', k: 'releve', c, p: p.id, par, n: this.secours }); p.relT = 0; if (p.tombe) { p.tombe = false; p.pv = v; p.tTombe = 0; } this.ev(p.id, { t: 'releve', v, ...(ou ? { x: ou.x + 20, y: ou.y + 20 } : {}) }); this.fx('releve', ou ? ou.x : p.x, ou ? ou.y : p.y); }
  fin(c, qui) { if (this.mode === 'duel' && (this.gag === undefined || c === 'abandon')) this.gag = 1 - ((this.j.find(p => p.id === qui) || {}).eq || 0); this.fini = c; this.verser(); if (this.mode !== 'tuto') this.st.or = this.or; this.tous({ t: 'fin', c, qui, cv: this.conv ? this.resC : undefined, gag: this.gag, sc: this.sc, tra: this.tra, tras: this.tras, gt: this.tra ? c === 'but' || c === 'traitre' || c === 'abandon' && (this.tras || [this.tra]).includes(qui) ? 0 : 1 : undefined, prof: this.prof, T: this.T / VIT, pts: Math.round(this.pts), or: this.or, st: this.st, js: this.j.map(p => ({ id: p.id, eq: p.eq, nom: p.nom, coul: p.coul, robot: !!p.robot, tues: p.tues || 0, dmg: Math.round(p.dmgT || 0), parf: p.parfT || 0, div: p.divT || 0, serie: p.maxS || 0, rel: p.relN || 0, recu: p.recu || 0, gem: p.gemT || 0, sf: p.maxSf || 0, np: p.nParf || 0, bal: p.balN || 0, nPi: this.tra ? p.nPi || 0 : undefined, ro: p.role, lan: this.tra && this.mode === 'veillee' ? Math.round(p.lantN || 0) : undefined, npo: p.nPou || 0 })) }); }
  fx(k, x, y, o) { this.tous({ t: 'fx', k, x: Math.round(x), y: Math.round(y), ...o }); }
  score() { if (this.conv) return this.resC; return this.mode === 'veillee' ? Math.floor(this.T / VIT) : this.prof; }

  /* cases découvertes, partagées entre tous les joueurs */
  decouvrir(dt) {
    this.tVu = (this.tVu || 0) - dt; if (this.tVu > 0) return; this.tVu = .12; const L = this.L, n = [];
    const voit = (c, l) => { const i = L.id(c, l); if (!this.vu[i]) { this.vu[i] = 1; n.push(i); } };
    const depuis = (e, port) => { const c = Math.min(L.n - 1, caseDe(e.x)), l = Math.min(L.m - 1, caseDe(e.y)); voit(c, l); for (let d = 0; d < 4; d++) { let a = c, b = l; for (let k = 0; k < port && L.ouvert(a, b, d); k++) { a += DIRS[d][0]; b += DIRS[d][1]; voit(a, b); } } };
    for (const p of this.j) if (!p.tombe) depuis(p, 2); if (this.lant.g) depuis(this.lant, 1); for (const f of this.fus) depuis(f, 2);
    if (n.length) { this.tous({ t: 'vu', l: n }); this.pts += n.length; }
  }
  fluxDe(e) { const L = this.L, i = L.id(Math.min(L.n - 1, caseDe(e.x)), Math.min(L.m - 1, caseDe(e.y))); if (this.fluxV !== L.v) { this.flux.clear(); this.fluxV = L.v; } let D = this.flux.get(i); if (!D) { if (this.flux.size > 240) this.flux.clear(); D = L.distances([[i % L.n, Math.floor(i / L.n)]]); this.flux.set(i, D); } return D; }
  corpsMurs(m) { let X = 0, Y = 0; for (const q of parties(m)) { const p = { x: q.x, y: q.y }; if (this.L.pousse(p, q.r * .82)) { const dx = p.x - q.x, dy = p.y - q.y; if (Math.abs(dx) > Math.abs(X)) X = dx; if (Math.abs(dy) > Math.abs(Y)) Y = dy; } } if (X || Y) { m.x += borne(X, -9, 9); m.y += borne(Y, -9, 9); this.L.pousse(m, m.r * .82); } }
  casser(x, y, r) { const L = this.L, a = tuile(x - r), b = tuile(x + r), c = tuile(y - r), d = tuile(y + r); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (L.get(i, j) === FISSURE) { L.set(i, j, SOL); this.tous({ t: 'casse', i, j }); this.fx('mur', posT(i) + tailleT(i) / 2, posT(j) + tailleT(j) / 2); } }

  /* ───── objets : tout s'active en restant à côté un petit moment ───── */
  interactions(dt) {
    const lp = this.lant;
    for (const o of this.objets.slice()) {
      let pr = null, k = 0; for (const p of this.j) if (!p.tombe && dist(p.x, p.y, o.x, o.y) < 58) { pr = pr || p; if (o.k !== 'arme' || o.de !== p.id && (!p.robot || p.prend === o.id) && /* seulement la plus proche */ !this.objets.some(q => q !== o && q.k === 'arme' && q.de !== p.id && dist(q.x, q.y, p.x, p.y) < dist(o.x, o.y, p.x, p.y))) { k++; pr = p; } } /* une arme qu'on vient de poser : il faut s'en éloigner avant de pouvoir la reprendre */ if (o.de) { const p = this.j.find(q => q.id === o.de); if (!p || dist(p.x, p.y, o.x, o.y) > 84) o.de = 0; }
      if (o.k in SALLES_I) this.majSalle(o, k, pr, dt);
      else if (o.k === 'huile' && pr && !(this.garde && pr.robot && this.vl > 88)) { if (this.garde) { const v = Math.min(12, 100 - this.vl); this.vl += v; this.fx('repare', this.lant.x, this.lant.y, { v: Math.round(v) }); } else this.huile = Math.min(HUILE_MAX, this.huile + 26); this.ote(o, pr); }
      else if (o.k === 'coeur' && pr) { const b = this.j.filter(p => !p.tombe && dist(p.x, p.y, o.x, o.y) < 58 && p.pv < p.pvm && !(p.soD > this.T)).sort((a, b) => a.pv - b.pv)[0]; if (b) { const v = this.soinDe(b); b.soD = this.T + .4; this.ev(b.id, { t: 'soin', v }); this.tous({ t: 'fx', k: 'soin', x: Math.round(b.x), y: Math.round(b.y), v }); this.ote(o, b); } else if (this.tra) { /* avec un traître : celui qui reste dessus en pleine forme le gâche */ o.av = (o.av || 0) + dt / 1.1; if (o.av >= 1) { for (const q of this.j) if (q !== pr && q.robot && !q.tombe && voit(this, q, o.x, o.y)) this.soupcon(q, pr, .3); this.fx('dispar', o.x, o.y); this.ote(o, pr); } } }
      else if (o.k === 'tresor' && pr) this.ouvreTresor(o, pr);
      else if (o.k === 'mine') { if (this.mo.some(m => !m.dort && !m.nt && dm(m, o.x, o.y) < m.r + 34)) { this.ote(o); this.danger({ ami: 1, x: o.x, y: o.y, r: 104, t: .1, d: .05, k: 'bombe', casse: 1, mo: o.d, pj: o.p, arme: 'mines', pw: o.w }); } }
      else if (o.k === 'or' && pr) { pr.or += o.v; this.ote(o, pr); }
      else if (o.k === 'arme') { for (const p of this.j) if (p.vuR && !p.vuR[o.r] && dist(p.x, p.y, o.x, o.y) < 170) p.vuR[o.r] = 1; o.av = borne((o.av || 0) + (k ? dt / 1.05 : -dt * 1.5), 0, 1); if (o.av >= 1) { this.ev(pr.id, { t: 'prends', k: o.a, n: o.n, r: o.r, w: o.w }); this.ote(o, pr); } }
      else if (o.k === 'sceau' && !o.on) this.majSceau(o, k, dt);
      else if (o.k === 'balise' && !o.on) { o.av = borne((o.av || 0) + (k ? k * dt / .6 : -dt * .5), 0, 1); if (o.av >= 1) { o.on = this.T || .1; pr.balN = (pr.balN || 0) + 1; this.maj(o); this.fx('balise', o.x, o.y); this.tous({ t: 'msg', k: 'balise', p: pr.id }); } }
      else if (o.k === 'porte' && !this.cou) { const libre = !this.ferme && !this.objets.some(q => q.k === 'sceau' && !q.on); /* chez les maîtres, seuls les joueurs décident de descendre, jamais un bot */ const hu = this.mode === 'maitres' && this.j.some(p => !p.robot); if (libre && this.j.some(p => !p.tombe && !(hu && p.robot) && dist(p.x, p.y, o.x, o.y) < 85)) { /* en équipe : décompte de 2,5 vraies secondes, affiché chez tout le monde */ if (!o.av && this.nb > 1) this.tous({ t: 'fx', k: 'compte', x: o.x, y: o.y }); o.av = (o.av || 0) + dt / (this.nb > 1 ? 2.5 * VIT : .7); if (o.av >= 1) { this.descendre(o); return; } } else o.av = 0; }
    }
  }
  /* note de chacun pour l'étage : 0 = C, 1 = B, 2 = A, 3 = S (pas touché), 4 = S+ (et rapide), 5 = parfait (et trois esquives ou parades parfaites) */
  noter() { const L = this.L, vite = this.tEt < (28 + L.n * L.m * .55), l = []; for (const p of this.j) { const N = p.nt0 || { r: 0, f: 0 }, d = ((p.recu || 0) - N.r) / p.pvm, f = (p.parfT || 0) - N.f; const n = d > .6 || p.tombe ? 0 : d > .25 ? 1 : d > 0 ? 2 : !vite ? 3 : f < 3 ? 4 : 5; p.sf = n >= 3 ? (p.sf || 0) + 1 : 0; p.maxSf = Math.max(p.maxSf || 0, p.sf); p.nParf = (p.nParf || 0) + (n === 5 ? 1 : 0); this.pts += n * n * 12 * this.prof / this.nb; l.push([p.id, n, p.sf]); } this.tous({ t: 'note', l }); }
  descendre(o) { if (this.mode !== 'tuto') this.noter(); this.gagne(valEtage(this.prof) * RENTE.fin); this.verser(); this.pts += 500 * this.prof + Math.round(Math.max(0, 120 - this.tEt)) * 3; if (this.mode === 'tuto') return this.fin('tuto'); if (this.prof % 3 === 0) this.secours = Math.min(this.D.sans ? 1 : 2, this.secours + 1); this.lieu = o.lieu; this.etage(); }
  ote(o, p) { this.objets.splice(this.objets.indexOf(o), 1); this.tous({ t: 'ote', id: o.id }); if (p) this.fx('pris', o.x, o.y, { o: o.k, r: o.r, p: p.id }); }
  maj(o) { this.tous({ t: 'maj', o: { id: o.id, on: o.on, act: o.act, c: o.c, de: o.de } }); }
  /* deux armes au sol ne sont jamais au même endroit : on peut toujours se tenir près d'une seule */
  ecarter(o) { const l = this.objets.filter(q => q.k === 'arme' && q !== o), L = this.L, bon = (x, y) => l.every(q => dist(q.x, q.y, x, y) >= 130); if (bon(o.x, o.y)) return; const a0 = this.hz.n() * TAU; for (const r of [100, 135, 170, 210, 260]) for (let i = 0; i < 16; i++) { const q = { x: o.x + Math.cos(a0 + i * TAU / 16) * r, y: o.y + Math.sin(a0 + i * TAU / 16) * r }; if (q.x < MUR || q.y < MUR || q.x > L.n * PAS || q.y > L.m * PAS || L.solide(tuile(q.x), tuile(q.y)) || !L.vue(o.x, o.y, q.x, q.y)) continue; L.pousse(q, 22); if (bon(q.x, q.y)) { o.x = q.x; o.y = q.y; return; } }
    /* recoin trop petit : la case voisine la plus proche à pied */ const F = this.fluxDe(o), c = []; for (let l = 0; l < L.m; l++) for (let k = 0; k < L.n; k++) c.push([F[L.id(k, l)], k, l]); for (const [, k, l] of c.sort((a, b) => a[0] - b[0])) { const q = { x: centre(k), y: centre(l) }; L.pousse(q, 22); if (bon(q.x, q.y)) { o.x = q.x; o.y = q.y; return; } } }
  ajoute(o) { if (o.k === 'arme' && !o.a) return; o.id = this.nid++; this.L.pousse(o, 22); if (o.k === 'arme') this.ecarter(o); this.objets.push(o); this.tous({ t: 'plus', o }); }
  /* un cœur soigne davantage celui qui souffre le plus : peu de vie, ou beaucoup plus de coups reçus et de chutes que les autres */
  soinDe(p) { const manque = 1 - p.pv / p.pvm, dur = q => (q.recu || 0) + (q.chutes || 0) * 60; let e = 0; if (this.nb > 1) { const l = this.j.filter(q => q !== p), m = l.reduce((s, q) => s + dur(q), 0) / l.length; e = borne((dur(p) + 60) / (m + 60) - 1, 0, 1); } return Math.round((34 + 36 * manque + 50 * e) * p.pvm / PV_J); }

  /* ───── sceaux : à maintenir, à garder (rester dans le cercle), ou de sang (tuer autour) ───── */
  majSceau(o, k, dt) {
    const duo = this.nb - 1, ty = o.ty || 0, dur = this.mode !== 'tuto';
    if (!ty || !o.act) { o.av = borne((o.av || 0) + (k ? k * dt / (ty ? .8 : this.mode === 'tuto' ? 1.2 : 2) : -dt * .5), 0, 1); if (o.av < 1) return; if (!ty) return this.allumer(o); o.act = 1; o.av = 0; o.tS = 3.5; this.maj(o); this.fx('assaut', o.x, o.y, { ty }); for (let i = 0; i < 1 + (duo > 1 ? 1 : 0); i++) this.failleVers(o, dur ? 1.9 + this.pN * .34 : 1.3, dur && !i && this.force > 3 ? this.hz.ent(1, 6) : 0); return; }
    o.tS -= dt;
    if (ty === 1) { let n = 0; for (const p of this.j) if (!p.tombe && dist(p.x, p.y, o.x, o.y) < 120) n++; o.av = borne(o.av + (n ? dt / (dur ? 9 : 7) * (1 + .35 * (n - 1)) : dur ? -dt * .05 : 0), 0, 1); if (o.tS <= 0) { o.tS = n ? dur ? 3 : 3.5 : 7; if (this.mo.filter(m => !m.dort && dist(m.x, m.y, o.x, o.y) < 500).length < 7 + 2 * duo) this.failleVers(o, dur ? 1.4 + this.pN * .29 : 1.2); } }
    else if (o.tS <= 0 && this.mo.filter(m => !m.dort && dist(m.x, m.y, o.x, o.y) < 430).length < 3 + duo) { o.tS = 2.6; o.nA = (o.nA || 0) + 1; this.failleVers(o, 1.7 + this.pN * .31, dur && o.nA % 3 === 0 ? this.hz.ent(1, 6) : 0); }
    if (o.av >= 1) this.allumer(o);
  }
  allumer(o) {
    o.on = this.T || .1; this.maj(o); this.pts += 60 * this.prof; this.fx('sceau', o.x, o.y); const reste = this.sceaux - this.objets.filter(q => q.k === 'sceau' && q.on).length; this.tous({ t: 'msg', k: reste ? 'sceau' : 'ouvert', n: this.sceaux - reste, m: this.sceaux });
    if (!reste) { this.montrePortes(); this.ecroule(); } if (this.mode !== 'tuto' && !o.ty && this.prof > 1) this.failleVers(o, 1.7 + this.pN * .36);
  }
  /* la porte s'ouvre dans le sol juste à côté du maître vaincu, à l'écart des joueurs et du butin */
  ouvreAntre(m) {
    let b = null, bn = -1e9; for (const r of [150, 185, 220]) for (let i = 0; i < 16; i++) { const a = i * TAU / 16, q = { x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r }; if (this.L.solide(tuile(q.x), tuile(q.y)) || !this.L.vue(m.x, m.y, q.x, q.y)) continue; this.L.pousse(q, 48); const v = Math.min(...this.j.map(p => p.tombe ? 999 : dist(p.x, p.y, q.x, q.y)), 170) + Math.min(130, ...this.objets.map(o => dist(o.x, o.y, q.x, q.y))) - dist(m.x, m.y, q.x, q.y) * .5; if (v > bn) { bn = v; b = q; } }
    const q = b || { x: m.x, y: m.y }; this.ajoute({ k: 'porte', lieu: 'antre', ouv: 0, x: q.x, y: q.y }); this.fx('sceau', q.x, q.y);
  }
  montrePortes() { const l = []; for (const q of this.objets) if (q.k === 'porte') { const i = this.L.id(caseDe(q.x), caseDe(q.y)); if (!this.vu[i]) { this.vu[i] = 1; l.push(i); } } if (l.length) this.tous({ t: 'vu', l }); }

  /* ───── pression : des vagues de plus en plus fortes tant qu'on reste à l'étage ───── */
  pression(dt) {
    if (!this.vivants().length) return; const F = LIEUX[this.lieu]; this.tVag -= dt; if (this.tVag > 0) return; const P = this.pN, n = ++this.nVag; if (n === (this.D.traque || 5) && !this.ferme && (this.desc)) this.traque = 1;
    this.tVag = Math.max(15, 30 - P * .7 - n * .8) / (F.vagues || 1) / (this.a('vagues') ? 1.7 : 1) / Math.sqrt(this.D.nb) * (this.ferme ? 1.6 : 1);
    if (this.mo.filter(m => !m.dort).length > 8 + 5 * this.nb) return; this.tous({ t: 'msg', k: 'vague', n });
    let b = (1.8 + P * .46) * (1 + .3 * (n - 1)) * this.nbF * this.D.nb * (this.ferme ? .5 : 1); const k = Math.min(3, 1 + Math.floor(n / 2) + (this.nb > 1 ? 1 : 0)); for (let i = 0; i < k; i++) this.failleVers(this.hz.choix(this.vivants()), b / k, i === 0 && n >= 4 ? this.hz.ent(1, 6) : 0);
  }
  /* revenir dans un couloir déjà vidé n'est jamais gratuit */
  embuscades() {
    for (const p of this.vivants()) { const i = this.L.id(Math.min(this.L.n - 1, caseDe(p.x)), Math.min(this.L.m - 1, caseDe(p.y))); if (p.caseE === i) continue; p.caseE = i; const v = this.visT[i]; this.visT[i] = this.T; if (v === undefined || this.T - v < 14) continue;
      if (this.T - (this.tEmb || -9) > 5 && this.hz.chance(Math.min(.45, .12 + this.pN * .02) * this.D.nb) && this.mo.filter(m => !m.dort).length < 6 + 4 * this.nb) { this.tEmb = this.T; this.failleVers(p, 1 + this.force * .17); } }
  }
  /* faille : un cercle violet s'ouvre une seconde avant que les monstres en sortent */
  failleVers(c, budget, el) {
    const L = this.L, D = this.fluxDe(c), l = [], viv = this.vivants(); for (let i = 0; i < D.length; i++) if (D[i] >= 1 && D[i] <= 3) { const x = centre(i % L.n), y = centre(Math.floor(i / L.n)); if (!viv.some(q => dist(q.x, q.y, x, y) < 150)) l.push(i); }
    if (!l.length) return; const i = this.hz.choix(l); this.faille(centre(i % L.n), centre(Math.floor(i / L.n)), budget, el);
  }
  faille(x, y, budget, el) {
    if (this.mo.filter(m => !m.dort).length > 9 + 5 * this.nb) return;
    this.fx('faille', x, y); const L = this.L; this.plus.push({ t: 1.1, f: () => { if (this.L !== L) return; const av = this.mo.length; if (el) { const F = LIEUX[this.lieu].p, ok = Object.keys(F).filter(k => MONSTRES[k].prof <= this.app && !['nuee', 'mimic', 'jumeau', 'sangsue', 'voleur'].includes(k)); this.creer(ok.length ? this.hz.choix(ok) : 'rampant', x, y, { el }); } this.groupe({ c: caseDe(x), l: caseDe(y) }, budget, this.hz); for (const m of this.mo.slice(av)) { m.dort = 0; m.chasse = 1; m.cd = Math.max(m.cd, .5); } } });
  }
  /* pièges contre monstres : on peut les attirer dedans */
  majPieges(dt) {
    if (!this.pieges.length) return; const fo = this.pieges.map(q => formePiege(q, this.T)).filter(f => f.on);
    for (const m of this.mo.slice()) { if ((m.tP = (m.tP || 0) - dt) > 0 || m.dort || m.nt || m.k === 'veilleur') continue; for (const f of fo) if (Math.abs(f.x - m.x) < 900 && Math.abs(f.y - m.y) < 900 && zoneM(f, m)) { m.tP = .7; this.frapper(m, 30 * (this.mode === 'infini' ? this.kPv : 1 + .12 * (this.force - 1)), null, { x: f.x, y: f.y, kb: 120, zone: 1 }); break; } }
  }
  /* fléau : une vraie boule qui a son poids ; ses dégâts viennent de sa vitesse */
  majFleaux(dt) {
    for (const p of this.j) for (let i = 0; i < 3; i++) {
      const A = p.armes[i], id = 'f' + p.id + i; let b = this.tirs.find(q => q.id === id); if (!A || A.k !== 'fleau' || p.tombe) { if (b) b.vie = 0; continue; }
      if (!b) { b = { id, r: 17, ami: 1, k: 'boule', p: p.id, x: p.x, y: p.y, vx: 0, vy: 0, vie: 1, reb: 0, perce: true, tM: new Map() }; this.tirs.push(b); } b.vie = 1; if (dist(b.x, b.y, p.x, p.y) > 420) { b.x = p.x; b.y = p.y; b.vx = b.vy = 0; }
      const l = p.h[i].t ? 136 : 52, tx = p.x + Math.cos(p.a) * l, ty = p.y + Math.sin(p.a) * l, k = p.h[i].t ? 62 : 90, f = p.h[i].t ? 3.1 : 9; b.vx += ((tx - b.x) * k - b.vx * f) * dt; b.vy += ((ty - b.y) * k - b.vy * f) * dt; let v = Math.hypot(b.vx, b.vy); if (v > 1500) { b.vx *= 1500 / v; b.vy *= 1500 / v; v = 1500; } b.x += b.vx * dt; b.y += b.vy * dt; if (this.L.pousse(b, b.r)) { b.vx *= .9; b.vy *= .9; }
      const D = ARMES.fleau.dmg * valArme(A) * forceJ(p); if (v > 260) for (const m of this.mo.slice()) if ((b.tM.get(m.id) || 0) < this.T && dm(m, b.x, b.y) < b.r + m.r) { b.tM.set(m.id, this.T + .24); if (b.tM.size > 80) b.tM.clear(); this.frapper(m, D * v / 520, p, { k: 'fleau', w: A.w, x: b.x - b.vx * .03, y: b.y - b.vy * .03, kb: v * .25, crit: v > 900 }); }
    }
  }
  /* point du fil le plus proche d'un monstre : sa place entre 0 et 1, ou rien s'il ne touche pas */
  surFil(m0, x, y, X, Y, e) { let b = null; for (const q of parties(m0) || [m0]) { const u = this.surFil1(q, x, y, X, Y, e); if (u !== null && (b === null || u < b)) b = u; } return b; }
  surFil1(m, x, y, X, Y, e) { const dx = X - x, dy = Y - y, l = dx * dx + dy * dy || 1, u = borne(((m.x - x) * dx + (m.y - y) * dy) / l, 0, 1); return dm(m, x + dx * u, y + dy * u) < m.r + e ? u : null; }
  /* fil tranchant (balayage) et gant magnétique (attraction) */
  majFils(dt) {
    for (const b of this.tirs) if (b.k === 'ancre' && !b.adv) {
      const p = this.j.find(q => q.id === b.p), A = p && p.armes.find(a => a && a.k === 'fil'); if (!A || p.tombe || dist(p.x, p.y, b.x, b.y) > ARMES.fil.portee) { b.vie = 0; continue; }
      const F = b.F = b.F || { x: p.x, y: p.y, t: 0, vx: 0, vy: 0, tM: new Map() }; F.t += dt; if (F.t > .066) { F.vx = (p.x - F.x) / F.t; F.vy = (p.y - F.y) / F.t; F.x = p.x; F.y = p.y; F.t = 0; } if (!this.L.vue(p.x, p.y, b.x, b.y)) continue;
      const l = dist(p.x, p.y, b.x, b.y) || 1, nx = -(b.y - p.y) / l, ny = (b.x - p.x) / l, v = Math.abs(F.vx * nx + F.vy * ny), D = ARMES.fil.dmg * valArme(A) * forceJ(p); if (l < 30) continue;
      for (const m of this.mo.slice()) { if (m.nt || (F.tM.get(m.id) || 0) > this.T) continue; const u = this.surFil(m, p.x, p.y, b.x, b.y, 4); if (u === null) continue; const w = v * (1 - u * .7) + Math.abs((m.vx || 0) * nx + (m.vy || 0) * ny) * .3; F.tM.set(m.id, this.T + .26); this.frapper(m, D * (.45 + Math.min(3.4, w / 210)), p, { k: 'fil', w: A.w, x: m.x - nx * 30, y: m.y - ny * 30, crit: w > 480, kb: 20 }); }
    }
    for (const p of this.j) if (!p.tombe) p.armes.forEach((A, i) => { if (!A || A.k !== 'aimant' || !p.h[i].t) return; for (const m of this.mo) { const d = dist(m.x, m.y, p.x, p.y); if (m.r < 23 && !m.nt && !m.dort && d < 270 && d > 80 && Math.abs(angDiff(p.a, Math.atan2(m.y - p.y, m.x - p.x))) < .85 && this.L.vue(p.x, p.y, m.x, m.y)) { m.vx -= (m.x - p.x) / d * 900 * dt; m.vy -= (m.y - p.y) / d * 900 * dt; } } for (const b of this.tirs) if (!b.ami && dist(b.x, b.y, p.x, p.y) < 230 && Math.abs(angDiff(p.a, Math.atan2(b.y - p.y, b.x - p.x))) < 1.25) { const a = Math.atan2(b.vy, b.vx), v = Math.hypot(b.vx, b.vy), n = a + borne(angDiff(a, Math.atan2(p.y - b.y, p.x - b.x)), -6 * dt, 6 * dt); b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v; } });
  }
  mortSpeciale(m) {
    if (m.k === 'gelee') for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + m.a; const q = this.creer('geleton', m.x + Math.cos(a) * 16, m.y + Math.sin(a) * 16, { chasse: 1, cd: .5 }); this.pousserM(q, m.x, m.y, 260); }
    if (m.k === 'jumeau') { const q = this.mo.find(q => q.id === m.lien); if (q && !(q.deuil > 0)) q.deuil = 4; }
    if (m.el === 3) this.danger({ x: m.x, y: m.y, r: 118, t: .75, dmg: this.dg(null, 30), k: 'explo', mo: 60 * (this.mode === 'infini' ? this.kPv : 1 + .15 * this.force) });
    if (this.a('explosif') && !MONSTRES[m.k].boss && m.el !== 3 && m.k !== 'geleton' && m.k !== 'oeuf') this.danger({ x: m.x, y: m.y, r: 78, t: .7, dmg: this.dg(null, 17), k: 'explo' });
    if (m.k === 'necro') for (const q of this.mo.slice()) if (q.par === m.id) this.tuerSec(q);
    for (const o of this.objets) if (o.k === 'sceau' && o.ty === 2 && o.act && !o.on && dist(o.x, o.y, m.x, m.y) < 430) o.av = Math.min(1, (o.av || 0) + 1 / o.nd);
  }

  vagues(dt) {
    this.tErr -= dt; if (this.tErr <= 0 && this.mo.length < 14 + 9 * this.nb) { this.tErr = Math.max(1.4, 5.6 - (this.T + this.avV) / 75 - 1.5 * Math.exp(-this.T / 30)) / (this.nbF * .93 * this.D.nb); const L = this.L, D = this.fluxDe(this.lant), l = []; for (let i = 0; i < D.length; i++) if (D[i] >= 4 && D[i] < 9999) l.push(i); const i = this.hz.choix(l), av = this.mo.length; this.groupe({ c: i % L.n, l: Math.floor(i / L.n) }, .95 + (this.T + this.avV) / 88, this.hz); for (const m of this.mo.slice(av)) { m.dort = 0; m.chasse = 1; m.flamme = this.hz.chance(.5) && m.k !== 'ombre' && m.k !== 'voleur'; } }
    if (this.T > 75 && !this.b1 || this.T > 75 + 90 * (this.b1 || 0)) { this.b1 = (this.b1 || 0) + 1; const L = this.L, b = this.creer(this.ordB[(this.b1 - 1) % this.ordB.length], centre(0), centre(0), { lent: this.lentB(this.b1 - 1) }); b.pv = b.pvm = Math.round(b.pvm * .5 * (1 + .6 * (this.nb - 1))); this.tous({ t: 'msg', k: 'maitre' }); }
    this.tObj -= dt; if (this.tObj <= 0) { this.tObj = 14 / (1 + .3 * (this.nb - 1)); this.nObj = (this.nObj || 0) + 1; if (this.objets.length < 9) { const L = this.L, k = this.nObj % 9 === 4 ? 'arme' : this.nObj % 4 !== 2 ? 'huile' : 'coeur', x = centre(this.hz.ent(0, L.n - 1)), y = centre(this.hz.ent(0, L.m - 1)); this.ajoute({ k, x, y, ...(k === 'arme' ? this.tireA(this.hz, this.nivA, 1, 1.5) : {}) }); } }
  }

  /* ───── actions des joueurs ───── */
  action(p, a) {
    if (a.t === 'fx' && a.k === 'mal') { p.recu = (p.recu || 0) + a.v; p.cb = 0; }
    if (a.t === 'prend') { const k = a.k || 'disque', b = this.tirs.find(q => q.k === k && q.p === p.id); if (b) b.vie = 0; if (a.v) this.fx('attrape', p.x, p.y, { v: a.v, de: p.id, o: k }); return; }
    if (a.t === 'pouv') return this.pouvoir(p, a);
    if (a.t === 'fx') this.tous({ t: 'fx', de: p.id, k: a.k, x: a.x, y: a.y, a: a.a, v: a.v });
    else if (a.t === 'att') { this.tous({ t: 'coup', de: p.id, i: a.i, k: a.k, x: a.x, y: a.y, a: a.a, ch: a.ch, v: a.v, b: a.b, pf: a.pf, s: a.s, rip: a.rip, ph: a.ph }); this.attaque(p, a); }
    else if (a.t === 'fusee') { this.fus.push({ id: this.nid++, x: a.x, y: a.y, vx: Math.cos(a.a) * 720, vy: Math.sin(a.a) * 720, t: 14, c: p.coul }); this.tous({ t: 'fx', k: 'fusee', x: a.x, y: a.y }); }

    else if (a.t === 'parfait') { this.st.parf++; p.parfT = (p.parfT || 0) + 1; if (a.d) p.divT = (p.divT || 0) + 1; this.pts += (a.d ? 50 : 5) * this.prof; this.tous({ t: 'fx', k: 'parfait', x: a.x, y: a.y, de: p.id, v: a.d ? 1 : 0 }); }
    else if (a.t === 'renvoi') { const b = this.tirs.find(q => q.id === a.id); if (b) this.renvoyer(b, a.a, p); }
    else if (a.t === 'mange') { const b = this.tirs.find(q => q.id === a.id); if (b) b.vie = 0; }
    else if (a.t === 'sursaut') { if (p.buf) p.buf.sursaut = 0; this.fx('secours', p.x, p.y); for (const m of this.mo) if (dist(m.x, m.y, p.x, p.y) < 200) { this.pousserM(m, p.x, p.y, 420); m.eto = Math.max(m.eto, .8); } }
    else if (a.t === 'contact') { const m = this.mo.find(q => q.id === a.m); if (m) { if (actif(this, p, 'epines')) this.frapper(m, p.epD || 60, p, { x: p.x, y: p.y, pou: 1, zone: 1, crit: 1, kb: 320, eto: .4 }); if (m.k === 'statue') { m.fr = 0; m.eto = 1.2; } if (m.k === 'voleur' && !m.butin) this.vole(m, p); if (m.k === 'sangsue' && a.ok) { this.tuerSec(m); this.ev(p.id, { t: 'sang' }); this.fx('accroche', p.x, p.y); } } }
    else if (a.t === 'jette') this.ajoute({ k: 'arme', a: a.a, n: a.n, r: a.r, w: a.w, x: p.x, y: p.y, de: p.id });
    else if (a.t === 'tombe') { p.relP = null; p.perT = 0; p.chutes = (p.chutes || 0) + 1; this.fx('tombe', p.x, p.y); this.tous({ t: 'msg', k: 'tombe', p: p.id }); if (p.or) { const v = Math.floor(p.or / 2); p.or = 0; if (v) this.ajoute({ k: 'or', v, x: p.x, y: p.y }); } }
  }
  renvoyer(b, a, p) { const v = Math.hypot(b.vx, b.vy) * 1.7; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.ami = 1; b.p = p.id; b.dmg = b.dmg * 3 * Math.max(...p.armes.map(valArme)) * forceJ(p) / this.D.dmg / (this.mode === 'infini' ? this.kDg : 1); b.vie = 2; b.touches = null; this.fx('renvoi', b.x, b.y); }
  attaque(p, a) {
    const W = ARMES[a.k], N = multArme(a) * (a.b || 1) * (a.f || 1), D = W.dmg * N, L = this.L, dx = Math.cos(a.a), dy = Math.sin(a.a);
    a.pw = a.w; const T0 = o => this.tir({ ami: 1, p: p.id, w: a.w, x: a.x, y: a.y, ...(a.pou ? { pou: 1 } : null), ...o }); const voit = m => vueM(L, m, a.x, a.y) || dm(m, a.x, a.y) < m.r + 24;
    const arc = (po, ar, f) => { for (const m of this.mo.slice()) { if (dansArc(m, a.x, a.y, a.a, po, ar) && voit(m)) f(m); } };
    const renv = (po, ar) => { for (const b of this.tirs) if (!b.ami && dist(b.x, b.y, a.x, a.y) < po + 14 && Math.abs(angDiff(a.a, Math.atan2(b.y - a.y, b.x - a.x))) < ar / 2 + .2) this.renvoyer(b, a.a, p); };
    switch (a.k) {
      case 'dagues': arc(W.portee, W.arc, m => { const dos = Math.abs(angDiff(m.a, Math.atan2(m.y - a.y, m.x - a.x))) < 1.15; this.frapper(m, D * (dos ? 2.5 : 1), p, { ...a, crit: dos, kb: 50 }); }); break;
      case 'epee': arc(W.portee, W.arc, m => this.frapper(m, D, p, { ...a, kb: 190 })); renv(W.portee, W.arc); break;
      case 'bouclier': arc(W.portee, W.arc, m => this.frapper(m, D + (a.s || 0) * 45 * N, p, { ...a, crit: a.s > 0, kb: 330, eto: .4 })); renv(W.portee, W.arc); break;
      case 'lance': { const l = Math.min(W.portee, L.rayon(a.x, a.y, dx, dy, W.portee).d); for (const m of this.mo.slice()) { const u = surLigne(m, a.x, a.y, dx, dy, l, W.larg / 2, -4); if (u !== null && voit(m)) { const pt = u > W.portee * .66; this.frapper(m, D * (pt ? 1.6 : 1), p, { ...a, crit: pt, kb: 150 }); } } break; }
      case 'marteau': { const R = 62 + 62 * a.ch, x = a.x + dx * 58, y = a.y + dy * 58; for (const m of this.mo.slice()) if (dm(m, x, y) < R + m.r && voit(m)) this.frapper(m, D * (.45 + 1.75 * a.ch * a.ch), p, { ...a, crit: a.ch >= 1, kb: 240, eto: .5 + a.ch * .9 }); if (a.ch > .6) this.casser(x, y, R); break; }
      case 'arc': { const v = 620 + 720 * a.ch; T0({ k: 'fleche', vx: dx * v, vy: dy * v, r: 6, dmg: D * (.6 + 2.6 * a.ch * a.ch) * (a.pf ? 1.5 : 1), perce: a.ch >= 1, crit: a.pf, vie: 1.6 }); break; }
      case 'ricochet': T0({ k: 'carreau', vx: dx * 760, vy: dy * 760, r: 6, dmg: D, reb: 5, bonus: 1.5, vie: 3 }); break;
      case 'boomerang': T0({ k: 'boomerang', vx: dx * 640, vy: dy * 640, r: 15, dmg: D, perce: true, vie: 2.4, al: .42, reb: 0 }); break;
      case 'bombes': { let v = Math.min(a.v || 200, Math.max(20, L.rayon(a.x, a.y, dx, dy, 400).d - 12)); this.danger({ ami: 1, x: a.x + dx * v, y: a.y + dy * v, r: 98, t: .42, d: .05, k: 'bombe', casse: 1, mo: D, pj: p.id, pw: a.w }); break; }
      case 'flammes': arc(W.portee, W.arc, m => { m.brul = 2; m.brulD = 7 * N; m.brulP = p.id; this.frapper(m, D, p, { ...a, kb: 12, doux: 1 }); }); break;
      case 'foudre': { let b = null, bn = 1e9; for (const m of this.mo) { if (m.dort && m.k === 'mimic') continue; const d = dist(a.x, a.y, m.x, m.y), da = Math.abs(angDiff(a.a, Math.atan2(m.y - a.y, m.x - a.x))); if (d < W.portee + m.r && da < .75 && voit(m) && d + da * 260 < bn) { bn = d + da * 260; b = m; } } const pts = [[a.x, a.y]], deja = new Set(); let k = 0; while (b && k < 4) { deja.add(b); pts.push([Math.round(b.x), Math.round(b.y)]); const o = b; const mouille = L.eau[L.id(caseDe(o.x), caseDe(o.y))]; b = null; bn = 190; for (const m of this.mo) if (!deja.has(m) && dist(m.x, m.y, o.x, o.y) < bn && L.vue(o.x, o.y, m.x, m.y)) { bn = dist(m.x, m.y, o.x, o.y); b = m; } this.frapper(o, D * (1 - .12 * k) * (mouille ? 1.6 : 1), p, { ...a, crit: !!mouille, kb: 30 }); k++; } if (pts.length === 1) { const r = L.rayon(a.x, a.y, dx, dy, W.portee).d; pts.push([Math.round(a.x + dx * r), Math.round(a.y + dy * r)]); } this.tous({ t: 'eclair', l: pts }); break; }
      case 'chaine': { let b = null, bu = 1e9; for (const m of this.mo) { const u = surLigne(m, a.x, a.y, dx, dy, a.v, 14); if (u !== null && u < bu) { bu = u; b = m; } } if (b) { this.frapper(b, D, p, { ...a, eto: .45 }); if (b.pv > 0 && b.r < 26) { b.tire = { x: a.x + dx * (b.r + 34), y: a.y + dy * (b.r + 34), t: .35 }; } } break; }
      case 'faux': for (const m of this.mo.slice()) { const d = parties(m) ? Math.max(dm(m, a.x, a.y), W.r0) : dist(a.x, a.y, m.x, m.y); if (d < W.portee + m.r && d > W.r0 - m.r * .4 && voit(m)) this.frapper(m, D, p, { ...a, crit: d > 118, kb: 60 }); } break;
      case 'katana': { const l = a.v + R_J * 2, c = .4 + .6 * a.ch; for (const m of this.mo.slice()) { const u = surLigne(m, a.x, a.y, dx, dy, l, W.larg / 2, -1); if (u !== null && voit(m)) this.frapper(m, D * c * (a.pf ? 1.4 : 1), p, { ...a, crit: a.pf, x: m.x - dx * 30, y: m.y - dy * 30, kb: 40 }); } break; }
      case 'tambour': arc(W.portee, TAU, m => this.frapper(m, D * (.7 + .15 * Math.min(12, a.s)), p, { ...a, crit: a.s >= 6, kb: 70 + Math.min(120, a.s * 8) })); break;
      case 'aiguille': { const l = a.v; for (const m of this.mo.slice()) { if (m.nt && m.k !== 'duelliste') continue; const u = surLigne(m, a.x, a.y, dx, dy, l, W.larg / 2); if (u !== null) this.frapper(m, D * (a.ch < 1 ? .3 : 1) * (.35 + u / 620 * 2.4) * (a.pf ? 1.35 : 1), p, { ...a, crit: a.pf || u > 420, kb: 200 }); } break; }
      case 'disque': T0({ k: 'disque', vx: dx * 600, vy: dy * 600, r: 16, dmg: D * (1 + .25 * Math.min(DISQUE_MAX, a.s || 0)), perce: true, reb: 99, vie: 3.1, crit: a.s >= 4 }); break;
      case 'lamevol': if (!a.ph) { const v = 900, t = a.v / v; T0({ k: 'lamevol', vx: dx * v, vy: dy * v, r: 12, dmg: D * .5, perce: true, vie: 1.55, colle: t }); break; } for (const b of this.tirs) if (b.k === 'lamevol' && b.p === p.id) b.vie = 0; arc(102, TAU, m => this.frapper(m, D * (1 + a.v / 210), p, { ...a, crit: a.v > 320, kb: 150 })); break;
      case 'rapiere': if (a.rip) { arc(165, 1.7, m => this.frapper(m, D * 7 * (1 + .15 * a.s), p, { ...a, crit: 1, kb: 240, eto: .6 })); renv(165, 1.7); } else arc(W.portee, W.arc, m => this.frapper(m, D, p, { ...a, kb: 60 })); break;
      case 'fouet': { const l = a.v, x = a.x + dx * l, y = a.y + dy * l; for (const m of this.mo.slice()) { if (dm(m, x, y) < 30 + m.r && voit(m)) { this.frapper(m, D * 3, p, { ...a, crit: 1, kb: 120, eto: .25 }); continue; } const u = surLigne(m, a.x, a.y, dx, dy, l - 9, 9); if (u !== null && voit(m)) this.frapper(m, D * .6, p, { ...a, kb: 40 }); } renv(l, .3); break; }
      case 'javelot': for (const b of this.tirs) if (b.k === 'javelot' && b.p === p.id) b.vie = 0; T0({ k: 'javelot', vx: dx * 1050, vy: dy * 1050, r: 9, dmg: D * (1 + .2 * a.s), perce: true, vie: 5.1, colle: .46, crit: a.s >= 3 }); break;
      case 'fronde': T0({ k: 'pierre', vx: dx * (560 + 560 * a.ch), vy: dy * (560 + 560 * a.ch), r: 9, dmg: D * (a.pf ? 1.6 * (1 + .2 * a.s) : .7 + .5 * a.ch), perce: a.pf, crit: a.pf, vie: 1 }); break;
      case 'fil': { const b = this.tirs.find(q => q.k === 'ancre' && q.p === p.id); if (!b) { T0({ k: 'ancre', vx: 0, vy: 0, r: 9, dmg: 0, vie: 9, colle: 0 }); break; } if (a.ph) { b.vie = 0; if (L.vue(a.x, a.y, b.x, b.y)) { for (const m of this.mo.slice()) if (this.surFil(m, a.x, a.y, b.x, b.y, 14) !== null) this.frapper(m, D * 2.4, p, { ...a, crit: 1, kb: 90, eto: .3 }); this.fx('fil', a.x, a.y, { l: Math.round(dist(a.x, a.y, b.x, b.y)), a: Math.atan2(b.y - a.y, b.x - a.x) }); } } break; }
      case 'revolver': T0({ k: 'balle', vx: dx * 1250, vy: dy * 1250, r: 5, dmg: D * (a.s ? 1.6 : 1), crit: !!a.s, vie: .55 }); break;
      case 'aimant': arc(W.portee, W.arc, m => this.frapper(m, D * (.35 + .85 * a.ch), p, { ...a, crit: a.s > 2, kb: 180 + 260 * a.ch, eto: a.ch >= 1 ? .4 : 0 })); for (let i = 0; i < a.s; i++) { const g = a.a + (i - (a.s - 1) / 2) * .13; T0({ k: 'eclat', vx: Math.cos(g) * 900, vy: Math.sin(g) * 900, r: 8, dmg: D * 1.5, perce: true, crit: 1, vie: 1.1 }); } break;
      case 'lucioles': for (let i = 0; i < 3; i++) { const g = a.a + (i - 1) * .7; T0({ k: 'luciole', vx: Math.cos(g) * 330, vy: Math.sin(g) * 330, r: 7, dmg: D, vie: 1.9, cher: 7 }); } break;
      case 'givre': T0({ k: 'givre', vx: dx * 640, vy: dy * 640, r: 9, dmg: D, vie: .8, froid: D }); break;
      case 'griffes': arc(W.portee, W.arc, m => this.frapper(m, D, p, { ...a, kb: 40 })); break;
      case 'poings': arc(W.portee, W.arc, m => { if (this.T - (p.cbT ?? -9) > 1) p.cb = 0; p.cb = (p.cb || 0) + 1; p.cbT = this.T; this.frapper(m, D * (1 + .08 * Math.min(20, p.cb)), p, { ...a, crit: p.cb >= 10, kb: 25 }); }); break;
      case 'toupie': T0({ k: 'toupie', vx: dx * 420, vy: dy * 420, r: 15, dmg: D, perce: true, reb: 14, vie: 7 }); break;
      case 'tromblon': for (let i = 0; i < 8; i++) { const g = a.a + (i - 3.5) * .085, v = 1050 * this.hz.entre(.85, 1.1); T0({ k: 'plomb', vx: Math.cos(g) * v, vy: Math.sin(g) * v, r: 5, dmg: D, vie: .22 }); } break;
      case 'lentille': { const c = 1 + 3 * a.ch, l = a.v; let b = null, bu = 1e9; for (const m of this.mo) { if (m.nt && m.k !== 'duelliste') continue; const u = surLigne(m, a.x, a.y, dx, dy, l, W.larg / 2); if (u !== null && u < bu) { bu = u; b = m; } } if (b) this.frapper(b, D * c, p, { ...a, crit: a.ch > .7, doux: 1, kb: 5 }); break; }
      case 'mines': { const l = this.objets.filter(o => o.k === 'mine' && o.p === p.id); if (l.length >= 5) this.ote(l[0]); this.ajoute({ k: 'mine', x: a.x, y: a.y, p: p.id, d: D, w: a.w, c: p.coul }); break; }
    }
  }
  frapper(m, d, p, o = {}) {
    /* un même sort s'essouffle au-delà de six monstres touchés : il reste très fort dans une foule, sans la vider d'un coup */
    if (o.pou && p && !o.fil) { const s = p.pouS = p.pouS || new Set(); s.add(m.id); if (s.size > 6) d *= Math.sqrt(6 / s.size); }
    if (m.pv <= 0) return; if (m.k === 'veilleur') { this.fx('inv', m.x, m.y); return; }
    if (m.nt && m.k !== 'duelliste') { if (!o.doux) this.fx('inv', m.x, m.y); return; }
    /* contre un maître : aucun sort ne peut le vider à lui seul, et les armes se valent à peu près */
    const chef = MONSTRES[m.k].boss; if (chef && p) { if (o.pou) { const a = p.pouB || 0, u = d / (p.pouD || 1), k = a < SOUFFLE_M ? 1 : Math.exp((SOUFFLE_M - a) / SOUFFLE_M); d *= k; p.pouB = a + u * k; } else d *= FORCE_M[o.k] || 1; }
    if (m.k === 'duelliste' && m.nt) { m.nt = 0; m.gd = 0; m.cp = 2; m.s = 'prep'; m.t = m.t0 = .2; if (o.x !== undefined) m.a = Math.atan2(o.y - m.y, o.x - m.x); this.fx('bloc', m.x, m.y, { a: m.a }); return; }
    if (m.k === 'sentinelle' && o.x !== undefined && !o.zone && m.eto <= 0 && m.s !== 'rec' && !m.dort && Math.abs(angDiff(m.a, Math.atan2(o.y - m.y, o.x - m.x))) < 1.15) { d *= .08; o = { ...o, crit: false, kb: 0, eto: 0, w: null }; if (!o.doux || this.hz.chance(.1)) this.fx('bloc', m.x + Math.cos(m.a) * m.r, m.y + Math.sin(m.a) * m.r, { a: m.a }); }
    if (m.k === 'golem' && m.s !== 'rec' && !m.dort && !(m.eto > 0)) { d *= .3; o = { ...o, crit: false, kb: 0, eto: 0 }; if (!o.doux) this.fx('bloc', m.x, m.y, { a: m.a }); }
    if (this.a('verre')) d *= 1.5; if (m.mauT > this.T) d *= 1.3; if (m.berT > this.T) { m.berT = 0; m.eto = Math.min(m.eto, .15); d *= 3; o = { ...o, crit: true }; }
    if (m.k === 'duelliste' && m.s === 'rec') { d *= 1.5; o.crit = true; }
    const w = o.w; if (w && w.length) { if (w.includes('feu') && !o.doux) { m.brul = 2; m.brulD = 5 * this.kArme; m.brulP = p && p.id; } if (w.includes('gel')) m.gel = 1.4; }
    if (m.dort) { m.dort = 0; d *= 1.5; o.crit = true; } m.chasse = 1; for (const q of this.mo) if (q.dort && dist(q.x, q.y, m.x, m.y) < 190) q.dort = 0;
    if (!o.doux || !m._lum) m._lum = this.eclaire(m.x, m.y) ? 1.25 : 1; d *= m._lum; if (m.k === 'brute' && m.eto > 0) d *= 1.4;
    if (m.prot > 0) { const q = Math.min(m.prot, d * .75); m.prot -= q; d -= q; }
    /* tandem : deux joueurs sur le même monstre font 12 % de dégâts en plus */
    if (p) { if (m.derP && m.derP !== p.id && this.T - m.derT < 1.1) { d *= 1.12; if (this.T - (m.tanT || -9) > 1.4) { m.tanT = this.T; this.fx('tandem', m.x, m.y, { r: m.r }); } } if (m.derP !== p.id || !(this.T - m.derT < .4)) { m.derP = p.id; m.derT = this.T; } if (!o.pou) this.charger(p, m, d); }
    m.pv -= d; m.touT = this.T; m.flash = .1; if (p) p.dmgT = (p.dmgT || 0) + d; if (o.k) this.st.dmg[o.k] = (this.st.dmg[o.k] || 0) + d;
    /* un maître n'est interrompu que par un vrai choc, et pas plus d'une fois toutes les cinq secondes */ if (o.eto && (!chef || o.eto >= .5 && this.T - (m.etoT || -9) > 5)) { m.eto = Math.max(m.eto, o.eto * (chef ? .15 : 1)); if (chef) m.etoT = this.T; } if (o.kb) this.pousserM(m, o.x, o.y, o.kb * (MONSTRES[m.k].boss ? .12 : 24 / (m.r + 6)));
    { const h = m.his = m.his || [], t = this.T; if (h.length && t - h[h.length - 1][0] < .25) h[h.length - 1][1] += d; else { h.push([t, d]); if (h.length > 18) h.shift(); } } if (p && !o.pou && this.zones.length) this.coupArme(m, d, p);
    /* sorts en cours : soif de sang, aimant à foudre, fil du destin */
    if (p && !o.pou && this.T - (p.tCo2 || -9) > .16) { p.tCo2 = this.T; if (actif(this, p, 'soif')) this.soigne(p, 3); if (actif(this, p, 'zap')) { let q = null, bd = 330; for (const e of this.mo) if (e !== m && !e.nt && e.k !== 'veilleur') { const f = dist(e.x, e.y, m.x, m.y); if (f < bd && this.L.vue(m.x, m.y, e.x, e.y)) { bd = f; q = e; } } q = q || (m.pv > 0 ? m : null); if (q) { this.tous({ t: 'eclair', l: [[Math.round(m.x), Math.round(m.y - (q === m ? 90 : 0))], [Math.round(q.x), Math.round(q.y)]] }); this.frapper(q, p.zaD || 30, p, { x: m.x, y: m.y, pou: 1, zone: 1, crit: 1, eto: .1 }); } } }
    if (m.filT > this.T && !o.fil) { const li = this.mo.filter(q => q !== m && q.filT > this.T && q.pv > 0), f = Math.min(.03, .13 / li.length); for (const q of li) this.frapper(q, d * f, p, { pou: 1, zone: 1, fil: 1, doux: 1 }); }
    this.tous({ t: 'deg', x: Math.round(m.x), y: Math.round(m.y - m.r), v: Math.max(1, Math.round(d)), c: o.crit ? 1 : 0, m: m.id });
    if (m.el === 5 && !m.app && m.pv < m.pvm / 2 && m.pv > 0) { m.app = 1; this.faille(m.x, m.y, 2 + this.force * .3); }
    if (m.pv <= 0) this.tuer(m, p, o);
  }
  pousserM(m, x, y, f) { const d = Math.max(1, dist(x, y, m.x, m.y)); m.vx += (m.x - x) / d * f; m.vy += (m.y - y) / d * f; }
  tuer(m, p, o = {}) {
    const i = this.mo.indexOf(m); if (i < 0) return; this.mo.splice(i, 1); const B = MONSTRES[m.k]; this.st.tues++; this.fx('mort', m.x, m.y, { m: m.k, r: m.r, a: Math.round(m.a * 10) / 10 });
    if (p) { p.tues = (p.tues || 0) + 1; p.maxS = Math.max(p.maxS || 0, (p.serie || 0) + 1); this.ev(p.id, { t: 'tue', k: m.k }); }
    this.pts += B.pts * (1 + .05 * (p ? p.serie : 0)) * (1 + .1 * (this.force - 1));
    const codR = this.prof * 10 + (B.boss ? Math.min(8, this.nRel || 0) : 0), deja = B.boss && this.mode === 'infini' && this.faitRel(codR); this.gagne(rente(this.prof) * .0018 * B.pts * (m.champ ? 4 : m.el ? 2 : m.petit ? .4 : 1) * (deja ? .35 : 1));
    if (p) { const s = (o.k === 'griffes' ? 3 : 0); if (s) this.soigne(p, s); }
    if (p && actif(this, p, 'explo')) this.danger({ ami: 1, x: m.x, y: m.y, r: 96, t: .12, d: .05, k: 'bombe', mo: p.exD || 60, pj: p.id, pou: 1, libre: 1 });
    this.mortSpeciale(m);
    if (m.butin) { if (this.garde) { this.vl = Math.min(100, this.vl + m.butin); this.fx('pris', m.x, m.y, { o: 'huile' }); } else { const q = this.j.find(q => q.id === m.volA); if (q) { q.chg = Math.min(1, (q.chg || 0) + m.butin * 2); this.fx('recharge', q.x, q.y, { de: q.id, v: 1 }); } } }
    if (m.k === 'mimic') this.ajoute({ k: 'coeur', x: m.x, y: m.y });
    if (B.boss) { this.st.boss[m.k] = 1; if (this.mode === 'infini') { const l = Object.keys(RELIQUES); this.tous({ t: 'relique', c: codR, k: this.hz.choix(l), k2: this.hz.choix(l), d: this.hz.n() }); this.nRel = (this.nRel || 0) + 1; } this.ferme = this.ferme && this.mo.some(q => MONSTRES[q.k].boss); this.tous({ t: 'msg', k: 'vaincu' }); this.dangers = this.dangers.filter(h => h.ami); this.tirs = this.tirs.filter(b => b.ami); this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA + (this.mode === 'infini' ? 0 : 1), deja ? 1 : this.hz.chance(.3) ? 3 : 2, this.chance), x: m.x - 50, y: m.y }); if (this.nb > 2) this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA + 1, 1, 2 * this.chance), x: m.x - 60, y: m.y - 60 }); if (this.mode === 'maitres' && !this.ferme) this.ouvreAntre(m); this.montrePortes(); this.ajoute({ k: 'coeur', x: m.x + 50, y: m.y }); if (this.garde) this.ajoute({ k: 'huile', x: m.x, y: m.y + 50 }); for (const q of this.mo.slice()) if (q.k === 'oeuf') this.tuer(q); return; }
    if (this.mode !== 'tuto' && m.el && this.hz.chance(.1)) this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA, 1, 2 * this.chance), x: m.x, y: m.y });
    if (this.hz.chance(.013) && this.mode !== 'tuto') this.ajoute({ k: 'coeur', x: m.x, y: m.y }); if (p && this.hz.chance(.05)) this.ev(p.id, { t: 'fusee', v: 1 });
  }
  /* un voleur prend un quart de la jauge du sort, ou un morceau de la grande lanterne : le vaincre le rend */
  vole(m, p) { const V = this.garde, v = V ? Math.min(6, this.vl) : Math.max(.01, Math.min(.25, p.chg || 0)); m.butin = v; if (V) { this.vl -= v; this.fx('mord', this.lant.x, this.lant.y, { v }); } else { p.chg = Math.max(0, (p.chg || 0) - v); m.volA = p.id; } m.fuit = 14; m.fr = 0; this.tous({ t: 'msg', k: 'vol' }); }

  /* ───── projectiles ───── */
  majTirs(dt) {
    const L = this.L;
    for (const b of this.tirs) {
      if (b.k === 'boule') continue; b.vie -= dt;
      if (b.k === 'boomerang') { b.al -= dt; const p = this.j.find(q => q.id === b.p); if (b.al < 0) { if (!b.ret) { b.ret = 1; b.touches = null; } if (!p) { b.vie = 0; continue; } const d = Math.max(1, dist(p.x, p.y, b.x, b.y)); const f = 1 - Math.exp(-dt * 9); b.vx += ((p.x - b.x) / d * 760 - b.vx) * f; b.vy += ((p.y - b.y) / d * 760 - b.vy) * f; if (d < 34) { b.vie = 0; continue; } } }
      if (b.suit) { const p = this.proche(b); if (p) { const a = Math.atan2(b.vy, b.vx), v = Math.hypot(b.vx, b.vy), n = a + borne(angDiff(a, Math.atan2(p.y - b.y, p.x - b.x)), -b.suit * dt, b.suit * dt); b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v; } }
      if (b.cher) { let q = null, qd = 340; for (const m of this.mo) if (!m.nt && !m.pote && !(m.dort && m.k === 'mimic') && m.k !== 'veilleur') { const d = dist(m.x, m.y, b.x, b.y); if (d < qd && this.L.vue(b.x, b.y, m.x, m.y)) { qd = d; q = m; } } if (q) { const a = Math.atan2(b.vy, b.vx), v = Math.min(560, Math.hypot(b.vx, b.vy) + 300 * dt), n = a + borne(angDiff(a, Math.atan2(q.y - b.y, q.x - b.x)), -b.cher * dt, b.cher * dt); b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v; } }
      if (b.colle !== undefined && (b.colle -= dt) <= 0) { b.vx = b.vy = 0; continue; }
      const v = Math.hypot(b.vx, b.vy), n = Math.max(1, Math.ceil(v * dt / 14));
      for (let k = 0; k < n && b.vie > 0; k++) {
        const x = b.x + b.vx * dt / n, y = b.y + b.vy * dt / n, sx = L.dur(x, b.y), sy = L.dur(b.x, y), sd = L.dur(x, y);
        if ((sx || sy || sd) && !(b.k === 'boomerang' && b.ret)) {
          if (b.reb > 0) { b.reb--; if (sx || !sy) b.vx *= -1; if (sy || !sx) b.vy *= -1; if (b.bonus) b.dmg *= b.bonus; if (b.k === 'toupie') { /* seulement avec un traître : ailleurs, on ne se blesse jamais soi-même */ if (this.tra) b.soi = b.p; b.dmg *= 1.12; b.vx *= 1.09; b.vy *= 1.09; b.vie = Math.max(b.vie, .5); } if (b.touches) b.touches = null; this.fx('rebond', b.x, b.y); continue; }
          if (b.k === 'boomerang') { b.al = 0; break; } if (b.k === 'javelot') { b.colle = 0; b.vx = b.vy = 0; b.reb = 0; this.fx('tirmur', b.x, b.y, { o: b.k }); break; } b.vie = 0; this.fx('tirmur', b.x, b.y, { o: b.k }); break;
        }
        b.x = x; b.y = y;
        if (b.ami && !b.nu) for (const m of this.mo.slice()) { if (m.nt && m.k !== 'duelliste') continue; if (b.touches && b.touches.has(m.id)) continue; if (dm(m, b.x, b.y) < b.r + m.r) { /* le Reflet renvoie les projectiles */ if (m.k === 'miroir' && m.s !== 'rec' && !m.dort && !(m.eto > 0)) { m.chasse = 1; b.ami = 0; b.soi = 0; b.p = 0; b.vx *= -.8; b.vy *= -.8; b.dmg = this.dg(m, 16); b.vie = Math.min(b.vie, 1.6); b.reb = 0; b.bonus = 0; b.k = 'crachat'; b.r = 8; b.touches = null; this.fx('bloc', m.x, m.y, { a: m.a }); break; } (b.touches = b.touches || new Set()).add(m.id); this.frapper(m, b.dmg, this.j.find(q => q.id === b.p), { x: b.x - b.vx * .02, y: b.y - b.vy * .02, kb: 110, crit: b.crit || (b.bonus && b.reb < 4), w: b.w, pou: b.pou, k: { fleche: 'arc', carreau: 'ricochet', boomerang: 'boomerang', toupie: 'toupie', disque: 'disque', lamevol: 'lamevol', plomb: 'tromblon', javelot: 'javelot', pierre: 'fronde', balle: 'revolver', eclat: 'aimant', luciole: 'lucioles', givre: 'givre', carte0: 'cartes', carte1: 'cartes', carte2: 'cartes', carte3: 'cartes', carte4: 'cartes', vive: 'guidee' }[b.k] || 'renvoi' }); if (b.froid) this.geler(m, b); if (b.eff) this.carte9(b, m); if (!b.perce) { b.vie = 0; break; } } }
      }
    }
    this.tirs = this.tirs.filter(b => b.vie > 0);
  }
  /* sceptre de givre : quatre éclats, et la glace explose */
  geler(m, b) { if (m.pv <= 0) return; m.gel = Math.max(m.gel || 0, 1.1); m.froid = this.T - (m.froT ?? -9) > 3 ? 1 : (m.froid || 0) + 1; m.froT = this.T; if (m.froid < 4) return; m.froid = 0; const p = this.j.find(q => q.id === b.p); this.fx('glace', m.x, m.y, { r: 86 }); for (const q of this.mo.slice()) if (dm(q, m.x, m.y) < 86 + q.r && this.L.vue(m.x, m.y, q.x, q.y)) this.frapper(q, b.froid * (q === m ? 3.2 : 1.3), p, { k: 'givre', w: b.w, x: b.x, y: b.y, crit: q === m, eto: q === m ? .8 : .2, kb: 60, zone: 1 }); }
  proche(m, max = 1e9) { let b = null, bd = max; for (const p of this.j) if (!p.tombe) { const d = dist(p.x, p.y, m.x, m.y); if (d < bd) { bd = d; b = p; } } return b; }
}
