/* Classes : chacun joue avec les armes qu'il veut ; la classe ne change que le talent et le pouvoir.
   Toutes ont la même force : en débloquer une donne un choix de plus. Chacune a un talent et trois pouvoirs, sur une seule touche :
   la jauge se remplit en faisant des dégâts, et on lance le pouvoir du cran atteint. */
'use strict';
const CLASSES = {
  rempart: { nom: 'Rempart', ico: 'c_rempart', c: '#7fb0ff', nv: 1, k: { ar: .92 }, tal: 'Tu encaisses 8 % de dégâts en moins.', p: [{ nom: 'Coup d’écu', ico: 'bouclier', desc: 'Repousse et étourdit tout ce qui est devant toi, et renvoie les tirs.' }, { nom: 'Dôme', ico: 'c_rempart', desc: 'Un dôme pendant 6 secondes : les tirs s’y écrasent, et ceux qui sont dedans encaissent trois fois moins.' }, { nom: 'Forteresse', ico: 'porte', desc: 'Pendant 7 secondes, toute l’équipe encaisse trois fois moins, où qu’elle soit. Un choc étourdit les monstres autour de toi.' }] },
  furie: { nom: 'Furie', ico: 'c_furie', c: '#ff7a5a', nv: 1, k: { fo: 1.06 }, tal: 'Tes armes font 6 % de dégâts en plus.', p: [{ nom: 'Tourbillon', ico: 'toupie', desc: 'Frappe tout autour de toi.' }, { nom: 'Percée', ico: 'c_furie', desc: 'Tu fonces tout droit en frappant tout, et tu traverses les murs : le trou reste ouvert pour les autres.' }, { nom: 'Cri de guerre', ico: 'c_meneur', desc: 'Un grand choc autour de toi, puis toute l’équipe fait 35 % de dégâts en plus pendant 8 secondes.' }] },
  eclair: { nom: 'Éclair', ico: 'c_eclair', c: '#ffe45c', nv: 1, k: { vit: 1.05 }, tal: 'Tu cours 5 % plus vite.', p: [{ nom: 'Bond', ico: 'ricochet', desc: 'Tu files dans la direction visée en frappant au passage, et tes esquives reviennent.' }, { nom: 'Élan', ico: 'c_eclair', desc: 'Pendant 6 secondes, toi et les amis proches courez et frappez un tiers plus vite.' }, { nom: 'Orage', ico: 'foudre', desc: 'La foudre tombe trois fois sur tous les monstres autour de toi, même derrière les murs.' }] },
  soigneur: { nom: 'Soigneur', ico: 'c_soigneur', c: '#7dffa8', nv: 3, k: { rel: 1.8 }, tal: 'Tu relèves presque deux fois plus vite.', p: [{ nom: 'Pansement', ico: 'coeur', desc: 'Rend un peu de vie à toi et à l’ami proche le plus blessé.' }, { nom: 'Souffle de vie', ico: 'c_soigneur', desc: 'Rend beaucoup de vie à toute l’équipe autour de toi et relève ceux qui sont à terre.' }, { nom: 'Sanctuaire', ico: 'lanterne', desc: 'Un cercle pendant 8 secondes : il soigne sans arrêt, relève les amis à terre et repousse les monstres.' }] },
  sapeur: { nom: 'Sapeur', ico: 'c_sapeur', c: '#ffb457', nv: 5, k: { pie: .7 }, tal: 'Les pièges te font 30 % de mal en moins.', p: [{ nom: 'Brèche', ico: 'c_sapeur', desc: 'Fait sauter le mur devant toi, et blesse ce qui est derrière.' }, { nom: 'Tourelle', ico: 'c_artificier', desc: 'Pose une tourelle qui éclaire et tire toute seule pendant 9 secondes.' }, { nom: 'Grosse charge', ico: 'bombes', desc: 'Pose une énorme bombe. Une seconde plus tard, elle détruit tous les murs autour, et presque tous les monstres.' }] },
  temps: { nom: 'Temporel', ico: 'c_temps', c: '#c0a0ff', nv: 8, k: { cad: .95 }, tal: 'Tes armes frappent 5 % plus souvent.', p: [{ nom: 'Ralenti', ico: 'chrono', desc: 'Un cercle pendant 5 secondes où tous les monstres sont très lents.' }, { nom: 'Arrêt', ico: 'c_temps', desc: 'Fige tous les monstres autour pendant 3 secondes, même le Veilleur, et efface leurs tirs.' }, { nom: 'Heure arrêtée', ico: 'jour', desc: 'Fige tout l’étage pendant 5 secondes, et même le compte à rebours.' }] },
  passeur: { nom: 'Passeur', ico: 'c_passeur', c: '#62e0ff', nv: 11, k: { das: 1.12 }, tal: 'Tes esquives reviennent 12 % plus vite.', p: [{ nom: 'Saut', ico: 'balise', desc: 'Tu apparais là où tu vises, même derrière un mur.' }, { nom: 'Rappel', ico: 'c_passeur', desc: 'Tu sautes là où tu vises, et toute l’équipe arrive avec toi, même un ami à terre.' }, { nom: 'Grand passage', ico: 'descente', desc: 'Emmène toute l’équipe près du sceau ou de la porte la plus proche.' }] },
  illusion: { nom: 'Illusionniste', ico: 'c_illusion', c: '#ff9ae0', nv: 15, k: { crit: .05 }, tal: 'Un coup sur vingt fait le double.', p: [{ nom: 'Voile', ico: 'oeil', desc: 'Pendant 3 secondes, aucun monstre ne te voit.' }, { nom: 'Double', ico: 'c_illusion', desc: 'Laisse un double de toi. Les monstres l’attaquent pendant 6 secondes, puis il explose.' }, { nom: 'Mirage', ico: 'joueur', desc: 'Trois doubles à la fois, et toute l’équipe devient invisible pendant 3 secondes.' }] },
};
Object.assign(ICO, {
  c_rempart: 'M3 19a9 9 0 0 1 18 0zM12 10v9M7.500 11.800L9 19M16.500 11.800L15 19M2 21.500h20', c_furie: 'M3 12h12M10 6l7 6-7 6M20 3v5M20 16v5M22 9l-3 3 3 3', c_eclair: 'M14 2L7 13h5l-2 9 8-12h-5zM2 7h4M1 12h4M2 17h4',
  c_soigneur: 'M12 21C6 16 4 13 4 9.500 4 7 6 5.500 8 5.500c1.800 0 3 1 4 2.500 1-1.500 2.200-2.500 4-2.500 2 0 4 1.500 4 4 0 3.500-2 6.500-8 11.500zM12 10v6M9 13h6', c_sapeur: 'M2 5h8v5H2zM2 10h5v5H2zM2 15h8v5H2zM15 9l1-4M17 12l5-2M15 15l5 4M13 12h1',
  c_temps: 'M6 2h12M6 22h12M7 2c0 6 5 7 5 10S7 16 7 22M17 2c0 6-5 7-5 10s5 4 5 10M9.500 19h5', c_passeur: 'M12 3c4 0 6 4 6 9s-2 9-6 9-6-4-6-9 2-9 6-9zM12 8v8M9 13l3 3 3-3M2 12h2M20 12h2', c_illusion: 'M9 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20c0-5 2-8 6-8s6 3 6 8M16 4a3 3 0 0 1 0 6M17 12c3 1 4 4 4 8',
  c_artificier: 'M5 21l4-8h6l4 8zM8 13V9h8v4M12 9V6M12 6l8-3M10 4a2 2 0 1 0 4 0', c_meneur: 'M4 10v4h3l7 5V5l-7 5zM17 9c2 2 2 4 0 6M19.500 6.500c4 3.500 4 7.500 0 11M7 14v5h3',
  sablier: 'M6 2h12M6 22h12M7 2c0 6 5 7 5 10S7 16 7 22M17 2c0 6-5 7-5 10s5 4 5 10M9.500 19h5', tresor: 'M3 11c0-4 3-6 5-6h8c2 0 5 2 5 6zM3 11v8h18v-8M10 11v4h4v-4M12 1v2M5 2l1 1.500M19 2l-1 1.500',
});
const LISTE_CLASSES = Object.keys(CLASSES);
/* talent d'une classe : 1 partout sauf ce qu'elle change */
const K0 = { fo: 1, ar: 1, vit: 1, das: 1, cad: 1, rel: 1, pie: 1, crit: 0 };
const classer = (p, k, rg) => { p.cl = CLASSES[k] ? k : 'furie'; p.k = { ...K0, ...CLASSES[p.cl].k }; if (rg !== undefined) p.rg = rg; return p; };
/* jouer une classe l'améliore un tout petit peu : cinq rangs, +2 % de pouvoir à chaque fois */
const RANGS = [0, 30, 100, 250, 600], rangDe = n => { let r = 0; while (r < 4 && n >= RANGS[r + 1]) r++; return r; };
const actif = (M, p, b) => !!(p.buf && p.buf[b] > M.T);
const dansDome = (M, x, y) => (M.zones || []).some(z => z.k === 'dome' && dist(z.x, z.y, x, y) < z.r);
/* la jauge a trois crans : chaque pouvoir lancé en dépense autant que son rang */
const cran = p => Math.floor((p.chg || 0) * 3 + .001);
const forceEq = (M, p) => p.k.fo * (actif(M, p, 'chant') ? 1.35 : 1);

Object.assign(Monde.prototype, {
  zone(o) { const z = { id: this.nid++, t: 6, r: 0, ...o }; z.t0 = z.t; this.zones.push(z); return z; },
  /* les dégâts chargent le pouvoir, d'après la vie des monstres de l'étage : même rythme à toute profondeur */
  charger(p, m, d) { if (!p.k || p.chg >= 1) return; const n = 70 * this.kPv * this.D.pv * 22, c = cran(p); p.chg = Math.min(1, (p.chg || 0) + Math.min(d, m.pv) / n * (MONSTRES[m.k].boss ? .6 : 1)); if (cran(p) > c) this.fx('pret', p.x, p.y, { de: p.id, v: cran(p) }); },
  /* détruit les murs intérieurs ; le tour du labyrinthe, lui, tient toujours */
  percer(x, y, r) {
    const L = this.L; let n = 0; for (let j = Math.max(1, tuile(y - r)); j <= Math.min(L.H - 2, tuile(y + r)); j++) for (let i = Math.max(1, tuile(x - r)); i <= Math.min(L.W - 2, tuile(x + r)); i++) {
      if ((i + j) % 2 === 0 || !L.solide(i, j) && !(L.gr && L.get(i, j) === OUVERTE)) continue; const px = borne(x, posT(i), posT(i) + tailleT(i)), py = borne(y, posT(j), posT(j) + tailleT(j)); if (dist(x, y, px, py) > r) continue;
      if (L.gr) L.gr = L.gr.map(g => g.filter(q => q[0] !== i || q[1] !== j)); L.set(i, j, SOL); n++; this.tous({ t: 'casse', i, j }); this.fx('mur', posT(i) + tailleT(i) / 2, posT(j) + tailleT(j) / 2);
    } return n;
  },
  buffer(p, k, d) { p.buf = p.buf || {}; p.buf[k] = this.T + d; this.ev(p.id, { t: 'buf', k, v: d }); },
  pouvoir(p, a) {
    const N = cran(p); if (N < 1 || p.tombe) return; p.chg = Math.max(0, p.chg - N / 3); p.nPou = (p.nPou || 0) + 1; const L = this.L, f = 1 + .02 * (p.rg || 0), D = Math.max(...p.armes.map(valArme)) * forceJ(p) * p.k.fo * f, x = p.x, y = p.y, A = a.a, ux = Math.cos(A), uy = Math.sin(A);
    const cogne = (X, Y, R, d, o = {}) => { for (const m of this.mo.slice()) if (dist(X, Y, m.x, m.y) < R + m.r && (o.mur || L.vue(X, Y, m.x, m.y))) this.frapper(m, d, p, { x: X, y: Y, pou: 1, zone: 1, crit: 1, kb: 260, ...o }); };
    const trait = (l, larg, d, o) => { for (const m of this.mo.slice()) { const u = (m.x - x) * ux + (m.y - y) * uy, v = Math.abs((m.x - x) * uy - (m.y - y) * ux); if (u > -30 && u < l + 60 && v < larg + m.r && L.vue(x + ux * borne(u, 0, l), y + uy * borne(u, 0, l), m.x, m.y)) this.frapper(m, d, p, { x: m.x - ux * 20, y: m.y - uy * 20, pou: 1, zone: 1, crit: 1, kb: 320, ...o }); } };
    const amis = R => this.j.filter(q => q === p || dist(q.x, q.y, x, y) < R), soin = (q, v) => { this.soigne(q, v); this.fx('soin', q.x, q.y, { v: Math.round(v * q.pvm / PV_J) }); };
    const leve = q => { if (!p.robot || q.robot) { this.st.releves++; p.relN = (p.relN || 0) + 1; this.relever(q, 45, null, 'ami', p.id); } };
    const point = v => { const q = { x: borne(x + ux * v, MUR + 40, L.n * PAS - 40), y: borne(y + uy * v, MUR + 40, L.m * PAS - 40) }; if (L.solide(tuile(q.x), tuile(q.y))) { q.x = centre(Math.min(L.n - 1, caseDe(q.x))); q.y = centre(Math.min(L.m - 1, caseDe(q.y))); } L.pousse(q, R_J); return q; };
    const mene = (q, l) => { l.forEach((o, i) => { const g = i * TAU / 4, s = o === p ? 0 : 34, e = { x: q.x + Math.cos(g) * s, y: q.y + Math.sin(g) * s }; L.pousse(e, R_J); this.fx('tp', o.x, o.y); o.x = e.x; o.y = e.y; this.ev(o.id, { t: 'vient', x: e.x, y: e.y }); }); this.fx('tp', q.x, q.y); };
    const double = (X, Y, d) => this.zone({ k: 'leurre', x: X, y: Y, a: A, t: 6 * f, p: p.id, d, r: 16 });
    this.tous({ t: 'pouv', p: p.id, k: p.cl, n: N, x: Math.round(x), y: Math.round(y), a: A });
    /* l'élan se partage : un pouvoir lancé près d'un ami charge un peu le sien */
    for (const q of this.j) if (q !== p && !q.tombe && dist(q.x, q.y, x, y) < 420) q.chg = Math.min(1, (q.chg || 0) + .05 * N);
    switch (p.cl + N) {
      case 'rempart1': for (const m of this.mo.slice()) if (dist(m.x, m.y, x, y) < 150 + m.r && Math.abs(angDiff(A, Math.atan2(m.y - y, m.x - x))) < 1 && L.vue(x, y, m.x, m.y)) this.frapper(m, D * 45, p, { x, y, pou: 1, zone: 1, crit: 1, kb: 520, eto: 1.2 }); for (const b of this.tirs) if (!b.ami && dist(b.x, b.y, x, y) < 170) this.renvoyer(b, Math.atan2(b.y - y, b.x - x), p); break;
      case 'rempart2': this.zone({ k: 'dome', x, y, r: 135, t: 6 * f, p: p.id }); cogne(x, y, 135, D * 40, { kb: 420 }); break;
      case 'rempart3': for (const q of this.j) if (!q.tombe) this.buffer(q, 'garde', 7 * f); cogne(x, y, 260, D * 90, { kb: 480, eto: 1.6 }); break;
      case 'furie1': cogne(x, y, 128, D * 62); break;
      case 'furie2': { let l = 0; for (; l < 360; l += 14) { const X = x + ux * l, Y = y + uy * l; if (X < MUR + 30 || Y < MUR + 30 || X > L.n * PAS - 30 || Y > L.m * PAS - 30) break; this.percer(X, Y, 34); } l = Math.max(0, L.rayon(x, y, ux, uy, l).d - R_J); trait(l, 58, D * 150, { eto: .8 }); this.ev(p.id, { t: 'elance', ux, uy, l }); break; }
      case 'furie3': for (const q of this.j) if (!q.tombe) this.buffer(q, 'chant', 8 * f); cogne(x, y, 230, D * 120, { kb: 380, eto: .6 }); break;
      case 'eclair1': { const l = Math.max(0, L.rayon(x, y, ux, uy, 300).d - R_J); trait(l, 40, D * 55, {}); this.ev(p.id, { t: 'elance', ux, uy, l, das: 1 }); break; }
      case 'eclair2': for (const q of amis(420)) if (!q.tombe) this.buffer(q, 'elan', 6 * f); break;
      case 'eclair3': for (let i = 0; i < 3; i++) this.plus.push({ t: .05 + i * .45, f: () => { if (this.L !== L) return; const l = this.mo.filter(m => !m.nt && dist(m.x, m.y, p.x, p.y) < 460); for (const m of l) { this.tous({ t: 'eclair', l: [[Math.round(m.x + 30), Math.round(m.y - 260)], [Math.round(m.x), Math.round(m.y)]] }); this.frapper(m, D * 78, p, { x: m.x, y: m.y - 20, pou: 1, zone: 1, crit: 1, eto: .4, kb: 40 }); } } }); break;
      case 'soigneur1': { soin(p, 16 * f); const q = amis(420).filter(q => q !== p && !q.tombe).sort((a, b) => a.pv / a.pvm - b.pv / b.pvm)[0]; if (q) soin(q, 24 * f); break; }
      case 'soigneur2': for (const q of amis(420)) if (q.tombe) leve(q); else soin(q, 36 * f); break;
      case 'soigneur3': this.zone({ k: 'sanctuaire', x, y, r: 170, t: 8 * f, p: p.id, leve }); cogne(x, y, 170, D * 40, { kb: 420 }); break;
      case 'sapeur1': { const h = L.rayon(x, y, ux, uy, 200), X = x + ux * Math.min(200, h.d + 10), Y = y + uy * Math.min(200, h.d + 10); this.percer(X, Y, 46); this.fx('zone', X, Y, { h: 'bombe', r: 105 }); cogne(X, Y, 105, D * 60, { mur: 1 }); break; }
      case 'sapeur2': this.zone({ k: 'tourelle', x, y, a: A, t: 9 * f, p: p.id, d: D * 15, r: 18, w: (p.armes[0] || {}).w }); break;
      case 'sapeur3': this.danger({ ami: 1, x, y, r: 205, t: 1, d: .05, k: 'bombe', casse: 2, mo: D * 250, pj: p.id, pou: 1, fixe: 1, libre: 1 }); break;
      case 'temps1': this.zone({ k: 'lent', x, y, r: 190, t: 5 * f }); break;
      case 'temps2': this.fige(x, y, 480, 3.2 * f); break;
      case 'temps3': this.fige(x, y, 1e5, 5 * f); break;
      case 'passeur1': mene(point(Math.min(380, a.v || 300)), [p]); cogne(p.x, p.y, 95, D * 45, { eto: .5 }); break;
      case 'passeur2': mene(point(Math.min(430, a.v || 300)), [p, ...this.j.filter(o => o !== p && (o.tombe || dist(o.x, o.y, x, y) < 1300))]); cogne(p.x, p.y, 130, D * 80, { eto: .8 }); break;
      case 'passeur3': { const F = this.fluxDe(p), but = [...this.objets.filter(o => o.k === 'sceau' && !o.on || o.k === 'porte' && !this.objets.some(q => q.k === 'sceau' && !q.on)), ...(this.lant.g ? [this.lant] : [])].filter(o => dist(o.x, o.y, x, y) > 200).sort((a, b) => F[L.id(caseDe(a.x), caseDe(a.y))] - F[L.id(caseDe(b.x), caseDe(b.y))])[0]; const q = but ? { x: but.x, y: but.y + 80 } : point(Math.min(430, a.v || 300)); L.pousse(q, R_J); mene(q, [p, ...this.j.filter(o => o !== p)]); cogne(p.x, p.y, 200, D * 120, { eto: 1.4 }); break; }
      case 'illusion1': this.buffer(p, 'voile', 3 * f); break;
      case 'illusion2': double(x, y, D * 115); break;
      case 'illusion3': for (let i = 0; i < 3; i++) { const q = { x: x + Math.cos(A + i * TAU / 3) * 60, y: y + Math.sin(A + i * TAU / 3) * 60 }; L.pousse(q, 16); double(q.x, q.y, D * 85); } for (const q of this.j) if (!q.tombe) this.buffer(q, 'voile', 3 * f); break;
    }
  },
  fige(x, y, R, t) { this.zone({ k: 'arret', x, y, r: Math.min(R, 900), t, tout: R > 9000 ? 1 : 0 }); for (const m of this.mo) if (dist(m.x, m.y, x, y) < R) m.eto = Math.max(m.eto, MONSTRES[m.k].boss ? t * .4 : t); for (const b of this.tirs) if (!b.ami && dist(b.x, b.y, x, y) < R) b.vie = 0; },
  majZones(dt) {
    for (const z of this.zones) {
      z.t -= dt;
      if (z.k === 'dome') { for (const b of this.tirs) if (!b.ami && b.vie > 0 && dist(b.x, b.y, z.x, z.y) < z.r + b.r) { b.vie = 0; this.fx('bloc', b.x, b.y, { a: Math.atan2(b.y - z.y, b.x - z.x) }); } for (const m of this.mo) if (!MONSTRES[m.k].boss && dist(m.x, m.y, z.x, z.y) < z.r + m.r) m.gel = Math.max(m.gel || 0, .3); }
      else if (z.k === 'tourelle') { z.c = (z.c || 0) - dt; if (z.c <= 0) { let b = null, bd = 460; for (const m of this.mo) if (!m.nt && m.k !== 'veilleur' && !m.dort) { const d = dist(m.x, m.y, z.x, z.y); if (d < bd && this.L.vue(z.x, z.y, m.x, m.y)) { bd = d; b = m; } } if (b) { z.c = .34; z.a = Math.atan2(b.y - z.y, b.x - z.x); this.tir({ ami: 1, p: z.p, k: 'luciole', x: z.x + Math.cos(z.a) * 20, y: z.y + Math.sin(z.a) * 20, vx: Math.cos(z.a) * 520, vy: Math.sin(z.a) * 520, r: 7, dmg: z.d, vie: 1.2, cher: 5, w: z.w, pou: 1 }); this.fx('tourelle', z.x, z.y, { a: z.a }); } else z.c = .12; } }
      else if (z.k === 'lent') { for (const m of this.mo) if (dist(m.x, m.y, z.x, z.y) < z.r + m.r) m.gel = Math.max(m.gel || 0, .25); }
      else if (z.k === 'sanctuaire') { for (const m of this.mo) if (!MONSTRES[m.k].boss && dist(m.x, m.y, z.x, z.y) < z.r + m.r) { m.gel = Math.max(m.gel || 0, .25); this.pousserM(m, z.x, z.y, 26); } z.c = (z.c || 0) - dt; if (z.c <= 0) { z.c = 1; for (const q of this.j) if (dist(q.x, q.y, z.x, z.y) < z.r) { if (q.tombe) z.leve(q); else this.soigne(q, 6); } } }
      else if (z.k === 'leurre' && z.t <= 0) this.danger({ ami: 1, x: z.x, y: z.y, r: 140, t: .05, d: .05, k: 'bombe', mo: z.d, pj: z.p, pou: 1 });
    }
    this.zones = this.zones.filter(z => z.t > 0);
  },
  cache(p) { return !!(p.buf && p.buf.voile > this.T); },
  leurreDe(m) { let b = null, bd = 720; for (const z of this.zones) if (z.k === 'leurre') { const d = dist(z.x, z.y, m.x, m.y); if (d < bd) { bd = d; b = z; } } return b; },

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
    this.ote(o, p); this.fx('sceau', o.x, o.y); this.tous({ t: 'msg', k: 'tresorG', p: p.id }); this.evt = null; for (const q of this.j) q.chg = 1; if (this.mode === 'fuite') this.tLim = Math.max(0, this.tLim) + 10 * VIT; this.pts += 80 * this.prof; this.gagne(valEtage(this.prof) * .2, 10 * (1 + .07 * (this.prof - 1)));
    if (this.mode === 'pillage') { this.ajoute({ k: 'or', x: o.x, y: o.y, v: Math.round(150 + this.T * .5) }); return; } this.huile = Math.min(HUILE_MAX, this.huile + 25);
    if (this.hz.chance(.4)) this.ajoute({ k: 'arme', ...tirerArme(this.hz, this.nivA, 1, 1.5 * this.chance), x: o.x - 30, y: o.y }); if (this.hz.chance(.5)) this.ajoute({ k: 'coeur', x: o.x + 40, y: o.y });
  },
  /* Fuite : un temps maximum par étage, d'après la longueur du chemin ; de plus en plus serré */
  tempsMax(dmax) { return this.mode === 'fuite' ? (9 + dmax * (1.5 + 1.6 * Math.exp(-(this.prof - 1) / 9))) * VIT / Math.sqrt(this.D.nb) : 0; },
  /* les portes s'ouvrent : un étage sur deux, il faut sortir vite */
  ecroule() { if (!this.desc || this.prof < 2 || this.prof % 5 === 0 || !new Hasard(this.graine + ':chute:' + this.prof).chance(.55)) return; const E = this.evt; if (E) { const o = this.objets.find(q => q.id === E.id); if (o) this.ote(o); } let d = 0; for (const p of this.vivants()) { const D = this.fluxDe(p); let b = 99; for (const o of this.objets) if (o.k === 'porte') b = Math.min(b, D[this.L.id(caseDe(o.x), caseDe(o.y))]); if (b < 99) d = Math.max(d, b); } const t = (11 + d * 1.7) * VIT; this.evt = { k: 'chute', t, t0: t }; this.tous({ t: 'msg', k: 'chute' }); },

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
/* en plein combat : un monstre éveillé est tout près, ou nous voit d'un peu plus loin */
const enCombat = (M, p) => M.mo.some(m => { if (m.dort || m.nt || m.k === 'oeuf') return false; const d = dist(m.x, m.y, p.x, p.y); return m.k !== 'veilleur' && MONSTRES[m.k].boss || d < 300 || d < 560 && M.L.vue(m.x, m.y, p.x, p.y); });
const RUEURS = { rampant: 1, sangsue: 1, gelee: 1, jumeau: 1, duelliste: 1, mimic: 1, assassin: 1, lancier: 1 }, AGILES = { nuee: 1, assassin: 1, duelliste: 1, lancier: 1, voleur: 1, chaman: 1, necro: 1, jumeau: 1, sonneur: 1 }, PRESSES = { ...RUEURS, geleton: 1, brute: 1, golem: 1, voleur: 1, nuee: 1, sentinelle: 1 };
