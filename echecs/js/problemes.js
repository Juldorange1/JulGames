/* Problèmes : des positions tirées de vraies erreurs, où il faut trouver toute la suite gagnante (3 à 7 coups).
   Chaque coup à trouver est le SEUL qui gagne (vérifié par Stockfish, voir outils/generer-problemes.js).
   Le jeu connaît la solution : chaque coup est jugé tout de suite. Tes pièces sont TOUJOURS les blanches : quand c'est
   le camp noir qui résout dans la vraie partie, la position est retournée en miroir (couleurs échangées, exactement la
   même idée). Le nombre de coups à trouver n'est jamais dit : ce serait un indice.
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
  // thèmes (calculés d'avance par le détecteur du coach : js/problemes-themes.js), avec un symbole chacun
  const THEMES = [
    { id: 'fourchette', sym: '🍴', nom: 'Fourchette', info: 'Une pièce attaque deux cibles à la fois : l’adversaire ne peut en sauver qu’une.' },
    { id: 'clouage', sym: '📌', nom: 'Clouage', info: 'Une pièce ne peut pas bouger sans laisser prendre plus important derrière elle.' },
    { id: 'enfilade', sym: '🗡', nom: 'Enfilade', info: 'La pièce de devant, la plus précieuse, doit partir… et celle de derrière tombe.' },
    { id: 'decouverte', sym: '💥', nom: 'Découverte', info: 'Une pièce bouge et ouvre la ligne d’une autre : deux menaces d’un coup (ou échec double).' },
    { id: 'defenseur', sym: '🎯', nom: 'Défenseur', info: 'Attaquer, éliminer ou surcharger la pièce qui défend : ce qu’elle protégeait tombe.' },
    { id: 'sacrifice', sym: '🎁', nom: 'Sacrifice', info: 'Donner du matériel exprès pour gagner plus ensuite.' },
    { id: 'mat', sym: '♚', nom: 'Mat', info: 'Une suite qui finit par échec et mat.' },
    { id: 'couloir', sym: '🚪', nom: 'Mat du couloir', info: 'Le roi est enfermé sur sa dernière rangée par ses propres pions.' },
    { id: 'promotion', sym: '♛', nom: 'Promotion', info: 'Un pion va à dame (ou menace d’y aller) et décide de tout.' },
    { id: 'calme', sym: '🤫', nom: 'Coup calme', info: 'Le premier coup n’est ni un échec ni une prise : le plus dur à voir.' },
    { id: 'defense', sym: '🛡', nom: 'Défense', info: 'L’adversaire menace quelque chose : trouve le SEUL coup qui tient la position.' },
    { id: 'materiel', sym: '💰', nom: 'Gain de matériel', info: 'Une suite précise qui gagne du matériel, sans motif particulier.' }
  ];
  const THEME = Object.fromEntries(THEMES.map((t) => [t.id, t]));
  // tutoriel : comment repérer chaque thème
  const ASTUCES = {
    fourchette: 'Cherche deux pièces adverses non protégées (ou le roi et une pièce) qu’une seule de tes pièces peut attaquer d’un coup. Le cavalier est le roi des fourchettes.',
    clouage: 'Une pièce adverse est alignée devant son roi ou sa dame : attaque-la avec un fou, une tour ou la dame. Clouée, elle ne peut plus bouger ; attaque-la encore avec un pion.',
    enfilade: 'Le contraire du clouage : la pièce la plus précieuse est DEVANT. Échec ou attaque sur la ligne : elle doit s’en aller et tu prends celle de derrière.',
    decouverte: 'Une de tes pièces cache la ligne d’une autre (fou, tour, dame). Fais-la bouger avec une menace : ça fait deux attaques en un coup.',
    defenseur: 'Regarde ce qui protège la pièce que tu veux gagner. Prends ce défenseur, chasse-le ou donne-lui deux choses à défendre en même temps.',
    sacrifice: 'Ose donner une pièce si le roi adverse se retrouve nu, ou si tu gagnes plus ensuite. Calcule toute la suite avant de lâcher la pièce.',
    mat: 'Commence par les échecs, puis les prises, puis les menaces. Compte les cases de fuite du roi : il faut toutes les couvrir.',
    couloir: 'Le roi adverse est derrière ses pions, sur sa dernière rangée, et plus rien ne la défend : une tour ou la dame qui y arrive fait mat.',
    promotion: 'Un pion proche de sa dernière rangée vaut presque une dame. Écarte ou détourne ce qui le bloque, parfois en sacrifiant.',
    calme: 'Pas d’échec, pas de prise : un coup qui prépare une menace imparable. Demande-toi ce que tu jouerais si c’était encore à toi.',
    defense: 'Avant de jouer, demande-toi toujours : que menace l’adversaire ? Puis cherche le seul coup qui pare tout (le bouton ⚠ Menaces de la partie aide à s’entraîner).',
    materiel: 'Compte les attaquants et les défenseurs de chaque pièce. Une pièce attaquée plus de fois qu’elle n’est défendue peut tomber.'
  };
  // cote d'un problème (comme un classement Elo) et révisions espacées (1, 3, 7, 21, 60 jours)
  const COTE = { difficile: 1400, tres: 1700, extreme: 2000 };
  const BOITES = [1, 3, 7, 21, 60];
  const aujourdhui = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const plusJours = (j) => { const t = new Date(); t.setDate(t.getDate() + j); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const T_REPONSE = 220;   // l'adversaire répond presque tout de suite
  const T_ERREUR = 650;    // un mauvais coup reste affiché ce temps-là, puis il est repris
  const T_SOLUTION = 1900; // « Solution » : temps entre deux coups, pour avoir le temps de voir et comprendre

  function lire() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { d = null; }
    if (!d || !d.res) d = { phase: 'debut', res: {}, actuel: {} };
    // statistiques discrètes : cote, réussite par thème, révisions, jours d'entraînement
    return Object.assign({ elo: 1200, max: 1200, th: {}, hist: {}, jours: [], theme: '', jour: null }, d);
  }
  function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) { /* plein */ } }
  // ---------- miroir : le camp qui résout prend toujours les pièces blanches ----------
  const miroirCase = (c) => c[0] + (9 - Number(c[1]));
  const miroirCoup = (u) => miroirCase(u.slice(0, 2)) + miroirCase(u.slice(2, 4)) + u.slice(4);
  const casse = (t) => t.replace(/[a-zA-Z]/g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()));
  function miroirFen(fen) {
    const c = fen.split(' ');
    const plac = c[0].split('/').reverse().map(casse).join('/');
    const roque = c[2] === '-' ? '-' : casse(c[2]).split('').sort((a, b) => 'KQkq'.indexOf(a) - 'KQkq'.indexOf(b)).join('');
    const ep = c[3] === '-' ? '-' : miroirCase(c[3]);
    return [plac, c[1] === 'w' ? 'b' : 'w', roque, ep, c[4] || '0', c[5] || '1'].join(' ');
  }
  // fen avant l'erreur : celui qui se trompe a le trait ; si ce sont les blancs, miroir (tu résous avec les blancs)
  function normaliser(x) {
    if (x.f.split(' ')[1] !== 'w') return Object.assign({}, x, { joueur: 'w' });
    return Object.assign({}, x, { joueur: 'w', f: miroirFen(x.f), e: miroirCoup(x.e), s: x.s.split(' ').map(miroirCoup).join(' ') });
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
      let TH = window.PROBLEMES_THEMES || {};
      if (typeof TH === 'string') TH = Object.fromEntries(TH.split(';').map((x) => x.split('=')));
      window.PROBLEMES = (window.PROBLEMES || []).map(normaliser).map((x, i) => {
        let t = (TH[x.id] || '').split(' ').filter((y) => THEME[y]);
        if (x.d && !t.includes('defense')) t.unshift('defense');
        if (!t.filter((y) => y !== 'mat').length && !x.d) t.push('materiel');
        return Object.assign(x, { phase: phase(x.f), ordre: i, themes: t, cote: COTE[x.niveau] + (x.n - 3) * 60 });
      }).sort((a, b) => RANG[a.niveau] - RANG[b.niveau] || a.ordre - b.ordre);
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
      $('#pb-theme').addEventListener('click', () => this.choisirTheme());
      $('#pb-stats').addEventListener('click', () => this.stats());
      $('#pb-statut').addEventListener('click', () => this.infoStatut());
    },

    // mode = début / milieu / fin (avec le thème choisi) ou « jour » (l'entraînement du jour)
    liste(mode, d) {
      d = d || lire();
      if (mode === 'jour') { this.construireJour(d); const ids = (d.jour && d.jour.ids) || []; return ids.map((id) => window.PROBLEMES.find((x) => x.id === id)).filter(Boolean); }
      return (window.PROBLEMES || []).filter((x) => x.phase === mode && (!d.theme || x.themes.includes(d.theme)));
    },
    phaseChoisie(d) { return d.phase === 'jour' || PHASES.some((x) => x.id === d.phase) ? d.phase : 'debut'; },

    ouvrir(pbVoulu) {
      const d = lire();
      const ph = this.phaseChoisie(d);
      this.mode = ph;
      const l = this.liste(ph, d);
      ecrire(d);
      window.App.ecran('problemes');
      if (!l.length) { this.majTextes(); $('#pb-titre').textContent = ''; $('#pb-consigne').textContent = 'Aucun problème ici avec ce thème : choisis un autre thème ou une autre partie de la partie.'; return; }
      let pb = pbVoulu && l.includes(pbVoulu) ? pbVoulu : l.find((x) => x.id === d.actuel[ph]);
      if (!pb || (ph === 'jour' && this.faitAujourdhui(d, pb.id))) pb = l.find((x) => (ph === 'jour' ? !this.faitAujourdhui(d, x.id) : d.res[x.id] !== 'ok')) || pb || l[0];
      this.charger(pb);
    },
    faitAujourdhui(d, id) { const h = d.hist[id]; return !!(h && h.date === aujourdhui()); },

    aller(sens) {
      const l = this.liste(this.mode || this.phaseChoisie(lire()));
      if (!l.length) return;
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
      if (!garder) { this.aide = 0; this.rate = false; this.compte = false; this.exempleEnCours = false; this.raisons = new Set(); }
      this.indiceK = -1; this.indiceN = 0; this.vue = null;
      this.premove = null; this.plateau.marquerPremove(null);
      const d = lire(); d.actuel[this.mode || pb.phase] = pb.id; ecrire(d);
      this.partie = new window.Regles.Partie(window.Config.variante(), pb.f, []);
      this.plateau.retourner(pb.joueur === 'b');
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
      if (this.etat === 'joue') this.plateau.autoriser(this.partie.legaux(), this.pb.joueur);
      // pendant que les noirs vont jouer : pré-move
      else if (this.etat === 'reponse') this.plateau.autoriser(window.Regles.premoves(this.partie.v, this.partie.fen), this.pb.joueur);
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
      this.raisons.add('une faute');
      this.noter('rate');
      this.compter(false);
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
      const ec = this.compter(premier);
      if (premier) { window.Son.victoire(); this.plateau.feuDeJoie(); }
      else window.Son.fin();
      const th = this.pb.themes.map((t) => THEME[t].sym + ' ' + THEME[t].nom).join(', ');
      this.message((premier ? '🏆 Résolu du premier coup, sans aide !' : '✔ Résolu (avec ' + (this.rate ? 'des erreurs' : 'de l’aide') + ' : il reviendra demain pour le refaire sans faute).') +
        (ec ? ' Cote ' + ec.apres + ' (' + (ec.apres >= ec.avant ? '+' : '') + (ec.apres - ec.avant) + ').' : '') + (th ? ' Thème : ' + th + '.' : ''), premier ? 'ok' : '');
      this.majTextes();
    },

    noter(r, force) {
      const d = lire();
      const avant = d.res[this.pb.id];
      if (force || (avant !== 'ok' && !(avant === 'aide' && r === 'rate'))) d.res[this.pb.id] = r;
      ecrire(d);
      this.majStatut();
    },

    indice() {
      if (this.etat !== 'joue') return;
      if (this.vue != null) { this.dessiner(false); this.autoriser(); }
      this.aide++;
      this.raisons.add('un indice');
      if (!this.rate) this.noter('aide');
      this.compter(false);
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
        this.aide = Math.max(this.aide, 2); this.raisons.add('le coach'); if (!this.rate) this.noter('aide');
        this.compter(false);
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
      this.raisons.add('la solution');
      if (!this.rate && !this.exempleEnCours) this.noter('aide');
      this.etat = 'solution';
      this.plateau.bloquer();
      this.plateau.effacerFleches();
      this.message(this.exempleEnCours ? '📘 Exemple de ' + this.pb.themes.map((t) => THEME[t].sym + ' ' + THEME[t].nom).join(', ') + ' : regarde bien…' : '👁 Voici la solution…', '');
      const pas = () => {
        if (this.k >= this.sol.length) {
          this.etat = 'fini';
          this.message(this.exempleEnCours ? '📘 Exemple : ' + this.texteSolution() + '. ← / → pour revoir chaque coup.' : '👁 Solution : ' + this.texteSolution() + '. Ce problème reste à réussir sans aide.', '');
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
      // numéros des coups : 12. … pour les noirs
      let n = Number(this.pb.f.split(' ')[5] || 1) + (this.pb.joueur === 'w' ? 1 : 0);
      const out = [];
      san.forEach((s, i) => {
        const blanc = (i % 2 === 0) === (this.pb.joueur === 'w');
        if (blanc) out.push(n + '. ' + s); else { out.push(i === 0 ? n + '… ' + s : s); n++; }
      });
      return out.join(' ');
    },

    // ---------- statistiques discrètes ----------
    // une fois par essai : réussi du premier coup sans aide, ou non. Met à jour la cote, les thèmes et les révisions.
    compter(succes) {
      if (this.compte || !this.pb) return null;
      this.compte = true;
      const d = lire(), pb = this.pb, j = aujourdhui();
      const h = d.hist[pb.id] || { boite: 0, essais: 0, ok: 0 };
      const dejaAujourdhui = h.date === j;
      let ec = null;
      if (!dejaAujourdhui) {
        // cote : comme un classement Elo, contre la cote du problème
        const avant = d.elo, attendu = 1 / (1 + Math.pow(10, (pb.cote - avant) / 400));
        const nb = Object.values(d.hist).reduce((a, x) => a + (x.essais || 0), 0);
        d.elo = Math.max(400, Math.round(avant + (nb < 30 ? 40 : 20) * ((succes ? 1 : 0) - attendu)));
        d.max = Math.max(d.max || d.elo, d.elo);
        ec = { avant, apres: d.elo };
        for (const t of pb.themes) { const x = d.th[t] || { e: 0, r: 0 }; x.e++; if (succes) x.r++; d.th[t] = x; }
        h.essais++; if (succes) h.ok++;
      }
      // révision espacée : raté → demain ; réussi → de plus en plus tard
      if (succes) h.boite = Math.min(BOITES.length - 1, h.essais <= 1 ? 2 : h.boite + 1); else h.boite = 0;
      h.prochain = plusJours(BOITES[h.boite]);
      h.date = j;
      d.hist[pb.id] = h;
      if (!d.jours.includes(j)) { d.jours.push(j); d.jours = d.jours.slice(-400); }
      ecrire(d);
      return ec;
    },
    // réussite d'un thème (avec un petit a priori, pour ne pas juger sur un seul essai)
    taux(d, t) { const x = d.th[t] || { e: 0, r: 0 }; return (x.r + 1) / (x.e + 2); },
    // ---------- entraînement du jour : 10 problèmes choisis pour toi ----------
    construireJour(d) {
      const j = aujourdhui();
      if (d.jour && d.jour.date === j && d.jour.ids.length) return;
      const tous = window.PROBLEMES || [];
      // 1) les révisions dues (d'abord ceux ratés), 4 au plus
      const dus = tous.filter((x) => d.hist[x.id] && d.hist[x.id].prochain && d.hist[x.id].prochain <= j)
        .sort((a, b) => d.hist[a.id].boite - d.hist[b.id].boite || (d.hist[a.id].prochain < d.hist[b.id].prochain ? -1 : 1)).slice(0, 4);
      // 2) des problèmes nouveaux, proches de ta cote, surtout dans tes thèmes les plus faibles
      const pris = new Set(dus.map((x) => x.id));
      let ecart = 200, cands = [];
      while (cands.length < 30 && ecart <= 1200) { cands = tous.filter((x) => !d.hist[x.id] && d.res[x.id] !== 'ok' && Math.abs(x.cote - d.elo) <= ecart); ecart += 200; }
      if (!cands.length) cands = tous.filter((x) => !pris.has(x.id));
      const poids = (x) => Math.max(...x.themes.map((t) => 1.6 - this.taux(d, t)));
      const choix = dus.slice();
      while (choix.length < 10 && cands.length) {
        const tot = cands.reduce((a, x) => a + poids(x), 0);
        let r = Math.random() * tot, k = 0;
        for (; k < cands.length - 1; k++) { r -= poids(cands[k]); if (r < 0) break; }
        choix.push(cands[k]); cands.splice(k, 1);
      }
      choix.sort((a, b) => a.cote - b.cote);
      d.jour = { date: j, ids: choix.map((x) => x.id) };
      ecrire(d);
    },
    // ---------- choix du thème ----------
    choisirTheme() {
      const d = lire();
      const ph = this.mode === 'jour' ? null : this.mode;
      const nb = (t) => (window.PROBLEMES || []).filter((x) => (!ph || x.phase === ph) && (!t || x.themes.includes(t))).length;
      const html = '<h2>🏷 Thème des problèmes</h2><p>Choisis ce que tu veux travailler' + (ph ? ' (' + PHASES.find((x) => x.id === ph).nom.toLowerCase() + ')' : '') + '.</p><div class="pb-themes">' +
        '<button data-t="" class="' + (!d.theme ? 'actif' : '') + '"><span class="pb-sym">✳</span><b>Tous</b><span>' + nb('') + '</span></button>' +
        THEMES.map((t) => '<button data-t="' + t.id + '" title="' + t.info + '" class="' + (d.theme === t.id ? 'actif' : '') + '"' + (nb(t.id) ? '' : ' disabled') + '><span class="pb-sym">' + t.sym + '</span><b>' + t.nom + '</b><span>' + nb(t.id) + '</span></button>').join('') + '</div>';
      const m = window.App.modale(html, [{ texte: '📘 Apprendre les thèmes', action: () => this.tutoriel() }, { texte: 'Fermer' }]);
      m.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
        const x = lire(); x.theme = b.dataset.t; if (x.phase === 'jour') x.phase = this.pb ? this.pb.phase : 'debut'; ecrire(x);
        window.App.fermerModale();
        this.ouvrir();
      }));
    },
    // ---------- tutoriel des thèmes : un onglet par thème, avec un exemple joué sous tes yeux ----------
    tutoriel(id) {
      const t = THEME[id] || THEMES[0];
      const html = '<h2>📘 Les thèmes</h2><div class="pb-tuto-onglets">' +
        THEMES.map((x) => '<button data-o="' + x.id + '" title="' + x.nom + '" class="' + (x.id === t.id ? 'actif' : '') + '">' + x.sym + '</button>').join('') + '</div>' +
        '<h3>' + t.sym + ' ' + t.nom + '</h3><p>' + t.info + '</p><p>💡 ' + ASTUCES[t.id] + '</p>';
      const nb = (window.PROBLEMES || []).filter((x) => x.themes.includes(t.id)).length;
      const m = window.App.modale(html, [
        { texte: '▶ Voir un exemple', classe: 'principal', action: () => this.exemple(t.id) },
        { texte: '🧩 M’entraîner (' + nb + ')', action: () => { const x = lire(); x.theme = t.id; if (x.phase === 'jour') x.phase = 'debut'; ecrire(x); this.ouvrir(); } },
        { texte: 'Fermer' }
      ]);
      m.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { window.App.fermerModale(); this.tutoriel(b.dataset.o); }));
    },
    // exemple : le problème le plus simple du thème, solution jouée lentement (ne compte pas dans tes statistiques)
    exemple(id) {
      const d = lire();
      const l = (window.PROBLEMES || []).filter((x) => x.themes.includes(id)).sort((a, b) => (d.res[b.id] === 'ok') - (d.res[a.id] === 'ok') || a.cote - b.cote);
      if (!l.length) return;
      const pb = l[0];
      d.theme = id; d.phase = pb.phase; ecrire(d);
      this.ouvrir(pb);
      if (this.pb !== pb) return;
      this.exempleEnCours = true;
      this.solution();
    },
    // ---------- tes statistiques ----------
    stats() {
      const d = lire();
      const j = aujourdhui();
      let serie = 0;
      for (let k = 0; k < 400; k++) { if (d.jours.includes(plusJours(-k))) serie++; else if (k > 0) break; }
      const essais = Object.values(d.hist).reduce((a, x) => a + (x.essais || 0), 0);
      const ok = Object.values(d.hist).reduce((a, x) => a + (x.ok || 0), 0);
      const lignes = THEMES.filter((t) => d.th[t.id] && d.th[t.id].e).map((t) => {
        const x = d.th[t.id], pc = Math.round(100 * x.r / x.e);
        return '<button class="pb-stat" data-t="' + t.id + '" title="' + t.info + '"><span class="pb-sym">' + t.sym + '</span><b>' + t.nom + '</b><span class="pb-jauge"><span style="width:' + pc + '%;background:' + (pc >= 70 ? '#78c850' : pc >= 45 ? '#f0c541' : '#ff8a7a') + '"></span></span><span>' + pc + ' % (' + x.r + '/' + x.e + ')</span></button>';
      });
      const faible = THEMES.filter((t) => d.th[t.id] && d.th[t.id].e >= 3).sort((a, b) => this.taux(d, a.id) - this.taux(d, b.id))[0];
      const html = '<h2>📊 Tes statistiques</h2>' +
        '<div class="pb-stat-tete"><div><b>' + d.elo + '</b><span>cote (record ' + (d.max || d.elo) + ')</span></div><div><b>' + serie + '</b><span>jour' + (serie > 1 ? 's' : '') + ' de suite</span></div><div><b>' + (essais ? Math.round(100 * ok / essais) : 0) + ' %</b><span>réussis du 1er coup (' + essais + ')</span></div></div>' +
        (lignes.length ? '<div class="pb-stats">' + lignes.join('') + '</div>' + (faible ? '<p>Ton point faible : <b>' + faible.sym + ' ' + faible.nom + '</b>. L’entraînement du jour t’en donne plus. Clique un thème pour le travailler.</p>' : '<p>Clique un thème pour le travailler.</p>')
          : '<p>Pas encore de statistiques : fais quelques problèmes, elles se remplissent toutes seules.</p>');
      const m = window.App.modale(html, [{ texte: 'Fermer' }]);
      m.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
        const x = lire(); x.theme = b.dataset.t; if (x.phase === 'jour') x.phase = this.pb ? this.pb.phase : 'debut'; ecrire(x);
        window.App.fermerModale();
        this.ouvrir();
      }));
    },

    message(t, cls) {
      const m = $('#pb-message');
      m.textContent = t;
      m.className = 'pb-message' + (cls ? ' ' + cls : '');
    },

    majTextes() {
      const d = lire();
      const pb = this.pb;
      const mode = this.mode || this.phaseChoisie(d);
      document.querySelectorAll('#pb-niveaux button').forEach((b) => {
        const l = this.liste(b.dataset.phase, d);
        const ok = b.dataset.phase === 'jour' ? l.filter((x) => this.faitAujourdhui(d, x.id)).length : l.filter((x) => d.res[x.id] === 'ok').length;
        b.classList.toggle('actif', b.dataset.phase === mode);
        b.querySelector('.pb-compte').textContent = ok + ' / ' + l.length + (b.dataset.phase === 'jour' && l.length && ok === l.length ? ' ✔' : '');
      });
      const t = THEME[d.theme];
      $('#pb-theme').textContent = mode === 'jour' ? '🏷 Thèmes variés' : t ? t.sym + ' ' + t.nom : '🏷 Tous les thèmes';
      $('#pb-stats').textContent = '📊 Cote ' + d.elo;
      if (!pb) return;
      const l = this.liste(mode, d);
      const nom = NIVEAUX.find((x) => x.id === pb.niveau).nom;
      const r = d.res[pb.id];
      $('#pb-titre').textContent = (mode === 'jour' ? '🎯 Du jour' : '🧩 ' + PHASES.find((x) => x.id === pb.phase).nom) + ' · ' + (l.indexOf(pb) + 1) + ' / ' + l.length + ' · niveau ' + nom + (r === 'ok' ? ' · ✔ réussi' : '');
      const erreur = this.partie.coups.length ? this.partie.sans[0] : null;
      // le nombre de coups n'est jamais dit (ce serait un indice) : seulement ceux déjà trouvés
      $('#pb-consigne').innerHTML = (erreur ? 'L’adversaire vient de jouer <b>' + erreur + '</b>. ' : 'L’adversaire joue… ')
        + '♔ À toi : ' + (pb.d ? 'il menace quelque chose, <b>défends-toi</b> avec le seul coup qui tient, jusqu’à ce que la position soit sauvée.'
          : 'trouve toute la suite gagnante.');
      this.majStatut();
      const et = $('#pb-etapes');
      et.innerHTML = '';
      const faits = Math.ceil(this.k / 2);
      const montres = this.etat === 'fini' ? pb.n : faits + 1;
      for (let i = 0; i < montres; i++) {
        const s = document.createElement('span');
        s.className = 'pb-etape' + (i < faits ? ' fait' : i === faits && this.etat !== 'fini' ? ' maintenant' : '');
        et.appendChild(s);
      }
      const p = this.partie;
      $('#pb-coups').textContent = ''; // jamais de liste des coups joués
      $('#pb-indice').disabled = this.etat !== 'joue';
    },

    // ce que l'essai deviendra : compté comme réussi (sans faute ni aide) ou non, et pourquoi
    majStatut() {
      const el = $('#pb-statut');
      if (!el || !this.pb) return;
      const r = [...(this.raisons || [])];
      let t, cls;
      if (this.exempleEnCours) { t = '📘 Exemple : ne compte pas'; cls = ''; }
      else if (this.etat === 'fini') {
        if (!r.length) { t = '🏆 Compté comme réussi'; cls = 'ok'; }
        else { t = '✘ Pas compté comme réussi (' + r.join(', ') + ')'; cls = 'non'; }
      } else if (!r.length) { t = '✔ Sans faute ni aide : il comptera comme réussi'; cls = 'ok'; }
      else { t = '✘ Ne comptera pas comme réussi (' + r.join(', ') + ')'; cls = 'non'; }
      el.textContent = t;
      el.className = 'pb-statut' + (cls ? ' ' + cls : '');
    },
    infoStatut() {
      window.App.modale('<h2>✔ Quand un problème compte-t-il comme réussi ?</h2>' +
        '<p>Il faut trouver <b>toute la suite</b> sans faute et sans aide.</p>' +
        '<p>✘ Ne compte pas : une <b>faute</b> à partir de ton 2e coup, un <b>indice</b>, le <b>coach</b> ou la <b>solution</b>. Le problème revient alors dans l’entraînement du jour pour le refaire sans faute.</p>' +
        '<p>↻ Une faute dès ton <b>1er coup</b> fait seulement recommencer le problème : elle ne compte pas contre toi.</p>' +
        '<p>Ce qui est en haut te le dit à tout moment.</p>', [{ texte: 'Fermer' }]);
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
