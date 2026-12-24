/* Hex Défense — sons et musique (tout est synthétisé).
   Musique : 3 pistes, fondu enchaîné de 3 s à puissance constante, chaque piste reprend où elle en était.
   Fenêtre quittée : le son baisse puis le moteur audio est mis en veille, plus rien ne peut jouer. */
(function(root){'use strict';
let ctx=null,out,sfxG,musG,lead=0,timer=null,on=false,track=-1,theme='desert',sfxV=.35,musV=.25,duck=1,piece=0;
const FADE=3,buses=[];
const TH={desert:{root:196,cut:1500},forest:{root:174.6,cut:1100},characters:{root:220,cut:2000},epure:{root:146.8,cut:1300}};
const PROG=[[[0,7,12,16],[-3,4,9,12],[5,9,12,17],[-5,2,7,11]],[[0,7,12,15],[-4,3,8,12],[3,7,10,15],[-2,5,10,14]]];
function init(){
  if(ctx)return true;const C=root.AudioContext||root.webkitAudioContext;if(!C)return false;
  try{ctx=new C();}catch(e){return false;}
  out=ctx.createDynamicsCompressor();out.connect(ctx.destination);
  sfxG=ctx.createGain();sfxG.gain.value=sfxV;sfxG.connect(out);
  musG=ctx.createGain();musG.gain.value=0;musG.connect(out);
  for(let i=0;i<3;i++){const g=ctx.createGain();g.gain.value=0;g.connect(musG);buses.push({g,t:0,step:0});}
  return true;
}
function ramp(p,v,s){const n=ctx.currentTime;p.cancelScheduledValues(n);p.setValueAtTime(p.value,n);p.linearRampToValueAtTime(v,n+s);}
function cross(p,up){const n=ctx.currentTime,a=p.value,c=new Float32Array(33);for(let i=0;i<33;i++){const x=i/32*Math.PI/2;c[i]=up?Math.max(a,Math.sin(x)):a*Math.cos(x);}
  p.cancelScheduledValues(n);try{p.setValueCurveAtTime(c,n,FADE);}catch(e){p.value=up?1:0;}}
function note(bus,f,t,d,type,v,cut,att){
  const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.value=cut;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setTargetAtTime(0,t+Math.max(att,d*.45),d*.22);
  o.connect(l);l.connect(g);g.connect(bus);o.start(t);o.stop(t+d*1.6);
}
const hz=(s)=>TH[theme].root*Math.pow(2,s/12);
/* Une mesure de la piste i, à l'instant t ; renvoie sa durée */
function bar(i,t,step){
  const ch=PROG[piece%2][step%4],b=buses[i].g,cut=TH[theme].cut;
  if(i===0){ch.forEach((s,k)=>note(b,hz(s),t+k*.12,7.5,k?'sine':'triangle',.085,cut*.7,2.2));
    if(step%2)note(b,hz(ch[(step>>1)%4]+12),t+3,4,'sine',.05,cut,.6);return 6;}
  if(i===1){const P=[0,2,1,3,2,1,3,2];P.forEach((k,n)=>note(b,hz(ch[k]+(n>4?12:0)),t+n*.5,1.5,'triangle',.075,cut,.03));
    note(b,hz(ch[0]-12),t,4,'sine',.1,cut*.5,.3);return 4;}
  ch.forEach((s,k)=>{if((step*3+k)%5)note(b,hz(s+12),t+k*1.15+(k%2)*.1,3.4,'sine',.07,4000,.02);});
  note(b,hz(ch[0]-12),t,6,'sine',.08,cut*.4,1.5);return 5;
}
function tick(){
  if(!on||!ctx)return;const n=ctx.currentTime;
  buses.forEach((b,i)=>{const live=i===track||b.until>n;if(!live)return;if(b.t<n)b.t=n+.05;while(b.t<n+1.2)b.t+=bar(i,b.t,b.step++);});
}
const A={
  set(o){if(o.sfx!==undefined){sfxV=o.sfx*o.sfx*.9;if(ctx)ramp(sfxG.gain,sfxV,.1);}
    if(o.mus!==undefined){musV=o.mus*o.mus*.9;if(ctx&&on)ramp(musG.gain,musV*duck,.3);}
    if(o.theme)theme=o.theme;
    if(o.track!==undefined&&o.track!==track){const old=track;track=o.track;if(ctx&&on){if(old>=0){cross(buses[old].g.gain,false);buses[old].until=ctx.currentTime+FADE;}cross(buses[track].g.gain,true);tick();}}},
  start(){ // à appeler après un clic
    if(on||document.hidden||!init())return;on=true;ctx.resume();ramp(sfxG.gain,sfxV,.3);ramp(musG.gain,musV*duck,FADE);
    buses.forEach((b,i)=>{b.g.gain.cancelScheduledValues(0);b.g.gain.value=i===track?1:0;});tick();clearInterval(timer);timer=setInterval(tick,400);},
  stop(){ // fenêtre quittée : silence complet, la piste reprendra au même endroit
    if(!ctx||!on)return;on=false;clearInterval(timer);ramp(musG.gain,0,.25);ramp(sfxG.gain,0,.2);
    setTimeout(()=>{if(!on){ctx.suspend();sfxG.gain.cancelScheduledValues(0);sfxG.gain.value=sfxV;}},300);},
  duck(v){duck=v?.35:1;if(ctx&&on)ramp(musG.gain,musV*duck,1.2);},
  piece(n){piece=n;},
  sfx(k){
    if(!on||sfxV<=0||!ctx)return;const t=ctx.currentTime,p=(f,w,d,v,ty,c)=>note(sfxG,f,t+w,d,ty||'sine',v,c||3000,.008);
    switch(k){
      case 'place':p(220,0,.16,.3,'triangle');p(330,.05,.2,.2);break;
      case 'buy':p(523,0,.14,.2);p(784,.06,.2,.16);break;
      case 'no':p(170,0,.16,.2,'triangle',800);break;
      case 'ui':p(440,0,.07,.1);break;
      case 'star':[523,659,784,1047].forEach((f,i)=>p(f,i*.07,.35,.16));break;
      case 'wave':p(392,0,.4,.13,'triangle');p(587,.12,.5,.11,'triangle');break;
      case 'boss':p(98,0,1.1,.4,'triangle',500);p(147,.18,1.2,.28,'triangle',500);break;
      case 'power':p(330,0,.3,.18,'triangle');p(495,.08,.4,.16);p(660,.16,.5,.12);break;
      case 'lose':p(294,0,.7,.18,'triangle',900);p(247,.25,.8,.18,'triangle',900);p(196,.5,1.2,.2,'triangle',900);break;
      case 'win':[392,494,587,784].forEach((f,i)=>p(f,i*.13,.8,.16,'triangle'));break;
    }}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)A.stop();else A.start2();});
root.addEventListener('blur',()=>A.stop());root.addEventListener('pagehide',()=>A.stop());
root.addEventListener('focus',()=>A.start2());
let allowed=false;A.start2=()=>{if(allowed&&document.hasFocus())A.start();};
['pointerdown','keydown'].forEach(e=>root.addEventListener(e,()=>{allowed=true;A.start2();},true));
root.HexAudio=A;
})(window);
