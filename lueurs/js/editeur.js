'use strict';
/* Lueurs — éditeur de cartes, version simple :
   on choisit une forme de cases (carrés, ronds, hexagones…) et chaque case est directement une zone.
   Ensuite : cliquer une zone (ou tracer un rectangle autour de plusieurs) pour régler couleur, marque et son ;
   effacer des cases ; dessiner une zone en plus. */

const FORMES = ['carres', 'ronds', 'hexa', 'triangles', 'losanges', 'cercle', 'bandes', 'petales', 'mosaique'];
const Ed = { carte: null, sels: [], outil: 'choisir', retour: null, histo: [], futur: [], sauve: '', dessin: null, rafPrevu: 0 };
const OUTILS = [
  { v: 'choisir', t: 'Choisir', ico: 'selection', aide: 'Clique une case, ou trace un rectangle pour en prendre plusieurs (Maj + clic : ajouter / retirer). Glisse pour déplacer.' },
  { v: 'effacer', t: 'Effacer des cases', ico: 'gomme', aide: 'Clique ou glisse sur des cases pour les retirer : tu fais ainsi la forme de plateau que tu veux.' },
  { v: 'dessiner', t: 'Dessiner une zone', ico: 'pinceau', aide: 'Dessine le contour d’une nouvelle zone en gardant le bouton appuyé : elle se ferme toute seule.' },
];

function ouvrirEditeur(carte, o = {}) {
  Ed.carte = copie(carte);
  Ed.retour = o.retour || ouvrirCartes;
  Ed.sels = []; Ed.outil = 'choisir'; Ed.histo = []; Ed.futur = []; Ed.dessin = null;
  if (!Ed.carte.zones.length) {
    Ed.carte.modele = { cle: 'carres', p: paramsDefaut('carres') };
    Ed.carte.zones = generer('carres', Ed.carte.modele.p);
  }
  Ed.sauve = JSON.stringify(Ed.carte);
  construireEditeur();
  montrerEcran('e-editeur');
}

function construireEditeur() {
  const e = $('e-editeur');
  e.textContent = '';
  Ed.svg = s('svg', { class: 'ed-svg' });
  Ed.gauche = h('div', { class: 'ed-gauche' });
  Ed.droite = h('div', { class: 'ed-droite' });
  Ed.outilsEl = h('div', { class: 'ed-outils2' });
  Ed.aideEl = h('div', { class: 'ed-aide' });
  Ed.btAnnuler = h('button', { class: 'btn rond', title: 'Annuler (Ctrl+Z)', onclick: annulerEd }, icone('annuler'));
  Ed.btRefaire = h('button', { class: 'btn rond', title: 'Refaire (Ctrl+Y)', onclick: refaireEd }, icone('refaire'));
  e.append(
    barreHaut('Carte', quitterEditeur, Ed.btAnnuler, Ed.btRefaire, h('button', { class: 'btn principal', onclick: sauverCarteEd }, icone('sauver'), 'Enregistrer')),
    h('main', { class: 'ed2' },
      Ed.gauche,
      h('div', { class: 'ed-centre' }, Ed.outilsEl, h('div', { class: 'ed-toile' }, Ed.svg), Ed.aideEl),
      Ed.droite));
  Ed.svg.addEventListener('pointerdown', basEd);
  Ed.svg.addEventListener('pointermove', bougeEd);
  Ed.svg.addEventListener('pointerup', hautEd);
  Ed.svg.addEventListener('pointercancel', hautEd);
  majOutils();
  panneauGauche();
  panneauDroit();
  rendreEd();
}
function majOutils() {
  Ed.outilsEl.textContent = '';
  for (const o of OUTILS) Ed.outilsEl.append(h('button', { class: 'outil' + (o.v === Ed.outil ? ' actif' : ''), onclick: () => { Ed.outil = o.v; majOutils(); rendreEd(); } }, icone(o.ico), o.t));
  const out = OUTILS.find((q) => q.v === Ed.outil);
  Ed.aideEl.textContent = '';
  Ed.aideEl.append(icone(out.ico), out.aide);
}

/* ---------- dessin de la toile ---------- */
function rendreEd() {
  Ed.rafPrevu = 0;
  Ed.ref = dessinerCarte(Ed.svg, Ed.carte, { symboles: true });
  for (const z of zonesChoisies()) Ed.svg.append(s('path', { class: 'sel-bord', d: geoZone(z).dFond }));
  const d = Ed.dessin;
  if (d && d.type === 'main' && d.pts.length > 1) Ed.svg.append(s('path', { class: 'trace', d: 'M' + d.pts.map((q) => q.join(' ')).join('L') }));
  if (d && d.type === 'rect') {
    const r = rectDe(d);
    Ed.svg.append(s('rect', { class: 'rect-sel', x: r.x0, y: r.y0, width: r.x1 - r.x0, height: r.y1 - r.y0, rx: 6 }));
  }
  Ed.btAnnuler.disabled = !Ed.histo.length;
  Ed.btRefaire.disabled = !Ed.futur.length;
}
function bientot() { if (!Ed.rafPrevu) Ed.rafPrevu = requestAnimationFrame(rendreEd); }
const zonesChoisies = () => Ed.carte.zones.filter((z) => Ed.sels.includes(z.id));
function nettoyerSels() { Ed.sels = Ed.sels.filter((id) => Ed.carte.zones.some((z) => z.id === id)); }
const rectDe = (d) => ({ x0: Math.min(d.p0[0], d.p1[0]), y0: Math.min(d.p0[1], d.p1[1]), x1: Math.max(d.p0[0], d.p1[0]), y1: Math.max(d.p0[1], d.p1[1]) });

/* ---------- historique ---------- */
const etatEd = () => JSON.stringify({ zones: Ed.carte.zones, modele: Ed.carte.modele || null });
function memoriser() {
  Ed.histo.push(etatEd());
  if (Ed.histo.length > 80) Ed.histo.shift();
  Ed.futur = [];
}
function restaurer(txt) {
  const o = JSON.parse(txt);
  Ed.carte.zones = o.zones; Ed.carte.modele = o.modele;
  nettoyerSels();
  rendreEd(); panneauGauche(); panneauDroit();
}
function annulerEd() { if (Ed.histo.length) { Ed.futur.push(etatEd()); restaurer(Ed.histo.pop()); } }
function refaireEd() { if (Ed.futur.length) { Ed.histo.push(etatEd()); restaurer(Ed.futur.pop()); } }

/* ---------- pointeur ---------- */
function pointEd(ev) {
  const m = Ed.svg.getScreenCTM();
  if (!m) return [0, 0];
  const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
  return [borner(p.x, 0, CARTE_L), borner(p.y, 0, CARTE_H)];
}
function basEd(ev) {
  if (ev.button !== 0) return;
  const p = pointEd(ev);
  try { Ed.svg.setPointerCapture(ev.pointerId); } catch (e) { /* pointeur déjà relâché */ }
  if (Ed.outil === 'choisir') {
    const hit = zoneSous(Ed.carte, p[0], p[1]);
    if (!hit) {
      /* sur le vide : rectangle de sélection (avec Maj, il s'ajoute à ce qui est déjà choisi) */
      Ed.dessin = { type: 'rect', p0: p, p1: p, base: ev.shiftKey ? Ed.sels.slice() : [] };
    } else if (ev.shiftKey) {
      const i = Ed.sels.indexOf(hit.z.id);
      if (i >= 0) Ed.sels.splice(i, 1); else Ed.sels.push(hit.z.id);
    } else {
      if (!Ed.sels.includes(hit.z.id)) Ed.sels = [hit.z.id];
      const orig = {};
      for (const z of zonesChoisies()) orig[z.id] = copie(z.parts);
      Ed.dessin = { type: 'deplacer', p0: p, orig, bouge: false };
    }
    rendreEd(); panneauDroit();
  } else if (Ed.outil === 'effacer') {
    memoriser();
    Ed.dessin = { type: 'effacer', touche: false };
    effacerSous(p);
  } else {
    Ed.dessin = { type: 'main', pts: [p] };
  }
}
function bougeEd(ev) {
  const d = Ed.dessin;
  if (!d) return;
  const p = pointEd(ev);
  if (d.type === 'deplacer') {
    const dx = Math.round(p[0] - d.p0[0]), dy = Math.round(p[1] - d.p0[1]);
    if (!d.bouge && Math.hypot(dx, dy) < 5) return;
    if (!d.bouge) { memoriser(); d.bouge = true; }
    for (const z of zonesChoisies()) if (d.orig[z.id]) z.parts = d.orig[z.id].map((pp) => pp.map((q) => [q[0] + dx, q[1] + dy]));
    bientot();
  } else if (d.type === 'rect') {
    d.p1 = p;
    const r = rectDe(d);
    const dedans = Ed.carte.zones.filter((z) => { const b = geoZone(z).bb; return b.x1 >= r.x0 && b.x0 <= r.x1 && b.y1 >= r.y0 && b.y0 <= r.y1; }).map((z) => z.id);
    Ed.sels = [...new Set(d.base.concat(dedans))];
    bientot();
  } else if (d.type === 'effacer') effacerSous(p);
  else if (d.type === 'main') {
    const der = d.pts[d.pts.length - 1];
    if (Math.hypot(p[0] - der[0], p[1] - der[1]) > 3) { d.pts.push(p); bientot(); }
  }
}
function hautEd() {
  const d = Ed.dessin;
  Ed.dessin = null;
  if (!d) return;
  if (d.type === 'effacer' && !d.touche) Ed.histo.pop();
  if (d.type === 'rect') {
    const r = rectDe(d);
    if (r.x1 - r.x0 < 4 && r.y1 - r.y0 < 4) Ed.sels = d.base; /* simple clic sur le vide : on lâche la sélection */
  }
  if (d.type === 'main') {
    const pts = simplifier(d.pts, 2.5).map((q) => [arrondi1(q[0]), arrondi1(q[1])]);
    if (pts.length >= 3 && Math.abs(aire(pts)) > 300) {
      if (Ed.carte.zones.length >= MAX_ZONES) annonce(MAX_ZONES + ' zones au maximum', 'croix');
      else {
        memoriser();
        const zs = Ed.carte.zones, couleurs = new Set(zs.map((z) => z.couleur));
        const z = nouvelleZone([pts], zs.length, Math.max(zs.length + 1, 16));
        z.couleur = PALETTE.find((c) => !couleurs.has(c)) || z.couleur;
        z.note = noteGamme(5 + (zs.length % 20));
        zs.push(z);
        Ed.sels = [z.id];
      }
    }
  }
  rendreEd(); panneauGauche(); panneauDroit();
}
function effacerSous(p) {
  const hit = zoneSous(Ed.carte, p[0], p[1]);
  if (!hit) return;
  Ed.carte.zones = Ed.carte.zones.filter((q) => q !== hit.z);
  nettoyerSels();
  Ed.dessin.touche = true;
  bientot();
}

/* ---------- panneau de gauche : nom et forme des cases ---------- */
function panneauGauche() {
  const g = Ed.gauche, carte = Ed.carte;
  g.textContent = '';
  const nom = h('input', { class: 'champ', type: 'text', maxlength: 30, value: carte.nom, placeholder: 'Nom de la carte' });
  nom.addEventListener('input', () => { carte.nom = nom.value; });
  const m = carte.modele;
  const formes = h('div', { class: 'formes' });
  for (const cle of FORMES) formes.append(h('button', { class: 'forme' + (m && m.cle === cle ? ' actif' : ''), onclick: () => {
    memoriser();
    carte.modele = { cle, p: paramsDefaut(cle) };
    refaireCases();
  } }, icone(GENERATEURS[cle].ico), GENERATEURS[cle].nom));
  g.append(h('label', { class: 'pile-l' }, h('span', { class: 'lib' }, 'Nom'), nom), h('span', { class: 'lib' }, 'Forme des cases'), formes);
  if (m) {
    for (const q of GENERATEURS[m.cle].params) {
      const change = (v) => { memoriser(); m.p[q.k] = v; refaireCases(false); };
      if (q.choix) g.append(choix({ libelle: q.nom, valeur: m.p[q.k], options: q.choix.map((t, i) => ({ v: q.min + i, t })), change }));
      else g.append(pas({ libelle: q.nom, valeur: m.p[q.k], min: q.min, max: q.max, pas: q.pas || 1, libre: [q.min, q.max * 3], format: (v) => v + (q.unite || ''), change }));
    }
  }
  g.append(h('p', { class: 'doux' }, texteNbZones()));
}
const texteNbZones = () => Ed.carte.zones.length + ' zones' + (Ed.carte.zones.length < 2 ? ' — il en faut au moins 2' : '');
/* refait toutes les cases ; les réglages des zones (couleur, marque, son) sont gardés case par case */
function refaireCases(panneau = true) {
  const m = Ed.carte.modele, anciennes = Ed.carte.zones;
  const nv = generer(m.cle, m.p);
  nv.forEach((z, i) => {
    const a = anciennes[i];
    if (a) for (const k of ['id', 'couleur', 'symbole', 'texte', 'son', 'note', 'nom']) z[k] = a[k];
  });
  Ed.carte.zones = nv;
  nettoyerSels();
  rendreEd();
  if (panneau) panneauGauche();
  else Ed.gauche.lastChild.textContent = texteNbZones();
  panneauDroit();
}

/* ---------- panneau de droite : les zones choisies, ou toute la carte ---------- */
function panneauDroit() {
  const p = Ed.droite, carte = Ed.carte, zs = zonesChoisies();
  p.textContent = '';
  const modif = (f) => { memoriser(); f(); rendreEd(); panneauDroit(); };
  if (zs.length) {
    const z = zs[0], une = zs.length === 1;
    let tete;
    if (une) {
      const nom = h('input', { class: 'champ', type: 'text', maxlength: 24, value: z.nom, placeholder: nomZone(carte, z) });
      nom.addEventListener('change', () => { memoriser(); z.nom = nom.value.trim(); });
      tete = h('div', { class: 'zone-tete' }, h('span', { class: 'zone-pastille', style: `--c:${z.couleur}` }, marquePuce(z)), nom);
    } else {
      tete = h('div', { class: 'zone-tete' }, h('span', { class: 'zone-pastille multi' }, icone('zones')), h('b', null, zs.length + ' zones choisies'));
    }
    const coul = h('div', { class: 'nuancier' }, PALETTE.map((c) => h('button', { class: 'nuance' + (une && c === z.couleur ? ' actif' : ''), style: `--c:${c}`, title: c, onclick: () => modif(() => { zs.forEach((q) => { q.couleur = c; }); }) })));
    const libre = h('input', { type: 'color', class: 'nuance-libre', value: z.couleur, title: 'Autre couleur' });
    libre.addEventListener('change', () => modif(() => { zs.forEach((q) => { q.couleur = libre.value; }); }));
    coul.append(libre);
    const memeMarque = zs.every((q) => q.symbole === z.symbole && (q.texte || '') === (z.texte || ''));
    const marqueTxt = !memeMarque ? 'Différentes' : z.texte ? '« ' + z.texte + ' »' : z.symbole ? SYMBOLES[z.symbole]?.[0] : 'Aucune';
    const memeSon = zs.every((q) => sonZone(q) === sonZone(z) && q.note === z.note);
    p.append(tete,
      h('span', { class: 'lib' }, 'Couleur'), coul,
      h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Marque'),
        h('button', { class: 'btn', onclick: () => choisirMarque(z, (o) => modif(() => { zs.forEach((q) => { q.symbole = o.symbole; q.texte = o.texte; }); })) },
          memeMarque && !z.texte && z.symbole ? symboleSvg(z.symbole) : icone(z.texte && memeMarque ? 'modifier' : 'etoile'), h('span', { class: 'coupe' }, marqueTxt))),
      une ? sonDirect(z, modif) : h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Son'),
        h('button', { class: 'btn', onclick: () => choisirSon(z, (son, note) => modif(() => { zs.forEach((q) => { q.son = son; if (note !== null) q.note = note; }); }), true) },
          icone('son'), memeSon ? INSTRUMENTS[sonZone(z)] + (sansSon(z) ? '' : ' · ' + nomNote(z.note)) : 'Différents')),
      h('div', { class: 'rangee' },
        h('button', { class: 'btn', onclick: () => { Ed.sels = []; rendreEd(); panneauDroit(); } }, icone('vrai'), 'Terminé'),
        h('button', { class: 'btn danger', onclick: () => modif(() => { carte.zones = carte.zones.filter((q) => !zs.includes(q)); Ed.sels = []; panneauGauche(); }) }, icone('corbeille'), 'Supprimer')));
    return;
  }
  const fonds = h('div', { class: 'nuancier' }, FONDS.map((c) => h('button', { class: 'nuance' + (c === carte.fond ? ' actif' : ''), style: `--c:${c}`, onclick: () => { carte.fond = c; rendreEd(); panneauDroit(); } })));
  const groupe = (f) => { memoriser(); f(carte); rendreEd(); panneauDroit(); };
  p.append(
    h('p', { class: 'astuce' }, icone('info'), h('span', null, 'Clique une case, ou trace un rectangle autour de plusieurs, pour régler couleur, marque et son.')),
    h('span', { class: 'lib' }, 'Fond'), fonds,
    h('span', { class: 'lib' }, 'Marques sur toutes les zones'),
    h('div', { class: 'marques-auto' }, [['aucune', 'Aucune'], ['symboles', 'Symboles'], ['numeros', '1 2 3'], ['lettres', 'A B C']].map(([v, t]) =>
      h('button', { class: 'btn' + (sorteMarques(carte) === v ? ' actif' : ''), onclick: () => groupe((k) => marquesAuto(k, v)) }, t))),
    h('div', { class: 'rangee col' },
      h('button', { class: 'btn', onclick: () => { Ed.sels = carte.zones.map((z) => z.id); rendreEd(); panneauDroit(); } }, icone('selection'), 'Choisir toutes les zones'),
      h('button', { class: 'btn', onclick: () => groupe(notesAuto) }, icone('note'), 'Notes en gamme'),
      h('button', { class: 'btn', onclick: () => groupe(recolorerAuto) }, icone('soleil'), 'Couleurs automatiques')));
}
/* son d'une seule zone, réglé directement dans le panneau : instrument + hauteur (chaque zone a le sien) */
function sonDirect(z, modif) {
  const ecouter = () => Son.note(z.note, 0.45, sonZone(z));
  const grille = h('div', { class: 'sons-direct' });
  for (const k in INSTRUMENTS) grille.append(h('button', { class: 'btn' + (k === sonZone(z) ? ' actif' : ''), onclick: () => { modif(() => { z.son = k; }); ecouter(); } }, INSTRUMENTS[k]));
  const note = (d) => { modif(() => { z.note = borner(z.note + d, 36, 96); }); ecouter(); };
  return h('div', { class: 'pile-l' },
    h('span', { class: 'lib' }, 'Son de cette zone'), grille,
    sansSon(z) ? null : h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Hauteur'),
      h('div', { class: 'pas' },
        h('button', { class: 'btn rond petit', title: 'Plus grave', onclick: () => note(-1) }, '−'),
        h('button', { class: 'btn note-val', title: 'Écouter / choisir sur le clavier', onclick: () => choisirSon(z, (son, n) => modif(() => { z.son = son; z.note = n; })) }, nomNote(z.note)),
        h('button', { class: 'btn rond petit', title: 'Plus aigu', onclick: () => note(1) }, '+'))));
}
function sorteMarques(carte) {
  const zs = carte.zones;
  if (zs.every((z) => !z.symbole && !z.texte)) return 'aucune';
  if (zs.every((z, i) => z.texte === String(i + 1))) return 'numeros';
  if (zs.every((z, i) => z.texte === lettreRang(i))) return 'lettres';
  if (zs.every((z) => z.symbole && !z.texte)) return 'symboles';
  return null;
}

/* ---------- fenêtres de choix ---------- */
/* marque d'une ou plusieurs zones : rien, un texte écrit au clavier, ou un symbole */
function choisirMarque(z, f) {
  const champ = h('input', { class: 'champ', type: 'text', maxlength: TEXTE_MAX, value: z.texte || '', placeholder: 'Un mot, une lettre, un chiffre…' });
  const apercuTxt = h('span', { class: 'marque-apercu', style: `--c:${z.couleur}` });
  const majApercu = () => { apercuTxt.textContent = champ.value.trim() || 'Aa'; apercuTxt.classList.toggle('vide', !champ.value.trim()); };
  majApercu();
  champ.addEventListener('input', majApercu);
  const valider = () => { const t = champ.value.trim(); fen.fermer(); f(t ? { symbole: '', texte: t } : { symbole: z.symbole, texte: '' }); };
  champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
  const g = h('div', { class: 'grille-symboles' });
  for (const k of ORDRE_SYMBOLES) g.append(h('button', { class: 'sym-choix' + (k === z.symbole && !z.texte ? ' actif' : ''), title: SYMBOLES[k][0], onclick: () => { fen.fermer(); f({ symbole: k, texte: '' }); } }, symboleSvg(k), h('span', null, SYMBOLES[k][0])));
  const fen = fenetre({ titre: 'Marque de la zone', symbole: 'etoile', large: true, corps: h('div', { class: 'pile' },
    h('span', { class: 'lib' }, 'Écrire dans la zone'),
    h('div', { class: 'ligne-texte' }, apercuTxt, champ, h('button', { class: 'btn principal', onclick: valider }, icone('vrai'), 'Mettre ce texte')),
    h('span', { class: 'lib' }, 'Ou un symbole'), g),
  boutons: [{ t: 'Aucune marque', ico: 'croix', f: () => f({ symbole: '', texte: '' }) }, { t: 'Fermer' }] });
  setTimeout(() => champ.focus(), 50);
}
/* son d'une zone : instrument + hauteur, avec écoute ; pour plusieurs zones, garder leurs hauteurs est possible */
function choisirSon(z, f, plusieurs = false) {
  let son = sonZone(z), note = z.note, garderNotes = plusieurs;
  const ecouter = () => Son.note(note, 0.45, son);
  const instr = h('div', { class: 'grille-sons' });
  const majInstr = () => {
    instr.textContent = '';
    for (const k in INSTRUMENTS) instr.append(h('button', { class: 'sym-choix' + (k === son ? ' actif' : ''), onclick: () => { son = k; majInstr(); ecouter(); } }, icone(k === 'aucun' ? 'croix' : 'son'), h('span', null, INSTRUMENTS[k])));
  };
  majInstr();
  const val = h('span', { class: 'pas-val cliquable', onclick: ecouter });
  const clavier = h('div', { class: 'clavier' });
  const majNote = () => {
    val.textContent = garderNotes ? 'Gardées' : nomNote(note);
    clavier.querySelectorAll('button').forEach((b) => b.classList.toggle('actif', !garderNotes && +b.dataset.m === note));
  };
  const bouger = (d) => { garderNotes = false; note = borner(note + d, 36, 96); majNote(); ecouter(); };
  for (let m = 48; m <= 84; m++) {
    if ([1, 3, 6, 8, 10].includes(m % 12)) continue;
    clavier.append(h('button', { class: 'touche-blanche', 'data-m': m, title: nomNote(m), onclick: () => { garderNotes = false; note = m; majNote(); ecouter(); } }, m % 12 === 0 ? String(Math.floor(m / 12) - 1) : ''));
  }
  majNote();
  fenetre({ titre: plusieurs ? 'Son des zones choisies' : 'Son de la zone', symbole: 'son', large: true, corps: h('div', { class: 'pile' },
    h('span', { class: 'lib' }, 'Instrument'), instr,
    h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, plusieurs ? 'Hauteur (clique une touche pour la même partout)' : 'Hauteur (clique pour écouter)'),
      h('div', { class: 'pas' },
        h('button', { class: 'btn', onclick: () => bouger(-12) }, '− octave'),
        h('button', { class: 'btn rond petit', onclick: () => bouger(-1) }, '−'), val,
        h('button', { class: 'btn rond petit', onclick: () => bouger(1) }, '+'),
        h('button', { class: 'btn', onclick: () => bouger(12) }, '+ octave'))),
    clavier),
  boutons: [{ t: 'Annuler' }, { t: 'Écouter', ico: 'jouer', garder: true, f: ecouter }, { t: 'Valider', ico: 'vrai', principal: true, f: () => f(son, garderNotes ? null : note) }] });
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
  Ed.sauve = JSON.stringify(k);
  sauverDonnees();
  annonce('Carte enregistrée');
  Ed.retour(enreg);
  return true;
}
function quitterEditeur() {
  if (JSON.stringify(Ed.carte) === Ed.sauve) { Ed.retour(null); return; }
  fenetre({ titre: 'Quitter ?', symbole: 'info', corps: h('p', null, 'Cette carte a des changements non enregistrés.'), boutons: [
    { t: 'Rester' },
    { t: 'Quitter sans enregistrer', danger: true, f: () => Ed.retour(null) },
    { t: 'Enregistrer', ico: 'sauver', principal: true, f: () => sauverCarteEd() }] });
}

/* clavier dans l'éditeur : annuler, refaire, tout choisir, supprimer les zones choisies */
document.addEventListener('keydown', (e) => {
  if (!$('e-editeur').classList.contains('actif') || pileFenetres.length) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z' && !e.shiftKey) { e.preventDefault(); annulerEd(); return; }
  if ((e.ctrlKey || e.metaKey) && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); refaireEd(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'a') { e.preventDefault(); Ed.sels = Ed.carte.zones.map((z) => z.id); rendreEd(); panneauDroit(); return; }
  if (e.key === 'Escape' && Ed.sels.length) { Ed.sels = []; rendreEd(); panneauDroit(); return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && Ed.sels.length) {
    e.preventDefault();
    memoriser();
    Ed.carte.zones = Ed.carte.zones.filter((q) => !Ed.sels.includes(q.id));
    Ed.sels = [];
    rendreEd(); panneauGauche(); panneauDroit();
  }
});
