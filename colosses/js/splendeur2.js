'use strict';
/* Colosses — objets de terrain plus beaux (même taille que leur zone de contact) :
   1. plaques à pics en fer gravé, trous qui rougeoient, pics coniques ombrés
   2. tremplins en pierre runique, chevrons qui s'allument dans le sens du saut
   3. portails : anneau de pierre gravé, tourbillon en profondeur, poussières aspirées
   4. mines : coque de métal, lentille qui clignote, rayon de détection qui tourne
   5. rochers qui surgissent : poussière à l'apparition, fissures brûlantes avant de s'effondrer
   6. atterrissage après un tremplin : onde de choc
   7. poseurs de mines : balise rouge qui pulse */

const _s2Cache = {};
function s2Plaque(r) {
  const cle = 'pl' + r; if (_s2Cache[cle]) return _s2Cache[cle];
  const m = Math.ceil(r + 3), cv = document.createElement('canvas'); cv.width = cv.height = m * 2; const x = cv.getContext('2d'); x.translate(m, m);
  let g = x.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, '#4a4450'); g.addColorStop(.7, '#2a252e'); g.addColorStop(1, '#17131a');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
  // biseau : clair en haut à gauche, sombre en bas à droite
  x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.arc(0, 0, r - 1.5, Math.PI * .8, Math.PI * 1.7); x.stroke();
  x.strokeStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(0, 0, r - 1.5, -Math.PI * .3, Math.PI * .7); x.stroke();
  x.strokeStyle = '#0c0a0e'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, r - .5, 0, TAU); x.stroke();
  // cercle gravé
  x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r * .66, 0, TAU); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 1; x.beginPath(); x.arc(.8, .8, r * .66, 0, TAU); x.stroke();
  // rivets
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, px = Math.cos(a) * r * .84, py = Math.sin(a) * r * .84;
    x.fillStyle = '#121014'; x.beginPath(); x.arc(px + .6, py + .6, 2.4, 0, TAU); x.fill();
    x.fillStyle = '#6a6270'; x.beginPath(); x.arc(px, py, 2, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(px - .6, py - .6, .8, 0, TAU); x.fill(); }
  // trous d'où sortent les pics
  for (const [hx, hy] of s2Trous(r)) { x.fillStyle = '#060507'; x.beginPath(); x.arc(hx, hy, 3.6, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; x.beginPath(); x.arc(hx, hy, 3.6, Math.PI * .1, Math.PI * .9); x.stroke(); }
  return (_s2Cache[cle] = cv);
}
function s2Trous(r) { const o = []; for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .3, rr = (i % 3) * r * .28 + 6; o.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return o; }

function s2Socle(r, teinte) {
  const cle = 'so' + r + ':' + teinte; if (_s2Cache[cle]) return _s2Cache[cle];
  const m = Math.ceil(r + 3), cv = document.createElement('canvas'); cv.width = cv.height = m * 2; const x = cv.getContext('2d'); x.translate(m, m);
  const g = x.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, hsl(teinte, 22, 26)); g.addColorStop(.75, hsl(teinte, 25, 15)); g.addColorStop(1, hsl(teinte, 30, 8));
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
  x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(0, 0, r - 1.5, Math.PI * .8, Math.PI * 1.7); x.stroke();
  x.strokeStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(0, 0, r - 1.5, -Math.PI * .3, Math.PI * .7); x.stroke();
  // petites encoches runiques sur le bord
  x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; x.beginPath(); x.moveTo(Math.cos(a) * r * .78, Math.sin(a) * r * .78); x.lineTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); x.stroke(); }
  x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, r - .5, 0, TAU); x.stroke();
  return (_s2Cache[cle] = cv);
}

const _objetsS2 = dessinerObjets;
dessinerObjets = function (c) {
  if (G.opts.effetsReduits || typeof document === 'undefined') return _objetsS2.apply(this, arguments);
  for (const o of Arene.objets) {
    try {
      c.save(); c.translate(o.x, o.y);
      if (o.kind === 'piege') s2Piege(c, o);
      else if (o.kind === 'tremplin') s2Tremplin(c, o);
      else if (o.kind === 'portail') s2Portail(c, o);
    } catch (e) { } finally { c.restore(); }
  }
};

// 1. plaque à pics
function s2Piege(c, o) {
  const e = etatPiege(o), fin = o.vie ? Math.min(1, (o.vie - o.t) * 2) : 1, r = o.r, sp = s2Plaque(r);
  c.globalAlpha = fin; c.drawImage(sp, -sp.width / 2, -sp.height / 2);
  const T = s2Trous(r);
  if (e === 1) {
    const k = ((G.t + o.off) % o.per - (o.per - .9)) / .9, cl = k > .7 && (G.t * 20 | 0) % 2;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = fin * (.25 + .6 * k);
    for (const [hx, hy] of T) c.drawImage(glow(`rgba(${AL},.9)`, 9), hx - 9, hy - 9);
    c.strokeStyle = cl ? '#fff' : ROUGE; c.lineWidth = 2; c.globalAlpha = fin * (.4 + .6 * k);
    c.beginPath(); c.arc(0, 0, r - 1, 0, TAU); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, r * .66, 0, TAU); c.stroke();
    c.globalCompositeOperation = 'source-over';
  }
  if (e === 2) {
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = fin * .5; c.drawImage(glow(`rgba(${AL},.5)`, r), -r, -r); c.globalCompositeOperation = 'source-over'; c.globalAlpha = fin;
    for (const [hx, hy] of T) {
      // pic conique : face éclairée, face dans l'ombre, pointe brillante
      c.fillStyle = '#f2eef4'; c.beginPath(); c.moveTo(hx - 5, hy + 4); c.lineTo(hx, hy - 13); c.lineTo(hx, hy + 5); c.closePath(); c.fill();
      c.fillStyle = '#8a7e90'; c.beginPath(); c.moveTo(hx, hy + 5); c.lineTo(hx, hy - 13); c.lineTo(hx + 5, hy + 4); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(30,20,30,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx - 5, hy + 4); c.lineTo(hx, hy - 13); c.lineTo(hx + 5, hy + 4); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(hx, hy - 12, 1.3, 0, TAU); c.fill();
    }
  }
  c.globalAlpha = 1;
}

// 2. tremplin
function s2Tremplin(c, o) {
  const r = o.r, pret = !(o.cd > 0), sp = s2Socle(r, 175);
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = pret ? .8 : .3; c.drawImage(glow('rgba(80,255,220,.35)', r * 1.5), -r * 1.5, -r * 1.5); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.drawImage(sp, -sp.width / 2, -sp.height / 2);
  c.strokeStyle = pret ? '#7dffe0' : '#2f5a56'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * .72, 0, TAU); c.stroke();
  c.rotate(o.a);
  // pointe sur le bord, dans le sens du saut
  c.fillStyle = pret ? '#c8fff2' : '#3a6a66'; c.beginPath(); c.moveTo(r - 1, 0); c.lineTo(r - 8, -5); c.lineTo(r - 8, 5); c.closePath(); c.fill();
  // chevrons gravés (sillon sombre) puis allumés à la suite
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 3; i++) { const xx = -9 + i * 8; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(xx - 5, -8); c.lineTo(xx + 2, 0); c.lineTo(xx - 5, 8); c.stroke(); }
  if (pret) {
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const xx = -9 + i * 8, k = .5 + .5 * Math.sin(G.t * 7 - i * 1.4); c.strokeStyle = `rgba(150,255,230,${.35 + .6 * k})`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(xx - 5, -8); c.lineTo(xx + 2, 0); c.lineTo(xx - 5, 8); c.stroke(); }
    c.globalCompositeOperation = 'source-over';
  }
  c.lineCap = 'butt'; c.lineJoin = 'miter';
}

// 3. portail
function s2Portail(c, o) {
  const r = o.r, pret = !(o.cd > 0), col = hsl(o.teinte, 100, 65), sp = s2Socle(r, o.teinte), t = G.t;
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = pret ? 1 : .35; c.drawImage(glow(hsl(o.teinte, 100, 55, .4), r * 1.8), -r * 1.8, -r * 1.8); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.drawImage(sp, -sp.width / 2, -sp.height / 2);
  // puits : noir au centre, couleur sur le bord
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r * .74); g.addColorStop(0, '#000'); g.addColorStop(.55, hsl(o.teinte, 80, 12)); g.addColorStop(1, hsl(o.teinte, 100, pret ? 45 : 22));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .74, 0, TAU); c.fill();
  // bras du tourbillon
  c.save(); c.beginPath(); c.arc(0, 0, r * .74, 0, TAU); c.clip(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = hsl(o.teinte, 100, 72, pret ? .7 : .25); c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) { c.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14, a = t * 3 + i * TAU / 3 + u * 3.2, rr = r * .72 * (1 - u); j ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); }
  c.restore();
  // poussières aspirées (sans hasard : tout dépend du temps)
  if (pret) { c.globalCompositeOperation = 'lighter'; c.fillStyle = hsl(o.teinte, 100, 80, .8);
    for (let i = 0; i < 6; i++) { const u = (t * .7 + i / 6) % 1, a = i * 2.4 + u * 4, rr = r * 1.25 * (1 - u); c.globalAlpha = u < .15 ? u / .15 : 1; c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.6, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  c.strokeStyle = col; c.globalAlpha = pret ? 1 : .4; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * .74, 0, TAU); c.stroke(); c.globalAlpha = 1;
}

// 4. mines (corps de rayon 12, zones de détection et d'explosion inchangées)
if (HZ.mine) {
  const _mineS2 = HZ.mine.draw;
  HZ.mine.draw = function (h, c) {
    if (G.opts.effetsReduits) return _mineS2.call(this, h, c);
    try {
      const on = h.t > h.arme, t = G.t;
      if (h.etat === 1) {
        const k = clamp(h.bt / (.5 * (G.boss ? G.boss.D.T : 1)), 0, 1);
        c.save(); const g = c.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.rb); g.addColorStop(0, `rgba(${AL},${.05 + .2 * k})`); g.addColorStop(1, `rgba(${AL},${.18 + .2 * k})`);
        c.fillStyle = g; c.beginPath(); c.arc(h.x, h.y, h.rb, 0, TAU); c.fill(); c.strokeStyle = ROUGE; c.lineWidth = 2 + 2 * k; c.stroke(); c.restore();
      }
      if (h.etat === 2) return;
      c.save(); c.translate(h.x, h.y);
      if (on && !h.etat) { c.save(); c.rotate(t * .8); c.strokeStyle = `rgba(${AL},.35)`; c.lineWidth = 1.5; c.setLineDash([6, 8]); c.beginPath(); c.arc(0, 0, h.rd, 0, TAU); c.stroke(); c.setLineDash([]); c.restore(); }
      c.rotate(t);
      c.fillStyle = '#2a2428'; c.strokeStyle = '#0d0a0c'; c.lineWidth = 1;
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(Math.cos(a - .18) * 9, Math.sin(a - .18) * 9); c.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); c.lineTo(Math.cos(a + .18) * 9, Math.sin(a + .18) * 9); c.closePath(); c.fill(); c.stroke(); }
      const g2 = c.createRadialGradient(-3, -3, 1, 0, 0, 9.5); g2.addColorStop(0, '#5a5258'); g2.addColorStop(1, '#1a1518'); c.fillStyle = g2; c.beginPath(); c.arc(0, 0, 9.5, 0, TAU); c.fill(); c.stroke();
      const blink = on ? ((t * (h.etat ? 16 : 3) | 0) % 2 === 0) : false;
      c.fillStyle = on ? (blink ? '#ff4466' : '#5a1020') : '#4a4a4a'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill();
      if (blink) { c.globalCompositeOperation = 'lighter'; c.drawImage(glow('rgba(255,60,90,.8)', 14), -14, -14); }
      c.restore();
    } catch (e) { }
  };
}

// 5. rochers temporaires : poussière quand ils surgissent, fissures brûlantes avant de s'effondrer
const _piliersS2 = dessinerPiliers;
dessinerPiliers = function (c) {
  _piliersS2.apply(this, arguments);
  if (G.opts.effetsReduits || !Arene.piliers) return;
  try {
    for (const pl of Arene.piliers) {
      if (pl.tmp === undefined) continue;
      if (pl._ne === undefined) pl._ne = G.t;
      const age = G.t - pl._ne;
      if (age < .5) {
        const u = age / .5; c.save(); c.globalAlpha = (1 - u) * .7; c.strokeStyle = '#b8a888'; c.lineWidth = 4 * (1 - u) + 1;
        c.beginPath(); c.arc(pl.x, pl.y, pl.r * (1 + u * 1.3), 0, TAU); c.stroke();
        c.fillStyle = '#9a8a70'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + pl.x, d = pl.r * (1 + u * 1.6); c.beginPath(); c.arc(pl.x + Math.cos(a) * d, pl.y + Math.sin(a) * d, 2.5 * (1 - u) + .5, 0, TAU); c.fill(); }
        c.restore();
      }
      if (pl.tmp < 1.4) {
        const k = 1 - pl.tmp / 1.4, f = .6 + .4 * Math.sin(G.t * (12 + 20 * k));
        c.save(); c.translate(pl.x, pl.y); c.beginPath(); c.arc(0, 0, pl.r, 0, TAU); c.clip();
        let s = Math.round(pl.x * 13 + pl.y * 7) >>> 0; const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
        const fis = new Path2D();
        for (let i = 0; i < 4; i++) { let a = rnd() * TAU, xx = 0, yy = 0; fis.moveTo(0, 0); for (let j = 0; j < 4; j++) { a += (rnd() - .5) * 1.2; xx += Math.cos(a) * pl.r * .28; yy += Math.sin(a) * pl.r * .28; fis.lineTo(xx, yy); } }
        c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = `rgba(20,8,4,${.5 + .4 * k})`; c.lineWidth = 3.5 + k * 1.5; c.stroke(fis);
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,${150 - 60 * k | 0},50,${(.5 + .5 * k) * f})`; c.lineWidth = 1.5 + k; c.stroke(fis);
        c.restore();
      }
    }
  } catch (e) { }
};

// 6. atterrissage après un tremplin : onde de choc
const _majS2 = majCombat;
majCombat = function (dt) {
  const p = G.p, avant = p ? p.saut || 0 : 0;
  const r = _majS2.apply(this, arguments);
  try { if (p && avant > 0 && !(p.saut > 0) && !G.opts.effetsReduits) { G.fx.push({ kind: 'anneau', x: p.x, y: p.y, r0: 8, r1: 56, t: 0, dur: .32, col: '#9fffe8' }); G.secoue(2); } } catch (e) { }
  return r;
};

// 7. poseurs de mines : balise rouge qui pulse au lieu d'un point qui clignote
const _minionS2 = dessinerMinion;
dessinerMinion = function (c, m) {
  const r = _minionS2.apply(this, arguments);
  try {
    if (m && m.type === 'poseur' && !(m.spawn > 0) && !G.opts.effetsReduits) {
      const k = .5 + .5 * Math.sin(G.t * 7), y = m.y + m.r * .9;
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4 + .5 * k; c.drawImage(glow('rgba(255,50,80,.9)', 11), m.x - 11, y - 11);
      c.globalAlpha = 1; c.fillStyle = '#ffd0d8'; c.beginPath(); c.arc(m.x, y, 1.6, 0, TAU); c.fill(); c.restore();
    }
  } catch (e) { }
  return r;
};
