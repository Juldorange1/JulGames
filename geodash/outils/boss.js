// prépare les niveaux des créatures (long à calculer) : node outils/boss.js → niveaux-boss.js
const fs=require('fs'),path=require('path');process.argv[2]=path.join(__dirname,'..','index.html');const G=require('./banc.js');const R={};
G.BASE_LEVELS.forEach((cfg,k)=>{ if(!cfg.esp) return; const l=G.buildBaseLevel(k); if(!G.defiTenable(l)) throw Error(cfg.name+' : trajet impossible');
  const {seq,ok}=require('./images.js')(G,l); if(!ok) throw Error(cfg.name+' : trajet image par image impossible, changer la graine');
  const t=[]; let v=false,n=0; for(const q of seq){ if(q!==v){ t.push(n); n=0; v=q; } n++; } t.push(n); R[cfg.name]={niveau:G.serializeLevel(),trajet:t}; console.log(cfg.name,'ok',(seq.length/60).toFixed(0)+' s'); });
fs.writeFileSync(path.join(__dirname,'..','niveaux-boss.js'),'window.NiveauxBoss = '+JSON.stringify(R)+';\n'); process.exit();
