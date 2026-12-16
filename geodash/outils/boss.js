// prépare les niveaux de boss (long à calculer) : node outils/boss.js → niveaux-boss.js
const fs=require('fs'),path=require('path');process.argv[2]=path.join(__dirname,'..','index.html');const G=require('./banc.js');const R={};
G.BASE_LEVELS.forEach((cfg,k)=>{ if(!cfg.boss) return; const l=G.buildBaseLevel(k),E=l._entrees,seq=[]; if(!G.defiTenable(l)) throw Error(cfg.name+' : trajet impossible');
  for(let i=0;i<E.length;i+=4) seq.push(!!((E[i]|E[i+1]|E[i+2]|E[i+3])&2||E[i]&1));
  G.set(l); G.resetPlayer(); let h=false,r; for(let i=0;i<seq.length+400;i++){ const q=!!seq[i]; r=G.simFrame(q,q&&!h); h=q; if(r.dead||r.won) break; } if(!r.won) throw Error(cfg.name+' : trajet image par image impossible, changer la graine');
  const t=[]; let v=false,n=0; for(const q of seq){ if(q!==v){ t.push(n); n=0; v=q; } n++; } t.push(n); R[cfg.name]={niveau:G.serializeLevel(),trajet:t}; console.log(cfg.name,'ok',(E.length/240).toFixed(0)+' s'); });
fs.writeFileSync(path.join(__dirname,'..','niveaux-boss.js'),'window.NiveauxBoss = '+JSON.stringify(R)+';\n'); process.exit();
