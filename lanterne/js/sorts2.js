/* Sorts à mécanique propre : chacun a sa zone vivante ici, et son dessin dans pouvoirs2.js.
   ZONES2[k](z, dt, o) fait avancer la zone d'un sort ; o donne les gestes communs (cogne, attend, seg, P). */
'use strict';
/* les huit piliers du Temple : place, angle, et part tombée (0 debout, 1 couché) */
const PILIERS = (z, L) => Array.from({ length: 8 }, (_, i) => { const a = z.a + i * TAU / 8, x = z.x + Math.cos(a) * z.r, y = z.y + Math.sin(a) * z.r; return { a, x, y, i, f: borne((1 - i * .1 - z.t) / .22, 0, 1) }; }).filter(q => !L.solide(tuile(q.x), tuile(q.y)) && L.vue(z.x, z.y, q.x, q.y));
const PILIER = { r: 19, l: 118 };
/* le ruban va de la borne au lanceur, puis d'un ami au suivant */
const RUBAN = (z, M) => { const p = M.j.find(q => q.id === z.p), l = [{ x: z.x, y: z.y }]; if (!p || p.tombe) return l; const reste = M.j.filter(q => q !== p && !q.tombe && (q.eq === undefined || q.eq === p.eq)); if (dist(z.x, z.y, p.x, p.y) < 640) l.push(p); else l[0] = p; for (let o = p; reste.length;) { reste.sort((a, b) => dist(a.x, a.y, o.x, o.y) - dist(b.x, b.y, o.x, o.y)); const q = reste.shift(); if (dist(q.x, q.y, o.x, o.y) > 640) break; l.push(q); o = q; } return l; };
/* armes que l'ombre en retard sait refaire telles quelles ; avec les autres, elle lance une lueur */
const REFAIT = new Set(['dagues', 'epee', 'lance', 'marteau', 'arc', 'ricochet', 'flammes', 'foudre', 'faux', 'katana', 'aiguille', 'fouet', 'fronde', 'revolver', 'lucioles', 'givre', 'griffes', 'tromblon', 'lentille', 'trident', 'cor', 'prisme']);
const bouge = m => !MONSTRES[m.k].boss && m.k !== 'veilleur' && m.k !== 'rival' && m.k !== 'mannequin';
const ZONES2 = {
  /* six écus en ronde : chacun arrête un tir ou un assaillant, puis éclate */
  ecus(z, dt, o) {
    z.a += dt * 2.6; const casse = (x, y) => { z.n--; this.fx('bloc', x, y, { a: Math.atan2(y - z.y, x - z.x) }); this.tous({ t: 'forme', f: 'rond', c: 'rempart', x: Math.round(x), y: Math.round(y), r: 80 }); for (const m of o.mo) if (!m.nt && dm(m, x, y) < 80 + m.r) o.cogne(z, m, z.d, { x: z.x, y: z.y, kb: 420, eto: .7 }); if (z.n <= 0) z.t = 0; };
    for (const b of this.tirs) if (z.n > 0 && !b.ami && b.vie > 0 && dist(b.x, b.y, z.x, z.y) < z.r + 12 + b.r) { b.vie = 0; casse(b.x, b.y); }
    for (const m of o.mo) if (z.n > 0 && !m.nt && (m.fr > 0 || m.k === 'rival' || m.k === 'mannequin') && dm(m, z.x, z.y) < z.r + 14 + m.r && !o.attend(z, m, 1.1)) { const a = Math.atan2(m.y - z.y, m.x - z.x); casse(z.x + Math.cos(a) * z.r, z.y + Math.sin(a) * z.r); }
  },
  /* l'écu part, revient, et repart là où l'on regarde, de plus en plus fort */
  retour(z, dt, o) {
    const p = o.P(z); if (!p || p.tombe) { z.t = 0; return; } z.a += dt * 16; z.al = (z.al || 0) + dt;
    if (!z.rev) { if (this.avancerZone(z, dt) || z.al > .46) { z.rev = 1; z.al = 0; } }
    else { const d = dist(p.x, p.y, z.x, z.y), v = 800 * dt; if (d < 34) { z.n++; if (z.n > 5) { z.t = 0; this.fx('attrape', p.x, p.y, { v: z.n, de: p.id, o: 'disque' }); return; } z.rev = 0; z.al = 0; z.tM = null; z.vx = Math.cos(p.a) * 760; z.vy = Math.sin(p.a) * 760; z.x = p.x; z.y = p.y; this.fx('renvoi', p.x, p.y); } else { z.x += (p.x - z.x) / d * Math.min(d, v); z.y += (p.y - z.y) / d * Math.min(d, v); } }
    for (const m of o.mo) if (!m.nt && dm(m, z.x, z.y) < z.r + m.r && !o.attend(z, m, .4)) o.cogne(z, m, z.d * (1 + .3 * (z.n - 1)), { kb: 120, eto: .2 });
  },
  /* la cloche sonne quand on frappe un monstre près d'elle (voir coupArme) */
  cloche(z, dt) { z.a = Math.max(0, (z.a || 0) - dt * 1.4); },
  /* huit piliers barrent la route, puis tombent l'un après l'autre vers l'extérieur */
  temple(z, dt, o) {
    const l = PILIERS(z, this.L); z.tb = z.tb || new Set(); for (const q of l) {
      if (q.f <= 0) { for (const m of o.mo) if (!m.nt && bouge(m)) { const d = dist(m.x, m.y, q.x, q.y), R = PILIER.r + m.r; if (d < R) { const g = d || 1; m.x += (m.x - q.x) / g * (R - d); m.y += (m.y - q.y) / g * (R - d); this.L.pousse(m, m.r); } } for (const b of this.tirs) if (!b.ami && b.vie > 0 && dist(b.x, b.y, q.x, q.y) < PILIER.r + b.r) { b.vie = 0; this.fx('bloc', b.x, b.y, { a: q.a }); } }
      else if (q.f >= 1 && !z.tb.has(q.i)) { z.tb.add(q.i); const X = q.x + Math.cos(q.a) * PILIER.l, Y = q.y + Math.sin(q.a) * PILIER.l; this.tous({ t: 'forme', f: 'trait', c: 'rempart', x: Math.round(q.x), y: Math.round(q.y), a: q.a, l: PILIER.l, w: PILIER.r + 8 }); this.fx('choc', X, Y); for (const m of o.mo) if (!m.nt && o.seg(m, q.x, q.y, X, Y) < PILIER.r + 8 + m.r) o.cogne(z, m, z.d, { x: z.x, y: z.y, kb: 260, eto: 1 }); }
    }
  },
  /* un monstre (ou un bloc de pierre) lancé comme une boule de quilles */
  lance(z, dt, o) {
    const t = this.avancerZone(z, dt), moi = z.mid && this.mo.find(m => m.id === z.mid); z.a += dt * 9; if (moi) { moi.x = z.x; moi.y = z.y; moi.vx = moi.vy = 0; moi.eto = Math.max(moi.eto, .7); }
    for (const m of o.mo) if (m !== moi && !m.nt && dm(m, z.x, z.y) < z.r + 8 + m.r && !o.attend(z, m, 9)) { o.cogne(z, m, z.d, { kb: 620, eto: .9 }); if (MONSTRES[m.k].boss) z.t = 0; }
    if (t || z.t <= 0) { z.t = 0; this.fx('choc', z.x, z.y); this.tous({ t: 'forme', f: 'rond', c: 'furie', x: Math.round(z.x), y: Math.round(z.y), r: 105 }); for (const m of this.mo.slice()) if (!m.nt && dm(m, z.x, z.y) < 105 + m.r) o.cogne(z, m, z.d * (m === moi ? 1.6 : .8), { kb: 300, eto: .8 }); }
  },
  /* la bombe grossit à chaque coup d'arme (voir coupArme), puis part vers le monstre que l'on regarde */
  charge(z, dt, o) {
    if (z.t > 0) return; const p = o.P(z); if (!p) return; let b = null, bn = 1e9; for (const m of o.mo) { const d = dist(m.x, m.y, p.x, p.y), da = Math.abs(angDiff(p.a, Math.atan2(m.y - p.y, m.x - p.x))); if (d < 480 && !m.nt && m.k !== 'veilleur' && this.L.vue(p.x, p.y, m.x, m.y) && d * .4 + da * 260 < bn) { bn = d * .4 + da * 260; b = m; } }
    const l = b ? 0 : Math.max(0, this.L.rayon(p.x, p.y, Math.cos(p.a), Math.sin(p.a), 260).d - 20), x = b ? b.x : p.x + Math.cos(p.a) * l, y = b ? b.y : p.y + Math.sin(p.a) * l; this.danger({ ami: 1, x, y, r: 90 + z.n * .8, t: .42, d: .05, k: 'bombe', mo: z.d * (.35 + 1.65 * z.n / 100), pj: z.p, pou: 1, fixe: 1, libre: 1 });
  },
  /* serpent de feu : rampe de monstre en monstre et laisse des flammes */
  serpentF(z, dt, o) {
    const b = this.voisin(z, 560, 0) || o.P(z); if (b) z.a += borne(angDiff(z.a, Math.atan2(b.y - z.y, b.x - z.x) + Math.sin(this.T * 6 + z.id) * .5), -dt * 6, dt * 6); z.x += Math.cos(z.a) * 285 * dt; z.y += Math.sin(z.a) * 285 * dt; if (this.L.pousse(z, z.r)) z.a += dt * 7 * (z.id % 2 ? 1 : -1);
    for (const m of o.mo) if (!m.nt && dm(m, z.x, z.y) < z.r + m.r && !o.attend(z, m, .3)) o.cogne(z, m, z.d, { kb: 0, eto: .1, w: ['feu'] });
    if (z.c <= 0) { z.c = .34; this.zone({ k: 'aire', v: 'feu', p: z.p, x: z.x, y: z.y, r: 34, t: 2.6, dps: 15 * z.fo }); }
  },
  /* un cercle de feu se referme et pousse tout vers son centre */
  etau(z, dt, o) {
    z.r = 62 + 208 * borne(z.t / z.t0, 0, 1) ** .8; if (!z.pris) z.pris = new Set(o.mo.filter(m => bouge(m) && dist(m.x, m.y, z.x, z.y) < z.r + m.r).map(m => m.id));
    for (const m of o.mo) { if (m.nt) continue; const d = dist(m.x, m.y, z.x, z.y); if (z.pris.has(m.id) && d > z.r - m.r) { const R = Math.max(4, z.r - m.r); m.x = z.x + (m.x - z.x) / d * R; m.y = z.y + (m.y - z.y) / d * R; } if (dm(m, z.x, z.y) < z.r + 14 + m.r && !o.attend(z, m, .45)) o.cogne(z, m, z.d, { kb: 0, w: ['feu'] }); }
    if (z.t <= 0) { this.tous({ t: 'forme', f: 'rond', c: 'furie', x: Math.round(z.x), y: Math.round(z.y), r: 130 }); this.fx('choc', z.x, z.y); for (const m of o.mo) if (!m.nt && dm(m, z.x, z.y) < 130 + m.r) o.cogne(z, m, z.d * 5, { kb: 380, eto: .9 }); }
  },
  /* la lame suit sa cible, puis tombe : plus elle est blessée, plus elle coupe */
  guillotine(z, dt, o) {
    const c = this.mo.find(m => m.id === z.mid); if (c && z.t > .2) { z.x = c.x; z.y = c.y; } if (z.t > 0) return;
    this.tous({ t: 'forme', f: 'trait', c: 'furie', x: Math.round(z.x - z.r), y: Math.round(z.y), a: 0, l: z.r * 2, w: 40 }); this.fx('choc', z.x, z.y); for (const m of o.mo) if (!m.nt && o.seg(m, z.x - z.r, z.y, z.x + z.r, z.y) < 40 + m.r) { const f = borne(m.pv / m.pvm, 0, 1), net = bouge(m) && f < .3; o.cogne(z, m, net ? Math.max(m.pv * 4, z.d) : z.d * (1 + 1.6 * (1 - f)), { kb: 0, eto: .8 }); }
  },
  /* les monstres deviennent des aimants et s'entrechoquent */
  polarite(z, dt, o) {
    if (z.c > 0) return; z.c = .95; const l = o.mo.filter(m => !m.nt && !m.dort && m.k !== 'veilleur' && dm(m, z.x, z.y) < z.r + m.r), choc = (a, b) => { const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; this.tous({ t: 'eclair', l: [[Math.round(a.x), Math.round(a.y)], [Math.round(b.x), Math.round(b.y)]] }); this.plus.push({ t: .24, f: () => { this.fx('choc', x, y); for (const m of [a, b]) if (m.pv > 0 && m.id) o.cogne({ ...z, x, y }, m, z.d, { kb: 60, eto: .35 }); } }); };
    const vus = new Set(); for (const a of l) { if (vus.has(a)) continue; let b = null, bd = 340; for (const q of l) if (q !== a && !vus.has(q)) { const d = dist(a.x, a.y, q.x, q.y); if (d < bd) { bd = d; b = q; } } vus.add(a); if (b) { vus.add(b); const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; for (const m of [a, b]) if (bouge(m)) m.tire = { x: MONSTRES[(m === a ? b : a).k].boss ? (m === a ? b : a).x : x, y: MONSTRES[(m === a ? b : a).k].boss ? (m === a ? b : a).y : y, t: .3 }; choc(a, b); } else choc(a, { x: a.x + Math.cos(this.T * 5) * 120, y: a.y + Math.sin(this.T * 5) * 120 }); }
  },
  /* la dynamo se charge en courant, puis tout part en éclairs */
  dynamo(z, dt, o) {
    const p = o.P(z); if (!p) return; if (z.px !== undefined) { const d = dist(p.x, p.y, z.px, z.py); if (d < 60) z.n = Math.min(100, z.n + d / 10.5); } z.px = p.x; z.py = p.y; if (z.t > 0) return;
    const l = o.mo.filter(m => !m.nt && !m.dort && m.k !== 'veilleur' && dm(m, p.x, p.y) < 470 + m.r && this.L.vue(p.x, p.y, m.x, m.y)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)).slice(0, 8), f = (.2 + .8 * z.n / 100); this.tous({ t: 'forme', f: 'rond', c: 'eclair', x: Math.round(p.x), y: Math.round(p.y), r: Math.round(90 + 1.2 * z.n) }); for (const m of l) { this.tous({ t: 'eclair', l: [[Math.round(p.x), Math.round(p.y)], [Math.round(m.x), Math.round(m.y)]] }); o.cogne(z, m, z.d * f, { kb: 200, eto: .8 }); }
  },
  /* une note : on marche dessus pour jouer l'accord ; oubliée, elle vient toute seule */
  note(z, dt, o) {
    let b = null, bd = 1e9; for (const q of this.j) if (!q.tombe) { const d = dist(q.x, q.y, z.x, z.y); if (d < bd) { bd = d; b = q; } } if (!b) return; if (z.t0 - z.t > 1.6 && bd > 1) { const v = Math.min(bd, 190 * dt); z.x += (b.x - z.x) / bd * v; z.y += (b.y - z.y) / bd * v; }
    if (z.t0 - z.t > .35 && bd < z.r + R_J + 4) { z.t = 0; this.fx('note', z.x, z.y, { v: z.v }); this.tous({ t: 'forme', f: 'rond', c: 'heraut', x: Math.round(z.x), y: Math.round(z.y), r: 165 }); for (const m of o.mo) if (!m.nt && dm(m, z.x, z.y) < 165 + m.r && this.L.vue(z.x, z.y, m.x, m.y)) o.cogne(z, m, z.d, { kb: 150, eto: .3 }); for (const q of this.j) if (!q.tombe) this.soigne(q, z.so); }
  },
  /* à chaque temps, les coups d'arme du temps d'avant sont rejoués */
  canon(z) { if (z.c > 0) return; z.c = .62; const l = z.f1; z.f1 = null; if (!l) return; for (const [m, d] of l) if (m.pv > 0) { this.fx('note', m.x, m.y - m.r, { v: 9 }); this.frapper(m, d * z.fo, this.j.find(q => q.id === z.p), { x: m.x, y: m.y + 1, pou: 1, zone: 1, fil: 1, kb: 0 }); } },
  /* ruban de lumière entre la borne, le lanceur et ses amis */
  ruban(z, dt, o) {
    const l = RUBAN(z, this); for (let i = 1; i < l.length; i++) for (const m of o.mo) if (!m.nt && o.seg(m, l[i - 1].x, l[i - 1].y, l[i].x, l[i].y) < 10 + m.r && !o.attend(z, m, .4)) o.cogne(z, m, z.d, { kb: 0, eto: .1 }); z.s = (z.s || 1) - dt; if (z.s <= 0) { z.s = 1; for (const q of l) if (q.pv > 0 && q.pvm) this.soigne(q, z.so); }
  },
  /* le renard mord ; à la quatrième morsure, il rapporte un cœur à l'ami le plus blessé */
  renard(z, dt, o) {
    const p = o.P(z), va = (q, r) => { const d = dist(q.x, q.y, z.x, z.y); if (d > r) { const x = z.x, y = z.y; this.aller(z, q.x, q.y, 340, dt); this.L.pousse(z, z.r); if (dist(x, y, z.x, z.y) > .2) z.a += angDiff(z.a, Math.atan2(z.y - y, z.x - x)) * Math.min(1, dt * 12); return 0; } return 1; };
    if (z.v === 1) { const q = this.j.filter(q => !q.tombe).sort((a, b) => a.pv / a.pvm - b.pv / b.pvm)[0]; if (q && va(q, 34)) { z.v = 0; this.soigne(q, z.so); this.fx('soin', q.x, q.y, { v: Math.round(z.so * q.pvm / PV_J) }); } return; }
    const m = this.voisin(z, 620, 0), b = m || p; if (!b || !va(b, z.r + (b.r || R_J) + 12) || !m || !(m.pv > 0) || z.c > 0) return; z.c = .42; z.a = Math.atan2(b.y - z.y, b.x - z.x); o.cogne(z, b, z.d, { kb: 30, eto: .15 }); this.fx('griffe', b.x, b.y, { a: z.a }); z.n = (z.n || 0) + 1; if (z.n >= 4) { z.n = 0; z.v = 1; }
  },
  /* l'ombre refait le chemin et les coups du joueur, une seconde plus tard */
  ombre(z, dt, o) {
    const p = o.P(z); if (!p || p.tombe) { z.t = 0; return; } z.ch = z.ch || []; z.ch.push([this.T, p.x, p.y, p.a]); while (z.ch.length > 1 && z.ch[0][0] < this.T - 1) z.ch.shift(); const q = z.ch[0]; z.x = q[1]; z.y = q[2]; z.a = q[3];
    for (const g of (z.q || []).splice(0)) { if (g.T > this.T) { z.q.push(g); continue; } const a = { ...g.a, f: (g.a.f || 1) * z.fo, pou: 1, zone: 1 }; if (REFAIT.has(a.k)) { this.tous({ t: 'coup', de: 0, i: 0, k: a.k, x: a.x, y: a.y, a: a.a, ch: a.ch, v: a.v, b: a.b, pf: a.pf, s: a.s }); this.attaque(p, a); } else this.tir({ ami: 1, p: p.id, k: 'luciole', x: a.x, y: a.y, vx: Math.cos(a.a) * 520, vy: Math.sin(a.a) * 520, r: 7, dmg: z.d, vie: 1.2, cher: 5, pou: 1 }); }
  },
  /* deux portails reliés : la première porte s'occupe des deux */
  portail(z, dt, o) {
    const B = this.zones.find(q => q.id === z.autre); if (!B) return; const E = z.ici = z.ici || new Set(), l = [z, B], entre = (e, r, id) => { const i = l.findIndex(q => dist(e.x, e.y, q.x, q.y) < q.r + r); if (i < 0) { if (l.every(q => dist(e.x, e.y, q.x, q.y) > q.r + r + 22)) E.delete(id); return null; } if (E.has(id)) return null; E.add(id); return l[1 - i]; };
    for (const m of o.mo) if (bouge(m) && !m.nt) { const s = entre(m, m.r * .4, 'm' + m.id); if (s) { this.fx('tp', m.x, m.y); m.x = s.x; m.y = s.y; m.fr = 0; m.s = 'va'; this.fx('tp', m.x, m.y); o.cogne({ ...z, x: s.x - 1, y: s.y }, m, z.d, { kb: 30, eto: 1.1 }); } } else if (!m.nt && m.k !== 'veilleur' && m.k !== 'rival') for (const q of l) if (dm(m, q.x, q.y) < q.r + m.r && !o.attend(z, m, 1)) o.cogne(q, m, z.d, { kb: 0 });
    for (const b of this.tirs) if (b.vie > 0 && l.some(q => dist(b.x, b.y, q.x, q.y) < q.r + b.r)) { if (!b.ami) { b.vie = 0; continue; } if (b.pte || !(Math.hypot(b.vx, b.vy) > 60)) continue; b.pte = 1; const s = dist(b.x, b.y, z.x, z.y) < z.r + b.r ? B : z; b.x = s.x; b.y = s.y; b.dmg *= 1.6; b.touches = null; this.fx('renvoi', b.x, b.y); }
    for (const p of this.j) if (!p.tombe) { const s = entre(p, 0, 'p' + p.id); if (s) { this.fx('tp', p.x, p.y); p.x = s.x; p.y = s.y; this.ev(p.id, { t: 'vient', x: s.x, y: s.y }); this.fx('tp', s.x, s.y); } }
  },
  /* la même seconde recommence : les monstres pris sont ramenés à leur place */
  boucle(z, dt, o) {
    const G = z.g = z.g || new Map(); for (const m of o.mo) if (!m.nt && m.k !== 'veilleur' && !G.has(m.id) && dm(m, z.x, z.y) < z.r + m.r && this.L.vue(z.x, z.y, m.x, m.y)) G.set(m.id, [m.x, m.y]); if (z.c > 0) return; z.c = 1; if (z.t0 - z.t < .5) return;
    for (const m of o.mo) { const q = G.get(m.id); if (!q || m.nt) continue; if (bouge(m) && dist(m.x, m.y, q[0], q[1]) < 420) { this.tous({ t: 'fx', k: 'rembob', x: Math.round(m.x), y: Math.round(m.y), a: Math.atan2(q[1] - m.y, q[0] - m.x), v: Math.round(dist(m.x, m.y, q[0], q[1])) }); m.x = q[0]; m.y = q[1]; m.vx = m.vy = 0; } o.cogne(z, m, z.d, { kb: 0, eto: .3 }); }
  },
};
Object.assign(Monde.prototype, {
  /* un coup d'arme vient de blesser m : ce que les sorts en cours en font */
  coupArme(m, d, p) {
    for (const z of this.zones) {
      if (z.k === 'charge' && z.p === p.id) z.n = Math.min(100, z.n + d / z.plein * 100);
      else if (z.k === 'canon') { const l = z.f1 = z.f1 || new Map(); l.set(m, (l.get(m) || 0) + d); }
      else if (z.k === 'cloche' && z.c <= 0 && dist(m.x, m.y, z.x, z.y) < 320) { z.c = .85; z.a = 1; this.fx('cloche9', z.x, z.y); this.tous({ t: 'forme', f: 'rond', c: 'rempart', x: Math.round(z.x), y: Math.round(z.y), r: 250 }); const q = this.j.find(o => o.id === z.p); this.plus.push({ t: .001, f: () => { for (const e of this.mo.slice()) if (!e.nt && dm(e, z.x, z.y) < 250 + e.r) this.frapper(e, z.d, q, { x: z.x, y: z.y, pou: 1, zone: 1, crit: 1, kb: 60, eto: .75 }); } }); }
    }
  },
});
{ const act = Monde.prototype.action; Monde.prototype.action = function (p, a) { if (a.t === 'att') for (const z of this.zones) if (z.k === 'ombre' && z.p === p.id) (z.q = z.q || []).push({ T: this.T + 1, a: { ...a } }); return act.call(this, p, a); }; }
