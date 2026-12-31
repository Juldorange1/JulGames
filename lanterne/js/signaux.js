/* Affrontement : montrer d'un geste un objectif à son équipe. Seulement des images, et seulement celles des objectifs de la partie.
   Un bot de l'équipe suit le signal d'une personne pendant quelques secondes. Les adversaires n'en savent rien. */
'use strict';
ICO.camp = 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7c3 3 4 5 2.500 7.500a3 3 0 0 1-5 0C8 12.500 11 11 12 7';
const SIGNAUX = { repos: 1.2, dure: 3.2, suit: 8 };
/* [image, équipe : 0 la mienne, 1 celle d'en face, -1 aucune, nom] */
const SIGS = { campA: ['camp', 0, 'Notre camp'], campE: ['camp', 1, 'Camp d’en face'], crisA: ['cristal', 0, 'Notre cristal'], crisE: ['cristal', 1, 'Cristal d’en face'], gem: ['gemme', -1, 'Gemmes'] };
const sigDe = M => M && M.pvp && M.sc ? [...(M.ob('ballon') ? ['campA', 'campE'] : []), ...(M.ob('cristal') ? ['crisA', 'crisE'] : []), ...(M.ob('gemmes') ? ['gem'] : [])] : [];
const coulSig = (k, eq) => { const e = SIGS[k][1]; return e < 0 ? DUELS.gemmes.c : EQUIPE[e ? 1 - eq : eq].c; };
{
  const ac0 = Monde.prototype.action, rj0 = recevoirJoueur, ch0 = Robot.prototype.choisir, to0 = UI.touche, im0 = Rendu.prototype.image;
  Monde.prototype.action = function (p, a) { if (a.t !== 'sig') return ac0.call(this, p, a); if (!sigDe(this).includes(a.k) || this.entr > 0 || this.fini || this.T - (p.tSig ?? -9) < SIGNAUX.repos * .9) return; p.tSig = this.T; for (const q of this.jT || this.j) if (q.eq === p.eq) this.ev(q.id, { t: 'sig', k: a.k, de: p.id }); };
  recevoirJoueur = (M, p, e, act) => { if (e.t !== 'sig') return rj0(M, p, e, act); if (!SIGS[e.k]) return; if (p === Jeu.moi) { Jeu.sigs = Jeu.sigs || {}; Jeu.sigs[e.de] = { k: e.k, T: M.T }; Son.jouer('clic', .7); } else if (e.de !== p.id) p.sig = { k: e.k, T: M.T }; };
  Robot.prototype.choisir = function (M, p) {
    const s = p.sig, b = ch0.call(this, M, p); if (!s || !M.pvp || M.T - s.T > SIGNAUX.suit * VIT || M.T < s.T || M.ballon && M.ballon.p === p.id || p.gem >= DUEL.gem.but - 2 || p.pv < p.pvm * .35 || b && (b.ami || b.ab)) return b;
    let o = null, x = { r: 90 }; const c = M.objets; if (s.k === 'campA' || s.k === 'campE') { o = c.find(q => q.k === 'but' && (q.eq === p.eq) === (s.k === 'campA')); x = { r: 60, urg: 1 }; } else if (s.k === 'crisA') { o = c.find(q => q.k === 'cristal' && q.eq === p.eq); x = { r: 110, urg: 1 }; } else if (s.k === 'crisE') o = M.mo.find(q => q.k === 'cristal');
    else { const l = c.filter(q => q.k === 'gemme' && !(q.de === p.id && M.T < q.prD)), n = (l.length ? l : c.filter(q => q.k === 'source')).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; o = n; x = n && n.k === 'gemme' ? { ob: n } : { r: 90 }; }
    return o ? this.but = { x: o.x, y: o.y, ...x } : b;
  };
  Object.assign(UI, {
    /* les touches 1 à 5, tant qu'elles ne servent pas déjà à autre chose */
    touche(e) { const m = /^(?:Digit|Numpad)([1-5])$/.exec(e.code), M = Jeu.M; if (m && Jeu.etat === 'jeu' && !this.couche() && !e.repeat && !Object.values(TOUCHES).includes(e.code)) { const k = this.sigL(M)[m[1] - 1]; if (k) { this.signal(k); return true; } } return to0.call(this, e); },
    sigL(M) { const p = Jeu.moi; return p && !M.demo && M.j.some(q => q !== p && q.eq === p.eq) ? sigDe(M) : []; },
    signal(k) { const M = Jeu.M, p = Jeu.moi; if (Jeu.pause || M.entr > 0 || Jeu.fini || M.T - (this.tSig ?? -9) < SIGNAUX.repos && M.T >= (this.tSig ?? -9) || !this.sigL(M).includes(k)) return; this.tSig = M.T; Jeu.agir({ t: 'sig', k }); if (p) this.hudSig(M); },
    hudSig(M) { let e = $('#hsig'); if (!e) { e = document.createElement('div'); e.id = 'hsig'; $('#hud').append(e); } const l = Jeu.etat === 'jeu' ? this.sigL(M) : [], cle = l.join() + (Jeu.moi || {}).eq; if (e.dataset.l === cle) return; e.dataset.l = cle; e.innerHTML = l.map((k, i) => `<button data-a="sig:${k}" title="${SIGS[k][2]}" aria-label="Montrer à l’équipe : ${SIGS[k][2]}" style="--c:${coulSig(k, Jeu.moi.eq)}">${ic(SIGS[k][0], coulSig(k, Jeu.moi.eq), 28)}<kbd>${i + 1}</kbd></button>`).join(''); },
  });
  UI.act.sig = function (k) { if (Jeu.pause) return this.fenetre(SIGS[k][0], coulSig(k, Jeu.moi.eq), SIGS[k][2], '<p>Montre cette image au-dessus de toi, à ton équipe seulement. Les bots de ton équipe y vont.</p>', [['Retour', 'fermer']]); this.signal(k); };
  Rendu.prototype.image = function (M, moi, dt, o) { this.pourSig = !o.demo && !o.scene && moi && M.pvp; return im0.call(this, M, moi, dt, o); };
  /* une bulle au-dessus de celui qui montre ; hors de l'écran, au bord, dans sa direction */
  Rendu.prototype.signeSig = function (c, M, moi, X, Y, vw, vh) {
    for (const id in Jeu.sigs || {}) {
      const s = Jeu.sigs[id], a = M.T - s.T, p = M.j.find(q => q.id === id); if (!p || a > SIGNAUX.dure || a < 0) { delete Jeu.sigs[id]; continue; } const C = coulSig(s.k, moi.eq), x = p.ax ?? p.x, y = p.ay ?? p.y, k = Math.min(1, a / .16), f = Math.min(1, (SIGNAUX.dure - a) / .4);
      c.save(); c.globalAlpha = f; if (p !== moi && /* un peu en dedans des autres repères */ this.auBord(c, X + 78, Y + 60, vw - 156, vh - 120, x, y, (u, v) => this.icone(c, SIGS[s.k][0], u, v, 34, C, 2.6), p.nom, p.coul)) { c.restore(); continue; }
      c.translate(x, y - 92); c.scale(.6 + .4 * k, .6 + .4 * k); c.fillStyle = 'rgba(12,10,20,.9)'; c.strokeStyle = C; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, 29, Math.PI * .6, Math.PI * 2.4); c.lineTo(0, 42); c.closePath(); c.fill(); c.stroke(); this.icone(c, SIGS[s.k][0], 0, 0, 36, C, 2.6); c.restore();
    }
  };
}
