'use strict';
/* Colosses — jouer en ligne sans rien installer. L'hôte crée une salle et partage un lien (ou un code de 4 lettres).
   Son appareil fait tourner toute la partie et envoie l'image et le son en direct aux amis (WebRTC, de pair à pair,
   avec PeerJS pour se trouver) ; les amis n'envoient que leurs commandes. Le jeu étant sur un seul écran fixe, tout
   le monde voit la même chose, et n'importe quel appareil peut rejoindre : téléphone, tablette, PC. */

const URL_PEERJS = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
const PREFIXE_SALLE = 'colosses-julgame-';
const LIEN_JEU = 'https://juldorange1.github.io/JulGames/colosses/';
const SANS_SON = /[?&]muet\b/.test(location.search); // tests automatiques
const Reseau = {
  role: null, peer: null, code: null, msg: '', flux: null, infoT: null, conn: null, info: null, video: null, ang: null,
  charger() {
    return new Promise((ok, non) => {
      if (window.Peer) return ok();
      const s = document.createElement('script'); s.src = URL_PEERJS; s.onload = () => ok(); s.onerror = () => non(new Error('peerjs'));
      document.head.appendChild(s);
    });
  },
  lien() { return LIEN_JEU + '?salle=' + this.code; },
  // ---------- hôte ----------
  async heberger(essai) {
    essai = essai || 0;
    this.msg = 'Création de la salle…'; if (UI.multiOuvert) UI.multi();
    try { await this.charger(); } catch (e) { this.msg = 'Connexion impossible : vérifie Internet.'; if (UI.multiOuvert) UI.multi(); return; }
    let code = ''; for (let i = 0; i < 4; i++) code += 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)];
    const peer = new Peer(PREFIXE_SALLE + code.toLowerCase());
    peer.on('open', () => { this.peer = peer; this.code = code; this.role = 'hote'; this.msg = ''; if (UI.multiOuvert) UI.multi(); this.infoT = setInterval(() => this.annoncer(), 400); });
    peer.on('connection', conn => this.arrivee(conn));
    peer.on('error', e => {
      if (e.type === 'unavailable-id' && essai < 5) { peer.destroy(); return this.heberger(essai + 1); }
      if (this.role !== 'hote') { this.msg = 'Impossible de créer la salle pour le moment.'; if (UI.multiOuvert) UI.multi(); }
    });
  },
  fermer() {
    for (const j of Coop.inscrits.filter(x => x.type === 'reseau')) { try { j.conn.close(); } catch (e) { } Coop.retirer(j); }
    clearInterval(this.infoT); try { if (this.peer) this.peer.destroy(); } catch (e) { }
    this.peer = null; this.code = null; this.role = null;
  },
  // l'image du jeu (et son son) à envoyer
  fluxJeu() {
    if (this.flux) { this.ajouterSon(this.flux); return this.flux; }
    const st = (typeof PostFX !== 'undefined' && PostFX.ok && PostFX.cv && G.opts.postfx !== false ? PostFX.cv : cv).captureStream(30); // l'image finale (monde éclairé + interface)
    try { const v = st.getVideoTracks()[0]; if (v && 'contentHint' in v) v.contentHint = 'motion'; } catch (e) { }
    this.ajouterSon(st);
    return (this.flux = st);
  },
  // le son envoyé aux amis : bruitages et musique, à un volume normal même si l'hôte a baissé ou coupé le sien
  ajouterSon(st) {
    if (st.getAudioTracks().some(t => t.readyState === 'live')) return;
    try {
      Son.init(); const C = Son.c; if (!C || !Son.master || !C.createMediaStreamDestination) return;
      const d = Son.fluxSortie = C.createMediaStreamDestination(), g = C.createGain(), lim = C.createDynamicsCompressor();
      g.gain.value = .6; lim.threshold.value = -6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .15;
      Son.master.connect(g); g.connect(lim); lim.connect(d);
      for (const p of Musique.pistes) if (p.chaine && p.chaine.gs) p.chaine.gs.connect(d);
      const a = d.stream.getAudioTracks()[0]; if (a) st.addTrack(a);
    } catch (e) { }
  },
  arrivee(conn) {
    let j = null;
    conn.on('open', () => {
      if (Coop.N() >= MAX_JOUEURS) { conn.send({ t: 'plein' }); setTimeout(() => conn.close(), 400); return; }
      j = Coop.ajouter({ type: 'reseau', nom: propre((conn.metadata || {}).nom), idJ: String((conn.metadata || {}).idJ || '').replace(/[^a-z0-9]/g, '').slice(0, 12), voulu: (conn.metadata || {}).coul, conn });
      if (!j) return;
      // image nette dès le départ : débit de départ élevé (sinon le navigateur commence en toute petite image)
      const debit = sdp => { const m = /a=rtpmap:(\d+) VP8\/90000/.exec(sdp); return m ? sdp.replace(m[0], m[0] + '\r\na=fmtp:' + m[1] + ' x-google-start-bitrate=1500;x-google-max-bitrate=4000') : sdp; };
      j.appel = this.peer.call(conn.peer, this.fluxJeu(), { sdpTransform: debit });
      setTimeout(() => this.reglerDebits(), 1200);
      this.annoncer();
    });
    conn.on('data', d => { if (!j || !d) return; if (d.cmd) j.entree = d; else Groupe.message(j, d); });
    const fin = () => { if (j) { try { j.appel.close(); } catch (e) { } Coop.retirer(j); j = null; } };
    conn.on('close', fin); conn.on('error', fin);
  },
  // plus il y a d'amis, plus l'image envoyée à chacun est légère ; si la connexion ne suit pas, on garde la fluidité
  reglerDebits() {
    const l = Coop.inscrits.filter(x => x.type === 'reseau' && x.appel), n = Math.min(3, l.length);
    for (const j of l) try {
      for (const s of j.appel.peerConnection.getSenders()) {
        if (!s.track || s.track.kind !== 'video') continue;
        const pr = s.getParameters(); pr.degradationPreference = 'maintain-framerate';
        if (!pr.encodings || !pr.encodings.length) pr.encodings = [{}];
        const e = pr.encodings[0]; e.maxBitrate = [0, 3500000, 2400000, 1700000][n]; e.maxFramerate = 30; e.scaleResolutionDownBy = [1, 1, 1.15, 1.25][n];
        const r = s.setParameters(pr); if (r && r.catch) r.catch(() => { });
      }
    } catch (e) { }
  },
  // invité : afficher l'image dès qu'elle arrive, sans réserve d'avance
  sansAttente(call) { try { for (const r of call.peerConnection.getReceivers()) { if (!r.track || r.track.kind !== 'video') continue; if ('jitterBufferTarget' in r) r.jitterBufferTarget = 0; if ('playoutDelayHint' in r) r.playoutDelayHint = 0; } } catch (e) { } },
  // les commandes partent dès qu'une touche change ; la visée seule 30 fois par seconde ; sinon un simple rappel
  envoyerCommandes(conn) {
    if (!conn.open) return;
    if (Attente.actif) return Attente.envoyer(conn);
    const dc = conn.dataChannel; if (dc && dc.bufferedAmount > 4000) return; // la ligne est bouchée : inutile d'empiler
    try {
      const e = this.entreeInvite(), t = performance.now(); for (const k of ['mx', 'my']) if (typeof e[k] === 'number') e[k] = Math.round(e[k]); if (typeof e.a === 'number') e.a = Math.round(e.a * 1000) / 1000;
      const tc = [e.h, e.b, e.g, e.d, e.f, e.s, e.t].map(x => x ? 1 : 0).join(''), v = e.mx + '|' + e.my + '|' + e.a, d = t - (this.envT || 0);
      if (tc === this.envC && (v === this.envV ? d < 250 : d < 30)) return;
      this.envC = tc; this.envV = v; this.envT = t; conn.send(e);
    } catch (e) { }
  },
  // ce que les invités ont besoin de savoir (position de l'image, leur vie, l'état de la partie)
  annoncer() {
    if (this.role !== 'hote') return;
    if (Son.c && Son.c.state !== 'running' && Coop.inscrits.length) { try { const r = Son.c.resume(); if (r && r.catch) r.catch(() => { }); } catch (e) { } } // le son de l'hôte s'était mis en veille : ses amis n'entendaient plus rien
    const prim = G.ars ? trouveArme('p', G.ars.p) : null;
    for (const j of Coop.inscrits) {
      if (j.type !== 'reseau' || !j.conn || !j.conn.open) continue;
      const pj = j.ars ? trouveArme('p', j.ars.p) : prim;
      try { j.conn.send(Object.assign(Groupe.info(), { t: 'info', aff: typeof Salon !== 'undefined' && (Salon.etat === 'hote' || G.mode === 'affront') ? Salon.pourInvite() : null, n: j.n, col: j.col, N: Coop.N(), etat: G.etat, cw: cv.width, ch: cv.height, sc: scale * dpr, ox: offX * dpr, oy: offY * dpr, pv: j.p ? Math.ceil(j.p.hp) : 0, pvMax: j.p ? j.p.hpMax : 0, ko: !!(j.p && (j.p.ko || j.p.hp <= 0)), manuel: !!(pj && pj.manuel), armes: j.ars ? [pj && pj.nom, (trouveArme('s', j.ars.s) || {}).nom, (trouveArme('t', j.ars.t) || {}).nom] : null })); } catch (e) { }
    }
  },
  // ---------- invité ----------
  async rejoindre(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (code.length !== 4) { this.msg = 'Le code fait 4 lettres.'; if (UI.multiOuvert) UI.multi(); return; }
    this.ecranInvite('Connexion à la salle ' + code + '…');
    try { await this.charger(); } catch (e) { return this.echec('Connexion impossible : vérifie Internet.'); }
    this.role = 'invite'; this.code = code;
    const peer = this.peer = new Peer();
    const delai = setTimeout(() => { if (!this.info) this.echec('Salle introuvable : vérifie le code, et que ton ami a bien sa salle ouverte.'); }, 15000);
    peer.on('open', () => {
      const conn = this.conn = peer.connect(PREFIXE_SALLE + code.toLowerCase(), { metadata: { nom: Groupe.moi(), idJ: profilAff() && Save.d.idJ, coul: Save.d.couleur } });
      conn.on('data', d => {
        if (d.t === 'plein') return this.echec('La salle est pleine (4 joueurs).');
        if (d.t === 'pos') return Attente.recevoir(d);
        if (d.t === 'info') { if (!this.info) clearTimeout(delai); this.info = d; this.majInvite(); }
      });
      conn.on('close', () => this.echec('La partie est terminée : ton ami a fermé la salle.'));
      setInterval(() => this.envoyerCommandes(conn), 16);
    });
    peer.on('call', call => { call.answer(); call.on('stream', st => { this.sansAttente(call); this.recevoir(st); }); });
    peer.on('error', e => { if (e.type === 'peer-unavailable') this.echec('Salle introuvable : vérifie le code, et que ton ami a bien sa salle ouverte.'); });
  },
  // l'image et le son arrivent l'un après l'autre : on lance la lecture sans jamais couper le son pour un simple contretemps
  sonBloque: false, essaisSon: 0,
  recevoir(st) { const v = this.video; if (!v) return; if (v.srcObject !== st) v.srcObject = st; this.lire(); },
  lire() {
    const v = this.video; if (!v || !v.srcObject) return;
    v.volume = clamp(Number.isFinite(Save.d.opts.master) ? Save.d.opts.master : 1, 0, 1);
    v.muted = SANS_SON;
    const p = v.play();
    if (p && p.then) p.then(() => this.bloquer(false), e => {
      if (e && e.name === 'NotAllowedError') { this.bloquer(true); v.muted = true; const q = v.play(); if (q && q.catch) q.catch(() => { }); } // le navigateur exige un geste : image tout de suite, son au premier appui
      else { clearTimeout(this.relire); this.relire = setTimeout(() => this.lire(), 250); }
    });
  },
  bloquer(oui) { this.sonBloque = oui; const b = document.querySelector('#invite .inv-son'); if (b) b.style.display = oui ? 'block' : 'none'; },
  // le moindre appui rend le son ; et si la lecture s'est arrêtée (téléphone verrouillé, autre onglet), elle repart
  surveillerSon() {
    if (this.veilleSon) return;
    const geste = () => { const v = this.video; if (v && v.srcObject && (this.sonBloque || v.paused)) this.lire(); };
    for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, geste, true);
    this.veilleSon = setInterval(() => {
      const v = this.video; if (!v || !v.srcObject || document.hidden) return;
      const permis = navigator.userActivation && navigator.userActivation.hasBeenActive;
      if (v.paused || (this.sonBloque && permis && this.essaisSon++ < 5)) this.lire();
    }, 1000);
  },
  ecranInvite(txt) {
    G.etat = 'invite'; UI.cacher(); Musique.stop();
    let d = document.getElementById('invite');
    if (!d) {
      d = document.createElement('div'); d.id = 'invite';
      d.innerHTML = '<video playsinline autoplay></video><div class="inv-msg"></div><div class="inv-pv"></div><button class="inv-son">🔊 Active le son</button><button class="inv-quit">✕</button>';
      document.body.appendChild(d);
      this.video = d.querySelector('video'); this.surveillerSon();
      d.querySelector('.inv-quit').addEventListener('click', () => { location.href = location.pathname; });
    }
    d.querySelector('.inv-msg').textContent = txt; if (typeof Langue !== 'undefined' && Langue.en) Langue.dom(d);
    d.querySelector('.inv-msg').style.display = 'block';
  },
  echec(txt) {
    const d = document.getElementById('invite'); if (!d) return;
    const m = d.querySelector('.inv-msg'); m.style.display = 'block'; m.textContent = txt; if (typeof Langue !== 'undefined' && Langue.en) Langue.dom(d);
    try { if (this.peer) this.peer.destroy(); } catch (e) { }
  },
  majInvite() {
    const d = document.getElementById('invite'), i = this.info; if (!d || !i) return;
    const tr = t => (typeof Langue !== 'undefined' && Langue.en ? Langue.t(t) : t);
    const m = d.querySelector('.inv-msg');
    if (i.etat === 'menu') { m.style.display = 'block'; m.textContent = tr('Tu es le joueur ') + i.n + tr(' : ton ami va lancer la partie…'); } else if (i.etat === 'pause') { m.style.display = 'block'; m.textContent = tr('Pause'); } else m.style.display = 'none';
    const pv = d.querySelector('.inv-pv'); if (/^#[0-9a-f]{6}$/i.test(i.col || '')) { pv.style.color = i.col; if (i.etat === 'menu') m.style.color = i.col; else m.style.color = ''; } // ta couleur = celle de ton personnage
    pv.textContent = '● ' + (i.pvMax ? (Groupe.moi() || 'J' + i.n) + ' · ' + (i.ko ? tr('à terre') : i.pv + ' / ' + i.pvMax) : (Groupe.moi() || 'J' + i.n)) + (i.armes ? ' · ' + i.armes.join(' · ') : '');
  },
  // les commandes de l'invité : clavier et souris, manette, ou écran tactile
  entreeInvite() {
    const K = TOUCHES(), e = { cmd: 1 }, I = c => Input.down(c);
    e.h = I(K.haut); e.b = I(K.bas); e.g = I(K.gauche); e.d = I(K.droite);
    e.f = I(K.tir); e.s = I(K.spec) || I(K.spec2); e.t = I(K.tal) || I(K.tal2);
    const g = Manette.liste()[0], info = this.info;
    if (g) {
      const ax = g.axes, B = i => Manette.bouton(g, i), C = MANETTE_CFG(), A = act => (C[act] || []).some(i => B(i));
      e.g = e.g || ax[0] < -.3 || B(14); e.d = e.d || ax[0] > .3 || B(15); e.h = e.h || ax[1] < -.3 || B(12); e.b = e.b || ax[1] > .3 || B(13);
      e.f = e.f || A('tir'); e.s = e.s || A('spec'); e.t = e.t || A('tal');
      if (Math.hypot(ax[2] || 0, ax[3] || 0) > .35) e.a = Math.atan2(ax[3], ax[2]);
    }
    if (typeof Tactile !== 'undefined' && Tactile.actif) {
      if (Tactile.droite) { e.f = true; if (typeof this.ang === 'number') e.a = this.ang; }
      else if (info && !info.manuel) e.f = true; // tir automatique sur le boss
    } else if (e.a === undefined && info && this.video && !g) {
      // la souris, convertie dans les coordonnées du jeu
      const r = this.video.getBoundingClientRect(), s = Math.min(r.width / info.cw, r.height / info.ch), dx = (r.width - info.cw * s) / 2, dy = (r.height - info.ch * s) / 2;
      e.mx = ((Input.sx - r.left - dx) / s - info.ox) / info.sc; e.my = ((Input.sy - r.top - dy) / s - info.oy) / info.sc;
    }
    return e;
  }
};
// l'invité ne dessine rien : il regarde la vidéo
const _renduInvite = rendu;
rendu = function () { if ((Reseau.role === 'invite' && !Attente.actif) || G.etat === 'invite') return; return _renduInvite.apply(this, arguments); };

// ---------- écran Multijoueur ----------
UI.multi = function () {
  const J = [`<li><b style="color:${COUL_J1}">J1</b> <span>${Groupe.moi() || 'Toi'}</span></li>`].concat(Coop.inscrits.map((j, i) => [j, i]).sort((a, b) => a[0].n - b[0].n).map(([j, i]) => `<li><b style="color:${j.col}">J${j.n}</b> <span>${j.type === 'manette' ? `🎮 <input class="nom-man" data-n="${j.n}" maxlength="16" autocomplete="off" value="${propre((Save.d.nomsManette || {})[j.n])}" placeholder="Son pseudo">` : '🌐 ' + Coop.nomJ(j)}</span> <button class="petit" data-a="multiRetirer" data-i="${i}">✕</button></li>`));
  while (J.length < MAX_JOUEURS) J.push(`<li class="vide"><b>J${J.length + 1}</b> <span>Place libre</span></li>`);
  const salle = Reseau.role === 'hote' && Reseau.code
    ? `<p class="mini">Envoie ce lien à tes amis : ils l'ouvrent et ils sont dans la partie, sur n'importe quel appareil, sans rien installer.</p>
       <div class="salle-code">${Reseau.code}</div>
       <div class="rang"><button data-a="multiCopier">🔗 Copier le lien</button><button data-a="multiFermer">Fermer la salle</button></div>`
    : `<p class="mini">Tes amis jouent depuis chez eux. Ton appareil fait tourner la partie et leur envoie l'image en direct.</p><div class="rang"><button data-a="multiCreer">🌐 Créer une salle</button></div>`;
  const foc = document.activeElement && this.multiOuvert && document.activeElement.classList.contains('moi-nom') ? document.activeElement.selectionStart : -1;
  this.ecran('👥 Multijoueur', `
    ${Groupe.htmlMoi()}
    <ul class="joueurs j-multi">${J.join('')}</ul>
    ${Reseau.msg ? `<p class="mini amis-msg">${Reseau.msg}</p>` : ''}
    <div class="bloc"><h3>Jouer en ligne</h3>${salle}</div>
    <div class="multi-2"><div class="bloc"><h3>Rejoindre un ami</h3><div class="rang"><input id="salle-code" maxlength="4" autocomplete="off" placeholder="CODE"><button data-a="multiRejoindre">▶ Rejoindre</button></div></div>
    <div class="bloc"><h3>Sur cet appareil</h3><p class="mini">Branche une manette et appuie sur Start : le joueur rejoint la partie. Appuie encore pour quitter.</p></div></div>
    <p class="mini"><b>Tous les modes sont ouverts à plusieurs, même ceux que tu n'as pas débloqués</b> : reviens au menu et choisis-en un. Le boss s'adapte au nombre de joueurs : plus de vie, plus d'attaques, et il frappe aussi ceux qu'il ne vise pas. Un joueur à terre se relève si un coéquipier reste à côté de lui.</p>`);
  this.multiOuvert = true; Groupe.brancherMoi(this.el);
  if (foc >= 0) { const n = this.el.querySelector('.moi-nom'); n.focus(); n.setSelectionRange(foc, foc); }
  this.el.querySelectorAll('.nom-man').forEach(n => { n.addEventListener('input', () => { (Save.d.nomsManette = Save.d.nomsManette || {})[n.dataset.n] = propre(n.value); Save.write(); }); n.addEventListener('keydown', e => e.stopPropagation()); });
  const i = this.el.querySelector('#salle-code');
  if (i) { i.addEventListener('input', () => { i.value = i.value.toUpperCase(); }); i.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); this.action('multiRejoindre'); } }); }
};
const _menuMulti = UI.menu;
UI.menu = function () { this.multiOuvert = false; return _menuMulti.apply(this, arguments); };
const _actMulti = UI.action;
UI.action = function (a, btn) {
  switch (a) {
    case 'multi': Reseau.msg = ''; return this.multi();
    case 'multiCreer': return Reseau.heberger();
    case 'multiFermer': Reseau.fermer(); return this.multi();
    case 'multiRetirer': { const j = Coop.inscrits[+btn.dataset.i]; if (j) { if (j.conn) { try { j.conn.close(); } catch (e) { } } Coop.retirer(j); } return this.multi(); }
    case 'multiCopier': { try { navigator.clipboard.writeText(Reseau.lien()); } catch (e) { } btn.textContent = '✔ Lien copié'; return; }
    case 'multiRejoindre': { const i = this.el.querySelector('#salle-code'); return Reseau.rejoindre(i && i.value); }
  }
  return _actMulti.call(this, a, btn);
};
// un lien d'invitation : un seul bouton à toucher (il faut un geste pour avoir le son et le plein écran)
addEventListener('load', () => {
  const m = /[?&]salle=([A-Za-z]{4})/.exec(location.search); if (!m) return;
  setTimeout(() => {
    const code = m[1].toUpperCase();
    UI.montrer(`<div class="panneau court"><h2>👥 Multijoueur</h2><p class="mini centre">Un ami t'invite dans sa partie.</p><div class="salle-code">${code}</div>${Groupe.htmlMoi()}<div class="rang col"><button class="gros" id="go-salle">▶ Rejoindre la partie</button></div></div>`);
    Groupe.brancherMoi(UI.el);
    UI.el.querySelector('#go-salle').addEventListener('click', () => { Son.init(); try { if (typeof pleinEcran === 'function') pleinEcran(); } catch (e) { } Reseau.rejoindre(code); });
  }, 300);
});

// chaque tir et chaque effet est traité avec les armes, la précision et la position de son propriétaire
function parJoueur(nom, f) {
  const eq = Coop.actif() ? Coop.equipiers() : []; if (!eq.length) return f();
  const tout = G[nom];
  G[nom] = tout.filter(b => !b.own || !eq.includes(b.own)); f(); let res = G[nom];
  for (const j of eq) {
    const l = tout.filter(b => b.own === j); if (!l.length) continue;
    Coop.enJoueur(j, () => { G[nom] = l; f(); for (const b of G[nom]) b.own = j; res = res.concat(G[nom]); });
  }
  G[nom] = res;
}
const _tirsCoop = majTirsJoueur;
majTirsJoueur = function (dt) { parJoueur('pb', () => _tirsCoop(dt)); };
const _alliesCoop = majAllies;
majAllies = function (dt) { parJoueur('allies', () => _alliesCoop(dt)); };
