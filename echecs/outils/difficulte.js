/* Difficulté d'un problème (partagé par generer-problemes.js et assembler-problemes.js).
   x = { fen: avant l'erreur, erreur, sol: [...], n, trouve, cache } */
'use strict';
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
// 1er coup calme ? sacrifice en cours de route ?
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
function score(x) {
  const t = x.trouve >= 99 ? 20 : x.trouve;
  const me = mesurer(x);
  return x.n * 3 + t / 2 + (me.premierCalme ? 4 : 0) + Math.min(6, me.sacrifice * 1.5) + (x.cache ? 4 : 0);
}
const niveau = (s) => (s >= 19 ? 'extreme' : s >= 14 ? 'tres' : 'difficile');
module.exports = { score, niveau };
