'use strict';
/* Colosses — un rendu plus riche, façon grand jeu d'action :
   • ombres projetées : chaque personnage (héros, colosse, ennemis, alliés) jette une ombre longue et douce à l'opposé
     de la lumière principale de l'arène, plus une seconde ombre à l'opposé du brasier ou de l'explosion la plus proche ;
   • sol détaillé : pierres, éclats, fissures, flaques qui reflètent la lumière, mousse, cendres… selon le thème
     (tirés au sort une fois par arène, toujours plats et discrets : rien qui ressemble à un danger) ;
   • ombre au pied des murs (le sol s'assombrit doucement près des bords : l'arène prend de la profondeur) ;
   • rayons de lumière obliques dans tous les thèmes, chacun avec sa couleur.
   Tout est décoratif : aucune collision, rien ne cache une attaque. */

// ---------- lumière principale de chaque thème (direction d'où elle vient) ----------
const CLE_LUM = { temple: [-.55, -.83], ruines: [-.7, -.7], metal: [.4, -.92], volcan: [0, -1], neant: [-.3, -.95], glace: [.6, -.8] };
const _ombreSprite = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
})();
// une ombre allongée : posée au pied (x, y), étirée dans la direction (ux, uy)
function ombreLongue(c, x, y, r, ux, uy, long, a) {
  if (!(a > .01) || !(r > 1)) return;
  const L = r * (1.1 + long), an = Math.atan2(uy, ux);
  c.save(); c.globalAlpha = a; c.translate(x + ux * L * .45, y + uy * L * .45); c.rotate(an);
  c.drawImage(_ombreSprite, -L, -r * .85, L * 2, r * 1.7); c.restore();
}
function sourcesProches(x, y) {
  // la lumière forte la plus proche : explosion en cours, brasier du thème, lave
  let best = null, bd = 1e9;
  const essai = (lx, ly, force) => { const d = Math.hypot(lx - x, ly - y); if (d > 40 && d < 520 && d / force < bd) { bd = d / force; best = { x: lx, y: ly, d, force }; } };
  for (const l of G.lumieres || []) if (l.r > 90) essai(l.x, l.y, 1.4 * (1 - l.t / l.dur));
  for (const l of Arene.lave || []) essai(l.x, l.y, .8);
  const T = THEMES[Decor.themeActif()];
  if (T && T.feu && Arene.kind !== 'cercle') for (const [bx, by] of [[AR.x - 10, AR.y - 10], [AR.x + AR.w + 10, AR.y - 10], [AR.x - 10, AR.y + AR.h + 10], [AR.x + AR.w + 10, AR.y + AR.h + 10], [CX, AR.y - 10]]) essai(bx, by, .9);
  return best;
}
function ombresPersonnages(c) {
  if (G.opts.effetsReduits) return;
  const th = Decor.themeActif(), cl = CLE_LUM[th] || CLE_LUM.temple, ux = -cl[0], uy = -cl[1];
  const fort = Arene.noir ? .25 : th === 'neant' ? .4 : .55;
  const une = (x, y, r, haut) => {
    const h = haut || 0, k = 1 / (1 + h / 120);
    ombreLongue(c, x + ux * h * .5, y + uy * h * .5, r * k, ux, uy, 1.4, fort * .55 * k);
    const s = sourcesProches(x, y);
    if (s) { const d = s.d, vx = (x - s.x) / d, vy = (y - s.y) / d, a = clamp(1 - d / 520, 0, 1) * Math.min(1, s.force) * .5 * k; ombreLongue(c, x, y, r * k, vx, vy, .6 + d / 260, a); }
  };
  c.save(); cheminArene(c); c.clip(); c.globalCompositeOperation = 'multiply';
  const b = G.boss; if (b && !b.mort && b.r && !(b.spectral > 0)) une(b.x, b.y + b.r * .55, b.r * .95, b.haut);
  for (const m of G.minions) if (!m.dead && !m.sous && !m.cache && m.r && (m.spawn || 0) <= 0) une(m.x, m.y + m.r * .5, m.r * .9, m.bond ? 60 : 0);
  for (const a of G.allies || []) if (a && a.x !== undefined && !a.mort) une(a.x, a.y + 8, 14, 0);
  if (G.p && G.p.hp > 0) une(G.p.x, G.p.y + 8, 15, G.p.saut > 0 ? 50 : 0);
  c.restore();
}

// ---------- sol détaillé (un calque par arène) ----------
let _solDet = null, _solCle = '';
function calqueSol() {
  const bb = Arene.bb(), th = Decor.themeActif(), cle = Arene.version + '|' + th + '|' + Math.round(bb.w) + 'x' + Math.round(bb.h) + '|' + Arene.kind + '|' + W + 'x' + H;
  if (_solDet && _solCle === cle) return _solDet;
  _solCle = cle;
  if (!_solDet) _solDet = document.createElement('canvas');
  _solDet.width = W; _solDet.height = H;
  const x = _solDet.getContext('2d'), r = RNG(hashStr('sol:' + cle + ':' + (G.salle || 0)));
  x.clearRect(0, 0, W, H); x.save(); cheminArene(x); x.clip();
  const T = THEMES[th] || THEMES.temple, base = T.sol || [38, 14, 15], hue = base[0], sat = Math.min(40, base[1] + 4);
  const pt = () => ({ x: bb.x + 30 + r() * (bb.w - 60), y: bb.y + 30 + r() * (bb.h - 60) });
  // taches de teinte (le sol n'est jamais uniforme)
  x.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 26; i++) { const p = pt(), rr = r.range(60, 190); const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr); g.addColorStop(0, `rgba(0,0,0,${r.range(.08, .2)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(p.x - rr, p.y - rr, rr * 2, rr * 2); }
  x.globalCompositeOperation = 'source-over';
  // fissures fines, ramifiées
  for (let i = 0; i < 14; i++) {
    let p = pt(), a = r() * TAU; const n = r.int(4, 9);
    x.strokeStyle = 'rgba(0,0,0,.42)'; x.lineWidth = r.range(1, 2.2); x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y);
    for (let j = 0; j < n; j++) { a += r.range(-.7, .7); p = { x: p.x + Math.cos(a) * r.range(10, 26), y: p.y + Math.sin(a) * r.range(10, 26) }; x.lineTo(p.x, p.y); if (r() < .25) { const b2 = a + r.range(.8, 1.4) * (r() < .5 ? -1 : 1); x.moveTo(p.x, p.y); x.lineTo(p.x + Math.cos(b2) * 14, p.y + Math.sin(b2) * 14); x.moveTo(p.x, p.y); } }
    x.stroke();
    // lèvre claire de la fissure (la lumière accroche le bord)
    x.strokeStyle = hsl(hue, sat, 60, .1); x.lineWidth = 1; x.stroke();
  }
  // flaques (temple, ruines, glace, forge) : sombres et brillantes, avec un reflet
  if (th !== 'volcan' && th !== 'neant') for (let i = 0; i < 5; i++) {
    const p = pt(), w = r.range(30, 70), h = w * r.range(.4, .65), an = r.range(-.4, .4);
    x.save(); x.translate(p.x, p.y); x.rotate(an);
    const g = x.createRadialGradient(0, 0, 2, 0, 0, w); g.addColorStop(0, th === 'glace' ? 'rgba(170,220,255,.1)' : 'rgba(10,14,20,.5)'); g.addColorStop(.8, th === 'glace' ? 'rgba(120,180,230,.07)' : 'rgba(10,14,20,.38)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, w, h, 0, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(0, 0, w * .78, h * .7, 0, Math.PI * 1.1, Math.PI * 1.55); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.09)'; x.beginPath(); x.ellipse(-w * .25, -h * .2, w * .3, h * .14, -.2, 0, TAU); x.fill();
    x.restore();
  }
  // pierres et éclats : face éclairée en haut à gauche, face sombre, petite ombre au sol
  const cl = CLE_LUM[th] || CLE_LUM.temple;
  const caillou = (p, s) => {
    const n = r.int(5, 8), pts = []; for (let k = 0; k < n; k++) { const a = k * TAU / n + r.range(-.3, .3); pts.push([Math.cos(a) * s * r.range(.7, 1.15), Math.sin(a) * s * r.range(.6, 1)]); }
    x.save(); x.translate(p.x, p.y);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); pts.forEach(([a, b], k) => k ? x.lineTo(a - cl[0] * s * .5, b - cl[1] * s * .5) : x.moveTo(a - cl[0] * s * .5, b - cl[1] * s * .5)); x.closePath(); x.fill();
    const g = x.createLinearGradient(cl[0] * s, cl[1] * s, -cl[0] * s, -cl[1] * s);
    const l0 = th === 'glace' ? 70 : th === 'volcan' ? 18 : 34;
    g.addColorStop(0, hsl(hue, sat * .6, l0 + 16)); g.addColorStop(1, hsl(hue, sat * .6, Math.max(4, l0 - 18)));
    x.fillStyle = g; x.beginPath(); pts.forEach(([a, b], k) => k ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 1; x.stroke();
    if (th === 'volcan' && r() < .5) { x.fillStyle = 'rgba(255,120,40,.55)'; x.beginPath(); x.arc(r.range(-s, s) * .3, r.range(-s, s) * .3, s * .22, 0, TAU); x.fill(); }
    x.restore();
  };
  for (let i = 0; i < 16; i++) { const p = pt(); const tas = r.int(1, 4); for (let k = 0; k < tas; k++) caillou({ x: p.x + r.range(-16, 16), y: p.y + r.range(-12, 12) }, r.range(2.5, 7)); }
  for (let i = 0; i < 40; i++) caillou(pt(), r.range(1, 2.4));
  // détails du thème
  if (th === 'ruines') for (let i = 0; i < 40; i++) { const p = pt(); x.fillStyle = hsl(r.range(80, 125), 45, r.range(14, 26), .55); x.beginPath(); x.ellipse(p.x, p.y, r.range(6, 22), r.range(3, 9), r() * 3, 0, TAU); x.fill(); }
  if (th === 'temple') for (let i = 0; i < 18; i++) { const p = pt(); x.fillStyle = 'rgba(220,190,140,.08)'; x.beginPath(); x.ellipse(p.x, p.y, r.range(20, 60), r.range(8, 20), r() * 3, 0, TAU); x.fill(); }
  if (th === 'volcan') for (let i = 0; i < 30; i++) { const p = pt(); x.fillStyle = 'rgba(30,26,24,.35)'; x.beginPath(); x.ellipse(p.x, p.y, r.range(10, 40), r.range(5, 14), r() * 3, 0, TAU); x.fill(); }
  if (th === 'glace') for (let i = 0; i < 22; i++) { const p = pt(), a = r() * TAU, l = r.range(8, 22); x.strokeStyle = 'rgba(230,248,255,.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x + Math.cos(a) * l, p.y + Math.sin(a) * l); x.stroke(); }
  if (th === 'metal') for (let i = 0; i < 24; i++) { const p = pt(); x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(p.x, p.y, 3, 0, TAU); x.fill(); x.fillStyle = 'rgba(200,210,220,.25)'; x.beginPath(); x.arc(p.x - .8, p.y - .8, 1.6, 0, TAU); x.fill(); }
  if (th === 'neant') for (let i = 0; i < 26; i++) { const p = pt(); x.fillStyle = 'rgba(190,150,255,.12)'; x.beginPath(); x.arc(p.x, p.y, r.range(1, 3), 0, TAU); x.fill(); }
  // ombre au pied des murs : le sol s'assombrit doucement vers les bords
  x.globalCompositeOperation = 'multiply';
  if (Arene.kind === 'cercle') {
    const R1 = Arene.rad(), g = x.createRadialGradient(CX, CY, R1 * .62, CX, CY, R1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.75, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
    x.fillStyle = g; x.fillRect(CX - R1, CY - R1, R1 * 2, R1 * 2);
  } else {
    const E = 90, bande = (x0, y0, x1, y1, rx, ry, rw, rh) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.4, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(rx, ry, rw, rh); };
    bande(0, bb.y, 0, bb.y + E, bb.x, bb.y, bb.w, E); bande(0, bb.y + bb.h, 0, bb.y + bb.h - E * .7, bb.x, bb.y + bb.h - E * .7, bb.w, E * .7);
    bande(bb.x, 0, bb.x + E * .8, 0, bb.x, bb.y, E * .8, bb.h); bande(bb.x + bb.w, 0, bb.x + bb.w - E * .8, 0, bb.x + bb.w - E * .8, bb.y, E * .8, bb.h);
  }
  x.restore();
  return _solDet;
}
const _lumSplendeur = dessinerLumieres;
dessinerLumieres = function (c) {
  try { if (G.p && !G.opts.effetsReduits && G.etat !== 'menu') c.drawImage(calqueSol(), 0, 0); } catch (e) { }
  return _lumSplendeur.apply(this, arguments);
};
// les ombres des personnages, sur le sol, juste après les piliers (avant que les personnages soient dessinés)
const _pilSplendeur = dessinerPiliers;
dessinerPiliers = function (c) {
  const r = _pilSplendeur.apply(this, arguments);
  try { if (G.p && G.etat !== 'menu') ombresPersonnages(c); } catch (e) { }
  return r;
};

// ---------- rayons de lumière obliques dans tous les thèmes ----------
const RAYONS_COUL = { temple: '255,236,190', ruines: '210,255,190', glace: '200,235,255', metal: '255,214,160', volcan: '255,150,80', neant: '190,160,255' };
const _ambSplendeur = Decor.dessinerAmbiance;
Decor.dessinerAmbiance = function (c) {
  const r = _ambSplendeur.apply(this, arguments);
  try {
    const th = this.themeActif();
    if (!G.opts.decorAnime || th === 'temple' || Arene.noir || !this.rayons) return r;
    const col = RAYONS_COUL[th] || RAYONS_COUL.temple, cl = CLE_LUM[th] || CLE_LUM.temple, dx = -cl[0] * 300 / Math.max(.3, -cl[1]);
    c.save(); cheminArene(c); c.clip(); c.globalCompositeOperation = 'lighter';
    for (const ry of this.rayons) {
      const k = (th === 'volcan' ? .035 : .045) + .025 * Math.sin(G.t * .4 + ry.ph), g = c.createLinearGradient(ry.x, AR.y, ry.x + dx, AR.y + AR.h);
      g.addColorStop(0, `rgba(${col},${k})`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.beginPath(); c.moveTo(ry.x - ry.w / 2, AR.y); c.lineTo(ry.x + ry.w / 2, AR.y); c.lineTo(ry.x + ry.w / 2 + dx, AR.y + AR.h); c.lineTo(ry.x - ry.w / 2 + dx - 40, AR.y + AR.h); c.closePath(); c.fill();
    }
    c.restore();
  } catch (e) { }
  return r;
};

// ---------- brume au sol : deux nappes de nuages qui glissent lentement (la carte de lumière les éclaire) ----------
const BRUME_SOL = { temple: [225, 205, 170, .10], ruines: [185, 215, 170, .12], glace: [215, 235, 255, .13], metal: [175, 190, 210, .08], volcan: [120, 80, 70, .12], neant: [150, 120, 230, .11] };
let _nappe = null;
function nappeBrume() {
  if (_nappe) return _nappe;
  // bruit de valeur sur plusieurs octaves, qui se répète sans couture (256 px)
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), img = x.createImageData(N, N), r = RNG(hashStr('brume-sol'));
  const oct = [[8, .5], [16, .27], [32, .15], [64, .08]].map(([g, a]) => { const v = []; for (let i = 0; i < g * g; i++) v.push(r()); return { g, a, v }; });
  const lisse = t => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) {
    let s = 0;
    for (const o of oct) { const fx = X / N * o.g, fy = y / N * o.g, ix = Math.floor(fx), iy = Math.floor(fy), tx = lisse(fx - ix), ty = lisse(fy - iy), at = (i, j) => o.v[((j % o.g + o.g) % o.g) * o.g + ((i % o.g + o.g) % o.g)];
      s += o.a * ((at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) + (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty); }
    const k = Math.max(0, Math.min(1, (s - .42) / .4)), q = (y * N + X) * 4;
    img.data[q] = img.data[q + 1] = img.data[q + 2] = 255; img.data[q + 3] = Math.round(255 * k * k);
  }
  x.putImageData(img, 0, 0);
  return (_nappe = c);
}
const _ambBrumeSol = Decor.dessinerAmbiance;
Decor.dessinerAmbiance = function (c) {
  try {
    const th = this.themeActif(), B = BRUME_SOL[th];
    if (G.opts.decorAnime && B && !G.opts.effetsReduits && !Arene.noir && G.etat !== 'menu') {
      const n = nappeBrume(), bb = Arene.bb(), t = G.t || 0;
      c.save(); cheminArene(c); c.clip();
      // la nappe teintée : on dessine le bruit blanc puis on le colore
      if (!this._brumeTeinte || this._brumeTh !== th) {
        const tc = document.createElement('canvas'); tc.width = tc.height = 256; const tx = tc.getContext('2d');
        tx.drawImage(n, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = `rgb(${B[0]},${B[1]},${B[2]})`; tx.fillRect(0, 0, 256, 256);
        this._brumeTeinte = tc; this._brumeTh = th;
      }
      const tc = this._brumeTeinte;
      for (const [ech, vx, vy, a] of [[3.2, 9, 3, B[3]], [2.1, -6, 4, B[3] * .7]]) {
        const S = 256 * ech, ox = ((t * vx) % S + S) % S, oy = ((t * vy) % S + S) % S;
        c.globalAlpha = a * (.85 + .15 * Math.sin(t * .3 + ech));
        for (let X = bb.x - S + ox; X < bb.x + bb.w; X += S) for (let Y = bb.y - S + oy; Y < bb.y + bb.h; Y += S) c.drawImage(tc, X, Y, S, S);
      }
      c.restore();
    }
  } catch (e) { }
  return _ambBrumeSol.apply(this, arguments);
};

// ---------- reflets : la lumière du thème accroche le côté éclairé du colosse et du héros ----------
const REFLET_COUL = { temple: 'rgba(255,225,170,', ruines: 'rgba(225,255,200,', glace: 'rgba(210,235,255,', metal: 'rgba(255,220,180,', volcan: 'rgba(255,160,90,', neant: 'rgba(200,170,255,' };
function reflet(c, x, y, r, a) {
  const th = Decor.themeActif(), cl = CLE_LUM[th] || CLE_LUM.temple, col = REFLET_COUL[th] || REFLET_COUL.temple;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a;
  const px = x + cl[0] * r * .5, py = y + cl[1] * r * .5, rr = r * .8;
  c.drawImage(glow(col + '.55)', rr), px - rr, py - rr, rr * 2, rr * 2);
  c.restore();
}
const _bossReflet = dessinerBoss;
dessinerBoss = function (c, b) {
  const r = _bossReflet.apply(this, arguments);
  try { if (c === ctx && b && !b.mort && b.r && G.etat !== 'menu' && !G.opts.effetsReduits && !(b.spectral > 0) && !Arene.noir) reflet(c, b.x, b.y - (b.haut || 0), b.r, .22 * (b.alpha === undefined ? 1 : b.alpha)); } catch (e) { }
  return r;
};
const _joueurReflet = dessinerJoueur;
dessinerJoueur = function (c) {
  const r = _joueurReflet.apply(this, arguments);
  try { const p = G.p; if (c === ctx && p && p.hp > 0 && !G.opts.effetsReduits) reflet(c, p.x, p.y, 16, .3); } catch (e) { }
  return r;
};

// ---------- décor autour de l'arène : colonnes brisées, éboulis, cristaux, caisses… (hors de la zone de jeu) ----------
let _horsCv = null, _horsCle = '';
function calqueHors() {
  const th = Decor.themeActif(), bb = Arene.bb(), cle = Arene.version + '|' + th + '|' + Arene.kind + '|' + W + 'x' + H;
  if (_horsCv && _horsCle === cle) return _horsCv;
  _horsCle = cle; if (!_horsCv) _horsCv = document.createElement('canvas'); _horsCv.width = W; _horsCv.height = H;
  const x = _horsCv.getContext('2d'), r = RNG(hashStr('hors:' + cle)), T = THEMES[th] || THEMES.temple, hue = (T.sol || [38])[0];
  x.clearRect(0, 0, W, H);
  // seulement en dehors de l'arène et de son mur (on ne cache jamais le jeu)
  x.save(); x.beginPath(); x.rect(0, 0, W, H);
  if (Arene.kind === 'cercle') x.arc(CX, CY, AR.h / 2 + 30, 0, TAU, true); else x.rect(AR.x - 30, AR.y - 30, AR.w + 60, AR.h + 60);
  x.clip('evenodd');
  const cl = CLE_LUM[th] || CLE_LUM.temple;
  const lieux = [];
  for (let i = 0; i < 160 && lieux.length < 26; i++) {
    const px = r() * W, py = r() * H;
    const dedans = Arene.kind === 'cercle' ? Math.hypot(px - CX, py - CY) < AR.h / 2 + 50 : px > AR.x - 50 && px < AR.x + AR.w + 50 && py > AR.y - 50 && py < AR.y + AR.h + 50;
    if (!dedans && lieux.every(q => Math.hypot(q.x - px, q.y - py) > 70)) lieux.push({ x: px, y: py });
  }
  const pierre = (px, py, s, l) => {
    const n = r.int(6, 9), pts = []; for (let k = 0; k < n; k++) { const a = k * TAU / n + r.range(-.25, .25); pts.push([px + Math.cos(a) * s * r.range(.75, 1.1), py + Math.sin(a) * s * r.range(.7, 1)]); }
    x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); pts.forEach(([a, b], k) => k ? x.lineTo(a - cl[0] * s * .4, b - cl[1] * s * .4) : x.moveTo(a - cl[0] * s * .4, b - cl[1] * s * .4)); x.closePath(); x.fill();
    const g = x.createLinearGradient(px + cl[0] * s, py + cl[1] * s, px - cl[0] * s, py - cl[1] * s); g.addColorStop(0, hsl(hue, 14, l + 14)); g.addColorStop(1, hsl(hue, 16, Math.max(3, l - 14)));
    x.fillStyle = g; x.beginPath(); pts.forEach(([a, b], k) => k ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 1.2; x.stroke();
  };
  const colonne = (px, py, s) => { // colonne brisée vue de dessus : fût cannelé, cassure claire, morceaux autour
    x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(px - cl[0] * s * .8, py - cl[1] * s * .8, s * 1.1, s, 0, 0, TAU); x.fill();
    const g = x.createRadialGradient(px + cl[0] * s * .4, py + cl[1] * s * .4, 1, px, py, s); g.addColorStop(0, hsl(hue, 10, 44)); g.addColorStop(1, hsl(hue, 14, 14));
    x.fillStyle = g; x.beginPath(); x.arc(px, py, s, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; for (let k = 0; k < 14; k++) { const a = k * TAU / 14; x.beginPath(); x.moveTo(px + Math.cos(a) * s * .6, py + Math.sin(a) * s * .6); x.lineTo(px + Math.cos(a) * s * .95, py + Math.sin(a) * s * .95); x.stroke(); }
    x.fillStyle = hsl(hue, 8, 52, .5); x.beginPath(); for (let k = 0; k < 7; k++) { const a = k * TAU / 7; x.lineTo(px + Math.cos(a) * s * .5 * r.range(.6, 1), py + Math.sin(a) * s * .5 * r.range(.6, 1)); } x.closePath(); x.fill();
    for (let k = 0; k < 4; k++) pierre(px + r.range(-2, 2) * s, py + r.range(-2, 2) * s, s * r.range(.2, .4), 26);
  };
  const cristal = (px, py, s, col) => {
    for (let k = 0; k < r.int(3, 6); k++) {
      const a = r() * TAU, L = s * r.range(.6, 1.4), w = s * .28, bx = px + r.range(-s, s) * .4, by = py + r.range(-s, s) * .4;
      x.save(); x.translate(bx, by); x.rotate(a);
      x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.moveTo(-cl[0] * 4, -w - cl[1] * 4); x.lineTo(L - cl[0] * 4, -cl[1] * 4); x.lineTo(-cl[0] * 4, w - cl[1] * 4); x.closePath(); x.fill();
      const g = x.createLinearGradient(0, -w, 0, w); g.addColorStop(0, col(78)); g.addColorStop(.5, col(52)); g.addColorStop(1, col(22));
      x.fillStyle = g; x.beginPath(); x.moveTo(0, -w); x.lineTo(L, 0); x.lineTo(0, w); x.closePath(); x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(L, 0); x.stroke();
      x.restore();
    }
  };
  const caisse = (px, py, s) => {
    x.save(); x.translate(px, py); x.rotate(r.range(-.4, .4));
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(-s - cl[0] * 6, -s - cl[1] * 6, s * 2, s * 2);
    x.fillStyle = '#3a3e46'; x.fillRect(-s, -s, s * 2, s * 2); x.strokeStyle = '#1a1c20'; x.lineWidth = 2; x.strokeRect(-s, -s, s * 2, s * 2);
    x.strokeStyle = 'rgba(160,170,185,.35)'; x.beginPath(); x.moveTo(-s, -s); x.lineTo(s, s); x.moveTo(s, -s); x.lineTo(-s, s); x.stroke();
    x.fillStyle = 'rgba(220,230,240,.25)'; x.fillRect(-s, -s, s * 2, 3); x.restore();
  };
  for (const q of lieux) {
    const k = r();
    if (th === 'glace') cristal(q.x, q.y, r.range(12, 26), l => hsl(200, 60, l, .9));
    else if (th === 'neant') k < .6 ? cristal(q.x, q.y, r.range(10, 22), l => hsl(270, 60, l, .85)) : pierre(q.x, q.y, r.range(8, 18), 14);
    else if (th === 'metal') k < .5 ? caisse(q.x, q.y, r.range(9, 16)) : pierre(q.x, q.y, r.range(6, 14), 22);
    else { const n = r.int(2, 5); for (let i = 0; i < n; i++) pierre(q.x + r.range(-18, 18), q.y + r.range(-14, 14), r.range(5, 14), th === 'volcan' ? 14 : 24); }
    if (th === 'ruines' && r() < .6) for (let i = 0; i < 6; i++) { x.fillStyle = hsl(r.range(80, 130), 40, r.range(14, 28), .6); x.beginPath(); x.ellipse(q.x + r.range(-26, 26), q.y + r.range(-20, 20), r.range(5, 14), r.range(3, 7), r() * 3, 0, TAU); x.fill(); }
    if (th === 'volcan' && r() < .5) { x.globalCompositeOperation = 'lighter'; x.drawImage(glow('rgba(255,100,30,.35)', 30), q.x - 30, q.y - 30); x.globalCompositeOperation = 'source-over'; }
  }
  x.restore();
  return _horsCv;
}
const _areneSplendeur = dessinerArene;
dessinerArene = function (c) {
  const r = _areneSplendeur.apply(this, arguments);
  try { if (G.p && G.etat !== 'menu' && !G.opts.effetsReduits) c.drawImage(calqueHors(), 0, 0); } catch (e) { }
  return r;
};

// ---------- traînées lumineuses derrière tes tirs ----------
const _tirsSplendeur = dessinerTirsJoueur;
dessinerTirsJoueur = function (c) {
  try {
    if (!G.opts.effetsReduits && G.pb && G.pb.length) {
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; let n = 0;
      for (const b of G.pb) {
        if (b.dead || b.delai > 0 || n++ > 140) continue;
        const v = Math.hypot(b.vx || 0, b.vy || 0); if (v < 120) continue;
        const L = Math.min(70, v * .05), ux = b.vx / v, uy = b.vy / v, col = b.col || '#bff4ff';
        const g = c.createLinearGradient(b.x, b.y, b.x - ux * L, b.y - uy * L); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalAlpha = .4; c.strokeStyle = g; c.lineWidth = Math.max(2, (b.r || 4) * 1.3); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - ux * L, b.y - uy * L); c.stroke();
      }
      c.restore();
    }
  } catch (e) { }
  return _tirsSplendeur.apply(this, arguments);
};

// ---------- profondeur de champ : quelques grains de lumière flous au premier plan ----------
const BOKEH_COUL = { temple: '255,220,160', ruines: '200,255,170', glace: '220,240,255', metal: '255,210,150', volcan: '255,150,70', neant: '200,170,255' };
const _bokeh = Array.from({ length: 9 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 26 + Math.random() * 44, v: .004 + Math.random() * .01, ph: Math.random() * 6.28 }));
const _ennemisSplendeur = dessinerTirsEnnemis;
dessinerTirsEnnemis = function (c) {
  const r = _ennemisSplendeur.apply(this, arguments);
  try {
    if (G.opts.decorAnime && !G.opts.effetsReduits && G.p && G.etat !== 'menu' && !Arene.noir) {
      const col = BOKEH_COUL[Decor.themeActif()] || BOKEH_COUL.temple, t = G.t || 0;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const q of _bokeh) {
        const px = AR.x + ((q.x + t * q.v) % 1) * AR.w, py = AR.y + ((q.y + Math.sin(t * .2 + q.ph) * .03 + 1) % 1) * AR.h, a = .045 + .03 * Math.sin(t * .5 + q.ph);
        c.globalAlpha = a; c.drawImage(glow(`rgba(${col},.9)`, q.r), px - q.r, py - q.r);
      }
      c.restore();
    }
  } catch (e) { }
  return r;
};

// ---------- vie autour des personnages : poussière des pas, volutes d'énergie des colosses ----------
const POUSS_COUL = { temple: '150,130,105', ruines: '110,120,90', glace: '210,225,240', metal: '120,125,135', volcan: '70,55,50', neant: '110,90,150' };
const Vie = { poussieres: [], volutes: [], pasJ: 0, pasB: 0, voluteT: 0, bx: null, by: null, jx: null, jy: null, bAir: false };
function majVie(dt) {
  const P = Vie.poussieres, V = Vie.volutes;
  for (const q of P) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .92; q.vy *= .92; }
  for (const q of V) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx += Math.sin(q.t * 3 + q.ph) * 8 * dt; }
  Vie.poussieres = P.filter(q => q.t < q.dur).slice(-120); Vie.volutes = V.filter(q => q.t < q.dur).slice(-90);
  const p = G.p, b = G.boss;
  const nuage = (x, y, n, rr, v) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (.4 + Math.random() * .6); Vie.poussieres.push({ x: x + Math.cos(a) * rr * .3, y: y + Math.sin(a) * rr * .2, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .6, r: rr * (.5 + Math.random() * .5), t: 0, dur: .6 + Math.random() * .5 }); } };
  if (p && p.hp > 0) {
    const v = Vie.jx === null ? 0 : Math.hypot(p.x - Vie.jx, p.y - Vie.jy) / Math.max(dt, 1e-3); Vie.jx = p.x; Vie.jy = p.y;
    Vie.pasJ -= dt; if (v > 90 && v < 900 && p.saut <= 0 && Vie.pasJ <= 0) { Vie.pasJ = .2; nuage(p.x, p.y + 9, 2, 9, 25); }
  }
  if (b && !b.mort && b.r && !(b.spectral > 0)) {
    const v = Vie.bx === null ? 0 : Math.hypot(b.x - Vie.bx, b.y - Vie.by) / Math.max(dt, 1e-3); Vie.bx = b.x; Vie.by = b.y;
    Vie.pasB -= dt; if (v > 40 && v < 1500 && !b.air && Vie.pasB <= 0) { Vie.pasB = .28; nuage(b.x, b.y + b.r * .6, 3, b.r * .5, 40); }
    if (Vie.bAir && !b.air) nuage(b.x, b.y + b.r * .4, 14, b.r * .7, 140); // atterrissage
    Vie.bAir = !!b.air;
    Vie.voluteT -= dt;
    if (Vie.voluteT <= 0) { Vie.voluteT = .12; const a = Math.random() * TAU, d = b.r * (.4 + Math.random() * .5); Vie.volutes.push({ x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d * .8 - (b.haut || 0), vx: (Math.random() - .5) * 14, vy: -18 - Math.random() * 22, r: 5 + Math.random() * 7, t: 0, dur: 1.1 + Math.random() * .7, ph: Math.random() * 6, hue: b.def ? b.def.hue : 30 }); }
  } else { Vie.bx = null; Vie.bAir = false; }
}
function dessinerPoussieres(c) {
  if (!Vie.poussieres.length) return;
  const col = POUSS_COUL[Decor.themeActif()] || POUSS_COUL.temple;
  c.save();
  for (const q of Vie.poussieres) { const k = q.t / q.dur, a = (1 - k) * .28, rr = q.r * (1 + k * 1.4); c.globalAlpha = a; c.drawImage(glow(`rgba(${col},.9)`, rr), q.x - rr, q.y - rr); }
  c.restore();
}
function dessinerVolutes(c) {
  if (!Vie.volutes.length) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const q of Vie.volutes) { const k = q.t / q.dur, a = Math.sin(k * Math.PI) * .32, rr = q.r * (1 + k); c.globalAlpha = a; c.drawImage(glow(hsl(q.hue, 85, 60, .8), rr), q.x - rr, q.y - rr); }
  c.restore();
}
let _vieT = null;
const _pilVie = dessinerPiliers;
dessinerPiliers = function (c) {
  const r = _pilVie.apply(this, arguments);
  try {
    if (G.p && G.etat !== 'menu' && !G.opts.effetsReduits) {
      const now = G.t || 0, dt = _vieT === null ? 0 : clamp(now - _vieT, 0, .05); _vieT = now;
      if (dt > 0 && G.etat === 'combat') majVie(dt);
      dessinerPoussieres(c);
    }
  } catch (e) { }
  return r;
};
const _bossVie = dessinerBoss;
dessinerBoss = function (c, b) {
  const r = _bossVie.apply(this, arguments);
  try { if (c === ctx && G.etat !== 'menu' && !G.opts.effetsReduits && b === G.boss) dessinerVolutes(c); } catch (e) { }
  return r;
};

// ---------- volume des colosses : ombre propre du côté opposé à la lumière + liseré lumineux sur le bord éclairé ----------
// (ne change ni la forme ni l'opacité du corps : la zone touchable reste exactement le dessin)
// matière : texture d'usure (taches, rayures, piqûres) gris moyen, appliquée en « incrustation » sur le corps
const _matiere = (() => {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
  x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, N, N);
  const r = RNG(hashStr('matiere-colosses'));
  for (let i = 0; i < 70; i++) { const px = r() * N, py = r() * N, rr = r.range(10, 46), v = r() < .5 ? 0 : 255;
    for (const [ox, oy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, rr); g.addColorStop(0, `rgba(${v},${v},${v},.17)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = g; x.fillRect(px + ox - rr, py + oy - rr, rr * 2, rr * 2); } }
  x.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const px = r() * N, py = r() * N, a = r() * TAU, L = r.range(8, 40), v = r() < .6 ? 255 : 0;
    x.strokeStyle = `rgba(${v},${v},${v},${r.range(.28, .55)})`; x.lineWidth = r.range(.6, 1.4);
    for (const [ox, oy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + Math.cos(a + .3) * L * .5, py + oy + Math.sin(a + .3) * L * .5, px + ox + Math.cos(a) * L, py + oy + Math.sin(a) * L); x.stroke(); } }
  for (let i = 0; i < 160; i++) { const px = r() * N, py = r() * N, rr = r.range(.6, 2); x.fillStyle = `rgba(0,0,0,${r.range(.25, .5)})`; x.beginPath(); x.arc(px, py, rr, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(px - rr * .5, py - rr * .5, rr * .6, 0, TAU); x.fill(); }
  const d = x.getImageData(0, 0, N, N), D = d.data; for (let i = 0; i < D.length; i += 4) { const n = (r() - .5) * 16; D[i] += n; D[i + 1] += n; D[i + 2] += n; } x.putImageData(d, 0, 0);
  return c;
})();
function splendeurVolume(corps, sil, S, k, r, T, sansMatiere) {
  if (G.opts.effetsReduits || (Arene.noir && G.etat !== 'menu')) return false;
  const th = Decor.themeActif(), cl = CLE_LUM[th] || CLE_LUM.temple, col = REFLET_COUL[th] || REFLET_COUL.temple, R = r * k, m = S / 2;
  const x = corps.getContext('2d');
  // usure : on garde la forme exacte du corps (copie dans sil), on incruste la texture, puis on recoupe à la forme
  if (!sansMatiere && Save.d.opts.particules !== 'faible') {
    const y0 = sil.getContext('2d');
    y0.save(); y0.setTransform(1, 0, 0, 1, 0, 0); y0.globalCompositeOperation = 'copy'; y0.drawImage(corps, 0, 0); y0.restore();
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    const pat = x.createPattern(_matiere, 'repeat'), ech = Math.max(.6, k * .9);
    if (pat.setTransform && T) pat.setTransform(new DOMMatrix([ech, 0, 0, ech, m, m]));
    x.globalCompositeOperation = 'overlay'; x.globalAlpha = 1; x.fillStyle = pat; x.fillRect(0, 0, S, S);
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(sil, 0, 0);
    x.restore();
  }
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  // ombre propre : dégradé sombre vers le côté opposé à la lumière (source-atop garde l'opacité intacte)
  x.globalCompositeOperation = 'source-atop';
  const g = x.createLinearGradient(m + cl[0] * R, m + cl[1] * R, m - cl[0] * R * 1.2, m - cl[1] * R * 1.2);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.45, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(4,2,10,.5)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  // légère lumière chaude du côté éclairé
  const g2 = x.createRadialGradient(m + cl[0] * R * .6, m + cl[1] * R * .6, 0, m + cl[0] * R * .6, m + cl[1] * R * .6, R * .9);
  g2.addColorStop(0, col + '.16)'); g2.addColorStop(1, col + '0)');
  x.fillStyle = g2; x.fillRect(0, 0, S, S);
  x.restore();
  // liseré : le corps moins lui-même décalé vers l'ombre = le bord tourné vers la lumière
  const y = sil.getContext('2d'), d = Math.max(2, 2.6 * k);
  y.save(); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, S, S);
  y.drawImage(corps, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = col + '.75)'; y.fillRect(0, 0, S, S);
  y.globalCompositeOperation = 'destination-out'; y.drawImage(corps, -cl[0] * d, -cl[1] * d);
  y.restore();
  return true;
}

// ---------- traces de brûlure : chaque zone qui explose laisse une marque sombre au sol, avec des braises qui s'éteignent ----------
const Traces = { liste: [], vues: new WeakSet() };
function majTraces(dt) {
  for (const q of Traces.liste) q.t += dt;
  Traces.liste = Traces.liste.filter(q => q.t < q.dur);
  if (!G.hz) return;
  for (const h of G.hz) {
    if (!h.boom || Traces.vues.has(h)) continue;
    Traces.vues.add(h);
    if (h.kind === 'cercle' && h.r > 14) Traces.liste.push({ k: 'c', x: h.x, y: h.y, r: Math.min(h.r, 260), t: 0, dur: 4.5, s: Math.random() * 1000 });
    else if (h.kind === 'rect' && h.w > 10 && h.h > 10) Traces.liste.push({ k: 'r', x: h.x, y: h.y, w: h.w, h: h.h, t: 0, dur: 4, s: Math.random() * 1000 });
  }
  if (Traces.liste.length > 40) Traces.liste.splice(0, Traces.liste.length - 40);
}
function dessinerTraces(c) {
  if (!Traces.liste.length) return;
  c.save();
  for (const q of Traces.liste) {
    const u = q.t / q.dur, a = (u < .1 ? u / .1 : 1) * (1 - u) ** 1.5;
    if (q.k === 'c') {
      const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
      g.addColorStop(0, `rgba(8,4,4,${.5 * a})`); g.addColorStop(.6, `rgba(14,8,6,${.32 * a})`); g.addColorStop(1, 'rgba(14,8,6,0)');
      c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill();
    } else {
      const m = Math.min(q.w, q.h) * .35;
      c.fillStyle = `rgba(10,6,5,${.3 * a})`; c.fillRect(q.x + m * .3, q.y + m * .3, q.w - m * .6, q.h - m * .6);
      c.fillStyle = `rgba(10,6,5,${.18 * a})`; c.fillRect(q.x, q.y, q.w, q.h);
    }
    // braises : petites lueurs orangées qui s'éteignent dans la première seconde et demie
    const e = Math.max(0, 1 - q.t / 1.5);
    if (e > 0) {
      c.globalCompositeOperation = 'lighter';
      let sd = q.s; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
      const n = q.k === 'c' ? Math.min(14, 4 + q.r / 12) : Math.min(14, 4 + (q.w + q.h) / 40);
      for (let i = 0; i < n; i++) {
        let px, py; if (q.k === 'c') { const an = rnd() * TAU, d = Math.sqrt(rnd()) * q.r * .85; px = q.x + Math.cos(an) * d; py = q.y + Math.sin(an) * d; } else { px = q.x + rnd() * q.w; py = q.y + rnd() * q.h; }
        const rr = 3 + rnd() * 5; c.globalAlpha = e * (.5 + .5 * Math.sin(G.t * 9 + i)); c.drawImage(glow('rgba(255,130,50,.9)', rr * 2), px - rr * 2, py - rr * 2);
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
  }
  c.restore();
}
let _tracesT = null;
const _lumTraces = dessinerLumieres;
dessinerLumieres = function (c) {
  const r = _lumTraces.apply(this, arguments);
  try {
    if (G.p && G.etat !== 'menu' && !G.opts.effetsReduits) {
      const now = G.t || 0, dt = _tracesT === null ? 0 : clamp(now - _tracesT, 0, .05); _tracesT = now;
      if (G.etat === 'combat') majTraces(dt);
      dessinerTraces(c);
    } else Traces.liste.length = 0;
  } catch (e) { }
  return r;
};

// ---------- éclairs d'impact : chaque gerbe d'étincelles allume un bref halo de sa couleur ----------
const Eclairs = [];
(function () {
  const _etin = G.etincelle;
  G.etincelle = function (x, y, col, n) {
    try { if (!G.opts.effetsReduits && n >= 2 && Eclairs.length < 60) Eclairs.push({ x, y, col: typeof col === 'string' ? col : '#fff', t: 0, dur: .14, r: 14 + n * 5 }); } catch (e) { }
    return _etin.apply(this, arguments);
  };
})();
const _fxEclairs = dessinerFx;
dessinerFx = function (c) {
  const r = _fxEclairs.apply(this, arguments);
  try {
    if (Eclairs.length) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = Eclairs.length - 1; i >= 0; i--) {
        const q = Eclairs[i]; q.t += 1 / 60; if (q.t >= q.dur) { Eclairs.splice(i, 1); continue; }
        const k = 1 - q.t / q.dur, rr = q.r * (1 + (1 - k) * .6);
        c.globalAlpha = .55 * k; c.drawImage(glow(q.col, rr), q.x - rr, q.y - rr);
        c.globalAlpha = .7 * k; c.drawImage(glow('#ffffff', rr * .35), q.x - rr * .35, q.y - rr * .35);
      }
      c.restore();
    }
  } catch (e) { }
  return r;
};

// ---------- le héros aussi : contour sombre, ombre propre et liseré de lumière (dessin identique, donc hitbox identique) ----------
let _hBuf = null, _hSil = null, _hOmb = null;
const _vaisseauSplendeur = dessinerVaisseau;
dessinerVaisseau = function (c, x, y, a, r, col, al, p) {
  if (!p || G.opts.effetsReduits || !(al > .6) || c !== ctx || typeof document === 'undefined' || !c.getTransform) return _vaisseauSplendeur.apply(this, arguments);
  const T = c.getTransform(), kk = Math.hypot(T.a, T.b) || 1, S = Math.ceil(r * kk * 8) + 16;
  if (!_hBuf) { _hBuf = document.createElement('canvas'); _hSil = document.createElement('canvas'); _hOmb = document.createElement('canvas'); }
  if (_hBuf.width < S || _hBuf.width > S * 1.6) { _hBuf.width = _hBuf.height = _hSil.width = _hSil.height = _hOmb.width = _hOmb.height = S; }
  const Sz = _hBuf.width, b = _hBuf.getContext('2d'), sx = T.a * x + T.c * y + T.e, sy = T.b * x + T.d * y + T.f;
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, Sz, Sz);
  b.setTransform(T.a, T.b, T.c, T.d, T.e - sx + Sz / 2, T.f - sy + Sz / 2);
  let res;
  try { res = _vaisseauSplendeur.call(this, b, x, y, a, r, col, al, p); } catch (e) { return _vaisseauSplendeur.apply(this, arguments); }
  b.setTransform(1, 0, 0, 1, 0, 0);
  // contour sombre (comme les colosses) : silhouette noire décalée dans 4 directions
  const o = _hOmb.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'copy'; o.drawImage(_hBuf, 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = 'rgba(4,2,8,.85)'; o.fillRect(0, 0, Sz, Sz);
  let vol = false;
  try { vol = splendeurVolume(_hBuf, _hSil, Sz, kk, r * .75, null, true); } catch (e) { vol = false; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const x0 = sx - Sz / 2, y0 = sy - Sz / 2, ep = Math.max(1, 1.2 * kk);
  for (const [dx, dy] of [[ep, 0], [-ep, 0], [0, ep], [0, -ep]]) c.drawImage(_hOmb, 0, 0, Sz, Sz, x0 + dx, y0 + dy, Sz, Sz);
  c.drawImage(_hBuf, 0, 0, Sz, Sz, x0, y0, Sz, Sz);
  if (vol) { c.globalCompositeOperation = 'lighter'; c.drawImage(_hSil, 0, 0, Sz, Sz, x0, y0, Sz, Sz); }
  c.restore();
  return res;
};

// ---------- mort du colosse : sa carapace vole en éclats (morceaux de son vrai dessin), bords incandescents, onde de choc ----------
const Eclats = { snap: null, meta: null, morceaux: [], ondes: [], t0: null };
const _bossSnap = dessinerBoss;
dessinerBoss = function (c, b) {
  const r = _bossSnap.apply(this, arguments);
  try {
    const d = dernierCorps;
    if (c === ctx && b === G.boss && d && d.t === G.t && !G.opts.effetsReduits) {
      if (!Eclats.snap) Eclats.snap = document.createElement('canvas');
      if (Eclats.snap.width !== d.S) Eclats.snap.width = Eclats.snap.height = d.S;
      const x = Eclats.snap.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(d.cv, 0, 0, d.S, d.S, 0, 0, d.S, d.S); x.globalCompositeOperation = 'source-over';
      Eclats.meta = { S: d.S, cx: d.cx, cy: d.cy, R: d.r * d.k, hue: b.def ? b.def.hue : 30, col: b.col || '#fff' };
    }
  } catch (e) { }
  return r;
};
function briserColosse() {
  const m = Eclats.meta; if (!m || !Eclats.snap) return;
  // copie figée (le calque de capture sera réécrit au prochain boss)
  const fig = document.createElement('canvas'); fig.width = fig.height = m.S; fig.getContext('2d').drawImage(Eclats.snap, 0, 0);
  const chaudCv = document.createElement('canvas'); chaudCv.width = chaudCv.height = m.S; { const h = chaudCv.getContext('2d'); h.drawImage(Eclats.snap, 0, 0); h.globalCompositeOperation = 'source-atop'; h.fillStyle = hsl(m.hue, 100, 62); h.fillRect(0, 0, m.S, m.S); }
  const C = m.S / 2, R1 = m.R * .45, R2 = m.S * .5, n = 12, P1 = [], P2 = [];
  for (let i = 0; i < n; i++) { const a = (i + Math.random() * .5 - .25) * TAU / n; P1.push([C + Math.cos(a) * R1 * (.75 + Math.random() * .5), C + Math.sin(a) * R1 * (.75 + Math.random() * .5)]); P2.push([C + Math.cos(a) * R2 * 1.42, C + Math.sin(a) * R2 * 1.42]); }
  const polys = [];
  for (let i = 0; i < n; i += 2) polys.push([[C, C], P1[i], P1[(i + 1) % n], P1[(i + 2) % n]]);
  for (let i = 0; i < n; i++) {
    // chaque morceau extérieur est recoupé en deux le long d'un rayon intermédiaire
    const j = (i + 1) % n, mA = [(P1[i][0] + P2[i][0]) / 2 + (Math.random() - .5) * 10, (P1[i][1] + P2[i][1]) / 2 + (Math.random() - .5) * 10], mB = [(P1[j][0] + P2[j][0]) / 2 + (Math.random() - .5) * 10, (P1[j][1] + P2[j][1]) / 2 + (Math.random() - .5) * 10];
    polys.push([P1[i], mA, mB, P1[j]]); polys.push([mA, P2[i], P2[j], mB]);
  }
  const x0 = m.cx - C, y0 = m.cy - C;
  Eclats.morceaux = polys.map(pl => {
    const g = pl.reduce((s, p) => [s[0] + p[0] / pl.length, s[1] + p[1] / pl.length], [0, 0]);
    const dx = g[0] - C, dy = g[1] - C, d = Math.hypot(dx, dy) || 1, v = (70 + Math.random() * 120) * (m.R / 60) ** .5;
    return { cv: fig, chaud: chaudCv, pl: pl.map(p => [p[0] - g[0], p[1] - g[1]]), g, x: x0 + g[0], y: y0 + g[1], vx: dx / d * v + (Math.random() - .5) * 60, vy: dy / d * v + (Math.random() - .5) * 60, a: 0, va: (Math.random() - .5) * 5, t: 0, dur: 2.6 + Math.random() * .9 };
  });
  Eclats.ondes = [{ x: m.cx, y: m.cy, t: 0, dur: .9, R: m.R * 5, col: m.col }, { x: m.cx, y: m.cy, t: -.18, dur: 1.1, R: m.R * 7, col: '#ffffff' }];
  Eclats.hue = m.hue; Eclats.t0 = G.t;
}
(function () {
  const _mort = G.bossMort;
  G.bossMort = function () {
    try { if (this.boss && !this.boss.mort && !G.opts.effetsReduits) briserColosse(); } catch (e) { }
    return _mort.apply(this, arguments);
  };
})();
function dessinerEclats(c) {
  if (!Eclats.morceaux.length && !Eclats.ondes.length) return;
  const now = G.t || 0, dt = Eclats.t0 === null ? 0 : clamp(now - Eclats.t0, 0, .05); Eclats.t0 = now;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  for (const q of Eclats.ondes) {
    q.t += dt; if (q.t < 0) continue; const u = q.t / q.dur; if (u >= 1) continue;
    const rr = q.R * (1 - (1 - u) ** 3);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - u) * .8; c.strokeStyle = q.col; c.lineWidth = 3 + 14 * (1 - u);
    c.beginPath(); c.arc(q.x, q.y, rr, 0, TAU); c.stroke();
  }
  Eclats.ondes = Eclats.ondes.filter(q => q.t < q.dur);
  c.globalCompositeOperation = 'source-over';
  for (const q of Eclats.morceaux) {
    q.t += dt; const f = Math.exp(-1.1 * dt); q.vx *= f; q.vy *= f; q.x += q.vx * dt; q.y += q.vy * dt; q.va *= Math.exp(-.8 * dt); q.a += q.va * dt;
    const u = q.t / q.dur; if (u >= 1) continue;
    const al = u < .55 ? 1 : 1 - (u - .55) / .45, sc = 1 - u * .25;
    c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.scale(sc, sc);
    c.beginPath(); q.pl.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    c.globalAlpha = al; c.save(); c.clip(); c.drawImage(q.cv, -q.g[0], -q.g[1]);
    // le morceau refroidit : il rougeoie au début
    const chaud = Math.max(0, 1 - q.t / 1.6);
    if (chaud > 0) { c.globalAlpha = al * .35 * chaud; c.drawImage(q.chaud, -q.g[0], -q.g[1]); }
    c.restore();
    if (chaud > 0) { c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * .3 * chaud; c.drawImage(q.chaud, -q.g[0], -q.g[1]); c.restore(); }
    c.restore();
  }
  Eclats.morceaux = Eclats.morceaux.filter(q => q.t < q.dur);
  c.restore();
}
const _fxEclats = dessinerFx;
dessinerFx = function (c) {
  const r = _fxEclats.apply(this, arguments);
  try { if (G.etat === 'menu' || !G.p) { Eclats.morceaux.length = 0; Eclats.ondes.length = 0; } else dessinerEclats(c); } catch (e) { }
  return r;
};

// ---------- zones annoncées : anneau de runes qui tourne à l'intérieur du bord et s'allume avec le temps restant ----------
// (tout reste dans la zone : le dessin montre exactement l'endroit qui fait mal)
const _runesCache = {};
function anneauRunes(col) {
  if (_runesCache[col]) return _runesCache[col];
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), C = N / 2;
  const r = RNG(hashStr('runes'));
  x.strokeStyle = col; x.fillStyle = col; x.lineCap = 'round'; x.lineJoin = 'round';
  x.lineWidth = 3; x.beginPath(); x.arc(C, C, C * .97, 0, TAU); x.stroke();
  x.lineWidth = 2; x.beginPath(); x.arc(C, C, C * .78, 0, TAU); x.stroke();
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n; x.save(); x.translate(C + Math.cos(a) * C * .875, C + Math.sin(a) * C * .875); x.rotate(a + Math.PI / 2);
    x.lineWidth = 3.2; x.beginPath();
    const s = 13, f = r.int(0, 5);
    if (f === 0) { x.moveTo(0, -s); x.lineTo(0, s); x.moveTo(-s * .6, -s * .4); x.lineTo(s * .6, s * .1); }
    else if (f === 1) { x.moveTo(-s * .6, s); x.lineTo(0, -s); x.lineTo(s * .6, s); x.moveTo(-s * .3, s * .2); x.lineTo(s * .3, s * .2); }
    else if (f === 2) { x.arc(0, 0, s * .6, 0, TAU); x.moveTo(0, -s); x.lineTo(0, s); }
    else if (f === 3) { x.moveTo(-s * .6, -s); x.lineTo(s * .6, -s * .2); x.lineTo(-s * .6, s * .4); x.lineTo(s * .6, s); }
    else if (f === 4) { x.moveTo(0, -s); x.lineTo(s * .6, 0); x.lineTo(0, s); x.lineTo(-s * .6, 0); x.closePath(); x.moveTo(0, -s * .4); x.lineTo(0, s * .4); }
    else { x.moveTo(-s * .6, -s); x.lineTo(-s * .6, s); x.moveTo(s * .6, -s); x.lineTo(s * .6, s); x.moveTo(-s * .6, 0); x.lineTo(s * .6, 0); }
    x.stroke(); x.restore();
    // petits traits entre les runes
    x.save(); x.translate(C, C); x.rotate(a + Math.PI / n); x.lineWidth = 2; x.beginPath(); x.moveTo(C * .8, 0); x.lineTo(C * .95, 0); x.stroke(); x.restore();
  }
  return (_runesCache[col] = c);
}
const _cercleRunes = HZ.cercle.draw;
HZ.cercle.draw = function (h, c) {
  _cercleRunes.call(this, h, c);
  try {
    if (!h.boom && h.r > 34 && !G.opts.effetsReduits) {
      const k = clamp(h.t / h.warn, 0, 1), R = h.r * .985;
      c.save(); c.translate(h.x, h.y); c.rotate(G.t * .45 * (h.x % 2 ? 1 : -1) + h.y * .01);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .18 + .5 * k * k;
      c.drawImage(anneauRunes(ROUGE), -R, -R, R * 2, R * 2);
      c.restore();
      // juste avant l'impact, l'intérieur se charge d'énergie (pulsation de plus en plus rapide)
      if (k > .55) {
        const u = (k - .55) / .45, p = .5 + .5 * Math.sin(G.t * (10 + 20 * u));
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = u * (.12 + .1 * p);
        const g = c.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.r); g.addColorStop(0, `rgba(${AL},0)`); g.addColorStop(.7, `rgba(${AL},.5)`); g.addColorStop(1, `rgba(${AL},1)`);
        c.fillStyle = g; c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.fill(); c.restore();
      }
    }
  } catch (e) { }
};
const _rectRunes = HZ.rect.draw;
HZ.rect.draw = function (h, c) {
  _rectRunes.call(this, h, c);
  try {
    if (!h.boom && !G.opts.effetsReduits && h.w > 20 && h.h > 20) {
      const k = clamp(h.t / h.warn, 0, 1);
      // liseré intérieur lumineux + coins en équerre, qui s'allument avec le temps
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = ROUGE; c.globalAlpha = .25 + .55 * k * k;
      const m = 6, L = Math.min(34, Math.min(h.w, h.h) * .3);
      c.lineWidth = 1.5; c.strokeRect(h.x + m, h.y + m, h.w - 2 * m, h.h - 2 * m);
      c.lineWidth = 4; c.beginPath();
      for (const [cx, cy, sx, sy] of [[h.x + m, h.y + m, 1, 1], [h.x + h.w - m, h.y + m, -1, 1], [h.x + m, h.y + h.h - m, 1, -1], [h.x + h.w - m, h.y + h.h - m, -1, -1]]) { c.moveTo(cx + L * sx, cy); c.lineTo(cx, cy); c.lineTo(cx, cy + L * sy); }
      c.stroke(); c.restore();
      if (k > .55) {
        const u = (k - .55) / .45, p = .5 + .5 * Math.sin(G.t * (10 + 20 * u));
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = u * (.1 + .08 * p); c.fillStyle = `rgba(${AL},1)`; c.fillRect(h.x, h.y, h.w, h.h); c.restore();
      }
    }
  } catch (e) { }
};

// ---------- cônes et anneaux annoncés : bord lumineux, remplissage qui avance avec le temps, charge avant l'impact ----------
const _secteurDraw = HZ.secteur.draw;
HZ.secteur.draw = function (h, c) {
  _secteurDraw.call(this, h, c);
  try {
    if (h.boom || G.opts.effetsReduits) return;
    const k = clamp(h.t / h.warn, 0, 1);
    c.save(); c.globalCompositeOperation = 'lighter';
    // le remplissage part de la pointe et atteint le bord au moment de l'impact
    c.beginPath(); c.moveTo(h.x, h.y); c.arc(h.x, h.y, h.R * k, h.a0, h.a1); c.closePath(); c.fillStyle = `rgba(${AL},${.1 + .08 * k})`; c.fill();
    c.beginPath(); c.moveTo(h.x, h.y); c.arc(h.x, h.y, h.R, h.a0, h.a1); c.closePath();
    c.strokeStyle = ROUGE; c.globalAlpha = .3 + .5 * k * k; c.lineWidth = 3 + 2 * k; c.stroke();
    // arc intérieur pointillé qui défile
    c.setLineDash([10, 12]); c.lineDashOffset = -G.t * 60; c.lineWidth = 2; c.globalAlpha = .25 + .4 * k;
    c.beginPath(); c.arc(h.x, h.y, h.R * .93, h.a0 + .03, h.a1 - .03); c.stroke(); c.setLineDash([]);
    if (k > .55) { const u = (k - .55) / .45, p = .5 + .5 * Math.sin(G.t * (10 + 20 * u)); c.globalAlpha = u * (.1 + .08 * p); c.beginPath(); c.moveTo(h.x, h.y); c.arc(h.x, h.y, h.R, h.a0, h.a1); c.closePath(); c.fillStyle = `rgba(${AL},1)`; c.fill(); }
    c.restore();
  } catch (e) { }
};
const _couronneDraw = HZ.couronne.draw;
HZ.couronne.draw = function (h, c) {
  _couronneDraw.call(this, h, c);
  try {
    if (h.boom || G.opts.effetsReduits) return;
    const k = clamp(h.t / h.warn, 0, 1);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = ROUGE; c.globalAlpha = .3 + .5 * k * k; c.lineWidth = 3 + 2 * k;
    c.beginPath(); c.arc(h.x, h.y, h.r2, 0, TAU); c.stroke(); if (h.r1 > 0) { c.beginPath(); c.arc(h.x, h.y, h.r1, 0, TAU); c.stroke(); }
    c.setLineDash([10, 12]); c.lineDashOffset = G.t * 50; c.lineWidth = 2; c.globalAlpha = .25 + .4 * k; c.beginPath(); c.arc(h.x, h.y, (h.r1 + h.r2) / 2, 0, TAU); c.stroke(); c.setLineDash([]);
    if (k > .55) { const u = (k - .55) / .45, p = .5 + .5 * Math.sin(G.t * (10 + 20 * u)); c.globalAlpha = u * (.1 + .08 * p); c.beginPath(); c.arc(h.x, h.y, h.r2, 0, TAU); if (h.r1 > 0) c.arc(h.x, h.y, h.r1, 0, TAU, true); c.fillStyle = `rgba(${AL},1)`; c.fill('evenodd'); }
    c.restore();
  } catch (e) { }
};

// ---------- ruée : images fantômes du héros, de la couleur de son armure ----------
const Fantomes = { liste: [], pool: [], dernier: -1 };
const _vaisseauFantome = dessinerVaisseau;
dessinerVaisseau = function (c, x, y, a, r, col, al, p) {
  const now = G.t || 0;
  try {
    // dessine les fantômes encore visibles (sous le héros)
    if (p && c === ctx && Fantomes.liste.length) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter';
      for (const f of Fantomes.liste) { const u = (now - f.t) / .28; if (u < 0 || u >= 1) continue; c.globalAlpha = .45 * (1 - u); c.drawImage(f.cv, 0, 0, f.S, f.S, f.x, f.y, f.S, f.S); }
      c.restore();
      Fantomes.liste = Fantomes.liste.filter(f => now - f.t < .28);
    }
  } catch (e) { }
  const res = _vaisseauFantome.apply(this, arguments);
  try {
    if (p && p === G.p && c === ctx && p.dash && !G.opts.effetsReduits && _hBuf && now - Fantomes.dernier > .035) {
      Fantomes.dernier = now;
      const T = c.getTransform(), sx = T.a * x + T.c * y + T.e, sy = T.b * x + T.d * y + T.f, S = _hBuf.width;
      let cv = Fantomes.pool.find(q => !Fantomes.liste.some(f => f.cv === q));
      if (!cv) { cv = document.createElement('canvas'); Fantomes.pool.push(cv); }
      if (cv.width !== S) cv.width = cv.height = S;
      const g = cv.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(_hBuf, 0, 0);
      g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5fd8ff'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over';
      Fantomes.liste.push({ cv, S, x: sx - S / 2, y: sy - S / 2, t: now });
    }
  } catch (e) { }
  return res;
};

// ---------- entrée du colosse : colonne de lumière, cercle d'invocation qui s'ouvre au sol ----------
const _bossEntree = dessinerBoss;
dessinerBoss = function (c, b) {
  const intro = b && b === G.boss && c === ctx && b.intro > 0 && G.etat !== 'menu' && !G.opts.effetsReduits;
  let u = 0, col = '#fff';
  if (intro) {
    try {
      u = clamp(1 - b.intro / 2.1, 0, 1); col = hsl(b.def ? b.def.hue : 40, 90, 62);
      // cercle d'invocation au sol, qui grandit puis s'efface
      const R = b.r * (1.2 + 1.6 * Math.min(1, u * 1.6)), a = (1 - u) ** .7;
      c.save(); c.translate(b.x, b.y + b.r * .2); c.scale(1, .55); c.rotate(G.t * .6); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * a;
      c.drawImage(anneauRunes(col), -R, -R, R * 2, R * 2); c.restore();
    } catch (e) { }
  }
  const r = _bossEntree.apply(this, arguments);
  if (intro) {
    try {
      const a = Math.sin(Math.min(1, u * 1.3) * Math.PI), w = b.r * (1.5 - .8 * u);
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createLinearGradient(b.x - w, 0, b.x + w, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, col); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = .55 * a; c.fillStyle = g; c.fillRect(b.x - w, -50, w * 2, b.y + 50);
      c.globalAlpha = .4 * a; c.drawImage(glow(col, b.r * 2.2), b.x - b.r * 2.2, b.y - b.r * 2.2);
      c.restore();
    } catch (e) { }
  }
  return r;
};

// ---------- piliers : vraies colonnes vues de dessus selon le thème (même cercle que la collision), ombre longue ----------
const _pilCache = {};
function spritePilier(r, th, graine) {
  const R = Math.round(r), cle = R + '|' + th + '|' + graine; if (_pilCache[cle]) return _pilCache[cle];
  const S = R * 2 + 8, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), m = S / 2;
  const cl = CLE_LUM[th] || CLE_LUM.temple, rnd = RNG(hashStr('pil' + cle));
  const P = { temple: [38, 14, 27], ruines: [90, 12, 24], glace: [200, 40, 46], metal: [215, 10, 30], volcan: [12, 18, 14], neant: [270, 30, 18] }[th] || [38, 14, 34];
  x.save(); x.beginPath(); x.arc(m, m, R, 0, TAU); x.clip();
  // face du dessus éclairée par la lumière de l'arène
  const g = x.createRadialGradient(m + cl[0] * R * .45, m + cl[1] * R * .45, R * .1, m, m, R * 1.1);
  g.addColorStop(0, hsl(P[0], P[1], P[2] + 22)); g.addColorStop(.6, hsl(P[0], P[1], P[2])); g.addColorStop(1, hsl(P[0], P[1] + 6, Math.max(4, P[2] - 18)));
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  if (th === 'metal') {
    x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2; x.beginPath(); x.arc(m, m, R * .62, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(220,230,245,.25)'; x.lineWidth = 1; x.beginPath(); x.arc(m - .5, m - .5, R * .62, Math.PI, Math.PI * 1.6); x.stroke();
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.arc(m + Math.cos(a) * R * .8 + .8, m + Math.sin(a) * R * .8 + .8, R * .07, 0, TAU); x.fill(); x.fillStyle = 'rgba(210,220,235,.7)'; x.beginPath(); x.arc(m + Math.cos(a) * R * .8, m + Math.sin(a) * R * .8, R * .055, 0, TAU); x.fill(); }
  } else if (th === 'glace' || th === 'neant') {
    // cristal à facettes
    const n = 7, pts = []; for (let i = 0; i < n; i++) { const a = i * TAU / n + rnd() * .3; pts.push([m + Math.cos(a) * R, m + Math.sin(a) * R]); }
    for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], mid = ((Math.atan2((ay + by) / 2 - m, (ax + bx) / 2 - m)));
      const l = .5 + .5 * (Math.cos(mid) * cl[0] + Math.sin(mid) * cl[1]); x.fillStyle = hsl(P[0], P[1] + 20, P[2] - 10 + l * 34, .55);
      x.beginPath(); x.moveTo(m, m); x.lineTo(ax, ay); x.lineTo(bx, by); x.closePath(); x.fill(); x.strokeStyle = hsl(P[0], 80, 85, .35); x.lineWidth = 1; x.stroke(); }
    if (th === 'neant') { x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(190,120,255,.6)'; x.lineWidth = 1.5; for (let i = 0; i < 3; i++) { x.beginPath(); let px = m, py = m; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (rnd() - .5) * R * .7; py += (rnd() - .5) * R * .7; x.lineTo(px, py); } x.stroke(); } x.globalCompositeOperation = 'source-over'; }
  } else {
    // pierre taillée : bord ciselé, cannelures, fissures
    x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 2; x.beginPath(); x.arc(m, m, R * .7, 0, TAU); x.stroke();
    x.strokeStyle = hsl(P[0], P[1], P[2] + 30, .35); x.lineWidth = 1; x.beginPath(); x.arc(m + cl[0], m + cl[1], R * .7, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 1.4; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; x.beginPath(); x.moveTo(m + Math.cos(a) * R * .74, m + Math.sin(a) * R * .74); x.lineTo(m + Math.cos(a) * R * .98, m + Math.sin(a) * R * .98); x.stroke(); }
    x.strokeStyle = th === 'volcan' ? 'rgba(255,110,40,.85)' : 'rgba(0,0,0,.5)'; x.lineWidth = th === 'volcan' ? 1.6 : 1.2;
    if (th === 'volcan') { x.globalCompositeOperation = 'lighter'; }
    for (let i = 0; i < 3; i++) { x.beginPath(); let a = rnd() * TAU, d = R * (.2 + rnd() * .3); let px = m + Math.cos(a) * d, py = m + Math.sin(a) * d; x.moveTo(px, py); for (let k = 0; k < 3; k++) { a += (rnd() - .5) * 1.2; px += Math.cos(a) * R * .22; py += Math.sin(a) * R * .22; x.lineTo(px, py); } x.stroke(); }
    x.globalCompositeOperation = 'source-over';
    if (th === 'ruines') for (let i = 0; i < 7; i++) { x.fillStyle = hsl(95 + rnd() * 30, 45, 22 + rnd() * 12, .7); x.beginPath(); x.ellipse(m + (rnd() - .5) * R * 1.4, m + (rnd() - .5) * R * 1.4, R * (.12 + rnd() * .18), R * (.08 + rnd() * .1), rnd() * 3, 0, TAU); x.fill(); }
  }
  x.restore();
  // bord net : contour sombre + liseré clair côté lumière
  x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineWidth = 2; x.beginPath(); x.arc(m, m, R - 1, 0, TAU); x.stroke();
  const a0 = Math.atan2(cl[1], cl[0]); x.strokeStyle = hsl(P[0], P[1], P[2] + 40, .55); x.lineWidth = 1.5; x.beginPath(); x.arc(m, m, R - 2, a0 - 1, a0 + 1); x.stroke();
  return (_pilCache[cle] = c);
}
const _piliersSplendeur = dessinerPiliers;
dessinerPiliers = function (c) {
  if (G.opts.effetsReduits || !Arene.piliers || !Arene.piliers.length) return _piliersSplendeur.apply(this, arguments);
  const th = Decor.themeActif(), cl = CLE_LUM[th] || CLE_LUM.temple;
  for (const pl of Arene.piliers) {
    // ombre longue, opposée à la lumière
    c.save(); c.translate(pl.x, pl.y); c.rotate(Math.atan2(-cl[1], -cl[0]));
    const L = pl.r * 2.6, g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -pl.r); c.lineTo(L, -pl.r * .8); c.lineTo(L, pl.r * .8); c.lineTo(0, pl.r); c.closePath(); c.fill();
    c.restore();
    const sp = spritePilier(pl.r, th, Math.round(pl.x * 7 + pl.y));
    c.drawImage(sp, pl.x - sp.width / 2, pl.y - sp.height / 2);
  }
};

// ---------- ennemis de Survie : tous dessinés sur un seul calque, puis contour sombre, ombre propre et liseré en une fois ----------
const Foule = { cv: null, sil: null, actif: false, n: 0 };
const _minionFoule = dessinerMinion;
dessinerMinion = function (c, m) {
  if (!m || c !== ctx || G.opts.effetsReduits || Save.d.opts.particules === 'faible' || G.etat === 'menu' || typeof document === 'undefined') return dessinerInvocBelle(c, m) ? undefined : _minionFoule.apply(this, arguments);
  try {
    if (!Foule.actif) {
      if (!Foule.cv) { Foule.cv = document.createElement('canvas'); Foule.sil = document.createElement('canvas'); }
      const Wc = ctx.canvas.width, Hc = ctx.canvas.height;
      if (Foule.cv.width !== Wc || Foule.cv.height !== Hc) { Foule.cv.width = Foule.sil.width = Wc; Foule.cv.height = Foule.sil.height = Hc; }
      const x = Foule.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, Wc, Hc);
      Foule.actif = true; Foule.n = 0;
    }
    const x = Foule.cv.getContext('2d'); x.setTransform(ctx.getTransform()); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    Foule.n++;
    return dessinerInvocBelle(x, m) ? undefined : _minionFoule.call(this, x, m);
  } catch (e) { return _minionFoule.apply(this, arguments); }
};
function viderFoule() {
  if (!Foule.actif) return; Foule.actif = false;
  if (!Foule.n) return;
  const c = ctx, L = Foule.cv, S = Foule.sil, Wc = L.width, Hc = L.height, y = S.getContext('2d');
  const th = Decor.themeActif(), cl = CLE_LUM[th] || CLE_LUM.temple, col = REFLET_COUL[th] || REFLET_COUL.temple;
  const T = c.getTransform(), k = Math.hypot(T.a, T.b) || 1, ep = Math.max(1, 1.3 * k), d = Math.max(1.5, 2.2 * k), d2 = Math.max(3, 5 * k);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  // contour sombre
  y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'copy'; y.drawImage(L, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = 'rgba(4,2,8,.8)'; y.fillRect(0, 0, Wc, Hc);
  c.globalCompositeOperation = 'source-over';
  for (const [dx, dy] of [[ep, 0], [-ep, 0], [0, ep], [0, -ep]]) c.drawImage(S, dx, dy);
  c.drawImage(L, 0, 0);
  // ombre propre : bande sombre sur le côté opposé à la lumière
  y.globalCompositeOperation = 'copy'; y.drawImage(L, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = 'rgba(0,0,6,.38)'; y.fillRect(0, 0, Wc, Hc);
  y.globalCompositeOperation = 'destination-out'; y.drawImage(L, cl[0] * d2, cl[1] * d2);
  c.drawImage(S, 0, 0);
  // liseré lumineux sur le bord éclairé
  y.globalCompositeOperation = 'copy'; y.drawImage(L, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = col + '.7)'; y.fillRect(0, 0, Wc, Hc);
  y.globalCompositeOperation = 'destination-out'; y.drawImage(L, -cl[0] * d, -cl[1] * d);
  c.globalCompositeOperation = 'lighter'; c.drawImage(S, 0, 0);
  c.restore();
}
const _tirsFoule = dessinerTirsJoueur;
dessinerTirsJoueur = function (c) {
  try { viderFoule(); } catch (e) { Foule.actif = false; }
  return _tirsFoule.apply(this, arguments);
};
// sécurité : chaque image repart d'un calque vide, même si une image précédente n'a pas été jusqu'aux tirs
const _areneFoule = dessinerArene;
dessinerArene = function (c) { Foule.actif = false; return _areneFoule.apply(this, arguments); };

// ---------- changement de phase : le colosse aspire l'énergie autour de lui (traits qui convergent, runes qui tournent vite) ----------
const _bossPhase = dessinerBoss;
dessinerBoss = function (c, b) {
  const ok = b && b === G.boss && c === ctx && b.trans > 0 && !b.mort && G.etat !== 'menu' && !G.opts.effetsReduits;
  let u = 0, col = '#fff';
  if (ok) {
    try {
      u = clamp(1 - b.trans / 2, 0, 1); col = hsl(b.def ? b.def.hue : 40, 95, 64);
      const R = b.r * (2.4 - 1.2 * u), a = Math.sin(u * Math.PI);
      c.save(); c.translate(b.x, b.y + b.r * .15); c.scale(1, .6); c.rotate(-G.t * (1.5 + 5 * u)); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8 * a;
      c.drawImage(anneauRunes(col), -R, -R, R * 2, R * 2); c.restore();
    } catch (e) { }
  }
  const r = _bossPhase.apply(this, arguments);
  if (ok) {
    try {
      const a = Math.sin(u * Math.PI), n = 18;
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.strokeStyle = col;
      for (let i = 0; i < n; i++) {
        const an = i * TAU / n + i * 1.7, ph = ((G.t * 1.6 + i * .37) % 1), d1 = b.r * (3.6 - 2.5 * ph), d2 = d1 - b.r * .6;
        c.globalAlpha = a * ph * .8; c.lineWidth = 2 + 2 * ph;
        c.beginPath(); c.moveTo(b.x + Math.cos(an) * d1, b.y + Math.sin(an) * d1); c.lineTo(b.x + Math.cos(an) * Math.max(b.r * .9, d2), b.y + Math.sin(an) * Math.max(b.r * .9, d2)); c.stroke();
      }
      c.globalAlpha = .5 * a; c.drawImage(glow(col, b.r * 1.8), b.x - b.r * 1.8, b.y - b.r * 1.8);
      c.restore();
    } catch (e) { }
  }
  return r;
};

// ---------- ambiance plus riche : une seconde couche de particules propres à chaque arène ----------
// volcan : braises filantes + cendres ; glace : gros flocons flous au premier plan ; néant : runes qui montent ;
// ruines : feuilles qui tournoient ; temple : poussière qui brille dans les rayons ; forge : étincelles qui tombent et rebondissent
const Amb2 = { th: null, l: [], t0: null };
function nouvelleAmb2(th) {
  const r = Math.random, x = AR.x + r() * AR.w, y = AR.y + r() * AR.h;
  if (th === 'volcan') return r() < .55 ? { k: 'braise', x, y, vx: (r() - .5) * 40, vy: -60 - r() * 90, s: 1.2 + r() * 1.6, ph: r() * 6 } : { k: 'cendre', x, y, vx: 10 + r() * 15, vy: 15 + r() * 20, s: 1.5 + r() * 2, ph: r() * 6 };
  if (th === 'glace') return { k: 'flocon', x, y, vx: -20 - r() * 25, vy: 30 + r() * 30, s: r() < .25 ? 6 + r() * 6 : 2 + r() * 2.5, ph: r() * 6 };
  if (th === 'neant') return { k: 'rune', x, y, vx: (r() - .5) * 8, vy: -10 - r() * 14, s: 5 + r() * 5, ph: r() * 6, f: r() * 4 | 0 };
  if (th === 'ruines') return { k: 'feuille', x, y, vx: 15 + r() * 20, vy: 12 + r() * 16, s: 4 + r() * 4, ph: r() * 6, hue: 70 + r() * 50 };
  if (th === 'metal') return { k: 'etincelle', x: AR.x + r() * AR.w, y: AR.y - 10, vx: (r() - .5) * 120, vy: 80 + r() * 140, s: 1.2, ph: r() * 6, rebond: AR.y + AR.h * (.3 + r() * .7) };
  return { k: 'poussiere', x, y, vx: (r() - .5) * 8, vy: -4 + r() * 6, s: 1 + r() * 1.6, ph: r() * 6 };
}
function majAmb2(dt) {
  const th = Decor.themeActif();
  if (Amb2.th !== th) { Amb2.th = th; Amb2.l = []; }
  const n = Math.round(({ volcan: 34, glace: 40, neant: 18, ruines: 16, metal: 14, temple: 30 }[th] || 24) * Math.min(1.2, QUAL()));
  while (Amb2.l.length < n) Amb2.l.push(nouvelleAmb2(th));
  for (let i = Amb2.l.length - 1; i >= 0; i--) {
    const q = Amb2.l[i]; q.ph += dt;
    if (q.k === 'feuille') { q.vx += Math.sin(q.ph * 1.3) * 20 * dt; }
    if (q.k === 'etincelle') { q.vy += 420 * dt; if (q.y > q.rebond && q.vy > 0) { q.vy *= -.35; q.vx *= .6; q.rebond = 1e9; q.mort = q.ph + .5; } if (q.mort && q.ph > q.mort) { Amb2.l.splice(i, 1); continue; } }
    q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.x < AR.x - 30 || q.x > AR.x + AR.w + 30 || q.y < AR.y - 30 || q.y > AR.y + AR.h + 30) Amb2.l[i] = Object.assign(nouvelleAmb2(th), q.vy < 0 ? { y: AR.y + AR.h + 10 } : q.k === 'etincelle' ? {} : { y: AR.y - 10 });
  }
}
const _ambCouche2 = Decor.dessinerAmbiance;
Decor.dessinerAmbiance = function (c) {
  const r = _ambCouche2.apply(this, arguments);
  try {
    if (!G.opts.decorAnime || G.opts.effetsReduits || G.etat === 'menu') return r;
    const now = G.t || 0, dt = Amb2.t0 === null ? 0 : clamp(now - Amb2.t0, 0, .05); Amb2.t0 = now;
    majAmb2(dt);
    c.save(); cheminArene(c); c.clip(); c.lineCap = 'round';
    for (const q of Amb2.l) {
      if (q.k === 'braise') { const fl = .6 + .4 * Math.sin(q.ph * 14); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8 * fl; c.strokeStyle = '#ffb060'; c.lineWidth = q.s; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * .06, q.y - q.vy * .06); c.stroke(); c.globalAlpha = .4 * fl; c.drawImage(glow('#ff7a20', q.s * 5), q.x - q.s * 5, q.y - q.s * 5); }
      else if (q.k === 'cendre') { c.globalCompositeOperation = 'source-over'; c.globalAlpha = .5; c.fillStyle = '#5a5250'; c.save(); c.translate(q.x, q.y); c.rotate(q.ph); c.fillRect(-q.s, -q.s * .5, q.s * 2, q.s); c.restore(); }
      else if (q.k === 'flocon') { c.globalCompositeOperation = 'lighter'; if (q.s > 5) { c.globalAlpha = .16; c.drawImage(glow('#e8f6ff', q.s * 1.6), q.x - q.s * 1.6, q.y - q.s * 1.6); } else { c.globalAlpha = .7; c.fillStyle = '#f4fbff'; c.beginPath(); c.arc(q.x + Math.sin(q.ph * 2) * 3, q.y, q.s * .6, 0, TAU); c.fill(); } }
      else if (q.k === 'rune') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + .25 * Math.sin(q.ph * 2); c.strokeStyle = '#c9a6ff'; c.lineWidth = 1.5; c.save(); c.translate(q.x, q.y); c.rotate(q.ph * .4); const s = q.s; c.beginPath(); if (q.f === 0) { c.moveTo(0, -s); c.lineTo(0, s); c.moveTo(-s * .6, -s * .3); c.lineTo(s * .6, s * .3); } else if (q.f === 1) { c.moveTo(-s * .6, s); c.lineTo(0, -s); c.lineTo(s * .6, s); } else if (q.f === 2) { c.arc(0, 0, s * .6, 0, TAU); c.moveTo(0, -s); c.lineTo(0, s); } else { c.moveTo(0, -s); c.lineTo(s * .6, 0); c.lineTo(0, s); c.lineTo(-s * .6, 0); c.closePath(); } c.stroke(); c.restore(); }
      else if (q.k === 'feuille') { c.globalCompositeOperation = 'source-over'; c.globalAlpha = .8; c.save(); c.translate(q.x, q.y); c.rotate(q.ph * 2); c.scale(1, Math.abs(Math.sin(q.ph * 3)) * .8 + .2); c.fillStyle = hsl(q.hue, 50, 30); c.beginPath(); c.ellipse(0, 0, q.s, q.s * .45, 0, 0, TAU); c.fill(); c.strokeStyle = hsl(q.hue, 40, 18); c.lineWidth = 1; c.beginPath(); c.moveTo(-q.s, 0); c.lineTo(q.s, 0); c.stroke(); c.restore(); }
      else if (q.k === 'etincelle') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .9; c.strokeStyle = '#ffd890'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * .03, q.y - q.vy * .03); c.stroke(); }
      else { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3 + .3 * Math.sin(q.ph * 1.5); c.fillStyle = '#ffeccc'; c.beginPath(); c.arc(q.x, q.y, q.s, 0, TAU); c.fill(); }
    }
    c.restore();
  } catch (e) { }
  return r;
};

// ---------- murs de l'arène : arête intérieure éclairée côté lumière, runes gravées qui luisent dans le mur ----------
const RUNE_MUR = { temple: '255,200,120', ruines: '170,255,140', glace: '150,215,255', metal: '255,170,90', volcan: '255,110,40', neant: '190,130,255' };
let _murCv = null, _murCle = '';
function calqueRunesMur(th) {
  const cle = th + '|' + Arene.kind + '|' + W + 'x' + H; if (_murCv && _murCle === cle) return _murCv;
  _murCle = cle; if (!_murCv) _murCv = document.createElement('canvas'); _murCv.width = W; _murCv.height = H;
  const x = _murCv.getContext('2d'), col = RUNE_MUR[th] || RUNE_MUR.temple, rnd = RNG(hashStr('mur' + cle));
  x.clearRect(0, 0, W, H); x.lineCap = 'round'; x.lineJoin = 'round';
  const glyphe = (px, py, ang) => {
    x.save(); x.translate(px, py); x.rotate(ang); const s = 6, f = rnd.int(0, 5);
    x.beginPath();
    if (f === 0) { x.moveTo(0, -s); x.lineTo(0, s); x.moveTo(-s * .6, -s * .3); x.lineTo(s * .6, s * .3); }
    else if (f === 1) { x.moveTo(-s * .6, s); x.lineTo(0, -s); x.lineTo(s * .6, s); }
    else if (f === 2) { x.arc(0, 0, s * .6, 0, TAU); x.moveTo(0, -s); x.lineTo(0, s); }
    else if (f === 3) { x.moveTo(-s * .6, -s); x.lineTo(s * .6, -s * .2); x.lineTo(-s * .6, s * .4); x.lineTo(s * .6, s); }
    else if (f === 4) { x.moveTo(0, -s); x.lineTo(s * .6, 0); x.lineTo(0, s); x.lineTo(-s * .6, 0); x.closePath(); }
    else { x.moveTo(-s * .6, -s); x.lineTo(-s * .6, s); x.moveTo(s * .6, -s); x.lineTo(s * .6, s); x.moveTo(-s * .6, 0); x.lineTo(s * .6, 0); }
    x.strokeStyle = `rgba(${col},.35)`; x.lineWidth = 4; x.stroke();
    x.strokeStyle = `rgba(${col},.95)`; x.lineWidth = 1.5; x.stroke();
    x.restore();
  };
  if (Arene.kind === 'cercle') { const R = AR.h / 2 + 12, n = Math.round(TAU * R / 70); for (let i = 0; i < n; i++) { const a = i * TAU / n; glyphe(CX + Math.cos(a) * R, CY + Math.sin(a) * R, a + Math.PI / 2); } }
  else {
    const o = 11;
    for (let px = AR.x + 60; px < AR.x + AR.w - 40; px += 92) { glyphe(px, AR.y - o, 0); glyphe(px + 46, AR.y + AR.h + o, Math.PI); }
    for (let py = AR.y + 60; py < AR.y + AR.h - 40; py += 92) { glyphe(AR.x - o, py, -Math.PI / 2); glyphe(AR.x + AR.w + o, py + 46, Math.PI / 2); }
  }
  return _murCv;
}
const _areneMur = dessinerArene;
dessinerArene = function (c) {
  const r = _areneMur.apply(this, arguments);
  try {
    if (G.p && G.etat !== 'menu' && !G.opts.effetsReduits) {
      const th = Decor.themeActif(), cl = CLE_LUM[th] || CLE_LUM.temple, col = REFLET_COUL[th] || REFLET_COUL.temple;
      // runes qui respirent lentement
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + .2 * Math.sin((G.t || 0) * .9);
      c.drawImage(calqueRunesMur(th), 0, 0); c.restore();
      // arête intérieure : claire du côté de la lumière, sombre de l'autre
      const bb = Arene.bb(), cx = CX, cy = CY, R = Math.max(bb.w, bb.h) * .6;
      const g = c.createLinearGradient(cx + cl[0] * R, cy + cl[1] * R, cx - cl[0] * R, cy - cl[1] * R);
      g.addColorStop(0, col + '.55)'); g.addColorStop(.5, col + '.12)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
      c.save(); cheminArene(c); c.strokeStyle = g; c.lineWidth = 2.5; c.stroke(); c.restore();
    }
  } catch (e) { }
  return r;
};

// ---------- portail de sortie : vrai vortex (cercle runique au sol, bras en spirale, cœur sombre, colonne de lumière, poussière aspirée) ----------
// le disque principal garde le rayon de passage (44 px)
const Vortex = { parts: [], t0: null };
const _butinVortex = dessinerButin;
dessinerButin = function (c) {
  const po = G.portail;
  if (!po || G.opts.effetsReduits) return _butinVortex.apply(this, arguments);
  G.portail = null;
  try { _butinVortex.apply(this, arguments); } finally { G.portail = po; }
  try {
    const k = clamp(po.t * 1.6, 0, 1), e = 1 - (1 - k) ** 3, t = G.t, R = 44 * e, x = po.x, y = po.y;
    const now = t, dt = Vortex.t0 === null ? 0 : clamp(now - Vortex.t0, 0, .05); Vortex.t0 = now;
    c.save();
    // cercle runique au sol, aplati
    c.save(); c.translate(x, y + 6); c.scale(1, .55); c.rotate(t * .5); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * e;
    c.drawImage(anneauRunes('#b48cff'), -R * 2.3, -R * 2.3, R * 4.6, R * 4.6); c.restore();
    // colonne de lumière qui monte
    c.globalCompositeOperation = 'lighter';
    const hC = 260 * e, gC = c.createLinearGradient(0, y, 0, y - hC);
    gC.addColorStop(0, 'rgba(190,150,255,.38)'); gC.addColorStop(.4, 'rgba(160,120,255,.14)'); gC.addColorStop(1, 'rgba(140,100,255,0)');
    c.fillStyle = gC; c.beginPath(); c.moveTo(x - R * .75, y); c.lineTo(x - R * .35, y - hC); c.lineTo(x + R * .35, y - hC); c.lineTo(x + R * .75, y); c.closePath(); c.fill();
    c.globalAlpha = e; c.drawImage(glow('rgba(170,120,255,.55)', R * 2.6), x - R * 2.6, y - R * 2.6);
    // disque : dégradé violet profond vers cœur noir
    c.globalCompositeOperation = 'source-over';
    const gD = c.createRadialGradient(x, y, 0, x, y, R);
    gD.addColorStop(0, 'rgba(4,0,12,1)'); gD.addColorStop(.35, 'rgba(30,6,60,.97)'); gD.addColorStop(.8, 'rgba(110,60,210,.85)'); gD.addColorStop(1, 'rgba(200,170,255,.9)');
    c.fillStyle = gD; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
    // bras en spirale
    c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      for (let j = 0; j <= 24; j++) { const u = j / 24, a = t * 2.4 + i * TAU / 5 + u * 3.6, rr = R * (1 - u * .85); j ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      c.strokeStyle = `hsla(${265 + i * 8},100%,78%,${.5 * e})`; c.lineWidth = 3.5; c.stroke();
    }
    c.restore();
    // bord lumineux et cœur
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = e;
    c.strokeStyle = 'rgba(225,205,255,.9)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
    c.strokeStyle = `rgba(180,140,255,${.35 + .25 * Math.sin(t * 4)})`; c.lineWidth = 6; c.beginPath(); c.arc(x, y, R + 3, 0, TAU); c.stroke();
    const pu = (t * .8) % 1; c.globalAlpha = (1 - pu) * .6 * e; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R * (1 + pu * 1.4), 0, TAU); c.stroke();
    // poussière aspirée
    if (Vortex.parts.length < 40 && e > .5) Vortex.parts.push({ a: Math.random() * TAU, d: R * (2.4 + Math.random() * 1.6), v: 40 + Math.random() * 50 });
    c.globalAlpha = 1; c.fillStyle = '#e6d6ff';
    for (let i = Vortex.parts.length - 1; i >= 0; i--) {
      const q = Vortex.parts[i]; q.d -= q.v * dt * (1 + R / Math.max(8, q.d)); q.a += dt * 90 / Math.max(10, q.d);
      if (q.d < R * .25) { Vortex.parts.splice(i, 1); continue; }
      c.globalAlpha = clamp((R * 3.8 - q.d) / (R * 1.5), 0, 1) * .9; c.beginPath(); c.arc(x + Math.cos(q.a) * q.d, y + Math.sin(q.a) * q.d, 1.6, 0, TAU); c.fill();
    }
    c.restore();
  } catch (e) { }
};

// ---------- invocations des colosses redessinées (larves, tireurs, kamikazes) : tout tient dans le cercle de collision ----------
function dessinerInvocBelle(c, m) {
  if (!m || m.horde || !(m.type === 'larve' || m.type === 'tireur' || m.type === 'kamikaze') || m.spawn > 0 || G.opts.effetsReduits) return false;
  try {
    const b = G.boss, hue = b && b.def ? b.def.hue : 320, col = b ? b.col : '#f6a', r = m.r, t = G.t;
    const ea = G.p ? ang(m.x, m.y, G.p.x, G.p.y) : 0, fl = m.flash > 0;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(m.x + 4, m.y + r * .8, r, r * .45, 0, 0, TAU); c.fill();
    c.save(); c.translate(m.x, m.y);
    if (m.type === 'kamikaze') {
      c.rotate(t * 4);
      const g = c.createRadialGradient(0, 0, 1, 0, 0, r); g.addColorStop(0, fl ? '#fff' : hsl(hue, 70, 45)); g.addColorStop(.6, hsl(hue, 55, 22)); g.addColorStop(1, '#0c0812');
      c.fillStyle = g; c.strokeStyle = col; c.lineWidth = 2;
      c.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .6 : r, aa = i * TAU / 10; c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } c.closePath(); c.fill(); c.stroke();
      const vite = m.boom !== undefined ? 30 : 8, pu = .5 + .5 * Math.sin(t * vite);
      c.globalCompositeOperation = 'lighter'; c.fillStyle = m.boom !== undefined ? `rgba(255,90,90,${.6 + .4 * pu})` : hsl(hue, 100, 70, .5 + .4 * pu);
      c.beginPath(); c.arc(0, 0, r * (.28 + .12 * pu), 0, TAU); c.fill();
    } else {
      // carapace
      const g = c.createRadialGradient(-r * .35, -r * .35, 1, 0, 0, r * 1.05);
      g.addColorStop(0, fl ? '#fff' : hsl(hue, 45, 42)); g.addColorStop(.55, hsl(hue, 40, 20)); g.addColorStop(1, '#09060e');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      c.rotate(ea);
      if (m.type === 'larve') {
        // plaques de chitine et mandibules qui claquent
        c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1.5;
        for (const u of [-.45, -.05]) { c.beginPath(); c.arc(u * r - r * .9, 0, r * 1.05, -.62, .62); c.stroke(); }
        const o = .25 + .2 * Math.sin(t * 14 + m.x);
        c.strokeStyle = hsl(hue, 30, 70); c.lineWidth = 2; c.lineCap = 'round';
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(r * .45, s * r * .32); c.quadraticCurveTo(r * .95, s * r * (.35 + o * .4), r * .92, s * r * o * .25); c.stroke(); }
        c.globalCompositeOperation = 'lighter'; c.fillStyle = col;
        for (const s of [-1, 1]) { c.beginPath(); c.arc(r * .38, s * r * .2, r * .12, 0, TAU); c.fill(); }
      } else {
        // anneau, canon pointé vers le héros, cœur qui s'allume avant la rafale
        c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * .62, 0, TAU); c.stroke();
        c.fillStyle = hsl(hue, 20, 30); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1.5;
        c.beginPath(); c.rect(r * .15, -r * .2, r * .8, r * .4); c.fill(); c.stroke();
        c.fillStyle = '#05030a'; c.fillRect(r * .78, -r * .1, r * .16, r * .2);
        const charge = clamp(1 - (m.cd || 1) / 1.2, 0, 1);
        c.globalCompositeOperation = 'lighter'; c.fillStyle = hsl(hue, 100, 65 + 20 * charge, .45 + .5 * charge);
        c.beginPath(); c.arc(0, 0, r * (.22 + .14 * charge), 0, TAU); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
    }
    c.restore();
    c.save(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = col; c.lineWidth = 2; c.globalAlpha = .9;
    if (m.type !== 'kamikaze') { c.beginPath(); c.arc(m.x, m.y, r - 1, 0, TAU); c.stroke(); }
    c.restore();
    if (m.type === 'kamikaze' && m.boom !== undefined) { c.fillStyle = 'rgba(255,40,80,.2)'; c.beginPath(); c.arc(m.x, m.y, 85 * Math.min(1, m.boom / .7), 0, TAU); c.fill(); c.strokeStyle = ROUGE; c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y, 85, 0, TAU); c.stroke(); }
    if (m.hp < m.hpMax) { c.fillStyle = '#000a'; c.fillRect(m.x - 16, m.y - r - 10, 32, 4); c.fillStyle = col; c.fillRect(m.x - 16, m.y - r - 10, 32 * m.hp / m.hpMax, 4); }
    return true;
  } catch (e) { return false; }
}

// ---------- barre de vie du colosse : reflet vitré, ombre intérieure, éclat qui glisse, repères de phase en losanges dorés ----------
const _hudBarreBoss = dessinerHUD;
dessinerHUD = function (c) {
  const r = _hudBarreBoss.apply(this, arguments);
  try {
    const b = G.boss, def = G.def;
    if (!b || !def || b.mort || G.opts.effetsReduits || jaugeMode()) return r;
    const bw = 640, bx = W / 2 - bw / 2, by = 40, h = 14, k = clamp(b.hp / b.hpMax, 0, 1), fw = bw * k, t = G.t;
    c.save();
    // ombre intérieure en bas, reflet en haut
    const gI = c.createLinearGradient(0, by, 0, by + h); gI.addColorStop(0, 'rgba(255,255,255,.28)'); gI.addColorStop(.3, 'rgba(255,255,255,.05)'); gI.addColorStop(.7, 'rgba(0,0,0,0)'); gI.addColorStop(1, 'rgba(0,0,0,.4)');
    c.fillStyle = gI; c.fillRect(bx, by, fw, h);
    // éclat qui glisse le long de la partie pleine
    if (fw > 20) {
      const sxp = bx + ((t * 160) % (fw + 120)) - 60;
      c.beginPath(); c.rect(bx, by, fw, h); c.clip();
      c.globalCompositeOperation = 'lighter';
      const gS = c.createLinearGradient(sxp - 40, 0, sxp + 40, 0); gS.addColorStop(0, 'rgba(255,255,255,0)'); gS.addColorStop(.5, 'rgba(255,255,255,.22)'); gS.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gS; c.fillRect(sxp - 40, by, 80, h);
      // pulsation quand le colosse est presque à terre
      if (k < .25) { c.globalAlpha = .25 + .2 * Math.sin(t * 8); c.fillStyle = '#ff6a50'; c.fillRect(bx, by, fw, h); }
      c.restore(); c.save();
    }
    // bord lumineux au bout de la vie
    if (k > 0 && k < 1) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(bx + fw - 1.5, by, 1.5, h); c.globalCompositeOperation = 'source-over'; }
    // repères de phase : petits losanges dorés au-dessus et au-dessous du trait
    const n = def.phases.length;
    for (let i = 1; i < n; i++) {
      const x = bx + bw * (1 - i / n), passe = k < 1 - i / n;
      c.fillStyle = passe ? 'rgba(120,100,70,.9)' : '#e2c27e'; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1;
      for (const yy of [by - 3, by + h + 3]) { c.beginPath(); c.moveTo(x, yy - 4); c.lineTo(x + 3.5, yy); c.lineTo(x, yy + 4); c.lineTo(x - 3.5, yy); c.closePath(); c.fill(); c.stroke(); }
    }
    c.restore();
  } catch (e) { }
  return r;
};

// ---------- impacts des tirs du héros sur le colosse : éclair blanc, anneau et éclats tournés vers le tireur ----------
const Impacts = { l: [], dernier: 0 };
const _frappeImpact = G.frappe;
G.frappe = function (tg, dmg, o) {
  try {
    const cible = tg && (tg.proxy || tg);
    if (o && o.x !== undefined && cible && cible === G.boss && !o.continu && G.etat === 'combat' && !G.opts.effetsReduits && G.t - Impacts.dernier > .045) {
      Impacts.dernier = G.t;
      const a = G.p ? ang(o.x, o.y, G.p.x, G.p.y) : 0;
      // point d'impact sur le bord du colosse, du côté du tir
      const ab = ang(cible.x, cible.y, o.x, o.y), dd = Math.min(Math.hypot(o.x - cible.x, o.y - cible.y), cible.r || 30);
      Impacts.l.push({ x: cible.x + Math.cos(ab) * dd, y: cible.y + Math.sin(ab) * dd, a, t: G.t, crit: false });
      if (Impacts.l.length > 24) Impacts.l.shift();
    }
  } catch (e) { }
  return _frappeImpact.apply(this, arguments);
};
const _fxImpacts = dessinerFx;
dessinerFx = function (c) {
  const r = _fxImpacts.apply(this, arguments);
  try {
    if (!Impacts.l.length) return r;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    Impacts.l = Impacts.l.filter(q => G.t - q.t < .22);
    for (const q of Impacts.l) {
      const u = (G.t - q.t) / .22, e = 1 - u;
      c.globalAlpha = e; c.drawImage(glow('rgba(255,240,210,.9)', 14 + 10 * u), q.x - 14 - 10 * u, q.y - 14 - 10 * u);
      c.strokeStyle = `rgba(255,250,235,${e})`; c.lineWidth = 2 * e + .5; c.beginPath(); c.arc(q.x, q.y, 4 + 14 * u, 0, TAU); c.stroke();
      for (let i = -2; i <= 2; i++) {
        const aa = q.a + i * .35, l0 = 4 + 10 * u, l1 = l0 + 9 * e;
        c.beginPath(); c.moveTo(q.x + Math.cos(aa) * l0, q.y + Math.sin(aa) * l0); c.lineTo(q.x + Math.cos(aa) * l1, q.y + Math.sin(aa) * l1); c.stroke();
      }
    }
    c.restore();
  } catch (e) { }
  return r;
};
