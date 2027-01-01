/* Bots créés : pour chaque coup, le moteur (pleine force) trouve les meilleurs coups dans l'ordre ;
   le bot joue le 1er, le 2e, le 3e… selon les pourcentages qu'on a choisis. */
(function () {
  'use strict';

  const CLE = 'echecs.bots';
  const MAX_RANGS = 10;
  const $ = (s) => document.querySelector(s);
  function el(tag, cls, texte) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte != null) e.textContent = texte;
    return e;
  }
  const copie = (o) => JSON.parse(JSON.stringify(o));
  function lire() { try { const l = JSON.parse(localStorage.getItem(CLE) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function ecrire(l) { localStorage.setItem(CLE, JSON.stringify(l)); }
  const rangTexte = (i) => (i === 0 ? '1er meilleur coup' : (i + 1) + 'e meilleur coup');
  // Elo → réglages (estimation) : plus l'Elo est haut, plus le bot joue le 1er coup, sur moins de coups,
  // et moins il a le droit de perdre en un coup.
  function reglagesElo(elo) {
    elo = Math.max(300, Math.min(3000, elo));
    const f = (elo - 300) / 2700;
    const meilleur = Math.round(25 + 72 * Math.pow(f, 0.9));
    const n = elo >= 2600 ? 2 : elo >= 2200 ? 3 : elo >= 1800 ? 4 : elo >= 1400 ? 6 : elo >= 1000 ? 8 : 10;
    const reste = 100 - meilleur, poids = [];
    for (let i = 1; i < n; i++) poids.push(n - i);
    const tot = poids.reduce((a, b) => a + b, 0) || 1;
    const rangs = [meilleur].concat(poids.map((x) => Math.round(reste * x / tot)));
    rangs[n > 1 ? 1 : 0] += 100 - rangs.reduce((a, b) => a + b, 0);
    const perte = elo >= 2600 ? 0.3 : elo >= 2200 ? 0.5 : elo >= 1800 ? 1 : elo >= 1400 ? 2 : elo >= 1000 ? 3.5 : null;
    return { rangs, perte };
  }

  /* Adversaires spéciaux du mode Spectacle (débloqués dans les coffres). Ils jouent aux mêmes échecs que toi, sans aucun
     avantage : le moteur range les coups, et chacun choisit selon son caractère parmi ceux qui ne perdent pas plus de
     « perte » pions. goût(c) : note du coup { p pièce, prise, echec, avance, centre, versRoi, recul, cote }, plus haut = préféré ;
     elo(n) : sa force après n coups de la partie ; rang(n) : le rang du coup qu'il joue. */
  const SP = (id, sym, nom, r, niveau, info, o) => Object.assign({ c: 1, id, sym, nom, r, niveau, info }, o);
  const SPECIAUX = [
    SP('glouton', '🍔', 'Le Glouton', 0, 'facile', 'Il prend tout ce qui passe, même quand c’est un piège.', { perte: 3, gout: (c) => c.prise * 2 + 0.5 }),
    SP('berger', '🐑', 'Le Berger', 0, 'facile', 'Il adore ses pions et les fait avancer en troupeau.', { perte: 2.5, gout: (c) => (c.p === 'p' ? 3 : 0) }),
    SP('dormeur', '😴', 'Le Dormeur', 0, 'facile', 'Il joue un peu n’importe quoi : un coup brillant, puis un coup de sieste.', { perte: 4, gout: () => 0 }),
    SP('tortue', '🐢', 'La Tortue', 0, 'moyen', 'Elle reste chez elle et attend que tu te découvres.', { perte: 0.6, gout: (c) => -c.avance * 1.5 - c.prise * 0.3 - (c.p === 'r' || c.p === 'k' ? 1.5 : 0) }),
    SP('cavalier', '🐴', 'Le Cavalier fou', 1, 'moyen', 'Ses deux cavaliers sont partout. Attention aux fourchettes.', { perte: 1.3, gout: (c) => (c.p === 'n' ? 3 : 0) + c.centre }),
    SP('viking', '🪓', 'Le Viking', 1, 'moyen', 'Il fonce sur ton roi et donne échec dès qu’il peut.', { perte: 1.4, gout: (c) => c.echec * 4 + c.versRoi * 2 + c.prise * 0.5 }),
    SP('jongleur', '🤹', 'Le Jongleur', 1, 'moyen', 'Un coup sur deux est le meilleur possible. L’autre, beaucoup moins.', { rang: (n) => (Math.floor(n / 2) % 2 ? 5 : 0), perte: 3 }),
    SP('dame', '👸', 'La Reine rouge', 1, 'moyen', 'Sa dame sort tôt et ne rentre jamais. À toi de la chasser.', { perte: 1.2, gout: (c) => (c.p === 'q' ? 3 : 0) + c.echec }),
    SP('glacon', '🧊', 'Le Bonhomme de neige', 1, 'moyen', 'Terrible au début, il fond un peu à chaque coup.', { elo: (n) => 2700 - n * 24 }),
    SP('vampire', '🧛', 'Le Vampire', 2, 'fort', 'Faible au réveil, il gagne en force toute la nuit. Finis vite !', { elo: (n) => 1400 + n * 24 }),
    SP('pieuvre', '🐙', 'La Pieuvre', 2, 'fort', 'Elle t’étouffe : chaque coup prend un peu plus le centre.', { perte: 0.45, gout: (c) => c.centre * 2 + c.avance }),
    SP('renard', '🦊', 'Le Renard', 2, 'fort', 'Jamais le meilleur coup, toujours le deuxième. Et c’est souvent assez.', { rang: () => 1, perte: 0.8 }),
    SP('dragon', '🐉', 'Le Dragon', 3, 'très fort', 'Presque parfait, et toujours le coup le plus violent.', { perte: 0.2, gout: (c) => c.echec * 3 + c.prise + c.versRoi }),
    SP('ombre', '👤', 'Ton Ombre', 3, 'un peu plus fort que toi', 'Elle a exactement ta cote contre Rival, plus 150.', { elo: () => { let a = {}; try { a = JSON.parse(localStorage.getItem('echecs.affront') || '{}') || {}; } catch (e) { /* rien */ } return (a.elo || 1200) + 150; } }),
    SP('faucheuse', '💀', 'La Faucheuse', 3, 'presque imbattable', 'Le dernier adversaire. Elle n’est jamais pressée.', { elo: () => 3000 })
  ];
  const lireSp = () => { try { return JSON.parse(localStorage.getItem('echecs.spectacle') || '{}') || {}; } catch (e) { return {}; } };
  const possede = (id) => !!(lireSp().coll || {})['a' + id];
  // le coup que joue un adversaire à caractère, parmi les coups rangés par le moteur : [{ coup, v (centipions), ...traits }]
  function choisirSpecial(b, l, n) {
    const ok = l.filter((x, i) => !i || x.v >= l[0].v - (b.perte != null ? b.perte : 99) * 100);
    if (l[0].v > 9e5) return l[0].coup; // un mat forcé ne se refuse pas
    if (b.rang) return ok[Math.min(b.rang(n), ok.length - 1)].coup;
    // le caractère d'abord, puis la valeur du coup, avec un peu de hasard pour ne jamais refaire la même partie
    let m = null;
    for (const x of ok) { const s = b.gout(x) - (l[0].v - x.v) / 120 + Math.random() * 1.1; if (!m || s > m[0]) m = [s, x.coup]; }
    return m[1];
  }

  // force estimée (Elo) d'un bot, pour savoir si c'est un vrai adversaire : celle d'un caractère, sinon d'après ses pourcentages
  const moyRang = (r) => { const t = r.reduce((a, x) => a + (+x || 0), 0); return t ? r.reduce((a, x, i) => a + i * (+x || 0), 0) / t : 0; };
  function force(b, cote) {
    if (b.niveau) return b.id === 'ombre' ? cote + 150 : { facile: 800, moyen: 1300, fort: 1900, 'très fort': 2400 }[b.niveau] || 3000;
    const m = moyRang(b.rangs || [100]); let e = 300; while (e < 3000 && moyRang(reglagesElo(e).rangs) > m) e += 50;
    return e;
  }

  const Bots = {
    force,
    SPECIAUX, possede, choisirSpecial,
    speciaux: () => SPECIAUX.filter((x) => possede(x.id)),
    MAX_RANGS,
    liste: lire,
    trouver(id) { const sp = SPECIAUX.find((x) => 'sp-' + x.id === id); if (sp) return possede(sp.id) ? sp : null; const b = lire().find((x) => x.id === id); return b ? copie(b) : null; },
    enregistrer(b) {
      const l = lire();
      const i = l.findIndex((x) => x.id === b.id);
      if (i >= 0) l[i] = copie(b); else l.push(copie(b));
      ecrire(l);
    },
    supprimer(id) { ecrire(lire().filter((x) => x.id !== id)); },
    reglagesElo,
    total(b) { return b.rangs.reduce((t, x) => t + (+x || 0), 0); },
    // résumé court, ex. « ≈ 1500 Elo · 70 % / 20 % / 10 % · perte max 2 pions »
    resume(b) {
      return (b.elo ? '≈ ' + b.elo + ' Elo · ' : '') + (b.rangs.filter((x) => x > 0).length ? b.rangs.map((x) => x + ' %').join(' / ') : 'aucun coup') +
        (b.perte != null ? ' · perte max ' + String(b.perte).replace('.', ',') + ' pion' + (b.perte >= 2 ? 's' : '') : '');
    },
    // choisit un rang (0 = meilleur) selon les pourcentages, parmi les « n » coups disponibles
    tirer(rangs, n) {
      const poids = rangs.slice(0, n).map((x) => Math.max(0, +x || 0));
      const tot = poids.reduce((a, b) => a + b, 0);
      if (!tot) return 0;
      let r = Math.random() * tot;
      for (let i = 0; i < poids.length; i++) { r -= poids[i]; if (r < 0) return i; }
      return poids.length - 1;
    }
  };

  // =====================================================================
  //  ÉDITEUR DE BOTS
  // =====================================================================
  const E = {
    bot: null,
    init() {
      $('#bo-nouveau').addEventListener('click', () => this.nouveau());
      $('#bo-nom').addEventListener('input', () => { if (!this.bot) return; this.bot.nom = $('#bo-nom').value.trim() || 'Sans nom'; this.sauver(); this.liste(); $('#bo-titre').textContent = this.bot.nom; });
      $('#bo-elo').addEventListener('change', () => {
        const b = this.bot; if (!b) return;
        const n = parseInt($('#bo-elo').value.replace(/[^\d]/g, ''), 10);
        if (isNaN(n)) { b.elo = null; this.sauver(); return; }
        b.elo = Math.max(300, Math.min(3000, n));
        const r = reglagesElo(b.elo);
        b.rangs = r.rangs; b.perte = r.perte;
        this.sauver(); this.remplir();
        window.App.bulle('Pourcentages et perte max réglés pour ≈ ' + b.elo + ' Elo. Tu peux encore tout modifier.');
      });
      $('#bo-perte').addEventListener('change', () => {
        const b = this.bot; if (!b) return;
        const n = parseFloat($('#bo-perte').value.replace(',', '.'));
        b.perte = isNaN(n) || n < 0 ? null : Math.min(50, Math.round(n * 10) / 10);
        b.elo = null; // réglé à la main : ce n'est plus l'Elo calculé
        this.sauver(); this.remplir();
      });
      $('#bo-ajouter').addEventListener('click', () => {
        if (!this.bot || this.bot.rangs.length >= MAX_RANGS) return;
        this.bot.rangs.push(0); this.sauver(); this.remplir();
      });
      $('#bo-retirer').addEventListener('click', () => {
        if (!this.bot || this.bot.rangs.length <= 1) return;
        this.bot.rangs.pop(); this.sauver(); this.remplir();
      });
      $('#bo-repartir').addEventListener('click', () => {
        const b = this.bot; if (!b) return;
        const tot = Bots.total(b);
        if (!tot) { b.rangs = b.rangs.map((x, i) => (i === 0 ? 100 : 0)); }
        else {
          b.rangs = b.rangs.map((x) => Math.round((+x || 0) * 100 / tot));
          const ecart = 100 - Bots.total(b);
          const i = b.rangs.indexOf(Math.max(...b.rangs));
          b.rangs[i] += ecart;
        }
        this.sauver(); this.remplir();
      });
      $('#bo-jouer').addEventListener('click', () => { if (this.bot) window.App.jouerContre(this.bot.id); });
      $('#bo-supprimer').addEventListener('click', () => {
        const b = this.bot; if (!b) return;
        window.App.modale('<h2>Supprimer « ' + b.nom.replace(/</g, '') + ' » ?</h2>', [
          { texte: 'Supprimer', classe: 'danger', action: () => { Bots.supprimer(b.id); const l = Bots.liste(); this.bot = l.length ? l[0] : null; this.liste(); this.remplir(); } },
          { texte: 'Annuler' }
        ]);
      });
    },
    ouvrir() {
      const l = Bots.liste();
      const garde = this.bot && Bots.trouver(this.bot.id);
      this.bot = garde || l[0] || null;
      if (!this.bot) this.nouveau(true); else { this.liste(); this.remplir(); }
    },
    nouveau(silence) {
      const noms = new Set(Bots.liste().map((x) => x.nom));
      let i = 1;
      while (noms.has('Bot ' + i)) i++;
      this.bot = { id: 'b' + Date.now().toString(36), nom: 'Bot ' + i, rangs: [70, 20, 10] };
      this.sauver(); this.liste(); this.remplir();
      if (!silence) window.App.bulle('Nouveau bot : règle ses pourcentages.');
    },
    sauver() { if (this.bot) Bots.enregistrer(this.bot); },
    liste() {
      const box = $('#bo-liste');
      box.innerHTML = '';
      for (const b of Bots.liste()) {
        const x = el('button', 'ps-carte' + (this.bot && b.id === this.bot.id ? ' choisie' : ''));
        x.append(el('span', 'ca-icone', '🤖'), el('span', null, b.nom));
        x.addEventListener('click', () => { this.bot = copie(b); this.liste(); this.remplir(); });
        box.appendChild(x);
      }
    },
    remplir() {
      const b = this.bot;
      $('#bo-editeur').style.display = b ? '' : 'none';
      if (!b) return;
      $('#bo-titre').textContent = b.nom;
      $('#bo-nom').value = b.nom;
      $('#bo-elo').value = b.elo || '';
      $('#bo-perte').value = b.perte != null ? String(b.perte).replace('.', ',') : '';
      const box = $('#bo-rangs');
      box.innerHTML = '';
      b.rangs.forEach((v, i) => {
        const ligne = el('div', 'bo-rang');
        const input = document.createElement('input');
        input.type = 'text'; input.inputMode = 'numeric'; input.value = v;
        input.addEventListener('input', () => {
          const n = parseInt(input.value.replace(/[^\d]/g, ''), 10);
          b.rangs[i] = isNaN(n) ? 0 : Math.min(100, n);
          if (b.elo) { b.elo = null; $('#bo-elo').value = ''; }
          this.sauver(); this.majTotal();
        });
        input.addEventListener('change', () => { input.value = b.rangs[i]; });
        const barre = el('div', 'bo-barre'); const plein = el('div', 'bo-plein'); barre.appendChild(plein);
        ligne.append(el('span', 'bo-libelle', rangTexte(i)), input, el('span', null, '%'), barre);
        box.appendChild(ligne);
      });
      $('#bo-ajouter').disabled = b.rangs.length >= MAX_RANGS;
      $('#bo-retirer').disabled = b.rangs.length <= 1;
      this.majTotal();
    },
    majTotal() {
      const b = this.bot;
      const tot = Bots.total(b);
      const t = $('#bo-total');
      t.textContent = 'Total : ' + tot + ' %' + (tot === 100 ? ' ✔' : ' — il faut 100 %');
      t.classList.toggle('faux', tot !== 100);
      document.querySelectorAll('#bo-rangs .bo-plein').forEach((p, i) => { p.style.width = Math.min(100, b.rangs[i] || 0) + '%'; });
    }
  };

  window.Bots = Bots;
  window.EditeurBots = E;
})();
