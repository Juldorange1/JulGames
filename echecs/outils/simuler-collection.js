/* Rythme de la collection du mode Spectacle, par des parties simulées avec une fausse horloge, puis ce que gagnent des tricheurs.
   node outils/simuler-collection.js [heures]   (à relancer après tout ajout d'objets ou de gains) */
'use strict';
const fs = require('fs'), HEURES = +process.argv[2] || 600;
function monde() {
  const el = { querySelectorAll: () => [], addEventListener() {} }, H = { t: 1.8e12 };
  const w = { PROBLEMES_SECRETS: Array.from({ length: 100 }, (x, i) => ({ id: 'z' + i })), App: { bulle() {} }, Problemes: { secretsReussis: (l) => [w.faits[l] || 0, 5] }, faits: {} };
  global.window = w; global.innerWidth = global.innerHeight = 800; const ls = { getItem: () => null }, DateF = { now: () => H.t };
  const charge = (f) => new Function('window', 'document', 'localStorage', 'setTimeout', 'Date', fs.readFileSync(__dirname + '/../js/' + f, 'utf8'))(w, el, ls, (g) => g(), DateF);
  charge('tresors.js'); charge('bots.js');
  const T = w.Tresors, mk = (n, base) => { const l = []; for (let i = 0; i < base; i++) l.push({ id: 'b' + i, r: i % 4 }); n.forEach((k, r) => { for (let i = 0; i < k; i++) l.push({ id: r + '_' + i, r, c: 1 }); }); return l; };
  const L = { u: [...mk([4, 4, 2, 2], 12), ...T.univers], f: mk([3, 3, 2, 2], 17), g: mk([1, 1, 1, 1], 3), t: mk([4, 3, 1, 1], 3), c: mk([3, 2, 1, 1], 1), p: mk([2, 2, 1, 1], 1), m: [...mk([2, 2, 1, 1], 12), ...Object.keys(T.musiques).map((id) => ({ id, r: T.musiques[id].rar, c: 1 }))], n: T.menus, a: w.Bots.SPECIAUX, q: T.secrets };
  const R = { on: true, coll: {}, fins: {}, unis: {}, choix: {}, combo: 0 }, dits = {};
  w.Spectacle = { api: { R, LISTES: L, RARETES: [{}, {}, {}, {}, {}], garder() {}, valider() {}, aMoi: (c, x) => !x.c || !!R.coll[c + x.id], annoncer: (s, n) => { dits[s] = (dits[s] || 0) + 1; }, envoler() {}, parle() {} } };
  charge('collection.js'); const C = w.Collection; C.init(); return { H, C, D: C._.D, L, R, w, dits };
}
let nP = 0;
// une partie : moyenne de secondes par coup, n coups à soi
function partie(M, sec, n, res, o) {
  const id = 'g' + ++nP, coups = []; let combo = 0;
  for (let m = 1; m <= n; m++) {
    M.H.t += sec * 1000 * (0.3 + 1.4 * Math.random()); const pr = Math.random() < 0.27, e = Math.random() < 0.08; combo = pr || e ? combo + 1 : 0;
    coups.push(o && o.meme ? 'a' + m : String(Math.random())); M.C.coup({ prise: pr ? 'pppnbrq'[Math.floor(Math.random() * 7)] : '', avec: 'pnbrqk'[Math.floor(Math.random() * 6)], echec: e, combo, cle: id, n: 2 * m, roque: m === 8, promo: m === 34 && Math.random() < 0.15, mat: m === n && res === 'gagne' && Math.random() < 0.6, ami: o && o.ami });
  }
  if (!(o && o.quitte)) M.C.partie(Object.assign({ id, res, coups, retour: false, aides: 0, elo: 1200, cote: 1200 }, o));
}
function ouvre(M) { const { C, D, L } = M, _ = C._; let k = 0; while (D.coffres > 0) { D.coffres--; _.donner(_.rarete()); k++; }
  // les éclats vont d'abord aux objets qui manquent, puis aux versions dorées
  for (const n of [0, 1, 2]) for (const c in L) for (const x of L[c]) if (_.aFaire(c, x) && _.niv(c, x) === n && x.r >= 1 && D.eclats >= _.prix(c, x)) { D.eclats -= _.prix(c, x); _.finir(c, x); } return k; }
function normal() {
  const M = monde(), t0 = M.H.t; let repos = 0; const h = () => (M.H.t - t0 - repos) / 36e5, // deux heures de jeu par jour
    tot = Object.values(M.L).flat().filter((x) => x.id !== 'classique' && x.c).length, lignes = [], eu = () => Object.keys(M.L).reduce((s, c) => s + M.L[c].filter((x) => x.c && M.R.coll[c + x.id]).length, 0); let pb = 0, cof = 0, pas = [5, 10, 25, 50, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000], av = { h: 0, c: 0, t: 0, x: 0 }, trou = [0, 0], der = 0;
  const points = () => M.D.trouves + Object.values(M.D.ex).reduce((a, b) => a + b, 0) + M.C._.niveau(M.D.xp);
  let p0 = points(), prem = null;
  while (h() < HEURES) {
    if (h() > 2 * (repos / 792e5 + 1)) { repos += 792e5; M.H.t += 792e5; }
    partie(M, 14, 25 + Math.floor(Math.random() * 20), Math.random() < 0.48 ? 'gagne' : Math.random() < 0.1 ? 'nulle' : 'perdu');
    for (let k = 0; k < 3; k++) { const sec = 50 + Math.random() * 130, n = 3 + Math.floor(Math.random() * 3), ok = Math.random() < 0.6; M.H.t += sec * 1000; M.C.debut(); for (let j = 1; j <= n; j++) M.C.juste(j); const id = pb < 1083 ? 'b' + pb++ : 'b' + Math.floor(Math.random() * 1083); if (!ok && M.D.vus[id] == null) M.C.rater(id, 2); M.C.probleme(id, ok, { rang: Math.floor(Math.random() * 3), n, sec, secret: false }); }
    if (Math.random() < 0.02) { const l = M.L.a.filter((x) => M.R.coll['a' + x.id] && !M.D.battus.includes(x.id)); if (l[0]) M.C.battu(l[0].id); }
    M.H.t += 1000; const k = ouvre(M); cof += k; if (k && !prem) prem = h();
    const p = points(); if (p > p0) { if (h() > 150) { const i = h() > 500 ? 1 : 0; trou[i] = Math.max(trou[i], h() - der); } der = h(); p0 = p; }
    if (h() >= pas[0]) { const q = pas.shift(); lignes.push(String(q).padStart(5) + ' h : ' + (eu()) + ' / ' + tot + ' objets, ' + Object.values(M.R.coll).filter((x) => x > 1).length + ' dorés ou mieux, niveau ' + M.C._.niveau(M.D.xp) + ', ' + Object.values(M.D.ex).reduce((a, b) => a + b, 0) + ' paliers ; un coffre toutes les ' + Math.round(60 * (h() - av.h) / (cof - av.c)) + ' min, ' + ((M.D.trouves - av.t) / (h() - av.h) * 10).toFixed(1) + ' objets ou améliorations par 10 h'); av = { h: h(), c: cof, t: M.D.trouves }; }
  }
  console.log(lignes.join('\n')); console.log('plus long moment sans rien de nouveau (objet, exploit ou niveau) de 150 à 500 h : ' + trou[0].toFixed(1) + ' h, ensuite : ' + trou[1].toFixed(1) + ' h');
}
function triche(nom, f) { const M = monde(), t0 = M.H.t, x0 = M.D.xp; while (M.H.t - t0 < 10 * 36e5) f(M); const c = M.D.ouverts + M.D.coffres - 2; console.log(nom.padEnd(48) + Math.round((M.D.xp - x0) / 10) + ' points par heure, ' + c + ' coffres en 10 h'); }
normal(); console.log('\n--- dix heures de chaque ---');
triche('vrai jeu (14 s par coup)', (M) => partie(M, 14, 35, Math.random() < 0.5 ? 'gagne' : 'perdu'));
triche('vrai blitz (5 s par coup)', (M) => partie(M, 5, 35, Math.random() < 0.5 ? 'gagne' : 'perdu'));
triche('relancer sans finir', (M) => partie(M, 2, 6, 'perdu', { quitte: 1 }));
triche('abandonner après 5 coups', (M) => partie(M, 2, 5, 'perdu'));
triche('coups au hasard à toute vitesse', (M) => partie(M, 0.7, 30, 'perdu'));
triche('coups au hasard, 3 s par coup', (M) => partie(M, 3, 30, 'perdu'));
triche('bot ridicule battu en boucle', (M) => partie(M, 3, 20, 'gagne', { elo: 300 }));
triche('à deux, tout seul', (M) => partie(M, 2, 30, 'gagne', { ami: true }));
triche('la même partie gagnée recopiée', (M) => partie(M, 3, 20, 'gagne', { meme: 1 }));
triche('coups du moteur recopiés avec l’aide', (M) => partie(M, 6, 30, 'gagne', { aides: 30 }));
triche('le même problème en boucle', (M) => { M.H.t += 8000; M.C.debut(); M.C.coup({ prise: 'q', mat: true, avec: 'n' }); M.C.juste(1); M.C.probleme('x', true, { rang: 2, n: 4, sec: 8 }); });
let q = 0; triche('voir la solution puis refaire (problèmes neufs)', (M) => { M.H.t += 25000; const id = 'v' + q++; M.C.rater(id, 3); M.C.probleme(id, true, { rang: 1, n: 4, sec: 12 }); });
