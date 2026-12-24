'use strict';
/* Colosses — Survie : plus de boss. Des ennemis arrivent sans arrêt, et plus le temps passe, plus ils arrivent vite et
   nombreux (pas de vagues : une menace qui monte). Ils viennent tous t'attaquer, au contact ou à distance, et chacun a
   son attaque et sa façon d'être combattu. Score : le temps tenu.
   La chance compte le moins possible :
   • l'ordre des ennemis et leurs points d'arrivée sont les mêmes pour tout le monde ;
   • un nombre limité d'ennemis à la fois (3 au début, 11 au plus), qui s'écartent les uns des autres ;
   • un coup qui touche plusieurs ennemis au même instant fait de moins en moins mal à chacun
     (1er 100 %, 2e 69 %, 3e 53 %, 4e 43 %…) : les armes de zone ne balaient pas tout ;
   • les armes sont tirées au sort, mais la vie des ennemis suit leur force (un bon tirage ne rend pas la partie facile) ;
   • pas de coups critiques au hasard : leur effet moyen est donné à chaque coup. */

// des : à partir de combien de secondes l'ennemi peut arriver ; parade : comment le battre
const HORDE = {
  rodeur: { nom: 'Rôdeur', desc: 'Une bête qui court droit sur toi et mord au contact.', parade: 'Recule en tirant.', hp: 55, r: 14, vit: 110, cout: 1, des: 0, hue: 14, contact: .55 },
  coureur: { nom: 'Coureur', desc: 'Très rapide, il zigzague jusqu\'à toi et tranche au passage.', parade: 'Fragile : un ou deux coups. Écarte-toi au dernier moment.', hp: 30, r: 12, vit: 190, cout: 1, des: 12, hue: 42, contact: .45 },
  tireur: { nom: 'Tireur', desc: 'S\'approche à moyenne distance, vise (une ligne t\'avertit) puis tire.', parade: 'Sors de la ligne de visée, puis fonce sur lui.', hp: 45, r: 14, vit: 95, cout: 2, des: 24, hue: 198 },
  kamikaze: { nom: 'Kamikaze', desc: 'Une bombe vivante : elle fonce, s\'arrête près de toi et explose.', parade: 'Abats-la de loin, ou sors du cercle rouge.', hp: 32, r: 13, vit: 200, cout: 2, des: 36, hue: 352 },
  sauteur: { nom: 'Sauteur', desc: 'Bondit sur toi : un cercle montre où il va retomber.', parade: 'Sors du cercle avant qu\'il atterrisse ; juste après, il reste un instant sans bouger.', hp: 70, r: 15, vit: 90, cout: 2, des: 48, hue: 330 },
  brute: { nom: 'Brute', desc: 'Lente et solide ; elle charge en ligne droite (la ligne est annoncée).', parade: 'Pas de côté quand la ligne apparaît.', hp: 240, r: 24, vit: 62, cout: 4, des: 60, hue: 24, contact: 1 },
  lanceur: { nom: 'Lanceur', desc: 'Vient à portée et lance des obus là où tu te trouves.', parade: 'Ne reste jamais immobile.', hp: 60, r: 15, vit: 80, cout: 3, des: 72, hue: 88 },
  rayon: { nom: 'Prisme', desc: 'S\'arrête à distance et tire un long rayon : une ligne fine le suit, puis se fige en rouge juste avant le tir.', parade: 'Pas de côté quand la ligne devient rouge.', hp: 60, r: 14, vit: 80, cout: 3, des: 84, hue: 185 },
  bouclier: { nom: 'Porte-bouclier', desc: 'Avance sur toi derrière un grand bouclier et te repousse d\'un coup de bouclier.', parade: 'Il tourne lentement : passe sur son côté ou dans son dos.', hp: 110, r: 17, vit: 85, cout: 3, des: 96, hue: 214, contact: .6 },
  essaim: { nom: 'Essaim', desc: 'Quatre insectes qui tournent autour de toi puis plongent.', parade: 'Esquive chaque plongeon de côté.', hp: 14, r: 9, vit: 155, cout: 2, des: 108, hue: 300, contact: .35, groupe: 4 },
  empoisonneur: { nom: 'Empoisonneur', desc: 'Lance des fioles qui laissent des flaques de poison pendant plusieurs secondes.', parade: 'Ne reste pas dans les flaques et garde de la place pour bouger.', hp: 55, r: 14, vit: 85, cout: 3, des: 120, hue: 95 },
  foreur: { nom: 'Foreur', desc: 'Creuse sous le sol jusqu\'à toi (intouchable), puis jaillit en faisant sortir des pics.', parade: 'Quitte le cercle quand il sort, puis frappe-le avant qu\'il replonge.', hp: 90, r: 16, vit: 130, cout: 3, des: 132, hue: 30 },
  chaman: { nom: 'Chaman', desc: 'S\'approche, soigne ses alliés d\'un coup, sinon lance un orbe qui te suit.', parade: 'Abats-le en premier ; l\'orbe est lent, distance-le.', hp: 70, r: 15, vit: 85, cout: 4, des: 144, hue: 150 },
  harponneur: { nom: 'Harponneur', desc: 'Lance un harpon (annoncé par une ligne) qui te tire vers lui.', parade: 'Esquive le harpon de côté ou avec ta ruée.', hp: 65, r: 14, vit: 85, cout: 3, des: 156, hue: 28 },
  guerisseuse: { nom: 'Guérisseuse', desc: 'Se cache derrière l\'allié le plus solide et le soigne sans arrêt avec un rayon.', parade: 'Contourne l\'allié et abats-la d\'abord.', hp: 50, r: 13, vit: 100, cout: 3, des: 168, hue: 120 },
  semeur: { nom: 'Semeur', desc: 'Te poursuit en semant des mines derrière lui, donc sur ton chemin.', parade: 'Ne repasse pas par où tu es passé ; abats-le vite.', hp: 60, r: 14, vit: 100, cout: 2, des: 180, hue: 56 },
  givre: { nom: 'Gardien du givre', desc: 'Avance entouré d\'un champ de givre qui te ralentit beaucoup.', parade: 'Reste hors de son cercle et tire de loin.', hp: 130, r: 18, vit: 70, cout: 4, des: 192, hue: 200, contact: .7 },
  spectre: { nom: 'Spectre', desc: 'Disparaît, réapparaît près de toi (l\'endroit est annoncé) et tire en éventail.', parade: 'Regarde la marque : tourne-lui le dos au bon moment.', hp: 40, r: 14, vit: 80, cout: 3, des: 204, hue: 276 }
};
Object.assign(HORDE, {
  tourelle: { nom: 'Tourelle', desc: 'S\'installe à un endroit fixe ; elle s\'allume puis crache deux jets de balles en tournant.', parade: 'Reste hors de ses jets ; détruis-la pendant qu\'elle se recharge.', hp: 120, r: 16, vit: 90, cout: 3, des: 30, hue: 262 },
  sniper: { nom: 'Tireur d\'élite', desc: 'S\'installe loin et vise longtemps (ligne rouge qui suit puis se fige) avant un tir très rapide.', parade: 'Quand la ligne se fige, fais un pas de côté.', hp: 50, r: 14, vit: 95, cout: 3, des: 66, hue: 5 },
  pylone: { nom: 'Pylône', desc: 'Se plante dans l\'arène et libère un anneau électrique autour de lui (le cercle se remplit avant).', parade: 'Sors du cercle avant qu\'il soit plein ; frappe-le de loin.', hp: 140, r: 17, vit: 80, cout: 4, des: 114, hue: 55 },
  brasier: { nom: 'Gardien du brasier', desc: 'Garde une zone en feu autour de lui et lance des boules de feu.', parade: 'N\'entre pas dans son feu : abats-le de loin.', hp: 150, r: 18, vit: 80, cout: 4, des: 174, hue: 18 }
});
// rôle : « chasse » (vient au contact), « distance » (attaque de loin), « zone » (s'installe à un endroit et le tient)
const HORDE_ROLE = { rodeur: 'chasse', coureur: 'chasse', kamikaze: 'chasse', sauteur: 'chasse', brute: 'chasse', bouclier: 'chasse', essaim: 'chasse', foreur: 'chasse', semeur: 'chasse', givre: 'chasse',
  tireur: 'distance', lanceur: 'distance', rayon: 'distance', empoisonneur: 'distance', chaman: 'distance', harponneur: 'distance', guerisseuse: 'distance', spectre: 'distance',
  tourelle: 'zone', sniper: 'zone', pylone: 'zone', brasier: 'zone' };
const HORDE_POIDS = { chasse: .45, distance: 1.4, zone: 1.6 };
HORDE.rodeur.desc = 'Une bête qui court sur toi ; près de toi, elle se ramasse (un arc rouge s\'allume) puis bondit pour mordre.';
HORDE.rodeur.parade = 'Quand l\'arc rouge s\'allume, recule ou pas de côté.';
HORDE.coureur.desc = 'Très rapide, il zigzague ; près de toi, il lève ses lames (arc rouge) puis tranche en passant.';
HORDE.bouclier.desc = 'Avance derrière un grand bouclier ; il le ramène en arrière (arc rouge) avant un coup qui repousse.';
HORDE.essaim.desc = 'Quatre insectes qui tournent autour de toi ; chacun s\'immobilise et s\'allume avant de plonger.';
HORDE.brute.desc = 'Lente et solide : elle charge en ligne droite (ligne annoncée) et frappe le sol devant elle (cercle annoncé).';
HORDE.givre.desc = 'Avance dans un champ de givre qui te ralentit, et libère une onde glacée (le cercle s\'allume avant).';
delete HORDE.givre.contact;
Object.assign(HORDE, {
  teleporteur: { nom: 'Téléporteur', desc: 'Se téléporte autour de toi (sa marque apparaît avant), puis lâche un anneau de balles.', parade: 'Regarde où sa marque apparaît et éloigne-toi avant l\'anneau.', hp: 55, r: 14, vit: 80, cout: 3, des: 42, hue: 292 },
  ricocheur: { nom: 'Ricocheur', desc: 'Tire des balles qui rebondissent deux fois sur les murs.', parade: 'Attention aux balles qui reviennent par les bords.', hp: 55, r: 14, vit: 85, cout: 2, des: 54, hue: 165 },
  tisseur: { nom: 'Tisseur', desc: 'Une araignée qui lance des toiles : elles restent au sol et te ralentissent beaucoup.', parade: 'Contourne les toiles, garde de la place pour esquiver.', hp: 60, r: 15, vit: 85, cout: 3, des: 90, hue: 38 },
  mortier: { nom: 'Mortier', desc: 'S\'installe et bombarde trois endroits à la fois, dont un sur toi.', parade: 'Quitte les trois cercles avant l\'impact.', hp: 120, r: 17, vit: 75, cout: 4, des: 102, hue: 70 },
  barriere: { nom: 'Gardien des barrières', desc: 'S\'installe et dresse un mur électrique qui traverse l\'arène (une ligne pointillée l\'annonce).', parade: 'Ne reste pas sur la ligne annoncée et ne traverse pas le mur.', hp: 130, r: 17, vit: 75, cout: 4, des: 126, hue: 190 },
  vortex: { nom: 'Vortex', desc: 'S\'installe et ouvre un tourbillon qui t\'aspire vers lui ; son centre blesse.', parade: 'Cours dans l\'autre sens et sors du grand cercle.', hp: 140, r: 18, vit: 70, cout: 4, des: 150, hue: 250 },
  permuteur: { nom: 'Permuteur', desc: 'Relie ta position à la sienne (deux cercles, une ligne) puis échange vos places et tire.', parade: 'Pendant l\'annonce, éloigne-le des dangers ou abats-le.', hp: 70, r: 15, vit: 85, cout: 3, des: 186, hue: 330 }
});
Object.assign(HORDE_ROLE, { teleporteur: 'distance', ricocheur: 'distance', tisseur: 'distance', permuteur: 'distance', mortier: 'zone', barriere: 'zone', vortex: 'zone' });
// ennemis qui te chassent de l'endroit où tu es
Object.assign(HORDE, {
  arpenteur: { nom: 'Arpenteur', desc: 'S\'installe et marque le quart de l\'arène où tu te trouves (cadre qui se remplit), puis ce quart brûle quelques secondes.', parade: 'Change de quart de l\'arène avant que le cadre soit plein.', hp: 130, r: 17, vit: 75, cout: 4, des: 80, hue: 12 },
  geolier: { nom: 'Geôlier', desc: 'Dresse une cage autour de toi (grand cercle qui se referme) : l\'intérieur explose, puis la grille reste électrique.', parade: 'Sors du cercle avant qu\'il se ferme et ne retraverse pas la grille.', hp: 80, r: 15, vit: 80, cout: 3, des: 110, hue: 45 },
  sceau: { nom: 'Traqueur de sceaux', desc: 'Pose trois sceaux de suite là où tu es ; chacun explose un peu après.', parade: 'Ne t\'arrête pas : chaque sceau suit ta place d\'avant.', hp: 65, r: 14, vit: 85, cout: 3, des: 140, hue: 340 }
});
Object.assign(HORDE_ROLE, { arpenteur: 'zone', geolier: 'distance', sceau: 'distance' });
delete HORDE.teleporteur; // retiré : il apparaissait autour de toi
const HORDE_THEMES = ['temple', 'ruines', 'metal', 'volcan', 'neant', 'glace', 'marais', 'cathedrale', 'celeste'];

FORMATS.horde = {
  nom: 'Survie', ico: '🛡', obj: 'Des ennemis arrivent sans arrêt, toujours plus vite et plus nombreux : tiens le plus longtemps possible', sens: 1, un: true,
  score: r => Math.round((r.temps || 0) * 10) / 10, fmt: v => fmtTemps(v)
};

// équilibre des armes en Survie : chaque arme est multipliée pour que toutes retirent à peu près autant de vie par
// seconde. Mesuré par un robot qui joue vraiment (il se déplace, garde la bonne distance, tire en rythme, charge…) ;
// les armes de corps à corps et celles qui demandent de l'adresse gardent 10 à 15 % d'avance, car elles sont plus risquées.
/*HM*/const HORDE_MULT = {"p": {"blaster": 1.19, "pompe": 1.24, "flammes": 0.92, "arc": 0.95, "epee": 1.05, "mitra": 0.99, "laser": 0.91, "boomerang": 1.07, "sniper": 0.9, "orbes": 1.17, "grenades": 0.71, "foudre": 0.56, "faux": 0.86, "jumeaux": 1.13, "shuriken": 1.06, "roquettes": 0.83, "fouet": 1.05, "plasma": 0.66, "aiguilles": 1.27, "railgun": 0.59, "pistolet": 0.98, "rattrape": 0.84, "echo": 0.94, "meteorite": 0.46, "jumelles": 0.86, "ricochets": 1.1, "gravite": 0.89, "croix": 0.49, "surchauffe": 1.48, "iaido": 1.27, "cryo": 1.0, "harpon": 1.51, "mortier": 0.65, "hachettes": 1.03, "chakram": 1.95, "lucioles": 1.25, "lameSpectrale": 1.29, "prisme": 0.82, "foreuse": 0.92, "ronceLance": 1.16, "pacte": 0.9, "marteau": 0.75, "glaive": 0.86, "givreLance": 1.2, "arbalete": 0.75, "dagues": 1.49, "sismique": 0.82, "trident": 1.0, "calice": 1.52, "froleur": 1.17, "couleuvrine": 1.01, "bombeCollante": 0.78, "helice": 0.87, "focale": 0.86, "toupie": 1.68, "croissant": 0.56, "acide": 0.81, "tambour": 0.54, "portee": 1.32, "dosLame": 1.93}, "s": {"meteore": 0.29, "tourelle": 1.14, "devast": 0.74, "nova": 0.4, "missiles": 0.85, "lames": 1.13, "javelot": 0.82, "trou": 1.3, "miroir": 1, "barrage": 1.0, "gel": 1, "clones": 0.92, "lamesCiel": 0.83, "onde": 0.67, "satellite": 0.83, "soin": 1, "murForce": 1, "supernova": 0.15, "quatre": 0.8, "renvoi": 2, "arret": 1, "blizzard": 1.0, "colonne": 1.34, "tempeteElec": 1.09, "racines": 3, "faille": 1.71, "lumiereSacree": 2.58, "ombres": 1.33, "aimantSpe": 1, "pluieMeteores": 1.09, "volee": 3, "repousse": 0.94, "tornade": 3.0, "mines": 0.63, "lanceSoleil": 3, "orage": 2.36}};/*MH*/

const Horde = {
  actif() { return G.mode === 'survie' && G.defi && G.defi.format === 'horde' && G.defi.h; },
  temps() { const df = G.defi; return G.finDefi ? (df.temps || 0) : (df.temps || 0) + (G.chrono || 0); },
  joueurs() { return Coop.actif() ? Coop.N() : 1; },
  cap(T) { return Math.round(Math.min(11, 3 + Math.floor(T / 20)) * (1 + .45 * (this.joueurs() - 1))); }, // plus de joueurs : plus d'ennemis à la fois
  cadence(T) { return .7 * (.4 + .011 * T) * (1 + .6 * (this.joueurs() - 1)); },
  // à plusieurs, chaque ennemi s'en prend au joueur debout le plus proche de lui
  viser(m) { if (!Coop.actif() || !Coop.equipiers().length) return G.p; let q = null, k = Infinity; for (const p of Coop.vivants()) { const e = d2(m.x, m.y, p.x, p.y) * (m.proie === p ? .7 : 1); if (e < k) { k = e; q = p; } } return (m.proie = q || G.p); }, // 30 % d'arrivées en moins…          // ennemis par seconde (tant qu'il y a de la place)
  niveau(T) { return 1 + Math.floor(T / 30); },
  demarrer(rep) {
    const df = G.defi;
    G.boss = null; G.banner = null; G.toast = null; G.hz = []; G.eb = []; G.minions = []; G.portail = null;
    try { Arene.appliquer('normale'); } catch (e) { }
    try { AV.raz(null); } catch (e) { }
    try { Regions.entrer(null); } catch (e) { } // pas de pièges de région en Survie
    G.lenteur = 1;
    df.h = { toiles: [], murs: [], quarts: [], cages: [], flaques: rep ? rep.flaques || [] : [], crochets: [], k: rep ? rep.k || 0 : Math.floor((df.temps || 0) * 1.2), jauge: rep ? rep.jauge || 0 : .6, obus: [], mines: [], rayons: [], sonT: 0, soinT: rep ? rep.soinT || 0 : 0, niv: 0 };
    if (rep) {
      if (G.p) G.p.hp = clamp(rep.pv || G.p.hpMax, 1, G.p.hpMax);
      for (const m of (rep.en || []).filter(o => HORDE[o.type])) G.minions.push(Object.assign(m, { horde: true }));
      df.h.mines = rep.mines || []; df.h.obus = rep.obus || [];
    }
    Decor.theme = rep && rep.theme ? rep.theme : R.pick(HORDE_THEMES); Arene.version++; df.theme = Decor.theme;
    this.regler();
    G.annonce(rep ? 'Reprise : ' + fmtTemps(df.temps || 0) : df.depart > 0 ? 'Départ à ' + fmtTemps(df.depart) + ' (record − 2 min)' : 'Ils arrivent…', '#ffcf7a', 2.4);
  },
  regler() { const T = this.temps(); G.dmgE = 1.4 * 20 * DF().dmg * (1 + .004 * T); }, // …mais 40 % plus forts // les coups font de plus en plus mal (×2,2 à 5 min, ×3,4 à 10 min)
  // l'ennemi n° k : le même pour tout le monde
  suivant(T) {
    const h = G.defi.h, r = RNG(hashStr('horde-v2:' + h.k)), dispo = Object.keys(HORDE).filter(t => HORDE[t].des <= T);
    const t = r.weighted(dispo, x => HORDE_POIDS[HORDE_ROLE[x]] / Math.sqrt(HORDE[x].cout));
    return { t, elite: T > 200 && h.k % 6 === 5 && !HORDE[t].groupe, pt: this.point(r) };
  },
  point(r) {
    const m = 40, s = r.int(0, 3), u = r();
    let x = s === 0 ? AR.x + m + u * (AR.w - 2 * m) : s === 1 ? AR.x + AR.w - m : s === 2 ? AR.x + m + u * (AR.w - 2 * m) : AR.x + m;
    let y = s === 0 ? AR.y + m : s === 1 ? AR.y + m + u * (AR.h - 2 * m) : s === 2 ? AR.y + AR.h - m : AR.y + m + u * (AR.h - 2 * m);
    if (Coop.actif() && Coop.equipiers().length) { // jamais sur un joueur : le coin symétrique le plus loin de tous
      const loin = q => Math.min(...Coop.vivants().map(p => d2(q.x, q.y, p.x, p.y)));
      if (loin({ x, y }) < 300 * 300) return [{ x, y }, { x: 2 * CX - x, y: 2 * CY - y }, { x: 2 * CX - x, y }, { x, y: 2 * CY - y }].sort((a, b) => loin(b) - loin(a))[0];
      return { x, y };
    }
    if (G.p && d2(x, y, G.p.x, G.p.y) < 300 * 300) { x = 2 * CX - x; y = 2 * CY - y; }
    return { x, y };
  },
  creer(type, x, y, elite, T) {
    const h = G.defi.h, D = HORDE[type], e = elite ? 1 : 0;
    const hp = 1.4 * D.hp * (1 + .005 * T) * (e ? 2.6 : 1);
    const m = { horde: true, type, x, y, r: D.r * 1.3 * (e ? 1.25 : 1), hp, hpMax: hp, vit: D.vit * (1 + Math.min(.3, .0008 * T)), spawn: .9, flash: 0, elite: !!elite,
      idx: h.k * 4 + G.minions.length % 4, t: 0, face: G.p ? ang(x, y, G.p.x, G.p.y) : 0, cd: 1 + ((h.k * .37) % 1.2), ph: (h.k * 1.7) % TAU };
    if (type === 'foreur') { m.etat = 'sous'; m.et = 0; m.spawn = .3; }
    G.minions.push(m);
    return m;
  },
  tuer(m, parJoueur) {
    if (m.dead) return;
    const h = G.defi.h, D = HORDE[m.type];
    m.dead = true;
    if (parJoueur) { G.defi.tues = (G.defi.tues || 0) + 1; if (G.p && G.p.spec) G.p.spec.cd = Math.max(0, G.p.spec.cd - .2); }
    G.explo(m.x, m.y, m.r * (m.elite ? 3 : 2.2), hsl(D.hue, 90, 62));
    if (G.t - h.sonT > .07) { h.sonT = G.t; Son.play(m.elite || m.type === 'brute' ? 'explo' : 'touche'); }
  },
  // ----- un ennemi : chaque attaque est préparée (on la voit venir), puis lancée -----
  ancre(m) {
    if (m.ancre) return m.ancre;
    const r = RNG(hashStr('ancre:' + m.idx)), p = G.p; let best = null;
    const autres = G.minions.filter(o => o.horde && !o.dead && o !== m && o.ancre).map(o => o.ancre);
    for (let i = 0; i < 16; i++) { const x = AR.x + 140 + r() * (AR.w - 280), y = AR.y + 120 + r() * (AR.h - 240), loin = (!p || d2(x, y, p.x, p.y) > 280 * 280) && autres.every(A => d2(x, y, A.x, A.y) > 170 * 170); if (!best || loin) best = { x, y }; if (loin) break; }
    return (m.ancre = best);
  },
  maj(m, dt) {
    if (m.spawn > 0) { m.spawn -= dt; return; }
    const D = HORDE[m.type], p = G.leurre || this.viser(m), a = ang(m.x, m.y, p.x, p.y), dd = Math.sqrt(d2(m.x, m.y, p.x, p.y)), h = G.defi.h;
    m.t += dt; m.flash = Math.max(0, m.flash - dt * 6); if (m.frappe > 0) m.frappe -= dt; if (m.bash > 0) m.bash -= dt;
    const tourne = (ca, v) => { m.face += clamp(angDiff(m.face, ca), -v * dt, v * dt); }; // angDiff(a, b) = b − a
    const aller = (a0, v) => { m.x += Math.cos(a0) * v * dt; m.y += Math.sin(a0) * v * dt; };
    const portee = (dist, v) => { const s = dd > dist + 30 ? 1 : dd < dist - 60 ? -.6 : 0; aller(a, v * s); aller(a + Math.PI / 2 * (m.idx % 2 ? 1 : -1), v * .4); };
    const prep = (dur, action, a0) => { m.prep = { t: 0, dur, action, a: a0 === undefined ? a : a0 }; if (G.t - (h.teleT || 0) > .12) { h.teleT = G.t; Son.play('tele'); } };
    const poser = () => { const A = this.ancre(m); if (d2(m.x, m.y, A.x, A.y) > (m.pose ? 40 : 14) ** 2) { aller(ang(m.x, m.y, A.x, A.y), m.vit); m.face = ang(m.x, m.y, A.x, A.y); m.pose = false; return false; } m.pose = true; return true; };
    // préparation : l'ennemi s'immobilise et s'illumine, l'attaque est montrée, puis elle part
    if (m.prep) {
      const P = m.prep; P.t += dt;
      if (P.action === 'tir' && P.t < P.dur * .75) P.a += clamp(angDiff(P.a, a), -1.2 * dt, 1.2 * dt); // le tireur d'élite suit, puis fige sa visée
      if (P.action !== 'salve') m.face = P.a;
      if (P.t >= P.dur) { m.prep = null; this.agir(m, P, a); }
      G.arene.contenir(m, m.r); return;
    }
    // élan (morsure, lames, coup de bouclier, plongeon) : on ne peut être touché que pendant l'élan
    if (m.elan) { const E = m.elan; E.t += dt; aller(E.a, E.v); m.face = E.a; if (E.t >= E.dur) m.elan = null; }
    else switch (m.type) {
      case 'rodeur': tourne(a, 4); aller(m.face, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < m.r + 75) { m.cd = 1.3; prep(.38, 'morsure'); } break;
      case 'coureur': tourne(a, 7); aller(m.face + Math.sin(m.t * 6 + m.ph) * .7 * Math.min(1, dd / 150), m.vit); m.cd -= dt; if (m.cd <= 0 && dd < m.r + 95) { m.cd = 1.1; prep(.28, 'taille'); } break;
      case 'tireur':
        tourne(a, 5); if (!(m.vise > 0)) portee(280, m.vit); m.cd -= dt;
        if (m.cd <= 0 && dd < 520) { m.cd = 2.1; m.vise = .45; m.viseA = a; }
        if (m.vise > 0) { m.viseA += clamp(angDiff(m.viseA, a), -1.2 * dt, 1.2 * dt); m.vise -= dt; if (m.vise <= 0) EB(m.x, m.y, m.viseA, 300, { r: 8, src: 'invocation', col: hsl(D.hue, 95, 66), dmg: DMG(.75) }); }
        break;
      case 'kamikaze':
        if (m.boom === undefined) { tourne(a, 6); aller(m.face, m.vit); if (dd < 78) { m.boom = 0; Son.play('tele'); } }
        else { m.boom += dt; if (m.boom >= .75) { G.explo(m.x, m.y, 80, ROUGE); Son.play('explo'); pourTous(p => { if (d2(m.x, m.y, p.x, p.y) < (80 + p.hr) ** 2) G.blesser(DMG(1.1), 'invocation'); }); this.tuer(m, false); return; } }
        break;
      case 'sauteur':
        if (m.bond) {
          const b = m.bond; b.t += dt; const k = Math.min(1, b.t / b.dur);
          m.x = lerp(b.x0, b.x1, k); m.y = lerp(b.y0, b.y1, k); m.haut = Math.sin(k * Math.PI) * 70; m.cache = true;
          if (k >= 1) { m.bond = null; m.cache = false; m.haut = 0; m.cd = 3.2; m.repos = .9; G.explo(m.x, m.y, 68, hsl(D.hue, 90, 62)); G.secoue(4); pourTous(p => { if (p.saut <= 0 && d2(m.x, m.y, p.x, p.y) < (68 + p.hr) ** 2) G.blesser(DMG(1), 'invocation'); }); }
        } else if (m.repos > 0) m.repos -= dt;
        else { tourne(a, 4); aller(m.face, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 420) prep(.3, 'bond'); }
        break;
      case 'brute':
        if (m.charge) { const c = m.charge; c.t += dt; if (c.t >= .8 && !c.go) { c.go = true; m.frappe = .45; } if (c.t >= .8 && c.t < 1.25) aller(c.a, 540); else if (c.t >= 1.25) { m.charge = null; m.cd = 4.2; } }
        else {
          tourne(a, 2.5); aller(m.face, m.vit); m.cd -= dt; m.cd2 = (m.cd2 || 0) - dt;
          if (m.cd2 <= 0 && dd < m.r + 70) { m.cd2 = 1.8; prep(.5, 'poing'); }
          else if (m.cd <= 0 && dd < 480) { m.charge = { a, t: 0 }; Son.play('tele'); }
        }
        break;
      case 'lanceur': tourne(a, 4); portee(330, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 560) { m.cd = 3.2; prep(.45, 'obus'); } break;
      case 'rayon':
        if (m.tir) {
          const T2 = m.tir; T2.t += dt;
          if (T2.t < .8) T2.a += clamp(angDiff(T2.a, a), -1.4 * dt, 1.4 * dt);
          if (T2.t >= 1.1 && T2.t < 1.55) pourTous(p => { if (!(T2.fait || []).includes(p) && p.saut <= 0 && segD2(p.x, p.y, m.x, m.y, m.x + Math.cos(T2.a) * 900, m.y + Math.sin(T2.a) * 900) < (14 + p.hr) ** 2 && G.blesser(DMG(1.1), 'invocation')) (T2.fait = T2.fait || []).push(p); });
          if (T2.t >= 1.55) { m.tir = null; m.cd = 3.6; }
          m.face = T2.a;
        } else { tourne(a, 4); portee(330, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 600) { m.tir = { a, t: 0 }; Son.play('tele'); } }
        break;
      case 'bouclier': tourne(a, 1.3); aller(a, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < m.r + 65 && Math.abs(angDiff(m.face, a)) < .9) { m.cd = 1.6; prep(.42, 'bash'); } break;
      case 'essaim': {
        m.orb = (m.orb === undefined ? a + Math.PI : m.orb) + 1.5 * dt;
        const tx = p.x + Math.cos(m.orb) * 130, ty = p.y + Math.sin(m.orb) * 130, at = ang(m.x, m.y, tx, ty);
        aller(at, Math.min(m.vit, Math.sqrt(d2(m.x, m.y, tx, ty)) * 4)); m.face = at; m.cd -= dt;
        if (m.cd <= 0) prep(.32, 'plonge');
        break;
      }
      case 'empoisonneur': tourne(a, 4); portee(300, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 560) { m.cd = 3.6; prep(.45, 'fiole'); } break;
      case 'foreur':
        m.et += dt;
        if (m.etat === 'sous') { aller(a, m.vit); m.face = a; m.sous = true; if (dd < 40 || m.et > 3.5) { m.etat = 'sort'; m.et = 0; Son.play('tele'); } }
        else if (m.etat === 'sort') { m.sous = true; if (m.et >= .75) { m.etat = 'dehors'; m.et = 0; m.sous = false; G.explo(m.x, m.y, 72, '#c9a06a'); G.secoue(5); pourTous(p => { if (p.saut <= 0 && d2(m.x, m.y, p.x, p.y) < (72 + p.hr) ** 2) G.blesser(DMG(1), 'invocation'); }); } }
        else { tourne(a, 2); aller(m.face, 35); m.sous = false; if (m.et > 2.6) { m.etat = 'sous'; m.et = 0; } }
        break;
      case 'chaman': tourne(a, 3); portee(300, m.vit); m.cd -= dt; if (m.cd <= 0) { m.cd = 3; prep(.5, 'sort'); } break;
      case 'harponneur':
        if (m.vise2 > 0) { m.vise2 -= dt; m.face = m.viseA; if (m.vise2 <= 0) h.crochets.push({ x: m.x, y: m.y, a: m.viseA, d: 0, m }); }
        else { tourne(a, 4); portee(300, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 520) { m.cd = 3.6; m.vise2 = .55; m.viseA = a; Son.play('tele'); } }
        break;
      case 'guerisseuse': {
        let al = m.soigne && !m.soigne.dead && !m.soigne.sous ? m.soigne : null;
        if (!al || (m.t % 2) < dt) { al = null; let best = 0; for (const o of G.minions) if (o.horde && !o.dead && o !== m && o.type !== 'guerisseuse' && !o.sous && o.spawn <= 0 && o.hpMax > best) { best = o.hpMax; al = o; } m.soigne = al; }
        if (al) {
          const ap = ang(p.x, p.y, al.x, al.y), tx = al.x + Math.cos(ap) * 80, ty = al.y + Math.sin(ap) * 80;
          if (d2(m.x, m.y, tx, ty) > 100) aller(ang(m.x, m.y, tx, ty), m.vit);
          tourne(ang(m.x, m.y, al.x, al.y), 5);
          if (d2(m.x, m.y, al.x, al.y) < 260 * 260) al.hp = Math.min(al.hpMax, al.hp + al.hpMax * .09 * dt);
        } else { tourne(a, 4); portee(260, m.vit); m.cd -= dt; if (m.cd <= 0) { m.cd = 2.2; prep(.35, 'trait'); } }
        break;
      }
      case 'semeur':
        tourne(a, 3); aller(m.face, m.vit); m.cd -= dt;
        if (m.cd <= 0) { m.cd = 1.6; if (h.mines.length < 16) h.mines.push({ x: m.x - Math.cos(m.face) * m.r, y: m.y - Math.sin(m.face) * m.r, t: 0, arme: .9, vie: 10, boom: -1 }); }
        break;
      case 'givre': tourne(a, 3); aller(m.face, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 140) { m.cd = 3.4; prep(.65, 'givre'); } break;
      case 'spectre':
        if (m.saut) {
          m.saut.t += dt; m.cache = true;
          if (m.saut.t >= .6) { m.x = m.saut.x; m.y = m.saut.y; m.saut = null; m.cache = false; m.cd = 3.2; prep(.32, 'eventail'); }
        } else {
          tourne(a, 3); aller(m.face, m.vit); m.cd -= dt;
          if (m.cd <= 0) { const k = (m.sauts = (m.sauts || 0) + 1), aa = m.idx * 2.4 + k * 2.1, x = clamp(p.x + Math.cos(aa) * 170, AR.x + 30, AR.x + AR.w - 30), y = clamp(p.y + Math.sin(aa) * 170, AR.y + 30, AR.y + AR.h - 30); m.saut = { x, y, t: 0 }; }
        }
        break;
      // ----- gardiens de zone : ils vont à leur place et la tiennent -----
      case 'tourelle':
        if (!poser()) break;
        if (m.salve > 0) { m.salve -= dt; m.a = (m.a || 0) + 1.7 * dt; m.face = m.a; m.st = (m.st || 0) - dt; if (m.st <= 0) { m.st = .14; for (const s2 of [0, Math.PI]) EB(m.x, m.y, m.a + s2, 170, { r: 7, src: 'invocation', col: hsl(D.hue, 95, 70), dmg: DMG(.6) }); } }
        else { m.a = (m.a || 0) + .4 * dt; m.face = m.a; m.cd -= dt; if (m.cd <= 0) { m.cd = 3; prep(.6, 'salve', m.a); } }
        break;
      case 'sniper': if (!poser()) break; tourne(a, 3); m.cd -= dt; if (m.cd <= 0 && dd < 1200) { m.cd = 3.4; prep(1.3, 'tir'); } break;
      case 'pylone': if (!poser()) break; m.cd -= dt; if (m.cd <= 0 && dd < 380) { m.cd = 3.8; prep(.95, 'anneau'); } break;
      case 'brasier': if (!poser()) break; m.feu = Math.min(1, (m.feu || 0) + dt * .8); tourne(a, 3); m.cd -= dt; if (m.cd <= 0 && dd < 640) { m.cd = 2.6; prep(.45, 'boule'); } break;
      case 'teleporteur':
        if (m.saut) {
          m.saut.t += dt; m.cache = true;
          if (m.saut.t >= .55) { m.x = m.saut.x; m.y = m.saut.y; m.saut = null; m.cache = false; m.cd = 2.6; prep(.35, 'anneau8'); }
        } else {
          tourne(a, 3); aller(m.face, m.vit * .6); m.cd -= dt;
          if (m.cd <= 0) { const k = (m.sauts = (m.sauts || 0) + 1), aa = m.idx * 1.9 + k * 2.4, x = clamp(p.x + Math.cos(aa) * 210, AR.x + 30, AR.x + AR.w - 30), y = clamp(p.y + Math.sin(aa) * 210, AR.y + 30, AR.y + AR.h - 30); m.saut = { x, y, t: 0 }; }
        }
        break;
      case 'ricocheur': tourne(a, 4); portee(340, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 620) { m.cd = 2.6; prep(.4, 'rebond'); } break;
      case 'tisseur': tourne(a, 4); portee(300, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 560) { m.cd = 3.2; prep(.45, 'toile'); } break;
      case 'mortier': if (!poser()) break; tourne(a, 2); m.cd -= dt; if (m.cd <= 0 && dd < 900) { m.cd = 4; prep(.6, 'barrage'); } break;
      case 'barriere': if (!poser()) break; tourne(a, 2); m.cd -= dt; if (m.cd <= 0 && dd < 750 && !h.murs.some(w => w.m === m)) { m.cd = 5; prep(1, 'mur'); } break;
      case 'vortex':
        if (!poser()) break;
        m.rot = (m.rot || 0) + (m.aspire > 0 ? 5 : 1) * dt;
        if (m.aspire > 0) {
          m.aspire -= dt;
          m.coeurT = (m.coeurT || 0) - dt; let pris = false;
          pourTous(p => {
            const dd = Math.sqrt(d2(m.x, m.y, p.x, p.y)); if (p.saut > 0) return;
            if (dd < 280) { const k = ang(p.x, p.y, m.x, m.y), f = 125 * (1 - dd / 380); p.x += Math.cos(k) * f * dt; p.y += Math.sin(k) * f * dt; }
            if (dd < m.r + 45 && m.coeurT <= 0) { pris = true; G.blesser(DMG(.6), 'invocation'); }
          });
          if (pris) m.coeurT = .5;
        } else { m.cd -= dt; if (m.cd <= 0 && dd < 480) { m.cd = 5.5; prep(.9, 'aspire'); } }
        break;
      case 'permuteur':
        tourne(a, 4); portee(320, m.vit); m.cd -= dt; m.cdE = (m.cdE === undefined ? 9 : m.cdE) - dt;
        if (m.cd <= 0 && dd < 520) { if (m.cdE <= 0) { m.cdE = 16; m.cd = 4; prep(1, 'echange'); } else { m.cd = 3.2; prep(.4, 'eventail'); } }
        break;
      case 'arpenteur': if (!poser()) break; tourne(a, 2); m.cd -= dt; if (m.cd <= 0 && !h.quarts.some(q => q.m === m)) { m.cd = 6.5; const qx = p.x < CX ? AR.x : CX, qy = p.y < CY ? AR.y : CY; h.quarts.push({ x: qx, y: qy, w: AR.w / 2, h: AR.h / 2, t: 0, dur: 1.8, feu: 2.6, tick: 0, m }); Son.play('tele'); } break;
      case 'geolier': tourne(a, 4); portee(330, m.vit); m.cd -= dt; if (m.cd <= 0 && dd < 560 && !h.cages.some(q => q.m === m)) { m.cd = 6; prep(.5, 'cage'); } break;
      case 'sceau':
        tourne(a, 4); portee(320, m.vit); m.cd -= dt;
        if (m.sceaux > 0) { m.st -= dt; if (m.st <= 0) { m.st = .5; m.sceaux--; h.obus.push({ x: p.x, y: p.y, r: 56, t: 0, dur: 1.1, ox: m.x, oy: m.y, sceau: true }); Son.play('tele'); } }
        else if (m.cd <= 0 && dd < 560) { m.cd = 4.5; prep(.45, 'sceaux'); }
        break;
    }
    // la frappe au contact ne compte que pendant une attaque (élan, charge) : jamais en marchant
    if (D.contact && m.frappe > 0 && !m.sous) { let mordu = false; pourTous(p => {
      if (!(p.hp > 0 && p.saut <= 0 && d2(m.x, m.y, p.x, p.y) < (m.r + p.hr) ** 2)) return;
      mordu = true;
      if (G.blesser(DMG(D.contact * (m.elite ? 1.3 : 1) * (m.charge ? 1.4 : 1)), 'invocation')) { const k = ang(m.x, m.y, p.x, p.y); p.vx += Math.cos(k) * (m.type === 'bouclier' ? 650 : 420); p.vy += Math.sin(k) * (m.type === 'bouclier' ? 650 : 420); m.mord = .2; }
      });
      if (mordu) { m.frappe = 0; m.elan = null; }
    }
    if (m.mord > 0) m.mord -= dt;
    G.arene.contenir(m, m.r);
  },
  // l'attaque préparée part
  agir(m, P, a) {
    const D = HORDE[m.type], h = G.defi.h, p = this.viser(m);
    switch (P.action) {
      case 'morsure': m.elan = { a: P.a, t: 0, dur: .22, v: m.vit * 3.4 }; m.frappe = .26; break;
      case 'taille': m.elan = { a: P.a, t: 0, dur: .24, v: m.vit * 2.4 }; m.frappe = .28; break;
      case 'bash': m.elan = { a: P.a, t: 0, dur: .2, v: 480 }; m.frappe = .24; m.bash = .25; break;
      case 'plonge': m.elan = { a: P.a, t: 0, dur: .5, v: m.vit * 2.3 }; m.frappe = .52; m.cd = 2.2 + (m.idx % 4) * .35; break;
      case 'poing': { const x = m.x + Math.cos(P.a) * m.r * 1.2, y = m.y + Math.sin(P.a) * m.r * 1.2; G.explo(x, y, 70, hsl(D.hue, 80, 60)); G.secoue(5); pourTous(p => { if (p.saut <= 0 && d2(x, y, p.x, p.y) < (70 + p.hr) ** 2 && G.blesser(DMG(1.1), 'invocation')) { p.vx += Math.cos(P.a) * 600; p.vy += Math.sin(P.a) * 600; } }); break; }
      case 'bond': if (p) m.bond = { x0: m.x, y0: m.y, x1: clamp(p.x, AR.x + 20, AR.x + AR.w - 20), y1: clamp(p.y, AR.y + 20, AR.y + AR.h - 20), t: 0, dur: .95 }; break;
      case 'obus': if (p) h.obus.push({ x: p.x, y: p.y, r: 62, t: 0, dur: 1.1, ox: m.x, oy: m.y }); break;
      case 'fiole': if (p) h.obus.push({ x: p.x, y: p.y, r: 70, t: 0, dur: .9, ox: m.x, oy: m.y, poison: true }); break;
      case 'sort': {
        const amis = G.minions.filter(o => o.horde && !o.dead && o !== m && o.spawn <= 0 && o.hp < o.hpMax * .9 && d2(o.x, o.y, m.x, m.y) < 240 * 240);
        if (amis.length) { for (const o of amis) { o.hp = Math.min(o.hpMax, o.hp + o.hpMax * .25); h.rayons.push({ x1: m.x, y1: m.y, o, t: 0 }); } Son.play('soin'); }
        else EB(m.x, m.y, a, 135, { r: 11, src: 'invocation', col: hsl(D.hue, 95, 65), dmg: DMG(.9), hom: 1.3, life: 5 });
        break;
      }
      case 'trait': EB(m.x, m.y, a, 200, { r: 8, src: 'invocation', col: hsl(D.hue, 95, 70), dmg: DMG(.6) }); break;
      case 'givre': G.explo(m.x, m.y, 118, '#cfefff'); pourTous(p => { if (p.saut <= 0 && d2(m.x, m.y, p.x, p.y) < (118 + p.hr) ** 2) G.blesser(DMG(.8), 'invocation'); }); break;
      case 'eventail': for (const s2 of [-.3, 0, .3]) EB(m.x, m.y, a + s2, 220, { r: 8, src: 'invocation', col: hsl(D.hue, 95, 72), dmg: DMG(.7) }); break;
      case 'salve': m.salve = 1.6; m.st = 0; break;
      case 'tir': EB(m.x, m.y, P.a, 760, { r: 8, src: 'invocation', col: '#ff6a5a', dmg: DMG(1.3) }); G.secoue(3); break;
      case 'anneau': G.fx.push({ kind: 'anneau', x: m.x, y: m.y, r0: m.r, r1: 175, t: 0, dur: .35, col: '#ffe14d' }); G.lumiere(m.x, m.y, 260, 'rgba(255,230,90,.8)', .3); pourTous(p => { if (p.saut <= 0 && d2(m.x, m.y, p.x, p.y) < (175 + p.hr) ** 2) G.blesser(DMG(1), 'invocation'); }); break;
      case 'anneau8': for (let i = 0; i < 8; i++) EB(m.x, m.y, a + i * TAU / 8, 190, { r: 8, src: 'invocation', col: hsl(D.hue, 95, 72), dmg: DMG(.6) }); break;
      case 'rebond': for (const s2 of [-.16, .16]) EB(m.x, m.y, a + s2, 280, { r: 8, src: 'invocation', col: hsl(D.hue, 95, 66), dmg: DMG(.7), bounce: 2, life: 7 }); break;
      case 'toile': if (p) h.obus.push({ x: p.x, y: p.y, r: 80, t: 0, dur: .8, ox: m.x, oy: m.y, toile: true }); break;
      case 'barrage': if (p) { const a0 = m.idx * 1.3; h.obus.push({ x: p.x, y: p.y, r: 58, t: 0, dur: 1.2, ox: m.x, oy: m.y }); for (const s2 of [0, Math.PI]) h.obus.push({ x: clamp(p.x + Math.cos(a0 + s2) * 120, AR.x + 30, AR.x + AR.w - 30), y: clamp(p.y + Math.sin(a0 + s2) * 120, AR.y + 30, AR.y + AR.h - 30), r: 58, t: 0, dur: 1.2, ox: m.x, oy: m.y }); } break;
      case 'mur': h.murs.push({ x1: m.x, y1: m.y, x2: m.x + Math.cos(P.a) * 1400, y2: m.y + Math.sin(P.a) * 1400, vie: 3.5, t: 0, m, tick: 0 }); Son.play('tele'); break;
      case 'aspire': m.aspire = 2.4; break;
      case 'cage': if (p) h.cages.push({ x: p.x, y: p.y, r: 150, t: 0, dur: 1.3, vie: 3.2, tick: 0, m }); break;
      case 'sceaux': m.sceaux = 3; m.st = 0; break;
      case 'echange':
        if (p && p.saut <= 0 && p.hp > 0) { const x = p.x, y = p.y; G.fx.push({ kind: 'anneau', x, y, r0: 10, r1: 70, t: 0, dur: .3, col: hsl(D.hue, 90, 70) }); G.fx.push({ kind: 'anneau', x: m.x, y: m.y, r0: 10, r1: 70, t: 0, dur: .3, col: hsl(D.hue, 90, 70) }); p.x = m.x; p.y = m.y; m.x = x; m.y = y; Son.play('teleporte'); }
        m.prep = { t: 0, dur: .4, action: 'eventail', a: p ? ang(m.x, m.y, p.x, p.y) : a };
        break;
      case 'boule': EB(m.x, m.y, a, 240, { r: 12, src: 'invocation', col: '#ff8a3a', dmg: DMG(.9) }); break;
    }
  },
  // ----- l'arrivée des ennemis : une menace qui monte avec le temps -----
  majFlux(dt) {
    const h = G.defi.h;
    if (!G.p || (Coop.actif() ? !Coop.vivants().length : G.p.hp <= 0)) return;
    const T = this.temps();
    this.regler();
    const vivants = G.minions.filter(m => m.horde && !m.dead);
    // ils s'écartent les uns des autres : jamais de gros paquet
    for (let i = 0; i < vivants.length; i++) for (let j = i + 1; j < vivants.length; j++) {
      const A = vivants[i], B = vivants[j]; if (A.sous || B.sous) continue;
      const mn = A.r + B.r + 14, q = d2(A.x, A.y, B.x, B.y);
      if (q < mn * mn && q > .01 && !(A.pose && B.pose)) { const d = Math.sqrt(q), push = (mn - d) * .5, ux = (B.x - A.x) / d, uy = (B.y - A.y) / d, ka = A.pose ? 0 : B.pose ? 2 : 1, kb = 2 - ka; A.x -= ux * push * ka; A.y -= uy * push * ka; B.x += ux * push * kb; B.y += uy * push * kb; } // un gardien posé ne se fait pas pousser
    }
    // obus et mines
    for (const o of h.obus) { o.t += dt; if (o.t >= o.dur && !o.fait && o.toile) { o.fait = true; h.toiles.push({ x: o.x, y: o.y, r: o.r, vie: 7, t: 0 }); continue; } if (o.t >= o.dur && !o.fait && o.poison) { o.fait = true; h.flaques.push({ x: o.x, y: o.y, r: o.r, vie: 6, t: 0, tick: 0 }); G.explo(o.x, o.y, 30, '#9cff5a'); continue; } if (o.t >= o.dur && !o.fait) { o.fait = true; G.explo(o.x, o.y, o.r, o.sceau ? '#ff78be' : '#d6ff6a'); pourTous(p => { if (d2(o.x, o.y, p.x, p.y) < (o.r + p.hr) ** 2 && p.saut <= 0) G.blesser(DMG(.9), 'invocation'); }); } }
    h.obus = h.obus.filter(o => !o.fait);
    for (const mi of h.mines) {
      mi.t += dt; mi.vie -= dt;
      if (mi.boom < 0 && mi.t > mi.arme) pourTous(p => { if (mi.boom < 0 && d2(mi.x, mi.y, p.x, p.y) < 36 * 36) { mi.boom = 0; Son.play('tele'); } });
      if (mi.boom >= 0) { mi.boom += dt; if (mi.boom >= .35) { mi.fini = true; G.explo(mi.x, mi.y, 58, '#ffe25a'); pourTous(p => { if (d2(mi.x, mi.y, p.x, p.y) < (58 + p.hr) ** 2 && p.saut <= 0) G.blesser(DMG(.8), 'invocation'); }); } }
      if (mi.vie <= 0) mi.fini = true;
    }
    h.mines = h.mines.filter(mi => !mi.fini);
    // zone de feu du gardien du brasier (une fois allumée)
    for (const m of vivants) if (m.type === 'brasier' && m.pose && m.feu >= 1) { let brule = false; const pret = (m.feuT || 0) - dt <= 0; pourTous(p => { if (p.saut <= 0 && d2(m.x, m.y, p.x, p.y) < (115 + p.hr) ** 2) { brule = true; if (pret) G.blesser(DMG(.35), 'invocation'); } }); if (brule) m.feuT = pret ? .6 : m.feuT - dt; }
    // toiles (ralentissent) et murs électriques (blessent quand on les touche)
    h.toiles = (h.toiles || []).filter(w => (w.t += dt, (w.vie -= dt) > 0));
    h.murs = (h.murs || []).filter(w => { w.t += dt; w.vie -= dt; w.tick -= dt; if (w.m && w.m.dead) return false; if (w.tick <= 0) pourTous(p => { if (p.saut <= 0 && segD2(p.x, p.y, w.x1, w.y1, w.x2, w.y2) < (8 + p.hr) ** 2) { w.tick = .5; G.blesser(DMG(.6), 'invocation'); } }); return w.vie > 0; });
    // quart de l'arène marqué puis en feu
    h.quarts = (h.quarts || []).filter(q => {
      q.t += dt; if (q.m && q.m.dead && q.t < q.dur) return false;
      if (q.t >= q.dur) { q.tick -= dt; if (q.tick <= 0) pourTous(p => { if (p.saut <= 0 && p.x > q.x - p.hr && p.x < q.x + q.w + p.hr && p.y > q.y - p.hr && p.y < q.y + q.h + p.hr) { q.tick = .45; G.blesser(DMG(.55), 'invocation'); } }); }
      return q.t < q.dur + q.feu;
    });
    // cage : l'intérieur explose quand elle se ferme, puis la grille reste électrique
    h.cages = (h.cages || []).filter(q => {
      q.t += dt; if (q.m && q.m.dead && q.t < q.dur) return false;
      if (q.t >= q.dur && !q.fait) { q.fait = true; G.explo(q.x, q.y, q.r, '#ffd36a'); G.secoue(4); pourTous(p => { if (p.saut <= 0 && Math.sqrt(d2(q.x, q.y, p.x, p.y)) < q.r - p.hr) G.blesser(DMG(1.2), 'invocation'); }); }
      if (q.fait) { q.tick -= dt; if (q.tick <= 0) pourTous(p => { if (p.saut <= 0 && Math.abs(Math.sqrt(d2(q.x, q.y, p.x, p.y)) - q.r) < 7 + p.hr) { q.tick = .5; G.blesser(DMG(.6), 'invocation'); } }); }
      return q.t < q.dur + q.vie;
    });
    // flaques de poison
    for (const f of h.flaques) { f.t += dt; f.vie -= dt; f.tick -= dt; if (f.tick <= 0) pourTous(p => { if (p.saut <= 0 && d2(f.x, f.y, p.x, p.y) < (f.r * .85 + p.hr) ** 2) { f.tick = .6; G.blesser(DMG(.3), 'invocation'); } }); }
    h.flaques = h.flaques.filter(f => f.vie > 0);
    // harpons : s'ils te touchent, ils te tirent vers le harponneur
    for (const c of h.crochets) {
      c.d += 560 * dt; const x = c.x + Math.cos(c.a) * c.d, y = c.y + Math.sin(c.a) * c.d;
      pourTous(p => { if (!c.fini && p.saut <= 0 && d2(x, y, p.x, p.y) < (p.hr + 10) ** 2) { c.fini = true; if (G.blesser(DMG(.5), 'invocation') && c.m && !c.m.dead) { const k = ang(p.x, p.y, c.m.x, c.m.y); p.vx += Math.cos(k) * 950; p.vy += Math.sin(k) * 950; } } });
      if (c.d > 560 || !c.m || c.m.dead) c.fini = true;
    }
    h.crochets = h.crochets.filter(c => !c.fini);
    for (const r of h.rayons) r.t += dt; h.rayons = h.rayons.filter(r => r.t < .5);
    // un peu de vie toutes les minutes (la même pour tout le monde)
    h.soinT += dt; if (h.soinT >= 60) { h.soinT -= 60; pourTous(p => { const s = Math.min(12, p.hpMax - p.hp); if (s > 0) { p.hp += s; G.texte(p.x, p.y - 34, '+' + Math.round(s) + ' PV', '#46e39b', 17); } }); }
    // la menace monte : un nouveau niveau toutes les 30 s
    const niv = this.niveau(T); if (niv > h.niv) { if (h.niv) { G.annonce('Menace ' + niv, '#ff9a5a', 1.6); Son.play('gong'); } h.niv = niv; }
    // arrivée des ennemis
    const poids = vivants.reduce((s, m) => s + (m.type === 'essaim' ? .5 : 1), 0);
    h.jauge = Math.min(3, h.jauge + this.cadence(T) * dt);
    if (h.jauge >= 1 && poids < this.cap(T)) {
      h.jauge -= 1;
      const e = this.suivant(T), D = HORDE[e.t];
      if (D.groupe) for (let i = 0; i < D.groupe; i++) { const a = i * TAU / D.groupe; this.creer(e.t, e.pt.x + Math.cos(a) * 22, e.pt.y + Math.sin(a) * 22, false, T); }
      else this.creer(e.t, e.pt.x, e.pt.y, e.elite, T);
      h.k++;
    }
  }
};

// ---------- lancement : armes tirées au sort ; reprise possible à l'endroit exact ----------
G.lancerSurvie = function () {
  const multi = Coop.inscrits.length > 0, r0 = Save.d.survieRun, rep = !multi && r0 && r0.horde2 ? r0 : null; // à plusieurs : une partie à part, la tienne reste gardée
  if (r0 && !r0.horde2) delete Save.d.survieRun; // anciennes parties (boss, vagues) : oubliées
  delete Save.d.survieProchain;
  this.mode = 'survie'; this.finDefi = null;
  const ars = rep && rep.ars ? Object.assign({}, rep.ars) : { p: tirerArme('p'), s: tirerArme('s'), t: tirerArme('t') };
  if (!Save.d.defis.horde || Save.d.defis.horde.cle !== 'horde2') Save.d.defis.horde = { cle: 'horde2', best: null, essais: 0 };
  const record = multi ? recordMulti('horde') : (Save.d.defis.horde.best || {}).score || 0, depart = Math.max(0, Math.floor(record - 120)); // on commence à son record moins 2 minutes
  this.defi = { type: 'horde', format: 'horde', cle: 'horde2', mut: [], boss: [{ salle: 10, seed: 777, mega: false, esp: 'sentinelle', ars }], i: 0, depart, record, temps: rep ? rep.temps || 0 : depart, tues: rep ? rep.tues || 0 : 0, degats: 0, coups: 0, h: null };
  if (!Save.d.defis.horde || Save.d.defis.horde.cle !== 'horde2') Save.d.defis.horde = { cle: 'horde2', best: null, essais: 0 };
  if (!rep) Save.d.defis.horde.essais++;
  Save.write();
  calcStats(); this.p = creerJoueur(DF().pv); this.ars = null;
  const cons = Save.d.opts.conseils; Save.d.opts.conseils = false; // pas de fiches de boss avant le combat
  try { this.entrerSalle(); } finally { Save.d.opts.conseils = cons; }
  if (this.etat === 'avant') { UI.cacher(); this.etat = 'combat'; }
  Horde.demarrer(rep);
};
// sauvegarde : le temps, la vie, les armes, les ennemis présents (on reprend exactement là)
const _garderHorde = SurvieRun.garder;
SurvieRun.garder = function () {
  if (!Horde.actif()) return _garderHorde.apply(this, arguments);
  const df = G.defi, h = df.h; if (G.finDefi || !G.p || G.p.hp <= 0) return;
  const copie = o => { const r = {}; for (const k in o) { const v = o[k]; if (v === null || typeof v !== 'object') r[k] = v; else if (k === 'charge' || k === 'saut' || k === 'plonge' || k === 'bond' || k === 'tir' || k === 'prep' || k === 'elan' || k === 'ancre') r[k] = Object.assign({}, v); } return r; };
  Save.d.survieRun = { horde2: 1, temps: Horde.temps(), pv: G.p.hp, ars: Object.assign({}, df.boss[0].ars), tues: df.tues || 0, k: h.k, jauge: h.jauge, soinT: h.soinT, theme: df.theme,
    en: G.minions.filter(m => m.horde && !m.dead).slice(0, 30).map(copie), mines: h.mines.map(copie), obus: h.obus.map(copie), flaques: h.flaques.map(copie) };
  Save.write();
};
const _finHorde = G.terminerDefi;
G.terminerDefi = function () { const h = Horde.actif(); if (h) G.lenteur = 1; const r = _finHorde.apply(this, arguments); if (h) SurvieRun.effacer(); return r; };

// ---------- le champ de givre ralentit (appliqué juste avant le déplacement du héros) ----------
const _majJoueurHorde = majJoueur;
majJoueur = function () {
  if (Horde.actif() && G.p) { const p = G.p; G.lenteur = G.minions.some(m => m.horde && !m.dead && m.type === 'givre' && m.spawn <= 0 && d2(m.x, m.y, p.x, p.y) < 150 * 150) ? .5 : 1; if (p.saut <= 0 && ((G.defi.h.toiles || []).some(w => d2(w.x, w.y, p.x, p.y) < (w.r * .85) ** 2))) G.lenteur = Math.min(G.lenteur, .42); }
  return _majJoueurHorde.apply(this, arguments);
};

// ---------- boucle ----------
const _majMinionHorde = majMinion;
majMinion = function (m, dt) { if (m && m.horde) { if (m.fige > 0) { m.fige -= dt; m.flash = Math.max(0, (m.flash || 0) - dt * 6); return; } if (Horde.actif()) Horde.maj(m, dt); return; } return _majMinionHorde.apply(this, arguments); };
const _majCombatHorde = majCombat;
majCombat = function (dt) {
  _majCombatHorde.apply(this, arguments);
  try { if (Horde.actif() && G.etat === 'combat') Horde.majFlux(G.gelT > 0 ? 0 : G.dtE); } catch (e) { console.warn('horde', e); }
};
// sous terre ou en plein saut : intouchable
const _ciblesHorde = G.cibles;
G.cibles = function () { const l = _ciblesHorde.apply(this, arguments); return Horde.actif() ? l.filter(m => !(m.horde && (m.sous || m.cache))) : l; };

// ---------- dégâts : partagés quand un coup touche plusieurs ennemis au même instant ----------
function hordeReduction(o) {
  const ars = G.ars; if (!ars) return 1;
  return (o && o.spec ? HORDE_MULT.s[ars.s] : HORDE_MULT.p[ars.p]) || 1;
}
const _coupsInstant = { t: -1, ordre: new Map() };
function rangDansInstant(tg) {
  if (_coupsInstant.t !== G.t) { _coupsInstant.t = G.t; _coupsInstant.ordre.clear(); }
  if (!_coupsInstant.ordre.has(tg)) _coupsInstant.ordre.set(tg, _coupsInstant.ordre.size + 1);
  return _coupsInstant.ordre.get(tg);
}
const _frappeHorde = G.frappe;
G.frappe = function (tg, dmg, o) {
  const vrai = tg && (tg.proxy || tg);
  if (!vrai || !vrai.horde) return _frappeHorde.apply(this, arguments);
  if (this.etat !== 'combat' || vrai.dead || vrai.spawn > 0 || vrai.sous || vrai.cache) return;
  o = o || {};
  let m = tg.proxy ? (tg.mult || 1) : 1;
  if (o.prim) { m *= PRIM_EQ[G.ars.p] || 1; try { const mf = modForge(); if (mf.dmg) m *= mf.dmg; } catch (e) { } if (!o.continu) m *= 1 + (ST.pCrit || 0) + (o.critB || 0); }
  if (vrai.type === 'bouclier' && G.p) {
    const dif = Math.abs(angDiff(vrai.face, ang(vrai.x, vrai.y, G.p.x, G.p.y))); // les coups viennent de toi : de face, le bouclier bloque
    if (dif < 1.05) { m *= .2; if (this.protegeT <= 0) { this.texte(vrai.x, vrai.y - vrai.r - 12, 'Bloqué', '#bfe0ff', 13); this.protegeT = .4; } }
  }
  m *= hordeReduction(o);
  const d = dmg * m;
  vrai.hp -= d; vrai.flash = 1; this.defi.degats = (this.defi.degats || 0) + d; this.degatsCombat = (this.degatsCombat || 0) + d;
  try { statPlus('degats', undefined, d); } catch (e) { }
  this.chiffre(vrai, d, false, o, m);
  if (vrai.hp <= 0) Horde.tuer(vrai, true);
};

function a0Anneau(m) { return G.p ? ang(m.x, m.y, G.p.x, G.p.y) : 0; }
// ---------- dessin des ennemis : volumes éclairés, contour net, yeux lumineux, parties animées ----------
function hPeau(c, h, r, flash, l0) {
  const g = c.createRadialGradient(-r * .38, -r * .42, r * .06, 0, 0, r * 1.3);
  g.addColorStop(0, flash ? '#ffffff' : hsl(h, 62, l0 || 60)); g.addColorStop(.5, hsl(h, 58, (l0 || 60) - 24)); g.addColorStop(1, hsl(h, 62, 9));
  return g;
}
function hContour(c, h, w) { c.lineJoin = 'round'; c.lineWidth = (w || 1) * 3.4; c.strokeStyle = 'rgba(6,3,10,.92)'; c.stroke(); c.lineWidth = (w || 1) * 1.4; c.strokeStyle = hsl(h, 90, 74); c.stroke(); }
function hOeil(c, x, y, s, h) {
  c.globalCompositeOperation = 'lighter'; c.drawImage(glow(hsl(h, 100, 70, .75), s * 4), x - s * 4, y - s * 4); c.globalCompositeOperation = 'source-over';
  c.fillStyle = hsl(h, 100, 92); c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
}
function hReflet(c, r) { c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-r * .35, -r * .42, r * .38, r * .18, -.5, 0, TAU); c.fill(); }
function hForme(c, f) { c.beginPath(); f(); }
function dessinerEnnemi(c, m, menu) {
  const D = HORDE[m.type], h = D.hue, r = m.r, t = (m.t || 0) + (G.t || 0) * (menu ? 1 : 0), fl = m.flash > .5;
  if (m.type === 'foreur' && m.sous && !menu) {
    // sous terre : un monticule qui avance, des fissures et de la poussière
    c.save(); c.translate(m.x, m.y);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(3, 4, r * 1.3, r * .9, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(-r * .3, -r * .3, 2, 0, 0, r * 1.3); g.addColorStop(0, '#9a7a52'); g.addColorStop(1, '#3a2a18');
    c.fillStyle = g; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, rr = r * (1 + .18 * Math.sin(i * 3 + t * 9)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill();
    c.strokeStyle = 'rgba(30,18,8,.8)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const a = i * 1.6 + t * 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4); c.stroke(); }
    c.restore();
    if (m.etat === 'sort') { const k = Math.min(1, m.et / .75); c.fillStyle = `rgba(255,60,60,${.1 + .16 * k})`; c.beginPath(); c.arc(m.x, m.y, 70, 0, TAU); c.fill(); c.strokeStyle = ROUGE; c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y, 70, 0, TAU); c.stroke(); c.beginPath(); c.arc(m.x, m.y, 70 * k, 0, TAU); c.stroke(); }
    return;
  }
  if (!menu && m.type === 'givre' && m.spawn <= 0) {
    c.save(); const g = c.createRadialGradient(m.x, m.y, 20, m.x, m.y, 150); g.addColorStop(0, 'rgba(170,220,255,.22)'); g.addColorStop(1, 'rgba(170,220,255,.06)');
    c.fillStyle = g; c.beginPath(); c.arc(m.x, m.y, 150, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(210,240,255,.55)'; c.lineWidth = 2; c.setLineDash([10, 7]); c.lineDashOffset = -t * 20; c.beginPath(); c.arc(m.x, m.y, 150, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(235,248,255,.7)'; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * .4, d = 60 + 70 * ((i * .37 + t * .1) % 1); c.fillRect(m.x + Math.cos(a) * d - 1, m.y + Math.sin(a) * d - 1, 2, 2); }
    c.restore();
  }
  if (!menu && m.type === 'brasier' && m.pose) {
    const k = Math.min(1, m.feu || 0), R0 = 115;
    c.save(); c.globalAlpha = .35 + .45 * k;
    const g = c.createRadialGradient(m.x, m.y, 10, m.x, m.y, R0); g.addColorStop(0, 'rgba(255,170,60,.28)'); g.addColorStop(.75, 'rgba(255,80,20,.22)'); g.addColorStop(1, 'rgba(255,60,10,.05)');
    c.fillStyle = g; c.beginPath(); c.arc(m.x, m.y, R0 * (.4 + .6 * k), 0, TAU); c.fill();
    c.strokeStyle = k >= 1 ? 'rgba(255,120,40,.9)' : 'rgba(255,200,120,.6)'; c.lineWidth = 2.5; c.setLineDash(k >= 1 ? [] : [8, 8]); c.beginPath(); c.arc(m.x, m.y, R0, 0, TAU); c.stroke(); c.setLineDash([]);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .5, d = R0 * (.35 + .6 * ((i * .41 + t * .3) % 1)); c.drawImage(glow('rgba(255,150,50,.55)', 16), m.x + Math.cos(a) * d - 16, m.y + Math.sin(a) * d - 16); }
    c.restore();
  }
  if (!menu && m.elan) { c.save(); c.globalAlpha = .25; c.fillStyle = hsl(h, 80, 60); for (let i = 1; i <= 3; i++) { c.beginPath(); c.arc(m.x - Math.cos(m.elan.a) * r * .7 * i, m.y - Math.sin(m.elan.a) * r * .7 * i, r * (1 - i * .18), 0, TAU); c.fill(); } c.restore(); }
  if (!menu) { const ho = m.haut || 0; c.fillStyle = `rgba(0,0,0,${.42 - Math.min(.25, ho / 300)})`; c.beginPath(); c.ellipse(m.x + 3, m.y + r * .8, r * 1.1 * (1 - ho / 200), r * .45 * (1 - ho / 200), 0, 0, TAU); c.fill(); }
  c.save();
  if (m.spawn > 0) {
    const k = 1 - m.spawn / .9;
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = hsl(h, 90, 62, .75); c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y, r * (1 + 2.2 * (1 - k)), 0, TAU); c.stroke();
    c.drawImage(glow(hsl(h, 90, 55, .4), r * 3), m.x - r * 3, m.y - r * 3); c.restore();
    c.globalAlpha = .25 + .55 * k;
  }
  if (m.type === 'spectre') c.globalAlpha *= m.cache ? .25 : .72 + .2 * Math.sin(t * 5 + m.ph);
  c.translate(m.x, m.y - (m.haut || 0)); if (m.haut) c.scale(1 + m.haut / 180, 1 + m.haut / 180); c.rotate(m.face || 0);
  const peau = hPeau(c, h, r, fl), pas = Math.sin(t * 14 + (m.ph || 0));
  // patte : contour sombre puis couleur claire (bien visible sur tous les sols)
  const patte = (x1, y1, x2, y2, w) => { c.lineCap = 'round'; c.strokeStyle = 'rgba(6,3,10,.92)'; c.lineWidth = w + 3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = hsl(h, 45, 42); c.lineWidth = w; c.stroke(); };
  switch (m.type) {
    case 'rodeur': {
      // bête à quatre pattes : pattes qui courent, épines sur le dos, gueule devant
      for (const [px, s] of [[r * .45, 1], [-r * .45, -1]]) for (const cote of [-1, 1]) { const k = pas * s * cote; patte(px, cote * r * .5, px + k * r * .5, cote * r * 1.2, r * .2); }
      hForme(c, () => c.ellipse(-r * .1, 0, r * 1.05, r * .82, 0, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.fillStyle = hsl(h, 45, 22); for (let i = 0; i < 3; i++) { const x = -r * (.55 + i * .28); c.beginPath(); c.moveTo(x + r * .14, -r * .12); c.lineTo(x - r * .2, 0); c.lineTo(x + r * .14, r * .12); c.closePath(); c.fill(); }
      hForme(c, () => c.arc(r * .8, 0, r * .48, 0, TAU)); c.fillStyle = hPeau(c, h, r * .5, fl, 66); c.fill(); hContour(c, h, .7);
      if (m.mord > 0) { c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(r * 1.15, s * r * .2); c.lineTo(r * 1.45, s * r * .05); c.lineTo(r * 1.15, 0); c.fill(); } }
      hOeil(c, r * .95, -r * .2, r * .1, h); hOeil(c, r * .95, r * .2, r * .1, h);
      hReflet(c, r); break;
    }
    case 'coureur': {
      // silhouette fine, lames repliées vers l'arrière, traînée de vitesse
      c.globalAlpha *= .3; for (let i = 1; i <= 2; i++) { hForme(c, () => c.ellipse(-r * .7 * i, 0, r * .9, r * .45, 0, 0, TAU)); c.fillStyle = hsl(h, 80, 55); c.fill(); } c.globalAlpha /= .3;
      c.fillStyle = '#d8dde6'; for (const s of [-1, 1]) { hForme(c, () => { c.moveTo(r * .2, s * r * .35); c.lineTo(-r * 1.2, s * r * (1.05 + .1 * pas)); c.lineTo(-r * .2, s * r * .55); c.closePath(); }); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(0,0,0,.7)'; c.stroke(); }
      hForme(c, () => { c.moveTo(r * 1.4, 0); c.quadraticCurveTo(r * .2, r * 1, -r * 1.05, r * .45); c.lineTo(-r * .7, 0); c.lineTo(-r * 1.05, -r * .45); c.quadraticCurveTo(r * .2, -r * 1, r * 1.4, 0); });
      c.fillStyle = peau; c.fill(); hContour(c, h);
      hOeil(c, r * .7, 0, r * .14, h); hReflet(c, r); break;
    }
    case 'tireur': {
      // soldat trapu, sac à dos, long canon devant (le bout s'allume avant le tir)
      hForme(c, () => c.roundRect ? c.roundRect(-r * 1.1, -r * .7, r * .6, r * 1.4, r * .2) : c.rect(-r * 1.1, -r * .7, r * .6, r * 1.4)); c.fillStyle = hsl(h, 25, 22); c.fill(); hContour(c, h, .6);
      c.fillStyle = '#20252e'; c.fillRect(r * .2, -r * .2, r * 1.5, r * .4); c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 2; c.strokeRect(r * .2, -r * .2, r * 1.5, r * .4);
      c.fillStyle = hsl(h, 40, 55); c.fillRect(r * .3, -r * .26, r * .5, r * .12);
      hForme(c, () => c.arc(0, 0, r * .85, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      hForme(c, () => c.arc(r * .1, 0, r * .45, -1.2, 1.2)); c.fillStyle = hsl(h, 80, 70, .55); c.fill();
      if (m.vise > 0) { c.globalCompositeOperation = 'lighter'; c.drawImage(glow(hsl(h, 100, 70, .9), r * .9), r * 1.7 - r * .9, -r * .9); c.globalCompositeOperation = 'source-over'; }
      hReflet(c, r * .85); break;
    }
    case 'kamikaze': {
      // bombe vivante : coque sombre fissurée de lumière, mèche qui crépite, clignote avant d'exploser
      const bl = m.boom !== undefined ? (Math.sin(m.boom * 40) > 0 ? 1 : 0) : 0;
      for (const s of [-1, 1]) patte(-r * .2, s * r * .7, -r * .2 + pas * s * r * .35, s * r * 1.25, r * .17);
      hForme(c, () => c.arc(0, 0, r, 0, TAU)); const gk = c.createRadialGradient(-r * .35, -r * .4, 1, 0, 0, r * 1.2); gk.addColorStop(0, bl || fl ? '#fff' : '#5a4a50'); gk.addColorStop(1, '#120a0e'); c.fillStyle = gk; c.fill(); hContour(c, h);
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = hsl(h, 100, 60, .9); c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const a = i * 1.7 + .4; c.beginPath(); c.moveTo(Math.cos(a) * r * .2, Math.sin(a) * r * .2); c.lineTo(Math.cos(a + .3) * r * .6, Math.sin(a + .3) * r * .6); c.lineTo(Math.cos(a) * r * .92, Math.sin(a) * r * .92); c.stroke(); }
      c.drawImage(glow('rgba(255,210,90,.9)', r * .6), -r * 1.3 - r * .6, -r * .6); c.globalCompositeOperation = 'source-over';
      c.strokeStyle = '#6a5038'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * .9, 0); c.quadraticCurveTo(-r * 1.2, -r * .3, -r * 1.3, 0); c.stroke();
      hReflet(c, r); break;
    }
    case 'brute': {
      // colosse en armure : gros poings qui balancent, cornes, plaques
      for (const s of [-1, 1]) { const bal = pas * s * r * .25; hForme(c, () => c.arc(r * .25 + bal, s * r * 1.05, r * .42, 0, TAU)); c.fillStyle = hPeau(c, h, r * .45, fl, 50); c.fill(); hContour(c, h, .8); }
      hForme(c, () => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + Math.PI / 6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .9); } c.closePath(); }); c.fillStyle = peau; c.fill(); hContour(c, h, 1.2);
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-r * .45, -r * .75); c.lineTo(-r * .45, r * .75); c.moveTo(r * .05, -r * .82); c.lineTo(r * .05, r * .82); c.stroke();
      c.fillStyle = '#e8dcc4'; for (const s of [-1, 1]) { hForme(c, () => { c.moveTo(r * .65, s * r * .3); c.quadraticCurveTo(r * 1.2, s * r * .55, r * 1.35, s * r * .15); c.lineTo(r * .7, s * r * .12); c.closePath(); }); c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(0,0,0,.7)'; c.stroke(); }
      hOeil(c, r * .6, -r * .18, r * .09, 10); hOeil(c, r * .6, r * .18, r * .09, 10);
      hReflet(c, r); break;
    }
    case 'lanceur': {
      // artilleur : deux pattes, gros mortier dressé (vu de dessus), sacoche d'obus
      for (const s of [-1, 1]) patte(0, s * r * .6, pas * s * r * .4, s * r * 1.2, r * .19);
      hForme(c, () => c.ellipse(0, 0, r, r * .85, 0, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.fillStyle = hsl(30, 30, 24); hForme(c, () => c.ellipse(-r * .75, 0, r * .35, r * .5, 0, 0, TAU)); c.fill(); hContour(c, 30, .5);
      hForme(c, () => c.arc(r * .2, 0, r * .55, 0, TAU)); const gm = c.createRadialGradient(r * .2, 0, 1, r * .2, 0, r * .55); gm.addColorStop(0, '#0a0c08'); gm.addColorStop(.7, '#2a3020'); gm.addColorStop(1, '#6a7a50'); c.fillStyle = gm; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.9)'; c.stroke();
      hOeil(c, r * .75, -r * .45, r * .09, h); break;
    }
    case 'bouclier': {
      // soldat derrière un grand bouclier bombé (riveté), pointe de lance qui dépasse
      c.strokeStyle = '#8a7a5a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-r * .4, r * .55); c.lineTo(r * 1.9, r * .55); c.stroke();
      c.fillStyle = '#e0e6ee'; hForme(c, () => { c.moveTo(r * 2.2, r * .55); c.lineTo(r * 1.8, r * .4); c.lineTo(r * 1.8, r * .7); c.closePath(); }); c.fill();
      hForme(c, () => c.arc(-r * .1, 0, r * .85, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      const ba = m.bash > 0 ? r * .35 : 0;
      hForme(c, () => { c.arc(ba, 0, r + 7, -1.15, 1.15); c.arc(ba, 0, r + 1, 1.15, -1.15, true); c.closePath(); });
      const gb = c.createLinearGradient(ba + r, -r, ba + r + 6, r); gb.addColorStop(0, '#e9f1ff'); gb.addColorStop(.5, '#7d93b5'); gb.addColorStop(1, '#2a3550'); c.fillStyle = gb; c.fill(); hContour(c, 214, .9);
      c.fillStyle = '#ffe9a8'; for (const a of [-.8, 0, .8]) { c.beginPath(); c.arc(ba + Math.cos(a) * (r + 4), Math.sin(a) * (r + 4), 1.6, 0, TAU); c.fill(); }
      hOeil(c, r * .3, 0, r * .1, h); break;
    }
    case 'essaim': {
      // insecte : abdomen rayé, ailes translucides qui battent vite
      c.globalAlpha *= .55; c.fillStyle = hsl(h, 60, 90); const bat = Math.sin(t * 45 + m.ph) * .45;
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(-r * .1, s * r * .9, r * .95, r * .38, s * (.6 + bat), 0, TAU); c.fill(); }
      c.globalAlpha /= .55;
      hForme(c, () => c.ellipse(-r * .55, 0, r * .75, r * .5, 0, 0, TAU)); c.fillStyle = hPeau(c, h, r * .7, fl, 52); c.fill(); hContour(c, h, .7);
      c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1.5; for (const x of [-.4, -.75]) { c.beginPath(); c.moveTo(x * r, -r * .45); c.lineTo(x * r, r * .45); c.stroke(); }
      hForme(c, () => c.arc(r * .4, 0, r * .55, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h, .7);
      c.strokeStyle = hsl(h, 60, 30); c.lineWidth = 1.5; c.beginPath(); c.moveTo(r * 1.4, 0); c.lineTo(r * .9, 0); c.stroke();
      hOeil(c, r * .65, -r * .2, r * .13, h); hOeil(c, r * .65, r * .2, r * .13, h); break;
    }
    case 'foreur': {
      // à l'air libre : chenilles, corps blindé, foret en spirale qui tourne
      c.fillStyle = '#2a241c'; for (const s of [-1, 1]) { c.fillRect(-r * .9, s * r * .62 - r * .2, r * 1.5, r * .4); c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 1.5; c.strokeRect(-r * .9, s * r * .62 - r * .2, r * 1.5, r * .4); c.strokeStyle = '#6a5a40'; for (let i = 0; i < 5; i++) { const x = -r * .9 + ((i * r * .3 + t * 60) % (r * 1.5)); c.beginPath(); c.moveTo(x, s * r * .62 - r * .2); c.lineTo(x, s * r * .62 + r * .2); c.stroke(); } }
      hForme(c, () => c.roundRect ? c.roundRect(-r * .8, -r * .55, r * 1.3, r * 1.1, r * .3) : c.rect(-r * .8, -r * .55, r * 1.3, r * 1.1)); c.fillStyle = peau; c.fill(); hContour(c, h);
      hForme(c, () => { c.moveTo(r * .45, -r * .5); c.lineTo(r * 1.6, 0); c.lineTo(r * .45, r * .5); c.closePath(); }); const gf = c.createLinearGradient(0, -r * .5, 0, r * .5); gf.addColorStop(0, '#e2e6ea'); gf.addColorStop(.5, '#8a929c'); gf.addColorStop(1, '#3a4048'); c.fillStyle = gf; c.fill(); hContour(c, 210, .7);
      c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const x = r * .5 + ((i * r * .28 + t * 40) % (r * 1.1)), w = r * .5 * (1 - (x - r * .45) / (r * 1.15)); c.beginPath(); c.moveTo(x, -w); c.lineTo(x + r * .12, w); c.stroke(); }
      hOeil(c, -r * .1, 0, r * .1, h); hReflet(c, r * .8); break;
    }
    case 'chaman': {
      // robe à capuche, bâton surmonté d'un orbe vert, runes qui tournent autour
      hForme(c, () => { c.moveTo(r * .9, 0); c.lineTo(-r * 1.1, r * (1 + .08 * pas)); c.quadraticCurveTo(-r * .5, 0, -r * 1.1, -r * (1 + .08 * pas)); c.closePath(); }); c.fillStyle = peau; c.fill(); hContour(c, h);
      hForme(c, () => c.arc(r * .2, 0, r * .5, 0, TAU)); c.fillStyle = hsl(h, 30, 14); c.fill(); hContour(c, h, .6);
      c.strokeStyle = '#7a5a34'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-r * .2, r * .8); c.lineTo(r * 1.3, r * .8); c.stroke();
      hOeil(c, r * 1.4, r * .8, r * .2, h); hOeil(c, r * .35, -r * .15, r * .08, h); hOeil(c, r * .35, r * .15, r * .08, h);
      c.rotate(-(m.face || 0)); c.globalCompositeOperation = 'lighter'; c.fillStyle = hsl(h, 100, 70, .55); c.font = `700 ${Math.round(r * .55)}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * TAU / 4; c.fillText('ᚱᛟᚦᛉ'[i], Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6); } c.globalCompositeOperation = 'source-over'; break;
    }
    case 'semeur': {
      // petit porteur courbé sous un gros sac de mines, petites pattes
      for (const s of [-1, 1]) patte(r * .2, s * r * .55, r * .2 + pas * s * r * .4, s * r * 1.12, r * .17);
      hForme(c, () => c.ellipse(-r * .55, 0, r * .8, r * .85, 0, 0, TAU)); const gs = c.createRadialGradient(-r * .8, -r * .4, 1, -r * .55, 0, r); gs.addColorStop(0, '#a08860'); gs.addColorStop(1, '#3a2c18'); c.fillStyle = gs; c.fill(); hContour(c, 40, .8);
      c.fillStyle = '#ffd23c'; for (const [x, y] of [[-.7, -.3], [-.4, .35], [-.9, .25]]) { c.beginPath(); c.arc(x * r, y * r, r * .12, 0, TAU); c.fill(); }
      hForme(c, () => c.arc(r * .35, 0, r * .6, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      hOeil(c, r * .65, 0, r * .12, h); hReflet(c, r * .6); break;
    }
    case 'spectre': {
      // fantôme : traîne ondulante, orbites creuses lumineuses
      hForme(c, () => { c.arc(r * .2, 0, r, -Math.PI / 2, Math.PI / 2); for (let i = 0; i <= 6; i++) { const y = r - i * r / 3; c.lineTo(-r * (1.1 + .3 * Math.sin(t * 8 + i + (m.ph || 0)) * (i % 2 ? 1 : -1)), y); } c.closePath(); });
      const gp = c.createRadialGradient(r * .1, -r * .2, 1, 0, 0, r * 1.3); gp.addColorStop(0, fl ? '#fff' : hsl(h, 70, 82)); gp.addColorStop(.6, hsl(h, 60, 45, .8)); gp.addColorStop(1, hsl(h, 60, 15, .4)); c.fillStyle = gp; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = hsl(h, 90, 85, .8); c.stroke();
      for (const s of [-1, 1]) { c.fillStyle = '#0a0414'; c.beginPath(); c.ellipse(r * .5, s * r * .3, r * .2, r * .14, 0, 0, TAU); c.fill(); hOeil(c, r * .52, s * r * .3, r * .06, h); }
      break;
    }
    case 'sauteur': {
      // grenouille de guerre : grosses pattes arrière repliées, dos bosselé, yeux en haut de la tête
      const pli = m.bond ? 1 : (m.repos > 0 ? -.3 : .2 * pas);
      for (const s of [-1, 1]) { patte(-r * .3, s * r * .6, -r * (1 + .3 * pli), s * r * 1.15, r * .3); patte(-r * (1 + .3 * pli), s * r * 1.15, -r * (.2 - .6 * pli), s * r * 1.3, r * .24); patte(r * .45, s * r * .5, r * .8, s * r * .95, r * .16); }
      hForme(c, () => c.ellipse(0, 0, r * 1.05, r * .88, 0, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.fillStyle = hsl(h, 50, 30, .7); for (const [x, y] of [[-.3, -.3], [-.5, .25], [-.05, .1]]) { c.beginPath(); c.arc(x * r, y * r, r * .14, 0, TAU); c.fill(); }
      for (const s of [-1, 1]) { hForme(c, () => c.arc(r * .6, s * r * .45, r * .3, 0, TAU)); c.fillStyle = hPeau(c, h, r * .3, fl, 70); c.fill(); hContour(c, h, .6); hOeil(c, r * .68, s * r * .45, r * .1, 50); }
      c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(r * .55, 0, r * .45, -.6, .6); c.stroke();
      hReflet(c, r); break;
    }
    case 'rayon': {
      // prisme de cristal : facettes éclairées, lentille centrale qui se charge
      const charge = m.tir ? Math.min(1, m.tir.t / 1.1) : 0;
      hForme(c, () => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c.lineTo(Math.cos(a) * r * (i % 2 ? .85 : 1.15), Math.sin(a) * r * (i % 2 ? .85 : 1.15)); } c.closePath(); });
      c.fillStyle = peau; c.fill(); hContour(c, h);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * (i % 2 ? .85 : 1.15), Math.sin(a) * r * (i % 2 ? .85 : 1.15)); c.stroke(); }
      c.fillStyle = hsl(h, 40, 15); c.beginPath(); c.arc(r * .55, 0, r * .38, 0, TAU); c.fill();
      hOeil(c, r * .55, 0, r * (.14 + .2 * charge), charge > .7 ? 0 : h);
      break;
    }
    case 'empoisonneur': {
      // alchimiste masqué, grosse fiole verte qui bouillonne sur le dos
      for (const s of [-1, 1]) patte(r * .1, s * r * .55, r * .1 + pas * s * r * .35, s * r * 1.1, r * .17);
      hForme(c, () => c.arc(-r * .6, 0, r * .62, 0, TAU)); const gf = c.createRadialGradient(-r * .75, -r * .2, 1, -r * .6, 0, r * .62); gf.addColorStop(0, '#d8ff8a'); gf.addColorStop(.6, '#5ab82a'); gf.addColorStop(1, '#1e4a10'); c.fillStyle = gf; c.fill(); hContour(c, 95, .8);
      c.fillStyle = 'rgba(230,255,180,.8)'; for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; c.beginPath(); c.arc(-r * .6 + Math.sin(i * 2 + t) * r * .2, r * .3 - k * r * .7, r * .08 * (1 - k) + 1, 0, TAU); c.fill(); }
      hForme(c, () => c.arc(r * .3, 0, r * .7, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.fillStyle = '#2a2a24'; c.beginPath(); c.ellipse(r * .65, 0, r * .3, r * .42, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) hOeil(c, r * .7, s * r * .17, r * .08, h);
      break;
    }
    case 'harponneur': {
      // chasseur : rouleau de corde sur le dos, long lance-harpon
      for (const s of [-1, 1]) patte(0, s * r * .55, pas * s * r * .35, s * r * 1.1, r * .17);
      c.strokeStyle = '#a88a5a'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-r * .55, 0, r * (.2 + i * .14), 0, TAU); c.stroke(); }
      c.fillStyle = '#2a2420'; c.fillRect(r * .1, -r * .18, r * 1.6, r * .36); c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 2; c.strokeRect(r * .1, -r * .18, r * 1.6, r * .36);
      if (!(m.vise2 > 0) || true) { c.fillStyle = '#d8dde4'; c.beginPath(); c.moveTo(r * 2.1, 0); c.lineTo(r * 1.7, -r * .25); c.lineTo(r * 1.75, 0); c.lineTo(r * 1.7, r * .25); c.closePath(); c.fill(); }
      hForme(c, () => c.arc(0, 0, r * .75, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      hOeil(c, r * .4, -r * .18, r * .09, h); hOeil(c, r * .4, r * .18, r * .09, h); hReflet(c, r * .75);
      break;
    }
    case 'guerisseuse': {
      // prêtresse : robe claire, auréole dorée, mains qui brillent de vert
      hForme(c, () => { c.moveTo(r * .9, 0); c.quadraticCurveTo(0, r * 1.2, -r * 1.05, r * .85); c.quadraticCurveTo(-r * .6, 0, -r * 1.05, -r * .85); c.quadraticCurveTo(0, -r * 1.2, r * .9, 0); });
      const gr = c.createRadialGradient(-r * .3, -r * .3, 1, 0, 0, r * 1.2); gr.addColorStop(0, fl ? '#fff' : '#f4fff0'); gr.addColorStop(.6, hsl(h, 40, 62)); gr.addColorStop(1, hsl(h, 50, 22)); c.fillStyle = gr; c.fill(); hContour(c, h);
      hForme(c, () => c.arc(r * .25, 0, r * .42, 0, TAU)); c.fillStyle = hsl(h, 30, 80); c.fill(); hContour(c, h, .5);
      c.strokeStyle = 'rgba(255,220,120,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(r * .25, 0, r * .62, r * .62, 0, 0, TAU); c.stroke();
      for (const s of [-1, 1]) hOeil(c, r * .75, s * r * .55, r * .12, h);
      break;
    }
    case 'givre': {
      // gardien de glace : corps de cristal entouré de pointes de glace
      c.fillStyle = 'rgba(220,245,255,.9)'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * .3; c.beginPath(); c.moveTo(Math.cos(a - .12) * r * .9, Math.sin(a - .12) * r * .9); c.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); c.lineTo(Math.cos(a + .12) * r * .9, Math.sin(a + .12) * r * .9); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,80,120,.8)'; c.lineWidth = 1; c.stroke(); }
      hForme(c, () => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-r * .6, -r * .5); c.lineTo(r * .2, r * .1); c.lineTo(-r * .2, r * .6); c.stroke();
      hOeil(c, r * .5, -r * .2, r * .1, 195); hOeil(c, r * .5, r * .2, r * .1, 195); hReflet(c, r);
      break;
    }
    case 'tourelle': {
      // socle octogonal ancré, tête tournante à deux canons, cœur qui chauffe avant la salve
      hForme(c, () => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + Math.PI / 8; c.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05); } c.closePath(); });
      c.fillStyle = '#2a2a34'; c.fill(); hContour(c, h, .9);
      c.fillStyle = '#4a4a58'; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + Math.PI / 4; c.beginPath(); c.arc(Math.cos(a) * r * .8, Math.sin(a) * r * .8, r * .12, 0, TAU); c.fill(); }
      for (const s2 of [0, Math.PI]) { c.save(); c.rotate(s2); c.fillStyle = '#1a1c22'; c.fillRect(r * .3, -r * .2, r * 1.15, r * .4); c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 2; c.strokeRect(r * .3, -r * .2, r * 1.15, r * .4); c.restore(); }
      hForme(c, () => c.arc(0, 0, r * .58, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h, .8);
      hOeil(c, 0, 0, r * (m.salve > 0 ? .3 : .16), h); break;
    }
    case 'sniper': {
      // tireur couché sous une cape, long fusil à lunette (reflet)
      hForme(c, () => c.ellipse(-r * .2, 0, r * 1.05, r * .8, 0, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.fillStyle = hsl(h, 30, 18); hForme(c, () => { c.moveTo(-r * 1.2, -r * .7); c.quadraticCurveTo(-r * .3, -r * 1.1, r * .3, -r * .5); c.lineTo(r * .3, r * .5); c.quadraticCurveTo(-r * .3, r * 1.1, -r * 1.2, r * .7); c.closePath(); }); c.fill();
      c.fillStyle = '#1c1e24'; c.fillRect(r * .2, -r * .14, r * 2.1, r * .28); c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 1.5; c.strokeRect(r * .2, -r * .14, r * 2.1, r * .28);
      c.fillStyle = '#3a3e48'; c.fillRect(r * .6, -r * .34, r * .6, r * .2);
      hOeil(c, r * 1.2, -r * .24, r * .1, m.prep ? 0 : 200); break;
    }
    case 'pylone': {
      // tour plantée : socle carré, quatre jambes, boule chargée d'éclairs
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + Math.PI / 4; patte(Math.cos(a) * r * .4, Math.sin(a) * r * .4, Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15, r * .2); }
      hForme(c, () => c.rect(-r * .6, -r * .6, r * 1.2, r * 1.2)); c.fillStyle = '#3a3428'; c.fill(); hContour(c, h, .8);
      hForme(c, () => c.arc(0, 0, r * .5, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h, .7);
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,240,140,.9)'; c.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) { const a = t * 7 + i * 2.1; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * .5 + Math.sin(t * 40 + i) * 3, Math.sin(a) * r * .5); c.lineTo(Math.cos(a + .3) * r * 1.1, Math.sin(a + .3) * r * 1.1); c.stroke(); }
      c.globalCompositeOperation = 'source-over'; hOeil(c, 0, 0, r * .2, 55); break;
    }
    case 'brasier': {
      // vasque de pierre pleine de flammes, deux bras de lave
      for (const s2 of [-1, 1]) patte(0, s2 * r * .7, r * .5, s2 * r * 1.2, r * .24);
      hForme(c, () => c.arc(0, 0, r, 0, TAU)); c.fillStyle = '#3a2a22'; c.fill(); hContour(c, h);
      const gf = c.createRadialGradient(0, 0, 1, 0, 0, r * .8); gf.addColorStop(0, '#fff2b0'); gf.addColorStop(.4, '#ffaa30'); gf.addColorStop(1, '#a02a08'); c.fillStyle = gf; c.beginPath(); c.arc(0, 0, r * .75, 0, TAU); c.fill();
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * 2, d = r * .35 * (1 + .3 * Math.sin(t * 9 + i)); c.drawImage(glow('rgba(255,180,60,.7)', r * .4), Math.cos(a) * d - r * .4, Math.sin(a) * d - r * .4); } c.globalCompositeOperation = 'source-over';
      hOeil(c, r * .5, 0, r * .12, 40); break;
    }
    case 'teleporteur': {
      // cristal violet en losange, trois petites orbes qui gravitent
      hForme(c, () => { c.moveTo(r * 1.2, 0); c.lineTo(0, r * .85); c.lineTo(-r * 1.2, 0); c.lineTo(0, -r * .85); c.closePath(); }); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-r * 1.2, 0); c.lineTo(r * 1.2, 0); c.moveTo(0, -r * .85); c.lineTo(0, r * .85); c.stroke();
      c.rotate(-(m.face || 0)); for (let i = 0; i < 3; i++) { const a2 = t * 3 + i * TAU / 3; hOeil(c, Math.cos(a2) * r * 1.4, Math.sin(a2) * r * 1.4, r * .13, h); } c.rotate(m.face || 0);
      hOeil(c, r * .3, 0, r * .16, h); break;
    }
    case 'ricocheur': {
      // boule blindée à pare-chocs en chevrons, canon court
      c.fillStyle = '#1e2228'; c.fillRect(r * .4, -r * .2, r * .9, r * .4);
      hForme(c, () => c.arc(0, 0, r, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.strokeStyle = hsl(h, 80, 75); c.lineWidth = 2.5; for (let i = 0; i < 4; i++) { const a2 = i * TAU / 4 + Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a2 - .3) * r * .55, Math.sin(a2 - .3) * r * .55); c.lineTo(Math.cos(a2) * r * .85, Math.sin(a2) * r * .85); c.lineTo(Math.cos(a2 + .3) * r * .55, Math.sin(a2 + .3) * r * .55); c.stroke(); }
      hOeil(c, r * .2, 0, r * .14, h); hReflet(c, r); break;
    }
    case 'tisseur': {
      // araignée : huit pattes, gros abdomen rayé, petite tête
      for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) { const ax = r * (.35 - i * .3), k = Math.sin(t * 12 + i * 1.4 + (s2 > 0 ? 0 : 1)) * .25; patte(ax, s2 * r * .4, ax + r * (.5 - i * .25) + k * r * .3, s2 * r * 1.3, r * .13); }
      hForme(c, () => c.ellipse(-r * .45, 0, r * .85, r * .72, 0, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; for (const x of [-.25, -.6]) { c.beginPath(); c.moveTo(x * r, -r * .62); c.lineTo(x * r, r * .62); c.stroke(); }
      hForme(c, () => c.arc(r * .55, 0, r * .42, 0, TAU)); c.fillStyle = hPeau(c, h, r * .45, fl, 55); c.fill(); hContour(c, h, .6);
      for (const [x, y] of [[.75, -.15], [.75, .15], [.62, -.25], [.62, .25]]) hOeil(c, x * r, y * r, r * .06, 0); break;
    }
    case 'mortier': {
      // gros canon de siège sur socle carré, bouche énorme vue de dessus
      hForme(c, () => c.rect(-r, -r, r * 2, r * 2)); c.fillStyle = '#2e2a22'; c.fill(); hContour(c, h, .9);
      c.fillStyle = '#4a4436'; for (const [x, y] of [[-.75, -.75], [.75, -.75], [-.75, .75], [.75, .75]]) { c.beginPath(); c.arc(x * r, y * r, r * .12, 0, TAU); c.fill(); }
      hForme(c, () => c.arc(r * .15, 0, r * .75, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      const gm = c.createRadialGradient(r * .2, 0, 1, r * .2, 0, r * .5); gm.addColorStop(0, '#050604'); gm.addColorStop(1, '#3a3a2a'); c.fillStyle = gm; c.beginPath(); c.arc(r * .2, 0, r * .48, 0, TAU); c.fill();
      if (m.prep) hOeil(c, r * .2, 0, r * .2, 30); break;
    }
    case 'barriere': {
      // colonne à deux émetteurs : les pointes s'allument quand le mur se dresse
      hForme(c, () => c.arc(0, 0, r * .9, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      for (const s2 of [-1, 1]) { c.fillStyle = '#2a3440'; c.fillRect(r * .3, s2 * r * .55 - r * .15, r * .9, r * .3); c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 1.5; c.strokeRect(r * .3, s2 * r * .55 - r * .15, r * .9, r * .3); hOeil(c, r * 1.2, s2 * r * .55, r * .1, h); }
      hOeil(c, 0, 0, r * .2, h); break;
    }
    case 'vortex': {
      // disque sombre dont les bras en spirale tournent, cœur noir
      hForme(c, () => c.arc(0, 0, r, 0, TAU)); const gv = c.createRadialGradient(0, 0, 1, 0, 0, r); gv.addColorStop(0, '#000'); gv.addColorStop(.5, hsl(h, 60, 25)); gv.addColorStop(1, hsl(h, 70, 55)); c.fillStyle = gv; c.fill(); hContour(c, h);
      c.rotate(-(m.face || 0) + (m.rot || 0)); c.strokeStyle = hsl(h, 90, 80, .85); c.lineWidth = 2;
      for (let i = 0; i < 4; i++) { c.beginPath(); for (let k = 0; k <= 12; k++) { const u = k / 12, a2 = i * TAU / 4 + u * 2.6; c.lineTo(Math.cos(a2) * r * (.15 + .85 * u), Math.sin(a2) * r * (.15 + .85 * u)); } c.stroke(); }
      break;
    }
    case 'arpenteur': {
      // géomètre de pierre : socle carré, équerre lumineuse qui tourne
      hForme(c, () => c.rect(-r * .9, -r * .9, r * 1.8, r * 1.8)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.rotate(-(m.face || 0) + t * .8); c.strokeStyle = hsl(h, 95, 70); c.lineWidth = 3; c.beginPath(); c.moveTo(-r * .55, -r * .55); c.lineTo(r * .55, -r * .55); c.lineTo(r * .55, r * .55); c.stroke(); c.rotate((m.face || 0) - t * .8);
      for (const [x, y] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) { c.fillStyle = hsl(h, 80, 60); c.beginPath(); c.arc(x * r, y * r, r * .14, 0, TAU); c.fill(); }
      hOeil(c, 0, 0, r * .2, h); break;
    }
    case 'geolier': {
      // gardien en armure, anneau de clés-barreaux autour du corps
      hForme(c, () => c.arc(0, 0, r * .85, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.strokeStyle = '#2a2418'; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + t * .6; c.beginPath(); c.moveTo(Math.cos(an) * r * .5, Math.sin(an) * r * .5); c.lineTo(Math.cos(an) * r * 1.05, Math.sin(an) * r * 1.05); c.stroke(); }
      c.strokeStyle = hsl(h, 90, 65); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); c.stroke();
      hOeil(c, r * .3, -r * .18, r * .12, h); hOeil(c, r * .3, r * .18, r * .12, h); break;
    }
    case 'sceau': {
      // disque gravé d'une étoile, pointes qui tournent
      hForme(c, () => c.arc(0, 0, r, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.rotate(t * 1.5); c.strokeStyle = hsl(h, 95, 78); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 5; i++) { const an = -Math.PI / 2 + i * TAU * 2 / 5; c.lineTo(Math.cos(an) * r * .75, Math.sin(an) * r * .75); } c.stroke(); c.rotate(-t * 1.5);
      hOeil(c, r * .35, 0, r * .15, h); break;
    }
    case 'permuteur': {
      // disque coupé en deux couleurs, flèches d'échange
      hForme(c, () => c.arc(0, 0, r, 0, TAU)); c.fillStyle = peau; c.fill(); hContour(c, h);
      c.fillStyle = hsl((h + 180) % 360, 60, 45); c.beginPath(); c.arc(0, 0, r * .92, -Math.PI / 2, Math.PI / 2); c.arc(0, r * .46, r * .46, Math.PI / 2, -Math.PI / 2, true); c.arc(0, -r * .46, r * .46, Math.PI / 2, -Math.PI / 2); c.fill();
      hOeil(c, 0, -r * .46, r * .12, h); hOeil(c, 0, r * .46, r * .12, (h + 180) % 360); break;
    }
  }
  // élite : liseré doré et couronne
  if (m.elite) { c.strokeStyle = '#ffd36a'; c.lineWidth = 2.5; c.shadowColor = '#ffb020'; c.shadowBlur = 10; c.beginPath(); c.arc(0, 0, r * 1.3, 0, TAU); c.stroke(); c.shadowBlur = 0; c.fillStyle = '#ffd36a'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-r * .2, i * r * .35 - r * .12); c.lineTo(-r * .75, i * r * .35); c.lineTo(-r * .2, i * r * .35 + r * .12); c.fill(); } }
  if (m.prep) { const k = Math.min(1, m.prep.t / m.prep.dur); c.save(); c.globalAlpha *= .2 + .35 * k * (.6 + .4 * Math.sin(t * 30)); c.fillStyle = k > .7 ? '#ff5050' : '#ffd070'; c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); c.fill(); c.restore(); }
  if (m.flash > 0 && !fl) { c.globalAlpha *= Math.min(1, m.flash) * .45; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
  c.restore();
  if (menu) return;
  // annonces : visée du tireur, explosion du kamikaze, charge de la brute, saut du spectre
  if (m.type === 'tireur' && m.vise > 0) { c.save(); c.strokeStyle = hsl(h, 100, 70, .35 + .4 * (1 - m.vise / .45)); c.lineWidth = 2; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(m.viseA) * 900, m.y + Math.sin(m.viseA) * 900); c.stroke(); c.restore(); }
  if (m.type === 'kamikaze' && m.boom !== undefined) { const k = Math.min(1, m.boom / .75); c.fillStyle = `rgba(255,40,80,${.12 + .18 * k})`; c.beginPath(); c.arc(m.x, m.y, 78, 0, TAU); c.fill(); c.strokeStyle = ROUGE; c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y, 78 * k, 0, TAU); c.stroke(); }
  if (m.type === 'brute' && m.charge && m.charge.t < .8) { const L = 540 * .45, a = m.charge.a, k = m.charge.t / .8; c.save(); c.strokeStyle = ROUGE; c.lineCap = 'round'; c.globalAlpha = .12 + .18 * k; c.lineWidth = r * 2; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(a) * L, m.y + Math.sin(a) * L); c.stroke(); c.globalAlpha = .5 + .4 * k; c.lineWidth = 2; c.setLineDash([8, 6]); c.stroke(); c.restore(); }
  if ((m.type === 'spectre' || m.type === 'teleporteur') && m.saut) { const k = m.saut.t / .6; c.strokeStyle = hsl(h, 90, 75, .85); c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.arc(m.saut.x, m.saut.y, r * (2.6 - 1.6 * k), 0, TAU); c.stroke(); c.setLineDash([]); hOeil(c, m.saut.x, m.saut.y, 3, h); }
  if (m.prep) {
    const P = m.prep, k = Math.min(1, P.t / P.dur), rouge = k > .7, col = rouge ? 'rgba(255,60,80,' : 'rgba(255,190,90,';
    c.save();
    // cercle qui se resserre autour de l'ennemi : l'attaque part quand il touche le corps
    c.strokeStyle = col + (.45 + .5 * k) + ')'; c.lineWidth = 2.5; c.beginPath(); c.arc(m.x, m.y, r * (2.4 - 1.2 * k), 0, TAU); c.stroke();
    const portees = { morsure: m.r + 75, taille: m.r + 95, bash: m.r + 65, plonge: 140 };
    if (portees[P.action]) { // coup au corps à corps : un arc rouge montre où il va frapper
      const L = portees[P.action]; c.fillStyle = col + (.12 + .22 * k) + ')'; c.beginPath(); c.moveTo(m.x, m.y); c.arc(m.x, m.y, L, P.a - .55, P.a + .55); c.closePath(); c.fill();
      c.strokeStyle = col + (.6 + .3 * k) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y, L, P.a - .55, P.a + .55); c.stroke();
    }
    if (P.action === 'poing') { const x = m.x + Math.cos(P.a) * m.r * 1.2, y = m.y + Math.sin(P.a) * m.r * 1.2; c.fillStyle = col + (.12 + .2 * k) + ')'; c.beginPath(); c.arc(x, y, 70, 0, TAU); c.fill(); c.strokeStyle = col + '.85)'; c.beginPath(); c.arc(x, y, 70 * k, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, 70, 0, TAU); c.stroke(); }
    if (P.action === 'givre' || P.action === 'anneau') { const R1 = P.action === 'givre' ? 118 : 175; c.fillStyle = (P.action === 'givre' ? 'rgba(170,220,255,' : 'rgba(255,230,90,') + (.08 + .16 * k) + ')'; c.beginPath(); c.arc(m.x, m.y, R1, 0, TAU); c.fill(); c.strokeStyle = col + '.85)'; c.beginPath(); c.arc(m.x, m.y, R1, 0, TAU); c.stroke(); c.beginPath(); c.arc(m.x, m.y, R1 * k, 0, TAU); c.stroke(); }
    if (P.action === 'tir') { const fige = P.t >= P.dur * .75; c.strokeStyle = fige ? 'rgba(255,50,60,.95)' : 'rgba(255,90,90,.45)'; c.lineWidth = fige ? 3 : 1.5; c.setLineDash(fige ? [] : [8, 8]); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(P.a) * 1400, m.y + Math.sin(P.a) * 1400); c.stroke(); c.setLineDash([]); }
    if (P.action === 'salve') { c.globalCompositeOperation = 'lighter'; c.drawImage(glow(hsl(h, 100, 65, .6 * k), r * 2.4), m.x - r * 2.4, m.y - r * 2.4); for (const s2 of [0, Math.PI]) { c.strokeStyle = col + (.3 + .4 * k) + ')'; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(P.a + s2) * 300, m.y + Math.sin(P.a + s2) * 300); c.stroke(); c.setLineDash([]); } }
    if (P.action === 'mur') { c.strokeStyle = col + (.4 + .5 * k) + ')'; c.lineWidth = 2 + 3 * k; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(P.a) * 1400, m.y + Math.sin(P.a) * 1400); c.stroke(); c.setLineDash([]); }
    if (P.action === 'aspire') { c.strokeStyle = 'rgba(170,140,255,' + (.35 + .5 * k) + ')'; c.lineWidth = 2; c.setLineDash([10, 8]); c.lineDashOffset = t * 30; c.beginPath(); c.arc(m.x, m.y, 280, 0, TAU); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(m.x, m.y, 280 * (1 - k) + m.r, 0, TAU); c.stroke(); }
    if (P.action === 'echange' && G.p) { const q = (Coop.actif() && m.proie) || G.p; c.strokeStyle = 'rgba(255,120,200,' + (.4 + .5 * k) + ')'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(q.x, q.y); c.stroke(); c.setLineDash([]); for (const [x, y] of [[m.x, m.y], [q.x, q.y]]) { c.beginPath(); c.arc(x, y, 40 * (1.4 - .4 * k), 0, TAU); c.stroke(); } }
    if (P.action === 'anneau8') { c.strokeStyle = col + (.4 + .5 * k) + ')'; c.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a2 = a0Anneau(m) + i * TAU / 8; c.beginPath(); c.moveTo(m.x + Math.cos(a2) * r * 1.5, m.y + Math.sin(a2) * r * 1.5); c.lineTo(m.x + Math.cos(a2) * r * (1.5 + 2 * k), m.y + Math.sin(a2) * r * (1.5 + 2 * k)); c.stroke(); } }
    if (P.action === 'obus' || P.action === 'fiole' || P.action === 'rebond' || P.action === 'toile' || P.action === 'barrage' || P.action === 'boule' || P.action === 'trait' || P.action === 'sort' || P.action === 'eventail' || P.action === 'bond' || P.action === 'cage' || P.action === 'sceaux') { c.globalCompositeOperation = 'lighter'; c.drawImage(glow((rouge ? 'rgba(255,90,90,' : 'rgba(255,210,120,') + (.5 + .4 * k) + ')', r * 1.1), m.x + Math.cos(P.a) * r - r * 1.1, m.y + Math.sin(P.a) * r - r * 1.1); }
    c.restore();
  }
  if (m.type === 'sauteur' && m.bond) { const b = m.bond, k = Math.min(1, b.t / b.dur); c.fillStyle = `rgba(255,60,120,${.1 + .18 * k})`; c.beginPath(); c.arc(b.x1, b.y1, 65, 0, TAU); c.fill(); c.strokeStyle = ROUGE; c.lineWidth = 2; c.beginPath(); c.arc(b.x1, b.y1, 65, 0, TAU); c.stroke(); c.beginPath(); c.arc(b.x1, b.y1, 65 * k, 0, TAU); c.stroke(); }
  if (m.type === 'rayon' && m.tir) {
    const T2 = m.tir, ex = m.x + Math.cos(T2.a) * 900, ey = m.y + Math.sin(T2.a) * 900;
    c.save();
    if (T2.t < 1.1) { c.strokeStyle = T2.t < .8 ? hsl(h, 100, 75, .45) : 'rgba(255,70,90,.85)'; c.lineWidth = T2.t < .8 ? 1.5 : 2.5; c.setLineDash(T2.t < .8 ? [6, 8] : []); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(ex, ey); c.stroke(); }
    else if (T2.t < 1.55) { c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.strokeStyle = hsl(h, 100, 60, .5); c.lineWidth = 26; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = '#f2ffff'; c.lineWidth = 8; c.stroke(); }
    c.restore();
  }
  if (m.type === 'harponneur' && m.vise2 > 0) { c.save(); c.strokeStyle = 'rgba(255,190,120,.7)'; c.lineWidth = 2; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(m.viseA) * 560, m.y + Math.sin(m.viseA) * 560); c.stroke(); c.restore(); }
  if (m.type === 'guerisseuse' && m.soigne && !m.soigne.dead && d2(m.x, m.y, m.soigne.x, m.soigne.y) < 260 * 260) {
    const o = m.soigne; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(120,255,160,.35)'; c.lineWidth = 9; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(o.x, o.y); c.stroke(); c.strokeStyle = 'rgba(220,255,230,.9)'; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; c.fillStyle = 'rgba(200,255,210,.9)'; c.beginPath(); c.arc(lerp(m.x, o.x, k), lerp(m.y, o.y, k), 2.5, 0, TAU); c.fill(); }
    c.restore();
  }
  if (m.hp < m.hpMax && m.spawn <= 0) barreEnnemi(c, m, h);
}
const _dessinerMinionHorde = dessinerMinion;
dessinerMinion = function (c, m) { if (m && m.horde) return dessinerEnnemi(c, m); return _dessinerMinionHorde.apply(this, arguments); };

// obus, mines, soins du chaman : au sol, avant les personnages
const _fxHorde = dessinerFx;
dessinerFx = function (c) {
  try {
    if (Horde.actif()) {
      const h = G.defi.h;
      for (const o of h.obus) {
        const k = Math.min(1, o.t / o.dur);
        if (o.sceau) {
          c.fillStyle = `rgba(255,80,160,${.08 + .16 * k})`; c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(255,120,190,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.stroke(); c.beginPath(); c.arc(o.x, o.y, o.r * k, 0, TAU); c.stroke();
          c.beginPath(); for (let i = 0; i <= 5; i++) { const an = -Math.PI / 2 + i * TAU * 2 / 5 + G.t; c.lineTo(o.x + Math.cos(an) * o.r * .7, o.y + Math.sin(an) * o.r * .7); } c.stroke();
          continue;
        }
        c.fillStyle = `rgba(200,255,80,${.08 + .14 * k})`; c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(220,255,120,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.stroke(); c.beginPath(); c.arc(o.x, o.y, o.r * k, 0, TAU); c.stroke();
        const px = lerp(o.ox, o.x, k), py = lerp(o.oy, o.y, k) - Math.sin(k * Math.PI) * 120;
        c.fillStyle = '#2a3018'; c.beginPath(); c.arc(px, py, 6, 0, TAU); c.fill(); c.strokeStyle = '#d6ff6a'; c.lineWidth = 1.5; c.stroke();
      }
      for (const mi of h.mines) {
        const arme = mi.t > mi.arme, cl = mi.boom >= 0 ? 1 : arme ? (Math.sin(G.t * 6 + mi.x) > .3 ? 1 : .35) : .3;
        if (mi.boom >= 0) { c.fillStyle = 'rgba(255,220,60,.2)'; c.beginPath(); c.arc(mi.x, mi.y, 58, 0, TAU); c.fill(); }
        c.fillStyle = '#26221a'; c.beginPath(); c.arc(mi.x, mi.y, 8, 0, TAU); c.fill(); c.strokeStyle = '#8a7a40'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = `rgba(255,214,60,${cl})`; c.beginPath(); c.arc(mi.x, mi.y, 3, 0, TAU); c.fill();
      }
      for (const w of h.toiles || []) {
        const a2 = Math.min(1, w.t / .3) * Math.min(1, w.vie / .8);
        c.save(); c.globalAlpha = a2 * .8; c.strokeStyle = 'rgba(235,235,245,.75)'; c.lineWidth = 1.3;
        for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + w.x * .01; c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(w.x + Math.cos(an) * w.r, w.y + Math.sin(an) * w.r); c.stroke(); }
        for (let k = 1; k <= 4; k++) { c.beginPath(); for (let i = 0; i <= 8; i++) { const an = i * TAU / 8 + w.x * .01, rr = w.r * k / 4 * (i % 2 ? .92 : 1); c.lineTo(w.x + Math.cos(an) * rr, w.y + Math.sin(an) * rr); } c.stroke(); }
        c.fillStyle = 'rgba(220,220,240,.08)'; c.beginPath(); c.arc(w.x, w.y, w.r, 0, TAU); c.fill(); c.restore();
      }
      for (const q of h.quarts || []) {
        const k = Math.min(1, q.t / q.dur);
        c.save();
        if (q.t < q.dur) {
          c.fillStyle = `rgba(255,120,60,${.05 + .15 * k})`; c.fillRect(q.x, q.y, q.w, q.h * k);
          c.strokeStyle = `rgba(255,110,70,${.5 + .4 * k})`; c.lineWidth = 3; c.setLineDash([14, 10]); c.lineDashOffset = -G.t * 40; c.strokeRect(q.x + 4, q.y + 4, q.w - 8, q.h - 8); c.setLineDash([]);
        } else {
          const f = Math.min(1, (q.dur + q.feu - q.t) / .4);
          c.globalAlpha = f; c.fillStyle = 'rgba(255,90,30,.22)'; c.fillRect(q.x, q.y, q.w, q.h);
          c.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 14; i++) { const u = (i * 0.618 + q.x * .001) % 1, v = (i * 0.377 + q.y * .001) % 1, fx = q.x + u * q.w, fy = q.y + v * q.h, s2 = 26 + 10 * Math.sin(G.t * 8 + i); c.drawImage(glow('rgba(255,150,50,.55)', s2), fx - s2, fy - s2); }
          c.strokeStyle = 'rgba(255,170,90,.8)'; c.lineWidth = 3; c.strokeRect(q.x + 4, q.y + 4, q.w - 8, q.h - 8);
        }
        c.restore();
      }
      for (const q of h.cages || []) {
        const k = Math.min(1, q.t / q.dur);
        c.save();
        if (!q.fait) {
          c.fillStyle = `rgba(255,210,90,${.06 + .14 * k})`; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill();
          c.strokeStyle = `rgba(255,200,80,${.5 + .4 * k})`; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, q.r, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke();
          c.lineWidth = 1.5; c.setLineDash([6, 8]); c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.stroke(); c.setLineDash([]);
        } else {
          const f = Math.min(1, (q.dur + q.vie - q.t) / .4);
          c.globalAlpha = f; c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,220,100,.35)'; c.lineWidth = 14; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.stroke();
          c.strokeStyle = '#fff4c8'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 48; i++) { const an = i * TAU / 48, j = Math.sin(i * 2.7 + G.t * 40) * 4; c.lineTo(q.x + Math.cos(an) * (q.r + j), q.y + Math.sin(an) * (q.r + j)); } c.stroke();
          for (let i = 0; i < 12; i++) { const an = i * TAU / 12; c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(q.x + Math.cos(an) * q.r, q.y + Math.sin(an) * q.r, 4, 0, TAU); c.fill(); }
        }
        c.restore();
      }
      for (const w of h.murs || []) {
        const a2 = Math.min(1, w.t / .15) * Math.min(1, w.vie / .4);
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.globalAlpha = a2;
        c.strokeStyle = 'rgba(80,200,255,.35)'; c.lineWidth = 18; c.beginPath(); c.moveTo(w.x1, w.y1); c.lineTo(w.x2, w.y2); c.stroke();
        c.strokeStyle = '#e8fbff'; c.lineWidth = 3; c.beginPath(); const L = Math.hypot(w.x2 - w.x1, w.y2 - w.y1), ux = (w.x2 - w.x1) / L, uy = (w.y2 - w.y1) / L;
        c.moveTo(w.x1, w.y1); for (let d = 30; d < L; d += 30) { const j = Math.sin(d * .7 + G.t * 40) * 6; c.lineTo(w.x1 + ux * d - uy * j, w.y1 + uy * d + ux * j); } c.stroke();
        c.restore();
      }
      for (const m of G.minions) if (m.horde && !m.dead && m.type === 'vortex' && m.aspire > 0) {
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(170,140,255,.45)'; c.lineWidth = 2;
        for (let i = 0; i < 5; i++) { c.beginPath(); for (let k = 0; k <= 30; k++) { const u = k / 30, an = i * TAU / 5 + u * 4 - G.t * 3; c.lineTo(m.x + Math.cos(an) * 280 * (1 - u), m.y + Math.sin(an) * 280 * (1 - u)); } c.stroke(); }
        c.fillStyle = 'rgba(255,60,90,.15)'; c.beginPath(); c.arc(m.x, m.y, m.r + 45, 0, TAU); c.fill(); c.restore();
      }
      for (const f of h.flaques || []) {
        const a = Math.min(1, f.t / .3) * Math.min(1, f.vie / .8);
        c.save(); c.globalAlpha = a;
        const g = c.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r); g.addColorStop(0, 'rgba(120,230,60,.38)'); g.addColorStop(.8, 'rgba(70,170,30,.42)'); g.addColorStop(.85, 'rgba(50,130,20,.5)'); g.addColorStop(1, 'rgba(50,130,20,.5)');
        c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.r * .85, 0, TAU); c.fill(); // exactement la zone qui blesse
        c.strokeStyle = 'rgba(190,255,120,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, f.r * .85, 0, TAU); c.stroke();
        for (let i = 0; i < 4; i++) { const k = (G.t * .9 + i / 4 + f.x * .01) % 1, px = f.x + Math.cos(i * 1.9 + f.y) * f.r * .45, py = f.y + Math.sin(i * 1.9 + f.x) * f.r * .35; c.strokeStyle = `rgba(210,255,150,${.7 * (1 - k)})`; c.lineWidth = 1.5; c.beginPath(); c.arc(px, py, 2 + k * 7, 0, TAU); c.stroke(); }
        c.restore();
      }
      for (const cr of h.crochets || []) {
        const x = cr.x + Math.cos(cr.a) * cr.d, y = cr.y + Math.sin(cr.a) * cr.d;
        c.strokeStyle = '#b89a6a'; c.lineWidth = 2; c.beginPath(); c.moveTo(cr.m ? cr.m.x : cr.x, cr.m ? cr.m.y : cr.y); c.lineTo(x, y); c.stroke();
        c.save(); c.translate(x, y); c.rotate(cr.a); c.fillStyle = '#e4e8ee'; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(10, 0); c.lineTo(-4, -7); c.lineTo(0, 0); c.lineTo(-4, 7); c.closePath(); c.fill(); c.stroke(); c.restore();
      }
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const r of h.rayons) { if (!r.o || r.o.dead) continue; c.strokeStyle = `rgba(120,255,170,${.8 * (1 - r.t / .5)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(r.x1, r.y1); c.lineTo(r.o.x, r.o.y); c.stroke(); }
      c.restore();
    }
  } catch (e) { }
  return _fxHorde.apply(this, arguments);
};

// ---------- interface : le temps tenu et la menace, en haut au centre ----------
const _hudHorde = dessinerHUD;
dessinerHUD = function (c) {
  const r = _hudHorde.apply(this, arguments);
  try {
    if (!Horde.actif() || !G.p) return r;
    const T = Horde.temps(), niv = Horde.niveau(T), rec = G.defi.record || 0, dep = Math.min(G.defi.depart || 0, rec), battu = rec > 0 && T >= rec;
    const k = battu ? 1 : rec > dep ? clamp((T - dep) / (rec - dep), 0, 1) : 0; // la barre se remplit du départ jusqu'à ton record
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    const x = W / 2, y = 26;
    if (typeof cadreOrne === 'function') cadreOrne(c, x - 168, 2, 336, 84);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `900 28px ${typeof POLICE_ER !== 'undefined' ? POLICE_ER : POLICE}`; c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.75)';
    const titre = fmtTemps(T); c.strokeText(titre, x, y);
    let gt = '#ffd98a'; try { gt = c.createLinearGradient(0, y - 14, 0, y + 14); gt.addColorStop(0, '#fff3cf'); gt.addColorStop(.55, '#ffd98a'); gt.addColorStop(1, '#c8923e'); } catch (e) { }
    c.fillStyle = gt; c.fillText(titre, x, y);
    const bw = 300, bx = x - bw / 2, by = y + 20;
    // jauge du record : logement creusé, liquide dégradé avec reflet, graduations en quarts, éclat au bout ; dorée une fois le record battu
    c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(bx - 2, by - 2, bw + 4, 10);
    const g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, battu ? '#fff0b8' : '#ffcf6a'); g.addColorStop(1, battu ? '#ffc93c' : '#ff5a3a');
    c.fillStyle = g; c.fillRect(bx, by, bw * k, 6);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(bx, by, bw * k, 2);
    c.fillStyle = 'rgba(0,0,0,.5)'; for (let i = 1; i < 4; i++) c.fillRect(bx + bw * i / 4 - 1, by, 2, 6);
    c.strokeStyle = 'rgba(226,194,126,.55)'; c.lineWidth = 1; c.strokeRect(bx - 2.5, by - 2.5, bw + 5, 11);
    if (k > .01 && typeof glow === 'function') { c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(glow('rgba(255,160,80,.8)', 10), bx + bw * k - 10, by + 3 - 10); c.restore(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(0,0,0,.75)';
    c.font = `700 17px ${POLICE}`; c.lineWidth = 3;
    const sous = battu ? 'Record battu : +' + fmtTemps(T - rec) : rec ? 'Record dans ' + fmtTemps(Math.max(0, rec - T)) : 'Premier record à établir';
    c.strokeText(sous, x, by + 20); c.fillStyle = '#efe6d2'; c.fillText(sous, x, by + 20);
    c.restore();
  } catch (e) { }
  return r;
};

const _defiTenuHorde = defiTenu;
defiTenu = function (df) { if (df && df.format === 'horde') return true; return _defiTenuHorde.apply(this, arguments); };

// ---------- accueil : le panneau et une petite troupe d'ennemis dans la scène ----------
const _texteSelHorde = texteSel;
texteSel = function (k) {
  if (k !== 'survie') return _texteSelHorde.apply(this, arguments);
  const d = Save.d, T2b = s => (typeof Langue !== 'undefined' && Langue.t ? Langue.t(s) : s);
  const regles = [FORMATS.horde.obj, T2b('Pas de boss : des dizaines de sortes d\'ennemis, chacune avec son attaque et sa façon d\'être battue.'), T2b('Ils arrivent moins souvent, mais chacun est solide et dangereux : tirs, zones à éviter, endroits à quitter.'), T2b('Armes au hasard, mais la vie des ennemis suit leur force ; les ennemis arrivent dans le même ordre pour tout le monde et les armes de zone sont freinées : la chance compte très peu.')];
  { const rb = (d.defis.horde && d.defis.horde.cle === 'horde2' && d.defis.horde.best || {}).score || 0; if (rb > 120) regles.push(T2b('Tu commences à ton record moins 2 minutes (même temps, même menace) :') + ' ' + fmtTemps(Math.floor(rb - 120)) + '.'); }
  if (d.survieRun && d.survieRun.horde2) regles.push(T2b('Partie en cours : tu la reprends où tu l\'as laissée.'));
  const r = d.defis.horde, rec = r && r.cle === 'horde2' && r.best && r.best.score !== undefined ? '🏆 ' + T2b('Ton record') + ' : ' + fmtTemps(r.best.score) : '';
  return `<div class="am-mode">🛡 ${T2b('Survie')}</div>
    <div class="am-boss" style="--h:30"><b>${T2b('La horde')}</b><span>${T2b('sans fin')} · ${Object.keys(HORDE).length} ${T2b('sortes d\'ennemis')}</span></div>
    <div class="am-regles">${regles.map(t => '<p>' + t + '</p>').join('')}</div>
    ${rec ? `<div class="am-rec">${rec}</div>` : ''}
    <div class="am-go">${T2b('Clique encore sur la tuile pour lancer')}</div>`;
};
const _bossMenuHorde = dessinerBoss;
dessinerBoss = function (c, b) {
  try {
    if (G.etat === 'menu' && typeof SCENE2 !== 'undefined' && b === SCENE2.b && typeof selMenu === 'function' && selMenu() === 'survie') {
      const t = performance.now() / 1000, groupe = [['brute', 0, 18, 1.5], ['bouclier', -66, -26, 1.3], ['tireur', 66, -34, 1.25], ['sauteur', -150, 20, 1.1], ['rayon', 160, 20, 1.1], ['givre', 0, 150, 1.05], ['kamikaze', -100, 36, 1.15], ['coureur', 104, 30, 1.15], ['chaman', 0, -84, 1.2], ['essaim', -42, 74, 1.05], ['essaim', 42, 78, 1.05], ['spectre', 132, -66, 1.1], ['lanceur', -132, -62, 1.1], ['foreur', -60, 120, 1.05], ['semeur', 64, 122, 1.05], ['rodeur', 150, 96, 1.1]];
      for (const [type, x, y, s] of groupe) {
        const D = HORDE[type], m = { type, x: x + Math.sin(t * 1.3 + x) * 4, y: y + Math.cos(t * 1.1 + y) * 4, r: D.r * s, face: Math.PI * .95 + Math.sin(t * .6 + x) * .3, flash: 0, spawn: 0, ph: x, t, hp: 1, hpMax: 1, elite: type === 'brute' };
        dessinerEnnemi(c, m, true);
      }
      return;
    }
  } catch (e) { }
  return _bossMenuHorde.apply(this, arguments);
};
