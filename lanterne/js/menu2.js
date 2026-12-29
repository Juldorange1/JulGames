/* Menus : portraits vivants des héros, réglages d'une partie rangés en lignes, portraits de monstres en relief */
'use strict';
Object.assign(UI, {
  /* le héros d'une classe, avec ses armes de départ, vu de dessus et éclairé comme en jeu */
  hero(cv, cl, t = 0) {
    const c = cv.getContext('2d'), R = Jeu.R, C = CLASSES[cl]; if (!C || !R.joueur0) return; this.her = this.her || {}; const p = this.her[cl] = this.her[cl] || Object.assign(new Joueur('m' + cl, '', C.c), { armes: C.arm.map(k => ({ k, n: 1, r: 0, w: [] })), cl }); p.cl = cl; p.a = -.5 + Math.sin(t * .8) * .16; p.x = p.ax = 0; p.y = p.ay = 0;
    const z = cv.width / 74, nu = R.nu, tt = R.t; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(z, 0, 0, z, cv.width / 2 - 3 * z, cv.height / 2 + 3 * z); R.nu = 1; R.t = t + 5; try { R.joueur0(c, p, null, null, .016); } catch (e) { console.warn('Portrait', e); } R.nu = nu; R.t = tt; c.setTransform(1, 0, 0, 1, 0, 0); Relief.toile(cv);
    c.save(); c.setTransform(z, 0, 0, z, cv.width / 2 - 3 * z, cv.height / 2 + 3 * z); R.lanterne(c, Math.cos(p.a - 2.35) * 17, Math.sin(p.a - 2.35) * 17 + 3, .5, null); c.restore();
  },
  heros2(e) { e.querySelectorAll('canvas[data-h]').forEach(cv => this.hero(cv, cv.dataset.h, 0)); this.vivant(); },
  /* seul le grand portrait bouge, et seulement quand on le voit */
  vivant() { if (this.viv) return; const f = T => { const cv = [...document.querySelectorAll('canvas.vit')].find(q => q.offsetParent); if (!cv || Jeu.etat === 'jeu') { this.viv = 0; return; } if (T - (this.vT || 0) > 45 && !document.hidden) { this.vT = T; this.hero(cv, cv.dataset.h, T / 1000); } requestAnimationFrame(f); }; this.viv = 1; requestAnimationFrame(f); },
  /* une ligne de réglage : son nom à gauche, ses choix à droite */
  rg(n, h) { return `<div class="rg"><span>${n}</span><div>${h}</div></div>`; },
  detail(m, D, d, rb, rec) {
    const duel = m === 'duel', tra = traDe(d, m), R = [], k = classeDep(); const choix = (l, on, a, c) => `<div class="choix">${l.map(([v, t, q]) => `<button class="puce${v === on ? ' on' : ''}" style="--c:${q || c}" data-a="${a}:${v}">${t}</button>`).join('')}</div>`;
    if (m === 'jour') { R.push(['Le défi', this.puceJour()]); R.push(['Monde', `<button class="b2 mondial" data-a="mondial">${ic('monde', '#9be28a', 26)} Classement mondial</button>`]); }
    else if (m === 'infini') { const [a, ...b] = this.puceInf('|||').split('|||'); R.push(['Héros', a + `<button class="b2 hero" data-a="aventures">${ic('coeur', '#ff9ae0', 24)} À plusieurs</button>`]); R.push(['Départ', b.join('')]); }
    else if (!duel) { R.push(['Difficulté', choix(Object.entries(DIFFS).map(([k, q]) => [k, q.nom, q.c]), d.diff, 'diff')]); R.push(['Équipe', tra ? `<span class="lab">${ic('robot', '#9fd0ff', 24)} Toi et ${pl(robotsTra(1, d.nT), 'bot')}, sans record</span>` : choix([[0, 'Seul'], [1, 'Avec un bot']], rb, 'rob', '#9fd0ff')]); }
    if (m !== 'jour') R.push(['Classe', this.btnCl()]);
    if (m === 'descente' || m === 'veillee') R.push(['Traître', `<button class="puce${tra ? ' on' : ''}" style="--c:#ff7a8a" data-a="traitre">${ic('masque', tra ? '#ff7a8a' : '#b9b0c6', 24)} ${tra ? `${(n => n[0].toUpperCase() + n.slice(1))((d.nT > 1 ? 'deux, ' : '') + this.nomTra(tra, null, d.nT > 1))}, ${this.dureeTra(m, butTra(m, d.diff, d.traL))}${d.ro ? ', rôles' : ''}` : 'Aucun'}</button>`]);
    if (!duel && !tra) R.push(['Record', `<button class="record" data-a="infoRecord">${rec && DIFFS[d.diff] && MODES_R.includes(m) ? medaille(d.diff, 36) : ic('succes', rec ? '#ffd84f' : '#8d86a3', 22)} ${rec ? this.unite(m, rec) : 'Pas encore'}</button>`]);
    return `<div class="tet"><div><h2 style="color:${D.c}">${D.court}</h2>${duel ? '' : `<p>${m === 'veillee' && tra ? 'La grande lanterne a 100 points de vie. Faites-la tenir jusqu’au temps prévu. Tous les coups l’abîment, même les vôtres, et un traître veut l’éteindre.' : D.regle}</p>`}</div>${duel || m === 'jour' ? '' : `<button class="her" style="--c:${CLASSES[k].c}" data-a="cl"><canvas class="vit" width="220" height="220" data-h="${k}"></canvas></button>`}</div>${duel ? this.duelMenu() : ''}<div class="rgs">${R.map(q => this.rg(...q)).join('')}</div>`;
  },
});
{ const po = UI.portrait; UI.portrait = function (cv, k) { po.call(this, cv, k); if (!MONSTRES[k].boss) Relief.toile(cv); };
  const br = UI.brancher; UI.brancher = function (e) { const r = br.call(this, e); this.heros2(e); return r; }; }
