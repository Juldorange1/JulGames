/* Meubles : tonneaux, tables, statues… Posés dans les vrais coins et contre les murs, jamais sur le passage.
   Ils sont solides : leur collision est exactement leur forme dessinée, un cercle ou un rectangle. Les tirs et les armes passent par-dessus. */
'use strict';
/* pour chaque lieu : ce qu'on y trouve vraiment, avec sa rareté */
const DECORS = {
  crypte: { cercueil: 3, urne: 4, statue: 2, chandelier: 3, colonne: 2, autelp: 1 }, ossuaire: { tasos: 5, urne: 3, cercueil: 3, chandelier: 2, colonne: 1 },
  racines: { souche: 4, champis: 4, rocher: 3, tonneau: 1, buisson: 3 }, marais: { souche: 4, champis: 3, rocher: 3, chaudron: 2, tonneau: 2 }, inonde: { tonneau: 3, caisse: 3, vasque: 3, colonne: 3, coquille: 1 },
  forge: { enclume: 3, brasero: 4, lingots: 3, tonneau: 2, chaudiere: 2, caisse: 1 }, arsenal: { ratelier: 4, caisse: 4, tonneau: 3, mannequin: 3, enclume: 1, boulets: 2 },
  mine: { rocher: 5, tonneau: 4, caisse: 4, table: 1 }, nuage: { colonne: 4, statue: 3, vasque: 2, vase: 3, plante: 2 }, sable: { jarre: 5, rocher: 4, colonne: 2, statue: 2, brasero: 1 },
  cristal: { cristaux: 6, rocher: 3, vasque: 1, colonne: 1 }, glacier: { cristaux: 5, rocher: 3, caisse: 1, colonne: 2 }, abysse: { cristaux: 4, statue: 3, colonne: 3, brasero: 1 },
  horloge: { engrenages: 5, globe: 2, table: 2, caisse: 2, chaudiere: 2 }, biblio: { livres: 6, table: 4, globe: 3, chandelier: 3, plante: 2 },
  ruche: { ruche: 5, jarre: 4, fleurs: 2 }, palais: { colonne: 3, statue: 3, vase: 4, trone: 1, plante: 3, chandelier: 2 }, nuit: { colonne: 3, statue: 3, globe: 2, chandelier: 3, rocher: 1 }, antre: { tasos: 4, brasero: 4, rocher: 3, statue: 1 },
  jardin: { fleurs: 5, buisson: 4, vasque: 2, statue: 2, vase: 2 }, temple: { jarre: 5, colonne: 3, statue: 3, brasero: 2, autelp: 1 }, corail: { coquille: 4, rocher: 3, jarre: 2, colonne: 2, vasque: 1 }, champi: { champis: 7, souche: 3, rocher: 2 }, cerisier: { plante: 4, table: 3, lampion: 4, vasque: 2, vase: 2 },
};
/* rayon de chaque meuble : le même pour le dessin et la collision */
const TAILLE_D = { cercueil: 27, urne: 14, statue: 22, chandelier: 13, colonne: 23, autelp: 25, tasos: 24, souche: 22, champis: 20, rocher: 23, buisson: 22, tonneau: 18, chaudron: 21, caisse: 21, vasque: 23, coquille: 20, enclume: 20, brasero: 19, lingots: 20, chaudiere: 24, ratelier: 22, mannequin: 17, boulets: 19, cristaux: 21, engrenages: 23, globe: 19, table: 25, livres: 21, plante: 19, ruche: 22, jarre: 17, fleurs: 20, vase: 15, trone: 25, lampion: 14 };
/* meubles rectangulaires : demi-largeur (le long du mur) et demi-profondeur */
const RECT_D = { caisse: [18, 18], cercueil: [30, 17], table: [28, 18], ratelier: [30, 10], lingots: [20, 14], autelp: [27, 18], trone: [20, 19], livres: [19, 14], enclume: [22, 12] };
/* ce qu'on aime voir deux par deux, un petit à côté d'un grand */
const PETITS = { tonneau: 'tonneau', caisse: 'caisse', urne: 'urne', jarre: 'jarre', livres: 'livres', champis: 'champis', cristaux: 'cristaux', rocher: 'rocher', table: 'livres', vase: 'vase', tasos: 'urne', ruche: 'jarre', fleurs: 'fleurs', enclume: 'lingots', ratelier: 'boulets' };
function creerMeubles(M, r) {
  const L = M.L, P = DECORS[M.lieu]; if (!P || M.mode === 'tuto') return []; const l = [], n = L.n, m = L.m, antre = M.lieu === 'antre';
  const piege = (x, y, R) => (M.pieges || []).some(q => { const dx = (q.dx || 0) * (q.l || 0), dy = (q.dy || 0) * (q.l || 0), k = dx * dx + dy * dy, u = k ? borne(((x - q.x) * dx + (y - q.y) * dy) / k, 0, 1) : 0; return dist(x, y, q.x + dx * u, q.y + dy * u) < R + (q.r || q.w || 40) + 62; });
  const libre = (x, y, R) => !M.objets.some(o => dist(o.x, o.y, x, y) < R + 50) && !piege(x, y, R) && dist(x, y, M.dep.x, M.dep.y) > 70 && (!M.lant.g || dist(x, y, M.lant.x, M.lant.y) > 150);
  /* sx, sy : vers où s'ouvre la pièce depuis ce point ; un meuble rectangulaire se colle au mur, de face */
  const pose = (k, bx, by, sx, sy, dx, dy, ech, mur) => {
    let hx, hy, a = Math.round((Math.atan2(sy, sx)) * 100) / 100, q; const rc = RECT_D[k];
    if (rc) { const cote = mur !== undefined ? mur % 2 === 0 : r.chance(.5); a = mur !== undefined ? mur : cote ? (sx > 0 ? 2 : 0) : (sy > 0 ? 3 : 1); hx = Math.round((cote ? rc[1] : rc[0]) * ech); hy = Math.round((cote ? rc[0] : rc[1]) * ech); } else hx = hy = Math.round(TAILLE_D[k] * ech);
    const x = Math.round(bx + sx * (hx + 2) + dx), y = Math.round(by + sy * (hy + 2) + dy), R = rc ? Math.ceil(Math.hypot(hx, hy)) : hx; if (l.some(q => q.hx && rc ? Math.abs(q.x - x) < q.hx + hx + 1 && Math.abs(q.y - y) < q.hy + hy + 1 : dist(q.x, q.y, x, y) < R + q.r + 1) || !libre(x, y, R)) return null;
    q = { k, x, y, r: R, a, s: r.ent(0, 999) }; if (rc) { q.hx = hx; q.hy = hy; } l.push(q); return { hx, hy };
  };
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) {
    const x0 = x * PAS + MUR, y0 = y * PAS + MUR, mur = d => { const [i, j] = L.passage(x, y, d); return L.get(i, j) === PLEIN; }, D = [mur(0), mur(1), mur(2), mur(3)]; if (antre && x && y && x < n - 1 && y < m - 1) continue;
    const seul = D.filter(Boolean).length === 3, theme = r.poids(P);
    for (const [h, v] of [[0, 1], [2, 1], [2, 3], [0, 3]]) if (D[h] && D[v] && r.chance(seul ? .9 : .66)) {
      const k = r.chance(.6) ? theme : r.poids(P), sx = h ? 1 : -1, sy = v === 3 ? 1 : -1, bx = h ? x0 : x0 + CEL, by = v === 3 ? y0 : y0 + CEL, q = pose(k, bx, by, sx, sy, 0, 0, r.entre(.94, 1.06));
      const p = PETITS[k]; if (q && p && r.chance(.6)) { const co = r.chance(.5); pose(p, bx, by, sx, sy, co ? sx * (q.hx * 2 + 4) : 0, co ? 0 : sy * (q.hy * 2 + 4), r.entre(.7, .84)); }
    }
    /* un grand meuble au milieu d'un mur, de temps en temps */
    for (let d = 0; d < 4; d++) if (D[d] && r.chance(.2)) { const k = r.poids(P), u = DIRS[d], t = RECT_D[k] ? RECT_D[k][1] : TAILLE_D[k]; pose(k, centre(x) + u[0] * CEL / 2, centre(y) + u[1] * CEL / 2, -u[0], -u[1], 0, 0, 1, d); }
  }
  return l;
}
Laby.prototype.meubler = function (l) { this.me = l || []; this.mb = {}; for (const q of this.me) { const i = this.id(caseDe(q.x), caseDe(q.y)); (this.mb[i] = this.mb[i] || []).push(q); } };
{ const murs = Laby.prototype.pousse; Laby.prototype.pousse = function (e, r) {
  let t = murs.call(this, e, r); if (!this.mb) return t; let b = 0; const a = caseDe(e.x - r), c = caseDe(e.x + r), d = caseDe(e.y - r), f = caseDe(e.y + r);
  for (let j = d; j <= f; j++) for (let i = a; i <= c; i++) { const l = this.mb[this.id(i, j)]; if (l) for (const q of l) { if (q.hx) { const u = borne(e.x, q.x - q.hx, q.x + q.hx), v = borne(e.y, q.y - q.hy, q.y + q.hy), X = e.x - u, Y = e.y - v, k = X * X + Y * Y; if (k >= r * r) continue; b = 1; if (k > 1e-6) { const g = Math.sqrt(k); e.x = u + X / g * r; e.y = v + Y / g * r; } else { /* centre dans le meuble : on sort du côté le plus proche */ const A = q.hx + r, B = q.hy + r, f = e.x < q.x ? -1 : 1, h = e.y < q.y ? -1 : 1; if (A - Math.abs(e.x - q.x) < B - Math.abs(e.y - q.y)) e.x = q.x + f * A; else e.y = q.y + h * B; } continue; } const dx = e.x - q.x, dy = e.y - q.y, R = q.r + r, k = dx * dx + dy * dy; if (k >= R * R) continue; const g = Math.sqrt(k) || 1; e.x = q.x + (k ? dx / g : 1) * R; e.y = q.y + (k ? dy / g : 0) * R; b = 1; } }
  return b ? murs.call(this, e, r) || true : t;
}; }
