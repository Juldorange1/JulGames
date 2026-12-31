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
  faux: 'M5 21L15 5M15 5c-5-3-10-2-13 2 5-2 9-1 12 1.500M8 13l4 2',
  katana: 'M21 3C16 9 11 13 6 16M4 13l5 6M6 16l-3 4M14 4l3 1M19 8l1 3',
  griffes: 'M5 3c1 7 1 11-1 17M11 3c1 7 1 12-1 18M17 3c1 7 1 11-1 17M20 6c.5 4 .5 7-.5 11',
  poings: 'M5 10a2 2 0 0 1 4 0V8a2 2 0 0 1 4 0a2 2 0 0 1 4 0v1a2 2 0 0 1 3 2v4c0 4-3 6-7 6s-8-2-8-6zM9 10v3M13 9v4M17 10v3',
  toupie: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 5l3-4M19 12l4 3M12 19l-3 4M5 12L1 9M12 10v4M10 12h4',
  tromblon: 'M3 8l13 1 5-3v11l-5-3-7 .5-3 5H3l2-6zM10 14v3h3',
  lentille: 'M3 12h5M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM18 12h4M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  mines: 'M5 16a7 7 0 0 1 14 0zM3 19h18M12 9V6M12 3.500v.01M7 10L5 8M17 10l2-2',
  fleau: 'M3 21l7-7M10 14l2-3 1.500 1 1-2.500M17 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17 1.500V4M21 8h2M20 5l1.500-1.500M20 11l1.500 1.500',
  fouet: 'M3 20l5-5M8 15c5-5 0-9 5-11s8 3 4 6-6 1-4 5 8 2 8-1M20 16l1-3M20 16l-3 1',
  javelot: 'M3 21L16 8M14 6l7-3-3 7-4-0zM5 16l3 3M8 13l3 3',
  fronde: 'M4 21c0-8 4-12 9-14M7 21c1-7 5-10 9-11M16 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM3 21h5',
  fil: 'M5 3a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM19 16a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM7 7l10 10M4 14l3-1M13 6l1-3M17 11l3-1M9 18l-1 3',
  revolver: 'M3 7h17v4h-8c0 3-2 3-3 3l-1 6H3l1.500-8L3 11zM12 11c0 1 .5 2 2 2M16 7V5M9.500 8.500v1',
  aimant: 'M5 3h5v9a2 2 0 0 0 4 0V3h5v9a7 7 0 0 1-14 0zM5 7h5M14 7h5M3 20l2-2M21 20l-2-2M12 23v-2',
  lucioles: 'M7 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 2v1M3 7h1M10 7h1M17 6v1M21 11h1M14 11h-1M5 17h1M12 17h1M9 21v1',
  givre: 'M4 21L13 12M16 2v14M9 9h14M11 4l10 10M21 4L11 14M16 5l-2-2M16 5l2-2M19 9l2-2M19 9l2 2',
  tambour: 'M4 8c0-3 16-3 16 0v8c0 4-16 4-16 0zM4 8c0 3 16 3 16 0M7 10.500l3 7M17 10.500l-3 7M3 3l5 4M21 3l-5 4',
  aiguille: 'M2 15l15-6 5-2-4 4L6 17zM8 12l1-4 5-2M6 17l-3 4M12 11l1 3',
  disque: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3c3 1 4 3 4 5M21 12c-1 3-3 4-5 4M12 21c-3-1-4-3-4-5M3 12c1-3 3-4 5-4',
  lamevol: 'M21 3l-8 4-4 8 8-4zM9 15l-4 4M4 10c2-1 3-3 3-6M10 21c1-2 3-3 6-3M3 21l2-2',
  rapiere: 'M21 3L8 16M5 13c0 4 2 6 6 6M8 16l-5 5M12 19c3-1 3-5 0-7-2-3-6-3-7 0',
  presse: 'M3 5h18M3 19h18M7 9h10v6H7zM12 5v4M12 15v4',
  helice: 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 10V2M13.700 13l7 4M10.300 13l-7 4',
  pluie: 'M6 2v7M12 5v8M18 2v7M4 15l2-4 2 4M10 19l2-4 2 4M16 15l2-4 2 4M4 21h16',
  feuille: 'M4 20C4 9 10 4 20 4c0 10-5 16-13 15M4 20c3-6 7-9 11-11',
  soleil: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1.500v2.500M12 20v2.500M1.500 12H4M20 12h2.500M4.500 4.500l2 2M17.500 17.500l2 2M19.500 4.500l-2 2M6.500 17.500l-2 2',
  corail: 'M12 22V10M12 16c-5 0-7-3-7-8M12 13c5 0 7-3 7-8M5 11L2 9M19 9l3-2M12 10c-1-3 0-5 0-8',
  champi: 'M3 12c0-5 4-9 9-9s9 4 9 9zM9 12c0 4-1 6-2 8h10c-1-2-2-4-2-8M8 8h.01M13 6h.01M16 9h.01',
  fleur: 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 10c-3-3-2-7 0-7s3 4 0 7M14 12c3-3 7-2 7 0s-4 3-7 0M12 14c3 3 2 7 0 7s-3-4 0-7M10 12c-3 3-7 2-7 0s4-3 7 0',
  monde: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18',
  vague: 'M2 9c4-6 7-1 6 2 4-5 8-2 6 2 3-3 6-3 8-1M2 18c3-3 5-3 7 0s5 3 7 0 4-2 6 0',
  stats: 'M4 20V11M10 20V4M16 20v-7M21 20H2',
  lanterne: 'M8 8h8l1.500 11h-11zM9 8c0-4 6-4 6 0M6 21.500h12M12 11.500c2 2 1.500 4.500 0 4.500s-2-2.500 0-4.500',
  huile: 'M12 3c4 5 6 8 6 11.500a6 6 0 0 1-12 0C6 11 8 8 12 3zM9.500 15a2.500 2.500 0 0 0 2.500 2.500',
  coeur: 'M12 20.500C5 15 3 12 3 8.500 3 5.500 5.500 4 7.500 4 9.500 4 11 5 12 7c1-2 2.500-3 4.500-3C18.500 4 21 5.500 21 8.500c0 3.500-2 6.500-9 12z',
  or: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8l3 4-3 4-3-4z',
  fusee: 'M12 2v6M5 5l4 4M19 5l-4 4M12 12v10M9.500 12h5M4 12h2M18 12h2',
  balise: 'M12 3l5 9-5 9-5-9zM3 12h2M19 12h2M12 9v6',
  sceau: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7l4.500 8h-9z',
  porte: 'M3 21v-4.500h4.500V12H12V7.500h4.500V3H21v18z',
  descente: 'M4 4h5v5h5v5h5v6M19 20l-3-3M19 20l3-3',
  convoi: 'M2 15h20M4 15V9h16v6M7 21a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM17 21a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM12 9c-2-1.500-2-3.500 0-6 2 2.500 2 4.500 0 6',
  fuite: 'M13 4a2 2 0 1 0 .01 0M7 11l4-3 4 3 4 0M12 9l-1 6 4 2 1 5M11 15l-3 2-4-1',
  pillage: 'M8 8h8l3 9c.5 3-1 4-3 4H8c-2 0-3.500-1-3-4zM8 8L7 4h10l-1 4M12 12v5M10 14.500h4',
  veillee: 'M12 3a9 9 0 0 1 9 9M21 12a9 9 0 0 1-9 9M12 21a9 9 0 0 1-9-9M3 12a9 9 0 0 1 9-9M12 9c2 2 1.500 5 0 5s-2-3 0-5',
  jour: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M12 13v4M10 15h4',
  tuto: 'M3 6l9-3 9 3-9 3zM7 8v6c3 2 7 2 10 0V8M21 6v7',
  joueur: 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 4-7 8-7s8 2 8 7',
  crane: 'M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14zM9 11h.01M15 11h.01M12 14v2',
  flamme: 'M12 21c-4 0-6-2.500-6-6 0-4 4-6 4-11 5 3 8 7 8 11 0 3.500-2 6-6 6z',
  esquive: 'M3 8h10M3 12h7M3 16h10M14 5l7 7-7 7',
  divin: 'M12 6l1.8 4.2L18 12l-4.2 1.8L12 18l-1.8-4.2L6 12l4.2-1.8zM5 4a10.5 10.5 0 0 1 14 0M4 19l2-2M20 19l-2-2',
  chrono: 'M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10v4l3 2M10 2.500h4',
  clavier: 'M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M9.500 14h5M18 14h.01', son: 'M3 9v6h4l5 4V5L7 9zM16 9a4 4 0 0 1 0 6M18.500 6a8 8 0 0 1 0 12', muet: 'M3 9v6h4l5 4V5L7 9zM16 9l6 6M22 9l-6 6',
  secours: 'M12 21C6 16 3 13 3 9c0-2.500 2-4.500 4.500-4.500 2 0 3.500 1 4.500 2.800 1-1.800 2.500-2.800 4.500-2.800C19 4.500 21 6.500 21 9c0 4-3 7-9 12zM12 9v6M9 12h6',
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
  retour: 'M4.500 4v5h5M4.900 9a8.300 8.300 0 1 1-1 5M12.300 8.500V13l3.400 2',
  infini: 'M8 8.500c-6.500 0-6.500 7 0 7 4 0 4-7 8-7 6.500 0 6.500 7 0 7-4 0-4-7-8-7z',
  robot: 'M5 9h14v10H5zM12 9V5M12 3.500v.01M9 13v2M15 13v2M2.500 12v4M21.500 12v4',
};
/* ───── ARMES ───── type : comment on s'en sert. Les dégâts montent avec le niveau de l'arme (l'étage où on la trouve). */
const ARMES = {
  dagues: { nom: 'Dagues', c: '#c9d6e8', dmg: 34, cd: .22, portee: 78, arc: 1.5, desc: 'Très rapides. Dans le dos : dégâts ×2,5.', art: 'Esquive à travers le monstre, puis frappe-le dans le dos.' },
  epee: { nom: 'Épée', c: '#ffe2a0', dmg: 53, cd: .38, portee: 104, arc: 2.5, desc: 'Grand coup large qui renvoie les projectiles.', art: 'Un projectile renvoyé fait trois fois plus mal.' },
  lance: { nom: 'Lance', c: '#8fe0c0', dmg: 42, cd: .44, portee: 184, larg: 26, desc: 'Transperce tout en ligne droite.', art: 'La pointe fait ×1,6 : reste juste à bonne distance.' },
  marteau: { nom: 'Marteau', c: '#ff9b6a', dmg: 58, cd: .36, charge: .6, desc: 'Maintiens pour charger, relâche pour écraser. Assomme et casse les murs fissurés.', art: 'Un marteau bien chargé vide tout un couloir.' },
  arc: { nom: 'Arc', c: '#b6e36a', dmg: 26, cd: .14, charge: .52, desc: 'Maintiens pour tendre. Tendu à fond, il transperce.', art: 'Relâche pile à la fin : tir parfait, dégâts ×1,5.' },
  ricochet: { nom: 'Arbalète à ricochets', c: '#6ad8ff', dmg: 34, cd: .36, desc: 'Le carreau rebondit 5 fois. +50 % de dégâts par rebond.', art: 'Vise le mur, pas le monstre : tu touches derrière les angles.' },
  boomerang: { nom: 'Boomerang', c: '#ffd34a', dmg: 36, cd: .6, desc: 'Traverse à l’aller et au retour.', art: 'Bouge pendant le retour : il passe où tu veux.' },
  foudre: { nom: 'Bâton de foudre', c: '#a99bff', dmg: 30, cd: .42, portee: 300, desc: 'Vise tout seul et saute sur 4 monstres.', art: 'Dans l’eau, la foudre fait ×1,6.' },
  flammes: { nom: 'Souffle de feu', c: '#ff7a3c', dmg: 8.4, cd: .1, portee: 165, arc: .62, desc: 'Maintiens pour brûler tout ce qui est devant.', art: 'Recule en soufflant : les monstres brûlent en te suivant.' },
  bombes: { nom: 'Bombes', c: '#ff5f7e', dmg: 78, cd: .85, desc: 'Lancées où tu vises. Cassent les murs fissurés.', art: 'Lance-les là où le monstre sera, pas là où il est.' },
  chaine: { nom: 'Chaîne', c: '#d0b48a', dmg: 52, cd: .55, portee: 360, desc: 'Attrape un monstre et le ramène, ou t’attire vers un mur.', art: 'Lance-la sur les murs pour traverser le labyrinthe à toute vitesse.' },
  bouclier: { nom: 'Bouclier', c: '#7fb0ff', dmg: 53, cd: .35, portee: 88, arc: 2.0, desc: 'Maintiens pour bloquer devant toi. Relâche pour frapper.', art: 'Chaque coup bloqué est rendu : +45 dégâts, sans limite.' },
};
Object.assign(ARMES, {
  faux: { nom: 'Faux', c: '#b8f0d8', dmg: 68, cd: .62, portee: 152, r0: 84, dif: 2, desc: 'Tourne tout autour de toi, mais seul le bord de la lame coupe. Trop près : rien.', art: 'Garde les monstres juste au bout de la lame.' },
  katana: { nom: 'Lame éclair', c: '#ff9ecb', dmg: 120, cd: .5, charge: .34, portee: 250, larg: 40, dif: 3, desc: 'Maintiens, relâche : tu traverses tout en tranchant. Tu n’es pas protégé à l’arrivée.', art: 'Chaque monstre tué la recharge aussitôt : enchaîne les bonds.' },
  griffes: { nom: 'Griffes de sang', c: '#ff4b5c', dmg: 48, cd: .19, portee: 72, arc: 1.7, dif: 3, desc: 'Chaque coup qui touche te coûte 1 point de vie. Chaque mort t’en rend 6.', art: 'Achève les monstres blessés : c’est là que tu regagnes ta vie.' },
  poings: { nom: 'Poings', c: '#ffc48a', dmg: 20, cd: .15, portee: 58, arc: 1.7, dif: 3, desc: 'Chaque coup de suite fait +8 % de dégâts, jusqu’à vingt coups. Une seconde sans toucher, ou un coup reçu, et tout est perdu.', art: 'Passe d’un monstre à l’autre sans jamais t’arrêter de frapper.' },
  toupie: { nom: 'Toupie', c: '#ffe95c', dmg: 31, cd: .9, dif: 3, desc: 'Rebondit partout, de plus en plus vite. Après un rebond, elle te blesse aussi.', art: 'Lance-la dans un couloir étroit et reste derrière un angle.' },
  tromblon: { nom: 'Tromblon', c: '#d9a066', dmg: 18.4, cd: .26, dif: 2, desc: 'Deux tirs dévastateurs de près, puis une longue recharge. Le recul te projette en arrière.', art: 'Tire en reculant : le recul te sort du danger.' },
  lentille: { nom: 'Lentille', c: '#fff0a8', dmg: 5.5, cd: .08, portee: 620, larg: 10, dif: 2, desc: 'Rayon fin et précis. Plus tu le tiens, plus il fait mal ; trop longtemps, il surchauffe.', art: 'Lâche juste avant la surchauffe.' },
  mines: { nom: 'Mines', c: '#8df06a', dmg: 160, cd: .4, dif: 2, desc: 'Pose jusqu’à 5 mines à tes pieds. Elles explosent sous les monstres.', art: 'Prépare le couloir, puis attire tout le monde dessus.' },
  fleau: { nom: 'Fléau', c: '#c4b2ff', dmg: 40, cd: .1, portee: 150, dif: 3, desc: 'Une boule au bout d’une chaîne. Maintiens pour l’allonger et tourne ta visée : plus elle va vite, plus elle fait mal.', art: 'Fais de grands cercles avec la souris sans jamais t’arrêter.' },
  /* armes qui demandent un vrai entraînement */
  tambour: { nom: 'Tambour de guerre', c: '#ff8f5a', dmg: 44, cd: .2, portee: 118, dif: 3, desc: 'Frappe tout autour de toi. Appuie en rythme, quand l’anneau touche ton personnage : chaque coup juste ajoute 15 % de dégâts, jusqu’à douze coups. Hors rythme, ou touché : tout est perdu.', art: 'Ne maintiens pas la touche : un appui par battement, même pendant les esquives.' },
  aiguille: { nom: 'Long fusil', c: '#9fe0ff', dmg: 142, cd: .25, charge: .95, portee: 640, larg: 10, dif: 3, desc: 'Maintiens pour viser, relâche pour tirer. Plus le monstre est loin, plus il fait mal.', art: 'Relâche pile à la fin de la charge : dégâts ×1,35.' },
  disque: { nom: 'Disque', c: '#5fe8c8', dmg: 68, cd: .12, dif: 3, desc: 'Un disque qui rebondit. Rattrape-le au vol : +25 % de dégâts, jusqu’à ×2,5. Raté : tout est perdu.', art: 'Lance-le de biais et cours là où il va revenir.' },
  lamevol: { nom: 'Lame fantôme', c: '#c89bff', dmg: 47, cd: .7, portee: 520, dif: 3, desc: 'Lance la lame, appuie encore : tu apparais où elle est et tu tranches autour.', art: 'Lance-la derrière les monstres, puis repars avec une esquive.' },
  fouet: { nom: 'Fouet', c: '#f0a878', dmg: 30, cd: .5, portee: 300, dif: 3, desc: 'Seul le bout claque, à l’endroit exact que tu vises : trois fois plus mal.', art: 'Pose le petit cercle pile sur le monstre, pas devant ni derrière.' },
  javelot: { nom: 'Javelot', c: '#ffcf6a', dmg: 205, cd: .2, dif: 3, desc: 'Un javelot qui transperce tout. Va le ramasser : +20 % de dégâts à chaque lancer, jusqu’à doubler.', art: 'Lance-le là où tu voulais aller, pas derrière toi.' },
  fronde: { nom: 'Fronde', c: '#d8c4a0', dmg: 62, cd: .18, dif: 2, desc: 'Maintiens : la pierre tourne. Relâche quand elle est dans le grand arc devant toi.', art: 'Chaque tour ajoute 20 % de dégâts, jusqu’à 5 tours.' },
  fil: { nom: 'Fil tranchant', c: '#e6ecff', dmg: 104, cd: .3, portee: 380, dif: 3, desc: 'Un fil te relie à un crochet et coupe ce qu’il balaie. Appuie encore : il se referme d’un coup.', art: 'Une esquive de côté fait passer le fil à toute vitesse.' },
  revolver: { nom: 'Revolver', c: '#ffb070', dmg: 31, cd: .2, dif: 3, desc: 'Six balles. Pendant la recharge, appuie quand l’aiguille passe dans la zone claire : +60 % de dégâts.', art: 'Ne maintiens pas la touche en fin de chargeur : prépare ton appui.' },
  aimant: { nom: 'Gant magnétique', c: '#ff7aa8', dmg: 50, cd: .35, portee: 160, arc: 1.5, dif: 3, desc: 'Maintiens : tu avales les tirs ennemis devant toi. Relâche : chacun repart en lame.', art: 'Ne te protège de rien d’autre que des tirs : relâche avant qu’un monstre bondisse.' },
  lucioles: { nom: 'Lucioles', c: '#d8ff78', dmg: 17, cd: .5, dif: 1, desc: 'Trois lucioles qui cherchent toutes seules le monstre le plus proche.', art: 'Tire puis occupe-toi d’esquiver : elles font le reste.' },
  givre: { nom: 'Sceptre de givre', c: '#9fecff', dmg: 24, cd: .3, dif: 1, desc: 'Ralentit. Au quatrième éclat sur le même monstre, la glace explose et l’immobilise.', art: 'Finis toujours tes quatre éclats sur la même cible.' },
  rapiere: { nom: 'Rapière', c: '#ffe9ef', dmg: 46, cd: .62, portee: 100, arc: .8, dif: 3, desc: 'Appuie juste avant d’être touché, face au coup : tu ripostes sept fois plus fort.', art: 'Chaque riposte de suite ajoute 15 % de dégâts, sans limite.' },
});
for (const k of ['dagues', 'chaine', 'bouclier', 'boomerang', 'marteau', 'arc', 'ricochet', 'bombes']) ARMES[k].dif = 2; for (const k in ARMES) ARMES[k].dif = ARMES[k].dif || 1;
/* ───── RARETÉS ───── couleur visible au sol, dans la main et sur la carte */
const RARETES = [
  { nom: 'Commune', c: '#b9c0cc', m: 1 }, { nom: 'Rare', c: '#4fa8ff', m: 1.25 }, { nom: 'Épique', c: '#bb6bff', m: 1.55 }, { nom: 'Légendaire', c: '#ffae2b', m: 1.95 }, { nom: 'Mythique', c: '#ff4668', m: 2.4 },
];
/* le mode Infini a trente-cinq raretés de plus, chacune un peu plus forte que la précédente */
{ const hex = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  'Ancestrale Runique Enchantée Sacrée Maudite Spectrale Abyssale Volcanique Glaciale Orageuse Solaire Lunaire Stellaire Astrale Cosmique Royale Impériale Titanesque Draconique Démoniaque Angélique Céleste Éternelle Immortelle Primordiale Quantique Fractale Chaotique Harmonique Transcendante Suprême Absolue Ultime Inconcevable Infinie'.split(' ').forEach((nom, i) => RARETES.push({ nom, c: hex((170 + i * 67) % 360, .92, i % 2 ? .74 : .64), m: Math.round((2.4 + .12 * (i + 1)) * 100) / 100, inf: 1 })); }
/* une arme rapide ne dépasse pas la vitesse d'une Mythique : au-delà, sa rareté donne des dégâts */
const vitRar = r => Math.min(2.4, RARETES[r || 0].m), haloRar = r => Math.min(r || 0, 5);
/* une belle rareté n'offre qu'une chose, au choix du sort : plus de dégâts, ou des coups plus rapides */
const POUVOIRS = {
  fort: { nom: 'Puissante', ico: 'epee', c: '#ff9a50', desc: 'Sa rareté augmente ses dégâts.' }, vif: { nom: 'Rapide', ico: 'esquive', c: '#aef0c0', desc: 'Sa rareté la fait frapper plus vite.' },
};
/* armes dont le rythme ne dépend que du joueur : leur rareté donne toujours des dégâts */
/* rattrapages comptés : 1 + 6 × 0,25 = ×2,5 au plus */ const DISQUE_MAX = 6;
const LENTES = new Set(['fleau', 'tambour', 'disque', 'fil', 'javelot', 'gravite', 'aimant', 'rapiere', 'bouclier', 'fronde', 'lamevol', 'boomerang']);
const typeRar = (k, r, w) => !r ? [] : [w && w.includes('vif') && !LENTES.has(k) ? 'vif' : 'fort'];
/* rang d'une rareté : ★1 la plus commune, ★40 la plus rare. On compare d'un coup d'œil */
const rangR = r => '★' + ((r || 0) + 1), nomR = r => `${rangR(r)} ${RARETES[r || 0].nom}`;
const pourcRar = r => Math.round((RARETES[r || 0].m - 1) * 100);
const texteRar = a => !a.r ? '' : (a.w || []).includes('vif') ? a.r > 4 ? `+140 % de vitesse, +${Math.round((RARETES[a.r].m / 2.4 - 1) * 100)} % de dégâts` : `+${pourcRar(a.r)} % de vitesse` : `+${pourcRar(a.r)} % de dégâts`;
/* force d'un coup : la vitesse, elle, compte dans le rythme (voir attaquer) */
const multArme = a => (1 + .15 * (a.n - 1)) * RARETES[a.r || 0].m / ((a.w || []).includes('vif') ? vitRar(a.r) : 1);
const valArme = a => a ? (1 + .15 * (a.n - 1)) * RARETES[a.r || 0].m : 0;
/* tirage d'une arme : la chance d'une belle rareté monte avec la profondeur */
function tirerArme(hz, n, min = 0, ch = 1, max = 4) {
  const f = (1 + n * .09) * ch, r = Math.min(max, Math.max(min, +hz.poids({ 0: 56, 1: 27 * f, 2: 11 * f, 3: 3.2 * f * f, 4: .7 * f * f }))), a = hz.choix(LISTE_ARMES);
  return { a, n: Math.max(1, n), r, w: typeRar(a, r, hz.chance(.5) ? ['vif'] : null) };
}
/* Infini : la rareté monte avec l'étage, mais surtout avec la fortune (k = 1 : aucune). Une chance rare en saute plusieurs d'un coup */
const SAUT = .36, centreInf = (P, k) => (.4 + P * .15) * (.5 + 1.6 * (1 - Math.max(1, k) ** -.7));
/* chance exacte de chaque rareté pour une arme trouvée au sol */
function chancesInf(P, k) { const c = centreInf(P, k), l = Array(40).fill(0); for (let j = 0; j < 40; j++) { let q = Math.max(0, Math.min(c, j + 1) - Math.max(.4 * c, j)) / (.6 * c); if (!q) continue; for (let r = j; r < 39; r++) { l[r] += q * (1 - SAUT); q *= SAUT; } l[39] += q; } l[1] += l[0]; l[0] = 0; return l; }
/* les mêmes, hors Infini */
function chancesArme(n) { const f = 1 + n * .09, w = [56, 27 * f, 11 * f, 3.2 * f * f, .7 * f * f], s = w.reduce((a, b) => a + b); return w.map((v, i) => i === 1 ? (v + w[0]) / s : i ? v / s : 0); }
/* n : nombre d'essais, le meilleur reste (élites, trésors, maîtres). Chaque essai a exactement les chances affichées */
function tirerInf(hz, P, min, k, n = 1) { let r = min; for (n += Math.max(0, min - 1); n > 0; n--) { if (n < 1 && !hz.chance(n)) break; let q = Math.floor(centreInf(P, k) * (.4 + .6 * hz.n())); while (q < 39 && hz.chance(SAUT)) q++; r = Math.max(r, q); } r = Math.min(39, r); const a = hz.choix(LISTE_ARMES); return { a, n: 1, r, w: typeRar(a, r, hz.chance(.5) ? ['vif'] : null) }; }
const LISTE_ARMES = Object.keys(ARMES);
/* ───── MONSTRES ───── */
const MONSTRES = {
  rampant: { nom: 'Rampant', r: 17, pv: 46, v: 128, dmg: 16, pts: 10, c: '#a3483f', prof: 1, desc: 'Se ramasse, puis bondit sur toi.', parade: 'Écarte-toi quand il se tasse, frappe après le bond.' },
  nuee: { nom: 'Chauve-souris', r: 10, pv: 15, v: 205, dmg: 8, pts: 4, c: '#6d5a8c', prof: 1, desc: 'Arrive en groupe et plonge.', parade: 'Une arme large ou qui traverse.' },
  cracheur: { nom: 'Cracheur', r: 18, pv: 42, v: 92, dmg: 14, pts: 14, c: '#6f9a4a', prof: 1, desc: 'Crache de loin, trois tirs à la suite.', parade: 'Sors de sa ligne, ou renvoie ses tirs.' },
  boutefeu: { nom: 'Boutefeu', r: 16, pv: 34, v: 172, dmg: 34, pts: 14, c: '#ff8a3a', prof: 2, desc: 'Court vers toi et explose.', parade: 'Recule dès qu’il s’arrête : le cercle montre l’explosion. Elle blesse aussi les monstres.' },
  ombre: { nom: 'Ombre', r: 17, pv: 40, v: 186, dmg: 20, pts: 18, c: '#4a4f86', prof: 3, desc: 'Ne supporte pas la lumière. Très dangereuse dans le noir.', parade: 'Garde-la dans ta lumière, ou lance une fusée.' },
  statue: { nom: 'Statue', r: 20, pv: 95, v: 330, dmg: 30, pts: 24, c: '#8d938f', prof: 4, desc: 'N’avance que si personne ne la regarde.', parade: 'Garde-la devant toi. À deux, l’un regarde, l’autre frappe.' },
  brute: { nom: 'Brute', r: 28, pv: 165, v: 88, dmg: 32, pts: 32, c: '#8a4a5e', prof: 3, desc: 'Charge tout droit dans les couloirs.', parade: 'Fais-la charger dans un mur : elle reste assommée.' },
  tisseuse: { nom: 'Tisseuse', r: 19, pv: 58, v: 104, dmg: 15, pts: 20, c: '#8e6bb0', prof: 3, desc: 'Pose des toiles qui collent, puis plante ses pattes.', parade: 'Ne combats pas dans ses toiles.' },
  oeil: { nom: 'Œil', r: 21, pv: 72, v: 58, dmg: 26, pts: 26, c: '#d9c9a0', prof: 5, desc: 'Trace une ligne, puis tire un rayon dans tout le couloir.', parade: 'Quitte la ligne avant qu’elle devienne blanche.' },
  voleur: { nom: 'Voleur', r: 15, pv: 50, v: 226, dmg: 6, pts: 30, c: '#d8b23c', prof: 4, desc: 'Vole un quart de ta jauge de sort et s’enfuit.', parade: 'Rattrape-le : il rend le double.' },
  chaman: { nom: 'Chaman', r: 18, pv: 66, v: 98, dmg: 18, pts: 30, c: '#4fae9b', prof: 6, desc: 'Protège les autres monstres.', parade: 'C’est lui qu’il faut tuer en premier.' },
  mimic: { nom: 'Mimic', r: 20, pv: 105, v: 158, dmg: 30, pts: 34, c: '#b07a3c', prof: 5, desc: 'Se fait passer pour un cœur.', parade: 'Un cœur qui tremble un peu ? Tire dessus.' },
  sentinelle: { nom: 'Sentinelle', r: 23, pv: 88, v: 104, dmg: 24, pts: 26, c: '#5f86b8', prof: 2, desc: 'Son bouclier arrête tout ce qui vient de face.', parade: 'Elle tourne lentement : passe derrière, ou frappe juste après son attaque.' },
  gelee: { nom: 'Gelée', r: 26, pv: 80, v: 112, dmg: 18, pts: 20, c: '#5fc27a', prof: 2, desc: 'Se coupe en trois quand elle meurt.', parade: 'Garde une arme qui touche large pour les morceaux.' },
  geleton: { nom: 'Morceau de gelée', r: 13, pv: 20, v: 190, dmg: 9, pts: 4, c: '#86e09c', prof: 99, desc: 'Petit et rapide.', parade: 'Un seul coup large suffit.' },
  jumeau: { nom: 'Jumeaux', r: 17, pv: 58, v: 168, dmg: 17, pts: 18, c: '#e0788f', prof: 3, desc: 'Deux monstres liés. Si l’un meurt, l’autre le ramène en 4 secondes.', parade: 'Blesse les deux, puis tue-les presque en même temps.' },
  fantome: { nom: 'Spectre', r: 19, pv: 62, v: 120, dmg: 24, pts: 26, c: '#9fc4d8', prof: 4, desc: 'Traverse les murs. Rien ne le touche tant qu’il est transparent.', parade: 'Il devient solide juste après son attaque : esquive, puis frappe.' },
  sonneur: { nom: 'Sonneur', r: 17, pv: 54, v: 120, dmg: 0, pts: 26, c: '#e0b04a', prof: 3, desc: 'N’attaque pas : il sonne l’alarme. Cercle plein : une vague arrive.', parade: 'Tue-le avant tous les autres.' },
  taupe: { nom: 'Fouisseur', r: 20, pv: 74, v: 232, dmg: 26, pts: 24, c: '#a87f56', prof: 3, desc: 'Avance sous terre et jaillit sous tes pieds.', parade: 'Bouge quand le sol s’éclaire, puis frappe-le pendant qu’il est dehors.' },
  sangsue: { nom: 'Sangsue', r: 12, pv: 20, v: 214, dmg: 4, pts: 8, c: '#b33a5c', prof: 2, desc: 'S’accroche à toi, te ralentit et boit ta vie.', parade: 'Une esquive l’arrache aussitôt.' },
  mortier: { nom: 'Mortier', r: 23, pv: 72, v: 62, dmg: 22, pts: 28, c: '#7c7a68', prof: 4, desc: 'Tire par-dessus les murs, là où tu vas être.', parade: 'Change souvent de direction et va le chercher.' },
  duelliste: { nom: 'Duelliste', r: 18, pv: 125, v: 168, dmg: 20, pts: 40, c: '#d6d2f0', prof: 5, desc: 'En garde (cercle blanc), il pare et contre-attaque. Puis il enchaîne trois assauts.', parade: 'Ne frappe jamais dans sa garde. Après ses trois assauts, il est épuisé : dégâts ×1,5.' },
  oeuf: { nom: 'Œuf', r: 14, pv: 30, v: 0, dmg: 0, pts: 4, c: '#cdbfe0', prof: 99, desc: 'Va éclore.', parade: 'Casse-le vite.' },
  veilleur: { nom: 'Le Veilleur', r: 32, pv: 1e9, v: 120, dmg: 40, pts: 0, c: '#101018', prof: 99, desc: 'Vient quand tu traînes trop. Rien ne le blesse.', parade: 'Prends vite l’escalier.' },
  minotaure: { nom: 'Le Minotaure', boss: 1, r: 40, pv: 1150, v: 118, dmg: 34, pts: 400, c: '#9c4b33', prof: 99, desc: 'Maître du labyrinthe : charges, coups au sol.', parade: 'Fais-le charger dans les murs.' },
  matriarche: { nom: 'La Matriarche', boss: 1, r: 40, pv: 1200, v: 96, dmg: 26, pts: 400, c: '#6d4a94', prof: 99, desc: 'Toiles, œufs et bonds.', parade: 'Casse les œufs, évite les toiles.' },
  eteigneur: { nom: 'L’Éteigneur', boss: 1, r: 36, pv: 1100, v: 104, dmg: 26, pts: 400, c: '#3b4a7e', prof: 99, desc: 'Souffle la lumière et attaque dans le noir.', parade: 'Restez groupés : vos lanternes éclairent ensemble.' },
  horloger: { nom: 'Le Grand Horloger', boss: 1, r: 38, pv: 1150, v: 100, dmg: 28, pts: 400, c: '#a98a4a', prof: 99, desc: 'Ses aiguilles tournent, ses heures explosent l’une après l’autre.', parade: 'Tourne dans le même sens que ses aiguilles.' },
};
const BOSS = ['minotaure', 'matriarche', 'eteigneur', 'horloger'];
/* ───── ÉLITES ───── un monstre au contour coloré : plus dur, mais il lâche parfois une belle arme */
const ELITES = [null, { nom: 'Rapide', c: '#ffe14a', desc: 'Bouge et attaque bien plus vite.' }, { nom: 'Colossal', c: '#ff7a5a', desc: 'Plus gros, beaucoup plus de vie, frappe plus fort.' }, { nom: 'Explosif', c: '#ff9a2a', desc: 'Explose en mourant : recule.' }, { nom: 'Immortel', c: '#7dffa8', desc: 'Se soigne si on arrête de le frapper.' }, { nom: 'Appelant', c: '#c08aff', desc: 'Appelle du renfort à la moitié de sa vie.' }, { nom: 'Rusé', c: '#ff8ae0', desc: 'Fait toujours semblant de frapper avant de frapper vraiment. N’esquive pas trop tôt.' }];
/* ───── LIEUX ───── chaque étage en a un ; la porte choisie décide du suivant */
const LIEUX = {
  crypte: { nom: 'Crypte', ico: 'voute', sol: [66, 60, 88], mur: [116, 104, 146], c: '#c9b8e0', amb: [17, 15, 27], desc: 'Un labyrinthe normal.', p: { rampant: 5, nuee: 2, cracheur: 3, ombre: 2, brute: 2, statue: 2, oeil: 2, voleur: 1, chaman: 2, mimic: 1, boutefeu: 2, sentinelle: 3, gelee: 2, jumeau: 2, fantome: 2, sonneur: 2, taupe: 1, sangsue: 1, mortier: 1, duelliste: 2 } },
  racines: { nom: 'Racines', ico: 'toile', sol: [58, 84, 46], mur: [98, 134, 68], c: '#a6d67c', amb: [17, 27, 12], desc: 'Beaucoup de murs fissurés à casser, et des tisseuses.', fissures: 3, p: { tisseuse: 5, rampant: 4, nuee: 2, cracheur: 3, chaman: 2, mimic: 1, taupe: 4, sangsue: 3, gelee: 2, sonneur: 1 } },
  inonde: { nom: 'Citerne', ico: 'goutte', sol: [36, 78, 98], mur: [64, 124, 150], c: '#7cc8ec', amb: [8, 24, 32], desc: 'L’eau ralentit tout le monde. La foudre y est terrible.', eau: .4, p: { cracheur: 5, rampant: 4, oeil: 3, voleur: 2, brute: 2, chaman: 2, sangsue: 5, gelee: 4, mortier: 1, sonneur: 1 } },
  forge: { nom: 'Forge', ico: 'flammes', sol: [92, 52, 42], mur: [150, 82, 60], c: '#ff9a66', amb: [32, 15, 8], desc: 'Des flammes jaillissent du sol : fuis les cercles orange. Les coulées de lave, elles, ne blessent pas.', feu: 1, p: { boutefeu: 6, brute: 3, rampant: 4, cracheur: 2, oeil: 2, mortier: 4, sentinelle: 2, sonneur: 1 } },
  cristal: { nom: 'Cristaux', ico: 'cristal', sol: [72, 56, 124], mur: [126, 98, 206], c: '#b6a4ff', amb: [23, 15, 42], desc: 'Tous les tirs rebondissent sur les murs. Les tiens aussi.', rebond: 2, p: { cracheur: 7, oeil: 3, statue: 3, nuee: 3, chaman: 2, sentinelle: 3, jumeau: 3, fantome: 2 } },
  horloge: { nom: 'Horloge', ico: 'roue', sol: [98, 76, 44], mur: [158, 124, 70], c: '#e8cd86', amb: [30, 22, 10], desc: 'Des grilles s’ouvrent et se ferment sans arrêt, toutes les 2 secondes. Elles tremblent juste avant.', grilles: 1, p: { statue: 4, rampant: 4, voleur: 3, brute: 2, oeil: 2, cracheur: 2, duelliste: 3, sonneur: 4, jumeau: 2, mortier: 2 } },
  nuit: { nom: 'Nuit noire', ico: 'lune', sol: [38, 44, 84], mur: [66, 76, 140], c: '#8a93e0', amb: [5, 6, 17], desc: 'Les lumières portent moins loin, mais il y a deux fois plus d’armes.', lum: .68, tresor: 2, p: { ombre: 7, nuee: 4, statue: 3, voleur: 2, mimic: 3, fantome: 5, sangsue: 3, duelliste: 1 } },
  arsenal: { nom: 'Arsenal', ico: 'epee', sol: [56, 68, 90], mur: [104, 126, 160], c: '#d8e0ee', amb: [16, 19, 25], desc: 'Deux fois plus de pièges, mais il y a toujours au moins une arme, souvent très belle.', pieges: 2.2, rar: 2.4, plusArmes: 1, p: { sentinelle: 5, duelliste: 3, mortier: 3, rampant: 3, cracheur: 2, statue: 2 } },
  ossuaire: { nom: 'Ossuaire', ico: 'crane', sol: [92, 84, 60], mur: [156, 142, 98], c: '#efe4c4', amb: [24, 23, 13], desc: 'Aucun sceau à allumer, mais les vagues arrivent deux fois plus vite.', sansSceau: 1, vagues: 2, p: { rampant: 5, jumeau: 4, fantome: 4, gelee: 2, sonneur: 2, nuee: 3 } },
  /* lieux clairs : on y voit loin, même sans lanterne */
  jardin: { nom: 'Jardin', ico: 'feuille', sol: [82, 128, 58], mur: [70, 122, 52], c: '#b8f07a', amb: [47, 50, 31], poudre: ['#fff3a0', 1], desc: 'En plein jour : tu vois les monstres de loin. Eux aussi.', p: { nuee: 5, taupe: 5, sangsue: 3, tisseuse: 3, gelee: 4, rampant: 3, jumeau: 3 } },
  temple: { nom: 'Temple du soleil', ico: 'soleil', min: 2, sol: [186, 146, 88], mur: [214, 170, 102], c: '#ffd868', amb: [52, 44, 28], poudre: ['#ffe9b0', 1], pieges: 1.5, desc: 'Lumineux, mais plein de pièges et de gardiens de pierre.', p: { statue: 5, sentinelle: 5, golem: 3, mortier: 3, oeil: 3, duelliste: 2, tourelle: 2 } },
  corail: { nom: 'Récif', ico: 'corail', min: 2, sol: [62, 148, 152], mur: [226, 116, 112], c: '#7af0e0', amb: [25, 44, 48], poudre: ['#c8fff8', 2], eau: .3, desc: 'Des flaques qui ralentissent, où la foudre est terrible.', p: { cracheur: 5, gelee: 4, sangsue: 4, meduse: 4, voleur: 2, rampant: 3, fantome: 2 } },
  champi: { nom: 'Bois aux champignons', ico: 'champi', sol: [92, 66, 122], mur: [150, 92, 164], c: '#ff9af0', amb: [33, 21, 42], poudre: ['#ffb0f4', 2], fissures: 2, desc: 'Des champignons géants qui brillent, et des murs fragiles.', p: { chaman: 4, tisseuse: 4, gelee: 4, nuee: 3, boutefeu: 3, fantome: 2, sonneur: 2, cracheur: 2 } },
  cerisier: { nom: 'Cerisaie', ico: 'fleur', min: 3, sol: [168, 118, 92], mur: [198, 96, 112], c: '#ffb8d0', amb: [47, 36, 38], poudre: ['#ffb8d4', 3], desc: 'Calme et rose. Les duellistes y attendent des adversaires.', p: { duelliste: 6, jumeau: 4, voleur: 3, lancier: 4, ombre: 1, rampant: 3, assassin: 2 } },
  antre: { nom: 'Antre', ico: 'cornes', sol: [86, 46, 58], mur: [146, 72, 88], c: '#ff8f9a', amb: [27, 11, 14], desc: 'Un maître garde l’escalier.', p: { rampant: 4, nuee: 3, cracheur: 2 } },
};
/* ───── MODES ───── */
const MODES = {
  descente: { nom: 'Descente', ico: 'descente', c: '#ffb457', court: 'Le plus profond possible', regle: 'Allume les sceaux, puis prends l’escalier, sans traîner. Un maître tous les 5 étages.', unite: 'étage' },
  fuite: { nom: 'Fuite', ico: 'fuite', c: '#ff6f61', court: 'Monter fait gagner du temps', regle: 'Chaque étage atteint rajoute du temps. À zéro, vous perdez de la vie chaque seconde.', unite: 'étage' },
  veillee: { nom: 'Veillée', ico: 'veillee', c: '#7fd0ff', court: 'Protégez la flamme', regle: 'Protège la grande lanterne des monstres. À 0 point de vie, elle s’éteint et c’est perdu.', unite: 's' },
  convoi: { nom: 'Convoi', sous: 'veillee', ico: 'convoi', c: '#ffd84f', court: 'Escortez la flamme jusqu’au bout', regle: 'Reste près du chariot pour qu’il avance. Dégage sa route, protège sa flamme, bats le maître au bout.', unite: '%' },
  maitres: { nom: 'Maîtres', ico: 'cornes', c: '#ff8f9a', court: 'Un maître après l’autre', regle: 'Chaque étage est l’antre d’un maître, toujours plus fort. Bats-le, prends son arme, trouve l’escalier et passe au suivant.', unite: 'maître' },
  duel: { nom: 'Affrontement', ico: 'duel', c: '#c79bff', court: 'Une équipe contre une autre', regle: 'Deux équipes d’un à trois joueurs. Qui gagne le plus de manches l’emporte.', unite: 's' },
  infini: { nom: 'Infini', ico: 'infini', c: '#ff9ae0', court: 'Un personnage qui grandit pour toujours', regle: 'Tes niveaux et reliques restent, même si tu tombes. Tes armes changent toutes les dix salles.', unite: 'étage' },
  jour: { nom: 'Défi du jour', ico: 'jour', c: '#9be28a', court: 'Le même défi pour tous', regle: 'L’équipe, les armes, la difficulté et les labyrinthes sont fixés pour la journée. Chacun a exactement la même partie.', unite: 'étage' },
};
/* les modes du menu ; une forme (Convoi) se choisit à l'intérieur de son mode (Veillée) */
const MODES_M = Object.entries(MODES).filter(([, q]) => !q.sous), modeP = k => MODES[k] && MODES[k].sous || k, nomMode = k => modeP(k) === k ? MODES[k].nom : `${MODES[modeP(k)].nom} : ${MODES[k].nom.toLowerCase()}`, FORMES_V = [['veillee', 'Sur place'], ['convoi', 'Convoi']];
const DIFFS = {
  tranquille: { nom: 'Tranquille', dmg: .62, pv: .85, nb: .75, huile: .8, vit: .92, prep: 1.1, pts: .6, c: '#8fd68a' },
  difficile: { nom: 'Difficile', dmg: 1, pv: 1, nb: 1, huile: 1, av: 6, vit: 1.1, prep: .88, pts: 1, c: '#ffb457' },
  cauchemar: { nom: 'Cauchemar', dmg: 1.3, pv: 1.25, nb: 1.15, huile: 1.1, av: 22, vit: 1.17, prep: .8, pts: 1.7, c: '#ff5f6e' },
  enfer: { nom: 'Enfer', dmg: 1.75, pv: 1.5, nb: 1.35, huile: 1.25, av: 26, vit: 1.27, prep: .68, pts: 3, traque: 4, sans: 1, c: '#c86bff' },
};
const COULEURS = ['#ffb457', '#62c8ff', '#8be27a', '#ff7fb6', '#b79bff'];
