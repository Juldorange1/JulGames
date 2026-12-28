/* Labyrinthe : cases larges séparées par des murs épais. Tuiles impaires = cases, paires = murs/passages. */
'use strict';
const GRILLE_T = 2.1; /* rythme des grilles, en secondes */
const CEL = 172, MUR = 36, PAS = CEL + MUR;
const SOL = 0, PLEIN = 1, FISSURE = 2, GRILLE = 3, OUVERTE = 4;
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const tuile = v => { const k = Math.floor(v / PAS); return v - k * PAS < MUR ? 2 * k : 2 * k + 1; };
const posT = i => (i >> 1) * PAS + (i & 1 ? MUR : 0);
const tailleT = i => i & 1 ? CEL : MUR;
const centre = c => c * PAS + MUR + CEL / 2;
const caseDe = v => Math.max(0, Math.floor((v - MUR / 2) / PAS));

class Laby {
  constructor(n, m, t) { this.n = n; this.m = m; this.W = 2 * n + 1; this.H = 2 * m + 1; this.t = t || new Uint8Array(this.W * this.H).fill(PLEIN); this.v = 0; this.eau = {}; this.salles = []; }
  get(i, j) { return i < 0 || j < 0 || i >= this.W || j >= this.H ? PLEIN : this.t[j * this.W + i]; }
  set(i, j, k) { this.t[j * this.W + i] = k; this.v++; }
  solide(i, j) { const k = this.get(i, j); return k === PLEIN || k === FISSURE || k === GRILLE; }
  passage(c, l, d) { return [2 * c + 1 + DIRS[d][0], 2 * l + 1 + DIRS[d][1]]; }
  ouvert(c, l, d) { const [i, j] = this.passage(c, l, d); return !this.solide(i, j); }
  dedans(c, l) { return c >= 0 && l >= 0 && c < this.n && l < this.m; }
  id(c, l) { return l * this.n + c; }
  sorties(c, l) { let k = 0; for (let d = 0; d < 4; d++) { const [i, j] = this.passage(c, l, d), t = this.get(i, j); if (t !== PLEIN && t !== FISSURE) k++; } return k; }

  static creer(n, m, r, o = {}) {
    const L = new Laby(n, m), vus = new Set(), pile = [];
    const creuse = (c, l) => { L.set(2 * c + 1, 2 * l + 1, SOL); vus.add(L.id(c, l)); };
    /* salles ouvertes */
    const nbS = o.salles ?? Math.round(n * m / 26);
    const pose = (a, b, w, h) => { for (const s of L.salles) if (a < s.c + s.w + 1 && s.c < a + w + 1 && b < s.l + s.h + 1 && s.l < b + h + 1) return false; L.salles.push({ c: a, l: b, w, h }); return true; };
    if (o.centre) pose((n - o.centre) >> 1, (m - o.centre) >> 1, o.centre, o.centre);
    for (let k = 0, e = 0; k < nbS && e < 60; e++) { const w = r.ent(1, 2) + 1, h = w === 3 ? 2 : r.ent(2, 3); if (n > w + 2 && m > h + 1 && pose(r.ent(0, n - w), r.ent(0, m - h), w, h)) k++; }
    /* labyrinthe : on part tantôt de la dernière case (longs couloirs), tantôt d'une case au hasard (embranchements) */
    const c0 = r.ent(0, n - 1), l0 = r.ent(0, m - 1); creuse(c0, l0); pile.push([c0, l0]);
    while (pile.length) {
      const q = r.chance(o.long ?? .72) ? pile.length - 1 : r.ent(0, pile.length - 1), [c, l] = pile[q];
      const v = []; for (let d = 0; d < 4; d++) { const a = c + DIRS[d][0], b = l + DIRS[d][1]; if (L.dedans(a, b) && !vus.has(L.id(a, b))) v.push(d); }
      if (!v.length) { pile.splice(q, 1); continue; }
      const d = r.choix(v), a = c + DIRS[d][0], b = l + DIRS[d][1]; const [i, j] = L.passage(c, l, d); L.set(i, j, SOL); creuse(a, b); pile.push([a, b]);
    }
    for (const s of L.salles) for (let j = 2 * s.l + 1; j < 2 * (s.l + s.h); j++) for (let i = 2 * s.c + 1; i < 2 * (s.c + s.w); i++) L.set(i, j, SOL);
    /* boucles : quelques culs-de-sac deviennent des passages, pour pouvoir tourner autour des monstres */
    for (let l = 0; l < m; l++) for (let c = 0; c < n; c++) if (L.sorties(c, l) === 1 && r.chance(o.boucles ?? .34)) {
      const v = []; for (let d = 0; d < 4; d++) if (L.dedans(c + DIRS[d][0], l + DIRS[d][1]) && !L.ouvert(c, l, d)) v.push(d);
      if (v.length) { const [i, j] = L.passage(c, l, r.choix(v)); L.set(i, j, SOL); }
    }
    /* murs fissurés : seulement là où ils raccourcissent vraiment */
    const murs = []; for (let l = 0; l < m; l++) for (let c = 0; c < n; c++) for (let d = 0; d < 2; d++) if (L.dedans(c + DIRS[d][0], l + DIRS[d][1]) && !L.ouvert(c, l, d)) murs.push([c, l, d]);
    r.melange(murs); let nf = Math.round(n * m / 22 * (o.fissures || 1));
    for (const [c, l, d] of murs) { if (nf <= 0) break; const D = L.distances([[c, l]]), a = D[L.id(c + DIRS[d][0], l + DIRS[d][1])]; if (a > 7) { const [i, j] = L.passage(c, l, d); L.set(i, j, FISSURE); nf--; } }
    if (o.grilles) { L.gr = [[], []]; let ng = Math.round(n * m / 6);
      const p = []; for (let l = 0; l < m; l++) for (let c = 0; c < n; c++) for (let d = 0; d < 2; d++) if (L.dedans(c + DIRS[d][0], l + DIRS[d][1])) p.push([c, l, d]); r.melange(p);
      for (const [c, l, d] of p) { if (ng <= 0) break; const [i, j] = L.passage(c, l, d); if (L.dansSalle(i, j)) continue; const o0 = L.ouvert(c, l, d); if (!o0 && L.get(i, j) === FISSURE) continue; if (!o0 && !r.chance(.5)) continue; const g = r.ent(0, 1); L.gr[g].push([i, j]); L.set(i, j, g ? GRILLE : OUVERTE); ng--; } }
    if (o.eau) { for (let k = 0; k < n * m * o.eau / 3; k++) { let c = r.ent(0, n - 1), l = r.ent(0, m - 1); for (let q = 0; q < 4; q++) { L.eau[L.id(c, l)] = 1; const d = r.ent(0, 3); if (L.dedans(c + DIRS[d][0], l + DIRS[d][1]) && L.ouvert(c, l, d)) { c += DIRS[d][0]; l += DIRS[d][1]; } } } }
    return L;
  }
  dansSalle(i, j) { return this.salles.some(s => i > 2 * s.c && i < 2 * (s.c + s.w) && j > 2 * s.l && j < 2 * (s.l + s.h)); }
  /* deux groupes de grilles, l'un ouvert quand l'autre est fermé : rythme court et régulier */
  bascule() { if (!this.gr) return; for (const g of this.gr) for (const [i, j] of g) this.set(i, j, this.get(i, j) === GRILLE ? OUVERTE : GRILLE); }

  /* distances en cases ; tout=true : on compte aussi les grilles fermées comme passables */
  distances(src, tout) {
    const D = new Int16Array(this.n * this.m).fill(9999), f = [];
    for (const [c, l] of src) { D[this.id(c, l)] = 0; f.push(c, l); }
    for (let q = 0; q < f.length; q += 2) { const c = f[q], l = f[q + 1], b = D[this.id(c, l)] + 1; for (let d = 0; d < 4; d++) { const [i, j] = this.passage(c, l, d); if (this.solide(i, j) && !(tout && this.get(i, j) === GRILLE)) continue; const e = this.id(c + DIRS[d][0], l + DIRS[d][1]); if (D[e] > b) { D[e] = b; f.push(c + DIRS[d][0], l + DIRS[d][1]); } } }
    return D;
  }
  /* pousse un cercle hors des murs ; renvoie vrai s'il touchait */
  pousse(e, r) {
    let t = false;
    if (this.solide(tuile(e.x), tuile(e.y))) { /* centre dans un mur (grille qui se referme) : retour au bord de la case la plus proche */
      const c = borne(caseDe(e.x), 0, this.n - 1), l = borne(caseDe(e.y), 0, this.m - 1), x0 = c * PAS + MUR, y0 = l * PAS + MUR; e.x = borne(e.x, x0 + r, x0 + CEL - r); e.y = borne(e.y, y0 + r, y0 + CEL - r); t = true;
    }
    for (let k = 0; k < 2; k++) {
      const a = tuile(e.x - r), b = tuile(e.x + r), c = tuile(e.y - r), d = tuile(e.y + r);
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (this.solide(i, j)) {
        const x0 = posT(i), y0 = posT(j), x1 = x0 + tailleT(i), y1 = y0 + tailleT(j), px = borne(e.x, x0, x1), py = borne(e.y, y0, y1); let dx = e.x - px, dy = e.y - py, q = dx * dx + dy * dy;
        if (q >= r * r) continue; t = true;
        if (q > 1e-6) { q = Math.sqrt(q); e.x += dx / q * (r - q); e.y += dy / q * (r - q); }
        else { /* centre dans le mur (grille qui se ferme) : on sort du côté libre le plus proche */ const l = [[e.x - x0, x0 - r, e.y, i - 1, j], [x1 - e.x, x1 + r, e.y, i + 1, j], [e.y - y0, e.x, y0 - r, i, j - 1], [y1 - e.y, e.x, y1 + r, i, j + 1]].filter(q => !this.solide(q[3], q[4])).sort((a, b) => a[0] - b[0])[0]; if (l) { e.x = l[1]; e.y = l[2]; } }
      }
    }
    return t;
  }
  /* rayon exact : distance au premier mur, avec la face touchée */
  rayon(x, y, dx, dy, max) {
    let i = tuile(x), j = tuile(y), t = 0, f = 0; if (this.solide(i, j)) return { d: 0, f: 0, i, j };
    for (let k = 0; k < 90; k++) {
      const tx = dx > 1e-9 ? (posT(i) + tailleT(i) - x) / dx : dx < -1e-9 ? (posT(i) - x) / dx : 1e9, ty = dy > 1e-9 ? (posT(j) + tailleT(j) - y) / dy : dy < -1e-9 ? (posT(j) - y) / dy : 1e9;
      if (tx < ty) { t = tx; i += dx > 0 ? 1 : -1; f = 1; } else { t = ty; j += dy > 0 ? 1 : -1; f = 2; }
      if (t >= max) return { d: max, f: 0, i, j }; if (this.solide(i, j)) return { d: Math.max(0, t), f, i, j };
    }
    return { d: max, f: 0, i, j };
  }
  vue(x, y, a, b) { const d = Math.hypot(a - x, b - y); return d < 1 || this.rayon(x, y, (a - x) / d, (b - y) / d, d).d >= d - .5; }
  /* passage libre pour un corps de rayon r */
  large(x, y, a, b, r) { const d = Math.hypot(a - x, b - y); if (d < 1) return true; const u = (a - x) / d, v = (b - y) / d, q = r * .85; return this.rayon(x - v * q, y + u * q, u, v, d).d >= d - 1 && this.rayon(x + v * q, y - u * q, u, v, d).d >= d - 1; }
}
