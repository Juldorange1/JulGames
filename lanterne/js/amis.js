/* Amis, records par équipe et aventures à plusieurs du mode Infini.
   Chaque joueur a un code d'ami de six lettres. Sa fiche (nom, classe, niveau, meilleurs records) passe directement d'un appareil
   à l'autre quand on joue ensemble. Elle n'est rangée en ligne (même stockage public que le classement) que si le joueur a ouvert
   la page « Mes amis » : c'est ce qui permet de la voir quand il n'est pas là. Tout ce qu'on lit est nettoyé. */
'use strict';
/* toutes les équipes possibles : [humains, bots] (jamais plus de bots que d'humains) */
const EQUIPES = [[1, 0], [1, 1], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [4, 0]], MODES_R = ['descente', 'fuite', 'veillee', 'convoi', 'maitres'];
/* cinq personnes au plus dans une salle. Avec des bots, quatre ; cinq avec deux traîtres */
const PLACES = 5, maxBots = h => Math.max(0, Math.min(h, 4 - h)), pl = (n, t) => `${n} ${t}${n > 1 ? 's' : ''}`;
const nomEq = (h, b) => (h === 1 ? 'Seul' : pl(h, 'joueur')) + (b ? ' + ' + pl(b, 'bot') : '');
const Amis = {
  URL: 'https://textdb.dev/api/data/lanterne-fiche-v1-', muet: /[?&]muet\b/.test(location.search), lu: {},
  net: c => String(c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6),
  code() { const d = Save.d; if (this.net(d.moiC).length !== 6) { d.moiC = Array.from(crypto.getRandomValues(new Uint8Array(6)), v => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[v % 24]).join(''); Save.ecrire(); } return d.moiC; },
  /* ── records : un pour chaque mode, chaque difficulté et chaque équipe ── */
  rec: (m, k, h, b) => Save.d.rec[`3:${m}:${k}:${h}:${b}`] || 0,
  ancien: (m, k) => Math.max(0, ...[2, 3, 4].map(n => Save.d.rec[`2:${m}:${k}:${n}`] || 0)),
  max(m, k) { return Math.max(this.ancien(m, k), ...EQUIPES.map(([h, b]) => this.rec(m, k, h, b))); },
  /* les anciens records en solo gardent leur place ; ceux à plusieurs ne disaient pas s'il y avait un robot : ils ont leur propre ligne */
  migrer() { const r = Save.d.rec; for (const m of MODES_R) for (const k in DIFFS) { const v = r[`2:${m}:${k}:1`]; if (v > (r[`3:${m}:${k}:1:0`] || 0)) r[`3:${m}:${k}:1:0`] = v; } },
  /* ── fiche ── */
  fiche() { const d = Save.d, r = {}; for (const m of MODES_R) for (const k in DIFFS) { const v = this.max(m, k); if (v) r[m + ':' + k] = v; } if (d.solo.max) r.infini = d.solo.max; return { x: UI.exploits.map(([k, , , , , f]) => { const v = f ? f(d.st) : d.st[k]; return typeof v === 'string' ? k === 'dmg' ? Math.round(d.st.dmg || 0) : parseInt(v) || 0 : Math.floor(v || 0); }), c: this.code(), n: Mondial.propre(d.pseudo), cl: classeDep(), so: livre(classeDep()).on, nv: niveauXp(d.xp), r, b: d.st.boss || 0, pa: d.st.parties || 0, t: Date.now() }; },
  propre(f) {
    if (!f || this.net(f.c).length !== 6) return null; const N = (v, m) => Math.min(m, Math.max(0, Math.floor(+v) || 0)), cl = Object.hasOwn(CLASSES, f.cl) ? f.cl : 'furie', r = {};
    for (const m of MODES_R) for (const k in DIFFS) { const v = N((f.r || {})[m + ':' + k], 99999); if (v) r[m + ':' + k] = v; } const i = N((f.r || {}).infini, 99999); if (i) r.infini = i;
    return { c: this.net(f.c), n: Mondial.propre(f.n), cl, so: N(f.so, 19), nv: N(f.nv, 9999), r, x: Array.isArray(f.x) ? UI.exploits.map((q, i) => N(f.x[i], 1e12)) : null, b: N(f.b, 1e6), pa: N(f.pa, 1e6), t: N(f.t, 1e14) };
  },
  gens() { return Save.d.gens = Save.d.gens || {}; },
  /* quelqu'un croisé en partie, ou ajouté par son code */
  noter(f, nom) { f = this.propre(f); if (!f || f.c === this.code()) return null; const g = this.gens(), q = g[f.c] = g[f.c] || { ami: 0, n: '', p: 0, r: {}, vu: 0 }; if (!q.f || f.t >= q.f.t) q.f = f; q.n = f.n || q.n || Mondial.propre(nom) || 'Joueur ' + f.c.slice(0, 3); return q; },
  liste() { return Object.entries(this.gens()).sort((a, b) => b[1].ami - a[1].ami || b[1].vu - a[1].vu); },
  /* fin de partie avec d'autres joueurs : le record commun de chacun */
  ensemble(codes, cle, v) { const g = this.gens(); let mieux = false; for (const c of codes) { const q = g[c]; if (!q) continue; q.p++; q.vu = Date.now(); if (cle && v > (q.r[cle] || 0)) { q.r[cle] = v; mieux = true; } } const l = this.liste().filter(q => !q[1].ami); for (const [c] of l.slice(40)) delete g[c]; return mieux; },
  async lire(c) { try { const r = await fetch(this.URL + c + '?t=' + Date.now(), { cache: 'no-store' }), x = (await r.text()).trim(); const f = x ? this.propre(JSON.parse(x)) : null; return f && f.c === c ? f : null; } catch (e) { return undefined; } },
  async publier() { if (this.muet || !Save.d.pub) return; try { await fetch(this.URL + this.code(), { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(this.fiche()) }); } catch (e) { } },
  /* ── aventures à plusieurs : un personnage à part, qui ne continue qu'avec les mêmes joueurs ── */
  avs() { return Save.d.avs = Save.d.avs || {}; },
  cles: l => l.slice().sort().join(),
  pour(codes) { const k = this.cles(codes); return Object.values(this.avs()).filter(a => !a.neuf && this.cles(a.m.map(q => q.c)) === k).sort((a, b) => b.t - a.t); },
  creerAv(id, m, camp) { const p = infNeuf(); armesClasse(p, classeDep()); if (camp > 1) p.camp = p.dep = camp; return this.avs()[id] = { id, m: m.map(q => ({ c: this.net(q.c), n: Mondial.propre(q.n) || 'Joueur' })), p, t: Date.now(), neuf: 1 }; },
  purger(sauf) { const a = this.avs(); for (const k in a) if (a[k].neuf && k !== sauf) delete a[k]; if (Save.d.av && !a[Save.d.av]) Save.d.av = ''; },
  autres: a => a.m.filter(q => q.c !== Amis.code()).map(q => (Amis.gens()[q.c] || {}).n || q.n),
};
Save.poser(); Amis.migrer(); Amis.purger();
const noms = l => l.map(ech).join(l.length > 2 ? ', ' : ' et ');

/* ───── pages ───── */
Object.assign(UI, {
  /* tous les records d'un mode : une ligne par équipe, une colonne par difficulté */
  records(m = 'tout') {
    const K = Object.keys(DIFFS); let c;
    if (m === 'tout') c = `<p>La médaille dit la difficulté du record. Clique dessus pour le détail.</p><div class="grille g-rec">${Object.entries(MODES).filter(([m]) => m !== 'duel').map(([m, D]) => { const R = MODES_R.includes(m), v = R ? 0 : this.record(m); return `<button class="tuile stat" style="--c:${D.c}" data-a="records:${R ? m : 'autres'}">${ic(D.ico, D.c, 34)}<span>${nomMode(m)}</span>${R ? K.slice().reverse().map(k => { const v = this.record(m, k); return `<span class="lm${v ? '' : ' non'}">${medaille(k, 34)}<b>${v ? this.unite(m, v) : '–'}</b></span>`; }).join('') : `<b class="seul">${v ? this.unite(m, v) : '–'}</b>`}</button>`; }).join('')}</div><div class="ligne centre">${K.map(k => `<span class="lab" style="color:${DIFFS[k].c}">${medaille(k, 30)} ${DIFFS[k].nom}</span>`).join('')}</div>`;
    else if (m === 'exploits') { const s = Save.d.st; c = `<div class="grille g-exp">${this.exploits.map(([k, i, co, n, , f], j) => k === 'div' && !s.div ? '' : `<button class="tuile stat" style="--c:${co}" data-a="exploit:${j}">${ic(i, co, 34)}<b>${(v => typeof v === 'string' ? v : v ? fmtN(v) : '–')(f ? f(s) : s[k])}</b><span>${n}</span></button>`).join('')}</div>`; }
    else if (m === 'amis') { const l = Amis.liste().filter(([, q]) => q.f); c = l.length ? `<div class="grille g-amis">${l.slice(0, 12).map(([k, q]) => { const C = CLASSES[q.f.cl]; return `<button class="tuile" style="--c:${C.c}" data-a="fiche:${k}">${ic(C.ico, C.c, 32)}<b>${ech(q.n)}</b><span>Niveau ${q.f.nv}</span></button>`; }).join('')}</div>` : '<p>Joue avec quelqu’un, ou ajoute son code : ses records et ses exploits seront ici.</p>'; c += '<div class="ligne centre"><button class="b2" data-a="amis:liste">Mes amis</button></div>'; }
    else if (m === 'autres') { const d = Save.d, T = (a, i, c, n, v, s) => `<button class="tuile stat" style="--c:${c}" data-a="${a}">${ic(i, c, 34)}<span>${n}</span><b>${v}</b><span>${s}</span></button>`; c = `<div class="grille g-aut">${T('infoInf', 'infini', '#ff9ae0', 'Infini, seul', d.solo.max ? 'Étage ' + d.solo.max : '–', 'Niveau ' + d.solo.niv)}${T('aventures', 'joueur', '#ff9ae0', 'Infini, à plusieurs', Math.max(0, ...Object.values(Amis.avs()).map(a => a.p.max || 0)) ? 'Étage ' + Math.max(...Object.values(Amis.avs()).map(a => a.p.max || 0)) : '–', pl(Object.keys(Amis.avs()).length, 'aventure'))}${T('infoJourR', 'jour', '#9be28a', 'Défi du jour', this.record('jour') ? 'Étage ' + this.record('jour') : '–', 'Aujourd’hui')}</div>`; }
    else { const L = EQUIPES.map(([h, b]) => [nomEq(h, b), K.map(k => Amis.rec(m, k, h, b))]), A = K.map(k => Amis.ancien(m, k)); if (A.some(v => v)) L.push(['Avant, à plusieurs', A]); c = `<table class="recs"><tr class="tete"><td>Équipe</td>${K.map(k => `<td style="color:${DIFFS[k].c}"><span class="tm">${medaille(k, 32)} ${DIFFS[k].nom}</span></td>`).join('')}</tr>${L.map(([n, l]) => `<tr><td>${n}</td>${l.map(v => `<td${v ? ' class="a"' : ''}>${v ? this.unite(m, v) : '–'}</td>`).join('')}</tr>`).join('')}</table>`; }
    this.page('Tes records', [['tout', 'Tous'], ...MODES_R.filter(k => modeP(k) === k).map(k => [k, MODES[k].nom]), ['autres', 'Infini et défi'], ['exploits', 'Exploits'], ['amis', 'Tes amis']], MODES[m] ? modeP(m) : m, modeP(m) === 'veillee' ? `<div class="ligne centre"><span class="choix">${FORMES_V.map(([k, n]) => `<button class="puce${k === m ? ' on' : ''}" style="--c:${MODES[k].c}" data-a="records:${k}">${n}</button>`).join('')}</span></div>${c}` : c, 'records');
  },
  exploits: [
    ['tues', 'crane', '#c08aff', 'Monstres vaincus', 'Toutes parties confondues.'],
    ['boss', 'cornes', '#ff7a5a', 'Maîtres vaincus', 'Toutes parties confondues.'],
    ['dmg', 'epee', '#ff9a66', 'Dégâts infligés', 'Toutes parties confondues.', s => s.dmg >= 1e6 ? (s.dmg / 1e6).toFixed(1).replace('.', ',') + ' M' : Math.round(s.dmg || 0)],
    ['parf', 'esquive', '#8fe0c0', 'Esquives parfaites', 'Traverser un coup au tout dernier moment. Toutes parties confondues.'],
    ['maxParf', 'esquive', '#fff3b0', 'Record d’esquives', 'Le plus d’esquives parfaites en une seule partie.'],
    ['nParf', 'succes', '#ff7ad9', 'Étages parfaits', 'Les étages finis avec la note Parfait.'],
    ['releves', 'coeur', '#ff7f9a', 'Amis relevés', 'Les relèves de ton équipe, toutes parties confondues.'],
    ['leg', 'succes', '#ffd84f', 'Armes légendaires', 'Celles que tu as ramassées.'],
    ['duelG', 'duel', '#c79bff', 'Affrontements gagnés', 'Contre des joueurs ou des bots, depuis cette version.'],
    ['traG', 'masque', '#ff7a8a', 'Victoires à rôles', 'Les parties avec un traître que tu as gagnées, depuis cette version.'],
    ['so', 'c_furie', '#ff9f7a', 'Sorts ouverts', 'Joue avec une classe pour ouvrir ses sorts.', () => { const l = classesVues(); return l.reduce((n, k) => n + livre(k).l.length, 0) + ' / ' + l.reduce((n, k) => n + SORTS[k].length, 0); }],
    ['div', 'divin', '#ffd84f', 'Esquives divines', 'S’élancer droit dans un coup, à l’instant même où il touche.'],
  ],
  /* ───── amis ───── */
  amis(o = 'jouer') {
    let c; const g = Amis.liste(), par = 8;
    if (o === 'jouer') c = `<p>Chacun joue sur son appareil. L’un crée la salle, les autres entrent son code de trois lettres.</p><div class="ligne centre"><button class="b1" data-a="creer">Créer une salle</button></div><div class="ligne centre"><input id="code" maxlength="3" placeholder="CODE" autocomplete="off" spellcheck="false"><button class="b2" data-a="entrer">Rejoindre</button></div>`;
    else {
      const p = Math.min(+(o.split('-')[1] || 0), Math.max(0, Math.ceil(g.length / par) - 1)); o = 'liste'; if (!Save.d.pub) { Save.d.pub = 1; Save.ecrire(); } Amis.publier();
      c = `<div class="ligne centre"><span class="lab">Ton code d’ami</span><b class="code petit">${Amis.code()}</b></div><div class="ligne centre"><input id="codeAmi" maxlength="6" placeholder="CODE" autocomplete="off" spellcheck="false"><button class="b2" data-a="ajouter">Ajouter un ami</button></div>${g.length ? `<div class="grille g-amis">${g.slice(p * par, p * par + par).map(([k, q]) => { const C = CLASSES[q.f ? q.f.cl : 'furie']; return `<button class="tuile" style="--c:${C.c}" data-a="fiche:${k}">${ic(q.ami ? 'coeur' : 'joueur', q.ami ? '#ff7f9a' : '#8d86a3', 24)}<b>${ech(q.n)}</b><span>${q.f ? `${C.nom}, niveau ${q.f.nv}` : 'Fiche pas encore reçue'}</span></button>`; }).join('')}</div>` : '<p>Les joueurs avec qui tu joues apparaissent ici tout seuls.</p>'}${g.length > par ? `<div class="ligne centre"><button class="puce" data-a="amis:liste-${p - 1}"${p ? '' : ' disabled'}>Avant</button><button class="puce" data-a="amis:liste-${p + 1}"${(p + 1) * par < g.length ? '' : ' disabled'}>Après</button></div>` : ''}<p>Tes amis voient ton nom, ta classe, ton niveau, tes records et tes exploits.</p>`;
    }
    this.page('Amis', [['jouer', 'Jouer ensemble'], ['liste', 'Mes amis']], o, c, 'amis');
  },
  async ajouter() {
    const e = $('#codeAmi'), c = Amis.net(e && e.value); if (c.length !== 6) return e && e.focus(); if (c === Amis.code()) return this.fenetre('joueur', '#9fd0ff', 'C’est ton code', '<p>Donne-le à tes amis, et entre le leur ici.</p>', [['Retour', 'amis:liste']]);
    this.fenetre('joueur', '#9fd0ff', 'Recherche…', '<p>Un instant.</p>', [['Annuler', 'amis:liste']]); const f = await Amis.lire(c); if ($('#fen').hidden) return;
    if (!f) return this.fenetre('joueur', '#ff6f61', f === null ? 'Aucun joueur avec ce code' : 'Pas de connexion', `<p>${f === null ? 'Vérifie les six lettres. Ton ami doit avoir ouvert sa page « Mes amis » au moins une fois.' : 'Vérifie ta connexion à Internet, puis réessaie.'}</p>`, [['Retour', 'amis:liste']]);
    Amis.noter(f).ami = 1; Save.ecrire(); this.fiche(c);
  },
  /* la fiche d'un joueur : ses records à lui, ou vos records ensemble */
  fiche(c, o = 'lui', garde) {
    const q = Amis.gens()[c]; if (!q) return; if (o === 'exp') return this.ficheExp(c, garde); const f = q.f, C = CLASSES[f ? f.cl : 'furie'], R = o === 'duo' ? q.r : f ? f.r : {}, K = Object.keys(DIFFS);
    this.page(ech(q.n), [['lui', 'Ses records'], ['exp', 'Ses exploits'], ['duo', 'Vos records ensemble']], o, `<div class="ligne centre">${f ? `<button class="puce" style="--c:${C.c}" data-a="classe:${f.cl}">${ic(C.ico, C.c, 26)} ${C.nom}</button><span class="lab">${ic(SORTS[f.cl][f.so][1], C.c, 26)} ${SORTS[f.cl][f.so][0]}</span><span class="lab">Niveau ${f.nv}</span><span class="lab">${ic('crane', '#c9b8e0', 24)} ${pl(f.b, 'maître')}</span>` : ''}<span class="lab">${q.p ? pl(q.p, 'partie') + ' ensemble' : 'Jamais joué ensemble'}</span></div>
      <table class="recs"><tr class="tete"><td>Mode</td>${K.map(k => `<td style="color:${DIFFS[k].c}"><span class="tm">${medaille(k, 32)} ${DIFFS[k].nom}</span></td>`).join('')}</tr>${MODES_R.map(m => `<tr><td>${nomMode(m)}</td>${K.map(k => { const v = R[m + ':' + k]; return `<td${v ? ' class="a"' : ''}>${v ? this.unite(m, v) : '–'}</td>`; }).join('')}</tr>`).join('')}<tr><td>Infini</td><td colspan="4"${R.infini ? ' class="a"' : ''}>${R.infini ? 'Étage ' + R.infini : '–'}</td></tr></table>
      <div class="ligne centre"><button class="b2" data-a="ami:${c}">${q.ami ? 'Retirer de mes amis' : 'Ajouter à mes amis'}</button><button class="b2" data-a="amis:liste">Mes amis</button></div>`, 'fiche:' + c);
    this.relire(c, garde);
  },
  /* ses exploits, à côté des miens */
  ficheExp(c, garde) {
    const q = Amis.gens()[c], x = q.f && q.f.x, d = v => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' M' : v ? fmtN(v) : '–', moi = Amis.fiche().x;
    this.page(ech(q.n), [['lui', 'Ses records'], ['exp', 'Ses exploits'], ['duo', 'Vos records ensemble']], 'exp', `${x ? `<div class="grille g-exp">${this.exploits.map(([k, i, co, n], j) => k === 'div' && !moi[j] ? '' : `<button class="tuile stat" style="--c:${co}" data-a="fexp:${c}:${j}">${ic(i, co, 34)}<b>${d(x[j])}</b><span>${n}</span></button>`).join('')}</div>` : '<p>Ses exploits arriveront dès que vous jouerez ensemble avec la nouvelle version.</p>'}<div class="ligne centre"><button class="b2" data-a="amis:liste">Mes amis</button></div>`, 'fiche:' + c); this.relire(c, garde);
  },
  relire(c, garde) {
    if (!garde && !(Date.now() - (Amis.lu[c] || 0) < 60000)) { Amis.lu[c] = Date.now(); this.fic = c; Amis.lire(c).then(n => { if (n && Amis.noter(n)) { Save.ecrire(); if (this.fic === c && !$('#fen').hidden && $('#fen .onglets .on') && $('#fen .onglets .on').dataset.a.startsWith('fiche:' + c)) this.fiche(c, $('#fen .onglets .on').dataset.a.split(':')[2], 1); } }); }
  },
  /* ───── aventures ───── */
  aventures() {
    const l = Object.values(Amis.avs()).filter(a => !a.neuf).sort((a, b) => b.t - a.t);
    this.page('Aventures à plusieurs', [], '', `<p>Dans chaque aventure, chacun a un personnage à part. Elle ne continue qu’avec les mêmes joueurs, à l’étage où vous en étiez.</p>${l.length ? `<div class="grille g-amis">${l.slice(0, 8).map(a => `<button class="tuile" style="--c:#ff9ae0" data-a="aventure:${a.id}">${ic('infini', '#ff9ae0', 30)}<b>${noms(Amis.autres(a))}</b><span>Étage ${a.p.max || 1}, niveau ${a.p.niv}</span></button>`).join('')}</div>` : '<p>Aucune aventure en cours.</p>'}${Reseau.role ? '' : '<div class="ligne centre"><button class="b2" data-a="creer">Créer une salle</button></div>'}`, '');
  },
  aventure(id) { const a = Amis.avs()[id]; if (!a) return; this.fenetre('infini', '#ff9ae0', 'Aventure avec ' + noms(Amis.autres(a)), `<p>Étage le plus profond : ${a.p.max || 1}. Départ : étage ${a.p.dep}. Ton personnage : niveau ${a.p.niv}.</p><p>Pour continuer, il faut ${noms(Amis.autres(a))} dans ta salle.</p>`, [['Retour', 'aventures'], ['Effacer', 'effacerAv:' + id]]); },
});
Object.assign(UI.act, {
  records(m) { this.records(m); }, exploit(j) { const q = this.exploits[j]; this.fenetre(q[1], q[2], q[3], `<p>${q[4]}</p>`, [['Retour', 'records:exploits']]); }, amis(o) { this.amis(o); }, ajouter() { this.ajouter(); }, fiche(c, o) { this.fiche(c, o); }, fexp(c, j) { const q = Amis.gens()[c], e = this.exploits[j], n = v => fmtN(v || 0); if (q) this.fenetre(e[1], e[2], e[3], `<p>${e[4]}</p><p><b>${ech(q.n)}</b> : ${n(((q.f || {}).x || [])[j])}</p><p><b>Toi</b> : ${n(Amis.fiche().x[j])}</p>`, [['Retour', `fiche:${c}:exp`]]); }, aventures() { this.aventures(); }, aventure(id) { this.aventure(id); },
  ami(c) { const q = Amis.gens()[c]; if (q) { q.ami ^= 1; Save.ecrire(); this.fiche(c, 'lui', 1); } },
  effacerAv(id) { this.fenetre('infini', '#ff6f61', 'Effacer cette aventure ?', '<p>Ton personnage de cette aventure sera perdu pour toujours.</p>', [['Garder', 'aventure:' + id], ['Effacer', 'effacerOui:' + id]]); },
  effacerOui(id) { delete Amis.avs()[id]; if (Save.d.av === id) Save.d.av = ''; Save.ecrire(); this.aventures(); if (Reseau.role === 'hote' && Jeu.etat === 'menu') this.salon(); },
  /* dans la salle : reprendre une aventure, ou en commencer une */
  avChoix(id) { if (id === 'neuf') { Jeu.avNeuve(); } else { Save.d.av = id; Amis.purger(); } this.salon(); },
  infoInf() { const d = Save.d.solo; this.fenetre('infini', '#ff9ae0', 'Infini, seul', `<p>Étage le plus profond : ${d.max || '–'}.</p><p>Maîtres vaincus : ${d.boss}. Dernier camp : étage ${d.camp}.</p><p>Tu peux commencer chaque partie à l’étage que tu veux.</p>`, [['Retour', 'records:autres']]); },
  infoJourR() { this.fenetre('jour', '#9be28a', 'Record du jour', `<p>${this.record('jour') ? this.unite('jour', this.record('jour')) : 'Pas encore joué aujourd’hui.'}</p><p>Un nouveau défi arrive chaque jour.</p>`, [['Classement mondial', 'mondial'], ['Retour', 'records:autres']]); },
});
Object.assign(Jeu, {
  /* les joueurs présents dans la salle, avec leur code d'ami */
  presents() { return [{ c: Amis.code(), n: Save.d.pseudo || NOMSJ[0] }, ...Reseau.amis.filter(a => a.fiche).map((a, i) => ({ c: a.fiche.c, n: a.nom || NOMSJ[i + 1] }))]; },
  avNeuve() { Amis.purger(); const id = 'a' + Math.random().toString(36).slice(2, 10); Amis.creerAv(id, this.presents()); Save.d.av = id; },
  /* hôte, salle en mode Infini : l'aventure choisie doit être celle des joueurs présents */
  avSalle() { const m = this.presents(), k = Amis.cles(m.map(q => q.c)), a = Amis.avs()[Save.d.av]; if (m.length < 2) { Save.d.av = ''; Amis.purger(); return null; } if (!a || Amis.cles(a.m.map(q => q.c)) !== k) { const l = Amis.pour(m.map(q => q.c)); if (l.length) { Save.d.av = l[0].id; Amis.purger(); } else this.avNeuve(); } return Amis.avs()[Save.d.av]; },
  /* ami : prend le personnage de l'aventure annoncée par l'hôte, et le lui envoie */
  avRecue(av) { if (!av) { Save.d.av = ''; Amis.purger(); this.avDit = ''; return; } if (!Amis.avs()[av.id]) Amis.creerAv(av.id, av.m, av.camp); Save.d.av = av.id; Amis.purger(av.id); if (this.avDit !== av.id) { this.avDit = av.id; this.direPerso(); } },
  direPerso() { if (Reseau.role === 'ami') Reseau.aHote({ t: 'depart', inf: this.profil().inf, av: Save.d.av, fiche: Amis.fiche() }); },
  /* le personnage d'un ami pour cette aventure */
  persoDe(a) { return (a.avs || {})[Save.d.av] || null; },
  /* qui manque pour continuer l'aventure en cours */
  manque() { const M = this.M, a = this.etat === 'jeu' && M && M.mode === 'infini' && Save.d.av && Amis.avs()[Save.d.av]; if (!a) return []; return a.m.filter(q => !M.j.some(p => p.ca === q.c)).map(q => (Amis.gens()[q.c] || {}).n || q.n); },
  /* chez l'hôte : raison de refuser un joueur qui arrive, ou rien */
  refuse(d) { const f = Amis.propre(d.fiche); if (this.etat === 'jeu' && this.M.mode === 'infini') { const a = Amis.avs()[Save.d.av]; if (!a || !f || !a.m.some(q => q.c === f.c) || this.M.j.some(p => p.ca === f.c)) return 'Une aventure Infini est en cours avec d’autres joueurs.'; } if (this.etat === 'jeu' && this.M.tra && !this.fini) return 'Une partie avec un traître est en cours : réessaie dans quelques minutes.'; if (this.etat === 'jeu' && this.M.mode === 'duel' && !this.fini) return 'Un affrontement est en cours : réessaie dans une minute.'; if (this.nbPlaces() < PLACES) return ''; /* un bot laisse sa place à un vrai joueur */ const r = this.etat === 'jeu' ? Object.keys(this.robots).pop() : 0; if (!r) return 'Cette salle est déjà complète.'; delete this.robots[r]; this.M.retirer(r); return ''; },
  /* équipe la plus nombreuse vue pendant la partie : c'est elle qui compte pour le record */
  equipe() { const M = this.M, b = M.j.filter(p => p.robot).length, h = M.j.length - b, e = this.eq = this.eq || { h: 0, b: 0, c: new Set() }; e.h = Math.max(e.h, h); e.b = Math.max(e.b, b); for (const p of M.j) if (p.ca && p !== this.moi) e.c.add(p.ca); },
});
/* le jeu ouvert dans deux onglets : celui qui attend au menu relit la sauvegarde, il n'efface jamais ce que l'autre vient d'enregistrer */
addEventListener('storage', e => { if (e.key !== 'lanterne_v1' || !e.newValue || Jeu.etat !== 'menu' || Reseau.role) return; Save.lire(); Save.poser(); });
