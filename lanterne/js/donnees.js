/* Armes, monstres, lieux, modes, difficultés, succès */
'use strict';
/* icônes : tracés 24×24, dessinés aussi bien dans les menus que dans le jeu */
const ICO = {
  dagues: 'M4 4l9 9M11 15l4-4M13 13l5 5M20 4l-9 9M13 15l-4-4M11 13l-5 5',
  epee: 'M20 3l-1 5L9.500 17.500l-3-3L16 4zM5 13l6 6M7.500 16.500L3.500 20.500',
  lance: 'M4 20L15 9M13 7l7-4-4 7-3-0zM7 14l3 3',
  marteau: 'M8 4h11v7H8zM12 11L5 21M8 7H5',
  arc: 'M6 3c11 1 14 4 15 15M6 3l15 15M3 21L13 11M3 21h4M3 21v-4',
  ricochet: 'M3 6l7 12 5-11 6 9M21 16l-1-4M21 16l-4-1',
  boomerang: 'M4 20C4 10 10 4 20 4l-1 5C13 9 9 13 9 19z',
  foudre: 'M13 2L5 13h6l-2 9 9-12h-6z',
  flammes: 'M12 22c-4 0-7-2.500-7-6.500C5 11 9 9 9 4c4 2 5 5 5 7 1-.5 1.500-1.500 1.500-3 2 2 3.500 4.500 3.500 7.500 0 4-3 6.500-7 6.500z',
  bombes: 'M10 21a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM14 8l3-3M17 5l2 1M17 5l0-3M17 5l3-1',
  chaine: 'M4 4c4 0 4 5 8 5M12 9c4 0 2 5 5 6M17 15v5M17 20c-3 0-4-2-4-3M17 20c3 0 4-2 4-3',
  bouclier: 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6zM12 7v9M8.500 11h7',
  lanterne: 'M8 8h8l1.500 11h-11zM9 8c0-4 6-4 6 0M6 21.500h12M12 11.500c2 2 1.500 4.500 0 4.500s-2-2.500 0-4.500',
  huile: 'M12 3c4 5 6 8 6 11.500a6 6 0 0 1-12 0C6 11 8 8 12 3zM9.500 15a2.500 2.500 0 0 0 2.500 2.500',
  coeur: 'M12 20.500C5 15 3 12 3 8.500 3 5.500 5.500 4 7.500 4 9.500 4 11 5 12 7c1-2 2.500-3 4.500-3C18.500 4 21 5.500 21 8.500c0 3.500-2 6.500-9 12z',
  or: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8l3 4-3 4-3-4z',
  fusee: 'M12 2v6M5 5l4 4M19 5l-4 4M12 12v10M9.500 12h5M4 12h2M18 12h2',
  balise: 'M12 3l5 9-5 9-5-9zM3 12h2M19 12h2M12 9v6',
  sceau: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7l4.500 8h-9z',
  porte: 'M5 21V10a7 7 0 0 1 14 0v11zM12 21V9M9 14h.01M15 14h.01',
  descente: 'M4 4h5v5h5v5h5v6M19 20l-3-3M19 20l3-3',
  fuite: 'M13 4a2 2 0 1 0 .01 0M7 11l4-3 4 3 4 0M12 9l-1 6 4 2 1 5M11 15l-3 2-4-1',
  pillage: 'M8 8h8l3 9c.5 3-1 4-3 4H8c-2 0-3.500-1-3-4zM8 8L7 4h10l-1 4M12 12v5M10 14.500h4',
  veillee: 'M12 3a9 9 0 0 1 9 9M21 12a9 9 0 0 1-9 9M12 21a9 9 0 0 1-9-9M3 12a9 9 0 0 1 9-9M12 9c2 2 1.500 5 0 5s-2-3 0-5',
  jour: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M12 13v4M10 15h4',
  tuto: 'M3 6l9-3 9 3-9 3zM7 8v6c3 2 7 2 10 0V8M21 6v7',
  joueur: 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 4-7 8-7s8 2 8 7',
  crane: 'M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14zM9 11h.01M15 11h.01M12 14v2',
  flamme: 'M12 21c-4 0-6-2.500-6-6 0-4 4-6 4-11 5 3 8 7 8 11 0 3.500-2 6-6 6z',
  esquive: 'M3 8h10M3 12h7M3 16h10M14 5l7 7-7 7',
  chrono: 'M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10v4l3 2M10 2.500h4',
  profondeur: 'M12 3v17M6 14l6 6 6-6M4 5h4M16 5h4',
  carte: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  succes: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 4 1.500 5 3 5M17 5h3c0 4-1.500 5-3 5M12 14v4M8 21h8M9 18h6',
  reglages: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  livre: 'M12 6C10 4.500 7 4 3 4.500V19c4-.5 7 0 9 1.500 2-1.500 5-2 9-1.500V4.500c-4-.5-7 0-9 1.500zM12 6v14',
  toile: 'M12 2v20M2 12h20M5 5l14 14M19 5L5 19M12 7l4 1.500L17 12l-1.500 4L12 17l-3.500-1L7 12l1.500-3.500z',
  oeil: 'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  goutte: 'M3 8c3-3 6 3 9 0s6 3 9 0M3 14c3-3 6 3 9 0s6 3 9 0M3 20c3-3 6 3 9 0s6 3 9 0',
  cristal: 'M12 2l6 7-6 13L6 9zM6 9h12M12 2l-2 7 2 13 2-13z',
  roue: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v3M12 19v3M2 12h3M19 12h3M12 9v3l2 2',
  lune: 'M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10z',
  voute: 'M3 21V11a9 9 0 0 1 18 0v10M8 21v-9a4 4 0 0 1 8 0v9M3 21h18',
  cornes: 'M3 3c0 5 2 7 5 7M21 3c0 5-2 7-5 7M8 10h8l-1 8-3 3-3-3zM10 13h.01M14 13h.01',
  robot: 'M5 9h14v10H5zM12 9V5M12 3.500v.01M9 13v2M15 13v2M2.500 12v4M21.500 12v4',
};
/* ───── ARMES ───── type : comment on s'en sert. Les dégâts montent avec le niveau de l'arme (l'étage où on la trouve). */
const ARMES = {
  dagues: { nom: 'Dagues', c: '#c9d6e8', dmg: 32, cd: .27, portee: 74, arc: 1.5, desc: 'Très rapides. Dans le dos : dégâts ×2,5.', art: 'Esquive à travers le monstre, puis frappe-le dans le dos.' },
  epee: { nom: 'Épée', c: '#ffe2a0', dmg: 53, cd: .48, portee: 98, arc: 2.5, desc: 'Grand coup large qui renvoie les projectiles.', art: 'Un projectile renvoyé fait trois fois plus mal.' },
  lance: { nom: 'Lance', c: '#8fe0c0', dmg: 42, cd: .55, portee: 178, larg: 26, desc: 'Transperce tout en ligne droite.', art: 'La pointe fait ×1,6 : reste juste à bonne distance.' },
  marteau: { nom: 'Marteau', c: '#ff9b6a', dmg: 78, cd: .5, charge: .75, desc: 'Maintiens pour charger, relâche pour écraser. Assomme et casse les murs fissurés.', art: 'Un marteau bien chargé vide tout un couloir.' },
  arc: { nom: 'Arc', c: '#b6e36a', dmg: 26, cd: .18, charge: .65, desc: 'Maintiens pour tendre. Tendu à fond, il transperce.', art: 'Relâche pile à la fin : tir parfait, dégâts ×1,5.' },
  ricochet: { nom: 'Arbalète à ricochets', c: '#6ad8ff', dmg: 30, cd: .45, desc: 'Le carreau rebondit 5 fois. +50 % de dégâts par rebond.', art: 'Vise le mur, pas le monstre : tu touches derrière les angles.' },
  boomerang: { nom: 'Boomerang', c: '#ffd34a', dmg: 34, cd: .75, desc: 'Traverse à l’aller et au retour.', art: 'Bouge pendant le retour : il passe où tu veux.' },
  foudre: { nom: 'Bâton de foudre', c: '#a99bff', dmg: 26, cd: .5, portee: 290, desc: 'Vise tout seul et saute sur 4 monstres.', art: 'Dans l’eau, la foudre fait ×1,6.' },
  flammes: { nom: 'Souffle de feu', c: '#ff7a3c', dmg: 7.5, cd: .1, portee: 165, arc: .62, desc: 'Maintiens pour brûler tout ce qui est devant.', art: 'Recule en soufflant : les monstres brûlent en te suivant.' },
  bombes: { nom: 'Bombes', c: '#ff5f7e', dmg: 78, cd: 1.05, desc: 'Lancées où tu vises. Cassent les murs fissurés.', art: 'Lance-les là où le monstre sera, pas là où il est.' },
  chaine: { nom: 'Chaîne', c: '#d0b48a', dmg: 46, cd: .7, portee: 340, desc: 'Attrape un monstre et le ramène, ou t’attire vers un mur.', art: 'Lance-la sur les murs pour traverser le labyrinthe à toute vitesse.' },
  bouclier: { nom: 'Bouclier', c: '#7fb0ff', dmg: 34, cd: .35, portee: 88, arc: 2.0, desc: 'Maintiens pour bloquer devant toi. Relâche pour frapper.', art: 'Chaque coup bloqué est rendu : +45 dégâts, sans limite.' },
};
const LISTE_ARMES = Object.keys(ARMES);
/* ───── MONSTRES ───── */
const MONSTRES = {
  rampant: { nom: 'Rampant', r: 17, pv: 46, v: 128, dmg: 16, pts: 10, c: '#a3483f', prof: 1, desc: 'Se ramasse, puis bondit sur toi.', parade: 'Écarte-toi quand il se tasse, frappe après le bond.' },
  nuee: { nom: 'Chauve-souris', r: 10, pv: 15, v: 205, dmg: 8, pts: 4, c: '#6d5a8c', prof: 1, desc: 'Arrive en groupe et plonge.', parade: 'Une arme large ou qui traverse.' },
  cracheur: { nom: 'Cracheur', r: 18, pv: 42, v: 92, dmg: 14, pts: 14, c: '#6f9a4a', prof: 1, desc: 'Crache de loin, trois tirs à la suite.', parade: 'Sors de sa ligne, ou renvoie ses tirs.' },
  boutefeu: { nom: 'Boutefeu', r: 16, pv: 34, v: 172, dmg: 34, pts: 14, c: '#ff8a3a', prof: 2, desc: 'Court vers toi et explose.', parade: 'Recule dès qu’il s’arrête : le cercle montre l’explosion. Elle blesse aussi les monstres.' },
  ombre: { nom: 'Ombre', r: 17, pv: 40, v: 186, dmg: 20, pts: 18, c: '#4a4f86', prof: 3, desc: 'Ne supporte pas la lanterne. Très dangereuse dans le noir.', parade: 'Reste près de la lanterne, ou lance une fusée.' },
  statue: { nom: 'Statue', r: 20, pv: 95, v: 330, dmg: 30, pts: 24, c: '#8d938f', prof: 4, desc: 'N’avance que si personne ne la regarde.', parade: 'Garde-la devant toi. À deux, l’un regarde, l’autre frappe.' },
  brute: { nom: 'Brute', r: 28, pv: 165, v: 88, dmg: 32, pts: 32, c: '#8a4a5e', prof: 3, desc: 'Charge tout droit dans les couloirs.', parade: 'Fais-la charger dans un mur : elle reste assommée.' },
  tisseuse: { nom: 'Tisseuse', r: 19, pv: 58, v: 104, dmg: 15, pts: 20, c: '#8e6bb0', prof: 3, desc: 'Pose des toiles qui collent, puis plante ses pattes.', parade: 'Ne combats pas dans ses toiles.' },
  oeil: { nom: 'Œil', r: 21, pv: 72, v: 58, dmg: 26, pts: 26, c: '#d9c9a0', prof: 5, desc: 'Trace une ligne, puis tire un rayon dans tout le couloir.', parade: 'Quitte la ligne avant qu’elle devienne blanche.' },
  voleur: { nom: 'Voleur', r: 15, pv: 50, v: 226, dmg: 6, pts: 30, c: '#d8b23c', prof: 4, desc: 'Vole de l’huile et s’enfuit avec.', parade: 'Rattrape-le : il rend le double.' },
  chaman: { nom: 'Chaman', r: 18, pv: 66, v: 98, dmg: 18, pts: 30, c: '#4fae9b', prof: 6, desc: 'Protège les autres monstres.', parade: 'C’est lui qu’il faut tuer en premier.' },
  mimic: { nom: 'Mimic', r: 20, pv: 105, v: 158, dmg: 30, pts: 34, c: '#b07a3c', prof: 5, desc: 'Se fait passer pour une fiole d’huile.', parade: 'Une fiole qui bouge un peu ? Tire dessus.' },
  oeuf: { nom: 'Œuf', r: 14, pv: 30, v: 0, dmg: 0, pts: 4, c: '#cdbfe0', prof: 99, desc: 'Va éclore.', parade: 'Casse-le vite.' },
  veilleur: { nom: 'Le Veilleur', r: 32, pv: 1e9, v: 120, dmg: 40, pts: 0, c: '#101018', prof: 99, desc: 'Vient quand la lanterne est vide. Rien ne le blesse.', parade: 'Trouve de l’huile : il disparaît.' },
  minotaure: { nom: 'Le Minotaure', boss: 1, r: 40, pv: 1150, v: 118, dmg: 34, pts: 400, c: '#9c4b33', prof: 99, desc: 'Maître du labyrinthe : charges, coups au sol.', parade: 'Fais-le charger dans les murs.' },
  matriarche: { nom: 'La Matriarche', boss: 1, r: 40, pv: 1200, v: 96, dmg: 26, pts: 400, c: '#6d4a94', prof: 99, desc: 'Toiles, œufs et bonds.', parade: 'Casse les œufs, évite les toiles.' },
  eteigneur: { nom: 'L’Éteigneur', boss: 1, r: 36, pv: 1100, v: 104, dmg: 26, pts: 400, c: '#3b4a7e', prof: 99, desc: 'Souffle la lumière et attaque dans le noir.', parade: 'La lanterne posée au milieu de la salle aide tout le monde.' },
};
/* ───── LIEUX ───── chaque étage en a un ; la porte choisie décide du suivant */
const LIEUX = {
  crypte: { nom: 'Crypte', ico: 'voute', sol: [62, 58, 66], mur: [104, 96, 110], c: '#c9b8e0', desc: 'Un labyrinthe normal.', p: { rampant: 5, nuee: 2, cracheur: 3, ombre: 2, brute: 2, statue: 2, oeil: 2, voleur: 1, chaman: 2, mimic: 1, boutefeu: 2 } },
  racines: { nom: 'Racines', ico: 'toile', sol: [54, 64, 48], mur: [92, 108, 74], c: '#a6d67c', desc: 'Beaucoup de murs fissurés à casser, et des tisseuses.', fissures: 3, p: { tisseuse: 5, rampant: 4, nuee: 2, cracheur: 3, chaman: 2, mimic: 1 } },
  inonde: { nom: 'Citerne', ico: 'goutte', sol: [44, 62, 74], mur: [76, 104, 122], c: '#7cc8ec', desc: 'L’eau ralentit tout le monde. La foudre y est terrible.', eau: .4, p: { cracheur: 5, rampant: 4, oeil: 3, voleur: 2, brute: 2, chaman: 2 } },
  forge: { nom: 'Forge', ico: 'flammes', sol: [72, 52, 46], mur: [122, 84, 70], c: '#ff9a66', desc: 'Le sol crache du feu : regarde où tu marches.', feu: 1, p: { boutefeu: 6, brute: 3, rampant: 4, cracheur: 2, oeil: 2 } },
  cristal: { nom: 'Cristaux', ico: 'cristal', sol: [58, 54, 82], mur: [108, 98, 158], c: '#b6a4ff', desc: 'Tous les tirs rebondissent sur les murs. Les tiens aussi.', rebond: 2, p: { cracheur: 7, oeil: 3, statue: 3, nuee: 3, chaman: 2 } },
  horloge: { nom: 'Horloge', ico: 'roue', sol: [68, 62, 50], mur: [118, 106, 78], c: '#e8cd86', desc: 'Des grilles s’ouvrent et se ferment toutes les 6 secondes.', grilles: 1, p: { statue: 4, rampant: 4, voleur: 3, brute: 2, oeil: 2, cracheur: 2 } },
  nuit: { nom: 'Nuit noire', ico: 'lune', sol: [40, 42, 60], mur: [66, 70, 100], c: '#8a93e0', desc: 'Les lumières portent moins loin, mais il y a deux fois plus d’armes et d’huile.', lum: .68, tresor: 2, p: { ombre: 7, nuee: 4, statue: 3, voleur: 2, mimic: 3 } },
  antre: { nom: 'Antre', ico: 'cornes', sol: [66, 48, 52], mur: [112, 76, 82], c: '#ff8f9a', desc: 'Un maître garde la porte.', p: { rampant: 4, nuee: 3, cracheur: 2 } },
};
/* ───── MODES ───── */
const MODES = {
  descente: { nom: 'Descente', ico: 'descente', c: '#ffb457', court: 'Le plus profond possible', regle: 'Allume les sceaux, trouve la porte et apporte-lui la lanterne. L’huile brûle : si elle est vide, le Veilleur arrive. Un maître tous les 5 étages.', unite: 'étage' },
  fuite: { nom: 'Fuite', ico: 'fuite', c: '#ff6f61', court: 'Le Veilleur est derrière vous', regle: 'La lanterne ne s’éteint jamais, mais le Veilleur vous poursuit dès le début de chaque étage, de plus en plus vite. Il faut trouver le chemin tout de suite.', unite: 'étage' },
  pillage: { nom: 'Pillage', ico: 'pillage', c: '#ffd84f', court: '5 minutes pour tout voler', regle: 'Un seul labyrinthe géant. Ramasse l’or et rapporte-le près de la lanterne. Si tu tombes, tu perds la moitié de ton sac. On peut déplacer la lanterne.', unite: 'or' },
  veillee: { nom: 'Veillée', ico: 'veillee', c: '#7fd0ff', court: 'Protégez la flamme', regle: 'La lanterne est posée au centre et ne bouge plus. Les monstres viennent l’éteindre, sans pause. Tenez le plus longtemps possible.', unite: 's' },
  jour: { nom: 'Défi du jour', ico: 'jour', c: '#9be28a', court: 'Même descente pour tous', regle: 'Une descente dont les labyrinthes, les armes et les monstres sont les mêmes pour tout le monde aujourd’hui. Toujours en Difficile.', unite: 'étage' },
};
const DIFFS = {
  tranquille: { nom: 'Tranquille', dmg: .6, pv: .8, nb: .75, huile: .75, pts: .6, c: '#8fd68a' },
  difficile: { nom: 'Difficile', dmg: 1, pv: 1, nb: 1, huile: 1, pts: 1, c: '#ffb457' },
  cauchemar: { nom: 'Cauchemar', dmg: 1.4, pv: 1.25, nb: 1.35, huile: 1.2, pts: 1.7, c: '#ff5f6e' },
};
const COULEURS = ['#ffb457', '#62c8ff', '#8be27a', '#ff7fb6'];
/* flammes à débloquer : seulement l'apparence, jamais la puissance */
const FLAMMES = [['Braise', '#ffb457', 1], ['Azur', '#62c8ff', 1], ['Mousse', '#8be27a', 1], ['Rose', '#ff7fb6', 1], ['Rubis', '#ff5a5a', 3], ['Améthyste', '#b48bff', 5], ['Glace', '#c8f4ff', 8], ['Or', '#ffe14a', 11], ['Émeraude', '#2fe0a0', 15], ['Lune', '#f4f1ff', 20], ['Sang', '#d0304a', 26], ['Abysse', '#5a74ff', 33]];
const SUCCES = [
  ['pas1', 'Premier pas', 'Atteindre l’étage 3', 'descente', s => s.maxProf >= 3], ['pas2', 'Dans le noir', 'Atteindre l’étage 6', 'descente', s => s.maxProf >= 6],
  ['pas3', 'Très bas', 'Atteindre l’étage 11', 'descente', s => s.maxProf >= 11], ['pas4', 'Au-delà', 'Atteindre l’étage 16', 'descente', s => s.maxProf >= 16],
  ['mait', 'Chasseur de maîtres', 'Vaincre un maître', 'cornes', s => s.boss >= 1], ['mait3', 'Les trois maîtres', 'Vaincre les trois maîtres', 'cornes', s => Object.keys(s.bossVus || {}).length >= 3],
  ['par10', 'Danseur', '10 esquives parfaites dans une partie', 'esquive', s => s.maxParf >= 10], ['par40', 'Insaisissable', '40 esquives parfaites dans une partie', 'esquive', s => s.maxParf >= 40],
  ['ser20', 'Intouchable', 'Série de 20 sans être touché', 'flamme', s => s.maxSerie >= 20], ['ser60', 'Légende', 'Série de 60 sans être touché', 'flamme', s => s.maxSerie >= 60],
  ['am', 'Bon ami', 'Relever 5 compagnons', 'coeur', s => s.releves >= 5], ['or', 'Voleur', 'Rapporter 1 500 d’or en Pillage', 'pillage', s => s.maxOr >= 1500],
  ['fui', 'Souffle court', 'Atteindre l’étage 6 en Fuite', 'fuite', s => s.maxFuite >= 6], ['vei', 'Gardien', 'Tenir 5 minutes en Veillée', 'veillee', s => s.maxVeillee >= 300],
  ['arm', 'Collectionneur', 'Utiliser les 12 armes', 'epee', s => Object.keys(s.armes || {}).length >= 12], ['qua', 'Tous ensemble', 'Jouer une partie à 4', 'joueur', s => s.a4 >= 1],
];
