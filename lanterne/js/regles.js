/* Annonces : seules les règles qui changent la partie s'affichent en grand, avec quoi faire */
'use strict';
const REGLES_G = {
  chute: ['pluie', '#ffb08a', 'L’étage s’écroule !', 'Cours à l’escalier avant la fin du compte à rebours.'],
  tempsF: ['chrono', '#ff9a8a', 'Temps écoulé !', 'Tu perds de la vie : cours à l’escalier.'],
  veilleur: ['oeil', '#ff7a8a', 'Le Veilleur arrive !', 'Rien ne le tue : évite-le et trouve la sortie.'],
  veil2: ['oeil', '#ff7a8a', 'Deux Veilleurs arrivent !', 'Rien ne les tue : trouvez vite la sortie.'],
  maitre: ['cornes', '#ff8f9a', 'Un maître arrive !', 'Esquive ses coups, puis frappe.'],
  souffle: ['oeil', '#9db4ff', 'La lumière s’éteint !', 'Elle revient dans cinq secondes.'],
  tresor: ['tresor', '#ffd84f', 'Un coffre pressé !', 'Suis la flèche avant qu’il disparaisse.'],
  stele2: ['crane', '#ff9ae0', 'Second assaut !', 'Un champion arrive : bats-le pour finir le défi.'],
  froid: ['givre', '#9fd0ff', 'Le froid monte !', 'Tout le monde perd de la vie : finissez vite.'],
  fend: ['cristal', '#ffb08a', 'Les cristaux se fendent !', 'Ils perdent de la vie tout seuls : finissez vite.'],
};
/* ce que l'écran montre déjà ailleurs : le son suffit */
const MUETS = new Set(['sceau', 'ouvert', 'vague', 'parti', 'rage', 'vaincu', 'steleP', 'tresorP', 'sonne', 'mord', 'flCentre']);
