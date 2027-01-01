/* Fabrique des problèmes d'échecs difficiles (3 à 7 coups à trouver) avec le vrai Stockfish.
   node generer-problemes.js <stockfish.exe> <sortie.jsonl> <graine> [minutes]
   1) Stockfish joue contre lui-même avec un peu de hasard : il finit par commettre des erreurs.
   2) Juste après une erreur, on cherche la punition : chaque coup du joueur doit être le SEUL qui gagne.
   3) On garde le problème s'il demande 3 à 7 coups et finit gagné (mat ou gros gain). */
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const { score, niveau } = require('./difficulte.js');

const [, , EXE, SORTIE, GRAINE = '1', MINUTES = '60'] = process.argv;
let graine = Number(GRAINE) * 7919 + 13;
const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const FIN = Date.now() + Number(MINUTES) * 60000;

class SF {
  constructor(threads) {
    this.p = spawn(EXE, [], { stdio: ['pipe', 'pipe', 'ignore'] });
    this.buf = ''; this.ecoute = null;
    this.p.stdout.on('data', (d) => {
      this.buf += d;
      let i;
      while ((i = this.buf.indexOf('\n')) >= 0) { const l = this.buf.slice(0, i).trim(); this.buf = this.buf.slice(i + 1); if (this.ecoute) this.ecoute(l); }
    });
    this.threads = threads;
  }
  envoyer(c) { this.p.stdin.write(c + '\n'); }
  jusqua(f) { return new Promise((r) => { const acc = []; this.ecoute = (l) => { acc.push(l); if (f(l)) { this.ecoute = null; r(acc); } }; }); }
  quitter() { try { this.p.stdin.end('quit\n'); } catch (e) { /* rien */ } }
  async init() {
    this.envoyer('uci'); await this.jusqua((l) => l === 'uciok');
    this.envoyer('setoption name Threads value ' + this.threads);
    this.envoyer('setoption name Hash value 128');
    this.envoyer('isready'); await this.jusqua((l) => l === 'readyok');
  }
  pos(fen, coups) { this.envoyer('position fen ' + fen + (coups.length ? ' moves ' + coups.join(' ') : '')); }
  // lignes triées : [{ coup, mat (n>0 : on mate), cp, pv }] du point de vue du camp au trait
  async analyse(fen, coups, multipv, limite) {
    this.envoyer('setoption name MultiPV value ' + multipv);
    this.pos(fen, coups);
    this.envoyer('go ' + limite);
    const l = await this.jusqua((x) => x.startsWith('bestmove'));
    const res = [];
    for (const x of l) {
      if (!x.startsWith('info') || x.indexOf(' pv ') < 0) continue;
      const m = x.match(/ multipv (\d+)/); const k = m ? Number(m[1]) : 1;
      const s = x.match(/ score (cp|mate) (-?\d+)/);
      if (!s) continue;
      const pv = x.split(' pv ')[1].split(' ');
      res[k - 1] = { coup: pv[0], mat: s[1] === 'mate' ? Number(s[2]) : null, cp: s[1] === 'cp' ? Number(s[2]) : null, pv };
    }
    return res.filter(Boolean);
  }
  async legaux(fen, coups) {
    this.pos(fen, coups); this.envoyer('go perft 1');
    const l = await this.jusqua((x) => x.startsWith('Nodes searched'));
    return l.filter((x) => /^[a-h][1-8][a-h][1-8][qrbn]?:/.test(x)).map((x) => x.split(':')[0]);
  }
  async fen(fen, coups) {
    this.pos(fen, coups); this.envoyer('d');
    const l = await this.jusqua((x) => x.startsWith('Checkers'));
    return l.find((x) => x.startsWith('Fen: ')).slice(5);
  }
}

// valeur d'une ligne en centipions (mat = énorme)
const val = (x) => (!x ? -99999 : x.mat !== null ? (x.mat > 0 ? 100000 - x.mat : -100000 - x.mat) : x.cp);
const STD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PROF = 'nodes ' + (process.env.PROF || 1000000), PROF_ADV = 'nodes ' + (process.env.PROF_ADV || 800000);

// la réponse de l'adversaire doit être son MEILLEUR coup (ou un coup qui vaut exactement autant) :
// la solution ne doit jamais passer par une faute de l'adversaire
async function adversaireJuste(sfv, fen0, avant, coup) {
  const a = await sfv.analyse(fen0, avant, 1, 'nodes 4000000');
  if (!a.length || a[0].coup === coup) return true;
  const c = await sfv.analyse(fen0, avant, 1, 'nodes 4000000 searchmoves ' + coup);
  if (!c.length) return false;
  if (a[0].mat !== null || c[0].mat !== null) return a[0].mat === c[0].mat;
  return a[0].cp - c[0].cp <= 30;
}

async function verifier(sfv, fen0, erreur, sol) {
  for (let k = 1; k < sol.length; k += 2) {
    if (!(await adversaireJuste(sfv, fen0, [erreur].concat(sol.slice(0, k)), sol[k]))) return false;
  }
  for (let k = 0; k < sol.length; k += 2) {
    const a = await sfv.analyse(fen0, [erreur].concat(sol.slice(0, k)), 2, 'nodes 4000000');
    if (!a.length || a[0].coup !== sol[k]) { if (!(k === sol.length - 1 && a[0] && a[0].mat === 1)) return false; }
    const b = a[0], s = a[1], vb = val(b), vs = s ? val(s) : -99999;
    if (b.mat !== null && b.mat > 0) { if (b.mat > 1 && ((s && s.mat !== null && s.mat > 0) || vs > 300)) return false; }
    else if (!(vb >= 250 && vs <= Math.min(200, vb - 250))) return false;
  }
  return true;
}

async function construire(sfv, fen0, erreur, cache) {
  // fen0 + erreur = position du problème ; le joueur doit trouver la suite
  const coups = [erreur];
  const sol = [];
  let mat = false, finale = 0;
  for (let k = 0; k < 6; k++) { // 3 à 6 coups à trouver
    const a = await sfv.analyse(fen0, coups, 2, PROF);
    if (!a.length) break;
    const b = a[0], s = a[1];
    const vb = val(b), vs = s ? val(s) : -99999;
    let seul;
    if (b.mat !== null && b.mat > 0) {
      if (b.mat === 1) seul = true; // le dernier coup : tout mat est accepté
      else seul = !(s && s.mat !== null && s.mat > 0) && vs <= 300;
    } else {
      seul = vb >= 250 && vs <= Math.min(200, vb - 250);
    }
    if (process.env.DEBUG && !seul) console.log("stop", k, b.mat, b.cp, s && s.mat, s && s.cp);
    if (!seul) break;
    coups.push(b.coup); sol.push(b.coup);
    if (b.mat === 1) { mat = true; finale = 100000; break; }
    // réponse de l'adversaire
    const r = await sfv.analyse(fen0, coups, 1, PROF_ADV);
    if (!r.length) { mat = true; break; }
    finale = -val(r[0]);
    coups.push(r[0].coup); sol.push(r[0].coup);
  }
  // le problème finit toujours par un coup du joueur
  if (sol.length % 2 === 0) sol.pop();
  const n = (sol.length + 1) / 2;
  if (process.env.DEBUG) console.log("cand", n, mat, sol.join(" "));
  if (n < 3) return null;
  if (!mat) {
    const e = await sfv.analyse(fen0, [erreur].concat(sol), 1, 'nodes 1500000');
    finale = e.length ? -val(e[0]) : 100000;
    if (finale < 300) return null;
  }
  // difficulté : profondeur où Stockfish trouve enfin le 1er coup
  let trouve = 99;
  for (const d of [2, 4, 6, 8, 10, 12, 14, 16]) {
    const a = await sfv.analyse(fen0, [erreur], 1, 'depth ' + d);
    if (a.length && a[0].coup === sol[0]) { trouve = d; break; }
  }
  // assez de problèmes faciles : on ne garde que les niveaux 2 et 3 (avant la longue vérification)
  if (process.env.SANS_NIVEAU1) {
    const nv = niveau(score({ fen: fen0, erreur, sol, n, trouve, cache }));
    if (nv === 'difficile') return null;
    // on préfère 4 coups et plus : un problème en 3 coups n'est gardé que s'il est de niveau 3
    if (n === 3 && nv !== 'extreme') return null;
  }
  // vérification : on refait toute la ligne beaucoup plus profond
  if (!(await verifier(sfv, fen0, erreur, sol))) return null;
  return { sol, n, mat, trouve };
}

module.exports = { SF, adversaireJuste, construire, val };
if (require.main === module) (async () => {
  const sfj = new SF(1); await sfj.init();
  const sfv = new SF(Number(process.env.THREADS || 1)); await sfv.init();
  const vus = new Set();
  let parties = 0, trouves = 0;
  while (Date.now() < FIN) {
    parties++;
    const coups = [];
    let prec = 0; // éval du point de vue du camp qui vient de jouer, avant son coup
    for (let ply = 0; ply < 160 && Date.now() < FIN; ply++) {
      const a = await sfj.analyse(STD, coups, 3, 'nodes ' + (ply < 10 ? 4000 : 15000));
      if (!a.length) break;
      // éval du camp au trait ; si l'adversaire vient de se tromper, on cherche la punition
      const ici = val(a[0]);
      // 1) erreur visible tout de suite ; 2) erreur CACHÉE : la recherche rapide ne voit rien, une recherche
      //    plus longue trouve un gain (ce sont les problèmes les plus durs à voir)
      let piste = ply > 12 && prec <= 80 && ici >= 250 && coups.length > 0;
      let cache = false;
      if (!piste && ply > 12 && prec <= 80 && ici < 200 && ici > -300 && coups.length) {
        const q = await sfv.analyse(STD, coups, 2, 'nodes 150000');
        if (q.length && val(q[0]) >= 250 && (!q[1] || val(q[1]) <= Math.min(200, val(q[0]) - 250))) { piste = true; cache = true; }
      } else if (piste) {
        const q = await sfv.analyse(STD, coups, 2, 'nodes 120000');
        if (!(q.length && (q[0].mat !== null ? q[0].mat > 0 && !(q[1] && q[1].mat !== null && q[1].mat > 0) : val(q[0]) >= 250 && (!q[1] || val(q[1]) <= Math.min(250, val(q[0]) - 200))))) piste = false;
      }
      if (piste) {
        const fenAvant = await sfj.fen(STD, coups.slice(0, -1));
        const erreur = coups[coups.length - 1];
        const cle = fenAvant + erreur;
        if (!vus.has(cle)) {
          vus.add(cle);
          const r = await construire(sfv, fenAvant, erreur, cache);
          if (r) {
            trouves++;
            fs.appendFileSync(SORTIE, JSON.stringify({ fen: fenAvant, erreur, sol: r.sol, n: r.n, mat: r.mat, trouve: r.trouve, cache }) + '\n');
            console.log('#' + trouves + ' (' + parties + ' parties) ' + r.n + ' coups' + (r.mat ? ' mat' : '') + ' prof ' + r.trouve + (cache ? ' caché' : ''));
          }
        }
      }
      // partie jouée d'avance : on en commence une autre (les erreurs utiles arrivent quand c'est équilibré)
      if (Math.abs(ici) > 700) break;
      // avant le coup : éval du point de vue de l'AUTRE camp (si ce coup est une erreur, c'est lui qui en profite)
      prec = -ici;
      let i = 0;
      const h = hasard();
      if (ply < 8) i = Math.floor(hasard() * Math.min(a.length, 4));
      else if (h < 0.20 && a.length > 1) i = 1;
      else if (h < 0.33 && a.length > 2) i = 2 + Math.floor(hasard() * (a.length - 2));
      else if (h < 0.40) {
        const l = await sfj.legaux(STD, coups);
        if (l.length) { coups.push(l[Math.floor(hasard() * l.length)]); continue; }
      }
      coups.push(a[i].coup);
    }
  }
  console.log('fini : ' + trouves + ' problèmes en ' + parties + ' parties');
  process.exit(0);
})();
