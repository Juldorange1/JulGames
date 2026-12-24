/* Hex Défense — interface : menu, panneau de jeu, fenêtres d'infos, tutoriel, réglages, progression. */
(function(){'use strict';
const E=window.HexEngine,B=window.HexBot,D=window.HexData,A=window.HexAudio,{View,icon}=window.HexDraw,{L,ic,H,G,F}=D,{key,GUARDS,FOES,BASIC}=E;
const $=id=>document.getElementById(id),SAVE='hexdefense_chaos_save';
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const num=v=>{v=Math.floor(v);const a=Math.abs(v);return a>=1e7?(v/1e6).toFixed(1).replace('.',L(',','.'))+' M':v.toLocaleString(D.lang==='en'?'en-GB':'fr-FR');};
const dec=(v,n)=>String(+v.toFixed(n===undefined?2:n)).replace('.',L(',','.'));
const clock=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const euro=v=>g&&g.has('hiddenCosts')?'???':num(v)+' €';

/* ---------- Réglages et profil (les anciennes sauvegardes sont reprises) ---------- */
const O=Object.assign({lang:'fr',decorIndex:0,gameMode:'gameplay1',sfxVolume:.5,musicVolume:.35,musicTrackIndex:0,pauseKey:'p',abandonKey:'',topBuyKey:'',bottomBuyKey:'',specialKey:'',speed2:3},get('hexdefense_settings',{}));
if(!H[O.gameMode]||O.gameMode==='gameplay9')O.gameMode='gameplay1';if(!D.DECORS[O.decorIndex])O.decorIndex=0;
D.lang=O.lang==='en'?'en':'fr';
const saveO=()=>put('hexdefense_settings',O);
const rec=h=>get('hexdefense_d1_'+h,{best:0,totalPts:0});
const P=Object.assign({xp:0,kills:0,boss:0,wins:0,winH:{},maxWave:0,maxPts:0,maxKinds:0,maxStars:0,prestiges:0,maxBonus:0,traits:{},daily:0,done:{},tuto:false},get('hexdefense_profil',{}));
for(const h of E.HEROES)P.maxPts=Math.max(P.maxPts,rec(h).best||0);
const saveP=()=>put('hexdefense_profil',P);
const need=n=>Math.round(120*Math.pow(n,1.35));
function level(){let n=1,x=P.xp;while(x>=need(n)){x-=need(n);n++;}return {n,x,m:need(n)};}
function gain(x){const a=level().n;P.xp+=Math.round(x);const b=level().n;if(b>a){toast(ic('star')+L('Niveau ','Level ')+b+' !');A.sfx('star');}}
function checkA(){for(const[id,i,n,f]of D.A)if(!P.done[id]){const[v,m]=f(P);if(v>=m){P.done[id]=1;gain(100);toast(ic(i)+L('Succès : ','Achievement: ')+n());A.sfx('star');}}saveP();}

/* ---------- État ---------- */
const view=new View($('c'));let g=null,state='menu',kind='',sel=null,mode=null,hover=null,fast=false,paused=false,pauseUsed=false,idle=false,modal=null,advice=null,advT=0,tuto=-1,bind=null,saveT=0,acc=0,last=0,sig='',demoT=0,lastAct=performance.now(),hold=null,cnt={k:0,b:0},mouse=null;
const inf=()=>g&&g.infinite;
function today(){const d=new Date();return {s:d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),k:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};}
const dailyHero=()=>E.HEROES[Math.floor(E.rngFrom(today().s+7919)()*5)];
let tt=0;function toast(h){const e=$('toast');e.innerHTML=h;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600);}

function decor(){const d=D.DECORS[O.decorIndex];view.decor=O.decorIndex;view.ground=null;document.body.style.setProperty('--acc',d.acc);A.set({theme:d.key});}
function audio(){A.set({sfx:O.sfxVolume,mus:O.musicVolume,track:O.musicTrackIndex});}

/* ---------- Démarrer / finir ---------- */
function play(k){
  kind=k;tuto=-1;
  if(k==='infini'){let s=get(SAVE,null);if(s&&s.v!==2&&!localStorage.getItem(SAVE+'_v1'))put(SAVE+'_v1',s);
    g=new E.Game({mode:'infini',save:s||undefined});for(const t of g.traits)P.traits[t]=1;}
  else if(k==='daily'){g=new E.Game({mode:'daily',hero:dailyHero(),seed:today().s});}
  else if(k==='tuto'){g=new E.Game({mode:'normal',hero:'gameplay1',seed:12,cfg:{hp0:.9,count0:7,countInc:.4,regen:3}});tuto=0;}
  else g=new E.Game({mode:'normal',hero:O.gameMode});
  state='play';sel=null;mode=null;paused=false;pauseUsed=false;idle=false;fast=false;advice=null;sig='';cnt={k:g.kills,b:g.bossKills};acc=0;
  $('menu').style.display='none';$('side').style.display='block';$('veil').style.display='none';closeModal();
  view.resize();view.set(g);A.duck(false);drain();stats();panel();foot();bubble();
}
function toMenu(){
  if(inf()&&state==='play')saveInf();
  state='menu';kind='';g=new E.Game({hero:E.HEROES[Math.floor(Math.random()*5)],cfg:{match:1e9}});
  mode=null;sel=null;tuto=-1;paused=false;$('side').style.display='none';$('menu').style.display='flex';$('veil').style.display='none';bubble();
  view.resize();view.set(g);A.duck(false);menu();
}
function saveInf(){if(inf()){put(SAVE,g.save());}}
function tally(){P.kills+=Math.max(0,g.kills-cnt.k);P.boss+=Math.max(0,g.bossKills-cnt.b);cnt={k:g.kills,b:g.bossKills};
  P.maxWave=Math.max(P.maxWave,g.wave);P.maxKinds=Math.max(P.maxKinds,new Set(g.guards.map(x=>x.type)).size);P.maxStars=Math.max(P.maxStars,0,...g.guards.map(x=>g.stars(x)));}
function finish(why){
  state='end';mode=null;tally();view.hit=0;const pts=Math.floor(g.points),rated=kind==='normal'||kind==='daily',a=level();let best=0,nw=false;
  if(rated){const x=g.wave*6+pts/40+g.bossKills*20+(why==='time'?200:0);P.maxPts=Math.max(P.maxPts,pts);
    if(why==='time'){P.wins++;P.winH[g.hero0]=1;}
    if(kind==='normal'){const s=rec(g.hero0);best=s.best||0;s.totalPts=(s.totalPts||0)+pts;s.best=Math.max(best,pts);put('hexdefense_d1_'+g.hero0,s);}
    else{const s=get('hexdefense_daily_'+today().k,{best:0,played:0});best=s.best||0;if(!s.played){s.played=1;P.daily++;}s.best=Math.max(best,pts);put('hexdefense_daily_'+today().k,s);localStorage.setItem('hexdefense_daily_totalPts',String((+localStorage.getItem('hexdefense_daily_totalPts')||0)+pts));}
    nw=pts>best;gain(x);}
  else if(kind==='train')gain(g.wave*2);
  checkA();A.duck(true);A.sfx(why==='time'?'win':'lose');const l=level();
  const ttl=why==='time'?L('Victoire !','Victory!'):why==='quit'?L('Partie abandonnée','Game abandoned'):L('Ton héros est tombé','Your hero has fallen');
  open(ttl,`<div class="big">${num(pts)} <span style="font-size:26px">${L('points','points')}</span></div>
   <p style="text-align:center">${!rated?L("Entraînement : le score n'est pas enregistré.",'Training: score not recorded.'):nw?'★ '+L('Nouveau record !','New record!')+' ★':L('Record : ','Record: ')+num(best)}</p>
   <div class="rs"><div>${ic('wave',30)}<b>${g.wave}</b>${L('vague','wave')}</div><div>${ic('horde',30)}<b>${num(g.kills)}</b>${L('ennemis','enemies')}</div><div>${ic('money',30)}<b>${num(g.spent)} €</b>${L('dépensés','spent')}</div><div>${ic('clock',30)}<b>${clock(g.time)}</b>${L('temps','time')}</div></div>
   <div class="row"><div class="lvn">${l.n}</div><div style="flex:1">${L('Niveau','Level')} ${l.n}${l.n>a.n?' ▲':''}<div class="pg"><i style="width:${l.x/l.m*100}%"></i></div></div></div>
   <div class="g2"><button class="b up" data-a="again" style="justify-content:center;font-size:20px">${ic('play')}${L('Rejouer','Play again')}</button><button class="b" data-a="menu" style="justify-content:center;font-size:20px">${L('Menu','Menu')}</button></div>`,{lock:1});
}

/* ---------- Événements du moteur ---------- */
function drain(){
  for(const e of g.ev){
    if(state!=='menu'||e.t!=='wave')view.event(e);
    if(state==='menu')continue;
    if(e.t==='wave'){A.sfx(e.boss?'boss':'wave');if(e.n%4===1)A.piece(e.n>>2);tally();if(inf()){gain(5+e.n/3);saveInf();}checkA();sig='';}
    else if(e.t==='end')finish(e.why);
    else if(e.t==='death'){A.sfx('lose');toast(ic('heart')+L(`Tombé à la vague ${e.n} : retour à la vague 1`,`Fell at wave ${e.n}: back to wave 1`));sel=null;mode=null;cnt={k:0,b:0};sig='';saveInf();}
    else if(e.t==='trait'){for(const t of e.ids)P.traits[t]=1;checkA();sig='';mode=null;traitBox(true);}
    else if(e.t==='prestige'){A.sfx('win');toast(ic('prestige')+L('Prestige : +','Prestige: +')+dec(e.v)+' %');P.prestiges++;P.maxBonus=Math.max(P.maxBonus,g.bonus);checkA();}
    else if(e.t==='doubler'){A.sfx('star');toast(ic('doubler')+L('Un doubleur de plus !','One more doubler!'));}
    else if(e.t==='star')A.sfx('star');
    else if(e.t==='ready'){A.sfx('power');toast(ic(e.k==='move'?'move':'conv')+(e.k==='move'?L('Tu peux déplacer ton héros','You can move your hero'):L('Convergence prête','Convergence ready')));sig='';}
    else if(e.t==='shuffle')toast(L('Les gardes ont échangé leurs places !','Guards swapped places!'));
    else if(e.t==='spark')toast(ic('trait')+L('Étincelle : un garde gagne +1 ','Spark: a guard gains +1 ')+({dmg:L('dégât','damage'),range:L('portée','range'),bounty:'€'})[e.s]);
    else if(e.t==='lost')A.sfx('no');
  }
  g.ev.length=0;
}

/* ---------- Panneau ---------- */
const T=(id,h)=>{const e=$(id);if(e&&e._h!==h){e._h=h;e.innerHTML=h;return true;}return false;};
function stats(){
  if(!g)return;const nx=g.heroMode==='gameplay5'?g.plan(g.wave+1):g.next,m=Object.entries(nx.mix).filter(x=>x[1]);
  T('wv',`${ic('wave',32)}<span class="w">${L('Vague','Wave')} ${g.wave}<small>${L('suivante','next')} : ${Math.ceil(g.waveT)} s</small></span><span id="nx">${nx.boss?icon('boss',38):''}${g.has('invisibleEnemies')?'?':m.map(([t])=>icon(t,m.length>2?27:36)).join('')}<span>×${nx.count+(nx.boss?1:0)}</span></span>`);
  $('hpb').style.transform=`scaleX(${Math.max(0,g.hero.hp/g.hero.maxhp)})`;T('hpt',ic('heart')+Math.ceil(g.hero.hp)+' / '+g.hero.maxhp);
  const c=(a,i,n,s)=>`<button class="card" data-a="${a}">${ic(i)}<span><span class="n">${n}</span><small>${s}</small></span></button>`;
  T('st',c('i-money','money',num(g.money)+' €',g.heroMode==='gameplay3'?L('dette max ','max debt ')+num(g.peak):L('argent','money'))+
    (inf()?c('i-crystal','crystal',g.crystals+g.crystalEnts.length,L('cristaux','crystals'))+c('i-bonus','up','+'+dec(g.bonus)+' %',L('dégâts','damage'))+c('i-best','trophy',g.bestWave,L('record','best'))
     :c('i-points','star',num(g.points),'+'+dec(g.rate,1)+' / s')+c('i-clock','clock',clock(g.left),L('restantes','left'))+c('i-rec','trophy',kind==='daily'?num(get('hexdefense_daily_'+today().k,{best:0}).best):num(rec(g.hero0).best||0),L('record','record'))));
  const tr=$('tr');tr.style.display=inf()&&g.traits.length?'flex':'none';if(inf())T('tr',ic('trait')+'<span>'+g.traits.filter(t=>t!=='doubleTrait'||g.traits.length<2).map(t=>D.trait(t).n).join(' + ')+'</span>');
}
/* Liste des actions possibles selon ce qui est sélectionné */
function actions(){
  const a=[],al=sel&&sel.ally,add=(id,i,n,p,ok,cls,o)=>a.push(Object.assign({id,i,n,p,ok,cls},o));
  if(sel&&sel.g){const x=sel.g;
    add('up-dmg',ic('up',30),L('+1 dégât','+1 damage'),euro(x.cDmg),g.can(x.cDmg),'up');add('up-bounty',ic('money',30),L('+1 € par ennemi','+€1 per enemy'),euro(x.cBounty),g.can(x.cBounty),'gold');return a;}
  for(const k in GUARDS){const p=g.guardPrice(k,al);add('g-'+k,icon(k,44),G[k].n(),g.free>0?(k==='garde'?L('gratuit','free'):euro(p)):euro(p),g.free>0?k==='garde':g.can(p),'',{on:mode&&mode.k==='guard'&&mode.type===k});}
  if(!inf()){const p=(al?al.costs:g.costs).point;add('point',ic('star',30),'+'+dec(g.pointGain(al))+L(' point / s',' point / s'),euro(p),g.can(p),'pink');}
  if(al)return a;
  if(inf()){add('crystal',ic('crystal',30),L('Cristal','Crystal'),euro(g.crystalCost),g.can(g.crystalCost),'cy',{on:mode&&mode.k==='crystal'});
    add('prestige',ic('prestige',30),L('Prestige','Prestige'),'+'+dec(g.prestigeGain())+' %',true,'vi',{hold:.5});}
  const h=g.heroMode;
  if(h==='gameplay1')add('swap',ic('swap',30),L('Échanger','Swap'),euro(g.cfg.swapCost),g.can(g.cfg.swapCost),'',{on:mode&&mode.k==='swap'});
  if(h==='gameplay3')add('doubler',ic('doubler',30),L('Doubler','Double')+' ×'+g.doublers,g.doublers?L('argent ×2','money ×2'):clock(g.cfg.doubler-g.midasT),g.doublers>0&&g.money>0,'gold');
  if(h==='gameplay6')add('ally',ic('ally',30),L('Allié','Ally'),euro(g.costs.ally),g.can(g.costs.ally),'',{on:mode&&mode.k==='ally'});
  if(h==='gameplay8')add('i-grow',ic('grow',30),L('Grossir','Grow'),g.body.length>=6?'max':(3-g.sinceGrow)+(g.sinceGrow<2?L(' gardes',' guards'):L(' garde',' guard')),true,'');
  if(g.has('mobileGuards'))add('speedup',ic('speed',28),L('Vitesse gardes','Guard speed'),euro(g.speedCost),g.can(g.speedCost),'');
  if(g.has('randomStatChance'))add('spark',ic('trait',30),L('Chance ','Luck ')+g.spark+' %',g.spark>=10?'max':euro(g.sparkCost),g.spark<10&&g.can(g.sparkCost),'');
  if(g.has('spellZones')){const r=g.spellReady(),s=r?L('prêt','ready'):L('dans ','in ')+(g.spellWave-g.wave)+L(' vague(s)',' wave(s)');add('gold',ic('money',30),L('Sort Or','Gold spell'),s,r,'gold',{on:mode&&mode.k==='spell'&&mode.type==='gold'});add('wither',ic('wither',30),L('Flétrir','Wither'),s,r,'vi',{on:mode&&mode.k==='spell'&&mode.type==='wither'});}
  if(g.has('shufflingGuards'))add('mvhero',ic('move',30),L('Bouger héros','Move hero'),g.moveReady?L('prêt','ready'):Math.ceil(30-g.moveT)+' s',g.moveReady,'',{on:mode&&mode.k==='hero'});
  if(g.has('massTeleport'))add('conv',ic('conv',30),L('Convergence','Converge'),g.convReady?L('prête','ready'):Math.ceil(40-g.convT)+' s',g.convReady,'pink',{on:mode&&mode.k==='conv'});
  return a;
}
function panel(){
  if(!g||state!=='play')return;
  if(sel&&sel.g&&!g.guards.includes(sel.g)||sel&&sel.ally&&!g.allies.includes(sel.ally))sel=null;
  const l=actions(),s=(sel?sel.g?'g'+sel.g.id:'a':'h')+l.map(x=>x.id).join();
  if(s!==sig){sig=s;let h='';
    if(sel)h+=`<button class="card who" data-a="${sel.g?'i-guard':'i-ally'}" id="who"></button>`;
    h+='<div class="g2">'+l.map(x=>`<button class="b ${x.cls||''}" data-a="${x.id}"${x.hold?` data-hold="${x.hold}"`:''}><span class="fill"></span>${x.i}<span class="t"><span class="nm"></span><span class="n pr"></span></span></button>`).join('')+'</div>';
    if(!sel&&g.heroMode==='gameplay5')h+='<div class="q3">'+BASIC.map(t=>`<div>${icon(t,34)}<p><button data-a="e-${t}">−</button><span class="n" id="ez-${t}"></span><button data-a="e+${t}">+</button></p></div>`).join('')+'</div>';
    if(sel)h+=`<button class="b" data-a="shop" style="justify-content:center;min-height:44px">${L('Retour à la boutique','Back to shop')}</button>`;
    $('act').innerHTML=h;fit();}
  const bs=$('act').querySelectorAll('.g2 .b');
  l.forEach((x,i)=>{const b=bs[i];if(!b)return;const n=b.querySelector('.nm'),p=b.querySelector('.pr');if(n.textContent!==x.n)n.textContent=x.n;if(p.textContent!==x.p)p.textContent=x.p;
    b.classList.toggle('off',!x.ok);b.classList.toggle('on',!!x.on);b.classList.toggle('adv',advId()===x.id);});
  if(sel)T('who',sel.g?`${icon(sel.g.type,50)}<span><span class="x">${G[sel.g.type].n()}</span> <span class="s">${'★'.repeat(g.stars(sel.g))}</span><br>${dec(g.dmgOf(sel.g),1)} ${L('dégâts','damage')} · ${dec(g.rateOf(sel.g),1)}/s · +${sel.g.bounty} €</span>`
    :`${icon('gameplay6',50)}<span><span class="x">${L('Allié','Ally')}</span><br>${Math.ceil(sel.ally.hp)} / ${sel.ally.maxhp} PV</span>`);
  if(!sel&&g.heroMode==='gameplay5')for(const t of BASIC)T('ez-'+t,String(g.enzo[t]));
  hint();
}
function hint(){
  let h='';
  if(g.free>0&&!(mode&&mode.k!=='guard'))h=L(`Pose encore ${g.free} garde(s) gratuit(s) sur les cases claires.`,`Place ${g.free} more free guard(s) on the light tiles.`);
  else if(mode)h=mode.k==='guard'?G[mode.type].d():({swap:mode.first?L('Clique la deuxième case.','Click the second tile.'):L('Clique la première case à échanger.','Click the first tile to swap.'),ally:L("Clique une case claire pour l'allié.",'Click a light tile for the ally.'),crystal:L('Clique une case claire pour poser le cristal.','Click a light tile for the crystal.'),
    spell:L('Clique le centre de la zone du sort.','Click the centre of the spell zone.'),hero:L('Clique la nouvelle case du héros.','Click the new hero tile.'),conv:L('Clique la case où envoyer tous les ennemis.','Click where to send all enemies.')})[mode.k];
  else if(kind==='train')h=ic('bulb').replace('class="ic"','class="ic" style="display:inline-block;vertical-align:-5px;color:#ffd75e"')+' '+advText();
  else if(sel&&sel.g){const x=sel.g,n=g.cfg.starEvery-x.up%g.cfg.starEvery;h=g.stars(x)>=g.cfg.starMax?L('Toutes les étoiles : cadence maximale.','All stars: top attack speed.'):L(`Encore ${n} dégât(s) pour une étoile : +20 % de cadence.`,`${n} more damage for a star: +20% attack speed.`);}
  if(T('hint',h))fit();
}
function advId(){if(!advice||mode)return '';const a=advice;return a.a==='guard'?'g-'+a.type:a.a==='dmg'&&sel&&sel.g===a.g?'up-dmg':a.a==='bounty'&&sel&&sel.g===a.g?'up-bounty':a.a==='point'&&!a.ally?'point':a.a==='ally'?'ally':a.a==='doubler'?'doubler':'';}
function advText(){const a=advice;if(!a)return L('Conseil : économise un peu, ta défense tient.','Advice: save up, your defence holds.');
  return L('Conseil : ','Advice: ')+({guard:()=>L('pose un ','place: ')+G[a.type].n()+L(' sur la case dorée.',' on the golden tile.'),dmg:()=>L('clique le garde brillant et monte ses dégâts.','click the glowing guard and raise its damage.'),bounty:()=>L("clique le garde brillant et monte l'argent qu'il rapporte.",'click the glowing guard and raise its money.'),
    point:()=>a.ally?L("achète des points avec l'allié brillant.",'buy points with the glowing ally.'):L('ta défense suffit, achète des points.','your defence is enough, buy points.'),ally:()=>L('invoque un allié.','summon an ally.'),doubler:()=>L('double ton argent maintenant.','double your money now.')})[a.a]();}
function foot(){const f=g&&g.speedForced();T('ft',`<button class="b" data-a="speed">${ic('speed',22)}x${f||(fast?fastV():1)}</button><button class="b ${!inf()&&pauseUsed&&!paused?'off':''}" data-a="pause">${ic(paused?'play':'pause',24)}</button><button class="b" data-a="set">${ic('gear',26)}</button><button class="b" data-a="quit"${inf()||kind==='tuto'?'':' data-hold=".84"'}><span class="fill" style="background:rgba(255,80,80,.6)"></span>${ic('exit',26)}</button>`);}
const fastV=()=>inf()?3:Math.max(1,+O.speed2||3);
function fit(){ // tout doit tenir sans défiler : version serrée, puis panneau réduit en entier
  const i=$('in'),d=$('side'),col=innerWidth<=900&&innerHeight>innerWidth,set=z=>{i.style.zoom=z;i.style.height=d.clientHeight/z+'px';if(!col){d.style.width=340*z+'px';i.style.width=336+'px';}else{d.style.width='';i.style.width='';}},over=()=>i.scrollHeight>i.clientHeight+1,w=d.offsetWidth;
  i.classList.remove('cmp');set(1);if(over())i.classList.add('cmp');for(let z=.97;over()&&z>.4;z-=.03)set(z);
  if(d.offsetWidth!==w)view.resize();}

/* ---------- Actions ---------- */
function ok(v,s){A.sfx(v?(s||'buy'):'no');if(v){sig='';panel();stats();}return v;}
function setMode(m){if(mode&&m&&mode.k===m.k&&mode.type===m.type&&!mode.first)mode=null;else mode=m;A.sfx('ui');panel();}
function doAct(id){
  if(id.startsWith('i-'))return info(id.slice(2));
  if(state==='play'&&!paused){
    const a=actions().find(x=>x.id===id);if(a&&!a.ok&&!a.hold){A.sfx('no');return;}
    if(id.startsWith('g-'))return setMode({k:'guard',type:id.slice(2),ally:sel&&sel.ally});
    if(id.startsWith('e+')||id.startsWith('e-')){g.setEnzo(id.slice(2),id[1]==='+'?1:-1)?A.sfx('ui'):A.sfx('no');return;}
    switch(id){
      case 'up-dmg':return ok(g.upDmg(sel.g));case 'up-bounty':return ok(g.upBounty(sel.g));case 'point':return ok(g.buyPoint(sel&&sel.ally));
      case 'crystal':return g.has('livingCrystal')?setMode({k:'crystal'}):ok(g.buyCrystal())&&saveInf();
      case 'prestige':sel=null;mode=null;g.prestige();cnt={k:0,b:0};sig='';saveInf();return;
      case 'swap':return setMode({k:'swap'});case 'ally':return setMode({k:'ally'});case 'doubler':return ok(g.useDoubler(),'star');
      case 'speedup':return ok(g.buySpeed());case 'spark':return ok(g.buySpark());case 'gold':case 'wither':return setMode({k:'spell',type:id});
      case 'mvhero':return setMode({k:'hero'});case 'conv':return setMode({k:'conv'});
      case 'shop':sel=null;mode=null;A.sfx('ui');return panel();
    }}
  switch(id){
    case 'speed':if(!g.speedForced()){fast=!fast;A.sfx('ui');foot();}return;case 'pause':return pause();
    case 'quit':if(inf()||kind==='tuto')toMenu();else finish('quit');return;
    case 'set':return settings();case 'rules':return rules();case 'succes':return succes();case 'close':return closeModal();
    case 'menu':closeModal();return toMenu();case 'again':closeModal();return play(kind);
    case 'p-normal':return P.tuto||rec(O.gameMode).totalPts?play('normal'):askTuto();case 'p-force':P.tuto=true;saveP();return play('normal');
    case 'p-daily':return play('daily');case 'p-infini':return play('infini');case 'p-train':return play('train');case 'p-tuto':return play('tuto');
    case 'tnext':tuto++;bubble();return;
  }
  if(id.startsWith('h-')){O.gameMode=id.slice(2);saveO();A.sfx('ui');return menu();}
  if(id.startsWith('tab-')){A.sfx('ui');return modal.tab(id.slice(4));}
  if(modal&&modal.on)modal.on(id);
}
function pause(){
  if(state!=='play')return;
  if(!paused){if(!inf()&&pauseUsed){toast(L('Une seule pause par partie (illimitée en Infini)','Only one pause per game (unlimited in Infinite)'));A.sfx('no');return;}paused=true;pauseUsed=true;}
  else paused=false;
  idle=false;veil();A.duck(paused);foot();
}
function veil(){$('veil').style.display=paused?'flex':'none';$('veil').textContent=L('Pause','Paused');}
function tileClick(x,y){
  if(state!=='play'||paused||modal)return;const t=view.tileAt(x,y);
  if(!mode&&g.free>0){if(!t)return;if(g.canPlace(t.q,t.r)){g.buyGuard('garde',t.q,t.r);A.sfx('place');sig='';panel();}else A.sfx('no');return;}
  if(mode){
    if(!t){mode=null;return panel();}
    let r=false,s='place';const m=mode;
    if(m.k==='guard')r=!!g.buyGuard(m.type,t.q,t.r,m.ally);
    else if(m.k==='ally')r=g.buyAlly(t.q,t.r);
    else if(m.k==='crystal')r=g.buyCrystal(t.q,t.r);
    else if(m.k==='spell'){r=g.cast(m.type,t.q,t.r);s='power';}
    else if(m.k==='hero'){r=g.moveHero(t.q,t.r);s='power';}
    else if(m.k==='conv'){r=g.converge(t.q,t.r);s='power';}
    else if(m.k==='swap'){
      const f=view.foeAt(x,y),q=g.guardAt(t.k),h=key(g.hero.q,g.hero.r)===t.k,e=h?{kind:'hero',obj:g.hero}:q?{kind:'guard',obj:q}:f?{kind:'foe',obj:f}:{kind:'empty'};
      e.q=t.q;e.r=t.r;e.k=t.k;if(!h&&!q&&g.occ().has(t.k)){A.sfx('no');return;}
      if(!m.first){m.first=e;A.sfx('ui');return panel();}
      if(m.first.k===t.k){m.first=null;return panel();}
      const foeGone=m.first.kind==='foe'&&!g.foes.includes(m.first.obj);if(foeGone){m.first=null;return panel();}
      r=g.swap(m.first,e);s='power';if(!r)toast(L('Impossible : ni héros ni garde sur le bord de la carte','Not possible: no hero or guard on the map edge'));}
    if(r){mode=null;if(inf())saveInf();}
    ok(r,s);panel();return;
  }
  const f=g.has('invisibleEnemies')?null:view.foeAt(x,y);if(f)return foeInfo(f.type,f);
  if(!t){sel=null;return panel();}
  const q=g.has('mobileGuards')?g.guards.find(q=>{const p=g.gpos(q),u=view.un(x,y);return Math.hypot(p[0]-u[0],p[1]-u[1])<.4;}):g.guardAt(t.k),al=g.allies.find(a=>key(a.q,a.r)===t.k);
  sel=q?{g:q}:al?{ally:al}:null;if(sel)A.sfx('ui');
  else if(g.crystalEnts.some(a=>key(a.q,a.r)===t.k))info('crystal');
  panel();
}

/* ---------- Fenêtres d'infos ---------- */
function open(t,h,o){o=o||{};const first=!modal;modal=Object.assign({},o);const m=$('modal');m.style.display='flex';m.innerHTML=`<div class="box ${o.wide?'w':''} ${first?'in':''}">${t?`<h2>${t}</h2>`:''}${o.lock?'':'<button class="cl" data-a="close" aria-label="'+L('Fermer','Close')+'">✕</button>'}<div id="mb">${h}</div></div>`;
  const b=m.firstChild;b.style.zoom='';for(let z=.97;b.offsetHeight*(+b.style.zoom||1)>innerHeight-16&&z>.5;z-=.04)b.style.zoom=z;}
function closeModal(){bind=null;modal=null;$('modal').style.display='none';$('modal').innerHTML='';}
const p=s=>`<p>${s}</p>`;
function traitBox(nw){open(ic('trait',34)+(nw?L('Nouvelle Chose !','New Thing!'):L('Ta Chose','Your Thing')),g.traits.map(t=>{const x=D.trait(t);return `<h2 style="font-size:22px;margin:0 0 4px">${x.n}</h2>`+p(x.d);}).join('')+p('<span style="opacity:.8">'+L('Elle change chaque fois que ton bonus de dégâts gagne 10 %.','It changes each time your damage bonus gains 10%.')+'</span>'));A.sfx(nw?'power':'ui');}
function foeInfo(t,m){const f=FOES[t];open(icon(t,56)+F[t].n(),p(F[t].d())+`<div class="rs" style="grid-template-columns:repeat(3,1fr)"><div>${ic('heart',30)}<b>${m?num(Math.ceil(m.hp))+' / '+num(m.maxhp):num(Math.ceil(g.hpAt(Math.max(1,g.wave))*f.hp))}</b>${L('vie','health')}</div><div>${ic('up',30)}<b>${dec(f.dmg)}</b>${L('dégâts / s','damage / s')}</div><div>${ic('clock',30)}<b>${dec(f.spd)}</b>${L('cases / s','tiles / s')}</div></div>`);}
function info(k){
  A.sfx('ui');const W=g.wave;
  switch(k){
    case 'trait':return traitBox();
    case 'wave':{const n=g.heroMode==='gameplay5'?g.plan(W+1):g.next,l=Object.entries(n.mix).filter(x=>x[1]);if(n.boss)l.push(['boss',1]);
      return open(ic('wave',34)+L('Vague ','Wave ')+(W+1)+L(' : ce qui arrive',': what is coming'),g.has('invisibleEnemies')?p(L('Impossible à voir : ce sont des Ombres…','Impossible to see: they are Shadows…')):`<div class="ch c2">${l.map(([t,c])=>`<button class="ci" data-a="f-${t}">${icon(t,48)}<span><b>${c} × ${F[t].n()}</b><br>${F[t].d()}</span></button>`).join('')}</div>`+p('<br>'+L('Une vague toutes les 20 secondes, avec 1 ennemi de plus à chaque fois. Les ennemis deviennent 10 % plus résistants par vague, et un boss arrive toutes les 10 vagues.','A wave every 20 seconds, with 1 more enemy each time. Enemies get 10% tougher per wave, and a boss comes every 10 waves.')),{wide:1,on:i=>i.startsWith('f-')&&foeInfo(i.slice(2))});}
    case 'hp':return open(icon(g.heroMode,52)+H[g.heroMode].n(),p(H[g.heroMode].d())+p(L(`Il regagne ${dec(g.cfg.regen)} PV par seconde et frappe tout seul les ennemis au contact : ${dec(g.heroDmg(),1)} dégât(s) par seconde, +1 toutes les 5 vagues.`,`Regains ${dec(g.cfg.regen)} HP per second and strikes enemies in contact: ${dec(g.heroDmg(),1)} damage per second, +1 every 5 waves.`))+p(inf()?L("S'il tombe, tu repars à la vague 1 et tes cristaux sont perdus.",'If he falls, you restart at wave 1 and lose your crystals.'):L("S'il tombe, la partie est finie.",'If he falls, the game is over.')));
    case 'money':return open(ic('money',34)+L('Argent','Money'),p(L("Chaque ennemi battu rapporte l'argent du garde qui l'achève : 1 € au départ, plus si tu améliores ce garde. Un boss rapporte 10 fois plus.",'Each enemy beaten pays the money of the guard that finishes it: €1 at first, more if you upgrade that guard. A boss pays 10 times more.'))+p(L('Dépensé dans cette partie : ','Spent this game: ')+`<b>${num(g.spent)} €</b>`));
    case 'points':return open(ic('star',34)+'Points',p(L("C'est ton score. Chaque achat « point » t'en rapporte à chaque seconde jusqu'à la fin : plus tu achètes tôt, plus ça rapporte. Mais il faut survivre !",'This is your score. Each “point” purchase pays every second until the end: the earlier you buy, the more it pays. But you must survive!')));
    case 'clock':return open(ic('clock',34)+L('Temps restant','Time left'),p(L('La partie dure 15 minutes. Si ton héros tient jusque-là, c’est la victoire.','A game lasts 15 minutes. If your hero holds until then, you win.')));
    case 'rec':return open(ic('trophy',34)+'Record',p(L('Le meilleur score à battre avec ce héros.','The best score to beat with this hero.')));
    case 'crystal':return open(ic('crystal',34)+L('Cristaux','Crystals'),p(L(`Chaque cristal donnera +${dec(g.cfg.crystalPct)} % de dégâts pour toujours quand tu feras un prestige. Ils coûtent 20 % de plus à chaque achat, et sont perdus si ton héros tombe.`,`Each crystal will give +${dec(g.cfg.crystalPct)}% damage forever when you prestige. They cost 20% more with each purchase, and are lost if your hero falls.`)));
    case 'bonus':return open(ic('up',34)+L('Bonus de dégâts','Damage bonus'),p(L('Gagné avec le prestige (maintiens le bouton une demi-seconde) : tu repars à la vague 1, mais tes cristaux deviennent des dégâts pour toujours. Tous les +10 %, ta Chose change.','Earned with prestige (hold the button half a second): you restart at wave 1, but your crystals become permanent damage. Every +10%, your Thing changes.')));
    case 'best':return open(ic('trophy',34)+L('Meilleure vague','Best wave'),p(L('La vague la plus haute atteinte en mode Infini. Pas de fin : jusqu’où iras-tu ?','The highest wave reached in Infinite mode. There is no end: how far will you go?')));
    case 'grow':return open(icon('gameplay8',52)+'Gaston',p(H.gameplay8.d()));
    case 'ally':return open(icon('gameplay6',52)+L('Allié','Ally'),p(H.gameplay6.d()));
    case 'guard':{const x=sel.g;return open(icon(x.type,56)+G[x.type].n(),p(G[x.type].d())+`<div class="rs"><div>${ic('up',30)}<b>${dec(g.dmgOf(x),1)}</b>${L('dégâts','damage')}</div><div>${ic('clock',30)}<b>${dec(g.rateOf(x),2)}</b>${L('coups / s','hits / s')}</div><div>${ic('move',30)}<b>${x.range}</b>${L('portée','range')}</div><div>${ic('horde',30)}<b>${num(x.kills)}</b>${L('battus','beaten')}</div></div>`+(x.boosted?p(L('Case dorée : dégâts +50 %.','Golden tile: damage +50%.')):'')+p(L('Tous les 5 achats de dégâts : une étoile, et 20 % de cadence en plus (5 étoiles au maximum).','Every 5 damage upgrades: a star, and 20% more attack speed (5 stars max).')));}
  }
}
function tabs(title,list,first,o){
  const draw=k=>{const x=list.find(a=>a[0]===k);open(title,`<div class="tabs">${list.map(a=>`<button data-a="tab-${a[0]}" class="${a[0]===k?'on':''}">${a[1]}</button>`).join('')}</div>`+x[2](),Object.assign({wide:1,tab:draw,cur:k},o));if(x[3])x[3]();};draw(first||list[0][0]);
}
function rules(first){
  let pick=E.TRAITS[0];const cards=(S,M,z)=>`<div class="ch c2">${Object.keys(S).map(k=>`<div class="ci">${icon(k,z)}<span><b>${M[k].n()}</b><br>${M[k].d()}</span></div>`).join('')}</div>`;
  const heroes=Object.fromEntries(E.HEROES.map(h=>[h,1]));
  tabs(ic('book',32)+L('Règles','Rules'),[
    ['but',L('Le but','Goal'),()=>p(ic('trophy')+' '+L('Protège ton héros pendant <b>15 minutes</b> et marque le plus de <b>points</b> possible.','Protect your hero for <b>15 minutes</b> and score as many <b>points</b> as you can.'))+p(ic('wave')+' '+L("Les ennemis arrivent de <b>tous les bords</b> de la carte et marchent vers la cible la plus proche. On ne peut rien poser sur le bord, ni boucher complètement un chemin.",'Enemies come from <b>all edges</b> and walk to the nearest target. You cannot build on the edge, nor fully block a path.'))+p(ic('money')+' '+L("Chaque ennemi battu rapporte de l'argent. Partage-le entre défendre, gagner plus d'argent et acheter des points.",'Each enemy beaten pays money. Share it between defending, earning more and buying points.'))+p(ic('heart')+' '+L('Astuce : les ennemis collent le héros de tous les côtés. Entoure-le pour couvrir <b>chaque côté</b>.','Tip: enemies reach the hero from all sides. Surround him to cover <b>every side</b>.'))],
    ['gardes',L('Gardes','Guards'),()=>cards(GUARDS,G,52)+p('<br>★ '+L("Chaque achat d'un garde augmente le prix du suivant de 25 %. Tous les 5 achats de dégâts sur un garde : une étoile et +20 % de cadence.",'Each guard bought raises the next price by 25%. Every 5 damage upgrades on a guard: a star and +20% attack speed.'))],
    ['ennemis',L('Ennemis','Enemies'),()=>cards(Object.fromEntries(['fast','hp','dmg','shell','split','heal','boss'].map(k=>[k,1])),F,46)],
    ['heros',L('Héros','Heroes'),()=>cards(heroes,H,50)],
    ['infini',L('Infini','Infinite'),()=>p(ic('trait')+' '+L("Une seule partie, <b>sans fin</b> : tu peux quitter et revenir quand tu veux, pause illimitée. Tu commences avec une <b>Chose</b> au hasard qui change les règles.",'One single <b>endless</b> game: quit and come back whenever you want, unlimited pause. You start with a random <b>Thing</b> that changes the rules.'))+p(ic('crystal')+' '+L('Achète des <b>cristaux</b> (100 €, +20 % à chaque fois) puis fais un <b>prestige</b> en maintenant le bouton : tu repars à la vague 1 avec +1 % de dégâts par cristal, pour toujours.','Buy <b>crystals</b> (€100, +20% each time) then <b>prestige</b> by holding the button: you restart at wave 1 with +1% damage per crystal, forever.'))+p(ic('heart')+' '+L('Si ton héros tombe : retour à la vague 1 et cristaux perdus. Le bonus de dégâts reste.','If your hero falls: back to wave 1 and crystals lost. The damage bonus stays.'))+p(ic('prestige')+' '+L('Ta Chose change à chaque nouvelle dizaine de bonus (+10 %, +20 %…).','Your Thing changes at each new ten of bonus (+10%, +20%…).'))],
    ['choses',L('Les Choses','Things'),()=>`<div class="ch c3">${E.TRAITS.map(t=>`<button class="ci ${t===pick?'on':''}" data-a="t-${t}" style="padding:5px 10px">${D.trait(t).n}</button>`).join('')}</div><div class="sm" id="td"><b>${D.trait(pick).n}</b> — ${D.trait(pick).d}</div>`],
    ['jeu',L('Commandes','Controls'),()=>p(L('<b>Clic gauche</b> : choisir, poser. Clique un garde pour l’améliorer, un ennemi ou un chiffre pour en savoir plus.','<b>Left click</b>: pick, place. Click a guard to upgrade it, an enemy or a number to learn more.'))+p(L('<b>Clic droit ou Échap</b> : annuler. <b>1 à 4</b> : choisir un garde.','<b>Right click or Escape</b>: cancel. <b>1 to 4</b>: pick a guard.'))+p(L('Les autres touches (pause, quitter, achats, pouvoir) se règlent dans <b>Réglages → Touches</b>, au clavier, à la souris ou à la molette.','Other keys (pause, quit, purchases, power) are set in <b>Settings → Keys</b>, with keyboard, mouse or wheel.'))+p(L('Une pause par partie, illimitée en Infini. Le jeu se met aussi en pause tout seul après 1 min 30 sans bouger.','One pause per game, unlimited in Infinite. The game also pauses by itself after 1 min 30 without activity.'))]
  ],first,{on:i=>{if(i.startsWith('t-')){pick=i.slice(2);A.sfx('ui');modal.tab('choses');}}});
}
const KEYS=[['pauseKey',()=>L('Pause','Pause')],['abandonKey',()=>L('Quitter (maintenir)','Quit (hold)')],['topBuyKey',()=>L('Achat du haut (garde / dégâts)','Top buy (guard / damage)')],['bottomBuyKey',()=>L('Achat du bas (points / argent)','Bottom buy (points / money)')],['specialKey',()=>L('Pouvoir du héros','Hero power')]];
const kn=k=>!k?'—':({wheelup:L('Molette haut','Wheel up'),wheeldown:L('Molette bas','Wheel down'),mouse1:L('Clic molette','Middle click'),mouse2:L('Clic droit','Right click'),mouse3:L('Souris retour','Mouse back'),mouse4:L('Souris suivant','Mouse forward'),' ':L('Espace','Space')})[k]||k.toUpperCase();
function settings(first){
  tabs(ic('gear',32)+L('Réglages','Settings'),[
    ['jeu',L('Jeu','Game'),()=>`<div class="row"><span>${L('Langue','Language')}</span><span class="ch c2" style="flex:1"><button class="ci ${D.lang==='fr'?'on':''}" data-a="lang-fr">Français</button><button class="ci ${D.lang==='en'?'on':''}" data-a="lang-en">English</button></span></div>
      <div class="row"><span>${L('Décor','Scenery')}</span><span class="ch c4" style="flex:1">${D.DECORS.map((d,i)=>`<button class="ci ${i===O.decorIndex?'on':''}" data-a="dec-${i}"><span style="width:26px;height:26px;flex:none;border-radius:8px;background:linear-gradient(${d.a},${d.side})"></span>${d.n()}</button>`).join('')}</span></div>
      <div class="row"><span>${L('Vitesse rapide','Fast speed')}</span><button class="ci" data-a="sp-">−</button><b style="min-width:44px;text-align:center">x${dec(+O.speed2)}</b><button class="ci" data-a="sp+">+</button><span style="font-size:16px;color:#cfc0db">${L('toujours x3 en Infini','always x3 in Infinite')}</span></div>`],
    ['son',L('Son','Sound'),()=>`<div class="row"><span>${L('Bruitages','Effects')}</span><input type="range" id="v1" min="0" max="100" value="${O.sfxVolume*100}"></div><div class="row"><span>${L('Musique','Music')}</span><input type="range" id="v2" min="0" max="100" value="${O.musicVolume*100}"></div>
      <div class="row"><span>${L('Morceau','Track')}</span><span class="ch c3" style="flex:1">${[L('Nappes','Pads'),L('Arpèges','Arpeggios'),L('Clochettes','Chimes')].map((n,i)=>`<button class="ci ${i===O.musicTrackIndex?'on':''}" data-a="mus-${i}">${n}</button>`).join('')}</span></div>`,()=>{$('v1').oninput=e=>{O.sfxVolume=e.target.value/100;audio();saveO();};$('v1').onchange=()=>A.sfx('buy');$('v2').oninput=e=>{O.musicVolume=e.target.value/100;audio();saveO();};}],
    ['touches',L('Touches','Keys'),()=>KEYS.map(([k,n])=>`<div class="row"><span style="flex:0 0 330px">${n()}</span><button class="ci ${bind===k?'on':''}" data-a="k-${k}" style="min-width:210px;justify-content:center">${bind===k?L('Appuie sur une touche…','Press a key…'):kn(O[k])}</button></div>`).join('')+p('<span style="font-size:16px">'+L('Clavier, boutons de souris ou molette. Suppr pour effacer.','Keyboard, mouse buttons or wheel. Delete to clear.')+'</span>')]
  ],first,{on:i=>{A.sfx('ui');
    if(i.startsWith('lang-')){D.lang=O.lang=i.slice(5);saveO();document.documentElement.lang=D.lang;state==='menu'?menu():refresh();return settings('jeu');}
    if(i.startsWith('dec-')){O.decorIndex=+i.slice(4);saveO();decor();return settings('jeu');}
    if(i==='sp-'||i==='sp+'){O.speed2=Math.max(1,Math.min(10,(+O.speed2||3)+(i==='sp+'?.5:-.5)));saveO();if(state==='play')foot();return settings('jeu');}
    if(i.startsWith('mus-')){O.musicTrackIndex=+i.slice(4);saveO();audio();return settings('son');}
    if(i.startsWith('k-')){bind=i.slice(2);return settings('touches');}
  }});
}
function succes(){
  const l=level(),n=Object.keys(P.done).length;const A1=D.A.slice(0,10),A2=D.A.slice(10);
  const pg=X=>`<div class="ch c2">${X.map(([id,i,nm,f])=>{const[v,m]=f(P),d=P.done[id];return `<div class="ci ${d?'ok':''}">${ic(i,32)}<span style="flex:1"><b>${nm()}</b><br>${d?'✓ '+L('réussi','done'):num(Math.min(v||0,m))+' / '+num(m)}<span class="pg" style="display:block"><i style="width:${d?100:Math.min(100,(v||0)/m*100)}%"></i></span></span></div>`;}).join('')}</div>`;
  tabs(ic('trophy',32)+L('Progression','Progress'),[
    ['p1',L('Profil','Profile'),()=>`<div class="row"><div class="lvn" style="width:64px;height:64px;font-size:28px">${l.n}</div><div style="flex:1"><b>${L('Niveau','Level')} ${l.n}</b> — ${num(l.x)} / ${num(l.m)} XP<div class="pg" style="height:14px"><i style="width:${l.x/l.m*100}%"></i></div></div></div>
      <div class="rs"><div>${ic('wave',30)}<b>${P.maxWave}</b>${L('meilleure vague','best wave')}</div><div>${ic('star',30)}<b>${num(P.maxPts)}</b>${L('meilleur score','best score')}</div><div>${ic('horde',30)}<b>${num(P.kills)}</b>${L('ennemis battus','enemies beaten')}</div><div>${ic('boss',30)}<b>${num(P.boss)}</b>${L('boss battus','bosses beaten')}</div></div>
      <div class="ch" style="grid-template-columns:repeat(5,1fr)">${E.HEROES.map(h=>`<div class="ci" style="flex-direction:column;text-align:center">${icon(h,48)}<span><b>${H[h].n()}</b><br>${num(rec(h).best||0)}</span></div>`).join('')}</div>`],
    ['p2',L('Succès','Achievements')+' 1',()=>pg(A1)],['p3',L('Succès','Achievements')+' 2',()=>pg(A2)]
  ],'p1');
}
function askTuto(){open(ic('help',34)+L('Première partie ?','First game?'),p(L('Un petit tutoriel de 2 minutes explique tout en jouant.','A short 2-minute tutorial explains everything while playing.'))+`<div class="g2"><button class="b up" data-a="p-tuto" style="justify-content:center;font-size:19px">${L('Tutoriel','Tutorial')}</button><button class="b" data-a="p-force" style="justify-content:center;font-size:19px">${L('Jouer directement','Play right away')}</button></div>`);}

/* ---------- Tutoriel ---------- */
const TU=[
  {t:()=>L('Voici ton héros, avec sa couronne. Des ennemis vont arriver de <b>tous les bords</b> pour l’attaquer !','Here is your hero, with the crown. Enemies will come from <b>all edges</b> to attack him!'),b:1},
  {t:()=>L('Pose tes <b>3 gardes gratuits</b> près de lui, sur les cases claires. La case dorée est un bon endroit.','Place your <b>3 free guards</b> near him, on the light tiles. The golden tile is a good spot.'),c:()=>g.free===0},
  {t:()=>L("Tes gardes frappent tout seuls. Chaque ennemi battu rapporte de l'argent. Attends d'avoir <b>4 €</b>…",'Your guards strike by themselves. Each enemy beaten pays money. Wait until you have <b>€4</b>…'),c:()=>g.money>=4},
  {t:()=>L('Clique sur <b>Garde</b> dans la boutique à droite, puis sur une case claire.','Click <b>Guard</b> in the shop on the right, then a light tile.'),c:()=>g.guards.length>=4},
  {t:()=>L('Maintenant <b>clique un de tes gardes</b> sur la carte et achète <b>+1 dégât</b>.','Now <b>click one of your guards</b> on the map and buy <b>+1 damage</b>.'),c:()=>g.guards.some(x=>x.up>0),in:()=>{g.money=Math.max(g.money,4);}},
  {t:()=>L('Reviens à la boutique et achète <b>+1 point / s</b> : les points, c’est ton score !','Go back to the shop and buy <b>+1 point / s</b>: points are your score!'),c:()=>g.rate>0,in:()=>{g.money=Math.max(g.money,10);}},
  {t:()=>L('Bravo ! Dernière astuce : <b>clique sur n’importe quoi</b> (un chiffre, un ennemi…) pour avoir une explication.','Well done! Last tip: <b>click anything</b> (a number, an enemy…) to get an explanation.'),b:1},
];
function bubble(){const b=$('bub');if(tuto<0||state!=='play'){b.style.display='none';return;}
  if(tuto>=TU.length){P.tuto=true;gain(50);checkA();tuto=-1;b.style.display='none';open(ic('trophy',34)+L('Tu sais jouer !','You know how to play!'),p(L('À toi de protéger ton héros pendant 15 minutes.','Now protect your hero for 15 minutes.'))+`<div class="g2"><button class="b up" data-a="p-force" style="justify-content:center;font-size:19px">${ic('play')}${L('Vraie partie','Real game')}</button><button class="b" data-a="menu" style="justify-content:center;font-size:19px">Menu</button></div>`,{lock:1});return;}
  const s=TU[tuto];if(s.in)s.in();b.style.display='flex';b.innerHTML=`<span style="flex:1">${s.t()}</span>${s.b?`<button data-a="tnext">${L('Suivant','Next')}</button>`:''}`;}

/* ---------- Menu ---------- */
function menu(){
  const l=level(),h=O.gameMode,dh=dailyHero(),ds=get('hexdefense_daily_'+today().k,{best:0}),s=get(SAVE,null),bonus=s?(s.v===2?s.bonus:s.infiniteDmgBonusPct)||0:0,w=s?(s.v===2?s.wave:s.waveNum)||0:0;
  $('lv').innerHTML=`<span class="lvn">${l.n}</span><span style="text-align:left;font-size:16px">${L('Niveau','Level')} ${l.n}<span class="xp" style="display:block"><i style="width:${l.x/l.m*100}%"></i></span></span>`;
  $('menuIn').innerHTML=`<h1>${L('Hex Défense','Hex Defense')}</h1>
   <div id="heroes">${E.HEROES.map(x=>`<button class="hb ${x===h?'on':''}" style="--hc:${H[x].c}" data-a="h-${x}">${icon(x,74)}${H[x].n()}</button>`).join('')}</div>
   <button id="hd" data-a="hinfo">${ic(H[h].s)}${H[h].short()}</button>
   <div class="pl"><button class="p p1" data-a="p-normal">${ic('play')}${L('Jouer','Play')}<small>${L('record','record')} : ${num(rec(h).best||0)}</small></button>
    <button class="p p2" data-a="p-daily">${ic('daily')}${L('Défi du jour','Daily')}<small>${H[dh].n()} · ${L('record','record')} : ${num(ds.best||0)}</small></button>
    <button class="p p3" data-a="p-infini">${ic('inf')}${L('Infini','Infinite')}<small>${s?L('vague ','wave ')+w+' · +'+dec(bonus)+' %':L('sans fin','endless')}</small></button></div>
   <div class="mn"><button class="m" data-a="p-tuto">${ic('help')}${L('Tutoriel','Tutorial')}</button><button class="m" data-a="p-train">${ic('bulb')}${L('Entraînement','Training')}</button><button class="m" data-a="succes">${ic('trophy')}${L('Progression','Progress')}</button><button class="m" data-a="rules">${ic('book')}${L('Règles','Rules')}</button><button class="m" data-a="set">${ic('gear')}${L('Réglages','Settings')}</button></div>`;
  fitMenu();
}
function fitMenu(){const m=$('menuIn');m.style.zoom='';const a=$('stage').clientHeight,b=$('stage').clientWidth,z=Math.min(1,a/(m.offsetHeight+6),b/(m.scrollWidth+6));if(z<1)m.style.zoom=z;}
function refresh(){sig='';for(const i of ['wv','st','tr','hpt','hint','ft'])$(i)._h=null;stats();panel();foot();bubble();}

/* ---------- Entrées ---------- */
function holdStart(b){hold={b,t:0,m:+b.dataset.hold,id:b.dataset.a,f:b.querySelector('.fill')};}
function holdStop(){if(hold){hold.f.style.width='0';hold=null;}}
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-a]');if(b&&e.button===0){if(b.dataset.hold){if(!paused||b.dataset.a==='quit')holdStart(b);return;}
    if(b.dataset.a==='hinfo'){open(icon(O.gameMode,52)+H[O.gameMode].n(),p(H[O.gameMode].d()));return;}doAct(b.dataset.a);return;}
  if(e.button===0&&e.target.id==='modal'&&modal&&!modal.lock){closeModal();return;}
  if(e.button===0&&e.target.id==='veil'){pause();return;}
  if(e.button===0&&e.target.id==='c'){const r=$('c').getBoundingClientRect();mouse=[e.clientX-r.left,e.clientY-r.top];tileClick(...mouse);}
});
document.addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('[data-a]');if(b)b.dataset.a==='hinfo'?open(H[O.gameMode].n(),p(H[O.gameMode].d())):doAct(b.dataset.a);}}); // au clavier
for(const x of ['pointerup','pointercancel','blur'])window.addEventListener(x,holdStop);
$('c').addEventListener('pointermove',e=>{const r=$('c').getBoundingClientRect();mouse=[e.clientX-r.left,e.clientY-r.top];});
$('c').addEventListener('pointerleave',()=>{mouse=null;});
for(const x of ['pointermove','pointerdown','wheel','keydown'])window.addEventListener(x,()=>{lastAct=performance.now();if(idle&&state==='play'){idle=false;paused=false;veil();A.duck(false);foot();}},{passive:true});
function shortcut(k){
  if(bind){if(k==='escape')bind=null;else{O[bind]=k==='delete'||k==='backspace'?'':k;bind=null;saveO();}settings('touches');return true;}
  if(k==='escape'){if(modal&&!modal.lock)closeModal();else if(mode){mode=null;panel();}else if(sel){sel=null;panel();}return true;}
  if(state!=='play'||modal)return false;
  if(k===O.pauseKey){pause();return true;}
  if(O.abandonKey&&k===O.abandonKey){const b=$('ft').querySelector('[data-a=quit]');if(b.dataset.hold){if(!hold)holdStart(b);}else doAct('quit');return true;}
  if(paused)return false;
  if(O.topBuyKey&&k===O.topBuyKey){doAct(sel&&sel.g?'up-dmg':'g-garde');return true;}
  if(O.bottomBuyKey&&k===O.bottomBuyKey){doAct(sel&&sel.g?'up-bounty':inf()?'crystal':'point');return true;}
  if(O.specialKey&&k===O.specialKey){const s={gameplay1:'swap',gameplay3:'doubler',gameplay6:'ally'}[g.heroMode];
    if(g.heroMode==='gameplay5')doAct('e+'+BASIC[Math.floor(Math.random()*3)]);else if(s){if(sel){sel=null;panel();}doAct(s);}return true;}
  const i='1234&é"\''.indexOf(k);if(i>=0&&k.length===1){if(sel&&sel.g){sel=null;panel();}doAct('g-'+Object.keys(GUARDS)[i%4]);return true;}
  return false;
}
document.addEventListener('keydown',e=>{if(e.repeat&&!hold)return;if(shortcut(e.key.toLowerCase()))e.preventDefault();});
document.addEventListener('keyup',e=>{if(O.abandonKey&&e.key.toLowerCase()===O.abandonKey)holdStop();});
document.addEventListener('mousedown',e=>{if(e.button===0)return;e.preventDefault();const k='mouse'+e.button;
  if(!shortcut(k)&&e.button===2){if(modal&&!modal.lock)closeModal();else if(mode){mode=null;panel();}}});
document.addEventListener('mouseup',e=>{if(O.abandonKey==='mouse'+e.button)holdStop();});
document.addEventListener('wheel',e=>{shortcut(e.deltaY<0?'wheelup':'wheeldown');if(O.abandonKey.startsWith('wheel'))setTimeout(holdStop,900);},{passive:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('resize',()=>{view.resize();if(state==='menu')fitMenu();else{sig='';panel();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')saveInf();});
window.addEventListener('pagehide',()=>{if(state==='play'){saveInf();saveP();}});

/* ---------- Boucle ---------- */
function frame(dt){
  if(hold){hold.t+=dt;hold.f.style.width=Math.min(100,hold.t/hold.m*100)+'%';if(hold.t>=hold.m){const i=hold.id;holdStop();doAct(i);}}
  if(state==='menu'){acc+=Math.min(.05,dt);while(acc>=1/60){acc-=1/60;g.step(1/60);}if((demoT+=dt)>.5){demoT=0;B.act(g,B.decide(g,{k:1.7}));}
    if(g.over){toMenu();return;}drain();view.render(dt,{dim:1});return;}
  const run=state==='play'&&!paused&&!modal;
  if(run){
    if((performance.now()-lastAct)/1000>90){idle=true;paused=true;veil();A.duck(true);foot();}
    const v=g.speedForced()||(fast?fastV():1);acc+=Math.min(.1,dt)*v;let n=0;while(acc>=1/60&&state==='play'&&n++<150){acc-=1/60;g.step(1/60);if(modal)break;}if(acc>1)acc=0;
    if(g.ev.length)drain();
    if(state==='play'){
      if(kind==='train'&&(advT+=dt)>.4||kind==='tuto'&&(advT+=dt)>.4){advT=0;advice=kind==='train'?B.decide(g,{k:1.7}):tuto===1?B.decide(g):null;}
      if(tuto>=0&&TU[tuto]&&TU[tuto].c&&TU[tuto].c()){tuto++;A.sfx('star');bubble();}
      if(inf()&&(saveT+=dt)>3){saveT=0;saveInf();}
      stats();panel();if(g.speedForced()||g._f){g._f=1;foot();}}
  }
  hover=mouse&&state==='play'&&!paused&&!modal?view.tileAt(...mouse):null;
  let m=mode;if(!m&&state==='play'&&g.free>0)m={k:'guard',type:'garde'};
  let av=null;if(advice&&state==='play'){if(advice.q!==undefined)av=advice;else if(advice.g)av=advice.g;else if(advice.ally)av=advice.ally;}
  view.render(run?dt:0,{hover,sel,mode:m,advice:av,dim:state!=='play'});
  $('c').style.cursor=hover&&(m||g.guardAt(hover.k))?'pointer':'default';
}
function loop(t){const dt=Math.min(.25,(t-last)/1000||0);last=t;frame(dt);requestAnimationFrame(loop);}
document.documentElement.lang=D.lang;decor();audio();toMenu();requestAnimationFrame(loop);
window.HexTest={frame,get g(){return g;},play,set(v){g=v;},act:doAct,view}; // pour les tests automatiques
})();
