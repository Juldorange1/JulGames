/* Pièges : indestructibles, ils blessent les joueurs ET les monstres.
   Leur position ne dépend que du temps : tout le monde voit exactement la même chose, sans rien envoyer par le réseau. */
'use strict';
const PIEGES = {
  scie: { nom: 'Scie', ico: 'roue', c: '#dfe6f2', desc: 'Va et vient dans son couloir sans jamais s’arrêter.', parade: 'Croise-la en longeant le mur, ou attire les monstres dessus.' },
  piques: { nom: 'Piques', ico: 'cristal', c: '#ffb0a0', desc: 'Le sol tremble, puis les piques sortent, toujours au même rythme.', parade: 'Passe juste après qu’elles sont rentrées.' },
  barre: { nom: 'Brasero tournant', ico: 'flammes', c: '#ff9a50', desc: 'Deux jets de feu tournent sans fin au milieu de la salle.', parade: 'Tourne dans le même sens, ou traverse-la avec une esquive.' },
  balancier: { nom: 'Boulet à chaîne', ico: 'faux', c: '#e6ecf5', desc: 'Un gros boulet de fer se balance d’un mur à l’autre.', parade: 'Passe derrière lui, juste après son passage.' },
  vapeur: { nom: 'Geyser', ico: 'goutte', c: '#d8f0ff', desc: 'Le sol siffle, puis un jet de vapeur brûlante sort.', parade: 'Traverse pendant qu’il se repose.' },
  orbe: { nom: 'Boules de foudre', ico: 'toupie', c: '#c79bff', desc: 'Des boules tournent autour de la salle, tantôt près du centre, tantôt loin.', parade: 'Quand elles sont loin, reste au centre ; quand elles rentrent, sors.' },
  croix: { nom: 'Quatre dragons', ico: 'flamme', c: '#ff8a4a', desc: 'Quatre têtes de bronze crachent : le feu coupe la salle, une fois en long, une fois en large.', parade: 'Reste dans un coin de la salle, ou change de côté entre deux lignes.' },
  onde: { nom: 'Gong', ico: 'sceau', c: '#ffe0a0', desc: 'Un coup de gong soulève les dalles : un anneau s’élargit depuis le centre de la salle.', parade: 'Traverse l’anneau d’une esquive.' },
  dard: { nom: 'Tête de dragon', ico: 'lance', c: '#ffd27a', desc: 'Crache le feu dans tout le couloir à intervalles réguliers.', parade: 'La ligne prévient : quitte-la avant qu’elle devienne blanche.' },
  presse: { nom: 'Rouleau', ico: 'presse', c: '#d8c0a0', desc: 'Un cylindre à pointes qui occupe toute la largeur du couloir et va et vient.', parade: 'Impossible de le contourner : traverse-le d’une esquive.' },
  helice: { nom: 'Lames tournantes', ico: 'helice', c: '#dfe6f2', desc: 'Trois longues lames dentées sortent d’un moyeu, tournent, puis rentrent.', parade: 'Tourne avec elles entre deux lames, ou traverse pendant qu’elles sont rentrées.' },
  pluie: { nom: 'Éboulement', ico: 'pluie', c: '#e8b890', desc: 'Des blocs tombent du plafond, jamais deux fois au même endroit.', parade: 'Regarde les ombres au sol et reste toujours en mouvement.' },
};
PIEGES.rideau = { nom: 'Mur de flammes', ico: 'flammes', c: '#ff8a4a', desc: 'Un mur de flammes balaie toute la salle. Il n’a qu’une seule ouverture, jamais au même endroit.', parade: 'Repère l’ouverture et va à sa rencontre, ou traverse d’une esquive.' };
PIEGES.girouette = { nom: 'Faux tournante', ico: 'faux', c: '#e6ecf5', desc: 'Une longue lame de faux tourne au milieu d’un carrefour.', parade: 'Suis la lame par derrière et sors par le couloir suivant.' };
PIEGES.ronde = { nom: 'Ronde', ico: 'roue', c: '#b8f0ff', desc: 'Des scies font le tour de la salle le long des murs.', parade: 'Reste loin des murs, et traverse juste après leur passage.' };
/* forme exacte à l'instant T : on = blesse, pre = annonce (0 à 1) */
function formePiege(q, T) {
  const t = T + q.ph; if (FORMES9[q.k]) return FORMES9[q.k](q, t);
  if (q.k === 'scie') { const u = t * q.v / q.l % 2, s = u < 1 ? u : 2 - u, e = s * s * (3 - 2 * s) * .5 + s * .5; return { on: 1, pre: 0, f: 'c', x: q.x + q.dx * q.l * e, y: q.y + q.dy * q.l * e, r: q.r }; }
  if (q.k === 'barre') { const a = t * q.v; return { on: 1, pre: 0, f: 'r', x: q.x - Math.cos(a) * q.l, y: q.y - Math.sin(a) * q.l, a, l: q.l * 2, w: 18 }; }
  if (q.k === 'balancier') { const s = Math.sin(t * q.v); return { on: 1, pre: 0, f: 'c', x: q.x + q.dx * q.l * s, y: q.y + q.dy * q.l * s, r: q.r }; }
  if (q.k === 'orbe') { const a = t * q.v + q.a0, R = q.l * (.62 + .38 * Math.sin(t * .8)); return { on: 1, pre: 0, f: 'c', x: q.x + Math.cos(a) * R, y: q.y + Math.sin(a) * R, r: q.r, R }; }
  if (q.k === 'onde') { const u = t % q.per / q.per, d = .24; return { on: u > d ? 1 : 0, pre: u <= d ? u / d : 0, f: 'c', x: q.x, y: q.y, r: 26 + Math.max(0, u - d) / (1 - d) * (q.l - 26), r0: Math.max(0, 4 + Math.max(0, u - d) / (1 - d) * (q.l - 26)) }; }
  if (q.k === 'croix') { const k = Math.floor(t / q.per) % 2, c = t % q.per, d = q.per - .5, a = k ? Math.PI / 2 : 0; return { on: c > d ? 1 : 0, pre: c > d - .8 && c <= d ? (c - d + .8) / .8 : 0, f: 'r', x: q.x - (k ? 0 : q.l), y: q.y - (k ? q.l : 0), a, l: q.l * 2, w: 44 }; }
  if (q.k === 'vapeur') { const c = t % q.per, d = q.per - .9; return { on: c > d ? 1 : 0, pre: c > d - .7 && c <= d ? (c - d + .7) / .7 : 0, f: 'c', x: q.x, y: q.y, r: q.r }; }
  if (q.k === 'presse') { const u = t * q.v / q.l % 2, s = u < 1 ? u : 2 - u, e = s * s * (3 - 2 * s) * .5 + s * .5, x = q.x + q.dx * q.l * e, y = q.y + q.dy * q.l * e; return { on: 1, pre: 0, f: 'r', x: x + q.dy * CEL / 2, y: y + q.dx * -CEL / 2, a: Math.atan2(q.dx, -q.dy), l: CEL, w: 36, cx: x, cy: y, sens: u < 1 ? 1 : -1 }; }
  if (q.k === 'helice') { const a = t * q.v + q.a0, c = t % q.per; return { on: c > .8 && c < q.per - .9 ? 1 : 0, pre: c <= .8 ? c / .8 : 0, f: 'r', x: q.x, y: q.y, a, l: q.l, w: 18 }; }
  if (q.k === 'rideau') { const u = t * q.v / (q.l * 2), n = Math.floor(u), s = (u - n) * q.l * 2 - q.l, pre = u - n < .1 ? (u - n) / .1 : 0, h = (Math.imul(n * 13 + q.g + 5, 2654435761) >>> 0) % 1000 / 1000, tr = (h - .5) * (q.l * 2 - 150), a = tr - 56, b = tr + 56, y0 = q.a0 ? b : -q.l, y1 = q.a0 ? q.l : a, e = n % 2 ? -s : s; return q.dx ? { on: pre ? 0 : 1, pre, f: 'r', x: q.x + e, y: q.y + y0, a: Math.PI / 2, l: Math.max(1, y1 - y0), w: 16 } : { on: pre ? 0 : 1, pre, f: 'r', x: q.x + y0, y: q.y + e, a: 0, l: Math.max(1, y1 - y0), w: 16 }; }
  if (q.k === 'girouette') return { on: 1, pre: 0, f: 'r', x: q.x, y: q.y, a: t * q.v, l: q.l, w: 14 };
  if (q.k === 'ronde') { const c = q.l * 2, u = (((t * q.v + q.a0 * c * 4) % (c * 4)) + c * 4) % (c * 4), k = Math.floor(u / c), s = u - k * c - q.l; return { on: 1, pre: 0, f: 'c', x: q.x + [s, q.l, -s, -q.l][k], y: q.y + [-q.l, s, q.l, -s][k], r: q.r }; }
  if (q.k === 'pluie') { const n = Math.floor(t / q.per), c = t - n * q.per, d = q.per - .24, h = Math.imul(n * 7 + q.a0 + 11, 2654435761) >>> 0, a = (h % 997) / 997 * TAU, R = Math.sqrt((h >>> 10) % 991 / 991) * q.l; return { on: c > d ? 1 : 0, pre: c > d - .95 && c <= d ? (c - d + .95) / .95 : 0, f: 'c', x: q.x + Math.cos(a) * R, y: q.y + Math.sin(a) * R, r: q.r }; }
  const c = t % q.per, act = q.k === 'dard' ? .2 : .7, av = q.k === 'dard' ? .6 : .65, d = q.per - act; const f = { on: c > d ? 1 : 0, pre: c > d - av && c <= d ? (c - d + av) / av : 0, f: 'r' };
  return q.k === 'dard' ? Object.assign(f, { x: q.x, y: q.y, a: q.a, l: q.l, w: 26 }) : Object.assign(f, { x: q.x - q.w / 2, y: q.y, a: 0, l: q.w, w: q.w });
}
/* place les pièges d'un étage : jamais près du départ ni sur un objet important */
function creerPieges(M, cases, r, nb) {
  const L = M.L, l = [], occ = new Set(M.objets.filter(o => o.k !== 'arme').map(o => L.id(caseDe(o.x), caseDe(o.y)))), D = M.Dd, P = M.pN, F = LIEUX[M.lieu], pris = new Set(M.objets.filter(o => o.k === 'sceau' || o.k === 'porte').map(o => L.id(caseDe(o.x), caseDe(o.y)))), garde = s => M.objets.some(o => o.k === 'sceau' && caseDe(o.x) >= s.c && caseDe(o.x) < s.c + s.w && caseDe(o.y) >= s.l && caseDe(o.y) < s.l + s.h), libre = (c, k) => L.dedans(c, k) && D[L.id(c, k)] >= 2 && D[L.id(c, k)] < 9999 && !pris.has(L.id(c, k));
  const dmg = () => Math.round(M.dg(null, 20)), aj = o => l.push({ id: 'g' + l.length, ph: r.n() * 9, dmg: dmg(), ...o });
  if (M.mode !== 'maitres') for (const s of L.salles) if (l.length < nb && r.chance(.75) && !(M.ferme && s === L.salles[0]) && libre(s.c, s.l) && s.w > 1 && s.h > 1 && !garde(s)) { const w = Math.min(s.w, s.h) * PAS - MUR; const x = (s.c + s.w / 2) * PAS + MUR / 2, y = (s.l + s.h / 2) * PAS + MUR / 2, se = r.chance(.5) ? 1 : -1, k = r.poids(poidsInf(M, { barre: 4, orbe: P > 1 ? 3 : 0, croix: P > 1 ? 3 : 0, onde: P > 2 ? 3 : 0, helice: P > 2 ? 3 : 0, pluie: 3, rideau: P > 3 ? 3 : 0, ronde: P > 1 ? 3 : 0, huit: P > 1 ? 3 : 0, corolle: 3, phare: P > 2 ? 3 : 0, damier: P > 1 ? 3 : 0, spirale: P > 3 ? 3 : 0 }, ['pendule', 'etau', 'comete']));
    if (SALLES9[k]) nb += salle9(k, x, y, w, P, r, aj); else if (k === 'barre') aj({ k, x, y, l: w / 2 - 34, v: se * (1 + Math.min(.8, P * .06)) }); else if (k === 'onde') aj({ k, x, y, l: w / 2 - 6, per: Math.max(2.4, 3.4 - P * .06) }); else if (k === 'croix') aj({ k, x, y, l: w / 2 - 4, per: Math.max(1.7, 2.5 - P * .05) });
    else if (k === 'helice') { const ph = r.n() * 9, v = se * (.75 + Math.min(.45, P * .035)); for (let i = 0; i < 3; i++) aj({ k, x, y, l: w / 2 - 14, v, a0: i * TAU / 3, ph, per: 4.4 }); nb += 2; }
    else if (k === 'rideau') { const ph = r.n() * 9, v = 150 + Math.min(110, P * 7), g = r.ent(0, 900), dx = r.chance(.5) ? 1 : 0; for (let i = 0; i < 2; i++) aj({ k, x, y, l: w / 2 - 2, v, a0: i, ph, g, dx }); nb++; }
    else if (k === 'ronde') { const ph = r.n() * 9, v = se * (170 + Math.min(130, P * 9)), n = P > 6 ? 3 : 2; for (let i = 0; i < n; i++) aj({ k, x, y, l: w / 2 - 34, v, a0: i / n, r: 26, ph }); nb += n - 1; }
    else if (k === 'pluie') { const per = Math.max(1.35, 2 - P * .05), ph = r.n() * 9; for (let i = 0; i < 3; i++) aj({ k, x, y, l: w / 2 - 56, r: 50, a0: i * 101, ph: ph + i * per / 3, per }); nb += 2; }
    else { const ph = r.n() * 9, v = se * (1.1 + Math.min(.7, P * .05)); for (let i = 0; i < 3; i++) aj({ k, x, y, l: w / 2 - 26, r: 20, v, a0: i * TAU / 3, ph }); nb += 2; } }
  const li = r.melange(cases.filter(q => libre(q.c, q.l) && !L.dansSalle(2 * q.c + 1, 2 * q.l + 1)));
  for (const q of li) {
    if (l.length >= nb) break; if (pris.has(q.i)) continue; const k = r.poids(poidsInf(M, { presse: P > 1 && M.mode !== 'fuite' ? 2 : 0, scie: 4, piques: 3, dard: 3, balancier: 3, girouette: P > 2 ? 3 : 0, machoire: P > 1 ? 3 : 0, canon: P > 1 ? 3 : 0, vapeur: F.vapeur ? 9 : 2 }, ['arc']));
    if (k === 'vapeur') { if (occ.has(q.i)) continue; pris.add(q.i); aj({ k, x: centre(q.c), y: centre(q.l), r: 58, per: Math.max(2.1, 3 - P * .06) }); continue; }
    if (k === 'girouette') { let n = 0; for (let i = 0; i < 4; i++) n += L.ouvert(q.c, q.l, i) ? 1 : 0; if (n < 3 || occ.has(q.i)) continue; pris.add(q.i); aj({ k, x: centre(q.c), y: centre(q.l), l: CEL / 2 - 3, v: (r.chance(.5) ? 1 : -1) * (1.9 + Math.min(1.1, P * .07)) }); continue; }
    if (k === 'arc' || k === 'herse') { const h = L.ouvert(q.c, q.l, 0) && L.ouvert(q.c, q.l, 2), v = L.ouvert(q.c, q.l, 1) && L.ouvert(q.c, q.l, 3); if (h === v || occ.has(q.i)) continue; pris.add(q.i); if (k === 'herse') { const ph = r.n() * 9; for (const a0 of [1, -1]) aj({ k, x: centre(q.c), y: centre(q.l), dx: h ? 0 : 1, dy: h ? 1 : 0, a0, ph, l: 0, per: Math.max(2.5, 3.2 - P * .06) }); nb++; continue; } aj({ k, x: centre(q.c), y: centre(q.l), dx: h ? 0 : 1, dy: h ? 1 : 0, l: 0, per: Math.max(2.3, 3.2 - P * .05) }); continue; }
    if (k === 'balancier') { const h = L.ouvert(q.c, q.l, 0) && L.ouvert(q.c, q.l, 2), v = L.ouvert(q.c, q.l, 1) && L.ouvert(q.c, q.l, 3); if (h === v || occ.has(q.i)) continue; pris.add(q.i); aj({ k, x: centre(q.c), y: centre(q.l), dx: h ? 0 : 1, dy: h ? 1 : 0, l: CEL / 2 - 26, r: 25, v: 2 + Math.min(1.2, P * .1) }); continue; }
    if (k === 'machoire') { const h = L.ouvert(q.c, q.l, 0) && L.ouvert(q.c, q.l, 2), v = L.ouvert(q.c, q.l, 1) && L.ouvert(q.c, q.l, 3); if (h === v || occ.has(q.i)) continue; pris.add(q.i); const ph = r.n() * 9, per = Math.max(2.3, 3.3 - P * .07); for (const a0 of [1, -1]) aj({ k, x: centre(q.c), y: centre(q.l), dx: h ? 0 : 1, dy: h ? 1 : 0, a0, ph, per, l: 0 }); nb++; continue; }
    if (k === 'piques') { if (occ.has(q.i)) continue; pris.add(q.i); aj({ k, x: centre(q.c), y: centre(q.l), w: 116, per: Math.max(1.9, 2.9 - P * .06) }); continue; }
    /* couloir droit le plus long passant par cette case */
    let best = null; for (const [d, e] of [[0, 2], [1, 3]]) { let a = [q.c, q.l], b = [q.c, q.l], n = 0; while (n < 3 && L.ouvert(a[0], a[1], e) && libre(a[0] + DIRS[e][0], a[1] + DIRS[e][1])) { a = [a[0] + DIRS[e][0], a[1] + DIRS[e][1]]; n++; } while (n < 4 && L.ouvert(b[0], b[1], d) && libre(b[0] + DIRS[d][0], b[1] + DIRS[d][1])) { b = [b[0] + DIRS[d][0], b[1] + DIRS[d][1]]; n++; } if (n && (!best || n > best.n)) best = { a, b, n, d }; }
    if (!best) continue; const { a, b, n, d } = best; for (let i = 0; i <= n; i++) pris.add(L.id(a[0] + DIRS[d][0] * i, a[1] + DIRS[d][1] * i));
    if (k === 'presse') aj({ k, x: centre(a[0]), y: centre(a[1]), dx: DIRS[d][0], dy: DIRS[d][1], l: n * PAS, v: 130 + Math.min(90, P * 9) });
    else if (k === 'canon') aj({ k, x: centre(a[0]) - DIRS[d][0] * (CEL / 2 - 26), y: centre(a[1]) - DIRS[d][1] * (CEL / 2 - 26), dx: DIRS[d][0], dy: DIRS[d][1], l: n * PAS + CEL - 52, r: 27, v: 430 + Math.min(170, P * 14), per: Math.max(2.4, 3.4 - P * .07) });
    else if (k === 'scie') aj({ k, x: centre(a[0]), y: centre(a[1]), dx: DIRS[d][0], dy: DIRS[d][1], l: n * PAS, r: 30, v: 190 + Math.min(150, P * 14) });
    else aj({ k, x: centre(a[0]) - DIRS[d][0] * CEL / 2, y: centre(a[1]) - DIRS[d][1] * CEL / 2, a: Math.atan2(DIRS[d][1], DIRS[d][0]), l: n * PAS + CEL, per: Math.max(1.7, 2.8 - P * .07) });
  }
  return l;
}
