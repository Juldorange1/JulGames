'use strict';
/* Lueurs — écran de réglage d'une configuration (règles, zones actives, ordre fixé des lumières) */

const Reglage = { cfg: null, original: null, onglet: 'manches', clic: 'actives', retour: null, minuteur: 0, sauve: '' };

function ouvrirReglage(cfg, o = {}) {
  let c;
  if (cfg) {
    c = completerConfig(copie(cfg));
    Reglage.original = cfg;
  } else {
    const derniere = D.cartes[D.cartes.length - 1];
    c = completerConfig({ id: uid('c'), nom: 'Ma configuration', carte: o.carte || (derniere ? derniere.id : null) });
    Reglage.original = null;
  }
  if (!trouverCarte(c.carte)) c.carte = null;
  Reglage.cfg = c;
  Reglage.onglet = 'manches';
  Reglage.retour = o.retour || ouvrirConfigs;
  Reglage.sauve = Reglage.original ? JSON.stringify(c) : '';
  afficherReglage();
}

function afficherReglage() {
  const R = Reglage, c = R.cfg, carte = trouverCarte(c.carte);
  const e = $('e-reglage');
  e.textContent = '';
  const nom = h('input', { class: 'champ-nom', type: 'text', maxlength: 40, value: c.nom, placeholder: 'Nom de la configuration' });
  nom.addEventListener('input', () => { c.nom = nom.value; });
  R.svg = s('svg', { class: 'rg-svg' });
  R.panneau = h('div', { class: 'rg-panneau' });
  e.append(
    barreHaut('Configuration', quitterReglage,
      h('button', { class: 'btn', onclick: () => sauverReglage() }, icone('sauver'), 'Enregistrer'),
      h('button', { class: 'btn principal', onclick: () => { if (sauverReglage()) lancerConfig(trouverConfig(c.id)); } }, icone('jouer'), 'Jouer')),
    h('main', { class: 'rg' },
      h('div', { class: 'rg-g' },
        nom,
        carte ? h('div', { class: 'rg-plateau' }, R.svg) : h('div', { class: 'rg-plateau vide' },
          h('p', null, 'Cette configuration n’a pas encore de carte.'),
          h('div', { class: 'rangee' },
            h('button', { class: 'btn principal', onclick: nouvelleCarteReglage }, icone('plus'), 'Créer une carte'),
            D.cartes.length ? h('button', { class: 'btn', onclick: choisirCarte }, icone('liste'), 'Choisir une carte') : null)),
        carte ? h('div', { class: 'rg-carte' },
          h('span', { class: 'rg-carte-nom cliquable', onclick: () => detailCarte(carte) }, icone('carte'), carte.nom, h('span', { class: 'doux' }, ' — ' + carte.zones.length + ' zones')),
          h('button', { class: 'btn', onclick: choisirCarte }, icone('liste'), 'Changer'),
          h('button', { class: 'btn', onclick: modifierCarteReglage }, icone('modifier'), 'Modifier la carte')) : null),
      h('div', { class: 'rg-d' },
        onglets([
          { v: 'manches', t: 'Manches', ico: 'ampoule' }, { v: 'vies', t: 'Vies', ico: 'coeur' }, { v: 'chronos', t: 'Chronos', ico: 'chrono' },
          { v: 'lumieres', t: 'Lumières', ico: 'soleil' }, { v: 'zones', t: 'Zones', ico: 'zones' }, { v: 'variantes', t: 'Variantes', ico: 'de' }],
        R.onglet, (v) => { R.onglet = v; remplirPanneau(); majPlateauReglage(); }),
        R.panneau)));
  R.svg.addEventListener('pointerdown', clicPlateauReglage);
  remplirPanneau();
  majPlateauReglage();
 
  montrerEcran('e-reglage');
}

function changer(k, v, plateau = false) {
  Reglage.cfg[k] = v;
 
  if (plateau) majPlateauReglage();
}
/* ---------- plateau d'aperçu (cliquable) ---------- */
function majPlateauReglage() {
  const R = Reglage, c = R.cfg, carte = trouverCarte(c.carte);
  if (!carte) return;
  const actives = c.zonesActives && c.zonesActives.length ? new Set(zonesActivesDe(c, carte)) : null;
  R.ref = dessinerCarte(R.svg, carte, { actives, symboles: c.symboles, tournant: !!c.rotation });
  if (c.sequence && c.sequence.length) {
    const pos = {};
    c.sequence.forEach((id, i) => { (pos[id] = pos[id] || []).push(i + 1); });
    for (const z of carte.zones) {
      if (!pos[z.id]) continue;
      const g = geoZone(z), liste = pos[z.id];
      const txt = liste.slice(0, 3).join(' ') + (liste.length > 3 ? ' +' + (liste.length - 3) : '');
      R.ref.groupe.append(s('text', { class: 'num-seq', x: g.pole.x, y: g.pole.y + Math.min(g.pole.r * 0.62, 46) + 34, 'text-anchor': 'middle' }, txt));
    }
  }
}
function clicPlateauReglage(ev) {
  const R = Reglage, c = R.cfg, carte = trouverCarte(c.carte);
  if (!carte || ev.target.classList.contains('z-bord')) return;
  const zg = ev.target.closest('.zone');
  if (!zg) return;
  const id = zg.dataset.id, z = carte.zones.find((q) => q.id === id);
  if (R.onglet === 'zones') {
    const mode = c.zonesActives && c.sequence ? R.clic : c.sequence ? 'sequence' : c.zonesActives ? 'actives' : null;
    if (mode === 'actives') {
      const set = new Set(c.zonesActives);
      if (set.has(id)) set.delete(id); else set.add(id);
      c.zonesActives = carte.zones.map((q) => q.id).filter((q) => set.has(q));
      majPlateauReglage(); remplirPanneau();
      return;
    }
    if (mode === 'sequence') {
      if (c.sequence.length >= 60) { annonce('60 lumières au maximum', 'croix'); return; }
      c.sequence.push(id);
      majPlateauReglage(); remplirPanneau();
    }
  }
  etatZone(R.ref, id, 'allume');
  Son.note(z.note, 0.28, sonZone(z));
  setTimeout(() => { if (R.ref.zones[id]) etatZone(R.ref, id, 'repos'); }, 260);
}

/* ---------- panneau des règles ---------- */
const formatS = (v) => (v ? String(v).replace('.', ',') + ' s' : 'Non');
function remplirPanneau() {
  const R = Reglage, c = R.cfg, carte = trouverCarte(c.carte), p = R.panneau;
  p.textContent = '';
  const o = R.onglet;
  if (o === 'manches') {
    p.append(
      pas({ libelle: 'Lumières au départ', valeur: c.depart, min: 1, max: 30, libre: [1, 999], format: (v) => v + (v > 1 ? ' lumières' : ' lumière'), change: (v) => changer('depart', v), info: 'Longueur de la toute première séquence. 1 = on commence avec une seule lumière.' }),
      pas({ libelle: 'Ajout par manche', valeur: c.ajout, min: 1, max: 5, libre: [1, 99], format: (v) => '+' + v + ' / manche', change: (v) => changer('ajout', v), info: 'Nombre de lumières ajoutées à chaque manche réussie.' }),
      choix({ libelle: 'Séquence', valeur: c.generation, options: [{ v: 'ajout', t: 'On ajoute à la fin' }, { v: 'nouvelle', t: 'Toute neuve' }], change: (v) => changer('generation', v), info: 'On ajoute à la fin : la séquence garde ses lumières et en gagne une (classique). Toute neuve : une séquence complètement nouvelle est tirée à chaque manche (bien plus dur).' }),
      choix({ libelle: 'Même zone deux fois de suite', valeur: c.repetition, options: [{ v: 'oui', t: 'Permis' }, { v: 'non', t: 'Interdit' }], change: (v) => changer('repetition', v), info: 'Interdit : une zone ne s’allume jamais deux fois d’affilée.' }));
  } else if (o === 'vies') {
    p.append(
      pas({ libelle: 'Vies', valeur: c.pv, min: 1, max: 10, libre: [1, 999], format: (v) => v + (v > 1 ? ' vies' : ' vie'), change: (v) => changer('pv', v), info: 'Nombre d’erreurs permises. Chaque erreur (mauvaise zone ou chrono dépassé) coûte une vie.' }),
      choix({ libelle: 'Après une erreur', valeur: c.apresErreur, options: [{ v: 'meme', t: 'Même séquence' }, { v: 'nouvelle', t: 'Nouvelle séquence' }], change: (v) => changer('apresErreur', v), info: 'Ce qui est rejoué quand il reste des vies : la même séquence, ou une nouvelle de la même longueur.' }),
      pas({ libelle: 'Revoir la séquence', valeur: c.rappels, min: 0, max: 10, libre: [0, 999], format: (v) => (v ? v + ' fois' : 'Jamais'), change: (v) => changer('rappels', v), info: 'Nombre de fois par partie où tu peux appuyer sur « Revoir » (ou Espace) pour revoir la séquence pendant ton tour. Il faut alors la refaire depuis le début.' }),
      pas({ libelle: 'Indice', valeur: c.aide, valeurs: [0, 1, 1.5, 2, 3, 4, 5], libre: [0, 999], entier: false, format: (v) => (v ? 'indice après ' + String(v).replace('.', ',') + ' s' : 'Non'), change: (v) => changer('aide', v), info: 'Si tu hésites trop longtemps, la bonne zone clignote doucement. Tu peux taper le nombre exact de secondes.' }));
  } else if (o === 'chronos') {
    p.append(
      pas({ libelle: 'Temps par appui', valeur: c.chronoAppui, valeurs: [0, 1, 1.5, 2, 2.5, 3, 4, 5, 7, 10, 15], libre: [0, 9999], entier: false, format: formatS, change: (v) => changer('chronoAppui', v), info: 'Temps maximum entre deux appuis pendant ton tour (et avant le premier). Une barre le montre en haut.' }),
      pas({ libelle: 'Temps par manche', valeur: c.chronoManche, valeurs: [0, 5, 10, 15, 20, 30, 45, 60, 90, 120], libre: [0, 9999], entier: false, format: formatS, change: (v) => changer('chronoManche', v), info: 'Temps maximum pour reproduire toute la séquence d’une manche.' }),
      pas({ libelle: 'Chrono de partie', valeur: c.chronoPartie, valeurs: [0, 30, 60, 90, 120, 180, 300, 600], libre: [0, 99999], format: (v) => (v ? formatDuree(v) : 'Non'), change: (v) => changer('chronoPartie', v), info: 'Durée totale de la partie. À zéro, la partie s’arrête et ton meilleur enchaînement compte.' }));
  } else if (o === 'lumieres') {
    const montrer = c.lumiere && c.son ? 'tout' : c.lumiere ? 'lumiere' : 'son';
    p.append(
      pas({ libelle: 'Vitesse', valeur: c.vitesse, valeurs: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5, 10], libre: [0.05, 100], entier: false, format: (v) => '×' + String(v).replace('.', ','), change: (v) => changer('vitesse', v), info: 'Vitesse à laquelle les lumières s’allument pendant la démonstration. ×1 : chaque lumière reste allumée 0,82 s, calme. ×2 : deux fois plus vite. Tu peux taper n’importe quelle valeur (ex. 1,3 ou 0,1).' }),
      pas({ libelle: 'Accélération', valeur: c.acceleration, min: 0, max: 10, libre: [0, 99], entier: false, format: (v) => (v ? v + ' % par manche' : 'Aucune'), change: (v) => changer('acceleration', v), info: 'La démonstration devient un peu plus rapide à chaque manche.' }),
      choix({ libelle: 'Pendant la démonstration', valeur: montrer, options: [{ v: 'tout', t: 'Lumière + son' }, { v: 'lumiere', t: 'Lumière' }, { v: 'son', t: 'Son seul' }], change: (v) => { c.lumiere = v !== 'son'; c.son = v !== 'lumiere'; }, info: 'Son seul : les zones ne s’allument pas, il faut reconnaître les notes. Tes propres appuis s’allument toujours.' }),
      choix({ libelle: 'Symboles sur les zones', valeur: c.symboles, options: [{ v: true, t: 'Affichés' }, { v: false, t: 'Cachés' }], change: (v) => changer('symboles', v, true), info: 'Les symboles aident à reconnaître les zones sans se fier aux couleurs.' }));
  } else if (o === 'zones') {
    if (!carte) { p.append(h('p', { class: 'astuce' }, icone('info'), h('span', null, 'Choisis ou crée d’abord une carte : tu pourras ensuite choisir ses zones et l’ordre des lumières.'))); return; }
    const ids = carte.zones.map((z) => z.id);
    p.append(choix({ libelle: 'Zones qui s’allument', valeur: c.zonesActives ? 'choix' : 'toutes', options: [{ v: 'toutes', t: 'Toutes' }, { v: 'choix', t: 'Choisies' }],
      change: (v) => { c.zonesActives = v === 'choix' ? ids.slice() : null; R.clic = 'actives'; majPlateauReglage(); remplirPanneau(); },
      info: 'Choisies : seules les zones que tu sélectionnes sur le plateau s’allument et répondent ; les autres restent éteintes en décor.' }));
    if (c.zonesActives) {
      const n = zonesActivesDe(c, carte).length;
      p.append(h('div', { class: 'astuce' }, icone('info'), h('span', null, n + ' / ' + ids.length + ' zones actives. Clique sur le plateau pour en ajouter ou en retirer (2 au minimum).')),
        h('div', { class: 'rangee' },
          h('button', { class: 'btn', onclick: () => { c.zonesActives = ids.slice(); majPlateauReglage(); remplirPanneau(); } }, 'Toutes'),
          h('button', { class: 'btn', onclick: () => { c.zonesActives = ids.filter((id) => !c.zonesActives.includes(id)); majPlateauReglage(); remplirPanneau(); } }, 'Inverser')));
    }
    p.append(choix({ libelle: 'Ordre des lumières', valeur: c.sequence ? 'fixe' : c.garde ? 'garde' : 'hasard', options: [{ v: 'hasard', t: 'Au hasard' }, { v: 'garde', t: 'Tiré une fois' }, { v: 'fixe', t: 'Fixé par toi' }],
      change: (v) => { c.sequence = v === 'fixe' ? [] : null; c.garde = v === 'garde'; c.graine = 0; R.clic = 'sequence'; majPlateauReglage(); remplirPanneau(); },
      info: 'Au hasard : chaque partie tire une nouvelle séquence. Tiré une fois : l’ordre est tiré au hasard à ta première partie, puis c’est le même à chaque fois que tu rejoues. Fixé : tu choisis l’ordre exact en cliquant les zones ; la manche 1 montre la 1re lumière, la manche 2 les deux premières, etc.' }));
    if (c.garde && !c.sequence) p.append(h('div', { class: 'astuce' }, icone('info'), h('span', null, c.graine ? 'L’ordre est déjà tiré : il sera le même à chaque partie.' : 'L’ordre sera tiré à ta première partie, puis gardé.')),
      c.graine ? h('div', { class: 'rangee' }, h('button', { class: 'btn', onclick: () => { c.graine = 0; remplirPanneau(); } }, icone('de'), 'Nouveau tirage')) : null);
    if (c.sequence) {
      const puc = h('div', { class: 'seq' });
      const max = 22;
      c.sequence.slice(0, max).forEach((id, i) => {
        const z = carte.zones.find((q) => q.id === id);
        if (z) puc.append(h('span', { class: 'seq-p', style: `--c:${z.couleur}`, title: (i + 1) + '. ' + nomZone(carte, z) }, marquePuce(z)));
      });
      if (c.sequence.length > max) puc.append(h('span', { class: 'seq-p plus' }, '+' + (c.sequence.length - max)));
      if (!c.sequence.length) puc.append(h('span', { class: 'doux' }, 'Clique les zones du plateau dans l’ordre.'));
      p.append(puc, h('div', { class: 'rangee' },
        h('button', { class: 'btn', disabled: !c.sequence.length, onclick: () => { c.sequence.pop(); majPlateauReglage(); remplirPanneau(); } }, icone('annuler'), 'Retirer'),
        h('button', { class: 'btn', disabled: !c.sequence.length, onclick: () => { c.sequence = []; majPlateauReglage(); remplirPanneau(); } }, icone('corbeille'), 'Vider'),
        h('button', { class: 'btn', disabled: !c.sequence.length, onclick: ecouterSequence }, icone('jouer'), 'Écouter')),
      choix({ libelle: 'Une fois l’ordre fini', valeur: c.apresSequence, options: [{ v: 'aleatoire', t: 'Suite au hasard' }, { v: 'victoire', t: 'Victoire' }], change: (v) => changer('apresSequence', v),
        info: 'Suite au hasard : la partie continue avec des lumières tirées au sort. Victoire : réussir tout ton ordre gagne la partie.' }));
    }
    if (c.zonesActives && c.sequence) p.append(choix({ libelle: 'Un clic sur le plateau', valeur: R.clic, options: [{ v: 'actives', t: 'Choisit les zones' }, { v: 'sequence', t: 'Ajoute à l’ordre' }], change: (v) => { R.clic = v; } }));
  } else if (o === 'variantes') {
    p.append(
      choix({ libelle: 'Ordre à reproduire', valeur: c.ordre, options: [{ v: 'normal', t: 'Normal' }, { v: 'inverse', t: 'À l’envers' }], change: (v) => changer('ordre', v), info: 'À l’envers : il faut refaire la séquence de la dernière lumière à la première.' }),
      choix({ libelle: 'Brouillage', valeur: c.brouillage, options: [{ v: false, t: 'Non' }, { v: true, t: 'Oui' }], change: (v) => changer('brouillage', v), info: 'Avant chaque manche, les couleurs, symboles et sons changent de place. La séquence suit les couleurs : retiens les couleurs, pas les positions.' }),
      pas({ libelle: 'Plateau tournant', valeur: c.rotation, valeurs: [0, 0.5, 1, 1.5, 2, 3, 5, 10], libre: [-1000, 1000], entier: false, format: (v) => (v ? '×' + String(v).replace('.', ',') + ' (' + String(Math.round(v * 60) / 10).replace('.', ',') + '°/s)' : 'Non'),
        change: (v) => { const avant = !!c.rotation; changer('rotation', v, avant !== !!v); },
        info: 'Le plateau tourne pendant toute la partie : les zones se déplacent, leur forme cliquable aussi. ×1 = 6 degrés par seconde. Tape n’importe quelle valeur, même extrême (×10, ×50…) ; une valeur négative tourne dans l’autre sens.' }));
  }
}
function ecouterSequence() {
  const R = Reglage, c = R.cfg, carte = trouverCarte(c.carte);
  c.sequence.forEach((id, i) => setTimeout(() => {
    const z = carte.zones.find((q) => q.id === id);
    if (!z || !R.ref.zones[id] || !$('e-reglage').classList.contains('actif')) return;
    etatZone(R.ref, id, 'allume'); Son.note(z.note, 0.35, sonZone(z));
    setTimeout(() => etatZone(R.ref, id, 'repos'), 380);
  }, i * 560));
}

/* ---------- carte ---------- */
function choisirCarte() {
  const c = Reglage.cfg;
  const zone = h('div', { class: 'choix-cartes' });
  const f = fenetre({ titre: 'Choisir une carte', symbole: 'carte', large: true, corps: zone, boutons: [
    { t: 'Nouvelle carte', ico: 'plus', f: nouvelleCarteReglage },
    { t: 'Fermer' }] });
  paginer(zone, D.cartes.slice().reverse(), 6, (carte) => h('button', { class: 'carte-item' + (carte.id === c.carte ? ' choisie' : ''), onclick: () => { f.fermer(); appliquerCarte(carte.id); afficherReglage(); } },
    apercu(carte, { symboles: false }), h('div', { class: 'ci-nom' }, carte.nom), h('div', { class: 'ci-bas' }, h('span', null, carte.zones.length + ' zones'))));
}
function nouvelleCarteReglage() {
  ouvrirEditeur(nouvelleCarte(), { modeles: true, retour: (k) => { if (k) appliquerCarte(k.id); afficherReglage(); } });
}
function appliquerCarte(id) {
  const c = Reglage.cfg;
  const carte = trouverCarte(id);
  if (!carte) return;
  const ids = new Set(carte.zones.map((z) => z.id));
  if (id !== c.carte) { c.zonesActives = null; c.sequence = null; }
  else {
    if (c.zonesActives) c.zonesActives = c.zonesActives.filter((q) => ids.has(q));
    if (c.sequence) c.sequence = c.sequence.filter((q) => ids.has(q));
  }
  c.carte = id;
}
function modifierCarteReglage() {
  const carte = trouverCarte(Reglage.cfg.carte);
  ouvrirEditeur(carte, { retour: (k) => { if (k) appliquerCarte(k.id); afficherReglage(); } });
}

/* ---------- enregistrer / quitter ---------- */
function sauverReglage() {
  const R = Reglage, c = R.cfg, carte = trouverCarte(c.carte);
  c.nom = (c.nom || '').trim() || 'Ma configuration';
  if (!carte || carte.zones.length < 2) { infoBulle('Pas de carte', 'Choisis ou crée une carte d’au moins 2 zones avant d’enregistrer.'); return false; }
  if (c.zonesActives && zonesActivesDe(c, carte).length < 2) { infoBulle('Pas assez de zones', 'Il faut au moins 2 zones actives.'); return false; }
  if (c.zonesActives && c.zonesActives.length >= carte.zones.length) c.zonesActives = null;
  if (c.sequence && !c.sequence.length) c.sequence = null;
  const i = D.configs.findIndex((q) => q.id === c.id);
  const enregistre = copie(c);
  if (i >= 0) D.configs[i] = enregistre; else D.configs.push(enregistre);
  R.original = enregistre;
  R.sauve = JSON.stringify(c);
  D.derniere = c.id;
  sauverDonnees();
  annonce('Configuration enregistrée');
  remplirPanneau();
  return true;
}
function quitterReglage() {
  const R = Reglage;
  if (JSON.stringify(R.cfg) === R.sauve) { R.retour(); return; }
  fenetre({ titre: 'Quitter ?', symbole: 'info', corps: h('p', null, 'Cette configuration a des changements non enregistrés.'), boutons: [
    { t: 'Rester' },
    { t: 'Quitter sans enregistrer', danger: true, f: () => R.retour() },
    { t: 'Enregistrer', ico: 'sauver', principal: true, f: () => { if (sauverReglage()) R.retour(); } }] });
}
