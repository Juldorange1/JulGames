/* node lanterne/outils/robots.js [parties] [niveau] : des robots jouent, on mesure durées et profondeurs */
const fs = require('fs'), vm = require('vm'), path = require('path'); const js = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const autre = process.env.ROBOT; const src = ['base', 'donnees', 'labyrinthe', 'pieges', 'joueur', 'monde', 'monstres', 'bestiaire', 'robot'].map(f => (f === 'robot' && autre ? fs.readFileSync(autre, 'utf8') : js(f + '.js')).replace("'use strict';", '')).join('\n');
const N = +process.argv[2] || 12, NIV = +process.argv[3] || .75, SEUL = process.argv[4];
const code = src + `
function partie(mode, diff, nb, graine, niv, max, arme) {
  const M = new Monde({ mode, diff, graine }), R = {}, tEt = []; for (let i = 0; i < nb; i++) { const p = new Joueur('r' + i, 'R' + i, '#fff'); p.robot = 1; p.armes[1] = { k: LISTE_ARMES[1 + Math.floor(Math.random() * 20)], n: 1, r: 0 }; M.j.push(p); R[p.id] = new Robot(niv); }
  if (arme) { for (const p of M.j) p.armes = [{ k: arme, n: 1, r: 0 }, null]; } M.etage(); let der = 0, prof = 1; const vide = () => { let g = 0; while (M.sortie.length && g++ < 5000) { const { to, e } = M.sortie.shift(); if (to) { const p = M.j.find(q => q.id === to); if (p) recevoirJoueur(M, p, e, a => M.action(p, a)); } } }; vide();
  const dt = 1 / 60; let bloque = 0;
  while (!M.fini && M.T < max) { if (arme) for (const p of M.j) { p.armes = [{ k: arme, n: Math.floor(M.force), r: 1, w: [] }, null]; M.objets = M.objets.filter(o => o.k !== 'arme'); } for (const p of M.j) majJoueur(M, p, R[p.id].jouer(M, p, dt), dt, a => M.action(p, a)); M.pas(dt); vide(); if (M.prof !== prof) { tEt.push(M.T - der); der = M.T; prof = M.prof; }
    for (const p of M.j) if (!Number.isFinite(p.x + p.y) || (p.mur = M.L.solide(tuile(p.x), tuile(p.y)) ? (p.mur || 0) + 1 : 0) > 6) throw new Error('joueur dans un mur ' + mode + ' ' + graine); for (const m of M.mo) if (!Number.isFinite(m.x + m.y + m.pv)) throw new Error('monstre invalide ' + m.k); }
  return { score: M.score(), T: M.T, tEt, ici: Math.round(M.tEt), fini: M.fini || 'limite', st: M.st, prof: M.prof, pos: M.fini ? "" : M.j.map(p => { const b = R[p.id].but; return b ? [Math.round(b.x), Math.round(b.y), b.ob && b.ob.k, b.ami && b.ami.nom].join(" ") : "-"; }).join() };
}
globalThis.partie = partie; globalThis.Laby = Laby; globalThis.Hasard = Hasard; globalThis.LISTE_ARMES = LISTE_ARMES;`;
vm.runInThisContext(code, { filename: 'jeu.js' });
const med = l => l.sort((a, b) => a - b)[l.length >> 1];
const arm = {};
if (SEUL === "armes") { const [Q0, Q1] = (process.argv[5] || "0-99").split("-").map(Number); for (const k of LISTE_ARMES.slice(Q0, Q1)) { const R = []; for (let i = 0; i < N; i++) R.push(partie('descente', 'difficile', 1, 'arme' + i, NIV, 700, k)); const T = R.reduce((a, r) => a + r.T, 0), t = R.reduce((a, r) => a + r.st.tues, 0); console.log(k.padEnd(10), 'étage médian', med(R.map(r => r.prof)), 'moyen', (R.reduce((a, r) => a + r.prof, 0) / N).toFixed(1), 'tués/min', (t / T * 60).toFixed(1)); } process.exit(); }
for (const [mode, diff, nb] of [['descente', 'tranquille', 1], ['descente', 'difficile', 1], ['descente', 'difficile', 4], ['descente', 'cauchemar', 4], ['fuite', 'difficile', 1], ['fuite', 'difficile', 4], ['pillage', 'difficile', 1], ['pillage', 'difficile', 4], ['veillee', 'difficile', 1], ['veillee', 'difficile', 4], ['maitres', 'difficile', 1], ['maitres', 'difficile', 4], ['descente', 'enfer', 1]]) {
  if (SEUL && !(mode + nb).startsWith(SEUL)) continue; const R = []; const t0 = Date.now(); for (let i = 0; i < N; i++) R.push(partie(mode, diff, nb, "essai" + i, NIV, +process.env.MAX || 700)); const f = {}; for (const r of R) { f[r.fini] = (f[r.fini] || 0) + 1; for (const k in r.st.dmg) arm[k] = (arm[k] || 0) + r.st.dmg[k]; if (r.fini === 'limite') console.log('  limite', mode, nb, 'étage', r.prof, 'depuis', r.ici, 's', r.pos.slice(0, 200)); }
  console.log(`${mode} ${diff} ${nb}j : score médian ${med(R.map(r => r.score))} (max ${Math.max(...R.map(r => r.score))}), durée ${Math.round(med(R.map(r => r.T)))} s, par étage ${Math.round(med(R.flatMap(r => r.tEt).concat(0)) || 0)} s, fins ${JSON.stringify(f)}, tués ${med(R.map(r => r.st.tues))}  [${Date.now() - t0} ms]`);
}
console.log(Object.entries(arm).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(v / 1000) + 'k').join(', '));
