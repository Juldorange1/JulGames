/* Fabrique les problèmes secrets du mode Spectacle : des mats inédits à trouver AU PLUS COURT (peu de pièces).
   node generer-secrets.js <stockfish.exe> <sortie.jsonl> <graine> [minutes]
   Position tirée au hasard, l'adversaire y joue sa meilleure défense, puis le joueur (toujours les blancs) a un mat en
   3, 4 ou 5 : à chaque étape un SEUL coup mate aussi vite. Le premier coup n'est jamais une prise. Tout est revérifié plus loin. */
'use strict';
const fs = require('fs');
const { SF } = require('./generer-problemes.js');
const [, , EXE, SORTIE, GRAINE = '1', MINUTES = '30'] = process.argv;
let gr = (Number(GRAINE) * 2654435761) >>> 0;
const h = () => { gr = (gr + 0x6D2B79F5) >>> 0; let t = Math.imul(gr ^ (gr >>> 15), 1 | gr); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const FIN = Date.now() + Number(MINUTES) * 60000, pris = (l) => l[Math.floor(h() * l.length)];
const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9 };

// la case c est-elle attaquée par les blancs (ou par les noirs) ?
function attaque(cases, c, blancs) {
  const r = c >> 3, k = c & 7, a = (dr, dk, n, qui) => { for (let i = 1; i <= n; i++) { const y = r + dr * i, x = k + dk * i; if (y < 0 || y > 7 || x < 0 || x > 7) return false; const p = cases[y * 8 + x]; if (p) return (p === p.toUpperCase()) === blancs && qui.includes(p.toUpperCase()); } return false; };
  for (const [y, x] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) if (a(y, x, 1, 'N')) return true;
  for (const [y, x] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (a(y, x, 8, 'RQ')) return true;
  for (const [y, x] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (a(y, x, 8, 'BQ') || (y === (blancs ? 1 : -1) && a(y, x, 1, 'P'))) return true;
  return false;
}

// une position au hasard, à peu près équilibrée en matériel, noirs au trait
function position() {
  const cases = Array(64).fill(''), libre = (f) => { let c; do c = Math.floor(h() * 64); while (cases[c] || !f(c)); return c; };
  const rk = libre(() => true); cases[rk] = 'K';
  const kn = libre((c) => Math.max(Math.abs((c >> 3) - (rk >> 3)), Math.abs((c & 7) - (rk & 7))) > 1); cases[kn] = 'k';
  const camp = (n) => { const l = []; for (let i = 0; i < n; i++) l.push(pris(['P', 'P', 'P', 'N', 'B', 'R', 'R', 'Q'])); return l; };
  const n = 2 + Math.floor(h() * 3), n2 = 2 + Math.floor(h() * 5); let b, m;
  for (let k = 0; k < 40; k++) { b = camp(n); m = camp(n2); const d = b.reduce((a, x) => a + VAL[x], 0) - m.reduce((a, x) => a + VAL[x], 0); if (d <= 7 && d >= -3) break; }
  const poser = (x, blanc) => { const c = libre((q) => x !== 'P' || ((q >> 3) > 0 && (q >> 3) < 7)); cases[c] = blanc ? x : x.toLowerCase(); };
  b.forEach((x) => poser(x, true)); m.forEach((x) => poser(x, false));
  if (attaque(cases, rk, false) || attaque(cases, kn, true)) return null; // un roi déjà en échec : position illégale ou trop simple
  let f = '';
  for (let r = 0; r < 8; r++) { let v = 0; for (let c = 0; c < 8; c++) { const x = cases[r * 8 + c]; if (x) { f += (v || '') + x; v = 0; } else v++; } f += (v || '') + (r < 7 ? '/' : ''); }
  return f + ' b - - 0 40';
}
// le coup e est joué ; le joueur doit mater en n coups, un seul coup juste à chaque étape (le tout dernier : tout mat compte)
async function mater(sf, fen, e, n, noeuds) {
  const sol = [];
  for (let k = n; k >= 1; k--) {
    const a = await sf.analyse(fen, [e].concat(sol), 2, 'nodes ' + noeuds);
    if (!a.length || a[0].mat !== k) return null;
    if (k > 1 && a[1] && a[1].mat !== null && a[1].mat > 0 && a[1].mat <= k) return null;
    sol.push(a[0].coup);
    if (k === 1) return sol;
    const r = await sf.analyse(fen, [e].concat(sol), 1, 'nodes ' + noeuds);
    if (!r.length || r[0].mat !== -(k - 1)) return null;
    sol.push(r[0].coup);
  }
}
(async () => {
  const sf = new SF(1); sf.p.on('exit', () => process.exit(1)); await sf.init();
  let vus = 0, ok = 0, pistes = 0;
  while (Date.now() < FIN) {
    vus++;
    const fen = position(); if (!fen) continue;
    const a = await sf.analyse(fen, [], 1, 'nodes 6000'); if (!a.length || a[0].mat === null || a[0].mat > -3 || a[0].mat < -5) continue;
    const n = -a[0].mat, e = a[0].coup;
    const q = await sf.analyse(fen, [e], 2, 'nodes 60000'); if (!q.length || q[0].mat !== n || (q[1] && q[1].mat !== null && q[1].mat > 0 && q[1].mat <= n)) continue;
    // jamais une prise au premier coup
    sf.pos(fen, [e]); sf.envoyer('d'); const f2 = (await sf.jusqua((x) => x.startsWith('Checkers'))).find((x) => x.startsWith('Fen: ')).slice(5).split(' ')[0];
    const g = f2.replace(/\d/g, (x) => '.'.repeat(+x)).split('/'), u = q[0].coup; if (g[8 - u[3]][u.charCodeAt(2) - 97] !== '.') continue;
    pistes++;
    const s1 = await mater(sf, fen, e, n, 400000); if (!s1) continue;
    const s2 = await mater(sf, fen, e, n, 5000000); if (!s2) continue;
    sf.pos(fen, [e, s2[0]]); sf.envoyer('d'); const c = await sf.jusqua((x) => x.startsWith('Checkers'));
    ok++; fs.appendFileSync(SORTIE, JSON.stringify({ fen, erreur: e, sol: s2, n, mat: true, echec: c[c.length - 1].trim() !== 'Checkers:' }) + '\n');
  }
  console.log(vus + ' positions, ' + pistes + ' pistes, ' + ok + ' mats'); process.exit(0);
})();
