// prépare les niveaux des créatures (long à calculer) : node outils/boss.js [nom…] → niveaux-boss.js (sans nom : tous ; sinon les autres restent tels quels)
const fs=require('fs'),path=require('path');const seuls=process.argv.slice(2), sortie=path.join(__dirname,'..','niveaux-boss.js'); process.argv[2]=path.join(__dirname,'..','index.html');const G=require('./banc.js');const R=seuls.length&&fs.existsSync(sortie)?JSON.parse(fs.readFileSync(sortie,'utf8').replace(/^[^{]*/,'').replace(/;\s*$/,'')):{};
G.BASE_LEVELS.forEach((cfg,k)=>{ if(!(cfg.esp || cfg.mirage) || seuls.length && !seuls.includes(cfg.name)) return; const l=G.buildBaseLevel(k); if(!G.defiTenable(l)) throw Error(cfg.name+' : trajet impossible');
  const {seq,ok}=require('./images.js')(G,l); if(!ok) throw Error(cfg.name+' : trajet image par image impossible, changer la graine');
  const t=[]; let v=false,n=0; for(const q of seq){ if(q!==v){ t.push(n); n=0; v=q; } n++; } t.push(n); R[cfg.name]={niveau:G.serializeLevel(),trajet:t}; console.log(cfg.name,'ok',(seq.length/60).toFixed(0)+' s'); });
fs.writeFileSync(path.join(__dirname,'..','niveaux-boss.js'),'window.NiveauxBoss = '+JSON.stringify(R)+';\n'); process.exit();
