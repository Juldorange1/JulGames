/* Le grand coffre du mode Spectacle : univers, musiques et habillages du jeu à débloquer (seulement des données).
   r : rareté (0 courant, 1 rare, 2 épique, 3 légendaire, 4 mythique : donné par le niveau « niv », jamais par un coffre). */
(function () {
  'use strict';
  // id, symbole, nom, rareté, cases claires, cases foncées, ciel (haut, milieu, bas), couleurs, particule, mouvement, relief, visiteur, musique,
  // objets posés au sol, objets dans le ciel, astre [couleur, x, y, taille]
  const U = (id, sym, nom, r, claire, foncee, fond, cols, part, mvt, decor, visite, mus, sol, ciel, astre) => ({ c: 1, id, sym, nom, r, claire, foncee, fond, cols, part, mvt, decor, visite, mus, sol, ciel, astre });
  const univers = [
    U('desert', '🏜', 'Grand désert', 0, '#f0dcae', '#b07a45', ['#3d7ab8', '#f0c890', '#e0a860'], ['#ffe0a0', '#ffb860', '#fff2d0', '#e89050'], 'lueur', 'flotte', 'collines', '🐪', 'dunes', ['🌵', '🌵', '🐪'], null, ['#fff3c0', 0.1, 0.16, 0.09]),
    U('savane', '🦁', 'Savane', 0, '#efd9a0', '#94763a', ['#e8743a', '#f5b04a', '#7a5a20'], ['#ffd060', '#ff9040', '#fff0b0', '#c8a040'], 'feuille', 'tombe', 'collines', '🦓', 'savane', ['🌳', '🦒', '🐘', '🌾'], null, ['#fff0b0', 0.9, 0.3, 0.12]),
    U('jungle', '🦜', 'Jungle perdue', 0, '#cfe0a8', '#3f7a4a', ['#0c3a24', '#1a5c34', '#0e3018'], ['#8aff8a', '#ffe060', '#ff7a5a', '#a0ffe0'], 'feuille', 'tombe', 'collines', '🐒', 'jungle', ['🌴', '🌿', '🌴', '🪴'], null),
    U('plage', '🏖', 'Plage de rêve', 0, '#fbe8bf', '#4aa3b5', ['#4ab8e8', '#a8e4f0', '#f5dca0'], ['#ffffff', '#ffe080', '#7ae8f0', '#ff9a8a'], 'bulle', 'flotte', 'nu', '⛵', 'plage', ['🌴', '🏖', '🦀', '🐚'], ['☁', '🪁'], ['#fff6c8', 0.88, 0.15, 0.1]),
    U('ferme', '🐄', 'Petite ferme', 0, '#eef0c8', '#7a9a50', ['#7ac0ea', '#c8e8f0', '#8ab860'], ['#ffe070', '#ffffff', '#a8e070', '#ff9a70'], 'plume', 'flotte', 'collines', '🐓', 'ferme', ['🏡', '🐄', '🌻', '🐑'], ['☁'], ['#fff3b0', 0.08, 0.14, 0.08]),
    U('champignons', '🍄', 'Bois des champignons', 0, '#ecd8c8', '#8a4a50', ['#1a1030', '#3a2050', '#2a3a30'], ['#ff8a8a', '#ffe0c0', '#a0ffd0', '#d0a0ff'], 'lueur', 'monte', 'collines', '🐌', 'lutins', ['🍄', '🍄', '🌿', '🍄'], null),
    U('igloo', '🐧', 'Banquise', 0, '#e8f4fa', '#6098b8', ['#4a90c0', '#a8d8f0', '#e0f0fa'], ['#ffffff', '#b0e8ff', '#80c8f0', '#e0e0ff'], 'flocon', 'tombe', 'montagnes', '🐻‍❄️', 'banquise', ['🐧', '🐧', '🧊', '⛄'], ['☁']),
    U('foire', '🎡', 'Fête foraine', 0, '#f8dcc0', '#a04868', ['#140a30', '#402060', '#803060'], ['#ff6080', '#ffe060', '#60d0ff', '#a0ff80'], 'etoile', 'scintille', 'nu', '🎠', 'foire', ['🎡', '🎪', '🎠', '🍿'], ['🎈', '🎈', '🎆']),
    U('verger', '🍎', 'Verger d’été', 0, '#f0ecc0', '#8a9a3a', ['#60b0e0', '#d0ecd0', '#90c060'], ['#ff7060', '#ffe070', '#a0e060', '#ffffff'], 'petale', 'tombe', 'collines', '🐝', 'ferme', ['🌳', '🧺', '🌳', '🍎'], ['☁']),
    U('biblio', '📚', 'Vieille bibliothèque', 0, '#ead6ac', '#7a4f30', ['#1a100a', '#3a2414', '#5a3a20'], ['#ffd890', '#ffb060', '#fff0d0', '#c89060'], 'lueur', 'monte', 'rayonnages', '🦉', 'biblio', ['🕯', '📚', '🪑', '📖'], null),
    U('pyramides', '🔺', 'Nuit des pyramides', 1, '#f0d898', '#8a6a90', ['#100a30', '#4a2a5a', '#c07a40'], ['#ffd870', '#ffffff', '#d0a0ff', '#ffb060'], 'etoile', 'scintille', 'pyramides', '🐫', 'dunes', ['🌴', '🐫'], null, ['#fff6d8', 0.9, 0.14, 0.06]),
    U('pirates', '🏴‍☠️', 'Mer des pirates', 1, '#e6d4ac', '#2f6478', ['#102030', '#2a5068', '#0a2838'], ['#ffe090', '#80d8e8', '#ffffff', '#ff8060'], 'bulle', 'monte', 'vagues', '🦈', 'pirates', ['⛵', '🏝', '⚓', '🦜'], ['☁'], ['#fff3d0', 0.1, 0.16, 0.07]),
    U('farwest', '🤠', 'Far West', 1, '#f0d0a0', '#a0523a', ['#e06a3a', '#f0a860', '#a05030'], ['#ffd080', '#ff8040', '#fff0c0', '#c06030'], 'lueur', 'flotte', 'canyons', '🐎', 'farwest', ['🌵', '🐎', '🏚', '🌵'], null, ['#fff0b8', 0.9, 0.22, 0.1]),
    U('torii', '⛩', 'Porte des esprits', 1, '#f4dcd0', '#a83c34', ['#2a1030', '#803858', '#f0a890'], ['#ffc0c8', '#ffe0a0', '#ffffff', '#ff8070'], 'petale', 'tombe', 'montagnes', '🦊', 'koto', ['⛩', '🏯', '🎋'], null, ['#ffe8d0', 0.88, 0.2, 0.11]),
    U('paris', '🗼', 'Toits de Paris', 1, '#ece0dc', '#6a6a90', ['#1a1a40', '#5a4a80', '#e09a80'], ['#ffe0a0', '#ffb0a0', '#c0c0ff', '#ffffff'], 'lueur', 'scintille', 'ville', '🕊', 'paris', ['🗼', '🌳', '🥐'], ['☁'], ['#fff6e0', 0.1, 0.14, 0.05]),
    U('metropole', '🌆', 'Mégalopole', 1, '#c8d0e0', '#3a4a70', ['#0a0c20', '#20285a', '#7a3a6a'], ['#ffe080', '#80c0ff', '#ff90c0', '#ffffff'], 'carre', 'monte', 'ville', '🚁', 'neonuit', ['🚕', '🏙', '🚦'], null, ['#e8ecff', 0.9, 0.12, 0.05]),
    U('dinos', '🦖', 'Ère des dinosaures', 1, '#e0e0a8', '#5a7a3a', ['#8a4a2a', '#e0904a', '#4a6a30'], ['#ffc060', '#c0ff70', '#ff7040', '#fff0b0'], 'lueur', 'monte', 'montagnes', '🦕', 'jungle', ['🦕', '🌴', '🦖', '🌋'], ['🦅']),
    U('citrouille', '🎃', 'Nuit des citrouilles', 1, '#f0c890', '#5c3a6a', ['#0c0618', '#301848', '#803a20'], ['#ffa030', '#a060ff', '#80ff60', '#ffe0a0'], 'lueur', 'flotte', 'manoir', '🦇', 'frisson', ['🎃', '🎃', '🪦', '🕸'], null),
    U('ruche', '🐝', 'Ruche dorée', 1, '#ffeaa0', '#c08a20', ['#5a3a08', '#a87018', '#e0a830'], ['#ffe060', '#ffb020', '#fff6c0', '#c07a10'], 'g🐝', 'flotte', 'alveoles', '🐻', 'ruche', ['🌼', '🍯', '🌼'], null),
    U('rock', '🎸', 'Grande scène', 1, '#d8c8e0', '#5a2a5a', ['#08040c', '#2a0a30', '#50104a'], ['#ff40a0', '#40e0ff', '#ffe040', '#ffffff'], 'g🎵', 'monte', 'projecteurs', '🕺', 'rock', ['🎸', '🥁', '🔊', '🎤'], null),
    U('atlantide', '🔱', 'Atlantide', 2, '#c8ece4', '#2a6a80', ['#0a5a78', '#06344e', '#021824'], ['#80ffe8', '#ffe8a0', '#60c0ff', '#ffffff'], 'bulle', 'monte', 'colonnes2', '🐋', 'abysses', ['🏛', '🐙', '🪸', '🐚'], null),
    U('fees', '🧚', 'Royaume des fées', 2, '#f8e0f4', '#9a6ab8', ['#2a1450', '#8a4aa8', '#f0a8d0'], ['#ffc0f0', '#c0ffe8', '#fff0a0', '#c8a0ff'], 'etoile', 'flotte', 'collines', '🧚', 'feerie', ['🏰', '🍄', '🌷', '🦄'], ['🌈']),
    U('dragons', '🐲', 'Nid des dragons', 2, '#e8d0a8', '#7a2c3c', ['#180508', '#581018', '#c04820'], ['#ffb040', '#ff4828', '#ffe8a0', '#a8ff80'], 'lueur', 'monte', 'montagnes', '🐉', 'dragons', ['🥚', '🐲', '💰', '🔥'], null, ['#ff9a5a', 0.1, 0.18, 0.1]),
    U('lune', '🌙', 'Mer de la tranquillité', 2, '#dcdce4', '#6a6c80', ['#020208', '#0c0e1c', '#3c3e50'], ['#ffffff', '#a8c8ff', '#ffe8b0', '#c0c0d8'], 'etoile', 'scintille', 'crateres', '🧑‍🚀', 'apesanteur', ['🚀', '🛰', '🏳'], ['🌍']),
    U('horlogerie', '🕰', 'Palais du temps', 2, '#ecdcb4', '#5a4a6a', ['#14101e', '#342a4a', '#7a5a50'], ['#ffdf90', '#d0b0ff', '#ffffff', '#c89a50'], 'g⏳', 'flotte', 'rouages', '🦉', 'horloge', ['🕰', '⏳', '🕯'], null),
    U('glacier', '🏔', 'Trône de glace', 2, '#e0f0ff', '#5a7ac0', ['#0a1440', '#3a60b0', '#b0e0ff'], ['#ffffff', '#a0e0ff', '#c0b0ff', '#80ffff'], 'flocon', 'tombe', 'cristaux', '🦅', 'glacier', ['🏔', '❄', '👑'], null),
    U('tarots', '🔮', 'Tente de la voyante', 2, '#e8d0e8', '#4a2a78', ['#0c0420', '#30105a', '#6a2a80'], ['#ffd070', '#c080ff', '#70e0ff', '#ffffff'], 'etoile', 'flotte', 'nebuleuse', '🐈‍⬛', 'mystere', ['🔮', '🕯', '🃏', '🐈‍⬛'], ['🌙', '⭐']),
    U('troublack', '⚫', 'Bord du trou noir', 3, '#d8c8f0', '#3c2860', ['#000000', '#0c0420', '#2a0c40'], ['#ff9a40', '#ffe0a0', '#a060ff', '#ffffff'], 'etoile', 'flotte', 'trounoir', '🛸', 'singularite', null, null),
    U('paradis', '☀', 'Cité du soleil', 3, '#fff6d8', '#d09a30', ['#f0b040', '#ffe090', '#fff6d8'], ['#ffffff', '#ffd040', '#ffe8a0', '#ffb060'], 'plume', 'monte', 'colonnes', '🦚', 'soleil', ['🏛', '🌴', '🦚', '⛲'], ['☁', '🕊'], ['#ffffff', 0.5, 0.1, 0.12]),
    U('infini', '♾', 'Salle de l’infini', 3, '#ececff', '#484878', ['#0a0a1c', '#1c1c48', '#0a0a1c'], ['#ffffff', '#a0a0ff', '#ffa0e0', '#a0ffe0'], 'losange', 'scintille', 'echiquiers', '♞', 'eternite', null, ['♛', '♜', '♝', '♞', '♟'])
  ];

  // musiques : voir musique.js pour le sens de chaque réglage
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], HAR = [0, 1, 4, 5, 7, 8, 10], MIX = [0, 2, 4, 5, 7, 9, 10], HMI = [0, 2, 3, 5, 7, 8, 11], PHR = [0, 1, 3, 5, 7, 8, 10];
  const PEN = [0, 2, 4, 7, 9], PMI = [0, 3, 5, 7, 10], JAP = [0, 1, 5, 7, 8], BLU = [0, 3, 5, 6, 7, 10], TON = [0, 2, 4, 6, 8, 10];
  const T = (sym, nom, rar, b, r, g, m, p, n, a, l, bs, pc, s) => ({ c: 1, sym, nom, rar, b, r, g, m, p, n, a, l, bs, pc, s: s || 0 });
  const musiques = {
    dunes: T('🐪', 'Mirage', 0, 82, 48, HAR, HAR, [0, 0, 1, 0, 6, 1, 0, 0], 'grave', ['koto', '0..2..0.3..2..1.'], ['flute', 0.45], 'x.....x...x.....', 1),
    savane: T('🥁', 'Grandes herbes', 0, 104, 50, MIX, PEN, [0, 6, 3, 0], 'doux', ['marimba', '0.20.3.20.2.03.2'], ['marimba', 0.5], 'x..x..x.x...x...', 2),
    jungle: T('🦜', 'Canopée', 0, 98, 47, DOR, PMI, [0, 0, 3, 6], '', ['marimba', '0..30.2.0..30.1.'], ['sifflet', 0.35], 'x..x....x..x....', 2),
    plage: T('🏝', 'Sable chaud', 0, 90, 53, MAJ, PEN, [0, 3, 0, 4], 'doux', ['pince', '..2.3...2.3..2..'], ['marimba', 0.45], 'x.....x.x.......', 2, 0.14),
    ferme: T('🌻', 'Dimanche au pré', 0, 108, 55, MAJ, MAJ, [0, 3, 4, 0, 0, 3, 4, 0], '', ['pince', '0.2.1.2.0.2.1.2.'], ['accordeon', 0.4], 'x...x...x...x...', 1),
    lutins: T('🍄', 'Ronde des lutins', 0, 118, 57, DOR, PMI, [0, 6, 0, 3], '', ['pince', '0.3.2.3.1.3.2.3.'], ['sifflet', 0.5], 'x.......x.......', 1),
    banquise: T('🐧', 'Glissade', 0, 86, 58, LYD, PEN, [0, 1, 0, 4], 'large', ['cloche', '0.2.3.2.0.2.3.1.'], ['marimba', 0.4], 'x.......x.......', 1),
    foire: T('🎠', 'Manège', 1, 126, 53, MAJ, MAJ, [0, 4, 4, 0, 3, 0, 4, 0], '', ['accordeon', '0...2...3...'], ['orgue', 0.55], 'x...........', 1),
    biblio: T('📖', 'Pages tournées', 0, 68, 50, MAJ, PEN, [0, 2, 5, 3, 1, 4, 0, 0], 'corde', ['piano', '0..1..2..3..2..1'], ['piano', 0.3], 'x...............', 0),
    pirates: T('⚓', 'Chanson de bord', 1, 116, 45, MIN, MIN, [0, 6, 0, 4, 0, 6, 4, 0], '', ['accordeon', '0.2.0.2.3.2.'], ['accordeon', 0.5], 'x.....x.....', 2),
    farwest: T('🤠', 'Soleil couchant', 1, 88, 45, MIN, PMI, [0, 2, 6, 0], 'grave', ['pince', '0...2.3.0...3.2.'], ['sifflet', 0.38], 'x...x..xx...x...', 1),
    koto: T('⛩', 'Jardin de pierres', 1, 66, 50, MIN, JAP, [0, 5, 0, 3], 'large', ['koto', '0.....2...3.....'], ['koto', 0.45], 'x...............', 0),
    paris: T('🥐', 'Rue pavée', 1, 138, 52, MIN, HMI, [0, 3, 4, 0, 5, 3, 4, 4], '', ['accordeon', '0...2...2...'], ['accordeon', 0.5], 'x...........', 1),
    neonuit: T('🌆', 'Dernier métro', 1, 92, 43, MIN, PMI, [0, 5, 2, 6], 'synthe', ['synthe', '0.3.2.3.0.3.2.1.'], ['cuivre', 0.25], 'x..x..x.x..x..x.', 2),
    frisson: T('🎃', 'Pas dans le couloir', 1, 84, 45, HMI, HMI, [0, 5, 4, 0], 'grave', ['clavecin', '0..2..3..2..0.1.'], ['orgue', 0.35], 'x.......x.......', 1),
    ruche: T('🐝', 'Vol des abeilles', 1, 132, 57, MAJ, MAJ, [0, 4, 5, 3], '', ['pince', '0121232321210121'], ['sifflet', 0.45], 'x.......x.......', 1),
    rock: T('🎸', 'Rappel !', 1, 128, 40, MIX, BLU, [0, 0, 3, 0, 4, 3, 0, 4], '', ['synthe', '0.0.2.0.3.0.2.0.'], ['cuivre', 0.5], 'x.x.x.x.x.x.x.x.', 2),
    abysses: T('🔱', 'Cité engloutie', 2, 56, 41, PHR, JAP, [0, 1, 0, 5], 'voix', ['cloche', '0.......2.......'], ['voix', 0.3], 'x...............', 0),
    feerie: T('🧚', 'Poussière de fée', 2, 100, 60, LYD, MAJ, [0, 1, 4, 5], 'large', ['harpe', '0123212301232123'], ['cloche', 0.4], 'x...............', 0),
    dragons: T('🐲', 'Ailes de feu', 2, 110, 38, HMI, HMI, [0, 5, 3, 4], 'corde', ['corde', '0...0...2...1...'], ['cuivre', 0.45], 'x..x..x.x..x..x.', 2),
    apesanteur: T('🛰', 'Apesanteur', 2, 50, 50, LYD, TON, [0, 1, 0, 1], 'large', ['cloche', '0.........3.....'], ['flute', 0.25], 'x...............', 0),
    horloge: T('🕰', 'Tic, tac', 2, 120, 50, MIN, PMI, [0, 3, 6, 2, 5, 1, 4, 0], 'doux', ['marimba', '0.2.0.2.0.3.0.3.'], ['cloche', 0.4], 'x.......x.......', 1),
    glacier: T('❄', 'Couronne de givre', 2, 62, 46, MIN, PEN, [0, 5, 2, 4], 'voix', ['harpe', '0..1..2..3..2..1'], ['corde', 0.3], 'x...............', 0),
    mystere: T('🔮', 'Les cartes parlent', 2, 78, 45, HMI, HMI, [0, 1, 4, 0], 'grave', ['koto', '0..3..2.0..1..2.'], ['flute', 0.42], 'x.....x.x.......', 1),
    samba: T('🪇', 'Carnaval', 0, 116, 48, MAJ, PEN, [0, 5, 1, 4], '', ['marimba', '0.2.30.2.3.20.3.'], ['cuivre', 0.4], 'x..x..x.x..x..x.', 2),
    blues: T('🎺', 'Blues du roque', 1, 80, 43, MIX, BLU, [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4], 'doux', ['piano', '0..2..3.0..2..3.'], ['cuivre', 0.42], 'x...x...x...x...', 2, 0.32),
    marche: T('🎖', 'Marche des pions', 0, 104, 48, MAJ, MAJ, [0, 4, 0, 3, 0, 4, 4, 0], '', ['cuivre', '0...2...0...3...'], ['sifflet', 0.5], 'x...x...x...x...', 2),
    berceuse: T('🧸', 'Berceuse', 0, 72, 60, MAJ, PEN, [0, 3, 0, 4], 'doux', ['cloche', '0...2...3...'], ['cloche', 0.45], 'x...........', 0),
    fugue: T('🎼', 'Petite fugue', 2, 92, 45, HMI, HMI, [0, 4, 0, 3, 6, 2, 4, 0], '', ['orgue', '0.1.2.1.3.2.1.2.'], ['orgue', 0.6], 'x...x...x...x...', 0),
    singularite: T('⚫', 'Horizon', 3, 54, 36, PHR, PMI, [0, 1, 5, 0], 'grave', ['synthe', '0..3..2..1..3..2'], ['voix', 0.3], 'x.......x.......', 1),
    soleil: T('☀', 'Hymne au soleil', 3, 84, 48, MAJ, MAJ, [0, 4, 5, 3, 0, 3, 4, 0], 'corde', ['harpe', '0.1.2.3.2.3.2.1.'], ['cuivre', 0.45], 'x.......x.......', 1),
    eternite: T('♾', 'Partie éternelle', 3, 74, 45, DOR, PMI, [0, 3, 6, 2, 5, 1, 4, 0], 'voix', ['piano', '0.2.3.2.1.2.3.2.'], ['corde', 0.4], 'x.......x.......', 1),
    tango: T('🌹', 'Tango des dames', 1, 118, 45, HMI, HMI, [0, 0, 4, 4, 3, 0, 4, 0], '', ['accordeon', '0...0...0..23...'], ['corde', 0.5], 'x...x...x...x...', 1),
    nuages: T('☁', 'Tête en l’air', 0, 64, 55, MAJ, PEN, [0, 4, 3, 4], 'large', ['harpe', '0...1...2...3...'], ['flute', 0.3], 'x...............', 0)
  };

  // habillages du jeu entier : couleurs [fond, fond des panneaux, boutons, bords, accent, accent foncé], décor vivant du menu, symboles des trois cartes
  const H = (id, sym, nom, r, v, u, ic, info) => ({ c: 1, id, sym, nom, r, v, u, ic, info });
  const menus = [
    { id: 'classique', sym: '♟', nom: 'Classique', r: 0, info: 'L’apparence d’origine, sobre.' },
    H('foret', '🌲', 'Cabane en forêt', 0, ['#101a14', '#17241c', '#1f3026', '#2f4a3a', '#a8e07a', '#6fae45'], 'foret', ['🪵', '🏹', '🦉'], 'Tout le jeu prend les couleurs du sous-bois.'),
    H('ocean', '🐚', 'Cabine du capitaine', 0, ['#0a1620', '#10222f', '#173042', '#27506a', '#6fd8f0', '#3a9ec0'], 'ocean', ['🗺', '⚓', '🧭'], 'Un hublot sur le grand bleu.'),
    H('automne', '🍁', 'Coin du feu', 0, ['#1c120c', '#281a12', '#352318', '#5a3a26', '#ffae5a', '#d07a2a'], 'automne', ['🧺', '🔥', '🌰'], 'Chaud comme une soirée d’octobre.'),
    H('bonbon', '🍬', 'Confiserie', 0, ['#24132a', '#321b3a', '#44264e', '#6e3f7a', '#ff9ad0', '#d860a4'], 'bonbon', ['🍩', '🍭', '🧁'], 'Sucré du sol au plafond.'),
    H('neige', '⛄', 'Boule à neige', 0, ['#0f1828', '#17243a', '#20324e', '#37557c', '#bfe4ff', '#7ab0dc'], 'neige', ['🎁', '🛷', '⛄'], 'La neige tombe sur le menu.'),
    H('cerisier', '🌸', 'Maison de thé', 1, ['#22131c', '#301c28', '#402636', '#6a4058', '#ffb0cc', '#d87498'], 'cerisier', ['📜', '🍵', '🎎'], 'Pétales et calme.'),
    H('neon', '🕶', 'Borne néon', 1, ['#0a0616', '#140c28', '#1e123c', '#4a2a86', '#ff4ae0', '#a81ec0'], 'neon', ['💾', '🕹', '👾'], 'Tout le jeu clignote doucement dans la nuit.'),
    H('desert', '🐫', 'Caravane', 1, ['#1e150a', '#2c2012', '#3c2c1a', '#6a4e2c', '#ffcf70', '#d09a34'], 'desert', ['🏺', '🗡', '🔎'], 'Le menu au milieu des dunes.'),
    H('volcan', '🌋', 'Forge du volcan', 1, ['#1a0a08', '#28110d', '#391813', '#6a2a1e', '#ff8a3a', '#d8501a'], 'volcan', ['⚒', '⚔', '🔥'], 'Étincelles et lave.'),
    H('pirates', '🦜', 'Auberge des pirates', 1, ['#0c1a20', '#15272e', '#1f363e', '#38606c', '#ffd680', '#c89a3a'], 'pirates', ['🗺', '🏴‍☠️', '💰'], 'La carte au trésor est à gauche.'),
    H('manoir', '🕯', 'Salon hanté', 1, ['#100a1a', '#1a1228', '#261a3a', '#48326a', '#c8a0ff', '#8a5ad0'], 'manoir', ['📕', '👻', '🗝'], 'Ne te retourne pas.'),
    H('palais', '👑', 'Cour royale', 2, ['#181006', '#261a0c', '#362612', '#6e5222', '#ffdc80', '#d8a430'], 'palais', ['📜', '👑', '💎'], 'De l’or jusque sur les boutons.'),
    H('galaxie', '🚀', 'Poste de pilotage', 2, ['#080614', '#110d24', '#1a1536', '#3a3070', '#a8b0ff', '#6a70e8'], 'galaxie', ['🛰', '🚀', '🪐'], 'Les étoiles derrière la vitre.'),
    H('code', '💻', 'Terminal secret', 2, ['#020804', '#061208', '#0a1c0e', '#1a4a28', '#5aff8a', '#22b050'], 'code', ['🗄', '▶', '🔐'], 'Accès autorisé.'),
    H('fees', '🧚', 'Livre de contes', 2, ['#1e102c', '#2b193e', '#3a2452', '#62408a', '#ffc8f4', '#d080d8'], 'fees', ['📖', '🦄', '✨'], 'Il était une fois un roi, une dame et deux tours.'),
    H('estampe', '🎋', 'Atelier d’estampes', 2, ['#1c1814', '#28231d', '#363029', '#5c5246', '#ff7a66', '#c8392e'], 'estampe', ['🖼', '🖌', '🎋'], 'Encre noire et soleil rouge.'),
    H('eclipse', '🌘', 'Ordre de l’éclipse', 3, ['#0a0406', '#160a0c', '#241214', '#5a2a1e', '#ffc060', '#e07020'], 'eclipse', ['🌒', '🌑', '🌕'], 'Réservé aux plus patients.'),
    H('olympe', '⚡', 'Table des dieux', 3, ['#141a2c', '#1e2740', '#2a3656', '#54689c', '#fff0b0', '#e0b850'], 'olympe', ['📜', '⚡', '🏺'], 'On joue au-dessus des nuages.'),
    H('infini', '♾', 'Maître de l’infini', 3, ['#0c0c1c', '#15152c', '#20203e', '#48488a', '#e0d8ff', '#a898ff'], 'infini', ['♜', '♛', '♞'], 'L’habillage le plus rare du jeu.')
  ];
  // mythes : [niveau, univers…, habillage…]. Ne jamais changer un identifiant (sauvegardes).
  const MYTHES = [
    [10, ['marees', '🪼', 'Lagune des lumières', 4, '#c4f0ee', '#2c5c94', ['#04122c', '#0a3a66', '#0e6a80'], ['#7affea', '#8ab0ff', '#ff9ae8', '#ffffff'], 'bulle', 'monte', 'coraux', '🐳', 'ocean', ['🪼', '🪸', '🪼', '🐚'], null, null], [['#061424', '#0b2036', '#12304c', '#215a80', '#7affea', '#2fb8c8'], 'marees', ['🐚', '🪼', '🔱'], 'La mer s’éclaire quand tu joues.']],
    [15, ['opera', '🎭', 'Opéra de minuit', 4, '#f2d8c4', '#7c2436', ['#12040a', '#3c0c1a', '#7a1c2c'], ['#ffd98a', '#ff6a80', '#fff2dc', '#d89a50'], 'g🎵', 'monte', 'projecteurs', '🦢', 'choeur', ['🎭', '🎻', '🕯', '🎻'], null, null], [['#16060a', '#240b12', '#36121c', '#702838', '#ffd98a', '#c8923a'], 'opera', ['🎼', '🎭', '🗝'], 'Le rideau se lève à chaque partie.']],
    [20, ['samourai', '🗡', 'Lune du samouraï', 4, '#efe0d4', '#4c4468', ['#0c0a1e', '#3a1c38', '#a83a3a'], ['#ff8a8a', '#ffe8d0', '#c0b0ff', '#ffffff'], 'petale', 'tombe', 'montagnes', '🐅', 'koto', ['⛩', '🎋', '🗡', '🏯'], null, ['#ffe9d8', 0.86, 0.2, 0.16]], [['#120c1a', '#1d1428', '#2b1e3a', '#5c3a5c', '#ff9a8a', '#c84a4a'], 'samourai', ['📜', '🗡', '🐅'], 'Une seule coupe, au bon moment.']],
    [25, ['titans', '🔨', 'Forge des titans', 4, '#e8ccb0', '#6c3424', ['#0e0604', '#4a1a0a', '#e0641c'], ['#ffc04a', '#ff6a20', '#fff0c0', '#ff3a2a'], 'lueur', 'monte', 'canyons', '🐂', 'volcan', ['⚒', '🔥', '🗿', '⛓'], null, ['#ffb04a', 0.5, 0.2, 0.14]], [['#160a06', '#24110a', '#361a10', '#7a3a1c', '#ffb84a', '#e0641c'], 'titans', ['⚒', '🛡', '🔥'], 'Le sol tremble, l’enclume répond.']],
    [30, ['licorne', '🦄', 'Prairie arc-en-ciel', 4, '#fdeefa', '#a070c8', ['#8a6ae0', '#f0a0d8', '#fff0c8'], ['#ff9ad8', '#9ae8ff', '#fff08a', '#c0ffb0'], 'etoile', 'flotte', 'arc', '🦄', 'feerie', ['🦄', '🌷', '🏰', '🌷'], ['☁', '🌟'], null], [['#22143a', '#30204e', '#432e68', '#7858a8', '#ffc0f0', '#c87af0'], 'licorne', ['🌈', '🦄', '💖'], 'Doux, mais terriblement rare.']],
    [35, ['phenix', '🐦‍🔥', 'Nid du phénix', 4, '#fbe0b4', '#a03c30', ['#2a0610', '#a02818', '#ffb040'], ['#ffe070', '#ff7a30', '#ffffff', '#ff4a6a'], 'plume', 'monte', 'eclipse', '🐦‍🔥', 'dragons', ['🔥', '🥚', '🔥'], null, null], [['#1c080a', '#2c0e10', '#421618', '#8a3020', '#ffd060', '#ff6a2a'], 'phenix', ['🪶', '🐦‍🔥', '🥚'], 'Il renaît à chaque nouvelle partie.']],
    [40, ['yggdrasil', '🌳', 'Arbre-monde', 4, '#d8ecc0', '#3c6a5c', ['#041a1e', '#0e4a3c', '#7ac070'], ['#c8ff8a', '#8affd8', '#fff6b0', '#ffffff'], 'feuille', 'flotte', 'aurore', '🐿', 'lutins', ['🌳', '🦌', '🌿', '🐺'], ['✨', '✨'], null], [['#08181a', '#0e2624', '#163834', '#2e6a5a', '#c8ff8a', '#5ac07a'], 'yggdrasil', ['🌿', '🌳', '🪵'], 'Ses racines touchent tous les univers.']],
    [45, ['mecanique', '🤖', 'Cœur de la machine', 4, '#cfd8e4', '#3c5a72', ['#04080c', '#0c2432', '#1c5a6a'], ['#5affff', '#ffb04a', '#ffffff', '#8a9aff'], 'carre', 'scintille', 'rouages', '🤖', 'neonuit', ['🤖', '🔩', '⚙', '🔋'], null, ['#5affff', 0.5, 0.16, 0.07]], [['#060c12', '#0c161e', '#14232e', '#2a5468', '#5affff', '#1ea8c0'], 'mecanique', ['💾', '🤖', '🧠'], 'Cent mille engrenages, une seule pensée.']],
    [50, ['pharaon', '🐍', 'Trésor du pharaon', 4, '#fae6a8', '#2c4a8c', ['#06081e', '#1c2a6a', '#d8a030'], ['#ffd84a', '#5a8aff', '#ffffff', '#40d8b0'], 'jeton', 'scintille', 'pyramides', '🦅', 'dunes', ['🏺', '🐈', '🔱', '🏺'], null, ['#fff0b0', 0.1, 0.15, 0.08]], [['#0a0e26', '#121838', '#1c2450', '#3c4c9a', '#ffd84a', '#d09a20'], 'pharaon', ['🏺', '👁', '🐍'], 'Cinq mille ans d’or sous le sable.']],
    [55, ['aurorale', '🐺', 'Meute des aurores', 4, '#dcf0f4', '#3c5488', ['#020814', '#0c2a48', '#2a7a80'], ['#8affd0', '#c8a0ff', '#ffffff', '#8ad0ff'], 'flocon', 'tombe', 'aurore', '🐺', 'glacier', ['🐺', '🏔', '🐺', '🛷'], ['🌙'], null], [['#060e1c', '#0c182c', '#142642', '#2c5480', '#8affd0', '#3ac0a8'], 'aurorale', ['🐾', '🐺', '❄'], 'Elle ne chante que pour les patients.']],
    [60, ['neant', '🕳', 'Palais du néant', 4, '#dcd0f0', '#2a1a4c', ['#000000', '#12041e', '#3a0a4a'], ['#e070ff', '#ffffff', '#7050ff', '#ff70b0'], 'losange', 'flotte', 'trounoir', '👁', 'singularite', ['🗿', '🕯', '🗿'], null, null], [['#08040e', '#110a1c', '#1c112e', '#4a2a70', '#e898ff', '#9a40e0'], 'neant', ['🕳', '👁', '🌀'], 'Même la lumière y perd la partie.']],
    [65, ['genese', '🌟', 'Naissance des étoiles', 4, '#ffffff', '#6a5ab8', ['#0a0428', '#5a1e8a', '#ff90b0'], ['#ffffff', '#ffe080', '#ff90e0', '#80e0ff'], 'etoile', 'scintille', 'nebuleuse', '🐉', 'eternite', ['♚', '♛'], ['🌟', '🪐', '🌠'], ['#ffffff', 0.5, 0.2, 0.12]], [['#0e0824', '#180f38', '#251850', '#5c40a8', '#ffffff', '#ffb0e8'], 'genese', ['🌠', '🌟', '♾'], 'Le dernier mythe. Tout a commencé ici.']]
  ];
  for (const [niv, u, n] of MYTHES) { univers.push(Object.assign(U(...u), { niv })); menus.push(Object.assign(H(u[0], u[1], u[2], 4, ...n), { niv })); }
  // parchemins : chacun ouvre cinq problèmes secrets (js/problemes-secrets.js), du plus abordable au plus dur
  const noms = ['du vagabond', 'de la tour penchée', 'du moine', 'des deux fous', 'du passeur', 'de la reine oubliée', 'du vieux phare', 'de l’alchimiste', 'du roi nu', 'de la forêt noire', 'du sphinx', 'des sept pas', 'de l’astronome', 'du condamné', 'de la source', 'du forgeron', 'du masque', 'de minuit', 'du dernier pion', 'de l’éternité'];
  const P = window.PROBLEMES_SECRETS || [], n = Math.min(noms.length, Math.floor(P.length / 5));
  P.length = n * 5; P.forEach((x, i) => { x.lot = 1 + Math.floor(i / 5); });
  const secrets = noms.slice(0, n).map((x, i) => ({ c: 1, id: String(i + 1), sym: '📜', nom: 'Parchemin ' + x, r: Math.min(3, Math.floor(i / n * 4)), info: 'Cinq problèmes inédits : peu de pièces, et un mat à trouver au plus court.' }));
  window.Tresors = { univers, musiques, menus, secrets };
})();
