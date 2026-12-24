'use strict';
/* Lueurs — règles d'une configuration (valeurs de départ d'une nouvelle configuration) */

const CONFIG_DEFAUT = {
  nom: 'Ma configuration', carte: null,
  depart: 1, ajout: 1, objectif: 0, generation: 'ajout', repetition: 'oui',
  pv: 1, rappels: 0, aide: 0, apresErreur: 'meme',
  chronoAppui: 0, chronoManche: 0, chronoPartie: 0,
  vitesse: 1, acceleration: 0, lumiere: true, son: true, symboles: true,
  zonesActives: null, sequence: null, apresSequence: 'aleatoire',
  ordre: 'normal', brouillage: false, rotation: 0, /* rotation : multiplicateur de vitesse (×1 = 6° par seconde, négatif = autre sens) */
  garde: false, graine: 0, /* garde : ordre tiré au hasard une seule fois (graine), puis le même à chaque partie */
};
/* l'objectif est toujours « sans fin » : on joue jusqu'à l'erreur fatale */
function completerConfig(c) { const r = Object.assign(copie(CONFIG_DEFAUT), c); r.objectif = 0; return r; }
function zonesActivesDe(cfg, carte) {
  const ids = carte.zones.map((z) => z.id);
  if (!cfg.zonesActives || !cfg.zonesActives.length) return ids;
  const seq = cfg.sequence || [];
  const f = ids.filter((id) => cfg.zonesActives.includes(id) || seq.includes(id));
  return f.length >= 2 ? f : ids;
}
/* rythme de base volontairement lent : bien voir chaque lumière */
const DUREE_ALLUME = 820, DUREE_PAUSE = 320;
function dureesManche(cfg, manche) {
  const k = Math.pow(1 - cfg.acceleration / 100, Math.max(0, manche - 1));
  return { allume: Math.max(40, DUREE_ALLUME / cfg.vitesse * k), pause: Math.max(20, DUREE_PAUSE / cfg.vitesse * k) };
}
