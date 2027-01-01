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
  const nomPhase = (x) => (x.phase === 'secret' ? 'Secret' : PHASES.find((y) => y.id === x.phase).nom);
  const connue = (ph) => PHASES.some((y) => y.id === ph); // début, milieu ou fin
  // problèmes secrets : chaque parchemin trouvé dans les coffres en ouvre quelques-uns
  const SECRETS = () => { const R = window.Spectacle.api.R; return (window.PROBLEMES_SECRETS || []).filter((x) => R.coll['q' + x.lot]); };
  const trouverPb = (id) => window.PROBLEMES.find((x) => x.id === id) || SECRETS().find((x) => x.id === id);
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
  // cote d'un problème (comme un classement Elo) ; un seul de ses coups est plus facile à trouver que toute la suite
  const COTE = { difficile: 1400, tres: 1700, extreme: 2000 };
  const COUP_SEUL = 200;
  const aujourdhui = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const T_REPONSE = 220;   // l'adversaire répond presque tout de suite
  const T_ERREUR = 650;    // un mauvais coup reste affiché ce temps-là, puis il est repris
  const T_SOLUTION = 1900; // « Solution » : temps entre deux coups, pour avoir le temps de voir et comprendre

  const STATS0 = () => ({ coups: { e: 0, r: 0 }, serie: 0, serieMax: 0, indices: 0, temps: 0 });
  function lire() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { d = null; }
    if (!d || !d.res) d = { phase: 'debut', res: {}, actuel: {} };
    // statistiques : tout se compte par COUP (trouvé du premier coup ou non), pas par problème entier
    // coups et th = { e: coups joués, r: trouvés du premier coup } ; serie = coups justes d'affilée ; aimes = problèmes aimés
    d = Object.assign({ elo: 1200, max: 1200, th: {}, hist: {}, jours: [], theme: '', aimes: [], tours: [] }, STATS0(), d);
    if (d.v !== 2) { d.v = 2; d.th = {}; d.hist = {}; delete d.jour; if (d.phase === 'jour') d.phase = 'debut'; } // avant : comptées par problème
    return d;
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
      window.PROBLEMES_SECRETS = (window.PROBLEMES_SECRETS || []).map(normaliser).map((x, i) => Object.assign(x, { phase: 'secret', ordre: i, num: i + 1, themes: ['mat'], cote: COTE[x.niveau] + (x.n - 3) * 60 }));
      const num = {};
      for (const x of window.PROBLEMES) x.num = num[x.phase] = (num[x.phase] || 0) + 1; // son numéro dans début / milieu / fin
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
        if (b.dataset.phase === 'aimes') { this.menuAimes(); return; }
        const d = lire(); d.phase = b.dataset.phase; ecrire(d);
        this.ouvrir();
      }));
      $('#pb-aimer').addEventListener('click', () => this.aimer());
      $('#barre-probleme').addEventListener('click', () => this.basculerBarre());
      $('#pb-theme').addEventListener('click', () => (this.mode === 'secret' ? window.Collection.voir('q') : this.mode === 'aimes' ? this.menuAimes() : this.choisirTheme()));
      $('#pb-stats').addEventListener('click', () => this.stats());
      $('#pb-statut').addEventListener('click', () => this.infoStatut());
    },

    // mode = début / milieu / fin (avec le thème choisi) ou « aimes » (tes problèmes aimés)
    liste(mode, d) {
      d = d || lire();
      if (mode === 'aimes') return d.aimes.map(trouverPb).filter(Boolean);
      if (mode === 'secret') return SECRETS();
      return (window.PROBLEMES || []).filter((x) => x.phase === mode && (!d.theme || x.themes.includes(d.theme)));
    },
    phaseChoisie(d) { return (d.phase === 'aimes' && d.aimes.length) || (d.phase === 'secret' && SECRETS().length) || PHASES.some((x) => x.id === d.phase) ? d.phase : 'debut'; },

    ouvrir(pbVoulu) {
      const d = lire();
      const ph = this.phaseChoisie(d);
      this.mode = ph;
      const l = this.liste(ph, d);
      ecrire(d);
      window.App.ecran('problemes');
      if (!l.length) { this.majTextes(); $('#pb-titre').textContent = ''; $('#pb-consigne').textContent = 'Aucun problème ici avec ce thème : choisis un autre thème ou une autre partie de la partie.'; return; }
      let pb = pbVoulu && l.includes(pbVoulu) ? pbVoulu : l.find((x) => x.id === d.actuel[ph]);
      if (!pb) pb = l.find((x) => d.res[x.id] !== 'ok') || l[0];
      this.charger(pb);
    },
    // ouvre les problèmes d'un parchemin
    ouvrirSecret(lot) { const d = lire(); d.phase = 'secret'; ecrire(d); const l = SECRETS().filter((x) => String(x.lot) === String(lot)); this.ouvrir(l.find((x) => d.res[x.id] !== 'ok') || l[0]); },
    secretsReussis(lot) { const d = lire(), l = (window.PROBLEMES_SECRETS || []).filter((x) => String(x.lot) === String(lot)); return [l.filter((x) => d.res[x.id] === 'ok').length, l.length]; },
    aller(sens) {
      const l = this.liste(this.mode || this.phaseChoisie(lire()));
      if (!l.length) return;
      let i = l.indexOf(this.pb);
      i = i < 0 ? (sens > 0 ? 0 : l.length - 1) : i + sens; // (il vient d'être retiré des aimés)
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
      const d = lire(); d.actuel[this.mode || pb.phase] = pb.id; ecrire(d);
      if (!garder) {
        this.aide = 0; this.rate = false; this.exempleEnCours = false; this.raisons = new Set();
        this.eloDebut = d.elo; this.debutLe = Date.now();
        this.barreVue = false; this.barreAide = false;
      }
      this.indiceK = -1; this.indiceN = 0; this.vue = null;
      this.premove = null; this.plateau.marquerPremove(null);
      this.partie = new window.Regles.Partie(window.Config.variante(), pb.f, []);
      this.plateau.retourner(pb.joueur === 'b');
      if (!garder) setTimeout(() => { if (this.pb === pb && window.App.ecranActuel === 'problemes') window.Spectacle.nouveau(this.plateau); }, 90);
      this.plateau.effacerFleches();
      this.plateau.effacerReperes();
      this.etat = 'reponse';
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

    // qui : 'moi', 'adversaire', ou 'faux' (mauvais coup, bientôt repris : pas de mise en scène)
    jouer(uci, qui) {
      const p = this.partie;
      const prise = this.estPrise(uci), camp = p.trait();
      if (!p.jouer(uci)) return false;
      if (window.Spectacle.actif()) {
        if (qui === 'faux') window.Spectacle.faux(this.plateau, uci.slice(2, 4));
        else window.Spectacle.coup(this.plateau, { uci, prise, echec: p.echec(), mat: p.echec() && !p.legaux().length, roque: /^O-O/.test(p.sansEn[p.sansEn.length - 1] || ''), promo: uci.length > 4, camp, moi: qui === 'moi' ? true : undefined });
      }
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
      this.majBarre();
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
      this.majBarre();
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
      const avecBarre = this.barreVue || this.barreAide;
      this.barreAide = false;
      if (uci === attendu || this.matAussi(uci, dernier)) {
        this.jugerCoup(this.k, !avecBarre);
        this.jouer(uci, 'moi');
        window.Spectacle.juste(this.plateau, uci.slice(2, 4), lire().serie);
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
      this.etat = 'erreur';
      if (!this.jouer(uci, 'faux')) { this.etat = 'joue'; this.autoriser(); return; }
      this.jugerCoup(this.k, false);
      this.plateau.bloquer();
      if (this.k === 0) {
        window.Collection.rater(this.pb.id, 1);
        // raté dès le 1er coup : le problème recommence comme avec « Refaire », et ce n'est PAS compté comme raté
        this.message('✘ ' + san + (this.pb.court ? ' : il y a plus rapide.' : ' : faux.') + ' Le problème recommence.', 'non');
        this.minuteur = setTimeout(() => {
          this.charger(this.pb, true);
          this.message('✘ ' + san + (this.pb.court ? ' n’était pas le plus rapide.' : ' était faux.') + ' Le problème recommence, tu peux encore le réussir.', 'non');
        }, T_ERREUR);
        return;
      }
      // raté à partir du 2e coup : compté comme raté, le coup est repris et on réessaie ce coup-là
      this.rate = true; window.Collection.rater(this.pb.id, 2);
      this.raisons.add('une faute');
      this.noter('rate');
      this.message('✘ ' + san + (this.pb.court ? ' : il y a plus rapide, réessaie.' : ' : faux. Un seul coup gagne ici, réessaie.'), 'non');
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
      const toutAvant = this.toutReussi();
      if (premier) this.noter('ok', true); else this.noter('aide');
      const d = lire();
      d.temps += Math.min(900000, Date.now() - this.debutLe);
      if (!d.jours.includes(aujourdhui())) d.jours.push(aujourdhui());
      ecrire(d);
      const gain = Math.round(d.elo) - Math.round(this.eloDebut);
      if (premier) { window.Son.victoire(); if (!window.Spectacle.actif()) this.plateau.feuDeJoie(); }
      else window.Son.fin();
      window.Collection.probleme(this.pb.id, premier && !this.exempleEnCours, { rang: RANG[this.pb.niveau] || 0, n: (this.sol.length + 1) / 2, sec: (Date.now() - this.debutLe) / 1000, secret: this.pb.phase === 'secret' });
      if (!(this.partie.echec() && !this.partie.legaux().length)) window.Spectacle.victoire(this.plateau, premier ? 'Sans faute !' : 'Résolu !');
      const th = this.pb.themes.map((t) => THEME[t].sym + ' ' + THEME[t].nom).join(', ');
      this.message((premier ? '🏆 Résolu sans faute ni aide !' : '✔ Résolu (avec ' + (this.rate ? 'des erreurs' : 'de l’aide') + ' : ↺ Refaire pour le réussir sans faute).') +
        ' Cote ' + Math.round(d.elo) + (gain ? ' (' + (gain > 0 ? '+' : '−') + Math.abs(gain) + ')' : '') + '.' + (th ? ' Thème : ' + th + '.' : ''), premier ? 'ok' : '');
      this.majTextes();
      // le dernier problème qui manquait : le grand bilan
      if (!toutAvant && this.toutReussi()) setTimeout(() => { if (window.App.ecranActuel === 'problemes') this.grandBilan(); }, 1600);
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
      this.aide++; window.Collection.rater(this.pb.id, 3);
      this.raisons.add('un indice');
      if (!this.rate) this.noter('aide');
      this.jugerCoup(this.k, false);
      const d = lire(); d.indices++; ecrire(d);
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
        this.aide = Math.max(this.aide, 2); window.Collection.rater(this.pb.id, 3); this.raisons.add('le coach'); if (!this.rate) this.noter('aide');
        this.jugerCoup(this.k, false);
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
      this.aide = Math.max(this.aide, 3); window.Collection.rater(this.pb.id, 3);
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

    // ---------- barre d'avantage : cachée ; l'afficher pendant le problème compte comme un indice ----------
    basculerBarre() {
      if (!this.pb) return;
      this.barreVue = !this.barreVue;
      if (this.barreVue && this.etat !== 'fini' && this.etat !== 'solution') {
        this.barreAide = true;
        if (!this.raisons.has('la barre d’avantage')) { const d = lire(); d.indices++; ecrire(d); }
        this.raisons.add('la barre d’avantage');
        this.aide = Math.max(this.aide, 1); window.Collection.rater(this.pb.id, 3);
        if (!this.rate) this.noter('aide');
        if (this.etat === 'joue') { this.jugerCoup(this.k, false); this.message('📊 Barre d’avantage affichée : elle compte comme un indice.', ''); }
      }
      this.majTextes();
      this.majBarre();
    },
    majBarre() {
      if (this.barreVue && this.etat === 'erreur') return; // un mauvais coup va être repris : la barre garde la vraie position
      const b = $('#barre-probleme');
      const moi = this.jetonBarre = (this.jetonBarre || 0) + 1;
      clearTimeout(this.minuteurBarre);
      b.classList.toggle('masquee', !this.barreVue);
      b.title = this.barreVue ? 'Barre d’avantage (clique pour la cacher)' : 'Barre d’avantage cachée : clique pour l’afficher (compte comme un indice)';
      if (!this.barreVue) { if (this.barreCalcule) { this.barreCalcule = false; window.App.arreterAnalyse(); } return; }
      b.classList.add('attente');
      const p = this.partie, v = p.v, f = this.pb.f;
      const coups = p.coups.slice(0, this.vue == null ? p.coups.length : this.vue);
      this.minuteurBarre = setTimeout(async () => {
        let trait = 'w', mat = false, rien = false;
        try { const t = new window.Regles.Partie(v, f, coups); trait = t.trait(); rien = !t.legaux().length; mat = rien && t.echec(); t.detruire(); } catch (e) { return; }
        const montrer = (s) => { if (moi !== this.jetonBarre || !s) return; window.App.majBarre(b, trait === 'w' ? s : window.App.inverser(s), this.plateau.retourne); };
        if (rien) { montrer(mat ? { mate: -1 } : { cp: 0 }); if (moi === this.jetonBarre) { b.classList.remove('attente'); if (mat) b.querySelector('.barre-texte').textContent = '#'; } return; }
        window.App.arreterAnalyse();
        this.barreCalcule = true;
        // la même analyse que partout ailleurs dans le jeu : mêmes chiffres
        const r = await window.App.analyser(v, f, coups, 3, { surInfo: (l) => { if (l[0]) montrer(l[0].score); } });
        if (moi !== this.jetonBarre) return;
        this.barreCalcule = false;
        if (r && r.lignes[0]) { montrer(r.lignes[0].score); b.classList.remove('attente'); }
      }, 260);
    },

    // ---------- problèmes aimés ----------
    aimer() {
      if (!this.pb) return;
      const d = lire(), i = d.aimes.indexOf(this.pb.id);
      if (i >= 0) d.aimes.splice(i, 1); else d.aimes.push(this.pb.id);
      ecrire(d);
      window.App.bulle(i >= 0 ? '🤍 Retiré de tes problèmes aimés.' : '❤ Ajouté à tes problèmes aimés.');
      this.majTextes();
    },
    // le menu : une image de chaque problème aimé, un clic pour le refaire
    menuAimes(page) {
      const d = lire(), l = this.liste('aimes', d).reverse(); // les derniers aimés d'abord
      if (!l.length) {
        window.App.modale('<h2>❤ Tes problèmes aimés</h2><p>Tu n’en as pas encore. Clique le cœur 🤍 à côté du titre d’un problème pour le retrouver ici et le refaire quand tu veux.</p>', [{ texte: 'Fermer' }]);
        return;
      }
      const PAR = 6, pages = Math.ceil(l.length / PAR);
      page = Math.max(0, Math.min(pages - 1, page || 0));
      const ici = l.slice(page * PAR, page * PAR + PAR);
      const etat = (x) => ({ ok: '✔ réussi', aide: '○ avec aide', rate: '✘ raté' }[d.res[x.id]] || '○ à faire');
      const m = window.App.modale('<h2>❤ Tes problèmes aimés (' + l.length + ')</h2><div class="pb-aimes">' +
        ici.map((x, i) => '<button data-i="' + i + '" title="Refaire ce problème"><div class="pb-mini"></div><b>' + nomPhase(x).split(' ')[0] + ' n° ' + x.num + '</b><span>' + etat(x) + '</span></button>').join('') + '</div>' +
        (pages > 1 ? '<div class="pb-pages"><button class="bouton" data-p="-1"' + (page ? '' : ' disabled') + '>◀</button><span>' + (page + 1) + ' / ' + pages + '</span><button class="bouton" data-p="1"' + (page < pages - 1 ? '' : ' disabled') + '>▶</button></div>' : ''), [{ texte: 'Fermer' }]);
      this.minis = this.minis || [];
      const v = window.Config.variante();
      m.querySelectorAll('[data-i]').forEach((b) => {
        const i = +b.dataset.i, x = ici[i];
        if (!this.minis[i]) { const z = document.createElement('div'); this.minis[i] = { z, pl: new window.Plateau(z, {}) }; this.minis[i].pl.bloquer(); }
        b.querySelector('.pb-mini').appendChild(this.minis[i].z);
        const p = new window.Regles.Partie(v, x.f, [x.e]);
        this.minis[i].pl.afficher(window.Regles.lireFen(p.fen), { variante: v, dernier: null, animer: false });
        this.minis[i].pl.taille(20);
        p.detruire();
        b.addEventListener('click', () => {
          const y = lire(); y.phase = 'aimes'; ecrire(y);
          window.App.fermerModale();
          this.ouvrir(x);
        });
      });
      m.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => this.menuAimes(page + Number(b.dataset.p))));
    },

    // ---------- statistiques, COUP PAR COUP ----------
    // chaque coup à trouver est jugé une seule fois (son premier essai) : trouvé du premier coup sans aide, ou non.
    // Refaire le même problème le même jour ne recompte pas les coups déjà jugés.
    jugerCoup(k, juste) {
      if (this.exempleEnCours || !this.pb) return;
      const d = lire(), pb = this.pb, j = aujourdhui();
      let h = d.hist[pb.id];
      if (!h || h.date !== j) h = d.hist[pb.id] = { date: j, ks: [] };
      if (h.ks.includes(k)) return;
      h.ks.push(k);
      const attendu = 1 / (1 + Math.pow(10, (pb.cote - COUP_SEUL - d.elo) / 400));
      d.elo = Math.max(400, d.elo + (d.coups.e < 90 ? 14 : 7) * ((juste ? 1 : 0) - attendu));
      d.max = Math.max(d.max || d.elo, d.elo);
      d.coups.e++; if (juste) d.coups.r++;
      d.serie = juste ? d.serie + 1 : 0;
      d.serieMax = Math.max(d.serieMax, d.serie);
      for (const t of pb.themes) { const x = d.th[t] || { e: 0, r: 0 }; x.e++; if (juste) x.r++; d.th[t] = x; }
      if (!d.jours.includes(j)) d.jours.push(j);
      ecrire(d);
      $('#pb-stats').textContent = '📊 Cote ' + Math.round(d.elo);
    },
    // réussite d'un thème (avec un petit a priori, pour ne pas juger sur un seul essai)
    taux(d, t) { const x = d.th[t] || { e: 0, r: 0 }; return (x.r + 1) / (x.e + 2); },
    nbReussis(d) { return (window.PROBLEMES || []).filter((x) => d.res[x.id] === 'ok').length; },
    toutReussi() { const n = (window.PROBLEMES || []).length; return n > 0 && this.nbReussis(lire()) === n; },
    // ---------- choix du thème ----------
    choisirTheme() {
      const d = lire();
      const ph = this.mode === 'aimes' ? null : this.mode;
      const nb = (t) => (window.PROBLEMES || []).filter((x) => (!ph || x.phase === ph) && (!t || x.themes.includes(t))).length;
      const html = '<h2>🏷 Thème des problèmes</h2><p>Choisis ce que tu veux travailler' + (ph ? ' (' + PHASES.find((x) => x.id === ph).nom.toLowerCase() + ')' : '') + '.</p><div class="pb-themes">' +
        '<button data-t="" class="' + (!d.theme ? 'actif' : '') + '"><span class="pb-sym">✳</span><b>Tous</b><span>' + nb('') + '</span></button>' +
        THEMES.map((t) => '<button data-t="' + t.id + '" title="' + t.info + '" class="' + (d.theme === t.id ? 'actif' : '') + '"' + (nb(t.id) ? '' : ' disabled') + '><span class="pb-sym">' + t.sym + '</span><b>' + t.nom + '</b><span>' + nb(t.id) + '</span></button>').join('') + '</div>';
      const m = window.App.modale(html, [{ texte: '📘 Apprendre les thèmes', action: () => this.tutoriel() }, { texte: 'Fermer' }]);
      m.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
        const x = lire(); x.theme = b.dataset.t; if (!connue(x.phase)) x.phase = this.pb && connue(this.pb.phase) ? this.pb.phase : 'debut'; ecrire(x);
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
        { texte: '🧩 M’entraîner (' + nb + ')', action: () => { const x = lire(); x.theme = t.id; if (!connue(x.phase)) x.phase = 'debut'; ecrire(x); this.ouvrir(); } },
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
      const d = lire(), c = d.coups;
      const total = window.PROBLEMES.length, faits = this.nbReussis(d), tout = faits === total;
      const pct = (x) => (x.e ? Math.round(100 * x.r / x.e) : 0);
      const lignes = THEMES.filter((t) => d.th[t.id] && d.th[t.id].e).map((t) => {
        const x = d.th[t.id], pc = pct(x), coul = pc >= 70 ? '120,200,80' : pc >= 45 ? '240,197,65' : '255,138,122';
        return '<button class="pb-stat" data-t="' + t.id + '" title="' + t.info + '" style="background:linear-gradient(90deg, rgba(' + coul + ',.28) ' + pc + '%, transparent ' + pc + '%)"><span class="pb-sym">' + t.sym + '</span><b>' + t.nom + '</b><span>' + pc + ' %</span></button>';
      });
      const faible = THEMES.filter((t) => d.th[t.id] && d.th[t.id].e >= 5).sort((a, b) => this.taux(d, a.id) - this.taux(d, b.id))[0];
      const html = '<h2>📊 Tes statistiques' + (d.tours.length ? ' · tour ' + (d.tours.length + 1) : '') + '</h2>' +
        '<div class="pb-stat-tete"><button data-s="cote"><b>' + Math.round(d.elo) + '</b><span>cote (record ' + Math.round(d.max) + ')</span></button><button data-s="coups"><b>' + pct(c) + ' %</b><span>coups trouvés du premier coup</span></button><button data-s="serie"><b>' + d.serie + '</b><span>d’affilée (record ' + d.serieMax + ')</span></button></div>' +
        '<button class="pb-avance" data-s="tout"><span class="pb-jauge"><span style="width:' + (100 * faits / total) + '%;background:#78c850"></span></span><b>' + faits + ' / ' + total + '</b><span>problèmes réussis</span></button>' +
        (lignes.length ? '<div class="pb-stats">' + lignes.join('') + '</div><p>' + (faible ? 'Ton point faible : <b>' + faible.sym + ' ' + faible.nom + '</b>. ' : '') + 'Clique un thème pour le travailler.</p>'
          : '<p>Tes thèmes se rempliront tout seuls, coup après coup.</p>');
      const m = window.App.modale(html, [tout ? { texte: '🏆 Bilan et tout recommencer', classe: 'principal', action: () => this.grandBilan() } : { texte: '▶ Prochain à réussir', action: () => this.prochainAReussir() }, { texte: 'Fermer' }]);
      m.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
        const x = lire(); x.theme = b.dataset.t; if (!connue(x.phase)) x.phase = this.pb && connue(this.pb.phase) ? this.pb.phase : 'debut'; ecrire(x);
        window.App.fermerModale();
        this.ouvrir();
      }));
      const INFOS = {
        cote: '<h2>📈 Ta cote</h2><p>Elle monte à chaque coup trouvé <b>du premier coup sans aide</b>, et baisse à chaque coup manqué ou aidé. Plus le problème est dur, plus un bon coup rapporte.</p>',
        coups: '<h2>🎯 Coups trouvés du premier coup</h2><p><b>' + c.r + '</b> coup' + (c.r > 1 ? 's' : '') + ' sur <b>' + c.e + '</b>. Chaque coup à trouver est compté séparément : une erreur sur un coup n’enlève rien aux autres coups du problème.</p><p>Refaire le même problème le même jour ne compte pas deux fois.</p>',
        serie: '<h2>🔥 Coups justes d’affilée</h2><p>Le nombre de coups trouvés du premier coup à la suite, d’un problème à l’autre. Ton record : <b>' + d.serieMax + '</b>.</p>',
        tout: '<h2>🧩 Problèmes réussis</h2><p><b>' + faits + '</b> sur <b>' + total + '</b>. Un problème est réussi quand toute la suite est trouvée sans faute ni aide.</p><p>Quand tu les auras tous réussis, tu verras ton grand bilan et tu pourras <b>tout recommencer</b> à zéro.</p>'
      };
      m.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => window.App.modale(INFOS[b.dataset.s], [{ texte: '⟵ Retour', action: () => this.stats() }, { texte: 'Fermer' }])));
    },
    // le premier problème pas encore réussi, où qu'il soit
    prochainAReussir() {
      const d = lire();
      const ordre = [this.pb && connue(this.pb.phase) ? this.pb.phase : 'debut', ...PHASES.map((x) => x.id)];
      for (const ph of ordre) {
        const pb = window.PROBLEMES.find((x) => x.phase === ph && x !== this.pb && d.res[x.id] !== 'ok') || (this.pb && this.pb.phase === ph && d.res[this.pb.id] !== 'ok' ? this.pb : null);
        if (pb) { d.phase = ph; d.theme = ''; ecrire(d); this.ouvrir(pb); return; }
      }
    },
    // ---------- tout est réussi : le grand bilan, puis (si on veut) tout recommence à zéro ----------
    grandBilan() {
      const d = lire(), c = d.coups, total = window.PROBLEMES.length;
      const pc = c.e ? Math.round(100 * c.r / c.e) : 0;
      const min = Math.round(d.temps / 60000), duree = min >= 60 ? Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') : min + ' min';
      const forts = THEMES.filter((t) => d.th[t.id] && d.th[t.id].e).sort((a, b) => this.taux(d, b.id) - this.taux(d, a.id));
      const av = d.tours[d.tours.length - 1];
      const tuile = (s, v, n) => '<div><i>' + s + '</i><b>' + v + '</b><span>' + n + '</span></div>';
      const trouves = window.PROBLEMES.reduce((a, x) => a + (d.res[x.id] === 'ok' ? x.n : 0), 0);
      const html = '<h2>🏆 Les ' + total + ' problèmes, tous réussis !</h2><p>Tu as trouvé toutes ces suites sans faute ni aide. Presque personne ne va jusque-là : bravo !</p><div class="pb-bilan">' +
        tuile('🧩', trouves.toLocaleString('fr-FR'), 'coups gagnants trouvés') +
        tuile('🎯', pc + ' %', 'du premier coup') +
        tuile('📈', Math.round(d.max), 'meilleure cote') +
        tuile('🔥', d.serieMax, 'coups justes d’affilée') +
        tuile('📅', d.jours.length, 'jour' + (d.jours.length > 1 ? 's' : '') + ' d’entraînement') +
        tuile('⏱', duree, 'de réflexion') +
        (forts.length ? tuile(forts[0].sym, forts[0].nom, 'ton meilleur thème') : '') +
        tuile('💡', d.indices, 'indice' + (d.indices > 1 ? 's' : '') + ' en tout') +
        tuile('🔁', d.tours.length + 1, 'tour' + (d.tours.length ? 's' : '') + ' complet' + (d.tours.length ? 's' : '')) + '</div>' +
        (av && av.e ? '<p>Au tour d’avant : ' + Math.round(100 * av.r / av.e) + ' % du premier coup, meilleure cote ' + Math.round(av.max) + '.</p>' : '<p>Au prochain tour, tu pourras comparer avec ces chiffres.</p>');
      window.App.modale(html, [{ texte: '↻ Tout recommencer', classe: 'principal', action: () => this.confirmerRemise() }, { texte: 'Plus tard' }]);
    },
    confirmerRemise() {
      window.App.modale('<h2>↻ Tout recommencer ?</h2><p>Les ' + window.PROBLEMES.length + ' problèmes redeviennent comme jamais joués ; ta cote et tes statistiques repartent de zéro. On ne peut pas revenir en arrière.</p><p>Tes problèmes ❤ aimés et le bilan de ce tour sont gardés.</p>',
        [{ texte: 'Oui, tout recommencer', classe: 'principal', action: () => this.remettreAZero() }, { texte: 'Annuler', action: () => this.grandBilan() }]);
    },
    remettreAZero() {
      if (!this.toutReussi()) return;
      const d = lire();
      const tours = d.tours.concat({ fin: aujourdhui(), max: d.max, e: d.coups.e, r: d.coups.r, serieMax: d.serieMax, jours: d.jours.length, temps: d.temps });
      ecrire({ v: 2, phase: 'debut', res: {}, actuel: {}, aimes: d.aimes, tours });
      this.pb = null;
      this.ouvrir();
      window.App.bulle('↻ C’est reparti : tour ' + (tours.length + 1) + ' !');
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
        if (b.dataset.phase === 'secret') b.style.display = l.length ? '' : 'none';
        b.classList.toggle('actif', b.dataset.phase === mode);
        b.querySelector('.pb-compte').textContent = b.dataset.phase === 'aimes' ? String(l.length) : l.filter((x) => d.res[x.id] === 'ok').length + ' / ' + l.length;
      });
      const t = THEME[d.theme];
      $('#pb-theme').textContent = mode === 'secret' ? '🗝 Mes parchemins' : mode === 'aimes' ? '❤ Voir la liste' : t ? t.sym + ' ' + t.nom : '🏷 Tous les thèmes';
      $('#pb-stats').textContent = '📊 Cote ' + Math.round(d.elo);
      if (!pb) return;
      const l = this.liste(mode, d);
      const nom = NIVEAUX.find((x) => x.id === pb.niveau).nom;
      const r = d.res[pb.id];
      $('#pb-titre').textContent = (mode === 'aimes' ? '❤ Aimés' : mode === 'secret' ? '🗝 Secret' : '🧩 ' + nomPhase(pb)) + (l.includes(pb) ? ' · ' + (l.indexOf(pb) + 1) + ' / ' + l.length : '') + ' · niveau ' + nom + (r === 'ok' ? ' · ✔ réussi' : '');
      const aime = d.aimes.includes(pb.id), coeur = $('#pb-aimer');
      coeur.textContent = aime ? '❤' : '🤍';
      coeur.classList.toggle('actif', aime);
      coeur.title = aime ? 'Retirer de tes problèmes aimés' : 'Aimer ce problème (pour le retrouver dans « ❤ Aimés »)';
      const erreur = this.partie.coups.length ? this.partie.sans[0] : null;
      // le nombre de coups n'est jamais dit (ce serait un indice) : seulement ceux déjà trouvés
      $('#pb-consigne').innerHTML = (erreur ? 'L’adversaire vient de jouer <b>' + erreur + '</b>. ' : 'L’adversaire joue… ')
        + '♔ À toi : ' + (pb.d ? 'il menace quelque chose, <b>défends-toi</b> avec le seul coup qui tient, jusqu’à ce que la position soit sauvée.'
          : pb.court ? 'trouve le mat <b>le plus court</b>. Mater plus tard ne compte pas.' : 'trouve toute la suite gagnante.');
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
        '<p>✘ Ne compte pas : une <b>faute</b> à partir de ton 2e coup, un <b>indice</b>, la <b>barre d’avantage</b>, le <b>coach</b> ou la <b>solution</b>. Clique ↺ Refaire pour le réussir.</p>' +
        '<p>↻ Une faute dès ton <b>1er coup</b> fait seulement recommencer le problème.</p>' +
        '<p>📊 Ta cote et tes statistiques comptent chaque <b>coup</b> à part : trouvé du premier coup, ou non.</p>' +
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
