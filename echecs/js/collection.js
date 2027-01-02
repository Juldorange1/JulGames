/* La collection du mode Spectacle : jauge, coffres, fragments, éclats, missions, niveau.
   Rien ici n'aide à mieux jouer, et rien ne se paie avec de l'argent.
   - seul le vrai jeu paie : les points d'une partie attendent dans un butin, versé à la FIN, et jamais plus vite que le temps
     vraiment joué ; un problème ne paie qu'une fois. Relancer, recopier une partie ou écraser un bot trop faible ne sert à rien ;
   - jauge pleine = un coffre (la jauge s'allonge un peu à chaque coffre ouvert) ;
   - un coffre : on prend un fragment d'objet, ou on tente une rareté au-dessus (raté = des éclats à la place) ;
   - plus un objet est rare, plus il faut de fragments ; les éclats achètent les fragments qui manquent ;
   - une fois tout trouvé, viennent les versions dorées puis les versions diamant ;
   - au long cours : 16 exploits à paliers, et 12 mythes (univers + habillage) donnés seulement par le niveau. */
(function () {
  'use strict';
  const JMIN = 170, JPAS = 3, JMAX = 290, NB = [[1, 2, 4, 8], [2, 3, 5, 9], [3, 5, 8, 12]], EC = [60, 75, 95, 120], CHANCES = [60, 50, 35], CONSOLE = [30, 60, 130], TIRAGE = [55, 30, 12, 3];
  const CATS = [['u', '🌍', 'Univers', 'décor vivant, plateau et musique'], ['m', '🎵', 'Musiques', 'elles se composent toutes seules, sans fin'], ['n', '🏠', 'Habillages', 'couleurs et décor du menu et de tout le jeu'], ['a', '🎭', 'Adversaires', 'des bots au caractère bien à eux'], ['q', '📜', 'Parchemins', 'des problèmes secrets'], ['f', '💥', 'Prises', 'mise en scène quand une pièce est prise'], ['g', '🏁', 'Finales', 'grande scène de l’échec et mat'], ['t', '☄', 'Traînées', 'ce que laisse une pièce en bougeant'], ['c', '🖼', 'Cadres', 'lumière autour de l’échiquier'], ['p', '♟', 'Pièces', 'éclat autour des pièces']];
  const NOMCAT = { u: 'Univers', f: 'Mise en scène de prise', g: 'Grande finale', t: 'Traînée', m: 'Musique', c: 'Cadre', p: 'Éclat des pièces', n: 'Habillage du jeu', a: 'Adversaire spécial', q: 'Problèmes secrets' };
  // rythme : points au plus par minute vraiment jouée, secondes comptées au plus pour un coup, jours avant qu'un problème déjà payé repaie un peu
  const PAR_MIN = { gagne: 14, nulle: 11, perdu: 7 }, COUP_MAX = 60, REPOS = 14, MISSION = 30, MISSION_EC = 15;
  // exploits : symbole, nom, ce qui compte, six paliers, sans fin après le dernier, valeur (sinon le compteur du même nom)
  const EXPLOITS = {
    temps: ['⏳', 'Passionné', '{n} h de vrai jeu', [5, 25, 75, 150, 300, 600], 1, () => Math.floor((D.st.sec || 0) / 3600)], parties: ['🎮', 'Assidu', '{n} parties terminées', [10, 50, 200, 500, 1200, 2500], 1], victoires: ['🏆', 'Conquérant', '{n} parties gagnées', [5, 25, 100, 250, 600, 1200], 1], mats: ['☠', 'Bourreau', '{n} échecs et mat', [5, 25, 100, 300, 800, 1500], 1],
    prises: ['⚔', 'Moissonneur', '{n} pièces prises', [200, 1000, 3000, 8000, 20000, 40000], 1], dames: ['👸', 'Chasse à la dame', '{n} dames prises', [15, 75, 250, 600, 1500, 3000], 1], cavalier: ['🐴', 'Grand écuyer', '{n} prises au cavalier', [25, 150, 500, 1500, 4000, 8000], 1], echecs: ['⚡', 'Foudre', '{n} échecs au roi', [50, 250, 1000, 2500, 6000, 12000], 1],
    promos: ['👑', 'Faiseur de reines', '{n} promotions', [3, 15, 50, 150, 400, 800], 1], elan: ['🔥', 'Élan record', 'un élan × {n}', [3, 4, 5, 6, 8, 10]], parfaits: ['💯', 'Sans faute', '{n} problèmes sans faute', [20, 80, 200, 400, 700, 1000], 1], serie: ['🎯', 'Œil de lynx', '{n} bons coups de suite', [10, 20, 35, 50, 75, 100]],
    justes: ['✔', 'Précis', '{n} bons coups en problème', [60, 300, 800, 1600, 2800, 4500], 1], battus: ['🎭', 'Dompteur', '{n} adversaires spéciaux battus', [1, 3, 6, 9, 12, 15], 0, () => D.battus.length], lots: ['📜', 'Érudit', '{n} parchemins réussis', [1, 4, 8, 12, 16, 20], 0, () => D.lots.length], objets: ['🎒', 'Collectionneur', '{n} objets ou améliorations', [15, 50, 110, 170, 230, 300], 0, () => D.trouves]
  };
  // un palier de plus entre chacun des grands : il y en a toujours un à portée, même après des centaines d'heures
  const rond = (x) => { const u = Math.pow(10, Math.max(0, Math.floor(Math.log10(x)) - 1)); return Math.round(x / u) * u; };
  for (const id in EXPLOITS) { const l = EXPLOITS[id][3], m = l.slice(0, 2); for (let i = 2; i < l.length; i++) { const x = rond((l[i - 1] + l[i]) / 2); if (x > l[i - 1] && x < l[i]) m.push(x); m.push(l[i]); } EXPLOITS[id][3] = m; }
  const EX_EC = [20, 30, 40, 50, 60, 80, 100, 120, 140, 160], ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], rom = (n) => ROM[n] || String(n);
  const TITRES = ['Pion', 'Pion passé', 'Écuyer', 'Cavalier', 'Fou du roi', 'Gardien de la tour', 'Seigneur de la tour', 'Chevalier de la dame', 'Main de la dame', 'Roi', 'Empereur', 'Légende', 'Mythe', 'Immortel', 'Éternel'];
  const titre = (n) => TITRES[Math.min(TITRES.length - 1, Math.floor(n / 5))];
  const VERSION = ['', ' ✦ doré', ' 💠 diamant'], jauge = () => Math.min(JMAX, JMIN + JPAS * D.ouverts);
  // missions : texte, objectif de départ, ce qui les fait avancer
  const MISSIONS = {
    prises: ['⚔', 'Prends {n} pièces', 12], dames: ['👸', 'Prends {n} dames', 2], tours: ['🏰', 'Prends {n} tours', 3], cavalier: ['🐴', 'Prends {n} pièces avec un cavalier', 4], fou: ['⛪', 'Prends {n} pièces avec un fou', 4], pion: ['♟', 'Prends {n} pièces avec un pion', 6], roi: ['🤴', 'Prends {n} pièces avec ton roi', 1],
    echecs: ['⚡', 'Donne {n} échecs', 6], roques: ['🛡', 'Roque {n} fois', 2], promos: ['👑', 'Transforme {n} pion', 1], mats: ['☠', 'Donne {n} échecs et mat', 2], victoires: ['🏆', 'Gagne {n} parties', 2], parties: ['🎮', 'Termine {n} parties', 3], elan: ['🔥', 'Fais un élan × {n}', 3],
    justes: ['✔', 'Trouve {n} bons coups en problème', 12], parfaits: ['💯', 'Réussis {n} problèmes sans faute', 3], serie: ['🎯', 'Enchaîne {n} bons coups de suite', 6]
  };
  let A, R, D;
  const al = (n) => Math.floor(Math.random() * n), pris = (l) => l[al(l.length)], garder = () => A.garder();
  const niveau = (xp) => Math.floor(Math.sqrt(xp / 75)) + 1, seuil = (n) => 75 * (n - 1) * (n - 1);

  // ---------- gagner ----------
  function gagner(n, x, y) {
    if (!R.on || !n) return;
    const av = niveau(D.xp); D.xp += n; D.jauge += n;
    if (x != null) { A.envoler(x, y, 2 + n / 3); A.parle('etincelle', al(6)); }
    while (D.jauge >= jauge()) { D.jauge -= jauge(); D.coffres++; setTimeout(() => A.parle('jauge'), 900); A.annoncer('🎁', 'Coffre gagné !', 2, true, D.coffres + (D.coffres > 1 ? ' coffres à ouvrir' : ' coffre à ouvrir')); }
    const ap = niveau(D.xp);
    if (ap > av) { D.eclats += 25; const gros = ap % 5 === 0; if (gros) { D.coffres++; D.sur = Math.max(D.sur, 1); } A.annoncer('⭐', 'Niveau ' + ap, 3, true, gros ? titre(ap) + ' · un coffre épique ou mieux !' : '+ 25 éclats'); mythes(true); }
    garder(); majBouton();
  }
  // mythes : donnés par le niveau, jamais par les coffres
  const MYTHES = () => A.LISTES.u.filter((x) => x.r === 4);
  function mythes(dire) { const n = niveau(D.xp); for (const x of MYTHES()) if (x.niv <= n && !R.coll['u' + x.id]) { R.coll['u' + x.id] = R.coll['n' + x.id] = 1; if (dire) A.annoncer(x.sym, x.nom, 4, true, 'mythe du niveau ' + x.niv + ' : univers et habillage'); } }
  // exploits
  const valeur = (id) => (EXPLOITS[id][5] ? EXPLOITS[id][5]() : D.st[id] || 0);
  const palier = (id, k) => { const [, , , l, inf] = EXPLOITS[id]; return k < l.length ? l[k] : inf ? l[l.length - 1] + (k - l.length + 1) * Math.round(l[l.length - 1] / 6) : null; };
  const gainEx = (k) => [EX_EC[Math.min(k, 9)], k >= 3 && k % 2 === 1];
  function verifier() { for (const id in EXPLOITS) for (;;) { const k = D.ex[id] || 0, p = palier(id, k); if (p == null || valeur(id) < p) break; D.ex[id] = k + 1; const [e, c] = gainEx(k); D.eclats += e; if (c) { D.coffres++; D.sur++; } A.annoncer(EXPLOITS[id][0], EXPLOITS[id][1] + ' ' + rom(k + 1), Math.min(3, 1 + (k >> 1)), true, 'exploit : ' + e + ' éclats' + (c ? ' et un coffre épique ou mieux' : '')); } }
  function avancer(id, n, max) {
    D.st[id] = max ? Math.max(D.st[id] || 0, n) : (D.st[id] || 0) + n;
    for (const m of D.missions) if (m.id === id && m.fait < m.but) {
      m.fait = max ? Math.max(m.fait, Math.min(n, m.but)) : Math.min(m.but, m.fait + n);
      if (m.fait >= m.but) { const M = MISSIONS[id]; D.reussies++; D.eclats += MISSION_EC; A.annoncer(M[0], 'Mission réussie', 1, true, texteMission(m) + ' : + ' + MISSION + ' et ' + MISSION_EC + ' éclats'); setTimeout(() => { remplacer(m); gagner(MISSION); }, 50); }
    }
  }
  const texteMission = (m) => MISSIONS[m.id][1].replace('{n}', m.but).replace(m.but === 1 ? /(pièce|pion|partie|dame|tour|problème)s/ : /(pion)$/, m.but === 1 ? '$1' : '$1s');
  function nouvelle(sauf) {
    const id = pris(Object.keys(MISSIONS).filter((k) => !sauf.includes(k))), b = MISSIONS[id][2], k = 1 + Math.min(1, D.reussies / 25); // objectifs un peu plus grands avec l'expérience
    return { id, but: b <= 2 ? b + (k > 1.6 ? 1 : 0) : Math.round(b * (0.8 + Math.random() * 0.4) * k), fait: 0 };
  }
  function remplacer(m) { const i = D.missions.indexOf(m); if (i >= 0) { D.missions[i] = nouvelle(D.missions.map((x) => x.id)); garder(); } }

  // ---------- le butin : rien n'est gagné avant la fin ----------
  let butinPb = [], repete = false; // missions du problème en cours ; « déjà payé » n'est dit qu'une fois
  function debut() { butinPb = []; }
  function coup(i) {
    const m = []; let g = 0;
    if (i.prise) { g += 6 + { p: 0, n: 2, b: 2, r: 4, q: 8 }[i.prise] || 6; m.push(['prises', 1]); if (i.prise === 'q') m.push(['dames', 1]); if (i.prise === 'r') m.push(['tours', 1]); const c = { n: 'cavalier', b: 'fou', p: 'pion', k: 'roi' }[i.avec]; if (c) m.push([c, 1]); }
    if (i.echec) { g += 5; m.push(['echecs', 1]); } if (i.roque) { g += 8; m.push(['roques', 1]); } if (i.promo) { g += 15; m.push(['promos', 1]); } if (i.mat) { g += 20; m.push(['mats', 1]); }
    if (i.combo > 1) { g += Math.min(10, 2 * i.combo); m.push(['elan', i.combo, true]); }
    if (!i.cle) { butinPb.push(...m); return; }
    if (i.ami) return;
    let b = D.butin; if (!b || b.cle !== i.cle) b = D.butin = { cle: i.cle, n: 0, pts: 0, c: 0, sec: 0, dern: i.t0 || Date.now(), m: {} };
    const t = Date.now(), dt = Math.max(0, Math.min(COUP_MAX, (t - b.dern) / 1000)); b.dern = t;
    if (i.n <= b.n) return; // un coup repris puis rejoué ne compte pas deux fois
    b.n = i.n; b.c++; b.sec += dt; b.pts += g; for (const [id, n, max] of m) b.m[id] = max ? Math.max(b.m[id] || 0, n) : (b.m[id] || 0) + n;
    if (g && i.x != null) { A.envoler(i.x, i.y, 2 + g / 3); A.parle('etincelle', al(6)); }
    garder();
  }
  const juste = (serie) => { if (R.on) butinPb.push(['justes', 1], ['serie', serie, true]); };
  const dit = (t) => window.App.bulle('🎒 ' + t);
  // ce que vaut l'adversaire pour toi : 1 à ton niveau, presque rien s'il est bien plus faible, un peu plus s'il est plus fort
  const poidsBot = (elo, cote) => Math.max(0.1, Math.min(1.5, elo >= cote - 150 ? 1 + Math.max(0, elo - cote) / 1000 : 1 - (cote - 150 - elo) / 750));
  // fin de partie. p = { id, res, coups, retour : coup repris, aides : coups joués avec de l'aide, ami, elo, cote }
  function partie(p) {
    if (!R.on || D.finies.includes(p.id)) return; D.finies.push(p.id); if (D.finies.length > 80) D.finies.shift();
    const b = D.butin && D.butin.cle === p.id ? D.butin : null; D.butin = null; garder();
    if (p.ami) { dit('À deux, on joue pour le plaisir : pas de butin.'); return; }
    if (p.reprise) { dit('Partie commencée au milieu : pas de butin.'); return; }
    if (!b || b.c < 15 && !(p.res === 'gagne' && b.c >= 8)) { dit('Partie trop courte : pas de butin.'); return; }
    let sig = 7; for (const c of p.coups.slice(0, 40).join(' ')) sig = (sig * 31 + c.charCodeAt(0)) | 0;
    if (D.sigs.includes(sig)) { dit('Tu as déjà joué exactement cette partie : pas de butin.'); return; } D.sigs.push(sig); if (D.sigs.length > 300) D.sigs.shift();
    // défaites bâclées à la suite : chacune vaut moins que la précédente ; une vraie partie remet à zéro
    const parCoup = b.sec / b.c, bacle = p.res === 'perdu' && parCoup < 6; D.bacle = bacle ? (D.bacle || 0) + 1 : 0;
    const fv = Math.min(1, Math.pow(parCoup / 2, 2)) / Math.max(1, D.bacle - 1);
    const mn = b.sec / 60, fb = poidsBot(p.elo, p.cote), fa = (p.retour ? 0.5 : 1) * Math.max(0.25, 1 - 2 * p.aides / b.c);
    const pts = Math.round(Math.min(PAR_MIN[p.res] * mn, b.pts / 2 + { gagne: 45, nulle: 25, perdu: 15 }[p.res] + 4 * mn) * fb * fa * fv);
    if (pts < 1) { dit('Partie jouée trop vite : pas de butin.'); return; }
    const vrai = fb >= 0.5 && fa >= 0.5 && fv >= 0.5 && (D.bacle || 0) < 2;
    if (vrai) { D.st.sec = (D.st.sec || 0) + b.sec; A.valider(); for (const id in b.m) avancer(id, b.m[id], id === 'elan'); avancer('parties', 1); if (p.res === 'gagne') avancer('victoires', 1); }
    A.annoncer('🎒', 'Butin : + ' + pts, 1, true, fv < 1 ? 'réduit : partie jouée trop vite' : fa < 1 ? 'réduit : tu as eu de l’aide' : fb < 0.9 ? 'réduit : adversaire trop facile pour toi' : fb > 1.05 ? 'augmenté : adversaire plus fort que toi !' : 'versé dans la jauge');
    gagner(pts); verifier(); garder(); majBouton();
  }
  // fautes et aides d'un problème pas encore payé : gardées même si on le relance, sinon il suffirait de voir la solution puis de refaire
  function rater(id, n) { if (D.vus[id] == null) { D.rates[id] = Math.min(9, (D.rates[id] || 0) + n); garder(); } }
  // problème résolu. o = { rang : difficulté 0 à 2, n coups, sec, secret }
  function probleme(id, premier, o) {
    if (premier) secret(id);
    if (!R.on) return;
    const j = Math.floor(Date.now() / 864e5), vu = D.vus[id];
    if (vu != null && j - vu < REPOS) { if (!repete) { repete = true; dit('Problème déjà payé : il ne rapporte plus rien pendant ' + REPOS + ' jours.'); } debut(); return; }
    D.vus[id] = j; const essais = D.rates[id] || 0; delete D.rates[id];
    let g = premier ? (12 + 5 * o.rang + 2 * o.n) * (o.secret ? 1.5 : 1) / (1 + essais) : 4; if (vu != null) g *= 0.4;
    if (essais >= 3) g = 1; // solution ou aide déjà vue
    g = Math.max(1, Math.round(Math.min(g, 6 + o.sec / 4)));
    D.st.sec = (D.st.sec || 0) + Math.min(300, o.sec);
    if (premier) { A.valider(); for (const [k, n, max] of butinPb) if (!essais || k !== 'serie') avancer(k, n, max); if (vu == null && !essais) avancer('parfaits', 1); }
    debut(); gagner(g, innerWidth / 2, innerHeight / 2); verifier(); garder(); majBouton();
  }

  // un adversaire spécial battu sans aide, un parchemin entièrement réussi : un coffre épique ou mieux (une seule fois chacun)
  const cadeau = (sym, nom, txt) => { D.coffres++; D.sur++; garder(); majBouton(); if (R.on) setTimeout(() => A.annoncer(sym, nom, 3, true, txt), 1200); else window.App.bulle(sym + ' ' + nom + ' : ' + txt); };
  function battu(id) { const x = A.LISTES.a.find((y) => y.id === id); if (!x || D.battus.includes(id)) return; D.battus.push(id); cadeau('🏆', x.nom + ' battu !', 'un coffre épique ou mieux'); }
  function secret(id) { const x = (window.PROBLEMES_SECRETS || []).find((y) => y.id === id); if (!x || D.lots.includes(x.lot)) return; const [n, t] = window.Problemes.secretsReussis(x.lot); if (n < t) return; D.lots.push(x.lot); cadeau('📜', 'Parchemin réussi !', 'un coffre épique ou mieux'); }

  // ---------- coffres ----------
  const niv = (c, x) => (x.c ? R.coll[c + x.id] || 0 : Math.max(1, R.coll[c + x.id] || 0)); // 0 pas encore, 1 trouvé, 2 doré, 3 diamant
  const MAXI = { u: 3, f: 3, n: 3 }, cle = (c, x) => c + x.id + '/' + niv(c, x);
  const but = (c, x) => NB[niv(c, x)][x.r], faits = (c, x) => D.frag[cle(c, x)] || 0, prix = (c, x) => (but(c, x) - faits(c, x)) * EC[x.r];
  const aFaire = (c, x) => x.r < 4 && niv(c, x) < (MAXI[c] || 1) && x.id !== 'classique';
  const reste = (r, n) => { const l = []; for (const [c] of CATS) for (const x of A.LISTES[c]) if (x.r === r && niv(c, x) === n && aFaire(c, x)) l.push([c, x]); return l; };
  function rarete() {
    D.sans++; let x = al(100), r = 0; while (r < 3 && x >= TIRAGE[r]) x -= TIRAGE[r++];
    if (D.sur || D.sans >= 10) { r = Math.max(2, r); if (D.sur) D.sur--; }
    if (r >= 2) D.sans = 0; return r;
  }
  function objet(r) { // un fragment utile à tous les coups : sinon la rareté la plus proche, puis les versions dorées, puis diamant
    const ordre = [r, r + 1, r - 1, r + 2, r - 2, r + 3, r - 3].filter((q) => q >= 0 && q < 4);
    // d'abord cette rareté (objets, puis versions dorées, puis diamant) ; une fois sur deux, plutôt un objet manquant juste au-dessus
    const voies = []; if (!reste(r, 0).length && r < 3 && Math.random() < 0.5) voies.push([0, r + 1]);
    for (let n = 0; n < 3; n++) voies.push([n, r]); for (let n = 0; n < 3; n++) for (const q of ordre) voies.push([n, q]);
    for (const [n, q] of voies) {
      let l = reste(q, n); if (!l.length) continue;
      const debut = l.filter(([c, x]) => faits(c, x)), absent = l.filter(([c]) => 'naq'.includes(c) && !A.LISTES[c].some((x) => x.c && niv(c, x)));
      if (debut.length && (debut.length > 5 || Math.random() < 0.6)) l = debut; else if (absent.length && Math.random() < 0.6) l = absent;
      return pris(l);
    }
    return null;
  }
  function finir(c, x) { delete D.frag[cle(c, x)]; R.coll[c + x.id] = niv(c, x) + 1; D.trouves++; }
  // donne un fragment : { c, x, n fragments, sur, fini, v : version obtenue }
  function donner(r) {
    D.ouverts++; const o = objet(r); if (!o) { D.eclats += 2 * EC[r]; garder(); return null; }
    const [c, x] = o, t = but(c, x), n = faits(c, x) + 1, v = niv(c, x); D.frag[cle(c, x)] = n; if (n >= t) finir(c, x); garder(); return { c, x, n, t, fini: n >= t, v };
  }

  // ---------- fenêtre ----------
  const PAR = 32; let pageAlbum = 0;
  let onglet = 'coffres', cat = 'u', zone = null, main = null; // main : coffre en cours d'ouverture { r }
  const total = (c) => { const l = A.LISTES[c]; return [l.filter((x) => visible(c, x)).length, l.length]; };
  // les univers et prises de départ se découvrent en jouant, le reste vient des coffres
  const visible = (c, x) => A.aMoi(c, x) && (x.c || c === 'u' ? x.c || !!R.unis[x.id] : c !== 'f' || !!R.fins[x.id]);
  const barre = (k, t) => '<div class="sp-barre"><i style="width:' + Math.round(100 * k) + '%"></i><span>' + t + '</span></div>';
  function ouvrir(o) {
    if (o) onglet = o; main = main && main.r != null ? main : null;
    const tot = CATS.map((c) => total(c[0])).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]), pl = A.plateauActuel();
    zone = window.App.modale('<div class="sp-menu"><div class="sp-tete"><h2>🎆 Mode Spectacle</h2><button class="bouton sp-marche ' + (R.on ? '' : 'principal') + '">' + (R.on ? '⏹ Désactiver' : '▶ Activer') + '</button></div><div class="sp-onglets">' +
      [['coffres', '🎁 Coffres' + (D.coffres ? ' (' + D.coffres + ')' : '')], ['coll', '🎒 Album ' + tot[0] + '/' + tot[1]], ['missions', '🎯 Missions'], ['exploits', '🏅 Exploits'], ['reglages', '⚙ Réglages']].map(([k, t]) => '<button data-o="' + k + '" class="' + (k === onglet ? 'actif' : '') + '">' + t + '</button>').join('') + '</div><div class="sp-page"></div></div>', [{ texte: 'Fermer' }]);
    zone.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { A.parle('onglet'); ouvrir(b.dataset.o); }));
    zone.querySelector('.sp-marche').addEventListener('click', () => { A.regler(!R.on, pl); if (R.on) window.App.fermerModale(); else ouvrir(); });
    PAGES[onglet](zone.querySelector('.sp-page'));
  }
  // coffre sorti mais pas encore ouvert : gardé même si on ferme la fenêtre ou le jeu
  function sortir() { main = { r: rarete() }; D.enCours = main.r; }
  const clic = (p, s, f) => p.querySelectorAll(s).forEach((b) => b.addEventListener('click', () => f(b)));
  const PAGES = {
    coffres(p) {
      const n = niveau(D.xp), a = seuil(n), b = seuil(n + 1), my = MYTHES().find((x) => x.niv > n), ma = my ? seuil([...MYTHES()].reverse().filter((x) => x.niv <= n).map((x) => x.niv)[0] || 1) : 0;
      if (main) { mise(p); return; }
      p.innerHTML = '<div class="sp-deux"><button data-i="niveau">⭐ Niveau ' + n + barre((D.xp - a) / (b - a), (D.xp - a) + ' / ' + (b - a)) + '</button><button data-i="eclats">🔷 Éclats<b>' + D.eclats + '</b></button></div>' +
        '<div class="sp-scene"><div class="sp-coffre ' + (D.coffres ? 'pret' : '') + '">🎁</div>' + (D.coffres ? '<button class="bouton principal sp-go">Ouvrir un coffre (' + D.coffres + ')</button>' : (D.butin && D.butin.pts ? '<p>🎒 Partie en cours : <b>' + D.butin.pts + '</b> de butin, si tu la termines.</p>' : '<p>Termine des parties et des problèmes pour remplir la jauge.</p>')) + '</div>' +
        '<button class="sp-ligne" data-i="jauge">Prochain coffre' + barre(D.jauge / jauge(), D.jauge + ' / ' + jauge()) + '</button>' + (my ? '<button class="sp-ligne" data-i="mythes">🌠 Prochain mythe' + barre((D.xp - ma) / (seuil(my.niv) - ma), 'niveau ' + n + ' / ' + my.niv) + '</button>' : '');
      clic(p, '.sp-go', () => { if (!D.coffres) return; D.coffres--; sortir(); garder(); majBouton(); A.parle('tremble', 0); ouvrir(); });
      clic(p, '[data-i]', (x) => (x.dataset.i === 'mythes' ? route() : infos(x.dataset.i)));
    },
    coll(p) {
      const tout = A.LISTES[cat], c = CATS.find((x) => x[0] === cat), np = Math.ceil(tout.length / PAR); pageAlbum = Math.min(pageAlbum, np - 1);
      const l = tout.slice(pageAlbum * PAR, (pageAlbum + 1) * PAR);
      p.innerHTML = '<div class="sp-cats">' + CATS.map(([k, s, t]) => '<button data-c="' + k + '" class="' + (k === cat ? 'actif' : '') + '" title="' + t + '">' + s + '</button>').join('') + '</div><p class="sp-sous"><b>' + c[2] + ' ' + total(cat).join(' / ') + '</b> · ' + c[3] + '</p><div class="sp-album">' +
        l.map((x, i) => { const v = visible(cat, x), e = cat === 'f' ? A.etoiles(R.fins[x.id]) : 0, n = niv(cat, x), fr = aFaire(cat, x) ? faits(cat, x) / but(cat, x) : 0; return '<button data-x="' + i + '" style="--c:' + A.RARETES[x.r].col + '" class="' + (v ? '' : 'inconnu') + (n === 3 ? ' diamant' : n === 2 ? ' dore' : '') + (R.choix[cat] === x.id ? ' choisi' : '') + '" title="' + (v ? x.nom : 'À découvrir') + '">' + (v ? x.sym : x.c ? '🔒' : '?') + (e ? '<small>' + '★'.repeat(e) + '</small>' : cat === 'a' && D.battus.includes(x.id) ? '<small>🏆</small>' : cat === 'q' && D.lots.includes(+x.id) ? '<small>✔</small>' : '') + (fr ? '<i style="width:' + Math.round(100 * fr) + '%"></i>' : '') + '</button>'; }).join('') + '</div>' +
        (np > 1 ? '<div class="sp-pages"><button class="bouton" data-g="-1">◀</button><span>Page ' + (pageAlbum + 1) + ' / ' + np + '</span><button class="bouton" data-g="1">▶</button></div>' : '');
      clic(p, '[data-c]', (b) => { cat = b.dataset.c; pageAlbum = 0; A.parle('onglet'); ouvrir(); }); clic(p, '[data-x]', (b) => fiche(cat, l[+b.dataset.x]));
      clic(p, '[data-g]', (b) => { pageAlbum = (pageAlbum + np + +b.dataset.g) % np; A.parle('onglet'); ouvrir(); });
    },
    missions(p) {
      p.innerHTML = '<p class="sp-sous">Comptées à la fin de chaque partie ou problème : + ' + MISSION + ' sur la jauge et ' + MISSION_EC + ' éclats. Réussies : <b>' + D.reussies + '</b></p>' + D.missions.map((m, i) => '<div class="sp-mission"><span>' + MISSIONS[m.id][0] + '</span><div>' + texteMission(m) + barre(m.fait / m.but, m.fait + ' / ' + m.but) + '</div><button class="bouton" data-m="' + i + '" title="Remplacer cette mission (10 éclats)">🔄 10 🔷</button></div>').join('');
      clic(p, '[data-m]', (b) => { if (D.eclats < 10) { window.App.bulle('Il faut 10 éclats.'); return; } D.eclats -= 10; remplacer(D.missions[+b.dataset.m]); A.parle('onglet'); ouvrir(); });
    },
    exploits(p) {
      const l = Object.keys(EXPLOITS);
      p.innerHTML = '<div class="sp-exploits">' + l.map((id) => { const k = D.ex[id] || 0, b = palier(id, k), a = k ? palier(id, k - 1) : 0, v = valeur(id); return '<button data-e="' + id + '" class="m' + Math.min(6, Math.ceil(k * 6 / EXPLOITS[id][3].length)) + '" title="' + EXPLOITS[id][1] + '"><i>' + EXPLOITS[id][0] + (k ? '<b>' + rom(k) + '</b>' : '') + '</i><span>' + EXPLOITS[id][1] + '</span><em><u style="width:' + (b == null ? 100 : Math.round(100 * Math.max(0, v - a) / (b - a))) + '%"></u></em></button>'; }).join('') + '</div>';
      clic(p, '[data-e]', (b) => ficheEx(b.dataset.e));
    },
    reglages(p) {
      const s = (k, t) => '<div class="sp-reglage"><span>' + t + '</span><button class="bouton" data-s="' + k + '-">−</button><b>' + (R.son[k] || 'coupé') + '</b><button class="bouton" data-s="' + k + '+">+</button></div>';
      p.innerHTML = '<div class="sp-forces">' + A.NOMS_FORCE.map((n, i) => '<button data-n="' + i + '" class="' + (i === R.force ? 'actif' : '') + '">' + ['🌙', '✨', '🎇'][i] + ' ' + n + '</button>').join('') + '</div>' + s('m', '🎵 Musique') + s('e', '🔔 Bruitages') +
        '<button class="bouton sp-hasard">🎲 Tout remettre au hasard</button><p class="sp-sous">Tout est décoratif : aucun effet ne dit si un coup est bon ou mauvais.</p>';
      clic(p, '[data-n]', (b) => { R.force = +b.dataset.n; garder(); ouvrir(); });
      clic(p, '[data-s]', (b) => { const k = b.dataset.s[0]; R.son[k] = Math.max(0, Math.min(10, R.son[k] + (b.dataset.s[1] === '+' ? 1 : -1))); garder(); A.reglerSon(); if (k === 'm') A.musique(); else A.parle('juste'); ouvrir(); });
      clic(p, '.sp-hasard', () => { R.choix = {}; garder(); A.habillerMenu(); window.App.bulle('Une surprise à chaque partie !'); ouvrir(); });
    }
  };
  // le coffre est sorti : on voit sa rareté, puis on prend ou on tente plus haut
  function mise(p) {
    const r = main.r, q = A.RARETES[r];
    if (main.o !== undefined) {
      const o = main.o, fini = o && o.fini;
      p.innerHTML = '<div class="sp-scene ouvert" style="--c:' + (o ? A.RARETES[o.x.r].col : q.col) + '">' + (main.rate ? '<div class="sp-objet rate">💨</div><h3>Raté ! Mais voici ' + main.rate + ' 🔷 éclats</h3><p>Ils servent à prendre l’objet de ton choix.</p>' : o ? (fini ? '<div class="sp-rayons"></div>' : '') + '<div class="sp-objet' + (fini ? '' : ' morceau') + '" style="--k:' + Math.round(100 * o.n / o.t) + '%">' + o.x.sym + '</div><h3>' + o.x.nom + VERSION[o.v] + '</h3><p>' + NOMCAT[o.c] + ' · ' + A.RARETES[o.x.r].nom + (fini ? ' · <b>débloqué !</b>' : '') + '</p>' + (o.t > 1 ? '<div class="sp-frag">' + barre(o.n / o.t, 'Fragment ' + o.n + ' / ' + o.t) + '</div>' : '') : '<div class="sp-objet">🔷</div><h3>+ ' + 2 * EC[r] + ' éclats</h3><p>Ta collection est complète, jusqu’au dernier diamant. Immense bravo !</p>') +
        '<div class="ligne-boutons centre">' + (D.coffres ? '<button class="bouton principal" data-b="encore">Coffre suivant (' + D.coffres + ')</button>' : '') + (o && !main.rate ? '<button class="bouton" data-b="voir">🔎 Voir</button>' : '') + '<button class="bouton" data-b="fin">Retour</button></div></div>';
      clic(p, '[data-b]', (b) => { const w = b.dataset.b, ob = main.o; main = null; if (w === 'encore') { D.coffres--; sortir(); garder(); majBouton(); A.parle('tremble', 0); ouvrir(); } else if (w === 'voir') { voir(ob.c, ob.x); fiche(ob.c, ob.x); } else ouvrir(); });
      return;
    }
    p.innerHTML = '<div class="sp-scene" style="--c:' + q.col + '"><div class="sp-coffre tremble" style="--c:' + q.col + '">🎁</div><h3 style="color:' + q.col + '">Coffre ' + ['courant', 'rare', 'épique', 'légendaire'][r] + '</h3><div class="ligne-boutons centre"><button class="bouton principal" data-b="ouvrir">🎁 Ouvrir</button>' + (r < 3 ? '<button class="bouton" data-b="tenter">🎲 Tenter ' + ['rare', 'épique', 'légendaire'][r] + ' (' + CHANCES[r] + ' %)</button>' : '') + '</div>' + (r < 3 ? '<p class="sp-sous">Si ça rate : ' + CONSOLE[r] + ' éclats à la place de l’objet.</p>' : '<p class="sp-sous">Le plus haut niveau possible !</p>') + '</div>';
    clic(p, '[data-b]', (b) => {
      if (b.dataset.b === 'ouvrir') { D.enCours = null; main.o = donner(r); A.parle(main.o && !main.o.fini ? 'jauge' : 'ouvre', r); }
      else if (Math.random() * 100 < CHANCES[r]) { main.r++; D.enCours = main.r; if (main.r >= 2) D.sans = 0; A.parle('monte', main.r); }
      else { D.enCours = null; main.rate = CONSOLE[r]; main.o = null; D.eclats += main.rate; A.parle('rate'); }
      garder(); majBouton(); ouvrir();
    });
  }
  // ouvre l'album à la bonne page
  function voir(c, x) { cat = c; onglet = 'coll'; main = null; pageAlbum = x ? Math.floor(A.LISTES[c].indexOf(x) / PAR) : 0; ouvrir(); }
  const apercu = (c, x) => {
    if (c === 'u') return '<div class="sp-apercu" style="background:linear-gradient(' + x.fond.join(',') + ')"><div class="sp-damier" style="--a:' + x.claire + ';--b:' + x.foncee + '"></div></div>';
    if (c === 'n' && x.v) return '<div class="sp-apercu" style="background:' + x.v[0] + '">' + x.ic.map((i) => '<span style="background:' + x.v[2] + ';border-color:' + x.v[4] + '">' + i + '</span>').join('') + '</div>';
    return '';
  };
  function fiche(c, x, vers) {
    const v = visible(c, x), moi = A.aMoi(c, x), n0 = niv(c, x), f = aFaire(c, x) ? faits(c, x) : 0, montre = v || f > 0 || x.r === 4, q = A.RARETES[x.r], b = [], n = c === 'f' ? R.fins[x.id] || 0 : c === 'u' ? R.unis[x.id] || 0 : 0, e = A.etoiles(n), retour = vers || (() => ouvrir('coll'));
    const ap = montre ? apercu(c, x) : '';
    let t = '<div class="sp-fiche" style="--c:' + q.col + '">' + (ap || '<div class="sp-objet">' + (montre ? x.sym : '🔒') + '</div>') + '<h2>' + (montre ? (ap ? x.sym + ' ' : '') + x.nom + (n0 > 1 ? VERSION[n0 - 1] : '') : 'À découvrir') + '</h2><p>' + NOMCAT[c] + ' · <b style="color:' + q.col + '">' + q.nom + '</b>' + (c === 'a' && montre ? ' · niveau ' + x.niveau : '') + '</p>';
    if (montre && x.info) t += '<p>' + x.info + '</p>';
    if (v && c === 'a') t += '<p>' + (D.battus.includes(x.id) ? '🏆 Déjà battu sans aide.' : 'Bats-le sans aide : un coffre épique ou mieux.') + '</p>';
    if (v && c === 'q') { const [ok, tt] = window.Problemes.secretsReussis(x.id); t += '<p>Réussis : <b>' + ok + ' / ' + tt + '</b>' + (D.lots.includes(+x.id) ? ' 🏆' : ' · tous réussis = un coffre épique ou mieux') + '</p>'; }
    if (v && c === 'f') t += '<p>Vue ' + n + ' fois · maîtrise ' + ('★'.repeat(e) + '☆'.repeat(3 - e)) + (e < 3 ? ' (prochaine étoile à ' + A.SEUILS[e] + ')' : '') + '</p>'; else if (v && c === 'u') t += '<p>Visité ' + n + ' fois.</p>';
    if (!v && !x.c) t += '<p>Tu l’as déjà : ' + (c === 'f' ? 'elle apparaîtra au hasard lors d’une prise.' : 'il apparaîtra au hasard au début d’une partie ou d’un problème.') + '</p>';
    if (x.r === 4 && !moi) t += '<p>Se gagne au <b>niveau ' + x.niv + '</b>, avec ' + (c === 'u' ? 'son habillage' : 'son univers') + '. Tu es niveau ' + niveau(D.xp) + '.</p>';
    if (aFaire(c, x) && (v || !moi)) {
      const p = prix(c, x), tt = but(c, x), achat = () => { D.eclats -= p; finir(c, x); garder(); A.parle('ouvre', x.r); fiche(c, x, vers); };
      t += '<div class="sp-frag">' + barre(f / tt, (moi ? 'Version' + [0, ' dorée', ' diamant'][n0] + ' : f' : 'F') + 'ragments ' + f + ' / ' + tt) + '</div><p>Dans les coffres, ou pour <b>' + p + ' 🔷</b> (tu en as ' + D.eclats + ').</p>';
      if (D.eclats >= p) b.push({ texte: '🔷 ' + (moi ? 'Améliorer' : 'Prendre') + ' (' + p + ')', classe: moi ? '' : 'principal', action: achat });
    }
    if (v && c === 'a') b.unshift({ texte: '⚔ Défier', classe: 'principal', action: () => { window.App.fermerModale(); window.App.jouerContre('sp-' + x.id); } });
    else if (v && c === 'q') b.unshift({ texte: '🧩 Jouer', classe: 'principal', action: () => { window.App.fermerModale(); window.Problemes.ouvrirSecret(x.id); } });
    else if (v && c === 'n') b.unshift((R.choix.n || 'classique') === x.id ? { texte: '✔ Porté en ce moment', action: retour } : { texte: '🏠 Mettre', classe: 'principal', action: () => { R.choix.n = x.id; garder(); A.montrer('n'); if (!R.on) window.App.bulle('Active le mode Spectacle pour le voir.'); fiche(c, x, vers); } });
    else if (v) {
      if (R.on && (c === 'm' || A.plateauActuel())) b.push({ texte: c === 'm' ? '▶ Écouter' : '▶ Voir', classe: 'principal', action: () => A.montrer(c, x.id) });
      b.push(R.choix[c] === x.id ? { texte: '🎲 Remettre au hasard', action: () => { delete R.choix[c]; garder(); if (c === 'm') A.musique(true); ouvrir('coll'); } } : { texte: '📌 Toujours celui-ci', action: () => { R.choix[c] = x.id; garder(); if (c !== 'f' && c !== 'g' && c !== 't') A.montrer(c, x.id); ouvrir('coll'); } });
    }
    b.push({ texte: '⟵ Retour', action: retour }); window.App.modale(t + '</div>', b);
  }
  const nb = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
  function ficheEx(id) {
    const [sym, nom, txt, l] = EXPLOITS[id], k = D.ex[id] || 0, b = palier(id, k), v = valeur(id), [e, c] = gainEx(k);
    window.App.modale('<div class="sp-fiche"><div class="sp-objet" style="--c:#ffcf4a">' + sym + '</div><h2>' + nom + (k ? ' ' + rom(k) : '') + '</h2>' + (b == null ? '<p>Tous les paliers sont atteints : <b>' + txt.replace('{n}', nb(l[l.length - 1])) + '</b>. Bravo !</p>' : '<p>Palier ' + rom(k + 1) + ' : <b>' + txt.replace('{n}', nb(b)) + '</b></p><div class="sp-frag">' + barre(Math.min(1, v / b), nb(v) + ' / ' + nb(b)) + '</div><p>Récompense : ' + e + ' 🔷' + (c ? ' et un coffre épique ou mieux' : '') + '</p>') + '</div>', [{ texte: '⟵ Retour', action: () => ouvrir('exploits') }]);
  }
  // les douze mythes, du plus proche au plus lointain
  function route() {
    const n = niveau(D.xp), l = MYTHES(), m = window.App.modale('<h2>🌠 Les mythes</h2><p>Un univers et son habillage, introuvables dans les coffres : seul ton niveau les donne. Tu es niveau <b>' + n + '</b>.</p><div class="sp-route">' + l.map((x, i) => '<button data-k="' + i + '" class="' + (x.niv <= n ? 'eu' : '') + '"><i>' + (x.niv <= n ? x.sym : '❔') + '</i>Niveau ' + x.niv + '</button>').join('') + '</div>', [{ texte: '⟵ Retour', action: () => ouvrir('coffres') }]);
    m.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => fiche('u', l[+b.dataset.k], route)));
  }
  function infos(k) {
    const T = {
      niveau: ['⭐ Niveau ' + niveau(D.xp) + ' · ' + titre(niveau(D.xp)), 'Tout ce que tu gagnes fait monter ton niveau. Chaque niveau donne 25 éclats, et tous les 5 niveaux un nouveau titre et un coffre épique ou mieux. À partir du niveau 10, certains niveaux donnent un mythe.</p><p>Objets trouvés : <b>' + D.trouves + '</b> · missions réussies : <b>' + D.reussies + '</b> · plus longue suite : <b>' + R.combo + '</b>'],
      eclats: ['🔷 Éclats', 'Ils servent à prendre l’objet de ton choix dans la collection : ' + EC.map((x, i) => x + ' (' + A.RARETES[i].nom + ')').join(', ') + ' par fragment. Tu en gagnes avec les missions, les exploits, les niveaux, les maîtrises et les tentatives ratées.'],
      jauge: ['🎁 Comment gagner un coffre', '<b>Seul le vrai jeu paie.</b> Le butin d’une partie (prises, échecs, victoire, temps de réflexion) est versé quand elle est finie. Pas de butin si elle est trop courte, jouée à toute vitesse, recopiée, ou à deux ; il baisse contre un adversaire trop facile ou avec de l’aide.</p><p>Un problème paie une seule fois, plus s’il est dur et réussi sans essai raté.</p><p>La jauge s’allonge un peu à chaque coffre ouvert. Chances : ' + TIRAGE.map((x, i) => A.RARETES[i].nom + ' ' + x + ' %').join(', ') + '. Épique ou mieux garanti dans ' + Math.max(1, 10 - D.sans) + ' coffre(s) au plus.']
    }[k];
    window.App.modale('<h2>' + T[0] + '</h2><p>' + T[1] + '</p>', [{ texte: '⟵ Retour', action: () => ouvrir() }]);
  }
  function majBouton() {
    document.querySelectorAll('.bouton-spectacle').forEach((b) => { b.style.setProperty('--j', R.on ? D.jauge / jauge() * 100 + '%' : '0%'); if (R.on && D.coffres) b.dataset.coffres = D.coffres; else delete b.dataset.coffres; });
  }

  window.Collection = {
    init() {
      A = window.Spectacle.api; R = A.R;
      D = R.jeu = Object.assign({ xp: 0, jauge: 0, coffres: 2, eclats: 0, missions: [], reussies: 0, sans: 0, sur: 0, trouves: 0, pbs: [], frag: {}, battus: [], lots: [], finies: [], sigs: [], rates: {}, st: {}, ex: {} }, R.jeu || {});
      if (!D.vus) { const j = Math.floor(Date.now() / 864e5); D.vus = {}; for (const id of D.pbs) D.vus[id] = j; } // ancienne sauvegarde : les problèmes déjà payés le restent
      delete D.pbs; mythes();
      if (D.ouverts == null) D.ouverts = D.trouves;
      D.missions = D.missions.filter((m) => MISSIONS[m.id] && m.fait < m.but); while (D.missions.length < 3) D.missions.push(nouvelle(D.missions.map((m) => m.id)));
      majBouton();
    },
    ouvrir: () => { main = D.enCours != null ? { r: D.enCours } : null; ouvrir(D.coffres || main ? 'coffres' : onglet); }, debut, coup, juste, partie, probleme, rater, battu, majBouton, fiche, voir: (c) => { main = null; voir(c); }, eclats(n) { D.eclats += n; garder(); },
    _: { get D() { return D; }, rarete, donner, reste, niv, prix, aFaire, finir, niveau, EXPLOITS, CHANCES, CONSOLE }
  };
})();
