/* En ligne : l'hôte calcule le monde, chaque ami calcule son propre joueur.
   Deux voies par ami : « sûre » (événements, dans l'ordre) et « rapide » (positions, 20 fois par seconde). */
'use strict';
const PEERJS = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', PREFIXE = 'julgame-lanterne-';
const NOMS_M = Object.keys(MONSTRES), r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const Reseau = {
  role: null, amis: [], peer: null, code: '',
  charger() { return window.Peer ? Promise.resolve() : new Promise((ok, non) => { const s = document.createElement('script'); s.src = PEERJS; s.onload = () => ok(); s.onerror = () => non(new Error('Pas de connexion à Internet')); document.head.appendChild(s); }); },
  async creer() {
    await this.charger(); this.fermer(); const code = this.code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
    return new Promise((ok, non) => { const p = this.peer = new Peer(PREFIXE + code.toLowerCase()); this.role = 'hote'; p.on('open', () => ok(code)); p.on('error', e => { if (e.type === 'unavailable-id') this.creer().then(ok, non); else if (e.type !== 'peer-unavailable') non(e); }); p.on('disconnected', () => { try { p.reconnect(); } catch (e) { } });
      p.on('connection', cn => { cn.on('open', () => { const id = cn.metadata.id; if (cn.label === 'rapide') { const a = this.amis.find(q => q.id === id); if (a) a.rapide = cn; else (this.att = this.att || {})[id] = cn; } }); cn.on('data', d => { if (cn.label === 'rapide') { const a = this.amis.find(q => q.id === cn.metadata.id); if (a) { a.vuT = performance.now(); Jeu.deAmi(a, d); } return; } let a = this.amis.find(q => q.id === cn.metadata.id); if (d.t === 'bonjour') { if (Jeu.nbPlaces() >= 4) { cn.send({ t: 'plein' }); return; } a = { id: cn.metadata.id, sure: cn, rapide: (this.att || {})[cn.metadata.id], vuT: performance.now(), nom: String(d.nom).slice(0, 14), coul: d.coul, flamme: d.flamme }; this.amis.push(a); Jeu.arrivee(a); } else if (a) { a.vuT = performance.now(); Jeu.deAmi(a, d); } }); cn.on('close', () => { if (cn.label !== 'rapide') this.partir(cn.metadata.id); }); }); });
  },
  partir(id) { const a = this.amis.find(q => q.id === id); if (!a) return; this.amis = this.amis.filter(q => q !== a); try { a.sure.close(); a.rapide && a.rapide.close(); } catch (e) { } Jeu.depart(a); },
  async rejoindre(code, moi) {
    await this.charger(); this.fermer(); this.code = code.toUpperCase(); this.role = 'ami'; const id = this.monId = 'j' + Math.random().toString(36).slice(2, 9);
    return new Promise((ok, non) => { const p = this.peer = new Peer(); const tard = setTimeout(() => non(new Error('Salle introuvable')), 14000); p.on('error', e => { clearTimeout(tard); non(new Error(e.type === 'peer-unavailable' ? 'Cette salle n’existe pas' : 'Connexion impossible')); });
      p.on('open', () => { const dest = PREFIXE + code.toLowerCase(); const s = this.sure = p.connect(dest, { label: 'sure', reliable: true, serialization: 'json', metadata: { id } }), r = this.rapide = p.connect(dest, { label: 'rapide', reliable: false, serialization: 'json', metadata: { id } }); s.on('open', () => { clearTimeout(tard); s.send({ t: 'bonjour', ...moi }); ok(); }); s.on('data', d => Jeu.deHote(d)); r.on('data', d => Jeu.deHote(d)); s.on('close', () => Jeu.hoteParti()); }); });
  },
  fermer() { const p = this.peer; this.peer = null; this.amis = []; this.att = {}; this.sure = this.rapide = null; this.role = null; if (p) try { p.destroy(); } catch (e) { } },
  aTous(d) { for (const a of this.amis) if (a.sure.open) a.sure.send(d); },
  a(id, d) { const a = this.amis.find(q => q.id === id); if (a && a.sure.open) a.sure.send(d); },
  aHote(d, vite) { const c = vite && this.rapide && this.rapide.open ? this.rapide : this.sure; if (c && c.open) c.send(d); },
  /* photo légère du monde, limitée à ce qui est autour de l'ami */
  photo(M, a) {
    const p = M.j.find(q => q.id === a.id); if (!p) return; const pres = (o, m = 1050) => Math.abs(o.x - p.x) < m && Math.abs(o.y - p.y) < m; this.n = (this.n || 0) + 1;
    const d = { t: 's', n: this.n, pr: M.prof, T: r2(M.T), h: r1(M.huile), l: [r1(M.lant.x), r1(M.lant.y), M.lant.p], sf: M.souffle > 0 ? r1(M.souffle) : 0, or: M.or, pts: Math.round(M.pts), fm: M.ferme ? 1 : 0,
      j: M.j.map(q => [q.id, r1(q.x), r1(q.y), r2(q.a), Math.round(q.pv), q.tombe ? 1 : 0, r2(q.ch || 0), q.sel, q.armes.map(w => w && [w.k, w.n]), q.serie, q.or, r2(q.relT || 0), r1(q.autoT || 0), q.garde ? 1 : 0, r2(Math.max(0, q.dashT)), q.stock, Math.round(q.vx), Math.round(q.vy), r1(Math.max(0, q.tp || 0)), r2(q.dashA)]),
      m: M.mo.filter(m => pres(m) || MONSTRES[m.k].boss || m.k === 'veilleur').map(m => [m.id, NOMS_M.indexOf(m.k), r1(m.x), r1(m.y), r2(m.a), Math.max(0, Math.round(m.pv / m.pvm * 1000)), m.s === 'prep' ? 1 : m.s === 'saut' ? 2 : 0, r2(m.t), r2(m.t0 || 1), (m.dort ? 1 : 0) | (m.eto > 0 ? 2 : 0) | (m.prot > 0 ? 4 : 0) | (m.brul > 0 ? 8 : 0) | (m.fuitL ? 16 : 0) | (m.butin || m.fuit > 0 ? 32 : 0) | (m.typ === 1 ? 64 : 0), r1(m.fr), m.nf]),
      d: M.dangers.filter(h => pres(h, 1400)).map(h => [h.id, h.f, r1(h.x), r1(h.y), r2(h.a), r1(h.l), h.w, h.r, h.r0 || 0, r2(h.t), h.t0, h.d, Math.round(h.dmg), h.k, h.libre ? 1 : 0, h.ami ? 1 : 0]), b: M.tirs.filter(b => pres(b)).map(b => [b.id, r1(b.x), r1(b.y), Math.round(b.vx), Math.round(b.vy), b.r, b.ami ? 1 : 0, b.k, Math.round(b.dmg)]), w: M.toiles.filter(q => pres(q)).map(q => [q.id, r1(q.x), r1(q.y), q.r, r1(q.t)]), f: M.fus.map(f => [f.id, r1(f.x), r1(f.y), r1(f.t)]) };
    const c = a.rapide && a.rapide.open ? a.rapide : a.sure; const dc = c.dataChannel; if (c.open && !(dc && dc.bufferedAmount > 60000)) c.send(d);
  },
  /* chez l'ami : le monde reçu devient un monde affichable, avec des mouvements lissés */
  lire(M, d, moi) {
    if (d.pr !== M.prof || d.n <= (M.nVu || 0)) return; M.nVu = d.n; M.T = d.T; M.huile = d.h; M.lant.x = d.l[0]; M.lant.y = d.l[1]; M.lant.p = d.l[2]; M.souffle = d.sf; M.or = d.or; M.pts = d.pts; M.ferme = !!d.fm;
    const vus = new Set(); for (const q of d.j) { let p = M.j.find(o => o.id === q[0]); if (!p) continue; vus.add(p.id); p.or = q[10]; p.relT = q[11]; p.autoT = q[12]; if (p === moi) continue; [, p.x, p.y, p.a, p.pv] = q; p.tombe = !!q[5]; p.ch = q[6]; p.sel = q[7]; p.armes = q[8].map(w => w && { k: w[0], n: w[1] }); p.serie = q[9]; p.garde = !!q[13]; p.dashT = q[14]; p.stock = q[15]; p.vx = q[16]; p.vy = q[17]; p.tp = q[18]; p.dashA = q[19]; }
    const anc = new Map(M.mo.map(m => [m.id, m])); M.mo = d.m.map(q => { const k = NOMS_M[q[1]], f = q[9]; let m = anc.get(q[0]); if (!m) m = { id: q[0], k, r: MONSTRES[k].r, x: q[2], y: q[3], pvm: 1000 }; m.tx = q[2]; m.ty = q[3]; m.ta = q[4]; if (dist(m.x, m.y, m.tx, m.ty) > 170) { m.x = m.tx; m.y = m.ty; } if (m.a === undefined) m.a = m.ta; if (q[5] < m.pv) m.flash = .1; m.pv = q[5]; m.s = q[6] === 1 ? 'prep' : q[6] === 2 ? 'saut' : ''; m.t = q[7]; m.t0 = q[8]; m.dort = f & 1; m.eto = f & 2 ? 1 : 0; m.prot = f & 4 ? 1 : 0; m.brul = f & 8 ? 1 : 0; m.fuitL = f & 16; m.butin = f & 32; m.typ = f & 64 ? 1 : 0; m.fr = q[10]; m.nf = q[11]; return m; });
    const ad = new Map(M.dangers.map(h => [h.id, h])); M.dangers = d.d.map(q => { let h = ad.get(q[0]); if (!h) h = { id: q[0], f: q[1], x: q[2], y: q[3], a: q[4], l: q[5], w: q[6], r: q[7], r0: q[8], t: q[9], t0: q[10], d: q[11], dmg: q[12], k: q[13], libre: q[14], ami: q[15] }; return h; });
    const ab = new Map(M.tirs.map(b => [b.id, b])); M.tirs = d.b.map(q => { let b = ab.get(q[0]); if (!b) b = { id: q[0], x: q[1], y: q[2] }; else { b.x += (q[1] - b.x) * .35; b.y += (q[2] - b.y) * .35; } b.vx = q[3]; b.vy = q[4]; b.r = q[5]; b.ami = q[6]; b.k = q[7]; b.dmg = q[8]; return b; });
    M.toiles = d.w.map(q => ({ id: q[0], x: q[1], y: q[2], r: q[3], t: q[4] })); M.fus = d.f.map(q => ({ id: q[0], x: q[1], y: q[2], t: q[3] }));
  },
  avancer(M, dt) { M.tEt += dt; M.T += dt; for (const m of M.mo) { const k = 1 - Math.exp(-dt * 16); m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.a += angDiff(m.a, m.ta) * k; if (m.s) m.t -= dt; if (m.flash > 0) m.flash -= dt; } for (const h of M.dangers) h.t -= dt; for (const b of M.tirs) { b.x += b.vx * dt; b.y += b.vy * dt; } },
};
