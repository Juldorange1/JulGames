// Calcule à l'avance les robots des défis du jour (gros réglages) et les écrit dans js/robots.js.
//   node outils/robot.js 2026-12-07         → un seul jour, affiche le résultat
//   node outils/robot.js S2971             → le défi de la semaine 2971
//   node outils/robot.js 2026-12-08 21      → 21 jours (et leurs semaines) à partir de cette date (12 calculs à la fois), met à jour js/robots.js
// À REFAIRE si le moteur (js/engine.js) ou les tirages des défis changent : les parties ne seraient plus les mêmes.
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const ROOT = path.join(__dirname, '..');
const E = new Function(fs.readFileSync(path.join(ROOT, 'js/engine.js'), 'utf8') + ';return StratEngine;')()();
const T = E.T;
// ---- mêmes tirages que js/ui.js (ne pas changer l'un sans l'autre) ----
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const isSh = id => !!T[E.TI[id]].fac;
const RECORDS = ['vite', 'econome', 'sobre', 'propre', 'carnage', 'survie', 'defi'];
function pick10(Ms, Gs, noGods) { const nm = noGods ? 0 : 2 + rnd(2); return [shuffle(Ms).slice(0, nm), shuffle(Gs).slice(0, 7 - nm)]; }
function randomArmy(noGods) {
  const mode = rnd(4), from = (L0, S0) => mode === 0 ? L0 : mode === 1 ? S0 : L0.concat(S0);
  const [M, Gd] = pick10(from(E.ALL_M, E.SH_M), from(E.ALL_G, E.SH_G), noGods);
  const gods = M.filter(x => !isSh(x)), gards = Gd.filter(x => !isSh(x)), shM = M.filter(isSh), shG = Gd.filter(isSh);
  const light = gods.length + gards.length, dark = shM.length + shG.length;
  return { gods, gards, shM, shG, fac: !dark ? null : !light ? [1, 1] : [2, 2] };
}
function dailyCfg(date) {
  const seed = hashStr('stratajium-' + date);
  return E.withSeed(seed, () => {
    const goal = RECORDS[rnd(RECORDS.length)];
    const level = goal === 'survie' ? 'impossible' : (Math.random() < .5 ? 'normal' : 'impossible');
    const army = randomArmy();
    const evs = E.EVENTS.filter(e => e.id !== 'objectif' && e.id !== 'pari' && !(army.fac && ['cache', 'inverse'].includes(e.id)));
    return Object.assign({ date, seed, goal, level, perso: pick(Object.keys(E.PERSOS)), mapLv: 2 + rnd(3), ev: Math.random() < .4 ? pick(evs).id : null, mapSeed: 1 + rnd(1e9), first: rnd(2) }, army);
  });
}
function dailyState(c) {
  const map = E.withSeed(c.mapSeed, () => { const m = E.makeMap('aleatoire', c.mapLv); if (c.fac) E.addShadowSpecs(m); return m; });
  return E.withSeed(hashStr('fixe-' + c.seed), () => E.newGame({ event: c.ev, first: c.first, map, gods: c.gods, gards: c.gards, fac: c.fac || null, shM: c.shM || null, shG: c.shG || null, tieTo: 0, squad: null, mast: null }));
}
// ---- défi de la semaine (mêmes tirages que seasonCfg / seasonPre / seasonState de js/ui.js, toutes les extensions activées) ----
const SEASON_RULES = ['tempete', 'brulee', 'invasion', 'ombres', 'maree', 'sansdieux', 'cimetiere', 'toutourien', 'lumiere', 'portails'];
const SEASON_RULES2 = ['tempete', 'guerre', 'brulee', 'invasion', 'ombres', 'maree', 'sansdieux', 'guerre', 'cimetiere', 'toutourien', 'lumiere', 'portails'], SEASON_WK2 = 2965;
const SEASON_RULES3 = ['ruche', 'tempete', 'guerre', 'brulee', 'invasion', 'ombres', 'ruche', 'maree', 'sansdieux', 'cimetiere', 'toutourien', 'lumiere', 'portails'], SEASON_WK3 = 2966;
const allM = () => E.ALL_M.concat(E.DLC_M), allG = () => E.ALL_G.concat(E.DLC_G), bossList = () => E.BOSSES.concat(E.BOSSES_DLC);
const weekOf = date => Math.floor((new Date(date + 'T12:00:00').getTime() / 864e5 + 3) / 7);
function seasonCfg(wk) {
  const RL = wk >= SEASON_WK3 ? SEASON_RULES3 : wk >= SEASON_WK2 ? SEASON_RULES2 : SEASON_RULES;
  const rule = wk >= SEASON_WK3 ? RL[(wk - SEASON_WK3) % RL.length] : RL[wk % RL.length];
  return E.withSeed(hashStr('panthea-saison-' + wk), () => {
    const c = { wk, rule, perso: pick(Object.keys(E.PERSOS)), mapSeed: 1 + rnd(1e9), boss: pick(bossList()), light: pick(E.SH_BOSSES) };
    c.goal = pick(RECORDS.filter(g => !((rule === 'invasion' || rule === 'lumiere') && (g === 'carnage' || g === 'survie'))));
    c.army = randomArmy(rule === 'sansdieux');
    c.sh10 = pick10(E.SH_M, E.SH_G); c.li10 = pick10(E.ALL_M, E.ALL_G);
    c.level = rule === 'toutourien' || c.goal === 'survie' ? 'impossible' : 'normal';
    c.fix = hashStr('fixe-semaine-' + wk);
    return c;
  });
}
function seasonState(c) {
  const R = c.rule;
  const map = E.withSeed(c.mapSeed, () => { const m = R === 'ruche' ? E.hexMap() : E.makeMap('aleatoire', R === 'brulee' ? 4 : 3, R === 'maree'); if (R === 'ombres' || R === 'lumiere' || R === 'guerre') E.addShadowSpecs(m); if (R === 'portails') E.addShadowSpecs(m, [6, 6, 6]); return m; });
  const fixed = ['toutourien', 'ombres', 'lumiere', 'guerre'].includes(R), A = c.army;
  const army = R === 'toutourien' ? { gods: allM(), gards: allG(), shM: E.SH_M, shG: E.SH_G, fac: [2, 2] }
    : R === 'guerre' ? { gods: [], gards: [], shM: c.sh10[0], shG: c.sh10[1], fac: [1, 1] }
    : R === 'ombres' || R === 'lumiere' ? { gods: c.li10[0], gards: c.li10[1], shM: c.sh10[0], shG: c.sh10[1], fac: [1, 0] } : A;
  if (!fixed && army.fac) E.addShadowSpecs(map);
  const ev = R === 'brulee' ? 'fragile' : R === 'maree' ? 'maree' : R === 'cimetiere' ? 'murs' : null;
  const boss = R === 'invasion' ? c.boss : R === 'lumiere' ? c.light : null, mana = R === 'tempete' ? 250 : null, myMana = R === 'invasion' ? 150 : null;
  return E.withSeed(hashStr('fixe-semaine-' + c.wk), () => {
    const s = E.newGame({ event: ev, first: hashStr('premier-' + c.wk) % 2, map, gods: army.gods, gards: army.gards, goal: undefined, boss, fac: army.fac, shM: army.fac ? army.shM : null, shG: army.fac ? army.shG : null, tieTo: 0, squad: null, mast: null });
    if (myMana) s.mana[0] = myMana;
    if (mana) s.mana = [mana, mana];
    return s;
  });
}
const RB = require(path.join(ROOT, 'js/robot.js'))(E), hashStr = RB.hashStr;
const one = date => { const wk = /^S\d+$/.test(date) ? +date.slice(1) : null, c = wk !== null ? seasonCfg(wk) : dailyCfg(date); const t0 = Date.now(); const P = Object.assign(RB.params(c.level, true), process.env.LOG ? { log: x => console.error(x) } : {}); const r = c.goal === 'defi' ? null : RB.searchAll(c, wk !== null ? seasonState(c) : dailyState(c), P); return { date, goal: c.goal, level: c.level, r, s: Math.round((Date.now() - t0) / 1000) }; };
module.exports = { E, RB, dailyCfg, dailyState, seasonCfg, seasonState, weekOf, one };
if (require.main === module) {
  const date = process.argv[2], n = +(process.argv[3] || 0);
  if (process.env.CFG) { console.log(JSON.stringify(dailyCfg(date))); process.exit(0); }
  if (!n) { const x = one(date); if (process.env.SEQ !== '1' && x.r) delete x.r.seq; console.log(JSON.stringify(x)); process.exit(0); }
  const file = path.join(ROOT, 'js/robots.js');
  const read = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, '')); } catch (e) { return {}; } };
  const days = []; { const d = new Date(date + 'T12:00:00'); for (let k = 0; k < n; k++) { days.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); d.setDate(d.getDate() + 1); } } for (const w of [...new Set(days.map(weekOf))]) days.unshift('S' + w);
  let i = 0, run = 0;
  const next = () => {
    if (i >= days.length) return;
    const day = days[i++];
    if (read()[day] && !process.env.REDO) return next(); // déjà calculé (REDO=1 pour tout refaire)
    run++;
    execFile('node', [__filename, day], { maxBuffer: 1 << 26 }, (err, so) => {
      run--;
      if (err) console.error(day, err.message); else {
        const x = JSON.parse(so), tab = read();
        if (x.r) tab[day] = { goal: x.goal, sc: x.r.sc, win: x.goal === "carnage" || x.goal === "survie" ? x.r.d.won : x.r.d.win, d: x.r.d };
        fs.writeFileSync(file, "// Robots des défis du jour, calculés à l'avance par outils/robot.js (ne pas modifier à la main)\nwindow.PANTHEA_ROBOTS = " + JSON.stringify(tab).replace(/\},"/g, '},\n"') + ';\n');
        console.log(day, x.goal, x.level, x.r ? JSON.stringify(x.r.d) : '-', x.s + ' s');
      }
      next();
    });
  };
  for (let k = 0; k < 12; k++) next();
}
