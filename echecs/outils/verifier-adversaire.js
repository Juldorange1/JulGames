/* Revérifie des problèmes déjà trouvés : chaque réponse de l'adversaire doit être son meilleur coup.
   node verifier-adversaire.js <stockfish.exe> <sortie.jsonl> fichier1.jsonl fichier2.jsonl …
   (les problèmes gardés sont écrits dans sortie.jsonl, les autres sont simplement écartés) */
'use strict';
const fs = require('fs');
const { SF, adversaireJuste } = require('./generer-problemes.js');
const [, , , SORTIE, ...FICHIERS] = process.argv;

(async () => {
  const sf = new SF(Number(process.env.THREADS || 1)); await sf.init();
  const vus = new Set();
  let gardes = 0, ecartes = 0;
  fs.writeFileSync(SORTIE, '');
  for (const f of FICHIERS) {
    if (!fs.existsSync(f)) continue;
    for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
      if (!l.trim()) continue;
      const x = JSON.parse(l);
      const cle = x.fen.split(' ').slice(0, 4).join(' ') + x.erreur;
      if (vus.has(cle)) continue;
      vus.add(cle);
      let ok = true;
      for (let k = 1; k < x.sol.length && ok; k += 2) ok = await adversaireJuste(sf, x.fen, [x.erreur].concat(x.sol.slice(0, k)), x.sol[k]);
      if (ok) { gardes++; fs.appendFileSync(SORTIE, l.trim() + '\n'); } else { ecartes++; console.log('écarté : ' + x.fen + ' ' + x.erreur + ' | ' + x.sol.join(' ')); }
    }
  }
  console.log('gardés ' + gardes + ', écartés ' + ecartes);
  sf.quitter();
  process.exit(0);
})();
