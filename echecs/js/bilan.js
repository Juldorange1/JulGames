/* Bilan de partie : chaque position est analysée par le moteur le plus fort de la variante,
   chaque coup reçoit une note, avec barre d'avantage, courbe et précision des deux joueurs. */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);

  const CLASSES = {
    unique: { nom: 'Seul bon coup', symbole: '!', couleur: '#3fc1d6' },
    meilleur: { nom: 'Meilleur coup', symbole: '★', couleur: '#78c850' },
    excellent: { nom: 'Excellent', symbole: '✓', couleur: '#9ccc6a' },
    bon: { nom: 'Bon', symbole: '○', couleur: '#b4bca8' },
    imprecision: { nom: 'Imprécision', symbole: '?!', couleur: '#f0c541' },
    erreur: { nom: 'Erreur', symbole: '?', couleur: '#f08a3c' },
    gaffe: { nom: 'Gaffe', symbole: '??', couleur: '#ec4b4b' }
  };
  const ORDRE = ['unique', 'meilleur', 'excellent', 'bon', 'imprecision', 'erreur', 'gaffe'];

  const NIVEAUX = {
    normal: { nom: 'complète', profondeur: 20, temps: 1800 },
    profond: { nom: 'profonde', profondeur: 26, temps: 6000 }
  };

  const B = {
    plateau: null,
    rec: null,
    partie: null,
    n: 0,
    session: 0,
    onglet: 'coups',

    init() {
      this.plateau = new window.Plateau($('#plateau-bilan'), { reperes: true });
      this.plateau.bloquer();
      // la courbe reste visible au-dessus des onglets
      const g = $('#graphe-bilan');
      $('#onglets-bilan').before(g);
      g.addEventListener('click', (e) => {
        const r = g.getBoundingClientRect();
        const N = this.partie ? this.partie.coups.length : 0;
        if (!N) return;
        this.aller(Math.round((e.clientX - r.left) / r.width * N));
      });
      document.querySelectorAll('#onglets-bilan button').forEach((b) => b.addEventListener('click', () => this.choisirOnglet(b.dataset.onglet)));
      document.querySelectorAll('#ecran-bilan [data-nav]').forEach((b) => b.addEventListener('click', () => {
        if (!this.partie) return;
        const N = this.partie.coups.length;
        const d = b.dataset.nav;
        this.aller(d === 'debut' ? 0 : d === 'fin' ? N : d === 'prec' ? this.n - 1 : this.n + 1);
      }));
      $('#btn-bilan-retourner').addEventListener('click', () => { this.plateau.retourner(!this.plateau.retourne); this.afficher(); });
      $('#btn-bilan-rejouer').addEventListener('click', () => { this.quitter(); window.App.rejouerDepuis(this.rec, this.n); });
      $('#btn-bilan-profond').addEventListener('click', () => this.lancer('profond'));
      $('#btn-bilan-coach').addEventListener('click', () => this.coach());
      $('#btn-bilan-conseils').addEventListener('click', () => this.basculerConseils(!this.conseils));
      $('#btn-bilan-enregistrer').addEventListener('click', () => { if (this.rec) window.Repertoire.enregistrer(this.rec); });
      $('#btn-bilan-pgn').addEventListener('click', () => window.App.copier(window.App.pgn(this.rec), 'Partie copiée (PGN) : tu peux la coller sur un autre site d’échecs.'));
      $('#btn-bilan-menu').addEventListener('click', () => { this.quitter(); window.App.ecran('accueil'); });
      window.addEventListener('resize', () => this.dessinerGraphe());
    },

    ouvrir(rec) {
      window.App.fermerModale();
      const v = rec.variante;
      if (!v) { window.App.bulle('Partie illisible.'); return; }
      this.quitter();
      this.rec = rec;
      this.v = v;
      try {
        this.partie = new window.Regles.Partie(v, rec.fen0, rec.coups);
      } catch (e) { window.App.bulle('Partie illisible.'); return; }
      this.n = rec.coups.length;
      window.App.ecran('bilan');
      this.plateau.retourner(rec.adversaire !== 'ami' && rec.humain === 'b');
      const res = rec.resultat === '1/2-1/2' ? '½–½' : rec.resultat.replace('-', '–');
      $('#bilan-titre').textContent = v.nom + ' · ' + rec.blancs + ' contre ' + rec.noirs + ' · ' + res + ' (' + rec.raison + ')';
      this.choisirOnglet('resume');
      const a = rec.analyse;
      // v: 2 = analyse unique (les mêmes chiffres que les meilleurs coups et le coach) ; une ancienne est refaite
      if (a && a.v === 2 && a.positions && a.positions.length === rec.coups.length + 1 && a.positions.every(Boolean)) {
        this.calculer();
        this.majProgression();
        this.afficher();
      } else {
        this.lancer('normal', !!(a && a.v === 2));
      }
    },

    quitter() {
      this.session++;
      if (this.v) { const m = window.Moteurs.pourVariante(this.v, 'analyse'); if (m.pret) m.arreter(); }
      if (this.partie) { this.partie.detruire(); this.partie = null; }
    },

    choisirOnglet(o) {
      $('#ecran-bilan .panneau-bilan').dataset.onglet = o;
      if (this.conseils) { this.conseils = false; $('#btn-bilan-conseils').classList.remove('actif'); }
      this.onglet = o;
      document.querySelectorAll('#onglets-bilan button').forEach((b) => b.classList.toggle('actif', b.dataset.onglet === o));
      $('#bilan-resume').style.display = o === 'resume' ? '' : 'none';
      $('#bilan-coups').style.display = o === 'coups' ? '' : 'none';
      $('#bilan-moments').style.display = o === 'moments' ? '' : 'none';
      this.afficher();
    },

    // ---------- analyse ----------
    async lancer(niveau, garder) {
      const rec = this.rec;
      const ses = ++this.session;
      const v = this.v;
      const moteur = window.Moteurs.pourVariante(v, 'analyse');
      if (moteur.pret) moteur.arreter();
      const ancien = rec.analyse;
      const N = rec.coups.length;
      rec.analyse = {
        niveau, v: 2,
        positions: garder && ancien && ancien.v === 2 && ancien.positions ? ancien.positions.slice(0, N + 1) : new Array(N + 1).fill(null),
        marques: [], precision: null
      };
      while (rec.analyse.positions.length < N + 1) rec.analyse.positions.push(null);
      this.calculer();
      this.majProgression();
      this.afficher();
      const reglage = NIVEAUX[niveau] || NIVEAUX.normal;
      // Une partie qui avance coup par coup pour savoir qui est au trait et si c'est fini.
      const marche = new window.Regles.Partie(v, rec.fen0);
      try {
        await moteur.nouvellePartie();
        for (let k = 0; k <= N; k++) {
          if (k > 0) marche.jouer(rec.coups[k - 1]);
          if (ses !== this.session) return;
          if (rec.analyse.positions[k]) continue;
          let pos;
          if (marche.finie()) {
            const r = marche.resultat();
            pos = { s: { cp: r === '1-0' ? 10000 : r === '0-1' ? -10000 : 0 }, fin: r };
          } else {
            const trait = marche.trait();
            // l'analyse unique de la position (la même que les meilleurs coups et le coach), puis le coup joué
            const A = window.App, cs = rec.coups.slice(0, k);
            const r = await A.analyser(v, rec.fen0, cs, 3, { role: 'analyse' });
            if (ses !== this.session) return;
            if (!r) { pos = null; }
            else if (!r.lignes.length) { pos = { s: { cp: 0 }, m: null }; }
            else {
              const versBlanc = (s) => (trait === 'w' ? s : A.inverser(s));
              let lj = null;
              if (k < N) { lj = await A.evalCoup(v, rec.fen0, cs, rec.coups[k], { role: 'analyse' }); if (ses !== this.session) return; }
              pos = {
                s: versBlanc(r.lignes[0].score),
                m: r.lignes[0].pv[0],
                pv: (r.lignes[0].pv || []).slice(0, 12),
                s2: r.lignes[1] ? versBlanc(r.lignes[1].score) : null,
                p: r.lignes[0].profondeur,
                sj: lj ? versBlanc(lj.score) : null,
                pvj: lj ? lj.pv.slice(0, 10) : null
              };
            }
          }
          if (!pos) return;
          rec.analyse.positions[k] = pos;
          this.calculer();
          this.majProgression();
          if (k === this.n || k === this.n - 1 || k === N) this.afficher();
          else { this.dessinerGraphe(); this.resume(); }
        }
        this.calculer();
        window.App.sauverPartie(rec);
        this.majProgression();
        this.afficher();
      } catch (e) {
        console.error(e);
        $('#bilan-progression span').textContent = 'Analyse impossible : ' + e.message;
      } finally {
        marche.detruire();
      }
    },

    // Notes des coups et précision, à partir des positions déjà analysées.
    calculer() {
      const a = this.rec.analyse;
      const P = a.positions;
      const N = this.rec.coups.length;
      const premierNoir = this.rec.fen0.split(/\s+/)[1] === 'b';
      const ch = window.App.chances;
      a.marques = [];
      const accs = { w: [], b: [] };
      for (let i = 1; i <= N; i++) {
        const av = P[i - 1], ap = P[i];
        if (!av || !ap) { a.marques.push(null); continue; }
        const camp = ((i - 1) % 2 === 0) !== premierNoir ? 'w' : 'b';
        const vu = (s) => (camp === 'w' ? ch(s) : 100 - ch(s));
        // le coup joué est chiffré dans la position d'avant (même calcul que les meilleurs coups et le coach)
        const wAvant = vu(av.s), wApres = vu(av.sj != null && !ap.fin ? av.sj : ap.s);
        const perte = Math.max(0, wAvant - wApres);
        const joue = this.rec.coups[i - 1];
        let classe;
        if (joue === av.m || (ap.fin && ap.fin !== '1/2-1/2' && wApres >= 99)) {
          classe = 'meilleur';
          if (av.s2 && wAvant - vu(av.s2) >= 20 && wAvant < 97 && wAvant > 4) classe = 'unique';
        } else if (perte < 2) classe = 'excellent';
        else if (perte < 5) classe = 'bon';
        else if (perte < 10) classe = 'imprecision';
        else if (perte < 20) classe = 'erreur';
        else classe = 'gaffe';
        const acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * perte) - 3.1669));
        accs[camp].push(acc);
        a.marques.push({ classe, symbole: CLASSES[classe].symbole, perte, camp });
      }
      const prec = (l) => {
        if (!l.length) return null;
        const moy = l.reduce((x, y) => x + y, 0) / l.length;
        const harm = l.length / l.reduce((x, y) => x + 1 / Math.max(1, y), 0);
        return (moy + harm) / 2;
      };
      a.precision = { w: prec(accs.w), b: prec(accs.b) };
    },

    majProgression() {
      const a = this.rec.analyse;
      const total = a.positions.length;
      const faits = a.positions.filter(Boolean).length;
      const el = $('#bilan-progression');
      el.querySelector('.progression-barre').style.width = (100 * faits / total) + '%';
      const niv = (NIVEAUX[a.niveau] || NIVEAUX.normal).nom;
      const moteurNom = 'Stockfish 19';
      el.querySelector('span').textContent = faits < total
        ? 'Analyse ' + niv + ' par ' + moteurNom + ' : ' + faits + ' / ' + total + ' positions…'
        : 'Analyse ' + niv + ' par ' + moteurNom + ' terminée.';
      el.classList.toggle('finie', faits >= total);
      $('#btn-bilan-profond').style.display = 'none'; // une seule analyse, déjà la plus précise
    },

    // ---------- affichage ----------
    // le coach explique le coup qu'on regarde : la position d'avant, comparée au coup joué
    coach() {
      if (!this.partie || !this.rec) return;
      const n = this.n;
      const k = n > 0 ? n - 1 : 0;
      const P = this.rec.analyse && this.rec.analyse.positions;
      const av = P && P[k], ici = P && P[n];
      if (!av || !av.m || (n > 0 && !ici)) { window.App.bulle('Le bilan analyse encore ce coup : réessaie dans un instant.'); return; }
      const joue = n > 0 ? this.rec.coups[n - 1] : null;
      const trait = window.Regles.lireFen(this.partie.fens[k]).trait;
      const vu = (s) => (trait === 'w' ? s : window.App.inverser(s)); // score des blancs -> score du camp au trait
      // les coups et les notes du BILAN lui-même : le coach ne le contredit jamais
      const lignes = [{ score: vu(av.s), pv: (av.pv && av.pv.length ? av.pv : [av.m]) }];
      if (joue && joue !== av.m) lignes.push({ score: vu(ici.s), pv: [joue].concat(ici.pv || (ici.m ? [ici.m] : [])), joue: true });
      else if (joue) lignes[0].joue = true;
      window.Coach.ouvrir({
        variante: this.v, fen0: this.rec.fen0, coups: this.rec.coups.slice(0, k), joue, source: 'bilan' + (this.rec.analyse.niveau || ''),
        // l'analyse unique de la position + le coup joué chiffré au même réglage : mêmes chiffres que le bilan
        lignes: async () => {
          const A = window.App, cs = this.rec.coups.slice(0, k);
          const r = await A.analyser(this.v, this.rec.fen0, cs, 3, { role: 'coach' });
          if (!r || !r.lignes.length) return lignes;
          const ls = r.lignes.map((l) => Object.assign({}, l));
          if (joue) {
            const i = ls.findIndex((l) => l.pv[0] === joue);
            if (i >= 0) ls[i].joue = true;
            else { const lj = await A.evalCoup(this.v, this.rec.fen0, cs, joue, { role: 'coach' }); if (lj) ls.push(Object.assign({}, lj, { joue: true, hors: true })); }
          }
          return ls;
        },
        conteneur: $('#ecran-bilan .panneau-bilan'), plateau: this.plateau,
        restaurer: () => { this.afficher(); }
      });
    },

    aller(n) {
      if (window.Coach && window.Coach.ouvert()) window.Coach.fermer(true);
      this.plateau.effacerReperes();
      if (!this.partie) return;
      this.n = Math.max(0, Math.min(this.partie.coups.length, n));
      this.afficher(true);
    },

    afficher(animer) {
      if (!this.partie || !this.rec || !this.rec.analyse) return;
      if (window.Coach && window.Coach.ouvert()) return;
      const p = this.partie, n = this.n, a = this.rec.analyse;
      const pos = window.Regles.lireFen(p.fens[n]);
      // roi en échec : on regarde la position via une partie temporaire
      let echec = null;
      try {
        const tmp = new window.Regles.Partie(this.v, p.fen0, p.coups.slice(0, n));
        echec = window.App.caseRoiEnEchec(pos, tmp);
        tmp.detruire();
      } catch (e) { /* rien */ }
      this.plateau.afficher(pos, { variante: this.v, dernier: window.App.dernierCoupCases(p.coups[n - 1]), echec, animer: !!animer });
      // flèches : meilleur coup qui était possible
      const fl = [];
      const m = a.marques[n - 1];
      const av = a.positions[n - 1];
      if (n > 0 && m && av && av.m && av.m !== p.coups[n - 1] && ['imprecision', 'erreur', 'gaffe', 'bon'].includes(m.classe)) {
        const d = window.Regles.decouper(av.m);
        if (d) fl.push({ de: d.de, vers: d.vers, couleur: 'rgba(110,200,90,0.85)' });
      }
      if (!this.montrerConseils()) this.plateau.flechesAfficher(fl);
      // barre
      const ici = a.positions[n];
      const barre = $('#barre-bilan');
      window.App.majBarre(barre, ici ? ici.s : null, this.plateau.retourne);
      if (ici && ici.fin) barre.querySelector('.barre-texte').textContent = ici.fin === '1/2-1/2' ? '½' : ici.fin;
      barre.classList.toggle('attente', !ici);
      // liste des coups
      window.App.remplirListeCoups($('#coups-bilan'), p, n, a.marques, (k) => this.aller(k));
      this.commentaire();
      this.resume();
      this.dessinerGraphe();
    },

    commentaire() {
      const el = $('#bilan-commentaire');
      const p = this.partie, n = this.n, a = this.rec.analyse;
      el.innerHTML = '';
      const ici = a.positions[n];
      const titre = document.createElement('div'); titre.className = 'com-titre';
      const texte = document.createElement('div'); texte.className = 'com-texte';
      el.append(titre, texte);
      const ts = window.App.texteScore;
      if (n === 0) {
        titre.textContent = 'Position de départ';
        texte.textContent = ici ? 'Évaluation : ' + ts(ici.s) + '. Avance avec ▶ ou les flèches du clavier.' : 'Analyse en cours…';
        return;
      }
      const m = a.marques[n - 1];
      const av = a.positions[n - 1];
      const premierNoir = this.rec.fen0.split(/\s+/)[1] === 'b';
      const camp = ((n - 1) % 2 === 0) !== premierNoir ? 'w' : 'b';
      const num = Math.floor((n - 1 + (premierNoir ? 1 : 0)) / 2) + (+(this.rec.fen0.split(/\s+/).pop()) || 1);
      const san = num + (camp === 'w' ? '. ' : '… ') + p.sans[n - 1];
      if (!m) {
        titre.textContent = san;
        texte.textContent = 'Analyse en cours…';
        return;
      }
      const c = CLASSES[m.classe];
      titre.innerHTML = '<span class="pastille"></span><span class="t"></span>';
      titre.querySelector('.pastille').textContent = c.symbole;
      titre.querySelector('.pastille').style.background = c.couleur;
      titre.querySelector('.t').textContent = san + ' : ' + c.nom.toLowerCase();
      let t = '';
      const qui = this.nomCamp(camp);
      if (ici.fin) t = ici.fin === '1/2-1/2' ? 'La partie se termine par une nulle. ' : 'Ce coup termine la partie. ';
      else t = 'Évaluation après le coup : ' + ts(ici.s) + '. ';
      if (m.classe === 'unique') t += 'C’était le seul coup qui garde la position : bravo à ' + qui + '.';
      else if (m.classe === 'meilleur') t += 'C’est le coup que le moteur aurait joué.';
      else if (av && av.m) {
        const meilleurSan = p.suiteSan(n - 1, [av.m], 1)[0] || av.m;
        if (m.classe === 'excellent') t += 'Presque aussi bon que le meilleur coup (' + meilleurSan + ').';
        else {
          t += 'Le meilleur était ' + meilleurSan + ' (' + ts(av.s) + ').';
          if (m.classe !== 'bon') t += ' Chances de gain perdues : ' + Math.round(m.perte) + ' %.';
          const suite = p.suiteSan(n - 1, av.pv || [], 6);
          if (suite.length > 1) {
            const s = document.createElement('div'); s.className = 'com-suite';
            s.textContent = 'Suite conseillée : ' + suite.join(' ');
            el.appendChild(s);
          }
        }
      }
      texte.textContent = t;
    },

    nomCamp(camp) {
      const r = this.rec;
      return camp === 'w' ? r.blancs.replace(/ \(.*$/, '') : r.noirs.replace(/ \(.*$/, '');
    },

    // Résumé : précision, puis les catégories de coups sur 2 colonnes (tout tient sans défiler).
    // Les moments clés sont dans leur propre onglet.
    resume() {
      if (this.onglet !== 'resume' && this.onglet !== 'moments') return;
      const a = this.rec.analyse;
      const fmt = (x) => (x == null ? '…' : Math.round(x) + ' %');
      if (this.onglet === 'resume') {
        const el = $('#bilan-resume');
        el.innerHTML = '';
        const pr = document.createElement('div'); pr.className = 'resume-precision';
        // mêmes couleurs que les chiffres dessous : clair = blancs, sombre = noirs
        pr.innerHTML = '<span>Précision</span><b class="camp-b nb-b"></b><b class="camp-n nb-n"></b>';
        pr.querySelector('.camp-b').textContent = '○ ' + this.nomCamp('w') + ' ' + fmt(a.precision && a.precision.w);
        pr.querySelector('.camp-n').textContent = '● ' + this.nomCamp('b') + ' ' + fmt(a.precision && a.precision.b);
        el.appendChild(pr);
        const compte = { w: {}, b: {} };
        for (const m of a.marques) if (m) compte[m.camp][m.classe] = (compte[m.camp][m.classe] || 0) + 1;
        const g = document.createElement('div'); g.className = 'resume-grille';
        for (const k of ORDRE) {
          const c = document.createElement('div'); c.className = 'resume-case';
          c.title = CLASSES[k].nom + ' : ' + (compte.w[k] || 0) + ' pour ' + this.nomCamp('w') + ', ' + (compte.b[k] || 0) + ' pour ' + this.nomCamp('b');
          c.innerHTML = '<span class="pastille"></span><span class="resume-nom"></span><span class="nb-b"></span><span class="nb-n"></span>';
          const pa = c.querySelector('.pastille');
          pa.textContent = CLASSES[k].symbole; pa.style.background = CLASSES[k].couleur;
          c.querySelector('.resume-nom').textContent = CLASSES[k].nom;
          c.querySelector('.nb-b').textContent = compte.w[k] || 0;
          c.querySelector('.nb-n').textContent = compte.b[k] || 0;
          g.appendChild(c);
        }
        el.appendChild(g);
        return;
      }
      // moments clés
      const el = $('#bilan-moments');
      el.innerHTML = '';
      const cles = [];
      a.marques.forEach((m, i) => { if (m && (m.classe === 'gaffe' || m.classe === 'erreur' || m.classe === 'unique')) cles.push(i + 1); });
      const h = document.createElement('h3'); h.textContent = cles.length ? 'Moments clés (clique pour voir)' : 'Moments clés';
      el.appendChild(h);
      const box = document.createElement('div'); box.className = 'moments';
      if (!cles.length) {
        const p = document.createElement('p'); p.className = 'petit-gris';
        p.textContent = a.positions.every(Boolean) ? 'Aucune erreur ni gaffe dans cette partie.' : 'En attente de l’analyse…';
        box.appendChild(p);
      }
      for (const k of cles.slice(0, 12)) {
        const m = a.marques[k - 1];
        const b = document.createElement('button'); b.className = 'moment';
        b.style.borderColor = CLASSES[m.classe].couleur;
        b.textContent = CLASSES[m.classe].symbole + ' ' + this.partie.sans[k - 1] + ' (' + this.nomCamp(m.camp) + ')';
        b.addEventListener('click', () => { this.choisirOnglet('coups'); this.aller(k); });
        box.appendChild(b);
      }
      el.appendChild(box);
    },

    dessinerGraphe() {
      const cv = $('#graphe-bilan');
      if (!cv || !this.rec || !this.rec.analyse || !this.partie) return;
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      const g = cv.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = r.width, H = r.height;
      const a = this.rec.analyse, N = this.partie.coups.length;
      g.fillStyle = '#2c2a28'; g.fillRect(0, 0, W, H);
      const X = (i) => (N ? (i / N) * W : 0);
      const Y = (p) => H - (p / 100) * H;
      g.beginPath(); g.moveTo(0, H);
      let dernier = 0;
      for (let i = 0; i <= N; i++) {
        const pos = a.positions[i];
        if (!pos) break;
        g.lineTo(X(i), Y(window.App.chances(pos.s)));
        dernier = i;
      }
      g.lineTo(X(dernier), H); g.closePath();
      g.fillStyle = '#ecebe6'; g.fill();
      g.strokeStyle = 'rgba(130,130,130,0.7)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
      // points sur les fautes
      a.marques.forEach((m, k) => {
        if (!m || !['imprecision', 'erreur', 'gaffe'].includes(m.classe)) return;
        const pos = a.positions[k + 1];
        if (!pos) return;
        g.fillStyle = CLASSES[m.classe].couleur;
        g.beginPath(); g.arc(X(k + 1), Y(window.App.chances(pos.s)), 4.5, 0, Math.PI * 2); g.fill();
      });
      // coup affiché
      g.strokeStyle = '#4aa3ff'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(X(this.n), 0); g.lineTo(X(this.n), H); g.stroke();
    },

    // ---------- les 3 meilleurs coups de la position regardée ----------
    conseils: false,
    basculerConseils(oui) {
      this.conseils = oui;
      $('#btn-bilan-conseils').classList.toggle('actif', oui);
      this.afficher();
    },
    montrerConseils() {
      const boite = $('#bilan-conseils'), liste = $('#bilan-conseils-liste');
      boite.style.display = this.conseils ? '' : 'none';
      $('#ecran-bilan .panneau-bilan').classList.toggle('avec-conseils', this.conseils);
      if (!this.conseils || !this.partie) return false;
      const n = this.n, fen = this.partie.fens[n];
      const A = window.App;
      const dessiner = (res) => {
        if (!this.conseils || !this.partie || this.partie.fens[this.n] !== fen) return;
        if (window.Coach && window.Coach.ouvert()) return;
        liste.innerHTML = '';
        if (!res) { liste.innerHTML = '<div class="petit-gris">Calcul impossible pour l’instant.</div>'; this.plateau.flechesAfficher([]); return; }
        if (!res.lignes.length) { liste.innerHTML = '<div class="petit-gris">Partie terminée : plus aucun coup.</div>'; this.plateau.flechesAfficher([]); return; }
        const rangs = A.rangsEgaux(res.lignes), fl = [];
        res.lignes.forEach((l, i) => {
          const d = window.Regles.decouper(l.pv[0]);
          if (d) fl.push({ de: d.de, vers: d.vers, couleur: A.couleursConseils[i], etiquette: String(rangs[i]) });
          const suite = this.partie.suiteSan(n, l.pv, 5);
          const ligne = document.createElement('div');
          ligne.className = 'conseil';
          ligne.innerHTML = '<span class="conseil-num"></span><b></b><span class="conseil-score"></span><span class="conseil-suite"></span>';
          ligne.querySelector('.conseil-num').textContent = rangs[i];
          ligne.querySelector('.conseil-num').style.background = A.couleursConseils[i];
          ligne.querySelector('b').textContent = suite[0] || l.pv[0];
          ligne.querySelector('.conseil-score').textContent = A.texteScore(res.trait === 'w' ? l.score : A.inverser(l.score));
          ligne.querySelector('.conseil-suite').textContent = suite.slice(1).join(' ');
          liste.appendChild(ligne);
        });
        this.plateau.flechesAfficher(fl.reverse());
      };
      if (this.consFen === fen && this.consRes !== undefined) { dessiner(this.consRes); return true; }
      if (this.consFen === fen) return true; // calcul déjà en cours
      this.consFen = fen; this.consRes = undefined;
      liste.innerHTML = '<div class="petit-gris">Calcul des 3 meilleurs coups…</div>';
      this.plateau.flechesAfficher([]);
      A.troisMeilleurs(this.v, this.rec.fen0, this.rec.coups.slice(0, n), (lignes) => {
        if (this.consFen !== fen || this.consRes !== undefined) return;
        const p = lignes && lignes[0] ? lignes[0].profondeur : 0;
        liste.innerHTML = '<div class="petit-gris">Calcul des 3 meilleurs coups… profondeur ' + p + ' / ' + A.profConseils() + '</div>';
      }).catch(() => null).then((res) => {
        if (this.consFen !== fen) return;
        this.consRes = res;
        if (!res) this.consFen = null; // on réessaiera
        dessiner(res);
      });
      return true;
    },

    touche(e) {
      if (!this.partie) return;
      const N = this.partie.coups.length;
      if (e.key === 'ArrowLeft') { this.aller(this.n - 1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { this.aller(this.n + 1); e.preventDefault(); }
      else if (e.key === 'ArrowUp' || e.key === 'Home') { this.aller(0); e.preventDefault(); }
      else if (e.key === 'ArrowDown' || e.key === 'End') { this.aller(N); e.preventDefault(); }
      else if (e.key === 'f' || e.key === 'F') $('#btn-bilan-retourner').click();
      else if (e.code === window.App.options.touche.code && !e.repeat) { e.preventDefault(); this.basculerConseils(!this.conseils); }
    }
  };

  window.Bilan = B;
})();
