/* La collection du mode Spectacle : jauge, coffres, fragments, éclats, missions, niveau.
   Rien ici n'aide à mieux jouer, et rien ne se paie avec de l'argent.
   - jouer remplit une jauge ; jauge pleine = un coffre (la jauge s'allonge un peu à chaque coffre ouvert) ;
   - un coffre : on prend un fragment d'objet, ou on tente une rareté au-dessus (raté = des éclats à la place) ;
   - plus un objet est rare, plus il faut de fragments ; les éclats achètent les fragments qui manquent ;
   - une fois tout trouvé, viennent les versions dorées puis les versions diamant. */
(function () {
  'use strict';
  const JMIN = 130, JPAS = 2, JMAX = 380, NB = [[1, 2, 4, 8], [2, 3, 5, 9], [3, 5, 8, 12]], EC = [60, 75, 95, 120], CHANCES = [60, 50, 35], CONSOLE = [30, 60, 130], TIRAGE = [55, 30, 12, 3];
  const CATS = [['u', '🌍', 'Univers', 'décor vivant, plateau et musique'], ['m', '🎵', 'Musiques', 'elles se composent toutes seules, sans fin'], ['n', '🏠', 'Habillages', 'couleurs et décor du menu et de tout le jeu'], ['a', '🎭', 'Adversaires', 'des bots au caractère bien à eux'], ['q', '📜', 'Parchemins', 'des problèmes secrets'], ['f', '💥', 'Prises', 'mise en scène quand une pièce est prise'], ['g', '🏁', 'Finales', 'grande scène de l’échec et mat'], ['t', '☄', 'Traînées', 'ce que laisse une pièce en bougeant'], ['c', '🖼', 'Cadres', 'lumière autour de l’échiquier'], ['p', '♟', 'Pièces', 'éclat autour des pièces']];
  const NOMCAT = { u: 'Univers', f: 'Mise en scène de prise', g: 'Grande finale', t: 'Traînée', m: 'Musique', c: 'Cadre', p: 'Éclat des pièces', n: 'Habillage du jeu', a: 'Adversaire spécial', q: 'Problèmes secrets' };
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
    if (ap > av) { D.eclats += 25; const gros = ap % 5 === 0; if (gros) { D.coffres++; D.sur = Math.max(D.sur, 1); } A.annoncer('⭐', 'Niveau ' + ap, 3, true, gros ? 'un coffre épique ou mieux !' : '+ 25 éclats'); }
    garder(); majBouton();
  }
  function avancer(id, n, max) {
    for (const m of D.missions) if (m.id === id && m.fait < m.but) {
      m.fait = max ? Math.max(m.fait, Math.min(n, m.but)) : Math.min(m.but, m.fait + n);
      if (m.fait >= m.but) { const M = MISSIONS[id]; D.reussies++; D.eclats += 20; A.annoncer(M[0], 'Mission réussie', 1, true, texteMission(m) + ' : + 60 et 20 éclats'); setTimeout(() => { remplacer(m); gagner(60); }, 50); }
    }
  }
  const texteMission = (m) => MISSIONS[m.id][1].replace('{n}', m.but).replace(m.but === 1 ? /(pièce|pion|partie|dame|tour|problème)s/ : /(pion)$/, m.but === 1 ? '$1' : '$1s');
  function nouvelle(sauf) {
    const id = pris(Object.keys(MISSIONS).filter((k) => !sauf.includes(k))), b = MISSIONS[id][2], k = 1 + Math.min(1, D.reussies / 25); // objectifs un peu plus grands avec l'expérience
    return { id, but: b <= 2 ? b + (k > 1.6 ? 1 : 0) : Math.round(b * (0.8 + Math.random() * 0.4) * k), fait: 0 };
  }
  function remplacer(m) { const i = D.missions.indexOf(m); if (i >= 0) { D.missions[i] = nouvelle(D.missions.map((x) => x.id)); garder(); } }

  let suivi = { cle: null, n: 0 };
  function coup(i) {
    // reprendre un coup puis le rejouer ne rapporte pas deux fois
    if (i.cle) { if (suivi.cle !== i.cle) suivi = { cle: i.cle, n: 0 }; if (i.n <= suivi.n) return; suivi.n = i.n; }
    let g = 0;
    if (i.prise) { g += 6 + { p: 0, n: 2, b: 2, r: 4, q: 8 }[i.prise] || 6; avancer('prises', 1); if (i.prise === 'q') avancer('dames', 1); if (i.prise === 'r') avancer('tours', 1); const c = { n: 'cavalier', b: 'fou', p: 'pion', k: 'roi' }[i.avec]; if (c) avancer(c, 1); }
    if (i.echec) { g += 5; avancer('echecs', 1); } if (i.roque) { g += 8; avancer('roques', 1); } if (i.promo) { g += 15; avancer('promos', 1); } if (i.mat) { g += 20; avancer('mats', 1); }
    if (i.combo > 1) { g += Math.min(10, 2 * i.combo); avancer('elan', i.combo, true); }
    gagner(g, i.x, i.y);
  }
  function juste(serie, x, y) { if (!R.on) return; avancer('justes', 1); avancer('serie', serie, true); gagner(4 + Math.min(6, Math.floor(serie / 3)), x, y); }
  function partie(cle, res, coups) { if (!R.on || D.derniere === cle) return; D.derniere = cle; if (coups < 12) { garder(); return; } avancer('parties', 1); if (res === 'gagne') avancer('victoires', 1); gagner({ gagne: 45, nulle: 25, perdu: 20 }[res]); }
  function probleme(id, premier) { if (!R.on) return; const deja = D.pbs.includes(id); if (!deja) { D.pbs.push(id); if (D.pbs.length > 300) D.pbs.shift(); } if (premier) secret(id); if (premier && !deja) avancer('parfaits', 1); gagner(deja ? 3 : premier ? 22 : 10); }

  // un adversaire spécial battu sans aide, un parchemin entièrement réussi : un coffre épique ou mieux (une seule fois chacun)
  const cadeau = (sym, nom, txt) => { D.coffres++; D.sur++; garder(); majBouton(); if (R.on) setTimeout(() => A.annoncer(sym, nom, 3, true, txt), 1200); else window.App.bulle(sym + ' ' + nom + ' : ' + txt); };
  function battu(id) { const x = A.LISTES.a.find((y) => y.id === id); if (!x || D.battus.includes(id)) return; D.battus.push(id); cadeau('🏆', x.nom + ' battu !', 'un coffre épique ou mieux'); }
  function secret(id) { const x = (window.PROBLEMES_SECRETS || []).find((y) => y.id === id); if (!x || D.lots.includes(x.lot)) return; const [n, t] = window.Problemes.secretsReussis(x.lot); if (n < t) return; D.lots.push(x.lot); cadeau('📜', 'Parchemin réussi !', 'un coffre épique ou mieux'); }

  // ---------- coffres ----------
  const niv = (c, x) => (x.c ? R.coll[c + x.id] || 0 : Math.max(1, R.coll[c + x.id] || 0)); // 0 pas encore, 1 trouvé, 2 doré, 3 diamant
  const MAXI = { u: 3, f: 3, n: 3 }, cle = (c, x) => c + x.id + '/' + niv(c, x);
  const but = (c, x) => NB[niv(c, x)][x.r], faits = (c, x) => D.frag[cle(c, x)] || 0, prix = (c, x) => (but(c, x) - faits(c, x)) * EC[x.r];
  const aFaire = (c, x) => niv(c, x) < (MAXI[c] || 1) && x.id !== 'classique';
  const reste = (r, n) => { const l = []; for (const [c] of CATS) for (const x of A.LISTES[c]) if (x.r === r && niv(c, x) === n && aFaire(c, x)) l.push([c, x]); return l; };
  function rarete() {
    D.sans++; let x = al(100), r = 0; while (r < 3 && x >= TIRAGE[r]) x -= TIRAGE[r++];
    if (D.sur || D.sans >= 10) { r = Math.max(2, r); if (D.sur) D.sur--; }
    if (r >= 2) D.sans = 0; return r;
  }
  function objet(r) { // un fragment utile à tous les coups : sinon la rareté la plus proche, puis les versions dorées, puis diamant
    const ordre = [r, r + 1, r - 1, r + 2, r - 2, r + 3, r - 3].filter((q) => q >= 0 && q < 4);
    for (let n = 0; n < 3; n++) for (const q of ordre) {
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
      [['coffres', '🎁 Coffres' + (D.coffres ? ' (' + D.coffres + ')' : '')], ['coll', '🎒 Collection ' + tot[0] + ' / ' + tot[1]], ['missions', '🎯 Missions'], ['reglages', '⚙ Réglages']].map(([k, t]) => '<button data-o="' + k + '" class="' + (k === onglet ? 'actif' : '') + '">' + t + '</button>').join('') + '</div><div class="sp-page"></div></div>', [{ texte: 'Fermer' }]);
    zone.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => { A.parle('onglet'); ouvrir(b.dataset.o); }));
    zone.querySelector('.sp-marche').addEventListener('click', () => { A.regler(!R.on, pl); if (R.on) window.App.fermerModale(); else ouvrir(); });
    PAGES[onglet](zone.querySelector('.sp-page'));
  }
  // coffre sorti mais pas encore ouvert : gardé même si on ferme la fenêtre ou le jeu
  function sortir() { main = { r: rarete() }; D.enCours = main.r; }
  const clic = (p, s, f) => p.querySelectorAll(s).forEach((b) => b.addEventListener('click', () => f(b)));
  const PAGES = {
    coffres(p) {
      const n = niveau(D.xp), a = seuil(n), b = seuil(n + 1);
      if (main) { mise(p); return; }
      p.innerHTML = '<div class="sp-deux"><button data-i="niveau">⭐ Niveau ' + n + barre((D.xp - a) / (b - a), (D.xp - a) + ' / ' + (b - a)) + '</button><button data-i="eclats">🔷 Éclats<b>' + D.eclats + '</b></button></div>' +
        '<div class="sp-scene"><div class="sp-coffre ' + (D.coffres ? 'pret' : '') + '">🎁</div>' + (D.coffres ? '<button class="bouton principal sp-go">Ouvrir un coffre (' + D.coffres + ')</button>' : '<p>Joue pour remplir la jauge : prises, échecs, victoires et problèmes.</p>') + '</div>' +
        '<button class="sp-ligne" data-i="jauge">Prochain coffre' + barre(D.jauge / jauge(), D.jauge + ' / ' + jauge()) + '</button>';
      clic(p, '.sp-go', () => { if (!D.coffres) return; D.coffres--; sortir(); garder(); majBouton(); A.parle('tremble', 0); ouvrir(); });
      clic(p, '[data-i]', (x) => infos(x.dataset.i));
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
      p.innerHTML = '<p class="sp-sous">Chaque mission : + 60 sur la jauge et 20 éclats. Réussies : <b>' + D.reussies + '</b></p>' + D.missions.map((m, i) => '<div class="sp-mission"><span>' + MISSIONS[m.id][0] + '</span><div>' + texteMission(m) + barre(m.fait / m.but, m.fait + ' / ' + m.but) + '</div><button class="bouton" data-m="' + i + '" title="Remplacer cette mission (10 éclats)">🔄 10 🔷</button></div>').join('');
      clic(p, '[data-m]', (b) => { if (D.eclats < 10) { window.App.bulle('Il faut 10 éclats.'); return; } D.eclats -= 10; remplacer(D.missions[+b.dataset.m]); A.parle('onglet'); ouvrir(); });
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
    const v = visible(c, x), moi = A.aMoi(c, x), n0 = niv(c, x), f = aFaire(c, x) ? faits(c, x) : 0, montre = v || f > 0, q = A.RARETES[x.r], b = [], n = c === 'f' ? R.fins[x.id] || 0 : c === 'u' ? R.unis[x.id] || 0 : 0, e = A.etoiles(n), retour = vers || (() => ouvrir('coll'));
    const ap = montre ? apercu(c, x) : '';
    let t = '<div class="sp-fiche" style="--c:' + q.col + '">' + (ap || '<div class="sp-objet">' + (montre ? x.sym : '🔒') + '</div>') + '<h2>' + (montre ? (ap ? x.sym + ' ' : '') + x.nom + (n0 > 1 ? VERSION[n0 - 1] : '') : 'À découvrir') + '</h2><p>' + NOMCAT[c] + ' · <b style="color:' + q.col + '">' + q.nom + '</b>' + (c === 'a' && montre ? ' · niveau ' + x.niveau : '') + '</p>';
    if (montre && x.info) t += '<p>' + x.info + '</p>';
    if (v && c === 'a') t += '<p>' + (D.battus.includes(x.id) ? '🏆 Déjà battu sans aide.' : 'Bats-le sans aide : un coffre épique ou mieux.') + '</p>';
    if (v && c === 'q') { const [ok, tt] = window.Problemes.secretsReussis(x.id); t += '<p>Réussis : <b>' + ok + ' / ' + tt + '</b>' + (D.lots.includes(+x.id) ? ' 🏆' : ' · tous réussis = un coffre épique ou mieux') + '</p>'; }
    if (v && c === 'f') t += '<p>Vue ' + n + ' fois · maîtrise ' + ('★'.repeat(e) + '☆'.repeat(3 - e)) + (e < 3 ? ' (prochaine étoile à ' + A.SEUILS[e] + ')' : '') + '</p>'; else if (v && c === 'u') t += '<p>Visité ' + n + ' fois.</p>';
    if (!v && !x.c) t += '<p>Tu l’as déjà : ' + (c === 'f' ? 'elle apparaîtra au hasard lors d’une prise.' : 'il apparaîtra au hasard au début d’une partie ou d’un problème.') + '</p>';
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
  function infos(k) {
    const T = {
      niveau: ['⭐ Niveau ' + niveau(D.xp), 'Tout ce que tu gagnes fait monter ton niveau. Chaque niveau donne 25 éclats, et tous les 5 niveaux un coffre épique ou mieux.</p><p>Objets trouvés : <b>' + D.trouves + '</b> · missions réussies : <b>' + D.reussies + '</b> · plus longue suite : <b>' + R.combo + '</b>'],
      eclats: ['🔷 Éclats', 'Ils servent à prendre l’objet de ton choix dans la collection : ' + EC.map((x, i) => x + ' (' + A.RARETES[i].nom + ')').join(', ') + ' par fragment. Tu en gagnes avec les missions, les niveaux, les maîtrises et les tentatives ratées.'],
      jauge: ['🎁 Comment gagner un coffre', 'Un objet demande ' + NB[0].join(', ') + ' fragments selon sa rareté. La jauge s’allonge un peu à chaque coffre ouvert.</p><p>Prise : 6 à 14 · échec : 5 · roque : 8 · promotion : 15 · mat : 20 · victoire : 45 · partie finie : 20 · bon coup en problème : 4 à 10 · problème sans faute : 22 · mission : 60. Un adversaire spécial battu sans aide ou un parchemin réussi : un coffre épique ou mieux.</p><p>Chances : ' + TIRAGE.map((x, i) => A.RARETES[i].nom + ' ' + x + ' %').join(', ') + '. Épique ou mieux garanti dans ' + Math.max(1, 10 - D.sans) + ' coffre(s) au plus.']
    }[k];
    window.App.modale('<h2>' + T[0] + '</h2><p>' + T[1] + '</p>', [{ texte: '⟵ Retour', action: () => ouvrir() }]);
  }
  function majBouton() {
    document.querySelectorAll('.bouton-spectacle').forEach((b) => { b.style.setProperty('--j', R.on ? D.jauge / jauge() * 100 + '%' : '0%'); if (R.on && D.coffres) b.dataset.coffres = D.coffres; else delete b.dataset.coffres; });
  }

  window.Collection = {
    init() {
      A = window.Spectacle.api; R = A.R;
      D = R.jeu = Object.assign({ xp: 0, jauge: 0, coffres: 2, eclats: 0, missions: [], reussies: 0, sans: 0, sur: 0, trouves: 0, pbs: [], derniere: null, frag: {}, battus: [], lots: [] }, R.jeu || {});
      if (D.ouverts == null) D.ouverts = D.trouves;
      D.missions = D.missions.filter((m) => MISSIONS[m.id] && m.fait < m.but); while (D.missions.length < 3) D.missions.push(nouvelle(D.missions.map((m) => m.id)));
      majBouton();
    },
    ouvrir: () => { main = D.enCours != null ? { r: D.enCours } : null; ouvrir(D.coffres || main ? 'coffres' : onglet); }, coup, juste, partie, probleme, battu, majBouton, fiche, voir: (c) => { main = null; voir(c); }, eclats(n) { D.eclats += n; garder(); },
    _: { get D() { return D; }, rarete, donner, reste, niv, prix, aFaire, finir, CHANCES, CONSOLE }
  };
})();
