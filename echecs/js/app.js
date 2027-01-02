/* Échecs classiques — déroulement : accueil, partie contre les bots ou à deux, barre d'avantage permanente,
   meilleurs coups, navigation, recommencer, pendule, sauvegardes. */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const CLE_OPT = 'echecs.options';
  const CLE_ENCOURS = 'echecs.encours';
  const CLE_PARTIES = 'echecs.parties';

  const BOTS = {
    expert: { nom: 'Expert', detail: '≈ 2200 Elo', elo: 2200 },
    maitre: { nom: 'Maître', detail: 'pleine force', elo: null }
  };
  // Adversaire : un bot du jeu (Expert, Maître) ou un bot créé (pourcentages par rang de coup).
  function botDe(id) {
    if (BOTS[id]) return BOTS[id];
    if (id === 'affront') return botAffront((jeu && jeu.reglages && jeu.reglages.eloBot) || lireAffront().elo);
    const b = window.Bots && window.Bots.trouver(id);
    if (b && b.niveau) { // adversaire spécial : sa force peut changer pendant la partie
      let e = b.elo ? Math.round(b.elo(jeu && jeu.partie ? jeu.partie.coups.length : 0)) : null;
      const d = b.sym + ' ' + (e ? '≈ ' + e + ' Elo' : b.niveau);
      if (e && e < 1320) return Object.assign({}, botAffront(e), { nom: b.nom, detail: d, special: b });
      return { nom: b.nom, detail: d, elo: e ? Math.min(3190, e) : null, special: b, style: !e };
    }
    if (b) return { nom: b.nom, detail: window.Bots.resume(b), elo: null, rangs: b.rangs.slice(), perte: b.perte != null ? b.perte : null };
    return BOTS.expert;
  }
  const COULEURS_CONSEILS = ['rgba(90,200,90,0.9)', 'rgba(80,160,255,0.85)', 'rgba(240,170,60,0.85)'];
  const COULEURS_PLUS = ['rgba(200,120,255,0.85)', 'rgba(255,120,170,0.85)', 'rgba(0,215,195,0.9)'];
  // recherche des 4e, 5e et 6e meilleurs coups (bouton), pour la position regardée
  let plus = null;
  let jetonPlus = 0;

  function lire(cle, defaut) {
    try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; }
  }
  function ecrire(cle, v) {
    try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { console.warn('Sauvegarde impossible', e); }
  }

  const options = Object.assign({
    sons: true, adversaire: 'ami', couleur: 'w', pendule: '0', reflexion: '3000', touche: { code: 'Space', nom: 'Espace' }, pendules: []
  }, lire(CLE_OPT, {}));
  // Les 3 meilleurs coups ne s'affichent que tant qu'on tient la touche (ou le bouton) enfoncée.
  let conseilsTenus = false;
  let toucheTenue = false;
  // Profondeur à atteindre avant d'afficher les meilleurs coups (ils ne changent plus ensuite) : Stockfish complet,
  // profondeur 24, ou 10 s au plus dans les positions très compliquées. Si Lichess a déjà analysé la position
  // plus profondément, c'est son analyse qui est prise (tout de suite).
  // avec le programme Windows (environ 4 fois plus de calcul), profondeur 28 dans le même temps
  const profConseils = () => (window.Moteurs.natif() ? 28 : 24);
  const MAX_CONSEILS = 10000;
  // arrêt anticipé quand le résultat ne bouge plus (mêmes 3 coups, même score, plusieurs profondeurs de suite)
  const stableConseils = () => (window.Moteurs.natif() ? { prof: 18, n: 4 } : { prof: 16, n: 4 });
  function sauverOptions() { ecrire(CLE_OPT, options); }

  // ---------- évaluations ----------
  function chances(score) {
    if (!score) return 50;
    if (score.mate != null) return score.mate > 0 ? 100 : (score.mate < 0 ? 0 : 50);
    const cp = Math.max(-2000, Math.min(2000, score.cp));
    return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
  }
  function texteScore(score) {
    if (!score) return '0,00';
    if (score.mate != null) {
      if (score.mate === 0) return '#';
      return (score.mate > 0 ? '' : '−') + 'M' + Math.abs(score.mate);
    }
    const v = score.cp / 100;
    const s = Math.abs(v).toFixed(Math.abs(v) >= 9.995 ? 1 : 2).replace('.', ',');
    return (v >= 0.005 ? '+' : v <= -0.005 ? '−' : '') + s;
  }
  // valeur comparable d'un score (vu du camp au trait) ; deux coups exactement aussi bons ont la même valeur
  function valeurScore(s) {
    if (!s) return 0;
    return s.mate != null ? (s.mate > 0 ? 1e6 - s.mate : -1e6 - s.mate) : s.cp;
  }
  // rangs « 1, 1, 3 » : des coups exactement aussi bons ont le même rang
  function rangsEgaux(lignes) {
    const r = [];
    lignes.forEach((l, i) => r.push(i && valeurScore(l.score) === valeurScore(lignes[i - 1].score) ? r[i - 1] : i + 1));
    return r;
  }
  function inverser(score) {
    if (!score) return score;
    return score.mate != null ? { mate: -score.mate } : { cp: -score.cp };
  }
  // Barre d'avantage. retourne = noirs en bas ; horizontale = blancs à gauche.
  // reperes = [{ score, etiquette, couleur }] (meilleurs coups).
  function majBarre(el, scoreBlanc, retourne, horizontale, reperes) {
    const p = chances(scoreBlanc);
    el.classList.toggle('retournee', !!retourne);
    const b = el.querySelector('.barre-blanc');
    if (horizontale) b.style.width = p + '%'; else b.style.height = p + '%';
    const t = el.querySelector('.barre-texte');
    t.textContent = texteScore(scoreBlanc);
    t.classList.toggle('cote-blanc', p >= 50);
    t.classList.toggle('cote-noir', p < 50);
    el.querySelectorAll('.barre-repere').forEach((x) => x.remove());
    // repères à leur VRAIE hauteur ; s'ils se chevauchent (même score ou presque), ils se rangent côte à côte vers la gauche
    const rb = el.getBoundingClientRect();
    const H = rb.height || 400;
    const gauche = Math.max(0, Math.floor((rb.left + rb.width / 2 - 15) / 29));
    const pos = (reperes || []).map((r) => Math.max(13, Math.min(H - 13, H * chances(r.score) / 100)));
    const col = pos.map(() => 0);
    for (let i = 1; i < pos.length; i++) {
      const pris = new Set();
      for (let j = 0; j < i; j++) if (Math.abs(pos[i] - pos[j]) < 26) pris.add(col[j]);
      while (pris.has(col[i])) col[i]++;
    }
    (reperes || []).forEach((r, i) => {
      const d = document.createElement('div');
      d.className = 'barre-repere';
      d.style[retourne ? 'top' : 'bottom'] = (pos[i] - 13) + 'px';
      // vers la gauche tant qu'il y a de la place à l'écran, puis à droite de la barre
      if (col[i]) d.style.left = col[i] <= gauche ? 'calc(50% - ' + (col[i] * 29) + 'px)' : 'calc(50% + ' + ((col[i] - gauche) * 29) + 'px)';
      d.style.background = r.couleur;
      d.textContent = r.etiquette;
      d.title = texteScore(r.score);
      el.appendChild(d);
    });
  }

  // ---------- écrans ----------
  function ecran(nom) {
    if (window.Coach && window.Coach.ouvert()) window.Coach.fermer(true);
    if ((App.ecranActuel === 'partie' || App.ecranActuel === 'problemes') && nom !== App.ecranActuel) arreterAnalyse();
    $$('.ecran').forEach((e) => e.classList.toggle('visible', e.id === 'ecran-' + nom));
    if (App.ecranActuel && App.ecranActuel !== nom) window.Son.ecran();
    App.ecranActuel = nom;
    window.Spectacle.quitter();
    // nouvelle version en attente : appliquée en revenant au menu
    if (nom === 'accueil' && window.appliquerMaj && window.appliquerMaj()) return;
    if (nom === 'accueil') construireMenu();
    if (nom === 'jouer') construireJouer();
    if (nom === 'bots') window.EditeurBots.ouvrir();
    if (nom === 'repertoire') requestAnimationFrame(() => window.Repertoire.ouvrir());
    requestAnimationFrame(redimensionner);
  }

  function modale(html, boutons, fermable) {
    const m = $('#modale'), b = $('#modale-boite');
    b.innerHTML = '';
    const contenu = document.createElement('div');
    contenu.className = 'modale-contenu';
    if (typeof html === 'string') contenu.innerHTML = html; else contenu.appendChild(html);
    b.appendChild(contenu);
    const rangee = document.createElement('div');
    rangee.className = 'ligne-boutons centre';
    for (const bt of boutons || []) {
      const x = document.createElement('button');
      x.className = 'bouton ' + (bt.classe || '');
      x.textContent = bt.texte;
      x.addEventListener('click', () => { fermerModale(); if (bt.action) bt.action(); });
      rangee.appendChild(x);
    }
    b.appendChild(rangee);
    m.classList.remove('cachee');
    m.dataset.fermable = fermable === false ? '' : '1';
    return contenu;
  }
  function fermerModale() { $('#modale').classList.add('cachee'); }

  let bulleMinuteur = null;
  function bulle(texte) {
    const b = $('#bulle');
    b.textContent = texte;
    b.classList.remove('cachee');
    clearTimeout(bulleMinuteur);
    bulleMinuteur = setTimeout(() => b.classList.add('cachee'), 2800);
  }

  // ---------- menu principal ----------
  function construireMenu() {
    const enCours = lire(CLE_ENCOURS, null);
    $('#btn-reprendre').style.display = enCours ? '' : 'none';
    if (enCours) $('#btn-reprendre').textContent = '↺ Reprendre la partie en cours';
    const note = $('#note-moteur');
    const ecrire = () => {
      if (window.Moteurs.natif()) { note.textContent = '🖥 Moteur Windows actif : Stockfish 19 sur ' + window.Moteurs.coeursNatif() + ' cœurs, livre d’ouvertures, parties de maîtres et analyses de Lichess.'; return; }
      note.innerHTML = '';
      note.append(window.Moteurs.complet() ? 'Stockfish 19 complet sur ' + Math.max(1, Math.min(4, Math.floor((navigator.hardwareConcurrency || 2) / 2))) + ' cœurs, livre d’ouvertures, parties de maîtres et analyses de Lichess. '
        : 'Moteur réduit : recharge la page une fois pour avoir Stockfish complet. ');
      if (/Windows/i.test(navigator.userAgent) && !window.Config.surPC) {
        const a = document.createElement('a');
        a.href = 'windows/MoteurCustomChess.exe'; a.download = 'MoteurPerfectChess.exe';
        a.textContent = '⬇ Moteur Windows gratuit (4 fois plus de calcul)';
        a.title = 'Petit programme qui fait tourner le vrai Stockfish sur tous les cœurs du PC.';
        const b = document.createElement('a');
        b.href = '#'; b.textContent = '🖥 Jouer avec le moteur Windows';
        b.title = 'Il faut que le programme soit lancé. Tes bots, pendules et parties sont emportés.';
        b.onclick = (e) => { e.preventDefault(); location.href = window.Config.lienPC(); };
        note.append(a, ' ', b);
      }
    };
    ecrire();
    window.Moteurs.verifierNatif().then(ecrire);
  }

  // ---------- Rival : le bot qui s'adapte (dans « Jouer ») ----------
  // Ta cote contre lui monte quand tu gagnes et baisse quand tu perds ; il joue toujours à ta cote (± 60).
  const CLE_AFFRONT = 'echecs.affront';
  const RANGS_AFF = [[0, '🌱', 'Débutant'], [800, '🐣', 'Novice'], [1100, '♟', 'Amateur'], [1400, '♞', 'Joueur de club'],
    [1700, '♜', 'Fort joueur'], [2000, '🎖', 'Expert'], [2300, '👑', 'Maître'], [2600, '🏆', 'Grand maître']];
  function lireAffront() { return Object.assign({ elo: 1200, max: 1200, v: 0, n: 0, d: 0 }, lire(CLE_AFFRONT, {})); }
  function rangAffront(elo) {
    let i = 0;
    RANGS_AFF.forEach((x, k) => { if (elo >= x[0]) i = k; });
    return { sym: RANGS_AFF[i][1], nom: RANGS_AFF[i][2], suivant: RANGS_AFF[i + 1] ? RANGS_AFF[i + 1][0] : null, nomSuivant: RANGS_AFF[i + 1] ? RANGS_AFF[i + 1][2] : '' };
  }
  // Le bot à ta cote : Stockfish bridé à cet Elo (à partir de 1320) ; plus bas, un bot qui choisit parmi les
  // 10 meilleurs coups (d'autant plus souvent le meilleur que la cote est haute). Il n'a jamais d'avantage.
  function botAffront(elo) {
    const detail = '≈ ' + elo + ' Elo';
    if (elo >= 1320) return { nom: 'Rival', detail, elo: Math.min(3190, elo) };
    const f = Math.max(0, Math.min(1, (elo - 300) / 1020));
    const meilleur = Math.round(25 + 40 * f), reste = 100 - meilleur;
    const rangs = [meilleur].concat([9, 8, 7, 6, 5, 4, 3, 2, 1].map((x) => Math.round(reste * x / 45)));
    rangs[1] += 100 - rangs.reduce((t, x) => t + x, 0);
    return { nom: 'Rival', detail, elo: null, rangs };
  }
  // Ouvertures du bot : il garde la même tant que tu ne l'as pas battu 3 fois avec (une pour les blancs, une pour les noirs).
  // Chaque ouverture = quelques suites de la théorie ; le bot suit celle qui correspond à la partie, puis joue normalement.
  const VICTOIRES_OUV = 3;
  const STD_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const OUV_BOT = {
    w: [
      { sym: '🍝', nom: 'Partie italienne', l: ['e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3', 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 c2c3', 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3', 'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5', 'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4'] },
      { sym: '👑', nom: 'Gambit dame', l: ['d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3', 'd2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4', 'd2d4 d7d5 c2c4 d5c4 g1f3 g8f6 e2e3 e7e6 f1c4', 'd2d4 g8f6 c2c4 e7e6 g1f3 d7d5 b1c3', 'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3'] },
      { sym: '🏰', nom: 'Système de Londres', l: ['d2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 c7c5 c2c3', 'd2d4 g8f6 c1f4 e7e6 e2e3 d7d5 g1f3 f8d6 f4g3', 'd2d4 g8f6 c1f4 g7g6 g1f3 f8g7 e2e3 d7d6 h2h3', 'd2d4 e7e6 c1f4 d7d5 e2e3 g8f6 g1f3'] },
      { sym: '💃', nom: 'Partie espagnole', l: ['e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 d2d3', 'e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 d2d3 f8c5 c2c3', 'e2e4 c7c5 g1f3 b8c6 f1b5 g7g6 b5c6 d7c6 d2d3', 'e2e4 e7e6 d2d4 d7d5 b1d2 g8f6 e4e5 f6d7 f1d3'] },
      { sym: '☕', nom: 'Partie anglaise', l: ['c2c4 e7e5 b1c3 g8f6 g2g3 d7d5 c4d5 f6d5 f1g2', 'c2c4 g8f6 b1c3 e7e6 g1f3 d7d5 d2d4', 'c2c4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7 g1f3', 'c2c4 e7e6 b1c3 d7d5 d2d4 g8f6 c1g5'] }
    ],
    b: [
      { sym: '🐉', nom: 'Défense sicilienne', l: ['e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6', 'e2e4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7', 'e2e4 c7c5 c2c3 g8f6 e4e5 f6d5 d2d4 c5d4', 'd2d4 g8f6 c2c4 c7c5 d4d5 e7e6 b1c3 e6d5 c4d5 d7d6', 'd2d4 g8f6 g1f3 c7c5 e2e3 e7e6'] },
      { sym: '🥖', nom: 'Défense française', l: ['e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7', 'e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6', 'e2e4 e7e6 d2d4 d7d5 e4d5 e6d5 g1f3 g8f6', 'e2e4 e7e6 d2d4 d7d5 b1d2 g8f6 e4e5 f6d7', 'd2d4 e7e6 c2c4 d7d5 b1c3 g8f6 c1g5 f8e7', 'd2d4 e7e6 g1f3 d7d5 c2c4 g8f6'] },
      { sym: '🧱', nom: 'Défense Caro-Kann', l: ['e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6', 'e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6', 'e2e4 c7c6 d2d4 d7d5 e4d5 c6d5 c2c4 g8f6', 'd2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4', 'd2d4 d7d5 g1f3 g8f6 c2c4 c7c6'] },
      { sym: '♔', nom: 'Défense est-indienne', l: ['d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3', 'd2d4 g8f6 g1f3 g7g6 c2c4 f8g7 b1c3 d7d6', 'd2d4 g8f6 c1f4 g7g6 e2e3 f8g7 g1f3 d7d6', 'e2e4 d7d6 d2d4 g8f6 b1c3 g7g6 g1f3 f8g7', 'c2c4 g8f6 b1c3 g7g6 g2g3 f8g7 f1g2'] },
      { sym: '⚡', nom: 'Défense scandinave', l: ['e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5', 'e2e4 d7d5 e4d5 g8f6 d2d4 f6d5 g1f3 g7g6', 'e2e4 d7d5 e4e5 c8f5 d2d4 e7e6', 'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6', 'd2d4 d7d5 g1f3 g8f6 c1f4 c8f5'] }
    ]
  };
  function ouvBot(a, c) { const o = (a.ouv && a.ouv[c]) || { i: 0, v: 0 }; return { i: o.i % OUV_BOT[c].length, v: o.v || 0 }; }
  // le coup d'ouverture du bot, si la partie suit encore une de ses suites
  function coupOuverture(p) {
    const r = jeu.reglages;
    if (!r || !r.affront || p.fen0 !== STD_FEN || p.coups.length > 12) return null;
    const c = p.trait();
    const o = OUV_BOT[c][ouvBot(lireAffront(), c).i];
    const fait = p.coups.join(' ');
    for (const ligne of o.l) {
      const l = ligne.split(' ');
      if (l.length > p.coups.length && l.slice(0, p.coups.length).join(' ') === fait && p.legaux().includes(l[p.coups.length])) {
        r.ouvJouee = c;
        return l[p.coups.length];
      }
    }
    return null;
  }
  // contre Rival : AUCUNE aide tant que la partie n'est pas finie (ni barre, ni meilleurs coups, ni coach, ni retour, ni menaces)
  const sansAide = () => !!(jeu && jeu.reglages && jeu.reglages.affront && !jeu.fin);
  function refusAide() { bulle('🎚 Contre Rival, aucune aide pendant la partie : tout se débloque à la fin (bilan, coach…).'); }
  function lancerAffront(base) {
    const a = lireAffront();
    base = base || reglagesActuels();
    // le bot est tiré un peu autour de ta cote (± 60) : chaque partie est différente
    const eloBot = Math.max(300, Math.round(a.elo + Math.random() * 120 - 60));
    lancerPartie(window.Config.variante(), { adversaire: 'affront', couleur: base.couleur || 'hasard', pendule: base.pendule || '0', reflexion: '3000', affront: true, eloBot, eloAvant: a.elo }, null);
  }
  // fin d'un affrontement : la cote change (calcul Elo). Si la partie est reprise puis finie autrement, on recompte.
  function compterAffront(resultat) {
    const r = jeu && jeu.reglages;
    if (!r || !r.affront) return null;
    const a = lireAffront();
    const S = resultat === '1/2-1/2' ? 0.5 : (resultat === '1-0') === (jeu.humain === 'w') ? 1 : 0;
    const cle = S === 1 ? 'v' : S === 0 ? 'd' : 'n';
    if (r.compte) a[r.compte] = Math.max(0, a[r.compte] - 1);
    const K = a.v + a.n + a.d < 20 ? 40 : 24;
    const E = 1 / (1 + Math.pow(10, (r.eloBot - r.eloAvant) / 400));
    a.elo = Math.max(100, Math.round(r.eloAvant + K * (S - E)));
    a[cle]++;
    a.max = Math.max(a.max, a.elo);
    r.compte = cle;
    // ouverture du bot : battue 3 fois → il en change
    let ouv = null;
    if (r.ouvJouee) {
      const c = r.ouvJouee, o = ouvBot(a, c);
      if (r.ouvGagnee) o.v = Math.max(0, o.v - 1);
      if (S === 1) o.v++;
      r.ouvGagnee = S === 1;
      const nom = OUV_BOT[c][o.i];
      ouv = { sym: nom.sym, nom: nom.nom, v: o.v, change: o.v >= VICTOIRES_OUV };
      if (o.v >= VICTOIRES_OUV) { o.i = (o.i + 1) % OUV_BOT[c].length; o.v = 0; r.ouvGagnee = false; r.ouvJouee = null; ouv.nouvelle = OUV_BOT[c][o.i]; }
      a.ouv = Object.assign({}, a.ouv, { [c]: o });
    }
    ecrire(CLE_AFFRONT, a);
    return { avant: r.eloAvant, apres: a.elo, ouv };
  }
  function ouvrirAffront() {
    const a = lireAffront(), r = rangAffront(a.elo), nb = a.v + a.n + a.d;
    const infos = {
      cote: r.sym + ' Ta cote : ' + a.elo + ' (' + r.nom + '). ' + (r.suivant ? 'Rang suivant, ' + r.nomSuivant + ', à ' + r.suivant + '.' : 'C’est le plus haut rang !') + ' Rival joue à ta cote, à 60 près : bats-le et il devient plus fort.',
      record: '⭐ Ta meilleure cote jamais atteinte : ' + a.max + '.',
      ouv: '📖 Le bot garde ses ouvertures tant que tu ne les as pas battues ' + VICTOIRES_OUV + ' fois. Avec les blancs : ' + ['w', 'b'].map((c) => { const o = ouvBot(a, c), x = OUV_BOT[c][o.i]; return x.sym + ' ' + x.nom + ' (' + o.v + ' / ' + VICTOIRES_OUV + ')'; }).join('. Avec les noirs : ') + '.',
      bilan: '⚔ ' + nb + ' partie' + (nb > 1 ? 's' : '') + ' : ' + a.v + ' gagnée' + (a.v > 1 ? 's' : '') + ', ' + a.n + ' nulle' + (a.n > 1 ? 's' : '') + ', ' + a.d + ' perdue' + (a.d > 1 ? 's' : '') + '. Tes 20 premières parties font bouger ta cote plus vite.'
    };
    const tuile = (id, val, txt) => '<button data-i="' + id + '"' + (id === 'cote' ? ' class="actif"' : '') + '><b>' + val + '</b><span>' + txt + '</span></button>';
    const m = modale('<h2>🎚 Rival, le bot qui s’adapte</h2><p>Gagne et il devient plus fort, perds et il s’adoucit. Meilleurs coups, coach et retour en arrière restent permis.</p>' +
      '<div class="aff-tuiles">' + tuile('cote', r.sym + ' ' + a.elo, 'cote · ' + r.nom) + tuile('record', '⭐ ' + a.max, 'record') + tuile('ouv', OUV_BOT.w[ouvBot(a, 'w').i].sym + ' ' + OUV_BOT.b[ouvBot(a, 'b').i].sym, 'ses ouvertures') + tuile('bilan', a.v + ' / ' + a.n + ' / ' + a.d, 'gagnées / nulles / perdues') + '</div>' +
      '<p class="aff-info" id="aff-info">' + infos.cote + '</p>', [
      { texte: '▶ Jouer contre Rival', classe: 'principal', action: () => { options.adversaire = 'affront'; sauverOptions(); lancerAffront(); } },
      { texte: 'Fermer' }
    ]);
    m.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
      m.querySelectorAll('[data-i]').forEach((x) => x.classList.toggle('actif', x === b));
      m.querySelector('#aff-info').textContent = infos[b.dataset.i];
    }));
  }

  // ---------- jouer ----------
  let plateauApercu = null;
  // Les bots créés, sous les adversaires du jeu, + un bouton pour en créer.
  function remplirBots() {
    let box = $('#choix-bots');
    if (!box) { box = document.createElement('div'); box.id = 'choix-bots'; box.className = 'bots-crees'; $('#choix-adversaire').appendChild(box); }
    box.innerHTML = '';
    // Rival : le bot qui s'adapte à ton niveau (un 2e clic quand il est choisi ouvre sa fiche)
    const ar = lireAffront(), rr = rangAffront(ar.elo);
    const rv = document.createElement('button');
    rv.dataset.val = 'affront'; rv.className = 'bot-rival';
    rv.innerHTML = '<b>🎚 Rival</b><span>s’adapte à toi · ≈ ' + ar.elo + ' Elo ' + rr.sym + '</span>';
    rv.title = 'Un bot qui s’adapte : clique encore pour voir sa fiche';
    rv.addEventListener('click', () => { if (options.adversaire === 'affront') setTimeout(ouvrirAffront, 0); }, true);
    box.appendChild(rv);
    for (const b of window.Bots.liste()) {
      const x = document.createElement('button');
      x.dataset.val = b.id; x.textContent = '🤖 ' + b.nom; x.title = window.Bots.resume(b);
      box.appendChild(x);
    }
    const sp = document.createElement('button'), ch = window.Bots.SPECIAUX.find((x) => 'sp-' + x.id === options.adversaire && window.Bots.possede(x.id));
    sp.className = 'bot-special'; if (ch) sp.dataset.val = 'sp-' + ch.id;
    sp.textContent = ch ? ch.sym + ' ' + ch.nom + ' ▾' : '🎭 Adversaires spéciaux'; sp.title = 'Des adversaires au caractère bien à eux, à débloquer dans les coffres du mode Spectacle';
    sp.addEventListener('click', (e) => { e.stopPropagation(); choisirSpecial(); });
    box.appendChild(sp);
    const c = document.createElement('button');
    c.className = 'creer-bot'; c.textContent = '➕ Créer des bots';
    c.onclick = () => ecran('bots');
    box.appendChild(c);
    if (options.adversaire !== 'ami' && options.adversaire !== 'affront' && !window.Bots.trouver(options.adversaire)) { options.adversaire = 'ami'; sauverOptions(); }
  }
  // la galerie des adversaires spéciaux (ceux qui manquent restent cachés)
  function choisirSpecial() {
    const l = window.Bots.SPECIAUX, R = window.Spectacle.api.R, n = l.filter((x) => window.Bots.possede(x.id)).length;
    const m = modale('<h2>🎭 Adversaires spéciaux</h2><p>' + n + ' sur ' + l.length + '. Les autres sont dans les coffres du mode 🎆 Spectacle. Aucun n’a d’avantage sur toi.</p><div class="sp-bots">' + l.map((x, i) => { const v = window.Bots.possede(x.id); return '<button data-i="' + i + '" class="' + (v ? '' : 'inconnu') + '"><i>' + (v ? x.sym : '🔒') + '</i>' + (v ? x.nom : '???') + ((R.jeu.battus || []).includes(x.id) ? ' 🏆' : '') + '</button>'; }).join('') + '</div>', [{ texte: 'Fermer' }]);
    m.querySelectorAll('.sp-bots [data-i]').forEach((b) => b.addEventListener('click', () => window.Collection.fiche('a', l[+b.dataset.i], choisirSpecial)));
  }
  function jouerContre(id) { options.adversaire = id; sauverOptions(); ecran('jouer'); }

  // Pendules : seulement celles que le joueur a créées (minutes + secondes ajoutées à chaque coup).
  function textePendule(v) { const [m, s] = v.split('+'); return m + ' min' + (+s ? ' + ' + s + ' s' : ''); }
  function remplirPendules() {
    const box = $('#choix-pendule');
    if (!Array.isArray(options.pendules)) options.pendules = [];
    if (options.pendule !== '0' && !options.pendules.includes(options.pendule)) { options.pendule = '0'; sauverOptions(); }
    box.querySelectorAll('.puce-pendule, .creer-pendule').forEach((x) => x.remove());
    for (const v of options.pendules) {
      const b = document.createElement('button');
      b.className = 'puce-pendule'; b.dataset.val = v;
      b.textContent = '⏱ ' + textePendule(v);
      const x = document.createElement('span');
      x.className = 'suppr-pendule'; x.textContent = '✕'; x.title = 'Supprimer cette pendule';
      x.addEventListener('click', (e) => {
        e.stopPropagation();
        options.pendules = options.pendules.filter((p) => p !== v);
        if (options.pendule === v) options.pendule = '0';
        sauverOptions(); construireJouer();
      });
      b.appendChild(x);
      box.appendChild(b);
    }
    const c = document.createElement('button');
    c.className = 'creer-pendule'; c.textContent = '➕ Créer une pendule';
    c.onclick = () => {
      const m = modale('<h2>Nouvelle pendule</h2><div class="pendule-champs"><label>Minutes pour chaque joueur <input type="number" id="np-min" min="1" max="180" value="10"></label>' +
        '<label>Secondes ajoutées à chaque coup <input type="number" id="np-inc" min="0" max="60" value="0"></label></div>', [
        { texte: 'Créer', classe: 'principal', action: () => {
          const mi = Math.max(1, Math.min(180, Math.round(+m.querySelector('#np-min').value || 0)));
          const inc = Math.max(0, Math.min(60, Math.round(+m.querySelector('#np-inc').value || 0)));
          const v = mi + '+' + inc;
          if (!options.pendules.includes(v)) options.pendules.push(v);
          options.pendule = v; sauverOptions(); construireJouer();
        } },
        { texte: 'Annuler' }
      ]);
      m.querySelector('#np-min').focus();
    };
    box.appendChild(c);
  }

  function construireJouer() {
    remplirBots();
    remplirPendules();
    plateauApercu.afficher(window.Regles.lireFen(window.Config.STD), {});
    redimensionnerApercu();
    for (const [id, cle] of [['#choix-adversaire', 'adversaire'], ['#choix-couleur', 'couleur'], ['#choix-pendule', 'pendule'], ['#choix-reflexion', 'reflexion']]) {
      $$(id + ' button[data-val]').forEach((b) => {
        b.classList.toggle('choisi', b.dataset.val === String(options[cle]));
        b.onclick = () => { options[cle] = b.dataset.val; sauverOptions(); majChoix(); };
      });
    }
    majChoix();
  }
  function majChoix() {
    for (const [id, cle] of [['#choix-adversaire', 'adversaire'], ['#choix-couleur', 'couleur'], ['#choix-pendule', 'pendule'], ['#choix-reflexion', 'reflexion']]) {
      $$(id + ' button').forEach((b) => b.classList.toggle('choisi', b.dataset.val === String(options[cle])));
    }
    $('#bloc-reflexion').style.display = options.adversaire === 'ami' || options.pendule !== '0' ? 'none' : '';
    $('#bloc-couleur').style.display = options.adversaire === 'ami' ? 'none' : '';
  }
  function redimensionnerApercu() {
    const zone = $('#plateau-apercu');
    if (!zone || !zone.offsetParent || !plateauApercu.position) return;
    const r = zone.parentElement.getBoundingClientRect();
    const haut = window.innerHeight - zone.getBoundingClientRect().top - 140;
    const t = Math.floor(Math.min((r.width - 10) / plateauApercu.cols, Math.max(160, haut) / plateauApercu.lignes));
    plateauApercu.taille(Math.max(20, Math.min(70, t)));
  }

  // ---------- lancement ----------
  function reglagesActuels() {
    return { adversaire: options.adversaire, couleur: options.couleur, pendule: options.pendule, reflexion: options.reflexion };
  }

  function commencer(reglages) {
    if ((reglages || reglagesActuels()).adversaire === 'affront') { lancerAffront(reglages); return; }
    lancerPartie(window.Config.variante(), reglages || reglagesActuels(), null);
  }

  // ---------- partie ----------
  let jeu = null;
  let plateau = null;
  let horlogeMinuteur = null;
  let jeton = 0;          // situations du bot
  let jetonAnalyse = 0;   // analyse en direct

  const deNom = (n) => (/^Le /.test(n) ? 'du ' + n.slice(3) : /^[aeiouyhéèêàâîïôûAEIOUYHÉÈ]/.test(n) ? 'd’' + n : 'de ' + n);
  function nomJoueur(camp) {
    if (!jeu) return '';
    if (jeu.adversaire === 'ami') return camp === 'w' ? 'Blancs' : 'Noirs';
    if (camp === jeu.humain) return 'Toi';
    return botDe(jeu.adversaire).nom;
  }
  function detailJoueur(camp) {
    if (!jeu || jeu.adversaire === 'ami' || camp === jeu.humain) return '';
    const b = botDe(jeu.adversaire);
    if (b.elo || b.rangs || b.special) return b.detail;
    return 'Stockfish 19 + ouvertures';
  }
  function estAuBot() {
    return jeu && !jeu.fin && jeu.adversaire !== 'ami' && jeu.partie.trait() !== jeu.humain && !jeu.choixPremier;
  }
  // c'est à toi de jouer le 1er coup de l'adversaire
  const choixDuPremier = () => jeu && !jeu.fin && jeu.choixPremier && jeu.adversaire !== 'ami' && jeu.partie.trait() !== jeu.humain;

  function lancerPartie(v, reglages, depuis) {
    arreterTout();
    barreVue = false;
    if (reglages.affront && menacesOn) { menacesOn = false; jetonMenace++; }
    if (jeu && jeu.partie) jeu.partie.detruire();
    let humain = reglages.couleur;
    if (humain === 'hasard') humain = Math.random() < 0.5 ? 'w' : 'b';
    if (reglages.adversaire === 'ami') humain = 'w';
    let partie;
    try {
      partie = new window.Regles.Partie(v, depuis ? depuis.fen0 : v.fen0, depuis && depuis.coups);
    } catch (e) {
      console.error(e);
      bulle('Impossible de lancer cette partie.');
      return;
    }
    const pend = reglages.pendule && reglages.pendule !== '0' ? String(reglages.pendule).split('+').map(Number) : null;
    jeu = {
      id: 'p' + Date.now().toString(36), date: Date.now(), variante: v,
      reglages: Object.assign({}, reglages, { couleur: humain }),
      partie, adversaire: reglages.adversaire, humain, reflexion: +reglages.reflexion || 3000,
      pendule: pend ? { base: pend[0] * 60000, inc: (pend[1] || 0) * 1000 } : null,
      temps: pend ? { w: pend[0] * 60000, b: pend[0] * 60000 } : null,
      fin: null, aide: false, vue: null, analyse: null,
      // le 1er coup de l'adversaire, c'est toi qui le choisis (avec les conseils), puis le bot prend la suite
      choixPremier: !depuis && reglages.adversaire !== 'ami' && !reglages.affront, debutLibre: !depuis, reprise: !!depuis
    };
    window.Moteurs.pourVariante(v, 'jeu').nouvellePartie();
    ecran('partie');
    plateau.retourner(humain === 'b');
    afficherPartie(false, { entree: true });
    setTimeout(() => window.Spectacle.nouveau(plateau), 90);
    window.Son.debut();
    sauverEnCours();
    demarrerHorloge();
    tour();
  }

  function reprendre() {
    barreVue = false;
    const s = lire(CLE_ENCOURS, null);
    if (!s || !window.Config.estClassique(s.variante)) { localStorage.removeItem(CLE_ENCOURS); construireMenu(); return; }
    arreterTout();
    if (jeu && jeu.partie) jeu.partie.detruire();
    let partie;
    try { partie = new window.Regles.Partie(s.variante, s.fen0, s.coups); } catch (e) { bulle('Partie illisible.'); localStorage.removeItem(CLE_ENCOURS); return; }
    jeu = {
      id: s.id, date: s.date, variante: s.variante, reglages: s.reglages, partie, adversaire: s.adversaire, humain: s.humain,
      reflexion: s.reflexion, pendule: s.pendule, temps: s.temps, fin: null, aide: s.aide, aides: s.aides, reprise: s.reprise, vue: null, analyse: null
    };
    window.Moteurs.pourVariante(s.variante, 'jeu').nouvellePartie();
    ecran('partie');
    plateau.retourner(jeu.humain === 'b');
    afficherPartie(false);
    setTimeout(() => window.Spectacle.nouveau(plateau), 90);
    demarrerHorloge();
    tour();
  }

  function sauverEnCours() {
    if (!jeu || jeu.fin) { localStorage.removeItem(CLE_ENCOURS); return; }
    ecrire(CLE_ENCOURS, {
      id: jeu.id, date: jeu.date, variante: jeu.variante, reglages: jeu.reglages, fen0: jeu.partie.fen0, coups: jeu.partie.coups,
      adversaire: jeu.adversaire, humain: jeu.humain, reflexion: jeu.reflexion, pendule: jeu.pendule, temps: jeu.temps, aide: jeu.aide, aides: jeu.aides, reprise: jeu.reprise
    });
  }

  function caseRoiEnEchec(pos, partie) {
    if (!partie.echec()) return null;
    const roi = partie.trait() === 'w' ? 'K' : 'k';
    for (let r = 0; r < pos.lignes; r++) {
      for (let c = 0; c < pos.cols; c++) {
        const p = pos.cases[r][c];
        if (p && p.l === roi) return 'abcdefghijkl'[c] + (pos.lignes - r);
      }
    }
    return null;
  }
  function dernierCoupCases(uci) {
    if (!uci) return null;
    const d = window.Regles.decouper(uci);
    if (!d) return null;
    return d.de ? [d.de, d.vers] : [d.vers];
  }

  function indexVue() { return jeu.vue == null ? jeu.partie.coups.length : jeu.vue; }

  function afficherPartie(animer, extra) {
    // la position change : le coach (qui parlait de l'ancienne) se ferme
    if (window.Coach && window.Coach.ouvert()) window.Coach.fermer(true);
    const p = jeu.partie;
    const n = indexVue();
    const enDirect = n === p.coups.length;
    const pos = window.Regles.lireFen(p.fens[n]);
    majOuverture(p, n);
    let echec = null;
    if (enDirect) echec = caseRoiEnEchec(pos, p);
    else {
      try { const t = new window.Regles.Partie(jeu.variante, p.fen0, p.coups.slice(0, n)); echec = caseRoiEnEchec(pos, t); t.detruire(); } catch (e) { /* rien */ }
    }
    plateau.afficher(pos, Object.assign({ variante: jeu.variante, dernier: dernierCoupCases(p.coups[n - 1]), echec, animer }, extra || {}));
    const bas = plateau.retourne ? 'b' : 'w';
    const haut = bas === 'w' ? 'b' : 'w';
    for (const [id, camp] of [['#joueur-haut', haut], ['#joueur-bas', bas]]) {
      const el = $(id);
      el.querySelector('.joueur-nom').textContent = (camp === 'w' ? '○ ' : '● ') + nomJoueur(camp);
      let extra = detailJoueur(camp);
      if (pos.echecs) extra = (extra ? extra + ' · ' : '') + 'échecs à donner : ' + pos.echecs[camp];
      el.querySelector('.joueur-extra').textContent = extra;
      el.classList.toggle('au-trait', !jeu.fin && pos.trait === camp);
      el.querySelector('.pendule').style.display = jeu.temps ? '' : 'none';
      afficherPrises(el.querySelector('.prises'), camp, p.fen0, pos);
    }
    majPendules();
    remplirListeCoups($('#coups-partie'), p, n, null, (k) => allerVue(k));
    $('#btn-annuler').disabled = !!jeu.fin || !p.coups.length || sansAide();
    for (const id of ['#btn-conseils', '#btn-touche', '#btn-plus-coups', '#btn-coach', '#btn-menaces', '#btn-vue-reprendre']) { const b = $(id); if (b) b.classList.toggle('sans-aide', sansAide()); }
    $('#barre-partie').classList.toggle('sans-aide', sansAide());
    $('#btn-abandonner').disabled = !!jeu.fin;
    $('#nav-partie [data-nav=prec]').disabled = n === 0;
    $('#nav-partie [data-nav=debut]').disabled = n === 0;
    $('#nav-partie [data-nav=suiv]').disabled = enDirect;
    $('#nav-partie [data-nav=fin]').disabled = enDirect;
    const bandeau = $('#vue-passee');
    bandeau.style.display = enDirect ? 'none' : '';
    if (!enDirect) $('#vue-passee-texte').textContent = 'Tu regardes la position après le coup ' + n + ' sur ' + p.coups.length + '.';
    $('#conseils').style.display = conseilsTenus ? '' : 'none';
    majAnalyseAffichage();
    redimensionner();
    if (menacesOn) majMenaces(false);
  }

  function remplirListeCoups(el, partie, courant, marques, surClic) {
    el.innerHTML = '';
    const sans = partie.sans;
    const premierNoir = window.Regles.lireFen(partie.fen0).trait === 'b';
    let num = +(partie.fen0.split(/\s+/).pop()) || 1;
    let i = 0;
    let rangee = null;
    const ajouter = (k) => {
      const c = document.createElement('button');
      c.className = 'coup' + (k + 1 === courant ? ' courant' : '');
      c.textContent = sans[k];
      if (marques && marques[k]) {
        c.classList.add('m-' + marques[k].classe);
        const s = document.createElement('span'); s.className = 'symbole'; s.textContent = marques[k].symbole;
        c.appendChild(s);
      }
      if (surClic) c.addEventListener('click', () => surClic(k + 1));
      rangee.appendChild(c);
    };
    while (i < sans.length) {
      rangee = document.createElement('div'); rangee.className = 'rangee-coups';
      const n = document.createElement('span'); n.className = 'num'; n.textContent = num + '.';
      rangee.appendChild(n);
      if (i === 0 && premierNoir) {
        const vide = document.createElement('span'); vide.className = 'coup vide'; vide.textContent = '…'; rangee.appendChild(vide);
        ajouter(i); i++;
      } else {
        ajouter(i); i++;
        if (i < sans.length) { ajouter(i); i++; }
      }
      el.appendChild(rangee);
      num++;
    }
    rangerCoups(el, sans, courant);
  }
  // la liste est repliée dans un bouton (qui dit le coup regardé) ; dépliée, elle tient en pages, sans défiler
  function rangerCoups(el, sans, courant) {
    const pli = el.closest('.pli-coups');
    if (!pli) return;
    pli.querySelector('.pli-bouton').textContent = '📜 Coups' + (courant ? ' · ' + sans[courant - 1] : '') + (sans.length ? ' (' + courant + ' / ' + sans.length + ')' : '');
    const R = [...el.children], PAR = 16, pages = Math.ceil(R.length / PAR), zone = pli.querySelector('.pli-pages');
    const montrer = (n) => {
      R.forEach((x, i) => { x.style.display = Math.floor(i / PAR) === n ? '' : 'none'; });
      zone.innerHTML = '';
      if (pages < 2) return;
      for (const [s, d] of [['◀', -1], ['', 0], ['▶', 1]]) {
        if (!d) { const x = document.createElement('span'); x.textContent = (n + 1) + ' / ' + pages; zone.appendChild(x); continue; }
        const b = document.createElement('button'); b.className = 'bouton'; b.textContent = s; b.disabled = n + d < 0 || n + d >= pages; b.onclick = () => montrer(n + d); zone.appendChild(b);
      }
    };
    const k = R.findIndex((x) => x.querySelector('.courant'));
    if (!R.length) el.innerHTML = '<p class="petit-gris">Aucun coup joué pour l’instant.</p>';
    montrer(Math.max(0, Math.floor((k < 0 ? 0 : k) / PAR)));
  }

  function etat(texte) { $('#etat-partie').textContent = texte; }

  function tour() {
    if (!jeu || jeu.fin) return;
    const p = jeu.partie;
    if (p.finie()) { terminer(p.resultat(), p.raison()); return; }
    const monJeton = ++jeton;
    if (jeu.choixPremier && p.trait() === jeu.humain && p.coups.length) jeu.choixPremier = false;
    // à deux sur le même ordinateur : le plateau se tourne vers celui qui doit jouer (après l'animation du coup)
    if (jeu.adversaire === 'ami' && jeu.vue == null) {
      const sens = p.trait() === 'b', n = p.coups.length;
      if (plateau.retourne !== sens) setTimeout(() => {
        if (jeu && jeu.partie === p && p.coups.length === n && jeu.vue == null && plateau.retourne !== sens) { plateau.retourner(sens); afficherPartie(false); }
      }, n ? (window.Spectacle.actif() ? 1100 : 450) : 0);
    }
    if (!jeu.premove && plateau.premove) plateau.marquerPremove(null);
    // bot créé : on tire tout de suite le rang qu'il va jouer (1er, 2e, 3e… meilleur coup)
    if (estAuBot()) { const b = botDe(jeu.adversaire); jeu.kTire = b.rangs ? window.Bots.tirer(b.rangs, b.rangs.length) : 0; }
    relancerAnalyse();
    if (estAuBot()) {
      // pendant que le bot réfléchit, on peut préparer son coup (pré-move)
      if (jeu.vue == null) plateau.autoriser(window.Regles.premoves(jeu.variante, p.fen), p.trait() === 'w' ? 'b' : 'w');
      else plateau.bloquer();
      lancerBot(monJeton);
    } else {
      // pré-move prêt : on le joue tout de suite s'il est permis
      if (jeu.premove) {
        const u = jeu.premove;
        jeu.premove = null; plateau.marquerPremove(null);
        if (jeu.vue == null && p.legaux().includes(u)) { setTimeout(() => { if (jeu && !jeu.fin && !estAuBot() && jeu.partie === p) jouerCoup(u, true); }, 120); return; }
      }
      const camp = p.trait();
      if (jeu.vue == null) plateau.autoriser(p.legaux(), camp);
      etat(jeu.adversaire === 'ami' ? 'Au tour des ' + (camp === 'w' ? 'blancs' : 'noirs') + '.' : choixDuPremier() ? (p.coups.length <= 1 ? 'Choisis le 1er coup ' : 'Joue le coup ') + deNom(botDe(jeu.adversaire).nom) + ' (les ' + (camp === 'w' ? 'blancs' : 'noirs') + ') : ensuite, il ' + (p.coups.length <= 1 ? 'joue' : 'reprend') + ' seul.' : 'À toi de jouer.');
    }
  }

  // le bot va-t-il jouer le MEILLEUR coup ? (Maître, ou bot créé qui a tiré son 1er rang)
  function botParfait() {
    if (!estAuBot()) return false;
    const b = botDe(jeu.adversaire);
    return !b.elo && !b.style && (!b.rangs || jeu.kTire === 0);
  }

  async function lancerBot(monJeton) {
    const bot = botDe(jeu.adversaire);
    const p = jeu.partie;
    const moteur = window.Moteurs.pourVariante(jeu.variante, 'jeu');
    etat(bot.nom + ' réfléchit…');
    const debut = performance.now();
    const n0 = p.coups.length, cle = p.fens[n0], trait0 = p.trait();
    const kTire = jeu.kTire || 0;
    const pleineForce = botParfait();
    let r = null;
    // affrontement : tant que la partie suit son ouverture, le bot la joue
    const uOuv = coupOuverture(p);
    if (uOuv) r = { coup: uOuv, lignes: [] };
    if (!r && pleineForce) {
      // Le meilleur coup = EXACTEMENT le n° 1 des conseils (même calcul, partagé) : jamais de contradiction.
      // 1) finale de 7 pièces ou moins : le coup parfait des tables de finales
      const fin = await window.Savoir.finale(cle);
      if (monJeton !== jeton || !jeu || jeu.fin) return;
      if (fin && fin.coup && p.legaux().includes(fin.coup)) { r = { coup: fin.coup, lignes: [] }; etat(bot.nom + ' joue le coup parfait (tables de finales).'); }
      else if (!jeu.temps) {
        // 2) sans pendule : les conseils de cette position (analyse Lichess très profonde, sinon Stockfish profondeur 24 ou 28)
        let res = null;
        for (let essai = 0; essai < 3 && !res; essai++) {
          res = await conseilsPour(p, n0, 'jeu', (lignes) => {
            if (monJeton !== jeton || !lignes[0]) return;
            etat(bot.nom + ' réfléchit… (profondeur ' + lignes[0].profondeur + ')');
          });
          if (monJeton !== jeton || !jeu || jeu.fin) return;
        }
        if (res && res.lignes.length) r = { coup: await departage(p, cle, res.lignes), lignes: res.lignes };
      }
    }
    if (!r) {
      const o = { variante: jeu.variante, fen0: p.fen0, coups: p.coups.slice(), elo: bot.elo };
      // bot qui joue le 2e, 3e… coup : quelques coups de plus que ses rangs, pour repérer les coups exactement aussi bons
      o.multipv = bot.rangs && !pleineForce ? Math.min(20, Math.max(1, bot.rangs.length) + 4) : 3;
      if (bot.style) o.multipv = 24;
      if (jeu.temps && bot.elo) {
        const reste = jeu.temps[p.trait()];
        o.temps = Math.max(250, Math.min(2500, reste / 45 + jeu.pendule.inc * 0.6));
      } else if (jeu.temps) {
        o.horloge = { wtime: jeu.temps.w, btime: jeu.temps.b, winc: jeu.pendule.inc, binc: jeu.pendule.inc };
      } else {
        o.temps = bot.elo ? 900 : jeu.reflexion;
      }
      if (pleineForce) o.surInfo = (lignes) => {
        if (monJeton !== jeton || !lignes[0]) return;
        etat(bot.nom + ' réfléchit… (profondeur ' + lignes[0].profondeur + ')');
        if (jeu.vue == null) { jeu.analyse = { n: n0, cle, trait: trait0, lignes: copieLignes(lignes) }; majAnalyseAffichage(); }
      };
      try { r = await moteur.chercher(o); } catch (e) { console.error(e); etat('Le bot ne peut pas jouer : ' + e.message); return; }
      if (monJeton !== jeton || !jeu || jeu.fin || r.annulee) return;
      if (pleineForce && r.lignes.length) {
        // avec pendule : ce calcul devient les conseils de la position (le coup joué est leur n° 1)
        r.coup = await departage(p, cle, r.lignes);
      } else if (bot.style && r.lignes.length) {
        r.coup = window.Bots.choisirSpecial(bot.special, traitsCoups(p, cle, r.lignes), n0) || r.coup;
      } else if (bot.rangs && r.lignes.length) {
        // bot créé : il joue le 2e, 3e… meilleur coup selon le rang tiré
        const dispo = r.lignes.filter((l) => l && l.pv && l.pv[0] && p.legaux().includes(l.pv[0]));
        // des coups exactement aussi bons forment UN seul rang (deux « 1er meilleur coup », etc.)
        const niveaux = [];
        for (const l of dispo) {
          const v = valeurScore(l.score);
          const n = niveaux.find((x) => x.v === v);
          if (n) n.l.push(l); else niveaux.push({ v, l: [l] });
        }
        niveaux.sort((a, b) => b.v - a.v);
        // règle du bot : jamais un coup qui perd plus de « perte » pions par rapport au meilleur
        if (bot.perte != null && niveaux.length) {
          const max = niveaux[0].v - bot.perte * 100;
          for (let i = niveaux.length - 1; i > 0; i--) if (niveaux[i].v < max) niveaux.splice(i, 1);
        }
        if (niveaux.length) {
          const k = Math.min(kTire, niveaux.length - 1);
          const choix = niveaux[k].l;
          r.coup = choix[Math.floor(Math.random() * choix.length)].pv[0];
        }
      }
    }
    if (!r.coup || !p.legaux().includes(r.coup)) {
      const l = p.legaux();
      if (!l.length) return;
      r.coup = l[Math.floor(Math.random() * l.length)];
    }
    const attente = (bot.elo ? 500 + Math.random() * 900 : 150) - (performance.now() - debut);
    if (attente > 0 && !jeu.temps) await new Promise((ok) => setTimeout(ok, attente));
    if (monJeton !== jeton || !jeu || jeu.fin) return;
    jouerCoup(r.coup, true);
  }

  // Ce que fait chaque coup (pour les adversaires à caractère) : pièce, prise, échec, avance, centre, direction du roi
  function traitsCoups(p, fen, lignes) {
    const pos = window.Regles.lireFen(fen), moi = p.trait(), legaux = p.legaux(), V = { p: 1, n: 3, b: 3, r: 5, q: 9 };
    const lettre = (c, r) => { const x = pos.cases[8 - r] && pos.cases[8 - r][c]; return x ? x.l : ''; };
    let roi = [4, 4]; for (let r = 1; r < 9; r++) for (let c = 0; c < 8; c++) if (lettre(c, r) === (moi === 'w' ? 'k' : 'K')) roi = [c, r];
    const ecart = (c, r) => Math.max(Math.abs(c - roi[0]), Math.abs(r - roi[1]));
    return lignes.filter((l) => l && l.pv && l.pv[0] && legaux.includes(l.pv[0])).map((l) => {
      const u = l.pv[0], a = u.charCodeAt(0) - 97, b = +u[1], c = u.charCodeAt(2) - 97, d = +u[3], s = moi === 'w' ? 1 : -1, q = lettre(c, d).toLowerCase();
      let echec = 0; try { p.board.push(u); echec = p.board.isCheck() ? 1 : 0; p.board.pop(); } catch (e) { /* rien */ }
      const mil = (x, y) => 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 4.5));
      return { coup: u, v: valeurScore(l.score), p: lettre(a, b).toLowerCase(), prise: q ? V[q] || 1 : 0, echec, avance: Math.sign((d - b) * s), centre: (mil(c, d) - mil(a, b)) / 2, versRoi: Math.sign(ecart(a, b) - ecart(c, d)) };
    }).sort((x, y) => y.v - x.v);
  }

  // Parmi les coups EXACTEMENT aussi bons que le n° 1 : celui que les maîtres jouent le plus, sinon un coup de la
  // théorie, sinon le n° 1. (Jamais un coup moins bon : le bot parfait joue toujours un n° 1 des conseils.)
  async function departage(p, fen, lignes) {
    const ok = lignes.filter((l) => l && l.pv && l.pv[0] && p.legaux().includes(l.pv[0]));
    if (!ok.length) return null;
    const egaux = ok.filter((l) => valeurScore(l.score) === valeurScore(ok[0].score)).map((l) => l.pv[0]);
    if (egaux.length < 2) return egaux[0];
    const m = await window.Savoir.maitres(fen);
    if (m && m.coups.length) {
      const joues = m.coups.filter((c) => egaux.includes(c.uci)).sort((a, b) => b.n - a.n);
      if (joues.length) return joues[0].uci;
    }
    const livre = window.Savoir.coupsLivre(fen).filter((u) => egaux.includes(u));
    return livre[0] || egaux[0];
  }

  // =====================================================================
  //  UNE SEULE ANALYSE PAR POSITION, pour tout le jeu
  // =====================================================================
  // Meilleurs coups, 4e-6e coups, barre, coach, bilan, problèmes et menaces lisent TOUS ici : une position est
  // calculée une seule fois (même profondeur, même réglage), puis ses chiffres ne bougent plus, même d'une partie
  // à l'autre. Un coup qui n'est pas dans les lignes est chiffré à part, au même réglage, et rangé avec elles
  // (jamais mieux qu'un coup classé devant lui). Le calcul à 6 coups remplace celui à 3 : ses 3 premiers coups
  // deviennent les 3 meilleurs coups, pour que tout reste d'accord.
  const CLE_EVALS = 'echecs.evals';
  const EVALS_MAX = 1500;
  let evals = null;
  const evalsEnCours = {};
  let minuteurEvals = null;
  function lireEvals() {
    if (!evals) { evals = lire(CLE_EVALS, {}); if (!evals || typeof evals !== 'object' || Array.isArray(evals)) evals = {}; }
    return evals;
  }
  function sauverEvals() {
    clearTimeout(minuteurEvals);
    minuteurEvals = setTimeout(() => {
      const e = lireEvals();
      const vieux = () => Object.keys(e).sort((a, b) => (e[a].t || 0) - (e[b].t || 0));
      let cles = vieux();
      if (cles.length > EVALS_MAX) for (const c of cles.slice(0, cles.length - EVALS_MAX)) delete e[c];
      for (let essai = 0; essai < 4; essai++) {
        try { localStorage.setItem(CLE_EVALS, JSON.stringify(e)); return; } catch (err) { cles = vieux(); for (const c of cles.slice(0, Math.ceil(cles.length / 3))) delete e[c]; }
      }
    }, 800);
  }
  const copieL = (l) => ({ score: l.score, pv: l.pv.slice(0, 10), profondeur: l.profondeur });
  function vueEval(fen, e) {
    return { fen, trait: fen.split(/\s+/)[1] === 'b' ? 'b' : 'w', lignes: e.lignes.map(copieL), coups: e.coups || {}, source: e.source || null, k: e.k, fini: true };
  }
  // l'analyse déjà faite de cette position (ou null)
  function evalPrete(fen, k) {
    const e = lireEvals()[fen];
    if (!e || e.but < profConseils() || (k && e.k < k && e.lignes.length >= e.k)) return null;
    return vueEval(fen, e);
  }
  // les k meilleurs coups d'une position (k = 3 ou 6)
  function analyser(v, fen0, coups, k, opt) {
    opt = opt || {};
    let fen, nbLegaux;
    try { const p = new window.Regles.Partie(v, fen0, coups); fen = p.fen; nbLegaux = p.legaux().length; p.detruire(); } catch (e) { return Promise.resolve(null); }
    if (!nbLegaux) return Promise.resolve({ fen, trait: fen.split(/\s+/)[1] === 'b' ? 'b' : 'w', lignes: [], coups: {}, fini: true });
    const kk = Math.min(k, nbLegaux);
    const pret = evalPrete(fen, kk);
    if (pret) { lireEvals()[fen].t = Date.now(); return Promise.resolve(pret); }
    const ec = evalsEnCours[fen];
    if (ec && ec.k >= kk) return ec.pr;
    const pr = (async () => {
      let lignes = null, source = null;
      const nu = await lignesProfondes(fen, kk, nbLegaux);
      if (nu) { lignes = nu.lignes; source = 'lichess'; }
      else {
        const r = await window.Moteurs.pourVariante(v, opt.role || 'analyse').chercher({
          variante: v, fen0, coups, elo: null, profondeur: profConseils(), temps: MAX_CONSEILS + (kk > 3 ? 4000 : 0),
          multipv: kk, deterministe: true, stable: stableConseils(), surInfo: opt.surInfo
        });
        if (!r || r.annulee || !r.lignes.length) return null;
        lignes = r.lignes;
      }
      const E = lireEvals(), ancien = E[fen];
      // un calcul plus large est déjà rangé : il fait foi
      if (ancien && ancien.but >= profConseils() && ancien.k > kk) return vueEval(fen, ancien);
      const ent = { k: kk, but: profConseils(), lignes: lignes.filter((l) => l && l.pv && l.pv.length).slice(0, kk).map(copieL), source, coups: (ancien && ancien.coups) || {}, t: Date.now() };
      for (const l of ent.lignes) delete ent.coups[l.pv[0]];
      E[fen] = ent;
      sauverEvals();
      return vueEval(fen, ent);
    })().catch(() => null).then((res) => {
      if (evalsEnCours[fen] && evalsEnCours[fen].pr === pr) delete evalsEnCours[fen];
      return res;
    });
    pr.role = opt.role || 'analyse';
    evalsEnCours[fen] = { k: kk, pr, role: pr.role };
    return pr;
  }
  // la ligne d'UN coup précis (dans les lignes de la position, sinon chiffrée à part au même réglage)
  async function evalCoup(v, fen0, coups, uci, opt) {
    const base = await analyser(v, fen0, coups, 3, opt);
    if (!base) return null;
    const dans = base.lignes.find((l) => l.pv[0] === uci);
    if (dans) return dans;
    if (base.coups[uci]) return copieL(base.coups[uci]);
    let r;
    try {
      r = await window.Moteurs.pourVariante(v, (opt && opt.role) || 'coach').chercher({
        variante: v, fen0, coups, elo: null, profondeur: profConseils(), temps: MAX_CONSEILS, multipv: 1,
        deterministe: true, stable: stableConseils(), coupsLimites: [uci]
      });
    } catch (e) { return null; }
    if (!r || r.annulee || !r.lignes.length || !r.lignes[0].pv || r.lignes[0].pv[0] !== uci) return null;
    const l = copieL(r.lignes[0]);
    const e = lireEvals()[base.fen];
    const lignes = e ? e.lignes : base.lignes;
    const der = lignes[lignes.length - 1];
    if (der && valeurScore(l.score) > valeurScore(der.score)) l.score = der.score;
    if (e) { e.coups = e.coups || {}; e.coups[uci] = l; sauverEvals(); }
    return l;
  }

  // Les 3 meilleurs coups d'une position, pour la partie en cours (lus dans l'analyse unique)
  function conseilsPour(p, n, role, surInfo) {
    const cle = p.fens[n];
    const trait = window.Regles.lireFen(cle).trait;
    return analyser(jeu.variante, p.fen0, p.coups.slice(0, n), 3, { role, surInfo }).then((res) =>
      res && res.lignes.length ? { n, cle, trait, lignes: res.lignes.slice(0, 3), fini: true, source: res.source } : null);
  }

  // ---------- analyse en direct (barre + meilleurs coups) ----------
  function arreterAnalyse() {
    jetonAnalyse++;
    for (const m of window.Moteurs.tous()) if (m.role === 'analyse' && m.pret) m.arreter();
    // les calculs arrêtés ne doivent plus être attendus (un nouveau sera lancé si besoin)
    for (const k in evalsEnCours) if (evalsEnCours[k].role === 'analyse') delete evalsEnCours[k];
  }
  function copieLignes(lignes) {
    return lignes.filter(Boolean).map((l) => ({ score: l.score, pv: l.pv.slice(0, 8), profondeur: l.profondeur }));
  }
  // Finales de 7 pièces ou moins aux échecs classiques : résultat EXACT (tables de finales de Lichess).
  const tables = {};
  function tablesFinales(cle) {
    if (!jeu || tables[cle] || jeu.variante.is960) return;
    const plac = cle.split(' ')[0];
    const rangs = plac.split('/');
    // seulement de vraies positions d'échecs : 8 × 8, pièces classiques, un roi de chaque côté
    if (rangs.length !== 8 || /[^kqrbnp1-8\/]/i.test(plac) || rangs.some((r) => r.replace(/\d/g, (n) => '.'.repeat(+n)).length !== 8)) return;
    if ((plac.match(/K/g) || []).length !== 1 || (plac.match(/k/g) || []).length !== 1) return;
    if ((plac.match(/[a-z]/gi) || []).length > 7 || (cle.split(' ')[2] || '-') !== '-') return;
    const v = jeu.variante.pieces || {};
    if (Object.keys(v).some((l) => v[l] && v[l].marque)) return;
    tables[cle] = { attente: true };
    fetch('https://tablebase.lichess.ovh/standard?fen=' + encodeURIComponent(cle))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!d || !d.category) { delete tables[cle]; return; } tables[cle] = d; majAnalyseAffichage(); })
      .catch(() => { delete tables[cle]; });
  }
  function pronosticExact(tb, trait) {
    const el = $('#pronostic');
    const c = tb.category, autre = trait === 'w' ? 'b' : 'w';
    const nom = (x) => (x === 'w' ? 'les blancs' : 'les noirs');
    el.className = 'pronostic';
    let t;
    if (c === 'win' || c === 'loss') {
      const gagnant = c === 'win' ? trait : autre;
      const n = tb.dtm != null ? Math.ceil(Math.abs(tb.dtm) / 2) : null;
      t = '🔮 Certain (tables de finales) : ' + nom(gagnant) + ' gagnent' + (n ? ', mat en ' + n + ' coup' + (n > 1 ? 's' : '') : '') + ' si les deux jouent parfaitement.';
      el.classList.add(gagnant === 'w' ? 'blancs' : 'noirs');
    } else {
      t = '🔮 Certain (tables de finales) : nulle, personne ne peut gagner en jouant parfaitement.';
      el.classList.add('egal');
    }
    el.textContent = t;
    el.title = 'Résultat exact : toutes les positions à 7 pièces ou moins ont été calculées jusqu’au bout.';
  }

  function relancerAnalyse() {
    if (!jeu || App.ecranActuel !== 'partie') return;
    // contre Rival, rien n'est calculé pour toi pendant la partie
    if (sansAide()) { arreterAnalyse(); jeu.analyse = null; afficherFleches([]); return; }
    const p = jeu.partie;
    const n = indexVue();
    const cle = p.fens[n];
    const trait = window.Regles.lireFen(cle).trait;
    if (plus && plus.cle !== cle) fermerPlus();
    tablesFinales(cle);
    // déjà calculée jusqu'au bout pour cette position : on garde le résultat (il ne change plus)
    const pret = evalPrete(cle, 3);
    if (pret && pret.lignes.length) { arreterAnalyse(); jeu.analyse = { n, cle, trait, lignes: pret.lignes.slice(0, 3), fini: true, source: pret.source }; majAnalyseAffichage(); return; }
    if (jeu.analyse && jeu.analyse.cle === cle && jeu.analyse.n === n && jeu.analyse.fin) { majAnalyseAffichage(); return; }
    arreterAnalyse();
    const jet = jetonAnalyse;
    if (n === p.coups.length && p.finie()) {
      jeu.analyse = { n, cle, lignes: [], fin: p.resultat(), trait: p.trait() };
      majAnalyseAffichage();
      return;
    }
    jeu.analyse = { n, cle, trait, lignes: [] };
    // au tour du bot parfait AVEC pendule, c'est son propre calcul (au temps de la pendule) qui donne les conseils
    if (n === p.coups.length && botParfait() && jeu.temps) { majAnalyseAffichage(); return; }
    conseilsPour(p, n, 'analyse', (lignes) => {
      if (jet !== jetonAnalyse || !jeu || (jeu.analyse && jeu.analyse.fini)) return;
      jeu.analyse = { n, cle, trait, lignes: copieLignes(lignes) };
      majAnalyseAffichage();
    }).then((res) => {
      if (jet !== jetonAnalyse || !jeu || !res) return;
      jeu.analyse = Object.assign({}, res, { n });
      majAnalyseAffichage();
    });
  }
  // analyse de Lichess utilisable si elle est plus profonde que notre calcul et a assez de coups
  async function lignesProfondes(fen, multipv, nbLegaux) {
    const nu = await window.Savoir.nuage(fen, multipv);
    if (!nu || nu.profondeur < profConseils() || nu.lignes.length < Math.min(multipv, nbLegaux)) return null;
    return nu;
  }
  // le nom de l'ouverture jouée (la plus précise connue jusqu'à la position regardée)
  function nomOuverture(fens, n) {
    for (let i = Math.min(n, fens.length - 1); i >= 1; i--) { const o = window.Savoir.ouverture(fens[i]); if (o) return o; }
    return null;
  }
  function majOuverture(p, n) {
    const el = $('#ouverture-partie');
    if (!el) return;
    const o = nomOuverture(p.fens, n);
    el.textContent = o ? '📖 ' + o.nom + ' (' + o.eco + ')' : '';
    el.title = o ? o.nomEn : '';
  }
  // Si les deux camps jouent parfaitement : qui gagne, et en combien de coups (ou égalité).
  function majPronostic(s, prof, fini) {
    const el = $('#pronostic');
    if (!el) return;
    el.className = 'pronostic';
    if (fini) { el.textContent = ''; return; }
    if (!s) { el.textContent = '🔮 Calcul du pronostic…'; el.classList.add('attente'); return; }
    const camp = (blanc) => (blanc ? 'les blancs' : 'les noirs');
    let t;
    if (s.mate != null && s.mate !== 0) {
      const n = Math.abs(s.mate);
      t = '🔮 En jouant parfaitement : ' + camp(s.mate > 0) + ' gagnent, mat en ' + n + ' coup' + (n > 1 ? 's' : '') + '.';
      el.classList.add(s.mate > 0 ? 'blancs' : 'noirs');
    } else {
      const v = s.cp / 100, a = Math.abs(v);
      if (a < 0.6) t = '🔮 En jouant parfaitement : égalité (nulle).';
      else if (a < 2.5) t = '🔮 En jouant parfaitement : avantage ' + camp(v > 0).replace('les ', 'des ') + ' (' + texteScore(s) + '), pas encore de victoire forcée.';
      else t = '🔮 En jouant parfaitement : ' + camp(v > 0) + ' devraient gagner (' + texteScore(s) + '), mat pas encore visible.';
      el.classList.add(a < 0.6 ? 'egal' : v > 0 ? 'blancs' : 'noirs');
    }
    el.textContent = t;
    el.title = 'Calculé par le moteur à pleine force (profondeur ' + prof + ')';
  }

  // barre d'avantage : cachée au début de chaque partie, un clic l'affiche (ou la recache)
  let barreVue = false;
  // coups de la partie où on a regardé une aide à son tour (meilleurs coups, coach, menaces, barre)
  function noterAide() { if (jeu && !jeu.fin && jeu.adversaire !== 'ami' && jeu.partie.trait() === jeu.humain) (jeu.aides = jeu.aides || {})[jeu.partie.coups.length] = 1; }
  function majBarreVue() {
    const b = $('#barre-partie');
    if (sansAide()) barreVue = false;
    b.classList.toggle('masquee', !barreVue);
    $('#ecran-partie').classList.toggle('avantage-cache', !barreVue); // le pronostic aussi dévoile l'avantage
    b.title = barreVue ? 'Barre d’avantage (clique pour la cacher)' : 'Barre d’avantage cachée : clique pour l’afficher';
  }
  function majAnalyseAffichage() {
    if (!jeu) return;
    if (conseilsTenus || plus || menacesOn || barreVue) noterAide();
    majBarreVue();
    const a = jeu.analyse;
    const barre = $('#barre-partie');
    const n = indexVue();
    if (!a || a.n !== n) { afficherFleches([]); majPronostic(null, 0); return; }
    if (a.fin) {
      majPronostic(null, 0, true);
      const s = a.fin === '1-0' ? { mate: 1 } : a.fin === '0-1' ? { mate: -1 } : { cp: 0 };
      majBarre(barre, s, plateau.retourne);
      barre.querySelector('.barre-texte').textContent = a.fin === '1/2-1/2' ? '½' : a.fin;
      afficherFleches([]);
      $('#conseils-liste').innerHTML = '<div class="petit-gris">Partie terminée.</div>';
      return;
    }
    const versBlanc = (s) => (a.trait === 'w' ? s : inverser(s));
    const lignes = a.lignes.filter((l) => l && l.pv && l.pv.length);
    const montrer = conseilsTenus && a.fini;
    const rangs = rangsEgaux(lignes);
    // 4e, 5e, 6e coups : affichés (et sur la barre) dès qu'ils sont trouvés
    const flPlus = afficherPlus(a, lignes);
    let reperes = montrer ? lignes.map((l, i) => ({ score: versBlanc(l.score), etiquette: rangs[i], couleur: COULEURS_CONSEILS[i] })) : null;
    if (flPlus.reperes && flPlus.reperes.length) reperes = (reperes || []).concat(flPlus.reperes);
    // fin de partie connue exactement : la barre montre le vrai résultat
    const tb = tables[a.cle];
    let exact = null;
    if (tb && tb.category) {
      const gagne = tb.category === 'win' ? a.trait : tb.category === 'loss' ? (a.trait === 'w' ? 'b' : 'w') : null;
      const nb = tb.dtm != null ? Math.ceil(Math.abs(tb.dtm) / 2) : null;
      exact = !gagne ? { cp: 0 } : nb ? { mate: gagne === 'w' ? nb : -nb } : { cp: gagne === 'w' ? 2000 : -2000 };
    }
    if (exact) majBarre(barre, exact, plateau.retourne, false, reperes);
    else if (lignes[0]) majBarre(barre, versBlanc(lignes[0].score), plateau.retourne, false, reperes);
    majPronostic(lignes[0] && (a.fini || lignes[0].profondeur >= 12) ? versBlanc(lignes[0].score) : null, lignes[0] ? lignes[0].profondeur : 0);
    if (tables[a.cle] && tables[a.cle].category) pronosticExact(tables[a.cle], a.trait);
    const liste = $('#conseils-liste');
    liste.innerHTML = '';
    if (!conseilsTenus) { if (flPlus.length) afficherFleches(flPlus.reverse()); else afficherFleches([]); return; }
    if (!a.fini) {
      // pas encore sûr : on n'affiche rien qui pourrait changer
      if (flPlus.length) afficherFleches(flPlus.reverse()); else afficherFleches([]);
      const prof = lignes[0] ? lignes[0].profondeur : 0;
      const but = profConseils();
      const t = document.createElement('div'); t.className = 'petit-gris';
      t.textContent = 'Calcul des 3 meilleurs coups… profondeur ' + prof + ' / ' + but;
      liste.appendChild(t);
      return;
    }
    const fl = [];
    lignes.forEach((l, i) => {
      const d = window.Regles.decouper(l.pv[0]);
      if (d) fl.push({ de: d.de, vers: d.vers, couleur: COULEURS_CONSEILS[i], etiquette: String(rangs[i]) });
      const san = jeu.partie.suiteSan(n, l.pv, 1)[0] || l.pv[0];
      const suite = jeu.partie.suiteSan(n, l.pv, 5);
      const ligne = document.createElement('div');
      ligne.className = 'conseil';
      ligne.innerHTML = '<span class="conseil-num"></span><b></b><span class="conseil-score"></span><span class="conseil-suite"></span>';
      ligne.querySelector('.conseil-num').textContent = rangs[i];
      ligne.querySelector('.conseil-num').style.background = COULEURS_CONSEILS[i];
      ligne.querySelector('b').textContent = san;
      ligne.querySelector('.conseil-score').textContent = texteScore(versBlanc(l.score));
      ligne.querySelector('.conseil-suite').textContent = suite.slice(1).join(' ');
      liste.appendChild(ligne);
    });
    if (!lignes.length) liste.innerHTML = '<div class="petit-gris">Aucun coup.</div>';
    else {
      const pr = document.createElement('div'); pr.className = 'petit-gris';
      pr.textContent = (a.source === 'lichess' ? 'Analyse de Lichess (profondeur ' : 'Calcul terminé (profondeur ') + lignes[0].profondeur + ') · score vu des blancs';
      liste.appendChild(pr);
    }
    afficherFleches(fl.concat(flPlus).reverse());
  }

  // ---------- menaces adverses (bouton) : que ferait l'adversaire s'il pouvait rejouer tout de suite ? ----------
  const C_MENACE = 'rgba(235,60,60,0.92)';
  let menacesOn = false, jetonMenace = 0;
  const cacheMenace = {};
  function afficherFleches(fl) {
    const m = menacesOn && jeu && cacheMenace[jeu.partie.fens[indexVue()]];
    const tout = m ? fl.concat(m.fleche ? [m.fleche] : [], m.cercles || []) : fl;
    if (tout.length) plateau.flechesAfficher(tout); else plateau.effacerFleches();
  }
  const sansBalises = (t) => String(t).replace(/<[^>]+>/g, '');
  async function majMenaces(dire) {
    $('#btn-menaces').classList.toggle('actif', menacesOn);
    if (!menacesOn || !jeu) { majAnalyseAffichage(); return; }
    const mon = ++jetonMenace;
    const p = jeu.partie, n = indexVue(), fen = p.fens[n];
    let m = cacheMenace[fen];
    if (!m) {
      const ch = fen.split(/\s+/), S = ch[1], O = S === 'w' ? 'b' : 'w';
      const camp = O === 'w' ? 'les blancs' : 'les noirs';
      let echec = false;
      try { const q = new window.Regles.Partie(jeu.variante, fen, []); echec = q.echec(); q.detruire(); } catch (e) { echec = true; }
      if (echec) m = { texte: '⚠ Échec : il faut d’abord sauver le roi.' };
      else {
        if (dire) bulle('Recherche de la menace…');
        ch[1] = O; ch[3] = '-';
        const fenM = ch.join(' ');
        // les deux calculs viennent de l'analyse unique (mêmes chiffres que les meilleurs coups et le coach)
        let rm = null, rc = null;
        try {
          rm = await analyser(jeu.variante, fenM, [], 3, { role: 'coach' });
          if (mon !== jetonMenace) return;
          const r2 = await analyser(jeu.variante, p.fen0, p.coups.slice(0, n), 3, { role: 'coach' });
          rc = r2 && r2.lignes[0];
        } catch (e) { rm = null; }
        if (mon !== jetonMenace || !jeu) return;
        const l = rm && rm.lignes[0];
        if (!l || !l.pv || !l.pv.length || !rc) m = { texte: 'Pas de menace trouvée.' };
        else {
          const u = l.pv[0], d = window.Regles.decouper(u);
          let san = u;
          try { const q = new window.Regles.Partie(jeu.variante, fenM, []); san = q.suiteSan(0, [u], 1)[0] || u; q.detruire(); } catch (e) { /* rien */ }
          const sm = l.score, sc = rc.score;
          const val = (x) => (x.mate != null ? (x.mate > 0 ? 10000 : -10000) : x.cp);
          const gain = val(sm) + val(sc);
          let idee = null;
          try {
            const OFF = ['en-prise', 'valeur', 'fourchette', 'mat', 'couloir', 'decouverte', 'echec-double', 'promotion', 'enfilade', 'clouage', 'surcharge', 'pion-passe', 'attaque-roi', 'defenseur'];
            idee = window.Coach._idees(window.Coach._lire(fenM), u).idees.find((x) => OFF.includes(x.notion));
          } catch (e) { idee = null; }
          if (sm.mate != null && sm.mate > 0) m = { texte: '⚠ Menace : ' + camp + ' feraient mat en ' + sm.mate + ' avec ' + san + ' !', fort: true };
          else if (gain >= 100) m = { texte: '⚠ Menace : ' + camp + ' joueraient ' + san + (idee ? ' — ' + sansBalises(idee.texte).replace(/\s*[.!]+$/, '') : '') + ' (≈ ' + (gain / 100).toFixed(1).replace('.', ',') + ' pion' + (gain >= 200 ? 's' : '') + ' pour eux).', fort: true };
          else m = { texte: '✅ Pas de menace sérieuse : même en rejouant, ' + camp + ' ne gagneraient rien de net (leur meilleure idée : ' + san + ').' };
          if (d) m.fleche = { de: d.de, vers: d.vers, couleur: m.fort ? C_MENACE : 'rgba(160,160,160,0.75)', etiquette: '!' };
        }
      }
      // tes pièces mal protégées : cercle rouge = en prise, jaune = sans défenseur
      try {
        const toi = jeu.humain || fen.split(/\s+/)[1];
        const mal = window.Coach._mal(fen, toi);
        m.cercles = mal.map((x) => ({ de: x.c, vers: x.c, couleur: x.prise ? 'rgba(230,60,60,0.9)' : 'rgba(240,197,65,0.85)' }));
        const prises = mal.filter((x) => x.prise), seules = mal.filter((x) => !x.prise);
        if (prises.length) { m.texte += ' 🔴 En prise : ' + prises.map((x) => x.piece + ' ' + x.c).join(', ') + '.'; m.fort = true; }
        if (seules.length) m.texte += ' 🟡 Sans défenseur : ' + seules.map((x) => x.piece + ' ' + x.c).join(', ') + '.';
      } catch (e) { /* variante non classique */ }
      cacheMenace[fen] = m;
    }
    if (mon !== jetonMenace) return;
    majAnalyseAffichage();
    if (dire || m.fort) bulle(m.texte);
  }
  function basculerMenaces() {
    if (sansAide()) { refusAide(); return; }
    menacesOn = !menacesOn;
    if (!menacesOn) { jetonMenace++; bulle('Menaces cachées.'); }
    majMenaces(true);
  }

  // ---------- coach : pourquoi le meilleur coup est le meilleur ----------
  function ouvrirCoach() {
    if (!jeu) return;
    if (sansAide()) { refusAide(); return; }
    noterAide();
    const p = jeu.partie;
    const n = indexVue();
    if (n === p.coups.length && p.finie()) { bulle('La partie est finie : plus de coup à expliquer.'); return; }
    const cle = p.fens[n];
    const v = jeu.variante;
    // résultat exact des tables de finales (le même que le pronostic)
    let exact = null;
    const tb = tables[cle];
    if (tb && tb.category) {
      const nb = tb.dtm != null ? Math.ceil(Math.abs(tb.dtm) / 2) : null;
      const trait = window.Regles.lireFen(cle).trait, autre = trait === 'w' ? 'b' : 'w';
      const nom = (x) => (x === 'w' ? 'les blancs' : 'les noirs');
      exact = { texte: tb.category === 'win' ? 'certain : ' + nom(trait) + ' gagnent' + (nb ? ', mat en ' + nb : '') : tb.category === 'loss' ? 'certain : ' + nom(autre) + ' gagnent' + (nb ? ', mat en ' + nb : '') : 'certain : nulle' };
    }
    window.Coach.ouvrir({
      variante: v, fen0: p.fen0, coups: p.coups.slice(0, n), exact, source: 'conseils',
      // EXACTEMENT les 3 meilleurs coups des conseils (même calcul : même profondeur, un cœur, mémoire vidée)
      lignes: async () => {
        const res = await conseilsPour(p, n, 'coach');
        return res ? res.lignes : [];
      },
      conteneur: $('#ecran-partie .panneau'), plateau,
      restaurer: () => {
        if (!jeu) return;
        afficherPartie(false);
        if (!jeu.fin) {
          if (jeu.vue != null) plateau.bloquer();
          else if (estAuBot()) plateau.autoriser(window.Regles.premoves(jeu.variante, jeu.partie.fen), jeu.partie.trait() === 'w' ? 'b' : 'w');
          else plateau.autoriser(jeu.partie.legaux(), jeu.partie.trait());
        }
        majAnalyseAffichage();
      }
    });
  }

  // ---------- 4e, 5e et 6e meilleurs coups (bouton) ----------
  // panneau resserré quand les meilleurs coups sont affichés, pour que tout tienne sans défiler
  function majSerre() { const pn = $('#ecran-partie .panneau'); if (pn) pn.classList.toggle('serre', conseilsTenus || !!plus); }
  function fermerPlus() {
    jetonPlus++;
    plus = null;
    majSerre();
    for (const m of window.Moteurs.tous()) if (m.role === 'aide' && m.pret) m.arreter();
    $('#plus-coups').style.display = 'none';
    $('#btn-plus-coups').classList.remove('actif');
    $('#btn-plus-texte').textContent = '4e, 5e, 6e coups';
  }
  function chercherPlus() {
    if (!jeu) return;
    if (sansAide()) { refusAide(); return; }
    const p = jeu.partie;
    const n = indexVue();
    const cle = p.fens[n];
    if (plus && plus.cle === cle) { fermerPlus(); majAnalyseAffichage(); redimensionner(); return; }
    fermerPlus();
    if (n === p.coups.length && p.finie()) return;
    const jet = jetonPlus;
    const trait = window.Regles.lireFen(cle).trait;
    const pret6 = evalPrete(cle, 6);
    plus = pret6 ? { cle, trait, lignes: pret6.lignes, fini: true } : { cle, trait, lignes: [], fini: false };
    majSerre();
    $('#btn-plus-coups').classList.add('actif');
    $('#btn-plus-texte').textContent = 'Cacher 4e, 5e, 6e';
    $('#plus-coups').style.display = '';
    if (!plus.fini) {
      // même réglage que les 3 meilleurs coups, 6 coups à la fois ; ce calcul devient LA référence de la position
      // (ses 3 premiers coups deviennent les 3 meilleurs coups : tout reste d'accord)
      analyser(jeu.variante, p.fen0, p.coups.slice(0, n), 6, {
        role: 'plus',
        surInfo: (l) => {
          if (jet !== jetonPlus || !plus || plus.fini) return;
          plus.lignes = copieLignes(l);
          majAnalyseAffichage();
        }
      }).then((r) => {
        if (jet !== jetonPlus || !plus || !r) return;
        plus.lignes = r.lignes;
        plus.fini = true;
        if (jeu && jeu.analyse && jeu.analyse.cle === cle) jeu.analyse = Object.assign({}, jeu.analyse, { lignes: r.lignes.slice(0, 3), fini: true });
        majAnalyseAffichage();
      }).catch(() => {});
    }
    majAnalyseAffichage();
    redimensionner();
  }
  // remplit la liste des 4e-6e coups ; renvoie leurs flèches
  function afficherPlus(a, lignes3) {
    const box = $('#plus-liste');
    if (!plus || plus.cle !== a.cle) { if (box) box.innerHTML = ''; return []; }
    box.innerHTML = '';
    const l6 = plus.lignes.filter((l) => l && l.pv && l.pv.length);
    if (!plus.fini) {
      const t = document.createElement('div'); t.className = 'petit-gris';
      t.textContent = 'Recherche des 4e, 5e et 6e meilleurs coups… profondeur ' + (l6[0] ? l6[0].profondeur : 0) + ' / ' + profConseils();
      box.appendChild(t);
      return [];
    }
    // les 3 coups qui suivent les 3 meilleurs, dans le MÊME calcul (les 3 meilleurs en sont les 3 premiers)
    const trois = l6.slice(0, 3);
    const deja = new Set(trois.map((l) => l.pv[0]));
    const suivants = l6.filter((l) => !deja.has(l.pv[0])).slice(0, 3);
    // rangs 4, 5, 6 ; des coups exactement aussi bons gardent le même rang (aussi avec le 3e)
    const choix = [];
    suivants.forEach((l, i) => {
      const v = valeurScore(l.score);
      let r = 4 + i;
      if (i > 0 && v === valeurScore(suivants[i - 1].score)) r = choix[i - 1].r;
      else if (i === 0 && trois.length === 3 && v === valeurScore(trois[2].score)) r = rangsEgaux(trois)[2];
      choix.push({ l, r });
    });
    const versBlanc = (s) => (plus.trait === 'w' ? s : inverser(s));
    const fl = [];
    fl.reperes = [];
    choix.forEach(({ l, r }, i) => {
      const d = window.Regles.decouper(l.pv[0]);
      if (d) fl.push({ de: d.de, vers: d.vers, couleur: COULEURS_PLUS[i], etiquette: String(r) });
      fl.reperes.push({ score: versBlanc(l.score), etiquette: r, couleur: COULEURS_PLUS[i] });
      const san = jeu.partie.suiteSan(a.n, l.pv, 1)[0] || l.pv[0];
      const suite = jeu.partie.suiteSan(a.n, l.pv, 5);
      const ligne = document.createElement('div');
      ligne.className = 'conseil';
      ligne.innerHTML = '<span class="conseil-num"></span><b></b><span class="conseil-score"></span><span class="conseil-suite"></span>';
      ligne.querySelector('.conseil-num').textContent = r;
      ligne.querySelector('.conseil-num').style.background = COULEURS_PLUS[i];
      ligne.querySelector('b').textContent = san;
      ligne.querySelector('.conseil-score').textContent = texteScore(versBlanc(l.score));
      ligne.querySelector('.conseil-suite').textContent = suite.slice(1).join(' ');
      box.appendChild(ligne);
    });
    if (!choix.length) {
      const t = document.createElement('div'); t.className = 'petit-gris';
      t.textContent = l6.length <= 3 ? 'Il n’y a que ' + l6.length + ' coup' + (l6.length > 1 ? 's' : '') + ' possible' + (l6.length > 1 ? 's' : '') + ' ici.' : 'Aucun autre coup.';
      box.appendChild(t);
    }
    return fl;
  }

  // Tenir la touche choisie (ou le bouton) pour voir les 3 meilleurs coups.
  function tenirConseils(oui) {
    if (oui && sansAide()) { refusAide(); return; }
    if (conseilsTenus === oui) return;
    conseilsTenus = oui;
    $('#btn-conseils').classList.toggle('actif', oui);
    $('#conseils').style.display = oui ? '' : 'none';
    majSerre();
    majAnalyseAffichage();
    redimensionner();
  }
  function majBoutonConseils() {
    $('#btn-conseils-texte').textContent = window.matchMedia('(pointer: coarse)').matches ? 'Garde le doigt ici : 3 meilleurs coups' : 'Tiens ' + options.touche.nom + ' : 3 meilleurs coups';
  }
  function changerTouche() {
    const m = modale('<h2>Touche des 3 meilleurs coups</h2><p>Appuie maintenant sur la touche que tu veux utiliser.</p>', [{ texte: 'Annuler' }]);
    const interdites = ['Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'KeyF', 'Tab', 'Enter'];
    const fin = () => document.removeEventListener('keydown', ecoute, true);
    const ecoute = (e) => {
      e.preventDefault(); e.stopPropagation();
      if (e.code === 'Escape') { fin(); fermerModale(); return; }
      if (interdites.includes(e.code)) { m.querySelector('p').textContent = 'Cette touche sert déjà à autre chose : choisis-en une autre.'; return; }
      const nom = e.code === 'Space' ? 'Espace' : (e.key.length === 1 ? e.key.toUpperCase() : e.key);
      options.touche = { code: e.code, nom };
      sauverOptions();
      majBoutonConseils();
      fin(); fermerModale();
      bulle('Tiens ' + nom + ' enfoncé pour voir les 3 meilleurs coups.');
    };
    document.addEventListener('keydown', ecoute, true);
    m.querySelectorAll('.bouton').forEach((x) => x.addEventListener('click', fin));
  }

  function arreterTout() {
    jeton++;
    arreterAnalyse();
    for (const m of window.Moteurs.tous()) if (m.pret) m.arreter();
  }

  function surCoupHumain(uci) {
    if (jeu && !jeu.fin && jeu.vue == null && estAuBot()) {
      jeu.premove = uci;
      plateau.marquerPremove(uci);
      return;
    }
    if (!jeu || jeu.fin || estAuBot() || jeu.vue != null) return;
    jouerCoup(uci, false);
  }

  function jouerCoup(uci, animer) {
    const p = jeu.partie;
    const camp = p.trait();
    const prise = p._a().isCapture(uci);
    if (!p.jouer(uci)) return;
    if (jeu.temps) jeu.temps[camp] += jeu.pendule.inc;
    if (p.echec()) window.Son.echec();
    else if (uci.includes('@')) window.Son.pose();
    else if (prise) window.Son.prise();
    else if (/^O-O/.test(p.sansEn[p.sansEn.length - 1] || '')) window.Son.roque();
    else window.Son.coup();
    if (/^[a-l]\d+[a-l]\d+[a-z]/.test(uci)) window.Son.promotion();
    jeu.vue = null;
    jeu.analyse = null;
    const avant = plateau.position;
    if (prise && window.Spectacle.actif()) plateau.sansEclat = true;
    afficherPartie(animer, { effets: true });
    sauverEnCours();
    const joueur = jeu, fini = p.echec() && !p.legaux().length;
    const scene = { uci, prise, echec: p.echec(), mat: fini, roque: /^O-O/.test(p.sansEn[p.sansEn.length - 1] || ''), promo: uci.length > 4, camp, moi: jeu.adversaire === 'ami' || camp === jeu.humain, elan: true, avant, ami: jeu.adversaire === 'ami', cle: jeu.id, n: p.coups.length };
    tour();
    // après « tour » : à deux, le plateau a déjà été retourné, les effets tombent donc sur les bonnes cases
    if (jeu === joueur) window.Spectacle.coup(plateau, scene);
  }

  // ---------- navigation dans les coups ----------
  function allerVue(n) {
    if (!jeu) return;
    const N = jeu.partie.coups.length;
    n = Math.max(0, Math.min(N, n));
    jeu.vue = n >= N ? null : n;
    jeu.analyse = null;
    if (jeu.vue != null) plateau.bloquer();
    afficherPartie(true);
    if (jeu.vue == null && !jeu.fin && !estAuBot()) plateau.autoriser(jeu.partie.legaux(), jeu.partie.trait());
    relancerAnalyse();
  }
  function reprendreIci() {
    if (sansAide()) { refusAide(); return; }
    if (!jeu || jeu.vue == null) return;
    const n = jeu.vue;
    arreterTout();
    const p = jeu.partie;
    while (p.coups.length > n) p.annuler();
    if (jeu.adversaire !== 'ami') jeu.aide = true;
    jeu.vue = null;
    jeu.analyse = null;
    if (jeu.fin) { jeu.fin = null; demarrerHorloge(); }
    afficherPartie(false);
    sauverEnCours();
    tour();
  }

  function annulerCoup() {
    if (sansAide()) { refusAide(); return; }
    if (!jeu || jeu.fin) return;
    const p = jeu.partie;
    const auBot = estAuBot();
    if (!p.coups.length && !auBot) return;
    arreterTout();
    if (jeu.adversaire === 'ami') p.annuler();
    else {
      if (jeu.reglages && jeu.reglages.affront) {
        // affrontement : on revient à ton dernier coup (le bot rejoue toujours lui-même)
        if (!auBot) p.annuler();
        if (p.trait() !== jeu.humain && p.coups.length) p.annuler();
        jeu.choixPremier = false;
      } else {
        // un coup à la fois : le coup du bot annulé (ou son tour pendant qu'il réfléchit), c'est toi qui le joues à sa place
        if (!auBot) p.annuler();
        jeu.choixPremier = p.trait() !== jeu.humain;
      }
      jeu.premove = null; plateau.marquerPremove(null);
      jeu.aide = true;
    }
    jeu.vue = null;
    jeu.analyse = null;
    afficherPartie(false);
    sauverEnCours();
    tour();
  }

  // Recommencer : la partie repart du début, mêmes réglages.
  function relancer() {
    if (jeu.reglages && jeu.reglages.affront) {
      // une partie classée abandonnée en cours compte comme perdue
      if (!jeu.fin && jeu.partie.coups.length >= 2) compterAffront(jeu.humain === 'w' ? '0-1' : '1-0');
      lancerAffront({ couleur: jeu.reglages.couleur, pendule: jeu.reglages.pendule });
      return;
    }
    commencer(Object.assign({}, jeu.reglages, { couleur: jeu.adversaire === 'ami' ? 'w' : jeu.humain }));
  }
  function recommencer() {
    if (!jeu) return;
    const aff = jeu.reglages && jeu.reglages.affront;
    modale(aff ? '<h2>Nouvelle partie contre Rival ?</h2><p>Il garde son niveau actuel.' + (!jeu.fin && jeu.partie.coups.length >= 2 ? ' La partie en cours compte comme perdue.' : '') + '</p>'
      : '<h2>Recommencer ?</h2><p>La partie repart du début.</p>', [
      { texte: '↻ Recommencer', classe: 'principal', action: relancer },
      { texte: 'Annuler' }
    ]);
  }

  function abandonner() {
    if (!jeu || jeu.fin) return;
    modale('<h2>Abandonner ?</h2><p>La partie sera comptée comme perdue.</p>', [
      { texte: 'Oui, abandonner', classe: 'danger', action: () => {
        const perdant = jeu.adversaire === 'ami' ? jeu.partie.trait() : jeu.humain;
        terminer(perdant === 'w' ? '0-1' : '1-0', (perdant === 'w' ? 'Les blancs' : 'Les noirs') + ' abandonnent');
      } },
      { texte: 'Non, continuer' }
    ]);
  }

  // ---------- pendule ----------
  function demarrerHorloge() {
    clearInterval(horlogeMinuteur);
    if (!jeu.temps) return;
    let avant = performance.now();
    horlogeMinuteur = setInterval(() => {
      const maint = performance.now();
      const dt = maint - avant; avant = maint;
      if (!jeu || jeu.fin || !jeu.temps) return;
      const p = jeu.partie;
      if (!p.coups.length) return;
      const camp = p.trait();
      jeu.temps[camp] -= dt;
      if (jeu.temps[camp] <= 0) {
        jeu.temps[camp] = 0;
        majPendules();
        terminer(camp === 'w' ? '0-1' : '1-0', 'Temps écoulé');
        return;
      }
      majPendules();
    }, 100);
  }
  function texteTemps(ms) {
    const s = Math.max(0, ms) / 1000;
    if (s < 20) return Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0');
    const t = Math.ceil(s);
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  }
  // Pièces mangées par « camp » : celles de l'adversaire qui ont disparu depuis le départ.
  function afficherPrises(box, camp, fen0, pos) {
    if (!box) return;
    const compte = (P) => { const c = {}; for (const l of P.cases) for (const x of l) if (x) c[x.l] = (c[x.l] || 0) + 1; return c; };
    const avant = compte(window.Regles.lireFen(fen0)), maint = compte(pos);
    const ordre = 'qrbnp';
    const lettres = Object.keys(avant).filter((l) => (camp === 'w' ? l === l.toLowerCase() : l === l.toUpperCase()) && l.toLowerCase() !== 'k')
      .sort((a, b) => ordre.indexOf(a.toLowerCase()) - ordre.indexOf(b.toLowerCase()));
    const cle = lettres.map((l) => l + Math.max(0, avant[l] - (maint[l] || 0))).join(',');
    if (box.dataset.cle === cle) return;
    box.dataset.cle = cle;
    box.innerHTML = '';
    for (const l of lettres) {
      for (let i = 0; i < Math.max(0, avant[l] - (maint[l] || 0)); i++) {
        const ic = window.Pieces.creerPiece(l, jeu.variante);
        ic.classList.add('icone');
        box.appendChild(ic);
      }
    }
  }
  function majPendules() {
    if (!jeu || !jeu.temps) return;
    const bas = plateau.retourne ? 'b' : 'w';
    const haut = bas === 'w' ? 'b' : 'w';
    for (const [id, camp] of [['#joueur-haut', haut], ['#joueur-bas', bas]]) {
      const el = $(id + ' .pendule');
      // on ne touche à l'affichage que s'il change (moins de travail pour le navigateur)
      const t = texteTemps(jeu.temps[camp]);
      if (el.textContent !== t) el.textContent = t;
      const peu = jeu.temps[camp] < 20000;
      if (el.classList.contains('peu') !== peu) el.classList.toggle('peu', peu);
    }
  }

  // ---------- fin de partie ----------
  function terminer(resultat, raison) {
    if (!jeu || jeu.fin) return;
    jeu.fin = { resultat, raison };
    clearInterval(horlogeMinuteur);
    jeton++;
    for (const m of window.Moteurs.tous()) if (m.role === 'jeu' && m.pret) m.arreter();
    plateau.bloquer();
    const rec = enregistrerPartie();
    const aff = compterAffront(resultat);
    jeu.vue = null;
    afficherPartie(false);
    relancerAnalyse();
    localStorage.removeItem(CLE_ENCOURS);
    let titre;
    if (resultat === '1/2-1/2') titre = 'Partie nulle';
    else {
      const gagnant = resultat === '1-0' ? 'w' : 'b';
      if (jeu.adversaire === 'ami') titre = (gagnant === 'w' ? 'Les blancs' : 'Les noirs') + ' gagnent';
      else titre = gagnant === jeu.humain ? 'Tu as gagné !' : botDe(jeu.adversaire).nom + ' a gagné';
    }
    etat(titre + ' — ' + raison);
    const gagneHumain = resultat !== '1/2-1/2' && (jeu.adversaire === 'ami' || (resultat === '1-0') === (jeu.humain === 'w'));
    const aides = Object.keys(jeu.aides || {}).length, af = lireAffront(), cote = Math.max(af.elo, af.max - 200), eux = jeu.adversaire === 'ami' ? null : jeu.adversaire === 'affront' ? { elo: (jeu.reglages && jeu.reglages.eloBot) || af.elo } : botDe(jeu.adversaire);
    window.Collection.partie({ id: jeu.id, res: resultat === '1/2-1/2' ? 'nulle' : gagneHumain ? 'gagne' : 'perdu', coups: jeu.partie.coups, retour: jeu.aide, aides, reprise: jeu.reprise, ami: !eux, cote, elo: !eux ? 0 : jeu.adversaire === 'affront' ? Math.max(eux.elo, cote - 150) : window.Bots.force(eux, cote) });
    if (gagneHumain && /^sp-/.test(jeu.adversaire) && !jeu.aide && !aides && !jeu.reprise) window.Collection.battu(jeu.adversaire.slice(3));
    const spectacle = window.Spectacle.actif(), parMat = jeu.partie.echec() && !jeu.partie.legaux().length;
    if (resultat === '1/2-1/2') window.Son.nulle();
    else if (gagneHumain) {
      window.Son.victoire();
      if (!spectacle) plateau.feuDeJoie(); else if (!parMat) window.Spectacle.victoire(plateau, 'Victoire !');
    }
    else window.Son.defaite();
    let ligneAff = '';
    if (aff) {
      const ecart = aff.apres - aff.avant, r0 = rangAffront(aff.avant), r1 = rangAffront(aff.apres);
      ligneAff = '<p class="aff-fin">' + r1.sym + ' Rival : ' + aff.avant + ' → ' + aff.apres + ' (' + (ecart >= 0 ? '+' : '') + ecart + ')' +
        (r1.nom !== r0.nom ? (aff.apres > aff.avant ? ' · nouveau rang : ' : ' · rang : ') + r1.nom : '') + '</p>' +
        (aff.ouv ? '<p>' + aff.ouv.sym + ' ' + (aff.ouv.change ? 'Tu as battu sa <b>' + aff.ouv.nom + '</b> 3 fois : le bot change d’ouverture, place à la <b>' + aff.ouv.nouvelle.sym + ' ' + aff.ouv.nouvelle.nom + '</b>.'
          : 'Son ouverture : <b>' + aff.ouv.nom + '</b>, battue ' + aff.ouv.v + ' / ' + VICTOIRES_OUV + ' fois.') + '</p>' : '');
    }
    const celle = jeu;
    const montrer = () => { if (jeu === celle && App.ecranActuel === 'partie') modale('<h2>' + titre + '</h2><p>' + raison + '</p>' + ligneAff, [
      { texte: '📊 Bilan de la partie', classe: 'principal', action: () => window.Bilan.ouvrir(rec) },
      { texte: '💾 Enregistrer', action: () => window.Repertoire.enregistrer(rec) },
      aff ? { texte: '🎚 Rejouer contre Rival', action: () => lancerAffront({ couleur: jeu.reglages.couleur, pendule: jeu.reglages.pendule }) } : { texte: '↻ Recommencer', action: relancer },
      { texte: 'Voir le plateau' },
      { texte: '☰ Menu', action: () => ecran('accueil') }
    ]); };
    // mode Spectacle : on laisse voir la grande scène de fin
    if (spectacle && (parMat || gagneHumain)) setTimeout(montrer, gagneHumain ? 3300 : 2500); else montrer();
  }

  function enregistrerPartie() {
    const p = jeu.partie;
    const rec = {
      id: jeu.id, date: jeu.date, variante: jeu.variante, varianteNom: jeu.variante.nom,
      fen0: p.fen0, coups: p.coups.slice(),
      blancs: nomJoueur('w') + (detailJoueur('w') ? ' (' + detailJoueur('w') + ')' : ''),
      noirs: nomJoueur('b') + (detailJoueur('b') ? ' (' + detailJoueur('b') + ')' : ''),
      adversaire: jeu.adversaire, humain: jeu.humain, reglages: jeu.reglages, cfg: jeu.cfg,
      resultat: jeu.fin.resultat, raison: jeu.fin.raison, aide: jeu.aide,
      pendule: jeu.pendule, reflexion: jeu.reflexion, analyse: analyseDeLaPartie()
    };
    sauverPartie(rec);
    return rec;
  }

  // Les évaluations calculées pendant la partie (conseils) servent au bilan : mêmes chiffres, pas de contradiction.
  function analyseDeLaPartie() {
    const p = jeu.partie, N = p.coups.length;
    const positions = new Array(N + 1).fill(null);
    let n = 0;
    for (let k = 0; k < N; k++) {
      const c = evalPrete(p.fens[k], 3);
      if (!c || !c.lignes.length) continue;
      const vb = (sc) => (c.trait === 'w' ? sc : inverser(sc));
      const lj = c.lignes.find((l) => l.pv[0] === p.coups[k]) || c.coups[p.coups[k]];
      positions[k] = { s: vb(c.lignes[0].score), m: c.lignes[0].pv[0], pv: c.lignes[0].pv.slice(0, 12), s2: c.lignes[1] ? vb(c.lignes[1].score) : null, p: c.lignes[0].profondeur, sj: lj ? vb(lj.score) : null, pvj: lj ? lj.pv.slice(0, 10) : null };
      n++;
    }
    return n ? { niveau: 'normal', v: 2, positions, marques: [], precision: null } : null;
  }

  // fiche d'une partie pas encore finie (pour la ranger dans « Mes parties »)
  function ficheEnCours() {
    const p = jeu.partie;
    return {
      id: jeu.id, date: jeu.date, variante: jeu.variante, varianteNom: jeu.variante.nom,
      fen0: p.fen0, coups: p.coups.slice(),
      blancs: nomJoueur('w') + (detailJoueur('w') ? ' (' + detailJoueur('w') + ')' : ''),
      noirs: nomJoueur('b') + (detailJoueur('b') ? ' (' + detailJoueur('b') + ')' : ''),
      adversaire: jeu.adversaire, humain: jeu.humain, reglages: jeu.reglages, cfg: jeu.cfg,
      resultat: '*', raison: 'partie en cours', aide: jeu.aide, pendule: jeu.pendule, reflexion: jeu.reflexion, analyse: null
    };
  }
  // « Dernières parties » : seulement les 4 dernières (les autres se gardent en les rangeant dans un dossier)
  const MAX_DERNIERES = 4;
  function parties() { return lire(CLE_PARTIES, []).filter((r) => window.Config.estClassique(r.variante)).slice(0, MAX_DERNIERES); }
  function sauverPartie(rec) {
    // partie rangée dans « Mes parties » : c'est là qu'on garde son analyse
    if (rec.rep) { window.Repertoire.maj(rec); return; }
    let l = parties().filter((x) => x.id !== rec.id);
    l.unshift(rec);
    if (l.length > MAX_DERNIERES) l = l.slice(0, MAX_DERNIERES);
    ecrire(CLE_PARTIES, l);
  }

  // ---------- PGN ----------
  function pgn(rec) {
    const v = rec.variante;
    const d = new Date(rec.date);
    const date = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    const lignes = [
      '[Event "JulGame — Perfect Chess (' + rec.varianteNom.replace(/"/g, '') + ')"]', '[Site "JulGame"]', '[Date "' + date + '"]',
      '[White "' + rec.blancs + '"]', '[Black "' + rec.noirs + '"]', '[Result "' + rec.resultat + '"]'
    ];
    const std = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    if (rec.fen0 !== std) { lignes.push('[SetUp "1"]'); lignes.push('[FEN "' + rec.fen0 + '"]'); }
    let sans = [];
    try { const p = new window.Regles.Partie(v, rec.fen0, rec.coups); sans = p.sansEn.slice(); p.detruire(); } catch (e) { sans = rec.coups.slice(); }
    let num = +(rec.fen0.split(/\s+/).pop()) || 1;
    const noir = rec.fen0.split(/\s+/)[1] === 'b';
    let txt = '';
    let i = 0;
    if (noir && sans.length) { txt += num + '... ' + sans[0] + ' '; i = 1; num++; }
    for (; i < sans.length; i += 2) { txt += num + '. ' + sans[i] + ' ' + (sans[i + 1] ? sans[i + 1] + ' ' : ''); num++; }
    return lignes.join('\n') + '\n\n' + txt + rec.resultat + '\n';
  }

  function copier(texte, message) {
    const fin = () => bulle(message || 'Copié.');
    const repli = () => {
      const t = document.createElement('textarea'); t.value = texte; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); fin(); } catch (e) { bulle('Copie impossible.'); }
      t.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(fin, repli);
    else repli();
  }

  // ---------- règles de la partie ----------
  function montrerRegles(v) {
    v = v || (jeu && jeu.variante);
    if (!v) return;
    const d = document.createElement('div');
    const h = document.createElement('h2'); h.textContent = v.nom; d.appendChild(h);
    const p = document.createElement('p'); p.textContent = v.regles || 'Règles classiques des échecs.'; d.appendChild(p);
    const leg = document.createElement('div'); leg.className = 'legende';
    for (const l of Object.keys(v.pieces || {})) {
      const info = v.pieces[l];
      const ligne = document.createElement('div'); ligne.className = 'legende-ligne';
      const ic = window.Pieces.creerPiece(l.toUpperCase(), v); ic.classList.add('icone');
      const t = document.createElement('div');
      t.innerHTML = '<b></b><span></span>';
      t.querySelector('b').textContent = info.nom;
      t.querySelector('span').textContent = ' — ' + (info.desc || '');
      ligne.append(ic, t);
      leg.appendChild(ligne);
    }
    d.appendChild(leg);
    modale(d, [{ texte: 'Compris' }]);
  }

  // ---------- taille du plateau ----------
  function redimensionner() {
    const nom = App.ecranActuel;
    let pl = null, zone = null, barre = null;
    if (nom === 'partie') { pl = plateau; zone = $('#zone-partie'); barre = $('#barre-partie'); }
    else if (nom === 'bilan') { pl = window.Bilan.plateau; zone = $('#zone-bilan'); barre = $('#barre-bilan'); }
    else if (nom === 'problemes') { pl = window.Problemes.plateau; zone = $('#zone-probleme'); barre = $('#barre-probleme'); }
    else if (nom === 'jouer') { redimensionnerApercu(); return; }
    if (!pl || !zone) return;
    const r = zone.getBoundingClientRect();
    const etroit = window.innerWidth <= 900 || (window.innerWidth <= 1100 && window.innerHeight > window.innerWidth);
    const marge = etroit ? 8 : 24;
    const largeur = r.width - (barre ? barre.getBoundingClientRect().width + (etroit ? 6 : 14) : 0) - marge;
    const poches = pl.position && pl.position.poches;
    const hauteur = r.height - marge;
    const t = Math.floor(Math.min(largeur / pl.cols, hauteur / (pl.lignes + (poches ? 2.3 : 0))));
    pl.taille(Math.max(24, t));
    if (barre) barre.style.height = (Math.max(24, t) * pl.lignes) + 'px';
  }

  // ---------- démarrage ----------
  async function demarrer() {
    window.Savoir.charger();
    plateau = new window.Plateau($('#plateau-partie'), { surCoup: surCoupHumain, reperes: true,
      // un clic ailleurs sur le plateau annule le pré-move
      surClicVide: () => { if (jeu && jeu.premove) { jeu.premove = null; plateau.marquerPremove(null); } } });
    plateauApercu = new window.Plateau($('#plateau-apercu'), {});
    plateauApercu.bloquer();
    window.Son.regler(options.sons);
    try {
      await window.Regles.charger();
    } catch (e) {
      $('#chargement-texte').textContent = 'Impossible de charger les règles. Ouvre le jeu par une adresse http (pas en double-cliquant le fichier).';
      console.error(e);
      return;
    }
    $('#chargement').remove();
    window.Bilan.init();
    window.Problemes.init();
    window.Spectacle.init();
    document.querySelectorAll('.pli-bouton').forEach((b) => b.addEventListener('click', () => b.parentElement.classList.toggle('ouvert')));
    document.addEventListener('pointerdown', (e) => document.querySelectorAll('.pli-coups.ouvert').forEach((x) => { if (!x.contains(e.target)) x.classList.remove('ouvert'); }));
    $('#btn-problemes').addEventListener('click', () => window.Problemes.ouvrir());
    $('#btn-menaces').addEventListener('click', basculerMenaces);
    $('#barre-partie').addEventListener('click', () => { if (sansAide()) { refusAide(); return; } barreVue = !barreVue; if (barreVue) noterAide(); majBarreVue(); });
    window.EditeurBots.init();

    $$('[data-aller]').forEach((b) => b.addEventListener('click', () => ecran(b.dataset.aller)));
    $('#btn-commencer').addEventListener('click', () => commencer());
    $('#btn-reprendre').addEventListener('click', reprendre);
    // Quitter : ferme le programme (sur le site, le navigateur n'autorise pas toujours une page à fermer son onglet)
    $('#btn-quitter').addEventListener('click', () => { arreterTout(); window.close(); setTimeout(() => bulle('Ferme simplement l’onglet du navigateur pour quitter.'), 400); });
    $('#btn-retourner').addEventListener('click', () => { plateau.retourner(!plateau.retourne); afficherPartie(false); });
    $('#btn-annuler').addEventListener('click', annulerCoup);
    $('#btn-recommencer').addEventListener('click', recommencer);
    $('#btn-abandonner').addEventListener('click', abandonner);
    $('#btn-regles').addEventListener('click', () => montrerRegles());
    if ($('#btn-bilan-partie')) $('#btn-bilan-partie').addEventListener('click', () => {
      if (!jeu) return;
      if (!jeu.fin) { bulle('Le bilan s’ouvre à la fin de la partie.'); return; }
      const rec = parties().find((x) => x.id === jeu.id);
      if (rec) window.Bilan.ouvrir(rec);
    });
    $('#btn-conseils').addEventListener('pointerdown', (e) => { if (e.button === 0) { e.preventDefault(); tenirConseils(true); } });
    window.addEventListener('pointerup', () => { if (!toucheTenue) tenirConseils(false); });
    $('#btn-touche').addEventListener('click', changerTouche);
    $('#btn-effacer-reperes').addEventListener('click', () => plateau.effacerReperes());
    $('#btn-plus-coups').addEventListener('click', chercherPlus);
    $('#btn-coach').addEventListener('click', ouvrirCoach);
    $('#btn-enregistrer-partie').addEventListener('click', () => {
      if (!jeu) return;
      let rec = jeu.fin ? parties().find((x) => x.id === jeu.id) : null;
      if (!rec) rec = ficheEnCours();
      window.Repertoire.enregistrer(rec);
    });
    window.Repertoire.init();
    majBoutonConseils();
    window.addEventListener('blur', () => { toucheTenue = false; tenirConseils(false); });
    document.addEventListener('keyup', (e) => {
      if (e.code === options.touche.code) { toucheTenue = false; tenirConseils(false); if (App.ecranActuel === 'partie') e.preventDefault(); }
    });
    $$('#nav-partie [data-nav]').forEach((b) => b.addEventListener('click', () => {
      if (!jeu) return;
      const N = jeu.partie.coups.length, n = indexVue();
      const d = b.dataset.nav;
      allerVue(d === 'debut' ? 0 : d === 'fin' ? N : d === 'prec' ? n - 1 : n + 1);
    }));
    $('#btn-vue-present').addEventListener('click', () => allerVue(Infinity));
    $('#btn-vue-reprendre').addEventListener('click', reprendreIci);
    $('#btn-menu-partie').addEventListener('click', () => {
      if (jeu && !jeu.fin) sauverEnCours();
      arreterTout();
      clearInterval(horlogeMinuteur);
      ecran('accueil');
    });
    $('#modale').addEventListener('click', (e) => { if (e.target.id === 'modale' && $('#modale').dataset.fermable) fermerModale(); });
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.key === 'Escape' && !$('#modale').classList.contains('cachee')) { if ($('#modale').dataset.fermable) fermerModale(); return; }
      // Échap : efface tous les repères faits au clic droit
      if (e.key === 'Escape' && App.ecranActuel === 'partie' && plateau) { plateau.effacerReperes(); return; }
      if (App.ecranActuel === 'partie' && jeu && e.code === options.touche.code && $('#modale').classList.contains('cachee')) {
        e.preventDefault();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        toucheTenue = true; tenirConseils(true);
        return;
      }
      if (App.ecranActuel === 'partie' && jeu) {
        if (e.key === 'f' || e.key === 'F') $('#btn-retourner').click();
        const N = jeu.partie.coups.length, n = indexVue();
        if (e.key === 'ArrowLeft') { allerVue(n - 1); e.preventDefault(); }
        if (e.key === 'ArrowRight') { allerVue(n + 1); e.preventDefault(); }
        if (e.key === 'Home' || e.key === 'ArrowUp') { allerVue(0); e.preventDefault(); }
        if (e.key === 'End' || e.key === 'ArrowDown') { allerVue(N); e.preventDefault(); }
      }
      if (App.ecranActuel === 'bilan') window.Bilan.touche(e);
      if (App.ecranActuel === 'problemes' && $('#modale').classList.contains('cachee')) window.Problemes.touche(e);
    });
    window.addEventListener('resize', redimensionner);
    ecran('accueil');
  }

  // Les 3 meilleurs coups d'une position quelconque (bilan, parties revues) : même calcul que les conseils de la partie.
  // tempsMax : plus court quand on connaît déjà le bon coup (problèmes vérifiés à l'avance)
  async function troisMeilleurs(variante, fen0, coups, surInfo, tempsMax) {
    let p;
    try { p = new window.Regles.Partie(variante, fen0, coups); } catch (e) { return null; }
    const fen = p.fen, trait = p.trait(), nbLegaux = p.legaux().length;
    p.detruire();
    if (!nbLegaux) return { fen, trait, lignes: [] };
    const res = await analyser(variante, fen0, coups, 3, { role: 'coach', surInfo });
    return res && res.lignes.length ? { fen, trait, lignes: res.lignes.slice(0, 3) } : null;
  }

  const App = {
    ecranActuel: 'accueil',
    ecran, modale, fermerModale, bulle, copier, pgn, montrerRegles, redimensionner,
    chances, texteScore, inverser, majBarre, remplirListeCoups, dernierCoupCases, caseRoiEnEchec,
    plateauPartie: () => plateau, sauverPartie, parties, options, commencer, jouerContre,
    arreterAnalyse, troisMeilleurs, rangsEgaux, analyser, evalCoup, couleursConseils: COULEURS_CONSEILS, profConseils,
    // Rejouer depuis une position du bilan
    rejouerDepuis(rec, n) {
      const reglages = Object.assign({ adversaire: 'expert', pendule: '0', reflexion: options.reflexion }, rec.reglages || {});
      if (rec.adversaire === 'ami') reglages.adversaire = options.adversaire === 'ami' ? 'expert' : options.adversaire;
      let trait = 'w';
      try { const p = new window.Regles.Partie(rec.variante, rec.fen0, rec.coups.slice(0, n)); trait = p.trait(); p.detruire(); } catch (e) { return; }
      reglages.couleur = rec.adversaire === 'ami' ? trait : rec.humain;
      reglages.pendule = '0';
      lancerPartie(rec.variante, reglages, { fen0: rec.fen0, coups: rec.coups.slice(0, n) });
    }
  };
  window.App = App;
  window.addEventListener('DOMContentLoaded', demarrer);
})();
