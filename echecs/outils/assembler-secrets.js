/* Range les mats trouvés par generer-secrets.js dans js/problemes-secrets.js, du plus abordable au plus dur.
   node assembler-secrets.js sortie.js fichier1.jsonl fichier2.jsonl … */
'use strict';
const fs = require('fs');
const [, , SORTIE, ...F] = process.argv, vus = new Set(), l = [];
const hache = (t) => { let h = 5381; for (const c of t) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
for (const f of F) for (const t of fs.readFileSync(f, 'utf8').split('\n')) {
  if (!t.trim()) continue;
  const x = JSON.parse(t), cle = x.fen + x.erreur; if (vus.has(cle)) continue; vus.add(cle);
  // plus dur : mat plus long, premier coup sans échec, sous-promotion ou coups calmes, plus de pièces
  const score = x.n * 10 + (x.echec ? 0 : 9) + (x.sol[0].length > 4 && x.sol[0][4] !== 'q' ? 8 : 0) + x.fen.split(' ')[0].replace(/[\d/]/g, '').length * 0.6;
  l.push({ id: 'S' + hache(cle), f: x.fen, e: x.erreur, s: x.sol.join(' '), n: x.n, m: 1, court: 1, score });
}
l.sort((a, b) => a.score - b.score);
const garde = l.slice(-100), t = garde.length; // vingt parchemins de cinq au plus
fs.writeFileSync(SORTIE, '/* Problèmes secrets (parchemins du mode Spectacle) : mats inédits à trouver au plus court, fabriqués et vérifiés avec\n   Stockfish 19 (outils/generer-secrets.js puis outils/assembler-secrets.js). */\nwindow.PROBLEMES_SECRETS = [\n' + garde.map((x, i) => JSON.stringify({ id: x.id, niveau: i < t * 0.35 ? 'difficile' : i < t * 0.75 ? 'tres' : 'extreme', f: x.f, e: x.e, s: x.s, n: x.n, m: 1, court: 1 })).join(',\n') + '\n];\n');
console.log(l.length + ' trouvés, ' + t + ' gardés ; mats en', garde.reduce((a, x) => (a[x.n] = (a[x.n] || 0) + 1, a), {}));
