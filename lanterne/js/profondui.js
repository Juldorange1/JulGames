/* Dessins et pages du carnet pour ce qui n'existe qu'en mode Infini */
'use strict';
{
  const barre9 = (c, f, k) => { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.strokeStyle = k; c.lineWidth = 2.5; c.strokeRect(1, -f.w / 2 + 1, f.l - 2, f.w - 2); c.restore(); };
  Object.assign(SOL9, {
    /* cadran de laiton incrusté dans le sol, deux aiguilles d'acier */
    pendule(c, q, f) {
      if (!q.a0) { c.save(); c.translate(q.x, q.y); c.fillStyle = 'rgba(20,14,8,.35)'; c.beginPath(); c.arc(0, 0, q.l + 6, 0, TAU); c.fill(); for (const [r, w, k] of [[q.l + 4, 6, '#7a5a26'], [q.l + 4, 2, '#e8c878'], [q.l * .62, 2, 'rgba(232,200,120,.45)']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * TAU / 12); c.fillStyle = i % 3 ? 'rgba(232,200,120,.55)' : '#f0d48a'; c.fillRect(q.l - (i % 3 ? 14 : 24), i % 3 ? -2 : -4, i % 3 ? 12 : 22, i % 3 ? 4 : 8); c.restore(); } c.restore(); }
      c.translate(f.x, f.y); c.rotate(f.a); const h = f.w / 2, l = f.l; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(6, -h + 8, l - 4, f.w); const g = c.createLinearGradient(0, -h, 0, h); if (q.a0) { g.addColorStop(0, '#fff0c0'); g.addColorStop(.5, '#d8a848'); g.addColorStop(1, '#6a4814'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#a8b2c4'); g.addColorStop(1, '#4a5264'); }
      poly(c, [[0, -h], [l - h * 1.6, -h], [l, 0], [l - h * 1.6, h], [0, h]], g, '#16120e', 2); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(20, 0); c.lineTo(l - 8, 0); c.stroke(); metal(c, 0, 0, q.a0 ? 17 : 22, '#ffe6a0', '#7a5418'); metal(c, 0, 0, 7, '#fff2c8', '#a87828');
    },
    /* deux murs de pierre à pointes, poussés par des vérins */
    etau(c, q, f) {
      c.translate(f.x, f.y); c.rotate(f.a); const h = f.w / 2, l = f.l; if (f.pre) c.translate(Math.sin(this.t * 60) * 1.6 * f.pre, 0); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, -h, l + 9, f.w); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, '#5a4c46'); g.addColorStop(1, '#a08a7c'); const m = Math.max(4, l - 12); c.fillStyle = g; c.fillRect(0, -h, m, f.w); c.strokeStyle = 'rgba(20,14,12,.6)'; c.lineWidth = 2; const n = Math.round(f.w / 46); for (let i = 1; i < n; i++) { c.beginPath(); c.moveTo(0, -h + i * f.w / n); c.lineTo(m, -h + i * f.w / n); c.stroke(); } for (let x = m - 40, i = 0; x > 0; x -= 40, i++) { c.beginPath(); c.moveTo(x, -h); c.lineTo(x, h); c.stroke(); }
      c.fillStyle = '#3a3438'; c.fillRect(m - 7, -h, 7, f.w); for (let i = 0; i < n * 2; i++) { const y = -h + (i + .5) * f.w / n / 2; poly(c, [[m, y - 9], [l, y], [m, y + 9]], '#e4e8f0', '#1c1a22', 1.5); }
    },
    /* roche en feu */
    comete(c, q, f) {
      c.save(); c.translate(q.x, q.y); c.rotate(f.a); c.strokeStyle = 'rgba(30,12,6,.35)'; c.lineWidth = q.r * 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-f.d, f.e); c.lineTo(-f.d + 2 * f.d * borne(f.u, 0, 1), f.e); if (f.u > 0) c.stroke(); c.restore(); if (!f.on) return;
      c.translate(f.x, f.y); c.rotate(f.a); const R = q.r, t = this.t; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(5, 11, R, 0, TAU); c.fill(); for (const [k, L, w] of [['rgba(255,90,20,.75)', 3.2, .96], ['rgba(255,170,50,.85)', 2.3, .7], ['rgba(255,240,170,.9)', 1.5, .4]]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, -R * w); c.quadraticCurveTo(-R * L * .6, -R * w * (.8 + .2 * Math.sin(t * 30)), -R * L * (1 + .12 * Math.sin(t * 23)), 0); c.quadraticCurveTo(-R * L * .6, R * w * (.8 + .2 * Math.cos(t * 27)), 0, R * w); c.fill(); }
      c.rotate(t * 7); this.rocher(c, 0, 0, R, 5); c.strokeStyle = 'rgba(255,150,50,.95)'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const a = i * TAU / 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R * .45, Math.sin(a) * R * .45); c.lineTo(Math.cos(a + .35) * R * .85, Math.sin(a + .35) * R * .85); c.stroke(); }
    },
    /* deux bobines de cuivre contre les murs */
    arc(c, q, f) { c.translate(f.x, f.y); c.rotate(f.a); for (const [x, s] of [[13, 1], [f.l - 13, -1]]) { c.save(); c.translate(x, 0); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(4, 7, 20, 0, TAU); c.fill(); metal(c, 0, 0, 20, '#8a92a4', '#2a2e3a'); for (const r of [15, 11]) { c.strokeStyle = '#d88a4a'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } const k = f.on ? 1 : f.pre; metal(c, 0, 0, 7, k > .3 ? '#ffffff' : '#c8dcf0', k > .3 ? '#58b8ff' : '#4a5a74'); c.restore(); } },
  });
  Object.assign(HAUT9, {
    pendule(c, q, f) { barre9(c, f, DANGER9); },
    etau(c, q, f) { if (f.on) { barre9(c, f, DANGER9); return; } if (!f.pre) return; c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = `rgba(255,60,30,${.06 + f.pre * .16})`; c.fillRect(0, -f.w / 2, f.H, f.w); c.strokeStyle = `rgba(255,120,80,${.35 + f.pre * .6})`; c.lineWidth = 3; c.setLineDash([14, 9]); c.beginPath(); c.moveTo(f.H, -f.w / 2); c.lineTo(f.H, f.w / 2); c.stroke(); c.setLineDash([]); },
    comete(c, q, f) { if (f.on) { c.save(); c.globalCompositeOperation = 'lighter'; this.tampon(c, 'lueur', '#ff7a2a', f.x, f.y, 150, 0, .5); c.restore(); bord9(c, f, DANGER9); } if (f.pre) { c.translate(q.x, q.y); c.rotate(f.a); c.fillStyle = `rgba(255,140,60,${.05 + f.pre * .16})`; c.fillRect(-f.d - q.r, f.e - q.r, 2 * f.d + 2 * q.r, q.r * 2); c.strokeStyle = `rgba(255,180,110,${.3 + f.pre * .6})`; c.lineWidth = 2; c.strokeRect(-f.d - q.r, f.e - q.r, 2 * f.d + 2 * q.r, q.r * 2); c.fillStyle = c.strokeStyle; for (let i = 0; i < 4; i++) { const x = -f.d + ((i + this.t * 1.6) % 4) / 4 * 2 * f.d; c.beginPath(); c.moveTo(x - 8, f.e - 10); c.lineTo(x + 8, f.e); c.lineTo(x - 8, f.e + 10); c.fill(); } } },
    arc(c, q, f) {
      if (!f.on && !f.pre) return; c.translate(f.x, f.y); c.rotate(f.a); const h = f.w / 2, t = Math.floor(this.t * 24); if (f.pre) { c.fillStyle = `rgba(120,200,255,${.06 + f.pre * .2})`; c.fillRect(0, -h, f.l, f.w); c.strokeStyle = `rgba(150,215,255,${.3 + f.pre * .6})`; c.lineWidth = 2; c.strokeRect(1, -h, f.l - 2, f.w); return; }
      c.fillStyle = 'rgba(60,150,255,.3)'; c.fillRect(0, -h, f.l, f.w); c.beginPath(); c.rect(0, -h, f.l, f.w); c.save(); c.clip(); for (const [w, k, z] of [[9, 'rgba(90,170,255,.55)', 1], [4, 'rgba(180,225,255,.9)', 1], [2, '#ffffff', 2]]) { c.strokeStyle = k; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(14, 0); for (let i = 1; i < 9; i++) c.lineTo(14 + i / 9 * (f.l - 28), Math.sin(t * 5.3 * z + i * 12.9) * h * .82); c.lineTo(f.l - 14, 0); c.stroke(); } c.restore(); barre9(c, { x: 0, y: 0, a: 0, l: f.l, w: f.w }, 'rgba(170,220,255,.95)');
    },
  });
}

/* ───── carnet : une page à part, avec ses propres onglets ───── */
{
  const RAR0 = 5, SOUS = [['maitres', 'Maîtres'], ['sceaux', 'Sceaux'], ['pieges', 'Pièges'], ['etages', 'Étages'], ['raretes', 'Raretés'], ['reliques', 'Reliques']], q0 = '<button class="tuile inc" data-a="inconnu"><b>?</b></button>';
  const T = (vu, a, i, n, c) => vu ? `<button class="tuile" style="--c:${c}" data-a="${a}">${i}<span>${n}</span></button>` : q0;
  UI.infini9 = function (s) {
    s = this.sousI = SOUS.some(q => q[0] === s) ? s : this.sousI || 'maitres'; const A = ALTER, l = s === 'maitres' ? BOSS_INF.map(k => T(Vus.a('mo', k), 'monstre:' + k, `<canvas width="150" height="150" data-m="${k}"></canvas>`, MONSTRES[k].nom, MONSTRES[k].c))
      : s === 'sceaux' ? SCEAUX.slice(3).map((q, i) => T(Vus.a('sc', i + 3), 'sceauI:' + (i + 3), ic('sceau', q.c, 36), q.nom, q.c)) : s === 'pieges' ? PIEGES_INF.map(k => T(Vus.a('pieges', k), 'piege:' + k, ic(PIEGES[k].ico, PIEGES[k].c, 36), PIEGES[k].nom, PIEGES[k].c))
      : s === 'etages' ? Object.keys(A).filter(k => !A[k].sp).map(k => T(Vus.a('alter', k), 'alter:' + k, ic(A[k].ico, A[k].c, 36), A[k].nom, A[k].c)) : s === 'raretes' ? RARETES.map((q, i) => i).slice(RAR0).map(i => T(Vus.a('rar', i), 'rarete:' + i, ic('succes', RARETES[i].c, 36), nomR(i), RARETES[i].c))
      : Object.keys(RELIQUES).map(k => T(Save.d.inf.rel[k], 'reliqueC:' + k, ic(RELIQUES[k].ico, RELIQUES[k].c, 36), RELIQUES[k].nom, RELIQUES[k].c));
    return `<div class="sousO">${SOUS.map(([k, n]) => `<button class="puce${k === s ? ' on' : ''}" style="--c:#ff9ae0" data-a="carnet:infini:${k}">${n}</button>`).join('')}</div><div class="grille g-${s === 'raretes' ? 'raretes' : s === 'maitres' ? 'maitres' : 'i9'}">${l.join('')}</div>`;
  };
  UI.act.reliqueC = function (k) { const q = RELIQUES[k], v = Save.d.inf.rel[k] || 0; this.fenetre(q.ico, q.c, q.nom, `<p>${q.desc}</p><p>Tu en as ${v} : l’effet s’ajoute à chaque fois.</p>`); };
  UI.act.sceauI = function (i) { const q = SCEAUX[i]; this.sceneF('sceauI:' + i, 'sceau', q.c, q.nom, `<p>${q.desc}</p>${this.astuce('esquive', '#8fe0c0', q.parade)}`); };
}
Object.assign(Scenes, { sceauI(s, i) { i = +i; const M = this.terrain({}, i === 5 || i > 6 && i !== 11 ? 5 : 7, 3), c = this.milieu(M); M.sceaux = 1; M.ajoute({ k: 'sceau', on: 0, ty: i, act: 0, nd: 5, av: 0, x: c.x, y: c.y }); const q = M.objets[M.objets.length - 1], o = {}; this.acteur(s, M, c.x - 150, c.y + 60, Object.assign(o, { armes: ['faux', 'epee'], pos: { x: q.x + 34, y: q.y + 20 }, muet: 1 })); s.fixe = { x: c.x, y: c.y, w: i === 5 || i > 6 && i !== 11 ? 700 : 900 }; s.vie = () => { o.pos = i > 6 && q.act ? placeS(M, q, M.j[0]) : { x: q.x + 34, y: q.y + 20 }; if (i === 3 || i === 4 || i === 11) s.fixe = { x: q.x, y: c.y, w: 760 }; if (q.on && (s.ouv = (s.ouv || 0) + 1 / 60) > 1.6) s.T = 1e9; }; s.fin = 40; return M; } });
