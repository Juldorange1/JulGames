/* Étages spéciaux : des murs qui se déplacent. Leur place ne dépend que du temps de la partie : tout le monde voit la même chose.
   Un mur mobile pousse, il ne blesse jamais et ne peut écraser personne. */
'use strict';
Object.assign(ALTER, {
  glisse: { nom: 'Murs glissants', ico: 'porte', c: '#9fd6ff', sp: 1, desc: 'Des murs glissent d’un passage à l’autre.' },
  portes: { nom: 'Portes coulissantes', ico: 'porte', c: '#ffc46a', sp: 1, desc: 'Des portes s’ouvrent et se referment toutes seules.' },
  alterne: { nom: 'Portes alternées', ico: 'roue', c: '#c8a0ff', sp: 1, desc: 'Quand les portes bleues s’ouvrent, les orange se ferment.' },
  halls: { nom: 'Grands halls', ico: 'carte', c: '#8fe0c0', sp: 1, desc: 'De grandes salles où des murs vont et viennent.' },
});
const SPECIAUX = Object.keys(ALTER).filter(k => ALTER[k].sp), ALTER_H = Object.keys(ALTER).filter(k => !ALTER[k].sp);
/* a : temps au départ, b : temps à l'arrivée, m : durée du trajet, ph : décalage */
const RYTHME = { glisse: [4.2, 4.2, 2.6], portes: [5.5, 2.6, 1.7], alterne: [4.6, 4.6, 1.8], halls: [1, 1, 7] };
const doux = u => u * u * (3 - 2 * u);
/* place d'un mur mobile entre 0 (départ) et 1 (arrivée), et temps avant qu'il ne parte */
function allure(q, T) { const P = q.a + q.b + 2 * q.m, t = ((T + q.ph) % P + P) % P; return t < q.a ? [0, q.a - t] : t < q.a + q.m ? [doux((t - q.a) / q.m), 0] : t < q.a + q.m + q.b ? [1, q.a + q.m + q.b - t] : [1 - doux((t - q.a - q.m - q.b) / q.m), 0]; }
Object.assign(Laby.prototype, {
  bouger(T) { if (!this.mob || this.mT === T) return; this.mT = T; this.mr = this.mob.map(q => { const [u, av] = allure(q, T), x = q.x + q.dx * u, y = q.y + q.dy * u; return { q, u, av, x0: x, y0: y, x1: x + q.w, y1: y + q.h }; }); },
  /* mur mobile à cet endroit ? */
  mobile(x, y) { if (this.mr) for (const m of this.mr) if (x > m.x0 && x < m.x1 && y > m.y0 && y < m.y1) return m; return null; },
  /* mur, fixe ou mobile */
  dur(x, y) { return this.solide(tuile(x), tuile(y)) || !!this.mobile(x, y); },
});
{ const P = Laby.prototype, pousse0 = P.pousse, rayon0 = P.rayon;
  P.pousse = function (e, r) {
    if (!this.mr) return pousse0.call(this, e, r); let t = false;
    for (const m of this.mr) { if (e.x + r <= m.x0 || e.x - r >= m.x1 || e.y + r <= m.y0 || e.y - r >= m.y1) continue; const px = borne(e.x, m.x0, m.x1), py = borne(e.y, m.y0, m.y1), dx = e.x - px, dy = e.y - py, d = Math.hypot(dx, dy); if (d >= r) continue; t = true; const v = m.y1 - m.y0 > m.x1 - m.x0;
      /* au bout d'un mur qui avance dans sa longueur, on est écarté sur le côté, jamais coincé contre l'autre mur */
      const bout = (v ? !dx && dy : !dy && dx) && (v ? m.q.dy : m.q.dx);
      if (d < 1e-6 || bout) { const k = d < 1e-6 ? 9 : 5; if (v) { const s = e.x < (m.x0 + m.x1) / 2 ? m.x0 - r : m.x1 + r; e.x += borne(s - e.x, -k, k); } else { const s = e.y < (m.y0 + m.y1) / 2 ? m.y0 - r : m.y1 + r; e.y += borne(s - e.y, -k, k); } }
      else { e.x += dx / d * (r - d); e.y += dy / d * (r - d); } }
    return pousse0.call(this, e, r) || t;
  };
  P.rayon = function (x, y, dx, dy, max) {
    const R = rayon0.call(this, x, y, dx, dy, max); if (!this.mr) return R;
    for (const m of this.mr) { const ax = (m.x0 - x) / dx, bx = (m.x1 - x) / dx, ay = (m.y0 - y) / dy, by = (m.y1 - y) / dy, X0 = Math.abs(dx) < 1e-9 ? (x > m.x0 && x < m.x1 ? -1e9 : 1e9) : Math.min(ax, bx), X1 = Math.abs(dx) < 1e-9 ? 1e9 : Math.max(ax, bx), Y0 = Math.abs(dy) < 1e-9 ? (y > m.y0 && y < m.y1 ? -1e9 : 1e9) : Math.min(ay, by), Y1 = Math.abs(dy) < 1e-9 ? 1e9 : Math.max(ay, by), a = Math.max(X0, Y0), b = Math.min(X1, Y1); if (a > b || a < 0 || a >= R.d) continue; R.d = a; R.f = X0 > Y0 ? 1 : 2; R.i = tuile(x + dx * a); R.j = tuile(y + dy * a); }
    return R;
  };
}
Object.assign(Monde.prototype, {
  /* un étage sur cinq environ, jamais deux de suite, jamais chez un maître ni dans un lieu qui a déjà ses grilles */
  special(P) {
    if (!['descente', 'infini', 'fuite'].includes(this.mode) || P < 3 || this.demo || this.mode !== 'fuite' && P % 5 === 0 || LIEUX[this.lieu].grilles) return null; const h = q => new Hasard(this.graine + ':sp:' + q), oui = q => q >= 3 && h(q).n() < .27; if (!oui(P) || oui(P - 1)) return null; const r = h(P); r.n(); return r.choix(SPECIAUX);
  },
  /* pose les murs mobiles d'un étage : les passages qu'ils ferment restent des passages, il suffit d'attendre */
  poserMobiles(k, dep) {
    if (!RYTHME[k]) return 1;
    const L = this.L, r = new Hasard(this.graine + ':mob:' + this.prof), [a, b, m] = RYTHME[k], mob = [], pris = new Set(), cle = (i, j) => i + ':' + j;
    if (k === 'halls') for (const s of L.salles) { const x0 = s.c * PAS + MUR, y0 = s.l * PAS + MUR, W = s.w * PAS - MUR, H = s.h * PAS - MUR, larg = W >= H, lo = larg ? H : W, cours = (larg ? W : H) - 2 * 112 - MUR, h = lo * .4; if (cours < 90) continue; const v = Math.max(3.4, cours / 62), ph = r.n() * 9; for (let i = 0; i < 2; i++) { const d = i ? lo - h : 0; mob.push(larg ? { x: x0 + 112, y: y0 + d, w: MUR, h, dx: cours, dy: 0, a, b, m: v, ph: ph + i * (a + v), k: 2 } : { x: x0 + d, y: y0 + 112, w: h, h: MUR, dx: 0, dy: cours, a, b, m: v, ph: ph + i * (a + v), k: 2 }); } }
    else {
      const l = []; for (let j = 1; j < L.H - 1; j++) for (let i = 1; i < L.W - 1; i++) { if (i % 2 === j % 2 || L.get(i, j) !== SOL || L.dansSalle(i, j)) continue; const v = !(i % 2); for (const s of [-1, 1]) { const I = v ? i : i + 2 * s, J = v ? j + 2 * s : j; if (I < 1 || J < 1 || I >= L.W - 1 || J >= L.H - 1 || L.get(v ? i : i + s, v ? j + s : j) !== PLEIN || L.dansSalle(I, J)) continue; const t = L.get(I, J); if (k === 'glisse' ? t === PLEIN || t === SOL : t === PLEIN) l.push([i, j, I, J, v]); } }
      let n = Math.round(L.n * L.m / (k === 'alterne' ? 5.5 : k === 'glisse' ? 7 : 6.5)), g = 0; const pres = (i, j) => caseDe(dep.x) * 2 + 1 - i < 2 && i - caseDe(dep.x) * 2 - 1 < 2 && Math.abs(caseDe(dep.y) * 2 + 1 - j) < 2;
      for (const [i, j, I, J, v] of r.melange(l)) { if (n <= 0) break; if (pris.has(cle(i, j)) || pris.has(cle(I, J)) || pres(i, j)) continue; for (const [u, w] of [[i, j], [I, J]]) for (let q = -2; q < 3; q++) pris.add(v ? cle(u, w + q) : cle(u + q, w)); if (k === 'glisse') L.set(I, J, SOL); n--; mob.push({ x: posT(i), y: posT(j), w: v ? MUR : CEL, h: v ? CEL : MUR, dx: posT(I) - posT(i), dy: posT(J) - posT(j), a: k === 'portes' ? b : a, b: k === 'portes' ? a : b, m, ph: k === 'alterne' ? (g % 2) * (a + m) : r.n() * 20, k: k === 'alterne' ? g % 2 : k === 'portes' ? 3 : 2 }); g++; }
    }
    if (mob.length) { L.mob = mob; L.bouger(this.T); } return mob.length;
  },
});
