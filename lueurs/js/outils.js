'use strict';
/* Lueurs — outils communs : éléments, hasard, géométrie, couleurs, notes, symboles, sauvegarde, fenêtres */

const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';

function h(tag, props, ...enfants) {
  const e = document.createElement(tag);
  poserAttributs(e, props);
  ajouterEnfants(e, enfants);
  return e;
}
function s(tag, props, ...enfants) {
  const e = document.createElementNS(NS, tag);
  poserAttributs(e, props);
  ajouterEnfants(e, enfants);
  return e;
}
function poserAttributs(e, props) {
  if (!props) return;
  for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.setAttribute('class', v);
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
}
function ajouterEnfants(e, enfants) {
  for (const c of enfants.flat(3)) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
}

/* ---------- hasard à graine ---------- */
function alea(graine) {
  let a = graine >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hacher(txt) {
  let x = 2166136261;
  for (let i = 0; i < txt.length; i++) x = Math.imul(x ^ txt.charCodeAt(i), 16777619);
  return x >>> 0;
}
const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const choisir = (r, t) => t[Math.floor(r() * t.length)];
const borner = (v, a, b) => Math.max(a, Math.min(b, v));
function melanger(t, r = Math.random) {
  for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t;
}
function uid(p = 'u') { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
const copie = (o) => JSON.parse(JSON.stringify(o));

/* ---------- géométrie (polygones = listes de [x, y]) ---------- */
function aire(p) {
  let a = 0;
  for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; }
  return a / 2;
}
function centre(p) {
  const A = aire(p);
  if (Math.abs(A) < 1e-6) {
    let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; }
    return [x / p.length, y / p.length];
  }
  let cx = 0, cy = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], r = p[(i + 1) % p.length], f = q[0] * r[1] - r[0] * q[1];
    cx += (q[0] + r[0]) * f; cy += (q[1] + r[1]) * f;
  }
  return [cx / (6 * A), cy / (6 * A)];
}
function dansPoly(x, y, p) {
  let dedans = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
  t = borner(t, 0, 1);
  const x = ax + t * dx - px, y = ay + t * dy - py;
  return Math.sqrt(x * x + y * y);
}
function boite(polys) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of polys) for (const q of p) {
    if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
    if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
  }
  return { x0, y0, x1, y1 };
}
/* garde la partie du polygone où a*x + b*y <= c */
function couper(p, a, b, c) {
  const res = [];
  for (let i = 0; i < p.length; i++) {
    const P = p[i], Q = p[(i + 1) % p.length];
    const dp = a * P[0] + b * P[1] - c, dq = a * Q[0] + b * Q[1] - c;
    if (dp <= 0) res.push(P);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) {
      const t = dp / (dp - dq);
      res.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]);
    }
  }
  return res;
}
/* rétrécit un polygone convexe de d sur tous ses bords */
function retrait(p, d) {
  if (d <= 0) return p;
  const c = centre(p);
  let r = p.slice();
  for (let i = 0; i < p.length && r.length >= 3; i++) {
    const A = p[i], B = p[(i + 1) % p.length];
    let nx = B[1] - A[1], ny = A[0] - B[0];
    const l = Math.hypot(nx, ny); if (l < 1e-9) continue;
    nx /= l; ny /= l;
    if (nx * (c[0] - A[0]) + ny * (c[1] - A[1]) < 0) { nx = -nx; ny = -ny; }
    /* garder n·(x - A) >= d  <=>  -n·x <= -n·A - d */
    r = couper(r, -nx, -ny, -(nx * A[0] + ny * A[1]) - d);
  }
  return r.length >= 3 ? r : [];
}
const polyRect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function polyArrondi(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (r < 1) return polyRect(x, y, w, h);
  const pts = [], n = 6;
  const coins = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  for (const [cx, cy, a0] of coins)
    for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI / 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
}
function polyEllipse(cx, cy, rx, ry, n = 48, rot = 0) {
  const pts = [], c = Math.cos(rot), sn = Math.sin(rot);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * c - y * sn, cy + x * sn + y * c]);
  }
  return pts;
}
function polyRegulier(cx, cy, r, n, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = rot + (i / n) * Math.PI * 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
}
/* secteur d'anneau entre les rayons r0 et r1, des angles a0 à a1 ; sans trou : pointe décalée de « ecart » */
function polySecteur(cx, cy, r0, r1, a0, a1, ecart = 0) {
  const pts = [], pas = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r1 / 14));
  for (let i = 0; i <= pas; i++) { const a = a0 + (a1 - a0) * i / pas; pts.push([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]); }
  if (r0 > 1) {
    const pas2 = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r0 / 14));
    for (let i = pas2; i >= 0; i--) { const a = a0 + (a1 - a0) * i / pas2; pts.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)]); }
  } else {
    const m = (a0 + a1) / 2, demi = Math.abs(a1 - a0) / 2;
    const d = ecart > 0 && demi < Math.PI / 2 ? Math.min(r1 / 3, ecart / 2 / Math.sin(demi)) : 0;
    pts.push([cx + d * Math.cos(m), cy + d * Math.sin(m)]);
  }
  return pts;
}
/* simplification Ramer–Douglas–Peucker */
function simplifier(pts, eps) {
  if (pts.length < 3) return pts;
  let dmax = 0, idx = 0;
  const a = pts[0], b = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const d = distSeg(pts[i][0], pts[i][1], a[0], a[1], b[0], b[1]);
    if (d > dmax) { dmax = d; idx = i; }
  }
  if (dmax > eps) {
    const g = simplifier(pts.slice(0, idx + 1), eps), dr = simplifier(pts.slice(idx), eps);
    return g.slice(0, -1).concat(dr);
  }
  return [a, b];
}
const arrondi1 = (v) => Math.round(v * 10) / 10;
const nettoyerPoly = (p) => p.map((q) => [arrondi1(q[0]), arrondi1(q[1])]);

/* ---------- couleurs ---------- */
function rgb(hex) {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function hexa(r, g, b) {
  return '#' + [r, g, b].map((v) => borner(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
}
function melange(c1, c2, t) {
  const a = rgb(c1), b = rgb(c2);
  return hexa(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
}
function hsl(hh, ss, ll) {
  ss /= 100; ll /= 100;
  const k = (n) => (n + hh / 30) % 12, a = ss * Math.min(ll, 1 - ll);
  const f = (n) => ll - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return hexa(f(0) * 255, f(8) * 255, f(4) * 255);
}

/* ---------- notes ---------- */
const NOMS_NOTES = ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const nomNote = (m) => NOMS_NOTES[((m % 12) + 12) % 12] + ' ' + (Math.floor(m / 12) - 1);
const freqNote = (m) => 440 * Math.pow(2, (m - 69) / 12);
const GAMME = [0, 2, 4, 7, 9];
const noteGamme = (k) => 48 + 12 * Math.floor(k / 5) + GAMME[k % 5];
function notesEnGamme(n) {
  const k0 = Math.max(0, 7 - Math.floor(n / 2));
  const res = [];
  for (let i = 0; i < n; i++) res.push(noteGamme(k0 + (i % 25)));
  return res;
}

/* ---------- symboles (dessinés dans une boîte de 24 × 24) ---------- */
const SYMBOLES = {
  rond: ['Rond', '<circle cx="12" cy="12" r="7.5"/>'],
  carre: ['Carré', '<rect x="5" y="5" width="14" height="14" rx="1.5"/>'],
  triangle: ['Triangle', '<path d="M12 4 20.5 19h-17z"/>'],
  losange: ['Losange', '<path d="M12 3l8 9-8 9-8-9z"/>'],
  etoile: ['Étoile', '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>'],
  coeur: ['Cœur', '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'],
  lune: ['Lune', '<path d="M15.5 4.5a8 8 0 1 0 4 13 6.5 6.5 0 0 1-4-13z"/>'],
  soleil: ['Soleil', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'],
  goutte: ['Goutte', '<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>'],
  eclair: ['Éclair', '<path d="M13.5 2.5 5.5 13.5h6l-1 8 8-11h-6z"/>'],
  feuille: ['Feuille', '<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l7-7"/>'],
  note: ['Note', '<path d="M9 18.5V5.5l10-2v12"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>'],
  croix: ['Croix', '<path d="M6 6l12 12M18 6 6 18"/>'],
  plus: ['Plus', '<path d="M12 4.5v15M4.5 12h15"/>'],
  fleche: ['Flèche', '<path d="M4 12h15M13 6l6 6-6 6"/>'],
  cle: ['Clé', '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3.5M21 12v2.5"/>'],
  couronne: ['Couronne', '<path d="M3.5 18.5h17l-1.5-11-4.5 4.5L12 5l-2.5 7L5 7.5z"/>'],
  cloche: ['Cloche', '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5h4"/>'],
  flamme: ['Flamme', '<path d="M12 21c-4 0-6.5-2.7-6.5-6.3C5.5 10 10 8 10 3c3.5 2 8.5 6 8.5 11.7 0 3.6-2.5 6.3-6.5 6.3z"/>'],
  flocon: ['Flocon', '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>'],
  oeil: ['Œil', '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'],
  spirale: ['Spirale', '<path d="M12 12a1.5 1.5 0 0 1 3 0 3 3 0 0 1-6 0 4.5 4.5 0 0 1 9 0 6 6 0 0 1-12 0 7.5 7.5 0 0 1 15 0"/>'],
  vague: ['Vague', '<path d="M2.5 9c2.4-2.6 4.7-2.6 7 0s4.7 2.6 7 0 4-2.6 5 0M2.5 15c2.4-2.6 4.7-2.6 7 0s4.7 2.6 7 0 4-2.6 5 0"/>'],
  hexagone: ['Hexagone', '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/>'],
  cible: ['Cible', '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>'],
  sablier: ['Sablier', '<path d="M6 3.5h12L6 20.5h12z"/>'],
  ancre: ['Ancre', '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8.5 10.5h7"/>'],
  poisson: ['Poisson', '<path d="M3 12c3-4.5 9-6 13-1.5l4.5-3v9l-4.5-3C12 18 6 16.5 3 12z"/>'],
  pique: ['Pique', '<path d="M12 3s7.5 5.5 7.5 10a3.8 3.8 0 0 1-6.5 2.6l1 4.9h-4l1-4.9A3.8 3.8 0 0 1 4.5 13C4.5 8.5 12 3 12 3z"/>'],
  trefle: ['Trèfle', '<circle cx="12" cy="7.5" r="3.5"/><circle cx="7.5" cy="13" r="3.5"/><circle cx="16.5" cy="13" r="3.5"/><path d="M12 13v8"/>'],
};
const ORDRE_SYMBOLES = Object.keys(SYMBOLES);

/* petites icônes d'interface (même boîte 24 × 24) */
const ICONES = {
  jouer: '<path d="M7 4.5v15l12-7.5z"/>',
  modifier: '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>',
  copie: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  partager: '<path d="M12 15V3.5M7 8l5-4.5L17 8M5 13v6.5h14V13"/>',
  importer: '<path d="M12 3.5V15M7 10.5l5 4.5 5-4.5M5 13v6.5h14V13"/>',
  corbeille: '<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 13.5h9l1-13.5"/>',
  retour: '<path d="M10 5l-6 7 6 7M4.5 12H20"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  revoir: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>',
  plus: '<path d="M12 4.5v15M4.5 12h15"/>',
  reglages: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  succes: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M8 20.5h8M9.5 17.5h5"/>',
  calendrier: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  livre: '<path d="M12 6.5C10 5 7 4.5 3 5v13.5c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5V20"/>',
  carte: '<path d="M3.5 6l5.5-2 6 2 5.5-2v14l-5.5 2-6-2-5.5 2zM9 4v14M15 6v14"/>',
  liste: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  selection: '<path d="M5 3.5v15l4-3.5 2.6 5.5 2.6-1.2L11.6 14H17z"/>',
  rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
  ellipse: '<ellipse cx="12" cy="12" rx="8.5" ry="6.5"/>',
  polygone: '<path d="M5 18l2-11 7-3 6 7-4 8z"/><circle cx="5" cy="18" r="1.5"/><circle cx="7" cy="7" r="1.5"/><circle cx="14" cy="4" r="1.5"/><circle cx="20" cy="11" r="1.5"/><circle cx="16" cy="19" r="1.5"/>',
  main: '<path d="M4 16c2-6 5-9 8-6s1 6 4 5 3-6 4-8"/>',
  pinceau: '<path d="M14 4l6 6-7 7-6-6zM7 11l-3 3c-1 1-1 3 0 4s3 1 4 0l3-3"/>',
  gomme: '<path d="M4 15l9-9 7 7-6 6H8zM9 10l6 6M10 20h10"/>',
  annuler: '<path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3"/>',
  refaire: '<path d="M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h3"/>',
  sauver: '<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>',
  haut: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  bas: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  gauche: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  droite: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  agrandir: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  reduire: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  tourner: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',
  tournerG: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>',
  miroirH: '<path d="M12 3v18M9 7L4 12l5 5zM15 7l5 5-5 5z"/>',
  miroirV: '<path d="M3 12h18M7 9l5-5 5 5zM7 15l5 5 5-5z"/>',
  devant: '<rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M15 9V5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15H9"/>',
  coeur: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  chrono: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6l1.5-1.5"/>',
  ampoule: '<path d="M9 17.5h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.8.6-1 1.5-1 3h-5c0-1.5-.2-2.4-1-3z"/>',
  son: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  robot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4.5M9 13h.01M15 13h.01M9.5 16.5h5"/><circle cx="12" cy="3.5" r="1"/>',
  cible: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  de: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="15.5" cy="8.5" r="1"/><circle cx="8.5" cy="15.5" r="1"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.5h.01"/>',
  vrai: '<path d="M4.5 12.5l5 5 10-11"/>',
  fermer: '<path d="M6 6l12 12M18 6 6 18"/>',
  zones: '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.5"/>',
  vague: '<path d="M2.5 9c2.4-2.6 4.7-2.6 7 0s4.7 2.6 7 0 4-2.6 5 0M2.5 15c2.4-2.6 4.7-2.6 7 0s4.7 2.6 7 0 4-2.6 5 0"/>',
  etoile: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>',
  graphique: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
  aimant: '<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4"/>',
  trame: '<path d="M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>',
};
function icone(nom, cls = 'ico') {
  return s('svg', { class: cls, viewBox: '0 0 24 24', 'aria-hidden': 'true', html: ICONES[nom] || SYMBOLES[nom]?.[1] || '' });
}
function symboleSvg(nom, cls = 'ico') {
  return s('svg', { class: cls, viewBox: '0 0 24 24', 'aria-hidden': 'true', html: SYMBOLES[nom]?.[1] || '' });
}

/* ---------- sauvegarde ---------- */
const CLE_SAUVEGARDE = 'lueurs.v1';
function donneesVides() {
  /* records : meilleur enchaînement par carte (clé = id de la carte) */
  /* defis : meilleur score à chaque défi du jour / de la semaine (clé = « jour-AAAA-MM-JJ » ou « semaine-AAAA-MM-JJ ») */
  return { cartes: [], configs: [], records: {}, defis: {}, reglages: { volume: 0.35 }, derniere: null };
}
let D = donneesVides();
function chargerDonnees() {
  try {
    const o = JSON.parse(localStorage.getItem(CLE_SAUVEGARDE) || 'null');
    if (o && typeof o === 'object') {
      const v = donneesVides();
      D = { cartes: o.cartes || [], configs: o.configs || [], records: o.records || {}, defis: o.defis || {}, reglages: Object.assign(v.reglages, o.reglages || {}), derniere: o.derniere || null };
    }
  } catch (e) { /* sauvegarde illisible : on repart de zéro */ }
}
function sauverDonnees() {
  try { localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(D)); } catch (e) { /* stockage plein */ }
}

/* ---------- fenêtres (toutes les infos s'ouvrent ici) ---------- */
const pileFenetres = [];
function fenetre({ titre, symbole, couleur, corps, boutons = [], large = false, surFermer }) {
  const voile = h('div', { class: 'voile' });
  const fermer = () => {
    const i = pileFenetres.indexOf(objet);
    if (i < 0) return;
    pileFenetres.splice(i, 1);
    voile.remove();
    if (surFermer) surFermer();
  };
  const tete = h('div', { class: 'f-tete' },
    symbole ? h('span', { class: 'f-sym', style: couleur ? `--c:${couleur}` : '' }, icone(symbole)) : null,
    h('h2', null, titre),
    h('button', { class: 'btn rond f-x', title: 'Fermer', onclick: fermer }, icone('fermer')));
  const zoneCorps = h('div', { class: 'f-corps' });
  if (typeof corps === 'string') zoneCorps.innerHTML = corps; else if (corps) zoneCorps.append(corps);
  const pied = h('div', { class: 'f-pied' }, boutons.map((b) => h('button', {
    class: 'btn' + (b.principal ? ' principal' : '') + (b.danger ? ' danger' : ''),
    disabled: b.inactif,
    onclick: () => { if (b.garder) b.f && b.f(); else { fermer(); b.f && b.f(); } },
  }, b.ico ? icone(b.ico) : null, b.t)));
  const boite = h('div', { class: 'fenetre' + (large ? ' large' : '') }, tete, zoneCorps, boutons.length ? pied : null);
  voile.append(boite);
  voile.addEventListener('pointerdown', (e) => { if (e.target === voile) fermer(); });
  document.body.append(voile);
  const objet = { fermer, voile, corps: zoneCorps };
  pileFenetres.push(objet);
  return objet;
}
function confirmer(titre, texte, oui, f, danger = true) {
  fenetre({ titre, symbole: danger ? 'corbeille' : 'info', corps: h('p', null, texte), boutons: [
    { t: 'Annuler' }, { t: oui, f, principal: !danger, danger },
  ] });
}
function infoBulle(titre, texte, symbole = 'info') {
  fenetre({ titre, symbole, corps: typeof texte === 'string' ? h('p', null, texte) : texte, boutons: [{ t: 'Compris', principal: true }] });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && pileFenetres.length) { e.stopImmediatePropagation(); e.preventDefault(); pileFenetres[pileFenetres.length - 1].fermer(); }
}, true);

/* petit message éphémère en haut de l'écran */
function annonce(texte, sym = 'vrai') {
  const b = h('div', { class: 'annonce' }, icone(sym), texte);
  document.body.append(b);
  setTimeout(() => b.classList.add('part'), 2200);
  setTimeout(() => b.remove(), 2800);
}

/* composants de réglage */
/* réglage numérique : boutons − / + ou valeur tapée au clavier (clic sur la valeur, puis Entrée) */
/* libre : [bas, haut] = bornes des valeurs tapées au clavier (bien plus larges que celles des boutons : valeurs extrêmes permises) */
function pas({ libelle, valeur, min, max, pas: p = 1, format = (v) => v, change, info, valeurs, libre, entier: forceEntier }) {
  let v = valeur;
  const liste = valeurs;
  if (liste) { min = liste[0]; max = liste[liste.length - 1]; }
  const entier = forceEntier != null ? forceEntier : liste ? liste.every((q) => Number.isInteger(q)) : Number.isInteger(p);
  const [bas, haut] = libre || [min, max];
  const aff = h('input', { class: 'pas-val', type: 'text', inputmode: 'decimal', title: 'Clique pour taper une valeur' });
  const maj = () => { if (document.activeElement !== aff) aff.value = format(v); moins.disabled = v <= Math.min(min, bas); plus.disabled = v >= max; };
  const bouger = (d) => {
    if (liste) v = d > 0 ? (liste.find((q) => q > v) ?? max) : ([...liste].reverse().find((q) => q < v) ?? (v > min ? min : bas));
    else v = d > 0 && v >= max ? v : borner(Math.round((v + d * p) * 1000) / 1000, Math.min(min, bas, v), Math.max(max, v));
    maj(); change(v);
  };
  aff.addEventListener('focus', () => { aff.value = String(v).replace('.', ','); setTimeout(() => aff.select(), 0); });
  const valider = () => {
    const n = parseFloat(aff.value.replace(',', '.').replace(/[^0-9.\-]/g, ''));
    if (Number.isFinite(n)) {
      const nv = borner(entier ? Math.round(n) : Math.round(n * 100) / 100, bas, haut);
      if (nv !== v) { v = nv; change(v); }
    }
    aff.blur(); maj();
  };
  aff.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); valider(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); aff.blur(); maj(); }
  });
  aff.addEventListener('blur', () => { if (aff.value !== format(v)) valider(); });
  const moins = h('button', { class: 'btn rond petit', onclick: () => bouger(-1) }, '−');
  const plus = h('button', { class: 'btn rond petit', onclick: () => bouger(1) }, '+');
  maj();
  aff.value = format(v);
  return h('div', { class: 'ligne-reglage' },
    h('span', { class: 'lib' + (info ? ' cliquable' : ''), onclick: info ? () => infoBulle(libelle, info) : null }, libelle, info ? icone('info', 'ico mini') : null),
    h('div', { class: 'pas' }, moins, aff, plus));
}
function choix({ libelle, valeur, options, change, info }) {
  const boutons = options.map((o) => h('button', {
    class: 'seg' + (o.v === valeur ? ' actif' : ''),
    onclick: () => { boutons.forEach((b) => b.classList.remove('actif')); bt(o).classList.add('actif'); change(o.v); },
  }, o.ico ? icone(o.ico) : null, o.t));
  const bt = (o) => boutons[options.indexOf(o)];
  return h('div', { class: 'ligne-reglage' },
    libelle ? h('span', { class: 'lib' + (info ? ' cliquable' : ''), onclick: info ? () => infoBulle(libelle, info) : null }, libelle, info ? icone('info', 'ico mini') : null) : null,
    h('div', { class: 'segs' }, boutons));
}
function onglets(liste, actif, change) {
  const barre = h('div', { class: 'onglets' });
  const bs = liste.map((o) => h('button', {
    class: 'onglet' + (o.v === actif ? ' actif' : ''),
    onclick: () => { bs.forEach((b) => b.classList.remove('actif')); bs[liste.indexOf(o)].classList.add('actif'); change(o.v); },
  }, o.ico ? icone(o.ico) : null, o.t));
  barre.append(...bs);
  return barre;
}
