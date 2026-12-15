/* Hex Défense — textes (français / anglais), décors, succès. L(fr,en) choisit la langue en cours. */
(function(root){'use strict';
const D={lang:'fr'};
const L=(f,e)=>D.lang==='en'?e:f;
const H={
  gameplay1:{n:()=>'Axel',c:'#3f8cff',c2:'#1c4fb0',hair:'#6b3d17',s:'swap',
    short:()=>L('Échange deux cases de place','Swaps two tiles'),
    d:()=>L('Pour 2 €, Axel échange le contenu de deux cases : un garde, un ennemi, une case vide ou lui-même. Parfait pour éloigner un boss ou sauver sa peau.','For €2, Axel swaps the content of two tiles: a guard, an enemy, an empty tile or himself.')},
  gameplay3:{n:()=>'Midas',c:'#e0a21f',c2:'#8a5a06',hair:'#1d1a1a',s:'doubler',
    short:()=>L("Double son argent, peut s'endetter",'Doubles his money, can go into debt'),
    d:()=>L("Midas reçoit un doubleur d'argent toutes les 3 minutes. Il peut aussi s'endetter jusqu'à la plus grosse somme qu'il a possédée.",'Midas gets a money doubler every 3 minutes. He can also go into debt, down to the biggest amount he ever owned.')},
  gameplay5:{n:()=>'Enzo',c:'#f0552b',c2:'#97240a',hair:'#25233a',s:'horde',
    short:()=>L('Choisit les ennemis de chaque vague','Chooses the enemies of each wave'),
    d:()=>L("Enzo décide combien d'ennemis de chaque sorte arrivent (14 au minimum, 600 par sorte et par partie). Plus d'ennemis, c'est plus de danger mais plus d'argent.",'Enzo decides how many enemies of each kind come (at least 14, 600 per kind and per game). More enemies mean more danger but more money.')},
  gameplay6:{n:()=>'Iris',c:'#22c7a4',c2:'#0d6e5c',hair:'#efe6c4',s:'ally',
    short:()=>L('Invoque des alliés','Summons allies'),
    d:()=>L('Iris invoque des alliés (10 PV). Chaque allié a ses propres prix, tout neufs, pour les gardes et les points. Mais les ennemis les attaquent aussi !','Iris summons allies (10 HP). Each ally has its own fresh prices for guards and points. But enemies attack them too!')},
  gameplay8:{n:()=>'Gaston',c:'#e8894a',c2:'#97481a',hair:'#573619',s:'grow',
    short:()=>L('Grossit et profite des cases dorées','Grows and uses golden tiles'),
    d:()=>L("Gaston grossit d'une case tous les 3 gardes achetés (+25 PV, et chaque case de son corps frappe). La moitié des cases sont dorées : un garde posé dessus fait +1 dégât et 50 % de dégâts en plus, mais les ennemis y courent 15 % plus vite.",'Gaston grows by one tile every 3 guards bought (+25 HP, and each body tile strikes). Half the tiles are golden: a guard there gets +1 damage and 50% more damage, but enemies run 15% faster on them.')},
  gameplay9:{n:()=>L('Voyageur','Traveler'),c:'#8a6cf0',c2:'#46309c',hair:'#2d2350',s:'trait',
    short:()=>'',d:()=>L("Le Voyageur n'a pas de pouvoir à lui : ce sont les Choses qui lui en donnent.",'The Traveler has no power of his own: Things give him some.')}
};
const G={
  garde :{n:()=>L('Garde','Guard'),c:'#f0b03c',d:()=>L('Solide et pas cher. Il frappe les ennemis des cases voisines.','Solid and cheap. Strikes enemies on neighbouring tiles.')},
  archer:{n:()=>'Archer',c:'#6fce5a',d:()=>L('Tire à 2 cases de distance, mais chaque flèche fait un peu moins mal.','Shoots 2 tiles away, but each arrow hurts a bit less.')},
  mage  :{n:()=>'Mage',c:'#c07bff',d:()=>L('Son explosion touche tous les ennemis groupés autour de la cible. Lent et cher.','The blast hits every enemy around the target. Slow and expensive.')},
  givre :{n:()=>L('Givre','Frost'),c:'#6fd6ff',d:()=>L("Ralentit les ennemis de 45 % pendant 1,6 seconde. Peu de dégâts : il aide les autres.",'Slows enemies by 45% for 1.6 seconds. Low damage: helps the others.')}
};
const F={
  fast :{n:()=>L('Rapide','Fast'),c:'#35c8ee',d:()=>L('Court 50 % plus vite que les autres.','Runs 50% faster than the others.')},
  hp   :{n:()=>L('Costaud','Tough'),c:'#f2c230',d:()=>L('40 % de vie en plus.','40% more health.')},
  dmg  :{n:()=>L('Brute','Brute'),c:'#ff5a4a',d:()=>L('Fait 50 % de dégâts en plus.','Deals 50% more damage.')},
  shell:{n:()=>L('Carapace','Shell'),c:'#9aa7bd',d:()=>L('Sa carapace arrête les 2 premiers coups, quels qu’ils soient. Les gardes rapides la cassent vite.','Its shell stops the first 2 hits, whatever they are. Fast guards break it quickly.')},
  split:{n:()=>L('Gluant','Slime'),c:'#7ddc5a',d:()=>L('Se coupe en deux petits quand il meurt.','Splits into two small ones when it dies.')},
  mini :{n:()=>L('Petit gluant','Small slime'),c:'#a6ee88',d:()=>L('Un morceau de Gluant : fragile mais rapide.','A piece of Slime: fragile but quick.')},
  heal :{n:()=>L('Soigneuse','Healer'),c:'#ff8fc4',d:()=>L('Soigne de 12 % les ennemis proches toutes les 2 secondes.','Heals nearby enemies by 12% every 2 seconds.')},
  boss :{n:()=>'Boss',c:'#b04dff',d:()=>L('Arrive toutes les 10 vagues. Lent, très résistant, il fait 3 dégâts par seconde… et rapporte 10 fois plus.','Comes every 10 waves. Slow, very tough, deals 3 damage per second… and pays 10 times more.')}
};
const T={
  incarnateAxel:['Âme d’Axel','Axel’s Soul','Tu empruntes le pouvoir d’Axel : échanger deux cases.','You borrow Axel’s power: swapping two tiles.'],
  incarnateMidas:['Âme de Midas','Midas’s Soul','Tu empruntes le pouvoir de Midas : un doubleur d’argent toutes les 3 minutes, et le droit de t’endetter.','You borrow Midas’s power: a money doubler every 3 minutes, and the right to go into debt.'],
  incarnateEnzo:['Âme d’Enzo','Enzo’s Soul','Tu empruntes le pouvoir d’Enzo : choisir les ennemis de chaque vague.','You borrow Enzo’s power: choosing the enemies of each wave.'],
  incarnateGaston:['Âme de Gaston','Gaston’s Soul','Tu empruntes le pouvoir de Gaston : ton corps grossit et la moitié des cases sont dorées.','You borrow Gaston’s power: your body grows and half the tiles are golden.'],
  incarnateIris:['Âme d’Iris','Iris’s Soul','Tu empruntes le pouvoir d’Iris : invoquer des alliés.','You borrow Iris’s power: summoning allies.'],
  livingCrystal:['Cristal Vivant','Living Crystal','Chaque cristal compte double au prestige, mais il faut le poser sur la carte (20 PV) et les ennemis peuvent le détruire.','Each crystal counts double at prestige, but must be placed on the map (20 HP) and enemies can destroy it.'],
  doubleTrait:['Dédoublement','Duplication','Tu possèdes deux autres Choses en même temps.','You own two other Things at once.'],
  wanderingHero:['Héros Nomade','Wandering Hero','Toutes les 2 vagues, ton héros se téléporte au hasard. En échange, un garde coûte seulement 1 € de plus que le nombre de gardes posés.','Every 2 waves your hero teleports at random. In exchange, a guard only costs €1 more than the number of guards placed.'],
  shufflingGuards:['Chaises Musicales','Musical Chairs','Tous les 5 gardes posés, ils échangent tous leurs places. En échange, tu peux déplacer ton héros toutes les 30 secondes.','Every 5 guards placed, they all swap places. In exchange, you can move your hero every 30 seconds.'],
  sideGarrison:['Garnison Annexe','Side Garrison','Une petite carte de 6 cases se remplit toute seule. Ses gardes tirent partout, 20 % plus vite, et deviennent plus forts toutes les 5 vagues.','A small 6-tile map fills by itself. Its guards shoot anywhere, 20% faster, and get stronger every 5 waves.'],
  massTeleport:['Convergence','Convergence','Toutes les 40 secondes, choisis une case : tous les ennemis y sont téléportés.','Every 40 seconds, pick a tile: all enemies are teleported there.'],
  mobileGuards:['Gardes Baladeurs','Wandering Guards','Tes gardes marchent vers les ennemis au lieu de rester sur place. Tu peux améliorer leur vitesse.','Your guards walk towards enemies instead of standing still. You can upgrade their speed.'],
  invisibleEnemies:['Ombres','Shadows','Tous les ennemis sont invisibles.','All enemies are invisible.'],
  spellZones:['Rituels de Zone','Zone Rituals','Un sort sur 4 cases toutes les 3 vagues, pendant une vague. Or : les ennemis tués dedans rapportent le double. Flétrissement : ils y perdent 10 % de leur vie par seconde.','One spell on 4 tiles every 3 waves, lasting a wave. Gold: enemies killed inside pay double. Wither: they lose 10% of their health per second.'],
  randomSpeed:['Chaos Temporel','Time Chaos','Tu ne choisis plus la vitesse : elle change au hasard à chaque vague, de x1 à x7.','You no longer choose the speed: it changes at random each wave, from x1 to x7.'],
  randomStatChance:['Étincelle Hasardeuse','Random Spark','Chaque seconde, un garde au hasard peut s’améliorer tout seul. Achète de la chance, jusqu’à 10 %.','Each second, a random guard may upgrade itself. Buy luck, up to 10%.'],
  hiddenCosts:['Marché Obscur','Dark Market','Tous les prix sont cachés, mais les ennemis ont 20 % de vie en moins.','All prices are hidden, but enemies have 20% less health.'],
  startWithSevenGuards:['Septuor Improvisé','Improvised Septet','Chaque partie commence avec 7 gardes, posés au hasard.','Each game starts with 7 guards, placed at random.']
};
const DECORS=[
  {key:'desert',n:()=>L('Désert','Desert'),bg:['#5a3320','#1d0f0c'],a:'#e9b765',b:'#dba552',side:'#8a552a',edge:'#f8d998',hi:'#ff8a3c',acc:'#ffb547',prop:'desert',dark:0},
  {key:'forest',n:()=>L('Forêt','Forest'),bg:['#173a2c','#07140f'],a:'#4f8a4a',b:'#457d43',side:'#2c3d22',edge:'#8fc672',hi:'#ffd05c',acc:'#8ee06a',prop:'forest',dark:0},
  {key:'characters',n:()=>L('Prairie','Meadow'),bg:['#3d86b8','#173a63'],a:'#9bd45c',b:'#8bc74e',side:'#8a6236',edge:'#d5f59a',hi:'#fff07a',acc:'#ffd75e',prop:'meadow',dark:0},
  {key:'epure',n:()=>L('Nuit','Night'),bg:['#1c1f4a','#070818'],a:'#3a3f78',b:'#333769',side:'#191b3d',edge:'#7d86ff',hi:'#7df3ff',acc:'#7dd3ff',prop:'night',dark:1}
];
/* Succès : s = statistiques cumulées, r = résultat de la partie qui vient de finir */
const A=[
  ['w10','wave',()=>L('Atteins la vague 10','Reach wave 10'),s=>[s.maxWave,10]],
  ['w20','wave',()=>L('Atteins la vague 20','Reach wave 20'),s=>[s.maxWave,20]],
  ['w35','wave',()=>L('Atteins la vague 35','Reach wave 35'),s=>[s.maxWave,35]],
  ['win','trophy',()=>L('Survis aux 15 minutes','Survive the 15 minutes'),s=>[s.wins,1]],
  ['win5','trophy',()=>L('Survis avec les 5 héros','Survive with all 5 heroes'),s=>[Object.keys(s.winH||{}).length,5]],
  ['p1k','star',()=>L('Marque 1 000 points en une partie','Score 1,000 points in one game'),s=>[s.maxPts,1000]],
  ['p5k','star',()=>L('Marque 5 000 points en une partie','Score 5,000 points in one game'),s=>[s.maxPts,5000]],
  ['p12k','star',()=>L('Marque 12 000 points en une partie','Score 12,000 points in one game'),s=>[s.maxPts,12000]],
  ['k1k','horde',()=>L('Bats 1 000 ennemis','Beat 1,000 enemies'),s=>[s.kills,1000]],
  ['k20k','horde',()=>L('Bats 20 000 ennemis','Beat 20,000 enemies'),s=>[s.kills,20000]],
  ['b1','boss',()=>L('Bats un boss','Beat a boss'),s=>[s.boss,1]],
  ['b25','boss',()=>L('Bats 25 boss','Beat 25 bosses'),s=>[s.boss,25]],
  ['all4','garde',()=>L('Pose les 4 sortes de gardes en une partie','Place all 4 kinds of guards in one game'),s=>[s.maxKinds,4]],
  ['g5','up',()=>L('Monte un garde à 5 étoiles','Raise a guard to 5 stars'),s=>[s.maxStars,5]],
  ['pr1','prestige',()=>L('Fais ton premier prestige','Do your first prestige'),s=>[s.prestiges,1]],
  ['bo50','prestige',()=>L('Atteins +50 % de dégâts en mode Infini','Reach +50% damage in Infinite mode'),s=>[s.maxBonus,50]],
  ['t9','trait',()=>L('Découvre 9 Choses','Discover 9 Things'),s=>[Object.keys(s.traits||{}).length,9]],
  ['t18','trait',()=>L('Découvre les 18 Choses','Discover all 18 Things'),s=>[Object.keys(s.traits||{}).length,18]],
  ['d1','daily',()=>L('Joue 1 Défi du jour','Play 1 Daily Challenge'),s=>[s.daily,1]],
  ['d7','daily',()=>L('Joue 7 Défis du jour','Play 7 Daily Challenges'),s=>[s.daily,7]]
];
/* Symboles dessinés en SVG (24×24, couleur du texte) */
const I={
  money:'<circle cx="12" cy="12" r="9" fill="#ffcf4a" stroke="#a86f00" stroke-width="1.6"/><path d="M15.5 8.6a4.6 4.6 0 1 0 0 6.8M7 11h6M7 13.4h5" stroke="#7a4d00" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  star:'<path d="M12 2.6l2.8 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.8 3.2 1.3-6.5L2.6 9.4l6.6-.8z" fill="#ff8ae2" stroke="#8b2a78" stroke-width="1.4" stroke-linejoin="round"/>',
  heart:'<path d="M12 20.5S3 15 3 8.8C3 5.8 5.2 4 7.6 4 9.5 4 11.2 5 12 6.8 12.8 5 14.5 4 16.4 4 18.8 4 21 5.8 21 8.8 21 15 12 20.5 12 20.500z" fill="#ff5566" stroke="#8d1426" stroke-width="1.5"/>',
  wave:'<path d="M6 3v18" stroke="#e8e2d0" stroke-width="2.4" stroke-linecap="round"/><path d="M7 4h12l-3.5 4.500L19 13H7z" fill="#ff6a4d" stroke="#8f2413" stroke-width="1.4" stroke-linejoin="round"/>',
  clock:'<circle cx="12" cy="13" r="8.5" fill="#e9f4ff" stroke="#37648f" stroke-width="1.8"/><path d="M12 8.500V13l3 2M9.5 2.500h5" stroke="#24466a" stroke-width="2" fill="none" stroke-linecap="round"/>',
  crystal:'<path d="M12 2l6 7-6 13L6 9z" fill="#6fe9ff" stroke="#127089" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 9h12M12 2l-2 7 2 13 2-13z" stroke="#127089" stroke-width="1" fill="rgba(255,255,255,.45)"/>',
  prestige:'<path d="M4 18h16l1.5-11-5 4L12 4l-4.5 7-5-4z" fill="#ffd04a" stroke="#8d5d00" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.5 21h15" stroke="#ffd04a" stroke-width="2.2" stroke-linecap="round"/>',
  swap:'<path d="M4 9h13l-3.5-4M20 15H7l3.5 4" stroke="#8fc0ff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  doubler:'<circle cx="9" cy="10" r="6.5" fill="#ffcf4a" stroke="#8a5a06" stroke-width="1.5"/><circle cx="15.5" cy="14.5" r="6.5" fill="#ffe08a" stroke="#8a5a06" stroke-width="1.5"/><text x="15.5" y="17.7" font-size="9" font-weight="900" text-anchor="middle" fill="#6b4300" font-family="sans-serif">x2</text>',
  horde:'<circle cx="7" cy="14" r="4.6" fill="#35c8ee"/><circle cx="17" cy="14" r="4.6" fill="#f2c230"/><circle cx="12" cy="9" r="5" fill="#ff5a4a"/><path d="M10.5 8.600h.1M13.5 8.600h.1" stroke="#2a0d0a" stroke-width="2" stroke-linecap="round"/>',
  ally:'<circle cx="12" cy="8" r="4.5" fill="#8ff0da" stroke="#0d6e5c" stroke-width="1.5"/><path d="M4 21c0-5 3.5-7.5 8-7.500s8 2.5 8 7.500z" fill="#22c7a4" stroke="#0d6e5c" stroke-width="1.5"/>',
  grow:'<circle cx="12" cy="12" r="5" fill="#e8894a"/><path d="M12 5V1.500M12 22.500V19M5 12H1.500M22.5 12H19" stroke="#ffc79b" stroke-width="2.4" stroke-linecap="round"/>',
  trait:'<path d="M12 2l2.2 6.600L21 11l-6.8 2.400L12 20l-2.2-6.600L3 11l6.8-2.400z" fill="#c9a6ff" stroke="#5b2fb0" stroke-width="1.4" stroke-linejoin="round"/><circle cx="19" cy="19" r="2" fill="#ffd75e"/>',
  boss:'<path d="M5 9L3 3l5 3h8l5-3-2 6c1.5 8-2 12-7 12S3.5 17 5 9z" fill="#b04dff" stroke="#4b1180" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.5 11l2 1.500M15.5 11l-2 1.500M9 17h6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
  trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3.500c0 4 1.5 5.5 4 5.500M17 5h3.500c0 4-1.5 5.5-4 5.5" fill="#ffd04a" stroke="#8d5d00" stroke-width="1.5"/><path d="M12 14v4M8 21h8M9.5 18h5" stroke="#ffd04a" stroke-width="2.4" stroke-linecap="round"/>',
  daily:'<rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="#eef5ff" stroke="#37648f" stroke-width="1.5"/><path d="M3.5 10h17" stroke="#ff6a4d" stroke-width="3"/><path d="M8 3v4M16 3v4" stroke="#37648f" stroke-width="2" stroke-linecap="round"/>',
  up:'<path d="M12 3l8 9h-4.500v8h-7v-8H4z" fill="#ff9a4d" stroke="#8a3d05" stroke-width="1.5" stroke-linejoin="round"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  exit:'<path d="M10 4H5v16h5M9 12h11M16 7.500l4.5 4.5-4.5 4.5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  gear:'<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M12 2.500v3.500M12 18v3.500M2.5 12H6M18 12h3.500M5.3 5.300l2.5 2.500M16.2 16.200l2.5 2.500M5.3 18.700l2.5-2.500M16.2 7.800l2.5-2.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  book:'<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  help:'<path d="M3 9l9-5 9 5-9 5zM7 11.500V16c3 2.5 7 2.5 10 0v-4.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.900V15h7v-1.100A6 6 0 0 0 12 3z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
  speed:'<path d="M4 5l8 7-8 7zM12 5l8 7-8 7z" fill="currentColor"/>',
  inf:'<path d="M12 12c-2-3-3.5-4.5-5.5-4.500a4.5 4.5 0 0 0 0 9C8.5 16.5 10 15 12 12s3.5-4.5 5.5-4.500a4.5 4.5 0 0 1 0 9C15.5 16.5 14 15 12 12z" stroke="currentColor" stroke-width="2.6" fill="none"/>',
  move:'<path d="M12 3v18M3 12h18M12 3L9.5 5.500M12 3l2.5 2.500M12 21l-2.5-2.500M12 21l2.5-2.500M3 12l2.5-2.500M3 12l2.5 2.500M21 12l-2.5-2.500M21 12l-2.5 2.5" stroke="#b9e3ff" stroke-width="2" fill="none" stroke-linecap="round"/>',
  conv:'<circle cx="12" cy="12" r="3" fill="#ff8ae2"/><path d="M3 3l5 5M21 3l-5 5M3 21l5-5M21 21l-5-5" stroke="#ff8ae2" stroke-width="2.4" stroke-linecap="round"/>',
  wither:'<path d="M12 3c5 5 6.5 8 6.5 11a6.5 6.5 0 0 1-13 0C5.5 11 7 8 12 3z" fill="#a35cff" stroke="#4b1180" stroke-width="1.5"/><path d="M9.5 14h.1M14.5 14h.1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'
};
const ic=(n,s)=>`<svg class="ic" viewBox="0 0 24 24" ${s?`style="width:${s}px;height:${s}px"`:''} aria-hidden="true">${I[n]||''}</svg>`;
const trait=id=>({id,n:L(T[id][0],T[id][1]),d:L(T[id][2],T[id][3])});
root.HexData=Object.assign(D,{L,H,G,F,T,A,I,ic,trait,DECORS});
})(window);
