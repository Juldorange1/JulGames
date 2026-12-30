/* Mode Convoi à l'écran : quatre décors peints côte à côte, les rails, le chariot, le trajet en haut de l'écran */
'use strict';
Object.assign(Rendu.prototype, {
  peindreC(M, c, m, W, H, r) {
    const C = M.conv || M.cou, l0 = M.lieu, tor = [], n = C.lieux.length; C.lieux.forEach((k, z) => {
      const a = z ? z * C.lz * PAS + MUR / 2 : 0, b = z === n - 1 ? W : (z + 1) * C.lz * PAS + MUR / 2; M.lieu = k; this.climat(M); const q0 = this.bougies.length; for (const q of [c, m, this.lu]) { q.save(); q.beginPath(); q.rect(a, 0, b - a, H); q.clip(); }
      try { this.couches(M, c, m, W, H, r, [a, b]); } finally { for (const q of [c, m, this.lu]) q.restore(); } const dans = q => q.x >= a && q.x < b; tor.push(...(this.torches || []).filter(dans)); this.bougies = this.bougies.filter((q, i) => i < q0 || dans(q));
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
Object.assign(UI, {
  /* trajet : les quatre lieux à la suite, la part déjà faite est remplie */
  hudC(M) {
    const C = M.conv, k = Math.floor(C.s / C.len * 50) * 2, E = { av: ['En route', '#a6e08a'], seul: ['Rapprochez-vous', '#ffd84f'], mur: ['Route barrée', '#ff9a8a'], as: [`Assaut : ${C.na}`, '#ff9a8a'], boss: ['Bats le maître', '#ff8f9a'], fin: ['Arrivé', '#ffe08a'] }[C.e] || ['', '#fff'];
    return `<span class="trajet">${C.lieux.map(l => `<i style="background:${LIEUX[l].c}"></i>`).join('')}<u style="left:${k}%"></u></span><b style="color:${E[1]}">${E[0]}</b>`;
  },
  /* le chariot entre dans un nouveau lieu */
  lieuC(M) { $('#msgs').innerHTML = ''; const F = LIEUX[M.lieu], t = $('#titre'); $('#hlieu').innerHTML = `${ic(F.ico, F.c, 24)}<span>${MODES.convoi.nom}</span>`; t.innerHTML = `<b style="color:${F.c}">${F.nom}</b>`; t.classList.remove('va'); void t.offsetWidth; t.classList.add('va'); Son.jouer('balise'); },
});
