/* node outils/sorts.js : lance chacun des 100 sorts dans la même salle, contre les mêmes monstres, et compare
   dégâts : total infligé par le sort (en coups d'arme de base) · subi : vie perdue en 12 s · soin : vie rendue */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['base', 'donnees','formes', 'labyrinthe', 'pieges', 'joueur', 'monde', 'classes', 'sorts', 'meubles', 'infini', 'monstres', 'bestiaire', 'monstres2','maitres2', 'ajouts', 'robot'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8').replace("'use strict';", '')).join('\n');
/* SCENE=foule (défaut), meute (16 petits serrés), gros (un seul monstre) ou maitre */
globalThis.SCENE = process.env.SCENE || 'foule';
vm.runInThisContext(src + `
globalThis.essai = (cl, so, g) => {
  const M = new Monde({ mode: 'descente', diff: 'difficile', graine: 'sort' + g }), R = []; for (let i = 0; i < 2; i++) { const p = classer(new Joueur('r' + i, 'R', '#fff'), cl, so); p.robot = 1; p.armes[1] = { k: 'epee', n: 1, r: 0 }; M.j.push(p); R.push(new Robot(.42)); }
  M.etage(); for (const { to, e } of M.sortie.splice(0)) if (to) recevoirJoueur(M, M.j.find(q => q.id === to), e, () => { }); M.mo = []; M.pieges = []; const s = M.L.salles.slice().sort((a, b) => b.w * b.h - a.w * a.h)[0], X = (s.c + s.w / 2) * PAS + MUR / 2, Y = (s.l + s.h / 2) * PAS + MUR / 2, p = M.j[0]; for (const [i, q] of M.j.entries()) { q.x = X + i * 40; q.y = Y; q.pv = q.pvm * .6; }
  const vide = () => { let n = 0; while (M.sortie.length && n++ < 5000) { const { to, e } = M.sortie.shift(); if (to) { const q = M.j.find(q => q.id === to); if (e.t === 'soin') soin += Math.min(e.v, q.pvm - q.pv); recevoirJoueur(M, q, e, a => M.action(q, a)); } } }; let soin = 0, deg = 0, subi = 0, tot = 0; vide(); soin = 0;
  for (let i = 0, n = { foule: 7, meute: 16, gros: 1, maitre: 1 }[SCENE]; i < n; i++) { const a = i * TAU / n, z = SCENE === 'meute' ? .7 : 1, m = M.creer(SCENE === 'maitre' ? 'minotaure' : SCENE === 'meute' ? 'rampant' : i ? ['rampant', 'brute', 'boutefeu'][i % 3] : 'brute', X + Math.cos(a) * (110 + i % 3 * 45) * z, Y + Math.sin(a) * (110 + i % 3 * 45) * z, { chasse: 1 }); if (m) { m.pv = m.pvm *= 60; M.L.pousse(m, m.r); } }
  const F = M.frapper; M.frapper = function (m, d, q, o = {}) { const a = m.pv; F.call(this, m, d, q, o); const v = a - Math.max(0, m.pv); tot += v; if (o.pou) deg += v; };
  const base = Math.max(...p.armes.filter(Boolean).map(valArme)) * forceJ(p) * p.k.fo; M.vagues = M.vague = () => { }; M.j[1].chg = 0;
  for (let i = 0; i < 12 * 60; i++) { if (i === 6 && so >= 0) { p.chg = 1; const m = M.mo[0]; M.pouvoir(p, { a: m ? Math.atan2(m.y - p.y, m.x - p.x) : 0, v: 150 }); } p.chg = M.j[1].chg = 0; for (let k = 0; k < 2; k++) { const q = M.j[k], v = q.pv; majJoueur(M, q, R[k].jouer(M, q, 1 / 60), 1 / 60, a => M.action(q, a)); subi += Math.max(0, v - q.pv); if (q.tombe) { q.tombe = false; q.pv = q.pvm * .6; } } M.pas(1 / 60); vide(); }
  return { deg: deg / base, tot: tot / base, subi, soin }; };
globalThis.CL = LISTE_CLASSES; globalThis.SO = SORTS;`, { filename: 'jeu.js' });
const N = +process.argv[2] || 8, seul = process.argv[3];
for (const cl of seul ? [seul] : CL) { const l = []; for (let i = -1; i < 20; i++) { const r = { deg: 0, tot: 0, subi: 0, soin: 0 }; try { for (let g = 0; g < N; g++) { const q = essai(cl, i, g); for (const k in r) r[k] += q[k] / N; } } catch (e) { console.log('ERREUR', cl, i, SO[cl][i] && SO[cl][i][0], e.stack.split('\n').slice(0, 3).join(' | ')); continue; } l.push([i < 0 ? '(aucun)' : i + ' ' + SO[cl][i][0], i < 0 ? '' : SO[cl][i][3], r]); }
  console.log(cl); for (const [n, t, r] of l) console.log(' ', n.padEnd(22), t.padEnd(2), 'sort', String(Math.round(r.deg)).padStart(5), ' total', String(Math.round(r.tot)).padStart(5), ' subi', String(Math.round(r.subi)).padStart(4), ' soin', String(Math.round(r.soin)).padStart(4)); }
