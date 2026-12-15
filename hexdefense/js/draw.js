/* Hex Défense — dessin sur canvas. Tout est dessiné à la main (aucune image) et mis en cache.
   Dans les fonctions de personnages, 1 unité = 1 case. */
(function(root){'use strict';
const E=root.HexEngine,D=root.HexData,{X,Y,key,GUARDS,FOES}=E,TAU=Math.PI*2,RAD=1/Math.sqrt(3);
const INK='#1b1420';
function shade(h,k){const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+((1<<24)+(f(n>>16)<<16)+(f(n>>8&255)<<8)+f(n&255)).toString(16).slice(1);}
function hexPath(c,x,y,r){c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();}
function el(c,x,y,a,b,f,s,w,rot){c.beginPath();c.ellipse(x,y,a,b||a,rot||0,0,TAU);if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=w||.03;c.stroke();}}
function poly(c,p,f,s,w){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=w||.03;c.lineJoin='round';c.stroke();}}
function line(c,p,s,w){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();}
function grad(c,y0,y1,a,b){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function ball(c,x,y,r,col){const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.1);g.addColorStop(0,shade(col,.45));g.addColorStop(.55,col);g.addColorStop(1,shade(col,-.4));return g;}
const eyes=(c,x,y,d,r,ang)=>{for(const s of [-1,1]){el(c,x+s*d,y,r,r*1.15,'#fff',INK,.015);el(c,x+s*d+.012,y+.008,r*.55,r*.65,INK);
  if(ang)line(c,[x+s*(d+r),y-r*1.5,x+s*(d-r*.8),y-r*.75],INK,.032);}};

/* ---------- Personnages ---------- */
function robe(c,col,w){ // corps en cloche
  c.beginPath();c.moveTo(-.1,-.12);c.quadraticCurveTo(-.24,.05,-(w||.22),.24);c.quadraticCurveTo(0,.33,(w||.22),.24);c.quadraticCurveTo(.24,.05,.1,-.12);c.closePath();
  c.fillStyle=grad(c,-.1,.3,shade(col,.2),shade(col,-.35));c.fill();c.strokeStyle=INK;c.lineWidth=.028;c.stroke();}
const SP={
  garde(c){const k='#f0b03c';
    line(c,[.27,.22,.27,-.42],'#7b4a1e',.045);poly(c,[.27,-.56,.335,-.4,.205,-.4],'#e8eef6',INK,.02);
    robe(c,'#b8452f');poly(c,[-.06,-.1,.06,-.1,.09,.25,-.09,.25],shade(k,.1));
    el(c,0,-.2,.155,.15,'#ffd9b0',INK,.026);
    c.beginPath();c.arc(0,-.22,.17,Math.PI*.97,TAU+.1);c.closePath();c.fillStyle=grad(c,-.4,-.2,'#f4f8ff','#8d9bb3');c.fill();c.strokeStyle=INK;c.lineWidth=.026;c.stroke();
    poly(c,[-.025,-.36,.025,-.36,.03,-.17,-.03,-.17],'#c9d3e2',INK,.014);
    c.beginPath();c.moveTo(0,-.38);c.quadraticCurveTo(-.02,-.56,-.2,-.46);c.quadraticCurveTo(-.1,-.42,-.05,-.36);c.fillStyle='#ff5d42';c.fill();c.strokeStyle=INK;c.lineWidth=.02;c.stroke();
    eyes(c,0,-.175,.07,.03);
    c.beginPath();c.moveTo(-.34,-.06);c.lineTo(-.08,-.06);c.quadraticCurveTo(-.07,.16,-.21,.25);c.quadraticCurveTo(-.35,.16,-.34,-.06);c.closePath();c.fillStyle=grad(c,-.06,.25,'#5c9bff','#2451b5');c.fill();c.strokeStyle='#f6d27a';c.lineWidth=.03;c.stroke();
    el(c,-.21,.06,.045,.045,'#f6d27a');},
  archer(c){const k='#3f9b3a';
    robe(c,k);poly(c,[-.2,-.02,-.12,-.1,.18,.16,.12,.22],'#7b4a1e',INK,.015);
    el(c,0,-.2,.15,.15,'#ffd9b0',INK,.026);
    c.beginPath();c.moveTo(-.18,-.1);c.quadraticCurveTo(-.22,-.4,.02,-.47);c.quadraticCurveTo(.12,-.5,.2,-.43);c.quadraticCurveTo(.14,-.38,.17,-.26);c.quadraticCurveTo(.19,-.16,.17,-.1);c.quadraticCurveTo(.1,-.3,0,-.3);c.quadraticCurveTo(-.1,-.3,-.18,-.1);c.closePath();
    c.fillStyle=grad(c,-.48,-.1,shade(k,.3),shade(k,-.25));c.fill();c.strokeStyle=INK;c.lineWidth=.026;c.stroke();
    eyes(c,0,-.18,.065,.03);
    c.beginPath();c.moveTo(.2,-.34);c.quadraticCurveTo(.45,-.02,.2,.28);c.strokeStyle=INK;c.lineWidth=.07;c.lineCap='round';c.stroke();c.strokeStyle='#b5712c';c.lineWidth=.042;c.stroke();
    line(c,[.2,-.34,.2,.28],'#f5ecd5',.014);line(c,[.04,-.02,.4,-.02],'#e9d6a6',.026);poly(c,[.48,-.02,.39,-.065,.39,.025],'#e8eef6',INK,.014);},
  mage(c){const k='#8a45dd';
    line(c,[.28,.25,.28,-.28],'#6e4423',.045);const g=c.createRadialGradient(.28,-.38,.01,.28,-.38,.17);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ff9df5');g.addColorStop(1,'rgba(200,90,255,0)');el(c,.28,-.38,.17,.17,g);el(c,.28,-.38,.07,.07,'#ffd0fb',INK,.02);
    robe(c,k,.25);poly(c,[-.05,-.1,.05,-.1,.07,.27,-.07,.27],'#ffd75e');
    el(c,0,-.19,.15,.14,'#ffd9b0',INK,.026);
    c.beginPath();c.moveTo(-.12,-.13);c.quadraticCurveTo(0,-.07,.12,-.13);c.quadraticCurveTo(.08,.09,0,.12);c.quadraticCurveTo(-.08,.09,-.12,-.13);c.fillStyle='#f4f1ff';c.fill();c.strokeStyle=INK;c.lineWidth=.018;c.stroke();
    eyes(c,0,-.2,.06,.028);
    c.beginPath();c.moveTo(-.15,-.28);c.quadraticCurveTo(-.06,-.5,-.12,-.66);c.quadraticCurveTo(.12,-.52,.15,-.28);c.closePath();c.fillStyle=grad(c,-.65,-.28,shade(k,.35),shade(k,-.2));c.fill();c.strokeStyle=INK;c.lineWidth=.026;c.stroke();
    el(c,0,-.28,.25,.055,k,INK,.026);el(c,.02,-.4,.03,.03,'#ffd75e');},
  givre(c){const k='#4fb5ea';
    robe(c,k,.24);line(c,[-.14,.12,-.05,.2,.05,.12,.14,.2],'#eafaff',.03);
    c.beginPath();c.moveTo(-.2,-.08);c.quadraticCurveTo(-.24,-.46,0,-.5);c.quadraticCurveTo(.24,-.46,.2,-.08);c.quadraticCurveTo(0,.02,-.2,-.08);c.fillStyle=grad(c,-.5,0,'#e9fbff','#5fb9e6');c.fill();c.strokeStyle=INK;c.lineWidth=.026;c.stroke();
    el(c,0,-.2,.125,.135,'#23486e');for(const s of [-1,1])el(c,s*.055,-.2,.026,.034,'#aef6ff');
    line(c,[.29,.25,.29,-.22],'#cfe9f5',.04);poly(c,[.29,-.56,.37,-.38,.29,-.2,.21,-.38],grad(c,-.56,-.2,'#ffffff','#59c8ff'),INK,.022);line(c,[.29,-.52,.29,-.24],'rgba(20,90,140,.5)',.012);
    line(c,[-.31,-.02,-.31,.14],'#fff',.02);line(c,[-.38,.02,-.24,.1],'#fff',.02);line(c,[-.38,.1,-.24,.02],'#fff',.02);},
  /* ennemis */
  fast(c){const k='#35c8ee';
    c.beginPath();c.moveTo(.2,-.02);c.quadraticCurveTo(.12,-.22,-.05,-.2);c.quadraticCurveTo(-.2,-.22,-.36,-.3);c.quadraticCurveTo(-.26,-.16,-.22,-.08);c.quadraticCurveTo(-.34,-.06,-.42,.02);c.quadraticCurveTo(-.28,.06,-.2,.08);c.quadraticCurveTo(-.12,.2,.02,.17);c.quadraticCurveTo(.17,.15,.2,-.02);c.closePath();
    c.fillStyle=ball(c,.02,-.02,.24,k);c.fill();c.strokeStyle=INK;c.lineWidth=.028;c.stroke();
    eyes(c,.07,-.04,.06,.04,1);line(c,[.04,.08,.12,.07],INK,.02);},
  hp(c){const k='#f2c230';
    for(const s of [-1,1]){poly(c,[s*.13,-.22,s*.27,-.38,s*.24,-.15],'#fff4d0',INK,.022);el(c,s*.14,.24,.08,.045,shade(k,-.35),INK,.022);}
    el(c,0,0,.28,.25,ball(c,0,0,.28,k),INK,.03);el(c,0,.09,.16,.12,'rgba(255,248,214,.75)');
    eyes(c,0,-.07,.085,.04);line(c,[-.06,.05,0,.075,.06,.05],INK,.024);},
  dmg(c){const k='#ff4a3d',p=[];for(let i=0;i<18;i++){const a=i/18*TAU-Math.PI/2,r=i%2?.2:.3;p.push(Math.cos(a)*r,Math.sin(a)*r);}
    poly(c,p,ball(c,0,0,.3,k),INK,.028);eyes(c,0,-.05,.08,.042,1);
    c.beginPath();c.arc(0,.07,.09,0,Math.PI);c.closePath();c.fillStyle='#4a0d0d';c.fill();c.strokeStyle=INK;c.lineWidth=.018;c.stroke();poly(c,[-.07,.07,-.02,.07,-.045,.12],'#fff');poly(c,[.07,.07,.02,.07,.045,.12],'#fff');},
  shell(c){const k='#7d8ba6';
    for(const s of [-1,1])for(const y of [.02,.14])line(c,[s*.18,y,s*.31,y+.07],INK,.045);
    el(c,0,.02,.27,.23,ball(c,0,0,.27,k),INK,.03);
    c.beginPath();c.arc(0,-.02,.27,Math.PI,TAU);c.closePath();c.fillStyle=grad(c,-.3,0,'#c5d0e2','#66748f');c.fill();c.strokeStyle=INK;c.lineWidth=.028;c.stroke();
    line(c,[0,-.29,0,-.03],INK,.022);line(c,[-.13,-.25,-.15,-.03],'rgba(27,20,32,.5)',.018);line(c,[.13,-.25,.15,-.03],'rgba(27,20,32,.5)',.018);
    eyes(c,0,.08,.08,.036,1);},
  split(c){const k='#6fd44d';
    c.beginPath();c.moveTo(-.28,.2);c.quadraticCurveTo(-.32,-.16,-.1,-.22);c.quadraticCurveTo(0,-.12,.1,-.22);c.quadraticCurveTo(.32,-.16,.28,.2);c.quadraticCurveTo(.14,.14,.08,.22);c.quadraticCurveTo(0,.15,-.1,.22);c.quadraticCurveTo(-.18,.15,-.28,.2);c.closePath();
    c.fillStyle=ball(c,0,-.02,.3,k);c.globalAlpha=.93;c.fill();c.globalAlpha=1;c.strokeStyle=INK;c.lineWidth=.028;c.stroke();
    eyes(c,-.12,-.03,.045,.034);eyes(c,.12,-.03,.045,.034);el(c,-.12,-.14,.035,.02,'rgba(255,255,255,.7)');},
  mini(c){const k='#98ea74';c.beginPath();c.moveTo(-.16,.13);c.quadraticCurveTo(-.18,-.15,0,-.16);c.quadraticCurveTo(.18,-.15,.16,.13);c.quadraticCurveTo(0,.07,-.16,.13);c.closePath();c.fillStyle=ball(c,0,0,.17,k);c.fill();c.strokeStyle=INK;c.lineWidth=.024;c.stroke();eyes(c,0,-.02,.055,.032);},
  heal(c){const k='#ff7fbb';
    for(const s of [-1,1])el(c,s*.23,-.06,.12,.07,'rgba(255,255,255,.85)',INK,.018,s*-.5);
    el(c,0,0,.21,.22,ball(c,0,0,.22,k),INK,.028);eyes(c,0,-.05,.07,.034);
    c.fillStyle='#fff';c.fillRect(-.025,.03,.05,.14);c.fillRect(-.07,.075,.14,.05);el(c,0,-.31,.11,.035,null,'#ffe48a',.03);},
  boss(c){const k='#8a2be0';
    for(const s of [-1,1]){c.beginPath();c.moveTo(s*.2,-.3);c.quadraticCurveTo(s*.5,-.38,s*.46,-.62);c.quadraticCurveTo(s*.28,-.5,s*.08,-.42);c.closePath();c.fillStyle=grad(c,-.62,-.3,'#fff3cf','#b98b48');c.fill();c.strokeStyle=INK;c.lineWidth=.03;c.stroke();
      el(c,s*.22,.4,.13,.07,shade(k,-.5),INK,.03);el(c,s*.43,.08,.1,.15,ball(c,s*.43,.08,.15,k),INK,.03);}
    el(c,0,0,.43,.42,ball(c,0,0,.43,k),INK,.036);el(c,0,.14,.25,.22,'rgba(255,200,255,.28)');
    for(const s of [-1,1]){el(c,s*.15,-.1,.085,.075,'#fff06b',INK,.02);el(c,s*.14,-.09,.03,.05,INK);line(c,[s*.26,-.23,s*.05,-.14],INK,.045);}
    c.beginPath();c.moveTo(-.2,.1);c.quadraticCurveTo(0,.18,.2,.1);c.quadraticCurveTo(.12,.3,0,.3);c.quadraticCurveTo(-.12,.3,-.2,.1);c.fillStyle='#2a0838';c.fill();c.strokeStyle=INK;c.lineWidth=.024;c.stroke();
    for(const x of [-.12,-.04,.04,.12])poly(c,[x-.032,.128,x+.032,.128,x,.2],'#fff');},
  crystal(c){const g=c.createRadialGradient(0,-.05,.02,0,-.05,.45);g.addColorStop(0,'rgba(140,240,255,.7)');g.addColorStop(1,'rgba(140,240,255,0)');el(c,0,-.05,.45,.45,g);
    poly(c,[-.22,-.02,-.12,-.2,-.06,.24,-.16,.2],'#4cc4e6',INK,.024);poly(c,[.22,.02,.13,-.16,.06,.24,.17,.2],'#4cc4e6',INK,.024);
    poly(c,[0,-.46,.13,-.22,.08,.26,-.08,.26,-.13,-.22],grad(c,-.46,.26,'#fff','#4fd2f5'),INK,.028);line(c,[0,-.42,0,.22],'rgba(255,255,255,.8)',.02);},
  body(c){el(c,0,.02,.4,.34,ball(c,0,0,.42,'#e8894a'),INK,.03);el(c,0,.08,.2,.15,'rgba(255,226,190,.5)');line(c,[-.04,.1,.04,.1],INK,.025);}
};
function heroSprite(h){const H=D.H[h]||D.H.gameplay9;return c=>{
  const fat=h==='gameplay8'?1.25:1;c.save();c.translate(0,.02);c.scale(1.12*fat,1.12);
  c.beginPath();c.moveTo(-.13,-.14);c.quadraticCurveTo(-.34,.08,-.3,.28);c.quadraticCurveTo(0,.36,.3,.28);c.quadraticCurveTo(.34,.08,.13,-.14);c.closePath();c.fillStyle=grad(c,-.1,.3,shade(H.c2,.1),shade(H.c2,-.35));c.fill();c.strokeStyle=INK;c.lineWidth=.028;c.stroke();
  robe(c,H.c,.2);poly(c,[-.17,.06,.17,.06,.18,.11,-.18,.11],'#f6d27a',INK,.014);el(c,0,.085,.035,.035,'#fff',INK,.014);
  el(c,0,-.22,.17,.165,'#ffdcb5',INK,.028);
  c.beginPath();c.moveTo(-.18,-.17);c.quadraticCurveTo(-.2,-.42,0,-.41);c.quadraticCurveTo(.2,-.42,.18,-.17);c.quadraticCurveTo(.13,-.29,.03,-.29);c.quadraticCurveTo(-.1,-.3,-.18,-.17);c.fillStyle=H.hair;c.fill();c.strokeStyle=INK;c.lineWidth=.02;c.stroke();
  eyes(c,0,-.19,.065,.034);line(c,[-.04,-.11,0,-.095,.04,-.11],'#a3452c',.022);
  if(h==='gameplay6'){for(const s of [-1,1])line(c,[s*.17,-.24,s*.2,-.02],H.hair,.06);}
  if(h==='gameplay5')poly(c,[-.12,-.3,-.05,-.36,0,-.31,.06,-.37,.12,-.3],'#ff9a3c');
  if(h==='gameplay9')el(c,0,-.02,.16,.05,'#d6c8ff',INK,.02);
  poly(c,[-.15,-.36,-.18,-.55,-.07,-.45,0,-.6,.07,-.45,.18,-.55,.15,-.36],grad(c,-.6,-.36,'#fff0a0','#f0a91c'),INK,.026);el(c,0,-.43,.025,.025,h==='gameplay3'?'#7a2bff':'#ff3f6d');
  c.restore();};}
for(const h in D.H)SP[h]=heroSprite(h);

/* ---------- Vue ---------- */
class View{
  constructor(cv){this.cv=cv;this.c=cv.getContext('2d');this.cache=new Map();this.fx=[];this.txt=[];this.parts=[];this.amb=[];this.t=0;this.decor=0;this.hit=0;this.shake=0;this.banner=null;}
  set(g){this.g=g;this.fx=[];this.txt=[];this.parts=[];this.ground=null;this.hit=0;this.banner=null;this.tilesRef=null;}
  resize(){const r=this.cv.parentElement.getBoundingClientRect(),d=Math.min(2,root.devicePixelRatio||1);this.W=Math.max(50,r.width);this.Hh=Math.max(50,r.height);this.d=d;
    this.cv.width=Math.round(this.W*d);this.cv.height=Math.round(this.Hh*d);this.ground=null;}
  fit(){
    let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const t of this.g.tiles.values()){a=Math.min(a,t.x);b=Math.max(b,t.x);c=Math.min(c,t.y);d=Math.max(d,t.y);}
    const w=b-a+1.5,h=d-c+1.75;this.S=Math.min(this.W/w,this.Hh/h,96);this.ox=this.W/2-(a+b)/2*this.S;this.oy=this.Hh/2-((c+d)/2+.12)*this.S;this.tilesRef=this.g.tiles;
  }
  px(x,y){return [this.ox+x*this.S,this.oy+y*this.S];}
  un(px,py){return [(px-this.ox)/this.S,(py-this.oy)/this.S];}
  tileAt(px,py){const[x,y]=this.un(px,py);let b=null,bd=.6;for(const t of this.g.tiles.values()){const d=Math.hypot(t.x-x,t.y-y);if(d<bd){bd=d;b=t;}}return b;}
  foeAt(px,py){const[x,y]=this.un(px,py);let b=null,bd=1e9;for(const m of this.g.foes){const d=Math.hypot(m.x-x,m.y-y);if(d<=FOES[m.type].r+.04&&d<bd){bd=d;b=m;}}return b;}
  sprite(n){const k=n+'|'+Math.round(this.S*this.d*2);let s=this.cache.get(k);if(s)return s;
    if(this.cache.size>70)this.cache.clear();
    const q=this.S*this.d,z=Math.ceil(q*1.7);s=document.createElement('canvas');s.width=s.height=z;const c=s.getContext('2d');c.translate(z/2,z*.56);c.scale(q,q);SP[n](c);this.cache.set(k,s);return s;}
  blit(n,x,y,sc,sx,sy,flip,al){const c=this.c,s=this.sprite(n),z=s.width/this.d*(sc||1);c.save();if(al!==undefined)c.globalAlpha=al;c.translate(x,y);c.scale((flip<0?-1:1)*(sx||1),sy||1);c.drawImage(s,-z/2,-z*.56,z,z);c.restore();}
  /* Décor fixe : fond, île, cases, petits objets — dessiné une seule fois */
  drawGround(){
    const g=this.g,th=D.DECORS[this.decor],S=this.S,s=document.createElement('canvas');s.width=this.cv.width;s.height=this.cv.height;const c=s.getContext('2d');c.scale(this.d,this.d);
    const rnd=E.rngFrom(g.tiles.size*97+Math.round(S)),W=this.W,H=this.Hh;
    const bg=c.createRadialGradient(W/2,H*.42,20,W/2,H/2,Math.max(W,H)*.72);bg.addColorStop(0,th.bg[0]);bg.addColorStop(1,th.bg[1]);c.fillStyle=bg;c.fillRect(0,0,W,H);
    if(th.dark)for(let i=0;i<130;i++)el(c,rnd()*W,rnd()*H,.5+rnd()*1.3,0,`rgba(220,230,255,${.2+rnd()*.6})`);
    else for(let i=0;i<9;i++){const y=H*(.1+i*.11);c.beginPath();c.moveTo(0,y);for(let x=0;x<=W;x+=W/8)c.quadraticCurveTo(x+W/16,y+(i%2?16:-16),x+W/8,y);c.strokeStyle='rgba(255,255,255,.035)';c.lineWidth=10;c.stroke();}
    const T=[...g.tiles.values()].sort((a,b)=>a.y-b.y),R=S*RAD;
    c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=S*.6;c.shadowOffsetY=S*.35*this.d;c.fillStyle=th.side;c.beginPath();for(const t of T){const[x,y]=this.px(t.x,t.y);for(let i=0;i<6;i++){const a=i*Math.PI/3;i?c.lineTo(x+Math.cos(a)*R,y+S*.2+Math.sin(a)*R):c.moveTo(x+R,y+S*.2);}c.closePath();}c.fill();c.restore();
    for(const t of T){if(!t.edge)continue;const[x,y]=this.px(t.x,t.y),h=S*(.3+rnd()*.1);const gr=c.createLinearGradient(0,y,0,y+R+h);gr.addColorStop(0,th.side);gr.addColorStop(1,shade(th.side,-.55));
      c.beginPath();c.moveTo(x-R,y);c.lineTo(x-R/2,y+S/2);c.lineTo(x+R/2,y+S/2);c.lineTo(x+R,y);c.lineTo(x+R*.92,y+h*.7);c.lineTo(x+R/2,y+S/2+h);c.lineTo(x-R*.1,y+S/2+h*.8);c.lineTo(x-R/2,y+S/2+h*.95);c.lineTo(x-R*.94,y+h*.75);c.closePath();c.fillStyle=gr;c.fill();}
    for(const t of T){const[x,y]=this.px(t.x,t.y),col=shade(((t.q-t.r)%3+3)%3===0?th.b:th.a,(rnd()-.5)*.1);
      hexPath(c,x,y,R*1.005);c.fillStyle=shade(col,-.28);c.fill();
      hexPath(c,x,y-S*.015,R*.955);const gr=c.createLinearGradient(x,y-S/2,x,y+S/2);gr.addColorStop(0,shade(col,.16));gr.addColorStop(1,shade(col,-.08));c.fillStyle=gr;c.fill();
      c.beginPath();c.moveTo(x-R*.9,y-S*.01);c.lineTo(x-R*.46,y-S*.47);c.lineTo(x+R*.46,y-S*.47);c.lineTo(x+R*.9,y-S*.01);c.strokeStyle=th.edge;c.globalAlpha=th.dark?.75:.42;c.lineWidth=Math.max(1,S*.022);c.stroke();c.globalAlpha=1;
      if(rnd()<.42)this.prop(c,th.prop,x+(rnd()-.5)*S*.5,y+(rnd()-.4)*S*.45,S,rnd);}
    this.ground=s;
  }
  prop(c,k,x,y,S,rnd){c.save();c.translate(x,y);c.scale(S,S);c.globalAlpha=.75;const v=rnd();
    if(k==='desert'){if(v<.5){el(c,0,0,.07,.045,'#a8713a');el(c,.08,.02,.04,.028,'#8f5d2d');}else if(v<.8)for(let i=0;i<3;i++)line(c,[-.12+i*.02,i*.05,0,-.015+i*.05,.12,i*.05],'rgba(150,95,40,.45)',.014);
      else{line(c,[0,.08,0,-.12],'#4c8a4a',.065);line(c,[-.08,-.06,-.08,0,0,.02],'#4c8a4a',.04);line(c,[.08,-.09,.08,-.03,0,0],'#4c8a4a',.04);}}
    else if(k==='forest'){if(v<.6)for(let i=0;i<4;i++)line(c,[i*.04-.06,.04,i*.05-.09,-.05],'#83bd62',.018);
      else if(v<.85){line(c,[0,.05,0,-.02],'#f3e6cf',.035);c.beginPath();c.arc(0,-.02,.065,Math.PI,TAU);c.fillStyle='#e0503c';c.fill();el(c,-.02,-.05,.012,.012,'#fff');}else el(c,0,0,.08,.05,'#6d7a66');}
    else if(k==='meadow'){if(v<.45)for(let i=0;i<4;i++)line(c,[i*.04-.06,.04,i*.05-.09,-.05],'#c8ee8a',.018);
      else{const col=['#fff','#ff9bd0','#ffd34d','#a9b8ff'][Math.floor(rnd()*4)];for(let i=0;i<5;i++){const a=i/5*TAU;el(c,Math.cos(a)*.035,Math.sin(a)*.035,.024,.024,col);}el(c,0,0,.02,.02,'#ffb52e');}}
    else if(v<.5){poly(c,[0,-.1,.04,-.02,0,.05,-.04,-.02],'#7df3ff');}else line(c,[-.1,0,0,0,.05,.06],'#6a72e8',.016);
    c.restore();}
  /* Événements du moteur → effets */
  event(e){
    const p=(x,y,col,n,v)=>{if(this.parts.length<260)for(let i=0;i<n;i++){const a=Math.random()*TAU,s=(v||1.6)*(.4+Math.random());this.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-.5,l:.5,m:.5,c:col,r:.03+Math.random()*.035});}};
    switch(e.t){
      case 'shot':case 'annex':if(this.fx.length<160){const f={k:e.g||'annex',x:e.x,y:e.y,tx:e.tx,ty:e.ty,l:.2,m:.2};if(e.t==='annex'){const q=this.annexPos(e.i);[f.x,f.y]=this.un(q[0],q[1]);}if(f.k==='mage'||f.k==='garde'||f.k==='hero')f.l=f.m=.26;this.fx.push(f);}break;
      case 'kill':p(e.x,e.y,(D.F[e.type]||D.F.hp).c,e.type==='boss'?34:7,e.type==='boss'?3:1.6);if(e.type==='boss')this.shake=.3;if(this.txt.length<16)this.txt.push({x:e.x,y:e.y-.2,s:'+'+e.v,l:.8,c:'#ffe27a'});break;
      case 'block':p(e.x,e.y,'#dfe8f7',3);break;
      case 'bite':if(this.fx.length<160)this.fx.push({k:'bite',x:e.x,y:e.y,tx:e.tx,ty:e.ty,l:.22,m:.22});if(e.hero)this.hit=.3;break;
      case 'heal':this.fx.push({k:'heal',x:e.x,y:e.y,l:.6,m:.6});break;
      case 'place':p(X(e.q),Y(e.q,e.r)+.2,'#fff3cf',10,1.3);break;
      case 'star':case 'spark':p(X(e.q),Y(e.q,e.r),'#ffd75e',16,2);this.fx.push({k:'ring',x:X(e.q),y:Y(e.q,e.r),l:.5,m:.5,c:'#ffd75e'});break;
      case 'swap':for(const[q,r]of [e.a,e.b]){this.fx.push({k:'ring',x:X(q),y:Y(q,r),l:.5,m:.5,c:'#8fc0ff'});p(X(q),Y(q,r),'#8fc0ff',10);}break;
      case 'converge':this.fx.push({k:'ring',x:X(e.q),y:Y(e.q,e.r),l:.8,m:.8,c:'#ff8ae2',big:1});break;
      case 'grow':case 'lost':p(X(e.q),Y(e.q,e.r),e.t==='grow'?'#e8894a':'#ff6b6b',16,2);break;
      case 'wave':this.banner={n:e.n,boss:e.boss,l:1.7};break;
    }}
  annexPos(i){const R=this.S*.42;return [26+R+(i%3)*R*1.75,this.Hh-30-R*2.6+(i/3|0)*R*1.9+(i%3===1?R*.55:0)];}
  /* o : {hover, sel, mode:{k,type}, advice, dim} */
  render(dt,o){
    const g=this.g,c=this.c,d=this.d;if(!g)return;o=o||{};
    if(this.tilesRef!==g.tiles||!this.ground){if(this.tilesRef&&this.tilesRef!==g.tiles){this.banner=null;this.fx=[];this.parts=[];this.txt=[];this.hit=0;}this.fit();this.drawGround();}
    this.t+=dt;const t=this.t,S=this.S,th=D.DECORS[this.decor],R=S*RAD;
    c.setTransform(1,0,0,1,0,0);let sx=0,sy=0;if(this.shake>0){this.shake-=dt;sx=(Math.random()-.5)*S*.08*d;sy=(Math.random()-.5)*S*.08*d;}
    c.drawImage(this.ground,sx,sy);c.setTransform(d,0,0,d,sx,sy);
    const tile=(k,fill,al,st)=>{const q=g.tiles.get(k);if(!q)return;const[x,y]=this.px(q.x,q.y);hexPath(c,x,y-S*.015,R*.94);c.globalAlpha=al;if(fill){c.fillStyle=fill;c.fill();}if(st){c.strokeStyle=st;c.lineWidth=S*.045;c.stroke();}c.globalAlpha=1;};
    for(const k of g.boost)tile(k,'#ffd23c',.5);
    if(g.spell)for(const k of g.spell.tiles)tile(k,g.spell.type==='gold'?'#ffe04a':'#a04dff',.45+.15*Math.sin(t*4),g.spell.type==='gold'?'#fff2a0':'#d9b0ff');
    if(g.nextGrow)tile(key(g.nextGrow.q,g.nextGrow.r),null,.5+.3*Math.sin(t*3),'#ff9d5c');
    const M=o.mode;
    if(M&&!o.dim){
      const free=k=>M.k==='guard'||M.k==='ally'||M.k==='crystal'?g.canPlace(...k.split(',').map(Number)):M.k==='hero'?!g.tiles.get(k).edge&&!this.occ.has(k):true;
      if(M.k==='hero')this.occ=g.occ();
      for(const k of g.tiles.keys()){if(free(k))tile(k,'#ffffff',.1+.05*Math.sin(t*3.5));else if(M.k!=='swap'&&M.k!=='spell'&&M.k!=='conv')tile(k,'#000',.34);}
      const h=o.hover;
      if(h){const ok=free(h.k);
        if(M.k==='spell')for(const k of g.zone(h.q,h.r))tile(k,M.type==='gold'?'#ffe04a':'#a04dff',.6);
        else tile(h.k,ok?'#baff8a':'#ff5a4a',.45,ok?'#eaffd0':'#ffb0a6');
        if(ok&&M.k==='guard'){this.circle(h.x,h.y,GUARDS[M.type].range+E.REACH,D.G[M.type].c);const[x,y]=this.px(h.x,h.y);this.blit(M.type,x,y,1,1,1,1,.75);}}
      if(M.first)tile(M.first.k,'#8fc0ff',.6,'#fff');
    }else if(o.hover&&!o.dim)tile(o.hover.k,'#fff',.14);
    if(o.advice){const k=o.advice.k||key(o.advice.q,o.advice.r);tile(k,'#ffd75e',.35+.2*Math.sin(t*5),'#fff2b0');}
    if(o.sel&&o.sel.g&&g.guards.includes(o.sel.g)){const[x,y]=g.gpos(o.sel.g);tile(key(o.sel.g.q,o.sel.g.r),'#fff',.25,'#fff');this.circle(x,y,g.reach(o.sel.g),D.G[o.sel.g.type].c);}
    else if(o.sel&&o.sel.ally)tile(key(o.sel.ally.q,o.sel.ally.r),'#fff',.25,'#fff');
    /* personnages, du fond vers l'avant */
    const L=[];const HX=X(g.hero.q),HY=Y(g.hero.q,g.hero.r);
    for(const b of g.body)L.push([Y(b.q,b.r)-.4,0,b]);
    L.push([HY,1]);for(const a of g.allies)L.push([Y(a.q,a.r),2,a]);for(const a of g.crystalEnts)L.push([Y(a.q,a.r),3,a]);
    for(const q of g.guards){const p=g.gpos(q);L.push([p[1],4,q,p]);}
    const ghost=g.has('invisibleEnemies');if(!ghost)for(const m of g.foes)L.push([m.y,5,m]);
    L.sort((a,b)=>a[0]-b[0]);
    for(const[,k,e,p]of L){
      if(k===0){const[x,y]=this.px(X(e.q),Y(e.q,e.r));this.blit('body',x,y,1,1+.02*Math.sin(t*2+e.q),1-.02*Math.sin(t*2+e.q));}
      else if(k===1){const[x,y]=this.px(HX,HY);this.sh(x,y,.3);const b=Math.sin(t*2.4)*.02;
        const gl=c.createRadialGradient(x,y,S*.1,x,y,S*.6);gl.addColorStop(0,(D.H[g.heroMode]||D.H.gameplay9).c+'99');gl.addColorStop(1,(D.H[g.heroMode]||D.H.gameplay9).c+'00');c.fillStyle=gl;c.fillRect(x-S*.6,y-S*.6,S*1.2,S*1.2);
        this.blit(g.heroMode,x,y,1.06,1-b,1+b);if(this.hit>0){c.globalAlpha=this.hit*1.6;el(c,x,y-S*.1,S*.36,S*.4,'#ff2b2b');c.globalAlpha=1;}
        this.bar(x,y+S*.43,S*.72,g.hero.hp/g.hero.maxhp,'#ff5566',S*.085);}
      else if(k===2){const[x,y]=this.px(X(e.q),Y(e.q,e.r));this.sh(x,y,.26);const s=.82;this.blit('gameplay6',x,y,s,1,1+Math.sin(t*2.6+e.q)*.02);this.bar(x,y+S*.4,S*.55,e.hp/e.maxhp,'#39e0bb',S*.07);}
      else if(k===3){const[x,y]=this.px(X(e.q),Y(e.q,e.r));this.sh(x,y,.22);this.blit('crystal',x,y+Math.sin(t*2+e.q)*S*.03,1);this.bar(x,y+S*.4,S*.55,e.hp/e.maxhp,'#6fe9ff',S*.07);}
      else if(k===4){const[x,y]=this.px(p[0],p[1]),n=e.born===g.time?0:1,ag=Math.min(1,(e.vis=(e.vis||0)+dt)/.22),pop=1.12*(ag<1?.4+.75*ag-.15*ag*ag:1),r=e.shot>0?e.shot/.22:0;
        if(e.boosted&&n){c.globalAlpha=.5;el(c,x,y+S*.2,S*.36,S*.18,'#ffe04a');c.globalAlpha=1;}
        this.sh(x,y,.27);el(c,x,y+S*.24,S*.27,S*.12,null,D.G[e.type].c,S*.035);
        this.blit(e.type,x+(e.face||1)*r*S*.05,y-r*S*.03,pop,1+r*.05,1-r*.04+Math.sin(t*2+e.id)*.012,e.face||1);
        this.badge(x,y+S*.36,e,g);}
      else{const[x,y]=this.px(e.x,e.y),f=FOES[e.type],b=Math.abs(Math.sin(e.age*f.spd*6+e.id)),u=e.lunge>0?e.lunge*.6:0,in_=Math.min(1,e.age/.35);
        this.sh(x,y+(f.r-.22)*S,f.r*.95);
        this.blit(e.type,x+e.face*u*S,y-b*S*.05,in_,1+b*.03,1-b*.04,e.face);
        if(e.slow>0){c.globalAlpha=.4;el(c,x,y,S*f.r,S*f.r,'#8fe6ff');c.globalAlpha=1;}
        if(e.flash>0){c.globalAlpha=.55;el(c,x,y,S*f.r*.95,S*f.r*.95,'#fff');c.globalAlpha=1;}
        if(e.shield>0&&in_===1)for(let i=0;i<e.shield;i++){c.beginPath();c.arc(x,y,S*(f.r+.06+i*.05),-Math.PI*.8,-Math.PI*.2);c.strokeStyle='#e7f0ff';c.lineWidth=S*.03;c.stroke();}
        if(e.hp<e.maxhp||e.type==='boss')this.bar(x,y-S*(f.r+.14+(e.type==='boss'?.2:0)),S*(e.type==='boss'?.95:.42),e.hp/e.maxhp,e.type==='boss'?'#c66bff':'#7be35b',S*(e.type==='boss'?.085:.06));}
    }
    if(g.has('sideGarrison'))for(let i=0;i<6;i++){const[x,y]=this.annexPos(i);hexPath(c,x,y,S*.42);c.fillStyle=shade(th.a,-.1);c.fill();c.strokeStyle=shade(th.a,-.5);c.lineWidth=2;c.stroke();if(g.annex[i])this.blit('garde',x,y,.72);}
    this.effects(dt);
    if(this.hit>0){this.hit-=dt;const v=c.createRadialGradient(this.W/2,this.Hh/2,Math.min(this.W,this.Hh)*.42,this.W/2,this.Hh/2,Math.max(this.W,this.Hh)*.62);v.addColorStop(0,'rgba(255,30,40,0)');v.addColorStop(1,`rgba(255,30,40,${Math.max(0,this.hit)*.9})`);c.fillStyle=v;c.fillRect(0,0,this.W,this.Hh);}
    if(this.banner&&!o.dim){const b=this.banner;b.l-=dt;if(b.l<=0)this.banner=null;else{const a=Math.min(1,b.l/.4,(1.7-b.l)/.2);c.globalAlpha=Math.max(0,a);c.textAlign='center';c.textBaseline='middle';
      const s=D.L('Vague ','Wave ')+b.n+(b.boss?' — BOSS !':'');c.font=`900 ${Math.round(Math.min(46,this.W*.06))}px "Trebuchet MS",sans-serif`;c.lineWidth=8;c.lineJoin='round';c.strokeStyle='rgba(20,12,26,.85)';const y=Math.max(40,this.Hh*.09);c.strokeText(s,this.W/2,y);c.fillStyle=b.boss?'#e0a3ff':'#fff5d6';c.fillText(s,this.W/2,y);c.globalAlpha=1;}}
  }
  sh(x,y,r){const c=this.c,S=this.S;c.globalAlpha=.28;el(c,x,y+S*.25,S*r,S*r*.42,'#000');c.globalAlpha=1;}
  circle(x,y,r,col){const c=this.c,[a,b]=this.px(x,y);c.beginPath();c.arc(a,b,r*this.S,0,TAU);c.globalAlpha=.13;c.fillStyle=col;c.fill();c.globalAlpha=.95;c.strokeStyle=col;c.lineWidth=2.5;c.setLineDash([9,6]);c.lineDashOffset=-this.t*18;c.stroke();c.setLineDash([]);c.globalAlpha=1;}
  bar(x,y,w,v,col,h){const c=this.c;h=Math.max(4,h);v=Math.max(0,Math.min(1,v));c.fillStyle='rgba(20,12,26,.85)';c.beginPath();c.roundRect(x-w/2-1.5,y-h/2-1.5,w+3,h+3,h);c.fill();if(v>.01){c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,Math.max(h*.7,w*v),h,h/2);c.fill();}}
  badge(x,y,e,g){const c=this.c,S=this.S,s=String(e.dmg),f=Math.max(16,S*.21),n=g.stars(e);c.font=`900 ${f}px "Trebuchet MS",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=f*.28;c.strokeStyle='rgba(20,12,26,.9)';c.strokeText(s,x,y);c.fillStyle='#fff';c.fillText(s,x,y);
    if(n){const r=S*.065,w=r*2.1;for(let i=0;i<n;i++)this.star(x+(i-(n-1)/2)*w,y-S*.95,r);}}
  star(x,y,r){const p=[];for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,q=i%2?r*.5:r*1.15;p.push(x+Math.cos(a)*q,y+Math.sin(a)*q);}poly(this.c,p,'#ffd75e','#5a3200',Math.max(1,r*.28));}
  effects(dt){
    const c=this.c,S=this.S;
    for(const f of this.fx){f.l-=dt;const v=1-Math.max(0,f.l/f.m),[x,y]=this.px(f.x,f.y),[a,b]=f.tx!==undefined?this.px(f.tx,f.ty):[x,y],an=Math.atan2(b-y,a-x),e=Math.min(1,v*1.8),mx=x+(a-x)*e,my=y+(b-y)*e;
      if(f.k==='garde'||f.k==='hero'){c.globalAlpha=1-v;c.beginPath();c.arc(a,b,S*.26,an-1.5+v*2.2,an-.1+v*2.2);c.strokeStyle=f.k==='hero'?'#fff3a8':'#fff';c.lineWidth=S*.09*(1-v)+1;c.lineCap='round';c.stroke();}
      else if(f.k==='archer'||f.k==='annex'){if(e<1){c.save();c.translate(mx,my);c.rotate(an);line(c,[-S*.16,0,S*.1,0],'#5a3a18',S*.05);line(c,[-S*.16,0,S*.1,0],'#f3e2b0',S*.028);poly(c,[S*.2,0,S*.08,-S*.05,S*.08,S*.05],'#fff');c.restore();}}
      else if(f.k==='mage'){if(e<1){el(c,mx,my,S*.12,S*.12,'#ff9df5');el(c,mx,my,S*.06,S*.06,'#fff');}else{const q=(v-.55)/.45;c.globalAlpha=.7*(1-q);el(c,a,b,S*GUARDS.mage.splash*(.4+.6*q),0,'rgba(214,110,255,.55)','#ffc4fa',S*.05);}}
      else if(f.k==='givre'){if(e<1){c.save();c.translate(mx,my);c.rotate(an);poly(c,[S*.18,0,0,-S*.06,-S*.12,0,0,S*.06],'#dff8ff','#3aa4d8',1.5);c.restore();}else{c.globalAlpha=1-v;el(c,a,b,S*.25,0,null,'#bff2ff',S*.05);}}
      else if(f.k==='bite'){c.globalAlpha=1-v;for(const s of [-1,0,1])line(c,[a+s*S*.1-S*.07,b-S*.16+v*S*.1,a+s*S*.1+S*.05,b+S*.1],'#ff4848',S*.035);}
      else if(f.k==='heal'){c.globalAlpha=(1-v)*.6;el(c,x,y,S*1.5*v,0,null,'#ff9fd0',S*.05);}
      else if(f.k==='ring'){c.globalAlpha=1-v;el(c,x,y,S*(f.big?1.8:.75)*(f.big?1-v:v)+1,0,null,f.c,S*.07);}
      c.globalAlpha=1;}
    this.fx=this.fx.filter(f=>f.l>0);
    for(const p of this.parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=4*dt;const[x,y]=this.px(p.x,p.y);c.globalAlpha=Math.max(0,p.l/p.m);el(c,x,y,S*p.r,0,p.c);}c.globalAlpha=1;this.parts=this.parts.filter(p=>p.l>0);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const fs=Math.max(16,S*.24);c.font=`900 ${fs}px "Trebuchet MS",sans-serif`;
    for(const q of this.txt){q.l-=dt;q.y-=dt*.6;const[x,y]=this.px(q.x,q.y);c.globalAlpha=Math.max(0,Math.min(1,q.l*2.5));c.lineWidth=4;c.strokeStyle='rgba(50,25,0,.85)';c.strokeText(q.s,x,y);c.fillStyle=q.c;c.fillText(q.s,x,y);}c.globalAlpha=1;this.txt=this.txt.filter(q=>q.l>0);
    const th=D.DECORS[this.decor];while(this.amb.length<16)this.amb.push({x:Math.random(),y:Math.random(),s:.4+Math.random(),p:Math.random()*6});
    for(const a of this.amb){a.x+=dt*(th.prop==='desert'?.05:.014)*a.s;a.y+=dt*(th.prop==='forest'||th.prop==='meadow'?.02:-.006)*a.s;if(a.x>1.02)a.x=-.02;if(a.y>1.02)a.y=-.02;if(a.y<-.02)a.y=1.02;
      c.globalAlpha=.35+.2*Math.sin(this.t*2+a.p);const x=a.x*this.W,y=a.y*this.Hh+Math.sin(this.t+a.p)*8;th.dark?el(c,x,y,1.8*a.s+.6,0,'#9df3ff'):el(c,x,y,3.6*a.s,2*a.s,th.prop==='forest'?'#b9d86a':th.prop==='meadow'?'#ffd9ec':'#ffe3b0',null,0,this.t*a.s+a.p);}c.globalAlpha=1;
  }
}
/* Petite image d'un personnage pour l'interface */
const icons=new Map();
function icon(n,px){const k=n+px;if(icons.has(k))return icons.get(k);const s=document.createElement('canvas'),z=px*2;s.width=s.height=z;const c=s.getContext('2d'),big=n==='boss';c.translate(z/2,z*(D.F[n]?.52:.57));const q=z*(big?.82:D.F[n]?1.35:1.02);c.scale(q,q);SP[n](c);const u=`<img class="spr" width="${px}" height="${px}" src="${s.toDataURL()}" alt="">`;icons.set(k,u);return u;}
root.HexDraw={View,icon};
})(window);
