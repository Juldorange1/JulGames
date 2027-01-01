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
  R = Object.assign({ on: false, force: 1, fins: {}, unis: {}, combo: 0 }, R || {});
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
    { id: 'automne', sym: '🍂', nom: 'Vent d’automne', claire: '#ecd3a8', foncee: '#9a5f33', fond: ['#3a1f16', '#8a4a20', '#dd9a48'], cols: ['#ff9a3a', '#ffcf5a', '#d9502a', '#ffe9b0'], part: 'feuille', mvt: 'tombe', decor: 'montagnes', visite: '🐿' }
  ];
  const UNI = Object.fromEntries(UNIVERS.map((u) => [u.id, u]));

  // ---------- raretés et mises en scène des prises ----------
  const RARETES = [{ nom: 'courante', poids: 60, col: '#dfe6f2' }, { nom: 'rare', poids: 27, col: '#6fc3ff' }, { nom: 'épique', poids: 10, col: '#d08bff' }, { nom: 'légendaire', poids: 3, col: '#ffcf4a' }];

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
  function jet(x, y, n, o) {
    n = Math.round(n * F());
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
      plusTard(0.5, () => { morceaux(c, { v: 1.7 }); voile('#ffce8a', 0.33, 0.5); onde(c.x, c.y, c.t * 3.6, '#ffb03a', { d: 0.9 }); vague(c.x, c.y, '#ff7a2a', 1); jet(c.x, c.y, 60, { type: 'lueur', cols: ['#ffb03a', '#ff5a1f', '#ffe08a'], v0: c.t * 2, v1: c.t * 10, g: c.t * 9, add: true, vie1: 1.5 }); trembler(14); window.Son.impact(1); }); } },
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
      plusTard(0.85, () => { voile('#fffbe6', 0.45, 0.7); for (let i = 0; i < 4; i++) onde(c.x, c.y, c.t * (3 + i * 1.7), uni.cols[i % uni.cols.length], { d: 1 + i * 0.15, delai: i * 0.09, plat: i % 2 ? 0.4 : 1 }); vague(c.x, c.y, '#fff3c4', 1.3); for (const ty of ['etoile', 'lueur', uni.part]) jet(c.x, c.y, 60, { type: ty, v0: c.t * 2, v1: c.t * 11, g: 20, fr: 1.7, add: true, vie0: 0.9, vie1: 2.2 }); acte(0.9, (k) => { cx.globalCompositeOperation = 'lighter'; cx.save(); cx.translate(c.x, c.y); for (let i = 0; i < 14; i++) { cx.rotate(TAU / 14); cx.globalAlpha = (1 - k) * 0.4; cx.fillStyle = '#fff3c4'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(c.t * 8 * doux(k), -c.t * 0.25); cx.lineTo(c.t * 8 * doux(k), c.t * 0.25); cx.fill(); } cx.restore(); }); trembler(15); window.Son.impact(1); }); } },
    { id: 'portail', r: 3, sym: '🌀', nom: 'Portail', info: 'Un passage s’ouvre vers un autre univers.', f(c) {
      const sr = al(0, 9); acte(1.7, (k, s) => { const o = Math.sin(Math.PI * Math.min(1, k * 1.05)), W = c.t * 1.05 * Math.pow(Math.max(0, o), 0.5), H = W * 0.5, y = c.y + c.t * 0.24; cx.save(); cx.globalAlpha = 1; const g = cx.createRadialGradient(c.x, y, 0, c.x, y, W); g.addColorStop(0, '#05030f'); g.addColorStop(0.6, uni.fond[1]); g.addColorStop(1, uni.cols[0]); cx.fillStyle = g; cx.beginPath(); cx.ellipse(c.x, y, W, H, 0, 0, TAU); cx.fill(); const d = borne((s - 0.45) / 0.6, 0, 1); if (d < 1) { cx.save(); cx.beginPath(); cx.rect(c.x - W * 2, c.y - c.t * 4, W * 4, c.t * 4 + (y - c.y)); cx.ellipse(c.x, y, W, H, 0, 0, Math.PI); cx.clip(); const z = c.t * (1 - d * 0.5); cx.translate(c.x, c.y - Math.sin(d * Math.PI) * c.t * 0.35 + d * d * c.t * 1.3); cx.rotate(d * 3); cx.drawImage(c.im, -z / 2, -z / 2, z, z); cx.restore(); } cx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const a = sr + i * 1.7 + s * (i % 2 ? 7 : -5); cx.strokeStyle = uni.cols[i % uni.cols.length]; cx.globalAlpha = 0.7; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(c.x, y, W * (1 + (i % 5) * 0.035), H * (1 + (i % 5) * 0.035), 0, a, a + 0.7); cx.stroke(); } cx.restore(); });
      for (let i = 0; i < 14; i++) plusTard(0.1 + i * 0.1, () => jet(c.x, c.y + c.t * 0.24, 9, { a: -Math.PI / 2, ouv: 0.5, v0: c.t, v1: c.t * 4, large: c.t * 0.9, haut: c.t * 0.2, type: 'lueur', g: -20, r0: 2, r1: 7, add: true })); plusTard(1.6, () => { onde(c.x, c.y, c.t * 3, uni.cols[0], { plat: 0.5 }); halo(c.x, c.y, c.t * 2, '#fff', 0.4); trembler(8); }); } },
    { id: 'temps', r: 3, sym: '⏳', nom: 'Arrêt du temps', info: 'Une horloge géante efface la pièce, seconde après seconde.', f(c) {
      const r = cadre(), G = r.width * 0.44, X = r.left + r.width / 2, Y = r.top + r.height / 2; voile('#0a0a1e', 0.5, 2);
      acte(2, (k, s) => { const o = Math.min(1, k * 5, (1 - k) * 4), a = -Math.PI / 2 + TAU * doux(borne((k - 0.1) / 0.65, 0, 1)); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = '#ffdf8a'; cx.globalAlpha = o * 0.75; cx.lineWidth = 4; cx.beginPath(); cx.arc(X, Y, G, 0, TAU); cx.stroke(); cx.lineWidth = 1.5; cx.beginPath(); cx.arc(X, Y, G * 0.9, 0, TAU); cx.stroke(); for (let i = 0; i < 60; i++) { const q = i * TAU / 60, l = i % 5 ? 0.95 : 0.84; cx.lineWidth = i % 5 ? 1.5 : 5; cx.beginPath(); cx.moveTo(X + Math.cos(q) * G, Y + Math.sin(q) * G); cx.lineTo(X + Math.cos(q) * G * l, Y + Math.sin(q) * G * l); cx.stroke(); } for (const [q, l, w] of [[a, 0.82, 4], [a / 12 - 1.4, 0.5, 9]]) { cx.lineWidth = w; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + Math.cos(q) * G * l, Y + Math.sin(q) * G * l); cx.stroke(); } cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; if (a < Math.PI * 1.5 - 0.02) { cx.beginPath(); cx.moveTo(c.x, c.y); cx.arc(c.x, c.y, c.t, a, Math.PI * 1.5); cx.closePath(); cx.clip(); dessinePiece(c); } cx.restore(); });
      plusTard(1.6, () => { for (let i = 0; i < 3; i++) onde(X, Y, G * (0.6 + i * 0.3), '#ffdf8a', { d: 0.9, delai: i * 0.1 }); jet(c.x, c.y, 60, { type: 'jeton', cols: ['#ffd76a', '#fff2c0'], v0: c.t * 2, v1: c.t * 7, g: c.t * 7, saut: c.t * 2, flip: true, vie1: 1.8 }); trembler(9); }); } }
  ];
  const FIN = Object.fromEntries(FINS.map((f) => [f.id, f]));

  function tirerFin() {
    // jamais deux fois de suite la même ; une mise en scène pas encore vue a un peu plus de chances
    let tot = 0;
    const l = FINS.filter((f) => !dernFins.includes(f.id)).map((f) => { const n = FINS.filter((x) => x.r === f.r).length; const p = RARETES[f.r].poids / n * (R.fins[f.id] ? 1 : 1.5); tot += p; return [f, p]; });
    let x = Math.random() * tot;
    for (const [f, p] of l) { x -= p; if (x <= 0) return f; }
    return l[0][0];
  }
  function annoncer(sym, nom, r, neuf) {
    if (!r && !neuf) return;
    const b = document.createElement('button');
    b.className = 'sp-annonce'; b.style.setProperty('--c', RARETES[r].col);
    b.innerHTML = '<b>' + sym + ' ' + nom + '</b><span>' + RARETES[r].nom + (neuf ? ' · nouvelle découverte !' : '') + '</span>';
    b.onclick = () => menu();
    document.querySelectorAll('.sp-annonce').forEach((x) => x.remove());
    const c = cadre(); b.style.left = (c.left + c.width / 2) + 'px'; b.style.top = (c.top + 14) + 'px';
    document.body.appendChild(b); setTimeout(() => b.remove(), 2300);
    window.Son.carillon(3 + r * 2);
  }

  // ---------- le décor vivant ----------
  function peindreDecor() {
    const W = fo.width, H = fo.height, c = document.createElement('canvas'); c.width = W; c.height = H;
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
    decorImg = c;
  }
  function semer() {
    amb = [];
    const n = Math.round({ scintille: 46, pluie: 90, flotte: 34 }[uni.mvt] || 42), W = fo.width, H = fo.height;
    for (let i = 0; i < n; i++) amb.push({ x: al(0, W), y: al(0, H), r: uni.mvt === 'pluie' ? al(12, 26) : al(4, 13), v: al(0.5, 1.4), ph: al(0, TAU), rot: al(0, TAU), im: image(uni.part, pris(uni.cols)) });
  }
  function dessinerFond(dt, T) {
    const W = fo.width, H = fo.height;
    if (!decorImg) return;
    fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1; fx.drawImage(decorImg, 0, 0);
    if (uni.decor === 'aurore') { fx.globalCompositeOperation = 'lighter'; for (let b = 0; b < 3; b++) for (let x = 0; x < W; x += 14) { const y = H * (0.16 + b * 0.1) + Math.sin(x * 0.009 + T * 0.5 + b * 2) * 34 + Math.sin(x * 0.021 - T * 0.3) * 15, h = H * 0.22 * (1 + 0.4 * Math.sin(x * 0.03 + T + b)); fx.globalAlpha = 0.085 + 0.05 * Math.sin(x * 0.05 + T * 1.3); const im = image('goutte', uni.cols[b]); fx.drawImage(im, 26, 0, 12, 64, x, y, 16, h); } }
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
    plat.cadre.style.boxShadow = '0 0 0 3px ' + uni.cols[0] + '66, 0 0 46px ' + uni.cols[0] + '77, 0 10px 34px rgba(0,0,0,.55)';
  }
  function deshabiller(pl) { for (const v of ['--claire', '--foncee']) pl.racine.style.removeProperty(v); pl.cadre.style.boxShadow = ''; pl.cadre.style.transform = ''; }
  function entrer(u, neuf) {
    uni = u; habiller(); visiteur = null; tailler(); lancer();
    const r = cadre(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    vague(x, y, uni.cols[0], 1.1);
    for (let i = 0; i < 4; i++) jet(i % 2 ? r.right : r.left, i < 2 ? r.top : r.bottom, 9, { v0: 60, v1: 320, a: Math.atan2(y - (i < 2 ? r.top : r.bottom), x - (i % 2 ? r.right : r.left)), ouv: 0.6, g: 60, r0: 6, r1: 14, flip: true });
    if (neuf) annoncer(uni.sym, uni.nom, 1, true);
  }
  // nouvelle partie ou nouveau problème : un autre univers
  function nouveau(pl) {
    if (!R.on) return;
    poser(pl); actes = []; parts = []; combo = {};
    if (!pl.tCase) { setTimeout(() => { if (R.on && plat === pl && plateauActuel() === pl) nouveau(pl); }, 120); return; }
    const l = UNIVERS.filter((u) => !dernieres.includes(u.id)), u = pris(l);
    dernieres.push(u.id); if (dernieres.length > 6) dernieres.shift();
    const neuf = !R.unis[u.id]; R.unis[u.id] = (R.unis[u.id] || 0) + 1; garder();
    entrer(u, neuf);
  }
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
    const col = pris(uni.cols), sty = Math.floor(al(0, 3)), a0 = Math.atan2(B.y - A.y, B.x - A.x);
    acte(0.5, (k) => { cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round'; const e = Math.min(1, k * 3); cx.globalAlpha = (1 - k) * 0.75; if (sty === 0) { const g = cx.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, vide(col)); g.addColorStop(1, col); cx.strokeStyle = g; cx.lineWidth = t * 0.34 * (1 - k); cx.beginPath(); cx.moveTo(A.x, A.y); cx.lineTo(A.x + (B.x - A.x) * e, A.y + (B.y - A.y) * e); cx.stroke(); } else if (sty === 1) { cx.strokeStyle = col; cx.lineWidth = 3; for (const q of [-1, 1]) { cx.beginPath(); for (let s = 0; s <= e; s += 0.05) { const o = Math.sin(s * 9 + k * 6) * q * t * 0.17; cx.lineTo(A.x + (B.x - A.x) * s - Math.sin(a0) * o, A.y + (B.y - A.y) * s + Math.cos(a0) * o); } cx.stroke(); } } else { cx.fillStyle = col; for (let s = 0.1; s < e; s += t * 0.42 / d) { cx.beginPath(); cx.arc(A.x + (B.x - A.x) * s, A.y + (B.y - A.y) * s, t * 0.11 * (1 - k) * (0.5 + s), 0, TAU); cx.fill(); } } }, { dessous: true });
    jet((A.x + B.x) / 2, (A.y + B.y) / 2, i.moi ? 10 : 6, { large: Math.abs(B.x - A.x) / 2, haut: Math.abs(B.y - A.y) / 2 || 4, v1: 50, g: 30, r0: 3, r1: 8, delai: 0.15 });
    onde(B.x, B.y, t * 0.85, col, { delai: 0.15, d: 0.4 });
    // prise
    if (i.prise) {
      let ou = vers, l = pl._lettreEn(avant, vers);
      if (!l) { ou = vers[0] + de[1]; l = pl._lettreEn(avant, ou); } // en passant
      if (l) {
        const C = centre(ou), f = tirerFin(), neuf = !R.fins[f.id];
        if (!i.avant) pl.sansEclat = true; dernFins.push(f.id); if (dernFins.length > 3) dernFins.shift();
        R.fins[f.id] = (R.fins[f.id] || 0) + 1; garder();
        jouerFin(f, { x: C.x, y: C.y, t, l, im: imgPiece(l), dx: (B.x - A.x) / d, dy: (B.y - A.y) / d });
        if (!i.mat) annoncer(f.sym, f.nom, f.r, neuf);
      }
    }
    if (i.roque) { const X = [B, centre((i.uci[2] > 'e' ? 'f' : 'd') + de[1])]; for (const p of X) { acte(1, (k) => { cx.globalCompositeOperation = 'lighter'; const h = t * 5 * doux(Math.min(1, k * 2)), g = cx.createLinearGradient(0, p.y + t / 2, 0, p.y + t / 2 - h); g.addColorStop(0, uni.cols[0]); g.addColorStop(1, vide(uni.cols[0])); cx.globalAlpha = (1 - k) * 0.7; cx.fillStyle = g; cx.fillRect(p.x - t * 0.42, p.y + t / 2 - h, t * 0.84, h); }); jet(p.x, p.y + t * 0.4, 16, { a: -Math.PI / 2, ouv: 0.3, v0: t, v1: t * 5, g: 60, large: t * 0.4, haut: 3 }); } texte(i.uci[2] > 'e' ? '🏰 Roi à l’abri' : '🏰 Grand roque', { taille: t * 0.55, d: 1.1 }); trembler(4); }
    if (i.promo) { acte(1.5, (k, s) => { cx.globalCompositeOperation = 'lighter'; cx.save(); cx.translate(B.x, B.y); for (let q = 0; q < 12; q++) { cx.save(); cx.rotate(q * TAU / 12 + s * 0.7); cx.globalAlpha = (1 - k) * 0.35; cx.fillStyle = q % 2 ? '#ffe08a' : uni.cols[0]; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(t * 4 * doux(k), -t * 0.36); cx.lineTo(t * 4 * doux(k), t * 0.36); cx.fill(); cx.restore(); } cx.restore(); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = Math.min(1, (1 - k) * 3); cx.font = t * 0.9 + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText('👑', B.x, B.y - t * (0.5 + doux(k) * 0.7)); }); jet(B.x, B.y, 50, { type: 'etoile', cols: ['#ffe08a', '#fff', uni.cols[0]], v0: t, v1: t * 7, add: true, g: 90, vie1: 1.7 }); vague(B.x, B.y, '#ffe08a', 1.1); texte('Promotion !', { taille: t * 0.85, c1: '#ffe08a', c2: '#ff9a2e' }); }
    // suites de prises et d'échecs (partie)
    if (i.elan && i.moi) { if (i.prise || i.echec) { const n = combo[i.camp] = (combo[i.camp] || 0) + 1; if (n >= 2 && !i.mat) suite(n, 'Élan'); } else combo[i.camp] = 0; }
    if (i.echec && !i.mat) {
      const roi = caseRoi(avant, i.camp !== 'w'); // le roi en échec n'a pas bougé
      if (roi) { const K = centre(roi), v = Math.floor(al(0, 4)), rouge = '#ff4a4a';
        if (v === 0) for (let q = 0; q < 5; q++) { const a = q * TAU / 5 + al(-0.3, 0.3); eclair(K.x + Math.cos(a) * t * 2.2, K.y + Math.sin(a) * t * 2.2, K.x, K.y, rouge, 0.5, 0.15 + q * 0.05); }
        else if (v === 1) acte(1.1, (k, s) => { cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = rouge; cx.globalAlpha = Math.min(1, k * 6) * (1 - k); cx.lineWidth = 4; const r0 = t * (1.9 - 1.2 * doux(Math.min(1, k * 2))); for (let q = 0; q < 4; q++) { const a = q * TAU / 4 + s * 2.4; cx.beginPath(); cx.arc(K.x, K.y, r0, a, a + 1); cx.stroke(); cx.beginPath(); cx.moveTo(K.x + Math.cos(a + 0.5) * r0 * 0.8, K.y + Math.sin(a + 0.5) * r0 * 0.8); cx.lineTo(K.x + Math.cos(a + 0.5) * r0 * 1.25, K.y + Math.sin(a + 0.5) * r0 * 1.25); cx.stroke(); } }, { delai: 0.12 });
        else if (v === 2) { for (let q = 0; q < 3; q++) onde(K.x, K.y, t * (1 + q * 0.5), rouge, { delai: 0.12 + q * 0.13 }); vague(K.x, K.y, rouge, 0.9); }
        else acte(0.9, (k) => { cx.globalCompositeOperation = 'lighter'; const e = doux(Math.min(1, k * 2.5)); cx.globalAlpha = (1 - k) * 0.85; cx.strokeStyle = rouge; cx.lineWidth = t * 0.1 * (1 - k); cx.beginPath(); cx.moveTo(B.x, B.y); cx.lineTo(B.x + (K.x - B.x) * e, B.y + (K.y - B.y) * e); cx.stroke(); cx.beginPath(); cx.arc(K.x, K.y, t * 0.6 * e, 0, TAU); cx.stroke(); }, { delai: 0.1 });
        texte(pris(['Échec !', 'Échec au roi !', 'Échec !']), { taille: t * 0.62, y: borne((K.y - cadre().top) / cadre().height + (K.y < cadre().top + t * 1.5 ? 0.16 : -0.13), 0.1, 0.92), c1: '#ff9a8a', c2: rouge, d: 1 }); trembler(5); }
    }
    if (i.mat) { const roi = caseRoi(avant, i.camp !== 'w'); mat(roi ? centre(roi) : B, i.moi, i.camp); }
  }
  function jouerFin(f, c) { const go = () => { f.f(c); window.Son.impact(0.35 + f.r * 0.15); }; if (c.im.complete && c.im.naturalWidth) go(); else c.im.addEventListener('load', go, { once: true }); }
  // × 2, × 3… : plus la suite est longue, plus c'est grand
  function suite(n, mot) {
    const r = cadre(), t = plat.tCase, k = Math.min(n, 10);
    if (n > R.combo) { R.combo = n; garder(); }
    texte(mot + ' × ' + n + (n >= 10 ? ' 🔥🔥' : n >= 5 ? ' 🔥' : ''), { taille: t * (0.5 + k * 0.05), y: 0.14, d: 1.2 });
    for (const x of [r.left, r.right]) jet(x, r.bottom, 5 + k * 3, { a: x === r.left ? -1.1 : -2.04, ouv: 0.3, v0: t * 5, v1: t * (9 + k), g: t * 9, flip: true, vie0: 0.9, vie1: 1.7 });
    window.Son.carillon(k);
  }
  // problème : bon coup, mauvais coup, réussi
  function juste(pl, vers, n) { if (!R.on || plat !== pl) return; const c = centre(vers); halo(c.x, c.y, c.t * 1.3, '#8fff8a', 0.6); onde(c.x, c.y, c.t * 1.6, '#8fff8a', { d: 0.6 }); jet(c.x, c.y, 14, { type: 'etoile', cols: ['#b9ff9a', '#fff'], v1: c.t * 4, add: true }); if (n >= 2) suite(n, pris(['Juste', 'Série', 'Précision'])); }
  function faux(pl, vers) { if (!R.on || plat !== pl) return; const c = centre(vers); acte(0.6, (k) => { cx.globalAlpha = 1 - k; cx.strokeStyle = '#ff5a5a'; cx.lineCap = 'round'; cx.lineWidth = c.t * 0.11; const e = c.t * 0.34 * doux(Math.min(1, k * 4)); cx.beginPath(); cx.moveTo(c.x - e, c.y - e); cx.lineTo(c.x + e, c.y + e); cx.moveTo(c.x + e, c.y - e); cx.lineTo(c.x - e, c.y + e); cx.stroke(); }); trembler(4); }
  function fusee(x, y, delai) {
    const col = pris(uni.cols), bas = cadre().bottom, x0 = x + al(-60, 60), t = plat.tCase, forme = pris(['rond', 'anneau', 'coeur', 'palmier', 'double']);
    acte(0.55, (k) => { const e = doux(k); parts.push({ x: x0 + (x - x0) * e, y: bas + (y - bas) * e, vx: al(-14, 14), vy: 40, g: 40, fr: 1, r: al(4, 8), rot: 0, vr: 0, t: 0, vie: 0.4, im: image('lueur', '#ffe9b0'), add: true }); }, { delai });
    plusTard(delai + 0.55, () => {
      halo(x, y, t * 1.7, col, 0.5); window.Son.impact(0.25);
      const n = Math.round(54 * F()), v = t * al(3, 5.2);
      for (let i = 0; i < n && parts.length < 1500; i++) { const a = i * TAU / n; let vx = Math.cos(a), vy = Math.sin(a), s = forme === 'rond' ? Math.sqrt(Math.random()) : forme === 'double' ? (i % 2 ? 1 : 0.5) : forme === 'palmier' ? (i % 6 / 6 + 0.25) : 1; if (forme === 'coeur') { vx = Math.pow(Math.sin(a), 3); vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; } if (forme === 'palmier') { const q = Math.round(a / (TAU / 9)) * TAU / 9; vx = Math.cos(q); vy = Math.sin(q); } parts.push({ x, y, vx: vx * v * s, vy: vy * v * s, g: t * 1.3, fr: 1.5, r: al(5, 10), rot: a, vr: 3, t: 0, vie: al(0.9, 1.7), im: image(i % 3 ? 'lueur' : 'etoile', forme === 'double' && i % 2 ? '#fff' : col), add: true }); }
    });
  }
  function mat(K, moi, camp) {
    const r = cadre(), t = plat.tCase, l = camp === 'w' ? 'k' : 'K', im = imgPiece(l), v = Math.floor(al(0, 3));
    window.Son.impact(0.9);
    if (moi === false) { // perdu : sobre, le roi se couche sous une pluie de cendres
      voile('#05060c', 0.45, 2.6); onde(K.x, K.y, t * 2, '#9fb0cc', { d: 1 }); texte('Échec et mat', { taille: t * 0.9, c1: '#cfd8ea', c2: '#7d8aa6', d: 2.3, delai: 0.3 }); jet(r.left + r.width / 2, r.top, 50, { type: 'flocon', cols: ['#9aa6bb', '#cfd8ea'], large: r.width / 2, haut: 10, a: Math.PI / 2, v0: 30, v1: 130, g: 20, r0: 4, r1: 9, vie0: 1.5, vie1: 3 }); return;
    }
    trembler(12); voile('#070512', 0.4, 2);
    if (v === 0) { const P = Array.from({ length: 15 }, () => { const a = al(0, TAU), d = al(2, 7) * t; return chemin(K.x, K.y, K.x + Math.cos(a) * d, K.y + Math.sin(a) * d, t * 0.4); }); acte(2.4, (k) => { cx.globalAlpha = Math.min(1, (1 - k) * 2); for (const [w, co] of [[7, uni.cols[0]], [2, '#fff']]) { cx.strokeStyle = co; cx.lineWidth = w * (1 - k * 0.5); for (const p of P) { cx.beginPath(); const n = Math.ceil(p.length * doux(Math.min(1, k * 4))); for (let i = 0; i < n; i++) cx.lineTo(p[i][0], p[i][1]); cx.stroke(); } } }, { dessous: true }); }
    else if (v === 1) { for (let i = 0; i < 5; i++) eclair(al(r.left, r.right), r.top - 20, K.x, K.y, uni.cols[i % uni.cols.length], 0.55, i * 0.15); }
    else for (let i = 0; i < 5; i++) onde(K.x, K.y, t * (2 + i * 1.7), uni.cols[i % uni.cols.length], { d: 1.3, delai: i * 0.13 });
    vague(K.x, K.y, uni.cols[0], 1.5); halo(K.x, K.y, t * 2.6, '#fff', 0.7);
    jet(K.x, K.y, 80, { v0: t * 2, v1: t * 10, g: t * 5, saut: t * 2, flip: true, vie0: 1, vie1: 2.3 }); void im;
    texte('Échec et mat !', { taille: t * 1.05, d: 2.6, delai: 0.35, y: K.y > r.top + r.height * 0.3 && K.y < r.top + r.height * 0.55 ? 0.7 : 0.42 });
    for (let i = 0; i < 9; i++) fusee(al(r.left + t, r.right - t), al(r.top + t * 0.6, r.top + r.height * 0.55), 0.6 + i * 0.27);
  }
  // problème réussi, ou partie gagnée sans mat
  function victoire(pl, t1) { if (!R.on || plat !== pl) return; const r = cadre(), t = pl.tCase; texte(t1, { taille: t * 0.85, d: 1.9, delai: 0.35, y: 0.3, c1: '#ffe08a', c2: uni.cols[0] }); for (let i = 0; i < 5; i++) fusee(al(r.left + t, r.right - t), al(r.top + t, r.top + r.height * 0.6), 0.1 + i * 0.25); for (const x of [r.left, r.right]) jet(x, r.bottom, 34, { a: x === r.left ? -1.05 : -2.09, ouv: 0.35, v0: t * 7, v1: t * 14, g: t * 9, type: 'carre', cols: ['#ff5d6c', '#ffd24a', '#5ad17a', '#4aa8ff', '#c77aff'], flip: true, vie0: 1.3, vie1: 2.4 }); }

  // ---------- réglages et album ----------
  function regler(on, pl) {
    R.on = on; garder();
    document.querySelectorAll('.bouton-spectacle').forEach((b) => b.classList.toggle('actif', on));
    if (!on) { actes = []; parts = []; secousse = 0; if (plat) deshabiller(plat); document.querySelectorAll('.zone-jeu.spectacle').forEach((x) => x.classList.remove('spectacle')); if (fo && fo.parentElement) fo.remove(); document.querySelectorAll('.sp-annonce').forEach((x) => x.remove()); plat = null; }
    else if (pl) nouveau(pl);
  }
  const plateauActuel = () => { const e = window.App.ecranActuel; return e === 'partie' ? window.App.plateauPartie() : e === 'problemes' ? window.Problemes.plateau : null; };
  function menu() {
    const fins = FINS.filter((f) => R.fins[f.id]).length, unis = UNIVERS.filter((u) => R.unis[u.id]).length, pl = plateauActuel();
    const casier = (l, vus, g) => '<div class="sp-album">' + l.map((x) => '<button data-' + g + '="' + x.id + '" title="' + (vus[x.id] ? x.nom : 'Pas encore découvert') + '" class="' + (vus[x.id] ? '' : 'inconnu') + '"' + (g === 'f' ? ' style="--c:' + RARETES[x.r].col + '"' : ' style="--c:' + x.cols[0] + '"') + '>' + (vus[x.id] ? x.sym : '?') + '</button>').join('') + '</div>';
    const m = window.App.modale('<h2>🎆 Mode Spectacle</h2><p>Un univers différent à chaque partie, une mise en scène surprise à chaque prise. Aucun indice sur la valeur des coups.</p>' +
      '<div class="sp-forces">' + NOMS_FORCE.map((n, i) => '<button data-n="' + i + '" class="' + (i === R.force ? 'actif' : '') + '">' + ['🌙', '✨', '🎇'][i] + ' ' + n + '</button>').join('') + '</div>' +
      '<h3>💥 Mises en scène : ' + fins + ' / ' + FINS.length + '</h3>' + casier(FINS, R.fins, 'f') + '<h3>🌍 Univers : ' + unis + ' / ' + UNIVERS.length + '</h3>' + casier(UNIVERS, R.unis, 'u') +
      '<p>🔥 Plus longue suite : <b>' + R.combo + '</b></p>',
      [R.on ? { texte: '⏹ Désactiver', action: () => regler(false) } : { texte: '▶ Activer', classe: 'principal', action: () => regler(true, pl) }, { texte: 'Fermer' }]);
    m.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => { R.force = +b.dataset.n; garder(); menu(); }));
    m.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { const f = FIN[b.dataset.f], vu = R.fins[f.id]; fiche(vu ? f.sym + ' ' + f.nom : '? Mise en scène ' + RARETES[f.r].nom, vu ? f.info + '</p><p>Rareté : <b>' + RARETES[f.r].nom + '</b> · vue ' + vu + ' fois.' : 'Pas encore découverte : elle apparaîtra lors d’une prise, en partie ou en problème.', vu && pl && R.on ? () => { poser(pl); const r = cadre(), l = pris(['q', 'r', 'n', 'Q', 'R', 'N']); jouerFin(f, { x: r.left + r.width / 2, y: r.top + r.height / 2, t: pl.tCase, l, im: imgPiece(l), dx: 0, dy: -1 }); } : null); }));
    m.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => { const u = UNI[b.dataset.u], vu = R.unis[u.id]; fiche(vu ? u.sym + ' ' + u.nom : '? Univers mystère', vu ? 'Un des ' + UNIVERS.length + ' univers, tirés au hasard à chaque partie et à chaque problème. Vu ' + vu + ' fois.' : 'Pas encore découvert : continue à jouer, il finira par apparaître.', vu && pl && R.on ? () => { poser(pl); entrer(u); } : null); }));
  }
  function fiche(titre, texte1, revoir) { window.App.modale('<h2>' + titre + '</h2><p>' + texte1 + '</p>', [revoir ? { texte: '▶ Revoir', classe: 'principal', action: revoir } : null, { texte: '⟵ Retour', action: menu }].filter(Boolean)); }

  window.Spectacle = {
    actif: () => R.on, nouveau, coup, juste, faux, victoire, menu,
    quitter() { actes = []; parts = []; secousse = 0; if (trembleEl) trembleEl.style.transform = ''; document.querySelectorAll('.sp-annonce').forEach((x) => x.remove()); },
    init() { document.querySelectorAll('.bouton-spectacle').forEach((b) => { b.classList.toggle('actif', R.on); b.addEventListener('click', menu); }); },
    // pour les tests
    _: { FINS, UNIVERS, etat: () => ({ parts: parts.length, actes: actes.length, lent, uni: uni.id }), jouer: (id, pl, nom, l) => { poser(pl); const c = centre(nom); jouerFin(FIN[id], Object.assign(c, { l, im: imgPiece(l), dx: 0, dy: -1 })); }, entrer: (id) => entrer(UNI[id]) }
  };
})();
