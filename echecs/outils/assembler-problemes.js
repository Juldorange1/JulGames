/* Rassemble les problèmes trouvés par generer-problemes.js dans js/problemes-data.js.
   node assembler-problemes.js sortie.js fichier1.jsonl fichier2.jsonl … */
'use strict';
const fs = require('fs');
const [, , SORTIE, ...FICHIERS] = process.argv;

const hache = (t) => { let h = 5381; for (const c of t) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
// petit plateau pour mesurer la difficulté : 1er coup calme ? sacrifice en cours de route ?
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function plateau(fen) {
  const b = {};
  fen.split(' ')[0].split('/').forEach((l, i) => { let c = 0; for (const ch of l) { if (/\d/.test(ch)) c += +ch; else { b['abcdefgh'[c] + (8 - i)] = ch; c++; } } });
  return b;
}
function jouer(b, uci) {
  const de = uci.slice(0, 2), vers = uci.slice(2, 4), promo = uci[4];
  const p = b[de]; let pris = b[vers] || null;
  if (p && p.toLowerCase() === 'p' && de[0] !== vers[0] && !b[vers]) { const c = vers[0] + de[1]; pris = b[c]; delete b[c]; } // en passant
  if (p && p.toLowerCase() === 'k' && Math.abs(de.charCodeAt(0) - vers.charCodeAt(0)) === 2) { // roque
    const r = vers[0] === 'g' ? 'h' : 'a', rv = vers[0] === 'g' ? 'f' : 'd';
    b[rv + de[1]] = b[r + de[1]]; delete b[r + de[1]];
  }
  delete b[de]; b[vers] = promo ? (p === p.toUpperCase() ? promo.toUpperCase() : promo) : p;
  return pris;
}
function materiel(b, blanc) { let m = 0; for (const k in b) { const x = b[k]; if ((x === x.toUpperCase()) === blanc) m += VAL[x.toLowerCase()]; } return m; }
function mesurer(x) {
  const b = plateau(x.fen);
  jouer(b, x.erreur);
  const blanc = x.fen.split(' ')[1] === 'b'; // celui qui résout
  const diff = () => materiel(b, blanc) - materiel(b, !blanc);
  const depart = diff();
  const premierCalme = !b[x.sol[0].slice(2, 4)];
  let sacrifice = 0;
  x.sol.forEach((c, i) => { jouer(b, c); if (i % 2 === 1) sacrifice = Math.max(sacrifice, depart - diff()); });
  return { premierCalme, sacrifice };
}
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
    const t = x.trouve >= 99 ? 20 : x.trouve;
    const me = mesurer(x);
    const score = x.n * 3 + t / 2 + (me.premierCalme ? 4 : 0) + Math.min(6, me.sacrifice * 1.5) + (x.cache ? 4 : 0);
    const niveau = score >= 19 ? 'extreme' : score >= 14 ? 'tres' : 'difficile';
    tous.push({ id: hache(cle), niveau, f: x.fen, e: x.erreur, s: x.sol.join(' '), n: x.n, m: x.mat ? 1 : 0, score });
  }
}
tous.sort((a, b) => a.score - b.score || (a.id < b.id ? -1 : 1));
const lignes = tous.map((x) => JSON.stringify({ id: x.id, niveau: x.niveau, f: x.f, e: x.e, s: x.s, n: x.n, m: x.m }));
fs.writeFileSync(SORTIE, '/* Problèmes fabriqués et vérifiés avec Stockfish 19 (outils/generer-problemes.js). */\nwindow.PROBLEMES = [\n' + lignes.join(',\n') + '\n];\n');
const c = {};
for (const x of tous) c[x.niveau] = (c[x.niveau] || 0) + 1;
console.log(tous.length + ' problèmes', c);
