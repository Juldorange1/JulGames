/* Phase — boucle de jeu, commandes, sauvegarde, menus, chrono, records et fantômes. */
(function () {
'use strict';
const M = window.Moteur, NIV = window.Niveaux, R = window.Rendu, SON = window.Son, Gen = window.Gen, tr = window.Langue.t;
const PARF = window.PARFAITS || {};
const HUM = window.HUMAINS || {};                 // bot « humain » : plus lent, mais reproductible (très dur pour un humain)
const FAC = window.FACILES || {};                 // bot « facile » : touches tenues longtemps, faisable par un humain
const BOTS = { facile: FAC, humain: HUM, parfait: PARF };
const botDe = (t) => BOTS[t] || PARF;
const MUET = /[?&]muet\b/.test(location.search);
const VERSION = (/v=(\d+)/.exec((document.currentScript || {}).src || '') || [])[1] || '?';

/* ---------- Liste des niveaux ---------- */
const LISTE = [];
NIV.ZONES.forEach((z, zi) => z.niveaux.forEach((nv, k) => LISTE.push({ def: nv, zone: z, zi, k, id: nv.id })));
const parId = {};
LISTE.forEach((l, i) => { parId[l.id] = i; });

/* ---------- Sauvegarde ---------- */
const CLE = 'phase_v2';
const TOUCHES_DEF = {
  gauche: ['KeyA', 'ArrowLeft'], droite: ['KeyD', 'ArrowRight'], haut: ['KeyW', 'ArrowUp'], bas: ['KeyS', 'ArrowDown'],
  saut: ['Space', 'KeyC'], solide: ['KeyJ', 'KeyV'], liquide: ['KeyK', 'KeyB'], gaz: ['KeyL', 'KeyN'], plasma: ['Semicolon', 'Comma'],
  recommencer: ['KeyR'], pause: ['Escape', 'KeyP']
};
const NOMS_ACTIONS = { gauche: 'Gauche', droite: 'Droite', haut: 'Haut', bas: 'Bas (fracas)', saut: 'Saut / giclée / jet', solide: 'État 1 (selon le niveau)', /* traduits à l'affichage */
  liquide: 'État 2 (selon le niveau)', gaz: 'État 3 (selon le niveau)', plasma: 'État 4 (selon le niveau)', recommencer: 'Recommencer', pause: 'Pause' };
let S = { il: {}, course: {}, infini: {}, reglages: { sons: 0.5, musique: 0.5, fantome: 'record', entrees: false, tremble: true }, touches: null, essais: 0, morts: 0 };
try { const d = JSON.parse(localStorage.getItem(CLE)); if (d) S = Object.assign(S, d); } catch (err) { /* pas de stockage */ }
if (!S.infini) S.infini = {};
if (!S.defis) S.defis = {};
if (!S.succes) S.succes = {};
S.reglages = Object.assign({ sons: 0.5, musique: 0.5, fantome: 'record', entrees: true, tremble: true, langue: window.Langue.detecter(), tactile: 'auto' }, S.reglages);
if (!S.medV2) { for (const id in S.il) if (S.il[id] && S.il[id].mMax === 4) S.il[id].mMax = 6; S.medV2 = 1; }   // Platine et Diamant ajoutés : le Parfait passe de 4 à 6
// vitesse réduite, invincibilité et charges infinies n'existent plus (le mode Entraînement les remplace)
S.reglages.vitesse = 1; S.reglages.invincible = false; S.reglages.chargesInf = false;
if (!S.reglages.entreesV2) { S.reglages.entrees = true; S.reglages.entreesV2 = 1; }   // les touches affichées sont maintenant visibles par défaut (désactivables)
window.Langue.choisir(S.reglages.langue);
if (!S.touches) S.touches = JSON.parse(JSON.stringify(TOUCHES_DEF));
for (const k in TOUCHES_DEF) if (!S.touches[k]) S.touches[k] = TOUCHES_DEF[k].slice();
/* ---------- Éclats ◆ : monnaie de la boutique ---------- */
if (!S.bonus) S.bonus = { eclats: 0, jours: {}, infini: {} };
if (!S.skins) S.skins = { achats: ['base', 'rien'], corps: 'base', accessoire: 'rien', depense: 0 };
// Apparences : 6 catégories équipées en même temps ; la forme et la couleur de l'état restent toujours reconnaissables.
// Prix croissants : un peu plus chers depuis que chaque drapeau rapporte un cristal ◆ (environ 18 000 pour tout posséder).
const PRIX = [0, 15, 25, 40, 60, 80, 110, 150, 200, 260, 340, 440, 560, 720];
const CATS = {
  contour: { nom: 'Contour', icone: '◻', liste: [['base', 'Normal'], ['blanc', 'Blanc'], ['noir', 'Noir'], ['rose', 'Rose'], ['cyan', 'Cyan'], ['vert', 'Vert'], ['rouge', 'Rouge'], ['violet', 'Violet'], ['argent', 'Argent'], ['or', 'Or'], ['neon', 'Néon pulsant'], ['feu', 'Feu'], ['galaxie', 'Galaxie'], ['arcenciel', 'Arc-en-ciel']] },
  motif: { nom: 'Motif', icone: '▦', liste: [['rien', 'Aucun'], ['rayures', 'Rayures'], ['points', 'Points'], ['damier', 'Damier'], ['zigzag', 'Zigzag'], ['ecailles', 'Écailles'], ['coeurs', 'Cœurs'], ['etoiles', 'Étoiles'], ['facettes', 'Facettes'], ['circuit', 'Circuit'], ['lave', 'Lave'], ['brillant', 'Brillant'], ['nebuleuse', 'Nébuleuse'], ['arcenciel', 'Arc-en-ciel']] },
  yeux: { nom: 'Yeux', icone: '👀', liste: [['base', 'Normaux'], ['ronds', 'Ronds'], ['fache', 'Fâché'], ['endormi', 'Endormi'], ['surpris', 'Surpris'], ['mignon', 'Mignon'], ['cyclope', 'Cyclope'], ['croix', 'Croix'], ['lunettes', 'Lunettes'], ['masque', 'Masque'], ['coeur', 'Cœurs'], ['etoile', 'Étoiles'], ['robot', 'Robot'], ['flamme', 'Flammes']] },
  tete: { nom: 'Coiffe', icone: '🎩', liste: [['rien', 'Aucune'], ['noeud', 'Nœud'], ['bandeau', 'Bandeau'], ['casquette', 'Casquette'], ['bonnet', 'Bonnet'], ['oreilles', 'Oreilles'], ['antenne', 'Antenne'], ['chapeau', 'Chapeau'], ['crete', 'Crête'], ['plume', 'Plume'], ['cornes', 'Cornes'], ['aureole', 'Auréole'], ['diademe', 'Diadème'], ['couronne', 'Couronne']] },
  trainee: { nom: 'Traînée', icone: '✨', liste: [['rien', 'Aucune'], ['poussiere', 'Poussière'], ['bulles', 'Bulles'], ['feuilles', 'Feuilles'], ['neige', 'Neige'], ['notes', 'Notes'], ['pixels', 'Pixels'], ['etincelles', 'Étincelles'], ['coeurs', 'Cœurs'], ['etoiles', 'Étoiles'], ['eclairs', 'Éclairs'], ['flammes', 'Flammes'], ['ombre', 'Ombre'], ['arcenciel', 'Arc-en-ciel']] },
  aura: { nom: 'Aura', icone: '◎', liste: [['rien', 'Aucune'], ['douce', 'Douce'], ['glace', 'Glacée'], ['rose', 'Rose'], ['toxique', 'Toxique'], ['feu', 'Brûlante'], ['ombre', 'Sombre'], ['doree', 'Dorée'], ['electrique', 'Électrique'], ['pulsar', 'Pulsar'], ['etoilee', 'Étoilée'], ['divine', 'Divine'], ['neant', 'Néant'], ['arcenciel', 'Arc-en-ciel']] }
};
// ancienne boutique : on rend tous les éclats dépensés (les objets ont changé)
if (!S.app) S.app = { achats: {}, equipe: { contour: 'base', motif: 'rien', yeux: 'base', tete: 'rien', trainee: 'rien', aura: 'rien' }, depense: 0 };
function prixDe(cat, id) { const k = CATS[cat].liste.findIndex(x => x[0] === id); return k < 0 ? 0 : PRIX[k]; }
function possede(cat, id) { return prixDe(cat, id) === 0 || !!S.app.achats[cat + ':' + id]; }
// Barème (environ un éclat toutes les une à deux minutes de jeu, quel que soit le mode) :
// niveau fini +1, chaque médaille obtenue +1 (jusqu'à 4), éclat ◆ du niveau +3 ; défi du jour +3, de la semaine +8, du mois +20 ;
// Infini, Infini à drapeaux et Survivant : +1 par minute et demie de partie.
function eclatsGagnes() {
  let n = S.bonus.eclats;
  for (const id in S.il) { const r = S.il[id]; if (!r) continue; if (r.t != null) n += 1; if (r.eclat) n += 3; n += r.mMax || 0; }
  return n;
}
function gainTemps(frames) { return Math.floor(frames / (90 * 60)); }
function eclatsDispo() { return eclatsGagnes() - S.app.depense; }
function appliquerApparence() { R.choisirApparence(Object.assign({}, S.app.equipe)); }
function gagnerBonus(n) { S.bonus.eclats += n; return n; }
// raccourcis de la manette (numéros de boutons, réglables)
const MANETTE_DEF = { saut: 0, solide: 2, liquide: 3, gaz: 1, recommencer: 8, pause: 9 };
const NOMS_BOUTONS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3', '↑', '↓', '←', '→', 'Home'];
if (!S.manette) S.manette = Object.assign({}, MANETTE_DEF);
let attenteManette = null;
function sauver() {
  S.sauveT = Date.now();
  try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (err) { /* plein ou bloqué */ }
  // programme Steam : la sauvegarde part aussi dans le cloud (quelques secondes après la dernière modification)
  if (STEAM) { clearTimeout(sauver.t); sauver.t = setTimeout(() => { try { STEAM.cloudEcrire(JSON.stringify(S)); } catch (err) { } }, 3000); }
}
const STEAM = window.shiftrunSteam || null;
let LB_PRET = false;
if (STEAM) {
  STEAM.classementPret().then(v => { LB_PRET = !!v; }).catch(() => {});
  // au lancement : si la sauvegarde du cloud est plus récente (autre ordinateur), on la reprend
  STEAM.cloudLire().then(txt => {
    if (!txt) return;
    try { const d = JSON.parse(txt); if ((d.sauveT || 0) > (S.sauveT || 0) + 1000) { localStorage.setItem(CLE, txt); location.reload(); } } catch (err) { }
  }).catch(() => {});
}

/* ---------- Noms des touches (disposition du clavier) ---------- */
const AZERTY = { KeyA: 'Q', KeyQ: 'A', KeyW: 'Z', KeyZ: 'W', Semicolon: 'M', KeyM: ',', Comma: ';', Period: ':', Slash: '!' };
function nomTouche(code) {
  if (!code) return '—';
  const sp = { Space: 'Espace', Escape: 'Échap', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: 'Maj', ShiftRight: 'Maj d.',
    ControlLeft: 'Ctrl', Enter: 'Entrée', Tab: 'Tab', Backspace: 'Retour' };
  if (sp[code]) return tr(sp[code]);
  if (AZERTY[code] && window.Langue.langue === 'fr') return AZERTY[code];
  return code.replace(/^Key|^Digit/, '');
}
function touchePhase(p) { return nomTouche(S.touches[['solide', 'liquide', 'gaz', 'plasma'][p]][0]); }

/* ---------- Entrées ---------- */
const tenues = new Set();
let manettePrec = 0, manetteNav = 0, dernierePad = null, sourceEntree = 'clavier';
addEventListener('keydown', ev => { if (ev.isTrusted) sourceEntree = 'clavier'; }, true);
// noms des touches d'état et de saut affichés : ceux de la manette si on joue à la manette
const nomsEtatsHUD = () => sourceEntree === 'pad' ? ['solide', 'liquide', 'gaz'].map(a => NOMS_BOUTONS[S.manette[a]] || '#' + S.manette[a]) : [0, 1, 2].map(touchePhase);
const nomSautHUD = () => sourceEntree === 'pad' ? (NOMS_BOUTONS[S.manette.saut] || 'A') : tr('saut');
// petite vibration de la manette (chute, explosion)
function vibrer(force, duree) {
  if (rattrapage) return;
  try { const a = dernierePad && dernierePad.vibrationActuator; if (a && a.playEffect) a.playEffect('dual-rumble', { duration: duree, strongMagnitude: force, weakMagnitude: force * 0.6 }); } catch (err) { /* manette sans vibration */ }
}
const BITS = { gauche: M.E.G, droite: M.E.D, haut: M.E.H, bas: M.E.B, saut: M.E.SAUT, solide: M.E.S, liquide: M.E.L, gaz: M.E.Z, plasma: M.E.P };
const tactile = { bits: 0 };
function lireEntrees() {
  let b = 0;
  for (const a in BITS) for (const c of S.touches[a]) if (tenues.has(c)) { b |= BITS[a]; break; }
  b |= manette() | tactile.bits;
  if ((b & M.E.G) && (b & M.E.D)) b &= ~(M.E.G | M.E.D);
  return b;
}
function manette() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let b = 0, sp = 0;
  for (const p of pads) {
    if (!p) continue;
    dernierePad = p;
    if (p.buttons.some(x => x && x.pressed) || Math.abs(p.axes[0] || 0) > 0.4 || Math.abs(p.axes[1] || 0) > 0.4) sourceEntree = 'pad';
    const bt = (i) => p.buttons[i] && p.buttons[i].pressed;
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (ax < -0.4 || bt(14)) b |= M.E.G;
    if (ax > 0.4 || bt(15)) b |= M.E.D;
    if (ay < -0.5 || bt(12)) b |= M.E.H;
    if (ay > 0.5 || bt(13)) b |= M.E.B;
    const mn = S.manette;
    if (bt(mn.saut)) b |= M.E.SAUT;
    if (bt(mn.solide)) b |= M.E.S;
    if (bt(mn.liquide)) b |= M.E.L;
    if (bt(mn.gaz)) b |= M.E.Z;
    if (bt(mn.recommencer)) sp |= 1;
    if (bt(mn.pause)) sp |= 2;
  }
  const presse = sp & ~manettePrec; manettePrec = sp;
  if (presse & 1) action('recommencer');
  if (presse & 2) action('pause');
  return b;
}

/* ---------- Partie en cours ---------- */
let J = null;          // { mode, cat, idx, n, e, entrees[], fantome, course }
let ecran = 'menu';
let echec = 0, messageT = 0, message = '', recadrer = true;

function charger(idx, opts) {
  const L = LISTE[idx];
  const n = M.charger(L.def);
  const e = M.nouvelEtat(n);
  if (opts && opts.demarre) e.demarre = true;
  R.preparer(n, L.zone.theme);
  recadrer = true;
  return { L, n, e, entrees: [] };
}
function fantomePour(id) {
  const choix = S.reglages.fantome;
  let s = null, ecl = false;
  if (choix === 'record' && S.il[id] && S.il[id].f) s = S.il[id].f;
  else if (BOTS[choix] && BOTS[choix][id]) s = BOTS[choix][id].f;
  if (!s) return null;
  const ent = M.decompresser(s);
  while (ent.length && !ent[0]) ent.shift();
  const n = M.charger(LISTE[parId[id]].def);
  return { n, e: M.nouvelEtat(n), ent, i: 0, eclat: ecl };
}
// chaque niveau a sa musique à lui (54 morceaux)
function musiqueNiveau(idx) {
  const cle = 'n' + (idx % 54 + 1), L = LISTE[idx], lg = L.def.carte[0].length;
  // rythme en accord avec le jeu : plus vite dans les zones dures, encore plus dans les niveaux courts
  const v = Math.min(1.28, 1.08 + (L.zi || 0) * 0.015 + (lg < 450 ? 0.08 : lg < 600 ? 0.04 : 0));
  SON.tempoMusique(cle, v);
  return cle;
}
function lancerNiveau(idx) {
  const c = charger(idx);
  J = Object.assign(c, { mode: 'niveau', idx, fantome: fantomePour(LISTE[idx].id) });
  S.essais++;
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique(musiqueNiveau(idx));
  S.cumul.rejeux++;
}
function regarder(idx, cle) {
  const id = LISTE[idx].id, p = cle === 'record' ? S.il[id] : cle.startsWith('humain') ? HUM[id] : cle.startsWith('facile') ? FAC[id] : PARF[id];
  const fz = cle.endsWith('-eclat') ? (p && p.fe) : (p && p.f);
  if (!fz) return;
  const c = charger(idx);
  const ent = M.decompresser(fz);
  while (ent.length && !ent[0]) ent.shift();
  J = Object.assign(c, { mode: 'fantome', cleRejeu: cle, vitesse: 1, pauseRejeu: false, idx, rejeu: ent, ri: 0, quoi: cle === 'record' ? 'ton record' : cle === 'facile' ? 'le robot Difficile' : cle === 'facile-eclat' ? 'le robot Difficile avec l’éclat ◆' : cle === 'humain' ? 'le robot Professionnel' : cle === 'humain-eclat' ? 'le robot Professionnel avec l’éclat ◆' : cle === 'parfait-eclat' ? 'le Parfait avec l’éclat ◆' : 'le Parfait' });
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique(musiqueNiveau(idx));
}
// speedrun : « any » = le jeu entier ; « z1 » à « z9 » = les 6 niveaux d'une zone d'affilée, un seul chrono
function bornesCourse(cat) {
  if (cat && cat[0] === 'z') { const zi = +cat.slice(1) - 1, l = LISTE.map((x, i) => [x, i]).filter(([x]) => x.zi === zi).map(([, i]) => i); return [l[0], l[l.length - 1]]; }
  return [0, LISTE.length - 1];
}
function nomCourse(cat) { return cat && cat[0] === 'z' ? tr('Speedrun de la zone {0}', cat.slice(1)) : tr('Speedrun du jeu entier'); }
function menuSpeedrun() {
  J = null; ecran = 'menu';
  const ligne = (cat, nom) => { const pb = S.course[cat], [a, b] = bornesCourse(cat); return `<button class="btn carte" data-a="course-${cat}"><b>${nom}</b><small>${b - a + 1} ${tr('niveaux')} · ${pb ? tr('record : {0}', R.chrono(pb.t)) : '—'}</small></button>`; };
  montrer(`<h2>⏱ ${tr('Speedrun')}</h2><p class="note">${tr('Plusieurs niveaux d’affilée avec un seul chrono. Tomber te renvoie au dernier drapeau, le chrono continue.')}</p>
    <div class="grille">${NIV.ZONES.map((z, zi) => ligne('z' + (zi + 1), tr('Zone {0}', zi + 1) + ' · ' + tr(z.nom))).join('')}</div>
    <div class="menu ligne"><button class="btn" data-a="accueil" autofocus>${tr('Retour')}</button></div>`, 'large');
}
// bouton « niveau » qui enchaîne plusieurs niveaux d'affilée (menu des niveaux)
function boutonCourse(cat, nom, ferme, cls) {
  const pb = S.course[cat], [a, b] = bornesCourse(cat);
  return `<button class="btn niv course ${cls}" data-a="course-${cat}" ${ferme ? 'disabled' : ''}><b>⏱ ${nom}</b> ${tr('{0} niveaux d’affilée, un seul chrono', b - a + 1)}<small>${tr('Record')} : ${pb ? R.chrono(pb.t) : '—'}</small></button>`;
}
function lancerCourse(cat) {
  const [d0, d1] = bornesCourse(cat);
  if (cat && cat[0] === 'z') nivZone = +cat.slice(1) - 1;
  const c = charger(d0);
  J = Object.assign(c, { mode: 'course', cat, idx: d0, fantome: null, course: { splits: [], total: 0, d0, d1 } });
  S.essais++;
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique(1);
}
/* ---------- Modes infinis ---------- */
const TOUTES = [0, 1, 2, 3];
function lancerInfini(mode) {
  const graine = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  const monde = new Gen.Infini(graine, mode, mode === 3 ? { drapeaux: true, rampe: [0.1, 0.02] } : undefined);
  if (mode === 3) monde.opts.drapeaux = true;
  const def = { id: 'inf' + mode, nom: 'Infini', phases: monde.etats.slice(), etats: monde.etats, carte: monde.ajouter(6), panneaux: [] };
  const n = M.charger(def);
  const e = M.nouvelEtat(n);
  R.preparer(n, (x) => monde.theme(x));
  recadrer = true;
  J = { mode: 'infini', imode: mode, monde, n, e, entrees: [], L: { id: 'inf' + mode, def, zi: 0 }, salle: 0, finT: 0 };
  S.essais++;
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique('infini');
}
/* ---------- Classement mondial (programme Steam) : les meilleurs temps et leurs fantômes ---------- */
let CLASSEMENT = [];
function classementMondial(idx) {
  const id = LISTE[idx].id;
  montrer(`<h2>🌐 ${tr('Classement mondial')} · ${id}</h2><p class="note">${tr('Chargement…')}</p>`, 'large');
  STEAM.classementTop('niveau-' + id, 10).then(l => {
    CLASSEMENT = l || [];
    montrer(`<h2>🌐 ${tr('Classement mondial')} · ${id} ${tr(LISTE[idx].def.nom)}</h2>
      <table class="rec"><tr><th>#</th><th>${tr('Joueur')}</th><th>${tr('Temps')}</th><th></th></tr>
      ${CLASSEMENT.map((en, k) => `<tr><td>${k + 1}</td><td>${en.nom}</td><td>${R.chrono(en.temps)}</td><td>${en.fantome ? `<button class="btn mini" data-a="fantome-mondial" data-i="${idx}" data-k="${k}">▶ ${tr('fantôme')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="4">${tr('Personne pour l’instant : sois le premier !')}</td></tr>`}</table>
      <div class="menu ligne"><button class="btn" data-a="jouer" data-i="${idx}" autofocus>▶ ${tr('Jouer ce niveau')}</button><button class="btn" data-a="niveaux">${tr('Niveaux')}</button></div>`, 'large');
  }).catch(() => montrer(`<h2>🌐 ${tr('Classement mondial')}</h2><p class="note">${tr('Classement indisponible.')}</p><div class="menu ligne"><button class="btn" data-a="niveaux" autofocus>${tr('Niveaux')}</button></div>`, 'large'));
}
// rejouer les entrées d'un autre joueur (fantôme du classement)
function regarderEntrees(idx, ent, nom) {
  const c = charger(idx);
  while (ent.length && !ent[0]) ent.shift();
  J = Object.assign(c, { mode: 'fantome', vitesse: 1, pauseRejeu: false, idx, rejeu: ent, ri: 0, quoi: nom });
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique(musiqueNiveau(idx));
}
/* ---------- Didacticiel ---------- */
function lancerTuto() {
  const n = M.charger(NIV.TUTO), e = M.nouvelEtat(n);
  R.preparer(n, 'carriere');
  recadrer = true;
  J = { mode: 'tuto', n, e, entrees: [], L: { id: 'tuto', def: NIV.TUTO, zi: 0 }, salle: 0, finT: 0 };
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique(1);
}
function finTuto() {
  const premiere = !S.tutoVu;
  S.tutoVu = true;
  const gain = premiere ? gagnerBonus(5) : 0;
  sauver();
  ecran = 'fin'; SON.attenuer(true);
  montrer(`<div class="fin"><div class="nomniv">🎓 ${tr('Didacticiel')}</div><div class="temps">${tr('Bravo !')}</div>
    <div class="lignes"><div>${tr('Tu connais l’essentiel. Chaque niveau te donne ses propres transformations : lis les panneaux du début.')}</div>${gain ? `<div class="rose">+${gain} ◆ ${tr('pour la boutique')}</div>` : ''}</div>${statsHTML()}
    <div class="menu ligne"><button class="btn" data-a="jouer" data-i="0" autofocus>▶ ${tr('Premier niveau')}</button><button class="btn" data-a="tuto">${tr('Recommencer')}</button><button class="btn" data-a="accueil">${tr('Menu')}</button></div></div>`, 'fin');
}
/* ---------- Défis spéciaux : descendre ou monter très loin ---------- */
const SPECIAUX = [
  { id: 'd100', nom: 'Descente de 100 m', but: 'Descends au fond d’un puits de 100 mètres.', sens: 'bas', m: 100, graine: 11, gain: 3 },
  { id: 'a100', nom: 'Ascension de 100 m', but: 'Grimpe tout en haut d’un puits de 100 mètres.', sens: 'haut', m: 100, graine: 23, gain: 3 },
  { id: 'd250', nom: 'Abîme de 250 m', but: 'Une descente vertigineuse de 250 mètres.', sens: 'bas', m: 250, graine: 37, gain: 6 }
];
if (!S.speciaux) S.speciaux = {};
function lancerSpecial(id) {
  const sp = SPECIAUX.find(x => x.id === id); if (!sp) return;
  const r = Gen.vertical(sp.graine, sp.sens, sp.m);
  const def = { id: 'sp-' + id, nom: sp.nom, phases: r.etats.slice(), etats: r.etats, carte: r.carte, panneaux: [] };
  const n = M.charger(def), e = M.nouvelEtat(n);
  R.preparer(n, () => sp.sens === 'bas' ? 'abysses' : 'orage');
  recadrer = true;
  J = { mode: 'special', sp, n, e, entrees: [], L: { id: def.id, def, zi: 0 }, salle: 0, finT: 0, y0: e.y };
  S.essais++;
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique('defi');
}
function finSpecial() {
  const sp = J.sp, t = J.e.temps, ancien = S.speciaux[sp.id];
  const record = !ancien || t < ancien.t;
  const gain = !ancien ? gagnerBonus(sp.gain) : 0;
  if (record && !assiste()) S.speciaux[sp.id] = { t };
  sauver();
  ecran = 'fin'; SON.attenuer(true);
  montrer(`<div class="fin"><div class="nomniv">${tr(sp.nom)}</div><div class="temps">${R.chrono(t)}</div>
    <div class="lignes">${record ? '<div class="vert">' + tr(ancien ? 'Nouveau record !' : 'Premier temps enregistré') + '</div>' : `<div>${tr('Record : {0}', '<b>' + R.chrono(ancien.t) + '</b>')}</div>`}
    ${gain ? `<div class="rose">+${gain} ◆ ${tr('pour la boutique')}</div>` : ''}${verifierSucces({ mode: 'special' })}</div>${statsHTML()}
    <div class="menu ligne"><button class="btn" data-a="special" data-s="${sp.id}" autofocus>${tr('Recommencer')}</button><button class="btn" data-a="accueil">${tr('Menu')}</button></div></div>`, 'fin');
}
/* ---------- Survivant : une arène, des ennemis de plus en plus nombreux ; on les écrase en leur sautant dessus ---------- */
// 4 arènes ; leurs bords se renvoient (tomber en bas ramène en haut, sortir à droite ramène à gauche)
const ARENES = [
  { id: 'fosse', nom: 'La fosse', theme: 'orage' },
  { id: 'tours', nom: 'Les deux tours', theme: 'chaufferie' },
  { id: 'cage', nom: 'La cage', theme: 'usine' },
  { id: 'ciel', nom: 'Le ciel ouvert', theme: 'glacier' },
  { id: 'geysers', nom: 'Les geysers', theme: 'aqueduc' },
  { id: 'ressorts', nom: 'Les ressorts', theme: 'carriere' },
  { id: 'balcons', nom: 'Les balcons', theme: 'coeur' },
  { id: 'labo', nom: 'Le laboratoire', theme: 'abysses' },
  { id: 'escalier', nom: 'Le grand escalier', theme: 'carriere' },
  { id: 'pont', nom: 'Le pont suspendu', theme: 'orage' },
  { id: 'pyramide', nom: 'La pyramide', theme: 'chaufferie' },
  { id: 'puits', nom: 'Les deux puits', theme: 'abysses' },
  { id: 'colonnes', nom: 'Les colonnes', theme: 'usine' },
  { id: 'jardin', nom: 'Le jardin suspendu', theme: 'glacier' },
  { id: 'ruche', nom: 'La ruche', theme: 'carriere' },
  { id: 'croix', nom: 'La croisée', theme: 'usine' },
  { id: 'terrasses', nom: 'Les terrasses', theme: 'aqueduc' },
  { id: 'iles', nom: 'Les îles', theme: 'abysses' },
  { id: 'zigzag', nom: 'Le zigzag', theme: 'chaufferie' },
  { id: 'arche', nom: 'La grande arche', theme: 'orage' }
];
// toutes les arènes ont la même richesse : au moins 4 plateformes, des bords qui renvoient de l'autre côté,
// et au moins deux sortes d'objets (geysers g, ressorts s, tremplins ( ), plaques qui transforment : ; &)
// arène générée : plateformes, trous qui renvoient en haut, bords qui renvoient de l'autre côté
function areneHasard(graine) {
  const rng = Gen.hasard(graine), Wd = 46, l = [];
  for (let y = 0; y < Gen.HAUT; y++) l.push(new Array(Wd).fill('#'));
  const c = (xa, ya, xb, yb, ch) => { for (let y = ya; y <= yb; y++) for (let x = Math.max(1, xa); x <= Math.min(Wd - 2, xb); x++) l[y][x] = ch; };
  c(1, 6, Wd - 2, 19, '.');
  const sol = 2;                                      // toujours un petit trou qui renvoie en haut (comme les arènes dessinées)
  if (sol === 2) { const a = 15 + Math.floor(rng() * 12); c(a, 20, a + 2, 20, '}'); c(a, 5, a + 2, 5, '{'); }
  // étages de plateformes, jamais trop haut pour être atteints
  for (const y of [16, 13, 10]) {
    let x = 2 + Math.floor(rng() * 4);
    while (x < Wd - 6) { const lg = 4 + Math.floor(rng() * 6); if (rng() < 0.8) c(x, y, x + lg, y, '#'); x += lg + 3 + Math.floor(rng() * 5); }
  }
  { let a = 6 + Math.floor(rng() * 32); if (Math.abs(a - 22) < 4) a += 8; c(a, 14, a + 1, 19, '#'); }      // toujours un pilier
  // de temps en temps : geysers, ressorts, tremplins ou plaques qui transforment, posés sur le sol (jamais sous une plateforme)
  const libreHaut = (x) => { for (let y = 14; y <= 18; y++) if (l[y][x] !== '.') return false; return true; };
  const tous = ['g', 's', ':;&'], objets = [];        // plus aucun tremplin en Survivant
  while (objets.length < 2) { const o = tous[Math.floor(rng() * 3)]; if (!objets.includes(o)) objets.push(o); }   // toujours deux sortes d'objets
  for (const o of objets) for (let k = 0, mis = 0; k < 80 && mis < 3; k++) {          // 3 de chaque sorte
    const x = 3 + Math.floor(rng() * (Wd - 6)), ch = o.length === 1 ? o : o[Math.floor(rng() * o.length)];
    if (l[19][x] === '.' && l[20][x] === '#' && l[19][x - 1] === '.' && l[19][x + 1] === '.' && (ch !== 'g' || libreHaut(x)) && Math.abs(x - 22) > 4) { l[19][x] = ch; mis++; }
  }
  const ya = 6 + Math.floor(rng() * 6); for (let y = ya; y <= 19; y++) { l[y][0] = 'W'; l[y][Wd - 1] = 'X'; }   // bords qui renvoient de l'autre côté
  const x0 = 20 + Math.floor(rng() * 6); c(x0 - 1, sol === 1 ? 18 : 19, x0 + 1, sol === 1 ? 18 : 19, '.'); l[sol === 1 ? 17 : 19][x0] = '@';
  if (sol === 1) c(x0 - 2, 18, x0 + 2, 18, '#');
  return l.map(r => r.join(''));
}
function areneSurvie(id) {
  const Wd = 46, l = [];
  for (let y = 0; y < Gen.HAUT; y++) l.push(new Array(Wd).fill('#'));
  const c = (xa, ya, xb, yb, ch) => { for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) l[y][x] = ch; };
  c(1, 6, Wd - 2, 19, '.');
  const plates = (lst) => { for (const [a, b, y] of lst) c(a, y, b, y, '#'); };
  const trouBas = (a, b) => { c(a, 20, b, 20, '}'); c(a, 5, b, 5, '{'); };
  const cotes = (ya, yb) => { c(0, ya, 0, yb, 'W'); c(Wd - 1, ya, Wd - 1, yb, 'X'); };
  const pose = (lst) => { for (const [x, y, ch] of lst) if (l[y][x] === '.' && l[y + 1][x] === '#') l[y][x] = ch; };   // un objet posé sur un sol
  if (id === 'tours') {
    plates([[8, 12, 16], [33, 37, 16], [19, 26, 12], [8, 12, 9], [33, 37, 9]]);
    c(14, 10, 15, 19, '#'); c(30, 10, 31, 19, '#');                 // deux tours
    trouBas(19, 26); cotes(6, 19);
    pose([[3, 19, ':'], [42, 19, '&'], [10, 15, 's'], [35, 15, 's']]);
  } else if (id === 'cage') {
    c(1, 6, Wd - 2, 19, '.');
    for (let y = 9; y <= 17; y += 4) for (let x = 4; x < Wd - 6; x += 9) c(x + (y % 8 ? 4 : 0), y, x + (y % 8 ? 7 : 3), y, '#');
    trouBas(20, 25); cotes(6, 19);
    pose([[3, 19, ':'], [42, 19, ';'], [16, 19, 'g'], [31, 19, 'g']]);
  } else if (id === 'ciel') {
    plates([[4, 9, 15], [16, 22, 12], [24, 30, 16], [34, 41, 11], [10, 14, 9], [28, 31, 8]]);
    trouBas(21, 23); cotes(6, 19);
    pose([[12, 19, 's'], [32, 19, 's'], [2, 19, 'g'], [43, 19, 'g']]);
  } else if (id === 'escalier') {                      // marches de chaque côté qui montent vers le centre
    plates([[2, 6, 17], [7, 10, 15], [11, 14, 13], [15, 18, 11], [27, 30, 11], [31, 34, 13], [35, 38, 15], [39, 43, 17], [20, 25, 8]]);
    trouBas(21, 24); cotes(6, 19);
    pose([[17, 19, 'g'], [28, 19, 'g'], [4, 19, ':'], [41, 19, ';']]);
  } else if (id === 'pont') {                          // un long pont au milieu, un vide en dessous qui renvoie en haut
    plates([[6, 39, 13], [2, 5, 16], [40, 43, 16], [12, 17, 9], [28, 33, 9]]);
    for (const x of [10, 35]) l[13][x] = '.';
    trouBas(15, 30); cotes(6, 19);
    pose([[3, 19, 's'], [42, 19, 's'], [8, 12, ':'], [37, 12, '&']]);
  } else if (id === 'pyramide') {                      // une pyramide de blocs au centre
    c(14, 17, 31, 19, '#'); c(17, 15, 28, 16, '#'); c(20, 13, 25, 14, '#');
    plates([[3, 8, 14], [37, 42, 14], [8, 12, 10], [33, 37, 10]]);
    cotes(6, 19);
    pose([[24, 12, 'g'], [11, 19, ';'], [34, 19, ':']]);
  } else if (id === 'puits') {                         // deux puits qui renvoient en haut, trois îlots
    trouBas(9, 12); trouBas(33, 36);
    plates([[14, 31, 15], [3, 8, 12], [37, 42, 12], [18, 27, 10]]);
    cotes(6, 19);
    pose([[4, 19, 'g'], [41, 19, 'g'], [16, 19, 's'], [29, 19, 's']]);
  } else if (id === 'colonnes') {                      // une forêt de colonnes basses, des geysers dessus
    for (const x of [6, 13, 31, 38]) c(x, 15, x + 1, 19, '#');
    plates([[2, 9, 11], [36, 43, 11], [15, 30, 12], [19, 26, 8]]);
    trouBas(20, 25); cotes(6, 19);
    pose([[6, 14, 'g'], [39, 14, 'g'], [10, 19, '&'], [35, 19, ':']]);
  } else if (id === 'jardin') {                        // plein de petites plateformes éparpillées
    plates([[3, 5, 16], [9, 12, 14], [16, 18, 17], [27, 29, 17], [33, 36, 14], [40, 42, 16], [6, 9, 10], [14, 17, 11], [28, 31, 11], [36, 39, 10], [20, 25, 13]]);
    trouBas(21, 24); cotes(6, 19);
    pose([[2, 19, 's'], [43, 19, 's'], [10, 13, ';']]);
  } else if (id === 'geysers') {                       // des geysers qui projettent tout en haut, des plateformes hautes
    plates([[2, 7, 11], [13, 19, 9], [26, 32, 9], [38, 43, 11], [17, 28, 15]]);
    for (const x of [10, 35]) l[19][x] = 'g';
    l[14][22] = 'g';                                    // un geyser sur la plateforme du milieu
    cotes(6, 19);
  } else if (id === 'ressorts') {                      // des ressorts au sol, des étages à atteindre d'un bond
    plates([[3, 8, 14], [14, 20, 10], [25, 31, 10], [37, 42, 14], [18, 27, 15]]);
    for (const x of [2, 11, 34, 43]) l[19][x] = 's';
    trouBas(21, 23); cotes(8, 19);
  } else if (id === 'balcons') {                       // deux étages de balcons de chaque côté, une passerelle au milieu
    plates([[2, 8, 15], [37, 43, 15], [2, 8, 10], [37, 43, 10], [14, 31, 12], [19, 26, 16]]);
    trouBas(21, 24); cotes(6, 19);
    pose([[11, 19, 's'], [34, 19, 's'], [22, 11, 'g']]);
  } else if (id === 'ruche') {                         // des alvéoles : petites plateformes en quinconce
    plates([[4, 8, 16], [13, 17, 16], [28, 32, 16], [37, 41, 16], [8, 12, 13], [19, 26, 13], [33, 37, 13], [4, 8, 10], [13, 17, 10], [28, 32, 10], [37, 41, 10]]);
    trouBas(21, 24); cotes(6, 19);
    pose([[2, 19, 'g'], [43, 19, 'g'], [22, 12, '&'], [10, 19, ':']]);
  } else if (id === 'croix') {                         // un grand T au centre, deux puits
    c(22, 11, 23, 19, '#');
    plates([[14, 31, 11], [3, 9, 15], [36, 42, 15], [5, 11, 9], [34, 40, 9]]);
    trouBas(9, 12); trouBas(33, 36); cotes(6, 19);
    pose([[16, 19, 's'], [29, 19, 's'], [3, 19, ':'], [42, 19, ';']]);
  } else if (id === 'terrasses') {                     // des terrasses qui montent d'un côté
    plates([[2, 11, 16], [9, 20, 13], [18, 29, 10], [33, 43, 13], [36, 43, 16]]);
    trouBas(26, 29); cotes(6, 19);
    pose([[31, 19, 'g'], [23, 19, 's'], [15, 12, ':'], [40, 12, '&']]);
  } else if (id === 'iles') {                          // presque pas de sol : des îles au-dessus de deux grands vides
    trouBas(4, 14); trouBas(31, 41);
    plates([[5, 10, 15], [35, 40, 15], [14, 20, 11], [25, 31, 11], [3, 8, 9], [37, 42, 9], [18, 27, 15]]);
    cotes(6, 19);
    pose([[17, 19, 'g'], [28, 19, 'g'], [22, 14, 's'], [2, 19, ';']]);
  } else if (id === 'zigzag') {                        // trois longs étages décalés
    plates([[2, 30, 16], [15, 43, 12], [2, 30, 8]]);
    trouBas(34, 37); cotes(6, 19);
    pose([[40, 19, 's'], [20, 11, ':'], [10, 15, '&'], [40, 11, 'g']]);
  } else if (id === 'arche') {                         // une grande arche sur deux piliers
    c(8, 12, 9, 19, '#'); c(36, 12, 37, 19, '#');
    plates([[8, 20, 11], [25, 37, 11], [14, 31, 15], [2, 5, 15], [40, 43, 15], [18, 27, 8]]);
    trouBas(21, 24); cotes(6, 19);
    pose([[4, 19, 's'], [41, 19, 's'], [12, 10, 'g'], [33, 10, 'g']]);
  } else if (id === 'labo') {                          // des plaques qui transforment en un autre état (sans charge)
    plates([[3, 9, 15], [36, 42, 15], [14, 20, 11], [25, 31, 11], [19, 26, 16]]);
    l[19][8] = ':'; l[19][37] = ';'; l[10][17] = '&'; l[10][28] = ':'; l[19][12] = 'g';
    trouBas(29, 31); cotes(6, 19);
  } else {
    plates([[5, 12, 16], [33, 40, 16], [17, 28, 13], [3, 9, 10], [36, 42, 10], [19, 26, 9]]);
    trouBas(22, 24); cotes(14, 19);
    pose([[14, 19, 'g'], [31, 19, 'g'], [3, 19, 's'], [42, 19, 's']]);
  }
  if (id === 'pyramide') l[12][22] = '@';                // départ au sommet de la pyramide
  else if (id === 'pont') l[12][22] = '@';               // départ sur le pont
  else l[19][id === 'ciel' || id === 'fosse' || id === 'croix' ? 19 : 22] = '@';
  return l.map(r => r.join(''));
}
function choixSurvie() {
  J = null; ecran = 'menu';
  S.survieCartes = S.survieCartes || {};
  montrer(`<h2>⚔ ${tr('Survivant')}</h2><p class="note">${tr('Des ennemis de plus en plus nombreux et de plus en plus variés. Pour les écraser, il suffit que le bas de ton corps touche leur tête (sauf les hérissés !). Foncer sur eux en plasma te tue. Les bords bleus te renvoient de l’autre côté.')}</p>
    <div class="grille">${ARENES.map((a, k) => `<button class="btn carte" data-a="survie" data-i="${k}" ${k === 0 ? 'autofocus' : ''}><b>${tr(a.nom)}</b><small>${S.survieCartes[a.id] ? tr('record : {0}', R.chrono(S.survieCartes[a.id].t) + ' · ' + S.survieCartes[a.id].kills + ' ✖') : '—'}</small></button>`).join('')}</div>
    <div class="menu ligne"><button class="btn" data-a="accueil">${tr('Retour')}</button></div>`, 'large');
}
/* ---------- Arène du jour : une arène à la forme inhabituelle et une règle spéciale, les mêmes pour tout le monde ce jour-là ---------- */
const REGLES_JOUR = [
  { id: 'geants', nom: 'Les géants', but: 'Ennemis plus gros, avec un bouclier de plus' },
  { id: 'nuee', nom: 'La nuée', but: 'Que des petits rapides, deux par deux', types: ['petit'] },
  { id: 'ciel', nom: 'Ciel hostile', but: 'Que des ennemis volants', types: ['volant', 'fantome', 'rapace'] },
  { id: 'tirs', nom: 'Pluie de tirs', but: 'Que des tireurs et des archers', types: ['tireur', 'archer'] },
  { id: 'elites', nom: 'Tous élites', but: 'Chaque ennemi a un bouclier et va plus vite' },
  { id: 'boss', nom: 'Défilé de boss', but: 'Un boss tous les 8 ennemis écrasés' },
  { id: 'mines', nom: 'Champ de mines', but: 'Que des bombes et des sauteurs', types: ['bombe', 'sauteur', 'rebond'] },
  { id: 'eclats', nom: 'Tout éclate', but: 'Chaque ennemi écrasé lâche des éclats' }
];
const FORMES_JOUR = 5;
function regleJour(cle) {
  const n = Math.round(Date.UTC(Math.floor(cle / 10000), Math.floor(cle / 100) % 100 - 1, cle % 100) / 864e5);
  return { n, regle: REGLES_JOUR[n % REGLES_JOUR.length], forme: (n * 3 + 1) % FORMES_JOUR };
}
function areneJour(graine, forme) {
  const rng = Gen.hasard(graine), Wd = 46, l = [];
  for (let y = 0; y < Gen.HAUT; y++) l.push(new Array(Wd).fill('#'));
  const c = (xa, ya, xb, yb, ch) => { for (let y = ya; y <= yb; y++) for (let x = Math.max(1, xa); x <= Math.min(Wd - 2, xb); x++) l[y][x] = ch; };
  const trou = (a, b) => { c(a, 20, b, 20, '}'); c(a, 5, b, 5, '{'); };
  const al = (a, b) => a + Math.floor(rng() * (b - a + 1));
  c(1, 6, Wd - 2, 19, '.');
  for (let y = 6; y <= 19; y++) { l[y][0] = 'W'; l[y][Wd - 1] = 'X'; }
  let x0 = 22, y0 = 19;
  if (forme === 0) {                                   // damier : des blocs en quinconce sur trois étages
    const d = al(0, 3);
    for (let y = 16, k = 0; y >= 8; y -= 4, k++) for (let x = 2 + d + (k % 2 ? 4 : 0); x < Wd - 5; x += 8) c(x, y, x + 3, y, '#');
    trou(20, 25); x0 = 16;
  } else if (forme === 1) {                            // presque plus de sol : deux grands vides, des îlots
    trou(2, 18); trou(27, 43);
    for (const y of [16, 13, 10]) for (const [a, b] of [[2, 18], [27, 43]]) { let x = a + al(0, 3); while (x < b - 3) { const lg = al(3, 5); c(x, y, Math.min(b, x + lg), y, '#'); x += lg + al(3, 5); } }
    c(19, 12, 26, 12, '#');
  } else if (forme === 2) {                            // la grande tour : une tour au centre avec des corniches
    c(21, 9, 24, 19, '#');
    for (let y = 16, k = al(0, 1); y >= 10; y -= 3, k++) { if (k % 2) c(17, y, 20, y, '#'); else c(25, y, 28, y, '#'); }
    for (const [a, b, y] of [[3, 9, 15], [36, 42, 15], [7, 13, 11], [32, 38, 11], [2, 6, 8], [39, 43, 8]]) c(a, y, b, y, '#');
    trou(9, 12); trou(33, 36); x0 = 15;
  } else if (forme === 3) {                            // confettis : une trentaine de toutes petites plateformes
    for (let k = 0; k < 34; k++) { const x = al(2, Wd - 5), y = al(8, 17); let libre = true; for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 2; xx <= x + 3; xx++) if (l[yy][xx] === '#' && xx > 0 && xx < Wd - 1) libre = false; if (libre) c(x, y, x + 1, y, '#'); }
    trou(30, 33);
  } else {                                             // le grand vide : le sol n'existe plus qu'aux bords
    trou(8, 37);
    for (const [a, b, y] of [[10, 35, 15], [4, 14, 11], [31, 41, 11], [16, 29, 8]]) c(a, y, b, y, '#');
    for (const x of [al(14, 18), al(27, 31)]) l[15][x] = '.';
    y0 = 14;
  }
  const libreHaut = (x) => { for (let y = 14; y <= 18; y++) if (l[y][x] !== '.') return false; return true; };
  for (const o of forme === 4 ? ['s', ':;&'] : [['g', 's'][al(0, 1)], ':;&']) for (let k = 0, mis = 0; k < 80 && mis < 2; k++) {   // deux sortes d'objets posés sur le sol
    const x = al(2, Wd - 3), ch = o[al(0, o.length - 1)];
    if (l[19][x] === '.' && l[20][x] === '#' && l[19][x - 1] === '.' && l[19][x + 1] === '.' && (ch !== 'g' || libreHaut(x)) && Math.abs(x - x0) > 3) { l[19][x] = ch; mis++; }
  }
  c(x0 - 1, y0 - 1, x0 + 1, y0, '.'); l[y0][x0] = '@';
  return l.map(r => r.join(''));
}
function lancerAreneJour() { const cle = cleJour(), g = (cle * 7919) >>> 0; lancerSurvie(g, false, { jour: cle, alea: (g % 99991) + 1, depart: 0 }); }
function relancerSurvie() { if (J && J.jour) lancerAreneJour(); else lancerSurvie(); }
function lancerSurvie(graineImp, coop, opts) {
  opts = opts || {};
  // une arène au hasard à chaque partie : une des arènes dessinées, ou une arène générée (des milliers possibles)
  const graine = graineImp != null ? graineImp : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, k = graine % (ARENES.length + 8);
  const THM = ['orage', 'chaufferie', 'usine', 'glacier', 'abysses', 'coeur', 'carriere', 'aqueduc'];
  const jr = opts.jour ? regleJour(opts.jour) : null;
  const A = jr ? { id: 'jour', nom: jr.regle.nom, theme: THM[jr.n % THM.length] } : k < ARENES.length ? ARENES[k] : { id: 'hasard', nom: 'Arène inconnue', theme: THM[graine % THM.length] };
  const def = { id: 'survie', nom: 'Survivant', phases: [0, 3, 2], etats: [0, 3, 2], carte: jr ? areneJour(graine, jr.forme) : k < ARENES.length ? areneSurvie(A.id) : areneHasard(graine), panneaux: [] };
  const n = M.charger(def), e = M.nouvelEtat(n);
  R.preparer(n, () => A.theme);
  recadrer = true;
  // on commence à son record moins 15 ennemis écrasés, avec la difficulté qui va avec (vague = ennemis déjà apparus)
  const depart = opts.depart != null ? opts.depart : coop ? 0 : Math.max(0, ((S.survie && S.survie.kills) || 0) - 15);
  const alea = opts.alea || (Date.now() % 100000) + 1;
  J = { mode: 'survie', arene: A, n, e, entrees: [], L: { id: 'survie', def, zi: 0 }, salle: 0, finT: 0, monstres: [], balles: [], kills: depart, depart, maxEnnemis: 0, spawnT: 180, vague: depart, alea, alea0: alea, graine, coop: !!coop };
  if (jr) { Object.assign(J, { jour: opts.jour, regle: jr.regle.id, typesSpe: jr.regle.types, pasBoss: jr.regle.id === 'boss' ? 8 : 25 }); if (!opts.video) { message = tr(jr.regle.nom) + ' : ' + tr(jr.regle.but); messageT = 240; J.couleurMsg = '#ffd84a'; } }
  if (opts.defi) {                                           // défi de la semaine : des ennemis choisis, 2 minutes
    Object.assign(J, { defiS: true, periode: opts.defi.per, cle: opts.defi.cle, type: opts.defi.type, typesSpe: opts.defi.va.types, limite: opts.defi.va.limite, vague: 8, spawnT: 120 });
  }
  if (depart > 0 && !opts.defi && !opts.reprise) { message = tr('Départ à {0} ennemis écrasés (ton record − 15)', depart); messageT = 150; }
  if (!opts.reprise) S.essais++;
  if (!coop && !opts.defi && !opts.video && !opts.jour) { delete S.survieReprise; sauver(); }
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique('survie');
}
const R_BALLE = 3.5;                                  // rayon des projectiles : celui du dessin et de la zone mortelle
const FAUX = { phase: 0, bascule: 0, casses: [], boutons: [], craque: [], glaces: [] };
function hasardJ() { J.alea = (J.alea * 16807) % 2147483647; return J.alea / 2147483647; }
// les sortes d'ennemis (débloquées au fil des vagues) ; le rayon r est aussi celui du dessin et de la hitbox
const ENNEMIS = {
  marcheur: { r: 6.5, vague: 0 }, sauteur: { r: 6.5, vague: 2 }, volant: { r: 6, vague: 5 }, herisse: { r: 6.5, vague: 8 },
  tireur: { r: 6.5, vague: 10 }, rebond: { r: 5.5, vague: 12 }, fonceur: { r: 6, vague: 14 }, archer: { r: 6.5, vague: 16 }, lourd: { r: 8.5, vague: 18 },
  diviseur: { r: 7, vague: 20 }, invocateur: { r: 7.5, vague: 24 }, petit: { r: 4.5, vague: 999 }, fantome: { r: 6.5, vague: 22 }, bombe: { r: 6, vague: 27 },
  // après 75 ennemis écrasés, la partie continue de se durcir : deux nouveaux ennemis (débloqués au nombre d'ennemis écrasés)
  rapace: { r: 6, vague: 999, kills: 85 }, eclateur: { r: 6.5, vague: 999, kills: 110 },
  boss: { r: 14, vague: 999 }
};
// bonus du Survivant : ils apparaissent posés sur un sol, restent 10 s, et durent 8 s une fois pris
const BONUS_S = { bouclier: 'Bouclier : le prochain ennemi touché ne te tue pas', lent: 'Ennemis ralentis', charges: 'Charges infinies', sauts: 'Sauts plus hauts' };
// les boss : ils arrivent tous les 25 ennemis écrasés, chacun à son tour (même rond de rayon 14, même hitbox)
const BOSS_S = ['geant', 'canon', 'charge', 'spectre', 'marteau'];
const NOMS_BOSS = { geant: 'le Géant', canon: 'le Canonnier', charge: 'le Bélier', spectre: 'le Spectre', marteau: 'le Marteleur' };
const SEUIL_SURVIE = 20;                                  // au-delà, la difficulté monte bien plus doucement
// temps entre deux ennemis (en images) : il raccourcit normalement jusqu'au 20e, puis environ quatre fois plus lentement
const rythmeSurvie = (v) => v <= SEUIL_SURVIE ? Math.round(210 - v * 1.6) : Math.max(70, Math.round(210 - SEUIL_SURVIE * 1.6 - (v - SEUIL_SURVIE) * 0.4));
function nouveauMonstre(type, x, y) {
  return { type, r: ENNEMIS[type].r, x, y, vx: 0, vy: 0, dir: hasardJ() < 0.5 ? -1 : 1, sol: false, t: 0, pv: type === 'boss' ? 5 : type === 'lourd' ? 2 : 1, pvMax: type === 'boss' ? 5 : 1,
    // la vitesse monte jusqu'au 20e ennemi, puis ne bouge plus (ensuite, seuls le rythme d'arrivée et les nouveaux types changent)
    vit: (0.55 + Math.min(J.vague, SEUIL_SURVIE) * 0.01) * (type === 'petit' ? 1.4 : type === 'lourd' ? 0.6 : type === 'boss' ? 0.5 : 1), charge: 0, meche: 0, invisible: false, garde: 0,
    elite: false };
}
function majSurvie() {
  const e = J.e, n = J.n, T2 = M.T;
  if (!e.demarre || J.finT > 0) return;
  const dur = (px, py) => M.plein(n, FAUX, Math.floor(px / T2), Math.floor(py / T2));
  const pcx = e.x + 6, pcy = e.y + 6;
  if (J.prochainBoss == null) J.prochainBoss = (Math.floor(J.kills / (J.pasBoss || 25)) + 1) * (J.pasBoss || 25);
  const bossVient = J.kills >= J.prochainBoss && !J.monstres.some(m => m.type === 'boss');
  if (bossVient && !J.prochain) J.spawnT = Math.min(J.spawnT, 72);
  if (!J.prochain && J.spawnT <= 72) {                       // on annonce l'apparition à l'avance
    const types = J.typesSpe ? J.typesSpe.slice() : Object.keys(ENNEMIS).filter(t => ENNEMIS[t].kills ? J.kills >= ENNEMIS[t].kills : ENNEMIS[t].vague * 1.5 <= J.vague + 1);   // nouveaux ennemis plus espacés
    const xs = [4, 13, 22, 31, 40], type = bossVient ? 'boss' : types[Math.floor(hasardJ() * types.length)], r = ENNEMIS[type].r;
    let sorteBoss = null;
    if (bossVient) {                                          // les boss se suivent sans jamais se ressembler deux fois de suite
      J.prochainBoss = (Math.floor(J.kills / (J.pasBoss || 25)) + 1) * (J.pasBoss || 25);
      if (J.bossN == null) J.bossN = Math.floor(hasardJ() * BOSS_S.length);
      sorteBoss = BOSS_S[J.bossN++ % BOSS_S.length];
      message = tr('Un boss arrive : {0}', tr(NOMS_BOSS[sorteBoss])); messageT = 150; J.couleurMsg = '#ff6a6a';
    }
    if (type === 'volant' || type === 'fantome' || type === 'rapace') J.prochain = { type, x: xs[Math.floor(hasardJ() * xs.length)] * T2 + 2, y: 6 * T2 + 2 };
    else {
      if (!J.sols) {                                         // toutes les cases où un ennemi peut tenir debout
        J.sols = [];
        for (let ty = 7; ty < n.h - 1; ty++) for (let tx = 2; tx < n.w - 2; tx++)
          if (!dur(tx * T2 + 1, ty * T2 + 1) && !dur(tx * T2 + 1, (ty - 1) * T2 + 1) && !dur((tx + 1) * T2 + 1, ty * T2 + 1) && dur(tx * T2 + 1, (ty + 1) * T2 + 1) && dur((tx + 1) * T2 + 1, (ty + 1) * T2 + 1) && M.tuile(n, tx, ty) === M.VIDE) J.sols.push([tx, ty]);
      }
      const loin = J.sols.filter(([tx, ty]) => Math.hypot(tx * T2 - pcx, ty * T2 - pcy) > 9 * T2);
      const l2 = loin.length ? loin : J.sols, [tx, ty] = l2[Math.floor(hasardJ() * l2.length)] || [22, 18];
      J.prochain = { type, x: tx * T2 + T2 - r, y: (ty + 1) * T2 - 2 * r, sol: true };
    }
    if (sorteBoss) J.prochain.sorte = sorteBoss;
  }
  if (--J.spawnT <= 0) {
    J.vague++;
    const pr2 = J.prochain || { type: 'marcheur', x: 22 * T2, y: 6 * T2 }; J.prochain = null;
    const nm = nouveauMonstre(pr2.type, pr2.x, pr2.y); if (pr2.sol) nm.sol = true;
    if (nm.type === 'boss') nm.sorte = pr2.sorte || 'geant';
    // au-delà de 75 ennemis écrasés : de plus en plus d'élites (liseré doré : un coup de plus, un peu plus vifs)
    const audela = J.typesSpe ? 0 : Math.max(0, J.kills - 75);
    if (audela && nm.type !== 'boss' && nm.type !== 'petit' && hasardJ() < Math.min(0.45, audela * 0.006)) nm.elite = true;
    if (J.regle === 'elites' && nm.type !== 'boss') nm.elite = true;
    if (nm.elite) { nm.pv++; nm.pvMax = nm.pv; nm.vit *= 1.15; }
    if (J.regle === 'geants' && nm.type !== 'boss') { const r0 = nm.r; nm.r = Math.round(r0 * 1.35 * 2) / 2; nm.x -= nm.r - r0; nm.y -= 2 * (nm.r - r0); nm.pv++; nm.pvMax = nm.pv; }
    if (J.regle === 'nuee') { const p2 = nouveauMonstre('petit', nm.x + 12, nm.y); p2.sol = nm.sol; p2.dir = -nm.dir; J.monstres.push(p2); }                   // élite : plus résistant, un peu plus vif
    J.monstres.push(nm);
    // … et ils arrivent de plus en plus souvent (jusqu'à deux fois plus vite vers 150 ennemis écrasés, puis encore un peu)
    J.spawnT = Math.max(40, Math.round(rythmeSurvie(J.vague) * (audela ? Math.max(0.42, 1 - audela / 150) : 1)));
  }
  J.maxEnnemis = Math.max(J.maxEnnemis, J.monstres.length);
  // bonus à ramasser : un toutes les 20 s environ, posé sur un sol loin du joueur ; il disparaît au bout de 10 s
  J.bonusS = J.bonusS || [];
  const autres = partenairesVivants();
  if (J.sols && J.sols.length && (J.bonusT = (J.bonusT || 900) - 1) <= 0) {
    J.bonusT = 1000 + Math.floor(hasardJ() * 400);
    const l2 = J.sols.filter(([tx, ty]) => Math.hypot(tx * T2 - pcx, ty * T2 - pcy) > 6 * T2), [tx, ty] = l2[Math.floor(hasardJ() * l2.length)] || J.sols[0];
    const sortes = Object.keys(BONUS_S);
    J.bonusS.push({ x: tx * T2 + T2, y: (ty + 1) * T2 - 7, sorte: sortes[Math.floor(hasardJ() * sortes.length)], vie: 600 });
  }
  J.bonusS = J.bonusS.filter(b => {
    if (--b.vie <= 0) return false;
    if (e.mortT === 0 && M.polyCercle(M.formeJoueur(e), b.x, b.y, 6)) {          // ramassé (cercle = son dessin)
      appliquerBonusS(b.sorte, true); e.ev |= M.EV.BONUS; e.evX = Math.floor(b.x / T2); e.evY = Math.floor(b.y / T2);
      return false;
    }
    for (const p of autres) if (M.polyCercle(M.formeJoueur(p), b.x, b.y, 6)) {   // ramassé par un autre joueur
      if (b.sorte === 'lent') appliquerBonusS('lent', false);                  // ralentir les ennemis vaut pour tous
      EnLigne.envoyer({ t: 'bonus', sorte: b.sorte }, p.num);
      return false;
    }
    return true;
  });
  const A = J.actifs || {};
  for (const k of ['lent', 'charges', 'sauts']) if (A[k] > 0) A[k]--;
  if (A.charges > 0) e.charges = M.K.charges;
  if (A.sauts > 0) { e.bonus = Math.max(e.bonus, 1.25); e.bonusT = e.temps + 2; }
  const fLent = A.lent > 0 ? 0.5 : 1;

  const boucler = (m) => {
    const cx = m.x + m.r, cy = m.y + m.r, tx = Math.floor(cx / T2), ty = Math.floor(cy / T2), i = ty * n.w + tx, tt = M.tuile(n, tx, ty), j = n.boucle.get(i);
    if (j === undefined) return;
    if (tt === M.BOUCLE_B && m.vy > 0) m.y = Math.floor(j / n.w) * T2 + 1;
    else if (tt === M.BOUCLE_D && m.vx > 0) m.x = (j % n.w) * T2 + 1;
    else if (tt === M.BOUCLE_G && m.vx < 0) m.x = (j % n.w + 1) * T2 - m.r * 2 - 1;
  };
  for (const m of J.monstres) {
    m.t++; if (m.touchT > 0) m.touchT--;
    const d2 = m.r * 2, cx = m.x + m.r, cy = m.y + m.r;
    let tcx = pcx, tcy = pcy;
    for (const p of autres) { const qx = p.x + 6, qy = p.y + 6; if (e.mortT > 0 || Math.hypot(qx - cx, qy - cy) < Math.hypot(tcx - cx, tcy - cy)) { tcx = qx; tcy = qy; } }   // il vise le joueur le plus proche
    if (m.type === 'boss' && m.sorte === 'spectre') {               // le Spectre flotte à travers les murs et lâche un anneau de tirs
      const dx = tcx - cx, dy = tcy - cy, dd = Math.hypot(dx, dy) || 1;
      m.vx = dx / dd * 0.36; m.vy = dy / dd * 0.36 + Math.sin(m.t * 0.05) * 0.3;
      m.x += m.vx * fLent; m.y += m.vy * fLent; m.dir = Math.sign(m.vx) || m.dir;
      if (m.t % 220 === 110) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; J.balles.push([cx + Math.cos(a) * m.r, cy + Math.sin(a) * m.r, Math.cos(a) * 1.4, Math.sin(a) * 1.4, 200, 0]); }
      continue;
    }
    if (m.type === 'rapace') {                                     // vole vers le joueur, s'arrête, montre sa ligne, puis pique
      if (m.prep > 0) { m.prep--; if (m.prep === 0) m.charge = 40; }
      else if (m.charge > 0) m.charge--;
      else if (m.t % 200 === 100) { const dx = tcx - cx, dy = tcy - cy, dd = Math.hypot(dx, dy) || 1; m.prep = 40; m.dx = dx / dd; m.dy = dy / dd; }
      if (m.prep > 0) { m.vx = 0; m.vy = 0; }
      else if (m.charge > 0) { m.vx = m.dx * 2.6; m.vy = m.dy * 2.6; }
      else { const dx = tcx - cx, dy = tcy - cy, dd = Math.hypot(dx, dy) || 1; m.vx = dx / dd * 0.55; m.vy = dy / dd * 0.55 + Math.sin(m.t * 0.08) * 0.3; }
      m.x += m.vx * fLent; m.y += m.vy * fLent; m.dir = Math.sign(m.vx) || m.dir;
      continue;
    }
    if (m.type === 'volant' || m.type === 'fantome') {             // volent droit vers le joueur, à travers les murs
      const dx = tcx - cx, dy = tcy - cy, dd = Math.hypot(dx, dy) || 1, v = m.type === 'fantome' ? 0.45 : 0.7;
      m.vx = dx / dd * v; m.vy = dy / dd * v + Math.sin(m.t * 0.08) * 0.4;
      m.x += m.vx * fLent; m.y += m.vy * fLent; m.dir = Math.sign(m.vx) || m.dir;
      if (m.type === 'fantome') m.invisible = Math.floor(m.t / 90) % 2 === 1;
      continue;
    }
    // direction : le plus court chemin (en comptant les bords qui se renvoient) ; on ne change d'avis que si l'écart est net
    if (m.garde > 0) m.garde--;
    else if (m.t % 30 === 0 && m.type !== 'tireur') {
      const dx = tcx - cx, lw = n.w * T2, viaBord = J.n.boucle.size ? (dx > 0 ? dx - lw : dx + lw) : Infinity;
      const best = Math.abs(viaBord) + 4 * T2 < Math.abs(dx) ? viaBord : dx;
      const voulu = m.type === 'archer' && Math.abs(best) < 7 * T2 ? -Math.sign(best) : Math.sign(best);   // l'archer garde ses distances
      if (voulu && voulu !== m.dir && Math.abs(best) > 2 * T2) { m.dir = voulu; m.garde = 70; }
    }
    const bossCharge = m.type === 'boss' && m.sorte === 'charge';
    if (m.type === 'fonceur' || bossCharge) {                        // fonce quand il voit le joueur à sa hauteur, après un préavis
      if (m.prep > 0) { if (--m.prep === 0) m.charge = bossCharge ? 70 : 40; }
      else if (m.charge > 0) m.charge--;
      else if (Math.abs(tcy - cy) < (bossCharge ? 26 : 18) && Math.abs(tcx - cx) < (bossCharge ? 320 : 200) && m.sol && !(bossCharge && m.t % 90 > 40)) {
        const sens = Math.sign(tcx - cx) || m.dir; let libre = true;       // pas de mur entre lui et le joueur
        for (let xx = cx; Math.abs(xx - cx) < Math.abs(tcx - cx); xx += sens * 4) if (dur(xx, cy)) { libre = false; break; }
        if (libre) { m.prep = bossCharge ? 45 : 24; m.dir = sens; }
      }
      if (m.charge > 0 && (dur(cx + m.dir * (m.r + 6), m.y + 1) || dur(cx + m.dir * (m.r + 6), m.y + d2 - 1))) m.charge = 0;   // il freine avant le mur
    }
    m.vx = ((m.type === 'tireur' && m.sol) || m.prep > 0 ? 0 : m.dir * m.vit * (m.charge > 0 ? (bossCharge ? 5.5 : 2.6) : 1)) * fLent;
    m.vy = Math.min(8, m.vy + 0.45 * fLent);
    if (m.type === 'boss' && (!m.sorte || m.sorte === 'geant')) {   // le Géant bondit lourdement et appelle des petits
      if (m.sol && m.t % 150 === 0) m.vy = -7;
      if (m.t % 300 === 150 && J.monstres.length < 40) for (const s2 of [-1, 1]) { const p2 = nouveauMonstre('petit', m.x + m.r + s2 * 10, m.y); p2.dir = s2; p2.vy = -3; J.monstres.push(p2); }
    }
    if (m.type === 'boss' && m.sorte === 'canon' && m.sol && m.t % 140 === 70) {   // le Canonnier tire trois boulets en éventail
      const a0 = Math.atan2(tcy - cy, tcx - cx);
      for (const da of [-0.28, 0, 0.28]) J.balles.push([cx + Math.cos(a0 + da) * m.r, cy + Math.sin(a0 + da) * m.r, Math.cos(a0 + da) * 1.9, Math.sin(a0 + da) * 1.9, 240, 0]);
    }
    if (m.type === 'boss' && m.sorte === 'marteau' && m.sol && m.t % 130 === 0) m.vy = -7.6;   // le Marteleur saute très haut…
    if (m.type === 'sauteur' && m.sol && m.t % 70 === 0) m.vy = -6.6;
    if (m.type === 'rebond' && m.sol) m.vy = -5.8;                 // rebondit sans arrêt
    if (m.type === 'invocateur' && m.t % 240 === 120 && J.monstres.length < 40) { const p2 = nouveauMonstre('petit', m.x, m.y - 6); p2.vy = -3; J.monstres.push(p2); }
    if (m.type === 'archer' && m.sol && m.t % 130 === 0) {         // tir en cloche vers le joueur
      const dx = tcx - cx; J.balles.push([cx, cy - 4, Math.max(-3, Math.min(3, dx / 60)), -4.2, 260, 1]);
    }
    m.x += m.vx;
    if (dur(m.vx > 0 ? m.x + d2 : m.x, m.y + 1) || dur(m.vx > 0 ? m.x + d2 : m.x, m.y + d2 - 1)) { m.x -= m.vx; m.dir *= -1; m.charge = 0; m.garde = 40; }
    const solAv = m.sol;
    m.y += m.vy; m.sol = false;
    if (m.vy > 0 && (dur(m.x + 1, m.y + d2) || dur(m.x + d2 - 1, m.y + d2))) { m.y = Math.floor((m.y + d2) / T2) * T2 - d2; m.vy = 0; m.sol = true; }
    if (m.type === 'boss' && m.sorte === 'marteau' && m.sol && !solAv && m.t > 40) {   // … et retombe en lançant deux ondes au ras du sol
      for (const s2 of [-1, 1]) J.balles.push([m.x + m.r + s2 * (m.r + 3), m.y + d2 - 3, s2 * 2.3, 0, 150, 0]);
      e.ev |= M.EV.CASSE; e.evX = m.x + m.r; e.evY = m.y + d2;
    }
    else if (m.vy < 0 && (dur(m.x + 1, m.y) || dur(m.x + d2 - 1, m.y))) { m.y = (Math.floor(m.y / T2) + 1) * T2; m.vy = 0; }
    boucler(m);
    if (m.type === 'tireur' && m.sol && m.t % 110 === 0) {          // tire vers le joueur
      const dx = tcx - cx, dy = tcy - cy, dd = Math.hypot(dx, dy) || 1;
      J.balles.push([cx, cy, dx / dd * 2.0, dy / dd * 2.0, 240, 0]);
    }
    if (m.type === 'bombe') {                                        // mèche qui s'allume près du joueur, puis boum
      if (!m.meche && Math.hypot(tcx - cx, tcy - cy) < 3 * T2) m.meche = 90;
      if (m.meche && --m.meche === 0) { m.explose = true; if (Math.hypot(pcx - cx, pcy - cy) < 3 * T2 && !(e.invT > 0) && e.mortT === 0) { e.mortT = 20; e.morts++; e.ev |= M.EV.MORT; e.evX = pcx; e.evY = pcy; } }
    }
  }
  J.monstres = J.monstres.filter(m => !m.explose);
  majArene();
  J.balles = J.balles.filter(b => { b[0] += b[2]; b[1] += b[3]; if (b[5]) b[3] += 0.12; b[4]--; return b[4] > 0 && !dur(b[0], b[1]); });
  contactsSurvie();
}
function mourirSurvie() { const e = J.e; e.mortT = 20; e.morts++; e.ev |= M.EV.MORT; e.evX = e.x + 6; e.evY = e.y + 6; }
// un ennemi vient de perdre son dernier point de vie
function tuerMonstre(k) {
  const m = J.monstres[k];
  J.monstres.splice(k, 1); J.kills += m.type === 'boss' ? 2 : 1; cristalEnnemi(m);
  if (m.type === 'boss') { J.bossVaincus = (J.bossVaincus || 0) + 1; message = tr('Boss vaincu !'); messageT = 100; J.couleurMsg = '#7dff9a'; J.bonusT = 1; }
  if (m.type === 'eclateur' || J.regle === 'eclats') eclatement(m);
  if (m.type === 'diviseur') for (const s2 of [-1, 1]) { const p2 = nouveauMonstre('petit', m.x + s2 * 6, m.y); p2.dir = s2; p2.vy = -4; J.monstres.push(p2); }
}
const piedsDe = (f) => { const p = M.formeJoueur(f); let y = -Infinity; for (let i = 1; i < p.length; i += 2) if (p[i] > y) y = p[i]; return y; };
// mes contacts : projectiles, puis ennemis (par-dessus on écrase, sauf les hérissés ; sinon on meurt)
function contactsSurvie() {
  const e = J.e, pcx = e.x + 6, pcy = e.y + 6;
  if (e.mortT === 0) for (const b of J.balles) if (Math.abs(b[0] - pcx) < 30 && Math.abs(b[1] - pcy) < 30 && M.polyCercle(M.formeJoueur(e), b[0], b[1], R_BALLE) && !(e.invT > 0)) { mourirSurvie(); break; }
  if (e.mortT === 0) for (let k = J.monstres.length - 1; k >= 0; k--) {
    const m = J.monstres[k], cx = m.x + m.r, cy = m.y + m.r;
    if (m.invisible || m.touchT > 0) continue;        // juste après un coup : ni lui ni nous ne pouvons être touchés (jamais deux coups d'un seul saut)
    if (Math.abs(cx - pcx) > 20 || Math.abs(cy - pcy) > 20) continue;
    if (!M.polyCercle(M.formeJoueur(e), cx, cy, m.r)) continue;
    // écraser : il suffit que le bas de notre corps touche le haut de sa tête (pas besoin de lui tomber dessus)
    const piedsAv = Math.min(piedsDe(e), J.ePrec ? piedsDe(J.ePrec) : Infinity);
    const foncePlasma = e.phase === M.P && e.dash > 0;               // foncer sur un ennemi en éclair de plasma : c'est nous qui y passons
    // l'ennemi a bougé cette image (en sautant, il monte vers nos pieds) : on compare aussi avec sa position d'avant ;
    // et si on est au-dessus de lui en descendant plus vite que lui, c'est nous qui l'écrasons
    const dessus = piedsAv <= cy - m.r * 0.35 + Math.abs(m.vy) + 1 || (pcy < cy - m.r * 0.4 && e.vy >= m.vy);
    if (!foncePlasma && dessus && m.type !== 'herisse') {
      e.vy = -6.6; e.sol = false; e.charges = M.K.charges; e.ev |= M.EV.BOND; e.evX = cx; e.evY = cy;
      m.touchT = 10;
      const dernier = --m.pv <= 0;
      if (dernier && !J.video) S.cumul.kills++;
      if (J.coop && EnLigne.role === 'invite') {                     // l'hôte tient les comptes : on lui dit, sans attendre pour rebondir
        EnLigne.envoyer({ t: 'coup', id: m.id }, 0);
        if (dernier) { J.monstres.splice(k, 1); J.finis.set(m.id, J.nPas + 90); if (m.type === 'boss') { message = tr('Boss vaincu !'); messageT = 100; J.couleurMsg = '#7dff9a'; } }
      } else if (dernier) tuerMonstre(k);
    } else if (!(e.invT > 0) && J.actifs && J.actifs.bouclier) {      // le bouclier se brise à la place du joueur
      J.actifs.bouclier = 0; e.invT = 60; e.vy = -5; e.ev |= M.EV.CASSE; e.evX = pcx; e.evY = pcy;
      message = tr('Bouclier brisé !'); messageT = 70; J.couleurMsg = '#ffd84a';
    } else if (!(e.invT > 0)) { mourirSurvie(); break; }
  }
}
/* L'arène du Survivant change un peu de temps en temps : un bout de plateforme se brise, ou un bloc apparaît en l'air.
   Un seul changement à la fois, annoncé 2 s avant, jamais sur un joueur, et il ne dure pas (20 à 25 s). */
function occupeArene(cases) {
  const T2 = M.T, gens = [J.e].concat(partenairesVivants()).filter(p => p.mortT === 0);
  return cases.some(([x, y]) => gens.some(p => p.x + 12 > x * T2 - 3 && p.x < (x + 1) * T2 + 3 && p.y + 12 > y * T2 - 3 && p.y < (y + 1) * T2 + 3)
    || J.monstres.some(m => Math.abs(m.x + m.r - (x + 0.5) * T2) < m.r + T2 / 2 + 1 && Math.abs(m.y + m.r - (y + 0.5) * T2) < m.r + T2 / 2 + 1));
}
function loinDesJoueurs(cases, d) {
  const T2 = M.T, gens = [J.e].concat(partenairesVivants()).filter(p => p.mortT === 0);
  return cases.every(([x, y]) => gens.every(p => Math.hypot(p.x + 6 - (x + 0.5) * T2, p.y + 6 - (y + 0.5) * T2) > d * T2));
}
function poserArene(cases, vals) {
  const n = J.n; cases.forEach(([x, y], k) => { n.g[y * n.w + x] = vals[k]; });
  J.sols = null; R.etendre(n, 0);                                // le décor est redessiné, les places des ennemis recalculées
}
function choisirChangement() {
  const n = J.n, t = (x, y) => M.tuile(n, x, y), V = M.VIDE, W = M.MUR;
  const essais = hasardJ() < 0.5 ? ['casse', 'pousse'] : ['pousse', 'casse'];
  for (const sorte of essais) {
    if (sorte === 'casse') {                                       // un bout de plateforme suspendue (vide dessus et dessous)
      const runs = [];
      for (let y = 4; y < n.h - 2; y++) { let x0 = -1; for (let x = 2; x <= n.w - 2; x++) { const ok = x < n.w - 2 && t(x, y) === W && t(x, y - 1) === V && t(x, y + 1) === V; if (ok && x0 < 0) x0 = x; if (!ok && x0 >= 0) { if (x - x0 >= 3) runs.push([x0, x, y]); x0 = -1; } } }
      for (let k = 0; k < 20 && runs.length; k++) {
        const [a, b, y] = runs[Math.floor(hasardJ() * runs.length)], L = Math.min(3, b - a - 1) || 1, s = a + Math.floor(hasardJ() * (b - a - L + 1));
        const cases = []; for (let x = s; x < s + L; x++) cases.push([x, y]);
        if (loinDesJoueurs(cases, 5)) return { sorte, cases };
      }
    } else {                                                       // un bloc de 3 cases en l'air, avec de la place autour
      for (let k = 0; k < 60; k++) {
        const x = 3 + Math.floor(hasardJ() * (n.w - 9)), y = 8 + Math.floor(hasardJ() * Math.max(1, n.h - 14));
        let ok = true; for (let dx = -1; dx <= 3 && ok; dx++) for (let dy = -2; dy <= 1 && ok; dy++) if (t(x + dx, y + dy) !== V) ok = false;
        const cases = [[x, y], [x + 1, y], [x + 2, y]];
        if (ok && loinDesJoueurs(cases, 5) && !occupeArene(cases)) return { sorte, cases };
      }
    }
  }
  return null;
}
function majArene() {
  const n = J.n;
  if (J.areneEv) {
    const ev = J.areneEv;
    if (--ev.t > 0) return;
    if (ev.etape === 'annonce') {
      if (occupeArene(ev.cases) || (ev.sorte === 'pousse' && !loinDesJoueurs(ev.cases, 1.6))) { J.areneEv = null; J.areneT = 400; EnLigne.envoyer({ t: 'arene', etape: 'fin', cases: [], v: [] }); return; }
      ev.orig = ev.cases.map(([x, y]) => n.g[y * n.w + x]);
      const v = ev.cases.map(() => ev.sorte === 'casse' ? M.VIDE : M.MUR);
      poserArene(ev.cases, v); ev.etape = 'fait'; ev.t = ev.sorte === 'casse' ? 1200 : 1500;
      J.e.ev |= M.EV.CASSE; J.e.evX = (ev.cases[0][0] + 1) * M.T; J.e.evY = ev.cases[0][1] * M.T;
      EnLigne.envoyer({ t: 'arene', etape: 'fait', cases: ev.cases, v, sorte: ev.sorte, d: ev.t });
    } else {
      if (occupeArene(ev.cases)) { ev.t = 30; return; }               // quelqu'un est dessus (ou dedans) : on attend
      const v = ev.sorte === 'casse' ? ev.orig : ev.cases.map(() => M.VIDE);
      poserArene(ev.cases, v); J.areneEv = null; J.areneT = 2400 + Math.floor(hasardJ() * 1200);
      EnLigne.envoyer({ t: 'arene', etape: 'fin', cases: ev.cases, v });
    }
    return;
  }
  if ((J.areneT = (J.areneT == null ? 2700 : J.areneT) - 1) > 0) return;
  const c = choisirChangement();
  if (!c) { J.areneT = 600; return; }
  J.areneEv = { sorte: c.sorte, cases: c.cases, etape: 'annonce', t: 120 };
  EnLigne.envoyer({ t: 'arene', etape: 'annonce', cases: c.cases, sorte: c.sorte, d: 120 });
}
// chez l'invité : les changements d'arène viennent de l'hôte
function recevoirArene(d) {
  if (!J || J.mode !== 'survie') return;
  if (d.etape === 'annonce') { J.areneEv = { sorte: d.sorte, cases: d.cases, etape: 'annonce', t: d.d }; return; }
  if (d.cases && d.cases.length) poserArene(d.cases, d.v);
  J.areneEv = d.etape === 'fait' ? { sorte: d.sorte, cases: d.cases, etape: 'fait', t: d.d } : null;
}
/* ---------- Jeu en ligne de 2 à 4 (Survivant, Expédition, Course) ----------
   Chacun fait tourner son propre personnage (aucun retard dans les commandes) et envoie sa position aux autres.
   Expédition : tous génèrent les mêmes salles (même graine) ; si l'un meurt, les autres aussi (chacun perd une vie).
   Survivant : l'hôte fait vivre les ennemis et les envoie 15 fois par seconde ; entre deux envois, chaque joueur les fait
   avancer lui-même, et c'est lui qui juge ses propres contacts (écraser, mourir) : rien n'attend le réseau.
   Une seule vie pour tous : si l'un meurt, la partie s'arrête pour tous. */
let enligneOuvert = false, enligneNiv = '0';
/* Qui je suis (pour mes amis), mes amis, et nos records ensemble (séparés des records en solo). */
function moi() {
  if (!S.moi) { let id = ''; for (let i = 0; i < 10; i++) id += 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]; S.moi = { id, nom: tr('Joueur') + ' ' + (100 + Math.floor(Math.random() * 900)) }; sauver(); }
  return S.moi;
}
if (!S.amis) S.amis = {};                 // id -> { nom }
if (!S.duo) S.duo = {};                   // groupe -> { nom, parties, survie: { kills, t }, expedition: { salles, t } } (groupe à deux = id de l'ami)
EnLigne.identite = () => ({ id: moi().id, nom: moi().nom });
function ecouterAmis() { if (Object.keys(S.amis).length) EnLigne.ecouter(moi().id); }
setTimeout(ecouterAmis, 1500);            // joignable par ses amis tant que le jeu est ouvert
const COULS_J = ['#7ae8ff', '#ffb04a', '#ff8ae0', '#8dff8a'];   // la couleur de chaque joueur (par numéro)
const nomDe = (num) => (EnLigne.gens.get(num) && EnLigne.gens.get(num).nom) || (J && J.noms && J.noms[num]) || tr('Un joueur');
const nomsAmis = () => [...EnLigne.gens.values()].map(q => q.nom).join(', ') || (J && J.noms && Object.values(J.noms).join(', ')) || '';
function cleGroupe() { return (J && J.groupe) || [...EnLigne.gens.values()].map(q => q.id).sort().join('+'); }   // les mêmes joueurs = les mêmes records
function duoDe(id) { if (!S.duo[id]) S.duo[id] = { nom: '', parties: 0 }; const n = nomsAmis(); if (n) S.duo[id].nom = n; return S.duo[id]; }
// après le lancement d'une partie : qui joue avec nous
function entrerEnLigne() {
  J.coop = true; J.partenaires = {}; J.bullesJ = {}; J.finis = new Map(); J.nPas = 0; J.nRecu = {};
  J.groupe = null; J.groupe = cleGroupe();
  J.joueurs = new Set(EnLigne.gens.keys()); J.nbJ = J.joueurs.size + 1;
  J.noms = {}; for (const [m, q] of EnLigne.gens) J.noms[m] = q.nom;
  lancerVeilleur();
}
const partenairesVivants = () => J.coop ? Object.values(J.partenaires).filter(p => p.mortT === 0) : [];
// propositions : l'un propose, tous les autres acceptent (un refus l'annule) ; « rejoindre » = l'invitation d'un ami
let propRecue = null, propEnvoyee = null, propAcceptee = null, refusMsg = '';
const NOMS_MODES = { survie: 'Survivant', expedition: 'Expédition', duel: 'Course', rejoindre: 'Jouer ensemble', achat: 'Amélioration ensemble' };
function textePropo(p) {
  if (p.mode === 'achat') { const [id, nv] = String(p.niv).split(':'), a = AMELIOS.find(x => x[0] === id); return a ? tr(NOMS_MODES.achat) + ' · ' + a[1] + ' ' + tr(a[2]) + ' — ' + tr('chacun paie {0} 🧩', prixDuo(id, +nv)) : ''; }
  return tr(NOMS_MODES[p.mode]) + (p.mode === 'duel' ? ' · ' + nomDuel(p.niv) : '');
}
function direRefus(t) { refusMsg = t; setTimeout(() => { if (refusMsg === t) { refusMsg = ''; if (ecran !== 'jeu') insererPropo(); } }, 5000); }
function oublierPropos() { propRecue = null; propEnvoyee = null; propAcceptee = null; }
/* Améliorations de l'Expédition ensemble : le prix est partagé entre tous (avec leurs propres fragments), chacun peut
   refuser ; elles ne valent que pour les expéditions avec ce même groupe. « Partir plus loin » n'y est pas (tous doivent
   partir de la même salle). */
const AM_DUO = ['serie', 'gain', 'vie', 'choix', 'souvent'];
function prixDuo(id, nv) { const a = AMELIOS.find(x => x[0] === id); return a && a[3][nv] != null ? Math.ceil(a[3][nv] / Math.max(2, EnLigne.nombre())) : Infinity; }
function amDuo() { const c = cleGroupe(); if (!c) return {}; const D = duoDe(c); return D.am || (D.am = {}); }
function achatPossible(code) { const [id, nvS] = String(code).split(':'), nv = +nvS; return AM_DUO.includes(id) && (amDuo()[id] || 0) <= nv && expe().frag >= prixDuo(id, nv); }
function appliquerAchatDuo(code) {
  const [id, nvS] = String(code).split(':'), nv = +nvS;
  if (!AM_DUO.includes(id)) return;
  expe().frag = Math.max(0, expe().frag - prixDuo(id, nv)); amDuo()[id] = nv + 1; sauver();
}
let refaireDuo = null;                                     // l'écran en ligne à redessiner quand quelque chose change
function menuAmeliosDuo() {
  J = null; ecran = 'menu'; ecranDuo = true; refaireDuo = menuAmeliosDuo;
  const am = amDuo(), x = expe();
  montrer(`<h2>🧩 ${tr('Améliorations ensemble')}</h2><p class="note">${tr('Pour vos expéditions avec ce groupe. Le prix est partagé entre tous ; chacun accepte ou refuse.')}</p>
    <div class="lignes"><div>🧩 <b>${x.frag}</b> ${tr('fragments')}</div></div>
    <div class="grille">${AMELIOS.filter(a => AM_DUO.includes(a[0])).map(([id, ic, nom, prix], k) => {
      const nv = am[id] || 0, max = nv >= prix.length, c = prixDuo(id, nv);
      return `<button class="btn carte" data-a="el-prop-achat" data-c="${id}:${nv}" ${max || x.frag < c ? 'disabled' : ''} ${k === 0 ? 'autofocus' : ''}><b>${ic} ${tr(nom)}</b><small>${'●'.repeat(nv)}${'○'.repeat(prix.length - nv)} · ${max ? tr('au maximum') : tr('chacun paie {0} 🧩', c)}</small></button>`;
    }).join('')}</div>
    <div class="menu ligne"><button class="btn" data-a="accueil">${tr('Retour')}</button></div>`, 'large');
  insererPropo();
}
// messages rapides (touches 1 à 6 en partie, boutons dans les menus) : des phrases toutes faites, rien à écrire
const BULLES = ['Bravo !', 'Attends-moi !', 'Vas-y !', 'Attention !', 'Encore une ?', 'Oups !'];
let bulleRecue = null;                                   // dernier message reçu, montré dans les menus { i, de, quand }
function envoyerBulle(i) {
  if (!EnLigne.ensemble() || !BULLES[i]) return;
  const now = performance.now(); if (now - (envoyerBulle.der || 0) < 700) return; envoyerBulle.der = now;   // pas de rafale
  EnLigne.envoyer({ t: 'bulle', i });
  if (J && J.coop) J.bulleMoi = { i, t: 180 };
  SON.bruitMenu('menu');
  majChat();
}
function recevoirBulle(i, de) {
  if (!BULLES[i]) return;
  bulleRecue = { i, de, nom: nomDe(de), quand: performance.now() };
  if (J && J.coop && ecran === 'jeu') J.bullesJ[de] = { i, t: 180 };
  SON.bruitMenu('menu');
  majChat();
}
function htmlChat() {
  const recu = bulleRecue && performance.now() - bulleRecue.quand < 8000 ? `<div class="chat-recu"><b>${echapper(bulleRecue.nom)}</b> : ${tr(BULLES[bulleRecue.i])}</div>` : '';
  return `${recu}<div class="chat-btns">${BULLES.map((b, i) => `<button class="btn mini" data-a="bulle" data-i="${i}">${i + 1} · ${tr(b)}</button>`).join('')}</div>`;
}
function majChat() {
  const c = ui.querySelector('.chat'); if (c) { const f = c.contains(document.activeElement) ? document.activeElement.dataset.i : null; c.innerHTML = htmlChat(); if (f != null) { const b = c.querySelector(`[data-i="${f}"]`); if (b) b.focus(); } }
  else insererPropo();
}
function boitePropo() {
  if (propRecue) return `<div class="propo"><b>${propRecue.mode === 'rejoindre' ? tr('{0} veut jouer avec toi', echapper(propRecue.nom)) : tr('{0} propose : {1}', echapper(nomDe(propRecue.de)), textePropo(propRecue))}</b>
    <div class="menu ligne"><button class="btn" data-a="el-oui" autofocus>${tr('Accepter')}</button><button class="btn" data-a="el-non">${tr('Refuser')}</button></div></div>`;
  if (propEnvoyee) { const reste = [...EnLigne.gens].filter(([m]) => !propEnvoyee.oui.has(m)).map(([, q]) => echapper(q.nom)).join(', ');
    return `<div class="propo"><b>${tr('Tu proposes : {0}', textePropo(propEnvoyee))}</b><div class="gris">${tr('En attente de la réponse de {0}…', reste)}</div>
    <div class="menu ligne"><button class="btn" data-a="el-annuler">${tr('Annuler')}</button></div></div>`; }
  if (propAcceptee) return `<div class="propo"><b>${textePropo(propAcceptee)}</b><div class="gris">${tr('Accepté ! En attente des autres joueurs…')}</div></div>`;
  if (refusMsg) return `<div class="propo"><b class="rouge">${refusMsg}</b></div>`;
  return '';
}
// la boîte de proposition s'ajoute en haut de chaque écran (menus, pause, fin de partie)
function insererPropo() {
  const v = ui.querySelector('.propo'); if (v) v.remove();
  if (!ui.classList.contains('visible')) return;
  const cadreC = ui.querySelector('.cadre');
  if (cadreC && EnLigne.ensemble() && !ui.querySelector('.chat')) {      // ensemble : les messages rapides en bas de chaque écran
    cadreC.insertAdjacentHTML('beforeend', `<div class="chat">${htmlChat()}</div>`);
  }
  const h = boitePropo(), cadre = ui.querySelector('.cadre'); if (!cadre) return;
  if (h) {
    cadre.insertAdjacentHTML('afterbegin', h);
    if (window.Icones) Icones.iconiser(cadre.firstElementChild);
    const b = cadre.querySelector('.propo [autofocus]') || cadre.querySelector('.propo .btn'); if (b) b.focus();
  }
  ajuster();
}
function rafraichirEnLigne() {
  if (ecran === 'jeu') {
    if (propRecue) { message = (propRecue.mode === 'rejoindre' ? tr('{0} veut jouer avec toi', propRecue.nom) : tr('{0} propose : {1}', nomDe(propRecue.de), textePropo(propRecue))) + ' — ' + tr('Échap pour répondre'); messageT = 400; if (J) J.couleurMsg = '#ffd84a'; }
    return;
  }
  if (ecran === 'menu' && (enligneOuvert || ecranDuo)) { if (EnLigne.ensemble()) (refaireDuo || accueilDuo)(); else menuEnLigne(); return; }
  insererPropo();
}
function proposer(mode, niv) {
  if (!EnLigne.actif()) return;
  const n2 = niv != null ? String(niv) : enligneNiv;
  if (propRecue && propRecue.mode === mode && String(propRecue.niv) === n2) { repondre(true); return; }   // un autre propose déjà la même chose
  propEnvoyee = { mode, niv: n2, oui: new Set() }; propAcceptee = null; refusMsg = '';
  EnLigne.envoyer({ t: 'propose', mode, niv: n2 });
  rafraichirEnLigne();
}
// tout le monde a dit oui : on y va
function verifierPropo() {
  const p = propEnvoyee; if (!p || !EnLigne.actif() || [...EnLigne.gens.keys()].some(m => !p.oui.has(m))) return false;
  if (p.mode === 'achat') { oublierPropos(); EnLigne.envoyer({ t: 'achat', code: p.niv }); appliquerAchatDuo(p.niv); rafraichirEnLigne(); }
  else { enligneNiv = p.niv; demarrerEnLigne(p.mode); }
  return true;
}
function repondre(oui) {
  const p = propRecue; propRecue = null; if (!p) return;
  if (p.mode === 'rejoindre') {
    p.repondre(oui);
    if (!oui) { rafraichirEnLigne(); return; }
    J = null; menuEnLigne(); EnLigne.rejoindre(p.code);
    return;
  }
  if (p.mode === 'achat' && oui && !achatPossible(p.niv)) { oui = false; direRefus(tr('Pas assez de fragments pour ta part.')); }
  EnLigne.envoyer({ t: 'reponse', oui, mode: p.mode }, p.de);
  if (oui) propAcceptee = p;
  rafraichirEnLigne();                                 // quand tous ont accepté, celui qui a proposé lance la partie
}
// course : tous jouent le même niveau (ou le défi de la semaine / du mois) ; le plus rapide gagne
function nomDuel(niv) { if (niv && niv[0] === 'z') return tr('Zone {0} entière', niv.slice(1)); return niv === 'semaine' ? tr('Défi de la semaine') : niv === 'mois' ? tr('Défi du mois') : LISTE[+niv] ? LISTE[+niv].id + ' ' + tr(LISTE[+niv].def.nom) : ''; }
function lancerDuel(niv) {
  niv = String(niv);
  if (niv[0] === 'z') lancerCourse(niv); else if (niv === 'semaine' || niv === 'mois') lancerDefiLong(niv); else lancerNiveau(+niv);
  J.fantome = null; J.duel = { niv: String(niv), temps: {}, moi: null };
}
function boutonsFinDuo() {
  return `<div class="menu ligne"><button class="btn" data-a="rejouer" autofocus>${tr('Proposer de rejouer')}</button><button class="btn" data-a="accueil">${tr('Menu du groupe')}</button></div>`;
}
function finDuel(total) {
  const D = J.duel;
  if (D.moi == null) { D.moi = total != null ? total : J.e.temps; EnLigne.envoyer({ t: 'arrivee', temps: D.moi }); }
  ecran = 'fin'; SON.attenuer(true);
  const l = [{ nom: tr('Toi'), t: D.moi, c: COULS_J[EnLigne.num], moi: true }];
  for (const m of Object.keys(J.noms)) if (D.temps[m] != null || J.joueurs.has(+m)) l.push({ nom: nomDe(+m), t: D.temps[m], c: COULS_J[m] });
  l.sort((a, b) => (a.t == null ? Infinity : a.t) - (b.t == null ? Infinity : b.t));
  const attend = l.some(x => x.t == null), mieux = l.find(x => !x.moi && x.t != null && x.t <= D.moi), rang = 1 + l.filter(x => x.t != null && x.t < D.moi).length;
  const verdict = attend && rang === 1 ? `<div class="gris">${tr('Premier arrivé ! Les autres courent encore…')}</div>` : !mieux ? `<div class="vert">${tr('Tu gagnes !')}</div>`
    : rang === 1 ? `<div>${tr('Égalité !')}</div>` : `<div class="rouge">${tr('{0} gagne !', echapper(l[0].nom))}</div>`;
  montrer(`<div class="fin"><div class="nomniv">${tr('Course')} · ${nomDuel(D.niv)}</div><div class="temps">${R.chrono(D.moi)}</div>
    <div class="lignes">${verdict}${l.map((x, k) => `<div>${x.t == null ? '…' : k + 1 + '.'} <span style="color:${x.c}">${echapper(x.nom)}</span> : <b>${x.t == null ? tr('en course') : R.chrono(x.t)}</b></div>`).join('')}
    <div class="gris">${tr('Une course ne rapporte pas de cristaux.')}</div></div>${boutonsFinDuo()}</div>`, 'fin');
}
// fin d'une partie ensemble (Survivant, Expédition) : records de ce groupe, quelques cristaux ; rien ne touche aux records en solo
function finDuo(quoi) {
  const t = J.e.temps, noms = Object.values(J.noms).map(echapper).join(', '), D = duoDe(J.groupe);
  D.parties = (D.parties || 0) + 1;
  let record = false, valeur;
  if (quoi === 'survie') { valeur = J.kills; const v = D.survie; record = !v || valeur > v.kills || (valeur === v.kills && t > v.t); if (record) D.survie = { kills: valeur, t }; }
  else { valeur = J.salle + (J.base || 0); const v = D.expedition; record = !v || valeur > v.salles; if (record) D.expedition = { salles: valeur, t }; }
  const frag = quoi === 'expedition' ? fragExpe(valeur) : 0; if (frag) expe().frag += frag;   // les fragments servent aussi aux achats ensemble
  const gain = gagnerBonus(gainTemps(t) + (t >= 1800 ? 1 : 0));          // un peu de cristal ensemble (jamais pour une course)
  sauver();
  ecran = 'fin'; SON.attenuer(true);
  const anc = quoi === 'survie' ? D.survie : D.expedition;
  montrer(`<div class="fin"><div class="nomniv">${quoi === 'survie' ? '⚔ ' + tr('Survivant') : '🎲 ' + tr('Expédition')} · ${tr('avec {0}', noms)}</div>
    <div class="temps">${quoi === 'survie' ? valeur + ' ✖' : tr('Salles franchies : {0}', valeur)}</div>
    <div class="lignes">${record ? '<div class="vert">' + tr('Nouveau record de votre groupe !') + '</div>' : `<div>${tr('Record avec {0} : {1}', noms, '<b>' + (quoi === 'survie' ? anc.kills + ' ✖' : tr('Salles : {0}', anc.salles)) + '</b>')}</div>`}
    <div class="gris">${R.chrono(t)} · ${tr('Parties ensemble : {0}', D.parties)}</div>${frag ? `<div class="rose">+${frag} 🧩 ${tr('fragments')}</div>` : ''}${gain ? `<div class="rose">+${gain} ◆ ${tr('pour la boutique')}</div>` : ''}</div>
    ${boutonsFinDuo()}</div>`, 'fin');
}
// le menu quand on est dans une salle avec d'autres joueurs : seulement des parties ensemble
let ecranDuo = false;
const etatInvit = {};                                // id d'ami -> 'appel', 'envoyee', 'absent', 'refus', 'occupe', 'oui'
function texteInvit(id) {
  const t = { appel: 'Appel…', envoyee: 'Invitation envoyée…', absent: 'N’a pas le jeu ouvert', refus: 'A refusé', occupe: 'Joue déjà avec quelqu’un', oui: 'Arrive !' }[etatInvit[id]];
  return t ? tr(t) : '';
}
function accueilDuo() {
  J = null; ecran = 'menu'; ecranDuo = true; enligneOuvert = false; SON.jouerMusique(0); refaireDuo = accueilDuo;
  const D = duoDe(cleGroupe()), n = EnLigne.nombre(), place = n < EnLigne.MAX;
  const carte = (a2, titre, sous) => `<button class="btn carte" data-a="${a2}"><b>${titre}</b><small>${sous}</small></button>`;
  const joueur = (m, q) => `<div class="ami"><span><b style="color:${COULS_J[m]}">${echapper(q.nom)}</b></span>${m === EnLigne.num ? `<small>${tr('toi')}</small>`
    : (S.amis[q.id] ? `<small>${tr('ami')}</small>` : `<button class="btn mini" data-a="el-ajouter" data-i="${m}">${tr('Ajouter en ami')}</button>`) + `<button class="btn mini" data-a="profil" data-c="${q.id}">${tr('Profil')}</button>`}</div>`;
  const tous = [[EnLigne.num, moi()], ...EnLigne.gens].sort((a, b) => a[0] - b[0]);
  montrer(`<h2>${tr('Ensemble : {0} joueurs sur {1}', n, EnLigne.MAX)}</h2>
    <p class="note">${place ? tr('Code de la salle : {0}', '<b class="jaune">' + EnLigne.code + '</b>') + ' · ' : ''}${tr('Si l’un meurt, les autres aussi. Chacun peut proposer une partie : elle commence quand tous acceptent.')}</p>
    <div class="amis deux">${tous.map(([m, q]) => joueur(m, q)).join('')}</div>
    <div class="grille">
      ${carte('el-prop-survie', '⚔ ' + tr('Survivant'), D.survie ? tr('record ensemble : {0}', D.survie.kills + ' ✖') : tr('mêmes ennemis, une seule vie pour tous'))}
      ${carte('el-prop-expedition', '🎲 ' + tr('Expédition'), D.expedition ? tr('record ensemble : {0}', tr('Salles : {0}', D.expedition.salles)) : tr('les mêmes salles pour tous'))}
      ${carte('el-course', '⏱ ' + tr('Course'), tr('le même niveau, le plus rapide gagne (sans cristaux)'))}
      ${carte('el-amelios', '🧩 ' + tr('Améliorations ensemble'), tr('pour vos expéditions, prix partagé'))}
    </div>
    <div class="menu ligne">${place && Object.keys(S.amis).length ? `<button class="btn" data-a="el-inviter">${tr('Inviter un ami')}</button>` : ''}<button class="btn" data-a="el-quitter">${tr('Quitter la salle')}</button></div>`, 'large');
  insererPropo();
}
// inviter d'autres amis alors qu'on est déjà dans une salle
let amisPage = 0;
function listeAmis(ids, profils) {                    // 4 amis par page : rien ne défile
  const nb = Math.max(1, Math.ceil(ids.length / 4)); amisPage = Math.max(0, Math.min(nb - 1, amisPage));
  const ligne = (id) => { const D = S.duo[id] || {}, et = texteInvit(id), pris = [...EnLigne.gens.values()].some(q => q.id === id);
    return `<div class="ami"><span><b>${echapper(S.amis[id].nom)}</b> <small>${pris ? tr('Dans la salle') : et || tr('Parties ensemble : {0}', D.parties || 0) + (D.survie ? ' · ' + tr('Survivant') + ' ' + D.survie.kills + ' ✖' : '') + (D.expedition ? ' · ' + tr('Expédition') + ' ' + D.expedition.salles : '')}</small></span>
    <button class="btn mini" data-a="el-appeler" data-c="${id}" ${pris || EnLigne.attentes.has(id) || EnLigne.nombre() >= EnLigne.MAX ? 'disabled' : ''}>${tr('Inviter')}</button>${profils ? `<button class="btn mini" data-a="profil" data-c="${id}">${tr('Profil')}</button><button class="btn mini" data-a="el-retirer" data-c="${id}">${tr('Retirer')}</button>` : ''}</div>`; };
  return `<div class="amis deux">${ids.slice(amisPage * 4, amisPage * 4 + 4).map(ligne).join('')}</div>${nb > 1 ? `<div class="onglets">${Array.from({ length: nb }, (_, k) => `<button class="btn mini ${k === amisPage ? 'choisi' : ''}" data-a="el-page" data-i="${k}">${k + 1}</button>`).join('')}</div>` : ''}`;
}
function menuInviter() {
  J = null; ecran = 'menu'; ecranDuo = true; refaireDuo = menuInviter;
  montrer(`<h2>${tr('Inviter un ami')}</h2><p class="note">${tr('Ton ami doit avoir le jeu ouvert pour recevoir ton invitation.')}</p>
    ${listeAmis(Object.keys(S.amis), false)}
    <div class="menu ligne"><button class="btn" data-a="accueil" autofocus>${tr('Retour')}</button></div>`, 'large');
  insererPropo();
}
let courseZone = -1;                                 // -1 : les défis
function menuCourseDuo() {
  J = null; ecran = 'menu'; ecranDuo = true; refaireDuo = menuCourseDuo;
  const onglets = `<button class="btn mini ${courseZone < 0 ? 'choisi' : ''}" data-a="el-czone" data-i="-1" ${courseZone < 0 ? 'autofocus' : ''}>${tr('Défis')}</button>` +
    NIV.ZONES.map((z, zi) => `<button class="btn mini ${courseZone === zi ? 'choisi' : ''}" data-a="el-czone" data-i="${zi}" ${courseZone === zi ? 'autofocus' : ''}>${zi + 1}. ${tr(z.nom)}</button>`).join('');
  const choix = courseZone < 0 ? [['semaine', '📅 ' + tr('Défi de la semaine')], ['mois', '🗓 ' + tr('Défi du mois')]].filter(([p]) => typeDefi(p).score === 'temps')
    : [['z' + (courseZone + 1), '⏱ <b>' + tr('Toute la zone') + '</b> ' + tr('les 6 niveaux d’affilée')]].concat(LISTE.map((l, i) => [l, i]).filter(([l]) => l.zi === courseZone).map(([l, i]) => [String(i), '<b>' + l.id + '</b> ' + tr(l.def.nom)]));
  montrer(`<h2>⏱ ${tr('Course')}</h2><p class="note">${tr('Choisis le niveau : les autres reçoivent la proposition. Le plus rapide gagne. Une course ne rapporte pas de cristaux.')}</p>
    <div class="onglets">${onglets}</div>
    <div class="grille">${choix.map(([v, t]) => `<button class="btn carte" data-a="el-prop-duel" data-c="${v}">${t}</button>`).join('')}</div>
    <div class="menu ligne"><button class="btn" data-a="accueil">${tr('Retour')}</button></div>`, 'large');
  insererPropo();
}
/* ---------- Vidéos : tes parties de niveau, rangées en catégorie 1, 2 ou publique ----------
   Une vidéo = les touches appuyées à chaque image (le jeu est exact à l'image près : on la rejoue telle quelle).
   Les 5 dernières parties finies attendent d'être rangées ; les vidéos publiques se voient depuis ton profil. */
let dernieresParties = [], videosOnglet = 'nouvelles';
if (!Array.isArray(S.videos)) S.videos = [];
if (S.verSurvie !== 2) { S.videos = S.videos.filter(v => v.sorte !== 'survie'); delete S.survieReprise; S.verSurvie = 2; }   // le Survivant a changé (gaz, cartes) : ses anciennes vidéos ne se rejouent plus
// une partie de défi, de course ou de Survivant : on garde ses touches (et de quoi refaire exactement le même monde)
function noterVideo(o) {
  if (!J || J.video || J.coop || J.groupe || J.entrainement) return;
  const ent = (J.coursEnt || []).concat(J.entrees || []);
  if (!ent.length) return;
  dernieresParties.unshift(Object.assign({ k: 'n' + Date.now(), t: J.e.temps, f: M.compresser(ent), date: Date.now() }, o));
  dernieresParties = dernieresParties.slice(0, 5);
}
function finVideo() {
  const v = J.video; J.video = null;
  ecran = 'fin'; SON.attenuer(true);
  montrer(`<div class="fin"><div class="nomniv">⏺ ${echapper(v.nom)}</div><div class="temps">${R.chrono(J.e.temps)}</div>
    <div class="menu ligne"><button class="btn" data-a="vid-revoir" autofocus>🔁 ${tr('Revoir')}</button><button class="btn" data-a="vid-retour">${tr('Retour')}</button></div></div>`, 'fin');
  derniereVideo = v.src;
}
let derniereVideo = null, videoRetour = null, rattrapage = false;
function noterPartie() {
  if (!J || J.mode !== 'niveau' || J.entrainement || !J.entrees.length) return;
  dernieresParties.unshift({ k: 'n' + Date.now(), idx: J.idx, id: J.L.id, t: J.e.temps, f: M.compresser(J.entrees), date: Date.now() });
  dernieresParties = dernieresParties.slice(0, 5);
}
const NOMS_CAT = { '1': 'Catégorie 1', '2': 'Catégorie 2', pub: 'Publiques' };
function dateCourte(d) { const x = new Date(d); return String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0'); }
function ligneVideo(v, boutons) {
  if (v.sorte) return `<div class="ami"><span><b>${echapper(v.nom || '')}</b> <small>${v.score != null && v.sorte === 'survie' ? v.score + ' ✖ · ' : ''}${R.chrono(v.t)} · ${dateCourte(v.date)}</small></span>${boutons}</div>`;
  const L2 = LISTE.find(l => l.id === v.id);
  return `<div class="ami"><span><b>${v.id} ${L2 ? tr(L2.def.nom) : ''}</b> <small>${R.chrono(v.t)} · ${dateCourte(v.date)}</small></span>${boutons}</div>`;
}
function menuVideos() {
  J = null; ecran = 'menu';
  const ong = [['nouvelles', tr('À ranger')], ['1', tr('Catégorie 1')], ['2', tr('Catégorie 2')], ['pub', tr('Publiques')]];
  let corps = '';
  if (videosOnglet === 'nouvelles') {
    corps = dernieresParties.length ? dernieresParties.map(v => ligneVideo(v, `<button class="btn mini" data-a="vid-voir" data-c="${v.k}">${tr('Regarder')}</button>` +
      ['1', '2', 'pub'].map(c => `<button class="btn mini" data-a="vid-ranger" data-c="${v.k}" data-i="${c === 'pub' ? 3 : +c}">${tr(c === 'pub' ? 'Publique' : NOMS_CAT[c])}</button>`).join('') + boutonSuppr(v.k))).join('')
      : `<p class="note">${tr('Finis un niveau, un défi, une course ou une partie de Survivant : elle attendra ici que tu la ranges (les 5 dernières).')}</p>`;
  } else {
    const l = S.videos.filter(v => v.cat === videosOnglet);
    corps = l.length ? l.map(v => ligneVideo(v, `<button class="btn mini" data-a="vid-voir" data-c="${v.k}">${tr('Regarder')}</button>` +
      ['1', '2', 'pub'].filter(c => c !== v.cat).map(c => `<button class="btn mini" data-a="vid-ranger" data-c="${v.k}" data-i="${c === 'pub' ? 3 : +c}">${tr('Vers {0}', tr(c === 'pub' ? 'Publique' : NOMS_CAT[c]))}</button>`).join('') +
      boutonSuppr(v.k))).join('')
      : `<p class="note">${tr('Aucune vidéo ici.')}</p>`;
    if (videosOnglet === 'pub') corps = `<p class="note">${tr('Tes amis voient tes vidéos publiques depuis ton profil.')}</p>` + corps;
  }
  montrer(`<h2>⏺ ${tr('Vidéos')}</h2><div class="onglets">${ong.map(([k, n]) => `<button class="btn mini ${videosOnglet === k ? 'choisi' : ''}" data-a="vid-onglet" data-c="${k}" ${videosOnglet === k ? 'autofocus' : ''}>${n}</button>`).join('')}</div>
    <div class="amis">${corps}</div><div class="menu ligne"><button class="btn" data-a="accueil">${tr('Retour')}</button></div>`, 'large');
}
// supprimer une vidéo : un premier appui demande de confirmer (elle ne revient pas)
let supprAttente = null;
function boutonSuppr(k) { return supprAttente === k ? `<button class="btn mini rouge-fond" data-a="vid-suppr" data-c="${k}" autofocus>✕ ${tr('Vraiment supprimer ?')}</button>` : `<button class="btn mini" data-a="vid-suppr" data-c="${k}">✕ ${tr('Supprimer')}</button>`; }
function supprimerVideo(k) {
  if (supprAttente !== k) { supprAttente = k; menuVideos(); return; }
  supprAttente = null;
  dernieresParties = dernieresParties.filter(v => v.k !== k);
  S.videos = S.videos.filter(v => v.k !== k); sauver(); envoyerProfil(); menuVideos();
}
function trouverVideo(k) { return dernieresParties.find(v => v.k === k) || S.videos.find(v => v.k === k); }
function voirVideo(v, nom) {
  if (v.sorte) {                                           // défi, course ou Survivant : on refait le même monde et on rejoue les touches
    if (!v.f || (v.sorte === 'survie' && v.vs !== 2)) return;
    const ent = M.decompresser(v.f); while (ent.length && !ent[0]) ent.shift();
    if (v.sorte === 'course') lancerCourse(v.cat);
    else if (v.sorte === 'defi') lancerDefiLong(v.per, ' ', v.cle);
    else if (v.sorte === 'survie') lancerSurvie(v.graine, false, { alea: v.alea, depart: v.depart, video: true, jour: v.jour });
    else return;
    message = ''; messageT = 0;
    J.video = { ent, ri: 0, nom: (nom || tr('vidéo')) + ' · ' + (v.nom || ''), src: [v, nom], retour: retourProfil };
    videoRetour = retourProfil;
    return;
  }
  const i = LISTE.findIndex(l => l.id === v.id);
  if (i < 0 || !v.f) return;
  retourVideos = true;
  regarderEntrees(i, M.decompresser(v.f), nom || tr('vidéo'));
}
let retourVideos = false, retourProfil = null;
function rangerVideo(k, cat) {
  const n = dernieresParties.findIndex(v => v.k === k);
  if (n >= 0) { const v = dernieresParties.splice(n, 1)[0]; S.videos.unshift(Object.assign({}, v, { k: 'v' + v.date, cat })); }
  else { const v = S.videos.find(x => x.k === k); if (v) v.cat = cat; }
  S.videos = S.videos.slice(0, 60);                      // 60 vidéos au plus
  sauver(); envoyerProfil();
  videosOnglet = cat; menuVideos();
}
/* ---------- Profil : tous les temps et l'avancée d'un joueur (le tien, ou celui d'un ami) ---------- */
function monProfil() {
  const niv = {};
  for (const l of LISTE) { const r = S.il[l.id]; if (r && r.t != null) niv[l.id] = [r.t, medaille(l.id, r.t)]; }
  return { nom: moi().nom, niv, survie: S.survie ? S.survie.kills : null, expedition: S.expedition ? S.expedition.salles : null,
    succes: nbRangs(), cristaux: eclatsGagnes(), videos: S.videos.filter(v => v.cat === 'pub').slice(0, 20).map(v => { const o = Object.assign({}, v); delete o.k; delete o.cat; return o; }) };
}
function envoyerProfil() { if (EnLigne.actif()) EnLigne.envoyer({ t: 'profil', p: monProfil() }); }
const profilsVus = {};                                   // id -> profil reçu (gardé pour les amis)
let profilZone = 0, profilOnglet = 'temps', profilDe = null;
function menuProfil(id) {
  J = null; ecran = 'menu'; profilDe = id || null;
  const P = id ? (profilsVus[id] || (S.amis[id] && S.amis[id].profil)) : monProfil();
  if (!P) { montrer(`<h2>${tr('Profil')}</h2><p class="note">${tr('Pas encore de profil reçu : jouez ensemble une fois pour le voir.')}</p><div class="menu ligne"><button class="btn" data-a="retour-profil">${tr('Retour')}</button></div>`, 'large'); return; }
  const faits = Object.keys(P.niv || {}).length, parfaits = Object.values(P.niv || {}).filter(x => x[1] === MP).length;
  let corps = '';
  if (profilOnglet === 'temps') {
    corps = `<div class="onglets">${NIV.ZONES.map((z, zi) => `<button class="btn mini ${zi === profilZone ? 'choisi' : ''}" data-a="prof-zone" data-i="${zi}">${zi + 1}. ${tr(z.nom)}</button>`).join('')}</div>
      <table class="rec">${LISTE.filter(l => l.zi === profilZone).map(l => { const r = (P.niv || {})[l.id]; return `<tr><td><b>${l.id}</b> ${tr(l.def.nom)}</td><td>${r ? R.chrono(r[0]) : '—'}</td><td>${r ? badge(r[1]) : ''}</td></tr>`; }).join('')}</table>`;
  } else {
    const vs = P.videos || [];
    corps = `<div class="amis">${vs.length ? vs.map((v, k) => ligneVideo(v, `<button class="btn mini" data-a="prof-voir" data-i="${k}">${tr('Regarder')}</button>`)).join('') : `<p class="note">${tr('Aucune vidéo publique.')}</p>`}</div>`;
  }
  montrer(`<h2>${tr('Profil de {0}', echapper(P.nom))}</h2>
    <div class="lignes"><div>${tr('Niveaux finis : {0} / {1}', faits, LISTE.length)} · ${tr('Parfaits : {0}', parfaits)} · ${tr('Succès')} ${P.succes || 0}</div>
    <div>${tr('Survivant')} : <b>${P.survie != null ? P.survie + ' ✖' : '—'}</b> · ${tr('Expédition')} : <b>${P.expedition != null ? tr('Salles : {0}', P.expedition) : '—'}</b></div></div>
    <div class="onglets"><button class="btn mini ${profilOnglet === 'temps' ? 'choisi' : ''}" data-a="prof-onglet" data-c="temps" autofocus>${tr('Tous les temps')}</button><button class="btn mini ${profilOnglet === 'videos' ? 'choisi' : ''}" data-a="prof-onglet" data-c="videos">${tr('Vidéos publiques')}</button></div>
    ${corps}<div class="menu ligne"><button class="btn" data-a="retour-profil">${tr('Retour')}</button></div>`, 'large');
}
/* ---------- Expédition : salles maudites (plus dures, mais elles rapportent le double) ---------- */
function choixMaudit() {
  ecran = 'choix'; SON.attenuer(true);
  montrer(`<div class="fin"><div class="nomniv">🎲 ${tr('Expédition')} · ${tr('Salle {0}', J.salle + (J.base || 0))}</div><div class="temps">${tr('Un passage maudit')}</div>
    <div class="lignes"><div>${tr('Les 6 salles suivantes sont bien plus dures, mais elles rapportent le double de fragments.')}</div></div>
    <div class="grille"><button class="btn carte bonus-choix" data-a="maudit" data-c="oui" disabled autofocus><b>☠ ${tr('Entrer')}</b><small>${tr('plus dur, fragments ×2')}</small></button>
    <button class="btn carte bonus-choix" data-a="maudit" data-c="non" disabled><b>${tr('Éviter')}</b><small>${tr('les salles restent normales')}</small></button></div></div>`, 'fin');
  debloquerBonus();
}
function prendreMaudit(oui) {
  if (ecran !== 'choix') return;
  J.prochaineMaud += 12;
  if (oui) {
    const i0 = J.monde.i;                                   // les prochaines salles construites (celles déjà prêtes restent normales)
    J.mauds = J.mauds || []; J.mauds.push([i0 + 1, i0 + 7]); J.maudFin = i0 + 6;
    J.monde.maud = 0.45;                                    // s'ajoute par-dessus le plafond de difficulté : toujours nettement plus dur
    message = tr('☠ Passage maudit : salles {0} à {1}, fragments ×2', i0 + 2, i0 + 7);
  } else message = tr('Passage évité : les salles restent normales');
  messageT = 200; J.couleurMsg = '#c98cff';
  J.e.invT = Math.max(J.e.invT, M.K.invincible);
  ecran = 'jeu'; cacherUI();
}
const estMaudite = (i) => !!(J && J.mauds && J.mauds.some(([a, b]) => i >= a && i < b));
function appliquerBonusS(sorte, local) {
  J.actifs = J.actifs || {};
  if (sorte === 'bouclier') J.actifs.bouclier = 1; else J.actifs[sorte] = 480;
  if (local) { message = tr(BONUS_S[sorte]); messageT = 90; J.couleurMsg = '#7ae8ff'; }
}
function texteEnLigne() {
  const et = EnLigne.etat;
  return et === 'creation' ? tr('Création de la salle…') : et === 'attente' ? tr('Donne ce code à tes amis (jusqu’à 3) et attends qu’ils te rejoignent.')
    : et === 'connecte' ? tr('Connexion…') : et === 'plein' ? tr('Cette salle est déjà complète (4 joueurs).')
    : et === 'recherche' ? tr('Recherche de la salle {0}…', EnLigne.code) : et === 'introuvable' ? tr('Salle introuvable : vérifie le code, et que la salle est toujours ouverte.')
    : et === 'internet' ? tr('Connexion impossible : vérifie Internet.') : et === 'impossible' ? tr('Impossible de créer la salle pour le moment.')
    : et === 'code' ? tr('Le code fait 4 lettres.') : et === 'parti' ? tr('La salle est fermée : celui qui l’a créée est parti.') : '';
}
// le menu « En ligne » quand on n'est avec personne : son nom, ses amis, et une salle pour se retrouver
function menuEnLigne() {
  J = null; ecran = 'menu'; enligneOuvert = true; ecranDuo = false;
  ecouterAmis();
  const ids = Object.keys(S.amis), saisie = (ui.querySelector('#el-code') || {}).value || '';
  montrer(`<h2>🌐 ${tr('En ligne, de 2 à 4 joueurs')}</h2>
    ${texteEnLigne() ? `<div class="lignes"><div>${texteEnLigne()}</div></div>` : `<p class="note">${tr('Chacun sur son ordinateur. Survivant, Expédition ou course : si l’un meurt, les autres aussi.')}</p>`}
    ${EnLigne.code && EnLigne.role === 'hote' ? `<div class="code-salle">${EnLigne.code}</div>` : ''}
    <div class="menu ligne"><button class="btn" data-a="el-creer" ${ids.length ? '' : 'autofocus'}>${tr('Créer une salle')}</button><input id="el-code" maxlength="4" placeholder="${tr('Code')}" value="${echapper(saisie)}" autocomplete="off" data-entree="el-rejoindre"><button class="btn" data-a="el-rejoindre">${tr('Rejoindre')}</button></div>
    ${ids.length ? `<h3>${tr('Mes amis')}</h3>${listeAmis(ids, true)}` : `<p class="note">${tr('Aucun ami pour l’instant : retrouvez-vous dans une salle, puis ajoute-les en amis.')}</p>`}
    <div class="menu ligne"><label class="nom-joueur">${tr('Ton nom')} <input id="el-nom" maxlength="16" value="${echapper(moi().nom)}" autocomplete="off" data-entree="el-nom-ok"></label><button class="btn mini" data-a="el-nom-ok">${tr('Enregistrer')}</button><button class="btn mini" data-a="profil">${tr('Mon profil')}</button></div>
    <div class="menu ligne">${EnLigne.role ? `<button class="btn" data-a="el-quitter">${tr('Annuler')}</button>` : ''}<button class="btn" data-a="retour-solo">${tr('Retour')}</button></div>`, 'large');
  insererPropo();
}
function echapper(t) { return String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
EnLigne.surChange = () => {
  const et = EnLigne.etat;
  if (et === 'parti' || et === '') oublierPropos();
  if (J && J.coop && ecran !== 'fin' && ecran !== 'menu') return;                 // en pleine partie : surDepart a déjà tout dit
  if (et === 'connecte' && enligneOuvert) { accueil(); return; }
  if (!EnLigne.actif() && (ecranDuo || enligneOuvert || (ecran === 'fin' && J && J.coop))) { menuEnLigne(); return; }
  if (ecran === 'menu' && ecranDuo) rafraichirEnLigne();
};
EnLigne.surArrivee = (num) => {
  const q = EnLigne.gens.get(num); if (!q) return;
  if (S.amis[q.id]) { S.amis[q.id].nom = q.nom; sauver(); }
  delete etatInvit[q.id];
  EnLigne.envoyer({ t: 'profil', p: monProfil() }, num);
  propAcceptee = null; if (propEnvoyee) EnLigne.envoyer({ t: 'propose', mode: propEnvoyee.mode, niv: propEnvoyee.niv }, num);
  if (J && J.coop && ecran === 'jeu') { message = tr('{0} est arrivé dans la salle.', q.nom); messageT = 150; J.couleurMsg = COULS_J[num]; }
};
EnLigne.surDepart = (num, q) => {
  if (propRecue && propRecue.de === num) propRecue = null;
  if (propAcceptee && propAcceptee.de === num) propAcceptee = null;
  if (J && J.coop) joueurSorti(num, tr('{0} s’est déconnecté.', q.nom), true);
  verifierPropo();
};
// quelqu'un n'est plus dans la partie : les autres continuent ; s'il ne reste que moi, elle s'arrête (ou continue seul si coupure)
function joueurSorti(num, texte, coupure) {
  delete J.partenaires[num];
  if (!J.joueurs.delete(num)) return;
  if (ecran === 'fin') { if (J.duel) finDuel(); return; }
  message = texte; messageT = 200; J.couleurMsg = '#ff8a8a';
  const perduHote = num === 0 && J.mode === 'survie';
  if (coupure) { if (!J.joueurs.size || perduHote || !EnLigne.actif()) J.coop = false; return; }
  if (J.joueurs.size && !perduHote) return;
  if (J.mode === 'expedition' && J.finT === 0) { J.vies = 0; J.finT = 50; }
  else if (J.mode === 'survie') J.mortForcee = true;
  else if (J.duel) J.coop = false;
}
EnLigne.surInvite = (p) => {                                         // un ami nous envoie le code de sa salle
  if (propRecue) { p.repondre(false, true); return; }
  propRecue = Object.assign({ mode: 'rejoindre' }, p); rafraichirEnLigne();
};
EnLigne.surInvitation = (id, etat) => {
  etatInvit[id] = etat;
  if (ecran === 'menu' && (enligneOuvert || refaireDuo === menuInviter)) rafraichirEnLigne();
};
EnLigne.surMessage = (d) => {
  const de = d.de;
  if (d.t === 'profil') {                                            // le profil d'un joueur (ses temps, son avancée, ses vidéos publiques)
    const q = EnLigne.gens.get(de); if (!q || !d.p) return;
    profilsVus[q.id] = d.p;
    if (S.amis[q.id]) { S.amis[q.id].profil = d.p; sauver(); }
    return;
  }
  if (d.t === 'propose') {
    if (propEnvoyee) {                                               // deux propositions en même temps : celle du plus petit numéro l'emporte
      const meme = propEnvoyee.mode === d.mode && propEnvoyee.niv === String(d.niv);
      if (de > EnLigne.num) { if (meme) { propEnvoyee.oui.add(de); if (!verifierPropo()) rafraichirEnLigne(); } return; }
      propEnvoyee = null;
      if (meme && d.mode !== 'achat') { propRecue = { de, mode: d.mode, niv: d.niv }; repondre(true); return; }
    } else if (propRecue && propRecue.mode !== 'rejoindre' && propRecue.de < de) return;
    propRecue = { de, mode: d.mode, niv: d.niv }; propAcceptee = null; refusMsg = ''; rafraichirEnLigne(); return;
  }
  if (d.t === 'reponse') {
    const p = propEnvoyee; if (!p || p.mode !== d.mode) return;
    if (d.oui) { p.oui.add(de); if (!verifierPropo()) rafraichirEnLigne(); return; }
    propEnvoyee = null; EnLigne.envoyer({ t: 'annule' }); direRefus(tr('{0} a refusé ta proposition.', echapper(nomDe(de)))); rafraichirEnLigne();
    return;
  }
  if (d.t === 'annule') { if (propRecue && propRecue.de === de) propRecue = null; if (propAcceptee && propAcceptee.de === de) { propAcceptee = null; direRefus(tr('La proposition est annulée.')); } rafraichirEnLigne(); return; }
  if (d.t === 'achat') { oublierPropos(); appliquerAchatDuo(d.code); rafraichirEnLigne(); return; }
  if (d.t === 'bulle') { recevoirBulle(d.i | 0, de); return; }
  if (d.t === 'debut') {
    J = null; const am = amDuo(); for (const k of AM_DUO) if (((d.am || {})[k] | 0) > (am[k] || 0)) am[k] = d.am[k] | 0; sauver();
    lancerEnLigne(d.mode, d.graine, d.niv); return;
  }
  if (!J || !J.coop || !J.joueurs.has(de)) return;
  if (d.t === 'e') recevoirPosition(de, d);
  else if (d.t === 'mort') J.mortForcee = true;
  else if (d.t === 'fin') { if (J.mode === 'expedition' && J.finT === 0) { J.vies = 0; J.finT = 50; } }
  else if (d.t === 'quitte') joueurSorti(de, tr('{0} a quitté la partie.', nomDe(de)));
  else if (d.t === 's' && de === 0) recevoirEnnemis(d);
  else if (d.t === 'coup' && EnLigne.role === 'hote') coupRecu(d.id);
  else if (d.t === 'bonus') appliquerBonusS(d.sorte, true);
  else if (d.t === 'arene') recevoirArene(d);
  else if (d.t === 'arrivee' && J.duel) {
    J.duel.temps[de] = d.temps;
    if (ecran === 'fin') finDuel(); else { message = tr('{0} est arrivé en {1} !', nomDe(de), R.chrono(d.temps)); messageT = 150; J.couleurMsg = COULS_J[de]; }
  }
};
function lancerEnLigne(mode, graine, niv) {
  oublierPropos(); refusMsg = ''; enligneOuvert = false; ecranDuo = false;
  if (mode === 'duel') lancerDuel(niv); else if (mode === 'survie') lancerSurvie(graine, true); else lancerExpedition(graine, true);
  entrerEnLigne();
}
function demarrerEnLigne(mode) {
  const graine = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  J = null;
  EnLigne.envoyer({ t: 'debut', mode, graine, niv: enligneNiv, am: amDuo() });
  lancerEnLigne(mode, graine, enligneNiv);
}
/* ---- positions des autres : reçues 30 fois par seconde, et avancées en douceur entre deux ---- */
const d1 = (v) => Math.round(v * 10) / 10, d2x = (v) => Math.round(v * 100) / 100;
function recevoirPosition(de, d) {
  if (d.n <= (J.nRecu[de] || 0)) return;                             // arrivé trop tard : un plus récent est déjà là
  J.nRecu[de] = d.n;
  const [x, y, ph, face, vx, vy, sol, mortT, dash, idx] = d.p;
  if (idx != null && J.idx != null && idx !== J.idx) { delete J.partenaires[de]; return; }   // pas sur le même niveau (course sur une zone)
  let p = J.partenaires[de], neuf = false;
  if (!p) { p = J.partenaires[de] = M.nouvelEtat(J.n); p.num = de; neuf = true; }
  if (neuf || Math.abs(p.x - x) > 70 || Math.abs(p.y - y) > 70 || (p.mortT > 0) !== (mortT > 0)) { p.x = p.ax = x; p.y = p.ay = y; }
  Object.assign(p, { ciX: x, ciY: y, phase: ph, face, vx, vy, sol: !!sol, mortT, dash, age: 0, demarre: true });
}
function majPartenaires() {
  for (const k in J.partenaires) {
    const p = J.partenaires[k];
    p.ax = p.x; p.ay = p.y; p.temps = J.e.temps;
    if (++p.age > 600) { delete J.partenaires[k]; continue; }
    if (p.mortT > 0) continue;
    if (p.age <= 8) { p.ciX += p.vx; if (!p.sol) p.ciY += p.vy; }       // on prolonge son mouvement en attendant la suite
    p.x += (p.ciX - p.x) * 0.4; p.y += (p.ciY - p.y) * 0.4;
  }
}
// au début de chaque image : une mort ailleurs nous tue aussi
function avantPasEnLigne() {
  const e = J.e; J.nPas++;
  if (J.mortForcee) {
    J.mortForcee = false;
    if (e.mortT === 0 && J.nPas - (J.derMort || -99) > 60) { e.mortT = 20; e.morts++; e.ev |= M.EV.MORT; e.evX = e.x + 6; e.evY = e.y + 6; J.mortRecue = true; }
  }
}
// à la fin : on dit si on est mort, et on envoie sa position (et, pour l'hôte du Survivant, les ennemis)
function apresPasEnLigne() {
  const e = J.e, meurt = e.ev & M.EV.MORT;
  if (meurt) { if (!J.mortRecue) EnLigne.envoyer({ t: 'mort' }); J.derMort = J.nPas; }
  J.mortRecue = false;
  if (J.nPas % 2 === 0 || meurt) EnLigne.envoyerVite({ t: 'e', n: J.nPas, p: [d1(e.x), d1(e.y), e.phase, e.face, d2x(e.vx), d2x(e.vy), e.sol ? 1 : 0, e.mortT, e.dash, J.idx] });
  if (J.mode === 'survie' && EnLigne.role === 'hote' && J.nPas % 4 === 0) envoyerEnnemis();
  majPartenaires();
}
/* ---- Survivant : les ennemis de l'hôte, en version courte ---- */
const TYPES_E = Object.keys(ENNEMIS);
function envoyerEnnemis() {
  const m2 = J.monstres.map(m => {
    if (!m.id) m.id = J.idM = (J.idM || 0) + 1;
    const l = [m.id, TYPES_E.indexOf(m.type), d1(m.x), d1(m.y), d2x(m.vx), d2x(m.vy), m.dir, m.pv, m.pvMax, m.t, m.r, (m.sol ? 1 : 0) | (m.invisible ? 2 : 0) | (m.elite ? 4 : 0), m.prep || 0, m.charge || 0, m.meche || 0, m.sorte || 0, m.dx ? d2x(m.dx) : 0, m.dy ? d2x(m.dy) : 0];
    while (l[l.length - 1] === 0) l.pop();
    return l;
  });
  EnLigne.envoyerVite({ t: 's', n: J.nPas, m: m2, b: J.balles.map(b => [d1(b[0]), d1(b[1]), d2x(b[2]), d2x(b[3]), b[4], b[5]]), bo: J.bonusS || [], k: J.kills, pb: J.prochainBoss, pr: J.prochain, st: J.spawnT, v: J.vague });
}
const VOLE = { volant: 1, fantome: 1, rapace: 1 };
function recevoirEnnemis(d) {
  if (d.n <= (J.nRecu.s || 0)) return;
  J.nRecu.s = d.n;
  const avant = new Map(J.monstres.map(m => [m.id, m])), l = [];
  for (const a of d.m) {
    const fini = J.finis.get(a[0]); if (fini && J.nPas < fini) continue;            // on vient de l'écraser ici : l'hôte ne le sait pas encore
    let m = avant.get(a[0]); const type = TYPES_E[a[1]], neuf = !m;
    if (!m) { m = nouveauMonstre(type, a[2], a[3]); m.id = a[0]; m.px = m.x; m.py = m.y; }
    avant.delete(a[0]);
    const pv = a[7] || 0, bits = a[11] || 0;
    Object.assign(m, { ciX: a[2], ciY: a[3], vx: a[4] || 0, vy: a[5] || 0, dir: a[6] || 1, pv: m.touchT > 0 && !neuf ? Math.min(m.pv, pv) : pv, pvMax: a[8] || 1, t: a[9] || 0, r: a[10],
      sol: !!(bits & 1), invisible: !!(bits & 2), elite: !!(bits & 4), prep: a[12] || 0, charge: a[13] || 0, meche: a[14] || 0, sorte: a[15] || undefined, dx: a[16] || 0, dy: a[17] || 0, age: 0 });
    if (Math.abs(m.x - a[2]) > 60 || Math.abs(m.y - a[3]) > 60) { m.x = m.px = a[2]; m.y = m.py = a[3]; }
    l.push(m);
  }
  for (const m of avant.values()) if (m.type === 'boss' && !J.finis.has(m.id)) { message = tr('Boss vaincu !'); messageT = 100; J.couleurMsg = '#7dff9a'; }
  if (d.pr && d.pr.type === 'boss' && !(J.prochain && J.prochain.type === 'boss')) { message = tr('Un boss arrive : {0}', tr(NOMS_BOSS[d.pr.sorte])); messageT = 150; J.couleurMsg = '#ff6a6a'; }
  J.monstres = l; J.balles = d.b; J.bonusS = d.bo; J.kills = d.k; J.prochainBoss = d.pb; J.prochain = d.pr; J.spawnT = d.st; J.vague = d.v;
}
// chez les invités : on fait avancer ce que l'hôte a envoyé, puis on juge ses propres contacts
function majSurvieInvite() {
  const e = J.e, n = J.n, T2 = M.T, A = J.actifs || {};
  if (J.areneEv && J.areneEv.t > 0) J.areneEv.t--;
  for (const k of ['lent', 'charges', 'sauts']) if (A[k] > 0) A[k]--;
  if (A.charges > 0) e.charges = M.K.charges;
  if (A.sauts > 0) { e.bonus = Math.max(e.bonus, 1.25); e.bonusT = e.temps + 2; }
  if (J.finT > 0) return;
  const dur = (px, py) => M.plein(n, FAUX, Math.floor(px / T2), Math.floor(py / T2));
  if (J.prochain && J.spawnT > 0) J.spawnT--;
  J.monstres = J.monstres.filter(m => {
    m.t++; if (m.touchT > 0) m.touchT--; if (m.prep > 0) m.prep--; if (m.charge > 0) m.charge--;
    if (++m.age <= 10) {
      m.ciX += m.vx;
      if (VOLE[m.type] || m.sorte === 'spectre') m.ciY += m.vy;
      else if (!m.sol) { m.vy = Math.min(8, m.vy + 0.45); if (!(m.vy > 0 && dur(m.ciX + m.r, m.ciY + m.r * 2 + m.vy))) m.ciY += m.vy; }
    }
    m.x += (m.ciX - m.x) * 0.35; m.y += (m.ciY - m.y) * 0.35;
    if (m.meche > 0 && --m.meche === 0) {                            // la bombe explose : chacun regarde s'il est dedans
      if (Math.hypot(e.x + 6 - m.x - m.r, e.y + 6 - m.y - m.r) < 3 * T2 && !(e.invT > 0) && e.mortT === 0) mourirSurvie();
      J.finis.set(m.id, J.nPas + 60); return false;
    }
    return true;
  });
  J.balles = J.balles.filter(b => { b[0] += b[2]; b[1] += b[3]; if (b[5]) b[3] += 0.12; b[4]--; return b[4] > 0 && !dur(b[0], b[1]); });
  for (const b of J.bonusS || []) b.vie--;
  if (e.demarre) contactsSurvie();
}
// chez l'hôte : un autre joueur a écrasé cet ennemi sur son écran
function coupRecu(id) {
  const k = J.monstres.findIndex(m => m.id === id); if (k < 0) return;
  const m = J.monstres[k]; m.touchT = 10;
  if (--m.pv <= 0) tuerMonstre(k);
}
/* ---- même si l'onglet est caché (on regarde ailleurs), la partie continue pour les autres ---- */
let veilleur = null;
function lancerVeilleur() {
  if (veilleur) return;
  try {
    veilleur = new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},16)'], { type: 'text/javascript' })));
    veilleur.onmessage = () => { if (!document.hidden && performance.now() - derImage < 150) return; if (J && J.coop && ecran !== 'fin') avancer(performance.now()); else if (!EnLigne.actif()) { veilleur.terminate(); veilleur = null; } };
  } catch (e) { veilleur = null; }
}
/* Survivant quitté en cours : on garde l'arène, le hasard et toutes les touches ; en revenant, le jeu rejoue tout très vite
   (sans son ni effet) et on repart exactement au même instant de la partie. */
function noterReprise() {
  if (!J || J.mode !== 'survie' || J.coop || J.groupe || J.video || J.defiS || J.jour || J.fini || J.finT > 0 || J.e.mortT > 0 || !J.e.demarre || !J.entrees.length) return;   // jamais une partie perdue
  S.survieReprise = { graine: J.graine, alea: J.alea0, depart: J.depart, f: M.compresser(J.entrees) };
  sauver();
}
addEventListener('pagehide', noterReprise);              // fermer la page en pleine partie : on la retrouve aussi
function reprendreSurvie() {
  const r = S.survieReprise; if (!r) return lancerSurvie();
  const ent = M.decompresser(r.f);
  lancerSurvie(r.graine, false, { alea: r.alea, depart: r.depart, reprise: true });
  const muets = {}; for (const k in SON) if (typeof SON[k] === 'function' && k !== 'jouerMusique') { muets[k] = SON[k]; SON[k] = () => {}; }
  const evR = R.evenements; R.evenements = () => {};
  rattrapage = true;
  J.video = { ent, ri: 0, nom: '', rattrapage: true };
  try { while (J && J.video && J.video.ri < ent.length && ecran === 'jeu') pas(); }
  finally { rattrapage = false; R.evenements = evR; Object.assign(SON, muets); }
  if (!J || J.mode !== 'survie' || ecran !== 'jeu' || J.finT > 0 || J.e.mortT > 0 || J.fini) { delete S.survieReprise; sauver(); lancerSurvie(); return; }   // la partie gardée était perdue : on en commence une neuve
  if (J && J.mode === 'survie') { delete J.video; J.inpAv = ent[ent.length - 1] || 0; message = tr('Reprise de ta partie'); messageT = 110; J.couleurMsg = '#7ae8ff'; recadrer = true; }
  delete S.survieReprise; sauver();
  ecran = 'jeu'; pause();                                    // on repart en pause : tu reprends quand tu es prêt
}
function finSurvie() {
  if (J.video) { finVideo(); return; }
  if (J.coop || J.groupe) { finDuo('survie'); return; }
  if (J.defiS) { finDefi(); return; }
  J.fini = true; const jr = J.jour, titre = jr ? tr('Arène du jour') : tr('Survivant');
  if (!jr) delete S.survieReprise;                           // une partie perdue ne se reprend jamais
  noterVideo({ sorte: 'survie', vs: 2, jour: jr, graine: J.graine, alea: J.alea0, depart: J.depart, nom: titre + ' · ' + tr(J.arene.nom), score: J.kills });
  const t = J.e.temps, k = J.kills, ancien = jr ? (S.areneJour && S.areneJour.cle === jr ? S.areneJour : null) : S.survie;
  const record = !ancien || k > (ancien.kills || 0) || (k === ancien.kills && t > ancien.t);   // le score : les ennemis écrasés
  if (jr) { if (record && !assiste()) S.areneJour = { cle: jr, kills: k, t }; }
  else { if (record && !assiste()) S.survie = Object.assign(S.survie || {}, { t, kills: k }); if (S.survie) S.survie.killsMax = Math.max(S.survie.killsMax || 0, k); }
  const gain = J.cristauxS || 0;                             // déjà gagnés pendant la partie, un par ennemi écrasé
  sauver();
  ecran = 'fin';
  SON.attenuer(true);
  montrer(`<div class="fin"><div class="nomniv">${titre} · ${tr(J.arene.nom)}</div><div class="temps">${k} ✖</div>
    <div class="lignes"><div>${tr('Ennemis écrasés : {0}', k)} · ${R.chrono(t)}</div>${record ? '<div class="vert">' + tr('Nouveau record !') + '</div>' : `<div>${tr('Record : {0}', '<b>' + ancien.kills + ' ✖</b>')}</div>`}
    ${gain ? `<div class="rose">+${gain} ◆ ${tr('pour la boutique')}</div>` : ''}<div class="gris">${tr('Un cristal ◆ par ennemi écrasé, 5 par boss ; un boss compte pour 2 ennemis')}</div>${verifierSucces({ mode: 'survie' })}</div>${statsHTML()}
    <div class="menu ligne"><button class="btn" data-a="${jr ? 'arene-jour' : 'survie'}" autofocus>${jr ? tr('Recommencer') : tr('Rejouer (nouvelle arène)')}</button><button class="btn" data-a="accueil">${tr('Menu')}</button></div></div>`, 'fin');
}
/* ---------- Défi du jour : un objectif différent chaque jour ---------- */
const DEFIS = [
  { id: 'chrono', nom: 'Contre-la-montre', but: 'Finis cette longue suite de salles le plus vite possible.', score: 'temps' },
  { id: 'minute', nom: 'Une minute', but: 'Franchis le plus de salles possible en 1 minute.', score: 'salles', limite: 60 },
  { id: 'survie', nom: 'Survie', but: 'Une seule vie, des salles de plus en plus dures : va le plus loin possible.', score: 'salles' },
  { id: 'pieces', nom: 'Chasse aux pièces', but: 'Ramasse le plus de pièces possible en 1 min 30.', score: 'pieces', limite: 90 },
  { id: 'sansfaute', nom: 'Sans faute', but: 'Finis sans tomber une seule fois : à la moindre chute, tout recommence.', score: 'temps' },
  { id: 'solide', nom: 'Pierre', but: 'Uniquement l’état solide. Finis le plus vite possible.', score: 'temps' }
];
function cleJour() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function dateDefi(cle) { return String(cle % 100).padStart(2, '0') + '/' + String(Math.floor(cle / 100) % 100).padStart(2, '0'); }
function defiDuJour(cle) {
  const j = Math.floor(Date.UTC(Math.floor(cle / 10000), Math.floor(cle / 100) % 100 - 1, cle % 100) / 86400000);
  return DEFIS[j % DEFIS.length];
}
function texteScore(type, r) {
  if (!r) return '—';
  if (type.score === 'temps') return R.chrono(r.t);
  if (type.score === 'm') return tr('{0} m', r.score);
  if (type.score === 'kills') return r.score + ' ✖';
  if (type.score === 'salles') return tr('Salles : {0}', r.score);
  return tr('Pièces : {0}', r.score);
}
function meilleurQue(type, a, b) {          // a meilleur que b ?
  if (!b) return true;
  if (type.score === 'temps') return a.t < b.t;
  return a.score > b.score || (a.score === b.score && a.t < b.t);
}
// semaine et mois : un très long parcours contre la montre, le même pour tout le monde
function cleSemaine() { const d = new Date(); const j = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); return 'S' + Math.floor((j + 3) / 7); }
function cleMois() { const d = new Date(); return 'M' + (d.getFullYear() * 100 + d.getMonth() + 1); }
const PERIODES = {
  semaine: { nom: 'Défi de la semaine', but: 'Un très long parcours, le même toute la semaine : fais le meilleur temps.', gain: 8, nb: 30, d: 0.55 },
  mois: { nom: 'Défi du mois', but: 'Un grand parcours, le même tout le mois : fais le meilleur temps.', gain: 20, nb: 40, d: 0.65 }
};
// certaines semaines et certains mois, le défi est vertical (descente, ascension, abîme)
// Survivant de la semaine : seulement certaines sortes d'ennemis, 2 minutes, une seule vie
const SURVIES_DEFI = [
  { types: ['fonceur', 'bombe', 'petit'], nom: 'Survivant : les kamikazes', but: 'Seulement des fonceurs et des bombes. Une seule vie : écrase le plus d’ennemis possible en 2 minutes.' },
  { types: ['volant', 'fantome', 'petit'], nom: 'Survivant : le ciel hanté', but: 'Seulement des ennemis qui volent. Une seule vie : écrase le plus d’ennemis possible en 2 minutes.' },
  { types: ['tireur', 'archer', 'marcheur'], nom: 'Survivant : sous les tirs', but: 'Seulement des tireurs. Une seule vie : écrase le plus d’ennemis possible en 2 minutes.' },
  { types: ['sauteur', 'rebond', 'lourd'], nom: 'Survivant : les bondissants', but: 'Seulement des ennemis qui sautent. Une seule vie : écrase le plus d’ennemis possible en 2 minutes.' }
];
// chaque semaine, une sorte de défi différente (6 sortes, puis on recommence avec d'autres réglages)
const SORTES_SEMAINE = ['course', 'sanschute', 'haut', 'loin', 'survie', 'bas'];
function varianteDefi(per, cleImp) {
  const cle = cleImp || (per === 'semaine' ? cleSemaine() : cleMois()), k = parseInt(cle.slice(1), 10);
  const P = PERIODES[per];
  if (per === 'semaine') {
    const s = SORTES_SEMAINE[k % SORTES_SEMAINE.length];
    if (s === 'bas') return { type: 'bas', m: 100, nom: 'Descente de 100 m', but: 'Descends au fond d’un puits de 100 mètres.' };
    if (s === 'haut') return { type: 'haut', m: 100, nom: 'Ascension de 100 m', but: 'Grimpe tout en haut d’un puits de 100 mètres.' };
    if (s === 'sanschute') return { type: 'sanschute', score: 'm', nom: 'Sans jamais tomber', but: 'Aucun drapeau et une seule vie : va le plus loin possible sur le parcours sans tomber.' };
    if (s === 'loin') return { type: 'loin', score: 'm', limite: 7200, nom: 'Le plus loin en 2 minutes', but: 'Tu as 2 minutes : va le plus loin possible sur le parcours.' };
    if (s === 'survie') return Object.assign({ type: 'survie', score: 'kills', limite: 7200 }, SURVIES_DEFI[Math.floor(k / SORTES_SEMAINE.length) % SURVIES_DEFI.length]);
    return { type: 'course', nom: 'Parcours', but: P.but };
  }
  if (k % 3 === 1) return { type: 'bas', m: 150, nom: 'Abîme de 150 m', but: 'Une longue descente de 150 mètres.' };
  return { type: 'course', nom: 'Parcours', but: P.but };
}
// ce qui est compté (et sous quel nom le record est rangé) pour le défi de cette période
function typeDefi(per, cleImp) {
  const va = varianteDefi(per, cleImp), P = PERIODES[per];
  const neuf = ['sanschute', 'loin', 'survie'].includes(va.type);
  return { id: neuf ? per + '-' + va.type : per, nom: P.nom, but: neuf ? va.but : P.but, score: va.score || 'temps' };
}
function meilleurDefi(per) { const cle = per === 'semaine' ? cleSemaine() : cleMois(), ty = typeDefi(per), b = S.defis[cle]; return b && (b.type === ty.id || (!b.type && ty.score === 'temps')) ? texteScore(ty, b) : null; }
// ce qui rend les défis de la semaine et du mois différents des niveaux : des règles poussées à l'extrême
const TWISTS = {
  lasers: ['🔴', 'Lasers partout', 'des lasers balayeurs pivotent au-dessus de tout le parcours'],
  brouillardFort: ['🌫', 'Brouillard épais', 'on ne voit presque rien autour de soi'],
  quatre: ['4️⃣', 'Quatre transformations', 'une quatrième transformation, sur sa propre touche'],
  rebond: ['🏀', 'Rebonds ×2', 'ressorts, sols rebondissants, champignons et tremplins lancent deux fois plus haut'],
  sauts: ['🦘', 'Sauts ×1,7', 'chaque saut monte bien plus haut'],
  nuit: ['🌙', 'Nuit noire', 'presque rien n’est éclairé, des éclairs montrent le chemin'],
  rapide: ['⏩', 'Vitesse ×1,5', 'tout va une fois et demie plus vite'],
  unecharge: ['1️⃣', 'Une seule charge', 'une seule transformation entre deux recharges']
};
const TWISTS_DOUX = ['quatre', 'rebond', 'sauts', 'lasers'];
const ORDRE_TWISTS = ['lasers', 'quatre', 'rebond', 'brouillardFort', 'sauts', 'nuit', 'rapide', 'unecharge'];
function twistsDefi(per, cleImp) {
  const cle = cleImp || (per === 'semaine' ? cleSemaine() : cleMois()), k = parseInt(cle.slice(1), 10), va = varianteDefi(per, cle);
  if (va.type === 'survie') return [];
  // une seule particularité, et jamais les plus punitives (brouillard, nuit, vitesse, une seule charge) : ces défis restent abordables
  const ok = TWISTS_DOUX.filter(t => va.type !== 'bas' && va.type !== 'haut' || t !== 'lasers');
  return [ok[(k * 5 + (per === 'mois' ? 3 : 0)) % ok.length]];
}
function texteTwists(per, cle) { return twistsDefi(per, cle).map(t => TWISTS[t][0] + ' ' + tr(TWISTS[t][1])).join(' · '); }
// lasers partout : un balayeur au plafond du couloir partout où il y a la place (loin des autres pièges)
function ajouterLasers(carte) {
  const l = carte.map(r => r.split('')), W = l[0].length, mortel = new Set(['1', '2', '3', '4', '5', '^', 'f', 'L', 'F', 'E', 'Y', 'S', 'I', 'Z', 'z', 'C', 'K', 't', '_', '@', 'G', '!', 'e', '?']);
  let der = -99;
  for (let x = 10; x < W - 10; x++) {
    if (x - der < 6) continue;
    if (l[13][x] !== '#' || l[20][x] === '.') continue;
    let bon = true;
    for (let y = 14; y <= 19 && bon; y++) if (l[y][x] !== '.') bon = false;
    for (let xx = x - 2; xx <= x + 2 && bon; xx++) for (let y = 10; y <= 22; y++) if (mortel.has(l[y][xx])) { bon = false; break; }
    if (!bon) continue;
    l[13][x] = '5'; der = x;
  }
  return l.map(r => r.join(''));
}
function lancerDefiLong(per, msg, cleImp) {
  const P = PERIODES[per], cle = cleImp || (per === 'semaine' ? cleSemaine() : cleMois());
  const graine = [...cle].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const va = varianteDefi(per, cle), tw = twistsDefi(per, cle);
  if (va.type === 'survie') {                          // le Survivant de la semaine : la même arène et les mêmes ennemis pour tous
    lancerSurvie(graine, false, { alea: (graine % 99991) + 1, depart: 0, defi: { per, cle, va, type: typeDefi(per, cle) } });
    message = tr(va.nom); messageT = 150; J.couleurMsg = '#ffd84a';
    return;
  }
  let etats4 = null;
  if (tw.includes('quatre')) {                         // quatre transformations : les salles s'en servent aussi
    etats4 = Gen.etatsAuHasard(Gen.hasard(graine * 3 + 1), undefined, 4);
  }
  const r = va.type !== 'bas' && va.type !== 'haut' ? Gen.defi(graine, { nb: P.nb, d: P.d, etats: etats4 || undefined }) : Gen.vertical(graine % 100000, va.type, va.m);
  if (va.type === 'sanschute') r.carte = r.carte.map(l => l.replace(/!/g, '.'));      // aucun drapeau : une seule vie
  if (etats4 && r.etats.length < 4) { const reste = Gen.TOUS_ETATS.filter(x => !r.etats.includes(x)); r.etats = r.etats.concat([reste[graine % reste.length]]); }
  if (tw.includes('lasers')) r.carte = ajouterLasers(r.carte);
  const mods = { saut: tw.includes('sauts') ? 1.3 : 1, rebond: tw.includes('rebond') ? 1.41 : 1, uneCharge: tw.includes('unecharge') };
  for (const t of tw) mods[t] = true;
  const def = { id: 'defi', nom: P.nom, phases: r.etats.slice(), etats: r.etats, carte: r.carte, panneaux: [], mods };
  if (!msg) msg = (va.type === 'sanschute' || va.type === 'loin' ? tr(va.nom) + ' · ' : '') + texteTwists(per, cle);
  const n = M.charger(def), e = M.nouvelEtat(n);
  R.preparer(n, (x) => Gen.THEMES_INF[(graine + Math.floor(x / 90)) % 8]);
  recadrer = true;
  const type = typeDefi(per, cle);
  J = { mode: 'defi', periode: per, vert: va.type === 'bas' || va.type === 'haut' ? va : null, y0: e.y, x0: e.x, type, cle, n, e, monde: null, entrees: [], fantome: null, L: { id: 'defi', def, zi: 0 }, salle: 0, finT: 0, pieces: 0,
    limite: va.limite || 0, uneVie: va.type === 'sanschute', maxM: 0 };
  S.essais++;
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique('defi');
  if (msg) { message = msg; messageT = 90; }
}
function lancerDefi(msg) {
  const force = new URLSearchParams(location.search).get('defi');           // ?defi=pieces : pour tester un type
  const cle = cleJour(), type = DEFIS.find(d => d.id === force) || defiDuJour(cle);
  let r = null, monde = null, phases = TOUTES;
  if (type.id === 'minute') monde = new Gen.Infini(cle, 1, { drapeaux: true, rampe: [0.3, 0.03] });
  else if (type.id === 'survie') monde = new Gen.Infini(cle, 2, { rampe: [0.2, 0.045] });
  else if (type.id === 'pieces') r = Gen.defi(cle, { pieces: true, nb: 30, d: 0.55 });
  else if (type.id === 'sansfaute') r = Gen.defi(cle, { drapeaux: false, nb: 16 });
  else if (type.id === 'solide') { r = Gen.defi(cle, { types: Gen.TOUS.filter(t => Gen.compatible(t, [0])), d: 0.7, etats: [0, 1, 2, 3] }); phases = [0]; }
  else r = Gen.defi(cle);
  const etats = monde ? monde.etats : r.etats;
  if (phases === TOUTES) phases = etats.slice();
  const def = { id: 'defi', nom: 'Défi du jour', phases, etats, carte: monde ? monde.ajouter(6) : r.carte, panneaux: [] };
  const n = M.charger(def);
  const e = M.nouvelEtat(n);
  R.preparer(n, monde ? (x) => monde.theme(x) : (x) => Gen.THEMES_INF[(cle + Math.floor(x / 90)) % 8]);
  recadrer = true;
  const fantome = null;                // aucun fantôme ni robot dans les défis
  J = { mode: 'defi', periode: 'jour', type, cle, n, e, monde, entrees: [], fantome, L: { id: 'defi', def, zi: 0 }, salle: 0, finT: 0,
    pieces: r ? r.pieces || 0 : 0, limite: type.limite ? type.limite * 60 : 0 };
  S.essais++;
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique('defi');
  if (msg) { message = msg; messageT = 90; }
}
function finDefi() {
  if (J.video) { finVideo(); return; }
  if (!J.entrainement) noterVideo({ sorte: 'defi', per: J.periode, cle: J.cle, nom: tr(PERIODES[J.periode] ? PERIODES[J.periode].nom : 'Défi') + ' · ' + tr(varianteDefi(J.periode, J.cle).nom) });
  const cle = J.cle, type = J.type, t = J.e.temps, ancien = S.defis[cle] && S.defis[cle].type === type.id ? S.defis[cle] : null;
  const score = type.score === 'salles' ? J.salle : type.score === 'pieces' ? J.e.pieces.length : type.score === 'm' ? J.maxM || 0 : type.score === 'kills' ? J.kills : t;
  const res = { type: type.id, score, t };
  const record = meilleurQue(type, res, ancien);
  if (record && !assiste()) S.defis[cle] = res;
  const gainD = !S.bonus.jours[cle] && (type.score !== 'salles' || score >= 3) ? gagnerBonus(J.periode === 'jour' ? 3 : PERIODES[J.periode].gain) : 0;
  if (gainD) S.bonus.jours[cle] = 1;
  sauver();
  ecran = 'fin';
  SON.attenuer(true);
  const jours = Object.keys(S.defis).length;
  const titreD = J.periode === 'jour' ? tr('Défi du jour · {0}', tr(type.nom)) + ' · ' + dateDefi(cle) : tr(type.nom);
  montrer(`<div class="fin"><div class="nomniv">${titreD}</div><div class="temps">${texteScore(type, res)}</div>
    <div class="lignes">${J.periode !== 'jour' ? (record ? '<div class="vert">' + tr('Nouveau record !') + '</div>' : `<div>${tr('Record : {0}', '<b>' + texteScore(type, ancien) + '</b>')}</div>`)
      : record ? '<div class="vert">' + tr(ancien ? 'Meilleur résultat du jour !' : 'Premier résultat du jour') + '</div>' : `<div>${tr('Ton meilleur du jour : {0}', '<b>' + texteScore(type, ancien) + '</b>')}</div>`}
    <div class="gris">${type.score !== 'temps' ? R.chrono(t) + ' · ' : ''}${tr('Chutes : {0}', J.e.morts)}${J.periode === 'jour' ? ' · ' + tr('Défis relevés : {0} · un nouveau défi demain', jours) : ''}</div>${gainD ? `<div class="rose">+${gainD} ◆ ${tr('pour la boutique')}</div>` : ''}${verifierSucces({ mode: 'defi' })}</div>${statsHTML()}
    <div class="menu ligne"><button class="btn" data-a="${J.periode === 'jour' ? 'defi' : 'defi-' + J.periode}" autofocus>${tr('Recommencer')} <small>${nomTouche(S.touches.recommencer[0])}</small></button>${J.periode !== 'jour' && J.mode !== 'survie' ? `<button class="btn" data-a="entr-defi" data-c="${J.periode}">🎯 ${tr('Entraînement')}</button>` : ''}
    <button class="btn" data-a="accueil">${tr('Menu')}</button></div></div>`, 'fin');
}
function avancerMonde() {
  const e = J.e, m = J.monde, cx = (e.x + M.W / 2) / M.T;
  // on prépare toujours plusieurs salles d'avance
  if (cx > J.n.w - 90) {
    const ancien = J.n.w;
    M.recharger(J.n, m.ajouter(3));
    R.etendre(J.n, ancien);
  }
  let k = 0;
  while (k < m.bornes.length && m.bornes[k] <= cx) k++;
  const salle = Math.max(0, k - 1);
  if (salle > J.salle) {
    J.salle = salle;
    if (J.mode === 'expedition' && !J.coop) {        // on montre les fragments gagnés à chaque salle franchie (pas à deux)
      const nv = niv_am('serie');                      // « Sans chute » : la série de salles franchies sans tomber
      for (let s2 = (J.salleAv || 0) + 1; s2 <= J.salle; s2++) { J.sansChute = (J.sansChute || 0) + 1; if (nv) { J.multS = J.multS || {}; J.multS[s2 + (J.base || 0)] = 1 + Math.min(nv * 0.1, J.sansChute * 0.02 * nv); } }
      J.salleAv = J.salle;
      const f = fragExpe(J.salle + (J.base || 0));
      if (f > (J.fragVu || 0)) { J.fragPlus = f - (J.fragVu || 0); J.fragVu = f; J.fragT = 120; }
    }
  }
}
function finInfini() {
  const mode = J.imode, n = J.salle, t = J.e.temps, ancien = S.infini[mode];
  ecran = 'fin';
  const record = !ancien || n > ancien.salles || (n === ancien.salles && t < ancien.t);
  if (record && !assiste()) S.infini[mode] = { salles: n, t };
  majSerie();
  const gainI = gagnerBonus(gainTemps(t));
  sauver();
  ecran = 'fin';
  SON.attenuer(true);
  montrer(`<div class="fin"><div class="nomniv">${tr('Infini')}</div><div class="temps">${tr('Salles franchies : {0}', n)}</div>
    <div class="lignes">${record ? '<div class="vert">' + tr('Nouveau record !') + '</div>' : `<div>${tr('Record : {0}', '<b>' + tr('Salles : {0}', ancien.salles) + '</b>')}</div>`}
    <div class="gris">${R.chrono(t)} · ${tr('Difficulté atteinte : {0} %', Math.round(J.monde.difficulte(n) / 1.2 * 100))}</div>${gainI ? `<div class="rose">+${gainI} ◆ ${tr('pour la boutique')}</div>` : ''}<div class="gris">${tr('Un éclat ◆ par minute et demie de partie')}</div></div>
    ${verifierSucces({ mode: 'infini' })}${statsHTML()}
    <div class="menu ligne"><button class="btn" data-a="infini" autofocus>${tr('Recommencer')} <small>${nomTouche(S.touches.recommencer[0])}</small></button>
    <button class="btn" data-a="accueil">${tr('Menu')}</button></div></div>`, 'fin');
}

function recommencer() {
  if (!J) return;
  if (J.mode === 'infini') { lancerInfini(J.imode); return; }
  if (J.mode === 'defi' && J.entrainement) { allerDrapeau(drapeauActif()); return; }
  if (J.mode === 'defi') { lancerDefiLong(J.periode); return; }
  if (J.mode === 'survie') { relancerSurvie(); return; }
  if (J.mode === 'special') { lancerSpecial(J.sp.id); return; }
  if (J.mode === 'tuto') { lancerTuto(); return; }
  if (J.mode === 'niveau' && J.entrainement) { allerDrapeau(drapeauActif()); return; }
  if (J.mode === 'niveau') lancerNiveau(J.idx);
  else if (J.mode === 'fantome') regarder(J.idx, J.cleRejeu || (J.quoi === 'ton record' ? 'record' : 'parfait'));
  else if (J.mode === 'course') {
    // en course, R ramène au dernier drapeau (le chrono continue)
    if (J.e.mortT === 0 && J.e.demarre) { J.e.mortT = 1; J.e.morts++; }
  }
}

/* ---------- Statistiques de la partie ---------- */
function nouvellesStats() { return { sauts: 0, murs: 0, chg: 0, parEtat: new Array(16).fill(0), dist: 0, vmax: 0, air: 0, haut: Infinity, bas: -Infinity, fracas: 0, cristaux: 0, orbes: 0, rebonds: 0, immobile: 0, drapeaux: 0 }; }
function compterStats(e, x0, y0) {
  const st = J.stats || (J.stats = nouvellesStats());
  const cum = J.mode === 'fantome' ? {} : S.cumul;              // les rejeux ne comptent pas dans tes totaux
  if (!e.demarre || e.mortT) return;
  const ev = e.ev;
  if (ev & M.EV.SAUT) { st.sauts++; cum.sauts = (cum.sauts || 0) + 1; }
  if (ev & M.EV.MUR) st.murs++;
  if (ev & M.EV.CHANGE) { st.chg++; cum.chg = (cum.chg || 0) + 1; }
  if (ev & M.EV.CAPA) { st.capas = (st.capas || 0) + 1; cum.capas = (cum.capas || 0) + 1; }
  if (ev & M.EV.FRACAS) st.fracas++;
  if (ev & M.EV.CRISTAL) st.cristaux++;
  if (ev & M.EV.ORBE) st.orbes++;
  if (ev & (M.EV.REBOND | M.EV.BOND | M.EV.RESSORT)) st.rebonds++;
  if (ev & M.EV.DRAPEAU) st.drapeaux++;
  st.parEtat[e.phase]++;
  const d = Math.hypot(e.x - x0, e.y - y0);
  if (d < 40) { st.dist += d; cum.dist = (cum.dist || 0) + d; st.vmax = Math.max(st.vmax, d); if (d < 0.05) st.immobile++; }
  if (!e.sol) st.air++;
  st.haut = Math.min(st.haut, e.y); st.bas = Math.max(st.bas, e.y);
}
function statsHTML() {
  const st = J && J.stats; if (!st) return '';
  const e = J.e, sec = Math.max(1, e.temps / 60), tot = Math.max(1, st.parEtat.reduce((a, b) => a + b, 0));
  const m = (px) => (px / M.T).toFixed(0) + ' m';
  const V = {
    chutes: [tr('Chutes'), e.morts], vmoy: [tr('Vitesse moyenne'), (st.dist / M.T / sec).toFixed(1) + ' m/s'], vmax: [tr('Vitesse max.'), (st.vmax * 60 / M.T).toFixed(1) + ' m/s'],
    dist: [tr('Distance'), m(st.dist)], deniv: [tr('Dénivelé'), m(Math.max(0, st.bas - st.haut))], sauts: [tr('Sauts'), st.sauts], murs: [tr('Sauts muraux'), st.murs],
    chg: [tr('Changements d’état'), st.chg], capas: [tr('Compétences'), st.capas || 0], reb: [tr('Rebonds et ressorts'), st.rebonds], air: [tr('Temps en l’air'), Math.round(st.air / tot * 100) + ' %'],
    immo: [tr('Temps immobile'), (st.immobile / 60).toFixed(1) + ' s'], drap: [tr('Drapeaux'), st.drapeaux], fracas: [tr('Fracas'), st.fracas], orbes: [tr('Cristaux et orbes'), st.cristaux + st.orbes],
    kills: [tr('Ennemis écrasés'), J.kills || 0], kpm: [tr('Ennemis par minute'), ((J.kills || 0) / (sec / 60)).toFixed(1)],
    max: [tr('Le plus d’ennemis à la fois'), J.maxEnnemis || 0], salles: [tr('Salles'), J.salle || 0], vvert: [tr('Vitesse verticale'), (Math.max(0, st.bas - st.haut) / M.T / sec).toFixed(1) + ' m/s']
  };
  let plan = {
    fantome: [['vmoy', 'vmax', 'chg', 'capas'], ['dist', 'sauts', 'murs', 'air', 'immo', 'drap', 'reb', 'orbes']],
    niveau: [['chutes', 'vmoy', 'dist', 'chg'], ['vmax', 'sauts', 'murs', 'capas', 'air', 'immo', 'drap', 'reb', 'orbes']],
    defi: [['chutes', 'vmoy', 'dist', 'drap'], ['vmax', 'sauts', 'murs', 'chg', 'capas', 'air', 'immo', 'reb', 'orbes']],
    infini: [['salles', 'dist', 'vmoy', 'chg'], ['vmax', 'sauts', 'murs', 'capas', 'air', 'immo', 'reb', 'orbes']],
    survie: [['kills', 'kpm', 'max', 'sauts'], ['dist', 'vmoy', 'vmax', 'chg', 'capas', 'air', 'immo', 'reb']],
    special: [['deniv', 'vvert', 'chutes', 'vmoy'], ['dist', 'vmax', 'sauts', 'murs', 'chg', 'capas', 'air', 'immo', 'reb']]
  }[J.mode] || [['chutes', 'vmoy', 'dist', 'chg'], ['vmax', 'sauts', 'murs', 'capas', 'air', 'immo']];
  plan = plan.map(l => l.filter(k => V[k]));                            // jamais une statistique qui n'existe plus
  const pref = st.parEtat.map((v, i) => [v, i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
  return `<div class="stats grandes">${plan[0].map(k => `<div><small>${V[k][0]}</small><b>${V[k][1]}</b></div>`).join('')}</div>
    <div class="parts">${pref.map(([v, i]) => `<span style="--c:${R.COUL_PHASE[i]};flex:${v}">${tr(M.NOMS_PHASES[i])} ${Math.round(v / tot * 100)} %</span>`).join('')}</div>
    <details class="plier"><summary class="btn mini"><span class="plus">${tr('Plus de statistiques')}</span><span class="moins">${tr('Moins de statistiques')}</span></summary><div class="stats petites">${plan[1].map(k => `<div><small>${V[k][0]}</small><b>${V[k][1]}</b></div>`).join('')}</div></details>`;
}
/* ---------- Entraînement : repartir d'un drapeau ---------- */
let nivEntrainement = false, nivBot = false, botType = 'parfait';      // onglets de l'écran des niveaux
// les trois robots : facile (faisable par un humain), humain (très dur), Parfait (le plus rapide possible, joué le plus simplement)
const NOMS_BOT = { facile: 'Difficile', humain: 'Professionnel', parfait: 'Parfait' };
const NOTES_BOT = {
  facile: 'Robot Difficile : chaque touche est tenue au moins une demi-seconde et il garde beaucoup de marge. Le plus simple à recopier.',
  humain: 'Robot Professionnel : le plus vite possible en restant reproductible, chaque touche tenue au moins 0,2 s, sans astuce à l’image près.',
  parfait: 'Robot Parfait : il joue parfaitement et finit dans le meilleur temps possible. Parmi les façons d’y arriver, il prend la plus simple.' };
function boutonsBot(action, choisi) { return ['facile', 'humain', 'parfait'].map(t => `<button class="btn mini ${choisi === t ? 'choisi' : ''}" data-a="${action}" data-v="${t}">${tr(NOMS_BOT[t])}</button>`).join(''); }
function drapeauxNiveau() {
  const n = J.n, out = [];
  for (let x = 0; x < n.w; x++) for (let y = 0; y < n.h; y++) if (n.g[y * n.w + x] === M.DRAPEAU) out.push([x, y]);
  // dans l'ordre du parcours : distance depuis le départ en passant par les cases libres (montées, descentes, détours)
  if (!n.ordreDrap) {
    const dist = new Int32Array(n.w * n.h).fill(-1), f = [], x0 = Math.floor((n.dep.x + M.W / 2) / M.T), y0 = Math.floor((n.dep.y + M.H / 2) / M.T);
    dist[y0 * n.w + x0] = 0; f.push(y0 * n.w + x0);
    for (let i = 0; i < f.length; i++) { const c = f[i], x = c % n.w, y = (c / n.w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n.w || Y >= n.h) continue; const j = Y * n.w + X; if (dist[j] >= 0 || M.estDur(n.g[j])) continue; dist[j] = dist[c] + 1; f.push(j); } }
    n.ordreDrap = dist;
  }
  out.sort((a, b) => (n.ordreDrap[a[1] * n.w + a[0]] >>> 0) - (n.ordreDrap[b[1] * n.w + b[0]] >>> 0));
  return out;
}
// entraînement : deux fois plus de drapeaux. Un drapeau de plus au milieu de chaque tronçon, là où un robot
// s'est tenu debout (niveaux) ou, sans robot (défis), sur une case où l'on tient debout à mi-chemin.
function doublerDrapeaux() {
  const n = J.n, w = n.w, g = n.g;
  const debout = (tx, ty) => tx > 0 && ty > 1 && tx < w - 1 && ty < n.h - 1 && g[ty * w + tx] === M.VIDE && g[(ty - 1) * w + tx] === M.VIDE && g[(ty + 1) * w + tx] === M.MUR &&
    ![g[ty * w + tx - 1], g[ty * w + tx + 1], g[(ty - 1) * w + tx - 1], g[(ty - 1) * w + tx + 1]].some(k => k === M.PICS || k === M.FEU || k === M.EAU);
  const loinDe = (tx, ty, fl) => fl.every(([x, y]) => Math.abs(x - tx) + Math.abs(y - ty) > 4);
  const fl = drapeauxNiveau(), ajout = [];
  const src = J.mode === 'niveau' ? [HUM, PARF, FAC].map(b => b[J.L.id]).find(p => p && p.f) : null;
  if (src) {
    // on rejoue le robot sur le niveau d'origine et on note où il était à chaque image, et quand il a pris chaque drapeau
    const nn = M.charger(J.L.def), e = M.nouvelEtat(nn), ent = M.decompresser(src.f), pos = [], prises = [0];
    while (ent.length && !ent[0]) ent.shift();
    let cp = null;
    for (let i = 0; i < ent.length && !e.fini; i++) {
      M.pas(nn, e, ent[i]);
      pos.push(e.sol && e.vy >= 0 && e.mortT === 0 ? [Math.floor((e.x + M.W / 2) / M.T), Math.floor((e.y + M.H - 1) / M.T)] : null);
      if (e.cp && e.cp !== cp) { cp = e.cp; prises.push(i); }
    }
    prises.push(pos.length - 1);
    // autant de drapeaux en plus qu'il y en a déjà (au moins un) : chaque fois dans le tronçon le plus long à ce moment-là
    const seg = [];
    for (let k = 0; k + 1 < prises.length; k++) if (prises[k + 1] - prises[k] >= 80) seg.push({ a: prises[k], b: prises[k + 1], c: 0 });
    for (let r = 0; r < Math.max(1, fl.length) && seg.length; r++) seg.reduce((x, y) => (y.b - y.a) / (y.c + 1) > (x.b - x.a) / (x.c + 1) ? y : x).c++;
    for (const sg of seg) for (let j = 1; j <= sg.c; j++) {
      const m = Math.round(sg.a + (sg.b - sg.a) * j / (sg.c + 1)), lim = (sg.b - sg.a) / (sg.c + 1) / 2.2;
      for (let d = 0; d < lim; d++) {
        const c = [m + d, m - d].map(i => pos[i]).find(q => q && debout(q[0], q[1]) && loinDe(q[0], q[1], fl.concat(ajout)));
        if (c) { ajout.push(c); break; }
      }
    }
  } else {
    const dist = n.ordreDrap, cle = (x, y) => dist[y * w + x];
    let but = 0;
    for (let i = 0; i < w * n.h; i++) if (g[i] === M.BUT && dist[i] > but) but = dist[i];
    const bornes = [0].concat(fl.map(([x, y]) => cle(x, y)), [but]);
    for (let k = 0; k + 1 < bornes.length; k++) {
      const a = bornes[k], b = bornes[k + 1], m = (a + b) / 2;
      if (b - a < 40) continue;
      let best = null, bd = 1e9;
      for (let y = 1; y < n.h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const v = cle(x, y);
        if (v < 0 || Math.abs(v - m) > (b - a) / 4 || Math.abs(v - m) >= bd || !debout(x, y) || !loinDe(x, y, fl.concat(ajout))) continue;
        best = [x, y]; bd = Math.abs(v - m);
      }
      if (best) ajout.push(best);
    }
  }
  if (!ajout.length) return;
  for (const [x, y] of ajout) g[y * w + x] = M.DRAPEAU;
  n.ordreDrap = null; J.botDrap = null;
  R.etendre(n, 0);
}
// le drapeau où l'on réapparaîtrait (0 = départ)
function drapeauActif() { const e = J.e; if (!e || !e.cp) return J.drapeauDepart || 0; const k = drapeauxNiveau().findIndex(([x, y]) => x === e.cp.tx && y === e.cp.ty); return k < 0 ? (J.drapeauDepart || 0) : k + 1; }
function allerDrapeau(k) {
  const fl = drapeauxNiveau();
  const e = M.nouvelEtat(J.n);
  if (k > 0 && fl[k - 1]) { const [tx, ty] = fl[k - 1]; e.cp = { x: tx * M.T + (M.T - M.W) / 2, y: (ty + 1) * M.T - M.H, tx, ty }; e.x = e.cp.x; e.y = e.cp.y; }
  J.e = e; J.drapeauDepart = k; J.segT = 0; J.stats = null; recadrer = true;
  if (J.mode === 'niveau' && J.entrainement) { lancerFantomeEntr(k); calerSurFantome(); }
}
// entraînement : le fantôme du robot (son Parfait) repart du même drapeau que toi, où qu'il ait été à ce moment-là
function lancerFantomeEntr(k) {
  const p = botDe(S.fantEntr)[J.L.id];
  if (!p || !p.f) { J.fantome = null; return; }
  const eclE = false;                                    // (plus d'éclat dans les niveaux)
  const fl = drapeauxNiveau();
  if (!J.botDrap) {                                     // une seule fois : on rejoue le Parfait et on note chaque drapeau
    const ent = M.decompresser(eclE ? p.fe : p.f); while (ent.length && !ent[0]) ent.shift();
    const n = M.charger(LISTE[J.idx].def), e = M.nouvelEtat(n), pris = new Map(), pres = new Map();
    const traj = { pts: [], chg: [], sauts: [] };          // le chemin du robot : un fil, ses transformations, ses sauts
    for (let i = 0; i < ent.length + 60 && !e.fini; i++) {
      const ph = e.phase, inp = ent[i] || 0;
      if ((inp & M.E.SAUT) && !((ent[i - 1] || 0) & M.E.SAUT)) traj.sauts.push(e.x + M.W / 2, e.y + M.H / 2);
      M.pas(n, e, inp);
      if (e.demarre && (i % 2 === 0 || e.phase !== ph)) traj.pts.push(e.x + M.W / 2, e.y + M.H / 2);
      if (e.phase !== ph) traj.chg.push({ x: e.x + M.W / 2, y: e.y + M.H / 2, phase: e.phase, poly: M.formeJoueur(e) });
      if (eclE && e.fini && !e.eclat) e.fini = false;
      if (e.cp) { const c = e.cp.tx + ',' + e.cp.ty; if (!pris.has(c)) pris.set(c, i + 1); }
      fl.forEach(([fx, fy]) => { const c = fx + ',' + fy, d = Math.hypot(e.x - fx * M.T, e.y - fy * M.T); if (!pres.has(c) || d < pres.get(c)[0]) pres.set(c, [d, i + 1]); });
    }
    J.botDrap = { ent, n, pris, pres, traj };
  }
  const B = J.botDrap, e = M.nouvelEtat(B.n);
  let i = 0;
  if (k > 0 && fl[k - 1]) {
    const [fx, fy] = fl[k - 1], c = fx + ',' + fy;
    i = B.pris.get(c) || (B.pres.get(c) || [0, 0])[1];
    for (let j = 0; j < i; j++) M.pas(B.n, e, B.ent[j] || 0);
    const x0 = fx * M.T + (M.T - M.W) / 2, y0 = (fy + 1) * M.T - M.H;
    if (Math.hypot(e.x - x0, e.y - y0) > 24) { e.x = x0; e.y = y0; e.vx = 0; e.vy = 0; }    // il n'était pas passé par là : on l'y place
    e.mortT = 0; e.fini = false;
  }
  J.fantome = { n: B.n, e, ent: B.ent, i, entr: true, eclat: eclE };
  J.attenteG = true;                                     // il ne repart qu'à notre prochaine touche
}
// on repart d'un drapeau : plateformes, scies, lasers… sont exactement là où le robot les a trouvés à ce drapeau,
// et on repart exactement comme lui : même transformation, même position, même élan (vitesse), mêmes charges
function calerSurFantome() {
  if (!J.fantome || !J.fantome.entr) return;
  const a = J.e, c = M.cloner(J.fantome.e);
  c.morts = a.morts; c.cp = a.cp || c.cp; c.cpN = a.cpN; c.demarre = a.demarre; c.mortT = 0; c.invT = 0; c.fini = false; c.ev = 0;
  c.inpPrev = J.inpAv || 0;                                      // les touches déjà tenues ne comptent pas comme de nouveaux appuis
  J.e = c; J.segT = c.temps; J.ePrec = null; recadrer = true;
}
/* ---------- Cristaux ◆ gagnés à chaque nouveau drapeau atteint (pas besoin de finir le niveau) ----------
   1 par drapeau ; en entraînement, 1 tous les 2 drapeaux. Chaque drapeau ne paie qu'une fois par essai. */
// l'éclateur écrasé lâche quatre éclats au ras de lui, vers les côtés et vers le bas (jamais vers celui qui l'écrase, au-dessus)
function eclatement(m) {
  const cx = m.x + m.r, cy = m.y + m.r;
  for (const [vx, vy] of [[-1.9, 0], [1.9, 0], [-1.35, 1.35], [1.35, 1.35]]) J.balles.push([cx + Math.sign(vx) * (m.r + 3), cy + (vy ? 2 : 0), vx, vy, 110, 0]);
}
// Survivant : chaque ennemi écrasé rapporte un cristal rose ◆ (5 pour un boss), gardé même si on perd ensuite
function cristalEnnemi(m) {
  if (!J || J.mode !== 'survie' || J.video || J.defiS) return;
  const n = m.type === 'boss' ? 5 : 1;
  gagnerBonus(n); J.cristauxS = (J.cristauxS || 0) + n;
  J.cristalT = 90; J.cristalN = J.cristauxS; J.cristalDer = n;
  if (!(J.drSauve > 0)) { J.drSauve = 1; setTimeout(() => { if (J) J.drSauve = 0; sauver(); }, 4000); }
}
function cristalDrapeau() {
  const e = J.e;
  if (!(e.ev & M.EV.DRAPEAU) || !e.cp || J.mode === 'tuto' || J.duel || J.video) return;
  J.drPayes = J.drPayes || {};
  const c = e.cp.tx + ',' + e.cp.ty;
  if (J.drPayes[c]) return;
  J.drPayes[c] = 1;
  if (J.entrainement) { J.demiCristal = (J.demiCristal || 0) + 1; if (J.demiCristal < 2) return; J.demiCristal = 0; }
  gagnerBonus(1); J.cristalT = 90; J.cristalN = (J.cristalN || 0) + 1; J.cristalDer = 1;
  if (!(J.drSauve > 0)) { J.drSauve = 1; setTimeout(() => { if (J) J.drSauve = 0; sauver(); }, 4000); }
}
/* ---------- Temps à chaque drapeau, comparés au record ---------- */
function noterDrapeau() {
  const e = J.e;
  if (!(e.ev & M.EV.DRAPEAU) || J.entrainement || (J.mode !== 'niveau' && J.mode !== 'course')) return;
  const k = drapeauxNiveau().findIndex(([x, y]) => x === e.cp.tx && y === e.cp.ty);
  if (k < 0) return;
  J.splits = J.splits || [];
  if (J.splits[k] != null) return;
  J.splits[k] = e.temps;
  const rec = S.il[J.L.id] && S.il[J.L.id].splits;
  if (rec && rec[k] != null) {
    const d = e.temps - rec[k];
    message = '⚑ ' + (k + 1) + '   ' + R.chrono(e.temps) + '   ' + R.ecart(d); messageT = 110; J.couleurMsg = d <= 0 ? '#7dff9a' : '#ff8a8a';
  } else { message = '⚑ ' + (k + 1) + '   ' + R.chrono(e.temps); messageT = 90; J.couleurMsg = '#ffffff'; }
}
function splitsHTML(id) {
  const fl = J.splits; if (!fl || !fl.length) return '';
  const rec = S.il[id] && S.il[id].splitsPrec, best = (S.il[id] && S.il[id].segs) || [];
  const pts = fl.concat([J.e.temps]);
  let h = '<details class="plier"><summary class="btn mini">⚑ ' + tr('Temps à chaque drapeau') + '</summary><div class="segs">', prec = 0;
  pts.forEach((t, k) => {
    if (t == null) return;
    const seg = t - prec, or = best[k] != null && seg <= best[k];
    const d = rec && rec[k] != null ? t - rec[k] : null;
    h += `<div class="${or ? 'or' : ''}"><small>${k < fl.length ? '⚑ ' + (k + 1) : '🏁'}</small><b>${R.chrono(seg)}</b>${d != null ? `<i class="${d <= 0 ? 'vert' : 'rouge'}">${R.ecart(d)}</i>` : ''}</div>`;
    prec = t;
  });
  return h + '</div></details>';
}
function majSegments(id, record) {
  const r = S.il[id]; if (!r || !J.splits) return;
  const pts = J.splits.concat([J.e.temps]);
  r.segs = r.segs || [];
  let prec = 0;
  pts.forEach((t, k) => { if (t == null) return; const seg = t - prec; if (r.segs[k] == null || seg < r.segs[k]) r.segs[k] = seg; prec = t; });
  r.splitsPrec = r.splits || null;
  if (record) r.splits = J.splits.slice();
}
/* ---------- Succès : 20 familles × 5 rangs (Bronze → Diamant), chaque rang rapporte des éclats ◆ ---------- */
const RANGS = [{ nom: 'Bronze', c: '#d08a4a', g: 1 }, { nom: 'Argent', c: '#c9d3df', g: 3 }, { nom: 'Or', c: '#ffd34d', g: 8 }, { nom: 'Platine', c: '#7de8ff', g: 20 }, { nom: 'Diamant', c: '#ff8ae0', g: 50 }];
if (!S.cumul) S.cumul = { sauts: 0, chg: 0, capas: 0, dist: 0, kills: 0, entr: 0, rejeux: 0 };
const nbIl = (f) => LISTE.filter(l => S.il[l.id] && f(S.il[l.id])).length;
const SUCCES = [
  { id: 'niveaux', nom: 'Explorateur', but: 'Niveaux finis', p: [1, 10, 24, 36, 48], v: () => nbIl(r => r.t != null) },
  { id: 'zones', nom: 'Conquérant', but: 'Zones entièrement finies', p: [1, 2, 4, 6, 8], v: () => NIV.ZONES.filter(z => z.niveaux.every(v => S.il[v.id] && S.il[v.id].t != null)).length },
  { id: 'or', nom: 'Doré', but: 'Médailles d’or (ou mieux)', p: [1, 5, 15, 30, 48], v: () => nbIl(r => (r.mMax || 0) >= 3) },
  { id: 'parfaits', nom: 'Robot humain', but: 'Temps Parfaits égalés', p: [1, 3, 10, 24, 48], v: () => nbIl(r => (r.mMax || 0) >= MP) },
  { id: 'eclats', nom: 'Chasseur de robots', but: 'Robots Professionnels battus', p: [1, 10, 24, 36, 48], v: () => LISTE.filter(l => { const r = S.il[l.id]; return r && r.t != null && HUM[l.id] && r.t <= HUM[l.id].t; }).length },
  { id: 'propre', nom: 'Sans une égratignure', but: 'Niveaux finis sans tomber', p: [1, 5, 15, 30, 48], v: () => nbIl(r => r.sansChute) },
  { id: 'survie', nom: 'Survivant', but: 'Ennemis écrasés en une partie (record)', p: [10, 25, 50, 100, 200], v: () => (S.survie && (S.survie.killsMax || S.survie.kills)) || 0 },
  { id: 'massacre', nom: 'Écraseur', but: 'Ennemis écrasés en tout', p: [50, 250, 1000, 5000, 20000], v: () => S.cumul.kills },
  { id: 'infini', nom: 'Sans fin', but: 'Salles franchies en Expédition (record)', p: [10, 20, 40, 70, 100], v: () => Math.max((S.expedition && S.expedition.salles) || 0, (S.infini[2] && S.infini[2].salles) || 0) },
  { id: 'semaine', nom: 'Régulier', but: 'Défis de la semaine finis', p: [1, 4, 12, 26, 52], v: () => Object.keys(S.defis).filter(k => String(k).startsWith('S')).length },
  { id: 'mois', nom: 'Fidèle', but: 'Défis du mois finis', p: [1, 3, 6, 12, 24], v: () => Object.keys(S.defis).filter(k => String(k).startsWith('M')).length },
  { id: 'temps', nom: 'Passionné', but: 'Heures de jeu', p: [1, 5, 20, 50, 100], v: () => Math.floor((S.tempsJeu || 0) / 216000) },
  { id: 'chutes', nom: 'Persévérant', but: 'Chutes', p: [100, 1000, 5000, 20000, 50000], v: () => S.morts },
  { id: 'sauts', nom: 'Bondissant', but: 'Sauts', p: [1000, 10000, 50000, 200000, 1000000], v: () => S.cumul.sauts },
  { id: 'formes', nom: 'Métamorphe', but: 'Changements de transformation', p: [500, 5000, 25000, 100000, 500000], v: () => S.cumul.chg },
  { id: 'capas', nom: 'Virtuose', but: 'Compétences utilisées', p: [50, 500, 5000, 25000, 100000], v: () => S.cumul.capas },
  { id: 'km', nom: 'Marathonien', but: 'Kilomètres parcourus', p: [1, 10, 50, 200, 1000], v: () => Math.floor(S.cumul.dist / M.T / 1000) },
  { id: 'look', nom: 'Coquet', but: 'Apparences possédées', p: [1, 10, 25, 50, 84], v: () => Object.keys(S.app.achats).length },
  { id: 'entr', nom: 'Travailleur', but: 'Parties d’entraînement finies', p: [1, 10, 50, 200, 500], v: () => S.cumul.entr },
  { id: 'rejeux', nom: 'Élève', but: 'Rejeux regardés', p: [1, 10, 50, 100, 300], v: () => S.cumul.rejeux }
];
function rangDe(x) { const v = x.v(); let r = 0; while (r < x.p.length && v >= x.p[r]) r++; return r; }
function nbFaits() { return LISTE.filter(l => S.il[l.id] && S.il[l.id].t != null).length; }
function nbRangs() { return SUCCES.reduce((t, x) => t + (S.succes[x.id] || 0), 0); }
function verifierSucces() {
  if (!S.succes || typeof Object.values(S.succes)[0] === 'number' && Object.values(S.succes)[0] > 10) S.succes = {};   // anciens succès : remplacés par les rangs
  const neufs = [];
  for (const x of SUCCES) {
    const r = rangDe(x), avant = S.succes[x.id] || 0;
    for (let k = avant; k < r; k++) { gagnerBonus(RANGS[k].g); neufs.push([x, k]); if (STEAM) STEAM.succes(x.id + '_' + (k + 1)); }   // aussi en succès Steam
    if (r > avant) S.succes[x.id] = r;
  }
  if (neufs.length) sauver();
  return neufs.map(([x, k]) => `<div class="succes-neuf">🏆 ${tr(x.nom)} · <span style="color:${RANGS[k].c}">${tr(RANGS[k].nom)}</span> <span class="rose">+${RANGS[k].g} ◆</span></div>`).join('');
}
let scPage = 0;
function succesEcran() {
  verifierSucces();
  const enCours = SUCCES.filter(x => (S.succes[x.id] || 0) < 5), finis = [];
  for (const x of SUCCES) for (let k = 0; k < (S.succes[x.id] || 0); k++) finis.push([x, k]);
  const carteS = (x) => {
    const r = S.succes[x.id] || 0, v = x.v(), vise = x.p[Math.min(4, r)], avant = r ? x.p[r - 1] : 0;
    const pc = r >= 5 ? 100 : Math.max(0, Math.min(100, (v - avant) / (vise - avant) * 100));
    return `<div class="sc-carte"><div class="sc-tete"><b>${tr(x.nom)}</b><span class="rangs">${RANGS.map((R2, k) => `<i style="background:${k < r ? R2.c : 'rgba(255,255,255,.12)'}"></i>`).join('')}</span></div>
      <div class="sc-but">${tr(x.but)} : <b>${v.toLocaleString()}</b> / ${vise.toLocaleString()}</div>
      <div class="barre"><div style="width:${pc}%;background:${RANGS[Math.min(4, r)].c}"></div></div>
      <div class="sc-but">${r < 5 ? tr('Prochain rang : {0}', tr(RANGS[r].nom)) + ' · +' + RANGS[r].g + ' ◆' : tr('Tous les rangs obtenus !')}</div></div>`;
  };
  // 4 onglets de quelques grandes cartes : tout tient à l'écran sans rien réduire
  const GROUPES = [['🗺 ' + tr('Progression'), ['niveaux', 'zones', 'or', 'parfaits', 'eclats', 'propre']], ['⚔ ' + tr('Modes'), ['survie', 'massacre', 'infini', 'semaine', 'mois']],
    ['⏱ ' + tr('Endurance'), ['temps', 'chutes', 'sauts', 'formes', 'capas', 'km']], ['✨ ' + tr('Divers'), ['look', 'entr', 'rejeux']]];
  scPage = Math.max(0, Math.min(GROUPES.length - 1, scPage));
  const liste = GROUPES[scPage][1].map(id => SUCCES.find(x => x.id === id)).filter(Boolean);
  montrer(`<h2>🏆 ${tr('Succès')} <span class="rose">${nbRangs()} / ${SUCCES.length * 5}</span></h2>
    <div class="onglets">${GROUPES.map((g2, i) => `<button class="btn mini ${i === scPage ? 'choisi' : ''}" data-a="sc-page" data-i="${i}" ${i === scPage ? 'autofocus' : ''}>${g2[0]}</button>`).join('')}</div>
    <div class="sc-liste">${liste.map(carteS).join('')}</div>
    <div class="menu ligne"><button class="btn" data-a="accueil">${tr('Retour')}</button></div>`, 'large');
}
/* ---------- Pas de simulation ---------- */
function pas() {
  if (!J || !(ecran === 'jeu' || (ecran === 'pause' && J.coop))) return;      // ensemble, la pause n'arrête pas la partie
  if (J.monstres) for (const m of J.monstres) { m.px = m.x; m.py = m.y; }      // positions d'avant : le dessin glisse entre les deux
  let inp;
  if (J.mode === 'fantome') { inp = J.rejeu[J.ri++] || 0; if (J.ri > J.rejeu.length + 90) { finFantome(); return; } }
  else if (J.video) { inp = J.video.ent[J.video.ri++] || 0; if (J.video.ri > J.video.ent.length + 240) { finVideo(); return; } }
  else inp = ecran === 'pause' ? 0 : lireEntrees();
  J.inp = inp;
  const avant = J.e.demarre, x0 = J.e.x, y0 = J.e.y;
  if (J.mode !== 'fantome') {
    if ((S.reglages.invincible || (J.bouclier && J.salle < J.bouclier)) && J.e.mortT === 0) J.e.invT = Math.max(J.e.invT, 2);
    if (S.reglages.chargesInf || (J.chargesJusque && J.salle < J.chargesJusque)) J.e.charges = M.K.charges;
    if (J.sautJusque && J.salle < J.sautJusque) J.e.bonus = Math.max(J.e.bonus, 1.2);
  }
  const fige = J.mode === 'niveau' && J.entrainement && J.attenteG && J.fantome && J.e.demarre && J.e.mortT === 0 && !(inp & ~(J.inpAv || 0));
  if (fige) { J.inpAv = inp; J.e.ev = 0; return; }
  M.pas(J.n, J.e, inp);
  if (J.coop) avantPasEnLigne();
  if (J.entrainement && (J.e.ev & M.EV.INVINCIBLE)) J.e.invT = 0;   // entraînement : aucune invincibilité en réapparaissant
  compterStats(J.e, x0, y0);
  if (J.mode !== 'fantome') { noterDrapeau(); cristalDrapeau(); }
  if (J.mode === 'survie') { if (J.coop && EnLigne.role === 'invite') majSurvieInvite(); else majSurvie(); }
  if (J.coop) apresPasEnLigne();
  if (J.mode === 'expedition' && (J.e.ev & M.EV.MORT)) J.sansChute = 0;
  if (J.mode === 'expedition' && (J.e.ev & M.EV.MORT) && --J.vies <= 0) J.finT = 50;
  if (J.mode === 'expedition' && J.finT > 0) { J.e.mortT = Math.max(J.e.mortT, 2); if (--J.finT === 0) { finExpedition(); return; } }
  if (J.mode === 'expedition' && J.salle >= J.prochainChoix && J.finT === 0) { choixBonus(); return; }
  if (J.mode === 'expedition' && !J.coop && J.finT === 0) {
    if (J.prochaineMaud == null) J.prochaineMaud = 10;
    if (J.maudFin && J.monde.i >= J.maudFin) { J.monde.maud = 0; J.maudFin = 0; }      // fin du passage maudit : les salles suivantes redeviennent normales
    if (J.salle >= J.prochaineMaud && !J.maudFin) { choixMaudit(); return; }
  }
  if (J.mode === 'defi' && J.type && J.type.score === 'm' && J.x0 != null) J.maxM = Math.max(J.maxM || 0, Math.round((J.e.x - J.x0) / M.T));
  if (J.mode === 'survie' && J.limite && J.e.temps >= J.limite && J.finT === 0) { finSurvie(); return; }
  const unevie = J.mode === 'infini' || J.mode === 'survie' || (J.mode === 'defi' && J.uneVie && !J.entrainement);
  if (unevie) {
    if (J.e.ev & M.EV.MORT) J.finT = 50;                      // une seule vie : la course s'arrête
    if (J.finT > 0) { J.e.mortT = Math.max(J.e.mortT, 2); if (--J.finT === 0) { if (J.mode === 'infini') finInfini(); else if (J.mode === 'survie') finSurvie(); else finDefi(); return; } }
  }
  if (J.monde) avancerMonde();
  if (J.mode === 'expedition' && J.e.ev & M.EV.MORT && J.vies > 0) { message = '❤ ' + tr('Plus que {0} vie(s)', J.vies); messageT = 90; }
  if (J.mode === 'defi' && J.limite && !J.entrainement && J.e.temps >= J.limite) { finDefi(); return; }
  if (J.e.demarre && J.mode !== 'fantome' && J.mode !== 'infini' && J.mode !== 'expedition') J.entrees.push(inp);
  if (J.e.demarre && J.mode !== 'fantome' && !J.e.fini && !rattrapage) S.tempsJeu = (S.tempsJeu || 0) + 1;
  if (J.attenteG && (inp & ~(J.inpAv || 0))) J.attenteG = false;   // entraînement : une nouvelle touche relance le robot
  J.inpAv = inp;
  if (J.fantome && J.e.demarre && !J.attenteG) { const f = J.fantome; M.pas(f.n, f.e, f.ent[f.i++] || 0); if (f.eclat && f.e.fini && !f.e.eclat) f.e.fini = false; }
  if (!avant && J.e.demarre) recadrer = false;
  const ev = J.e.ev;
  if (J.mode === 'niveau' && J.entrainement && (ev & (M.EV.DRAPEAU | M.EV.INVINCIBLE))) {   // arrivé à un drapeau (ou reparti de lui) : le robot repart de là aussi
    const k = J.e.cp ? drapeauxNiveau().findIndex(([x, y]) => x === J.e.cp.tx && y === J.e.cp.ty) + 1 : 0;
    if (S.boucleEntr && (ev & M.EV.DRAPEAU) && k > (J.drapeauDepart || 0)) {
      message = tr('Boucle : retour au drapeau {0}', J.drapeauDepart || 0); messageT = 70; J.couleurMsg = '#7ae8ff';
      allerDrapeau(J.drapeauDepart || 0); return;
    }
    lancerFantomeEntr(Math.max(0, k));
    if (ev & M.EV.INVINCIBLE) calerSurFantome();               // réapparition : le monde repart du même instant que le robot
    else J.attenteG = false;              // simple passage d'un drapeau en courant : il part avec nous
  }
  if (ev & M.EV.CAPA) J.capas = (J.capas || 0) + 1;
  if (J.mode === 'niveau' && !(J.e.temps % 12)) aidePieges();
  if (J.mode === 'niveau' && !(J.e.temps % 30)) SON.intensite(J.n.w ? Math.max(0, (J.e.x / M.T / J.n.w - 0.7) / 0.3) : 0);
  if (ev) { R.evenements(J.e, J.n); SON.evenements(ev, J.e.phase); if (ev & M.EV.ECHEC) echec = 20; if ((ev & M.EV.MORT) && !J.video) { S.morts++; noterChute(); vibrer(0.6, 160); } if (ev & M.EV.BOUM) vibrer(0.8, 120); if (ev & (M.EV.REBOND | M.EV.BOND)) vibrer(0.25, 60); }
  if (echec > 0) echec--;
  if (messageT > 0) messageT--;
  // mort avant le premier drapeau : on repart vraiment de zéro, chrono compris
  if (J.e.mortT === 1 && !unevie) {
    if (!J.e.cp && J.mode === 'niveau' && !J.entrainement) { lancerNiveau(J.idx); message = 'Retour au départ : chrono remis à zéro'; messageT = 80; return; }
    if (!J.e.cp && J.mode === 'defi' && !J.entrainement) { lancerDefiLong(J.periode, 'Retour au départ : chrono remis à zéro'); return; }
    if (J.entrainement) J.segT = J.e.temps + 20;
  }
  if (J.e.fini) {
    terminer();
  }
}

function t0Entr() { return J.e.temps - (J.segT || 0); }
function terminer() {
  if (J.duel && J.mode !== 'course') { finDuel(); return; }
  if (J.mode === 'fantome') { finFantome(); return; }
  if (J.mode === 'defi' && J.entrainement) {                 // entraînement sur un défi : rien n'est compté
    ecran = 'fin'; SON.attenuer(true);
    S.cumul.entr++;
    const neufs = verifierSucces();
    montrer(`<div class="fin"><div class="nomniv">🎯 ${tr('Entraînement')} · ${tr(J.type.nom)}</div><div class="temps">🏁 ${tr('Arrivée !')}</div>
      <div class="lignes"><div class="gris">${tr('Depuis le drapeau {0} · rien n’est compté en entraînement', J.drapeauDepart || 0)}</div>${neufs}</div>${statsHTML()}
      <div class="menu ligne"><button class="btn" data-a="recommencer" autofocus>${tr('Recommencer')}</button><button class="btn" data-a="defi-${J.periode}">${tr('Jouer pour de vrai')}</button><button class="btn" data-a="accueil">${tr('Menu')}</button></div></div>`, 'fin');
    return;
  }
  if (J.mode === 'defi') { finDefi(); return; }
  if (J.mode === 'special') { finSpecial(); return; }
  if (J.mode === 'tuto') { finTuto(); return; }
  const id = J.L.id, t = J.e.temps;
  if (J.mode === 'niveau' && J.entrainement && S.boucleEntr) {     // boucle : le dernier passage recommence aussi
    message = tr('Boucle : retour au drapeau {0}', J.drapeauDepart || 0); messageT = 70; J.couleurMsg = '#7ae8ff';
    allerDrapeau(J.drapeauDepart || 0); return;
  }
  if (J.mode === 'niveau' && J.entrainement) {
    ecran = 'fin'; SON.attenuer(true);
    S.cumul.entr++;
    const neufs = verifierSucces();
    montrer(`<div class="fin"><div class="nomniv">🎯 ${tr('Entraînement')} · ${id} ${tr(J.L.def.nom)}</div><div class="temps">🏁 ${tr('Arrivée !')}</div>
      <div class="lignes"><div class="gris">${tr('Depuis le drapeau {0} · rien n’est compté en entraînement', J.drapeauDepart || 0)}</div>${neufs}</div>${statsHTML()}
      <div class="menu ligne"><button class="btn" data-a="recommencer" autofocus>${tr('Recommencer')}</button><button class="btn" data-a="jouer" data-i="${J.idx}">${tr('Jouer pour de vrai')}</button><button class="btn" data-a="niveaux">${tr('Niveaux')}</button></div></div>`, 'fin');
    return;
  }
  if (J.mode === 'niveau' && assiste()) {                     // assistance : on montre le temps, sans rien enregistrer
    ecran = 'fin'; SON.attenuer(true);
    montrer(`<div class="fin"><div class="nomniv">♿ ${tr('Assistance')} · ${id} ${tr(J.L.def.nom)}</div><div class="temps">${R.chrono(t)}</div>
      <div class="lignes"><div class="gris">${tr('Avec une assistance ou une vitesse réduite, tes temps ne comptent pas pour les records, les médailles ni les succès.')}</div></div>${statsHTML()}
      <div class="menu ligne"><button class="btn" data-a="rejouer" autofocus>${tr('Recommencer')}</button>${J.idx + 1 < LISTE.length ? `<button class="btn" data-a="jouer" data-i="${J.idx + 1}">${tr('Suivant')}</button>` : ''}<button class="btn" data-a="niveaux">${tr('Niveaux')}</button></div></div>`, 'fin');
    return;
  }
  if (J.mode === 'niveau') {
    const ancien = S.il[id] || {};
    const record = ancien.t == null || t < ancien.t;
    const avant = ancien.t;
    if (record) S.il[id] = Object.assign(ancien, { t, f: M.compresser(J.entrees), morts: J.e.morts });
    const avantE = eclatsGagnes();
    S.il[id].mMax = Math.max(S.il[id].mMax || 0, medaille(id, t));
    S.il[id].fois = (S.il[id].fois || 0) + 1;
    J.gainE = eclatsGagnes() - avantE;
    majSegments(id, record);
    if (J.e.morts === 0) S.il[id].sansChute = true;
    S.il[id].obj = (S.il[id].obj || 0) | objectifsFaits(id, t);
    majSerie();
    if (STEAM && LB_PRET) STEAM.classementEnvoyer('niveau-' + id, t, M.compresser(J.entrees));
    noterPartie();
    J.succesNeufs = verifierSucces();
    sauver();
    ecran = 'fin';
    SON.attenuer(true);
    finNiveau(t, avant, record);
  } else {
    J.course.splits.push(t);
    J.course.total += t;
    const suivant = J.idx + 1;
    if (suivant > (J.course.d1 != null ? J.course.d1 : LISTE.length - 1)) { finCourse(); return; }
    const c = charger(suivant, { demarre: true });
    J.coursEnt = (J.coursEnt || []).concat(J.entrees);
    Object.assign(J, c, { idx: suivant, coursEnt: J.coursEnt });
    SON.jouerMusique(musiqueNiveau(suivant));
  }
}

/* ---------- Médailles ---------- */
const MEDAILLES = [null, { nom: 'Bronze', c: '#d08a4a', k: 2.2 }, { nom: 'Argent', c: '#c9d3df', k: 1.5 }, { nom: 'Or', c: '#ffd34d', k: 1.2 }, { nom: 'Platine', c: '#9ff0e8', k: 1.1 }, { nom: 'Diamant', c: '#7ab8ff', k: 1.05 }, { nom: 'Parfait', c: '#ff6ad5', k: 1 }];
const MP = MEDAILLES.length - 1;              // indice du Parfait
function seuil(id, m) { const p = PARF[id]; return p && p.t ? Math.floor(p.t * MEDAILLES[m].k) : null; }
function medaille(id, t) {
  if (t == null || !PARF[id]) return 0;
  for (let m = MP; m >= 1; m--) if (t <= seuil(id, m)) return m;
  return 0;
}
function badge(m) { return m ? `<span class="med" style="--c:${MEDAILLES[m].c}">${tr(MEDAILLES[m].nom)}</span>` : ''; }

/* ---------- Son : un seul bouton coupe tout, et le rallumer rend les mêmes volumes ---------- */
function appliquerSon() {
  const c = !!S.reglages.coupe;
  SON.volumes(c ? 0 : S.reglages.sons, c ? 0 : S.reglages.musique);
  const b = document.getElementById('btnSon');
  if (b) { b.textContent = c ? '🔇' : '🔊'; b.classList.toggle('coupe', c); b.title = tr(c ? 'Remettre le son' : 'Couper le son'); }
}
function couperSon() { S.reglages.coupe = !S.reglages.coupe; appliquerSon(); sauver(); SON.demarrer(); }
/* ---------- Boucle ---------- */
let derniere = 0, acc = 0;
// le jeu tourne 21 % plus lentement que le temps réel (les chronos comptent le temps du jeu)
const VITESSE_JEU = 0.79;
function boucle(t) {
  requestAnimationFrame(boucle);
  derImage = performance.now();
  const dt = avancer(t);
  surveillerFluidite(t);
  dessiner(dt);
}
/* Si l'ordinateur n'arrive pas à suivre, on dessine avec un peu moins de points (l'image reste à la même taille). Si ça
   n'aide pas (le ralentissement vient d'ailleurs), on remet la netteté d'avant et on n'insiste plus. */
let derImage = 0;                                       // quand l'écran a été dessiné pour la dernière fois
const FL = { deb: 0, n: 0, lent: 0, avant: 0, fini: false };
function surveillerFluidite(t) {
  if (FL.fini || !J || ecran !== 'jeu' || document.hidden) { FL.deb = 0; return; }
  if (!FL.deb || t - FL.deb > 4000) { FL.deb = t; FL.n = 0; return; }
  FL.n++;
  if (t - FL.deb < 2000) return;
  const ips = FL.n * 1000 / (t - FL.deb); FL.deb = 0;
  if (FL.avant) {                                                    // on vient de baisser : est-ce que ça a servi ?
    if (ips < FL.avant * 1.08) { R.qualite(R.qualite() / 0.8); FL.fini = true; FL.avant = 0; return; }
    FL.avant = 0;
  }
  FL.lent = ips < 50 ? FL.lent + 1 : 0;
  if (FL.lent >= 2) { FL.lent = 0; if (R.qualite() > 0.45) { FL.avant = ips; R.qualite(R.qualite() * 0.8); } else FL.fini = true; }
}
function avancer(t) {
  const dt = Math.max(0, Math.min(0.1, (t - (derniere || t)) / 1000));
  derniere = t;
  acc += dt * VITESSE_JEU * (+S.reglages.vitesse || 1) * vitEffet() * (J && J.entrainement && J.mode !== 'fantome' && !(J.e && J.e.mortT > 0) ? (+S.vitEntr || 1) : 1) * (J && J.ralenti && J.salle < J.ralenti ? 0.8 : 1) * (J && J.mode === 'fantome' ? (J.pauseRejeu ? 0 : J.vitesse || 1) : 1);
  barreRejeu();
  let k = 0;
  while (acc >= 1 / 60 && k < 6) { if (J) J.ePrec = M.cloner(J.e); pas(); acc -= 1 / 60; k++; }
  if (k === 6) acc = 0;
  return dt;
}
function dessiner(dt) {
  if (!J) { fondMenu(dt); return; }
  menuNiv = null;                                       // au retour au menu, un nouveau niveau en fond
  // au ralenti, on dessine entre deux images du moteur : le mouvement reste fluide (pas de saccade ni de tremblement)
  let e = J.e;
  if (J.ePrec && J.e.mortT === 0 && J.ePrec.mortT === 0) {                 // toujours interpolé : fluide malgré le ralenti
    const a = Math.max(0, Math.min(1, acc * 60)), p = J.ePrec;
    e = M.cloner(J.e);
    if (Math.abs(p.x - e.x) < 40 && Math.abs(p.y - e.y) < 40) { e.x = p.x + (J.e.x - p.x) * a; e.y = p.y + (J.e.y - p.y) * a; }
    if (J.e.temps - p.temps === 1) e.tR = p.temps + a;                                      // plateformes, scies, ennemis : à mi-chemin aussi
    if (p.broy >= 0 && J.e.broy >= 0 && Math.abs(J.e.broyX - p.broyX) < 40) e.broyX = p.broyX + (J.e.broyX - p.broyX) * a;
  }
  const eVrai = J.e, id = J.L.id, il = S.il[id], p = PARF[id];
  const recadrerIci = recadrer;
  if (recadrer && J.e.demarre) recadrer = false;          // recadrage d'un seul coup : jamais une caméra figée sans amorti
  const hud = { meteo: J.L && J.L.def && J.L.def.meteo, brouillard: effet('brouillard') || effet('brouillardFort'), brouillardFort: effet('brouillardFort'), nuit: effet('nuit') ? J.e.temps : -1, zoomNiv: (J.L && J.L.def && J.L.def.zoom) || 1, nomSaut: nomSautHUD(), tactile: tactileVoulu(), titre: J.L.id + '  ' + tr(J.L.def.nom), nomsPhases: M.NOMS_PHASES.map(n => tr(n)), touches: nomsEtatsHUD(), nomsCapas: J.n && J.n.capacites ? M.NOMS_PHASES.map((_, p) => NIV.CAPA[p] ? tr(NIV.CAPA[p][0]) : '') : null, echec, recadrer: recadrerIci, tremble: S.reglages.tremble, lignes: [], droite: [],
    mots: { charges: tr('CHARGES'), recharge: tr('reviennent au sol'), rechargeCristal: tr('reviennent : cristal, ressort') } };
  if (J.mode === 'defi') {
    const ty = J.type, b = S.defis[J.cle] && S.defis[J.cle].type === ty.id ? S.defis[J.cle] : null;
    hud.titre = J.periode && J.periode !== 'jour' ? tr(ty.nom) : tr('Défi du jour · {0}', tr(ty.nom));
    if (J.vert) { const fait = Math.max(0, Math.round((J.vert.type === 'bas' ? e.y - J.y0 : J.y0 - e.y) / M.T)); hud.sousChrono = Math.min(J.vert.m, fait) + ' m / ' + J.vert.m + ' m'; hud.titre += ' · ' + tr(J.vert.nom); }
    if (J.limite) { hud.chrono = Math.max(0, J.limite - e.temps); if (hud.chrono < 600) hud.couleurChrono = '#ff9a7a'; }
    else hud.chrono = e.temps;
    if (ty.score === 'salles') hud.sousChrono = tr('Salle {0}', J.salle + 1);
    if (ty.score === 'pieces') hud.sousChrono = tr('Pièces {0} / {1}', e.pieces.length, J.pieces);
    if (ty.score === 'm') hud.sousChrono = tr('{0} m', J.maxM || 0);
    if (b) { hud.lignes.push({ t: tr(J.periode === 'jour' ? 'Meilleur du jour  {0}' : 'Ton meilleur  {0}', texteScore(ty, b)), c: '#ff9ae6' }); if (ty.score === 'temps' && e.temps > b.t) hud.couleurChrono = '#ffb0b0'; }
    hud.lignes.push({ t: tr(ty.but), c: '#bbb' });
    if (J.finT > 0) { hud.message = tr('Fin : {0}', tr('Salles : {0}', J.salle)); hud.messageC = '#ff9ae6'; }
    if (J.entrainement) {
      hud.texteCentre = '🎯 ' + tr('Entraînement'); hud.sousChrono = null; hud.couleurChrono = null;
      hud.titre = tr(ty.nom);
      hud.lignes = [{ t: tr('Pause : choisir un drapeau · Page préc. / suiv. : drapeau précédent / suivant'), c: '#ffd84a' }];
    }
  } else if (J.mode === 'expedition') {
    hud.chrono = e.temps; hud.titre = '🎲 ' + tr('Expédition');
    hud.texteCentre = tr('Salle {0}', J.salle + (J.base || 0) + 1);
    hud.sousChrono = '❤'.repeat(Math.max(0, J.vies)) + (S.expedition ? '   ·   ' + tr('record : {0} salles', S.expedition.salles) : '');
    const actifs = [[J.chargesJusque, '⚡'], [J.sautJusque, '🦘'], [J.ralenti, '🐢'], [J.bouclier, '🛡']].filter(b => b[0] && J.salle < b[0]).map(b => b[1] + ' ' + (b[0] - J.salle));
    if (actifs.length) hud.lignes.push({ t: actifs.join('   '), c: '#9ff' });
    // fragments gagnés pendant cette expédition ; « +N » bien visible juste après une salle franchie
    const fr = (J.fragVu || 0) + (J.fragBonus || 0);
    if (J.fragT > 0) J.fragT--;
    hud.lignes.push(J.fragT > 0 ? { t: tr('Fragments gagnés : {0}', fr) + '   +' + J.fragPlus, c: '#ff9ae6' } : { t: tr('Fragments gagnés : {0}', fr), c: '#e0b8ff' });
    hud.lignes.push({ t: tr('Prochain bonus : salle {0}', J.prochainChoix), c: '#aaa' });
    { const ici = J.salle + (J.base || 0), md = (J.mauds || []).find(([a, b]) => ici < b);          // passage maudit : annoncé avant, compté pendant
      if (md && ici >= md[0]) hud.lignes.push({ t: tr('☠ Passage maudit : fragments ×2, encore {0} salles', md[1] - ici), c: '#c98cff' });
      else if (md) hud.lignes.push({ t: tr('☠ Passage maudit dans {0} salles', md[0] - ici), c: '#c98cff' });
      hud.maudit = !!(md && ici >= md[0]); }
    if (J.finT > 0) { hud.message = tr('Salles franchies : {0}', J.salle); hud.messageC = '#ff9ae6'; }
  } else if (J.mode === 'infini') {
    const rec = S.infini[J.imode];
    hud.chrono = e.temps;
    hud.titre = tr('Infini');
    hud.sousChrono = tr('Salle {0}', J.salle + 1) + (rec ? '   ·   ' + tr('record : {0} salles', rec.salles) : '');
    hud.sousCouleur = rec && J.salle > rec.salles ? '#7dff9a' : '#ddd';
    hud.lignes.push({ t: tr('Difficulté {0} %', Math.round(J.monde.difficulte(J.salle) / 1.2 * 100)), c: '#aaa' });
    hud.lignes.push({ t: tr('Une seule vie'), c: '#ff8a8a' });
    if (J.finT > 0) { hud.message = tr('Salles franchies : {0}', J.salle); hud.messageC = '#ff9ae6'; }
  } else if (J.mode === 'niveau' && J.entrainement) {
    hud.texteCentre = '🎯 ' + tr('Entraînement');                     // pas de chrono en entraînement
    if (J.attenteG && J.fantome && J.e.demarre) hud.attente = tr('Appuie sur une touche : le robot repart avec toi');
    hud.lignes.push({ t: tr('Pause : choisir un drapeau · Page préc. / suiv. : drapeau précédent / suivant'), c: '#ffd84a' });
  } else if (J.mode === 'special') {
    hud.chrono = e.temps;
    hud.titre = tr(J.sp.nom);
    const fait = Math.max(0, Math.round((J.sp.sens === 'bas' ? e.y - J.y0 : J.y0 - e.y) / M.T));
    hud.sousChrono = Math.min(J.sp.m, fait) + ' m / ' + J.sp.m + ' m';
    if (S.speciaux[J.sp.id]) hud.lignes.push({ t: tr('Ton meilleur  {0}', R.chrono(S.speciaux[J.sp.id].t)), c: '#ff9ae6' });
  } else if (J.mode === 'survie') {
    hud.chrono = J.limite ? Math.max(0, J.limite - e.temps) : e.temps;
    if (J.limite && hud.chrono < 900) hud.couleurChrono = '#ff9a7a';
    hud.texteCentre = J.kills + ' ✖';                              // le score : les ennemis écrasés
    hud.titre = J.defiS ? tr(varianteDefi(J.periode, J.cle).nom) : (J.jour ? tr('Arène du jour') : tr('Survivant')) + ' · ' + tr(J.arene.nom);
    { const rec = J.groupe ? (S.duo[J.groupe] || {}).survie : S.survie; hud.sousChrono = rec ? tr('record : {0}', rec.kills + ' ✖') : tr('Ennemis écrasés'); }
    hud.prochain = J.prochain && { x: J.prochain.x, y: J.prochain.y, r: ENNEMIS[J.prochain.type].r, t: J.spawnT };
    if (e.temps < 900) hud.lignes.push({ t: tr('Touche leur tête avec le bas de ton corps !'), c: '#ffd84a' });   // le conseil, seulement au début
    const al = ecran === 'jeu' ? Math.max(0, Math.min(1, acc * 60)) : 1;                // ennemis et projectiles dessinés à mi-chemin entre deux images du moteur
    hud.monstres = J.monstres.map(m => m.px == null || Math.abs(m.px - m.x) > 40 || Math.abs(m.py - m.y) > 40 ? m : Object.assign({}, m, { x: m.px + (m.x - m.px) * al, y: m.py + (m.y - m.py) * al }));
    hud.balles = J.balles.map(b => [b[0] - b[2] * (1 - al), b[1] - b[3] * (1 - al), b[2], b[3], b[4], b[5]]); hud.rBalle = R_BALLE; hud.bonusS = J.bonusS; hud.areneEv = J.areneEv;
    const A = J.actifs || {}, act = [];
    hud.actifs = A;                                                  // effets visibles sur le personnage
    if (A.bouclier) act.push(tr('Bouclier'));
    if (A.lent > 0) act.push(tr('Ennemis ralentis') + ' ' + Math.ceil(A.lent / 60) + ' s');
    if (A.charges > 0) act.push(tr('Charges infinies') + ' ' + Math.ceil(A.charges / 60) + ' s');
    if (A.sauts > 0) act.push(tr('Sauts plus hauts') + ' ' + Math.ceil(A.sauts / 60) + ' s');
    if (act.length) hud.lignes.push({ t: act.join('   '), c: '#7ae8ff' });
    const prB = J.prochainBoss || J.pasBoss || 25;
    hud.lignes.push({ t: tr('Prochain boss : {0} ennemis écrasés', prB), c: '#ff9a9a' });
    if (J.finT > 0) { hud.message = tr('Ennemis écrasés : {0}', J.kills); hud.messageC = '#ff9ae6'; }
  } else if (J.mode === 'course') {
    hud.chrono = J.course.total + e.temps;
    const d0 = J.course.d0 || 0, d1 = J.course.d1 != null ? J.course.d1 : LISTE.length - 1;
    hud.titre = nomCourse(J.cat) + '  ·  ' + hud.titre;
    const pb = S.course[J.cat];
    if (pb && pb.splits) {
      let cumul = 0; for (let i = 0; i < J.idx - d0; i++) cumul += pb.splits[i];
      const ec = J.course.total - cumul;
      if (J.idx > d0) { hud.sousChrono = tr('{0} sur ton record', R.ecart(ec)); hud.sousCouleur = ec <= 0 ? '#7dff9a' : '#ff7a7a'; }
    }
    for (let i = Math.max(d0, J.idx - 2); i <= Math.min(d1, J.idx + 3); i++) {
      const fait = i < J.idx;
      const tps = fait ? J.course.splits[i - d0] : (i === J.idx ? e.temps : null);
      hud.droite.push({ t: LISTE[i].id + '  ' + (tps != null ? R.chrono(tps) : '—'), c: i === J.idx ? '#fff' : (fait ? '#9a9' : '#666'), gras: i === J.idx });
    }
    hud.lignes.push({ t: tr('Niveau {0} / {1}', J.idx - d0 + 1, d1 - d0 + 1) });
  } else if (J.mode === 'fantome') {
    hud.chrono = e.temps;
    if (!window.VITRINE) {
      hud.lignes.push({ t: tr('▶ Rejeu : {0}', tr(J.quoi)), c: '#ff6ad5' });
      hud.attente = tr('Échap pour quitter');
      hud.entrees = J.inp || 0;
    }
  } else {
    hud.chrono = e.temps;
    if (J.L.def.effet) hud.lignes.push({ t: EFFETS[J.L.def.effet][0] + ' ' + tr(EFFETS[J.L.def.effet][1]), c: '#9ff' });
    if (il && il.t != null) hud.lignes.push({ t: tr('Record  {0}', R.chrono(il.t)) });
    if (p && p.t) hud.lignes.push({ t: tr('Parfait  {0}', R.chrono(p.t)), c: MEDAILLES[MP].c });
    if (p && p.t) {
      const m = medaille(id, il && il.t);
      const vise = Math.min(MP, m + 1);
      if (m < MP) hud.lignes.push({ t: tr(MEDAILLES[vise].nom) + '  ' + R.chrono(seuil(id, vise)), c: MEDAILLES[vise].c });
      else hud.lignes.push({ t: tr('Parfait atteint !'), c: '#7dff9a' });
      if (il && il.t != null && e.temps > il.t) hud.couleurChrono = '#ffb0b0';
    }
    if (J.fantome) hud.lignes.push({ t: tr('Fantôme : {0}', BOTS[S.reglages.fantome] ? tr(NOMS_BOT[S.reglages.fantome]) : tr('record')), c: '#888' });
  }
  if (J.cristalT > 0) { J.cristalT--; hud.lignes.push({ t: '+' + (J.cristalDer || 1) + ' ◆   ' + tr('Cristaux gagnés : {0}', J.cristalN), c: '#ff9ae6' }); }
  if (!e.demarre) hud.attente = J.entrainement ? tr('Bouge pour commencer : le robot part avec toi') : tr('Bouge pour lancer le chrono');
  if (S.reglages.entrees) { hud.entrees = J.inp || 0; hud.coulEtats = J.n.emplacements.map(p => R.COUL_PHASE[p]); }
  // entraînement : les touches que le robot appuie en ce moment (pour voir exactement ce qu'il fait)
  if (J.entrainement && S.touchesBot && J.fantome && J.fantome.ent) {
    hud.entreesBot = J.attenteG ? 0 : (J.fantome.ent[Math.max(0, J.fantome.i - 1)] || 0); hud.coulEtats = J.n.emplacements.map(p => R.COUL_PHASE[p]);
    hud.nomRobot = tr('Robot'); hud.nomToi = tr('Toi');
  }
  // panneau proche
  const cxp = (e.x + M.W / 2) / M.T, cyp = (e.y + M.H / 2) / M.T;
  for (const pn of J.n.panneaux) if (Math.abs(pn.x + 0.5 - cxp) < 3 && Math.abs(pn.y + 0.5 - cyp) < 2.5) { { const m = /^\[([1-4])\] (.*)$/.exec(pn.texte); const pe = m ? J.n.emplacements[+m[1] - 1] : -1; hud.panneau = m ? touchePhase(+m[1] - 1) + ' · ' + tr(m[2]) + (NIV.CAPA[pe] && J.n.capacites ? '   ↻ ' + tr(NIV.CAPA[pe][0]) + ' : ' + tr(NIV.CAPA[pe][1]) : '') : tr(pn.texte); } break; }
  if (assiste() && J.mode !== 'fantome') hud.lignes.push({ t: '♿ ' + tr('Assistance'), c: '#7dd3ff' });
  if (repPossible()) hud.reperes = S.reperes.filter(r => r.id === J.L.id).map(r => ({ x: r.x, y: r.y, c: typeRep(r.type)[3], s: { dur: '!', facile: '–', modif: '?', bug: '×' }[r.type] }));
  if (messageT > 0) { hud.message = tr(message); hud.messageC = J.couleurMsg || '#ff9ae6'; if (messageT === 1) J.couleurMsg = null; }
  if (J.fantome && J.fantome.entr) hud.fantomeFort = true;
  if (window.Icones) {                                        // texte dessiné dans le jeu : pas d'emoji
    const se = Icones.sansEmoji;
    for (const k of ['titre', 'message', 'sousChrono', 'texteCentre', 'attente']) if (typeof hud[k] === 'string') hud[k] = se(hud[k]);
    for (const l of hud.lignes || []) l.t = se(l.t);
    for (const l of hud.droite || []) if (l && typeof l.t === 'string') l.t = se(l.t);
  }
  if (J.video) hud.lignes.unshift({ t: '⏺ ' + J.video.nom, c: '#ff9ae6' });
  if (J.coop) {                                               // messages rapides : une bulle au-dessus de celui qui parle
    hud.bulles = [];
    const al = Math.max(0, Math.min(1, acc * 60));
    hud.autres = partenairesVivants().map(p => ({ e: Object.assign({}, p, { x: p.ax + (p.x - p.ax) * al, y: p.ay + (p.y - p.ay) * al }), c: COULS_J[p.num], nom: nomDe(p.num) }));
    if (J.bulleMoi) { const b = J.bulleMoi; if (--b.t <= 0) J.bulleMoi = null; else hud.bulles.push({ x: e.x + M.W / 2, y: e.y, t: tr(BULLES[b.i]), c: '#ffffff', a: Math.min(1, b.t / 30) }); }
    for (const m of Object.keys(J.bullesJ)) {
      const b = J.bullesJ[m]; if (--b.t <= 0) { delete J.bullesJ[m]; continue; }
      const a = hud.autres.find(x => x.e.num === +m), q = a ? a.e : e;
      hud.bulles.push({ x: q.x + M.W / 2, y: q.y - 12, t: nomDe(+m) + ' : ' + tr(BULLES[b.i]), c: COULS_J[m], a: Math.min(1, b.t / 30) });
    }
    if (!J.bulleAide) { J.bulleAide = 1; message = tr('Touches 1 à 6 : messages rapides aux autres joueurs'); messageT = 200; J.couleurMsg = '#ffd84a'; }
  }
  if (J.duel) for (const m of Object.keys(J.duel.temps)) hud.lignes.push({ t: tr('{0} est arrivé en {1} !', nomDe(+m), R.chrono(J.duel.temps[m])), c: COULS_J[m] });
  if (J.entrainement && J.mode === 'niveau' && J.botDrap && J.botDrap.traj && J.fantome) hud.trajet = J.botDrap.traj;   // entraînement : le chemin du robot au lieu du robot
  R.dessiner(e, hud.trajet ? null : J.fantome ? J.fantome.e : null, hud, dt);
  if (window.VITRINE_DESSUS) window.VITRINE_DESSUS();
}

/* ---------- Fond animé des menus ---------- */
let menuNiv = null, menuE = null, menuT = 0;
// fond du menu : un lent travelling sur un niveau tranquille, sans personnage, sans secousse ni éclair
// derrière le menu : le robot joue le Parfait d'un niveau au hasard, au ralenti (×0,1)
function fondMenu(dt) {
  menuT += dt;
  if (!menuNiv) {
    const ids = LISTE.map((l, i) => i).filter(i => PARF[LISTE[i].id] && PARF[LISTE[i].id].f);
    if (!ids.length) return;
    const L = LISTE[ids[Math.floor(Math.random() * ids.length)]], n = M.charger(L.def);
    const ent = M.decompresser(PARF[L.id].f); while (ent.length && !ent[0]) ent.shift();
    menuE = M.nouvelEtat(n);
    menuNiv = { L, n, ent, i: 0, acc: 0, prec: M.cloner(menuE) };
    R.preparer(n, L.zone.theme); R.recadrerMenu();
  }
  const mn = menuNiv;
  mn.acc += Math.min(dt, 0.1) * 60 * 0.1;
  while (mn.acc >= 1) {
    mn.acc -= 1; mn.prec = M.cloner(menuE);
    M.pas(mn.n, menuE, mn.ent[mn.i++] || 0); R.evenements(menuE, mn.n);
    if (menuE.fini || mn.i > mn.ent.length + 90) { menuNiv = null; return; }
  }
  let e = menuE;                                        // position adoucie entre deux images du moteur
  if (mn.prec && Math.abs(mn.prec.x - menuE.x) < 40 && Math.abs(mn.prec.y - menuE.y) < 40) { e = M.cloner(menuE); e.x = mn.prec.x + (menuE.x - mn.prec.x) * mn.acc; e.y = mn.prec.y + (menuE.y - mn.prec.y) * mn.acc; e.vx = mn.prec.vx + (menuE.vx - mn.prec.vx) * mn.acc; e.vy = mn.prec.vy + (menuE.vy - mn.prec.vy) * mn.acc; if (menuE.temps - mn.prec.temps === 1) e.tR = mn.prec.temps + mn.acc; }
  R.dessiner(e, null, null, dt);
}

/* ---------- Interface (menus en HTML) ---------- */
const ui = document.getElementById('ui');
function montrer(html, classe) {
  ui.className = 'visible ' + (classe || '');
  ui.innerHTML = '<div class="cadre">' + html + '</div>';
  // le symbole des éclats ◆ est toujours le même : rose
  const tw = document.createTreeWalker(ui, NodeFilter.SHOW_TEXT), lst = [];
  while (tw.nextNode()) if (tw.currentNode.nodeValue.includes('◆') && !(tw.currentNode.parentNode.classList && (tw.currentNode.parentNode.classList.contains('eclat-s') || tw.currentNode.parentNode.classList.contains('ecl')))) lst.push(tw.currentNode);
  for (const t of lst) { const f = document.createDocumentFragment(); t.nodeValue.split('◆').forEach((m, i) => { if (i) { const sp = document.createElement('span'); sp.className = 'eclat-s'; sp.textContent = '◆'; f.appendChild(sp); } if (m) f.appendChild(document.createTextNode(m)); }); t.parentNode.replaceChild(f, t); }
  if (window.Icones) Icones.iconiser(ui);                     // symboles dessinés par le jeu à la place des emojis
  if (typeof boitePropo === 'function' && (propRecue || propEnvoyee || refusMsg)) insererPropo();
  ajuster();
  const b = ui.querySelector('[autofocus]') || ui.querySelector('.btn:not([disabled])');
  if (b) b.focus();
}
// l'écran tient toujours dans la fenêtre (aucune barre de défilement) : on le réduit si besoin
function ajuster() {
  const c = ui.querySelector('.cadre');
  if (!c) return;
  c.style.transform = ''; c.style.marginBottom = '';
  const dispoH = ui.clientHeight - 32, dispoW = ui.clientWidth - 24;
  const h = c.scrollHeight, w = c.scrollWidth;
  const k = Math.min(1, dispoH / h, dispoW / w);
  if (k < 1) { c.style.transform = `scale(${k})`; c.style.marginBottom = (-(1 - k) * h) + 'px'; }
}
addEventListener('resize', ajuster);
// « Plus de statistiques » : l'écran se resserre (le reste du bilan se cache) pour que tout tienne sans défiler
ui.addEventListener('toggle', ev => { const d = ev.target; if (!d.classList || !d.classList.contains('plier')) return; const c = ui.querySelector('.cadre'); if (c) c.classList.toggle('voir-stats', d.open); ajuster(); }, true);
function cacherUI() { ui.className = ''; ui.innerHTML = ''; SON.attenuer(false); }

function zoneDebloquee(zi) {
  if (zi === 0) return true;
  return NIV.ZONES[zi - 1].niveaux.every(nv => S.il[nv.id] && S.il[nv.id].t != null);
}
function tousFaits() { return LISTE.every(l => S.il[l.id] && S.il[l.id].t != null); }
function sommeMeilleurs() {
  let s = 0; for (const l of LISTE) { const r = S.il[l.id]; if (!r || r.t == null) return null; s += r.t; }
  return s;
}
function sommeParfaits() { let s = 0; for (const l of LISTE) { if (!PARF[l.id]) return null; s += PARF[l.id].t; } return s; }

function accueil() {
  noterReprise();
  if (EnLigne.ensemble()) { accueilDuo(); return; }                       // à deux : seulement des parties à deux
  J = null; ecran = 'menu'; SON.jouerMusique(0); enligneOuvert = false; ecranDuo = false;
  const faits = LISTE.filter(l => S.il[l.id] && S.il[l.id].t != null).length;
  const parfaits = LISTE.filter(l => medaille(l.id, S.il[l.id] && S.il[l.id].t) === MP).length;
  const nbSucces = nbRangs();
  const carte = (a, titre, sous, attr) => `<button class="btn carte" data-a="${a}" ${attr || ''}><b>${titre}</b>${sous ? `<small>${sous}</small>` : ''}</button>`;
  montrer(`
  <div class="titre"><h1>SHIFTRUN</h1>${serieActuelle() ? `<p class="serie">🔥 ${tr('Série : {0} jours de suite', serieActuelle())}</p>` : ''}</div>
  <div class="grille">
    ${S.tutoVu ? '' : carte('tuto', '🎓 ' + tr('Didacticiel'), tr('5 minutes pour apprendre à jouer, une idée à la fois'), 'autofocus')}
    ${carte('niveaux', '▶ ' + tr('Niveaux'), tr('Niveaux finis : {0} / {1}', faits, LISTE.length), 'autofocus')}
    ${carte('expedition', '🎲 ' + tr('Expédition'), (S.expedition ? tr('record : {0} salles', S.expedition.salles) + ' · ' : '') + '🧩 ' + expe().frag + ' ' + tr('fragments'))}
    ${carte('survie', '⚔ ' + tr('Survivant'), S.survieReprise ? tr('partie en cours : tu reprends où tu en étais') : S.survie ? tr('record : {0}', S.survie.kills + ' ✖') : '')}
    ${carte('arene-jour', '☀ ' + tr('Arène du jour'), tr(regleJour(cleJour()).regle.nom) + (S.areneJour && S.areneJour.cle === cleJour() ? ' · ' + tr('ton meilleur : {0}', S.areneJour.kills + ' ✖') : ''))}
    ${carte('enligne', '🌐 ' + tr('En ligne'), tr('de 2 à 4 joueurs'))}
    ${carte('defi-semaine', '📅 ' + tr('Défi de la semaine'), tr(varianteDefi('semaine').nom) + (meilleurDefi('semaine') ? ' · ' + tr('ton meilleur : {0}', meilleurDefi('semaine')) : ''))}
    ${carte('defi-mois', '🗓 ' + tr('Défi du mois'), tr(varianteDefi('mois').nom) + (meilleurDefi('mois') ? ' · ' + tr('ton meilleur : {0}', meilleurDefi('mois')) : ''))}
  </div>
  <div class="grille petite">
    ${carte('succes', '🏆 ' + tr('Succès'), tr('{0} / {1} rangs', nbSucces, SUCCES.length * 5))}
    ${carte('boutique', '🛍 ' + tr('Boutique'), '<span class="rose">' + eclatsDispo() + ' ◆</span>')}
    ${carte('videos', '⏺ ' + tr('Vidéos'), S.videos.length ? tr('{0} rangées', S.videos.length) : '')}
    ${carte('aide', '❓ ' + tr('Comment jouer'), '')}
    ${carte('reglages', '⚙ ' + tr('Réglages'), '')}
  </div>
`, 'accueil');
}

function menuDefis() {
  J = null; ecran = 'menu';
  const carte = (a, titre, sous, attr) => `<button class="btn carte" data-a="${a}" ${attr || ''}><b>${titre}</b><small>${sous}</small></button>`;
  montrer(`<h2>📅 ${tr('Défis')}</h2><div class="grille">
    ${carte('defi-semaine', '📅 ' + tr('Défi de la semaine') + ' · ' + tr(varianteDefi('semaine').nom) + ' · ' + texteTwists('semaine'), meilleurDefi('semaine') ? tr('ton meilleur : {0}', meilleurDefi('semaine')) : tr(varianteDefi('semaine').but))}
    ${carte('defi-mois', '🗓 ' + tr('Défi du mois') + ' · ' + tr(varianteDefi('mois').nom) + ' · ' + texteTwists('mois'), meilleurDefi('mois') ? tr('ton meilleur : {0}', meilleurDefi('mois')) : tr(varianteDefi('mois').but))}
  </div><div class="menu ligne"><button class="btn" data-a="accueil" autofocus>${tr('Retour')}</button></div>`, 'large');
}
let boutiqueCat = 'contour';
function boutique() {
  J = null; ecran = 'menu';
  const total = Object.values(CATS).reduce((t, c) => t + c.liste.length, 0);
  const eus = Object.keys(CATS).reduce((t, k) => t + CATS[k].liste.filter(x => possede(k, x[0])).length, 0);
  const C = CATS[boutiqueCat];
  let h = `<h2>🛍 ${tr('Boutique')} <span class="rose">${eclatsDispo()} ◆</span></h2>
  <p class="note">${tr('Une apparence par catégorie, toutes portées en même temps. Possédées : {0} / {1}. Les éclats ◆ se gagnent dans tous les modes.', eus, total)}</p>
  <div class="onglets">${Object.keys(CATS).map(k => `<button class="btn mini ${k === boutiqueCat ? 'choisi' : ''}" data-a="cat" data-c="${k}">${CATS[k].icone} ${tr(CATS[k].nom)}</button>`).join('')}</div>
  <div class="skins">`;
  C.liste.forEach(([id, nom], k) => {
    const a = possede(boutiqueCat, id), porte = S.app.equipe[boutiqueCat] === id, prix = PRIX[k];
    h += `<button class="btn skin ${porte ? 'porte' : ''}" data-a="app" data-c="${boutiqueCat}" data-s="${id}" ${!a && eclatsDispo() < prix ? 'disabled' : ''}>
      <canvas class="apercu ${boutiqueCat === 'trainee' || boutiqueCat === 'aura' ? 'large' : ''}" width="${boutiqueCat === 'trainee' || boutiqueCat === 'aura' ? 168 : 84}" height="84" data-c="${boutiqueCat}" data-s="${id}"></canvas>
      <b>${tr(nom)}</b><small>${porte ? tr(k === 0 ? 'porté' : 'porté · cliquer pour enlever') : a ? tr('à toi') : prix + ' ◆'}</small></button>`;
  });
  h += `</div><div class="menu ligne"><button class="btn" data-a="accueil" autofocus>${tr('Retour')}</button></div>`;
  montrer(h, 'large');
  // aperçus animés : le personnage avec cet objet (et le reste de ce qui est porté) ; il court pour montrer les traînées
  const cvs = [...ui.querySelectorAll('canvas.apercu')];
  let der = performance.now();
  const anime = (t) => {
    if (!cvs.length || !cvs[0].isConnected) return;
    const dt = Math.min(0.05, Math.max(0, (t - der) / 1000)); der = t;
    for (const cv of cvs) { const eq = Object.assign({}, S.app.equipe); eq[cv.dataset.c] = cv.dataset.s; R.apercuAnime(cv, eq, dt, cv.dataset.c === 'trainee' || cv.dataset.c === 'aura'); }
    requestAnimationFrame(anime);
  };
  requestAnimationFrame(anime);
}
function choisirApp(cat, id) {
  const k = CATS[cat].liste.findIndex(x => x[0] === id); if (k < 0) return;
  if (!possede(cat, id)) {
    if (eclatsDispo() < PRIX[k]) return;
    S.app.depense += PRIX[k]; S.app.achats[cat + ':' + id] = 1;
  }
  S.app.equipe[cat] = S.app.equipe[cat] === id ? CATS[cat].liste[0][0] : id;      // re-cliquer : on l'enlève
  appliquerApparence(); sauver(); boutique();
}
/* ---------- Repères : le joueur marque les passages à rééquilibrer, puis copie toute la liste ---------- */
const TYPES_REP = [['dur', '🔥', 'Trop difficile', '#ff6a4a'], ['facile', '🙂', 'Trop facile', '#7dff9a'], ['modif', '🔨', 'À modifier', '#ffd84a'], ['bug', '⚠', 'Bug ou injuste', '#c98cff']];
const typeRep = (t) => TYPES_REP.find(x => x[0] === t) || TYPES_REP[0];
if (!Array.isArray(S.reperes)) S.reperes = [];
if (!S.lieux) S.lieux = {};                              // où l'on tombe : par niveau, nombre de chutes par carré de 4 cases
let repOuvert = null, repPage = 0, repEffacer = false, repDit = '', derMort = null;
const repPossible = () => !!(J && !J.coop && !J.video && J.L && parId[J.L.id] != null && ['niveau', 'course', 'fantome'].includes(J.mode) && !window.VITRINE);
const caseDe = (e) => ({ x: Math.floor((e.x + M.W / 2) / M.T), y: Math.floor((e.y + M.H / 2) / M.T) });
function noterChute() {
  if (J.mode !== 'niveau' && J.mode !== 'course') return;
  const c = caseDe(J.e), id = J.L.id;
  derMort = { id, x: c.x, y: c.y, t: performance.now() };
  if (J.entrainement) return;                            // en entraînement on répète exprès : ça fausserait le compte
  const l = S.lieux[id] || (S.lieux[id] = {}), k = (c.x >> 2) * 4 + ',' + (c.y >> 2) * 4;
  l[k] = (l[k] || 0) + 1;
}
// r : un repère déjà posé, ou rien pour en poser un ici
function fenetreRepere(r) {
  if (!r) {
    if (!repPossible() || (ecran !== 'jeu' && ecran !== 'pause')) return;
    const ici = caseDe(J.e), tombe = derMort && derMort.id === J.L.id && J.mode !== 'fantome' && performance.now() - derMort.t < 6000;
    r = { id: J.L.id, x: ici.x, y: ici.y, type: null, note: '', neuf: true, ici, chute: tombe ? { x: derMort.x, y: derMort.y } : null };
    if (tombe) { r.x = derMort.x; r.y = derMort.y; }
  }
  repOuvert = r;
  if (J) { ecran = 'pause'; tenues.clear(); SON.attenuer(true); majBarre(); }
  dessinerFenetreRep();
}
function dessinerFenetreRep() {
  const r = repOuvert, L = LISTE[parId[r.id]], surChute = r.chute && r.x === r.chute.x && r.y === r.chute.y;
  montrer(`<div class="fin"><div class="nomniv">📍 ${tr('Repère')} · ${r.id} ${tr(L.def.nom)}</div>
    ${r.chute ? `<div class="onglets"><button class="btn mini ${surChute ? 'choisi' : ''}" data-a="rep-lieu" data-c="chute">${tr('Là où je suis tombé')}</button><button class="btn mini ${surChute ? '' : 'choisi'}" data-a="rep-lieu" data-c="ici">${tr('Là où je suis')}</button></div>` : ''}
    <input id="rep-note" class="rep-note" maxlength="160" value="${echapper(r.note)}" placeholder="${tr('Ce qu’il faut changer (facultatif)')}" autocomplete="off">
    <div class="rep-types">${TYPES_REP.map(([t, ic, nom], k) => `<button class="btn ${r.type === t ? 'choisi' : ''}" data-a="rep-type" data-c="${t}" ${(r.type ? r.type === t : !k) ? 'autofocus' : ''}>${ic} ${tr(nom)}</button>`).join('')}</div>
    <div class="menu ligne">${r.neuf ? '' : `<button class="btn" data-a="rep-suppr">✕ ${tr('Supprimer')}</button>`}<button class="btn" data-a="rep-fermer">${tr('Retour')}</button></div></div>`, 'fin');
}
function majBarre() { if (J && J.mode === 'fantome') barreRejeu(); }
function fermerRepere() {
  repOuvert = null;
  if (J) { ecran = 'jeu'; cacherUI(); majBarre(); } else menuReperes();
}
function actionRepere(a, c, i) {
  const r = repOuvert, champ = ui.querySelector('#rep-note');
  if (r && champ) r.note = champ.value.trim();
  if (a === 'rep-poser') fenetreRepere();
  else if (a === 'rep-lieu') { const q = c === 'chute' ? r.chute : r.ici; r.x = q.x; r.y = q.y; dessinerFenetreRep(); }
  else if (a === 'rep-type') {
    if (r.neuf) S.reperes.push({ id: r.id, x: r.x, y: r.y, type: c, note: r.note, v: VERSION, forme: J && J.e ? J.e.phase : 0 });
    else { r.type = c; }
    sauver(); if (r.neuf && J) { message = 'Repère posé'; messageT = 70; J.couleurMsg = typeRep(c)[3]; }
    fermerRepere();
  }
  else if (a === 'rep-suppr') { S.reperes = S.reperes.filter(x => x !== r); sauver(); fermerRepere(); }
  else if (a === 'rep-fermer') { if (r && !r.neuf) sauver(); fermerRepere(); }
  else if (a === 'reperes') { repPage = 0; repDit = ''; repEffacer = false; menuReperes(); }
  else if (a === 'rep-page') { repPage = i; repEffacer = false; menuReperes(); }
  else if (a === 'rep-modif') { J = null; ecran = 'menu'; fenetreRepere(S.reperes[i]); }
  else if (a === 'rep-aller') allerRepere(S.reperes[i]);
  else if (a === 'rep-vider') { if (repEffacer) { S.reperes = []; S.lieux = {}; sauver(); repDit = ''; } repEffacer = !repEffacer; menuReperes(); }
  else if (a === 'rep-copier') copierReperes();
}
// rejouer le passage : le niveau en entraînement, au dernier drapeau avant le repère
function allerRepere(r) {
  action('entrainer', { dataset: { i: parId[r.id] } });
  const P = J.botDrap && J.botDrap.traj ? J.botDrap.traj.pts : [];      // le chemin du robot donne l'ordre du parcours
  const rang = (x, y) => { let m = -1, md = Infinity; for (let i = 0; i < P.length; i += 2) { const q = Math.hypot(P[i] - (x + 0.5) * M.T, P[i + 1] - (y + 0.5) * M.T); if (q < md) { md = q; m = i; } } return m; };
  const but = rang(r.x, r.y) - 20;
  let k = 0, mieux = -1; drapeauxNiveau().forEach(([x, y], q) => { const v = rang(x, y); if (v <= but && v > mieux) { mieux = v; k = q + 1; } });
  if (k) allerDrapeau(k);
}
const REP_PAR_PAGE = 5;
function menuReperes() {
  J = null; ecran = 'menu';
  const l = S.reperes, nb = Math.max(1, Math.ceil(l.length / REP_PAR_PAGE)); repPage = Math.max(0, Math.min(nb - 1, repPage));
  const ordre = l.map((r, i) => i).sort((a, b) => parId[l[a].id] - parId[l[b].id] || l[a].x - l[b].x);
  const lignes = ordre.slice(repPage * REP_PAR_PAGE, (repPage + 1) * REP_PAR_PAGE).map(i => {
    const r = l[i], t = typeRep(r.type);
    return `<div class="ami"><span><b style="color:${t[3]}">${t[1]} ${tr(t[2])}</b> · ${r.id} ${tr(LISTE[parId[r.id]].def.nom)}${r.note ? `<small>${echapper(r.note)}</small>` : ''}</span>
      <button class="btn mini" data-a="rep-aller" data-i="${i}">${tr('Rejouer')}</button><button class="btn mini" data-a="rep-modif" data-i="${i}">${tr('Modifier')}</button></div>`;
  }).join('');
  const chutes = Object.keys(S.lieux).length > 0;
  montrer(`<h2>📍 ${tr('Mes repères')}</h2>
    ${l.length ? `<div class="amis">${lignes}</div>` : `<p class="note">${tr('Dans un niveau, appuie sur T (ou Pause) pour marquer un passage trop difficile ou à modifier.')}</p>`}
    ${nb > 1 ? `<div class="onglets">${Array.from({ length: nb }, (_, k) => `<button class="btn mini ${k === repPage ? 'choisi' : ''}" data-a="rep-page" data-i="${k}">${k + 1}</button>`).join('')}</div>` : ''}
    ${repDit ? `<p class="note jaune">${repDit}</p>` : ''}
    <div class="menu ligne">${l.length || chutes ? `<button class="btn" data-a="rep-copier" autofocus>${tr('Tout copier')}</button><button class="btn ${repEffacer ? 'rouge-fond' : ''}" data-a="rep-vider">✕ ${tr(repEffacer ? 'Vraiment supprimer ?' : 'Tout supprimer')}</button>` : ''}
    <button class="btn" data-a="niveaux">${tr('Retour')}</button></div>`, 'large');
}
// le texte à envoyer : les repères, puis les endroits où l'on tombe le plus (3 chutes ou plus, 6 par niveau)
function texteReperes() {
  const o = ['SHIFTRUN REPERES v' + VERSION];
  for (const L of LISTE) {
    const l = S.reperes.filter(r => r.id === L.id).sort((a, b) => a.x - b.x);
    const ch = Object.entries(S.lieux[L.id] || {}).filter(c => c[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (!l.length && !ch.length) continue;
    const il = S.il[L.id];
    o.push('', `[${L.id}] ${L.def.nom} · record ${il && il.t != null ? R.chrono(il.t) : 'aucun'}`);
    for (const r of l) o.push(`- ${typeRep(r.type)[2]} · case ${r.x},${r.y} · forme ${r.forme} · v${r.v}${r.note ? ' · ' + r.note : ''}`);
    if (ch.length) o.push('  chutes : ' + ch.map(([k, n]) => `${k} x${n}`).join(' ; '));
  }
  return o.join('\n');
}
function copierReperes() {
  const txt = texteReperes();
  const fini = (ok) => {
    repDit = ok ? tr('Copié ! Colle-le dans ta conversation avec Claude.') : ''; menuReperes();
    if (ok) return;
    const z = document.createElement('textarea'); z.className = 'code'; z.readOnly = true; z.value = txt;      // copie refusée : le texte est montré, déjà sélectionné
    ui.querySelector('.cadre').insertBefore(z, ui.querySelector('.menu.ligne')); ajuster(); z.focus(); z.select();
  };
  const secours = () => { const z = document.createElement('textarea'); z.value = txt; z.style.cssText = 'position:fixed;opacity:0;user-select:text'; document.body.appendChild(z); z.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (err) { /* refusé */ } z.remove(); fini(ok); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => fini(true), secours); else secours();
}
// un clic sur un repère dans le niveau ouvre sa fenêtre
document.getElementById('jeu').addEventListener('click', ev => {
  if (ecran !== 'jeu' || !repPossible()) return;
  const [x, y] = R.versCase(ev.clientX, ev.clientY), r = S.reperes.find(q => q.id === J.L.id && Math.abs(q.x - x) <= 1 && y <= q.y && y >= q.y - 3);
  if (r) fenetreRepere(r);
});

let nivZone = -1;
function niveaux() {
  if (nivZone < 0) { nivZone = 0; NIV.ZONES.forEach((z, zi) => { if (zoneDebloquee(zi) && z.niveaux.some(v => !(S.il[v.id] && S.il[v.id].t != null)) && nivZone === 0 && zi > 0) nivZone = zi; }); }
  let h = '<h2>' + tr('Niveaux') + '</h2><div class="onglets"><button class="btn mini ' + (nivEntrainement || nivBot ? '' : 'choisi') + '" data-a="mode-normal">▶ ' + tr('Partie classique') + '</button><button class="btn mini ' + (nivEntrainement ? 'choisi' : '') + '" data-a="mode-entrainement">🎯 ' + tr('Entraînement') + '</button><button class="btn mini ' + (nivBot ? 'choisi' : '') + '" data-a="mode-bot">🤖 ' + tr('Regarder un robot') + '</button><button class="btn mini" data-a="tuto">🎓 ' + tr('Didacticiel') + '</button></div>'
    + (nivEntrainement ? '<p class="note">' + tr('Choisis un niveau, puis en pause choisis le drapeau d’où repartir. Rien n’est compté.') + '</p><div class="onglets">' + (typeDefi('semaine').score === 'kills' ? '' : '<button class="btn mini" data-a="entr-defi" data-c="semaine">🎯 📅 ' + tr('Défi de la semaine') + '</button>') + '<button class="btn mini" data-a="entr-defi" data-c="mois">🎯 🗓 ' + tr('Défi du mois') + '</button></div>' : '')
    + (nivBot ? '<div class="onglets">' + boutonsBot('bot-type', botType)  + '</div><p class="note">' + tr(NOTES_BOT[botType]) + '</p>' : '') + '<div class="onglets">' + NIV.ZONES.map((z, i) => {
    const nF = z.niveaux.filter(v => S.il[v.id] && S.il[v.id].t != null).length;
    return `<button class="btn mini ${i === nivZone ? 'choisi' : ''}" data-a="niv-zone" data-i="${i}">${zoneDebloquee(i) ? '' : '🔒 '}${i + 1}. ${tr(z.nom)} <small>${nF}/${z.niveaux.length}</small></button>`;
  }).join('') + '</div>' + '<div class="zones une">';
  NIV.ZONES.forEach((z, zi) => {
    if (zi !== nivZone) return;
    const ok = zoneDebloquee(zi), th = R.THEMES[z.theme];
    const nFaits = z.niveaux.filter(v => S.il[v.id] && S.il[v.id].t != null).length;
    h += `<div class="zone ${ok ? '' : 'ferme'} ${nFaits === z.niveaux.length ? 'complete' : ''}" style="--a:${th.accent};--f:${th.ciel[0]}"><div class="znom">${zi + 1}. ${tr(z.nom)} <em>${nFaits} / ${z.niveaux.length} ✓</em></div>`;
    if (!nivEntrainement && !nivBot) h += boutonCourse('z' + (zi + 1), tr('Speedrun de la zone {0}', zi + 1), !ok, '');
    z.niveaux.forEach(nv => {
      const r = S.il[nv.id], m = medaille(nv.id, r && r.t);
      const fait = r && r.t != null;
      h += `<div class="nivw"><button class="btn niv ${fait ? 'fait' : 'afaire'}" data-a="${nivBot ? ('voir-' + botType) : nivEntrainement ? 'entrainer' : 'jouer'}" data-i="${parId[nv.id]}" ${ok || (nivBot && botDe(botType)[nv.id]) ? '' : 'disabled'}>
        ${fait ? `<span class="etat">${tr('FINI')}</span>` : ''}<b>${nv.id}</b> ${tr(nv.nom)}<small>${r && r.t != null ? R.chrono(r.t) + ' ' + badge(m) : '—'}${nivBot ? ` <span class="parf">${tr('Parfait')} ${PARF[nv.id] ? R.chrono(PARF[nv.id].t) : '—'}</span>` : ''}${r && r.obj ? ` <span class="etoiles" title="${tr('Objectifs')}">${etoiles(r.obj)}</span>` : ''} <span class="etn">${nv.etats.map(p => tr(M.NOMS_PHASES[p])).join(' · ')}${nv.effet ? ' · ' + tr(EFFETS[nv.effet][1]) : ''}${nv.meteo ? ' · ' + tr(METEO_NOMS[nv.meteo]) : ''}</span></small></button></div>`;
    });
    if (!ok) h += '<div class="verrou">' + tr('Finis la zone précédente') + '</div>';
    h += '</div>';
  });
  h += '</div><div class="menu ligne"><button class="btn" data-a="reperes">📍 ' + tr('Mes repères') + (S.reperes.length ? ' (' + S.reperes.length + ')' : '') + '</button><button class="btn" data-a="accueil">' + tr('Retour') + '</button></div>';
  montrer(h, 'large');
}

let recZone = 0;
function records() {
  const zr = recZone;
  let h = '<h2>' + tr('Records') + '</h2><div class="onglets">' + NIV.ZONES.map((z, i) => `<button class="btn mini ${i === zr ? 'choisi' : ''}" data-a="rec-zone" data-i="${i}">${i + 1}. ${tr(z.nom)}</button>`).join('') + '</div>' +
    '<table class="rec"><tr><th>' + tr('Niveau') + '</th><th>' + tr('Record') + '</th><th>' + tr('Médaille') + '</th><th>' + tr('Parfait') + '</th><th></th></tr>';
  for (const l of LISTE.filter(v => v.zi === zr)) {
    const r = S.il[l.id], p = PARF[l.id];
    h += `<tr><td><b>${l.id}</b> ${tr(l.def.nom)}</td><td>${r && r.t != null ? R.chrono(r.t) : '—'}</td><td>${badge(medaille(l.id, r && r.t))}</td>
      <td>${p ? R.chrono(p.t) : '—'}</td><td>${p ? `<button class="btn mini" data-a="voir-parfait" data-i="${parId[l.id]}">${tr('▶ Parfait')}</button>` : ''}
      ${r && r.f ? `<button class="btn mini" data-a="voir-record" data-i="${parId[l.id]}">${tr('▶ Mien')}</button>` : ''}</td></tr>`;
  }
  const sb = sommeMeilleurs(), sp = sommeParfaits();
  h += `</table><div class="totaux"><div>${tr('Somme de tes records')} <b>${sb != null ? R.chrono(sb) : '—'}</b></div><div>${tr('Somme des Parfaits')} <b>${sp != null ? R.chrono(sp) : '—'}</b></div>
    <div>${tr('Infini')} <b>${S.infini[2] ? tr('Salles : {0}', S.infini[2].salles) : '—'}</b></div><div>${tr('Survivant')} <b>${S.survie ? R.chrono(S.survie.t) : '—'}</b></div>
</div>
    <p class="note">${tr('Le temps « Parfait » est celui d’un robot qui a cherché le parcours le plus rapide sur le vrai moteur du jeu. Bronze : ×2,2 · Argent : ×1,5 · Or : ×1,2 · Parfait : l’égaler.')}</p>
    <div class="menu ligne"><button class="btn" data-a="accueil">${tr('Retour')}</button></div>`;
  montrer(h, 'large');
}

// « Comment jouer » en sous-pages : jamais de texte trop petit, une idée par page
let aidePage = 0;
function aide() {
  const k = (a) => S.touches[a].map(nomTouche).join(' / ');
  const PAGES = [
    ['🏁 ' + tr('Le but'), `<p>${tr('Va le plus vite possible jusqu’au portail. Le chrono démarre au premier geste et se compte à l’image près. Tomber ou toucher des pics te renvoie au dernier drapeau ; avant le premier drapeau, tout recommence à zéro.')}</p>
      <p>${tr('Les éclats ◆ se gagnent dans tous les modes et achètent des apparences dans la boutique.')}</p>`],
    ['🔄 ' + tr('Transformations'), `<p>${tr('Chaque niveau te donne 3 états parmi ces 10, sur les touches {0} : les panneaux du début disent lesquels. Réappuie sur la touche de l’état où tu es pour utiliser sa compétence (elle coûte une charge). Une barrière de couleur ne laisse passer que l’état de sa couleur.', [k('solide'), k('liquide'), k('gaz')].map(x => x.split(' / ')[0]).join(' '))}</p>
      <p>${tr('Changer d’état coûte une charge (2 au maximum, ● bleus en bas). Elles reviennent en touchant le sol ou un cristal.')}</p>`],
    ['① ' + tr('États 1 à 5'), `<div class="etats">${[0, 1, 2, 3, 4].map(p => etatAide(p)).join('')}</div>`],
    ['② ' + tr('États 6 à 10'), `<div class="etats">${[5, 6, 7, 8, 9].map(p => etatAide(p)).join('')}</div>`],
    ['⚠ ' + tr('Pièges et objets'), `<p>${tr('Pièges : flèches tirées à intervalles réguliers, sols cassants, sols rebondissants, boutons qui ouvrent des portes.')}</p>
      <p>${tr('Orbe jaune : appuie sur saut en la touchant pour sauter en plein air. Tremplin vert : il te projette sur le côté.')}</p>
      <p>${tr('Interrupteur : les blocs rouges et bleus s’échangent. Flèche verte : sauts plus hauts un moment, flèche orange : sauts plus courts. Évite les ennemis hérissés.')}</p>
      <p>${tr('Cristal barré : cet état est interdit pendant quelques secondes. Il faut passer autrement.')}</p>
      <p>${tr('Plateformes mobiles : saute dessus, elles te portent. Champignon : il te renvoie au loin.')} ${tr('Lasers : ils s’allument par moments, un clignotement prévient juste avant. Scies : elles balaient le passage.')}</p>`],
    ['🔨 ' + tr('Machines'), `<p>${tr('Pilon : un bloc d’acier tremble puis tombe du plafond. Passe juste après sa chute.')}</p>
      <p>${tr('Scies en orbite : deux scies tournent autour d’un pivot.')} ${tr('Brûleur : il crache une flamme par moments ; le Torrent du Liquide l’éteint un moment.')}</p>
      <p>${tr('Geyser : quand il jaillit, il te projette tout en haut et recharge tes compétences.')} ${tr('Courant : sous l’eau, des traînées montrent le sens dans lequel il te pousse.')}</p>
      <p>${tr('Leviers : tire tous les leviers d’une zone pour ouvrir sa grille. Plaque colorée : elle te transforme sans dépenser de charge.')} ${tr('Bas : traverse les plateformes fines.')}</p>
      <p>${tr('Clé : elle ouvre la porte dorée (tu la perds si tu tombes avant un drapeau). Minuterie : la porte bleue s’ouvre quelques secondes. Plateformes violettes : elles vont et viennent en rythme. Zone inversée : on y tombe vers le haut. Broyeur : un mur de scies te poursuit, ne t’arrête pas !')}</p>`],
    ['🎮 ' + tr('Touches'), `<p>${tr('Clavier : {0} recommencer, {1} pause.', k('recommencer'), k('pause'))}</p>
      <p>${tr('Manette')} : ${['saut', 'solide', 'liquide', 'gaz', 'recommencer', 'pause'].map(a => tr(NOMS_ACTIONS[a]) + ' = ' + (NOMS_BOUTONS[S.manette[a]] || '#' + S.manette[a])).join(' · ')}</p>
      <p>${tr('Tout se règle dans les Réglages. Le jeu se joue entièrement au clavier : flèches pour choisir, Entrée pour valider, Échap pour revenir.')}</p>`]
  ];
  aidePage = Math.max(0, Math.min(PAGES.length - 1, aidePage));
  montrer(`<h2>❓ ${tr('Comment jouer')}</h2>
    <div class="onglets">${PAGES.map((p, i) => `<button class="btn mini ${i === aidePage ? 'choisi' : ''}" data-a="aide-page" data-i="${i}" ${i === aidePage ? 'autofocus' : ''}>${p[0]}</button>`).join('')}</div>
    <div class="aide">${PAGES[aidePage][1]}</div>
    <div class="menu ligne">${aidePage > 0 ? `<button class="btn" data-a="aide-page" data-i="${aidePage - 1}">← ${tr('Précédent')}</button>` : ''}${aidePage < PAGES.length - 1 ? `<button class="btn" data-a="aide-page" data-i="${aidePage + 1}">${tr('Suivant')} →</button>` : ''}<button class="btn" data-a="accueil">${tr('Retour')}</button></div>`, 'large');
}
function etatAide(p) {
  return `<div style="--c:${R.COUL_PHASE[p]}"><b>${tr(M.NOMS_PHASES[p])}</b>${tr(NIV.DESC[p]).replace(/^[^:]*: /, '')}<br><i>↻ ${tr(NIV.CAPA[p][0])} : ${tr(NIV.CAPA[p][1])}</i></div>`;
}

let attenteTouche = null;
let reglPage = 0;
function reglages() {
  const r = S.reglages;
  const PAGES = ['⚙ ' + tr('Général'), '♿ ' + tr('Accessibilité'), '⌨ ' + tr('Clavier'), '🎮 ' + tr('Manette')];
  let h = `<h2>${tr('Réglages')}</h2><div class="onglets">${PAGES.map((p, i) => `<button class="btn mini ${i === reglPage ? 'choisi' : ''}" data-a="regl-page" data-i="${i}" ${i === reglPage ? 'autofocus' : ''}>${p}</button>`).join('')}</div>`;
  if (reglPage === 0) h += `<div class="regl">
   <div class="son-bloc ${r.coupe ? 'coupe' : ''}"><div class="son-barres">
    <label>${tr('Bruitages')} <input type="range" min="0" max="1" step="0.05" value="${r.sons}" data-r="sons" ${r.coupe ? 'disabled' : ''}></label>
    <label>${tr('Musique')} <input type="range" min="0" max="1" step="0.05" value="${r.musique}" data-r="musique" ${r.coupe ? 'disabled' : ''}></label></div>
    <button class="btn mini son-btn" data-a="couper-son" title="${tr(r.coupe ? 'Remettre le son' : 'Couper le son')}" aria-label="${tr(r.coupe ? 'Remettre le son' : 'Couper le son')}">${r.coupe ? '🔇' : '🔊'}</button></div>
   <label>${tr('Langue')} <select data-r="langue">${Object.entries(window.Langue.LANGUES).map(([c, n]) => `<option value="${c}">${n}</option>`).join('')}</select></label>
   <label>${tr('Fantôme en jeu')} <select data-r="fantome"><option value="aucun">${tr('Aucun')}</option><option value="record">${tr('Mon record')}</option>${['facile', 'humain', 'parfait'].map(t => `<option value="${t}">${tr(NOMS_BOT[t])}</option>`).join('')}</select></label>
   <label>${tr('Commandes tactiles')} <select data-r="tactile"><option value="auto">${tr('Auto')}</option><option value="oui">${tr('Toujours')}</option><option value="non">${tr('Jamais')}</option></select></label>
   <label>${tr('Afficher les touches à l’écran')} <input type="checkbox" data-r="entrees" ${r.entrees ? 'checked' : ''}></label>
   <label>${tr('Plein écran')} <input type="checkbox" data-r="pleinEcran" ${document.fullscreenElement ? 'checked' : ''}></label></div>`;
  else if (reglPage === 1) h += `<div class="regl">
   <label>${tr('Mode daltonien (symboles sur les barrières)')} <input type="checkbox" data-r="daltonien" ${r.daltonien ? 'checked' : ''}></label>
   <label>${tr('Pièges très visibles (halo vif autour de tout ce qui tue)')} <input type="checkbox" data-r="contraste" ${r.contraste ? 'checked' : ''}></label>
   <label>${tr('Tremblements de l’écran')} <input type="checkbox" data-r="tremble" ${r.tremble ? 'checked' : ''}></label>
   <label>${tr('Réduire les flashs')} <input type="checkbox" data-r="sansFlash" ${r.sansFlash ? 'checked' : ''}></label></div>
   <p class="note">${tr('Pour ralentir le jeu ou t’exercer sur un passage, utilise le mode Entraînement.')}</p>`;
  else if (reglPage === 2) {
    h += `<h3>${tr('Touches')} <small>${tr('(clique puis appuie sur la nouvelle touche)')}</small></h3><div class="touches">`;
    for (const a in TOUCHES_DEF) {
      if (a === 'plasma') continue;
      h += `<div><span>${tr(NOMS_ACTIONS[a])}</span><button class="btn mini" data-a="touche" data-t="${a}" data-k="0">${nomTouche(S.touches[a][0])}</button>
        <button class="btn mini" data-a="touche" data-t="${a}" data-k="1">${nomTouche(S.touches[a][1])}</button></div>`;
    }
    h += `</div><div class="menu ligne"><button class="btn" data-a="touches-defaut">${tr('Touches par défaut')}</button></div>`;
  } else {
    h += `<h3>🎮 ${tr('Manette')} <small>${tr('(choisis une action puis appuie sur un bouton de la manette)')}</small></h3><div class="touches">`;
    for (const a of ['saut', 'solide', 'liquide', 'gaz', 'recommencer', 'pause'])
      h += `<div><span>${tr(NOMS_ACTIONS[a])}</span><button class="btn mini" data-a="bouton-manette" data-t="${a}">${attenteManette === a ? '…' : (NOMS_BOUTONS[S.manette[a]] || '#' + S.manette[a])}</button></div>`;
    h += `</div><div class="menu ligne"><button class="btn" data-a="manette-defaut">${tr('Manette par défaut')}</button></div>`;
  }
  h += `<div class="menu ligne">${reglPage === 0 ? `<button class="btn danger" data-a="effacer">${tr('Tout effacer')}</button>` : ''}<button class="btn" data-a="accueil">${tr('Retour')}</button></div>`;
  montrer(h, 'large');
  const v = (k, val) => { const el = ui.querySelector(`[data-r="${k}"]`); if (el) el.value = val; };
  v('fantome', r.fantome); v('langue', r.langue); v('tactile', r.tactile || 'auto'); v('vitesse', String(r.vitesse || 1));
}
// assistance active ou vitesse réduite : la partie ne compte pas pour les records
function assiste() { const r = S.reglages; return !!(r.invincible || r.chargesInf || (r.vitesse && +r.vitesse < 1)); }
// effets propres à certains niveaux (brouillard, une seule charge, vitesse ×1,5)
const EFFETS = { brouillard: ['🌫', 'Brouillard', 'on ne voit que tout près de soi'], unecharge: ['1️⃣', 'Une seule charge', 'une seule transformation entre deux recharges'], rapide: ['⏩', 'Vitesse ×1,5', 'tout va une fois et demie plus vite'],
  nuit: ['🌙', 'Nuit noire', 'presque rien n’est éclairé, des éclairs montrent le chemin'], grandsSauts: ['🦘', 'Sauts géants', 'tous les sauts vont plus haut'],
  acceleration: ['🚀', 'Accélération', 'le jeu va de plus en plus vite au fil du niveau'], pulsation: ['💓', 'Pulsation', 'le jeu accélère et ralentit en rythme'] };
// vitesse du jeu donnée par l'effet du niveau (le chrono compte les images : seul le temps réel change)
function vitEffet() {
  if (!J || !J.L || !J.L.def || !J.e) return 1;
  if (effet('rapide')) return 1.5;
  if (effet('acceleration')) return 1 + 0.6 * Math.max(0, Math.min(1, J.e.x / (J.n.w * M.T)));
  if (effet('pulsation')) return 1.1 + 0.25 * Math.sin(J.e.temps * Math.PI * 2 / 240);
  return 1;
}
const METEO_NOMS = { orage: 'Orage', neige: 'Neige', feux: 'Feux d’artifice' };
const effet = (nom) => !!(J && J.L && J.L.def && (J.L.def.effet === nom || (J.L.def.mods && J.L.def.mods[nom] === true)));

// 5 objectifs par niveau : finir, sans chute, médaille d'or, battre le robot Professionnel, sans aucune compétence
const OBJECTIFS = [['Finir le niveau', '🏁'], ['Sans aucune chute', '💚'], ['Médaille d’or ou mieux', '🥇'], ['Battre le robot Professionnel', '🧑'], ['Sans utiliser de compétence', '🚫']];
function objectifsFaits(id, t) {
  let b = 1;
  if (J.e.morts === 0) b |= 2;
  if (medaille(id, t) >= 3) b |= 4;
  if (!HUM[id] || t <= HUM[id].t) b |= 8;
  if (!J.capas) b |= 16;
  return b;
}
const etoiles = (o) => OBJECTIFS.map((_, k) => (o & (1 << k)) ? '★' : '☆').join('');
// série : au moins une partie finie chaque jour
function jourDe(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function majSerie() {
  const auj = jourDe(new Date()), hier = jourDe(new Date(Date.now() - 864e5));
  const se = S.serie || { der: '', n: 0 };
  if (se.der === auj) return;
  se.n = se.der === hier ? se.n + 1 : 1; se.der = auj; se.max = Math.max(se.max || 0, se.n);
  S.serie = se;
}
function serieActuelle() { const se = S.serie; if (!se) return 0; return (se.der === jourDe(new Date()) || se.der === jourDe(new Date(Date.now() - 864e5))) ? se.n : 0; }
// aide : la première fois qu'on croise une sorte de piège, une phrase s'affiche
const AIDE_PIEGES = () => ({ [M.PILON]: 'Pilon : il tremble puis tombe. Passe juste après sa chute.', [M.ORBITE]: 'Scies en orbite : regarde leur tour, passe quand elles sont loin.',
  [M.GEYSER]: 'Geyser : attends qu’il jaillisse, il te projette tout en haut.', [M.BRULEUR]: 'Brûleur : il crache des flammes par moments.', [M.LEVIER]: 'Levier : tire tous les leviers de la zone pour ouvrir la grille.',
  [M.PLAQUE0]: 'Plaque colorée : elle te transforme sans dépenser de charge.', [M.PLAQUE1]: 'Plaque colorée : elle te transforme sans dépenser de charge.', [M.PLAQUE2]: 'Plaque colorée : elle te transforme sans dépenser de charge.',
  [M.SAUTEUR]: 'Sauteur : il bondit sans arrêt, passe sous lui ou par-dessus.', [M.VOLANT]: 'Volant : il ondule dans les airs.', [M.LASER]: 'Laser : il clignote juste avant de s’allumer.',
  [M.ARBALETE]: 'Arbalète : elle tire à intervalles réguliers.', [M.CASSANT]: 'Sol cassant : il s’effondre juste après ton passage.', [M.BOUTON]: 'Bouton : il ouvre la porte qui suit.',
  [M.INTER]: 'Interrupteur : les blocs rouges et bleus s’échangent.', [M.ORBE]: 'Orbe : appuie sur saut en la touchant pour sauter en l’air.', [M.CHAMPI]: 'Champignon : il te renvoie au loin.',
  [M.CLE]: 'Clé : prends-la pour ouvrir la porte dorée. Tu la perds si tu tombes avant un drapeau.', [M.RYTHME]: 'Plateforme en rythme : elle apparaît et disparaît en cadence.',
  [M.MINUTEUR]: 'Minuterie : la porte bleue reste ouverte quelques secondes.', [M.APESANTEUR]: 'Zone inversée : tout y tombe vers le haut.' });
let aideCache = null;
function aidePieges() {
  if (!S.vus) S.vus = {};
  aideCache = aideCache || AIDE_PIEGES();
  const e = J.e, n = J.n, cx = Math.floor(e.x / M.T), cy = Math.floor(e.y / M.T);
  for (let x = cx; x < cx + 9; x++) for (let y = cy - 5; y < cy + 6; y++) {
    if (x < 0 || y < 0 || x >= n.w || y >= n.h) continue;
    const t = n.g[y * n.w + x], txt = aideCache[t];
    if (txt && !S.vus[t]) { S.vus[t] = 1; message = '💡 ' + tr(txt); messageT = 260; sauver(); return; }
  }
}
// mode Expédition : des salles sans fin, 3 vies, et toutes les 5 salles un bonus à choisir parmi 3
const BONUS = [['vie', '❤', 'Une vie de plus', 'Tu pourras tomber une fois de plus avant la fin de l’expédition.'],
  ['charges', '⚡', 'Charges infinies pendant 8 salles', 'Tu peux changer de transformation autant que tu veux, sans attendre de recharge.'],
  ['saut', '🦘', 'Sauts plus hauts pendant 8 salles', 'Chaque saut monte nettement plus haut, comme la flèche verte.'],
  ['ralenti', '🐢', 'Temps ralenti pendant 8 salles', 'Tout le jeu va un peu moins vite : plus de temps pour réagir.'],
  ['tresor', '🧩', 'Quelques fragments tout de suite', '5 fragments 🧩, plus un pour deux salles déjà franchies : peu au début, davantage quand on est loin.']];
// améliorations définitives de l'Expédition, payées en fragments (gagnés à chaque expédition, plus on va loin, plus il y en a)
const serieP = (b, k, n) => Array.from({ length: n }, (_, i) => Math.round(b * Math.pow(k, i) / 10) * 10);
const AMELIOS = [
  ['depart', '🚀', 'Partir plus loin : 10 salles de plus, plus dures mais qui rapportent plus', serieP(300, 1.8, 8)],
  ['serie', '🔥', 'Sans chute : chaque salle franchie sans tomber rapporte 2 % de plus que la précédente (jusqu’à +10 % par niveau) ; une chute remet à zéro', serieP(400, 2, 5)],
  ['gain', '💰', 'Fragments : +15 %', serieP(100, 1.7, 10)],
  ['vie', '❤', 'Une vie de plus au départ', serieP(200, 3.5, 3)],
  ['choix', '🎲', 'Un bonus de plus à choisir', serieP(800, 6, 2)],
  ['souvent', '⏱', 'Un bonus toutes les 6 salles au lieu de 8', [3000]]];
function expe() {
  if (!S.exp) S.exp = { frag: 0, am: {} };
  if (S.exp.am.profond) { S.exp.am.serie = Math.min(5, (S.exp.am.serie || 0) + S.exp.am.profond); delete S.exp.am.profond; }   // l'ancienne amélioration devient la nouvelle
  if (S.exp.am.bouclier) {                       // l'invincibilité n'existe plus : on rend les fragments dépensés
    const P = [150, 450, 1350]; for (let i = 0; i < S.exp.am.bouclier; i++) S.exp.frag += P[i] || 0;
    delete S.exp.am.bouclier;
  }
  return S.exp;
}
const niv_am = (id) => (J && J.coop) ? (AM_DUO.includes(id) ? (amDuo()[id] || 0) : 0) : (expe().am[id] || 0);   // à deux : les améliorations achetées ensemble
function expeditionMenu() {
  J = null; ecran = 'menu';
  const x = expe(), rec = S.expedition;
  montrer(`<h2>🎲 ${tr('Expédition')}</h2><p class="note">${tr('Des salles sans fin, de plus en plus dures très lentement. Plus tu vas loin, plus tu gagnes de fragments 🧩, pour des améliorations définitives.')}</p>
    <div class="lignes"><div>🧩 <b>${x.frag}</b> ${tr('fragments')}${rec ? ' · ' + tr('record : {0} salles', rec.salles) : ''}</div></div>
    <div class="grille">${AMELIOS.map(([id, ic, nom, prix], k) => {
      const nv = niv_am(id), max = nv >= prix.length, c = prix[nv];
      return `<button class="btn carte" data-a="exp-ach" data-c="${id}" ${max || x.frag < c ? 'disabled' : ''}><b>${ic} ${tr(nom)}</b><small>${'●'.repeat(nv)}${'○'.repeat(prix.length - nv)} · ${max ? tr('au maximum') : '🧩 ' + c}</small></button>`;
    }).join('')}</div>
    ${classementExpe()}
    <div class="menu ligne"><button class="btn" data-a="exp-partir" autofocus>▶ ${tr('Partir')}</button><button class="btn" data-a="accueil">${tr('Retour')}</button></div>`, 'large');
}
// classement entre amis : ton record d'Expédition et celui de chaque ami (d'après son dernier profil reçu)
function classementExpe() {
  const ids = Object.keys(S.amis); if (!ids.length) return '';
  const l = [{ nom: moi().nom, s: S.expedition ? S.expedition.salles : null, moi: true }]
    .concat(ids.map(id => { const p = profilsVus[id] || S.amis[id].profil; return { nom: S.amis[id].nom || (p && p.nom) || '?', s: p && p.expedition != null ? p.expedition : null }; }))
    .sort((a, b) => (b.s == null ? -1 : b.s) - (a.s == null ? -1 : a.s));
  return `<h3>🏆 ${tr('Classement entre amis')}</h3><div class="classement">${l.map((x, k) => `<div class="${x.moi ? 'jaune' : ''}"><b>${k + 1}.</b> ${echapper(x.nom)} <span>${x.s != null ? tr('{0} salles', x.s) : '—'}</span></div>`).join('')}</div>`;
}
// assez de fragments pour au moins une amélioration ?
function peutAcheter() { const x = expe(); return AMELIOS.some(a => { const nv = niv_am(a[0]); return nv < a[3].length && x.frag >= a[3][nv]; }); }
function acheterAmelio(id) {
  const a = AMELIOS.find(x => x[0] === id), x = expe(), nv = niv_am(id);
  if (!a || nv >= a[3].length || x.frag < a[3][nv]) return;
  x.frag -= a[3][nv]; x.am[id] = nv + 1; sauver(); expeditionMenu();
  const b = ui.querySelector(`[data-a="exp-ach"][data-c="${id}"]:not([disabled])`); if (b) b.focus();   // on reste sur l'achat
}
function lancerExpedition(graineImp, coop) {
  const graine = graineImp != null ? graineImp : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  const nvA = (id) => coop ? (AM_DUO.includes(id) ? (amDuo()[id] || 0) : 0) : (expe().am[id] || 0);
  const base = coop ? 0 : nvA('depart') * 10;                                        // à deux : le même départ pour les deux                                                   // départ plus loin : plus dur, mais chaque salle rapporte plus
  const monde = new Gen.Infini(graine, 2, { drapeaux: true, rampe: [0.08, 0.008], depart: base, parEtats: true });     // la difficulté monte très lentement
  const def = { id: 'exp', nom: 'Expédition', phases: monde.etats.slice(), etats: monde.etats, carte: monde.ajouter(6), panneaux: [] };
  const n = M.charger(def), e = M.nouvelEtat(n);
  R.preparer(n, (x) => monde.theme(x));
  recadrer = true;
  const pas5 = 8 - nvA('souvent') * 2;                                            // un bonus toutes les 8 salles (6 avec l'amélioration)
  J = { mode: 'expedition', monde, n, e, entrees: [], L: { id: 'exp', def, zi: 0 }, salle: 0, base, finT: 0, vies: 3 + nvA('vie'), prochainChoix: pas5, pasChoix: pas5, bonusPris: [],
    bouclier: undefined, coop: !!coop };
  S.essais++;
  ecran = 'jeu'; cacherUI();
  SON.jouerMusique('infini');
}
function choixBonus() {
  ecran = 'choix'; SON.attenuer(true);
  const l = BONUS.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  montrer(`<div class="fin"><div class="nomniv">🎲 ${tr('Expédition')} · ${tr('Salle {0}', J.salle + (J.base || 0))}</div><div class="temps">${tr('Choisis un bonus')}</div>
    <div class="grille">${l.slice(0, 3 + niv_am('choix')).map((b, k) => `<button class="btn carte bonus-choix" data-a="bonus" data-c="${b[0]}" disabled ${k === 0 ? 'autofocus' : ''}><b>${b[1]} ${tr(b[2])}</b><small>${tr(b[3])}</small></button>`).join('')}</div>
    <div class="lignes"><div>${'❤'.repeat(Math.max(0, J.vies))} · ${tr('Bonus pris : {0}', J.bonusPris.length)}</div></div></div>`, 'fin');
  debloquerBonus();
}
function debloquerBonus() {
  setTimeout(() => { if (ecran !== 'choix') return; ui.querySelectorAll('.bonus-choix').forEach(b => { b.disabled = false; }); const p = ui.querySelector('.bonus-choix'); if (p) p.focus(); }, 450);
}
function prendreBonus(id) {
  if (ecran !== 'choix') return;
  if (id === 'vie') J.vies++;
  else if (id === 'charges') J.chargesJusque = J.salle + 8;            // 8 salles : ils aident à aller plus loin, donc à gagner plus
  else if (id === 'saut') J.sautJusque = J.salle + 8;
  else if (id === 'ralenti') J.ralenti = J.salle + 8;
  else if (id === 'bouclier') J.bouclier = J.salle + 2;
  else if (id === 'tresor') { const f = 5 + Math.floor((J.salle + (J.base || 0)) / 2); expe().frag += f; J.fragBonus = (J.fragBonus || 0) + f; J.fragPlus = f; J.fragT = 150; }   // peu au début : survivre rapporte autant
  J.bonusPris.push(id); J.prochainChoix += J.pasChoix || 8;
  J.e.invT = Math.max(J.e.invT, M.K.invincible);              // comme à une réapparition : un instant d'invincibilité
  ecran = 'jeu'; cacherUI();
}
// fragments gagnés en arrivant à la salle n (plus la salle est loin, plus elle rapporte)
function fragExpe(n) {
  const k = 1 + niv_am('gain') * 0.15;
  let frag = 0; for (let i = (J.base || 0) + 1; i <= n; i++) frag += (1 + Math.floor(i / 8)) * ((J.multS && J.multS[i]) || 1) * (estMaudite(i) ? 2 : 1);
  return Math.round(frag * k);
}
function finExpedition() {
  if (J.coop || J.groupe) { EnLigne.envoyer({ t: 'fin' }); finDuo('expedition'); return; }   // ensemble : l'expédition s'arrête pour tous
  const n = J.salle + (J.base || 0), t = J.e.temps, ancien = S.expedition;
  const record = !ancien || n > ancien.salles;
  if (record && !assiste()) S.expedition = { salles: n, t };
  const k = 1 + niv_am('gain') * 0.15;
  const frag = fragExpe(n);
  expe().frag += frag;
  const gain = gagnerBonus(gainTemps(t));               // éclats ◆ : au même rythme que tous les modes (rien ne l'augmente)
  majSerie(); sauver();
  ecran = 'fin'; SON.attenuer(true);
  montrer(`<div class="fin"><div class="nomniv">🎲 ${tr('Expédition')}</div><div class="temps">${tr('Salles franchies : {0}', n)}</div>
    <div class="lignes">${record ? '<div class="vert">' + tr('Nouveau record !') + '</div>' : `<div>${tr('Record : {0}', '<b>' + tr('Salles : {0}', ancien.salles) + '</b>')}</div>`}
    <div class="gris">${R.chrono(t)} · ${tr('Bonus pris : {0}', J.bonusPris.length)}</div><div class="rose">+${frag} 🧩 ${tr('fragments')}</div>${gain ? `<div class="rose">+${gain} ◆ ${tr('pour la boutique')}</div>` : ''}</div>
    ${statsHTML()}<div class="menu ligne"><button class="btn" data-a="exp-partir" autofocus>${tr('Recommencer')}</button><button class="btn ${peutAcheter() ? '' : 'pauvre'}" data-a="expedition">🧩 ${tr('Améliorations')}</button><button class="btn" data-a="accueil">${tr('Menu')}</button></div></div>`, 'fin');
}
function finNiveau(t, avant, record) {
  const id = J.L.id, m = medaille(id, S.il[id].t), p = PARF[id];
  const mCe = medaille(id, t);
  let lignes = '';
  if (record && avant != null) lignes += `<div class="vert">${tr('Nouveau record ! {0}', R.ecart(t - avant))}</div>`;
  else if (record) lignes += '<div class="vert">' + tr('Premier temps enregistré') + '</div>';
  else lignes += `<div class="rouge">${tr('{0} sur ton record ({1})', R.ecart(t - avant), R.chrono(avant))}</div>`;
  if (p) {
    const vise = Math.min(MP, m + 1);
    lignes += `<div>${tr('Parfait : {0}', '<b>' + R.chrono(p.t) + '</b>')} ${t <= p.t ? '— <b class="rose">' + tr('ÉGALÉ !') + '</b>' : '(' + R.ecart(t - p.t) + ')'}</div>`;
    if (m < MP) lignes += `<div>${tr('Prochaine médaille : {0} en {1}', badge(vise), R.chrono(seuil(id, vise)))}</div>`;
  }
  const ob = S.il[id].obj || 0, obCe = objectifsFaits(id, t);
  lignes += `<div class="objectifs">${OBJECTIFS.map((o, k) => `<span class="${(obCe & (1 << k)) ? 'ok' : (ob & (1 << k)) ? 'deja' : ''}">${o[1]} ${tr(o[0])}</span>`).join('')}</div>`;
  lignes += `<div class="gris">${tr('Chutes : {0}', J.e.morts)}</div>`;
  if (J.gainE > 0) lignes += `<div class="rose">+${J.gainE} ◆ ${tr('pour la boutique')}</div>`;
  lignes += J.succesNeufs || '';
  const suiv = J.idx + 1 < LISTE.length && zoneDebloquee(LISTE[J.idx + 1].zi);
  montrer(`<div class="fin"><div class="nomniv">${id} ${tr(J.L.def.nom)}</div><div class="temps">${R.chrono(t)}</div>${badge(mCe)}
    <div class="lignes">${lignes}</div>${splitsHTML(id)}${statsHTML()}
    <div class="menu ligne">
      <button class="btn" data-a="rejouer" ${suiv ? '' : 'autofocus'}>${tr('Recommencer')} <small>${nomTouche(S.touches.recommencer[0])}</small></button>
      ${suiv ? `<button class="btn" data-a="jouer" data-i="${J.idx + 1}" autofocus>${tr('Suivant')} <small>${tr('Entrée')}</small></button>` : ''}
      ${LB_PRET ? `<button class="btn" data-a="classement" data-i="${J.idx}">🌐 ${tr('Classement mondial')}</button>` : ''}
      ${S.il[id] && S.il[id].f ? `<button class="btn" data-a="voir-record" data-i="${J.idx}">⏪ ${tr('Revoir mon record (ralenti, image par image)')}</button>` : ''}
      <button class="btn" data-a="videos">⏺ ${tr('Ranger dans mes vidéos')}</button>
      <button class="btn" data-a="niveaux">${tr('Niveaux')}</button>
    </div></div>`, 'fin');
  animVictoire(mCe);
}
// petite fête de fin de niveau, de plus en plus grande selon la médaille (Bronze : un éclat, Parfait : pluie d'étoiles arc-en-ciel)
function animVictoire(m) {
  if (!m) return;
  const c = MEDAILLES[m].c, n = [0, 6, 12, 20, 30, 42, 64][m], arc = m === MP;
  const b = ui.querySelector('.fin .med'); if (b) b.classList.add('victoire-m' + m);
  const v = document.createElement('div'); v.className = 'confettis';
  for (let k = 0; k < n; k++) {
    const sp = document.createElement('i'), etoile = m >= 4 && k % 3 === 0;
    sp.className = etoile ? 'etoile' : '';
    sp.style.left = (Math.random() * 100).toFixed(1) + '%';
    sp.style.background = arc ? `hsl(${Math.floor(Math.random() * 360)},90%,65%)` : (k % 2 ? c : '#fff');
    sp.style.animationDelay = (Math.random() * (m >= 3 ? 1.2 : 0.5)).toFixed(2) + 's';
    sp.style.animationDuration = (1.6 + Math.random() * 1.4).toFixed(2) + 's';
    v.appendChild(sp);
  }
  ui.appendChild(v);
  setTimeout(() => v.remove(), 4000);
}
// barre du rejeu : pause, image par image, ralenti
const VITESSES = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const barre = document.createElement('div');
barre.id = 'rejeu';
document.body.appendChild(barre);
let barreEtat = '';
function barreRejeu() {
  const on = J && J.mode === 'fantome' && ecran === 'jeu' && !window.VITRINE;
  const etat = on ? (J.pauseRejeu ? 'p' : '') + J.vitesse : '';
  if (etat === barreEtat) return;
  barreEtat = etat;
  if (!on) { barre.className = ''; barre.innerHTML = ''; return; }
  barre.className = 'visible';
  const foc = document.activeElement && barre.contains(document.activeElement) ? document.activeElement.dataset.r + (document.activeElement.dataset.v || '') : null;
  barre.innerHTML = `<button class="btn mini" data-r="arriere5">⏪ 3 s</button><button class="btn mini" data-r="pause">${J.pauseRejeu ? '▶' : '⏸'}</button><button class="btn mini" data-r="avant5">3 s ⏩</button><button class="btn mini" data-r="image" ${J.pauseRejeu ? '' : 'disabled'}>⏭ ${tr('image')}</button><button class="btn mini" data-r="quitter">✕ ${tr('Quitter')}</button><div class="rl"></div>` +
    VITESSES.map(v => `<button class="btn mini ${v === J.vitesse ? 'choisi' : ''}" data-r="v" data-v="${v}">×${String(v).replace('.', ',')}</button>`).join('') +
    `<div class="rl"></div><span>${tr('Flèches : choisir · Espace ou Entrée : valider')}</span>`;
  const b0 = foc ? [...barre.querySelectorAll('[data-r]')].find(x => x.dataset.r + (x.dataset.v || '') === foc) : null;
  if (window.Icones) Icones.iconiser(barre);
  (b0 || barre.querySelector('[data-r="pause"]')).focus();          // un bouton est toujours choisi
}
// aller à une image précise du rejeu (on resimule depuis le début : c'est instantané)
function allerA(cible) {
  cible = Math.max(0, Math.min(J.rejeu.length, cible));
  J.e = M.nouvelEtat(J.n);
  for (let i = 0; i < cible; i++) M.pas(J.n, J.e, J.rejeu[i]);
  J.ri = cible; J.ePrec = null;
}
function rejeu(a, v) {
  if (!J || J.mode !== 'fantome') return;
  if (a === 'avant5' || a === 'arriere5') { allerA(J.ri + (a === 'avant5' ? 180 : -180)); barreRejeu(); return; }
  if (a === 'pause') J.pauseRejeu = !J.pauseRejeu;
  else if (a === 'image' && J.pauseRejeu) pas();
  else if (a === 'v') J.vitesse = v;
  else if (a === 'plus' || a === 'moins') { const i = VITESSES.indexOf(J.vitesse); J.vitesse = VITESSES[Math.max(0, Math.min(VITESSES.length - 1, i + (a === 'plus' ? 1 : -1)))]; }
  else if (a === 'quitter') { finFantome(); }
  barreRejeu();
}
barre.addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (b && !b.disabled) rejeu(b.dataset.r, +b.dataset.v); });
function finFantome() {
  const idx = J.idx;
  ecran = 'fin';
  montrer(`<div class="fin"><div class="nomniv">${LISTE[idx].id} ${tr(LISTE[idx].def.nom)}</div><div class="temps">${R.chrono(J.e.temps)}</div>
    <div class="lignes"><div>${tr('Rejeu : {0}', tr(J.quoi))}</div></div>${statsHTML()}
    <div class="menu ligne"><button class="btn" data-a="revoir" data-i="${idx}" autofocus>🔁 ${tr('Revoir')}</button><button class="btn" data-a="jouer" data-i="${idx}">${tr('Jouer ce niveau')}</button><button class="btn" data-a="niveaux" data-garde="1">${tr('Niveaux')}</button></div></div>`, 'fin');
}
function finCourse() {
  if (J.video) { finVideo(); return; }
  if (J.duel) { finDuel(J.course.total); return; }               // course à deux sur une zone : pas de record solo
  noterVideo({ sorte: 'course', cat: J.cat, nom: nomCourse(J.cat) });
  const cat = J.cat, tot = J.course.total, pb = S.course[cat];
  const record = !pb || tot < pb.t;
  if (record) S.course[cat] = { t: tot, splits: J.course.splits.slice() };
  sauver();
  ecran = 'fin';
  let tab = '<table class="rec">';
  J.course.splits.forEach((s, i) => {
    const d = pb && pb.splits ? s - pb.splits[i] : null, L2 = LISTE[(J.course.d0 || 0) + i];
    tab += `<tr><td>${L2.id} ${tr(L2.def.nom)}</td><td>${R.chrono(s)}</td><td class="${d != null && d <= 0 ? 'vert' : 'rouge'}">${d != null ? R.ecart(d) : ''}</td></tr>`;
  });
  tab += '</table>';
  montrer(`<div class="fin"><div class="nomniv">${nomCourse(cat)}</div><div class="temps">${R.chrono(tot)}</div>
    <div class="lignes">${record ? '<div class="vert">' + tr('Nouveau record de course !') + '</div>' : `<div class="rouge">${tr('{0} sur ton record', R.ecart(tot - pb.t))}</div>`}</div>
    <div class="splits">${tab}</div>
    <div class="menu ligne"><button class="btn" data-a="course-${cat}" autofocus>${tr('Recommencer la course')}</button><button class="btn" data-a="niveaux">${tr('Niveaux')}</button><button class="btn" data-a="accueil">${tr('Menu')}</button></div></div>`, 'fin large');
}
function pause() {
  if (ecran !== 'jeu') return;
  ecran = 'pause';
  if (J.video) {                                                    // pendant une vidéo : seulement reprendre ou quitter
    SON.attenuer(true);
    montrer(`<div class="fin"><div class="nomniv">⏺ ${echapper(J.video.nom)}</div><div class="menu"><button class="btn" data-a="reprendre" autofocus>${tr('Reprendre')}</button><button class="btn" data-a="vid-retour">${tr('Quitter la vidéo')}</button></div></div>`, 'fin');
    return;
  }
  if (J.coop) {                                                     // à deux : on ne peut pas arrêter la partie de l'autre
    montrer(`<div class="fin"><div class="nomniv">${tr('Menu')}</div><div class="lignes"><div class="rouge">${tr('La partie continue pendant ce menu : ton personnage reste en jeu.')}</div></div>
      <div class="menu"><button class="btn" data-a="reprendre" autofocus>${tr('Revenir au jeu')}</button><button class="btn" data-a="accueil">${tr('Quitter la partie')}</button></div></div>`, 'fin');
    return;
  }
  SON.attenuer(true);
  montrer(`<div class="fin"><div class="nomniv">${tr('Pause')}</div>
    <div class="menu"><button class="btn" data-a="reprendre" autofocus>${tr('Reprendre')}</button>
    ${J.mode === 'expedition' ? '' : `<button class="btn" data-a="rejouer">${tr(J.entrainement ? 'Repartir du point de sauvegarde' : J.mode === 'niveau' ? 'Recommencer le niveau' : 'Recommencer')}</button>`}
    ${repPossible() ? `<button class="btn" data-a="rep-poser">📍 ${tr('Poser un repère ici')} <small>T</small></button>` : ''}
    ${J.entrainement ? `<div class="sous">${tr('Vitesse du jeu :')}</div><div class="drapeaux">${[0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => `<button class="btn mini ${(+S.vitEntr || 1) === v ? 'choisi' : ''}" data-a="vit-entr" data-v="${v}">×${String(v).replace('.', ',')}</button>`).join('')}</div>` : ''}
    ${J.entrainement && J.mode === 'niveau' ? `<div class="sous">${tr('Fantôme du robot :')}</div><div class="drapeaux">${boutonsBot('fant-entr', BOTS[S.fantEntr] ? S.fantEntr : 'parfait')}</div>
      <div class="drapeaux"><button class="btn mini ${S.boucleEntr ? 'choisi' : ''}" data-a="boucle-entr">${S.boucleEntr ? '☑' : '☐'} ${tr('Boucle sur un passage : retour au drapeau de départ dès le drapeau suivant')}</button>
      <button class="btn mini ${S.touchesBot ? 'choisi' : ''}" data-a="touches-bot">${S.touchesBot ? '☑' : '☐'} ${tr('Voir les touches du robot')}</button></div>` : ''}
    ${J.entrainement ? `<div class="sous">${tr('Repartir du drapeau :')}</div><div class="drapeaux"><button class="btn mini" data-a="drapeau" data-i="0">${tr('Départ')}</button>${drapeauxNiveau().map((f, k) => `<button class="btn mini" data-a="drapeau" data-i="${k + 1}">⚑ ${k + 1}</button>`).join('')}</div>` : ''}
    <button class="btn" data-a="${J.mode === 'niveau' ? 'niveaux' : 'accueil'}">${tr('Quitter')}</button></div>
    <div class="note">🎮 ${['saut', 'solide', 'liquide', 'gaz', 'recommencer', 'pause'].map(a => tr(NOMS_ACTIONS[a]) + ' = ' + (NOMS_BOUTONS[S.manette[a]] || '#' + S.manette[a])).join(' · ')} · ${tr('bas : traverser les plateformes fines')}</div></div>`, 'fin');
}

function action(a, el) {
  SON.demarrer();
  SON.bruitMenu('valider');
  const i = el && el.dataset.i != null ? +el.dataset.i : null;
  if (J && J.video && (a === 'recommencer' || a === 'rejouer')) return;          // une vidéo ne se « recommence » pas
  if (typeof a === 'string' && (a === 'reperes' || a.startsWith('rep-'))) { actionRepere(a, el && el.dataset.c, i); return; }
  if (typeof a === 'string' && a.startsWith('course-z')) { lancerCourse(a.slice(7)); return; }
  // partie à deux : recommencer = l'hôte relance pour les deux ; l'invité attend
  if (J && J.coop && ['rejouer', 'exp-partir', 'survie', 'recommencer'].includes(a)) {
    if (a === 'recommencer' && ecran === 'jeu') { message = tr('En ligne, on recommence ensemble : propose-le à la fin de la partie.'); messageT = 150; return; }
    if (EnLigne.actif()) proposer(J.duel ? 'duel' : J.mode === 'expedition' ? 'expedition' : 'survie', J.duel ? J.duel.niv : null);
    return;
  }
  // connecté avec un ami : seulement des parties à deux (le menu principal devient celui à deux)
  if (EnLigne.ensemble() && a === 'accueil') { if (J && J.coop && ecran !== 'fin') EnLigne.envoyer({ t: 'quitte' }); accueilDuo(); return; }
  switch (a) {
    case 'accueil': accueil(); break;
    case 'expedition': expeditionMenu(); break;
    case 'exp-partir': lancerExpedition(); break;
    case 'exp-ach': acheterAmelio(el.dataset.c); break;
    case 'bonus': prendreBonus(el.dataset.c); break;
    case 'bulle': envoyerBulle(i); break;
    case 'niveaux': if (!(J && J.entrainement) && !(el && el.dataset.garde)) nivEntrainement = false; J = null; ecran = 'menu'; niveaux(); break;
    case 'records': J = null; ecran = 'menu'; records(); break;
    case 'aide': aide(); break;
    case 'aide-page': aidePage = i; aide(); break;
    case 'regl-page': reglPage = i; reglages(); break;
    case 'sc-page': scPage = i; succesEcran(); break;
    case 'rec-zone': recZone = i; records(); break;
    case 'niv-zone': nivZone = i; niveaux(); break;
    case 'boutique': boutique(); break;
    case 'defi-semaine': lancerDefiLong('semaine'); break;
    case 'arene-jour': lancerAreneJour(); break;
    case 'defi-mois': lancerDefiLong('mois'); break;
    case 'entrainement': case 'mode-entrainement': nivEntrainement = true; nivBot = false; J = null; ecran = 'menu'; niveaux(); break;
    case 'mode-normal': nivEntrainement = false; nivBot = false; niveaux(); break;
    case 'mode-bot': nivBot = true; nivEntrainement = false; niveaux(); break;
    case 'couper-son': { couperSon(); reglages(); const bs = ui.querySelector('[data-a=couper-son]'); if (bs) bs.focus(); break; }
    case 'bot-type': botType = el.dataset.v; niveaux(); break;
    case 'voir-facile': regarder(i, 'facile'); break;
    case 'voir-humain': regarder(i, 'humain'); break;
    case 'entrainer': lancerNiveau(i); J.entrainement = true; doublerDrapeaux(); lancerFantomeEntr(0); break;
    case 'entr-defi': if (typeDefi(el.dataset.c).score === 'kills') break; lancerDefiLong(el.dataset.c); J.entrainement = true; drapeauxNiveau(); doublerDrapeaux(); J.drapeauDepart = 0; J.segT = 0; break;
    case 'drapeau': allerDrapeau(i); ecran = 'jeu'; cacherUI(); break;
    case 'boucle-entr': S.boucleEntr = !S.boucleEntr; sauver(); ecran = 'jeu'; pause(); break;
    case 'touches-bot': S.touchesBot = !S.touchesBot; sauver(); ecran = 'jeu'; pause(); break;
    case 'fant-entr': S.fantEntr = el.dataset.v; sauver(); J.botDrap = null; allerDrapeau(drapeauActif()); ecran = 'jeu'; pause(); break;
    case 'vit-entr': S.vitEntr = +el.dataset.v; sauver(); ecran = 'jeu'; pause(); break;
    case 'succes': succesEcran(); break;
    case 'survie': if (S.survieReprise) reprendreSurvie(); else lancerSurvie(); break;
    case 'tuto': lancerTuto(); break;
    case 'classement': classementMondial(i); break;
    case 'fantome-mondial': { const en = CLASSEMENT[+el.dataset.k]; if (en && en.fantome) regarderEntrees(i, M.decompresser(en.fantome), en.nom); break; }
    case 'special': lancerSpecial(el.dataset.s); break;

    case 'app': choisirApp(el.dataset.c, el.dataset.s); break;
    case 'cat': boutiqueCat = el.dataset.c; boutique(); break;
    case 'reglages': reglages(); break;
    case 'jouer': lancerNiveau(i); break;
    case 'revoir': { const c = J && J.cleRejeu, v = J && J.vitesse; regarder(i, c || 'parfait'); if (J && v) J.vitesse = v; break; }
    case 'voir-parfait': regarder(i, 'parfait'); break;
    case 'voir-record': regarder(i, 'record'); break;
    case 'speedrun': niveaux(); break;
    case 'enligne': if (EnLigne.ensemble()) accueilDuo(); else menuEnLigne(); break;
    case 'el-creer': EnLigne.heberger(); break;
    case 'el-rejoindre': { const c = ui.querySelector('#el-code'); EnLigne.rejoindre(c ? c.value : ''); break; }
    case 'el-quitter': EnLigne.fermer(); oublierPropos(); refusMsg = ''; menuEnLigne(); break;
    case 'el-inviter': menuInviter(); break;
    case 'el-page': amisPage = i; if (enligneOuvert) menuEnLigne(); else menuInviter(); break;
    case 'retour-solo': enligneOuvert = false; if (!EnLigne.actif()) EnLigne.fermer(); accueil(); break;
    case 'el-prop-survie': proposer('survie'); break;
    case 'el-prop-expedition': proposer('expedition'); break;
    case 'el-course': menuCourseDuo(); break;
    case 'el-amelios': menuAmeliosDuo(); break;
    case 'el-prop-achat': proposer('achat', el.dataset.c); break;
    case 'el-prop-duel': enligneNiv = el.dataset.c; proposer('duel', enligneNiv); break;
    case 'el-czone': courseZone = i; menuCourseDuo(); break;
    case 'el-oui': repondre(true); break;
    case 'el-non': repondre(false); break;
    case 'el-annuler': if (propEnvoyee) { EnLigne.envoyer({ t: 'annule' }); propEnvoyee = null; } rafraichirEnLigne(); break;
    case 'el-ajouter': { const q = EnLigne.gens.get(i); if (q) { S.amis[q.id] = { nom: q.nom, profil: profilsVus[q.id] }; sauver(); ecouterAmis(); accueilDuo(); } break; }
    case 'profil': profilOnglet = 'temps'; menuProfil(el.dataset.c || null); break;
    case 'prof-zone': profilZone = i; menuProfil(profilDe); break;
    case 'prof-onglet': profilOnglet = el.dataset.c; menuProfil(profilDe); break;
    case 'prof-voir': { const P = profilDe ? (profilsVus[profilDe] || (S.amis[profilDe] && S.amis[profilDe].profil)) : monProfil(); const v = P && P.videos && P.videos[i]; if (v) { retourProfil = profilDe || 'moi'; voirVideo(v, tr('vidéo de {0}', P.nom)); } break; }
    case 'retour-profil': if (EnLigne.ensemble()) accueilDuo(); else menuEnLigne(); break;
    case 'videos': menuVideos(); break;
    case 'vid-onglet': videosOnglet = el.dataset.c; supprAttente = null; menuVideos(); break;
    case 'vid-voir': { retourProfil = null; const v = trouverVideo(el.dataset.c); if (v) voirVideo(v, tr('ta vidéo')); break; }
    case 'vid-retour': J = null; if (videoRetour) menuProfil(videoRetour === 'moi' ? null : videoRetour); else menuVideos(); break;
    case 'vid-revoir': if (derniereVideo) voirVideo(derniereVideo[0], derniereVideo[1]); break;
    case 'vid-ranger': rangerVideo(el.dataset.c, i === 3 ? 'pub' : String(i)); break;
    case 'vid-suppr': supprimerVideo(el.dataset.c); break;
    case 'maudit': prendreMaudit(el.dataset.c === 'oui'); break;
    case 'el-retirer': delete S.amis[el.dataset.c]; sauver(); menuEnLigne(); break;
    case 'el-appeler': refusMsg = ''; EnLigne.inviter(el.dataset.c); break;
    case 'el-nom-ok': { const c = ui.querySelector('#el-nom'), v = c ? c.value.trim().slice(0, 16) : ''; if (v) { moi().nom = v; sauver(); } menuEnLigne(); const b = ui.querySelector('[data-a="el-nom-ok"]'); if (b) b.focus(); break; }
    case 'defis': menuDefis(); break;
    case 'reprendre': ecran = 'jeu'; cacherUI(); break;
    case 'rejouer': if (J && J.entrainement && (J.mode === 'niveau' || J.mode === 'defi')) { if (ecran === 'fin') allerDrapeau(J.drapeauDepart || 0); else allerDrapeau(drapeauActif()); ecran = 'jeu'; cacherUI(); } else if (J && J.mode === 'expedition') lancerExpedition(); else if (J && J.mode === 'survie') lancerSurvie(); else if (J && J.mode === 'defi' && J.periode !== 'jour') lancerDefiLong(J.periode); else if (J && J.mode === 'defi') lancerDefi(); else if (J && J.mode === 'infini') lancerInfini(J.imode); else if (J && J.mode === 'course') lancerCourse(J.cat); else if (J) { if (J.mode === 'fantome') lancerNiveau(J.idx); else lancerNiveau(J.idx); } break;
    case 'recommencer':
      if (J && J.mode === 'expedition' && ecran !== 'fin') break;                  // une expédition ne se recommence pas en cours de route
      if (ecran === 'jeu') recommencer();
      else if (ecran === 'fin' && J && J.entrainement && (J.mode === 'niveau' || J.mode === 'defi')) { allerDrapeau(J.drapeauDepart || 0); ecran = 'jeu'; cacherUI(); }
      else if (ecran === 'fin' && J && J.mode === 'niveau') lancerNiveau(J.idx);
      else if (ecran === 'fin' && J && J.mode === 'infini') lancerInfini(J.imode);
      else if (ecran === 'fin' && J && J.mode === 'defi') lancerDefiLong(J.periode);
      else if (ecran === 'fin' && J && J.mode === 'survie') relancerSurvie();
      else if (ecran === 'fin' && J && J.mode === 'special') lancerSpecial(J.sp.id);
      break;
    case 'pause':
      if (ecran === 'jeu') { if (J.mode === 'fantome') { if (J.L) niveauxOuRecords(); } else pause(); }
      else if (ecran === 'pause') { ecran = 'jeu'; cacherUI(); }
      break;
    case 'touche': attenteTouche = { a: el.dataset.t, k: +el.dataset.k, el }; el.textContent = '…'; break;
    case 'bouton-manette': attenteManette = el.dataset.t; manetteNav = 0xffff0; reglages(); break;
    case 'manette-defaut': S.manette = Object.assign({}, MANETTE_DEF); sauver(); reglages(); break;
    case 'touches-defaut': S.touches = JSON.parse(JSON.stringify(TOUCHES_DEF)); sauver(); reglages(); break;
    case 'effacer':
      if (confirm(tr('Effacer tous tes temps, records et réglages ?'))) { localStorage.removeItem(CLE); location.reload(); }
      break;
  }
}
function niveauxOuRecords() { J = null; ecran = 'menu'; niveaux(); }

ui.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (b && !b.disabled) action(b.dataset.a, b);
});
ui.addEventListener('input', ev => {
  const el = ev.target, k = el.dataset.r;
  if (!k) return;
  S.reglages[k] = el.type === 'checkbox' ? el.checked : (el.type === 'range' ? +el.value : el.value);
  if (k === 'sons' || k === 'musique') S.reglages.coupe = false;          // bouger un volume rallume le son
  appliquerSon();
  sauver();
  if (k === 'langue') { window.Langue.choisir(el.value); reglages(); }
  if (k === 'tactile') majTactile();
  if (k === 'pleinEcran') { try { if (el.checked) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (err) { /* refusé */ } }
  if (k === 'daltonien' || k === 'sansFlash' || k === 'contraste') R.accessibilite(S.reglages);
});

addEventListener('keydown', ev => {
  if (attenteTouche) {
    ev.preventDefault();
    const { a, k } = attenteTouche;
    attenteTouche = null;
    if (ev.code !== 'Escape' || a === 'pause') {
      for (const x in S.touches) S.touches[x] = S.touches[x].map(c => c === ev.code ? '' : c);
      S.touches[a][k] = ev.code;
      sauver();
    }
    reglages();
    return;
  }
  SON.demarrer();
  const enJeu = ecran === 'jeu';
  if (enJeu && ev.code === 'KeyT' && !ev.repeat && repPossible() && !Object.values(S.touches).some(l => l.includes('KeyT'))) { ev.preventDefault(); fenetreRepere(); return; }
  if (enJeu && J && J.mode === 'fantome') {
    // la barre du rejeu se pilote comme les menus : les touches de déplacement choisissent un bouton, Espace / Entrée l'activent
    const bs = [...barre.querySelectorAll('[data-r]:not([disabled])')];
    const dir = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[ev.code], vert = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[ev.code];
    if (dir || vert || ev.code === 'Tab') {
      ev.preventDefault();
      const now = performance.now();
      if (ev.repeat && now - (barre.der || 0) < 190) return;
      barre.der = now;
      const k = bs.indexOf(document.activeElement);
      let b;
      if (vert) {                                     // haut / bas : le bouton de la rangée d'au-dessus / d'en dessous le plus proche
        const a = (bs[k] || bs[0]).getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
        const rangs = bs.map(x => { const r = x.getBoundingClientRect(); return { x, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }).filter(o => vert > 0 ? o.cy > ay + 4 : o.cy < ay - 4);
        if (rangs.length) { const ry = vert > 0 ? Math.min(...rangs.map(o => o.cy)) : Math.max(...rangs.map(o => o.cy)); b = rangs.filter(o => Math.abs(o.cy - ry) < 6).sort((p, q) => Math.abs(p.cx - ax) - Math.abs(q.cx - ax))[0].x; }
      } else { const d = ev.code === 'Tab' ? (ev.shiftKey ? -1 : 1) : dir; b = bs[k < 0 ? 0 : (k + d + bs.length) % bs.length]; }
      if (b) { b.focus(); SON.bruitMenu('menu'); } return;
    }
    if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'NumpadEnter') {
      ev.preventDefault(); if (ev.repeat) return;
      if (barre.contains(document.activeElement)) document.activeElement.click(); else rejeu('pause');
      return;
    }
    if (ev.code === 'Escape' && !ev.repeat) { ev.preventDefault(); rejeu('quitter'); return; }
    return;
  }
  if (enJeu && J && J.entrainement && (ev.code === 'PageUp' || ev.code === 'PageDown')) {
    ev.preventDefault();
    const nb = drapeauxNiveau().length;
    allerDrapeau(Math.max(0, Math.min(nb, (J.drapeauDepart || 0) + (ev.code === 'PageDown' ? 1 : -1))));
    return;
  }
  if (!ev.repeat && EnLigne.ensemble() && /^(Digit|Numpad)[1-6]$/.test(ev.code) && !(document.activeElement && document.activeElement.tagName === 'INPUT')
      && !Object.values(S.touches).some(l => l.includes(ev.code))) { ev.preventDefault(); envoyerBulle(+ev.code.slice(-1) - 1); return; }
  if (enJeu) {
    if (!ev.repeat) {
      if (S.touches.recommencer.includes(ev.code)) action('recommencer');
      if (S.touches.pause.includes(ev.code)) action('pause');
    }
    tenues.add(ev.code);
    ev.preventDefault();
    return;
  }
  // navigation des menus
  if (ev.code === 'Escape' && !ev.repeat) {
    if (repOuvert) { actionRepere('rep-fermer'); return; }
    if (ecran === 'pause') { action('pause'); return; }
    if (ui.querySelector('[data-a="accueil"]') && ecran !== 'fin') { action('accueil'); return; }
    if (ecran === 'fin') { action(J && (J.mode === 'niveau' || J.mode === 'fantome') ? 'niveaux' : 'accueil'); return; }
  }
  if (ecran === 'fin' && S.touches.recommencer.includes(ev.code) && J && (J.mode === 'niveau' || J.mode === 'infini' || J.mode === 'defi') && !ev.repeat) { action('recommencer'); return; }
  // une touche tenue dans un menu : on attend 0,4 s, puis on avance doucement (5 fois par seconde), jamais au rythme du clavier
  if (/^(Arrow|Key[WASD]$)/.test(ev.code)) {
    const now = performance.now();
    if (!ev.repeat) { menuRep.debut = now; menuRep.der = now; }
    else { if (now - menuRep.debut < 400 || now - menuRep.der < 190) { ev.preventDefault(); return; } menuRep.der = now; }
  }
  const dirs = { ArrowDown: [0, 1], KeyS: [0, 1], ArrowUp: [0, -1], KeyW: [0, -1], ArrowRight: [1, 0], KeyD: [1, 0], ArrowLeft: [-1, 0], KeyA: [-1, 0] };
  const el = document.activeElement;
  // champ de texte : on écrit normalement ; haut/bas (ou Tab) en sortent, Entrée valide, Échap en sort
  if (el && el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'search' || !el.getAttribute('type'))) {
    if (ev.code === 'ArrowUp' || ev.code === 'ArrowDown') { ev.preventDefault(); naviguer(dirs[ev.code]); return; }
    if (ev.code === 'Tab') { ev.preventDefault(); suivantTab(ev.shiftKey ? -1 : 1); return; }
    if (ev.code === 'Enter' || ev.code === 'NumpadEnter') { ev.preventDefault(); const cible = el.dataset.entree && ui.querySelector(`[data-a="${el.dataset.entree}"]`); if (cible) cible.click(); return; }
    return;
  }
  if (ev.code === 'Tab') { ev.preventDefault(); suivantTab(ev.shiftKey ? -1 : 1); return; }
  // liste déroulante : gauche/droite changent la valeur, haut/bas changent de ligne, Entrée ne l'ouvre pas (inutile au clavier)
  if (el && el.tagName === 'SELECT' && (ev.code === 'Enter' || ev.code === 'Space' || ev.code === 'NumpadEnter')) { ev.preventDefault(); naviguer([0, 1]); return; }
  // curseurs et listes : gauche/droite changent la valeur, haut/bas changent de ligne
  if (el && (el.type === 'range' || el.tagName === 'SELECT') && (ev.code === 'ArrowLeft' || ev.code === 'ArrowRight')) {
    ev.preventDefault();
    const d = ev.code === 'ArrowRight' ? 1 : -1;
    if (el.type === 'range') el.value = Math.max(+el.min, Math.min(+el.max, +el.value + d * (+el.step || 1)));
    else el.selectedIndex = (el.selectedIndex + d + el.options.length) % el.options.length;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  if (dirs[ev.code]) { ev.preventDefault(); naviguer(dirs[ev.code]); return; }
  if ((ev.code === 'Enter' || ev.code === 'Space') && el) {
    if (el.classList.contains('btn')) { ev.preventDefault(); el.click(); }
    else if (el.type === 'checkbox') { ev.preventDefault(); el.checked = !el.checked; el.dispatchEvent(new Event('input', { bubbles: true })); }
  }
});
const menuRep = { debut: 0, der: 0 };
// navigation dans l'espace : on va au bouton le plus proche dans la direction choisie (grilles, onglets, listes)
function focusables() { return [...ui.querySelectorAll('.btn:not([disabled]), select:not([disabled]), input:not([disabled])')].filter(x => x.offsetParent !== null); }
// Tab : tous les éléments les uns après les autres, dans l'ordre de l'écran
function suivantTab(d) {
  const l = focusables(); if (!l.length) return;
  const k = l.indexOf(document.activeElement), b = l[k < 0 ? 0 : (k + d + l.length) % l.length];
  b.focus(); b.scrollIntoView && b.scrollIntoView({ block: 'nearest' }); SON.bruitMenu('menu');
}
function naviguer([dx, dy]) {
  const liste = focusables();
  if (!liste.length) return;
  const cur = document.activeElement;
  if (!liste.includes(cur)) { liste[0].focus(); return; }
  const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  if (dy) {                                              // haut / bas : la rangée suivante, puis l'élément le plus proche dedans (tout est atteignable)
    const cs = liste.filter(b => b !== cur).map(b => { const r = b.getBoundingClientRect(); return { b, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; })
      .filter(o => dy > 0 ? o.cy > ay + 6 : o.cy < ay - 6);
    if (cs.length) {
      const ry = dy > 0 ? Math.min(...cs.map(o => o.cy)) : Math.max(...cs.map(o => o.cy));
      const b = cs.filter(o => Math.abs(o.cy - ry) < 14).sort((p, q) => Math.abs(p.cx - ax) - Math.abs(q.cx - ax))[0].b;
      b.focus(); b.scrollIntoView && b.scrollIntoView({ block: 'nearest' }); SON.bruitMenu('menu'); return;
    }
  }
  let best = null, bs = Infinity;
  for (let passe = 0; passe < 3 && !best; passe++) {            // 3e passage : n'importe quel bouton dans cette direction (rien d'inaccessible)
    for (const b of liste) {
      if (b === cur) continue;
      const r = b.getBoundingClientRect(), bx = r.left + r.width / 2, by = r.top + r.height / 2;
      // le bord de départ du voisin doit être au-delà du nôtre dans la direction voulue
      const prim = dx > 0 ? r.left - a.right : dx < 0 ? a.left - r.right : dy > 0 ? r.top - a.bottom : a.top - r.bottom;
      if (prim < -4 || (dx ? (bx - ax) * dx : (by - ay) * dy) <= 4) continue;
      // 1er passage : seulement ce qui chevauche notre rangée (ou colonne) ; 2e : le plus proche dans un cône de 45°
      const chev = dx ? Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) : Math.min(a.right, r.right) - Math.max(a.left, r.left);
      const sec = dx ? Math.abs(by - ay) : Math.abs(bx - ax);
      if (passe === 0 && chev <= 2) continue;
      if (passe === 1 && sec > Math.max(prim, 0) + 40) continue;
      const sc = Math.max(prim, 0) + sec * (passe ? 1.5 : 0.3);
      if (sc < bs) { bs = sc; best = b; }
    }
  }
  if (!best) {                                           // au bord : on repart de l'autre côté, dans la même rangée (ou colonne)
    const meme = liste.filter(b => { const r = b.getBoundingClientRect(); return dx ? Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 2 : Math.min(a.right, r.right) - Math.max(a.left, r.left) > 2; });
    const ord = (meme.length > 1 ? meme : liste).slice().sort((p, q) => { const r1 = p.getBoundingClientRect(), r2 = q.getBoundingClientRect(); return dy ? (r1.top - r2.top) * dy : (r1.left - r2.left) * dx; });
    best = ord[0] === cur ? null : ord[0];
  }
  if (best) { best.focus(); best.scrollIntoView && best.scrollIntoView({ block: 'nearest' }); SON.bruitMenu('menu'); }
}
addEventListener('keyup', ev => { tenues.delete(ev.code); });
addEventListener('blur', () => tenues.clear());

// le curseur de la souris disparaît après 2,5 s d'immobilité et revient dès qu'on la bouge
let curseurT = 0;
addEventListener('pointerdown', (ev) => { if (ev.pointerType !== 'mouse') { clearTimeout(curseurT); document.body.classList.remove('sanscurseur'); return; } if (document.body.classList.contains('sanscurseur')) { document.body.classList.remove('sanscurseur'); clearTimeout(curseurT); curseurT = setTimeout(() => document.body.classList.add('sanscurseur'), 2500); } }, true);
addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'mouse') return; document.body.classList.remove('sanscurseur'); clearTimeout(curseurT); curseurT = setTimeout(() => document.body.classList.add('sanscurseur'), 2500); });
// la manette partout hors de la course : menus, réglages, rejeux, éditeur (elle « appuie » sur les touches du clavier)
function toucheVirtuelle(code, o) {
  o = o || {};
  const ev = new KeyboardEvent(o.haut ? 'keyup' : 'keydown', { code, key: code, shiftKey: !!o.maj, ctrlKey: !!o.ctrl, repeat: !!o.repet, bubbles: true, cancelable: true });
  window.dispatchEvent(ev);
}
let manetteRep = 0, manetteRepT = 0;
setInterval(() => {
  const rejeuEnCours = ecran === 'jeu' && J && J.mode === 'fantome';
  if (ecran === 'jeu' && !rejeuEnCours) { manetteNav = 0; return; }
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let b = 0;
  for (const p of pads) {
    if (!p) continue;
    const bt = (i) => p.buttons[i] && p.buttons[i].pressed;
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (bt(13) || ay > 0.5) b |= 1;
    if (bt(12) || ay < -0.5) b |= 2;
    if (bt(15) || ax > 0.5) b |= 16;
    if (bt(14) || ax < -0.5) b |= 32;
    for (const [k, bit] of [[0, 4], [1, 8], [2, 64], [3, 128], [4, 256], [5, 512], [6, 1024], [7, 2048], [8, 4096], [9, 8192]]) if (bt(k)) b |= bit;
  }
  if (attenteManette) {                                     // on attend le nouveau bouton pour une action
    for (const p of pads) if (p) for (let k = 0; k < p.buttons.length; k++) if (p.buttons[k] && p.buttons[k].pressed && !((manetteNav >> 4) & (1 << k))) {
      for (const a in S.manette) if (S.manette[a] === k) S.manette[a] = S.manette[attenteManette];
      S.manette[attenteManette] = k; attenteManette = null; sauver(); reglages(); manetteNav = 0xffff0; return;
    }
    let tous = 0; for (const p of pads) if (p) for (let k = 0; k < Math.min(16, p.buttons.length); k++) if (p.buttons[k] && p.buttons[k].pressed) tous |= 1 << k;
    manetteNav = tous << 4; return;
  }
  if (manetteNav >= 0xffff0) { manetteNav = b; return; }     // juste après un réglage de bouton : on attend qu'il soit relâché
  const pr = b & ~manetteNav, lache = manetteNav & ~b; manetteNav = b;
  // directions, avec répétition quand on les tient (curseur de l'éditeur, listes)
  const dir = b & 51;
  const fl = (bits) => { if (bits & 1) toucheVirtuelle('ArrowDown', { repet: bits === -1 }); if (bits & 2) toucheVirtuelle('ArrowUp'); if (bits & 16) toucheVirtuelle('ArrowRight'); if (bits & 32) toucheVirtuelle('ArrowLeft'); };
  if (pr & 51) { fl(pr & 51); manetteRep = dir; manetteRepT = Date.now() + 400; }
  else if (dir && dir === manetteRep && Date.now() > manetteRepT) { fl(dir); manetteRepT = Date.now() + 190; }
  else if (!dir) manetteRep = 0;
  if (rejeuEnCours) {                                     // rejeu : A pause, ↑ ↓ vitesse, ← → ±5 s, B quitter
    if (pr & 4) toucheVirtuelle('Space');
    if (pr & 8) toucheVirtuelle('Escape');
    return;
  }
  const el = document.activeElement;
  if (pr & 4) { if (el && (el.classList.contains('btn') || el.tagName === 'BUTTON')) el.click(); else if (el && el.type === 'checkbox') el.click(); else naviguer([0, 1]); }
  if (pr & 8) toucheVirtuelle('Escape');
  if (pr & 256) toucheVirtuelle('ArrowLeft');                 // LB / RB : onglet précédent / suivant (quand on est sur les onglets)
  if (pr & 512) toucheVirtuelle('ArrowRight');
}, 40);

/* ---------- Commandes tactiles : joystick à gauche (il apparaît sous le doigt), saut et états à droite ---------- */
const zoneT = document.getElementById('tactile');
function tactileVoulu() {
  const r = S.reglages.tactile || 'auto';
  if (r === 'oui') return true;
  if (r === 'non') return false;
  return ('ontouchstart' in window) || (window.matchMedia && matchMedia('(pointer: coarse)').matches);
}
function majTactile() {
  zoneT.classList.toggle('actif', tactileVoulu());
  zoneT.classList.toggle('cache-jeu', ecran !== 'jeu');
  // seuls les états permis dans ce niveau ont un bouton
  const em = J && J.n ? J.n.emplacements : [0, 1, 2];
  zoneT.querySelectorAll('.t-etat').forEach((el, i) => {
    const p = em[i];
    el.style.display = p !== undefined ? '' : 'none';
    if (p !== undefined) { el.style.setProperty('--c', R.COUL_PHASE[p]); el.textContent = tr(M.NOMS_PHASES[p]).slice(0, 2); }
  });
}
let joyBits = 0, boutonsBits = 0;
function tactiles() {
  const joy = document.getElementById('joyZone'), base = document.getElementById('joyBase'), bout = document.getElementById('joyBouton');
  let doigt = null, ox = 0, oy = 0;
  const maj = () => { tactile.bits = joyBits | boutonsBits; };
  const bouge = (x, y) => {
    const r = base.offsetWidth / 2, dx = x - ox, dy = y - oy, l = Math.hypot(dx, dy), k = l > r ? r / l : 1;
    bout.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    joyBits = 0;
    if (l > r * 0.28) {
      const nx = dx / l, ny = dy / l;
      if (nx < -0.38) joyBits |= M.E.G; if (nx > 0.38) joyBits |= M.E.D;
      if (ny < -0.45) joyBits |= M.E.H; if (ny > 0.45) joyBits |= M.E.B;
    }
    maj();
  };
  joy.addEventListener('pointerdown', ev => {
    ev.preventDefault(); SON.demarrer(); doigt = ev.pointerId; joy.setPointerCapture(doigt);
    const zr = joy.getBoundingClientRect();
    ox = ev.clientX; oy = ev.clientY;
    base.style.left = (ox - zr.left) + 'px'; base.style.top = (oy - zr.top) + 'px';
    bouge(ev.clientX, ev.clientY);
  });
  joy.addEventListener('pointermove', ev => { if (ev.pointerId === doigt) bouge(ev.clientX, ev.clientY); });
  const lache = ev => { if (ev.pointerId !== doigt) return; doigt = null; joyBits = 0; bout.style.transform = ''; maj(); };
  joy.addEventListener('pointerup', lache); joy.addEventListener('pointercancel', lache);
  zoneT.querySelectorAll('[data-b]').forEach(el => {
    const b = +el.dataset.b;
    el.addEventListener('pointerdown', ev => { ev.preventDefault(); SON.demarrer(); el.setPointerCapture(ev.pointerId); el.classList.add('on'); boutonsBits |= b; maj(); });
    const fin = () => { el.classList.remove('on'); boutonsBits &= ~b; maj(); };
    el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin); el.addEventListener('lostpointercapture', fin);
  });
  zoneT.querySelectorAll('[data-p]').forEach(el => el.addEventListener('pointerdown', ev => { ev.preventDefault(); action(el.dataset.p); }));
  majTactile();
  setInterval(majTactile, 300);
}

/* ---------- Démarrage ---------- */
R.init(document.getElementById('jeu'));
R.accessibilite(S.reglages);
appliquerApparence();
appliquerSon();

tactiles();
accueil();
SON.demarrer();                                         // la musique du menu démarre tout de suite (sinon au premier geste)
requestAnimationFrame(boucle);
window.Jeu = { SUCCES, RANGS, LISTE, S, DEFIS, defiDuJour, cleJour, get J() { return J; }, lancerNiveau, regarder, lancerCourse, pas, action,
  test: { lancerDefiLong, lancerSurvie, voirVideo, varianteDefi, typeDefi, dessiner, finSurvie, get dernieres() { return dernieresParties; }, envoyerBulle, recevoirBulle, ajuster, get ecran() { return ecran; }, get FL() { return FL; } } };   // pour les essais automatiques
if (MUET) console.log('Phase : son coupé (?muet)');
})();
