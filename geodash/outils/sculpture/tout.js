// fabrique ../../boss-gorille.js et ../../boss-requin.js (images + contours de collision) : node tout.js [gorille|requin] [dossier temporaire]
const M=require('./moteur.js'),{execFileSync}=require('child_process'),path=require('path'),os=require('os');
const ss=(t)=>t*t*(3-2*t), mix=(a,b,k)=>a+(b-a)*k, mv=(A,B,k)=>A.map((v,i)=>Array.isArray(v)?mv(v,B[i],k):mix(v,B[i],k)), T=Math.PI*2;
const qui=process.argv[2]||'gorille', tmp=process.argv[3]||os.tmpdir(), J=[]; const add=(nom,modele,W,H,poses,AA)=>J.push({nom,modele:modele+'.js',W,H,AA:AA||2,poses});
const RG=[[-3.5,-3.1,.3],[-2.9,-4.8,1.5]], RD=[[3.5,-3.1,.3],[2.9,-4.8,1.5]];
if(qui==='gorille'){
  const n=(k,f)=>Array.from({length:k},(_,i)=>f(i,i/k));
  add('repos','gorille',520,520,n(8,(i,u)=>({souffle:Math.sin(u*T),tete:[.02*Math.sin(u*T),-.16+.07*Math.sin(u*T+1)],gueule:.06,g:mv(RG,[[-3.6,-3.0,.35],[-3.0,-4.7,1.5]],.5+.5*Math.sin(u*T)),d:mv(RD,[[3.6,-3.0,.35],[3.0,-4.7,1.5]],.5+.5*Math.sin(u*T))})));
  const LG=[[-3.5,-2.1,1.0],[-2.0,-1.6,2.5]],CG=[[-3.3,-2.7,.7],[-.95,-2.5,1.75]],miroir=B=>B.map(p=>[-p[0],p[1],p[2]]);
  add('torse','gorille',520,520,n(8,(i,u)=>{ const a=.5+.5*Math.cos(u*T); return {souffle:.5,gueule:.55+.15*Math.sin(u*T*2),tete:[-.10,-.10+.10*Math.sin(u*T)],feu:.5,g:mv(LG,CG,ss(a)),d:mv(miroir(LG),miroir(CG),ss(1-a))}; }));
  add('cri','gorille',520,520,n(7,i=>{ const k=ss(Math.min(1,i/4)); return {souffle:k,gueule:k,feu:k,tete:[mix(.02,-.20,k),-.14+(i>4?(i%2?.05:-.05):0)],g:mv(RG,[[-3.9,-2.6,.2],[-3.6,-4.3,1.3]],k),d:mv(RD,[[3.9,-2.6,.2],[3.6,-4.3,1.3]],k)}; }));
  const haut=[[-3.5,.1,.3],[-2.7,1.9,1.2]],bas=[[-3.4,-2.3,1.6],[-2.6,-4.3,2.8]];
  add('coup','gorille',520,520,n(8,i=>{ const k=i<4?ss(i/3):1, b=i<4?0:Math.min(1,(i-3)/2); return {souffle:.6,gueule:i<4?.4*k:.8,feu:.7,tete:[i<4?-.08*k:.12*b,-.2],g:mv(mv(RG,haut,k),bas,b),d:RD,corps:-.12*b}; }));
  add('mal','gorille',520,520,n(5,i=>{ const k=ss(i/4); return {gueule:.55*k+.2,mal:k,tete:[mix(0,-.34,k),mix(-.1,.38,k)],g:mv(RG,[[-3.8,-2.7,.0],[-3.3,-4.2,1.0]],k),d:mv(RD,[[3.3,-2.5,1.0],[1.7,-1.3,2.6]],k),corps:-.06*k}; }));
  add('bras','bras',300,760,[{}],3); add('roc','objets',180,180,[{k:'roc'}],3);
} else {
  const n=(k,f)=>Array.from({length:k},(_,i)=>f(i,i/k));
  add('nage','requin',860,378,n(8,(i,u)=>({phase:u*T,gueule:.04})));
  add('mord','requin',860,378,n(12,(i,u)=>({phase:u*T,gueule:i<7?ss(i/7)*1:i<9?1:i===9?.45:0.04})));
  add('tour','requin',860,378,n(8,i=>({phase:.6,cap:-(i+1)/9*Math.PI,gueule:i>2&&i<6?.6:.1})));
  add('mine','objets',220,220,[{k:'mine'}],3);
}
(async()=>{ const t0=Date.now(),tr=[]; for(const a of J) a.poses.forEach((p,i)=>tr.push({modele:a.modele,pose:p,W:a.W,H:a.H,AA:a.AA,sortie:path.join(tmp,qui+'_'+a.nom+'_'+i+'.rgba')}));
 if(process.argv[4]!=='assemble') await M.rendre(tr); console.log('calcul',(Date.now()-t0)/1000|0,'s');
 console.log(execFileSync('python',[path.join(__dirname,'assemble.py'),qui,tmp,path.join(__dirname,'../../boss-'+qui+'.js'),JSON.stringify(J.map(a=>[a.nom,a.W,a.H,a.poses.length]))]).toString()); })();
