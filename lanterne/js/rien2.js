/* Dessins des sorts du Sans-nom : encre blanche, sans matière. Chaque dessin a exactement la taille qui agit */
'use strict';
Object.assign(COUL_Z, { billard: '#e4e4ea', rature: '#e4e4ea', pendule: '#e4e4ea', elast: '#e4e4ea', compte: '#e4e4ea' });
Object.assign(VOIX, { pou_rien({ N, B, h }) { N(330 * h, .5, .12, 'sine', { f2: 165 * h }); B(.12, .1, 1800, { q: 2 }); } });
Object.assign(SOL2, {
  elast(c, z, { M, f }) { const p = M.j.find(q => q.id === z.p); if (!p) return; const x = (p.ax ?? p.x) - z.x, y = (p.ay ?? p.y) - z.y, l = Math.hypot(x, y) || 1, n = 22, w = 9 * Math.max(.15, 1 - l / 700); c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.save(); c.rotate(Math.atan2(y, x)); c.rect(0, -24, l, 48); c.fill(); c.restore(); for (const [k, q] of [[7, 'rgba(8,8,14,.8)'], [3.5, '#f4f4fa']]) { c.strokeStyle = q; c.lineWidth = k; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, d = i && i < n ? (i % 2 ? w : -w) : 0; c.lineTo(x * u - y / l * d, y * u + x / l * d); } c.stroke(); } },
  rature(c, z, { f }) { const S = this.rat = this.rat || {}, l = S[z.id] = S[z.id] || [], d = l[l.length - 1]; if (!d || dist(d[0], d[1], z.x, z.y) > 10) l.push([z.x, z.y]); c.save(); c.translate(-z.x, -z.y); c.lineCap = c.lineJoin = 'round'; const k = .12 + .25 * (1 - z.t / z.t0); for (const [w, q] of [[z.r * 2, `rgba(255,255,255,${k})`], [6, 'rgba(8,8,14,.85)'], [3, '#ffffff']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); for (const p of l) c.lineTo(p[0], p[1]); c.lineTo(z.x, z.y); c.stroke(); } c.restore(); },
  pendule(c, z) { c.save(); c.rotate(z.a); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = z.r * 2; c.lineCap = 'round'; c.globalAlpha = .35; c.beginPath(); c.moveTo(-(z.v || z.l), 0); c.lineTo(z.l, 0); c.stroke(); c.restore(); },
});
const ombre9 = (c, r) => { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(4, 7, r, 0, TAU); c.fill(); };
Object.assign(HAUT2, {
  billard(c, z) { ombre9(c, z.r); this.lueur9(c, '#ffffff', 34 + 6 * (z.l || 0)); metal(c, 0, 0, z.r, '#ffffff', '#5c5c6a'); c.fillStyle = '#16161e'; c.beginPath(); c.arc(0, 0, 8.5, 0, TAU); c.fill(); this.texte(c, String(1 + (z.n || 0)), 0, 6, '#ffffff', 17); },
  pendule(c, z) { const q = POIDS(z); c.strokeStyle = 'rgba(8,8,14,.8)'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(q.x, q.y); c.stroke(); c.strokeStyle = '#f0f0f6'; c.lineWidth = 2.5; c.stroke(); metal(c, 0, 0, 8, '#ffffff', '#70707e'); c.translate(q.x, q.y); ombre9(c, z.r); this.lueur9(c, '#ffffff', 50); metal(c, 0, 0, z.r, '#ffffff', '#4c4c58'); c.strokeStyle = 'rgba(20,20,28,.7)'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, z.r * .55, 0, TAU); c.stroke(); },
  elast(c, z) { ombre9(c, 11); metal(c, 0, 0, 11, '#ffffff', '#5c5c6a'); this.texte(c, String(Math.max(1, Math.ceil(z.t))), 0, -22, '#ffffff', 22); },
  compte(c, z) { const n = Math.max(1, Math.ceil(z.t)), k = z.t % 1; c.strokeStyle = `rgba(255,255,255,${.9 * (1 - k)})`; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, [0, 260, 190, 130][n], -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); c.stroke(); this.texte(c, String(n), 0, -52, '#ffffff', 30); },
});
