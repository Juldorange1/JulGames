/* Pièges : indestructibles, ils blessent les joueurs ET les monstres.
   Leur position ne dépend que du temps : tout le monde voit exactement la même chose, sans rien envoyer par le réseau. */
'use strict';
const PIEGES = {
  scie: { nom: 'Scie', ico: 'roue', c: '#dfe6f2', desc: 'Va et vient dans son couloir sans jamais s’arrêter.', parade: 'Croise-la en longeant le mur, ou attire les monstres dessus.' },
  piques: { nom: 'Piques', ico: 'cristal', c: '#ffb0a0', desc: 'Le sol tremble, puis les piques sortent, toujours au même rythme.', parade: 'Passe juste après qu’elles sont rentrées.' },
  barre: { nom: 'Barre de feu', ico: 'flammes', c: '#ff9a50', desc: 'Tourne sans fin au milieu de la salle.', parade: 'Tourne dans le même sens, ou traverse-la avec une esquive.' },
  dard: { nom: 'Lance-dards', ico: 'lance', c: '#ffd27a', desc: 'Tire dans tout le couloir à intervalles réguliers.', parade: 'La ligne prévient : quitte-la avant qu’elle devienne blanche.' },
};
/* forme exacte à l'instant T : on = blesse, pre = annonce (0 à 1) */
function formePiege(q, T) {
  const t = T + q.ph;
  if (q.k === 'scie') { const u = t * q.v / q.l % 2, s = u < 1 ? u : 2 - u, e = s * s * (3 - 2 * s) * .5 + s * .5; return { on: 1, pre: 0, f: 'c', x: q.x + q.dx * q.l * e, y: q.y + q.dy * q.l * e, r: q.r }; }
  if (q.k === 'barre') { const a = t * q.v; return { on: 1, pre: 0, f: 'r', x: q.x - Math.cos(a) * q.l, y: q.y - Math.sin(a) * q.l, a, l: q.l * 2, w: 18 }; }
  const c = t % q.per, act = q.k === 'dard' ? .2 : .7, av = q.k === 'dard' ? .6 : .65, d = q.per - act; const f = { on: c > d ? 1 : 0, pre: c > d - av && c <= d ? (c - d + av) / av : 0, f: 'r' };
  return q.k === 'dard' ? Object.assign(f, { x: q.x, y: q.y, a: q.a, l: q.l, w: 26 }) : Object.assign(f, { x: q.x - q.w / 2, y: q.y, a: 0, l: q.w, w: q.w });
}
/* place les pièges d'un étage : jamais près du départ ni sur un objet important */
function creerPieges(M, cases, r, nb) {
  const L = M.L, l = [], occ = new Set(M.objets.filter(o => o.k !== 'arme').map(o => L.id(caseDe(o.x), caseDe(o.y)))), D = M.Dd, P = M.prof, pris = new Set(M.objets.filter(o => o.k === 'sceau' || o.k === 'porte').map(o => L.id(caseDe(o.x), caseDe(o.y)))), garde = s => M.objets.some(o => o.k === 'sceau' && caseDe(o.x) >= s.c && caseDe(o.x) < s.c + s.w && caseDe(o.y) >= s.l && caseDe(o.y) < s.l + s.h), libre = (c, k) => L.dedans(c, k) && D[L.id(c, k)] >= 2 && D[L.id(c, k)] < 9999 && !pris.has(L.id(c, k));
  const dmg = () => Math.round(M.dg(null, 20)), aj = o => l.push({ id: 'g' + l.length, ph: r.n() * 9, dmg: dmg(), ...o });
  if (M.mode !== 'maitres') for (const s of L.salles) if (l.length < nb && r.chance(.6) && !(M.ferme && s === L.salles[0]) && libre(s.c, s.l) && s.w > 1 && s.h > 1 && !garde(s)) { const w = Math.min(s.w, s.h) * PAS - MUR; aj({ k: 'barre', x: (s.c + s.w / 2) * PAS + MUR / 2, y: (s.l + s.h / 2) * PAS + MUR / 2, l: w / 2 - 34, v: (r.chance(.5) ? 1 : -1) * (1 + Math.min(.8, P * .06)) }); }
  const li = r.melange(cases.filter(q => libre(q.c, q.l) && !L.dansSalle(2 * q.c + 1, 2 * q.l + 1)));
  for (const q of li) {
    if (l.length >= nb) break; if (pris.has(q.i)) continue; const k = r.poids({ scie: 4, piques: 3, dard: 3 });
    if (k === 'piques') { if (occ.has(q.i)) continue; pris.add(q.i); aj({ k, x: centre(q.c), y: centre(q.l), w: 116, per: Math.max(1.9, 2.9 - P * .06) }); continue; }
    /* couloir droit le plus long passant par cette case */
    let best = null; for (const [d, e] of [[0, 2], [1, 3]]) { let a = [q.c, q.l], b = [q.c, q.l], n = 0; while (n < 3 && L.ouvert(a[0], a[1], e) && libre(a[0] + DIRS[e][0], a[1] + DIRS[e][1])) { a = [a[0] + DIRS[e][0], a[1] + DIRS[e][1]]; n++; } while (n < 4 && L.ouvert(b[0], b[1], d) && libre(b[0] + DIRS[d][0], b[1] + DIRS[d][1])) { b = [b[0] + DIRS[d][0], b[1] + DIRS[d][1]]; n++; } if (n && (!best || n > best.n)) best = { a, b, n, d }; }
    if (!best) continue; const { a, b, n, d } = best; for (let i = 0; i <= n; i++) pris.add(L.id(a[0] + DIRS[d][0] * i, a[1] + DIRS[d][1] * i));
    if (k === 'scie') aj({ k, x: centre(a[0]), y: centre(a[1]), dx: DIRS[d][0], dy: DIRS[d][1], l: n * PAS, r: 30, v: 190 + Math.min(150, P * 14) });
    else aj({ k, x: centre(a[0]) - DIRS[d][0] * CEL / 2, y: centre(a[1]) - DIRS[d][1] * CEL / 2, a: Math.atan2(DIRS[d][1], DIRS[d][0]), l: n * PAS + CEL, per: Math.max(1.7, 2.8 - P * .07) });
  }
  return l;
}
