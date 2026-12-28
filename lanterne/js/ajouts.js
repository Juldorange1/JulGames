/* Version 17 : dix armes, sept pièges, trois lieux, quatre altérations et quatre reliques de plus. Règles seulement ; les dessins sont dans dessins9.js. */
'use strict';
Object.assign(ICO, {
  trident: 'M12 21V8M5 4v4a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4V4M12 3v6M3.500 6L5 3l1.500 3M10.500 5L12 2l1.500 3M17.500 6L19 3l1.500 3',
  gravite: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M12 3a9 9 0 0 1 9 9M12 21a9 9 0 0 1-9-9M16 12a4 4 0 0 1-4 4M8 12a4 4 0 0 1 4-4',
  prisme: 'M12 4l8 15H4zM2 13l7-1M15 11l7-3M15.500 13l6.500 1M16 15l5 4',
  graines: 'M12 21v-8M12 13c-5 0-7-3-7-8 5 0 7 3 7 8zM12 15c4 0 6-2 6-6-4 0-6 2-6 6zM8 21h8',
  meteore: 'M8 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10M12 12l8-9M8 9l5-6M15 16l6-6M7 15h.01M9 18h.01',
  cartes: 'M8 5h9a1.500 1.500 0 0 1 1.500 1.500v12A1.500 1.500 0 0 1 17 20H8a1.500 1.500 0 0 1-1.500-1.500v-12A1.500 1.500 0 0 1 8 5M12.500 9l2.500 3.500-2.500 3.500-2.500-3.500zM4 7.500L3 17',
  bulles: 'M9 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M6 11a3 3 0 0 1 2-2',
  cor: 'M3 13c4 0 7-2 11-7l2 9c-5-1-9 0-11 1zM18 6c2 1 3 3 3 5s-1 3-2 4M6 16l1 4h3l-1-4',
  guidee: 'M4 20c0-9 3-13 9-13M10 3l5 4-4 5M4 20l-1-4M4 20l3-3M18 12a3 3 0 1 0 .01 0',
  paratonnerre: 'M5 21V9M19 21V9M3 21h4M17 21h4M5 7a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3M19 7a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3M7 6l4-1-1 3 3-1-1 3 5-4',
  machoire: 'M3 4h5v16H3M21 4h-5v16h5M8 7l3 2-3 2 3 2-3 2 3 2M16 7l-3 2 3 2-3 2 3 2-3 2', huit: 'M12 12c-3-5-9-5-9 0s6 5 9 0 9-5 9 0-6 5-9 0', corolle: 'M3 17h18l-2 4H5zM12 15c-5 0-6-4-4-7 .5 1.500 1.500 2 2 2-1-3 .5-6 3-8 0 3 4 5 4 9 0 2.500-2 4-5 4',
  phare: 'M3 9v6l3 1V8zM6 10l15-6M6 14l15 6M9 12h11', damier: 'M4 4h5v5H4zM15 4h5v5h-5zM9.500 9.500h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z', spirale: 'M12 12c1-2 4-1 4 1.500S13.500 18 11 17.500 6.500 14.500 7 11s4-6 8-5 6 5 5 9', canon: 'M3 14l12-6 3 5-12 6zM7 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M20 7h.01M21 11h.01',
  pioche: 'M5 21L16 8M8 5c5-2 10 1 12 7M8 5l3 1M20 12l-2-2', nuage: 'M6 18a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.500 4.500 0 0 1 1 9z', dune: 'M2 17c5 0 5-7 10-7s5 7 10 7M2 21h20M18 6a2 2 0 1 0 .01 0', sablier: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9', doubles: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20c0-5 2-7 5-7s4 2 4 7M12 20c0-5 2-7 4-7s5 2 5 7',
});
const ARMES9 = {
  trident: { nom: 'Trident', c: '#6fe0d8', dmg: 27, cd: .46, portee: 158, larg: 14, dif: 2, desc: 'Trois pointes qui s’écartent en éventail. De loin, une seule touche ; tout près, les trois.', art: 'Colle-toi au monstre pour planter les trois pointes, puis esquive.' },
  gravite: { nom: 'Orbe noir', c: '#b07aff', dmg: 92, cd: .5, dif: 2, desc: 'Une boule lente qui attire les monstres. Appuie encore : elle implose et blesse tout ce qu’elle a ramassé.', art: 'Laisse-la traverser tout le groupe avant de la faire imploser.' },
  prisme: { nom: 'Prisme', c: '#ff9ae8', dmg: 42, cd: .6, portee: 420, dif: 2, desc: 'Un éclair de lumière qui traverse les monstres et rebondit quatre fois sur les murs. Chaque rebond fait 45 % de dégâts en plus.', art: 'Vise le mur pour que le dernier rebond passe par le monstre.' },
  graines: { nom: 'Graines carnivores', c: '#8fe04a', dmg: 32, cd: .55, dif: 1, desc: 'Plante jusqu’à trois fleurs à tes pieds. Elles mordent les monstres proches, et de plus en plus fort en grandissant.', art: 'Plante-les tôt, puis fais venir les monstres à elles.' },
  meteore: { nom: 'Météore', c: '#ff8440', dmg: 118, cd: .5, charge: .95, dif: 3, desc: 'Maintiens pour appeler un rocher du ciel, relâche pour le faire tomber où tu vises. Il met une demi-seconde à arriver.', art: 'Relâche pile à la fin de la charge : dégâts ×1,35.' },
  cartes: { nom: 'Cartes du destin', c: '#ffd86a', dmg: 38, cd: .34, dif: 2, desc: 'Chaque carte a son pouvoir : lame, explosion, glace, cœur qui soigne, ou couronne trois fois plus forte. La prochaine se voit dans ta main.', art: 'Garde la couronne pour le plus gros monstre : sers-toi de ton autre arme en attendant.' },
  bulles: { nom: 'Bulles', c: '#8fdcff', dmg: 48, cd: .3, dif: 2, desc: 'Des bulles qui flottent sur place. Quand un monstre en touche une, elle éclate et fait éclater ses voisines, toujours plus fort.', art: 'Remplis le couloir de bulles serrées avant l’arrivée des monstres.' },
  cor: { nom: 'Cor de guerre', c: '#ffc46a', dmg: 40, cd: .72, portee: 215, arc: 1.2, dif: 2, desc: 'Un souffle qui repousse tout, même les tirs. Un monstre projeté contre un mur prend deux fois et demie plus de dégâts.', art: 'Place-toi pour que le mur soit juste derrière le monstre.' },
  guidee: { nom: 'Flèche vivante', c: '#a8f08a', dmg: 64, cd: .95, dif: 3, desc: 'Une flèche qui traverse tout et tourne là où tu regardes. Plus elle vole longtemps, plus elle fait mal.', art: 'Fais-lui faire des boucles : elle peut toucher plusieurs fois le même monstre.' },
  paratonnerre: { nom: 'Paratonnerres', c: '#7ab8ff', dmg: 68, cd: .5, portee: 460, dif: 2, desc: 'Plante deux piquets : la foudre claque sans arrêt entre eux, et chacun frappe aussi ce qui l’approche. Un troisième remplace le plus ancien.', art: 'Un piquet de chaque côté du couloir, et plus rien ne passe.' },
};
for (const k in ARMES9) { ARMES[k] = ARMES9[k]; LISTE_ARMES.push(k); }
const CARTES9 = [{ n: 'Lame', ico: 'epee', c: '#e8eefc' }, { n: 'Explosion', ico: 'bombes', c: '#ff8a3a' }, { n: 'Glace', ico: 'cristal', c: '#9fecff' }, { n: 'Cœur', ico: 'coeur', c: '#ff7fa0' }, { n: 'Couronne', ico: 'roi', c: '#ffd84f' }];
if (!ICO.roi) CARTES9[4].ico = 'or';
/* chemin du prisme : le même calcul sert à blesser et à dessiner */
function cheminPrisme(L, x, y, a, n = 5, l = ARMES9.prisme.portee) {
  let dx = Math.cos(a), dy = Math.sin(a); const P = [[x, y]];
  for (let i = 0; i < n; i++) { const r = L.rayon(x, y, dx, dy, l), d = Math.max(0, r.d - 2); x += dx * d; y += dy * d; P.push([x, y]); if (r.d >= l - 1) break; const e = 7, sx = L.solide(tuile(x + Math.sign(dx) * e), tuile(y)), sy = L.solide(tuile(x), tuile(y + Math.sign(dy) * e)); if (sx || !sy) dx = -dx; if (sy || !sx) dy = -dy; }
  return P;
}
const ATT9 = {
  trident(M, p, a, S) { const l = Math.min(S.W.portee, M.L.rayon(a.x, a.y, S.dx, S.dy, S.W.portee).d + 20); for (const m of M.mo.slice()) { if (!S.voit(m)) continue; let n = 0; for (const e of [-.3, 0, .3]) if (surLigne(m, a.x, a.y, Math.cos(a.a + e), Math.sin(a.a + e), l, S.W.larg / 2, -4) !== null) n++; if (n) M.frapper(m, S.D * n, p, { ...a, crit: n > 2, kb: 60 + 40 * n }); } },
  gravite(M, p, a, S) { const b = M.tirs.find(q => q.k === 'gravite' && q.p === p.id); if (b) { b.vie = 0; b.imp = 1; M.imploser(b); return; } if (!a.ph) S.T0({ k: 'gravite', nu: 1, vx: S.dx * 250, vy: S.dy * 250, r: 16, dmg: S.D, vie: 1.8 }); },
  prisme(M, p, a, S) { const P = cheminPrisme(M.L, a.x, a.y, a.a), best = new Map(); for (let i = 1; i < P.length; i++) { const [x, y] = P[i - 1], l = dist(x, y, P[i][0], P[i][1]); if (l < 1) continue; const dx = (P[i][0] - x) / l, dy = (P[i][1] - y) / l; for (const m of M.mo) if (surLigne(m, x, y, dx, dy, l, 7) !== null) best.set(m, [i - 1, x, y]); } for (const [m, [i, x, y]] of best) M.frapper(m, S.D * (1 + .45 * i), p, { ...a, x, y, crit: i > 2, kb: 90 }); },
  graines(M, p, a, S) { const l = M.tirs.filter(q => q.k === 'plante' && q.p === p.id); if (l.length >= 3) l[0].vie = 0; S.T0({ k: 'plante', nu: 1, vx: 0, vy: 0, r: 15, dmg: S.D, vie: 13, colle: 0, age: 0, tm: .5 }); },
  meteore(M, p, a, S) { M.danger({ ami: 1, x: a.x + S.dx * a.v, y: a.y + S.dy * a.v, r: 48 + 62 * a.ch, t: .5, d: .05, k: 'meteore', casse: 1, mo: S.D * (.3 + 1.25 * a.ch * a.ch) * (a.pf ? 1.35 : 1), pj: p.id, arme: 'meteore', pw: a.w }); },
  cartes(M, p, a, S) { const s = a.s || 0; S.T0({ k: 'carte' + s, vx: S.dx * 860, vy: S.dy * 860, r: 9, dmg: S.D * (s === 4 ? 3 : s === 0 ? 1.25 : 1), vie: .85, perce: s === 4 || s === 0, reb: s === 4 ? 2 : 0, crit: s === 4, eff: s, froid: s === 2 ? S.D * 1.5 : 0 }); },
  bulles(M, p, a, S) { const l = M.tirs.filter(q => q.k === 'bulle' && q.p === p.id); if (l.length >= 12) l[0].vie = 0; const v = M.hz.entre(300, 400), g = a.a + M.hz.entre(-.12, .12); S.T0({ k: 'bulle', nu: 1, vx: Math.cos(g) * v, vy: Math.sin(g) * v, r: 15, dmg: S.D, vie: 4.5, reb: 3 }); },
  cor(M, p, a, S) { S.arc(S.W.portee, S.W.arc, m => { const d = dist(m.x, m.y, a.x, a.y) || 1, ux = (m.x - a.x) / d, uy = (m.y - a.y) / d, mur = !MONSTRES[m.k].boss && M.L.rayon(m.x, m.y, ux, uy, m.r + 120).d < m.r + 95; M.frapper(m, S.D * (mur ? 2.5 : 1), p, { ...a, crit: mur, kb: 620, eto: mur ? .5 : 0 }); }); S.renv(S.W.portee, S.W.arc); },
  guidee(M, p, a, S) { S.T0({ k: 'vive', vx: S.dx * 520, vy: S.dy * 520, r: 9, dmg: S.D, perce: true, vie: 2.3, tm: .55 }); },
  paratonnerre(M, p, a, S) { const l = M.tirs.filter(q => q.k === 'pique' && q.p === p.id); if (l.length >= 2) l[0].vie = 0; S.T0({ k: 'pique', nu: 1, vx: 0, vy: 0, r: 10, dmg: S.D, vie: 14, colle: 0, tm: .3 }); },
};
{ const P = Monde.prototype, at0 = P.attaque, ti0 = P.majTirs, fr0 = P.frapper, tu0 = P.tuer; Object.assign(P, {
  attaque(p, a) {
    const f = ATT9[a.k]; if (!f) return at0.call(this, p, a); const W = ARMES[a.k], D = W.dmg * multNiv(a.n) * RARETES[a.r || 0].m * (a.b || 1) * (a.f || 1), L = this.L; a.pw = a.w;
    const voit = m => vueM(L, m, a.x, a.y) || dm(m, a.x, a.y) < m.r + 24;
    f(this, p, a, { W, D, dx: Math.cos(a.a), dy: Math.sin(a.a), voit, T0: o => this.tir({ ami: 1, p: p.id, w: a.w, x: a.x, y: a.y, ...o }),
      arc: (po, ar, g) => { for (const m of this.mo.slice()) if (dansArc(m, a.x, a.y, a.a, po, ar) && voit(m)) g(m); },
      renv: (po, ar) => { for (const b of this.tirs) if (!b.ami && dist(b.x, b.y, a.x, a.y) < po + 14 && Math.abs(angDiff(a.a, Math.atan2(b.y - a.y, b.x - a.x))) < ar / 2 + .2) this.renvoyer(b, a.a, p); } });
  },
  imploser(b) { this.fx('implose', b.x, b.y, { r: 124 }); this.danger({ ami: 1, x: b.x, y: b.y, r: 124, t: .02, d: .05, k: 'implose', mo: b.dmg, pj: b.p, arme: 'gravite', pw: b.w }); },
  /* carte : un effet de plus à l'impact */
  carte9(b, m) { const p = this.j.find(q => q.id === b.p); if (b.eff === 1) this.danger({ ami: 1, x: b.x, y: b.y, r: 82, t: .02, d: .05, k: 'bombe', mo: b.dmg * .8, pj: b.p, arme: 'cartes', pw: b.w }); else if (b.eff === 3 && p) this.soigne(p, 3); },
  /* une bulle éclate : ses voisines suivent, chacune un peu plus fort */
  eclater(b, n = 0) { if (b.vie <= 0) return; b.vie = 0; const p = this.j.find(q => q.id === b.p); this.fx('bulle', b.x, b.y, { r: 62 }); for (const m of this.mo.slice()) if (!m.nt && dm(m, b.x, b.y) < 62 + m.r && vueM(this.L, m, b.x, b.y)) this.frapper(m, b.dmg * (1 + .22 * Math.min(8, n)), p, { x: b.x, y: b.y, kb: 50, k: 'bulles', w: b.w, crit: n > 3 }); if (n < 12) for (const q of this.tirs) if (q.k === 'bulle' && q.vie > 0 && q.p === b.p && dist(q.x, q.y, b.x, b.y) < 92) this.plus.push({ t: .07, f: () => this.eclater(q, n + 1) }); },
  majTirs(dt) {
    const L = this.L, piques = {}, orbes = this.tirs.filter(b => b.k === 'gravite');
    for (const b of this.tirs) {
      if (b.k === 'gravite') { for (const m of this.mo) { if (m.nt || MONSTRES[m.k].boss || m.k === 'veilleur') continue; const d = dist(m.x, m.y, b.x, b.y); if (d > 165 || d < 8 || !L.vue(b.x, b.y, m.x, m.y)) continue; const v = 235 * 24 / (m.r + 8) * dt, k = Math.min(1, v / d); m.x += (b.x - m.x) * k; m.y += (b.y - m.y) * k; L.pousse(m, Math.min(m.r, 40)); m.chasse = 1; } }
      else if (b.k === 'plante') { b.age += dt; b.tm -= dt; if (b.tm <= 0) { let q = null, qd = 1e9; for (const m of this.mo) { if (m.nt || m.pote || m.k === 'veilleur') continue; const d = dm(m, b.x, b.y) - m.r; if (d < 138 && d < qd && vueM(L, m, b.x, b.y)) { q = m; qd = d; } } if (q) { b.tm = .62; const v = presM(q, b.x, b.y); this.frapper(q, b.dmg * (.7 + Math.min(1.1, b.age * .18)), this.j.find(p => p.id === b.p), { x: b.x, y: b.y, kb: 0, k: 'graines', w: b.w }); this.fx('croque', b.x, b.y, { a: Math.atan2(v.y - b.y, v.x - b.x), l: Math.round(dist(v.x, v.y, b.x, b.y)) }); } else b.tm = .08; } }
      else if (b.k === 'bulle') { const f = Math.exp(-dt * 2.1); b.vx *= f; b.vy *= f; for (const m of this.mo) if (!m.nt && !m.dort && dm(m, b.x, b.y) < b.r + m.r) { this.eclater(b); break; } }
      else if (b.k === 'vive') { const p = this.j.find(q => q.id === b.p); if (p && !p.tombe) { const v = 520, a = Math.atan2(b.vy, b.vx), n = a + borne(angDiff(a, p.a), -8 * dt, 8 * dt); b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v; } b.dmg *= 1 + dt * .5; b.tm -= dt; if (b.tm <= 0) { b.tm = .55; b.touches = null; } }
      else if (b.k === 'pique') { (piques[b.p] = piques[b.p] || []).push(b); /* chaque piquet foudroie aussi le monstre le plus proche de lui */ b.ts = (b.ts ?? .4) - dt; if (b.ts <= 0) { let q = null, qd = 120; for (const m of this.mo) { if (m.nt || m.pote || m.k === 'veilleur') continue; const d = dm(m, b.x, b.y) - m.r; if (d < qd && vueM(L, m, b.x, b.y)) { q = m; qd = d; } } b.ts = q ? .6 : .1; if (q) { const v = presM(q, b.x, b.y); this.frapper(q, b.dmg * .55, this.j.find(p => p.id === b.p), { x: b.x, y: b.y, kb: 20, k: 'paratonnerre', w: b.w }); this.fx('claque', b.x, b.y, { a: Math.atan2(v.y - b.y, v.x - b.x), l: Math.round(dist(v.x, v.y, b.x, b.y)) }); } } }
    }
    for (const id in piques) { const [a, b] = piques[id]; if (!b) continue; a.tm -= dt; if (a.tm > 0) continue; const d = dist(a.x, a.y, b.x, b.y); if (d > ARMES9.paratonnerre.portee || !L.vue(a.x, a.y, b.x, b.y)) { a.tm = .1; continue; } a.tm = .42; const p = this.j.find(q => q.id === a.p); this.fx('claque', a.x, a.y, { a: Math.atan2(b.y - a.y, b.x - a.x), l: Math.round(d) }); for (const m of this.mo.slice()) if (this.surFil(m, a.x, a.y, b.x, b.y, 9) !== null) { const eau = L.eau[L.id(borne(caseDe(m.x), 0, L.n - 1), borne(caseDe(m.y), 0, L.m - 1))]; this.frapper(m, a.dmg * (eau ? 1.6 : 1), p, { x: a.x, y: a.y, k: 'paratonnerre', w: a.w, crit: eau, eto: .12 }); } }
    ti0.call(this, dt); for (const b of orbes) if (b.vie <= 0 && !b.imp) { b.imp = 1; this.imploser(b); }
  },
  /* reliques : trophée contre les gros, étincelle quand un monstre meurt */
  frapper(m, d, p, o) { if (p && p.s && p.s.tro && (m.el || MONSTRES[m.k].boss)) d *= 1 + p.s.tro; return fr0.call(this, m, d, p, o); },
  tuer(m, p, ...r) { const n = m.mort9; m.mort9 = 1; const v = tu0.call(this, m, p, ...r); if (!n && m.pv <= 0 && p && p.s && p.s.eti && !MONSTRES[m.k].boss && this.hz.chance(p.s.eti)) this.danger({ ami: 1, x: m.x, y: m.y, r: 90, t: .06, d: .05, k: 'bombe', mo: 40 * this.kArme, pj: p.id }); return v; },
}); }

/* ───── pièges ───── */
Object.assign(PIEGES, {
  machoire: { nom: 'Mâchoires', ico: 'machoire', c: '#ffb48a', desc: 'Deux blocs de pierre jaillissent des murs et se referment sur le couloir.', parade: 'Ils tremblent juste avant : passe dès qu’ils se rouvrent.' },
  huit: { nom: 'Boulets en huit', ico: 'huit', c: '#ff9a78', desc: 'Des boulets de fer hérissés de pointes roulent sur un rail en forme de huit.', parade: 'Le milieu du huit est l’endroit le plus dangereux : passe par les côtés.' },
  corolle: { nom: 'Fournaise', ico: 'corolle', c: '#ff7a3a', desc: 'Une fosse en feu au milieu de la salle. Elle gronde, le sol noirci rougit, puis le feu envahit tout le cercle brûlé.', parade: 'Dès que le cercle rougit, sors du sol noirci ou colle-toi au mur. Passe juste après l’explosion.' },
  phare: { nom: 'Dragon tournant', ico: 'phare', c: '#ff8a4a', desc: 'Une tête de dragon fixée au mur tourne et balaie la salle d’un long jet de feu.', parade: 'Suis le feu par derrière, ou passe tout contre la tête quand elle regarde ailleurs.' },
  damier: { nom: 'Plaques électriques', ico: 'damier', c: '#9ad8ff', desc: 'Des plaques de cuivre envoient la foudre, une sur deux, puis les autres.', parade: 'Avance d’une plaque à chaque changement : celle qui vient de s’éteindre est sûre.' },
  spirale: { nom: 'Volcan', ico: 'spirale', c: '#ff8a4a', desc: 'Un petit volcan crache des roches en fusion, qui s’éloignent en tournant.', parade: 'Glisse-toi entre deux roches, et ne reste jamais sur leur trace noircie.' },
  canon: { nom: 'Canon', ico: 'canon', c: '#d8dce8', desc: 'Un canon tire un gros boulet d’un bout à l’autre du couloir.', parade: 'Sa mèche brille avant le tir : longe le mur ou esquive le boulet.' },
});
const FORMES9 = {
  machoire(q, t) { const c = t % q.per, d = q.per - 1.25, e = c < d ? 0 : c < d + .14 ? (c - d) / .14 : c < d + .75 ? 1 : 1 - (c - d - .75) / .5, l = Math.max(.1, e * CEL / 2); return { on: e > .04 && c < d + 1.1 ? 1 : 0, pre: c > d - .75 && c <= d ? (c - d + .75) / .75 : 0, f: 'r', x: q.x - q.dx * CEL / 2 * q.a0, y: q.y - q.dy * CEL / 2 * q.a0, a: Math.atan2(q.dy * q.a0, q.dx * q.a0), l, w: 92, e }; },
  huit(q, t) { const a = t * q.v + q.a0 * TAU; return { on: 1, pre: 0, f: 'c', x: q.x + Math.sin(a) * q.l, y: q.y + Math.sin(2 * a) * q.l * .72, r: q.r }; },
  /* la fosse brûle toujours ; elle gronde 1,1 s, explose, puis retombe */
  corolle(q, t) { const c = t % q.per, d = q.per - 1.35, u = c < d ? 0 : c < d + .16 ? (c - d) / .16 : c < d + .85 ? 1 : (q.per - c) / .5; return { on: 1, pre: c > d - 1.1 && c <= d ? (c - d + 1.1) / 1.1 : 0, f: 'c', x: q.x, y: q.y, r: 32 + u * (q.l - 32), u }; },
  phare(q, t) { const e = Math.sin(t * q.v) * 1.12, H = q.l * 2, l = Math.min(H / Math.max(.05, Math.cos(e)), q.l / Math.max(.05, Math.abs(Math.sin(e)))) - 4; return { on: 1, pre: 0, f: 'r', x: q.x - q.dx * q.l, y: q.y - q.dy * q.l, a: Math.atan2(q.dy, q.dx) + e, l, w: 18 }; },
  damier(q, t) { const n = Math.floor(t / q.per), c = t - n * q.per, on = (n % 2 + 2) % 2 === q.a0; return { on: on && c > .75 ? 1 : 0, pre: on && c <= .75 ? c / .75 : 0, f: 'c', x: q.x, y: q.y, r: q.r }; },
  spirale(q, t) { const u = ((t / q.per + q.a0) % 1 + 1) % 1, a = q.v * u * TAU * 2.2 + q.a0 * TAU, R = 12 + u * (q.l - 12); return { on: u > .07 && u < .97 ? 1 : 0, pre: u <= .07 ? u / .07 : 0, f: 'c', x: q.x + Math.cos(a) * R, y: q.y + Math.sin(a) * R, r: q.r }; },
  canon(q, t) { const c = t % q.per, x = Math.max(0, c - .8) * q.v; return { on: c > .8 && x < q.l ? 1 : 0, pre: c <= .8 ? c / .8 : 0, f: 'c', x: q.x + q.dx * Math.min(x, q.l), y: q.y + q.dy * Math.min(x, q.l), r: q.r, fin: x >= q.l }; },
};
/* une salle, une fois choisie, reçoit parfois un de ces pièges ; renvoie combien de morceaux il compte en trop */
const SALLES9 = { huit: 2, corolle: 2, phare: 3, damier: 3, spirale: 4 };
function salle9(k, x, y, w, P, r, aj) {
  const ph = r.n() * 9, se = r.chance(.5) ? 1 : -1;
  if (k === 'huit') { const n = P > 6 ? 3 : 2; for (let i = 0; i < n; i++) aj({ k, x, y, l: w / 2 - 34, r: 25, v: se * (1.15 + Math.min(.6, P * .05)), a0: i / n, ph }); return n - 1; }
  if (k === 'corolle') { aj({ k, x, y, l: w / 2 * .86, per: Math.max(3.6, 4.8 - P * .1) }); return 0; }
  if (k === 'phare') { const [dx, dy] = r.choix(DIRS); aj({ k, x, y, dx, dy, l: w / 2, v: .85 + Math.min(.45, P * .035) }); return 0; }
  if (k === 'damier') { const s = (w - 16) / 3, per = Math.max(1.7, 2.5 - P * .05); for (let i = 0; i < 9; i++) aj({ k, x: x + (i % 3 - 1) * s, y: y + (Math.floor(i / 3) - 1) * s, r: s / 2 * .94, a0: i % 2, per, ph, l: 0 }); return 5; }
  const n = 3; for (let i = 0; i < n; i++) aj({ k: 'spirale', x, y, l: w / 2 - 22, r: 19, v: se, per: Math.max(3.2, 4.6 - P * .1), a0: i / n, ph }); return n - 1;
}

/* ───── lieux ───── */
Object.assign(LIEUX, {
  mine: { nom: 'Mine d’or', ico: 'pioche', min: 2, sol: [104, 78, 50], mur: [148, 108, 62], c: '#ffd070', amb: [24, 17, 9], tresor: 1.5, fissures: 3, desc: 'Des rails, des filons et des murs fragiles. On y trouve plus d’objets, et des scarabées cuirassés.', p: { scarabee: 5, taupe: 5, golem: 2, rampant: 3, boutefeu: 3, mimic: 3, nuee: 3 } },
  nuage: { nom: 'Cité des nuages', ico: 'nuage', min: 4, sol: [176, 192, 220], mur: [226, 224, 240], c: '#d8ecff', amb: [46, 50, 60], poudre: ['#ffffff', 2], desc: 'Du marbre blanc au-dessus des nuages, en pleine lumière. Archers et ballons y volent.', p: { archer: 5, ballon: 5, nuee: 4, lancier: 3, sentinelle: 3, oeil: 2, statue: 2 } },
  sable: { nom: 'Dunes', ico: 'dune', min: 3, sol: [206, 166, 104], mur: [188, 132, 78], c: '#ffe0a0', amb: [50, 41, 27], poudre: ['#ffe6b0', 3], pieges: 1.3, desc: 'Du sable chaud, des ossements et des mécanismes à moitié enfouis.', p: { scarabee: 5, salamandre: 4, totem: 3, taupe: 4, rampant: 3, assassin: 2, cracheur: 3, loup: 2 } },
});
{ const A = LIEUX.antre; delete LIEUX.antre; LIEUX.antre = A; }

/* ───── altérations et reliques du mode Infini ───── */
Object.assign(ALTER, {
  course: { nom: 'Course', ico: 'fuite', c: '#7affe0', desc: 'Tout le monde court un cinquième plus vite, toi comme les monstres.' }, doubles: { nom: 'Multitude', ico: 'doubles', c: '#ff9ac0', desc: 'Presque deux fois plus de monstres, mais deux fois plus fragiles.' },
  rebonds: { nom: 'Échos', ico: 'ricochet', c: '#6ad8ff', desc: 'Tous les tirs rebondissent deux fois sur les murs, les tiens aussi.' }, fragile: { nom: 'Ruines', ico: 'marteau', c: '#d8b88a', desc: 'Beaucoup de murs fissurés : casse-les pour prendre des raccourcis.' },
});
Object.assign(RELIQUES, {
  trophee: { nom: 'Trophée', ico: 'cornes', c: '#ffb06a', desc: '+8 % de dégâts contre les maîtres et les élites.' }, sablier: { nom: 'Sablier', ico: 'sablier', c: '#ffe0a0', desc: 'Ton sort se recharge plus vite.' },
  etincelle: { nom: 'Étincelle', ico: 'flammes', c: '#ff7a4a', desc: 'Les monstres que tu tues explosent parfois.' }, herbier: { nom: 'Herbier', ico: 'feuille', c: '#9be28a', desc: 'Tous les soins te rendent plus de vie.' },
});
