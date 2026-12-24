/* Équilibrage par robots : node outils/robots.js [parties] [réglages JSON] */
const E=require('../js/engine.js'),B=require('../js/bot.js');
const P={debutant:{o:{k:.9,types:false,econ:false,rnd:3},every:3},moyen:{o:{k:1.3,rnd:1},every:1.2},expert:{o:{k:1.7},every:.4}};
function play(hero,prof,seed,c,extra){
  const g=new E.Game({hero,seed,cfg:c}),p=P[prof],o=Object.assign({},p.o,extra);let t=0,lw=0;
  while(!g.over){g.step(1/30);g.ev.length=0;
    if((t+=1/30)>=p.every){t=0;for(let i=0;i<(prof==='expert'?6:2)&&B.act(g,B.decide(g,o));i++);
      if(hero==='gameplay5'&&prof!=='debutant'&&g.hero.hp>45&&g.wave>3&&lw!==g.wave){lw=g.wave;for(let i=0;i<2;i++)g.setEnzo(['fast','hp','dmg'][(g.wave+i)%3],1);}}}
  const ty={};for(const x of g.guards)ty[x.type]=(ty[x.type]||0)+1;
  return {w:g.wave,pts:g.points,win:g.left===0,guards:g.guards.length,ty,hp:g.hero.hp};
}
module.exports={play,P};
if(require.main===module){
  const N=+process.argv[2]||12,cfg=process.argv[3]?JSON.parse(process.argv[3]):{};
  const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
  for(const prof of Object.keys(P))for(const h of E.HEROES){
    const r=[];for(let i=0;i<N;i++)r.push(play(h,prof,1000+i,cfg));
    console.log(prof.padEnd(9),h,'vague',String(med(r.map(x=>x.w))).padStart(2),'(min '+Math.min(...r.map(x=>x.w))+')','survie',Math.round(r.filter(x=>x.win).length/N*100)+'%','points',Math.round(med(r.map(x=>x.pts))),'gardes',med(r.map(x=>x.guards)),'PV',Math.round(med(r.map(x=>x.hp))));
  }
}
