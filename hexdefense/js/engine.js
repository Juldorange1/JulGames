/* Hex Défense — moteur de jeu pur (aucun affichage). Sert au jeu ET aux robots (outils/robots.js).
   Unité de distance : 1 = une case (d'un centre à l'autre). */
(function(root){'use strict';
const SQ=Math.sqrt(3)/2, DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]], MAP_R=7;
const key=(q,r)=>q+','+r, X=q=>q*SQ, Y=(q,r)=>r+q/2;

const CFG={heroHp:50,regen:.2,waveInt:20,count0:10,countInc:1,match:900,hp0:1.4,hpGrow:1.1,hpLate:1.015,
  guardCost:4,grow:1.25,upCost:4,pointCost:10,swapCost:2,allyCost:10,allyHp:10,free:3,
  crystalCost:100,crystalGrow:1.2,crystalPct:1,doubler:180,irisPoint:1,enzoMin:14,enzoCap:600,
  bossEvery:10,bossHp:7,specials:true,starEvery:5,starRate:.2,starMax:5,growHp:25,boostMul:1.5};

const GUARDS={
  garde :{dmg:1,  rate:1,  range:1,cost:1},
  archer:{dmg:.8, rate:1,  range:2,cost:1.5},
  mage  :{dmg:.9, rate:.7, range:1,cost:2,splash:.8},
  givre :{dmg:.5, rate:1,  range:1,cost:1.5,slow:.45,slowT:1.6}
};
const REACH=.32; // marge ajoutée à la portée : le cercle affiché est exactement celui-là
const FOES={
  fast :{hp:1,  spd:1.5,dmg:1,  r:.2,from:1},
  hp   :{hp:1.4,spd:1,  dmg:1,  r:.27,from:1},
  dmg  :{hp:1,  spd:1,  dmg:1.5,r:.24,from:1},
  shell:{hp:.9, spd:.9, dmg:1,  r:.25,from:8,shield:2},
  split:{hp:.9, spd:.9, dmg:1,  r:.26,from:12},
  mini :{hp:.35,spd:1.25,dmg:.5,r:.16,from:99},
  heal :{hp:1.1,spd:.9, dmg:.5, r:.24,from:15},
  boss :{hp:7, spd:.5,dmg:3,  r:.44,from:10}
};
const BASIC=['fast','hp','dmg'];
const HEROES=['gameplay1','gameplay3','gameplay5','gameplay6','gameplay8']; // Axel, Midas, Enzo, Iris, Gaston
const TRAIT_HERO={incarnateAxel:'gameplay1',incarnateMidas:'gameplay3',incarnateEnzo:'gameplay5',incarnateIris:'gameplay6',incarnateGaston:'gameplay8'};
const TRAITS=['incarnateAxel','incarnateMidas','incarnateEnzo','incarnateGaston','incarnateIris','livingCrystal','doubleTrait','wanderingHero',
  'shufflingGuards','sideGarrison','massTeleport','mobileGuards','invisibleEnemies','spellZones','randomSpeed','randomStatChance','hiddenCosts','startWithSevenGuards'];

function rngFrom(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* Carte : un bloc compact (80 à 120 cases) sans trou */
function makeMap(rng){
  const target=85+Math.floor(rng()*36), on=new Set(['0,0']);
  const ok=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=MAP_R&&Math.abs(Y(q,r))<=4.5; // large plutôt que haute : elle remplit l'écran
  while(on.size<target){
    const c=new Map();
    for(const k of on){const[q,r]=k.split(',').map(Number);for(const[a,b]of DIRS){const nk=key(q+a,r+b);if(!on.has(nk)&&ok(q+a,r+b))c.set(nk,(c.get(nk)||0)+1);}}
    const l=[...c];let tot=0;const w=l.map(([,n])=>{const v=n>=5?60:Math.pow(n,2.6);tot+=v;return v;});
    let x=rng()*tot,i=0;while(i<l.length-1&&(x-=w[i])>0)i++;
    on.add(l[i][0]);
  }
  let again=true;while(again){again=false;for(let q=-MAP_R;q<=MAP_R;q++)for(let r=-MAP_R;r<=MAP_R;r++)
    if(ok(q,r)&&!on.has(key(q,r))&&DIRS.filter(([a,b])=>on.has(key(q+a,r+b))).length>=5){on.add(key(q,r));again=true;}}
  return [...on];
}

class Game{
  constructor(o){
    o=o||{};this.cfg=Object.assign({},CFG,o.cfg||{});
    this.mode=o.mode||'normal';this.hero0=o.hero||'gameplay1';this.heroMode=this.hero0;
    this.rng=rngFrom(o.seed!==undefined?o.seed:Math.floor(Math.random()*4294967296));
    this.infinite=this.mode==='infini';this.ev=[];this.uid=1;
    this.bonus=0;this.traits=[];this.tier=0;this.crystals=0;this.crystalCost=this.cfg.crystalCost;this.bestWave=0;
    this.speedLv=0;this.speedCost=8;this.spark=0;this.sparkCost=50;this.annex=[];
    if(o.save)this.load(o.save);
    else{if(this.infinite)this.heroMode='gameplay9';this.newRun();if(this.infinite)this.reroll();}
  }
  emit(t,d){this.ev.push(Object.assign({t},d));if(this.ev.length>600)this.ev.splice(0,200);}
  has(id){return this.infinite&&this.traits.includes(id);}
  setMap(keys){
    this.tiles=new Map();
    for(const k of keys){const[q,r]=k.split(',').map(Number);this.tiles.set(k,{k,q,r,x:X(q),y:Y(q,r)});}
    for(const t of this.tiles.values()){t.nb=DIRS.map(([a,b])=>key(t.q+a,t.r+b)).filter(k=>this.tiles.has(k));t.edge=t.nb.length<6;}
    this.edges=[...this.tiles.values()].filter(t=>t.edge).map(t=>t.k);
    const depth=new Map(this.edges.map(k=>[k,0])),q=[...this.edges];
    while(q.length){const k=q.shift();for(const n of this.tiles.get(k).nb)if(!depth.has(n)){depth.set(n,depth.get(k)+1);q.push(n);}}
    for(const t of this.tiles.values())t.depth=depth.get(t.k);
  }
  newRun(keys){
    const c=this.cfg;
    this.setMap(keys||makeMap(this.rng));
    let best=null;for(const t of this.tiles.values()){const s=t.depth*10-Math.hypot(t.x,t.y);if(!best||s>best.s)best={s,t};}
    this.hero={q:best.t.q,r:best.t.r,hp:c.heroHp,maxhp:c.heroHp};
    this.body=[];this.boost=new Set();this.nextGrow=null;this.sinceGrow=0;
    this.guards=[];this.foes=[];this.allies=[];this.crystalEnts=[];
    this.money=0;this.points=0;this.rate=0;this.spent=0;this.time=0;this.left=this.infinite?Infinity:c.match;
    this.wave=0;this.waveT=1.2;this.queue=[];this.spawnT=0;this.spawnGap=1;this.kills=0;this.bossKills=0;this.lastType='';
    this.costs={guard:c.guardCost,point:c.pointCost,ally:c.allyCost};
    this.midasT=0;this.doublers=0;this.peak=0;
    this.enzo={fast:5,hp:5,dmg:4};this.enzoTotal={fast:0,hp:0,dmg:0};this.starve=0;this.rush=false;
    this.free=c.free;this.over=false;this.crystalCost=c.crystalCost;this.dirty=true;
    this.sinceShuffle=0;this.moveT=0;this.moveReady=false;this.convT=0;this.convReady=false;this.annexT=0;
    this.spell=null;this.spellWave=0;this.sparkT=0;this.rndSpeed=1;
    this.setupHero();this.next=this.plan(1);
    if(this.has('startWithSevenGuards'))this.septuor();
  }
  setupHero(){
    if(this.heroMode==='gameplay8'&&!this.boost.size){for(const k of this.tiles.keys())if(this.rng()<.5)this.boost.add(k);this.pickGrow();}
    if(this.heroMode!=='gameplay8'){this.boost=new Set();this.nextGrow=null;}
  }
  septuor(){
    const f=[...this.tiles.keys()];this.free=0;
    for(let n=0;n<7&&f.length;){const t=this.tiles.get(f.splice(Math.floor(this.rng()*f.length),1)[0]);
      if(this.canPlace(t.q,t.r)){this.addGuard('garde',t.q,t.r);n++;}}
  }
  /* ---------- Choses ---------- */
  reroll(){
    const pool=TRAITS.slice(),pick=()=>pool.splice(Math.floor(this.rng()*pool.length),1)[0];
    const old=this.traits;let a=pick();if(old.includes(a))a=pick();
    this.traits=[a];
    if(a==='doubleTrait'){ // Dédoublement : deux autres Choses en même temps
      const one=pick();this.traits.push(one);
      let two=pick();while(TRAIT_HERO[one]&&TRAIT_HERO[two])two=pick();
      this.traits.push(two);}
    const h=this.traits.map(t=>TRAIT_HERO[t]).find(Boolean);this.heroMode=h||'gameplay9';
    if(!this.has('livingCrystal')&&this.crystalEnts.length){this.crystals+=this.crystalEnts.length*2;this.crystalEnts=[];}
    if(this.heroMode!=='gameplay8')this.body=[];
    if(this.heroMode!=='gameplay6')this.allies=[];
    if(!this.has('mobileGuards'))for(const g of this.guards){delete g.mx;delete g.my;}
    this.annex=[];this.spell=null;this.spellWave=0;this.moveReady=this.convReady=false;this.moveT=this.convT=0;
    this.setupHero();this.next=this.plan(this.wave+1);this.dirty=true;
    if(this.has('startWithSevenGuards')&&!this.guards.length)this.septuor();
    this.emit('trait',{ids:this.traits.slice()});
  }
  /* ---------- Grille ---------- */
  at(q,r){return this.tiles.get(key(q,r));}
  guardAt(k){return this.guards.find(g=>key(g.q,g.r)===k);}
  occ(){
    const s=new Set([key(this.hero.q,this.hero.r)]);
    for(const l of [this.body,this.guards,this.allies,this.crystalEnts])for(const e of l)s.add(key(e.q,e.r));
    return s;
  }
  walls(){const s=new Set();if(!this.has('mobileGuards'))for(const g of this.guards)s.add(key(g.q,g.r));return s;}
  targets(){return [key(this.hero.q,this.hero.r),...[].concat(this.body,this.allies,this.crystalEnts).map(e=>key(e.q,e.r))];}
  flood(src,block){
    const d=new Map(),q=[];for(const s of src){d.set(s,0);q.push(s);}
    for(let i=0;i<q.length;i++){const k=q[i],v=d.get(k)+1;for(const n of this.tiles.get(k).nb)if(!d.has(n)&&!block.has(n)){d.set(n,v);q.push(n);}}
    return d;
  }
  fields(){
    if(!this.dirty)return;this.dirty=false;
    const t=this.targets();this.field=this.flood(t,this.walls());
    this.fieldAll=this.field.size<this.tiles.size?this.flood(t,new Set()):this.field;
    this.pl=null;
  }
  /* Une case est posable si elle n'est pas sur le bord et ne coupe aucun chemin */
  canPlace(q,r){
    const k=key(q,r),t=this.tiles.get(k);if(!t||t.edge||this.occ().has(k))return false;
    this.fields();this.pl=this.pl||new Map();if(this.pl.has(k))return this.pl.get(k);
    const b=this.walls();b.add(k);for(const a of this.allies)b.add(key(a.q,a.r));
    const d=this.flood([key(this.hero.q,this.hero.r)],b);let ok=true;
    for(const n of this.tiles.keys())if(!b.has(n)&&!d.has(n)){ok=false;break;}
    this.pl.set(k,ok);return ok;
  }
  /* ---------- Achats ---------- */
  can(c){return this.heroMode==='gameplay3'?this.money-c>=-this.peak:this.money>=c;}
  pay(c){this.money-=c;this.spent+=c;}
  guardPrice(type,ally){
    if(this.has('wanderingHero'))return Math.round((1+this.guards.length)*GUARDS[type].cost);
    return Math.ceil((ally?ally.costs.guard:this.costs.guard)*GUARDS[type].cost);
  }
  addGuard(type,q,r){
    const g={id:this.uid++,type,q,r,dmg:1,up:0,bounty:1,range:GUARDS[type].range,cd:this.rng()*.5,cDmg:this.cfg.upCost,cBounty:this.cfg.upCost,kills:0,born:this.time,boosted:false};
    if(this.boost.has(key(q,r))){g.dmg++;g.boosted=true;}
    this.guards.push(g);this.dirty=true;this.emit('place',{q,r});return g;
  }
  buyGuard(type,q,r,ally){
    if(!this.canPlace(q,r))return null;
    if(this.free>0){this.free--;return this.addGuard('garde',q,r);}
    const p=this.guardPrice(type,ally);if(!this.can(p))return null;
    this.pay(p);const c=ally?ally.costs:this.costs;c.guard*=this.cfg.grow;
    const g=this.addGuard(type,q,r);
    if(this.heroMode==='gameplay8'&&++this.sinceGrow>=3){this.sinceGrow=0;this.grow();}
    if(this.has('shufflingGuards')&&++this.sinceShuffle>=5){this.sinceShuffle=0;this.shuffle();}
    return g;
  }
  stars(g){return Math.min(this.cfg.starMax,Math.floor(g.up/this.cfg.starEvery));}
  dmgOf(g){return g.dmg*GUARDS[g.type].dmg*(1+this.bonus/100)*(g.boosted?this.cfg.boostMul:1);}
  rateOf(g){return GUARDS[g.type].rate*(1+this.cfg.starRate*this.stars(g));}
  reach(g){return g.range+REACH;}
  upDmg(g){if(!this.can(g.cDmg))return false;this.pay(g.cDmg);g.cDmg=Math.ceil(g.cDmg*this.cfg.grow);g.dmg++;g.up++;
    if(g.up%this.cfg.starEvery===0&&g.up/this.cfg.starEvery<=this.cfg.starMax)this.emit('star',{q:g.q,r:g.r});return true;}
  upBounty(g){if(!this.can(g.cBounty))return false;this.pay(g.cBounty);g.cBounty=Math.ceil(g.cBounty*this.cfg.grow);g.bounty++;return true;}
  pointGain(ally){return ally||this.heroMode==='gameplay6'?this.cfg.irisPoint:1;}
  buyPoint(ally){
    if(this.infinite)return false;const c=ally?ally.costs:this.costs;if(!this.can(c.point))return false;
    this.pay(c.point);c.point=Math.ceil(c.point*this.cfg.grow);const v=this.pointGain(ally);this.rate+=v;if(ally)ally.contrib+=v;return true;
  }
  buyAlly(q,r){
    if(this.heroMode!=='gameplay6'||!this.can(this.costs.ally)||!this.canPlace(q,r))return false;
    this.pay(this.costs.ally);this.costs.ally=Math.ceil(this.costs.ally*this.cfg.grow);
    this.allies.push({q,r,hp:this.cfg.allyHp,maxhp:this.cfg.allyHp,contrib:0,costs:{guard:this.cfg.guardCost,point:this.cfg.pointCost}});
    this.dirty=true;this.emit('place',{q,r});return true;
  }
  useDoubler(){if(this.heroMode!=='gameplay3'||this.doublers<1||this.money<=0)return false;this.doublers--;this.money*=2;this.peak=Math.max(this.peak,this.money);return true;}
  setEnzo(type,d){
    const tot=BASIC.reduce((s,t)=>s+this.enzo[t],0);
    if(d>0&&this.enzoTotal[type]+this.enzo[type]>=this.cfg.enzoCap)return false;
    if(d<0&&(tot<=this.cfg.enzoMin||this.enzo[type]<=0))return false;
    this.enzo[type]+=d;this.next=this.plan(this.wave+1);return true;
  }
  /* Axel : échange le contenu de deux cases (héros, gardes ou monstre) */
  swap(a,b){
    if(this.heroMode!=='gameplay1'||!this.can(this.cfg.swapCost)||(a.q===b.q&&a.r===b.r))return false;
    const bad=(e,o)=>(e.kind==='hero'||e.kind==='guard')&&this.at(o.q,o.r).edge;
    if(bad(a,b)||bad(b,a))return false;
    this.pay(this.cfg.swapCost);const p=[a.q,a.r],n=[b.q,b.r];
    const mv=(e,[q,r])=>{if(!e.obj)return;e.obj.q=q;e.obj.r=r;if(e.kind==='foe'){e.obj.x=X(q);e.obj.y=Y(q,r);e.obj.to=null;}};
    mv(a,n);mv(b,p);this.dirty=true;this.emit('swap',{a:p,b:n});return true;
  }
  buyCrystal(q,r){
    if(!this.infinite||!this.can(this.crystalCost))return false;
    if(this.has('livingCrystal')){if(q===undefined||!this.canPlace(q,r))return false;this.crystalEnts.push({q,r,hp:20,maxhp:20});this.dirty=true;}
    else this.crystals++;
    this.pay(this.crystalCost);this.crystalCost=Math.ceil(this.crystalCost*this.cfg.crystalGrow);return true;
  }
  prestigeGain(){return (this.crystals+this.crystalEnts.length*2)*this.cfg.crystalPct;}
  prestige(){
    if(!this.infinite)return false;const g=this.prestigeGain();this.bonus=+(this.bonus+g).toFixed(4);this.crystals=0;
    this.annex=[];this.newRun();const t=Math.floor(this.bonus/10+1e-9);if(t>this.tier){this.tier=t;this.reroll();}
    this.emit('prestige',{v:g});return true;
  }
  buySpeed(){if(!this.has('mobileGuards')||!this.can(this.speedCost))return false;this.pay(this.speedCost);this.speedCost=Math.ceil(this.speedCost*1.25);this.speedLv++;return true;}
  buySpark(){if(!this.has('randomStatChance')||this.spark>=10||!this.can(this.sparkCost))return false;this.pay(this.sparkCost);this.sparkCost=Math.ceil(this.sparkCost*1.25);this.spark++;return true;}
  spellReady(){return this.has('spellZones')&&this.wave>=this.spellWave;}
  zone(q,r){const t=this.at(q,r);return t?[t.k,...t.nb].slice(0,4):[];}
  cast(type,q,r){if(!this.spellReady()||!this.at(q,r))return false;this.spell={type,tiles:this.zone(q,r),until:this.wave+1};this.spellWave=this.wave+3;return true;}
  moveHero(q,r){const t=this.at(q,r);if(!this.moveReady||!t||t.edge||this.occ().has(t.k))return false;this.hero.q=q;this.hero.r=r;this.moveReady=false;this.moveT=0;this.dirty=true;return true;}
  converge(q,r){const t=this.at(q,r);if(!this.convReady||!t)return false;for(const m of this.foes){m.q=q;m.r=r;m.x=t.x+m.ox;m.y=t.y+m.oy;m.to=null;}
    this.convReady=false;this.convT=0;this.emit('converge',{q,r});return true;}
  shuffle(){const p=this.guards.map(g=>[g.q,g.r]);for(let i=p.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[p[i],p[j]]=[p[j],p[i]];}
    this.guards.forEach((g,i)=>{[g.q,g.r]=p[i];delete g.mx;delete g.my;});this.dirty=true;this.emit('shuffle',{});}
  pickGrow(){
    const s=new Set([key(this.hero.q,this.hero.r),...this.body.map(b=>key(b.q,b.r)),...this.allies.map(b=>key(b.q,b.r))]),c=[];
    for(const b of [this.hero,...this.body])for(const n of this.at(b.q,b.r).nb)if(!s.has(n)&&!this.tiles.get(n).edge)c.push(n);
    if(!c.length){this.nextGrow=null;return;}const t=this.tiles.get(c[Math.floor(this.rng()*c.length)]);this.nextGrow={q:t.q,r:t.r};
  }
  grow(){if(!this.nextGrow)this.pickGrow();if(!this.nextGrow||this.body.length>=6)return;this.body.push(this.nextGrow);this.hero.maxhp+=this.cfg.growHp;this.hero.hp+=this.cfg.growHp;this.emit('grow',this.nextGrow);this.pickGrow();this.dirty=true;}
  /* ---------- Vagues ---------- */
  hpAt(n){const c=this.cfg;return c.hp0*Math.pow(c.hpGrow,n-1)*Math.pow(c.hpLate,Math.max(0,n-20))*(this.has('hiddenCosts')?.8:1);}
  plan(n){
    const c=this.cfg,boss=c.specials&&n%c.bossEvery===0;
    if(this.heroMode==='gameplay5'){
      const m={};for(const t of BASIC)m[t]=Math.max(0,Math.min(this.enzo[t],c.enzoCap-this.enzoTotal[t]));
      return {n,mix:m,boss,count:BASIC.reduce((s,t)=>s+m[t],0)};}
    const pool=Object.keys(FOES).filter(t=>t!=='boss'&&t!=='mini'&&t!=='heal'&&(c.specials||BASIC.includes(t))&&FOES[t].from<=n&&t!==this.lastType);
    const type=pool[Math.floor(this.rng()*pool.length)],count=c.count0+Math.round((n-1)*c.countInc),mix={[type]:count};
    if(c.specials&&n>=FOES.heal.from&&n%3===2){const h=Math.max(1,Math.round(count*.12));mix[type]-=h;mix.heal=h;}
    return {n,mix,boss,count,type};
  }
  startWave(){
    const p=this.heroMode==='gameplay5'?this.plan(this.wave+1):this.next;
    this.wave++;this.bestWave=Math.max(this.bestWave,this.wave);this.waveT=this.cfg.waveInt;this.lastType=p.type||'';
    const l=[];for(const t in p.mix)for(let i=0;i<p.mix[t];i++)l.push(t);
    for(let i=l.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[l[i],l[j]]=[l[j],l[i]];}
    if(p.boss)l.splice(Math.floor(l.length/2),0,'boss');
    if(this.heroMode==='gameplay5')for(const t in p.mix)this.enzoTotal[t]+=p.mix[t];
    this.queue=l;this.spawnGap=(this.cfg.waveInt-1.5)/Math.max(1,l.length);this.spawnT=0;
    if(this.has('wanderingHero')&&this.wave%2===0){const o=this.occ(),f=[...this.tiles.values()].filter(t=>!t.edge&&!o.has(t.k));
      if(f.length){const t=f[Math.floor(this.rng()*f.length)];this.hero.q=t.q;this.hero.r=t.r;this.dirty=true;}}
    if(this.has('randomSpeed'))this.rndSpeed=1+Math.floor(this.rng()*7);
    if(this.spell&&this.wave>=this.spell.until)this.spell=null;
    this.next=this.plan(this.wave+1);this.emit('wave',{n:this.wave,boss:p.boss});
  }
  addFoe(type,q,r,x,y,hp){
    const f=FOES[type],h=hp||Math.max(1,Math.ceil(this.hpAt(this.wave)*(type==='boss'?this.cfg.bossHp*Math.min(1,.6+this.wave/100):f.hp)));
    const a=this.rng()*6.283,d=type==='boss'?0:this.rng()*.17,ox=Math.cos(a)*d,oy=Math.sin(a)*d;
    const m={id:this.uid++,type,q,r,x:x===undefined?X(q)+ox:x,y:y===undefined?Y(q,r)+oy:y,ox,oy,hp:h,maxhp:h,dmg:f.dmg,shield:f.shield||0,slow:0,atk:.4,to:null,age:0,face:1,heal:1.5};
    this.foes.push(m);return m;
  }
  spawn(type){const t=this.tiles.get(this.edges[Math.floor(this.rng()*this.edges.length)]);this.addFoe(type,t.q,t.r);}
  hurt(m,d,g){
    if(m.hp<=0)return;
    if(m.shield>0){m.shield--;this.emit('block',{x:m.x,y:m.y});return;}
    m.hp-=d;m.flash=.12;
    if(m.hp<=.001)this.kill(m,g);
  }
  kill(m,g){
    m.hp=0;m.dead=true;this.kills++;
    let v=g?g.bounty:1;if(m.type==='boss'){v*=10;this.bossKills++;}
    if(this.spell&&this.spell.type==='gold'&&this.spell.tiles.includes(key(m.q,m.r)))v*=2;
    this.money+=v;if(g)g.kills++;if(this.money>this.peak)this.peak=this.money;
    this.emit('kill',{x:m.x,y:m.y,type:m.type,v});
    if(m.type==='split')for(const s of [-1,1])this.addFoe('mini',m.q,m.r,m.x+s*.15,m.y,Math.max(1,Math.ceil(m.maxhp*.39)));
  }
  gpos(g){return g.mx!==undefined?[g.mx,g.my]:[X(g.q),Y(g.q,g.r)];}
  speedForced(){return this.has('randomSpeed')?this.rndSpeed:this.rush?20:0;}
  step(dt){
    if(this.over)return;
    const c=this.cfg;this.time+=dt;
    if(!this.infinite){this.left-=dt;if(this.left<=0){this.left=0;this.over=true;this.emit('end',{why:'time'});return;}}
    if(this.hero.hp<this.hero.maxhp)this.hero.hp=Math.min(this.hero.maxhp,this.hero.hp+c.regen*dt);
    this.points+=this.rate*dt;
    if(this.heroMode==='gameplay3'&&(this.midasT+=dt)>=c.doubler){this.midasT-=c.doubler;this.doublers++;this.emit('doubler',{});}
    if(this.heroMode==='gameplay5'){
      if(BASIC.every(t=>this.enzoTotal[t]>=c.enzoCap)&&!this.foes.length){if((this.starve+=dt)>10&&!this.rush)this.rush=true;}else{this.starve=0;this.rush=false;}}
    this.waveT-=dt;if(this.waveT<=0)this.startWave();
    if(this.queue.length&&(this.spawnT-=dt)<=0){this.spawnT+=this.spawnGap;this.spawn(this.queue.shift());}
    if(this.infinite)this.traitStep(dt);
    this.fields();
    this.moveFoes(dt);this.guardsStep(dt);
    if(this.foes.some(m=>m.dead))this.foes=this.foes.filter(m=>!m.dead);
    for(const l of ['allies','crystalEnts'])if(this[l].some(a=>a.hp<=0)){
      for(const a of this[l])if(a.hp<=0){if(a.contrib)this.rate=Math.max(0,this.rate-a.contrib);this.emit('lost',{q:a.q,r:a.r,k:l});}
      this[l]=this[l].filter(a=>a.hp>0);this.dirty=true;}
    if(this.hero.hp<=0){
      this.hero.hp=0;const w=this.wave;
      if(this.infinite){this.crystals=0;this.annex=[];this.newRun();this.emit('death',{n:w});}
      else{this.over=true;this.emit('end',{why:'dead'});}
    }
  }
  moveFoes(dt){
    const hit=[];for(const b of [this.hero,...this.body])hit.push({o:this.hero,x:X(b.q),y:Y(b.q,b.r)});
    for(const l of [this.allies,this.crystalEnts])for(const a of l)hit.push({o:a,x:X(a.q),y:Y(a.q,a.r)});
    for(const m of this.foes){
      if(m.dead)continue;m.age+=dt;if(m.flash>0)m.flash-=dt;if(m.slow>0)m.slow-=dt;
      if(m.type==='heal'&&(m.heal-=dt)<=0){m.heal=2;let n=0;for(const o of this.foes)if(o!==m&&!o.dead&&o.hp<o.maxhp&&Math.hypot(o.x-m.x,o.y-m.y)<=1.5){o.hp=Math.min(o.maxhp,o.hp+o.maxhp*.12);n++;}
        if(n)this.emit('heal',{x:m.x,y:m.y});}
      let best=null,bd=1.22;for(const h of hit){const d=Math.hypot(h.x-m.x,h.y-m.y);if(d<=bd){bd=d;best=h;}}
      if(m.lunge>0)m.lunge-=dt;
      if(best){
        m.face=best.x>=m.x?1:-1;
        if((m.atk-=dt)<=0){m.atk+=1;best.o.hp-=m.dmg;m.lunge=.2;this.emit('bite',{x:m.x,y:m.y,tx:best.x,ty:best.y,hero:best.o===this.hero});}
        continue;}
      let rem=dt*FOES[m.type].spd*(m.slow>0?1-GUARDS.givre.slow:1)*(this.boost.has(key(m.q,m.r))?1.15:1);
      for(let i=0;i<4&&rem>0;i++){
        const here=key(m.q,m.r),F=this.field.has(here)?this.field:this.fieldAll,v=F.get(here);
        if(!m.to||!F.has(m.to)||F.get(m.to)>=v){
          const l=this.tiles.get(here).nb.filter(n=>F.has(n)&&F.get(n)<v);
          if(!l.length){m.to=null;break;}m.to=l[m.id%l.length];}
        const t=this.tiles.get(m.to),dx=t.x+m.ox-m.x,dy=t.y+m.oy-m.y,d=Math.hypot(dx,dy);
        if(Math.abs(dx)>.02)m.face=dx>0?1:-1;
        if(d<=rem){m.x+=dx;m.y+=dy;rem-=d;m.q=t.q;m.r=t.r;m.to=null;}else{m.x+=dx/d*rem;m.y+=dy/d*rem;rem=0;}
      }
    }
  }
  pickTarget(x,y,R){ // l'ennemi le plus avancé vers sa cible, puis le plus faible
    let b=null,bs=1e9;for(const m of this.foes){if(m.dead||Math.hypot(m.x-x,m.y-y)>R)continue;
      const s=(this.fieldAll.get(key(m.q,m.r))||0)*1000+Math.min(999,m.hp/m.maxhp*100);if(s<bs){bs=s;b=m;}}
    return b;
  }
  heroDmg(){return (1+Math.floor(this.wave/5))*(1+this.bonus/100);}
  guardsStep(dt){
    if((this.heroCd=(this.heroCd||0)-dt)<=0){ // le héros se défend tout seul au contact
      this.heroCd=0; // chaque case du corps (Gaston) frappe aussi
      for(const b of [this.hero,...this.body]){const x=X(b.q),y=Y(b.q,b.r),m=this.pickTarget(x,y,1+REACH);
        if(m){this.heroCd=1;this.emit('shot',{x,y,tx:m.x,ty:m.y,g:'hero'});this.hurt(m,this.heroDmg(),null);}}}
    if(this.has('mobileGuards')){const sp=(.25+.2*this.speedLv)*dt;
      for(const g of this.guards){if(g.mx===undefined){g.mx=X(g.q);g.my=Y(g.q,g.r);}
        let n=null,bd=1e9;for(const m of this.foes){const d=Math.hypot(m.x-g.mx,m.y-g.my);if(d<bd){bd=d;n=m;}}
        if(n&&bd>.7){g.mx+=(n.x-g.mx)/bd*Math.min(bd,sp);g.my+=(n.y-g.my)/bd*Math.min(bd,sp);}}}
    for(const g of this.guards){
      g.cd-=dt;if(g.shot>0)g.shot-=dt;if(g.cd>0)continue;
      const[x,y]=this.gpos(g),m=this.pickTarget(x,y,this.reach(g));if(!m){g.cd=0;continue;}
      g.cd+=1/this.rateOf(g);g.shot=.22;g.face=m.x>=x?1:-1;
      const T=GUARDS[g.type],d=this.dmgOf(g);this.emit('shot',{x,y,tx:m.x,ty:m.y,g:g.type});
      if(T.splash){for(const o of this.foes.slice())if(!o.dead&&Math.hypot(o.x-m.x,o.y-m.y)<=T.splash)this.hurt(o,d,g);}
      else{if(T.slow)m.slow=T.slowT;this.hurt(m,d,g);}
    }
  }
  traitStep(dt){
    if(this.has('shufflingGuards')&&!this.moveReady&&(this.moveT+=dt)>=30){this.moveReady=true;this.emit('ready',{k:'move'});}
    if(this.has('massTeleport')&&!this.convReady&&(this.convT+=dt)>=40){this.convReady=true;this.emit('ready',{k:'conv'});}
    if(this.has('sideGarrison')){
      if(this.annex.length<6&&(this.annexT+=dt)>=1){this.annexT-=1;this.annex.push({cd:0,bounty:1,kills:0});}
      for(const g of this.annex)if((g.cd-=dt)<=0){const l=this.foes.filter(m=>!m.dead);if(!l.length){g.cd=0;continue;}g.cd+=1/1.2;
        const m=l[Math.floor(this.rng()*l.length)];this.emit('annex',{i:this.annex.indexOf(g),tx:m.x,ty:m.y});this.hurt(m,(1+Math.floor(this.wave/5))*(1+this.bonus/100),g);}}
    if(this.has('randomStatChance')&&this.spark&&this.guards.length&&(this.sparkT+=dt)>=1){this.sparkT-=1;
      if(this.rng()*100<this.spark){const g=this.guards[Math.floor(this.rng()*this.guards.length)],s=['dmg','range','bounty'][Math.floor(this.rng()*3)];
        if(s==='range'&&g.range>=4)g.dmg++;else g[s]++;this.emit('spark',{q:g.q,r:g.r,s});}}
    if(this.spell&&this.spell.type==='wither')for(const m of this.foes)if(!m.dead&&this.spell.tiles.includes(key(m.q,m.r))){m.hp-=m.maxhp*.1*dt;if(m.hp<=0)this.kill(m,null);}
  }
  /* ---------- Sauvegarde du mode Infini ---------- */
  save(){
    const o={v:2,mapKeys:[...this.tiles.keys()],boost:[...this.boost]};
    for(const k of SAVE)o[k]=this[k];return JSON.parse(JSON.stringify(o));
  }
  load(s){
    if(s.v===2){this.newRun(s.mapKeys);for(const k of SAVE)if(s[k]!==undefined)this[k]=s[k];this.boost=new Set(s.boost||[]);this.left=Infinity;}
    else{ // ancienne version du jeu : on garde carte, gardes, argent, cristaux, bonus et Choses
      this.bonus=s.infiniteDmgBonusPct||0;this.traits=s.activeTraitIds||[];this.tier=Math.floor(this.bonus/10+1e-9);
      this.heroMode=this.traits.map(t=>TRAIT_HERO[t]).find(Boolean)||'gameplay9';
      this.newRun(s.mapKeys);this.free=0;this.guards=[];
      if(s.hero&&this.at(s.hero.q,s.hero.r)){this.hero.q=s.hero.q;this.hero.r=s.hero.r;this.hero.hp=Math.max(1,Math.min(50,s.hero.hp));}
      this.boost=new Set();
      for(const g of s.guards||[]){if(!this.at(g.q,g.r))continue;const n=this.addGuard('garde',g.q,g.r);
        n.dmg=g.dmg||1;n.up=Math.max(0,n.dmg-1-(g.boosted?1:0));n.boosted=!!g.boosted;n.bounty=g.bounty||1;n.range=Math.min(4,g.range||1);n.cDmg=g.costDmgUp||4;n.cBounty=g.costBountyUp||4;}
      this.boost=new Set((s.boostTiles||[]).filter(k=>this.tiles.has(k)));this.body=(s.heroExtraTiles||[]).filter(b=>this.at(b.q,b.r));this.setupHero();
      if(this.heroMode==='gameplay8')this.pickGrow();
      this.money=s.money||0;this.spent=s.totalSpent||0;this.wave=this.bestWave=s.waveNum||0;this.crystals=s.infiniteCrystals||0;this.crystalCost=s.infiniteCrystalCost||100;
      this.crystalEnts=s.crystalEntities||[];if(s.costs)this.costs.guard=s.costs.guardPlace||4;this.doublers=s.midasDoublers||0;this.peak=s.midasMaxMoney||0;
      this.speedLv=s.mobileGuardSpeedLevel||0;this.speedCost=s.mobileGuardSpeedCost||8;this.spark=s.randomStatChancePct||0;this.sparkCost=s.randomStatUpgradeCost||50;
      this.waveT=5;this.next=this.plan(this.wave+1);this.ev=[];}
    this.dirty=true;
  }
}
const SAVE=['uid','hero','heroMode','body','nextGrow','sinceGrow','guards','foes','allies','crystalEnts','money','points','rate','spent','time','wave','waveT','queue','spawnT','spawnGap','kills','bossKills','lastType',
  'costs','midasT','doublers','peak','enzo','enzoTotal','free','crystalCost','crystals','bonus','traits','tier','bestWave','sinceShuffle','moveT','moveReady','convT','convReady','annex','annexT','spell','spellWave','speedLv','speedCost','spark','sparkCost','rndSpeed','next'];
root.HexEngine={Game,CFG,GUARDS,FOES,BASIC,HEROES,TRAITS,TRAIT_HERO,REACH,DIRS,key,X,Y,rngFrom,makeMap};
if(typeof module!=='undefined')module.exports=root.HexEngine;
})(typeof window!=='undefined'?window:globalThis);
