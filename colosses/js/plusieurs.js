'use strict';
/* Colosses — à plusieurs, dans tous les modes (2 à 4 joueurs) :
   • tous les modes sont ouverts, même ceux que l'hôte n'a pas débloqués ;
   • les records à plusieurs sont rangés à part : ils ne remplacent jamais tes records en solo, ni ta place au
     classement mondial, et tes parties en cours (Abysses, Survie, défi du jour) restent gardées ;
   • les règles spéciales valent pour chacun : 3 touches par joueur en Danse, armes qui changent pour tous en Arsenal. */

function enMulti() { return Coop.inscrits.length > 0 || !!(G.mode !== 'normal' && G.mode !== 'entrainement' && G.defi && G.defi.multi); }
function recordMulti(type, cle) { const x = (Save.d.multiRec || {})[type]; if (!x || (cle && x.cle !== cle)) return 0; return typeof x.best === 'number' ? x.best : (x.best || {}).score || 0; }

// ---------- les records ----------
const _finMulti = G.terminerDefi;
G.terminerDefi = function () {
  const df = this.defi;
  if (this.finDefi || !df || df.type === 'affront' || !enMulti()) return _finMulti.apply(this, arguments);
  const ab = df.type === 'abysses', rec = ab ? (Save.d.abysses = Save.d.abysses || { best: 0 }) : Save.d.defis[df.type];
  if (!rec) return _finMulti.apply(this, arguments);
  const M = Save.d.multiRec = Save.d.multiRec || {}, cle = df.type === 'jour' || df.type === 'semaine' ? df.cle : '', x = M[df.type];
  const best = rec.best, couronne = rec.couronne;
  rec.best = x && x.cle === cle ? x.best : ab ? 0 : null;
  try { return _finMulti.apply(this, arguments); }
  finally { if (rec.best) M[df.type] = { cle, best: rec.best }; rec.best = best; if (couronne === undefined) delete rec.couronne; else rec.couronne = couronne; Save.write(); }
};
const _chasseMulti = noterChasse;
noterChasse = function () { if (enMulti()) return; return _chasseMulti.apply(this, arguments); };
const _repriseAbMulti = G.repriseAbysses;
G.repriseAbysses = function () { return Coop.inscrits.length ? Math.max(0, recordMulti('abysses') - 2) : _repriseAbMulti.apply(this, arguments); };

// ---------- les parties en cours en solo ne bougent pas ----------
for (const [o, noms] of [[AbyssesRun, ['garder', 'effacer']], [SurvieRun, ['garder', 'effacer']], [Reprise, ['garder', 'effacer']]])
  for (const n of noms) { const f = o[n]; o[n] = function () { if (enMulti()) return; return f.apply(this, arguments); }; }
// le temps de lancer, on range la partie solo de côté
function sansReprise(o, k, f) { if (!o || !o[k]) return f(); const s = o[k]; delete o[k]; try { return f(); } finally { o[k] = s; Save.write(); } }
const _abyssesMulti = G.lancerAbysses, _defiMulti = G.lancerDefi;
G.lancerAbysses = function () { return Coop.inscrits.length ? sansReprise(Save.d, 'abyssesRun', () => _abyssesMulti.apply(this, arguments)) : _abyssesMulti.apply(this, arguments); };
G.lancerDefi = function (type) { return Coop.inscrits.length ? sansReprise(Save.d.reprises, 'jour', () => _defiMulti.apply(this, arguments)) : _defiMulti.apply(this, arguments); };
// redevenu seul : un mode pas encore débloqué se referme
const _recMulti = G.recommencer;
G.recommencer = function () {
  if (PRIX_MODE[this.mode] && !modeOuvert(this.mode)) { this.etat = 'menu'; this.mode = 'normal'; return UI.menu(); }
  return _recMulti.apply(this, arguments);
};

// ---------- règles pour chacun ----------
// Danse : chaque joueur a ses 3 touches
const _blesserMulti = G.blesser;
G.blesser = function () {
  if (!Coop.actif() || this.format() !== 'danse' || !this.p) return _blesserMulti.apply(this, arguments);
  const p = this.p, d = this.defi; d.coups = p.touches || 0;
  try { return _blesserMulti.apply(this, arguments); } finally { p.touches = d.coups; const h = Coop.hote || p; d.coups = h.touches || 0; }
};
// Arsenal fou : les armes de tout le monde changent en même temps
const _entrerMulti = G.entrerSalle;
G.entrerSalle = function () { const r = _entrerMulti.apply(this, arguments); this.arsVu = this.ars; return r; };
const _majMulti = majCombat;
majCombat = function () {
  const r = _majMulti.apply(this, arguments);
  if (G.arsVu !== G.ars) {
    G.arsVu = G.ars;
    if (G.format() === 'arsenal' && Coop.actif()) for (const j of Coop.equipiers()) { j.ars = { p: tirerArme('p', j.ars.p, G.def), s: tirerArme('s', j.ars.s, G.def), t: tirerArme('t', j.ars.t, G.def) }; j.p.prim = { cd: 0 }; }
  }
  return r;
};
const _ecranMulti = dessinerEcranDefi;
dessinerEcranDefi = function (c) {
  const r = _ecranMulti.apply(this, arguments), df = G.defi;
  if (df && df.multi && df.type !== 'affront') { c.textAlign = 'center'; c.textBaseline = 'middle'; texteOmbre(c, '👥 ' + T2('Partie à plusieurs : ce record est à part du tien en solo'), W / 2, 510, '#8ad8ff', `700 17px ${POLICE}`, 3); }
  return r;
};
// le héros de J1 aussi porte sa couleur à plusieurs
const _joueurMulti = dessinerJoueur;
dessinerJoueur = function () { return Coop.actif() && Coop.equipiers().length ? teinter(COUL_J1, () => _joueurMulti.apply(this, arguments)) : _joueurMulti.apply(this, arguments); };
