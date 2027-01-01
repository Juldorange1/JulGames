'use strict';
/* Colosses — fluidité : le jeu mesure sa propre vitesse et choisit seul la qualité (réglage « Automatique »).
   haute → moyenne → basse → très basse. La taille de l'image est limitée à chaque palier (l'écran l'agrandit), les lumières,
   décors et particules s'allègent, et le combat n'est filmé (« revoir le combat ») qu'en haute.
   Rien ne change dans les règles : mêmes attaques, mêmes zones, mêmes tailles. */

const NIVEAUX = ['mini', 'basse', 'moyenne', 'haute'];
QUALITES.mini = Object.assign({}, QUALITES.basse);
const Fluide = {
  niv: 'moyenne', im: [], t0: 0, av: 0, mauvais: 0, bons: 0, derniere: 0,
  voulu: 'moyenne', HAUT: { haute: 1440, moyenne: 1080, basse: 720, mini: 640 }, FIN: { haute: 2, moyenne: 1.5, basse: 1.5, mini: 1.5 },
  mini() { return this.niv === 'mini'; },
  // finesse de l'image : jamais plus que l'écran, limitée par le palier
  dpr() { return Math.max(.5, Math.min(window.devicePixelRatio || 1, this.FIN[this.niv], this.HAUT[this.niv] / Math.max(1, innerHeight))); },
  depart() { const n = navigator, petit = (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 4; return petit ? 'basse' : 'moyenne'; },
  mettre(niv) {
    if (!QUALITES[niv]) niv = 'moyenne';
    this.voulu = niv; if (NIVEAUX.indexOf(niv) > this.plafond()) niv = NIVEAUX[this.plafond()];
    this.niv = niv; Object.assign(Save.d.opts, QUALITES[niv]);
    document.body.classList.toggle('leger', niv === 'basse' || niv === 'mini'); document.body.classList.toggle('mini', niv === 'mini');
    if (cv) { redim(); try { Reseau.majFlux(); } catch (e) { } }
    if (niv !== 'haute') try { Video.arreter(true); } catch (e) { }
    this.im = []; this.t0 = 0; this.mauvais = this.bons = 0;
  },
  choisir(q) { const op = Save.d.opts; op.qualite = q; if (q === 'auto') { op.nivAuto = this.depart(); op.echecs = {}; } this.mettre(q === 'auto' ? op.nivAuto : q); },
  // en ligne, l'appareil de l'hôte joue ET fabrique une vidéo par ami : on lui réserve toute sa puissance
  plafond() { return typeof Coop !== 'undefined' && Coop.inscrits.some(j => j.type === 'reseau') ? 1 : 3; },
  auto() { return Save.d.opts.qualite === 'auto'; },
  changer(pas) {
    const op = Save.d.opts, i = NIVEAUX.indexOf(this.niv), j = clamp(i + pas, 0, NIVEAUX.length - 1);
    if (j === i) return;
    if (pas < 0) { op.echecs = op.echecs || {}; op.echecs[this.niv] = (op.echecs[this.niv] || 0) + 1; }
    op.nivAuto = NIVEAUX[j]; this.mettre(op.nivAuto); try { Save.write(); } catch (e) { }
  },
  // une image vient d'être affichée : la durée médiane décide (un à-coup isolé ne compte pas)
  mesurer(now) {
    const d = now - this.av; this.av = now;
    if (!this.auto() || document.hidden || !(d > 0) || d > 4000) { this.im = []; this.t0 = now; return; }
    if (!this.t0) this.t0 = now;
    this.im.push(d);
    if (now - this.t0 < 1500 || this.im.length < 4) return;
    const l = this.im.sort((a, b) => a - b), m = l[l.length >> 1]; this.im = []; this.t0 = now;
    if (m > 45) { this.changer(this.niv === 'mini' ? 0 : -2); return; }
    if (m > 21) { this.bons = 0; if (++this.mauvais >= 2) this.changer(-1); return; }
    this.mauvais = 0; if (m < 17.6 && G.etat === 'combat') this.bons++;
  },
  // entre deux combats : si tout était parfaitement fluide, on essaie un cran plus beau (deux échecs = on n'essaie plus)
  monter() {
    const n = NIVEAUX[NIVEAUX.indexOf(this.niv) + 1];
    if (this.auto() && n && NIVEAUX.indexOf(n) <= this.plafond() && this.bons >= 14 && ((Save.d.opts.echecs || {})[n] || 0) < 2) this.changer(1);
  },
  // écrans à 120 ou 144 Hz : dans les paliers légers, inutile de dessiner plus de 75 images par seconde
  saute(now) { if (this.niv !== 'basse' && this.niv !== 'mini') return false; if (now - this.derniere < 12) return true; this.derniere = now; return false; }
};

// sol et mur en aplats, avec un simple quadrillage
function areneSimple(c) {
  const hue = G.def ? G.def.hue : 260, bb = Arene.bb(), alerte = Arene.insetMax > (Arene.base || 0);
  c.fillStyle = '#0b0912'; c.fillRect(-60, -60, W + 120, H + 120);
  c.save(); cheminArene(c); c.fillStyle = hsl(hue, 12, 17); c.fill(); c.clip();
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; c.beginPath();
  for (let x = AR.x + 100; x < AR.x + AR.w; x += 100) { c.moveTo(x, bb.y); c.lineTo(x, bb.y + bb.h); }
  for (let y = AR.y + 100; y < AR.y + AR.h; y += 100) { c.moveTo(bb.x, y); c.lineTo(bb.x + bb.w, y); }
  c.stroke();
  if (typeof Atelier !== 'undefined' && Atelier.actif) Atelier.solFixe(c); // la salle de l'atelier garde son vrai sol
  for (const l of Arene.lave) { c.beginPath(); c.arc(l.x, l.y, l.r, 0, TAU); c.fillStyle = '#b8380c'; c.fill(); c.strokeStyle = '#ffb347'; c.lineWidth = 3; c.stroke(); }
  c.restore();
  c.save(); cheminArene(c); c.strokeStyle = alerte ? '#ff4d6a' : hsl(hue, 70, 55); c.lineWidth = 4; c.stroke(); c.restore();
}

// la vidéo du combat coûte très cher : seulement en haute, et jamais à plusieurs
const _morceauFl = Video.lancerMorceau;
Video.lancerMorceau = function () { if (Fluide.niv !== 'haute' || Coop.inscrits.length) return; return _morceauFl.apply(this, arguments); };
const _entrerFl = G.entrerSalle;
G.entrerSalle = function () { try { Fluide.monter(); } catch (e) { } return _entrerFl.apply(this, arguments); };
const _survieFl = G.lancerSurvie;
G.lancerSurvie = function () { try { Fluide.monter(); } catch (e) { } return _survieFl.apply(this, arguments); };

// un joueur arrive ou part : plus d'enregistrement, et la qualité et les débits s'adaptent
for (const f of ['ajouter', 'retirer']) {
  const base = Coop[f];
  Coop[f] = function () {
    const r = base.apply(this, arguments);
    try { if (Coop.inscrits.length) { Video.arreter(true); Video.liberer(); } Fluide.mettre(Fluide.voulu); Reseau.reglerDebits(); } catch (e) { }
    return r;
  };
}

// en ligne : si l'image change de source (lumières coupées ou remises), les amis reçoivent la nouvelle sans coupure
Reseau.majFlux = function () {
  if (!this.flux) return;
  const src = PostFX.ok && PostFX.cv && G.opts.postfx !== false ? PostFX.cv : cv;
  if (this.srcFlux === src) return;
  this.srcFlux = src;
  const v = src.captureStream(30).getVideoTracks()[0], a = this.flux.getVideoTracks()[0]; if (!v) return;
  try { v.contentHint = 'motion'; } catch (e) { }
  if (a) this.flux.removeTrack(a); this.flux.addTrack(v);
  for (const j of Coop.inscrits) try { for (const s of j.appel.peerConnection.getSenders()) if (s.track && s.track.kind === 'video') s.replaceTrack(v); } catch (e) { }
  if (a) a.stop();
};
const _fluxFl = Reseau.fluxJeu;
Reseau.fluxJeu = function () { const neuf = !this.flux, r = _fluxFl.apply(this, arguments); if (neuf) this.srcFlux = PostFX.ok && PostFX.cv && G.opts.postfx !== false ? PostFX.cv : cv; return r; };

// une fois pour toutes : tout le monde passe en automatique
{ const op = Save.d.opts; if (!op.fluide1) { op.fluide1 = 1; op.qualite = 'auto'; op.nivAuto = null; }
  if (op.qualite === 'auto' && !QUALITES[op.nivAuto]) op.nivAuto = Fluide.depart();
  Fluide.mettre(op.qualite === 'auto' ? op.nivAuto : op.qualite); }
