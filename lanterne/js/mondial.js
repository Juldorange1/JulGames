/* Classement mondial du défi du jour. Les scores sont rangés sur textdb.dev, un stockage public et gratuit, sans compte :
   un petit texte par jour, avec les 100 meilleurs. Seuls le nom choisi et le score y sont envoyés. Il n'y a pas de serveur
   à nous : on ne peut pas empêcher la triche, mais tout ce qu'on lit est nettoyé. */
'use strict';
const Mondial = {
  URL: 'https://textdb.dev/api/data/lanterne-jour-v3-', muet: /[?&]muet\b/.test(location.search), cache: {}, envoi: false,
  id() { if (!Save.d.idJ) { Save.d.idJ = Array.from(crypto.getRandomValues(new Uint8Array(6)), v => (v % 36).toString(36)).join(''); Save.ecrire(); } return Save.d.idJ; },
  propre: s => String(s || '').replace(/[<>&"'`\u0000-\u001f]/g, '').trim().slice(0, 14),
  nom() { return this.propre(Save.d.pseudo) || 'Joueur ' + this.id().slice(0, 3); },
  hier() { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  tri: (a, b) => b.s - a.s || b.p - a.p || a.t - b.t,
  async lire(cle) {
    try {
      const r = await fetch(this.URL + cle + '?t=' + Date.now(), { cache: 'no-store' }); const x = (await r.text()).trim(); let o = null; if (x) o = JSON.parse(x);
      const l = (o && Array.isArray(o.l) ? o.l : []).filter(q => q && typeof q.i === 'string' && Number.isFinite(+q.s) && +q.s > 0 && +q.s < 1000).map(q => ({ i: q.i.replace(/[^a-z0-9]/g, '').slice(0, 12), n: this.propre(q.n) || '?', s: Math.floor(+q.s), p: Math.max(0, Math.round(+q.p) || 0), t: +q.t || 0 })).sort(this.tri).slice(0, 100);
      return this.cache[cle] = { l, ok: r.ok || r.status === 404 };
    } catch (e) { return this.cache[cle] = { l: [], ok: false }; }
  },
  /* n'envoie que si c'est mieux que ce qui est déjà en ligne ; recommence si quelqu'un a écrit au même moment */
  async envoyer() {
    const j = Save.d.jour, cle = cleJour(); if (this.muet || this.envoi || j.cle !== cle || !(j.v > 0)) return; this.envoi = true;
    try {
      for (let k = 0; k < 3; k++) {
        const B = await this.lire(cle); if (!B.ok) return; const moi = { i: this.id(), n: this.nom(), s: j.v, p: j.p || 0, t: Date.now() }, v = B.l.find(q => q.i === moi.i); if (v && v.n === moi.n && this.tri(v, moi) <= 0) return;
        await fetch(this.URL + cle, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ v: 1, l: [...B.l.filter(q => q.i !== moi.i), moi].sort(this.tri).slice(0, 100) }) });
        await new Promise(r => setTimeout(r, 900 + Math.random() * 900)); if ((await this.lire(cle)).l.some(q => q.i === moi.i && q.s === moi.s)) return;
      }
    } catch (e) { } finally { this.envoi = false; if (UI.mond && !$('#fen').hidden && $('#fen .mond')) UI.mondial(UI.mond, 1); }
  },
};
/* dix par page : rien ne défile jamais */
UI.mondial = function (o = 'jour', garde) {
  const [j, pg] = o.split('-'), cle = j === 'hier' ? Mondial.hier() : cleJour(), n = +pg || 0; if (!garde && !pg) delete Mondial.cache[cle]; this.mond = o; const B = Mondial.cache[cle], moi = Save.d.idJ; let c;
  if (!B) { c = '<p>Chargement…</p>'; const enc = () => this.mond === o && !$('#fen').hidden && $('#fen .mond'); (j === 'jour' ? Mondial.envoyer() : Promise.resolve()).then(() => Mondial.lire(cle)).then(() => { if (enc()) this.mondial(o, 1); }); }
  else if (!B.l.length) c = `<p>${B.ok ? 'Personne n’est encore classé : sois le premier !' : 'Classement indisponible. Vérifie ta connexion à Internet.'}</p>`;
  else {
    const ma = B.l.findIndex(q => q.i === moi), pages = Math.ceil(B.l.length / 10);
    c = `<ol class="cl">${B.l.slice(n * 10, n * 10 + 10).map((q, k) => { const r = n * 10 + k; return `<li class="${q.i === moi ? 'moi' : ''}">${r < 3 ? ic('succes', ['#ffd84f', '#d5dbe6', '#e0975a'][r], 26) : `<i>${r + 1}</i>`}<b>${ech(q.n)}</b><span>Étage ${q.s}</span><span>${fmtN(q.p)} points</span></li>`; }).join('')}</ol>
      ${ma >= 0 ? `<p>Ta place : <b class="or">${ma + 1}</b> sur ${B.l.length}</p>` : j === 'jour' ? '<p>Joue le défi pour entrer dans le classement.</p>' : ''}
      ${pages > 1 ? `<div class="ligne centre"><button class="puce" data-a="mondial:${j}-${n - 1}"${n ? '' : ' disabled'}>Avant</button><span class="lab">${n * 10 + 1} à ${Math.min(B.l.length, n * 10 + 10)}</span><button class="puce" data-a="mondial:${j}-${n + 1}"${n < pages - 1 ? '' : ' disabled'}>Après</button></div>` : ''}`;
  }
  this.page('Classement mondial', [['jour', 'Aujourd’hui'], ['hier', 'Hier']], j, `<div class="mond">${c}</div><p>À étage égal, les points des monstres vaincus départagent. Ton nom (${ech(Mondial.nom())}) et ton score sont visibles par tous.</p>`, 'mondial');
};
/* au lancement : envoie ce qui n'a pas pu partir la dernière fois */
setTimeout(() => Mondial.envoyer(), 6000);
