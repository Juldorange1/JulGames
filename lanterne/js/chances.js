/* Chances de trouver une rareté, écrites pour être lues : un pourcentage, ou « 1 sur tant » quand il est minuscule */
'use strict';
/* « Dépassée » : l'étage donne toujours mieux */
const pourcent = v => v === 0 ? 'Dépassée' : v >= .0995 ? Math.round(v * 100) + ' %' : v >= .001 ? (v * 100).toFixed(1).replace('.', ',') + ' %' : v < 1e-9 ? '≈ 0 %' : (n => { const u = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1), k = Math.round(n / u) * u; return '1 sur ' + (k >= 1e6 ? fmtN(Math.round(k / 1e6)) + (k < 1.5e6 ? ' million' : ' millions') : fmtN(k)); })(1 / v);
Object.assign(UI, {
  ditChance(i) {
    if (!i) return '<p>C’est celle des armes de départ. Au sol, tu trouves toujours mieux.</p>'; const d = Save.d.inf, s = statsInf(d), E = Math.max(d.dep, 1), l = i < 5 ? `<p>Hors Infini : <b>${pourcent(chancesArme(1)[i])}</b> à l’étage 1, <b>${pourcent(chancesArme(19)[i])}</b> à l’étage 10.</p>` : '';
    return `${l}<p>Infini, étage ${E} : <b>${pourcent(chancesInf(E, 1)[i])}</b> sans fortune, <b style="color:#ffd84f">${pourcent(chancesInf(E, s.ch)[i])}</b> avec la tienne.</p><p>Élites, maîtres et trésors ont plusieurs essais : le meilleur reste.</p>`;
  },
});
Object.assign(UI.act, { chE(v) { const e = this.chE || 1; this.chE = borne(+v < 0 ? Math.ceil(e / 10) * 10 - 10 : Math.floor(e / 10) * 10 + 10, 1, 300); this.chP = undefined; this.heros('chances'); }, chP(i) { this.chP = +i; this.heros('chances'); } });
