'use strict';
/* Colosses — traductions de la Survie (la horde). */
(function () {
const T = {
  en: [
    ["Active le son", "Turn on the sound"],
    ["Automatique (conseillé)", "Automatic (recommended)"], ["Très basse (vieil appareil)", "Very low (old device)"],
    ["Les flèches ↑ ↓ ← → visent et tirent toutes seules", "The arrow keys ↑ ↓ ← → aim and fire on their own"], [" : on peut jouer sans souris.", ": you can play without a mouse."], ["viser et tirer sans souris", "aim and fire without a mouse"], ["pour tirer, ou vise et tire avec les flèches", "to fire, or aim and fire with the arrow keys"],
    ["Tous les modes sont ouverts à plusieurs, même ceux que tu n'as pas débloqués", "Everything is open in multiplayer, even the modes you haven't unlocked"], [" : reviens au menu et choisis-en un.", ": go back to the menu and pick one."], ["4e place", "4th place"], ["Commencer", "Start"], ["Partie à plusieurs : ce record est à part du tien en solo", "Multiplayer game: this record is separate from your solo one"],
    ["Pas de boss : des dizaines de sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", "No boss: dozens of kinds of enemies, each with its own attack and its own way to be beaten."], ["Ils arrivent moins souvent, mais chacun est solide et dangereux : tirs, zones à éviter, endroits à quitter.", "They come less often, but each one is tough and dangerous: shots, areas to avoid, places to leave."],
    ["Tu commences à ton record moins 2 minutes (même temps, même menace) :", "You start at your record minus 2 minutes (same time, same threat):"], ["Départ à ", "Start at "], ["Pas de boss : dix-huit sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", "No boss: eighteen kinds of enemies, each with its own attack and its own way to be beaten."],
    ['Des ennemis arrivent sans arrêt, toujours plus vite et plus nombreux : tiens le plus longtemps possible', 'Enemies keep coming, ever faster and more numerous: hold out as long as you can'],
    ['des ennemis sans fin, toujours plus nombreux', 'endless enemies, more and more of them'],
    ["Pas de boss : douze sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", 'No boss: twelve kinds of enemies, each with its own attack and its own way to be beaten.'],
    ['Armes au hasard, mais la vie des ennemis suit leur force ; les ennemis arrivent dans le même ordre pour tout le monde et les armes de zone sont freinées : la chance compte très peu.', 'Random weapons, but enemy health follows their strength; enemies come in the same order for everyone and area weapons are held back: luck barely matters.'],
    ['La horde', 'The horde'], ['sans fin', 'endless'], ["sortes d'ennemis", 'kinds of enemies'],
    ['Ils arrivent…', 'Here they come…'], ['Reprise : ', 'Resumed: '], ['Menace ', 'Threat '], ['Record dans ', 'Record in '], ['Nouveau record !', 'New record!'], ['Record battu : +', 'Record beaten: +'], ['Premier record à établir', 'Set your first record'], [' ennemis', ' enemies'], [' ennemi', ' enemy'], ['ennemis abattus', 'enemies slain'], [' abattus', ' slain']
  ],
  es: [
    ["Active le son", "Activa el sonido"],
    ["Automatique (conseillé)", "Automática (recomendada)"], ["Très basse (vieil appareil)", "Muy baja (dispositivo antiguo)"],
    ["Les flèches ↑ ↓ ← → visent et tirent toutes seules", "Las flechas ↑ ↓ ← → apuntan y disparan solas"], [" : on peut jouer sans souris.", ": se puede jugar sin ratón."], ["viser et tirer sans souris", "apuntar y disparar sin ratón"], ["pour tirer, ou vise et tire avec les flèches", "para disparar, o apunta y dispara con las flechas"],
    ["Tous les modes sont ouverts à plusieurs, même ceux que tu n'as pas débloqués", "En multijugador todos los modos están abiertos, incluso los que no has desbloqueado"], [" : reviens au menu et choisis-en un.", ": vuelve al menú y elige uno."], ["4e place", "4.º puesto"], ["Commencer", "Empezar"], ["Partie à plusieurs : ce record est à part du tien en solo", "Partida multijugador: este récord va aparte del tuyo en solitario"],
    ["Pas de boss : des dizaines de sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", "Sin jefe: decenas de tipos de enemigos, cada uno con su ataque y su forma de vencerlo."], ["Ils arrivent moins souvent, mais chacun est solide et dangereux : tirs, zones à éviter, endroits à quitter.", "Llegan con menos frecuencia, pero cada uno es duro y peligroso: disparos, zonas que evitar, lugares que abandonar."],
    ["Tu commences à ton record moins 2 minutes (même temps, même menace) :", "Empiezas en tu récord menos 2 minutos (mismo tiempo, misma amenaza):"], ["Départ à ", "Salida en "], ["Pas de boss : dix-huit sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", "Sin jefe: dieciocho tipos de enemigos, cada uno con su ataque y su forma de vencerlo."],
    ['Des ennemis arrivent sans arrêt, toujours plus vite et plus nombreux : tiens le plus longtemps possible', 'Los enemigos llegan sin parar, cada vez más rápido y más numerosos: aguanta lo máximo posible'],
    ['des ennemis sans fin, toujours plus nombreux', 'enemigos sin fin, cada vez más'],
    ["Pas de boss : douze sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", 'Sin jefe: doce tipos de enemigos, cada uno con su ataque y su forma de vencerlo.'],
    ['Armes au hasard, mais la vie des ennemis suit leur force ; les ennemis arrivent dans le même ordre pour tout le monde et les armes de zone sont freinées : la chance compte très peu.', 'Armas al azar, pero la vida de los enemigos sigue su fuerza; los enemigos llegan en el mismo orden para todos y las armas de área se frenan: la suerte cuenta muy poco.'],
    ['La horde', 'La horda'], ['sans fin', 'sin fin'], ["sortes d'ennemis", 'tipos de enemigos'],
    ['Ils arrivent…', 'Ya vienen…'], ['Reprise : ', 'Reanudado: '], ['Menace ', 'Amenaza '], ['Record dans ', 'Récord en '], ['Nouveau record !', '¡Nuevo récord!'], ['Record battu : +', 'Récord superado: +'], ['Premier record à établir', 'Marca tu primer récord'], [' ennemis', ' enemigos'], [' ennemi', ' enemigo'], ['ennemis abattus', 'enemigos abatidos'], [' abattus', ' abatidos']
  ],
  de: [
    ["Active le son", "Ton einschalten"],
    ["Automatique (conseillé)", "Automatisch (empfohlen)"], ["Très basse (vieil appareil)", "Sehr niedrig (altes Gerät)"],
    ["Les flèches ↑ ↓ ← → visent et tirent toutes seules", "Die Pfeiltasten ↑ ↓ ← → zielen und schießen von selbst"], [" : on peut jouer sans souris.", ": man kann ohne Maus spielen."], ["viser et tirer sans souris", "ohne Maus zielen und schießen"], ["pour tirer, ou vise et tire avec les flèches", "zum Schießen, oder ziele und schieße mit den Pfeiltasten"],
    ["Tous les modes sont ouverts à plusieurs, même ceux que tu n'as pas débloqués", "Im Mehrspielermodus sind alle Modi offen, auch die noch nicht freigeschalteten"], [" : reviens au menu et choisis-en un.", ": geh zurück zum Menü und wähle einen."], ["4e place", "4. Platz"], ["Commencer", "Starten"], ["Partie à plusieurs : ce record est à part du tien en solo", "Mehrspielerpartie: dieser Rekord zählt getrennt von deinem Solo-Rekord"],
    ["Pas de boss : des dizaines de sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", "Kein Boss: Dutzende Gegnerarten, jede mit eigenem Angriff und eigener Art, sie zu besiegen."], ["Ils arrivent moins souvent, mais chacun est solide et dangereux : tirs, zones à éviter, endroits à quitter.", "Sie kommen seltener, aber jeder ist zäh und gefährlich: Schüsse, Zonen zum Meiden, Orte zum Verlassen."],
    ["Tu commences à ton record moins 2 minutes (même temps, même menace) :", "Du startest bei deinem Rekord minus 2 Minuten (gleiche Zeit, gleiche Bedrohung):"], ["Départ à ", "Start bei "], ["Pas de boss : dix-huit sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", "Kein Boss: achtzehn Gegnerarten, jede mit eigenem Angriff und eigener Art, sie zu besiegen."],
    ['Des ennemis arrivent sans arrêt, toujours plus vite et plus nombreux : tiens le plus longtemps possible', 'Gegner kommen ohne Pause, immer schneller und zahlreicher: halte so lange wie möglich durch'],
    ['des ennemis sans fin, toujours plus nombreux', 'endlose Gegner, immer mehr'],
    ["Pas de boss : douze sortes d'ennemis, chacune avec son attaque et sa façon d'être battue.", 'Kein Boss: zwölf Gegnerarten, jede mit eigenem Angriff und eigener Art, sie zu besiegen.'],
    ['Armes au hasard, mais la vie des ennemis suit leur force ; les ennemis arrivent dans le même ordre pour tout le monde et les armes de zone sont freinées : la chance compte très peu.', 'Zufällige Waffen, aber das Leben der Gegner richtet sich nach ihrer Stärke; die Gegner kommen für alle in derselben Reihenfolge und Flächenwaffen werden gebremst: Glück zählt kaum.'],
    ['La horde', 'Die Horde'], ['sans fin', 'endlos'], ["sortes d'ennemis", 'Gegnerarten'],
    ['Ils arrivent…', 'Sie kommen…'], ['Reprise : ', 'Fortgesetzt: '], ['Menace ', 'Bedrohung '], ['Record dans ', 'Rekord in '], ['Nouveau record !', 'Neuer Rekord!'], ['Record battu : +', 'Rekord gebrochen: +'], ['Premier record à établir', 'Stelle deinen ersten Rekord auf'], [' ennemis', ' Gegner'], [' ennemi', ' Gegner'], ['ennemis abattus', 'Gegner besiegt'], [' abattus', ' besiegt']
  ]
};
for (const code of Object.keys(T)) { const L = LANGS[code]; if (L) L.frag = T[code].concat(L.frag || []); }
})();
