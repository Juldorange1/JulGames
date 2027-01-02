/* Classes : cinq, de même force. Chacune a un petit talent et vingt sorts (voir sorts.js), dont on n'emporte qu'un.
   Plus un sort est long à ouvrir, plus sa jauge est courte et son effet fort, mais plus il est dur à réussir. */
'use strict';
const CLASSES = {
  rempart: { nom: 'Rempart', ico: 'c_rempart', c: '#7fb0ff', k: { ar: .92 }, arm: ['boomerang', 'tromblon'], but: 'Protéger, bloquer, étourdir', tal: 'Tu encaisses 8 % de dégâts en moins.' },
  furie: { nom: 'Furie', ico: 'c_furie', c: '#ff7a5a', k: { fo: 1.06 }, arm: ['flammes', 'bombes'], but: 'Faire très mal, tout casser', tal: 'Tes armes font 6 % de dégâts en plus.' },
  eclair: { nom: 'Éclair', ico: 'c_eclair', c: '#ffe45c', k: { vit: 1.05 }, arm: ['foudre', 'ricochet'], but: 'Aller vite, foudroyer, se téléporter', tal: 'Tu cours 5 % plus vite.' },
  heraut: { nom: 'Héraut', ico: 'c_heraut', c: '#7dffa8', k: { rel: 1.5 }, arm: ['lucioles', 'givre'], but: 'Rendre toute l’équipe plus forte, toi compris', tal: 'Toi et tes amis proches faites 5 % de dégâts en plus. Seul, tes chants durent un tiers de temps en plus.' },
  temps: { nom: 'Mystique', ico: 'c_temps', c: '#c0a0ff', k: { cad: .95 }, arm: ['arc', 'fronde'], but: 'Le temps, les illusions, les malédictions', tal: 'Tes armes frappent 5 % plus souvent.' },
};
Object.assign(ICO, {
  c_rempart: 'M3 19a9 9 0 0 1 18 0zM12 10v9M7.500 11.800L9 19M16.500 11.800L15 19M2 21.500h20', c_furie: 'M3 12h12M10 6l7 6-7 6M20 3v5M20 16v5M22 9l-3 3 3 3', c_eclair: 'M14 2L7 13h5l-2 9 8-12h-5zM2 7h4M1 12h4M2 17h4',
  c_heraut: 'M5 22V2M5 3h14l-4 4.500 4 4.500H5M9 7.500h4M2 22h6', s_hymne: 'M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM9 18V5l12-2v12M9 9l12-2', s_cor: 'M3 9v6h4l9 5V4L7 9zM19 9a4 4 0 0 1 0 6M8 15l1 6h3l-1-4', s_marche: 'M4 20l5-8-5-8M11 20l5-8-5-8M18 20l3-8-3-8', s_echos: 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', s_etendard: 'M12 22V2M12 3h9l-3 3.500L21 10h-9M12 3H7M4 22a8.500 3 0 0 1 16 0', s_vis: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 1v6M12 17v6M1 12h6M17 12h6', c_sapeur: 'M2 5h8v5H2zM2 10h5v5H2zM2 15h8v5H2zM15 9l1-4M17 12l5-2M15 15l5 4M13 12h1',
  c_temps: 'M6 2h12M6 22h12M7 2c0 6 5 7 5 10S7 16 7 22M17 2c0 6-5 7-5 10s5 4 5 10M9.500 19h5', c_passeur: 'M12 3c4 0 6 4 6 9s-2 9-6 9-6-4-6-9 2-9 6-9zM12 8v8M9 13l3 3 3-3M2 12h2M20 12h2', c_illusion: 'M9 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20c0-5 2-8 6-8s6 3 6 8M16 4a3 3 0 0 1 0 6M17 12c3 1 4 4 4 8',
  c_artificier: 'M5 21l4-8h6l4 8zM8 13V9h8v4M12 9V6M12 6l8-3M10 4a2 2 0 1 0 4 0', c_meneur: 'M4 10v4h3l7 5V5l-7 5zM17 9c2 2 2 4 0 6M19.500 6.500c4 3.500 4 7.500 0 11M7 14v5h3',
  sablier: 'M6 2h12M6 22h12M7 2c0 6 5 7 5 10S7 16 7 22M17 2c0 6-5 7-5 10s5 4 5 10M9.500 19h5', tresor: 'M3 11c0-4 3-6 5-6h8c2 0 5 2 5 6zM3 11v8h18v-8M10 11v4h4v-4M12 1v2M5 2l1 1.500M19 2l-1 1.500',
});
const LISTE_CLASSES = Object.keys(CLASSES);
/* talent d'une classe : 1 partout sauf ce qu'elle change */
const K0 = { fo: 1, ar: 1, vit: 1, das: 1, cad: 1, rel: 1, soi: 1, crit: 0 };
const classer = (p, k, so) => { p.cl = CLASSES[k] ? k : 'furie'; p.k = { ...K0, ...CLASSES[p.cl].k }; p.so = so >= 0 && so < SORTS[p.cl].length ? Math.floor(so) : 0; return p; };
/* expérience à gagner avec une classe pour ouvrir un sort : de plus en plus long (i = place du sort) */
const coutSort = (i, k) => CLASSES[k] && CLASSES[k].long ? 3000 + 1000 * i : /* dès le deuxième sort expert, le prix ne monte presque plus */ i > 14 ? 1800 + 80 * (i - 15) : 480 + 170 * i;
/* trois rangs : jauge (plus courte), force d'un sort réussi ou raté, durée du cercle qui se referme, marge pour appuyer */
const RANGS = [{ nom: 'Simple', c: '#cfc8e0', jau: 1, ok: 1, rate: 1, marge: 0 }, { nom: 'Exigeant', c: '#8fd0ff', jau: 1, ok: 1.08, rate: .85, d: [.8, .8], marge: .1 }, { nom: 'Expert', c: '#ffd84f', jau: 1, ok: 1.15, rate: .8, d: [.5, .95], marge: .07 }];
const rangSort = (i, k) => { const n = k && SORTS[k].length < 20 ? i * 2 : i; return n < 7 ? 0 : n < 14 ? 1 : 2; };
/* nombre d'armes qu'on peut porter */
const nbMains = p => (CLASSES[p.cl] || {}).mains || 2;
const actif = (M, p, b) => !!(p.buf && p.buf[b] > M.T);
const dansDome = (M, x, y) => (M.zones || []).some(z => z.k === 'dome' && dist(z.x, z.y, x, y) < z.r);
const forceEq = (M, p) => p.k.fo * (actif(M, p, 'chant') ? 1.35 : 1) * (actif(M, p, 'pacte') ? 1.6 : 1) * (actif(M, p, 'sur') ? 2 : 1) * (M.j.some(q => q.cl === 'heraut' && !q.tombe && (q === p || dist(q.x, q.y, p.x, p.y) < 320)) ? 1.05 : 1);
/* les zones qu'on dirait vivantes : les monstres les attaquent */
/* dégâts à faire pour remplir la jauge */
const JAUGE = 2150;
/* les deux aiguilles du Cadran : angle et longueur */
const AIGUILLES = z => [[z.a, z.r], [z.a * -.62 + 1, z.r * .66]];
const LEURRES = { leurre: 1, golem: 1, appel: 1 };

Object.assign(Monde.prototype, {
  zone(o) { const z = { id: this.nid++, t: 6, r: 0, a: 0, ...o }; z.t0 = z.t; this.zones.push(z); return z; },
  /* les dégâts des armes remplissent la jauge, d'après la vie des monstres de l'étage : même rythme à toute profondeur */
  charger(p, m, d) { if (!p.k || p.chg >= 1) return; const n = JAUGE * RANGS[rangSort(p.so)].jau * this.kPv * this.D.pv; p.chg = Math.min(1, (p.chg || 0) + Math.min(d, m.pv) / n * (1 + (p.s && p.s.sab || 0)) * (MONSTRES[m.k].boss ? .6 : 1)); if (p.chg >= 1) this.fx('pret', p.x, p.y, { de: p.id, v: 2 }); },
  /* détruit les murs intérieurs ; le tour du labyrinthe, lui, tient toujours */
  percer(x, y, r) {
    const L = this.L; let n = 0; for (let j = Math.max(1, tuile(y - r)); j <= Math.min(L.H - 2, tuile(y + r)); j++) for (let i = Math.max(1, tuile(x - r)); i <= Math.min(L.W - 2, tuile(x + r)); i++) {
      if ((i + j) % 2 === 0 || !L.solide(i, j) && !(L.gr && L.get(i, j) === OUVERTE)) continue; const px = borne(x, posT(i), posT(i) + tailleT(i)), py = borne(y, posT(j), posT(j) + tailleT(j)); if (dist(x, y, px, py) > r) continue;
      if (L.gr) L.gr = L.gr.map(g => g.filter(q => q[0] !== i || q[1] !== j)); L.set(i, j, SOL); n++; this.tous({ t: 'casse', i, j }); this.fx('mur', posT(i) + tailleT(i) / 2, posT(j) + tailleT(j) / 2);
    } return n;
  },
  buffer(p, k, d) { p.buf = p.buf || {}; p.buf[k] = this.T + d; this.ev(p.id, { t: 'buf', k, v: d }); },
  fige(x, y, R, t) { this.zone({ k: 'arret', x, y, r: Math.min(R, 900), t, tout: R > 9000 ? 1 : 0 }); for (const m of this.mo) if (dist(m.x, m.y, x, y) < R) { const b = MONSTRES[m.k].boss; m.eto = Math.max(m.eto, b ? t * .4 : t); if (b) m.etoT = this.T; } for (const b of this.tirs) if (!b.ami && dist(b.x, b.y, x, y) < R) b.vie = 0; },
  /* une zone mobile avance et s'arrête (ou rebondit) contre les murs ; vrai si elle a touché */
  avancerZone(z, dt) { let t = 0; for (const [q, v] of [['x', 'vx'], ['y', 'vy']]) { const e = { x: z.x, y: z.y }; e[q] += z[v] * dt; if (!z.fant && this.L.pousse(e, z.r)) { t = 1; if (z.reb) z[v] *= -1; else z[v] = 0; } else z[q] = e[q]; } return t; },
  voisin(z, R, vue = 1) { let b = null, bd = R; for (const m of this.mo) if (!m.nt && m.k !== 'veilleur' && !m.dort) { const d = dist(m.x, m.y, z.x, z.y); if (d < bd && (!vue || this.L.vue(z.x, z.y, m.x, m.y))) { bd = d; b = m; } } return b; },
  majZones(dt) {
    const T = this.T, L = this.L, P = z => this.j.find(q => q.id === z.p), cogne = (z, m, d, o = {}) => { if (m.pv > 0) this.frapper(m, d, P(z), { x: z.x, y: z.y, pou: 1, zone: 1, crit: 1, kb: 60, ...o }); };
    /* un même monstre n'est touché qu'une fois par intervalle */
    const attend = (z, m, d) => { z.tM = z.tM || new Map(); if ((z.tM.get(m.id) || 0) > T) return true; z.tM.set(m.id, T + d); return false; };
    const seg = (m, x, y, X, Y) => { const dx = X - x, dy = Y - y, u = borne(((m.x - x) * dx + (m.y - y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return dist(m.x, m.y, x + dx * u, y + dy * u); };
    for (const z of this.zones) {
      z.t -= dt; if (z.suit) { const p = this.j.find(q => q.id === z.suit); if (!p || p.tombe) { z.t = 0; continue; } if (z.k !== 'esprit') { z.x = p.x; z.y = p.y; } else { const a = T * 1.3, k = 1 - Math.exp(-dt * 6); z.x += (p.x + Math.cos(a) * 42 - z.x) * k; z.y += (p.y + Math.sin(a) * 42 - z.y) * k; } }
      z.c = (z.c || 0) - dt; const mo = this.mo.slice();
      if (z.k === 'dome') { for (const b of this.tirs) if (!b.ami && b.vie > 0 && dist(b.x, b.y, z.x, z.y) < z.r + b.r) { b.vie = 0; this.fx('bloc', b.x, b.y, { a: Math.atan2(b.y - z.y, b.x - z.x) }); } for (const m of mo) if (!MONSTRES[m.k].boss && dm(m, z.x, z.y) < z.r + m.r) m.gel = Math.max(m.gel || 0, .3); }
      else if (z.k === 'tourelle' || z.k === 'echo' || z.k === 'esprit' || z.k === 'arbre') {
        if (z.c <= 0) { const b = this.voisin(z, 460); z.c = !b ? .12 : { tourelle: .34, echo: .34, esprit: .5, arbre: .5 }[z.k]; if (b) { z.a = Math.atan2(b.y - z.y, b.x - z.x); this.tir({ ami: 1, p: z.p, k: 'luciole', x: z.x + Math.cos(z.a) * 20, y: z.y + Math.sin(z.a) * 20, vx: Math.cos(z.a) * 520, vy: Math.sin(z.a) * 520, r: 7, dmg: z.d, vie: 1.2, cher: 5, pou: 1 }); this.fx('tourelle', z.x, z.y, { a: z.a }); } }
        z.s = (z.s || 1) - dt; if (z.s <= 0) { z.s = 1; if (z.k === 'esprit' && P(z)) this.soigne(P(z), 2); if (z.k === 'arbre') for (const q of this.j) if (!q.tombe && dist(q.x, q.y, z.x, z.y) < z.r) this.soigne(q, z.soin); }
      } else if (z.k === 'lent') { for (const m of mo) if (dm(m, z.x, z.y) < z.r + m.r) m.gel = Math.max(m.gel || 0, .25); }
      else if (z.k === 'sanctuaire') { for (const m of mo) if (!MONSTRES[m.k].boss && dm(m, z.x, z.y) < z.r + m.r) { m.gel = Math.max(m.gel || 0, .25); this.pousserM(m, z.x, z.y, 26); } if (z.c <= 0) { z.c = 1; for (const q of this.j) if (dist(q.x, q.y, z.x, z.y) < z.r) { if (q.tombe) z.leve(q); else { this.soigne(q, 4); this.buffer(q, 'chant', 1.4); } } } }
      else if (z.k === 'leurre') { if (z.vx || z.vy) this.avancerZone(z, dt); if (z.t <= 0 && z.d) this.danger({ ami: 1, x: z.x, y: z.y, r: 150, t: .05, d: .05, k: 'bombe', mo: z.d, pj: z.p, pou: 1, libre: 1 }); }
      else if (z.k === 'aire') {
        const dedans = m => dm(m, z.x, z.y) < z.r + m.r && L.vue(z.x, z.y, m.x, m.y), tic = z.c <= 0; if (tic) z.c = .4; z.s = (z.s || .5) - dt;
        if (z.cage && !z.pris) z.pris = new Set(mo.filter(m => !MONSTRES[m.k].boss && m.k !== 'veilleur' && dedans(m)).map(m => m.id));
        for (const m of mo) { const gros = MONSTRES[m.k].boss || m.k === 'veilleur';
          if (z.pris && z.pris.has(m.id)) { const d = dist(m.x, m.y, z.x, z.y), R = Math.max(4, z.r - m.r); if (d > R) { m.x = z.x + (m.x - z.x) / d * R; m.y = z.y + (m.y - z.y) / d * R; } }
          if (m.nt || !dedans(m)) continue; if (z.tire && !gros) { const d = Math.max(1, dist(m.x, m.y, z.x, z.y)), v = Math.min(d, z.tire * dt); m.x -= (m.x - z.x) / d * v; m.y -= (m.y - z.y) / d * v; L.pousse(m, m.r); } if (z.gel) m.gel = Math.max(m.gel || 0, .3); if (!tic) continue;
          if (z.pousse) this.pousserM(m, z.x, z.y, z.pousse); if (z.dps) cogne(z, m, z.dps * (z.D || (z.D = Math.max(...P(z).armes.map(valArme)) * forceJ(P(z)) * P(z).k.fo)) * .4, { kb: 0, crit: 0, w: z.v === 'feu' ? ['feu'] : null }); if (z.vieil && m.k !== 'veilleur') cogne(z, m, Math.min(m.pvm * (gros ? z.vieil / 6 : z.vieil), 75 * (z.D || (z.D = Math.max(...P(z).armes.map(valArme)) * forceJ(P(z)) * P(z).k.fo))) * .4, { kb: 0, crit: 0 }); }
        if (z.renv) for (const b of this.tirs) if (!b.ami && b.vie > 0 && dist(b.x, b.y, z.x, z.y) < z.r + b.r && P(z)) this.renvoyer(b, Math.atan2(b.y - z.y, b.x - z.x), P(z));
        if (z.soin && z.s <= 0) for (const q of this.j) if (!q.tombe && dist(q.x, q.y, z.x, z.y) < z.r) this.soigne(q, z.soin); if (z.s <= 0) z.s = 1;
      } else if (z.k === 'roule') {
        const t = this.avancerZone(z, dt); z.a += dt * (z.v === 'scie' ? 14 : 5); if (t && !z.reb && !z.fant) { z.t = 0; this.fx('choc', z.x, z.y); }
        for (const m of mo) if (!m.nt && dm(m, z.x, z.y) < z.r + m.r) { if (z.une && !attend(z, m, 99)) cogne(z, m, z.une, { kb: 420, eto: .8 }); if (z.d && !attend(z, m, .32)) cogne(z, m, z.d, { kb: 40 }); if (z.dps && !attend(z, m, .4)) { cogne(z, m, z.dps * (z.D || (z.D = Math.max(...P(z).armes.map(valArme)) * forceJ(P(z)))) * .4, { kb: 0, crit: 0 }); m.gel = Math.max(m.gel || 0, .4); } }
        if (z.zap) this.zapper(z, cogne, 2);
      } else if (z.k === 'pylone') this.zapper(z, cogne, z.zn);
      else if (z.k === 'golem') { const b = this.voisin(z, 620, 0) || P(z); if (b) { const d = dist(b.x, b.y, z.x, z.y), po = z.r + (b.r || R_J) + 12; if (d > po) this.aller(z, b.x, b.y, 215, dt); else { z.a = Math.atan2(b.y - z.y, b.x - z.x); if (b.pv > 0 && b !== P(z) && z.c <= 0) { z.c = .75; this.tous({ t: 'forme', f: 'rond', c: 'rempart', x: Math.round(z.x), y: Math.round(z.y), r: 70 }); for (const m of mo) if (!m.nt && dm(m, z.x, z.y) < 70 + m.r) cogne(z, m, z.d, { kb: 240, eto: .3 }); } } L.pousse(z, z.r); } }
      else if (z.k === 'nuage') { const b = this.voisin(z, 520, 0); if (b) { const d = dist(b.x, b.y, z.x, z.y); if (d > 8) { z.x += (b.x - z.x) / d * 165 * dt; z.y += (b.y - z.y) / d * 165 * dt; } } if (z.c <= 0) { z.c = .6; for (const m of mo) if (!m.nt && dm(m, z.x, z.y) < z.r + m.r) { this.tous({ t: 'eclair', l: [[Math.round(z.x), Math.round(z.y - 30)], [Math.round(m.x), Math.round(m.y)]] }); cogne(z, m, z.d, { kb: 0, eto: .2 }); } } }
      else if (z.k === 'lames') { z.a += dt * 3.4; for (let i = 0; i < z.n; i++) { const a = z.a + i * TAU / z.n, q = { x: z.x + Math.cos(a) * z.r, y: z.y + Math.sin(a) * z.r }; for (const m of mo) if (!m.nt && dm(m, q.x, q.y) < 18 + m.r && !attend(z, m, .4)) cogne(z, m, z.d); } }
      else if (z.k === 'cadran') { z.a += dt * 1.7; for (const [a, l] of AIGUILLES(z)) for (const m of mo) if (!m.nt && this.surFil(m, z.x, z.y, z.x + Math.cos(a) * l, z.y + Math.sin(a) * l, 9) !== null && !attend(z, m, .45)) cogne(z, m, z.d, { kb: 30 }); }
      else if (z.k === 'mur') { const u = Math.cos(z.a), v = Math.sin(z.a), pousse = (e, r) => { const s = (e.x - z.x) * u + (e.y - z.y) * v, n = -(e.x - z.x) * v + (e.y - z.y) * u, h = borne(s, -z.l / 2, z.l / 2), dx = s - h, d = Math.hypot(dx, n), m = z.r + r; if (d >= m) return 0; const g = d || 1, X = d ? dx / g : 0, Y = d ? n / g : 1; e.x += (X * u - Y * v) * (m - d); e.y += (X * v + Y * u) * (m - d); return 1; };
        for (const m of mo) if (!m.nt && m.k !== 'veilleur' && pousse(m, m.r)) L.pousse(m, m.r); for (const b of this.tirs) if (!b.ami && b.vie > 0 && pousse(b, b.r)) { b.vie = 0; this.fx('bloc', b.x, b.y, { a: z.a + Math.PI / 2 }); } }
      else if (ZONES2[z.k]) ZONES2[z.k].call(this, z, dt, { mo, cogne, P, attend, seg });
      else if (z.k === 'trainee') { z.l2 = (z.l2 || []).filter(q => q[2] > T); const q = z.l2[z.l2.length - 1]; if (!q || dist(q[0], q[1], z.x, z.y) > 34) { z.l2.push([z.x, z.y, T + 2.4]); this.tous({ t: 'forme', f: 'trace', c: 'eclair', x: Math.round(z.x), y: Math.round(z.y), r: z.r }); } for (const m of mo) if (!m.nt && z.l2.some(q => dm(m, q[0], q[1]) < z.r + m.r) && !attend(z, m, .4)) cogne(z, m, z.d, { kb: 0, eto: .15 }); }
    }
    this.zones = this.zones.filter(z => z.t > 0);
    /* sorts posés sur les monstres : la peur et la discorde */
    for (const m of this.mo.slice()) {
      if (m.peurT > T && !MONSTRES[m.k].boss) { m.eto = Math.max(m.eto, .1); m.fr = 0; const p = this.proche(m); if (p) { const a = Math.atan2(m.y - p.y, m.x - p.x); m.a = a; m.x += Math.cos(a) * m.v * 1.25 * dt; m.y += Math.sin(a) * m.v * 1.25 * dt; L.pousse(m, m.r); } }
      if (m.conT > T) { m.conC = (m.conC || 0) - dt; if (m.conC <= 0) { m.conC = .55; for (const q of this.mo.slice()) if (q !== m && !q.nt && q.k !== 'veilleur' && dm(m, q.x, q.y) < q.r + m.r + 34) { this.frapper(q, m.conD, this.j.find(p => p.id === m.conP), { x: m.x, y: m.y, pou: 1, zone: 1, kb: 90 }); break; } } }
    }
    for (const p of this.j) if (T - (p.hisT || -9) > .5 && !p.tombe) { p.hisT = T; (p.hist = p.hist || []).push([p.x, p.y, p.pv]); if (p.hist.length > 10) p.hist.shift(); }
  },
  zapper(z, cogne, n) { if (z.c > 0) return; z.c = .12; const l = this.mo.filter(m => !m.nt && !m.dort && m.k !== 'veilleur' && dm(m, z.x, z.y) < z.zr + m.r && this.L.vue(z.x, z.y, m.x, m.y)).sort((a, b) => dist(a.x, a.y, z.x, z.y) - dist(b.x, b.y, z.x, z.y)).slice(0, n); if (l.length) z.c = z.zc; for (const m of l) { this.tous({ t: 'eclair', l: [[Math.round(z.x), Math.round(z.y)], [Math.round(m.x), Math.round(m.y)]] }); cogne(z, m, z.zap, { kb: 0, eto: .12 }); } },
  cache(p) { return !!(p.buf && p.buf.voile > this.T); },
  leurreDe(m) { let b = null, bd = 720; for (const z of this.zones) if (LEURRES[z.k]) { const d = dist(z.x, z.y, m.x, m.y); if (d < bd) { bd = d; b = z; } } return b && b.k === 'appel' ? this.j.find(q => q.id === b.suit) || null : b; },

  /* ───── moments pressés ───── un trésor qui disparaît, un labyrinthe qui s'écroule */
  majPresse(dt) {
    if (this.zones.some(z => z.tout)) return;
    /* Fuite : après zéro, tout le monde perd de la vie chaque seconde, de plus en plus */
    if (this.mode === 'fuite') { const av = this.tLim; this.tLim -= dt; if (av > 0 && this.tLim <= 0) { this.tPer = 0; this.tous({ t: 'msg', k: 'tempsF' }); } if (this.tLim <= 0) { this.tPer = (this.tPer || 0) - dt; if (this.tPer <= 0) { this.tPer += VIT; for (const p of this.vivants()) this.ev(p.id, { t: 'perd', v: perteF(this.tLim, p.pvm) }); } } }
    if (this.mode === 'tuto' || this.mode === 'maitres') return; const E = this.evt, viv = this.vivants(), L = this.L;
    if (E) {
      E.t -= dt; if (E.k === 'tresor') { if (!this.objets.some(o => o.id === E.id)) this.evt = null; else if (E.t <= 0) { const o = this.objets.find(o => o.id === E.id); this.ote(o); this.fx('dispar', o.x, o.y); this.tous({ t: 'msg', k: 'tresorP' }); this.evt = null; } return; }
      /* le délai est passé : des blocs tombent de plus en plus près */
      if (E.t <= 0) { E.c = (E.c || 0) - dt; if (E.c <= 0) { E.c = Math.max(.22, .75 + E.t * .02); for (const p of viv) { const a = this.hz.n() * TAU, d = this.hz.entre(0, 150), q = { x: p.x + (p.vx || 0) * .5 + Math.cos(a) * d, y: p.y + (p.vy || 0) * .5 + Math.sin(a) * d }; L.pousse(q, 40); this.danger({ x: q.x, y: q.y, r: 60, t: 1, d: .15, dmg: this.dg(0, 24), k: 'choc', libre: 1 }); } } }
      return;
    }
    if (this.ferme) return; this.tTr = (this.tTr ?? 28) - dt; if (this.tTr > 0 || !viv.length) return; this.tTr = this.hz.entre(38, 62);
    const D = this.fluxDe(this.hz.choix(viv.filter(p => !p.robot).length ? viv.filter(p => !p.robot) : viv)), l = []; for (let i = 0; i < D.length; i++) if (D[i] >= 4 && D[i] <= 8 && !this.objets.some(o => dist(o.x, o.y, centre(i % L.n), centre(Math.floor(i / L.n))) < 90)) l.push(i); if (!l.length) return;
    const i = this.hz.choix(l), t = (8.5 + D[i] * 1.75) * VIT, o = { k: 'tresor', x: centre(i % L.n), y: centre(Math.floor(i / L.n)) }; this.ajoute(o); this.evt = { k: 'tresor', t, t0: t, id: o.id, x: o.x, y: o.y }; if (!this.vu[i]) { this.vu[i] = 1; this.tous({ t: 'vu', l: [i] }); } this.tous({ t: 'msg', k: 'tresor' });
  },
  ouvreTresor(o, p) {
    this.ote(o, p); this.fx('sceau', o.x, o.y); this.tous({ t: 'msg', k: 'tresorG', p: p.id }); this.evt = null; for (const q of this.j) q.chg = Math.min(1, (q.chg || 0) + .5); if (this.mode === 'fuite') this.ajoute({ k: 'coeur', x: o.x + 40, y: o.y }); this.pts += 80 * this.prof; this.gagne(rente(this.prof) * .4);
    if (this.hz.chance(.4)) this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA, 1, 1.5 * this.chance), x: o.x - 30, y: o.y }); if (this.hz.chance(.5)) this.ajoute({ k: 'coeur', x: o.x + 40, y: o.y });
  },
  /* Fuite : le temps qu'un nouvel étage rajoute, d'après la longueur du chemin ; de plus en plus serré */
  tempsMax(dmax) { return this.mode === 'fuite' ? (5 + dmax * (.5 + .9 * Math.exp(-(this.prof - 1) / 8))) * VIT / Math.sqrt(this.D.nb) : 0; },
  /* les portes s'ouvrent : un étage sur deux, il faut sortir vite */
  ecroule() { if (!this.desc || this.prof < 2 || this.prof % 5 === 0 || !new Hasard(this.graine + ':chute:' + this.prof).chance(.55)) return; const E = this.evt; if (E) { const o = this.objets.find(q => q.id === E.id); if (o) this.ote(o); } let d = 0; for (const p of this.vivants()) { const D = this.fluxDe(p); let b = 99; for (const o of this.objets) if (o.k === 'porte') b = Math.min(b, D[this.L.id(caseDe(o.x), caseDe(o.y))]); if (b < 99) d = Math.max(d, b); } const t = (8.5 + d * 1.4) * VIT; this.evt = { k: 'chute', t, t0: t }; this.tous({ t: 'msg', k: 'chute' }); },

  /* ───── tireurs, attention ───── les monstres de mêlée foncent de loin, et les plus agiles évitent les tirs */
  poursuite(m, dt, o, touche) {
    const R = m.ru; if (R) {
      m.t -= dt; if (R.p === 0) { if (m.t > .18) m.a += borne(angDiff(m.a, o.A), -dt * 7, dt * 7); if (m.t <= 0) { R.p = 1; m.s = 'fr'; m.t = Math.min(470, o.d + 80) / 700; m.fr = this.dg(m, MONSTRES[m.k].dmg * .9); m.nf++; } touche(); return true; }
      if (R.p === 1) { m.x += Math.cos(m.a) * 700 * dt; m.y += Math.sin(m.a) * 700 * dt; if (touche() || m.t <= 0) { R.p = 2; m.fr = 0; m.s = 'rec'; m.t = .5; } return true; }
      touche(); if (m.t <= 0) { m.ru = null; m.typ = 0; m.s = 'va'; m.cd = Math.max(m.cd, .3); m.cdR = this.hz.entre(2.6, 4.4); } return true;
    }
    if (AGILES[m.k]) { m.cdE = (m.cdE ?? 1) - dt; if (m.cdE <= 0 && m.s === 'va') for (const b of this.tirs) if (b.ami && b.k !== 'boule' && b.k !== 'ancre' && b.vx * b.vx + b.vy * b.vy > 9e4) { const v = Math.hypot(b.vx, b.vy), dx = m.x - b.x, dy = m.y - b.y, u = (dx * b.vx + dy * b.vy) / v, w = (dx * b.vy - dy * b.vx) / v; if (u > 20 && u < 210 && Math.abs(w) < m.r + b.r + 6) { const s = w > 0 ? 1 : -1; m.cdE = this.hz.entre(1.6, 3); if (!this.hz.chance(Math.min(.8, .3 + this.force * .04) * this.D.nb)) break; m.vx += b.vy / v * s * 460; m.vy -= b.vx / v * s * 460; this.fx('esquiveM', m.x, m.y, { r: m.r }); break; } } }
    if (!RUEURS[m.k] || m.s !== 'va' || !o.vue || o.c.lantC || this.mode === 'tuto') return false; if (m.cdR === undefined) m.cdR = this.hz.entre(.8, 2.6); m.cdR -= dt;
    if (m.cdR > 0 || o.d < 215 || o.d > 480 || this.mo.filter(q => q.ru).length > this.nb || !this.L.large(m.x, m.y, o.c.x, o.c.y, m.r)) return false;
    m.ru = { p: 0 }; m.s = 'prep'; m.typ = 1; m.a = o.A; m.t = m.t0 = .56 * this.D.prep; return true;
  },
});
/* vie perdue par seconde quand le chrono de Fuite est à zéro : 4 %, puis jusqu'à 8 % de la vie maximale */
const perteF = (t, pvm) => Math.max(1, Math.round(pvm * Math.min(.08, .04 - t / VIT * .008)));
const RUEURS = { rampant: 1, sangsue: 1, gelee: 1, jumeau: 1, duelliste: 1, mimic: 1, assassin: 1, lancier: 1 }, AGILES = { nuee: 1, assassin: 1, duelliste: 1, lancier: 1, voleur: 1, chaman: 1, necro: 1, jumeau: 1, sonneur: 1 }, PRESSES = { ...RUEURS, geleton: 1, brute: 1, golem: 1, voleur: 1, nuee: 1, sentinelle: 1 };
