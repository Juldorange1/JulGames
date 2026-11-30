/* Rassemble les problèmes trouvés par generer-problemes.js dans js/problemes-data.js.
   node assembler-problemes.js sortie.js fichier1.jsonl fichier2.jsonl … */
'use strict';
const fs = require('fs');
const { score, niveau } = require('./difficulte.js');
const [, , SORTIE, ...FICHIERS] = process.argv;

const hache = (t) => { let h = 5381; for (const c of t) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const vus = new Set();
const tous = [];
for (const f of FICHIERS) {
  if (!fs.existsSync(f)) continue;
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!l.trim()) continue;
    const x = JSON.parse(l);
    // même position de départ = même problème
    const cle = x.fen.split(' ').slice(0, 4).join(' ') + x.erreur;
    if (vus.has(cle)) continue;
    vus.add(cle);
    const s = score(x);
    tous.push({ id: hache(cle), niveau: niveau(s), f: x.fen, e: x.erreur, s: x.sol.join(' '), n: x.n, m: x.mat ? 1 : 0, score: s });
  }
}
tous.sort((a, b) => a.score - b.score || (a.id < b.id ? -1 : 1));
const lignes = tous.map((x) => JSON.stringify({ id: x.id, niveau: x.niveau, f: x.f, e: x.e, s: x.s, n: x.n, m: x.m }));
fs.writeFileSync(SORTIE, '/* Problèmes fabriqués et vérifiés avec Stockfish 19 (outils/generer-problemes.js). */\nwindow.PROBLEMES = [\n' + lignes.join(',\n') + '\n];\n');
const c = {}, n = {};
for (const x of tous) { c[x.niveau] = (c[x.niveau] || 0) + 1; n[x.n] = (n[x.n] || 0) + 1; }
console.log(tous.length + ' problèmes', c, 'coups :', n);
