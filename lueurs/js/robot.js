'use strict';
/* Lueurs — robot d'équilibrage : un « joueur moyen » simulé (mémoire, réflexes, fatigue)
   joue des centaines de parties avec une configuration pour estimer le score moyen,
   la difficulté (étoiles) et le multiplicateur d'expérience. */

const CONFIG_DEFAUT = {
  nom: 'Ma configuration', carte: 'b-classique',
  depart: 1, ajout: 1, objectif: 0, generation: 'ajout', repetition: 'oui',
  pv: 1, rappels: 0, aide: 0, apresErreur: 'meme',
  chronoAppui: 0, chronoManche: 0, chronoPartie: 0,
  vitesse: 1, acceleration: 0, lumiere: true, son: true, symboles: true,
  zonesActives: null, sequence: null, apresSequence: 'aleatoire',
  ordre: 'normal', brouillage: false, rotation: 0,
};
function completerConfig(c) { return Object.assign(copie(CONFIG_DEFAUT), c); }
function zonesActivesDe(cfg, carte) {
  const ids = carte.zones.map((z) => z.id);
  if (!cfg.zonesActives || !cfg.zonesActives.length) return ids;
  const seq = cfg.sequence || [];
  const f = ids.filter((id) => cfg.zonesActives.includes(id) || seq.includes(id));
  return f.length >= 2 ? f : ids;
}
const DUREE_ALLUME = 480, DUREE_PAUSE = 170;
function dureesManche(cfg, manche) {
  const k = Math.pow(1 - cfg.acceleration / 100, Math.max(0, manche - 1));
  return { allume: Math.max(120, DUREE_ALLUME / cfg.vitesse * k), pause: Math.max(70, DUREE_PAUSE / cfg.vitesse * k) };
}

const Robot = {
  /* capacité de mémoire du joueur moyen pour cette configuration */
  capacite(cfg, nZ, allume) {
    let S = 9.6 - 1.35 * Math.log2(Math.max(2, nZ) / 4);
    S *= borner(0.82 + 0.18 * (allume / DUREE_ALLUME), 0.72, 1.12);
    if (cfg.generation === 'nouvelle') S *= 0.72;
    if (cfg.ordre === 'inverse') S *= 0.8;
    if (cfg.brouillage) S *= 0.85;
    if (!cfg.son) S *= 0.93;
    if (!cfg.lumiere) S *= 0.62;
    if (!cfg.symboles) S *= 0.97;
    if (cfg.rotation === 1) S *= 0.9; else if (cfg.rotation === 2) S *= 0.8;
    if (cfg.repetition === 'non') S *= 1.04;
    if (cfg.aide > 0) S += 4 + 4 / cfg.aide;
    return S;
  },
  partie(cfg, nZ, r) {
    let L = cfg.depart, pv = cfg.pv, rap = cfg.rappels, t = 0, score = 0, manche = 1, reprise = false, erreurs = 0;
    const fixe = cfg.sequence && cfg.sequence.length ? cfg.sequence.length : 0;
    for (let tour = 0; tour < 400; tour++) {
      if (cfg.objectif && score >= cfg.objectif) return { score, victoire: true, erreurs };
      if (fixe && cfg.apresSequence === 'victoire' && L > fixe) return { score, victoire: true, erreurs };
      const d = dureesManche(cfg, manche);
      const S = this.capacite(cfg, nZ, d.allume) + (reprise ? 0.6 : 0);
      const tMontre = (L * (d.allume + d.pause)) / 1000 + 0.9;
      const tRepro = 0.5 + L * 0.62 * (0.8 + 0.5 * r());
      let ok = r() < 1 / (1 + Math.exp((L - S) / 1.15));
      if (ok && cfg.chronoAppui) {
        const pRate = 1 / (1 + Math.exp((cfg.chronoAppui - 0.55) / 0.18));
        ok = r() < Math.pow(1 - pRate, L);
      }
      if (ok && cfg.chronoManche && tRepro > cfg.chronoManche) ok = false;
      t += tMontre + (ok ? tRepro : tRepro * r()) + 1.1;
      if (cfg.chronoPartie && t > cfg.chronoPartie) return { score, victoire: false, erreurs };
      if (ok) { score = L; L += cfg.ajout; manche++; reprise = false; continue; }
      if (rap > 0 && r() < 0.6) { rap--; reprise = true; continue; }
      erreurs++;
      pv--;
      if (pv <= 0) return { score, victoire: false, erreurs };
      reprise = cfg.apresErreur === 'meme';
    }
    return { score, victoire: false, erreurs };
  },
  estimer(cfg, carte, n = 400) {
    const nZ = zonesActivesDe(cfg, carte).length;
    const r = alea(hacher(JSON.stringify(cfg) + nZ));
    let somme = 0, vict = 0;
    for (let i = 0; i < n; i++) { const p = this.partie(cfg, nZ, r); somme += p.score; if (p.victoire) vict++; }
    const moyenne = somme / n;
    const ref = this.reference();
    let etoiles = moyenne >= 14 ? 1 : moyenne >= 10 ? 2 : moyenne >= 7 ? 3 : moyenne >= 4.5 ? 4 : 5;
    const mult = borner(ref / Math.max(1, moyenne), 0.35, 5) * (cfg.aide > 0 ? 0.5 : 1);
    return { moyenne, etoiles, mult, victoires: vict / n, objectif: !!(cfg.objectif || (cfg.sequence && cfg.apresSequence === 'victoire')) };
  },
  _ref: 0,
  reference() {
    if (!this._ref) {
      const r = alea(12345);
      let s2 = 0;
      for (let i = 0; i < 600; i++) s2 += this.partie(CONFIG_DEFAUT, 4, r).score;
      this._ref = s2 / 600;
    }
    return this._ref;
  },
};
const xpPour = (score, est) => Math.round(score * est.mult * 3) + (score > 0 ? 5 : 1);
