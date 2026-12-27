/* Ce qu'on voit et entend des classes : zones posées au sol, éclat des pouvoirs, auras des joueurs, arme qui sera remplacée */
'use strict';
Object.assign(VOIX, {
  tic({ N, B }) { B(.03, .16, 2400, { q: 3 }); N(880, .07, .06, 'triangle'); },
  pou_rempart({ N, B, E, h }) { E('parade', .3, .7, { d: .8 }); N(196 * h, .7, .2, 'triangle', { f2: 262 * h }); B(.4, .14, 500, { f2: 1600, q: 1 }); },
  pou_furie({ N, B, E, h }) { E('cri2', .22, .8, { d: .8 }) || B(.4, .2, 400); E('explo_petite', .3, .85, { d: .6 }); N(98 * h, .5, .3, 'sawtooth', { f2: 55 }); },
  pou_eclair({ N, B, h }) { B(.22, .28, 5200, { f2: 900, q: 1.2 }); N(740 * h, .3, .08, 'sawtooth', { f2: 1480 * h }); N(110, .3, .2, 'sine', { f2: 60 }); },
  pou_soigneur({ N, h, t }) { [523, 659, 784, 1047].forEach((f, i) => N(f * h, .5, .08, 'sine', { t: t + i * .07 })); },
  pou_sapeur({ N, B, E, h }) { E('choc3', .3, .8, { d: .5 }); B(.12, .3, 700, { f2: 200 }); N(150 * h, .2, .2, 'square', { f2: 70 }); },
  pou_temps({ N, B, h, t }) { for (let i = 0; i < 4; i++) B(.03, .2, 2600 - i * 420, { q: 5, t: t + i * .11 }); N(660 * h, .9, .1, 'sine', { f2: 165 * h }); },
  pou_passeur({ N, B, h }) { N(330 * h, .4, .12, 'sine', { f2: 1320 * h }); B(.35, .12, 900, { f2: 4200, q: 1.5 }); },
  pou_illusion({ N, B, h, t }) { [880, 740, 988].forEach((f, i) => N(f * h, .35, .06, 'triangle', { t: t + i * .08, f2: f * h * 1.03 })); B(.5, .08, 3600, { f2: 1200, q: 1 }); },
});

Object.assign(Rendu.prototype, {
  zonesSol(c, M, vis) {
    const t = this.t; for (const z of M.zones || []) {
      if (!vis(z.x, z.y, Math.min(900, z.r + 60))) continue; const f = Math.min(1, z.t * 2, (z.t0 - z.t) * 5 + .15), C = CLASSES[{ dome: 'rempart', lent: 'temps', arret: 'temps', sanctuaire: 'soigneur', tourelle: 'sapeur', leurre: 'illusion' }[z.k]].c; c.save(); c.translate(z.x, z.y);
      if (z.k === 'dome') { const g = c.createRadialGradient(0, 0, z.r * .3, 0, 0, z.r); g.addColorStop(0, hexA(C, .05 * f)); g.addColorStop(1, hexA(C, .3 * f)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, z.r, 0, TAU); c.fill(); }
      else if (z.k === 'sanctuaire') { c.save(); c.globalCompositeOperation = 'lighter'; this.tampon(c, 'cercle4', C, 0, 0, z.r * 1.02, t * .25, .55 * f); this.tampon(c, 'lueur', C, 0, 0, z.r, 0, .3 * f); c.restore(); c.strokeStyle = hexA(C, .8 * f); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, z.r, 0, TAU); c.stroke(); if (Math.random() < .5) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * z.r; this.part.push({ x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, vx: 0, vy: -46, t: 0, d: 1, r: 2.6, col: C }); } }
      else if (z.k === 'lent' || z.k === 'arret') { const R = z.k === 'lent' ? z.r : Math.min(z.r, 480), n = 12; c.fillStyle = hexA(C, .1 * f); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.strokeStyle = hexA(C, .75 * f); c.lineWidth = 3; c.stroke(); for (let i = 0; i < n; i++) { const a = i * TAU / n; c.lineWidth = i % 3 ? 2 : 5; c.beginPath(); c.moveTo(Math.cos(a) * R * .9, Math.sin(a) * R * .9); c.lineTo(Math.cos(a) * R * .98, Math.sin(a) * R * .98); c.stroke(); } const an = z.k === 'arret' ? -Math.PI / 2 : t * .5; c.lineCap = 'round'; for (const [a, l, w] of [[an, .72, 4], [an * .2 - 1, .46, 7]]) { c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * l, Math.sin(a) * R * l); c.stroke(); } }
      else if (z.k === 'tourelle') { /* trépied de bois et de fer, canon à lanterne : tout tient dans son cercle */
        c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(3, 5, 17, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; for (const [w, k] of [[7, '#1a100a'], [4, '#a87038']]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); c.stroke(); } c.fillStyle = '#c8ccd8'; c.beginPath(); c.arc(Math.cos(a) * 14, Math.sin(a) * 14, 3, 0, TAU); c.fill(); }
        c.rotate(z.a || 0); const g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#fff2c8'); g.addColorStop(.4, '#c08a3a'); g.addColorStop(1, '#4a2c0c'); c.fillStyle = g; c.strokeStyle = '#1a100a'; c.lineWidth = 1.8; c.beginPath(); c.roundRect(-9, -8, 17, 16, 5); c.fill(); c.stroke(); for (const y of [-4.5, 4.5]) { c.beginPath(); c.roundRect(5, y - 2.6, 12.5, 5.2, 2); c.fill(); c.stroke(); } c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(-1, 0, 4.4, 0, TAU); c.fill(); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(-1, 0, 2.2, 0, TAU); c.fill(); }
      else if (z.k === 'leurre') { const p = M.j.find(q => q.id === z.p) || M.j[0]; if (p) { c.translate(-z.x, -z.y); c.globalAlpha = 1; const q = Object.assign(Object.create(p), { id: 'z' + z.id, x: z.x, y: z.y, ax: z.x, ay: z.y, a: z.a + Math.sin(t * 2 + z.id) * .5, tombe: false, dashT: 0, inv: 0, sang: 0, boost: 0, vx: 0, vy: 0, serie: 0, degT: undefined }); this.joueur(c, q, M, null, .016); c.strokeStyle = hexA(C, .6 + Math.sin(t * 8) * .3); c.setLineDash([6, 5]); c.lineWidth = 2.5; c.beginPath(); c.arc(z.x, z.y, 20, t, t + TAU); c.stroke(); c.setLineDash([]); } }
      c.restore();
    }
  },
  zonesHaut(c, M, vis) {
    const t = this.t; for (const z of M.zones || []) if (vis(z.x, z.y, 200)) { c.save(); c.translate(z.x, z.y);
      if (z.k === 'dome') { const f = Math.min(1, z.t * 2), C = '#7fb0ff'; c.strokeStyle = hexA('#dbe9ff', .85 * f); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, z.r, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, z.r - 2, 0, TAU); c.clip(); c.strokeStyle = hexA(C, .3 * f); c.lineWidth = 1.6; const h = 27; for (let j = -6; j < 7; j++) for (let i = -5; i < 6; i++) { const x = (i + (j % 2 ? .5 : 0)) * h * 1.732, y = j * h * 1.5, d = Math.hypot(x, y) / z.r; if (d > 1.1) continue; c.globalAlpha = borne(d * 1.1 + .25 * Math.sin(t * 3 - d * 6), 0, 1); c.beginPath(); for (let q = 0; q < 6; q++) { const a = q * TAU / 6 + Math.PI / 6; c.lineTo(x + Math.cos(a) * h, y + Math.sin(a) * h); } c.closePath(); c.stroke(); } c.globalAlpha = 1; const g = c.createRadialGradient(-z.r * .4, -z.r * .5, 0, -z.r * .4, -z.r * .5, z.r * .6); g.addColorStop(0, `rgba(255,255,255,${.22 * f})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-z.r, -z.r, z.r * 2, z.r * 2); }
      if (['dome', 'sanctuaire', 'tourelle', 'leurre'].includes(z.k)) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; const R = z.r > 40 ? 13 : 25; c.beginPath(); c.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * borne(z.t / z.t0, 0, 1)); c.stroke(); }
      c.restore(); }
  },
  /* auras : on voit d'un coup d'œil qui a reçu quoi */
  auras(c, p, M) {
    const x = p.ax, y = p.ay, t = this.t; c.save(); c.lineCap = 'round';
    if (actif(M, p, 'garde')) { c.strokeStyle = 'rgba(150,190,255,.9)'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { const a = t * 2 + i * TAU / 3; c.beginPath(); c.arc(x, y, 24, a, a + 1.4); c.stroke(); } }
    if (actif(M, p, 'chant')) { c.globalCompositeOperation = 'lighter'; this.tampon(c, 'lueur', '#ffb03a', x, y, 46 + Math.sin(t * 9) * 5, 0, .5); if (Math.random() < .4) this.part.push({ x: x + (Math.random() - .5) * 26, y: y + 6, vx: 0, vy: -80, t: 0, d: .5, r: 3, col: '#ffc04a' }); }
    if (actif(M, p, 'elan')) { c.strokeStyle = 'rgba(255,232,110,.9)'; c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { let a = t * 7 + i * 2.1, d = 19; c.beginPath(); c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); for (let k = 1; k < 4; k++) { a += .22; d = 19 + (k % 2 ? 6 : 0); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.stroke(); } }
    if (actif(M, p, 'voile')) { c.setLineDash([3, 6]); c.strokeStyle = 'rgba(255,180,235,.95)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 22 + Math.sin(t * 5) * 2, t, t + TAU); c.stroke(); this.tampon(c, 'lueur', '#c060b0', x, y, 50, 0, .35); }
    c.restore();
  },
  /* près d'une arme : l'ancienne, barrée, est montrée juste au-dessus de la nouvelle */
  remplace(c, M, p) {
    const o = armeSol(M, p); if (!o || M.demo) return; const a = p.armes[mainRemplacee(p)], x = o.x, y = o.y - 66; c.save(); c.fillStyle = 'rgba(10,8,18,.9)'; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - 69, y - 19, 138, 38, 11); c.fill(); c.stroke(); this.icone(c, a.k, x + 48, y, 28, ARMES[a.k].c, 2.2); c.strokeStyle = '#ff6a5a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 35, y + 12); c.lineTo(x + 61, y - 12); c.stroke(); c.textAlign = 'center'; this.texte(c, 'Remplace', x - 18, y + 6, '#ffd8c8', 18); c.restore();
  },
  effetPouvoir(e, moi, M) {
    const C = CLASSES[e.k], col = C.c, x = e.x, y = e.y, k = e.k + e.n; if (dist(x, y, this.cam.x, this.cam.y) > 1600) return; this.txt.push({ x, y: y - 46, dx: 0, v: C.p[e.n - 1].nom, c: col, s: 22 + e.n * 3, t: 0, d: 1.5 }); if (e.p === moi.id) this.sec = Math.max(this.sec, 3 + e.n * 3);
    this.runes(x, y, 90 + e.n * 60, 'cercle' + (e.n > 2 ? 4 : e.n > 1 ? 3 : 1), col, .7 + e.n * .15); this.cercle(x, y, 60 + e.n * 70, col, .5, 200 + e.n * 90, 5 + e.n * 2); this.eclats(x, y, 8 + e.n * 8, col, 300, .6);
    const trait = (l, w) => this.ajout({ x, y, d: .4, lum: 260, col, des: (c, q) => { c.translate(x, y); c.rotate(e.a); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(1, hexA(col, .9 * (1 - q))); c.fillStyle = g; c.beginPath(); c.moveTo(0, -w * .3 * (1 - q)); c.lineTo(l, -w * (1 - q)); c.lineTo(l + w, 0); c.lineTo(l, w * (1 - q)); c.lineTo(0, w * .3 * (1 - q)); c.fill(); } });
    if (k === 'rempart1') this.ajout({ x, y, d: .4, lum: 200, col, des: (c, q) => { c.translate(x, y); c.rotate(e.a); c.strokeStyle = hexA('#dbe9ff', 1 - q); c.lineWidth = 16 * (1 - q) + 2; c.beginPath(); c.arc(0, 0, 40 + 110 * (1 - (1 - q) ** 3), -1, 1); c.stroke(); } });
    if (k === 'furie1') this.ajout({ x, y, d: .34, lum: 220, col, des: (c, q) => { c.translate(x, y); c.rotate(q * 9); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.strokeStyle = hexA(i ? col : '#ffffff', 1 - q); c.lineWidth = 12 * (1 - q) + 1; c.beginPath(); c.arc(0, 0, 118, 0, 1.6); c.stroke(); } } });
    if (k === 'furie2') { trait(M.L.rayon(x, y, Math.cos(e.a), Math.sin(e.a), 360).d, 40); this.brasier(x, y, 8, 60); } if (k === 'eclair1') trait(M.L.rayon(x, y, Math.cos(e.a), Math.sin(e.a), 300).d, 22);
    if (k === 'furie3') { this.brasier(x, y, 14, 200); for (let i = 1; i < 4; i++) this.cercle(x, y, 120 * i, '#ffd84f', .4 + i * .18, 0, 9); }
    if (e.k === 'soigneur') for (const p of M.j) if (dist(p.x, p.y, x, y) < 420) this.eclats(p.x, p.y, 10, '#a8ffc8', 120, .9);
    if (e.k === 'illusion' || e.k === 'passeur') this.fumee(x, y, 8, e.k === 'illusion' ? '#8a3a78' : '#2a6a8a', 46, 60, .9, .6);
    if (k === 'temps3') this.ajout({ x, y, d: .9, lum: 0, col, des: (c, q) => { c.strokeStyle = hexA(col, .7 * (1 - q)); c.lineWidth = 26 * (1 - q); c.beginPath(); c.arc(x, y, 1100 * q, 0, TAU); c.stroke(); } });
  },
  /* petits effets nouveaux ; vrai = c'est fait */
  effet9(e, moi) {
    const x = e.x, y = e.y; switch (e.k) {
      case 'pret': if (e.de === moi.id) { const C = CLASSES[moi.cl]; this.cercle(x, y, 44, C.c, .5, 160, 5); } return true;
      case 'tandem': this.impact(x, y, (e.r || 18) + 16, '#ffe07a'); this.cercle(x, y, (e.r || 18) + 20, '#ffffff', .25, 120, 4); return true;
      case 'esquiveM': this.fumee(x, y, 4, '#8a8078', 24, 60, .5, .5); this.cercle(x, y, (e.r || 18) + 10, '#ffffff', .22, 0, 3); return true;
      case 'tourelle': this.ajout({ x, y, d: .1, lum: 150, col: '#ffd98a', des: (c, k) => { c.globalCompositeOperation = 'lighter'; this.tampon(c, 'lueur', '#ffd98a', x + Math.cos(e.a) * 20, y + Math.sin(e.a) * 20, 26, 0, 1 - k); } }); return true;
    } return false;
  },
});
