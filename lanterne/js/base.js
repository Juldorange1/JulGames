/* La Lanterne — petits outils communs (utilisables aussi sans navigateur, par outils/robots.js) */
'use strict';
const TAU = Math.PI * 2;
/* tout le jeu va 25 % plus vite que ses secondes internes ; les temps affichés sont de vraies secondes */
const VIT = 1.125;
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
const fmtN = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
