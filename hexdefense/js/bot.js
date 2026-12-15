/* Hex Défense — robot joueur : équilibrage (outils/robots.js), décor du menu et conseils de l'entraînement. */
(function(root){'use strict';
const E=root.HexEngine||require('./engine.js'),{GUARDS}=E;
/* Passage : combien de chemins d'ennemis traversent chaque case */
function traffic(g){
  g.fields();const c=new Map(),F=g.field;let i=0;
  for(const e of g.edges){let k=e,n=0;i++;
    while(F.has(k)&&F.get(k)>0&&n++<40){c.set(k,(c.get(k)||0)+1);
      const l=g.tiles.get(k).nb.filter(x=>F.has(x)&&F.get(x)<F.get(k));if(!l.length)break;k=l[(i+n)%l.length];}}
  return c;
}
function bestTile(g,type,rnd){
  const T=traffic(g),R=GUARDS[type].range+E.REACH;let b=null,bs=-1;
  const cov=new Set();for(const x of g.guards)for(const t of g.tiles.values())if(Math.hypot(t.x-E.X(x.q),t.y-E.Y(x.q,x.r))<=g.reach(x))cov.add(t.k);
  for(const t of g.tiles.values()){if(!g.canPlace(t.q,t.r))continue;
    let s=0;for(const[k,v]of T){const o=g.tiles.get(k);if(Math.hypot(o.x-t.x,o.y-t.y)<=R-.1){const f=g.field.get(k);s+=v/(1+.15*f)*(f===1?(cov.has(k)?1.5:5):1);}}
    if(g.boost.has(t.k))s*=1.15;if(rnd)s*=1+rnd*Math.random();
    if(s>bs){bs=s;b=t;}}
  return b;
}
/* Meilleure action du moment : {a:'guard'|'dmg'|'bounty'|'point'|'ally'|'doubler'|'crystal', ...} ou null (= économiser) */
function decide(g,o){
  o=Object.assign({k:1.5,types:true,econ:true,points:true,rnd:0},o);
  if(g.free>0){const t=bestTile(g,'garde',o.rnd);return t?{a:'guard',type:'garde',q:t.q,r:t.r,cost:0}:null;}
  if(g.doublers>0&&g.money>0&&(g.money>=g.peak*.5||g.left<60))return {a:'doubler'};
  const pw=(type)=>GUARDS[type].dmg*(GUARDS[type].splash?1.8:1);
  const W=Math.max(1,g.wave),cnt=g.next.count;
  let have=0;for(const x of g.guards)have+=g.dmgOf(x)*g.rateOf(x)*(GUARDS[x.type].splash?1.8:1);
  const need=g.hpAt(W+2)*cnt*1.15/g.cfg.waveInt*o.k*(1+(1-g.hero.hp/g.hero.maxhp)*2);
  const left=Math.min(g.left,600);
  if(have<need||g.guards.length<4){
    const n={};for(const x of g.guards)n[x.type]=(n[x.type]||0)+1;
    let type='garde';
    if(o.only)type=o.only;
    else if(o.types&&g.guards.length>=4)type=[['archer',.35],['mage',.3],['givre',.12],['garde',.23]].sort((a,b)=>(n[a[0]]||0)/a[1]-(n[b[0]]||0)/b[1])[0][0];
    const p=g.guardPrice(type);let up=null;const avg=g.kills/Math.max(1,g.guards.length);
    for(const x of g.guards){const star=(x.up%5===4&&x.up<25)?1.8:1,v=pw(x.type)*g.rateOf(x)*star*(1+Math.min(1,x.kills/(20+avg)))/x.cDmg;if(!up||v>up.v)up={v,x};}
    const nv=pw(type)*GUARDS[type].rate*1.6*(type==='givre'?2.5:1)/p;
    if(!up||g.guards.length<5||nv>up.v*.9){
      if(g.can(p)){const t=bestTile(g,type,o.rnd);if(t)return {a:'guard',type,q:t.q,r:t.r,cost:p};}
      else if(!up||nv>up.v*1.4)return null;}
    return up&&g.can(up.x.cDmg)?{a:'dmg',g:up.x,cost:up.x.cDmg}:null;
  }
  if(o.econ){let b=null;for(const x of g.guards){const age=Math.max(15,g.time-x.born),v=x.kills/age*Math.min(left,300)*.9/x.cBounty;if(v>2.2&&(!b||v>b.v))b={v,x};}
    if(b){if(g.can(b.x.cBounty))return {a:'bounty',g:b.x,cost:b.x.cBounty};if(b.v>5)return null;}}
  if(g.infinite)return g.can(g.crystalCost)&&!g.has('livingCrystal')?{a:'crystal',cost:g.crystalCost}:null;
  if(o.points){const l=[];if(g.can(g.costs.point))l.push({a:'point',cost:g.costs.point,v:g.pointGain()/g.costs.point});
    for(const a of g.allies)if(g.can(a.costs.point))l.push({a:'point',ally:a,cost:a.costs.point,v:g.cfg.irisPoint/a.costs.point});
    if(g.heroMode==='gameplay6'&&g.can(g.costs.ally)&&g.left>120){
      const h=g.hero,t=[...g.tiles.values()].filter(t=>g.canPlace(t.q,t.r)).sort((a,b)=>Math.hypot(a.x-E.X(h.q),a.y-E.Y(h.q,h.r))-Math.hypot(b.x-E.X(h.q),b.y-E.Y(h.q,h.r)))[0];
      if(t)l.push({a:'ally',q:t.q,r:t.r,cost:g.costs.ally,v:.6/g.costs.ally});}
    l.sort((a,b)=>b.v-a.v);return l[0]||null;}
  return null;
}
function act(g,d){
  if(!d)return false;
  switch(d.a){case 'guard':return !!g.buyGuard(d.type,d.q,d.r);case 'dmg':return g.upDmg(d.g);case 'bounty':return g.upBounty(d.g);
    case 'point':return g.buyPoint(d.ally);case 'ally':return g.buyAlly(d.q,d.r);case 'doubler':return g.useDoubler();case 'crystal':return g.buyCrystal();}
  return false;
}
root.HexBot={decide,act,bestTile,traffic};
if(typeof module!=='undefined')module.exports=root.HexBot;
})(typeof window!=='undefined'?window:globalThis);
