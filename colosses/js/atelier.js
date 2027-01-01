'use strict';
/* Colosses — l'Atelier : on crée son colosse et sa salle, librement, et le jeu calcule ses points de difficulté.
   Onglets : Colosse (corps, force, mutations), Attaques (jusqu'à 8 phases, 32 attaques chacune, chacune réglable),
   Salle (murs, piliers et lave placés à la main, dangers, renforts), Joueurs (vie, force, armes), Mes colosses (garder, partager).
   Tout le combat passe par le mode entraînement : rien n'est gagné ni compté ailleurs. */

for (const k of ['perso', 'perso0', 'perso1', 'perso2', 'perso3', 'perso4', 'perso5', 'perso6', 'perso7']) Object.defineProperty(CARTES, k, { value: { nom: 'Ta salle', desc: '' }, enumerable: false }); // perso2 = la salle propre à la phase 3
const OBJ_AT = { p: ['🪨', 'Pilier', CARTES.piliers.desc], l: ['🔥', 'Lave', CARTES.lave.desc], t: ['⏫', 'Tremplin', 'Marche dessus : il te fait sauter vers le centre, par-dessus la lave et les pics (pas les balles).', 28], o: ['🌀', 'Portail', 'Ils marchent par deux : entre dans l\'un, tu ressors par l\'autre.', 26], x: ['📌', 'Pics', 'Des pics sortent du sol régulièrement. Ils brillent juste avant.', 36] };
const INVOC_AT = ['larve', 'tireur', 'kamikaze', 'tourelle', 'totem', 'poseur'];
const CATS_AT = { balles: 'Balles', zone: 'Zones', rayon: 'Rayons', corps: 'Corps à corps', terrain: 'Terrain', invoc: 'Créatures' };
const TRAITS_PTS = { cristaux: 1.15, dos: 1.12, carapace: 1.12, miroir: 1.12, regen: 1.08, souffle: 1.15, rage: 1.25, spectral: 1.08 };
// limites : seulement ce qui empêcherait le jeu de tourner
const LIM = { taille: [12, 220], pv: [1, 1e8], dmg: [0, 9999], vit: [.05, 6], dens: [.1, 5], tele: [.05, 10], repos: [0, 30], vdep: [0, 20], hue: [0, 359], tempo: [.1, 10], fcd: [.5, 60], v: [.1, 5], q: [.1, 4], a: [.1, 5], f: [0, 10], r: [0, 10], inset: [0, 270], vent: [0, 600], n: [1, 12], s: [1, 120], jpv: [1, 1e6], temps: [.05, 5], force: [.01, 1000], soin: [0, 1000] };
const borne = (v, k, def) => { v = +v; return Number.isFinite(v) ? clamp(v, LIM[k][0], LIM[k][1]) : def; };
const NIV_PTS = [[60, 'Promenade', '#7dffb0'], [130, 'Facile', '#7dffb0'], [260, 'Normal', '#ffe7a6'], [600, 'Difficile', '#ffb36b'], [1500, 'Cauchemar', '#ff7a6b'], [5000, 'Presque impossible', '#ff5aa8'], [Infinity, 'Folie pure', '#d08bff']];

const Atelier = {
  copie: null, pts: 0, ed: { o: 'corps', ph: 0, sel: -1, cat: 'balles', outil: 'p', taille: 40, page: 0, mode: 'ajout', sp: -1, so: 'forme' }, seule: null,
  get actif() { return G.mode === 'entrainement' && !!G.entr && !!G.entr.atelier && !Sas.actif; },
  // l = toutes les configurations, chacune à part ; i = celle qui est ouverte. Tout changement est gardé tout seul.
  S() {
    const s = Save.d.atelier = Save.d.atelier || { l: [], i: 0, rec: 0, v: 3 };
    if (s.v !== 3) { // anciennes sauvegardes : le brouillon devient une configuration comme les autres
      s.v = 3; const b = s.b; delete s.b; if (b && (b.touche || s.l.length) && !s.l.some(f => JSON.stringify(f.c) === JSON.stringify(b.c))) { s.l.push(b); s.i = s.l.length - 1; }
      for (const f of s.l) { const ok = f.ok && f.ok === this.signe(f.c); f.c = this.propre(f.c); f.ok = ok ? this.signe(f.c) : 0; delete f.touche; }
    }
    if (!s.prets) { s.prets = 1; const l = this.prets(); s.l.unshift(...l.map(c => ({ c }))); s.i = (s.i | 0) + l.length; } // trois combats tout faits, posés une seule fois (on peut les modifier ou les supprimer)
    s.i = clamp(s.i | 0, 0, Math.max(0, s.l.length - 1)); return s;
  },
  fiche() { const s = this.S(); if (!s.l.length) s.l.push({ c: this.neuf() }); return s.l[s.i]; },
  ajouter(c) { const S = this.S(); S.l.push({ c: this.propre(c) }); S.i = S.l.length - 1; this.razEd(); this.ed.page = 1e6; Save.write(); },
  razEd() { Object.assign(this.ed, { o: 'corps', ph: 0, sel: -1, cp: 0, mode: 'ajout', sp: -1, so: 'forme' }); },
  c() { return this.fiche().c; },
  fmt(n) { return Math.round(n).toLocaleString('fr-FR'); },
  att(id) { return { id, g: R.int(1, 1e6), v: 1, q: 1, a: 1, f: 1, r: 1 }; },

  // ---------- fabriquer, vérifier ----------
  depuis(def) {
    return this.propre({ nom: def.nom, esp: def.esp, look: '', hue: def.hue, seed: def.seed, taille: def.r, pv: Math.round(def.hpMax / 100) * 100, dmg: 24, vit: 1, dens: 1, tele: 1, repos: .8, mouv: def.mouv, vdep: 1, fatigue: true, traits: def.traits.slice(),
      phases: def.phases.map(p => ({ tempo: Math.round(p.tempo * 10) / 10, fond: p.fond ? p.fond.id : '', fcd: 6, cycle: p.cycle.filter(a => a.id !== 'invocation').map(a => this.att(a.id)) })), renf: [], salle: {}, j: {} });
  },
  neuf() { return this.depuis(this.brut('bourreau', 5, R.int(1, 2e9))); },
  brut(esp, salle, seed) { ESP_FORCE = esp; try { return _genAtelier(salle, seed, false, []); } finally { ESP_FORCE = null; } },
  hasard() {
    const c = this.depuis(this.brut(R.pick(ESP_TOUTES()), R.int(4, 30), R.int(1, 2e9))), ou = (p, v, d) => R() < p ? v() : d;
    c.vit = ou(.5, () => R.int(7, 16) / 10, 1); c.dens = ou(.5, () => R.int(7, 16) / 10, 1); c.tele = ou(.5, () => R.int(6, 13) / 10, 1); c.repos = R.int(2, 14) / 10; c.dmg = R.int(12, 45); c.taille = R.int(30, 95); c.pv = R.int(60, 220) * 100;
    c.salle.forme = ou(.3, () => 'cercle', 'rect'); c.salle.inset = ou(.3, () => R.int(20, 140), 0); c.salle.glace = R() < .15; c.salle.noir = R() < .12; c.salle.vent = ou(.15, () => 100, 0); c.salle.deco = R.int(-1, 5); c.salle.vive = ou(.25, () => R.pick(Object.keys(AV_TYPES)), '');
    for (let i = 0, n = ou(.5, () => R.int(2, 6), 0); i < n; i++) c.salle.obj.push({ t: R.pick(['p', 'p', 'p', 'l', 'l', 't', 'x']), x: R.range(.12, .88), y: R.range(.15, .7), r: R.int(28, 70) });
    if (R() < .3) c.renf.push({ t: R.pick(INVOC_AT), n: R.int(1, 3), s: R.int(8, 20) });
    return this.propre(c);
  },
  // Cauchemar, Presque impossible et Folie pure : jamais deux fois la même attaque dans tout le combat
  prets() {
    const o = (t, x, y, r) => ({ t, x, y, r }), coins = (t, r) => [o(t, .2, .28, r), o(t, .8, .28, r), o(t, .2, .72, r), o(t, .8, .72, r)];
    return [
      { nom: 'Morphéon', esp: 'spectre', hue: 268, seed: 6601, taille: 58, pv: 15000, dmg: 34, vit: 1.35, dens: 1.2, tele: .8, repos: .35, par: 12, tempo: 1.4, traits: ['rage'], salle: { deco: 4, piege: 'vitrail' }, salles: [null, { deco: 4, noir: true }, { forme: 'cercle', deco: 5, obj: [o('p', .4, .5, 34), o('p', .6, .5, 34)] }, { deco: 4, noir: true, etau: true }] },
      { nom: 'Vulkarion', esp: 'forgeron', look: 'v:colosse', hue: 18, seed: 6602, taille: 72, pv: 25000, dmg: 45, vit: 1.55, dens: 1.35, tele: .68, repos: .2, par: 16, tempo: 1.8, traits: ['rage', 'carapace'], salle: { deco: 3, piege: 'eruption' }, salles: [null, { deco: 3, obj: coins('l', 60) }, { deco: 1, obj: coins('x', 36).concat(o('p', .35, .5, 36), o('p', .65, .5, 36)) }, { deco: 3, forme: 'cercle' }, { deco: 3, noir: true, etau: true }] },
      { nom: 'Omnihilis', esp: 'chimere', look: 'v:dragon', hue: 312, seed: 6603, taille: 84, pv: 32000, dmg: 60, vit: 1.8, dens: 1.5, tele: .58, repos: .1, par: 16, tempo: 2.2, fatigue: false, traits: ['rage', 'carapace'], salle: { deco: 0, piege: 'dalles', vive: 'effondrement' }, salles: [null, { glace: true }, { deco: 2, obj: [o('o', .12, .2), o('o', .88, .8), o('l', .3, .5, 60), o('l', .7, .5, 60)] }, { deco: 5, vent: 110, obj: coins('p', 34) }, { deco: 3, obj: coins('l', 70).concat(o('t', .5, .9)) }, { deco: 4, noir: true, obj: coins('x', 36) }, { forme: 'cercle', noir: true, etau: true }] }
    ].map(m => {
      const g = RNG(m.seed), l = g.shuffle(Object.keys(ATK).filter(k => k !== 'invocation' && this.permise(k, m.esp)).sort()), c = Object.assign({}, m, { inedit: true, renf: [], j: {} });
      c.phases = m.salles.map(salle => { const cycle = []; let cat = ''; while (cycle.length < m.par && l.length) { let i = l.findIndex(k => ATK[k].cat !== cat); if (i < 0) i = 0; const id = l.splice(i, 1)[0]; cat = ATK[id].cat; cycle.push({ id, g: g.int(1, 1e6) }); } return { salle, tempo: m.tempo, fond: '', cycle }; });
      return this.propre(c);
    });
  },
  // tout ce qui vient d'une sauvegarde ou d'un code collé passe par ici
  propre(x) {
    x = x && typeof x === 'object' ? x : {}; const dans = (v, l, d) => l.includes(v) ? v : d, j = x.j || {}, tab = v => Array.isArray(v) ? v : [];
    const esp = dans(x.esp, ESP_TOUTES().concat(['chimere']), 'bourreau');
    const c = {
      nom: String(x.nom || 'Colosse').replace(/[<>&"`⟦⟧]/g, '').slice(0, 24), esp, look: dans(x.look, this.looks().map(l => l[0]), ''), seed: Math.abs(Math.floor(+x.seed)) || 1, hue: Math.round(borne(x.hue, 'hue', 0)),
      taille: Math.round(borne(x.taille, 'taille', 54)), pv: Math.round(borne(x.pv, 'pv', 12000)), dmg: borne(x.dmg, 'dmg', 24), vit: borne(x.vit, 'vit', 1), dens: borne(x.dens, 'dens', 1), tele: borne(x.tele, 'tele', 1), repos: borne(x.repos, 'repos', .8),
      mouv: dans(x.mouv, this.mouvs(esp).map(m => m[0]), ESPECES[esp].mouv || 'traqueur'), vdep: borne(x.vdep, 'vdep', 1), fatigue: x.fatigue !== false, inedit: !!x.inedit, temps: borne(x.temps, 'temps', 1), traits: Object.keys(TRAITS).filter(t => tab(x.traits).includes(t)),
      phases: tab(x.phases).slice(0, 8).map(p => ({ salle: p && p.salle ? this.saine(p.salle) : p && p.carte && !/^perso/.test(p.carte) ? this.saine(this.modele(p.carte, +x.seed || 1)) : null, tempo: borne(p && p.tempo, 'tempo', 1), fond: dans(p && p.fond, this.fonds(), ''), fcd: borne(p && p.fcd, 'fcd', 6),
        cycle: tab(p && p.cycle).filter(a => a && Object.prototype.hasOwnProperty.call(ATK, a.id) && this.permise(a.id, esp)).slice(0, 32).map(a => ({ id: a.id, g: Math.abs(Math.floor(+a.g)) || 1, v: borne(a.v, 'v', 1), q: borne(a.q, 'q', 1), a: borne(a.a, 'a', 1), f: borne(a.f, 'f', 1), r: borne(a.r, 'r', 1) })) })),
      renf: tab(x.renf).slice(0, 4).map(r => ({ t: dans(r && r.t, INVOC_AT, 'larve'), n: Math.round(borne(r && r.n, 'n', 2)), s: borne(r && r.s, 's', 12) })),
      salle: Object.assign(this.saine(x.salle), { piege: dans(x.salle && x.salle.piege, REGIONS.map(r => r.piege), ''), vive: dans(x.salle && x.salle.vive, Object.keys(AV_TYPES), '') }),
      j: { pv: Math.round(borne(j.pv, 'jpv', 100)), force: borne(j.force, 'force', 1), soin: borne(j.soin, 'soin', 0), p: dans(j.p, PRIM.map(a => a.id), ''), s: dans(j.s, SPEC.map(a => a.id), ''), t: dans(j.t, TAL.map(a => a.id), '') }
    };
    if (!c.phases.length) c.phases.push({ salle: null, tempo: 1, fond: '', fcd: 6, cycle: [] });
    return c;
  },
  saine(s) {
    s = s && typeof s === 'object' ? s : {};
    return { forme: s.forme === 'cercle' ? 'cercle' : 'rect', inset: Math.round(borne(s.inset, 'inset', 0)), glace: !!s.glace, noir: !!s.noir, vent: borne(s.vent, 'vent', 0), etau: !!s.etau, deco: [0, 1, 2, 3, 4, 5].includes(+s.deco) && s.deco !== null ? +s.deco : -1,
      obj: (Array.isArray(s.obj) ? s.obj : []).slice(0, 40).map(o => { const t = o && Object.prototype.hasOwnProperty.call(OBJ_AT, o.t) ? o.t : 'p'; return { t, x: clamp(+(o && o.x) || 0, 0, 1), y: clamp(+(o && o.y) || 0, 0, 1), r: OBJ_AT[t][3] || Math.round(clamp(+(o && o.r) || 40, 10, 200)) }; }) };
  },
  // les anciennes salles toutes faites, avec des places fixes (avant, elles changeaient à chaque combat)
  modele(carte, seed) {
    const g = RNG(seed), o = (t, x, y, r) => ({ t, x, y, r });
    return { cercle: { forme: 'cercle' }, glace: { glace: true }, tenebres: { noir: true }, etau: { etau: true }, vent: { vent: 105 }, piliers: { obj: [o('p', .22, .27, 38), o('p', .78, .27, 38), o('p', .22, .73, 38), o('p', .78, .73, 38)] },
      lave: { obj: [[.18, .3], [.82, .3], [.3, .72], [.72, .7]].map(([x, y]) => o('l', x + g.range(-.04, .04), y + g.range(-.05, .05), g.int(55, 80))) } }[carte] || {};
  },
  theme(s) { return s.glace ? 'glace' : s.deco >= 0 ? REGIONS[s.deco].theme : s.noir ? 'neant' : 'temple'; },
  salleDe(carte) { const c = this.cfg, i = +carte.slice(5); return carte.length > 5 && c.phases[i] && c.phases[i].salle || c.salle; },
  // la salle qu'on modifie : la commune, ou celle d'une phase
  base() { const c = this.c(), i = this.ed.sp; return i >= 0 && c.phases[i] && c.phases[i].salle ? 'phases.' + i + '.salle' : 'salle'; },
  salleC() { return this.lire(this.base()); },
  // les rares attaques qui ont besoin du corps de leur espèce
  permise(id, esp) { const l = ATK_CORPS[id]; return !l || l === esp; },
  fonds() { return Object.keys(ATK).filter(k => ['balles', 'zone', 'rayon', 'terrain'].includes(ATK[k].cat) && !ATK_CORPS[k]); },
  looks() { return [['', 'Celle de son espèce']].concat(ESP_TOUTES().filter(e => ESPECES[e].forme && e !== 'serpent').map(e => [e, nomMaj(ESPECES[e].nom)]), [['v:chevalier', 'Chevalier'], ['v:colosse', 'Colosse de métal'], ['v:kraken', 'Kraken'], ['v:dragon', 'Dragon'], ['v:scorpion', 'Scorpion']]); },
  mouvs(esp) { return esp === 'serpent' ? [['serpent', 'Rampant']] : [['aucun', 'Immobile'], ['ancre', 'Ancré'], ['centre', 'Central'], ['traqueur', 'Traqueur'], ['errant', 'Errant'], ['orbiteur', 'Orbiteur'], ['clignotant', 'Clignotant'], ['miroir', 'En miroir de toi']]; },
  def(c) {
    const o = this.brut(c.esp, 5, c.seed), D = { S: 1.1 * c.vit, C: c.dens, T: .95 * c.tele };
    const look = c.look.startsWith('v:') ? Object.assign({}, o.look, { style: c.look.slice(2) }) : c.look && ESPECES[c.look] ? Object.assign({}, ESPECES[c.look].forme) : ESPECES[c.esp].forme ? Object.assign({}, ESPECES[c.esp].forme) : o.look;
    return Object.assign(o, { nom: c.nom || 'Colosse', titre: ESPECES[c.esp].nom, hue: c.hue, col: hsl(c.hue, 100, 66), D, traits: c.traits.slice(), invoc: null, legendaire: false, hpMax: c.pv, r: c.taille, mouv: c.mouv, idle: c.repos, look,
      phases: c.phases.map((p, i) => ({ nom: NOMS_PHASES[Math.min(i, NOMS_PHASES.length - 1)], carte: p.salle ? 'perso' + i : 'perso', finale: false, tempo: p.tempo, fcd: p.fcd,
        cycle: p.cycle.map(a => ({ id: a.id, m: a, p: ATK[a.id].params(RNG(a.g), { S: D.S * a.v, C: D.C * a.q, T: D.T * a.a }, false) })), fond: p.fond ? { id: p.fond, p: ATK[p.fond].params(RNG(c.seed + i), D, true) } : null })) });
  },

  // ---------- les points : 100 = un combat normal, chaque réglage les multiplie ----------
  points(c) {
    const moy = (l, f) => l.length ? l.reduce((s, x) => s + f(x), 0) / l.length : 0, ph = c.phases, F = [];
    const atk = moy(ph, p => p.cycle.length ? moy(p.cycle, a => poids(a.id) / 2 * Math.pow(a.v, .7) * Math.pow(a.q, .6) * Math.pow(a.a, -.8) * Math.pow(Math.max(.05, a.f), .8)) : .04);
    const diff = new Set(ph.flatMap(p => p.cycle.map(a => a.id))).size;
    F.push(['Attaques choisies', atk], ['Variété des attaques', .8 + Math.min(1.2, .035 * diff)]);
    F.push(['Rythme', moy(ph, p => p.cycle.length ? 3.1 / (2 + (c.repos * moy(p.cycle, a => a.r) + .3) / p.tempo) : 1)]);
    F.push(['Attaques en même temps', moy(ph, p => p.fond ? 1 + .3 * poids(p.fond) / 2 * Math.min(3, 6 / p.fcd) : 1)]);
    F.push(['Vitesse', Math.pow(c.vit, .9)], ['Quantité', Math.pow(c.dens, .8)], ['Temps d\'annonce', Math.pow(Math.max(.15, c.tele), -1)]);
    const coups = c.j.pv / Math.max(.5, c.dmg); F.push(['Dégâts contre ta vie', c.dmg <= 0 ? .02 : Math.pow(4.2 / Math.max(.9, coups), .9)]);
    F.push(['Vitesse du jeu', Math.pow(c.temps, 1.1)]);
    F.push(['Soins', 1 / (1 + c.j.soin * 8 / Math.max(5, c.dmg))]);
    const duree = c.pv / Math.max(.01, c.j.force) / 140; F.push(['Durée du combat', Math.pow(clamp((c.fatigue ? Math.min(duree, 60 + Math.sqrt(duree) * 9) : duree) / 90, .005, 200), .7)]);
    F.push(['Mutations', c.traits.reduce((m, t) => m * (TRAITS_PTS[t] || 1.1), 1)]);
    F.push(['Taille et déplacement', Math.pow(c.taille / 54, .15) * (c.mouv === 'aucun' ? .92 : 1 + .05 * Math.min(5, c.vdep - 1))]);
    const s = c.salle, dur = s => (1 + s.inset / 270 * .8) * (s.forme === 'cercle' ? 1.06 : 1) * (s.glace ? 1.12 : 1) * (s.noir ? 1.12 : 1) * (1 + s.vent / 105 * .12) * (s.etau ? 1.18 : 1) * (1 + Math.min(1, s.obj.filter(o => o.t === 'l').reduce((a, o) => a + o.r * o.r * 3.14, 0) / 788000 * 1.6)) * (1 + s.obj.filter(o => o.t === 'x').length * .02);
    F.push(['Salle', moy(ph, p => dur(p.salle || s))], ['Dangers de la salle', (s.piege ? 1.12 : 1) * (s.vive ? 1.18 : 1)]);
    F.push(['Renforts', 1 + c.renf.reduce((a, r) => a + r.n / r.s * 1.2, 0)]);
    return { total: Math.max(1, Math.round(65 * F.reduce((m, f) => m * f[1], 1))), F };
  },
  // « Jamais deux fois la même attaque » : la suivante de la phase qu'on n'a pas encore vue, sinon une d'une autre phase
  inedite(b, cyc) {
    if (!this.actif || !this.cfg.inedit || this.seule) return null; const vu = b.vues = b.vues || new Set(), libre = l => l.find(a => !vu.has(a.id));
    let a = libre(cyc) || libre(b.def.phases.slice().reverse().flatMap(p => p.cycle)); if (!a) { vu.clear(); a = cyc[0]; } // il les a toutes montrées : on recommence
    vu.add(a.id); return a;
  },
  niveau(p) { return NIV_PTS.find(n => p < n[0]); },

  // ---------- jouer ----------
  lancer(seule) {
    const f = this.fiche(), c = JSON.parse(JSON.stringify(f.c)); this.arreterApercu();
    if (seule) { c.phases = [{ salle: null, tempo: 1, fond: '', fcd: 6, cycle: [seule] }]; c.pv = 1e7; c.traits = []; c.renf = []; c.j.soin = 1000; c.repos = 1; }
    this.seule = seule || null; this.pts = this.points(f.c).total; this.cfg = c;
    if (!this.copie) this.copie = JSON.stringify(Save.d);
    UI.cacher(); Input.clear();
    if (seule) Sas.cle = [c.j.p || (c.j.p = 'blaster'), c.j.s || (c.j.s = 'missiles'), c.j.t || (c.j.t = 'dash')].join('|'); // voir une attaque : on y va tout de suite
    const t = l => R.pick(l).id;
    G.lancerEntrainement({ atelier: 1, esp: c.esp, seed: c.seed, salle: 10, p: c.j.p || t(PRIM), s: c.j.s || t(SPEC), t: c.j.t || t(TAL) });
  },
  finir() { ANNONCE_MIN = .6; ANNONCE_RAYON = .65; if (this.copie) { rendreBulle(this.copie); this.copie = null; Save.write(); } if (G.entr) G.entr.atelier = 0; G.mode = 'normal'; G.succesFile = []; calcStats(); },
  apresEntree() {
    const c = this.cfg, k = Math.min(1, c.tele); ANNONCE_MIN = .6 * k; ANNONCE_RAYON = .65 * k; G.dmgE = c.dmg; for (const p of Coop.actif() ? Coop.tous() : [G.p]) if (p) p.hp = p.hpMax = c.j.pv;
    this.rT = c.renf.map(r => r.s * .5 + 1); if (this.seule) G.boss.intro = .6;
  },
  tic(dt) {
    const c = this.cfg, b = G.boss; if (G.etat !== 'combat' || !b || b.mort) return;
    if (c.j.soin) for (const p of Coop.actif() ? Coop.tous() : [G.p]) if (p && p.hp > 0 && !p.ko) p.hp = Math.min(p.hpMax, p.hp + c.j.soin * dt);
    if (b.intro > 0) return;
    c.renf.forEach((r, i) => { this.rT[i] -= dt; if (this.rT[i] > 0) return; this.rT[i] = r.s; for (let k = 0; k < r.n && G.minions.length < 40; k++) { const pt = Arene.pointAuHasard(30, 220); G.invoquer(r.t, pt.x, pt.y); } });
  },
  // la salle dessinée à la main
  // le vrai sol, peint une seule fois : même sur un appareil lent, on retrouve la salle du plan
  solFixe(c) {
    const cle = [Decor.themeActif(), G.def.hue, Arene.kind, Arene.base, Arene.version].join('|');
    if (this.fixeCle !== cle) { const ts = texteSol(), m = ts.monde || { x: 0, y: 0, w: W, h: H }, f = this.fixe = document.createElement('canvas'); f.width = AR.w; f.height = AR.h; f.getContext('2d').drawImage(ts, m.x - AR.x, m.y - AR.y, m.w, m.h); this.fixeCle = cle; }
    c.drawImage(this.fixe, AR.x, AR.y);
  },
  graine(c) { return 1e6 + hashNum((c.seed | 0) + 7) % 1e6; }, // un numéro de sol propre à chaque configuration : mêmes dalles, mêmes fissures à chaque combat, et sur le plan
  objets(s) {
    const l = [], P = s.obj.filter(o => o.t === 'o' && Arene.dedans(AR.x + o.x * AR.w, AR.y + o.y * AR.h, 0)); let n = 0;
    for (const o of s.obj) {
      const x = AR.x + o.x * AR.w, y = AR.y + o.y * AR.h; if (!Arene.dedans(x, y, 0)) continue;
      if (o.t === 't') l.push({ kind: 'tremplin', x, y, r: 28, a: ang(x, y, CX, CY), cd: 0 });
      if (o.t === 'x') l.push({ kind: 'piege', x, y, r: 36, per: 3.2, off: n++ * .8 % 3.2, vie: 0, t: 0 });
    }
    for (let i = 0; i + 1 < P.length; i += 2) { const [A, B] = [P[i], P[i + 1]].map((o, k) => ({ kind: 'portail', x: AR.x + o.x * AR.w, y: AR.y + o.y * AR.h, r: 26, cd: 0, teinte: (k ? 290 : 190) + i * 35 })); A.lien = B; B.lien = A; l.push(A, B); }
    return l;
  },
  appliquerSalle(s) {
    Arene.kind = s.forme === 'cercle' ? 'cercle' : 'rect'; Arene.piliers = []; Arene.lave = []; Decor.theme = this.theme(s);
    Arene.glace = s.glace; Arene.noir = s.noir; Arene.vent = s.vent ? { a: 0, f: s.vent, t: 5 } : null; Arene.base = s.inset; Arene.insetMax = s.etau ? Math.min(300, s.inset + 150) : s.inset;
    Arene.inset = s.etau ? clamp(Arene.inset, s.inset, Arene.insetMax) : s.inset;
    for (const o of s.obj) { const x = AR.x + o.x * AR.w, y = AR.y + o.y * AR.h; if ((o.t === 'p' || o.t === 'l') && Arene.dedans(x, y, 0)) Arene[o.t === 'p' ? 'piliers' : 'lave'].push({ x, y, r: o.r }); }
    Arene.objets = this.objets(s); Arene.version = this.graine(this.cfg);
    for (const p of Coop.actif() ? Coop.tous() : [G.p]) if (p) { Arene.sortirPiliers(p, p.r); Arene.contenir(p, p.r); }
  },
  victoire() {
    if (this.seule) return; const f = this.fiche(), S = this.S(), avant = S.rec || 0; f.ok = this.signe(f.c); if (this.pts > avant) { S.rec = this.pts; S.recNom = f.c.nom; this.nouveauRec = true; } else this.nouveauRec = false; Save.write();
  },
  signe(c) { return hashStr(JSON.stringify(c)); },
  fin() {
    if (this.seule) return this.ouvrir('attaques');
    const n = this.niveau(this.pts), g = Groupe.montrable(); G.etat = 'atelierFin';
    UI.montrer(`<div class="panneau court at-fin ${g ? 'haut' : ''}"><h2>${T2('Colosse vaincu')}</h2><div class="at-gros" style="--c:${n[2]}">${this.fmt(this.pts)} <small>points</small></div><p class="mini centre">${T2(n[1])}${this.nouveauRec ? ' · ' + T2('ton meilleur score !') : ' · ' + T2('ton meilleur :') + ' ' + this.fmt(this.S().rec || 0)}</p>
      <div class="rang"><button class="jouer-petit" data-a="atelierEncore" data-def>↻ ${T2('Rejouer')}</button><button data-a="atelier" data-echap>🔧 ${T2('Modifier')}</button><button data-a="atelierListe">📚 ${T2('Mes colosses')}</button><button data-a="quitter">🏠 ${T2('Menu')}</button></div></div>`);
    Reseau.annoncer();
  },

  // ---------- l'éditeur ----------
  poser() { if (Sas.actif) Sas.quitter(false); this.finir(); UI.cacher(); G.etat = 'menu'; G.boss = null; Sas.cle = ''; this.seule = null; Musique.jouer(MUS.menu); Musique.baisser(1); this.S(); },
  ouvrir(o) { this.poser(); if (o) this.ed.o = o; const f = this.fiche(); f.c = this.propre(f.c); Save.write(); UI.retour = () => this.accueil(); this.dessiner(); Reseau.annoncer(); },
  modifier(i) { this.S().i = i; this.razEd(); this.ouvrir('corps'); },
  jouer(i) { this.S().i = i; this.razEd(); const f = this.fiche(); f.c = this.propre(f.c); this.lancer(); },
  lire(k) { return k.split('.').reduce((o, x) => o[x], this.c()); },
  ecrire(k, v) { const t = k.split('.'), d = t.pop(); t.reduce((o, x) => o[x], this.c())[d] = v; this.change(); },
  change() { clearTimeout(this.sT); this.sT = setTimeout(() => Save.write(), 300); this.majPoints(); },
  majPoints() {
    const p = this.points(this.c()), n = this.niveau(p.total), e = document.querySelector('.at-pts'); if (!e) return;
    e.style.setProperty('--c', n[2]); e.innerHTML = `<b>${this.fmt(p.total)}</b> ${T2('points')}<small>${T2(n[1])}</small>`;
  },
  // un réglage : curseur + case où écrire le nombre exact
  num(k, nom, lim, min, max, pas, aide, log) {
    const v = this.lire(k), pos = log ? Math.log(clamp(v, min, max) / min) / Math.log(max / min) * 1000 : v;
    return `<div class="at-num"><button class="at-q" data-q="${k}" data-qn="${nom}">${T2(nom)}</button><input type="range" data-r="${k}" data-lim="${lim}" ${log ? `data-log="${min},${max}" min="0" max="1000" step="1"` : `min="${min}" max="${max}" step="${pas}"`} value="${pos}"><input type="number" data-nb="${k}" data-lim="${lim}" min="${LIM[lim][0]}" max="${LIM[lim][1]}" step="any" value="${+v.toFixed(3)}"></div>`;
  },
  choix(k, nom, l) { this.opts[k] = { nom, l }; const v = String(this.lire(k)), o = l.find(x => String(x[0]) === v) || l[0]; return `<div class="at-num ch"><button class="at-q" data-pk="${k}">${T2(nom)}</button><button class="at-choix" data-pk="${k}"><span>${T2(o[1])}</span><i>▾</i></button></div>`; },
  coche(k, nom) { return `<div class="at-coche ${this.lire(k) ? 'actif' : ''}"><button class="at-case" data-c="${k}" aria-label="${T2(nom)}"><i></i></button><button class="at-q" data-qc="${k}" data-qn="${nom}">${T2(nom)}</button></div>`; },
  opts: {},

  // ---------- fenêtres de détails ----------
  fermer() { Input.p = {}; if (this.fen) { this.fen.remove(); this.fen = null; if (this.ed.o === 'corps') this.neufApercu(); } },
  fenetre(o) {
    this.fermer(); const p = document.querySelector('.panneau.atelier'); if (!p) return null;
    const d = document.createElement('div'); d.className = 'at-fond'; const B = (o.boutons || []).filter(Boolean);
    d.innerHTML = `<div class="at-fen ${o.classe || ''}"><div class="at-ft">${o.ico ? `<span class="ga-ico">${o.ico}</span>` : ''}<h2>${o.titre}</h2><button class="at-x" title="${T2('Fermer')}">✕</button></div><div class="at-fc">${o.html || ''}</div>${B.length ? `<div class="rang">${B.map((b, i) => `<button data-fb="${i}" class="${b[2] ? 'jouer-petit' : ''}">${b[0]}</button>`).join('')}</div>` : ''}</div>`;
    d.addEventListener('click', e => { e.stopPropagation(); if (e.target === d) this.fermer(); });
    d.querySelector('.at-x').addEventListener('click', () => { Son.play('clic'); this.fermer(); });
    d.querySelectorAll('[data-fb]').forEach(b => b.addEventListener('click', () => { Son.play('clic'); const r = B[+b.dataset.fb]; if (r[3]) return r[1](b); this.fermer(); r[1](b); }));
    p.appendChild(d); this.fen = d; this.habiller(d); return d;
  },
  habiller(e) { try { iconiser(e); if (typeof Langue !== 'undefined' && Langue.en && Langue.dom) Langue.dom(e); } catch (x) { } },
  aide(k, nom) {
    const g = k.replace(/\.\d+/g, '').replace('phases.salle', 'salle'), v = this.lire(k), pc = typeof v === 'number' ? `<p class="at-val">${T2('Ton réglage :')} <b>${String(+v.toFixed(3)).replace('.', ',')}</b></p>` : '';
    this.fenetre({ ico: 'ⓘ', titre: T2(nom), html: `<p>${T2(AIDE_AT[g] || '')}</p>${pc}` });
  },
  aideCoche(k, nom) { const v = this.lire(k); this.fenetre({ ico: 'ⓘ', titre: T2(nom), html: `<p>${T2(AIDE_AT[k.replace(/^phases\.\d+\./, '')] || '')}</p>`, boutons: [[v ? T2('Désactiver') : T2('Activer'), () => { this.ecrire(k, !v); this.dessiner(); }, 1]] }); },
  aideTrait(t) { const c = this.c(), i = c.traits.indexOf(t), T = TRAITS[t]; this.fenetre({ ico: T.ico, titre: T2(T.nom), html: `<p>${T2(T.desc)}</p><p class="at-val">${T2('Difficulté')} : <b>×${String(TRAITS_PTS[t] || 1.1).replace('.', ',')}</b></p>`, boutons: [[i < 0 ? T2('Ajouter') : T2('Retirer'), () => { if (i < 0) c.traits.push(t); else c.traits.splice(i, 1); this.change(); this.dessiner(); }, 1]] }); },
  htmlAtk(id) { const n = clamp(Math.round(poids(id)), 1, 3); return `<p>${T2(ATK[id].conseil || '')}</p><p class="at-val">${T2(CATS_AT[ATK[id].cat] || '')} · ${T2('Difficulté')} : <b>${T2(['', 'légère', 'moyenne', 'lourde'][n])}</b></p>`; },
  aideAtk(id) { this.fenetre({ ico: '⚔', titre: ATK[id].nom, html: this.htmlAtk(id), boutons: [['＋ ' + T2('Ajouter à la phase'), () => this.ajouterAtk(id), 1], ['▶ ' + T2('Voir cette attaque'), () => this.lancer(this.att(id))]] }); },
  ajouterAtk(id) { const p = this.c().phases[this.ed.ph]; if (p.cycle.length >= 32) return; p.cycle.push(this.att(id)); this.ed.cp = 99; this.ed.sel = -1; this.change(); this.dessiner(); },
  // ce que fait un choix : [icône, explication]
  detail(k, v) {
    const g = k.replace(/\.\d+/g, '').replace('phases.salle', 'salle'), P = x => `<p>${T2(x)}</p>`; if (/^j\.[pst]$/.test(g)) {
      if (!v) return ['🎲', P('Tirée au sort à chaque lancement, la même pour tout le monde.')]; const a = trouveArme(g[2], v);
      return [`⟦${icoCle(a.ico)}⟧`, `<p>${a.desc}</p>${a.rech ? `<p class="at-val">${T2('Recharge')} : <b>${String(a.rech).replace('.', ',')} s</b></p>` : ''}`];
    }
    if (g === 'esp') return ['', P(ESPECES[v].meca || '')];
    if (g === 'look') return ['', P('Change seulement son dessin : ses attaques et sa mécanique restent celles de son espèce.')];
    if (g === 'mouv') return ['👣', P(AIDE_MOUV[v] || '')];
    if (g === 'salle.deco') return ['🖼', P(+v < 0 ? 'Une arène simple, sans décor particulier.' : 'Change seulement le décor. Le piège se choisit à part.')];
    if (g === 'salle.piege') { const r = REGIONS.find(x => x.piege === v); return ['⚠', P(r ? r.pdesc : 'Aucun piège dans la salle.')]; }
    if (g === 'salle.vive') return [v ? AV_TYPES[v].ico : '✕', P(v ? AV_TYPES[v].desc : 'La salle ne change pas pendant le combat.')];
    if (g === 'salle.forme') return ['⬛', P(v === 'cercle' ? CARTES.cercle.desc : CARTES.normale.desc)];
    if (g === 'phases.fond') return ['⚔', v ? this.htmlAtk(v) : P('Aucune attaque ne se superpose : c\'est plus simple à lire.')];
    if (g === 'renf.t') return ['👾', P(INVOC[v].desc) + `<p class="at-val">${T2('Points de vie')} : <b>${INVOC[v].hp}</b></p>`];
    return ['', ''];
  },
  // liste d'options : on clique pour voir ce que fait chacune, puis on choisit
  choisir(k) {
    const o = this.opts[k], arme = /^j\./.test(k), image = k === 'esp' || k === 'look', par = 24, n = Math.ceil(o.l.length / par); let v = this.lire(k), pg = Math.max(0, Math.floor(o.l.findIndex(x => String(x[0]) === String(v)) / par));
    const fin = () => { this.ecrire(k, v); if (k === 'esp') this.fiche().c = this.propre(this.c()); this.change(); this.fermer(); this.dessiner(); };
    const d = this.fenetre({ titre: T2(o.nom), classe: 'large', html: `<div class="at-pick"><div class="at-pl"></div><div class="at-pd"></div></div>` }); if (!d) return; this.arreterApercu();
    const G1 = d.querySelector('.at-pl'), D1 = d.querySelector('.at-pd');
    const voir = () => {
      const x = o.l.find(y => String(y[0]) === String(v)) || o.l[0], [ico, h] = this.detail(k, v);
      D1.innerHTML = `${image ? '<canvas width="300" height="270"></canvas>' : `<span class="ga-ico">${ico}</span>`}<h3>${T2(x[1])}</h3>${h}<button class="jouer-petit at-ok">✔ ${T2('Choisir')}</button>`; this.habiller(D1);
      D1.querySelector('.at-ok').addEventListener('click', () => { Son.play('clic'); fin(); });
      if (image) this.apercu(D1.querySelector('canvas'), Object.assign({}, this.c(), { [k]: v }));
    };
    const liste = () => {
      G1.innerHTML = `<div class="at-pg ${arme ? 'armes' : ''}">${o.l.slice(pg * par, pg * par + par).map(([a, b]) => `<button data-v="${a}" class="${String(a) === String(v) ? 'actif' : ''}">${arme ? `<span class="ga-ico">${a ? `⟦${icoCle(trouveArme(k[2], a).ico)}⟧` : '🎲'}</span>` : ''}<span>${T2(b)}</span></button>`).join('')}</div>${n > 1 ? `<div class="rang at-pages"><button data-p="-1" ${pg ? '' : 'disabled'}>◂</button><span>${pg + 1} / ${n}</span><button data-p="1" ${pg < n - 1 ? '' : 'disabled'}>▸</button></div>` : ''}`; this.habiller(G1);
      G1.querySelectorAll('[data-v]').forEach(b => { b.addEventListener('click', () => { Son.play('clic'); v = typeof o.l[0][0] === 'number' ? +b.dataset.v : b.dataset.v; G1.querySelectorAll('.actif').forEach(x => x.classList.remove('actif')); b.classList.add('actif'); voir(); }); b.addEventListener('dblclick', fin); });
      G1.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { Son.play('clic'); pg += +b.dataset.p; liste(); }));
    };
    liste(); voir();
  },
  dessiner() {
    const c = this.c(), O = [['corps', '👹 ' + T2('Colosse')], ['force', '💪 ' + T2('Force')], ['attaques', '⚔ ' + T2('Attaques')], ['salle', '🏛 ' + T2('Salle')], ['joueurs', '🛡 ' + T2('Armes et règles')]]; if (!O.some(x => x[0] === this.ed.o)) this.ed.o = 'corps'; const o = this.ed.o; this.fen = null; this.opts = {};
    this.arreterApercu();
    UI.montrer(`<div class="panneau atelier"><div class="at-tete"><button data-a="atelierListe" data-echap>← ${T2('Mes colosses')}</button><input class="at-nom" maxlength="24" spellcheck="false" autocomplete="off" value="${c.nom}" title="${T2('Le nom de ton colosse')}"><button class="at-save">✔ ${T2('Gardé')}</button><button class="at-pts" title="${T2('Clique pour voir d\'où viennent les points')}"></button><button class="jouer-petit at-go" data-def>▶ ${T2('Combattre')}</button></div>
      <div class="onglets at-ong">${O.map(([k, n]) => `<button data-o="${k}" class="${k === o ? 'actif' : ''}">${n}</button>`).join('')}</div><div class="at-corps">${this['html_' + o]()}</div></div>`, 'fond');
    const e = UI.el, q = s => e.querySelector(s), qa = (s, f) => e.querySelectorAll(s).forEach(f), clic = (s, f) => qa(s, b => b.addEventListener('click', ev => { ev.stopPropagation(); Son.init(); Son.play('clic'); b.blur(); f(b); }));
    try { iconiser(e); if (typeof Langue !== 'undefined' && Langue.dom) Langue.dom(e); } catch (x) { }
    q('.at-nom').addEventListener('input', x => this.ecrire('nom', x.target.value.replace(/[<>&"`⟦⟧]/g, '').slice(0, 24)));
    qa('input', x => x.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') x.blur(); }));
    clic('.at-pts', () => this.voirPoints());
    clic('.at-go', () => this.lancer());
    clic('.at-save', () => this.fenetre({ ico: '💾', titre: T2('Gardé tout seul'), html: `<p>${T2('Chaque changement est enregistré tout de suite. Ce combat reste dans « Mes colosses », à part des autres : tu peux le rejouer ou le modifier quand tu veux.')}</p>` }));
    clic('[data-q]', b => this.aide(b.dataset.q, b.dataset.qn)); clic('[data-qc]', b => this.aideCoche(b.dataset.qc, b.dataset.qn)); clic('[data-pk]', b => this.choisir(b.dataset.pk));
    clic('.at-ong [data-o]', b => { this.ed.o = b.dataset.o; this.dessiner(); });
    const touche = () => { }, remplir = r => r.style.setProperty('--rempli', ((r.value - r.min) / (r.max - r.min) * 100) + '%'), tous = () => qa('input[type=range]', remplir);
    e.querySelector('.at-corps').addEventListener('input', tous); e.querySelector('.at-corps').addEventListener('change', tous); setTimeout(tous, 0);
    qa('[data-r]', x => x.addEventListener('input', () => { touche(); let v = +x.value; if (x.dataset.log) { const [a, b] = x.dataset.log.split(',').map(Number); v = a * Math.pow(b / a, v / 1000); v = +v.toPrecision(2); } this.ecrire(x.dataset.r, v); const n = q(`[data-nb="${x.dataset.r}"]`); if (n) n.value = +v.toFixed(3); this.apres(x.dataset.r); }));
    qa('[data-nb]', x => x.addEventListener('change', () => { touche(); const v = borne(x.value, x.dataset.lim, this.lire(x.dataset.nb)); x.value = +v.toFixed(3); this.ecrire(x.dataset.nb, v); const r = q(`[data-r="${x.dataset.nb}"]`); if (r) { if (r.dataset.log) { const [a, b] = r.dataset.log.split(',').map(Number); r.value = Math.log(clamp(v, a, b) / a) / Math.log(b / a) * 1000; } else r.value = v; } this.apres(x.dataset.nb); }));
    clic('[data-c]', b => { touche(); const v = !this.lire(b.dataset.c); this.ecrire(b.dataset.c, v); b.parentNode.classList.toggle('actif', v); this.apres(b.dataset.c); });
    this['lier_' + o] && this['lier_' + o](e, clic, touche);
    this.majPoints();
  },
  apres(k) { if (k.includes('salle')) this.plan(); else if (/^(hue|look|taille|esp|traits)/.test(k)) this.neufApercu(); },

  // --- Colosse
  html_corps() {
    const c = this.c();
    return `<div class="at-deux"><div class="at-vue"><canvas data-pk="esp" width="420" height="300"></canvas><p>${T2(ESPECES[c.esp].meca || '')}</p></div>
      <div class="at-liste">${this.choix('esp', 'Espèce', this.especes())}${this.choix('look', 'Apparence', this.looks())}${this.num('hue', 'Couleur', 'hue', 0, 359, 1)}${this.num('taille', 'Taille', 'taille', 20, 160, 1)}${this.choix('mouv', 'Déplacement', this.mouvs(c.esp))}${this.num('vdep', 'Vitesse de déplacement', 'vdep', 0, 5, .1)}</div></div>`;
  },
  lier_corps() { this.neufApercu(); },
  html_force() {
    const c = this.c();
    return `<div class="at-col2"><div class="at-liste"><h3>${T2('Ses chiffres')}</h3>${this.num('pv', 'Points de vie', 'pv', 500, 500000, 1, '', 1)}${this.num('dmg', 'Dégâts par coup', 'dmg', 0, 200, 1)}${this.num('vit', 'Vitesse des attaques', 'vit', .3, 3, .05)}${this.num('dens', 'Quantité de balles', 'dens', .3, 3, .05)}${this.num('tele', 'Temps d\'annonce', 'tele', .3, 3, .05)}${this.num('repos', 'Repos entre attaques (s)', 'repos', 0, 4, .1)}${this.coche('inedit', 'Jamais deux fois la même attaque')}</div>
      <div class="at-liste"><h3>${T2('Mutations')}</h3>${Object.entries(TRAITS).map(([k, t]) => `<div class="at-coche ${c.traits.includes(k) ? 'actif' : ''}"><button class="at-case" data-t="${k}" aria-label="${T2(t.nom)}"><i></i></button><button class="at-q" data-qt="${k}">${t.ico} ${T2(t.nom)}</button></div>`).join('')}${this.coche('fatigue', 'S\'épuise après 1 min 30')}</div></div>`;
  },
  lier_force(e, clic) { clic('[data-t]', b => { const c = this.c(), t = b.dataset.t, i = c.traits.indexOf(t); if (i < 0) c.traits.push(t); else c.traits.splice(i, 1); b.parentNode.classList.toggle('actif', i < 0); this.change(); }); clic('[data-qt]', b => this.aideTrait(b.dataset.qt)); },
  arreterApercu() { cancelAnimationFrame(this.raf); this.raf = 0; },
  neufApercu() {
    if (this.fen) return; this.apercu(document.querySelector('.at-vue canvas'), this.c()); },
  apercu(cv, c) {
    this.arreterApercu(); if (!cv) return; let b; try { b = creerBoss(this.def(this.propre(JSON.parse(JSON.stringify(c))))); b.intro = 0; b.idle = 9; if (b.esp.init) b.esp.init(b); } catch (e) { console.warn('aperçu', e); return; }
    const x = cv.getContext('2d'), k = Math.min(1.5, 118 / (b.r * 1.7)); let av = 0;
    const pas = t => { if (!cv.isConnected) return; this.raf = requestAnimationFrame(pas); if (t - av < 40) return; av = t; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(k, 0, 0, k, cv.width / 2, cv.height / 2 + 5); b.x = 0; b.y = 0; const d = G.def, g = G.boss; G.def = b.def; G.boss = b; x.save(); try { dessinerBoss(x, b); } catch (e) { } x.restore(); G.def = d; G.boss = g; };
    this.raf = requestAnimationFrame(pas);
  },

  // une image fixe du colosse (cartes de la liste, plan de la salle)
  image(c, w, h, k) {
    const cle = [c.esp, c.look, c.hue, c.taille, c.seed, w, h, k].join('|'); this.img = this.img || new Map(); if (this.img.has(cle)) return this.img.get(cle);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const d = G.def, g = G.boss;
    try { const b = creerBoss(this.def(c)), x = cv.getContext('2d'), z = k || Math.min(1.5, h * .43 / (b.r * 1.7)); b.intro = 0; b.idle = 9; if (b.esp.init) b.esp.init(b); b.x = b.y = 0; b.alpha = 1; b.spectral = 0; G.def = b.def; G.boss = b; x.setTransform(z, 0, 0, z, w / 2, h / 2); dessinerBoss(x, b); } catch (e) { console.warn('image', e); }
    G.def = d; G.boss = g; if (this.img.size > 60) this.img.clear(); this.img.set(cle, cv); return cv;
  },

  // --- Attaques : à gauche l'ordre, à droite ce qu'on règle
  html_attaques() {
    const c = this.c(), E = this.ed; E.ph = clamp(E.ph, 0, c.phases.length - 1); const p = c.phases[E.ph], par = 7; if (E.sel >= p.cycle.length) E.sel = -1;
    const cn = Math.ceil(p.cycle.length / par); if (E.sel >= 0) E.cp = Math.floor(E.sel / par); E.cp = clamp(E.cp || 0, 0, Math.max(0, cn - 1));
    return `<div class="at-atk"><div class="at-gauche"><div class="at-phases">${c.phases.map((q, i) => `<button data-ph="${i}" class="${i === E.ph ? 'actif' : ''}">${c.phases.length < 5 ? T2('Phase') + ' ' : ''}${i + 1}</button>`).join('')}${c.phases.length < 8 ? `<button class="at-plus" title="${T2('Ajouter une phase (copie de celle-ci)')}">＋</button>` : ''}</div>
        <p class="mini">${T2('Dans cet ordre, en boucle :')}</p>
        <div class="at-ordre">${p.cycle.map((a, i) => i < E.cp * par || i >= E.cp * par + par ? '' : `<button data-i="${i}" class="${i === E.sel ? 'actif' : ''}"><i>${i + 1}</i>${ATK[a.id].nom}</button>`).join('') || `<em>${T2('Aucune attaque : ajoute-en une à droite.')}</em>`}</div>
        ${cn > 1 ? `<div class="rang at-pages"><button data-cp="-1" ${E.cp ? '' : 'disabled'}>◂</button><span>${E.cp + 1} / ${cn}</span><button data-cp="1" ${E.cp < cn - 1 ? '' : 'disabled'}>▸</button></div>` : ''}
        <div class="at-bas"><button class="at-m ${E.sel < 0 && E.mode === 'ajout' ? 'actif' : ''}" data-m="ajout">＋ ${T2('Ajouter une attaque')}</button><button class="at-m ${E.sel < 0 && E.mode === 'phase' ? 'actif' : ''}" data-m="phase">⚙ ${T2('Réglages de la phase')}</button></div></div>
      <div class="at-droite">${E.sel >= 0 ? this.htmlAttaque(p.cycle[E.sel], 'phases.' + E.ph + '.cycle.' + E.sel) : E.mode === 'phase' ? this.htmlPhase(p, 'phases.' + E.ph) : this.htmlCata(c)}</div></div>`;
  },
  htmlCata(c) {
    const E = this.ed, par = 24, l = Object.keys(ATK).filter(k => ATK[k].cat === E.cat && this.permise(k, c.esp) && k !== 'invocation'), n = Math.ceil(l.length / par); E.cg = clamp(E.cg || 0, 0, n - 1);
    return `<div class="onglets at-cats">${Object.entries(CATS_AT).map(([k, v]) => `<button data-cat="${k}" class="${k === E.cat ? 'actif' : ''}">${T2(v)}</button>`).join('')}</div>
      <div class="at-cata">${l.slice(E.cg * par, E.cg * par + par).map(k => `<div><button data-at="${k}">${ATK[k].nom}</button><button data-add="${k}" title="${T2('Ajouter à la phase')}">＋</button></div>`).join('')}</div>${n > 1 ? `<div class="rang at-pages"><button data-cg="-1" ${E.cg ? '' : 'disabled'}>◂</button><span>${E.cg + 1} / ${n}</span><button data-cg="1" ${E.cg < n - 1 ? '' : 'disabled'}>▸</button></div>` : ''}`;
  },
  htmlPhase(p, P) {
    const c = this.c();
    return `<div class="at-une"><h3>${T2('Phase')} ${this.ed.ph + 1}</h3><div class="at-liste">${this.num(P + '.tempo', 'Rythme', 'tempo', .3, 4, .1)}${this.choix(P + '.fond', 'En même temps', [['', 'Rien']].concat(this.fonds().map(k => [k, ATK[k].nom]).sort((a, b) => a[1].localeCompare(b[1]))))}${p.fond ? this.num(P + '.fcd', 'Toutes les (s)', 'fcd', .5, 20, .5) : ''}</div>
      <div class="rang"><button class="at-vers">🏛 ${T2(p.salle ? 'Modifier la salle de cette phase' : 'Donner une autre salle à cette phase')}</button>${c.phases.length > 1 ? `<button class="at-moins">✕ ${T2('Retirer cette phase')}</button>` : ''}</div></div>`;
  },
  htmlAttaque(a, P) {
    return `<div class="at-une"><h3>${ATK[a.id].nom}</h3><p>${T2(ATK[a.id].conseil || '')}</p><div class="at-col2">${this.num(P + '.v', 'Vitesse', 'v', .2, 3, .05)}${this.num(P + '.q', 'Quantité', 'q', .2, 3, .05)}${this.num(P + '.a', 'Temps d\'annonce', 'a', .2, 3, .05)}${this.num(P + '.f', 'Dégâts', 'f', 0, 5, .1)}${this.num(P + '.r', 'Repos après', 'r', 0, 5, .1)}</div>
      <div class="rang"><button data-act="voir" class="jouer-petit">▶ ${T2('Voir cette attaque')}</button><button data-act="autre" title="${T2('Même attaque, disposée autrement')}">🎲 ${T2('Autre version')}</button><button data-act="g">↑ ${T2('Avant')}</button><button data-act="d">↓ ${T2('Après')}</button><button data-act="double">＋ ${T2('Dupliquer')}</button><button data-act="ret">✕ ${T2('Retirer')}</button><button data-act="ok">✔ ${T2('Terminé')}</button></div></div>`;
  },
  lier_attaques(e, clic, touche) {
    const E = this.ed, c = this.c(), p = c.phases[E.ph], re = () => { touche(); this.change(); this.dessiner(); };
    clic('[data-ph]', b => { E.ph = +b.dataset.ph; E.sel = -1; this.dessiner(); });
    clic('.at-plus', () => { c.phases.splice(E.ph + 1, 0, JSON.parse(JSON.stringify(p))); E.ph++; E.sel = -1; re(); });
    clic('.at-moins', () => { c.phases.splice(E.ph, 1); E.ph = Math.max(0, E.ph - 1); E.sel = -1; re(); });
    clic('[data-cp]', b => { E.cp += +b.dataset.cp; E.sel = -1; this.dessiner(); });
    clic('[data-m]', b => { E.mode = b.dataset.m; E.sel = -1; this.dessiner(); });
    clic('.at-vers', () => { if (!p.salle) { p.salle = this.saine(JSON.parse(JSON.stringify(c.salle))); this.change(); } E.sp = E.ph; E.o = 'salle'; this.dessiner(); });
    clic('[data-cat]', b => { E.cat = b.dataset.cat; E.cg = 0; this.dessiner(); });
    clic('[data-cg]', b => { E.cg += +b.dataset.cg; this.dessiner(); });
    clic('[data-add]', b => this.ajouterAtk(b.dataset.add)); clic('[data-at]', b => this.aideAtk(b.dataset.at));
    clic('[data-i]', b => { const i = +b.dataset.i; E.sel = E.sel === i ? -1 : i; this.dessiner(); });
    clic('[data-act]', b => {
      const i = E.sel, a = p.cycle[i], L = p.cycle; if (!a) return;
      switch (b.dataset.act) {
        case 'voir': Save.write(); return this.lancer(JSON.parse(JSON.stringify(a)));
        case 'autre': a.g = R.int(1, 1e6); re(); return this.lancer(JSON.parse(JSON.stringify(a)));
        case 'g': if (i > 0) { L.splice(i, 1); L.splice(i - 1, 0, a); E.sel--; } break;
        case 'd': if (i < L.length - 1) { L.splice(i, 1); L.splice(i + 1, 0, a); E.sel++; } break;
        case 'double': if (L.length < 32) L.splice(i + 1, 0, Object.assign({}, a)); break;
        case 'ret': L.splice(i, 1); E.sel = -1; break;
        case 'ok': E.sel = -1;
      }
      re();
    });
  },

  // --- Salle
  html_salle() {
    const c = this.c(), E = this.ed, R0 = [['', 'Aucun']]; if (E.sp >= c.phases.length || (E.sp >= 0 && !c.phases[E.sp].salle)) E.sp = -1; const B = this.base(), commune = B === 'salle';
    c.renf.forEach((r, i) => { this.opts['renf.' + i + '.t'] = { nom: 'Créatures', l: INVOC_AT.map(k => [k, INVOC[k].nom]) }; });
    const S = {
      forme: () => `${this.choix(B + '.forme', 'Forme', [['rect', 'Rectangle'], ['cercle', 'Ronde']])}${this.choix(B + '.deco', 'Décor', [[-1, 'Neutre']].concat(REGIONS.map((r, i) => [i, r.nom])))}${this.num(B + '.inset', 'Rétrécir la salle', 'inset', 0, 270, 5)}${this.coche(B + '.etau', 'Murs qui avancent')}`,
      danger: () => `${this.coche(B + '.glace', 'Sol glissant')}${this.coche(B + '.noir', 'Ténèbres')}${this.num(B + '.vent', 'Vent', 'vent', 0, 300, 5)}${commune ? this.choix('salle.piege', 'Piège', R0.concat(REGIONS.map(r => [r.piege, r.pnom]))) + this.choix('salle.vive', 'Arène vivante', R0.concat(Object.entries(AV_TYPES).map(([k, v]) => [k, v.nom]))) : `<p class="mini">${T2('Le piège et l\'arène vivante se règlent dans la salle commune.')}</p>`}`,
      renf: () => `<div class="at-renf">${c.renf.map((r, i) => `<div><input type="number" data-nb="renf.${i}.n" data-lim="n" min="1" max="12" value="${r.n}"><button class="at-choix" data-pk="renf.${i}.t"><span>${T2(INVOC[r.t].nom)}</span><i>▾</i></button><span>${T2('toutes les')}</span><input type="number" data-nb="renf.${i}.s" data-lim="s" min="1" max="120" value="${r.s}"><span>s</span><button data-rx="${i}">✕</button></div>`).join('') || `<p class="mini">${T2('Aucune créature ne vient aider le colosse.')}</p>`}${c.renf.length < 4 ? `<button class="at-rplus">＋ ${T2('Ajouter des créatures')}</button>` : ''}</div>`,
      phases: () => `<p class="mini">${T2('Toutes les phases utilisent la salle commune. Tu peux donner une autre salle à une phase.')}</p><button class="at-sp ${commune ? 'actif' : ''}" data-sp="-1">🏛 ${T2('Salle commune')}</button><div class="at-parphase">${c.phases.map((p, i) => p.salle ? `<div class="at-duo"><button class="at-sp ${E.sp === i ? 'actif' : ''}" data-sp="${i}">🏛 ${T2('Phase')} ${i + 1}</button><button data-sx="${i}" title="${T2('Remettre la salle commune')}">✕</button></div>` : `<button class="at-sp vide" data-sn="${i}" title="${T2('Une autre salle pour la phase')} ${i + 1}">＋ ${T2('Phase')} ${i + 1}</button>`).join('')}</div>`
    };
    return `<div class="at-salle"><div><p class="at-nomsalle">${commune ? T2('Salle commune') : T2('Salle de la phase') + ' ' + (E.sp + 1)}</p><canvas class="at-plan" width="620" height="328"></canvas>
      <div class="at-outils">${Object.entries(OBJ_AT).map(([k, o]) => `<button data-outil="${k}" class="${E.outil === k ? 'actif' : ''}">${o[0]} ${T2(o[1])}</button>`).join('')}<button data-outil="efface" class="${E.outil === 'efface' ? 'actif' : ''}">✕ ${T2('Effacer')}</button></div>
      <div class="at-outils"><label>${T2('Taille')} <input type="range" class="at-tobj" min="12" max="140" value="${E.taille}"></label><button class="at-aideplan">${T2('Comment faire ?')}</button><button class="at-vider">${T2('Tout vider')}</button></div></div>
      <div><div class="onglets at-sous">${[['forme', 'Forme'], ['danger', 'Dangers'], ['renf', 'Créatures'], ['phases', 'Phases']].map(([k, n]) => `<button data-so="${k}" class="${E.so === k ? 'actif' : ''}">${T2(n)}</button>`).join('')}</div><div class="at-liste">${S[E.so in S ? E.so : 'forme']()}</div></div></div>`;
  },
  lier_salle(e, clic, touche) {
    const E = this.ed, c = this.c(), cv = e.querySelector('.at-plan'), O = () => this.salleC().obj; let pris = null, vieux = null, bouge = 0;
    clic('[data-outil]', b => { E.outil = b.dataset.outil; e.querySelectorAll('[data-outil]').forEach(x => x.classList.toggle('actif', x === b)); });
    clic('[data-so]', b => { E.so = b.dataset.so; this.dessiner(); }); clic('[data-sp]', b => { E.sp = +b.dataset.sp; this.dessiner(); });
    clic('[data-sn]', b => { const i = +b.dataset.sn; c.phases[i].salle = this.saine(JSON.parse(JSON.stringify(c.salle))); E.sp = i; this.change(); this.dessiner(); });
    clic('[data-sx]', b => { c.phases[+b.dataset.sx].salle = null; E.sp = -1; this.change(); this.dessiner(); });
    clic('.at-aideplan', () => this.fenetre({ ico: '🏛', titre: T2('Dessiner la salle'), html: `<p>${T2('Choisis un objet, puis clique sur le plan pour le poser. Glisse-le pour le déplacer. Clique dessus pour voir ce qu\'il fait. Le curseur « Taille » change les piliers et la lave.')}</p><p>${T2('Le combat se passe exactement dans cette salle, à chaque fois.')}</p>` }));
    clic('.at-vider', () => { touche(); O().length = 0; this.change(); this.plan(); });
    clic('.at-rplus', () => { touche(); c.renf.push({ t: 'larve', n: 2, s: 12 }); this.change(); this.dessiner(); });
    clic('[data-rx]', b => { touche(); c.renf.splice(+b.dataset.rx, 1); this.change(); this.dessiner(); });
    e.querySelector('.at-tobj').addEventListener('input', x => { E.taille = +x.target.value; if (this.dernierObj && O().includes(this.dernierObj)) { if (!OBJ_AT[this.dernierObj.t][3]) this.dernierObj.r = E.taille; this.change(); this.plan(); } });
    const pos = ev => { const r = cv.getBoundingClientRect(); return [clamp((ev.clientX - r.left) / r.width, 0, 1), clamp((ev.clientY - r.top) / r.height, 0, 1)]; };
    cv.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation(); touche(); const [x, y] = pos(ev), l = O(); let i = -1; vieux = null; bouge = 0; l.forEach((o, k) => { if (Math.hypot((o.x - x) * AR.w, (o.y - y) * AR.h) < Math.max(o.r, 18)) i = k; });
      if (E.outil === 'efface') { if (i >= 0) l.splice(i, 1); } else if (i >= 0) pris = vieux = l[i]; else if (Math.hypot((.5 - x) * AR.w, (.3 - y) * AR.h) < Math.min(40, this.c().taille)) return this.choisirDepuis('esp'); else if (Math.hypot((.5 - x) * AR.w, (.82 - y) * AR.h) < 26) { this.ed.o = 'joueurs'; return this.dessiner(); } else if (l.length < 40) l.push(pris = { t: E.outil, x, y, r: OBJ_AT[E.outil][3] || E.taille});
      if (pris) { this.dernierObj = pris; if (!OBJ_AT[pris.t][3]) { E.taille = pris.r; e.querySelector('.at-tobj').value = pris.r; } try { cv.setPointerCapture(ev.pointerId); } catch (x2) { } } this.change(); this.plan();
    });
    cv.addEventListener('pointermove', ev => { if (!pris) return; const q = pos(ev); bouge += Math.hypot(q[0] - pris.x, q[1] - pris.y); if (vieux && bouge < .02) return;[pris.x, pris.y] = q; this.plan(); });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { if (pris) { const o = pris; pris = null; this.change(); if (o === vieux && bouge < .02) this.aideObjet(o); } });
    this.plan();
  },
  choisirDepuis(k) { this.opts.esp = this.opts.esp || { nom: 'Espèce', l: this.especes() }; this.choisir(k); },
  especes() { return ESP_TOUTES().concat(ESP_TOUTES().includes('chimere') ? [] : ['chimere']).map(e => [e, nomMaj(ESPECES[e].nom)]); },
  aideObjet(o) {
    const D = OBJ_AT[o.t]; this.fenetre({ ico: D[0], titre: T2(D[1]), html: `<p>${T2(D[2])}</p>${D[3] ? '' : `<p class="at-val">${T2('Pour changer sa taille, ferme cette fenêtre et bouge le curseur « Taille ».')}</p>`}`, boutons: [[T2('Retirer'), () => { const L = this.salleC().obj, i = L.indexOf(o); if (i >= 0) L.splice(i, 1); this.change(); this.plan(); }]] });
  },
  // le plan utilise le vrai sol, les vrais piliers et les vrais objets du combat : ce qu'on voit est ce qu'on aura
  plan() {
    const cv = document.querySelector('.at-plan'); if (!cv) return; const x = cv.getContext('2d'), k = cv.width / AR.w, s = this.salleC(), c = this.c(), w = cv.width, h = cv.height;
    const A0 = {}, d0 = G.def, t0 = Decor.theme; for (const q of ['kind', 'carte', 'inset', 'insetMax', 'base', 'piliers', 'lave', 'objets', 'glace', 'noir', 'version']) A0[q] = Arene[q];
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0a0812'; x.fillRect(0, 0, w, h); x.save();
    try {
      const dans = o => Arene.dedans(AR.x + o.x * AR.w, AR.y + o.y * AR.h, 0), th = this.theme(s), cle = [th, s.forme, s.inset, c.hue, c.seed].join('|');
      Object.assign(Arene, { kind: s.forme === 'cercle' ? 'cercle' : 'rect', carte: 'normale', inset: s.inset, insetMax: 0, base: 0, piliers: s.obj.filter(o => o.t === 'p').filter(dans).map(o => ({ x: AR.x + o.x * AR.w, y: AR.y + o.y * AR.h, r: o.r })), lave: [] });
      Arene.objets = this.objets(s); Decor.theme = th; G.def = { hue: c.hue, esp: c.esp, traits: [], phases: [] };
      if (this.solCle !== cle) { Arene.version = this.graine(c); const ts = texteSol(), m = ts.monde || { x: 0, y: 0, w: W, h: H }, f = this.sol = document.createElement('canvas'); f.width = w; f.height = h; const y = f.getContext('2d'); y.setTransform(k, 0, 0, k, -AR.x * k, -AR.y * k); y.drawImage(ts, m.x, m.y, m.w, m.h); this.solCle = cle; }
      x.setTransform(k, 0, 0, k, -AR.x * k, -AR.y * k); x.beginPath(); cheminArene(x); x.save(); x.clip(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.sol, 0, 0); x.setTransform(k, 0, 0, k, -AR.x * k, -AR.y * k);
      for (const o of s.obj) if (o.t === 'l' && dans(o)) { const lx = AR.x + o.x * AR.w, ly = AR.y + o.y * AR.h, g = x.createRadialGradient(lx, ly, 4, lx, ly, o.r); g.addColorStop(0, '#ff7a22'); g.addColorStop(.75, '#c23208'); g.addColorStop(1, '#4a1000'); x.fillStyle = g; x.beginPath(); x.arc(lx, ly, o.r, 0, TAU); x.fill(); x.strokeStyle = '#ffb347'; x.lineWidth = 3; x.stroke(); }
      if (s.noir) { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, W, H); }
      dessinerObjets(x); x.restore(); dessinerPiliers(x);
      x.strokeStyle = s.etau ? '#ff5a6e' : hsl(c.hue, 85, 60); x.lineWidth = 5; x.beginPath(); cheminArene(x); x.stroke();
      const P = s.obj.filter(o => o.t === 'o'); for (const o of s.obj) { const seul = o.t === 'o' && P.length % 2 && o === P[P.length - 1]; if (seul || !dans(o) || o === this.dernierObj) { x.strokeStyle = o === this.dernierObj && !seul ? '#fff' : '#ff5a6e'; x.lineWidth = 4; x.setLineDash(o === this.dernierObj && !seul ? [] : [10, 8]); x.beginPath(); x.arc(AR.x + o.x * AR.w, AR.y + o.y * AR.h, o.r + 3, 0, TAU); x.stroke(); x.setLineDash([]); if (seul) { x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `700 28px ${POLICE}`; x.fillText(T2('Pose le 2e'), AR.x + o.x * AR.w, AR.y + o.y * AR.h + 58); } } }
    } catch (e) { console.warn('plan', e); }
    x.restore(); Object.assign(Arene, A0); Decor.theme = t0; G.def = d0; x.setTransform(1, 0, 0, 1, 0, 0);
    const im = this.image(c, 260, 260, k), bx = w / 2, by = h * .3; x.drawImage(im, bx - 130, by - 130);
    x.fillStyle = '#5aa8ff'; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(w / 2, h * .82, 7, 0, TAU); x.fill(); x.stroke(); x.textAlign = 'center'; x.font = `700 16px ${POLICE}`; x.lineWidth = 4; x.strokeStyle = '#000'; x.fillStyle = '#fff'; x.strokeText(T2('Toi'), w / 2, h * .82 + 25); x.fillText(T2('Toi'), w / 2, h * .82 + 25);
  },

  // --- Joueurs, points, liste
  html_joueurs() {
    const A = (l, n) => [['', 'Au hasard']].concat(l.map(a => [a.id, a.nom]));
    for (const [k, n, l] of [['j.p', 'Arme', PRIM], ['j.s', 'Spéciale', SPEC], ['j.t', 'Talent', TAL]]) this.opts[k] = { nom: n, l: A(l) };
    return `<div class="at-col2"><div class="at-liste">${this.num('temps', 'Vitesse du jeu', 'temps', .25, 3, .05)}${this.num('j.pv', 'Vie de chaque joueur', 'jpv', 1, 1000, 1, '', 1)}</div><div class="at-liste">${this.num('j.force', 'Force de tes armes', 'force', .1, 10, .1, '', 1)}${this.num('j.soin', 'Soin par seconde', 'soin', 0, 30, .5)}</div></div>
      <div class="at-armes">${['j.p', 'j.s', 'j.t'].map(k => { const id = this.lire(k), a = id && trouveArme(k[2], id); return `<button data-pk="${k}"><small>${T2(this.opts[k].nom)}</small><span class="ga-ico">${a ? `⟦${icoCle(a.ico)}⟧` : '🎲'}</span><b>${a ? a.nom : T2('Au hasard')}</b><p>${a ? a.desc : T2('Tirée au sort à chaque lancement, la même pour tout le monde.')}</p><em>${T2('Changer')}</em></button>`; }).join('')}</div>`;
  },
  voirPoints() {
    const p = this.points(this.c()), d = this.fenetre({ ico: '⭐', titre: this.fmt(p.total) + ' ' + T2('points') + ' · ' + T2(this.niveau(p.total)[1]), classe: 'large', html: `<p class="at-expl">${T2('100 points = un combat normal. Chaque réglage multiplie les points : au-dessus de ×1, c\'est plus dur.')}</p><div class="at-detail">${this.htmlDetail(p)}</div>` }); if (!d) return;
    d.querySelector('.at-detail').addEventListener('click', ev => { const l = ev.target.closest('[data-pt]'); if (!l) return; Son.play('clic'); d.querySelectorAll('.at-detail .actif').forEach(x => x.classList.remove('actif')); l.classList.add('actif'); d.querySelector('.at-expl').innerHTML = `<b>${T2(l.dataset.pt)}</b> — ${T2(AIDE_PTS[l.dataset.pt] || '')}`; });
  },
  htmlDetail(p) { return p.F.map(([n, v]) => { const k = clamp(Math.log2(v) / 3, -1, 1); return `<div data-pt="${n}"><span>${T2(n)}</span><i><u style="left:${k < 0 ? 50 + k * 50 : 50}%;width:${Math.abs(k) * 50}%;background:${k < 0 ? '#7dffb0' : '#ff8a5c'}"></u></i><b>×${(v < 10 ? v.toFixed(2) : v.toFixed(0)).replace('.', ',')}</b></div>`; }).join(''); },
  // ---------- « Mes colosses » : la page d'entrée, une carte par configuration ----------
  accueil() {
    this.poser(); const S = this.S(); S.l.forEach(f => { f.c = this.propre(f.c); }); this.arreterApercu(); this.fen = null; this.ed.o = ''; UI.retour = () => UI.menu();
    const E = this.ed, par = 6, n = Math.max(1, Math.ceil(S.l.length / par)); E.page = clamp(E.page, 0, n - 1);
    const cartes = S.l.map((f, i) => [f, i]).slice(E.page * par, E.page * par + par).map(([f, i]) => { const p = this.points(f.c).total, q = this.niveau(p); return `<div class="at-fiche" style="--c:${hsl(f.c.hue, 80, 68)};--n:${q[2]}"><button class="at-im" data-voir="${i}"><canvas data-im="${i}" width="130" height="118"></canvas><span><b>${f.c.nom || 'Colosse'}</b><em>${this.fmt(p)} ${T2('points')}</em><small>${T2(q[1])}</small><small>${f.ok && f.ok === this.signe(f.c) ? '✔ ' + T2('vaincu') : T2('pas encore vaincu')}</small></span></button><div><button class="jouer-petit" data-jouer="${i}">▶ ${T2('Jouer')}</button><button data-modif="${i}">🔧 ${T2('Modifier')}</button><button data-voir="${i}" title="${T2('Plus')}">•••</button></div></div>`; }).join('');
    UI.montrer(`<div class="panneau atelier"><div class="at-tete"><button data-a="menu" data-echap>← ${T2('Menu')}</button><h2 class="at-titre">${T2('Mes colosses')}</h2><button class="at-rec">🏆 ${S.rec ? this.fmt(S.rec) + ' ' + T2('points') : '—'}</button><button class="at-code">🔗 ${T2('Code d\'un ami')}</button><button class="at-h">🎲 ${T2('Au hasard')}</button><button class="jouer-petit at-neuf">＋ ${T2('Créer un colosse')}</button></div>
      <div class="at-corps">${cartes ? `<div class="at-fiches">${cartes}</div>` : `<p class="at-vide">🔧 ${T2('Crée ton premier colosse : choisis son corps, ses attaques, sa salle et tes armes. Il sera gardé ici.')}</p>`}${n > 1 ? `<div class="rang at-pages"><button data-pg="-1" ${E.page ? '' : 'disabled'}>◂</button><span>${E.page + 1} / ${n}</span><button data-pg="1" ${E.page < n - 1 ? '' : 'disabled'}>▸</button></div>` : ''}</div></div>`, 'fond');
    const e = UI.el, clic = (s, f) => e.querySelectorAll(s).forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); Son.init(); Son.play('clic'); b.blur(); f(b); })); this.habiller(e);
    e.querySelectorAll('[data-im]').forEach(cv => cv.getContext('2d').drawImage(this.image(S.l[+cv.dataset.im].c, 130, 118), 0, 0));
    clic('[data-jouer]', b => this.jouer(+b.dataset.jouer)); clic('[data-modif]', b => this.modifier(+b.dataset.modif)); clic('[data-voir]', b => this.voirConfig(+b.dataset.voir));
    clic('[data-pg]', b => { E.page += +b.dataset.pg; this.accueil(); });
    clic('.at-neuf', () => { this.ajouter(this.neuf()); this.ouvrir('corps'); });
    clic('.at-h', () => { this.ajouter(this.hasard()); this.accueil(); this.voirConfig(S.l.length - 1); });
    clic('.at-rec', () => this.fenetre({ ico: '🏆', titre: T2('Ton record'), html: `<p>${S.rec ? T2('Ton meilleur colosse vaincu :') + ' <b>' + this.fmt(S.rec) + ' ' + T2('points') + (S.recNom ? ' (' + S.recNom + ')' : '') + '</b>' : T2('Bats un colosse de l\'atelier pour marquer ton premier record.')}</p>` }));
    clic('.at-code', () => { const d = this.fenetre({ ico: '🔗', titre: T2('Code d\'un ami'), html: `<p>${T2('Colle ici le code d\'un ami')}</p><input class="at-coller" autocomplete="off" spellcheck="false">`, boutons: [[T2('Ajouter'), () => { const z = d.querySelector('.at-coller'), c = this.decoder(z.value); if (!c) { z.value = ''; z.placeholder = T2('Ce code n\'est pas bon'); return; } this.ajouter(c); this.accueil(); this.voirConfig(S.l.length - 1); }, 1, 1]] }); if (d) d.querySelector('.at-coller').focus(); });
    Save.write(); Reseau.annoncer();
  },
  voirConfig(i) {
    const S = this.S(), f = S.l[i]; if (!f) return; const c = this.propre(f.c), p = this.points(c).total, arme = (k, id) => id ? trouveArme(k, id).nom : T2('Au hasard'), L = (a, b) => `<div><span>${T2(a)}</span><b>${b}</b></div>`;
    this.fenetre({ ico: '👹', titre: c.nom || 'Colosse', html: `<div class="at-resume">${L('Difficulté', this.fmt(p) + ' points · ' + T2(this.niveau(p)[1]))}${L('Espèce', nomMaj(ESPECES[c.esp].nom))}${L('Points de vie', this.fmt(c.pv))}${L('Dégâts par coup', c.dmg)}${L('Vitesse du jeu', '×' + String(c.temps).replace('.', ','))}${L('Phases', c.phases.length + ' (' + c.phases.reduce((n, q) => n + q.cycle.length, 0) + ' ' + T2('attaques') + ')')}${L('Arme', arme('p', c.j.p))}${L('Spéciale', arme('s', c.j.s))}${L('Talent', arme('t', c.j.t))}${L('Vie de chaque joueur', this.fmt(c.j.pv))}</div>`,
      boutons: [['▶ ' + T2('Jouer'), () => this.jouer(i), 1], ['🔧 ' + T2('Modifier'), () => this.modifier(i)], [T2('Dupliquer'), () => { const k = JSON.parse(JSON.stringify(f.c)); k.nom = (k.nom.slice(0, 22) + ' 2'); S.l.splice(i + 1, 0, { c: k }); this.accueil(); }],
        ['🔗 ' + T2('Copier le code'), b => { const t = this.coder(c), ok = () => { b.textContent = '✔ ' + T2('Copié'); }, non = () => { const d = this.fenetre({ ico: '🔗', titre: T2('Copier le code'), html: '<input class="at-coller">' }), z = d.querySelector('input'); z.value = t; z.select(); }; try { navigator.clipboard.writeText(t).then(ok, non); } catch (x) { non(); } }, 0, 1],
        [T2('Supprimer'), b => { if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = T2('Sûr ?'); return; } S.l.splice(i, 1); S.i = 0; this.accueil(); }, 0, 1]] });
  },
  coder(c) { return 'COL1.' + btoa(unescape(encodeURIComponent(JSON.stringify(c)))); },
  decoder(t) { const m = /COL1\.([A-Za-z0-9+/=]+)/.exec(String(t).replace(/\s+/g, '')); if (!m || m[1].length > 60000) return null; try { const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return o && Array.isArray(o.phases) ? this.propre(o) : null; } catch (e) { return null; } }
};
// attaques qui ne marchent qu'avec le corps de leur espèce (vérifié une par une)
const AIDE_MOUV = { aucun: 'Il ne bouge pas du tout.', ancre: 'Il reste à sa place et ne bouge que pour certaines attaques.', centre: 'Il revient toujours au milieu de la salle.', traqueur: 'Il te suit partout.', errant: 'Il se promène au hasard dans la salle.', orbiteur: 'Il tourne autour de toi en gardant ses distances.', clignotant: 'Il disparaît puis réapparaît ailleurs.', miroir: 'Il fait l\'inverse de tes déplacements, comme dans un miroir.', serpent: 'Son long corps rampe dans toute la salle.' };
const AIDE_AT = {
  hue: 'La couleur de son corps et de ses attaques. Aucun effet sur la difficulté.', taille: 'Le dessin et la zone touchable grandissent ensemble : plus il est gros, plus il est facile à toucher, mais plus il prend de place.', vdep: 'À quelle vitesse il se déplace. À 0, il reste sur place.', pv: 'Combien de dégâts il faut lui faire pour gagner. 12 000 = une à deux minutes de combat.', dmg: 'La vie que tu perds quand une attaque te touche. Avec 100 de vie, 24 = tu meurs au cinquième coup.', vit: 'La vitesse des balles et des zones. 2 = deux fois plus vite.', dens: 'Combien de balles ou de zones il y a dans chaque attaque.', tele: 'Le temps laissé pour réagir avant qu\'une attaque frappe. Plus c\'est petit, plus c\'est dur.', repos: 'La pause entre deux attaques. À 0, elles s\'enchaînent sans arrêt.',
  inedit: 'Pendant tout le combat, chaque attaque est nouvelle. Quand une phase n\'en a plus, il prend celles des autres phases. Il ne recommence que s\'il les a toutes montrées.', fatigue: 'Il encaisse de plus en plus de dégâts quand le combat dure. Désactive-le pour un combat très long.', temps: 'Accélère ou ralentit tout le combat : toi, le colosse, les balles et les recharges. 0,5 = au ralenti, 2 = deux fois plus vite.', 'phases.tempo': 'Raccourcit les pauses entre les attaques de cette phase. 2 = deux fois plus court.', 'phases.fcd': 'Le temps entre deux lancements de l\'attaque « En même temps ».',
  'phases.cycle.v': 'La vitesse de cette attaque seulement.', 'phases.cycle.q': 'Le nombre de balles ou de zones de cette attaque seulement.', 'phases.cycle.a': 'Le temps pour réagir avant que cette attaque frappe.', 'phases.cycle.f': 'Les dégâts de cette attaque. 2 = deux fois plus, 0 = elle ne fait pas mal.', 'phases.cycle.r': 'La pause après cette attaque. 0 = la suivante part tout de suite.',
  'salle.inset': 'Rapproche les murs : tu as moins de place pour esquiver.', 'salle.vent': 'Un vent te pousse et change de direction. Plus le nombre est grand, plus il est fort.', 'salle.glace': 'Le sol glisse : tu mets du temps à freiner et à changer de direction.', 'salle.noir': 'Tu ne vois bien que près de toi. Les zones annoncées restent visibles.', 'salle.etau': 'Les murs se resserrent peu à peu.',
  'j.pv': 'La vie de chaque joueur au début du combat.', 'j.force': 'Multiplie les dégâts de toutes tes armes. 2 = deux fois plus.', 'j.soin': 'La vie que chaque joueur regagne toutes les secondes.'
};
const AIDE_PTS = {
  'Attaques choisies': 'La difficulté moyenne des attaques, avec leurs réglages à elles.', 'Variété des attaques': 'Plus il y a d\'attaques différentes, plus il y a de choses à apprendre.', 'Rythme': 'Plus les pauses entre les attaques sont courtes, plus c\'est dur.', 'Attaques en même temps': 'Une deuxième attaque qui se superpose rend le combat plus dur à lire.', 'Vitesse': 'La vitesse des balles et des zones. 2 = deux fois plus vite.', 'Quantité': 'Combien de balles ou de zones il y a dans chaque attaque.', 'Temps d\'annonce': 'Le temps laissé pour réagir avant qu\'une attaque frappe. Plus c\'est petit, plus c\'est dur.',
  'Dégâts contre ta vie': 'Compare les dégâts d\'un coup à la vie des joueurs : moins tu peux prendre de coups, plus ça vaut de points.', 'Vitesse du jeu': 'Plus le jeu va vite, moins tu as de temps pour réagir.', 'Soins': 'Regagner de la vie rend le combat plus facile.', 'Durée du combat': 'Plus il faut de temps pour le battre, plus il y a de risques. Dépend de ses points de vie et de la force de tes armes.', 'Mutations': 'Chaque mutation ajoute une difficulté de plus.', 'Taille et déplacement': 'Un colosse gros et rapide est plus dur à éviter.', 'Salle': 'Moins de place, lave, glace, vent ou ténèbres : la salle rend le combat plus dur.', 'Dangers de la salle': 'Le piège et l\'arène vivante.', 'Renforts': 'Les créatures qui viennent l\'aider : plus il y en a, plus c\'est dur.'
};
// fenêtre de détails ouverte : Échap la ferme, et aucune touche ne lance le combat derrière
addEventListener('keydown', e => { if (!Atelier.fen || !Atelier.fen.isConnected) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); Atelier.fermer(); } }, true);
const _clavierAt = UI.clavier; // manette comprise
UI.clavier = function () { if (Atelier.fen && Atelier.fen.isConnected) { if (Input.hit('Escape')) Atelier.fermer(); Input.p = {}; return; } return _clavierAt.apply(this, arguments); };
const ATK_CORPS = { sp_saut: 'spectre', hy_souffles: 'hydre', hy_morsure: 'hydre', sn_salve: 'serpent' };
const _genAtelier = genBoss;

// ---------- branchements ----------
genBoss = function () { return Atelier.actif && !Atelier.enBrut ? Atelier.def(Atelier.cfg) : _genAtelier.apply(this, arguments); };
const _entrerAt = G.entrerSalle;
G.entrerSalle = function () { const r = _entrerAt.apply(this, arguments); if (Atelier.actif) Atelier.apresEntree(); return r; };
const _appliquerAt = Arene.appliquer;
Arene.appliquer = function (carte) {
  if (!Atelier.actif || !/^perso/.test(carte)) { this.base = 0; return _appliquerAt.apply(this, arguments); }
  const r = _appliquerAt.call(this, 'normale'); Atelier.appliquerSalle(Atelier.salleDe(carte)); return r;
};
const _decorAt = Decor.nouvelleSalle;
Decor.nouvelleSalle = function () { const r = _decorAt.apply(this, arguments); if (Atelier.actif) this.theme = Atelier.theme(Atelier.cfg.salle); return r; };
const _regionAt = regionActive;
regionActive = function () {
  if (!Atelier.actif) return _regionAt.apply(this, arguments);
  const s = Atelier.cfg.salle, P = REGIONS.find(r => r.piege === s.piege); if (s.deco < 0 && !P) return null;
  return Object.assign({ idx: Math.max(0, s.deco), num: Math.max(0, s.deco) + 1, tour: 0 }, REGIONS[Math.max(0, s.deco)], P ? { piege: P.piege, pnom: P.pnom, pdesc: P.pdesc } : { piege: '', pnom: '', pdesc: '' });
};
const _viveAt = areneVivanteDe;
areneVivanteDe = function () { return Atelier.actif ? Atelier.cfg.salle.vive || null : _viveAt.apply(this, arguments); };
const _lancerAt = lancerAttaque;
lancerAttaque = function (b, a, fond) {
  if (Atelier.actif && !fond) { const D = b.def.D, m = a.m; b.D = m ? { S: D.S * m.v, C: D.C * m.q, T: D.T * m.a } : D; G.dmgE = Atelier.cfg.dmg * (m ? m.f : 1); b.reposAt = m ? m.r : 1; }
  return _lancerAt.apply(this, arguments);
};
const _majBossAt = majBoss;
majBoss = function (b) {
  if (!Atelier.actif) return _majBossAt.apply(this, arguments);
  const ph = phaseCourante(b), m0 = b.main, f0 = b.fond; if (!ph.cycle.length && !b.main) b.idle = 99;
  const r = _majBossAt.apply(this, arguments);
  if (b.main && b.main !== m0) b.idle = b.def.idle * (b.reposAt === undefined ? 1 : b.reposAt);
  if (b.fond && b.fond !== f0) b.fondCd = ph.fcd || 6;
  return r;
};
const _bougerAt = bougerBoss;
bougerBoss = function (b, dt) { return _bougerAt.call(this, b, Atelier.actif ? dt * Atelier.cfg.vdep : dt); };
const _fatigueAt = fatigueBoss;
fatigueBoss = function () { return Atelier.actif && !Atelier.cfg.fatigue ? 1 : _fatigueAt.apply(this, arguments); };
const _frappeAt = G.frappe;
G.frappe = function (tg, dmg, o) { return Atelier.actif ? _frappeAt.call(this, tg, dmg * Atelier.cfg.j.force, o) : _frappeAt.apply(this, arguments); };
const _majAt = majCombat;
majCombat = function (dt) {
  if (!Atelier.actif) return _majAt.apply(this, arguments);
  // vitesse du jeu : on découpe en petits pas pour que rien ne traverse rien, même à ×5
  const total = dt / (G.opts.vitesse || 1) * Atelier.cfg.temps, n = Math.max(1, Math.ceil(total / .0334)), touches = Input.p; let r;
  for (let i = 0; i < n; i++) {
    if (i) { if (G.etat !== 'combat' || !Atelier.actif) break; Input.p = {}; }
    const t0 = G.t; r = _majAt.call(this, total / n); if (Atelier.actif) Atelier.tic(Math.max(0, G.t - t0));
  }
  Input.p = touches; return r;
};
const _bossAt = G.bossMort;
G.bossMort = function () { const v = this.boss && !this.boss.mort, r = _bossAt.apply(this, arguments); if (v && Atelier.actif && this.boss.mort) Atelier.victoire(); return r; };
const _butinAt = G.poserButin;
G.poserButin = function () { if (!Atelier.actif) return _butinAt.apply(this, arguments); setTimeout(() => { if (Atelier.actif && G.etat === 'interlude') Atelier.fin(); }, 700); };
const _pasAt = pasBoucle;
pasBoucle = function (now) {
  if (Atelier.actif && G.etat === 'mort' && G.ecranMort && !G.revoirOuvert && Input.hit('Escape')) { delete Input.p.Escape; Atelier.ouvrir(); }
  else if (Atelier.actif && Atelier.seule && G.etat === 'combat' && (Input.hit('Escape') || Input.hit(TOUCHES().pause))) { Input.p = {}; Atelier.ouvrir('attaques'); }
  return _pasAt(now);
};
const _hudAt = dessinerHUD;
dessinerHUD = function (c) { const r = _hudAt.apply(this, arguments); if (Atelier.actif && Atelier.seule && G.etat === 'combat') { c.save(); c.textAlign = 'center'; texteOmbre(c, T2('Échap : revenir à l\'atelier'), W / 2, 110, '#ffe7a6', `700 20px ${POLICE}`, 5); c.restore(); } return r; };
const _actAt = UI.action;
UI.action = function (a, btn) {
  if (a === 'atelier') return Atelier.ouvrir();
  if (a === 'atelierListe') return Atelier.accueil();
  if (a === 'atelierEncore') { this.cacher(); return G.relancer(); }
  return _actAt.call(this, a, btn);
};
const _pauseAt = UI.pause;
UI.pause = function () {
  const r = _pauseAt.apply(this, arguments), at = Atelier.actif || (Sas.actif && Sas.sv.entr && Sas.sv.entr.atelier && Sas.sv.mode === 'entrainement'), q = this.el && this.el.querySelector('[data-a=quitter]');
  if (at && G.etat === 'pause' && q && !this.el.querySelector('[data-a=atelier]')) { const b = document.createElement('button'); b.dataset.a = 'atelier'; b.textContent = '🔧 ' + T2('Modifier ton colosse'); b.addEventListener('click', e => { e.stopPropagation(); Son.play('clic'); this.action('atelier', b); }); q.before(b); }
  return r;
};
const _menuAt = UI.menu;
UI.menu = function () {
  if (Sas.actif) Sas.quitter(false);
  Atelier.arreterApercu(); if (Atelier.copie || (G.entr && G.entr.atelier)) Atelier.finir();
  const r = _menuAt.apply(this, arguments);
  try {
    const g = this.el.querySelector('.accueil .defis2');
    if (g && !g.querySelector('[data-a=atelier]')) {
      const S = Save.d.atelier, b = document.createElement('button'); b.className = 'defi2 d-atelier'; b.dataset.a = 'atelier';
      b.innerHTML = `<span class="di">🔧</span><span class="dtx"><b>${T2('Atelier')}</b><span class="dm">${T2('crée ton colosse et sa salle')}</span></span><span class="dr">${S && S.rec ? '🏆<small>' + Atelier.fmt(S.rec) + ' pts</small>' : '—'}</span>`;
      b.addEventListener('click', e => { e.stopPropagation(); Son.init(); Son.play('clic'); Atelier.accueil(); }); g.appendChild(b); iconiser(b); ajusterAccueil();
    }
  } catch (e) { console.warn('atelier menu', e); }
  return r;
};
