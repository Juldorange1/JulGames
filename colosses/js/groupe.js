'use strict';
/* Colosses — le groupe, à plusieurs :
   • chacun choisit son pseudo et sa couleur ; ils ne changent plus, d'une partie à l'autre et quel que soit l'hôte ;
   • avant chaque combat aux armes différentes, tout le monde voit ce que font les armes, même déjà connues ;
   • quand le joueur 1 enlève la pause, un compte à rebours de 2 secondes s'affiche chez tout le monde ;
   • à la fin, un tableau donne les chiffres de chacun et ceux du groupe. */

const Groupe = {
  st: new Map(), t: 0, defi: undefined, prof: 0, arsVu: '', auto: 0,
  moi() { return propre((Save.d.pseudo || '').trim()); },
  // ---------- pseudo et couleur ----------
  joueurs() { return [{ n: 1, nom: this.moi() || 'J1', col: COUL_J1 }].concat(Coop.inscrits.map(j => ({ n: j.n, nom: Coop.nomJ(j), col: j.col }))).sort((a, b) => a.n - b.n); },
  libre(col, j) { return COULEURS.includes(col) && (j === null || col !== COUL_J1) && !Coop.inscrits.some(x => x !== j && x.col === col); },
  pseudo(nom) {
    Save.d.pseudo = propre(nom); Save.write();
    if (Reseau.role === 'invite') this.dire(); else Reseau.annoncer();
  },
  couleur(col) {
    if (Reseau.role === 'invite') { this.dire(col); return; }
    if (!this.libre(col, null)) return;
    Save.d.couleur = COUL_J1 = col; Save.write(); Reseau.annoncer();
  },
  dire(col) { try { Reseau.conn.send({ t: 'moi', nom: this.moi(), coul: col || '' }); } catch (e) { } },
  // la petite ligne « ton pseudo, ta couleur » (menu Multijoueur, invitation, salle d'attente)
  htmlMoi() {
    const i = Reseau.role === 'invite' ? Reseau.info : null, mien = i ? i.col : COUL_J1, pris = i ? (i.pl || []).filter(x => x.n !== i.n).map(x => x.col) : Coop.inscrits.map(j => j.col);
    return `<div class="moi"><input class="moi-nom" maxlength="16" autocomplete="off" spellcheck="false" value="${this.moi()}" placeholder="${T2('Ton pseudo')}"><span class="moi-coul">${COULEURS.map(c => `<button data-coul="${c}" style="--c:${c}" title="${T2(pris.includes(c) ? 'Couleur déjà prise' : 'Ta couleur')}" class="${c === mien ? 'actif' : ''}" ${pris.includes(c) ? 'disabled' : ''}></button>`).join('')}</span></div>`;
  },
  brancherMoi(racine, apres) {
    const n = racine.querySelector('.moi-nom'); if (!n) return;
    n.addEventListener('input', () => this.pseudo(n.value));
    n.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { n.blur(); if (apres) apres(); } });
    racine.querySelectorAll('[data-coul]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); this.couleur(b.dataset.coul); b.blur(); racine.querySelectorAll('[data-coul]').forEach(x => x.classList.toggle('actif', x === b)); if (Reseau.role !== 'invite' && UI.multiOuvert) UI.multi(); }));
  },
  // un message d'un ami : son pseudo ou sa couleur, « prêt », sa place dans la salle d'attente
  message(j, d) {
    if (d.t === 'moi') {
      j.nom = j.nomAff = propre(d.nom); if (d.coul && this.libre(d.coul, j)) j.col = d.coul;
      Reseau.annoncer(); if (UI.multiOuvert) UI.multi(); if (UI.salleOuverte) UI.majSalle();
    } else if (d.t === 'pret') { j.pret = true; this.majPrets(); }
    else if (d.t === 'pos') { const f = v => Number.isFinite(+v) ? +v : 0; j.pos = { x: f(d.x), y: f(d.y), a: f(d.a), arme: String(d.arme || '').slice(0, 24), t: performance.now() }; }
  },
  // ce que chaque invité reçoit en plus
  info() { return { pl: this.joueurs(), av: G.etat === 'avant' && this.av ? this.av : null, prets: this.prets() }; },

  // ---------- les armes, avant le combat ----------
  prets() { const l = Coop.inscrits.filter(j => j.type === 'reseau'); return [l.filter(j => j.pret).length, l.length]; },
  htmlArmes(av, invite) {
    const L = { p: ['Arme', PRIM], s: ['Spéciale', SPEC], t: ['Talent', TAL] };
    const cartes = (av.danse ? ['t'] : ['p', 's', 't']).map(k => { const a = L[k][1].find(x => x.id === av[k]); return a ? `<div class="avant-c ga-c"><span class="ga-ico">⟦${icoCle(a.ico)}⟧</span><small>${T2(L[k][0])}</small><b>${a.nom}</b><p>${a.desc}${a.cout === undefined && a.rech ? ' ' + T2('Recharge :') + ' ' + String(a.rech).replace('.', ',') + ' s.' : ''}</p></div>` : ''; }).join('');
    return `<div class="panneau avant ga"><div class="barre-titre"><h2>${T2('Vos armes')}</h2><span class="avant-lieu">${T2(av.arsenal ? 'Elles changent toutes les 15 secondes' : 'Les mêmes pour tout le monde')}</span></div>
      <div class="avant-cartes">${cartes}</div>
      <div class="rang">${invite ? `<button class="jouer-petit ga-pret">✔ ${T2('Prêt')}</button>` : '<button class="jouer-petit" data-a="groupeGo" data-def>' + T2('Commencer') + '</button>'}</div><p class="mini centre ga-prets"></p></div>`;
  },
  presenter() {
    if (!Coop.inscrits.length || !G.ars || !(G.etat === 'combat' || G.etat === 'avant')) return;
    const cle = G.ars.p + '|' + G.ars.s + '|' + G.ars.t; if (cle === this.arsVu && G.etat === 'combat') return;
    this.arsVu = cle; const f = G.format();
    this.av = { p: G.ars.p, s: G.ars.s, t: G.ars.t, danse: f === 'danse' ? 1 : 0, arsenal: f === 'arsenal' ? 1 : 0 };
    for (const j of Coop.inscrits) j.pret = false;
    G.etat = 'avant'; Avant.cartes = []; cancelAnimationFrame(Avant.raf);
    UI.montrer(this.htmlArmes(this.av)); this.majPrets(); Reseau.annoncer();
    clearTimeout(this.auto); if (G.mode === 'affront' && !Salon.prive) this.auto = setTimeout(() => { if (G.etat === 'avant') this.commencer(); }, 12000); // entre inconnus, on n'attend pas l'hôte
  },
  majPrets() { const e = G.etat === 'avant' && document.querySelector('#ecran .ga-prets'), [a, n] = this.prets(); if (e) e.textContent = n ? T2('Prêts :') + ' ' + a + ' / ' + n : ''; },
  commencer() { clearTimeout(this.auto); this.av = null; UI.cacher(); G.etat = 'combat'; G.toast = null; Input.p = {}; Musique.baisser(1); Reseau.annoncer(); },
  // chez l'invité
  montrerArmes(i) {
    let d = document.getElementById('inv-armes'); const cle = i.av ? JSON.stringify(i.av) : '';
    if (!cle) { if (d) d.remove(); return; }
    if (!d || d.dataset.cle !== cle) {
      if (d) d.remove(); d = document.createElement('div'); d.id = 'inv-armes'; d.dataset.cle = cle; d.innerHTML = this.htmlArmes(i.av, true); document.body.appendChild(d); iconiser(d);
      d.querySelector('.ga-pret').addEventListener('click', e => { e.stopPropagation(); this.direPret(); });
    }
    d.querySelector('.ga-prets').textContent = T2('Prêts :') + ' ' + (i.prets || [0, 0]).join(' / ') + ' · ' + T2('le joueur 1 lance le combat');
  },
  direPret() { const b = document.querySelector('#inv-armes .ga-pret'); if (!b || b.disabled) return; b.disabled = true; b.textContent = T2('En attente des autres…'); try { Reseau.conn.send({ t: 'pret' }); } catch (e) { } },

  // ---------- les statistiques ----------
  cle(p) { if (!p) return null; const j = Coop.inscrits.find(x => x.p === p); return j || (p === Coop.hote || p === G.p ? 'h' : null); },
  de(k) { let s = this.st.get(k); if (!s) this.st.set(k, s = { deg: 0, tues: 0, coups: 0, rec: 0, ko: 0, rel: 0 }); return s; },
  raz() { this.st = new Map(); this.t = 0; },
  releve(p) { const k = this.cle(p); if (k) this.de(k).rel++; },
  montrable() { return this.st.size > 1; },
  lignes() {
    return [...this.st.entries()].map(([k, s]) => Object.assign(k === 'h' ? { n: 1, nom: this.moi() || 'J1', col: COUL_J1 } : { n: k.n, nom: Coop.nomJ(k) + (Coop.inscrits.includes(k) ? '' : ' (' + T2('parti') + ')'), col: k.col }, s)).sort((a, b) => a.n - b.n);
  },
  dessiner(c, y) {
    const l = this.lignes(), horde = G.defi && G.defi.format === 'horde', danse = G.format() === 'danse', w = 1000, x0 = W / 2 - w / 2, h = 38 + 26 * (l.length + 1) + 8;
    const tot = {}; for (const k of ['deg', 'tues', 'coups', 'rec', 'ko', 'rel']) tot[k] = l.reduce((a, x) => a + x[k], 0);
    const nb = v => Math.round(v).toLocaleString('fr-FR'), C = [];
    if (!danse) { C.push(['Dégâts', 'deg', 1, x => nb(x.deg) + (tot.deg > 0 ? '  (' + Math.round(x.deg / tot.deg * 100) + ' %)' : ''), 200]); C.push(['Par seconde', 'deg', 0, x => nb(x.deg / Math.max(1, this.t)), 130]); }
    if (horde) C.push(['Ennemis abattus', 'tues', 1, x => x.tues, 150]);
    C.push(['Coups reçus', 'coups', -1, x => x.coups, 120]); if (!danse) C.push(['Dégâts reçus', 'rec', -1, x => nb(x.rec), 130]);
    C.push(['Chutes', 'ko', 0, x => x.ko, 80], ['Relevés', 'rel', 0, x => x.rel, 90]);
    c.save(); c.textBaseline = 'middle';
    if (typeof cadreOrne === 'function') cadreOrne(c, x0, y, w, h); else { c.fillStyle = 'rgba(8,6,16,.92)'; c.fillRect(x0, y, w, h); }
    c.fillStyle = 'rgba(8,6,16,.55)'; c.fillRect(x0 + 4, y + 4, w - 8, h - 8);
    const large = C.reduce((a, k) => a + k[4], 0), f = (w - 200 - 24) / large; let x = x0 + 200;
    c.font = `600 16px ${POLICE}`; c.fillStyle = '#c9b48a'; c.textAlign = 'left'; c.fillText(T2('Le groupe') + ' · ' + fmtTemps(this.t), x0 + 18, y + 20);
    for (const k of C) { k.x = x + k[4] * f / 2; x += k[4] * f; c.textAlign = 'center'; c.fillText(T2(k[0]), k.x, y + 20, k[4] * f - 8); }
    c.fillStyle = 'rgba(226,194,126,.3)'; c.fillRect(x0 + 14, y + 34, w - 28, 1);
    const ligne = (v, i, total) => {
      const yy = y + 50 + i * 26; if (total) { c.fillStyle = 'rgba(226,194,126,.3)'; c.fillRect(x0 + 14, yy - 13, w - 28, 1); }
      c.textAlign = 'left'; texteOmbre(c, v.nom, x0 + 18, yy, v.col, `800 17px ${POLICE}`, 3);
      for (const k of C) {
        const val = l.map(q => q[k[1]]), bon = !total && l.length > 1 && k[2] && (k[2] > 0 ? v[k[1]] === Math.max(...val) && v[k[1]] > 0 : v[k[1]] === Math.min(...val) && Math.max(...val) > v[k[1]]);
        c.textAlign = 'center'; texteOmbre(c, String(k[3](v)), k.x, yy, bon ? '#ffe14d' : total ? '#ffe7a6' : '#f0ebfa', `${bon || total ? 800 : 600} 17px ${POLICE}`, 3);
      }
    };
    l.forEach((v, i) => ligne(v, i)); ligne(Object.assign({ nom: T2('Total'), col: '#ffe7a6' }, tot), l.length, true);
    c.restore();
  }
};

// ---------- qui fait quoi ----------
const _frappeGr = G.frappe;
G.frappe = function (tg, dmg, o) {
  if (!Coop.actif() || Groupe.prof || !tg) return _frappeGr.apply(this, arguments);
  const v = tg.proxy || tg, h0 = v.hp, d0 = this.defi ? this.defi.degats || 0 : 0, k = Groupe.cle(this.p), indes = v === this.boss && this.boss.def.indestructible;
  Groupe.prof++; try { return _frappeGr.apply(this, arguments); }
  finally {
    Groupe.prof--;
    if (k && h0 > 0) { const s = Groupe.de(k), d = indes ? (this.defi.degats || 0) - d0 : h0 - Math.max(0, v.hp); if (d > 0) s.deg += d; if (v !== this.boss && v.hp <= 0) s.tues++; }
  }
};
const _blesserGr = G.blesser;
G.blesser = function () {
  if (!Coop.actif() || !this.p) return _blesserGr.apply(this, arguments);
  const p = this.p, h0 = p.hp, k = Groupe.cle(p), r = _blesserGr.apply(this, arguments);
  if (r && k) { const s = Groupe.de(k); s.coups++; s.rec += Math.max(0, h0 - Math.max(0, p.hp)); }
  return r;
};
const _mortGr = G.mortJoueur;
G.mortJoueur = function () { const p = this.p; if (Coop.actif() && p && !p.ko) { const k = Groupe.cle(p); if (k) Groupe.de(k).ko++; } return _mortGr.apply(this, arguments); };
const _majGr = majCombat;
majCombat = function () { const t0 = G.t, r = _majGr.apply(this, arguments); if (G.etat === 'combat') Groupe.t += Math.max(0, G.t - t0); return r; };
const _entrerGr = G.entrerSalle;
G.entrerSalle = function () {
  const seul = this.mode === 'normal' || this.mode === 'entrainement';
  if (seul || this.defi !== Groupe.defi) { Groupe.defi = seul ? null : this.defi; Groupe.raz(); }
  const r = _entrerGr.apply(this, arguments);
  if (Coop.inscrits.length) { Groupe.de('h'); for (const j of Coop.inscrits) Groupe.de(j); if (this.format() !== 'horde') Groupe.presenter(); }
  return r;
};
const _survieGr = G.lancerSurvie;
G.lancerSurvie = function () { const r = _survieGr.apply(this, arguments); Groupe.presenter(); return r; };
// à plusieurs, le tableau du groupe remplace le bilan (l'Affrontement a déjà son classement)
const _bilanGr = dessinerBilan;
dessinerBilan = function (c, x, y) {
  if (!Groupe.montrable()) return _bilanGr.apply(this, arguments);
  if (G.mode === 'affront') return;
  Groupe.dessiner(c, G.etat === 'mort' ? (G.finDefi ? 616 : 386) : y);
};

// ---------- la reprise : 2 secondes pour se remettre en place ----------
const _reprendreGr = UI.reprendre;
UI.reprendre = function () {
  if (!Coop.inscrits.length || G.etat !== 'pause') return _reprendreGr.apply(this, arguments);
  this.cacher(); G.etat = 'reprise'; G.repriseFin = performance.now() + 2000; Musique.baisser(1); Input.p = {}; Reseau.annoncer();
};
const _pasGr = pasBoucle;
pasBoucle = function (now) {
  if (G.etat !== 'reprise') return _pasGr(now);
  if (Input.hit('Escape') || Input.hit(TOUCHES().pause)) { G.etat = 'pause'; UI.pause(); return _pasGr(now); }
  if (performance.now() < G.repriseFin) { try { Musique.maj(1 / 60); } catch (e) { } rendu(); return; }
  G.etat = G.etatAvantPause === 'interlude' ? 'interlude' : 'combat'; Reseau.annoncer();
  return _pasGr(now);
};
const _hudGr = dessinerHUD;
dessinerHUD = function (c) {
  const r = _hudGr.apply(this, arguments);
  if (G.etat === 'reprise') {
    const s = Math.max(0, (G.repriseFin - performance.now()) / 1000), n = Math.max(1, Math.ceil(s)), k = n - s;
    c.save(); c.fillStyle = 'rgba(4,2,10,.35)'; c.fillRect(0, 0, W, H);
    c.lineWidth = 10; c.strokeStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.arc(W / 2, H / 2, 84, 0, TAU); c.stroke();
    c.lineWidth = 7; c.strokeStyle = '#ffd86b'; c.beginPath(); c.arc(W / 2, H / 2, 84, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; texteOmbre(c, String(n), W / 2, H / 2 + 4, '#fff', `900 96px ${POLICE}`, 9);
    texteOmbre(c, T2('Reprise'), W / 2, H / 2 + 118, '#ffe7a6', `800 24px ${POLICE}`, 5); c.restore();
  }
  return r;
};
const _actGr = UI.action;
UI.action = function (a, btn) { if (a === 'groupeGo') return Groupe.commencer(); if (a !== 'reprendre' && a !== 'options' && G.etat !== 'combat') Groupe.arsVu = a === 'relancer' ? Groupe.arsVu : ''; return _actGr.call(this, a, btn); };

// ---------- chez l'invité ----------
const _majInvGr = Reseau.majInvite;
Reseau.majInvite = function () {
  const i = this.info; if (!i) return;
  // la couleur reçue devient la tienne : tu la gardes aux parties suivantes, même si un autre crée la salle
  if (COULEURS.includes(i.col) && Save.d.couleur !== i.col) { Save.d.couleur = i.col; Save.write(); }
  _majInvGr.apply(this, arguments);
  Groupe.montrerArmes(i); Attente.selon(i);
};
addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'Enter') && document.getElementById('inv-armes')) { e.preventDefault(); Groupe.direPret(); } });

// ---------- la salle d'attente : pendant que le joueur 1 choisit le mode, les autres essaient toutes les armes ----------
// chacun la fait tourner sur son propre appareil (rien ne rame) ; on se voit bouger entre amis
const Attente = {
  actif: false, copie: null, ars: { p: 'blaster', s: 'missiles', t: 'dash' }, cat: 'p', ouvert: false, autres: new Map(), envT: 0, hotes: 0,
  LISTES: { p: ['Armes', PRIM], s: ['Spéciales', SPEC], t: ['Talents', TAL] },
  selon(i) { if (i.etat === 'menu') this.entrer(); else this.sortir(); if (this.actif) this.majBarre(); },
  entrer() {
    if (this.actif || Reseau.role !== 'invite') return;
    this.copie = JSON.stringify(Save.d); this.actif = true; // rien de ce qu'on fait ici ne compte dans ta sauvegarde
    ESP_FORCE = 'bourreau'; try { G.lancerEntrainement({ esp: 'bourreau', seed: 4242, salle: 1, p: this.ars.p, s: this.ars.s, t: this.ars.t }); } finally { ESP_FORCE = null; }
    UI.cacher(); G.etat = 'combat'; G.toast = null; G.def.traits = []; Arene.appliquer('normale');
    const b = G.boss; b.intro = 0; b.hp = b.hpMax = 1e7; b.x = CX; b.y = AR.y + 230; G.p.x = CX; G.p.y = AR.y + 500;
    document.body.classList.add('attente'); this.creer(); this.equiper('p', this.ars.p);
  },
  sortir() {
    if (!this.actif) return; this.actif = false;
    const s = JSON.parse(this.copie), garde = { pseudo: 1, couleur: 1, opts: 1 }; for (const k in Save.d) if (!garde[k]) delete Save.d[k]; for (const k in s) if (!garde[k]) Save.d[k] = s[k]; Save.write();
    G.mode = 'normal'; G.etat = 'invite'; G.boss = null; G.pb = []; G.allies = []; G.minions = []; G.p = null; Input.clear();
    document.body.classList.remove('attente'); this.autres.clear(); const d = document.getElementById('attente'); if (d) d.remove(); this.ouvert = false;
  },
  equiper(cat, id) {
    this.ars = Object.assign({}, this.ars, { [cat]: id }); G.ars = this.ars; calcStats(); this.cat = cat;
    const p = G.p; if (p) { p.prim = { cd: 0 }; p.spec.cd = 0; p.tal = { charges: ST.tCharges, cd: 0 }; p.dash = null; p.fantome = 0; }
    G.pb = []; G.allies = []; this.majFiche(); if (this.ouvert) this.panneau();
  },
  suivante(cat) { const l = this.LISTES[cat][1], i = l.findIndex(a => a.id === this.ars[cat]); this.equiper(cat, l[(i + 1) % l.length].id); Son.play('clic'); },
  creer() {
    const d = document.createElement('div'); d.id = 'attente';
    d.innerHTML = `<div class="att-bar"><b>⏳ ${T2('Salle d\'attente')}</b><span class="att-etat"></span><span class="att-j"></span><button data-att="moi">🙂 ${T2('Mon pseudo')}</button><button data-att="armes" class="att-or">🔫 ${T2('Toutes les armes')}</button></div>
      <div class="att-fiche"></div><div class="att-pan"></div>`;
    for (const t of ['mousedown', 'pointerdown', 'mouseup']) d.addEventListener(t, e => { if (e.target !== d) e.stopPropagation(); });
    document.body.appendChild(d); iconiser(d); if (Langue.en) Langue.dom(d);
    d.querySelectorAll('[data-att]').forEach(b => b.addEventListener('click', () => { b.blur(); Son.init(); Son.play('clic'); const v = b.dataset.att; if (this.ouvert === v) this.fermer(); else { this.ouvert = v; this.panneau(); } }));
    this.majBarre();
  },
  fermer() { this.ouvert = false; document.getElementById('attente').classList.remove('ouvert'); const e = document.querySelector('#attente .att-pan'); if (e) e.innerHTML = ''; },
  majBarre() {
    const d = document.getElementById('attente'), i = Reseau.info; if (!d || !i) return;
    const A = i.aff, txt = A ? (A.depart ? T2('La partie commence dans') + ' ' + A.depart + ' s' : A.joueurs.length + ' / ' + A.n + ' ' + T2('joueurs') + ' · ' + nomModeAff(A.mode)) : T2('Le joueur 1 choisit le mode de jeu');
    const e = d.querySelector('.att-etat'); if (e.textContent !== txt) e.textContent = txt;
    const h = (i.pl || []).map(x => `<i style="--c:${COULEURS.includes(x.col) ? x.col : '#fff'}">${propre(x.nom)}${x.n === i.n ? ' (' + T2('toi') + ')' : ''}</i>`).join(''), l = d.querySelector('.att-j'); if (l.dataset.h !== h) { l.dataset.h = h; l.innerHTML = h; }
  },
  majFiche() {
    const e = document.querySelector('#attente .att-fiche'); if (!e) return;
    e.innerHTML = ['p', 's', 't'].map((k, n) => { const a = trouveArme(k, this.ars[k]); return `<button data-k="${k}" class="${k === this.cat ? 'actif' : ''}"><span class="ga-ico">⟦${icoCle(a.ico)}⟧</span><b>${a.nom}</b><kbd>${n + 1} ▸</kbd></button>`; }).join('') + `<p>${trouveArme(this.cat, this.ars[this.cat]).desc}</p>`;
    iconiser(e); e.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { b.blur(); this.suivante(b.dataset.k); }));
  },
  panneau() {
    document.getElementById('attente').classList.toggle('ouvert', !!this.ouvert);
    const e = document.querySelector('#attente .att-pan'); if (!e) return;
    if (this.ouvert === 'moi') {
      e.innerHTML = `<div class="att-boite petite"><button class="att-x">✕</button><h3>${T2('Ton pseudo et ta couleur')}</h3>${Groupe.htmlMoi()}</div>`; Groupe.brancherMoi(e, () => this.fermer()); const n = e.querySelector('.moi-nom'); if (n) n.focus();
    } else {
      e.innerHTML = `<div class="att-boite"><button class="att-x">✕</button><div class="att-ong">${Object.entries(this.LISTES).map(([k, [n, l]]) => `<button data-cat="${k}" class="${k === this.cat ? 'actif' : ''}">${T2(n)} (${l.length})</button>`).join('')}</div>
        <div class="att-grille">${this.LISTES[this.cat][1].map(a => `<button data-id="${a.id}" class="${a.id === this.ars[this.cat] ? 'actif' : ''}"><span class="ga-ico">⟦${icoCle(a.ico)}⟧</span>${a.nom}</button>`).join('')}</div>
        <p class="att-desc"><b>${trouveArme(this.cat, this.ars[this.cat]).nom}</b> — ${trouveArme(this.cat, this.ars[this.cat]).desc}</p></div>`;
      iconiser(e);
      e.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { this.cat = b.dataset.cat; this.majFiche(); this.panneau(); }));
      e.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => { Son.play('clic'); this.equiper(this.cat, b.dataset.id); }));
    }
    e.querySelector('.att-x').addEventListener('click', () => this.fermer());
  },
  // chaque image : le colosse d'entraînement reste sage, tout se recharge vite
  maj() {
    const b = G.boss, p = G.p; if (!b || !p) return;
    b.idle = 99; b.main = null; b.fond = null; b.hp = b.hpMax; b.x = CX; b.y = AR.y + 230; b.stun = 0; b.alpha = 1; G.chrono = 0; G.eb.length = 0; G.hz.length = 0; G.etat = 'combat';
    p.hp = p.hpMax; if (p.spec.cd > 1.2) p.spec.cd = 1.2; if (p.tal.cd > .8) p.tal.cd = .8;
  },
  touches() {
    for (const [c, k] of [['Digit1', 'p'], ['Digit2', 's'], ['Digit3', 't']]) if (Input.hit(c)) this.suivante(k);
    if (Input.hit('Tab')) { if (this.ouvert === 'armes') this.fermer(); else { this.ouvert = 'armes'; this.panneau(); } }
    if (Input.hit('Escape') || Input.hit(TOUCHES().pause)) { this.fermer(); delete Input.p.Escape; delete Input.p[TOUCHES().pause]; }
  },
  // l'invité dit où il est, l'hôte le répète aux autres
  envoyer(conn) {
    const t = performance.now(), p = G.p; if (!p || t - this.envT < 66 || !conn.open) return; this.envT = t;
    try { conn.send({ t: 'pos', x: Math.round(p.x), y: Math.round(p.y), a: Math.round(p.aim * 100) / 100, arme: this.ars.p }); } catch (e) { }
  },
  relayer() {
    if (Reseau.role !== 'hote' || G.etat !== 'menu') return;
    const t = performance.now(), l = Coop.inscrits.filter(j => j.type === 'reseau' && j.conn && j.conn.open); if (l.length < 2) return;
    for (const j of l) { const a = l.filter(x => x !== j && x.pos && t - x.pos.t < 1500).map(x => ({ n: x.n, nom: Coop.nomJ(x), col: x.col, x: x.pos.x, y: x.pos.y, a: x.pos.a, arme: x.pos.arme })); try { if (!(j.conn.dataChannel && j.conn.dataChannel.bufferedAmount > 4000)) j.conn.send({ t: 'pos', l: a }); } catch (e) { } }
  },
  recevoir(d) {
    if (!this.actif || !Array.isArray(d.l)) return; const vus = new Set();
    for (const x of d.l.slice(0, 3)) { if (!COULEURS.includes(x.col)) continue; vus.add(x.n); let q = this.autres.get(x.n); if (!q) { q = creerJoueur(100); q.x = +x.x || 0; q.y = +x.y || 0; this.autres.set(x.n, q); } q.vers = [+x.x || 0, +x.y || 0, +x.a || 0]; q.nom = propre(x.nom); q.coul = x.col; q.arme = trouveArme('p', x.arme) ? x.arme : 'blaster'; }
    for (const n of [...this.autres.keys()]) if (!vus.has(n)) this.autres.delete(n);
  },
  dessinerAutres(c, base) {
    const nom = (q, n, col) => { c.save(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.y + 8, 22, 10, 0, 0, TAU); c.stroke(); c.textAlign = 'center'; texteOmbre(c, n, q.x, q.y - 34, col, `800 16px ${POLICE}`, 3); c.restore(); };
    const p = G.p, ars = G.ars, i = Reseau.info || {};
    for (const q of this.autres.values()) {
      const dx = q.vers[0] - q.x, dy = q.vers[1] - q.y; q.x += dx * .25; q.y += dy * .25; q.vx = dx * 10; q.vy = dy * 10; q.aim = q.vers[2]; q.marche = (q.marche || 0) + Math.hypot(dx, dy) * .02;
      G.p = q; G.ars = Object.assign({}, ars, { p: q.arme }); try { teinter(q.coul, () => base(c)); } finally { G.p = p; G.ars = ars; } nom(q, q.nom, q.coul);
    }
    const col = COULEURS.includes(i.col) ? i.col : COULEURS[1]; teinter(col, () => base(c)); nom(p, Groupe.moi() || 'J' + (i.n || ''), col);
  }
};
setInterval(() => { try { Attente.relayer(); } catch (e) { } }, 66);
// rien ne s'enregistre depuis la salle d'attente, sauf ton pseudo, ta couleur et tes réglages
const _writeAtt = Save.write;
Save.write = function () {
  if (!Attente.actif) return _writeAtt.apply(this, arguments);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign(JSON.parse(Attente.copie), { pseudo: this.d.pseudo, couleur: this.d.couleur, opts: this.d.opts }))); } catch (e) { }
};
const _majAtt = majCombat;
majCombat = function () { if (Attente.actif) Attente.maj(); const r = _majAtt.apply(this, arguments); if (Attente.actif) Attente.maj(); return r; };
const _pasAtt = pasBoucle;
pasBoucle = function (now) { if (Attente.actif) try { Attente.touches(); } catch (e) { } return _pasAtt(now); };
const _joueurAtt = dessinerJoueur;
dessinerJoueur = function (c) { if (Attente.actif) return Attente.dessinerAutres(c, _joueurAtt); return _joueurAtt.apply(this, arguments); };
const _pauseAtt = UI.pause;
UI.pause = function () { if (Attente.actif || G.etat === 'reprise' && !this.el) return; return _pauseAtt.apply(this, arguments); };
const _videoAtt = Video.lancerMorceau;
Video.lancerMorceau = function () { if (Reseau.role === 'invite') return; return _videoAtt.apply(this, arguments); };
// la musique d'un invité est celle de l'hôte, reçue avec l'image
for (const n of ['jouer', 'combat', 'baisser']) { const f = Musique[n]; Musique[n] = function () { if (Reseau.role === 'invite') return; return f.apply(this, arguments); }; }
const _echecAtt = Reseau.echec;
Reseau.echec = function () { Attente.sortir(); Groupe.montrerArmes({}); return _echecAtt.apply(this, arguments); };
