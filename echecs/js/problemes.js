/* Problèmes : des positions tirées de vraies erreurs, où il faut trouver toute la suite gagnante (3 à 7 coups).
   Chaque coup à trouver est le SEUL qui gagne (vérifié par Stockfish, voir outils/generer-problemes.js).
   Le jeu connaît la solution : chaque coup est jugé tout de suite. On joue toujours les blancs (les problèmes
   « aux noirs » sont retournés en miroir, couleurs échangées : c'est exactement la même idée).
   Données : window.PROBLEMES = [{ id, niveau, f: fen avant l'erreur, e: erreur, s: 'solution', n, m: mat }] */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const CLE = 'echecs.problemes';
  const NIVEAUX = [{ id: 'difficile', nom: '1' }, { id: 'tres', nom: '2' }, { id: 'extreme', nom: '3' }];
  // rangement : ce que le problème entraîne (début, milieu ou fin de partie), du plus facile au plus dur
  const PHASES = [{ id: 'debut', nom: 'Début de partie' }, { id: 'milieu', nom: 'Milieu de partie' }, { id: 'fin', nom: 'Fin de partie' }];
  const RANG = { difficile: 0, tres: 1, extreme: 2 };
  function phase(fen) {
    const c = fen.split(' ');
    let pieces = 0, materiel = 0;
    for (const ch of c[0]) { const v = { q: 9, r: 5, b: 3, n: 3 }[ch.toLowerCase()]; if (v) { pieces++; materiel += v; } }
    if (materiel <= 26 || pieces <= 6) return 'fin';
    return (Number(c[5]) || 1) <= 12 ? 'debut' : 'milieu';
  }
  const T_REPONSE = 220;   // l'adversaire répond presque tout de suite
  const T_ERREUR = 650;    // un mauvais coup reste affiché ce temps-là, puis il est repris
  const T_SOLUTION = 1900; // « Solution » : temps entre deux coups, pour avoir le temps de voir et comprendre

  function lire() {
    try { const d = JSON.parse(localStorage.getItem(CLE) || 'null'); if (d && d.res) return d; } catch (e) { /* rien */ }
    return { phase: 'debut', res: {}, actuel: {} };
  }
  function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) { /* plein */ } }

  // ---------- miroir : le camp noir devient le camp blanc ----------
  const miroirCase = (c) => c[0] + (9 - Number(c[1]));
  const miroirCoup = (u) => miroirCase(u.slice(0, 2)) + miroirCase(u.slice(2, 4)) + u.slice(4);
  const casse = (t) => t.replace(/[a-zA-Z]/g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()));
  function miroirFen(fen) {
    const c = fen.split(' ');
    const plac = c[0].split('/').reverse().map(casse).join('/');
    let roque = c[2] === '-' ? '-' : casse(c[2]).split('').sort((a, b) => 'KQkq'.indexOf(a) - 'KQkq'.indexOf(b)).join('');
    const ep = c[3] === '-' ? '-' : miroirCase(c[3]);
    return [plac, c[1] === 'w' ? 'b' : 'w', roque, ep, c[4] || '0', c[5] || '1'].join(' ');
  }
  function normaliser(x) {
    // fen avant l'erreur : si ce sont les blancs qui se trompent, c'est aux noirs de résoudre → miroir
    if (x.f.split(' ')[1] !== 'w') return x;
    return Object.assign({}, x, { f: miroirFen(x.f), e: miroirCoup(x.e), s: x.s.split(' ').map(miroirCoup).join(' ') });
  }

  const P = {
    plateau: null,
    pb: null,        // problème affiché
    partie: null,
    k: 0,            // coups de la solution déjà joués
    etat: 'joue',    // joue | reponse (l'adversaire va répondre) | erreur | solution | fini
    aide: 0,
    rate: false,
    premove: null,
    minuteur: null,
    vue: null,       // ← / → : nombre de coups affichés quand on regarde un coup d'avant (null = le présent)
    indiceK: -1,     // coup de la solution auquel se rapportent les indices déjà donnés
    indiceN: 0,      // 1er clic : la pièce ; 2e clic : où elle va

    init() {
      // les problèmes restent les mêmes (et ceux déjà réussis le restent) : ils sont seulement rangés autrement
      window.PROBLEMES = (window.PROBLEMES || []).map(normaliser).map((x, i) => Object.assign(x, { phase: phase(x.f), ordre: i }))
        .sort((a, b) => RANG[a.niveau] - RANG[b.niveau] || a.ordre - b.ordre);
      this.plateau = new window.Plateau($('#plateau-probleme'), {
        surCoup: (uci) => this.surCoup(uci), reperes: true,
        surClicVide: () => { if (this.premove) { this.premove = null; this.plateau.marquerPremove(null); } }
      });
      this.plateau.bloquer();
      $('#pb-indice').addEventListener('click', () => this.indice());
      $('#pb-coach').addEventListener('click', () => this.coach());
      $('#pb-recommencer').addEventListener('click', () => this.charger(this.pb));
      $('#pb-suivant').addEventListener('click', () => this.aller(1));
      $('#pb-precedent').addEventListener('click', () => this.aller(-1));
      $('#pb-retourner').addEventListener('click', () => { this.plateau.retourner(!this.plateau.retourne); this.dessiner(false); });
      $('#pb-effacer-reperes').addEventListener('click', () => this.plateau.effacerReperes());
      document.querySelectorAll('#pb-niveaux button').forEach((b) => b.addEventListener('click', () => {
        const d = lire(); d.phase = b.dataset.phase; ecrire(d);
        this.ouvrir();
      }));
    },

    liste(ph) { return (window.PROBLEMES || []).filter((x) => x.phase === ph); },
    phaseChoisie(d) { return PHASES.some((x) => x.id === d.phase) ? d.phase : 'debut'; },

    ouvrir() {
      const d = lire();
      const ph = this.phaseChoisie(d);
      const l = this.liste(ph);
      window.App.ecran('problemes');
      if (!l.length) { $('#pb-consigne').textContent = 'Aucun problème ici.'; return; }
      let pb = l.find((x) => x.id === d.actuel[ph]);
      if (!pb) pb = l.find((x) => d.res[x.id] !== 'ok') || l[0];
      this.charger(pb);
    },

    aller(sens) {
      const d = lire();
      const l = this.liste(this.pb ? this.pb.phase : this.phaseChoisie(d));
      let i = l.indexOf(this.pb) + sens;
      if (i < 0) i = l.length - 1;
      if (i >= l.length) i = 0;
      this.charger(l[i]);
    },

    // garder : on recommence après une erreur (les erreurs et aides déjà faites comptent toujours)
    charger(pb, garder) {
      if (!pb) return;
      if (window.Coach && window.Coach.ouvert()) window.Coach.fermer(true);
      clearTimeout(this.minuteur);
      if (this.partie) this.partie.detruire();
      this.pb = pb;
      this.sol = pb.s.split(' ');
      this.k = 0;
      if (!garder) { this.aide = 0; this.rate = false; }
      this.indiceK = -1; this.indiceN = 0; this.vue = null;
      this.premove = null; this.plateau.marquerPremove(null);
      const d = lire(); d.actuel[pb.phase] = pb.id; ecrire(d);
      this.partie = new window.Regles.Partie(window.Config.variante(), pb.f, []);
      this.plateau.retourner(false);
      this.plateau.effacerFleches();
      this.plateau.effacerReperes();
      this.dessiner(false);
      this.message('');
      // l'erreur des noirs est jouée sous tes yeux (on peut déjà préparer son coup : pré-move)
      this.etat = 'reponse';
      this.autoriser();
      this.majTextes();
      this.minuteur = setTimeout(() => this.repondre(pb.e, true), 450);
    },

    // coup de l'adversaire (son erreur au début, puis ses réponses forcées)
    repondre(uci, debut) {
      this.jouer(uci);
      if (!debut) this.k++;
      this.etat = 'joue';
      this.majTextes();
      // pré-move prêt : il est joué tout de suite
      const u = this.premove;
      this.premove = null; this.plateau.marquerPremove(null);
      if (u && this.partie.legaux().includes(u)) { this.surCoup(u); return; }
      this.autoriser();
    },

    jouer(uci) {
      const p = this.partie;
      const prise = this.estPrise(uci);
      if (!p.jouer(uci)) return false;
      if (p.echec()) window.Son.echec();
      else if (prise) window.Son.prise();
      else if (/^O-O/.test(p.sansEn[p.sansEn.length - 1] || '')) window.Son.roque();
      else window.Son.coup();
      this.dessiner(true);
      return true;
    },
    estPrise(uci) { try { return this.partie.board.isCapture(uci); } catch (e) { return false; } },

    // dessine le présent (et quitte la vue d'un coup d'avant)
    dessiner(animer) {
      this.vue = null;
      const p = this.partie;
      const pos = window.Regles.lireFen(p.fen);
      const echec = window.App.caseRoiEnEchec(pos, p);
      this.plateau.afficher(pos, { variante: p.v, dernier: window.App.dernierCoupCases(p.coups[p.coups.length - 1]), echec, animer: !!animer });
      this.majVue();
    },

    // ← / → : revoir les coups d'avant sans rien changer au problème
    voir(n) {
      const p = this.partie;
      const total = p.coups.length;
      n = Math.max(0, Math.min(total, n));
      if (n === total) { this.dessiner(true); this.autoriser(); return; }
      this.vue = n;
      let t;
      try { t = new window.Regles.Partie(p.v, this.pb.f, p.coups.slice(0, n)); } catch (e) { return; }
      const pos = window.Regles.lireFen(t.fen);
      const echec = window.App.caseRoiEnEchec(pos, t);
      t.detruire();
      this.plateau.effacerFleches();
      this.plateau.bloquer();
      this.plateau.afficher(pos, { variante: p.v, dernier: window.App.dernierCoupCases(p.coups[n - 1]), echec, animer: true });
      this.majVue();
    },

    majVue() {
      const b = $('#pb-vue');
      if (!b) return;
      if (this.vue == null) { b.classList.add('cachee'); return; }
      b.classList.remove('cachee');
      b.textContent = '⏪ Coup ' + this.vue + ' / ' + this.partie.coups.length + ' · → pour revenir au présent';
    },

    autoriser() {
      if (window.Coach && window.Coach.ouvert()) return;
      if (this.vue != null) { this.plateau.bloquer(); return; }
      if (this.etat === 'joue') this.plateau.autoriser(this.partie.legaux(), 'w');
      // pendant que les noirs vont jouer : pré-move
      else if (this.etat === 'reponse') this.plateau.autoriser(window.Regles.premoves(this.partie.v, this.partie.fen), 'w');
      else this.plateau.bloquer();
    },

    surCoup(uci) {
      if (this.etat === 'reponse') { this.premove = uci; this.plateau.marquerPremove(uci); return; }
      if (this.etat !== 'joue') return;
      const attendu = this.sol[this.k];
      const dernier = this.k === this.sol.length - 1;
      this.plateau.effacerFleches();
      if (uci === attendu || this.matAussi(uci, dernier)) {
        this.jouer(uci);
        this.k++;
        if (this.k >= this.sol.length) { this.reussi(); return; }
        this.message('✔ Juste ! Continue…', 'ok');
        this.etat = 'reponse';
        this.autoriser();
        this.majTextes();
        this.minuteur = setTimeout(() => this.repondre(this.sol[this.k]), T_REPONSE);
        return;
      }
      const san = this.sanDe(uci);
      if (!this.jouer(uci)) { this.autoriser(); return; }
      this.etat = 'erreur';
      this.plateau.bloquer();
      if (this.k === 0) {
        // raté dès le 1er coup : le problème recommence comme avec « Refaire », et ce n'est PAS compté comme raté
        this.message('✘ ' + san + ' : faux. Le problème recommence.', 'non');
        this.minuteur = setTimeout(() => {
          this.charger(this.pb, true);
          this.message('✘ ' + san + ' était faux. Le problème recommence (ça ne compte pas comme raté).', 'non');
        }, T_ERREUR);
        return;
      }
      // raté à partir du 2e coup : compté comme raté, le coup est repris et on réessaie ce coup-là
      this.rate = true;
      this.noter('rate');
      this.message('✘ ' + san + ' : faux. Un seul coup gagne ici, réessaie.', 'non');
      this.minuteur = setTimeout(() => {
        this.partie.annuler();
        this.dessiner(true);
        this.etat = 'joue';
        this.autoriser();
      }, T_ERREUR);
    },

    // au dernier coup, tout coup qui fait mat est accepté
    matAussi(uci, dernier) {
      if (!dernier || !this.pb.m) return false;
      const p = this.partie;
      if (!p.jouer(uci)) return false;
      const mat = p.finie() && p.echec();
      p.annuler();
      return mat;
    },

    sanDe(uci) {
      const p = this.partie;
      const s = p.suiteSan(p.coups.length, [uci], 1);
      return s[0] || uci;
    },

    reussi() {
      this.etat = 'fini';
      this.plateau.bloquer();
      const premier = !this.rate && !this.aide;
      if (premier) this.noter('ok', true); else this.noter('aide');
      if (premier) { window.Son.victoire(); this.plateau.feuDeJoie(); }
      else window.Son.fin();
      this.message(premier ? '🏆 Résolu du premier coup, sans aide !' : '✔ Résolu (avec ' + (this.rate ? 'des erreurs' : 'de l’aide') + ' : il comptera comme réussi quand tu le referas sans faute).', premier ? 'ok' : '');
      this.majTextes();
    },

    noter(r, force) {
      const d = lire();
      const avant = d.res[this.pb.id];
      if (force || (avant !== 'ok' && !(avant === 'aide' && r === 'rate'))) d.res[this.pb.id] = r;
      ecrire(d);
    },

    indice() {
      if (this.etat !== 'joue') return;
      if (this.vue != null) { this.dessiner(false); this.autoriser(); }
      this.aide++;
      if (!this.rate) this.noter('aide');
      const dec = window.Regles.decouper(this.sol[this.k]);
      if (!dec) return;
      // pour chaque coup à trouver : 1er clic = la pièce seulement, 2e clic = où elle va
      if (this.indiceK !== this.k) { this.indiceK = this.k; this.indiceN = 0; }
      this.indiceN++;
      if (this.indiceN === 1) {
        const pos = window.Regles.lireFen(this.partie.fen);
        const c = dec.de.charCodeAt(0) - 97, r = Number(dec.de.slice(1));
        const piece = pos.cases[pos.lignes - r] && pos.cases[pos.lignes - r][c];
        const NOMS = { k: 'le roi', q: 'la dame', r: 'une tour', b: 'un fou', n: 'un cavalier', p: 'un pion' };
        this.plateau.flechesAfficher([{ de: dec.de, vers: dec.de, couleur: 'rgba(240,197,65,0.9)' }]);
        this.message('💡 Joue ' + (piece ? NOMS[piece.l.toLowerCase()] || 'la pièce' : 'la pièce') + ' en ' + dec.de + '.', '');
      } else {
        this.plateau.flechesAfficher([{ de: dec.de, vers: dec.vers, couleur: 'rgba(240,197,65,0.9)' }]);
        this.message('💡 Le coup : ' + this.sanDe(this.sol[this.k]) + '.', '');
      }
      this.majTextes();
    },

    // Le coach explique la position : pendant le problème il dévoile le bon coup (compte comme une aide) ;
    // une fois réussi, il explique le coup qu'on regarde (← / → pour revoir un coup d'avant), comme dans le bilan.
    coach() {
      if (!this.pb || !window.Coach) return;
      if (this.etat === 'reponse' || this.etat === 'erreur' || this.etat === 'solution') return;
      const fini = this.etat === 'fini';
      const vueAvant = fini ? this.vue : null;
      let coups, joue = null;
      if (fini) {
        const tous = this.partie.coups;
        const n = Math.max(1, this.vue == null ? tous.length : this.vue);
        coups = tous.slice(0, n - 1);
        joue = tous[n - 1];
      } else {
        if (this.vue != null) this.dessiner(false);
        this.aide = Math.max(this.aide, 2); if (!this.rate) this.noter('aide');
        coups = this.partie.coups.slice();
      }
      const v = window.Config.variante();
      const f = this.pb.f;
      window.Coach.ouvrir({
        variante: v, fen0: f, coups, joue, source: 'probleme',
        lignes: async () => {
          const r = await window.App.troisMeilleurs(v, f, coups, null, 4000);
          return r ? r.lignes : [];
        },
        conteneur: $('#ecran-problemes .panneau-probleme'), plateau: this.plateau,
        restaurer: () => { if (vueAvant != null) this.voir(vueAvant); else this.dessiner(false); this.autoriser(); this.majTextes(); }
      });
    },

    solution() {
      if (this.etat === 'fini' || this.etat === 'solution' || !this.pb) return;
      clearTimeout(this.minuteur);
      if (this.etat === 'erreur') { this.partie.annuler(); this.dessiner(false); }
      if (this.etat === 'reponse') {
        // la réponse des noirs n'a pas encore été jouée
        if (!this.partie.coups.length) this.jouer(this.pb.e);
        else { this.jouer(this.sol[this.k]); this.k++; }
      }
      this.premove = null; this.plateau.marquerPremove(null);
      this.aide = Math.max(this.aide, 3);
      if (!this.rate) this.noter('aide');
      this.etat = 'solution';
      this.plateau.bloquer();
      this.plateau.effacerFleches();
      this.message('👁 Voici la solution…', '');
      const pas = () => {
        if (this.k >= this.sol.length) {
          this.etat = 'fini';
          this.message('👁 Solution : ' + this.texteSolution() + '. Ce problème reste à réussir sans aide.', '');
          this.majTextes();
          return;
        }
        this.jouer(this.sol[this.k]);
        this.k++;
        this.majTextes();
        this.minuteur = setTimeout(pas, T_SOLUTION);
      };
      this.minuteur = setTimeout(pas, 700);
    },

    texteSolution() {
      const p = new window.Regles.Partie(window.Config.variante(), this.pb.f, [this.pb.e]);
      const san = p.suiteSan(1, this.sol, this.sol.length);
      p.detruire();
      let n = Number(this.pb.f.split(' ')[5] || 1) + 1;
      const out = [];
      san.forEach((s, i) => { if (i % 2 === 0) out.push(n + '. ' + s); else { out.push(s); n++; } });
      return out.join(' ');
    },

    message(t, cls) {
      const m = $('#pb-message');
      m.textContent = t;
      m.className = 'pb-message' + (cls ? ' ' + cls : '');
    },

    majTextes() {
      const d = lire();
      const pb = this.pb;
      document.querySelectorAll('#pb-niveaux button').forEach((b) => {
        const l = this.liste(b.dataset.phase);
        const ok = l.filter((x) => d.res[x.id] === 'ok').length;
        b.classList.toggle('actif', b.dataset.phase === (pb ? pb.phase : this.phaseChoisie(d)));
        b.querySelector('.pb-compte').textContent = ok + ' / ' + l.length;
      });
      if (!pb) return;
      const l = this.liste(pb.phase);
      const nom = NIVEAUX.find((x) => x.id === pb.niveau).nom;
      const r = d.res[pb.id];
      $('#pb-titre').textContent = '🧩 ' + PHASES.find((x) => x.id === pb.phase).nom + ' · ' + (l.indexOf(pb) + 1) + ' / ' + l.length + ' · niveau ' + nom + (r === 'ok' ? ' · ✔ réussi' : '');
      const erreur = this.partie.coups.length ? this.partie.sans[0] : null;
      $('#pb-consigne').innerHTML = (erreur ? 'Les noirs viennent de jouer <b>' + erreur + '</b>. ' : 'Les noirs jouent… ')
        + 'Tu as les <b>blancs</b> : ' + (pb.m ? '<b>mat en ' + pb.n + '</b>.' : 'trouve la suite gagnante en <b>' + pb.n + ' coups</b>.');
      const et = $('#pb-etapes');
      et.innerHTML = '';
      const faits = Math.ceil(this.k / 2);
      for (let i = 0; i < pb.n; i++) {
        const s = document.createElement('span');
        s.className = 'pb-etape' + (i < faits ? ' fait' : i === faits && this.etat !== 'fini' ? ' maintenant' : '');
        et.appendChild(s);
      }
      const p = this.partie;
      $('#pb-coups').textContent = p.coups.length > 1 ? 'Coups joués : ' + p.sans.slice(1).join(', ') : '';
      $('#pb-indice').disabled = this.etat !== 'joue';
    },

    touche(e) {
      if (window.Coach && window.Coach.ouvert()) return;
      if (e.key === 'Escape') { this.plateau.effacerReperes(); return; }
      if (!this.pb || !this.partie) return;
      const ici = this.vue == null ? this.partie.coups.length : this.vue;
      if (e.key === 'ArrowLeft') { e.preventDefault(); if (ici > 0) this.voir(ici - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (this.vue != null) this.voir(ici + 1); }
    }
  };

  window.Problemes = P;
})();
