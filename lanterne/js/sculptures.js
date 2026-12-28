/* Version 18 : les maîtres sont de vraies sculptures éclairées (voir outils/maitres), une planche de 12 poses chacun :
   8 pas de marche, 3 temps de préparation, 1 coup donné. Tant que l'image n'est pas arrivée, l'ancien dessin sert de secours. */
'use strict';
const Sculptures = {
  p: {}, att: {}, dem: {},
  /* demande une planche, puis prévient quand elle est prête */
  demande(k, f) { if (this.p[k]) { if (f) f(); return; } if (f) (this.att[k] = this.att[k] || []).push(f); if (this.dem[k]) return; this.dem[k] = 1; const s = document.createElement('script'); s.src = 'img/' + k + '.js?v=19'; s.onerror = () => { s.remove(); /* pas de réseau : on réessaiera plus tard */ setTimeout(() => { this.dem[k] = 0; }, 8000); }; document.head.append(s); },
  recu(k, B, w, h, uri) { const i = new Image(); i.onload = () => { this.p[k] = { i, B, w, h, t: {}, o: {} }; for (const f of this.att[k] || []) f(); delete this.att[k]; }; i.src = uri; },
  /* toutes les planches, une par une, pendant qu'il ne se passe rien */
  toutes() { const l = [...BOSS, 'anneau']; const suite = () => { const k = l.shift(); if (!k) return; this.demande(k, () => setTimeout(suite, 250)); if (this.dem[k] && !this.p[k]) setTimeout(() => { if (!this.p[k]) suite(); }, 9000); }; suite(); },
  teinte(P, col) { let c = P.t[col]; if (c) return c; c = P.t[col] = toileVide(P.i.width, P.i.height); const x = c.getContext('2d'); x.drawImage(P.i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; },
  /* liseré qui suit la vraie silhouette, pour bien voir le maître dans la pénombre et quand il va frapper */
  bord(P, n, col, e) { const id = n + col; let c = P.o[id]; if (c) return c; const g = 8; c = P.o[id] = toileVide(P.w + g * 2, P.h + g * 2); const x = c.getContext('2d'), T = this.teinte(P, col), u = n % 4 * P.w, v = (n >> 2) * P.h; for (let i = 0; i < 16; i++) x.drawImage(T, u, v, P.w, P.h, g + Math.cos(i * TAU / 16) * e, g + Math.sin(i * TAU / 16) * e, P.w, P.h); x.globalCompositeOperation = 'destination-out'; x.drawImage(P.i, u, v, P.w, P.h, g, g, P.w, P.h); return c; },
  /* pose du moment : [image, image suivante, part de la suivante] */
  pose(m, ph, t, pr, fr) {
    if (pr > 0) { const u = pr * 3; return u < 1 ? [0, 8, u] : u < 2 ? [8, 9, u - 1] : [9, 10, Math.min(1, u - 2)]; } if (fr) return [11, 11, 0];
    const v = VIF[m.k] || 0, u = (((m.s === 'saut' ? t * 15 : ph + t * v) / TAU * 8) % 8 + 8) % 8, i = Math.floor(u); return [i, (i + 1) % 8, u - i];
  },
  dessine(c, P, r, q, al, blanc) { const [i, j, f] = q, B = P.B, x = B[0] * r, y = B[2] * r, W = (B[1] - B[0]) * r, H = (B[3] - B[2]) * r, img = (I, n) => c.drawImage(I, n % 4 * P.w, (n >> 2) * P.h, P.w, P.h, x, y, W, H); c.globalAlpha = al; img(P.i, i); if (f > .04) { c.globalAlpha = al * f; img(P.i, j); } if (blanc) { c.globalAlpha = al * .7; img(this.teinte(P, '#ffffff'), i); } c.globalAlpha = al; },
};
/* ceux qui bougent même à l'arrêt (flammes, tentacules, ailes…) */
const VIF = { soleil: 2.2, neant: 1.8, kraken: 1.7, dragon: 1.5, hydre: 1.7, horloger: .8, cavalier: 3, serpent: 2, scorpion: .8, eteigneur: .9, roi: .8, minotaure: .7, matriarche: .5, broyeur: .5 };
for (const k of BOSS) {
  const vieux = BETES[k]; delete AJUSTE[k]; YEUX[k] = false;
  BETES[k] = function (o) {
    const { c, r, m, t, ph, pr, fr, al, blanc } = o, P = Sculptures.p[k]; if (!P || m.nt) { if (!P) Sculptures.demande(k); return vieux.call(this, o); }
    const q = m.qp = Sculptures.pose(m, ph, t, pr, fr);
    if (k === 'serpent') {
      const A = Sculptures.p.anneau; if (!A) { Sculptures.demande('anneau'); return vieux.call(this, o); }
      let T = m.tr; c.save(); if (T) { c.rotate(-m.a); c.translate(-m.x, -m.y); } else { const Q = TRAINS.serpent; T = [{ x: 0, y: 0, r }]; for (let i = 0; i < Q.n; i++) { const a = T[i], u = r * Q.r(i / (Q.n - 1)), l = (a.r + u) * Q.e, g = Math.PI + Math.sin(i * .55) * 1.25; T.push({ x: a.x + Math.cos(g) * l, y: a.y + Math.sin(g) * l, r: u }); } }
      for (let i = T.length - 1; i > 0; i--) { const u = T[i], a = Math.atan2(T[i - 1].y - u.y, T[i - 1].x - u.x); c.save(); c.translate(u.x, u.y); c.rotate(a); Sculptures.dessine(c, A, u.r, [0, 0, 0], al, blanc); c.restore(); } c.restore();
    }
    Sculptures.dessine(c, P, r, q, al, blanc);
  };
}
{ const contour = Rendu.prototype.contour; Rendu.prototype.contour = function (c, m, M) { const P = Sculptures.p[m.k]; if (!P || !m.qp || m.k === 'serpent') return contour.call(this, c, m, M); if (m.dort || m.nt) return; const f = m.s === 'prep' || m.fr > 0, B = P.B, r = m.r, W = (B[1] - B[0]) * r, H = (B[3] - B[2]) * r, g = 8 * W / P.w, n = m.qp[2] > .5 ? m.qp[1] : m.qp[0]; c.save(); c.translate(m.x, m.y); c.rotate(m.a); c.globalAlpha = f ? .95 : .5; c.drawImage(Sculptures.bord(P, n, f ? '#ff3b30' : '#ffd0b0', f ? 3 : 1.6), B[0] * r - g, B[2] * r - g, W + g * 2, H + g * 2); c.restore(); }; }
{ const portrait = UI.portrait; UI.portrait = function (cv, k) { portrait.call(this, cv, k); if (BOSS.includes(k) && !Sculptures.p[k]) { const f = () => { if (!cv.isConnected) return; const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); portrait.call(this, cv, k); }; if (k === 'serpent') Sculptures.demande('anneau', () => Sculptures.demande(k, f)); else Sculptures.demande(k, f); } }; }
addEventListener('load', () => setTimeout(() => Sculptures.toutes(), 2500));
