'use strict';
/* Lueurs — cartes : modèles (générateurs), géométrie des zones, dessin SVG.
   Une carte = { id, nom, fond, instrument, zones:[{ id, nom, parts:[polygone…], couleur, symbole, note }] }.
   Tout est en polygones : la zone cliquable est exactement la forme dessinée. */

const CARTE_L = 1000, CARTE_H = 700;
const AIRE_JEU = { x: 30, y: 30, w: 940, h: 640 };
const PALETTE = ['#3ddc84', '#ff5a5f', '#ffd23f', '#4f8bff', '#b06bff', '#ff9f43', '#35d0e0', '#ff6bc1',
  '#a3e048', '#e8e3d6', '#8a7dff', '#ff8a6b', '#2fbf9b', '#ffb3c7', '#c98a5a', '#9aa4b8'];
const FONDS = ['#10121f', '#0b1a24', '#1a1020', '#141a10', '#1d1712', '#0a0a0a', '#1b1f2e', '#24112a'];
const INSTRUMENTS = { doux: 'Doux', cloche: 'Cloche', orgue: 'Orgue', pince: 'Pincé' };
const TOUCHES = '1234567890azertyuiopqsdfghjklmwxcvbn';
const MAX_ZONES = 48;

function couleurAuto(i, n) {
  if (n <= PALETTE.length) return PALETTE[i % PALETTE.length];
  return hsl((i * 137.508) % 360, 72, 60);
}
function nouvelleZone(parts, i, n) {
  return { id: 'z' + Math.random().toString(36).slice(2, 8), nom: '', parts: parts.map(nettoyerPoly), couleur: couleurAuto(i, n), symbole: ORDRE_SYMBOLES[i % ORDRE_SYMBOLES.length], note: 60 };
}
function zonesDepuisPolys(listes) {
  const n = listes.length, notes = notesEnGamme(n);
  return listes.map((parts, i) => { const z = nouvelleZone(parts, i, n); z.note = notes[i]; return z; });
}
function nouvelleCarte(nom = 'Nouvelle carte') {
  return { id: uid('k'), nom, fond: FONDS[0], instrument: 'doux', zones: [] };
}

/* ---------- générateurs ---------- */
const GENERATEURS = {
  cercle: {
    nom: 'Cercle', ico: 'cible',
    params: [
      { k: 'parts', nom: 'Parts', min: 2, max: 24, def: 4 },
      { k: 'anneaux', nom: 'Anneaux', min: 1, max: 4, def: 1 },
      { k: 'trou', nom: 'Trou central', min: 0, max: 80, pas: 5, def: 30, unite: ' %' },
      { k: 'ecart', nom: 'Écart', min: 0, max: 40, pas: 2, def: 12 },
    ],
    f(p) {
      const cx = 500, cy = 350, R = 325, r0 = R * p.trou / 100, ep = (R - r0) / p.anneaux, res = [];
      for (let a = 0; a < p.anneaux; a++) {
        const ri = r0 + a * ep + (a > 0 || r0 > 1 ? p.ecart / 2 : 0), ro = r0 + (a + 1) * ep - (a < p.anneaux - 1 ? p.ecart / 2 : 0);
        const n = p.parts, dec = -Math.PI / 2 - (n % 2 ? Math.PI / n : 0) + (a % 2 ? Math.PI / n : 0);
        for (let i = 0; i < n; i++) {
          const rm = Math.max(30, (ri + ro) / 2), g = p.ecart / rm / 2;
          const a0 = dec + (i / n) * Math.PI * 2 + g, a1 = dec + ((i + 1) / n) * Math.PI * 2 - g;
          res.push([polySecteur(cx, cy, ri > 1 ? ri : 0, ro, a0, a1, p.ecart)]);
        }
      }
      return res;
    },
  },
  grille: {
    nom: 'Grille', ico: 'zones',
    params: [
      { k: 'cols', nom: 'Colonnes', min: 1, max: 12, def: 3 },
      { k: 'rangs', nom: 'Rangées', min: 1, max: 8, def: 3 },
      { k: 'ecart', nom: 'Écart', min: 0, max: 40, pas: 2, def: 14 },
      { k: 'arrondi', nom: 'Arrondi', min: 0, max: 60, pas: 4, def: 16 },
      { k: 'carre', nom: 'Cases carrées', min: 0, max: 1, def: 1, choix: ['Non', 'Oui'] },
    ],
    f(p) {
      let w = AIRE_JEU.w / p.cols, hh = AIRE_JEU.h / p.rangs, x0 = AIRE_JEU.x, y0 = AIRE_JEU.y;
      if (p.carre) { const c = Math.min(w, hh); x0 += (AIRE_JEU.w - c * p.cols) / 2; y0 += (AIRE_JEU.h - c * p.rangs) / 2; w = hh = c; }
      const res = [], e = p.ecart / 2;
      for (let j = 0; j < p.rangs; j++) for (let i = 0; i < p.cols; i++)
        res.push([polyArrondi(x0 + i * w + e, y0 + j * hh + e, w - 2 * e, hh - 2 * e, p.arrondi)]);
      return res;
    },
  },
  hexa: {
    nom: 'Ruche', ico: 'hexagone',
    params: [
      { k: 'cols', nom: 'Colonnes', min: 1, max: 10, def: 4 },
      { k: 'rangs', nom: 'Rangées', min: 1, max: 8, def: 3 },
      { k: 'ecart', nom: 'Écart', min: 0, max: 30, pas: 2, def: 10 },
    ],
    f(p) {
      const s3 = Math.sqrt(3), dec = p.rangs > 1 ? 0.5 : 0;
      const R = Math.min(AIRE_JEU.w / (s3 * (p.cols + dec)), AIRE_JEU.h / (1.5 * p.rangs + 0.5));
      const W = s3 * R * (p.cols + dec), H = R * (1.5 * p.rangs + 0.5);
      const x0 = 500 - W / 2 + s3 * R / 2, y0 = 350 - H / 2 + R, res = [];
      for (let j = 0; j < p.rangs; j++) for (let i = 0; i < p.cols; i++) {
        const cx = x0 + i * s3 * R + (j % 2) * s3 * R / 2, cy = y0 + j * 1.5 * R;
        res.push([retrait(polyRegulier(cx, cy, R, 6, -Math.PI / 2), p.ecart / 2)]);
      }
      return res;
    },
  },
  triangles: {
    nom: 'Triangles', ico: 'triangle',
    params: [
      { k: 'cols', nom: 'Par rangée', min: 2, max: 14, def: 5 },
      { k: 'rangs', nom: 'Rangées', min: 1, max: 6, def: 2 },
      { k: 'ecart', nom: 'Écart', min: 0, max: 30, pas: 2, def: 10 },
    ],
    f(p) {
      const k = Math.sqrt(3) / 2;
      const c = Math.min(AIRE_JEU.w * 2 / (p.cols + 1), AIRE_JEU.h / (p.rangs * k)), th = c * k;
      const W = c * (p.cols + 1) / 2, x0 = 500 - W / 2, y0 = 350 - th * p.rangs / 2, res = [];
      for (let j = 0; j < p.rangs; j++) for (let i = 0; i < p.cols; i++) {
        const x = x0 + i * c / 2, y = y0 + j * th, haut = (i + j) % 2 === 0;
        const t = haut ? [[x, y + th], [x + c / 2, y], [x + c, y + th]] : [[x, y], [x + c, y], [x + c / 2, y + th]];
        res.push([retrait(t, p.ecart / 2)]);
      }
      return res;
    },
  },
  mosaique: {
    nom: 'Mosaïque', ico: 'polygone',
    params: [
      { k: 'nombre', nom: 'Zones', min: 3, max: 30, def: 8 },
      { k: 'graine', nom: 'Tirage', min: 1, max: 999, def: 7 },
      { k: 'ecart', nom: 'Écart', min: 0, max: 30, pas: 2, def: 10 },
    ],
    f(p) {
      const r = alea(p.graine * 7919 + p.nombre);
      let g = [];
      for (let i = 0; i < p.nombre; i++) g.push([AIRE_JEU.x + r() * AIRE_JEU.w, AIRE_JEU.y + r() * AIRE_JEU.h]);
      const cadre = polyRect(AIRE_JEU.x, AIRE_JEU.y, AIRE_JEU.w, AIRE_JEU.h);
      const cellules = (gr) => gr.map((a, i) => {
        let c = cadre;
        for (let j = 0; j < gr.length && c.length; j++) {
          if (j === i) continue;
          const b = gr[j], nx = b[0] - a[0], ny = b[1] - a[1];
          c = couper(c, nx, ny, nx * (a[0] + b[0]) / 2 + ny * (a[1] + b[1]) / 2);
        }
        return c;
      });
      for (let it = 0; it < 3; it++) g = cellules(g).map((c, i) => (c.length >= 3 ? centre(c) : g[i]));
      return cellules(g).filter((c) => c.length >= 3).map((c) => [retrait(c, p.ecart / 2)]).filter((z) => z[0].length >= 3);
    },
  },
  fleur: {
    nom: 'Fleur', ico: 'soleil',
    params: [
      { k: 'petales', nom: 'Pétales', min: 3, max: 12, def: 6 },
      { k: 'largeur', nom: 'Largeur', min: 20, max: 100, pas: 5, def: 70, unite: ' %' },
      { k: 'coeur', nom: 'Cœur', min: 0, max: 1, def: 1, choix: ['Non', 'Oui'] },
    ],
    f(p) {
      const cx = 500, cy = 350, R = 330, rc = p.coeur ? 78 : 26, res = [];
      if (p.coeur) res.push([polyEllipse(cx, cy, rc - 12, rc - 12, 40)]);
      const a = (R - rc) / 2, maxB = Math.max(12, Math.sin(Math.PI / p.petales) * (rc + a) - 8);
      const b = Math.min(a, maxB) * p.largeur / 100;
      for (let i = 0; i < p.petales; i++) {
        const t = -Math.PI / 2 + (i / p.petales) * Math.PI * 2, d = rc + a;
        res.push([polyEllipse(cx + d * Math.cos(t), cy + d * Math.sin(t), a - 4, Math.max(10, b), 44, t)]);
      }
      return res;
    },
  },
  bandes: {
    nom: 'Bandes', ico: 'vague',
    params: [
      { k: 'nombre', nom: 'Bandes', min: 2, max: 12, def: 5 },
      { k: 'sens', nom: 'Sens', min: 0, max: 1, def: 0, choix: ['Debout', 'Couchées'] },
      { k: 'vagues', nom: 'Vagues', min: 0, max: 60, pas: 5, def: 30 },
      { k: 'ecart', nom: 'Écart', min: 0, max: 30, pas: 2, def: 10 },
    ],
    f(p) {
      const debout = !p.sens, L = debout ? AIRE_JEU.w : AIRE_JEU.h, Lo = debout ? AIRE_JEU.h : AIRE_JEU.w;
      const o0 = debout ? AIRE_JEU.x : AIRE_JEU.y, t0 = debout ? AIRE_JEU.y : AIRE_JEU.x, N = 30, res = [];
      const bord = (k, t) => o0 + k * L / p.nombre + (k > 0 && k < p.nombre ? p.vagues * Math.sin((t - t0) / Lo * Math.PI * 2 + k * 1.7) : 0);
      for (let k = 0; k < p.nombre; k++) {
        const pts = [], e1 = k > 0 ? p.ecart / 2 : 0, e2 = k < p.nombre - 1 ? p.ecart / 2 : 0;
        for (let i = 0; i <= N; i++) { const t = t0 + Lo * i / N; pts.push([bord(k, t) + e1, t]); }
        for (let i = N; i >= 0; i--) { const t = t0 + Lo * i / N; pts.push([bord(k + 1, t) - e2, t]); }
        res.push([debout ? pts : pts.map((q) => [q[1], q[0]])]);
      }
      return res;
    },
  },
};
function paramsDefaut(cle) {
  const o = {};
  for (const p of GENERATEURS[cle].params) o[p.k] = p.def;
  return o;
}
function generer(cle, p) { return zonesDepuisPolys(GENERATEURS[cle].f(p)); }
function parametresSurprise(r) {
  const cle = choisir(r, Object.keys(GENERATEURS));
  const p = {};
  for (const q of GENERATEURS[cle].params) {
    const pasq = q.pas || 1, nb = Math.floor((q.max - q.min) / pasq);
    p[q.k] = q.min + pasq * entre(r, 0, nb);
  }
  /* garder un nombre de zones raisonnable */
  if (cle === 'grille') { p.cols = entre(r, 2, 5); p.rangs = entre(r, 1, 4); }
  if (cle === 'hexa') { p.cols = entre(r, 2, 5); p.rangs = entre(r, 1, 3); }
  if (cle === 'triangles') { p.cols = entre(r, 3, 7); p.rangs = entre(r, 1, 3); }
  if (cle === 'cercle') { p.parts = entre(r, 3, 8); p.anneaux = entre(r, 1, 2); p.trou = 5 * entre(r, 2, 8); }
  if (cle === 'mosaique') p.nombre = entre(r, 4, 12);
  if (cle === 'bandes') p.nombre = entre(r, 3, 7);
  if (cle === 'fleur') p.petales = entre(r, 4, 9);
  p.ecart = Math.max(p.ecart || 0, 8);
  return { cle, p };
}

/* ---------- cartes intégrées (toujours là, recréées à chaque lancement) ---------- */
function carteIntegree(id, nom, cle, p, fond = FONDS[0], instrument = 'doux') {
  return { id, nom, fond, instrument, integre: true, zones: generer(cle, Object.assign(paramsDefaut(cle), p)) };
}
const CARTES_INTEGREES = [
  carteIntegree('b-classique', 'Classique', 'cercle', { parts: 4, trou: 30, ecart: 16 }),
  carteIntegree('b-grille3', 'Grille 3 × 3', 'grille', { cols: 3, rangs: 3 }, FONDS[1]),
  carteIntegree('b-cercle8', 'Roue de 8', 'cercle', { parts: 8, trou: 25, ecart: 10 }, FONDS[2], 'cloche'),
  carteIntegree('b-ruche', 'Ruche', 'hexa', { cols: 4, rangs: 3 }, FONDS[4], 'orgue'),
  carteIntegree('b-mosaique', 'Vitrail', 'mosaique', { nombre: 9, graine: 12 }, FONDS[6]),
  carteIntegree('b-cible', 'Cible', 'cercle', { parts: 6, anneaux: 2, trou: 15, ecart: 10 }, FONDS[3], 'pince'),
  carteIntegree('b-fleur', 'Fleur', 'fleur', { petales: 6 }, FONDS[7], 'cloche'),
  carteIntegree('b-grille4', 'Grande grille', 'grille', { cols: 4, rangs: 4, arrondi: 10 }, FONDS[1]),
  carteIntegree('b-bandes', 'Vagues', 'bandes', { nombre: 5 }, FONDS[1], 'pince'),
  carteIntegree('b-tri', 'Prismes', 'triangles', { cols: 7, rangs: 2 }, FONDS[5], 'orgue'),
];

function toutesCartes() { return CARTES_INTEGREES.concat(D.cartes); }
function trouverCarte(id) { return toutesCartes().find((c) => c.id === id) || null; }

/* ---------- géométrie d'une zone (mise en cache) ---------- */
const cacheGeo = new Map();
const clePoint = (q) => q[0].toFixed(1) + ',' + q[1].toFixed(1);
function geoZone(z) {
  const cle = JSON.stringify(z.parts);
  let g = cacheGeo.get(cle);
  if (g) return g;
  const comptes = new Map(), aretes = [];
  for (const p of z.parts) for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], ka = clePoint(a), kb = clePoint(b);
    if (ka === kb) continue;
    const k = ka < kb ? ka + '|' + kb : kb + '|' + ka;
    comptes.set(k, (comptes.get(k) || 0) + 1);
    aretes.push([a, b, k]);
  }
  const bord = aretes.filter((e) => comptes.get(e[2]) === 1);
  const f = (v) => v.toFixed(1);
  const dFond = z.parts.map((p) => 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z').join('');
  const dBord = bord.map(([a, b]) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`).join('');
  const bb = boite(z.parts);
  const dedans = (x, y) => z.parts.some((p) => dansPoly(x, y, p));
  const marge = (x, y) => {
    if (!dedans(x, y)) return -1;
    let m = Infinity;
    for (const [a, b] of bord) { const d = distSeg(x, y, a[0], a[1], b[0], b[1]); if (d < m) m = d; }
    return m;
  };
  let meilleur = { x: (bb.x0 + bb.x1) / 2, y: (bb.y0 + bb.y1) / 2, r: -1 };
  let N = 18, sx = (bb.x1 - bb.x0) / N, sy = (bb.y1 - bb.y0) / N;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const x = bb.x0 + i * sx, y = bb.y0 + j * sy, m = marge(x, y);
    if (m > meilleur.r) meilleur = { x, y, r: m };
  }
  for (let passe = 0; passe < 3 && meilleur.r > 0; passe++) {
    const cx = meilleur.x, cy = meilleur.y;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const x = cx + i * sx / 4, y = cy + j * sy / 4, m = marge(x, y);
      if (m > meilleur.r) meilleur = { x, y, r: m };
    }
    sx /= 3; sy /= 3;
  }
  if (meilleur.r <= 0) {
    let grand = z.parts[0];
    for (const p of z.parts) if (Math.abs(aire(p)) > Math.abs(aire(grand))) grand = p;
    const c = grand ? centre(grand) : [0, 0];
    meilleur = { x: c[0], y: c[1], r: 3 };
  }
  let surface = 0;
  for (const p of z.parts) surface += Math.abs(aire(p));
  g = { dFond, dBord, pole: meilleur, bb, surface, bord };
  if (cacheGeo.size > 4000) cacheGeo.clear();
  cacheGeo.set(cle, g);
  return g;
}

/* couleurs d'une zone selon son état */
function teintes(couleur, fond) {
  return {
    repos: melange(couleur, fond, 0.45),
    allume: melange(couleur, '#ffffff', 0.32),
    inactif: melange(melange(couleur, '#808080', 0.6), fond, 0.78),
    sombre: melange(couleur, fond, 0.7),
  };
}

/* ---------- dessin SVG d'une carte ----------
   options : symboles (bool), touches (bool), apercu (bool), actives (Set|null) */
function dessinerCarte(svg, carte, o = {}) {
  svg.setAttribute('viewBox', `0 0 ${CARTE_L} ${CARTE_H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.textContent = '';
  svg.append(s('rect', { class: 'fond-carte', x: 0, y: 0, width: CARTE_L, height: CARTE_H, rx: 26, fill: carte.fond }));
  const groupe = s('g', { class: 'plateau-g' });
  svg.append(groupe);
  const zones = {};
  const epBord = 7;
  carte.zones.forEach((z, i) => {
    const g = geoZone(z);
    const t = teintes(z.couleur, carte.fond);
    const actif = !o.actives || o.actives.has(z.id);
    const zg = s('g', { class: 'zone' + (actif ? '' : ' inactive'), 'data-id': z.id });
    const fond = s('path', { class: 'z-fond', d: g.dFond, fill: actif ? t.repos : t.inactif });
    const bord = s('path', { class: 'z-bord', d: g.dBord, stroke: carte.fond, 'stroke-width': epBord, fill: 'none', 'stroke-linecap': 'round' });
    zg.append(fond, bord);
    let sym = null;
    if (o.symboles !== false && g.pole.r >= 10) {
      const demi = Math.min(g.pole.r * 0.62, 46), k = demi / 10;
      sym = s('g', { class: 'z-sym', transform: `translate(${(g.pole.x - 12 * k).toFixed(1)} ${(g.pole.y - 12 * k).toFixed(1)}) scale(${k.toFixed(3)})`, 'stroke-width': (2.2 / Math.max(1, k / 2.2)).toFixed(2), html: SYMBOLES[z.symbole]?.[1] || '' });
      zg.append(sym);
    }
    if (o.touches && i < TOUCHES.length && g.pole.r >= 16) {
      const y = sym ? g.pole.y + Math.min(g.pole.r * 0.62, 46) + 6 : g.pole.y;
      if (y + 18 < g.bb.y1 + 2 || !sym) zg.append(s('text', { class: 'z-touche', x: g.pole.x, y: sym ? y + 18 : g.pole.y + 9, 'text-anchor': 'middle' }, TOUCHES[i].toUpperCase()));
    }
    groupe.append(zg);
    zones[z.id] = { z, zg, fond, bord, sym, t, actif };
  });
  return { svg, groupe, zones, carte };
}
function etatZone(ref, id, etat) {
  const r = ref.zones[id];
  if (!r) return;
  r.zg.classList.toggle('allumee', etat === 'allume');
  r.zg.classList.toggle('indice', etat === 'indice');
  r.zg.classList.toggle('erreur', etat === 'erreur');
  r.fond.setAttribute('fill', etat === 'allume' || etat === 'erreur' ? r.t.allume : r.actif ? r.t.repos : r.t.inactif);
}
/* habille une zone avec l'apparence (couleur, symbole) d'une autre — pour le brouillage */
function habillerZone(ref, id, peau) {
  const r = ref.zones[id];
  if (!r) return;
  r.t = teintes(peau.couleur, ref.carte.fond);
  r.fond.setAttribute('fill', r.actif ? r.t.repos : r.t.inactif);
  if (r.sym) r.sym.innerHTML = SYMBOLES[peau.symbole]?.[1] || '';
}
function apercu(carte, o = {}) {
  const svg = s('svg', { class: 'apercu' });
  dessinerCarte(svg, carte, Object.assign({ apercu: true }, o));
  return svg;
}
/* zone sous un point (la plus haute), avec l'indice de la part touchée */
function zoneSous(carte, x, y) {
  for (let i = carte.zones.length - 1; i >= 0; i--) {
    const z = carte.zones[i];
    for (let k = z.parts.length - 1; k >= 0; k--) if (dansPoly(x, y, z.parts[k])) return { z, k };
  }
  return null;
}
function recolorerAuto(carte) { carte.zones.forEach((z, i) => { z.couleur = couleurAuto(i, carte.zones.length); }); }
function notesAuto(carte) { const n = notesEnGamme(carte.zones.length); carte.zones.forEach((z, i) => { z.note = n[i]; }); }
function symbolesAuto(carte) { carte.zones.forEach((z, i) => { z.symbole = ORDRE_SYMBOLES[i % ORDRE_SYMBOLES.length]; }); }
function nomZone(carte, z) {
  return z.nom || (SYMBOLES[z.symbole]?.[0] || 'Zone') + ' ' + (carte.zones.indexOf(z) + 1);
}
