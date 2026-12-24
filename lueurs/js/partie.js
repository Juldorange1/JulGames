'use strict';
/* Lueurs — déroulement d'une partie.
   Toute l'horloge du jeu passe par this.t (en ms) : la pause gèle tout, chronos compris. */

const Partie = {
  cfg: null, carte: null, opts: null, ref: null, raf: 0,

  lancer(cfg, carte, opts = {}) {
    this.arreter();
    this.cfg = completerConfig(cfg);
    this.carte = carte;
    this.opts = opts;
    this.actives = zonesActivesDe(this.cfg, carte);
    this.activesSet = new Set(this.actives);
    this.t = 0; this.evts = []; this.pause = false; this.phase = 'attente';
    this.L = this.cfg.depart; this.score = 0; this.manche = 0; this.seq = null;
    /* entraînement : vies et « revoir » infinis, vitesse du jeu réglable ; rien n'est enregistré */
    this.entr = !!opts.entrainement;
    this.vitesseJeu = this.entr ? (D.reglages.vitesseEntr || 1) : 1;
    this.pv = this.entr ? Infinity : this.cfg.pv; this.rappels = this.entr ? Infinity : this.cfg.rappels; this.erreurs = 0; this.lumieres = 0;
    this.idx = 0; this.attendu = []; this.indice = null;
    this.peau = {}; for (const z of carte.zones) this.peau[z.id] = z.id;
    this.zoneParId = {}; for (const z of carte.zones) this.zoneParId[z.id] = z;
    this.r = Math.random;
    if (opts.graine) this.r = alea(opts.graine);
    /* ordre gardé : une longue suite tirée une fois pour toutes (et une suite par manche si la séquence est toujours neuve) */
    this.garde = opts.garde || 0;
    if (this.garde) this.r = alea(this.garde ^ 0x5bd1e995);
    this.construireEcran();
    montrerEcran('e-jeu');
    this.majHud();
    this.message('Prêt ?');
    this.planifier(900, () => this.nouvelleManche());
    let dernier = performance.now();
    const boucle = (now) => {
      const dt = Math.min(100, now - dernier); dernier = now;
      if (!this.pause && this.phase !== 'fin') { this.t += dt * this.vitesseJeu; this.tic(); }
      this.raf = requestAnimationFrame(boucle);
    };
    this.raf = requestAnimationFrame(boucle);
  },
  arreter() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.phase = 'fin';
    this.evts = [];
  },

  /* ---------- horloge ---------- */
  planifier(dt, f) {
    this.evts.push({ t: this.t + dt, f });
    this.evts.sort((a, b) => a.t - b.t);
  },
  tic() {
    while (this.evts.length && this.evts[0].t <= this.t) { const e = this.evts.shift(); e.f(); if (this.phase === 'fin') return; }
    const c = this.cfg;
    if (c.rotation) {
      const a = 6 * c.rotation * this.t / 1000;
      this.ref.groupe.setAttribute('transform', `rotate(${(a % 360).toFixed(2)} ${this.ref.centre[0].toFixed(1)} ${this.ref.centre[1].toFixed(1)})`);
    }
    if (c.chronoPartie && this.manche > 0) {
      const reste = c.chronoPartie * 1000 - this.tPartie();
      if (reste <= 0) { this.finir('temps'); return; }
    }
    if (this.phase === 'joue') {
      const depuis = this.t - this.tDernier;
      if (c.chronoAppui && depuis > c.chronoAppui * 1000) { this.erreur('Trop lent !'); return; }
      if (c.chronoManche && this.t - this.tDebutManche > c.chronoManche * 1000) { this.erreur('Temps écoulé !'); return; }
      if (c.aide && !this.indice && depuis > c.aide * 1000) {
        const z = this.zonePour(this.attendu[this.idx]);
        if (z) { this.indice = z; etatZone(this.ref, z, 'indice'); }
      }
    }
    this.majChronos();
  },
  tPartie() { return this.t - (this.tDebutPartie || 0); },

  /* ---------- écran ---------- */
  construireEcran() {
    const e = $('e-jeu');
    e.textContent = '';
    this.svg = s('svg', { class: 'j-svg' });
    this.el = {
      pause: h('button', { class: 'btn rond grand-ico', title: 'Pause (Échap)', onclick: () => this.mettrePause() }, icone('pause')),
      score: h('div', { class: 'hud-bloc cliquable', onclick: () => this.infoScore() }),
      pv: h('div', { class: 'hud-bloc cliquable', onclick: () => this.infoPv() }),
      chrono: h('div', { class: 'hud-bloc cliquable', onclick: () => this.infoChrono() }),
      revoir: h('button', { class: 'btn', title: 'Revoir la séquence (Espace)', onclick: () => this.revoir() }),
      vitesse: h('div', { class: 'hud-vitesse' }),
      barre: h('div', { class: 'j-barre cliquable', onclick: () => this.infoChrono() }, h('i')),
      msg: h('div', { class: 'j-message' }),
      nom: h('div', { class: 'hud-nom cliquable', onclick: () => this.infoConfig() }),
    };
    const hud = h('div', { class: 'hud' },
      h('div', { class: 'hud-g' }, this.el.pause, this.el.nom),
      h('div', { class: 'hud-c' }, this.el.score, this.el.pv, this.el.chrono),
      h('div', { class: 'hud-d' }, this.el.vitesse, this.el.revoir));
    const plateau = h('div', { class: 'j-plateau' }, this.svg);
    e.append(hud, this.el.barre, plateau, this.el.msg);
    this.ref = dessinerCarte(this.svg, this.carte, { symboles: this.cfg.symboles, actives: this.activesSet, tournant: !!this.cfg.rotation });
    this.svg.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      if (ev.target.classList && ev.target.classList.contains('z-bord')) return;
      const zg = ev.target.closest && ev.target.closest('.zone');
      if (zg) { ev.preventDefault(); this.appuyer(zg.dataset.id); }
    });
    this.el.nom.textContent = '';
    this.el.nom.append(this.opts.titre || this.cfg.nom, this.entr ? h('span', { class: 'badge-entr' }, 'Entraînement') : null);
    this.el.vitesse.hidden = !this.entr;
    if (this.entr) this.construireVitesse();
  },
  /* vitesse du jeu en entraînement : ralentit (ou accélère) tout, démonstration, chronos et rotation */
  construireVitesse() {
    const VALS = [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2];
    const val = h('button', { class: 'hud-bloc cliquable', title: 'Vitesse du jeu', onclick: () => this.infoVitesse() });
    const maj = () => {
      val.textContent = '';
      val.append(h('span', { class: 'hud-lib' }, 'Vitesse'), h('b', null, '×' + String(this.vitesseJeu).replace('.', ',')));
      moins.disabled = this.vitesseJeu <= VALS[0]; plus.disabled = this.vitesseJeu >= VALS[VALS.length - 1];
    };
    const regler = (v) => { this.vitesseJeu = v; D.reglages.vitesseEntr = v; sauverDonnees(); maj(); };
    const moins = h('button', { class: 'btn rond', title: 'Plus lent', onclick: () => regler([...VALS].reverse().find((q) => q < this.vitesseJeu) ?? VALS[0]) }, '−');
    const plus = h('button', { class: 'btn rond', title: 'Plus vite', onclick: () => regler(VALS.find((q) => q > this.vitesseJeu) ?? VALS[VALS.length - 1]) }, '+');
    this.el.vitesse.append(moins, val, plus);
    this.reglerVitesse = regler;
    maj();
  },
  infoVitesse() {
    this.fenetreEnPause({ titre: 'Vitesse du jeu', symbole: 'chrono', corps: h('div', { class: 'pile' },
      h('p', null, 'En entraînement, tout le jeu peut être ralenti : la démonstration des lumières, les chronos et la rotation du plateau. ×0,5 = deux fois plus lent.'),
      pas({ libelle: 'Vitesse du jeu', valeur: this.vitesseJeu, valeurs: [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2], libre: [0.02, 10], entier: false, format: (v) => '×' + String(v).replace('.', ','), change: (v) => this.reglerVitesse(v) })),
      boutons: [{ t: 'Reprendre', principal: true }] });
  },
  message(t, cls = '') {
    this.el.msg.textContent = t;
    this.el.msg.className = 'j-message ' + cls;
  },
  majHud() {
    const c = this.cfg;
    this.el.score.innerHTML = '';
    this.el.score.append(h('span', { class: 'hud-lib' }, 'Lumières'), h('b', null, String(this.L) + (c.objectif ? ' / ' + c.objectif : '')));
    this.el.pv.innerHTML = '';
    this.el.pv.append(h('span', { class: 'hud-lib' }, 'Vies'), this.entr ? h('span', { class: 'coeurs' }, icone('coeur', 'ico coeur'), h('b', null, '∞'))
      : c.pv > 8 ? h('span', { class: 'coeurs' }, icone('coeur', 'ico coeur'), h('b', null, this.pv + ' / ' + c.pv))
      : h('span', { class: 'coeurs' }, Array.from({ length: c.pv }, (_, i) => icone('coeur', 'ico coeur' + (i < this.pv ? '' : ' perdu')))));
    this.el.revoir.hidden = !c.rappels && !this.entr;
    this.el.revoir.textContent = '';
    this.el.revoir.append(icone('revoir'), 'Revoir ', h('b', null, this.entr ? '∞' : String(this.rappels)));
    this.el.revoir.disabled = this.rappels <= 0 || this.phase !== 'joue';
    this.el.chrono.hidden = !(c.chronoPartie || c.chronoManche);
    this.el.barre.hidden = !c.chronoAppui;
    this.majChronos();
  },
  majChronos() {
    const c = this.cfg;
    if (c.chronoPartie || c.chronoManche) {
      let txt, lib;
      if (c.chronoPartie) {
        const reste = Math.max(0, c.chronoPartie * 1000 - (this.manche > 0 ? this.tPartie() : 0));
        const sec = Math.ceil(reste / 1000);
        txt = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); lib = 'Partie';
      } else {
        const reste = this.phase === 'joue' ? Math.max(0, c.chronoManche * 1000 - (this.t - this.tDebutManche)) : c.chronoManche * 1000;
        txt = (reste / 1000).toFixed(1) + ' s'; lib = 'Manche';
      }
      if (this.el.chrono.dataset.txt !== txt) {
        this.el.chrono.dataset.txt = txt;
        this.el.chrono.innerHTML = '';
        this.el.chrono.append(h('span', { class: 'hud-lib' }, lib), h('b', null, txt));
      }
    }
    if (c.chronoAppui) {
      const f = this.phase === 'joue' ? 1 - (this.t - this.tDernier) / (c.chronoAppui * 1000) : 1;
      const i = this.el.barre.firstChild;
      i.style.width = (borner(f, 0, 1) * 100).toFixed(1) + '%';
      i.classList.toggle('urgent', f < 0.3);
    }
  },

  /* ---------- séquence ---------- */
  tirer(precedent, r = this.r) {
    let z, essais = 0;
    do { z = this.actives[Math.floor(r() * this.actives.length)]; essais++; }
    while (this.cfg.repetition === 'non' && z === precedent && this.actives.length > 1 && essais < 50);
    return z;
  },
  construireSequence() {
    const c = this.cfg, L = this.L;
    const fixe = (c.sequence || []).filter((id) => this.zoneParId[id]);
    let seq;
    if (!fixe.length && this.garde) {
      const r = alea(c.generation === 'nouvelle' ? this.garde + 7919 * L : this.garde);
      seq = [];
      while (seq.length < L) seq.push(this.tirer(seq[seq.length - 1], r));
    } else if (fixe.length) {
      seq = fixe.slice(0, Math.min(L, fixe.length));
      if (L > fixe.length) {
        const avant = this.seq && this.seq.length > fixe.length && c.generation !== 'nouvelle' ? this.seq.slice(fixe.length) : [];
        seq = seq.concat(avant).slice(0, L);
        while (seq.length < L) seq.push(this.tirer(seq[seq.length - 1]));
      }
    } else if (c.generation === 'nouvelle' || !this.seq) {
      seq = [];
      while (seq.length < L) seq.push(this.tirer(seq[seq.length - 1]));
    } else {
      seq = this.seq.slice(0, L);
      while (seq.length < L) seq.push(this.tirer(seq[seq.length - 1]));
    }
    this.seq = seq;
  },
  zonePour(peauId) {
    for (const id of this.actives) if (this.peau[id] === peauId) return id;
    return null;
  },
  nouvelleManche() {
    const c = this.cfg;
    const fixeLong = (c.sequence || []).length;
    if (fixeLong && c.apresSequence === 'victoire' && this.L > fixeLong) { this.finir('victoire'); return; }
    this.manche++;
    if (this.manche === 1) this.tDebutPartie = this.t;
    this.construireSequence();
    this.majHud();
    let delai = 500;
    if (c.brouillage && this.manche > 1) {
      this.brouiller();
      this.message('Les couleurs changent de place…', 'info');
      delai = 1300;
    }
    this.planifier(delai, () => this.montrer());
  },
  brouiller() {
    const ids = this.actives.slice(), peaux = ids.map((id) => this.peau[id]);
    let nouv;
    for (let k = 0; k < 20; k++) {
      nouv = melanger(peaux.slice(), this.r);
      if (nouv.some((p, i) => p !== peaux[i])) break;
    }
    ids.forEach((id, i) => {
      this.peau[id] = nouv[i];
      habillerZone(this.ref, id, this.zoneParId[nouv[i]]);
    });
  },
  montrer() {
    const c = this.cfg;
    this.phase = 'montre';
    this.idx = 0;
    this.majHud();
    this.message(c.lumiere ? 'Regarde…' : 'Écoute…');
    const d = dureesManche(c, this.manche);
    const pas = d.allume + d.pause;
    this.seq.forEach((p, i) => {
      this.planifier(250 + i * pas, () => this.allumer(this.zonePour(p), d.allume, c.lumiere, c.son));
    });
    this.planifier(250 + this.seq.length * pas, () => this.aToi());
  },
  allumer(id, dur, lumiere = true, son = true) {
    if (!id) return;
    if (lumiere) {
      etatZone(this.ref, id, 'allume');
      this.planifier(dur, () => { if (this.phase !== 'fin') etatZone(this.ref, id, this.indice === id ? 'indice' : 'repos'); });
    }
    if (son) { const pz = this.zoneParId[this.peau[id]]; Son.note(pz.note, dur / 1000 / this.vitesseJeu, sonZone(pz)); }
  },
  aToi() {
    const c = this.cfg;
    this.phase = 'joue';
    this.attendu = c.ordre === 'inverse' ? this.seq.slice().reverse() : this.seq.slice();
    this.idx = 0;
    this.tDernier = this.t;
    this.tDebutManche = this.t;
    this.indice = null;
    this.message(c.ordre === 'inverse' ? 'À toi, à l’envers !' : 'À toi !', 'atoi');
    this.majHud();
  },
  appuyer(id) {
    if (this.pause || !this.activesSet.has(id)) return;
    if (this.phase !== 'joue') return;
    const c = this.cfg;
    this.allumer(id, 230, true, c.son);
    if (this.indice) { const z = this.indice; this.indice = null; if (z !== id) etatZone(this.ref, z, 'repos'); }
    if (this.peau[id] === this.attendu[this.idx]) {
      this.idx++;
      this.tDernier = this.t;
      if (this.idx >= this.attendu.length) this.reussite();
    } else {
      this.erreur('Raté !', id);
    }
  },
  reussite() {
    const c = this.cfg;
    this.phase = 'attente';
    this.score = this.L;
    this.lumieres += this.L;
    this.planifier(260, () => Son.reussite());
    if (c.objectif && this.score >= c.objectif) {
      this.message('Objectif atteint !', 'bravo');
      this.planifier(900, () => this.finir('victoire'));
      return;
    }
    this.message('Bravo ! ' + this.L + (this.L > 1 ? ' lumières' : ' lumière'), 'bravo');
    this.L += c.ajout;
    this.majHud();
    this.planifier(900, () => this.nouvelleManche());
  },
  erreur(raison, zonePressee) {
    if (this.phase !== 'joue') return;
    const c = this.cfg;
    this.phase = 'attente';
    this.evts = [];
    for (const id of this.actives) etatZone(this.ref, id, 'repos');
    this.indice = null;
    this.erreurs++;
    if (!this.entr) this.pv--;
    Son.erreur();
    this.message(raison, 'rate');
    this.svg.classList.remove('secoue'); void this.svg.getBoundingClientRect(); this.svg.classList.add('secoue');
    const bon = this.zonePour(this.attendu[this.idx]);
    if (zonePressee) etatZone(this.ref, zonePressee, 'repos');
    if (bon) {
      this.planifier(350, () => etatZone(this.ref, bon, 'allume'));
      this.planifier(650, () => etatZone(this.ref, bon, 'repos'));
      this.planifier(850, () => etatZone(this.ref, bon, 'allume'));
      this.planifier(1150, () => etatZone(this.ref, bon, 'repos'));
    }
    this.majHud();
    if (this.pv <= 0) { this.planifier(1400, () => this.finir('perdu')); return; }
    this.planifier(1600, () => {
      if (c.apresErreur === 'nouvelle' && !(c.sequence && c.sequence.length)) {
        const L = this.seq.length; this.seq = [];
        while (this.seq.length < L) this.seq.push(this.tirer(this.seq[this.seq.length - 1]));
      }
      this.message(this.entr ? 'On recommence' : this.pv === 1 ? 'Dernière vie' : 'Encore ' + this.pv + ' vies', 'info');
      this.planifier(700, () => this.montrer());
    });
  },
  revoir() {
    if (this.phase !== 'joue' || this.rappels <= 0 || this.pause) return;
    this.rappels--;
    if (this.indice) { etatZone(this.ref, this.indice, 'repos'); this.indice = null; }
    this.montrer();
  },

  /* ---------- pause et infos (toute fenêtre ouverte en jeu met en pause) ---------- */
  fenetreEnPause(o) {
    this.pause = true;
    const avant = o.surFermer;
    o.surFermer = () => { this.pause = false; if (avant) avant(); };
    return fenetre(o);
  },
  mettrePause() {
    if (this.phase === 'fin' || this.pause) return;
    this.fenetreEnPause({
      titre: 'Pause', symbole: 'pause',
      corps: h('div', { class: 'pile' },
        h('p', null, 'Le temps est arrêté : chronos et lumières reprennent exactement où ils en étaient.'),
        h('p', { class: 'doux' }, this.cfg.nom + ' — ' + this.L + ' lumières en cours' + (this.entr ? ', entraînement (vies infinies).' : ', ' + this.pv + (this.pv > 1 ? ' vies.' : ' vie.')))),
      boutons: [
        { t: 'Quitter', ico: 'retour', f: () => { this.arreter(); allerMenu(); } },
        { t: 'Recommencer', ico: 'revoir', f: () => this.lancer(this.cfg, this.carte, this.opts) },
        { t: this.entr ? 'Partie normale' : 'S’entraîner', ico: this.entr ? 'coeur' : 'ampoule', f: () => this.lancer(this.cfg, this.carte, Object.assign({}, this.opts, { entrainement: !this.entr })) },
        { t: 'Reprendre', ico: 'jouer', principal: true },
      ],
    });
  },
  infoScore() {
    const rec = D.records[this.carte.id];
    this.fenetreEnPause({ titre: 'Lumières', symbole: 'ampoule', corps: h('div', { class: 'pile' },
      h('p', null, `Manche ${Math.max(1, this.manche)} : la séquence fait ${this.L} lumière${this.L > 1 ? 's' : ''}. Chaque manche réussie en ajoute ${this.cfg.ajout}.`),
      h('p', null, 'Meilleur enchaînement de cette partie : ', h('b', null, String(this.score))),
      h('p', null, 'Record sur cette carte : ', h('b', null, rec ? String(rec) : 'aucun')),
      this.cfg.objectif ? h('p', null, 'Objectif : réussir ' + this.cfg.objectif + ' lumières.') : null),
      boutons: [{ t: 'Reprendre', principal: true }] });
  },
  infoPv() {
    this.fenetreEnPause({ titre: 'Vies', symbole: 'coeur', corps: h('div', { class: 'pile' },
      h('p', null, this.entr ? 'Entraînement : vies infinies, une erreur ne fait que rejouer la séquence.' : `Il te reste ${this.pv} vie${this.pv > 1 ? 's' : ''} sur ${this.cfg.pv}.`),
      h('p', null, this.cfg.apresErreur === 'meme' ? 'Après une erreur, la même séquence est rejouée depuis le début.' : 'Après une erreur, une nouvelle séquence de la même longueur est tirée.'),
      this.entr ? null : h('p', null, 'Quand la dernière vie est perdue, la partie s’arrête.')),
      boutons: [{ t: 'Reprendre', principal: true }] });
  },
  infoChrono() {
    const c = this.cfg, lignes = [];
    if (c.chronoAppui) lignes.push(h('p', null, `Temps par appui : ${c.chronoAppui} s entre deux appuis (la barre en haut). Trop lent = une vie perdue.`));
    if (c.chronoManche) lignes.push(h('p', null, `Temps par manche : ${c.chronoManche} s pour reproduire toute la séquence.`));
    if (c.chronoPartie) lignes.push(h('p', null, `Chrono de partie : ${formatDuree(c.chronoPartie)} au total. À zéro, la partie s’arrête et ton meilleur enchaînement compte.`));
    this.fenetreEnPause({ titre: 'Chronos', symbole: 'chrono', corps: h('div', { class: 'pile' }, lignes), boutons: [{ t: 'Reprendre', principal: true }] });
  },
  infoConfig() {
    this.fenetreEnPause({ titre: this.cfg.nom, symbole: 'liste', corps: this.opts.defi ? resumeRegles(this.cfg, this.carte, { lib: 'Ton meilleur score à ce défi', v: D.defis[this.opts.defi] }) : resumeRegles(this.cfg, this.carte), large: true, boutons: [{ t: 'Reprendre', principal: true }] });
  },

  /* ---------- fin ---------- */
  finir(raison) {
    if (this.phase === 'fin') return;
    this.phase = 'fin';
    this.evts = [];
    this.message(raison === 'victoire' ? 'Victoire !' : raison === 'temps' ? 'Temps écoulé' : 'Fin de la partie', raison === 'victoire' ? 'bravo' : 'rate');
    const bilan = this.entr ? { record: 0, nouveauRecord: false, entrainement: true } : this.opts.defi ? enregistrerDefi(this.opts.defi, this.score) : enregistrerRecord(this.carte.id, this.score);
    const jeton = this.jeton = {};
    setTimeout(() => { if (this.jeton === jeton && this.phase === 'fin' && $('e-jeu').classList.contains('actif')) this.ecranFin(raison, bilan); }, 700);
  },
  ecranFin(raison, b) {
    const titre = raison === 'victoire' ? 'Victoire !' : raison === 'temps' ? 'Temps écoulé' : 'Partie terminée';
    const corps = h('div', { class: 'fin' },
      h('div', { class: 'fin-score' }, h('span', null, 'Enchaînement réussi'), h('b', null, String(this.score)),
        b.nouveauRecord ? h('span', { class: 'badge or' }, icone('etoile'), 'Nouveau record !') : h('span', { class: 'doux' }, b.entrainement ? 'Entraînement : le score ne compte pas pour les records.' : b.record ? (b.defi ? 'Ton meilleur à ce défi : ' : 'Record sur cette carte : ') + b.record : '')));
    const boutons = [{ t: 'Menu', ico: 'retour', f: () => allerMenu() }];
    if (!this.opts.defi && trouverConfig(this.cfg.id)) boutons.push({ t: 'Modifier', ico: 'modifier', f: () => ouvrirReglage(trouverConfig(this.cfg.id)) });
    if (this.opts.defi) { const d = Object.values(cacheDefis).find((q) => q.cle === this.opts.defi); if (d) boutons.push(boutonGarderDefi(d)); }
    boutons.push({ t: 'Rejouer', ico: 'revoir', principal: true, f: () => this.lancer(this.cfg, this.carte, this.opts) });
    fenetre({ titre, symbole: raison === 'victoire' ? 'succes' : 'ampoule', corps, boutons, surFermer: () => setTimeout(() => { if (this.phase === 'fin' && $('e-jeu').classList.contains('actif')) allerMenu(); }, 0) });
  },
};

/* clavier en jeu : Espace = revoir, Échap = pause (pas de touche par zone) */
document.addEventListener('keydown', (e) => {
  if (!$('e-jeu').classList.contains('actif') || pileFenetres.length || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 'Escape') { Partie.mettrePause(); return; }
  if (e.key === ' ') { e.preventDefault(); Partie.revoir(); return; }
});
function formatDuree(sec) {
  if (sec < 60) return sec + ' s';
  const m = Math.floor(sec / 60), r = sec % 60;
  return m + ' min' + (r ? ' ' + r + ' s' : '');
}
