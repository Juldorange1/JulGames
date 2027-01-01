/* Contre-vérification de js/problemes-secrets.js : à chaque étape, tous les AUTRES coups sont cherchés à part ; aucun ne doit
   mater aussi vite, et la suite entière doit mener au mat.
   node verifier-secrets.js <stockfish.exe> <problemes-secrets.js> <part> <nombre de parts> */
'use strict';
const fs = require('fs'); const { SF } = require('./generer-problemes.js');
const [, , EXE, F, K = '0', N = '1'] = process.argv; global.window = {}; eval(fs.readFileSync(F, 'utf8'));
(async () => {
  const sf = new SF(1); await sf.init(); let ok = 0; const faux = [];
  for (const x of window.PROBLEMES_SECRETS.filter((y, i) => i % N === +K)) {
    const sol = x.s.split(' '); let bon = sol.length === 2 * x.n - 1;
    for (let k = 0; k < sol.length - 1 && bon; k += 2) {
      const av = [x.e].concat(sol.slice(0, k)), reste = x.n - k / 2, autres = (await sf.legaux(x.f, av)).filter((u) => u !== sol[k]);
      if (!autres.length) continue;
      const a = await sf.analyse(x.f, av, 1, 'nodes 3000000 searchmoves ' + autres.join(' '));
      if (a[0] && a[0].mat !== null && a[0].mat > 0 && a[0].mat <= reste) bon = false;
    }
    if (bon) { const f = await sf.analyse(x.f, [x.e].concat(sol), 1, 'depth 3'); const l = await sf.legaux(x.f, [x.e].concat(sol)); bon = !l.length && !f.length || !l.length; }
    if (bon) ok++; else faux.push(x.id);
  }
  console.log(ok + ' bons ; faux : ' + (faux.join(' ') || 'aucun')); process.exit(0);
})();
