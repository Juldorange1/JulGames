/* Panthéa — English. Keys = the French text used in the code. */
(function () {
  'use strict';
  const D = I18N.DICT.en;
  Object.assign(D.ui, {
    'Bot facile': 'Easy bot', 'Bot normal': 'Normal bot', 'Bot impossible': 'Impossible bot', 'À deux': 'Two players',
    'Pour apprendre.': 'To learn the game.', 'Un vrai adversaire.': 'A real opponent.', 'Il calcule loin et apprend tes habitudes.': 'Thinks far ahead and learns your habits.',
    'Deux joueurs sur le même écran.': 'Two players on the same screen.',
    'Dieu': 'God', 'Garde': 'Guard', 'Soldat': 'Soldier', 'Joueur': 'Player',
    'Le décor change : {d}.': 'The scenery changes: {d}.', 'Musique (M)': 'Music (M)', 'Effets sonores (N)': 'Sound effects (N)', 'Paramètres (O)': 'Settings (O)',
    'Revenir un coup en arrière (Ctrl+Z ou U)': 'Undo one move (Ctrl+Z or U)',
    'Tu commences avec 60 mana au lieu de 100': 'You start with 60 mana instead of 100', 'L’adversaire commence avec 160 mana': 'The opponent starts with 160 mana',
    'L’adversaire a déjà un garde posé': 'The opponent already has a guard on the map', 'L’adversaire joue en premier': 'The opponent plays first',
    'Carte plus sauvage d’un niveau': 'Map one level wilder', 'Un événement à coup sûr': 'A guaranteed event', 'L’adversaire a déjà recruté un dieu': 'The opponent has already recruited a god',
    'Bonjour, <b>{p}</b> !': 'Hello, <b>{p}</b>!', 'Emplacement libre': 'Empty slot', 'Commence une nouvelle partie.': 'Start a new run.', 'Nouvelle partie': 'New run',
    '{w} victoire(s) dont {h} difficile(s) · {l} défaite(s)': '{w} win(s), {h} hard · {l} loss(es)', 'affrontement n°{n}': 'battle #{n}', '(en cours)': '(in progress)',
    '{g} dieux · {a} gardes · carte niv. {m} · événements {e} %': '{g} gods · {a} guards · map lvl {m} · events {e}%',
    'Continuer': 'Continue', 'Supprimer': 'Delete', 'Sûr ? Re-clique': 'Sure? Click again', 'Les noms des deux joueurs': 'The two players’ names',
    'Joueur 1': 'Player 1', 'Joueur 2': 'Player 2', 'Commencer': 'Start', 'À découvrir': 'Locked', 'Partie {n}': 'Run {n}', 'affrontement': 'battle',
    'victoires': 'wins', 'dont difficiles': 'hard wins', 'défaites': 'losses', 'Dieux dans la réserve': 'Gods in the pool', 'Gardes dans la réserve': 'Guards in the pool',
    '2 de chaque': '2 of each', 'Progression': 'Progress', 'Tous les gardes sont débloqués': 'All guards unlocked', 'Nouveau garde : victoires': 'New guard: wins',
    'Nouveau garde : victoires normales': 'New guard: normal wins', '… ou victoires difficiles d’affilée': '… or hard wins in a row', 'Tous les dieux sont débloqués': 'All gods unlocked',
    'Nouveau dieu : victoires': 'New god: wins', 'Nouveau dieu : victoires normales': 'New god: normal wins', '… ou victoires difficiles': '… or hard wins',
    'Cartes au maximum': 'Maps at maximum', 'Carte plus sauvage (niv. {n}/4) : victoires': 'Wilder map (lvl {n}/4): wins', 'Événements à chaque affrontement': 'Events every battle',
    'Événements +25 % ({e} % aujourd’hui) : victoires': 'Events +25% ({e}% now): wins', 'Celui qui commence est tiré au sort à chaque affrontement.': 'Who starts is drawn at random every battle.',
    'Reprendre l’affrontement n°{n}': 'Resume battle #{n}', 'Abandonner l’affrontement': 'Forfeit the battle', 'Lancer l’affrontement n°{n}': 'Start battle #{n}',
    'Affrontement normal': 'Normal battle', 'Compte pour les victoires normales.': 'Counts as a normal win.', 'Affrontement difficile': 'Hard battle',
    'Débloque plus vite les gardes et les dieux.': 'Unlocks guards and gods faster.', '📖 Codex': '📖 Codex', '← Menu': '← Menu', 'Sûr ? Ça compte comme une défaite': 'Sure? It counts as a loss',
    '🗺️ Cartes plus sauvages : niveau {n} — {d}': '🗺️ Wilder maps: level {n} — {d}', '🎲 Chance d’événement : {e} %': '🎲 Event chance: {e}%',
    'Nouveau dieu débloqué !': 'New god unlocked!', 'Nouveau garde débloqué !': 'New guard unlocked!', 'Choisis celui qui rejoint la réserve pour tous les prochains affrontements.': 'Choose the one that joins the pool for all future battles.',
    'Éclair': 'Lightning', 'Survie': 'Survival', 'Sans une égratignure': 'Without a scratch', 'Carnage': 'Carnage',
    'Gagne en jouant le moins de tours possible.': 'Win in as few turns as possible.', 'Le bot impossible veut ta peau : tiens le plus de tours possible (et gagne si tu peux).': 'The impossible bot is after you: last as many turns as you can (and win if you can).',
    'Gagne en perdant le moins de persos possible.': 'Win while losing as few units as possible.', 'Tue le plus de persos possible en 25 de tes tours.': 'Kill as many units as possible in 25 of your turns.',
    'Défi du jour': 'Daily challenge', 'points de défi du jour': 'daily challenge points', 'Ton meilleur score aujourd’hui : <b>{p} points</b>': 'Your best score today: <b>{p} points</b>',
    'Pas encore joué aujourd’hui.': 'Not played yet today.', 'Rejouer le défi': 'Replay the challenge', 'Jouer le défi': 'Play the challenge',
    'Nouveau défi chaque jour. Seul ton meilleur score du jour compte.': 'A new challenge every day. Only your best score of the day counts.',
    'Événement !': 'Event!', '{b} parie que <b>{x}</b> perdra en premier.': '{b} bets that <b>{x}</b> will lose first.',
    '{p} parie : qui perdra en premier un dieu ou 2 gardes ?': '{p} bets: who will first lose a god or 2 guards?', 'Commencer l’affrontement': 'Start the battle', 'Retour': 'Back',
    'Carte : {m}.': 'Map: {m}.', 'Événement : {e}.': 'Event: {e}.', 'Objectif : {g}.': 'Goal: {g}.', 'Tirage au sort : {p} commence.': 'Coin toss: {p} starts.',
    'Draft : on se partage toute la réserve, chacun son tour.': 'Draft: the whole pool is shared out, taking turns.', 'Affrontement illisible : il a été effacé.': 'Unreadable battle: it was deleted.',
    'Affrontement repris.': 'Battle resumed.', 'Partie {n} · affrontement {a}': 'Run {n} · battle {a}', 'Tu as pioché : {x}': 'You drew: {x}',
    '{p} gagne {m} mana (Martyr).': '{p} gains {m} mana (Martyr).', 'Pari : {p} perd en premier !': 'Bet: {p} loses first!', 'Draft terminé, l’affrontement commence.': 'Draft over, the battle begins.',
    '{p} tient le centre : {n}/3.': '{p} holds the centre: {n}/3.', '{p} reçoit du mana (sources, marée…).': '{p} receives mana (springs, tide…).', '25 tours joués.': '25 turns played.',
    '+2 actions': '+2 actions', 'Défi terminé': 'Challenge over', 'Match nul': 'Draw', 'Victoire de {p} !': '{p} wins!', 'Victoire !': 'Victory!', 'Défaite…': 'Defeat…',
    '{p} points de défi du jour': '{p} daily challenge points', 'ton record du jour reste {b}': 'your best today stays {b}', 'nouveau record du jour !': 'new best of the day!',
    'Tu débloques quelque chose !': 'You unlocked something!', 'Fin : {t}': 'End: {t}', 'Retour au menu': 'Back to menu', 'Voir la carte': 'See the map',
    'L’affrontement est fini.': 'The battle is over.', 'Aucun coup à annuler.': 'No move to undo.', 'Coup annulé.': 'Move undone.',
    'du haut': 'top', 'du bas': 'bottom', 'de gauche': 'left', 'de droite': 'right', 'le centre': 'the centre', '2e ligne': '2nd line', 'bord': 'edge',
    'recrute {x}': 'recruits {x}', 'ranime {x}': 'revives {x}', 'recruter': 'recruit', 'placer': 'place', 'activer {x} ({c})': 'activate {x} ({c})',
    '{p} recrute {x}': '{p} recruits {x}', '{p} donne {x} à {o}': '{p} gives {x} to {o}', '{p} prend {x}': '{p} takes {x}', '{p} pioche une pièce face cachée': '{p} draws a face-down piece',
    '{p} place {x} en {c}': '{p} places {x} on {c}', '(gratuit, case noire)': '(free, dark square)', '{p} active {x} en {c}': '{p} activates {x} on {c}',
    '{p} passe son tour': '{p} passes', '{p} annonce : {d}': '{p} announces: {d}', '{n} mort': '{n} death', '{n} morts': '{n} deaths',
    'Ce perso n’a aucune action possible pour l’instant.': 'This unit has no possible action right now.', 'Tu ne peux plus activer de perso (Silence).': 'You can’t activate units anymore (Silence).',
    'Pas assez de mana ({c} nécessaires).': 'Not enough mana ({c} needed).', 'Tu dois faire l’action que tu as annoncée.': 'You must do the action you announced.',
    '{p} a gagné': '{p} won', 'Au tour de {p}': '{p}’s turn', 'draft': 'draft', 'annonce': 'announcement', '{n} actions restantes': '{n} actions left',
    'Centre : {n}/3': 'Centre: {n}/3', 'Pertes : {n}': 'Losses: {n}', 'Ne peut plus placer : {n} tour(s)': 'Can’t place: {n} turn(s)', 'Ne peut plus activer : {n} tour(s)': 'Can’t activate: {n} turn(s)',
    'Martyr : +40 mana par mort au prochain tour': 'Martyr: +40 mana per death next turn', 'Case bénie : {c}': 'Blessed square: {c}', 'Annonce : {d}': 'Announced: {d}', 'Parie sur {p}': 'Bets on {p}',
    '? × {n} (cachés)': '? × {n} (hidden)', 'vide': 'empty', 'réfléchit…': 'thinking…', 'Gardes perdus': 'Guards lost', 'Dieux': 'Gods', 'aucun engagé': 'none committed', 'À placer': 'To place',
    'Draft inversé — ce que reçoit l’adversaire': 'Reverse draft — what your opponent receives', 'Draft caché': 'Hidden draft', 'Réserve commune (recruter)': 'Shared pool (recruit)',
    'face cachée': 'face down', 'Piocher': 'Draw', 'Vide — tout a été recruté.': 'Empty — everything has been recruited.', 'Gardes': 'Guards', 'Soldats': 'Soldiers', '{p} réfléchit…': '{p} is thinking…',
    'Draft inversé : choisis dans la réserve commune un perso… qui ira à ton adversaire !': 'Reverse draft: pick a unit from the shared pool… it goes to your opponent!',
    'Draft caché : pioche une pièce face cachée.': 'Hidden draft: draw a face-down piece.',
    'Annonce ta prochaine action : recruter, placer, ou touche un de tes persos pour annoncer que tu l’activeras.': 'Announce your next action: recruit, place, or tap one of your units to announce you will activate it.',
    'Annoncer : recruter': 'Announce: recruit', 'Annoncer : placer': 'Announce: place',
    'Place <b>{x}</b> dans ta zone de placement (cases encadrées de ta couleur).': 'Place <b>{x}</b> in your deployment zone (squares framed in your colour).',
    'Les cases vertes (noires) sont gratuites.': 'Green (dark) squares are free.', 'Annuler': 'Cancel', 'choisis une case en surbrillance.': 'pick a highlighted square.',
    'Ranimer': 'Revive', 'Activer {x}': 'Activate {x}', 'Le centre': 'The centre', 'Bord': 'Edge', 'Valider (s’arrêter là)': 'Confirm (stop here)',
    'Ton action : <b>recruter</b> (réserve commune), <b>placer</b> (tes persos à placer) ou <b>activer</b> un de tes persos sur la carte.': 'Your action: <b>recruit</b> (shared pool), <b>place</b> (your units to place) or <b>activate</b> one of your units on the map.',
    'Tu as annoncé : <b>{d}</b>. Tu dois le faire.': 'You announced: <b>{d}</b>. You must do it.', 'Passer mon tour': 'Pass my turn', 'Aucune action possible : passe ton tour.': 'No action possible: pass your turn.',
    'réserve commune': 'shared pool', 'Sort : {c} mana': 'Spell: {c} mana', 'Aucun perso à activer.': 'No unit to activate.',
    'Annuler la sélection, fermer une fenêtre': 'Cancel the selection, close a window', 'Annuler le coup': 'Undo the move', 'Choisir le perso suivant / précédent': 'Select the next / previous unit',
    'Boutons sous la carte (sorts, choix, recrues…)': 'Buttons under the map (spells, choices, recruits…)', 'Valider, continuer': 'Confirm, continue', 'Passer son tour': 'Pass your turn',
    'Codex': 'Codex', 'Paramètres': 'Settings', 'Musique / effets sonores': 'Music / sound effects', 'Tutoriel': 'Tutorial', 'Plein écran': 'Fullscreen',
    'Menu : ouvrir une partie': 'Menu: open a run', 'Menu : défi du jour': 'Menu: daily challenge', 'Partie : affrontement normal / difficile': 'Run: normal / hard battle',
    '📜 Règles': '📜 Rules', '⬢ Dieux': '⬢ Gods', '🛡️ Gardes': '🛡️ Guards', '● Soldat': '● Soldier', '🎲 Événements': '🎲 Events', '🗺️ Cartes': '🗺️ Maps',
    '🌲 Décors': '🌲 Scenery', '🤖 Bots': '🤖 Bots', '📈 Progression': '📈 Progress', '⌨️ Raccourcis': '⌨️ Shortcuts',
    'case où il peut aller': 'square it can reach', '2e pas': '2nd step', 'ennemi qu’il peut tuer': 'enemy it can kill', 'zone frappée': 'area hit', 'perso qu’il peut choisir': 'unit it can pick',
    'de départ': 'starter', 'dans ta partie': 'in your run', 'plus fréquent': 'more frequent', 'Objectifs mystère': 'Mystery goals',
    'Pour tous les objectifs : au bout de 60 tours chacun (30 pour l’Endurance), celui qui a perdu le moins de persos gagne.': 'For every goal: after 60 turns each (30 for Endurance), whoever lost the fewest units wins.',
    '17 cartes. Elles se débloquent quand la partie devient plus sauvage (niveau 0 à 4). Or = ta zone de placement, violet = celle de l’adversaire.': '17 maps. They unlock as your run gets wilder (level 0 to 4). Gold = your deployment zone, purple = your opponent’s.',
    'niveau {n}': 'level {n}', 'Cases spéciales': 'Special squares', 'Peu nombreuses, elles apparaissent sur les cartes plus sauvages (niveau 2 et plus), toujours par paires face à face.': 'Few of them, they appear on wilder maps (level 2 and up), always in mirrored pairs.',
    'Niveaux de sauvagerie': 'Wildness levels', 'Niveau {n}': 'Level {n}', 'D’autres exemples': 'Other examples',
    'Le décor change tout seul toutes les 3 à 7 minutes et à chaque affrontement (tu peux en fixer un dans les Paramètres).': 'The scenery changes on its own every 3 to 7 minutes and every battle (you can lock one in the Settings).',
    'en ce moment': 'right now', 'Joue souvent au hasard et rate des prises. Parfait pour apprendre.': 'Often plays randomly and misses captures. Perfect to learn.',
    'Regarde 2 coups à l’avance, voit les menaces immédiates.': 'Looks 2 moves ahead and sees immediate threats.',
    'Calcule loin (environ 5 secondes par coup), lit les menaces, et apprend tes habitudes d’une partie à l’autre. Il n’a aucun avantage : seulement un meilleur raisonnement.': 'Thinks far ahead (about 5 seconds per move), reads threats and learns your habits from one run to the next. It has no advantage: only better reasoning.',
    'Caractères': 'Personalities',
    'À chaque affrontement, le bot reçoit un caractère tiré au hasard. Il change sa façon de jouer, pas sa force. Le bot impossible en a moins : il s’adapte surtout à la position.': 'Every battle, the bot gets a random personality. It changes how it plays, not how strong it is. The impossible bot has less of it: it mostly adapts to the position.',
    'Avant chaque affrontement, tu choisis : <b>normal</b> ou <b>difficile</b> (avec 2 handicaps tirés au hasard). Tes victoires font avancer ces barres :': 'Before each battle you choose: <b>normal</b> or <b>hard</b> (with 2 random handicaps). Your wins fill these bars:',
    'Nouveau garde': 'New guard', '3 victoires normales, ou 2 victoires difficiles d’affilée. Tu choisis parmi 3.': '3 normal wins, or 2 hard wins in a row. You pick one of 3.',
    'Nouveau dieu': 'New god', '5 victoires normales, ou 3 victoires difficiles. Tu choisis parmi 3.': '5 normal wins, or 3 hard wins. You pick one of 3.',
    'Carte plus sauvage': 'Wilder map', 'toutes les 3 victoires (niveau 0 à 4).': 'every 3 wins (level 0 to 4).', 'Plus d’événements': 'More events', '+25 % toutes les 4 victoires.': '+25% every 4 wins.',
    'Une défaite ou une victoire normale casse la série de victoires difficiles d’affilée.': 'A loss or a normal win breaks the hard-win streak.', 'Handicaps possibles': 'Possible handicaps',
    'Chaque jour, la même carte, la même réserve et le même objectif pour tout le monde. Ton meilleur score du jour s’ajoute à tes points de défi du jour.': 'Every day, the same map, pool and goal for everyone. Your best score of the day adds to your daily challenge points.',
    '<b>Une partie</b> est une suite d’<b>affrontements</b> contre un bot dont tu choisis l’intelligence (ou à deux sur le même écran). Le temps est infini.': 'A <b>run</b> is a series of <b>battles</b> against a bot whose intelligence you choose (or two players on the same screen). There is no time limit.',
    'Au début : <b>3 dieux et 4 sortes de gardes</b> dans la réserve, le plateau classique, aucun événement. Tes victoires débloquent le reste (voir Progression).': 'At the start: <b>3 gods and 4 kinds of guards</b> in the pool, the classic board, no event. Your wins unlock the rest (see Progress).',
    'Chaque joueur commence avec <b>100 mana</b>. Les dieux dépensent du mana pour lancer leur sort.': 'Each player starts with <b>100 mana</b>. Gods spend mana to cast their spell.',
    'À ton tour, <b>une seule action</b> : <b>recruter</b> 1 perso de la réserve commune, <b>placer</b> 1 perso recruté dans ta zone de placement, ou <b>activer</b> 1 de tes persos sur la carte.': 'On your turn, <b>one single action</b>: <b>recruit</b> 1 unit from the shared pool, <b>place</b> 1 recruited unit in your deployment zone, or <b>activate</b> 1 of your units on the map.',
    '<b>But</b> : tuer <b>tous les dieux</b> adverses, ou <b>4 gardes</b> adverses (sauf avec l’Objectif mystère).': '<b>Goal</b>: kill <b>all</b> enemy <b>gods</b>, or <b>4 enemy guards</b> (except with the Mystery goal).',
    'Seuls les <b>soldats</b> ont un sens : ils avancent vers l’adversaire. Les gardes vont dans tous les sens ; les dieux ne bougent pas.': 'Only <b>soldiers</b> have a direction: they advance towards the opponent. Guards move in every direction; gods don’t move.',
    'On prend un ennemi en arrivant sur sa case. Les sorts de zone ne tuent que des ennemis.': 'You capture an enemy by moving onto its square. Area spells only kill enemies.',
    'Celui qui commence est <b>tiré au sort</b>. Tu peux <b>annuler ton dernier coup</b> (↶, Ctrl+Z ou U).': 'Who starts is <b>drawn at random</b>. You can <b>undo your last move</b> (↶, Ctrl+Z or U).',
    'Précisions : « tous les dieux » = l’adversaire a perdu au moins 1 dieu et il ne lui en reste aucun (ni sur la carte, ni à placer) — un dieu jamais recruté ne peut pas mourir. Les trous de la carte sont infranchissables ; un perso poussé dedans meurt. Partie trop longue (200 coups, ou 150 coups sans aucune mort) : le plus de persos vivants gagne, puis le plus de mana, sinon le bot.': 'Details: “all gods” = the opponent has lost at least 1 god and has none left (neither on the map nor to place) — a god never recruited can’t die. Holes in the map can’t be crossed; a unit pushed into one dies. Game too long (200 moves, or 150 moves without any death): the side with the most living units wins, then the most mana, then the bot.',
    'Comment jouer': 'How to play', '<b>Recruter</b> : clique un perso dans la réserve commune (à droite).': '<b>Recruit</b>: click a unit in the shared pool (on the right).',
    '<b>Placer</b> : clique un perso de ta liste « À placer », puis une case de ta zone.': '<b>Place</b>: click a unit in your “To place” list, then a square of your zone.',
    '<b>Activer</b> : clique ton perso sur la carte, puis les cases en surbrillance (vert = déplacement, rouge = attaque, bleu pointillé = choix d’un perso). Les sorts de zone ont des boutons sous la carte (survole-les pour voir la zone).': '<b>Activate</b>: click your unit on the map, then the highlighted squares (green = move, red = attack, dotted blue = pick a unit). Area spells have buttons under the map (hover them to see the area).',
    'Survole un perso ou une case spéciale pour voir ce qu’il fait. Tous les raccourcis clavier sont dans l’onglet Raccourcis.': 'Hover a unit or a special square to see what it does. All keyboard shortcuts are in the Shortcuts tab.',
    'Ton pseudo': 'Your name', 'Ton nom pendant les affrontements': 'Your name during battles', 'Langue': 'Language', 'Musique': 'Music', 'Vrais morceaux libres de droits': 'Real royalty-free tracks',
    'Activée': 'On', 'Coupée': 'Off', 'Effets sonores': 'Sound effects', 'Pas, coups, sorts…': 'Steps, hits, spells…', 'Activés': 'On', 'Coupés': 'Off', 'Décor': 'Scenery',
    'Auto : il change tout seul': 'Auto: it changes on its own', 'Auto': 'Auto', 'Animations': 'Animations', 'Normales': 'Normal', 'Rapides': 'Fast', 'Aucune': 'None',
    'Coordonnées sur la carte': 'Coordinates on the map', 'Lettres et chiffres des cases': 'Letters and numbers of the squares', 'Oui': 'Yes', 'Non': 'No', 'Aussi avec F11': 'Also with F11',
    'Quitter le plein écran': 'Exit fullscreen', 'Apprentissage du bot impossible': 'Impossible bot learning', 'Ce qu’il a retenu de ta façon de jouer': 'What it learned about your play style',
    'Lui faire tout oublier': 'Make it forget everything', 'Tout effacer': 'Erase everything', 'Parties, défis et apprentissage': 'Runs, challenges and learning',
    'Plein écran impossible ici.': 'Fullscreen not available here.', 'Le bot impossible a tout oublié.': 'The impossible bot forgot everything.', 'Tout a été effacé.': 'Everything was erased.',
    'Bienvenue dans Panthéa !': 'Welcome to Panthéa!', 'Un jeu de stratégie au tour par tour sur une carte, un peu comme les échecs. Comment tu t’appelles ?': 'A turn-based strategy game on a map, a bit like chess. What’s your name?',
    'Le but': 'The goal', 'Tue <b>tous les dieux</b> adverses (les hexagones couronnés), ou <b>4 de ses gardes</b> (les boucliers).': 'Kill <b>all</b> enemy <b>gods</b> (the crowned hexagons), or <b>4 of its guards</b> (the shields).',
    'Une action par tour': 'One action per turn', 'À ton tour tu fais <b>une seule chose</b> :': 'On your turn you do <b>one thing</b>:',
    '<b>Recruter</b> un perso dans la réserve commune (à droite) ;': '<b>Recruit</b> a unit from the shared pool (on the right);', '<b>Placer</b> un perso recruté dans ta zone (cases encadrées d’or) ;': '<b>Place</b> a recruited unit in your zone (gold-framed squares);',
    '<b>Activer</b> un de tes persos sur la carte : il se déplace, attaque ou lance un sort.': '<b>Activate</b> one of your units on the map: it moves, attacks or casts a spell.',
    'Dieux et mana': 'Gods and mana', 'Les dieux ne bougent pas : ils lancent des sorts qui coûtent du mana (tu en as 100 au départ). Un dieu posé sur la carte peut être tué ; dans ta réserve, il est à l’abri.': 'Gods don’t move: they cast spells that cost mana (you start with 100). A god on the map can be killed; in your reserve, it is safe.',
    'Les gardes et les soldats': 'Guards and soldiers', 'Chaque garde se déplace à sa façon (le Codex montre leurs déplacements). On tue un ennemi en arrivant sur sa case. Les soldats avancent seulement vers l’adversaire.': 'Each guard moves its own way (the Codex shows their moves). You kill an enemy by moving onto its square. Soldiers only move towards the opponent.',
    'Ta partie évolue': 'Your run evolves', 'Avant chaque affrontement, choisis <b>normal</b> ou <b>difficile</b>. Tes victoires débloquent de nouveaux dieux, de nouveaux gardes, des cartes plus sauvages et des événements.': 'Before each battle, choose <b>normal</b> or <b>hard</b>. Your wins unlock new gods, new guards, wilder maps and events.',
    'Astuce : survole un perso pour lire ce qu’il fait, Ctrl+Z annule un coup, C ouvre le Codex.': 'Tip: hover a unit to read what it does, Ctrl+Z undoes a move, C opens the Codex.',
    'Précédent': 'Previous', 'C’est parti !': 'Let’s go!', 'Suivant': 'Next', 'zones': 'zones',
    'Recrute, place, active. Tue les dieux adverses… ou 4 de leurs gardes.': 'Recruit, place, activate. Kill the enemy gods… or 4 of their guards.', 'Tes parties': 'Your runs',
    '🎓 Tutoriel': '🎓 Tutorial', '⚙️ Paramètres': '⚙️ Settings', 'Quitter': 'Quit',
    'Choisis l’intelligence du bot pour toute cette partie. Tu commences avec 3 dieux et 4 sortes de gardes, sur le plateau classique et sans événement ; tes victoires font évoluer la partie.': 'Choose the bot’s intelligence for this whole run. You start with 3 gods and 4 kinds of guards, on the classic board with no event; your wins make the run evolve.',
    '☰ Retour': '☰ Back', '↶ Annuler le coup': '↶ Undo move', 'Journal': 'Log',
    '2 dieux tués.': '2 gods killed.', '6 gardes tués.': '6 guards killed.', '4 gardes tués.': '4 guards killed.', 'Tous les dieux adverses sont morts.': 'All enemy gods are dead.',
    '5 persos adverses tués.': '5 enemy units killed.', 'Un dieu adverse tué.': 'An enemy god was killed.', '3 points au centre.': '3 points in the centre.', 'Percée dans la zone adverse.': 'Breakthrough into the enemy zone.',
    'Temps écoulé, autant de pertes des deux côtés : match nul.': 'Time is up, same losses on both sides: draw.', 'Temps écoulé : moins de pertes.': 'Time is up: fewer losses.',
    '150 tours (75 chacun) sans aucune élimination : partie nulle.': '150 turns (75 each) without any kill: draw.',
  });
  Object.assign(D.T, {
    ma: ['Storm', 'Strikes an edge of the map of your choice (top, bottom, left or right) OR the centre: the 2 most valuable enemies there die.'],
    mb: ['Swapper', 'Swaps the places of 2 units on the map (any two).'],
    mc: ['Puppeteer', 'Moves an enemy guard anywhere, onto an empty square.'],
    md: ['Commander', 'Makes 2 of your units take a step (straight onto an empty square, or a diagonal capture). Soldiers only move forward.'],
    me: ['Recruiter', 'Recruits 2 units from the shared pool at once.'],
    pa: ['Time Master', 'You play twice more: 2 extra actions this turn.'],
    pb: ['Earthquake', 'Shakes the 2nd line of an edge of your choice (top, bottom, left or right): the 2 most valuable enemies there die.'],
    pc: ['War Drum', 'One of your soldiers advances twice (like a pawn).'],
    pd: ['Sergeant', 'Recruits a soldier and places it directly in your deployment zone.'],
    pe: ['Jailer', 'Your opponent can’t place any unit for their next 3 turns.'],
    pf: ['Silence', 'Your opponent can’t activate any unit for their next 2 turns.'],
    pg: ['Martyr', 'At the start of your next turn: +40 mana for each of your dead units.'],
    g1: ['Twin', 'Swaps places with any unit on the map (ally or enemy, even a god).'],
    g2: ['Rook', 'Moves in a straight line as far as it likes (like the chess rook); captures by moving onto an enemy.'],
    g3: ['Archer', 'Shoots diagonally: kills the first enemy on the diagonal without moving. Or takes 1 diagonal step.'],
    g4: ['Ram', 'Moves 1 square in any of 8 directions pushing the whole line in front of it (a unit pushed off the map or into a hole dies), then may take a 2nd step onto an empty square.'],
    g5: ['Scout', 'Twice in a row: a straight step (up, down, left, right) onto an empty square, or a diagonal capture.'],
    g6: ['Whirlwind', 'Strikes all squares around it: every adjacent enemy dies.'],
    g7: ['Dancer', 'Takes 2 diagonal steps (it can capture on each step).'],
    c1: ['Jumper', 'Jumps over everything: 2 squares diagonally, or 2 or 3 squares in a straight line.'],
    c2: ['Bishop', 'Moves diagonally as far as it likes (like the chess bishop).'],
    c3: ['Shadow', 'Teleports onto a square next to a soldier (any soldier).'],
    c4: ['Crossbowman', 'Shoots diagonally: kills the first enemy on the diagonal without moving.'],
    c5: ['Comet', 'Lands on any square more than 5 squares away (rows + columns); it can capture a guard or a soldier there, never a god.'],
    c6: ['Alchemist', 'Gives you 40 mana, and you play again right away (one extra action).'],
    c7: ['Ballista', 'Shoots in a straight line without moving: kills the first enemy on the line, and pierces through to the next one.'],
    c8: ['Frog', 'Takes 1 step, or jumps over a whole line of adjacent units.'],
    s: ['Soldier', 'Moves 1 square towards the opponent, captures diagonally forward. Nothing else.'],
    gu: ['Healer', 'Brings one of your dead guards back to life and places it in your deployment zone (it no longer counts as dead).'],
    dr: ['Druid', 'Grows brambles on 1 or 2 empty squares (outside deployment zones): they block forever.'],
    pr: ['Protector', 'Blesses the square of one of your units: nothing can die there until your next turn.'],
    lc: ['Lancer', 'Strikes the 3 squares in front of it in a straight line (up, down, left or right), without moving.'],
    cv: ['Knight', 'Jumps in an L like the chess knight, over everything.'],
    gd: ['Warden', 'Takes 1 step in any direction (like the chess king).'],
  });
  Object.assign(D.EV, {
    inverse: ['Reverse draft', 'Before the battle, the whole pool is shared out turn by turn… but the unit you pick goes to your opponent. No recruiting afterwards.'],
    cache: ['Hidden draft', 'Before the battle, the whole pool is drawn face down, turn by turn. You can’t see the units your opponent hasn’t placed yet. No recruiting afterwards.'],
    illimite: ['Endless pool', 'The shared pool never runs out. To win you must kill 2 gods or 6 guards.'],
    noir: ['Dark squares', 'Placing a unit on a dark square doesn’t use your action: you play again.'],
    extension: ['Surprise guests', '2 gods and 2 kinds of guards, drawn at random, join the pool for this battle.'],
    pari: ['The bet', 'Before the battle, bet on who will first lose a god or 2 guards. Right bet: +35 mana, wrong: −35.'],
    annonce: ['Announcement', 'At the end of your turn you must announce your next action (recruit, place, or which unit to activate). You’ll have to do it.'],
    murs: ['Walls of the dead', 'A dead unit is turned over and blocks its square forever. A unit capturing by moving therefore stays in front.'],
    abondance: ['Plenty of mana', 'Each player starts with 200 mana instead of 100.'],
    avantgarde: ['Vanguard', 'Each player starts with 2 soldiers already placed in their zone.'],
    maree: ['Mana tide', 'At the start of each of your turns, you gain 10 mana.'],
    fragile: ['Fragile ground', 'Where a unit dies, the ground collapses: the square becomes a hole forever.'],
    objectif: ['Mystery goal', 'The battle’s goal is drawn at random and replaces the usual goal (see the goals).'],
  });
  Object.assign(D.GOAL, {
    colline: ['King of the hill', 'At the start of your turn, if you are the only one with a unit in the centre, you score 1 point. First to 3 points wins.'],
    massacre: ['Massacre', 'The first to kill 5 enemy units (any) wins.'],
    chasse: ['God hunt', 'The first to kill an enemy god wins.'],
    percee: ['Breakthrough', 'The first to bring a guard or a soldier into the enemy deployment zone wins.'],
    endurance: ['Endurance', 'After 30 turns each, whoever lost the fewest units wins.'],
  });
  Object.assign(D.PERSO, {
    agressif: ['the Aggressive', 'Charges at your units and looks for captures.'], prudent: ['the Cautious', 'Protects its units and keeps reserves.'],
    mage: ['the Mage', 'Loves mana and its gods’ spells.'], batisseur: ['the Builder', 'Recruits a lot to drain the pool.'],
  });
  Object.assign(D.SPEC, {
    1: ['Mana spring', 'At the start of your turn, if one of your units stands on it: +10 mana.'],
    2: ['Grove', 'A unit on it is under cover: neither shots (Archer, Crossbowman, Ballista, Lancer) nor area spells can kill it.'],
  });
  Object.assign(D.MAP, {
    ruche: ["Hive", "A board of hexagons: each cell has 6 neighbours. Only for some bosses and weekly challenges."],
    triangles: ["Triangles", "A board of triangles, pointing up and pointing down: you go straight, sideways or through the tips. Only in the Ascension."],
    classique: ['Classic', 'The 8×8 chess board, zones on the 2 back rows.'], plaine: ['Plain', 'A rectangle with no hole, 6 to 10 squares wide.'],
    coins: ['Cut corners', 'The 4 corners are trimmed.'], croix: ['Cross', 'Rectangles removed at the 4 corners: the map forms a cross.'],
    losange: ['Diamond', 'The edges are cut at an angle: wider in the middle.'], dentele: ['Jagged', 'Random squares are missing along the edges.'],
    arene: ['Arena', 'An octagon with heavily cut corners.'], trous: ['Holed', 'A few isolated holes in the middle of the map.'],
    lacs: ['Lakes', 'Two small lakes facing each other.'], anneau: ['Ring', 'The centre is a hole: the fight goes around it.'],
    sablier: ['Hourglass', 'The map narrows in the middle.'], riviere: ['River', 'A river cuts the map in two, with two fords to cross.'],
    colonnes: ['Pillars', 'Pillars (one-square holes) in a grid.'], iles: ['Two islands', 'Two big islands linked by two bridges.'],
    escalier: ['Staircase', 'Diagonal holes, like the steps of a staircase.'], couloirs: ['Corridors', 'Two long walls of holes with one passage each.'],
    etoile: ['Star', 'A four-pointed star.'],
  });
  Object.assign(D.ZONE, { rangees: ['back rows'], flancs: ['flanks'], eparpille: ['scattered'], pointe: ['wedge'], damier: ['checkered'], centre: ['centre'] });
  Object.assign(D.THEME, { ete: ['Summer forest'], automne: ['Autumn forest'], hiver: ['Winter forest'], desert: ['Desert'], marais: ['Swamp'] });
  D.LEVEL = ['Classic 8×8 board', 'The map size changes', 'Simple shapes (corners, cross, diamond, arena…)', 'Holes, lakes, rivers, pillars, varied deployment zones', 'Anything goes: islands, corridors, staircases, mixed shapes'];
  // ---- boss, exploits, talents, nouvelle interface ----
  Object.assign(D.ui, {
    'Bot stratège': 'Strategist bot', 'Le plus fort : il calcule plusieurs coups à l’avance.': 'The strongest: it calculates several moves ahead.', 'Boss': 'Boss',
    'Gagne un « Roi de la colline »': 'Win a “King of the hill”', 'Gagne une « Percée »': 'Win a “Breakthrough”', 'Gagne un « Massacre »': 'Win a “Massacre”',
    'Gagne une « Chasse au dieu »': 'Win a “God hunt”', 'Gagne une « Endurance »': 'Win an “Endurance”', 'Gagne sans perdre un seul perso': 'Win without losing a single unit',
    'Gagne après avoir perdu 3 gardes': 'Win after losing 3 guards', 'Bats un boss': 'Beat a boss',
    '+10 mana au début de chaque affrontement': '+10 mana at the start of every battle', 'Un soldat offert dans ta réserve à chaque affrontement': 'A free soldier in your reserve every battle',
    'Choix parmi 4 au lieu de 3 quand tu débloques un perso': 'Choose among 4 instead of 3 when you unlock a unit', 'Encore +10 mana au début de chaque affrontement': 'Another +10 mana at the start of every battle',
    'Chaque nouvelle partie commence avec 1 garde de plus': 'Every new run starts with 1 more guard', 'Chaque nouvelle partie commence avec 1 dieu de plus': 'Every new run starts with 1 more god',
    'Sûr ?': 'Sure?', 'à découvrir': 'to discover', 'Carte': 'Map', 'Événements': 'Events', 'Carte plus sauvage : victoires': 'Wilder map: wins', 'Plus d’événements : victoires': 'More events: wins',
    'Exploits': 'Feats', 'Affrontement de boss : {b}': 'Boss battle: {b}', 'Tue le boss pour gagner. Récompense : un perso au choix parmi tous ceux à découvrir.': 'Kill the boss to win. Reward: a unit of your choice among all those still locked.',
    '🏅 Exploit ! {x} rejoint ta réserve.': '🏅 Feat! {x} joins your pool.', 'Récompense du boss !': 'Boss reward!',
    'Le bot stratège veut ta peau : tiens le plus de tours possible (et gagne si tu peux).': 'The strategist bot is out to get you: last as many turns as you can (and win if you can).',
    'Aujourd’hui : {p} pts': 'Today: {p} pts', 'Rejouer': 'Play again', 'Talents : {n}/{t}': 'Talents: {n}/{t}', 'prochain à {p} pts : {x}': 'next at {p} pts: {x}',
    'Affrontement de boss !': 'Boss battle!', 'Il a des sbires. Tue le boss (chaque coup lui retire un point de vie) pour gagner.': 'It has minions. Kill the boss (each hit takes away one life point) to win.',
    'Boss : {b} ({h} points de vie).': 'Boss: {b} ({h} life points).', 'Le boss perd {n} point(s) de vie ({h} restant(s)).': 'The boss loses {n} life point(s) ({h} left).',
    '🎁 Nouveau talent : {x}': '🎁 New talent: {x}', 'Rien à placer': 'Nothing to place', 'Ouvrir la réserve': 'Open the pool', 'Recruter': 'Recruit',
    'Codex : page précédente / suivante': 'Codex: previous / next page', '👹 Soldat & boss': '👹 Soldier & bosses',
    'Tous les 10 affrontements, un boss t’attend avec ses sbires. Chaque coup lui retire un point de vie ; tue-le pour gagner.': 'Every 10 battles, a boss awaits you with its minions. Each hit takes away one life point; kill it to win.',
    'case spéciale': 'special square',
    'Le plus fort : il calcule plusieurs coups à l’avance et lit les menaces, en environ 1,5 seconde. Il n’a aucun avantage, et on peut le battre, même en difficile.': 'The strongest: it calculates several moves ahead and reads threats, in about 1.5 seconds. It has no advantage, and it can be beaten, even in hard mode.',
    'À chaque affrontement, le bot reçoit un caractère tiré au hasard. Il change sa façon de jouer, pas sa force.': 'Each battle, the bot gets a random personality. It changes how it plays, not how strong it is.',
    'Défaites': 'Losses', 'chaque défaite rapporte quand même une demi-victoire normale vers le prochain garde et le prochain dieu.': 'each loss still counts as half a normal win towards the next guard and the next god.',
    'Récompense : un perso au choix parmi tous ceux à découvrir.': 'Reward: a unit of your choice among all those still locked.', 'Ces persos ne se débloquent que par un exploit :': 'These units are only unlocked by a feat:',
    'Défi du jour et talents': 'Daily challenge and talents',
    'Chaque jour, la même carte, la même réserve et le même objectif pour tout le monde. Ton meilleur score du jour s’ajoute à tes points de défi du jour, qui débloquent des talents pour toujours :': 'Every day, the same map, pool and goal for everyone. Your best score of the day is added to your daily challenge points, which unlock talents forever:',
    'pts': 'pts',
    '<b>Une partie</b> est une suite d’<b>affrontements</b> contre un bot dont tu choisis l’intelligence. Le temps est infini.': 'A <b>run</b> is a series of <b>battles</b> against a bot whose intelligence you choose. Time is unlimited.',
    'Celui qui commence est <b>tiré au sort</b>. Tu peux <b>annuler ton dernier coup</b> (↶, Ctrl+Z ou U), même après la fin d’un affrontement.': 'Who starts is <b>drawn at random</b>. You can <b>undo your last move</b> (↶, Ctrl+Z or U), even after a battle has ended.',
    '<b>Recruter</b> : ouvre la réserve commune (bouton ➕ Recruter ou touche R) et clique un perso.': '<b>Recruit</b>: open the common pool (➕ Recruit button or R key) and click a unit.',
    '<b>Recruter</b> un perso dans la réserve commune ;': '<b>Recruit</b> a unit from the common pool;',
    'Avant chaque affrontement, choisis <b>normal</b> ou <b>difficile</b>. Tes victoires débloquent de nouveaux dieux, de nouveaux gardes, des cartes plus sauvages et des événements. Tous les 10 affrontements, un boss t’attend !': 'Before each battle, choose <b>normal</b> or <b>hard</b>. Your wins unlock new gods, new guards, wilder maps and events. Every 10 battles, a boss awaits you!',
    'Réserve': 'Pool', 'Infos': 'Info', 'Le boss est vaincu !': 'The boss is defeated!',
  });
  Object.assign(D.T, {
    bt: ['Stone titan', 'Boss, 4 life points. At the end of each of its side’s turns, it moves one square towards your nearest unit; every other turn, it crushes one of your units next to it.'],
    bn: ['Necromancer', 'Boss, 3 life points. At the end of each of its side’s turns, she raises a minion next to her (5 at most); every other turn, she steals 15 mana from you.'],
    bd: ['Dragon', 'Boss, 4 life points. Every other turn, it breathes fire in a straight line: the first 2 of your units on that line (4 squares) die.'],
    mi: ['Minion', 'The boss’s servant: takes 1 step in any direction and captures by moving onto an enemy.'],
  });
  // ---- Cercles ----
  Object.assign(D.ui, {
    "Les boss ont {n} point(s) de vie en plus": "Bosses have {n} extra life point(s)",
    "Tu commences chaque affrontement avec 20 mana de moins": "You start each battle with 20 less mana",
    "Les cartes sont au moins de niveau 2": "Maps are at least level 2",
    "Les affrontements difficiles ont 3 handicaps": "Hard battles have 3 handicaps",
    "Un événement à chaque affrontement": "An event in every battle",
    "Un boss tous les 7 affrontements au lieu de 10": "A boss every 7 battles instead of 10",
    "L’adversaire commence avec un soldat déjà posé": "The opponent starts with a soldier already placed",
    "Cercle {n}": "Circle {n}",
    "Bienvenue au Cercle {n} !": "Welcome to Circle {n}!",
    "Nouveau : {x}": "New: {x}",
    "Fardeaux": "Burdens",
    "Une partie se joue par Cercles. Au Cercle 0 le bot est facile, au Cercle 1 normal, au Cercle 2 stratège ; ensuite chaque Cercle ajoute un fardeau. Quand tu as tout débloqué, tu peux monter au Cercle suivant : tout recommence, en plus dur.": "A run is played in Circles. In Circle 0 the bot is easy, in Circle 1 normal, in Circle 2 strategist; after that each Circle adds a burden. Once you have unlocked everything, you can climb to the next Circle: everything starts over, harder.",
    "Commencer au Cercle 0": "Start at Circle 0",
    "conseillé": "recommended",
    "Ou commencer plus haut (c’est affiché dans ta partie) :": "Or start higher (it is shown in your run):",
    "🔁 Monter au Cercle {n}": "🔁 Climb to Circle {n}",
    "Tu as tout débloqué ! Tu recommences avec la réserve de départ, contre un adversaire plus coriace. Tes victoires restent comptées.": "You have unlocked everything! You start over with the starting pool, against a tougher opponent. Your wins stay counted.",
    "Sûr ? Ta réserve repart de zéro": "Sure? Your pool starts from scratch",
    "{a} victoires normales, ou {b} victoires difficiles d’affilée. Tu choisis parmi 3.": "{a} normal wins, or {b} hard wins in a row. You pick one of 3.",
    "{a} victoires normales, ou {b} victoires difficiles. Tu choisis parmi 3.": "{a} normal wins, or {b} hard wins. You pick one of 3.",
    "toutes les {a} victoires (niveau 0 à 4).": "every {a} wins (level 0 to 4).",
    "+25 % toutes les {a} victoires.": "+25% every {a} wins.",
    "Cercles": "Circles",
    "Ensuite, chaque Cercle donne 1 point de vie de plus aux boss.": "Then, each Circle gives bosses 1 more life point.",
    "Plus haut Cercle atteint : {n}": "Highest Circle reached: {n}",
  });
  // ---- bilan, duel, en ligne, statistiques, boss ----
  Object.assign(D.ui, {
    "Joueur 2": "Player 2",
    "Tour {n}": "Turn {n}",
    "{a} tue {v}": "{a} kills {v}",
    "{v} meurt": "{v} dies",
    "{a} frappe le boss ({h} PV restants)": "{a} hits the boss ({h} HP left)",
    "Duel": "Duel",
    "Le phénix renaît de ses cendres !": "The phoenix rises from its ashes!",
    "Gel : {n} de tes persos ne pourront pas agir à ton prochain tour.": "Freeze: {n} of your units won’t be able to act on your next turn.",
    "Attention : le boss menace les cases marquées en rouge !": "Warning: the boss threatens the squares marked in red!",
    "Affrontement trop court pour une courbe.": "Battle too short for a chart.",
    "● = un perso mort": "● = a unit died",
    "+{n} points pour tes persos": "+{n} points for your units",
    "Rien de nouveau cette fois.": "Nothing new this time.",
    "Persos tués": "Units killed",
    "Dieux perdus": "Gods lost",
    "Soldats perdus": "Soldiers lost",
    "Mana dépensé": "Mana spent",
    "Recrutements": "Recruits",
    "Placements": "Placements",
    "Activations": "Activations",
    "Coups portés au boss": "Hits on the boss",
    "Meilleur perso": "Best unit",
    "{a} activation(s)": "{a} activation(s)",
    "{k} ennemi(s) tué(s)": "{k} enemy(ies) killed",
    "{d} mort(s)": "{d} death(s)",
    "Aucun de tes persos n’a été activé.": "None of your units was activated.",
    "Personne n’est mort.": "Nobody died.",
    "{t} tours": "{t} turns",
    "Résumé": "Summary",
    "Déroulé": "How it went",
    "Tes persos": "Your units",
    "Comparaison": "Comparison",
    "Ce que tu gagnes": "What you earn",
    "Rapport de forces": "Balance of power",
    "Moments clés": "Key moments",
    "Ce perso est gelé : il ne peut pas agir ce tour-ci.": "This unit is frozen: it can’t act this turn.",
    "Statistiques": "Statistics",
    "Un affrontement libre, avec tes réglages. Il ne compte pas pour tes parties, mais tes persos gagnent leurs points.": "A free battle with your own settings. It doesn’t count for your runs, but your units earn their points.",
    "Adversaire": "Opponent",
    "À deux (même écran)": "Two players (same screen)",
    "En ligne": "Online",
    "Persos": "Units",
    "Ceux du départ": "Starting ones",
    "Au hasard": "Random",
    "Tous": "All",
    "Classique": "Classic",
    "Événement": "Event",
    "Aucun": "None",
    "Oui (au hasard, dans le camp adverse)": "Yes (random, on the opponent’s side)",
    "Mana de départ": "Starting mana",
    "Qui commence": "Who starts",
    "Moi": "Me",
    "L’adversaire": "The opponent",
    "Créer une salle": "Create a room",
    "ou": "or",
    "Code": "Code",
    "Rejoindre": "Join",
    "Le joueur qui crée la salle choisit les réglages.": "The player who creates the room picks the settings.",
    "Commencer le duel": "Start the duel",
    "Ami": "Friend",
    "Connexion…": "Connecting…",
    "Le mode en ligne ne se charge pas (pas d’Internet ?).": "Online mode won’t load (no Internet?).",
    "Salle créée ! Donne ce code à ton ami :": "Room created! Give this code to your friend:",
    "En attente de ton ami…": "Waiting for your friend…",
    "Erreur de connexion ({e}).": "Connection error ({e}).",
    "Le code a 4 caractères.": "The code has 4 characters.",
    "Aucune salle avec ce code.": "No room with this code.",
    "Ton adversaire s’est déconnecté.": "Your opponent disconnected.",
    "Connexion fermée.": "Connection closed.",
    "{p} a rejoint la salle !": "{p} joined the room!",
    "Connecté ! Tu joues contre {p}.": "Connected! You’re playing against {p}.",
    "Les points de tes persos": "Your units’ points",
    "Un perso gagne 1 point chaque fois que tu le recrutes, le places ou l’actives.": "A unit earns 1 point each time you recruit, place or activate it.",
    "Les moins utilisés :": "Least used:",
    "{u} affrontement(s)": "{u} battle(s)",
    "{p} de victoires": "{p} won",
    "En tout": "Overall",
    "affrontements": "battles",
    "de victoires": "won",
    "persos ennemis tués": "enemy units killed",
    "persos perdus": "units lost",
    "tours joués": "turns played",
    "de jeu": "played",
    "Sortes d’affrontements": "Kinds of battles",
    "Part": "Share",
    "Joués": "Played",
    "Victoires": "Wins",
    "Réussite": "Success",
    "« Part » = la part de tes affrontements de partie qui étaient simples, compliqués ou contre un boss.": "“Share” = the share of your run battles that were simple, hard or against a boss.",
    "Victoires / combats contre chaque boss.": "Wins / fights against each boss.",
    "⭐ Persos": "⭐ Units",
    "⚔️ Affrontements": "⚔️ Battles",
    "⚔️ Duel": "⚔️ Duel",
    "📊 Statistiques": "📊 Statistics",
    "Ton adversaire a quitté la partie.": "Your opponent left the game.",
    "Ton adversaire a abandonné.": "Your opponent gave up.",
  });
  Object.assign(D.T, {"bh": ["Hydra", "Boss, 4 life points. Each time it loses a life point, a new head (a minion) grows next to it. Every other turn, it bites one of your units next to it."], "bq": ["Bee queen", "Boss, 3 life points. At the end of each of its side’s turns, a bee comes out of the hive next to her (4 at most). Bees fly 2 squares over everything."], "bk": ["Kraken", "Boss, 4 life points. At the end of each of its side’s turns, its tentacles pull towards it your most valuable unit lined up with it (up to 4 squares); every other turn, it devours one of your units next to it."], "bg": ["Ice witch", "Boss, 3 life points. At the end of each of its side’s turns, she freezes your most valuable unit on the map: you can’t activate it on your next turn."], "bv": ["Lava heart", "Boss, 4 life points. Every other turn, it marks in red the square of your most valuable unit; on the next turn, lava erupts there: if your unit is still on it, it dies."], "bw": ["Weaver", "Boss, 3 life points. At the end of each of its side’s turns, she weaves a web (a square blocked forever) in front of your unit closest to her (8 webs at most)."], "bs": ["Specter", "Boss, 3 life points. At the end of each of its side’s turns, it appears next to your most valuable unit. It is intangible (it can’t be hit) 2 turns out of 3; on the 3rd, it carries off one of your units next to it and can be hit."], "bp": ["Phoenix", "Boss, 2 life points, but it rises once from its ashes with 3 life points, burning your units next to it. Every other turn, its flames kill 2 of your units 2 squares away from it."], "bb": ["Basilisk", "Boss, 4 life points. Every other turn, it stares at a straight line (marked in red); on the next turn, its gaze turns to stone the first of your units on that line."], "bc": ["Warlord", "Boss, 4 life points, surrounded by 5 minions. At the end of each of its side’s turns, its minion closest to you charges one step towards your units (and captures if it reaches one)."], "ab": ["Bee", "The Queen’s servant: flies 2 squares (straight or diagonally) over everything and captures by landing on an enemy."]});
  Object.assign(D.ui, {
    "L’adversaire commence avec 2 soldats déjà posés": "The opponent starts with 2 soldiers already placed",
    "La réserve commune n’a qu’un garde de chaque sorte": "The shared pool has only one guard of each kind",
    "Tu ne peux pas activer de perso pendant tes 2 premiers tours": "You can’t activate units during your first 2 turns",
    "Tu ne peux pas placer de perso pendant tes 3 premiers tours": "You can’t place units during your first 3 turns",
    "Des ronces poussent dans ta moitié de carte": "Brambles grow in your half of the map",
    "L’adversaire a déjà recruté 2 gardes": "The opponent has already recruited 2 guards",
    "Tu commences avec un garde déjà perdu": "You start with one guard already lost",
  });
  Object.assign(D.ui, {
    "Ton dernier dieu est mort : garde toujours un dieu à l’abri dans ta réserve.": "Your last god died: always keep a god safe in your reserve.",
    "Tu as perdu 4 gardes : garde-les hors de portée des tirs et des sorts adverses.": "You lost 4 guards: keep them out of reach of enemy shots and spells.",
    "Tu as fini avec {m} mana : tes dieux auraient pu lancer des sorts.": "You finished with {m} mana: your gods could have cast spells.",
    "{n} persos sont restés dans ta réserve sans servir.": "{n} units stayed in your reserve without being used.",
    "Tu as passé ton tour {n} fois.": "You passed your turn {n} times.",
    "ton {v} a été tué par {a}": "your {v} was killed by {a}",
    "ton {v} est mort": "your {v} died",
    "Revenir juste avant ce coup": "Go back to just before this move",
    "… et {n} autres pertes avant.": "… and {n} earlier losses.",
    "Ton meilleur perso : {x}, {k} ennemi(s) tué(s).": "Your best unit: {x}, {k} enemy(ies) killed.",
    "{n} coup(s) porté(s) au boss.": "{n} hit(s) on the boss.",
    "Tes erreurs": "Your mistakes",
    "Les persos que tu as perdus (↶ = revenir juste avant ce coup) :": "The units you lost (↶ = go back to just before this move):",
    "Aucun perso perdu : bravo !": "No unit lost: well done!",
    "Ce qui a marché": "What worked",
    "Tu n’as tué aucun ennemi cette fois.": "You didn’t kill any enemy this time.",
  });
  // ---- DLC ----
  Object.assign(D.ui, {
    "Armée de la Lumière": "Army of Light",
    "Armée des Ombres": "Army of Shadows",
    "Chapitre {n}": "Chapter {n}",
    "Saison de la semaine": "Weekly season",
    "{p} points de saison": "{p} season points",
    "Chapitre suivant débloqué : {x}": "Next chapter unlocked: {x}",
    "🌑 Ombres": "🌑 Shadows",
    "Les Abysses": "The Abysses",
    "Les Ombres": "The Shadows",
    "Le Clan des Ombres": "The Shadow Clan",
    "Une 2e armée, à choisir à la place de la Lumière quand tu commences une partie ou un duel. Les Ombres gagnent aussi en ayant 3 persos dans la zone de placement adverse.": "A 2nd army, to choose instead of the Light when you start a run or a duel. The Shadows also win by having 3 units in the enemy deployment zone.",
    "Ton armée": "Your army",
    "Lumière": "Light",
    "Ombres": "Shadows",
    "Armée adverse": "Enemy army",
    "Courants": "Currents",
    "Le réveil": "The awakening",
    "La source": "The spring",
    "Le pacte de l’Hydre": "The Hydra’s pact",
    "Les courants": "The currents",
    "Le Seigneur des marées": "The Lord of the Tides",
    "Le Léviathan": "The Leviathan",
    "Le conseil des dieux": "The council of gods",
    "Le Dieu déchu": "The Fallen God",
    "Les dieux de Panthéa se réveillent dans la clairière. Un rival te défie : montre-lui ce que valent tes gardes.": "The gods of Panthéa awaken in the clearing. A rival challenges you: show them what your guards are worth.",
    "Une source de mana jaillit au cœur de la forêt. Celui qui la tiendra deviendra plus fort : ne la laisse pas à ton rival.": "A mana spring bursts out in the heart of the forest. Whoever holds it will grow stronger: don’t leave it to your rival.",
    "Ton rival a passé un pacte avec l’Hydre. Chaque coup lui fait pousser une tête : frappe vite et frappe fort.": "Your rival made a pact with the Hydra. Every hit grows it a new head: strike fast and strike hard.",
    "La forêt s’enfonce sous la mer. Des courants emportent tes persos : sers-t’en au lieu de les subir.": "The forest sinks under the sea. Currents sweep your units away: use them instead of suffering them.",
    "Le Seigneur des marées repousse tout ce qui ose approcher. Avance quand la mer se retire.": "The Lord of the Tides pushes back everything that dares come near. Advance when the sea pulls back.",
    "Dans les abysses, le Léviathan chasse sans bruit. Quand une case devient rouge, fuis !": "In the abyss, the Leviathan hunts silently. When a square turns red, run!",
    "Les dieux se réunissent pour choisir qui régnera sur Panthéa. Tous les persos sont là ; seul le meilleur stratège gagnera.": "The gods gather to choose who will rule Panthéa. Every unit is here; only the best strategist will win.",
    "Un dieu chassé du panthéon revient se venger. Abats-le… puis abats-le encore, car il se relève.": "A god cast out of the pantheon returns for revenge. Strike him down… then strike him down again, for he rises.",
    "L’Ascension": "The Ascension",
    "L’histoire de Panthéa, en 8 chapitres. Chaque victoire ouvre le chapitre suivant.": "The story of Panthéa, in 8 chapters. Each victory opens the next chapter.",
    "Tu as terminé l’Ascension !": "You finished the Ascension!",
    "Tempête de mana": "Mana storm",
    "Terres brûlées": "Scorched lands",
    "Invasion": "Invasion",
    "L’armée des Ombres": "The Army of Shadows",
    "Marée haute": "High tide",
    "Sans dieux": "No gods",
    "Cimetière": "Graveyard",
    "Tout ou rien": "All or nothing",
    "Les deux camps commencent avec 250 mana : les sorts pleuvent.": "Both sides start with 250 mana: spells rain down.",
    "Carte très sauvage et sol fragile : là où un perso meurt, un trou s’ouvre.": "Very wild map and fragile ground: where a unit dies, a hole opens.",
    "Un boss au hasard t’attend, mais tu commences avec 150 mana.": "A random boss awaits you, but you start with 150 mana.",
    "Tu joues l’armée des Ombres contre toute l’armée de la Lumière.": "You play the Army of Shadows against the whole Army of Light.",
    "Des courants partout et +10 mana à chaque tour.": "Currents everywhere and +10 mana every turn.",
    "Aucun dieu dans la réserve : seuls les gardes et les soldats se battent.": "No gods in the pool: only guards and soldiers fight.",
    "Les morts restent sur la carte et la bloquent pour toujours.": "The dead stay on the map and block it forever.",
    "Tous les persos, contre le bot stratège.": "Every unit, against the strategist bot.",
    "Encore {n} jour(s) avant la règle suivante.": "{n} day(s) left before the next rule.",
    "Jouer la saison": "Play the season",
    "Ton classement de la semaine": "Your ranking this week",
    "Pas encore de score cette semaine.": "No score yet this week.",
    "Tes meilleures semaines": "Your best weeks",
    "Rien pour l’instant.": "Nothing yet.",
    "Score : 100 pour une victoire, plus vite tu gagnes plus tu marques, +5 par ennemi tué, −4 par perso perdu.": "Score: 100 for a win, the faster you win the more you score, +5 per enemy killed, −4 per unit lost.",
    "Désactivée": "Off",
    "Extensions": "Extensions",
    "Deux extensions gratuites. Tu peux les désactiver pour retrouver le jeu de base.": "Two free extensions. You can turn them off to get the base game back.",
    "Un nouveau monde sous-marin, avec ses courants qui emportent les persos": "A new underwater world, with currents that sweep the units away",
    "4 persos marins : Requin, Méduse, Pieuvre, Sirène": "4 sea units: Shark, Jellyfish, Octopus, Siren",
    "4 boss des profondeurs : Léviathan, Seigneur des marées, Grand Corail, Méduse géante": "4 bosses of the deep: Leviathan, Lord of the Tides, Great Coral, Giant Jellyfish",
    "L’Ascension : l’histoire en 8 chapitres et le Dieu déchu, un boss en 2 phases": "The Ascension: the story in 8 chapters and the Fallen God, a 2-phase boss",
    "Le Clan des Ombres : une 2e armée à jouer à la place de la Lumière (4 dieux, 5 gardes, ses soldats)": "The Shadow Clan: a 2nd army to play instead of the Light (4 gods, 5 guards, its own soldiers)",
    "Sa façon de gagner : avoir 3 persos dans la zone de placement adverse": "Its way to win: have 3 units in the enemy deployment zone",
    "La saison de la semaine : une règle spéciale qui change chaque semaine, et ton classement": "The weekly season: a special rule that changes every week, and your ranking",
    "Les statistiques : points de tes persos, réussite de tes affrontements": "Statistics: your units’ points, how your battles went",
    "🧩 Extensions": "🧩 Extensions",
    "Invasion : 3 Ombres dans la zone adverse.": "Invasion: 3 Shadows in the enemy zone.",
  });
  Object.assign(D.T, {"rq": ["Shark", "Swims in a straight line (up, down, left, right) up to 3 squares; captures by landing on an enemy."], "mz": ["Jellyfish", "Takes 1 diagonal step, or stings without moving an enemy next to it in a straight line (up, down, left, right)."], "pv": ["Octopus", "Its tentacles grab an enemy 2 or 3 squares away (in 8 directions, over everything) and pull it next to the octopus. Not gods or bosses."], "sr": ["Siren", "Her song pushes back by one square every enemy next to her; those pushed off the map or into a hole die."], "bl": ["Leviathan", "Boss, 4 life points. Every other turn, it dives (it can’t be hit) and marks in red the square of your most valuable guard or soldier; on the next turn, it bursts up beneath it and devours it."], "bm": ["Lord of the Tides", "Boss, 4 life points. Every other turn, the tide pushes all your units one square back towards your side."], "bo": ["Great Coral", "Boss, 5 life points. At the end of each of its side’s turns, coral grows (a blocked square) next to it or its coral, towards you (6 at most). Every 3 turns, it regains 1 life point."], "bj": ["Giant Jellyfish", "Boss, 3 life points. Every other turn, lightning strikes your unit closest to it (3 squares or less) then jumps to one of your units next to that one."], "bx": ["Fallen God", "Final boss, in 2 phases. First (3 life points) it calls a minion every turn and crushes a unit next to it every other turn. Then it rises again (4 life points): it moves towards you and breathes fire in a line every other turn."], "om": ["Mother of Shadows", "Brings out a Shadow (a shadow soldier from the shared pool) onto an empty square next to one of your units."], "of": ["Reaper", "Kills an enemy (not a god) next to one of your units."], "oe": ["Eclipse", "Plunges the map into darkness: on their next turn, the opponent can neither place nor activate units."], "ou": ["Soul Eater", "Sacrifices one of your units next to it (not a god): you gain 50 mana."], "oa": ["Assassin", "Takes 1 step onto an empty square, or leaps 2 squares (straight or diagonal, over everything); captures by landing on an enemy."], "ob": ["Mist", "Teleports onto an empty square 3 squares away or less, or onto an enemy 2 squares away or less to capture it."], "oc": ["Crow", "Flies diagonally up to 3 squares over everything; captures by landing on an enemy."], "ol": ["Blade", "Moves 2 squares in a straight line (up, down, left, right) and kills the enemies it passes through."], "ox": ["Bat", "Flies 2 squares (straight or diagonal) over everything; captures by landing on an enemy."], "os": ["Shadow", "Shadow soldier: takes 1 straight step (even backwards) onto an empty square; captures diagonally forward."], "bv": ["Lava heart", "Boss, 4 life points. Every other turn, it marks in red the square of your most valuable guard or soldier; on the next turn, lava erupts there: if it is still on it, it dies."]});
  D.SPEC[3] = ["Current", "At the end of your turn, each of your units on a current is swept one square in the direction of the arrow (if the square is free)."];
  D.THEME.abysses = ["Abysses"];
  Object.assign(D.ui, {
    "Une 2e armée, à choisir à la place de la Lumière quand tu commences une partie ou un duel. Elle recrute les persos de base ET les persos des Ombres, que la Lumière ne peut pas prendre. Elle gagne aussi en ayant 3 persos dans la zone de placement adverse.": "A 2nd army, to choose instead of the Light when you start a run or a duel. It recruits the base units AND the Shadow units, which the Light can’t take. It also wins by having 3 units in the enemy deployment zone.",
    "Ensuite, chaque Cercle donne 1 point de vie de plus aux boss (3 de plus au maximum, pour qu’ils restent battables).": "Then, each Circle gives bosses 1 more life point (3 more at most, so they stay beatable).",
    "Le Clan des Ombres : une 2e armée qui garde tous les persos de base et y ajoute les siens (4 dieux, 5 gardes, ses soldats)": "The Shadow Clan: a 2nd army that keeps all the base units and adds its own (4 gods, 5 guards, its soldiers)",
  });
  D.T.g5[1] = "Three times in a row: a straight step (up, down, left, right) onto an empty square, or a diagonal capture.";
  D.T.g6[1] = "May first take 1 or 2 steps, then strikes every square around it: all adjacent enemies die.";
  D.T.g7[1] = "Takes up to 3 diagonal steps (it can capture on each step).";
  D.T.c4[1] = "Shoots diagonally: kills the first enemy on the diagonal without moving. Or takes 1 straight step onto an empty square.";
  D.T.c5[1] = "Lands on any square more than 5 squares away (rows + columns); it can capture a soldier there, but neither a guard nor a god.";
  D.T.c6[1] = "Turns one of your soldiers next to it into 40 mana (the soldier disappears) and you play again right away. Otherwise, it gives you 15 mana.";
  D.T.c7[1] = "Shoots in a straight line without moving: kills the first enemy on the line, and pierces through to the next one. Or takes 1 diagonal step onto an empty square.";
  D.T.lc[1] = "Strikes the 3 squares in front of it in a straight line (up, down, left or right), without moving. If there is no enemy in that direction, it steps forward.";
  D.T.gd[1] = "Takes 1 or 2 steps in any direction (like the chess king, twice); captures by moving onto an enemy.";
  D.T.mz[1] = "Takes 1 step in any direction, or stings without moving an enemy next to it (in all 8 directions).";
  D.T.rq[1] = "Swims in a straight line (up, down, left, right) up to 4 squares; captures by landing on an enemy.";
  D.THEME.nuit = ["Night forest"];
  D.T.c5[1] = "Lands on any square more than 5 squares away (rows + columns); it can capture a soldier there, or a guard more than 6 squares away, never a god.";
  D.T.mz[1] = "Takes 1 step in any direction onto an empty square, or stings without moving every enemy next to it in a straight line (up, down, left, right).";
  D.T.g4[1] = "Moves 1 square in any of 8 directions pushing the whole line in front of it (a unit pushed off the map or into a hole dies), then may take a 2nd step onto an empty square or onto an enemy to capture it.";
  D.T.mz[1] = "Takes 1 step in any direction onto an empty square, or stings without moving an enemy 1 or 2 squares away in a straight line (up, down, left, right), even over a unit.";
  D.T.c5[1] = "Lands on any square more than 5 squares away (rows + columns); it can capture a soldier there, or a guard more than 7 squares away, never a god.";
  D.T.g4[1] = "Moves 1 square in any of 8 directions pushing the whole line in front of it (a unit pushed off the map or into a hole dies), then may take a 2nd step onto an empty square or onto an enemy (not a god) to capture it.";
  D.T.g1[1] = "Swaps places with any unit on the map (ally or enemy, even a god). If it picks an enemy next to it, it captures it instead of swapping.";
  Object.assign(D.ui, {
    "L’aube arrive : gagne en 50 de tes tours, sinon c’est perdu": "Dawn is coming: win within 50 of your turns, or you lose",
    "L’adversaire a déjà 2 gardes posés": "The opponent already has 2 guards placed",
    "L’invasion demande 4 Ombres au lieu de 3": "The invasion needs 4 Shadows instead of 3",
    "Pas de soldats des Ombres dans la réserve": "No Shadow soldiers in the reserve",
    "2 lumières sacrées brillent dans ta moitié de carte": "2 sacred lights shine in your half of the map",
    "{n} emplacements libres": "{n} free slots",
    "Défi de la semaine": "Weekly challenge",
    "{p} points de défi de la semaine": "{p} weekly challenge points",
    "+{n} points pour les talents": "+{n} points for talents",
    "La lumière du Phare fige ce perso : éloigne-toi ou frappe-le de loin.": "The Lighthouse’s light freezes this unit: move away or hit it from afar.",
    "L’Archange a aveuglé ce perso : il ne peut pas agir ce tour-ci.": "The Archangel has blinded this unit: it can’t act this turn.",
    "{n} tours avant l’aube": "{n} turns before dawn",
    "Les boss de la Lumière": "The bosses of the Light",
    "Dans une partie des Ombres, ce sont eux que tu affrontes en premier, à la place des boss habituels.": "In a Shadow run, you face them first, instead of the usual bosses.",
    "Handicaps des parties des Ombres": "Handicaps of Shadow runs",
    "La Lumière contre-attaque": "The Light strikes back",
    "Portails": "Portals",
    "Tu joues l’armée des Ombres contre un boss de la Lumière, sur une carte avec autels, lumières sacrées et portails.": "You play the Shadow army against a boss of the Light, on a map with altars, sacred lights and portals.",
    "Des portails partout : un perso qui finit son tour dessus passe de l’autre côté de la carte.": "Portals everywhere: a unit that ends its turn on one goes to the other side of the map.",
    "Chaque fois que tu bats ton meilleur score de la semaine, la différence s’ajoute à tes points de talents.": "Each time you beat your best score of the week, the difference is added to your talent points.",
    "4 boss de la Lumière, rien que pour les parties des Ombres : Archange, Paladin, Phare, Golem de cristal": "4 bosses of the Light, only for Shadow runs: Archangel, Paladin, Lighthouse, Crystal golem",
    "3 nouvelles cases spéciales : autels, lumières sacrées et portails": "3 new special squares: altars, sacred lights and portals",
    "5 handicaps difficiles propres aux parties des Ombres": "5 hard handicaps of their own for Shadow runs",
    "Le défi de la semaine : une règle spéciale chaque semaine, ton classement, et des points pour les talents": "The weekly challenge: a special rule each week, your ranking, and points for talents",
    "2 emplacements de partie en plus : 5 parties en cours": "2 more run slots: 5 runs in progress",
    "Invasion : 4 Ombres dans la zone adverse.": "Invasion: 4 Shadows in the enemy zone.",
    "L’aube s’est levée : les Ombres n’ont pas gagné à temps.": "Dawn has broken: the Shadows didn’t win in time.",
  });
  Object.assign(D.T, {"sa": ["Archangel", "Boss of the Light, 4 life points. Every other turn, its light blinds all your units in its row and column: you can’t activate them on your next turn."], "sp": ["Paladin", "Boss of the Light, 3 life points. While 2 of its units are next to it, they protect it: your hits do nothing. Kill its guards first! It advances toward you every other turn (sometimes leaving its guards behind) and strikes a unit next to it every 4 turns."], "sl": ["Lighthouse", "Boss of the Light, 2 life points. It doesn’t move, but its light freezes your guards and soldiers: those 2 squares or closer can’t be activated (your gods can). Hit it from afar! Every 4 turns, it calls a minion."], "sg": ["Crystal golem", "Boss of the Light, 2 life points. Its crystal reflects shots and spells: only melee hits hurt it. Every 4 turns, it crushes a unit next to it."]});
  D.SPEC[4] = ["Shadow altar", "At the start of your turn, if one of your Shadow units is on it: +20 mana."];
  D.SPEC[5] = ["Sacred light", "A Shadow unit (not a god) still on it at the end of its side’s turn dies."];
  D.SPEC[6] = ["Portal", "At the end of your turn, your unit on a portal goes through the twin portal (on the other side of the map), if it is free."];
  Object.assign(D.ui, {
    "Revoir la partie": "Replay the match",
    "Revoir": "Replay",
    "Passer": "Skip",
    "Couleurs": "Colors",
    "Mode daltoniens : un symbole sur chaque perso (▲ toi, ■ l’adversaire), bleu au lieu de violet, motifs en plus des couleurs.": "Colorblind mode: a symbol on every unit (▲ you, ■ the opponent), blue instead of purple, patterns on top of colors.",
    "Daltoniens": "Colorblind",
    "Manette": "Gamepad",
    "Branche une manette, elle marche tout de suite : croix ou stick pour se déplacer, A choisir, B retour, X carte ou boutons, Y annuler le coup, LB/RB pages, Start paramètres, Select Codex.": "Plug in a gamepad, it works right away: D-pad or stick to move, A choose, B back, X map or buttons, Y undo the move, LB/RB pages, Start settings, Select Codex.",
    "Connectée": "Connected",
    "Aucune manette": "No gamepad",
    "Jouer le tutoriel": "Play the tutorial",
    "Manette connectée : croix pour se déplacer, A pour choisir, B pour revenir.": "Gamepad connected: D-pad to move, A to choose, B to go back.",
    "Manette : la carte": "Gamepad: the map",
    "Manette : les boutons": "Gamepad: the buttons",
    "Chaque tour, tu fais UNE seule action. Commence par <b>recruter un garde</b> : ouvre la réserve commune et choisis un bouclier.": "Each turn, you do ONE single action. Start by <b>recruiting a guard</b>: open the shared reserve and pick a shield.",
    "Bien ! Ton garde attend dans ta réserve. <b>Place-le</b> sur une case de ta zone (en bas, encadrée d’or).": "Good! Your guard waits in your reserve. <b>Place it</b> on a square of your zone (at the bottom, framed in gold).",
    "Maintenant <b>recrute un dieu</b> (un hexagone couronné) : il lancera des sorts.": "Now <b>recruit a god</b> (a crowned hexagon): it will cast spells.",
    "<b>Place ton dieu</b> dans ta zone. Attention : si tous tes dieux posés meurent, tu perds !": "<b>Place your god</b> in your zone. Careful: if all your placed gods die, you lose!",
    "<b>Active ton garde</b> : touche-le, puis touche une des cases en surbrillance pour le déplacer.": "<b>Activate your guard</b>: tap it, then tap one of the highlighted squares to move it.",
    "Un soldat ennemi s’approche ! <b>Prends-le</b> : touche un de tes persos, puis la case rouge où se trouve l’ennemi.": "An enemy soldier is coming! <b>Capture it</b>: tap one of your units, then the red square where the enemy stands.",
    "Les dieux ne bougent pas mais lancent des <b>sorts</b> qui coûtent du mana (le nombre bleu). <b>Active ton dieu</b> pour essayer.": "Gods don’t move but cast <b>spells</b> that cost mana (the blue number). <b>Activate your god</b> to try.",
    "Bravo, tu connais l’essentiel ! Maintenant <b>bats le bot facile</b> : tue ses dieux posés ou 4 de ses gardes. Le Codex (touche C) explique chaque perso.": "Well done, you know the essentials! Now <b>beat the easy bot</b>: kill its placed gods or 4 of its guards. The Codex (C key) explains every unit.",
    "Premier sang": "First blood",
    "Gagne ton premier affrontement.": "Win your first battle.",
    "Gagne un affrontement sans perdre un seul perso.": "Win a battle without losing a single unit.",
    "Gagne en 12 de tes tours ou moins.": "Win in 12 of your turns or fewer.",
    "Remontée": "Comeback",
    "Gagne après avoir perdu 3 gardes.": "Win after losing 3 guards.",
    "Tue 10 persos ennemis dans un seul affrontement.": "Kill 10 enemy units in a single battle.",
    "Déicide": "Deicide",
    "Gagne en tuant tous les dieux adverses.": "Win by killing all the enemy gods.",
    "Sans peur": "Fearless",
    "Gagne un affrontement difficile.": "Win a hard battle.",
    "Trois fardeaux": "Three burdens",
    "Gagne un affrontement difficile avec 3 handicaps.": "Win a hard battle with 3 handicaps.",
    "Tueur de boss": "Boss slayer",
    "Bats un boss.": "Defeat a boss.",
    "Plus malin que le bot": "Smarter than the bot",
    "Gagne un duel contre le bot stratège.": "Win a duel against the strategist bot.",
    "Rencontre": "Encounter",
    "Joue un duel en ligne.": "Play an online duel.",
    "Vétéran": "Veteran",
    "Gagne 10 affrontements.": "Win 10 battles.",
    "Champion": "Champion",
    "Gagne 50 affrontements.": "Win 50 battles.",
    "Légende": "Legend",
    "Gagne 200 affrontements.": "Win 200 battles.",
    "Chasseur de légendes": "Legend hunter",
    "Bats chacun des 13 boss du jeu de base.": "Defeat each of the 13 base-game bosses.",
    "Cercle 3": "Circle 3",
    "Atteins le Cercle 3.": "Reach Circle 3.",
    "Cercle 6": "Circle 6",
    "Atteins le Cercle 6.": "Reach Circle 6.",
    "Cercle 10": "Circle 10",
    "Atteins le Cercle 10.": "Reach Circle 10.",
    "Collectionneur": "Collector",
    "Débloque tous les dieux et tous les gardes dans une partie.": "Unlock every god and every guard in one run.",
    "Touche-à-tout": "Jack of all trades",
    "Utilise au moins une fois chaque perso du jeu de base.": "Use every base-game unit at least once.",
    "Mille points": "A thousand points",
    "Gagne 1000 points de persos au total.": "Earn 1000 unit points in total.",
    "Défi relevé": "Challenge accepted",
    "Joue un défi du jour.": "Play a daily challenge.",
    "Fidèle": "Faithful",
    "Joue le défi du jour 7 jours différents.": "Play the daily challenge on 7 different days.",
    "Tous les talents": "Every talent",
    "Débloque les 6 talents.": "Unlock the 6 talents.",
    "Passionné": "Devoted",
    "Joue 10 heures.": "Play for 10 hours.",
    "Porté par les flots": "Carried by the waves",
    "Gagne sur une carte avec des courants.": "Win on a map with currents.",
    "Bats le Dieu déchu, à la fin de L’Ascension.": "Defeat the Fallen God, at the end of The Ascension.",
    "Termine l’histoire.": "Finish the story.",
    "Envahisseur": "Invader",
    "Gagne par invasion avec l’armée des Ombres.": "Win by invasion with the Shadow army.",
    "Briseur de lumière": "Lightbreaker",
    "Bats un boss de la Lumière.": "Defeat a boss of the Light.",
    "Avant l’aube": "Before dawn",
    "Gagne avec le handicap « L’aube arrive ».": "Win with the “Dawn is coming” handicap.",
    "Chaque semaine": "Every week",
    "Joue un défi de la semaine.": "Play a weekly challenge.",
    "Succès débloqué : {x}": "Achievement unlocked: {x}",
    "{n} succès sur {t}": "{n} of {t} achievements",
    "Débloqué le {d}": "Unlocked on {d}",
    "Pas encore débloqué": "Not unlocked yet",
    "Victoire": "Victory",
    "Défaite": "Defeat",
    "{n} coups": "{n} moves",
    "Aucune partie enregistrée pour l’instant : tes 8 derniers affrontements terminés apparaîtront ici.": "No match saved yet: your last 8 finished battles will appear here.",
    "Coup {i} sur {n}": "Move {i} of {n}",
    "Début": "Start",
    "Coup précédent": "Previous move",
    "Pause": "Pause",
    "Lecture": "Play",
    "Coup suivant": "Next move",
    "Fin": "End",
    "🏆 Succès": "🏆 Achievements",
    "🎬 Revoir": "🎬 Replays",
    "🎬 Revoir une partie": "🎬 Replay a match",
  });
  Object.assign(D.ui, {
    "Recrue": "Recruit",
    "Écuyer": "Squire",
    "Sergent": "Sergeant",
    "Capitaine": "Captain",
    "Commandant": "Commander",
    "Général": "General",
    "Maréchal": "Marshal",
    "Seigneur": "Lord",
    "Héros": "Hero",
    "Roi": "King",
    "Empereur": "Emperor",
    "Demi-dieu": "Demigod",
    "Dieu vivant": "Living god",
    "Couleur de tes persos": "Color of your units",
    "Débloquée au niveau {n}": "Unlocked at level {n}",
    "Renommée": "Renown",
    "Maîtrise : chaque perso gagne des étoiles en jouant (recruter, placer, activer).": "Mastery: each unit earns stars as you play it (recruit, place, activate).",
    "Maîtrise": "Mastery",
    "{p} points": "{p} points",
    "Je suis la montagne. Les montagnes ne reculent pas.": "I am the mountain. Mountains do not retreat.",
    "Tes morts m’appartiennent déjà.": "Your dead already belong to me.",
    "Approche, petit dieu, que je voie si tu brûles bien.": "Come closer, little god, let me see how well you burn.",
    "Coupe une tête, il en repousse deux. Tu connais la chanson.": "Cut off one head, two grow back. You know the song.",
    "Ma ruche a mille dards. Tu n’as qu’une peau.": "My hive has a thousand stingers. You have only one skin.",
    "Tout ce qui flotte finit au fond.": "Everything that floats ends up at the bottom.",
    "Reste immobile… pour toujours.": "Stay still… forever.",
    "La terre gronde. Écoute-la bien : c’est peut-être ton dernier tour.": "The earth rumbles. Listen closely: it may be your last turn.",
    "Chaque pas te prend un peu plus dans ma toile.": "Every step catches you a little more in my web.",
    "Tu frappes le vide. Moi, je ne te manquerai pas.": "You strike empty air. I won’t miss you.",
    "Tue-moi. J’adore renaître.": "Kill me. I love being reborn.",
    "Un seul regard suffit.": "A single glance is enough.",
    "J’ai gagné cent batailles. La tienne sera vite oubliée.": "I have won a hundred battles. Yours will soon be forgotten.",
    "Dans les abysses, personne ne t’entendra fuir.": "In the abyss, no one will hear you flee.",
    "La mer monte, la mer descend. Toi, tu coules.": "The sea rises, the sea falls. You sink.",
    "Je pousse lentement, mais je pousse partout.": "I grow slowly, but I grow everywhere.",
    "Ne touche pas. Trop tard.": "Don’t touch. Too late.",
    "Ils m’ont chassé du panthéon. Je reviens prendre ma place.": "They cast me out of the pantheon. I am back to take my place.",
    "Baisse les yeux devant la Lumière.": "Lower your eyes before the Light.",
    "Mes frères me gardent. Qui te garde, toi, Ombre ?": "My brothers guard me. Who guards you, Shadow?",
    "Là où ma lumière tombe, l’ombre se fige.": "Where my light falls, the shadow freezes.",
    "Frappe-moi de loin, et ton coup se brisera sur moi.": "Strike me from afar, and your blow will shatter on me.",
    "👑 Renommée : niveau {n} — {t}": "👑 Renown: level {n} — {t}",
    "🎨 Nouvelle couleur pour tes persos (dans la partie)": "🎨 New color for your units (in this run)",
    "⭐ Maîtrise : {x} passe à {n} étoile(s)": "⭐ Mastery: {x} reaches {n} star(s)",
    "+{n} renommée": "+{n} renown",
    "Touche encore 🏳️ pour abandonner : ça compte comme une défaite.": "Press 🏳️ again to give up: it counts as a defeat.",
    "Ton rival s’incline. Mais au loin, une source de mana se met à briller…": "Your rival bows. But far away, a mana spring begins to shine…",
    "La source est à toi. Son éclat attire pourtant un ennemi bien plus ancien.": "The spring is yours. Yet its glow draws a far older enemy.",
    "L’Hydre s’effondre dans un dernier sifflement. Sous tes pieds, la terre devient humide : la mer approche.": "The Hydra collapses with a final hiss. Beneath your feet, the ground turns wet: the sea is coming.",
    "Tu as dompté les courants. Au loin, la mer se retire… et quelqu’un la commande.": "You have tamed the currents. Far away, the sea draws back… and someone commands it.",
    "Le Seigneur des marées sombre dans les vagues. Plus bas, dans le noir, quelque chose s’éveille.": "The Lord of the Tides sinks beneath the waves. Further down, in the dark, something awakens.",
    "Le Léviathan ne chassera plus. Les dieux t’attendent : ils veulent savoir qui tu es.": "The Leviathan will hunt no more. The gods await you: they want to know who you are.",
    "Le conseil te reconnaît. Mais un dieu chassé, lui, refuse ton nom.": "The council recognizes you. But an exiled god refuses your name.",
    "Le Dieu déchu tombe pour de bon. Panthéa est en paix… pour l’instant.": "The Fallen God falls for good. Panthéa is at peace… for now.",
    "Vibrations de la manette": "Gamepad vibration",
    "Choisir": "Choose",
    "Boutons": "Buttons",
    "Perso suivant": "Next unit",
    "Pages": "Pages",
    "Abandonner": "Give up",
    "Abandon.": "Gave up.",
  });
  Object.assign(D.ui, {
    "L’adversaire commence avec 140 mana": "The opponent starts with 140 mana",
    "L’aube arrive : gagne en 60 de tes tours, sinon c’est perdu": "Dawn is coming: win within 60 of your turns, or you lose",
    "Une 2e armée, à choisir à la place de la Lumière quand tu commences une partie ou un duel. Elle a ses propres persos : un jumeau sombre pour chaque perso de la Lumière (mêmes pouvoirs, ou presque), et aucun perso de la Lumière. Elle gagne aussi en ayant 3 persos dans la zone de placement adverse.": "A 2nd army, to choose instead of the Light when you start a run or a duel. It has its own units: a dark twin for every unit of the Light (same powers, or almost), and no unit of the Light. It also wins by having 3 units in the enemy deployment zone.",
    "Le Clan des Ombres : une 2e armée complète (15 dieux, 18 gardes, ses soldats), sans aucun perso de la Lumière": "The Shadow Clan: a complete 2nd army (15 gods, 18 guards, its soldiers), with no unit of the Light",
  });
  Object.assign(D.T, {"na": ["Black storm"], "nb": ["Dark mirror"], "nc": ["Manipulator"], "nd": ["Pack leader"], "ne": ["Beater"], "nf": ["Black hourglass"], "ng": ["Abyss"], "nh": ["Shadow horn", "One of your Shadows (shadow soldiers) takes 2 steps in a row."], "ni": ["Summoner", "Recruits a Shadow (shadow soldier) and places it straight into your deployment zone."], "nj": ["Chains"], "nk": ["Vengeance"], "n1": ["Double"], "n2": ["Black tower"], "n3": ["Dark archer"], "n4": ["Mastodon"], "n5": ["Prowler"], "n6": ["Torment"], "n7": ["Will-o’-the-wisp"], "n8": ["Gargoyle"], "n9": ["Dark priest"], "nl": ["Bone crossbow"], "nm": ["Bone catapult"], "nn": ["Headless horseman"], "no": ["Sentinel"]});
  Object.assign(D.ui, {
    "Ce perso est enchaîné : il ne peut pas être activé ce tour-ci.": "This unit is chained: it can’t be activated this turn.",
    "Une 2e armée, à choisir à la place de la Lumière quand tu commences une partie ou un duel. Tous ses persos ont des pouvoirs à eux : possession, malédictions, portes des ombres, goules, loups-garous… Ses persos se cachent dans le noir : un garde ou un soldat ennemi ne peut pas les prendre à plus de 4 cases. Elle gagne aussi en ayant 3 persos dans la zone de placement adverse.": "A 2nd army, to choose instead of the Light when you start a run or a duel. All its units have powers of their own: possession, curses, shadow gates, ghouls, werewolves… Its units hide in the dark: an enemy guard or soldier can’t capture them from more than 4 squares away. It also wins by having 3 units in the enemy deployment zone.",
    "Le Clan des Ombres : une 2e armée complète (15 dieux, 18 gardes, ses soldats) aux pouvoirs que la Lumière n’a pas, cachée dans le noir": "The Shadow Clan: a complete 2nd army (15 gods, 18 guards, its soldiers) with powers the Light doesn’t have, hidden in the dark",
  });
  Object.assign(D.T, {"na": ["Possession", "Takes control of an enemy soldier or guard next to one of your units: it switches to your side (it counts as lost for the opponent)."], "nb": ["Curse", "Curses an enemy (not a god) anywhere on the map: if it is still on the same square at the end of its side’s next turn, it dies."], "nc": ["Passage", "Sends one of your units (not a god) through the shadows: it comes out on an empty square next to another of your units."], "nd": ["Soul thief", "Steals up to 30 mana from the opponent."], "ne": ["Howl", "All enemies (not gods) in your half of the map move one square back towards their side, if the square is free."], "nf": ["Call of the dead", "Brings 2 Shadows (shadow soldiers) into your reserve, plus 1 per guard you have lost (4 at most)."], "ng": ["Shackle", "Chains an enemy unit (even a god): it can’t be activated during its side’s next 2 turns."], "nh": ["Shadow gate", "Opens a gate: one of your guards or soldiers comes out on an empty square of the enemy deployment zone."], "ni": ["Plague", "All enemy soldiers next to at least 2 of your units die."], "nj": ["Shroud", "Covers one of your units and your units next to it: nothing can kill them until your next turn."], "nk": ["Black tide", "All your Shadows (shadow soldiers) move one square towards the opponent, if the square is free."], "n1": ["Ghost", "Passes through everything: lands on an empty square 3 squares away or less. Where it lands, adjacent enemy soldiers die of fright and adjacent enemy guards can’t be activated on their next turn."], "n2": ["Ghoul", "Takes 1 step in any direction; captures by landing on an enemy. After a capture, it can take another step (3 steps at most)."], "n3": ["Vampire", "Takes 1 step onto an empty square (8 directions), or bites without moving an enemy 1 or 2 squares away in a straight line or diagonally, over everything (not a god): the enemy dies and you gain 20 mana."], "n4": ["Spider", "Takes 1 straight step onto an empty square, or casts its web on the first enemy unit in a straight line 4 squares away or less: a soldier dies there, a guard or god can’t be activated for 2 of its side’s turns."], "n5": ["Poltergeist", "Takes 1 straight step onto an empty square, or grabs an enemy 1 or 2 squares away in a straight line or diagonally (not a god) and throws it 2 squares further: if it lands off the map, in a hole or on a unit, it dies."], "n6": ["Serpent", "Slithers up to 3 straight steps (up, down, left, right), turning as it likes, through empty squares; captures by landing on an enemy."], "n7": ["Werewolf", "Takes 1 step in any direction (captures by landing on an enemy). If it is next to 2 enemies or more, it can go into a frenzy: all enemies next to it die (not gods)."], "n8": ["Larva", "Takes 1 straight step onto an empty square, or captures diagonally. When it dies, 2 Shadows hatch around it."], "n9": ["Demon", "Takes 1 step in any direction (captures by landing on an enemy), or springs up on an empty square next to an enemy god."], "nl": ["Skeleton", "Takes 1 straight step (captures by landing on an enemy), or throws a bone without moving at an enemy 2 or 3 squares away in a straight line (not a god). When it dies, it rises again as a Shadow right next to it."], "nm": ["Reflection", "Takes 1 straight step onto an empty square, or jumps into its reflection: the mirror square on the same row, on the other side (left ↔ right); it captures an enemy there, not a god."], "nn": ["Executioner", "Takes 1 step onto an empty square (8 directions), or executes without moving an enemy next to it (not a god) that is also next to another of your units."], "no": ["Crawler", "Crawls straight towards the opponent, up to 4 squares, through empty squares; captures by landing on an enemy."]});
  D.T.oa[1] = "Takes 1 step onto an empty square, or leaps 2 or 3 squares (straight or diagonal, over everything); captures by landing on an enemy.";
  D.T.oc[1] = "Flies diagonally up to 4 squares over everything; captures by landing on an enemy.";
  Object.assign(D.ui, {
    "Une 2e armée, à choisir à la place de la Lumière. Dans une partie des Ombres, l’adversaire joue aussi les Ombres. Tous ses persos ont des pouvoirs à eux. Ils se cachent dans le noir : un garde ou un soldat ennemi ne peut pas les prendre à plus de 4 cases. Elle gagne aussi avec 3 persos dans la zone de placement adverse.": "A 2nd army, to choose instead of the Light. In a Shadow run, the opponent plays the Shadows too. All its units have powers of their own. They hide in the dark: an enemy guard or soldier can’t capture them from more than 4 squares away. It also wins with 3 units in the enemy deployment zone.",
  });
  D.T.na[1] = "Steals an enemy (not a god) next to one of your units: it joins your side.";
  D.T.nb[1] = "Curses an enemy: if it doesn’t move on its turn, it dies.";
  D.T.nc[1] = "Teleports one of your units next to another.";
  D.T.nd[1] = "Steals 40 mana from the opponent.";
  D.T.ne[1] = "Pushes every enemy in your half of the map back one square.";
  D.T.nf[1] = "+3 Shadows (soldiers) in your reserve, +1 per guard lost.";
  D.T.ng[1] = "An enemy (even a god) can’t act for 2 turns.";
  D.T.nh[1] = "Teleports one of your guards or soldiers into the enemy zone.";
  D.T.ni[1] = "Kills every enemy soldier next to your units.";
  D.T.nj[1] = "Your unit and its neighbors can’t die until your turn.";
  D.T.nk[1] = "All your Shadows (soldiers) move forward one square.";
  D.T.om[1] = "Brings a Shadow (soldier) to life next to one of your units.";
  D.T.of[1] = "Kills an enemy (not a god) next to one of your units.";
  D.T.oe[1] = "On the opponent’s next turn: no placing, no activating.";
  D.T.ou[1] = "Sacrifices one of your units next to it: +60 mana.";
  D.T.oa[1] = "1 step, or a leap of 2 or 3 squares over everything; captures on landing.";
  D.T.ob[1] = "Teleports to a free dark square 4 squares away or less, or eats a neighbor.";
  D.T.oc[1] = "Flies diagonally up to 4 squares; captures on landing.";
  D.T.ol[1] = "Charges 2 squares straight and kills everything in its way.";
  D.T.ox[1] = "Flies 1 or 2 squares over everything; captures on landing.";
  D.T.os[1] = "1 straight step (even backwards); captures diagonally forward.";
  D.T.n1[1] = "Lands 3 squares away or less; kills adjacent enemy soldiers, freezes guards.";
  D.T.n2[1] = "1 step (captures); after each capture, she takes another step (3 at most).";
  D.T.n3[1] = "Bites an enemy 2 squares away without moving (not a god): +20 mana. Or 1 step.";
  D.T.n4[1] = "Web 4 squares in a line: kills a soldier, freezes a guard for 2 turns. Or 1 step.";
  D.T.n5[1] = "Throws a nearby enemy 2 squares further: it dies if it lands badly. Or 1 step.";
  D.T.n6[1] = "Slithers up to 4 squares, turning as it likes; captures at the end.";
  D.T.n7[1] = "1 step (captures); next to 2 enemies or more, it kills them all.";
  D.T.n8[1] = "1 step, captures diagonally; when she dies, she gives 2 Shadows.";
  D.T.n9[1] = "1 step (captures), or springs up next to an enemy god.";
  D.T.nl[1] = "1 step (captures), or throws a bone 2 or 3 squares; when it dies, it returns as a Shadow.";
  D.T.nm[1] = "1 step, or jumps into its reflection (same row, other side) and captures there.";
  D.T.nn[1] = "Kills an adjacent enemy that is also next to another of your units. Or 1 step.";
  D.T.no[1] = "Rushes up to 4 squares towards the opponent; captures at the end.";
  Object.assign(D.ui, {
    "Tu as raté {n} prise(s) d’un garde ou d’un dieu ennemi : ouvre « Détails » pour les revoir.": "You missed {n} capture(s) of an enemy guard or god: open “Details” to see them again.",
    "Tués": "Kills",
    "Morts": "Deaths",
    "Aucun perso activé.": "No unit activated.",
    "Dieux tués": "Gods killed",
    "Gardes tués": "Guards killed",
    "Soldats tués": "Soldiers killed",
    "Persos perdus": "Units lost",
    "Tours passés": "Turns passed",
    "Mana dépensée": "Mana spent",
    "Mana gagnée": "Mana gained",
    "Mana à la fin": "Mana at the end",
    "{a} pouvait prendre {v}": "{a} could capture {v}",
    "… et {n} autres avant.": "… and {n} more before.",
    "Aucune prise ratée : bien joué !": "No missed capture: well played!",
    "Au-dessus de la ligne : tu avais plus de forces que l’adversaire (persos sur la carte et dans la réserve).": "Above the line: you had more strength than the opponent (units on the map and in reserve).",
    "Détails de l’affrontement": "Battle details",
    "Toi contre l’adversaire": "You vs the opponent",
    "Prises ratées": "Missed captures",
    "Coups où tu pouvais prendre un garde ou un dieu ennemi, et ne l’as pas fait (↶ = rejouer ce moment) :": "Moves where you could capture an enemy guard or god and didn’t (↶ = replay that moment):",
    "Forces au fil de la partie": "Strength over the battle",
    "Détails": "Details",
  });
  D.T.na[1] = "An enemy next to one of your units joins your side (not a god).";
  D.T.nb[1] = "Curses an enemy: if it hasn’t moved by the end of its next turn, it dies.";
  D.T.nc[1] = "Moves one of your units (not a god) to an empty square next to another of your units.";
  D.T.nd[1] = "Takes 50 mana from the opponent and gives it to you.";
  D.T.ne[1] = "Enemies (not gods) on your side of the map move back one square.";
  D.T.nf[1] = "Adds 3 Shadows (soldiers) to your reserve, +1 per guard you have lost.";
  D.T.ng[1] = "An enemy of your choice (even a god) can’t be activated for its next 2 turns.";
  D.T.nh[1] = "Moves one of your guards or soldiers to an empty square of the enemy zone.";
  D.T.ni[1] = "Kills every enemy soldier next to at least one of your units.";
  D.T.nj[1] = "Choose one of your units: it and your units next to it can’t die until your next turn.";
  D.T.nk[1] = "Each of your Shadows (soldiers) moves one square towards the opponent.";
  D.T.om[1] = "Places a Shadow (soldier) on an empty square next to one of your units.";
  D.T.of[1] = "Kills an enemy (not a god) next to one of your units.";
  D.T.oe[1] = "On its next turn, the opponent can neither place nor activate units.";
  D.T.ou[1] = "Sacrifices one of your units next to it (not a god): you gain 60 mana.";
  D.T.oa[1] = "1 straight step, or a straight jump of 2 or 3 squares over everything. Captures the enemy on its landing square.";
  D.T.ob[1] = "Teleports to an empty dark square 4 squares away or less, or captures an enemy next to it.";
  D.T.oc[1] = "Flies diagonally up to 4 squares, over everything. Captures the enemy on its landing square.";
  D.T.ol[1] = "Moves 2 squares in one of the 8 directions and kills every enemy on those 2 squares.";
  D.T.ox[1] = "1 step to an empty square, or a 2-square flight in 8 directions, over everything. Captures the enemy on its landing square.";
  D.T.os[1] = "1 straight step to an empty square (even backwards). Captures diagonally forward.";
  D.T.n1[1] = "Lands on an empty square 3 squares away or less. There, adjacent enemy soldiers die and adjacent guards are frozen for 1 turn.";
  D.T.n2[1] = "1 step in 8 directions, capturing the enemy on its square. After a capture, she can take another step (3 steps at most).";
  D.T.n3[1] = "Kills without moving an enemy 1 or 2 squares away in a line or diagonally, with nothing in between (not a god): +10 mana. Or 1 step to an empty square.";
  D.T.n4[1] = "Shoots its web at the first enemy in a straight line 4 squares away or less: a soldier dies, a guard or god is frozen for 2 turns. Or 1 diagonal step (captures the enemy).";
  D.T.n5[1] = "Throws an enemy 1 or 2 squares away (not a god) 2 squares further: it dies if it leaves the map, falls into a hole or onto a unit. Or 1 step (captures the enemy).";
  D.T.n6[1] = "Moves up to 3 straight steps, turning as it likes, through empty squares. It only captures an enemy 2 steps away or less.";
  D.T.n7[1] = "1 step in 8 directions (captures the enemy). If it captures, or if it is next to 2 enemies or more, it goes into a frenzy: every enemy next to it dies (not gods).";
  D.T.n8[1] = "1 straight step (captures the enemy), or captures diagonally. When she dies, 2 Shadows appear around her.";
  D.T.n9[1] = "1 step in 8 directions (captures the enemy on its square), or appears on an empty square next to an enemy god.";
  D.T.nl[1] = "1 straight step (captures the enemy), or kills without moving an enemy 2 or 3 squares away in a straight line (not a god). When it dies, a Shadow appears next to it.";
  D.T.nm[1] = "1 step in 8 directions (captures the enemy), or jumps to the mirror square on the other side of its row or column and captures the enemy there (not a god).";
  D.T.nn[1] = "1 step in 8 directions (captures the enemy). Or kills without moving an adjacent enemy that is also next to another of your units (not a god).";
  D.T.no[1] = "Moves straight towards the opponent as far as it likes, through empty squares, and captures the enemy on its landing square. Or 1 step to an empty square.";
  Object.assign(D.ui, {
    "prend en {c}": "captures on {c}",
  });
  D.T.n3[1] = "Bites without moving an enemy next to it (not a god): it dies and you gain 10 mana. Or 1 step to an empty square.";
  D.T.n6[1] = "Moves up to 3 straight steps through empty squares, turning as it likes. It only captures an enemy right next to it (straight).";
  D.T.n8[1] = "1 step in 8 directions (captures the enemy). When she dies, 2 Shadows appear around her.";
  Object.assign(D.ui, {
    "Ombres : 3 persos dans la zone de placement adverse = victoire. Un garde ou un soldat ennemi ne peut pas les prendre à plus de 4 cases.": "Shadows: 3 units in the enemy deployment zone = victory. An enemy guard or soldier can’t capture them from more than 4 squares away.",
    "Règles de cet affrontement": "Rules of this battle",
    "Coup unique": "Great move",
    "Meilleur coup": "Best move",
    "Excellent": "Excellent",
    "Bon": "Good",
    "Imprécision": "Inaccuracy",
    "Erreur": "Mistake",
    "Prise ratée": "Missed capture",
    "Gaffe": "Blunder",
    "En or : tes chances de gagner après chaque coup (au-dessus du milieu, tu menais).": "In gold: your chances of winning after each move (above the middle, you were ahead).",
    "Mieux : {x}": "Better: {x}",
    "Aucune grosse erreur : bien joué !": "No big mistake: well played!",
    "précision": "accuracy",
    "{n} perdu(s)": "{n} lost",
    "{n} tours": "{n} turns",
    "Avantage au fil de la partie": "Advantage over the game",
    "Partie trop longue : le plus de mana gagne.": "Game too long: the most mana wins.",
    "Partie trop longue, autant de mana des deux côtés : match nul.": "Game too long, same mana on both sides: draw.",
  });
  Object.assign(D.ui, {
    "Un garde de plus dans ta réserve, au choix.": "One more guard in your reserve, your pick.",
    "Un dieu de plus dans ta réserve, au choix.": "One more god in your reserve, your pick.",
    "Niveau {n} : {d}": "Level {n}: {d}",
    "+25 % de chance d’un événement à chaque affrontement.": "+25% chance of an event in each battle.",
    "Après chaque victoire, tu choisis ce qui avance : un garde ou un dieu, puis la carte ou les événements.": "After each win, you choose what advances: a guard or a god, then the map or the events.",
    "Victoire : +1 sur ce que tu choisis.": "Win: +1 on what you choose.",
    "Victoire : +2 sur ce que tu choisis.": "Win: +2 on what you choose.",
    "Que veux-tu faire avancer ?": "What do you want to advance?",
    "Choisis une chose dans chaque groupe : elle avance de +{n}.": "Pick one thing in each group: it advances by +{n}.",
    "Choisis ce qui avance de +{n}.": "Pick what advances by +{n}.",
    "Ta réserve": "Your reserve",
    "Le terrain": "The battlefield",
    "Aujourd’hui : l’armée des Ombres des deux côtés !": "Today: the Shadow army on both sides!",
    "Aujourd’hui : tu joues l’armée des Ombres contre la Lumière !": "Today: you play the Shadow army against the Light!",
    "Aujourd’hui : l’armée des Ombres est en face !": "Today: the Shadow army is your opponent!",
    "Tu choisis ce qui avance (+{n}).": "You choose what advances (+{n}).",
    "Voir sur la carte": "See on the map",
    "Voir": "See",
    "Clique sur un moment pour le voir sur la carte : ce que tu as fait, et ce qu’il fallait faire.": "Click a moment to see it on the map: what you did, and what you should have done.",
    "Revoir sur la carte tes {n} coups à améliorer": "Review your {n} moves to improve on the map",
    "Ton coup": "Your move",
    "Il fallait": "Best was",
    "Rejouer d’ici": "Replay from here",
    "← Retour au bilan": "← Back to the review",
    "Avant chaque affrontement, tu choisis : <b>normal</b> ou <b>difficile</b> (avec 2 handicaps tirés au hasard).": "Before each battle, you choose: <b>normal</b> or <b>hard</b> (with 2 random handicaps).",
    "{a} points. Tu choisis parmi 3.": "{a} points. You pick from 3.",
    "{a} points par niveau (niveau 0 à 4).": "{a} points per level (level 0 to 4).",
    "+25 % tous les {a} points.": "+25% every {a} points.",
    "Points": "Points",
    "victoire normale +1, victoire difficile +2, défaite +½ sur tes derniers choix. Quand il ne reste qu’une barre dans un groupe, elle avance toute seule.": "normal win +1, hard win +2, loss +½ on your last choices. When a group has only one bar left, it advances on its own.",
    "Guerre des Ombres": "War of Shadows",
    "Les deux camps jouent l’armée des Ombres, avec tous ses persos.": "Both sides play the Shadow army, with all its units.",
    "Partie trop longue : le plus de persos vivants gagne.": "Game too long: the side with the most living units wins.",
    "Partie trop longue, autant de persos vivants : le plus de mana gagne.": "Game too long, same number of living units: the most mana wins.",
    "Partie trop longue, égalité parfaite : match nul.": "Game too long, perfect tie: draw.",
    "Partie trop longue, égalité parfaite : le bot gagne.": "Game too long, perfect tie: the bot wins.",
  });
  Object.assign(D.ui, {
    "Espace": "Space",
    "Économe": "Thrifty",
    "Sobriété": "Restraint",
    "Défi choisi": "Chosen challenge",
    "Gagne en dépensant le moins de mana possible.": "Win while spending as little mana as possible.",
    "Gagne en activant tes persos le moins de fois possible.": "Win while activating your units as few times as possible.",
    "Choisis toi-même tes handicaps avant de jouer : plus ils sont durs, plus ta victoire rapporte.": "Pick your own handicaps before playing: the harder they are, the more your win is worth.",
    "{n} mana dépensée": "{n} mana spent",
    "{n} activations": "{n} activations",
    "difficulté {n}": "difficulty {n}",
    "Lumière et Ombres mélangées": "Light and Shadows mixed",
    "Record": "Record",
    "Tes handicaps": "Your handicaps",
    "victoire = {p} pts": "win = {p} pts",
    "Persos des Ombres : un garde ou un soldat ennemi ne peut pas les prendre à plus de 4 cases.": "Shadow units: an enemy guard or soldier can’t capture them from more than 4 squares away.",
    "Entraînement : ta vraie partie est gardée telle quelle. Ce que tu rejoues maintenant ne compte pas.": "Practice: your real game is kept as it was. What you replay now doesn’t count.",
    "Pour t’entraîner : ta vraie partie est gardée telle quelle.": "For practice: your real game is kept as it was.",
    "Entraînement : ce résultat ne compte pas, ta vraie partie est gardée.": "Practice: this result doesn’t count, your real game is kept.",
    "Entraînement": "Practice",
    "Cette touche est déjà prise par le jeu (Échap, Entrée, Espace, 1 à 9, flèches).": "This key is already used by the game (Esc, Enter, Space, 1 to 9, arrows).",
    "Pages, coup précédent / suivant": "Pages, previous / next move",
    "Dieux de la Lumière": "Gods of the Light",
    "Dieux des Ombres": "Gods of the Shadows",
    "Gardes de la Lumière": "Guards of the Light",
    "Gardes des Ombres": "Guards of the Shadows",
    "Ses dieux, ses gardes, son soldat et les boss de la Lumière sont rangés dans les onglets Dieux, Gardes et Soldat & boss.": "Its gods, guards, soldier and the Light bosses are in the Gods, Guards and Soldier & bosses tabs.",
    "Soldat de la Lumière": "Soldier of the Light",
    "Soldat des Ombres": "Soldier of the Shadows",
    "Tu peux changer tes touches dans les Paramètres.": "You can change your keys in the Settings.",
    "Raccourcis clavier": "Keyboard shortcuts",
    "Clique sur une touche puis appuie sur celle que tu veux.": "Click a key, then press the one you want.",
    "Appuie sur une touche…": "Press a key…",
    "Touches par défaut": "Default keys",
  });
  Object.assign(D.ui, {
    "Revenir un coup en arrière ({k})": "Go back one move ({k})",
    "{w} victoire(s) dont {h} difficile(s)": "{w} win(s), {h} of them hard",
    "Une victoire = 1 point de progression, que tu places où tu veux.": "A win = 1 progress point, placed where you want.",
    "Plus dur, mais une victoire = 2 points de progression.": "Harder, but a win = 2 progress points.",
    "points de défi": "challenge points",
    "Tu as raté {n} prise(s) d’un garde ou d’un dieu ennemi : elles sont dans « Tes erreurs ».": "You missed {n} capture(s) of an enemy guard or god: they are in “Your mistakes”.",
    "… et {n} autre(s) : utilise ◀ ▶ sur la carte.": "… and {n} more: use ◀ ▶ on the map.",
    "{n} coup(s) unique(s) : le seul bon coup, et tu l’as trouvé !": "{n} great move(s): the only good move, and you found it!",
    "Revoir mes erreurs sur la carte ({n})": "Review my mistakes on the map ({n})",
    "Clique sur une erreur : la carte montre ton coup en rouge et le bon coup en vert.": "Click a mistake: the map shows your move in red and the right move in green.",
    "Tes coups, classés": "Your moves, rated",
    "Chiffres": "Numbers",
    "Revoir toute la partie": "Replay the whole game",
    "Bilan": "Review",
    "Touche une case encadrée de ta couleur pour y poser <b>{x}</b>.": "Tap a square framed in your color to put <b>{x}</b> there.",
    "Touche une case qui brille pour choisir où il agit, ou « Annuler ».": "Tap a glowing square to choose where it acts, or “Cancel”.",
    "À toi ! Fais <b>une seule</b> de ces choses : <b>➕ recruter</b> un perso de la réserve commune, <b>poser</b> un perso de ta réserve sur la carte, ou <b>toucher un de tes persos</b> sur la carte pour le faire agir.": "Your turn! Do <b>just one</b> of these: <b>➕ recruit</b> a unit from the shared reserve, <b>put</b> a unit from your reserve on the map, or <b>tap one of your units</b> on the map to make it act.",
    "Celui qui commence est <b>tiré au sort</b>. Tu peux <b>annuler ton dernier coup</b> avec ↶. Après la fin, revenir en arrière sert à t’entraîner : le vrai résultat est gardé.": "Who starts is <b>drawn at random</b>. You can <b>undo your last move</b> with ↶. After the end, going back is for practice: the real result is kept.",
    "Tu joues l’armée des Ombres contre l’armée de la Lumière.": "You play the Shadow army against the Light army.",
    "Les deux camps jouent l’armée des Ombres.": "Both sides play the Shadow army.",
    "Avant chaque affrontement, choisis <b>normal</b> ou <b>difficile</b>. Après chaque victoire, tu choisis ce qui avance : un nouveau garde ou un nouveau dieu, puis une carte plus sauvage ou plus d’événements. Tous les 10 affrontements, un boss t’attend !": "Before each battle, choose <b>normal</b> or <b>hard</b>. After each win, you choose what advances: a new guard or a new god, then a wilder map or more events. Every 10 battles, a boss awaits!",
    "Astuce : touche un perso pour lire ce qu’il fait. {u} annule un coup, {c} ouvre le Codex (tu peux changer ces touches dans les Paramètres).": "Tip: tap a unit to read what it does. {u} undoes a move, {c} opens the Codex (you can change these keys in the Settings).",
  });
  Object.assign(D.ui, {
    "Pouvoirs à part et cachée dans le noir : un garde ou un soldat ennemi ne peut pas la prendre à plus de 4 cases. Elle gagne aussi avec 3 persos dans la zone de placement adverse.": "Unique powers, hidden in the dark: an enemy guard or soldier can’t capture them from more than 4 squares away. It also wins with 3 units in the enemy deployment zone.",
    "L’armée de base. Elle gagne en tuant tous les dieux adverses ou 4 de leurs gardes.": "The basic army. It wins by killing all enemy gods or 4 of their guards.",
    "Ou commencer plus haut :": "Or start higher:",
    "chacun fait gagner un perso rare": "each one earns a rare unit",
    "Objectif mystère": "Mystery goal",
    "Tes points de défi débloquent des talents : des petits bonus pour tes parties.": "Your challenge points unlock talents: small bonuses for your games.",
  });
  Object.assign(D.ui, {
    "Face à la Lumière, l’armée des Ombres ne perd qu’après 5 gardes tués (au lieu de 4), mais son invasion demande 4 persos (au lieu de 3).": "Against the Light, the Shadow army only loses after 5 guards killed (instead of 4), but its invasion needs 4 units (instead of 3).",
    "Action bonus : comme tu joues en second, tu recrutes un perso de plus.": "Bonus action: since you play second, you recruit one more unit.",
    "Celui qui commence est <b>tiré au sort</b> ; l’autre commence avec 15 mana de plus et recrute un perso de plus à son premier tour. Tu peux <b>annuler ton dernier coup</b> avec ↶. Après la fin, revenir en arrière sert à t’entraîner : le vrai résultat est gardé.": "Who starts is <b>drawn at random</b>; the other starts with 15 more mana and recruits one more unit on their first turn. You can <b>undo your last move</b> with ↶. After the end, going back is for practice: the real result is kept.",
    "5 gardes tués.": "5 guards killed.",
  });
  Object.assign(D.ui, {
    "Celui qui commence est <b>tiré au sort</b> ; l’autre recrute un perso de plus à son premier tour. Tu peux <b>annuler ton dernier coup</b> avec ↶. Après la fin, revenir en arrière sert à t’entraîner : le vrai résultat est gardé.": "Who starts is <b>drawn at random</b>; the other recruits one more unit on their first turn. You can <b>undo your last move</b> with ↶. After the end, going back is for practice: the real result is kept.",
  });
  Object.assign(D.ui, {
    "Annuler le dernier coup": "Undo the last move",
    "À découvrir : tu le verras en jouant.": "Still to discover: you’ll see it by playing.",
    "{n}/{t} découverts": "{n}/{t} discovered",
  });
  Object.assign(D.ui, {
    "Revenir un coup en arrière": "Go back one move",
    "L’aube arrive : gagne en 80 de tes tours, sinon c’est perdu": "Dawn is coming: win within 80 of your turns, or you lose",
    "Nouveaux persos plus vite : un garde tous les 3 points, un dieu tous les 5": "New units faster: a guard every 3 points, a god every 5",
    "Tue le boss pour gagner. Récompense : un perso tiré au hasard parmi tous ceux à découvrir.": "Kill the boss to win. Reward: a random unit among all those still to discover.",
    "Il rejoint ta réserve pour tous les prochains affrontements.": "It joins your reserve for all the next battles.",
    "Aucune action possible : ton tour passe tout seul.": "No action possible: your turn passes by itself.",
    "{a} points : un garde tiré au hasard parmi ceux à découvrir.": "{a} points: a random guard among those still to discover.",
    "{a} points : un dieu tiré au hasard parmi ceux à découvrir.": "{a} points: a random god among those still to discover.",
    "Récompense : un perso tiré au hasard parmi tous ceux à découvrir.": "Reward: a random unit among all those still to discover.",
    "Touche un perso ou une case spéciale pour voir ce qu’il fait.": "Tap a unit or a special square to see what it does.",
    "Le Clan des Ombres : une 2e armée complète (10 dieux, 15 gardes, ses soldats) aux pouvoirs que la Lumière n’a pas, cachée dans le noir": "The Shadow Clan: a complete 2nd army (10 gods, 15 guards, its soldiers) with powers the Light doesn’t have, hidden in the dark",
    "À ton tour, tu fais toujours <b>une seule action</b> (on ne peut pas passer son tour) :": "On your turn, you always do <b>exactly one action</b> (you can’t skip your turn):",
    "<b>Recruter</b> : prends un perso dans la <b>réserve commune</b> (à droite). Il rejoint ta réserve.": "<b>Recruit</b>: take a unit from the <b>shared reserve</b> (on the right). It joins your reserve.",
    "<b>Poser</b> : touche un perso de <b>ta réserve</b> (à gauche), puis une case encadrée de ta couleur, en bas de la carte.": "<b>Place</b>: tap a unit in <b>your reserve</b> (on the left), then a square framed in your color, at the bottom of the map.",
    "<b>Activer</b> : touche un de tes persos sur la carte. Les cases qui brillent montrent ce qu’il peut faire : touche-en une.": "<b>Activate</b>: tap one of your units on the map. The glowing squares show what it can do: tap one.",
    "Comprendre un perso": "Understanding a unit",
    "Touche n’importe quel perso, même dans une réserve : sa fiche dit exactement ce qu’il fait. Sur ces schémas, <b style=\"color:#3cc47a\">vert</b> = où il peut aller, <b style=\"color:#e04a5a\">rouge</b> = qui il peut prendre.": "Tap any unit, even in a reserve: its card says exactly what it does. On these diagrams, <b style=\"color:#3cc47a\">green</b> = where it can go, <b style=\"color:#e04a5a\">red</b> = who it can capture.",
    "Les dieux ne bougent jamais. Une fois posés, active-les pour lancer leur sort, qui coûte du mana 💎 (tu en as 100 au départ, et il revient très peu : seules les sources de mana de la carte en redonnent).": "Gods never move. Once placed, activate them to cast their spell, which costs mana 💎 (you start with 100, and it barely comes back: only the mana springs on the map give some).",
    "Un dieu posé sur la carte peut être tué. Dans ta réserve, il est à l’abri… mais il ne sert à rien.": "A god placed on the map can be killed. In your reserve, it’s safe… but useless.",
    "Chaque garde a sa façon de bouger. La plupart tuent un ennemi en arrivant sur sa case ; d’autres tirent de loin sans bouger. Si tu perds 4 gardes, tu as perdu !": "Each guard has its own way of moving. Most kill an enemy by moving onto its square; others shoot from afar without moving. If you lose 4 guards, you lose!",
    "Les soldats sont faibles mais nombreux : ils avancent seulement vers l’adversaire, comme des pions aux échecs.": "Soldiers are weak but many: they only move towards the opponent, like pawns in chess.",
    "Astuce : touche un perso pour lire ce qu’il fait. Le bouton ↶ annule ton dernier coup, et le Codex explique tout.": "Tip: tap a unit to read what it does. The ↶ button undoes your last move, and the Codex explains everything.",
    "<b>Active ton garde</b> : touche-le. Sa fiche à droite dit comment il bouge, et les cases qui brillent montrent où il peut aller : touche-en une.": "<b>Activate your guard</b>: tap it. Its card on the right says how it moves, and the glowing squares show where it can go: tap one.",
    "Les dieux ne bougent pas mais lancent des <b>sorts</b> qui coûtent du mana (💎, le nombre bleu). Lis sa fiche, puis <b>active ton dieu</b> pour essayer.": "Gods don’t move but cast <b>spells</b> that cost mana (💎, the blue number). Read its card, then <b>activate your god</b> to try.",
    "Bravo, tu connais l’essentiel ! Maintenant <b>bats le bot facile</b> : tue ses dieux posés ou 4 de ses gardes. Le Codex (📖 en haut) explique chaque perso.": "Well done, you know the basics! Now <b>beat the easy bot</b>: kill its placed gods or 4 of its guards. The Codex (📖 at the top) explains every unit.",
  });
  Object.assign(D.ui, {
    "Tu commences avec 40 mana de moins": "You start with 40 less mana",
    "L’adversaire commence avec 40 mana de plus": "The opponent starts with 40 more mana",
    "Le bot commence avec {n} mana de moins": "The bot starts with {n} less mana",
    "Le bot ne peut pas activer de perso pendant ses 2 premiers tours": "The bot can’t activate units during its first 2 turns",
    "Le bot ne peut pas placer de perso pendant ses 2 premiers tours": "The bot can’t place units during its first 2 turns",
    "Le bot commence avec un garde déjà perdu": "The bot starts with one guard already lost",
    "Avantage : les désavantages du bot. Un de moins à chaque victoire (deux en difficile), un de plus à chaque défaite.": "Advantage: the bot’s handicaps. One less after each win (two on hard), one more after each loss.",
    "Avantage {n}/{m}": "Advantage {n}/{m}",
    "Tu commences avec un avantage de {n}/{m}": "You start with an advantage of {n}/{m}",
    "Le bot joue toujours au mieux, mais il a des désavantages qui suivent ton niveau : un de moins à chaque victoire (deux en difficile), un de plus à chaque défaite. Quand tu as tout débloqué, tu montes au Cercle suivant : tout recommence, avec moins d’avantage puis des fardeaux.": "The bot always plays its best, but it has handicaps that follow your level: one less after each win (two on hard), one more after each loss. When you’ve unlocked everything, you move up to the next Circle: everything starts over, with less advantage and then burdens.",
    "Désavantages du bot": "Bot’s handicaps",
    "Aucun : le bot joue à pleine force.": "None: the bot plays at full strength.",
    "Reprendre l’affrontement": "Resume the battle",
    "🎚️ Tu progresses : le bot a moins de désavantages ({n}/{m}).": "🎚️ You’re improving: the bot has fewer handicaps ({n}/{m}).",
    "🎚️ Le bot reçoit un désavantage de plus ({n}/{m}).": "🎚️ The bot gets one more handicap ({n}/{m}).",
    "Revoir son coup": "See its move again",
    "vert : où il peut aller · rouge : qui il peut tuer": "green: where it can go · red: who it can kill",
    "Dans tes parties, tu affrontes toujours le bot stratège. Pour que ce soit jouable, il a des désavantages (ton avantage, de 0 à 6) : un de moins à chaque victoire (deux en difficile), un de plus à chaque défaite. Les autres bots servent aux duels et aux défis.": "In your games, you always face the strategist bot. To keep it playable, it has handicaps (your advantage, from 0 to 6): one less after each win (two on hard), one more after each loss. The other bots are for duels and challenges.",
    "Mode test": "Test mode",
    "Ajoute un bouton « Gagner (test) » en haut de l’écran de jeu, pour avancer plus vite. Pas dans les défis ni les duels.": "Adds a “Win (test)” button at the top of the game screen, to progress faster. Not in challenges or duels.",
    "Gagner (test)": "Win (test)",
    "Victoire de test.": "Test win.",
  });
  Object.assign(D.ui, {
    "L’adversaire commence avec 100 mana de plus": "The opponent starts with 100 more mana",
    "Tu ne peux pas activer de perso pendant tes 3 premiers tours": "You can’t activate units during your first 3 turns",
  });
  Object.assign(D.ui, {
    "Le bot commence avec {n} garde(s) déjà perdu(s)": "The bot starts with {n} guard(s) already lost",
  });
  Object.assign(D.ui, {
    "Ton équipe pour ce combat": "Your team for this battle",
    "Personne ne recrute : le boss joue avec son armée, toi avec l’équipe que tu choisis ici. Les soldats sont offerts.": "Nobody recruits: the boss plays with its army, you with the team you pick here. The soldiers are free.",
    "Le boss a {n} point(s) de vie de moins": "The boss has {n} fewer life point(s)",
    "☀️ Lumière": "☀️ Light",
    "👹 Boss": "👹 Bosses",
    "Tous les 10 affrontements, un boss t’attend avec son armée. Personne ne recrute : tu choisis ton équipe avant le combat. Chaque coup lui retire un point de vie ; tue-le pour gagner.": "Every 10 battles, a boss awaits with its army. Nobody recruits: you pick your team before the battle. Each hit removes one life point; kill it to win.",
    "Gagne {n} affrontement(s).": "Win {n} battle(s).",
    "Courage": "Courage",
    "Gagne {n} affrontement(s) difficile(s).": "Win {n} hard battle(s).",
    "Bats {n} boss.": "Beat {n} boss(es).",
    "Ascension des Cercles": "Climbing the Circles",
    "Atteins le Cercle {n}.": "Reach Circle {n}.",
    "Défis du jour": "Daily challenges",
    "Joue le défi du jour {n} jour(s) différent(s).": "Play the daily challenge on {n} different day(s).",
    "Gagne {n} points pour tes persos.": "Earn {n} points for your units.",
    "Passion": "Passion",
    "Joue {n} heure(s).": "Play for {n} hour(s).",
    "À armes égales": "On equal terms",
    "Gagne contre le bot sans aucun désavantage (avantage 0).": "Win against the bot with no handicap at all (advantage 0).",
    "Tous les niveaux obtenus !": "All levels earned!",
    "Succès à niveaux": "Tiered achievements",
  });
  Object.assign(D.ui, {
    "L’invasion te demande 5 persos au lieu de 4": "Your invasion needs 5 units instead of 4",
    "Pouvoirs à part et cachée dans le noir : un garde ou un soldat ennemi ne peut pas la prendre à plus de 4 cases.": "Unique powers and hidden in the dark: an enemy guard or soldier cannot take it from more than 4 squares away.",
    "L’armée de base, sans pouvoir caché.": "The base army, with no hidden power.",
    "Invasion : avoir 4 persos dans la zone de placement adverse = victoire.": "Invasion: having 4 units in the enemy placement zone = victory.",
    "Face à la Lumière, l’armée des Ombres ne perd qu’après 5 gardes tués (au lieu de 4).": "Against the Light, the Shadow army only loses after 5 guards killed (instead of 4).",
    "un niveau de plus (niveau 0 à 4).": "one more level (level 0 to 4).",
    "+25 % de chance d’un événement.": "+25% chance of an event.",
    "Les points demandés pour la carte et les événements s’ajustent : les deux groupes arrivent au bout en même temps.": "The points needed for the map and events adjust so both groups finish at the same time.",
    "Au début : <b>3 dieux et 4 sortes de gardes tirés au hasard</b> dans la réserve (d’autres à chaque nouveau Cercle), le plateau classique, aucun événement. Tes victoires débloquent le reste (voir Progression).": "At the start: <b>3 gods and 4 kinds of guards drawn at random</b> in the reserve (new ones at each new Circle), the classic board, no events. Your wins unlock the rest (see Progression).",
    "<b>But</b> : tuer <b>tous les dieux</b> adverses, tuer <b>4 gardes</b> adverses, ou avoir <b>4 persos</b> dans la zone de placement adverse (l’invasion). Contre un boss, il faut le tuer ; l’Objectif mystère remplace le but.": "<b>Goal</b>: kill <b>all</b> enemy <b>gods</b>, kill <b>4</b> enemy <b>guards</b>, or have <b>4 units</b> in the enemy placement zone (invasion). Against a boss, you must kill it; the Mystery goal replaces the goal.",
    "Une 2e armée, à choisir à la place de la Lumière. Dans une partie des Ombres, l’adversaire joue aussi les Ombres. Tous ses persos ont des pouvoirs à eux. Ils se cachent dans le noir : un garde ou un soldat ennemi ne peut pas les prendre à plus de 4 cases.": "A 2nd army, to pick instead of the Light. In a Shadow run, the opponent plays the Shadows too. All its units have powers of their own. They hide in the dark: an enemy guard or soldier cannot take them from more than 4 squares away.",
    "Partie de test": "Test game",
    "Partie de test : tu joues les deux camps sur cet écran, pour essayer des persos et des coups.": "Test game: you play both sides on this screen, to try out units and moves.",
    "Commencer la partie de test": "Start the test game",
    "Gagne par invasion : 4 persos dans la zone de placement adverse.": "Win by invasion: 4 units in the enemy placement zone.",
    "Invasion : 4 persos dans la zone adverse.": "Invasion: 4 units in the enemy zone.",
    "Invasion : 5 persos dans la zone adverse.": "Invasion: 5 units in the enemy zone.",
  });
  Object.assign(D.ui, {
    "Niveau {n} à chaque fois : {d}": "Level {n} every time: {d}",
    "Une fois sur deux, niveau {n} : {d}": "One time in two, level {n}: {d}",
    "+10 % de chance d’un événement à chaque affrontement.": "+10% chance of an event in each battle.",
    "Le bot joue toujours au mieux, mais il est affaibli pour que ce soit jouable (moins de mana, gardes déjà perdus…). 0 = pleine force. Une faiblesse de moins à chaque victoire (deux en difficile), une de plus à chaque défaite.": "The bot always plays its best, but it is weakened so the game stays playable (less mana, guards already lost…). 0 = full strength. One weakness fewer after each win (two on hard), one more after each loss.",
    "Bot affaibli {n}/{m}": "Bot weakened {n}/{m}",
    "Le bot commence affaibli {n}/{m}": "The bot starts weakened {n}/{m}",
    "bot affaibli {n}/{m}": "bot weakened {n}/{m}",
    "Le bot joue toujours au mieux, mais il est affaibli selon ton niveau : une faiblesse de moins à chaque victoire (deux en difficile), une de plus à chaque défaite. Quand tu as tout débloqué, tu montes au Cercle suivant : tout recommence, avec un bot moins affaibli puis des fardeaux.": "The bot always plays its best, but it is weakened according to your level: one weakness fewer after each win (two on hard), one more after each loss. Once you have unlocked everything, you move up to the next Circle: everything starts over, with a less weakened bot and then burdens.",
    "🗺️ Cartes un peu plus sauvages : une fois sur deux, niveau {n} — {d}": "🗺️ Slightly wilder maps: one time in two, level {n} — {d}",
    "Classement mondial": "World ranking",
    "Personne n’a encore de score aujourd’hui.": "Nobody has a score yet today.",
    "Classement mondial du jour": "Today’s world ranking",
    "Ton équipe": "Your team",
    "Énigme {i}": "Puzzle {i}",
    "Tu progresses : le bot est moins affaibli ({n}/{m}).": "You’re improving: the bot is less weakened ({n}/{m}).",
    "Le bot est un peu plus affaibli ({n}/{m}).": "The bot is a little more weakened ({n}/{m}).",
    "Énigme résolue !": "Puzzle solved!",
    "La suivante est ouverte.": "The next one is open.",
    "Raté : tu peux la retenter autant de fois que tu veux.": "Missed: you can try it again as many times as you like.",
    "Le jeu": "The game",
    "Dans tes parties, tu affrontes toujours le bot stratège. Pour que ce soit jouable, il est affaibli (de 0 = pleine force à 6) : moins de mana, des gardes déjà perdus, des tours sans pouvoir agir. Une faiblesse de moins à chaque victoire (deux en difficile), une de plus à chaque défaite. Les autres bots servent aux duels et aux défis.": "In your runs, you always face the strategist bot. To keep it playable, it is weakened (from 0 = full strength to 6): less mana, guards already lost, turns where it cannot act. One weakness fewer after each win (two on hard), one more after each loss. The other bots are for duels and challenges.",
    "un demi-niveau de plus (niveau 0 à 4) : d’abord une carte sur deux, puis toutes.": "half a level more (level 0 to 4): first one map in two, then all of them.",
    "+10 % de chance d’un événement.": "+10% chance of an event.",
    "Les dieux dorment encore : seuls les gardes et les soldats se battent.": "The gods are still asleep: only guards and soldiers fight.",
    "Roi de la colline : tiens le centre de la carte pour marquer des points.": "King of the hill: hold the center of the map to score points.",
    "Personne ne recrute : tu affrontes l’Hydre et son armée avec une équipe imposée.": "Nobody recruits: you face the Hydra and its army with a set team.",
    "Seules les créatures des profondeurs sont dans la réserve, et la marée de mana monte.": "Only creatures of the deep are in the reserve, and the mana tide is rising.",
    "Tes alliés des profondeurs, sans recruter, contre le Seigneur des marées et son armée.": "Your allies of the deep, without recruiting, against the Lord of the Tides and his army.",
    "Tes dieux ont fui : six gardes et trois soldats contre le Léviathan.": "Your gods have fled: six guards and three soldiers against the Leviathan.",
    "Rien que des dieux (et les soldats), 200 mana chacun : un duel de sorts.": "Nothing but gods (and soldiers), 200 mana each: a duel of spells.",
    "Tous les persos, le bot stratège, et un dieu qui se relève une fois abattu.": "Every unit, the strategist bot, and a god who rises again once struck down.",
    "Les dieux de Panthéa dorment encore dans la clairière. Un rival en profite : défends-toi avec tes seuls gardes.": "The gods of Panthéa are still asleep in the clearing. A rival takes advantage: defend yourself with your guards alone.",
    "Dans les abysses, le Léviathan chasse sans bruit. Tes dieux ont fui : il ne te reste que tes gardes. Quand une case devient rouge, fuis !": "In the abyss, the Leviathan hunts silently. Your gods have fled: only your guards remain. When a square turns red, run!",
    "Les dieux se réunissent pour choisir qui régnera sur Panthéa. Pas de gardes ici : seuls les sorts décident.": "The gods gather to choose who will rule Panthéa. No guards here: only spells decide.",
    "Énigmes": "Puzzles",
    "Chaque énigme est une position d’un vrai affrontement. Gagne en 1 ou 2 coups au plus, quoi que réponde le bot stratège. Elles s’ouvrent l’une après l’autre.": "Each puzzle is a position from a real battle. Win in 1 or 2 moves at most, whatever the strategist bot replies. They unlock one after another.",
    "{n} énigme(s) résolue(s) sur {t}": "{n} puzzle(s) solved out of {t}",
    "en 1 coup": "in 1 move",
    "en {n} coups": "in {n} moves",
    "Énigme {i} : gagne en 1 coup.": "Puzzle {i}: win in 1 move.",
    "Énigme {i} : gagne en {n} coups au plus, quoi que réponde le bot.": "Puzzle {i}: win in {n} moves at most, whatever the bot replies.",
    "Gagne en 1 coup.": "Win in 1 move.",
    "Gagne en {n} coups au plus, quoi que réponde le bot.": "Win in {n} moves at most, whatever the bot replies.",
    "Trois extensions gratuites. Tu peux les désactiver pour retrouver le jeu de base.": "Three free expansions. You can turn them off to get back the base game.",
    "L’Ascension : l’histoire en 8 chapitres, chacun avec son combat à part (sans dieux, équipe imposée, que des dieux…), jusqu’au Dieu déchu, un boss en 2 phases": "The Ascension: the story in 8 chapters, each with its own kind of battle (no gods, a set team, gods only…), up to the Fallen God, a 2-phase boss",
    "Les Énigmes": "Puzzles",
    "{n} positions tirées de vrais affrontements : gagne en 1 ou 2 coups, quoi que réponde le bot stratège": "{n} positions from real battles: win in 1 or 2 moves, whatever the strategist bot replies",
    "Chaque énigme est vérifiée : il existe toujours une solution, et une seule ou presque": "Every puzzle is checked: there is always a solution, and only one or nearly so",
    "De plus en plus dures : elles s’ouvrent l’une après l’autre": "Harder and harder: they unlock one after another",
    "Gagne contre le bot à pleine force (bot affaibli 0/6).": "Win against the bot at full strength (bot weakened 0/6).",
    "Grand stratège": "Grand strategist",
    "Résous toutes les énigmes.": "Solve every puzzle.",
    "📖 L’Ascension": "📖 The Ascension",
    "🧩 Énigmes": "🧩 Puzzles",
    "Énigme ratée : tu n’as pas gagné à temps.": "Puzzle failed: you didn’t win in time.",
  });
  Object.assign(D.ui, {
    "Dieu maître : son sort coûte 15 mana de moins.": "Master god: its spell costs 15 less mana.",
    "Garde maître : sa mort ne compte pas parmi tes gardes perdus.": "Master guard: its death does not count among your lost guards.",
    "Un de tes persos devient maître : dieu = sort 15 mana moins cher ; garde = sa mort ne compte pas pour la défaite.": "One of your units becomes a master: god = spell 15 mana cheaper; guard = its death doesn’t count toward defeat.",
    "Maîtrise débloquée : après tes victoires, tes persos peuvent devenir maîtres.": "Mastery unlocked: after your wins, your units can become masters.",
    "Persos maîtres": "Master units",
    "Maîtrise !": "Mastery!",
    "Choisis le perso qui devient maître, pour toute la partie (pas dans les défis).": "Choose the unit that becomes a master, for the whole run (not in challenges).",
    "à partir du Cercle {c}, {a} points : un perso de ta réserve devient maître (dieu = sort 15 mana moins cher ; garde = sa mort ne compte pas pour la défaite). Pour toute la partie, mais pas dans les défis.": "from Circle {c}, {a} points: a unit from your reserve becomes a master (god = spell 15 mana cheaper; guard = its death doesn’t count toward defeat). For the whole run, but not in challenges.",
    "Au début : <b>des dieux et des gardes tirés au hasard</b> dans la réserve (d’autres à chaque nouveau Cercle) : 3 dieux et 4 gardes aux Cercles 0 à 2, 4 et 6 aux Cercles 3 à 5, 5 et 8 à partir du Cercle 6. Le plateau est classique, sans événement. Tes victoires débloquent le reste (voir Progression).": "At the start: <b>gods and guards drawn at random</b> in the reserve (new ones at each new Circle): 3 gods and 4 guards in Circles 0 to 2, 4 and 6 in Circles 3 to 5, 5 and 8 from Circle 6. The board is classic, with no events. Your wins unlock the rest (see Progression).",
    "Six dieux et les soldats, 200 mana chacun : un duel de sorts.": "Six gods and the soldiers, 200 mana each: a duel of spells.",
    "Les persos déjà croisés dans l’histoire, le bot stratège, et un dieu qui se relève une fois abattu.": "The units already met in the story, the strategist bot, and a god who rises again once struck down.",
    "Prochain niveau : {x}": "Next level: {x}",
    "Tes statistiques": "Your statistics",
  });
  Object.assign(D.ui, {
    "Contre la montre": "Against the clock",
    "Blessé": "Wounded",
    "Gardes d’élite": "Elite guards",
    "Armée en avance": "Army ahead",
    "Disette": "Scarcity",
    "Gagne en {n} de tes tours, sinon c’est perdu": "Win within {n} of your turns, or you lose",
    "Jusqu’à 3 sortes de gardes adverses sont maîtres : leur mort ne compte pas pour la défaite": "Up to 3 kinds of enemy guards are masters: their deaths don’t count toward defeat",
    "L’adversaire a déjà recruté 2 gardes et un dieu, et posé un soldat": "The opponent has already recruited 2 guards and a god, and placed a soldier",
    "La réserve commune n’a qu’un garde de chaque sorte, et l’adversaire en a déjà recruté un": "The shared reserve has only one guard of each kind, and the opponent has already recruited one",
    "L’adversaire a déjà recruté un garde": "The opponent has already recruited a guard",
    "Une sorte de garde adverse est maître : sa mort ne compte pas pour la défaite": "One kind of enemy guard is a master: its death doesn’t count toward defeat",
    "Extrême : un deuxième soldat adverse posé, une deuxième sorte de garde adverse maître, et les boss ont 3 points de vie en plus": "Extreme: a second enemy soldier placed, a second kind of enemy guard as master, and bosses have 3 extra health points",
    "une nouvelle réserve tirée au hasard (les fardeaux sont déjà au maximum)": "a new reserve drawn at random (the burdens are already at their maximum)",
    "Quand tout est débloqué (100 %), tu peux monter au Cercle suivant.": "When everything is unlocked (100%), you can climb to the next Circle.",
    "{c} à {p} %": "{c} at {p}%",
    "Le bot joue toujours au mieux, à pleine force. Quand tu as tout débloqué (100 %), tu montes au Cercle suivant : tout recommence, avec un fardeau de plus à chaque Cercle, jusqu’au Cercle 10.": "The bot always plays its best, at full strength. When you’ve unlocked everything (100%), you climb to the next Circle: everything starts over, with one more burden each Circle, up to Circle 10.",
    "Bien plus dur : une victoire = 2 points de progression, une défaite ne rapporte rien.": "Much harder: a win = 2 progress points, a loss gives nothing.",
    "{n} tours restants": "{n} turns left",
    "Dans tes parties, tu affrontes toujours le bot stratège, à pleine force : il n’est jamais affaibli. Les autres bots servent aux duels et aux défis.": "In your runs, you always face the strategist bot at full strength: it is never weakened. The other bots are for duels and challenges.",
    "Avant chaque affrontement, tu choisis : <b>normal</b> ou <b>difficile</b> (une contrainte bien plus dure, tirée au hasard).": "Before each battle, you choose: <b>normal</b> or <b>hard</b> (one much tougher constraint, drawn at random).",
    "victoire normale +1, victoire difficile +2, défaite normale +½ sur tes derniers choix (une défaite en difficile ne rapporte rien). Quand il ne reste qu’une barre dans un groupe, elle avance toute seule.": "normal win +1, hard win +2, normal loss +½ on your last choices (a hard loss gives nothing). When only one bar is left in a group, it advances on its own.",
    "Contraintes des affrontements difficiles": "Hard battle constraints",
    "Une seule à la fois, tirée au hasard, jamais deux fois de suite la même.": "Only one at a time, drawn at random, never the same twice in a row.",
    "Ensuite, plus de nouveau fardeau : la difficulté reste au maximum, et chaque Cercle te donne une nouvelle réserve.": "After that, no new burden: the difficulty stays at its maximum, and each Circle gives you a new reserve.",
    "Victoires en affrontement normal": "Normal battle wins",
    "Victoires en affrontement difficile": "Hard battle wins",
    "Boss tués": "Bosses killed",
    "Plus haut Cercle": "Highest Circle",
    "Persos ennemis tués": "Enemy units killed",
    "Défis du jour joués": "Daily challenges played",
    "Points gagnés par tes persos": "Points earned by your units",
    "Heures de jeu": "Hours played",
    "Toutes les épreuves": "Every trial",
    "Gagne un affrontement difficile avec chacune des 5 contraintes.": "Win a hard battle with each of the 5 constraints.",
    "Au sommet": "At the summit",
    "Gagne un affrontement au Cercle 10 ou plus.": "Win a battle in Circle 10 or higher.",
    "Le temps est écoulé : tu n’as pas gagné à temps.": "Time’s up: you didn’t win in time.",
  });
  Object.assign(D.ui, {
    "1 fardeau": "1 burden",
  });
  Object.assign(D.ui, {
    "Tu gagnes en tuant {n} gardes adverses (au lieu de 4)": "You win by killing {n} enemy guards (instead of 4)",
    "Invasion : {n} de tes persos dans la zone adverse suffisent (au lieu de 4)": "Invasion: {n} of your units in the enemy zone are enough (instead of 4)",
    "un peu moins d’aide": "a little less help",
    "fin de l’aide : à armes égales": "no more help: on equal terms",
    "Une armée aux pouvoirs que la Lumière n’a pas.": "An army with powers the Light doesn’t have.",
    "Aide du Cercle": "Circle help",
    "Analyse de la partie : encore {n} coup(s)…": "Analysing the game: {n} move(s) left…",
    "Une 2e armée, à choisir à la place de la Lumière. Dans une partie des Ombres, l’adversaire joue aussi les Ombres. Tous ses persos ont des pouvoirs à eux.": "A 2nd army, to pick instead of the Light. In a Shadows run, the opponent plays the Shadows too. All its units have powers of their own.",
    "Le Clan des Ombres : une 2e armée complète (10 dieux, 15 gardes, ses soldats) aux pouvoirs que la Lumière n’a pas": "The Shadow Clan: a complete 2nd army (10 gods, 15 guards, its soldiers) with powers the Light doesn’t have",
    "Invasion : 3 persos dans la zone adverse.": "Invasion: 3 units in the enemy zone.",
    "3 gardes tués.": "3 guards killed.",
  });
  Object.assign(D.ui, {
    "Coup d’avance": "Head start",
    "Tes gardes d’élite": "Your elite guards",
    "Élan": "Momentum",
    "Renforts": "Reinforcements",
    "L’adversaire a déjà perdu un garde": "The opponent has already lost a guard",
    "Jusqu’à 3 sortes de tes gardes sont maîtres : leur mort ne compte pas pour la défaite": "Up to 3 kinds of your guards are masters: their deaths don’t count toward defeat",
    "Tu as déjà recruté 2 gardes et un dieu, et posé un soldat": "You have already recruited 2 guards and a god, and placed a soldier",
    "Tu as déjà posé 2 gardes et 2 soldats": "You have already placed 2 guards and 2 soldiers",
    "Affrontement facile": "Easy battle",
    "Un bonus pour toi. Une victoire = 1 point, mais une défaite ne rapporte rien.": "A bonus for you. A win = 1 point, but a loss gives nothing.",
    "Avant chaque affrontement, tu choisis : <b>normal</b> ou <b>facile</b> (un bonus pour toi, tiré au hasard).": "Before each battle, you choose: <b>normal</b> or <b>easy</b> (a random bonus for you).",
    "victoire +1, défaite normale +½ sur tes derniers choix (une défaite en facile ne rapporte rien). Quand il ne reste qu’une barre dans un groupe, elle avance toute seule.": "win +1, normal loss +½ on your last choices (an easy loss gives nothing). When only one bar is left in a group, it advances on its own.",
    "Bonus des affrontements faciles": "Easy battle bonuses",
    "Un seul à la fois, tiré au hasard, jamais deux fois de suite le même.": "Only one at a time, drawn at random, never the same twice in a row.",
    "Victoires en affrontement facile": "Easy battle wins",
    "Tous les bonus": "Every bonus",
    "Gagne un affrontement facile avec chacun des bonus.": "Win an easy battle with each bonus.",
  });
  Object.assign(D.ui, {
    "Faveur divine": "Divine favor",
    "Garnison": "Garrison",
    "Avant-garde": "Vanguard",
    "Pillage": "Plunder",
    "Ténacité": "Tenacity",
    "Dieux sages": "Wise gods",
    "Tu as déjà recruté un dieu, et tu as {n} mana de plus": "You have already recruited a god, and you have {n} more mana",
    "Tu as déjà recruté {n} gardes": "You have already recruited {n} guards",
    "{n} de tes soldats sont déjà posés juste devant ta zone": "{n} of your soldiers are already placed just in front of your zone",
    "Tu prends {n} mana à l’adversaire": "You take {n} mana from the opponent",
    "L’adversaire commence avec {n} mana de moins": "The opponent starts with {n} less mana",
    "Il faut tuer {n} gardes de plus que d’habitude pour te battre": "Your opponent must kill {n} more of your guards than usual to beat you",
    "Tous tes dieux sont maîtres : leur sort coûte 15 mana de moins": "All your gods are masters: their spell costs 15 less mana",
    "tu as {n} mana de plus": "you have {n} more mana",
    "Une victoire = 2 points de progression, que tu places où tu veux.": "A win = 2 progress points, to place wherever you like.",
    "📈 Ta partie": "📈 Your run",
    "Les affrontements": "Battles",
    "victoire = 2 points de progression ; défaite = ½ point.": "win = 2 progress points; loss = ½ point.",
    "un bonus pour toi, tiré au hasard ; victoire = 1 point ; défaite = rien.": "a random bonus for you; win = 1 point; loss = nothing.",
    "tous les 10 affrontements (tous les 7 à partir du Cercle 9). Tu choisis ton équipe, et il faut le tuer. Récompense : un perso à découvrir.": "every 10 battles (every 7 from Circle 9). You pick your team, and you must kill it. Reward: a character to discover.",
    "Après une victoire, tu places tes points : un garde ou un dieu, puis la carte ou les événements.": "After a win, you place your points: a guard or a god, then the map or the events.",
    "{a} points": "{a} points",
    "dès le Cercle {c}": "from Circle {c}",
    "un perso devient maître : dieu = sort 15 mana moins cher ; garde = sa mort ne compte pas.": "a character becomes a master: god = spell costs 15 less mana; guard = its death doesn’t count.",
    "Le même défi pour tout le monde, chaque jour. Tes points de défi débloquent des talents pour toujours :": "The same challenge for everyone, every day. Your challenge points unlock talents forever:",
    "Quand tout est débloqué (100 %), tu montes au Cercle suivant : ta réserve repart du début, et l’adversaire a un avantage de plus, jusqu’au Cercle 10.": "When everything is unlocked (100 %), you go up to the next Circle: your reserve starts over, and the opponent gets one more advantage, up to Circle 10.",
    "Pour gagner": "To win",
    "Fais une de ces 3 choses :": "Do one of these 3 things:",
    "tuer <b>tous les dieux</b> adverses ;": "kill <b>all the enemy gods</b>;",
    "tuer <b>4 gardes</b> adverses ;": "kill <b>4 enemy guards</b>;",
    "<b>l’invasion</b> : avoir 4 de tes persos dans la zone adverse.": "<b>invasion</b>: have 4 of your characters in the enemy zone.",
    "Contre un boss : il faut le tuer. Aux Cercles 0 à 3, il t’en faut moins (voir Ta partie).": "Against a boss: you must kill it. In Circles 0 to 3, you need fewer (see Your run).",
    "Ton tour": "Your turn",
    "<b>Une seule action</b> par tour :": "<b>One single action</b> per turn:",
    "<b>recruter</b> un perso de la réserve commune (bouton ➕ ou touche R) ;": "<b>recruit</b> a character from the common pool (➕ button or R key);",
    "<b>poser</b> un perso recruté sur une case de ta zone ;": "<b>place</b> a recruited character on a square of your zone;",
    "<b>faire agir</b> un de tes persos : touche-le, puis une case allumée (vert = aller, rouge = attaquer).": "<b>act</b> with one of your characters: touch it, then a lit square (green = move, red = attack).",
    "Chacun commence avec 100 mana : les dieux en dépensent pour lancer leur sort. ↶ annule ton dernier coup.": "Each starts with 100 mana: gods spend it to cast their spell. ↶ undoes your last move.",
    "Les persos": "The characters",
    "ne bougent pas, mais lancent des sorts.": "don’t move, but cast spells.",
    "vont dans tous les sens.": "move in every direction.",
    "avancent vers l’adversaire.": "advance toward the opponent.",
    "On prend un ennemi en arrivant sur sa case. Touche un perso pour voir ce qu’il fait.": "You capture an enemy by moving onto its square. Touch a character to see what it does.",
    "Le bot": "The bot",
    "Dans tes parties, il joue toujours au mieux, sans aucun avantage caché. Son nom est son caractère : il change sa façon de jouer, pas sa force.": "In your runs, it always plays its best, with no hidden advantage. Its name is its character: it changes how it plays, not its strength.",
    "Précisions : celui qui commence est tiré au sort, l’autre recrute un perso de plus à son premier tour. Les trous de la carte sont infranchissables ; un perso poussé dedans meurt. Partie trop longue (200 coups, ou 150 sans aucune mort) : le plus de persos vivants gagne, puis le plus de mana, sinon le bot.": "Details: who starts is drawn at random; the other recruits one extra character on their first turn. Holes in the map can’t be crossed; a character pushed into one dies. Game too long (200 moves, or 150 without any death): most living characters wins, then most mana, otherwise the bot.",
    "Taille de l’interface": "Interface size",
    "Tout grandit déjà avec l’écran ; tu peux grossir encore.": "Everything already grows with the screen; you can make it bigger still.",
    "Normale": "Normal",
    "Grande": "Large",
    "Très grande": "Very large",
  });
  Object.assign(D.ui, {
    "Les Cercles suivants restent à découvrir.": "The next Circles are yet to be discovered.",
  });
  Object.assign(D.ui, {
    "Voir les {n} fardeaux": "See the {n} burdens",
    "Plus de retour en arrière dans ce combat : {n} au maximum.": "No more undos in this battle: {n} at most.",
    "{n} autres règles": "{n} more rules",
    "Touche pour fermer": "Tap to close",
  });
  Object.assign(D.ui, {
    "La Ruche": "The Hive",
    "cases hexagonales, 6 voisines chacune. « Tout droit » = vers le haut ou le bas ; les diagonales = les 4 voisines en biais ; à gauche ou à droite, on saute une colonne. Les cases allumées montrent toujours où aller.": "hexagonal cells, 6 neighbours each. “Straight” = up or down; the diagonals = the 4 slanted neighbours; to the left or right, you skip a column. The lit cells always show where to go.",
    "Le plateau est fait d’hexagones : chaque case a 6 voisines. Les persos bougent autrement : regarde bien les cases allumées.": "The board is made of hexagons: each cell has 6 neighbours. Characters move differently: watch the lit cells.",
  });
  Object.assign(D.ui, {
    "Les Triangles": "The Triangles",
    "cases triangulaires, pointe en haut et pointe en bas. Un perso va tout droit, de côté, ou passe par les pointes (les 4 coins). Les cases allumées montrent toujours où aller.": "triangular cells, pointing up and pointing down. A character goes straight, sideways, or through the tips (the 4 corners). The lit cells always show where to go.",
    "Chaque énigme est une position d’un vrai affrontement. Gagne en 3 à 6 coups, quoi que réponde le bot stratège : à chaque tour, une seule action mène à la victoire. Les 6 premières servent d’échauffement. Elles s’ouvrent l’une après l’autre.": "Each puzzle is a position from a real battle. Win in 3 to 6 moves, whatever the strategist bot replies: each turn, only one action leads to victory. The first 6 are a warm-up. They unlock one after another.",
    "{n} positions tirées de vrais affrontements : gagne en 3 à 6 coups, quoi que réponde le bot stratège": "{n} positions taken from real battles: win in 3 to 6 moves, whatever the strategist bot replies",
    "Chaque énigme est vérifiée : à chaque tour, une seule action mène à la victoire": "Every puzzle is checked: each turn, only one action leads to victory",
    "Règles": "Rules",
  });
  Object.assign(D.ui, {
    "Le tien a le bord de ta couleur.": "Yours has a rim in your colour.",
  });
  Object.assign(D.ui, {
    "nouvelle case spéciale : {x}": "new special square: {x}",
    "2 cases spéciales des hauts Cercles par combat": "2 high-Circle special squares per battle",
  });
  Object.assign(D.ui, {
    "Il faut tuer {n} de tes gardes pour te battre (au lieu de 4)": "{n} of your guards must be killed to beat you (instead of 4)",
    "Le bot joue toujours au mieux. Quand tu as tout débloqué (100 %), tu montes au Cercle suivant : tout recommence, avec un peu moins d’aide, jusqu’au Cercle 10. Le bot n’a jamais aucun avantage : c’est toi qui en as.": "The bot always plays its best. When you have unlocked everything (100%), you go up to the next Circle: everything starts again, with a little less help, up to Circle 10. The bot never has any advantage: you are the one who has them.",
    "Quand tout est débloqué (100 %), tu montes au Cercle suivant : ta réserve repart du début, et tu as un peu moins d’aide, jusqu’au Cercle 10. Le bot n’a jamais aucun avantage.": "When everything is unlocked (100%), you go up to the next Circle: your reserve starts over, and you get a little less help, up to Circle 10. The bot never has any advantage.",
    "Précisions : celui qui commence est tiré au sort, l’autre recrute un perso de plus à son premier tour. Les trous de la carte sont infranchissables ; un perso poussé dedans meurt. Partie trop longue (200 coups, ou 150 sans aucune mort) : le plus de persos vivants gagne, puis le plus de mana, sinon toi.": "Details: who starts is drawn at random; the other recruits one extra character on their first turn. Holes in the map cannot be crossed; a character pushed into one dies. Game too long (200 moves, or 150 without any death): the side with the most living characters wins, then the most mana, otherwise you.",
    "Partie trop longue, égalité parfaite : tu gagnes.": "Game too long, perfect tie: you win.",
    "7 gardes tués.": "7 guards killed.",
  });
  Object.assign(D.ui, {
    "Après une victoire, un boss est proposé une fois sur 4 au lieu d’une fois sur 6": "After a win, a boss is offered 1 time in 4 instead of 1 in 6",
    "Proposé seulement pour ce combat.": "Offered for this battle only.",
    "Après une victoire, un boss peut t’être proposé (une fois sur 6), à la place d’un affrontement normal. Il t’attend avec son armée. Personne ne recrute : tu choisis ton équipe avant le combat. Chaque coup lui retire un point de vie ; tue-le pour gagner.": "After a win, a boss may be offered to you (1 time in 6) instead of a normal battle. It awaits with its army. Nobody recruits: you pick your team before the battle. Each hit removes one life point; kill it to win.",
    "après une victoire, une fois sur 6 (une fois sur 4 à partir du Cercle 9). Tu choisis ton équipe, et il faut le tuer. Récompense : un perso à découvrir.": "after a win, 1 time in 6 (1 in 4 from Circle 9). You pick your team, and you must kill it. Reward: a character to discover.",
    "Avant chaque affrontement, choisis <b>normal</b> ou <b>facile</b>. Après chaque victoire, tu choisis ce qui avance : un nouveau garde ou un nouveau dieu, puis une carte plus sauvage ou plus d’événements. Et parfois, un boss t’est proposé !": "Before each battle, choose <b>normal</b> or <b>easy</b>. After each win, you choose what advances: a new guard or a new god, then a wilder map or more events. And sometimes, a boss is offered to you!",
  });
  Object.assign(D.ui, {
    "Trésor": "Treasure",
    "Tu as déjà recruté un garde": "You have already recruited a guard",
    "Tu as {n} mana de plus": "You have {n} more mana",
    "Il faut tuer un garde de plus que d’habitude pour te battre": "One more of your guards than usual must be killed to beat you",
    "Tu as déjà posé un garde et un soldat": "You have already placed a guard and a soldier",
  });
  Object.assign(D.ui, {
    "Ton score en ce moment, sur 1000.": "Your score right now, out of 1000.",
    "Ton score si tu gagnes maintenant, sur 1000.": "Your score if you win now, out of 1000.",
    "Chaque tour, chaque mana dépensée, chaque activation et chaque perso perdu te coûtent des points ; le critère du défi compte triple. Atteindre 1000 est impossible.": "Every turn, every mana spent, every activation and every piece lost costs you points; the challenge’s own criterion counts triple. Reaching 1000 is impossible.",
    "Ton meilleur score : {n} / 1000": "Your best score: {n} / 1000",
    "Score du robot : {n}": "Robot’s score: {n}",
    "Score du robot : calcul en cours…": "Robot’s score: computing…",
    "Retours en arrière illimités. Rien ne compte.": "Unlimited undos. Nothing counts.",
    "S’entraîner": "Practice",
    "Score : {n} / 1000": "Score: {n} / 1000",
  });
  Object.assign(D.ui, {
    "Tes points de défi dépendent surtout de cette valeur, mais aussi de tes tours, de ta mana dépensée, de tes activations et de tes persos perdus : le maximum est impossible à atteindre.": "Your challenge points depend mostly on this value, but also on your turns, mana spent, activations and pieces lost: the maximum is impossible to reach.",
    "Robot : {x}": "Robot: {x}",
    "battu": "beaten",
    "Robot : calcul en cours…": "Robot: computing…",
    "Revoir toute la partie coup par coup": "Review the whole game move by move",
    "Analyse…": "Analysing…",
  });
  Object.assign(D.ui, {
    "Énigme suivante": "Next puzzle",
    "Recommencer": "Restart",
  });
})();
// équilibrage du 2026-10-24
I18N.DICT.en.T.g3[1] = "Shoots diagonally: kills the first enemy on the diagonal without moving. Or takes 1 step in any direction.";
I18N.DICT.en.T.g4[1] = "Moves 1 square in any of 8 directions, pushing the whole line in front of it (a unit pushed off the map or into a hole dies), then may take a 2nd step to an empty square or onto an enemy soldier to capture it.";
I18N.DICT.en.T.g6[1] = "May first take 1 step, then strikes every square around it: all adjacent enemies die.";
I18N.DICT.en.T.c5[1] = "Lands on any square more than 6 squares away (rows + columns); it can capture a soldier there, or a guard more than 8 squares away, never a god.";
I18N.DICT.en.T.c6[1] = "1 step in any direction (captures the enemy). Or turns one of your adjacent soldiers into 60 mana (the soldier disappears) and you play again at once. Or it gives you 30 mana.";
I18N.DICT.en.T.lc[1] = "Strikes the 4 squares in front of it in a straight line (up, down, left or right) without moving. If there’s no enemy in that direction, it moves one step.";
I18N.DICT.en.T.n6[1] = "Moves up to 4 straight steps through empty squares, turning as it likes, and may end on an enemy to capture it.";
I18N.DICT.en.T.n8[1] = "1 step in 8 directions (captures the enemy). When she dies, 3 Shadows appear around her.";
I18N.DICT.en.T.cv[1] = "Jumps in an L like the chess knight, over anything. Or takes 1 step in any direction.";
I18N.DICT.en.T.n6[1] = "Moves up to 4 straight steps through empty squares, turning as it likes. It can capture an enemy at most 2 steps away.";
I18N.DICT.en.T.g4[1] = "Moves 1 square in any of 8 directions, pushing the whole line in front of it (a unit pushed off the map or into a hole dies), then may take a 2nd step straight ahead, to an empty square or onto an enemy (not a god) to capture it.";
I18N.DICT.en.T.c2[1] = "Moves diagonally as far as it likes (like the chess bishop). Or takes 1 straight step to an empty square.";
I18N.DICT.en.T.n6[1] = "Moves up to 3 straight steps through empty squares, turning as it likes. It can capture an enemy at most 2 steps away.";
I18N.DICT.en.T.c3[1] = "Teleports to a square next to a soldier (any soldier) or to one of your units.";
// boss rééquilibrés (2026-10-24)
I18N.DICT.en.T.bs[1] = "Boss, 4 life points. At the end of each of its side’s turns, it appears next to your most valuable unit. It is intangible (it can’t be hit) 1 turn out of 3; every 3 turns, it carries off one of your units next to it.";
I18N.DICT.en.T.bg[1] = "Boss, 2 life points. Every other turn, she freezes your most valuable unit on the map: you can’t activate it on your next turn.";
I18N.DICT.en.T.bv[1] = "Boss, 2 life points. Every other turn, it marks in red the square of your most valuable guard or soldier; on the next turn, lava erupts there: if it is still on it, it dies.";
I18N.DICT.en.T.bc[1] = "Boss, 3 life points, surrounded by 4 minions. At the end of each of its side’s turns, its minion closest to you charges one step towards your units (and captures if it reaches one).";
I18N.DICT.en.T.bq[1] = "Boss, 4 life points. At the end of each of its side’s turns, a bee comes out of the hive next to her (4 at most). Bees fly 2 squares over everything.";
I18N.DICT.en.T.sa[1] = "Boss of the Light, 5 life points. Every turn, its light blinds all your units in its row and column: you can’t activate them on your next turn.";
I18N.DICT.en.T.sp[1] = "Boss of the Light, 5 life points. While 2 of its units are next to it, they protect it: your hits do nothing. Kill its guards first! It advances toward you every other turn (sometimes leaving its guards behind) and strikes a unit next to it every 3 turns.";
I18N.DICT.en.T.bp[1] = "Boss, 2 life points, but it rises once from its ashes with 2 life points, burning your units next to it. Every other turn, its flames kill 2 of your units 2 squares away from it.";
I18N.DICT.en.T.bt[1] = "Boss, 5 life points. At the end of each of its side’s turns, it moves one square towards your nearest unit; every other turn, it crushes one of your units next to it.";
I18N.DICT.en.T.n6[1] = "Moves up to 3 straight steps through empty squares, turning as it likes. It only captures an enemy right next to it (straight).";
// descriptions plus claires (2026-10-30)
I18N.DICT.en.T.g4[1] = "Takes 1 step in any direction. If there are units in front of it, it pushes them all one square (a unit pushed off the map or into a hole dies). Then it can take a 2nd step straight ahead, to an empty square or onto an enemy (not a god) to kill it.";
I18N.DICT.en.T.g5[1] = "Takes up to 3 steps in a row. Each step is either straight (up, down, left, right) to an empty square, or diagonal onto an enemy to kill it.";
I18N.DICT.en.T.g6[1] = "May first take 1 step, then it spins around: all enemies on the 8 squares around it die.";
I18N.DICT.en.T.c3[1] = "Vanishes and reappears on a square next to a soldier (of any side) or to one of your units. If there is an enemy on that square, it kills it.";
I18N.DICT.en.T.c5[1] = "Jumps far: it lands on a square more than 6 squares away (rows plus columns). If an enemy soldier is on that square, it kills it; an enemy guard only if it is more than 8 squares away; never a god.";
I18N.DICT.en.T.c8[1] = "Takes 1 step in any direction (killing the enemy if there is one). Or jumps over a whole line of units next to each other and lands on the empty square right after.";
I18N.DICT.en.T.n1[1] = "Lands on an empty square 3 squares away or less. On arrival, enemy soldiers next to it die, and enemy guards next to it can’t be activated on the next turn.";
I18N.DICT.en.T.n4[1] = "Shoots its web straight (up, down, left, right) at the first enemy 4 squares away or less: a soldier dies; a guard or a god is stuck and can’t be activated for 2 turns. Or takes 1 diagonal step (killing the enemy if there is one).";
I18N.DICT.en.T.n5[1] = "Grabs an enemy (not a god) 1 or 2 squares away in a straight or diagonal line and throws it 2 squares further in the same direction: it dies if it goes off the map, falls into a hole or lands on another unit. Or takes 1 step (killing the enemy if there is one).";
I18N.DICT.en.T.nl[1] = "Takes 1 straight step (up, down, left, right), killing the enemy if there is one. Or, without moving, kills an enemy (not a god) 2 or 3 squares straight ahead. When it dies, a Shadow (soldier) appears next to it.";
I18N.DICT.en.T.nm[1] = "Takes 1 step in any direction (killing the enemy if there is one). Or jumps to the mirror square on the other side of the map, in its row or its column (killing the enemy there, not a god).";
I18N.DICT.en.T.ob[1] = "Teleports to an empty dark square 4 squares away or less. Or, without moving, kills an enemy next to it.";
I18N.DICT.en.THEME.printemps = ["Spring forest"];
I18N.DICT.en.THEME.jungle = ["Jungle"];
I18N.DICT.en.THEME.volcan = ["Volcano"];
I18N.DICT.en.THEME.canyon = ["Canyon"];
I18N.DICT.en.T.bb[1] = "Boss, 5 life points. Every other turn, it stares at a straight line (marked in red); on the next turn, its gaze turns to stone the first of your units on that line.";
I18N.DICT.en.T.sa[1] = "Boss of the Light, 6 life points. Every turn, its light blinds all your units in its row and column: you can’t activate them on your next turn.";
// nouveaux déplacements (2026-10-30)
I18N.DICT.en.T.cv[1] = "Jumps in an L like a chess knight, or 2 squares straight (up, down, left, right), over anything. It kills the enemy where it lands (not a god).";
I18N.DICT.en.T.g3[1] = "Shoots diagonally: kills the 1st enemy on the diagonal without moving, even right next to it. Or slides 1 or 2 empty squares straight (up, down, left, right).";
I18N.DICT.en.T.c6[1] = "Jumps 2 squares in any direction, over anything, or takes 1 diagonal step (it kills the enemy where it lands, not a god). Or turns one of your soldiers next to it into 70 mana (the soldier vanishes) and you play again right away. Or it gives you 40 mana.";
I18N.DICT.en.T.n3[1] = "Bites an enemy next to it without moving (not a god): it dies and you gain 10 mana. Or slides diagonally 1 or 2 empty squares.";
I18N.DICT.en.T.n8[1] = "Moves straight toward the opponent by 1 or 2 empty squares, or takes 1 step sideways. It kills on the 3 squares right in front of it. When it dies, 3 Shadows appear around it.";
I18N.DICT.en.T.n9[1] = "Jumps 2 or 3 squares in a straight line or diagonally, over anything, and kills the enemy there (not a god). Or appears on an empty square next to an enemy god.";
I18N.DICT.en.T.no[1] = "Slides as far as it wants through empty squares, straight toward the opponent or sideways (left, right), and takes the enemy on the square where it stops.";
// tenaille et Démon (2026-10-31)
I18N.DICT.en.T.na[1] = "An enemy (not a god) caught in a pincer, next to at least 2 of your units, switches to your side.";
I18N.DICT.en.T.of[1] = "Kills an enemy (not a god) caught in a pincer: next to at least 2 of your units.";
I18N.DICT.en.T.n9[1] = "Jumps 2 squares to an empty square, or 3 squares to kill the enemy there (not a god), in a straight line or diagonally, over anything. Or appears on an empty square next to an enemy god.";
// cases des hauts Cercles (2026-11-02)
I18N.DICT.en.SPEC[7] = ["Leech", "At the start of your turn, if one of your units is on it: you take 10 mana from the opponent."];
I18N.DICT.en.SPEC[8] = ["Throne", "At the start of your turn, if one of your units is on it: you take 2 actions this turn instead of one."];
I18N.DICT.en.SPEC[9] = ["Trap", "Each side has a trap on its half. An enemy unit (even a god) that ends its turn on your trap dies."];
I18N.DICT.en.SPEC[10] = ["Lava", "You can cross it, but a unit (not a god) that ends its side’s turn on it dies."];
I18N.DICT.en.SPEC[11] = ["Mirror", "At the end of your turn, your unit on a mirror swaps places with whatever is on the twin mirror, across the board: nothing, or even an enemy."];
I18N.DICT.en.SPEC[12] = ["Barracks", "At the start of your turn, if one of your units is on it: one more Soldier in your reserve (2 at most)."];
