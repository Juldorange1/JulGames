'use strict';
/* Colosses — un son qui marche partout :
   • le moindre appui (souris, doigt, clavier) réveille le son et la musique ; s'il s'endort en route, il repart tout seul ;
   • s'il est bloqué pour de bon (casque débranché, sortie changée), tout le circuit du son est refait à neuf ;
   • sur iPhone et iPad, le bouton « silencieux » ne coupe plus le jeu, et les appareils qui ne lisent pas les fichiers
     .ogg reçoivent les morceaux .mp3 ;
   • Paramètres → Son : choix de la sortie (casque, haut-parleurs, écran…) et un test qui dit ce qui ne va pas. */

const SonSur = {
  c0: -1, fige: 0, dernier: -1e9, refus: 0, sorties: [],
  ogg: (() => { try { return new Audio().canPlayType('audio/ogg; codecs="vorbis"') !== ''; } catch (e) { return true; } })(),
  muet: /[?&]muet\b/.test(location.search),
  reveiller() {
    const c = Son.c; if (!c || this.muet) return;
    if (c.state !== 'running' && c.state !== 'closed') { try { const r = c.resume(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
    for (const p of Musique.pistes) if (p.cible > 0 && p.el.paused) { const r = p.el.play(); if (r && r.catch) r.catch(() => { }); }
  },
  veiller() {
    const c = Son.c; if (!c || this.muet || document.hidden) { this.fige = this.refus = 0; return; }
    const permis = !navigator.userActivation || navigator.userActivation.hasBeenActive;
    if (c.state !== 'running') { this.reveiller(); if (permis && ++this.refus >= 4) this.reparer(); return; }
    this.refus = 0;
    if (c.currentTime === this.c0) { if (++this.fige >= 3) this.reparer(); } else this.fige = 0;
    this.c0 = c.currentTime;
  },
  // tout le circuit du son à neuf : la musique reprend où elle en était, et les amis en ligne reçoivent la nouvelle source
  reparer() {
    const t = performance.now(); if (t - this.dernier < 15000) return;
    this.dernier = t; this.fige = this.refus = 0; this.c0 = -1;
    const vieux = Son.c; Son.c = null; Son.fluxSortie = null;
    try { const r = vieux && vieux.close(); if (r && r.catch) r.catch(() => { }); } catch (e) { }
    Son.init();
    for (const p of Musique.pistes) {
      const ou = p.el.currentTime || 0, src = p.el.src; try { p.el.pause(); } catch (e) { }
      const el = p.el = new Audio(src); el.loop = true; el.volume = 0; delete p.chaine;
      el.addEventListener('loadedmetadata', () => { try { el.currentTime = ou; } catch (e) { } }, { once: true });
      if (p.cible > 0) { const r = el.play(); if (r && r.catch) r.catch(() => { }); }
    }
    try {
      const f = Reseau.flux; if (f) {
        for (const a of f.getAudioTracks()) { f.removeTrack(a); a.stop(); }
        Reseau.ajouterSon(f); const a = f.getAudioTracks()[0];
        if (a) for (const j of Coop.inscrits) if (j.appel) for (const s of j.appel.peerConnection.getSenders()) if (s.track && s.track.kind === 'audio') s.replaceTrack(a);
      }
    } catch (e) { }
    this.appliquerSortie();
  },
  // ---------- la sortie choisie ----------
  async lister() {
    try { const l = await navigator.mediaDevices.enumerateDevices(); this.sorties = l.filter(d => d.kind === 'audiooutput' && d.label && d.deviceId !== 'default' && d.deviceId !== 'communications').map(d => ({ id: d.deviceId, nom: d.label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)/i, '') })); } catch (e) { this.sorties = []; }
    return this.sorties;
  },
  async appliquerSortie() {
    try {
      const v = Save.d.opts.sortie; if (!v && !this.changee) return;
      await this.lister(); const x = v && this.sorties.find(s => s.nom === v), id = x ? x.id : ''; this.changee = true; // le nom reste le même d'une fois sur l'autre, pas l'identifiant
      if (Son.c && Son.c.setSinkId) await Son.c.setSinkId(id);
      if (Reseau.video && Reseau.video.setSinkId) await Reseau.video.setSinkId(id);
    } catch (e) { }
  },
  // ---------- le test : du son sort-il vraiment du jeu ? ----------
  async tester() {
    const o = Save.d.opts;
    Son.init(); this.reveiller();
    if (!(o.master > .01)) return [0, T2('Le volume « Général » est à zéro : monte-le.')];
    if (!(o.vol > .01) && !(o.musique > .01)) return [0, T2('« Bruitages » et « Musique » sont à zéro : monte-les.')];
    await pauseAff(300);
    if (!Son.c) return [0, T2('Cet appareil ne donne pas de son au jeu : vérifie qu\'une sortie audio est branchée.')];
    if (Son.c.state !== 'running') { this.dernier = -1e9; this.reparer(); await pauseAff(500); this.reveiller(); await pauseAff(300); }
    if (!Son.c || Son.c.state !== 'running') return [0, T2('Le son est bloqué par l\'appareil : ferme puis rouvre le jeu.')];
    Son.play('explo'); setTimeout(() => Son.play('parade'), 350); setTimeout(() => Son.play('ramasse'), 700);
    return [1, T2('Le jeu envoie bien du son. Tu n\'entends rien ? Monte le volume de l\'appareil') + (this.sorties.length ? T2(', puis essaie une autre sortie juste au-dessus.') : T2(', vérifie la sortie audio choisie et que l\'onglet n\'est pas en sourdine.'))];
  }
};
// iPhone / iPad : le jeu compte comme une vidéo ou une musique, pas comme une sonnerie
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
// appareils sans .ogg : seulement les morceaux .mp3
if (!SonSur.ogg) { MUS.combat = MUS.combat.filter(f => /\.mp3$/.test(f)); MUS.mega = [['mega4.mp3', 'mega4.mp3', 'mega5.mp3'], ['mega5.mp3', 'mega5.mp3', 'mega4.mp3']]; MUS.menu = 'combat06.mp3'; MUS.victoire = 'combat06.mp3'; }
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => { if (!SonSur.muet) { Son.init(); SonSur.reveiller(); } }, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) SonSur.reveiller(); });
setInterval(() => { try { SonSur.veiller(); } catch (e) { } }, 1000);
try { navigator.mediaDevices.addEventListener('devicechange', () => { SonSur.appliquerSortie(); SonSur.reveiller(); }); } catch (e) { }
{ const base = Son.init; Son.init = function () { const neuf = !this.c, r = base.apply(this, arguments); if (neuf && this.c) SonSur.appliquerSortie(); return r; }; }
// volume resté à zéro : on le dit une fois, avec un bouton pour le remettre
addEventListener('load', () => setTimeout(() => {
  const o = Save.d.opts; if (SonSur.muet || o.avisZero || (o.master > .01 && (o.vol > .01 || o.musique > .01))) return;
  o.avisZero = 1; Save.write();
  avis('🔇 ' + T2('Le son du jeu est réglé à zéro.'), [[T2('Remettre le son'), () => { o.master = 1; if (!(o.vol > .01)) o.vol = .6; if (!(o.musique > .01)) o.musique = .5; Save.write(); Son.init(); Son.setVol(); SonSur.reveiller(); }], [T2('Laisser coupé'), () => { }]]);
}, 2500));
