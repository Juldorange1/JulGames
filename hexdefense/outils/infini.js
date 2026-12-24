/* Mode Infini : combien de cristaux par partie, et jusqu'où va-t-on selon le bonus ? */
const E=require('../js/engine.js'),B=require('../js/bot.js');
for(const bonus of [0,10,30,60,100]){const w=[],c=[],at={};
  for(let i=0;i<10;i++){const g=new E.Game({mode:'infini',seed:i+9});g.bonus=bonus;g.tier=99;let t=0,dead=0,mc=0;
    while(!dead&&g.time<3000){g.step(1/30);for(const e of g.ev)if(e.t==='death')dead=e.n;g.ev.length=0;mc=Math.max(mc,g.crystals);if(Math.round(g.time*30)===18000)at[i]=g.crystals;
      if((t+=1/30)>.6){t=0;for(let j=0;j<4&&B.act(g,B.decide(g,{k:1.7}));j++);}}
    w.push(dead||g.wave);c.push(mc);}
  w.sort((a,b)=>a-b);c.sort((a,b)=>a-b);console.log('bonus',bonus,'vague',w[0],w[5],w[9],'cristaux max',c[0],c[5],c[9],'cristaux à 10 min',Object.values(at).join(' '));}
