'use strict';
/* Lueurs — cartes : modèles (générateurs), géométrie des zones, dessin SVG.
   Une carte = { id, nom, fond, zones:[{ id, nom, parts:[polygone…], couleur, symbole, texte, note, son }] } (son = instrument de la zone).
   Marque d'une zone : son texte s'il y en a un, sinon son symbole, sinon rien (symbole = '' : aucun).
   Tout est en polygones : la zone cliquable est exactement la forme dessinée. */

const CARTE_L = 1000, CARTE_H = 700;
const AIRE_JEU = { x: 30, y: 30, w: 940, h: 640 };
const PALETTE = ['#3ddc84', '#ff5a5f', '#ffd23f', '#4f8bff', '#b06bff', '#ff9f43', '#35d0e0', '#ff6bc1',
  '#a3e048', '#e8e3d6', '#8a7dff', '#ff8a6b', '#2fbf9b', '#ffb3c7', '#c98a5a', '#9aa4b8'];
const FONDS = ['#10121f', '#0b1a24', '#1a1020', '#141a10', '#1d1712', '#0a0a0a', '#1b1f2e', '#24112a'];
const INSTRUMENTS = { doux: 'Doux', cloche: 'Cloche', orgue: 'Orgue', pince: 'Pincé', marimba: 'Marimba', flute: 'Flûte', synthe: 'Synthé', goutte: 'Goutte', bois: 'Bois', aucun: 'Aucun son' };
const sansSon = (z) => sonZone(z) === 'aucun';
const sonZone = (z) => (z.son && INSTRUMENTS[z.son] ? z.son : 'doux');
const MAX_ZONES = 48;

function couleurAuto(i, n) {
  if (n <= PALETTE.length) return PALETTE[i % PALETTE.length];
  return hsl((i * 137.508) % 360, 72, 60);
}
function nouvelleZone(parts, i, n) {
  return { id: 'z' + Math.random().toString(36).slice(2, 8), nom: '', parts: parts.map(nettoyerPoly), couleur: couleurAuto(i, n), symbole: '', texte: '', note: 60, son: 'doux' };
}
function zonesDepuisPolys(listes) {
  const n = listes.length, notes = notesEnGamme(n);
  return listes.map((parts, i) => { const z = nouvelleZone(parts, i, n); z.note = notes[i]; return z; });
}
function nouvelleCarte(nom = 'Nouvelle carte') {
  return { id: uid('k'), nom, fond: FONDS[0], zones: [] };
}

/* ---------- formes de cases : chaque case dessinée est directement une zone ---------- */
const COLS = { k: 'cols', nom: 'Colonnes', min: 1, max: 12, def: 3 };
const RANGS = { k: 'rangs', nom: 'Rangées', min: 1, max: 8, def: 3 };
const ECART = { k: 'ecart', nom: 'Écart', min: 0, max: 40, pas: 2, def: 14 };
function caseCarree(p, f) {
  /* place des cases carrées de côté c, centrées dans l'aire de jeu */
  const c = Math.min(AIRE_JEU.w / p.cols, AIRE_JEU.h / p.rangs);
  const x0 = 500 - c * p.cols / 2, y0 = 350 - c * p.rangs / 2, res = [];
  for (let j = 0; j < p.rangs; j++) for (let i = 0; i < p.cols; i++) res.push([f(x0 + i * c, y0 + j * c, c)]);
  return res;
}
const GENERATEURS = {
  carres: {
    nom: 'Carrés', ico: 'carre', params: [COLS, RANGS, ECART],
    f: (p) => caseCarree(p, (x, y, c) => polyArrondi(x + p.ecart / 2, y + p.ecart / 2, c - p.ecart, c - p.ecart, Math.min(14, c * 0.08))),
  },
  ronds: {
    nom: 'Ronds', ico: 'rond', params: [COLS, RANGS, ECART],
    f: (p) => caseCarree(p, (x, y, c) => polyEllipse(x + c / 2, y + c / 2, Math.max(6, (c - p.ecart) / 2), Math.max(6, (c - p.ecart) / 2), 48)),
  },
  hexa: {
    nom: 'Hexagones', ico: 'hexagone', params: [Object.assign({}, COLS, { max: 10, def: 4 }), RANGS, Object.assign({}, ECART, { max: 30, def: 10 })],
    f(p) {
      const s3 = Math.sqrt(3), dec = p.rangs > 1 ? 0.5 : 0;
      const R = Math.min(AIRE_JEU.w / (s3 * (p.cols + dec)), AIRE_JEU.h / (1.5 * p.rangs + 0.5));
      const W = s3 * R * (p.cols + dec), H = R * (1.5 * p.rangs + 0.5);
      const x0 = 500 - W / 2 + s3 * R / 2, y0 = 350 - H / 2 + R, res = [];
      for (let j = 0; j < p.rangs; j++) for (let i = 0; i < p.cols; i++)
        res.push([retrait(polyRegulier(x0 + i * s3 * R + (j % 2) * s3 * R / 2, y0 + j * 1.5 * R, R, 6, -Math.PI / 2), p.ecart / 2)]);
      return res;
    },
  },
  triangles: {
    nom: 'Triangles', ico: 'triangle', params: [Object.assign({}, COLS, { min: 2, max: 14, def: 5 }), Object.assign({}, RANGS, { max: 6, def: 2 }), Object.assign({}, ECART, { max: 30, def: 10 })],
    f(p) {
      const k = Math.sqrt(3) / 2;
      const c = Math.min(AIRE_JEU.w * 2 / (p.cols + 1), AIRE_JEU.h / (p.rangs * k)), th = c * k;
      const x0 = 500 - c * (p.cols + 1) / 4, y0 = 350 - th * p.rangs / 2, res = [];
      for (let j = 0; j < p.rangs; j++) for (let i = 0; i < p.cols; i++) {
        const x = x0 + i * c / 2, y = y0 + j * th, haut = (i + j) % 2 === 0;
        res.push([retrait(haut ? [[x, y + th], [x + c / 2, y], [x + c, y + th]] : [[x, y], [x + c, y], [x + c / 2, y + th]], p.ecart / 2)]);
      }
      return res;
    },
  },
  losanges: {
    nom: 'Losanges', ico: 'losange', params: [Object.assign({}, COLS, { max: 10, def: 4 }), Object.assign({}, RANGS, { def: 3 }), Object.assign({}, ECART, { max: 30, def: 10 })],
    f(p) {
      const dec = p.rangs > 1 ? 0.5 : 0;
      const w = Math.min(AIRE_JEU.w / (p.cols + dec), AIRE_JEU.h * 2 / (p.rangs + 1)), hh = w;
      const W = w * (p.cols + dec), H = hh * (p.rangs + 1) / 2;
      const x0 = 500 - W / 2 + w / 2, y0 = 350 - H / 2 + hh / 2, res = [];
      for (let j = 0; j < p.rangs; j++) for (let i = 0; i < p.cols; i++) {
        const cx = x0 + i * w + (j % 2) * w / 2, cy = y0 + j * hh / 2;
        res.push([retrait([[cx, cy - hh / 2], [cx + w / 2, cy], [cx, cy + hh / 2], [cx - w / 2, cy]], p.ecart / 2)]);
      }
      return res;
    },
  },
  cercle: {
    nom: 'Parts de cercle', ico: 'cible',
    params: [{ k: 'parts', nom: 'Parts', min: 2, max: 24, def: 4 }, { k: 'anneaux', nom: 'Anneaux', min: 1, max: 4, def: 1 }, Object.assign({}, ECART, { def: 14 })],
    f(p) {
      const cx = 500, cy = 350, R = 325, r0 = R * 0.25, ep = (R - r0) / p.anneaux, res = [];
      for (let a = 0; a < p.anneaux; a++) {
        const ri = r0 + a * ep + p.ecart / 2, ro = r0 + (a + 1) * ep - (a < p.anneaux - 1 ? p.ecart / 2 : 0);
        const n = p.parts, dec = -Math.PI / 2 - (n % 2 ? Math.PI / n : 0) + (a % 2 ? Math.PI / n : 0);
        for (let i = 0; i < n; i++) {
          const g = p.ecart / Math.max(30, (ri + ro) / 2) / 2;
          res.push([polySecteur(cx, cy, ri, ro, dec + (i / n) * Math.PI * 2 + g, dec + ((i + 1) / n) * Math.PI * 2 - g)]);
        }
      }
      return res;
    },
  },
  bandes: {
    nom: 'Bandes', ico: 'vague',
    params: [{ k: 'nombre', nom: 'Bandes', min: 2, max: 12, def: 5 }, { k: 'sens', nom: 'Sens', min: 0, max: 1, def: 0, choix: ['Debout', 'Couchées'] }, Object.assign({}, ECART, { max: 30, def: 10 })],
    f(p) {
      const res = [], e = p.ecart / 2;
      for (let k = 0; k < p.nombre; k++) {
        if (!p.sens) { const w = AIRE_JEU.w / p.nombre; res.push([polyArrondi(AIRE_JEU.x + k * w + e, AIRE_JEU.y, w - 2 * e, AIRE_JEU.h, 10)]); }
        else { const hh = AIRE_JEU.h / p.nombre; res.push([polyArrondi(AIRE_JEU.x, AIRE_JEU.y + k * hh + e, AIRE_JEU.w, hh - 2 * e, 10)]); }
      }
      return res;
    },
  },
  petales: {
    nom: 'Pétales', ico: 'soleil',
    params: [{ k: 'petales', nom: 'Pétales', min: 3, max: 12, def: 6 }, { k: 'largeur', nom: 'Largeur', min: 20, max: 100, pas: 5, def: 70, unite: ' %' }, { k: 'coeur', nom: 'Cœur', min: 0, max: 1, def: 1, choix: ['Non', 'Oui'] }],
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
  mosaique: {
    nom: 'Mosaïque', ico: 'polygone',
    params: [{ k: 'nombre', nom: 'Zones', min: 3, max: 30, def: 8 }, { k: 'graine', nom: 'Tirage', min: 1, max: 999, def: 7 }, Object.assign({}, ECART, { max: 30, def: 10 })],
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
};
function paramsDefaut(cle) {
  const o = {};
  for (const p of GENERATEURS[cle].params) o[p.k] = p.def;
  return o;
}
function generer(cle, p) { return zonesDepuisPolys(GENERATEURS[cle].f(p)); }

/* décor du menu (pas une carte jouable) */
const DECOR_MENU = { id: 'decor', nom: '', fond: FONDS[0], zones: generer('cercle', { parts: 4, anneaux: 1, ecart: 16 }) };
function trouverCarte(id) { return D.cartes.find((c) => c.id === id) || null; }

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
  /* une zone d'un seul morceau a des coins adoucis ; le chemin dessiné est aussi la zone cliquable */
  const dFond = z.parts.length === 1 ? cheminAdouci(z.parts[0]) : z.parts.map((p) => 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z').join('');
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

/* ---------- marque d'une zone : texte écrit au clavier, symbole, ou rien ---------- */
const TEXTE_MAX = 12;
function dessinerMarque(z, g) {
  const r = g.pole.r;
  if (r < 10) return null;
  const texte = (z.texte || '').trim();
  if (texte) {
    /* taille : le texte tient dans le plus grand cercle de la zone */
    const n = [...texte].length;
    const fs = Math.max(14, Math.min(r * 0.78, 3.1 * r / Math.max(1, n), 76));
    return s('text', { class: 'z-txt', x: g.pole.x.toFixed(1), y: (g.pole.y + fs * 0.04).toFixed(1), 'font-size': fs.toFixed(1), 'text-anchor': 'middle', 'dominant-baseline': 'central' }, texte);
  }
  if (!z.symbole || !SYMBOLES[z.symbole]) return null;
  const demi = Math.min(r * 0.62, 46), k = demi / 10;
  return s('g', { class: 'z-sym', transform: `translate(${(g.pole.x - 12 * k).toFixed(1)} ${(g.pole.y - 12 * k).toFixed(1)}) scale(${k.toFixed(3)})`, 'stroke-width': (2.2 / Math.max(1, k / 2.2)).toFixed(2), html: SYMBOLES[z.symbole][1] });
}
/* petite pastille (listes, éditeur) : même marque que sur le plateau */
function marquePuce(z) {
  const texte = (z.texte || '').trim();
  if (texte) return h('span', { class: 'puce-txt' }, texte);
  return z.symbole && SYMBOLES[z.symbole] ? symboleSvg(z.symbole) : null;
}
/* contour d'un polygone avec des coins arrondis (rayon limité par la longueur des côtés) */
function cheminAdouci(p, rayon = 13) {
  const n = p.length, f = (v) => v.toFixed(1);
  if (n < 3) return '';
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r = Math.min(rayon, l1 * 0.35, l2 * 0.35);
    if (r < 0.6 || !l1 || !l2) { pts.push([b, b, b]); continue; }
    pts.push([[b[0] + (a[0] - b[0]) * r / l1, b[1] + (a[1] - b[1]) * r / l1], b, [b[0] + (c[0] - b[0]) * r / l2, b[1] + (c[1] - b[1]) * r / l2]]);
  }
  let d = 'M' + f(pts[0][2][0]) + ' ' + f(pts[0][2][1]);
  for (let i = 1; i <= n; i++) {
    const [e, b, s2] = pts[i % n];
    d += 'L' + f(e[0]) + ' ' + f(e[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(s2[0]) + ' ' + f(s2[1]);
  }
  return d + 'Z';
}
let compteLustre = 0;

/* couleurs d'une zone selon son état */
/* l'allumage doit sauter aux yeux quelle que soit la couleur : la zone au repos reste sombre (luminance ≤ 0,14)
   et la zone allumée devient claire (luminance ≥ 0,55), le texte ou symbole passant alors en foncé */
function luminance(hex) {
  const c = rgb(hex).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function versLuminance(c, vers, cible) {
  let a = 0, b = 1;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2, l = luminance(melange(c, vers, m)); if ((l > cible) === (luminance(vers) > cible)) b = m; else a = m; }
  return melange(c, vers, b);
}
function teintes(couleur, fond) {
  let repos = melange(couleur, fond, 0.45);
  if (luminance(repos) > 0.14) repos = versLuminance(repos, fond, 0.14);
  let allume = melange(couleur, '#ffffff', 0.32);
  if (luminance(allume) < 0.55) allume = versLuminance(allume, '#ffffff', 0.55);
  return {
    repos,
    allume,
    inactif: melange(melange(couleur, '#808080', 0.6), fond, 0.78),
    sombre: melange(couleur, fond, 0.7),
    lueur: melange(couleur, '#ffffff', 0.15),
  };
}

/* ---------- dessin SVG d'une carte ----------
   options : symboles (bool), apercu (bool), actives (Set|null) */
function dessinerCarte(svg, carte, o = {}) {
  /* plateau tournant : cadre rond qui contient toutes les zones quelle que soit la rotation */
  let centre = [CARTE_L / 2, CARTE_H / 2], rayon = 0;
  if (o.tournant && carte.zones.length) {
    const b = boite(carte.zones.flatMap((z) => z.parts));
    centre = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
    for (const z of carte.zones) for (const p of z.parts) for (const q of p) rayon = Math.max(rayon, Math.hypot(q[0] - centre[0], q[1] - centre[1]));
    rayon += 24;
    svg.setAttribute('viewBox', `${(centre[0] - rayon).toFixed(1)} ${(centre[1] - rayon).toFixed(1)} ${(2 * rayon).toFixed(1)} ${(2 * rayon).toFixed(1)}`);
  } else svg.setAttribute('viewBox', `0 0 ${CARTE_L} ${CARTE_H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.textContent = '';
  /* reflet doux en haut de chaque zone (un dégradé par dessin : un id unique évite les conflits entre écrans) */
  const idLustre = 'lustre' + (++compteLustre);
  svg.append(s('defs', { html: `<linearGradient id="${idLustre}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>` }));
  svg.append(rayon ? s('circle', { class: 'fond-carte', cx: centre[0], cy: centre[1], r: rayon - 2, fill: carte.fond })
    : s('rect', { class: 'fond-carte', x: 0, y: 0, width: CARTE_L, height: CARTE_H, rx: 26, fill: carte.fond }));
  const groupe = s('g', { class: 'plateau-g' });
  svg.append(groupe);
  const zones = {};
  const epBord = 7;
  carte.zones.forEach((z, i) => {
    const g = geoZone(z);
    const t = teintes(z.couleur, carte.fond);
    const actif = !o.actives || o.actives.has(z.id);
    const zg = s('g', { class: 'zone' + (actif ? '' : ' inactive'), 'data-id': z.id, style: `--lueur:${t.lueur}` });
    const fond = s('path', { class: 'z-fond', d: g.dFond, fill: actif ? t.repos : t.inactif });
    const lustre = s('path', { class: 'z-lustre', d: g.dFond, fill: `url(#${idLustre})` });
    const bord = s('path', { class: 'z-bord', d: g.dBord, stroke: carte.fond, 'stroke-width': epBord, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    zg.append(fond, lustre, bord);
    const marque = o.symboles !== false ? dessinerMarque(z, g) : null;
    if (marque) zg.append(marque);
    groupe.append(zg);
    zones[z.id] = { z, zg, fond, bord, sym: marque, t, actif, g, montrer: o.symboles !== false };
  });
  return { svg, groupe, zones, carte, centre };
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
  r.zg.style.setProperty('--lueur', r.t.lueur);
  if (r.sym) r.sym.remove();
  r.sym = r.montrer ? dessinerMarque(peau, r.g) : null;
  if (r.sym) r.zg.append(r.sym);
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
function symbolesAuto(carte) { carte.zones.forEach((z, i) => { z.symbole = ORDRE_SYMBOLES[i % ORDRE_SYMBOLES.length]; z.texte = ''; }); }
/* marques de toutes les zones d'un coup : aucune, symboles, numéros ou lettres */
function marquesAuto(carte, sorte) {
  if (sorte === 'symboles') { symbolesAuto(carte); return; }
  carte.zones.forEach((z, i) => {
    z.symbole = '';
    z.texte = sorte === 'numeros' ? String(i + 1) : sorte === 'lettres' ? lettreRang(i) : '';
  });
}
const lettreRang = (i) => (i < 26 ? '' : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26));
function nomZone(carte, z) {
  return z.nom || (z.texte ? '« ' + z.texte + ' »' : (SYMBOLES[z.symbole]?.[0] || 'Zone') + ' ' + (carte.zones.indexOf(z) + 1));
}
