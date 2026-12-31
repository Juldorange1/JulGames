/* Mode Convoi à l'écran : quatre décors peints côte à côte, les rails, le chariot, le trajet en haut de l'écran */
'use strict';
Object.assign(Rendu.prototype, {
  peindreC(M, c, m, W, H, r) {
    /* d'un lieu à l'autre, les deux décors se fondent sur une large bande : murs, sol et lueurs */
    const C = M.conv || M.cou, l0 = M.lieu, tor = [], n = C.lieux.length, F = C.lz * PAS * .3, E = [[c, this.fond, this.ech], [m, this.murs, this.ech], [this.lu, this.lueurs, .2]], fondu = (q, cv, e, x, sens) => { const g = q.createLinearGradient(x - F, 0, x + F, 0); for (let i = 0; i <= 8; i++) { const u = i / 8, s = u * u * (3 - 2 * u); g.addColorStop(u, `rgba(0,0,0,${sens ? s : 1 - s})`); } q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = g; q.fillRect(x - F, 0, 2 * F, H); q.restore(); }; C.lieux.forEach((k, z) => {
      const a = z ? z * C.lz * PAS + MUR / 2 : 0, b = z === n - 1 ? W : (z + 1) * C.lz * PAS + MUR / 2, a1 = z ? a - F : a, b1 = z === n - 1 ? b : b + F; M.lieu = k; this.climat(M); const q0 = this.bougies.length;
      const G = z ? E.map(([q, cv, e]) => { fondu(q, cv, e, a, 1); const x = Math.floor(a1 * e), w = Math.ceil(2 * F * e), s = toileVide(w, cv.height); s.getContext('2d').drawImage(cv, x, 0, w, cv.height, 0, 0, w, cv.height); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(x, 0, w, cv.height); q.restore(); return [s, x]; }) : null;
      for (const [q] of E) { q.save(); q.beginPath(); q.rect(a1, 0, b1 - a1, H); q.clip(); }
      try { this.couches(M, c, m, W, H, r, [a1, b1]); } finally { for (const [q] of E) q.restore(); } if (G) E.forEach(([q, cv, e], i) => { fondu(q, cv, e, a, 0); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'lighter'; q.drawImage(G[i][0], G[i][1], 0); q.restore(); G[i][0].width = 0; }); const dans = q => q.x >= a && q.x < b; tor.push(...(this.torches || []).filter(dans)); this.bougies = this.bougies.filter((q, i) => i < q0 || dans(q));
    });
    M.lieu = l0; this.climat(M); this.torches = tor; if (M.conv) this.voie(c, C);
  },
  /* traverses de bois et deux rails d'acier, exactement sur la route du chariot */
  voie(c, C) {
    c.save(); c.lineCap = 'butt'; for (let s = 0; s < C.len; s += 26) { const p = placeC(C, s), q = placeC(C, s + 4), a = Math.atan2(q.y - p.y, q.x - p.x); c.save(); c.translate(p.x, p.y); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-5, -31, 13, 64); c.fillStyle = '#4a3a2c'; c.fillRect(-6, -32, 12, 64); c.fillStyle = 'rgba(255,230,190,.12)'; c.fillRect(-6, -32, 3, 64); c.restore(); }
    c.lineJoin = 'round'; for (const [w, col, d] of [[8, 'rgba(0,0,0,.5)', 2], [5.5, '#6d6f78', 0], [2, '#b9bcc8', -1]]) for (const e of [-21, 21]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let s = 0; s <= C.len; s += 12) { const p = placeC(C, s), q = placeC(C, s + 4), u = q.x - p.x, v = q.y - p.y, h = Math.hypot(u, v) || 1; c.lineTo(p.x - v / h * e, p.y + u / h * e + d); } c.stroke(); } c.restore();
  },
  /* le chariot tient dans le cercle de la lanterne : c'est ce cercle que les monstres frappent */
  chariot(c, M) {
    const C = M.conv, l = M.lant, q = placeC(C, C.s + 5), a = Math.atan2(q.y - l.y, q.x - l.x) || 0; c.save(); c.translate(l.x, l.y); c.rotate(Math.hypot(q.x - l.x, q.y - l.y) < 40 ? a : 0); const t = C.s / 9;
    for (const [x, y] of [[-24, -29], [24, -29], [-24, 29], [24, 29]]) { c.fillStyle = '#15131c'; c.fillRect(x - 12, y - 6, 24, 12); c.fillStyle = '#8b8d98'; for (let i = 0; i < 3; i++) c.fillRect(x - 12 + ((t * 9 + i * 8) % 24 + 24) % 24, y - 6, 2, 12); }
    c.fillStyle = '#6b4a2e'; c.beginPath(); c.roundRect(-38, -25, 76, 50, 7); c.fill(); c.fillStyle = 'rgba(255,220,170,.13)'; for (let i = -2; i < 3; i++) c.fillRect(-36, i * 10 - 1, 72, 1.6); c.strokeStyle = '#d2a24c'; c.lineWidth = 3; c.beginPath(); c.roundRect(-38, -25, 76, 50, 7); c.stroke(); c.restore();
  },
});
{ const g = Rendu.prototype.grandeLanterne; Rendu.prototype.grandeLanterne = function (c, M) { if (M.conv) { const q = placeC(M.conv, M.conv.s); M.lant.x = q.x; M.lant.y = q.y; this.chariot(c, M); } g.call(this, c, M); }; }
/* la lumière du lieu change aussi en douceur, selon l'endroit regardé */
{ const image = Rendu.prototype.image, mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), K = {}; Rendu.prototype.image = function (M, ...r) {
  const C = M && (M.conv || M.cou); if (!C || !C.lieux || !this.F) return image.call(this, M, ...r); const F0 = this.F, t0 = this.teint, l0 = M.lieu, D = C.lz * PAS * .45, u = this.cam.x / (C.lz * PAS), z = borne(Math.floor(u), 0, C.lieux.length - 1), d = (u - z) * C.lz * PAS, L = C.lz * PAS, v = d < D && z ? z - 1 : L - d < D && z < C.lieux.length - 1 ? z + 1 : z;
  const de = i => { const k = C.lieux[i]; if (!K[k]) { M.lieu = k; this.climat(M); K[k] = [this.F, this.teint]; M.lieu = l0; } return K[k]; }, [A, a] = de(z), [B, b] = de(v), w = v === z ? 0 : .5 * (1 - (v < z ? d : L - d) / D) ** 1.5; if (!w) { this.F = A; this.teint = a; }
  else { this.F = { ...A, amb: mix(A.amb || [9, 10, 13], B.amb || [9, 10, 13], w) }; this.teint = { poli: a.poli + (b.poli - a.poli) * w, froid: mix(a.froid, b.froid, w), chaud: a.chaud }; }
  try { return image.call(this, M, ...r); } finally { this.F = F0; this.teint = t0; }
}; }
Object.assign(UI, {
  /* trajet : les quatre lieux à la suite, la part déjà faite est remplie */
  hudC(M) {
    const C = M.conv, k = Math.floor(C.s / C.len * 50) * 2, E = { av: ['En route', '#a6e08a'], seul: ['Rapprochez-vous', '#ffd84f'], mur: ['Route barrée', '#ff9a8a'], as: [`Assaut : ${C.na}`, '#ff9a8a'], boss: ['Bats le maître', '#ff8f9a'], fin: ['Arrivé', '#ffe08a'] }[C.e] || ['', '#fff'];
    return `<span class="trajet">${C.lieux.map(l => `<i style="background:${LIEUX[l].c}"></i>`).join('')}<u style="left:${k}%"></u></span><b style="color:${E[1]}">${E[0]}</b>`;
  },
  /* le chariot entre dans un nouveau lieu */
  lieuC(M) { const F = LIEUX[M.lieu]; $('#hlieu').innerHTML = `${ic(F.ico, F.c, 24)}<span>${MODES.convoi.nom}</span>`; },
});
