/* Ajoute les problèmes de défense (generer-defense.js) à js/problemes-data.js, sans toucher aux autres.
   node ajouter-defense.js ../js/problemes-data.js fichier1.jsonl fichier2.jsonl … */
'use strict';
const fs = require('fs');
const { score, niveau } = require('./difficulte.js');
const [, , DATA, ...FICHIERS] = process.argv;
const hache = (t) => { let h = 5381; for (const c of t) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const texte = fs.readFileSync(DATA, 'utf8');
const ids = new Set([...texte.matchAll(/"id":"([^"]+)"/g)].map((m) => m[1]));
const fens = new Set([...texte.matchAll(/"f":"([^"]+)"/g)].map((m) => m[1].split(' ').slice(0, 4).join(' ')));
const nouveaux = [];
for (const f of FICHIERS) {
  if (!fs.existsSync(f)) continue;
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!l.trim()) continue;
    const x = JSON.parse(l);
    const cle = x.fen.split(' ').slice(0, 4).join(' ');
    const id = 'D' + hache(cle + x.erreur);
    if (ids.has(id) || fens.has(cle)) continue;
    ids.add(id); fens.add(cle);
    nouveaux.push(JSON.stringify({ id, niveau: niveau(score(x)), f: x.fen, e: x.erreur, s: x.sol.join(' '), n: x.n, m: 0, d: 1 }));
  }
}
const fin = texte.lastIndexOf('];');
if (fin < 0) throw new Error('fin de liste introuvable');
const avant = texte.slice(0, fin).replace(/\s*$/, '');
fs.writeFileSync(DATA, avant + (nouveaux.length ? ',\n' + nouveaux.join(',\n') : '') + '\n' + texte.slice(fin));
console.log(nouveaux.length + ' problèmes de défense ajoutés');
