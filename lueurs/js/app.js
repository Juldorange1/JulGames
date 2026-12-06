'use strict';
/* Lueurs — menus, configurations, progression, succès, défi du jour, tutoriel, paramètres */

/* ---------- configurations intégrées ---------- */
const CONFIGS_INTEGREES = [
  { id: 'c-classique', nom: 'Classique', carte: 'b-classique' },
  { id: 'c-grille', nom: 'Grille 3 × 3', carte: 'b-grille3' },
  { id: 'c-roue', nom: 'Roue rapide', carte: 'b-cercle8', vitesse: 1.25, acceleration: 3 },
  { id: 'c-survie', nom: 'Survie', carte: 'b-ruche', pv: 3, chronoAppui: 3 },
  { id: 'c-envers', nom: 'À l’envers', carte: 'b-classique', ordre: 'inverse', pv: 2 },
  { id: 'c-cameleon', nom: 'Caméléon', carte: 'b-mosaique', brouillage: true, pv: 2 },
  { id: 'c-sprint', nom: 'Sprint 2 minutes', carte: 'b-grille4', chronoPartie: 120, depart: 3, pv: 3 },
  { id: 'c-neuf', nom: 'Toujours neuf', carte: 'b-fleur', generation: 'nouvelle', pv: 3 },
  { id: 'c-oreille', nom: 'À l’oreille', carte: 'b-bandes', lumiere: false, pv: 3, rappels: 2 },
  { id: 'c-manege', nom: 'Manège', carte: 'b-cible', rotation: 1, pv: 2 },
  { id: 'c-prismes', nom: 'Prismes 20', carte: 'b-tri', objectif: 20, pv: 3, rappels: 1 },
].map((c) => Object.assign(completerConfig(c), { integre: true }));
const CONFIG_TUTO = Object.assign(completerConfig({ id: 'c-tuto', nom: 'Partie guidée', carte: 'b-classique', pv: 3, aide: 1.5, objectif: 6 }), { integre: true });

const toutesConfigs = () => CONFIGS_INTEGREES.concat(D.configs);
const trouverConfig = (id) => toutesConfigs().find((c) => c.id === id) || null;

/* ---------- écrans ---------- */
let minuteurMenu = 0;
function montrerEcran(id) {
  if (id !== 'e-jeu' && Partie.raf) Partie.arreter();
  if (id !== 'e-menu') clearInterval(minuteurMenu);
  document.querySelectorAll('.ecran').forEach((e) => e.classList.toggle('actif', e.id === id));
}
function allerMenu() { construireMenu(); montrerEcran('e-menu'); }

function badgeNiveau() {
  const n = niveauDe(D.xp);
  return h('button', { class: 'badge-niveau', title: 'Ton niveau', onclick: () => ouvrirProgression('niveau') },
    icone('etoile'), h('span', null, 'Niveau ', h('b', null, String(n.n))), h('span', { class: 'jauge' }, h('i', { style: `width:${(n.f * 100).toFixed(0)}%` })));
}
function barreHaut(titre, retour, ...droite) {
  return h('header', { class: 'barre' },
    retour ? h('button', { class: 'btn', onclick: retour }, icone('retour'), 'Retour') : null,
    h('h1', { class: 'titre-ecran' }, titre),
    h('div', { class: 'barre-d' }, ...droite, badgeNiveau()));
}

/* ---------- menu ---------- */
function construireMenu() {
  const e = $('e-menu');
  e.textContent = '';
  const cfg = trouverConfig(D.derniere) || CONFIGS_INTEGREES[0];
  const carte = trouverCarte(cfg.carte) || CARTES_INTEGREES[0];
  const defi = defiDuJour();
  const recDefi = D.defis[defi.cle];

  const deco = s('svg', { class: 'menu-deco' });
  const ref = dessinerCarte(deco, CARTES_INTEGREES[0], {});
  const zonesDeco = CARTES_INTEGREES[0].zones;
  deco.addEventListener('pointerdown', (ev) => {
    if (ev.target.classList.contains('z-bord')) return;
    const zg = ev.target.closest('.zone'); if (!zg) return;
    const z = zonesDeco.find((q) => q.id === zg.dataset.id);
    etatZone(ref, z.id, 'allume'); Son.note(z.note, 0.3);
    setTimeout(() => etatZone(ref, z.id, 'repos'), 260);
  });
  clearInterval(minuteurMenu);
  minuteurMenu = setInterval(() => {
    if (D.reglages.calme) return;
    const z = zonesDeco[Math.floor(Math.random() * zonesDeco.length)];
    etatZone(ref, z.id, 'allume');
    setTimeout(() => etatZone(ref, z.id, 'repos'), 380);
  }, 900);

  const tuile = (cls, ico, titre, sous, f) => h('button', { class: 'tuile ' + cls, onclick: f },
    h('span', { class: 't-ico' }, icone(ico)), h('span', { class: 't-txt' }, h('b', null, titre), sous ? h('span', null, sous) : null));

  e.append(
    h('header', { class: 'barre' },
      h('div', { class: 'logo cliquable', onclick: () => infoBulle('Lueurs', 'Des zones s’allument dans un certain ordre : reproduis-le. À chaque manche réussie, la séquence grandit d’une lumière. Tout se personnalise : la carte (quadrillage, cercle, zones dessinées à la main…), les règles (vies, chronos, départ, vitesse…) et même l’ordre exact des lumières.', 'ampoule') },
        icone('ampoule'), h('span', null, 'Lueurs')),
      h('div', { class: 'barre-d' },
        h('button', { class: 'btn rond', title: 'Paramètres', onclick: ouvrirParametres }, icone('reglages')),
        badgeNiveau())),
    h('main', { class: 'menu' },
      h('div', { class: 'menu-g' }, deco),
      h('div', { class: 'menu-d' },
        h('button', { class: 'tuile jouer', onclick: () => lancerConfig(cfg) },
          h('span', { class: 't-ico' }, icone('jouer')),
          h('span', { class: 't-txt' }, h('b', null, 'Jouer'), h('span', null, cfg.nom + (D.records[cfg.id] ? ' — record ' + D.records[cfg.id] : ''))),
          apercu(carte, { symboles: false })),
        h('div', { class: 'tuiles' },
          tuile('', 'liste', 'Configurations', toutesConfigs().length + ' prêtes à jouer', ouvrirConfigs),
          tuile('', 'carte', 'Cartes', 'Crée et dessine tes plateaux', ouvrirCartes),
          tuile('defi', 'calendrier', 'Défi du jour', recDefi != null ? 'Ton score : ' + recDefi : 'Pas encore joué', () => ouvrirDefi(defi)),
          tuile('', 'succes', 'Progression', Object.keys(D.succes).length + ' / ' + SUCCES.length + ' succès', () => ouvrirProgression('niveau')),
          tuile('', 'livre', 'Tutoriel', 'Les règles en 5 pages', ouvrirTutoriel),
          tuile('', 'plus', 'Nouvelle configuration', 'Règles sur mesure', () => ouvrirReglage(null))))));
}

function lancerConfig(cfg, opts = {}) {
  const carte = trouverCarte(cfg.carte);
  if (!carte || carte.zones.length < 2) { infoBulle('Carte introuvable', 'La carte de cette configuration n’existe plus ou a moins de 2 zones. Modifie la configuration pour en choisir une autre.'); return; }
  if (trouverConfig(cfg.id)) { D.derniere = cfg.id; sauverDonnees(); }
  Partie.lancer(cfg, carte, opts);
}

/* ---------- pages en grille (jamais de défilement) ---------- */
function paginer(conteneur, items, parPage, rendre, vide) {
  let p = 0;
  const nb = Math.max(1, Math.ceil(items.length / parPage));
  const grille = h('div', { class: 'grille-cartes' }), barre = h('div', { class: 'pages' });
  const maj = () => {
    grille.textContent = '';
    if (!items.length && vide) grille.append(vide);
    items.slice(p * parPage, (p + 1) * parPage).forEach((it) => grille.append(rendre(it)));
    barre.textContent = '';
    if (nb > 1) barre.append(
      h('button', { class: 'btn rond', disabled: p === 0, onclick: () => { p--; maj(); } }, icone('gauche')),
      h('span', null, 'Page ' + (p + 1) + ' / ' + nb),
      h('button', { class: 'btn rond', disabled: p >= nb - 1, onclick: () => { p++; maj(); } }, icone('droite')));
  };
  conteneur.append(grille, barre);
  maj();
}
function parPageGrille() { return window.innerHeight >= 840 && window.innerWidth >= 1300 ? 8 : window.innerWidth >= 1100 ? 8 : 6; }

/* ---------- résumé des règles ---------- */
function puces(cfg) {
  const p = [];
  if (cfg.pv > 1) p.push(['coeur', cfg.pv + ' vies']);
  if (cfg.depart > 1) p.push(['ampoule', 'Départ ' + cfg.depart]);
  if (cfg.ajout > 1) p.push(['plus', '+' + cfg.ajout + ' par manche']);
  if (cfg.objectif) p.push(['cible', 'Objectif ' + cfg.objectif]);
  if (cfg.chronoAppui) p.push(['chrono', cfg.chronoAppui + ' s par appui']);
  if (cfg.chronoManche) p.push(['chrono', cfg.chronoManche + ' s par manche']);
  if (cfg.chronoPartie) p.push(['chrono', formatDuree(cfg.chronoPartie)]);
  if (cfg.vitesse !== 1) p.push(['droite', 'Vitesse ×' + String(cfg.vitesse).replace('.', ',')]);
  if (cfg.acceleration) p.push(['droite', 'Accélère ' + cfg.acceleration + ' %']);
  if (cfg.rappels) p.push(['revoir', cfg.rappels + ' revoir']);
  if (cfg.aide) p.push(['ampoule', 'Entraînement']);
  if (cfg.generation === 'nouvelle') p.push(['de', 'Toujours neuve']);
  if (cfg.ordre === 'inverse') p.push(['gauche', 'À l’envers']);
  if (cfg.brouillage) p.push(['de', 'Brouillage']);
  if (cfg.rotation) p.push(['tourner', cfg.rotation === 2 ? 'Tourne vite' : 'Tourne']);
  if (!cfg.son) p.push(['son', 'Sans son']);
  if (!cfg.lumiere) p.push(['son', 'Son seul']);
  if (!cfg.symboles) p.push(['oeil', 'Sans symboles']);
  if (cfg.zonesActives && cfg.zonesActives.length) p.push(['zones', cfg.zonesActives.length + ' zones choisies']);
  if (cfg.sequence && cfg.sequence.length) p.push(['liste', 'Ordre fixé (' + cfg.sequence.length + ')']);
  if (cfg.repetition === 'non') p.push(['croix', 'Pas 2 fois de suite']);
  return p;
}
function rangeePuces(cfg, max = 99) {
  const p = puces(cfg);
  const r = h('div', { class: 'puces' });
  if (!p.length) r.append(h('span', { class: 'puce' }, icone('etoile'), 'Règles classiques'));
  p.slice(0, max).forEach(([i, t]) => r.append(h('span', { class: 'puce' }, icone(i), t)));
  if (p.length > max) r.append(h('span', { class: 'puce' }, '+' + (p.length - max)));
  return r;
}
function etoiles(n) { return h('span', { class: 'etoiles', title: 'Difficulté ' + n + ' sur 5' }, Array.from({ length: 5 }, (_, i) => icone('etoile', 'ico' + (i < n ? ' pleine' : '')))); }
function resumeRegles(cfg, carte, est) {
  est = est || Robot.estimer(cfg, carte);
  return h('div', { class: 'resume' },
    h('div', { class: 'resume-g' }, apercu(carte, { actives: cfg.zonesActives && cfg.zonesActives.length ? new Set(cfg.zonesActives) : null }),
      h('p', { class: 'doux' }, carte.nom + ' — ' + zonesActivesDe(cfg, carte).length + ' zones')),
    h('div', { class: 'resume-d' },
      rangeePuces(cfg, 9),
      h('p', { class: 'ligne-robot' }, icone('robot'), 'Le robot fait ', h('b', null, est.moyenne.toFixed(1).replace('.', ',')), ' en moyenne', etoiles(est.etoiles)),
      h('p', null, 'Record : ', h('b', null, D.records[cfg.id] ? String(D.records[cfg.id]) : 'aucun'))));
}

/* ---------- écran des configurations ---------- */
function ouvrirConfigs() {
  const e = $('e-configs');
  e.textContent = '';
  const corps = h('main', { class: 'liste-ecran' });
  e.append(barreHaut('Configurations', allerMenu,
    h('button', { class: 'btn', onclick: importer }, icone('importer'), 'Importer'),
    h('button', { class: 'btn principal', onclick: () => ouvrirReglage(null) }, icone('plus'), 'Nouvelle')), corps);
  const items = D.configs.slice().reverse().concat(CONFIGS_INTEGREES);
  paginer(corps, items, parPageGrille(), (cfg) => {
    const carte = trouverCarte(cfg.carte);
    return h('button', { class: 'carte-item', onclick: () => detailConfig(cfg) },
      carte ? apercu(carte, { symboles: false, actives: cfg.zonesActives && cfg.zonesActives.length ? new Set(cfg.zonesActives) : null }) : h('div', { class: 'apercu vide' }, 'Carte supprimée'),
      h('div', { class: 'ci-nom' }, cfg.integre ? null : icone('modifier', 'ico mini'), cfg.nom),
      rangeePuces(cfg, 2),
      h('div', { class: 'ci-bas' }, D.records[cfg.id] ? h('span', null, icone('etoile', 'ico mini'), 'Record ' + D.records[cfg.id]) : h('span', { class: 'doux' }, 'Pas encore jouée')));
  });
  montrerEcran('e-configs');
}
function detailConfig(cfg) {
  const carte = trouverCarte(cfg.carte);
  const boutons = [];
  if (!cfg.integre) boutons.push({ t: 'Supprimer', ico: 'corbeille', danger: true, f: () => confirmer('Supprimer', 'Supprimer la configuration « ' + cfg.nom + ' » ? Son record sera perdu.', 'Supprimer', () => {
    D.configs = D.configs.filter((c) => c !== cfg); delete D.records[cfg.id]; sauverDonnees(); ouvrirConfigs();
  }) });
  boutons.push({ t: 'Partager', ico: 'partager', f: () => exporter(cfg) });
  boutons.push({ t: 'Dupliquer', ico: 'copie', f: () => { const c = copie(cfg); c.id = uid('c'); c.nom = cfg.nom + ' (copie)'; delete c.integre; D.configs.push(c); sauverDonnees(); ouvrirConfigs(); } });
  boutons.push({ t: cfg.integre ? 'Modifier une copie' : 'Modifier', ico: 'modifier', f: () => ouvrirReglage(cfg) });
  if (carte) boutons.push({ t: 'Jouer', ico: 'jouer', principal: true, f: () => lancerConfig(cfg) });
  fenetre({ titre: cfg.nom, symbole: 'liste', large: true, corps: carte ? resumeRegles(cfg, carte) : h('p', null, 'La carte de cette configuration a été supprimée.'), boutons });
}

/* ---------- écran des cartes ---------- */
function ouvrirCartes() {
  const e = $('e-cartes');
  e.textContent = '';
  const corps = h('main', { class: 'liste-ecran' });
  e.append(barreHaut('Cartes', allerMenu,
    h('button', { class: 'btn principal', onclick: () => ouvrirEditeur(nouvelleCarte(), { retour: () => ouvrirCartes(), modeles: true }) }, icone('plus'), 'Nouvelle carte')), corps);
  const items = D.cartes.slice().reverse().concat(CARTES_INTEGREES);
  paginer(corps, items, parPageGrille(), (carte) => h('button', { class: 'carte-item', onclick: () => detailCarte(carte) },
    apercu(carte),
    h('div', { class: 'ci-nom' }, carte.integre ? null : icone('modifier', 'ico mini'), carte.nom),
    h('div', { class: 'ci-bas' }, h('span', null, icone('zones', 'ico mini'), carte.zones.length + ' zones'), h('span', { class: 'doux' }, INSTRUMENTS[carte.instrument] || ''))));
  montrerEcran('e-cartes');
}
function detailCarte(carte) {
  const utilisee = D.configs.filter((c) => c.carte === carte.id);
  const boutons = [];
  if (!carte.integre) boutons.push({ t: 'Supprimer', ico: 'corbeille', danger: true, f: () => confirmer('Supprimer', 'Supprimer la carte « ' + carte.nom + ' » ?' + (utilisee.length ? ' ' + utilisee.length + ' configuration(s) l’utilisent : elles passeront sur la carte Classique.' : ''), 'Supprimer', () => {
    D.cartes = D.cartes.filter((c) => c !== carte);
    for (const c of utilisee) { c.carte = 'b-classique'; c.zonesActives = null; c.sequence = null; }
    sauverDonnees(); ouvrirCartes();
  }) });
  boutons.push({ t: 'Dupliquer', ico: 'copie', f: () => { const c = copie(carte); c.id = uid('k'); c.nom = carte.nom + ' (copie)'; delete c.integre; D.cartes.push(c); sauverDonnees(); ouvrirCartes(); } });
  boutons.push({ t: carte.integre ? 'Modifier une copie' : 'Modifier', ico: 'modifier', f: () => ouvrirEditeur(carte, { retour: () => ouvrirCartes() }) });
  boutons.push({ t: 'Jouer avec', ico: 'jouer', principal: true, f: () => ouvrirReglage(null, { carte: carte.id }) });
  fenetre({ titre: carte.nom, symbole: 'carte', large: true, boutons, corps: h('div', { class: 'resume' },
    h('div', { class: 'resume-g' }, apercu(carte)),
    h('div', { class: 'resume-d' },
      h('p', null, h('b', null, String(carte.zones.length)), ' zones — instrument ', h('b', null, INSTRUMENTS[carte.instrument] || 'Doux')),
      h('p', null, carte.integre ? 'Carte fournie avec le jeu : la modifier en crée une copie à toi.' : 'Carte créée par toi.'),
      utilisee.length ? h('p', { class: 'doux' }, 'Utilisée par ' + utilisee.length + ' configuration(s).') : null,
      h('p', { class: 'doux' }, '« Jouer avec » ouvre une nouvelle configuration sur cette carte.'))) });
}

/* ---------- partage (code texte) ---------- */
function encoder(o) { return 'LUEURS1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function decoder(t) {
  t = t.trim();
  if (!t.startsWith('LUEURS1:')) throw new Error('code');
  return JSON.parse(decodeURIComponent(escape(atob(t.slice(8)))));
}
function exporter(cfg) {
  const carte = trouverCarte(cfg.carte);
  const court = {};
  for (const k in cfg) if (k !== 'integre' && JSON.stringify(cfg[k]) !== JSON.stringify(CONFIG_DEFAUT[k])) court[k] = cfg[k];
  const code = encoder({ cfg: court, carte: carte && !carte.integre ? carte : null });
  const etat = h('p', { class: 'doux' }, 'Copie en cours…');
  const copier = () => {
    if (!navigator.clipboard) { etat.textContent = 'Le presse-papiers n’est pas disponible ici.'; return; }
    navigator.clipboard.writeText(code).then(() => { etat.textContent = 'Code copié (' + code.length + ' caractères) : colle-le où tu veux.'; }, () => { etat.textContent = 'La copie a été refusée : réessaie avec le bouton.'; });
  };
  fenetre({ titre: 'Partager « ' + cfg.nom + ' »', symbole: 'partager', corps: h('div', { class: 'pile' },
    h('p', null, 'Un code qui contient la configuration' + (carte && !carte.integre ? ' et sa carte' : '') + ' est copié dans le presse-papiers. La personne qui le reçoit le colle dans Configurations → Importer.'), etat),
  boutons: [{ t: 'Fermer' }, { t: 'Copier à nouveau', ico: 'copie', principal: true, garder: true, f: copier }] });
  copier();
}
function importer() {
  const zone = h('textarea', { class: 'code', placeholder: 'Colle ici un code LUEURS1:…' });
  const f = fenetre({ titre: 'Importer une configuration', symbole: 'importer', corps: h('div', { class: 'pile' }, h('p', null, 'Colle le code reçu :'), zone),
    boutons: [{ t: 'Annuler' }, { t: 'Importer', ico: 'importer', principal: true, garder: true, f: () => {
      try {
        const o = decoder(zone.value);
        const cfg = completerConfig(o.cfg);
        delete cfg.integre;
        cfg.id = uid('c');
        if (o.carte) {
          const k = o.carte; k.id = uid('k'); delete k.integre;
          D.cartes.push(k); cfg.carte = k.id;
        } else if (!trouverCarte(cfg.carte)) cfg.carte = 'b-classique';
        D.configs.push(cfg); sauverDonnees();
        f.fermer(); annonce('Configuration importée'); ouvrirConfigs();
      } catch (err) { annonce('Code illisible', 'croix'); }
    } }] });
  setTimeout(() => zone.focus(), 50);
}

/* ---------- progression ---------- */
function niveauDe(xp) {
  let n = 1, reste = xp, besoin = 80;
  while (reste >= besoin) { reste -= besoin; n++; besoin = 80 + 40 * (n - 1); }
  return { n, f: reste / besoin, reste, besoin };
}
const SUCCES = [
  { id: 'm3', nom: 'Premières lueurs', desc: 'Réussir un enchaînement de 3 lumières.', sym: 'ampoule', t: (c) => c.score >= 3 },
  { id: 'm5', nom: 'Bonne mémoire', desc: 'Réussir 5 lumières.', sym: 'etoile', t: (c) => c.score >= 5 },
  { id: 'm10', nom: 'Mémoire vive', desc: 'Réussir 10 lumières.', sym: 'eclair', t: (c) => c.score >= 10 },
  { id: 'm15', nom: 'Éléphant', desc: 'Réussir 15 lumières.', sym: 'couronne', t: (c) => c.score >= 15 },
  { id: 'm20', nom: 'Mémoire d’acier', desc: 'Réussir 20 lumières.', sym: 'losange', t: (c) => c.score >= 20 },
  { id: 'm30', nom: 'Prodige', desc: 'Réussir 30 lumières.', sym: 'soleil', t: (c) => c.score >= 30 },
  { id: 'sansfaute', nom: 'Sans faute', desc: 'Réussir 8 lumières sans aucune erreur.', sym: 'vrai', t: (c) => c.score >= 8 && !c.erreurs },
  { id: 'increvable', nom: 'Increvable', desc: 'Faire 3 erreurs et réussir quand même 10 lumières.', sym: 'coeur', t: (c) => c.erreurs >= 3 && c.score >= 10 },
  { id: 'envers', nom: 'Marche arrière', desc: 'Réussir 8 lumières à l’envers.', sym: 'gauche', t: (c) => c.score >= 8 && c.cfg.ordre === 'inverse' },
  { id: 'cameleon', nom: 'Caméléon', desc: 'Réussir 8 lumières avec le brouillage.', sym: 'de', t: (c) => c.score >= 8 && c.cfg.brouillage },
  { id: 'silence', nom: 'Silence', desc: 'Réussir 8 lumières sans le son.', sym: 'lune', t: (c) => c.score >= 8 && !c.cfg.son },
  { id: 'noir', nom: 'Dans le noir', desc: 'Réussir 6 lumières au son seul.', sym: 'son', t: (c) => c.score >= 6 && !c.cfg.lumiere },
  { id: 'eclair', nom: 'Éclair', desc: 'Réussir 10 lumières à la vitesse ×2 ou plus.', sym: 'eclair', t: (c) => c.score >= 10 && c.cfg.vitesse >= 2 },
  { id: 'reflexes', nom: 'Réflexes', desc: 'Réussir 10 lumières avec 2 s ou moins par appui.', sym: 'chrono', t: (c) => c.score >= 10 && c.cfg.chronoAppui && c.cfg.chronoAppui <= 2 },
  { id: 'grand', nom: 'Grand plateau', desc: 'Réussir 8 lumières avec 16 zones ou plus.', sym: 'zones', t: (c) => c.score >= 8 && c.nZ >= 16 },
  { id: 'tournis', nom: 'Tournis', desc: 'Réussir 8 lumières sur un plateau qui tourne.', sym: 'tourner', t: (c) => c.score >= 8 && c.cfg.rotation },
  { id: 'neuf', nom: 'Tout neuf', desc: 'Réussir 6 lumières quand la séquence change à chaque manche.', sym: 'spirale', t: (c) => c.score >= 6 && c.cfg.generation === 'nouvelle' },
  { id: 'objectif', nom: 'Objectif atteint', desc: 'Gagner une partie qui a un objectif.', sym: 'cible', t: (c) => c.victoire },
  { id: 'defi1', nom: 'Défi relevé', desc: 'Faire au moins aussi bien que le robot au défi du jour.', sym: 'calendrier', t: (c) => c.defi && c.score >= c.estimation.moyenne },
  { id: 'defi7', nom: 'Fidèle', desc: 'Jouer 7 défis du jour différents.', sym: 'calendrier', t: () => Object.keys(D.defis).length >= 7 },
  { id: 'carto', nom: 'Cartographe', desc: 'Enregistrer une carte à toi.', sym: 'carte', t: () => false },
  { id: 'archi', nom: 'Architecte', desc: 'Enregistrer une carte de 20 zones ou plus.', sym: 'hexagone', t: () => false },
  { id: 'mesure', nom: 'Sur mesure', desc: 'Enregistrer une configuration à toi.', sym: 'reglages', t: () => false },
  { id: 'explo', nom: 'Explorateur', desc: 'Jouer 5 configurations différentes.', sym: 'liste', t: () => Object.keys(D.stats.configsJouees).length >= 5 },
  { id: 'habitue', nom: 'Habitué', desc: 'Jouer 50 parties.', sym: 'revoir', t: () => D.stats.parties >= 50 },
  { id: 'mille', nom: 'Mille lueurs', desc: 'Reproduire 1000 lumières au total.', sym: 'soleil', t: () => D.stats.lumieres >= 1000 },
  { id: 'niv5', nom: 'Apprenti', desc: 'Atteindre le niveau 5.', sym: 'etoile', t: () => niveauDe(D.xp).n >= 5 },
  { id: 'niv10', nom: 'Expert', desc: 'Atteindre le niveau 10.', sym: 'couronne', t: () => niveauDe(D.xp).n >= 10 },
  { id: 'niv20', nom: 'Maître des lueurs', desc: 'Atteindre le niveau 20.', sym: 'soleil', t: () => niveauDe(D.xp).n >= 20 },
];
function debloquer(id) {
  if (D.succes[id]) return null;
  const sx = SUCCES.find((q) => q.id === id);
  if (!sx) return null;
  D.succes[id] = Date.now();
  sauverDonnees();
  annonce('Succès : ' + sx.nom, sx.sym);
  return sx;
}
function infoSucces(sx) {
  const ok = !!D.succes[sx.id];
  infoBulle(sx.nom, h('div', { class: 'pile' }, h('p', null, sx.desc), h('p', { class: 'doux' }, ok ? 'Débloqué le ' + new Date(D.succes[sx.id]).toLocaleDateString('fr-FR') + '.' : 'Pas encore débloqué.')), sx.sym);
}
function enregistrerPartie(c) {
  const avant = niveauDe(D.xp).n;
  let xp = xpPour(c.score, c.estimation);
  if (c.tuto) xp = Math.min(xp, 20);
  D.xp += xp;
  const st = D.stats;
  st.parties++; st.lumieres += c.lumieres; st.meilleur = Math.max(st.meilleur, c.score); st.temps += Math.round(c.duree / 1000);
  if (!c.erreurs && c.score >= 5) st.sansFaute++;
  if (c.victoire) st.victoires++;
  let record = 0, nouveauRecord = false;
  if (c.defi) {
    const deja = D.defis[c.defi] != null;
    record = D.defis[c.defi] || 0;
    nouveauRecord = deja && c.score > record;
    D.defis[c.defi] = Math.max(record, c.score);
  } else if (!c.tuto && c.cfg.id) {
    st.configsJouees[c.cfg.id] = 1;
    record = D.records[c.cfg.id] || 0;
    if (c.score > record) { nouveauRecord = record > 0; D.records[c.cfg.id] = c.score; }
  }
  const succes = [];
  for (const sx of SUCCES) if (!D.succes[sx.id] && sx.t(c)) { D.succes[sx.id] = Date.now(); succes.push(sx); }
  sauverDonnees();
  const n = niveauDe(D.xp);
  return { xp, record, nouveauRecord, niveau: n, montee: n.n > avant, succes };
}
function ouvrirProgression(onglet = 'niveau') {
  const e = $('e-progres');
  e.textContent = '';
  const zone = h('div', { class: 'prog-corps' });
  const rendre = (o) => {
    zone.textContent = '';
    if (o === 'niveau') {
      const n = niveauDe(D.xp);
      zone.append(h('div', { class: 'prog-niveau' },
        h('div', { class: 'gros-niveau cliquable', onclick: () => infoBulle('Niveau', 'Chaque partie rapporte de l’expérience selon ton enchaînement et la difficulté de la configuration (estimée par le robot). Plus c’est dur, plus ça rapporte ; le mode entraînement rapporte moitié moins.', 'etoile') },
          h('span', null, 'Niveau'), h('b', null, String(n.n))),
        h('div', { class: 'jauge grande' }, h('i', { style: `width:${(n.f * 100).toFixed(0)}%` })),
        h('p', null, n.reste + ' / ' + n.besoin + ' XP pour le niveau ' + (n.n + 1)),
        h('p', { class: 'doux' }, 'XP totale : ' + D.xp),
        h('div', { class: 'paliers' }, [5, 10, 20].map((k) => h('span', { class: 'puce' + (n.n >= k ? ' ok' : '') }, icone(n.n >= k ? 'vrai' : 'etoile'), 'Niveau ' + k)))));
    } else if (o === 'succes') {
      const box = h('div', { class: 'grille-succes-zone' });
      zone.append(box);
      const items = SUCCES;
      let p = 0; const par = window.innerHeight >= 820 ? 15 : 12, nb = Math.ceil(items.length / par);
      const g = h('div', { class: 'grille-succes' }), bar = h('div', { class: 'pages' });
      const maj = () => {
        g.textContent = '';
        items.slice(p * par, (p + 1) * par).forEach((sx) => g.append(h('button', { class: 'succes' + (D.succes[sx.id] ? ' ok' : ''), onclick: () => infoSucces(sx) }, icone(sx.sym), h('span', null, sx.nom))));
        bar.textContent = '';
        bar.append(h('button', { class: 'btn rond', disabled: p === 0, onclick: () => { p--; maj(); } }, icone('gauche')), h('span', null, Object.keys(D.succes).length + ' / ' + SUCCES.length + ' débloqués — page ' + (p + 1) + ' / ' + nb), h('button', { class: 'btn rond', disabled: p >= nb - 1, onclick: () => { p++; maj(); } }, icone('droite')));
      };
      box.append(g, bar); maj();
    } else if (o === 'records') {
      const items = toutesConfigs().filter((c) => D.records[c.id]).sort((a, b) => D.records[b.id] - D.records[a.id]);
      paginer(zone, items, parPageGrille(), (cfg) => {
        const carte = trouverCarte(cfg.carte);
        return h('button', { class: 'carte-item', onclick: () => detailConfig(cfg) },
          carte ? apercu(carte, { symboles: false }) : h('div', { class: 'apercu vide' }),
          h('div', { class: 'ci-nom' }, cfg.nom),
          h('div', { class: 'ci-bas' }, h('span', null, icone('etoile', 'ico mini'), 'Record ' + D.records[cfg.id])));
      }, h('p', { class: 'vide-msg' }, 'Aucun record pour l’instant : joue une configuration !'));
    } else {
      const st = D.stats;
      const ligne = (ico, lib, val, info) => h('button', { class: 'stat', onclick: () => infoBulle(lib, info, ico) }, icone(ico), h('span', null, lib), h('b', null, String(val)));
      zone.append(h('div', { class: 'stats' },
        ligne('revoir', 'Parties jouées', st.parties, 'Nombre de parties terminées, toutes configurations confondues.'),
        ligne('ampoule', 'Lumières reproduites', st.lumieres, 'Total des lumières de toutes les séquences que tu as réussies.'),
        ligne('etoile', 'Meilleur enchaînement', st.meilleur, 'Ta plus longue séquence réussie, toutes configurations confondues.'),
        ligne('vrai', 'Parties sans faute', st.sansFaute, 'Parties d’au moins 5 lumières terminées sans aucune erreur.'),
        ligne('cible', 'Victoires', st.victoires, 'Parties gagnées (objectif atteint ou séquence fixée terminée).'),
        ligne('chrono', 'Temps de jeu', formatDuree(st.temps), 'Temps total passé en partie.'),
        ligne('liste', 'Configurations jouées', Object.keys(st.configsJouees).length, 'Nombre de configurations différentes que tu as jouées.'),
        ligne('carte', 'Cartes créées', D.cartes.length, 'Nombre de cartes enregistrées à toi.'),
        ligne('calendrier', 'Défis du jour', Object.keys(D.defis).length, 'Nombre de défis du jour différents que tu as joués.')));
    }
  };
  e.append(barreHaut('Progression', allerMenu),
    h('main', { class: 'prog' }, onglets([
      { v: 'niveau', t: 'Niveau', ico: 'etoile' }, { v: 'succes', t: 'Succès', ico: 'succes' },
      { v: 'records', t: 'Records', ico: 'couronne' }, { v: 'stats', t: 'Statistiques', ico: 'graphique' }], onglet, rendre), zone));
  rendre(onglet);
  montrerEcran('e-progres');
}

/* ---------- défi du jour : même plateau et mêmes règles pour tout le monde ce jour-là ---------- */
function defiDuJour() {
  const d = new Date();
  const cle = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  if (defiDuJour.cache && defiDuJour.cache.cle === cle) return defiDuJour.cache;
  const r = alea(hacher('lueurs-defi-' + cle));
  const { cle: gen, p } = parametresSurprise(r);
  const carte = { id: 'defi-' + cle, nom: 'Défi du jour', fond: choisir(r, FONDS), instrument: choisir(r, Object.keys(INSTRUMENTS)), zones: generer(gen, p), integre: true };
  const cfg = completerConfig({ id: 'defi-' + cle, nom: 'Défi du ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }), carte: carte.id });
  const tours = [
    (c) => { c.pv = 3; }, (c) => { c.chronoAppui = 3; }, (c) => { c.ordre = 'inverse'; }, (c) => { c.brouillage = true; },
    (c) => { c.vitesse = 1.5; }, (c) => { c.generation = 'nouvelle'; c.pv = Math.max(c.pv, 2); }, (c) => { c.rotation = 1; }, (c) => { c.son = false; },
    (c) => { c.depart = 3; }, (c) => { c.chronoPartie = 120; c.pv = Math.max(c.pv, 3); }, (c) => { c.acceleration = 4; }, (c) => { c.rappels = 2; },
  ];
  const pris = melanger(tours.slice(), r).slice(0, 2);
  pris.forEach((f) => f(cfg));
  let est = Robot.estimer(cfg, carte, 250);
  for (let k = 0; k < 8 && est.moyenne < 6; k++) {
    if (cfg.pv < 4) cfg.pv++; else cfg.vitesse = Math.max(0.75, cfg.vitesse - 0.25);
    est = Robot.estimer(cfg, carte, 250);
  }
  for (let k = 0; k < 8 && est.moyenne > 13; k++) { cfg.vitesse = Math.min(2.5, cfg.vitesse + 0.25); est = Robot.estimer(cfg, carte, 250); }
  defiDuJour.cache = { cle, carte, cfg, est, graine: hacher('seq-' + cle) };
  return defiDuJour.cache;
}
function ouvrirDefi(defi) {
  const rec = D.defis[defi.cle];
  fenetre({ titre: defi.cfg.nom, symbole: 'calendrier', large: true, corps: h('div', { class: 'pile' },
    h('p', null, 'Chaque jour, un plateau et des règles tirés au sort, et la même suite de lumières pour tout le monde.'),
    resumeRegles(defi.cfg, defi.carte, defi.est),
    h('p', null, 'Ton meilleur score aujourd’hui : ', h('b', null, rec != null ? String(rec) : 'pas encore joué'))),
  boutons: [{ t: 'Fermer' }, { t: 'Jouer le défi', ico: 'jouer', principal: true, f: () => Partie.lancer(defi.cfg, defi.carte, { defi: defi.cle, graine: defi.graine, titre: defi.cfg.nom }) }] });
}

/* ---------- tutoriel ---------- */
function ouvrirTutoriel() {
  const pages = [
    { t: 'Le principe', p: ['Des zones s’allument l’une après l’autre, avec chacune son son.', 'Regarde bien l’ordre : c’est la séquence à retenir.'] },
    { t: 'À toi de jouer', p: ['Reproduis la séquence en cliquant sur les zones dans le même ordre (ou avec les touches 1, 2, 3…).', 'Réussi ? La séquence revient avec une lumière de plus. Raté ? Tu perds une vie.'] },
    { t: 'Les règles', p: ['Chaque configuration a ses règles : nombre de vies, chronos, longueur de départ, vitesse, bouton « Revoir », mode entraînement qui montre la bonne zone…', 'Variantes : à l’envers, brouillage des couleurs, plateau qui tourne, son seul.'] },
    { t: 'Tes cartes', p: ['Dans Cartes, crée ton plateau : grille, cercle, ruche, mosaïque… ou dessine tes zones (rectangle, ellipse, polygone, main levée, pinceau sur une trame).', 'Dans une configuration, tu peux même choisir les zones qui s’allument et fixer l’ordre exact des lumières.'] },
    { t: 'Progresser', p: ['Chaque partie rapporte de l’expérience selon la difficulté estimée par le robot. Monte de niveau, débloque des succès et bats tes records.', 'Le défi du jour change chaque jour.'] },
  ];
  let i = 0, minuteur = 0;
  const svg = s('svg', { class: 'tuto-svg' });
  const ref = dessinerCarte(svg, CARTES_INTEGREES[0], {});
  const zs = CARTES_INTEGREES[0].zones;
  const texte = h('div', { class: 'tuto-texte' });
  const points = h('div', { class: 'tuto-points' });
  const demo = () => {
    clearInterval(minuteur);
    let k = 0;
    const seq = [0, 2, 1, 3, 0];
    minuteur = setInterval(() => {
      if (!svg.isConnected) { clearInterval(minuteur); return; }
      zs.forEach((z) => etatZone(ref, z.id, 'repos'));
      const z = zs[seq[k % seq.length]];
      if (k % 7 < seq.length) { etatZone(ref, z.id, 'allume'); setTimeout(() => etatZone(ref, z.id, 'repos'), 420); }
      k++;
    }, 650);
  };
  const maj = () => {
    texte.textContent = '';
    texte.append(h('h3', null, (i + 1) + '. ' + pages[i].t), ...pages[i].p.map((t) => h('p', null, t)));
    points.textContent = '';
    pages.forEach((_, j) => points.append(h('button', { class: 'point' + (j === i ? ' actif' : ''), onclick: () => { i = j; maj(); } })));
    prec.disabled = i === 0;
    suiv.hidden = i === pages.length - 1;
    essai.hidden = i !== pages.length - 1;
  };
  const prec = h('button', { class: 'btn', onclick: () => { i--; maj(); } }, icone('gauche'), 'Précédent');
  const suiv = h('button', { class: 'btn principal', onclick: () => { i++; maj(); } }, 'Suivant', icone('droite'));
  const essai = h('button', { class: 'btn principal', onclick: () => { f.fermer(); Partie.lancer(CONFIG_TUTO, CARTES_INTEGREES[0], { tuto: true, titre: 'Partie guidée' }); } }, icone('jouer'), 'Essayer une partie guidée');
  const f = fenetre({ titre: 'Tutoriel', symbole: 'livre', large: true, corps: h('div', { class: 'tuto' }, svg, h('div', { class: 'tuto-d' }, texte, points, h('div', { class: 'tuto-nav' }, prec, suiv, essai))),
    surFermer: () => { clearInterval(minuteur); D.tutoVu = true; sauverDonnees(); } });
  maj(); demo();
}

/* ---------- paramètres ---------- */
function ouvrirParametres() {
  const curseur = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: D.reglages.volume, class: 'curseur' });
  const val = h('b', null, Math.round(D.reglages.volume * 100) + ' %');
  curseur.addEventListener('input', () => { Son.volume(+curseur.value); val.textContent = Math.round(curseur.value * 100) + ' %'; });
  curseur.addEventListener('change', () => { sauverDonnees(); Son.note(67, 0.25); });
  fenetre({ titre: 'Paramètres', symbole: 'reglages', corps: h('div', { class: 'pile' },
    h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Volume des sons'), h('div', { class: 'volume' }, curseur, val)),
    choix({ libelle: 'Touches sur les zones', valeur: D.reglages.touches, options: [{ v: false, t: 'Cachées' }, { v: true, t: 'Affichées' }], change: (v) => { D.reglages.touches = v; sauverDonnees(); },
      info: 'Affiche sur chaque zone la touche du clavier qui l’active (1, 2, 3… puis A, Z, E…).' }),
    choix({ libelle: 'Animations du menu', valeur: !D.reglages.calme, options: [{ v: true, t: 'Oui' }, { v: false, t: 'Non' }], change: (v) => { D.reglages.calme = !v; sauverDonnees(); } }),
    h('button', { class: 'btn danger', onclick: () => confirmer('Tout effacer', 'Effacer toute la progression, les records, les cartes et les configurations à toi ? Impossible à annuler.', 'Tout effacer', () => { localStorage.removeItem(CLE_SAUVEGARDE); D = donneesVides(); D.tutoVu = true; sauverDonnees(); allerMenu(); }) }, icone('corbeille'), 'Effacer ma progression')),
  boutons: [{ t: 'Fermer', principal: true }] });
}

/* ---------- démarrage ---------- */
window.addEventListener('DOMContentLoaded', () => {
  chargerDonnees();
  allerMenu();
  if (!D.tutoVu) setTimeout(ouvrirTutoriel, 400);
});
