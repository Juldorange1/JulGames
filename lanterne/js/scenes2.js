/* Mise en scène du carnet : chaque chose est montrée en train de servir, cadrée de près, face à ce contre quoi elle sert. */
'use strict';
/* un sort : [qui est en face, durée en secondes, options]
   en face : r meute, t tireurs, b mélange, c mannequins, l en file, g un seul gros, m beaucoup de petits, x personne
   options : A un ami, a on se sert de ses armes, v on court, k l'ami est à terre, D sort lancé plus tard, M un mur au milieu, o autour de soi, S un sceau au loin */
const CADRE_S = {
  rempart: ['r4', 't9', 'b9', 'r9o', 't7', 'r8A', 'r4o', 'l4', 'r4', 'c8', 'r8A', 'r8', 't9', 'l3', 'r7', 'l4', 'r9ao', 'r7o', 'r10', 'r8v'],
  furie: ['r4o', 'r4M', 'r4', 'r4o', 'r5', 'r9v', 'g4', 'r8a', 'r4', 'r4', 'r8', 'c6a', 'l4', 'c7a', 'm8a', 'r8', 'r7', 'r4', 'g7a', 'r5'],
  eclair: ['l4', 'c8Aa', 'r4M', 'r4M', 'r4A', 'x4AS', 'r4', 'r9v', 'r8', 'r8d', 'r4', 'r5', 'r4', 'r9', 'r4', 't4A', 'r7v', 'r4o', 'r6v', 'r8a'],
  heraut: ['c8Aa', 'r9A', 'r4Ao', 'r8A', 'r8Av', 'r9Av', 'c5Aa', 't5A', 'c8Aa', 'r11A', 'r8Avo', 'l4A', 'r4', 'c8Aa', 'r5Ako', 'r5Ao', 'r9Av', 'r4Ao', 'm8Aa', 'r10A'],
  temps: ['r8o', 't6', 'c5aD', 'r8v', 'r8', 'r8o', 'r5vD', 'r5', 'c9av', 'r6o', 'b8', 'l9a', 'r4', 'r5o', 'b8', 'r9o', 'r8', 'g4', 'c8a', 'r7a'],
  rien: ['b7', 'r4o', 'r3', 'r5ov', 'r9', 'r4ov', 'r2o', 'r2oD', 'r2', 'r4'],
};
/* une arme : de courts chapitres, un par particularité. [ce qui est en face, secondes, titre, distance]
   en face : 1 un mannequin, g groupe, f file, r tout autour, m devant un mur, x derrière un mur fissuré, o dans l'eau, t un tireur, a un assaillant, k des monstres à achever, c il recule devant eux, d dans le dos, h rien que des murs, p arme qu'on pose */
const DEMO_A = {
  dagues: [['1', 2.4, 'Des coups très rapides'], ['d', 3.2, 'Dans le dos : ×2,5'], ['k', 3.4, 'Il passe de l’un à l’autre']],
  epee: [['g', 2.8, 'Un grand coup large'], ['t', 5, 'Elle renvoie les tirs, ×3']],
  lance: [['f', 2.8, 'Elle transperce tout'], ['1', 2.8, 'La pointe : ×1,6', 145], ['k', 3.4, 'Garde-les à distance']],
  marteau: [['g', 4, 'Chargé, il écrase et assomme'], ['x', 3.4, 'Il casse les murs fissurés']],
  arc: [['1', 3.4, 'Relâché pile : ×1,5', 200], ['f', 3.4, 'Tendu à fond, il transperce']],
  ricochet: [['m', 4, 'Plus 50 % à chaque rebond'], ['g', 3, 'Il rebondit cinq fois']],
  boomerang: [['f', 3.4, 'Il touche à l’aller et au retour'], ['v', 4.4, 'Bouge : le retour te suit']],
  foudre: [['g', 3, 'Elle saute sur quatre monstres'], ['o', 3, 'Dans l’eau : ×1,6'], ['k', 3.4, 'Elle vise toute seule']],
  flammes: [['g', 3, 'Tout brûle devant toi'], ['c', 4.5, 'Recule : ils brûlent en te suivant']],
  bombes: [['g', 3.2, 'Elles explosent où tu vises'], ['x', 2.6, 'Elles cassent les murs fissurés']],
  chaine: [['1', 3.2, 'Elle ramène le monstre', 210], ['h', 3.4, 'Elle t’attire vers un mur']],
  bouclier: [['t', 5.5, 'Chaque tir bloqué est rendu : +45'], ['a', 4, 'Il pare aussi les coups']],
  faux: [['r', 3.2, 'Le bord de la lame coupe tout autour'], ['1', 2.4, 'Trop près : rien', 40], ['k', 3.6, 'Garde-les au bout de la lame']],
  katana: [['f', 3.2, 'Tu traverses tout en tranchant'], ['k', 4.4, 'Chaque mort la recharge']],
  griffes: [['1', 2.6, 'Très rapides, de tout près'], ['k', 4, 'Chaque mort te rend 3 de vie']],
  poings: [['1', 4, 'Plus 8 % à chaque coup de suite'], ['k', 3.6, 'Enchaîne sans t’arrêter']],
  toupie: [['g', 4, 'De plus en plus vite'], ['m', 4, 'Elle rebondit partout']],
  tromblon: [['g', 3.6, 'Deux tirs dévastateurs de près', 70], ['c', 4.4, 'Le recul te sort du danger']],
  lentille: [['1', 4, 'Plus tu tiens, plus il fait mal'], ['k', 3.4, 'Lâche avant la surchauffe']],
  mines: [['p', 9, 'Elles explosent sous les monstres']],
  fleau: [['r', 4.5, 'Tourne vite : il frappe plus fort'], ['k', 3.6, 'De grands cercles, sans arrêt']],
  tambour: [['r', 6, 'En rythme : +15 % à chaque coup']],
  aiguille: [['1', 3.4, 'Plus c’est loin, plus il fait mal', 380], ['f', 3.4, 'Relâché pile : ×1,35', 250]],
  disque: [['1', 5, 'Rattrapé au vol : +25 %'], ['g', 4, 'Il rebondit']],
  lamevol: [['g', 4, 'Appuie encore : tu la rejoins'], ['k', 4, 'Tu tranches tout à l’arrivée']],
  fouet: [['1', 2.8, 'Seul le bout claque : ×3', 170], ['g', 3, 'Vise pile sur le monstre']],
  javelot: [['f', 3.2, 'Il transperce tout'], ['m', 5.5, 'Ramassé puis relancé : +20 %']],
  fronde: [['1', 5, 'Chaque tour ajoute 20 %', 190], ['k', 4, 'Relâche dans le grand arc']],
  fil: [['p', 7, 'Le fil coupe, puis se referme']],
  revolver: [['1', 6, 'Recharge pile au bon moment : +60 %'], ['k', 3.4, 'Six balles d’affilée']],
  aimant: [['t', 6, 'Il avale les tirs, puis les rend']],
  lucioles: [['g', 3.2, 'Elles cherchent toutes seules'], ['k', 3.6, 'Le plus proche d’abord']],
  givre: [['1', 3.6, 'Au quatrième éclat, la glace explose'], ['c', 4, 'Elle ralentit']],
  rapiere: [['a', 6, 'Appuie juste avant le coup : ×7']],
  trident: [['1', 2.6, 'Tout près : les trois pointes', 45], ['1', 2.4, 'De loin : une seule', 105], ['g', 2.8, 'Elles s’écartent en éventail']],
  gravite: [['g', 4.5, 'Elle attire, puis elle implose'], ['k', 4.4, 'Ramasse tout le groupe']],
  prisme: [['m', 3.6, 'Plus 45 % à chaque rebond'], ['f', 3, 'Il traverse tout']],
  graines: [['c', 6, 'Tes fleurs les mordent pendant que tu recules'], ['1', 4.5, 'Elles grandissent et mordent plus fort', 60]],
  meteore: [['g', 4, 'Il tombe où tu vises'], ['1', 3.4, 'Relâché pile : ×1,35']],
  cartes: [['1', 5, 'Chaque carte a son pouvoir'], ['g', 4.5, 'La prochaine se voit dans ta main']],
  bulles: [['g', 4.5, 'Une éclate, les voisines suivent'], ['c', 4, 'Elles barrent le passage']],
  cor: [['m', 3, 'Contre un mur : ×2,5'], ['t', 4, 'Il repousse même les tirs'], ['c', 3.4, 'Il repousse tout']],
  guidee: [['g', 4, 'Elle tourne là où tu regardes'], ['f', 3.4, 'Plus elle vole, plus elle fait mal']],
  paratonnerre: [['p', 9, 'La foudre claque entre les deux piquets']],
};
/* monstres : contre qui on se bat pour de bon, et ceux qu'il faut voir mourir */
const SCENE_M = { arme: { sentinelle: 'revolver', miroir: 'revolver', golem: 'epee', gelee: 'faux', jumeau: 'epee', totem: 'faux', chaman: 'faux', ballon: 'arc', pantin: 'epee', duelliste: 'epee', necro: 'arc' }, meurt: { gelee: 1, pantin: 1, ballon: 1, necro: 1, jumeau: 1 }, dosTourne: { ombre: 1, statue: 1, assassin: 0 }, escorte: { chaman: 1, sonneur: 1, totem: 1 } };
const RANG9 = [[0, 0], [62, -58], [62, 58], [120, 0]], LIGNE9 = [[0, 0], [66, 0], [132, 0]];
{ const jo = Acteur.prototype.jouer; Acteur.prototype.jouer = function (M, p, dt) { const I = jo.call(this, M, p, dt), o = this.o; if (o.tp) I.tp = 1; if (o.dash && p.dashs > 0 && (I.dx || I.dy) && (this.tDa = (this.tDa || 0) - dt) <= 0) { I.dash = true; this.tDa = .32; } if (o.regard !== undefined) I.a = o.regard; if (o.muet) I.pouvoir = false; if (o.fait) o.fait(I); return I; }; }
Object.assign(Scenes, {
  W0: 520,
  /* cadre voulu : tout ce qui compte, au plus près */
  cadrer(s) {
    if (s.suit) return { x: s.moi.x, y: s.moi.y, w: s.W }; if (s.fixe) return s.fixe; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; const prend = (x, y, r) => { a = Math.min(a, x - r); b = Math.max(b, x + r); c = Math.min(c, y - r); d = Math.max(d, y + r); }, moi = s.moi;
    for (const p of s.M.j) prend(p.x, p.y, 46); for (const m of s.M.mo) if (dist(m.x, m.y, moi.x, moi.y) < 420) prend(m.x, m.y, m.r + 26); for (const z of s.M.zones) if (z.r < 460 && dist(z.x, z.y, moi.x, moi.y) < 460) prend(z.x, z.y, z.r + 14); if (s.t === 'arme') d += 44; /* la place du titre */ return { x: (a + b) / 2, y: (c + d) / 2, w: borne(Math.max(b - a, (d - c) * 1.87), s.W0 || 400, s.W1 || 860) };
  },
  peindre(s, dt) {
    const M = s.M, R = s.R, p = s.moi, v = this.cadrer(s), k = s.cam ? 1 - Math.exp(-dt * 3.2) : 1, C = s.cam = s.cam || { ...v }; for (const q of ['x', 'y', 'w']) C[q] += (v[q] - C[q]) * k; R.z = R.cv.width / C.w; if (!s.suit) { R.cam.x = C.x; R.cam.y = C.y; } R.image(M, p, dt, { demo: true, suivi: s.suit ? p : { x: C.x, y: C.y, a: 0 } });
    const c = R.c; for (const q of M.j) if (q.tombe) { const [z, X, Y] = R.vueT; c.setTransform(z, 0, 0, z, -X * z, -Y * z); R.autour(c, q, M, null); } if (s.dessus) { c.setTransform(R.d, 0, 0, R.d, 0, 0); s.dessus(c, R.w, R.h, (x, y) => { const [z, X, Y] = R.vueT; return [(x - X) * z / R.d, (y - Y) * z / R.d]; }); c.setTransform(1, 0, 0, 1, 0, 0); }
  },
  mot(c, t, x, y, col, s = 19) { c.font = `800 ${s}px Constantia, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,6,14,.9)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); },
  /* ennemis solides : ils tiennent toute la scène */
  tient(s, l) { const v = s.vie; s.vie = (M, dt) => { for (const m of l) if (m.pv > 0) m.pv = m.pvm; if (v) v(M, dt); }; },

  arme(s, k, r = 0, w = '') {
    const L = DEMO_A[k] || [['1', 4, '']], n = s.chap = ((s.chap ?? -1) + 1) % L.length, [e, du, mot, D] = L[n], M = this.terrain({}, 5, 3, 'mxh'.includes(e) ? L => { for (let j = 1; j < L.H - 1; j++) { L.set(8, j, e === 'x' ? FISSURE : PLEIN); if (e === 'h') L.set(4, j, PLEIN); } } : null), c = this.milieu(M), d = D || Math.min(portee(k) * .75, 230), mur = posT(8);
    const X = e === 'm' ? mur - 46 : e === 'x' ? mur + 74 : 'rh'.includes(e) ? c.x : c.x + d / 2, x = e === 'm' ? X - (k === 'ricochet' ? 190 : Math.min(d, 130)) : e === 'x' ? mur - 74 : e === 'v' ? c.x - 100 : 'rh'.includes(e) ? c.x : X - d, moi = { x, y: c.y };
    const p = this.acteur(s, M, x, c.y, { armes: [{ k, n: 1, r: +r, w: w ? w.split('+') : [] }], pos: moi, muet: 1 }), o = s.robots.sc0.o; s.fin = du; s.W0 = 330;
    s.dessus = (g, W, H) => { this.mot(g, mot, W / 2, H - 22, '#ffe9c0', 20); if (L.length > 1) for (let i = 0; i < L.length; i++) { g.fillStyle = i === n ? '#ffd27a' : 'rgba(255,255,255,.32)'; g.beginPath(); g.arc(W / 2 + (i - (L.length - 1) / 2) * 17, 14, i === n ? 5 : 4, 0, TAU); g.fill(); } const v = Math.max(0, 1 - s.T / .16, 1 - (du - s.T) / .16); if (L.length > 1 && v > 0) { g.fillStyle = 'rgba(8,7,14,' + Math.min(1, v) + ')'; g.fillRect(0, 0, W, H); } };
    const monstres = (nb, f, y = 1) => { for (let i = 0; i < nb; i++) { const m = M.creer('rampant', borne(X + 40 + i % 2 * 46, 60, M.L.n * PAS - 40), c.y + (i - (nb - 1) / 2) * 46 * y, { chasse: 1 }); m.a = Math.PI; m.cd = .8 + i * .2; f(m); } };
    if (e === 't') { const m = M.creer('cracheur', c.x + 130, c.y, { chasse: 1 }); m.v = 0; m.cd = .25; m.pv = m.pvm = 1e6; this.tient(s, [m]); s.vie = (v => (M, dt) => { v(M, dt); m.cd = Math.min(m.cd, .7); })(s.vie); this.mannequins(M, [[x + Math.min(76, d), c.y - 74]]); return M; }
    if (e === 'a') { const m = M.creer('rampant', c.x + 90, c.y, { chasse: 1 }); m.pv = m.pvm = 1e6; this.tient(s, [m]); s.vie = (v => (M, dt) => { v(M, dt); m.cd = Math.min(m.cd, .55); })(s.vie); return M; }
    if (e === 'k') { monstres(5, m => { m.pv = m.pvm *= .45; }, .9); s.vie = () => { if (M.mo.length < 3) monstres(3, m => { m.pv = m.pvm *= .45; }); }; s.W1 = 620; return M; }
    if (e === 'c') { monstres(4, m => { m.pv = m.pvm *= 2.2; }, .7); o.va = [{ x: c.x - 330, y: c.y - 90 }, { x: c.x - 330, y: c.y + 90 }, { x: c.x + 60, y: c.y + 120 }, { x: c.x + 60, y: c.y - 120 }]; s.W1 = 640; return M; }
    if (e === 'h') { p.x = posT(4) + 60; o.fait = I => { const u = s.T % 1.8, g = u < .9; I.a = g ? 0 : Math.PI; I.dx = g ? 1 : -1; I.dy = 0; I.tir = p.h[0].cd <= 0 && u % .9 > .32; }; s.fixe = { x: (posT(4) + mur) / 2, y: c.y, w: mur - posT(4) + 90 }; return M; }
    if (e === 'x') { o.fait = I => { I.dx = I.dy = 0; I.a = 0; I.vise = 74; I.tir = s.T > .15 && s.T < 2.6 && (!ARMES[k].charge || p.h[0].ch < 1); }; this.mannequins(M, [[X, c.y]]); return M; }
    if (e === 'p') { this.mannequins(M, [[c.x, c.y]]); const m = M.mo[0], P = (x, y, q) => ({ x: c.x + x, y: c.y + y, ...q }); s.fixe = { x: c.x, y: c.y, w: 440 }; if (k === 'mines') { p.x = c.x + 120; p.y = c.y; o.pose = Array.from({ length: 10 }, (_, i) => P(Math.cos(i * TAU / 10) * 120, Math.sin(i * TAU / 10) * 85, { tir: i % 2 })); /* le mannequin, sur roulettes, suit le poseur de mines */ s.vie = (M, dt) => { const p = M.j[0], d = dist(p.x, p.y, m.x0, m.y0); if (d > 70) { m.x0 += (p.x - m.x0) / d * 190 * dt; m.y0 += (p.y - m.y0) / d * 190 * dt; } }; }
      else if (k === 'fil') { p.x = c.x - 20; p.y = c.y - 82; o.pose = [P(0, -88, { tir: 1 }), P(-70, -40), P(-85, 60), P(85, 60), P(-85, 60, { tir: 1, att: .7 })]; } else { p.x = c.x - 70; p.y = c.y - 60; o.pose = [P(-70, -80, { tir: 1 }), P(-90, 0), P(-60, 85), P(70, 85, { tir: 1, att: 2.6 }), P(90, 0), P(60, -85)]; } return M; }
    if (e === 'o') for (let i = 0; i < M.L.n * M.L.m; i++) M.L.eau[i] = 1;
    const l = e === 'f' ? LIGNE9 : e === 'g' || e === 'o' ? RANG9 : e === 'r' ? Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6) * d, Math.sin(i * TAU / 6) * d]) : e === 'm' && k === 'ricochet' ? [[0, 0], [-60, -90]] : [[0, 0]]; this.mannequins(M, l.map(([a, b]) => [X + a, c.y + b])); if (e === 'd') M.mo[0].dos = 1;
    if (k === 'javelot' && e === 'm') o.fait = I => { const b = M.tirs.find(q => q.k === 'javelot' && Math.abs(q.vx) + Math.abs(q.vy) < 1), q = b || moi, d = dist(q.x, q.y, p.x, p.y); I.dx = d > 12 ? (q.x - p.x) / d : 0; I.dy = d > 12 ? (q.y - p.y) / d : 0; I.tir = !b && d < 30; };
    if (e === 'v') o.va = [{ x, y: c.y + 100 }, { x, y: c.y - 100 }]; /* distance imposée : il reste où la scène le veut */ if (D) o.fait = I => { I.dx = borne((x - p.x) / 20, -1, 1); I.dy = borne((c.y - p.y) / 20, -1, 1); if (k === 'faux') I.tir = true; }; return M;
  },
  /* la même arme deux fois : en haut commune, en bas avec la rareté. Le total des dégâts parle tout seul */
  compare(s, k, r, w, nom, col) {
    const M = this.terrain({}, 5, 3), c = this.milieu(M), T = [0, 0]; s.fixe = { x: c.x, y: c.y + 4, w: 400 }; s.fin = 12; for (const i of [0, 1]) { const y = c.y + (i ? 60 : -52); this.acteur(s, M, c.x - 40, y, { armes: [{ k, n: 1, r: i ? r : 0, w: i ? [w] : [] }], pos: { x: c.x - 40, y } }); this.mannequins(M, [[c.x + 42, y]]); }
    const f = M.frapper; M.frapper = function (m, d, p, o) { f.call(this, m, d, p, o); if (p) T[p === M.j[1] ? 1 : 0] += d; }; s.dessus = (c2, W, H, P) => { for (const i of [0, 1]) { const y = c.y + (i ? 60 : -52), [a, b] = P(c.x - 122, y), [e] = P(c.x + 128, y); this.mot(c2, i ? nom : 'Commune', a, b, i ? col : '#d8d0e4', 20); this.mot(c2, fmtN(Math.round(T[i])), e, b, i ? col : '#d8d0e4', 24); } }; return M;
  },
  rarete(s, i) { const R = RARETES[i]; return +i ? this.compare(s, 'epee', +i, 'fort', R.nom, R.c) : this.arme(s, 'epee'); },
  pouvoir(s, k) { return this.compare(s, 'epee', 3, k, POUVOIRS[k].nom, POUVOIRS[k].c); },

  sort(s, cl, i) {
    const [, q, du, op] = /^(\w)(\d+)(\w*)$/.exec(CADRE_S[cl][i]), a = o => op.includes(o), M = this.terrain({}, 5, 3, a('M') ? L => { for (let j = 1; j < L.H - 1; j++) L.set(6, j, PLEIN); } : null), c = this.milieu(M), x = a('o') || a('v') ? c.x : a('M') ? c.x - 40 : a('a') && cl === 'furie' && q !== 'm' ? c.x : c.x - 105, y = c.y; s.W0 = 400; s.W1 = 800;
    const tour = Array.from({ length: 6 }, (_, k) => ({ x: c.x + Math.cos(k * TAU / 6) * 118, y: c.y + Math.sin(k * TAU / 6) * 105 })), p = this.acteur(s, M, x, y, { cl, so: +i, armes: a('a') && cl === 'furie' ? ['epee'] : CLASSES[cl].arm.slice(), pos: { x, y }, calme: a('a') ? 0 : 1, va: a('v') || a('d') ? tour : 0, dash: a('d') ? 1 : 0, muet: 1 });
    if (a('A')) { const f = cl === 'eclair' && +i === 4 ? { x: c.x - 270, y: c.y + 150 } : { x: x - (a('o') ? 95 : 80), y: y + 78 }, e = this.acteur(s, M, f.x, f.y, { cl: cl === 'rempart' ? 'furie' : 'rempart', armes: ['epee'].concat(a('a') ? ['arc'] : []), pos: f, calme: a('a') ? 0 : 1, muet: 1 }); e.pv = e.pvm * .4; if (a('k')) { e.tombe = true; e.tTombe = 0; e.perT = 0; e.relT = 0; } }
    if (a('S')) M.ajoute({ k: 'sceau', x: c.x + 330, y: c.y - 60, on: 0, ty: 0 });
    const n = { r: 5, t: 3, b: 4, l: 4, g: 1, m: 9, x: 0 }[q], or = +i, K = { t: ['cracheur'], b: ['brute', 'cracheur', 'rampant', 'rampant'], g: ['brute'] }[q] || ['rampant'], l = []; if (q === 'c') this.mannequins(M, RANG9.map(([u, v]) => [c.x + 70 + u, c.y + v]));
    for (let k = 0; k < n; k++) { const g = a('o') ? k * TAU / n + .3 : (k - (n - 1) / 2) * (n > 5 ? .3 : .42), r = q === 't' ? 215 : q === 'g' ? 180 : 165 + k % 2 * 48, X = q === 'l' ? x + 150 + k * 58 : (a('o') ? c.x : x) + Math.cos(g) * r + (a('M') ? 40 : 0), m = M.creer(K[k % K.length], borne(X, 60, M.L.n * PAS - 40), borne(q === 'l' ? y + (k % 2 ? 10 : -10) : y + Math.sin(g) * r, 60, M.L.m * PAS - 40), { chasse: 1 }); m.cd = .5 + k * .25; m.a = Math.PI; if (q === 'm') m.pv = m.pvm *= .35; else if (q !== 'g') { m.pvm *= 2.6; m.pv = m.pvm; } else { m.pvm *= 3; m.pv = m.pvm * (cl === 'furie' ? .28 : 1); } l.push(m); }
    const T0 = a('D') ? 2.6 : .9; s.fin = T0 + +du + .7; s.vie = () => { if (!s.lance && s.T > T0) { s.lance = 1; p.chg = 1; const m = M.mo.filter(m => m.pv > 0).sort((u, v) => dist(u.x, u.y, p.x, p.y) - dist(v.x, v.y, p.x, p.y))[q === 'c' || a('o') ? 0 : Math.min(1, M.mo.length - 1)]; if (m && !a('v')) p.a = Math.atan2(m.y - p.y, m.x - p.x); else if (!m) p.a = 0; if (q === 'l') p.a = 0; if (M.mo.length > 0 || a('S')) M.pouvoir(p, { a: p.a, v: m ? dist(m.x, m.y, p.x, p.y) + (cl === 'temps' && +i === 11 ? 90 : 0) : 260, q: 1 }); } p.chg = s.lance ? 0 : borne(s.T / T0, 0, .99); }; s.lance = 0; return M;
  },

  monstre(s, k, el = 0) {
    const B = MONSTRES[k], M = this.terrain({}, B.boss ? 7 : 5, B.boss ? 5 : 3), c = this.milieu(M), g = B.boss ? 300 : 120, A = SCENE_M.arme[k]; this.acteur(s, M, c.x - g, c.y, { calme: +el ? 0 : A ? 0 : 1, armes: [+el ? 'epee' : A || 'lucioles'], pos: { x: c.x - g, y: c.y }, muet: 1 }); s.W0 = B.boss ? 620 : 380; s.W1 = B.boss ? 980 : 620;
    const pose = () => { const o = { el: +el, dort: 0, chasse: 1 }; if (k === 'veilleur') { o.v = 150; o.reste = 1; } const m = M.creer(k, c.x + 115, c.y, o); m.cd = Math.min(m.cd, .8); m.a = Math.PI; if (k === 'mimic') m.dort = 1; if (k === 'jumeau') { const q = M.creer(k, c.x + 130, c.y + 80, o); q.lien = m.id; m.lien = q.id; q.pv = q.pvm *= 4; } if (SCENE_M.escorte[k]) for (const y of [-70, 70]) { const q = M.creer('rampant', c.x + 60, c.y + y, { chasse: 1 }); q.pv = q.pvm *= 2; } if (SCENE_M.meurt[k]) m.pv = m.pvm = k === 'necro' ? 1500 : Math.min(m.pvm, 330); s.m = m; }; pose();
    s.vie = (M, dt) => { if (k === 'mimic' && s.m.dort && s.T > 1.8) s.m.dort = 0; const p = M.j[0]; if (!M.mo.includes(s.m)) { s.abs = (s.abs || 0) + dt; if (s.abs > (k === 'gelee' ? 4 : 2) && (k !== 'gelee' || M.mo.length < 2)) { s.abs = 0; pose(); } } else if (!SCENE_M.meurt[k] && !+el && !B.boss) s.m.pv = Math.max(s.m.pv, s.m.pvm * .5);
      /* ceux que le regard arrête : on leur tourne le dos une fois sur deux */
      if (SCENE_M.dosTourne[k]) { const v = Math.atan2(s.m.y - p.y, s.m.x - p.x); s.robots.sc0.o.regard = s.T % 5 < 2.6 ? v + Math.PI : v; } }; s.fin = B.boss ? 60 : 24; return M;
  },
  /* une élite à côté du même monstre ordinaire */
  elite(s, i) {
    i = +i; const M = this.terrain({}, 5, 3), c = this.milieu(M), E = ELITES[i], calme = [1, 2, 6].includes(i); this.acteur(s, M, c.x - 110, c.y, { calme: calme ? 1 : 0, armes: ['epee'], pos: { x: c.x - 110, y: c.y }, muet: 1 }); s.W0 = 400; const e = M.creer('rampant', c.x + 90, c.y - (calme ? 55 : 0), { el: i, chasse: 1 }); e.cd = .5; if (calme) { M.creer('rampant', c.x + 90, c.y + 60, { chasse: 1 }).cd = .5; this.tient(s, M.mo.slice()); } else e.pv = e.pvm = { 3: 150, 4: 900, 5: 600 }[i];
    if (i === 4) s.vie = () => { s.robots.sc0.o.calme = s.T % 6 > 2.2 ? 1 : 0; e.pv = Math.max(e.pv, e.pvm * .15); }; s.dessus = (g, W, H, P) => { if (e.pv > 0 && M.mo.includes(e)) { const [x, y] = P(e.x, e.y - e.r - 26); this.mot(g, E.nom, x, y, E.c, 19); } }; s.fin = i === 3 ? 5 : 14; return M;
  },
  alter(s, k) {
    /* celles qui changent l'étage : la caméra passe d'un endroit marquant à l'autre */
    if (['pieges', 'tresor', 'portails', 'fragile', 'constel'].includes(k)) { const M = this.lieu(s, 'crypte', k), L = M.L; s.suit = 0; let l = k === 'constel' ? M.objets.filter(o => o.k === 'sceau') : k === 'pieges' ? M.pieges : k === 'tresor' ? M.objets.filter(o => ['arme', 'coffre', 'huile', 'coeur', 'or'].includes(o.k)) : k === 'portails' ? M.objets.filter(o => o.k === 'balise') : []; if (k === 'fragile') for (let j = 1; j < L.H - 1; j++) for (let i = 1; i < L.W - 1; i++) if (L.get(i, j) === FISSURE) l.push({ x: posT(i) + tailleT(i) / 2, y: posT(j) + tailleT(j) / 2 }); M.vu.fill(1); for (const o of M.objets) if (o.k === 'balise') o.on = 1; s.W0 = 640; s.vie = () => { const q = l[Math.floor(s.T / 2.6) % Math.max(1, l.length)] || s.moi; s.fixe = { x: q.x, y: q.y, w: 620 }; }; s.vie(); return M; }
    if (k === 'errant') return this.monstre(s, 'mante');
    if (k === 'nuit') { const M = this.lieu(s, 'nuit', k); s.sombre = 1; return M; }
    const M = this.terrain({}, k === 'rebonds' ? 3 : 5, k === 'rebonds' ? 2 : 3), c = this.milieu(M); M.muts = [k]; M.lieu = 'crypte'; const n = { geants: 2, elites: 4, rapides: 4, explosif: 7, verre: 5, doubles: 10, vagues: 0, course: 3, rebonds: 2 }[k] || 4; this.acteur(s, M, c.x - 60, c.y, { armes: [k === 'rebonds' ? 'revolver' : 'faux', 'epee'], pos: { x: c.x - 60, y: c.y }, muet: 1, va: k === 'course' ? [[-190, -110], [190, -110], [190, 110], [-190, 110]].map(([x, y]) => ({ x: c.x + x, y: c.y + y })) : 0 });
    const vient = m => { const l = []; for (let i = 0; i < m; i++) { const a = i * TAU / m + .4, q = M.creer(k === 'rebonds' ? 'cracheur' : k === 'geants' && i ? 'brute' : 'rampant', c.x + Math.cos(a) * 210, c.y + Math.sin(a) * 170, { chasse: 1, el: k === 'elites' ? 1 + (i + 1) % 6 : 0 }); if (k === 'explosif') q.pv = q.pvm * .3; l.push(q); } return l; }; vient(n); s.W0 = k === 'geants' ? 460 : 520; if (k === 'rebonds') s.fixe = { ...c, w: 640 }; s.W1 = 760; s.fin = 18; let att = 0; s.vie = (M, dt) => { if (k === 'vagues') { if ((att -= dt) <= 0) { att = 2.6; const a = Math.floor(s.T) * 2.1; M.faille(c.x + Math.cos(a) * 170, c.y + Math.sin(a) * 130, 3); } } else if (M.mo.length < 1 + (n > 4) && (att += dt) > .8) { att = 0; vient(n); } }; return M;
  },

  /* ── les règles ── */
  regle(s, k) {
    const f = this.R9[k]; if (!f) return this.partie(s); s.W0 = 420; s.W1 = 760; s.fin = 16; return f.call(this, s);
  },
  R9: {
    /* la note monte avec les esquives parfaites */
    succes(s) { const M = this.monstre(s, 'rampant'), N = [['C', '#b8b0c8'], ['B', '#8fd0ff'], ['A', '#9be28a'], ['S', '#ffd84f'], ['S+', '#ff9ae0'], ['Parfait', '#ff7ad9']]; s.fin = 17; s.dessus = (c, W, H) => { const [t, k] = N[Math.min(5, Math.floor(s.T / 2.7))], u = Math.min(1, s.T % 2.7 * 5), p = s.T > 13.5 ? 1 : u; this.mot(c, t, W / 2, 46, k, 44 + (1 - p) * 26); }; return M; },
    /* même monstre, dans l'ombre puis dans la lumière */
    lanterne(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M); this.acteur(s, M, c.x - 60, c.y, { armes: ['epee'], calme: 1, muet: 1, va: [{ x: c.x - 170, y: c.y - 40, s: 1.6 }, { x: c.x + 170, y: c.y - 40, s: 1.6 }] }); this.mannequins(M, [[c.x - 210, c.y + 30], [c.x + 210, c.y + 30]]); s.sombre = 1; s.fixe = { x: c.x, y: c.y, w: 620 }; const h = Rendu.prototype; s.dessus = (g, W, H, P) => { for (const m of M.mo) if (M.eclaire(m.x, m.y) && dist(m.x, m.y, s.moi.x, s.moi.y) < 190) { const [x, y] = P(m.x, m.y - 44); this.mot(g, '+25 %', x, y, '#ffd97a', 20); } }; return M; },
    carte(s) { const M = this.lieu(s, 'crypte'), cv = document.createElement('canvas'); cv.width = 300; cv.height = 240; s.dessus = (c, W, H) => { s.R.carte(cv, M, s.moi); const h = Math.min(H - 20, 190), w = h * cv.width / cv.height; c.fillStyle = 'rgba(10,8,18,.86)'; c.strokeStyle = '#c9b8e0'; c.lineWidth = 2; c.beginPath(); c.roundRect(W - w - 14, 10, w + 4, h + 4, 12); c.fill(); c.stroke(); c.drawImage(cv, W - w - 12, 12, w, h); }; return M; },
    balise(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M), A = { x: c.x - 180, y: c.y - 50 }, B = { x: c.x + 180, y: c.y - 50 }; M.ajoute({ k: 'balise', on: 0, ...A }); M.ajoute({ k: 'balise', on: 0, ...B }); this.acteur(s, M, c.x - 260, c.y + 60, { calme: 1, tp: 1, muet: 1, va: [{ ...A, s: 1.3 }, { x: c.x, y: c.y + 90 }, { ...B, s: 1.6 }, { x: c.x - 60, y: c.y + 100 }] }); s.fixe = { x: c.x, y: c.y, w: 640 }; s.fin = 18; return M; },
    esquive(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M), p = this.acteur(s, M, c.x - 60, c.y, { armes: ['epee'], pos: { x: c.x, y: c.y }, muet: 1 }), m = M.creer('brute', c.x + 110, c.y, { chasse: 1 }); m.pv = m.pvm = 1e6; this.tient(s, [m]); s.W1 = 560; s.dessus = (g, W, H, P) => { if (p.boost > 0) { const [x, y] = P(p.x, p.y - 56); this.mot(g, '× 2,2', x, y, '#fff3b0', 22); } }; return M; },
    flamme(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M), p = this.acteur(s, M, c.x, c.y, { armes: ['epee'], pos: { x: c.x, y: c.y }, muet: 1 }); let t = 0, n = 0; s.vie = (M, dt) => { if ((t -= dt) < 0 && M.mo.length < 5) { t = .5; const a = n++ * 2.4, m = M.creer('rampant', c.x + Math.cos(a) * 200, c.y + Math.sin(a) * 160, { chasse: 1 }); m.pv = 20; } }; s.dessus = (g, W, H, P) => { const [x, y] = P(p.x, p.y - 54); if (p.serie > 1) this.mot(g, '× ' + p.serie, x, y, '#ffb07a', 22); }; return M; },
    sceau(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M), P = [[-200, -60], [0, 60], [200, -60]].map(([x, y]) => ({ x: c.x + x, y: c.y + y })); P.forEach((q, i) => M.ajoute({ k: 'sceau', on: 0, ty: i, act: 0, nd: 5, av: 0, ...q })); M.sceaux = 3; let e = 0; const o = {}; this.acteur(s, M, c.x - 290, c.y + 60, Object.assign(o, { armes: ['faux', 'epee'], pos: P[0], muet: 1 })); s.fixe = { x: c.x, y: c.y, w: 680 }; s.vie = () => { const l = M.objets.filter(q => q.k === 'sceau'), q = l.find(q => !q.on); if (q) o.pos = { x: q.x + 34, y: q.y + 20 }; if (q && q.ty === 2 && M.mo.length < 3) M.creer('rampant', q.x + 150, q.y + 120 * (e++ % 2 ? 1 : -1) + 60, { chasse: 1 }).pv = 60; if (!q && (s.ouv = (s.ouv || 0) + 1 / 60) > 2) s.T = 1e9; }; s.fin = 45; return M; },
    porte(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M), P = [['forge', -75], ['jardin', 75]].map(([l, y]) => ({ x: c.x + 190, y: c.y + y, lieu: l })); for (const q of P) M.ajoute({ k: 'porte', ...q }); this.acteur(s, M, c.x - 230, c.y, { calme: 1, muet: 1, va: [{ x: c.x + 60, y: c.y }, { x: c.x + 95, y: c.y - 75 }, { x: c.x + 95, y: c.y + 75 }, { x: c.x - 120, y: c.y }] }); s.fixe = { x: c.x + 40, y: c.y, w: 560 }; return M; },
    /* les coups remplissent la jauge, puis le sort part */
    c_furie(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M), p = this.acteur(s, M, c.x - 70, c.y, { cl: 'furie', so: 0, armes: ['epee'], pos: { x: c.x - 70, y: c.y }, muet: 1 }); this.mannequins(M, RANG9.map(([x, y]) => [c.x + 10 + x, c.y + y])); p.chg = 0; s.vie = (M, dt) => { p.chg = Math.min(1, p.chg + dt * .28); if (p.chg >= 1 && (s.pr = (s.pr || 0) + dt) > .5) { s.pr = 0; M.pouvoir(p, { a: 0, v: 90, q: 1 }); } }; s.dessus = (g, W, H, P) => { const [x, y] = P(p.x, p.y - 58), w = 116; g.fillStyle = 'rgba(8,6,14,.88)'; g.beginPath(); g.roundRect(x - w / 2 - 3, y - 9, w + 6, 18, 9); g.fill(); g.fillStyle = p.chg >= 1 ? '#fff3b0' : CLASSES.furie.c; g.beginPath(); g.roundRect(x - w / 2, y - 6, Math.max(12, w * p.chg), 12, 6); g.fill(); }; return M; },
    masque(s) { const M = this.terrain({ mode: 'descente' }, 5, 3), c = this.milieu(M), t = this.acteur(s, M, c.x - 40, c.y - 50, { calme: 1, muet: 1, va: [{ x: c.x - 40, y: c.y - 50 }, { x: c.x + 170, y: c.y - 60 }, { x: c.x + 40, y: c.y + 80 }] }); for (const i of [0, 1]) this.acteur(s, M, c.x - 230 + i * 40, c.y + 50 + i * 40, { calme: 1, muet: 1, va: [{ x: c.x + 230, y: c.y + 30 + i * 50 }, { x: c.x - 230, y: c.y + 30 + i * 50 }] }); M.tra = t.id; M.traN = 4; s.fixe = { x: c.x, y: c.y, w: 620 }; let a = 1.6; s.vie = (M, dt) => { if ((a -= dt) < 0) { a = 5; t.traR = 0; M.action(t, { t: 'piege', x: t.x, y: t.y }); } }; s.dessus = (g, W, H, P) => { const [x, y] = P(t.x, t.y - 48); this.mot(g, 'Traître', x, y, '#ff8a96', 20); }; s.fin = 18; return M; },
    joueur(s) { const M = this.tandem(s); s.W0 = 380; return M; },
    chrono(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M), o = { k: 'tresor', x: c.x + 190, y: c.y - 40 }; M.ajoute(o); const t = 9 * VIT; M.evt = { k: 'tresor', t, t0: t, id: o.id, x: o.x, y: o.y }; this.acteur(s, M, c.x - 290, c.y + 90, { calme: 1, muet: 1, va: [{ x: c.x - 120, y: c.y - 70 }, { x: c.x + 40, y: c.y + 90 }, { x: o.x, y: o.y }] }); s.fixe = { x: c.x - 20, y: c.y, w: 640 }; s.fin = 9; return M; },
    epee(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M), o = { armes: ['epee', 'marteau'], pos: { x: c.x - 40, y: c.y }, muet: 1 }; this.acteur(s, M, c.x - 40, c.y, o); this.mannequins(M, [[c.x + 40, c.y]]); s.W0 = 330; return M; },
    vague(s) { const M = this.alter(s, 'vagues'); M.muts = []; return M; },
    secours(s) { const M = this.secours(s); s.W0 = 420; return M; },
  },
});
{ const R = {}; for (const [k] of UI.regles) R[k] = k === 'duel' ? 'duel:cristal' : 'regle:' + k; Scenes.REGLE = R; }
