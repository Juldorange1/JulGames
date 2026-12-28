/* Meubles : tonneaux, tables, statues… Posés dans les vrais coins et contre les murs, jamais sur le passage.
   Ils sont solides : leur collision est exactement leur forme dessinée, un cercle ou un rectangle. Les tirs et les armes passent par-dessus. */
'use strict';
/* pour chaque lieu : peu de meubles, et seulement des formes qu'on ne peut prendre ni pour un monstre, ni pour un objet */
const DECORS = {
  crypte: { cercueil: 4, colonne: 4, autelp: 1, banc: 2 }, ossuaire: { ossements: 4, cercueil: 2, colonne: 3, rocher: 2 },
  racines: { tronc: 4, rocher: 4, souche: 2, buisson: 2 }, marais: { tronc: 3, barque: 3, souche: 2, rocher: 3 }, inonde: { barque: 2, colonne: 4, caisse: 3, amphores: 3 },
  forge: { enclume: 3, lingots: 4, caisse: 2, wagonnet: 2 }, arsenal: { ratelier: 5, caisse: 4, lingots: 2, banc: 2 },
  mine: { wagonnet: 4, rocher: 4, caisse: 3, tonneau: 2 }, nuage: { colonne: 5, banc: 2, stele2: 2 }, sable: { stele2: 3, colonne: 3, amphores: 3, rocher: 3 },
  cristal: { rocher: 4, colonne: 3, stele2: 2 }, glacier: { glacon: 5, rocher: 2, colonne: 2 }, abysse: { stele2: 4, colonne: 3, rocher: 3 },
  horloge: { cadran: 4, table: 3, caisse: 3 }, biblio: { etagere: 6, table: 4, livres: 2 },
  ruche: { rocher: 3, amphores: 3, caisse: 1 }, palais: { orgue: 2, trone: 1, colonne: 4, table: 2, banc: 2 }, nuit: { stele2: 3, colonne: 4, banc: 2 }, antre: { colonne: 3, ossements: 3, rocher: 2 },
  jardin: { banc: 4, buisson: 4, colonne: 1 }, temple: { sarcophage: 4, colonne: 4, amphores: 2 }, corail: { rocher: 4, amphores: 3, barque: 1, colonne: 2 }, champi: { tronc: 4, rocher: 3, souche: 2 }, cerisier: { banc: 3, table: 3, plante: 2, amphores: 1 },
};
/* rayon de chaque meuble : le même pour le dessin et la collision */
const TAILLE_D = { cercueil: 27, urne: 14, statue: 22, chandelier: 13, colonne: 23, autelp: 25, tasos: 24, souche: 22, champis: 20, rocher: 23, buisson: 22, tonneau: 18, chaudron: 21, caisse: 21, vasque: 23, coquille: 20, enclume: 20, brasero: 19, lingots: 20, chaudiere: 24, ratelier: 22, mannequin: 17, boulets: 19, cristaux: 21, engrenages: 23, globe: 19, table: 25, livres: 21, plante: 19, ruche: 22, jarre: 17, fleurs: 20, vase: 15, trone: 25, lampion: 14, tronc: 30, barque: 32, wagonnet: 27, sarcophage: 31, etagere: 30, orgue: 28, banc: 27, stele2: 23, glacon: 24, ossements: 30, amphores: 28, cadran: 29 };
/* meubles rectangulaires : demi-largeur (le long du mur) et demi-profondeur */
const RECT_D = { colonne: [20, 20], rocher: [23, 17], caisse: [18, 18], cercueil: [30, 17], table: [28, 18], ratelier: [30, 10], lingots: [20, 14], autelp: [27, 18], trone: [20, 19], livres: [19, 14], enclume: [22, 12], tronc: [31, 12], barque: [32, 14], wagonnet: [25, 16], sarcophage: [31, 16], etagere: [32, 11], orgue: [27, 17], banc: [28, 10], stele2: [23, 13], glacon: [23, 16], ossements: [30, 15], amphores: [28, 11], cadran: [29, 14] };
/* ce qu'on aime voir deux par deux, un petit à côté d'un grand */
const PETITS = { tonneau: 'tonneau', caisse: 'caisse', livres: 'livres', rocher: 'rocher' };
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
    for (const [h, v] of [[0, 1], [2, 1], [2, 3], [0, 3]]) if (D[h] && D[v] && r.chance(seul ? .6 : .36)) {
      const k = r.chance(.6) ? theme : r.poids(P), sx = h ? 1 : -1, sy = v === 3 ? 1 : -1, bx = h ? x0 : x0 + CEL, by = v === 3 ? y0 : y0 + CEL, q = pose(k, bx, by, sx, sy, 0, 0, r.entre(.94, 1.06));
      const p = PETITS[k]; if (q && p && r.chance(.4)) { const co = r.chance(.5); pose(p, bx, by, sx, sy, co ? sx * (q.hx * 2 + 4) : 0, co ? 0 : sy * (q.hy * 2 + 4), r.entre(.7, .84)); }
    }
    /* un grand meuble au milieu d'un mur, de temps en temps */
    for (let d = 0; d < 4; d++) if (D[d] && r.chance(.09)) { const k = r.poids(P), u = DIRS[d], t = RECT_D[k] ? RECT_D[k][1] : TAILLE_D[k]; pose(k, centre(x) + u[0] * CEL / 2, centre(y) + u[1] * CEL / 2, -u[0], -u[1], 0, 0, 1, d); }
  }
  return l;
}
Laby.prototype.meubler = function (l) { this.me = l || []; this.mb = {}; for (const q of this.me) { const i = this.id(caseDe(q.x), caseDe(q.y)); (this.mb[i] = this.mb[i] || []).push(q); } };
{ const murs = Laby.prototype.pousse; Laby.prototype.pousse = function (e, r) {
  let t = murs.call(this, e, r); if (!this.mb) return t; let b = 0; const a = caseDe(e.x - r), c = caseDe(e.x + r), d = caseDe(e.y - r), f = caseDe(e.y + r);
  for (let j = d; j <= f; j++) for (let i = a; i <= c; i++) { const l = this.mb[this.id(i, j)]; if (l) for (const q of l) { if (q.hx) { const u = borne(e.x, q.x - q.hx, q.x + q.hx), v = borne(e.y, q.y - q.hy, q.y + q.hy), X = e.x - u, Y = e.y - v, k = X * X + Y * Y; if (k >= r * r) continue; b = 1; if (k > 1e-6) { const g = Math.sqrt(k); e.x = u + X / g * r; e.y = v + Y / g * r; } else { /* centre dans le meuble : on sort du côté le plus proche */ const A = q.hx + r, B = q.hy + r, f = e.x < q.x ? -1 : 1, h = e.y < q.y ? -1 : 1; if (A - Math.abs(e.x - q.x) < B - Math.abs(e.y - q.y)) e.x = q.x + f * A; else e.y = q.y + h * B; } continue; } const dx = e.x - q.x, dy = e.y - q.y, R = q.r + r, k = dx * dx + dy * dy; if (k >= R * R) continue; const g = Math.sqrt(k) || 1; e.x = q.x + (k ? dx / g : 1) * R; e.y = q.y + (k ? dy / g : 0) * R; b = 1; } }
  return b ? murs.call(this, e, r) || true : t;
}; }
