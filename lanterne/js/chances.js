/* Chances de trouver une rareté, écrites pour être lues : un pourcentage, ou « 1 sur tant » quand il est minuscule */
'use strict';
/* la partie en cours, si l'on regarde depuis un combat */
const enPartie = () => Jeu.etat === 'jeu' && !Jeu.fini && Jeu.M && !Jeu.M.demo && Jeu.M.prof > 0 ? Jeu.M : null;
/* « Dépassée » : l'étage donne toujours mieux */
const pourcent = v => v === 0 ? 'Dépassée' : v >= .0995 ? Math.round(v * 100) + ' %' : v >= .001 ? (v * 100).toFixed(1).replace('.', ',') + ' %' : v < 1e-9 ? '≈ 0 %' : (n => { const u = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1), k = Math.round(n / u) * u; return '1 sur ' + (k >= 1e6 ? fmtN(Math.round(k / 1e6)) + (k < 1.5e6 ? ' million' : ' millions') : fmtN(k)); })(1 / v);
/* Infini : rareté qu'on ne trouve plus, trop faible pour ses deux armes */
const finieR = i => { const M = enPartie(), d = Save.d.inf; return i > 0 && Vus.a('rar', i) && (M && M.mode === 'infini' ? M.j.every(p => tropFaible(i, p.armes)) : tropFaible(i, d.main.map(k => d.arme[k] || {}))); };
/* Infini : sur les armes vraiment trouvées, la part de chaque rareté. SOURCES : [essais, part des armes], compté par des robots (sol, élites, coffres, maîtres, stèles) ;
   le meilleur essai reste, et les raretés trop faibles n'apparaissent plus : les autres en deviennent plus fréquentes */
const SOURCES = [[1, .32], [1.5, .1], [2, .5], [2.4, .05], [3, .03]];
function chancesVues(P, k) { const c = chancesInf(P, k), l = Array(40).fill(0); for (const [n, w] of SOURCES) { const e = Math.floor(n), u = n - e, G = x => x ** e * (1 - u + u * x); let F = 0, av = 0; for (let r = 0; r < 40; r++) { F = Math.min(1, F + c[r]); /* toute petite chance : calcul direct, sans perte de précision */ l[r] += w * (c[r] < 1e-6 ? c[r] * n * F ** (n - 1) : G(F) - G(av)); av = F; } } for (let r = 0; r < 40; r++) if (finieR(r)) l[r] = 0; const T = l.reduce((a, b) => a + b, 0); return T > 0 ? l.map(v => v / T) : l; }
Object.assign(UI, {
  ditChance(i) {
    if (!i) return '<p>C’est celle des armes de départ. Au sol, tu trouves toujours mieux.</p>'; const M = enPartie(), d = Save.d.inf, s = statsInf(d), E = M ? M.prof : Math.max(d.dep, 1);
    if (M && M.mode !== 'infini') { const n = M.nivA, C = chancesArme(n), D = M.mode === 'duel', v = D ? i === 2 ? C[2] + C[3] + C[4] : i > 2 ? 0 : C[i] : C[i] || 0; return `<p>${M.desc && !D ? `Ici, étage ${M.prof}` : 'En ce moment'} : ${v ? `<b>${pourcent(v)}</b> de chance` : '<b>impossible à trouver</b>'}.</p>${D ? '' : '<p>Élites, maîtres et trésors donnent souvent mieux.</p>'}`; }
    const l = !M && i < 5 ? `<p>Hors Infini : <b>${pourcent(chancesArme(1)[i])}</b> à l’étage 1, <b>${pourcent(chancesArme(19)[i])}</b> à l’étage 10.</p>` : '';
    if (finieR(i)) return `${l}<p>En Infini, tu n’en trouves plus : elle est trop faible pour tes armes.</p>`;
    return `${l}<p>${M ? 'Ici' : 'Infini'}, étage ${E} : <b>${pourcent(chancesVues(E, 1)[i])}</b> sans fortune, <b style="color:#ffd84f">${pourcent(chancesVues(E, s.ch)[i])}</b> avec la tienne.</p><p>C’est la part de toutes les armes que tu trouves, élites, maîtres et trésors compris.</p>`;
  },
});
/* Infini : choisir n'importe quel étage de départ */
Object.assign(UI, {
  etageI() {
    const d = Save.d.inf; this.etN = borne(this.etN || d.dep || 1, 1, depMax(d)); const b = n => `<button class="puce rond" style="--c:#ff9ae0" data-a="etI:${n}">${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`;
    this.fenetre('descente', '#ff9ae0', 'Étage de départ', `<div class="ligne centre etI">${[-100, -10, -1].map(b).join('')}<input id="etN" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Étage" value="${this.etN}">${[1, 10, 100].map(b).join('')}</div><div class="ligne centre"><button class="puce" style="--c:#ff9ae0" data-a="etV:${d.camp}">Mon camp : ${d.camp}</button>${d.max > 1 ? `<button class="puce" style="--c:#ffd84f" data-a="etV:${d.max}">Mon record : ${d.max}</button>` : ''}<button class="puce" style="--c:#ff9ae0" data-a="etV:${depMax(d)}">Le plus loin : ${depMax(d)}</button></div><p id="etD"></p>`, [['Partir de là', 'etOk'], ['Annuler', 'fermer']]);
    const i = $('#etN'); i.oninput = () => { i.value = i.value.replace(/\D/g, ''); this.etN = borne(+i.value || 1, 1, depMax(d)); this.ditEt(); }; i.onblur = () => { i.value = this.etN; }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') this.act.etOk.call(this); if (e.key === 'Escape') i.blur(); }; this.ditEt();
  },
  ditEt() { const d = Save.d.inf; $('#etD').innerHTML = this.etN > Math.max(1, d.max) ? 'Plus loin que ton record : tout compte dès que tu finis ce premier étage.' : `Toutes tes parties partiront de là. Au plus : ${DEP_PLUS} étages après ton record.`; },
  poseEt(n) { this.etN = borne(n, 1, depMax(Save.d.inf)); $('#etN').value = this.etN; this.ditEt(); },
});
Object.assign(UI.act, { etageI() { this.etN = 0; this.etageI(); }, etI(n) { this.poseEt(+n < -1 && this.etN + +n < 1 ? 1 : this.etN + +n); }, etV(n) { this.poseEt(+n); }, etOk() { const d = Save.d.inf; d.dep = this.etN; if (d.rep) d.rep.off = 1; Save.ecrire(); this.fermer(); Reseau.role ? this.salon() : this.menu(); } });
Object.assign(UI.act, { chE(v) { const e = this.chE || 1; this.chE = borne(+v < 0 ? Math.ceil(e / 10) * 10 - 10 : Math.floor(e / 10) * 10 + 10, 1, ETAGE_MAX); this.chP = undefined; this.heros('chances'); }, chP(i) { this.chP = +i; this.heros('chances'); } });
