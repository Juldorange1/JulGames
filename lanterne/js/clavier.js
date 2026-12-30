/* Jouer sans souris : un seul bouton dans les réglages. Allumé, le jeu vise tout seul, chaque arme a sa touche,
   et les menus se parcourent avec les flèches et Entrée. Éteint, rien de tout cela n'existe. */
'use strict';
const SANS = [['tirC', 'Arme de gauche', 'KeyJ'], ['tirC2', 'Arme de droite', 'KeyK'], ['tirC3', 'Troisième arme', 'KeyL'], ['tir3', 'Troisième arme', 'KeyQ']];
for (const [k, , d] of SANS) TOUCHES[k] = (Save.d.reg.touches || {})[k] || d;
{ const td0 = touchesDefaut; touchesDefaut = () => { td0(); for (const [k, , d] of SANS) TOUCHES[k] = d; }; }
const clavOn = () => !!Save.d.reg.clav;
/* ce qu'on règle : les deux clics, ou les deux touches qui les remplacent */
const actionsVues = () => { const l = clavOn() ? ACTIONS.map(a => a[0] === 'tir' ? SANS[0] : a[0] === 'tir2' ? SANS[1] : a) : ACTIONS.slice(); if (nulle()) l.push(SANS[clavOn() ? 2 : 3]); return l; };
/* si quelqu'un se sert déjà de cette touche, on en prend une libre */
for (const [k, , d] of SANS.slice(2)) if (!(Save.d.reg.touches || {})[k]) TOUCHES[k] = [d, 'KeyX', 'KeyC', 'KeyV', 'KeyB'].find(c => !Object.keys(TOUCHES).some(q => q !== k && TOUCHES[q] === c));
{ const li0 = Entree.lire; Object.assign(Entree, {
  ci: null,
  /* le monstre visible le plus proche ; en affrontement, seulement l'équipe d'en face, et jamais quelqu'un de caché */
  cible(p) {
    const M = Jeu.M, D = M.mode === 'duel'; let b = null, bd = 1e9; for (const m of M.mo) {
      if (m.nt || m.k === 'veilleur' || m.k === 'mimic' && m.dort || m.pv <= 0) continue; if (D && (m.eq === p.eq || m.k === 'rival' && (!M.j[m.lien] || cacheDe(M, p, M.j[m.lien])))) continue;
      const d = dm(m, p.x, p.y); if (d > 560 || !vueM(M.L, m, p.x, p.y)) continue; const s = d - m.r + (m.dort ? 350 : 0) - (m === this.ci ? 70 : 0); if (s < bd) { bd = s; b = m; } } return b;
  },
  lire(p, R) {
    if (!clavOn() || this.st || this.source === 'manette') { this.ci = null; return li0.call(this, p, R); }
    const T = this.t, J1 = !!(this.c.tirC || T[TOUCHES.tirC]), J2 = !!(this.c.tirC2 || T[TOUCHES.tirC2]), s = this.source; this.source = 'clavier'; const I = li0.call(this, p, R); if (this.source === 'clavier') this.source = s; else return I;
    const libre = !Object.values(TOUCHES).some(k => k.startsWith('Arrow')), fx = libre ? (T.ArrowRight ? 1 : 0) - (T.ArrowLeft ? 1 : 0) : 0, fy = libre ? (T.ArrowDown ? 1 : 0) - (T.ArrowUp ? 1 : 0) : 0, F = !!(fx || fy), c = this.ci = F ? null : this.cible(p); I.a = this.fa ?? p.a;
    I.tir2 = J2; I.tir = J1 && !J2; if (F) { const a = Math.atan2(fy, fx); this.fa = this.fa === undefined ? a : this.fa + angDiff(this.fa, a) * .4; I.a = this.fa; } else if (c) { const q = presM(c, p.x, p.y); I.a = this.fa = Math.atan2(q.y - p.y, q.x - p.x); I.vise = dist(q.x, q.y, p.x, p.y); } else if (I.dx || I.dy) I.a = this.fa = Math.atan2(I.dy, I.dx);
    return I;
  },
}); }
/* quatre coins blancs autour de la cible ; un maître n'est jamais encadré, une pointe suffit */
{ const P = Rendu.prototype; P.coins = function (c, m, M) {
  if (!m || m.pv <= 0 || !M.mo.includes(m)) return; if (MONSTRES[m.k].boss) { const y = m.y - m.r * 1.5 - 14 + Math.sin(this.t * 5) * 3; c.fillStyle = '#ffe3b3'; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(m.x, y + 12); c.lineTo(m.x - 10, y - 4); c.lineTo(m.x + 10, y - 4); c.closePath(); c.stroke(); c.fill(); return; }
  const Q = parties(m), l = 9, r = 9 + (Q ? Math.max(...Q.map(q => Math.max(Math.abs(q.x - m.x), Math.abs(q.y - m.y)) + q.r)) : m.r); c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = m.x + u * r, y = m.y + v * r; c.moveTo(x - u * l, y); c.lineTo(x, y); c.lineTo(x, y - v * l); } c.stroke(); }; }
{ const to0 = UI.touche; Object.assign(UI, {
  foc: {},
  vise(b, r) { b.focus({ preventScroll: true }); if (b.dataset.a) this.foc[r.id] = b.dataset.a; },
  touche(e) {
    if (!clavOn()) return to0.call(this, e); const k = e.code, F = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k], ok = k === 'Enter' || k === 'NumpadEnter' || k === 'Space', champ = e.target.tagName === 'INPUT' && e.target.type !== 'range';
    if (!F && !ok && k !== 'Tab' || champ && (k === 'Space' || k === 'ArrowLeft' || k === 'ArrowRight')) return false; const r = this.couche(); if (!r) return false;
    document.body.classList.add('clav'); const l = [...(r.id === 'pause' ? document.querySelectorAll('#pause [data-a],#hud [data-a]') : r.querySelectorAll('[data-a],input'))].filter(b => !b.disabled && b.getClientRects().length && b.offsetWidth > 2), a = document.activeElement, i = l.indexOf(a);
    if (i < 0) { const d = l.find(b => b.dataset.a && b.dataset.a === this.foc[r.id]) || l.find(b => b.matches('.b1')) || l[0]; if (!d) return true; this.vise(d, r); if (ok && k !== 'Space') d.click(); return true; }
    if (ok) { if (e.repeat) return true; if (a.id === 'quitte') this.appuyer(a); else if (a.id === 'code') this.act.entrer.call(this); else if (champ) this.vise(l.find(b => b.dataset.a === 'jouer') || l[0], r); else if (a.type !== 'range') { a.click(); setTimeout(() => this.reprend(), 60); } return true; }
    if (a.type === 'range' && F && F[0]) { a.value = +a.value + F[0] * 5; a.dispatchEvent(new Event('input')); return true; }
    if (k === 'Tab') { this.vise(l[(i + (e.shiftKey ? l.length - 1 : 1)) % l.length], r); return true; }
    const A = a.getBoundingClientRect(), z = (u, v, s, t) => Math.max(0, s - v, u - t); let b = null, bs = 1e9; for (const q of l) { if (q === a) continue; const B = q.getBoundingClientRect(), dx = (B.left + B.right - A.left - A.right) / 2, dy = (B.top + B.bottom - A.top - A.bottom) / 2, av = F[0] ? dx * F[0] : dy * F[1]; if (av < 6 || (F[0] ? F[0] > 0 ? B.left < A.right - 6 : B.right > A.left + 6 : F[1] > 0 ? B.top < A.bottom - 6 : B.bottom > A.top + 6)) continue; const bord = F[0] ? Math.max(0, F[0] > 0 ? B.left - A.right : A.left - B.right) : Math.max(0, F[1] > 0 ? B.top - A.bottom : A.top - B.bottom), cote = F[0] ? z(A.top, A.bottom, B.top, B.bottom) : z(A.left, A.right, B.left, B.right), s = bord + cote * 3 + Math.abs(F[0] ? dy : dx) * .25 + av * .1; if (s < bs) { bs = s; b = q; } }
    if (b) this.vise(b, r); return true;
  },
  /* la page vient d'être redessinée : on se retrouve sur le même bouton */
  reprend() { const r = this.couche(); if (!r || !document.body.classList.contains('clav') || r.contains(document.activeElement)) return; const l = [...r.querySelectorAll('[data-a]')].filter(b => !b.disabled && b.getClientRects().length), b = l.find(b => b.dataset.a === this.foc[r.id]) || l.find(b => b.matches('.b1')) || l[0]; if (b) this.vise(b, r); },
}); UI.act.clav = function () { Save.d.reg.clav = clavOn() ? 0 : 1; Entree.ci = null; Entree.source = 'souris'; if (!clavOn()) document.body.classList.remove('clav'); Save.ecrire(); this.reglages('touches'); }; }
addEventListener('mousedown', () => document.body.classList.remove('clav'), true);

/* ───── médailles : la difficulté d'un record se voit au premier coup d'œil ───── une, deux, trois ou quatre pointes */
const MEDAL = { tranquille: ['#c98a5a', '#7d4a28', 1], difficile: ['#dfe6f2', '#8590a6', 2], cauchemar: ['#ffd84f', '#b67a10', 3], enfer: ['#e3b2ff', '#8a34d6', 4] };
const medaille = (k, t = 34) => { const [a, b, n] = MEDAL[k], C = DIFFS[k].c, id = 'md' + k, e = []; for (let i = 0; i < n; i++) { const x = 16 + (i - (n - 1) / 2) * 5; e.push(`<path d="M${x} 20.500l1.500 3-1.500 3-1.500-3z" fill="${b}"/>`); } return `<svg class="med" viewBox="0 0 32 38" style="width:${t * .84}px;height:${t}px" role="img" aria-label="${DIFFS[k].nom}"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><path d="M7 1h7l4 12h-6zM25 1h-7l-4 12h6z" fill="${C}" stroke="rgba(0,0,0,.35)"/><circle cx="16" cy="23.500" r="12.500" fill="url(#${id})" stroke="${b}" stroke-width="1.500"/><circle cx="16" cy="23.500" r="9.300" fill="none" stroke="${b}" stroke-opacity=".55"/>${e.join('')}</svg>`; };

/* ───── Infini : les deux armes viennent de changer ───── */
UI.nouvellesArmes = function (av, ap) {
  let e = $('#brasse'); if (!e) { e = document.createElement('div'); e.id = 'brasse'; $('#hud').append(e); } const c = (k, r, x) => `<span class="ba${x ? ' va' : ''}" style="--c:${x ? RARETES[r || 0].c : '#8d86a3'}">${ic(k, x ? ARMES[k].c : '#8d86a3', x ? 60 : 40)}<b>${ARMES[k].nom}</b></span>`;
  e.innerHTML = `<h3>Tes armes ont changé</h3>${ap.map((a, i) => `<div>${av[i] && ARMES[av[i]] ? c(av[i], 0, 0) : ''}<i>➜</i>${c(a.k, a.r, 1)}</div>`).join('')}`; e.classList.remove('va3'); void e.offsetWidth; e.classList.add('va3'); const h = $('#harmes'); h.classList.remove('neuves'); void h.offsetWidth; h.classList.add('neuves'); clearTimeout(this.tBra); this.tBra = setTimeout(() => { h.classList.remove('neuves'); e.classList.remove('va3'); }, 6500); Son.jouer('sceau');
};
