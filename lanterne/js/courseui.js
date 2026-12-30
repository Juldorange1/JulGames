/* Course entre deux équipes, côté écran */
'use strict';
Object.assign(UI, {
  /* une ligne de pastilles par équipe : on voit d'un coup d'œil qui est devant */
  hudK(M, p) {
    const C = M.cou, ran = e => `<span class="etgs" style="--c:${EQUIPE[e].c}"><b>${C.et[e]}</b>${Array.from({ length: C.but }, (_, i) => `<i${i < C.et[e] ? ' class="on"' : ''}></i>`).join('')}</span>`, l = M.objets.filter(o => o.k === 'sceau' && M.coteK(o) === p.eq && etageK(C, o) === C.et[p.eq]), n = l.filter(o => o.on).length;
    return `<span class="etgD">${ran(p.eq)}${ran(1 - p.eq)}</span>${C.et[p.eq] >= C.but ? '' : n === l.length ? `${ic('porte', '#a6d67c', 26)}<b>Escalier ouvert</b>` : `${ic('sceau', '#6f6888', 26)}<b>${n} / ${l.length} sceau${l.length > 1 ? 'x' : ''}</b>`}`;
  },
  etageKui(e, M) {
    const m = e.eq === Jeu.moi.eq; if (!m) { this.message(`${EQUIPE[e.eq].nom} : étage ${e.n}`, EQUIPE[e.eq].c); return Son.jouer('alerte'); }
    const F = LIEUX[M.cou.lieux[e.n - 1]], t = $('#titre'); $('#msgs').innerHTML = ''; t.innerHTML = `<b style="color:${F.c}">Étage ${e.n}</b><span>${F.nom}</span>`; t.classList.remove('va'); void t.offsetWidth; t.classList.add('va'); Son.jouer('sceau');
  },
});
{ const et0 = UI.etage; UI.etage = function (M) { et0.call(this, M); if (!M.cou) return; const F = LIEUX[M.cou.lieux[0]]; $('#hlieu').innerHTML = `${ic(F.ico, F.c, 24)}<span>Course</span>`; $('#titre').innerHTML = `<b style="color:${F.c}">Course</b><span>Premiers à l’étage ${M.cou.but}</span>`; }; }
/* la lumière et le nom du lieu suivent l'étage où l'on est */
Jeu.lieuK = function () { const M = this.M, k = M.cou.lieux[etageK(M.cou, this.moi) - 1]; if (M.lieu !== k) M.lieu = k; if (this.R.F !== LIEUX[k]) { this.R.climat(M); const F = LIEUX[k]; $('#hlieu').innerHTML = `${ic(F.ico, F.c, 24)}<span>Course</span>`; } };
