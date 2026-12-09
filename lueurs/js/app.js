'use strict';
/* Lueurs — menus : configurations et cartes créées par le joueur, records par carte, partage, paramètres.
   Aucune carte ni configuration toute faite : tout est créé et enregistré par le joueur. */

const trouverConfig = (id) => D.configs.find((c) => c.id === id) || null;

/* ---------- écrans ---------- */
let minuteurMenu = 0;
function montrerEcran(id) {
  if (id !== 'e-jeu' && Partie.raf) Partie.arreter();
  if (id !== 'e-menu') clearInterval(minuteurMenu);
  document.querySelectorAll('.ecran').forEach((e) => e.classList.toggle('actif', e.id === id));
}
function allerMenu() { construireMenu(); montrerEcran('e-menu'); }

function barreHaut(titre, retour, ...droite) {
  return h('header', { class: 'barre' },
    retour ? h('button', { class: 'btn', onclick: retour }, icone('retour'), 'Retour') : null,
    h('h1', { class: 'titre-ecran' }, titre),
    h('div', { class: 'barre-d' }, ...droite));
}

/* ---------- menu ---------- */
function construireMenu() {
  const e = $('e-menu');
  e.textContent = '';
  const cfg = trouverConfig(D.derniere) || D.configs[D.configs.length - 1] || null;
  const carte = cfg ? trouverCarte(cfg.carte) : null;

  const deco = s('svg', { class: 'menu-deco' });
  const ref = dessinerCarte(deco, DECOR_MENU, {});
  const zonesDeco = DECOR_MENU.zones;
  deco.addEventListener('pointerdown', (ev) => {
    if (ev.target.classList.contains('z-bord')) return;
    const zg = ev.target.closest('.zone'); if (!zg) return;
    const z = zonesDeco.find((q) => q.id === zg.dataset.id);
    etatZone(ref, z.id, 'allume'); Son.note(z.note, 0.3, sonZone(z));
    setTimeout(() => etatZone(ref, z.id, 'repos'), 260);
  });
  clearInterval(minuteurMenu);
  minuteurMenu = setInterval(() => {
    const z = zonesDeco[Math.floor(Math.random() * zonesDeco.length)];
    etatZone(ref, z.id, 'allume');
    setTimeout(() => etatZone(ref, z.id, 'repos'), 380);
  }, 900);

  const tuile = (ico, titre, sous, f, cls = '') => h('button', { class: 'tuile ' + cls, onclick: f },
    h('span', { class: 't-ico' }, icone(ico)), h('span', { class: 't-txt' }, h('b', null, titre), sous ? h('span', null, sous) : null));
  const tuileDefi = (sorte) => {
    const d = defi(sorte), rec = D.defis[d.cle];
    return tuile(d.ico, d.titre, rec != null ? 'Ton meilleur : ' + rec : 'Pas encore joué', () => ouvrirDefi(sorte), 'defi ' + sorte + (rec != null ? ' fait' : ''));
  };
  const rec = carte && D.records[carte.id];
  const jouer = cfg && carte
    ? h('button', { class: 'tuile jouer', onclick: () => lancerConfig(cfg) },
      h('span', { class: 't-ico' }, icone('jouer')),
      h('span', { class: 't-txt' }, h('b', null, 'Jouer'), h('span', null, cfg.nom + (rec ? ' — record ' + rec : ''))),
      apercu(carte, { symboles: false }))
    : h('button', { class: 'tuile jouer', onclick: () => ouvrirReglage(null) },
      h('span', { class: 't-ico' }, icone('plus')),
      h('span', { class: 't-txt' }, h('b', null, 'Créer ma partie'), h('span', null, 'Dessine une carte et choisis tes règles')));

  e.append(
    h('header', { class: 'barre' },
      h('div', { class: 'logo' }, icone('ampoule'), h('span', null, 'Lueurs')),
      h('div', { class: 'barre-d' }, h('button', { class: 'btn rond', title: 'Paramètres', onclick: ouvrirParametres }, icone('reglages')))),
    h('main', { class: 'menu' },
      h('div', { class: 'menu-g' }, deco),
      h('div', { class: 'menu-d' },
        jouer,
        h('div', { class: 'tuiles' },
          tuileDefi('jour'),
          tuileDefi('semaine'),
          tuile('liste', 'Configurations', D.configs.length ? D.configs.length + ' enregistrée' + (D.configs.length > 1 ? 's' : '') : 'Aucune pour l’instant', ouvrirConfigs),
          tuile('carte', 'Cartes', D.cartes.length ? D.cartes.length + ' enregistrée' + (D.cartes.length > 1 ? 's' : '') : 'Aucune pour l’instant', ouvrirCartes)))));
}

function lancerConfig(cfg, entrainement = false) {
  const carte = trouverCarte(cfg.carte);
  if (!carte || carte.zones.length < 2) { infoBulle('Pas de carte', 'Cette configuration n’a pas de carte jouable (au moins 2 zones). Modifie-la pour en choisir une.'); return; }
  /* ordre « tiré une fois puis gardé » : le tirage est fait à la 1re partie et enregistré dans la configuration */
  if (cfg.garde && !cfg.graine) {
    cfg.graine = 1 + Math.floor(Math.random() * 2e9);
    if (typeof Reglage !== 'undefined' && Reglage.cfg && Reglage.cfg.id === cfg.id) Reglage.cfg.graine = cfg.graine;
  }
  if (trouverConfig(cfg.id)) { D.derniere = cfg.id; sauverDonnees(); }
  Partie.lancer(cfg, carte, Object.assign(cfg.garde ? { garde: cfg.graine } : {}, entrainement ? { entrainement: true } : {}));
}
function enregistrerRecord(carteId, score) {
  const deja = D.records[carteId] || 0;
  const nouveauRecord = score > deja && deja > 0;
  if (score > deja) D.records[carteId] = score;
  sauverDonnees();
  return { record: deja, nouveauRecord };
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
function parPageGrille() { return window.innerWidth >= 1100 ? 8 : 6; }
function messageVide(texte, bouton, f) {
  return h('div', { class: 'vide-msg' }, h('p', null, texte), bouton ? h('button', { class: 'btn principal', onclick: f }, icone('plus'), bouton) : null);
}

/* ---------- résumé des règles ---------- */
function puces(cfg) {
  const p = [];
  if (cfg.pv > 1) p.push(['coeur', cfg.pv + ' vies']);
  if (cfg.depart > 1) p.push(['ampoule', 'Départ ' + cfg.depart + ' lumières']);
  if (cfg.ajout > 1) p.push(['plus', '+' + cfg.ajout + ' par manche']);
  if (cfg.objectif) p.push(['cible', 'Objectif ' + cfg.objectif]);
  if (cfg.chronoAppui) p.push(['chrono', String(cfg.chronoAppui).replace('.', ',') + ' s par appui']);
  if (cfg.chronoManche) p.push(['chrono', String(cfg.chronoManche).replace('.', ',') + ' s par manche']);
  if (cfg.chronoPartie) p.push(['chrono', formatDuree(cfg.chronoPartie)]);
  if (cfg.vitesse !== 1) p.push(['droite', 'Vitesse ×' + String(cfg.vitesse).replace('.', ',')]);
  if (cfg.acceleration) p.push(['droite', 'Accélère ' + String(cfg.acceleration).replace('.', ',') + ' %']);
  if (cfg.rappels) p.push(['revoir', cfg.rappels + ' revoir']);
  if (cfg.aide) p.push(['ampoule', 'Indice après ' + String(cfg.aide).replace('.', ',') + ' s']);
  if (cfg.generation === 'nouvelle') p.push(['de', 'Toujours neuve']);
  if (cfg.ordre === 'inverse') p.push(['gauche', 'À l’envers']);
  if (cfg.brouillage) p.push(['de', 'Brouillage']);
  if (cfg.rotation) p.push(['tourner', 'Tourne ×' + String(cfg.rotation).replace('.', ',')]);
  if (!cfg.son) p.push(['son', 'Sans son']);
  if (!cfg.lumiere) p.push(['son', 'Son seul']);
  if (!cfg.symboles) p.push(['oeil', 'Sans symboles']);
  if (cfg.zonesActives && cfg.zonesActives.length) p.push(['zones', cfg.zonesActives.length + ' zones choisies']);
  if (cfg.sequence && cfg.sequence.length) p.push(['liste', 'Ordre fixé (' + cfg.sequence.length + ')']);
  else if (cfg.garde) p.push(['liste', 'Même ordre à chaque partie']);
  else if (cfg.defiHasard) p.push(['de', 'Ordre différent à chaque essai']);
  if (cfg.repetition === 'non') p.push(['croix', 'Pas 2 fois de suite']);
  return p;
}
function rangeePuces(cfg, max = 99) {
  const p = puces(cfg);
  const r = h('div', { class: 'puces' });
  if (!p.length) r.append(h('span', { class: 'puce' }, icone('vrai'), 'Règles de base'));
  p.slice(0, max).forEach(([i, t]) => r.append(h('span', { class: 'puce' }, icone(i), t)));
  if (p.length > max) r.append(h('span', { class: 'puce' }, '+' + (p.length - max)));
  return r;
}
function resumeRegles(cfg, carte, rec = { lib: 'Record sur cette carte', v: D.records[carte.id] }) {
  return h('div', { class: 'resume' },
    h('div', { class: 'resume-g' }, apercu(carte, { actives: cfg.zonesActives && cfg.zonesActives.length ? new Set(cfg.zonesActives) : null }),
      h('p', { class: 'doux' }, carte.nom + ' — ' + zonesActivesDe(cfg, carte).length + ' zones')),
    h('div', { class: 'resume-d' },
      rangeePuces(cfg, 10),
      h('p', null, rec.lib + ' : ', h('b', null, rec.v ? String(rec.v) : 'aucun'))));
}

/* ---------- défis du jour et de la semaine : même plateau et mêmes règles pour tout le monde ;
   l'ordre des lumières est soit le même pour tout le monde, soit tiré à nouveau à chaque essai ---------- */
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const dateCle = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dateTxt = (d) => d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getMonth()];
const cacheDefis = {};
/* variantes possibles : un défi du jour en tire une, un défi de la semaine deux (et va un peu plus vite) */
const VARIANTES_DEFI = [
  (c) => { c.chronoAppui = 3; }, (c) => { c.ordre = 'inverse'; }, (c) => { c.brouillage = true; },
  (c) => { c.vitesse += 0.4; }, (c) => { c.rotation = 1; }, (c) => { c.generation = 'nouvelle'; c.pv += 1; },
  (c) => { c.depart += 1; }, (c) => { c.acceleration = 4; }, (c) => { c.son = false; },
];
function tirerPlateau(r, grand) {
  const ent = (a, b) => a + Math.floor(r() * (b - a + 1));
  const formes = {
    carres: () => ({ cols: ent(2, grand ? 5 : 4), rangs: ent(2, grand ? 4 : 3), ecart: 14 }),
    ronds: () => ({ cols: ent(2, grand ? 5 : 4), rangs: ent(2, grand ? 4 : 3), ecart: 14 }),
    hexa: () => ({ cols: ent(3, grand ? 5 : 4), rangs: ent(2, 3), ecart: 10 }),
    triangles: () => ({ cols: ent(4, grand ? 8 : 6), rangs: 2, ecart: 10 }),
    losanges: () => ({ cols: ent(2, grand ? 5 : 4), rangs: ent(2, 3), ecart: 10 }),
    cercle: () => ({ parts: ent(4, 8), anneaux: grand ? 2 : 1, ecart: 14 }),
    bandes: () => ({ nombre: ent(4, grand ? 9 : 6), sens: ent(0, 1), ecart: 10 }),
    petales: () => ({ petales: ent(5, grand ? 10 : 8), largeur: 70, coeur: ent(0, 1) }),
    mosaique: () => ({ nombre: ent(grand ? 9 : 5, grand ? 14 : 9), graine: ent(1, 999), ecart: 10 }),
  };
  const [min, max] = grand ? [9, 16] : [4, 9];
  let zones = null, cle = 'carres';
  for (let essai = 0; essai < 30; essai++) {
    cle = choisir(r, Object.keys(formes));
    const p = Object.assign(paramsDefaut(cle), formes[cle]());
    zones = generer(cle, p);
    if (zones.length >= min && zones.length <= max) break;
  }
  return zones;
}
function defi(sorte) {
  const auj = new Date();
  const debut = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - (sorte === 'semaine' ? (auj.getDay() + 6) % 7 : 0));
  const cle = sorte + '-' + dateCle(debut);
  if (cacheDefis[sorte] && cacheDefis[sorte].cle === cle) return cacheDefis[sorte];
  const fin = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + (sorte === 'semaine' ? 7 : 1));
  const r = alea(hacher('lueurs-defi-' + cle));
  const grand = sorte === 'semaine';
  const titre = grand ? 'Défi de la semaine' : 'Défi du jour';
  const periode = grand ? 'Du ' + dateTxt(debut) + ' au ' + dateTxt(new Date(fin.getTime() - 864e5)) : 'Le ' + dateTxt(debut);
  const carte = { id: 'defi-' + cle, nom: titre, fond: choisir(r, FONDS), zones: tirerPlateau(r, grand) };
  const instrument = choisir(r, Object.keys(INSTRUMENTS).filter((k) => k !== 'aucun'));
  carte.zones.forEach((z) => { z.son = instrument; });
  symbolesAuto(carte);
  /* départ à 2 lumières au minimum (souvent 3 ou 4) pour ne pas perdre de temps */
  const depart = grand ? entre(r, 3, 4) : choisir(r, [2, 3, 3, 4]);
  const cfg = completerConfig({ id: 'defi-' + cle, nom: titre, carte: carte.id, pv: grand ? 3 : 2, depart });
  const graine = hacher('seq-' + cle);
  /* un défi sur deux : ordre différent à chaque essai ; sinon le même pour tout le monde */
  if (r() < 0.5) cfg.defiHasard = true; else { cfg.garde = true; cfg.graine = graine; }
  melanger(VARIANTES_DEFI.slice(), r).slice(0, grand ? 2 : 1).forEach((f) => f(cfg));
  if (grand) cfg.vitesse += 0.25;
  cfg.vitesse = Math.round(cfg.vitesse * 100) / 100;
  cacheDefis[sorte] = { sorte, cle, titre, periode, fin, carte, cfg, ico: grand ? 'couronne' : 'calendrier' };
  return cacheDefis[sorte];
}
function ouvrirDefi(sorte) {
  const d = defi(sorte);
  const reste = Math.max(0, d.fin - new Date()), heures = Math.floor(reste / 36e5), min = Math.floor(reste / 6e4) % 60;
  const delai = heures >= 24 ? Math.floor(heures / 24) + ' j ' + (heures % 24) + ' h' : heures + ' h ' + String(min).padStart(2, '0');
  fenetre({ titre: d.titre, symbole: d.ico, large: true, corps: h('div', { class: 'pile' },
    h('p', { class: 'doux' }, d.periode + ' — même plateau et mêmes règles pour tout le monde. ' + (d.cfg.garde ? 'Même ordre des lumières pour tout le monde.' : 'L’ordre des lumières change à chaque essai.') + ' Prochain défi dans ' + delai + '.'),
    resumeRegles(d.cfg, d.carte, { lib: 'Ton meilleur score à ce défi', v: D.defis[d.cle] })),
  boutons: [{ t: 'Fermer' }, boutonGarderDefi(d), { t: 'S’entraîner', ico: 'ampoule', f: () => lancerDefi(d, true) }, { t: 'Jouer le défi', ico: 'jouer', principal: true, f: () => lancerDefi(d) }] });
}
function lancerDefi(d, entrainement = false) {
  Partie.lancer(d.cfg, d.carte, Object.assign({ defi: d.cle, titre: d.titre }, d.cfg.garde ? { garde: d.cfg.graine } : {}, entrainement ? { entrainement: true } : {}));
}
/* garder un défi pour toujours : il devient une configuration (avec sa carte) dans « Configurations » */
const defiGarde = (cle) => D.configs.find((c) => c.defiOrigine === cle) || null;
function boutonGarderDefi(d) {
  const deja = defiGarde(d.cle);
  return { t: deja ? 'Déjà gardé' : 'Garder', ico: deja ? 'vrai' : 'sauver', inactif: !!deja, f: () => garderDefi(d) };
}
function garderDefi(d) {
  if (defiGarde(d.cle)) return;
  const nom = d.titre + (d.sorte === 'semaine' ? ' — ' + d.periode.replace(/^Du /, 'du ') : ' — ' + d.periode.replace(/^Le /, ''));
  const carte = copie(d.carte); carte.id = uid('k'); carte.nom = nom;
  const cfg = copie(d.cfg); cfg.id = uid('c'); cfg.nom = nom; cfg.carte = carte.id; cfg.defiOrigine = d.cle;
  D.cartes.push(carte); D.configs.push(cfg);
  sauverDonnees();
  annonce('Défi gardé dans tes configurations');
}
function enregistrerDefi(cle, score) {
  const deja = D.defis[cle];
  const nouveauRecord = deja != null && score > deja;
  if (deja == null || score > deja) D.defis[cle] = score;
  sauverDonnees();
  return { record: deja || 0, nouveauRecord, defi: true };
}

/* ---------- écran des configurations ---------- */
function ouvrirConfigs() {
  const e = $('e-configs');
  e.textContent = '';
  const corps = h('main', { class: 'liste-ecran' });
  e.append(barreHaut('Configurations', allerMenu,
    h('button', { class: 'btn', onclick: importer }, icone('importer'), 'Importer'),
    h('button', { class: 'btn principal', onclick: () => ouvrirReglage(null) }, icone('plus'), 'Nouvelle')), corps);
  paginer(corps, D.configs.slice().reverse(), parPageGrille(), (cfg) => {
    const carte = trouverCarte(cfg.carte);
    return h('button', { class: 'carte-item', onclick: () => detailConfig(cfg) },
      carte ? apercu(carte, { symboles: false, actives: cfg.zonesActives && cfg.zonesActives.length ? new Set(cfg.zonesActives) : null }) : h('div', { class: 'apercu vide' }, 'Pas de carte'),
      h('div', { class: 'ci-nom' }, cfg.nom),
      rangeePuces(cfg, 2),
      h('div', { class: 'ci-bas' }, carte && D.records[carte.id] ? h('span', null, icone('etoile', 'ico mini'), 'Record ' + D.records[carte.id]) : h('span', { class: 'doux' }, carte ? 'Pas encore de record' : '')));
  }, messageVide('Aucune configuration. Crée la tienne : une carte, tes règles, et c’est parti.', 'Nouvelle configuration', () => ouvrirReglage(null)));
  montrerEcran('e-configs');
}
function detailConfig(cfg) {
  const carte = trouverCarte(cfg.carte);
  const boutons = [
    { t: 'Supprimer', ico: 'corbeille', danger: true, f: () => confirmer('Supprimer', 'Supprimer la configuration « ' + cfg.nom + ' » ? (La carte et son record sont gardés.)', 'Supprimer', () => {
      D.configs = D.configs.filter((c) => c !== cfg); sauverDonnees(); ouvrirConfigs();
    }) },
    { t: 'Partager', ico: 'partager', f: () => exporter(cfg) },
    { t: 'Dupliquer', ico: 'copie', f: () => { const c = copie(cfg); c.id = uid('c'); c.nom = cfg.nom + ' (copie)'; D.configs.push(c); sauverDonnees(); ouvrirConfigs(); } },
    { t: 'Modifier', ico: 'modifier', f: () => ouvrirReglage(cfg) },
  ];
  if (carte) boutons.push({ t: 'S’entraîner', ico: 'ampoule', f: () => lancerConfig(cfg, true) }, { t: 'Jouer', ico: 'jouer', principal: true, f: () => lancerConfig(cfg) });
  fenetre({ titre: cfg.nom, symbole: 'liste', large: true, corps: carte ? resumeRegles(cfg, carte) : h('p', null, 'Cette configuration n’a plus de carte : modifie-la pour en choisir une.'), boutons });
}

/* ---------- écran des cartes ---------- */
function ouvrirCartes() {
  const e = $('e-cartes');
  e.textContent = '';
  const corps = h('main', { class: 'liste-ecran' });
  const nouvelle = () => ouvrirEditeur(nouvelleCarte(), { retour: () => ouvrirCartes(), modeles: true });
  e.append(barreHaut('Cartes', allerMenu, h('button', { class: 'btn principal', onclick: nouvelle }, icone('plus'), 'Nouvelle carte')), corps);
  paginer(corps, D.cartes.slice().reverse(), parPageGrille(), (carte) => h('button', { class: 'carte-item', onclick: () => detailCarte(carte) },
    apercu(carte),
    h('div', { class: 'ci-nom' }, carte.nom),
    h('div', { class: 'ci-bas' }, h('span', null, icone('zones', 'ico mini'), carte.zones.length + ' zones'),
      D.records[carte.id] ? h('span', null, icone('etoile', 'ico mini'), 'Record ' + D.records[carte.id]) : h('span', { class: 'doux' }, 'Pas de record'))),
  messageVide('Aucune carte. Dessine ton premier plateau : grille, cercle, zones à main levée…', 'Nouvelle carte', nouvelle));
  montrerEcran('e-cartes');
}
function detailCarte(carte) {
  const utilisee = D.configs.filter((c) => c.carte === carte.id);
  const boutons = [
    { t: 'Supprimer', ico: 'corbeille', danger: true, f: () => confirmer('Supprimer', 'Supprimer la carte « ' + carte.nom + ' » et son record ?' + (utilisee.length ? ' ' + utilisee.length + ' configuration(s) l’utilisent : il faudra leur choisir une autre carte.' : ''), 'Supprimer', () => {
      D.cartes = D.cartes.filter((c) => c !== carte);
      delete D.records[carte.id];
      for (const c of utilisee) { c.carte = null; c.zonesActives = null; c.sequence = null; }
      sauverDonnees(); ouvrirCartes();
    }) },
    { t: 'Dupliquer', ico: 'copie', f: () => { const c = copie(carte); c.id = uid('k'); c.nom = carte.nom + ' (copie)'; D.cartes.push(c); sauverDonnees(); ouvrirCartes(); } },
    { t: 'Modifier', ico: 'modifier', f: () => ouvrirEditeur(carte, { retour: () => ouvrirCartes() }) },
    { t: 'Jouer avec', ico: 'jouer', principal: true, f: () => ouvrirReglage(null, { carte: carte.id }) },
  ];
  fenetre({ titre: carte.nom, symbole: 'carte', large: true, boutons, corps: h('div', { class: 'resume' },
    h('div', { class: 'resume-g' }, apercu(carte)),
    h('div', { class: 'resume-d' },
      h('p', null, h('b', null, String(carte.zones.length)), ' zones'),
      h('p', null, 'Record sur cette carte : ', h('b', null, D.records[carte.id] ? String(D.records[carte.id]) : 'aucun')),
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
  for (const k in cfg) if (JSON.stringify(cfg[k]) !== JSON.stringify(CONFIG_DEFAUT[k])) court[k] = cfg[k];
  const code = encoder({ cfg: court, carte });
  const etat = h('p', { class: 'doux' }, 'Copie en cours…');
  const copier = () => {
    if (!navigator.clipboard) { etat.textContent = 'Le presse-papiers n’est pas disponible ici.'; return; }
    navigator.clipboard.writeText(code).then(() => { etat.textContent = 'Code copié (' + code.length + ' caractères) : colle-le où tu veux.'; }, () => { etat.textContent = 'La copie a été refusée : réessaie avec le bouton.'; });
  };
  fenetre({ titre: 'Partager « ' + cfg.nom + ' »', symbole: 'partager', corps: h('div', { class: 'pile' },
    h('p', null, 'Un code qui contient la configuration et sa carte est copié dans le presse-papiers. La personne qui le reçoit le colle dans Configurations → Importer.'), etat),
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
        cfg.id = uid('c');
        if (o.carte && Array.isArray(o.carte.zones)) {
          const k = o.carte; k.id = uid('k');
          D.cartes.push(k); cfg.carte = k.id;
        } else if (!trouverCarte(cfg.carte)) cfg.carte = null;
        D.configs.push(cfg); sauverDonnees();
        f.fermer(); annonce('Configuration importée'); ouvrirConfigs();
      } catch (err) { annonce('Code illisible', 'croix'); }
    } }] });
  setTimeout(() => zone.focus(), 50);
}

/* ---------- paramètres ---------- */
function ouvrirParametres() {
  const curseur = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: D.reglages.volume, class: 'curseur' });
  const val = h('b', null, Math.round(D.reglages.volume * 100) + ' %');
  curseur.addEventListener('input', () => { Son.volume(+curseur.value); val.textContent = Math.round(curseur.value * 100) + ' %'; });
  curseur.addEventListener('change', () => { sauverDonnees(); Son.note(67, 0.25); });
  fenetre({ titre: 'Paramètres', symbole: 'reglages', corps: h('div', { class: 'pile' },
    h('div', { class: 'ligne-reglage' }, h('span', { class: 'lib' }, 'Volume des sons'), h('div', { class: 'volume' }, curseur, val)),
    h('button', { class: 'btn danger', onclick: () => confirmer('Tout effacer', 'Effacer toutes tes cartes, configurations et records ? Impossible à annuler.', 'Tout effacer', () => { localStorage.removeItem(CLE_SAUVEGARDE); D = donneesVides(); sauverDonnees(); allerMenu(); }) }, icone('corbeille'), 'Tout effacer')),
  boutons: [{ t: 'Fermer', principal: true }] });
}

/* ---------- démarrage ---------- */
window.addEventListener('DOMContentLoaded', () => {
  chargerDonnees();
  allerMenu();
});
