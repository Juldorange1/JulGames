/* Mode Spectacle : des animations différentes à chaque fois (facultatif, coupé au départ).
   - un UNIVERS tiré au hasard à chaque partie et à chaque problème (couleurs du plateau, décor vivant, particules) ;
   - une MISE EN SCÈNE tirée au hasard à chaque prise, des plus courantes aux légendaires ;
   - échec, roque, promotion, mat, suites de bons coups : chacun son effet ;
   - un album des découvertes.
   Jamais d'indice : les effets dépendent seulement de ce qui vient d'être joué, jamais de la valeur du coup.
   Tout est dessiné sur deux canevas (le décor derrière l'échiquier, les effets devant), sans rien bloquer. */
(function () {
  'use strict';
  const CLE = 'echecs.spectacle';
  const TAU = Math.PI * 2;
  const al = (a, b) => a + Math.random() * (b - a);
  const pris = (l) => l[Math.floor(Math.random() * l.length)];
  const borne = (x, a, b) => Math.max(a, Math.min(b, x));
  // la même couleur, transparente (un dégradé vers « noir transparent » salirait les bords en gris)
  const vide = (c) => (c[0] !== '#' ? 'rgba(255,255,255,0)' : (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c) + '00');
  const doux = (k) => 1 - Math.pow(1 - k, 3);

  // ---------- réglages et découvertes ----------
  let R;
  try { R = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { R = null; }
  R = Object.assign({ on: false, force: 1, fins: {}, unis: {}, combo: 0, coll: {}, choix: {}, son: { m: 6, e: 6 } }, R || {});
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(R)); } catch (e) { /* plein */ } };
  const FORCES = [0.45, 1, 1.7], NOMS_FORCE = ['Doux', 'Normal', 'Maximum'];

  // ---------- les univers ----------
  const UNIVERS = [
    { id: 'galaxie', sym: '🌌', nom: 'Galaxie', claire: '#b9aede', foncee: '#4b3d86', fond: ['#0a0620', '#1d1147', '#07041a'], cols: ['#b48cff', '#6fd3ff', '#ff8ad8', '#fff3c4'], part: 'etoile', mvt: 'scintille', decor: 'nebuleuse', visite: '🛸' },
    { id: 'cerisier', sym: '🌸', nom: 'Cerisiers', claire: '#f3d3dd', foncee: '#a5607c', fond: ['#3c1f3a', '#8a4a68', '#e2a2b4'], cols: ['#ffc4d8', '#ff9bbd', '#fff0f5', '#ffd9a8'], part: 'petale', mvt: 'tombe', decor: 'collines', visite: '🦋' },
    { id: 'ocean', sym: '🌊', nom: 'Grand bleu', claire: '#a9d8e6', foncee: '#25708f', fond: ['#0d6a8f', '#07395c', '#031427'], cols: ['#8ff0ff', '#4cc3ff', '#d8fbff', '#7dffcf'], part: 'bulle', mvt: 'monte', decor: 'rayons', visite: '🐬' },
    { id: 'volcan', sym: '🌋', nom: 'Volcan', claire: '#e3b99c', foncee: '#8a3b2b', fond: ['#1a0a0c', '#4a130d', '#b23a12'], cols: ['#ffb03a', '#ff5a1f', '#ffe08a', '#ff2e2e'], part: 'lueur', mvt: 'monte', decor: 'montagnes', visite: '🐉' },
    { id: 'neon', sym: '🌃', nom: 'Ville néon', claire: '#8fb6d9', foncee: '#3a2a6b', fond: ['#080414', '#1a0838', '#3a0a4e'], cols: ['#00f0ff', '#ff2bd6', '#faff4a', '#7a5cff'], part: 'carre', mvt: 'monte', decor: 'grille', visite: '🤖' },
    { id: 'aurore', sym: '❄', nom: 'Aurore polaire', claire: '#c9e6ea', foncee: '#3f6f86', fond: ['#04101f', '#0a2a3c', '#123f4a'], cols: ['#7dffc8', '#9be8ff', '#d6c6ff', '#ffffff'], part: 'flocon', mvt: 'tombe', decor: 'aurore', visite: '🦉' },
    { id: 'foret', sym: '🌿', nom: 'Forêt aux lucioles', claire: '#c9d9ae', foncee: '#4e7347', fond: ['#06140f', '#0e2b1c', '#16402a'], cols: ['#e9ff8a', '#a6ff7a', '#fff6b0', '#7dffb0'], part: 'lueur', mvt: 'flotte', decor: 'collines', visite: '🦊' },
    { id: 'palais', sym: '👑', nom: 'Palais d’or', claire: '#eedaa6', foncee: '#8f6a2c', fond: ['#1c1206', '#47300e', '#8a6420'], cols: ['#ffd76a', '#fff2c0', '#ffb52e', '#ffffff'], part: 'jeton', mvt: 'scintille', decor: 'rayons', visite: '🦚' },
    { id: 'bonbon', sym: '🍭', nom: 'Pays des bonbons', claire: '#fbd9ea', foncee: '#b0649f', fond: ['#7a3f8f', '#d977a8', '#ffc9a8'], cols: ['#ff7ac0', '#7ae7ff', '#fff27a', '#b9ff9a'], part: 'coeur', mvt: 'flotte', decor: 'collines', visite: '🦄' },
    { id: 'orage', sym: '⛈', nom: 'Grand orage', claire: '#b4bfd0', foncee: '#47566f', fond: ['#0b1018', '#232e40', '#3a4a60'], cols: ['#bcd8ff', '#8ab4ff', '#ffffff', '#ffe98a'], part: 'goutte', mvt: 'pluie', decor: 'nuages', visite: '🦅' },
    { id: 'cristal', sym: '💎', nom: 'Grotte de cristal', claire: '#c7cdf2', foncee: '#565aa6', fond: ['#0c0a24', '#25215a', '#4a3a8a'], cols: ['#9fb4ff', '#d9b8ff', '#8affea', '#ffffff'], part: 'losange', mvt: 'scintille', decor: 'cristaux', visite: '🦇' },
    { id: 'automne', sym: '🍂', nom: 'Vent d’automne', claire: '#ecd3a8', foncee: '#9a5f33', fond: ['#3a1f16', '#8a4a20', '#dd9a48'], cols: ['#ff9a3a', '#ffcf5a', '#d9502a', '#ffe9b0'], part: 'feuille', mvt: 'tombe', decor: 'montagnes', visite: '🐿' },
    // à débloquer dans les coffres (c : 1)
    { c: 1, r: 0, id: 'lanternes', sym: '🏮', nom: 'Fête des lanternes', claire: '#efcfa6', foncee: '#8c3f3a', fond: ['#0c0a22', '#2b1738', '#6b2a35'], cols: ['#ffb45a', '#ff6b4a', '#ffe3a0', '#ff9ac0'], part: 'g🏮', mvt: 'monte', decor: 'collines', visite: '🐉', mus: 'orient' },
    { c: 1, r: 0, id: 'recif', sym: '🐠', nom: 'Récif de corail', claire: '#bfe9dc', foncee: '#2f7f8a', fond: ['#1aa0b5', '#0c6a8c', '#083a5c'], cols: ['#ffb07a', '#7dfff0', '#ff8ab0', '#fff6b0'], part: 'bulle', mvt: 'monte', decor: 'coraux', visite: '🐢', mus: 'ocean' },
    { c: 1, r: 0, id: 'rouages', sym: '⚙', nom: 'Atelier des rouages', claire: '#e2c79c', foncee: '#7a5433', fond: ['#1a120c', '#3c2817', '#6a4526'], cols: ['#ffcf7a', '#d98e48', '#fff0cc', '#8fd0c8'], part: 'lueur', mvt: 'monte', decor: 'rouages', visite: '🚂', mus: 'palais' },
    { c: 1, r: 0, id: 'neige', sym: '🎄', nom: 'Nuit de Noël', claire: '#e3ecf2', foncee: '#4d7a68', fond: ['#0a1530', '#1c3357', '#4a6a90'], cols: ['#ffffff', '#ffd76a', '#ff6b6b', '#8affa6'], part: 'flocon', mvt: 'tombe', decor: 'sapins', visite: '🦌', mus: 'bonbon' },
    { c: 1, r: 1, id: 'manoir', sym: '👻', nom: 'Manoir hanté', claire: '#c2bcd6', foncee: '#54436e', fond: ['#0b0716', '#251639', '#45305c'], cols: ['#b58aff', '#9dffb0', '#ffb04a', '#e8e0ff'], part: 'g👻', mvt: 'flotte', decor: 'manoir', visite: '🦇', mus: 'orage' },
    { c: 1, r: 1, id: 'saturne', sym: '🪐', nom: 'Anneaux de Saturne', claire: '#e6d2b0', foncee: '#6b5a86', fond: ['#05040f', '#171230', '#33234a'], cols: ['#ffd9a0', '#c7a6ff', '#9fe0ff', '#ffffff'], part: 'etoile', mvt: 'scintille', decor: 'planete', visite: '🚀', mus: 'galaxie' },
    { c: 1, r: 1, id: 'code', sym: '💻', nom: 'Pluie de code', claire: '#a9d8b4', foncee: '#22603c', fond: ['#020805', '#04180c', '#083018'], cols: ['#5aff8a', '#b6ffce', '#2ad66a', '#e8fff0'], part: 'chiffre', mvt: 'pluie', decor: 'grille', visite: '🤖', mus: 'bit8' },
    { c: 1, r: 1, id: 'arcs', sym: '🌈', nom: 'Après la pluie', claire: '#e6f0f5', foncee: '#6a90c4', fond: ['#5aa9e6', '#9fd0f0', '#f6e3c5'], cols: ['#ff7a7a', '#ffd45a', '#7ae08a', '#7ab8ff'], part: 'bulle', mvt: 'flotte', decor: 'arc', visite: '🦜', mus: 'cerisier' },
    { c: 1, r: 2, id: 'vitrail', sym: '⛪', nom: 'Cathédrale de verre', claire: '#e8ddc6', foncee: '#5d5290', fond: ['#0c0a1a', '#1e1836', '#2c2148'], cols: ['#ff6a7a', '#5ab8ff', '#ffd45a', '#a87aff'], part: 'losange', mvt: 'scintille', decor: 'vitrail', visite: '🕊', mus: 'choeur' },
    { c: 1, r: 2, id: 'estampe', sym: '🖌', nom: 'Estampe', claire: '#f0e6d0', foncee: '#8a8378', fond: ['#efe4cc', '#e6d6b8', '#d6c09a'], cols: ['#c8392e', '#3a3632', '#7a7268', '#d98a5a'], part: 'petale', mvt: 'tombe', decor: 'estampe', visite: '🐅', mus: 'orient' },
    { c: 1, r: 3, id: 'eclipse', sym: '🌑', nom: 'Éclipse éternelle', claire: '#dcc7a2', foncee: '#5a3544', fond: ['#020207', '#150a16', '#4a1c1c'], cols: ['#ffcf7a', '#ff8a3a', '#fff6dc', '#ff5a5a'], part: 'lueur', mvt: 'monte', decor: 'eclipse', visite: '🐦‍🔥', mus: 'volcan' },
    { c: 1, r: 3, id: 'olympe', sym: '🏛', nom: 'Palais des nuages', claire: '#fbf3dc', foncee: '#b0925c', fond: ['#7fb4e8', '#f3d9c0', '#fff1d6'], cols: ['#fff2b8', '#ffd76a', '#ffffff', '#ffc4a0'], part: 'plume', mvt: 'tombe', decor: 'colonnes', visite: '🦄', mus: 'choeur' }
  ];
  UNIVERS.push(...window.Tresors.univers); // le grand coffre (js/tresors.js)
  for (const u of UNIVERS) u.r = u.r || 0;
  const UNI = Object.fromEntries(UNIVERS.map((u) => [u.id, u]));

  // ---------- raretés et mises en scène des prises ----------
  const RARETES = [{ nom: 'courante', poids: 60, col: '#dfe6f2' }, { nom: 'rare', poids: 27, col: '#6fc3ff' }, { nom: 'épique', poids: 10, col: '#d08bff' }, { nom: 'légendaire', poids: 3, col: '#ffcf4a' }, { nom: 'mythique', poids: 0, col: '#ff6ad0' }];

  // ---------- canevas ----------
  let av = null, cx = null, fo = null, fx = null, dpr = 1;
  let plat = null, uni = UNIVERS[0], parts = [], actes = [], amb = [], dernieres = [], dernFins = [];
  let boucle = 0, tPrec = 0, secousse = 0, lent = 1, visiteur = null, decorImg = null, combo = {}, trembleEl = null, img2 = 0;
  const cache = {};

  function creer() {
    if (av) return;
    av = document.createElement('canvas'); av.className = 'sp-devant'; document.body.appendChild(av); cx = av.getContext('2d');
    fo = document.createElement('canvas'); fo.className = 'sp-fond'; fx = fo.getContext('2d');
    window.addEventListener('resize', () => { if (R.on) setTimeout(tailler, 60); });
  }
  function tailler() {
    if (!av) return;
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    av.width = Math.round(innerWidth * dpr); av.height = Math.round(innerHeight * dpr);
    const z = fo.parentElement;
    if (z) { const r = z.getBoundingClientRect(); fo.width = Math.max(1, Math.round(r.width)); fo.height = Math.max(1, Math.round(r.height)); peindreDecor(); semer(); }
  }
  const F = () => FORCES[R.force] * lent;

  // petites images toutes prêtes (beaucoup plus rapide que de redessiner chaque forme)
  function image(type, col) {
    const cle = type + col;
    if (cache[cle]) return cache[cle];
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.translate(32, 32); g.fillStyle = col; g.strokeStyle = col;
    const halo = (r, a) => { const d = g.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, col); d.addColorStop(1, vide(col)); g.globalAlpha = a; g.fillStyle = d; g.fillRect(-32, -32, 64, 64); g.globalAlpha = 1; g.fillStyle = col; };
    if (type === 'lueur') { halo(31, 1); g.fillStyle = '#fff'; g.globalAlpha = 0.85; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill(); }
    else if (type === 'etoile') { halo(30, 0.45); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4.5 : 25; g.lineTo(Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r); } g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); }
    else if (type === 'petale') { const d = g.createLinearGradient(0, -24, 0, 24); d.addColorStop(0, '#fff'); d.addColorStop(0.5, col); g.fillStyle = d; g.beginPath(); g.moveTo(0, 25); g.bezierCurveTo(-26, 4, -15, -24, -3, -21); g.lineTo(0, -15); g.lineTo(3, -21); g.bezierCurveTo(15, -24, 26, 4, 0, 25); g.fill(); }
    else if (type === 'feuille') { g.beginPath(); g.moveTo(0, -27); g.bezierCurveTo(20, -14, 19, 10, 0, 23); g.bezierCurveTo(-19, 10, -20, -14, 0, -27); g.fill(); g.strokeStyle = 'rgba(70,25,0,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 31); for (let y = -10; y < 16; y += 8) { g.moveTo(0, y + 5); g.lineTo(-10, y - 3); g.moveTo(0, y + 5); g.lineTo(10, y - 3); } g.stroke(); }
    else if (type === 'bulle') { const d = g.createRadialGradient(-8, -9, 2, 0, 0, 25); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(0.5, 'rgba(255,255,255,.04)'); d.addColorStop(1, col); g.fillStyle = d; g.globalAlpha = 0.8; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-9, -11, 6, 3.5, -0.7, 0, TAU); g.fill(); }
    else if (type === 'flocon') { g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6, c1 = Math.cos(a), s1 = Math.sin(a); g.moveTo(0, 0); g.lineTo(c1 * 26, s1 * 26); for (const s of [-0.5, 0.5]) { g.moveTo(c1 * 15, s1 * 15); g.lineTo(c1 * 15 + Math.cos(a + s) * 9, s1 * 15 + Math.sin(a + s) * 9); } } g.stroke(); }
    else if (type === 'jeton') { const d = g.createLinearGradient(-20, -20, 20, 20); d.addColorStop(0, '#fff'); d.addColorStop(0.35, col); d.addColorStop(1, '#a8741a'); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 23, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,70,0,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.stroke(); }
    else if (type === 'coeur') { g.beginPath(); g.moveTo(0, 23); g.bezierCurveTo(-36, -4, -19, -29, 0, -11); g.bezierCurveTo(19, -29, 36, -4, 0, 23); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-11, -9, 5, 3, -0.7, 0, TAU); g.fill(); }
    else if (type === 'losange') { const p = [[0, -27], [16, -4], [0, 27], [-16, -4]]; for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; g.globalAlpha = [0.95, 0.5, 0.7, 1][i]; g.beginPath(); g.moveTo(0, -4); g.lineTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.fill(); } }
    else if (type[0] === 'g' && type !== 'goutte') { g.font = '44px "Segoe UI Emoji", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(type.slice(1), 0, 3); }
    else if (type === 'chiffre') { g.font = '900 30px Consolas, monospace'; g.textAlign = 'center'; for (let i = 0; i < 2; i++) { g.globalAlpha = i ? 1 : 0.4; g.fillText(pris([...'♔♕♖♗♘♙0123456789']), 0, i * 28 - 4); } }
    else if (type === 'plume') { g.beginPath(); g.moveTo(0, -28); g.bezierCurveTo(17, -12, 13, 12, 1, 22); g.bezierCurveTo(-13, 12, -13, -14, 0, -28); g.globalAlpha = 0.9; g.fill(); g.globalAlpha = 1; g.strokeStyle = 'rgba(120,90,40,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -24); g.lineTo(1, 31); g.stroke(); }
    else if (type === 'goutte') { const d = g.createLinearGradient(0, -30, 0, 30); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(1, col); g.fillStyle = d; g.fillRect(-2, -30, 4, 60); }
    else { halo(30, 0.35); g.fillRect(-13, -13, 26, 26); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-13, -13, 26, 6); } // carre
    return (cache[cle] = c);
  }
  function imgPiece(l) {
    const cle = 'P' + l;
    if (!cache[cle]) { const i = new Image(); i.src = window.Pieces.image(l === l.toUpperCase() ? 'w' : 'b', l.toLowerCase()); cache[cle] = i; }
    return cache[cle];
  }

  // ---------- particules et actes ----------
  let bonus = 1; // les mises en scène maîtrisées (étoiles) ont plus de particules
  function jet(x, y, n, o) {
    n = Math.round(n * F() * bonus);
    for (let i = 0; i < n && parts.length < 1500; i++) {
      const a = o.a != null ? o.a + al(-1, 1) * (o.ouv == null ? 0.4 : o.ouv) : al(0, TAU), v = al(o.v0 || 40, o.v1 || 260);
      parts.push({
        x: x + al(-1, 1) * (o.large || 0), y: y + al(-1, 1) * (o.haut != null ? o.haut : o.large || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.saut || 0),
        g: o.g == null ? 260 : o.g, fr: o.fr == null ? 1.6 : o.fr, r: al(o.r0 || 4, o.r1 || 11), rot: al(0, TAU), vr: al(-7, 7), t: -(o.delai || 0) * Math.random(), vie: al(o.vie0 || 0.5, o.vie1 || 1.2),
        im: image(o.type || uni.part, o.col || pris(o.cols || uni.cols)), add: !!o.add, flip: !!o.flip, sol: o.sol || 0
      });
    }
    lancer();
  }
  // acte : f(k de 0 à 1, secondes écoulées, dt) ; avant = dessous les particules
  function acte(duree, f, o) { actes.push(Object.assign({ t: -((o && o.delai) || 0), d: duree, f }, o)); lancer(); }
  const plusTard = (s, f) => acte(0.01, () => {}, { delai: s, debut: f });
  function trembler(p) { if (R.force) secousse = Math.max(secousse, p * (R.force === 2 ? 1.3 : 1)); }

  function onde(x, y, r, col, o) {
    o = o || {};
    acte(o.d || 0.6, (k) => {
      const e = doux(k);
      cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = col;
      for (const [l, a] of [[0.16, 0.22], [0.05, 0.9]]) { cx.globalAlpha = a * (1 - k); cx.lineWidth = Math.max(1, r * l * (1 - k)); cx.beginPath(); cx.ellipse(x, y, r * e, r * e * (o.plat || 1), 0, 0, TAU); cx.stroke(); }
    }, { delai: o.delai });
  }
  function halo(x, y, r, col, d, delai) {
    const i = image('lueur', col);
    acte(d || 0.5, (k) => { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = (1 - k) * 0.9; const s = r * (0.6 + 0.8 * doux(k)); cx.drawImage(i, x - s, y - s, 2 * s, 2 * s); }, { delai });
  }
  function voile(col, a, d) { const r = cadre(); acte(d, (k) => { cx.globalAlpha = a * Math.sin(Math.PI * k); cx.fillStyle = col; cx.fillRect(r.left, r.top, r.width, r.height); }, { dessous: true }); }
  // les cases s'allument en cercle autour d'un point, comme une vague
  function vague(x, y, col, d) {
    const r = cadre(), t = r.width / 8;
    acte(d || 0.9, (k) => {
      cx.globalCompositeOperation = 'lighter'; cx.fillStyle = col;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        const X = r.left + i * t, Y = r.top + j * t, D = Math.hypot(X + t / 2 - x, Y + t / 2 - y) / t, a = 1 - Math.abs(D - k * 11) / 1.6;
        if (a > 0) { cx.globalAlpha = a * 0.42 * (1 - k); const m = t * 0.06; cx.fillRect(X + m, Y + m, t - 2 * m, t - 2 * m); }
      }
    }, { dessous: true });
  }
  function chemin(x0, y0, x1, y1, ecart) {
    let p = [[x0, y0], [x1, y1]];
    for (let e = ecart; e > 2; e /= 2) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { q.push([(p[i - 1][0] + p[i][0]) / 2 + al(-e, e), (p[i - 1][1] + p[i][1]) / 2 + al(-e, e)], p[i]); } p = q; }
    return p;
  }
  function eclair(x0, y0, x1, y1, col, d, delai) {
    const ecart = Math.hypot(x1 - x0, y1 - y0) * 0.16, c = [chemin(x0, y0, x1, y1, ecart)];
    for (let i = 0; i < 4; i++) { const p = c[0][Math.floor(al(0.2, 0.8) * c[0].length)]; c.push(chemin(p[0], p[1], p[0] + al(-1, 1) * ecart * 2.4, p[1] + al(0.4, 1.6) * ecart * 1.5, ecart * 0.4)); }
    acte(d || 0.45, (k) => {
      cx.globalCompositeOperation = 'lighter'; cx.lineJoin = 'round';
      const a = (1 - k) * (0.75 + 0.25 * Math.sin(k * 22));
      c.forEach((p, i) => { for (const [l, co, b] of [[i ? 7 : 13, col, 0.25], [i ? 2 : 4, '#fff', 1]]) { cx.globalAlpha = a * b; cx.lineWidth = l; cx.strokeStyle = co; cx.beginPath(); p.forEach((q) => cx.lineTo(q[0], q[1])); cx.stroke(); } });
    }, { delai });
  }
  // grand texte, lettre par lettre
  function texte(t, o) {
    o = o || {};
    const r = cadre(); let y = r.top + r.height * (o.y == null ? 0.4 : o.y); const c1 = o.c1 || uni.cols[0], c2 = o.c2 || uni.cols[uni.cols.length - 1];
    let T = o.taille || r.width * 0.12;
    cx.save(); cx.font = '900 ' + T + 'px "Segoe UI", system-ui, sans-serif';
    const larg = cx.measureText(t).width; if (larg > r.width * 0.92) T *= r.width * 0.92 / larg;
    T = Math.max(18, T); cx.font = '900 ' + T + 'px "Segoe UI", system-ui, sans-serif';
    const L = [...t], w = L.map((l) => cx.measureText(l).width), tot = w.reduce((a, b) => a + b, 0); cx.restore();
    // un autre texte est déjà là : on se met en dessous (ou au-dessus s'il n'y a plus de place)
    const libre = (Y) => !actes.some((a) => a.texte && a.t < a.d && Math.abs(a.y - Y) < (a.T + T) * 0.62);
    for (const q of [0, 1, -1, 2, -2, 3, -3]) { const Y = y + q * T * 1.25; if (Y > r.top + T * 0.6 && Y < r.bottom - T * 0.6 && libre(Y)) { y = Y; break; } }
    acte(o.d || 1.5, (k, s) => {
      let x = r.left + r.width / 2 - tot / 2;
      cx.font = '900 ' + T + 'px "Segoe UI", system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
      const sortie = k > 0.78 ? (k - 0.78) / 0.22 : 0;
      L.forEach((l, i) => {
        const e = borne((s - i * 0.035) / 0.28, 0, 1), rebond = e < 1 ? 1 + 1.5 * Math.pow(1 - e, 2) : 1 + Math.sin(s * 5 + i * 0.5) * 0.02;
        cx.save(); cx.globalAlpha = Math.min(1, e * 2) * (1 - sortie); cx.translate(x + w[i] / 2, y - sortie * 26 + Math.sin(s * 3.2 + i * 0.45) * T * 0.035); cx.scale(rebond, rebond);
        cx.strokeStyle = 'rgba(10,8,20,.88)'; cx.lineWidth = Math.max(4, T * 0.17); cx.strokeText(l, 0, 0);
        const g = cx.createLinearGradient(0, -T * 0.45, 0, T * 0.45); g.addColorStop(0, '#fff'); g.addColorStop(0.45, c1); g.addColorStop(1, c2); cx.fillStyle = g; cx.fillText(l, 0, 0); cx.restore();
        x += w[i];
      });
    }, { delai: o.delai, texte: true, y, T });
  }

  // ---------- la pièce prise, mise en morceaux ----------
  const dessinePiece = (c, k) => { const s = c.t * (k || 1); cx.drawImage(c.im, c.x - s / 2, c.y - s / 2, s, s); };
  // vrais morceaux de l'image, qui tournent en volume, tombent et rebondissent
  function morceaux(c, o) {
    o = o || {};
    const n = o.n || 5, t = c.t, P = [], bas = cadre().bottom;
    for (let i = 0; i <= n; i++) { P.push([]); for (let j = 0; j <= n; j++) P[i].push([(i / n - 0.5 + (i && i < n ? al(-0.07, 0.07) : 0)) * t, (j / n - 0.5 + (j && j < n ? al(-0.07, 0.07) : 0)) * t]); }
    const M = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const tri of [[P[i][j], P[i + 1][j], P[i][j + 1]], [P[i + 1][j + 1], P[i + 1][j], P[i][j + 1]]]) {
      const gx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, gy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, a = Math.atan2(gy, gx) + al(-0.5, 0.5), v = t * al(1.5, 5) * (o.v || 1);
      M.push({ tri: tri.map((p) => [p[0] - gx, p[1] - gy]), gx, gy, x: c.x + gx, y: c.y + gy, vx: Math.cos(a) * v + (c.dx || 0) * t * 2.2, vy: Math.sin(a) * v - t * 2 + (c.dy || 0) * t * 1.5, r: 0, vr: al(-9, 9), b: al(0, TAU), vb: al(-12, 12), z: 1, vz: al(-0.3, 0.9) });
    }
    acte(o.d || 1.25, (k, s, dt) => {
      for (const m of M) {
        m.vy += t * 15 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.r += m.vr * dt; m.b += m.vb * dt; m.z += m.vz * dt;
        if (m.y > bas && m.vy > 0) { m.y = bas; m.vy *= -0.42; m.vx *= 0.7; m.vr *= 0.6; }
        const f = Math.cos(m.b);
        cx.save(); cx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; cx.translate(m.x, m.y); cx.rotate(m.r); cx.scale((0.18 + 0.82 * Math.abs(f)) * m.z, m.z);
        cx.beginPath(); m.tri.forEach((p) => cx.lineTo(p[0], p[1])); cx.closePath();
        if (o.glace) { cx.fillStyle = f > 0 ? 'rgba(170,230,255,.75)' : 'rgba(110,180,230,.65)'; cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 1; cx.stroke(); }
        cx.clip(); cx.globalAlpha *= o.glace ? 0.7 : 1; cx.drawImage(c.im, -m.gx - t / 2, -m.gy - t / 2, t, t);
        if (f < 0) { cx.fillStyle = 'rgba(0,0,0,.35)'; cx.globalCompositeOperation = 'source-atop'; }
        cx.restore();
      }
    }, { delai: o.delai });
  }
  function pixelsDe(c, n) {
    const o = document.createElement('canvas'); o.width = o.height = n; const g = o.getContext('2d', { willReadFrequently: true }), out = [];
    try { g.drawImage(c.im, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = 4 * (y * n + x); if (d[i + 3] > 90) out.push({ i: x, j: y, x: c.x + ((x + 0.5) / n - 0.5) * c.t, y: c.y + ((y + 0.5) / n - 0.5) * c.t, col: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')' }); } } catch (e) { /* rien */ }
    return out;
  }
  // la pièce part en poussière, emportée par le vent
  function poussiere(c, o) {
    o = o || {};
    const P = pixelsDe(c, 30), t = c.t, vent = o.vent || (Math.random() < 0.5 ? -1 : 1), cote = t / 30 * 1.15;
    for (const p of P) { p.t = (vent > 0 ? p.i : 29 - p.i) / 30 * 0.55 + al(0, 0.12) + (o.haut ? p.j / 60 : 0); p.vx = vent * t * al(0.7, 3.2); p.vy = -t * al(0.1, 1.7); p.ph = al(0, TAU); p.lum = Math.random() < 0.13 ? pris(uni.cols) : null; }
    acte(1.5, (k, s, dt) => {
      for (const p of P) {
        const a = s - p.t; let al1 = 1, sz = cote;
        if (a > 0) { p.x += p.vx * dt * Math.min(1, a * 3); p.y += (p.vy + Math.sin(a * 9 + p.ph) * t * 0.5) * dt * Math.min(1, a * 3); al1 = Math.max(0, 1 - a / 0.85); sz *= 1 - a * 0.4; }
        if (al1 <= 0) continue;
        cx.globalAlpha = al1; cx.fillStyle = (a > 0 && (p.lum || (o.braise && a < 0.25 ? '#ff8a2a' : null))) || (o.cendre ? '#3a3433' : p.col); cx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
      }
    }, { delai: o.delai });
  }

  const FINS = [
    // --- courantes
    { id: 'brisure', r: 0, sym: '🔨', nom: 'Brisure', info: 'La pièce vole en vrais morceaux qui tournent, tombent et rebondissent.', f(c) { morceaux(c); onde(c.x, c.y, c.t * 1.5, '#fff'); jet(c.x, c.y, 16, { v1: c.t * 5 }); trembler(5); } },
    { id: 'poussiere', r: 0, sym: '🍃', nom: 'Poussière d’étoiles', info: 'Grain par grain, le vent emporte la pièce.', f(c) { poussiere(c); jet(c.x, c.y, 14, { type: 'lueur', g: -40, v1: c.t * 2, add: true, delai: 0.5 }); } },
    { id: 'sabre', r: 0, sym: '⚔', nom: 'Coup de sabre', info: 'Un trait de lumière, et la pièce glisse en deux.', f(c) {
      const a = al(-0.9, -0.3) + (Math.random() < 0.5 ? 0 : Math.PI / 2), L = c.t * 1.9, u = Math.cos(a), v = Math.sin(a);
      acte(0.32, (k) => { const e = doux(Math.min(1, k * 2.2)); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 - k; cx.lineCap = 'round'; for (const [l, co] of [[c.t * 0.16, uni.cols[0]], [c.t * 0.045, '#fff']]) { cx.strokeStyle = co; cx.lineWidth = l * (1 - k); cx.beginPath(); cx.moveTo(c.x - u * L, c.y - v * L); cx.lineTo(c.x - u * L + u * 2 * L * e, c.y - v * L + v * 2 * L * e); cx.stroke(); } });
      acte(0.95, (k, s) => { const e = Math.max(0, s - 0.12); for (const q of [-1, 1]) { cx.save(); cx.globalAlpha = k > 0.5 ? 2 - 2 * k : 1; cx.translate(c.x + q * (-v) * e * c.t * 0.9 + q * u * e * c.t * 0.5, c.y + q * u * e * c.t * 0.9 + e * e * c.t * 2.4); cx.rotate(q * e * 0.55); cx.beginPath(); const W = c.t; cx.moveTo(-u * W, -v * W); cx.lineTo(u * W, v * W); cx.lineTo(u * W - q * v * W, v * W + q * u * W); cx.lineTo(-u * W - q * v * W, -v * W + q * u * W); cx.closePath(); cx.clip(); cx.drawImage(c.im, -W / 2, -W / 2, W, W); cx.restore(); } });
      jet(c.x, c.y, 18, { a, ouv: 0.25, v0: c.t * 3, v1: c.t * 9, type: 'lueur', r0: 2, r1: 6, add: true, vie1: 0.6 }); trembler(4); } },
    { id: 'brasier', r: 0, sym: '🔥', nom: 'Brasier', info: 'Les flammes la dévorent du pied à la tête.', f(c) {
      acte(0.9, (k) => { cx.save(); cx.beginPath(); const h = c.t * (1 - k * 1.1); cx.rect(c.x - c.t / 2, c.y - c.t / 2, c.t, Math.max(0, h)); cx.clip(); dessinePiece(c); cx.globalCompositeOperation = 'source-atop'; cx.restore(); });
      for (let i = 0; i < 6; i++) plusTard(i * 0.13, () => jet(c.x, c.y + c.t * (0.4 - i * 0.14), 13, { type: 'lueur', cols: ['#ffb03a', '#ff5a1f', '#ffe08a'], a: -Math.PI / 2, ouv: 0.5, v0: c.t, v1: c.t * 3.4, g: -120, large: c.t * 0.3, haut: 3, r0: 7, r1: 17, vie0: 0.25, vie1: 0.7, add: true })); } },
    { id: 'choc', r: 0, sym: '💥', nom: 'Onde de choc', info: 'L’impact fait onduler tout l’échiquier.', f(c) { vague(c.x, c.y, uni.cols[0], 1); onde(c.x, c.y, c.t * 3.4, uni.cols[1], { d: 0.8 }); onde(c.x, c.y, c.t * 2, '#fff', { delai: 0.08 }); const a = Math.atan2(c.dy || -1, c.dx || al(-1, 1)); acte(0.8, (k, s) => { cx.save(); cx.globalAlpha = 1 - k; cx.translate(c.x + Math.cos(a) * s * c.t * 6, c.y + Math.sin(a) * s * c.t * 6 - s * c.t * 2 + s * s * c.t * 6); cx.rotate(s * 13); const z = c.t * (1 + k * 0.5); cx.drawImage(c.im, -z / 2, -z / 2, z, z); cx.restore(); }); jet(c.x, c.y, 20, { v0: c.t * 2, v1: c.t * 6 }); trembler(7); } },
    { id: 'fete', r: 0, sym: '🎉', nom: 'Surprise', info: 'Pouf ! Une pluie de confettis à sa place.', f(c) { acte(0.22, (k) => { cx.globalAlpha = 1 - k; dessinePiece(c, 1 + k * 0.9); }); for (const ty of ['carre', uni.part, 'etoile']) jet(c.x, c.y, 17, { type: ty, cols: ['#ff5d6c', '#ffd24a', '#5ad17a', '#4aa8ff', '#c77aff'], v0: c.t * 2, v1: c.t * 7, saut: c.t * 2, g: c.t * 9, fr: 2, vie0: 0.9, vie1: 1.6, flip: true }); halo(c.x, c.y, c.t, '#fff3c0'); } },
    // --- rares
    { id: 'foudre', r: 1, sym: '⚡', nom: 'Foudre', info: 'Le ciel tombe sur la pièce, il n’en reste que des cendres.', f(c) { const y = cadre().top - 30; eclair(c.x + al(-150, 150), y, c.x, c.y, '#8ab4ff', 0.5); eclair(c.x + al(-150, 150), y, c.x, c.y, '#bcd8ff', 0.35, 0.16); voile('#dbe8ff', 0.25, 0.4); poussiere(c, { cendre: true, delai: 0.1 }); halo(c.x, c.y, c.t * 2, '#8ab4ff'); jet(c.x, c.y, 26, { type: 'lueur', cols: ['#fff', '#8ab4ff'], v0: c.t * 2, v1: c.t * 8, r0: 2, r1: 6, g: c.t * 8, add: true, vie1: 0.8 }); trembler(8); } },
    { id: 'gel', r: 1, sym: '🧊', nom: 'Gel', info: 'Prise dans la glace, puis brisée net.', f(c) {
      const pics = Array.from({ length: 9 }, (x, i) => [i * TAU / 9 + al(-0.2, 0.2), al(0.45, 0.85)]);
      acte(0.6, (k) => { const e = doux(Math.min(1, k * 1.6)); dessinePiece(c); for (const [a, l] of pics) { const L = l * c.t * e, w = 0.16; cx.globalAlpha = 0.75; const g = cx.createLinearGradient(c.x, c.y, c.x + Math.cos(a) * L, c.y + Math.sin(a) * L); g.addColorStop(0, 'rgba(120,200,255,.2)'); g.addColorStop(1, '#fff'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(c.x + Math.cos(a) * L, c.y + Math.sin(a) * L); cx.lineTo(c.x + Math.cos(a + w * 3) * c.t * 0.26, c.y + Math.sin(a + w * 3) * c.t * 0.26); cx.lineTo(c.x + Math.cos(a - w * 3) * c.t * 0.26, c.y + Math.sin(a - w * 3) * c.t * 0.26); cx.fill(); } cx.globalAlpha = 0.45 * e; cx.fillStyle = '#9fe0ff'; cx.beginPath(); cx.arc(c.x, c.y, c.t * 0.46, 0, TAU); cx.fill(); });
      morceaux(c, { glace: true, delai: 0.6, n: 4, v: 1.3 }); plusTard(0.6, () => { jet(c.x, c.y, 30, { type: 'flocon', cols: ['#fff', '#bfeaff'], v1: c.t * 5, r0: 4, r1: 10 }); onde(c.x, c.y, c.t * 1.9, '#9fe0ff'); trembler(6); }); } },
    { id: 'trounoir', r: 1, sym: '🕳', nom: 'Trou noir', info: 'Tout tourne, tout s’étire, tout disparaît.', f(c) {
      acte(1, (k) => { const e = k * k, R0 = c.t * 0.62 * Math.sin(Math.PI * Math.min(1, k * 1.15)); cx.save(); cx.translate(c.x, c.y); cx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const a = i * 2.4 + k * 15, r = R0 * (0.75 + (i % 7) / 5); cx.globalAlpha = 0.6; cx.strokeStyle = uni.cols[i % uni.cols.length]; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(0, 0, r, r * 0.5, -0.4, a, a + 1); cx.stroke(); } cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.fillStyle = '#05030c'; cx.beginPath(); cx.arc(0, 0, Math.max(0, R0 * 0.55), 0, TAU); cx.fill(); cx.rotate(e * 14); cx.scale(Math.max(0.01, 1 - e), Math.max(0.01, 1 - e * 0.85)); cx.globalAlpha = 1 - e; cx.drawImage(c.im, -c.t / 2, -c.t / 2, c.t, c.t); cx.restore(); });
      plusTard(0.95, () => { onde(c.x, c.y, c.t * 2.4, uni.cols[0]); halo(c.x, c.y, c.t * 1.4, '#fff', 0.35); jet(c.x, c.y, 26, { type: 'lueur', v0: c.t * 3, v1: c.t * 6, g: 0, add: true }); trembler(5); }); } },
    { id: 'pixels', r: 1, sym: '👾', nom: 'Jeu rétro', info: 'Elle se décompose en gros cubes, comme dans un vieux jeu.', f(c) {
      const n = 8, B = [], bas = c.y + c.t / 2, net = document.createElement('canvas'); net.width = net.height = 96; net.getContext('2d').drawImage(c.im, 0, 0, 96, 96); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) B.push({ i, j, x: c.x + (i / n - 0.5) * c.t, y: c.y + (j / n - 0.5) * c.t, vy: -c.t * al(0, 2), vx: al(-1, 1) * c.t * 1.5, t: (n - j) * 0.045 + al(0, 0.08) });
      acte(1.3, (k, s, dt) => { cx.imageSmoothingEnabled = false; const q = c.t / n; for (const b of B) { if (s > b.t) { b.vy += c.t * 16 * dt; b.y += b.vy * dt; b.x += b.vx * dt; if (b.y > bas - q && b.vy > 0) { b.y = bas - q; b.vy *= -0.5; } } cx.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1; cx.drawImage(net, b.i * 12, b.j * 12, 12, 12, b.x, b.y, q + 0.5, q + 0.5); } cx.imageSmoothingEnabled = true; });
      texte('+' + ({ p: 100, n: 300, b: 300, r: 500, q: 900 }[c.l.toLowerCase()] || 100), { taille: c.t * 0.5, y: (c.y - cadre().top) / cadre().height - 0.07, d: 0.9, c1: '#faff4a', c2: '#ff2bd6' }); } },
    { id: 'bulle', r: 1, sym: '🫧', nom: 'Bulle', info: 'Elle s’envole dans une bulle… qui éclate.', f(c) {
      const b = image('bulle', uni.cols[0]); acte(1.25, (k, s) => { const e = doux(Math.min(1, k * 3)), y = c.y - s * s * c.t * 1.1, x = c.x + Math.sin(s * 6) * c.t * 0.12, z = c.t * 0.95 * e; cx.drawImage(c.im, x - z * 0.36, y - z * 0.36, z * 0.72, z * 0.72); const w = 1 + Math.sin(s * 11) * 0.04; cx.drawImage(b, x - z * 0.85 * w, y - z * 0.85 / w, z * 1.7 * w, z * 1.7 / w); });
      plusTard(1.25, () => { const y = c.y - 1.56 * c.t * 1.1; onde(c.x, y, c.t, '#fff', { d: 0.3 }); jet(c.x, y, 26, { type: 'bulle', v1: c.t * 3, g: -60, r0: 3, r1: 11 }); }); } },
    // --- épiques
    { id: 'meteore', r: 2, sym: '☄', nom: 'Météore', info: 'Un rocher en feu traverse le ciel et creuse la case.', f(c) {
      const s0 = Math.random() < 0.5 ? -1 : 1, D = cadre().height * 0.95, X = c.x + s0 * D * 0.7, Y = c.y - D;
      acte(0.5, (k) => { dessinePiece(c); const e = k * k, x = X + (c.x - X) * e, y = Y + (c.y - Y) * e; for (let i = 0; i < 3; i++) parts.push({ x: x + al(-9, 9), y: y + al(-9, 9), vx: al(-50, 50), vy: al(-90, 10), g: -60, fr: 1, r: al(13, 30), rot: 0, vr: 0, t: 0, vie: al(0.25, 0.6), im: image('lueur', pris(['#ff5a1f', '#ffb03a', '#ffe08a'])), add: true }); cx.fillStyle = '#4a2a1c'; cx.beginPath(); cx.arc(x, y, c.t * 0.27, 0, TAU); cx.fill(); const g = image('lueur', '#ffd27a'); cx.globalCompositeOperation = 'lighter'; cx.drawImage(g, x - c.t * 0.7, y - c.t * 0.7, c.t * 1.4, c.t * 1.4); });
      const F1 = Array.from({ length: 9 }, () => { const a = al(0, TAU), l = al(0.8, 1.9) * c.t; return chemin(c.x, c.y, c.x + Math.cos(a) * l, c.y + Math.sin(a) * l, c.t * 0.16); });
      acte(1.7, (k) => { cx.globalAlpha = (1 - k) * 0.85; for (const [l, co] of [[6, '#ff6a1f'], [2.5, '#180a06']]) { cx.strokeStyle = co; cx.lineWidth = l; for (const p of F1) { cx.beginPath(); p.forEach((q) => cx.lineTo(q[0], q[1])); cx.stroke(); } } }, { delai: 0.5, dessous: true });
      plusTard(0.5, () => { morceaux(c, { v: 1.7 }); voile('#ffce8a', 0.33, 0.5); onde(c.x, c.y, c.t * 3.6, '#ffb03a', { d: 0.9 }); vague(c.x, c.y, '#ff7a2a', 1); jet(c.x, c.y, 60, { type: 'lueur', cols: ['#ffb03a', '#ff5a1f', '#ffe08a'], v0: c.t * 2, v1: c.t * 10, g: c.t * 9, add: true, vie1: 1.5 }); trembler(14);  }); } },
    { id: 'dragon', r: 2, sym: '🐲', nom: 'Souffle du dragon', info: 'Un torrent de flammes traverse l’échiquier.', f(c) {
      const r = cadre(), s0 = c.x > r.left + r.width / 2 ? -1 : 1, X = s0 > 0 ? r.right + 20 : r.left - 20, Y = c.y - c.t * 1.6, a = Math.atan2(c.y - Y, c.x - X), D = Math.hypot(c.x - X, c.y - Y);
      acte(0.95, (k) => { cx.globalAlpha = Math.min(1, k * 6, (1 - k) * 5); cx.font = c.t * 1.5 + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.save(); cx.translate(borne(X, c.t * 0.9, innerWidth - c.t * 0.9), Y); if (s0 < 0) cx.scale(-1, 1); cx.fillStyle = '#fff'; cx.fillText('🐲', 0, 0); cx.restore(); });
      for (let i = 0; i < 12; i++) plusTard(0.12 + i * 0.05, () => jet(X, Y, 11, { a, ouv: 0.1, v0: D * 1.9, v1: D * 2.9, type: 'lueur', cols: ['#ff5a1f', '#ffb03a', '#fff0a0', uni.cols[0]], g: -30, fr: 1.2, r0: 12, r1: 30, vie0: 0.35, vie1: 0.65, add: true }));
      acte(0.5, () => dessinePiece(c)); poussiere(c, { cendre: true, braise: true, delai: 0.5, vent: -s0 }); plusTard(0.45, () => { trembler(9); onde(c.x, c.y, c.t * 2, '#ffb03a'); }); } },
    { id: 'floraison', r: 2, sym: '🌺', nom: 'Floraison', info: 'Une fleur géante s’ouvre, puis ses pétales s’envolent.', f(c) {
      const P = image('petale', uni.cols[0]), Q = image('petale', uni.cols[2] || '#fff');
      acte(1.15, (k) => { for (let c0 = 2; c0 >= 0; c0--) { const e = doux(borne(k * 2.3 - c0 * 0.22, 0, 1)), n = 8 + c0 * 4, L = c.t * (0.5 + c0 * 0.42) * e; cx.globalAlpha = (k > 0.75 ? (1 - k) * 4 : 1) * 0.92; for (let i = 0; i < n; i++) { cx.save(); cx.translate(c.x, c.y); cx.rotate(i * TAU / n + k * (c0 % 2 ? 1 : -1) * 1.4); cx.drawImage(c0 % 2 ? Q : P, -L * 0.33, -L, L * 0.66, L); cx.restore(); } } cx.globalAlpha = Math.max(0, 1 - k * 2.5); dessinePiece(c, 1 - k); });
      plusTard(0.85, () => jet(c.x, c.y, 62, { type: 'petale', v0: c.t, v1: c.t * 6, g: 70, fr: 1.8, r0: 7, r1: 15, vie0: 1, vie1: 2.1, flip: true })); halo(c.x, c.y, c.t * 2, uni.cols[0], 0.9); } },
    // --- légendaires
    { id: 'supernova', r: 3, sym: '🌟', nom: 'Supernova', info: 'Une étoile s’effondre sur elle-même… et illumine tout.', f(c) {
      voile('#05030f', 0.55, 1.5); const n = Array.from({ length: 70 }, () => [al(0, TAU), al(2, 6) * c.t, al(0, 0.3)]), im = image('lueur', '#fff3c4');
      acte(0.85, (k) => { dessinePiece(c, 1 - k * 0.75); cx.globalCompositeOperation = 'lighter'; for (const [a, r, d] of n) { const e = borne((k - d) / 0.7, 0, 1), R1 = r * (1 - e * e), A = a + e * 2.4; cx.globalAlpha = e; cx.drawImage(im, c.x + Math.cos(A) * R1 - 7, c.y + Math.sin(A) * R1 - 7, 14, 14); } const s = c.t * (0.3 + k); cx.globalAlpha = k; cx.drawImage(im, c.x - s, c.y - s, 2 * s, 2 * s); });
      plusTard(0.85, () => { voile('#fffbe6', 0.45, 0.7); for (let i = 0; i < 4; i++) onde(c.x, c.y, c.t * (3 + i * 1.7), uni.cols[i % uni.cols.length], { d: 1 + i * 0.15, delai: i * 0.09, plat: i % 2 ? 0.4 : 1 }); vague(c.x, c.y, '#fff3c4', 1.3); for (const ty of ['etoile', 'lueur', uni.part]) jet(c.x, c.y, 60, { type: ty, v0: c.t * 2, v1: c.t * 11, g: 20, fr: 1.7, add: true, vie0: 0.9, vie1: 2.2 }); acte(0.9, (k) => { cx.globalCompositeOperation = 'lighter'; cx.save(); cx.translate(c.x, c.y); for (let i = 0; i < 14; i++) { cx.rotate(TAU / 14); cx.globalAlpha = (1 - k) * 0.4; cx.fillStyle = '#fff3c4'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(c.t * 8 * doux(k), -c.t * 0.25); cx.lineTo(c.t * 8 * doux(k), c.t * 0.25); cx.fill(); } cx.restore(); }); trembler(15);  }); } },
    { id: 'portail', r: 3, sym: '🌀', nom: 'Portail', info: 'Un passage s’ouvre vers un autre univers.', f(c) {
      const sr = al(0, 9); acte(1.7, (k, s) => { const o = Math.sin(Math.PI * Math.min(1, k * 1.05)), W = c.t * 1.05 * Math.pow(Math.max(0, o), 0.5), H = W * 0.5, y = c.y + c.t * 0.24; cx.save(); cx.globalAlpha = 1; const g = cx.createRadialGradient(c.x, y, 0, c.x, y, W); g.addColorStop(0, '#05030f'); g.addColorStop(0.6, uni.fond[1]); g.addColorStop(1, uni.cols[0]); cx.fillStyle = g; cx.beginPath(); cx.ellipse(c.x, y, W, H, 0, 0, TAU); cx.fill(); const d = borne((s - 0.45) / 0.6, 0, 1); if (d < 1) { cx.save(); cx.beginPath(); cx.rect(c.x - W * 2, c.y - c.t * 4, W * 4, c.t * 4 + (y - c.y)); cx.ellipse(c.x, y, W, H, 0, 0, Math.PI); cx.clip(); const z = c.t * (1 - d * 0.5); cx.translate(c.x, c.y - Math.sin(d * Math.PI) * c.t * 0.35 + d * d * c.t * 1.3); cx.rotate(d * 3); cx.drawImage(c.im, -z / 2, -z / 2, z, z); cx.restore(); } cx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const a = sr + i * 1.7 + s * (i % 2 ? 7 : -5); cx.strokeStyle = uni.cols[i % uni.cols.length]; cx.globalAlpha = 0.7; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(c.x, y, W * (1 + (i % 5) * 0.035), H * (1 + (i % 5) * 0.035), 0, a, a + 0.7); cx.stroke(); } cx.restore(); });
      for (let i = 0; i < 14; i++) plusTard(0.1 + i * 0.1, () => jet(c.x, c.y + c.t * 0.24, 9, { a: -Math.PI / 2, ouv: 0.5, v0: c.t, v1: c.t * 4, large: c.t * 0.9, haut: c.t * 0.2, type: 'lueur', g: -20, r0: 2, r1: 7, add: true })); plusTard(1.6, () => { onde(c.x, c.y, c.t * 3, uni.cols[0], { plat: 0.5 }); halo(c.x, c.y, c.t * 2, '#fff', 0.4); trembler(8); }); } },
    { id: 'temps', r: 3, sym: '⏳', nom: 'Arrêt du temps', info: 'Une horloge géante efface la pièce, seconde après seconde.', f(c) {
      const r = cadre(), G = r.width * 0.44, X = r.left + r.width / 2, Y = r.top + r.height / 2; voile('#0a0a1e', 0.5, 2);
      acte(2, (k, s) => { const o = Math.min(1, k * 5, (1 - k) * 4), a = -Math.PI / 2 + TAU * doux(borne((k - 0.1) / 0.65, 0, 1)); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = '#ffdf8a'; cx.globalAlpha = o * 0.75; cx.lineWidth = 4; cx.beginPath(); cx.arc(X, Y, G, 0, TAU); cx.stroke(); cx.lineWidth = 1.5; cx.beginPath(); cx.arc(X, Y, G * 0.9, 0, TAU); cx.stroke(); for (let i = 0; i < 60; i++) { const q = i * TAU / 60, l = i % 5 ? 0.95 : 0.84; cx.lineWidth = i % 5 ? 1.5 : 5; cx.beginPath(); cx.moveTo(X + Math.cos(q) * G, Y + Math.sin(q) * G); cx.lineTo(X + Math.cos(q) * G * l, Y + Math.sin(q) * G * l); cx.stroke(); } for (const [q, l, w] of [[a, 0.82, 4], [a / 12 - 1.4, 0.5, 9]]) { cx.lineWidth = w; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + Math.cos(q) * G * l, Y + Math.sin(q) * G * l); cx.stroke(); } cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; if (a < Math.PI * 1.5 - 0.02) { cx.beginPath(); cx.moveTo(c.x, c.y); cx.arc(c.x, c.y, c.t, a, Math.PI * 1.5); cx.closePath(); cx.clip(); dessinePiece(c); } cx.restore(); });
      plusTard(1.6, () => { for (let i = 0; i < 3; i++) onde(X, Y, G * (0.6 + i * 0.3), '#ffdf8a', { d: 0.9, delai: i * 0.1 }); jet(c.x, c.y, 60, { type: 'jeton', cols: ['#ffd76a', '#fff2c0'], v0: c.t * 2, v1: c.t * 7, g: c.t * 7, saut: c.t * 2, flip: true, vie1: 1.8 }); trembler(9); }); } },
    // --- à débloquer dans les coffres (c : 1)
    { c: 1, id: 'tornade', r: 0, sym: '🌪', nom: 'Tornade', info: 'Un tourbillon l’aspire et l’emporte au ciel.', f(c) {
      acte(1.3, (k, s) => { cx.globalCompositeOperation = 'lighter'; const o = Math.sin(Math.PI * k); for (let i = 0; i < 26; i++) { const h = i / 26, r = c.t * (0.1 + h * 0.75), y = c.y + c.t * 0.45 - h * c.t * 2.3, x = c.x + Math.sin(s * 5 + h * 4) * c.t * 0.22 * h; cx.globalAlpha = o * 0.5; cx.strokeStyle = uni.cols[i % uni.cols.length]; cx.lineWidth = 2.5; const a = s * 13 - i * 0.5; cx.beginPath(); cx.ellipse(x, y, r, r * 0.28, 0, a, a + 3.6); cx.stroke(); } cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = Math.min(1, (1 - k) * 2.5); cx.save(); cx.translate(c.x + Math.sin(s * 11) * c.t * 0.5 * k, c.y - k * k * c.t * 2.2); cx.rotate(s * 9); const z = c.t * (1 - k * 0.6); cx.drawImage(c.im, -z / 2, -z / 2, z, z); cx.restore(); }); jet(c.x, c.y, 24, { v1: c.t * 3, g: -c.t * 4, flip: true, delai: 0.8 }); } },
    { c: 1, id: 'ballon', r: 0, sym: '🎈', nom: 'Au revoir !', info: 'Un ballon l’emmène… pas très loin.', f(c) {
      const col = pris(['#ff5d6c', '#4aa8ff', '#ffd24a', '#5ad17a']); acte(1.3, (k, s) => { const y = c.y - s * s * c.t * 0.95, x = c.x + Math.sin(s * 4) * c.t * 0.13, B = y - c.t * 1.05; cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(x, y - c.t * 0.3); cx.quadraticCurveTo(x + c.t * 0.1, y - c.t * 0.5, x, B + c.t * 0.42); cx.stroke(); const g = cx.createRadialGradient(x - c.t * 0.12, B - c.t * 0.16, 2, x, B, c.t * 0.45); g.addColorStop(0, '#fff'); g.addColorStop(0.3, col); g.addColorStop(1, col); cx.fillStyle = g; cx.beginPath(); cx.ellipse(x, B, c.t * 0.34, c.t * 0.42, 0, 0, TAU); cx.fill(); cx.drawImage(c.im, x - c.t * 0.4, y - c.t * 0.4, c.t * 0.8, c.t * 0.8); });
      plusTard(1.3, () => { const y = c.y - 1.6 * c.t; onde(c.x, y - c.t, c.t * 0.9, '#fff', { d: 0.3 }); jet(c.x, y - c.t, 20, { type: 'carre', cols: [col, '#fff'], v1: c.t * 5, flip: true }); morceaux({ ...c, y }, { v: 0.5 }); }); } },
    { c: 1, id: 'marteau', r: 0, sym: '🔨', nom: 'Grand marteau', info: 'Aplatie d’un seul coup, façon dessin animé.', f(c) {
      acte(0.28, () => dessinePiece(c)); acte(0.75, (k, s) => { const e = Math.min(1, s / 0.28), a = -1.9 + 1.9 * e * e; cx.globalAlpha = Math.min(1, (1 - k) * 4); cx.save(); cx.translate(c.x + c.t * 1.15, c.y + c.t * 0.1); cx.rotate(a); cx.fillStyle = '#8a5a2c'; cx.fillRect(-c.t * 1.1, -c.t * 0.07, c.t * 1.2, c.t * 0.14); cx.fillStyle = '#b9c2d0'; cx.fillRect(-c.t * 1.45, -c.t * 0.42, c.t * 0.5, c.t * 0.84); cx.fillStyle = '#e8eef8'; cx.fillRect(-c.t * 1.45, -c.t * 0.42, c.t * 0.13, c.t * 0.84); cx.restore(); });
      acte(0.9, (k) => { cx.globalAlpha = Math.min(1, (1 - k) * 2); const w = c.t * (1.5 + Math.sin(k * 20) * 0.12 * (1 - k)), h = c.t * 0.16; cx.drawImage(c.im, c.x - w / 2, c.y + c.t * 0.42 - h, w, h); }, { delai: 0.28 }); plusTard(0.28, () => { trembler(12); onde(c.x, c.y + c.t * 0.35, c.t * 2, '#fff', { plat: 0.35 }); jet(c.x, c.y + c.t * 0.3, 26, { type: 'etoile', cols: ['#ffe08a', '#fff'], v0: c.t, v1: c.t * 6 }); texte(pris(['BOUM !', 'PAF !', 'SPLATCH !']), { taille: c.t * 0.6, y: (c.y - cadre().top) / cadre().height - 0.13, d: 0.8, c1: '#ffe04a', c2: '#ff5a3a' }); }); } },
    { c: 1, id: 'ovni', r: 1, sym: '🛸', nom: 'Enlèvement', info: 'Une soucoupe passe, la pièce ne reviendra pas.', f(c) {
      const s0 = Math.random() < 0.5 ? -1 : 1; acte(1.6, (k, s) => { const a = doux(borne(s / 0.35, 0, 1)), d = borne((s - 1.2) / 0.4, 0, 1), X = c.x + s0 * c.t * (7 * (1 - a)) - s0 * d * d * c.t * 9, Y = c.y - c.t * 2.1 - d * c.t * 2 + Math.sin(s * 7) * 3; if (a === 1 && d === 0) { const g = cx.createLinearGradient(0, Y, 0, c.y + c.t * 0.5); g.addColorStop(0, 'rgba(160,255,190,.75)'); g.addColorStop(1, 'rgba(160,255,190,.08)'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(X - c.t * 0.18, Y); cx.lineTo(X + c.t * 0.18, Y); cx.lineTo(c.x + c.t * 0.65, c.y + c.t * 0.5); cx.lineTo(c.x - c.t * 0.65, c.y + c.t * 0.5); cx.fill(); } const m = borne((s - 0.4) / 0.75, 0, 1); if (m < 1) { const z = c.t * (1 - m * 0.75); cx.save(); cx.translate(c.x + Math.sin(s * 9) * 4 * m, c.y - m * m * c.t * 1.9); cx.rotate(m * 2.2); cx.drawImage(c.im, -z / 2, -z / 2, z, z); cx.restore(); } cx.font = c.t * 1.15 + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('🛸', X, Y); }); } },
    { c: 1, id: 'papillons', r: 1, sym: '🦋', nom: 'Papillons', info: 'Elle se change en nuée de papillons.', f(c) {
      const P = Array.from({ length: Math.round(20 * bonus) }, () => ({ a: al(0, TAU), v: al(0.7, 2.4) * c.t, p: al(0, 9), r: al(0.1, 0.2) * c.t, im: image('petale', pris(uni.cols)), d: al(0, 0.35) })); acte(0.5, (k) => { cx.globalAlpha = 1 - k; dessinePiece(c, 1 + k * 0.1); });
      acte(2.2, (k, s) => { for (const p of P) { const u = Math.max(0, s - p.d), x = c.x + Math.cos(p.a + Math.sin(u * 2 + p.p) * 0.6) * p.v * u, y = c.y + Math.sin(p.a) * p.v * u * 0.6 - u * u * c.t * 0.5, w = Math.abs(Math.sin(u * 15 + p.p)) * 0.85 + 0.15; cx.globalAlpha = Math.min(1, u * 5, (1 - k) * 2); cx.save(); cx.translate(x, y); cx.rotate(Math.sin(u * 3 + p.p) * 0.4); for (const q of [-1, 1]) { cx.save(); cx.scale(q * w, 1); cx.rotate(0.9); cx.drawImage(p.im, -p.r * 0.7, -p.r * 1.7, p.r * 1.4, p.r * 1.7); cx.rotate(0.9); cx.drawImage(p.im, -p.r * 0.5, -p.r * 1.2, p.r, p.r * 1.2); cx.restore(); } cx.restore(); } }); } },
    { c: 1, id: 'requin', r: 1, sym: '🦈', nom: 'Les dents de la mer', info: 'L’échiquier devient océan, et quelque chose remonte…', f(c) {
      acte(1.5, (k, s) => { const o = Math.min(1, k * 6, (1 - k) * 4), y = c.y + c.t * 0.3, z = c.t * 1.2 * o; cx.save(); cx.fillStyle = '#1d6f95'; cx.globalAlpha = 0.95; cx.beginPath(); cx.ellipse(c.x, y, z, z * 0.42, 0, 0, TAU); cx.fill(); cx.strokeStyle = '#bff0ff'; cx.lineWidth = 2; for (let i = 0; i < 2; i++) { const e = (s * 0.9 + i * 0.5) % 1; cx.globalAlpha = (1 - e) * o; cx.beginPath(); cx.ellipse(c.x, y, z * e, z * 0.42 * e, 0, 0, TAU); cx.stroke(); } cx.globalAlpha = 1; cx.beginPath(); cx.rect(c.x - c.t * 2, c.y - c.t * 4, c.t * 4, c.t * 4 + y - c.y); cx.ellipse(c.x, y, z, z * 0.42, 0, 0, Math.PI); cx.clip(); const m = borne((s - 0.5) / 0.75, 0, 1); if (m < 0.4) cx.drawImage(c.im, c.x - c.t / 2, c.y - c.t / 2 + Math.sin(s * 14) * 3, c.t, c.t); if (m > 0) { cx.translate(c.x, y + c.t * 1.1 - Math.sin(m * Math.PI) * c.t * 2.1); cx.rotate(Math.PI / 2 * (m < 0.5 ? 0.75 : -0.9)); cx.font = c.t * 1.5 + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('🦈', 0, 0); } cx.restore(); }); plusTard(0.75, () => { trembler(8); jet(c.x, c.y + c.t * 0.3, 34, { type: 'bulle', cols: ['#bff0ff', '#4cc3ff'], a: -Math.PI / 2, ouv: 0.8, v0: c.t * 2, v1: c.t * 6, g: c.t * 9 }); }); } },
    { c: 1, id: 'tentacules', r: 2, sym: '🐙', nom: 'Le Kraken', info: 'Des bras géants sortent de la case et l’entraînent au fond.', f(c) {
      const B = Array.from({ length: 7 }, (x, i) => ({ a: (i / 6 - 0.5) * 2.4, p: al(0, 6), l: al(1.5, 2.1) * c.t })); acte(1.7, (k, s) => { const o = Math.sin(Math.PI * Math.min(1, k * 1.02)), y = c.y + c.t * 0.4; cx.fillStyle = '#0b0716'; cx.beginPath(); cx.ellipse(c.x, y, c.t * 0.95 * o, c.t * 0.32 * o, 0, 0, TAU); cx.fill(); const d = borne((s - 0.75) / 0.6, 0, 1); if (d < 1) { cx.save(); cx.beginPath(); cx.rect(c.x - c.t * 2, c.y - c.t * 3, c.t * 4, c.t * 3 + y - c.y + 4); cx.clip(); cx.drawImage(c.im, c.x - c.t / 2 + Math.sin(s * 40) * 3 * Math.min(1, s * 2), c.y - c.t / 2 + d * d * c.t * 1.3, c.t, c.t); cx.restore(); } for (const b of B) { const L = b.l * o * (1 - d * 0.75); let X = c.x + b.a * c.t * 0.32, Y = y, A = -Math.PI / 2 + b.a * 0.45; for (let i = 0; i < 15; i++) { const w = c.t * 0.13 * (1 - i / 16); A += (Math.sin(s * 5 + b.p + i * 0.35) * 0.13 - b.a * 0.085 * o); cx.fillStyle = i % 2 ? '#8a3f9e' : '#a454b8'; cx.beginPath(); cx.arc(X, Y, w, 0, TAU); cx.fill(); if (i % 2 === 0) { cx.fillStyle = '#f0b8e8'; cx.beginPath(); cx.arc(X + w * 0.3, Y, w * 0.33, 0, TAU); cx.fill(); } X += Math.cos(A) * L / 15; Y += Math.sin(A) * L / 15; } } }); plusTard(0.15, () => trembler(6)); plusTard(1.3, () => { trembler(9); jet(c.x, c.y + c.t * 0.4, 30, { type: 'goutte', cols: ['#a454b8', '#7ae7ff'], a: -Math.PI / 2, ouv: 0.9, v0: c.t, v1: c.t * 5, g: c.t * 9 }); }); } },
    { c: 1, id: 'diamant', r: 2, sym: '💎', nom: 'Taille du diamant', info: 'Elle devient diamant, brille de mille feux, puis éclate.', f(c) {
      const fac = Array.from({ length: 9 }, () => [al(0, TAU), al(0.2, 0.55)]); acte(0.95, (k, s) => { dessinePiece(c); const e = Math.min(1, k * 2.5); cx.save(); cx.translate(c.x, c.y); cx.globalAlpha = e * 0.85; const z = c.t * 0.5, S = [[0, -z], [z * 0.8, -z * 0.35], [0, z], [-z * 0.8, -z * 0.35]]; for (let i = 0; i < 4; i++) { const g = cx.createLinearGradient(-z, -z, z, z); g.addColorStop(0, ['#dff6ff', '#9fdcff', '#c7eaff', '#ffffff'][i]); g.addColorStop(1, ['#8fd0ff', '#d6c6ff', '#6fb4ff', '#bfe8ff'][i]); cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, -z * 0.35); cx.lineTo(...S[i]); cx.lineTo(...S[(i + 1) % 4]); cx.fill(); } cx.globalCompositeOperation = 'lighter'; for (const [a, l] of fac) { const A = a + s * 1.6; cx.globalAlpha = e * 0.35; cx.fillStyle = pris(['#fff', '#bfe8ff', '#ffd6ff']); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(A) * c.t * 2.4, Math.sin(A) * c.t * 2.4); cx.lineTo(Math.cos(A + l * 0.25) * c.t * 2.4, Math.sin(A + l * 0.25) * c.t * 2.4); cx.fill(); } cx.restore(); });
      plusTard(0.95, () => { morceaux(c, { glace: true, v: 1.5 }); onde(c.x, c.y, c.t * 2.8, '#bfe8ff'); halo(c.x, c.y, c.t * 2, '#dff6ff'); jet(c.x, c.y, 55, { type: 'losange', cols: ['#fff', '#9fdcff', '#d6c6ff'], v0: c.t, v1: c.t * 7, flip: true, vie1: 1.8 }); trembler(8); }); } },
    { c: 1, id: 'phenix', r: 3, sym: '🐦‍🔥', nom: 'Envol du phénix', info: 'Des cendres naît un oiseau de feu qui traverse l’échiquier.', f(c) {
      poussiere(c, { cendre: true, braise: true }); voile('#1a0502', 0.4, 2.2); const r = cadre(), Y1 = r.top - c.t * 1.5;
      acte(1.9, (k, s) => { if (s < 0.45) return; const e = (s - 0.45) / 1.45, x = c.x + Math.sin(e * 6) * c.t * 2 * e, y = c.y + (Y1 - c.y) * e * e, W = c.t * (0.7 + e * 1.9), b = Math.sin(s * 11); cx.globalCompositeOperation = 'lighter'; for (const q of [-1, 1]) for (let i = 0; i < 8; i++) { const a = -0.25 - i * 0.13 - b * 0.45, L = W * (1 - i * 0.075), px = x + q * Math.cos(a) * L, py = y + Math.sin(a) * L; cx.globalAlpha = 0.5; cx.strokeStyle = ['#ff3a1f', '#ff7a2a', '#ffb03a', '#ffe08a'][i % 4]; cx.lineWidth = W * 0.13; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + q * L * 0.5, y - L * 0.5 - b * L * 0.2, px, py + i * W * 0.07); cx.stroke(); } const g = image('lueur', '#ffe08a'); cx.globalAlpha = 1; cx.drawImage(g, x - W * 0.42, y - W * 0.55, W * 0.84, W * 1.1); for (let i = 0; i < 3; i++) parts.push({ x: x + al(-W, W) * 0.7, y: y + al(0, W * 0.5), vx: al(-40, 40), vy: al(20, 130), g: 60, fr: 1, r: al(5, 15), rot: 0, vr: 0, t: 0, vie: al(0.5, 1.2), im: image(Math.random() < 0.2 ? 'plume' : 'lueur', pris(['#ff5a1f', '#ffb03a', '#ffe08a'])), add: true }); }); plusTard(0.45, () => { onde(c.x, c.y, c.t * 3, '#ffb03a'); vague(c.x, c.y, '#ff7a2a', 1.2); trembler(10); }); } },
    { c: 1, id: 'miroir', r: 3, sym: '🪞', nom: 'La réalité se brise', info: 'Tout l’échiquier se fend comme un miroir.', f(c) {
      const r = cadre(), L = Array.from({ length: 18 }, (x, i) => { const a = i * TAU / 18 + al(-0.12, 0.12); return [a, chemin(c.x, c.y, c.x + Math.cos(a) * r.width * 1.2, c.y + Math.sin(a) * r.width * 1.2, c.t * 0.35)]; }); acte(0.8, () => dessinePiece(c));
      acte(1.5, (k, s) => { cx.save(); cx.beginPath(); cx.rect(r.left, r.top, r.width, r.height); cx.clip(); const e = doux(Math.min(1, s / 0.5)); cx.globalAlpha = Math.min(1, (1 - k) * 2.2); for (let i = 0; i < L.length; i++) { const A = L[i][1], B = L[(i + 1) % L.length][1]; if (s > 0.8 && i % 2) { cx.fillStyle = 'rgba(200,225,255,.16)'; cx.beginPath(); A.forEach((q) => cx.lineTo(q[0], q[1])); B.slice().reverse().forEach((q) => cx.lineTo(q[0], q[1])); cx.fill(); } cx.strokeStyle = '#f4fbff'; cx.lineWidth = 2; cx.beginPath(); const n = Math.ceil(A.length * e); for (let j = 0; j < n; j++) cx.lineTo(A[j][0], A[j][1]); cx.stroke(); } for (let q = 1; q < 6; q++) { cx.globalAlpha *= 0.85; cx.beginPath(); for (let i = 0; i <= L.length; i++) { const a = L[i % L.length][0], R1 = q * c.t * 0.95 * e * (1 + (i % 3) * 0.13); cx.lineTo(c.x + Math.cos(a) * R1, c.y + Math.sin(a) * R1); } cx.stroke(); } cx.restore(); });
      plusTard(0.8, () => { morceaux(c, { glace: true, v: 1.8 }); voile('#eaf6ff', 0.5, 0.6); for (let i = 0; i < 6; i++) morceaux({ ...c, x: al(r.left, r.right), y: al(r.top, r.bottom) }, { glace: true, n: 2, v: 0.7 }); trembler(16); jet(c.x, c.y, 70, { type: 'losange', cols: ['#fff', '#cfe6ff', uni.cols[0]], v0: c.t * 2, v1: c.t * 10, flip: true, vie1: 1.9 }); }); } }
  ];
  const FIN = Object.fromEntries(FINS.map((f) => [f.id, f]));

  // ---------- le reste de la collection ----------
  const semerLe = (A, B, n, f) => { for (let i = 0; i < n; i++) plusTard(i * 0.022, () => f(A.x + (B.x - A.x) * i / (n - 1), A.y + (B.y - A.y) * i / (n - 1), i)); };
  const TRAINS = [
    { id: 'comete', r: 0, sym: '☄', nom: 'Comète' }, { id: 'helice', r: 0, sym: '🧬', nom: 'Hélice' }, { id: 'perles', r: 0, sym: '⚪', nom: 'Perles' },
    { c: 1, id: 'feu', r: 0, sym: '🔥', nom: 'Sillage de feu', f: (A, B, t) => semerLe(A, B, 12, (x, y) => jet(x, y, 3, { type: 'lueur', cols: ['#ffb03a', '#ff5a1f', '#ffe08a'], v1: t * 0.6, g: -t * 2, large: t * 0.12, r0: 6, r1: 15, vie1: 0.8, add: true })) },
    { c: 1, id: 'bulles', r: 0, sym: '🫧', nom: 'Bulles', f: (A, B, t) => semerLe(A, B, 12, (x, y) => jet(x, y, 2, { type: 'bulle', v1: t * 0.5, g: -t * 1.2, r0: 4, r1: 11, vie0: 0.8, vie1: 1.6 })) },
    { c: 1, id: 'pas', r: 0, sym: '🐾', nom: 'Empreintes', f: (A, B, t, a) => { const n = Math.max(3, Math.round(Math.hypot(B.x - A.x, B.y - A.y) / t * 2)); for (let i = 1; i <= n; i++) { const k = i / (n + 1), q = i % 2 ? 1 : -1, x = A.x + (B.x - A.x) * k - Math.sin(a) * q * t * 0.15, y = A.y + (B.y - A.y) * k + Math.cos(a) * q * t * 0.15; acte(1.2, (e) => { cx.globalAlpha = 1 - e; cx.translate(x, y); cx.rotate(a + Math.PI / 2); cx.font = t * 0.34 + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = uni.cols[0]; cx.fillText('🐾', 0, 0); }, { delai: i * 0.06 }); } } },
    { c: 1, id: 'notes', r: 0, sym: '🎵', nom: 'Notes de musique', f: (A, B, t) => semerLe(A, B, 9, (x, y) => jet(x, y, 1, { type: pris(['g🎵', 'g🎶']), v1: t * 0.4, g: -t * 1.4, r0: 9, r1: 16, vie0: 0.8, vie1: 1.5 })) },
    { c: 1, id: 'fleurs', r: 1, sym: '🌼', nom: 'Chemin fleuri', f: (A, B, t) => semerLe(A, B, 8, (x, y, i) => { const g = pris(['🌼', '🌸', '🌺', '🌷']); acte(1.5, (k) => { const e = k < 0.2 ? doux(k * 5) : 1; cx.globalAlpha = Math.min(1, (1 - k) * 3); cx.font = t * 0.36 * e + 1 + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText(g, x + (i % 2 ? 5 : -5), y); }); }) },
    { c: 1, id: 'eclair', r: 1, sym: '⚡', nom: 'Arc électrique', f: (A, B) => { eclair(A.x, A.y, B.x, B.y, uni.cols[1], 0.45); eclair(A.x, A.y, B.x, B.y, uni.cols[0], 0.35, 0.12); } },
    { c: 1, id: 'arc', r: 1, sym: '🌈', nom: 'Arc-en-ciel', f: (A, B, t, a) => acte(0.95, (k) => { const e = Math.min(1, k * 4); ['#ff5d6c', '#ffb03a', '#ffe84a', '#5ad17a', '#4aa8ff', '#a87aff'].forEach((co, i) => { const o = (i - 2.5) * t * 0.06; cx.globalAlpha = (1 - k) * 0.85; cx.strokeStyle = co; cx.lineWidth = t * 0.065; cx.beginPath(); cx.moveTo(A.x - Math.sin(a) * o, A.y + Math.cos(a) * o); cx.lineTo(A.x + (B.x - A.x) * e - Math.sin(a) * o, A.y + (B.y - A.y) * e + Math.cos(a) * o); cx.stroke(); }); }, { dessous: true }) },
    { c: 1, id: 'fantomes', r: 2, sym: '👥', nom: 'Images fantômes', f: (A, B, t, a, im) => { for (let i = 0; i < 6; i++) { const k = i / 6, x = A.x + (B.x - A.x) * k, y = A.y + (B.y - A.y) * k; acte(0.75, (e) => { cx.globalAlpha = (1 - e) * (0.25 + k * 0.45); cx.drawImage(im, x - t / 2, y - t / 2 - e * t * 0.12, t, t); }, { delai: i * 0.03, dessous: true }); } } },
    { c: 1, id: 'dragonvol', r: 3, sym: '🐲', nom: 'Vol du dragon', f: (A, B, t, a) => { acte(0.9, (k) => { const pt = (s) => { const o = Math.sin(s * 9) * t * 0.25; return [A.x + (B.x - A.x) * s - Math.sin(a) * o, A.y + (B.y - A.y) * s + Math.cos(a) * o]; }; for (let i = 22; i >= 0; i--) { const s = k * 1.35 - i * 0.016; if (s < 0 || s > 1.05) continue; const [x, y] = pt(s); cx.globalAlpha = 0.95; cx.fillStyle = i % 2 ? uni.cols[0] : '#ffd76a'; cx.beginPath(); cx.arc(x, y, t * 0.16 * (1 - i / 26), 0, TAU); cx.fill(); } const h = Math.min(1.05, k * 1.35), [x, y] = pt(h); cx.globalAlpha = Math.min(1, (1 - k) * 4); cx.font = t * 0.7 + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('🐲', x, y); }); semerLe(A, B, 10, (x, y) => jet(x, y, 3, { type: 'lueur', cols: ['#ffd76a', '#ff8a3a'], v1: t, g: -20, add: true })); } }
  ];
  // cadres de l'échiquier : des anneaux lumineux (a, b : couleurs de l'univers)
  const anneaux = (...l) => l.map(([c, e], i, L) => '0 0 0 ' + L.slice(0, i + 1).reduce((s, x) => s + x[1], 0) + 'px ' + c).join(', ');
  const CADRES = [
    { id: 'lumiere', r: 0, sym: '🔆', nom: 'Lumière', b: (a) => '0 0 0 3px ' + a + '66, 0 0 46px ' + a + '77' },
    { c: 1, id: 'or', r: 0, sym: '🥇', nom: 'Dorure', b: () => anneaux(['#7a5410', 1], ['#ffe9a0', 2], ['#d9a02e', 5], ['#7a5410', 1]) + ', 0 0 30px #ffcf4a66' },
    { c: 1, id: 'glace', r: 0, sym: '🧊', nom: 'Givre', b: () => anneaux(['#ffffff', 1], ['#bfeaff', 4], ['#6fb8e0', 3]) + ', 0 0 40px #9fe0ffaa' },
    { c: 1, id: 'bois', r: 0, sym: '🪵', nom: 'Bois précieux', b: () => anneaux(['#2c170a', 1], ['#8a5228', 3], ['#5c3215', 4], ['#2c170a', 1]) + ', 0 8px 30px #000a' },
    { c: 1, id: 'neon', r: 1, sym: '💡', nom: 'Néon battant', k: 'sp-bat', b: (a, b) => anneaux(['#fff', 1], [a, 3]) + ', 0 0 22px ' + a + ', 0 0 60px ' + b },
    { c: 1, id: 'bicolore', r: 1, sym: '🎨', nom: 'Deux lumières', b: (a, b) => anneaux([a, 3], [b, 3]) + ', -18px 0 50px ' + a + 'aa, 18px 0 50px ' + b + 'aa' },
    { c: 1, id: 'arcenciel', r: 2, sym: '🌈', nom: 'Arc-en-ciel', k: 'sp-teinte', b: () => anneaux(['#ff5d6c', 2], ['#ffb03a', 2], ['#5ad17a', 2], ['#4aa8ff', 2], ['#a87aff', 2]) + ', 0 0 40px #ff8ad888' },
    { c: 1, id: 'soleil', r: 3, sym: '☀', nom: 'Couronne solaire', k: 'sp-bat', b: () => anneaux(['#fff', 2], ['#ffe08a', 3], ['#ff9a2e', 3]) + ', 0 0 30px #ffb03a, 0 0 80px #ff6a1f, 0 0 130px #ffcf4a88' }
  ];
  // éclat autour des pièces (les blanches restent blanches, les noires restent noires)
  const PIECES = [
    { id: 'simple', r: 0, sym: '♟', nom: 'Naturel' },
    { c: 1, id: 'ombre', r: 0, sym: '🌒', nom: 'Grande ombre', b: () => 'drop-shadow(4px 7px 3px rgba(0,0,0,.55))' },
    { c: 1, id: 'aura', r: 0, sym: '✨', nom: 'Aura de l’univers', b: (a) => 'drop-shadow(0 0 4px ' + a + ')' },
    { c: 1, id: 'dore', r: 1, sym: '🏆', nom: 'Liseré d’or', b: () => 'drop-shadow(0 0 1px #ffcf4a) drop-shadow(0 0 2px #ffb52e)' },
    { c: 1, id: 'givre', r: 1, sym: '❄', nom: 'Givrées', b: () => 'drop-shadow(0 0 2px #eaffff) drop-shadow(0 2px 4px #5ac8ff)' },
    { c: 1, id: 'braise', r: 2, sym: '🔥', nom: 'Incandescentes', b: () => 'drop-shadow(0 -2px 3px #ffb03a) drop-shadow(0 -5px 6px #ff4a1f)' },
    { c: 1, id: 'spectre', r: 3, sym: '🔮', nom: 'Spectrales', b: (a, b) => 'drop-shadow(-3px 0 2px ' + a + ') drop-shadow(3px 0 2px ' + b + ')' }
  ];
  const FINALES = [
    { id: 'fissures', r: 0, sym: '🪨', nom: 'L’échiquier se fend' }, { id: 'ciel', r: 0, sym: '🌩', nom: 'Colère du ciel' }, { id: 'ondes', r: 0, sym: '🎯', nom: 'Grandes ondes' },
    { c: 1, id: 'pluieor', r: 0, sym: '💰', nom: 'Pluie d’or', f: (K, t, r) => { for (let i = 0; i < 12; i++) plusTard(i * 0.13, () => jet(r.left + r.width / 2, r.top - 20, 11, { type: 'jeton', cols: ['#ffd76a', '#ffe9a0'], large: r.width / 2, haut: 10, a: Math.PI / 2, ouv: 0.2, v0: 60, v1: 260, g: t * 6, flip: true, fr: 0.4, r0: 9, r1: 16, vie0: 1.2, vie1: 2 })); } },
    { c: 1, id: 'coeurs', r: 1, sym: '💖', nom: 'Explosion de cœurs', f: (K, t) => { for (let q = 0; q < 4; q++) plusTard(q * 0.35, () => { const n = Math.round(46 * F()); for (let i = 0; i < n; i++) { const a = i * TAU / n, v = t * (2 + q * 1.1); parts.push({ x: K.x, y: K.y, vx: 16 * Math.pow(Math.sin(a), 3) / 16 * v, vy: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * v, g: 10, fr: 0.9, r: al(7, 13), rot: 0, vr: 0, t: 0, vie: 1.5, im: image('coeur', pris(['#ff5d8c', '#ff9ac0', '#ffd0e0'])) }); } }); } },
    { c: 1, id: 'spirale', r: 2, sym: '🌀', nom: 'Naissance d’une galaxie', f: (K, t, r) => { const P = Array.from({ length: Math.round(230 * Math.min(1.4, F())) }, (x, i) => [i % 4 * TAU / 4 + al(-0.3, 0.3), Math.pow(Math.random(), 0.7), image('lueur', pris(uni.cols)), al(3, 9)]); acte(3, (k, s) => { cx.globalCompositeOperation = 'lighter'; const o = Math.min(1, k * 4, (1 - k) * 2.5), X = r.left + r.width / 2, Y = r.top + r.height / 2; for (const [a, d, im, z] of P) { const R1 = d * r.width * 0.55 * doux(Math.min(1, k * 2)), A = a + d * 5 - s * (2.6 - d * 1.6); cx.globalAlpha = o; cx.drawImage(im, X + Math.cos(A) * R1 - z, Y + Math.sin(A) * R1 * 0.72 - z, 2 * z, 2 * z); } }); } },
    { c: 1, id: 'couronnement', r: 3, sym: '👑', nom: 'Le couronnement', f: (K, t, r) => { const X = r.left + r.width / 2, Y = r.top + r.height * 0.24; acte(3, (k, s) => { const o = Math.min(1, k * 5, (1 - k) * 3); cx.globalCompositeOperation = 'lighter'; cx.save(); cx.beginPath(); cx.rect(r.left, r.top, r.width, r.height); cx.clip(); cx.translate(X, Y); for (let i = 0; i < 20; i++) { cx.save(); cx.rotate(i * TAU / 20 + s * 0.35); cx.globalAlpha = o * 0.3; cx.fillStyle = i % 2 ? '#ffe9a0' : uni.cols[0]; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(r.width * 0.8, -t * 0.4); cx.lineTo(r.width * 0.8, t * 0.4); cx.fill(); cx.restore(); } cx.restore(); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = o; const e = Math.min(1, s / 0.5), z = t * 2.3 * (1 + Math.pow(1 - e, 2) * 3); cx.font = z + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('👑', X, Y + Math.sin(s * 3) * 6); }); plusTard(0.5, () => { trembler(14); onde(X, Y, t * 5, '#ffe9a0', { d: 1 }); jet(X, Y, 70, { type: 'etoile', cols: ['#ffe9a0', '#fff'], v0: t, v1: t * 9, add: true, vie1: 2 }); }); } }
  ];
  const LISTES = { f: FINS, u: UNIVERS, m: [], t: TRAINS, c: CADRES, p: PIECES, g: FINALES, n: window.Tresors.menus, a: window.Bots.SPECIAUX, q: window.Tresors.secrets };
  for (const id in window.Musique.THEMES) { const x = window.Musique.THEMES[id]; LISTES.m.push({ id, sym: x.sym, nom: x.nom, r: x.rar || 0, c: x.c }); }
  const aMoi = (cat, x) => !x.c || !!R.coll[cat + x.id];
  const dore = (cat, x) => R.coll[cat + x.id] >= 2, diamant = (cat, x) => R.coll[cat + x.id] === 3 || x.r === 4;
  // le choix du joueur, sinon au hasard parmi ce qu'il possède
  function tirer(cat) { const l = LISTES[cat], f = l.find((x) => x.id === R.choix[cat]); return f && aMoi(cat, f) ? f : pris(l.filter((x) => aMoi(cat, x))); }
  const SEUILS = [5, 20, 60], etoiles = (n) => SEUILS.filter((s) => (n || 0) >= s).length; // maîtrise d'une mise en scène ou d'un univers
  // découvertes et maîtrises de la partie ou du problème en cours : comptées seulement à la fin (relancer ne sert à rien)
  let attente = { u: null, f: {} };
  function valider() {
    if (attente.u) R.unis[attente.u] = (R.unis[attente.u] || 0) + 1;
    for (const id in attente.f) {
      const f = FIN[id], e0 = etoiles(R.fins[id]); R.fins[id] = (R.fins[id] || 0) + attente.f[id]; const e1 = etoiles(R.fins[id]);
      if (e1 > e0) { annoncer(f.sym, f.nom + ' ' + '★'.repeat(e1), Math.min(3, e1), true, 'maîtrise ' + e1 + ' sur 3 : effet plus puissant'); window.Collection.eclats(20 * e1); }
    }
    attente = { u: null, f: {} };
  }
  const NEUF = 'nouvelle découverte : termine pour la garder';
  let tenue = { t: TRAINS[0], c: CADRES[0], p: PIECES[0], g: FINALES[0] };

  function tirerFin() {
    const fixe = FIN[R.choix.f]; if (fixe && aMoi('f', fixe)) return fixe;
    // jamais deux fois de suite la même ; une mise en scène pas encore vue a un peu plus de chances
    let tot = 0;
    const l = FINS.filter((f) => aMoi('f', f) && !dernFins.includes(f.id)).map((f) => { const n = FINS.filter((x) => x.r === f.r && aMoi('f', x)).length; const p = RARETES[f.r].poids / n * (R.fins[f.id] ? 1 : 1.5); tot += p; return [f, p]; });
    let x = Math.random() * tot;
    for (const [f, p] of l) { x -= p; if (x <= 0) return f; }
    return l[0][0];
  }
  // annonces : l'une après l'autre, jamais l'une sur l'autre
  const file = []; let enCours = false;
  function annoncer(sym, nom, r, neuf, detail) {
    if (!r && !neuf) return;
    if (file.length > 2) file.splice(0, file.length - 2);
    file.push({ sym, nom, r, txt: detail || RARETES[r].nom + (neuf ? ' · nouvelle découverte !' : '') }); suivante();
  }
  function suivante() {
    if (enCours || !file.length) return;
    if (!plat || !R.on) { file.length = 0; return; }
    const a = file.shift(), b = document.createElement('button'), c = cadre(); enCours = true;
    b.className = 'sp-annonce'; b.style.setProperty('--c', RARETES[a.r].col); b.innerHTML = '<b>' + a.sym + ' ' + a.nom + '</b><span>' + a.txt + '</span>';
    b.onclick = () => window.Collection.ouvrir();
    b.style.left = (c.left + c.width / 2) + 'px'; b.style.top = (c.top + 14) + 'px';
    document.body.appendChild(b); window.Musique.effet('suite', 3 + a.r * 2);
    setTimeout(() => { b.remove(); enCours = false; suivante(); }, 2000);
  }

  // ---------- le décor vivant ----------
  function peindreDecor() {
    const c = peindre(uni, fo.width, fo.height, moment);
    if (decorImg && decorImg.width === fo.width && fondu) { ancien = decorImg; fonduT = 0; }
    decorImg = c; fondu = false;
  }
  function peindre(uni, W, H, moment) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 0, H); uni.fond.forEach((x, i) => d.addColorStop(i / 2, x)); g.fillStyle = d; g.fillRect(0, 0, W, H);
    const tache = (x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, vide(col)); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; };
    const t = uni.decor;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (t === 'nebuleuse' ? 26 : 8); i++) tache(al(0, W), al(0, H), al(0.12, 0.42) * W, pris(uni.cols), t === 'nebuleuse' ? 0.13 : 0.07);
    if (t === 'nebuleuse') for (let i = 0; i < 260; i++) { g.globalAlpha = al(0.2, 0.9); g.fillStyle = '#fff'; const s = al(0.6, 2.2); g.fillRect(al(0, W), al(0, H), s, s); }
    if (t === 'rayons') for (let i = 0; i < 9; i++) { const x = al(-0.1, 1.1) * W, w = al(0.03, 0.1) * W; const q = g.createLinearGradient(0, 0, 0, H * 0.9); q.addColorStop(0, uni.cols[i % 3]); q.addColorStop(1, vide(uni.cols[i % 3])); g.globalAlpha = 0.16; g.fillStyle = q; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w * 3 - W * 0.1, H); g.lineTo(x - w - W * 0.1, H); g.fill(); }
    if (t === 'grille') { g.globalAlpha = 0.55; g.strokeStyle = uni.cols[1]; g.lineWidth = 1.5; const h = H * 0.55; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(W / 2 + i * 18, h); g.lineTo(W / 2 + i * W * 0.16, H); g.stroke(); } for (let i = 0; i < 12; i++) { const y = h + (H - h) * Math.pow(i / 11, 2); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } tache(W / 2, h, W * 0.5, uni.cols[1], 0.5); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const crete = (base, amp, pas, col, pointu) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); const ph = al(0, 9); for (let x = 0; x <= W + pas; x += pas) g.lineTo(x, H * base - (pointu ? al(0, amp) : (Math.sin(x * 0.006 + ph) + Math.sin(x * 0.014 + ph * 2) * 0.5) * amp * 0.5) * H); g.lineTo(W, H); g.fill(); };
    if (t === 'collines') { crete(0.72, 0.1, 8, 'rgba(0,0,0,.18)'); crete(0.83, 0.08, 8, 'rgba(0,0,0,.28)'); crete(0.93, 0.06, 8, 'rgba(0,0,0,.4)'); }
    if (t === 'montagnes') { crete(0.78, 0.26, 62, 'rgba(0,0,0,.25)', 1); crete(0.92, 0.2, 48, 'rgba(0,0,0,.42)', 1); }
    if (t === 'nuages') for (let i = 0; i < 34; i++) tache(al(0, W), al(0, 0.34) * H, al(0.08, 0.2) * W, '#0a0e16', 0.4);
    if (t === 'cristaux') for (let i = 0; i < 30; i++) { const x = al(0, W), b = i % 2 ? H : 0, h = al(0.08, 0.34) * H * (b ? -1 : 1), w = al(12, 38), co = pris(uni.cols); g.globalAlpha = al(0.15, 0.45); g.fillStyle = co; g.beginPath(); g.moveTo(x - w, b); g.lineTo(x, b + h); g.lineTo(x, b); g.fill(); g.globalAlpha *= 0.55; g.beginPath(); g.moveTo(x + w, b); g.lineTo(x, b + h); g.lineTo(x, b); g.fill(); }
    if (t === 'sapins') for (let q = 0; q < 2; q++) for (let x = al(-20, 20); x < W + 40; x += al(34, 62)) { const h = H * al(0.1, 0.19) * (q ? 1.25 : 1), b = H * (q ? 1.01 : 0.93); g.fillStyle = q ? '#0e2a22' : '#1d4438'; for (let e = 0; e < 3; e++) { const w = h * (0.2 + e * 0.09), y = b - h + e * h * 0.25; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h * 0.42); g.lineTo(x - w, y + h * 0.42); g.fill(); } if (q) for (let e = 0; e < 7; e++) tache(x + al(-h * 0.2, h * 0.2), b - al(0.1, 0.7) * h, 7, pris(uni.cols), 1); }
    if (t === 'coraux') { crete(0.9, 0.07, 8, 'rgba(0,20,40,.4)'); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const branche = (x, y, a, l, n) => { if (n < 0) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = n * 2.6 + 2; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); branche(X, Y, a - al(0.2, 0.6), l * 0.75, n - 1); branche(X, Y, a + al(0.2, 0.6), l * 0.75, n - 1); }; g.strokeStyle = pris(uni.cols); g.globalAlpha = 0.6; branche(al(0, W), H, -Math.PI / 2, al(0.035, 0.07) * H, 3); } g.globalAlpha = 1; }
    if (t === 'rouages') for (let i = 0; i < 15; i++) { const x = al(0, W), y = al(0, H), r = al(0.05, 0.17) * H, n = Math.round(r / 7) + 6; g.globalAlpha = 0.34; g.fillStyle = pris(['#8a5a2c', '#b9803c', '#5c3a1c', '#d9a860']); g.beginPath(); for (let k = 0; k < n * 4; k++) { const R1 = k % 4 < 2 ? r : r * 0.84, a = k * TAU / (n * 4); g.lineTo(x + Math.cos(a) * R1, y + Math.sin(a) * R1); } g.closePath(); g.moveTo(x + r * 0.35, y); g.arc(x, y, r * 0.35, 0, TAU, true); g.fill('evenodd'); g.globalAlpha = 1; }
    if (t === 'manoir') { tache(W * 0.14, H * 0.16, W * 0.3, '#fff3c4', 0.35); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(W * 0.14, H * 0.16, H * 0.07, 0, TAU); g.fill(); crete(0.9, 0.08, 8, '#0a0612'); for (const [x, w, h] of [[0.03, 0.06, 0.3], [0.08, 0.1, 0.22], [0.86, 0.07, 0.34], [0.92, 0.1, 0.25]]) { const X = x * W, L = w * W, T1 = H * (0.95 - h); g.fillStyle = '#0a0612'; g.fillRect(X, T1, L, H); g.beginPath(); g.moveTo(X - 8, T1); g.lineTo(X + L / 2, T1 - H * 0.12); g.lineTo(X + L + 8, T1); g.fill(); g.fillStyle = '#ffb04a'; for (let y = T1 + 18; y < H * 0.86; y += 34) if (Math.random() < 0.7) g.fillRect(X + L / 2 - 5, y, 10, 15); } }
    if (t === 'planete') { for (let i = 0; i < 200; i++) { g.globalAlpha = al(0.2, 0.9); g.fillStyle = '#fff'; g.fillRect(al(0, W), al(0, H), 1.6, 1.6); } g.globalAlpha = 1; const X = W * 0.1, Y = H * 0.24, r = H * 0.17, q = g.createLinearGradient(X - r, Y - r, X + r, Y + r); q.addColorStop(0, '#fff0d0'); q.addColorStop(0.5, '#d9a86a'); q.addColorStop(1, '#4a2c4a'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); for (let i = 0; i < 9; i++) { g.globalAlpha = 0.6; g.strokeStyle = i % 2 ? '#ffe9c0' : '#c79a7a'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y, r * (1.35 + i * 0.07), r * (0.3 + i * 0.016), -0.35, 0.1, Math.PI - 0.1); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#8f86b0'; g.beginPath(); g.arc(W * 0.95, H * 0.8, H * 0.05, 0, TAU); g.fill(); }
    if (t === 'arc') { ['#ff5d6c', '#ffb03a', '#ffe84a', '#5ad17a', '#4aa8ff', '#a87aff'].forEach((co, i) => { g.globalAlpha = 0.45; g.strokeStyle = co; g.lineWidth = H * 0.026; g.beginPath(); g.arc(W / 2, H * 1.02, H * (0.93 - i * 0.026), Math.PI, TAU); g.stroke(); }); g.globalAlpha = 1; for (let i = 0; i < 26; i++) tache(al(0, W), al(0.75, 1) * H, al(0.05, 0.14) * W, '#ffffff', 0.5); }
    if (t === 'vitrail') for (let i = 0; i < 2; i++) { const X = W * (i ? 0.93 : 0.07), Y = H * 0.4, r = Math.min(W * 0.16, H * 0.3); for (let a = 0; a < 16; a++) for (let c0 = 0; c0 < 4; c0++) { g.globalAlpha = al(0.35, 0.8); g.fillStyle = pris(uni.cols); g.strokeStyle = '#0a0814'; g.lineWidth = 3; const a0 = a * TAU / 16, a1 = a0 + TAU / 16, r0 = r * c0 / 4, r1 = r * (c0 + 1) / 4; g.beginPath(); g.arc(X, Y, r1, a0, a1); g.arc(X, Y, r0, a1, a0, true); g.closePath(); g.fill(); g.globalAlpha = 1; g.stroke(); } g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { g.globalAlpha = 0.09; g.fillStyle = uni.cols[k % 4]; g.beginPath(); g.moveTo(X, Y + (k - 2) * r * 0.3); g.lineTo(i ? 0 : W, H * (0.65 + k * 0.1)); g.lineTo(i ? 0 : W, H * (0.75 + k * 0.1)); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (t === 'estampe') { g.fillStyle = '#c8392e'; g.beginPath(); g.arc(W * 0.09, H * 0.2, H * 0.1, 0, TAU); g.fill(); for (const [b, a] of [[0.62, 0.16], [0.76, 0.24], [0.9, 0.4]]) { g.globalAlpha = a; crete(b, 0.2, 54, '#3a3632', 1); } g.globalAlpha = 0.75; g.strokeStyle = '#2c2824'; for (const x of [0.02, 0.05, 0.94, 0.975]) { g.lineWidth = 9; for (let y = H; y > H * al(0.05, 0.3); y -= 62) { g.beginPath(); g.moveTo(W * x, y); g.lineTo(W * x + 2, y - 56); g.stroke(); } } g.globalAlpha = 1; }
    if (t === 'eclipse') { const X = W * 0.5, Y = H * 0.5; for (let i = 0; i < 60; i++) { const a = al(0, TAU), L = al(0.55, 0.95) * H; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.1; g.fillStyle = pris(uni.cols); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); g.lineTo(X + Math.cos(a + 0.1) * L, Y + Math.sin(a + 0.1) * L); g.fill(); } g.globalCompositeOperation = 'source-over'; tache(X, Y, H * 0.9, '#ffb03a', 0.5); }
    if (t === 'colonnes') { for (let i = 0; i < 5; i++) tache(al(0, W), al(0, 0.5) * H, 0.2 * W, '#ffffff', 0.5); for (const x of [0.015, 0.085, 0.865, 0.935]) { const L = W * 0.048, X = W * x, q = g.createLinearGradient(X, 0, X + L, 0); q.addColorStop(0, '#cbb78a'); q.addColorStop(0.4, '#fffaf0'); q.addColorStop(1, '#a89060'); g.fillStyle = q; g.fillRect(X, H * 0.13, L, H); g.fillRect(X - 7, H * 0.1, L + 14, H * 0.03); g.strokeStyle = 'rgba(120,95,50,.3)'; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(X + L * k / 5, H * 0.13); g.lineTo(X + L * k / 5, H); g.stroke(); } } for (let i = 0; i < 30; i++) tache(al(0, W), al(0.85, 1.05) * H, al(0.06, 0.15) * W, '#ffffff', 0.7); }
    // --- décors du grand coffre ---
    if (t === 'pyramides') { for (let i = 0; i < 160; i++) { g.globalAlpha = al(0.2, 0.9); g.fillStyle = '#fff'; g.fillRect(al(0, W), al(0, 0.55) * H, 1.6, 1.6); } g.globalAlpha = 1; for (const [x, h] of [[0.06, 0.34], [0.2, 0.22], [0.82, 0.26], [0.95, 0.4]]) { const X = x * W, L = h * H * 0.85, b = H * 0.93; g.fillStyle = '#8a5a34'; g.beginPath(); g.moveTo(X, b - h * H); g.lineTo(X + L, b); g.lineTo(X - L, b); g.fill(); g.fillStyle = 'rgba(20,6,20,.45)'; g.beginPath(); g.moveTo(X, b - h * H); g.lineTo(X + L, b); g.lineTo(X + L * 0.25, b); g.fill(); } crete(0.95, 0.05, 8, '#3c2216'); }
    if (t === 'vagues') for (let q = 0; q < 6; q++) { const y = 0.62 + q * 0.075; crete(y, 0.05, 6, ['#1f5a70', '#1a4e64', '#154258', '#10364a', '#0b2a3c', '#07202f'][q]); }
    if (t === 'canyons') { for (const [q, co] of [[0, 'rgba(120,45,25,.55)'], [1, 'rgba(85,28,18,.8)']]) for (let x = al(-60, 0); x < W; x += al(120, 260)) { const l = al(60, 150), h = H * al(0.14, 0.3) * (q ? 0.8 : 1.3), b = H * 0.95; g.fillStyle = co; g.beginPath(); g.moveTo(x, b); g.lineTo(x + l * 0.14, b - h * 0.55); g.lineTo(x + l * 0.18, b - h); g.lineTo(x + l * 0.82, b - h); g.lineTo(x + l * 0.88, b - h * 0.5); g.lineTo(x + l, b); g.fill(); } crete(0.95, 0.04, 8, '#5a2416'); }
    if (t === 'ville') for (let q = 0; q < 3; q++) for (let x = al(-30, 0); x < W; ) { const l = al(28, 74), h = H * al(0.1, 0.3) * (1.35 - q * 0.3), y = H - h; g.fillStyle = ['#2a2a52', '#1c1c3c', '#101026'][q]; g.fillRect(x, y, l, h); g.fillStyle = uni.cols[0]; for (let a = x + 6; a < x + l - 7; a += 10) for (let b = y + 8; b < H - 8; b += 14) if (Math.random() < 0.34) { g.globalAlpha = al(0.3, 0.9); g.fillRect(a, b, 4, 6); } g.globalAlpha = 1; x += l + al(0, 7); }
    if (t === 'alveoles') { const r = H * 0.055; g.lineWidth = r * 0.16; for (let j = -1; j * r * 1.5 < H + r; j++) for (let i = -1; i * r * 1.74 < W + r; i++) { const X = i * r * 1.74 + (j % 2 ? r * 0.87 : 0), Y = j * r * 1.5; g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(X + Math.cos(a * TAU / 6 + TAU / 12) * r * 0.92, Y + Math.sin(a * TAU / 6 + TAU / 12) * r * 0.92); g.closePath(); g.globalAlpha = al(0.15, 0.7); g.fillStyle = pris(['#ffcf3a', '#ffb020', '#c97a10']); g.fill(); g.globalAlpha = 0.6; g.strokeStyle = '#ffe48a'; g.stroke(); } g.globalAlpha = 1; }
    if (t === 'projecteurs') { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const x = (i + 0.5) / 10 * W, a = al(-0.5, 0.5), co = uni.cols[i % 3], q = g.createLinearGradient(x, 0, x + Math.sin(a) * H, H); q.addColorStop(0, co); q.addColorStop(1, vide(co)); g.globalAlpha = 0.34; g.fillStyle = q; g.beginPath(); g.moveTo(x - 5, 0); g.lineTo(x + 5, 0); g.lineTo(x + Math.sin(a) * H + 90, H); g.lineTo(x + Math.sin(a) * H - 90, H); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#05020a'; for (let x = 0; x < W; x += 19) { g.beginPath(); g.arc(x, H + al(-6, 6), 15, 0, TAU); g.fill(); } }
    if (t === 'colonnes2') { for (let i = 0; i < 7; i++) { const x = al(0, 1) * W, q = g.createLinearGradient(0, 0, 0, H * 0.8); q.addColorStop(0, 'rgba(160,255,240,.28)'); q.addColorStop(1, 'rgba(160,255,240,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 130, H * 0.8); g.lineTo(x - 30, H * 0.8); g.fill(); } for (const x of [0.02, 0.1, 0.17, 0.83, 0.9, 0.97]) { const h = H * al(0.3, 0.72), l = W * 0.022, X = x * W, q = g.createLinearGradient(X - l, 0, X + l, 0); q.addColorStop(0, '#0e4052'); q.addColorStop(0.4, '#5fa8ac'); q.addColorStop(1, '#0b3040'); g.fillStyle = q; g.fillRect(X - l, H - h, l * 2, h); g.fillRect(X - l * 1.4, H - h, l * 2.8, l * 0.6); } crete(0.95, 0.05, 8, '#04202e'); }
    if (t === 'crateres') { for (let i = 0; i < 260; i++) { g.globalAlpha = al(0.2, 1); g.fillStyle = '#fff'; g.fillRect(al(0, W), al(0, 0.7) * H, 1.5, 1.5); } g.globalAlpha = 1; crete(0.78, 0.07, 8, '#6a6c7c'); crete(0.88, 0.05, 8, '#4c4e5e'); for (let i = 0; i < 15; i++) { const x = al(0, W), y = al(0.86, 0.99) * H, r = al(8, 34); g.fillStyle = '#2c2e3c'; g.beginPath(); g.ellipse(x, y, r, r * 0.3, 0, 0, TAU); g.fill(); g.strokeStyle = '#8c8ea0'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 1.5, r, r * 0.3, 0, 0.2, Math.PI - 0.2); g.stroke(); } }
    if (t === 'trounoir') { for (let i = 0; i < 320; i++) { g.globalAlpha = al(0.2, 1); g.fillStyle = pris(uni.cols); g.fillRect(al(0, W), al(0, H), 1.7, 1.7); } const X = W * 0.5, Y = H * 0.5; g.save(); g.translate(X, Y); g.rotate(-0.28); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const r = W * (0.3 + i * 0.0032); g.globalAlpha = 0.4 * (1 - i / 90); g.strokeStyle = pris(['#ff8a30', '#ffc070', '#ffeccc', '#b060ff']); g.lineWidth = al(1, 7); const a = al(0, TAU); g.beginPath(); g.ellipse(0, 0, r, r * 0.36, 0, a, a + al(2, 5)); g.stroke(); } g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (t === 'echiquiers') for (let q = 0; q < 2; q++) { const y0 = q ? 0 : H, s = q ? 1 : -1; for (let j = 0; j < 12; j++) { const a = Math.pow(0.74, j), b = Math.pow(0.74, j + 1), ya = y0 + s * H * 0.42 * (1 - a), yb = y0 + s * H * 0.42 * (1 - b); for (let i = -14; i < 14; i++) if ((i + j) & 1) { g.globalAlpha = 0.5 * a + 0.05; g.fillStyle = q ? '#7a7ae0' : '#c0c0ff'; g.beginPath(); g.moveTo(W / 2 + i * 110 * a, ya); g.lineTo(W / 2 + (i + 1) * 110 * a, ya); g.lineTo(W / 2 + (i + 1) * 110 * b, yb); g.lineTo(W / 2 + i * 110 * b, yb); g.fill(); } } g.globalAlpha = 1; }
    if (t === 'rayonnages') { const e = H / 6; for (let j = 0; j < 6; j++) { g.fillStyle = '#1c0f07'; g.fillRect(0, j * e, W, e); for (let x = 2; x < W; ) { const l = al(8, 20), h = e * al(0.58, 0.84); g.fillStyle = pris(['#7a2f28', '#2f5a48', '#8a6428', '#34487a', '#5a3068', '#8a7a58']); g.globalAlpha = 0.75; g.fillRect(x, (j + 1) * e - h - 8, l, h); g.fillStyle = '#ffd890'; g.globalAlpha = 0.5; g.fillRect(x + 1, (j + 1) * e - h * 0.8 - 8, l - 2, 2); x += l + 1.5; } g.globalAlpha = 1; g.fillStyle = '#5c3a1e'; g.fillRect(0, (j + 1) * e - 8, W, 8); } tache(W * 0.1, H * 0.8, W * 0.35, '#ffb050', 0.45); tache(W * 0.9, H * 0.8, W * 0.35, '#ffb050', 0.45); }
    if (uni.astre) { const [co, x, y, r] = uni.astre; tache(x * W, y * H, r * H * 3.4, co, 0.5); g.globalAlpha = 0.95; g.fillStyle = co; g.beginPath(); g.arc(x * W, y * H, r * H, 0, TAU); g.fill(); g.globalAlpha = 1; }
    const poserEmoji = (e, x, y, z) => { g.font = z + 'px "Segoe UI Emoji", "Segoe UI Symbol", serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(e, x, y); };
    if (uni.ciel && '🌍🌈'.includes(uni.ciel[0])) { g.globalAlpha = 0.9; poserEmoji(uni.ciel[0], W * 0.09, H * 0.27, H * 0.2); }
    else if (uni.ciel) for (let i = 0; i < 7; i++) { g.globalAlpha = al(0.35, 0.8); poserEmoji(uni.ciel[i % uni.ciel.length], (i + al(0.2, 0.8)) / 7 * W, al(0.1, 0.5) * H, H * al(0.05, 0.1)); }
    g.globalAlpha = 1;
    if (uni.sol) { const n = Math.max(6, Math.round(W / 95)); let avant = ''; for (let i = 0; i < n; i++) { const z = H * al(0.07, 0.15); avant = pris(uni.sol.filter((e) => e !== avant)) || avant; poserEmoji(avant, (i + al(0.25, 0.75)) / n * W, H * al(0.95, 0.985), z); } }
    // moment du jour : la lumière change pendant la partie
    const m = MOMENTS[moment];
    if (m) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, m.a); q.addColorStop(1, m.b); g.globalCompositeOperation = m.c; g.globalAlpha = m.o; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; if (m.etoiles) for (let i = 0; i < 90; i++) { g.globalAlpha = al(0.2, 0.9); g.fillStyle = '#fff'; g.fillRect(al(0, W), al(0, H * 0.6), 1.7, 1.7); } g.globalAlpha = 1; }
    if (dore('u', uni)) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) tache(al(0, W), al(0, H), al(0.08, 0.25) * W, '#ffcf4a', 0.16); g.globalCompositeOperation = 'source-over'; }
    if (diamant('u', uni)) { for (let i = 0; i < 70; i++) { const x = al(0, W), y = al(0, H), z = al(2, 7); g.globalAlpha = al(0.3, 0.95); g.fillStyle = pris(['#fff', '#bff4ff', '#e6d4ff']); g.beginPath(); g.moveTo(x, y - z); g.lineTo(x + z * 0.3, y); g.lineTo(x, y + z); g.lineTo(x - z * 0.3, y); g.fill(); } g.globalAlpha = 1; }
    return c;
  }
  const MOMENTS = [null, { a: '#ff7a3a', b: '#7a2a8a', c: 'overlay', o: 0.55 }, { a: '#0a1240', b: '#1a2a6a', c: 'multiply', o: 0.6, etoiles: 1 }, { a: '#8ad0ff', b: '#ffb0d0', c: 'soft-light', o: 0.75 }, { a: '#ffe08a', b: '#ff6ad0', c: 'overlay', o: 0.4 }];
  let moment = 0, fondu = false, ancien = null, fonduT = 0, evenement = null, mesCoups = 0;
  // le décor change de lumière en fondu (3 s) tous les quelques coups
  function autreMoment() { let m; do m = Math.floor(al(0, MOMENTS.length)); while (m === moment); moment = m; fondu = true; peindreDecor(); }
  function semer() { amb = ambiance(uni, fo.width, fo.height); }
  function ambiance(uni, W, H) {
    const amb = [], n = Math.round({ scintille: 46, pluie: 90, flotte: 34 }[uni.mvt] || 42);
    for (let i = 0; i < n; i++) amb.push({ x: al(0, W), y: al(0, H), r: uni.mvt === 'pluie' ? al(12, 26) : al(4, 13), v: al(0.5, 1.4), ph: al(0, TAU), rot: al(0, TAU), im: image(uni.part, pris(uni.cols)) });
    return amb;
  }
  function flotter(fx, uni, amb, W, H, dt, T) {
    const add = ['lueur', 'etoile', 'carre', 'losange'].includes(uni.part);
    fx.globalCompositeOperation = add ? 'lighter' : 'source-over';
    for (const p of amb) {
      let a = 0.75, sx = 1;
      if (uni.mvt === 'tombe') { p.y += 26 * p.v * dt; p.x += Math.sin(T * 0.8 + p.ph) * 22 * dt + 8 * dt; p.rot += dt * p.v * 0.8; sx = Math.cos(T * p.v * 1.6 + p.ph) * 0.75 + 0.25; }
      else if (uni.mvt === 'monte') { p.y -= 30 * p.v * dt; p.x += Math.sin(T * 1.3 + p.ph) * 14 * dt; }
      else if (uni.mvt === 'pluie') { p.y += 620 * p.v * dt; p.rot = 0; a = 0.35; }
      else if (uni.mvt === 'flotte') { p.x += Math.cos(T * 0.5 * p.v + p.ph) * 20 * dt; p.y += Math.sin(T * 0.7 * p.v + p.ph * 2) * 17 * dt; a = 0.45 + 0.45 * Math.sin(T * 1.7 * p.v + p.ph); if (uni.part === 'coeur') p.rot = Math.sin(T + p.ph) * 0.3; }
      else { a = 0.5 + 0.5 * Math.sin(T * 1.4 * p.v + p.ph); p.rot += dt * 0.15; if (uni.part === 'jeton') sx = Math.cos(T * p.v + p.ph); }
      if (p.y > H + 20) { p.y = -20; p.x = al(0, W); } else if (p.y < -20) { p.y = H + 20; p.x = al(0, W); }
      if (p.x > W + 20) p.x = -20; else if (p.x < -20) p.x = W + 20;
      fx.globalAlpha = Math.max(0, a); fx.save(); fx.translate(p.x, p.y); fx.rotate(p.rot); fx.scale(sx || 0.05, 1); fx.drawImage(p.im, -p.r, -p.r, p.r * 2, p.r * 2); fx.restore();
    }
  }
  function dessinerFond(dt, T) {
    const W = fo.width, H = fo.height;
    if (!decorImg) return;
    fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1; fx.drawImage(decorImg, 0, 0);
    if (ancien) { fonduT += dt / 3; if (fonduT >= 1) ancien = null; else { fx.globalAlpha = 1 - fonduT; fx.drawImage(ancien, 0, 0); fx.globalAlpha = 1; } }
    if (uni.decor === 'aurore') { fx.globalCompositeOperation = 'lighter'; for (let b = 0; b < 3; b++) for (let x = 0; x < W; x += 14) { const y = H * (0.16 + b * 0.1) + Math.sin(x * 0.009 + T * 0.5 + b * 2) * 34 + Math.sin(x * 0.021 - T * 0.3) * 15, h = H * 0.22 * (1 + 0.4 * Math.sin(x * 0.03 + T + b)); fx.globalAlpha = 0.085 + 0.05 * Math.sin(x * 0.05 + T * 1.3); const im = image('goutte', uni.cols[b]); fx.drawImage(im, 26, 0, 12, 64, x, y, 16, h); } }
    flotter(fx, uni, amb, W, H, dt, T);
    // de temps en temps, il se passe quelque chose dans le ciel
    if (!evenement && Math.random() < dt / 22) evenement = { q: pris(['filantes', 'filantes', 'nuee', 'ballons', 'halo']), t: 0, d: 7, y: al(0.1, 0.5) * H, s: pris([-1, 1]), l: Array.from({ length: 9 }, () => [al(0, 1), al(0, 1), al(0, 1)]) };
    if (evenement) {
      const v = evenement, k = (v.t += dt) / v.d; fx.save();
      if (k >= 1) evenement = null;
      else if (v.q === 'filantes') { fx.globalCompositeOperation = 'lighter'; fx.lineCap = 'round'; for (const [a, b, c] of v.l) { const e = (k - a * 0.8) / 0.13; if (e < 0 || e > 1) continue; const x = (b * 1.3 - 0.15 + e * 0.35 * v.s) * W, y = (c * 0.5 + e * 0.3) * H, g = fx.createLinearGradient(x, y, x - 0.12 * W * v.s, y - 0.1 * H); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); fx.globalAlpha = Math.sin(Math.PI * e); fx.strokeStyle = g; fx.lineWidth = 3; fx.beginPath(); fx.moveTo(x, y); fx.lineTo(x - 0.12 * W * v.s, y - 0.1 * H); fx.stroke(); } }
      else if (v.q === 'nuee') { fx.globalAlpha = 0.9; fx.font = '26px serif'; fx.fillStyle = '#fff'; v.l.forEach(([a, b], i) => { const x = (k * 1.5 - 0.25) * W - Math.abs(i - 4) * 30; fx.save(); fx.translate(v.s > 0 ? x : W - x, v.y + (i - 4) * 17 + Math.sin(v.t * 4 + a * 6) * 6); if (v.s > 0) fx.scale(-1, 1); fx.fillText(uni.visite, 0, 0); fx.restore(); }); }
      else if (v.q === 'ballons') { fx.globalAlpha = 0.95; fx.fillStyle = '#fff'; v.l.slice(0, 5).forEach(([a, b, c], i) => { fx.font = 24 + c * 26 + 'px serif'; fx.fillText(i % 2 ? '🎈' : '🎏', (a * 0.9 + 0.05) * W + Math.sin(v.t + b * 6) * 14, H * (1.15 - k * (1.3 + b * 0.5))); }); }
      else { fx.globalCompositeOperation = 'lighter'; const o = Math.sin(Math.PI * k); for (let i = 0; i < 3; i++) { fx.globalAlpha = o * 0.35; fx.strokeStyle = uni.cols[i]; fx.lineWidth = 16; fx.beginPath(); fx.arc(W / 2, H / 2, H * (0.3 + k * 0.5 + i * 0.05), 0, TAU); fx.stroke(); } }
      fx.restore();
    }
    // un visiteur passe de temps en temps derrière l'échiquier
    if (!visiteur && Math.random() < dt / 16) visiteur = { s: Math.random() < 0.5 ? 1 : -1, t: 0, y: al(0.15, 0.8) * H, d: al(5, 8) };
    if (visiteur) { const v = visiteur; v.t += dt; const k = v.t / v.d; if (k > 1) visiteur = null; else { fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 0.95; fx.save(); fx.translate(v.s > 0 ? -50 + k * (W + 100) : W + 50 - k * (W + 100), v.y + Math.sin(v.t * 2.2) * 26); if (v.s > 0) fx.scale(-1, 1); fx.font = '46px serif'; fx.textAlign = 'center'; fx.fillStyle = '#fff'; fx.fillText(uni.visite, 0, 0); fx.restore(); } }
    fx.globalAlpha = 1;
  }

  // ---------- boucle ----------
  const visible = () => !!(R.on && plat && fo && fo.parentElement && fo.offsetParent);
  function lancer() { if (!boucle) { tPrec = performance.now(); boucle = requestAnimationFrame(image1); } }
  function image1(T) {
    // (boucle reste pris pendant l'image : un effet lancé ici ne doit pas ouvrir une deuxième boucle)
    const brut = (T - tPrec) / 1000, dt = borne(brut, 0.001, 0.05); tPrec = T;
    // ordinateur lent : moins de particules, tout seul
    if (brut < 0.5) lent = borne(lent + (brut > 0.03 ? -0.02 : 0.004), 0.35, 1);
    const montre = visible();
    if (montre && ++img2 % 2 === 0) dessinerFond(Math.min(0.08, dt * 2), T / 1000);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.clearRect(0, 0, innerWidth, innerHeight);
    const faire = (a) => { cx.save(); try { a.f(borne(a.t / a.d, 0, 1), a.t, dt); } catch (e) { a.t = a.d; } cx.restore(); };
    for (const a of actes) { a.t += dt; if (a.t >= 0 && a.debut && !a.ok) { a.ok = true; a.debut(); } }
    const vifs = actes.filter((a) => a.t >= 0 && a.t <= a.d);
    vifs.filter((a) => a.dessous).forEach(faire); vifs.filter((a) => !a.dessous && !a.texte).forEach(faire);
    for (const p of parts) {
      p.t += dt; if (p.t < 0) continue;
      const k = p.t / p.vie; if (k >= 1) continue;
      const f = Math.exp(-p.fr * dt); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      cx.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; cx.globalAlpha = k > 0.55 ? (1 - k) / 0.45 : 1;
      const r = p.r * (p.add ? 1 - k * 0.5 : 1), c = Math.cos(p.rot) * dpr, s = Math.sin(p.rot) * dpr, q = p.flip ? Math.cos(p.t * 8 + p.rot) || 0.1 : 1;
      cx.setTransform(c * q, s * q, -s, c, p.x * dpr, p.y * dpr); cx.drawImage(p.im, -r, -r, 2 * r, 2 * r);
    }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vifs.filter((a) => a.texte).forEach(faire);
    parts = parts.filter((p) => p.t < p.vie); actes = actes.filter((a) => a.t <= a.d);
    if (secousse > 0.3 && trembleEl) { trembleEl.style.transform = 'translate(' + al(-1, 1) * secousse + 'px,' + al(-1, 1) * secousse + 'px)'; secousse *= Math.exp(-7 * dt); }
    else if (secousse) { secousse = 0; if (trembleEl) trembleEl.style.transform = ''; }
    boucle = montre || parts.length || actes.length || secousse ? requestAnimationFrame(image1) : 0;
  }

  // ---------- branchement ----------
  const cadre = () => plat.cadre.getBoundingClientRect();
  function centre(nom) { const r = cadre(), p = plat._centre(nom), e = trembleEl && secousse ? 0 : 0; return { x: r.left + p.x + e, y: r.top + p.y, t: plat.tCase }; }
  function poser(pl) {
    creer();
    if (plat && plat !== pl) deshabiller(plat);
    plat = pl; trembleEl = pl.cadre;
    const z = pl.racine.parentElement;
    if (fo.parentElement !== z) { document.querySelectorAll('.zone-jeu.spectacle').forEach((x) => x.classList.remove('spectacle')); z.classList.add('spectacle'); z.insertBefore(fo, z.firstChild); }
  }
  function habiller() {
    const s = plat.racine.style;
    s.setProperty('--claire', uni.claire); s.setProperty('--foncee', uni.foncee);
const a = uni.cols[0], b = uni.cols[1], q = plat.cadre;
    q.style.boxShadow = tenue.c.b(a, b) + ', 0 10px 34px rgba(0,0,0,.55)';
    q.classList.toggle('sp-bat', tenue.c.k === 'sp-bat'); q.classList.toggle('sp-teinte', tenue.c.k === 'sp-teinte');
    s.setProperty('--sp-piece', tenue.p.b ? tenue.p.b(a, b) : 'none'); plat.racine.classList.toggle('sp-pieces', !!tenue.p.b);
  }
  function deshabiller(pl) { for (const v of ['--claire', '--foncee', '--sp-piece']) pl.racine.style.removeProperty(v); pl.racine.classList.remove('sp-pieces'); pl.cadre.classList.remove('sp-bat', 'sp-teinte'); pl.cadre.style.boxShadow = ''; pl.cadre.style.transform = ''; }
  function entrer(u, neuf) {
    uni = u; habiller(); visiteur = null; tailler(); lancer();
    const r = cadre(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    vague(x, y, uni.cols[0], 1.1);
    for (let i = 0; i < 4; i++) jet(i % 2 ? r.right : r.left, i < 2 ? r.top : r.bottom, 9, { v0: 60, v1: 320, a: Math.atan2(y - (i < 2 ? r.top : r.bottom), x - (i % 2 ? r.right : r.left)), ouv: 0.6, g: 60, r0: 6, r1: 14, flip: true });
    if (neuf) annoncer(uni.sym, uni.nom, 1, true, uni.c ? '' : NEUF);
  }
  // nouvelle partie ou nouveau problème : un autre univers
  function nouveau(pl) {
    if (!R.on) return;
    poser(pl); actes = []; parts = []; combo = {};
    if (!pl.tCase) { setTimeout(() => { if (R.on && plat === pl && plateauActuel() === pl) nouveau(pl); }, 120); return; }
    for (const c of 'tcpg') tenue[c] = tirer(c);
    moment = 0; mesCoups = 0; evenement = null; ancien = null; file.length = 0;
    const fixe = UNI[R.choix.u], l = UNIVERS.filter((x) => aMoi('u', x) && !dernieres.includes(x.id)), u = fixe && aMoi('u', fixe) ? fixe : pris(l);
    dernieres.push(u.id); if (dernieres.length > 6) dernieres.shift();
    const neuf = !R.unis[u.id]; attente = { u: u.id, f: {} }; window.Collection.debut();
    entrer(u, neuf); musique(u); window.Collection.majBouton();
  }
  // la musique ne change pas à chaque problème : au moins deux minutes et demie par thème
  let musiqueDepuis = -1e9;
  function musique(u, force) {
    const M = window.Musique, fixe = R.choix.m;
    if (!R.on || !R.son.m) { M.theme(null); return; }
    M.douce(false);
    if (fixe && M.THEMES[fixe] && aMoi('m', { id: fixe, c: M.THEMES[fixe].c })) { M.theme(fixe); return; }
    if (!force && M.courant && performance.now() - musiqueDepuis < 150000) return;
    const libres = LISTES.m.filter((x) => x.c && aMoi('m', x));
    musiqueDepuis = performance.now(); M.theme(libres.length && Math.random() < 0.3 ? pris(libres).id : u.mus || u.id);
  }
  const reglerSon = () => window.Musique.regler(R.son.m / 10, R.son.e / 10);
  const caseRoi = (fenPos, blanc) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = fenPos.cases[r][c]; if (p && p.l === (blanc ? 'K' : 'k')) return 'abcdefgh'[c] + (8 - r); } return null; };

  /* un coup vient d'être joué (appelé AVANT le nouveau dessin du plateau) :
     i = { uci, prise, echec, roque, promo, mat, camp: qui a joué, moi: c'est le joueur, elan: compter les suites de prises et d'échecs } */
  function coup(pl, i) {
    if (!R.on) return;
    if (plat !== pl) { poser(pl); habiller(); tailler(); }
    const avant = i.avant || pl.position; // la position d'avant le coup
    if (!avant || !pl.tCase) return;
    const de = i.uci.slice(0, 2), vers = i.uci.slice(2, 4), A = centre(de), B = centre(vers), t = B.t, d = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    // traînée
    const col = pris(uni.cols), sty = TRAINS.indexOf(tenue.t), a0 = Math.atan2(B.y - A.y, B.x - A.x);
    const lp = pl._lettreEn(avant, de);
    if (tenue.t.f) tenue.t.f(A, B, t, a0, imgPiece(lp || 'P')); else acte(0.5, (k) => { cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round'; const e = Math.min(1, k * 3); cx.globalAlpha = (1 - k) * 0.75; if (sty === 0) { const g = cx.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, vide(col)); g.addColorStop(1, col); cx.strokeStyle = g; cx.lineWidth = t * 0.34 * (1 - k); cx.beginPath(); cx.moveTo(A.x, A.y); cx.lineTo(A.x + (B.x - A.x) * e, A.y + (B.y - A.y) * e); cx.stroke(); } else if (sty === 1) { cx.strokeStyle = col; cx.lineWidth = 3; for (const q of [-1, 1]) { cx.beginPath(); for (let s = 0; s <= e; s += 0.05) { const o = Math.sin(s * 9 + k * 6) * q * t * 0.17; cx.lineTo(A.x + (B.x - A.x) * s - Math.sin(a0) * o, A.y + (B.y - A.y) * s + Math.cos(a0) * o); } cx.stroke(); } } else { cx.fillStyle = col; for (let s = 0.1; s < e; s += t * 0.42 / d) { cx.beginPath(); cx.arc(A.x + (B.x - A.x) * s, A.y + (B.y - A.y) * s, t * 0.11 * (1 - k) * (0.5 + s), 0, TAU); cx.fill(); } } }, { dessous: true });
    jet((A.x + B.x) / 2, (A.y + B.y) / 2, i.moi ? 10 : 6, { large: Math.abs(B.x - A.x) / 2, haut: Math.abs(B.y - A.y) / 2 || 4, v1: 50, g: 30, r0: 3, r1: 8, delai: 0.15 });
    onde(B.x, B.y, t * 0.85, col, { delai: 0.15, d: 0.4 });
    if (i.moi && ++mesCoups % 7 === 0) autreMoment();
    let lettrePrise = '';
    // prise
    if (i.prise) {
      let ou = vers, l = pl._lettreEn(avant, vers);
      if (!l) { ou = vers[0] + de[1]; l = pl._lettreEn(avant, ou); } // en passant
      if (l) {
        lettrePrise = l.toLowerCase();
        const C = centre(ou), f = tirerFin(), neuf = !R.fins[f.id] && !attente.f[f.id] && !f.c;
        if (!i.avant) pl.sansEclat = true; dernFins.push(f.id); if (dernFins.length > 3) dernFins.shift();
        if (i.moi) attente.f[f.id] = (attente.f[f.id] || 0) + 1;
        jouerFin(f, { x: C.x, y: C.y, t, l, im: imgPiece(l), dx: (B.x - A.x) / d, dy: (B.y - A.y) / d });
        if (!i.mat) annoncer(f.sym, f.nom, f.r, neuf && i.moi, neuf && i.moi ? NEUF : '');
      }
    }
    if (i.roque) { const X = [B, centre((i.uci[2] > 'e' ? 'f' : 'd') + de[1])]; for (const p of X) { acte(1, (k) => { cx.globalCompositeOperation = 'lighter'; const h = t * 5 * doux(Math.min(1, k * 2)), g = cx.createLinearGradient(0, p.y + t / 2, 0, p.y + t / 2 - h); g.addColorStop(0, uni.cols[0]); g.addColorStop(1, vide(uni.cols[0])); cx.globalAlpha = (1 - k) * 0.7; cx.fillStyle = g; cx.fillRect(p.x - t * 0.42, p.y + t / 2 - h, t * 0.84, h); }); jet(p.x, p.y + t * 0.4, 16, { a: -Math.PI / 2, ouv: 0.3, v0: t, v1: t * 5, g: 60, large: t * 0.4, haut: 3 }); } texte(i.uci[2] > 'e' ? '🏰 Roi à l’abri' : '🏰 Grand roque', { taille: t * 0.55, d: 1.1 }); trembler(4); window.Musique.effet('roque'); }
    if (i.promo) { window.Musique.effet('promo'); acte(1.5, (k, s) => { cx.globalCompositeOperation = 'lighter'; cx.save(); cx.translate(B.x, B.y); for (let q = 0; q < 12; q++) { cx.save(); cx.rotate(q * TAU / 12 + s * 0.7); cx.globalAlpha = (1 - k) * 0.35; cx.fillStyle = q % 2 ? '#ffe08a' : uni.cols[0]; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(t * 4 * doux(k), -t * 0.36); cx.lineTo(t * 4 * doux(k), t * 0.36); cx.fill(); cx.restore(); } cx.restore(); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = Math.min(1, (1 - k) * 3); cx.font = t * 0.9 + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('👑', B.x, B.y - t * (0.5 + doux(k) * 0.7)); }); jet(B.x, B.y, 50, { type: 'etoile', cols: ['#ffe08a', '#fff', uni.cols[0]], v0: t, v1: t * 7, add: true, g: 90, vie1: 1.7 }); vague(B.x, B.y, '#ffe08a', 1.1); texte('Promotion !', { taille: t * 0.85, c1: '#ffe08a', c2: '#ff9a2e' }); }
    // suites de prises et d'échecs (partie)
    if (i.elan && i.moi) { if (i.prise || i.echec) { const n = combo[i.camp] = (combo[i.camp] || 0) + 1; if (n >= 2 && !i.mat) suite(n, 'Élan'); } else combo[i.camp] = 0; }
    if (i.echec && !i.mat) {
      const roi = caseRoi(avant, i.camp !== 'w'); // le roi en échec n'a pas bougé
      if (roi) { const K = centre(roi), v = Math.floor(al(0, 4)), rouge = '#ff4a4a';
        if (!i.prise) window.Musique.effet('echec');
        if (v === 0) for (let q = 0; q < 5; q++) { const a = q * TAU / 5 + al(-0.3, 0.3); eclair(K.x + Math.cos(a) * t * 2.2, K.y + Math.sin(a) * t * 2.2, K.x, K.y, rouge, 0.5, 0.15 + q * 0.05); }
        else if (v === 1) acte(1.1, (k, s) => { cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = rouge; cx.globalAlpha = Math.min(1, k * 6) * (1 - k); cx.lineWidth = 4; const r0 = t * (1.9 - 1.2 * doux(Math.min(1, k * 2))); for (let q = 0; q < 4; q++) { const a = q * TAU / 4 + s * 2.4; cx.beginPath(); cx.arc(K.x, K.y, r0, a, a + 1); cx.stroke(); cx.beginPath(); cx.moveTo(K.x + Math.cos(a + 0.5) * r0 * 0.8, K.y + Math.sin(a + 0.5) * r0 * 0.8); cx.lineTo(K.x + Math.cos(a + 0.5) * r0 * 1.25, K.y + Math.sin(a + 0.5) * r0 * 1.25); cx.stroke(); } }, { delai: 0.12 });
        else if (v === 2) { for (let q = 0; q < 3; q++) onde(K.x, K.y, t * (1 + q * 0.5), rouge, { delai: 0.12 + q * 0.13 }); vague(K.x, K.y, rouge, 0.9); }
        else acte(0.9, (k) => { cx.globalCompositeOperation = 'lighter'; const e = doux(Math.min(1, k * 2.5)); cx.globalAlpha = (1 - k) * 0.85; cx.strokeStyle = rouge; cx.lineWidth = t * 0.1 * (1 - k); cx.beginPath(); cx.moveTo(B.x, B.y); cx.lineTo(B.x + (K.x - B.x) * e, B.y + (K.y - B.y) * e); cx.stroke(); cx.beginPath(); cx.arc(K.x, K.y, t * 0.6 * e, 0, TAU); cx.stroke(); }, { delai: 0.1 });
        texte(pris(['Échec !', 'Échec au roi !', 'Échec !']), { taille: t * 0.62, y: borne((K.y - cadre().top) / cadre().height + (K.y < cadre().top + t * 1.5 ? 0.16 : -0.13), 0.1, 0.92), c1: '#ff9a8a', c2: rouge, d: 1 }); trembler(5); }
    }
    if (i.mat) { const roi = caseRoi(avant, i.camp !== 'w'); mat(roi ? centre(roi) : B, i.moi, i.camp); }
    if (i.moi) window.Collection.coup({ prise: lettrePrise, avec: (lp || '').toLowerCase(), echec: i.echec, roque: i.roque, promo: i.promo, mat: i.mat, combo: combo[i.camp] || 0, x: B.x, y: B.y, cle: i.cle, n: i.n, ami: i.ami });
  }
  function jouerFin(f, c) { const go = () => { bonus = 1 + 0.3 * etoiles(R.fins[f.id]); f.f(c); if (dore('f', f)) { jet(c.x, c.y, 26, { type: 'etoile', cols: ['#ffcf4a', '#fff2c0'], v0: c.t, v1: c.t * 6, add: true, vie1: 1.5 }); halo(c.x, c.y, c.t * 1.8, '#ffcf4a', 0.8); } if (diamant('f', f)) { jet(c.x, c.y, 34, { type: 'losange', cols: ['#bff4ff', '#fff', '#e6d4ff'], v0: c.t * 2, v1: c.t * 9, add: true, vie1: 1.8 }); vague(c.x, c.y, '#bff4ff', 0.9); } bonus = 1; window.Musique.effet(f.id); }; if (c.im.complete && c.im.naturalWidth) go(); else c.im.addEventListener('load', go, { once: true }); }
  // × 2, × 3… : plus la suite est longue, plus c'est grand
  function suite(n, mot) {
    const r = cadre(), t = plat.tCase, k = Math.min(n, 10);
    if (n > R.combo) { R.combo = n; garder(); }
    texte(mot + ' × ' + n + (n >= 10 ? ' 🔥🔥' : n >= 5 ? ' 🔥' : ''), { taille: t * (0.5 + k * 0.05), y: 0.14, d: 1.2 });
    for (const x of [r.left, r.right]) jet(x, r.bottom, 5 + k * 3, { a: x === r.left ? -1.1 : -2.04, ouv: 0.3, v0: t * 5, v1: t * (9 + k), g: t * 9, flip: true, vie0: 0.9, vie1: 1.7 });
    window.Musique.effet('suite', k);
  }
  // problème : bon coup, mauvais coup, réussi
  function juste(pl, vers, n) { if (!R.on || plat !== pl) return; const c = centre(vers); window.Musique.effet('juste'); window.Collection.juste(n); halo(c.x, c.y, c.t * 1.3, '#8fff8a', 0.6); onde(c.x, c.y, c.t * 1.6, '#8fff8a', { d: 0.6 }); jet(c.x, c.y, 14, { type: 'etoile', cols: ['#b9ff9a', '#fff'], v1: c.t * 4, add: true }); if (n >= 2) suite(n, pris(['Juste', 'Série', 'Précision'])); }
  function faux(pl, vers) { if (!R.on || plat !== pl) return; const c = centre(vers); window.Musique.effet('faux'); acte(0.6, (k) => { cx.globalAlpha = 1 - k; cx.strokeStyle = '#ff5a5a'; cx.lineCap = 'round'; cx.lineWidth = c.t * 0.11; const e = c.t * 0.34 * doux(Math.min(1, k * 4)); cx.beginPath(); cx.moveTo(c.x - e, c.y - e); cx.lineTo(c.x + e, c.y + e); cx.moveTo(c.x + e, c.y - e); cx.lineTo(c.x - e, c.y + e); cx.stroke(); }); trembler(4); }
  function fusee(x, y, delai) {
    const col = pris(uni.cols), bas = cadre().bottom, x0 = x + al(-60, 60), t = plat.tCase, forme = pris(['rond', 'anneau', 'coeur', 'palmier', 'double']);
    acte(0.55, (k) => { const e = doux(k); parts.push({ x: x0 + (x - x0) * e, y: bas + (y - bas) * e, vx: al(-14, 14), vy: 40, g: 40, fr: 1, r: al(4, 8), rot: 0, vr: 0, t: 0, vie: 0.4, im: image('lueur', '#ffe9b0'), add: true }); }, { delai });
    plusTard(delai + 0.55, () => {
      halo(x, y, t * 1.7, col, 0.5); window.Musique.effet('fusee');
      const n = Math.round(54 * F()), v = t * al(3, 5.2);
      for (let i = 0; i < n && parts.length < 1500; i++) { const a = i * TAU / n; let vx = Math.cos(a), vy = Math.sin(a), s = forme === 'rond' ? Math.sqrt(Math.random()) : forme === 'double' ? (i % 2 ? 1 : 0.5) : forme === 'palmier' ? (i % 6 / 6 + 0.25) : 1; if (forme === 'coeur') { vx = Math.pow(Math.sin(a), 3); vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; } if (forme === 'palmier') { const q = Math.round(a / (TAU / 9)) * TAU / 9; vx = Math.cos(q); vy = Math.sin(q); } parts.push({ x, y, vx: vx * v * s, vy: vy * v * s, g: t * 1.3, fr: 1.5, r: al(5, 10), rot: a, vr: 3, t: 0, vie: al(0.9, 1.7), im: image(i % 3 ? 'lueur' : 'etoile', forme === 'double' && i % 2 ? '#fff' : col), add: true }); }
    });
  }
  function mat(K, moi, camp) {
    const r = cadre(), t = plat.tCase, l = camp === 'w' ? 'k' : 'K', im = imgPiece(l), v = FINALES.indexOf(tenue.g);
    window.Musique.effet(moi === false ? 'perdu' : 'mat'); window.Musique.douce(true);
    if (moi === false) { // perdu : sobre, le roi se couche sous une pluie de cendres
      voile('#05060c', 0.45, 2.6); onde(K.x, K.y, t * 2, '#9fb0cc', { d: 1 }); texte('Échec et mat', { taille: t * 0.9, c1: '#cfd8ea', c2: '#7d8aa6', d: 2.3, delai: 0.3 }); jet(r.left + r.width / 2, r.top, 50, { type: 'flocon', cols: ['#9aa6bb', '#cfd8ea'], large: r.width / 2, haut: 10, a: Math.PI / 2, v0: 30, v1: 130, g: 20, r0: 4, r1: 9, vie0: 1.5, vie1: 3 }); return;
    }
    trembler(12); voile('#070512', 0.4, 2);
    if (v === 0) { const P = Array.from({ length: 15 }, () => { const a = al(0, TAU), d = al(2, 7) * t; return chemin(K.x, K.y, K.x + Math.cos(a) * d, K.y + Math.sin(a) * d, t * 0.4); }); acte(2.4, (k) => { cx.globalAlpha = Math.min(1, (1 - k) * 2); for (const [w, co] of [[7, uni.cols[0]], [2, '#fff']]) { cx.strokeStyle = co; cx.lineWidth = w * (1 - k * 0.5); for (const p of P) { cx.beginPath(); const n = Math.ceil(p.length * doux(Math.min(1, k * 4))); for (let i = 0; i < n; i++) cx.lineTo(p[i][0], p[i][1]); cx.stroke(); } } }, { dessous: true }); }
    else if (v === 1) { for (let i = 0; i < 5; i++) eclair(al(r.left, r.right), r.top - 20, K.x, K.y, uni.cols[i % uni.cols.length], 0.55, i * 0.15); }
    else if (tenue.g.f) tenue.g.f(K, t, r);
    else for (let i = 0; i < 5; i++) onde(K.x, K.y, t * (2 + i * 1.7), uni.cols[i % uni.cols.length], { d: 1.3, delai: i * 0.13 });
    vague(K.x, K.y, uni.cols[0], 1.5); halo(K.x, K.y, t * 2.6, '#fff', 0.7);
    jet(K.x, K.y, 80, { v0: t * 2, v1: t * 10, g: t * 5, saut: t * 2, flip: true, vie0: 1, vie1: 2.3 }); void im;
    texte('Échec et mat !', { taille: t * 1.05, d: 2.6, delai: 0.35, y: K.y > r.top + r.height * 0.3 && K.y < r.top + r.height * 0.55 ? 0.7 : 0.42 });
    for (let i = 0; i < 9; i++) fusee(al(r.left + t, r.right - t), al(r.top + t * 0.6, r.top + r.height * 0.55), 0.6 + i * 0.27);
  }
  // problème réussi, ou partie gagnée sans mat
  function victoire(pl, t1) { if (!R.on || plat !== pl) return; window.Musique.effet('victoire'); const r = cadre(), t = pl.tCase; texte(t1, { taille: t * 0.85, d: 1.9, delai: 0.35, y: 0.3, c1: '#ffe08a', c2: uni.cols[0] }); for (let i = 0; i < 5; i++) fusee(al(r.left + t, r.right - t), al(r.top + t, r.top + r.height * 0.6), 0.1 + i * 0.25); for (const x of [r.left, r.right]) jet(x, r.bottom, 34, { a: x === r.left ? -1.05 : -2.09, ouv: 0.35, v0: t * 7, v1: t * 14, g: t * 9, type: 'carre', cols: ['#ff5d6c', '#ffd24a', '#5ad17a', '#4aa8ff', '#c77aff'], flip: true, vie0: 1.3, vie1: 2.4 }); }

  // ---------- marche / arrêt, et ce que la collection utilise ----------
  function regler(on, pl) {
    R.on = on; garder();
    document.querySelectorAll('.bouton-spectacle').forEach((b) => b.classList.toggle('actif', on));
    window.Collection.majBouton(); habillerMenu();
    if (!on) { actes = []; parts = []; secousse = 0; window.Musique.theme(null); if (plat) deshabiller(plat); document.querySelectorAll('.zone-jeu.spectacle').forEach((x) => x.classList.remove('spectacle')); if (fo && fo.parentElement) fo.remove(); document.querySelectorAll('.sp-annonce').forEach((x) => x.remove()); plat = null; }
    else if (pl) nouveau(pl);
  }
  // ---------- habillage du jeu entier : couleurs, décor vivant derrière les menus, symboles des cartes ----------
  const VARS = ['--fond', '--fond2', '--panneau', '--bord', '--accent', '--accent2'];
  let mc = null, mx = null, mTenue = null, mImg = null, mAmb = [], mPrec = 0, mBoucle = 0, mIcones = null;
  function habillerMenu() {
    const x = R.on ? LISTES.n.find((y) => y.id === R.choix.n && aMoi('n', y)) : null, s = document.documentElement.style, h = x && x.v ? x : null;
    VARS.forEach((v, i) => (h ? s.setProperty(v, h.v[i]) : s.removeProperty(v)));
    document.body.classList.toggle('habille', !!h); document.body.classList.toggle('habille-or', !!h && dore('n', h)); document.body.classList.toggle('habille-diamant', !!h && diamant('n', h));
    const ic = [...document.querySelectorAll('#ecran-accueil .carte-icone')]; if (!mIcones) mIcones = ic.map((e) => e.textContent);
    ic.forEach((e, i) => { e.textContent = h ? h.ic[i] : mIcones[i]; });
    mTenue = h; mImg = null;
    if (!h) { if (mc) mc.remove(); return; }
    if (!mc) { mc = document.createElement('canvas'); mc.className = 'sp-menu-decor'; mx = mc.getContext('2d'); window.addEventListener('resize', () => { mImg = null; }); }
    if (!mc.parentElement) document.body.insertBefore(mc, document.body.firstChild);
    if (!mBoucle) { mPrec = performance.now(); mBoucle = requestAnimationFrame(imageMenu); }
  }
  function imageMenu(T) {
    if (!mTenue) { mBoucle = 0; return; }
    mBoucle = requestAnimationFrame(imageMenu);
    // derrière une partie ou un problème, rien ne bouge (toute la puissance pour l'échiquier) ; 30 images par seconde suffisent
    if (document.hidden || ['partie', 'problemes', 'bilan'].includes(window.App.ecranActuel) && mImg) { mPrec = T; return; }
    if (T - mPrec < 30) return;
    const dt = borne((T - mPrec) / 1000, 0.001, 0.06), u = UNI[mTenue.u]; mPrec = T;
    if (!mImg) { mc.width = innerWidth; mc.height = innerHeight; mImg = peindre(u, mc.width, mc.height, 0); mAmb = ambiance(u, mc.width, mc.height); }
    mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1; mx.drawImage(mImg, 0, 0);
    flotter(mx, u, mAmb, mc.width, mc.height, dt, T / 1000);
    mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1;
  }
  const plateauActuel = () => { const e = window.App.ecranActuel; return e === 'partie' ? window.App.plateauPartie() : e === 'problemes' ? window.Problemes.plateau : null; };
  // montre un objet de la collection sur l'échiquier ouvert ; faux s'il n'y en a pas
  function montrer(cat, id) {
    const x = LISTES[cat].find((y) => y.id === id);
    if (cat === 'n') { habillerMenu(); return true; }
    if (cat === 'm') { if (!R.on) return false; musiqueDepuis = performance.now(); window.Musique.theme(id); return true; }
    const pl = plateauActuel(); if (!pl || !pl.tCase || !R.on) return false;
    poser(pl); const r = cadre(), t = pl.tCase, l = pris(['q', 'r', 'n', 'Q', 'R', 'N']);
    if (cat === 'f') jouerFin(x, { x: r.left + r.width / 2, y: r.top + r.height / 2, t, l, im: imgPiece(l), dx: 0, dy: -1 });
    else if (cat === 'u') entrer(x);
    else if (cat === 't') { const A = { x: r.left + t * 1.5, y: r.top + t * 5.5 }, B = { x: r.left + t * 6.5, y: r.top + t * 2.5 }; if (x.f) x.f(A, B, t, Math.atan2(B.y - A.y, B.x - A.x), imgPiece(l)); else return false; }
    else if (cat === 'g') { const g = tenue.g; tenue.g = x; mat({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, true, 'w'); tenue.g = g; setTimeout(() => window.Musique.douce(false), 3500); }
    else { tenue[cat] = x; habiller(); }
    return true;
  }
  // des étincelles volent vers le bouton 🎆
  function envoler(x, y, n) {
    const b = [...document.querySelectorAll('.bouton-spectacle')].find((q) => q.offsetParent); if (!b || !av) return;
    const r = b.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, im = image('lueur', '#ffe08a');
    for (let i = 0; i < Math.min(12, n); i++) { const mx = (x + X) / 2 + al(-150, 150), my = (y + Y) / 2 + al(-170, 60); acte(0.65, (k) => { const e = k * k * (3 - 2 * k), u = 1 - e, px = u * u * x + 2 * u * e * mx + e * e * X, py = u * u * y + 2 * u * e * my + e * e * Y; cx.globalCompositeOperation = 'lighter'; cx.drawImage(im, px - 9, py - 9, 18, 18); }, { delai: 0.25 + i * 0.035 }); }
    setTimeout(() => { b.classList.remove('sp-recu'); void b.offsetWidth; b.classList.add('sp-recu'); }, 850);
  }

  window.Spectacle = {
    actif: () => R.on, nouveau, coup, juste, faux, victoire, menu: () => window.Collection.ouvrir(),
    api: { R, garder, valider, LISTES, RARETES, NOMS_FORCE, SEUILS, aMoi, dore, diamant, habillerMenu, etoiles, annoncer, envoler, montrer, regler, plateauActuel, musique: (f) => musique(uni, f), reglerSon, parle: (s, m) => window.Musique.effet(s, m) },
    quitter() { window.Musique.douce(true); file.length = 0; actes = []; parts = []; secousse = 0; if (trembleEl) trembleEl.style.transform = ''; document.querySelectorAll('.sp-annonce').forEach((x) => x.remove()); },
    init() { reglerSon(); window.Collection.init(); habillerMenu(); document.querySelectorAll('.bouton-spectacle').forEach((b) => { b.classList.toggle('actif', R.on); b.addEventListener('click', () => window.Collection.ouvrir()); }); },
    // pour les tests
    _: { FINS, UNIVERS, peindre, etat: () => ({ parts: parts.length, actes: actes.length, lent, uni: uni.id }), jouer: (id, pl, nom, l) => { poser(pl); const c = centre(nom); jouerFin(FIN[id], Object.assign(c, { l, im: imgPiece(l), dx: 0, dy: -1 })); }, entrer: (id) => entrer(UNI[id]) }
  };
})();
