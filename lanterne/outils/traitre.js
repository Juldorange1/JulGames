/* node outils/traitre.js [parties] [traitre|groupe] [difficulté] [0 près|1 loin] [graine]
   Le « joueur » est un robot de très bon niveau (.42) avec toute sa vie ; les trois autres sont les bots du jeu.
   traitre : le joueur est le traître. groupe : le traître est un bot. On compte qui gagne. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['base', 'donnees', 'formes', 'labyrinthe', 'pieges', 'joueur', 'monde', 'classes', 'sorts', 'sorts2', 'meubles', 'infini', 'monstres', 'bestiaire', 'monstres2', 'maitres2', 'ajouts', 'robot', 'duel', 'traitre'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8')).join('\n;');
const [N, ROLE, DIFF, LOIN, G] = [+process.argv[2] || 8, process.argv[3] || 'traitre', process.argv[4] || 'difficile', +process.argv[5] || 0, process.argv[6] || 'a'];
vm.runInThisContext(src + `
if (process.env.TR) Object.assign(TRAITRE, JSON.parse(process.env.TR));
globalThis.partie = (g, role, diff, loin) => {
  const M = new Monde({ mode: 'descente', diff, graine: g }), R = {}, h = new Hasard(g + 'x'); for (let i = 0; i < 4; i++) { const p = new Joueur('r' + i, 'R' + i, '#fff'); p.robot = i ? 1 : 0; classer(p, h.choix(LISTE_CLASSES), h.ent(0, 6)); p.armes = CLASSES[p.cl].arm.map(k => ({ k, n: 1, r: 0, w: [] })); M.j.push(p); }
  M.trahir(role === 'traitre' ? 'r0' : 'r' + h.ent(1, 3), loin); for (const [i, p] of M.j.entries()) { R[p.id] = new Robot(i ? TRAITRE.niv ?? .42 : .42); if (i) (typeof affaiblirTra === 'function' ? affaiblirTra : affaiblir)(p, M); } if (process.env.TOUS) for (const p of M.j) p.robot = 1;
  M.etage(); const vide = () => { let n = 0; while (M.sortie.length && n++ < 5000) { const { to, e } = M.sortie.shift(); if (to) { const p = M.j.find(q => q.id === to); if (p) recevoirJoueur(M, p, e, a => M.action(p, a)); } } }; vide(); const dt = 1 / 60; let hes = 2, arr = 0;
  while (!M.fini && M.T < 1300) { for (const p of M.j) { const I = R[p.id].jouer(M, p, dt); /* une personne regarde, hésite, cherche son chemin : elle n'avance pas sans arrêt comme un robot */ if (p.id === 'r0' && !R.r0.cib && !M.j.some(q => q.tombe)) { if ((hes -= dt) < 0) { arr = !arr; hes = arr ? 1 + h.n() * 2 : 1.5 + h.n() * 2; } if (arr && !I.dash && !R.r0.menaces(M, p).length) I.dx = I.dy = 0; } majJoueur(M, p, I, dt, a => M.action(p, a)); } M.pas(dt); vide(); }
  return { c: M.fini || 'limite', prof: M.prof, T: Math.round(M.T / VIT), pi: M.j.find(p => p.id === M.tra).nPi || 0, su: M.sur ? M.sur.size : 0, ch: M.j.map(p => (p.id === M.tra ? 'T' : '') + (p.chutes || 0)).join(), sus: Object.entries(M.sus || {}).filter(q => q[1] >= TRAITRE.mefie).map(q => q[0].split('>')[1] === M.tra ? 'v' : 'f').join('') };
};`, { filename: 'jeu.js' });
const R = [], t0 = Date.now(), L = +process.env.S || 55; for (let i = 0; i < N && (Date.now() - t0) / 1000 < L; i++) R.push(partie('t' + G + i, ROLE, DIFF, LOIN)); const gt = r => !['but', 'traitre'].includes(r.c), f = {}; for (const r of R) f[r.c] = (f[r.c] || 0) + 1;
console.log(`${ROLE} ${DIFF} ${LOIN ? 'loin' : 'près'} : traître gagne ${R.filter(gt).length}/${R.length}  ${JSON.stringify(f)}  durée ${Math.round(R.reduce((s, r) => s + r.T, 0) / R.length)} s  ${Math.round((Date.now() - t0) / R.length)} ms/partie`); if (process.env.V) for (const r of R) console.log('  ', JSON.stringify(r));
