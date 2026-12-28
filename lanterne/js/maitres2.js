/* Version 17 : sept maîtres très différents (géants enterrés, briseurs de murs, longs corps…) et dix nouveaux monstres */
'use strict';
const roc = { boss: 1, pts: 400, prof: 99 };
Object.assign(MONSTRES, {
  titan: { nom: 'Le Titan enseveli', ...roc, r: 64, pv: 1350, v: 0, dmg: 32, c: '#a89878', desc: 'Un géant sous la terre. On ne voit que sa tête… et ses mains.', parade: 'Ses mains tombent là où tu es. Quand il plonge, cours : il ressort sous tes pieds.' },
  broyeur: { nom: 'Le Broyeur', ...roc, r: 40, pv: 1350, v: 96, dmg: 34, c: '#8c8478', desc: 'Charge à travers les murs et change le labyrinthe.', parade: 'Attire-le vers un pilier ou le bord de l’étage : il s’y assomme.' },
  serpent: { nom: 'Le Léviathan', ...roc, r: 34, pv: 1300, v: 175, dmg: 26, c: '#3fa08c', desc: 'Un corps immense, qui s’enroule autour de toi.', parade: 'Quand il t’encercle, traverse son corps avec une esquive.' },
  kraken: { nom: 'Le Kraken', ...roc, r: 42, pv: 1300, v: 62, dmg: 28, c: '#a04a78', desc: 'Ses tentacules percent le sol, loin de lui.', parade: 'Sors de la bande sur le côté. Il est lent : reste près de lui.' },
  dragon: { nom: 'Le Dragon', ...roc, r: 40, pv: 1300, v: 104, dmg: 30, c: '#c8503a', desc: 'Crache un cône de feu, puis s’envole par-dessus les murs.', parade: 'Contourne la flamme : elle part de sa gueule et s’élargit.' },
  scorpion: { nom: 'Le Scorpion noir', ...roc, r: 38, pv: 1250, v: 118, dmg: 28, c: '#6a5a86', desc: 'Deux pinces devant, un dard qui pique très loin.', parade: 'Les pinces frappent l’une après l’autre : passe du côté qui vient de frapper.' },
  cavalier: { nom: 'Le Cavalier sans tête', ...roc, r: 36, pv: 1250, v: 150, dmg: 28, c: '#5a6a90', desc: 'Galope d’un mur à l’autre et laisse une traînée de feu.', parade: 'Compte ses rebonds : il s’arrête après le dernier.' },
  scarabee: { nom: 'Scarabée', r: 22, pv: 95, v: 84, dmg: 20, pts: 24, c: '#4a78b0', prof: 4, desc: 'Fait rouler un rocher qui rebondit sur les murs.', parade: 'Le rocher va lentement : regarde où il va rebondir.' },
  loup: { nom: 'Loup des caves', r: 17, pv: 58, v: 212, dmg: 17, pts: 20, c: '#8c94a8', prof: 3, desc: 'Tourne autour de toi, puis bondit sur ton côté.', parade: 'Il montre les crocs avant de bondir : esquive vers lui.' },
  archer: { nom: 'Archer', r: 17, pv: 66, v: 112, dmg: 18, pts: 26, c: '#6aa05a', prof: 5, desc: 'Fait pleuvoir ses flèches autour de toi.', parade: 'Ne t’arrête pas : les trois cercles tombent l’un après l’autre.' },
  pantin: { nom: 'Pantin', r: 18, pv: 74, v: 142, dmg: 19, pts: 26, c: '#c89a6a', prof: 6, desc: 'Se relève une fois après sa mort.', parade: 'Frappe-le encore pendant qu’il est par terre.' },
  crabe: { nom: 'Crabe de pierre', r: 26, pv: 130, v: 150, dmg: 24, pts: 30, c: '#c86a4a', prof: 7, desc: 'Court de côté. Ses deux pinces claquent devant lui.', parade: 'Reste dans son dos : ses pinces n’y vont pas.' },
  salamandre: { nom: 'Salamandre', r: 18, pv: 76, v: 168, dmg: 18, pts: 28, c: '#e8803a', prof: 8, desc: 'Laisse des flammes partout où elle passe.', parade: 'Ne la suis pas : attends-la.' },
  hurleuse: { nom: 'Hurleuse', r: 18, pv: 80, v: 120, dmg: 24, pts: 30, c: '#b0a0d8', prof: 9, desc: 'Son cri remplit tout le couloir, puis elle disparaît.', parade: 'Passe sur le côté, ou cache-toi derrière un mur.' },
  totem: { nom: 'Totem', r: 22, pv: 140, v: 0, dmg: 16, pts: 34, c: '#b8784a', prof: 11, desc: 'Protège et soigne tous les monstres autour de lui.', parade: 'Détruis-le en premier.' },
  ballon: { nom: 'Ballon piégé', r: 24, pv: 70, v: 88, dmg: 26, pts: 30, c: '#d86a5a', prof: 13, desc: 'Vole par-dessus les murs et lâche des bombes.', parade: 'Il explose en mourant : abats-le de loin.' },
  cryomage: { nom: 'Mage de glace', r: 18, pv: 92, v: 100, dmg: 23, pts: 36, c: '#78c4f0', prof: 15, desc: 'Fait jaillir une rangée de pics, d’un bout à l’autre.', parade: 'Traverse la rangée là où elle a déjà frappé.' },
});
const BOSS2 = ['titan', 'broyeur', 'serpent', 'kraken', 'dragon', 'scorpion', 'cavalier']; BOSS.push(...BOSS2);
Object.assign(BONDS, { loup: 215, pantin: 165, salamandre: 170 });
TRAINS.serpent = { n: 15, e: .62, r: u => 1 - .1 * Math.sin(u * 3) - .62 * u * u };
for (const [l, o] of Object.entries({ crypte: { loup: 3, pantin: 2, archer: 2 }, racines: { loup: 5, scarabee: 4, archer: 3 }, inonde: { crabe: 5 }, forge: { salamandre: 5, ballon: 2, pantin: 2 }, cristal: { cryomage: 3, scarabee: 3 }, horloge: { pantin: 5, ballon: 3 }, nuit: { hurleuse: 5, loup: 4 }, arsenal: { archer: 5, ballon: 3, totem: 2 }, ossuaire: { hurleuse: 3, totem: 2, pantin: 2 }, glacier: { cryomage: 5, loup: 4 }, ruche: { scarabee: 5 }, marais: { crabe: 3, salamandre: 2, totem: 2 }, biblio: { cryomage: 3, hurleuse: 3 }, palais: { archer: 4, totem: 3 }, abysse: { hurleuse: 4, cryomage: 2 }, jardin: { loup: 4, scarabee: 3 }, temple: { totem: 5, archer: 3 }, corail: { crabe: 6 }, champi: { salamandre: 3, scarabee: 3 }, cerisier: { archer: 4, pantin: 3 } })) if (LIEUX[l] && LIEUX[l].p) Object.assign(LIEUX[l].p, o);

Object.assign(Monde.prototype, {
  /* annonce un coup : posture pendant t, puis f */
  pose(m, t, f = null, typ = 0) { m.s = 'prep'; m.t = m.t0 = t; m.typ = typ; m.att = { f }; },
  /* passe sous la terre, suit sa proie, puis ressort sous ses pieds */
  dessous(m, o, R, apres) {
    m.nt = 1; m.s = 'sous'; this.fx('terre', m.x, m.y); m.t = m.t0 = m.rage ? 1.75 : 2.1; let vise = 0;
    m.att = { p: dt => { if (!vise) { const c = m.cib || o.c, d = dist(m.x, m.y, c.x, c.y) || 1, v = Math.min(d, 420 * dt); m.x += (c.x - m.x) / d * v; m.y += (c.y - m.y) / d * v; if (Math.floor(m.t * 5) !== m.tT) { m.tT = Math.floor(m.t * 5); this.fx('terre', m.x, m.y); } if (m.t < 1.02) { vise = 1; if (d > 40) { m.x = c.x; m.y = c.y; } this.L.pousse(m, m.r); this.danger({ x: m.x, y: m.y, r: R, t: 1, fixe: 1, dmg: this.dg(m, MONSTRES[m.k].dmg), k: 'choc', libre: 1, m: m.id }); } } }, f: () => { m.nt = 0; this.fx('terre', m.x, m.y); this.fx('choc', m.x, m.y); if (apres) apres(); } };
  },
  gerbe(m, n, v, r, dmg, x = {}) { const a0 = this.hz.n() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; this.tir({ x: m.x + Math.cos(a) * m.r * .8, y: m.y + Math.sin(a) * m.r * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r, dmg: this.dg(m, dmg), vie: 3.4, ...x }); } this.fx('crache', m.x, m.y); },
  /* ───── le Titan : il ne marche pas, il sort de terre ───── */
  ia_titan(m, dt, o) {
    const plus = this.suite(m), L = this.L, D = MONSTRES.titan.dmg;
    const mains = () => { const n = m.rage ? 4 : 3; this.pose(m, .5 + n * .5); m.a = o.A; for (const p of this.vivants()) for (let i = 0; i < n; i++) plus(.03 + i * .5, () => { if (p.tombe) return; const a = i * 2.4; this.danger({ x: p.x + (p.vx || 0) * .22 + Math.cos(a) * (i % 2 ? 60 : 0), y: p.y + (p.vy || 0) * .22 + Math.sin(a) * (i % 2 ? 60 : 0), r: 88, a: o.A + (i % 2 ? .3 : -.3), t: .85, d: .3, dmg: this.dg(m, D), k: 'main', libre: 1, m: m.id }); }); };
    const souffle = () => { const s = this.hz.chance(.5) ? 1 : -1, n = m.rage ? 13 : 10, a0 = o.A - s * n * .075; this.pose(m, .75 + n * .13); for (let i = 0; i < n; i++) plus(.03 + i * .13, () => { const a = a0 + s * i * .16, r = L.rayon(m.x, m.y, Math.cos(a), Math.sin(a), 620); m.a = a; this.danger({ f: 'r', x: m.x, y: m.y, a, l: r.d, w: 78, t: .75, d: .14, dmg: this.dg(m, 24), k: 'rayon', libre: 1, m: m.id }); }); };
    const pierres = () => this.pose(m, .7, () => { this.gerbe(m, m.rage ? 13 : 10, 215, 14, 17, { k: 'rocher', reb: 1 }); });
    const plonge = () => this.dessous(m, o, m.r * 1.5, () => { if (m.rage) this.gerbe(m, 9, 230, 13, 16, { k: 'rocher' }); });
    if (!m.att && m.cd <= .2 && (o.d > 430 || !o.vue)) { m.cd = 1; return plonge(); }
    this.boss(m, dt, o, [mains, souffle, plonge, pierres, mains, plonge]);
  },
  /* ───── le Broyeur : ses charges ouvrent de vrais passages ───── */
  ia_broyeur(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    const charge = n => () => { this.pose(m, m.rage ? .58 : .76, () => {
      m.s = 'fr'; m.t = 1.25; m.fr = this.dg(m, 34); m.nf++; let fini = 0, cas = 0; const c = Math.cos(m.a), s = Math.sin(m.a); m.att = { p: q => {
        if (fini) return; const x0 = m.x, y0 = m.y, av = avantM(m); m.x += c * 640 * q; m.y += s * 640 * q; const r = L.rayon(x0, y0, c, s, av + 26); if (r.d < av + 24) { if (this.percer(x0 + c * (av + 12), y0 + s * (av + 12), m.r * 1.15)) { cas++; this.fx('choc', x0 + c * av, y0 + s * av); if (cas === 1) this.gerbe({ ...m, x: x0, y: y0 }, 6, 200, 11, 14, { k: 'rocher' }); } else if (r.d < av * .72) { fini = 1; m.x = x0; m.y = y0; m.t = 0; m.fr = 0; this.fx('choc', m.x + c * av, m.y + s * av); } }
      }, f: () => { if (n > 1) charge(n - 1)(); else if (fini) m.eto = 1.5; } };
    }, 1); m.att.p = q => { if (m.t > .24) m.a += borne(angDiff(m.a, o.A), -q * 5, q * 5); }; };
    const failles = () => { const n = m.rage ? 5 : 3; this.pose(m, 1.15); m.a = o.A; for (let k = 0; k < n; k++) for (let i = 0; i < 5; i++) { const a = o.A + (k - (n - 1) / 2) * .52, d = 96 + i * 78; this.danger({ x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d, r: 40, t: .72 + i * .12, dmg: this.dg(m, 28), k: 'choc', m: m.id }); } };
    const voute = () => { this.pose(m, 1.3); this.fx('rage', m.x, m.y); for (const p of this.vivants()) for (let i = 0; i < (m.rage ? 7 : 5); i++) plus(.05 + i * .17, () => { const a = this.hz.n() * TAU, d = i % 2 ? this.hz.entre(60, 140) : 0; this.danger({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 56, t: .82, dmg: this.dg(m, 22), k: 'choc', libre: 1, m: m.id }); }); };
    if (!m.att && m.cd <= 0 && !o.vue && o.d < 700) { m.cd = 0; return charge(1)(); }
    this.boss(m, dt, o, [charge(1), failles, charge(2), voute]);
  },
  /* ───── le Léviathan : il bouge tout le temps, et son corps est un mur ───── */
  ia_serpent(m, dt, o) {
    const plus = this.suite(m), glisse = (x, y, v, q, w = 3.4) => { const a = Math.atan2(y - m.y, x - m.x); m.a += borne(angDiff(m.a, a), -q * w, q * w); m.x += Math.cos(m.a) * v * q; m.y += Math.sin(m.a) * v * q; };
    const fente = n => () => { this.pose(m, m.rage ? .46 : .58, () => { m.s = 'fr'; m.t = .55; m.fr = this.dg(m, 26); m.nf++; m.att = { p: q => { m.x += Math.cos(m.a) * 760 * q; m.y += Math.sin(m.a) * 760 * q; }, f: () => { if (n > 1) fente(n - 1)(); } }; }, 1); m.att.p = q => { m.a += borne(angDiff(m.a, o.A), -q * 7, q * 7); }; };
    const enroule = () => { const c = m.cib || o.c, X = c.x, Y = c.y, s = this.hz.chance(.5) ? 1 : -1; m.s = 'tour'; m.t = m.t0 = 2.7; m.att = { p: q => { const a = Math.atan2(m.y - Y, m.x - X) + s * .55; glisse(X + Math.cos(a) * 165, Y + Math.sin(a) * 165, 470, q, 9); if (!m.boa && m.t < 1.4) { m.boa = 1; this.danger({ x: X, y: Y, r: 150, t: 1.35, d: .25, fixe: 1, dmg: this.dg(m, 34), k: 'choc', libre: 1, m: m.id }); } }, f: () => { m.boa = 0; } }; };
    const venin = () => { m.s = 'tour'; m.t = m.t0 = 1.3; m.att = { p: q => glisse(o.c.x + Math.cos(m.ph) * 160, o.c.y + Math.sin(m.ph) * 160, m.v, q), f: null }; for (let i = 1; i < 14; i += m.rage ? 2 : 3) plus(.35 + i * .05, () => { const p = m.tr && m.tr[i], a = p && Math.atan2(m.tr[i - 1].y - p.y, m.tr[i - 1].x - p.x); if (p) for (const s of [-1, 1]) this.tir({ x: p.x + Math.cos(a + s * 1.57) * p.r, y: p.y + Math.sin(a + s * 1.57) * p.r, vx: Math.cos(a + s * 1.57) * 215, vy: Math.sin(a + s * 1.57) * 215, r: 9, dmg: this.dg(m, 15), vie: 3 }); }); };
    const remous = () => { this.pose(m, 1); if (m.tr) m.tr.forEach((p, i) => { if (i % 2 === 0) this.danger({ x: p.x, y: p.y, r: 74, t: .55 + i * .045, dmg: this.dg(m, 24), k: 'choc', m: m.id }); }); };
    if (!m.att && m.cd > 0) { if (o.vue && o.d < 380) { const a = Math.atan2(m.y - o.c.y, m.x - o.c.x) + (m.id % 2 ? .7 : -.7); return glisse(o.c.x + Math.cos(a) * 215, o.c.y + Math.sin(a) * 215, m.v, dt); } return this.aller(m, o.c.x, o.c.y, o.v, dt); }
    this.boss(m, dt, o, [fente(1), venin, enroule, fente(2), remous]);
  },
  /* ───── le Kraken : lent, mais ses tentacules sont partout ───── */
  ia_kraken(m, dt, o) {
    const plus = this.suite(m), T = (x, y, a, t = .85) => this.danger({ f: 'r', x: x - Math.cos(a) * 185, y: y - Math.sin(a) * 185, a, l: 370, w: 58, t, d: .34, dmg: this.dg(m, 27), k: 'tentacule', libre: 1, m: m.id });
    const fouets = () => { const n = m.rage ? 5 : 4; this.pose(m, .6 + n * .36); for (const p of this.vivants()) { const a0 = this.hz.n() * TAU; for (let i = 0; i < n; i++) plus(.03 + i * .36, () => { if (!p.tombe) T(p.x + (p.vx || 0) * .2, p.y + (p.vy || 0) * .2, a0 + i * 1.1); }); } };
    const cage = () => { this.pose(m, 1.75); for (const p of this.vivants()) { const a = this.hz.n() * TAU, x = p.x, y = p.y, c = Math.cos(a), s = Math.sin(a); for (const q of [-1, 1]) { T(x - s * 78 * q, y + c * 78 * q, a, .75); T(x + c * 78 * q, y + s * 78 * q, a + 1.57, .95); } plus(.8, () => T(x, y, a + .78, .8)); if (m.rage) plus(1.05, () => T(x, y, a - .78, .8)); } };
    const encre = () => this.pose(m, .6, () => { this.gerbe(m, m.rage ? 16 : 12, 210, 11, 16, { k: 'orbe' }); this.souffle = 4; this.fx('souffle', m.x, m.y); for (const p of this.vivants()) this.toiles.push({ id: this.nid++, x: p.x, y: p.y, r: 72, t: 6 }); });
    const remous = () => { this.pose(m, 1.6); const R = [[250, 370], [140, 262], [0, 152]]; R.forEach(([a, b], i) => this.danger({ x: m.x, y: m.y, r0: a, r: b, t: .75 + i * .42, dmg: this.dg(m, 28), k: 'choc', m: m.id })); };
    this.boss(m, dt, o, [fouets, encre, cage, remous, fouets]);
  },
  /* ───── le Dragon ───── */
  ia_dragon(m, dt, o) {
    const plus = this.suite(m);
    const cone = n => () => { this.pose(m, .5 + n * .62); for (let q = 0; q < n; q++) plus(.02 + q * .6, () => { const a = q ? Math.atan2(o.c.y - m.y, o.c.x - m.x) : o.A; m.a = a; const x = m.x + Math.cos(a) * m.r * 1.3, y = m.y + Math.sin(a) * m.r * 1.3; for (let i = 0; i < 5; i++) { const d = 40 + i * 74, r = 30 + i * 15; this.danger({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r, t: .64 + i * .06, d: .35, dmg: this.dg(m, 27), k: 'feu', m: m.id }); } }); };
    const vol = n => () => { const c = m.cib || o.c, q = { x: c.x + (c.vx || 0) * .3, y: c.y + (c.vy || 0) * .3 }; this.L.pousse(q, m.r); const T = m.rage ? .95 : 1.15, x0 = m.x, y0 = m.y, l = dist(x0, y0, q.x, q.y); this.danger({ x: q.x, y: q.y, r: 112, t: T, fixe: 1, dmg: this.dg(m, 30), k: 'choc', libre: 1, m: m.id }); for (let d = 140; d < l - 90; d += 105) this.danger({ x: x0 + (q.x - x0) * d / l, y: y0 + (q.y - y0) * d / l, r: 48, t: T * d / l + .4, d: .3, dmg: this.dg(m, 20), k: 'feu', libre: 1, m: m.id }); m.s = 'saut'; m.passe = 1; m.t = m.t0 = T; m.a = Math.atan2(q.y - y0, q.x - x0); m.att = { p: () => { const f = borne(1 - m.t / T, 0, 1); m.x = x0 + (q.x - x0) * f; m.y = y0 + (q.y - y0) * f; }, f: () => { m.passe = 0; this.fx('choc', m.x, m.y); if (n > 1) vol(n - 1)(); } }; };
    const queue = () => { this.pose(m, 1.1); const a = m.a + Math.PI; for (let i = 0; i < 7; i++) { const b = a + (i - 3) * .52; this.danger({ x: m.x + Math.cos(b) * 118, y: m.y + Math.sin(b) * 118, r: 52, t: .6 + i * .06, dmg: this.dg(m, 24), k: 'patte', m: m.id }); } if (m.rage) this.danger({ x: m.x, y: m.y, r0: 160, r: 280, t: 1.15, dmg: this.dg(m, 24), k: 'choc', m: m.id }); };
    const braises = () => this.pose(m, .55, () => { const n = m.rage ? 11 : 8; for (let i = 0; i < n; i++) { const a = o.A + (i - (n - 1) / 2) * .17; this.tir({ x: m.x + Math.cos(m.a) * m.r * 1.3, y: m.y + Math.sin(m.a) * m.r * 1.3, vx: Math.cos(a) * (250 + i % 2 * 70), vy: Math.sin(a) * (250 + i % 2 * 70), r: 10, dmg: this.dg(m, 17), vie: 3, k: 'braise' }); } this.fx('crache', m.x, m.y); });
    if (!m.att && m.cd <= 0 && !o.vue) return vol(1)();
    this.boss(m, dt, o, [cone(1), vol(1), braises, cone(2), queue, vol(2)]);
  },
  /* ───── le Scorpion noir ───── */
  ia_scorpion(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    const pinces = () => { const n = m.rage ? 4 : 3, s0 = this.hz.chance(.5) ? 1 : -1; this.pose(m, .5 + n * .3); for (let i = 0; i < n; i++) plus(.02 + i * .3, () => { const s = i % 2 ? -s0 : s0, A = Math.atan2(o.c.y - m.y, o.c.x - m.x); m.a = A; this.danger({ x: m.x + Math.cos(A + s * .5) * 116, y: m.y + Math.sin(A + s * .5) * 116, r: 82, t: .62, dmg: this.dg(m, 28), k: 'patte', m: m.id }); }); };
    const dard = () => { const n = m.rage ? 5 : 3; this.pose(m, .5 + n * .4); for (let i = 0; i < n; i++) plus(.02 + i * .4, () => { const c = o.c, A = Math.atan2(c.y + (c.vy || 0) * .3 - m.y, c.x + (c.vx || 0) * .3 - m.x), r = L.rayon(m.x, m.y, Math.cos(A), Math.sin(A), 560); m.a = A; this.danger({ f: 'r', x: m.x, y: m.y, a: A, l: r.d, w: 36, t: .5, d: .16, dmg: this.dg(m, 26), k: 'rayon', m: m.id }); }); };
    const poison = () => this.pose(m, .55, () => { for (const p of this.vivants()) for (let i = 0; i < 3; i++) this.toiles.push({ id: this.nid++, x: p.x + this.hz.entre(-100, 100) * (i ? 1 : 0), y: p.y + this.hz.entre(-100, 100) * (i ? 1 : 0), r: 60, t: 6 }); this.gerbe(m, m.rage ? 14 : 10, 235, 9, 15); });
    const fouit = () => this.dessous(m, o, 104, () => { m.cd = .25; });
    this.boss(m, dt, o, [pinces, dard, fouit, pinces, poison, dard]);
  },
  /* ───── le Cavalier sans tête ───── */
  ia_cavalier(m, dt, o) {
    const plus = this.suite(m), L = this.L;
    const galop = () => { let reste = m.rage ? 4 : 3; const part = () => this.pose(m, reste === (m.rage ? 4 : 3) ? .62 : .3, () => { m.s = 'fr'; m.t = 1; m.fr = this.dg(m, 28); m.nf++; let l = 0; m.att = { p: q => { const c = Math.cos(m.a), s = Math.sin(m.a); m.x += c * 700 * q; m.y += s * 700 * q; l += 700 * q; if (l > 62) { l = 0; this.danger({ x: m.x - c * m.r * 1.6, y: m.y - s * m.r * 1.6, r: 30, t: .3, d: 1.5, dmg: this.dg(m, 16), k: 'feu', libre: 1, m: m.id }); } if (L.rayon(m.x, m.y, c, s, avantM(m) + 14).f) { this.fx('choc', m.x + c * avantM(m), m.y + s * avantM(m)); m.t = 0; } }, f: () => { if (--reste > 0) { m.a = Math.atan2(o.c.y - m.y, o.c.x - m.x); part(); } else m.eto = .9; } }; }, 1); part(); };
    const tete = () => this.pose(m, .55, () => { for (let i = 0; i < (m.rage ? 3 : 2); i++) { const a = o.A + (i - .5) * .7; this.tir({ x: m.x, y: m.y, vx: Math.cos(a) * 215, vy: Math.sin(a) * 215, r: 17, dmg: this.dg(m, 24), vie: 4.6, k: 'orbe', suit: 1.35 }); } this.fx('crache', m.x, m.y); });
    const lances = () => { const n = m.rage ? 3 : 2; this.pose(m, .5 + n * .6); for (let k = 0; k < n; k++) plus(.02 + k * .6, () => { const a = o.A + k * 1.57, c = Math.cos(a), s = Math.sin(a), P = o.c; for (let i = -2; i <= 2; i++) { const e = i * 92 + (k % 2 ? 46 : 0); this.danger({ f: 'r', x: P.x - c * 300 - s * e, y: P.y - s * 300 + c * e, a, l: 600, w: 34, t: .82, d: .16, dmg: this.dg(m, 24), k: 'rayon', libre: 1, m: m.id }); } }); };
    const cabre = () => { this.pose(m, .7); this.danger({ x: m.x + Math.cos(o.A) * 70, y: m.y + Math.sin(o.A) * 70, r: 96, t: .66, dmg: this.dg(m, 30), k: 'choc', m: m.id }); this.danger({ x: m.x + Math.cos(o.A) * 70, y: m.y + Math.sin(o.A) * 70, r0: 96, r: 190, t: 1.08, dmg: this.dg(m, 24), k: 'choc', m: m.id }); };
    this.boss(m, dt, o, [galop, tete, cabre, lances, galop, cabre]);
  },
  /* ───── nouveaux monstres ───── */
  ia_scarabee(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t > .15) m.a += borne(angDiff(m.a, o.A), -dt * 5, dt * 5); if (m.t <= 0) { m.s = 'va'; m.cd = 2.5; if (o.c.lantC) this.mord(m); else this.tir({ x: m.x + Math.cos(m.a) * m.r, y: m.y + Math.sin(m.a) * m.r, vx: Math.cos(m.a) * 265, vy: Math.sin(m.a) * 265, r: 17, dmg: this.dg(m, 20), vie: 4.2, reb: 3, k: 'rocher' }); this.fx('crache', m.x, m.y); } return; }
    if (o.vue && o.d < 440 && m.cd <= 0) { m.a = o.A; return o.prep(.6); } if (o.vue && o.d < 190) { m.a = o.A; m.x -= Math.cos(o.A) * o.v * .8 * dt; m.y -= Math.sin(o.A) * o.v * .8 * dt; } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_loup(m, dt, o) { if (!this.elan(m, dt, o, { porte: 210, prep: .4, v: 660, dur: .34, dmg: 17, repos: .5 })) { const s = m.id % 2 ? 1 : -1; if (o.vue && o.d < 290) this.aller(m, o.c.x + Math.cos(o.A + Math.PI + .9 * s) * 175, o.c.y + Math.sin(o.A + Math.PI + .9 * s) * 175, o.v, dt); else this.aller(m, o.c.x, o.c.y, o.v, dt); } },
  ia_archer(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 2.5; if (o.c.lantC) this.mord(m); } return; }
    if (o.vue) { m.a += borne(angDiff(m.a, o.A), -dt * 7, dt * 7); if (m.cd <= 0 && o.d < 520) { const X = o.c.x, Y = o.c.y, a = Math.atan2(o.c.vy || 0, o.c.vx || 0), v = Math.min(110, Math.hypot(o.c.vx || 0, o.c.vy || 0) * .36) || 46; for (let i = 0; i < 3; i++) this.danger({ x: X + Math.cos(a) * v * i, y: Y + Math.sin(a) * v * i, r: 50, t: .7 + i * .22, dmg: this.dg(m, 18), k: 'fleches', m: m.id, libre: 1 }); return o.prep(.9); } if (o.d < 250) { m.x -= Math.cos(o.A) * o.v * dt; m.y -= Math.sin(o.A) * o.v * dt; } else if (o.d > 400) this.aller(m, o.c.x, o.c.y, o.v, dt); } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_pantin(m, dt, o) { if (m.bas > 0) { m.bas -= dt; m.jg = 1 - m.bas / 2.6; m.fr = 0; if (m.bas <= 0) { m.jg = 0; m.pv = Math.round(m.pvm * .6); m.cd = .5; this.fx('protege', m.x, m.y); } return; } if (!this.elan(m, dt, o, { porte: 160, prep: .44, v: 560, dur: .3, dmg: 19, repos: .6 })) this.aller(m, o.c.x, o.c.y, o.v, dt); },
  ia_crabe(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'rec'; m.t = .7; m.cd = 1.4; if (o.c.lantC) this.mord(m); } return; } if (m.s === 'rec') { m.t -= dt; if (m.t <= 0) m.s = 'va'; return; }
    if (o.vue && o.d < 135 && m.cd <= 0) { m.a = o.A; for (const s of [-1, 1]) this.danger({ x: m.x + Math.cos(m.a + s * .42) * 66, y: m.y + Math.sin(m.a + s * .42) * 66, r: 46, t: .6 + (s > 0 ? .24 : 0), dmg: this.dg(m, 24), k: 'patte', m: m.id }); return o.prep(.86); }
    if (o.vue && o.d < 330) { m.a += borne(angDiff(m.a, o.A), -dt * 3.2, dt * 3.2); const s = Math.sin(m.ph * 1.7) > 0 ? 1 : -1; m.x += (Math.cos(m.a + 1.57 * s) * .8 + Math.cos(o.A) * .55) * o.v * dt; m.y += (Math.sin(m.a + 1.57 * s) * .8 + Math.sin(o.A) * .55) * o.v * dt; } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_salamandre(m, dt, o) {
    if ((m.tFl = (m.tFl || .3) - dt) <= 0 && o.d < 520) { m.tFl = .3; if (dist(m.x, m.y, m.fx || 0, m.fy || 0) > 34) { m.fx = m.x; m.fy = m.y; this.danger({ x: m.x, y: m.y, r: 26, t: .4, d: 1.6, dmg: this.dg(m, 11), k: 'feu', m: m.id }); } }
    if (!this.elan(m, dt, o, { porte: 165, prep: .44, v: 560, dur: .32, dmg: 18, repos: .5 })) { const s = m.id % 2 ? 1 : -1; if (o.vue && o.d < 260) this.aller(m, o.c.x + Math.cos(o.A + 1.9 * s) * 130, o.c.y + Math.sin(o.A + 1.9 * s) * 130, o.v, dt); else this.aller(m, o.c.x, o.c.y, o.v, dt); }
  },
  ia_hurleuse(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 2.4; if (o.c.lantC) this.mord(m); this.fx('souffle', m.x, m.y); this.saute(m, o.c); } return; }
    if (o.vue && o.d < 320 && m.cd <= 0) { m.a = o.A; const l = this.L.rayon(m.x, m.y, Math.cos(m.a), Math.sin(m.a), 370).d; this.danger({ f: 'r', x: m.x, y: m.y, a: m.a, l, w: 124, t: .78, d: .2, dmg: this.dg(m, 24), k: 'cri', m: m.id }); return o.prep(.8); }
    this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
  ia_totem(m, dt, o) {
    m.cd2 = (m.cd2 ?? 1.2) - dt; if (m.cd2 <= 0) { m.cd2 = 3; let n = 0; for (const q of this.mo) if (q !== m && !q.dort && q.k !== 'veilleur' && q.k !== 'totem' && dist(q.x, q.y, m.x, m.y) < 330) { const b = MONSTRES[q.k].boss; q.prot = Math.max(q.prot, q.pvm * (b ? .04 : .35)); if (!b) q.pv = Math.min(q.pvm, q.pv + q.pvm * .15); n++; } if (n) this.fx('protege', m.x, m.y); }
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 2.8; if (o.c.lantC && o.d < 200) this.mord(m); } return; } if (o.vue) m.a += borne(angDiff(m.a, o.A), -dt * 3, dt * 3);
    if (o.vue && o.d < 230 && m.cd <= 0) { this.danger({ x: m.x, y: m.y, r0: 62, r: 165, t: .8, dmg: this.dg(m, 16), k: 'choc', m: m.id }); return o.prep(.82); }
  },
  ia_ballon(m, dt, o) {
    m.passe = 1; if (m.s === 'prep') m.s = 'va'; const X = o.c.x + (o.c.vx || 0) * .3, Y = o.c.y + (o.c.vy || 0) * .3, a = Math.atan2(Y - m.y, X - m.x); m.a += borne(angDiff(m.a, a), -dt * 3, dt * 3); if (o.d < 900) { m.x += Math.cos(m.a) * o.v * dt; m.y += Math.sin(m.a) * o.v * dt; }
    if (m.cd <= 0 && o.d < 175) { m.cd = 1.5; if (o.c.lantC) this.mord(m); this.danger({ x: m.x + Math.cos(m.a) * 46, y: m.y + Math.sin(m.a) * 46, r: 74, t: .9, dmg: this.dg(m, 26), k: 'explo', libre: 1, casse: 1, m: m.id }); this.fx('crache', m.x, m.y); }
  },
  ia_cryomage(m, dt, o) {
    if (m.s === 'prep') { m.t -= dt; if (m.t <= 0) { m.s = 'va'; m.cd = 2.6; if (o.c.lantC) this.mord(m); } return; }
    if (o.vue) { m.a += borne(angDiff(m.a, o.A), -dt * 7, dt * 7); if (m.cd <= 0 && o.d < 480) { const s = this.hz.chance(.5) ? 1 : -1, a = o.A + 1.57 * s, X = o.c.x + (o.c.vx || 0) * .25, Y = o.c.y + (o.c.vy || 0) * .25; for (let i = -3; i <= 3; i++) this.danger({ x: X + Math.cos(a) * i * 66, y: Y + Math.sin(a) * i * 66, r: 38, t: .85 + i * .1, dmg: this.dg(m, 23), k: 'glace', m: m.id, libre: 1 }); return o.prep(.95); } if (o.d < 250) { m.x -= Math.cos(o.A) * o.v * dt; m.y -= Math.sin(o.A) * o.v * dt; } else if (o.d > 390) this.aller(m, o.c.x, o.c.y, o.v, dt); } else this.aller(m, o.c.x, o.c.y, o.v, dt);
  },
});
/* le Pantin tombe d'abord en morceaux ; le Ballon explose en mourant */
{ const tuer = Monde.prototype.tuer; Monde.prototype.tuer = function (m, p, o) { if (m.k === 'pantin' && !m.releve && this.mo.includes(m)) { m.releve = 1; m.bas = 2.6; m.pv = Math.round(m.pvm * .28); m.s = 'va'; m.fr = 0; m.ru = null; m.eto = 0; this.fx('bloc', m.x, m.y, { a: 0 }); return; } if (m.k === 'ballon' && this.mo.includes(m)) this.danger({ x: m.x, y: m.y, r: 88, t: .55, dmg: this.dg(m, 24), k: 'explo', mo: 60 * (this.mode === 'infini' ? this.kPv : 1 + .15 * this.force), libre: 1, casse: 1 }); return tuer.call(this, m, p, o || {}); }; }
/* des maîtres plus imposants : le corps et sa zone de contact grandissent ensemble */
for (const k in MONSTRES) if (MONSTRES[k].boss && MONSTRES[k].r <= 42) MONSTRES[k].r = Math.round(MONSTRES[k].r * 1.15);
