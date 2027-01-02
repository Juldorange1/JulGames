/* Boucle, commandes, événements : relie le monde, l'écran, le son et le réseau */
'use strict';
const $ = s => document.querySelector(s);
const Save = { d: null, lire() { let d = {}; try { d = JSON.parse(localStorage.getItem('lanterne_v1') || '{}'); } catch (e) { } this.d = Object.assign({ pseudo: '', xp: 0, rec: {}, jour: {}, st: {}, reg: {}, mode: 'descente', diff: 'difficile', rob: 0, tuto: 0, cl: 'furie', sorts: {} }, d); { const V = { sapeur: 'furie', passeur: 'eclair', illusion: 'temps', soigneur: 'heraut' }; if (V[this.d.cl]) this.d.cl = V[this.d.cl]; if (this.d.sorts.soigneur) { this.d.sorts.heraut = this.d.sorts.heraut || this.d.sorts.soigneur; delete this.d.sorts.soigneur; } delete this.d.dep; if (this.d.mode === 'pillage') this.d.mode = 'descente'; for (const k of ['flamme', 'succes', 'cls']) delete this.d[k]; } if (this.d.rob > 2) this.d.rob = 2; /* chaque bot a maintenant son propre niveau */ if ((this.d.duC || []).some(e => e.includes('b'))) { const n = this.d.duN ?? 1; this.d.duC = this.d.duC.map(e => e.map(x => x === 'b' ? 'b' + n : x)); delete this.d.duN; } /* aujourd'hui, duN est le nombre de manches : il reste d'une fois à l'autre */ if (![1, 3, 5].includes(this.d.duN)) delete this.d.duN; this.d.reg = Object.assign({ son: 50, mus: 45, calme: 0 }, this.d.reg); this.d.inf = Object.assign(infNeuf(), this.d.inf && { v: 0 }, this.d.inf); { const I = this.d.inf; /* la résistance n'existe plus : ses points sont rendus, ses reliques deviennent de la vie */ delete I.tal.armure; if (I.rel.carapace) { I.rel.grenat = (I.rel.grenat || 0) + I.rel.carapace; delete I.rel.carapace; } /* on ne garde plus que les deux armes tenues : elles reçoivent la plus belle rareté de la collection */ const L = Object.values(I.arme); if (L.length > 2) { const R = L.slice().sort((a, b) => (b.r || 0) - (a.r || 0)), t = L.map(a => ({ p: a.p || 0 })); sansEclats(Object.assign(I, { arme: t })); I.arme = Object.fromEntries(I.main.map((k, i) => [k, { r: R[i].r || 0, w: R[i].w || [] }])); } sansEclats(I); majInf(I); for (const a of Object.values(this.d.avs || {})) if (a && a.p) { sansEclats(a.p); majInf(a.p); } armesClasse(I, CLASSES[this.d.cl] ? this.d.cl : 'furie'); } }, ecrire() { try { localStorage.setItem('lanterne_v1', JSON.stringify({ ...this.d, inf: this.d.solo || this.d.inf, solo: undefined, av: '' })); } catch (e) { } },
  /* « inf » est le personnage en cours : celui qu'on joue seul, ou celui de l'aventure à plusieurs choisie */
  poser() { const d = this.d, solo = d.inf; Object.defineProperty(d, 'solo', { value: solo, writable: true, enumerable: false, configurable: true }); d.av = ''; Object.defineProperty(d, 'inf', { enumerable: true, configurable: true, get: () => { const a = d.av && d.avs && d.avs[d.av]; return a ? a.p : d.solo; } }); /* le défi du jour a changé de règles : le record d'avant ne compte plus */ if (d.jv !== 15) { d.jv = 15; d.jour = {}; } } };
Save.lire();
/* le carnet ne montre que ce qu'on a déjà croisé en partie : armes, raretés, pouvoirs, monstres, pièges, élites, altérations, lieux */
const Vus = {
  t: 0, de(q) { const v = Save.d.vus; return v[q] || (v[q] = {}); }, a(q, k) { return !!this.de(q)[k]; }, note(q, k) { if (k === undefined || k === null || this.a(q, k)) return; this.de(q)[k] = 1; this.neuf = 1; },
  arme(k, r, w) { this.note('armes', k); this.note('rar', r || 0); for (const q of w || []) this.note('pou', q); },
  init() {
    const d = Save.d; /* avant la version 17, on notait aussi des choses restées dans le noir : ces pages-là repartent de zéro */ if (d.vus && d.vus.v !== 17) { d.vus.v = 17; for (const q of ['mo', 'el', 'rar', 'pou']) delete d.vus[q]; for (const k of Object.keys(d.st.bossVus || {})) this.note('mo', k); for (const p of [d.inf, ...Object.values(d.avs || {}).map(a => a.p)]) if (p && p.max > 0) for (const k of p.main || []) this.arme(k, (p.arme[k] || {}).r, (p.arme[k] || {}).w); return; } if (d.vus) return; d.vus = { v: 17 }; for (const k of Object.keys(d.st.bossVus || {})) this.note('mo', k); for (const p of [d.inf, ...Object.values(d.avs || {}).map(a => a.p)]) if (p && p.max > 0) { for (const k of p.main || []) this.arme(k, (p.arme[k] || {}).r, (p.arme[k] || {}).w); }
    if (d.st.parties) { this.note('lieux', 'crypte'); if (d.st.boss) this.note('lieux', 'antre'); for (const k of CLASSES[d.cl].arm) this.arme(k); }
  },
  maj(M, p, dt) {
    if ((this.t -= dt) > 0 || !M.L || p.tombe) return; this.t = .4; const vu = (x, y, d) => dist(x, y, p.x, p.y) < d && M.L.vue(p.x, p.y, x, y);
    this.note('lieux', M.lieu); for (const k of M.muts || []) this.note('alter', k); /* une arme : celles qu'on porte, ou qu'on a devant soi */ for (const a of p.armes) if (a) this.arme(a.k, a.r, a.w); for (const q of M.j) if (q !== p && vu(q.x, q.y, 300)) for (const a of q.armes) if (a) this.note('armes', a.k);
    for (const m of M.mo) if (!(m.k === 'mimic' && m.dort) && vu(m.x, m.y, 520) && !m.nt && (dist(m.x, m.y, p.x, p.y) < 150 || M.eclaire(m.x, m.y))) { this.note('mo', m.k); if (m.el) this.note('el', m.el); }
    for (const o of M.objets) if (o.k === 'arme' && vu(o.x, o.y, 170)) this.arme(o.a, o.r, o.w); for (const q of M.pieges || []) if (vu(q.x, q.y, 380)) this.note('pieges', q.k); for (const o of M.objets) if (o.k === 'sceau' && o.ty > 2 && vu(o.x, o.y, 380)) this.note('sc', o.ty);
    if (this.neuf) { this.neuf = 0; Save.ecrire(); }
  },
}; Vus.init();
const niveauXp = x => 1 + Math.floor((x / 70) ** .62), xpNiveau = n => 70 * (n - 1) ** (1 / .62);
const nulle = () => !!Save.d.nul || LISTE_CLASSES.every(k => livre(k).l.length >= SORTS[k].length) && !!(Save.d.nul = 1);
const classesVues = () => nulle() ? Object.keys(CLASSES) : LISTE_CLASSES;
const classeDep = () => classesVues().includes(Save.d.cl) ? Save.d.cl : 'furie';
/* le livre de sorts d'une classe : expérience mise de côté, sorts ouverts, sort emporté, sort visé (le prochain à s'ouvrir) */
const livre = k => { const s = Save.d.sorts[k] = Object.assign({ xp: 0, l: [0], on: 0, but: 1 }, Save.d.sorts[k]); if (!s.l.includes(s.on)) s.on = 0; /* toujours le suivant dans l'ordre */ s.but = SORTS[k].findIndex((q, i) => !s.l.includes(i)); return s; };
/* une partie jouée avec une classe fait avancer son sort visé ; renvoie les sorts qui viennent de s'ouvrir */
const apprendre = (k, g) => { let s = livre(k); const n = []; s.xp += g; while (s.but >= 0 && s.xp >= coutSort(s.but, k)) { s.xp -= coutSort(s.but, k); s.l.push(s.but); n.push(s.but); s = livre(k); } /* tout est ouvert : le surplus va dans la réserve */ if (s.but < 0 && s.xp > 0) { Save.d.resP = (Save.d.resP || 0) + s.xp; s.xp = 0; } return n; };
/* la réserve se dépense par paquets, sur la classe qu'on veut ; ce qui dépasse y revient */
const PAQUET = 1000, reserve = () => Math.floor(Save.d.resP || 0), depenserR = k => { if (reserve() < PAQUET || livre(k).but < 0) return null; Save.d.resP -= PAQUET; return apprendre(k, PAQUET); };
/* le surplus déjà gagné avant la réserve */
for (const k of Object.keys(Save.d.sorts)) if (SORTS[k]) apprendre(k, 0);
/* expérience de classe que rapporte une partie, à l'instant où on la regarde : seul le temps joué compte, pareil dans tous les modes */
const XP_DIFF = { tranquille: .85, difficile: 1, cauchemar: 1.15, enfer: 1.3 };
/* une partie reprise ne rapporte que ce qu'on y a joué depuis */
const xpPartie = (M, p) => { const T = Math.max(0, M.T - (M.T0 || 0)) / VIT; return Math.round(((M.T0 > 0 ? 0 : 5) + T * .5 + Math.min(Math.max(0, (p.parfT || 0) - (p.parf0 || 0)), T / 15)) * XP_DIFF[M.diff]); };
/* partie d'Infini laissée en cours, s'il y en a une et qu'on veut la reprendre */
const repDe = d => d.rep && !d.rep.off && d.rep.e >= 1 ? d.rep : null;
const cleJour = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/* ───── commandes ───── (touches physiques : identiques en AZERTY, QWERTY ou BÉPO ; toutes se changent dans les réglages) */
const ACTIONS = [['haut', 'Haut', 'KeyW'], ['gauche', 'Gauche', 'KeyA'], ['bas', 'Bas', 'KeyS'], ['droite', 'Droite', 'KeyD'], ['tir', 'Arme de gauche', 'Mouse0'], ['tir2', 'Arme de droite', 'Mouse2'], ['dash', 'Esquiver', 'Space'], ['pouvoir', 'Lancer le sort', 'KeyE'], ['fusee', 'Fusée éclairante', 'KeyF'], ['piege', 'Poser un piège', 'KeyR']];
const TOUCHES = {}; let touchesDefaut = () => { for (const [k, , d] of ACTIONS) TOUCHES[k] = d; }; touchesDefaut(); for (const [k] of ACTIONS) if ((Save.d.reg.touches || {})[k]) TOUCHES[k] = Save.d.reg.touches[k];
const NOMT = { Space: 'Espace', Tab: 'Tab', Enter: 'Entrée', Backspace: 'Retour', CapsLock: 'Verr. maj', ShiftLeft: 'Maj gauche', ShiftRight: 'Maj droite', ControlLeft: 'Ctrl gauche', ControlRight: 'Ctrl droite', AltLeft: 'Alt', AltRight: 'Alt Gr', ArrowUp: 'Flèche haut', ArrowDown: 'Flèche bas', ArrowLeft: 'Flèche gauche', ArrowRight: 'Flèche droite', Mouse0: 'Clic gauche', Mouse1: 'Clic molette', Mouse2: 'Clic droit', Mouse3: 'Souris 4', Mouse4: 'Souris 5' };
const AZ = { KeyW: 'Z', KeyA: 'Q', KeyQ: 'A', KeyZ: 'W', KeyM: ',', Semicolon: 'M' }; if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { for (const [k, v] of m) AZ[k] = v.toUpperCase(); }).catch(() => { });
const nomC = c => NOMT[c] || AZ[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Pavé '), nomT = k => nomC(TOUCHES[k]);
const Entree = {
  t: {}, c: {}, mx: 0, my: 0, tir2: false, tir3: false, source: 'souris', st: null, prend: null,
  init() {
    addEventListener('keydown', e => { if (this.prend) { e.preventDefault(); if (!e.repeat) this.choisie(e.code); return; } if (!e.ctrlKey && !e.altKey && UI.touche(e)) { e.preventDefault(); return; } if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'AltLeft'].includes(e.code) || Jeu.etat === 'jeu' && !Jeu.pause && !e.ctrlKey && !/^F\d/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') UI.echap(); this.appuie(e.code); });
    addEventListener('keyup', e => { this.t[e.code] = false; }); addEventListener('blur', () => { this.t = {}; this.tir2 = this.tir3 = false; });
    const cv = $('#cv'); addEventListener('mousemove', e => { this.mx = e.clientX; this.my = e.clientY; if (this.source !== 'tactile') this.source = 'souris'; }); addEventListener('mousedown', e => { this.source = 'souris'; if (this.prend && (e.button || !e.target.closest('[data-a]'))) { e.preventDefault(); this.choisie('Mouse' + e.button); } }, true); cv.addEventListener('mousedown', e => { Son.lancer(); if (e.button) e.preventDefault(); if (!Jeu.pause) this.appuie('Mouse' + e.button); }); addEventListener('mouseup', e => { this.t['Mouse' + e.button] = false; }); addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('pointerdown', () => Son.lancer(), true); if (matchMedia('(pointer:coarse)').matches) this.tactile();
  },
  appuie(code) { this.t[code] = true; for (const k in TOUCHES) if (TOUCHES[k] === code) this.c[k] = true; },
  /* changer une touche : si elle servait déjà, les deux actions échangent leurs touches */
  choisie(code) { const k = this.prend; this.prend = null; if (code !== 'Escape') { const autre = Object.keys(TOUCHES).find(q => TOUCHES[q] === code && q !== k); if (autre) TOUCHES[autre] = TOUCHES[k]; TOUCHES[k] = code; Save.d.reg.touches = { ...TOUCHES }; Save.ecrire(); } this.t = {}; UI.reglages('touches'); },
  tactile() {
    document.body.classList.add('tactile'); this.st = { g: null, d: null }; const cv = $('#cv'); const maj = e => { for (const q of e.changedTouches) for (const k of ['g', 'd']) { const s = this.st[k]; if (s && s.id === q.identifier) { s.x = q.clientX; s.y = q.clientY; } } };
    cv.addEventListener('touchstart', e => { e.preventDefault(); this.source = 'tactile'; for (const q of e.changedTouches) this.st[q.clientX < innerWidth / 2 ? 'g' : 'd'] = { id: q.identifier, x0: q.clientX, y0: q.clientY, x: q.clientX, y: q.clientY }; }, { passive: false }); cv.addEventListener('touchmove', e => { e.preventDefault(); maj(e); }, { passive: false }); const fin = e => { for (const q of e.changedTouches) for (const k of ['g', 'd']) if (this.st[k] && this.st[k].id === q.identifier) this.st[k] = null; }; cv.addEventListener('touchend', fin); cv.addEventListener('touchcancel', fin);
    document.querySelectorAll('#tact button').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); if (/^tir/.test(b.dataset.k)) this[b.dataset.k] = true; else if (b.dataset.k === 'pause') UI.echap(); else this.c[b.dataset.k] = true; }); b.addEventListener('pointerup', () => { if (/^tir/.test(b.dataset.k)) this[b.dataset.k] = false; }); });
  },
  lire(p, R) {
    const T = this.t, I = { dx: (T[TOUCHES.droite] ? 1 : 0) - (T[TOUCHES.gauche] ? 1 : 0), dy: (T[TOUCHES.bas] ? 1 : 0) - (T[TOUCHES.haut] ? 1 : 0), a: p.a, vise: 200, ...this.c }; I.tir = I.tir || !!T[TOUCHES.tir]; I.tir2 = I.tir2 || this.tir2 || !!T[TOUCHES.tir2]; I.tir3 = I.tir3 || this.tir3 || !!T[TOUCHES.tir3] || !!T[TOUCHES.tirC3] && clavOn(); this.c = {};
    if (this.source === 'souris' && this.mx + R.X > -1e9) { const X = R.X + this.mx * R.d / R.z, Y = R.Y + this.my * R.d / R.z; I.a = Math.atan2(Y - p.y, X - p.x); I.vise = dist(X, Y, p.x, p.y); }
    if (this.st) { const { g, d } = this.st; if (g) { const x = (g.x - g.x0) / 46, y = (g.y - g.y0) / 46; I.dx = borne(x, -1, 1); I.dy = borne(y, -1, 1); if (!d && Math.hypot(x, y) > .3) I.a = Math.atan2(y, x); } if (d) { const x = d.x - d.x0, y = d.y - d.y0; if (Math.hypot(x, y) > 14) { I.a = Math.atan2(y, x); I.tir = true; I.vise = borne(Math.hypot(x, y) * 3, 80, 290); } } }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [], m = Array.from(pads).find(q => q && q.connected); if (m) { const b = i => m.buttons[i] && m.buttons[i].pressed, ax = i => Math.abs(m.axes[i]) > .2 ? m.axes[i] : 0, av = this.pav || {}, n = {}; if (ax(0) || ax(1)) { I.dx = ax(0); I.dy = ax(1); this.source = 'manette'; } if (ax(2) || ax(3)) { I.a = Math.atan2(ax(3), ax(2)); this.source = 'manette'; } else if (this.source === 'manette' && (I.dx || I.dy)) I.a = Math.atan2(I.dy, I.dx); if (b(7)) I.tir = true; if (b(6)) I.tir2 = true; for (const [i, k] of [[0, 'dash'], [5, 'dash'], [3, 'pouvoir'], [2, 'fusee'], [1, p.armes[2] ? 'tir3' : 'dash'], [4, 'piege']]) { n[i] = b(i); if (n[i] && !av[i]) I[k] = true; } n[9] = b(9); if (n[9] && !av[9]) UI.echap(); this.pav = n; }
    return I;
  },
};

/* ───── le jeu ───── */
const NOMSJ = ['Orange', 'Bleu', 'Vert', 'Rose', 'Violet'];
const Jeu = {
  etat: 'menu', M: null, moi: null, R: null, robots: {}, hote: true, pause: false, acc: 0, envT: 0,
  init() {
    this.R = new Rendu($('#cv')); Img.charger(() => { if (this.M && this.M.L) this.R.etage(this.M); }); this.R.reduit = !!Save.d.reg.calme; addEventListener('resize', () => this.R.taille()); Entree.init(); Son.applique(); UI.init(); this.demo(); Musique.init(); let av = performance.now();
    const tic = t => { const dt = Math.min(.1, (t - av) / 1000); av = t; requestAnimationFrame(tic); try { this.image(dt, true); } catch (e) { this.R.panne('image', e); } }; requestAnimationFrame(tic);
    /* onglet caché : l'hôte continue pour ses amis */
    try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)']))); w.onmessage = () => { if (document.hidden && Reseau.role && this.etat === 'jeu') { const t = performance.now(), dt = Math.min(.1, (t - av) / 1000); av = t; this.image(dt, false); } }; } catch (e) { }
    addEventListener('pagehide', () => this.sauverVite()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.sauverVite(); });
    const s = new URLSearchParams(location.search).get('salle'); if (s) UI.rejoindre(s);
  },
  profil() { return { nom: Save.d.pseudo || '', cl: classeDep(), so: livre(classeDep()).on, rar: Object.keys(Vus.de('rar')), fiche: Amis.fiche(), avs: Object.fromEntries(Object.values(Amis.avs()).filter(a => !a.neuf).sort((a, b) => b.t - a.t).slice(0, 12).map(a => [a.id, { ...a.p, rep: undefined }])), inf: (({ niv, tal, rel, arme, main, camp }) => ({ niv, tal, rel, arme: Object.fromEntries(main.map(k => [k, arme[k]])), main, camp }))(Save.d.inf) }; },
  /* derrière le menu, des robots jouent au mode choisi, avec les vraies règles de ce mode */
  demo() { this.pause = false; this.reprise = 0;
    const m = Save.d.mode, jour = m === 'jour' ? defiJour('jour' + cleJour()) : null, H = new Hasard(Math.floor(Math.random() * 1e9)), M = this.M = new Monde({ mode: m, diff: 'tranquille', graine: jour ? 'jour' + cleJour() : 'menu' + Math.random(), dep1: m === 'infini' ? H.ent(1, 4) : 1 }); this.hote = true; this.robots = {}; M.demo = true;
    if (m === 'maitres') M.prof = H.ent(0, 3); else if (!jour) M.lieu = H.choix(Object.keys(LIEUX).filter(k => !['antre', 'nuit', 'abysse'].includes(k) && (LIEUX[k].min || 0) < 10));
    for (let i = 0, n = m === 'infini' ? 1 : jour ? jour.rob + 1 : m === 'duel' ? 4 : 3; i < n; i++) { const p = classer(new Joueur('d' + i, '', m === 'duel' ? EQUIPE[i % 2].j[i >> 1] : COULEURS[i]), H.choix(LISTE_CLASSES), H.ent(0, 19)); p.robot = 1; p.eq = i % 2; p.armes = jour ? jour.armes.map(k => ({ k, n: 1, r: 0, w: [] })) : [0, 1].map(() => { const a = tirerArme(H, 2 + M.prof * 2, 1); return { ...a, k: a.a }; }); M.j.push(p); this.robots[p.id] = new Robot(.9); }
    this.moi = M.j[0]; M.etage(); this.vider();
  },
  nbPlaces() { return 1 + Reseau.amis.length + (this.etat === 'jeu' ? Object.keys(this.robots).length : 0); },
  /* à plusieurs, la pause arrête le jeu pour tout le monde ; n'importe qui peut reprendre, après trois secondes de compte à rebours */
  pauser(v, de) { if (this.etat !== 'jeu' || this.fini) return; if (Reseau.role === 'ami' && !de) { Reseau.aHote({ t: 'pause', v: v ? 1 : 0 }); return; } const nom = de || this.moi.nom; const mq = this.manque(); if (!v && mq.length) { UI.message(`Il manque ${mq.join(' et ')}`, '#ff9ae0'); return; } if (Reseau.role === 'hote') Reseau.aTous({ t: 'pause', v: v ? 1 : 0, nom, mq }); this.pauseRecue(v, nom, mq); },
  pauseRecue(v, nom, mq) { if (v && this.hote && this.M.mode === 'infini') this.garderPartie(); this.mq = v && mq || []; if (this.pause === !!v) { if (v) UI.notePause(); return; } this.pausePar = nom; this.reprise = !v && this.enLigne() ? this.M.mode === 'infini' ? 2 : 3 : 0; UI.pause(!!v); },
  enLigne() { return !!Reseau.role; },
  creerJoueur(id, nom, i, robot) { const p = new Joueur(id, nom || NOMSJ[i], COULEURS[i]); p.robot = robot; p.armes = [{ k: 'lucioles', n: 1, r: 0, w: [] }, null]; return p; },
  classe(p, q) { classer(p, q.cl, q.so); },
  /* les armes de départ sont celles de la classe (le défi du jour impose les siennes) */
  equiper(p, n = 1, l = CLASSES[p.cl].arm) { p.armes = l.map(k => ({ k, n, r: 0, w: [] })); },

  /* les raretés que ce joueur a déjà vues */
  vuesR(p) { if (p === this.moi && this.hote) { this.M.vus = Save.d.vus; this.M.rels = Save.d.inf; } const a = p === this.moi ? null : Reseau.amis.find(q => q.id === p.id); if (!p.robot) p.vuR = a ? Object.fromEntries((a.rar || []).map(k => [k, 1])) : { ...Vus.de('rar') }; },
  /* mode Infini : chacun joue avec son personnage gardé ; le plus avancé porte un peu les autres */
  heros(M, l) {
    const S = l.map(q => statsInf(q.inf)), mentor = Save.d.av ? null : S.reduce((a, b) => b.fo * b.pvm > a.fo * a.pvm ? b : a, S[0]); this.mentor = mentor;
    l.forEach(({ p, inf }) => { this.vuesR(p); p.s = statsInf(inf, l.length > 1 ? mentor : null); p.pvm = p.pv = p.s.pvm; p.nivI = inf.niv; p.armes = inf.main.slice(0, nbMains(p)).map(k => armeInf(inf, k, 1)); });
  },
  /* ce qu'un joueur du mode Infini gagne reste sur SON appareil, pour toujours */
  gain(e) {
    const d = Save.d.inf, p = this.moi; if (e.t === 'gain') { const x0 = partXp(d.niv, this.M.prof), n = gainInf(d, e.x, p.s, this.M.prof); if (n) { UI.message(`Niveau ${d.niv} : ${ptsInf(d)} point${ptsInf(d) > 1 ? 's' : ''} à répartir`, '#ff9ae0'); Son.jouer('sceau'); } this.gI = this.gI || { x: 0, n: 0, r: [], a: [] }; this.gI.x += e.x * p.s.xp * x0; this.gI.n += n; }
    else if (e.t === 'relique') { d.boss++; if (relFaite(d, e.c)) { UI.message('Maître déjà vaincu à cet étage : pas de nouvelle relique', '#c9b8e0'); Save.ecrire(); return; } d.relF.push(e.c); const deux = e.d < (p.s.de || 0); for (const k of deux ? [e.k, e.k2] : [e.k]) { d.rel[k] = (d.rel[k] || 0) + 1; if (this.gI) this.gI.r.push(k); } if (deux) setTimeout(() => UI.message(`Le dé t’en donne une deuxième : ${RELIQUES[e.k2].nom}`, RELIQUES[e.k2].c), 900); const a = p.pvm; p.s = statsInf(d, this.M.j.length > 1 ? this.mentor : null); p.pvm = Math.round(p.s.pvm * (1 + .1 * p.ben.r)); p.pv = Math.min(p.pvm, p.pv + Math.max(0, p.pvm - a)); UI.message(`Relique : ${RELIQUES[e.k].nom}`, RELIQUES[e.k].c); }
    else if (e.t === 'prends' || e.t === 'brasse') { const av = d.main.slice(), x = d.main[2]; garderArmes(d, [...p.armes.filter(Boolean), ...(x && nbMains(p) < 3 && !p.armes.some(a => a && a.k === x) ? [{ k: x, ...d.arme[x] }] : [])]); if (e.t === 'brasse') UI.nouvellesArmes(av, p.armes.filter(Boolean)); else if (e.r >= 1) UI.message(`${ARMES[e.k].nom} ${RARETES[e.r].nom.toLowerCase()} : gardée pour tes prochaines parties`, RARETES[e.r].c); }
    else if (e.t === 'etage' && e.repr) { d.salles = this.M.salles || 0; } else if (e.t === 'etage') { this.garderPartie(1); this.tSau = 8.5; d.salles = this.M.salles || 0; if (d.salles === SALLES_ARMES - 1) UI.message('Tes armes changeront à la prochaine salle', '#ff9ae0'); const es = this.M.ess; if (es && e.prof === es) debutEssai(d, es); else d.max = Math.max(d.max, e.prof); if (es && e.prof > es) delete d.essai; if (e.prof % 5 === 1 && e.prof > d.camp && e.prof !== this.M.dep1) { /* le départ suit le camp, sauf si l'on a choisi un autre étage */ if (d.dep === d.camp) d.dep = e.prof; d.camp = e.prof; UI.message(`Nouveau camp : étage ${e.prof}`, '#ff9ae0'); } }
    Save.ecrire();
  },

  lancer(o) { for (const k of ['#annonce', '#note', '#titre']) { const b = $(k); b.style.animation = 'none'; b.innerHTML = ''; b.offsetWidth; b.style.animation = ''; } $('#msgs').innerHTML = '';
    if (o.mode === 'infini' && Reseau.role) { const a = this.avSalle(); if (!a) return UI.erreur('Il faut au moins un ami dans la salle pour jouer en Infini à plusieurs.'); delete a.neuf; a.t = Date.now(); Save.ecrire(); } else Save.d.av = '';
    const jour = o.mode === 'jour' ? defiJour('jour' + cleJour()) : null; if (jour) o = { mode: 'jour', diff: jour.diff, robots: Math.max(0, jour.rob - Reseau.amis.length) }; else if (o.mode === 'duel') { const co = duelCompo(1 + Reseau.amis.length, o.co); o = { ...o, co, diff: 'difficile', robots: co.flat().filter(estB).length }; } else if (o.mode === 'descente' && o.tra) o = { ...o, nT: nbTra(1 + Reseau.amis.length, o.nT), tra: Reseau.amis.length && o.tra === 'b' ? 'h' : o.tra, robots: robotsTra(1 + Reseau.amis.length, o.nT) }; else o = { ...o, robots: o.mode === 'infini' ? 0 : Math.min(o.robots || 0, maxBots(1 + Reseau.amis.length)) };
    this.der = o; this.eq = null; this.avecNom = {}; const M = this.M = new Monde({ duT: o.duT, duN: o.duN, duP: o.duP, duV: o.duV, bo: jour ? undefined : this.ordreBoss(), mode: o.mode, diff: o.diff, graine: o.mode === 'jour' ? 'jour' + cleJour() : o.mode === 'tuto' ? 'tuto4' : String(Math.random()), dep1: o.mode === 'infini' ? repDe(Save.d.inf) ? Save.d.inf.rep.e : (Save.d.inf.dep = borne(Save.d.inf.dep || 1, 1, depMax(Save.d.inf))) : 1 }); const rep = o.mode === 'infini' && repDe(Save.d.inf); if (o.mode === 'infini') { const d = Save.d.inf; if (!rep) finEssai(d); M.ess = rep ? d.essai ? d.essai.e : 0 : d.dep > Math.max(1, d.max) ? d.dep : 0; } this.hote = true; this.robots = {}; if (o.mode === 'infini') { armesClasse(Save.d.inf, classeDep()); M.salles = Save.d.inf.salles || 0; } const f = this.profil(); let i = 0;
    this.moi = this.creerJoueur('moi' + (Reseau.code || ''), f.nom, i++); this.classe(this.moi, f); this.moi.ca = Amis.code(); if (o.mode !== 'tuto') this.equiper(this.moi); M.j.push(this.moi); for (const a of Reseau.amis) { const p = this.creerJoueur(a.id, a.nom, i++); this.classe(p, a); this.reconnu(p, a.fiche); this.equiper(p); M.j.push(p); } for (let k = 0; k < (o.robots || 0) && i < (o.mode === 'duel' ? 2 * EQ_MAX : PLACES) && o.mode !== 'tuto'; k++) { const p = this.creerJoueur('r' + i, 'Bot', i++, 1); if (o.mode !== 'duel') p.nom = NOMSJ[i - 1]; M.j.push(p); this.robots[p.id] = o.mode === 'duel' ? botDuel(1) : botDe(.42, o.mode); }
    if (o.mode === 'duel') { const n = [0, 0], h = M.j.filter(p => !p.robot).length, l = [0, 1].flatMap(e => o.co[e].map(x => [e, x])).filter(q => estB(q[1])); M.j.forEach((p, i) => { p.eq = i < h ? o.co[1].includes(i) ? 1 : 0 : l[i - h][0]; if (i >= h) { p.nvB = nivB(l[i - h][1]); this.robots[p.id] = botDuel(p.nvB, o.duT); } p.coul = EQUIPE[p.eq].j[n[p.eq]]; if (p.robot || NOMSJ.includes(p.nom)) p.nom = EQUIPE[p.eq].n[n[p.eq]]; n[p.eq]++; }); }
    if (o.mode !== 'tuto') { const h = new Hasard(M.graine + ':armes'); for (const p of M.j) if (p.robot) { classer(p, h.choix(LISTE_CLASSES.filter(k => !M.j.some(q => q !== p && q.cl === k))), h.ent(0, 19)); if (o.mode === 'duel' && p.nvB === 3) classer(p, p.cl, h.choix(SORTS_P[p.cl])); this.equiper(p); }
      const tra = o.mode === 'descente' && o.tra; if (!tra) for (const p of M.j) if (p.robot) o.mode === 'duel' ? affaiblir(p, ...DUEL.bot) : affaiblir(p);
      if (tra) { const l = o.tra === 'b' ? M.j.filter(p => p.robot) : M.j, hz = new Hasard(String(Math.random())), t = [M.j[+o.tra - 1] || hz.choix(l)]; if (o.nT > 1) t.push(hz.choix(l.filter(p => p !== t[0]))); M.trahir(t.map(p => p.id), o.traL); if (o.ro) M.donnerRoles(hz); for (const p of M.j) if (p.robot) { affaiblirTra(p, M); this.robots[p.id] = botTra(p); } } }
    if (jour) for (const p of M.j) { this.equiper(p, 1, jour.armes); if (!p.robot) classer(p, jour.cl, jour.so); }
    if (o.mode === 'infini') { const h = new Hasard(M.graine + ':armes'), I = f.inf, r = Math.min(...I.main.map(k => (I.arme[k] || {}).r || 0)); this.heros(M, M.j.map((p, k) => { if (!p.robot) return { p, inf: k ? this.persoDe(Reseau.amis[k - 1]) || this.neufDe(p) : I }; const m = h.melange(LISTE_ARMES.slice()).slice(0, 2); return { p, inf: { ...I, main: m, arme: Object.fromEntries(m.map(q => [q, { r, w: [] }])) } }; })); this.gI = { x: 0, n: 0, r: [], a: [] }; }
    this.equipe(); this.commencer(); if (Reseau.role === 'hote') Reseau.aTous(this.annonce()); if (M.tra) { M.traMoi = M.estTra(this.moi); for (const id of M.tras) if (id !== this.moi.id && !this.robots[id]) Reseau.a(id, { t: 'role', l: 1 }); M.monRole = this.moi.role; for (const p of M.j) if (p.role && p !== this.moi && !p.robot) Reseau.a(p.id, { t: 'role', r: p.role }); } const et = rep && rep.etat && rep.etat.ver === 1 && rep.etat.m.prof === rep.e ? rep.etat : null; if (et) { M.rendre(et); if (rep.gI) this.gI = rep.gI; } else M.etage(); this.vider(); if (et) { this.reprise = 2; if (Reseau.role === 'hote') Reseau.aTous({ t: 'pause', v: 0, cpt: 1 }); this.garderPartie(); } if (M.tra) UI.role(M); if (rep && !et) { M.secours = rep.s ?? 1; for (const p of M.j) for (const k in rep.b || {}) for (let i = 0; i < rep.b[k]; i++) M.ev(p.id, { t: 'ben', k }); this.vider(); this.moi.pv = Math.max(1, Math.round(this.moi.pvm * borne(rep.pv || 1, .05, 1))); this.garderPartie(); } if (o.mode === 'tuto') Tuto.lancer();
  },
  /* fermer la page ou l'onglet garde aussi la partie Infini */
  sauverVite() { if (this.etat === 'jeu' && this.M && this.M.mode === 'infini' && !this.fini) { if (this.hote) { this.M.verser(); this.vider(); } this.garderPartie(); } },
  /* un personnage tout neuf, avec les armes de sa classe */
  neufDe(p) { const q = infNeuf(); q.camp = q.dep = Save.d.inf.camp; armesClasse(q, p.cl); return q; },
  /* retient avec qui on joue */
  reconnu(p, f) { f = Amis.propre(f); if (!f) return; p.ca = f.c; p.fi = f; if (p !== this.moi && f.c !== Amis.code()) { Amis.noter(f, p.nom); Save.ecrire(); } },
  /* les maîtres dans un ordre tiré au hasard ; ceux qu'on vient de combattre passent en dernier */
  ordreBoss() { const r = Save.d.bossR || [], l = new Hasard(String(Math.random())).melange(BOSS.slice()); return l.sort((a, b) => (r.includes(a) ? 9 - r.indexOf(a) : 0) - (r.includes(b) ? 9 - r.indexOf(b) : 0)); },
  bossVu(l) { if (l.length) { const d = Save.d; d.bossR = [...new Set([...l, ...(d.bossR || [])])].slice(0, 5); Save.ecrire(); } },
  annonce() { const M = this.M; this.equipe(); return { av: M.mode === 'infini' && Save.d.av ? { id: Save.d.av, m: Amis.avs()[Save.d.av].m, camp: Save.d.inf.camp } : 0, t: 'lancer', ess: M.ess, dep1: M.dep1, duT: M.duT, duN: M.duN, duP: M.duP, duV: M.duV, traN: M.traN, nTra: M.nTra, roles: M.roles, mode: M.mode, diff: M.diff, muts: M.muts, mentor: this.mentor, js: M.j.map(p => ({ id: p.id, eq: p.eq, nom: p.nom, coul: p.coul, robot: p.robot, nvB: p.nvB, pe: p.pe, armes: p.armes, s: p.s, pvm: p.pvm, nivI: p.nivI, cl: p.cl, so: p.so, fi: p === this.moi ? Amis.fiche() : p.fi })) }; },
  /* fin de manche : tout s'arrête, la vue va sur ce qui a fait gagner, puis viennent les statistiques */
  sceneD(e) { this.scene = { ...e, t: 0, d: DUEL.scene + (e.l.length > 1 && dist(...e.l[0], ...e.l[1]) > 260 ? .8 : 0) }; this.acc = 0; document.body.classList.add('finM'); },
  finScene() { this.scene = null; document.body.classList.remove('finM'); },
  /* le joueur 1 (l'hôte) lance la manche suivante */
  suivante() { const M = this.M; if (this.etat !== 'jeu' || !this.hote || this.pause || M.mode !== 'duel' || M.fini || !(M.entr > 0)) return; M.etage(); this.acc = 0; this.vider(); },
  commencer() { this.finScene(); this.etat = 'jeu'; if (this.pause) UI.pause(false); this.pause = false; this.reprise = 0; this.fini = false; UI.jeu(); Son.lancer(); Son.baisser(1); },
  menu() { if (this.pause) UI.pause(false); if (this.hote && this.etat === 'jeu' && this.M.mode === 'infini' && !this.M.fini) { this.M.verser(); this.vider(); this.garderPartie(); } if (Reseau.role === 'hote' && Reseau.amis.length) { Reseau.aTous({ t: 'salon' }); this.etat = 'menu'; this.demo(); UI.menu(); UI.salon(); return; } this.quitter(); },
  /* quitter une partie en cours : elle est perdue pour toute l'équipe (le résultat compte), puis retour immédiat au menu */
  abandon() {
    UI.gagnes = null;
    const M = this.M; if (this.etat !== 'jeu' || this.fini || M.mode === 'tuto') return this.quitter(); if (this.pause) UI.pause(false);
    /* en Infini, quitter n'est pas perdre : tout est gardé, et la partie reprendra à cet étage */
    if (M.mode === 'infini') { if (this.hote) { M.verser(); this.vider(); } else Reseau.aHote({ t: 'abandon' }); const g = xpPartie(M, this.moi), k = this.moi.cl, l = apprendre(k, g); M.T0 = M.T; this.moi.parf0 = this.moi.parfT || 0; this.garderPartie(); Save.d.xp += g; Save.d.st.parties = (Save.d.st.parties || 0) + 1; Save.ecrire(); this.sortir(); if (l.length) UI.sortNeuf(k, l); return; }
    if (this.hote) { M.fin('abandon', this.moi.id); this.vider(); return this.sortir(); }
    this.sors = 1; Reseau.aHote({ t: 'abandon' }); setTimeout(() => { if (this.sors) this.sortir(); }, 1200);
  },
  /* Infini : l'étage en cours, la vie, les vies en réserve et les bénédictions, pour reprendre plus tard */
  garderPartie(neuf) { const M = this.M, p = this.moi; if (!M || M.demo || M.fini || this.fini || this.etat !== 'jeu') return; let etat = neuf ? null : this.hote ? M.figer() : this.etatH && this.etatH.m.prof === M.prof ? this.etatH : null; if (etat && this.hote && Reseau.role === 'hote') Reseau.aTous({ t: 'etat', d: etat }); this.tSau = 0; Save.d.inf.rep = { etat, gI: this.gI, e: M.prof, pv: neuf || p.tombe ? Math.max(.25, p.pv / p.pvm) : r2(p.pv / p.pvm), s: M.secours, b: { ...p.ben }, off: 0 }; Save.ecrire(); },
  /* un sort gagné dans cette partie est montré même quand on la quitte */
  sortir() { const G = UI.gagnes; UI.gagnes = null; this.sors = 0; this.fini = false; $('#fin').hidden = true; this.quitter(1); if (G && G.l.length) UI.sortNeuf(G.k, G.l); UI.classeNeuve(); },
  quitter(doux) { Reseau.fermer(doux); Save.d.av = ''; Amis.purger(); this.avDit = ''; this.etat = 'menu'; this.demo(); UI.menu(); Son.lieu = 'menu'; },


  /* ───── une image ───── */
  image(dt, dessine) {
    const M = this.M; if (!M || !M.L) return; if (this.reprise > 0 && !this.pause) this.reprise -= dt; const arret = this.pause || this.reprise > 0 || (this.etat === 'jeu' && (this.fini || M.entr > 0 && !M.demo)), Sc = this.etat === 'jeu' && this.scene; if (Sc && !this.pause) { Sc.t += dt; if (Sc.t >= Sc.d && !Sc.vu) { Sc.vu = 1; UI.finScene(); } }
    if (!arret) { /* ralenti très bref, seulement quand on joue sans autre humain */ if (this.lent > 0) this.lent -= dt; this.acc += dt * VIT * (M.demo ? .8 : this.lent > 0 && !this.enLigne() ? .3 : 1); let n = 0; while (this.acc >= 1 / 60 && n++ < 16) { this.acc -= 1 / 60; this.pas(1 / 60); if (this.M !== M) return; if (!M.demo && (this.fini || M.entr > 0)) break; } if (n >= 16) this.acc = 0; }
    if (!arret && !M.demo && this.etat === 'jeu' && Son.c) sonsPieges(M, this.moi, (k, x, y) => Son.jouer(k, borne(.95 - dist(x, y, this.moi.x, this.moi.y) / 560, 0, 1), (x - this.moi.x) / 620));
    if (this.enLigne() && this.etat === 'jeu') { this.envT += dt; if (this.envT > (this.hote ? .05 : .033)) { this.envT %= .03; if (this.hote) for (const a of Reseau.amis) Reseau.photo(M, a); else this.envoyerMoi(); } }
    if (!dessine) return; if (this.M.cou && this.M.L) this.lieuK(); this.R.image(this.M, this.moi, arret && !(Sc && !Sc.vu && !this.pause) ? .0001 : dt, { scene: Sc, demo: M.demo, net: this.reprise > 0, cx: M.demo && innerWidth > 1000 ? .5 + Math.min(840, innerWidth * .62) / innerWidth / 2 : .5, suivi: this.moi, libre: this.etat === 'jeu' && this.moi.tombe ? this.vue : null }); UI.maj(dt);
  },
  pas(dt) {
    const M = this.M, moi = this.moi; if (M.demo && M.entr > 0) { M.pas(dt); return this.vider(); }
    if (M.demo) { if (M.fini || M.T > 240) return this.demo(); } else { const I = Entree.lire(moi, this.R); if (this.pause) { I.tir = I.tir2 = I.tir3 = false; } if (moi.tombe && !this.pause && M.j.some(p => p !== moi)) { const q = this.vue = this.vue || { x: moi.x, y: moi.y }, L = M.L; q.x = borne(q.x + I.dx * 380 * dt / VIT, 0, L.n * PAS + MUR); q.y = borne(q.y + I.dy * 380 * dt / VIT, 0, L.m * PAS + MUR); } else if (!moi.tombe) this.vue = null; if (this.pause) { I.dx = I.dy = 0; I.dash = I.fusee = I.pouvoir = false; } const ch = moi.ch; majJoueur(M, moi, I, dt, a => this.agir(a)); if (ch < 1 && moi.ch >= 1) Son.jouer('charge'); }
    if (!M.demo && this.etat === 'jeu') Vus.maj(M, moi, dt); if (M.mode === 'infini' && !M.demo && (this.tSau = (this.tSau || 0) + dt) > 10) this.garderPartie();
    if (this.hote) { for (const p of M.j) if (this.robots[p.id]) majJoueur(M, p, this.robots[p.id].jouer(M, p, dt), dt, a => M.action(p, a)); M.pas(dt); this.vider(); } else Reseau.avancer(M, dt);
    if (M.mode === 'tuto') Tuto.maj();
  },
  agir(a) {
    const M = this.M;
    if (this.hote) return M.action(this.moi, a);
    /* l'ami voit son geste tout de suite, sans attendre l'hôte */
    if (a.t === 'att') this.appliquer({ ...a, t: 'coup', de: this.moi.id }); if (a.t === 'fx') this.appliquer({ ...a, t: 'fx', de: this.moi.id });
    if (a.t === 'mange') M.tirs = M.tirs.filter(b => b.id !== a.id); for (const k of ['x', 'y', 'a', 'ch', 'v']) if (typeof a[k] === 'number') a[k] = r2(a[k]); Reseau.aHote({ t: 'a', pr: M.prof, o: a });
  },
  envoyerMoi() { const p = this.moi; if (!p) return; Reseau.aHote({ t: 'm', pr: this.M.prof, x: r1(p.x), y: r1(p.y), a: r2(p.a), pv: p.pv, tb: p.tombe ? 1 : 0, tt: r1(p.tTombe), h: p.h.map(h => [r2(h.ch), h.g ? 1 : 0, h.s, h.t]), sg: p.sang, ar: p.armes, se: p.serie, dt: r2(Math.max(0, p.dashT)), da: r2(p.dashA), vx: Math.round(p.vx), vy: Math.round(p.vy), so: r1(p.soinT), tp: r1(Math.max(0, p.tp)), vu: this.vue ? [Math.round(this.vue.x), Math.round(this.vue.y)] : 0 }, true); },
  /* distribue les événements du monde : écran, joueurs, amis */
  vider() {
    const M = this.M, l = []; let g = 0; while (M.sortie.length && g++ < 4000) { const { to, e } = M.sortie.shift(); if (!to) { if (this.hote && Reseau.amis.length && !M.demo) l.push(e.t === 'etage' ? JSON.parse(JSON.stringify(e)) : e); this.appliquer(e); if (this.M !== M) return; continue; }
      const p = M.j.find(q => q.id === to); if (!p) continue; if (p === this.moi || this.robots[p.id]) { recevoirJoueur(M, p, e, a => M.action(p, a)); if (p === this.moi && !M.demo && M.mode === 'infini' && (e.t === 'prends' || e.t === 'brasse')) this.gain(e); } else { if (l.length) Reseau.aTous({ t: 'e', l: l.splice(0) }); Reseau.a(to, { t: 'p', e }); if (e.x !== undefined && e.t !== 'touche' && e.t !== 'choc') { p.x = e.x; p.y = e.y; } if (e.t === 'rendu') { rendreJoueur(p, e); p.relA = M.T; } if (e.t === 'place' || e.t === 'releve') { p.tombe = false; p.relA = M.T; } } }
    if (l.length) Reseau.aTous({ t: 'e', l });
  },
  /* messages d'un ami (chez l'hôte) */
  deAmi(a, d) {
    if (this.etat !== 'jeu') return; const M = this.M, p = M.j.find(q => q.id === a.id); if (!p) return; if (d.t === 'abandon') { if (!this.fini && M.mode === 'infini') { M.verser(); this.vider(); return; } if (!this.fini) { M.fin('abandon', p.id); this.vider(); } return; } if (d.t === 'pause') return this.pauser(d.v, p.nom);
    if (d.t === 'm') { if (d.pr !== M.prof) return; const lib = !(p.relA > M.T - .6); if (lib) { p.tombe = !!d.tb; p.x = d.x; p.y = d.y; } Object.assign(p, { a: d.a, pv: d.pv, tTombe: d.tt, sang: d.sg, armes: d.ar, serie: d.se, dashT: d.dt, dashA: d.da, vx: d.vx, vy: d.vy, soinT: d.so, tp: d.tp, vueL: d.vu }); d.h.forEach((h, i) => { [p.h[i].ch, p.h[i].g, p.h[i].s, p.h[i].t] = h; }); }
    else if (d.t === 'a' && d.pr === M.prof && !(M.entr > 0)) { if (d.o.t === 'tombe') { p.tombe = true; p.tTombe = 0; } M.action(p, d.o); }
  },
  arrivee(a) { if (this.etat === 'jeu') { const M = this.M, i = [0, 1, 2, 3, 4].find(k => !M.j.some(p => p.coul === COULEURS[k])) ?? 4, p = this.creerJoueur(a.id, a.nom, i); this.reconnu(p, a.fiche); this.classe(p, a); if (M.defi) classer(p, M.defi.cl, M.defi.so); this.equiper(p, M.nivA, M.defi ? M.defi.armes : undefined); if (M.mode === 'infini') { const I = this.persoDe(a) || this.neufDe(p); this.vuesR(p); p.s = statsInf(I); p.pvm = p.pv = p.s.pvm; p.nivI = I.niv; p.armes = I.main.map(k => armeInf(I, k, 1)); } if (M.partis && M.partis[p.ca]) { M.j.push(p); M.revenir(p); } else M.ajouter(p); Reseau.aTous(this.annonce()); Reseau.a(a.id, { t: 'e', l: [JSON.parse(JSON.stringify({ t: 'etage', ...M.photo() }))] }); this.vider(); if (this.pause) { const mq = this.mq = this.manque(); Reseau.aTous({ t: 'pause', v: 1, nom: this.pausePar, mq }); UI.notePause(); } UI.message(p.nom + ' arrive', COULEURS[i]); } else UI.salon(); },
  depart(a) { if (this.etat === 'jeu') { const q = this.M.mode === 'duel' && this.M.j.find(p => p.id === a.id); /* en affrontement, un bot prend la place de celui qui part */ if (q) { q.robot = 1; q.nom = EQUIPE[q.eq].n[Math.max(0, EQUIPE[q.eq].j.indexOf(q.coul))]; const k = q.pv / q.pvm; affaiblir(q, ...DUEL.bot); q.pv = q.pvm * k; /* au niveau des autres bots, s'il y en a */ q.nvB = Math.round((l => l.length ? l.reduce((s, b) => s + b.nvB, 0) / l.length : 1)(this.M.j.filter(b => b !== q && b.robot && b.nvB >= 0))); this.robots[q.id] = botDuel(q.nvB, this.M.duT); } else { if (!this.fini && this.M.partTra(a.id)) { this.M.fin('abandon', a.id); this.vider(); } { const p = this.M.j.find(q => q.id === a.id); if (p && p.ca && this.M.mode === 'infini') (this.M.partis = this.M.partis || {})[p.ca] = figerJ(p); } this.M.retirer(a.id); } Reseau.aTous(this.annonce()); UI.message((a.nom || 'Un joueur') + ' n’est plus là', '#bbb'); /* une aventure ne continue pas sans l'un des siens */ if (!this.fini && this.manque().length) this.pauser(1, a.nom || 'un joueur'); } else UI.salon(); },
  /* messages de l'hôte (chez un ami) */
  deHote(d) {
    if (d.t === 'plein') { Reseau.fermer(); UI.menu(); UI.erreur(d.m || 'Cette salle est déjà complète.'); }
    else if (d.t === 'salle') { this.salle = d; for (const f of d.fi || []) Amis.noter(f); if (this.etat !== 'jeu') { this.avRecue(d.av); UI.salon(); } }
    else if (d.t === 'salon') { if (this.pause) UI.pause(false); this.etat = 'menu'; this.demo(); UI.menu(); this.avDit = ''; }
    else if (d.t === 'lancer') {
      if (d.av) { this.avRecue(d.av); const a = Amis.avs()[d.av.id]; delete a.neuf; a.t = Date.now(); Save.ecrire(); } else { Save.d.av = ''; Amis.purger(); this.avDit = ''; }
      const deja = this.etat === 'jeu' && !this.hote && !this.fini && this.M.mode === d.mode; const anc = deja ? this.M.j : []; if (!deja) { this.hote = false; this.robots = {}; this.M = Object.create(Monde.prototype); Object.assign(this.M, { j: [], sortie: [], st: {}, prof: -1, T: 0, tEt: 0, secours: 0 }); this.M.vide(); this.M.muts = []; this.der = null; this.eq = null; this.mentor = d.mentor; this.gI = { x: 0, e: 0, n: 0, r: [], a: [] }; }
      const M = this.M; M.mode = d.mode; M.ess = d.ess || 0; M.dep1 = d.dep1; M.diff = d.diff; M.duT = d.duT; M.duN = d.duN; M.duP = d.duP; M.duV = d.duV; if (!deja) { M.traN = d.traN; M.nTra = d.nTra; M.roles = d.roles; M.monRole = 0; M.traMoi = false; } M.D = DIFFS[d.diff]; M.j = d.js.map(q => { const v = anc.find(p => p.id === q.id); if (v) { v.nom = q.nom; v.robot = q.robot; v.nvB = q.nvB; if (q.robot && q.pvm) v.pvm = q.pvm; return v; } const p = new Joueur(q.id, q.nom, q.coul); p.eq = q.eq; p.robot = q.robot; p.nvB = q.nvB; p.pe = q.pe; p.armes = q.armes; if (q.s) p.s = q.s; p.pvm = p.pv = q.pvm || PV_J; p.nivI = q.nivI; classer(p, q.cl, q.so); if (!q.robot) this.reconnu(p, q.fi); return p; }); this.moi = M.j.find(p => p.id === Reseau.monId); this.moi.ca = Amis.code(); this.equipe(); if (!deja) { this.commencer(); if (M.traN) setTimeout(() => { if (this.M === M && !M.traMoi && !M.monRole) UI.role(M); }, 900); }
    }
    else if (this.etat !== 'jeu' || this.hote) return;
    else if (d.t === 'role') { if (d.l) this.M.traMoi = true; else this.M.monRole = d.r; UI.role(this.M); }
    else if (d.t === 'pause') { if (d.cpt) this.reprise = 2; else this.pauseRecue(d.v, d.nom, d.mq); }
    else if (d.t === 'etat') { this.etatH = d.d; this.garderPartie(); }
    else if (d.t === 'e') { for (const e of d.l) { if ((e.t === 'coup' || e.t === 'fx' && e.k !== 'parfait') && e.de === this.moi.id) continue; this.appliquer(e); } }
    else if (d.t === 'p') recevoirJoueur(this.M, this.moi, d.e, a => this.agir(a));
    else if (d.t === 's' && this.M.L) Reseau.lire(this.M, d, this.moi);
  },
  hoteParti() { if (Reseau.role !== 'ami') return; Reseau.fermer(); if (this.sors) return this.sortir(); /* la partie est finie : on laisse lire le résultat */ if (this.etat === 'jeu' && this.fini) { const l = $('#fin .lab'); if (l) l.textContent = 'L’hôte est parti'; return; } if (this.pause) UI.pause(false); this.der0 = this.M && this.M.mode; if (this.der0 === 'infini') this.garderPartie(); this.etat = 'menu'; const inf = this.der0 === 'infini'; this.demo(); UI.menu(); if (inf) UI.fenetre('infini', '#ff9ae0', 'Partie arrêtée', '<p>L’hôte a quitté. Tout ce que tu as gagné est gardé, et vous reprendrez au même étage.</p>'); else UI.erreur('L’hôte a fermé la partie.'); },

  /* ───── événements du monde → écran, son, et copie chez l'ami ───── */
  appliquer(e) {
    const M = this.M, R = this.R, moi = this.moi, ami = !this.hote, muet = M.demo; /* partie reprise chez un ami : ce qui a déjà rapporté ne compte pas une deuxième fois */ if (ami && e.t === 'etage' && e.repr) M.T0 = e.T; const loin = (x, y) => muet ? 0 : borne(1.15 - dist(x, y, moi.x, moi.y) / 900, 0, 1), S = (k, x, y, h) => Son.jouer(k, x === undefined ? (muet ? 0 : 1) : loin(x, y), x === undefined ? 0 : (x - moi.x) / 620, h);
    switch (e.t) {
      case 'etage': if (!muet) this.finScene(); if (ami) { const L = new Laby(e.n, e.m, Uint8Array.from(e.tu, Number)); for (const i of e.eau) L.eau[i] = 1; L.salles = e.salles; if (e.mob) { L.mob = e.mob; L.bouger(e.T); } L.meubler(e.me); const g = []; for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) if (L.get(i, j) >= GRILLE) g.push([i, j]); if (g.length) L.gr = [g]; M.vide(); Object.assign(M, { L, prof: e.prof, lieu: e.lieu, muts: e.muts || [], objets: e.objets, dep: e.dep, sceaux: e.sceaux, pieges: e.pieges || [], ferme: e.ferme, tLim: e.tLim, evt: null, lant: e.lant, vu: Uint8Array.from(e.vu, Number), tEt: 0, nVu: 0, T: e.T, vl: e.vl, pings: [], fini: null, sc: e.sc, cp: e.cp, entr: 0, us: e.us }); M.conv = e.conv; M.cou = e.cou; if (e.cou) M.duN = 1; if (e.us) for (const p of M.j) useD(p, e.us); } if (!muet && this.hote && M.mode !== 'duel') this.bossVu(M.mo.filter(m => MONSTRES[m.k].boss).map(m => m.k)); R.etage(M); culsDeSac(M); R.cam.x = M.dep.x; R.cam.y = M.dep.y; if (!muet) { Son.lieu = M.lieu; S('etage'); UI.etage(M); if (M.mode === 'infini') this.gain(e); } break;
      case 'note': break;
      case 'gain': case 'relique': if (!muet && M.mode === 'infini') this.gain(e); break; case 'ben': if (!muet) UI.message(`Bénédiction : ${BENED[e.k].desc} jusqu’à la fin de la partie`, BENED[e.k].c); break;
      case 'fx': { R.effet(e, moi); if (e.k === 'pret' && e.de === moi.id && !muet) Son.jouer('balise', .5, 0, .9 + e.v * .15); if (!muet && (e.k === 'parfait' && e.de === moi.id || e.k === 'mort' && MONSTRES[e.m].boss)) this.lent = e.k === 'mort' ? .55 : e.v ? .5 : .16; if (e.k === 'mort' && e.m !== 'veilleur') { R.morceaux(e.x, e.y, e.m, e.r, MONSTRES[e.m].boss); if (MONSTRES[e.m].boss) R.finMaitre(e.x, e.y, e.r, MONSTRES[e.m].c); } const s = { ruee: 'ruee', dash: 'dash', parfait: e.v ? 'divin' : 'parfait', mal: 'mal', bloc: 'bloc', renvoi: 'bloc', attrape: 'pris', capte: 'capte', glace: 'glace', croque: 'croque', bulle: 'bulle', implose: 'implose', claque: 'claque', fil: 'a_fil', feinte: 'feinte', recharge: e.v ? 'recharge' : 'enraye', fantome: 'dash', riposte: 'parfait', mort: 'm_' + (FAMILLE[e.m] || 'poil'), sceau: 'sceau', balise: 'balise', tp: 'tp', mur: 'mur', choc: 'explo', depot: 'or', rage: 'cri', souffle: 'alerte', crache: 'crache', releve: 'releve', eveil: 'eveil', dispar: 'dispar', protege: 'protege', inv: 'inv', mord: 'mordL', brise: 'brise', tombe: 'tombe', toile: 'toile', tirmur: 'tirmur', rebond: 'rebond', tourelle: 'tourelle', tandem: 'tandem', repare: 'repare', secours: 'explo', lant: 'pris', compte: 'balise', fusee: 'feu', faille: 'faille', cloche: 'alerte', accroche: 'mal', arrache: 'crit', chaud: 'zone', fusion: 'sceau', assaut: 'alerte', terre: 'zone', esquiveM: 'dash', soin: 'soin9', note: 'note', cloche9: 'cloche', rembob: 'rembob', griffe: 'griffe' }[e.k]; if (s) S(s, e.x, e.y, e.k === 'mort' ? borne(1.5 - e.r / 50, .55, 1.3) : 1); if (e.k === 'mort' && MONSTRES[e.m].boss) { S('maitre', e.x, e.y); S('cri', e.x, e.y); } if (e.k === 'pris') { S(e.o === 'coffre' ? 'coffre' : e.o === 'or' ? 'or' : e.r >= 3 ? 'sceau' : e.r >= 1 ? 'balise' : 'pris', e.x, e.y); if (e.o === 'arme' && !muet && e.r >= 1 && e.p === moi.id) UI.butin(e.r); } if (e.k === 'zone') S(e.h === 'explo' || e.h === 'bombe' || e.h === 'choc' ? 'explo' : e.h === 'rayon' ? 'rayon' : 'zone', e.x, e.y); break; }
      case 'coup': { R.coup(e, M.L); const p = M.j.find(q => q.id === e.de); if (p && p.h[e.i || 0]) p.h[e.i || 0].att = 0; /* les armes des autres s'entendent moins que la tienne */ Son.autre = e.de === moi.id ? 1 : .6; S(VOIX['a_' + e.k] ? 'a_' + e.k : { arc: 'arc', ricochet: 'arc', flammes: 'feu', foudre: 'foudre', chaine: 'chaine', lentille: 'lentille' }[e.k], e.x, e.y); Son.autre = 1; break; }
      case 'piegeP': if (ami) M.pieges.push(...e.l); break;
      case 'pouv': R.effetPouvoir(e, moi, M); S(VOIX['pou_' + e.k + e.n] ? 'pou_' + e.k + e.n : 'pou_' + e.k, e.x, e.y); break;
      case 'forme': R.forme(e, M); break;
      case 'eclair': R.eclair(e.l); break; case 'deg': if (!muet) R.chiffre(e.x, e.y, e.v, e.c); R.eclats(e.x, e.y + 14, 3, '#ffd9a0', 150, .25); { let m = null, b = 70; for (const q of M.mo) { const d = dist(q.x, q.y, e.x, e.y) - q.r; if (d < b) { b = d; m = q; } } if (m) R.entaille(m.x, m.y, m.r, e.c, (e.x * 7 + e.y * 3 + M.T * 9) % TAU); S(e.c ? 'crit' : 't_' + (m && FAMILLE[m.k] || 'poil'), e.x, e.y, m ? borne(1.4 - m.r / 60, .6, 1.25) : 1); } break;
      case 'vu': if (ami) for (const i of e.l) M.vu[i] = 1; culsDeSac(M); break; case 'casse': if (ami) M.L.set(e.i, e.j, SOL); R.repeindre(M, e.i, e.j); culsDeSac(M); break;
      case 'grilles': R.grT = R.t; if (ami) { M.L.t = Uint8Array.from(e.tu, Number); M.L.v++; } S('chaine', moi.x, moi.y); break; case 'ote': if (ami) M.objets = M.objets.filter(o => o.id !== e.id); culsDeSac(M); break; case 'maj': if (ami) { const o = M.objets.find(q => q.id === e.o.id); if (o) Object.assign(o, e.o); } culsDeSac(M); break; case 'plus': if (ami) M.objets.push(e.o); break;
      case 'depot': if (e.p === moi.id) R.txt.push({ x: moi.x, y: moi.y - 34, dx: 0, v: '+' + e.v, c: '#ffd84f', s: 26, t: 0, d: 1.1 }); break;
      case 'msg': if (e.q === 'lieu' && !muet) { M.lieu = e.l; R.climat(M); UI.lieuC(M); break; } if (e.k === 'scene') { if (!muet) this.sceneD(e); break; } if (e.k === 'use' && !this.hote) { M.us = e.u; for (const p of M.j) useD(p, e.u); } if (e.k === 'manche') { M.sc = e.sc; M.entr = M.entr || 1; } if (!muet) UI.evenement(e, M); break; case 'fin': if (!muet) { this.fini = true; UI.fin(e, M); if (this.sors) this.sortir(); } break;
    }
  },
};
/* ───── tutoriel ───── une consigne à la fois. Une consigne sans action reste le temps d'être lue ; près d'un sceau, c'est sa règle qui s'affiche */
const Tuto = {
  lancer() {
    this.i = this.d = this.pl = 0; this.x = Jeu.moi.x; this.y = Jeu.moi.y; this.cle = ''; const T = nomT, tac = document.body.classList.contains('tactile'), O = (k, f) => Jeu.M.objets.every(o => o.k !== k || f(o));
    this.l = [
      [tac ? 'Glisse ton pouce gauche pour bouger.' : `Bouge avec ${T('haut')} ${T('gauche')} ${T('bas')} ${T('droite')}. ${clavOn() ? `Tire avec ${T('tirC')} et ${T('tirC2')} : le jeu vise tout seul.` : 'Vise avec la souris.'}`, () => { this.d += dist(Jeu.moi.x, Jeu.moi.y, this.x, this.y); this.x = Jeu.moi.x; this.y = Jeu.moi.y; return this.d > 420; }],
      [tac ? 'Touche « Esquive ». Tu traverses alors les attaques sans mal.' : `Esquive avec ${T('dash')}. Tu traverses alors les attaques sans mal.`, () => Jeu.moi.dashD > 0],
      ['Esquive au tout dernier instant : elle est parfaite. Tu peux en refaire une aussitôt, et ton prochain coup fait plus du double.'],
      ['Une arme est cachée ici. Trouve-la et reste à côté : elle vient toute seule dans ta main.', () => !!Jeu.moi.armes[1]],
      [tac ? 'Tue un monstre : pouce droit pour l’arme 1, bouton « Arme 2 » pour l’autre. Alterner : +25 % de dégâts.' : `Tue un monstre : ${T('tir')} pour l’arme 1, ${T('tir2')} pour l’arme 2. Une seule frappe à la fois ; alterner les deux fait +25 % de dégâts.`, () => Jeu.M.st.tues > 0],
      ['Chaque arme se manie à sa façon. Pour lire la tienne, mets le jeu en pause et clique dessus en bas de l’écran.'],
      [tac ? 'Faire des dégâts remplit ta jauge. Elle est pleine : touche « Sort ».' : `Faire des dégâts remplit ta jauge. Elle est pleine : appuie sur ${T('pouvoir')} pour lancer ton sort.`, () => { if (!this.pl) { this.pl = 1; Jeu.moi.chg = 1; } return Jeu.moi.nPou > 0; }],
      ['Ta lanterne affaiblit les monstres : attire-les dans ta lumière.'],
      ['Les pièges bougent toujours au même rythme : attends, puis passe. Ils blessent aussi les monstres.'],
      ['La carte est en haut à droite. Triangle : un sceau. Losange : un téléporteur. Croix rouge : un cul-de-sac.'],
      ['Un losange gris est un téléporteur éteint. Reste à côté pour l’allumer. Trouve les deux.', () => O('balise', o => o.on)],
      ['Descends du losange, puis remonte dessus : il te mène à l’autre.', () => Jeu.moi.tpCd > 0],
      ['En partie, ne traîne pas : des vagues arrivent. À la cinquième, le Veilleur entre.'],
      ['Si tu tombes, un ami reste dans ton cercle vert. Après 15 secondes, c’est perdu pour tous. Seul, une vie en réserve te relève.'],
      ['Des sceaux ferment l’escalier. Il y en a trois sortes. Voici un <em style="color:#ffe08a">sceau jaune</em> : la carte le montre, va le trouver.', () => O('sceau', o => o.on), 0],
      ['Maintenant, un <em style="color:#7fc0ff">sceau bleu</em>. La carte le montre, va le trouver.', () => O('sceau', o => o.on), 1],
      ['Le dernier : un <em style="color:#ff8a96">sceau rouge</em>. La carte le montre, va le trouver.', () => O('sceau', o => o.on), 2],
      ['Les trois sceaux sont allumés : l’escalier est ouvert. Va dessus pour finir.', () => false, 3]];
    /* les sceaux puis la porte n'apparaissent qu'à leur tour */ { const M = Jeu.M, S = M.objets.filter(o => o.k === 'sceau').sort((a, b) => a.ty - b.ty); this.att = [...S.map(o => [o]), M.objets.filter(o => o.k === 'porte')]; M.objets = M.objets.filter(o => o.k !== 'sceau' && o.k !== 'porte'); }
    this.debut();
  },
  debut() { const q = this.l[this.i], M = Jeu.M; if (q[2] !== undefined) for (const o of this.att[q[2]]) { M.objets.push(o); M.vu[M.L.id(caseDe(o.x), caseDe(o.y))] = 1; culsDeSac(M); M.fx('balise', o.x, o.y); } this.t0 = Jeu.M.T; this.deja = !q[1] || q[1](); this.fait = 0; },
  /* la règle du sceau qu'on a devant soi */
  sceau() {
    const M = Jeu.M, p = Jeu.moi, o = M.objets.filter(o => o.k === 'sceau' && !o.on && (o.act ? dist(o.x, o.y, p.x, p.y) < 700 : dist(o.x, o.y, p.x, p.y) < 330 && M.L.vue(p.x, p.y, o.x, o.y))).sort((a, b) => (b.act ? 1 : 0) - (a.act ? 1 : 0))[0]; if (!o) return ''; const n = Math.max(1, Math.round((1 - (o.av || 0)) * o.nd));
    return o.ty === 1 ? o.act ? '<em style="color:#7fc0ff">Sceau bleu.</em> Reste dans son cercle jusqu’à ce qu’il soit plein. Des monstres viennent : esquive sans en sortir.' : '<em style="color:#7fc0ff">Sceau bleu.</em> Reste à côté pour le réveiller. Il faudra ensuite rester dans son cercle.'
      : o.ty === 2 ? o.act ? `<em style="color:#ff8a96">Sceau rouge.</em> Tue des monstres près de lui : encore ${n}.` : '<em style="color:#ff8a96">Sceau rouge.</em> Reste à côté pour le réveiller. Il faudra ensuite tuer des monstres autour.'
        : '<em style="color:#ffe08a">Sceau jaune.</em> Le plus simple : reste à côté jusqu’à ce qu’il s’allume.';
  },
  maj() {
    if (!this.l || Jeu.fini) return; const q = this.l[this.i], s = this.sceau(), M = Jeu.M;
    if (s) this.t0 = Math.max(this.t0, M.T - 1.5); else { if (!this.fait && (!q[1] || q[1]())) this.fait = M.T || .1; if (this.fait && M.T - this.t0 > (this.deja ? 1.5 + q[0].length / 16 : 1.2) * VIT && this.i < this.l.length - 1) { this.i++; Son.jouer('pris'); this.debut(); } }
    const t = s || this.l[this.i][0], c = t + this.i; if (c !== this.cle) { this.cle = c; UI.consigne(t, this.i + 1, this.l.length); }
  },
};
