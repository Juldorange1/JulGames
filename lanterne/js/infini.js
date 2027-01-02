/* Mode Infini : un personnage gardé pour toujours, sans niveau maximum. Ici, seulement les règles (aucun accès à l'écran). */
'use strict';
const PV_J = 150, REL_R = 75, SALLES_ARMES = 10;
/* force des monstres selon l'étage du mode Infini : doucement jusqu'à l'étage 20, puis un peu plus vite que le personnage */
/* très bas, les armes ne progressent plus aussi vite : la montée continue quand même, sans fin */
const fondInf = (P, k, d) => 1 + k * Math.max(0, P - d);
const DURINF = [.005, .004, .002], plusInf = (P, k) => 1 + DURINF[k] * Math.max(0, P - 20), nivRef = P => 2 + 2.01 * (P - 1) - 14 * (1 - Math.exp((1 - P) / 60)), /* chaque niveau rend plus fort pour toujours : +0,3 %, sans fin. Les monstres suivent le niveau qu'on a normalement à cet étage */ PUIS = .003, puisInf = n => Math.exp(PUIS * (n - 1)), fondP = P => Math.exp(PUIS * (nivRef(P) - 2)) * (1 + .45 * (P - 1) / (P + 29)),
  /* très profond, la montée devient régulière : aucun étage n'est un mur, même à 5000 */ douxP = (P, e) => P > 450 ? (450 / P) ** e : 1,
  pvInf = P => fondP(P) / (1 + .2 * (P - 1) / (P + 29)) * douxP(P, 1.9) * (1 + .0085 * Math.max(0, P - 15)) * (1 + .06 * (P - 1)) * (1 + .003 * (P - 1)) * plusInf(P, 0) * fondInf(P, .0022, 130), dgInf = P => fondP(P) * douxP(P, 1.9) * (1 + .036 * (P - 1) + .00012 * (P - 1) ** 2) * plusInf(P, 1) * fondInf(P, .0045, 90);
const ST0 = { fo: 1, pvm: PV_J, ar: 1, cad: 1, das: 1, elan: 0, vit: 1, crit: 0, croc: 0, mir: 0, inv: 1, rage: 0, xp: 1, ch: 1, tro: 0, sab: 0, eti: 0, her: 0 };
/* talents : un point par niveau, aucun plafond */
const TALENTS = {
  force: { nom: 'Force', ico: 'epee', c: '#ffb457', desc: '+8 % de dégâts par point.' },
  vigueur: { nom: 'Vigueur', ico: 'coeur', c: '#ff5f7e', desc: '+10 % de vie par point.' },
  vivacite: { nom: 'Vivacité', ico: 'chrono', c: '#aef0c0', desc: 'Tu frappes plus souvent (jusqu’à une fois et demie plus vite).' },
  souffle: { nom: 'Souffle', ico: 'esquive', c: '#fff3b0', desc: 'Après une esquive, +5 % de dégâts par point pendant 1,5 s. Elles reviennent aussi plus vite.' },
  fortune: { nom: 'Fortune', ico: 'or', c: '#ffd84f', desc: 'Les armes trouvées sont plus souvent rares.' },
};
/* reliques : une par maître vaincu ; la même relique trouvée deux fois devient plus forte */
const RELIQUES = {
  sceptre: { nom: 'Sceptre', ico: 'flamme', c: '#ff9a50', desc: '+5 % de dégâts.' }, grenat: { nom: 'Grenat', ico: 'coeur', c: '#ff4b5c', desc: '+6 % de vie.' },
  croc: { nom: 'Croc', ico: 'crane', c: '#e8e0d0', desc: 'Chaque monstre tué rend un peu de vie.' },
  plume: { nom: 'Plume', ico: 'esquive', c: '#aef0ff', desc: 'Les esquives reviennent plus vite.' }, loupe: { nom: 'Loupe', ico: 'oeil', c: '#ffe14a', desc: 'Une chance de plus de faire double dégât.' },
  miroir: { nom: 'Éclat de miroir', ico: 'cristal', c: '#d8e8ff', desc: 'Le coup qui suit une esquive parfaite est encore plus fort.' }, talisman: { nom: 'Talisman', ico: 'sceau', c: '#c08aff', desc: 'Plus longtemps protégé après un coup reçu.' },
  bourse: { nom: 'Bourse', ico: 'pillage', c: '#ffd84f', desc: 'Les coffres et les monstres donnent de plus belles armes.' }, grimoire: { nom: 'Grimoire', ico: 'livre', c: '#a6d67c', desc: 'Plus d’expérience à chaque étage.' },
  bottes: { nom: 'Bottes', ico: 'fuite', c: '#d0b48a', desc: 'Tu cours un peu plus vite.' }, rage: { nom: 'Cœur de rage', ico: 'griffes', c: '#ff6a55', desc: 'Moins tu as de vie, plus tu frappes fort.' },
};
/* altérations : changent un étage du mode Infini, ou toute la partie du défi du jour */
const ALTER = {
  pieges: { nom: 'Mécanismes', ico: 'roue', c: '#dfe6f2', desc: 'Deux fois plus de pièges.' }, geants: { nom: 'Géants', ico: 'cornes', c: '#ff7a5a', desc: 'Deux fois moins de monstres, mais énormes.' },
  elites: { nom: 'Élites', ico: 'crane', c: '#ffe14a', desc: 'Beaucoup de monstres d’élite.' }, nuit: { nom: 'Pénombre', ico: 'lune', c: '#8a93e0', desc: 'Les lanternes éclairent moins loin.' },
  rapides: { nom: 'Fièvre', ico: 'fuite', c: '#ff6f61', desc: 'Monstres plus rapides, mais plus fragiles.' }, vagues: { nom: 'Marée', ico: 'vague', c: '#c08aff', desc: 'Les vagues arrivent presque deux fois plus vite.' },
  tresor: { nom: 'Trésor', ico: 'pillage', c: '#ffd84f', desc: 'Deux fois plus d’objets au sol.' }, explosif: { nom: 'Poudrière', ico: 'bombes', c: '#ff9a50', desc: 'Les monstres explosent en mourant : recule.' },
  verre: { nom: 'Verre', ico: 'cristal', c: '#9fe8ff', desc: 'Tout le monde frappe une fois et demie plus fort, toi comme les monstres.' }, portails: { nom: 'Carrefour', ico: 'balise', c: '#62e0ff', desc: 'Six téléporteurs dans l’étage.' },
};
const BENED = { f: { nom: 'Force', c: '#ffb457', desc: '+10 % de dégâts' }, r: { nom: 'Vie', c: '#ff7f9a', desc: '+10 % de vie' }, s: { nom: 'Vitesse', c: '#aef0c0', desc: '+4 % de vitesse' } };
const infNeuf = () => ({ niv: 1, xp: 0, tal: {}, rel: {}, arme: {}, main: ['lucioles', 'arc'], camp: 1, dep: 1, max: 0, boss: 0, T: 0, salles: 0, v: 52, relM: 0, relF: [] });
/* étages dont les maîtres ont déjà donné leur relique : tous ceux jusqu'à relM, puis la liste relF (étage × 10 + numéro du maître) */
const relFaite = (d, c) => Math.floor(c / 10) <= (d.relM || 0) || (d.relF || []).includes(c);
/* personnages d'avant la version 52 : les niveaux montent deux fois plus vite, on leur donne donc ceux qu'ils auraient */
function majInf(d) { if (d.v >= 52) return 0; const n = d.niv; d.v = 52; d.relM = Math.max(0, (d.max || 0) - 1); d.relF = []; if (d.max > 1) { d.niv = Math.max(d.niv, Math.round(nivRef(d.max))); d.xp = Math.min(d.xp, besoinInf(d.niv) * .9); } return d.don = d.niv - n; }
const ETAGE_MAX = 9999, /* départ libre, mais jamais plus de 15 étages au-delà du plus profond déjà atteint */ DEP_PLUS = 15, depMax = d => Math.min(ETAGE_MAX, Math.max(1, d.max || 1, d.camp || 1) + DEP_PLUS);
/* une rareté est trop faible à partir de cinq crans sous la moins rare de ses armes */
const CRANS_R = 5, tropFaible = (r, l) => r <= Math.min(...l.filter(Boolean).map(a => a.r || 0)) - CRANS_R;
const valEtage = P => 100 * (1 + .1 * (P - 1));
/* ce que rapportent les combats (max) et un étage fini (fin) : descendre paie un peu mieux, sans s'emballer */
const RENTE = { max: .92, fin: .78 }, rente = P => valEtage(P) * (RENTE.max - (RENTE.max - .8) * Math.exp((1 - P) / 25));
/* expérience pour passer au niveau suivant : au bon étage, chaque étage fini rapporte à peu près deux niveaux, au début comme à l'étage 5000 */
const besoinInf = L => Math.round(valEtage(L) * Math.min(1.5, .9 + L / 13) / (1 + 1.9 * L / (L + 25)));
/* part de l'expérience qu'on garde : un étage bien trop profond ne fait pas sauter dix niveaux, un étage bien trop facile rapporte peu */
const partXp = (n, P) => Math.min(1, valEtage(n + 8) / valEtage(P)) * Math.min(1, (1.8 * P + 14) / n) ** 6;
const ptsInf = d => d.niv - 1 - Object.values(d.tal).reduce((a, b) => a + b, 0);
function statsInf(d, mentor) {
  const t = k => d.tal[k] || 0, r = k => d.rel[k] || 0, sat = (x, k) => 1 - Math.exp(-x * k);
  const pu = puisInf(d.niv), s = { fo: pu * (1 + .08 * t('force')) * (1 + .05 * r('sceptre')), pvm: Math.round(PV_J * pu * (1 + .1 * t('vigueur')) * (1 + .06 * r('grenat'))), enc: .06 * r('encrier'), reg: .012 * sat(r('oeuf'), .15), ign: .25 * sat(r('ecaille'), .06), de: .5 * sat(r('de'), .1), ar: 1, cad: 1 / (1 + .5 * sat(t('vivacite'), .02)), das: 1 + 1.2 * sat(t('souffle') + 2 * r('plume'), .035), elan: .05 * t('souffle'), vit: 1 + .15 * sat(r('bottes'), .08), crit: .4 * sat(r('loupe'), .06), croc: r('croc') ? .006 * r('croc') ** .7 : 0, mir: .2 * r('miroir') ** .8, inv: 1 + .6 * sat(r('talisman'), .1), rage: .2 * r('rage') ** .8, xp: 1 + 1.2 * sat(r('grimoire'), .05), tro: .08 * r('trophee'), sab: .5 * sat(r('sablier'), .12), eti: .5 * sat(r('etincelle'), .12), her: .5 * sat(r('herbier'), .15), ch: 1 + .04 * t('fortune') + .06 * r('bourse') };
  /* un ami débutant est porté par le plus avancé de l'équipe */
  if (mentor) { s.fo = Math.max(s.fo, mentor.fo * .8); s.pvm = Math.max(s.pvm, Math.round(mentor.pvm * .85)); }
  for (const k in s) s[k] = Math.round(s[k] * 1e4) / 1e4; return s;
}
/* ce que vaut chaque talent en ce moment, reliques comprises */
const valTalent = (k, s) => { const f = v => '×' + (v >= 1000 ? fmtN(v) : v.toFixed(v < 100 ? 2 : 0).replace('.', ',')); return { force: 'Dégâts ' + f(s.fo), vigueur: 'Vie ' + fmtN(s.pvm), vivacite: 'Cadence ' + f(1 / s.cad), souffle: 'Après esquive ' + f(1 + s.elan), fortune: 'Rareté ' + f(s.ch) }[k]; };
/* répartition automatique : équilibrée, avec un peu de tout */
function repartirInf(d) { const P = { force: 3, vigueur: 3, vivacite: .7, souffle: 1.5, fortune: .6 }; while (ptsInf(d) > 0) { let b = null, bn = 1e9; for (const k in P) { const n = ((d.tal[k] || 0) + 1) / P[k]; if (n < bn) { bn = n; b = k; } } d.tal[b] = (d.tal[b] || 0) + 1; } }
/* donne de l'expérience ; renvoie le nombre de niveaux gagnés */
function gainInf(d, x, s, P = 1) { const n = d.niv; d.xp += x * s.xp * partXp(n, P); while (d.xp >= besoinInf(d.niv)) { d.xp -= besoinInf(d.niv); d.niv++; } return d.niv - n; }
/* anciennes parties : les éclats et les améliorations d'arme n'existent plus, tout devient de l'expérience */
function sansEclats(d) { let e = d.ecl || 0; for (const a of Object.values(d.arme || {})) { for (let i = 0; i < (a.p || 0); i++) e += Math.round(18 * (1 + i) ** 1.55); delete a.p; } delete d.ecl; if (e > 0) gainInf(d, e * 2.5, ST0); return d; }
const armeInf = (d, k, n) => { const a = d.arme[k] || {}; return { k, n, r: a.r || 0, w: typeRar(k, a.r, a.w) }; };
/* on garde d'une partie à l'autre les deux armes qu'on a en main */
function garderArmes(d, l) { d.main = l.map(a => a.k); d.arme = Object.fromEntries(l.map(a => [a.k, { r: a.r || 0, w: typeRar(a.k, a.r, a.w) }])); }
/* tant qu'on n'a jamais joué en Infini, les armes sont celles de la classe */
function armesClasse(d, cl) { if (d.max <= 1 && d.niv <= 1 && CLASSES[cl]) garderArmes(d, CLASSES[cl].arm.map(k => ({ k }))); }

/* on part de l'étage qu'on veut. Plus loin que son record, ses armes sont mises de côté : elles reviennent si ce premier étage n'est pas terminé */
function debutEssai(d, e) { if (!d.essai || d.essai.e !== e) d.essai = { e, main: d.main.slice(), arme: JSON.parse(JSON.stringify(d.arme)), salles: d.salles || 0 }; if (typeof UI !== 'undefined') UI.message('Finis cet étage pour garder tes trouvailles', '#ff9ae0'); }
function finEssai(d) { const q = d.essai; if (!q) return; d.main = q.main; d.arme = q.arme; d.salles = q.salles; delete d.essai; }

/* défi du jour : tout est fixé par la date, pareil pour tout le monde */
function defiJour(cle) {
  /* jamais facile : Cauchemar ou Enfer, avec deux altérations, dont au moins une qui complique vraiment */
  const h = new Hasard('defi:' + cle), a = h.melange(LISTE_ARMES.slice()), mut = h.choix(['geants', 'elites', 'nuit', 'rapides', 'vagues', 'pieges']);
  return { rob: h.ent(0, 1), diff: h.poids({ cauchemar: 3, enfer: 2 }), armes: [a[0], a[1]], cl: h.choix(LISTE_CLASSES), so: h.ent(0, 19), mut, mut2: h.choix(ALTER_H.filter(k => k !== mut)), lieu: h.choix(['crypte', 'racines', 'inonde', 'forge', 'cristal', 'horloge', 'nuit', 'arsenal']) };
}

/* ───── salles spéciales du mode Infini ───── coffre, autel, stèle : tout se fait en restant à côté */
Object.assign(Monde.prototype, {
  gagne(x) { if (this.mode !== 'infini') return; this.gx = (this.gx || 0) + x; /* versé souvent : quitter ou perdre la connexion ne fait presque rien perdre */ if (this.T - (this.tGain || 0) > 10) { this.tGain = this.T; this.verser(); } },
  /* une arme trouvée : les raretés sans fin n'existent qu'ici */
  tireA(hz, n, min = 0, ch = 1) { if (this.mode !== 'infini') return tirerArme(hz, n, min, ch); const q = tirerInf(hz, this.prof, min, this.chance / (1 + .03 * this.prof), Math.max(1, ch / this.chance)); return this.utileR(q.r) ? q : null; },
  /* bien trop faible pour toute l'équipe, et déjà vue : elle n'apparaît pas */
  utileR(r) { const l = this.j.filter(p => p.armes.some(Boolean)); return !l.length || l.some(p => !tropFaible(r, p.armes) || p.vuR && !p.vuR[r]); },
  verser() { if (this.gx > 0) this.tous({ t: 'gain', x: Math.round(this.gx) }); this.gx = 0; },
  /* toutes les dix salles finies, même en plusieurs parties, les deux armes changent au hasard ; la rareté reste */
  brasser(prem) { if (this.mode !== 'infini' || prem) return; this.salles = (this.salles || 0) + 1; if (this.salles < SALLES_ARMES) return; this.salles = 0; for (const p of this.j) { const l = this.hz.melange(LISTE_ARMES.filter(k => !p.armes.some(a => a && a.k === k))).slice(0, 2); this.ev(p.id, { t: 'brasse', l }); } },
  /* les nouveautés arrivent petit à petit, jusqu'à l'étage 50 */
  sallesInf(prend, pose, r) {
    const P = this.prof, l = [], loin = q => q.d + (q.s === 1 ? 5 : 0) + r.n() * 6; if (r.chance(.55)) l.push('coffre'); if (P >= 2 && r.chance(.4)) l.push('autel'); if (P >= 3 && r.chance(.4)) l.push('stele'); if (this.a('tresor')) l.push('coffre');
    for (const k of l) { const q = prend(q => q.d >= 3, loin); if (!q) continue; pose(k, q, k === 'autel' ? { b: r.choix(Object.keys(BENED)) } : {}); if (k === 'coffre') { this.groupe(q, 2.6 + Math.min(6, P * .24), r); if (P > 4) this.elitePres(q.c, q.l, { dort: 1 }); } }
  },
  majSalle(o, k, pr, dt) {
    const P = this.prof;
    if (o.k === 'coffre') { o.av = borne((o.av || 0) + (pr ? dt / 1.3 : -dt), 0, 1); if (o.av < 1) return; this.gagne(rente(P) * .45); this.ote(o, pr); this.fx('depot', o.x, o.y); if (this.hz.chance(.4)) this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA, 1, 1.5 * this.chance), x: o.x, y: o.y }); return; }
    if (o.act) {
      /* deux assauts : des élites, puis un champion et sa garde. Chacun doit être battu à temps, sinon le défi se referme */
      const reste = this.mo.some(m => m.stele === o.id); if (this.T < o.act + 2) return; if (reste) { o.av = borne(1 - (this.T - o.act) / 50, .01, 1); if (this.T < o.act + 50) return; for (const m of this.mo) if (m.stele === o.id) m.stele = 0; this.fx('dispar', o.x, o.y); this.tous({ t: 'msg', k: 'steleP' }); this.ote(o); return; }
      if (!o.ph) { o.ph = 1; o.act = this.T; this.tous({ t: 'msg', k: 'stele2' }); this.fx('assaut', o.x, o.y, { ty: 2 }); this.assautStele(o, 1); return; }
      this.gagne(rente(P) * 1.3); this.ajoute({ k: 'arme', ...this.tireA(this.hz, this.nivA, 1, 2 * this.chance), x: o.x + 60, y: o.y }); this.ajoute({ k: 'coeur', x: o.x, y: o.y }); this.fx('sceau', o.x, o.y); this.tous({ t: 'msg', k: 'stele' }); this.ote(o); return; }
    o.av = borne((o.av || 0) + (pr ? dt / 1.1 : -dt * .5), 0, 1); if (o.av < 1) return;
    if (o.k === 'autel') { this.tous({ t: 'ben', k: o.b }); for (const p of this.j) this.ev(p.id, { t: 'ben', k: o.b }); this.fx('secours', o.x, o.y); this.failleVers(o, 2.4 + this.pN * .38, this.hz.ent(1, 6)); if (P > 6) this.plus.push({ t: 4, f: () => { if (this.prof === P) this.failleVers(o, 1.8 + this.pN * .3); } }); this.ote(o); return; }
    o.act = this.T; o.av = 0; this.maj(o); this.fx('assaut', o.x, o.y, { ty: 2 }); this.assautStele(o, 0);
  },
  /* un monstre d'élite, choisi parmi ceux du lieu */
  especeElite() { const F = LIEUX[this.lieu].p, ok = Object.keys(F).filter(k => MONSTRES[k].prof <= this.app && !['nuee', 'mimic', 'jumeau', 'sangsue', 'voleur', 'sonneur', 'tourelle', 'mortier', 'ver', 'taupe'].includes(k)); return ok.length ? this.hz.choix(ok) : 'rampant'; },
  elitePres(c, l, o) { return this.creer(this.especeElite(), centre(c) + 34, centre(l) - 34, { el: this.hz.ent(1, 6), ...o }); },
  assautStele(o, ph) {
    const L = this.L; this.plus.push({ t: 1, f: () => { if (this.L !== L) return; const n = (ph ? 1 : 2) + Math.floor((this.nb + (this.prof > 14 ? 1 : 0)) / 2), pos = i => { const a = i * TAU / (n + 1) + 1; return [o.x + Math.cos(a) * 62, o.y + Math.sin(a) * 62]; }; for (let i = 0; i < n; i++) this.creer(this.especeElite(), ...pos(i), { el: this.hz.ent(1, 6), chasse: 1, cd: .8, stele: o.id });
      if (ph) { const m = this.creer(this.especeElite(), ...pos(n), { el: this.hz.ent(1, 6), chasse: 1, cd: .8, stele: o.id }); m.pv = m.pvm = Math.round(m.pvm * 2); m.r = Math.min(44, m.r * 1.35); m.df = 1.2; m.champ = 1; this.fx('rage', m.x, m.y); } } });
  },
});
