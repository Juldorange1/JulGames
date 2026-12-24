// fenêtre de chaque clic : pour chaque appui (et chaque relâchement) du trajet, on cherche toutes les images voisines
// où il marcherait encore (le joueur peut ensuite se rattraper librement pendant HORIZON images)
// node outils/marge.js CHEMIN/index.html numéro trajet.json  → les clics dont la fenêtre fait moins de 3 images (50 ms)
function survit(G, p0, h0, H, L){   // existe-t-il une suite d'appuis qui survit H images ?
  let fr = [{p:p0, h:h0, fs:99}];
  for(let f=0; f<H && fr.length; f++){
    const seen = new Map();
    for(const s of fr) for(const h of [false,true]){ const pe = h&&!s.h; if(pe && s.fs<G.MINF) continue; const c = G.cloneSimPlayer(s.p); G.player = c; const r = G.simFrame(h,pe); if(r.dead) continue; if(r.won) return true;
      const k = G.searchStateKey(c,h); if(!seen.has(k)) seen.set(k, {p:c, h, fs:pe?0:s.fs+1}); }
    fr = [...seen.values()]; if(fr.length>L){ const g = new Map(); for(const e of fr){ const b = Math.round(e.p.y/6)+'|'+e.h; if(!g.has(b)) g.set(b,e); } fr = [...g.values()].slice(0,L); }
  }
  return fr.length>0;
}
function marges(G, l, seq, o){
  o = o||{}; const H = o.H||90, L = o.L||80, R = o.R||6;
  G.set(l); G.buildBotHazards();
  const etats = []; G.player = G.freshSimPlayer(); for(let f=0; f<seq.length; f++){ etats.push({p:G.cloneSimPlayer(G.player)}); G.simFrame(seq[f], seq[f]&&!seq[f-1]); }
  const chg = []; for(let f=1; f<seq.length; f++) if(seq[f]!==seq[f-1]) chg.push(f);
  const res = [];
  chg.forEach((f,i)=>{
    const vague = etats[f].p.mode==='wave', v = seq[f] && !vague, fin = i<chg.length-1 ? chg[i+1] : seq.length, len = fin-f;   // un appui de cube se déplace avec son relâchement ; à la vague, chaque geste compte seul
    const a = v ? (i ? chg[i-1]+1 : 1) : (i ? chg[i-1]+1 : 1), b = v ? (i<chg.length-2 ? chg[i+2]-1-len : seq.length-1-len) : (i<chg.length-1 ? chg[i+1]-1 : seq.length-1);
    const ok = t=>{ if(t<a || t>b) return false; if(t===f) return true;
      const s2 = seq.slice(); if(v){ for(let k=f;k<fin;k++) s2[k] = false; for(let k=t;k<t+len;k++) s2[k] = true; } else { const w = seq[f]; if(t<f) for(let k=t;k<f;k++) s2[k] = w; else for(let k=f;k<t;k++) s2[k] = !w; }
      const t0 = Math.min(t,f), t1 = Math.max(t,f)+(v ? len : 0); G.set(l); G.buildBotHazards(); let p = G.cloneSimPlayer(etats[t0].p), h = s2[t0-1];
      for(let k=t0; k<=t1; k++){ G.player = p; const r = G.simFrame(s2[k], s2[k]&&!h); if(r.dead) return false; if(r.won) return true; p = G.player; h = s2[k]; }
      return survit(G, p, h, H, L); };
    let w = 0, run = 0; for(let t=f-R; t<=f+R; t++){ if(ok(t)){ run++; w = Math.max(w, run); } else run = 0; }   // plus grande fenêtre près de ce clic
    res.push({f, x:etats[f].p.x/40, appui:seq[f], w, mode:etats[f].p.mode});
  });
  return res;
}
module.exports = marges;
if(require.main===module){
  const G = require('./banc.js'), k = +process.argv[3], l = G.buildBaseLevel(k), seq = JSON.parse(require('fs').readFileSync(process.argv[4])).map(Boolean);
  const r = marges(G, l, seq), mauvais = r.filter(e=>e.w<3);
  console.log('changements', r.length, '— fenêtre < 50 ms :', mauvais.length);
  console.log(mauvais.map(e=>(e.appui?'appui ':'relâche ')+e.mode+' case '+e.x.toFixed(1)+' ('+e.w+' im.)').join('\n'));
}
module.exports.survit = survit;
