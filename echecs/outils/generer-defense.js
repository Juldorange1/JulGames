/* Fabrique des problèmes de DÉFENSE avec le vrai Stockfish.
   node generer-defense.js <stockfish.exe> <sortie.jsonl> <graine> [minutes]
   1) Stockfish joue contre lui-même avec un peu de hasard.
   2) On cherche une position où l'adversaire vient de jouer un BON coup qui menace quelque chose :
      sans rien faire on perdrait (au moins 2,5 pions), et un SEUL coup tient la position.
   3) On continue tant que chaque coup du défenseur reste le seul qui tient (1 à 4 coups à trouver).
   Chaque coup est revérifié beaucoup plus profond ; les réponses de l'adversaire sont toujours ses meilleures. */
'use strict';
const fs = require('fs');
const { SF, adversaireJuste } = require('./generer-problemes.js');

const [, , EXE, SORTIE, GRAINE = '1', MINUTES = '60'] = process.argv;
let graine = Number(GRAINE) * 7919 + 101;
const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const FIN = Date.now() + Number(MINUTES) * 60000;
const STD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const val = (x) => (!x ? -99999 : x.mat !== null ? (x.mat > 0 ? 100000 - x.mat : -100000 - x.mat) : x.cp);

// le coup n° 1 est-il le SEUL qui tient ? (il garde la position, tous les autres perdent nettement)
const seulQuiTient = (a) => {
  if (!a.length) return false;
  const b = val(a[0]), s = a[1] ? val(a[1]) : -99999;
  return b >= -150 && s <= b - 200 && s <= -170;
};

// la menace : si c'était encore à l'adversaire de jouer, que gagnerait-il ? (on retourne le trait)
// une case est-elle occupée dans cette position ? (le coup qui y arrive est alors une prise)
function occupe(fen, c) {
  const rang = fen.split(' ')[0].split('/')[8 - Number(c[1])];
  let x = 0;
  for (const ch of rang) { if (/\d/.test(ch)) x += +ch; else { if (x === c.charCodeAt(0) - 97) return true; x++; } }
  return false;
}
async function menace(sfv, fen) {
  const ch = fen.split(' ');
  ch[1] = ch[1] === 'w' ? 'b' : 'w'; ch[3] = '-';
  const a = await sfv.analyse(ch.join(' '), [], 1, 'nodes 300000');
  return a.length ? val(a[0]) : 0; // du point de vue de l'adversaire
}

async function construire(sfv, fen0, coup0) {
  const coups = [coup0], sol = [];
  for (let k = 0; k < 4; k++) {
    const a = await sfv.analyse(fen0, coups, 2, 'nodes 1000000');
    if (!seulQuiTient(a)) break;
    coups.push(a[0].coup); sol.push(a[0].coup);
    const r = await sfv.analyse(fen0, coups, 1, 'nodes 800000');
    if (!r.length) break;
    coups.push(r[0].coup); sol.push(r[0].coup);
  }
  if (sol.length % 2 === 0) sol.pop();
  if (!sol.length) return null;
  // difficulté : profondeur où Stockfish trouve enfin la défense ; trouvée tout de suite = trop facile
  let trouve = 99;
  for (const d of [2, 4, 6, 8, 10, 12, 14, 16]) {
    const a = await sfv.analyse(fen0, [coup0], 1, 'depth ' + d);
    if (a.length && a[0].coup === sol[0]) { trouve = d; break; }
  }
  if (trouve <= 4 && sol.length === 1) return null;
  // vérification profonde : chaque coup du défenseur est le seul qui tient, chaque réponse est la meilleure
  for (let k = 1; k < sol.length; k += 2) if (!(await adversaireJuste(sfv, fen0, [coup0].concat(sol.slice(0, k)), sol[k]))) return null;
  for (let k = 0; k < sol.length; k += 2) {
    const a = await sfv.analyse(fen0, [coup0].concat(sol.slice(0, k)), 2, 'nodes 4000000');
    if (!a.length || a[0].coup !== sol[k] || !seulQuiTient(a)) return null;
  }
  return { sol, n: (sol.length + 1) / 2, trouve };
}

(async () => {
  const sfj = new SF(1); await sfj.init();
  const sfv = new SF(Number(process.env.THREADS || 1)); await sfv.init();
  const vus = new Set();
  let parties = 0, trouves = 0;
  while (Date.now() < FIN) {
    parties++;
    const coups = [];
    for (let ply = 0; ply < 160 && Date.now() < FIN; ply++) {
      const a = await sfj.analyse(STD, coups, 3, 'nodes ' + (ply < 10 ? 4000 : 15000));
      if (!a.length) break;
      const ici = val(a[0]);
      // position équilibrée, plusieurs coups possibles, et un seul semble tenir
      if (ply > 12 && Math.abs(ici) <= 170 && a.length >= 2 && val(a[1]) <= ici - 150) {
        const fen = await sfj.fen(STD, coups);
        const cle = fen.split(' ').slice(0, 4).join(' ');
        if (!vus.has(cle)) {
          vus.add(cle);
          const q = await sfv.analyse(STD, coups, 2, 'nodes 400000');
          // vraie menace : sans rien faire, l'adversaire gagnerait beaucoup
          const dernier = coups[coups.length - 1];
          // pas une simple reprise (l'adversaire prend, on reprend) : trop facile
          const fenAvant = await sfj.fen(STD, coups.slice(0, -1));
          const reprise = q.length && (q[0].coup.slice(2, 4) === dernier.slice(2, 4) || occupe(fenAvant, dernier.slice(2, 4)));
          if (!reprise && seulQuiTient(q) && (await menace(sfv, fen)) >= -val(q[0]) + 200) {
            const r = await construire(sfv, fenAvant, coups[coups.length - 1]);
            if (r) {
              trouves++;
              fs.appendFileSync(SORTIE, JSON.stringify({ fen: fenAvant, erreur: coups[coups.length - 1], sol: r.sol, n: r.n, mat: false, trouve: r.trouve, def: 1 }) + '\n');
              console.log('#' + trouves + ' (' + parties + ' parties) ' + r.n + ' coups, prof ' + r.trouve);
            }
          }
        }
      }
      if (Math.abs(ici) > 500) break;
      let i = 0;
      const h = hasard();
      if (ply < 8) i = Math.floor(hasard() * Math.min(a.length, 4));
      else if (h < 0.15 && a.length > 1) i = 1;
      else if (h < 0.22 && a.length > 2) i = 2;
      coups.push(a[i].coup);
    }
  }
  console.log('fini : ' + trouves + ' problèmes de défense en ' + parties + ' parties');
  process.exit(0);
})();
