/* La Lanterne — petits outils communs (utilisables aussi sans navigateur, par outils/robots.js) */
'use strict';
const TAU = Math.PI * 2;
/* navigateurs un peu anciens : sans cette fonction, tout le dessin s'arrêtait (murs noirs, personnage invisible) */
if (typeof CanvasRenderingContext2D !== 'undefined') for (const P of [CanvasRenderingContext2D.prototype, Path2D.prototype]) if (!P.roundRect) P.roundRect = function (x, y, w, h, r = 0) { const l = Array.isArray(r) ? r : [r], m = Math.min(Math.abs(w), Math.abs(h)) / 2, [a, b, c, d] = (l.length === 1 ? [l[0], l[0], l[0], l[0]] : l.length === 2 ? [l[0], l[1], l[0], l[1]] : l.length === 3 ? [l[0], l[1], l[2], l[1]] : l).map(v => Math.min(m, Math.max(0, +v || 0))); this.moveTo(x + a, y); this.lineTo(x + w - b, y); this.quadraticCurveTo(x + w, y, x + w, y + b); this.lineTo(x + w, y + h - c); this.quadraticCurveTo(x + w, y + h, x + w - c, y + h); this.lineTo(x + d, y + h); this.quadraticCurveTo(x, y + h, x, y + h - d); this.lineTo(x, y + a); this.quadraticCurveTo(x, y, x + a, y); this.closePath(); };
/* vitesse du jeu par rapport à ses secondes internes ; les temps affichés sont de vraies secondes */
const VIT = 1.03;
const borne = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
class Hasard {
  constructor(g) { this.s = (typeof g === 'string' ? hashStr(g) : g) >>> 0 || 1; }
  n() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  entre(a, b) { return a + this.n() * (b - a); }
  ent(a, b) { return a + Math.floor(this.n() * (b - a + 1)); }
  choix(l) { return l[Math.floor(this.n() * l.length)]; }
  chance(p) { return this.n() < p; }
  melange(l) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.n() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
  poids(o) { let s = 0; for (const k in o) s += o[k]; let r = this.n() * s; for (const k in o) { r -= o[k]; if (r <= 0) return k; } return Object.keys(o)[0]; }
}
const fmtTemps = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
/* au-delà de dix millions, les nombres s'écrivent en court : 12,4 M, 3,1 Md… */
const GRANDS = ['M', 'Md', 'B', 'Bd', 'T', 'Td'], fmtG = n => { let i = Math.floor(Math.log10(n) / 3) - 2; if (i >= GRANDS.length) { const e = Math.floor(Math.log10(n)); return (n / 10 ** e).toFixed(1).replace('.', ',') + ' × 10^' + e; } const v = n / 10 ** (6 + 3 * i); return v.toFixed(v < 100 ? 1 : 0).replace('.', ',') + '\u00a0' + GRANDS[i]; };
const fmtD = n => n >= 1e6 ? fmtG(n) : String(Math.round(n));
const fmtN = n => n >= 1e7 ? fmtG(n) : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
