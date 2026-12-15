'use strict';
/* Colosses — splendeur, 3e partie :
   • fenêtres sans défilement : ce qui ne tient pas sur l'écran est rangé en pages (flèches, molette, clavier) ;
   • Survie : portail d'arrivée des ennemis, éclats et lueurs d'âme à leur mort (elles volent vers toi), barres de vie
     ouvragées, ennemis figés dans la glace, éclat doré quand ton record tombe. */

// ---------- 1. fenêtres : des pages au lieu du défilement ----------
const Pages = {
  p: {}, cur: null,
  cle(el) { return ((el.querySelector('h2') || {}).textContent || '') + '|' + ((el.querySelector('.onglets .actif') || {}).textContent || ''); },
  grilles(pan) {
    const l = [];
    for (const g of pan.querySelectorAll('*')) {
      if (g.children.length < 4 || g.closest('.pages') || g.closest('svg') || g.closest('.grille-esp') || g.closest('.onglets') || l.some(o => o.contains(g))) continue;
      const d = getComputedStyle(g); if (g.closest('.aff-grille') && pan.querySelector('.aff-toile')) continue; if (!g.classList.contains('aff-liste') && d.display !== 'grid' && !(d.display === 'flex' && d.flexWrap === 'wrap')) continue;
      l.push(g);
    }
    // les sections courtes d'une même liste (moins de 4 cases) comptent aussi
    for (const g of pan.querySelectorAll('.cx-att, .cx-arm, .cx-grille, .liste')) if (!l.includes(g)) l.push(g);
    l.sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
    const tot = l.reduce((s, g) => s + g.offsetHeight, 0); return tot > 150 ? l : [];
  },
  tient(el) { return el.scrollHeight <= el.clientHeight + 1; },
  ranger() {
    const el = UI.el; this.cur = null;
    if (!el || !el.classList.contains('ouvert') || el.classList.contains('fond')) return;
    const pan = el.querySelector('.panneau'); if (!pan || document.getElementById('revoir')) return;
    for (const b of pan.querySelectorAll('.pages')) b.remove();
    for (const c of pan.querySelectorAll('.p-cache')) c.classList.remove('p-cache');
    el.classList.remove('serre');
    const tl = [...pan.querySelectorAll('.touche-l')]; // les touches : sur deux colonnes
    if (tl.length > 6 && !tl[0].parentElement.classList.contains('deux-col')) { const d = document.createElement('div'); d.className = 'deux-col'; tl[0].before(d); d.append(...tl); }
    if (this.tient(el)) return;
    el.classList.add('serre'); if (this.tient(el)) return;
    const gs = this.grilles(pan); if (!gs.length) return;
    // une ligne = les cases posées à la même hauteur ; un titre de section suit sa première ligne
    const lignes = [];
    for (const g of gs) {
      let haut = null, ligne = null; const ti = g.previousElementSibling, titre = ti && /^H[345]$/.test(ti.tagName) ? ti : null, gap = parseFloat(getComputedStyle(g).rowGap) || 0;
      for (const c of g.children) { if (!c.offsetParent) continue; const y = c.offsetTop; if (haut === null || Math.abs(y - haut) > 6) { haut = y; ligne = { g, titre, c: [], h: 0, gap }; lignes.push(ligne); } ligne.c.push(c); ligne.h = Math.max(ligne.h, c.offsetHeight + gap); }
    }
    const titres = new Map(); for (const g of gs) { const L = lignes.find(x => x.g === g); if (L && L.titre) titres.set(g, L.titre.offsetHeight + 30); }
    const nav = document.createElement('div'); nav.className = 'pages';
    nav.innerHTML = '<button class="pg" data-s="-1" aria-label="Page précédente">‹</button><span></span><button class="pg" data-s="1" aria-label="Page suivante">›</button>';
    gs[gs.length - 1].after(nav);
    // place libre = l'écran moins tout ce qui reste (titre, onglets, boutons…)
    for (const g of gs) { g.classList.add('p-cache'); const L = lignes.find(x => x.g === g); if (L && L.titre) L.titre.classList.add('p-cache'); }
    const toile = pan.querySelector('.aff-toile'); if (toile) toile.classList.add('p-cache'); // la toile est à côté de la liste, pas au-dessus
    const st = getComputedStyle(el); let place = Math.max(90, el.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom) - pan.offsetHeight - 14);
    if (toile) toile.classList.remove('p-cache');
    let pages;
    const couper = () => {
      pages = [[]]; let h = 0, gPrec = null;
      for (const l of lignes) { let x = l.h + (l.g !== gPrec ? titres.get(l.g) || 0 : 0); if (pages[pages.length - 1].length && h + x > place) { pages.push([]); h = 0; x = l.h + (titres.get(l.g) || 0); } pages[pages.length - 1].push(l); h += x; gPrec = l.g; }
    };
    const montrer = P => {
      for (const l of lignes) for (const c of l.c) c.classList.toggle('p-cache', !P.includes(l));
      for (const g of gs) { const vu = P.some(l => l.g === g), L = lignes.find(x => x.g === g); g.classList.toggle('p-cache', !vu); if (L && L.titre) L.titre.classList.toggle('p-cache', !vu); }
    };
    // on mesure chaque page pour de vrai : si l'une dépasse encore, on recoupe un peu plus court
    for (let essai = 0; essai < 6; essai++) { couper(); let pire = 0; for (const P of pages) { montrer(P); pire = Math.max(pire, el.scrollHeight - el.clientHeight); } if (pire <= 1) break; place -= pire + 2; }
    if (pages.length < 2) { nav.remove(); return; }
    const k = this.cle(el);
    const voir = i => {
      i = clamp(i, 0, pages.length - 1); this.p[k] = i;
      montrer(pages[i]);
      nav.querySelector('span').innerHTML = pages.map((_, j) => `<i class="${j === i ? 'la' : ''}" data-i="${j}"></i>`).join('');
      nav.querySelectorAll('i').forEach(x => x.onclick = () => voir(+x.dataset.i));
      nav.querySelectorAll('.pg').forEach(b => { b.disabled = (+b.dataset.s < 0 && i === 0) || (+b.dataset.s > 0 && i === pages.length - 1); });
    };
    nav.querySelectorAll('.pg').forEach(b => b.onclick = e => { e.stopPropagation(); Son.play('clic'); voir(this.p[k] + +b.dataset.s); });
    this.cur = s => voir(this.p[k] + s);
    voir(this.p[k] || 0);
  }
};
const _montrerPages = UI.montrer;
UI.montrer = function () {
  const avant = this.el && this.el.classList.contains('ouvert') ? Pages.cle(this.el) : null;
  const r = _montrerPages.apply(this, arguments);
  try { const k = Pages.cle(this.el); if (k !== avant) { delete Pages.p[k]; const p = this.el.querySelector('.panneau'); if (p && !this.el.classList.contains('fond')) p.classList.add('entre'); } Pages.ranger(); setTimeout(() => Pages.ranger(), 60); } catch (e) { console.warn('pages', e); }
  return r;
};
addEventListener('resize', () => { try { Pages.ranger(); } catch (e) { } });
addEventListener('keydown', e => { if (!Pages.cur || !UI.el || !UI.el.classList.contains('ouvert') || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return; if (e.code === 'ArrowRight' || e.code === 'PageDown') Pages.cur(1); else if (e.code === 'ArrowLeft' || e.code === 'PageUp') Pages.cur(-1); });
// Affinités : la liste des armes d'une famille s'ouvre en cliquant sur la famille (une seule ouverte à la fois)
addEventListener('click', e => {
  const l = e.target.closest && e.target.closest('.aff-l2[data-k]'); if (!l || e.target.closest('button, input')) return;
  const ouvrir = !l.classList.contains('ouverte'); for (const x of document.querySelectorAll('.aff-l2.ouverte')) x.classList.remove('ouverte');
  if (ouvrir && l.querySelector('.vues')) l.classList.add('ouverte'); Pages.ranger();
});
let _molettePages = 0;
addEventListener('wheel', e => { if (!Pages.cur || !UI.el || !UI.el.classList.contains('ouvert') || !e.target.closest || !e.target.closest('#ecran')) return; const t = performance.now(); if (t - _molettePages < 180 || !e.deltaY) return; _molettePages = t; Pages.cur(e.deltaY > 0 ? 1 : -1); }, { passive: true });

// ---------- 2. Survie : mort d'un ennemi = éclats de sa couleur + lueurs d'âme qui volent vers toi ----------
const Ames = { l: [], e: [], t: 0 };
const _tuerS3 = Horde.tuer;
Horde.tuer = function (m, parJoueur) {
  const vivant = m && !m.dead; const r = _tuerS3.apply(this, arguments);
  if (vivant && m.dead && !G.opts.effetsReduits) {
    const hue = HORDE[m.type].hue, n = m.elite ? 9 : 6;
    if (Ames.e.length < 90) for (let i = 0; i < n; i++) { const a = i * TAU / n + Math.random() * .7, v = 90 + Math.random() * 170; Ames.e.push({ x: m.x, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * TAU, vr: (Math.random() - .5) * 12, s: m.r * (.2 + Math.random() * .22), t: 0, dur: .5 + Math.random() * .3, hue }); }
    if (parJoueur && Ames.l.length < 40) for (let i = 0; i < (m.elite ? 5 : 3); i++) { const a = Math.random() * TAU; Ames.l.push({ x: m.x, y: m.y, px: m.x, py: m.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, t: -i * .05, hue }); }
  }
  return r;
};
const _demarrerS3 = Horde.demarrer;
Horde.demarrer = function () { Ames.l.length = Ames.e.length = 0; this.recT = -9; this.recFait = false; return _demarrerS3.apply(this, arguments); };
const _fxS3 = dessinerFx;
dessinerFx = function (c) {
  const r = _fxS3.apply(this, arguments);
  if (Horde.actif()) for (const m of G.minions) if (m.horde && !m.dead && m.fige > 0) glacon(c, m);
  if (!(Horde.actif() && (Ames.l.length || Ames.e.length))) { Ames.t = G.t; return r; }
  const dt = clamp(G.t - Ames.t, 0, .05); Ames.t = G.t; const p = G.p;
  c.save();
  for (const q of Ames.e) {
    q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 3 * dt; q.vy *= 1 - 3 * dt; q.rot += q.vr * dt;
    const k = Math.max(0, 1 - q.t / q.dur), co = Math.cos(q.rot) * q.s, si = Math.sin(q.rot) * q.s;
    c.globalAlpha = Math.min(1, k * 1.6); c.fillStyle = hsl(q.hue, 60, 42); c.strokeStyle = hsl(q.hue, 95, 78); c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(q.x + co, q.y + si); c.lineTo(q.x - si * .6 - co * .4, q.y + co * .6 - si * .4); c.lineTo(q.x + si * .5 - co * .6, q.y - co * .5 - si * .6); c.closePath(); c.fill(); c.stroke();
  }
  Ames.e = Ames.e.filter(q => q.t < q.dur);
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const q of Ames.l) {
    q.t += dt; if (q.t < 0 || !p) continue;
    const a = ang(q.x, q.y, p.x, p.y), f = 500 + 2600 * q.t; q.vx += (Math.cos(a) * f * .9 - q.vx * 3.2) * dt; q.vy += (Math.sin(a) * f * .9 - q.vy * 3.2) * dt;
    q.px = q.x; q.py = q.y; q.x += q.vx * dt; q.y += q.vy * dt;
    if (d2(q.x, q.y, p.x, p.y) < 16 * 16 || q.t > 1.6) { q.fin = true; continue; }
    c.globalAlpha = .8; c.strokeStyle = hsl(q.hue, 95, 72); c.lineWidth = 2.5; c.beginPath(); c.moveTo(q.x - q.vx * .045, q.y - q.vy * .045); c.lineTo(q.x, q.y); c.stroke();
    c.drawImage(glow(hsl(q.hue, 95, 70, .9), 9), q.x - 9, q.y - 9);
  }
  Ames.l = Ames.l.filter(q => !q.fin);
  c.restore();
  return r;
};

// ---------- 3. arrivée (portail qui tourne), gel (cristal) et barre de vie ouvragée ----------
const _ennemiS3 = dessinerMinion;
dessinerMinion = function (c, m) {
  if (!m || !m.horde) return _ennemiS3.apply(this, arguments);
  const hue = HORDE[m.type] ? HORDE[m.type].hue : 0;
  if (m.spawn > 0 && !G.opts.effetsReduits) {
    const k = clamp(1 - m.spawn / .9, 0, 1), R0 = m.r * 1.9, a = Math.min(1, k * 4) * Math.min(1, m.spawn / .25);
    c.save(); c.translate(m.x, m.y); c.globalAlpha = a;
    const g = c.createRadialGradient(0, 0, 2, 0, 0, R0); g.addColorStop(0, 'rgba(4,2,10,.9)'); g.addColorStop(.7, 'rgba(8,4,18,.6)'); g.addColorStop(1, 'rgba(8,4,18,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = hsl(hue, 95, 66, .85); c.lineWidth = 2.2; c.lineCap = 'round';
    c.rotate(G.t * 5); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); for (let j = 0; j <= 8; j++) { const u = j / 8, an = u * 2.6, rr = R0 * (.95 - u * .75); c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.stroke(); }
    c.rotate(-G.t * 8); c.lineWidth = 3; c.setLineDash([7, 9]); c.beginPath(); c.arc(0, 0, R0, 0, TAU); c.stroke();
    c.restore();
  }
  return _ennemiS3.apply(this, arguments);
};
// ennemis figés (Arrêt du temps, Racines) : pris dans un cristal de glace, dessiné par-dessus eux
function glacon(c, m) {
  if (m.fige > 0) {
    const R1 = m.r * 1.25; c.save(); c.translate(m.x, m.y); c.globalAlpha = Math.min(1, m.fige * 4) * .8;
    c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, q = R1 * (i % 2 ? 1 : .86); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath();
    c.fillStyle = 'rgba(150,215,255,.34)'; c.fill(); c.strokeStyle = '#e8f8ff'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-R1 * .5, -R1 * .55); c.lineTo(-R1 * .1, -R1 * .1); c.lineTo(-R1 * .35, R1 * .4); c.moveTo(-R1 * .1, -R1 * .1); c.lineTo(R1 * .5, -R1 * .25); c.stroke(); c.restore();
  }
}
// dessinée par horde.js : logement sombre, métal doré pour l'élite, liquide à reflet, pointes aux extrémités
function barreEnnemi(c, m, hue) {
  const w = Math.max(30, m.r * 2.3), h = m.elite ? 6 : 5, x = m.x - w / 2, y = m.y - m.r - 14, k = clamp(m.hp / m.hpMax, 0, 1);
  m.hpVu = m.hpVu === undefined ? k : Math.max(k, m.hpVu - .012); // la perte récente reste blanche un instant
  c.fillStyle = 'rgba(5,3,9,.85)'; c.beginPath(); c.moveTo(x - 6, y + h / 2); c.lineTo(x - 1, y - 2); c.lineTo(x + w + 1, y - 2); c.lineTo(x + w + 6, y + h / 2); c.lineTo(x + w + 1, y + h + 2); c.lineTo(x - 1, y + h + 2); c.closePath(); c.fill();
  c.strokeStyle = m.elite ? 'rgba(255,214,120,.95)' : 'rgba(214,190,140,.5)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = 'rgba(255,245,225,.85)'; c.fillRect(x, y, w * m.hpVu, h);
  c.fillStyle = m.elite ? '#f0a92c' : hsl(hue, 80, 46); c.fillRect(x, y, w * k, h);
  c.fillStyle = m.elite ? '#ffe08a' : hsl(hue, 90, 70); c.fillRect(x, y, w * k, h * .42);
}

// ---------- 4. le record tombe : onde dorée, étincelles et annonce ----------
const _fluxS3 = Horde.majFlux;
Horde.majFlux = function () {
  const r = _fluxS3.apply(this, arguments), df = G.defi;
  try {
    if (df && df.record > 0 && !this.recFait && this.temps() >= df.record) {
      this.recFait = true; this.recT = G.t;
      G.annonce('Nouveau record !', '#ffd86b', 2.6);
      if (G.p) { for (const [r1, d] of [[190, .6], [330, .9]]) G.fx.push({ kind: 'anneau', x: G.p.x, y: G.p.y, r0: 14, r1, t: 0, dur: d, col: '#ffd86b' }); for (let i = 0; i < 4; i++) G.etincelle(G.p.x, G.p.y, '#ffe9a8', 8); }
    }
  } catch (e) { }
  return r;
};
