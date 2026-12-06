'use strict';
/* Lueurs — éditeur de cartes : modèles réglables, dessin libre (rectangle, ellipse, polygone, main levée),
   pinceau sur trame (carrés, hexagones, triangles), gomme, réglages précis de chaque zone. */

const Ed = {
  carte: null, sel: null, outil: 'selection', retour: null, histo: [], futur: [], sauve: '',
  aimant: 10, trame: { type: 'carre', taille: 70 }, peindre: 'nouvelle', onglet: 'zone',
  modele: 'grille', params: {}, vivant: false, dessin: null, poly: null, curseur: null, rafPrevu: 0,
};
const OUTILS = [
  { v: 'selection', t: 'Choisir', ico: 'selection', aide: 'Clique une zone pour la choisir, glisse-la pour la déplacer, tire ses points blancs pour changer sa forme. Flèches : déplacer, Suppr : effacer.' },
  { v: 'rect', t: 'Rectangle', ico: 'rect', aide: 'Glisse pour tracer un rectangle : il devient une nouvelle zone.' },
  { v: 'ellipse', t: 'Ellipse', ico: 'ellipse', aide: 'Glisse pour tracer une ellipse (un cercle si le cadre est carré).' },
  { v: 'polygone', t: 'Polygone', ico: 'polygone', aide: 'Clique point par point. Pour finir : clique le premier point, double-clique ou appuie sur Entrée.' },
  { v: 'main', t: 'Main levée', ico: 'main', aide: 'Dessine le contour en gardant le bouton appuyé : la forme se ferme toute seule.' },
  { v: 'pinceau', t: 'Pinceau', ico: 'pinceau', aide: 'Peins des cases de la trame : toutes les cases d’un même trait forment une seule zone, de n’importe quelle forme.' },
  { v: 'gomme', t: 'Gomme', ico: 'gomme', aide: 'Clique ou glisse sur les zones pour effacer le morceau touché (une case de trame, ou une forme entière).' },
];

function ouvrirEditeur(carte, o = {}) {
  Ed.carte = copie(carte);
  Ed.estNouvelle = !D.cartes.some((k) => k.id === Ed.carte.id);
  Ed.retour = o.retour || ouvrirCartes;
  Ed.sel = null; Ed.outil = 'selection'; Ed.histo = []; Ed.futur = []; Ed.dessin = null; Ed.poly = null; Ed.vivant = false;
  Ed.onglet = o.modeles || !carte.zones.length ? 'modeles' : 'zone';
  Ed.sauve = !carte.zones.length ? '' : JSON.stringify(Ed.carte);
  if (!Ed.params[Ed.modele]) Ed.params[Ed.modele] = paramsDefaut(Ed.modele);
  construireEditeur();
  montrerEcran('e-editeur');
}

function construireEditeur() {
  const e = $('e-editeur');
  e.textContent = '';
  Ed.svg = s('svg', { class: 'ed-svg' });
  Ed.optionsEl = h('div', { class: 'ed-options' });
  Ed.aideEl = h('div', { class: 'ed-aide' });
  Ed.panneau = h('div', { class: 'ed-panneau-corps' });
  Ed.outilsEl = h('div', { class: 'ed-outils' });
  Ed.btAnnuler = h('button', { class: 'btn rond', title: 'Annuler (Ctrl+Z)', onclick: annulerEd }, icone('annuler'));
  Ed.btRefaire = h('button', { class: 'btn rond', title: 'Refaire (Ctrl+Y)', onclick: refaireEd }, icone('refaire'));
  e.append(
    barreHaut('Éditeur de carte', quitterEditeur, Ed.btAnnuler, Ed.btRefaire,
      h('button', { class: 'btn principal', onclick: sauverCarteEd }, icone('sauver'), 'Enregistrer')),
    h('main', { class: 'ed' },
      Ed.outilsEl,
      h('div', { class: 'ed-centre' }, Ed.optionsEl, h('div', { class: 'ed-toile' }, Ed.svg), Ed.aideEl),
      h('div', { class: 'ed-panneau' },
        onglets([{ v: 'modeles', t: 'Modèles', ico: 'zones' }, { v: 'zone', t: 'Zone', ico: 'selection' }, { v: 'carte', t: 'Carte', ico: 'carte' }], Ed.onglet, (v) => { Ed.onglet = v; panneauEd(); }),
        Ed.panneau)));
  for (const o of OUTILS) Ed.outilsEl.append(h('button', { class: 'outil' + (o.v === Ed.outil ? ' actif' : ''), 'data-o': o.v, onclick: () => choisirOutil(o.v) }, icone(o.ico), o.t));
  Ed.svg.addEventListener('pointerdown', basEd);
  Ed.svg.addEventListener('pointermove', bougeEd);
  Ed.svg.addEventListener('pointerup', hautEd);
  Ed.svg.addEventListener('pointercancel', hautEd);
  Ed.svg.addEventListener('dblclick', () => { if (Ed.outil === 'polygone') fermerPolygone(); });
  Ed.svg.addEventListener('pointerleave', () => { Ed.curseur = null; majOptions(); });
  rendreEd();
  majOptions();
  panneauEd();
}
function choisirOutil(v) {
  if (Ed.poly && v !== 'polygone') Ed.poly = null;
  Ed.outil = v;
  Ed.outilsEl.querySelectorAll('.outil').forEach((b) => b.classList.toggle('actif', b.dataset.o === v));
  rendreEd();
  majOptions();
}

/* ---------- dessin de la toile ---------- */
function rendreEd() {
  Ed.rafPrevu = 0;
  Ed.ref = dessinerCarte(Ed.svg, Ed.carte, { symboles: true });
  Ed.ref.groupe.classList.add('ed-zones');
  if (Ed.outil === 'pinceau' || Ed.outil === 'gomme') {
    const g = s('g', { class: 'ed-trame' });
    const d = cellulesTrame().map((c) => 'M' + c.p.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join('');
    g.append(s('path', { d }));
    Ed.svg.append(g);
  }
  const z = zoneChoisie();
  if (z) {
    const gs = s('g', { class: 'ed-sel' });
    gs.append(s('path', { class: 'sel-bord', d: geoZone(z).dBord }));
    if (Ed.outil === 'selection' && z.parts.length === 1 && z.parts[0].length <= 40)
      z.parts[0].forEach((q, i) => gs.append(s('circle', { class: 'sommet', cx: q[0], cy: q[1], r: 11, 'data-sommet': i })));
    Ed.svg.append(gs);
  }
  const gd = s('g', { class: 'ed-dessin' });
  const dd = Ed.dessin;
  if (dd && (dd.type === 'rect' || dd.type === 'ellipse') && dd.p1) {
    const p = formeCadre(dd);
    if (p) gd.append(s('path', { d: 'M' + p.map((q) => q.join(' ')).join('L') + 'Z' }));
  }
  if (dd && dd.type === 'main' && dd.pts.length > 1) gd.append(s('path', { d: 'M' + dd.pts.map((q) => q.join(' ')).join('L') }));
  if (Ed.poly && Ed.poly.length) {
    const pts = Ed.curseur ? Ed.poly.concat([Ed.curseur]) : Ed.poly;
    gd.append(s('path', { d: 'M' + pts.map((q) => q.join(' ')).join('L') }));
    Ed.poly.forEach((q, i) => gd.append(s('circle', { cx: q[0], cy: q[1], r: i === 0 ? 12 : 7, class: i === 0 ? 'premier' : '' })));
  }
  Ed.svg.append(gd);
  Ed.btAnnuler.disabled = !Ed.histo.length;
  Ed.btRefaire.disabled = !Ed.futur.length;
}
function bientot() { if (!Ed.rafPrevu) Ed.rafPrevu = requestAnimationFrame(rendreEd); }
const zoneChoisie = () => (Ed.sel ? Ed.carte.zones.find((z) => z.id === Ed.sel) || null : null);

/* ---------- historique ---------- */
function memoriser() {
  Ed.histo.push(JSON.stringify(Ed.carte.zones));
  if (Ed.histo.length > 80) Ed.histo.shift();
  Ed.futur = [];
  Ed.vivant = false;
}
function annulerEd() {
  if (!Ed.histo.length) return;
  Ed.futur.push(JSON.stringify(Ed.carte.zones));
  Ed.carte.zones = JSON.parse(Ed.histo.pop());
  if (!zoneChoisie()) Ed.sel = null;
  Ed.vivant = false;
  rendreEd(); panneauEd();
}
function refaireEd() {
  if (!Ed.futur.length) return;
  Ed.histo.push(JSON.stringify(Ed.carte.zones));
  Ed.carte.zones = JSON.parse(Ed.futur.pop());
  if (!zoneChoisie()) Ed.sel = null;
  rendreEd(); panneauEd();
}

/* ---------- pointeur ---------- */
function pointEd(ev) {
  const m = Ed.svg.getScreenCTM();
  if (!m) return [0, 0];
  const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
  return [borner(p.x, 0, CARTE_L), borner(p.y, 0, CARTE_H)];
}
const aimanter = (v) => (Ed.aimant ? Math.round(v / Ed.aimant) * Ed.aimant : Math.round(v * 10) / 10);
const aimanterP = (p) => [aimanter(p[0]), aimanter(p[1])];

function basEd(ev) {
  if (ev.button !== 0) return;
  const p = pointEd(ev);
  Ed.svg.setPointerCapture(ev.pointerId);
  const o = Ed.outil;
  if (o === 'selection') {
    const som = ev.target.dataset && ev.target.dataset.sommet;
    if (som != null && zoneChoisie()) { memoriser(); Ed.dessin = { type: 'sommet', i: +som }; return; }
    const hit = zoneSous(Ed.carte, p[0], p[1]);
    if (hit) {
      Ed.sel = hit.z.id;
      Ed.dessin = { type: 'deplacer', p0: p, orig: copie(hit.z.parts), bouge: false };
      if (Ed.onglet !== 'modeles') Ed.onglet = 'zone';
    } else Ed.sel = null;
    rendreEd(); panneauEd(true);
  } else if (o === 'rect' || o === 'ellipse') {
    Ed.dessin = { type: o, p0: aimanterP(p), p1: null };
  } else if (o === 'polygone') {
    const q = aimanterP(p);
    if (!Ed.poly) Ed.poly = [];
    if (Ed.poly.length >= 3 && Math.hypot(q[0] - Ed.poly[0][0], q[1] - Ed.poly[0][1]) < 16) { fermerPolygone(); return; }
    const der = Ed.poly[Ed.poly.length - 1];
    if (!der || Math.hypot(q[0] - der[0], q[1] - der[1]) > 3) Ed.poly.push(q);
    rendreEd(); majOptions();
  } else if (o === 'main') {
    Ed.dessin = { type: 'main', pts: [p] };
  } else if (o === 'pinceau') {
    memoriser();
    let cible = Ed.peindre === 'zone' ? zoneChoisie() : null;
    if (!cible) {
      if (Ed.carte.zones.length >= MAX_ZONES) { annonce(MAX_ZONES + ' zones au maximum', 'croix'); return; }
      cible = creerZoneEd([]);
    }
    Ed.dessin = { type: 'pinceau', cible: cible.id, vues: new Set() };
    peindreEd(p);
  } else if (o === 'gomme') {
    memoriser();
    Ed.dessin = { type: 'gomme' };
    gommerEd(p);
  }
}
function bougeEd(ev) {
  const p = pointEd(ev);
  Ed.curseur = Ed.outil === 'polygone' ? aimanterP(p) : p;
  const d = Ed.dessin;
  if (Ed.outil === 'polygone' && Ed.poly) bientot();
  majCoord(p);
  if (!d) return;
  if (d.type === 'sommet') {
    const z = zoneChoisie();
    if (z) { z.parts[0][d.i] = aimanterP(p); bientot(); }
  } else if (d.type === 'deplacer') {
    const z = zoneChoisie();
    if (!z) return;
    let dx = p[0] - d.p0[0], dy = p[1] - d.p0[1];
    if (!d.bouge && Math.hypot(dx, dy) < 4) return;
    if (!d.bouge) { memoriser(); d.bouge = true; }
    if (Ed.aimant) { dx = Math.round(dx / Ed.aimant) * Ed.aimant; dy = Math.round(dy / Ed.aimant) * Ed.aimant; }
    z.parts = d.orig.map((pp) => pp.map((q) => [arrondi1(q[0] + dx), arrondi1(q[1] + dy)]));
    bientot();
  } else if (d.type === 'rect' || d.type === 'ellipse') {
    d.p1 = aimanterP(p); bientot();
  } else if (d.type === 'main') {
    const der = d.pts[d.pts.length - 1];
    if (Math.hypot(p[0] - der[0], p[1] - der[1]) > 3) { d.pts.push(p); bientot(); }
  } else if (d.type === 'pinceau') peindreEd(p);
  else if (d.type === 'gomme') gommerEd(p);
}
function hautEd() {
  const d = Ed.dessin;
  Ed.dessin = null;
  if (!d) return;
  if (d.type === 'rect' || d.type === 'ellipse') {
    const p = d.p1 && formeCadre(d);
    if (p) { memoriser(); creerZoneEd([p]); }
  } else if (d.type === 'main') {
    let pts = simplifier(d.pts, 2.5);
    if (pts.length >= 3 && Math.abs(aire(pts)) > 300) { memoriser(); creerZoneEd([pts]); }
  } else if (d.type === 'pinceau') {
    const z = Ed.carte.zones.find((q) => q.id === d.cible);
    if (z && !z.parts.length) Ed.carte.zones = Ed.carte.zones.filter((q) => q !== z);
    if (!zoneChoisie()) Ed.sel = null;
  }
  rendreEd(); panneauEd();
}
function formeCadre(d) {
  const x0 = Math.min(d.p0[0], d.p1[0]), y0 = Math.min(d.p0[1], d.p1[1]), w = Math.abs(d.p1[0] - d.p0[0]), hh = Math.abs(d.p1[1] - d.p0[1]);
  if (w < 12 || hh < 12) return null;
  return d.type === 'rect' ? polyRect(x0, y0, w, hh) : polyEllipse(x0 + w / 2, y0 + hh / 2, w / 2, hh / 2, Math.max(24, Math.min(72, Math.round((w + hh) / 12))));
}
function fermerPolygone() {
  if (!Ed.poly) return;
  const pts = Ed.poly.filter((q, i, t) => i === 0 || Math.hypot(q[0] - t[i - 1][0], q[1] - t[i - 1][1]) > 3);
  Ed.poly = null;
  if (pts.length >= 3 && Math.abs(aire(pts)) > 100) { memoriser(); creerZoneEd([pts]); }
  rendreEd(); majOptions(); panneauEd();
}
function creerZoneEd(parts) {
  const zs = Ed.carte.zones;
  if (zs.length >= MAX_ZONES) { annonce(MAX_ZONES + ' zones au maximum', 'croix'); return null; }
  const pris = new Set(zs.map((z) => z.symbole)), couleurs = new Set(zs.map((z) => z.couleur));
  const z = nouvelleZone(parts, zs.length, Math.max(zs.length + 1, 16));
  const libre = PALETTE.find((c) => !couleurs.has(c));
  if (libre) z.couleur = libre;
  z.symbole = ORDRE_SYMBOLES.find((q) => !pris.has(q)) || z.symbole;
  z.note = noteGamme(5 + (zs.length % 20));
  zs.push(z);
  Ed.sel = z.id;
  if (Ed.onglet === 'modeles' && parts.length) Ed.onglet = 'zone';
  return z;
}

/* ---------- trame, pinceau, gomme ---------- */
const cacheTrame = {};
function cellulesTrame() {
  const { type, taille: t } = Ed.trame, cle = type + t;
  if (cacheTrame[cle]) return cacheTrame[cle];
  const cellules = [], cadre = (p) => { let r = couper(p, 1, 0, CARTE_L); r = couper(r, -1, 0, 0); r = couper(r, 0, 1, CARTE_H); r = couper(r, 0, -1, 0); return r; };
  const ajouter = (p) => { p = cadre(p); if (p.length >= 3 && Math.abs(aire(p)) > 30) { const n = nettoyerPoly(p); cellules.push({ p: n, cle: cleCellule(n), bb: boite([n]) }); } };
  if (type === 'carre') {
    for (let y = 0; y < CARTE_H; y += t) for (let x = 0; x < CARTE_L; x += t) ajouter(polyRect(x, y, t, t));
  } else if (type === 'hexa') {
    const R = t / Math.sqrt(3);
    for (let j = 0; j * 1.5 * R - R < CARTE_H; j++) for (let i = -1; i * t - t < CARTE_L; i++)
      ajouter(polyRegulier(i * t + (j % 2) * t / 2, j * 1.5 * R, R, 6, -Math.PI / 2));
  } else {
    const th = t * Math.sqrt(3) / 2;
    for (let j = 0; j * th < CARTE_H; j++) for (let i = -1; i * t / 2 < CARTE_L; i++) {
      const x = i * t / 2, y = j * th, haut = ((i + j) % 2 + 2) % 2 === 0;
      ajouter(haut ? [[x, y + th], [x + t / 2, y], [x + t, y + th]] : [[x, y], [x + t, y], [x + t / 2, y + th]]);
    }
  }
  cacheTrame[cle] = cellules;
  return cellules;
}
function cleCellule(p) { const c = centre(p); return Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + p.length; }
function celluleSous(x, y) {
  for (const c of cellulesTrame()) if (x >= c.bb.x0 && x <= c.bb.x1 && y >= c.bb.y0 && y <= c.bb.y1 && dansPoly(x, y, c.p)) return c;
  return null;
}
function peindreEd(p) {
  const d = Ed.dessin, c = celluleSous(p[0], p[1]);
  if (!c || d.vues.has(c.cle)) return;
  d.vues.add(c.cle);
  const cible = Ed.carte.zones.find((z) => z.id === d.cible);
  if (!cible) return;
  for (const z of Ed.carte.zones) {
    if (z === cible) continue;
    const avant = z.parts.length;
    z.parts = z.parts.filter((q) => cleCellule(q) !== c.cle);
    if (z.parts.length !== avant && !z.parts.length) Ed.carte.zones = Ed.carte.zones.filter((q) => q !== z);
  }
  if (!cible.parts.some((q) => cleCellule(q) === c.cle)) cible.parts.push(c.p.map((q) => q.slice()));
  bientot();
}
function gommerEd(p) {
  const hit = zoneSous(Ed.carte, p[0], p[1]);
  if (!hit) return;
  hit.z.parts.splice(hit.k, 1);
  if (!hit.z.parts.length) { Ed.carte.zones = Ed.carte.zones.filter((q) => q !== hit.z); if (Ed.sel === hit.z.id) Ed.sel = null; }
  bientot();
}

/* ---------- barre d'options et aide ---------- */
function majCoord(p) {
  if (!Ed.coordEl) return;
  Ed.coordEl.textContent = 'x ' + Math.round(p[0]) + ' · y ' + Math.round(p[1]);
}
function majOptions() {
  const o = Ed.optionsEl;
  o.textContent = '';
  o.append(choix({ libelle: 'Aimant', valeur: Ed.aimant, options: [{ v: 0, t: 'Non' }, { v: 5, t: '5' }, { v: 10, t: '10' }, { v: 25, t: '25' }, { v: 50, t: '50' }], change: (v) => { Ed.aimant = v; },
    info: 'Les points tracés et les déplacements se calent sur une grille invisible de ce pas. La carte mesure 1000 × 700.' }));
  if (Ed.outil === 'pinceau' || Ed.outil === 'gomme') {
    o.append(choix({ libelle: 'Trame', valeur: Ed.trame.type, options: [{ v: 'carre', t: 'Carrés' }, { v: 'hexa', t: 'Hexagones' }, { v: 'triangle', t: 'Triangles' }], change: (v) => { Ed.trame.type = v; rendreEd(); } }),
      pas({ libelle: 'Taille', valeur: Ed.trame.taille, valeurs: [25, 35, 50, 70, 100, 140, 175], change: (v) => { Ed.trame.taille = v; rendreEd(); } }));
    if (Ed.outil === 'pinceau') o.append(choix({ libelle: 'Peindre', valeur: Ed.peindre, options: [{ v: 'nouvelle', t: 'Nouvelle zone' }, { v: 'zone', t: 'Zone choisie' }], change: (v) => { Ed.peindre = v; },
      info: 'Nouvelle zone : chaque trait crée une zone. Zone choisie : le trait agrandit la zone sélectionnée (la dernière peinte est choisie automatiquement).' }));
  }
  if (Ed.outil === 'polygone' && Ed.poly) o.append(h('div', { class: 'rangee' },
    h('button', { class: 'btn', disabled: Ed.poly.length < 3, onclick: fermerPolygone }, icone('vrai'), 'Fermer'),
    h('button', { class: 'btn', onclick: () => { Ed.poly = null; rendreEd(); majOptions(); } }, icone('fermer'), 'Annuler le tracé')));
  Ed.coordEl = h('span', { class: 'coord' });
  o.append(Ed.coordEl);
  Ed.aideEl.textContent = '';
  const out = OUTILS.find((q) => q.v === Ed.outil);
  Ed.aideEl.append(icone(out.ico), out.aide);
}

/* ---------- panneau de droite ---------- */
function panneauEd(seulementSiZone) {
  if (seulementSiZone && Ed.onglet === 'modeles') return;
  const p = Ed.panneau;
  p.textContent = '';
  const ong = $('e-editeur').querySelectorAll('.ed-panneau .onglet');
  ong.forEach((b, i) => b.classList.toggle('actif', ['modeles', 'zone', 'carte'][i] === Ed.onglet));
  if (Ed.onglet === 'modeles') panneauModeles(p);
  else if (Ed.onglet === 'zone') panneauZone(p);
  else panneauCarte(p);
}
function panneauModeles(p) {
  const g = h('div', { class: 'gens' });
  for (const cle in GENERATEURS) g.append(h('button', { class: 'gen' + (cle === Ed.modele ? ' actif' : ''), onclick: () => { Ed.modele = cle; if (!Ed.params[cle]) Ed.params[cle] = paramsDefaut(cle); Ed.vivant = false; panneauEd(); } }, icone(GENERATEURS[cle].ico), GENERATEURS[cle].nom));
  g.append(h('button', { class: 'gen', onclick: surpriseEd }, icone('de'), 'Surprise'));
  p.append(g);
  const prm = Ed.params[Ed.modele];
  const regen = () => { if (Ed.vivant) { Ed.carte.zones = generer(Ed.modele, prm); Ed.sel = null; rendreEd(); } };
  for (const q of GENERATEURS[Ed.modele].params) {
    if (q.choix) p.append(choix({ libelle: q.nom, valeur: prm[q.k], options: q.choix.map((t, i) => ({ v: q.min + i, t })), change: (v) => { prm[q.k] = v; regen(); } }));
    else p.append(pas({ libelle: q.nom, valeur: prm[q.k], min: q.min, max: q.max, pas: q.pas || 1, format: (v) => v + (q.unite || ''), change: (v) => { prm[q.k] = v; regen(); } }));
  }
  p.append(h('div', { class: 'rangee' },
    h('button', { class: 'btn principal', onclick: () => { memoriser(); Ed.carte.zones = generer(Ed.modele, prm); Ed.sel = null; Ed.vivant = true; rendreEd(); panneauEd(); } }, icone('vrai'), 'Remplacer tout'),
    h('button', { class: 'btn', onclick: () => {
      const nv = generer(Ed.modele, prm);
      if (Ed.carte.zones.length + nv.length > MAX_ZONES) { annonce(MAX_ZONES + ' zones au maximum', 'croix'); return; }
      memoriser(); Ed.carte.zones.push(...nv); rendreEd();
    } }, icone('plus'), 'Ajouter')));
  p.append(h('p', { class: 'astuce' }, icone('info'), h('span', null, Ed.vivant ? 'Le plateau suit tes réglages en direct.' : '« Remplacer tout » pose le modèle ; ensuite le plateau suit les réglages en direct.')));
}
function surpriseEd() {
  const { cle, p } = parametresSurprise(alea(Math.floor(Math.random() * 1e9)));
  Ed.modele = cle; Ed.params[cle] = p;
  memoriser();
  Ed.carte.zones = generer(cle, p); Ed.sel = null; Ed.vivant = true;
  rendreEd(); panneauEd();
}
function panneauZone(p) {
  const z = zoneChoisie(), carte = Ed.carte;
  if (!z) {
    p.append(h('p', { class: 'astuce' }, icone('info'), h('span', null, 'Clique une zone avec l’outil « Choisir » pour régler sa couleur, son symbole, sa note, sa position et sa taille.')),
      h('p', null, h('b', null, String(carte.zones.length)), ' zones sur ' + MAX_ZONES + ' au maximum.'));
    if (carte.zones.length) p.append(h('div', { class: 'rangee' }, h('button', { class: 'btn', onclick: () => { Ed.sel = carte.zones[0].id; choisirOutil('selection'); panneauEd(); } }, 'Choisir la première zone')));
    return;
  }
  const modif = (f, refaire = true) => { memoriser(); f(); rendreEd(); if (refaire) panneauEd(); };
  const nom = h('input', { class: 'champ', type: 'text', maxlength: 24, value: z.nom, placeholder: nomZone(carte, z) });
  nom.addEventListener('change', () => modif(() => { z.nom = nom.value.trim(); }, false));
  const coul = h('div', { class: 'nuancier' }, PALETTE.map((c) => h('button', { class: 'nuance' + (c === z.couleur ? ' actif' : ''), style: `--c:${c}`, title: c, onclick: () => modif(() => { z.couleur = c; }) })));
  const libre = h('input', { type: 'color', class: 'nuance-libre', value: z.couleur, title: 'Couleur libre' });
  libre.addEventListener('change', () => modif(() => { z.couleur = libre.value; }));
  coul.append(libre);
  const bb = boite(z.parts);
  const num = (lib, val, f) => {
    const i = h('input', { class: 'champ num', type: 'number', step: 1, value: Math.round(val) });
    i.addEventListener('change', () => { const v = parseFloat(i.value); if (isFinite(v)) modif(() => f(v)); });
    return h('label', { class: 'num-l' }, h('span', null, lib), i);
  };
  const transfo = (fn) => modif(() => { z.parts = z.parts.map((pp) => pp.map((q) => fn(q)).map((q) => [arrondi1(q[0]), arrondi1(q[1])])); });
  const c0 = [(bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2];
  const pasD = Ed.aimant || 5;
  const tourner = (deg) => { const a = deg * Math.PI / 180, co = Math.cos(a), si = Math.sin(a); transfo((q) => [c0[0] + (q[0] - c0[0]) * co - (q[1] - c0[1]) * si, c0[1] + (q[0] - c0[0]) * si + (q[1] - c0[1]) * co]); };
  const echelle = (kx, ky) => transfo((q) => [c0[0] + (q[0] - c0[0]) * kx, c0[1] + (q[1] - c0[1]) * ky]);
  const bi = (ico, titre, f) => h('button', { class: 'btn rond', title: titre, onclick: f }, icone(ico));
  p.append(
    h('div', { class: 'zone-tete' }, h('span', { class: 'zone-pastille', style: `--c:${z.couleur}` }, symboleSvg(z.symbole)), nom),
    coul,
    h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Symbole'),
      h('button', { class: 'btn', onclick: () => choisirSymbole(z, (v) => modif(() => { z.symbole = v; })) }, symboleSvg(z.symbole), SYMBOLES[z.symbole]?.[0] || '')),
    h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Son'),
      h('button', { class: 'btn', onclick: () => choisirSon(z, (son, note) => modif(() => { z.son = son; z.note = note; })) }, icone('son'), INSTRUMENTS[sonZone(z)] + ' · ' + nomNote(z.note))),
    h('div', { class: 'nums' },
      num('X', bb.x0, (v) => transfo((q) => [q[0] + v - bb.x0, q[1]])),
      num('Y', bb.y0, (v) => transfo((q) => [q[0], q[1] + v - bb.y0])),
      num('Largeur', bb.x1 - bb.x0, (v) => { if (v >= 5) { const k = v / Math.max(1, bb.x1 - bb.x0); transfo((q) => [bb.x0 + (q[0] - bb.x0) * k, q[1]]); } }),
      num('Hauteur', bb.y1 - bb.y0, (v) => { if (v >= 5) { const k = v / Math.max(1, bb.y1 - bb.y0); transfo((q) => [q[0], bb.y0 + (q[1] - bb.y0) * k]); } })),
    h('div', { class: 'outils-zone' },
      bi('gauche', 'Déplacer à gauche', () => transfo((q) => [q[0] - pasD, q[1]])),
      bi('haut', 'Déplacer en haut', () => transfo((q) => [q[0], q[1] - pasD])),
      bi('bas', 'Déplacer en bas', () => transfo((q) => [q[0], q[1] + pasD])),
      bi('droite', 'Déplacer à droite', () => transfo((q) => [q[0] + pasD, q[1]])),
      bi('agrandir', 'Agrandir de 10 %', () => echelle(1.1, 1.1)),
      bi('reduire', 'Réduire de 10 %', () => echelle(1 / 1.1, 1 / 1.1)),
      bi('tournerG', 'Tourner de 15° à gauche', () => tourner(-15)),
      bi('tourner', 'Tourner de 15° à droite', () => tourner(15)),
      bi('miroirH', 'Retourner de gauche à droite', () => echelle(-1, 1)),
      bi('miroirV', 'Retourner de haut en bas', () => echelle(1, -1))),
    h('div', { class: 'rangee' },
      h('button', { class: 'btn', title: 'Mettre devant les autres', onclick: () => modif(() => { carte.zones = carte.zones.filter((q) => q !== z).concat([z]); }) }, icone('devant'), 'Devant'),
      h('button', { class: 'btn', title: 'Mettre derrière les autres', onclick: () => modif(() => { carte.zones = [z].concat(carte.zones.filter((q) => q !== z)); }) }, icone('devant'), 'Derrière')),
    h('div', { class: 'rangee' },
      h('button', { class: 'btn', onclick: dupliquerZoneEd }, icone('copie'), 'Dupliquer'),
      h('button', { class: 'btn danger', onclick: supprimerZoneEd }, icone('corbeille'), 'Supprimer')));
}
function dupliquerZoneEd() {
  const z = zoneChoisie();
  if (!z) return;
  if (Ed.carte.zones.length >= MAX_ZONES) { annonce(MAX_ZONES + ' zones au maximum', 'croix'); return; }
  memoriser();
  const d = Ed.aimant || 20;
  const n = creerZoneEd(z.parts.map((pp) => pp.map((q) => [q[0] + d, q[1] + d])));
  if (n) { n.couleur = z.couleur; n.note = z.note; n.son = z.son; }
  rendreEd(); panneauEd();
}
function supprimerZoneEd() {
  const z = zoneChoisie();
  if (!z) return;
  memoriser();
  Ed.carte.zones = Ed.carte.zones.filter((q) => q !== z);
  Ed.sel = null;
  rendreEd(); panneauEd();
}
function choisirSymbole(z, f) {
  const g = h('div', { class: 'grille-symboles' });
  const fen = fenetre({ titre: 'Symbole', symbole: 'etoile', corps: g, boutons: [{ t: 'Fermer' }] });
  for (const k of ORDRE_SYMBOLES) g.append(h('button', { class: 'sym-choix' + (k === z.symbole ? ' actif' : ''), title: SYMBOLES[k][0], onclick: () => { fen.fermer(); f(k); } }, symboleSvg(k), h('span', null, SYMBOLES[k][0])));
}
/* fenêtre de choix du son d'une zone : instrument + hauteur, avec écoute */
function choisirSon(z, f) {
  let son = sonZone(z), note = z.note;
  const ecouter = () => Son.note(note, 0.45, son);
  const instr = h('div', { class: 'grille-sons' });
  const majInstr = () => {
    instr.textContent = '';
    for (const k in INSTRUMENTS) instr.append(h('button', { class: 'sym-choix' + (k === son ? ' actif' : ''), onclick: () => { son = k; majInstr(); ecouter(); } }, icone('son'), h('span', null, INSTRUMENTS[k])));
  };
  majInstr();
  const val = h('span', { class: 'pas-val cliquable', onclick: ecouter });
  const majNote = () => { val.textContent = nomNote(note); };
  const bouger = (d) => { note = borner(note + d, 36, 96); majNote(); ecouter(); };
  majNote();
  const clavier = h('div', { class: 'clavier' });
  for (let m = 48; m <= 84; m++) {
    const noir = [1, 3, 6, 8, 10].includes(m % 12);
    if (noir) continue;
    clavier.append(h('button', { class: 'touche-blanche' + (m === note ? ' actif' : ''), title: nomNote(m), onclick: (e) => { note = m; majNote(); ecouter(); clavier.querySelectorAll('button').forEach((b) => b.classList.remove('actif')); e.currentTarget.classList.add('actif'); } }, m % 12 === 0 ? String(Math.floor(m / 12) - 1) : ''));
  }
  fenetre({ titre: 'Son de la zone', symbole: 'son', large: true, corps: h('div', { class: 'pile' },
    h('span', { class: 'lib' }, 'Instrument'), instr,
    h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Hauteur (clique pour écouter)'),
      h('div', { class: 'pas' },
        h('button', { class: 'btn', onclick: () => bouger(-12) }, '− octave'),
        h('button', { class: 'btn rond petit', onclick: () => bouger(-1) }, '−'), val,
        h('button', { class: 'btn rond petit', onclick: () => bouger(1) }, '+'),
        h('button', { class: 'btn', onclick: () => bouger(12) }, '+ octave'))),
    clavier),
  boutons: [{ t: 'Annuler' }, { t: 'Écouter', ico: 'jouer', garder: true, f: ecouter }, { t: 'Valider', ico: 'vrai', principal: true, f: () => f(son, note) }] });
}
function panneauCarte(p) {
  const carte = Ed.carte;
  const nom = h('input', { class: 'champ', type: 'text', maxlength: 30, value: carte.nom, placeholder: 'Nom de la carte' });
  nom.addEventListener('input', () => { carte.nom = nom.value; });
  const fonds = h('div', { class: 'nuancier' }, FONDS.map((c) => h('button', { class: 'nuance' + (c === carte.fond ? ' actif' : ''), style: `--c:${c}`, onclick: () => { carte.fond = c; rendreEd(); panneauEd(); } })));
  const groupe = (f) => { memoriser(); f(carte); rendreEd(); panneauEd(); };
  p.append(
    h('label', { class: 'pile-l' }, h('span', { class: 'lib' }, 'Nom'), nom),
    h('div', { class: 'pile-l' }, h('span', { class: 'lib' }, 'Fond'), fonds),
    h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Même son partout'),
      h('button', { class: 'btn', disabled: !carte.zones.length, onclick: () => {
        const z0 = carte.zones[0];
        choisirSon(z0, (son) => groupe((k) => { k.zones.forEach((z) => { z.son = son; }); }));
      } }, icone('son'), 'Choisir')),
    h('div', { class: 'rangee col' },
      h('button', { class: 'btn', onclick: () => groupe(recolorerAuto) }, icone('soleil'), 'Couleurs automatiques'),
      h('button', { class: 'btn', onclick: () => groupe(notesAuto) }, icone('note'), 'Notes en gamme'),
      h('button', { class: 'btn', onclick: () => groupe(symbolesAuto) }, icone('etoile'), 'Symboles automatiques')),
    h('p', null, h('b', null, String(carte.zones.length)), ' zones sur ' + MAX_ZONES + ' au maximum.'),
    h('button', { class: 'btn danger', disabled: !carte.zones.length, onclick: () => confirmer('Tout effacer', 'Effacer toutes les zones de la carte ? (Annuler avec Ctrl+Z reste possible.)', 'Tout effacer', () => { memoriser(); carte.zones = []; Ed.sel = null; rendreEd(); panneauEd(); }) }, icone('corbeille'), 'Effacer toutes les zones'));
}

/* ---------- enregistrer / quitter ---------- */
function sauverCarteEd() {
  const k = Ed.carte;
  k.nom = (k.nom || '').trim() || 'Ma carte';
  if (k.zones.length < 2) { infoBulle('Pas assez de zones', 'Une carte doit avoir au moins 2 zones pour être jouée.'); return false; }
  k.zones.forEach((z) => { z.parts = z.parts.filter((pp) => pp.length >= 3).map(nettoyerPoly); });
  const enreg = copie(k);
  const i = D.cartes.findIndex((q) => q.id === k.id);
  if (i >= 0) D.cartes[i] = enreg; else D.cartes.push(enreg);
  Ed.estNouvelle = false;
  Ed.sauve = JSON.stringify(k);
  sauverDonnees();
  annonce('Carte enregistrée');
  const retour = Ed.retour;
  retour(enreg);
  return true;
}
function quitterEditeur() {
  const pareil = JSON.stringify(Ed.carte) === Ed.sauve || (!Ed.sauve && !Ed.histo.length);
  if (pareil) { Ed.retour(null); return; }
  fenetre({ titre: 'Quitter ?', symbole: 'info', corps: h('p', null, 'Cette carte a des changements non enregistrés.'), boutons: [
    { t: 'Rester' },
    { t: 'Quitter sans enregistrer', danger: true, f: () => Ed.retour(null) },
    { t: 'Enregistrer', ico: 'sauver', principal: true, f: () => sauverCarteEd() }] });
}

/* clavier dans l'éditeur */
document.addEventListener('keydown', (e) => {
  if (!$('e-editeur').classList.contains('actif') || pileFenetres.length) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z' && !e.shiftKey) { e.preventDefault(); annulerEd(); return; }
  if ((e.ctrlKey || e.metaKey) && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); refaireEd(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'd') { e.preventDefault(); dupliquerZoneEd(); return; }
  if (e.key === 'Enter' && Ed.poly) { fermerPolygone(); return; }
  if (e.key === 'Escape' && Ed.poly) { Ed.poly = null; rendreEd(); majOptions(); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && zoneChoisie()) { e.preventDefault(); supprimerZoneEd(); return; }
  const fl = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
  const z = zoneChoisie();
  if (fl && z) {
    e.preventDefault();
    const d = (Ed.aimant || 1) * (e.shiftKey ? 10 : 1);
    memoriser();
    z.parts = z.parts.map((pp) => pp.map((q) => [arrondi1(q[0] + fl[0] * d), arrondi1(q[1] + fl[1] * d)]));
    rendreEd(); panneauEd(true);
  }
});
