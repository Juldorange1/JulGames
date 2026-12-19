// nombre minimal de clics pour finir un niveau (recherche qui ne garde, pour chaque état, que le moins de clics)
// en ligne de commande : node outils/minclics.js CHEMIN/index.html numéro [largeur]   (SORTIE=fichier.json pour garder le trajet)
// en module : require('./minclics.js')(G, niveau, largeur) → {seq, best}
const MARGE = !!process.env.MARGE;
// appui tolérant : appuyer une image plus tôt ou plus tard ne tue pas dans les 14 images qui suivent (sans autre appui)
function tolere(s, hold){
  const G = tolere.G, essai = (p0, plan)=>{ let p = G.cloneSimPlayer(p0), h = plan.h0; for(let k=0;k<plan.n;k++){ const hh = k>=plan.a && k<plan.b; G.player = p; const r = G.simFrame(hh, hh&&!h); if(r.dead) return false; if(r.won) return true; p = G.player; h = hh; } return true; };
  const mode = s.p.mode; if(mode==='wave') return true;
  if(!essai(s.p, {h0:s.h, a:1, b:2, n:15})) return false;   // une image plus tard
  if(s.par && !s.par.h && !essai(s.par.p, {h0:s.par.h, a:0, b:1, n:16})) return false;   // une image plus tôt
  return true;
}
function cherche(G, l, L){
  tolere.G = G;
  G.set(l); G.buildBotHazards(); const MF = G.MINF;
  let fr = [{p:G.freshSimPlayer(), h:false, fs:MF, n:0, par:null}], best = null, bestE = null, f = 0;
  while(fr.length && f<20000){
    const seen = new Map();
    for(const s of fr) for(const hold of [false,true]){
      const pe = hold&&!s.h; if(pe&&s.fs<MF) continue;
      if(pe && MARGE && !tolere(s, hold)) continue;
      const c = G.cloneSimPlayer(s.p); G.player = c; const r = G.simFrame(hold,pe); if(r.dead) continue;
      const n = s.n+(pe?1:0), fs = pe?0:Math.min(MF,s.fs+1);
      if(r.won){ if(best===null||n<best){ best = n; bestE = {h:hold, par:s}; } continue; }
      const key = G.searchStateKey(c,hold)+'|'+(fs>=MF?1:0), o = seen.get(key);
      if(!o||o.n>n) seen.set(key, {p:c, h:hold, fs, n, par:s});
    }
    if(!seen.size && process.env.DEBUG) console.error('plus aucun état : image', f, 'case', Math.round(Math.max(...fr.map(e=>e.p.x))/40), fr[0].p.mode);
    fr = [...seen.values()]; f++;
    if(fr.length>L){
      // d'abord le moins de clics par tranche de hauteur (pour garder toutes les façons de passer), puis les moins chers
      const g = new Map(); for(const e of fr){ const b = e.p.mode+'|'+Math.round(e.p.y/12)+'|'+Math.sign(e.p.gravDir)+'|'+(e.h?1:0); const o = g.get(b); if(!o||o.n>e.n) g.set(b,e); }
      const pris = new Set(g.values()); fr.sort((a,b)=>a.n-b.n); for(const e of fr){ if(pris.size>=L) break; pris.add(e); } fr = [...pris];
    }
  }
  const seq = []; for(let e=bestE; e&&e.par; e=e.par) seq.push(e.h); seq.reverse();
  return {seq, best};
}
module.exports = cherche;
if(require.main===module){
  const G = require('./banc.js'), k = +process.argv[3], L = +process.argv[4]||1500, l = G.buildBaseLevel(k), S = l._gen && l._gen.sections;
  const {seq, best} = cherche(G, l, L);
  let verif = '?'; const parS = (S||[]).map(()=>0), tS = (S||[]).map(()=>0);
  if(seq.length){ G.startWatch(seq); let i = 0; while(G.mode==='play' && i++<400000){ const fi = Math.floor(G.sub/4), si = (S||[]).findIndex(z=>G.player.x/40<z.end); if(si>=0 && G.sub%4===0){ tS[si]++; if(seq[fi]&&!seq[fi-1]) parS[si]++; } G.update(); } verif = G.mode; }
  if(S) console.log(S.map((z,i)=>z.style+' x'+z.speed+' '+(tS[i]/60).toFixed(1)+'s '+parS[i]+' clics').join(' | '));
  if(process.env.SORTIE) require('fs').writeFileSync(process.env.SORTIE, JSON.stringify(seq.map(v=>v?1:0)));
  console.log(l.name, 'clics minimum ≈', best, '— durée', (seq.length/60).toFixed(1)+' s — rejoué :', verif);
}
