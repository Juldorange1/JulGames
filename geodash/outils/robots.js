// usage : node robots.js CHEMIN/index.html [0,1,2…] — le robot joue les niveaux de base, marges et sauts de 3 s
const G=require('./banc.js');
(async()=>{ for(const k of (process.argv[3]||'0,1,2,3,4,5').split(',').map(Number)){
 const l=G.buildBaseLevel(k); G.set(l); const t=Date.now();
 const seq=await G.computeBotSeq(); const ct=Date.now()-t;
 if(!seq){console.log(l.name,'AUCUN CHEMIN');continue;}
 // marge du robot contre marge du trajet de référence
 const margin=(m,cx,cy,w,h)=>{const s=G.hitboxShapeAt(m,cx,cy,w,h);let d=99;for(let c=Math.max(0,Math.floor(cx/40)-2);c<=cx/40+2&&c<G.haz.length;c++)for(const z of G.haz[c]){if(z.kind==='block'&&m==='cube')continue;d=Math.min(d,G.shapePolyDist(s,z.pts));}return d;};
 G.startWatch(seq); const ms=[]; let n=0,clicks=0; seq.forEach((v,i)=>{if(v&&!seq[i-1])clicks++});
 while(G.mode==='play'&&n++<60000){G.update(); if(n%4===0&&G.player.x>480){const p=G.player;ms.push(margin(p.mode,p.x+p.w/2,p.y+p.h/2,p.w,p.h));}}
 const end=G.mode; ms.sort((a,b)=>a-b); const q=f=>ms[Math.floor(ms.length*f)].toFixed(1);
 // sauts de 3 s
 G.startWatch(seq); for(let i=0;i<2400;i++)G.update(); const a=JSON.stringify([G.player.x,G.player.y]); G.botSeek(3); const s1=G.sub; G.botSeek(-3); const b=JSON.stringify([G.player.x,G.player.y]); 
 for(let i=0;i<30;i++)G.botSeek(-3); const z=G.sub; let g=0; while(G.mode==='play'&&g++<99)G.botSeek(3); const e2=G.mode; G.botSeek(-3);
 // points de sauvegarde : état repris
 console.log(l.name,'calcul',(ct/1000).toFixed(1)+'s fin:',end,(n/240).toFixed(1)+'s clics',clicks,'marge min',q(0),'1%',q(.01),'10%',q(.1),'médiane',q(.5),'| +3:',s1,'retour identique',a===b,'début',z,'fin par sauts',e2,'recul après fin',G.mode);
}})();
