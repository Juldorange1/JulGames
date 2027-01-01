/* Rythme de la collection du mode Spectacle, par des parties simulées : total d objets, objets trouvés après n séances, séance où tout
   est trouvé (0), doré (1), diamant (2), 1re apparition des habillages, adversaires et parchemins. node outils/simuler-collection.js */
const fs=require('fs');
function run(){ const el={querySelectorAll:()=>[],addEventListener(){}};
 const w={PROBLEMES_SECRETS:Array.from({length:100},(x,i)=>({id:'z'+i})),App:{bulle(){}},Problemes:{secretsReussis:()=>[0,5]}}; global.window=w; global.document=el; global.localStorage={getItem:()=>null};
 new Function('window','document',fs.readFileSync('js/tresors.js','utf8'))(w,el); new Function('window','document','localStorage',fs.readFileSync('js/bots.js','utf8'))(w,el,localStorage);
 const T=w.Tresors,mk=(n,base)=>{const l=[];for(let i=0;i<base;i++)l.push({id:'b'+i,r:i%4});n.forEach((k,r)=>{for(let i=0;i<k;i++)l.push({id:r+'_'+i,r,c:1})});return l;};
 const L={u:[...mk([4,4,2,2],12),...T.univers],f:mk([3,3,2,2],17),g:mk([1,1,1,1],3),t:mk([4,3,1,1],3),c:mk([3,2,1,1],1),p:mk([2,2,1,1],1),m:[...mk([2,2,1,1],12),...Object.keys(T.musiques).map(id=>({id,r:T.musiques[id].rar,c:1}))],n:T.menus,a:w.Bots.SPECIAUX,q:T.secrets};
 const R={on:true,coll:{},fins:{},unis:{},choix:{},combo:0};
 w.Spectacle={api:{R,LISTES:L,RARETES:[{},{},{},{}],garder(){},aMoi:(c,x)=>!x.c||!!R.coll[c+x.id],dore:()=>0,annoncer(){},envoler(){},parle(){}}};
 new Function('window','document','setTimeout',fs.readFileSync('js/collection.js','utf8'))(w,el,f=>f());
 const C=w.Collection,_=C._; C.init(); const D=_.D, K=Object.keys(L);
 const miss=(n)=>K.reduce((s,c)=>s+L[c].filter(x=>x.id!=='classique'&&_.niv(c,x)<=n&&(n===0||'ufn'.includes(c))).length,0);
 const tot=miss(0),etapes={},jal=[]; let pr={};
 for(let s=1;s<=6000;s++){let combo=0;for(let m=1;m<=35;m++){const r=Math.random(),pr0=r<.27,e=Math.random()<.08;if(pr0||e)combo++;else combo=0;C.coup({prise:pr0?'pppnbrq'[Math.floor(Math.random()*7)]:'',avec:'pnbrqk'[Math.floor(Math.random()*6)],echec:e,combo,cle:'g'+s,n:m,roque:m===8,promo:m===34&&Math.random()<.15});}
  C.partie('g'+s,Math.random()<.5?'gagne':'perdu',70);for(let k=0;k<2;k++){for(let j=1;j<4;j++)C.juste(j,0,0);C.probleme(s+'_'+k,Math.random()<.6);}
  while(D.coffres>0){D.coffres--;_.donner(_.rarete());}
  for(const n of [0,1,2]){ if(n&&miss(n-1))break; for(const c of K)for(const x of L[c]) if(_.niv(c,x)===n&&_.aFaire(c,x)&&x.r>=1&&D.eclats>=_.prix(c,x)){D.eclats-=_.prix(c,x);_.finir(c,x);} }
  for(const c of 'naq') if(!pr[c]&&L[c].some(x=>x.c&&_.niv(c,x)))pr[c]=s;
  if([1,3,5,10,20,50,100,200].includes(s))jal.push(s+':'+(tot-miss(0)));
  for(const n of [0,1,2]) if(!etapes[n]&&!miss(n))etapes[n]=s; if(etapes[2])break;}
 return [tot,jal.join(' '),JSON.stringify(etapes),JSON.stringify(pr),'niv',Math.floor(Math.sqrt(D.xp/75))+1]; }
for(let i=0;i<3;i++)console.log(...run());
