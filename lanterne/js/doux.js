/* Bruits d'armes doux. Un bruit qui revient sans arrêt s'efface peu à peu, puis retrouve sa force après un silence.
   Les armes, les coups et les rebonds passent aussi par un filtre qui retire les aigus. */
'use strict';
Object.assign(ICO, { musique: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', volume: 'M4 9v6h4l6 5V4L8 9zM17 8.500c2 2 2 5 0 7M19.500 6c3.500 3.500 3.500 8.500 0 12' });
Object.assign(VOIX, {
  a_ricochet({ N, B, E, h }) { E('f_corde', .26, 1.25 * h, { d: .26 }); N(150 * h, .1, .1, 'sine', { f2: 84 }); B(.05, .05, 900 * h, { f2: 420, q: .6 }); },
  arc({ N, B, E, h }) { E('f_corde', .3, 1.5 * h, { d: .28 }); E('swish3', .08, 1.5, { d: .15 }); N(170 * h, .09, .08, 'sine', { f2: 92 }); },
  tourelle({ N, E, h }) { E('f_corde', .2, 1.7 * h, { d: .2 }); N(140 * h, .07, .07, 'sine', { f2: 90 }); },
  rebond({ N, h }) { N(430 * h, .07, .09, 'sine', { f2: 290 * h }); N(215 * h, .09, .07, 'sine', { f2: 150 * h }); },
  tirmur({ B, N, h }) { B(.05, .1, 620 * h, { f2: 260, q: .6 }); N(150 * h, .06, .09, 'sine', { f2: 80 }); },
  feu({ B, N, h }) { B(.3, .24, 430 * h, { q: .5, att: .05, f2: 620 }); N(105 * h, .2, .07, 'sine', { f2: 62, att: .03 }); },
  foudre({ N, B, E, h, t }) { B(.05, .16, 2400 * h, { f2: 900, q: .5 }); B(.24, .2, 1300 * h, { f2: 260, q: .5, t: t + .015 }); N(210 * h, .22, .1, 'sine', { f2: 68 }); E('f_harpe', .06, 1.5 * h, { d: .3 }); },
  chaine({ N, E, h, t }) { E('f_metal', .1, .62 * h, { d: .22 }); E('f_metal', .07, .8 * h, { t: t + .05, d: .2 }); N(140 * h, .1, .12, 'sine', { f2: 70 }); },
  lentille({ N, h }) { N(310 * h, .16, .06, 'sine', { att: .03 }); N(466 * h, .14, .03, 'sine', { att: .03 }); },
  a_revolver({ N, B, E, h }) { E('explo_petite', .18, 1.3, { d: .26 }); B(.07, .16, 1100 * h, { f2: 300, q: .4 }); N(150 * h, .12, .26, 'sine', { f2: 48 }); },
  a_aiguille({ N, B, E, h }) { E('swish3', .14, 1.7, { d: .13 }); N(640 * h, .08, .05, 'sine', { f2: 980 * h }); B(.03, .04, 2200, { q: 1 }); },
  a_toupie({ N, B, h, t }) { for (let i = 0; i < 3; i++) B(.08, .09, (700 + i * 130) * h, { q: 1.6, t: t + i * .05, att: .02 }); N(190 * h, .24, .06, 'sine', { f2: 300 * h }); },
  a_disque({ N, B, h }) { N(300 * h, .3, .05, 'sine', { f2: 410 * h, att: .03 }); B(.28, .1, 900 * h, { f2: 1500, q: 1.6, att: .04 }); },
  a_lucioles({ N, h, t }) { for (let i = 0; i < 2; i++) N((620 + i * 160) * h, .2, .035, 'sine', { f2: (760 + i * 180) * h, t: t + i * .05, att: .02 }); },
  a_givre({ N, E, h, t }) { E('f_harpe', .1, 1.9 * h, { d: .3 }); N(1050 * h, .2, .018, 'sine', { t: t + .03, att: .02 }); },
});
/* force de ces voix, mesurée sans rien faire entendre (outils/sons.js) */
Object.assign(FORCE_VOIX, { a_dagues: 1.51, a_epee: .78, a_lance: .91, a_faux: .37, a_katana: .89, a_griffes: 1.64, a_poings: .79, a_toupie: 2.48, a_tromblon: .43, a_mines: 4.64, a_fleau: .38, a_tambour: .23, a_aiguille: 1.97, a_disque: 2.55, a_lamevol: .99, a_rapiere: 1.52, a_boomerang: 5, a_bouclier: .72, a_marteau: .36, a_bombes: .77, a_fouet: .58, a_javelot: .59, a_fronde: 1.17, a_fil: 2.22, a_revolver: .69, a_aimant: .63, a_lucioles: 3.33, a_givre: 1.85, capte: 3.89, t_pierre: .74, t_metal: 1.1, t_bois: 1.04, t_coque: .75, t_poil: .54, t_gelee: 1.04, t_ombre: 1.26, t_tissu: .81, t_os: 2.17, t_verre: 2.05, a_trident: .61, a_gravite: .73, a_prisme: 3.78, a_graines: 4.31, a_meteore: 2.23, a_cartes: 5, a_bulles: 4.54, a_cor: 1.6, a_guidee: 4.47, a_paratonnerre: 1.53, inv: .89, tirmur: 1.26, rebond: .95, tourelle: .58, griffe: 1.24, arc: .58, foudre: 1.14, crit: .55, a_ricochet: .62, feu: 1.6, chaine: 1.15, lentille: 2.36 });
/* famille d'un bruit répété : [force, aigus gardés en Hz, temps mort entre deux] */
const REPETES = { arme: [.62, 3400, .06], coup: [.7, 3800, .07], petit: [.6, 2600, .13] };
const sorteSon = k => /^a_/.test(k) || ['arc', 'feu', 'foudre', 'chaine', 'lentille'].includes(k) ? 'arme' : /^t_/.test(k) || k === 'crit' ? 'coup' : ['rebond', 'tirmur', 'tourelle', 'inv', 'capte', 'griffe'].includes(k) ? 'petit' : null;
Son.las = {}; Son.autre = 1;
/* rend [force, filtre, sans écho] ; force 0 : le bruit est sauté */
Son.dose = function (k, t) {
  const f = sorteSon(k); if (!f) return [1, 0, 0]; const [g, hz, mort] = REPETES[f], L = this.las, n = (c, d) => { const q = L[c]; return q && q.t <= t ? q.n * Math.exp((q.t - t) / d) : 0; };
  if (L[k] && L[k].t <= t && t - L[k].t < mort) return [0, 0, 0]; const a = n(k, 1.5), b = n(f, .8); L[k] = { n: a + 1, t }; L[f] = { n: b + 1, t };
  return [g * this.autre * Math.max(.28, 1 / (1 + a * .3 + b * .07)), hz * Math.max(.6, 1 - a * .07), a > 1.2];
};
/* appui maintenu sur + ou − : un point, puis de plus en plus vite, puis par paquets */
{
  let b = null, t0 = 0, min = 0, tenu = false; const stop = () => { clearTimeout(min); if (b) { b = null; if (tenu && UI.tenuT) { UI.tenuT = 0; UI.heroMaj($('#fen').hidden ? undefined : 'talents'); } } };
  const pas = () => {
    if (!b) return; const d = Save.d.inf, u = (performance.now() - t0) / 1000, [f, k] = b, max = f === 'point' ? ptsInf(d) : d.tal[k] || 0, n = Math.min(max, u < 1.6 ? 1 : Math.ceil(Math.exp((u - 1.6) * 1.1))); if (n < 1 || $('#fen').hidden) return stop();
    tenu = true; d.tal[k] = (d.tal[k] || 0) + (f === 'point' ? n : -n); UI.tenuT = 1; UI.heros('talents'); min = setTimeout(pas, Math.max(45, 190 - u * 95));
  };
  document.addEventListener('pointerdown', e => { stop(); tenu = false; const q = e.target.closest && e.target.closest('.pmT .plusT'); if (!q || q.disabled || e.button) return; b = q.dataset.a.split(':'); t0 = performance.now() + 380; min = setTimeout(pas, 380); });
  for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, stop);
  /* le clic qui suit un appui maintenu ne compte pas en plus */
  addEventListener('click', e => { if (tenu) { tenu = false; if (e.target.closest && e.target.closest('.plusT')) { e.stopPropagation(); e.preventDefault(); } } }, true);
  addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.plusT')) e.preventDefault(); });
}
