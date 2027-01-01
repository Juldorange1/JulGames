/* Le Sans-nom : trois armes, dix sorts. Règles seulement ; les dessins sont dans rien2.js */
'use strict';
CLASSES.rien = { nom: 'Sans-nom', ico: 'c_rien', c: '#e4e4ea', k: {}, arm: ['lamevol', 'revolver'], mains: 3, long: 1, but: 'Tout et rien à la fois', tal: 'Tu portes trois armes.' };
REGLE.rien = { 1: .85, 5: 1.2, 8: .8 };
/* tous les sorts d'attaque des autres, pour les emprunter */
const EMPRUNTS = LISTE_CLASSES.flatMap(k => SORTS[k].map((q, n) => [k, n, q[3]])).filter(q => q[2] === 'a');
/* lance le sort d'une autre classe, à sa propre force */
const emprunte = (S, k, n, fo) => { const p = S.p, c = p.cl, s = p.so; p.cl = k; p.so = n; let T; try { T = S.M.preparer(p, { a: p.a ?? S.a, v: S.v, q: 1, fo: fo * S.q }); } finally { p.cl = c; p.so = s; } S.M.tous({ t: 'pouv', p: p.id, k, n, x: Math.round(p.x), y: Math.round(p.y), a: p.a, q: undefined }); SORTS[k][n][4](T); };
SORTS.rien = [
  ['Billard', 's9_bille', 'Une bille rebondit huit fois. Chaque mur la rend plus rapide et plus forte.', 'a', S => S.zone({ k: 'billard', x: S.x + S.ux * 24, y: S.y + S.uy * 24, vx: S.ux * 430, vy: S.uy * 430, r: 17, t: 8, reb: 1, n: 0, d: S.D * 62 })],
  ['Trois, deux, un', 's9_compte', 'Trois ondes partent de toi, une par seconde, de plus en plus larges.', 'a', S => { S.zone({ k: 'compte', x: S.x, y: S.y, r: 30, t: 3, suit: S.p.id, l: 3 }); [[1, 130, 70], [2, 190, 105], [3, 260, 170]].forEach(([t, r, d]) => S.plus(t, () => { if (!S.p.tombe) S.cogne(S.p.x, S.p.y, r, d, { eto: .3 }); })); }],
  ['Emprunt', 's9_copie', 'Relance le dernier sort d’un autre joueur. Sinon, un sort d’attaque au hasard.', 'a', S => { const d = S.M.derS, q = d && d.p !== S.p.id && d.k !== 'rien' ? [d.k, d.n] : S.M.hz.choix(EMPRUNTS); emprunte(S, q[0], q[1], .95); }],
  ['Rature', 's9_rature', 'Marche pendant 4 secondes : tout ton chemin explose ensuite d’un coup.', 'a', S => S.zone({ k: 'rature', x: S.x, y: S.y, r: 30, t: 4, suit: S.p.id, d: S.D * 260 })],
  ['Pendule', 's9_pendule', 'Un poids se balance devant toi et assomme tout sur son passage, 9 secondes.', 'a', S => { const q = S.avant(150), A = S.a + Math.PI / 2, lib = a => Math.max(30, Math.min(230, S.L.rayon(q.x, q.y, Math.cos(a), Math.sin(a), 260).d - 26)); S.zone({ k: 'pendule', x: q.x, y: q.y, a: A, r: 26, t: 9, l: Math.round(lib(A)), v: Math.round(lib(A + Math.PI)), d: S.D * 74 }); }],
  ['Élastique', 's9_elast', 'Cours : au bout de 3 secondes, tu reviens d’un trait et tranches tout entre les deux.', 'a', S => S.zone({ k: 'elast', x: S.x, y: S.y, r: 20, t: 3, d: S.D * 290 })],
  ['Rosace', 's9_rosace', 'Toutes tes armes frappent dans huit directions à la fois.', 'a', S => {
    S.p.armes.filter(Boolean).forEach((A, i) => S.plus(.02 + i * .28, () => { const p = S.p, M = S.M; if (p.tombe) return; for (let j = 0; j < 8; j++) { const a = p.a + (j + i / 3) * TAU / 8; if (REFAIT.has(A.k)) { const g = { t: 'att', k: A.k, i: 0, n: A.n, r: A.r || 0, w: A.w || [], x: p.x, y: p.y, a, b: 1, f: forceJ(p) * p.k.fo * S.q * .95, ch: 1, v: 250, s: 0, pou: 1, zone: 1 }; M.tous({ t: 'coup', de: 0, i: 0, k: g.k, x: g.x, y: g.y, a, ch: 1, v: g.v, b: 1, s: 0 }); M.attaque(p, g); } else S.M.tir({ ami: 1, p: p.id, k: 'dague', x: p.x + Math.cos(a) * 18, y: p.y + Math.sin(a) * 18, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, r: 8, dmg: S.D * 46, perce: 1, vie: .6, pou: 1 }); } })); }],
  ['Rendre la monnaie', 's9_monnaie', 'Toute la vie perdue ces 5 dernières secondes repart en dégâts autour de toi.', 'f', S => { let v = 0, av = null; for (const h of S.p.hist || []) { if (av !== null && h[2] < av) v += av - h[2]; av = h[2]; } if (av !== null && S.p.pv < av) v += av - S.p.pv; const f = Math.min(1, v / S.p.pvm); S.cogne(S.x, S.y, 170 + 110 * f, 90 + 520 * f, { eto: .4 + f, kb: 420 }); }],
  ['Point final', 's9_point', 'Un tout petit point apparaît où tu vises. Une seconde plus tard, il écrase tout.', 'f', S => { const q = S.vise(430); S.boum(q.x, q.y, 46, 1, 620, { k: 'bombe' }); }],
  ['Trois hasards', 's9_des', 'Trois sorts d’attaque des autres classes, tirés au sort, l’un après l’autre.', 'a', S => { for (let i = 0; i < 3; i++) { const q = S.M.hz.choix(EMPRUNTS); S.plus(.02 + i * .8, () => { if (!S.p.tombe) emprunte(S, q[0], q[1], .42); }); } }],
];
/* où est le poids du pendule : l d'un côté, v de l'autre */
const POIDS = z => { const s = Math.sin((z.t0 - z.t) * 2.7), d = s * (s > 0 ? z.l : z.v || z.l); return { x: Math.cos(z.a) * d, y: Math.sin(z.a) * d }; };
Object.assign(ZONES2, {
  billard(z, dt, o) {
    const t = this.avancerZone(z, dt); if (t) { z.n++; z.vx *= 1.13; z.vy *= 1.13; this.fx('choc', z.x, z.y); if (z.n >= 8) { z.t = 0; return; } }
    for (const m of o.mo) if (!m.nt && dm(m, z.x, z.y) < z.r + m.r && !o.attend(z, m, .35)) o.cogne(z, m, z.d * (1 + .3 * z.n), { kb: 260, eto: .2 });
  },
  rature(z, dt, o) {
    const p = o.P(z), l = z.ch = z.ch || []; if (!p || p.tombe) { z.t = 0; return; } const d = l[l.length - 1]; if ((!d || dist(d[0], d[1], p.x, p.y) > 26) && l.length < 60) l.push([p.x, p.y]); if (z.t > 0) return;
    for (const q of l) this.tous({ t: 'forme', f: 'rond', c: 'rien', x: Math.round(q[0]), y: Math.round(q[1]), r: z.r }); for (const m of o.mo) if (!m.nt && l.some(q => dm(m, q[0], q[1]) < z.r + m.r)) o.cogne(z, m, z.d, { kb: 120, eto: .5 });
  },
  pendule(z, dt, o) { const q = POIDS(z), x = z.x + q.x, y = z.y + q.y; for (const m of o.mo) if (!m.nt && dm(m, x, y) < z.r + m.r && !o.attend(z, m, .55)) { this.fx('choc', x, y); o.cogne({ ...z, x, y }, m, z.d, { kb: 380, eto: .5 }); } },
  elast(z, dt, o) {
    if (z.t > 0) return; const p = o.P(z); if (!p || p.tombe) return; const x = p.x, y = p.y, l = dist(x, y, z.x, z.y), a = Math.atan2(z.y - y, z.x - x); this.tous({ t: 'forme', f: 'trait', c: 'rien', x: Math.round(x), y: Math.round(y), a, l: Math.round(l), w: 24 });
    for (const m of o.mo) if (!m.nt && o.seg(m, x, y, z.x, z.y) < 24 + m.r) o.cogne({ ...z, x, y }, m, z.d * (.55 + .45 * Math.min(1, l / 420)), { kb: 200, eto: .6 }); this.fx('tp', x, y); p.x = z.x; p.y = z.y; this.ev(p.id, { t: 'vient', x: z.x, y: z.y }); this.fx('tp', z.x, z.y);
  },
  compte() { },
});
Object.assign(ICO, {
  c_rien: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', s9_bille: 'M7 13a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 14l4-7 3 6 5-10M2 2h20', s9_compte: 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16', s9_copie: 'M4 8h11v13H4zM9 8V3h11v13h-5M7 12h5M7 16h5',
  s9_rature: 'M2 6l18 2L3 13l18 2L6 20M20 8l-2-2M20 8l-2 2', s9_pendule: 'M4 3h16M12 3l6 12M18 15a3 3 0 1 0 .1 0M5 17c2 3 5 4 8 4M5 17l0 4M5 17l4 0', s9_elast: 'M4 9a3 3 0 1 0 .1 0M7 12c3-4 4 4 7 0s4 4 7 0M21 12l-3-3M21 12l-3 3', s9_rosace: 'M12 12V2M12 12v10M12 12H2M12 12h10M12 12L5 5M12 12l7 7M12 12l7-7M12 12l-7 7M10 4l2-2 2 2M10 20l2 2 2-2M4 10l-2 2 2 2M20 10l2 2-2 2', s9_monnaie: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 9h8l-2.500-2.500M16 15H8l2.500 2.500', s9_point: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM12 1v5M12 18v5M1 12h5M18 12h5', s9_des: 'M3 8l7-4 7 4v8l-7 4-7-4zM3 8l7 4 7-4M10 12v8M10 8h.01M6 13h.01M14 13h.01M20 3v4M20 11v.01',
});
/* le dernier sort lancé par quelqu'un, pour pouvoir l'emprunter */
{ const p0 = Monde.prototype.pouvoir; Monde.prototype.pouvoir = function (p, a) { const n = p.nPou || 0, v = p0.call(this, p, a); if ((p.nPou || 0) > n) this.derS = { p: p.id, k: p.cl, n: p.so }; return v; }; }
