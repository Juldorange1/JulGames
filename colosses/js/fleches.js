'use strict';
/* Colosses — jouer sans souris : les quatre flèches visent ET tirent (deux flèches à la fois = en diagonale). On se déplace
   avec les touches réglées dans Paramètres. Pour toucher sans la précision d'une souris, le tir se cale sur la cible la
   plus proche de la direction demandée. Vaut pour tout le monde : joueur 1 et amis en ligne.
   Si quelqu'un a réglé une flèche pour se déplacer, cette flèche continue à déplacer. */

const Fleches = {
  visee: null, mien: false, sx: 0, sy: 0, avant: 0,
  // direction demandée par les flèches (angle), ou null
  dir() {
    const K = TOUCHES(), l = Object.values(K || {}), t = c => !!Input.k[c] && !l.includes(c);
    const x = (t('ArrowRight') ? 1 : 0) - (t('ArrowLeft') ? 1 : 0), y = (t('ArrowDown') ? 1 : 0) - (t('ArrowUp') ? 1 : 0);
    return x || y ? Math.atan2(y, x) : null;
  },
  libres() { const l = Object.values(TOUCHES() || {}); return !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some(c => l.includes(c)); },
  // le point visé : la cible la plus proche de cette direction (à moins de 25°), sinon droit devant
  point(p, a) {
    let q = null, m = Infinity;
    try { for (const o of G.cibles()) { if (o.spawn > 0 || o.dead) continue; const e = Math.abs(angDiff(a, ang(p.x, p.y, o.x, o.y))), d = Math.sqrt(d2(p.x, p.y, o.x, o.y)); if (e > .44) continue; const s = d * (1 + 2 * e); if (s < m) { m = s; q = o; } } } catch (e) { }
    return q ? { x: q.x, y: q.y } : { x: p.x + Math.cos(a) * 240, y: p.y + Math.sin(a) * 240 };
  },
  lire() {
    const jeu = (G.etat === 'combat' || G.etat === 'interlude') && G.p, a = jeu ? this.dir() : null, K = TOUCHES();
    if (a !== null) {
      this.visee = a;
      if (!Input.k[K.tir]) { Input.p[K.tir] = true; Input.k[K.tir] = true; this.mien = true; }
      else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some(c => Input.p[c])) Input.p[K.tir] = true; // nouvelle flèche : nouveau coup
    } else if (this.mien) { this.mien = false; Input.k[K.tir] = K.tir === 'Mouse0' && Input.lmb; }
    if (!jeu) { this.visee = null; return; }
    if (this.visee !== null && scale > 0) { const q = this.point(G.p, this.visee); Input.sx = offX + q.x * scale; Input.sy = offY + q.y * scale; }
  }
};
// la souris reprend la main dès qu'on la bouge vraiment ou qu'on clique
{ let x0 = null, y0 = 0;
  addEventListener('mousemove', e => { if (Fleches.visee === null || x0 === null) { x0 = e.clientX; y0 = e.clientY; return; } if (Math.hypot(e.clientX - x0, e.clientY - y0) > 12) { Fleches.visee = null; x0 = null; } });
  addEventListener('mousedown', () => { Fleches.visee = null; }); }
const _pasFleches = pasBoucle;
pasBoucle = function (now) { try { Fleches.lire(); } catch (e) { } return _pasFleches(now); };
// un ami en ligne : la direction part avec ses commandes, l'hôte cale le tir
const _entreeFleches = Reseau.entreeInvite;
Reseau.entreeInvite = function () {
  const e = _entreeFleches.apply(this, arguments), a = Fleches.dir();
  if (a !== null) { Fleches.visee = a; e.f = true; }
  if (Fleches.visee !== null) { e.a = Fleches.visee; e.fl = 1; delete e.mx; delete e.my; }
  return e;
};
