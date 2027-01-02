/* Petites scènes animées des fenêtres du carnet : le vrai moteur et les vrais dessins du jeu, en miniature et sans aucun son.
   « arme:epee » montre un bot qui s'en sert sur un mannequin, « monstre:brute » ce que fait la brute, et ainsi de suite. */
'use strict';
MONSTRES.mannequin = { nom: 'Mannequin', r: 20, pv: 900, v: 0, dmg: 0, pts: 0, c: '#c79a62', prof: 9999, desc: 'Il encaisse sans rien dire.', parade: 'Rien à craindre.' };
if (typeof FAMILLE !== 'undefined') FAMILLE.mannequin = 'bois'; if (typeof YEUX !== 'undefined') YEUX.mannequin = false;
/* sac de toile cousu sur un pieu, avec une cible peinte */
BETES.mannequin = function (o) { const { c, r, vol } = o; c.strokeStyle = '#5a3c1e'; c.lineWidth = r * .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -r * .9); c.lineTo(0, r * .9); c.stroke(); vol(0, 0, r * .78, r * .82, 1); for (const [k, q] of [[.56, '#e8d2a8'], [.38, '#b8443a'], [.18, '#f4e6c8']]) { c.fillStyle = q; c.beginPath(); c.arc(0, 0, r * k, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(40,22,8,.8)'; c.lineWidth = 1.5; for (const s of [-1, 1]) for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * r * .2 - 2, s * r * .68); c.lineTo(i * r * .2 + 2, s * r * .78); c.stroke(); } };
{ const mm = Monde.prototype.majMonstre; Monde.prototype.majMonstre = function (m, dt) { if (m.k !== 'mannequin') return mm.call(this, m, dt); m.flash = Math.max(0, (m.flash || 0) - dt); m.brul = Math.max(0, (m.brul || 0) - dt); m.eto = Math.max(0, m.eto - dt); m.x += (m.x0 - m.x) * Math.min(1, dt * 5) + m.vx * dt; m.y += (m.y0 - m.y) * Math.min(1, dt * 5) + m.vy * dt; const f = Math.exp(-dt * 8); m.vx *= f; m.vy *= f; m.pv = m.pvm; m.a = m.dos ? 0 : Math.PI; }; }

/* le même dessin que le jeu, dans une petite image à lui : ni carte graphique, ni mesures, ni réparations */
class RenduScene extends Rendu {
  constructor(cv, W) { const r = Save.d.reg, g = r.sgl, u = r.cpu; r.sgl = 1; r.cpu = 0; super(cv); if (g === undefined) delete r.sgl; else r.sgl = g; if (u === undefined) delete r.cpu; else r.cpu = u; this.W = W; this.opt = Jeu.R.opt; this.reduit = true; this.taille(); }
  taille() { const d = Math.min(1.5, window.devicePixelRatio || 1), b = this.cv.getBoundingClientRect(); this.gl = false; this.pal = Math.max(1, Math.min(2, this.pal || 1)); this.d = d; this.w = b.width || 560; this.h = b.height || 300; this.cv.width = Math.round(this.w * d); this.cv.height = Math.round(this.h * d); this.mon.width = this.mon.height = 1; this.z = this.cv.width / (this.W || 700); this.om.width = Math.ceil(this.cv.width / 2); this.om.height = Math.ceil(this.cv.height / 2); }
  mesure() { } verifie() { } secours() { } sansCarte() { }
  etage(M) { super.etage(M); this.F = { ...this.F, amb: (this.F.amb || [0, 0, 0]).map(v => Math.max(v, this.sombre ? 14 : 46)) }; }
}
/* un très bon joueur, qui ne fait que ce que la scène demande */
class Acteur extends Robot {
  constructor(o) { super(.92); this.o = o; }
  choisir(M, p) { if (this.o.libre) return super.choisir(M, p); if (this.o.va) { const l = this.o.va, q = l[this.iV = (this.iV || 0) % l.length]; if (dist(q.x, q.y, p.x, p.y) < (q.s ? 28 : 40)) { /* « s » : il reste là ce nombre de secondes */ if (!q.s) this.iV++; else if (!this.sV) this.sV = M.T + q.s; else if (M.T > this.sV) { this.sV = 0; this.iV++; } } return this.but = { ...q }; } const ko = M.j.find(q => q !== p && q.tombe); if (ko) return this.but = { x: ko.x, y: ko.y, ami: ko }; return this.but = { ...(this.o.pos || M.dep), r: 60 }; }
  veutPouvoir(M, p, m) { return this.o.sort ? true : super.veutPouvoir(M, p, m); }
  /* armes qu'on pose : aller à un endroit, appuyer, passer au suivant */
  poser(M, p, dt) {
    const I = { dx: 0, dy: 0, a: 0, vise: 200, tir: false, tir2: false }, L = this.o.pose, m = M.mo[0], q = L[this.iP = (this.iP || 0) % L.length], d = dist(q.x, q.y, p.x, p.y); this.att = (this.att || 0) - dt; if (this.att > 0) { I.tir = !!q.tape && this.att % .5 < .06; } else if (d > 12) { I.dx = (q.x - p.x) / d; I.dy = (q.y - p.y) / d; } else { I.tir = !!q.tir; this.att = q.att || .15; this.iP++; }
    I.a = m ? Math.atan2(m.y - p.y, m.x - p.x) : 0; return I;
  }
  jouer(M, p, dt) { if (this.o.pose) return this.poser(M, p, dt); const I = super.jouer(M, p, dt); if (this.o.calme) I.tir = I.tir2 = I.pouvoir = false; return I; }
}
const Scenes = {
  s: null,
  brancher(f) { this.arreter(); const cv = f.querySelector('canvas.scene'); if (!cv) return; try { this.s = this.creer(cv, cv.dataset.s); } catch (e) { console.warn('Scène', cv.dataset.s, e); cv.remove(); this.s = null; } },
  arreter() { this.s = null; },
  toile(k) { return `<canvas class="scene" data-s="${k}"></canvas>`; },
  /* pendant qu'une scène tourne, le moteur croit que c'est elle la partie */
  dans(s, f) { const K = ['M', 'moi', 'R', 'robots', 'hote', 'lent', 'vue'], a = K.map(k => Jeu[k]); Object.assign(Jeu, { M: s.M, moi: s.moi, R: s.R, robots: s.robots, hote: true }); try { return f(); } finally { K.forEach((k, i) => { Jeu[k] = a[i]; }); } },
  creer(cv, k) { const [t, ...a] = k.split(':'), s = { cv, k, t, a, acc: 0 }; s.W = { arme: 500, rarete: 500, pouvoir: 500, sort: 640, monstre: 640, elite: 600, piege: 800, lieu: 800, alter: 800, partie: 800, duel: 860, secours: 540, tandem: 500 }[t] || 800; if (t === 'monstre' && MONSTRES[a[0]].boss) s.W = 880; s.R = new RenduScene(cv, s.W); this.monter(s); return s; },
  /* (re)commence la scène */
  monter(s) { s.T = 0; s.robots = {}; s.fin = 30; s.suit = s.vie = s.cam = s.fixe = s.dessus = s.sombre = s.m = null; s.lance = s.ouv = s.pr = s.abs = 0; const M = s.M = this[s.t](s, ...s.a); M.demo = true; s.moi = M.j[0]; s.R.sombre = s.sombre; this.dans(s, () => { if (!s.pret || s.sombre) { s.R.etage(M); culsDeSac(M); } Jeu.vider(); }); s.pret = 0; { const v = this.cadrer(s); s.R.cam.x = v.x; s.R.cam.y = v.y; } for (const p of M.j) { p.ax = p.x; p.ay = p.y; } },
  /* terrain vide de n cases sur m, tout ouvert ; les murs voulus se posent ensuite */
  terrain(o, n, m, murs) {
    const M = new Monde({ mode: 'tuto', diff: 'difficile', graine: 'scene' + Math.random(), ...o }), L = M.L = new Laby(n, m); for (let j = 1; j < L.H - 1; j++) for (let i = 1; i < L.W - 1; i++) L.set(i, j, SOL); if (murs) murs(L); L.v++; L.salles = [{ c: 0, l: 0, w: n, h: m }]; L.meubler([]);
    M.prof = o.prof || 1; M.vu = new Uint8Array(n * m).fill(1); M.flux = new Map(); M.flV = {}; M.dep = { x: centre(0) + 60, y: (L.m * PAS + MUR) / 2 }; M.lant = { x: M.dep.x, y: M.dep.y, g: 0 }; M.Dd = Array(n * m).fill(6); M.r = new Hasard(M.graine); M.sceaux = 0; M.tLim = 0; M.traque = 0; M.nVag = 0; M.tVag = M.tErr = M.tObj = M.tTr = 1e9; M.tFeu = 4; M.tGr = GRILLE_T; M.huile = 150; return M;
  },
  acteur(s, M, x, y, o = {}) { const i = M.j.length, p = classer(new Joueur('sc' + i, '', COULEURS[i]), o.cl || 'furie', o.so || 0); p.robot = 1; p.armes = (o.armes || ['arc', 'epee']).map(q => typeof q === 'string' ? { k: q, n: 1, r: 0, w: [] } : q); while (p.armes.length < 2) p.armes.push(null); p.x = x; p.y = y; p.nt0 = { r: 0, f: 0 }; p.hist = []; M.j.push(p); s.robots[p.id] = new Acteur(o); return p; },
  mannequins(M, l) { for (const [x, y] of l) { const m = M.creer('mannequin', x, y); m.x0 = m.x; m.y0 = m.y; m.pv = m.pvm = 1e6; } },
  milieu(M) { return { x: (M.L.n * PAS + MUR) / 2, y: (M.L.m * PAS + MUR) / 2 }; },

  /* ── chaque sorte de page ── */
  piege(s, k) {
    const COUL = ['presse', 'scie', 'piques', 'dard', 'balancier', 'girouette', 'machoire', 'canon', 'vapeur', 'arc', 'herse'], couloir = COUL.includes(k), croise = k === 'girouette', M = couloir ? this.terrain({ prof: 5 }, 5, 3, L => { for (let j = 1; j < L.H - 1; j++) for (let i = 1; i < L.W - 1; i++) if (j !== 3 && !(croise && i === 5)) L.set(i, j, PLEIN); }) : this.terrain({ prof: 5 }, 4, 2);
    const L = M.L; if (!couloir) L.salles = [{ c: 1, l: 0, w: 2, h: 2 }]; else { L.salles = []; M.Dd[L.id(0, 1)] = M.Dd[L.id(4, 1)] = 0; } const y = this.milieu(M).y, cas = couloir ? (croise || ['piques', 'vapeur', 'balancier', 'machoire', 'arc', 'herse'].includes(k) ? [2] : [1, 2, 3]).map(c => ({ c, l: 1, d: 6, i: L.id(c, 1) })) : []; let l = []; M.tousP = PIEGES_INF.includes(k);
    for (let e = 0; e < 900 && !l.length; e++) { const q = creerPieges(M, cas, new Hasard('p' + e), 1); if (q[0] && q[0].k === k) l = q.filter(o => o.k === k); } if (!l.length) throw new Error('piège introuvable'); M.pieges = l; M.mode = 'tuto';
    const a = { x: centre(0), y }, b = { x: centre(L.n - 1), y }; if (!couloir) { a.x -= 40; b.x += 40; } this.acteur(s, M, a.x, a.y, { calme: 1, va: [b, a] }); s.fixe = { ...this.milieu(M), w: couloir ? 620 : 600 }; s.fin = 40; return M;
  },
  lieu(s, k, mut) { const M = new Monde({ mode: 'descente', diff: 'tranquille', graine: 'sc' + Math.random() }); M.lieu = k; M.prof = k === 'antre' ? 4 : 1; if (mut) M.muts = [mut]; const h = new Hasard(M.graine); for (let i = 0; i < 2; i++) this.acteur(s, M, 0, 0, { libre: 1, cl: LISTE_CLASSES[h.ent(0, 4)], armes: CLASSES[LISTE_CLASSES[h.ent(0, 4)]].arm.slice() }); s.moi = M.j[0]; M.demo = true; this.dans({ ...s, M }, () => { M.etage(); Jeu.vider(); }); s.pret = 1; s.suit = 1; s.fin = 70; return M; },
  partie(s) { return this.lieu(s, 'crypte'); },
  duel(s, t = 'cristal') { const M = new Monde({ mode: 'duel', diff: 'difficile', graine: 'sc' + Math.random(), duT: t }); M.demo = true; for (let i = 0; i < 4; i++) { const p = this.acteur(s, M, 0, 0, { libre: 1, cl: LISTE_CLASSES[i], armes: CLASSES[LISTE_CLASSES[i]].arm.slice() }); p.eq = i % 2; p.coul = EQUIPE[p.eq].j[i >> 1]; } s.moi = M.j[0]; this.dans({ ...s, M }, () => { M.etage(); Jeu.vider(); }); s.pret = 1; s.suit = 1; s.fin = 80; return M; },
  secours(s) { const M = this.terrain({ mode: 'descente' }, 5, 3), c = this.milieu(M); this.acteur(s, M, c.x - 170, c.y, { calme: 1, pos: { x: c.x - 170, y: c.y } }); const q = this.acteur(s, M, c.x + 90, c.y, { calme: 1, pos: { x: c.x + 90, y: c.y } }); s.vie = () => { if (!q.tombe && s.T > (s.pro || 1)) { q.tombe = true; q.tTombe = 0; q.perT = 0; q.relT = 0; s.pro = s.T + 7; } if (q.tombe) s.pro = s.T + 3; }; s.pro = 1; s.fin = 1e9; return M; },
  tandem(s) { const M = this.terrain({}, 5, 3), c = this.milieu(M); for (const [i, a] of ['epee', 'arc'].entries()) this.acteur(s, M, c.x - 120, c.y + (i ? 70 : -40), { cl: LISTE_CLASSES[i], armes: [a], pos: { x: c.x - 120, y: c.y + (i ? 70 : -40) } }); this.mannequins(M, [[c.x + 60, c.y]]); s.fin = 1e9; return M; },

  /* une image ; vrai si une scène est à l'écran */
  joue(dt) {
    const s = this.s; if (!s) return false; if (!s.cv.isConnected) { this.arreter(); return false; } if (document.hidden) return true;
    try { if (s.T > s.fin || s.M.fini) this.monter(s); s.acc = Math.min(.2, s.acc + dt); while (s.acc >= 1 / 60) { s.acc -= 1 / 60; this.pas(s, 1 / 60); }
      this.dans(s, () => this.peindre(s, dt));
    } catch (e) { console.warn('Scène', s.k, e); s.cv.remove(); this.arreter(); } return true;
  },
  pas(s, dt) { s.T += dt; const M = s.M; this.dans(s, () => { for (const p of M.j) if (s.robots[p.id]) majJoueur(M, p, s.robots[p.id].jouer(M, p, dt), dt, a => M.action(p, a)); if (s.vie) s.vie(M, dt); M.pas(dt); /* « Parfait ! » n'a rien à faire dans la scène d'un sort ou d'une arme */ if (['sort', 'arme', 'elite', 'alter', 'monstre'].includes(s.t)) M.sortie = M.sortie.filter(q => q.e.k !== 'parfait'); for (const { e } of M.sortie) if (e.t === 'deg') s.R.chiffre(e.x, e.y, e.v, e.c); Jeu.vider(); if (!s.suit && s.t !== 'secours' && s.a[0] !== 'secours') for (const p of M.j) { if (s.t === 'sort' && p === M.j[1]) continue; p.pv = p.pvm; p.tombe = false; } }); },
  REGLE: {}, /* rempli par scenes2.js */
};
{ const im = Jeu.image; Jeu.image = function (dt, d) { if (d && Scenes.joue(dt) && (this.M && this.M.demo || this.pause)) return; return im.call(this, dt, d); }; }
{ const A = UI.act, fe = UI.fenetre, scene = (k, f) => { const c = Scenes.toile(k), a = UI.fenetre; UI.fenetre = function (i, col, t, h, b, m) { UI.fenetre = a; return a.call(this, i, col, t, c + h, b); }; try { f(); } finally { UI.fenetre = a; } };
  for (const k of ['monstre', 'lieu', 'piege', 'elite', 'rarete', 'pouvoir', 'alter']) { const f = A[k]; A[k] = function (q) { scene(k + ':' + q, () => f.call(this, q)); }; }
  { const f = A.regle; A.regle = function (i) { scene(Scenes.REGLE[this.regles[i][0]] || 'partie', () => f.call(this, i)); }; }
  { const f = UI.infoArme; UI.infoArme = function (k, n, r, w) { scene('arme:' + k + (n ? `:${r || 0}:${(w || []).join('+')}` : ''), () => f.call(this, k, n, r, w)); }; }
  UI.sceneF = function (k, ...a) { scene(k, () => this.fenetre(...a)); };
  A.voirSort = function (k, i) { const q = SORTS[k][i], C = CLASSES[k]; scene(`sort:${k}:${i}`, () => this.fenetre(q[1], C.c, q[0], `<p>${q[2]}</p>`)); };
}
