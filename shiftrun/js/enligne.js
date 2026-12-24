/* Shiftrun — jouer en ligne de 2 à 4, sans serveur à nous : PeerJS sert juste à se trouver, puis les navigateurs se
   parlent directement (WebRTC).
   - Une salle a un code de 4 lettres. Celui qui la crée est l'hôte (numéro 0) ; les autres (1 à 3) sont reliés à lui et il
     fait suivre les messages entre eux.
   - Chaque joueur a deux canaux vers l'hôte : un sûr (propositions, morts, arrivées…) et un rapide (positions, ennemis),
     où un message en retard ne bloque pas les suivants.
   - Un ami peut être invité directement : on lui envoie le code de la salle sur son identifiant à lui (jeu ouvert).
   Voir jeu.js (« Jeu en ligne ») pour ce qui est échangé pendant les parties. */
(function (racine) {
'use strict';
const URL_PEERJS = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
const PREFIXE = 'shiftrun4-julgame-';
const MAX = 4;
const EnLigne = {
  MAX, role: null, peer: null, perso: null, code: null, etat: '', num: 0,
  gens: new Map(),                  // les autres joueurs de la salle : numéro -> { id, nom }
  liens: new Map(),                 // nos connexions : numéro -> { conn, vite, vu } (l'invité n'en a qu'une : l'hôte, 0)
  surMessage: null, surChange: null, surArrivee: null, surDepart: null, surInvite: null, surInvitation: null, identite: null,
  charger() {
    if (racine.Peer) return Promise.resolve();
    if (this.chargement) return this.chargement;
    this.chargement = new Promise((ok, non) => {
      const s = document.createElement('script'); s.src = URL_PEERJS; s.onload = () => ok(); s.onerror = () => { this.chargement = null; non(new Error('peerjs')); };
      document.head.appendChild(s);
    });
    return this.chargement;
  },
  changer(etat) { this.etat = etat; if (this.surChange) this.surChange(); },
  actif() { return this.gens.size > 0; },
  ensemble() { return this.actif(); },
  nombre() { return this.gens.size + 1; },
  // message sûr, à tout le monde ou à un seul joueur (a = son numéro)
  envoyer(o, a) {
    if (a != null) o = Object.assign({ a }, o);
    if (this.role === 'hote') { for (const [n, l] of this.liens) if (a == null || a === n) this.poster(l, Object.assign({ de: 0 }, o)); }
    else { const l = this.liens.get(0); if (l) this.poster(l, o); }
  },
  poster(l, o) { try { if (l.conn && l.conn.open) l.conn.send(o); } catch (e) { /* connexion coupée */ } },
  // message rapide : s'il y a un embouteillage, on le jette (le suivant sera plus frais)
  envoyerVite(o) {
    if (this.role === 'hote') { o.de = 0; const s = JSON.stringify(o); for (const l of this.liens.values()) this.posterVite(l, s); }
    else { const l = this.liens.get(0); if (l) this.posterVite(l, JSON.stringify(o)); }
  },
  posterVite(l, s) {
    try {
      const c = l.vite;
      if (c && c.open) { const dc = c.dataChannel; if (!dc || dc.bufferedAmount < 24000) c.send(s); }
      else if (l.conn && l.conn.open) { const dc = l.conn.dataChannel; if (!dc || dc.bufferedAmount < 24000) l.conn.send({ paquet: s }); }   // pas (encore) de canal rapide
    } catch (e) { /* connexion coupée */ }
  },
  recevoir(n, d, vite) {                                            // n : numéro du lien par lequel ça arrive
    const l = this.liens.get(n); if (l) l.vu = Date.now();
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { return; } vite = true; }
    if (!d) return;
    if (d.paquet) { this.recevoir(n, d.paquet, true); return; }
    if (d.t === 'ping') return;
    if (this.role === 'hote') {                                     // l'hôte fait suivre aux autres
      d.de = n;
      if (d.a !== 0) {
        const s = vite ? JSON.stringify(d) : null;
        for (const [m, l2] of this.liens) if (m !== n && (d.a == null || d.a === m)) { if (vite) this.posterVite(l2, s); else this.poster(l2, d); }
      }
      if (d.a != null && d.a !== 0) return;
    } else {
      if (d.t === 'bienvenue') {
        this.num = d.num; this.gens = new Map(d.gens.map(([m, id, nom]) => [m, { id, nom }]));
        try { const v = this.peer.connect(PREFIXE + this.code.toLowerCase(), { label: 'vite', reliable: false, serialization: 'raw', metadata: { num: d.num } }); this.brancherVite(0, v); } catch (e) { /* tant pis : tout passe par le canal sûr */ }
        this.changer('connecte'); for (const m of this.gens.keys()) if (this.surArrivee) this.surArrivee(m);
        return;
      }
      if (d.t === 'plein') { this.fermer(); this.changer('plein'); return; }
      if (d.t === 'arrive') { this.gens.set(d.num, { id: d.id, nom: d.nom }); this.changer('connecte'); if (this.surArrivee) this.surArrivee(d.num); return; }
      if (d.t === 'sorti') { this.sortir(d.num); return; }
    }
    if (this.gens.has(d.de) && this.surMessage) this.surMessage(d);
  },
  sortir(num) {
    const q = this.gens.get(num); if (!q) return;
    this.gens.delete(num);
    if (this.surDepart) this.surDepart(num, q);
    this.changer(this.gens.size ? 'connecte' : this.role === 'hote' ? 'attente' : 'parti');
  },
  brancherVite(n, conn) {
    const l = this.liens.get(n); if (!l) { try { conn.close(); } catch (e) { } return; }
    conn.on('open', () => { l.vite = conn; });
    conn.on('data', (d) => { if (this.liens.get(n) === l) this.recevoir(n, d, true); });
    const fin = () => { if (l.vite === conn) l.vite = null; };
    conn.on('close', fin); conn.on('error', fin);
  },
  veiller() {                                                       // un petit signe toutes les 2 s : 12 s sans rien = parti
    if (this.veille) return;
    this.veille = setInterval(() => {
      const t = Date.now();
      for (const [n, l] of [...this.liens]) { this.poster(l, { t: 'ping' }); if (t - l.vu > 12000) this.perdre(n); }
    }, 2000);
  },
  perdre(n) {
    const l = this.liens.get(n); if (!l) return;
    this.liens.delete(n);
    for (const c of [l.conn, l.vite]) try { if (c) c.close(); } catch (e) { }
    if (this.role === 'hote') { if (this.gens.has(n)) { this.envoyer({ t: 'sorti', num: n }); this.sortir(n); } }
    else {                                                          // l'hôte est parti : la salle n'existe plus
      const avant = [...this.gens]; this.gens.clear();
      for (const [m, q] of avant) if (this.surDepart) this.surDepart(m, q);
      this.fermer(); this.changer('parti');
    }
  },
  async heberger(essai) {
    essai = essai || 0;
    this.fermer(); this.role = 'hote'; this.num = 0; this.changer('creation');
    try { await this.charger(); } catch (e) { this.changer('internet'); return false; }
    let code = ''; for (let i = 0; i < 4; i++) code += 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)];
    const peer = this.peer = new racine.Peer(PREFIXE + code.toLowerCase());
    return new Promise((ok) => {
      peer.on('open', () => { if (this.peer !== peer) { ok(false); return; } if (!this.code) { this.code = code; this.veiller(); this.changer('attente'); } ok(true); });
      peer.on('connection', (conn) => { if (this.peer === peer) this.accueillir(conn); });
      peer.on('disconnected', () => { try { if (this.peer === peer && !peer.destroyed) peer.reconnect(); } catch (e) { } });   // toujours joignable avec le code
      peer.on('error', (e) => {
        if (this.peer !== peer) return;
        if (e.type === 'unavailable-id' && !this.code && essai < 5) { try { peer.destroy(); } catch (x) { } ok(this.heberger(essai + 1)); return; }
        this.absent(e);
        if (!this.code) { this.changer('impossible'); ok(false); }
      });
    });
  },
  accueillir(conn) {
    if (conn.label === 'vite') { const n = conn.metadata && conn.metadata.num, l = this.liens.get(n); if (l && l.conn.peer === conn.peer) this.brancherVite(n, conn); else conn.close(); return; }
    let n = 0;
    conn.on('data', (d) => {
      if (n) { if (this.liens.get(n) && this.liens.get(n).conn === conn) this.recevoir(n, d, false); return; }
      if (!d || d.t !== 'moi') return;
      let libre = 0; for (let k = 1; k < MAX && !libre; k++) if (!this.liens.has(k)) libre = k;
      if (!libre) { conn.send({ t: 'plein' }); setTimeout(() => conn.close(), 800); return; }
      n = libre;
      const q = { id: String(d.id || '').slice(0, 20), nom: String(d.nom || '?').slice(0, 16) }, moi = this.identite();
      this.envoyer({ t: 'arrive', num: n, id: q.id, nom: q.nom });
      this.liens.set(n, { conn, vite: null, vu: Date.now() });
      conn.send({ t: 'bienvenue', num: n, gens: [[0, moi.id, moi.nom]].concat([...this.gens].map(([m, g]) => [m, g.id, g.nom])) });
      this.gens.set(n, q);
      this.changer('connecte'); if (this.surArrivee) this.surArrivee(n);
    });
    const fin = () => { const l = n && this.liens.get(n); if (l && l.conn === conn) this.perdre(n); };
    conn.on('close', fin); conn.on('error', fin);
  },
  async rejoindre(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (code.length !== 4) { this.changer('code'); return; }
    this.fermer(); this.role = 'invite'; this.code = code; this.changer('recherche');
    try { await this.charger(); } catch (e) { this.changer('internet'); return; }
    const peer = this.peer = new racine.Peer();
    const rate = () => { if (this.peer === peer && !this.actif()) { this.fermer(); this.changer('introuvable'); } };
    setTimeout(rate, 15000);
    peer.on('open', () => {
      if (this.peer !== peer || this.liens.size) return;
      const conn = peer.connect(PREFIXE + code.toLowerCase(), { label: 'sur', reliable: true }), l = { conn, vite: null, vu: Date.now() };
      this.liens.set(0, l); this.veiller();
      conn.on('open', () => { l.vu = Date.now(); conn.send(Object.assign({ t: 'moi' }, this.identite())); });
      conn.on('data', (d) => { if (this.liens.get(0) === l) this.recevoir(0, d, false); });
      const fin = () => { if (this.liens.get(0) === l && this.actif()) this.perdre(0); };
      conn.on('close', fin); conn.on('error', fin);
    });
    peer.on('disconnected', () => { try { if (this.peer === peer && !peer.destroyed) peer.reconnect(); } catch (e) { } });
    peer.on('error', (e) => { if (!this.absent(e) && e.type === 'peer-unavailable') rate(); });
  },
  // être joignable par ses amis (tant que le jeu est ouvert) : ils nous envoient le code de leur salle
  async ecouter(id) {
    if (!id || (this.perso && !this.perso.destroyed)) return;
    try { await this.charger(); } catch (e) { return; }
    if (this.perso && !this.perso.destroyed) return;
    const p = this.perso = new racine.Peer(PREFIXE + 'j-' + id);
    p.on('connection', (conn) => {
      conn.on('data', (d) => {
        if (!d || d.t !== 'invitation' || !/^[A-Z]{4}$/.test(d.code)) return;
        const rep = (oui, occupe) => { try { conn.send({ t: 'reponse', oui, occupe: !!occupe }); setTimeout(() => conn.close(), 800); } catch (e) { } };
        if (this.actif()) { rep(false, true); return; }            // déjà avec quelqu'un
        if (this.surInvite) this.surInvite({ code: d.code, id: String(d.id || '').slice(0, 20), nom: String(d.nom || '?').slice(0, 16), repondre: rep });
      });
    });
    p.on('error', (e) => this.absent(e));
    p.on('disconnected', () => { try { if (!p.destroyed) p.reconnect(); } catch (e) { } });
  },
  attentes: new Map(),                                              // amis invités dont on attend la réponse : id -> fin(etat)
  absent(e) {                                                       // « pas joignable » : est-ce un ami qu'on vient d'inviter ?
    if (!e || e.type !== 'peer-unavailable') return false;
    for (const [id, fin] of this.attentes) if (String(e.message || '').includes(PREFIXE + 'j-' + id)) { fin('absent'); return true; }
    return false;
  },
  // inviter un ami directement (il doit avoir le jeu ouvert) : on crée la salle si besoin, puis on lui envoie son code
  async inviter(id) {
    if (this.attentes.has(id)) return;
    if (!this.code || !this.role || (this.role === 'invite' && !this.actif())) { if (!await this.heberger()) return; }
    if (this.nombre() >= MAX) return;
    const dire = (etat) => { if (this.surInvitation) this.surInvitation(id, etat); };
    const conn = this.peer.connect(PREFIXE + 'j-' + id, { reliable: true });
    if (!conn) { dire('absent'); return; }
    let fini = false;
    const fin = (etat) => { if (fini) return; fini = true; clearTimeout(delai); this.attentes.delete(id); dire(etat); setTimeout(() => { try { conn.close(); } catch (e) { } }, 500); };
    let delai = setTimeout(() => fin('absent'), 12000);
    this.attentes.set(id, fin);
    dire('appel');
    conn.on('open', () => { clearTimeout(delai); delai = setTimeout(() => fin('refus'), 60000); conn.send(Object.assign({ t: 'invitation', code: this.code }, this.identite())); dire('envoyee'); });
    conn.on('data', (d) => { if (d && d.t === 'reponse') fin(d.oui ? 'oui' : d.occupe ? 'occupe' : 'refus'); });
    conn.on('close', () => fin('absent'));
  },
  fermer() {
    clearInterval(this.veille); this.veille = null;
    const l = [...this.liens.values()]; this.liens.clear(); this.gens.clear();
    for (const x of l) for (const c of [x.conn, x.vite]) try { if (c) c.close(); } catch (e) { }
    const p = this.peer; this.peer = null; if (p) try { p.destroy(); } catch (e) { }
    this.code = null; this.role = null; this.etat = ''; this.num = 0;
  }
};
addEventListener('pagehide', () => EnLigne.fermer());               // fermer la page prévient tout de suite les autres
racine.EnLigne = EnLigne;
})(window);
