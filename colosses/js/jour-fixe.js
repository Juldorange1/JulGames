'use strict';
/* Colosses — défi du jour sans hasard : la carte, le décor, les déplacements et les attaques du colosse viennent d'une
   suite fixe propre au jour (la même pour tout le monde, la même à chaque essai). Le hasard des effets visuels et du
   héros (coups critiques…) tire dans une autre suite, pour ne jamais décaler celle du colosse. */
const JourFixe = { actif: false, base: 0, monde: 0, visu: 0, cur: null, n: 0 };
function jfDans(cle, fn, self, args) {
  if (!JourFixe.actif || JourFixe.cur === cle) return fn.apply(self, args);
  const avant = JourFixe.cur, sauve = R.etat();
  if (avant) JourFixe[avant] = sauve;
  JourFixe.cur = cle; R.etat(JourFixe[cle]);
  try { return fn.apply(self, args); }
  finally { JourFixe[cle] = R.etat(); JourFixe.cur = avant; R.etat(avant ? JourFixe[avant] : sauve); }
}
function jfEnvelopper(obj, nom, cle) { const f = obj[nom]; if (typeof f !== 'function') return; obj[nom] = function () { return jfDans(cle, f, this, arguments); }; }
function jfReseme(etiquette) { if (JourFixe.actif) JourFixe.monde = hashStr(JourFixe.base + ':' + etiquette) >>> 0; }

// entrée dans le combat : suites posées à partir de la clé du jour et du numéro du colosse
const _entrerJourFixe = G.entrerSalle;
G.entrerSalle = function () {
  const df = this.defi;
  JourFixe.actif = this.mode === 'jour' && !!df;
  if (JourFixe.actif) { JourFixe.base = df.cle + ':' + df.i; JourFixe.n = 0; JourFixe.cur = null; JourFixe.visu = hashStr(JourFixe.base + ':visu') >>> 0; jfReseme('monde'); }
  return jfDans('monde', _entrerJourFixe, this, arguments);
};
// chaque attaque et chaque phase repartent d'un point fixe : rien ne dérive, même si les images par seconde changent
const _prochaineJF = prochaineAttaque;
prochaineAttaque = function (b) { if (JourFixe.actif) { JourFixe.n++; jfReseme('atk' + JourFixe.n); } return _prochaineJF.apply(this, arguments); };
const _phaseJF = passerPhase;
passerPhase = function (b) { if (JourFixe.actif) jfReseme('phase' + ((b && b.phase) || 0)); return jfDans('monde', _phaseJF, this, arguments); };

// ce qui fait agir le monde tire dans la suite du jour
for (const nom of ['majBoss', 'majMinion', 'majTirsEnnemis']) { const f = window[nom]; if (typeof f === 'function') window[nom] = function () { return jfDans('monde', f, this, arguments); }; }
majBoss = window.majBoss; majMinion = window.majMinion; majTirsEnnemis = window.majTirsEnnemis; prochaineAttaque = window.prochaineAttaque || prochaineAttaque;
jfEnvelopper(Arene, 'maj', 'monde');
for (const k in HZ) jfEnvelopper(HZ[k], 'up', 'monde');
// effets visuels et textes : leur propre suite (le réglage de qualité ne change donc pas le combat)
for (const nom of ['etincelle', 'explo', 'texte', 'marque']) jfEnvelopper(G, nom, 'visu');
// le héros et ses tirs : hors de la suite du jour
const _joueurJF = majJoueur; majJoueur = function () { return jfDans('visu', _joueurJF, this, arguments); };
const _tirsJF = majTirsJoueur; majTirsJoueur = function () { return jfDans('visu', _tirsJF, this, arguments); };
const _frappeJF = G.frappe; G.frappe = function () { return jfDans('visu', _frappeJF, this, arguments); };
