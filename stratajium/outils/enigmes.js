// Vérifie que chaque énigme se gagne de force (recherche complète contre toutes les réponses) avec le moteur actuel.
// node outils/enigmes.js [début] [fin]
const fs = require('fs'), path = require('path');
global.self = global; global.window = global;
eval(fs.readFileSync(path.join(__dirname, '../js/engine.js'), 'utf8') + '\n;global.StratEngine = StratEngine;');
eval(fs.readFileSync(path.join(__dirname, '../js/puzzles.js'), 'utf8') + '\n;global.PUZZLES = PUZZLES;');
const E = StratEngine();
const deser = str => JSON.parse(str, (k, v) => !v || !v.__t ? v : k === 'b' && v.__t === 'Int8Array' ? Int16Array.from(v.a, x => x < -2 ? x + 256 : x) : new self[v.__t](v.a));
let nodes = 0;
const memo = new Map();
// moi (camp 0) au trait, k tours restants : existe-t-il une victoire forcée ?
function win(s, k) {
  const key = E.hashS(s) + ':' + k; if (memo.has(key)) return memo.get(key);
  let r = false;
  for (const a of E.gen(s, true)) {
    nodes++;
    const c = E.apply(E.clone(s), a);
    if (c.winner === 0) { r = a; break; }
    if (c.winner !== null) continue;
    if (c.turn === 0) { if (win(c, k)) { r = a; break; } continue; }
    if (k <= 1) continue;
    if (lose(c, k - 1)) { r = a; break; }
  }
  memo.set(key, r); return r;
}
// l'adversaire au trait : toutes ses réponses doivent perdre
function lose(s, k) {
  const acts = E.gen(s, true); if (!acts.length) return false;
  for (const b of acts) {
    nodes++;
    const c = E.apply(E.clone(s), b);
    if (c.winner === 0) continue;
    if (c.winner !== null) return false;
    if (c.turn === 1) { if (!lose(c, k)) return false; continue; }
    if (!win(c, k)) return false;
  }
  return true;
}
const a0 = +(process.argv[2] || 0), a1 = +(process.argv[3] || PUZZLES.length);
const bad = [];
for (let i = a0; i < a1; i++) {
  const P = PUZZLES[i], s = deser(P.s); memo.clear(); nodes = 0; const t0 = Date.now();
  const ok = s.turn === 0 && s.winner === null && win(s, P.n);
  // combien de premiers coups gagnent (une seule bonne action voulue)
  let good = 0; if (ok) for (const a of E.gen(s, true)) { const c = E.apply(E.clone(s), a); if (c.winner === 0 || (c.winner === null && (c.turn === 0 ? win(c, P.n) : P.n > 1 && lose(c, P.n - 1)))) good++; }
  console.log(i + 1, 'n=' + P.n, ok ? 'OK' : 'IMPOSSIBLE', 'bons premiers coups=' + good, nodes + ' nœuds', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  if (!ok) bad.push(i + 1);
}
console.log('impossibles :', bad.join(' ') || 'aucune');
