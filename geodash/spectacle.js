// GeoDash — moteur « Spectacle » : décors, murs et lumières calculés par la carte graphique (WebGL2).
// Purement visuel : ne lit que la grille des murs et la position de la caméra, ne change jamais le jeu.
// Étapes : décor de chaque acte → murs → image 2D du jeu (piques, joueur…) → lumière (bloom) → finition.
(function(){
"use strict";
const COMMUN = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uS, uBeat, uProg; uniform vec3 uA, uB, uC;
uniform vec4 uV; uniform vec2 uX, uSo; /* vue en cases ; début et fin de l'acte ; astre du décor */
uniform sampler2D uN; out vec4 o;
#define TAU 6.2831853
float n(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return textureLod(uN,(i+f+.5)/256.,0.).r; }
vec4 h4(vec2 c){ return textureLod(uN,(floor(c)+.5)/256.,0.); }
// passage déchiré entre deux mondes : distance à la déchirure, négative si on est de l'autre côté
float dech(float y,float X){ return X+(n(vec2(y*.8+X*3.1,uT*.22))-.5)*2.2+(abs(fract(y*1.1+n(vec2(y*2.,X))*1.5)-.5)-.25)*.9+(n(vec2(y*6.+X,uT*1.1))-.5)*.35; }
float couture(vec2 w){ return min(w.x-dech(w.y,uX.x),dech(w.y,uX.y)-w.x); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
const mat2 M=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p=M*p+17.3; a*=.5; } return v; }
float fbm3(vec2 p){ float v=0.,a=.57; for(int i=0;i<3;i++){ v+=a*n(p); p=M*p+9.1; a*=.5; } return v; }
// étoiles nettes, certaines avec une croix de lumière
vec3 etoiles(vec2 p,float k,float dens){
  vec3 c=vec3(0.); vec2 g=p*k, id=floor(g), f=fract(g)-.5; vec4 h=h4(id);
  if(h.x<dens){ vec2 d=f-(h.yz-.5)*.6; float r=length(d), tw=.6+.4*sin(uT*(1.+h.w*3.)+h.y*40.);
    c+=mix(vec3(1.),mix(uA,uB,h.w),.5)*tw*(.0012/(r*r+.0009))*smoothstep(.2,0.,r);
    if(h.w>.8) c+=uA*tw*.5*(smoothstep(.3,0.,abs(d.y))*smoothstep(.012,0.,abs(d.x))+smoothstep(.3,0.,abs(d.x))*smoothstep(.012,0.,abs(d.y))); }
  return c;
}
// silhouettes de relief éclairées par l'arrière
void relief(inout vec3 c,vec2 p,float par,float ech,float base,float amp,vec3 col,vec3 bord,float g){
  float x=p.x*ech+uS*par*ech+g*13.; float h=base+amp*(fbm(vec2(x,g))-.5+.35*abs(fract(n(vec2(x*.7,g+3.))*3.)-.5));
  float d=h-p.y; float m=smoothstep(0.,.004,d);
  c=mix(c,col*(1.-.6*smoothstep(0.,.3,d)),m); c+=bord*m*exp(-max(d,0.)*90.)*.8;
}
// temple en ruine : colonnes et architraves
float temple(vec2 p,float par,float pas,float g){
  float x=p.x+uS*par; float id=floor(x/pas); vec4 h=h4(vec2(id,g)); float fx=(fract(x/pas)-.5)*pas;
  float ht=-.30+h.x*.42; float w=pas*.11;
  float col=step(abs(fx),w*(1.+.12*smoothstep(-.4,ht,p.y)))*step(p.y,ht+.012*n(vec2(x*60.,g)));
  float chap=step(abs(fx),w*1.7)*step(abs(p.y-ht+.018),.016);
  vec4 h2=h4(vec2(id+1.,g)); float lin=step(.45,h.y)*step(abs(p.y-min(ht,-.30+h2.x*.42)-.02),.02)*step(-w,fx);
  return max(max(col,chap),lin);
}
`;
// chaque décor : vec3 scene(vec2 p) ; p.y de -0.5 (bas) à 0.5 (haut), p.x centré ; uA/uB/uC = couleurs réglables
const SCENES = {
couronne:`
vec3 ciel(vec2 p){
  vec2 c=uSo, q=p-c; float r=length(q); vec2 d=q/max(r,1e-4); float R=(.15+.05*uProg)*(1.+.015*uBeat);
  vec3 col=mix(uB*.55,uC*.5,smoothstep(-.35,.5,p.y));
  float cl=fbm(vec2(p.x*1.7+uS*.05+uT*.015,p.y*4.2)); col+=mix(uB,uA,.35)*pow(cl,3.)*1.1*exp(-r*1.3);
  col+=etoiles(p+vec2(uS*.015,0.),16.,.35)*(1.-cl);
  float k=R/max(r,R);
  float lent=fbm(d*2.2+vec2(uT*.03,-r*1.5)), fin=fbm(d*9.+vec2(-r*1.1,uT*.05)), aig=n(d*26.+vec2(uT*.06,0.));
  float cor=pow(k,1.7)*(.10+2.3*lent*lent*lent+3.3*pow(fin,4.))+pow(k,3.5)*(.5+.9*aig);
  col+=mix(uB*1.1,uA,smoothstep(.15,.8,k))*cor*(1.15+.35*uBeat);
  col+=vec3(1.,.96,.9)*(pow(k,16.)*1.6);
  float ray=pow(n(d*7.+uT*.02),3.)*pow(n(d*17.-uT*.03),1.5); col+=uA*ray*1.5*exp(-r*1.1);
  col=mix(col,vec3(.006,.002,.012)+uB*.02*fbm3(q*16.),smoothstep(R+.0025,R-.0015,r));
  col+=vec3(1.,.93,.82)*.0016/(abs(r-R)+.0016)*.9*smoothstep(.02,0.,abs(r-R));
  float ad=2.9-1.6*uProg; vec2 dp=q-R*vec2(cos(ad),sin(ad)); float dd=length(dp);
  col+=vec3(1.,.95,.85)*(.0011+.0007*uBeat)/(dd*dd+.00045)*.8;
  col+=uA*.0035/(abs(dp.y)+.003)*exp(-abs(dp.x)*4.5)*.55;
  return col;
}
vec3 scene(vec2 p){
  float hor=-.235; vec3 c;
  if(p.y<hor){ float z=(hor-p.y); float w=(n(vec2(p.x*1.75/(z+.06)+uS*.6,log(z+.02)*26.+uT*1.3))-.5)+.5*(n(vec2(p.x*22.+uS*2.,z*190.-uT*2.))-.5);
    c=ciel(vec2(p.x+w*.06*(z*4.+.3),2.*hor-p.y+w*.03))*(.42-.4*z)+uB*.03; c+=uA*pow(max(0.,w+.1),3.)*exp(-abs(p.x-uSo.x)*3.)*.4; }
  else { c=ciel(p); relief(c,p,.03,1.4,-.12,.26,uC*.85+uB*.10,uA*.35,1.); relief(c,p,.07,2.1,-.19,.17,uC*.6,uA*.25,2.); }
  float t1=temple(p,.16,.26,5.); c=mix(c,uC*.30+uB*.02,t1);
  return c;
}`,
tempete:`
vec3 scene(vec2 p){
  vec2 c=uSo-vec2(0.,1.42); vec2 q=p-c; float r=length(q), R=1.42, a=atan(q.x,q.y); float h=r-R;
  vec3 col=mix(uC*.75,uB*.30,smoothstep(.75,-.1,h));
  float br=fbm(vec2(a*4.5+uS*.09,h*3.3-uT*.07)); col+=uB*pow(br,3.)*1.4*exp(-max(h,0.)*1.6);
  if(h<0.){
    vec2 s=vec2(a*R*3.2+uS*.14,q.y*2.6); vec2 w=vec2(fbm(s+uT*.07),fbm(s+5.2-uT*.06));
    float f=fbm(s*1.6+w*2.4+vec2(0.,uT*.05)); float vein=pow(1.-abs(2.*f-1.),5.);
    float gran=n(s*9.+w*3.); vec3 s0=mix(uB*.35,uA*.95,smoothstep(.25,.75,f)); s0+=uA*vein*.8+vec3(1.,.95,.8)*pow(vein,3.)*.6; s0*=.65+.5*gran;
    float tache=smoothstep(.33,.2,fbm3(s*.7+8.)); s0*=1.-.85*tache;
    col=s0*(.45+.35*smoothstep(-.45,0.,h)); col+=uA*exp(h*26.)*1.2;
  } else {
    float ca=a*24.+uS*.25; float fl=fbm(vec2(ca,h*6.-uT*.35)); float ht=.04+.20*pow(n(vec2(ca*.33,uT*.07)),2.5);
    col+=mix(uB,uA,smoothstep(ht,0.,h))*pow(max(0.,1.-h/(ht+.03)),1.6)*(fl*2.3);
    col+=uA*exp(-h*26.)*(1.3+.5*uBeat);
    // boucles magnétiques
    for(int i=0;i<4;i++){ float fi=float(i); float pas=.95; float x=a*R+uS*.10+fi*.31; float id=floor(x/pas); vec4 k=h4(vec2(id,fi*7.+3.)); float lx=(fract(x/pas)-.5)*pas+(k.x-.5)*.3;
      float rr=.07+.17*k.y; float ww=(fbm3(vec2(lx*14.,h*14.-uT*.3+fi))-.5)*.035; float dl=abs(length(vec2(lx,h*(.75+.5*k.z)))-rr+ww);
      col+=mix(uB,uA,.6+.4*k.w)*(.0017/(dl+.0022))*(.55+.4*sin(uT*.8+k.z*9.))*(1.+.6*uBeat);
      col+=uB*.10*exp(-dl*34.); }
  }
  // braises emportées par le vent
  for(int i=0;i<3;i++){ float s=7.+float(i)*5.; vec2 g=vec2(p.x*s+uS*s*.5+uT*(1.1+float(i)*.5),p.y*s-uT*.5+.5*sin(p.x*3.+uT)); vec4 k=h4(floor(g)+float(i)*31.);
    if(k.x<.28){ float d=length((fract(g)-.5-(k.yz-.5)*.5)*vec2(.45,1.)); col+=uA*(.004/(d*d+.002))*(.5+.5*sin(uT*5.+k.w*30.))*smoothstep(.22,0.,d); } }
  return col;
}`,
nebuleuse:`
float cristal(vec2 p,out float f){ p.y*=.46; f=step(0.,p.x)*.5+step(0.,p.y+p.x*.35)*.35; return abs(p.x)+abs(p.y); }
vec3 scene(vec2 p){
  vec2 s=p*1.35+vec2(uS*.05,0.); vec2 q=vec2(fbm(s+uT*.012),fbm(s+vec2(5.2,1.3)-uT*.01)); vec2 r=vec2(fbm(s+3.2*q+vec2(1.7,9.2)),fbm(s+3.2*q+vec2(8.3,2.8)+uT*.014));
  float f=fbm(s+3.*r);
  vec3 col=uC*.5; col=mix(col,uB*.95,smoothstep(.35,.85,f)); col=mix(col,uA*.85,smoothstep(.42,.75,r.x)*smoothstep(.25,.8,f));
  col+=vec3(1.,.9,.95)*pow(f,5.)*3.2; col*=.35+1.5*f*f+.35*q.y;
  col*=1.-.75*smoothstep(.55,.35,r.y)*smoothstep(.3,.6,q.x);
  float lam=pow(1.-abs(2.*fbm(s*2.2+r*2.)-1.),7.); col+=mix(uA,vec3(1.),.4)*lam*.55;
  col+=etoiles(p+vec2(uS*.02,0.),11.,.30)*1.1+etoiles(p*rot(.5)+vec2(uS*.035,3.),23.,.35)*.6;
  // géante annelée
  vec2 g=p-uSo; float R=.17, l=length(g); vec2 e=rot(.42)*g; float an=length(e*vec2(1.,4.6));
  float bande=n(vec2(e.x*1.5+uS*.05,e.y*34.))*.5+n(vec2(1.,e.y*90.))*.3; float lum=smoothstep(-.9,1.,dot(g/R,vec2(.78,.45)));
  float anneau=smoothstep(.205,.215,an)*smoothstep(.36,.34,an)*(.35+.9*n(vec2(an*150.,2.)));
  if(e.y>0.) col=mix(col,uA*1.1,anneau*.75);
  col=mix(col,mix(uC,mix(uB,uA,bande),.85)*(.06+1.25*lum*lum),smoothstep(R,R-.004,l)); col+=uA*exp(-abs(l-R)*60.)*.5*lum;
  if(e.y<=0.) col=mix(col,uA*1.1,anneau*.8);
  // éclats de cristal en suspension
  for(int i=0;i<7;i++){ float fi=float(i); vec4 k=h4(vec2(fi*3.+1.,44.)); float par=.10+.16*k.x; float x=mod(k.y*3.+fi*.47-uS*par,3.4)-1.7; float y=(k.z-.5)*.75+.025*sin(uT*.6+fi*2.);
    vec2 d=rot((k.w-.5)*1.3+.15*sin(uT*.3+fi))*(p-vec2(x,y)); float t=.028+.05*k.x, ff; float m=cristal(d,ff);
    col=mix(col,mix(uC*.5,mix(uB,uA,k.w),.25+ff*.75)*(.5+ff*.8),smoothstep(t,t-.002,m)); col+=uA*.0012/(abs(m-t)+.0012)*.55*smoothstep(.03,0.,abs(m-t)); }
  return col;
}`,
astrolabe:`
float trait(float d,float w){ return w/(abs(d)+w)*smoothstep(w*14.,0.,abs(d)); }
vec3 scene(vec2 p){
  vec3 col=mix(uC*1.1,uB*.42,smoothstep(.95,-.1,length(p-uSo)));
  float f=fbm(p*2.2+vec2(uS*.06,uT*.02)); col+=uB*pow(f,3.)*.9;
  col+=etoiles(p+vec2(uS*.025,0.),13.,.4)*.8;
  vec2 c=uSo, q=p-c; float R0=length(q);
  // soleil central
  vec2 d0=q/max(R0,1e-4); col+=uA*(.019/(R0*R0+.005))*(.8+.5*uBeat)+uA*pow(n(d0*9.+uT*.05),4.)*exp(-R0*2.6)*1.6;
  // grands cercles gradués, certains inclinés comme une sphère armillaire
  for(int i=0;i<8;i++){ float fi=float(i); float R=.13+fi*.098; float v=(mod(fi,2.)<.5?1.:-1.)*(.22-.018*fi);
    vec2 e=q; if(mod(fi,3.)>1.5){ e=rot(uT*.06*v*8.+fi)*q; e.y/=.30+.22*sin(uT*.16+fi); }
    float r=length(e), dr=r-R; if(abs(dr)>.05) continue; float a=atan(e.y,e.x)+uT*v+uS*.05*v;
    float larg=mod(fi,2.)<.5?.017:.008; float nb=mod(fi,2.)<.5?72.:36.+fi*12.;
    float bande=smoothstep(larg,larg-.0025,abs(dr)); col=mix(col,uC*.6+uA*.10,bande*.8);
    col+=uA*(trait(abs(dr)-larg,.0011)*.85);
    float tk=abs(fract(a/TAU*nb)-.5)/nb*TAU*R; float gr=step(abs(dr),larg*(mod(floor(a/TAU*nb),6.)<.5?.95:.5)); col+=uA*gr*smoothstep(.0022,.0008,tk)*.85;
    // astres portés par l'anneau
    float na=3.+fi; float aa=(fract(a/TAU*na)-.5)/na*TAU*R; float ds=length(vec2(aa,dr)); col+=mix(uA,vec3(1.),.5)*.00042/(ds*ds+.00007)*(.5+.5*uBeat)*step(1.5,mod(fi,3.))*smoothstep(.05,0.,ds); }
  // engrenages au premier plan
  for(int i=0;i<3;i++){ float fi=float(i); float x=mod(fi*1.25+.3-uS*.13,3.75)-1.875; vec2 g=p-vec2(x,mod(fi,2.)<.5?-.42:.44); float r=length(g), a=atan(g.y,g.x)+uT*.22*(mod(fi,2.)<.5?1.:-1.); float R=.16+.04*fi;
    float de=R+.018*smoothstep(-.25,.25,cos(a*(18.+fi*4.))); float m=smoothstep(de,de-.003,r);
    float bras=step(r,R*.74)*step(R*.26,r)*step(.16,abs(fract(a/TAU*6.)-.5)); m*=1.-bras;
    col=mix(col,uC*.42,m); col+=uA*m*exp(-max(de-r,0.)*130.)*.55; }
  return col;
}`,
trounoir:`
vec3 scene(vec2 p){
  vec2 c=uSo; vec2 q=rot(-.30+.25*uProg)*(p-c); float r=length(q), R=.095+.085*uProg;
  vec2 l=q*(1.-(R*R*1.7)/(r*r+.0015)); vec3 col=uC*.35;
  float f=fbm(l*2.+vec2(uS*.04,0.)); col+=uB*pow(f,3.); col+=mix(uB,uA,.5)*pow(fbm(l*3.4+7.),5.)*1.6;
  col+=etoiles(l+vec2(uS*.02,0.),15.,.45)+etoiles(l*rot(1.)+vec2(uS*.03,0.),30.,.4)*.5;
  float sy=abs(q.y)/max(r,1e-3), cx=q.x/max(r,1e-3);
  // arc de lumière courbé au-dessus et au-dessous (lentille gravitationnelle)
  float lr=(r-R*1.32)/(R*1.15); float tr=n(vec2(r*115.,cx*4.+uT*.5))*.6+n(vec2(r*46.,cx*8.-uT*.8))*.6;
  float dop=.55+.75*smoothstep(1.,-1.,cx);
  if(lr>0.&&lr<1.) col+=mix(uB,uA,1.-lr)*pow(1.-lr,1.7)*tr*1.7*dop*(.75+.25*sy);
  col=mix(col,vec3(.001),smoothstep(R*1.28,R*1.22,r));
  float ph=abs(r-R*1.30); col+=vec3(1.,.95,.88)*(.0016/(ph+.0016))*smoothstep(.03,0.,ph)*dop*(1.1+.5*uBeat);
  // disque d'accrétion vu presque par la tranche : passe DEVANT le trou
  vec2 e=vec2(q.x,q.y*6.6); float er=length(e), ea=atan(e.y,e.x); float lo=(er-R*1.5)/(R*4.6);
  if(lo>0.&&lo<1.){ float an=ea+1.9/(er*4.+.25)-uT*.55/(er*5.+.35); float t=fbm(vec2(er*38.,cos(an)*3.+2.))*.8+.75*n(vec2(er*130.,sin(an)*4.+9.));
    float front=(q.y<0.||r>R*1.25)?1.:0.; float I=pow(1.-lo,2.1)*smoothstep(0.,.05,lo)*t; vec3 dc=mix(uB,uA,pow(1.-lo,1.6)); col=mix(col,vec3(0.),front*.55*(1.-lo)); col+=(dc*I*3.2+vec3(1.,.95,.85)*pow(I,3.)*2.2)*front*dop*1.2; }
  // jets polaires
  float jet=exp(-abs(q.x)*(34.-28.*min(1.,abs(q.y)*1.5)))*smoothstep(R*1.1,R*2.6,abs(q.y))*exp(-abs(q.y)*1.8); col+=mix(uB,vec3(1.),.35)*jet*(.5+.7*n(vec2(q.x*30.,abs(q.y)*9.-uT*2.4)))*.95;
  // débris en orbite
  for(int i=0;i<2;i++){ float s=9.+float(i)*6.; vec2 g=vec2(p.x*s+uS*s*(.25+.15*float(i)),p.y*s); vec4 k=h4(floor(g)+60.); if(k.x<.14){ vec2 d=rot(uT*(k.y-.5)+k.z*6.)*(fract(g)-.5-(k.yz-.5)*.4); float m=max(abs(d.x)*(1.+k.w),abs(d.y)+abs(d.x)*.5)-.12*k.w-.04; col=mix(col,uC*.35,smoothstep(.02,0.,m)); col+=uA*.5*smoothstep(.02,0.,abs(m))*step(0.,d.x); } }
  return col;
}`,
tunnel:`
vec3 scene(vec2 p){
  vec2 q=p-uSo; q=rot(uT*.07+uS*.04)*q; float a=atan(q.y,q.x), r=length(q);
  float nb=8.; float s=TAU/nb; float aa=mod(a+s*.5,s)-s*.5; float rp=r*cos(aa)/cos(s*.5); float face=mod(floor((a+s*.5)/s),nb);
  float z=.42/max(rp,.01); float zz=z+uT*1.1+uS*.35; float lat=r*sin(aa)/max(rp,.01);
  vec3 col=uC*.30; float brume=exp(-z*.16);
  float an=floor(zz*1.6), fz=fract(zz*1.6); vec4 k=h4(vec2(an,face+11.)); vec4 k2=h4(vec2(an*2.+floor((lat+.42)*9.),face+50.));
  float panneau=smoothstep(.04,.07,fz)*smoothstep(.97,.93,fz)*smoothstep(.40,.375,abs(lat));
  vec3 cp=mix(uC*.7,mix(uB,uA,k.y),.16+.55*step(.72,k.x)); cp*=.55+.6*n(vec2(lat*30.,zz*18.)); cp+=mix(uB,uA,k2.y)*step(.80,k2.x)*(.5+.5*sin(uT*3.+k2.z*20.))*.9;
  col=mix(col,cp,panneau*brume);
  float jo=min(fz,1.-fz); col+=mix(uB,uA,.6)*brume*(.018/(jo+.018))*.9; float ar=abs(abs(lat)-.414); col+=uB*brume*(.010/(ar+.010))*1.1;
  // anneaux de lumière qui foncent vers nous au rythme
  float on=fract(zz*.20); col+=uA*brume*pow(1.-abs(on-.5)*2.,18.)*(1.3+1.6*uBeat);
  float fil=pow(n(vec2((face+lat)*9.,zz*.6)),9.)*brume; col+=mix(uA,vec3(1.),.5)*fil*2.5;
  col+=mix(uA,vec3(1.),.55)*(.0065/(r*r+.006))*(.8+.6*uBeat); col+=uB*exp(-r*3.2)*.5;
  return col;
}`,
fracture:`
vec3 scene(vec2 p){
  vec2 q=p-uSo; float r0=length(q); float a=atan(q.y,q.x)+uT*.03+uS*.03; float nb=12., s=TAU/nb; a=abs(mod(a,s)-s*.5); q=r0*vec2(cos(a),sin(a));
  vec2 z=q*2.3; float t=uT*.05+uS*.05; vec3 col=uC*.9+uB*.10*exp(-r0*1.5); float mn=9.;
  for(int i=0;i<5;i++){ float fi=float(i); z=abs(z)-vec2(.42+.06*sin(t*1.7+fi),.27+.05*cos(t)); z=rot(.72+.18*sin(t+fi*.6))*z*1.28; float d=abs(z.x)/pow(1.28,fi); mn=min(mn,d); float g=.0026/(d+.0026); col+=mix(uB,uA,.5+.5*sin(fi*1.4+r0*7.-uT*.6))*g*.75; }
  float verre=n(z*3.+7.); vec3 vit=mix(uB,uA,verre)*(.10+.40*pow(n(floor(z*4.)+3.),2.)); col+=vit*(.45+.4*sin(r0*14.-uT*1.1));
  float eclat=pow(max(0.,1.-mn*28.),2.); col+=vec3(1.,.95,.96)*eclat*.35;
  float on=abs(fract(r0*1.6-uT*.16)-.5); col+=uA*pow(1.-on*2.,16.)*.6*(1.+uBeat);
  // cœur : soleil noir
  float R=.085*(1.+.04*uBeat); float k=R/max(r0,R); col+=mix(uA,vec3(1.),.4)*pow(k,2.6)*1.15; col=mix(col,vec3(.004,0.,.004),smoothstep(R+.002,R-.002,r0)); col+=vec3(1.)*.0018/(abs(r0-R)+.0018)*smoothstep(.03,0.,abs(r0-R));
  return col*smoothstep(1.7,.2,r0);
}`,
singularite:`
vec3 scene(vec2 p){
  vec2 c=uSo, q=p-c; float r=length(q); float R=.10+.09*uProg; float tw=1.5/(r*2.6+.25)+uT*.16; vec2 d1=q/max(r,1e-4), d=rot(tw)*d1;
  float puis=.75+.8*uProg;
  vec3 col=uC*.5; float bras=fbm(d*2.4+vec2(-r*1.6+uT*.1,uS*.03)); float fin=fbm(d*7.+vec2(r*3.-uT*.25,2.));
  col+=mix(uB,uA,bras)*pow(bras,3.6)*3.4*exp(-r*1.2)*puis; col+=uA*pow(fin,4.)*3.6*exp(-r*1.5)*puis;
  float ray=pow(n(d1*8.+uT*.06),3.)*n(d1*21.-uT*.08); col+=mix(uA,vec3(1.),.3)*ray*2.8*exp(-r*.9)*puis;
  col+=etoiles(rot(.25/(r+.2))*q+vec2(uS*.02,0.),14.,.4)*.8;
  // cercles rituels
  for(int i=0;i<5;i++){ float fi=float(i), rr=R*1.55+fi*.085+.004*uBeat; float a=atan(q.y,q.x)+uT*(mod(fi,2.)<.5?.13:-.17); float dr=abs(r-rr); float coupe=step(.12,abs(fract(a/TAU*(3.+fi))-.5)); col+=uA*(.0012/(dr+.0012))*smoothstep(.03,0.,dr)*.75*coupe;
    float nb=24.+fi*12.; float tk=abs(fract(a/TAU*nb)-.5)/nb*TAU*rr; col+=uA*smoothstep(.0022,.0009,tk)*step(abs(r-rr-.012),.009)*.7; }
  float on=fract(r*1.15-uT*.28); col+=mix(uB,uA,.7)*pow(on,9.)*smoothstep(1.,.86,on)*1.1*exp(-r)*puis;
  // fragments aspirés
  for(int i=0;i<10;i++){ float fi=float(i); vec4 k=h4(vec2(fi*5.+2.,91.)); float v=fract(k.x+uT*(.05+.05*k.y)); float rr=mix(1.35,R,v); float a=k.z*TAU+3.2/(rr+.25); vec2 pp=q-rr*vec2(cos(a),sin(a)); vec2 e=rot(uT*(k.w-.5)*2.+fi)*pp; float t=(.012+.03*k.w)*(1.-v*.6); float m=abs(e.x)+abs(e.y)*.6+.3*abs(e.x+e.y*.4); col=mix(col,uC*.6,smoothstep(t,t-.002,m)); col+=uA*smoothstep(.0035,0.,abs(m-t))*.9; }
  float k=R/max(r,R); col+=mix(uA,vec3(1.),.5)*(pow(k,3.)+pow(k,14.)*1.6)*(1.+.3*uBeat)*puis; col=mix(col,vec3(.004,.002,.001),smoothstep(R+.0025,R-.002,r));
  return col;
}`
};
const FOND = `
uniform float uLum;
void main(){ vec2 uv=gl_FragCoord.xy/uRes; if(couture(uV.xy+vec2(uv.x,1.-uv.y)*uV.zw)<0.) discard; vec2 p=vec2((uv.x-.5)*uRes.x/uRes.y,uv.y-.5); vec3 c=max(vec3(0.),scene(p))*uLum; float m=max(c.r,max(c.g,c.b)); c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.+.55*smoothstep(.25,1.1,m))); m=max(c.r,max(c.g,c.b)); if(m>.42) c*=(.42+.44*(1.-exp(-(m-.42)/.6)))/m; o=vec4(c,1.); }`;
// ---- murs : distance exacte au bord (même forme que la collision), matière animée propre à chaque acte ----
const MURS = `
uniform sampler2D uG,uF,uDi; uniform vec2 uGS,uSol,uJ; uniform int uPat; uniform float uMur,uMotif,uNeon,uRel,uJk;
int typ(ivec2 c){ if(c.y<0||c.y>=int(uGS.y)) return 1; if(c.x<0||c.x>=int(uGS.x)) return (c.y==0||c.y==int(uGS.y)-1)?1:0; return int(texelFetch(uG,c,0).r*255.+.5); }
float bx(vec2 p){ vec2 d=abs(p-.5)-.5; return length(max(d,0.))+min(max(d.x,d.y),0.); }
void dist(vec2 p,out float plein,out float vide){
  ivec2 c=ivec2(floor(p)); plein=1.; vide=1.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ ivec2 k=c+ivec2(i,j); int t=typ(k); vec2 f=p-vec2(k); float b=bx(f);
    if(t==0) vide=min(vide,b); else if(t==1) plein=min(plein,b);
    else { float h = t==2 ? 1.-f.x-f.y : t==3 ? f.x-f.y : t==4 ? f.x+f.y-1. : f.y-f.x; h*=.70711; plein=min(plein,max(b,h)); vide=min(vide,max(b,-h)); } }
}
vec2 voro(vec2 x,out vec2 idm){ vec2 n0=floor(x),f=fract(x); float a=8.,b=8.; idm=n0; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec4 h=h4(n0+g+120.); vec2 r=g+.5+(h.xy-.5)*.8-f; float d=dot(r,r); if(d<a){ b=a; a=d; idm=n0+g; } else if(d<b) b=d; } return sqrt(vec2(a,b)); }
float li(float d,float w){ return smoothstep(w,w*.35,abs(d)); }
vec2 med(vec2 w,float t){ return (fract(w/t+.31)-.5)*t; }
float roue(vec2 f,float R,float nb,float a0){ float r=length(f), a=atan(f.y,f.x)+a0; float de=R+.07*R*smoothstep(-.4,.4,cos(a*nb)); float m=smoothstep(de,de-.05,r);
  float tr=smoothstep(.32*R,.32*R+.05,r)*smoothstep(.76*R,.76*R-.05,r)*smoothstep(.15,.20,abs(fract(a/TAU*6.)-.5)); m*=1.-tr; return m-.22*li(r-.86*R,.05)+.3*smoothstep(.22*R,.12*R,r)-.5*smoothstep(.07*R,.05*R,r); }
vec2 hexa(vec2 g,out vec2 id){ vec2 s=vec2(1.,1.7320508); vec2 a=mod(g,s)-s*.5,b=mod(g-s*.5,s)-s*.5; vec2 h=dot(a,a)<dot(b,b)?a:b; id=floor((g-h)*2.+.5); return vec2(.5-max(abs(h.x),abs(h.x)*.5+abs(h.y)*.866),0.); }
float rosace(vec2 c,out float r,out float a){ r=length(c); a=atan(c.y,c.x)+uT*.03; float l=min(min(abs(r-2.45),abs(r-1.62)),abs(r-.62)); float n1=r>1.62?24.:12.; if(r>.62&&r<2.45) l=min(l,abs(fract(a/TAU*n1)-.5)/n1*TAU*r); l=min(l,abs(r-(1.62+.62*abs(cos(a*6.))))); return min(l,abs(r-(.62+.72*abs(sin(a*3.))))); }
// relief de chaque matière (0 = creux, 1 = sommet)
float haut(vec2 w){
  if(uPat==0){ vec2 c=med(w,6.); float r=length(c), a=atan(c.y,c.x);
    if(r<2.05){ float h=.72*smoothstep(2.05,1.95,r)-.4*li(r-1.78,.07)-.4*li(r-1.12,.06)-.35*li(r-(1.16+.52*abs(cos(a*6.))),.07)-.3*li(r-(.5+.5*abs(sin(a*4.))),.05); return h+.35*smoothstep(.42,.1,r); }
    vec2 g=w/vec2(2.,1.); g.x+=.5*mod(floor(g.y),2.); vec2 f=fract(g); float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y)); return smoothstep(0.,.08,e)*(.42+.14*h4(floor(g)).x)-.28*smoothstep(.55,.72,fbm3(w*1.9))+.10*n(w*9.); }
  if(uPat==1){ vec2 id; vec2 v=voro(w*.85+.22*vec2(n(w*2.),n(w*2.+9.)),id); return smoothstep(.02,.30,v.y-v.x)*(.45+.4*h4(id).y)+.28*fbm3(w*2.6); }
  if(uPat==2){ vec2 g=rot(.45)*w*vec2(1.05,.5); vec2 id; vec2 v=voro(g,id); vec4 h=h4(id+50.); vec2 f=g-id-.5; float ar=abs(dot(f,vec2(.96,.28))+(h.z-.5)*.3); return smoothstep(0.,.05,v.y-v.x)*(.95-ar*1.5+dot(f,(h.xy-.5)*1.3)); }
  if(uPat==3){ float s=mod(floor(w.x/3.)+floor(w.y/3.),2.)<.5?1.:-1.; float A=roue((fract(w/3.)-.5)*3.,1.43,18.,uT*.30*s+(s<0.?.1745:0.)); if(A>.04) return .42+.58*A; vec2 q=w/2.2+.37; s=mod(floor(q.x)+floor(q.y),2.)<.5?1.:-1.; return .40*roue((fract(q)-.5)*2.2,1.02,14.,-uT*.42*s); }
  if(uPat==4){ float y=w.y+.9*fbm3(vec2(w.x*.22,w.y*.4))+.16*sin(w.x*.5); float k=abs(fract(y*1.5)-.5)*2.; return pow(1.-k*k,.6)*(.5+.4*n(vec2(floor(y*1.5)*3.,w.x*.3)))+.05*n(vec2(w.x*1.5,y*30.)); }
  if(uPat==5){ vec2 id; float e=hexa(w*1.15,id).x; float q=h4(id+9.).x; return smoothstep(0.,.10,e)*(.25+.5*q+.25*sin(id.x*.35+id.y*.22-uT*1.5))-.18*li(e-.22,.03); }
  if(uPat==6){ float r,a; float l=rosace(med(w,5.4),r,a); if(r>2.45){ vec2 id; vec2 v=voro(w*1.3,id); l=min(l,(v.y-v.x)*.4); } return smoothstep(.085,.03,l)+.10*n(w*6.); }
  vec2 c=med(w,7.); float r=length(c), a=atan(c.y,c.x)+uT*.05; float h=.5; if(r<2.6) h-=.35*(li(r-2.45,.05)+li(r-2.05,.04)+li(r-1.1,.05))+.3*li(abs(fract(a/TAU*28.)-.5)/28.*TAU*r,.035)*step(2.1,r)*step(r,2.4)+.3*li(r*cos(mod(a,TAU/3.)-TAU/6.)-.55,.04)*step(r,1.1)+.3*li(r*cos(mod(a+TAU/6.,TAU/3.)-TAU/6.)-.55,.04)*step(r,1.1);
  vec2 s=w*.36; vec2 q=vec2(fbm3(s),fbm3(s+4.)); float f=fbm(s+q*2.2); return h+.45*smoothstep(.925,.985,1.-abs(2.*f-1.));
}
void mati(vec2 w,float h,out vec3 al,out vec3 em,out float sp){
  em=vec3(0.); sp=.3; float flux=.5+.5*sin(w.x*.5-uT*1.8+w.y*.6); float fl=flux*flux*flux;
  if(uPat==0){ vec2 c=med(w,6.); float r=length(c), a=atan(c.y,c.x); al=mix(uC*1.5,mix(uB,uA,.4)*.42,.55)*(.7+.6*fbm3(w*1.3)); if(r<2.05){ al=uA*vec3(.62,.50,.40); sp=1.1; float l=li(r-1.78,.05)+li(r-1.12,.045)+li(r-(1.16+.52*abs(cos(a*6.))),.05); em=uA*l*(.12+.75*pow(max(0.,sin(a*2.-uT*1.1+floor(w.x/6.))),5.)); em+=uA*.35*smoothstep(.40,.05,r)*(.5+.5*uBeat); } }
  else if(uPat==1){ vec2 id; vec2 v=voro(w*.85+.22*vec2(n(w*2.),n(w*2.+9.)),id); float e=v.y-v.x, ch=.25+1.1*fbm3(w*.6+vec2(-uT*.22,uT*.1)); al=uC*1.7+vec3(.05,.04,.045); em=mix(uB,uA,exp(-e*18.))*(exp(-e*13.)*1.5+exp(-e*4.)*.22)*ch*ch*1.5; sp=.5; }
  else if(uPat==2){ vec2 g=rot(.45)*w*vec2(1.05,.5); vec2 id; vec2 v=voro(g,id); vec4 k=h4(id+50.); al=mix(uB,uA,smoothstep(.25,.75,k.w))*(.35+.35*k.x); em=al*(.10+.35*pow(max(0.,sin(uT*.7+k.z*25.)),6.))+al*.5*smoothstep(.35,0.,length(g-id-.5)); sp=1.5; }
  else if(uPat==3){ al=h>.42?mix(uA*vec3(.62,.50,.36),uA*.75,h-.4):mix(uC*1.2,uB*.5,h*2.); sp=h>.42?1.3:.7; em=uB*.10*step(h,.06); vec2 f=(fract(w/3.)-.5)*3.; em+=uA*.7*smoothstep(.12,.05,length(f))*(.35+.65*uBeat)+uB*.5*li(length(f)-.36,.05)*fl; }
  else if(uPat==4){ float y=w.y+.9*fbm3(vec2(w.x*.22,w.y*.4))+.16*sin(w.x*.5); float id=floor(y*1.5); al=mix(uC*1.8,uB*.34,h*.9); sp=1.2; float k=fract(y*1.5); em=mix(uB,uA,h4(vec2(id,5.)).x)*li(k-.5,.10)*pow(n(vec2(w.x*.45-uT*(1.3+2.*h4(vec2(id,8.)).x),id*3.)),4.)*3.2; em+=uA*.35*li(min(k,1.-k),.035)*(.2+fl); }
  else if(uPat==5){ vec2 id; float e=hexa(w*1.15,id).x; float q=h4(id+9.).x; al=mix(uC*1.9,mix(uB,uA,q)*.40,.55); sp=1.; em=mix(uB,uA,q)*(smoothstep(.07,0.,e)*.55+smoothstep(.1,.3,e)*.75*pow(max(0.,sin(id.x*.22+id.y*.15-uT*2.2+q*2.)),12.)+.35*li(e-.22,.03)*step(.6,q)); }
  else if(uPat==6){ float r,a; float l=rosace(med(w,5.4),r,a); vec2 id=vec2(floor(a/TAU*(r>1.62?24.:12.)+.5),r>1.62?2.:r>.62?1.:0.)+vec2(step(1.62+.62*abs(cos(a*6.)),r)*30.,step(.62+.72*abs(sin(a*3.)),r)*7.); if(r>2.45){ vec2 v; vec2 d=voro(w*1.3,v); id=v; l=min(l,(d.y-d.x)*.4); } vec4 k=h4(id+3.); float ve=smoothstep(.04,.10,l); vec3 t=k.x<.5?mix(uB,uA,k.y*.5):k.x<.8?mix(uA,uB*vec3(.5,.35,1.4),k.y):mix(uB*vec3(.55,.2,1.1),uA,k.z*.4); al=mix(vec3(.10,.085,.10),t*.3,ve); em=t*ve*(.26+.55*k.w)*(.7+.3*sin(uT*.9+k.z*20.))*(1.+.8*fl*uBeat)*(.75+.5*n(w*4.)); sp=1.2; }
  else { vec2 s=w*.36; vec2 q=vec2(fbm3(s),fbm3(s+4.)); float f=fbm(s+q*2.2); float v=smoothstep(.92,.975,1.-abs(2.*f-1.)); al=mix(uC*2.*(.5+1.*fbm3(w*1.1))+vec3(.05,.04,.045),uA*vec3(.72,.60,.46),v); sp=mix(.9,1.5,v); vec2 c=med(w,7.); float r=length(c); float l=0.; if(r<2.6){ float a=atan(c.y,c.x)+uT*.05; l=li(r-2.45,.045)+li(r-2.05,.035)+li(r-1.1,.045)+(li(r*cos(mod(a,TAU/3.)-TAU/6.)-.55,.03)+li(r*cos(mod(a+TAU/6.,TAU/3.)-TAU/6.)-.55,.03))*step(r,1.1)+li(abs(fract(a/TAU*28.)-.5)/28.*TAU*r,.03)*step(2.1,r)*step(r,2.4)*.7+.35*smoothstep(.22,.05,r); } em=uA*(l*(.42+.8*pow(max(0.,sin(atan(c.y,c.x)*2.-uT*1.5)),4.))+v*.28+v*1.2*pow(n(s*2.5-uT*.3),3.)); }
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; vec2 w=uV.xy+vec2(uv.x,1.-uv.y)*uV.zw; float px=uV.w/uRes.y;
  float dm=couture(w); if(dm<0.) discard;
  vec3 c=texelFetch(uF,ivec2(gl_FragCoord.xy),0).rgb; float pl,vi; dist(w,pl,vi); float aa=px*.75;
  float m=smoothstep(-aa,aa,max(vi,0.)-max(pl,0.)); float dep=max(vi,0.); vec3 r;
  vec3 cj=mix(uA,vec3(1.),.35);
  vec2 dj=uJ-w; vec3 air=c*(1.-.55*exp(-max(pl,0.)*4.5))+mix(uB,uA,.6)*exp(-max(pl,0.)*9.)*.10*uNeon+cj*uJk*.10/(1.+dot(dj,dj)*1.3); r=air;
  if(m>0.){
    float p2,v2,v3; dist(w+vec2(.02,0.),p2,v2); dist(w+vec2(0.,.02),p2,v3); vec2 g=vec2(v2-vi,v3-vi)/.02; float lg=length(g); g=lg>.2?g/lg:vec2(0.); // vers l'intérieur du mur
    float D=texture(uDi,w/uGS).r*8.; D=max(0.,max(dep-.1,D-.4));
    float e=.02, dans=smoothstep(.44,.52,dep); float h0=haut(w), hx=haut(w+vec2(e,0.)), hy=haut(w+vec2(0.,e));
    vec3 al,em; float sp; mati(w,h0,al,em,sp); vec3 N=normalize(vec3(-(hx-h0)/e*.26*uRel,-(hy-h0)/e*.26*uRel,1.)); al*=.35+.75*clamp(h0,0.,1.);
    // encadrement sculpté qui suit exactement le bord du passage
    float t=dot(w,vec2(-g.y,g.x)); float pr=dep<.10?1.:dep<.16?-1.:dep>.40&&dep<.46?1.:dep>.46?-1.:0.; vec3 Nc=normalize(vec3(-g*pr*.95,1.)); vec2 q=vec2(abs(fract(t)-.5),abs(dep-.28)); float los=q.x*.8+q.y; float per=length(vec2(abs(abs(fract(t)-.5)-.5)+.0,dep-.28));
    vec3 ac=mix(uC*1.5,uA*.5,.42); vec3 ec=uA*(smoothstep(.095,.055,los)*(.40+.45*uBeat))+mix(uB,uA,.4)*smoothstep(.05,.02,per)*.55; if(los<.14&&los>.095) Nc=normalize(vec3(-g*sign(dep-.28)*-.8,1.));
    N=normalize(mix(Nc,N,dans)); al=mix(ac,al,dans); em=mix(ec,em*uMotif,dans); sp=mix(1.1,sp,dans);
    // lumières : soleil du décor, joueur, passage
    vec3 L=normalize(vec3(uSol-w,3.2)); float d2=dot(uSol-w,uSol-w); vec3 li1=mix(uA,vec3(1.),.15)*1.25/(1.+d2*.018);
    vec3 V=vec3(0.,0.,1.); vec3 co=al*li1*max(dot(N,L),0.)+li1*pow(max(dot(N,normalize(L+V)),0.),40.)*sp*.40*(al+.10);
    vec3 L2=normalize(vec3(dj,1.0)); vec3 li2=cj*1.7*uJk/(1.+dot(dj,dj)*.28); co+=al*li2*max(dot(N,L2),0.)+li2*pow(max(dot(N,normalize(L2+V)),0.),28.)*sp*.35*(al+.12);
    vec3 L3=normalize(vec3(-g,.55)); co+=al*mix(uB,uA,.5)*max(dot(N,L3),0.)*exp(-dep*2.2)*.8; co+=al*mix(uB,vec3(.5),.4)*.30;
    float fal=mix(.16,1.,exp(-D*.42)); vec3 mur=(co*1.35+em)*fal; mur=mix(c*.6,mur,uMur); mur*=1.-.45*li(dep-.49,.05);
    float mx=max(mur.r,max(mur.g,mur.b)); if(mx>.45) mur*=(.45+.33*(1.-exp(-(mx-.45)/.45)))/mx;
    float tr=smoothstep(.055+px,.02,dep); mur=mix(mur,mix(uA,vec3(1.),.10)*(1.02+.22*uBeat)*uNeon+uA*.06,tr);
    r=mix(air,mur,m);
  }
  // déchirure lumineuse entre deux mondes
  r+=mix(uA,vec3(1.),.35)*(.022/(dm+.022))*smoothstep(.9,0.,dm)*.75+uA*exp(-dm*2.6)*.10;
  o=vec4(r,1.-m);
}`;
const SIMPLE = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uRes; uniform sampler2D uF;`;
const COLLER = SIMPLE+`uniform sampler2D uG; uniform float uE; void main(){ vec4 s=texture(uG,vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y)); float l=max(s.r,max(s.g,s.b)); o=vec4(s.rgb*(1.+uE*l*l),s.a); }`;
const CLAIR = SIMPLE+`uniform vec2 uD; void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec3 c=vec3(0.); for(int j=0;j<2;j++) for(int i=0;i<2;i++) c+=min(texture(uF,uv+(vec2(i,j)-.5)*uD).rgb,vec3(6.)); c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.70,1.30,l),1.); }`;
const RAYONS = SIMPLE+`uniform vec2 uSu; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec2 d=(uSu-uv)*.92/30.; vec3 a=vec3(0.); float k=1.; uv+=d*h(gl_FragCoord.xy); for(int i=0;i<30;i++){ vec2 q=uv+d*float(i); vec4 s=texture(uF,q); float l=max(s.r,max(s.g,s.b)); if(q.x>0.&&q.x<1.) a+=s.rgb*clamp(s.a,0.,1.)*smoothstep(.22,.75,l)*k; k*=.972; } o=vec4(a/18.,1.); }`;
const FLOU = SIMPLE+`uniform vec2 uD; void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec3 c=texture(uF,uv).rgb*.227027; c+=(texture(uF,uv+uD*1.3846).rgb+texture(uF,uv-uD*1.3846).rgb)*.3162162; c+=(texture(uF,uv+uD*3.2308).rgb+texture(uF,uv-uD*3.2308).rgb)*.0702703; o=vec4(c,1.); }`;
const FIN = SIMPLE+`
uniform sampler2D uB1,uB2,uB3,uRy; uniform vec3 uAc; uniform float uRa,uPo,uDe,uT,uBloom,uAb,uVi,uGr,uZoom,uGris,uVit; uniform vec2 uP; uniform vec4 uOn[3]; uniform vec4 uFl;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; uv=uP+(uv-uP)/uZoom; vec2 dec=vec2(0.); float li=0.;
  for(int i=0;i<3;i++){ if(uOn[i].w<=0.) continue; vec2 d=(uv-uOn[i].xy)*vec2(asp,1.); float r=length(d), e=r-uOn[i].z; float k=exp(-e*e*700.)*uOn[i].w; dec-=d/max(r,.001)*k*.012; li+=k; }
  dec*=step(.0001,uGris); /* l'onde ne déforme l'image qu'après la mort : en partie, tout reste à sa vraie place */
  uv+=dec; vec2 c=uv-.5; vec2 ab=c*dot(c,c)*uAb*.030+dec*uAb*.5;
  vec3 col=vec3(texture(uF,uv+ab).r,texture(uF,uv).g,texture(uF,uv-ab).b);
  vec3 bl=texture(uB1,uv).rgb*.50+texture(uB2,uv).rgb*.55+texture(uB3,uv).rgb*.50; col+=bl*uBloom; vec3 ry=texture(uRy,uv).rgb; float vd=clamp(texture(uF,uv).a,0.,1.); ry*=1.-.35*max(ry.r,max(ry.g,ry.b)); col+=ry*uRa*mix(.26,.34,vd)*(1.-.6*clamp(max(col.r,max(col.g,col.b)),0.,1.));
  if(uPo>0.) for(int i=0;i<3;i++){ float fi=float(i), s=5.+fi*4.; vec2 g=vec2(uv.x*asp*s+uDe*s*(1.25-.25*fi)+uT*.12*(1.+fi),uv.y*s+uT*.10*(fi-1.)+.3*sin(uT*.5+fi)); vec2 id=floor(g), f=fract(g)-.5; float a=h(id+fi*17.); if(a<.30){ f-=(vec2(h(id+3.),h(id+7.))-.5)*.6; float t=.02+.07*h(id+11.)*(1.-.3*fi); float d=length(f); float b=smoothstep(t,t*.45,d)*(.35+.65*smoothstep(t*.5,t,d)); col+=(uAc*.6+ry)*b*uPo*.22*(.5+.5*sin(uT*(1.+a*5.)+a*40.)); } } col+=(col*1.1+.03)*uFl.rgb*uFl.a+(col*.5+.03)*li*.35;
  col=mix(col,vec3(dot(col,vec3(.3,.55,.15))),uGris);
  // tons : garde les couleurs saturées, adoucit seulement les très hautes lumières
  vec3 x=max(col,0.); float mx=max(x.r,max(x.g,x.b)); float tm=mx>.6?1.-.4*exp(-(mx-.6)/.4):mx; col=x*(tm/max(mx,1e-4)); col=mix(col,vec3(tm),.55*smoothstep(1.3,4.,mx));
  if(uVit>0.){ float y=floor(uv.y*130.); float s=h(vec2(y,3.)); float t=fract(uv.x*.35+uT*(1.2+s*1.6)+s*7.); float b=abs(uv.y-.5)*2.; col+=vec3(1.)*step(.93,s)*smoothstep(.10,0.,t)*uVit*.16*b; }
  col*=1.-uVi*smoothstep(.35,1.05,length(c*vec2(1.15,1.2)))*.75; col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*uGr*.06; o=vec4(col,1.);
}`;
const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;

// astre de chaque décor (position à l'écran selon l'avancée dans l'acte) et force de ses rayons
const ASTRE = { couronne:p=>[.74-.42*p,-.02+.17*p,1], tempete:p=>[.25,-.10+.12*p,.45], nebuleuse:p=>[1.15-2.0*p,.12,0], astrolabe:p=>[.42-.18*p,-.04,.8], trounoir:p=>[.52-.22*p,.04,.6],
  tunnel:(p,t)=>[.40+.05*Math.sin(t*.3),.03*Math.cos(t*.23),.7], fracture:p=>[.34-.2*p,0,.6], singularite:p=>[.5-.2*p,0,1] };
const NOMS = { couronne:'Couronne', tempete:'Tempête solaire', nebuleuse:'Nébuleuse', astrolabe:'Astrolabe', trounoir:'Trou noir', tunnel:'Tunnel', fracture:'Fracture', singularite:'Singularité' };
// couleurs d'origine de chaque décor : [claire, seconde, sombre, obstacles, motif des murs]
const BASE = {
  couronne:['#ffcb85','#8d4bff','#1c0c3a','#ff3f68',0], tempete:['#ffb44a','#ff3a1a','#2e0707','#7cf0ff',1], nebuleuse:['#62f2e2','#e24dff','#0a1638','#ffd04a',2],
  astrolabe:['#ffd88a','#25b89c','#04262a','#ff4f4a',3], trounoir:['#ffd9a3','#4a74ff','#070a1e','#ff3d86',4], tunnel:['#6ee6ff','#a94dff','#0c0a30','#ffe04a',5],
  fracture:['#ffa3c4','#ff2455','#260518','#fff06a',6], singularite:['#ffd27a','#ff7a1e','#1c0a04','#ff2d55',7] };
const rgb = h=>{ const v=parseInt(h.slice(1),16); return [(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]; };

function creer(canvas){
  const gl = canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
  if(!gl) return null;
  const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  const par = gl.getExtension('KHR_parallel_shader_compile');
  let perdu = false; canvas.addEventListener('webglcontextlost', e=>{ e.preventDefault(); perdu = true; });
  const comp = (t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); return x; };
  const vs = comp(gl.VERTEX_SHADER,VS), erreurs = [];
  const prog = src=>{ const fs=comp(gl.FRAGMENT_SHADER,src), p=gl.createProgram(); gl.attachShader(p,vs); gl.attachShader(p,fs); gl.linkProgram(p); return {p,fs,u:{},ok:false,ko:false}; };
  const pret = q=>{ if(q.ok||q.ko) return q.ok; if(par && !gl.getProgramParameter(q.p,par.COMPLETION_STATUS_KHR)) return false;
    if(!gl.getProgramParameter(q.p,gl.LINK_STATUS)){ q.ko=true; erreurs.push(gl.getShaderInfoLog(q.fs)||gl.getProgramInfoLog(q.p)||'?'); console.warn('Spectacle :',erreurs[erreurs.length-1]); return false; } return q.ok=true; };
  const P = { murs:prog(COMMUN+MURS), coller:prog(COLLER), clair:prog(CLAIR), rayons:prog(RAYONS), flou:prog(FLOU), fin:prog(FIN) };
  const PS = {}; const decor = s=>PS[s]||(PS[s]=prog(COMMUN+SCENES[s]+FOND));
  const U = (q,k)=>k in q.u ? q.u[k] : (q.u[k]=gl.getUniformLocation(q.p,k));
  gl.bindVertexArray(gl.createVertexArray());
  const tex = (f,w)=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w); return t; };
  // bruit fixe : le décor est toujours le même
  const bruit = tex(gl.LINEAR,gl.REPEAT); { const d=new Uint8Array(256*256*4); let s=12345; for(let i=0;i<d.length;i++){ s=(Math.imul(s,1664525)+1013904223)>>>0; d[i]=s>>>24; } gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,d); }
  const tGrille = tex(gl.NEAREST,gl.CLAMP_TO_EDGE), tJeu = tex(gl.LINEAR,gl.CLAMP_TO_EDGE), tDist = tex(gl.LINEAR,gl.CLAMP_TO_EDGE); let gVieux = null; let gW=1,gH=1;
  const cible = ()=>({t:tex(gl.LINEAR,gl.CLAMP_TO_EDGE),f:gl.createFramebuffer(),w:0,h:0});
  const taille = (c,w,h)=>{ w=Math.max(1,w|0); h=Math.max(1,h|0); if(c.w===w&&c.h===h) return; c.w=w; c.h=h; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,c.t);
    if(hdr) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null); else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,c.f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c.t,0); };
  const F = cible(), S = cible(), Y = cible(), L = [0,1,2].map(()=>[cible(),cible()]);
  const vers = c=>{ gl.bindFramebuffer(gl.FRAMEBUFFER,c?c.f:null); gl.viewport(0,0,c?c.w:canvas.width,c?c.h:canvas.height); };
  const lier = (q,k,t,i)=>{ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,t); gl.uniform1i(U(q,k),i); };
  const tri = ()=>gl.drawArrays(gl.TRIANGLES,0,3);
  return {
    erreurs, gl,
    preparer(noms){ for(const n of noms) if(SCENES[n]) decor(n); },
    // tout est-il compilé ? (rien ne bloque : en attendant, l'ancien affichage sert)
    pret(noms){ if(perdu) return false; let ok=true; for(const k in P) ok=pret(P[k])&&ok; for(const n of noms) if(SCENES[n]) ok=pret(decor(n))&&ok; return ok; },
    grille(d,w,h){ gW=w; gH=h; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tGrille); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,d);
      // profondeur dans les murs (distance au passage le plus proche), recalculée seulement si un mur a changé
      if(gVieux && gVieux.length===d.length && gVieux.every((v,i)=>v===d[i])) return; gVieux = d;
      const q = new Uint8Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ if(d[y*w+x]===0) continue; let m = 64; for(let j=0;j<h;j++){ const dy=(j-y)*(j-y); if(dy>=m) continue; for(let i=Math.max(0,x-7);i<=Math.min(w-1,x+7);i++) if(d[j*w+i]!==1){ const e=dy+(i-x)*(i-x); if(e<m) m=e; } } q[y*w+x] = Math.min(255,Math.sqrt(m)/8*255); }
      gl.bindTexture(gl.TEXTURE_2D,tDist); gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,q); },
    // e : { jeu(canvas 2D), actes:[{x0,x1 (cases),s,a,b,c,motif,prog}], vue:[x,y,w,h en cases], t, defil, beat, look, ondes, flash, zoom, joueur, gris, vitesse }
    dessiner(e){
      const W=canvas.width, H=canvas.height, k=e.look; taille(F,W,H); taille(S,W,H);
      gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST);
      const bande = a=>{ const x0=Math.round((a.x0-1.8-e.vue[0])/e.vue[2]*W), x1=Math.round((a.x1+1.8-e.vue[0])/e.vue[2]*W); const g=Math.max(0,x0), d=Math.min(W,x1); if(d<=g) return false; gl.scissor(g,0,d-g,H); return true; };
      const asp=W/H; for(const a of e.actes) a.so = ASTRE[a.s](a.prog,e.t%3600);
      const commun = (q,a)=>{ gl.useProgram(q.p); gl.uniform2f(U(q,'uRes'),W,H); gl.uniform1f(U(q,'uT'),e.t%3600); gl.uniform1f(U(q,'uS'),e.defil); gl.uniform1f(U(q,'uBeat'),e.beat); gl.uniform1f(U(q,'uProg'),a.prog);
        gl.uniform4fv(U(q,'uV'),e.vue); gl.uniform2f(U(q,'uX'),a.x0,a.x1); gl.uniform2f(U(q,'uSo'),a.so[0],a.so[1]); gl.uniform3fv(U(q,'uA'),a.a); gl.uniform3fv(U(q,'uB'),a.b); gl.uniform3fv(U(q,'uC'),a.c); lier(q,'uN',bruit,0); };
      vers(F); for(const a of e.actes){ if(!bande(a)) continue; const q=decor(a.s); if(!pret(q)) continue; commun(q,a); gl.uniform1f(U(q,'uLum'),k.fond); tri(); }
      vers(S); for(const a of e.actes){ if(!bande(a)) continue; const q=P.murs; commun(q,a); lier(q,'uG',tGrille,1); lier(q,'uF',F.t,2); gl.uniform2f(U(q,'uGS'),gW,gH); lier(q,'uDi',tDist,3); gl.uniform2f(U(q,'uSol'),e.vue[0]+(.5+a.so[0]/asp)*e.vue[2],e.vue[1]+(.5-a.so[1])*e.vue[3]); gl.uniform2f(U(q,'uJ'),e.jm[0],e.jm[1]); gl.uniform1f(U(q,'uJk'),e.jm[2]); gl.uniform1f(U(q,'uRel'),k.relief); gl.uniform1i(U(q,'uPat'),a.motif); gl.uniform1f(U(q,'uMur'),k.murs); gl.uniform1f(U(q,'uMotif'),k.motifs); gl.uniform1f(U(q,'uNeon'),k.neon); tri(); }
      gl.disable(gl.SCISSOR_TEST);
      // image 2D du jeu par-dessus
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,tJeu); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,e.jeu); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA); { const q=P.coller; gl.useProgram(q.p); gl.uniform2f(U(q,'uRes'),W,H); gl.uniform1f(U(q,'uE'),0.22*k.lumiere); lier(q,'uG',tJeu,1); tri(); } gl.disable(gl.BLEND);
      // rayons : la lumière de l'astre, arrêtée par les murs et les obstacles
      let ra=null, rf=0; for(const a of e.actes){ const x=e.vue[0]+(.5+a.so[0]/asp)*e.vue[2], f=a.so[2]*Math.max(0,Math.min(1,Math.min(x-a.x0,a.x1-x)/4+.5)); if(f>rf){ rf=f; ra=a; } }
      taille(Y,W/3,H/3); if(ra&&k.rayons>0){ const q=P.rayons; gl.useProgram(q.p); vers(Y); gl.uniform2f(U(q,'uRes'),Y.w,Y.h); gl.uniform2f(U(q,'uSu'),.5+ra.so[0]/asp,.5+ra.so[1]); lier(q,'uF',S.t,0); tri(); }
      // lumière : trois flous de plus en plus larges
      let src=S; for(let i=0;i<3;i++){ const d=[2,6,16][i], a=L[i][0], b=L[i][1]; taille(a,W/d,H/d); taille(b,W/d,H/d);
        let q; if(i===0){ q=P.clair; gl.useProgram(q.p); gl.uniform2f(U(q,'uD'),2/W,2/H); } else { q=P.flou; gl.useProgram(q.p); gl.uniform2f(U(q,'uD'),1/src.w,1/src.h); }
        vers(a); gl.uniform2f(U(q,'uRes'),a.w,a.h); lier(q,'uF',src.t,0); tri();
        q=P.flou; gl.useProgram(q.p); gl.uniform2f(U(q,'uRes'),a.w,a.h); for(let n=0;n<2;n++){ const m=n+1; vers(b); gl.uniform2f(U(q,'uD'),m/a.w,0); lier(q,'uF',a.t,0); tri(); vers(a); gl.uniform2f(U(q,'uD'),0,m/a.h); lier(q,'uF',b.t,0); tri(); }
        src=a; }
      const q=P.fin; vers(null); gl.useProgram(q.p); gl.uniform2f(U(q,'uRes'),W,H); lier(q,'uF',S.t,0); lier(q,'uB1',L[0][0].t,1); lier(q,'uB2',L[1][0].t,2); lier(q,'uB3',L[2][0].t,3); lier(q,'uRy',Y.t,4); gl.uniform1f(U(q,'uRa'),rf*k.rayons); gl.uniform1f(U(q,'uPo'),k.poussiere); gl.uniform1f(U(q,'uDe'),e.defil); gl.uniform3fv(U(q,'uAc'),e.jc);
      gl.uniform1f(U(q,'uT'),e.t%3600); gl.uniform1f(U(q,'uBloom'),k.lumiere*.62); gl.uniform1f(U(q,'uAb'),k.prisme); gl.uniform1f(U(q,'uVi'),k.vignette); gl.uniform1f(U(q,'uGr'),k.grain); gl.uniform1f(U(q,'uZoom'),e.zoom); gl.uniform1f(U(q,'uGris'),e.gris); gl.uniform1f(U(q,'uVit'),e.vitesse);
      gl.uniform2fv(U(q,'uP'),e.joueur); const on=new Float32Array(12); e.ondes.slice(-3).forEach((w,i)=>on.set(w,i*4)); gl.uniform4fv(U(q,'uOn[0]'),on); gl.uniform4fv(U(q,'uFl'),e.flash); tri();
    }
  };
}
window.Spectacle = { creer, NOMS, BASE, rgb, SCENES:Object.keys(SCENES) };
})();
