'use strict';
/* Colosses — la petite salle d'essai et l'abandon :
   • avant un colosse, si les armes ont changé, on arrive d'abord dans une petite salle avec un cobaye qui ne se défend pas ;
     on essaie ses armes autant qu'on veut, puis on passe la porte (ou Entrée) pour affronter le colosse ;
     rien de ce qui s'y passe ne compte (ni statistiques, ni vie, ni temps) ;
   • dans les Abysses, « Abandonner » (menu Pause) termine la descente et garde le record. */

// ---------- une sauvegarde mise de côté : ce qui se passe entre-temps ne compte pas ----------
const GARDE_BULLE = { pseudo: 1, couleur: 1, opts: 1, atelier: 1 };
function rendreBulle(copie) {
  const s = JSON.parse(copie);
  for (const k in Save.d) if (!GARDE_BULLE[k]) delete Save.d[k];
  for (const k in s) if (!GARDE_BULLE[k]) Save.d[k] = s[k];
}
const _writeSas = Save.write;
Save.write = function () {
  const copie = (typeof Atelier !== 'undefined' && Atelier.copie) || Sas.copie;
  if (!copie) return _writeSas.apply(this, arguments);
  try { const o = JSON.parse(copie); for (const k in GARDE_BULLE) if (this.d[k] !== undefined) o[k] = this.d[k]; localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) { }
};
const _succesSas = succes;
succes = function () { if (Sas.actif || (typeof Atelier !== 'undefined' && Atelier.copie)) return; return _succesSas.apply(this, arguments); };

const Sas = {
  actif: false, attendu: false, force: false, cle: '', copie: null, sv: null, inset: 230, porte: 0, coups: [], dps: 0, mieux: 0, gros: 0,
  voulu() {
    if (Save.d.opts.sas === false || Attente.actif || this.force || G.mode === 'affront' || !G.boss || !G.ars || !G.def) return false;
    if (typeof Tuto !== 'undefined' && Tuto.actif) return false;
    if (G.mode === 'entrainement' && G.entr && G.entr.atelier) return false; // atelier : on arrive tout de suite dans la salle qu'on a dessinée
    const f = G.format(); if (f === 'horde' || f === 'danse') return false;
    if (G.chrono > 0 || G.boss.phase > 0 || G.boss.hp < G.boss.hpMax) return false; // combat repris en cours de route
    return this.cleArs() !== this.cle;
  },
  cleArs() { return G.ars.p + '|' + G.ars.s + '|' + G.ars.t; },
  entrer() {
    this.attendu = false; this.cle = this.cleArs();
    const df = G.defi, sv = this.sv = { nums: {}, st: new Map([...Groupe.st].map(([k, v]) => [k, Object.assign({}, v)])), stT: Groupe.t, hp: G.p.hp, rg: Regions.rg, av: AV.type, jf: JourFixe.actif, arene: {} };
    for (const k of ['mode', 'defi', 'entr', 'def', 'boss', 'salle', 'mega', 'minions', 'hz', 'eb', 'souvCine', 'ars']) sv[k] = G[k];
    for (const k of ['carte', 'kind', 'inset', 'insetMax', 'piliers', 'lave', 'glace', 'noir', 'vent', 'base']) sv.arene[k] = Arene[k];
    if (df) for (const k in df) if (typeof df[k] === 'number') sv.nums[k] = df[k];
    this.copie = JSON.stringify(Save.d); this.actif = true;
    JourFixe.actif = false; Regions.rg = null; AV.type = null; G.souvCine = null;
    ESP_FORCE = 'bourreau'; let def; try { def = _genBossSas(1, 4242, false, []); } finally { ESP_FORCE = null; }
    Object.assign(def, { nom: 'Cobaye', titre: '', traits: [], r: 44, mouv: 'aucun', hue: 34, col: '#d9a860' });
    G.mode = 'entrainement'; G.defi = null; G.mega = false; G.def = def; G.minions = []; G.hz = []; G.eb = []; G.pb = []; G.allies = [];
    Arene.appliquer('normale'); Arene.inset = this.inset; Arene.base = 0;
    const b = G.boss = creerBoss(def); b.cobaye = true; b.intro = 0; b.hp = b.hpMax = 1e7; b.themeJoue = true;
    const l = Coop.actif() ? Coop.tous() : [G.p], bb = Arene.bb();
    l.forEach((p, i) => { p.x = bb.x + 90 + i * 46; p.y = bb.y + bb.h - 80; p.vx = p.vy = 0; });
    this.porte = 0; this.coups = []; this.dps = this.mieux = this.gros = 0; this.t = 0; this.px = CX;
    G.banner = null; G.toast = null; G.fondu = .6; Decor.nouvelleSalle(); calcStats(); this.maj(0);
  },
  // tout remettre comme avant ; « rejouer » relance le vrai combat depuis son début
  quitter(rejouer) {
    if (!this.actif) return;
    const s = this.sv, p = G.p, multi = Coop.actif();
    this.actif = false; rendreBulle(this.copie); this.copie = null; this.sv = null;
    for (const k of ['mode', 'defi', 'entr', 'def', 'boss', 'salle', 'mega', 'minions', 'hz', 'eb', 'souvCine', 'ars']) G[k] = s[k];
    if (G.defi) Object.assign(G.defi, s.nums);
    Object.assign(Arene, s.arene); Arene.version++;
    Groupe.st = s.st; Groupe.t = s.stT; Regions.rg = s.rg; AV.type = s.av; JourFixe.actif = s.jf;
    G.pb = []; G.allies = []; G.leurre = null; G.aspiration = null; G.ralenti = 0; G.chrono = 0; G.degatsCombat = 0; G.succesFile = []; calcStats();
    if (p) { p.hp = s.hp; p.ko = false; p.dash = null; }
    if (!rejouer) return;
    const esp = Save.d.codex.especes[G.def.esp], e = G.entr, av = e && G.mode === 'entrainement' ? { p: e.p, s: e.s, t: e.t } : null;
    if (av) Object.assign(e, G.ars); // armes tirées au hasard : ce sont bien celles qu'on vient d'essayer
    this.force = true;
    try { G.entrerSalle(); } finally { this.force = false; if (av) Object.assign(e, av); }
    const esp2 = Save.d.codex.especes[G.def.esp]; if (esp && esp2 && esp2.vus > 1) esp2.vus--;
    if (G.etat === 'avant') { Avant.cartes = []; cancelAnimationFrame(Avant.raf); Groupe.av = null; clearTimeout(Groupe.auto); UI.cacher(); G.etat = 'combat'; }
    if (multi) Groupe.arsVu = this.cle;
    G.fondu = 1; Save.write(); Reseau.annoncer();
  },
  // à chaque image : le cobaye reste sage et se répare, le héros ne risque rien, tout se recharge vite
  maj(dt) {
    const b = G.boss, bb = Arene.bb(); if (!b || !b.cobaye) return;
    const perdu = b.hpMax - b.hp;
    if (perdu > 0) { this.coups.push([this.t, perdu]); this.gros = Math.max(this.gros, perdu); }
    this.t += dt; while (this.coups.length && this.t - this.coups[0][0] > 3) this.coups.shift();
    this.dps = this.coups.length ? this.coups.reduce((s, x) => s + x[1], 0) / clamp(this.t - this.coups[0][0], 1, 3) : 0; this.mieux = Math.max(this.mieux, this.dps);
    Object.assign(b, { hp: b.hpMax, idle: 99, main: null, fond: null, stun: 0, alpha: 1, spectral: 0, trans: 0, intro: 0, air: false, haut: 0, masque: null });
    b.x = CX + 40 + Math.sin(this.t * .7) * 80; b.y = bb.y + 120;
    Arene.inset = this.inset; Arene.insetMax = 0; G.chrono = 0; G.eb.length = 0; G.hz.length = 0; G.minions.length = 0; Coop.renfortT = 99;
    for (const p of Coop.actif() ? Coop.tous() : [G.p]) { if (!p) continue; p.ko = false; if (p.hp < p.hpMax * .35) p.hp = p.hpMax; if (p.spec && p.spec.cd > 1.2) p.spec.cd = 1.2; if (p.tal && p.tal.cd > .8) p.tal.cd = .8; }
  },
  lieuPorte() { const b = Arene.bb(); return { x: b.x + b.w - 62, y: b.y + b.h - 78 }; },
  bouton: { x: W / 2 - 190, y: 118, w: 380, h: 54 },
  surBouton() { const b = this.bouton; return G.mx > b.x && G.mx < b.x + b.w && G.my > b.y && G.my < b.y + b.h; },
  sortie(dt) {
    const p = Coop.actif() && Coop.hote || G.p, o = this.lieuPorte();
    this.porte = p && d2(p.x, p.y, o.x, o.y) < 46 * 46 ? this.porte + dt : 0;
    if (this.porte > .7 || Input.hit('Enter') || Input.hit('NumpadEnter') || (Input.hit('Mouse0') && this.surBouton())) { Son.play('teleporte'); this.quitter(true); return true; }
    return false;
  },
  dessinerPorte(c) {
    const o = this.lieuPorte(), k = clamp(this.porte / .7, 0, 1);
    c.save(); c.translate(o.x, o.y);
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(0, 4, 50, 0, TAU); c.fill();
    const g = c.createRadialGradient(0, 0, 4, 0, 0, 44); g.addColorStop(0, '#ffe7a6'); g.addColorStop(.4, '#ff9a3c'); g.addColorStop(1, '#5a1608');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,220,150,.5)'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 12 + i * 11, G.t * (2 - i * .4) + i, G.t * (2 - i * .4) + i + 3.6); c.stroke(); }
    c.globalCompositeOperation = 'source-over'; c.lineWidth = 6; c.strokeStyle = '#3a2c1c'; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.stroke();
    c.lineWidth = 2; c.strokeStyle = '#e2c27e'; c.beginPath(); c.arc(0, 0, 49, 0, TAU); c.stroke();
    if (k > 0) { c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, 46, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; texteOmbre(c, T2('Porte du colosse'), 0, -66, '#ffe7a6', `800 17px ${POLICE}`, 4);
    c.restore();
  },
  // un mannequin de bois vu de dessus : sa taille est exactement sa zone touchable
  dessinerCobaye(c, b) {
    const r = b.r; c.save(); c.translate(b.x, b.y);
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(5, 9, r, r, 0, 0, TAU); c.fill();
    c.rotate(Math.sin(this.t * 14) * .12 * b.flash);
    for (const [k, col] of [[1, '#6b431c'], [.92, '#d9a860'], [.7, '#b23a34'], [.48, '#ecd2a0'], [.26, '#b23a34']]) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r * k, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(70,40,14,.55)'; c.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; c.beginPath(); c.moveTo(Math.cos(a) * r * .72, Math.sin(a) * r * .72); c.lineTo(Math.cos(a + .06) * r * .92, Math.sin(a + .06) * r * .92); c.stroke(); }
    if (b.flash > 0) { c.globalAlpha = Math.min(.6, b.flash * .6); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
    c.restore();
  },
  dessinerInfos(c) {
    const nb = v => Math.round(v).toLocaleString('fr-FR'), bt = this.bouton, sur = this.surBouton();
    c.save(); c.textBaseline = 'middle'; c.textAlign = 'center';
    texteOmbre(c, T2('Salle d\'essai'), W / 2, 34, '#ffe7a6', `700 30px ${POLICE_ER}`, 5);
    texteOmbre(c, T2('Essaie tes armes sur le cobaye : rien ne compte ici'), W / 2, 70, '#e6dcc4', `600 18px ${POLICE}`, 4);
    c.fillStyle = sur ? '#ffe08a' : '#e2b95c'; c.beginPath(); c.roundRect(bt.x, bt.y, bt.w, bt.h, 10); c.fill(); c.strokeStyle = '#fff0c0'; c.lineWidth = 2; c.stroke();
    c.font = `800 20px ${POLICE}`; c.fillStyle = '#1c1206'; c.fillText(T2('Affronter le colosse') + '  (' + T2('Entrée') + ')', W / 2, bt.y + bt.h / 2 + 1, bt.w - 20);
    // à gauche : ce que fait chaque arme
    let y = 196;
    for (const [k, nom, col] of [['p', 'Arme', '#ff8a5c'], ['s', 'Spéciale', '#5aa8ff'], ['t', 'Talent', '#46e39b']]) {
      const a = trouveArme(k, G.ars[k]); if (!a) continue;
      c.font = `16px ${POLICE}`; const L = lignes(c, T2(a.desc), 214), h = 50 + L.length * 20;
      cadreOrne(c, 8, y, 240, h); icoDessin(c, a.ico, 32, y + 24, 28); c.textAlign = 'left';
      c.font = `800 17px ${POLICE}`; c.fillStyle = col; c.fillText(T2(a.nom), 54, y + 25, 186);
      c.font = `16px ${POLICE}`; c.fillStyle = '#e6dcc4'; L.forEach((t, i) => c.fillText(t, 20, y + 52 + i * 20, 220)); y += h + 8;
    }
    // à droite : les dégâts
    [['Dégâts par seconde', nb(this.dps), '#ffe14d'], ['Ton maximum', nb(this.mieux), '#fff'], ['Plus gros coup', nb(this.gros), '#fff']].forEach(([t, v, col], i) => {
      const yy = 230 + i * 104; cadreOrne(c, 1032, yy, 240, 92); c.textAlign = 'center';
      c.font = `600 16px ${POLICE}`; c.fillStyle = '#c9b48a'; c.fillText(T2(t), 1152, yy + 24, 224); texteOmbre(c, v, 1152, yy + 60, col, `900 32px ${POLICE}`, 4);
    });
    if (Coop.inscrits.length) { c.textAlign = 'center'; texteOmbre(c, T2('Le joueur 1 ouvre la porte'), W / 2, 612, '#c8e8ff', `700 18px ${POLICE}`, 4); }
    c.restore();
  }
};
const _genBossSas = genBoss;

const _entrerSas = G.entrerSalle;
G.entrerSalle = function () {
  if (Sas.actif) Sas.quitter(false);
  const r = _entrerSas.apply(this, arguments);
  Sas.attendu = false; try { Sas.attendu = Sas.voulu(); } catch (e) { console.warn('sas', e); }
  return r;
};
const _pasSas = pasBoucle;
pasBoucle = function (now) {
  if (Sas.attendu && G.etat === 'combat') { if (Sas.voulu()) Sas.entrer(); else Sas.attendu = false; }
  if (Sas.actif && G.etat === 'combat') { if (scale > 0 && Number.isFinite(scale)) { G.mx = (Input.sx - offX) / scale; G.my = (Input.sy - offY) / scale; } if (Sas.sortie(Math.min(.05, Math.max(0, (now - dernier) / 1000)))) return _pasSas(now); if (Sas.surBouton()) { Input.k.Mouse0 = false; Input.lmb = false; } }
  return _pasSas(now);
};
const _majSas = majCombat;
majCombat = function () { if (!Sas.actif) return _majSas.apply(this, arguments); const t0 = G.t; Sas.maj(0); const r = _majSas.apply(this, arguments); Sas.maj(Math.max(0, G.t - t0)); return r; };
const _blesserSas = G.blesser;
G.blesser = function () { if (Sas.actif) return false; return _blesserSas.apply(this, arguments); };
const _mortSas = G.mortJoueur;
G.mortJoueur = function () { if (Sas.actif) { this.p.hp = this.p.hpMax; return; } return _mortSas.apply(this, arguments); };
const _bossSas = G.bossMort;
G.bossMort = function () { if (Sas.actif) return; return _bossSas.apply(this, arguments); };
const _dessBossSas = dessinerBoss;
dessinerBoss = function (c, b) { if (b && b.cobaye) return Sas.dessinerCobaye(c, b); return _dessBossSas.apply(this, arguments); };
const _areneSas = dessinerArene;
dessinerArene = function (c) { const r = _areneSas.apply(this, arguments); if (Sas.actif) Sas.dessinerPorte(c); return r; };
const _hudSas = dessinerHUD;
dessinerHUD = function (c) {
  if (!Sas.actif) return _hudSas.apply(this, arguments);
  const b = G.boss; G.boss = null; try { _hudSas.apply(this, arguments); } finally { G.boss = b; }
  Sas.dessinerInfos(c);
};
// quitter, recommencer… depuis la petite salle : on remet d'abord le vrai combat en place
const _actSas = UI.action;
UI.action = function (a, btn) {
  if (Sas.actif && ['quitter', 'menu', 'relancer', 'abandon', 'passer', 'quitterJeu', 'atelier', 'abandonner'].includes(a)) Sas.quitter(false);
  if (a === 'abandonner') return abandonnerAbysses();
  return _actSas.call(this, a, btn);
};
const _menuSas = UI.menu;
UI.menu = function () { if (Sas.actif) Sas.quitter(false); Sas.attendu = false; Sas.cle = ''; return _menuSas.apply(this, arguments); };

// ---------- Abysses : abandonner ----------
function abandonnerAbysses() {
  if (G.mode !== 'abysses' || !G.defi) return;
  UI.cacher(); G.defi.temps += G.chrono || 0;
  try { G.statsFin = bilanCombat(false); Video.arreter(); } catch (e) { }
  G.terminerDefi(false); AbyssesRun.effacer(); try { Reprise.effacer(); } catch (e) { }
  G.etat = 'mort'; G.ecranMort = true; Musique.baisser(.8); Input.p = {}; Reseau.annoncer();
}
const _pauseSas = UI.pause;
UI.pause = function () {
  const r = _pauseSas.apply(this, arguments), mode = Sas.actif ? Sas.sv.mode : G.mode, q = this.el && this.el.querySelector('[data-a=quitter]');
  if (mode === 'abysses' && G.etat === 'pause' && q && !this.el.querySelector('.abandon')) {
    const b = document.createElement('button'); b.className = 'abandon'; b.textContent = '🏳 ' + T2('Abandonner la descente');
    // deux clics : on ne perd pas sa descente par erreur
    b.addEventListener('click', e => { e.stopPropagation(); Son.play('clic'); if (b.dataset.sur) return this.action('abandonner', b); b.dataset.sur = 1; b.textContent = T2('Sûr ? Ta descente s\'arrête là (record gardé)'); });
    q.before(b); const m = this.el.querySelector('.mini.centre'); if (m) m.textContent = T2('Menu principal : ta descente est gardée. Abandonner : elle se termine.');
  }
  return r;
};
