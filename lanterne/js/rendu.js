/* Dessin : labyrinthe peint une fois par étage, lumières calculées par rayons à chaque image */
'use strict';
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const hexR = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hexA = (h, a) => rgb(hexR(h), a);
const CHEMINS = {}; const chemin = k => CHEMINS[k] || (CHEMINS[k] = new Path2D(ICO[k]));
const VUE_L = 1340, VUE_H = 754, MARGE = 60;
class Rendu {
  constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.om = document.createElement('canvas'); this.o = this.om.getContext('2d'); this.fx = []; this.part = []; this.txt = []; this.cam = { x: 0, y: 0 }; this.sec = 0; this.t = 0; this.anim = new Map(); this.taille(); }
  taille() { const d = Math.min(1.5, window.devicePixelRatio || 1); this.d = d; this.w = innerWidth; this.h = innerHeight; this.cv.width = this.w * d; this.cv.height = this.h * d; this.z = Math.max(this.w / VUE_L, this.h / VUE_H) * d; this.om.width = Math.ceil(this.cv.width / 2); this.om.height = Math.ceil(this.cv.height / 2); }
  icone(c, k, x, y, t, col, ep = 2) { c.save(); c.translate(x - t / 2, y - t / 2); c.scale(t / 24, t / 24); c.strokeStyle = col; c.lineWidth = ep; c.lineCap = c.lineJoin = 'round'; c.stroke(chemin(k)); c.restore(); }

  /* ───── le labyrinthe, peint une seule fois ───── */
  etage(M) {
    const L = M.L, F = LIEUX[M.lieu], W = L.n * PAS + MUR, H = L.m * PAS + MUR; this.fx = []; this.part = []; this.txt = []; this.anim.clear();
    const e = this.ech = Math.min(1.25, Math.sqrt(13e6 / (W * H))); const cv = this.fond = document.createElement('canvas'); cv.width = Math.ceil(W * e); cv.height = Math.ceil(H * e); const c = cv.getContext('2d'); c.scale(e, e); this.fc = c; const r = new Hasard(M.prof * 77 + W); this.F = F;
    c.fillStyle = rgb(F.sol); c.fillRect(0, 0, W, H);
    /* dalles irrégulières */
    const T = 52; for (let y = 0; y < H; y += T) { const dx = (y / T % 2) * T / 2; for (let x = -T; x < W; ) { const w = T * r.entre(.8, 1.7), k = r.entre(.8, 1.16); c.fillStyle = rgb(F.sol.map(v => v * k * 1.3)); c.beginPath(); c.roundRect(x + dx + 1.5, y + 1.5, w - 3, T - 3, 5); c.fill(); c.fillStyle = `rgba(255,255,255,${.035 * r.n()})`; c.fillRect(x + dx + 4, y + 3, w - 9, 2); if (r.chance(.12)) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1.4; c.beginPath(); let a = x + dx + r.n() * w, b = y + 4; c.moveTo(a, b); for (let i = 0; i < 4; i++) { a += r.entre(-9, 9); b += 11; c.lineTo(a, b); } c.stroke(); } x += w; } }
    for (let i = 0; i < W * H / 9000; i++) { const x = r.n() * W, y = r.n() * H; if (M.lieu === 'racines') { c.strokeStyle = `rgba(${60 + r.n() * 30},${74 + r.n() * 40},40,.55)`; c.lineWidth = r.entre(2, 5); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + r.entre(-60, 60), y + r.entre(-60, 60), x + r.entre(-90, 90), y + r.entre(-90, 90), x + r.entre(-110, 110), y + r.entre(-110, 110)); c.stroke(); } else if (M.lieu === 'cristal' && i % 3 === 0) { c.fillStyle = hexA('#b6a4ff', .35); c.beginPath(); const h = r.entre(8, 20); c.moveTo(x, y - h); c.lineTo(x + h * .4, y); c.lineTo(x, y + h * .4); c.lineTo(x - h * .4, y); c.fill(); } else if (M.lieu === 'forge' && i % 2) { c.strokeStyle = 'rgba(255,110,40,.28)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r.entre(-28, 28), y + r.entre(-28, 28)); c.lineTo(x + r.entre(-50, 50), y + r.entre(-50, 50)); c.stroke(); } else { c.fillStyle = `rgba(0,0,0,${r.n() * .2})`; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + r.entre(-14, 14), y + r.entre(-14, 14), r.entre(1, 3.5), 0, TAU); c.fill(); } } }
    /* eau : même forme que la case qui ralentit */
    for (const id in L.eau) { const a = id % L.n, b = Math.floor(id / L.n), x = a * PAS + MUR / 2, y = b * PAS + MUR / 2; c.fillStyle = 'rgba(40,120,165,.5)'; c.fillRect(x, y, PAS, PAS); c.strokeStyle = 'rgba(170,225,250,.2)'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const u = x + r.entre(12, PAS - 50), v = y + r.entre(14, PAS - 14); c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo(u + 11, v - 6, u + 22, v); c.quadraticCurveTo(u + 32, v + 5, u + 40, v); c.stroke(); } }
    c.save(); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 26 * e; c.shadowOffsetY = 7 * e; c.fillStyle = '#000'; for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) { const k = L.get(i, j); if (k === PLEIN || k === FISSURE) c.fillRect(posT(i), posT(j), tailleT(i), tailleT(j)); } c.restore();
    for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) this.mur(M, i, j);
  }
  mur(M, i, j) {
    const c = this.fc, L = M.L, k = L.get(i, j), x = posT(i), y = posT(j), w = tailleT(i), h = tailleT(j), F = this.F, r = new Hasard(i * 991 + j * 37 + 5);
    if (k === SOL && this.casse) { c.fillStyle = rgb(F.sol.map(v => v * .85)); c.fillRect(x, y, w, h); for (let q = 0; q < 26; q++) { c.fillStyle = rgb(F.mur.map(v => v * r.entre(.5, .95))); const s = r.entre(3, 10); c.fillRect(x + r.n() * (w - s), y + r.n() * (h - s), s, s * .8); } return; }
    if (k !== PLEIN && k !== FISSURE) return;
    const bas = !(L.get(i, j + 1) === PLEIN || L.get(i, j + 1) === FISSURE), face = bas ? Math.min(12, h * .33) : 0;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = rgb(F.mur.map(v => v * .82)); c.fillRect(x, y, w, h);
    const T = 24; for (let v = 0; v < h - face; v += T / 1.35) for (let u = -r.n() * T; u < w; ) { const q = T * r.entre(.8, 1.7), f = r.entre(.86, 1.14); c.fillStyle = rgb(F.mur.map(a => a * f)); c.beginPath(); c.roundRect(x + u + 1, y + v + 1, q - 2, T / 1.35 - 2, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(x + u + 3, y + v + 2, q - 7, 1.5); u += q; }
    if (face) { const g = c.createLinearGradient(0, y + h - face, 0, y + h); g.addColorStop(0, rgb(F.mur.map(v => v * .52))); g.addColorStop(1, rgb(F.mur.map(v => v * .3))); c.fillStyle = g; c.fillRect(x, y + h - face, w, face); }
    if (k === FISSURE) { c.strokeStyle = '#1a0f0a'; c.lineWidth = 4; const tr = () => { c.beginPath(); if (w > h) { for (let a = 0; a < 4; a++) { let u = x + w * (a + .5) / 4 + r.entre(-10, 10); c.moveTo(u, y); for (let v = 1; v < 5; v++) c.lineTo(u += r.entre(-11, 11), y + h * v / 4); } } else for (let a = 0; a < 4; a++) { let v = y + h * (a + .5) / 4 + r.entre(-10, 10); c.moveTo(x, v); for (let u = 1; u < 5; u++) c.lineTo(x + w * u / 4, v += r.entre(-11, 11)); } }; const s = r.s; tr(); c.stroke(); r.s = s; tr(); c.strokeStyle = '#ffb06a'; c.lineWidth = 1.4; c.stroke(); }
    c.restore();
  }
  repeindre(M, i, j) { this.casse = true; this.mur(M, i, j); this.casse = false; }

  /* polygone de lumière : rayons vers les coins des murs + couronne régulière */
  poly(L, x, y, R, deb = 32) {
    const A = [], n = 40; for (let i = 0; i < n; i++) A.push(i * TAU / n - Math.PI);
    const a = Math.max(0, tuile(x - R)), b = Math.min(L.W - 1, tuile(x + R)), c = Math.max(0, tuile(y - R)), d = Math.min(L.H - 1, tuile(y + R));
    for (let j = c; j <= d + 1; j++) for (let i = a; i <= b + 1; i++) { const s = (L.solide(i, j) ? 1 : 0) + (L.solide(i - 1, j) ? 1 : 0) + (L.solide(i, j - 1) ? 1 : 0) + (L.solide(i - 1, j - 1) ? 1 : 0); if (s === 0 || s === 4 || (s === 2 && (L.solide(i, j) === L.solide(i - 1, j) || L.solide(i, j) === L.solide(i, j - 1)) && L.solide(i, j) !== L.solide(i - 1, j - 1))) continue; const px = posT(i) - x, py = posT(j) - y; if (px * px + py * py > R * R * 1.2) continue; const t = Math.atan2(py, px); A.push(t - .0006, t, t + .0006); }
    A.sort((p, q) => p - q); const P = new Path2D(); for (let i = 0; i < A.length; i++) { const u = Math.cos(A[i]), v = Math.sin(A[i]), r = L.rayon(x, y, u, v, R), q = r.f ? r.d + (deb ? Math.min(100, deb / Math.max(.05, Math.abs(r.f === 1 ? u : v))) : 0) : R; const X = x + u * q, Y = y + v * q; i ? P.lineTo(X, Y) : P.moveTo(X, Y); } P.closePath(); return P;
  }

  /* ───── une image ───── */
  image(M, moi, dt, o = {}) {
    this.t += dt; const c = this.c, L = M.L; if (!L || !this.fond) return; const t = this.t;
    for (const p of M.j) { if (p === moi || p.ax === undefined || dist(p.ax, p.ay, p.x, p.y) > 260) { p.ax = p.x; p.ay = p.y; } else { const k = 1 - Math.exp(-dt * 20); p.ax += (p.x - p.ax) * k; p.ay += (p.y - p.ay) * k; } }
    const suivi = o.suivi || moi; const vz = 60; let cx = suivi.ax ?? suivi.x, cy = suivi.ay ?? suivi.y; if (!o.demo) { const q = borne((suivi.vise || 0) / 500, 0, 1); cx += Math.cos(suivi.a) * vz * q; cy += Math.sin(suivi.a) * vz * q; }
    const k = 1 - Math.exp(-dt * (o.demo ? 2 : 10)); if (dist(this.cam.x, this.cam.y, cx, cy) > 900) { this.cam.x = cx; this.cam.y = cy; } this.cam.x += (cx - this.cam.x) * k; this.cam.y += (cy - this.cam.y) * k;
    const z = this.z, vw = this.cv.width / z, vh = this.cv.height / z; this.sec = Math.max(0, this.sec - dt * 26); const sx = this.reduit ? 0 : (Math.random() - .5) * this.sec, sy = this.reduit ? 0 : (Math.random() - .5) * this.sec;
    const X = this.X = this.cam.x - vw * (o.cx || .5) + sx, Y = this.Y = this.cam.y - vh / 2 + sy, vis = (x, y, m) => x > X - m && y > Y - m && x < X + vw + m && y < Y + vh + m;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#04050a'; c.fillRect(0, 0, this.cv.width, this.cv.height); c.setTransform(z, 0, 0, z, -X * z, -Y * z);
    const e = this.ech, fx = Math.max(0, X), fy = Math.max(0, Y), fw = Math.min(X + vw, this.fond.width / e) - fx, fh = Math.min(Y + vh, this.fond.height / e) - fy; if (fw > 0 && fh > 0) c.drawImage(this.fond, fx * e, fy * e, fw * e, fh * e, fx, fy, fw, fh);
    if (L.gr) for (const g of L.gr) for (const [i, j] of g) if (vis(posT(i), posT(j), 200)) this.grille(c, i, j, L.get(i, j) === GRILLE, M);
    for (const q of M.toiles) if (vis(q.x, q.y, 80)) this.toile(c, q);
    for (const q of M.objets) if (vis(q.x, q.y, 80)) this.objet(c, q, M, moi);
    if (!M.lant.p) this.lanterne(c, M.lant.x, M.lant.y, 1, M);
    for (const m of M.mo) if (vis(m.x, m.y, 90)) this.monstre(c, m, M);
    for (const p of M.j) this.joueur(c, p, M, moi);
    /* ── obscurité ── */
    const O = this.o, zo = z / 2, ox = this.om.width, oy = this.om.height; O.globalCompositeOperation = 'source-over'; O.setTransform(1, 0, 0, 1, 0, 0); O.fillStyle = '#030409'; O.clearRect(0, 0, ox, oy); O.fillRect(0, 0, ox, oy); O.setTransform(zo, 0, 0, zo, -X * zo, -Y * zo);
    O.globalCompositeOperation = 'destination-out'; O.fillStyle = 'rgba(0,0,0,.13)'; for (let l = 0; l < L.m; l++) for (let a = 0; a < L.n; a++) if (M.vu[L.id(a, l)]) { const x = a * PAS, y = l * PAS; if (vis(x + 100, y + 100, 150)) O.fillRect(x + MUR / 2, y + MUR / 2, PAS, PAS); }
    const teintes = []; const lum = (x, y, R, f, col, ta) => { if (!vis(x, y, R)) return; const P = this.poly(L, x, y, R), g = O.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(0,0,0,${f})`); g.addColorStop(.55, `rgba(0,0,0,${f * .82})`); g.addColorStop(1, 'rgba(0,0,0,0)'); O.fillStyle = g; O.fill(P); teintes.push([P, x, y, R, col, ta]); };
    const vac = .97 + Math.sin(t * 9) * .012 + Math.sin(t * 23) * .01, lm = LIEUX[M.lieu].lum || 1; const lp = M.posLant(); lum(lp.ax ?? lp.x, lp.ay ?? lp.y, M.rayonLant() * vac, 1, M.huile <= 0 && M.mode !== 'fuite' && M.mode !== 'pillage' ? '#7a86d0' : '#ffb457', .34);
    for (const p of M.j) if (!p.tombe) { const px = p.ax, py = p.ay; lum(px, py, (p === moi ? 205 : 165) * lm * (1 + Math.min(.35, (p.serie || 0) * .012)), .93, p.flamme || p.coul, M.lant.p !== p.id && dist(p.ax, p.ay, lp.x, lp.y) > 220 ? .22 : .06); if (p === moi) { const P = this.poly(L, px, py, 430 * lm), g = O.createRadialGradient(px, py, 40, px, py, 430 * lm); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); O.save(); O.clip(P); O.fillStyle = g; for (const q of [.62, .5, .38]) { O.globalAlpha = .4; O.beginPath(); O.moveTo(px, py); O.arc(px, py, 430, p.a - q, p.a + q); O.fill(); } O.restore(); } } else lum(p.ax, p.ay, 90, .8, p.coul, .1);
    for (const f of M.fus) lum(f.x, f.y, 250 * Math.min(1, f.t), .95, '#ff8f7a', .16);
    for (const q of M.objets) if ((q.k === 'balise' || q.k === 'sceau') && q.on || q.k === 'porte' && M.vu[L.id(caseDe(q.x), caseDe(q.y))]) lum(q.x, q.y, 110, .8, q.k === 'balise' ? '#62e0ff' : q.k === 'porte' ? LIEUX[q.lieu].c : '#ffe08a', .14);
    for (const h of M.dangers) if (h.k === 'explo' || h.k === 'bombe' || h.k === 'feu') if (h.t < 0) lum(h.x, h.y, h.r * 2, .9, '#ff9a50', .4);
    for (const f of this.fx) if (f.lum && vis(f.x, f.y, f.lum)) lum(f.x, f.y, f.lum * (1 - f.t / f.d * .5), .9 * (1 - f.t / f.d), f.col || '#fff', .3 * (1 - f.t / f.d));
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(this.om, 0, 0, this.cv.width, this.cv.height); c.setTransform(z, 0, 0, z, -X * z, -Y * z);
    c.globalCompositeOperation = 'lighter'; for (const [P, x, y, R, col, ta] of teintes) { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, hexA(col, ta)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.fill(P); } c.globalCompositeOperation = 'source-over';
    /* ── au-dessus du noir : yeux, dangers, tirs, effets ── */
    const s = suivi, voit = (x, y) => dist(x, y, s.x, s.y) < 760 && L.vue(s.x, s.y, x, y);
    for (const m of M.mo) if (vis(m.x, m.y, 60) && !(m.k === 'mimic' && m.dort) && voit(m.x, m.y)) this.yeux(c, m);
    for (const h of M.dangers) if (vis(h.x, h.y, 700)) this.danger(c, h, L);
    for (const b of M.tirs) if (vis(b.x, b.y, 40)) this.tir(c, b);
    this.effets(c, dt, vis);
    if (!o.demo) for (const p of M.j) if (vis(p.ax, p.ay, 80)) this.autour(c, p, M, moi);
  }
  grille(c, i, j, f, M) { const x = posT(i), y = posT(j), w = tailleT(i), h = tailleT(j), hz = w > h; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y, w, h); c.fillStyle = f ? '#b59a62' : 'rgba(181,154,98,.28)'; for (let q = 0; q < 8; q++) { const u = (q + .5) / 8; if (f) hz ? c.fillRect(x + w * u - 5, y, 10, h) : c.fillRect(x, y + h * u - 5, w, 10); else { c.beginPath(); c.arc(hz ? x + w * u : x + w / 2, hz ? y + h / 2 : y + h * u, 4, 0, TAU); c.fill(); } } if (f) { c.fillStyle = '#7d6a42'; hz ? c.fillRect(x, y + h / 2 - 4, w, 8) : c.fillRect(x + w / 2 - 4, y, 8, h); } }
  toile(c, q) { c.save(); c.translate(q.x, q.y); c.globalAlpha = Math.min(1, q.t) * .75; c.fillStyle = 'rgba(210,200,235,.12)'; c.strokeStyle = 'rgba(225,220,245,.6)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, q.r, 0, TAU); c.fill(); c.stroke(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + q.id; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * q.r, Math.sin(a) * q.r); c.stroke(); } for (const r of [.35, .68]) { c.beginPath(); for (let i = 0; i <= 9; i++) { const a = i * TAU / 9 + q.id; c.lineTo(Math.cos(a) * q.r * r, Math.sin(a) * q.r * r); } c.stroke(); } c.restore(); }
  lanterne(c, x, y, s, M) { const f = Math.sin(this.t * 11) * .6; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(0, 3, 14, 0, TAU); c.fill(); c.fillStyle = '#3a2c1c'; c.strokeStyle = '#d9a95a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-9, -11); c.lineTo(9, -11); c.lineTo(12, 12); c.lineTo(-12, 12); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -14, 7, Math.PI, 0); c.stroke(); const v = M && M.huile <= 0 && (M.mode === 'descente' || M.mode === 'jour'); c.fillStyle = v ? '#525a80' : '#ffcf6a'; c.beginPath(); c.moveTo(0, -9 - f); c.quadraticCurveTo(8, 2, 0, 9); c.quadraticCurveTo(-8, 2, 0, -9 - f); c.fill(); if (!v) { c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(0, 3, 3, 0, TAU); c.fill(); } c.restore(); }
  objet(c, q, M, moi) {
    const t = this.t, b = Math.sin(t * 2.5 + q.id) * 3; c.save(); c.translate(q.x, q.y);
    const halo = (col, r) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, hexA(col, .5)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); };
    if (q.k === 'arme') { const A = ARMES[q.a]; halo(A.c, 44); c.fillStyle = 'rgba(12,12,20,.85)'; c.strokeStyle = A.c; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.fill(); c.stroke(); this.icone(c, q.a, 0, b * .5, 30, A.c, 2.1); if (q.av > 0) this.arcP(c, 31, q.av, '#fff'); }
    else if (q.k === 'huile') { halo('#ffb457', 34); this.fiole(c, b); }
    else if (q.k === 'coeur') { halo('#ff5f7e', 34); c.fillStyle = '#ff5f7e'; c.save(); c.translate(-14, -14 + b); c.scale(28 / 24, 28 / 24); c.fill(chemin('coeur')); c.restore(); }
    else if (q.k === 'or') { const n = Math.min(9, 2 + q.v / 18); halo('#ffd84f', 30); for (let i = 0; i < n; i++) { const a = i * 2.4 + q.id, r = Math.sqrt(i) * 6; c.fillStyle = '#c99a22'; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r + 2, 6, 0, TAU); c.fill(); c.fillStyle = '#ffe07a'; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 5.5, 0, TAU); c.fill(); } }
    else if (q.k === 'sceau') { const col = q.on ? '#ffe08a' : '#8d84a6'; if (q.on) halo('#ffe08a', 70); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke(); c.save(); c.rotate(t * (q.on ? .5 : .08)); c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 3; c.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); } c.stroke(); c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 3 + Math.PI; c.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); } c.stroke(); c.restore(); if (!q.on && q.av > 0) this.arcP(c, 44, q.av, '#ffe08a'); }
    else if (q.k === 'balise') { const col = q.on ? '#62e0ff' : '#5a7686'; if (q.on) { halo('#62e0ff', 80); for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; c.strokeStyle = hexA('#62e0ff', (1 - k) * .6); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 10 + k * 34, 0, TAU); c.stroke(); } } c.fillStyle = '#1b2832'; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); c.stroke(); c.fillStyle = col; c.save(); c.translate(0, q.on ? b - 3 : 0); c.beginPath(); c.moveTo(0, -17); c.lineTo(9, 0); c.lineTo(0, 17); c.lineTo(-9, 0); c.fill(); c.restore(); if (!q.on && q.av > 0) this.arcP(c, 35, q.av, '#62e0ff'); }
    else if (q.k === 'porte') { const F = LIEUX[q.lieu], ok = !M.ferme && !M.objets.some(o => o.k === 'sceau' && !o.on); if (ok) halo(F.c, 110); c.fillStyle = '#15121c'; c.strokeStyle = ok ? F.c : '#6b6478'; c.lineWidth = 6; c.beginPath(); c.moveTo(-34, 38); c.lineTo(-34, -8); c.arc(0, -8, 34, Math.PI, 0); c.lineTo(34, 38); c.closePath(); c.fill(); c.stroke(); if (ok) { const g = c.createLinearGradient(0, -36, 0, 38); g.addColorStop(0, hexA(F.c, .65)); g.addColorStop(1, hexA(F.c, .05)); c.fillStyle = g; c.fill(); } this.icone(c, F.ico, 0, -4, 38, ok ? '#fff' : '#8a8398', 1.8); if (q.av > 0) this.arcP(c, 56, q.av, '#fff'); }
    c.restore();
  }
  fiole(c, b) { c.save(); c.translate(0, b); c.fillStyle = 'rgba(255,230,190,.25)'; c.strokeStyle = '#ffe2b0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, -14); c.lineTo(4, -14); c.lineTo(4, -6); c.quadraticCurveTo(13, 0, 11, 9); c.quadraticCurveTo(9, 14, 0, 14); c.quadraticCurveTo(-9, 14, -11, 9); c.quadraticCurveTo(-13, 0, -4, -6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffa83a'; c.beginPath(); c.moveTo(-10, 4); c.lineTo(10, 4); c.quadraticCurveTo(10, 13, 0, 13); c.quadraticCurveTo(-10, 13, -10, 4); c.fill(); c.fillStyle = '#a8743c'; c.fillRect(-5, -18, 10, 5); c.restore(); }
  arcP(c, r, k, col) { c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, k)); c.stroke(); }

  /* ───── joueurs : le corps est exactement le cercle qui reçoit les coups (rayon 15) ───── */
  joueur(c, p, M, moi) {
    const x = p.ax, y = p.ay, col = hexR(p.coul), v = Math.hypot(p.vx || 0, p.vy || 0), t = this.t, fl = p.flamme || p.coul;
    if (p.tombe) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); c.globalAlpha = .8; c.fillStyle = rgb(col.map(q => q * .5)); c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); const f = 5 + Math.sin(t * 6) * 1.5; c.fillStyle = fl; c.beginPath(); c.moveTo(0, -f * 1.7); c.quadraticCurveTo(f, 0, 0, f); c.quadraticCurveTo(-f, 0, 0, -f * 1.7); c.fill(); c.restore(); return; }
    /* traînée : plus la série est longue, plus elle brille */
    const s = p.serie || 0; if (s >= 5 && Math.random() < Math.min(.9, s * .03)) this.part.push({ x: x + (Math.random() - .5) * 18, y: y + (Math.random() - .5) * 18, vx: (Math.random() - .5) * 30, vy: -30 - Math.random() * 40, t: 0, d: .6, r: 2 + Math.random() * 2.5, col: fl });
    if (p.dashT > 0) for (let i = 1; i < 5; i++) { c.globalAlpha = .28 - i * .055; c.fillStyle = fl; c.beginPath(); c.arc(x - Math.cos(p.dashA || 0) * i * 17, y - Math.sin(p.dashA || 0) * i * 17, 15 - i, 0, TAU); c.fill(); } c.globalAlpha = 1;
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(2, 4, 15, 0, TAU); c.fill();
    c.rotate(p.a);
    /* cape, dans le cercle */
    const g = c.createRadialGradient(-3, -4, 2, 0, 0, 16); g.addColorStop(0, rgb(col.map(q => Math.min(255, q * 1.05)))); g.addColorStop(.7, rgb(col.map(q => q * .66))); g.addColorStop(1, rgb(col.map(q => q * .4))); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill();
    c.strokeStyle = rgb(col.map(q => q * .3)); c.lineWidth = 1.5; for (const a of [2.4, 3.14, 3.9]) { c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-8, Math.sin(a) * 5 + Math.sin(t * 8 + a) * v * .006, Math.cos(a) * 14, Math.sin(a) * 14); c.stroke(); }
    c.fillStyle = rgb(col.map(q => q * .5)); c.beginPath(); c.arc(2, 0, 9.5, 0, TAU); c.fill(); c.fillStyle = '#0c0a12'; c.beginPath(); c.arc(4.5, 0, 6.5, 0, TAU); c.fill(); c.fillStyle = fl; c.beginPath(); c.arc(7, -2.6, 1.6, 0, TAU); c.arc(7, 2.6, 1.6, 0, TAU); c.fill();
    this.enMain(c, p, M); c.restore();
    if (p.inv > .3 && !p.dashT) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 19, 0, TAU); c.stroke(); }
    if (p.boost > 0) { c.strokeStyle = '#fff3b0'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 21, -Math.PI / 2, -Math.PI / 2 + TAU * p.boost / 1.6); c.stroke(); }
    if (M.lant.p === p.id) this.lanterne(c, x + Math.cos(p.a - 1.5) * 19, y + Math.sin(p.a - 1.5) * 19, .62, M);
  }
  enMain(c, p) {
    const A = p.armes ? p.arme : { k: 'dagues' }, k = A.k, col = ARMES[k].c, t = p.attT ?? 9, W = ARMES[k]; const co = borne(1 - t / Math.min(.24, W.cd), 0, 1), ch = p.ch || 0; c.lineCap = 'round'; c.strokeStyle = col; c.fillStyle = col;
    const lame = (l, e, r, d = 12) => { c.save(); c.rotate(r); c.lineWidth = e; c.strokeStyle = '#6d5236'; c.beginPath(); c.moveTo(d, 0); c.lineTo(d + 7, 0); c.stroke(); c.strokeStyle = col; c.beginPath(); c.moveTo(d + 8, 0); c.lineTo(d + l, 0); c.stroke(); c.restore(); };
    if (k === 'dagues') { lame(22 + co * 26, 3.5, .5 - co * .7); lame(22, 3.5, -.5 + co * .7); } else if (k === 'epee') lame(38, 4.5, .9 - co * 2.1); else if (k === 'lance') lame(46 + co * 70, 3.5, .15 * (1 - co), 8);
    else if (k === 'marteau') { c.save(); c.rotate(-1.3 * ch + co * .2 + .3); c.lineWidth = 4; c.strokeStyle = '#7a5a3a'; c.beginPath(); c.moveTo(8, 0); c.lineTo(38, 0); c.stroke(); c.fillStyle = col; c.fillRect(33, -11, 13, 22); c.restore(); }
    else if (k === 'arc') { c.lineWidth = 3.5; c.beginPath(); c.arc(8, 0, 16, -1.15, 1.15); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(8 + 16 * Math.cos(1.15), -16 * Math.sin(1.15)); c.lineTo(14 - ch * 12, 0); c.lineTo(8 + 16 * Math.cos(1.15), 16 * Math.sin(1.15)); c.stroke(); if (ch) { c.lineWidth = 2.5; c.strokeStyle = ch >= 1 && p.chT < .16 ? '#fff' : col; c.beginPath(); c.moveTo(14 - ch * 12, 0); c.lineTo(38 - ch * 12, 0); c.stroke(); } }
    else if (k === 'bouclier') { c.lineWidth = p.garde ? 7 : 5; c.strokeStyle = p.stock ? '#fff' : col; c.beginPath(); c.arc(0, 0, p.garde ? 23 : 19 + co * 14, -1.05, 1.05); c.stroke(); if (p.stock) { c.fillStyle = '#fff'; for (let i = 0; i < Math.min(6, p.stock); i++) { const a = (i - 2.5) * .3; c.beginPath(); c.arc(Math.cos(a) * 30, Math.sin(a) * 30, 2.5, 0, TAU); c.fill(); } } }
    else if (k === 'foudre') { lame(34, 3.5, .1, 8); c.fillStyle = '#fff'; c.beginPath(); c.arc(44, 4, 4 + Math.random() * 2, 0, TAU); c.fill(); } else if (k === 'flammes') { c.lineWidth = 7; c.beginPath(); c.moveTo(12, 5); c.lineTo(28, 2); c.stroke(); } else if (k === 'bombes') { if (p.cd <= .1) { c.beginPath(); c.arc(17, 7, 7, 0, TAU); c.fill(); } } else if (k === 'ricochet') { c.lineWidth = 3; c.beginPath(); c.moveTo(12, 0); c.lineTo(30, 0); c.moveTo(24, -11); c.quadraticCurveTo(29, 0, 24, 11); c.stroke(); } else if (k === 'boomerang') { if (p.cd <= .15) { c.lineWidth = 4; c.beginPath(); c.moveTo(14, 12); c.lineTo(23, 3); c.lineTo(14, -4); c.stroke(); } } else if (k === 'chaine') { c.lineWidth = 3; c.setLineDash([4, 4]); c.beginPath(); c.arc(18, 5, 6, 0, TAU); c.stroke(); c.setLineDash([]); }
  }
  autour(c, p, M, moi) {
    const x = p.ax, y = p.ay; c.textAlign = 'center';
    if (p.tombe) { c.save(); c.translate(x, y); this.arcP(c, 30, p.relT || 0, '#7dffa8'); c.restore(); this.texte(c, p === moi ? (M.j.length > 1 ? 'Un ami peut te relever' : '') : 'Relève ' + p.nom, x, y - 44, p.coul, 18); return; }
    if (p !== moi) { this.texte(c, p.nom, x, y - 30, p.coul, 17); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x - 21, y - 26, 42, 6); c.fillStyle = p.coul; c.fillRect(x - 20, y - 25, 40 * borne(p.pv / 100, 0, 1), 4); }
    if (p.ch > 0) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x - 21, y + 24, 42, 7); c.fillStyle = p.ch >= 1 ? '#fff' : ARMES[p.arme.k].c; c.fillRect(x - 20, y + 25, 40 * p.ch, 5); }
    if (p.tp > 0) { c.save(); c.translate(x, y); this.arcP(c, 28, 1 - p.tp / 1.1, '#62e0ff'); c.restore(); }
    if (p.or > 0 && M.mode === 'pillage') this.texte(c, fmtN(p.or), x, y + 40, '#ffd84f', 17);
  }
  texte(c, s, x, y, col, t) { if (!s) return; c.font = `700 ${t}px "Segoe UI",system-ui,sans-serif`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }

  /* ───── monstres : tout tient dans le cercle de collision (rayon m.r) ───── */
  monstre(c, m, M) {
    const B = MONSTRES[m.k], r = m.r, t = this.t + m.id, col = hexR(B.c), sombre = f => rgb(col.map(q => q * f)); c.save(); c.translate(m.x, m.y);
    if (m.k === 'mimic' && m.dort) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, hexA('#ffb457', .5)); g.addColorStop(1, hexA('#ffb457', 0)); c.fillStyle = g; c.fillRect(-34, -34, 68, 68); c.rotate(Math.sin(t * 1.7) > .93 ? Math.sin(t * 40) * .14 : 0); this.fiole(c, Math.sin(t * 2.5) * 3); c.restore(); return; }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(2, 4, r, 0, TAU); c.fill(); if (m.dort) c.globalAlpha = .85;
    const pr = m.s === 'prep' ? 1 - m.t / (m.t0 || 1) : 0; if (pr) c.translate((Math.random() - .5) * 3 * pr, (Math.random() - .5) * 3 * pr); if (m.s === 'saut') { const f = Math.sin((1 - m.t / (m.t0 || 1)) * Math.PI); c.scale(1 + f * .35, 1 + f * .35); }
    c.rotate(m.a);
    const corps = (f = 1) => { const g = c.createRadialGradient(-r * .25, -r * .3, 1, 0, 0, r); g.addColorStop(0, sombre(1.25)); g.addColorStop(.75, sombre(.8)); g.addColorStop(1, sombre(.42)); c.fillStyle = m.flash > 0 ? '#fff' : g; c.beginPath(); c.arc(0, 0, r * f, 0, TAU); c.fill(); };
    const pat = (n, l) => { c.strokeStyle = sombre(.5); c.lineWidth = r * .16; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = s * (.7 + i * 1.5 / n) + Math.sin(t * 14 + i * 2) * .12; c.beginPath(); c.moveTo(Math.cos(a) * r * .5, Math.sin(a) * r * .5); c.lineTo(Math.cos(a) * r * l, Math.sin(a) * r * l); c.stroke(); } };
    switch (m.k) {
      case 'rampant': pat(3, .98); corps(.8); c.strokeStyle = sombre(.35); c.lineWidth = 2; for (const u of [-.4, -.1, .2]) { c.beginPath(); c.arc(u * r - 4, 0, r * .55, -1, 1); c.stroke(); } c.fillStyle = '#f2e6d8'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(r * .55, s * 6); c.lineTo(r * .97, s * 2); c.lineTo(r * .6, s * 1); c.fill(); } break;
      case 'nuee': { const f = Math.sin(t * 22) * .5 + .5; c.fillStyle = m.flash > 0 ? '#fff' : sombre(.9); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(3, 0); c.lineTo(-2, s * r * (.5 + f * .48)); c.lineTo(-r * .55, s * r * .75 * (.5 + f * .5)); c.lineTo(-5, 0); c.fill(); } corps(.5); break; }
      case 'cracheur': corps(.96); c.fillStyle = sombre(.3); c.beginPath(); c.arc(r * .5, 0, r * (.26 + pr * .18), 0, TAU); c.fill(); c.fillStyle = '#d8ff8a'; for (const [u, v, q] of [[-.35, .35, .15], [-.45, -.25, .19], [-.05, -.5, .12], [0, .52, .11]]) { c.beginPath(); c.arc(u * r, v * r, q * r * (1 + pr * .5), 0, TAU); c.fill(); } break;
      case 'boutefeu': { corps(.9); const f = pr > 0 ? 1 : .6 + Math.sin(t * 12) * .15; c.strokeStyle = '#fff2a0'; c.lineWidth = 2.5; c.globalAlpha *= f; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * .5, Math.sin(a) * r * .5); c.lineTo(Math.cos(a + .3) * r * .85, Math.sin(a + .3) * r * .85); c.stroke(); } c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(0, 0, r * (.25 + pr * .35), 0, TAU); c.fill(); break; }
      case 'ombre': c.globalAlpha *= m.fuitL ? .4 : .9; c.fillStyle = m.flash > 0 ? '#fff' : sombre(.55); c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i * TAU / 22, q = r * (.84 + Math.sin(a * 5 + t * 6) * .15); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.fillStyle = sombre(.25); c.beginPath(); c.arc(-2, 0, r * .5, 0, TAU); c.fill(); break;
      case 'statue': corps(1); c.strokeStyle = sombre(.45); c.lineWidth = 2; c.beginPath(); c.moveTo(-r * .7, -r * .5); c.lineTo(-r * .1, -r * .1); c.lineTo(-r * .3, r * .6); c.moveTo(-r * .1, -r * .1); c.lineTo(r * .4, -r * .6); c.stroke(); c.fillStyle = sombre(.6); for (const s of [-1, 1]) { c.beginPath(); c.arc(r * .5, s * r * .55, r * .22, 0, TAU); c.fill(); } break;
      case 'brute': corps(1); c.fillStyle = sombre(.45); for (const s of [-1, 1]) { c.beginPath(); c.arc(-r * .05, s * r * .66, r * .33, 0, TAU); c.fill(); } c.fillStyle = '#e9d9c2'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(r * .3, s * r * .42); c.lineTo(r * .92, s * r * .3); c.lineTo(r * .42, s * r * .12); c.fill(); } break;
      case 'tisseuse': pat(4, .99); corps(.72); c.fillStyle = sombre(.45); c.beginPath(); c.arc(-r * .3, 0, r * .42, 0, TAU); c.fill(); c.fillStyle = '#f0c6ff'; c.beginPath(); c.arc(-r * .3, 0, r * .14, 0, TAU); c.fill(); break;
      case 'oeil': corps(1); c.fillStyle = '#fff8e8'; c.beginPath(); c.arc(r * .15, 0, r * .68, 0, TAU); c.fill(); c.fillStyle = pr ? '#ff4a3a' : '#a8482c'; c.beginPath(); c.arc(r * .35, 0, r * (.38 - pr * .12), 0, TAU); c.fill(); c.fillStyle = '#1a0a08'; c.beginPath(); c.arc(r * .42, 0, r * .16, 0, TAU); c.fill(); break;
      case 'voleur': corps(.95); c.fillStyle = '#2a2216'; c.beginPath(); c.arc(3, 0, r * .55, 0, TAU); c.fill(); if (m.butin || m.fuit > 0) { c.fillStyle = '#ffa83a'; c.beginPath(); c.arc(-r * .5, 0, r * .4, 0, TAU); c.fill(); } break;
      case 'chaman': corps(.95); c.strokeStyle = '#bff5e8'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, r * .6, t * 2, t * 2 + 4); c.stroke(); c.fillStyle = '#eafff8'; c.beginPath(); c.arc(r * .3, 0, r * (.2 + pr * .2), 0, TAU); c.fill(); break;
      case 'mimic': corps(1); c.fillStyle = '#2a0f0a'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * .95, -.6 - pr * .3, .6 + pr * .3); c.fill(); c.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) { c.beginPath(); const a = i * .26; c.moveTo(Math.cos(a - .1) * r * .92, Math.sin(a - .1) * r * .92); c.lineTo(Math.cos(a) * r * .55, Math.sin(a) * r * .55); c.lineTo(Math.cos(a + .1) * r * .92, Math.sin(a + .1) * r * .92); c.fill(); } break;
      case 'oeuf': corps(1); c.strokeStyle = 'rgba(80,40,110,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * (.4 + Math.sin(t * 8) * .1), 0, TAU); c.stroke(); break;
      case 'veilleur': { for (let q = 0; q < 3; q++) { c.fillStyle = `rgba(${10 + q * 6},${8 + q * 4},${22 + q * 10},.85)`; c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i * TAU / 28, d = r * (1 - q * .2) * (.9 + Math.sin(a * 7 + t * (3 + q)) * .1); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); } c.strokeStyle = 'rgba(190,40,60,.8)'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, r - 1, 0, TAU); c.stroke(); break; }
      case 'minotaure': corps(1); c.fillStyle = sombre(.5); c.beginPath(); c.arc(r * .3, 0, r * .5, 0, TAU); c.fill(); c.fillStyle = '#f0e2c8'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(r * .1, s * r * .5); c.quadraticCurveTo(r * .6, s * r * .85, r * .86, s * r * .4); c.quadraticCurveTo(r * .55, s * r * .55, r * .3, s * r * .3); c.fill(); } c.strokeStyle = '#ffcf6a'; c.lineWidth = 2.5; c.beginPath(); c.arc(r * .72, 0, 5, 0, TAU); c.stroke(); break;
      case 'matriarche': pat(4, .99); corps(.74); c.fillStyle = sombre(.45); c.beginPath(); c.arc(-r * .28, 0, r * .45, 0, TAU); c.fill(); c.strokeStyle = '#ff9af0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * .5, -r * .2); c.lineTo(-r * .05, r * .2); c.moveTo(-r * .5, r * .2); c.lineTo(-r * .05, -r * .2); c.stroke(); break;
      case 'eteigneur': corps(1); c.fillStyle = '#0a0c18'; c.beginPath(); c.arc(r * .15, 0, r * .66, 0, TAU); c.fill(); c.strokeStyle = '#9db4ff'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const a = t * 1.5 + i * TAU / 3; c.beginPath(); c.arc(0, 0, r * .84, a, a + 1.2); c.stroke(); } break;
    }
    c.restore(); c.globalAlpha = 1;
    if (m.eto > 0 && !m.dort) { c.fillStyle = '#ffe680'; for (let i = 0; i < 3; i++) { const a = this.t * 5 + i * TAU / 3; c.beginPath(); c.arc(m.x + Math.cos(a) * r * .8, m.y - r * .8 + Math.sin(a) * 5, 3.5, 0, TAU); c.fill(); } }
    if (m.prot > 0) { c.strokeStyle = 'rgba(140,255,230,.75)'; c.lineWidth = 3; c.beginPath(); c.arc(m.x, m.y, r + 1, 0, TAU); c.stroke(); }
    if (m.brul > 0 && Math.random() < .4) this.part.push({ x: m.x + (Math.random() - .5) * r, y: m.y + (Math.random() - .5) * r, vx: 0, vy: -50, t: 0, d: .4, r: 4, col: '#ff8a3a' });
  }
  yeux(c, m) {
    const r = m.r, B = MONSTRES[m.k], pr = m.s === 'prep', col = pr ? '#ff3b30' : m.dort ? '#8a7a50' : m.k === 'veilleur' ? '#ff2a44' : m.k === 'ombre' || m.k === 'eteigneur' ? '#a9c0ff' : '#ffd27a'; const n = m.k === 'tisseuse' || m.k === 'matriarche' ? 2 : 1, s = m.k === 'nuee' ? 1.6 : 2 + r * .035; if (m.k === 'oeuf' || m.k === 'oeil') return;
    c.fillStyle = col; for (let i = 0; i < n; i++) for (const q of [-1, 1]) { const u = r * (.5 - i * .22), v = q * r * (.2 + i * .16); c.beginPath(); c.arc(m.x + Math.cos(m.a) * u - Math.sin(m.a) * v, m.y + Math.sin(m.a) * u + Math.cos(m.a) * v, s, 0, TAU); c.fill(); }
    if (pr) { const k = 1 - m.t / (m.t0 || 1); c.strokeStyle = `rgba(255,70,50,${.35 + k * .5})`; c.lineWidth = 3; c.beginPath(); c.arc(m.x, m.y, r + 14 * (1 - k) + 1, 0, TAU); c.stroke(); if (['rampant', 'nuee', 'mimic', 'ombre'].includes(m.k) || m.typ === 1) { const l = m.typ === 1 ? 300 : { rampant: 162, nuee: 197, mimic: 192, ombre: 201 }[m.k]; c.save(); c.translate(m.x, m.y); c.rotate(m.a); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, `rgba(255,70,50,${.4 * k + .08})`); g.addColorStop(1, 'rgba(255,70,50,0)'); c.fillStyle = g; c.fillRect(0, -r, l, r * 2); c.restore(); } }
    if (m.pv < m.pvm && m.k !== 'veilleur' && !B.boss) { c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(m.x - 20, m.y - r - 12, 40, 6); c.fillStyle = '#ff6a55'; c.fillRect(m.x - 19, m.y - r - 11, 38 * m.pv / m.pvm, 4); }
  }
  /* zone de danger : le dessin est la forme exacte qui blesse (coupée par les murs) */
  danger(c, h, L) {
    const av = h.t > 0, k = av ? 1 - h.t / h.t0 : 1, col = h.ami ? '#7fd0ff' : h.k === 'feu' || h.k === 'explo' ? '#ff8a2a' : h.k === 'ombre' ? '#9a7aff' : '#ff4436'; c.save();
    if (h.f === 'c') { if (!h.libre) { if (!h.P) h.P = this.poly(L, h.x, h.y, h.r + 2, 0); c.clip(h.P); } const F = new Path2D(); F.arc(h.x, h.y, h.r, 0, TAU); if (h.r0) F.arc(h.x, h.y, h.r0, 0, TAU, true); if (av) { c.fillStyle = hexA(col, .10 + k * .16); c.fill(F); c.save(); c.clip(F, 'evenodd'); c.fillStyle = hexA(col, .24); c.beginPath(); const a = h.r0 || 0; c.arc(h.x, h.y, a + (h.r - a) * k, 0, TAU); c.fill(); c.restore(); c.strokeStyle = hexA(col, .9); c.lineWidth = 2.5; c.stroke(F); } else { const f = Math.max(0, 1 + h.t / h.d); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(h.x, h.y, h.r0 || 0, h.x, h.y, h.r); g.addColorStop(0, hexA('#fff0c0', .75 * f)); g.addColorStop(1, hexA(col, .7 * f)); c.fillStyle = g; c.fill(F, 'evenodd'); } if (h.k === 'bombe' && av) { c.fillStyle = '#26202a'; c.beginPath(); c.arc(h.x, h.y - 10 - Math.sin(k * Math.PI) * 40, 9, 0, TAU); c.fill(); c.fillStyle = '#ffb457'; c.beginPath(); c.arc(h.x + 5, h.y - 18 - Math.sin(k * Math.PI) * 40, 3, 0, TAU); c.fill(); } }
    else { c.translate(h.x, h.y); c.rotate(h.a); if (av) { c.fillStyle = hexA(col, .10 + k * .15); c.fillRect(0, -h.w / 2, h.l, h.w); c.fillStyle = hexA(col, .5); c.fillRect(0, -h.w / 2 * k, h.l, h.w * k); } else { c.globalCompositeOperation = 'lighter'; c.fillStyle = hexA(col, .8); c.fillRect(0, -h.w / 2, h.l, h.w); c.fillStyle = '#fff'; c.fillRect(0, -h.w / 5, h.l, h.w / 2.5); } }
    c.restore();
  }
  tir(c, b) {
    const a = Math.atan2(b.vy, b.vx), t = this.t; c.save(); c.translate(b.x, b.y);
    if (b.k === 'boomerang') { c.rotate(t * 22); c.strokeStyle = '#ffd34a'; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-10, 10); c.lineTo(5, 3); c.lineTo(8, -12); c.stroke(); }
    else if (b.k === 'fleche' || b.k === 'carreau') { c.rotate(a); const col = b.k === 'fleche' ? '#d4ff8f' : '#9be8ff'; c.strokeStyle = hexA(col, .35); c.lineWidth = 7; c.beginPath(); c.moveTo(-34, 0); c.lineTo(0, 0); c.stroke(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, 0); c.lineTo(4, 0); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(7, 0); c.lineTo(-2, -5); c.lineTo(-2, 5); c.fill(); }
    else { const col = b.ami ? '#8fdcff' : b.k === 'orbe' ? '#c08aff' : '#b8ff5a'; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, b.r * 2.4); g.addColorStop(0, hexA(col, .5)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.fillRect(-b.r * 3, -b.r * 3, b.r * 6, b.r * 6); c.globalCompositeOperation = 'source-over'; c.fillStyle = col; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-b.r * .2, -b.r * .2, b.r * .45, 0, TAU); c.fill(); }
    c.restore();
  }

  /* ───── effets passagers ───── */
  eclats(x, y, n, col, v = 180, d = .5) { if (this.part.length > 420) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random() * .9); this.part.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, d: d * (.6 + Math.random() * .8), r: 1.5 + Math.random() * 3.2, col }); } }
  ajout(o) { this.fx.push({ t: 0, d: .3, ...o }); }
  effets(c, dt, vis) {
    this.fx = this.fx.filter(f => (f.t += dt) < f.d); for (const f of this.fx) if (f.des) { c.save(); f.des(c, f.t / f.d, f); c.restore(); }
    c.globalCompositeOperation = 'lighter'; this.part = this.part.filter(q => (q.t += dt) < q.d); for (const q of this.part) { q.x += q.vx * dt; q.y += q.vy * dt; const k = Math.exp(-dt * 3.5); q.vx *= k; q.vy *= k; if (!vis(q.x, q.y, 10)) continue; const f = 1 - q.t / q.d; c.globalAlpha = f; c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r * f, 0, TAU); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    this.txt = this.txt.filter(q => (q.t += dt) < q.d); for (const q of this.txt) { const f = q.t / q.d; c.globalAlpha = f > .6 ? 1 - (f - .6) / .4 : 1; const s = q.s * (f < .12 ? 1.5 - f * 4 : 1); this.texte(c, q.v, q.x + q.dx * f, q.y - 34 * f, q.c, s); } c.globalAlpha = 1;
  }
  cercle(x, y, r, col, d = .4, lum = 0, ep = 4) { this.ajout({ x, y, d, lum, col, des: (c, k) => { c.strokeStyle = hexA(col, 1 - k); c.lineWidth = ep * (1 - k) + 1; c.beginPath(); c.arc(x, y, r * (1 - (1 - k) ** 3), 0, TAU); c.stroke(); } }); }
  chiffre(x, y, v, crit) { const p = this.txt.find(q => q.k === 'd' && q.t < .12 && dist(q.x, q.y, x, y) < 26); if (p) { p.n += v; p.v = String(p.n); return; } if (this.txt.length < 50) this.txt.push({ k: 'd', n: v, x: x + (Math.random() - .5) * 18, y: y - 4, dx: (Math.random() - .5) * 26, v: String(v), c: crit ? '#ffe14a' : '#fff', s: crit ? 24 : 18, t: 0, d: .7 }); }
  /* geste d'arme : la traînée couvre la portée réelle */
  coup(e, L) {
    const W = ARMES[e.k], { x, y, a } = e, col = e.b > 1 ? '#fff6c0' : W.c, lum = e.b > 1 ? 190 : 0;
    const arc = (R, ar, d) => { const P = this.poly(L, x, y, R, 0); this.ajout({ x, y, d, lum, col, des: (c, k) => { c.clip(P); c.globalCompositeOperation = 'lighter'; const f = 1 - k, av = Math.min(1, k * 2.4); const g = c.createRadialGradient(x, y, 18, x, y, R); g.addColorStop(0, hexA(col, 0)); g.addColorStop(.75, hexA(col, .32 * f)); g.addColorStop(1, hexA(col, .85 * f)); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, a - ar / 2, a - ar / 2 + ar * av); c.fill(); } }); };
    if (e.k === 'dagues') arc(W.portee, W.arc, .16); else if (e.k === 'epee') arc(W.portee, W.arc, .24); else if (e.k === 'bouclier') arc(W.portee, W.arc, .22);
    else if (e.k === 'lance') { const l = Math.min(W.portee, L.rayon(x, y, Math.cos(a), Math.sin(a), W.portee).d); this.ajout({ x, y, d: .2, lum, col, des: (c, k) => { c.translate(x, y); c.rotate(a); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(.66, hexA(col, .4 * (1 - k))); g.addColorStop(1, hexA('#ffffff', .9 * (1 - k))); c.fillStyle = g; c.fillRect(0, -W.larg / 2, l, W.larg); } }); }
    else if (e.k === 'marteau') { const R = 62 + 62 * e.ch, X = x + Math.cos(a) * 58, Y = y + Math.sin(a) * 58; this.cercle(X, Y, R, col, .35, R * 1.5, 9); this.eclats(X, Y, 8 + 14 * e.ch, '#c9b08a', 260); this.sec = Math.max(this.sec, 3 + 9 * e.ch); }
    else if (e.k === 'arc' || e.k === 'ricochet') { if (e.pf) this.cercle(x, y, 40, '#fff', .3, 160); } else if (e.k === 'flammes') { for (let i = 0; i < 5; i++) { const q = a + (Math.random() - .5) * W.arc, v = 330 + Math.random() * 130; if (this.part.length < 420) this.part.push({ x: x + Math.cos(q) * 22, y: y + Math.sin(q) * 22, vx: Math.cos(q) * v, vy: Math.sin(q) * v, t: 0, d: .36, r: 7 + Math.random() * 6, col: Math.random() < .5 ? '#ff7a2a' : '#ffc04a' }); } this.ajout({ x: x + Math.cos(a) * 70, y: y + Math.sin(a) * 70, d: .14, lum: 210, col: '#ff8a3a' }); }
    else if (e.k === 'chaine') { const l = e.v; this.ajout({ d: .24, des: (c, k) => { const q = l * (k < .4 ? k / .4 : 1 - (k - .4) / .6); c.strokeStyle = col; c.lineWidth = 3.5; c.setLineDash([7, 5]); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.stroke(); } }); }
  }
  eclair(l) { this.ajout({ x: l[1][0], y: l[1][1], d: .2, lum: 240, col: '#b9a9ff', des: (c, k) => { for (const [w, col] of [[8, hexA('#a99bff', .5 * (1 - k))], [2.5, hexA('#ffffff', 1 - k)]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [d, e] = l[i]; c.moveTo(a, b); for (let q = 1; q < 6; q++) c.lineTo(a + (d - a) * q / 6 + (Math.random() - .5) * 22, b + (e - b) * q / 6 + (Math.random() - .5) * 22); c.lineTo(d, e); } c.stroke(); } } }); }
  effet(e, moi) {
    const { x, y } = e; switch (e.k) {
      case 'dash': this.eclats(x, y, 6, '#ffffff', 90, .3); break;
      case 'parfait': this.cercle(x, y, 78, '#fff3b0', .45, 260, 7); this.eclats(x, y, 16, '#ffe680', 320); if (e.de === moi.id) this.txt.push({ x, y: y - 30, dx: 0, v: 'Parfait !', c: '#fff3b0', s: 22, t: 0, d: .8 }); break;
      case 'mal': this.eclats(x, y, 12, '#ff4a4a', 240); if (e.de === moi.id) { this.sec = Math.max(this.sec, 7 + Math.min(12, e.v * .3)); this.rouge = 1; } break;
      case 'bloc': this.cercle(x, y, 34, '#bcd6ff', .25, 120); this.eclats(x, y, 8, '#fff', 260, .3); break;
      case 'renvoi': this.cercle(x, y, 40, '#8fdcff', .3, 150); break;
      case 'mort': { const B = MONSTRES[e.m]; this.eclats(x, y, B.boss ? 70 : 14, B.c, B.boss ? 480 : 230, B.boss ? 1.1 : .55); this.cercle(x, y, e.r * 2.2, B.c, .35, B.boss ? 420 : 0); if (B.boss) this.sec = 20; break; }
      case 'zone': if (e.h !== 'patte' && e.h !== 'rayon') this.eclats(x, y, 10, e.h === 'explo' || e.h === 'feu' || e.h === 'bombe' ? '#ffb457' : '#d8c8b0', e.r * 2.4); if (dist(x, y, moi.x, moi.y) < 500) this.sec = Math.max(this.sec, e.h === 'choc' || e.h === 'explo' || e.h === 'bombe' ? 8 : 3); break;
      case 'choc': this.cercle(x, y, 80, '#e8d8b8', .35, 0, 8); this.eclats(x, y, 18, '#c9b08a', 300); if (dist(x, y, moi.x, moi.y) < 600) this.sec = Math.max(this.sec, 10); break;
      case 'mur': this.eclats(x, y, 34, '#c9b08a', 330, .8); break;
      case 'pris': this.cercle(x, y, 44, e.o === 'coeur' ? '#ff5f7e' : e.o === 'or' ? '#ffd84f' : e.o === 'huile' ? '#ffb457' : '#fff', .35, 90); this.eclats(x, y, 9, '#ffe2a0', 150); break;
      case 'sceau': this.cercle(x, y, 170, '#ffe08a', .8, 340, 8); this.eclats(x, y, 30, '#ffe08a', 330, .8); break;
      case 'balise': case 'tp': this.cercle(x, y, 90, '#62e0ff', .5, 260, 7); this.eclats(x, y, 24, '#62e0ff', 280, .6); break;
      case 'depot': this.cercle(x, y, 90, '#ffd84f', .5, 220, 7); this.eclats(x, y, 26, '#ffd84f', 300, .7); break;
      case 'secours': this.cercle(x, y, 260, '#ffb457', .8, 520, 14); this.eclats(x, y, 50, '#ffb457', 500, .9); break;
      case 'releve': this.cercle(x, y, 80, '#7dffa8', .5, 220); break;
      case 'rage': this.cercle(x, y, 190, '#ff5a4a', .6, 240, 9); this.sec = Math.max(this.sec, 8); break;
      case 'protege': this.cercle(x, y, 270, '#8cffe6', .6, 0, 3); break; case 'souffle': this.cercle(x, y, 520, '#7f95e0', .9, 0, 12); break;
      case 'rebond': case 'tirmur': this.eclats(x, y, 4, '#d8f0ff', 130, .25); break; case 'dispar': this.eclats(x, y, 22, '#7a86d0', 200, .6); break;
      case 'mord': this.cercle(x, y, 40, '#ff5a4a', .3, 0, 5); break; case 'inv': this.eclats(x, y, 4, '#ff4060', 120, .3); break; case 'eveil': this.txt.push({ x, y, dx: 0, v: '!', c: '#ff6a55', s: 26, t: 0, d: .5 }); break; case 'fusee': this.eclats(x, y, 8, '#ff8f7a', 200); break;
    }
  }

  /* ───── carte ───── */
  carte(cv, M, moi, grand) {
    const c = cv.getContext('2d'), L = M.L, W = cv.width, H = cv.height, s = Math.min((W - 12) / L.n, (H - 12) / L.m), x0 = (W - s * L.n) / 2, y0 = (H - s * L.m) / 2; c.clearRect(0, 0, W, H); this.cs = { s, x0, y0 }; const X = x => x0 + (x - MUR / 2) / PAS * s, Y = y => y0 + (y - MUR / 2) / PAS * s;
    const fin = M.finies || {}; for (let l = 0; l < L.m; l++) for (let a = 0; a < L.n; a++) { const i = L.id(a, l); if (!M.vu[i]) continue; c.fillStyle = fin[i] ? 'rgba(150,60,60,.5)' : L.eau[i] ? 'rgba(80,140,180,.6)' : 'rgba(178,168,205,.55)'; c.fillRect(x0 + a * s, y0 + l * s, s + .5, s + .5); }
    c.strokeStyle = 'rgba(12,10,20,.95)'; c.lineWidth = Math.max(2, s * .16); c.beginPath(); for (let l = 0; l < L.m; l++) for (let a = 0; a < L.n; a++) if (M.vu[L.id(a, l)]) for (let d = 0; d < 4; d++) { const [i, j] = L.passage(a, l, d); if (!L.solide(i, j)) continue; const [u, v] = DIRS[d], px = x0 + (a + (u > 0 ? 1 : 0)) * s, py = y0 + (l + (v > 0 ? 1 : 0)) * s; c.moveTo(px, py); u ? c.lineTo(px, py + s) : c.lineTo(px + s, py); } c.stroke();
    if (grand || s > 13) { c.fillStyle = 'rgba(255,130,120,.95)'; c.font = `700 ${Math.max(11, s * .5)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const i in M.culs || {}) c.fillText('✕', x0 + (i % L.n + .5) * s, y0 + (Math.floor(i / L.n) + .55) * s); }
    const ti = grand ? 26 : 16; for (const o of M.objets) { if (!M.vu[L.id(caseDe(o.x), caseDe(o.y))]) continue; const x = X(o.x), y = Y(o.y); if (o.k === 'porte') { c.fillStyle = '#0c0a14'; c.beginPath(); c.arc(x, y, ti * .62, 0, TAU); c.fill(); this.icone(c, LIEUX[o.lieu].ico, x, y, ti * .95, LIEUX[o.lieu].c, 2.6); } else if (o.k === 'sceau' || o.k === 'balise') this.icone(c, o.k, x, y, ti, o.k === 'sceau' ? (o.on ? '#ffe08a' : '#fff') : o.on ? '#62e0ff' : '#6f8c9c', 2.6); else { c.fillStyle = { arme: '#fff', huile: '#ffa83a', coeur: '#ff5f7e', or: '#ffd84f' }[o.k]; c.beginPath(); c.arc(x, y, grand ? 5 : 2.6, 0, TAU); c.fill(); if (grand && o.k === 'arme') this.icone(c, o.a, x, y - 1, 22, ARMES[o.a].c, 2.2); } }
    const lp = M.posLant(); if (!M.lant.p) this.icone(c, 'lanterne', X(lp.x), Y(lp.y), ti, '#ffb457', 2.6); const V = M.mo.find(m => m.k === 'veilleur'); if (V) { c.fillStyle = '#ff2a44'; c.beginPath(); c.arc(X(V.x), Y(V.y), grand ? 8 : 5, 0, TAU); c.fill(); }
    for (const p of M.j) { const x = X(p.x), y = Y(p.y); if (M.lant.p === p.id) { c.fillStyle = hexA('#ffb457', .45); c.beginPath(); c.arc(x, y, grand ? 15 : 9, 0, TAU); c.fill(); } c.fillStyle = p.coul; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); const r = grand ? 8 : 5; if (p.tombe) { c.lineWidth = 3; c.strokeStyle = p.coul; c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); } else { c.moveTo(x + Math.cos(p.a) * r * 1.5, y + Math.sin(p.a) * r * 1.5); c.lineTo(x + Math.cos(p.a + 2.4) * r, y + Math.sin(p.a + 2.4) * r); c.lineTo(x + Math.cos(p.a - 2.4) * r, y + Math.sin(p.a - 2.4) * r); c.closePath(); c.stroke(); c.fill(); } }
    for (const q of M.pings || []) { const k = (this.t * 1.4) % 1; c.strokeStyle = hexA(q.c, 1 - k); c.lineWidth = 3; c.beginPath(); c.arc(X(q.x), Y(q.y), 4 + k * (grand ? 30 : 16), 0, TAU); c.stroke(); }
  }
}
/* culs-de-sac : une branche entièrement explorée sans rien d'utile se marque toute seule, pour toute l'équipe */
function culsDeSac(M) {
  const L = M.L, fin = {}, garde = {}; for (const o of M.objets) if (o.k !== 'arme') garde[L.id(caseDe(o.x), caseDe(o.y))] = 1; garde[L.id(caseDe(M.dep.x), caseDe(M.dep.y))] = 1; M.culs = {};
  if (L.gr) { M.finies = {}; return; }
  let ch = true; while (ch) { ch = false; for (let l = 0; l < L.m; l++) for (let c = 0; c < L.n; c++) { const i = L.id(c, l); if (!M.vu[i] || fin[i] || garde[i]) continue; let n = 0, tot = 0; for (let d = 0; d < 4; d++) if (L.ouvert(c, l, d)) { tot++; if (!fin[L.id(c + DIRS[d][0], l + DIRS[d][1])]) n++; } if (n <= 1) { fin[i] = 1; if (tot === 1) M.culs[i] = 1; ch = true; } } } M.finies = fin;
}
