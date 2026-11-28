/* Problèmes : des positions tirées de vraies erreurs, où il faut trouver toute la suite gagnante (3 à 7 coups).
   Chaque coup à trouver est le SEUL qui gagne (vérifié par Stockfish, voir outils/generer-problemes.js).
   Données : window.PROBLEMES = [{ f: fen avant l'erreur, e: erreur, s: 'coups de la solution', n, m: mat, d: difficulté }] */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const CLE = 'echecs.problemes';
  const NIVEAUX = [
    { id: 'difficile', nom: 'Difficile' },
    { id: 'tres', nom: 'Très difficile' },
    { id: 'extreme', nom: 'Extrême' }
  ];
  const CAMP = { w: 'blancs', b: 'noirs' };

  function lire() {
    try { const d = JSON.parse(localStorage.getItem(CLE) || 'null'); if (d && d.res) return d; } catch (e) { /* rien */ }
    return { niveau: 'difficile', res: {}, actuel: {} };
  }
  function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) { /* plein */ } }

  const P = {
    plateau: null,
    pb: null,        // problème affiché
    partie: null,
    k: 0,            // coups de la solution déjà joués
    etat: 'joue',    // joue | attente | fini
    aide: 0,         // indices demandés
    rate: false,     // un mauvais coup a été tenté
    minuteur: null,

    init() {
      this.plateau = new window.Plateau($('#plateau-probleme'), { surCoup: (uci) => this.surCoup(uci), reperes: true });
      this.plateau.bloquer();
      $('#pb-indice').addEventListener('click', () => this.indice());
      $('#pb-solution').addEventListener('click', () => this.solution());
      $('#pb-recommencer').addEventListener('click', () => this.charger(this.pb));
      $('#pb-suivant').addEventListener('click', () => this.aller(1));
      $('#pb-precedent').addEventListener('click', () => this.aller(-1));
      $('#pb-retourner').addEventListener('click', () => { this.plateau.retourner(!this.plateau.retourne); this.dessiner(false); });
      document.querySelectorAll('#pb-niveaux button').forEach((b) => b.addEventListener('click', () => {
        const d = lire(); d.niveau = b.dataset.niveau; ecrire(d);
        this.ouvrir();
      }));
    },

    liste(niveau) { return (window.PROBLEMES || []).filter((x) => x.niveau === niveau); },

    ouvrir() {
      const d = lire();
      const l = this.liste(d.niveau);
      window.App.ecran('problemes');
      if (!l.length) { $('#pb-consigne').textContent = 'Aucun problème dans ce niveau.'; return; }
      // on reprend où on en était, sinon au premier problème pas encore réussi
      let pb = l.find((x) => x.id === d.actuel[d.niveau]);
      if (!pb) pb = l.find((x) => d.res[x.id] !== 'ok') || l[0];
      this.charger(pb);
    },

    aller(sens) {
      const d = lire();
      const l = this.liste(d.niveau);
      let i = l.indexOf(this.pb) + sens;
      if (i < 0) i = l.length - 1;
      if (i >= l.length) i = 0;
      this.charger(l[i]);
    },

    charger(pb) {
      if (!pb) return;
      clearTimeout(this.minuteur);
      if (this.partie) this.partie.detruire();
      this.pb = pb;
      this.sol = pb.s.split(' ');
      this.k = 0; this.aide = 0; this.rate = false; this.etat = 'attente';
      const d = lire(); d.actuel[pb.niveau] = pb.id; ecrire(d);
      this.partie = new window.Regles.Partie(window.Config.variante(), pb.f, []);
      this.camp = this.partie.trait() === 'w' ? 'b' : 'w'; // celui qui résout : l'autre camp que celui qui se trompe
      this.plateau.retourner(this.camp === 'b');
      this.plateau.effacerFleches();
      this.dessiner(false);
      this.majTextes();
      this.message('');
      // l'erreur de l'adversaire est jouée sous tes yeux
      this.minuteur = setTimeout(() => {
        this.jouer(pb.e);
        this.etat = 'joue';
        this.autoriser();
        this.majTextes();
      }, 700);
    },

    jouer(uci) {
      const p = this.partie;
      const prise = this.plateau.position && this.estPrise(uci);
      if (!p.jouer(uci)) return false;
      if (p.echec()) window.Son.echec();
      else if (prise) window.Son.prise();
      else if (/^O-O/.test(p.sansEn[p.sansEn.length - 1] || '')) window.Son.roque();
      else window.Son.coup();
      this.dessiner(true);
      return true;
    },
    estPrise(uci) { const p = this.partie; try { return p.board.isCapture(uci); } catch (e) { return false; } },

    dessiner(animer) {
      const p = this.partie;
      const pos = window.Regles.lireFen(p.fen);
      const echec = window.App.caseRoiEnEchec(pos, p);
      this.plateau.afficher(pos, { variante: p.v, dernier: window.App.dernierCoupCases(p.coups[p.coups.length - 1]), echec, animer: !!animer });
    },

    autoriser() {
      if (this.etat !== 'joue') { this.plateau.bloquer(); return; }
      this.plateau.autoriser(this.partie.legaux(), this.camp);
    },

    surCoup(uci) {
      if (this.etat !== 'joue') return;
      const attendu = this.sol[this.k];
      const dernier = this.k === this.sol.length - 1;
      this.plateau.effacerFleches();
      if (uci === attendu || this.matAussi(uci, dernier)) {
        this.jouer(uci);
        this.k++;
        if (this.k >= this.sol.length) { this.reussi(); return; }
        this.message('✔ Bien joué ! Continue…', 'ok');
        this.etat = 'attente'; this.plateau.bloquer();
        this.minuteur = setTimeout(() => {
          this.jouer(this.sol[this.k]);
          this.k++;
          this.etat = 'joue';
          this.autoriser();
          this.majTextes();
        }, 550);
        this.majTextes();
        return;
      }
      // mauvais coup : on le montre, puis il est repris
      this.rate = true;
      this.noter('rate');
      this.etat = 'attente'; this.plateau.bloquer();
      const san = this.sanDe(uci);
      if (!this.jouer(uci)) { this.etat = 'joue'; this.autoriser(); return; }
      this.message('✘ ' + san + ' n’est pas le bon coup. Cherche encore : un seul coup gagne ici.', 'non');
      this.minuteur = setTimeout(() => {
        this.partie.annuler();
        this.dessiner(true);
        this.etat = 'joue';
        this.autoriser();
      }, 1100);
    },

    // au dernier coup, tout coup qui fait mat est accepté
    matAussi(uci, dernier) {
      if (!dernier || !this.pb.m) return false;
      const p = this.partie;
      if (!p.jouer(uci)) return false;
      const mat = p.finie() && p.echec();
      p.annuler();
      return mat;
    },

    sanDe(uci) {
      const p = this.partie;
      const s = p.suiteSan(p.coups.length, [uci], 1);
      return s[0] || uci;
    },

    reussi() {
      this.etat = 'fini';
      this.plateau.bloquer();
      const premier = !this.rate && !this.aide;
      if (premier) this.noter('ok', true); else this.noter('aide');
      if (premier) { window.Son.victoire(); this.plateau.feuDeJoie(); }
      else window.Son.fin();
      this.message(premier ? '🏆 Résolu du premier coup, sans aide !' : '✔ Résolu (avec ' + (this.rate ? 'des erreurs' : 'de l’aide') + ' : il comptera comme réussi quand tu le referas sans faute).', premier ? 'ok' : '');
      this.majTextes();
    },

    // Résultat gardé : 'ok' (résolu sans faute) n'est jamais effacé par un essai raté plus tard.
    noter(r, force) {
      const d = lire();
      const avant = d.res[this.pb.id];
      if (force || (avant !== 'ok' && !(avant === 'aide' && r === 'rate'))) d.res[this.pb.id] = r;
      ecrire(d);
    },

    indice() {
      if (this.etat !== 'joue') return;
      this.aide++;
      if (!this.rate) this.noter('aide');
      const dec = window.Regles.decouper(this.sol[this.k]);
      if (!dec) return;
      if (this.aide === 1) {
        // 1er indice : la pièce à jouer
        const pos = window.Regles.lireFen(this.partie.fen);
        const c = dec.de.charCodeAt(0) - 97, r = Number(dec.de.slice(1));
        const piece = pos.cases[pos.lignes - r] && pos.cases[pos.lignes - r][c];
        const NOMS = { k: 'le roi', q: 'la dame', r: 'une tour', b: 'un fou', n: 'un cavalier', p: 'un pion' };
        this.plateau.flechesAfficher([{ de: dec.de, vers: dec.de, couleur: 'rgba(240,197,65,0.9)' }]);
        this.message('💡 Joue ' + (piece ? NOMS[piece.l.toLowerCase()] || 'la pièce' : 'la pièce') + ' en ' + dec.de + '.', '');
      } else {
        this.plateau.flechesAfficher([{ de: dec.de, vers: dec.vers, couleur: 'rgba(240,197,65,0.9)' }]);
        this.message('💡 Le coup : ' + this.sanDe(this.sol[this.k]) + '.', '');
      }
      this.majTextes();
    },

    // Montre toute la fin de la solution, coup par coup.
    solution() {
      if (this.etat === 'fini' || !this.pb) return;
      clearTimeout(this.minuteur);
      if (this.etat === 'attente' && this.partie.coups.length && this.partie.coups[this.partie.coups.length - 1] !== (this.k ? this.sol[this.k - 1] : this.pb.e)) {
        this.partie.annuler(); // mauvais coup encore affiché
      }
      if (!this.partie.coups.length) this.jouer(this.pb.e);
      this.aide = Math.max(this.aide, 3);
      if (!this.rate) this.noter('aide');
      this.etat = 'attente';
      this.plateau.bloquer();
      this.plateau.effacerFleches();
      this.message('👁 Voici la solution…', '');
      const pas = () => {
        if (this.k >= this.sol.length) {
          this.etat = 'fini';
          this.message('👁 Solution complète : ' + this.texteSolution() + '. Ce problème reste à réussir sans aide.', '');
          this.majTextes();
          return;
        }
        this.jouer(this.sol[this.k]);
        this.k++;
        this.majTextes();
        this.minuteur = setTimeout(pas, 900);
      };
      this.minuteur = setTimeout(pas, 400);
    },

    texteSolution() {
      const p = new window.Regles.Partie(window.Config.variante(), this.pb.f, [this.pb.e]);
      const san = p.suiteSan(1, this.sol, this.sol.length);
      p.detruire();
      const blanc = this.camp === 'w';
      let n = Number(this.pb.f.split(' ')[5] || 1) + (blanc ? 1 : 0);
      const out = [];
      san.forEach((s, i) => {
        const auBlanc = (i % 2 === 0) === blanc;
        if (auBlanc) out.push(n + '. ' + s);
        else { out.push((i === 0 ? n + '… ' : '') + s); n++; }
      });
      return out.join(' ');
    },

    message(t, cls) {
      const m = $('#pb-message');
      m.textContent = t;
      m.className = 'pb-message' + (cls ? ' ' + cls : '');
    },

    majTextes() {
      const d = lire();
      const pb = this.pb;
      // niveaux
      document.querySelectorAll('#pb-niveaux button').forEach((b) => {
        const l = this.liste(b.dataset.niveau);
        const ok = l.filter((x) => d.res[x.id] === 'ok').length;
        b.classList.toggle('actif', b.dataset.niveau === d.niveau);
        b.querySelector('.pb-compte').textContent = ok + ' / ' + l.length;
      });
      if (!pb) return;
      const l = this.liste(pb.niveau);
      const nom = NIVEAUX.find((x) => x.id === pb.niveau).nom;
      const r = d.res[pb.id];
      $('#pb-titre').textContent = '🧩 Problème ' + (l.indexOf(pb) + 1) + ' / ' + l.length + ' · ' + nom + (r === 'ok' ? ' · ✔ déjà réussi' : '');
      const autre = this.camp === 'w' ? 'b' : 'w';
      const erreur = this.partie.coups.length ? this.partie.sans[0] : null;
      $('#pb-consigne').innerHTML = (erreur ? 'Les ' + CAMP[autre] + ' viennent de jouer <b>' + erreur + '</b>. ' : 'Regarde le coup des ' + CAMP[autre] + '… ')
        + 'Aux <b>' + CAMP[this.camp] + '</b> : ' + (pb.m ? '<b>mat en ' + pb.n + '</b>.' : 'trouve la suite gagnante en <b>' + pb.n + ' coups</b>.');
      // étapes : un rond par coup à trouver
      const et = $('#pb-etapes');
      et.innerHTML = '';
      const faits = Math.ceil(this.k / 2);
      for (let i = 0; i < pb.n; i++) {
        const s = document.createElement('span');
        s.className = 'pb-etape' + (i < faits ? ' fait' : i === faits && this.etat === 'joue' ? ' maintenant' : '');
        et.appendChild(s);
      }
      // coups déjà joués (en français)
      const p = this.partie;
      $('#pb-coups').textContent = p.coups.length > 1 ? 'Coups joués : ' + p.sans.slice(1).join(', ') : '';
      $('#pb-indice').disabled = this.etat !== 'joue';
      $('#pb-solution').disabled = this.etat === 'fini';
    },

    touche(e) {
      if (e.key === 'ArrowRight') this.aller(1);
      else if (e.key === 'ArrowLeft') this.aller(-1);
    }
  };

  window.Problemes = P;
})();
