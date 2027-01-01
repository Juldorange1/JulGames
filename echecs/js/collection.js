/* La collection du mode Spectacle : jauge, coffres, éclats, missions, niveau.
   Tout est décoratif : rien ici n'aide à mieux jouer, et rien ne se paie avec de l'argent.
   - jouer remplit une jauge ; jauge pleine = un coffre ;
   - un coffre : on prend l'objet, ou on tente une rareté au-dessus (raté = des éclats à la place) ;
   - les éclats servent à prendre exactement l'objet voulu ; une fois tout trouvé, les coffres donnent les versions dorées. */
(function () {
  'use strict';
  const JAUGE = 130, PRIX = [60, 140, 320, 700], CHANCES = [60, 50, 35], CONSOLE = [30, 60, 130], TIRAGE = [55, 30, 12, 3];
  const CATS = [['u', '🌍', 'Univers', 'Décor vivant, couleurs du plateau et musique'], ['f', '💥', 'Prises', 'Mise en scène quand une pièce est prise'], ['g', '🏁', 'Finales', 'Grande scène de l’échec et mat'], ['t', '☄', 'Traînées', 'Ce que laisse une pièce en bougeant'], ['m', '🎵', 'Musiques', 'Thèmes qui se composent tout seuls, sans fin'], ['c', '🖼', 'Cadres', 'Lumière autour de l’échiquier'], ['p', '♟', 'Pièces', 'Éclat autour des pièces']];
  const NOMCAT = { u: 'Univers', f: 'Mise en scène de prise', g: 'Grande finale', t: 'Traînée', m: 'Musique', c: 'Cadre', p: 'Éclat des pièces' };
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
    while (D.jauge >= JAUGE) { D.jauge -= JAUGE; D.coffres++; setTimeout(() => A.parle('jauge'), 900); A.annoncer('🎁', 'Coffre gagné !', 2, true, D.coffres + (D.coffres > 1 ? ' coffres à ouvrir' : ' coffre à ouvrir')); }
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
  function probleme(id, premier) { if (!R.on) return; const deja = D.pbs.includes(id); if (!deja) { D.pbs.push(id); if (D.pbs.length > 300) D.pbs.shift(); } if (premier && !deja) avancer('parfaits', 1); gagner(deja ? 3 : premier ? 22 : 10); }

  // ---------- coffres ----------
  const reste = (r, doree) => { const l = []; for (const [c] of CATS) for (const x of A.LISTES[c]) if (x.r === r && (doree ? 'uf'.includes(c) && A.aMoi(c, x) && !A.dore(c, x) : x.c && !A.aMoi(c, x))) l.push([c, x]); return l; };
  function rarete() {
    D.sans++; let x = al(100), r = 0; while (r < 3 && x >= TIRAGE[r]) x -= TIRAGE[r++];
    if (D.sur || D.sans >= 10) { r = Math.max(2, r); if (D.sur) D.sur--; }
    if (r >= 2) D.sans = 0; return r;
  }
  function objet(r) { // jamais un double : sinon la rareté la plus proche, puis les versions dorées
    const ordre = [r, r + 1, r - 1, r + 2, r - 2, r + 3, r - 3].filter((q) => q >= 0 && q < 4);
    for (const d of [false, true]) for (const q of ordre) { const l = reste(q, d); if (l.length) { const c = pris([...new Set(l.map((y) => y[0]))]); return [...pris(l.filter((y) => y[0] === c)), d]; } }
    return null;
  }
  function donner(r) { const o = objet(r); if (!o) { D.eclats += PRIX[r]; garder(); return null; } R.coll[o[0] + o[1].id] = o[2] ? 2 : 1; D.trouves++; garder(); return o; }

  // ---------- fenêtre ----------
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
        '<button class="sp-ligne" data-i="jauge">Prochain coffre' + barre(D.jauge / JAUGE, D.jauge + ' / ' + JAUGE) + '</button>';
      clic(p, '.sp-go', () => { if (!D.coffres) return; D.coffres--; sortir(); garder(); majBouton(); A.parle('tremble', 0); ouvrir(); });
      clic(p, '[data-i]', (x) => infos(x.dataset.i));
    },
    coll(p) {
      const l = A.LISTES[cat], c = CATS.find((x) => x[0] === cat);
      p.innerHTML = '<div class="sp-cats">' + CATS.map(([k, s, t]) => '<button data-c="' + k + '" class="' + (k === cat ? 'actif' : '') + '" title="' + t + '">' + s + '<span>' + t + '</span></button>').join('') + '</div><p class="sp-sous">' + c[3] + ' · <b>' + total(cat).join(' / ') + '</b></p><div class="sp-album">' +
        l.map((x, i) => { const v = visible(cat, x), e = cat === 'f' ? A.etoiles(R.fins[x.id]) : 0; return '<button data-x="' + i + '" style="--c:' + A.RARETES[x.r].col + '" class="' + (v ? '' : 'inconnu') + (A.dore(cat, x) ? ' dore' : '') + (R.choix[cat] === x.id ? ' choisi' : '') + '" title="' + (v ? x.nom : 'À découvrir') + '">' + (v ? x.sym : x.c ? '🔒' : '?') + (e ? '<small>' + '★'.repeat(e) + '</small>' : '') + '</button>'; }).join('') + '</div>';
      clic(p, '[data-c]', (b) => { cat = b.dataset.c; A.parle('onglet'); ouvrir(); }); clic(p, '[data-x]', (b) => fiche(cat, l[+b.dataset.x]));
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
      clic(p, '.sp-hasard', () => { R.choix = {}; garder(); window.App.bulle('Une surprise à chaque partie !'); ouvrir(); });
    }
  };
  // le coffre est sorti : on voit sa rareté, puis on prend ou on tente plus haut
  function mise(p) {
    const r = main.r, q = A.RARETES[r];
    if (main.o !== undefined) {
      const o = main.o, neuf = o && !o[2];
      p.innerHTML = '<div class="sp-scene ouvert" style="--c:' + q.col + '">' + (main.rate ? '<div class="sp-objet rate">💨</div><h3>Raté ! Mais voici ' + main.rate + ' 🔷 éclats</h3><p>Ils servent à prendre l’objet de ton choix.</p>' : o ? '<div class="sp-rayons"></div><div class="sp-objet">' + o[1].sym + '</div><h3>' + o[1].nom + (neuf ? '' : ' ✦ version dorée') + '</h3><p>' + NOMCAT[o[0]] + ' · ' + A.RARETES[o[1].r].nom + '</p>' : '<div class="sp-objet">🔷</div><h3>+ ' + PRIX[r] + ' éclats</h3><p>Ta collection est complète, bravo !</p>') +
        '<div class="ligne-boutons centre">' + (D.coffres ? '<button class="bouton principal" data-b="encore">Coffre suivant (' + D.coffres + ')</button>' : '') + (o && !main.rate ? '<button class="bouton" data-b="voir">🔎 Voir</button>' : '') + '<button class="bouton" data-b="fin">Retour</button></div></div>';
      clic(p, '[data-b]', (b) => { const w = b.dataset.b, ob = main.o; main = null; if (w === 'encore') { D.coffres--; sortir(); garder(); majBouton(); A.parle('tremble', 0); ouvrir(); } else if (w === 'voir') { cat = ob[0]; onglet = 'coll'; ouvrir(); fiche(ob[0], ob[1]); } else ouvrir(); });
      return;
    }
    p.innerHTML = '<div class="sp-scene" style="--c:' + q.col + '"><div class="sp-coffre tremble" style="--c:' + q.col + '">🎁</div><h3 style="color:' + q.col + '">Coffre ' + ['courant', 'rare', 'épique', 'légendaire'][r] + '</h3><div class="ligne-boutons centre"><button class="bouton principal" data-b="ouvrir">🎁 Ouvrir</button>' + (r < 3 ? '<button class="bouton" data-b="tenter">🎲 Tenter ' + ['rare', 'épique', 'légendaire'][r] + ' (' + CHANCES[r] + ' %)</button>' : '') + '</div>' + (r < 3 ? '<p class="sp-sous">Si ça rate : ' + CONSOLE[r] + ' éclats à la place de l’objet.</p>' : '<p class="sp-sous">Le plus haut niveau possible !</p>') + '</div>';
    clic(p, '[data-b]', (b) => {
      if (b.dataset.b === 'ouvrir') { D.enCours = null; main.o = donner(r); A.parle('ouvre', r); }
      else if (Math.random() * 100 < CHANCES[r]) { main.r++; D.enCours = main.r; if (main.r >= 2) D.sans = 0; A.parle('monte', main.r); }
      else { D.enCours = null; main.rate = CONSOLE[r]; main.o = null; D.eclats += main.rate; A.parle('rate'); }
      garder(); majBouton(); ouvrir();
    });
  }
  function fiche(c, x) {
    const v = visible(c, x), moi = A.aMoi(c, x), q = A.RARETES[x.r], b = [], n = c === 'f' ? R.fins[x.id] || 0 : c === 'u' ? R.unis[x.id] || 0 : 0, e = A.etoiles(n), retour = () => ouvrir('coll');
    let t = '<div class="sp-fiche" style="--c:' + q.col + '"><div class="sp-objet">' + (v ? x.sym : '🔒') + '</div><h2>' + (v ? x.nom + (A.dore(c, x) ? ' ✦ doré' : '') : 'À découvrir') + '</h2><p>' + NOMCAT[c] + ' · <b style="color:' + q.col + '">' + q.nom + '</b></p>';
    if (v && x.info) t += '<p>' + x.info + '</p>';
    if (v && c === 'f') t += '<p>Vue ' + n + ' fois · maîtrise ' + ('★'.repeat(e) + '☆'.repeat(3 - e)) + (e < 3 ? ' (prochaine étoile à ' + A.SEUILS[e] + ')' : '') + '</p>'; else if (v && c === 'u') t += '<p>Visité ' + n + ' fois.</p>';
    if (!v && !x.c) t += '<p>Tu l’as déjà : ' + (c === 'f' ? 'elle apparaîtra au hasard lors d’une prise.' : 'il apparaîtra au hasard au début d’une partie ou d’un problème.') + '</p>';
    if (!moi) { t += '<p>Dans les coffres, ou pour <b>' + PRIX[x.r] + ' 🔷</b> (tu en as ' + D.eclats + ').</p>'; if (D.eclats >= PRIX[x.r]) b.push({ texte: '🔷 Prendre (' + PRIX[x.r] + ')', classe: 'principal', action: () => { D.eclats -= PRIX[x.r]; R.coll[c + x.id] = 1; D.trouves++; garder(); A.parle('ouvre', x.r); fiche(c, x); } }); }
    if (v) {
      if (R.on && (c === 'm' || A.plateauActuel())) b.push({ texte: c === 'm' ? '▶ Écouter' : '▶ Voir', classe: 'principal', action: () => A.montrer(c, x.id) });
      b.push(R.choix[c] === x.id ? { texte: '🎲 Remettre au hasard', action: () => { delete R.choix[c]; garder(); if (c === 'm') A.musique(true); ouvrir('coll'); } } : { texte: '📌 Toujours celui-ci', action: () => { R.choix[c] = x.id; garder(); if (c !== 'f' && c !== 'g' && c !== 't') A.montrer(c, x.id); ouvrir('coll'); } });
    }
    b.push({ texte: '⟵ Retour', action: retour }); window.App.modale(t + '</div>', b);
  }
  function infos(k) {
    const T = {
      niveau: ['⭐ Niveau ' + niveau(D.xp), 'Tout ce que tu gagnes fait monter ton niveau. Chaque niveau donne 25 éclats, et tous les 5 niveaux un coffre épique ou mieux.</p><p>Objets trouvés : <b>' + D.trouves + '</b> · missions réussies : <b>' + D.reussies + '</b> · plus longue suite : <b>' + R.combo + '</b>'],
      eclats: ['🔷 Éclats', 'Ils servent à prendre l’objet de ton choix dans la collection : ' + PRIX.map((x, i) => x + ' (' + A.RARETES[i].nom + ')').join(', ') + '. Tu en gagnes avec les missions, les niveaux, les maîtrises et les tentatives ratées.'],
      jauge: ['🎁 Comment gagner un coffre', 'Prise : 6 à 14 · échec : 5 · roque : 8 · promotion : 15 · mat : 20 · victoire : 45 · partie finie : 20 · bon coup en problème : 4 à 10 · problème sans faute : 22 · mission : 60.</p><p>Chances : ' + TIRAGE.map((x, i) => A.RARETES[i].nom + ' ' + x + ' %').join(', ') + '. Épique ou mieux garanti dans ' + Math.max(1, 10 - D.sans) + ' coffre(s) au plus.']
    }[k];
    window.App.modale('<h2>' + T[0] + '</h2><p>' + T[1] + '</p>', [{ texte: '⟵ Retour', action: () => ouvrir() }]);
  }
  function majBouton() {
    document.querySelectorAll('.bouton-spectacle').forEach((b) => { b.style.setProperty('--j', R.on ? D.jauge / JAUGE * 100 + '%' : '0%'); if (R.on && D.coffres) b.dataset.coffres = D.coffres; else delete b.dataset.coffres; });
  }

  window.Collection = {
    init() {
      A = window.Spectacle.api; R = A.R;
      D = R.jeu = Object.assign({ xp: 0, jauge: 0, coffres: 2, eclats: 0, missions: [], reussies: 0, sans: 0, sur: 0, trouves: 0, pbs: [], derniere: null }, R.jeu || {});
      D.missions = D.missions.filter((m) => MISSIONS[m.id] && m.fait < m.but); while (D.missions.length < 3) D.missions.push(nouvelle(D.missions.map((m) => m.id)));
      majBouton();
    },
    ouvrir: () => { main = D.enCours != null ? { r: D.enCours } : null; ouvrir(D.coffres || main ? 'coffres' : onglet); }, coup, juste, partie, probleme, majBouton, eclats(n) { D.eclats += n; garder(); },
    _: { get D() { return D; }, rarete, donner, reste, CHANCES, CONSOLE }
  };
})();
