/* Voix propres à chaque arme, matière et piège, et débris qui vont avec : pierre, métal, chair, tissu, coquille, lumière.
   Les sons sont fabriqués sur place et mélangés à des enregistrements du dossier sfx/. */
'use strict';
/* de quoi est fait chaque monstre (son du coup reçu et débris) */
const FAMILLE = { titan: 'pierre', broyeur: 'pierre', serpent: 'coque', kraken: 'gelee', dragon: 'coque', scorpion: 'coque', cavalier: 'poil', scarabee: 'coque', loup: 'poil', archer: 'tissu', pantin: 'bois', crabe: 'pierre', salamandre: 'gelee', hurleuse: 'ombre', totem: 'bois', ballon: 'tissu', cryomage: 'tissu', nuee: 'coque', golem: 'pierre', statue: 'pierre', boutefeu: 'pierre', sentinelle: 'metal', lancier: 'metal', duelliste: 'metal', tourelle: 'metal', mortier: 'metal', horloger: 'metal', sonneur: 'metal', mimic: 'bois', rampant: 'coque', ver: 'coque', hydre: 'coque', taupe: 'poil', brute: 'poil', minotaure: 'poil', tisseuse: 'coque', matriarche: 'coque', gelee: 'gelee', geleton: 'gelee', sangsue: 'gelee', cracheur: 'gelee', oeuf: 'gelee', meduse: 'gelee', oeil: 'gelee', ombre: 'ombre', fantome: 'ombre', assassin: 'ombre', neant: 'ombre', eteigneur: 'ombre', veilleur: 'ombre', chaman: 'tissu', necro: 'tissu', voleur: 'tissu', roi: 'os', jumeau: 'gelee', miroir: 'verre', soleil: 'verre' };
const VOIX = {
  /* armes */
  a_dagues({ B, E, un, h }) { E(un('swish1', 'swish2'), .18, 1.8, { d: .14 }); B(.05, .12, 4200 * h, { f2: 2000, q: 2.5 }); },
  a_epee({ N, B, E, un, h }) { E(un('swish1', 'swish2', 'swish3'), .3, 1.1); B(.12, .1, 2400 * h, { f2: 1000, q: 2 }); N(1900 * h, .18, .012, 'triangle'); },
  a_lance({ B, E, t }) { E('swish3', .28, 1.35, { d: .2 }); B(.05, .12, 1800, { f2: 3400, q: 1.5, t: t + .02 }); },
  a_faux({ N, B, E, h }) { E('swish2', .34, .72); B(.26, .13, 900 * h, { f2: 3000, q: 2.4 }); N(740 * h, .4, .016, 'triangle', { f2: 700 }); },
  a_katana({ N, B, E, h, t }) { E('swish1', .26, 1.45, { d: .18 }); N(2600 * h, .5, .02, 'sine', { t: t + .02 }); N(3900 * h, .35, .01, 'sine', { t: t + .02 }); B(.05, .16, 5000, { q: 3 }); },
  a_griffes({ B, E, t }) { for (let i = 0; i < 3; i++) B(.05, .13, 3000 + i * 500, { f2: 1200, q: 2, t: t + i * .022 }); E('swish1', .16, 1.7, { d: .14 }); },
  a_poings({ N, B, E, h }) { E('touche1', .24, .95, { d: .3 }); N(120 * h, .12, .32, 'sine', { f2: 48 }); B(.04, .1, 700); },
  a_toupie({ N, B, h, t }) { for (let i = 0; i < 4; i++) B(.05, .12, (1500 + i * 260) * h, { q: 4, t: t + i * .04 }); N(300 * h, .22, .05, 'triangle', { f2: 520 }); },
  a_tromblon({ N, B, E, h }) { E('explo_petite', .4, 1.2, { d: .5 }) || B(.3, .4, 500, { f2: 90 }); B(.09, .34, 1600 * h, { f2: 300, q: .5 }); N(110, .2, .36, 'sine', { f2: 36 }); },
  a_mines({ N, B, t }) { B(.04, .14, 900); N(420, .07, .07, 'triangle', { t: t + .08 }); N(630, .07, .05, 'triangle', { t: t + .16 }); },
  a_fleau({ N, B, E, h, t }) { E('swish2', .3, .6); for (let i = 0; i < 3; i++) B(.06, .1, (2800 + i * 500) * h, { q: 7, t: t + i * .045 }); N(82, .2, .22, 'sine', { f2: 40, t: t + .05 }); },
  a_tambour({ N, B, h }) { N(105 * h, .5, .55, 'sine', { f2: 52 }); N(210 * h, .16, .12, 'triangle', { f2: 110 }); B(.05, .14, 500, { q: .7 }); },
  a_aiguille({ N, E, B }) { E('swish3', .14, 2.3, { d: .12 }); N(1900, .07, .06, 'triangle', { f2: 3400 }); B(.03, .08, 6000, { q: 2 }); },
  a_disque({ N, B, h }) { N(520 * h, .35, .035, 'sawtooth', { f2: 780 }); B(.3, .1, 1700 * h, { f2: 3200, q: 5 }); },
  a_lamevol({ N, E, h, t }) { E('swish1', .22, 1.3); N(1320 * h, .5, .025, 'sine'); N(1980 * h, .4, .014, 'sine', { t: t + .03 }); },
  a_rapiere({ N, E, B }) { E('swish3', .2, 2, { d: .13 }); N(2900, .22, .02, 'sine'); B(.03, .1, 5200, { q: 3 }); },
  a_boomerang({ B, t, h }) { for (let i = 0; i < 4; i++) B(.08, .1, 700 * h, { f2: 1300, q: 1.6, t: t + i * .085, att: .03 }); },
  a_bouclier({ N, B, E, h }) { E('swish2', .2, .9, { d: .2 }); N(420 * h, .3, .06, 'triangle', { f2: 380 }); N(1010 * h, .2, .02, 'triangle'); B(.04, .1, 1500); },
  a_marteau({ N, B, E, h }) { E('tir_lourd', .36, .75) || B(.25, .3, 300, { f2: 90 }); E('swish2', .2, .55); N(80 * h, .4, .46, 'sine', { f2: 32 }); },
  a_bombes({ N, B, E, t }) { E('swish2', .18, .9, { d: .2 }); for (let i = 0; i < 4; i++) B(.03, .06, 3800, { q: 2, t: t + .08 + i * .05 }); N(260, .12, .06, 'triangle', { f2: 420 }); },
  a_fouet({ N, B, E, t }) { E('swish2', .26, 1.1, { d: .16 }); B(.025, .5, 3800, { q: .5, t: t + .075 }); B(.16, .13, 2400, { f2: 500, q: .6, t: t + .085 }); N(700, .04, .12, 'triangle', { f2: 180, t: t + .075 }); },
  a_javelot({ N, B, E }) { E('swish3', .32, .8); B(.3, .14, 700, { f2: 2600, q: 1.6 }); N(190, .16, .14, 'triangle', { f2: 90 }); },
  a_fronde({ N, B, E }) { E('swish3', .2, 1.6, { d: .15 }); N(520, .07, .16, 'triangle', { f2: 200 }); B(.035, .2, 2600); },
  a_fil({ N, B, h, t }) { N(980 * h, .7, .045, 'triangle', { f2: 960 }); N(1960 * h, .5, .02, 'sine'); B(.04, .1, 5200, { q: 4, t: t + .01 }); },
  a_revolver({ N, B, E, h }) { E('explo_petite', .28, 1.7, { d: .28 }); B(.06, .4, 2400 * h, { f2: 500, q: .4 }); N(180 * h, .1, .3, 'triangle', { f2: 50 }); },
  a_aimant({ N, B, h }) { N(70 * h, .5, .36, 'sine', { f2: 200 }); N(240 * h, .4, .05, 'sawtooth', { f2: 620 }); B(.3, .14, 600, { f2: 2400, q: 2 }); },
  a_lucioles({ N, h, t }) { for (let i = 0; i < 3; i++) N((1150 + i * 230) * h, .16, .03, 'sine', { f2: (1500 + i * 240) * h, t: t + i * .035 }); },
  a_givre({ N, B, h, t }) { B(.09, .1, 5200 * h, { q: 2 }); for (let i = 0; i < 2; i++) N((2100 + i * 620) * h, .3, .022, 'triangle', { t: t + i * .03 }); },
  recharge({ N, B, t }) { B(.03, .2, 2600, { q: 3 }); B(.03, .2, 3400, { q: 3, t: t + .07 }); N(880, .2, .08, 'triangle', { t: t + .1 }); N(1320, .3, .07, 'triangle', { t: t + .16 }); },
  enraye({ N, B }) { B(.05, .2, 900, { q: 4 }); N(150, .14, .09, 'square', { f2: 110 }); },
  capte({ N, B, h }) { N(330 * h, .12, .08, 'triangle', { f2: 700 }); B(.05, .1, 3200, { q: 5 }); },
  glace({ N, B, E, t, h }) { E('verre1', .26, 1.3, { d: .7 }); B(.3, .16, 5200, { f2: 1800, q: .8 }); for (let i = 0; i < 4; i++) N((1700 + i * 430) * h, .5, .02, 'sine', { t: t + i * .04 }); },
  feinte({ N, B }) { N(620, .09, .06, 'triangle', { f2: 880 }); B(.06, .06, 2600); },
  /* coups reçus, selon la matière */
  t_pierre({ N, B, E, h }) { E('choc3', .24, 1.4, { d: .25 }); B(.07, .22, 900 * h, { f2: 260 }); N(150 * h, .08, .2, 'triangle', { f2: 80 }); },
  t_metal({ N, B, E, h }) { E('parade', .13, 1.35, { d: .3 }); N(1240 * h, .26, .035, 'triangle'); N(1870 * h, .2, .02, 'triangle'); B(.03, .16, 4200, { q: 3 }); N(200, .07, .16, 'triangle', { f2: 90 }); },
  t_bois({ N, B, E, h }) { E('casse', .14, 1.5, { d: .2 }); N(260 * h, .07, .24, 'triangle', { f2: 130 }); B(.05, .14, 1100); },
  t_coque({ N, B, E, un, h }) { E(un('touche1', 'touche2'), .24, 1.3, { d: .4 }); B(.05, .2, 2000 * h, { f2: 700, q: 1.4 }); N(300 * h, .06, .12, 'triangle', { f2: 120 }); },
  t_poil({ N, E, un, h }) { E(un('touche1', 'touche2'), .32, .85, { d: .5 }); N(110 * h, .12, .32, 'sine', { f2: 50 }); },
  t_gelee({ N, B, E, un, h }) { E(un('touche1', 'touche2'), .18, 1.2, { d: .3 }); B(.1, .2, 520 * h, { f2: 1100, q: 2.4 }); N(170 * h, .12, .18, 'sine', { f2: 330 }); },
  t_ombre({ N, B, h }) { B(.18, .16, 900 * h, { f2: 300, q: 1 }); N(240 * h, .2, .12, 'sine', { f2: 110 }); },
  t_tissu({ N, B, E, un, h }) { E(un('touche1', 'touche2'), .24, 1, { d: .4 }); B(.07, .12, 1500 * h, { q: .6 }); N(150 * h, .08, .18, 'triangle', { f2: 70 }); },
  t_os({ N, B, h, t }) { for (let i = 0; i < 3; i++) N((820 + i * 170) * h, .05, .09, 'triangle', { t: t + i * .02 }); B(.04, .14, 1600); },
  t_verre({ N, B, E, h }) { E('verre1', .13, 1.7, { d: .25 }); N(1650 * h, .22, .04, 'triangle'); B(.03, .1, 6000); },
  /* morts, selon la matière */
  m_pierre({ N, B, E, t, h }) { E('explo_petite', .3, .8, { d: .7 }); for (let i = 0; i < 5; i++) B(.08, .13, (420 + Math.random() * 500) * h, { t: t + .05 + i * .06 }); N(90 * h, .3, .3, 'sine', { f2: 38 }); },
  m_metal({ N, B, E, t, h }) { E('casse', .24, .9, { d: .7 }); for (let i = 0; i < 4; i++) N((900 + Math.random() * 1100) * h, .22, .03, 'triangle', { t: t + i * .06 }); B(.2, .14, 2600, { f2: 700 }); },
  m_bois({ N, B, E, h }) { E('casse', .34, 1.1, { d: .7 }); N(130 * h, .2, .24, 'triangle', { f2: 50 }); B(.12, .16, 900); },
  m_coque({ N, B, E, h, t }) { E('choc3', .24, 1.2, { d: .4 }); B(.06, .3, 1900 * h, { f2: 500, q: 1 }); B(.18, .14, 600, { f2: 200, t: t + .05 }); N(180 * h, .22, .14, 'triangle', { f2: 50 }); },
  m_poil({ N, E, un, h }) { E(un('cri1', 'cri3', 'cri4'), .2, .8, { d: .7 }); E('choc3', .22, .8, { d: .4 }); N(110 * h, .3, .24, 'triangle', { f2: 38 }); },
  m_gelee({ N, B, h, t }) { B(.22, .3, 420 * h, { f2: 1300, q: 1.6 }); for (let i = 0; i < 4; i++) N((210 + i * 90) * h, .1, .07, 'sine', { t: t + .04 + i * .045, f2: 520 }); },
  m_ombre({ N, B, h }) { B(.7, .18, 1400 * h, { f2: 200, q: 1.4, att: .04 }); N(330 * h, .7, .12, 'sine', { f2: 70 }); },
  m_tissu({ N, B, E, un, h }) { E(un('cri1', 'cri3'), .14, 1.2, { d: .5 }); B(.3, .13, 1200 * h, { f2: 300, q: .7 }); N(140 * h, .22, .16, 'triangle', { f2: 48 }); },
  m_os({ N, B, h, t }) { for (let i = 0; i < 9; i++) N((520 + Math.random() * 800) * h, .06, .06, 'triangle', { t: t + i * .045 }); B(.2, .14, 700, { f2: 180 }); },
  m_verre({ N, B, E, h, t }) { E('verre1', .34, 1, { d: 1 }); for (let i = 0; i < 5; i++) N((1500 + Math.random() * 1800) * h, .5, .018, 'sine', { t: t + i * .05 }); B(.15, .12, 5000); },
  maitre({ N, B, E, t }) { E('explo_grosse', .6, .75); E('gong', .3, .55); N(44, 2.4, .5, 'sine', { f2: 24 }); B(1.6, .16, 300, { f2: 2400, att: .7, q: .7 }); [196, 294, 392, 587].forEach((f, i) => N(f, 2.6, .06, 'sine', { t: t + .5 + i * .16, att: .2 })); },
  /* pièges : ce qu'on entend avant de les voir */
  p_piques({ N, B, E }) { B(.06, .26, 3400, { q: 3 }); N(1500, .1, .03, 'triangle'); E('swish3', .16, 1.4, { d: .15 }); },
  p_feu({ B }) { B(.6, .3, 420, { q: .5, f2: 700 }); B(.3, .1, 2400, { q: .7 }); },
  p_lame({ B, E }) { E('swish2', .14, .8, { d: .3 }); B(.24, .09, 1400, { f2: 2600, q: 4, att: .08 }); },
  p_choc({ N, B, E }) { E('explo_petite', .3, .7, { d: .5 }); N(62, .3, .4, 'sine', { f2: 30 }); B(.12, .16, 380); },
  p_trait({ B, E }) { E('swish3', .16, 2, { d: .13 }); B(.04, .16, 2600); },
  p_lumiere({ N, B }) { N(520, .5, .05, 'sawtooth', { f2: 700, att: .04 }); B(.4, .08, 3200, { q: 3 }); },
};
/* force de chaque son, réglée d'après son niveau mesuré : aucun ne sort du lot */
const FORCE_VOIX = { a_dagues: 1.08, a_epee: .59, a_lance: .96, a_faux: .44, a_katana: .92, a_griffes: 1.51, a_poings: .68, a_toupie: 3.20, a_tromblon: .97, a_mines: 2.40, a_fleau: .79, a_tambour: .48, a_aiguille: 2.03, a_disque: 3.20, a_lamevol: 1.14, a_rapiere: 1.44, a_boomerang: 3.20, a_bouclier: .94, a_marteau: .61, a_bombes: 1.05, a_fouet: .72, a_javelot: .70, a_fronde: 1.33, a_fil: 2.71, a_revolver: .82, a_aimant: .40, a_lucioles: 2.40, a_givre: 2.40, recharge: 2.31, enraye: 1.62, capte: 2.86, glace: .74, feinte: 2.40, t_pierre: .90, t_metal: 1.27, t_bois: 1.10, t_coque: .84, t_poil: .64, t_gelee: 1.16, t_ombre: 1.38, t_tissu: .92, t_os: 2.24, t_verre: 1.67, m_pierre: .66, m_metal: 1.12, m_bois: .55, m_coque: 1.25, m_poil: .90, m_gelee: 3.20, m_ombre: 1.23, m_tissu: 1.55, m_os: 3.20, m_verre: .87, maitre: .72, p_piques: 1.50, p_feu: 1.82, p_lame: 1.07, p_choc: .40, p_trait: 1.62, p_lumiere: 3.20 };
/* quel son pour quel piège */
const PSON = { vapeur: 'feu', croix: 'lumiere', onde: 'choc', orbe: 'lame', piques: 'piques', jet: 'feu', flamme: 'feu', bruleur: 'feu', geyser: 'feu', scie: 'lame', barre: 'lame', balancier: 'lame', helice: 'lame', girouette: 'lame', ronde: 'lame', roue: 'lame', presse: 'choc', pluie: 'choc', pilon: 'choc', dard: 'trait', rayon: 'lumiere', laser: 'lumiere', rideau: 'lumiere' };
/* formes et teintes des morceaux */
const MORCEAUX = {
  pierre: [7, ['#b8ac94', '#7c705c', '#d8ccb0'], c => { c.moveTo(-1, -.4); c.lineTo(-.2, -1); c.lineTo(.9, -.5); c.lineTo(.7, .7); c.lineTo(-.6, .8); }], metal: [7, ['#e4e8f2', '#8a94a8', '#d8b060'], c => { c.moveTo(-1, -.5); c.lineTo(1, -.7); c.lineTo(.8, .4); c.lineTo(-.7, .6); }], bois: [7, ['#c08a4c', '#7a4c22', '#ffd87a'], c => { c.rect(-1.2, -.35, 2.4, .7); }], coque: [7, null, c => { c.moveTo(-1, .5); c.quadraticCurveTo(0, -1.3, 1, .5); c.quadraticCurveTo(0, 0, -1, .5); }], poil: [8, null, c => { c.moveTo(-1, 0); c.quadraticCurveTo(0, -.6, 1, 0); c.quadraticCurveTo(0, .3, -1, 0); }],
  gelee: [8, null, c => { c.arc(0, 0, .7, 0, TAU); }], ombre: [8, null, c => { c.moveTo(-1.3, 0); c.quadraticCurveTo(0, -.7, 1.3, 0); c.quadraticCurveTo(0, .7, -1.3, 0); }], tissu: [7, null, c => { c.moveTo(-.9, -.8); c.lineTo(.9, -.5); c.lineTo(.5, .9); c.lineTo(0, .4); c.lineTo(-.7, .8); }], os: [8, ['#f6eed8', '#d0c4a0'], c => { c.rect(-1, -.22, 2, .44); c.moveTo(-.7, 0); c.arc(-1, -.25, .34, 0, TAU); c.arc(-1, .25, .34, 0, TAU); c.moveTo(1.3, -.25); c.arc(1, -.25, .34, 0, TAU); c.arc(1, .25, .34, 0, TAU); }], verre: [9, ['#ffffff', '#c8e4ff', '#9ac0f0'], c => { c.moveTo(-.8, .6); c.lineTo(.2, -1.2); c.lineTo(.8, .7); }],
};
Object.assign(Rendu.prototype, {
  /* morceaux projetés qui tournent, ralentissent et restent un instant au sol */
  morceaux(x, y, k, r, boss) {
    if (this.pal > 1 || this.fx.length > 60) return; const f = FAMILLE[k] || 'poil', [n0, cols, tr] = MORCEAUX[f], col = hexR(MONSTRES[k].c), n = boss ? 26 : n0, l = []; for (let i = 0; i < n; i++) { const a = i * TAU / n + Math.random() * .6; l.push([a, r * (.9 + Math.random() * (boss ? 5 : 2.2)), Math.random() * TAU, (Math.random() - .5) * 16, r * (.13 + Math.random() * .16) * (boss ? .7 : 1), cols ? cols[i % cols.length] : rgb(col.map(q => Math.min(255, q * [.55, 1, 1.4][i % 3])))]); }
    const vole = f === 'ombre'; this.ajout({ x, y, d: vole ? .9 : 1.5, lum: 0, des: (c, k) => { const d = 1 - (1 - Math.min(1, k * (vole ? 1 : 2.4))) ** 3; c.globalAlpha = Math.min(1, (1 - k) * 2.2); c.strokeStyle = 'rgba(10,6,12,.85)'; for (const [a, v, g, w, s, co] of l) { c.save(); c.translate(x + Math.cos(a) * v * d, y + Math.sin(a) * v * d - (vole ? k * 34 : Math.sin(Math.min(1, k * 2.4) * Math.PI) * 12)); c.rotate(g + w * d); const z = s * (f === 'gelee' || vole ? 1 - k * .8 : 1); c.scale(z, z); c.lineWidth = 1.3 / Math.max(1, z); c.fillStyle = co; c.beginPath(); tr(c); c.closePath(); c.fill(); if (!vole) c.stroke(); c.restore(); } } });
  },
  /* mort d'un maître : rayons de lumière, onde, gerbe de morceaux */
  finMaitre(x, y, r, col) {
    this.ajout({ x, y, d: 1.5, lum: 620, col, des: (c, k) => { c.translate(x, y); c.globalCompositeOperation = 'lighter'; const f = (1 - k) ** 1.4; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + k * .7 + i % 3 * .1, l = r * (3 + (i % 4)) * Math.min(1, k * 5), w = .07 + (i % 3) * .03; const g = c.createRadialGradient(0, 0, 0, 0, 0, l); g.addColorStop(0, `rgba(255,255,255,${f * .7})`); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); c.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l); c.fill(); } this.tampon(c, 'etoile', '#ffffff', 0, 0, r * 7 * f, k, f); } });
    for (let i = 0; i < 3; i++) this.cercle(x, y, r * (4 + i * 3), i ? col : '#ffffff', .5 + i * .3, 0, 14 - i * 3); this.sec = Math.max(this.sec, 16);
  },
  /* trace du coup sur le monstre : une entaille dans le sens de la frappe */
  entaille(x, y, r, fort, a) { this.ajout({ x, y, d: fort ? .2 : .14, lum: 0, des: (c, k) => { c.translate(x, y); c.rotate(a); c.globalCompositeOperation = 'lighter'; const l = r * (fort ? 2.4 : 1.6) * (.5 + Math.min(1, k * 3) * .5), w = r * (fort ? .22 : .13) * (1 - k); c.fillStyle = fort ? '#fff0b0' : '#ffffff'; for (const s of fort ? [-.35, .35] : [0]) { c.save(); c.rotate(s); c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -w, l, 0); c.quadraticCurveTo(0, w, -l, 0); c.fill(); c.restore(); } } }); },
});
/* pièges proches : on les entend se déclencher, ou passer s'ils tournent sans arrêt */
const sonsPieges = (M, moi, S) => { for (const q of M.pieges) { const d = dist(q.x, q.y, moi.x, moi.y); if (d > 460 + (q.l || 0)) { q.sOn = 1; continue; } const f = formePiege(q, M.T); if (!f) continue; const k0 = PSON[q.k], on = k0 === 'boum' ? f.u > 0 ? 1 : 0 : f.on ? 1 : 0, k = k0 === 'boum' ? 'feu' : k0; if (!k) continue; if (k === 'lame') { q.sT = (q.sT || 0) - 1; const e = dist(f.x, f.y, moi.x, moi.y); if (q.sT <= 0 && e < 190 + (q.l || 0) * .4) { q.sT = 34; S('p_lame', f.x, f.y); } } else if (on && !q.sOn) S('p_' + k, f.x || q.x, f.y || q.y); q.sOn = on; } };
