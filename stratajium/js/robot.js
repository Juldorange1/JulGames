// Robot des défis de Panthéa : une vraie recherche (faisceau sur toute la partie) qui vise la VALEUR du défi
// (le moins d'activations, de mana, de tours, de pertes…), pas seulement la victoire.
// L'adversaire est exactement le bot du jeu (mêmes tirages fixés par la date) : la partie trouvée est rejouable à l'identique par un joueur.
// Aucun avantage : le robot joue le camp du joueur avec les mêmes règles, la même mana, les mêmes persos.
// Sert dans le jeu (en fond, petits réglages) et dans outils/robot.js (gros réglages, résultats écrits dans js/robots.js).
function PantheaRobot(E) {
function hashStr(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) || 1; }
// ---- le score (même formule que js/ui.js) ----
const SC_W = { t: 4, m: .5, a: 2, l: 25 }, SC_MAIN = { vite: 't', econome: 'm', sobre: 'a', propre: 'l' };
function scoreOf(goal, d) {
  const w = k => SC_W[k] * (SC_MAIN[goal] === k ? 3 : 1);
  const pen = w('t') * d.t + w('m') * d.m + w('a') * d.a + w('l') * d.l, cap = x => Math.max(0, Math.min(999, Math.round(x)));
  if (goal === 'carnage') return cap(d.k * 70 + (d.won ? 150 : 0) - w('m') * d.m - w('a') * d.a - w('l') * d.l);
  if (goal === 'survie') return cap(d.t * 10 + (d.won ? 250 : 0) - w('m') * d.m - w('a') * d.a / 2 - w('l') * d.l);
  return d.win ? Math.max(50, cap(1000 - pen)) : 0;
}
const sum = a => a[0] + a[1] + a[2];
const myTurns = s => Math.ceil((s.ply + (s.first0 === 0 ? 1 : 0)) / 2);
const dataOf = (n, live) => { const s = n.s; return { win: live ? true : s.winner === 0 && !s.long, won: live ? false : s.winner === 0, t: myTurns(s), m: n.m, a: n.a, l: sum(s.lost[0]), k: sum(s.lost[1]), hd: 0 }; };
// la valeur du défi : plus petit = mieux (pour Carnage et Survie on prend l'opposé)
const mainOf = (goal, d) => goal === 'vite' ? d.t : goal === 'econome' ? d.m : goal === 'sobre' ? d.a : goal === 'propre' ? d.l : goal === 'carnage' ? -d.k : goal === 'survie' ? -d.t : 0;
const winP = v => 100 / (1 + Math.exp(-v / 17));

function search(c, s0, P) {
  const fix = c.fix || hashStr('fixe-' + c.seed), goal = c.goal, memo = new Map();
  let thinks = 0;
  // l'adversaire répond exactement comme dans le jeu
  const opp = s => {
    while (s.winner === null && s.turn !== 0) {
      const sd = hashStr('bot-' + fix + '-' + s.ply + '-' + s.turn), key = E.hashS(s) + ':' + s.ply + ':' + s.phase;
      let a = memo.get(key);
      if (!a) { a = E.think(s, c.level, { perso: c.perso, canExtend: false, budget: 60000, seed: sd, maxNodes: c.level === 'impossible' ? E.BOT_NODES : 4000 }); memo.set(key, a); thinks++; }
      E.apply(s, a);
    }
    if (goal === 'carnage' && s.winner === null && myTurns(s) > 25) { s.winner = 2; }
  };
  const done = n => n.s.winner !== null;
  const valid = n => goal === 'carnage' ? true : goal === 'survie' ? true : n.s.winner === 0 && !n.s.long;
  const rank = n => { const d = dataOf(n, true); return scoreOf(goal === 'carnage' || goal === 'survie' ? 'x' : goal, d) + (goal === 'carnage' ? d.k * 70 : 0) + P.wE * winP(E.evalS(n.s, 0, true)); };
  // aides à la recherche : persos déjà dans la zone adverse (invasion), ennemis tués, et « potentiel » :
  // combien de mes persos peuvent, en UNE activation, entrer dans la zone adverse ou tuer un garde / un dieu
  // (les persos en réserve d'une sorte qui a déjà montré ce potentiel comptent un peu aussi)
  const invOf = s => { let inv = 0; const g = s.g, z = g.zone[1]; for (let q = 0; q < g.N; q++) { const v = s.b[q]; if (v > 0 && z[q] && E.own(v) === 0) inv++; } return inv; };
  const good = P.good || (P.good = new Set());
  const potOf = s => {
    if (!P.wP || s.turn !== 0 || s.winner !== null || s.phase !== 'play') return 0;
    const inv0 = invOf(s), k0 = s.lost[1][1] + 3 * s.lost[1][0], from = new Set();
    for (const a of E.gen(s, true)) { if (a.k !== 'act' || from.has(a.from)) continue; const c2 = E.clone(s); E.apply(c2, a); if (c2.winner === 0 || invOf(c2) > inv0 || c2.lost[1][1] + 3 * c2.lost[1][0] > k0) { from.add(a.from); good.add(E.tix(s.b[a.from])); } }
    let res = 0; for (const i of good) res += s.res[0][i] || 0;
    return Math.min(4, from.size + .6 * res);
  };
  const extra = s => P.wI * invOf(s) + P.wK * (s.lost[1][1] + 3 * s.lost[1][0]);
  let root = { s: E.clone(s0), m: 0, a: 0, seq: [] };
  opp(root.s);
  let beam = [root], best = null, bestMain = P.cap === undefined ? Infinity : P.cap;
  // au moins combien d'activations il faut encore pour gagner (invasion : 1 par perso manquant ; gardes : 1 par garde à tuer) — borne basse, sert à couper
  const lb = s => goal !== 'sobre' ? 0 : Math.max(0, Math.min((s.inv ? s.inv[0] : 4) - invOf(s), E.gNeed(s, 1) - s.lost[1][1], Math.max(1, +E.aliveMages(s, 1) || 1)));
  const better = n => { const d = dataOf(n, false), mv = mainOf(goal, d), sc = scoreOf(goal, d); if (mv < bestMain || (best && mv === bestMain && sc > best.sc)) { best = { d, sc, seq: n.seq, main: mv }; bestMain = mv; } };
  for (let step = 0; step < 140 && beam.length; step++) {
    const next = new Map();
    for (const n of beam) {
      const L = E.gen(n.s, true);
      const kids = [];
      for (const a of L) {
        const s2 = E.clone(n.s), m0 = s2.mana[0]; E.apply(s2, a);
        const k = { s: s2, m: n.m + Math.max(0, m0 - s2.mana[0]), a: n.a + (a.k === 'act' ? 1 : 0), seq: n.seq.concat([a]), isAct: a.k === 'act' };
        k.q = s2.winner === 0 ? 1e6 : s2.winner !== null ? -1e6 : E.evalS(s2, 0, false) + extra(s2);
        k.dm = mainOf(goal, { t: 0, m: k.m - n.m, a: k.a - n.a, l: 0, k: sum(s2.lost[1]) - sum(n.s.lost[1]) }); // ce que ce coup coûte tout de suite pour le défi
        kids.push(k);
      }
      kids.sort((x, y) => y.q - x.q);
      const keep = new Set(kids.slice(0, P.K));
      kids.filter(k => k.dm <= 0).slice(0, P.K0).forEach(k => keep.add(k)); // les meilleurs coups « gratuits » pour le défi
      if (P.guide && n.s.phase === 'play' && L.length > 1) { // le coup que jouerait le bot stratège est toujours essayé
        const ga = JSON.stringify(E.think(n.s, 'impossible', { canExtend: false, maxNodes: E.BOT_NODES, budget: 1e9, seed: hashStr('robot-' + E.hashS(n.s) + '-' + n.s.ply) }));
        const gk = kids.find(k => JSON.stringify(k.seq[k.seq.length - 1]) === ga); if (gk) keep.add(gk); thinks++;
      }
      for (const k of keep) {
        if (k.s.winner === null) opp(k.s);
        if (done(k)) { if (valid(k)) better(k); continue; }
        const d = dataOf(k, true), mv = mainOf(goal, d);
        if (goal !== 'carnage' && goal !== 'survie' && mv + lb(k.s) >= bestMain) continue; // ne peut plus faire mieux
        if (goal === 'vite' && best) continue;
        const h = E.hashS(k.s) + ':' + k.s.ply, old = next.get(h);
        k.r = 0; k.mv = mv;
        if (!old || k.mv < old.mv || (k.mv === old.mv && k.r > old.r)) next.set(h, k);
      }
    }
    // faisceau rangé par valeur du défi : on garde les meilleures positions de CHAQUE valeur (ex. 0, 1, 2… activations),
    // pour que les lignes économes ne soient jamais chassées par des lignes plus fortes mais plus chères
    const all = [...next.values()], bk = k => goal === 'econome' ? Math.floor(k.mv / 15) : goal === 'vite' || goal === 'survie' ? 0 : k.mv;
    for (const k of all) k.e = E.evalS(k.s, 0, true) + extra(k.s) + P.wP * potOf(k.s);
    const groups = new Map(); for (const k of all) { const g = bk(k); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(k); }
    const top = new Set();
    for (const [, l] of groups) { l.sort((x, y) => y.e - x.e || x.mv - y.mv); l.slice(0, P.B).forEach(k => top.add(k)); }
    beam = [...top];
    if (P.log) P.log(`pas ${step} faisceau ${beam.length} réflexions ${thinks} meilleur ${best ? best.main + ' (' + best.sc + ')' : '-'} groupes ${groups.size}`);
  }
  return best && { d: best.d, sc: best.sc, n: best.seq.length, thinks, seq: best.seq };
}
const R_better = (goal, x, y) => { const mx = mainOf(goal, x.d), my = mainOf(goal, y.d); return mx < my || (mx === my && x.sc > y.sc); };
// la partie de base : le bot stratège joue ton camp du début à la fin (il cherche seulement à gagner)
function rollout(c, s0) {
  const fix = c.fix || hashStr('fixe-' + c.seed), s = E.clone(s0), n = { s, m: 0, a: 0, seq: [] };
  for (let i = 0; i < 900 && s.winner === null; i++) {
    const p = s.turn, sd = hashStr('bot-' + fix + '-' + s.ply + '-' + s.turn);
    const o = p === 0 ? { canExtend: false, maxNodes: E.BOT_NODES, budget: 1e9, seed: hashStr('robot-' + sd) } : { perso: c.perso, canExtend: false, budget: 60000, seed: sd, maxNodes: c.level === 'impossible' ? E.BOT_NODES : 4000 };
    const a = E.think(s, p === 0 ? 'impossible' : c.level, o), m0 = s.mana[0];
    E.apply(s, a);
    if (p === 0) { n.seq.push(a); if (a.k === 'act') n.a++; if (m0 > s.mana[0]) n.m += m0 - s.mana[0]; }
    if (c.goal === 'carnage' && s.winner === null && myTurns(s) > 25) s.winner = 2;
  }
  const d = dataOf(n, false);
  return { d, sc: scoreOf(c.goal, d), n: n.seq.length, thinks: 0, seq: n.seq, main: mainOf(c.goal, d), ok: c.goal === 'carnage' || c.goal === 'survie' || d.win };
}
// plusieurs passes : d'abord large, puis on ne garde que les lignes qui peuvent BATTRE le meilleur résultat trouvé, avec un faisceau plus gros
function searchAll(c, s0, P0) {
  let best = null; const good = new Set();
  const base = rollout(c, s0); // sert de point de départ : la recherche doit faire MIEUX
  if (base.ok) best = base;
  if (P0.log) P0.log('base ' + JSON.stringify(base.d));
  const passes = [{ B: P0.B, K: P0.K, K0: P0.K0 }, { B: P0.B, K: P0.K, K0: P0.K0 }, { B: P0.B * 3, K: P0.K + 2, K0: P0.K0 + 4 }, { B: P0.B * 6, K: P0.K + 4, K0: P0.K0 + 8 }];
  for (const ps of passes.slice(0, P0.np || 4)) {
    const P = Object.assign({}, P0, ps, { good, cap: best && c.goal !== 'carnage' && c.goal !== 'survie' ? best.main : undefined });
    const r = search(c, s0, P);
    if (P0.log) P0.log('passe ' + JSON.stringify(ps) + ' ' + (r ? JSON.stringify(r.d) : 'rien de mieux'));
    if (r && (!best || R_better(c.goal, r, best))) { best = r; best.main = mainOf(c.goal, r.d); }
  }
  return best || Object.assign(base, { lost: true }); // même battu, on montre ce qu'il a fait
}
// réglages : gros (calcul à l'avance) ou petits (dans le jeu) ; contre le bot stratège chaque réponse coûte ~300 fois plus cher
function params(level, big) {
  if (level === 'impossible') return big ? { B: 3, K: 3, K0: 3, wE: 3, wI: 60, wK: 0, wP: 40, np: 2, guide: 1 } : { B: 2, K: 2, K0: 2, wE: 3, wI: 60, wK: 0, wP: 40, np: 1, guide: 1 };
  return big ? { B: 10, K: 8, K0: 8, wE: 3, wI: 60, wK: 0, wP: 40, np: 4 } : { B: 4, K: 6, K0: 6, wE: 3, wI: 60, wK: 0, wP: 40, np: 3 };
}
return { search, searchAll, scoreOf, mainOf, params, hashStr };
}
if (typeof module !== 'undefined') module.exports = PantheaRobot;
