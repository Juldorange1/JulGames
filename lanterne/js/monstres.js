/* Comportement des monstres : chaque attaque est annoncée (posture, ligne ou zone) avant de frapper */
'use strict';
Object.assign(Monde.prototype, {
  majMonstre(m, dt) {
    if (m.lent) dt *= m.lent; const L = this.L, B = MONSTRES[m.k], mur = m.k !== 'fantome' && !m.passe; m.ph += dt; if (m.gel > 0) m.gel -= dt; if (m.el === 4 && this.T - (m.touT || 0) > 2 && m.pv < m.pvm) m.pv = Math.min(m.pvm, m.pv + m.pvm * .07 * dt); if (m.flash > 0) m.flash -= dt;
    m.x += m.vx * dt; m.y += m.vy * dt; const q = Math.exp(-dt * 8); m.vx *= q; m.vy *= q;
    if (m.brul > 0) { m.brul -= dt; m.brT = (m.brT || 0) + dt; if (m.brT > .33) { m.brT = 0; this.frapper(m, m.brulD, this.j.find(p => p.id === m.brulP), { k: 'flammes', doux: 1 }); if (m.pv <= 0) return; } }
    if (m.tire) { const T = m.tire, d = dist(T.x, T.y, m.x, m.y); T.t -= dt; if (d < 14 || T.t < 0) m.tire = null; else { const v = Math.min(d / dt, 900); m.x += (T.x - m.x) / d * v * dt; m.y += (T.y - m.y) / d * v * dt; } if (mur) L.pousse(m, m.r); return; }
    const touche = () => mur && L.pousse(m, m.r);
    if (m.eto > 0) { m.eto -= dt; m.fr = 0; if (m.s === 'prep' || m.s === 'fr') { m.s = 'va'; m.cd = Math.max(m.cd, .5); m.lig = null; } touche(); return; }
    if (m.k === 'oeuf') { m.t += dt; if (m.t > 4.5) { this.tuerSec(m); for (let i = 0; i < 3; i++) this.creer('nuee', m.x + i * 8 - 8, m.y, { chasse: 1 }); this.fx('mort', m.x, m.y, { m: 'oeuf', r: 14 }); } return; }
    m.tC = (m.tC || 0) - dt; if (m.tC <= 0 || !m.cib || m.cib.tombe) { m.tC = .3; m.cib = this.cible(m); }
    const c = m.cib; if (!c) { touche(); return; }
    const d = dist(m.x, m.y, c.x, c.y), vue = (m.tV = (m.tV || 0) - dt) > 0 ? m.vu : (m.tV = .1, m.vu = L.vue(m.x, m.y, c.x, c.y));
    if (m.dort) { if (m.k === 'mimic' ? d < 82 : (d < 360 && vue) || d < 120) { m.dort = 0; m.chasse = 1; m.cd = Math.max(m.cd, .45); this.fx('eveil', m.x, m.y - m.r); } else return; }
    if (!vue && d > 1100 && !m.chasse && !B.boss) return;
    m.cd -= dt; const A = Math.atan2(c.y - m.y, c.x - m.x); let v = m.v; if (L.eau[L.id(Math.min(L.n - 1, caseDe(m.x)), Math.min(L.m - 1, caseDe(m.y)))]) v *= .75; if (m.brul > 0) v *= .85; if (m.gel > 0) { v *= .55; m.cd += dt * .5; } if (m.el === 1) m.cd -= dt * .6;
    if (vue && d > 250 && PRESSES[m.k] && !c.lantC) v *= 1.3; if (this.poursuite(m, dt, { c, d, vue, A }, touche)) return;
    this.bL = m.lent; this['ia_' + m.k](m, dt, { c, d, vue, A, v, touche, prep: (t, x = {}) => { m.s = 'prep'; m.t = m.t0 = t * this.D.prep; Object.assign(m, x); } }); this.bL = 0;
    if (touche() && m.surMur) { const f = m.surMur; m.surMur = null; f(); }
  },
  tuerSec(m) { const i = this.mo.indexOf(m); if (i >= 0) this.mo.splice(i, 1); m.pv = 0; },
  cible(m) {
    if (m.flamme) return this.lantCible = Object.assign(this.lantCible || { lantC: 1 }, { x: this.lant.x, y: this.lant.y });
    if (this.zones.length && !MONSTRES[m.k].boss) { const z = this.leurreDe(m); if (z) return z; }
    /* un maître partage ses attaques : celui qu'il a le moins visé passe devant */ const V = MONSTRES[m.k].boss && this.j.length > 1 ? m.visT = m.visT || {} : 0, bas = V ? Math.min(...this.j.filter(p => !p.tombe).map(p => V[p.id] || 0)) : 0;
    let b = null, bd = 1e9; const L = this.L, i = L.id(Math.min(L.n - 1, caseDe(m.x)), Math.min(L.m - 1, caseDe(m.y)));
    for (const p of this.j) if (!p.tombe) { const d = this.fluxDe(p)[i] * PAS + dist(p.x, p.y, m.x, m.y) * .3 + (this.cache(p) ? 1e6 : 0) + (V ? Math.min(1200, ((V[p.id] || 0) - bas) * 130) : 0); if (d < bd) { bd = d; b = p; } } if (V && b) { V[b.id] = (V[b.id] || 0) + .3; for (const p of this.j) if (V[p.id] === undefined || p.tombe) V[p.id] = Math.max(V[p.id] || 0, bas); } return b;
  },
  /* aller vers un point par le chemin le plus court */
  aller(m, x, y, v, dt) {
    const L = this.L; let tx = x, ty = y;
    if (!L.large(m.x, m.y, x, y, m.r)) { const D = this.fluxDe({ x, y }), c = Math.min(L.n - 1, caseDe(m.x)), l = Math.min(L.m - 1, caseDe(m.y)); let b = D[L.id(c, l)], w = -1; for (let k = 0; k < 4; k++) if (L.ouvert(c, l, k)) { const e = D[L.id(c + DIRS[k][0], l + DIRS[k][1])]; if (e < b) { b = e; w = k; } } if (w < 0) { if (D[L.id(c, l)] > 0) return; } else { tx = centre(c + DIRS[w][0]); ty = centre(l + DIRS[w][1]); if (DIRS[w][0]) { const q = centre(l); if (Math.abs(m.y - q) > CEL / 2 - m.r - 4) tx = m.x, ty = q; else ty = borne(m.y, q - 40, q + 40); } else { const q = centre(c); if (Math.abs(m.x - q) > CEL / 2 - m.r - 4) ty = m.y, tx = q; else tx = borne(m.x, q - 40, q + 40); } } }
    const a = Math.atan2(ty - m.y, tx - m.x); m.a += borne(angDiff(m.a, a), -dt * 9, dt * 9); m.x += Math.cos(a) * v * dt; m.y += Math.sin(a) * v * dt;
  },
  /* corps à corps par élan : prépare, bondit, souffle. Seul l'élan blesse. */
  elan(m, dt, o, { porte, prep, v, dur, dmg, repos }) {
    if (m.s === 'prep') { m.t -= dt; if (m.t > .16) m.a += borne(angDiff(m.a, o.A), -dt * 8, dt * 8); if (m.t <= 0) { /* feinte : il retient son coup, vise de nouveau, puis frappe */ if (!m.fei && (m.el === 6 || this.hz.chance(borne((this.force - 2) * .045, 0, .32) * this.D.nb))) { m.fei = 1; m.t = m.t0 = .3; m.a = o.A; this.fx('feinte', m.x, m.y, { r: m.r }); return true; } m.fei = 0; m.s = 'fr'; m.t = dur; m.fr = this.dg(m, dmg); m.nf++; } return true; }
    if (m.s === 'fr') { m.t -= dt; m.x += Math.cos(m.a) * v * dt; m.y += Math.sin(m.a) * v * dt; if (m.t <= 0) { m.s = 'rec'; m.t = repos; m.fr = 0; m.cd = repos + .3; } return true; }
    if (m.s === 'rec') { m.t -= dt; if (m.t <= 0) m.s = 'va'; return true; }
    if (o.vue && o.d < porte && m.cd <= 0) { m.a = o.A; o.prep(prep); return true; } return false;
  },
  /* la grande lanterne se touche comme un joueur : toute attaque dont la forme atteint son socle la blesse, même si l'ennemi visait quelqu'un d'autre */
  coupsLant() {
    const { x, y } = this.lant, R = LANT_R; for (const h of this.dangers) if (!h.ami && h.dmg && !h.brule && !h.lan && h.t <= 0 && toucheZone(h, x, y, R) && (h.libre || this.L.vue(h.x, h.y, x, y))) { h.lan = 1; const [a, b] = presZone(h, x, y); this.mord(1, a, b, h.m); }
    for (const b of this.tirs) if (!b.ami && !b.pris && b.k !== 'boule' && dist(b.x, b.y, x, y) < b.r + R) { b.vie = 0; this.mord(.4, b.x, b.y); this.fx('tirmur', b.x, b.y, { o: b.k }); }
    this.tirs = this.tirs.filter(b => b.vie > 0);
    for (const m of this.mo) if (m.fr > 0 && m.lanN !== m.nf && m.k !== 'voleur' && dm(m, x, y) < m.r + R) { m.lanN = m.nf; this.mord(1, m.x, m.y, m.id); if (m.k === 'statue') m.eto = 1.2; }
  },
  /* plusieurs coups de suite du même ennemi : seul le premier compte en entier */
  mord(k, a, b, id) { const s = this.lanS = this.lanS || {}; if (id) { if (this.T - (s[id] ?? -9) < 1) k *= .35; else s[id] = this.T; } const v = MORSURE * k * this.D.dmg * (this.conv ? CONVOI.mord[Math.min(4, this.nb - 1)] : 1); this.vl = Math.max(0, this.vl - v); this.fx('mord', this.lant.x, this.lant.y, { v: Math.round(v * 10) / 10, a: Math.round(a), b: Math.round(b) }); },
  ia_rampant(m, dt, o) { if (!this.elan(m, dt, o, { porte: 165, prep: .46, v: 540, dur: .3, dmg: 16, repos: .6 })) { const s = Math.sin(m.ph * 2.3) * 40; this.aller(m, o.c.x + (o.vue ? Math.cos(o.A + 1.57) * s : 0), o.c.y + (o.vue ? Math.sin(o.A + 1.57) * s : 0), o.v, dt); } },
  ia_mimic(m, dt, o) { if (!this.elan(m, dt, o, { porte: 175, prep: .38, v: 640, dur: .3, dmg: 30, repos: .5 })) this.aller(m, o.c.x, o.c.y, o.v, dt); },
  ia_nuee(m, dt, o) { if (!this.elan(m, dt, o, { porte: 190, prep: .34, v: 470, dur: .42, dmg: 8, repos: .3 })) { if (o.vue && o.d < 210) { const a = o.A + Math.PI + Math.sin(m.ph * 3) * 1.4 + m.id % 6; this.aller(m, o.c.x + Math.cos(a) * 140, o.c.y + Math.sin(a) * 140, o.v, dt); } else this.aller(m, o.c.x, o.c.y, o.v, dt); } },
  ia_cracheur(m, dt, o) {
    { const k = Math.min(.95, .25 + this.force * .1) * o.d / 340; o.A = Math.atan2(o.c.y + (o.c.vy || 0) * k - m.y, o.c.x + (o.c.vx || 0) * k - m.x); }
    if (m.s === 'prep') { m.t -= dt; m.a += borne(angDiff(m.a, o.A), -dt * 5, dt * 5); if (m.t <= 0) { m.s = 'fr2'; m.nb = 3 + (this.force > 7 ? 1 : 0); m.t = 0; } return; }
    if (m.s === 'fr2') { m.t -= dt; m.a += borne(angDiff(m.a, o.A), -dt * 1.6, dt * 1.6); if (m.t <= 0) { m.t = .19; m.nb--; const v = 330 + this.force * 5; this.tir({ x: m.x + Math.cos(m.a) * 14, y: m.y + Math.sin(m.a) * 14, vx: Math.cos(m.a) * v, vy: Math.sin(m.a) * v, r: 8, dmg: this.dg(m, 13), vie: 2.6 }); this.fx('crache', m.x, m.y); if (m.nb <= 0) { m.s = 'va'; m.cd = 1.7; } } return; }
    if (o.vue && o.d < 460) { m.a += borne(angDiff(m.a, o.A), -dt * 7, dt * 7); if (m.cd <= 0) return o.prep(.42); if (o.d < 210) { m.x -= Math.cos(o.A) * o.v * dt; m.y -= Math.sin(o.A) * o.v * dt; } else if (o.d > 330) this.aller(m, o.c.x, o.c.y, o.v, dt); else { const s = m.id % 2 ? 1 : -1; m.x += Math.cos(o.A + 1.57 * s) * o.v * .6 * dt; m.y += Math.sin(o.A + 1.57 * s) * o.v * .6 * dt; } } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_boutefeu(m, dt, o) { if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { this.tuerSec(m); this.fx('mort', m.x, m.y, { m: m.k, r: m.r }); } return; } if (o.vue && o.d < 78) { o.prep(.68); this.danger({ x: m.x, y: m.y, r: 96, t: .67, dmg: this.dg(m, 34), k: 'explo', mo: 70 * (this.mode === 'infini' ? this.kPv : 1 + .15 * this.force), casse: 1, m: m.id }); return; } this.aller(m, o.c.x, o.c.y, o.v, dt); },
  ia_ombre(m, dt, o) {
    const e = (m.tE = (m.tE || 0) - dt) > 0 ? m.ecl : (m.tE = .15, m.ecl = this.eclaire(m.x, m.y)); m.fuitL = e;
    if (e) { m.s = 'va'; m.fr = 0; m.pv -= m.pvm * .1 * dt; if (m.pv <= 0) return this.tuer(m, null); const l = this.lampe(m.x, m.y), a = Math.atan2(m.y - l.y, m.x - l.x); m.a = a; m.x += Math.cos(a) * m.v * .9 * dt; m.y += Math.sin(a) * m.v * .9 * dt; m.cd = Math.max(m.cd, .3); return; }
    if (!this.elan(m, dt, o, { porte: 200, prep: .34, v: 720, dur: .28, dmg: 20, repos: .45 })) { if (this.eclaire(o.c.x, o.c.y) && o.vue) { m.a = o.A; const s = m.id % 2 ? 1 : -1; if (o.d > 380) this.aller(m, o.c.x, o.c.y, o.v, dt); else { m.x += Math.cos(o.A + 1.57 * s) * o.v * .5 * dt; m.y += Math.sin(o.A + 1.57 * s) * o.v * .5 * dt; } } else this.aller(m, o.c.x, o.c.y, o.v, dt); }
  },
  ia_statue(m, dt, o) {
    let vu = false; for (const p of this.j) if (!p.tombe) { const d = dist(p.x, p.y, m.x, m.y); if (d < 700 && Math.abs(angDiff(p.a, Math.atan2(m.y - p.y, m.x - p.x))) < 1.05 && this.L.vue(p.x, p.y, m.x, m.y)) { vu = true; break; } }
    m.fige = vu; if (vu) { m.fr = 0; return; } if (m.fr === 0) m.nf++; m.fr = o.d < 90 ? this.dg(m, 30) : 0; this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_brute(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.typ === 1 && m.t > .28) { m.a += borne(angDiff(m.a, o.A), -dt * 5, dt * 5); } if (m.t <= 0) { if (m.typ === 1) { m.s = 'fr'; m.t = 1.3; m.fr = this.dg(m, 32); m.nf++; } else { m.s = 'va'; m.cd = 1; } } return; }
    if (m.s === 'fr') { m.t -= dt; m.x += Math.cos(m.a) * 660 * dt; m.y += Math.sin(m.a) * 660 * dt; m.surMur = () => { const r = this.L.rayon(m.x, m.y, Math.cos(m.a), Math.sin(m.a), 60); if (r.f) { this.casser(m.x, m.y, m.r + 12); m.s = 'va'; m.fr = 0; m.eto = 1.7; m.cd = 1; this.fx('choc', m.x, m.y); } }; if (m.t <= 0) { m.s = 'va'; m.fr = 0; m.cd = 1.2; m.surMur = null; } return; }
    m.surMur = null; if (o.vue && m.cd <= 0) { if (o.d < 105) { this.danger({ x: m.x, y: m.y, r: 108, t: .62, dmg: this.dg(m, 28), k: 'choc', m: m.id }); return o.prep(.64, { typ: 0 }); } if (o.d < 520) { m.a = o.A; return o.prep(.72, { typ: 1 }); } } this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_tisseuse(m, dt, o) {
    m.cd2 = (m.cd2 || 0) - dt; if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 1.2; } return; }
    if (o.vue && o.d < 340 && m.cd2 <= 0 && this.toiles.length < 14) { m.cd2 = 3.4; this.toiles.push({ id: this.nid++, x: o.c.x + (o.c.vx || 0) * .4, y: o.c.y + (o.c.vy || 0) * .4, r: 66, t: 9 }); this.fx('toile', o.c.x, o.c.y); }
    if (o.vue && o.d < 230 && m.cd <= 0) { const n = 4; for (let i = 0; i < n; i++) { const a = o.A + (i - 1.5) * .5; const l = Math.min(o.d, 230) * (i === 1 || i === 2 ? 1 : .8); this.danger({ x: m.x + Math.cos(a) * l, y: m.y + Math.sin(a) * l, r: 32, t: .55 + i * .1, dmg: this.dg(m, 15), k: 'patte', m: m.id }); } m.a = o.A; return o.prep(.8); }
    if (o.vue && o.d < 150) { m.a = o.A; m.x -= Math.cos(o.A) * o.v * .7 * dt; m.y -= Math.sin(o.A) * o.v * .7 * dt; } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_oeil(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 2.3; } return; }
    if (o.vue && o.d < 720) { m.a += borne(angDiff(m.a, o.A), -dt * 4, dt * 4); if (m.cd <= 0) { m.a = o.A; const r = this.L.rayon(m.x, m.y, Math.cos(m.a), Math.sin(m.a), 1500); this.danger({ f: 'r', x: m.x, y: m.y, a: m.a, l: r.d, w: 30, t: .85, d: .22, dmg: this.dg(m, 26), k: 'rayon', libre: 1, m: m.id }); return o.prep(1.05); } if (o.d > 420) this.aller(m, o.c.x, o.c.y, o.v, dt); } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_voleur(m, dt, o) {
    if (m.fuit > 0) { m.fuit -= dt; if (m.fuit <= 0) { this.fx('dispar', m.x, m.y); return this.tuerSec(m); } if ((m.tF = (m.tF || 0) - dt) <= 0) { m.tF = .9; const D = this.fluxDe(o.c), L = this.L; let b = null, bn = -1; for (let k = 0; k < 14; k++) { const i = this.hz.ent(0, D.length - 1); if (D[i] < 9999 && D[i] > bn) { bn = D[i]; b = i; } } m.but = b === null ? null : { x: centre(b % L.n), y: centre(Math.floor(b / L.n)) }; } if (m.but) this.aller(m, m.but.x, m.but.y, o.v * .92, dt); return; }
    const l = this.lant.g ? this.lant : o.c; m.fr = o.d < 60 ? this.dg(m, 6) : 0; if (dist(m.x, m.y, l.x, l.y) < m.r + 18) { this.vole(m, o.c); return; } this.aller(m, l.x, l.y, o.v, dt);
  },
  ia_chaman(m, dt, o) {
    m.cd2 = (m.cd2 || 1) - dt; if (m.cd2 <= 0) { m.cd2 = 4; let n = 0; for (const q of this.mo) if (q !== m && !q.dort && dist(q.x, q.y, m.x, m.y) < 270 && q.k !== 'veilleur') { q.prot = Math.max(q.prot, q.pvm * (MONSTRES[q.k].boss ? .05 : .45)); n++; } if (n) this.fx('protege', m.x, m.y); }
    if (m.s === 'prep') { m.t -= dt; m.a = o.A; if (m.t <= 0) { m.s = 'va'; m.cd = 2.6; this.tir({ x: m.x, y: m.y, vx: Math.cos(o.A) * 175, vy: Math.sin(o.A) * 175, r: 12, dmg: this.dg(m, 18), vie: 4.2, suit: o.c.lantC ? 0 : 1.5, k: 'orbe' }); this.fx('crache', m.x, m.y); } return; }
    if (o.vue) { m.a = o.A; if (m.cd <= 0 && o.d < 520) return o.prep(.5); if (o.d < 270) { m.x -= Math.cos(o.A) * o.v * dt; m.y -= Math.sin(o.A) * o.v * dt; } else if (o.d > 420) this.aller(m, o.c.x, o.c.y, o.v, dt); } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_veilleur(m, dt, o) { m.vT = (m.vT || 0) + dt; m.fr = 34 * this.D.dmg * (this.mode === 'infini' ? this.kDg : 1); m.cn = (m.cn || 0) + dt; if (m.cn > 1.1) { m.cn = 0; m.nf++; }
    this.aller(m, o.c.x, o.c.y, Math.min(o.v + m.vT * 3.5, 335), dt); },

  /* ───── maîtres ───── enchaînement fixe, qui s'apprend ; plus rapide sous la moitié de la vie */
  boss(m, dt, o, suite) {
    const rage = m.pv < m.pvm / 2; if (rage && !m.rage) { m.rage = 1; this.fx('rage', m.x, m.y); this.tous({ t: 'msg', k: 'rage' }); }
    /* enragé : le sol explose aussi sous les pieds, impossible de rester sur place */
    if (m.rage && this.D.nb >= 1 && !(m.eto > 0) && (m.tP = (m.tP ?? 2) - dt) <= 0) { m.tP = 3.6; for (const p of this.vivants()) this.danger({ x: p.x + (p.vx || 0) * .3, y: p.y + (p.vy || 0) * .3, r: 54, t: .85, dmg: this.dg(m, 18), k: 'ombre', m: m.id, libre: 1 }); }
    if (m.att) { m.t -= dt; if (m.att.p) m.att.p(dt); if (m.t <= 0) { const f = m.att.f; m.att = null; m.cd = rage ? .55 : .95; m.fr = 0; m.s = 'va'; if (f) f(); } return; }
    if (m.cd <= 0 && (o.vue || m.cd < -3)) { m.pas = ((m.pas ?? -1) + 1) % suite.length; suite[m.pas](rage); return; }
    if (dm(m, o.c.x, o.c.y) > m.r + 80) this.aller(m, o.c.x, o.c.y, o.v, dt); else m.a += borne(angDiff(m.a, o.A), -dt * 6, dt * 6);
  },
  ia_minotaure(m, dt, o) {
    const charge = n => () => { m.s = 'prep'; m.t = m.t0 = m.rage ? .5 : .68; m.typ = 1; m.att = { p: q => { if (m.t > .2) m.a += borne(angDiff(m.a, o.A), -q * 6, q * 6); }, f: () => { m.s = 'fr'; m.t = 1.1; m.fr = this.dg(m, 34); m.nf++; let fini = false; m.att = { p: q => { if (fini) return; m.x += Math.cos(m.a) * 760 * q; m.y += Math.sin(m.a) * 760 * q; const r = this.L.rayon(m.x, m.y, Math.cos(m.a), Math.sin(m.a), m.r + 8); if (r.f) { fini = true; this.casser(m.x, m.y, m.r + 14); this.fx('choc', m.x, m.y); m.fr = 0; m.t = 0; } }, f: () => { if (n > 1 && m.rage) charge(n - 1)(); else if (fini) m.eto = 1.1; } }; } }; };
    const coup = () => { m.s = 'prep'; m.t = m.t0 = .7; m.typ = 0; const R = [[0, 120], [105, 210], [195, 300]]; for (let i = 0; i < (m.rage ? 3 : 2); i++) this.danger({ x: m.x, y: m.y, r0: R[i][0], r: R[i][1], t: .68 + i * .42, dmg: this.dg(m, 30), k: 'choc', m: m.id }); m.att = { f: null }; };
    const appel = () => { m.s = 'prep'; m.t = m.t0 = .6; m.typ = 0; this.fx('rage', m.x, m.y); m.att = { f: () => { for (let i = 0; i < 2 + this.nb; i++) { const a = this.hz.n() * TAU; this.creer('rampant', m.x + Math.cos(a) * 70, m.y + Math.sin(a) * 70, { chasse: 1, cd: 1 }); } } }; };
    this.boss(m, dt, o, [charge(2), coup, charge(3), coup, appel]);
  },
  ia_matriarche(m, dt, o) {
    const toiles = () => { m.s = 'prep'; m.t = m.t0 = .5; m.att = { f: () => { for (const p of this.vivants()) for (let i = 0; i < 2; i++) this.toiles.push({ id: this.nid++, x: p.x + this.hz.entre(-90, 90) * i, y: p.y + this.hz.entre(-90, 90) * i, r: 70, t: 7 }); this.fx('toile', o.c.x, o.c.y); } }; };
    const bond = n => () => { const c = o.c, q = { x: c.x + (c.vx || 0) * .25, y: c.y + (c.vy || 0) * .25 }; this.L.pousse(q, m.r); const T = m.rage ? .62 : .8, x0 = m.x, y0 = m.y; if (!this.L.vue(m.x, m.y, q.x, q.y)) { m.cd = .3; return; } this.danger({ x: q.x, y: q.y, r: 118, t: T, fixe: 1, dmg: this.dg(m, 30), k: 'choc', m: m.id }); m.s = 'saut'; m.t = m.t0 = T; m.a = Math.atan2(q.y - y0, q.x - x0); m.att = { p: () => { const f = borne(1 - m.t / T, 0, 1); m.x = x0 + (q.x - x0) * f; m.y = y0 + (q.y - y0) * f; }, f: () => { if (n > 1) bond(n - 1)(); } }; };
    const eventail = () => { m.s = 'prep'; m.t = m.t0 = .5; m.a = o.A; m.att = { f: () => { const n = m.rage ? 9 : 7; for (let i = 0; i < n; i++) { const a = m.a + (i - (n - 1) / 2) * .2; this.tir({ x: m.x + Math.cos(a) * 30, y: m.y + Math.sin(a) * 30, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 9, dmg: this.dg(m, 16), vie: 3 }); } this.fx('crache', m.x, m.y); } }; };
    const oeufs = () => { m.s = 'prep'; m.t = m.t0 = .5; m.att = { f: () => { for (let i = 0; i < 2 + (this.nb > 2 ? 1 : 0); i++) { const a = this.hz.n() * TAU; this.creer('oeuf', m.x + Math.cos(a) * 95, m.y + Math.sin(a) * 95); } } }; };
    this.boss(m, dt, o, [toiles, bond(1), eventail, bond(2), oeufs, eventail]);
  },
  ia_eteigneur(m, dt, o) {
    const eventail = k => () => { m.s = 'prep'; m.t = m.t0 = .5; m.att = { f: () => { const n = 14, d = k * Math.PI / n; for (let i = 0; i < n; i++) { const a = o.A + d + i * TAU / n; this.tir({ x: m.x, y: m.y, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, r: 10, dmg: this.dg(m, 17), vie: 4, k: 'orbe' }); } this.fx('crache', m.x, m.y); if (m.rage && k === 0) eventail(1)(); } }; };
    const souffle = () => { m.s = 'prep'; m.t = m.t0 = .7; m.att = { f: () => { this.souffle = 5; this.fx('souffle', m.x, m.y); this.tous({ t: 'msg', k: 'souffle' }); this.saute(m, o.c); } }; };
    const croix = () => { m.s = 'prep'; m.t = m.t0 = .95; const n = m.rage ? 6 : 4; for (let i = 0; i < n; i++) { const a = o.A + i * TAU / n, r = this.L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 520); this.danger({ f: 'r', x: m.x, y: m.y, a, l: r.d, w: 34, t: .85, d: .25, dmg: this.dg(m, 28), k: 'rayon', libre: 1, m: m.id }); } m.att = { f: null }; };
    const traque = () => { m.s = 'prep'; m.t = m.t0 = 1.3; for (const p of this.vivants()) for (let i = 0; i < 4; i++) this.plus.push({ t: .05 + i * .3, f: () => this.danger({ x: p.x, y: p.y, r: 58, t: .6, dmg: this.dg(m, 24), k: 'ombre', m: m.id, libre: 1 }) }); m.att = { f: () => this.saute(m, o.c) }; };
    this.boss(m, dt, o, [eventail(0), croix, souffle, traque, croix]);
  },
  saute(m, c) { for (let k = 0; k < 20; k++) { const a = this.hz.n() * TAU, d = this.hz.entre(170, 300), x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d; if (!this.L.solide(tuile(x), tuile(y)) && this.L.vue(c.x, c.y, x, y)) { this.fx('dispar', m.x, m.y); m.x = x; m.y = y; this.L.pousse(m, m.r); this.fx('dispar', m.x, m.y); return; } } },
});
