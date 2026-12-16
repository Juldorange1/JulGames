// GeoDash — moteur « Spectacle » : décors, murs et lumières calculés par la carte graphique (WebGL2).
// Purement visuel : ne lit que la grille des murs et la position de la caméra, ne change jamais le jeu.
// Étapes : décor de chaque acte → murs → image 2D du jeu (piques, joueur…) → lumière (bloom) → finition.
(function(){
"use strict";
const COMMUN = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uS, uBeat, uProg; uniform vec3 uA, uB, uC;
uniform sampler2D uN; out vec4 o;
#define TAU 6.2831853
float n(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return textureLod(uN,(i+f+.5)/256.,0.).r; }
vec4 h4(vec2 c){ return textureLod(uN,(floor(c)+.5)/256.,0.); }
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
  vec2 c=vec2(.46,.13), q=p-c; float r=length(q); vec2 d=q/max(r,1e-4); float R=.165*(1.+.015*uBeat);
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
  vec2 dp=q-R*vec2(cos(2.35),sin(2.35)); float dd=length(dp);
  col+=vec3(1.,.95,.85)*(.0011+.0007*uBeat)/(dd*dd+.00045)*.8;
  col+=uA*.0035/(abs(dp.y)+.003)*exp(-abs(dp.x)*4.5)*.55;
  return col;
}
vec3 scene(vec2 p){
  float hor=-.235; vec3 c;
  if(p.y<hor){ float z=(hor-p.y); float w=(n(vec2(p.x*1.75/(z+.06)+uS*.6,log(z+.02)*26.+uT*1.3))-.5)+.5*(n(vec2(p.x*22.+uS*2.,z*190.-uT*2.))-.5);
    c=ciel(vec2(p.x+w*.06*(z*4.+.3),2.*hor-p.y+w*.03))*(.42-.4*z)+uB*.03; c+=uA*pow(max(0.,w+.1),3.)*exp(-abs(p.x-.46)*3.)*.4; }
  else { c=ciel(p); relief(c,p,.03,1.4,-.12,.26,uC*.85+uB*.10,uA*.35,1.); relief(c,p,.07,2.1,-.19,.17,uC*.6,uA*.25,2.); }
  float t1=temple(p,.16,.26,5.); c=mix(c,uC*.30+uB*.02,t1);
  return c;
}`,
tempete:`
vec3 scene(vec2 p){
  vec2 c=vec2(.25,-1.45); vec2 q=p-c; float r=length(q), R=1.42, a=atan(q.x,q.y); float h=r-R;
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
  vec2 g=p-vec2(-.62,.17); float R=.155, l=length(g); vec2 e=rot(.42)*g; float an=length(e*vec2(1.,4.6));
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
  vec3 col=mix(uC*1.1,uB*.42,smoothstep(.95,-.1,length(p-vec2(.3,0.))));
  float f=fbm(p*2.2+vec2(uS*.06,uT*.02)); col+=uB*pow(f,3.)*.9;
  col+=etoiles(p+vec2(uS*.025,0.),13.,.4)*.8;
  vec2 c=vec2(.30,-.04), q=p-c; float R0=length(q);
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
  vec2 c=vec2(.36,.04); vec2 q=rot(-.30)*(p-c); float r=length(q), R=.125;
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
  vec2 q=p-vec2(.40+.05*sin(uT*.3),.03*cos(uT*.23)); q=rot(uT*.07+uS*.04)*q; float a=atan(q.y,q.x), r=length(q);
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
  vec2 q=p-vec2(.12,0.); float r0=length(q); float a=atan(q.y,q.x)+uT*.03+uS*.03; float nb=12., s=TAU/nb; a=abs(mod(a,s)-s*.5); q=r0*vec2(cos(a),sin(a));
  vec2 z=q*2.3; float t=uT*.05+uS*.05; vec3 col=uC*.25; float mn=9.;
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
  vec2 c=vec2(.34,0.), q=p-c; float r=length(q); float R=.10+.05*uProg; float tw=1.5/(r*2.6+.25)+uT*.16; vec2 d1=q/max(r,1e-4), d=rot(tw)*d1;
  float puis=.75+.8*uProg;
  vec3 col=uC*.5; float bras=fbm(d*2.4+vec2(-r*1.6+uT*.1,uS*.03)); float fin=fbm(d*7.+vec2(r*3.-uT*.25,2.));
  col+=mix(uB,uA,bras)*pow(bras,2.6)*2.6*exp(-r*1.2)*puis; col+=uA*pow(fin,4.)*3.6*exp(-r*1.5)*puis;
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
void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec2 p=vec2((uv.x-.5)*uRes.x/uRes.y,uv.y-.5); vec3 c=max(vec3(0.),scene(p))*uLum; float m=max(c.r,max(c.g,c.b)); c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.+.55*smoothstep(.25,1.1,m))); m=max(c.r,max(c.g,c.b)); if(m>.42) c*=(.42+.44*(1.-exp(-(m-.42)/.6)))/m; o=vec4(c,1.); }`;
// ---- murs : distance exacte au bord (même forme que la collision), matière animée propre à chaque acte ----
const MURS = `
uniform sampler2D uG; uniform vec2 uGS; uniform vec4 uV; /* monde : x gauche, y haut, largeur, hauteur (en cases) */
uniform vec2 uX; uniform int uPat; uniform float uMur, uMotif, uNeon; uniform sampler2D uF;
int typ(ivec2 c){ if(c.y<0||c.y>=int(uGS.y)) return 1; if(c.x<0||c.x>=int(uGS.x)) return (c.y==0||c.y==int(uGS.y)-1)?1:0; return int(texelFetch(uG,c,0).r*255.+.5); }
float bx(vec2 p){ vec2 d=abs(p-.5)-.5; return length(max(d,0.))+min(max(d.x,d.y),0.); }
void dist(vec2 p,out float plein,out float vide){
  ivec2 c=ivec2(floor(p)); plein=1.; vide=1.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ ivec2 k=c+ivec2(i,j); int t=typ(k); vec2 f=p-vec2(k); float b=bx(f);
    if(t==0) vide=min(vide,b); else if(t==1) plein=min(plein,b);
    else { float h = t==2 ? 1.-f.x-f.y : t==3 ? f.x-f.y : t==4 ? f.x+f.y-1. : f.y-f.x; h*=.70711; plein=min(plein,max(b,h)); vide=min(vide,max(b,-h)); } }
}
vec2 voro(vec2 x,out vec2 idm){ vec2 n0=floor(x),f=fract(x); float a=8.,b=8.; idm=n0; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec4 h=h4(n0+g+120.); vec2 r=g+.5+(h.xy-.5)*.8-f; float d=dot(r,r); if(d<a){ b=a; a=d; idm=n0+g; } else if(d<b) b=d; } return sqrt(vec2(a,b)); }
vec3 matiere(vec2 w){
  vec3 c=vec3(0.); float onde=pow(max(0.,sin(w.x*.35-uT*2.2+w.y*.5)),12.);
  if(uPat==0){ // filigrane doré : arcs entrelacés où circulent des lueurs
    vec2 g=w, id=floor(g), f=fract(g); float h=h4(id+7.).x; if(h>.5) f.x=1.-f.x; float d=min(abs(length(f)-.5),abs(length(f-1.)-.5)); float d2=min(abs(length(f)-.36),abs(length(f-1.)-.36));
    float ang=atan(f.y,f.x); c+=uA*(.016/(d+.016))*(.30+1.3*pow(max(0.,sin(ang*2.+(id.x+id.y)*1.57-uT*1.7)),10.)); c+=uB*(.010/(d2+.010))*.35; c+=uA*smoothstep(.05,.03,length(f-.5))*.5;
  } else if(uPat==1){ // lave : plaques noires, fissures incandescentes
    vec2 id; vec2 v=voro(w*1.1+.25*vec2(n(w*2.+uT*.1),n(w*2.+9.)),id); float e=v.y-v.x; float ch=.35+.9*fbm3(w*.8-uT*.18); c+=mix(uB,uA,exp(-e*14.))*(exp(-e*9.)*1.95)*ch*ch; c+=uC*.6*h4(id).x*smoothstep(.05,.3,e);
  } else if(uPat==2){ // cristal : facettes
    vec2 g=w*.95; g.x+=g.y*.5; vec2 id=floor(g),f=fract(g); float t=step(f.x,f.y); vec4 h=h4(id*2.+t+33.); float e=min(min(f.x,f.y),min(min(1.-f.x,1.-f.y),abs(f.x-f.y)*.7071)); c+=mix(uB,uA,h.y)*(.05+.34*h.x*(.6+.4*sin(uT*.9+h.z*20.))); c+=uA*(.012/(e+.012))*.35;
  } else if(uPat==3){ // horlogerie : rouages gravés
    vec2 g=w/3.; vec2 id=floor(g); vec2 f=(fract(g)-.5)*3.; float r=length(f), s=mod(id.x+id.y,2.)<.5?1.:-1.; float a=atan(f.y,f.x)+uT*.35*s; float de=1.18+.10*smoothstep(-.3,.3,cos(a*16.)); float l=.022; c+=uA*(l/(abs(r-de)+l))*.5+uA*(l/(abs(r-.82)+l))*.3+uB*(l/(abs(r-.35)+l))*.5; c+=uA*smoothstep(.035,.015,abs(fract(a/TAU*6.)-.5)/6.*TAU*r)*step(.35,r)*step(r,.82)*.4; c+=uA*.03*step(r,de);
  } else if(uPat==4){ // strates : matière étirée par la gravité
    float y=w.y+.45*fbm3(vec2(w.x*.35,w.y*.5))+.12*sin(w.x*.6); float k=fract(y*2.6), id=floor(y*2.6); float l=min(k,1.-k); float h=h4(vec2(id,5.)).x; c+=mix(uB,uA,h)*(.022/(l+.022))*(.22+2.6*pow(n(vec2(w.x*.5-uT*(1.5+2.*h),id)),5.)); c+=uB*.06*h;
  } else if(uPat==5){ // alvéoles parcourues par des impulsions
    vec2 g=w*1.35; vec2 s=vec2(1.,1.7320508); vec2 a=mod(g,s)-s*.5, b=mod(g-s*.5,s)-s*.5; vec2 h=dot(a,a)<dot(b,b)?a:b; vec2 id=g-h; float e=.5-max(abs(h.x),abs(h.x)*.5+abs(h.y)*.866); float q=h4(floor(id*2.+.5)+9.).x; c+=mix(uB,uA,q)*(.014/(e+.014))*.5; c+=mix(uB,uA,q)*smoothstep(.0,.16,e)*(.03+.55*pow(max(0.,sin(id.x*.45+id.y*.3-uT*2.6+q*1.5)),8.));
  } else if(uPat==6){ // vitrail
    vec2 id; vec2 v=voro(w*.95,id); float e=v.y-v.x; vec4 h=h4(id+3.); c+=mix(uB,uA,h.x)*(.08+.36*h.y*(.65+.35*sin(uT*1.2+h.z*20.)))*smoothstep(.0,.2,e); c+=uA*exp(-e*34.)*.75;
  } else { // marbre noir veiné d'or
    vec2 s=w*.42; vec2 q=vec2(fbm3(s),fbm3(s+4.)); float f=fbm(s+q*2.2); float v=pow(1.-abs(2.*f-1.),22.); float v2=pow(1.-abs(2.*fbm3(s*2.3+q*3.+9.)-1.),26.); c+=uA*(v*.8+v2*.28)*(.6+.9*pow(n(s*2.-uT*.35),3.)); c+=uC*.5*f;
  }
  c*=1.+.9*onde*uBeat; float mm=max(c.r,max(c.g,c.b)); return c*(mm>.4?(.4+.25*(1.-exp(-(mm-.4)/.4)))/mm:1.);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; vec2 w=uV.xy+vec2(uv.x,1.-uv.y)*uV.zw; float px=uV.w/uRes.y;
  vec3 c=texelFetch(uF,ivec2(gl_FragCoord.xy),0).rgb; float pl,vi; dist(w,pl,vi); float aa=px*.75;
  float m=smoothstep(-aa,aa,max(vi,0.)-max(pl,0.)); float dep=max(vi,0.); vec3 r;
  vec3 air=c*(1.-.50*exp(-max(pl,0.)*5.))+mix(uB,uA,.6)*exp(-max(pl,0.)*11.)*.10*uNeon; r=air;
  if(m>0.){
    vec3 mur=mix(uC*.16,uC*.42,fbm3(w*.35))*uMur+c*(1.-uMur)*.55;
    mur+=matiere(w)*smoothstep(.10,.55,dep)*uMotif*.62; mur+=mix(uB,uA,.5)*exp(-dep*5.5)*.20*uNeon;
    mur+=uA*smoothstep(1.4*px+.012,.4*px+.004,abs(dep-.15))*.34*uNeon;
    float tr=smoothstep(.055+px,.02,dep); mur=mix(mur,mix(uA,vec3(1.),.06)*(1.+.22*uBeat)*uNeon+uA*.06,tr);
    r=mix(air,mur,m);
  }
  // rideau de lumière entre deux mondes
  float d=min(abs(w.x-uX.x),abs(w.x-uX.y)); r+=mix(uA,vec3(1.),.6)*(.02/(d+.02))*smoothstep(.7,0.,d)*(.35+.30*n(vec2(w.y*3.,uT*5.)))*1.1;
  o=vec4(r,1.);
}`;
const SIMPLE = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uRes; uniform sampler2D uF;`;
const COLLER = SIMPLE+`uniform sampler2D uG; uniform float uE; void main(){ vec4 s=texture(uG,vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y)); float l=max(s.r,max(s.g,s.b)); o=vec4(s.rgb*(1.+uE*l*l),s.a); }`;
const CLAIR = SIMPLE+`uniform vec2 uD; void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec3 c=vec3(0.); for(int j=0;j<2;j++) for(int i=0;i<2;i++) c+=min(texture(uF,uv+(vec2(i,j)-.5)*uD).rgb,vec3(6.)); c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.70,1.30,l),1.); }`;
const FLOU = SIMPLE+`uniform vec2 uD; void main(){ vec2 uv=gl_FragCoord.xy/uRes; vec3 c=texture(uF,uv).rgb*.227027; c+=(texture(uF,uv+uD*1.3846).rgb+texture(uF,uv-uD*1.3846).rgb)*.3162162; c+=(texture(uF,uv+uD*3.2308).rgb+texture(uF,uv-uD*3.2308).rgb)*.0702703; o=vec4(c,1.); }`;
const FIN = SIMPLE+`
uniform sampler2D uB1,uB2,uB3; uniform float uT,uBloom,uAb,uVi,uGr,uZoom,uGris,uVit; uniform vec2 uP; uniform vec4 uOn[3]; uniform vec4 uFl;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; uv=uP+(uv-uP)/uZoom; vec2 dec=vec2(0.); float li=0.;
  for(int i=0;i<3;i++){ if(uOn[i].w<=0.) continue; vec2 d=(uv-uOn[i].xy)*vec2(asp,1.); float r=length(d), e=r-uOn[i].z; float k=exp(-e*e*700.)*uOn[i].w; dec-=d/max(r,.001)*k*.012; li+=k; }
  dec*=step(.0001,uGris); /* l'onde ne déforme l'image qu'après la mort : en partie, tout reste à sa vraie place */
  uv+=dec; vec2 c=uv-.5; vec2 ab=c*dot(c,c)*uAb*.030+dec*uAb*.5;
  vec3 col=vec3(texture(uF,uv+ab).r,texture(uF,uv).g,texture(uF,uv-ab).b);
  vec3 bl=texture(uB1,uv).rgb*.50+texture(uB2,uv).rgb*.55+texture(uB3,uv).rgb*.50; col+=bl*uBloom; col+=(col*1.1+.03)*uFl.rgb*uFl.a+(col*.5+.03)*li*.35;
  col=mix(col,vec3(dot(col,vec3(.3,.55,.15))),uGris);
  // tons : garde les couleurs saturées, adoucit seulement les très hautes lumières
  vec3 x=max(col,0.); float mx=max(x.r,max(x.g,x.b)); float tm=mx>.6?1.-.4*exp(-(mx-.6)/.4):mx; col=x*(tm/max(mx,1e-4)); col=mix(col,vec3(tm),.55*smoothstep(1.3,4.,mx));
  if(uVit>0.){ float y=floor(uv.y*130.); float s=h(vec2(y,3.)); float t=fract(uv.x*.35+uT*(1.2+s*1.6)+s*7.); float b=abs(uv.y-.5)*2.; col+=vec3(1.)*step(.93,s)*smoothstep(.10,0.,t)*uVit*.16*b; }
  col*=1.-uVi*smoothstep(.35,1.05,length(c*vec2(1.15,1.2)))*.75; col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*uGr*.06; o=vec4(col,1.);
}`;
const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;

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
    if(!gl.getProgramParameter(q.p,gl.LINK_STATUS)){ q.ko=true; erreurs.push(gl.getShaderInfoLog(q.fs)||gl.getProgramInfoLog(q.p)||'?'); return false; } return q.ok=true; };
  const P = { murs:prog(COMMUN+MURS), coller:prog(COLLER), clair:prog(CLAIR), flou:prog(FLOU), fin:prog(FIN) };
  const PS = {}; const decor = s=>PS[s]||(PS[s]=prog(COMMUN+SCENES[s]+FOND));
  const U = (q,k)=>k in q.u ? q.u[k] : (q.u[k]=gl.getUniformLocation(q.p,k));
  gl.bindVertexArray(gl.createVertexArray());
  const tex = (f,w)=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w); return t; };
  // bruit fixe : le décor est toujours le même
  const bruit = tex(gl.LINEAR,gl.REPEAT); { const d=new Uint8Array(256*256*4); let s=12345; for(let i=0;i<d.length;i++){ s=(Math.imul(s,1664525)+1013904223)>>>0; d[i]=s>>>24; } gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,d); }
  const tGrille = tex(gl.NEAREST,gl.CLAMP_TO_EDGE), tJeu = tex(gl.LINEAR,gl.CLAMP_TO_EDGE); let gW=1,gH=1;
  const cible = ()=>({t:tex(gl.LINEAR,gl.CLAMP_TO_EDGE),f:gl.createFramebuffer(),w:0,h:0});
  const taille = (c,w,h)=>{ w=Math.max(1,w|0); h=Math.max(1,h|0); if(c.w===w&&c.h===h) return; c.w=w; c.h=h; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,c.t);
    if(hdr) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null); else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,c.f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c.t,0); };
  const F = cible(), S = cible(), L = [0,1,2].map(()=>[cible(),cible()]);
  const vers = c=>{ gl.bindFramebuffer(gl.FRAMEBUFFER,c?c.f:null); gl.viewport(0,0,c?c.w:canvas.width,c?c.h:canvas.height); };
  const lier = (q,k,t,i)=>{ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,t); gl.uniform1i(U(q,k),i); };
  const tri = ()=>gl.drawArrays(gl.TRIANGLES,0,3);
  return {
    erreurs, gl,
    preparer(noms){ for(const n of noms) if(SCENES[n]) decor(n); },
    // tout est-il compilé ? (rien ne bloque : en attendant, l'ancien affichage sert)
    pret(noms){ if(perdu) return false; let ok=true; for(const k in P) ok=pret(P[k])&&ok; for(const n of noms) if(SCENES[n]) ok=pret(decor(n))&&ok; return ok; },
    grille(d,w,h){ gW=w; gH=h; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tGrille); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,d); },
    // e : { jeu(canvas 2D), actes:[{x0,x1 (cases),s,a,b,c,motif,prog}], vue:[x,y,w,h en cases], t, defil, beat, look, ondes, flash, zoom, joueur, gris, vitesse }
    dessiner(e){
      const W=canvas.width, H=canvas.height, k=e.look; taille(F,W,H); taille(S,W,H);
      gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST);
      const bande = a=>{ const x0=Math.round((a.x0-e.vue[0])/e.vue[2]*W), x1=Math.round((a.x1-e.vue[0])/e.vue[2]*W); const g=Math.max(0,x0), d=Math.min(W,x1); if(d<=g) return false; gl.scissor(g,0,d-g,H); return true; };
      const commun = (q,a)=>{ gl.useProgram(q.p); gl.uniform2f(U(q,'uRes'),W,H); gl.uniform1f(U(q,'uT'),e.t%3600); gl.uniform1f(U(q,'uS'),e.defil); gl.uniform1f(U(q,'uBeat'),e.beat); gl.uniform1f(U(q,'uProg'),a.prog);
        gl.uniform3fv(U(q,'uA'),a.a); gl.uniform3fv(U(q,'uB'),a.b); gl.uniform3fv(U(q,'uC'),a.c); lier(q,'uN',bruit,0); };
      vers(F); for(const a of e.actes){ if(!bande(a)) continue; const q=decor(a.s); if(!pret(q)) continue; commun(q,a); gl.uniform1f(U(q,'uLum'),k.fond); tri(); }
      vers(S); for(const a of e.actes){ if(!bande(a)) continue; const q=P.murs; commun(q,a); lier(q,'uG',tGrille,1); lier(q,'uF',F.t,2); gl.uniform2f(U(q,'uGS'),gW,gH); gl.uniform4fv(U(q,'uV'),e.vue); gl.uniform2f(U(q,'uX'),a.x0,a.x1); gl.uniform1i(U(q,'uPat'),a.motif); gl.uniform1f(U(q,'uMur'),k.murs); gl.uniform1f(U(q,'uMotif'),k.motifs); gl.uniform1f(U(q,'uNeon'),k.neon); tri(); }
      gl.disable(gl.SCISSOR_TEST);
      // image 2D du jeu par-dessus
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,tJeu); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,e.jeu); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); { const q=P.coller; gl.useProgram(q.p); gl.uniform2f(U(q,'uRes'),W,H); gl.uniform1f(U(q,'uE'),0.22*k.lumiere); lier(q,'uG',tJeu,1); tri(); } gl.disable(gl.BLEND);
      // lumière : trois flous de plus en plus larges
      let src=S; for(let i=0;i<3;i++){ const d=[2,6,16][i], a=L[i][0], b=L[i][1]; taille(a,W/d,H/d); taille(b,W/d,H/d);
        let q; if(i===0){ q=P.clair; gl.useProgram(q.p); gl.uniform2f(U(q,'uD'),2/W,2/H); } else { q=P.flou; gl.useProgram(q.p); gl.uniform2f(U(q,'uD'),1/src.w,1/src.h); }
        vers(a); gl.uniform2f(U(q,'uRes'),a.w,a.h); lier(q,'uF',src.t,0); tri();
        q=P.flou; gl.useProgram(q.p); gl.uniform2f(U(q,'uRes'),a.w,a.h); for(let n=0;n<2;n++){ const m=n+1; vers(b); gl.uniform2f(U(q,'uD'),m/a.w,0); lier(q,'uF',a.t,0); tri(); vers(a); gl.uniform2f(U(q,'uD'),0,m/a.h); lier(q,'uF',b.t,0); tri(); }
        src=a; }
      const q=P.fin; vers(null); gl.useProgram(q.p); gl.uniform2f(U(q,'uRes'),W,H); lier(q,'uF',S.t,0); lier(q,'uB1',L[0][0].t,1); lier(q,'uB2',L[1][0].t,2); lier(q,'uB3',L[2][0].t,3);
      gl.uniform1f(U(q,'uT'),e.t%3600); gl.uniform1f(U(q,'uBloom'),k.lumiere*.62); gl.uniform1f(U(q,'uAb'),k.prisme); gl.uniform1f(U(q,'uVi'),k.vignette); gl.uniform1f(U(q,'uGr'),k.grain); gl.uniform1f(U(q,'uZoom'),e.zoom); gl.uniform1f(U(q,'uGris'),e.gris); gl.uniform1f(U(q,'uVit'),e.vitesse);
      gl.uniform2fv(U(q,'uP'),e.joueur); const on=new Float32Array(12); e.ondes.slice(-3).forEach((w,i)=>on.set(w,i*4)); gl.uniform4fv(U(q,'uOn[0]'),on); gl.uniform4fv(U(q,'uFl'),e.flash); tri();
    }
  };
}
window.Spectacle = { creer, NOMS, BASE, rgb, SCENES:Object.keys(SCENES) };
})();
